import './fit/limit-files';
import { resolve } from 'node:path';
import { expect, it } from 'vitest';
import { createLaidReader, loadedLaid } from '../../src/ui/laid';
import type { LayoutFile } from '../../src/ui/layouts';
import type { Family } from '../../src/ui/window-rule';

type Key = [id: string, moment: string, family: Family, pct: number];
const key: Key = ['level_up', 'hand_standard', 'sideways_phone', 100];
const miss: Key = ['level_up', 'hand_standard', 'sideways_phone', 101];

// Use the same runner book as modules-watch.setup.ts. The positive check after
// the real load proves that the cold check was watching the right file.
function tableEvaluated(): boolean {
  type Entry = { evaluated?: boolean; exports?: Record<string, unknown> };
  type Book = { getModulesByFile(file: string): Iterable<Entry> | undefined };
  const worker = (globalThis as { __vitest_worker__?: { evaluatedModules: Book } }).__vitest_worker__;
  if (!worker) throw new Error('Missing test runner module book');
  const file = resolve('src/ui/laid-map.ts').split('\\').join('/');
  const modules = worker.evaluatedModules.getModulesByFile(file);
  return Array.from(modules ?? []).some(m => m.evaluated !== false && m.exports?.default !== undefined);
}

it('looks twice without asking for the table, then sees exactly the hand the public reader admitted', async () => {
  const peek: (...args: Key) => LayoutFile | null = loadedLaid;
  expect(tableEvaluated()).toBe(false);
  expect(peek(...key)).toBeNull();
  expect(peek(...key)).toBeNull();
  expect(peek(...miss)).toBeNull();
  const api = await import('../../src/ui/laid');
  const load: (...args: Key) => Promise<LayoutFile | null> = api.loadLaid;
  expect(await load(...miss)).toBeNull();
  expect(tableEvaluated()).toBe(false);

  const pending = load(...key);
  expect(load(...key)).toBe(pending);
  expect(peek(...key)).toBeNull();
  const hand = await pending;
  expect(hand).not.toBeNull();
  expect(tableEvaluated()).toBe(true);
  expect(peek(...key)).toBe(hand);
  expect(api.loadedLaid(...key)).toBe(hand);
  const repeat = load(...key);
  expect(repeat).not.toBe(pending);
  expect(await repeat).toBe(hand);
  expect(peek(...miss)).toBeNull();
});

it('retries a rejected table once for concurrent callers and keeps factory state private', async () => {
  let asks = 0;
  const failure = new Error('table unavailable');
  const reader = createLaidReader(async () => {
    if (++asks === 1) throw failure;
    return (await import('../../src/ui/laid-map')).default;
  });
  const other = createLaidReader(async () => (await import('../../src/ui/laid-map')).default);
  const fresh: Key = ['level_up', 'hand_standard', 'sideways_phone', 125];
  expect(await reader.load(...miss)).toBeNull();
  expect(asks).toBe(0);
  const first = reader.load(...fresh);
  expect(reader.load(...fresh)).toBe(first);
  await expect(first).rejects.toBe(failure);
  expect(reader.loaded(...fresh)).toBeNull();
  const retry = reader.load(...fresh);
  expect(retry).not.toBe(first);
  expect(reader.load(...fresh)).toBe(retry);
  const hand = await retry;
  expect(hand).not.toBeNull();
  expect(reader.loaded(...fresh)).toBe(hand);
  expect(await reader.load(...fresh)).toBe(hand);
  expect(asks).toBe(2);
  expect(other.loaded(...fresh)).toBeNull();
  expect(loadedLaid(...fresh)).toBeNull();
});
