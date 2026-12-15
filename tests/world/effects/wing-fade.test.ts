// THE WING SWEEP'S FADE BY `t` (the lead's row (3) of Dec 7, 2026, 5:29 AM MT: "(3) the fade is yours after his sha"; the row in my words,
// assets-src/fx-flare/faults/wing-film.txt l.37: "the painter of the wings fades the light by that `t` from the sweep's own strength to SWING.fadeTo ...
// as today, and on to nothing at the last step"). The scene lists the two boxes of the look `mutation_holy` from the sweep's tick on every step before
// the knight's wing begins to close (src/contracts/world.ts at `shape`, THE LIGHT OF THE WING SWEEP: `state` live, `stateSince` the sweep's tick,
// `until` the closing step, `t` the share of that life gone, no `endAt`, no `keptUntil`). What the film of offer A showed and the lead ruled on
// (3:45 AM: "OFFER A goes on, riding with him, ended at the step the wing begins to close"): the sweep as a one-tick box's, then the whole crescent
// thinning to nothing. No number of the game is typed: the sweep's life is the data's (index.ts, sunderLifeTicks) and the listing's the item's own.
import { describe, expect, it } from 'vitest';
import type { WorldItem, WorldPainter, WorldSink } from '../../../src/contracts/world';
import { settingNumber, settingNumbers } from '../../../src/data/index';
import { sunderLifeTicks, wingArcDeg } from '../../../src/world/effects/index';
import { MUTATION_HOLY, wingsOf } from '../../../src/world/effects/mutations';

const LIFE = sunderLifeTicks();
// the listing's life is the item's own (`until` less `stateSince`: the rider's rig gives it in the game): here any life longer than the sweep's
const LONG = LIFE * 4 + 1;
const SWEPT = 200;
const [, reach, width] = settingNumbers('mutation_holy_wings_of_light') as [number, number, number];
const BODY = settingNumber('rider_body_radius_L');
const long = BODY + reach;
const base = { kind: 'shape', id: 9, x: 2, y: 1 + long / 2, x2: 2, y2: 1 + long, size: width / 2, size2: 0, angle: Math.PI / 2, arc: 0, facing: 1, look: MUTATION_HOLY, form: 'base', value: -1, flags: 0, shape: 'box' };
/** The box of one wing as the scene lists it `age` steps after the sweep's tick. */
const listed = (age: number): WorldItem => ({ ...base, state: 'live', stateSince: SWEPT, until: SWEPT + LONG, t: age / LONG } as unknown as WorldItem);

type Seen = { t: number; shape: string; paint: number; light: number; now: number | undefined; flashing: unknown };
/** One wing painted with a cut that says what it was handed: the key `t` and how much of a whole stroke of paint and of light reaches the picture. */
function paint(it: WorldItem, now: number | undefined, flashing?: string): Seen[] {
  const seen: Seen[] = [];
  const got = { paint: -1, light: -1 };
  const sink = {
    ...(now === undefined ? {} : { now }),
    ...(flashing === undefined ? {} : { flashing }),
    add: () => { throw new Error('a painted piece lays no stand-in shape'); },
    picture: (_f: string, _x: number, _y: number, _sx: number, _sy: number, _rot: number, _tint: number, alpha: number, _ax?: number, _ay?: number, add?: boolean) => { if (add === true) got.light = alpha; else got.paint = alpha; },
  } as unknown as WorldSink;
  const cut: WorldPainter = (c, s) => {
    got.paint = -1; got.light = -1;
    s.picture('a-cut', c.x, c.y, 1, 1, 0, 0xffffff, 1, 0.5, 0.5, false);
    s.picture('a-cut', c.x, c.y, 1, 1, 0, 0xffffff, 1, 0.5, 0.5, true);
    seen.push({ t: c.t, shape: String(c.shape), paint: got.paint, light: got.light, now: s.now, flashing: (s as { flashing?: unknown }).flashing });
  };
  wingsOf(cut, { flashLifeTicks: LIFE, wingArcDeg: wingArcDeg(), riderBodyL: BODY })(it, sink);
  return seen;
}

