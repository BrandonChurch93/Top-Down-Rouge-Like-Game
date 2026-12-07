// THE TOUGHER FORM IN THE REAL LEVEL (the mapper's rows O1438 and O1426; the bodies' NOT RUN of Dec 6, 2026, 12:56 PM
// MT: tougher.test.ts holds the page's stills alone, "not the real level").
// From the level the setting `tier2_from_level` names, a regular that has a further picture (../../../src/world/
// bodies/index.ts, furtherPictures) is drawn from its tougher part and not from its first. The measure is a
// browser's (src/world/bodies/dev/tougher-level.mjs, assets-src/body-common/tougher-level-proof.py), kept in
// assets-src/body-common/proof/tougher-level.json: two levels of land 1 played by the rules in the bodies' page with
// the game's own lines, the last before that setting and the level it names, and the part of every frame the
// register's painter laid for such a regular. This file holds that record against the setting, read by name, and
// that the lines it measured have not changed since.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { furtherPictures, PAINTED } from '../../../src/world/bodies/index';

type Note = { first: string; further: string; draws: number; pictures: Record<string, number>; parts: Record<string, number> };
type Still = { look: string; file: string; sha256: string; side: number; tick: number };
type Level = { level: string; said: Record<string, Note>; stills: Still[] };
const RECORD = 'assets-src/body-common/proof/tougher-level.json';
const M = (existsSync(resolve(RECORD)) ? JSON.parse(readFileSync(resolve(RECORD), 'utf8')) : null) as null | {
  tree: string; sources: Record<string, string>; seed: number; stepHz: number; tier2FromLevel: number; window: string;
  levels: Record<'first' | 'tougher', Level>; stillsDiffer: Record<string, number>; sheet: string;
  notMet: Record<string, { level: string; withinS: number; heldThen: number }[]>;
};
const FROM = settingNumber('tier2_from_level');
const ALL = furtherPictures();
/** The regulars the two levels showed: measured. The others the record names (`notMet`), and this file says them aloud. */
const LINES = ALL.filter((f) => M === null || !(f.id in M.notMet));

describe('THE TOUGHER FORM IN THE REAL LEVEL: a regular with a further picture, the level before the tougher tier and the first of it (assets-src/body-common/proof/tougher-level.json)', () => {
  it('the record stands, is of these lines and of a clean tree (else: tougher-level.mjs and tougher-level-proof.py again)', () => {
    expect(M, `${RECORD} is not there: node src/world/bodies/dev/tougher-level.mjs, then python3 assets-src/body-common/tougher-level-proof.py`).not.toBeNull();
    expect(Object.keys(M!.sources)).toEqual(['src/world/bodies/index.ts']);
    for (const [path, sum] of Object.entries(M!.sources)) {
      expect(`${path} ${createHash('sha256').update(readFileSync(resolve(path))).digest('hex')}`).toBe(`${path} ${sum}`);
    }
    expect(M!.tree).toMatch(/^[0-9a-f]{40}, no uncommitted file of src\/ or assets-src\/$/);
    expect(M!.stepHz).toBe(settingNumber('sim_step_hz'));
  });

  it('the two levels are land 1\'s last before the setting `tier2_from_level` and the level it names', () => {
    expect(M!.tier2FromLevel).toBe(FROM);
    expect(M!.levels.first.level).toBe(`LA1.${FROM - 1}`);
    expect(M!.levels.tougher.level).toBe(`LA1.${FROM}`);
  });

  it('every regular the bodies give a further picture was drawn in both levels, or is named as not met there: at least one is measured', () => {
    expect(LINES.length).toBeGreaterThan(0);
    for (const f of ALL.filter((x) => !LINES.includes(x))) {
      // NOT MEASURED: the levels never showed him; where and how long is said
      expect(M!.notMet[f.id]!.length, f.id).toBeGreaterThan(0);
      for (const u of M!.notMet[f.id]!) expect([M!.levels.first.level, M!.levels.tougher.level]).toContain(u.level);
    }
    for (const tier of ['first', 'tougher'] as const) {
      expect(Object.keys(M!.levels[tier].said).sort()).toEqual(LINES.map((f) => f.id).sort());
      for (const f of LINES) expect(M!.levels[tier].said[f.id]!.draws, `${tier}: ${f.id}`).toBeGreaterThan(0);
    }
  });

  it('in the level of the tougher tier each draw carried the further picture, and every frame laid was of the tougher part, none of the first', () => {
    for (const f of LINES) {
      const n = M!.levels.tougher.said[f.id]!;
      const first = PAINTED.find((b) => b.id === f.id)!.part;
      expect(n.pictures, f.id).toEqual({ [String(f.picture)]: n.draws });
      expect(n.parts[f.part] ?? 0, `${f.id}: frames of ${f.part}`).toBeGreaterThan(0);
      expect(n.parts[first] ?? 0, `${f.id}: frames of ${first}`).toBe(0);
    }
  });

  it('in the level before it no draw carried a picture, and every frame laid was of the first part, none of the tougher', () => {
    for (const f of LINES) {
      const n = M!.levels.first.said[f.id]!;
      const first = PAINTED.find((b) => b.id === f.id)!.part;
      expect(n.pictures, f.id).toEqual({ none: n.draws });
      expect(n.parts[first] ?? 0, `${f.id}: frames of ${first}`).toBeGreaterThan(0);
      expect(n.parts[f.part] ?? 0, `${f.id}: frames of ${f.part}`).toBe(0);
    }
  });

  it('a still of each was cut in both levels, the two differ, and the sheet that sets them side by side stands', () => {
    for (const f of LINES) {
      const a = M!.levels.first.stills.find((s) => s.look === f.id), b = M!.levels.tougher.stills.find((s) => s.look === f.id);
      expect(a, `first: ${f.id}`).toBeDefined();
      expect(b, `tougher: ${f.id}`).toBeDefined();
      expect(a!.sha256).not.toBe(b!.sha256);
      expect(M!.stillsDiffer[f.id], f.id).toBeGreaterThan(0);
    }
    expect(existsSync(resolve('assets-src/body-common/proof', M!.sheet))).toBe(true);
  });
});
