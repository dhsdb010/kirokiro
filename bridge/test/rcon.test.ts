import test from 'node:test';
import assert from 'node:assert/strict';
import { Rcon } from '../src/rcon.ts';
import { buildRcon, COMMAND_NAMES } from '../src/commands.ts';
import { startFakeRcon } from './fake-rcon.ts';

test('rcon: auth and send allowlisted commands to a fake server', async () => {
  const fake = await startFakeRcon('pw', 25901);
  const r = new Rcon('127.0.0.1', 25901, 'pw');
  await r.connect();
  for (const n of COMMAND_NAMES) await r.command(buildRcon(n, 1));
  r.close();
  fake.close();
  assert.equal(fake.commands.length, 4);
  assert.ok(fake.commands.includes('function arena:boss/spawn'));
  assert.ok(fake.commands.some((c) => c.startsWith('tellraw @a')));
});

test('rcon: wrong password is refused', async () => {
  const fake = await startFakeRcon('pw', 25902);
  const r = new Rcon('127.0.0.1', 25902, 'nope');
  await assert.rejects(() => r.connect());
  r.close();
  fake.close();
});

test('rcon: after the server drops the connection (a restart), the next command logs in again', async () => {
  const fake = await startFakeRcon('pw', 25903);
  const r = new Rcon('127.0.0.1', 25903, 'pw');
  await r.connect();
  await r.command('say one');
  fake.kick();
  await new Promise((res) => setTimeout(res, 100));
  assert.equal(r.connected, false);
  assert.equal(await r.command('say two'), 'ok');
  assert.equal(r.connected, true);
  assert.deepEqual(fake.commands, ['say one', 'say two']);
  r.close();
  fake.close();
});

test('rcon: a command while the server is down fails without crashing, and works once it is back', async () => {
  const r = new Rcon('127.0.0.1', 25904, 'pw');
  await assert.rejects(() => r.command('say early'));
  const fake = await startFakeRcon('pw', 25904);
  assert.equal(await r.command('say later'), 'ok');
  r.close();
  fake.close();
});
