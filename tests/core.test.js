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
const dpiCounts = Core.countStatuses(dpi.initialResults, Core.getDeviceConfig('DPI').items);
assert.deepEqual({ correct: dpiCounts.correct, incorrect: dpiCounts.incorrect, notObserved: dpiCounts.notObserved }, { correct: 5, incorrect: 2, notObserved: 1 });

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


const fs = require('node:fs');
const path = require('node:path');
const html = fs.readFileSync(path.join(__dirname, '../app/index.html'), 'utf8');
const appJs = fs.readFileSync(path.join(__dirname, '../app/app.js'), 'utf8');
const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]));
for (const id of ['deviceType','deviceSubtype','loadDemoBtn','initialChecklist','reassessmentChecklist','analyzeInitialBtn','analyzeReassessmentBtn','coachingOutput','reportOutput','copyReportBtn','downloadReportBtn','printReportBtn']) {
  assert.ok(ids.has(id), `Required UI element missing: ${id}`);
  assert.ok(appJs.includes(`$('${id}')`), `App handler does not reference required UI element: ${id}`);
}
assert.ok(!/https?:\/\//.test(fs.readFileSync(path.join(__dirname, '../app/styles.css'), 'utf8')), 'CSS should not load external resources');

console.log('All core tests passed: 4 device families, unique checklists, demo presets, validation, coaching separation and comparison.');
