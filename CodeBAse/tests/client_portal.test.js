const test = require('node:test');
const assert = require('node:assert/strict');
const {
  calculateClientPortalStatus,
  simulateClientDocumentUpload,
  TRANSLATOR_CERTIFICATE_TEMPLATE
} = require('../app.js');

test('Client Portal: TRANSLATOR_CERTIFICATE_TEMPLATE compliance', () => {
  assert.ok(TRANSLATOR_CERTIFICATE_TEMPLATE.includes('8 CFR § 103.2(b)(3)'), 'Must cite 8 CFR § 103.2(b)(3)');
  assert.ok(TRANSLATOR_CERTIFICATE_TEMPLATE.includes('competent and fluent'), 'Must affirm competence and fluency in both languages');
  assert.ok(TRANSLATOR_CERTIFICATE_TEMPLATE.includes('complete translation'), 'Must affirm complete and accurate translation');
});

test('Client Portal: calculateClientPortalStatus calculates progress accurately', () => {
  const mockIntake = {
    caseId: 'SYN-2026-0842',
    petitionerName: 'Carlos Mendoza',
    beneficiaryName: 'Sofia Morales'
  };

  const mockDocs = [
    { id: 'doc-1', title: 'Passport', status: 'verified', category: 'Identity' },
    { id: 'doc-2', title: 'Birth Certificate', status: 'needs_translation', category: 'Civil Records' },
    { id: 'doc-3', title: 'Tax Transcripts', status: 'missing', category: 'Financial' },
    { id: 'doc-4', title: 'Paystubs', status: 'verified', category: 'Financial' }
  ];

  const status = calculateClientPortalStatus(mockIntake, mockDocs);

  assert.strictEqual(status.totalDocuments, 4);
  assert.strictEqual(status.verifiedCount, 2);
  assert.strictEqual(status.percentComplete, 50);
  assert.strictEqual(status.actionItems.length, 2);
  assert.strictEqual(status.isComplete, false);

  // Check action item filtering
  const transItem = status.actionItems.find(i => i.id === 'doc-2');
  assert.ok(transItem, 'Must have doc-2 in action items');
  assert.strictEqual(transItem.status, 'needs_translation');

  const missItem = status.actionItems.find(i => i.id === 'doc-3');
  assert.ok(missItem, 'Must have doc-3 in action items');
  assert.strictEqual(missItem.status, 'missing');
});

test('Client Portal: simulateClientDocumentUpload enforces translation rules', () => {
  const mockDocs = [
    {
      id: 'doc-birth-cert',
      title: 'Beneficiary Birth Certificate (Foreign)',
      status: 'needs_translation',
      notes: 'Mexican birth certificate requires certified English translation'
    },
    {
      id: 'doc-tax-return',
      title: 'Form 1040 Tax Return',
      status: 'missing',
      notes: 'Most recent tax year'
    }
  ];

  // 1. Upload foreign doc WITHOUT certified translation
  const res1 = simulateClientDocumentUpload(mockDocs, {
    docId: 'doc-birth-cert',
    fileName: 'birth_cert.jpg',
    hasCertifiedTranslation: false
  });
  assert.strictEqual(res1.success, true);
  assert.strictEqual(res1.document.status, 'needs_translation', 'Should still require translation if uncertified');
  assert.ok(res1.document.notes.includes('certified English translation still required'));

  // 2. Upload foreign doc WITH certified translation
  const res2 = simulateClientDocumentUpload(mockDocs, {
    docId: 'doc-birth-cert',
    fileName: 'birth_cert_translated.pdf',
    hasCertifiedTranslation: true
  });
  assert.strictEqual(res2.success, true);
  assert.strictEqual(res2.document.status, 'verified', 'Should be verified when uploaded with certified translation');
  assert.ok(res2.document.notes.includes('8 CFR § 103.2(b)(3)'));

  // 3. Upload standard US document without translation check
  const res3 = simulateClientDocumentUpload(mockDocs, {
    docId: 'doc-tax-return',
    fileName: 'tax_return_2025.pdf',
    hasCertifiedTranslation: false
  });
  assert.strictEqual(res3.success, true);
  assert.strictEqual(res3.document.status, 'verified', 'Standard document should be verified upon upload');
});
