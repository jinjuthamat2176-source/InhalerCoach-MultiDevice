'use strict';
const assert = require('node:assert/strict');
const Core = require('../app/core.js');

const types = ['MDI', 'DPI', 'SMI', 'NEBULIZER'];
assert.deepEqual(Object.keys(Core.DEVICE_CONFIGS), types, 'Must define exactly four device families');

const allIds = new Set();
for (const type of types) {
  const config = Core.getDeviceConfig(type);
  assert.ok(config, `Missing config for ${type}`);
  assert.equal(config.items.length, 8, `${type} should have 8 demo placeholder items`);
  for (const item of config.items) {
    assert.ok(item.id.startsWith(type === 'NEBULIZER' ? 'neb_' : type.toLowerCase() + '_'), `${item.id} must be namespaced to ${type}`);
    assert.ok(!allIds.has(item.id), `Duplicate cross-device ID: ${item.id}`);
    allIds.add(item.id);
  }
  const demo = Core.createDemoCase(type);
  assert.equal(demo.deviceType, type);
  assert.equal(demo.mode, 'Educational Demo Mode');
  assert.equal(demo.referenceStatus, 'Reference Missing');
  const counts = Core.countStatuses(demo.initialResults, config.items);
  const sum = counts.correct + counts.incorrect + counts.notObserved;
  assert.equal(sum, 8, `${type} status counts must reconcile`);
  assert.equal(counts.incomplete, 0);
  const validation = Core.validateResults(demo.initialResults, config.items);
  assert.equal(validation.valid, true);
  const plan = Core.createCoachingPlan(demo.initialResults, config.items);
  assert.equal(plan.incorrect.length, counts.incorrect);
  assert.equal(plan.notObserved.length, counts.notObserved);
}

const mdi = Core.createDemoCase('MDI');
const mdiCounts = Core.countStatuses(mdi.initialResults, Core.getDeviceConfig('MDI').items);
assert.deepEqual({ correct: mdiCounts.correct, incorrect: mdiCounts.incorrect, notObserved: mdiCounts.notObserved }, { correct: 6, incorrect: 1, notObserved: 1 });

const dpi = Core.createDemoCase('DPI');
const dpiConfig = Core.getDeviceConfig('DPI');
const dpiCounts = Core.countStatuses(dpi.initialResults, dpiConfig.items);
assert.equal(dpi.caseId, 'DEMO-DPI-001');
assert.deepEqual({ correct: dpiCounts.correct, incorrect: dpiCounts.incorrect, notObserved: dpiCounts.notObserved }, { correct: 5, incorrect: 2, notObserved: 1 });
assert.deepEqual(
  dpiConfig.items.map(item => [item.id, dpi.initialResults[item.id]]),
  [
    ['dpi_device_identity', 'correct'],
    ['dpi_device_condition', 'correct'],
    ['dpi_dose_mechanism', 'incorrect'],
    ['dpi_positioning', 'correct'],
    ['dpi_breathing_pattern', 'incorrect'],
    ['dpi_dose_confirmation', 'correct'],
    ['dpi_post_use', 'correct'],
    ['dpi_maintenance', 'not_observed']
  ],
  'DEMO-DPI-001 per-item statuses must match expected DPI Demo Preset order'
);

// DEMO_PRESETS must be keyed by Item ID (not positional array)
assert.equal(Array.isArray(Core.DEMO_PRESETS.DPI), false, 'DEMO_PRESETS.DPI must be keyed by Item ID');
assert.deepEqual(
  Object.keys(Core.DEMO_PRESETS.DPI),
  dpiConfig.items.map(item => item.id),
  'DEMO_PRESETS.DPI keys must match DEVICE_CONFIGS.DPI.items IDs'
);
assert.equal(Core.DEMO_PRESETS.DPI.dpi_dose_mechanism, 'incorrect');
assert.equal(Core.DEMO_PRESETS.DPI.dpi_breathing_pattern, 'incorrect');
assert.equal(Core.DEMO_PRESETS.DPI.dpi_maintenance, 'not_observed');

// Verify modifying one DPI result item updates counts without mutating preset/new cases
const dpiModified = { ...dpi.initialResults, dpi_dose_mechanism: 'correct' };
const dpiModifiedCounts = Core.countStatuses(dpiModified, dpiConfig.items);
assert.deepEqual(
  { correct: dpiModifiedCounts.correct, incorrect: dpiModifiedCounts.incorrect, notObserved: dpiModifiedCounts.notObserved },
  { correct: 6, incorrect: 1, notObserved: 1 }
);
const dpiFresh = Core.createDemoCase('DPI');
assert.equal(dpiFresh.initialResults.dpi_dose_mechanism, 'incorrect', 'createDemoCase must return isolated copy');

