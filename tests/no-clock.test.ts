// Nothing that reaches a pixel reads the machine: no Math.random, no Date.now, no performance.now
// (kit/05-ARCHITECTURE.md, Determinism). The search covers every file of src/. The helper commands
// in tools/ time their own work and draw nothing.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';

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
});
