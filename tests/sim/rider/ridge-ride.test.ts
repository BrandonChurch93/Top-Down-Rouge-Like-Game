// The ride with the Sand Ridges' ridge laid as a solid to be and raised, in the real loop (src/sim/loop/)
// with every real module of the registry: the enemies' rule lays the ridge as a hazard of effect 'solid' in
// its tell (src/sim/enemies/ridges.ts; game-plan/ENEMIES-behaviours.md l.559 to l.568), the field raises its
// barrier at `liveAt` and takes it off at `endAt` (src/sim/field/index.ts, raise), and the rider is asked
// both ways: his way out (src/sim/rider/way-out.ts, wayOut) and his own step (src/sim/rider/index.ts).
// The stubbed twins are tests/sim/rider/way-out.test.ts (the solids to be) and barriers.test.ts.
//
// What is asked, of the one ridge of each ride:
//   1. In its tell it is no solid: the field holds no barrier of it (l.561, "No solid collision in the tell").
//   2. The way out reads it in its tell as the solid it will be: asked on the tell's last tick with a door
//      laid that only the ridge's own footprint leaves open, there is no way out; asked again with the word
//      'solid' taken from the hazard for the asking, there is one, through the door.
//   3. Raised, the field's barrier is read in its place: the same asking a tick later, with the hazard live
//      and the barrier standing, gives no way out either.
//   4. While it stands he rides at its middle and is stopped: his body's circle never lies in it, and he
//      comes to touch it.
//   5. Its end opens the ground (l.565, "At solid expiry collision drops immediately"): the same asking
//      gives a way out through the door, and he rides across the footprint.
// An asking changes nothing of the state (its hash is the same before and after).
//
// THE RIDGE ALONE (row O3208 of the keeper's list, found by floor reader 5 on Dec 11, 2026): the ride is the
// real loop's, and what else the land sends at him hangs on the view (the director lays its bodies round
// the rectangle shown). At the closest row of field_zoom_start_choices, on the bed's first seed, a carrier's
// own blow (its Hook) is live on him on the tick the ridge ends: no place is a way out of a hit that lands
// now, door or no door, and the asking as the field stands gives none. That is no word of the ridge. So
// each asking that looks for a way (2, with the word taken; 5, at the end) is made twice more, the state
// the same: with every hazard but the ridge taken away for the asking, where the way through the door is
// held at every row and seed; and with no door laid at all. As the field stands, the asking gives a way
// through the door too, or it gives none where it gives none with no door laid either: something of the
// land is on him, and neither the door nor the ridge shuts him in. Every clause is ridden at every row.
//
// What the measure's hand does, and nothing else: the level is the first of the carriers' land; the rule's
// three carriers are put round the knight by the enemies' own spawn; his health is filled before each tick;
// he stands until a ridge tells (an overlay he answers as the bed's rider does), in its tell he rides to a
// place beside it, and from the raise at its middle. The door is laid in no state: it is the `laid` of the
// asking alone. No number of the game is typed here.
import { describe, expect, it, vi } from 'vitest';
import { STEER_GRID, fieldZoomChoices, hashState, levelId, shapeBox, solidGap } from '../../../src/sim/contract/index';
import type { Barrier, Hazard, InputBody, LaidShape, State, Vec, WayOut } from '../../../src/sim/contract/index';
import { bodyId } from '../../../src/sim/enemies/index';
import { RIDGE, RIDGE_CARRIERS, ridgeMeasures } from '../../../src/sim/enemies/ridges';
import { buildModules, createSim } from '../../../src/sim/index';
import { BED_SEEDS, EveryTickRider, data, start } from '../integration/bed';
import { RIDE_LIMIT_MS } from './ride-limit';

// A ride's time limit is the test's own and never the code's (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: RIDE_LIMIT_MS });

