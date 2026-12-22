/**
 * AUTOMATED VERIFICATION SUITE — INTAKE & DOCUMENT COLLECTION ENGINE
 * Run via: node tests/intake_workflow.test.js
 */

const assert = require('assert');
const {
  validateIntakeRecord,
  calculateDocumentChecklistProgress,
  generateFollowUpDraft,
  DEFAULT_INTAKE_RECORD,
  DEFAULT_DOCUMENT_CHECKLIST
} = require('../app.js');

let passedTests = 0;
let totalTests = 0;

function runTest(name, fn) {
  totalTests++;
  try {
    fn();
    console.log(`  ✅ PASS: ${name}`);
    passedTests++;
  } catch (err) {
    console.error(`  ❌ FAIL: ${name}`);
    console.error(`     Reason: ${err.message}`);
    process.exitCode = 1;
  }
}

console.log('\n============================================================');
console.log('🧪 RUNNING INTAKE & DOCUMENT ENGINE AUTOMATED TEST SUITE');
console.log('============================================================\n');

// ----------------------------------------------------------------------------
// SUITE 1: Intake Record Validation
// ----------------------------------------------------------------------------
console.log('--- Suite 1: Intake Record Validation Rules ---');

runTest('Rejects intake with missing petitioner or beneficiary name', () => {
  const res = validateIntakeRecord({
    petitionerName: '',
    beneficiaryName: '',
    marriageDate: '2022-05-10',
    caseType: 'I-130 / I-485'
  });
  assert.strictEqual(res.valid, false);
  assert(res.errors.some(e => e.includes('Petitioner Name')));
  assert(res.errors.some(e => e.includes('Beneficiary Name')));
});

runTest('Validates complete synthetic intake record with zero errors', () => {
  const res = validateIntakeRecord(DEFAULT_INTAKE_RECORD);
  assert.strictEqual(res.valid, true);
  assert.strictEqual(res.errors.length, 0);
});

runTest('Flags inadmissibility issues for mandatory attorney review', () => {
  const res = validateIntakeRecord({
    ...DEFAULT_INTAKE_RECORD,
    hasInadmissibilityIssues: true
  });
  assert(res.warnings.some(w => w.toLowerCase().includes('attorney review')));
});

runTest('Catches missing or invalid household income figure', () => {
  const res = validateIntakeRecord({
    ...DEFAULT_INTAKE_RECORD,
    petitionerIncome: -100
  });
  assert.strictEqual(res.valid, false);
  assert(res.errors.some(e => e.includes('Income')));
});

// ----------------------------------------------------------------------------
// SUITE 2: Document Checklist Progress Calculation
// ----------------------------------------------------------------------------
console.log('--- Suite 2: Document Checklist Progress Calculation ---');

runTest('Calculates correct completion percentage and category counts', () => {
  const mockDocs = [
    { id: '1', title: 'Doc 1', status: 'verified' },
    { id: '2', title: 'Doc 2', status: 'verified' },
    { id: '3', title: 'Doc 3', status: 'needs_translation' },
    { id: '4', title: 'Doc 4', status: 'missing' }
  ];
  const progress = calculateDocumentChecklistProgress(mockDocs);
  assert.strictEqual(progress.total, 4);
  assert.strictEqual(progress.verified, 2);
  assert.strictEqual(progress.needsTranslation, 1);
  assert.strictEqual(progress.missing, 1);
  assert.strictEqual(progress.percentComplete, 50);
  assert.strictEqual(progress.isComplete, false);
});

runTest('Handles 100% verified documents correctly', () => {
  const allVerified = [
    { id: '1', title: 'Doc 1', status: 'verified' },
    { id: '2', title: 'Doc 2', status: 'verified' }
  ];
  const progress = calculateDocumentChecklistProgress(allVerified);
  assert.strictEqual(progress.percentComplete, 100);
  assert.strictEqual(progress.isComplete, true);
  assert.strictEqual(progress.outstandingCount, 0);
});

runTest('Handles empty document list gracefully', () => {
  const progress = calculateDocumentChecklistProgress([]);
  assert.strictEqual(progress.total, 0);
  assert.strictEqual(progress.percentComplete, 0);
  assert.strictEqual(progress.isComplete, false);
});

// ----------------------------------------------------------------------------
// SUITE 3: Deterministic Staff Follow-up Draft Generator
// ----------------------------------------------------------------------------
console.log('--- Suite 3: Staff Follow-up Draft Generator ---');

runTest('Generates structured draft containing only unverified documents', () => {
  const docs = [
    { id: '1', title: 'Petitioner Passport', status: 'verified' },
    { id: '2', title: 'Beneficiary Birth Certificate', status: 'needs_translation' },
    { id: '3', title: 'Form I-864 Tax Transcripts', status: 'missing' }
  ];
  const draft = generateFollowUpDraft('Carlos & Sofia Mendoza', 'SYN-2026-0842', docs, 'Legal Assistant Maria');
  
  // Subject check
  assert(draft.subject.includes('[DRAFT FOR STAFF REVIEW]'));
  assert(draft.subject.includes('SYN-2026-0842'));
  
  // Body check: includes missing items and translation guidance
  assert(draft.body.includes('Beneficiary Birth Certificate'));
  assert(draft.body.includes('Form I-864 Tax Transcripts'));
  assert(draft.body.includes('translation'));
  
  // Body check: excludes verified items from the action-required section
  assert(!draft.body.includes('• Petitioner Passport (Action Required)'));
  
  // Mandatory human handoff notice check
  assert(draft.body.includes('HUMAN REVIEW NOTICE'));
  assert.strictEqual(draft.outstandingCount, 2);
});

runTest('Generates completion confirmation message when all documents are verified', () => {
  const docs = [
    { id: '1', title: 'Doc 1', status: 'verified' },
    { id: '2', title: 'Doc 2', status: 'verified' }
  ];
  const draft = generateFollowUpDraft('Carlos Mendoza', 'SYN-2026-0842', docs, 'Staff');
  assert(draft.body.includes('All required documentation has been received and verified'));
  assert.strictEqual(draft.outstandingCount, 0);
});

runTest('Guarantees synthetic data compliance in default records', () => {
  assert(DEFAULT_INTAKE_RECORD.petitionerName.includes('Carlos'));
  assert(DEFAULT_DOCUMENT_CHECKLIST.length >= 5);
  assert(DEFAULT_DOCUMENT_CHECKLIST.every(d => d.id && d.title && d.status));
});

// ----------------------------------------------------------------------------
// SUMMARY
// ----------------------------------------------------------------------------
console.log('\n============================================================');
console.log(`📊 TEST RESULTS: ${passedTests} / ${totalTests} PASSED`);
console.log('============================================================\n');

if (passedTests === totalTests) {
  console.log('🎉 ALL INTAKE & DOCUMENT ENGINE CHECKS VERIFIED SUCCESSFULLY!\n');
} else {
  console.error('❌ SOME CHECKS FAILED!\n');
  process.exit(1);
}
