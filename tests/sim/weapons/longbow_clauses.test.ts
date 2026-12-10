// THE CLAUSES OF THE LONGBOW'S PLAN LINES, EACH HELD HERE BY A TEST OF ITS OWN. Tests alone: no line of the
// rules is changed. Found by changing longbow.ts a line at a time and running the tests that name the Longbow
// or ride every weapon: where a wrong line stayed green, the clause it breaks had no test, and has one here
// (the aim's reach at the release and in the hold, the view's margin, the spare arrows, the knight's place at
// the release, the range under Area, the radius, the flight on its own, the end of a flight and of a spent
// arrow, the shown radius, the nearer of two bodies on one tick, the prop, the Quiver's cap by the shot, the
// row's Chill stacks). The other clauses of the same lines stand beside them, so that the lines are whole in
// one file. The plan, game-plan/BALANCE-weapons.md:
//   l.127 (the timing table, the Longbow's row): "Draw 0.15 s, the arrow leaves at 0.15 s straight at the
//     target's position at release (no lead), and hits on contact." Follows the knight: "No, the arrow flies
//     on its own".
//   l.287: "One arrow at the nearest foe, pierce, Chill. Bow of the Long Winter shoots three arrows, one at
//     each of the three nearest."
//   l.289 to l.296 (the rows): damage, cooldown, arrows a shot, pierce, arrow speed, Chill stacks a hit, Freeze
//     outright, the extra damage on elites, giants, bosses and lords.
//   l.298: "`w_longbow_range_L` = 8.0 (L): an arrow flies this far, then ends."
//   l.299: "`w_longbow_arrow_radius_L` = 0.12 (L): arrow hit radius; Area scales it."
//   l.300: "`w_longbow_spare_rule` = nearest again (rule): with fewer foes than arrows, spare arrows go to the
//     nearest foe again."
//   l.302: "Most bodies alive: 1 arrow (3 evolved, 6 with Quiver +3)."
//   l.312: "Aim: Nearest within 7.0 L; holds when nothing is in reach. Stats: everything counts: Damage, Attack
//     speed, Area (arrow size only, not range), Projectile count (Quiver), Projectile speed and pierce
//     (Fletching), Critical hits; Duration does nothing. Big targets: full damage plus the evolved bonus."
//   l.68: "`aim_reach_nearest_L` = 7.0 (L): reach for Nearest ..., measured centre to centre."
//   l.71: "`aim_view_margin_L` = 1.0 (L): a foe is a target only while its centre is inside the view plus this
//     margin".
// game-plan/BALANCE-build.md l.35 ("period = max(cooldown_min_s, row_period / (1 + p_attack_speed + Hourglass))").
//
// AS BUILT, held as built and named where it is held (each a reading of longbow.ts, none of the plan's own
// words): the arrow leaves on the tick the draw is over and flies its first stretch on that same tick; it
// hits along its whole path of a tick; a prop in its path is given to the field and spends none of its hits.
//
// TWO RULINGS OF THE LEAD HELD HERE:
//   l.302 is the count with no gain of Attack speed (his mail of 7:36 AM MT, Dec 9, 2026): "THE ROWS HOLD AND
//     l.302 GIVES WAY ... no cap is built". Under Attack speed the arrows alive are as many as the rows give:
//     the test of it reckons the count from the row's speed, the range and the scaled cooldown, and says the
//     count in its name.
//   A target that has left the reach by the release (his mail of 8:56 AM MT, Dec 9, 2026, which turns his own
//     of 7:36 AM on l.312, "holds when nothing is in reach"): "where nothing is in reach at the release, no
//     arrow leaves and NO cooldown is spent; the bow stands ready as at a full cooldown and the shot starts anew
//     on the step a foe is in reach, the arrow a draw later".
//
// The beds stand on the view of 1 BY NAME (helper.ts, weaponFixture: BED_VIEW; most_build.ts, builtMost). The
// tests of the view's margin lay the view by hand, narrower than the aim's reach, and say so; no other test
// reads the view. Every loop is a count of ticks. No number of the game is typed: every time, length and count
// is read from the data or from the build the game made.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { stepSeconds, stubField } from '../../../src/sim/contract/index';
import type { Enemy, FieldModule, Vec } from '../../../src/sim/contract/index';
import { weapons } from '../../../src/sim/weapons/index';
import { checkRows, forward, rowSetting, run, still, weaponFixture } from './helper';
import type { CheckRow, WeaponFixture } from './helper';
import { builtMost } from './most_build';
import type { Most } from './most_build';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37). The
// tests run the weapons' own step on a bed, not the real loop. No number of the game.
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

const ID = 'longbow';
const rows = checkRows(ID);
const reach = settingNumber('aim_reach_nearest_L');
const range = settingNumber('w_longbow_range_L');

const TURN = 2 * Math.PI;
/** The test's own nudge either side of a limit, a share of the limit. No number of the game. */
const HAIR = 1 / 16;
/** The shots a ride is watched for. The test's own count. */
const WATCH = 4;
/** The decimal places two lengths or two ways are held equal to. The test's own. */
const DIGITS = 9;
/** Where the aimed foe stands along the way, a share of the reach. The test's own. */
const NEAR = 1 / 2;
/** Where a second body stands along the way, a share of the reach: past the aimed foe, inside the reach. The test's own. */
const MID = 3 / 4;
/** How far a body the test moves goes in a tick, a share of the arrow's own stretch of a tick. The test's own. */
const DRIFT = 1 / 2;

