import test from 'node:test';
import assert from 'node:assert/strict';
import { parseLine } from '../src/parser.ts';
import { buildRcon, sanitizeTaunt, isCommandName } from '../src/commands.ts';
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
test('commands: taunt is cleaned', () => {
  assert.equal(sanitizeTaunt('hi "@a" /op \\ \u0000 there'), 'hi a op   there');
  assert.equal(sanitizeTaunt('x'.repeat(200)).length, 80);
  assert.ok(!buildRcon('taunt', '"}, run op @a').includes('op @a'));
});
test('commands: function names are fixed', () => {
  assert.equal(buildRcon('spawn_boss', 'ignored; op me'), 'function arena:boss/spawn');
});

test('director: strict model reply', () => {
  assert.deepEqual(parseModelReply('ok {"name":"heal_all"}'), { name: 'heal_all', arg: '' });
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
