// THE CARVE OF THE LAND RULES INTO A FILE A LAND (the lead's en10 of Dec 9, 2026, 1:51 PM MT: "how can a land
// team build the bodies and attacks of its land beside you without a clash: which files are a file a land
// already, which you would carve, what stays yours alone"; my pick, told to the teams: landrule.ts into
// src/sim/enemies/lands/la2.ts (Briar Snags), la3.ts (Lingering Bile), la6.ts (Cinder Fall), what every rule
// shares in lands/shared.ts, and landrule.ts hands every old name on, so no import of anyone moves).
// WHAT IS HELD:
//  1. the old place hands on every name it held before the carve, and each is the very thing its new file
//     holds (one function, not a copy);
//  2. a land's file reads no other land's file: of this folder it imports ./shared alone, so two land teams
//     never meet in one file;
//  3. what every rule shares reads no land's file.
// A move of code: no rule is changed, and the rules' own tests (./snags.test.ts and the others) hold them.
// No number of the game is typed: the names are the files' own words.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import * as old from '../../../src/sim/enemies/landrule';
import * as la2 from '../../../src/sim/enemies/lands/la2';
import * as la3 from '../../../src/sim/enemies/lands/la3';
import * as la6 from '../../../src/sim/enemies/lands/la6';
import * as shared from '../../../src/sim/enemies/lands/shared';

/** A file read from the disk is given this long (the rule of the limits: a named number of its own). */
const READ_LIMIT_MS = 60_000;
const ROOT = path.resolve(__dirname, '../../..');
const LANDS = 'src/sim/enemies/lands';

/** Every name the old place exported before the carve (landrule.ts of d4f13ee6, its `export` lines). */
const OLD_NAMES = [
  'SNAG_RULE', 'SNAG', 'SNAG_CARRIERS', 'CINDER_RULE', 'PULSE', 'CINDER_CARRIERS', 'BILE_RULE', 'BILE_POOL', 'BILE_CLAIM', 'BILE_CARRIERS',
  'ruleCap', 'ruleInPlay', 'siteFree', 'onFloor', 'inView', 'carries', 'carriesSnags', 'restSite', 'layRule',
  'snagRadius', 'snagTimes', 'leaveSnag', 'noteSnagShot', 'snagsWhereShotsEnd',
  'carriesCinder', 'effectsCleared', 'cinderMeasures', 'cinderFall',
  'carriesBile', 'bileMeasures', 'claimBile', 'leaveBile',
] as const;

/** The files of this folder a file imports, by the words of its `from './...'`. */
function importsOf(file: string): string[] {
  const text = fs.readFileSync(path.join(ROOT, LANDS, file), 'utf8');
  return [...text.matchAll(/from '(\.[^']*)'/g)].map((m) => m[1]!).filter((from) => from.startsWith('./'));
}

describe('the land rules are carved into a file a land, and the old place hands every name on', () => {
  it('every name landrule.ts held before the carve is exported from it still', { timeout: READ_LIMIT_MS }, () => {
    const had = old as Record<string, unknown>;
    expect(OLD_NAMES.filter((name) => had[name] === undefined)).toEqual([]);
  });

  it('a name handed on is the very thing its new file holds: Briar Snags of la2, Lingering Bile of la3, Cinder Fall of la6, the rest of shared', { timeout: READ_LIMIT_MS }, () => {
    const had = old as Record<string, unknown>;
    const homes: Record<string, unknown>[] = [la2, la3, la6, shared];
    // effectsCleared reads two lands at once and stays in the old place.
    const strays = OLD_NAMES.filter((name) => name !== 'effectsCleared' && homes.filter((home) => home[name] !== undefined && home[name] === had[name]).length !== 1);
    expect(strays).toEqual([]);
    expect(Object.keys(la2).every((name) => /snag/i.test(name))).toBe(true);
    expect(Object.keys(la3).every((name) => /bile/i.test(name))).toBe(true);
    expect(Object.keys(la6).every((name) => /cinder|pulse/i.test(name))).toBe(true);
  });

  it('a land\'s file imports ./shared alone of this folder, and what every rule shares imports no land\'s file', { timeout: READ_LIMIT_MS }, () => {
    const files = fs.readdirSync(path.join(ROOT, LANDS)).filter((f) => f.endsWith('.ts')).sort();
    const lands = files.filter((f) => /^la\d+\.ts$/.test(f));
    expect(lands).toEqual(expect.arrayContaining(['la2.ts', 'la3.ts', 'la6.ts']));
    expect(files).toContain('shared.ts');
    for (const land of lands) expect(importsOf(land).filter((from) => from !== './shared'), land).toEqual([]);
    expect(importsOf('shared.ts')).toEqual([]);
  });
});