type Relic = 'relic_quiver' | 'relic_fletching' | 'relic_reliquary';
interface Build { name: string; most: Most[]; relics: Relic[] }
const NONE: Build = { name: 'no gain of the build', most: [], relics: [] };
const SPEED: Build = { name: 'the most Attack speed a build holds', most: ['speed'], relics: [] };
const AREA: Build = { name: 'the most Area a build holds', most: ['area'], relics: [] };
const QUIVER: Build = { name: 'the Quiver at its last rank', most: [], relics: ['relic_quiver'] };
const FLETCHING: Build = { name: 'Fletching at its last rank', most: [], relics: ['relic_fletching'] };
const RELIQUARY: Build = { name: 'the Reliquary at its last rank', most: [], relics: ['relic_reliquary'] };
const SPEED_QUIVER: Build = { name: 'the most Attack speed a build holds and the Quiver at its last rank', most: ['speed'], relics: ['relic_quiver'] };

interface Bed {
  fx: WeaponFixture;
  /** The way forward of the knight's weapons, and the way square to it. */
  way: Vec;
  side: Vec;
  /** The ticks from one shot's start to the next, as the plan scales the cooldown (BALANCE-build.md l.35). */
  gap: number;
  /** The ticks of the draw (the plan's rule of the attack's timings, BALANCE-weapons.md l.76). */
  draw: number;
  /** The arrow's stretch of one tick, in L: the row's speed times the build's flight speed. */
  step: number;
  /** The arrow's hit radius under the build's Area. */
  radius: number;
  /** The row's own arrows a shot, and all of a shot with the Quiver's. */
  own: number;
  arrows: number;
  /** The foes one arrow may hit: one, the row's pierce and Fletching's. */
  hits: number;
}

/** What the plan gives a build of a row: read from the data and the build the game made, never from the weapon. */
function laid(fx: WeaponFixture, r: CheckRow): Bed {
  const d = fx.state.build.derived;
  const period = Math.max(settingNumber('cooldown_min_s'), rowSetting('w_longbow_cooldown_s', r) / d.attackRateMult);
  const anim = settingNumber('w_longbow_anim_s');
  const way = forward(fx);
  const own = rowSetting('w_longbow_count', r);
  return {
    fx, way, side: { x: -way.y, y: way.x },
    gap: fx.ctx.ticks(period),
    draw: fx.ctx.ticks(settingNumber('w_longbow_windup_s') * (period < anim ? period / anim : 1)),
    step: rowSetting('w_longbow_speed_L_s', r) * d.flightSpeedMult * stepSeconds(),
    radius: settingNumber('w_longbow_arrow_radius_L') * d.areaMult,
    own, arrows: own + d.extraCount,
    hits: 1 + rowSetting('w_longbow_pierce', r) + d.extraPierce,
  };
}

/** The bed of a row under a build: the forge's ranks and the relics of most_build.ts, and the relics named here laid the same way. */
function bed(r: CheckRow, build: Build = NONE): Bed {
  const fx = builtMost(ID, r, ...build.most);
  if (build.relics.length > 0) {
    // As most_build.ts lays a relic: at the last rank (rank_cap), the build made again by the game's own rebuild.
    for (const item of build.relics) fx.state.build.relics.push({ item, rank: settingNumber('rank_cap'), form: 'base', since: fx.state.clock.tick, own: {} });
    weapons.rebuild(fx.state, fx.ctx);
    fx.state.build.derived.critChancePct = 0;
    fx.state.build.mutation = {};
  }
  return laid(fx, r);
}

/** A place `along` the way and `across` it from the knight, as an offset from him. */
const off = (b: Bed, along: number, across = 0): Vec => ({ x: b.way.x * along + b.side.x * across, y: b.way.y * along + b.side.y * across });

/** A still body `along` the way and `across` it from the knight. */
function foe(b: Bed, along: number, across = 0, form: Enemy['form'] = 'regular'): Enemy {
  const o = off(b, along, across);
  return still(b.fx, o.x, o.y, form);
}

interface Flight { id: number; x0: number; y0: number; x1: number; y1: number; r: number }

/** The arrows the weapon shows in flight on the tick just run. */
function flying(b: Bed): Flight[] {
  const out: Flight[] = [];
  for (const s of b.fx.state.shapes) {
    if (s.weapon === ID && s.flight === true && s.shape.kind === 'capsule') out.push({ id: s.id, x0: s.shape.x0, y0: s.shape.y0, x1: s.shape.x1, y1: s.shape.y1, r: s.shape.r });
  }
  return out;
}

const stretch = (a: Flight): number => Math.hypot(a.x1 - a.x0, a.y1 - a.y0);
/** The way an arrow flies on the tick it is shown, as an angle. */
const wayOf = (a: Flight): number => Math.atan2(a.y1 - a.y0, a.x1 - a.x0);
/** The way from the knight to a place, as an angle. */
const wayTo = (b: Bed, p: Vec): number => Math.atan2(p.y - b.fx.state.rider.pos.y, p.x - b.fx.state.rider.pos.x);
/** How far two ways are apart, as an angle brought to within half a turn of none. */
function turned(a: number, c: number): number {
  let x = (a - c) % TURN;
  if (x > TURN / 2) x -= TURN;
  if (x <= -TURN / 2) x += TURN;
  return Math.abs(x);
}

/** The ticks an arrow that meets nothing flies at the most: its range over its stretch of a tick, and one for the rounding. */
const flightTicks = (b: Bed): number => Math.ceil(range / b.step) + 1;

/** The ticks an arrow that meets nothing is in flight: its range over its stretch of a tick, a whole count of ticks. */
const aloftTicks = (b: Bed): number => Math.ceil(range / b.step);
/**
 * The shots whose arrows are in flight at once, AS THE ROWS GIVE IT: a shot leaves every scaled cooldown and its
 * arrows fly `aloftTicks`, so as many shots are aloft as cooldowns begin inside one flight.
 */
const shotsAloft = (b: Bed): number => Math.ceil(aloftTicks(b) / b.gap);

/** Runs the bed to the end of the tick the first shot's arrows leave on (a foe stands in reach from the first tick). */
function released(b: Bed): Flight[] {
  run(b.fx, b.draw + 1);
  return flying(b);
}

/** The hits a body took. */
const taken = (b: Bed, e: Enemy): number => b.fx.hits.filter((h) => h.enemyId === e.id).length;

