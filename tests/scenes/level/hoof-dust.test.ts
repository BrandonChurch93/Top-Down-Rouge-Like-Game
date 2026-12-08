// THE BADGER'S HOOF DUST IN THE SCENE'S LIST (the lead's row of Dec 7, 2026, 12:39 PM MT, on the effects'
// painter's word of 12:30 PM MT; game-plan/boss-cards/LA1-borderland-keep.md l.93: "Through each throw's tell
// ... a small ring of hoof-dust puffs under the horse with every stride. When the horse stops, the puffs
// stop"): "a ring of the look hoofDust for each stride of the gallop that falls while a tell of the Keg Lob is
// on and the knight is not still; the stride by the exported pair of the effects painter, strideFallsOn(tick)
// and strideTicks() of src/world/effects/hoof.ts ..., no formula copied; the still knight read through the
// reader of the boss builder, holdStillOwn(fight), never the bag by its key ...; x, y his ground place on that
// step, never moved; size his radius; facing that of his item; stateSince the step of the stride; listed under
// the danger marks and the bodies, over the floor, as shuffleDust; NONE born from the step he stands. Its test
// red first, with the still knight in it."
// RED before the row: no item for a stride.
//
// THE BED is the boss roles' own fixture (tests/sim/boss/role-helpers.ts, read here, not changed) with the
// Powder-Badger's signature handed in, as tests/sim/boss/bombardier-la1.test.ts rides it. The fixture's stub
// of the rider moves nobody, so a knight who rides is put at another place before every tick WITH THE SPEED
// THE RULES WOULD GIVE HIM (Rider.vel: his own item's `speed`, by which his painter draws a gallop or a halt),
// and one who stands is left where he is at no speed.
// Every expected number is read from the data (the knight's speed, his radius), from the state (his place,
// the rules' count of his standing) or from the effects' painter's own pair; none is typed. The test reads no
// view: the list of a ring's fight at the knight's own place is the same at every view of the data.
import { describe, expect, it } from 'vitest';
import { bombardier, bombardierOwn } from '../../../src/sim/boss/bombardier';
import type { BombardierKit } from '../../../src/sim/boss/bombardier';
import { holdStill, holdStillKept, holdStillOwn } from '../../../src/sim/boss/bombardier-la1';
import { stoodTicks } from '../../../src/scenes/level/hoof-dust';
import { RING_HOOF_DUST, riderRadius } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { isLobRing } from '../../../src/scenes/level/kegs';
import { SceneModel } from '../../../src/scenes/level/model';
import { casesOf } from '../../../src/scenes/level/table';
import { HOOF_DUST_LOOK, strideFallsOn, strideTicks } from '../../../src/world/effects/hoof';
import { roleFixture, tick, until } from '../../sim/boss/role-helpers';
import type { RoleFixture } from '../../sim/boss/role-helpers';
import { copy } from './run';

type F = RoleFixture<BombardierKit>;

/** This file's own time limit, in milliseconds: made-up fights of the roles' fixture, no file read. */
const TEST_MS = 60_000;
/** Counts of the test, no number of the game. */
const NONE = 0;
const ONE = 1;
const HALF = 0.5;
/** The kinds a kick lies under (the row: "under the danger marks and the bodies"). */
const OVER_IT: readonly string[] = ['warning', 'hazard', 'enemy', 'rider'];
/** The kinds a kick lies over (the row: "over the floor"). */
const UNDER_IT: readonly string[] = ['ground'];

const isKick = (it0: DrawItem): boolean => it0.kind === 'ring' && it0.look === RING_HOOF_DUST;
const kicksOf = (list: readonly DrawItem[]): DrawItem[] => list.filter(isKick);

/** The Badger's fight with Hold Still, or the Bombardier of his land with no signature. */
function fightWith(sign: boolean): F {
  return roleFixture((frame) => bombardier(frame, sign ? [holdStill()] : []), 'Bombardier', false, holdStill().land);
}

/** One step of a knight who rides: up and down a step, so that he stays where the Badger throws at, with the speed the rules would give him. */
function ride(f: F): void {
  const speed = f.data.number('knight_ride_speed_L_s');
  const way = f.state.clock.tick % [f, f].length === NONE ? ONE : -ONE;
  const r = f.state.rider;
  r.prev = { ...r.pos };
  r.pos = { x: r.pos.x, y: r.pos.y + (way * speed) / f.data.stepHz };
  r.vel = { x: NONE, y: way * speed };
}
/** One step of a knight who stands: where he is, at no speed. */
function stand(f: F): void {
  const r = f.state.rider;
  r.prev = { ...r.pos };
  r.vel = { x: NONE, y: NONE };
}

