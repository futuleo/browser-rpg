import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import test from 'node:test';
import { guardEnvAccess } from '../.github/hooks/scripts/env-guard.mjs';

function request(toolName, toolArgs) {
  return { toolName, toolArgs, cwd: process.cwd() };
}

test('guard blocks protected paths across native and compatible payloads', () => {
  for (const path of ['.env', 'apps/web/.env.local', '.env.backup', '.envrc',
    'C:\\project\\.ENV.production', '.env.example.backup']) {
    assert.equal(guardEnvAccess(request('view', { path })).permissionDecision, 'deny');
  }
  assert.equal(guardEnvAccess({
    tool_name: 'Read', tool_input: { file_path: '.env' },
  }).permissionDecision, 'deny');
  assert.equal(guardEnvAccess(request('rg', {
    paths: ['apps/web/src', 'apps/server/.env'],
  })).permissionDecision, 'deny');
  assert.equal(guardEnvAccess(request('view', JSON.stringify({ path: '.env' })))
    .permissionDecision, 'deny');
});

test('guard permits example files and normal tool permission flow', () => {
  for (const path of ['apps/server/.env.example', 'apps/web/.env.example', 'README.md']) {
    assert.deepEqual(guardEnvAccess(request('view', { path })), {});
  }
  assert.deepEqual(guardEnvAccess(request('bash', { command: 'pnpm test && pnpm build' })), {});
  assert.deepEqual(guardEnvAccess(request('bash', { command: 'cat apps/web/.env.example' })), {});
  assert.deepEqual(guardEnvAccess(request('rg', { paths: 'apps/web/src', glob: '*.ts' })), {});
});

test('guard checks patch targets, not ordinary documentation mentioning env', () => {
  const patch = '*** Begin Patch\n*** Update File: README.md\n+Do not read .env files\n*** End Patch';
  assert.deepEqual(guardEnvAccess(request('apply_patch', patch)), {});
  for (const operation of ['Add File:', 'Update File:', 'Delete File:', 'Move to:']) {
    assert.equal(guardEnvAccess(request('apply_patch', {
      patch: `*** Begin Patch\n*** ${operation} apps/server/.env\n*** End Patch`,
    })).permissionDecision, 'deny');
  }
});

test('guard blocks explicit secret reads, environment dumps and unsafe broad scans', () => {
  for (const command of [
    'cat .env', 'head apps/server/.env.local', 'git show HEAD:.env',
    'printenv', 'env | sort', 'export -p', 'set',
    'node -e "console.log(process.env)"',
    'python3 -c "import os; print(os.environ)"',
    'Get-ChildItem Env:', 'rg --hidden --no-ignore .',
    'grep -R value .', 'find . -type f -exec cat {} +', 'cat apps/server/.*',
  ]) {
    assert.equal(guardEnvAccess(request('bash', { command })).permissionDecision, 'deny', command);
  }
});

test('guard resolves file aliases without reading their contents', () => {
  const directory = mkdtempSync(join(tmpdir(), 'browser-rpg-env-guard-'));
  try {
    const protectedFile = join(directory, '.env');
    const alias = join(directory, 'settings.txt');
    writeFileSync(protectedFile, 'synthetic test fixture, not a real secret');
    symlinkSync(protectedFile, alias);
    assert.equal(guardEnvAccess(request('view', { path: alias })).permissionDecision, 'deny');
    assert.equal(guardEnvAccess(request('bash', {
      command: `cat "${alias}"`,
    })).permissionDecision, 'deny');
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

test('guard fails closed without echoing malformed input', () => {
  assert.equal(guardEnvAccess(null).permissionDecision, 'deny');
  for (const args of [undefined, null, 123, 'null']) {
    assert.equal(guardEnvAccess(request('view', args)).permissionDecision, 'deny');
  }
  assert.equal(guardEnvAccess(request('view', 'invalid-json-private-marker'))
    .permissionDecision, 'deny');
  const result = spawnSync(process.execPath, ['.github/hooks/scripts/env-guard.mjs'], {
    input: '{invalid-json-private-marker', encoding: 'utf8',
  });
  assert.notEqual(result.status, 0);
  assert.equal(JSON.parse(result.stdout).permissionDecision, 'deny');
  assert.ok(!`${result.stdout}${result.stderr}`.includes('private-marker'));
});

test('command hook emits a documented denial and leaves safe calls undecided', () => {
  const config = JSON.parse(readFileSync('.github/hooks/env-guard.json', 'utf8'));
  const hook = config.hooks.preToolUse[0];
  for (const [args, expected] of [[{ path: '.env' }, 'deny'], [{ path: '.env.example' }, undefined]]) {
    const result = spawnSync(hook.command, {
      shell: true, cwd: resolve(hook.cwd),
      input: JSON.stringify(request('view', args)), encoding: 'utf8',
    });
    assert.equal(result.status, 0);
    assert.equal(JSON.parse(result.stdout).permissionDecision, expected);
    assert.equal(result.stderr, '');
  }
});

test('git ignores protected app env files but keeps examples trackable', () => {
  for (const app of ['web', 'server']) {
    for (const name of ['.env', '.env.local', '.env.production', '.envrc']) {
      const result = spawnSync('git', ['check-ignore', '--no-index', '-q', `apps/${app}/${name}`]);
      assert.equal(result.status, 0);
    }
    const result = spawnSync('git', ['check-ignore', '--no-index', '-q', `apps/${app}/.env.example`]);
    assert.equal(result.status, 1);
  }
});
