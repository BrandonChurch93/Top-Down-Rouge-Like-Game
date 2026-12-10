// The build is made with no NODE_ENV of its caller, and the loader of the rules leaves the word as it found
// it (tools/lib/build-env.mjs). The case, by the sheets builder (Dec 10, 2026, 12:13 AM MT) and measured
// again by the tools' builder: tools/load-ts.mjs `openTs` left NODE_ENV=development in the tool's process;
// tools/browser.mjs `ensureBuilt` then built a stale dist/ through tools/build.mjs, which inherited the
// word; Vite built with import.meta.env.DEV true, and src/ui/hud-top.ts asked the 24 scripts of the top
// bars before the Title.
import { execFile } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { keepingNodeEnv, NODE_ENV, siteEnv } from '../../tools/lib/build-env.mjs';
import { openTs } from '../../tools/load-ts.mjs';

const run = promisify(execFile);

/**
 * The time limit of every test of this file, in milliseconds, named here and not left on the runner's own
 * (the lead's rule of Dec 4, 1:22 AM MT: at least 60,000 for a test that reads a carried file). No test of
 * this file rides the real loop; two open the loader of the rules and one starts a process of Node.
 */
const FILE_LIMIT_MS = 120 * 1000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS, hookTimeout: FILE_LIMIT_MS });

const ROOT = join(import.meta.dirname, '..', '..');
/** The runner's own word, put back after each test. */
const RUNNERS = { had: Object.hasOwn(process.env, NODE_ENV), word: process.env[NODE_ENV] };
afterEach(() => {
  if (RUNNERS.had) process.env[NODE_ENV] = RUNNERS.word;
  else delete process.env[NODE_ENV];
});

describe('the environment the site is built in', () => {
  it('is the caller\'s with NODE_ENV taken out, and the caller\'s own is not changed', () => {
    const callers = { PATH: '/bin', NODE_ENV: 'development', OTHER: 'kept' };
    expect(siteEnv(callers)).toEqual({ PATH: '/bin', OTHER: 'kept' });
    expect(callers.NODE_ENV).toBe('development');
    expect(siteEnv({ PATH: '/bin' })).toEqual({ PATH: '/bin' });
  });

  it('is the one tools/build.mjs hands to the step that bundles the site', () => {
    const build = readFileSync(join(ROOT, 'tools/build.mjs'), 'utf8');
    const step = build.split('\n').filter((line) => line.includes('\'vite build\''));
    expect(step.length).toBe(1);
    expect(step[0]).toContain('siteEnv(process.env)');
    expect(build).toContain('from \'./lib/build-env.mjs\'');
  });

  it('reaches the bundler: a process started as the build starts it sees no NODE_ENV of its caller', async () => {
    const said = async (env: NodeJS.ProcessEnv) => (await run(process.execPath, ['-e', `console.log(JSON.stringify(process.env.${NODE_ENV} ?? null))`], { env, encoding: 'utf8' })).stdout.trim();
    const callers = { ...process.env, NODE_ENV: 'development' };
    expect(await said(callers)).toBe('"development"');
    expect(await said(siteEnv(callers))).toBe('null');
  });
});

describe('a step that writes NODE_ENV', () => {
  it('leaves no word where there was none, and the old word where there was one, also where it throws', async () => {
    const env: Record<string, string | undefined> = {};
    expect(await keepingNodeEnv(async () => { env.NODE_ENV = 'development'; return 7; }, env)).toBe(7);
    expect(Object.hasOwn(env, 'NODE_ENV')).toBe(false);
    env.NODE_ENV = 'production';
    await keepingNodeEnv(async () => { env.NODE_ENV = 'development'; }, env);
    expect(env.NODE_ENV).toBe('production');
    await expect(keepingNodeEnv(async () => { env.NODE_ENV = 'development'; throw new Error('the step failed'); }, env)).rejects.toThrow('the step failed');
    expect(env.NODE_ENV).toBe('production');
  });
});

describe('the loader of the rules (tools/load-ts.mjs)', () => {
  it('leaves no NODE_ENV in the tool\'s process where there was none', async () => {
    delete process.env[NODE_ENV];
    const ts = await openTs();
    try {
      expect(process.env[NODE_ENV]).toBeUndefined();
    } finally {
      await ts.close();
    }
    expect(process.env[NODE_ENV]).toBeUndefined();
  });

  it('leaves the word it found, and still loads a module of the repo', async () => {
    process.env[NODE_ENV] = 'production';
    const ts = await openTs();
    try {
      expect(process.env[NODE_ENV]).toBe('production');
      const lib = await ts.load('tools/lib/build-env.mjs');
      expect(lib.NODE_ENV).toBe(NODE_ENV);
    } finally {
      await ts.close();
    }
    expect(process.env[NODE_ENV]).toBe('production');
  });
});