describe('the wing sweep listed to the step the knight\'s wing begins to close', () => {
  it('sweeps over the data\'s own life of a flash as a one-tick box does: the key by the age, the stroke whole', () => {
    expect(LIFE).toBeGreaterThan(0);
    expect(LONG).toBeGreaterThan(LIFE);
    for (let age = 0; age < LIFE; age++) {
      const seen = paint(listed(age), SWEPT + age);
      expect(seen).toHaveLength(2);
      for (const c of seen) { expect(c.shape).toBe('sector'); expect(c.t).toBeCloseTo(age / LIFE, 9); expect(c.paint).toBe(1); expect(c.light).toBe(1); }
    }
  });
  it('then stands as the whole crescent and thins evenly to nothing at the closing step, paint and light alike', () => {
    let before = 1;
    for (let age = LIFE; age < LONG; age++) {
      const seen = paint(listed(age), SWEPT + age);
      expect(seen, `age ${age}`).toHaveLength(2);
      const want = 1 - (age - LIFE) / (LONG - LIFE);
      for (const c of seen) { expect(c.t).toBe(1); expect(c.paint).toBeCloseTo(want, 9); expect(c.light).toBeCloseTo(want, 9); }
      if (age > LIFE) expect(seen[0]!.paint).toBeLessThan(before);
      before = seen[0]!.paint;
    }
    // whole where the sweep ends (no step down between the two parts: the cut itself ends the sweep at SWING.fadeTo and stands there)
    expect(paint(listed(LIFE), SWEPT + LIFE)[0]!.paint).toBe(1);
    // the last picture listed still shows it, a step from nothing; at `t` 1 (never listed) nothing is laid
    expect(before).toBeCloseTo(1 / (LONG - LIFE), 9);
    expect(before).toBeGreaterThan(0);
    expect(paint(listed(LONG), SWEPT + LONG)).toEqual([]);
  });
  it('reads the item\'s `t` and not the clock: where the world stood the scene moves the ticks and `t` goes on', () => {
    for (const age of [0, 1, LIFE, LIFE + 1, LONG - 1]) {
      const byTick = paint(listed(age), SWEPT + age).map((c) => [c.t, c.paint, c.light]);
      expect(paint(listed(age), undefined).map((c) => [c.t, c.paint, c.light])).toEqual(byTick);
      expect(paint(listed(age), SWEPT + LONG * 3).map((c) => [c.t, c.paint, c.light])).toEqual(byTick);
    }
  });
  it('hands the cut the sink\'s own words: the tick and the word of Flashing', () => {
    for (const age of [0, LIFE + 2]) for (const c of paint(listed(age), SWEPT + age, 'on')) { expect(c.now).toBe(SWEPT + age); expect(c.flashing).toBe('on'); }
  });
  it('leaves a box of one tick and a kept one as they were: by the clock, the stroke whole, over after the kept time', () => {
    const one = { ...base, state: 'live', stateSince: SWEPT, until: SWEPT, t: 1 } as unknown as WorldItem;
    const kept = { ...one, endAt: SWEPT, keptUntil: SWEPT + LIFE } as unknown as WorldItem;
    for (const c of paint(one, SWEPT)) { expect(c.t).toBe(0); expect(c.paint).toBe(1); }
    // the kept box on its last listed tick lays its two crescents (src/contracts/world.ts l.635 to l.639: the last tick the scene lists it, its kept time spent whole): counted, so that the loop under it asks of something (row O4126)
    const last = paint(kept, SWEPT + LIFE);
    expect(last).toHaveLength(2);
    for (const c of last) { expect(c.t).toBe(1); expect(c.paint).toBe(1); expect(c.light).toBe(1); }
    expect(paint(kept, SWEPT + LIFE + 1)).toEqual([]);
    expect(paint(one, SWEPT + LIFE)).toEqual([]);
  });
});
