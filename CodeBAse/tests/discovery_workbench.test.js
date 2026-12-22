/**
 * AUTOMATED VERIFICATION SUITE — OPERATIONAL DISCOVERY WORKBENCH
 * Run via: node tests/discovery_workbench.test.js
 */

const assert = require('assert');
const {
  calculateMonthlyHours,
  validateTask,
  calculateAggregateMetrics,
  filterTasks,
  DEMO_DISCOVERY_TASKS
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
console.log('🧪 RUNNING DISCOVERY WORKBENCH AUTOMATED TEST SUITE');
console.log('============================================================\n');

// ----------------------------------------------------------------------------
// SUITE 1: Task Validation Rules
// ----------------------------------------------------------------------------
console.log('--- Suite 1: Task Validation Rules ---');

runTest('Rejects task with empty title or title < 3 characters', () => {
  const res = validateTask({
    title: 'ab',
    role: 'Paralegal',
    category: 'Document Collection',
    frequency: 'daily',
    minutes: 30,
    bottleneck: 'Valid bottleneck description here',
    handoff: 'Valid attorney handoff here'
  });
  assert.strictEqual(res.valid, false);
  assert(res.errors.some(e => e.includes('Task Title')));
});

runTest('Rejects missing role or category', () => {
  const res = validateTask({
    title: 'Valid Title Here',
    role: '',
    category: '',
    frequency: 'daily',
    minutes: 30,
    bottleneck: 'Valid bottleneck description here',
    handoff: 'Valid attorney handoff here'
  });
  assert.strictEqual(res.valid, false);
  assert(res.errors.some(e => e.includes('Role')));
  assert(res.errors.some(e => e.includes('Category')));
});

runTest('Rejects invalid frequency or minutes out of bounds', () => {
  const res1 = validateTask({
    title: 'Valid Title',
    role: 'Paralegal',
    category: 'Document Collection',
    frequency: 'yearly', // invalid
    minutes: 0, // invalid
    bottleneck: 'Valid bottleneck description here',
    handoff: 'Valid attorney handoff here'
  });
  assert.strictEqual(res1.valid, false);
  assert(res1.errors.some(e => e.includes('frequency')));
  assert(res1.errors.some(e => e.includes('Minutes')));
});

runTest('Rejects missing bottleneck or human handoff', () => {
  const res = validateTask({
    title: 'Valid Title Here',
    role: 'Paralegal',
    category: 'Document Collection',
    frequency: 'daily',
    minutes: 30,
    bottleneck: '',
    handoff: ''
  });
  assert.strictEqual(res.valid, false);
  assert(res.errors.some(e => e.includes('Bottleneck')));
  assert(res.errors.some(e => e.includes('Human Handoff')));
});

runTest('Accepts fully completed discovery item', () => {
  const res = validateTask({
    title: 'Intake Re-Entry into Forms',
    role: 'Legal Assistant',
    category: 'Form Prep & Data Entry',
    frequency: 'daily',
    minutes: 45,
    bottleneck: 'Manual re-typing across multiple USCIS PDFs.',
    handoff: 'Attorney review for legal inadmissibility issues.'
  });
  assert.strictEqual(res.valid, true);
  assert.strictEqual(res.errors.length, 0);
});

// ----------------------------------------------------------------------------
// SUITE 2: Monthly Effort Calculation Formula
// ----------------------------------------------------------------------------
console.log('\n--- Suite 2: Monthly Effort Calculation Formula ---');

runTest('Daily cadence: 60 minutes daily = 21.7 hours/month', () => {
  const hours = calculateMonthlyHours('daily', 60);
  assert.strictEqual(hours, 21.7);
});

runTest('Weekly cadence: 60 minutes weekly = 4.3 hours/month', () => {
  const hours = calculateMonthlyHours('weekly', 60);
  assert.strictEqual(hours, 4.3);
});

runTest('Monthly cadence: 120 minutes monthly = 2.0 hours/month', () => {
  const hours = calculateMonthlyHours('monthly', 120);
  assert.strictEqual(hours, 2.0);
});

runTest('Per case cadence: 30 minutes per case (15 cases) = 7.5 hours/month', () => {
  const hours = calculateMonthlyHours('per_case', 30);
  assert.strictEqual(hours, 7.5);
});

runTest('Returns 0 for zero or non-numeric minutes', () => {
  assert.strictEqual(calculateMonthlyHours('daily', 0), 0);
  assert.strictEqual(calculateMonthlyHours('daily', -10), 0);
  assert.strictEqual(calculateMonthlyHours('daily', 'abc'), 0);
});

// ----------------------------------------------------------------------------
// SUITE 3: Aggregate Metrics & Category Breakdown
// ----------------------------------------------------------------------------
console.log('\n--- Suite 3: Aggregate Metrics & Category Breakdown ---');

runTest('Calculates metrics correctly for empty list', () => {
  const metrics = calculateAggregateMetrics([]);
  assert.strictEqual(metrics.totalTasks, 0);
  assert.strictEqual(metrics.totalMonthlyHours, 0);
  assert.strictEqual(metrics.topCategory, '—');
  assert.strictEqual(metrics.uniqueRolesCount, 0);
  assert.strictEqual(metrics.categoryBreakdown.length, 0);
});

runTest('Aggregates totals and category breakdowns accurately', () => {
  const mockTasks = [
    { role: 'Paralegal', category: 'Document Collection', frequency: 'daily', minutes: 60 }, // 21.7 hrs
    { role: 'Legal Assistant', category: 'Document Collection', frequency: 'daily', minutes: 60 }, // 21.7 hrs
    { role: 'Attorney', category: 'Intake & Screening', frequency: 'weekly', minutes: 60 } // 4.3 hrs
  ];
  const metrics = calculateAggregateMetrics(mockTasks);
  assert.strictEqual(metrics.totalTasks, 3);
  assert.strictEqual(metrics.uniqueRolesCount, 3);
  assert.strictEqual(metrics.totalMonthlyHours, 47.7); // 21.7 + 21.7 + 4.3 = 47.7
  assert.strictEqual(metrics.topCategory, 'Document Collection');
  assert.strictEqual(metrics.categoryBreakdown.length, 2);
  assert.strictEqual(metrics.categoryBreakdown[0].category, 'Document Collection');
  assert.strictEqual(metrics.categoryBreakdown[0].hours, 43.4);
});

// ----------------------------------------------------------------------------
// SUITE 4: Search & Filtering Logic
// ----------------------------------------------------------------------------
console.log('\n--- Suite 4: Search & Filtering Logic ---');

const testSet = [
  { id: '1', title: 'Intake Re-Entry', role: 'Legal Assistant', category: 'Intake & Screening', bottleneck: 'Paper forms', handoff: 'Attorney check' },
  { id: '2', title: 'Document Chasing', role: 'Paralegal', category: 'Document Collection', bottleneck: 'Email ping-pong', handoff: 'Paralegal check' },
  { id: '3', title: 'Fee Invoicing', role: 'Billing & Finance', category: 'Billing & Retainers', bottleneck: 'Manual tally', handoff: 'Partner signoff' }
];

runTest('Filters by text search matching title or bottleneck', () => {
  const res1 = filterTasks(testSet, 'chasing', '', '');
  assert.strictEqual(res1.length, 1);
  assert.strictEqual(res1[0].id, '2');

  const res2 = filterTasks(testSet, 'manual tally', '', '');
  assert.strictEqual(res2.length, 1);
  assert.strictEqual(res2[0].id, '3');
});

runTest('Filters by role', () => {
  const res = filterTasks(testSet, '', 'Paralegal', '');
  assert.strictEqual(res.length, 1);
  assert.strictEqual(res[0].role, 'Paralegal');
});

runTest('Filters by category', () => {
  const res = filterTasks(testSet, '', '', 'Billing & Retainers');
  assert.strictEqual(res.length, 1);
  assert.strictEqual(res[0].category, 'Billing & Retainers');
});

runTest('Combined filter matches precisely', () => {
  const res = filterTasks(testSet, 'Intake', 'Legal Assistant', 'Intake & Screening');
  assert.strictEqual(res.length, 1);
  assert.strictEqual(res[0].id, '1');

  const noMatch = filterTasks(testSet, 'Intake', 'Billing & Finance', '');
  assert.strictEqual(noMatch.length, 0);
});

// ----------------------------------------------------------------------------
// SUITE 5: Demonstration Dataset Integrity
// ----------------------------------------------------------------------------
console.log('\n--- Suite 5: Demonstration Dataset Integrity ---');

runTest('All 6 synthetic demo discovery tasks pass validation with zero errors', () => {
  assert.strictEqual(DEMO_DISCOVERY_TASKS.length, 6, 'Must contain 6 realistic discovery items');
  DEMO_DISCOVERY_TASKS.forEach(task => {
    const res = validateTask(task);
    assert.strictEqual(res.valid, true, `Demo task "${task.title}" failed validation: ${res.errors.join(', ')}`);
  });
});

runTest('Demo tasks span multiple core roles and categories', () => {
  const roles = new Set(DEMO_DISCOVERY_TASKS.map(t => t.role));
  const categories = new Set(DEMO_DISCOVERY_TASKS.map(t => t.category));
  assert(roles.size >= 4, 'Must span at least 4 distinct law firm roles');
  assert(categories.size >= 5, 'Must cover at least 5 distinct operational workflow categories');
});

// ----------------------------------------------------------------------------
// SUMMARY
// ----------------------------------------------------------------------------
console.log('\n============================================================');
console.log(`📊 TEST RESULTS: ${passedTests} / ${totalTests} PASSED`);
console.log('============================================================\n');

if (passedTests === totalTests) {
  console.log('🎉 ALL AUTOMATED CHECKS VERIFIED SUCCESSFULLY!\n');
  process.exit(0);
} else {
  console.error(`💥 ${totalTests - passedTests} TEST(S) FAILED.\n`);
  process.exit(1);
}
