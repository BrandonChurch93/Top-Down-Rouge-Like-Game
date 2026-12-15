// ROW O2983 (a), THE TAMING OF THE GREATSWORD'S CUT WITH FLASHING ON (the lead's fx174 (2) of Dec 13, 2026 and his fx181 of 8:45 AM MT:
// "you tame the crescents rise over the fill under Flashing on (src/world/effects/flare.ts and src/world/effects/greatsword.ts) ... the cut
// must still say its reach and a hit must still read as a hit ... reduced and off are not made worse").
//
// WHAT WAS MEASURED (the stills tool's ride replays/la1-5-all-seed-0.json, 180 steps from step 37876, the sword alone, the computer's window;
// assets-src/fx-flare/flash_guide.py; the record, work/reports/effects_painter.md, Dec 13, 2026): with Flashing on the worst second read
// 18,000 px in one field at blocks of 60 px, 0.825 of the safe area; under `reduced`, where the cut's light is not laid and its paint is not
// raised, 10,800 px, 0.495. The lead's WORKING bar is under 0.8 (his figure; the plan names none; the web guide's limit is 1).
//
// WHAT THE PAINTER ADDS WITH FLASHING ON, READ in greatsword.ts and flare.ts: the paint is raised by what the light gave up and the light is
// laid at its share, and the two together are the light's whole strength, `SWING.glow` of the cut's own light. That sum is what this file
// calls the RISE of the cut over its own paint under `reduced`.
//
// The first clause is the cure's; the three after it are its bounds and stood before it.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { settingNumber, settingNumbers } from '../../../src/data/index';
import { arcsOfTheData, swingPaintedForL } from '../../../src/world/effects/index';
import type { EffectSettings, FrameBook } from '../../../src/world/effects/steel';
import { SWING, greatswordCut, lightAt } from '../../../src/world/effects/greatsword';

const CARRIED_FILE_MS = 60_000;
vi.setConfig({ testTimeout: CARRIED_FILE_MS });

/**
 * PICK, working (no line of the plan or of the kit names it; the lead's fx181 leaves the how to the owner of the piece): the most the
 * Greatsword's cut may rise with Flashing on over its own paint under `reduced`, as a share of the cut's own light. A third of what it rose
 * by before (0.3). From A MODEL, not a measure (the two measured runs mixed block by block, Dec 13, 2026, 9:14 and 9:18 AM MT: at a half of
 * the old rise 0.825, at 0.45 of it 0.660, from 0.4 of it down 0.539 and less); the ONE true run after the cure is in the record. To undo:
 * this number and `SWING.glow` back to 0.3.
 */
const RISE_MOST = 0.1;
const CLOSE = 12;

type Laid = { frame: string; x: number; y: number; sx: number; sy: number; rot: number; alpha: number; add: boolean };
function lay(over: Partial<WorldItem>, flashing: string | undefined, brightness = 1): Laid[] {
  const laid: Laid[] = [];
  const sink = {
    now: 0,
    ...(flashing === undefined ? {} : { flashing }),
    add: () => { throw new Error('the cut lays no stand-in shape'); },
    picture: (frame: string, x: number, y: number, sx: number, sy: number, rot: number, _tint: number, alpha: number, _ax: number, _ay: number, add?: boolean) => { laid.push({ frame, x, y, sx, sy, rot, alpha, add: add === true }); },
  } as unknown as WorldSink;
  const every: FrameBook = () => ({ wL: 1, hL: 2, ax: 0.5, ay: 0.5 });
  greatswordCut(every, (): EffectSettings => ({ blood: true, brightness }), arcsOfTheData(), swingPaintedForL())(item(over), sink);
  return laid;
}
const DEG = Math.PI / 180;
const radius = settingNumbers('w_greatsword_radius_L')[0]!;
const item = (over: Partial<WorldItem>): WorldItem => ({
  kind: 'trace', id: 1, x: 5, y: 6, x2: 0, y2: 0, size: radius, size2: 0, angle: 0.4, arc: (arcsOfTheData()[0]! * DEG) / 2, facing: 1,
  look: 'greatsword', form: '', t: 0, value: 0, flags: 0, ...over,
} as WorldItem);
/** The cuts asked: a side cut of every arc the data names, each sense, and the cut all the way round (the evolved third cut). */
const CUTS: Partial<WorldItem>[] = [
  ...settingNumbers('w_greatsword_arc_deg').flatMap((a): Partial<WorldItem>[] => [{ arc: (a * DEG) / 2, facing: 1 }, { arc: (a * DEG) / 2, facing: -1 }]),
  { arc: (settingNumber('w_greatsword_arc_deg_evolved') * DEG) / 2, facing: 1 },
];
/** Shares of the cut's life, its first and its last tick with them. */
const LIFE = Array.from({ length: 21 }, (_, i) => i / 20);

