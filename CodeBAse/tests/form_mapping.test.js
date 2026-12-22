/**
 * AUTOMATED VERIFICATION SUITE — FORM FIELD MAPPING & PACKET ASSEMBLY
 * Run via: node tests/form_mapping.test.js
 */

const assert = require('assert');
const {
  mapIntakeToUSCISForms,
  auditPacketConsistency,
  DEFAULT_INTAKE_RECORD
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
console.log('🧪 RUNNING FORM FIELD MAPPING & PACKET AUDIT TEST SUITE');
console.log('============================================================\n');

// ----------------------------------------------------------------------------
// SUITE 1: Form Field Mapping Logic
// ----------------------------------------------------------------------------
console.log('--- Suite 1: Form Field Mapping Schemas ---');

runTest('Maps synthetic intake record to Form I-130 schema fields', () => {
  const mapping = mapIntakeToUSCISForms(DEFAULT_INTAKE_RECORD);
  assert(mapping.formI130);
  assert.strictEqual(mapping.formI130.formNumber, 'Form I-130');
  
  // Petitioner Part 2
  const petField = mapping.formI130.fields.find(f => f.fieldId === 'I130_Part2_PetitionerName');
  assert(petField);
  assert.strictEqual(petField.value, 'Carlos Mendoza (Synthetic)');
  assert.strictEqual(petField.status, 'mapped');

  // Beneficiary Part 4
  const benField = mapping.formI130.fields.find(f => f.fieldId === 'I130_Part4_BeneficiaryName');
  assert(benField);
  assert.strictEqual(benField.value, 'Sofia Morales (Synthetic)');
});

runTest('Maps synthetic intake record to Form I-485 schema fields', () => {
  const mapping = mapIntakeToUSCISForms(DEFAULT_INTAKE_RECORD);
  assert(mapping.formI485);
  assert.strictEqual(mapping.formI485.formNumber, 'Form I-485');
  
  // Beneficiary Part 1
  const appField = mapping.formI485.fields.find(f => f.fieldId === 'I485_Part1_ApplicantName');
  assert(appField);
  assert.strictEqual(appField.value, 'Sofia Morales (Synthetic)');
  
  // Application Category Part 2
  const catField = mapping.formI485.fields.find(f => f.fieldId === 'I485_Part2_ApplicationCategory');
  assert(catField);
  assert(catField.value.includes('Immediate Relative'));
});

// ----------------------------------------------------------------------------
// SUITE 2: Cross-Form Packet Consistency & Validation Audit
// ----------------------------------------------------------------------------
console.log('--- Suite 2: Cross-Form Consistency & Audit Rules ---');

runTest('Audits packet consistency with zero mismatches for clean intake', () => {
  const mapping = mapIntakeToUSCISForms(DEFAULT_INTAKE_RECORD);
  const audit = auditPacketConsistency(mapping, DEFAULT_INTAKE_RECORD);
  
  assert.strictEqual(audit.hasCriticalMismatches, false);
  assert.strictEqual(audit.readinessScore, 100);
  assert.strictEqual(audit.mismatches.length, 0);
  assert(audit.mappedCount > 10);
});

runTest('Detects missing mandatory fields and lowers packet readiness score', () => {
  const incompleteIntake = {
    ...DEFAULT_INTAKE_RECORD,
    marriageDate: '',
    petitionerIncome: null
  };
  const mapping = mapIntakeToUSCISForms(incompleteIntake);
  const audit = auditPacketConsistency(mapping, incompleteIntake);

  assert.strictEqual(audit.readinessScore < 100, true);
  assert(audit.unmappedFields.some(f => f.toLowerCase().includes('marriage')));
});

runTest('Flags attorney inadmissibility review gate in packet audit', () => {
  const inadmIntake = {
    ...DEFAULT_INTAKE_RECORD,
    hasInadmissibilityIssues: true
  };
  const mapping = mapIntakeToUSCISForms(inadmIntake);
  const audit = auditPacketConsistency(mapping, inadmIntake);

  assert.strictEqual(audit.requiresAttorneyIntervention, true);
  assert(audit.warnings.some(w => w.includes('Attorney')));
});

// ----------------------------------------------------------------------------
// SUMMARY
// ----------------------------------------------------------------------------
console.log('\n============================================================');
console.log(`📊 TEST RESULTS: ${passedTests} / ${totalTests} PASSED`);
console.log('============================================================\n');

if (passedTests === totalTests) {
  console.log('🎉 ALL FORM MAPPING & PACKET AUDIT CHECKS VERIFIED SUCCESSFULLY!\n');
} else {
  console.error('❌ SOME CHECKS FAILED!\n');
  process.exit(1);
}
