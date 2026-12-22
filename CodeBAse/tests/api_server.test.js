/**
 * AUTOMATED INTEGRATION TEST SUITE — BACKEND REST API SERVER
 * Run via: node tests/api_server.test.js
 */

const assert = require('assert');
const http = require('http');
const { app, startServer, stopServer } = require('../server.js');

const TEST_PORT = 3003;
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

function request(method, path, body = null) {
  return new Promise((resolve, reject) => {
    const payload = body ? JSON.stringify(body) : null;
    const req = http.request({
      hostname: 'localhost',
      port: TEST_PORT,
      path,
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(payload ? { 'Content-Length': Buffer.byteLength(payload) } : {})
      }
    }, (res) => {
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

async function runAllTests() {
  console.log('\n============================================================');
  console.log('🧪 RUNNING BACKEND REST API AUTOMATED INTEGRATION TEST SUITE');
  console.log('============================================================\n');

  await startServer(TEST_PORT);

  try {
    // 1. Health check
    await runTest('GET /api/health returns 200 and healthy status', async () => {
      const res = await request('GET', '/api/health');
      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.status, 'ok');
      assert(res.body.database.tasksCount >= 0);
    });

    // 2. Tasks listing
    await runTest('GET /api/tasks returns discovery tasks list and metrics', async () => {
      const res = await request('GET', '/api/tasks');
      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.success, true);
      assert(Array.isArray(res.body.tasks));
      assert(typeof res.body.metrics.totalMonthlyHours === 'number');
    });

    // 3. Task validation error
    await runTest('POST /api/tasks rejects invalid task with 400', async () => {
      const res = await request('POST', '/api/tasks', { title: 'ab' });
      assert.strictEqual(res.status, 400);
      assert.strictEqual(res.body.success, false);
      assert(res.body.errors.length > 0);
    });

    // 4. Task creation
    let createdTaskId = null;
    await runTest('POST /api/tasks creates new task and persists to database', async () => {
      const res = await request('POST', '/api/tasks', {
        title: 'Drafting Form I-765 Employment Authorization',
        role: 'Paralegal',
        category: 'Form Prep & Data Entry',
        frequency: 'weekly',
        minutes: 45,
        bottleneck: 'Manual re-typing of client biographic details',
        requirement: 'Automated data pre-fill from intake',
        handoff: 'Attorney review before submission'
      });
      assert.strictEqual(res.status, 201);
      assert.strictEqual(res.body.success, true);
      assert(res.body.task.id);
      createdTaskId = res.body.task.id;
    });

    // 5. Task deletion
    await runTest('DELETE /api/tasks/:id deletes task and returns updated metrics', async () => {
      assert(createdTaskId);
      const res = await request('DELETE', `/api/tasks/${createdTaskId}`);
      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.success, true);
    });

    // 6. Intake get & update
    await runTest('GET /api/intake returns synthetic case profile', async () => {
      const res = await request('GET', '/api/intake');
      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.success, true);
      assert(res.body.intake.petitionerName);
    });

    await runTest('PUT /api/intake updates intake data with validation', async () => {
      const res = await request('PUT', '/api/intake', {
        petitionerName: 'Carlos Mendoza (Synthetic)',
        beneficiaryName: 'Sofia Morales (Synthetic)',
        marriageDate: '2023-04-18',
        petitionerIncome: 82000,
        hasInadmissibilityIssues: true
      });
      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.success, true);
      assert.strictEqual(res.body.intake.petitionerIncome, 82000);
      assert(res.body.validation.warnings.some(w => w.toLowerCase().includes('attorney')));
    });

    // 7. Documents progress
    await runTest('GET /api/documents returns checklist and progress percentage', async () => {
      const res = await request('GET', '/api/documents');
      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.success, true);
      assert(typeof res.body.progress.percentComplete === 'number');
    });

    // 8. Follow-up draft
    await runTest('GET /api/draft compiles deterministic draft with safety disclaimer', async () => {
      const res = await request('GET', '/api/draft');
      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.success, true);
      assert(res.body.draft.subject.includes('[DRAFT FOR STAFF REVIEW]'));
      assert(res.body.draft.body.includes('HUMAN REVIEW NOTICE'));
    });

    // 9. Executive audit
    await runTest('GET /api/audit computes annual financial and hours drag', async () => {
      const res = await request('GET', '/api/audit?rate=50');
      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.success, true);
      assert.strictEqual(res.body.audit.hourlyRate, 50);
      assert(res.body.audit.annualCost > 0);
    });

    // 10. Form Field Mapping
    await runTest('GET /api/forms/mapping returns mapped Form I-130 & I-485 schemas', async () => {
      const res = await request('GET', '/api/forms/mapping');
      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.success, true);
      assert(res.body.mapping.formI130);
      assert(res.body.mapping.formI485);
    });

    // 11. Form Packet Consistency Audit
    await runTest('GET /api/forms/audit returns cross-form consistency score', async () => {
      const res = await request('GET', '/api/forms/audit');
      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.success, true);
      assert(typeof res.body.audit.readinessScore === 'number');
    });

    // 12. Attorney Certification
    await runTest('POST /api/forms/certify logs attorney review sign-off', async () => {
      const res = await request('POST', '/api/forms/certify', {
        reviewerName: 'Managing Attorney Victoria Vance',
        notes: 'Verified all civil records meet State Dept reciprocity schedule.'
      });
      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.success, true);
      assert.strictEqual(res.body.certification.reviewerName, 'Managing Attorney Victoria Vance');
    });

    // 13. Docket Ledger retrieval
    await runTest('GET /api/docket returns active receipt notices and metrics', async () => {
      const res = await request('GET', '/api/docket');
      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.success, true);
      assert(Array.isArray(res.body.docket.notices));
      assert(res.body.docket.notices.length >= 3);
      assert(res.body.docket.metrics.totalNotices >= 3);
    });

    // 14. Docket Notice logging
    await runTest('POST /api/docket/notice logs new Form I-797C notice with validation', async () => {
      const res = await request('POST', '/api/docket/notice', {
        receiptNumber: 'IOE0948213499',
        formNumber: 'Form I-131',
        beneficiary: 'Sofia Morales (Synthetic)',
        noticeDate: '2026-08-20'
      });
      assert.strictEqual(res.status, 201);
      assert.strictEqual(res.body.success, true);
      assert.strictEqual(res.body.notice.receiptNumber, 'IOE0948213499');
    });

    // 15. Milestone Stage advance
    await runTest('PUT /api/docket/notice/:id/stage updates case milestone stage', async () => {
      const res = await request('PUT', '/api/docket/notice/docket-1/stage', {
        stageIndex: 4,
        stageName: 'Interview Scheduled'
      });
      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.success, true);
      assert.strictEqual(res.body.notice.stageIndex, 4);
      assert.strictEqual(res.body.notice.currentStage, 'Interview Scheduled');
    });

    // 16. Statutory RFE docketing
    await runTest('POST /api/docket/rfe calculates and logs 87-day statutory deadline', async () => {
      const res = await request('POST', '/api/docket/rfe', {
        noticeId: 'docket-1',
        rfeTitle: 'Original Marriage Certificate Inspection',
        noticeDate: '2026-09-15',
        statutoryDays: 87
      });
      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.success, true);
      assert(res.body.deadline.dueDate);
      assert.strictEqual(res.body.notice.rfe.rfeTitle, 'Original Marriage Certificate Inspection');
    });

    // 17. Attorney Docket certification
    await runTest('POST /api/docket/certify records supervising attorney docket review', async () => {
      const res = await request('POST', '/api/docket/certify', {
        reviewerName: 'Managing Attorney Victoria Vance',
        notes: 'Verified all docket notice dates and locked 87-day RFE response into master calendar.'
      });
      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.success, true);
      assert.strictEqual(res.body.certification.reviewerName, 'Managing Attorney Victoria Vance');
    });

    // 18. Official USCIS PDF Packet Generation & Streaming
    await runTest('GET /api/forms/pdf generates and streams multi-page official PDF filing packet', async () => {
      const res = await request('GET', '/api/forms/pdf');
      assert.strictEqual(res.status, 200);
      assert(res.headers['content-type'].includes('application/pdf'), 'Content-Type must be application/pdf');
      assert(res.headers['content-disposition'].includes('attachment'), 'Content-Disposition must be attachment');
      assert(res.headers['content-disposition'].includes('.pdf'), 'Attachment must have .pdf extension');
      assert(res.raw.startsWith('%PDF'), 'Binary stream must begin with standard PDF header');
    });

    // 19. Client Portal Status & Guidelines
    await runTest('GET /api/portal/status returns client action items, progress, and translator template', async () => {
      const res = await request('GET', '/api/portal/status');
      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.success, true);
      assert(res.body.portal.caseId);
      assert(typeof res.body.portal.percentComplete === 'number');
      assert(Array.isArray(res.body.portal.actionItems));
      assert(res.body.portal.translatorTemplate.includes('8 CFR § 103.2(b)(3)'));
    });

    // 20. Client Portal Document Upload & Translation Validation
    await runTest('POST /api/portal/upload handles client upload with certified translation and updates document status', async () => {
      const res = await request('POST', '/api/portal/upload', {
        docId: 'doc-4',
        fileName: 'mexican_birth_certificate_translated.pdf',
        hasCertifiedTranslation: true,
        notes: 'Translation certified by ATA-certified translator Maria Gomez.'
      });
      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.success, true);
      assert.strictEqual(res.body.document.status, 'verified');
      assert(res.body.document.notes.includes('8 CFR § 103.2(b)(3)'));
    });

  } finally {
    await stopServer();
  }

  console.log('\n============================================================');
  console.log(`📊 TEST RESULTS: ${passedTests} / ${totalTests} PASSED`);
  console.log('============================================================\n');

  if (passedTests === totalTests) {
    console.log('🎉 ALL BACKEND API CHECKS VERIFIED SUCCESSFULLY!\n');
  } else {
    console.error('❌ SOME CHECKS FAILED!\n');
    process.exit(1);
  }
}

runAllTests();
