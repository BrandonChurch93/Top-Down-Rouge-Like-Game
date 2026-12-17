// THE ICE COMING AND A DEATH IN IT, ON A REAL RIDE, TICK BY TICK (the keeper's row O1216; work/manager/BUILD-53.md
// point 6 (d): "and one strip of ticks of the ice coming, of its end at the thaw and of a death in it"). The thaw's
// strips are held by thaw-ride.test.ts; this file holds the other two. The cuts are a browser's
// (src/world/bodies/dev/ice-come-still.mjs), the sheet and its record a script's (assets-src/body-ice/come-proof.py,
// proof/come-measures.json). Held here: the record is whole and of a tree with no uncommitted file, the sheet it names
// of each window (both on one sheet are over the limit of a file) is there and under the limit, the faults of a fresh eye lie beside it, the strips are of the ticks the rules say
// (free before the touch and held from it; held and living before the death and dead on it), and nothing the measure
// stands on has changed since. NO FIGURE OF THE LOOK IS HELD AS A PASS: the ice as built is a working look (the lead's
// b5, Dec 9, 1:51 PM MT).
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

type Tick = { k: number; tick: number; rules: string; blueLessRed: number; differFromBefore: number | null; middlePx: number };
type Strip = { id: number; part: string; form: string; fit: number; ticks: Tick[]; firstTick: number };
type Case = { ride: string; seed: number; touch: { step: number; tick: number; until: number }; coming: Strip & { heldNeighbours: number }; dying: Strip & { tick: number; intoTheHold: number; livingNeighbours: number } };
const FILE = 'assets-src/body-ice/proof/come-measures.json';
const read = (): { tree: string; sources: Record<string, string>; notHad: Record<string, string>; cases: Record<string, Case>; sheets: Record<string, string> } => JSON.parse(readFileSync(resolve(FILE), 'utf8'));
/** The proof sheets' limit in bytes, read by its name out of the sheets' own script (assets-src/body-common/sheet.py, LIMIT: "no proof over 3 MB", the lead's rule), as ring-zoom.test.ts reads it. A number of the kit, not of the game. */
const LIMIT_LINE = /^LIMIT = ([\d_]+)\b/m.exec(readFileSync(resolve('assets-src/body-common/sheet.py'), 'utf8'));
const LIMIT = LIMIT_LINE === null ? NaN : Number(LIMIT_LINE[1]!.split('_').join(''));
/** The two windows of the sheet of the pack half frozen, which the same point of the order names. */
const WINDOWS = ['wide', 'phoneUpright'] as const;

describe('the ice coming and a death in it, tick by tick on a stored ride (O1216, BUILD-53 6 (d))', () => {
  it('the record is of a tree with no uncommitted file, and nothing it stands on has changed since', () => {
    const m = read();
    expect(m.tree).toMatch(/^[0-9a-f]{40}, no uncommitted file of src\/ or assets-src\/$/);
    expect(Object.keys(m.sources).sort()).toEqual(['src/world/bodies/clip.ts', 'src/world/bodies/ice.ts', 'src/world/bodies/regular.ts']);
    for (const [file, sha] of Object.entries(m.sources)) expect(createHash('sha256').update(readFileSync(resolve(file))).digest('hex'), file).toBe(sha);
  });

  it('the sheet of each window is there, a JPEG under the limit, named for its main, and the faults of a fresh eye lie beside them', () => {
    const m = read();
    expect(Object.keys(m.sheets).sort()).toEqual([...WINDOWS].sort());
    for (const w of WINDOWS) {
      expect(m.sheets[w], w).toMatch(/^Dusk Knight - Ice of a Freeze on a stored ride of the real level, the ice coming and a death in it, .*, main [0-9a-f]{8} - \d+x\d+\.jpg$/);
      const path = resolve('assets-src/body-ice/proof', m.sheets[w]!);
      expect(existsSync(path), w).toBe(true);
      expect(statSync(path).size, w).toBeLessThanOrEqual(LIMIT);
    }
    expect(new Set(Object.values(m.sheets)).size).toBe(WINDOWS.length);
    const faults = readFileSync(resolve('assets-src/body-ice/come-faults.txt'), 'utf8');
    expect(faults).toContain('WHAT A FRESH EYE WOULD FAULT');
    expect(faults).toContain('NOT LOOKED AT');
  });

  it('both windows are had, each on a stored ride and a hold of the rules', () => {
    const m = read();
    expect(m.notHad).toEqual({});
    expect(Object.keys(m.cases).sort()).toEqual([...WINDOWS].sort());
    for (const w of WINDOWS) {
      const c = m.cases[w]!;
      expect(c.ride, w).toMatch(/^(judged|replays)\/.+\.json$/);
      expect(c.touch.until).toBeGreaterThan(c.touch.tick);
    }
  });

  it('the coming: the body is free on every tick before the touch and held from it, and the touch\'s own tick is in the strip', () => {
    const m = read();
    for (const w of WINDOWS) {
      const s = m.cases[w]!.coming;
      expect(s.ticks.some((t) => t.k < 0), w).toBe(true);
      expect(s.ticks.some((t) => t.k > 0)).toBe(true);
      // the touch's own tick is in the strip. That its picture is not the one of the tick before is a figure of
      // the look and is asked by no line (the header: no figure of the look is held as a pass, the lead's b5).
      expect(s.ticks.some((t) => t.k === 0), w).toBe(true);
      for (const t of s.ticks) {
        expect(t.rules, `${w}, tick ${t.k}`).toBe(t.k < 0 ? 'free, living' : 'held, living');
        expect(t.tick).toBe(m.cases[w]!.touch.tick + t.k);
      }
      expect(s.firstTick).toBeGreaterThan(0);
      expect(s.form).toBe('regular');
    }
  });

  it('the death: the body is held and living on the tick before it, dead on it, and it dies inside the hold', () => {
    const m = read();
    for (const w of WINDOWS) {
      const c = m.cases[w]!, s = c.dying;
      expect(s.form, w).toBe('regular');
      expect(s.tick, w).toBeGreaterThan(c.touch.tick);
      expect(s.tick).toBeLessThan(c.touch.until);
      expect(s.intoTheHold).toBe(s.tick - c.touch.tick);
      // the tick before the death and the death's own tick are in the strip: the walk below asks nothing of a
      // strip that has neither.
      expect(s.ticks.some((t) => t.k === -1), w).toBe(true);
      expect(s.ticks.some((t) => t.k === 0), w).toBe(true);
      for (const t of s.ticks) {
        expect(t.tick).toBe(s.tick + t.k);
        if (t.k < 0) expect(t.rules, `${w}, tick ${t.k}`).toBe('held, living');
        else expect(['dead', 'gone from the rules'], `${w}, tick ${t.k}`).toContain(t.rules);
      }
      expect(s.firstTick).toBeGreaterThan(0);
    }
  });
});
