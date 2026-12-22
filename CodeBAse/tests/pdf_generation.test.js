/**
 * AUTOMATED VERIFICATION SUITE — USCIS PDF PACKET GENERATOR
 * Run via: node tests/pdf_generation.test.js
 */

const assert = require('assert');
const { generatePacketPdf } = require('../pdf_generator.js');
const { DEFAULT_INTAKE_RECORD } = require('../app.js');

let passedTests = 0;
let totalTests = 0;

async function runTest(name, fn) {
  totalTests++;
  try {
    await fn();
    console.log(`  ✅ PASS: ${name}`);
    passedTests++;
  } catch (err) {
    console.error(`  ❌ FAIL: ${name}`);
    console.error(`     Reason: ${err.message}`);
    process.exitCode = 1;
  }
}

async function runAll() {
  console.log('\n============================================================');
  console.log('🧪 RUNNING USCIS PDF GENERATION TEST SUITE');
  console.log('============================================================\n');

  console.log('--- Suite 1: PDF Document Synthesis ---');

  await runTest('Generates valid multi-page PDF bytes from intake record', async () => {
    const pdfBytes = await generatePacketPdf(
      DEFAULT_INTAKE_RECORD,
      { reviewerName: 'Managing Attorney Victoria Vance', certifiedAt: new Date().toISOString() },
      { readinessScore: 100 }
    );

    assert(pdfBytes instanceof Uint8Array);
    assert(pdfBytes.length > 1000); // Should be a valid multi-page PDF

    // Check PDF magic header %PDF-
    const header = String.fromCharCode(...pdfBytes.slice(0, 5));
    assert.strictEqual(header, '%PDF-');
  });

  await runTest('Handles missing or partial intake data gracefully', async () => {
    const pdfBytes = await generatePacketPdf(null, null, null);
    assert(pdfBytes instanceof Uint8Array);
    assert(pdfBytes.length > 1000);
  });

  console.log('\n============================================================');
  console.log(`📊 TEST RESULTS: ${passedTests} / ${totalTests} PASSED`);
  console.log('============================================================\n');

  if (passedTests === totalTests) {
    console.log('🎉 ALL PDF GENERATION CHECKS VERIFIED SUCCESSFULLY!\n');
  } else {
    console.error('❌ SOME CHECKS FAILED!\n');
    process.exit(1);
  }
}

runAll();