const TWO = 1 + 1;
const BODY = data.number('rider_body_radius_L');
/** Half of EscapeGap: a disk's middle stands this far from a damage shape (LR471 (1), point 1). */
const FROM_DAMAGE = data.number('EscapeGap') / TWO;
/** The rows a ride may start its field's view at (the data's list field_zoom_start_choices), every one. */
const ROWS: readonly number[] = fieldZoomChoices(data);

/** The carriers' land and its first level. */
function whereOf(): { code: string; level: ReturnType<typeof levelId> } {
  const land = data.tables.rosters.find((l) => RIDGE_CARRIERS.every((name) => l.bodies.some((b) => b.name === name)));
  if (!land) throw new Error('the rosters hold no land of the three carriers');
  const rows = data.tables.levels.find((l) => `LA${l.number}` === land.code);
  if (!rows) throw new Error(`the levels hold no land ${land.code}`);
  return { code: land.code, level: levelId({ land: rows.number, level: rows.levels[0]!.level }) };
}

/** The ridge's own line: its middle, the unit way along it, half its whole length with its round ends, its half depth. */
interface Line { mid: Vec; ux: number; uy: number; half: number; r: number }

function lineOf(h: Hazard): Line {
  const s = h.shape;
  if (s.kind !== 'capsule') throw new Error(`the ridge's shape is a ${s.kind}, no capsule`);
  const len = Math.sqrt((s.x1 - s.x0) * (s.x1 - s.x0) + (s.y1 - s.y0) * (s.y1 - s.y0));
  return { mid: { x: (s.x0 + s.x1) / TWO, y: (s.y0 + s.y1) / TWO }, ux: (s.x1 - s.x0) / len, uy: (s.y1 - s.y0) / len, half: len / TWO + s.r, r: s.r };
}

/** How far a place lies from the ridge's line, across it: more than nothing on one side, less on the other. */
const across = (l: Line, p: Vec): number => (p.y - l.mid.y) * l.ux - (p.x - l.mid.x) * l.uy;

interface Told {
  /** The ticks the ridge was seen in its tell; of them those with a barrier of the field that stands until its end. */
  tellTicks: number;
  tellBarriers: number;
  /** The askings: on the tell's last tick as it stands and with the word taken; a tick later, raised; at its end. */
  inTell: WayOut | null | undefined;
  inTellBare: WayOut | null | undefined;
  raised: WayOut | null | undefined;
  ended: WayOut | null | undefined;
  /** The two askings that look for a way, with every hazard but the ridge taken away for the asking; and with no door laid. */
  bareAlone: WayOut | null | undefined;
  endedAlone: WayOut | null | undefined;
  bareOpen: WayOut | null | undefined;
  endedOpen: WayOut | null | undefined;
  /** The side of the line the knight stood on at each asking (+1 or -1), and the place's distance across it on that scale. */
  bareAcross: number;
  endedAcross: number;
  bareAloneAcross: number;
  endedAloneAcross: number;
  /** True where every asking left the state's hash as it was. */
  pure: boolean;
  /** The barrier: whether it was raised with the hazard's end as its `until`; the ticks it stood. */
  until: number;
  endAt: number;
  stoodTicks: number;
  /** The least gap of his body's circle to it while it stood, and the ticks his circle lay within one tick's ride of it. */
  leastGap: number;
  touchTicks: number;
  /** True once the barrier was gone at the hazard's end, and the tick his place lay in the old footprint after it, or -1. */
  lowered: boolean;
  crossedAt: number;
}

