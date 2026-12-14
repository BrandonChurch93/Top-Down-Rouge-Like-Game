// THE SENSE OF A SECTOR'S SWEEP IS SAID ONCE FOR THE CUT'S LIFE (the effects' painter's find of Dec 13, 2026,
// 7:45:58 AM MT; the keeper's row O3669; the lead's scene245 (5) of 7:47 AM MT). The rules keep a side cut's facing from the first
// step of its wind-up (src/sim/weapons/greatsword.ts, `faced`), so the sector's middle stands still while the
// knight's aim turns. The scene said the sense (the item's `facing`: 1 with the clock, -1 against it) anew
// from the aim of each tick: once he had turned past the cut's middle the sense turned to its mirror inside
// the cut. Held here: the sense is that of the first tick the scene sees the shape, on every tick and every
// picture of its life; a shape seen later says its own; a cut says the sense of its tell.
// No number of the game is typed: lengths are the rider's radius of the data, angles the contract's own
// words of the ground (leftOf, rightOf, CLOCKWISE), ticks the test's own counts (named).
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { CLOCKWISE, leftOf, rightOf } from '../../../src/sim/contract/index';
import type { AnyShape, State, WeaponShape } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { PHASE_1_WINDOWS, aspectOf, copy, firsts, rideLevel } from './run';

/** The sense a painter reads on `facing`: 1 is a turn the player sees as clockwise. */
const WITH_CLOCK = CLOCKWISE === 1 ? 1 : -1;
/** How many ticks a test rides on after a turn, and the shares of a step it reads a picture at: the test's own. */
const TICKS_ON = 4;
const SHARES = [0, 0.5, 1];
/** The reach of the test's sectors, in rider's radii, and the share of a quarter turn their middle lies off his way: the test's own. */
const REACH = 3;
const OFF = 1 / 3;
/** How long the test's shapes live, in ticks: longer than any test rides. The test's own. */
const LIFE = 40;
const QUARTER = Math.abs(rightOf(0));
/** His way as an angle, as the rules lay a cut about it (src/sim/weapons/frame.ts, facingAngle) on level ground. */
const wayOf = (state: State): number => (state.rider.facing === 1 ? 0 : Math.PI);
const other = (side: 1 | -1): 1 | -1 => (side === 1 ? -1 : 1);

interface Bed { state: State; model: SceneModel; r: number }

/** The demo state with no shape, the knight riding level to `facing`, and a scene not yet ticked. */
function bed(facing: 1 | -1): Bed {
  const state = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state;
  rideLevel(state, facing);
  state.shapes = [];
  return { state, model: new SceneModel(), r: settingNumber('rider_body_radius_L') };
}

/** A sector about the knight whose middle lies the test's share of a quarter turn to his left (side 1) or to his right (side -1) of his way as it is now. */
function sector(b: Bed, side: 1 | -1): AnyShape {
  const way = wayOf(b.state);
  const to = side === 1 ? leftOf(way) : rightOf(way);
  const at = b.state.rider.pos;
  return { kind: 'sector', x: at.x, y: at.y, rInner: 0, rOuter: b.r * REACH, dir: way + (to - way) * OFF, halfAngle: QUARTER * OFF * 2 };
}

/** The same sector with half its half angle: the test's own share. */
function narrower(s: AnyShape): AnyShape {
  return s.kind === 'sector' ? { ...s, halfAngle: s.halfAngle / 2 } : s;
}

/** A shape of the starter weapon, laid for the tick to come: the scene sees it first at the next step. */
function lay(b: Bed, id: number, shape: AnyShape, phase: WeaponShape['phase'] = 'live', slot = 0): WeaponShape {
  const from = b.state.clock.tick + 1;
  const sh: WeaponShape = { id, slot, weapon: b.state.meta.start.loadout.starter, form: 'base', from, until: from + LIFE, phase, shape };
  b.state.shapes.push(sh);
  return sh;
}

function step(b: Bed): void {
  b.state.clock.tick++;
  b.model.tick(b.state, []);
}

/** The sense the scene says of the shape `id` at a picture the share `a` after the tick, undefined where it lists none. */
function senseOf(model: SceneModel, state: State, id: number, a: number): number | undefined {
  const items: DrawItem[] = firsts(copy(model.list(state, a))).filter((it) => it.kind === 'shape' && it.id === id);
  return items[0]?.facing;
}

