// Nothing that reaches a pixel reads the machine: no Math.random, no Date.now, no performance.now
// (kit/05-ARCHITECTURE.md, Determinism). The search covers every file of src/. The helper commands
// in tools/ time their own work and draw nothing.
//
// ITS TIME LIMIT (OWED O2761; the lead's rule of Dec 4, 2026: "A TEST'S TIME LIMIT IS A NAMED NUMBER OF
// MILLISECONDS OF ITS OWN [...] none stands on vitest's own 5,000"): the search reads every file of src/, so it
// stands on the least limit of a test that reads files (tests/ui/fit/patience.ts, READS_FILES_MS), and its last
// clause asks vitest what it holds for this file.
import './ui/fit/limit-files';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';
import { READS_FILES_MS } from './ui/fit/patience';

const SRC = join(import.meta.dirname, '..', 'src');
const FORBIDDEN = [/Math\s*\.\s*random/, /Date\s*\.\s*now/, /performance\s*\.\s*now/, /new\s+Date\s*\(/, /\bsetInterval\s*\(/, /crypto\s*\.\s*getRandomValues/];

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? files(p) : [p];
  });
}

describe('no clock of the machine and no unseeded random number in src/', () => {
  const all = files(SRC).filter((f) => /\.(ts|tsx|mjs|js)$/.test(f));
  it('finds the source files', () => {
    expect(all.length).toBeGreaterThan(8);
  });
  it('finds none of them', () => {
    const hits: string[] = [];
    for (const file of all) {
      readFileSync(file, 'utf8').split('\n').forEach((line, i) => {
        // The words may be named in a comment that forbids them.
        const code = line.replace(/\/\/.*$/, '');
        for (const re of FORBIDDEN) if (re.test(code)) hits.push(`${relative(SRC, file)}:${i + 1}: ${line.trim()}`);
      });
    }
    expect(hits).toEqual([]);
  });
  it('stands on the named limit of a test that reads files, not on the runner\'s own', ({ task }) => {
    expect(task.timeout).toBe(READS_FILES_MS);
  });
});
