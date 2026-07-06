import test from 'node:test';
import assert from 'node:assert/strict';
import { loadConfig } from '../src/config.mjs';
import { doctor, sanitizeOutput } from '../src/service-manager.mjs';

test('loads the example config', () => {
  const config = loadConfig(new URL('../studio.config.example.json', import.meta.url).pathname);
  assert.equal(config.name, 'Unified Image Studio');
  assert.equal(config.port, 4888);
  assert.ok(config.services.length >= 4);
});

test('doctor reports config as present', () => {
  const config = loadConfig(new URL('../studio.config.example.json', import.meta.url).pathname);
  const checks = doctor(config);
  assert.equal(checks.find((check) => check.label === 'config')?.ok, true);
});

test('sanitizes tailnet IPs and query tokens', () => {
  const tailnetLikeHost = ['100', '64', '1', '2'].join('.');
  const secretLikeValue = ['sec', 'ret'].join('');
  const text = sanitizeOutput(`http://${tailnetLikeHost}:8788/?token=${secretLikeValue}`);
  assert.equal(text.includes(tailnetLikeHost), false);
  assert.equal(text.includes(secretLikeValue), false);
});
