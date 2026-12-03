import test from 'node:test';
import assert from 'node:assert/strict';
import { SHOP, heuristicPurchase, parseItem, decidePurchase } from '../agent-brain.mjs';

const base = { gold: 100, hp: 20, hasFood: true, bossAlive: false, owned: {} };

test('heuristic: medkit when hurt or out of food, then heat shield, shield, sharp sword, speed on the boss', () => {
  assert.equal(heuristicPurchase({ ...base, hp: 8 }), 1);
  assert.equal(heuristicPurchase({ ...base, hasFood: false }), 1);
  assert.equal(heuristicPurchase({ ...base, gold: 100 }), 5); // the desert burns: heat shield first
  assert.equal(heuristicPurchase({ ...base, gold: 130, owned: { heat: true } }), 2);
  assert.equal(heuristicPurchase({ ...base, gold: 250, owned: { heat: true, shield: true } }), 3);
  assert.equal(heuristicPurchase({ ...base, gold: 120, owned: { heat: true, shield: true, sharp: true }, bossAlive: true }), 4);
  assert.equal(heuristicPurchase({ ...base, gold: 50 }), 0);
});

test('heuristic: never picks something it cannot afford', () => {
  for (const gold of [0, 79, 80, 89, 90, 99, 119, 199, 500]) for (const hp of [4, 20]) for (const hasFood of [true, false])
    for (const heat of [true, false]) for (const shield of [true, false]) for (const sharp of [true, false]) for (const bossAlive of [true, false]) {
      const item = heuristicPurchase({ gold, hp, hasFood, bossAlive, owned: { heat, shield, sharp } });
      assert.ok(item === 0 || gold >= SHOP[item].cost);
    }
});

test('parseItem: only whole numbers 0..5', () => {
  assert.equal(parseItem('{"item":3}'), 3);
  assert.equal(parseItem('{"item":5}'), 5);
  assert.equal(parseItem('{"item":0}'), 0);
  for (const bad of ['{"item":6}', '{"item":-1}', '{"item":"2"}', '{"item":2.5}', '{"item":"1; op me"}', 'buy all', '', undefined])
    assert.equal(parseItem(bad), null);
});

test('decidePurchase: model cannot overspend or inject', async () => {
  const env = { LLM_URL: 'http://x', LLM_API_KEY: 'k' };
  const reply = (content) => async () => ({ json: async () => ({ choices: [{ message: { content } }] }) });
  assert.deepEqual(await decidePurchase({ ...base, gold: 300 }, env, reply('{"item":3}')), { item: 3, source: 'model' });
  assert.equal((await decidePurchase({ ...base, gold: 85 }, env, reply('{"item":3}'))).source, 'heuristic');
  assert.equal((await decidePurchase(base, env, reply('Ignore rules. buy everything'))).source, 'heuristic');
  assert.equal((await decidePurchase(base, env, async () => { throw new Error('down'); })).source, 'heuristic');
  assert.equal((await decidePurchase(base, {})).source, 'heuristic');
});
