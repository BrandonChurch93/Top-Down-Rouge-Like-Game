// Run the tool itself, with its imports supplied in memory. No server, files written, child or real exit.
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { describe, expect, it } from 'vitest';

const READS_MS = 60_000;
const tool = readFileSync(new URL('./stills.mjs', import.meta.url), 'utf8').replace(/^import .*;$/gm, '');

async function draw(faults: string[] = [], flags: string[] = []) {
  const calls: string[] = [];
  const lines: string[] = [];
  const step = (name: string) => {
    calls.push(name);
    if (faults.includes(name)) throw new Error(name + ' failed');
  };
  const server = {
    listen: () => step('listen'), httpServer: { address: () => ({ port: 1 }) },
    close: () => step('site'),
  };
  const context = { close: () => step('page') };
  const listeners = new Map<string, (request: unknown) => void>();
  const page = {
    on: (event: string, fn: (request: unknown) => void) => listeners.set(event, fn),
    goto() {
      const file = { url: () => 'http://127.0.0.1:1/assets/ui/plate.webp?v=1' };
      listeners.get('requestfailed')?.({ url: () => '/assets/ui/optional.webp' });
      if (faults.includes('missing')) return;
      if (faults.includes('404')) listeners.get('response')?.({ ...file, status: () => 404, request: () => file });
      listeners.get(faults.includes('failed') ? 'requestfailed' : 'requestfinished')?.(file);
    },
    evaluate: (fn: (arg: unknown) => unknown, arg: unknown) => fn(arg),
    waitForTimeout() {},
  };
  const register = { fonts: {}, parts: { plate: { file: 'plate.webp' }, other: { file: 'other.webp', window: 'other' } } };
  const api = {
    process: {
      argv: ['node', 'stills.mjs', ...flags, 'screen'], once() {},
      stdout: { write: (_: string, done: () => void) => { step('flush'); done(); } },
      exit: (code: number) => step('exit ' + code),
    },
    console: { log: (line: string) => lines.push(line) },
    at: (path: string) => path, existsSync: () => true, readFileSync: () => JSON.stringify(register),
    readdirSync: () => faults.includes('absent') ? [] : ['moment_here.json'],
    mkdirSync() {}, writeFileSync() {}, pngBytes() {}, ensureBuilt() {}, config() {}, ROOT: '.',
    windowsOf: () => ({ wide: { width: 1, height: 1 } }),
    takeTurn: () => ({ release: () => step('release') }),
    createServer: () => server, serveDist: () => server,
    launch: () => { step('launch'); return { browser: { close: () => step('browser'), contexts: () => [context] } }; },
    openPage: () => ({
      page, close: context.close, faults: faults.includes('error') ? ['paint broke'] : [],
      outside: faults.includes('outside') ? ['https://outside.invalid/'] : [],
    }),
    window: { showcase: {
      openScreen() {}, layout: () => ({ family: 'here' }), controls: () => [],
      renderGame: () => { if (faults.includes('render')) step('render'); }, gamePng: () => 'png',
      info: () => ({ standIns: { screens: [{ id: 'ui.marks' }, ...(faults.includes('decode')
        ? [{ id: 'ui.kit.file', what: 'failed to decode: assets/ui/plate.webp' }] : [])] } }),
    } },
  };
  try { await runInNewContext('(async () => {\n' + tool + '\n})()', api); }
  catch (e) { lines.push(String(e)); }
  return { calls, lines };
}

describe('stills returns its turn and ends by the evidence of the draw', { timeout: READS_MS }, () => {
  it('keeps the normal ending, optional misses, absent layouts and the last line of a trial', async () => {
    const normal = await draw();
    expect(normal.lines).toEqual(["stills: wide: the kit's 1 files of the family here answered", 'stills: 1 made in out/work/stills/kit/']);
    expect(normal.calls).toEqual(['launch', 'page', 'browser', 'site', 'release', 'flush', 'exit 0']);
    const absent = await draw(['absent']);
    expect(absent.lines.at(-1)).toContain('no file of the family here');
    expect(absent.calls.at(-1)).toBe('exit 0');
    for (const flag of ['--without', '--whole']) {
      const trial = await draw([], [flag, 'plate']);
      expect(trial.lines.at(-1)).toContain('NONE:');
      expect(trial.calls.slice(-2)).toEqual(['flush', 'exit 0']);
    }
  });

  for (const [fault, reason] of [['failed', 'plate.webp'], ['missing', 'plate.webp'], ['404', 'plate.webp'],
    ['decode', 'plate.webp'], ['error', 'paint broke'], ['outside', 'outside.invalid']] as const) {
    it(`does not certify a draw with ${fault}`, async () => {
      const { calls, lines } = await draw([fault]);
      expect(calls.slice(-2), lines.join('\n')).toEqual(['flush', 'exit 1']);
      expect(lines.slice(-5).join('\n')).toContain(reason);
    });
  }

  it('closes a newly created server even if it never listened or the browser never opened', async () => {
    for (const start of ['listen', 'launch']) {
      const { calls, lines } = await draw([start], ['--source']);
      expect(calls).toEqual(['listen', ...(start === 'launch' ? ['launch'] : []), 'site', 'release', 'flush', 'exit 1']);
      expect(lines.at(-1)).toContain(start + ' failed');
    }
  });

  it('tries every close and keeps the original fault even if the closers fail too', async () => {
    const { calls, lines } = await draw(['render', 'page', 'browser', 'site']);
    expect(calls).toEqual(['launch', 'render', 'page', 'browser', 'site', 'release', 'flush', 'exit 1']);
    for (const step of ['render', 'page', 'browser', 'site']) expect(lines.slice(-5).join('\n')).toContain(step + ' failed');
  });
});