/** A ring of the Keg Lob stands in its tell on this tick (hoof-dust.ts, the PICK of "a tell of the Keg Lob is on"). */
const told = (f: F): boolean => f.state.hazards.some((h) => isLobRing(h) && h.phase === 'tell');

interface Seen { tick: number; told: boolean; still: number; stride: boolean; x: number; y: number; facing: number; list: DrawItem[] }

/** The fight walked to the first tick of a Keg Lob's wind-up, the knight riding; the scene has seen every tick. */
function toALob(f: F, model: SceneModel): void {
  until(f, () => { model.tick(f.state, []); if (bombardierOwn(f.fight).attack === 'lob' && bombardierOwn(f.fight).phase === 'windup') return true; ride(f); return false; }, 'the wind-up of a Keg Lob');
}
/** One tick more, the knight moved by `move` before it, and what the scene lists of it. */
function step(f: F, model: SceneModel, move: (f: F) => void, sign = true): Seen {
  move(f);
  tick(f);
  model.tick(f.state, []);
  const r = f.state.rider;
  const now = f.state.clock.tick;
  return { tick: now, told: told(f), still: sign ? holdStillOwn(f.fight).still : NONE, stride: strideFallsOn(now), x: r.pos.x, y: r.pos.y, facing: r.facing, list: copy(model.list(f.state, 0)) };
}
/** The Keg Lob from its wind-up until no ring of it is told any more (a bound: the level's own length in ticks). */
function throughTheLob(f: F, model: SceneModel, move: (f: F, n: number) => void, sign = true): Seen[] {
  const seen: Seen[] = [];
  const limit = f.ctx.ticks(f.data.number('level_length_s'));
  let wasTold = false;
  for (let n = 0; n < limit; n++) {
    const s = step(f, model, (g) => move(g, n), sign);
    seen.push(s);
    if (wasTold && !s.told && bombardierOwn(f.fight).phase !== 'tell' && bombardierOwn(f.fight).phase !== 'windup') return seen;
    wasTold = wasTold || s.told;
  }
  throw new Error('the Keg Lob never ended');
}

