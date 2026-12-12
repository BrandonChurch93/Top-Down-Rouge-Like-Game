// THE SHAPE OF A FLECK OVER ITS LIFE. The gold after a rise, part (c), has a PICK of the painter's
// (src/world/rider/index.ts, over `rising`: `no line of the plan gives a fleck a shape`): a fleck dims as the root
// of its age runs out, whole at a quarter of its life, and draws in to half its width. The keeper's LOT PX of
// Dec 11, 2026: the pick had no test of its own (tests/world/rider/aura.test.ts holds the flecks' count, place,
// rise and life, and that they go out with the light).
// No number of the game is typed here: the widths and the strengths are rig.json's, the lengths of time the
// data's; the quarter and the half are the pick's own two words, named below.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { settingNumber } from '../../../src/data/index';
import { stepHz } from '../../../src/sim/contract/ticks';
import { CAPE, FLASH_LINE, FLECK_FRAME, auraOut, flecksAt, riderPainter, riderPlan } from '../../../src/world/rider/index';
import type { Fleck, FrameBook, RiderPlan } from '../../../src/world/rider/index';
import rig from '../../../src/world/rider/rig.json';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's time limit is a named number of its own. These tests
// paint the rider once a tick of one safety and read no file but the rig's.
const LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: LIMIT_MS });

/** The pick's own words: `whole at a quarter of its life`, `draws in to half its width`. */
const QUARTER = 0.25;
const HALF = 0.5;

const item = (over: Partial<WorldItem> = {}): WorldItem => ({ kind: 'rider', id: 0, x: 3, y: 4, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look: '', form: '', t: 0, value: 1, flags: 0, speed: 0, ...over });
type Laid = { sx: number; sy: number; alpha: number; add: boolean };
/** The tests' own size of every picture, no number of the game. */
const FRAME = { wL: 1, hL: 2, ax: 0.5, ay: 0.9 };
const every: FrameBook = () => FRAME;
const look = rig.look;
const hz = stepHz();
const life = settingNumber('revive_safety_s') * hz;
const SINCE = 300;
const risen = { state: 'risen', stateSince: SINCE, until: SINCE + life } as const;
/** The aura as wide as the push of a revive, the data's (`revive_push_radius_l`), read and not typed. */
const ACROSS = settingNumber('revive_push_radius_l');
const planned: RiderPlan = { ...riderPlan(), aura: { ...riderPlan().aura, acrossL: ACROSS } };

/** The flecks the painter laid on a tick, as it laid them: each as paint, then once more as light. */
const laidAt = (now: number): Laid[] => {
  const laid: Laid[] = [];
  const sink: WorldSink = { now, add: () => { throw new Error('the painted rider lays no stand-in shape'); }, picture: (frame, _x, _y, sx, sy, _rot, _tint, alpha, _ax, _ay, add) => { if (frame === FLECK_FRAME) laid.push({ sx, sy, alpha, add: add === true }); } };
  riderPainter(every, CAPE, true, FLASH_LINE, { plan: planned })(item(risen), sink);
  return laid;
};

/**
 * The flecks of a tick as the rule of the tick tells them, in the order the painter lays them: those under his
 * layers, then those over them (`rising`). A fleck's age, its width's share and whether it is born of his upper
 * contour hang on the tick, its own number and how many marks his contour has, not on where the marks are: he
 * has three while he sits (helm, shoulders, croup), so three marks of no place stand for them here.
 */
const MARKS = [[0, 0], [0, 0], [0, 0]];
const toldAt = (now: number): Fleck[] => {
  const all = flecksAt(SINCE, now, ACROSS * HALF, FRAME.wL * HALF, FRAME.hL, look, MARKS);
  return [...all.filter((f) => f.under), ...all.filter((f) => !f.under)];
};

