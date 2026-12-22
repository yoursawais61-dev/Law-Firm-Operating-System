/**
 * AUTOMATED VERIFICATION SUITE — USCIS DOCKETING & RFE STATUTORY DEADLINE ENGINE
 * Run via: node tests/docketing_workflow.test.js
 */

const assert = require('assert');
const {
  validateReceiptNumber,
  calculateRfeDeadline,
  validateDocketNotice,
  calculateDocketMetrics,
  DEFAULT_DOCKET_NOTICES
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
console.log('🧪 RUNNING USCIS DOCKETING & RFE DEADLINE TEST SUITE');
console.log('============================================================\n');

// ----------------------------------------------------------------------------
// SUITE 1: Receipt Number Validation
// ----------------------------------------------------------------------------
console.log('--- Suite 1: USCIS Receipt Number Format Rules ---');

runTest('Validates standard 13-character USCIS receipt number (IOE0948213401)', () => {
  const result = validateReceiptNumber('IOE0948213401');
  assert.strictEqual(result.valid, true);
  assert.strictEqual(result.cleanNumber, 'IOE0948213401');
  assert.strictEqual(result.formatted, 'IOE-094-821-3401');
  assert.strictEqual(result.prefix, 'IOE');
  assert(result.serviceCenter.includes('Electronic Immigration System'));
});

runTest('Accepts formatted receipt number with hyphens or spaces and cleans it', () => {
  const result = validateReceiptNumber('LIN-249-012-3456');
  assert.strictEqual(result.valid, true);
  assert.strictEqual(result.cleanNumber, 'LIN2490123456');
  assert(result.serviceCenter.includes('Nebraska Service Center'));
});

runTest('Identifies Texas Service Center (SRC) and Vermont (EAC)', () => {
  const src = validateReceiptNumber('SRC2390012345');
  assert.strictEqual(src.valid, true);
  assert(src.serviceCenter.includes('Texas Service Center'));

  const eac = validateReceiptNumber('EAC2290054321');
  assert.strictEqual(eac.valid, true);
  assert(eac.serviceCenter.includes('Vermont Service Center'));
});

runTest('Rejects receipt numbers with incorrect length or invalid characters', () => {
  assert.strictEqual(validateReceiptNumber('').valid, false);
  assert.strictEqual(validateReceiptNumber('IOE123').valid, false); // too short
  assert.strictEqual(validateReceiptNumber('1234567890123').valid, false); // missing prefix
  assert.strictEqual(validateReceiptNumber('ABCD123456789').valid, false); // 4 letters
});

// ----------------------------------------------------------------------------
// SUITE 2: Statutory RFE Deadline Calculation (8 CFR § 103.2(b)(8))
// ----------------------------------------------------------------------------
console.log('\n--- Suite 2: Statutory RFE Deadline Arithmetic & Weekend Adjustments ---');

runTest('Calculates 87 calendar days window and adjusts Sunday to Monday', () => {
  // Notice date 2026-09-10 + 87 days falls on Sunday, Dec 6, 2026 -> adjusted to Monday, Dec 7, 2026
  const deadline = calculateRfeDeadline('2026-09-10', 87, '2026-10-13');
  assert.strictEqual(deadline.valid, true);
  assert.strictEqual(deadline.dueDate, '2026-12-07');
  assert.strictEqual(deadline.isWeekendAdjusted, true);
  assert.strictEqual(deadline.weekendAdjustmentDays, 1);
  assert(deadline.daysRemaining > 0);
  assert.strictEqual(deadline.citation, '8 CFR § 103.2(b)(8)(iv)');
});

runTest('Calculates statutory deadline falling on a weekday without adjustment', () => {
  // Notice date 2026-08-01 + 87 days is Oct 27, 2026 (Tuesday)
  const deadline = calculateRfeDeadline('2026-08-01', 87, '2026-10-13');
  assert.strictEqual(deadline.valid, true);
  assert.strictEqual(deadline.dueDate, '2026-10-27');
  assert.strictEqual(deadline.isWeekendAdjusted, false);
});

// ----------------------------------------------------------------------------
// SUITE 3: Urgency Level Thresholds
// ----------------------------------------------------------------------------
console.log('\n--- Suite 3: Urgency Classification & Abandonment Risk ---');

runTest('Flags expired deadline (< 0 days remaining) as EXPIRED abandonment risk', () => {
  // Due in August against October 13 reference date
  const deadline = calculateRfeDeadline('2026-05-01', 87, '2026-10-13');
  assert.strictEqual(deadline.urgencyLevel, 'expired');
  assert.strictEqual(deadline.urgencyClass, 'urgency-expired');
  assert(deadline.urgencyLabel.includes('EXPIRED'));
});

runTest('Flags deadline <= 14 days as CRITICAL URGENCY', () => {
  // Notice date where due date is 10 days away from 2026-10-13 -> target Oct 23
  // 87 days prior to Oct 23 is July 28
  const deadline = calculateRfeDeadline('2026-07-28', 87, '2026-10-13');
  assert.strictEqual(deadline.urgencyLevel, 'critical');
  assert.strictEqual(deadline.urgencyClass, 'urgency-critical');
});

runTest('Flags deadline between 15 and 30 days as ACTION REQUIRED', () => {
  // 87 days prior to Nov 5 is Aug 10
  const deadline = calculateRfeDeadline('2026-08-10', 87, '2026-10-13');
  assert.strictEqual(deadline.urgencyLevel, 'warning');
  assert.strictEqual(deadline.urgencyClass, 'urgency-warning');
});

// ----------------------------------------------------------------------------
// SUITE 4: Aggregate Docket Metrics
// ----------------------------------------------------------------------------
console.log('\n--- Suite 4: Docket Aggregate Metrics ---');

runTest('Aggregates metrics accurately across default synthetic notices', () => {
  const metrics = calculateDocketMetrics(DEFAULT_DOCKET_NOTICES, '2026-10-13');
  assert.strictEqual(metrics.totalNotices, 3);
  assert.strictEqual(metrics.activeRfeCount, 1);
  assert(metrics.nextDeadline !== null);
  assert.strictEqual(metrics.nextDeadline.formNumber, 'Form I-485');
  assert.strictEqual(metrics.nextDeadline.dueDate, '2026-12-07');
});

runTest('Handles empty notice list gracefully', () => {
  const metrics = calculateDocketMetrics([], '2026-10-13');
  assert.strictEqual(metrics.totalNotices, 0);
  assert.strictEqual(metrics.activeRfeCount, 0);
  assert.strictEqual(metrics.nextDeadline, null);
});

// ----------------------------------------------------------------------------
// SUITE 5: Notice Record Validation
// ----------------------------------------------------------------------------
console.log('\n--- Suite 5: Docket Record Validation ---');

runTest('Rejects notice with missing required fields', () => {
  const val = validateDocketNotice({});
  assert.strictEqual(val.valid, false);
  assert(val.errors.length >= 3);
});

runTest('Accepts valid notice record', () => {
  const val = validateDocketNotice({
    receiptNumber: 'IOE0948213401',
    formNumber: 'Form I-130',
    beneficiary: 'Sofia Morales (Synthetic)',
    noticeDate: '2026-08-15'
  });
  assert.strictEqual(val.valid, true);
  assert.strictEqual(val.errors.length, 0);
});

console.log('\n============================================================');
console.log(`📊 TEST RESULTS: ${passedTests} / ${totalTests} PASSED`);
console.log('============================================================\n');

if (passedTests === totalTests) {
  console.log('🎉 ALL USCIS DOCKETING & RFE CHECKS VERIFIED SUCCESSFULLY!\n');
} else {
  console.error('❌ SOME CHECKS FAILED!\n');
  process.exit(1);
}