function ride(seed: number, row: number): Told {
  const where = whereOf();
  const sim = createSim({ ...start, level: where.level, firstRun: false, fieldZoomStart: row }, seed, 'computer', buildModules());
  const { state, ctx } = sim;
  const bed = new EveryTickRider(seed);
  const m = ridgeMeasures();
  const stride = state.build.derived.mountSpeed / data.stepHz;
  const solidTicks = ctx.ticks(m.solid);
  // The three carriers round him, a third of a turn apart, one EscapeGap and its half away.
  const far = FROM_DAMAGE + FROM_DAMAGE * TWO;
  RIDGE_CARRIERS.forEach((name, i) => {
    const turn = (i * TWO * Math.PI) / RIDGE_CARRIERS.length;
    sim.modules.enemies.spawn(state, ctx, { body: bodyId(data, where.code, name), form: 'regular', pos: { x: state.rider.pos.x + far * Math.cos(turn), y: state.rider.pos.y + far * Math.sin(turn) }, hpMult: 1, hp: null, slot: -1 });
  });
  const told: Told = {
    tellTicks: 0, tellBarriers: 0, inTell: undefined, inTellBare: undefined, raised: undefined, ended: undefined, bareAcross: 0, endedAcross: 0,
    bareAlone: undefined, endedAlone: undefined, bareOpen: undefined, endedOpen: undefined, bareAloneAcross: 0, endedAloneAcross: 0,
    pure: true, until: -1, endAt: -1, stoodTicks: 0, leastGap: Infinity, touchTicks: 0, lowered: false, crossedAt: -1,
  };
  let ridge: Hazard | undefined;
  let line: Line | undefined;
  let footprint: Barrier['shape'] | undefined;
  const wallOf = (h: Hazard): Barrier | undefined => (state.field.barriers ?? []).find((b) => b.id === h.own['solid']);
  const side = (l: Line): number => (across(l, state.rider.pos) >= 0 ? 1 : -1);

  /**
   * The door, as an asking's `laid`: two walls of damage on the ridge's own line, from his body's radius
   * past each of its ends (a slit beside the ridge that his body's circle, wider, cannot take; a door wide
   * enough for the probe's step with the ridge away: its step is a known limit of the reader, way-out.ts,
   * "may ... miss one a full tree would thread") as far as he could ride in the ridge's whole time and that
   * again, which hurt from now; and a flood of
   * damage over his side of the line, as deep and as wide, which hurts on the last tick alone (so standing
   * is no answer, and a ride has the whole time). All end one solid's time from now: before the ridge does,
   * asked in its tell, and with it, asked as it is raised. The only ground between the walls is the ridge's
   * footprint and the two slits.
   */
  const door = (l: Line): LaidShape[] => {
    const now = state.clock.tick;
    const to = now + solidTicks;
    const reach = stride * (solidTicks + ctx.ticks(m.tell)) * TWO;
    const s = side(l);
    const wall = (way: number): LaidShape => ({
      shape: shapeBox(l.mid.x + l.ux * (l.half + BODY) * way, l.mid.y + l.uy * (l.half + BODY) * way, l.mid.x + l.ux * (l.half + reach) * way, l.mid.y + l.uy * (l.half + reach) * way, l.r),
      from: now, to,
    });
    // Across the line on his side: (-uy, ux) times his side's sign; the flood's long middle lies half its depth back.
    const bx = -l.uy * s * (reach / TWO);
    const by = l.ux * s * (reach / TWO);
    const flood: LaidShape = {
      shape: shapeBox(l.mid.x + bx - l.ux * (l.half + reach), l.mid.y + by - l.uy * (l.half + reach), l.mid.x + bx + l.ux * (l.half + reach), l.mid.y + by + l.uy * (l.half + reach), reach / TWO),
      from: to - 1, to,
    };
    return [wall(1), wall(-1), flood];
  };
  /**
   * One asking of the rider's module; `bare`: the hazard's word is taken for the asking and put back.
   * `how`: as the field stands; 'alone', every hazard but the ridge taken away for the asking and put back;
   * 'open', as the field stands with no door laid.
   */
  const ask = (h: Hazard, l: Line, bare: boolean, how: 'stands' | 'alone' | 'open' = 'stands'): WayOut | null => {
    const before = hashState(state);
    const word = h.effect;
    const all = state.hazards;
    if (bare) h.effect = 'none';
    if (how === 'alone') state.hazards = all.filter((o) => o === h);
    const answer = sim.modules.rider.wayOut!(state, ctx, how === 'open' ? [] : door(l));
    state.hazards = all;
    h.effect = word;
    if (hashState(state) !== before) told.pure = false;
    return answer;
  };
  /** Steering at a place; none within one tick's ride of it. */
  const steerAt = (to: Vec): InputBody[] => {
    const dx = to.x - state.rider.pos.x;
    const dy = to.y - state.rider.pos.y;
    const d = Math.sqrt(dx * dx + dy * dy);
    // `+ 0`: no minus zero goes into an input (as the bed's riders have it).
    return d <= stride ? [{ type: 'steer', x: 0, y: 0 }] : [{ type: 'steer', x: Math.round((dx / d) * STEER_GRID) + 0, y: Math.round((dy / d) * STEER_GRID) + 0 }];
  };
  const inputs = (s: State): InputBody[] => {
    if (s.run.overlay !== null) return bed.inputs(s);
    if (ridge === undefined || line === undefined) return [];
    // In the tell: to a place beside the ridge's middle, half an EscapeGap off its line on his own side.
    if (ridge.phase === 'tell') return steerAt({ x: line.mid.x - line.uy * side(line) * FROM_DAMAGE, y: line.mid.y + line.ux * side(line) * FROM_DAMAGE });
    return steerAt(line.mid);
  };

  const cap = TWO * (ctx.ticks(m.tell) + solidTicks) * (TWO + TWO + TWO);
  for (let steps = 0; steps < cap && state.run.end === null && told.crossedAt < 0; steps++) {
    state.rider.hp = state.rider.maxHp;
    sim.step(inputs(state));
    const tick = state.clock.tick;
    if (ridge === undefined) {
      ridge = state.hazards.find((h) => h.own['hand'] === RIDGE && h.effect === 'solid' && h.phase === 'tell');
      if (ridge === undefined) continue;
      line = lineOf(ridge);
      told.endAt = ridge.endAt;
    }
    const l = line!;
    const wall = wallOf(ridge);
    if (ridge.phase === 'tell') {
      told.tellTicks += 1;
      if ((state.field.barriers ?? []).some((b) => b.until === ridge!.endAt)) told.tellBarriers += 1;
      if (tick === ridge.liveAt - 1) {
        told.inTell = ask(ridge, l, false);
        told.inTellBare = ask(ridge, l, true);
        if (told.inTellBare !== null) told.bareAcross = across(l, told.inTellBare.place) * side(l);
        told.bareAlone = ask(ridge, l, true, 'alone');
        if (told.bareAlone !== null) told.bareAloneAcross = across(l, told.bareAlone.place) * side(l);
        told.bareOpen = ask(ridge, l, true, 'open');
      }
    }
    if (wall !== undefined) {
      if (told.until < 0) {
        told.until = wall.until;
        footprint = wall.shape;
        told.raised = ask(ridge, l, false);
      }
      told.stoodTicks += 1;
      const gap = solidGap(wall.shape, state.rider.pos.x, state.rider.pos.y, BODY);
      told.leastGap = Math.min(told.leastGap, gap);
      if (gap <= stride) told.touchTicks += 1;
    }
    if (tick === ridge.endAt) {
      told.lowered = wall === undefined;
      told.ended = ask(ridge, l, false);
      if (told.ended !== null) told.endedAcross = across(l, told.ended.place) * side(l);
      told.endedAlone = ask(ridge, l, false, 'alone');
      if (told.endedAlone !== null) told.endedAloneAcross = across(l, told.endedAlone.place) * side(l);
      told.endedOpen = ask(ridge, l, false, 'open');
    }
    if (tick > ridge.endAt && footprint !== undefined && solidGap(footprint, state.rider.pos.x, state.rider.pos.y) < 0) told.crossedAt = tick;
  }
  return told;
}