/** Every fleck of the whole safety with the two pictures it was laid as, and how far the gold has gone out on its tick. */
const flecksOfTheSafety = (): { fleck: Fleck; paint: Laid; light: Laid; left: number }[] => {
  const out: { fleck: Fleck; paint: Laid; light: Laid; left: number }[] = [];
  for (let t = 0; t < life; t++) {
    const now = SINCE + t, told = toldAt(now), laid = laidAt(now);
    const paint = laid.filter((l) => !l.add), light = laid.filter((l) => l.add);
    expect(paint.length).toBe(told.length);
    expect(light.length).toBe(told.length);
    told.forEach((fleck, i) => out.push({ fleck, paint: paint[i]!, light: light[i]!, left: auraOut(item(risen), now) }));
  }
  return out;
};

describe('the gold after a rise, part (c): the shape of a fleck over its life', () => {
  it('dims as the root of its age runs out, whole at a quarter of its life: as paint at look.fleckAlpha and as light at look.fleckLight there, fainter before it and after it, at nothing when it is born and when it ends', () => {
    const root = Math.sqrt(QUARTER);
    /** The share of its whole strength at an age: the root of the age times what is left of the root, whole at the quarter. */
    const share = (age: number): number => (Math.sqrt(age) * (1 - Math.sqrt(age))) / (root * (1 - root));
    expect(share(QUARTER)).toBe(1);
    expect(share(0)).toBe(0);
    expect(share(1)).toBe(0);
    const all = flecksOfTheSafety();
    expect(all.length).toBeGreaterThan(0);
    for (const { fleck, paint, light, left } of all) {
      expect(paint.alpha).toBeCloseTo(look.fleckAlpha * share(fleck.age) * left, 12);
      expect(light.alpha).toBeCloseTo(look.fleckLight * share(fleck.age) * left, 12);
      expect(paint.alpha).toBeLessThanOrEqual(look.fleckAlpha + 1e-12);
      expect(light.alpha).toBeLessThanOrEqual(look.fleckLight + 1e-12);
    }
    // by its shape, while the gold is whole: before the quarter the older fleck is the stronger, after it the fainter
    const whole = all.filter((f) => f.left === 1).sort((a, b) => a.fleck.age - b.fleck.age);
    const before = whole.filter((f) => f.fleck.age <= QUARTER), after = whole.filter((f) => f.fleck.age >= QUARTER);
    expect(before.length).toBeGreaterThan(1);
    expect(after.length).toBeGreaterThan(1);
    for (let i = 1; i < before.length; i++) expect(before[i]!.paint.alpha).toBeGreaterThanOrEqual(before[i - 1]!.paint.alpha - 1e-12);
    for (let i = 1; i < after.length; i++) expect(after[i]!.paint.alpha).toBeLessThanOrEqual(after[i - 1]!.paint.alpha + 1e-12);
  });

  it('draws in to half its width over its life in a straight line, its height with it: look.fleckAcrossL wide when it is born (a thin one its share of that), half of that when it ends', () => {
    const all = flecksOfTheSafety();
    expect(all.length).toBeGreaterThan(0);
    for (const { fleck, paint, light } of all) {
      const born = look.fleckAcrossL * fleck.thin;
      expect(paint.sx).toBeCloseTo(born * (1 - fleck.age * HALF), 12);
      expect(paint.sx).toBeLessThanOrEqual(born + 1e-12);
      expect(paint.sx).toBeGreaterThan(born * HALF);
      // the picture keeps its own shape as it draws in: as tall for its width at every age
      expect(paint.sy / paint.sx).toBeCloseTo((FRAME.hL / FRAME.wL) * look.fleckTall / fleck.thin, 9);
      expect(light.sx).toBe(paint.sx);
      expect(light.sy).toBe(paint.sy);
    }
    // and it does draw in: of the flecks of one width's share the oldest is the narrowest
    for (const thin of new Set(all.map((f) => f.fleck.thin))) {
      const of = all.filter((f) => f.fleck.thin === thin).sort((a, b) => a.fleck.age - b.fleck.age);
      expect(of.length).toBeGreaterThan(1);
      expect(of[of.length - 1]!.paint.sx).toBeLessThan(of[0]!.paint.sx);
    }
  });
});
