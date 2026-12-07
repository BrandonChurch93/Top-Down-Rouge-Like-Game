// The page of a holed mark under bodies, for the sheet addendum 029 rule 7 owes (kit/addenda/029-the-pale-
// line-of-a-danger-mark.md: "a holed mark wears the line on its outer edge and on the hole's edge alike: one
// sheet of it with your hand-in, and I look before it lands"; the lead's ruling of Dec 4, 2026, 9:01 PM MT:
// "no holed mark wears the line in the game until the makers naming; the sheet of rule 7 is the dev pages
// stand-in and says so"). This holds that the page lays what the sheet claims: one mark of the rules' own
// holed shape, listed by the scene's model with its hole; bodies on its outer line and a body on each of the
// hole's long sides; and that the game's painter lays the line of that very row in two colours, the
// palette's pale on the outer edge and the plan's ivory on the hole's sides, and nothing inside the hole.
// No picture is read; every size is the data's by name.
import { describe, expect, it, vi } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import type { WorldItem } from '../../../src/contracts/world';
import { settingNumber, settingWord } from '../../../src/data/index';
import { paintNumbers, widths } from '../../../src/world/marks/index';
import { hazard } from '../../../src/world/marks/paint';
import { packState } from '../../../src/world/marks/dev/pack-state';
import { HOLED, THIN, holedPlaces, holedStrip, packRing, thinPlaces } from '../../../src/world/marks/dev/pack-places';
import { reader, recorder } from './raster';
import { READ_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

// The test's own: the wide window's shape, the length of a point in L, the lattice's step in shares of the
// pale line's width, how far about the ring the lattice reaches (L).
const WIDE = 16 / 9;
const POINT_L = 1 / 80;
const STEP_SHARE = 1 / 2;
const REACH = 0.3;

const IVORY = parseInt(settingWord('edge_ivory_rgb').slice(1), 16);

/** How far (x, y) lies from the strip's middle line, across it; and how far along it from its first end. */
function across(strip: { x0: number; y0: number; x1: number; y1: number }, x: number, y: number): { off: number; along: number } {
  const len = Math.hypot(strip.x1 - strip.x0, strip.y1 - strip.y0);
  const ux = (strip.x1 - strip.x0) / len;
  const uy = (strip.y1 - strip.y0) / len;
  const dx = x - strip.x0;
  const dy = y - strip.y0;
  return { off: Math.abs(dx * -uy + dy * ux), along: dx * ux + dy * uy };
}

describe('the page of a holed mark under bodies (addendum 029 rule 7\'s sheet)', () => {
  const { state, tick, at } = packState({ land: 'LA1', pack: 'free', marks: 'live', lay: 'holed' }, WIDE);
  const c = at[0]!;
  const ring = packRing(c.x, c.y);
  const strip = holedStrip(c.x, c.y);

  it('one mark, of the rules\' own holed shape, and no body made it', () => {
    expect(at).toHaveLength(1);
    expect(state.hazards).toHaveLength(1);
    const h = state.hazards[0]!;
    expect((h.shape as { kind: string }).kind).toBe('holed');
    expect(state.enemies.some((e) => e.id === h.ownerId)).toBe(false);
  });

  it('the strip is cut from the ring\'s middle out past its outer line, so the hole cuts the outer edge and the inner', () => {
    expect(strip.x0).toBe(ring.x);
    expect(strip.y0).toBe(ring.y);
    expect(Math.hypot(strip.x1 - ring.x, strip.y1 - ring.y)).toBeGreaterThan(ring.rOuter + settingNumber('mark_paint_outset_L'));
    expect(strip.half).toBeLessThan(ring.rInner);
  });

  it('the thin pack stands on the outer line and clear of the strip; one body more stands on each long side of it, in the ring\'s band', () => {
    const thin = thinPlaces('ring', c.x, c.y);
    const sides = holedPlaces(c.x, c.y);
    expect(sides).toHaveLength(2);
    expect(state.enemies).toHaveLength(THIN.bodies + sides.length);
    const r = state.enemies[0]!.radius;
    for (const p of thin) {
      const a = across(strip, p.x, p.y);
      // Clear of the strip: its body's reach ends before the strip's side, or it stands behind the strip's first end.
      // EDITED Dec 6, 2026 (MARKS 87, hole-hurt.test.ts): the strip of this file's laws is the floor SEEN bare
      // (`seen`), the rules' box drawn in by the paint's growth on every side.
      expect(a.along < 0 || a.off > strip.seen + r, `the thin pack's body at (${p.x}, ${p.y})`).toBe(true);
    }
    const offs = sides.map((p) => across(strip, p.x, p.y));
    for (const [i, p] of sides.entries()) {
      // On the side: the side's line runs through the body, nearer its middle than its radius.
      expect(Math.abs(offs[i]!.off - strip.seen)).toBeLessThan(r);
      const far = Math.hypot(p.x - ring.x, p.y - ring.y);
      expect(far).toBeGreaterThan(ring.rInner);
      expect(far).toBeLessThan(ring.rOuter);
    }
    // One on each side: the two lie across the strip's middle line from each other.
    const side = (p: { x: number; y: number }): number => Math.sign((p.x - strip.x0) * (strip.y1 - strip.y0) - (p.y - strip.y0) * (strip.x1 - strip.x0));
    expect(side(sides[0]!) * side(sides[1]!)).toBe(-1);
    expect(HOLED.half).toBeGreaterThan(0);
  });

  it('the scene\'s model lists the mark with its hole, and the game\'s painter lays its line in the palette\'s pale and the plan\'s ivory, nothing inside the hole', () => {
    const model = new SceneModel();
    model.reset();
    state.clock.tick = 0;
    model.tick(state, []);
    state.clock.tick = tick;
    state.clock.wave = tick;
    state.run.gateTick = tick;
    model.tick(state, []);
    const marks: WorldItem[] = [];
    // The mark's first listing: where the scene lists it a second time itself (R123, `line: true`), that one is its line and no mark more.
    for (const row of model.list(state, 1)) if (row.kind === 'hazard' && (row as unknown as WorldItem).line !== true) marks.push({ ...(row as unknown as WorldItem) });
    expect(marks).toHaveLength(1);
    const mark = marks[0]!;
    expect(mark.hole).toBeDefined();
    // The second listing as the dev page lays it: the same item with the contract's word, and no maker.
    const got = recorder(POINT_L, tick);
    hazard({ ...mark, line: true } as WorldItem, got.sink);
    const n = paintNumbers();
    const colours = new Set(got.parts.map((p) => p.colour));
    expect(colours).toEqual(new Set([n.palette.bright, IVORY]));
    const w = widths(n, POINT_L, true);
    const pale = reader(got.parts.filter((p) => p.colour === n.palette.bright));
    const ivory = reader(got.parts.filter((p) => p.colour === IVORY));
    const step = w.pale * STEP_SHARE;
    const reach = ring.rOuter + REACH;
    let inside = 0;
    let paleSeen = 0;
    let ivorySeen = 0;
    const faults: string[] = [];
    for (let y = ring.y - reach; y <= ring.y + reach; y += step) {
      for (let x = ring.x - reach; x <= ring.x + reach; x += step) {
        const a = across(strip, x, y);
        const p = pale(x, y) > 0;
        const i = ivory(x, y) > 0;
        if (p) paleSeen++;
        if (i) ivorySeen++;
        // Well inside the hole: off its sides and its ends by more than the pale line's width.
        if (a.off < strip.seen - w.pale && a.along > n.outsetL + w.pale && a.along < Math.hypot(strip.x1 - strip.x0, strip.y1 - strip.y0) - n.outsetL - w.pale) {
          inside++;
          if (p || i) faults.push(`a line inside the hole at (${x}, ${y})`);
        }
        // The ivory lies on the hole's sides alone.
        if (i && Math.abs(a.off - strip.seen) > w.pale + w.pale) faults.push(`ivory off the hole's sides at (${x}, ${y})`);
      }
    }
    expect(faults).toEqual([]);
    expect(inside).toBeGreaterThan(0);
    expect(paleSeen).toBeGreaterThan(0);
    expect(ivorySeen).toBeGreaterThan(0);
  });
});