describe('the premise of these tests: the data and the test\'s own counts agree', () => {
  for (const r of rows) {
    it(`${r.label}: the aimed foe and the second body stand apart, and an arrow outflies the aim's reach`, () => {
      const b = bed(r);
      expect(range).toBeGreaterThan(reach);
      expect(reach * (MID - NEAR)).toBeGreaterThan(b.step + b.radius);
      expect(b.draw).toBeGreaterThan(0);
      expect(b.gap).toBeGreaterThan(b.draw);
    });
  }
  it('under the most Attack speed the rows outrun l.302: on some row more shots than one are in flight at once, and with no gain on none', () => {
    expect(rows.some((r) => shotsAloft(bed(r, SPEED)) > 1)).toBe(true);
    for (const r of rows) expect(shotsAloft(bed(r)), r.label).toBe(1);
  });
  it('the most Attack speed, the most Area, the Quiver, Fletching and the Reliquary each give a build more than none', () => {
    const r = rows[0]!;
    const none = bed(r).fx.state.build.derived;
    expect(bed(r, SPEED).fx.state.build.derived.attackRateMult).toBeGreaterThan(none.attackRateMult);
    // The most Area sets the scaled radius clear of the row's own by more than the two hairs the tests stand off it.
    expect(bed(r, AREA).fx.state.build.derived.areaMult * (1 - HAIR)).toBeGreaterThan(none.areaMult * (1 + HAIR));
    expect(bed(r, QUIVER).fx.state.build.derived.extraCount).toBeGreaterThan(none.extraCount);
    expect(bed(r, FLETCHING).fx.state.build.derived.flightSpeedMult).toBeGreaterThan(none.flightSpeedMult);
    expect(bed(r, FLETCHING).fx.state.build.derived.extraPierce).toBeGreaterThan(none.extraPierce);
    expect(bed(r, RELIQUARY).fx.state.build.derived.durationMult).toBeGreaterThan(none.durationMult);
  });
});