describe('the Greatsword\'s cut with Flashing on, tamed (row O2983 (a))', () => {
  it('rises over its own paint under `reduced` (the paint\'s raise and the light together) by no more than the named share of its own light, on every cut at every share of its life, with no word as with `on`', () => {
    for (const cut of CUTS) for (const t of LIFE) for (const word of ['on', undefined]) {
      const on = lay({ ...cut, t }, word), alone = lay({ ...cut, t }, 'reduced');
      const own = alone[0]!.alpha / SWING.body;
      const rise = on.reduce((sum, p) => sum + p.alpha, 0) - alone[0]!.alpha;
      expect(rise, `arc ${cut.arc}, t ${t}, ${word}`).toBeLessThanOrEqual(RISE_MOST * own + 10 ** -CLOSE);
    }
  });
  it('is still lit and never weaker than under `reduced`: a light is laid, more than none, over a paint raised above its strength alone (a hit must still read as a hit)', () => {
    for (const cut of CUTS) for (const t of LIFE) {
      const on = lay({ ...cut, t }, 'on'), alone = lay({ ...cut, t }, 'reduced');
      expect(on.length).toBe(2);
      expect(on[0]!.add).toBe(false);
      expect(on[1]!.add).toBe(true);
      expect(on[1]!.alpha, `arc ${cut.arc}, t ${t}`).toBeGreaterThan(0);
      expect(on[0]!.alpha, `arc ${cut.arc}, t ${t}`).toBeGreaterThan(alone[0]!.alpha);
    }
  });
  it('says its reach as under `reduced`: with `on` the paint and its light are the piece of `reduced` at its place, its size and its turn', () => {
    for (const cut of CUTS) for (const t of LIFE) {
      const on = lay({ ...cut, t }, 'on'), alone = lay({ ...cut, t }, 'reduced');
      for (const p of on) expect({ ...p, alpha: 0, add: false }, `arc ${cut.arc}, t ${t}`).toEqual({ ...alone[0]!, alpha: 0 });
    }
  });
  it('is not turned under `reduced` and `off`: one picture, paint alone, at the cut\'s own light times `SWING.body` and the brightness asked; the same under both words', () => {
    const HALF = 0.5;   // this file's, a brightness to ask
    for (const cut of CUTS) for (const t of LIFE) for (const brightness of [1, HALF]) {
      const reduced = lay({ ...cut, t }, 'reduced', brightness), off = lay({ ...cut, t }, 'off', brightness);
      expect(reduced.length, `arc ${cut.arc}, t ${t}`).toBe(1);
      expect(reduced[0]!.add).toBe(false);
      const round = cut.arc! * 2 >= Math.PI * 2 * SWING.roundFrom;
      expect(reduced[0]!.alpha, `arc ${cut.arc}, t ${t}`).toBeCloseTo((round ? 1 : lightAt(t)) * SWING.body * brightness, CLOSE);
      expect(off).toEqual(reduced);
    }
  });
});