describe('the Badger\'s hoof dust: a ring of the look hoofDust for each stride that falls while a tell of the Keg Lob is on and the knight rides', () => {
  it('the words: the look is the effects\' painter\'s own, and the table knows it', () => {
    expect(RING_HOOF_DUST).toBe(HOOF_DUST_LOOK);
    expect(casesOf('ring').some(([look]) => look === RING_HOOF_DUST)).toBe(true);
    expect(strideTicks()).toBeGreaterThan(NONE);
  }, TEST_MS);

  it('the bed is true: a Keg Lob is told while he rides, strides fall in its tell, and the rules count no standing tick', () => {
    const f = fightWith(true);
    const model = new SceneModel();
    toALob(f, model);
    const rode = throughTheLob(f, model, ride);
    expect(rode.some((s) => s.told)).toBe(true);
    expect(rode.filter((s) => s.told && s.stride).length).toBeGreaterThan(ONE);
    expect(rode.some((s) => !s.told && s.stride)).toBe(true);
    for (const s of rode) expect(s.still, `tick ${s.tick}`).toBe(NONE);
  }, TEST_MS);

  it('one item for each stride that falls in a throw\'s tell, and for no other tick: where he was, his radius, his facing, the stride\'s tick, no flag', () => {
    const f = fightWith(true);
    const model = new SceneModel();
    toALob(f, model);
    const rode = throughTheLob(f, model, ride);
    const born = new Set<number>();
    for (const s of rode) {
      const mine = kicksOf(s.list).filter((k) => k.stateSince === s.tick);
      if (!(s.told && s.stride)) { expect(mine, `tick ${s.tick}: told ${s.told}, a stride ${s.stride}`).toHaveLength(NONE); continue; }
      expect(mine, `tick ${s.tick}`).toHaveLength(ONE);
      const k = mine[0]!;
      born.add(s.tick);
      const rider = s.list.find((it0) => it0.kind === 'rider')!;
      expect({ x: k.x, y: k.y, size: k.size, facing: k.facing, flags: k.flags, t: k.t }).toEqual({ x: s.x, y: s.y, size: riderRadius(), facing: rider.facing, flags: NONE, t: NONE });
      expect(k.facing).toBe(s.facing);
    }
    expect(born.size).toBeGreaterThan(ONE);
    // No ring of the look was ever born on another tick.
    for (const s of rode) for (const k of kicksOf(s.list)) expect(born.has(k.stateSince ?? -ONE), `tick ${s.tick}: a kick of ${k.stateSince}`).toBe(true);
  }, TEST_MS);

  it('stays where the stride fell while he rides on; listed for one stride of the gallop, t the share of it gone, and on no tick after', () => {
    const f = fightWith(true);
    const model = new SceneModel();
    toALob(f, model);
    const rode = throughTheLob(f, model, ride);
    const life = strideTicks();
    const first = rode.find((s) => s.told && s.stride)!;
    const at = rode.indexOf(first);
    const k0 = kicksOf(first.list).find((k) => k.stateSince === first.tick)!;
    // Ridden on past its life, whatever the lob does (a bound: the life and one tick more).
    const after: Seen[] = rode.slice(at + ONE);
    while (after.length < life + ONE) after.push(step(f, model, ride));
    let moved = false;
    for (const [n, s] of after.slice(NONE, life + ONE).entries()) {
      const age = n + ONE;
      const k = kicksOf(s.list).find((x) => x.stateSince === first.tick);
      if (age >= life) { expect(k, `tick ${s.tick}: ${age} ticks after the stride`).toBeUndefined(); continue; }
      expect(k, `tick ${s.tick}: ${age} ticks after the stride`).toBeDefined();
      expect({ x: k!.x, y: k!.y, size: k!.size, facing: k!.facing, id: k!.id }).toEqual({ x: k0.x, y: k0.y, size: k0.size, facing: k0.facing, id: k0.id });
      expect(k!.t).toBeCloseTo(age / life);
      moved = moved || s.x !== first.x || s.y !== first.y;
    }
    expect(moved).toBe(true);
    // Between two ticks the share runs on with the picture.
    const mid = copy(model.list(f.state, HALF));
    for (const k of kicksOf(mid)) expect(k.t).toBeCloseTo((f.state.clock.tick + HALF - k.stateSince!) / life);
  }, TEST_MS);

  it('THE STILL KNIGHT: none is born from the step he stands, though strides of the gallop\'s count fall in the tell; the ones born while he rode run out', () => {
    const f = fightWith(true);
    const model = new SceneModel();
    toALob(f, model);
    // He rides until the first ring of the lob is told, then stands.
    let stoodFrom = -ONE;
    const seen = throughTheLob(f, model, (g) => {
      if (stoodFrom < NONE && told(g)) stoodFrom = g.state.clock.tick + ONE;
      if (stoodFrom < NONE) ride(g); else stand(g);
    });
    expect(stoodFrom).toBeGreaterThan(NONE);
    const stood = seen.filter((s) => s.tick >= stoodFrom);
    // The bed: the rules count every tick he stands, and strides of the count fall while a ring is told.
    for (const s of stood) expect(s.still, `tick ${s.tick}`).toBeGreaterThan(NONE);
    expect(stood.filter((s) => s.told && s.stride).length).toBeGreaterThan(NONE);
    for (const s of stood) for (const k of kicksOf(s.list)) expect(k.stateSince, `tick ${s.tick}`).toBeLessThan(stoodFrom);
    expect(kicksOf(stood[stood.length - ONE]!.list)).toHaveLength(NONE);
  }, TEST_MS);

  it('none where his painter draws a halt: at no speed, though the rules count no standing tick; and none for a knight at no health', () => {
    for (const how of ['no speed', 'no health'] as const) {
      const f = fightWith(true);
      const model = new SceneModel();
      toALob(f, model);
      const seen = throughTheLob(f, model, (g) => {
        ride(g);
        if (how === 'no speed') g.state.rider.vel = { x: NONE, y: NONE };
        else g.state.rider.hp = NONE;
      });
      expect(seen.filter((s) => s.told && s.stride && s.still === NONE).length, how).toBeGreaterThan(NONE);
      for (const s of seen) expect(kicksOf(s.list), `${how}, tick ${s.tick}`).toHaveLength(NONE);
    }
  }, TEST_MS);

  it('none in a fight that keeps no Hold Still: the Bombardier of his land with no signature lobs, the knight rides, and nothing is thrown', () => {
    const f = fightWith(false);
    const model = new SceneModel();
    toALob(f, model);
    const rode = throughTheLob(f, model, ride, false);
    expect(rode.filter((s) => s.told && s.stride).length).toBeGreaterThan(NONE);
    for (const s of rode) expect(kicksOf(s.list), `tick ${s.tick}`).toHaveLength(NONE);
  }, TEST_MS);

  // The lead's order of Dec 7, 2026, 3:19 PM MT: "the dust reads holdStillKept in place of the guard you wrote
  // round holdStillOwn" (the bosses' builder's reader of 6b089cb7: null where the fight keeps no Hold Still,
  // else the very kept state; "No try/catch is needed"). The guard took EVERY throw for "this fight keeps
  // none", so a fault in the reading of a kept state was a knight who kicks no dust, and no one was told.
  it('the standing count is asked of the reader that answers null: the kept state\'s own count, null of a fight that keeps none, and a reading that throws is thrown on, not taken for no Hold Still', () => {
    const f = fightWith(true);
    const model = new SceneModel();
    toALob(f, model);
    const kept = holdStillKept(f.fight);
    expect(kept).not.toBeNull();
    expect(stoodTicks(f.fight)).toBe(kept!.still);
    const none = fightWith(false);
    toALob(none, new SceneModel());
    expect(holdStillKept(none.fight)).toBeNull();
    expect(stoodTicks(none.fight)).toBeNull();
    // A kept state whose count cannot be read: a fault of the test's own making, under its own word.
    const fault = 'the count of the stand cannot be read (a fault of the test)';
    Object.defineProperty(kept!, 'still', { get: (): number => { throw new Error(fault); } });
    expect(() => stoodTicks(f.fight)).toThrow(fault);
  }, TEST_MS);

  it('lies under the danger marks and under the bodies, over the floor: before the first warning, mark, body and the knight, after the ground', () => {
    const f = fightWith(true);
    const model = new SceneModel();
    toALob(f, model);
    const rode = throughTheLob(f, model, ride);
    let held = NONE;
    for (const s of rode) {
      const at = s.list.findIndex(isKick);
      if (at < NONE) continue;
      const last = s.list.map(isKick).lastIndexOf(true);
      for (const kind of OVER_IT) {
        const firstOf = s.list.findIndex((it0) => it0.kind === kind);
        if (firstOf >= NONE) { expect(last, `tick ${s.tick}: under the first ${kind}`).toBeLessThan(firstOf); held++; }
      }
      for (const kind of UNDER_IT) {
        const lastOf = s.list.map((it0) => it0.kind === kind).lastIndexOf(true);
        if (lastOf >= NONE) expect(at, `tick ${s.tick}: over the last ${kind}`).toBeGreaterThan(lastOf);
      }
      // A mark that hurts stood in the same picture: the order was held against a real one.
      expect(s.list.some((it0) => it0.kind === 'hazard')).toBe(true);
    }
    expect(held).toBeGreaterThan(NONE);
  }, TEST_MS);

  it('the same item under Reduce motion, no flag; and one alone where the scene is told the same tick twice (the world stood)', () => {
    const f = fightWith(true);
    const model = new SceneModel();
    model.setReduceMotion(true);
    toALob(f, model);
    let seen = NONE;
    const limit = f.ctx.ticks(f.data.number('level_length_s'));
    for (let n = NONE; n < limit && seen < [f, f].length; n++) {
      const s = step(f, model, ride);
      // The world stands a step: the gate counts on, the rules' tick does not.
      f.state.run.gateTick += ONE;
      model.tick(f.state, []);
      const mine = kicksOf(copy(model.list(f.state, 0))).filter((k) => k.stateSince === s.tick);
      if (!(s.told && s.stride)) continue;
      expect(mine, `tick ${s.tick}`).toHaveLength(ONE);
      expect(mine[0]!.flags).toBe(NONE);
      seen++;
    }
    expect(seen).toBeGreaterThan(NONE);
  }, TEST_MS);
});