/**
 * An asking that looks for a way through the door: with the ridge alone on the field there is one, on the far
 * side; as the field stands there is one on the far side too, or none where there is none with no door laid.
 */
function wayHeld(at: string, stands: WayOut | null | undefined, standsAcross: number, alone: WayOut | null | undefined, aloneAcross: number, open: WayOut | null | undefined): void {
  expect(alone, `${at}, the ridge alone`).not.toBe(null);
  expect(alone, `${at}, the ridge alone`).not.toBe(undefined);
  expect(aloneAcross, `${at}, the ridge alone`).toBeLessThanOrEqual(-FROM_DAMAGE + HAIR);
  expect(stands, at).not.toBe(undefined);
  expect(open, `${at}, no door laid`).not.toBe(undefined);
  if (stands === null) {
    // Not the door's and not the ridge's doing: with no door laid there is no way out either.
    expect(open, `${at}: none as the field stands, and with no door laid`).toBe(null);
    return;
  }
  expect(standsAcross, at).toBeLessThanOrEqual(-FROM_DAMAGE + HAIR);
}

describe('the ride with the Sand Ridges\' ridge laid as a solid to be and raised, in the real loop with every real module, at every start of the field\'s view', () => {
  // Each ride is ridden once, whichever test asks for it first.
  const rides = new Map<string, Told>();
  const rideOf = (seed: number, row: number): Told => {
    const key = `${row} ${seed}`;
    const had = rides.get(key);
    if (had !== undefined) return had;
    const t = ride(seed, row);
    rides.set(key, t);
    return t;
  };
  for (const row of ROWS) {
    for (const seed of BED_SEEDS) {
      it(`a start of ${row}, seed ${seed}: no solid in its tell, read by the way out as the solid it will be, a barrier that stops him, open ground at its end`, () => {
        const at = `a start of ${row}, seed ${seed}`;
        const t = rideOf(seed, row);
        // 1. The ridge told, and in its tell the field held no barrier of it.
        expect(t.tellTicks).toBeGreaterThan(0);
        expect(t.tellBarriers).toBe(0);
        // 2. On the tell's last tick: no way out through the door as the hazard stands; one with its word taken, on the far side.
        expect(t.inTell).toBe(null);
        wayHeld(`${at}, the tell's last tick, the word taken`, t.inTellBare, t.bareAcross, t.bareAlone, t.bareAloneAcross, t.bareOpen);
        // 3. Raised by the field until the hazard's end; the barrier is read in the hazard's place: no way out.
        expect(t.until).toBe(t.endAt);
        expect(t.raised).toBe(null);
        // 4. It stood for the solid's time; he was stopped at it, and came to touch it.
        expect(t.stoodTicks).toBe(t.until - (t.endAt - ridgeTicks()));
        expect(t.leastGap).toBeGreaterThanOrEqual(-HAIR);
        expect(t.touchTicks).toBeGreaterThan(0);
        // 5. At its end the barrier is gone, the door is a way out, and he rides across the footprint.
        expect(t.lowered).toBe(true);
        wayHeld(`${at}, the ridge's end`, t.ended, t.endedAcross, t.endedAlone, t.endedAloneAcross, t.endedOpen);
        expect(t.crossedAt).toBeGreaterThan(t.endAt);
        // No asking changed the state.
        expect(t.pure).toBe(true);
      });
    }
  }

  it('the bed of the rows: at every start of the list, on a seed of the bed, each of the two askings finds its way through the door as the field stands', () => {
    for (const row of ROWS) {
      const told = BED_SEEDS.map((seed) => rideOf(seed, row));
      expect(told.some((t) => t.inTellBare !== null && t.inTellBare !== undefined), `a start of ${row}: the tell's last tick, the word taken`).toBe(true);
      expect(told.some((t) => t.ended !== null && t.ended !== undefined), `a start of ${row}: the ridge's end`).toBe(true);
    }
  });
});

/** The solid's time in ticks, as the rule's card gives it. */
function ridgeTicks(): number {
  return Math.round(ridgeMeasures().solid * data.stepHz);
}

/** The hair a float sum may lie inside a solid's edge by: the machine's epsilon at the size of the level's ground. */
const HAIR = Number.EPSILON * data.number('EscapeGap') * data.stepHz;
