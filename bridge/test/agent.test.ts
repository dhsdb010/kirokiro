import test from 'node:test';
import assert from 'node:assert/strict';
import { validateAgent, agentAllowed } from '../src/agent.ts';

const good = { name: 'Mira', stance: 'focus_boss', doing: 'fighting', hp: 17.6, gold: 120, source: 'heuristic' };

test('agent report: a good report is accepted and rounded', () => {
  assert.deepEqual(validateAgent(good), { ...good, hp: 18 });
  assert.deepEqual(validateAgent({ ...good, name: 'Brannock', source: 'model', hp: 0, gold: 0 })?.name, 'Brannock');
});

test('agent report: only the two companions, fixed stances, fixed doings, fixed sources', () => {
  for (const bad of [
    { ...good, name: 'Eve' },
    { ...good, name: '<script>alert(1)</script>' },
    { ...good, stance: '/op @a' },
    { ...good, doing: 'running a command' },
    { ...good, source: 'trust me' },
  ]) assert.equal(validateAgent(bad), null);
});

test('agent report: numbers must be in range, whole gold', () => {
  for (const bad of [{ ...good, hp: -1 }, { ...good, hp: 41 }, { ...good, hp: 'full' }, { ...good, hp: NaN }, { ...good, gold: -5 }, { ...good, gold: 100001 }, { ...good, gold: 1.5 }, { ...good, gold: '10; drop' }])
    assert.equal(validateAgent(bad), null);
});

test('agent report: junk bodies never throw', () => {
  for (const b of [null, undefined, 5, 'x', [], {}, { name: 'Mira' }]) assert.doesNotThrow(() => validateAgent(b));
  assert.equal(validateAgent(null), null);
});

test('agent report: same machine only, and the token when one is set', () => {
  assert.equal(agentAllowed('127.0.0.1', undefined, undefined), true);
  assert.equal(agentAllowed('::ffff:127.0.0.1', 'abc', 'abc'), true);
  assert.equal(agentAllowed('127.0.0.1', 'wrong', 'abc'), false);
  assert.equal(agentAllowed('127.0.0.1', undefined, 'abc'), false);
  assert.equal(agentAllowed('203.0.113.9', 'abc', 'abc'), false);
  assert.equal(agentAllowed(undefined, 'abc', 'abc'), false);
});