/** The sense of a cut on his left (side 1): with the clock; of its mirror on his right: against it (BALANCE-weapons.md l.124). */
const senseBySide = (side: 1 | -1): number => (side === 1 ? WITH_CLOCK : -WITH_CLOCK);

describe('the sense of a sector\'s sweep is said once for the cut\'s life', () => {
  it('T1 a cut says the sense of the first tick the scene sees it, on every tick and every picture, while the knight turns about under it', () => {
    for (const facing of [1, -1] as const) for (const side of [1, -1] as const) {
      const b = bed(facing);
      const what = `facing ${facing} side ${side}`;
      lay(b, 1, sector(b, side));
      step(b);
      expect(senseOf(b.model, b.state, 1, 0), `${what}: on its first tick`).toBe(senseBySide(side));
      // He turns about; the rules keep the cut where it lay.
      rideLevel(b.state, other(facing));
      for (let k = 1; k <= TICKS_ON; k++) {
        step(b);
        for (const a of SHARES) expect(senseOf(b.model, b.state, 1, a), `${what}: tick ${k} after the turn, share ${a}`).toBe(senseBySide(side));
      }
    }
  });

  it('T2 the sense is kept by the shape, not one for all: a cut first seen after the turn says the sense of his way on its own first tick', () => {
    const b = bed(1);
    lay(b, 1, sector(b, 1));
    step(b);
    rideLevel(b.state, -1);
    // A second cut, on his right as he rides now.
    lay(b, 2, sector(b, -1));
    step(b);
    expect(senseOf(b.model, b.state, 2, 0), 'the second, on its first tick').toBe(senseBySide(-1));
    expect(senseOf(b.model, b.state, 1, 0), 'the first, beside it').toBe(senseBySide(1));
  });

  it('T3 a cut says the sense of its tell: the sector that begins where one of the same slot and middle stood on the tick before', () => {
    for (const side of [1, -1] as const) {
      const b = bed(1);
      const what = `side ${side}`;
      const arc = sector(b, side);
      const tell = lay(b, 1, arc, 'tell');
      tell.until = tell.from + 1;
      step(b);
      expect(senseOf(b.model, b.state, 1, 0), `${what}: the tell on its first tick`).toBe(senseBySide(side));
      // He turns about inside the wind-up. The tell ends; the cut begins where it lay (greatsword.ts: one arc).
      rideLevel(b.state, -1);
      step(b);
      b.state.shapes = [];
      lay(b, 2, { ...arc });
      // Beside it, first seen on the same tick: the same arc in another slot, a sector of another middle, and the same middle with another half angle.
      lay(b, 3, { ...arc }, 'live', 1);
      lay(b, 4, sector(b, other(side)));
      lay(b, 5, narrower(arc));
      step(b);
      for (const a of SHARES) expect(senseOf(b.model, b.state, 2, a), `${what}: the cut, share ${a}`).toBe(senseBySide(side));
      expect(senseOf(b.model, b.state, 3, 0), `${what}: another slot says his way's own`).toBe(senseBySide(other(side)));
      expect(senseOf(b.model, b.state, 4, 0), `${what}: another middle says his way's own`).toBe(senseBySide(other(side)));
      expect(senseOf(b.model, b.state, 5, 0), `${what}: another half angle says his way's own`).toBe(senseBySide(other(side)));
    }
  });

  it('T4 a sector that begins two ticks after one like it left the list is no cut of that tell: it says the sense of his way on its own first tick', () => {
    const b = bed(1);
    const arc = sector(b, 1);
    const tell = lay(b, 1, arc, 'tell');
    tell.until = tell.from;
    step(b);
    rideLevel(b.state, -1);
    b.state.shapes = [];
    step(b);
    lay(b, 2, { ...arc });
    step(b);
    expect(senseOf(b.model, b.state, 2, 0)).toBe(senseBySide(-1));
  });

  it('T5 a scene that was not ticked with the state says the sense by his way as it stands', () => {
    for (const side of [1, -1] as const) {
      const b = bed(1);
      lay(b, 1, sector(b, side));
      b.state.clock.tick++;
      expect(senseOf(new SceneModel(), b.state, 1, 0), `side ${side}`).toBe(senseBySide(side));
      rideLevel(b.state, -1);
      expect(senseOf(new SceneModel(), b.state, 1, 0), `side ${side}, turned about`).toBe(senseBySide(other(side)));
    }
  });
});