// Per-item checks for MDI, DPI, SMI and NEBULIZER demo presets (keyed by Item ID)
for (const type of ['MDI', 'DPI', 'SMI', 'NEBULIZER']) {
  const cfg = Core.getDeviceConfig(type);
  const demoCase = Core.createDemoCase(type);
  assert.equal(demoCase.caseId, `DEMO-${type}-001`);
  assert.equal(Array.isArray(Core.DEMO_PRESETS[type]), false, `${type} preset must be keyed by Item ID`);
  assert.deepEqual(Object.keys(Core.DEMO_PRESETS[type]), cfg.items.map(item => item.id));
  cfg.items.forEach(item => {
    assert.equal(demoCase.initialResults[item.id], Core.DEMO_PRESETS[type][item.id], `${type} item ${item.id} must match DEMO_PRESETS by ID`);
  });
}

const smi = Core.createDemoCase('SMI');
const smiCounts = Core.countStatuses(smi.initialResults, Core.getDeviceConfig('SMI').items);
assert.deepEqual({ correct: smiCounts.correct, incorrect: smiCounts.incorrect, notObserved: smiCounts.notObserved }, { correct: 5, incorrect: 1, notObserved: 2 });

const neb = Core.createDemoCase('NEBULIZER');
const nebCounts = Core.countStatuses(neb.initialResults, Core.getDeviceConfig('NEBULIZER').items);
assert.deepEqual({ correct: nebCounts.correct, incorrect: nebCounts.incorrect, notObserved: nebCounts.notObserved }, { correct: 6, incorrect: 1, notObserved: 1 });

const bad = { ...mdi.initialResults };
delete bad[Core.getDeviceConfig('MDI').items[0].id];
assert.equal(Core.validateResults(bad, Core.getDeviceConfig('MDI').items).valid, false, 'Missing result must fail validation');

const wrong = { ...mdi.initialResults, [Core.getDeviceConfig('MDI').items[0].id]: 'pass' };
assert.equal(Core.validateResults(wrong, Core.getDeviceConfig('MDI').items).valid, false, 'Unknown status must fail validation');

const crossTypeResults = { ...dpi.initialResults };
const mdiItem = Core.getDeviceConfig('MDI').items[0];
assert.equal(Object.hasOwn(crossTypeResults, mdiItem.id), false, 'DPI data must not contain MDI checklist IDs');

const before = mdi.initialResults;
const after = Object.fromEntries(Core.getDeviceConfig('MDI').items.map(item => [item.id, 'correct']));
const comparison = Core.compareResults(before, after, Core.getDeviceConfig('MDI').items);
assert.equal(comparison.length, 8);
assert.equal(comparison.find(row => row.initial === 'incorrect').reassessment, 'correct');
assert.equal(comparison.find(row => row.initial === 'not_observed').reassessment, 'correct');

// Missing values in compareResults must stay null (never auto-converted to not_observed)
const partialComparison = Core.compareResults({}, { [mdiItem.id]: 'correct' }, Core.getDeviceConfig('MDI').items);
assert.equal(partialComparison[0].initial, null, 'Empty initial must stay null, not not_observed');
assert.equal(partialComparison[0].reassessment, 'correct');
assert.equal(partialComparison[1].reassessment, null, 'Empty reassessment must stay null, not not_observed');

// Cross-device checklist validation
const crossValidation = Core.validateDeviceChecklist('DPI', { ...dpi.initialResults, [mdiItem.id]: 'correct' });
assert.equal(crossValidation.valid, false, 'Cross-device checklist ID must fail validation');
assert.deepEqual(crossValidation.unexpected, [mdiItem.id]);
assert.equal(Core.validateDeviceChecklist('UNKNOWN', {}).valid, false, 'Unsupported device type must fail validation');

