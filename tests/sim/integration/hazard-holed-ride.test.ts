// O1300, THE SECOND STEP OF THE FLIP (the lead's ruling of Dec 6, 2026, 5:20 PM MT: "wholeOf at each and
// nothing else on those lines, in ONE sha with the flip"): `Hazard.shape` is a HazardShape, so a hazard may
// be laid with a hole by the contract's own maker, with no cast. Held here, on the real loop and the real
// modules: such a hazard rides the bed with no fault (the bed takes the state to a text and back at every
// checkpoint and holds every guard of the contract on it), it spares the knight who stands wholly in its
// hole, and it hits him where the same hole lies beside him. Red before the flip by tsc alone: the maker
// was not handed a shape with a hole.
// THE WAY OUT'S LIST (the contract's LaidShape, src/sim/contract/modules.ts) takes the same type in the same
// cut: the rider's way out reads the hole of a shape already (tests/sim/rider/holed.test.ts, the lead's
// ruling of Dec 4, 2026, 1:41 AM MT), and a hazard's shape goes into its list as it is. Filling the hole
// there (wholeOf) would take the strip from the knight as a way.
// THE START'S SAFETY (kit/addenda/042-no-hurt-before-the-first-steer.md, rule 3): nothing hurts him before his
// first steer, so he steers from the first call, to the right, and the hole is a strip laid along his way:
// he rides on inside it, or beside it, for the whole of the short ride.
// No number is typed: every length is a setting of the plan or a sum of settings, every count is of the
// contract's own words or of what the ride met.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { HAZARD_MARK_KINDS, STEER_GRID, addHazard, buildModules, hashState, isHoled, makeFixture, shapeBox, shapeHoled, wholeOf } from '../../../src/sim/index';
import type { AnyShape, Hazard, HazardShape, InputBody, LaidShape, Modules, State } from '../../../src/sim/index';
import { BED_SEEDS, bedRun } from './bed';
import type { BedRun } from './bed';
import { rideLimit } from './limits';

rideLimit();

/** His hurt circle (the body the hit rule tests) and the width of the one hole of the plan (the Boggart's lee). */
const HURT = settingNumber('rider_hurt_radius_L');
const LEE = settingNumber('boggart.lee_width_L');
/** The radius of the whole shape, and how far to the side the hole is laid where it is not over him. */
const OUTER = LEE + LEE + LEE + LEE;
const ASIDE = LEE + LEE;
/** No way to the side: the hole's middle line runs through his own place. */
const NOUGHT = 0;
/** The calls of a short ride: the words of a hazard's mark, counted. */
const CALLS = HAZARD_MARK_KINDS.length;
/** His steer: to the right, along the strip, at a whole tilt (the steer's grid is STEER_GRID wide). */
const RIGHT = [STEER_GRID, NOUGHT] as const;

/** The whole shape: a disc about a place. */
function disc(x: number, y: number): AnyShape {
  return { kind: 'circle', x, y, r: OUTER };
}

/** The disc about a place with a strip of the lee's half width cut along x, the strip's middle line `aside` below the place. */
function holedAt(x: number, y: number, aside: number): HazardShape {
  return shapeHoled(disc(x, y), shapeBox(x - OUTER, y + aside, x + OUTER, y + aside, LEE));
}

/** A live hazard of that shape that outlasts the ride, laid by the contract's maker: no cast. */
function lay(state: State, shape: HazardShape): Hazard {
  const far = state.clock.tick + CALLS + CALLS;
  return addHazard(state, { ownerId: -1, owner: 'enemies', attack: 'o1300', class: 'Hit', phase: 'live', shape, liveAt: state.clock.tick, endAt: far, once: false, own: {} });
}

/** The real modules, with a director that lays one hazard about the knight at its first call; none where `shapeAt` is null. */
function layingModules(shapeAt: ((x: number, y: number) => HazardShape) | null): Modules {
  const real = buildModules();
  let laid = false;
  return {
    ...real,
    director: {
      ...real.director,
      spawn(state, ctx) {
        if (!laid && shapeAt !== null) lay(state, shapeAt(state.rider.pos.x, state.rider.pos.y));
        laid = true;
        real.director.spawn(state, ctx);
      },
    },
  };
}

