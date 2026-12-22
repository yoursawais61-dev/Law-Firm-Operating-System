/**
 * AUTOMATED LOCAL SECURITY & CORE INTAKE REGRESSION TEST SUITE (HARDENED)
 * Run via: node tests/local_security.test.js
 * 
 * Verifies:
 * 1. Server binds explicitly to 127.0.0.1 loopback interface by default (no wildcard 0.0.0.0).
 * 2. Unapproved origins receive 403 and are denied CORS access.
 * 3. 'null' origin is explicitly rejected (HTTP 403) to prevent sandboxed iframe/file:// spoofing.
 * 4. Legitimate local origins (localhost, 127.0.0.1) succeed with scoped CORS.
 * 5. Unapproved origins cannot mutate data or read responses via the API.
 * 6. Malicious Referer headers are blocked with HTTP 403.
 * 7. Untrusted Host headers (DNS rebinding) receive 403 Forbidden.
 * 8. Unsupported HTTP methods on /api receive 405 Method Not Allowed.
 * 9. Core synthetic intake and document collection workflows function deterministically.
 * 10. Persistence failures return 500 and rollback state across all mutation routes.
 */

const assert = require('assert');
const http = require('http');
const fs = require('fs');
const { app, startServer, stopServer, db, persistDatabase, HOST } = require('../server.js');

const TEST_PORT = 3004;
let passedTests = 0;
let totalTests = 0;

function runTest(name, fn) {
  totalTests++;
  return fn()
    .then(() => {
      console.log(`  ✅ PASS: ${name}`);
      passedTests++;
    })
    .catch((err) => {
      console.error(`  ❌ FAIL: ${name}`);
      console.error(`     Reason: ${err.message}`);
      process.exitCode = 1;
    });
}

function request(options, body = null) {
  return new Promise((resolve, reject) => {
    const rawBody = body !== null ? body : options.body;
    const payload = (rawBody !== undefined && rawBody !== null)
      ? (typeof rawBody === 'string' ? rawBody : JSON.stringify(rawBody))
      : null;
    const reqOptions = {
      hostname: '127.0.0.1',
      port: TEST_PORT,
      path: options.path || '/',
      method: options.method || 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
        ...(payload ? { 'Content-Length': Buffer.byteLength(payload) } : {})
      }
    };

    const req = http.request(reqOptions, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const parsed = data ? JSON.parse(data) : {};
          resolve({ status: res.statusCode, headers: res.headers, body: parsed, raw: data });
        } catch (e) {
          resolve({ status: res.statusCode, headers: res.headers, raw: data });
        }
      });
    });

    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