// Reference status evaluation (4 non-contradictory states)
assert.equal(Core.evaluateReferenceStatus({ deviceType: 'MDI' }).status, 'Reference Missing');
assert.equal(
  Core.evaluateReferenceStatus({ deviceType: 'MDI', referenceTitle: 'Manual', referenceVerified: true }).status,
  'Reference Pending Verification',
  'Incomplete metadata cannot become Reference Verified'
);
assert.equal(
  Core.evaluateReferenceStatus({
    deviceType: 'MDI', productName: 'Prod', model: 'Mod-1',
    referenceTitle: 'IFU', referenceSource: 'Maker', referenceVersion: 'v1', referenceVerified: false
  }).status,
  'Reference Pending Verification'
);
assert.equal(
  Core.evaluateReferenceStatus({
    deviceType: 'MDI', productName: 'Prod', model: 'Mod-1',
    referenceTitle: 'IFU', referenceSource: 'Maker', referenceVersion: 'v1', referenceVerified: true
  }).status,
  'Reference Verified'
);
assert.equal(
  Core.evaluateReferenceStatus({
    deviceType: 'MDI', productName: 'Prod', model: 'Mod-1',
    referenceTitle: 'IFU', referenceSource: 'Maker', referenceVersion: 'v1',
    referenceVerified: true, referenceMismatch: true
  }).status,
  'Reference Mismatch',
  'Mismatch must override verified flag without contradiction'
);

// Manual Assessment + Pending Reassessment + Report HTML/TXT Consistency
const manualResults = Object.fromEntries(
  Core.getDeviceConfig('DPI').items.map((item, idx) => [item.id, idx === 2 ? 'incorrect' : idx === 7 ? 'not_observed' : 'correct'])
);
const manualState = {
  deviceType: 'DPI',
  caseId: 'MAN-DPI-01',
  productName: 'Demo Manual DPI',
  manufacturer: 'Maker A',
  model: 'Model X',
  subtype: 'capsule_based',
  referenceTitle: 'IFU DPI',
  referenceSource: 'Maker A',
  referenceVersion: '2026-01',
  pharmacistVerified: true,
  referenceVerified: true,
  referenceMismatch: false,
  demoLoaded: false,
  entryMode: 'manual',
  initialResults: manualResults,
  initialAnalyzed: true,
  coachingGenerated: false,
  reassessmentAnalyzed: false,
  reportReady: true
};
const manualPendingReport = Core.buildReportData(manualState, Core.getDeviceConfig('DPI'));
assert.equal(manualPendingReport.valid, true);
assert.equal(manualPendingReport.entryMode, 'manual');
assert.equal(manualPendingReport.referenceStatus, 'Reference Verified');
assert.equal(manualPendingReport.coaching.generated, false);
assert.equal(manualPendingReport.reassessmentStatus, 'Pending Reassessment');
assert.equal(manualPendingReport.comparison.length, 0);

const pendingTxt = Core.formatReportText(manualPendingReport);
const pendingHtml = Core.renderReportHtml(manualPendingReport);
assert.ok(pendingTxt.includes('Reference Verified'));
assert.ok(pendingHtml.includes('Reference Verified'));
assert.ok(pendingTxt.includes('ยังไม่ได้สร้าง Coaching Summary'));
assert.ok(pendingHtml.includes('ยังไม่ได้สร้าง Coaching Summary'));
assert.ok(pendingTxt.includes('Pending Reassessment'));
assert.ok(pendingHtml.includes('Pending Reassessment'));
assert.ok(!pendingTxt.includes('Pre/Post Comparison'), 'TXT must omit Pre/Post Comparison when reassessment is pending');
assert.ok(!pendingHtml.includes('Pre/Post Comparison'), 'HTML must omit Pre/Post Comparison when reassessment is pending');

// Demo Assessment + Completed Simulated Reassessment + Coaching Generated
const demoReResults = Object.fromEntries(Core.getDeviceConfig('MDI').items.map(item => [item.id, 'correct']));
const demoCompletedState = {
  ...mdi,
  demoLoaded: true,
  entryMode: 'demo',
  initialAnalyzed: true,
  coachingGenerated: true,
  reassessmentResults: demoReResults,
  reassessmentAnalyzed: true,
  reassessmentSource: 'Simulated Pharmacist Observation — Demo only',
  reportReady: true
};
const completedReport = Core.buildReportData(demoCompletedState, Core.getDeviceConfig('MDI'));
assert.equal(completedReport.valid, true);
assert.equal(completedReport.entryMode, 'demo');
assert.equal(completedReport.referenceStatus, 'Reference Missing');
assert.equal(completedReport.coaching.generated, true);
assert.equal(completedReport.coaching.incorrect.length, 1);
assert.equal(completedReport.coaching.notObserved.length, 1);
assert.equal(completedReport.reassessmentStatus, 'Completed');
assert.equal(completedReport.comparison.length, 8);

