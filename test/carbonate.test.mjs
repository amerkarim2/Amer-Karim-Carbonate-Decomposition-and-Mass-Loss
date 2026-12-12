import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const C = require('../lib.js');
const near = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${a} != ${b}`);

test('10 g of calcium carbonate losing 4.4 g is a pure sample', () => {
  const r = C.fromHeating(10, 5.6, 100, 56);
  near(r.loss, 4.4);
  near(r.molesGas, 0.1);
  near(r.massCarbonate, 10);
  near(r.massOxide, 5.6);
  near(r.purity, 100);
  near(r.residueCheck, 0, 1e-9);
});

test('half the sample being carbonate halves the mass lost', () => {
  const r = C.fromHeating(10, 7.8, 100, 56);
  near(r.loss, 2.2);
  near(r.molesGas, 0.05);
  near(r.massCarbonate, 5);
  near(r.purity, 50);
});

test('the residue is the oxide that is left', () => {
  const r = C.fromHeating(10, 7.8, 100, 56);
  near(r.massOxide, 2.8);
});

test('a pure carbonate loses its theoretical share', () => {
  const r = C.expectedLoss(10, 100, 56);
  near(r.moles, 0.1);
  near(r.loss, 4.4);
  near(r.massOxide, 5.6);
  near(r.percentageLoss, 44);
});

test('the theoretical loss and the measured one agree', () => {
  const measured = C.fromHeating(10, 5.6, 100, 56);
  const theory = C.expectedLoss(10, 100, 56);
  near(measured.loss, theory.loss);
});

test('magnesium carbonate has a different molar mass and a smaller loss share', () => {
  const r = C.expectedLoss(8.4, 84, 40);
  near(r.moles, 0.1);
  near(r.loss, 4.4);
  near(r.percentageLoss, 4.4 / 8.4 * 100);
});

test('purity from the mass lost leaves the impurity behind', () => {
  const r = C.purityFromLoss(10, 2.2, 100);
  near(r.moles, 0.05);
  near(r.massCarbonate, 5);
  near(r.impurity, 5);
  near(r.purity, 50);
});

test('a sample that lost nothing cannot be worked out', () => {
  assert.throws(() => C.purityFromLoss(10, 0, 100), /الفقد في الكتلة لازم يكون أكبر من صفر/);
});

test('heating refusals carry their Arabic messages', () => {
  assert.throws(() => C.fromHeating(10, 11, 100, 56), /الكتلة زادت بعد التسخين/);
  assert.throws(() => C.fromHeating(10, 10, 100, 56), /مفيش فقد في الكتلة/);
  assert.throws(() => C.fromHeating(0, 5, 100, 56), /الكتلة قبل التسخين لازم يكون أكبر من صفر/);
  assert.throws(() => C.fromHeating(10, 5.6, 0, 56), /الكتلة المولية للكربونات لازم يكون أكبر من صفر/);
  assert.throws(() => C.fromHeating(10, 5.6, 100, 'x'), /قيمة غير صالحة/);
});

test('a loss too big for the sample is refused', () => {
  assert.throws(() => C.fromHeating(1, 0.5, 100, 56), /الفقد أكبر من اللي الكربونات دي تقدر تديه/);
  assert.throws(() => C.purityFromLoss(1, 2, 100), /النقاوة هتطلع أكبر من 100%/);
});

test('the library loads in a bare context with no module', () => {
  const src = readFileSync(new URL('../lib.js', import.meta.url), 'utf8');
  const sandbox = { self: {} };
  sandbox.self = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(src, sandbox);
  assert.equal(typeof sandbox.Carbonate.fromHeating, 'function');
  near(sandbox.Carbonate.fromHeating(10, 5.6, 100, 56).molesGas, 0.1);
});

test('no id appears twice on the page', () => {
  const page = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const ids = [...page.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  const seen = new Set();
  for (const id of ids) {
    assert.ok(!seen.has(id), `duplicate id ${id}`);
    seen.add(id);
  }
});

test('the page loads the same library and does not work the moles out itself', () => {
  const page = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(page, /<script src="lib\.js\?v=\d+[a-z]?"><\/script>/);
  assert.match(page, /Carbonate\.fromHeating/);
  assert.match(page, /Carbonate\.expectedLoss/);
  assert.match(page, /Carbonate\.purityFromLoss/);
  assert.doesNotMatch(page, /\/\s*44\b/);
});