async function runLocalSecurityTests() {
  console.log('\n============================================================');
  console.log('🔒 RUNNING LOCAL SECURITY & CORE INTAKE VERIFICATION SUITE');
  console.log('============================================================\n');

  // Start server using default host argument to verify default loopback binding
  const serverInstance = await startServer(TEST_PORT);

  try {
    console.log('--- Suite 1: Network Binding & Loopback Isolation ---');

    await runTest('Server binds explicitly to 127.0.0.1 loopback interface by default', async () => {
      const addr = serverInstance.address();
      assert.strictEqual(addr.address, '127.0.0.1', 'Server must bind to 127.0.0.1, not 0.0.0.0 or wildcard');
      assert.strictEqual(addr.port, TEST_PORT, `Server must be listening on port ${TEST_PORT}`);
      assert.strictEqual(HOST, '127.0.0.1', 'Default HOST constant must be 127.0.0.1');
    });

    console.log('\n--- Suite 2: Scoped CORS & Origin Restrictions ---');

    await runTest('Legitimate local origin (http://localhost:3000) receives CORS header', async () => {
      const res = await request({
        path: '/api/health',
        headers: { Origin: 'http://localhost:3000' }
      });
      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.headers['access-control-allow-origin'], 'http://localhost:3000');
    });

    await runTest('Legitimate local origin (http://127.0.0.1:3004) receives CORS header', async () => {
      const res = await request({
        path: '/api/health',
        headers: { Origin: `http://127.0.0.1:${TEST_PORT}` }
      });
      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.headers['access-control-allow-origin'], `http://127.0.0.1:${TEST_PORT}`);
    });

    await runTest('Null origin (e.g. sandboxed iframe or file://) is strictly rejected with 403', async () => {
      const res = await request({
        path: '/api/health',
        headers: { Origin: 'null' }
      });
      assert.strictEqual(res.status, 403, 'Null origin must be rejected with 403 to prevent sandbox bypass');
      assert.strictEqual(res.body.success, false);
      assert.strictEqual(res.headers['access-control-allow-origin'], undefined, 'Must not reflect null origin in CORS headers');
    });

    await runTest('Unapproved remote origin (http://evil.com) is blocked with 403 Forbidden', async () => {
      const res = await request({
        path: '/api/intake',
        headers: { Origin: 'http://evil.com' }
      });
      assert.strictEqual(res.status, 403, 'Cross-origin request from unapproved origin must return 403');
      assert.strictEqual(res.body.success, false);
      assert.strictEqual(res.headers['access-control-allow-origin'], undefined, 'Must not echo back unapproved origin');
    });

    await runTest('Unapproved origin cannot mutate data via API (POST /api/tasks blocked & state unmodified)', async () => {
      const initialTasksCount = db.tasks.length;
      const res = await request({
        path: '/api/tasks',
        method: 'POST',
        headers: { Origin: 'http://attacker-site.com' },
        body: {
          title: 'Malicious Task Injection',
          role: 'Paralegal',
          category: 'Case Setup',
          frequency: 'Daily',
          minutes: 30,
          bottleneck: 'Exploit attempt',
          requirement: 'None',
          handoff: 'None'
        }
      });
      assert.strictEqual(res.status, 403, 'Mutating request from unapproved origin must return 403');
      assert.strictEqual(res.body.success, false);
      assert.strictEqual(db.tasks.length, initialTasksCount, 'Database tasks must not have changed');
    });

    await runTest('Unapproved Referer header is blocked with 403 Forbidden', async () => {
      const res = await request({
        path: '/api/health',
        headers: { Referer: 'http://malicious-forum.com/exploit.html' }
      });
      assert.strictEqual(res.status, 403, 'Request with unapproved Referer must be blocked');
      assert.strictEqual(res.body.success, false);
    });

    await runTest('Preflight OPTIONS from unapproved origin is rejected with 403', async () => {
      const res = await request({
        path: '/api/intake',
        method: 'OPTIONS',
        headers: { Origin: 'https://malicious-tracker.org' }
      });
      assert.strictEqual(res.status, 403, 'OPTIONS preflight from unapproved origin must be 403');
      assert.strictEqual(res.headers['access-control-allow-origin'], undefined);
    });

    await runTest('Preflight OPTIONS from approved local origin returns 204 with methods', async () => {
      const res = await request({
        path: '/api/intake',
        method: 'OPTIONS',
        headers: { Origin: 'http://localhost:3000' }
      });
      assert.strictEqual(res.status, 204);
      assert.strictEqual(res.headers['access-control-allow-origin'], 'http://localhost:3000');
      assert(res.headers['access-control-allow-methods'].includes('GET'));
    });

    console.log('\n--- Suite 3: Host Header & Method Restrictions ---');

    await runTest('Untrusted Host header (DNS rebinding simulation) is rejected with 403', async () => {
      const res = await request({
        path: '/api/health',
        headers: { Host: 'attacker-domain.com:3004' }
      });
      assert.strictEqual(res.status, 403);
      assert.strictEqual(res.body.success, false);
      assert(res.body.error.toLowerCase().includes('host'));
    });

    await runTest('Valid local Host header (127.0.0.1:3004) succeeds', async () => {
      const res = await request({
        path: '/api/health',
        headers: { Host: `127.0.0.1:${TEST_PORT}` }
      });
      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.status, 'ok');
    });

    await runTest('Unsupported HTTP method (PATCH) on /api returns 405 Method Not Allowed', async () => {
      const res = await request({
        path: '/api/intake',
        method: 'PATCH',
        body: { notes: 'patch test' }
      });
      assert.strictEqual(res.status, 405);
      assert.strictEqual(res.body.success, false);
      assert(res.body.error.includes('405') || res.body.error.includes('not allowed'));
    });

    console.log('\n--- Suite 4: Core Intake & Document Workflow Integrity ---');

    // Reset to clean default synthetic data for testing
    await request({ path: '/api/intake/reset', method: 'POST' });
    await request({ path: '/api/documents/reset', method: 'POST' });

    await runTest('GET /api/intake retrieves synthetic client dossier', async () => {
      const res = await request({ path: '/api/intake' });
      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.success, true);
      assert(res.body.intake.caseId.startsWith('SYN-'));
      assert(res.body.intake.petitionerName.includes('Carlos'));
      assert(res.body.intake.beneficiaryName.includes('Sofia'));
    });

    await runTest('PUT /api/intake validates required fields and rejects missing petitioner name', async () => {
      const res = await request({
        path: '/api/intake',
        method: 'PUT',
        body: { petitionerName: '', beneficiaryName: 'Sofia Morales' }
      });
      assert.strictEqual(res.status, 400);
      assert.strictEqual(res.body.success, false);
      assert(res.body.errors.some(e => e.includes('Petitioner Name')));
    });

    await runTest('PUT /api/intake validates required fields and rejects missing beneficiary name', async () => {
      const res = await request({
        path: '/api/intake',
        method: 'PUT',
        body: { petitionerName: 'Carlos Mendoza', beneficiaryName: '   ' }
      });
      assert.strictEqual(res.status, 400);
      assert.strictEqual(res.body.success, false);
      assert(res.body.errors.some(e => e.includes('Beneficiary Name')));
    });

    await runTest('PUT /api/intake updates valid synthetic intake and persists to disk', async () => {
      const res = await request({
        path: '/api/intake',
        method: 'PUT',
        body: {
          ...db.intake,
          petitionerName: 'Carlos Mendoza (Synthetic)',
          beneficiaryName: 'Sofia Morales (Synthetic)',
          petitionerIncome: 88000,
          marriageDate: '2023-04-18',
          hasInadmissibilityIssues: false
        }
      });
      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.success, true);
      assert.strictEqual(res.body.intake.petitionerIncome, 88000);
    });

    await runTest('GET /api/documents returns checklist with verified, translation, and missing counts', async () => {
      const res = await request({ path: '/api/documents' });
      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.success, true);
      assert(Array.isArray(res.body.documents));
      assert(typeof res.body.progress.percentComplete === 'number');
      assert(typeof res.body.progress.needsTranslation === 'number');
    });

    await runTest('PUT /api/documents/:id updates document status and recalculates progress', async () => {
      const res = await request({
        path: '/api/documents/doc-1',
        method: 'PUT',
        body: { status: 'verified', notes: 'Original passport verified in person.' }
      });
      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.success, true);
      assert.strictEqual(res.body.document.status, 'verified');
    });

    await runTest('GET /api/draft compiles human-review follow-up email draft', async () => {
      const res = await request({ path: '/api/draft' });
      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.success, true);
      assert(res.body.draft.body.includes('HUMAN REVIEW NOTICE'));
      assert(res.body.draft.body.includes('8 CFR 103.2(b)(3)'));
    });

    console.log('\n--- Suite 5: Persistence Failure & Rollback Behavior Across Routes ---');

    await runTest('Persistence failure on PUT /api/intake returns HTTP 500 and rolls back intake state', async () => {
      const originalWriteFileSync = fs.writeFileSync;
      fs.writeFileSync = () => {
        throw new Error('EACCES: permission denied, disk write simulated failure');
      };

      const originalIncome = db.intake.petitionerIncome;

      try {
        const res = await request({
          path: '/api/intake',
          method: 'PUT',
          body: {
            ...db.intake,
            petitionerIncome: 999999
          }
        });

        assert.strictEqual(res.status, 500, 'Must return 500 status when persistence fails');
        assert.strictEqual(res.body.success, false, 'Must not claim success on persistence failure');
        assert(res.body.error.includes('persistence error'));
        assert.strictEqual(db.intake.petitionerIncome, originalIncome, 'In-memory state must roll back to original income');
      } finally {
        fs.writeFileSync = originalWriteFileSync;
      }
    });

    await runTest('Persistence failure on POST /api/tasks returns HTTP 500 and rolls back tasks state', async () => {
      const originalWriteFileSync = fs.writeFileSync;
      fs.writeFileSync = () => {
        throw new Error('EIO: simulated disk error on tasks write');
      };

      const initialTasksCount = db.tasks.length;

      try {
        const res = await request({
          path: '/api/tasks',
          method: 'POST',
          body: {
            title: 'Failing Task Creation Test',
            role: 'Paralegal',
            category: 'Case Setup',
            frequency: 'daily',
            minutes: 15,
            bottleneck: 'Testing persistence failure rollback',
            requirement: 'Automatic rollback',
            handoff: 'Managing Partner'
          }
        });

        assert.strictEqual(res.status, 500, 'Must return 500 when disk write fails');
        assert.strictEqual(res.body.success, false);
        assert.strictEqual(db.tasks.length, initialTasksCount, 'db.tasks must not retain unpersisted task');
      } finally {
        fs.writeFileSync = originalWriteFileSync;
      }
    });

    await runTest('Persistence failure on POST /api/forms/certify returns HTTP 500 and rolls back certification', async () => {
      const originalWriteFileSync = fs.writeFileSync;
      fs.writeFileSync = () => {
        throw new Error('ENOSPC: simulated no space on device');
      };

      const originalCert = db.certification;

      try {
        const res = await request({
          path: '/api/forms/certify',
          method: 'POST',
          body: {
            reviewerName: 'Attorney Rollback Test',
            notes: 'Should not persist'
          }
        });

        assert.strictEqual(res.status, 500, 'Must return 500 when certify write fails');
        assert.strictEqual(res.body.success, false);
        assert.strictEqual(db.certification, originalCert, 'db.certification must roll back');
      } finally {
        fs.writeFileSync = originalWriteFileSync;
      }
    });

    await runTest('Persistence failure on POST /api/docket/notice returns HTTP 500 and rolls back docket notice', async () => {
      const originalWriteFileSync = fs.writeFileSync;
      fs.writeFileSync = () => {
        throw new Error('EROFS: simulated read-only filesystem');
      };

      const initialNoticeCount = db.docket.notices.length;

      try {
        const res = await request({
          path: '/api/docket/notice',
          method: 'POST',
          body: {
            receiptNumber: 'IOE0948999999',
            formNumber: 'Form I-130',
            petitioner: 'Carlos Mendoza',
            beneficiary: 'Sofia Morales',
            noticeDate: '2026-10-15'
          }
        });

        assert.strictEqual(res.status, 500, 'Must return 500 when docket write fails');
        assert.strictEqual(res.body.success, false);
        assert.strictEqual(db.docket.notices.length, initialNoticeCount, 'db.docket.notices must not retain unpersisted notice');
      } finally {
        fs.writeFileSync = originalWriteFileSync;
      }
    });

    await runTest('Persistence failure on POST /api/portal/upload returns HTTP 500 and rolls back documents', async () => {
      const originalWriteFileSync = fs.writeFileSync;
      fs.writeFileSync = () => {
        throw new Error('EBUSY: simulated resource busy');
      };

      const originalDocStatus = db.documents.find(d => d.id === 'doc-2').status;

      try {
        const res = await request({
          path: '/api/portal/upload',
          method: 'POST',
          body: {
            docId: 'doc-2',
            fileName: 'client_marriage_cert.pdf',
            hasCertifiedTranslation: false,
            notes: 'Rollback test upload'
          }
        });

        assert.strictEqual(res.status, 500, 'Must return 500 when portal upload write fails');
        assert.strictEqual(res.body.success, false);
        assert.strictEqual(db.documents.find(d => d.id === 'doc-2').status, originalDocStatus, 'Document status must roll back');
      } finally {
        fs.writeFileSync = originalWriteFileSync;
      }
    });

  } finally {
    await stopServer();
  }

  console.log('\n============================================================');
  console.log(`📊 TEST RESULTS: ${passedTests} / ${totalTests} PASSED`);
  console.log('============================================================\n');

  if (passedTests === totalTests) {
    console.log('🎉 ALL LOCAL SECURITY & INTAKE CHECKS VERIFIED SUCCESSFULLY!\n');
  } else {
    console.error('❌ SOME CHECKS FAILED!\n');
    process.exit(1);
  }
}

runLocalSecurityTests();
