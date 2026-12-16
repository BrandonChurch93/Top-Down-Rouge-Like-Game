// A HELD BODY UNDER MANY HITS, A TICK AT A TIME: A SHEET AND NOTHING WIRED (the lead's order of Dec 6, 2026, 10:02 PM MT;
// rows (a) and (c) of the report of 8:24 PM MT: (a) "flicker or pop: a Medium body held under several weapons turns white
// as often as the scene lets a flash begin"; (c) "reduced: the veil is not told from the held body under the ice's wash").
// The measure is a browser's (src/world/bodies/dev/held-strip-still.mjs, assets-src/body-common/held-strip-proof.py), kept
// in assets-src/body-common/proof/held-strip-body-la1-warhorn-herald.json. This file holds what the sheets say of it:
// that no body began more flashes in a second than the plan lets for the player's word, that a flash lasts the hit's own
// ticks, that with Flashing on the held body is white on the hit's ticks and not between them, and that with Flashing
// reduced the veil lifts him and lays no white. It holds NO rule of the game: nothing is wired.
import { existsSync, readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { settingNumber, settingWord } from '../../../src/data/index';
import { hitFlashMostPerS } from '../../../src/data/views';
import { reducedHitTint } from '../../../src/world/bodies/plan';

type Light = { ticks: number; meanL: number | null; blownPctMean?: number | null; blownPctMost?: number | null };
type Case = {
  window: string; word: 'on' | 'reduced'; hz: number; hit: { tick: number; flash: boolean } | null; ticksNoted: number; withTheFlag: number; held: number;
  flashesBegun: number; flashesBegunAt: number[]; mostBegunInOneSecond: number; flashesBegunWhileHeld: number; ticksOfAFlash: number[];
  firstSecond: { stills: number; withTheFlag: number; held: number; heldWithTheFlag: Light; heldWithout: Light; meanLFlagOverNoFlagHeld: number | null; flagBesideNoFlagPx: { differ: number; seen: number } };
};
const PROOF = 'assets-src/body-common/proof';
const M = JSON.parse(readFileSync(resolve(PROOF, 'held-strip-body-la1-warhorn-herald.json'), 'utf8')) as {
  tree: string; part: string; hitColour: string; blownFromL: number; mostPerS: Record<string, number>; holds: Record<string, number>;
  mostBegunInOneHold: { status: Record<string, number>; phial: Record<string, number> }; cases: Case[]; sheets: { window: string; word: string; file: string; bytes: number }[];
};
/** The proof sheets' limit in bytes, read by its name out of the sheets' own script (assets-src/body-common/sheet.py, LIMIT: "no proof over 3 MB", the lead's rule), as ring-zoom.test.ts reads it. A number of the kit, not of the game. */
const LIMIT_LINE = /^LIMIT = ([\d_]+)\b/m.exec(readFileSync(resolve('assets-src/body-common/sheet.py'), 'utf8'));
const SHEET_LIMIT = LIMIT_LINE === null ? NaN : Number(LIMIT_LINE[1]!.split('_').join(''));
/** How many times the ice's own blown-out share the pulse's must be, to be called the pulse's. A number of this test, not of the game. */
const SEVERAL = 5;
const perS: Record<string, number> = { on: hitFlashMostPerS('on'), reduced: hitFlashMostPerS('reduced') };

describe('A HELD BODY UNDER MANY HITS: THE SHEETS\' MEASURE (assets-src/body-common/proof/held-strip-body-la1-warhorn-herald.json), NOTHING WIRED', () => {
  it('the stills are of a tree with no uncommitted file, of the computer and the upright phone, Flashing on and reduced, each from a hit handed with the flag', () => {
    expect(M.tree).toMatch(/^[0-9a-f]{40}, no uncommitted file of src\/ or assets-src\/$/);
    expect(M.cases.map((c) => `${c.window} ${c.word}`)).toEqual(['wide on', 'wide reduced', 'phoneUpright on', 'phoneUpright reduced']);
    for (const c of M.cases) { expect(c.hit?.flash, `${c.window} ${c.word}`).toBe(true); expect(c.firstSecond.stills).toBe(Math.round(c.hz)); }
  });

  it('the record says the colour of the pulse it read, the setting HitFlash_rgb (addendum 047), and counts a blown-out pixel by lightness', () => {
    expect(M.hitColour.toUpperCase()).toBe(settingWord('HitFlash_rgb').toUpperCase());
    expect(M.blownFromL).toBeGreaterThan(0);
  });

  it('the record holds the plan\'s most flashes a second and its lengths of a hold as src/data gives them by name', () => {
    for (const w of ['on', 'reduced']) expect(M.mostPerS[w], w).toBe(perS[w]);
    for (const k of ['status_freeze_s', 'status_freeze_immunity_s', 'phial_freeze_s', 'sim_step_hz'] as const) expect(M.holds[k], k).toBe(settingNumber(k));
  });

  it('no body began more flashes in any one second than the plan lets for the player\'s word, and a flash lasts the hit\'s own ticks', () => {
    for (const c of M.cases) {
      const at = `${c.window} ${c.word}`;
      expect(c.flashesBegun, at).toBeGreaterThan(1);
      expect(c.mostBegunInOneSecond, at).toBeLessThanOrEqual(perS[c.word]!);
      expect(c.ticksOfAFlash, at).toEqual([reducedHitTint().ticks]);
      expect(c.withTheFlag, at).toBe(c.flashesBegun * reducedHitTint().ticks);
      // and so not more in one hold than the record reckons from the plan's names
      expect(c.flashesBegunWhileHeld, at).toBeLessThanOrEqual(M.mostBegunInOneHold.status[c.word]!);
    }
  });

  it('with Flashing on the held body is white on the ticks of a hit and not between them (row (a): he is not drawn white in the ice)', () => {
    for (const c of M.cases.filter((x) => x.word === 'on')) {
      const s = c.firstSecond, at = c.window;
      expect(s.heldWithTheFlag.ticks, at).toBeGreaterThan(0);
      expect(s.heldWithout.ticks, at).toBeGreaterThan(0);
      // by lightness the ice's own pale faces count as blown out between two hits (3.9 % and 4.9 % of his box; the count
      // of before, a pixel's darkest channel, read them near 1 %): the pulse blows out several times that (7 and 9 times)
      expect(s.heldWithTheFlag.blownPctMean!, at).toBeGreaterThan(s.heldWithout.blownPctMean! * SEVERAL);
      expect(s.heldWithTheFlag.meanL!, at).toBeGreaterThan(s.heldWithout.meanL!);
      expect(s.flagBesideNoFlagPx.seen, at).toBeGreaterThan(0);
    }
  });

  it('with Flashing reduced the veil lifts the held body and lays less white than on does, and less of a lift (row (c): told, and gentle)', () => {
    for (const c of M.cases.filter((x) => x.word === 'reduced')) {
      const on = M.cases.find((x) => x.window === c.window && x.word === 'on')!;
      const s = c.firstSecond, at = c.window;
      expect(s.meanLFlagOverNoFlagHeld!, at).toBeGreaterThan(0);
      expect(s.meanLFlagOverNoFlagHeld!, at).toBeLessThan(on.firstSecond.meanLFlagOverNoFlagHeld!);
      expect(s.heldWithTheFlag.blownPctMost!, at).toBeLessThan(on.firstSecond.heldWithTheFlag.blownPctMean!);
    }
  });

  it('a sheet a window and a word, each there and under the kit\'s limit', () => {
    expect(M.sheets.map((s) => `${s.window} ${s.word}`)).toEqual(['wide on', 'wide reduced', 'phoneUpright on', 'phoneUpright reduced']);
    for (const s of M.sheets) {
      expect(existsSync(resolve(PROOF, s.file)), s.file).toBe(true);
      expect(statSync(resolve(PROOF, s.file)).size, s.file).toBe(s.bytes);
      expect(s.bytes, s.file).toBeLessThanOrEqual(SHEET_LIMIT);
    }
  });
});