for (const r of rows) {
  describe(`the Longbow's draw and its arrow's flight, ${r.label} (BALANCE-weapons.md l.127)`, () => {
    for (const build of [NONE, SPEED]) {
      it(`with ${build.name}: no arrow flies while the bow is drawn, and on the tick the draw is over the row's arrows leave from the knight's place`, () => {
        const b = bed(r, build);
        foe(b, reach * NEAR);
        for (let n = 0; n < b.draw; n++) {
          run(b.fx, 1);
          expect(flying(b), `tick ${n}`).toEqual([]);
        }
        run(b.fx, 1);
        const out = flying(b);
        expect(out.length).toBe(b.arrows);
        const at = b.fx.state.rider.pos;
        for (const a of out) {
          expect(a.x0).toBeCloseTo(at.x, DIGITS);
          expect(a.y0).toBeCloseTo(at.y, DIGITS);
        }
      });
    }

    it('the arrow leaves straight at the place its target stands at the release: not where it stood when the draw began, and not ahead of it (no lead)', () => {
      const b = bed(r);
      const target = foe(b, reach * NEAR);
      const began = { ...target.pos };
      // The target goes across the way through the whole draw; the test moves it before each tick is run.
      for (let n = 0; n <= b.draw; n++) {
        target.prev = { ...target.pos };
        target.pos = { x: target.pos.x + b.side.x * b.step * DRIFT, y: target.pos.y + b.side.y * b.step * DRIFT };
        run(b.fx, 1);
      }
      const out = flying(b);
      expect(out.length).toBe(b.arrows);
      // The premise: the place at the release, the place a tick before and the place the draw began at are three ways apart.
      expect(turned(wayTo(b, target.pos), wayTo(b, began))).toBeGreaterThan(turned(wayTo(b, target.pos), wayTo(b, target.prev)));
      expect(turned(wayTo(b, target.pos), wayTo(b, target.prev))).toBeGreaterThan(0);
      for (const a of out) expect(turned(wayOf(a), wayTo(b, target.pos))).toBeCloseTo(0, DIGITS);
    });

    it('the arrow leaves from where the knight is at the release, straight at the target from there: not from, and not aimed from, where he was a tick before', () => {
      const b = bed(r);
      const target = foe(b, reach * NEAR);
      const rider = b.fx.state.rider;
      // The knight rides across the way through the whole draw; the test moves him before each tick is run.
      for (let n = 0; n <= b.draw; n++) {
        rider.prev = { ...rider.pos };
        rider.pos = { x: rider.pos.x + b.side.x * b.step * DRIFT, y: rider.pos.y + b.side.y * b.step * DRIFT };
        run(b.fx, 1);
      }
      const out = flying(b);
      expect(out.length).toBe(b.arrows);
      // The premise: the target lies two ways apart from his place at the release and from his place a tick before.
      const before = Math.atan2(target.pos.y - rider.prev.y, target.pos.x - rider.prev.x);
      expect(turned(wayTo(b, target.pos), before)).toBeGreaterThan(0);
      for (const a of out) {
        expect(a.x0).toBeCloseTo(rider.pos.x, DIGITS);
        expect(a.y0).toBeCloseTo(rider.pos.y, DIGITS);
        expect(turned(wayOf(a), wayTo(b, target.pos))).toBeCloseTo(0, DIGITS);
      }
    });

    it('the arrow flies on its own: when the knight rides off and the target moves, it keeps its way and its speed, each tick from where the last ended', () => {
      const b = bed(r);
      const target = foe(b, reach * NEAR);
      const first = released(b)[0]!;
      const way = wayOf(first);
      let last = first;
      let seen = 1;
      const rider = b.fx.state.rider;
      const ticks = flightTicks(b);
      for (let n = 0; n < ticks; n++) {
        // The knight rides across the way, the target the other way across it; the test moves both before the tick.
        rider.prev = { ...rider.pos };
        rider.pos = { x: rider.pos.x + b.side.x * b.step * DRIFT, y: rider.pos.y + b.side.y * b.step * DRIFT };
        target.prev = { ...target.pos };
        target.pos = { x: target.pos.x - b.side.x * b.step * DRIFT, y: target.pos.y - b.side.y * b.step * DRIFT };
        run(b.fx, 1);
        const now = flying(b).find((a) => a.id === first.id);
        if (!now) break;
        seen += 1;
        expect(now.x0, `tick ${n}`).toBeCloseTo(last.x1, DIGITS);
        expect(now.y0, `tick ${n}`).toBeCloseTo(last.y1, DIGITS);
        // The last stretch of a flight may be short, and too short to say a way.
        if (stretch(now) > b.step * HAIR) expect(turned(wayOf(now), way), `tick ${n}`).toBeCloseTo(0, DIGITS);
        expect(stretch(now), `tick ${n}`).toBeLessThanOrEqual(b.step * (1 + HAIR * HAIR));
        last = now;
      }
      // It flew its range out, meeting nothing: the target had left its way.
      expect(seen).toBeGreaterThanOrEqual(Math.ceil(range / b.step));
      expect(b.fx.hits.filter((h) => h.tick < b.draw + b.gap && h.enemyId === target.id).length).toBe(0);
    });

    for (const build of [NONE, SPEED, AREA, FLETCHING]) {
      it(`with ${build.name}: the arrow flies the row's speed times the build's flight speed, a tick (Attack speed and Area do not change it); and a foe in its way is hit on the tick its path first reaches it (on contact)`, () => {
        const b = bed(r, build);
        // The foe stands where the arrow's path reaches it in the middle of a tick's stretch: `m` whole stretches, the arrow's radius and half a stretch from the knight.
        const m = Math.floor((reach * NEAR - b.radius) / b.step);
        const target = foe(b, b.radius + b.step * (m + DRIFT));
        const out = released(b);
        for (const a of out) expect(stretch(a)).toBeCloseTo(b.step, DIGITS);
        run(b.fx, m + 1);
        const hits = b.fx.hits.filter((h) => h.enemyId === target.id);
        expect(hits.length).toBeGreaterThan(0);
        expect(hits[0]!.tick).toBe(b.draw + m);
      });
    }
  });

  describe(`the Longbow's aim, ${r.label} (BALANCE-weapons.md l.68, l.71, l.287, l.300, l.312)`, () => {
    it('a foe a hair inside the reach is shot at; with a foe a hair past it the bow holds', () => {
      const inside = bed(r);
      foe(inside, reach * (1 - HAIR));
      expect(released(inside).length).toBe(inside.arrows);

      const past = bed(r);
      foe(past, reach * (1 + HAIR));
      const ticks = WATCH * past.gap;
      for (let n = 0; n < ticks; n++) {
        run(past.fx, 1);
        expect(flying(past), `tick ${n}`).toEqual([]);
      }
      expect(past.fx.hits.length).toBe(0);
    });

    it('it holds when nothing is in reach, the cooldown full: the shot starts on the tick a foe comes into reach, however long the wait, and the arrow leaves a draw later', () => {
      const b = bed(r);
      // A wait of one cooldown and a half: no start of a cooldown that ran on unheld falls on its end.
      const wait = b.gap + Math.floor(b.gap * DRIFT);
      run(b.fx, wait);
      expect(flying(b)).toEqual([]);
      foe(b, reach * NEAR);
      for (let n = 0; n < b.draw; n++) {
        run(b.fx, 1);
        expect(flying(b), `tick ${n} of the draw`).toEqual([]);
      }
      run(b.fx, 1);
      expect(flying(b).length).toBe(b.arrows);
    });

    it('a foe a hair past the reach starts no shot and spends no cooldown: when it steps into reach after a wait, the shot starts on that tick and the arrow leaves a draw later', () => {
      const b = bed(r);
      const target = foe(b, reach * (1 + HAIR));
      const wait = b.gap + Math.floor(b.gap * DRIFT);
      run(b.fx, wait);
      expect(flying(b)).toEqual([]);
      // The test moves it into reach before the next tick is run.
      const o = off(b, reach * NEAR);
      target.prev = { ...target.pos };
      target.pos = { x: b.fx.state.rider.pos.x + o.x, y: b.fx.state.rider.pos.y + o.y };
      for (let n = 0; n < b.draw; n++) {
        run(b.fx, 1);
        expect(flying(b), `tick ${n} of the draw`).toEqual([]);
      }
      run(b.fx, 1);
      expect(flying(b).length).toBe(b.arrows);
    });

    /** A shot begins with a foe in reach, and the test holds the foe a hair past the reach through the draw and the tick of the release: no arrow leaves. Gives the foe and its place in reach. */
    const lostShot = (b: Bed): { target: Enemy; home: Vec } => {
      // The premise: the draw is over more than a tick before the next shot would begin.
      expect(b.gap).toBeGreaterThan(b.draw + 1);
      const target = foe(b, reach * (1 - HAIR));
      const home = { ...target.pos };
      const o = off(b, reach * (1 + HAIR));
      // The shot begins on the first tick, the foe in reach.
      run(b.fx, 1);
      target.prev = { ...target.pos };
      target.pos = { x: b.fx.state.rider.pos.x + o.x, y: b.fx.state.rider.pos.y + o.y };
      for (let n = 1; n <= b.draw; n++) {
        run(b.fx, 1);
        expect(flying(b), `tick ${n}`).toEqual([]);
      }
      return { target, home };
    };
    /** The test brings the foe back to its place in reach before the next tick is run. */
    const back = (at: { target: Enemy; home: Vec }): void => {
      at.target.prev = { ...at.target.pos };
      at.target.pos = { ...at.home };
    };

    it('a target that has left the reach by the release (l.312, the lead\'s ruling of 8:56 AM MT Dec 9, 2026): no arrow leaves and no cooldown is spent: the foe is back in reach on the next tick, the shot starts anew on that tick and the arrow leaves a draw later', () => {
      const b = bed(r);
      const at = lostShot(b);
      // Back in reach from the tick after the release: the shot starts anew on it.
      back(at);
      for (let n = 0; n < b.draw; n++) {
        run(b.fx, 1);
        expect(flying(b), `tick ${n} of the new draw`).toEqual([]);
      }
      run(b.fx, 1);
      expect(flying(b).length).toBe(b.arrows);
    });

    it('after a shot lost at the release the bow stands ready as at a full cooldown, however long the wait: the foe comes back after a cooldown and a half, the shot starts on that tick and the arrow leaves a draw later', () => {
      const b = bed(r);
      const at = lostShot(b);
      const wait = b.gap + Math.floor(b.gap * DRIFT);
      for (let n = 0; n < wait; n++) {
        run(b.fx, 1);
        expect(flying(b), `tick ${n} of the wait`).toEqual([]);
      }
      back(at);
      for (let n = 0; n < b.draw; n++) {
        run(b.fx, 1);
        expect(flying(b), `tick ${n} of the new draw`).toEqual([]);
      }
      run(b.fx, 1);
      expect(flying(b).length).toBe(b.arrows);
    });

    it('the shot that starts anew after a lost one spends its cooldown from its own start: with the foe in reach from then on, the next arrows leave one scaled cooldown after the first ones, and none between', () => {
      const b = bed(r);
      // The premise: an arrow at this foe is spent before the next shot's arrows leave, so that the arrows seen on a tick are one shot's.
      expect(flightTicks(b)).toBeLessThan(b.gap);
      const at = lostShot(b);
      back(at);
      const left: number[] = [];
      let before: number[] = [];
      for (let n = 0; n <= b.gap + b.draw; n++) {
        run(b.fx, 1);
        const now = flying(b).map((a) => a.id);
        if (now.some((id) => !before.includes(id))) left.push(n);
        before = now;
      }
      expect(left).toEqual([b.draw, b.gap + b.draw]);
    });

    it(`the row's arrows (${rowSetting('w_longbow_count', r)}) go one at each of the nearest foes, and the foes further off get none`, () => {
      const b = bed(r);
      // Two foes more than the row has arrows, each further off than the last and each a different way from the knight.
      const all: Enemy[] = [];
      const n = b.own + 2;
      for (let i = 0; i < n; i++) {
        const far = (reach * (i + 1)) / (n + 1);
        const angle = (i * TURN) / (n + 1);
        all.push(foe(b, Math.cos(angle) * far, Math.sin(angle) * far));
      }
      const out = released(b).map(wayOf).sort((p, q) => p - q);
      const due = all.slice(0, b.own).map((e) => wayTo(b, e.pos)).sort((p, q) => p - q);
      expect(out.length).toBe(due.length);
      for (let i = 0; i < due.length; i++) expect(turned(out[i]!, due[i]!), `arrow ${i}`).toBeCloseTo(0, DIGITS);
    });

    for (const build of [NONE, QUIVER]) {
      if (rowSetting('w_longbow_count', r) + bed(r, build).fx.state.build.derived.extraCount < 2) continue;
      it(`with ${build.name}, fewer foes than arrows: the spare arrows go to the nearest foe again (l.300): of two foes the second nearest draws one arrow, the nearest all the others`, () => {
        const b = bed(r, build);
        const nearest = foe(b, reach * NEAR * NEAR);
        const second = foe(b, 0, reach * NEAR);
        const out = released(b);
        expect(out.length).toBe(b.arrows);
        expect(out.filter((a) => turned(wayOf(a), wayTo(b, second.pos)) < HAIR).length).toBe(1);
        expect(out.filter((a) => turned(wayOf(a), wayTo(b, nearest.pos)) < HAIR).length).toBe(b.arrows - 1);
      });

      it(`with ${build.name}: a foe past the reach is no target of a spare arrow: with one foe in reach and two a hair past it, every arrow leaves at the one`, () => {
        const b = bed(r, build);
        const one = foe(b, reach * NEAR);
        foe(b, 0, reach * (1 + HAIR));
        foe(b, 0, -reach * (1 + HAIR));
        const out = released(b);
        expect(out.length).toBe(b.arrows);
        for (const a of out) expect(turned(wayOf(a), wayTo(b, one.pos))).toBeCloseTo(0, DIGITS);
      });
    }

    // THESE TWO TESTS ARE ABOUT THE VIEW and lay it by hand: a view as wide and as high as the aim's reach, so
    // that a foe can stand in reach and outside the view and its margin. They stand on no start value of the data.
    it('a foe in reach whose centre is outside the view and its margin is no target (l.71): with it alone the bow holds', () => {
      const b = bed(r);
      b.fx.state.view.w = reach;
      b.fx.state.view.h = reach;
      const out = reach * NEAR + settingNumber('aim_view_margin_L') * (1 + HAIR);
      // The premise: outside the view and its margin, and inside the reach.
      expect(out).toBeLessThan(reach);
      foe(b, 0, out);
      const ticks = WATCH * b.gap;
      for (let n = 0; n < ticks; n++) {
        run(b.fx, 1);
        expect(flying(b), `tick ${n}`).toEqual([]);
      }
    });

    it('a foe in reach outside the view and its margin starts no shot and spends no cooldown (l.71): when it comes into view after a wait, the shot starts on that tick and the arrow leaves a draw later', () => {
      const b = bed(r);
      b.fx.state.view.w = reach;
      b.fx.state.view.h = reach;
      const out = reach * NEAR + settingNumber('aim_view_margin_L') * (1 + HAIR);
      expect(out).toBeLessThan(reach);
      const target = foe(b, 0, out);
      const wait = b.gap + Math.floor(b.gap * DRIFT);
      run(b.fx, wait);
      expect(flying(b)).toEqual([]);
      // The test moves it into the view before the next tick is run.
      const o = off(b, 0, reach * NEAR * NEAR);
      target.prev = { ...target.pos };
      target.pos = { x: b.fx.state.rider.pos.x + o.x, y: b.fx.state.rider.pos.y + o.y };
      for (let n = 0; n < b.draw; n++) {
        run(b.fx, 1);
        expect(flying(b), `tick ${n} of the draw`).toEqual([]);
      }
      run(b.fx, 1);
      expect(flying(b).length).toBe(b.arrows);
    });

    it('a foe in reach outside the view and its margin draws no arrow (l.71): with a foe in view further off, every arrow leaves at the one in view', () => {
      const b = bed(r, QUIVER);
      b.fx.state.view.w = reach;
      b.fx.state.view.h = reach;
      const out = reach * NEAR + settingNumber('aim_view_margin_L') * (1 + HAIR);
      const inView = reach * NEAR + settingNumber('aim_view_margin_L') * (1 - HAIR);
      expect(out).toBeLessThan(reach);
      foe(b, 0, out);
      // The foe in view: a hair inside the margin along the way, a little off it so that it is a way of its own.
      const seen = foe(b, inView, -out * HAIR);
      const flown = released(b);
      expect(flown.length).toBe(b.arrows);
      for (const a of flown) expect(turned(wayOf(a), wayTo(b, seen.pos))).toBeCloseTo(0, DIGITS);
    });
  });

  describe(`the Longbow's arrow: its range and its size, ${r.label} (BALANCE-weapons.md l.298, l.299, l.312)`, () => {
    for (const build of [NONE, AREA, RELIQUARY, FLETCHING]) {
      it(`with ${build.name}: an arrow flies \`w_longbow_range_L\` from where it left, then ends (Area scales the arrow's size, not its range; Duration does nothing)`, () => {
        const b = bed(r, build);
        foe(b, reach * NEAR);
        const first = released(b)[0]!;
        const from = { x: first.x0, y: first.y0 };
        let last = first;
        let flown = stretch(first);
        let ended = -1;
        const ticks = flightTicks(b) + WATCH;
        for (let n = 0; n < ticks; n++) {
          run(b.fx, 1);
          const now = flying(b).find((a) => a.id === first.id);
          if (!now) {
            if (ended < 0) ended = n;
            continue;
          }
          // Once ended it is never shown again.
          expect(ended, `tick ${n}`).toBe(-1);
          flown += stretch(now);
          last = now;
        }
        expect(ended).toBeGreaterThanOrEqual(0);
        expect(flown).toBeCloseTo(range, DIGITS);
        expect(Math.hypot(last.x1 - from.x, last.y1 - from.y)).toBeCloseTo(range, DIGITS);
      });
    }

    for (const build of [NONE, AREA]) {
      it(`with ${build.name}: the arrow reaches its range and its own radius past it, no further: a body a hair inside that is hit, a body a hair past it is not`, () => {
        for (const [nudge, due] of [[1 - HAIR, 1], [1 + HAIR, 0]] as const) {
          const b = bed(r, build);
          foe(b, reach * NEAR);
          const far = foe(b, range + b.radius * nudge);
          run(b.fx, b.draw + flightTicks(b));
          expect(taken(b, far), `at ${nudge} of the radius past the range`).toBe(due * b.arrows);
        }
      });

      it(`with ${build.name}: the arrow's hit radius is \`w_longbow_arrow_radius_L\` times the build's Area (l.299): a body a hair inside it beside the arrow's way is hit, a body a hair outside it is not`, () => {
        for (const [nudge, due] of [[1 - HAIR, 1], [1 + HAIR, 0]] as const) {
          const b = bed(r, build);
          foe(b, reach * NEAR);
          // Beside the way, past the aim's reach: no arrow is aimed at it.
          const beside = foe(b, (reach + range) / 2, b.radius * nudge);
          run(b.fx, b.draw + flightTicks(b));
          expect(taken(b, beside), `at ${nudge} of the radius beside the way`).toBe(due * b.arrows);
        }
      });

      it(`with ${build.name}: the shown arrow is the arrow that hits: its radius is the hit radius, on every tick of its flight`, () => {
        const b = bed(r, build);
        foe(b, reach * NEAR);
        run(b.fx, b.draw);
        const ticks = flightTicks(b);
        let seen = 0;
        for (let n = 0; n < ticks; n++) {
          run(b.fx, 1);
          for (const a of flying(b)) {
            expect(a.r, `tick ${n}`).toBeCloseTo(b.radius, DIGITS);
            seen += 1;
          }
        }
        expect(seen).toBeGreaterThan(0);
      });
    }
  });

  describe(`the Longbow's pierce, ${r.label} (BALANCE-weapons.md l.289 to l.296, l.312)`, () => {
    for (const build of [NONE, FLETCHING]) {
      it(`with ${build.name}: an arrow hits one foe, as many more as the row's pierce and Fletching's, and then ends: of a line of one foe more, the last is not hit`, () => {
        const b = bed(r, build);
        const line: Enemy[] = [];
        for (let i = 0; i <= b.hits; i++) line.push(foe(b, (reach * (i + 1)) / (b.hits + 2)));
        run(b.fx, b.draw + flightTicks(b));
        const first = b.fx.hits.filter((h) => h.tick < b.draw + b.gap);
        for (let i = 0; i < b.hits; i++) expect(first.filter((h) => h.enemyId === line[i]!.id).length, `foe ${i}`).toBe(b.arrows);
        expect(first.filter((h) => h.enemyId === line[b.hits]!.id).length).toBe(0);
      });
    }

    it('an arrow that has spent its hits has ended: it is shown on the tick of its last hit and on no tick after, though its range is not flown', () => {
      const b = bed(r);
      const line: Enemy[] = [];
      for (let i = 0; i < b.hits; i++) line.push(foe(b, (reach * (i + 1)) / (b.hits + 1)));
      // The premise: the last of the line stands more than two stretches of a tick short of the range.
      expect((reach * b.hits) / (b.hits + 1) + 2 * b.step).toBeLessThan(range);
      run(b.fx, b.draw);
      const ticks = flightTicks(b);
      let spent = -1;
      for (let n = 0; n < ticks && spent < 0; n++) {
        run(b.fx, 1);
        if (b.fx.hits.length === b.hits * b.arrows) spent = n;
      }
      expect(spent).toBeGreaterThanOrEqual(0);
      expect(flying(b).length).toBe(b.arrows);
      // The premise: the next shot has not left by the tick after.
      expect(spent + 1).toBeLessThan(b.gap);
      run(b.fx, 1);
      expect(flying(b)).toEqual([]);
    });

    it('of two foes its path reaches on one tick with one hit left, the nearer is hit and the further is not (it hits on contact, l.127)', () => {
      const b = bed(r);
      // The two stand inside one tick's stretch of the arrow, `m` whole stretches out; the further is laid first, so that it is the older body.
      const m = Math.floor((reach * MID) / b.step);
      const further = foe(b, m * b.step + b.radius + b.step * DRIFT);
      const nearer = foe(b, m * b.step + b.radius + b.step * DRIFT * DRIFT);
      // Before them, a line of foes that leaves the arrow one hit.
      for (let i = 1; i < b.hits; i++) foe(b, (reach * NEAR * i) / b.hits);
      run(b.fx, b.draw + flightTicks(b));
      const first = b.fx.hits.filter((h) => h.tick < b.draw + b.gap);
      expect(first.filter((h) => h.enemyId === nearer.id).length).toBe(b.arrows);
      expect(first.filter((h) => h.enemyId === further.id).length).toBe(0);
    });

    for (const size of ['enemy_boss_hurt_radius_L', 'enemy_lord_hurt_radius_L'] as const) for (const build of [NONE, QUIVER]) {
      it(`with ${build.name}, a big body the arrow is inside for more than a tick is hit once by it: a body of \`${size}\` takes one hit an arrow of the row a shot${build === QUIVER ? ', and of the Quiver\'s arrows as many hits as `quiver_extra_same_target_cap`, though they stay inside it' : ''}`, () => {
        const b = bed(r, build);
        const big = foe(b, reach * NEAR, 0, 'boss');
        big.hurtRadius = settingNumber(size);
        // The premise: the arrow is inside the body for more than one tick, and through it before the next shot leaves.
        expect(settingNumber(size)).toBeGreaterThan(b.step);
        expect((reach * NEAR + settingNumber(size) + b.radius) / b.step).toBeLessThan(b.gap);
        run(b.fx, b.draw + b.gap);
        const quivers = b.arrows > b.own ? settingNumber('quiver_extra_same_target_cap') : 0;
        expect(b.fx.hits.filter((h) => h.tick < b.draw + b.gap && h.enemyId === big.id).length).toBe(b.own + quivers);
      });
    }
  });

  describe(`the Longbow's Chill, Freeze and big-target bonus, ${r.label} (BALANCE-weapons.md l.289 to l.296, l.312)`, () => {
    /** Runs to the end of the tick the first hit lands on; the bound is a draw and a flight. */
    function firstHit(b: Bed): void {
      const ticks = b.draw + flightTicks(b);
      for (let n = 0; n < ticks && b.fx.hits.length === 0; n++) run(b.fx, 1);
      expect(b.fx.hits.length).toBeGreaterThan(0);
    }

    it(`a hit lays the row's Chill stacks (${rowSetting('w_longbow_chill_stacks', r)}): after the first arrow's hit the foe holds that many, none where the row gives none`, () => {
      const b = bed(r);
      const target = foe(b, reach * NEAR);
      firstHit(b);
      const stacks = (target.status['chill'] as unknown[] | undefined) ?? [];
      // Every arrow of the shot reaches the one foe on the same tick.
      expect(stacks.length).toBe(rowSetting('w_longbow_chill_stacks', r) * b.fx.hits.length);
    });

    if (r.form !== 'evolved') {
      it('a row that does not Freeze outright stops no foe: the first hit leaves the foe as free to move as it was', () => {
        const b = bed(r);
        const target = foe(b, reach * NEAR);
        const before = target.stunUntil;
        firstHit(b);
        expect(target.stunUntil).toBe(before);
      });
    }

    for (const form of ['regular', 'elite', 'namedElite', 'giant', 'boss'] as const) {
      const big = form !== 'regular';
      it(`a hit on a body of the form \`${form}\` is the row's full damage${big ? ', and the row\'s bonus on big targets where it has one' : ', with no bonus'}`, () => {
        const b = bed(r);
        foe(b, reach * NEAR, 0, form);
        firstHit(b);
        const bonus = big && r.form === 'evolved' ? 1 + settingNumber('w_longbow_big_bonus_evolved') : 1;
        for (const h of b.fx.hits) expect(h.amount).toBeCloseTo(rowSetting('w_longbow_damage', r) * bonus, DIGITS);
      });
    }
  });

  describe(`the Longbow under the build's stats, ${r.label} (BALANCE-weapons.md l.302, l.312; BALANCE-build.md l.35)`, () => {
    for (const build of [NONE, SPEED]) {
      it(`with ${build.name}: the shots leave one scaled cooldown apart, ${WATCH} of them`, () => {
        const b = bed(r, build);
        foe(b, reach * NEAR);
        const left: number[] = [];
        const known = new Set<number>();
        const ticks = b.draw + WATCH * b.gap;
        for (let n = 0; n < ticks; n++) {
          run(b.fx, 1);
          const fresh = flying(b).filter((a) => !known.has(a.id));
          if (fresh.length > 0) left.push(n);
          for (const a of fresh) known.add(a.id);
        }
        const due: number[] = [];
        for (let i = 0; i < WATCH; i++) due.push(b.draw + i * b.gap);
        expect(left).toEqual(due);
        expect(known.size).toBe(WATCH * b.arrows);
      });
    }

    it('with no gain of the build, no more arrows are alive at once than the row shoots (l.302), and that many are', () => {
      const b = bed(r);
      foe(b, reach * NEAR);
      let most = 0;
      const ticks = b.draw + WATCH * b.gap;
      for (let n = 0; n < ticks; n++) {
        run(b.fx, 1);
        most = Math.max(most, flying(b).length);
      }
      expect(most).toBe(b.own);
    });

    for (const build of [SPEED, SPEED_QUIVER]) {
      const at = bed(r, build);
      it(`with ${build.name}, the arrows alive at once are as many as the rows give (the lead's ruling on l.302: the rows hold, no cap is built): ${at.arrows * shotsAloft(at)}, ${at.arrows} a shot and ${shotsAloft(at)} shot(s) in flight (a shot every ${at.gap} ticks, an arrow's range ${aloftTicks(at)} ticks)`, () => {
        const b = bed(r, build);
        foe(b, reach * NEAR);
        let most = 0;
        // Watched from the first shot until one shot more than fly at once has left and flown out.
        const ticks = b.draw + (WATCH + shotsAloft(b)) * b.gap + aloftTicks(b);
        for (let n = 0; n < ticks; n++) {
          run(b.fx, 1);
          most = Math.max(most, flying(b).length);
        }
        expect(most).toBe(b.arrows * shotsAloft(b));
      });
    }

    it('with the Quiver at its last rank a shot is the row\'s arrows and the Quiver\'s: on one foe the row\'s own deal the full hit, and of the Quiver\'s as many as `quiver_extra_same_target_cap` deal the Quiver\'s share', () => {
      const b = bed(r, QUIVER);
      const target = foe(b, reach * NEAR);
      expect(released(b).length).toBe(b.own + b.fx.state.build.derived.extraCount);
      run(b.fx, b.gap - 1);
      const full = rowSetting('w_longbow_damage', r);
      const share = b.fx.state.build.derived.more['quiverHitShare']!;
      // The premise: the Quiver's hit is not the full hit.
      expect(share).toBeLessThan(1);
      const first = b.fx.hits.filter((h) => h.tick < b.draw + b.gap && h.enemyId === target.id).map((h) => h.amount).sort((p, q) => q - p);
      const cap = settingNumber('quiver_extra_same_target_cap');
      expect(first.length).toBe(b.own + cap);
      for (let i = 0; i < b.own; i++) expect(first[i]!, `the row's arrow ${i}`).toBeCloseTo(full, DIGITS);
      for (let i = b.own; i < first.length; i++) expect(first[i]!, `the Quiver's hit ${i - b.own}`).toBeCloseTo(full * share, DIGITS);
    });

    it('the Quiver\'s cap is a shot\'s: the next shot\'s Quiver arrows hit the same foe again', () => {
      const b = bed(r, QUIVER);
      const target = foe(b, reach * NEAR);
      run(b.fx, b.draw + 2 * b.gap);
      const cap = settingNumber('quiver_extra_same_target_cap');
      for (const shot of [0, 1]) {
        const hits = b.fx.hits.filter((h) => h.enemyId === target.id && h.tick >= b.draw + shot * b.gap && h.tick < b.draw + (shot + 1) * b.gap);
        expect(hits.length, `shot ${shot}`).toBe(b.own + cap);
      }
    });

    it('Duration does nothing: with the Reliquary at its last rank every hit and every mark of the watched shots is the same as with none', () => {
      const plain = bed(r);
      const kept = bed(r, RELIQUARY);
      const marks: unknown[] = [];
      for (const b of [plain, kept]) {
        const line: Enemy[] = [];
        for (let i = 0; i < b.hits; i++) line.push(foe(b, (reach * (i + 1)) / (b.hits + 1)));
        run(b.fx, b.draw + WATCH * b.gap);
        marks.push(line.map((e) => ({ status: e.status, stunUntil: e.stunUntil, slowMult: e.slowMult })));
      }
      expect(kept.fx.hits.length).toBeGreaterThan(0);
      expect(kept.fx.hits).toEqual(plain.fx.hits);
      expect(marks[1]).toEqual(marks[0]);
    });
  });

  describe(`the Longbow's arrow and a prop, ${r.label} (as built: longbow.ts, strikeProps)`, () => {
    it('a breakable prop in the arrow\'s path is given to the field, one a hair past its reach is not, and the prop spends none of the arrow\'s hits', () => {
      const given: number[] = [];
      const field: FieldModule = {
        ...stubField,
        hitProp(_state, _ctx, id) {
          given.push(id);
          return true;
        },
      };
      const b = laid(weaponFixture(ID, r.rank, r.form, { modules: { field } }), r);
      const prop = (along: number, across: number): number => {
        const id = b.fx.state.nextId.prop++;
        const o = off(b, along, across);
        const at = b.fx.state.rider.pos;
        b.fx.state.field.props.push({ id, pos: { x: at.x + o.x, y: at.y + o.y }, kind: 'standard', hp: 1, radius: 0 });
        return id;
      };
      const inside = prop(reach * NEAR * NEAR, b.radius * (1 - HAIR));
      const past = prop(reach * NEAR * NEAR, b.radius * (1 + HAIR));
      const line: Enemy[] = [];
      for (let i = 0; i < b.hits; i++) line.push(foe(b, reach * NEAR + (reach * NEAR * i) / b.hits));
      run(b.fx, b.draw + flightTicks(b));
      expect(given).toContain(inside);
      expect(given).not.toContain(past);
      const first = b.fx.hits.filter((h) => h.tick < b.draw + b.gap);
      for (let i = 0; i < b.hits; i++) expect(first.filter((h) => h.enemyId === line[i]!.id).length, `foe ${i}`).toBe(b.arrows);
    });
  });
}
