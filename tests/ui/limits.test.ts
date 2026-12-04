// No test of these folders that is mine stands on vitest's own time limit (the lead's rule of Dec 4, 2026,
// 1:22 AM MT; tests/ui/fit/patience.ts). A test file takes its least limit by its first import; a walk that
// names its own is never under the least of a test that reads the carried files.
import './fit/limit-files';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { patience, READS_FILES_MS, RIDES_LOOP_MS, WALK_TOOK_MS, type Walk } from './fit/patience';

const testFiles = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? testFiles(join(dir, e.name)) : e.name.endsWith('.test.ts') ? [join(dir, e.name)] : [],
  );

describe('the time limit of a test', () => {
  it('is the least of a test that reads files, where the file imports that limit and the test names none', (ctx) => {
    expect(ctx.task.timeout).toBe(READS_FILES_MS);
  });

  it('is its own where the test names one', (ctx) => {
    expect(ctx.task.timeout).toBe(RIDES_LOOP_MS);
  }, RIDES_LOOP_MS);

  it('of every named walk is at least the least of a test that reads the carried files', () => {
    const under = (Object.keys(WALK_TOOK_MS) as Walk[]).filter((walk) => patience(walk) < READS_FILES_MS);
    expect(under).toEqual([]);
  });

  it('of a ride is no less than that of a reading', () => {
    expect(RIDES_LOOP_MS).toBeGreaterThanOrEqual(READS_FILES_MS);
  });

  it('is taken by import in the files counted here (the rest are other hands\' or name a limit test by test)', () => {
    const all = [...testFiles('tests/ui'), ...testFiles('tests/app')];
    const takes = (kind: string) => all.filter((f) => readFileSync(f, 'utf8').includes(`fit/limit-${kind}'`));
    const files = takes('files');
    const loop = takes('loop');
    console.log(
      `limits: ${all.length} test files in tests/ui and tests/app; by import: ${files.length} read files, ` +
        `${loop.length} ride the loop; with no import: ${all.length - files.length - loop.length}`,
    );
    expect(files.length + loop.length).toBeGreaterThan(0);
    // No file takes both.
    expect(files.filter((f) => loop.includes(f))).toEqual([]);
  });
});
