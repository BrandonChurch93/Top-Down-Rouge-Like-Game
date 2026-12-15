// The given `RunStart.defeatedBefore?` (rows O2980 and O3021; the lead's rf124: "the save says it and the
// rules read it as a given of the ride"; asked by the rider and field builder, Dec 13, 2026, 1:32 AM MT).
// An additive door of the contract: it holds the word, keeps it in the start as given and hashes it with
// the start whole. The rule that reads it (`false` alone says a first defeat) is the field's and is not
// held here. A ride that gives none stands as it stood: no key in the start it keeps.

import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { buildData, capRowOf, firstRideStart, hashState, makeState } from '../../../src/sim/contract/index';
import type { RunStart } from '../../../src/sim/contract/index';
import { readLimit } from '../integration/limits';

readLimit();

const ROOT = path.resolve(__dirname, '../../..');
const TYPES = 'src/sim/contract/types.ts';
const README = 'src/sim/contract/README.md';
const WORD = 'defeatedBefore';
const LINE = ` ${WORD}?: boolean;`;
const SEED = 1;
const NONE = -1;

const data = buildData();
const start: RunStart = firstRideStart(data);
const made = (s: RunStart): ReturnType<typeof makeState> => makeState(s, SEED, capRowOf('computer', data), { data });
const told = (said: boolean): RunStart => ({ ...start, defeatedBefore: said });

/** The comment that stands over a line of src/sim/contract/types.ts, as one run of words. */
function sentenceOver(line: string): string {
  const text = fs.readFileSync(path.join(ROOT, TYPES), 'utf8');
  const at = text.indexOf(line);
  expect(at, `the line "${line}" in ${TYPES}`).toBeGreaterThan(NONE);
  const from = text.lastIndexOf('/**', at);
  return text.slice(from, at).replace(/^\s*\/?\*+\/?/gm, ' ').replace(/\s+/g, ' ').trim();
}

describe('the given RunStart.defeatedBefore: held by the contract, kept in the start, hashed with it', () => {
  it('the start of a first ride gives none, and the state keeps no key of it', () => {
    expect(WORD in start).toBe(false);
    expect(WORD in made(start).meta.start).toBe(false);
  });

  it('given either way, it stands in the start the state keeps as it was given', () => {
    for (const said of [false, true]) expect(made(told(said)).meta.start.defeatedBefore, String(said)).toBe(said);
  });

  it('the start is hashed whole: not told, told false and told true are three hashes', () => {
    const hashes = [made(start), made(told(false)), made(told(true))].map((state) => hashState(state));
    expect(new Set(hashes).size).toBe(hashes.length);
  });

  it('a ride that was not told hashes as one made from a start that never held the key', () => {
    const { defeatedBefore: _dropped, ...bare } = told(true);
    expect(hashState(made(bare))).toBe(hashState(made(start)));
  });

  it('the contract says what absent is and what alone says a first defeat, in types.ts and in the README', () => {
    const said = sentenceOver(LINE);
    expect(said).toContain('Absent: not told');
    expect(said).toContain('`false` alone says a first defeat');
    const row = fs.readFileSync(path.join(ROOT, README), 'utf8').split('\n').filter((text) => text.startsWith(`- \`RunStart.${WORD}?: boolean\``));
    expect(row.length).toBe([WORD].length);
    expect(row[0]).toContain('`false` alone says a first defeat');
    expect(row[0]).toContain('reads it nowhere');
  });

  it('no file of the contract reads it: the word stands in types.ts and the README alone', () => {
    const dir = path.join(ROOT, 'src/sim/contract');
    const naming = fs.readdirSync(dir).filter((name) => fs.readFileSync(path.join(dir, name), 'utf8').includes(WORD)).sort();
    expect(naming).toEqual(['README.md', 'types.ts']);
  });
});