/** A ride of a few calls on those modules, his steer held to the right from the first call (a steer is sent when it changes). */
function ride(name: string, shapeAt: ((x: number, y: number) => HazardShape) | null): BedRun {
  const inputs = (state: State): InputBody[] => (state.rider.steer.x === RIGHT[0] && state.rider.steer.y === RIGHT[1] ? [] : [{ type: 'steer', x: RIGHT[0], y: RIGHT[1] }]);
  return bedRun(name, BED_SEEDS[0], { inputs }, { capSteps: CALLS, modules: layingModules(shapeAt) });
}

describe('O1300, step two: Hazard.shape is a HazardShape', () => {
  it('by type: a hazard\'s shape and the maker\'s take a shape with a hole (held by tsc)', () => {
    const flipped: [HazardShape] extends [Hazard['shape']] ? true : false = true;
    const made: [HazardShape] extends [Parameters<typeof addHazard>[1]['shape']] ? true : false = true;
    expect([flipped, made]).toEqual([true, true]);
  });

  it('by type: a shape as a hand lays it for the way out (LaidShape) takes a shape with a hole, so a hazard\'s shape goes into the list as it is, the hole not filled (held by tsc)', () => {
    const laid: [HazardShape] extends [LaidShape['shape']] ? true : false = true;
    const asItIs: [Hazard['shape']] extends [LaidShape['shape']] ? true : false = true;
    expect([laid, asItIs]).toEqual([true, true]);
  });

  it('the premise of the rides: his hurt circle is narrower than the hole, so he can ride wholly in it; laid beside him the hole does not hold him; and he rides to the right at a whole tilt', () => {
    expect(HURT).toBeLessThan(LEE);
    expect(ASIDE - LEE).toBeGreaterThan(-HURT);
    // A whole tilt: the steer's grid is STEER_GRID wide, and a way of length 1 would be a thousandth of a tilt, nearly a stand.
    expect(RIGHT[0]).toBe(STEER_GRID);
    expect(RIGHT[1]).toBe(NOUGHT);
    expect(ride('no hazard', null).facts.rider.ridden).toBeGreaterThan(NOUGHT);
  });

  it('the maker lays the hole as it was handed, and the hole is in the state\'s hash: its being there and its place both move it', () => {
    const hashOf = (shape: HazardShape): string => {
      const f = makeFixture();
      const h = lay(f.state, shape);
      expect(h.shape).toEqual(shape);
      expect(hashState(JSON.parse(JSON.stringify(f.state)) as State)).toBe(hashState(f.state));
      return hashState(f.state);
    };
    const at = makeFixture().state.rider.pos;
    const over = holedAt(at.x, at.y, NOUGHT);
    const beside = holedAt(at.x, at.y, ASIDE);
    expect(isHoled(over)).toBe(true);
    expect(hashOf(over)).toBe(hashOf(over));
    expect(hashOf(over)).not.toBe(hashOf(wholeOf(over)));
    expect(hashOf(over)).not.toBe(hashOf(beside));
  });

  it('on the real loop a hazard with the hole over the knight rides with no fault and does not hit him: his hits and his health are those of the ride with no hazard', () => {
    const bare = ride('no hazard', null);
    const spared = ride('the hole over him', (x, y) => holedAt(x, y, NOUGHT));
    expect(bare.faults).toEqual([]);
    expect(spared.faults).toEqual([]);
    expect(spared.steps).toBe(bare.steps);
    expect([spared.facts.rider.hits, spared.facts.rider.taken, spared.facts.rider.lowestHp]).toEqual([bare.facts.rider.hits, bare.facts.rider.taken, bare.facts.rider.lowestHp]);
    // The hazard was there: the state of the two rides is not the same.
    expect(spared.hash).not.toBe(bare.hash);
  });

  it('red control: the same hole laid beside him, and the whole shape with no hole, each hit him on the same ride, with no fault', () => {
    const bare = ride('no hazard', null);
    const beside = ride('the hole beside him', (x, y) => holedAt(x, y, ASIDE));
    const whole = ride('no hole', (x, y) => disc(x, y));
    for (const run of [beside, whole]) {
      expect([run.name, run.faults]).toEqual([run.name, []]);
      expect(run.facts.rider.hits).toBeGreaterThan(bare.facts.rider.hits);
      expect(run.facts.rider.lowestHp).toBeLessThan(bare.facts.rider.lowestHp);
    }
    // The hole beside him takes nothing from the hit: the two rides took the same.
    expect(beside.facts.rider.taken).toBe(whole.facts.rider.taken);
  });
});
