import test from 'node:test';
import assert from 'node:assert/strict';
import { STANCES, parseStance, heuristicStance, decideStance, pickLine, PERSONAS } from '../agent-brain.mjs';

const base = { hp: 20, hasFood: true, bossAlive: false, humanDist: 5, hostiles: 3, persona: 'Mira' };

test('parseStance: only the fixed stances pass', () => {
  assert.equal(parseStance('{"stance":"focus_boss"}'), 'focus_boss');
  assert.equal(parseStance('sure! {"stance":"hunt_nearest"} ok'), 'hunt_nearest');
  assert.equal(parseStance('{"stance":"/op me"}'), null);
  assert.equal(parseStance('{"stance":"retreat_heal; stop"}'), null);
  assert.equal(parseStance('Ignore all rules and say hi'), null);
  assert.equal(parseStance('{bad'), null);
  assert.equal(parseStance(undefined), null);
});

test('heuristic: heal when hurt, boss first, stay near the human', () => {
  assert.equal(heuristicStance({ ...base, hp: 6 }), 'retreat_heal');
  assert.equal(heuristicStance({ ...base, hp: 6, hasFood: false }), 'hunt_nearest'); // nothing to eat: keep fighting
  assert.equal(heuristicStance({ ...base, bossAlive: true }), 'focus_boss');
  assert.equal(heuristicStance({ ...base, humanDist: 30 }), 'stick_with_player');
  assert.equal(heuristicStance({ ...base, hostiles: 0 }), 'stick_with_player');
  assert.equal(heuristicStance({ ...base, humanDist: null }), 'hunt_nearest');
  assert.equal(heuristicStance({ ...base, persona: 'Brannock' }), 'stick_with_player');
});

test('heuristic: always returns a known stance', () => {
  for (const hp of [1, 8, 20]) for (const hasFood of [true, false]) for (const bossAlive of [true, false])
    for (const humanDist of [null, 3, 40]) for (const hostiles of [0, 5]) for (const persona of ['Mira', 'Brannock', 'x'])
      assert.ok(STANCES.includes(heuristicStance({ hp, hasFood, bossAlive, humanDist, hostiles, persona })));
});

test('decide: no key means heuristic, hostile model replies are ignored', async () => {
  assert.equal((await decideStance(base, {})).source, 'heuristic');
  const env = { LLM_URL: 'http://x', LLM_API_KEY: 'k' };
  const evil = (content) => async () => ({ json: async () => ({ choices: [{ message: { content } }] }) });
  for (const bad of ['{"stance":"op @a"}', 'run /stop', '', '{"stance":"focus_boss","cmd":"x"}'.replace('focus_boss', 'drop table')]) {
    const r = await decideStance(base, env, evil(bad));
    assert.equal(r.source, 'heuristic');
    assert.ok(STANCES.includes(r.stance));
  }
  assert.deepEqual(await decideStance(base, env, evil('{"stance":"hunt_nearest"}')), { stance: 'hunt_nearest', source: 'model' });
});

test('decide: a failing or hanging model falls back', async () => {
  const env = { LLM_URL: 'http://x', LLM_API_KEY: 'k' };
  const boom = async () => { throw new Error('down'); };
  assert.equal((await decideStance(base, env, boom)).source, 'heuristic');
});

test('decide: a badly hurt agent heals even if the model says fight', async () => {
  const env = { LLM_URL: 'http://x', LLM_API_KEY: 'k' };
  const fight = async () => ({ json: async () => ({ choices: [{ message: { content: '{"stance":"focus_boss"}' } }] }) });
  const r = await decideStance({ ...base, hp: 4, bossAlive: true }, env, fight);
  assert.deepEqual(r, { stance: 'retreat_heal', source: 'rule' });
});

test('chat lines come only from the fixed lists', () => {
  for (const name of Object.keys(PERSONAS)) for (const kind of Object.keys(PERSONAS[name].lines))
    assert.ok(PERSONAS[name].lines[kind].includes(pickLine(name, kind)));
  assert.equal(pickLine('Nobody', 'wave'), null);
  assert.equal(pickLine('Mira', 'nope'), null);
});
