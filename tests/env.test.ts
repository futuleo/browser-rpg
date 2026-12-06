import assert from 'node:assert/strict';
import test from 'node:test';
import { readServerEnv } from '../apps/server/src/config/env.ts';
import { readProxyEnv, readWebEnv } from '../apps/web/src/shared/config/parse-env.ts';

test('server configuration validates overrides and drops unrelated values', () => {
  assert.deepEqual(readServerEnv({}), {
    NODE_ENV: 'development', HOST: '127.0.0.1', PORT: 3000,
  });
  assert.deepEqual(readServerEnv({
    NODE_ENV: 'test', HOST: '::1', PORT: '65535', UNRELATED: 'not-returned',
  }), { NODE_ENV: 'test', HOST: '::1', PORT: 65535 });
  assert.equal(readServerEnv({ PORT: '1', HOST: 'api.example.com' }).PORT, 1);
});

test('server rejects invalid configuration without exposing supplied values', () => {
  for (const PORT of ['0', '65536', '-1', '1.5', '3000oops', '', ' 3000', 3000, null]) {
    assert.throws(() => readServerEnv({ PORT }), /Invalid PORT/);
  }
  for (const HOST of ['', 'https://example.com', 'a..b', '-host', 'host/path']) {
    assert.throws(() => readServerEnv({ HOST }), /Invalid HOST/);
  }
  assert.throws(() => readServerEnv({ NODE_ENV: 'do-not-log-this-value' }),
    (error: unknown) => error instanceof Error &&
      error.message.includes('Invalid NODE_ENV') &&
      !error.message.includes('do-not-log-this-value'));
});

test('browser config normalizes base URLs and exposes only its public setting', () => {
  assert.deepEqual(readWebEnv({}), { apiBaseUrl: '/api' });
  assert.deepEqual(readWebEnv({
    VITE_API_BASE_URL: '/v1/', PRIVATE_VALUE: 'not-returned',
  }), { apiBaseUrl: '/v1' });
  assert.deepEqual(readWebEnv({ VITE_API_BASE_URL: '/api/../v1/' }),
    { apiBaseUrl: '/v1' });
  assert.deepEqual(readWebEnv({ VITE_API_BASE_URL: 'https://api.example.com/v1/' }),
    { apiBaseUrl: 'https://api.example.com/v1' });
});

test('browser config rejects unsafe URLs without including credentials in errors', () => {
  for (const value of ['', '/', '/api/..', '//example.com', 'ftp://example.com', '/api?key=x',
    '/api#fragment', '/api\\path', 'relative', ' /api', 1, null]) {
    assert.throws(() => readWebEnv({ VITE_API_BASE_URL: value }), /Invalid VITE_API_BASE_URL/);
  }
  assert.throws(
    () => readWebEnv({ VITE_API_BASE_URL: 'https://user:do-not-log-this-value@example.com' }),
    (error: unknown) => error instanceof Error &&
      !error.message.includes('do-not-log-this-value'),
  );
});

test('proxy target is independently validated and never part of browser config', () => {
  assert.deepEqual(readProxyEnv({}), { apiProxyTarget: 'http://127.0.0.1:3000' });
  assert.deepEqual(readProxyEnv({ API_PROXY_TARGET: 'http://localhost:3300/' }),
    { apiProxyTarget: 'http://localhost:3300' });
  for (const value of ['/api', 'file:///tmp/file', 'http://user:pass@localhost', '']) {
    assert.throws(() => readProxyEnv({ API_PROXY_TARGET: value }), /Invalid API_PROXY_TARGET/);
  }
  assert.deepEqual(readWebEnv({ API_PROXY_TARGET: 'http://localhost:3300' }),
    { apiBaseUrl: '/api' });
});