const completedTxt = Core.formatReportText(completedReport);
const completedHtml = Core.renderReportHtml(completedReport);
assert.ok(completedTxt.includes('Pre/Post Comparison'));
assert.ok(completedHtml.includes('Pre/Post Comparison'));
assert.ok(completedTxt.includes('Simulated Pharmacist Observation — Demo only'));
assert.ok(completedHtml.includes('Simulated Pharmacist Observation — Demo only'));
assert.ok(completedTxt.includes('Reference Missing'));
assert.ok(completedHtml.includes('Reference Missing'));

// Missing Data Validation in buildReportData
const unanalyzedReport = Core.buildReportData({ ...manualState, initialAnalyzed: false }, Core.getDeviceConfig('DPI'));
assert.equal(unanalyzedReport.valid, false);
assert.ok(unanalyzedReport.errors.length > 0);

const incompleteReport = Core.buildReportData({ ...manualState, initialResults: {} }, Core.getDeviceConfig('DPI'));
assert.equal(incompleteReport.valid, false);

// Workflow state checks (7 steps, no premature done)
const blankWorkflow = Core.computeWorkflowStates({ deviceType: 'MDI', initialResults: {} }, Core.getDeviceConfig('MDI'));
assert.equal(blankWorkflow.length, 7);
assert.equal(blankWorkflow.some(step => step.state === 'done'), false, 'Blank state must not mark any step done prematurely');
const verifiedWorkflow = Core.computeWorkflowStates(manualState, Core.getDeviceConfig('DPI'));
assert.equal(verifiedWorkflow.find(step => step.id === 'wf2').state, 'done');
assert.ok(verifiedWorkflow.find(step => step.id === 'wf2').text.includes('Reference Verified'));

const fs = require('node:fs');
const path = require('node:path');
const html = fs.readFileSync(path.join(__dirname, '../app/index.html'), 'utf8');
const appJs = fs.readFileSync(path.join(__dirname, '../app/app.js'), 'utf8');
const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]));
for (const id of ['deviceType','deviceSubtype','loadDemoBtn','initialChecklist','reassessmentChecklist','analyzeInitialBtn','analyzeReassessmentBtn','coachingOutput','reportOutput','copyReportBtn','downloadReportBtn','printReportBtn','referenceMismatch']) {
  assert.ok(ids.has(id), `Required UI element missing: ${id}`);
  assert.ok(appJs.includes(`$('${id}')`), `App handler does not reference required UI element: ${id}`);
}
for (const wfId of ['wf1','wf2','wf3','wf4','wf5','wf6','wf7']) {
  assert.ok(ids.has(wfId), `Workflow element missing: ${wfId}`);
  assert.ok(blankWorkflow.some(step => step.id === wfId), `computeWorkflowStates missing step: ${wfId}`);
}
assert.ok(appJs.includes('Core.computeWorkflowStates'), 'app.js must call Core.computeWorkflowStates');
assert.ok(!/<button[^>]*id="analyzeInitialBtn"[^>]*\bdisabled\b/.test(html), 'analyzeInitialBtn must allow manual assessment without Demo load');
assert.ok(appJs.includes('Core.buildReportData'), 'app.js must call Core.buildReportData');
assert.ok(appJs.includes('Core.formatReportText'), 'app.js must call Core.formatReportText');
assert.ok(appJs.includes('Core.renderReportHtml'), 'app.js must call Core.renderReportHtml');
assert.ok(appJs.includes('syncDeviceTypeFromDom'), 'app.js must sync state.deviceType with DOM #deviceType');
assert.ok(appJs.includes("$('deviceType').value = state.deviceType"), 'writeForm() must sync DOM #deviceType');
assert.ok(appJs.includes("'pageshow'"), 'app.js must handle pageshow for Safari reload/bfcache');
assert.ok(appJs.includes('autocomplete="off"'), 'Checklist selects must set autocomplete="off"');
assert.ok(appJs.includes('selectEl.value = expected'), 'renderChecklist must bind select value directly by item.id');
assert.ok(appJs.includes('getCurrentStatsResults'), 'Summary cards and checklist must share state reader');
assert.ok(/\.\/styles\.css\?v=/.test(html), 'styles.css should use cache-busting query string');
assert.ok(/\.\/core\.js\?v=/.test(html), 'core.js should use cache-busting query string');
assert.ok(/\.\/app\.js\?v=/.test(html), 'app.js should use cache-busting query string');
assert.ok(!/https?:\/\//.test(fs.readFileSync(path.join(__dirname, '../app/styles.css'), 'utf8')), 'CSS should not load external resources');

console.log('All core tests passed: 4 device families, unique checklists, demo & manual presets, reference states, workflow states, validation, coaching separation, comparison and HTML/TXT report consistency.');
