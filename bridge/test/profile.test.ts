import test from 'node:test';
import assert from 'node:assert/strict';
import { joinedName, restoreCommand, profileQuery, validEchoes } from '../src/profile.ts';
import { applyEvent, initialState } from '../src/state.ts';
import { parseLine } from '../src/parser.ts';

test('profile: a join line gives the name; chat and odd names do not', () => {
  assert.equal(joinedName('[15:30:01] [Server thread/INFO]: Walker joined the game'), 'Walker');
  assert.equal(joinedName('[15:30:01] [Server thread/INFO]: <Eve> Walker joined the game'), null);
  assert.equal(joinedName('[15:30:01] [Server thread/INFO]: Bad;Name joined the game'), null);
  assert.equal(joinedName('[15:30:01] [Server thread/INFO]: Walker left the game'), null);
});

test('profile: the restore command is fixed, checked, and only raises the score', () => {
  assert.equal(restoreCommand('Walker', 42), 'execute unless score Walker af_echo matches 42.. run scoreboard players set Walker af_echo 42');
  assert.equal(restoreCommand('Walker', 42n), 'execute unless score Walker af_echo matches 42.. run scoreboard players set Walker af_echo 42');
  assert.equal(restoreCommand('Walker', -1), null);
  assert.equal(restoreCommand('Walker', 1.5), null);
  assert.equal(restoreCommand('Walker', 100001), null);
  assert.equal(restoreCommand('Walker; op Eve', 5), null);
  assert.equal(restoreCommand('Walker', '5'), null);
  assert.equal(validEchoes(0), true);
});

test('profile: the SQL query only takes a checked name', () => {
  assert.equal(profileQuery('Walker'), "SELECT * FROM profile WHERE name = 'Walker'");
  assert.equal(profileQuery("x' OR '1'='1"), null);
});

test('state: echo sets the balance, survives a new round, and is range checked', () => {
  const s = initialState();
  applyEvent(s, parseLine('[Walker] [ZG] echo p=Walker a=15')!, 1);
  applyEvent(s, { type: 'round', data: { state: 'start' } }, 2);
  assert.equal(s.echoes.Walker, 15);
  applyEvent(s, { type: 'echo', data: { p: 'Walker', a: '999999' } }, 3);
  applyEvent(s, { type: 'echo', data: { p: 'Walker', a: '-3' } }, 4);
  assert.equal(s.echoes.Walker, 15);
  assert.equal(s.skipped, 2);
});

test('state: enhance events keep the best tier and show in the feed', () => {
  const s = initialState();
  applyEvent(s, { type: 'enhance', data: { p: 'Walker', n: '2' } }, 1);
  applyEvent(s, { type: 'enhance', data: { p: 'Walker', n: '1' } }, 2);
  applyEvent(s, { type: 'enhance', data: { p: 'Walker', n: '6' } }, 3);
  assert.equal(s.tiers.Walker, 2);
  assert.equal(s.feed.filter((f) => f.type === 'enhance').length, 2);
  assert.equal(s.feed.at(-1)!.text, 'Walker enhanced a sword to +1');
  assert.equal(s.skipped, 1);
});
