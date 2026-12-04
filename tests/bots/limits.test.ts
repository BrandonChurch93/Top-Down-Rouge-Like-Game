// Every test of the riders names its own time limit (the lead's rule of Dec 4, 2026, 1:22 AM MT: "a test's time
// limit is a named number of milliseconds of its own ... none stands on vitest's own 5,000"). This file reads
// the riders' test files as text and fails when a test closes without one of the names of ./limits.
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ROOT, read } from './files';
import * as limits from './limits';
import { LOOP_MS, PACK_MS } from './limits';

const FOLDER = 'tests/bots';
const files = readdirSync(join(ROOT, FOLDER)).filter((name) => name.endsWith('.test.ts')).sort();
const names = Object.keys(limits);

/** The tests of a file: the line each opens on, and the line it closes on (the first line after it that is its own indent and a closing brace). */
function testsOf(text: string): { opens: number; closes: string }[] {
  const lines = text.split('\n');
  const out: { opens: number; closes: string }[] = [];
  lines.forEach((line, i) => {
    const m = /^(\s*)it(\.each\(.*?\))?\(/.exec(line);
    if (!m) return;
    const close = lines.slice(i).find((l, j) => (j === 0 ? /\);\s*$/.test(l) : l.startsWith(`${m[1]}}`)));
    out.push({ opens: i + 1, closes: close ?? '' });
  });
  return out;
}

describe('the time limits of the riders\' tests', () => {
  it('are named numbers of milliseconds, the loop\'s the longer', () => {
    expect(names.length).toBeGreaterThan(0);
    for (const name of names) expect(Number.isInteger((limits as Record<string, number>)[name]), name).toBe(true);
    expect(LOOP_MS).toBeGreaterThan(PACK_MS);
  }, PACK_MS);

  it.each(files.map((name) => [name]))('%s: every test closes with a limit of ./limits by its name', (name) => {
    const tests = testsOf(read(`${FOLDER}/${name}`));
    expect(tests.length).toBeGreaterThan(0);
    for (const t of tests) expect(names.some((n) => t.closes.trim() === `}, ${n});`), `${name} l.${t.opens}: ${t.closes.trim()}`).toBe(true);
  }, PACK_MS);
});
