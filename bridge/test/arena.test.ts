import test from 'node:test';
import assert from 'node:assert/strict';
import { parseLine } from '../src/parser.ts';
import { buildRcon, clampPhrase, TAUNTS, isCommandName } from '../src/commands.ts';
import { parseModelReply, randomPick } from '../src/director.ts';
import { applyEvent, initialState, topVote } from '../src/state.ts';
import { encodePacket } from '../src/rcon.ts';

test('parser: real log line', () => {
  const e = parseLine('[14:02:11] [Server thread/INFO]: [Server] [ZG] kill p=Steve mob=zombie');
  assert.deepEqual(e, { type: 'kill', data: { p: 'Steve', mob: 'zombie' } });
});
test('parser: line with player prefix and no pairs', () => {
  assert.deepEqual(parseLine('[Steve] [ZG] death'), { type: 'death', data: {} });
});
test('parser: a [ZG] line typed in player chat is ignored (no spoofing)', () => {
  assert.equal(parseLine('[20:11:37] [Server thread/INFO]: [Not Secure] <Eve> [ZG] gold p=Eve a=9999'), null);
  assert.equal(parseLine('[Not Secure] <Eve> hello [ZG] kill p=Eve w=1'), null);
  // the same text made by the server itself still counts
  assert.deepEqual(parseLine('[Not Secure] [Mira] [ZG] kill p=Mira w=2'), { type: 'kill', data: { p: 'Mira', w: '2' } });
  assert.deepEqual(parseLine('[Not Secure] [Rcon] [ZG] round state=win'), { type: 'round', data: { state: 'win' } });
});

test('state: buy events are range checked', () => {
  const s = initialState();
  applyEvent(s, { type: 'buy', data: { p: 'Mira', n: '2' } }, 1);
  applyEvent(s, { type: 'buy', data: { p: 'Mira', n: '99' } }, 2);
  applyEvent(s, { type: 'buy', data: { n: '1' } }, 3);
  assert.equal(s.feed.filter((f) => f.type === 'buy').length, 1);
  assert.equal(s.feed.at(-1).text, 'Mira bought a shield');
  assert.equal(s.skipped, 2);
});

test('parser: junk returns null', () => {
  assert.equal(parseLine('hello world'), null);
  assert.equal(parseLine('[ZG] kill p=a b'), null);
  assert.equal(parseLine(''), null);
});

test('commands: only fixed names', () => {
  assert.equal(isCommandName('spawn_boss'), true);
  assert.equal(isCommandName('op @a'), false);
  assert.equal(isCommandName(undefined), false);
});
test('commands: taunt text comes only from the fixed list', () => {
  assert.equal(clampPhrase(2), 2);
  assert.equal(clampPhrase(99), 0);
  assert.equal(clampPhrase(-1), 0);
  assert.equal(clampPhrase('1; op @a'), 0);
  assert.equal(clampPhrase(1.5), 0);
  for (const bad of [7, '"}, op', null, undefined]) {
    const out = buildRcon('taunt', bad as number);
    assert.ok(TAUNTS.some((t) => out.includes(t)));
    assert.ok(!out.includes('op'));
  }
});
test('commands: function names are fixed', () => {
  assert.equal(buildRcon('spawn_boss', 'ignored; op me'), 'function arena:boss/spawn');
});

test('director: strict model reply', () => {
  assert.deepEqual(parseModelReply('ok {"name":"heal_all"}'), { name: 'heal_all', phrase: 0 });
  assert.deepEqual(parseModelReply('{"name":"taunt","phrase":3}'), { name: 'taunt', phrase: 3 });
  assert.deepEqual(parseModelReply('{"name":"taunt","phrase":"rm -rf"}'), { name: 'taunt', phrase: 0 });
  assert.equal(parseModelReply('{"name":"op @a"}'), null);
  assert.equal(parseModelReply('nonsense'), null);
  assert.equal(parseModelReply('{bad json}'), null);
});
test('director: random pick is always valid', () => {
  for (let i = 0; i < 50; i++) assert.ok(isCommandName(randomPick().name));
});

test('state: fold events', () => {
  const s = initialState();
  applyEvent(s, { type: 'round', data: { state: 'start' } }, 1);
  applyEvent(s, { type: 'wave', data: { n: '2' } }, 2);
  applyEvent(s, { type: 'kill', data: { p: 'Steve' } }, 3);
  applyEvent(s, { type: 'kill', data: { p: 'Steve' } }, 4);
  applyEvent(s, { type: 'death', data: { p: 'Alex' } }, 5);
  applyEvent(s, { type: 'weird', data: {} }, 6);
  assert.equal(s.wave, 2);
  assert.equal(s.players.Steve.kills, 2);
  assert.equal(s.players.Alex.deaths, 1);
  assert.equal(s.skipped, 1);
  s.votes = { heal_all: 1, drop_loot: 3 };
  assert.equal(topVote(s), 'drop_loot');
});

test('rcon: packet layout', () => {
  const p = encodePacket(7, 2, 'list');
  assert.equal(p.readInt32LE(0), 14);
  assert.equal(p.readInt32LE(4), 7);
  assert.equal(p.readInt32LE(8), 2);
  assert.equal(p.length, 18);
});

test('state: gold is range checked', () => {
  const s = initialState();
  applyEvent(s, { type: 'gold', data: { p: 'Steve', a: '12' } });
  applyEvent(s, { type: 'gold', data: { p: 'Steve', a: '-5' } });
  applyEvent(s, { type: 'gold', data: { p: 'Steve', a: '99999' } });
  applyEvent(s, { type: 'gold', data: { p: 'Steve', a: 'x' } });
  assert.equal(s.players.Steve.gold, 12);
  assert.equal(s.skipped, 3);
});

test('replay: sample.log folds to the expected round', async () => {
  const fs = await import('node:fs');
  const text = fs.readFileSync(new URL('../../replay/sample.log', import.meta.url), 'utf8');
  const s = initialState();
  const types: string[] = [];
  for (const line of text.split('\n')) {
    const e = parseLine(line);
    if (e) {
      types.push(e.type);
      applyEvent(s, e);
    }
  }
  assert.equal(types[0], 'round');
  assert.equal(types.at(-1), 'round');
  assert.equal(s.wave, 3);
  assert.equal(s.running, false);
  assert.equal(s.players.Steve.deaths, 1);
  assert.equal(s.players.Alex.deaths, 1);
  assert.ok(s.players.Steve.gold > 0 && s.players.Alex.gold > 0);
  assert.equal(s.lastAction, 'drop_loot');
});

test('parser: malformed samples never throw', () => {
  for (const l of ['[ZG]', '[ZG] ', '[ZG] kill p=', '[ZG] kill =x', '\u0000[ZG] x', '[ZG] a=b', 'x'.repeat(100000)]) {
    assert.doesNotThrow(() => parseLine(l));
  }
});
