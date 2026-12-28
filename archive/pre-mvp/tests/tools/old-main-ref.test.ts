// Row O2899, what is left of it in the tools' own folder (the keeper's pick 2101, Dec 13, 2026): "THE TRAILER
// CHECK BEFORE A PUSH READS A REF THAT A SEAT FETCHING BY SHA NEVER MOVES". The check itself is cured and under
// main (tools/lib/trailers.mjs, tests/tools/trailers.test.ts: main is asked of the remote by its one ref).
// Two tools still fell back on that same ref of the clone where the commit of HEAD did not give them a file:
// in a seat that fetches main by its full sha, `origin/main` is an OLD main, so what they then read was an old
// file, said as if it were main's. A file HEAD does not give is not read from an older tree: the tool says so
// and ends.
//
// A LINE OF CODE here is a line that is not a comment line, cut at a comment that follows code on it; a word
// in quotes counts, since that is how a ref is handed to git. Comments may name the ref: they tell the fault.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = join(import.meta.dirname, '..', '..');
/** The ref of the clone that a seat fetching by sha never moves, as git is handed it. */
const OLD_REF = /\borigin\/main\b/;

/** The lines of code of a text that name the ref: [line number, the code of the line]. */
const namedIn = (text: string): [number, string][] => text.split('\n').flatMap((line, i): [number, string][] => {
  const t = line.trim();
  if (t.startsWith('//') || t.startsWith('*') || t.startsWith('/*')) return [];
  const code = line.replace(/\s\/\/\s.*$/, '');
  return OLD_REF.test(code) ? [[i + 1, code.trim()]] : [];
});

/** Every file of code under a folder of the tools, from the repo's root, sorted. */
const filesOf = (dir: string): string[] => readdirSync(join(ROOT, dir), { withFileTypes: true }).flatMap((e) => {
  const path = `${dir}/${e.name}`;
  if (e.isDirectory()) return filesOf(path);
  return /\.(mjs|js|ts)$/.test(e.name) ? [path] : [];
}).sort();

describe('no tool reads the ref of the clone that a seat fetching by sha never moves (row O2899)', () => {
  it('reads a line of code and not a comment', () => {
    expect(namedIn("for (const rev of ['HEAD', 'origin/main']) {")).toEqual([[1, "for (const rev of ['HEAD', 'origin/main']) {"]]);
    expect(namedIn('// HEAD, else origin/main). The tool says so')).toEqual([]);
    expect(namedIn(' * falls back on origin/main')).toEqual([]);
    expect(namedIn("const a = 1; // not origin/main\nconst b = 'origin/mainline';")).toEqual([]);
    expect(namedIn("\n\ngit('log', 'origin/main..HEAD'); // the old line")).toEqual([[3, "git('log', 'origin/main..HEAD');"]]);
  });

  it('finds no such line in tools/', () => {
    const files = filesOf('tools');
    expect(files.length).toBeGreaterThan(0);
    expect(files).toContain('tools/lib/trailers.mjs');
    const named = files.flatMap((file) => namedIn(readFileSync(join(ROOT, file), 'utf8')).map(([line, code]) => `${file} l.${line}: ${code}`));
    expect(named).toEqual([]);
  });
});
