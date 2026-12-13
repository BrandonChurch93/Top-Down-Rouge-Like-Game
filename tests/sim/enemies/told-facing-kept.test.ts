/**
 * A FACING ANOTHER HAND TOLD ON A BODY OF THE ENEMIES STANDS UNTIL THAT HAND TAKES IT AWAY (the keeper's row
 * O3479, by the lead's kp103 (3) of Dec 12, 2026, 9:05 PM MT).
 *
 * WHAT STOOD (MEASURED by the floor's third reader on main 02dfdff0, a ride of LA2.6, seed 20261202): the four
 * guards of the Warlord of Land 2 showed the knight their backs on ONE world tick, the step they entered; from
 * the next tick all four faced him. Two lines of the build disagreed: src/sim/boss/warlord-la2.ts tells each
 * guard a facing at its entry and holds the entry to the end of the recovery of the call (its `called`, and
 * its `beat`, which takes the facing away there); src/sim/enemies/index.ts wrote the facing of every body it
 * thought for on every step over it.
 *
 * THE PLAN: game-plan/boss-cards/LA2-blackwood-weald.md l.124, "Face each away from an occupied path at
 * entry." No other line of the plan and no addendum of the kit speaks of a helper's facing while it steps in.
 * THE LEAD'S PICK for a plan that "is silent or says the entry": "a body in its entry keeps the facing its
 * entry gave it until the entry ends, and the writer of each steps facing leaves it alone".
 * The contract, Enemy.facing (E4): "the way the body faces, a unit vector on the state's ground; its owner
 * writes it. Absent = not told: a reader takes the way it moves."
 *
 * WHAT IS HELD, on the enemies' own bed (the real enemies' module, a stub for every other; a view of 1 BY NAME:
 * no clause reads the view):
 * 1. a body no other hand told carries, after each of the enemies' steps, the facing of its own keys;
 * 2. a facing another hand tells on a body between two of the enemies' steps stands after their next step and
 *    after every step of a second, while that hand leaves it;
 * 3. a facing told on a body at its birth, before the enemies' first step over it, stands the same (the
 *    guards' case: the boss tells it on the step they are born);
 * 4. taken away, the enemies' own stands again after their next step: the facing of the body's keys;
 * 5. a told facing steers nothing: beside a twin bed of the same seed where none is told, the body stands in
 *    the same place and its keys hold the same way on every tick;
 * 6. the guard of a body is measured by the facing it carries (ENEMIES-behaviours.md l.163, the Heavy
 *    Shieldbearer: "`GuardArc` 100 degrees full centred on its facing"; the Barkskin Treant among her guards
 *    is one): told a way against its keys, from the enemies' next step on a hit from before the told way is
 *    cut and a hit from behind it lands whole; taken away, the guard stands by its keys again.
 * And ON THE REAL LOOP, every fight of Land 2's Warlord that the data lays, ridden as its own test rides it
 * (tests/sim/boss/warlord-la2-guards-face.test.ts: from one tick before the fight's mark on the wave clock,
 * the bed's seeds, the bed's kiter, the knight's health filled on every tick, LOOPS loops of the role), at a
 * view of 1 by name, read out of the state alone:
 * 7. guards are told a facing at their entry (the weight of the rides);
 * 8. on every tick the signature's bag names a guard among the facings told at an entry that still stand
 *    (`faced`), the guard carries the facing the bag holds;
 * 9. on the tick after the bag lets a living guard go, the guard carries the facing of its own keys.
 * THE GROUND OF THE CURE (the floor's ninth reader's ask of Dec 12, 2026, 9:44 PM MT). The cure takes for told
 * ANY facing that is not the keys' when the enemies' move begins. That is right only while the keys of a body
 * are written inside the enemies' move alone: a writer of keys reached from outside it (a hit's door, a
 * push's, a death's, a land rule's call from another module's step) would make a note that no hand told, and
 * hold that body's facing and its guard's centre fast, on every land. The writers of the keys were READ at
 * depth one alone (each stands in spawn or in a function of a thought); whether one of them is also entered
 * from a door outside the move was NOT READ to its end. So it is held, on the real loop with every real
 * module, the enemies' move watched from outside it, BEFORE the move begins (before the note is taken) and
 * after it ends:
 * 10. when a move of the enemies begins, the facing of each of their bodies, not gone and no part, is
 *     absent, or its own keys', or the very facing the bag of Land 2's Warlord names for that body. The told
 *     facing is named by that bag (state.boss, huntOwn's `faced` of src/sim/boss/warlord-la2.ts, the roles'
 *     builder's file) because the telling leaves no other trace in the state: the hand that tells writes the
 *     facing on the body and the body's id and the facing in its own bag, and nothing else;
 * 11. after every move of the enemies, no body carries the note of a told facing that this bag does not name.
 * Both are green without the cure too, by their nature (10: the guards' one tick is the bag's; 11: no note is
 * written without the cure): they hold what the cure leans on, and are no failing test of it.
 * THEIR CONTROL, shown red and in no commit: the hit's door of the test's own modules turning the keys of the
 * body it hit; both clauses fail then.
 * WHAT 10 AND 11 DO NOT HOLD: more than ONE seed (the bed's first) and ONE view (1, by name); more levels
 * than each land's first and its last, HOLD_STEPS steps from the start of each with no fight of a boss
 * reached by the wave clock unless it lies inside them, and the fights of Land 2's Warlord of 7 to 9; any
 * door they did not enter. Which doors of a hand (died, leave, partHit) and of a land rule (called, died,
 * ended, spent) the rides entered is NOT MEASURED: printed alone is how many bodies of the enemies stood when
 * one move began and stood no more when the next began (a death or a leaving, each through its doors).
 * PRINTED and not held: the guards told, the ticks an entry lasted, and the body-ticks of an entry on which a
 * guard's step went against the facing it kept (it walked backward).
 * No number of the game is typed.
 */
import { describe, expect, it } from 'vitest';
import { levels, proseNumber } from '../../../src/data/index';
import { huntOwn } from '../../../src/sim/boss/warlord-la2';
import { warlordOwn } from '../../../src/sim/boss/warlord';
import { ticksOf } from '../../../src/sim/contract/index';
import type { Enemy, LevelId, Modules, State, Vec } from '../../../src/sim/contract/index';
import { bodyId } from '../../../src/sim/enemies/bodies';
import { buildModules, createSim } from '../../../src/sim/index';
import { BED_SEEDS, EveryTickRider, data, start } from '../integration/bed';
import { RIDE_LIMIT_MS, VIEW_OF_ONE, attacking, bodiesOf, cardOf, enemies, first, makeBed } from './driver';
import type { Bed } from './driver';

/** The loops of her role a fight is ridden through: the count of the fight's own test. */
const LOOPS = 3;
/** The land of the line. */
const LAND = 2;
/** The steps a land's level is ridden for the ground of the cure: a length of the test's own patience, no number of the game. */
const HOLD_STEPS = 5_000;
/** The time limit of the clause that rides the lands, its own: sixteen rides of the real loop in one test. */
const GROUND_LIMIT_MS = 2 * RIDE_LIMIT_MS;

/** The behaviour that carries a guard (ENEMIES-behaviours.md l.163). */
const SHIELD_ROLE = 'Heavy Shieldbearer';
/** The share of a hit a guard lets through (l.163, `GuardMultiplier`). */
const MULT = proseNumber('GuardMultiplier');

/** The facing of a body's own keys, as the enemies' bag holds it. */
const keysWay = (e: Enemy): Vec => ({ x: e.ai['fx'] as number, y: e.ai['fy'] as number });
/** A way a body's keys do not hold: straight against the facing it carries (no minus zero is made). */
const against = (way: Vec): Vec => ({ x: 0 - way.x, y: 0 - way.y });

/** A bed with one body of the level's first taught kind, a quarter of the view's width from the knight (the test's own share). */
function bedWithOne(): { bed: Bed; body: Enemy; second: number } {
  const bed = makeBed(BED_SEEDS[0], VIEW_OF_ONE);
  const kind = bodiesOf(bed)[0]!;
  const r = bed.state.rider.pos;
  const body = bed.put(kind.body, kind.form, { x: r.x + bed.state.view.w / 4, y: r.y });
  return { bed, body, second: bed.data.stepHz };
}

describe('O3479: a facing another hand told on a body of the enemies stands until that hand takes it away', () => {
  it('1. a body no other hand told carries the facing of its own keys after each of the enemies\' steps', { timeout: RIDE_LIMIT_MS }, () => {
    const { bed, body, second } = bedWithOne();
    expect(body.facing, 'at its birth: none told').toBeUndefined();
    bed.step(second, () => expect(body.facing, `tick ${bed.state.clock.tick}`).toEqual(keysWay(body)));
  });

  it('2. a facing told between two of the enemies\' steps stands after their next step, and after every step of a second', { timeout: RIDE_LIMIT_MS }, () => {
    const { bed, body, second } = bedWithOne();
    bed.step();
    const told = against(body.facing!);
    expect(told, 'the bed\'s premise: the way told is not the way of the keys').not.toEqual(keysWay(body));
    body.facing = { x: told.x, y: told.y };
    bed.step(second, () => expect(body.facing, `tick ${bed.state.clock.tick}`).toEqual(told));
  });

  it('3. a facing told at a body\'s birth, before the enemies\' first step over it, stands the same', { timeout: RIDE_LIMIT_MS }, () => {
    const { bed, body, second } = bedWithOne();
    const told = against(keysWay(body));
    body.facing = { x: told.x, y: told.y };
    bed.step(second, () => expect(body.facing, `tick ${bed.state.clock.tick}`).toEqual(told));
  });

  it('4. taken away, the enemies\' own stands again after their next step', { timeout: RIDE_LIMIT_MS }, () => {
    const { bed, body, second } = bedWithOne();
    bed.step();
    const told = against(body.facing!);
    body.facing = { x: told.x, y: told.y };
    bed.step(second);
    delete body.facing;
    bed.step();
    expect(body.facing, 'the step after it was taken away').toEqual(keysWay(body));
    expect(body.facing, 'and not the way told').not.toEqual(told);
  });

  it('5. a told facing steers nothing: the body stands where its twin stands, its keys the same way, on every tick', { timeout: RIDE_LIMIT_MS }, () => {
    const one = bedWithOne();
    const twin = bedWithOne();
    one.bed.step();
    twin.bed.step();
    const told = against(one.body.facing!);
    one.body.facing = { x: told.x, y: told.y };
    for (let i = 0; i < one.second; i++) {
      one.bed.step();
      twin.bed.step();
      expect(one.body.pos, `tick ${one.bed.state.clock.tick}: the place`).toEqual(twin.body.pos);
      expect(keysWay(one.body), `tick ${one.bed.state.clock.tick}: the keys`).toEqual(keysWay(twin.body));
    }
    expect(one.body.pos, 'the bed\'s premise: the body moved in the second').not.toEqual({ x: one.bed.state.rider.pos.x + one.bed.state.view.w / 4, y: one.bed.state.rider.pos.y });
  });

  it('6. the guard is measured by the facing the body carries: told a way, a hit from before it is cut and one from behind it lands whole; taken away, by its keys again', { timeout: RIDE_LIMIT_MS }, () => {
    const bed = makeBed(BED_SEEDS[0], VIEW_OF_ONE);
    const landCode = bed.data.level(bed.state.meta.start.level).landCode;
    const row = bed.data.tables.rosters.find((l) => l.code === landCode)!.bodies.find((b) => b.fields['Behaviour']?.raw === SHIELD_ROLE)!;
    const rider = bed.state.rider.pos;
    // Out of its cards' reach, as its own test lays it (shieldbearer.test.ts, walking): it walks, its guard up.
    const reach = first(cardOf('Shield Shove'), 'When', 'L') + first(cardOf('Braced Shove'), 'When', 'L');
    const e = bed.put(bodyId(bed.data, landCode, row.name), 'regular', { x: rider.x + reach, y: rider.y });
    bed.step();
    expect(attacking(e), 'the bed\'s premise: it walks').toBe(false);
    /** One hit of the starter from a place the body's own width twice over out along a way: was it cut by the guard? */
    const home: Vec = { x: rider.x, y: rider.y };
    const cutFrom = (way: Vec): boolean => {
      const d = e.radius + e.radius;
      rider.x = e.pos.x + way.x * d;
      rider.y = e.pos.y + way.y * d;
      const asked = e.maxHp * MULT * MULT * MULT;
      const out = enemies.damage(bed.state, bed.ctx, { enemyId: e.id, amount: asked, weapon: bed.state.meta.start.loadout.starter, crit: false });
      const sent = bed.ctx.takeEvents().filter((x) => x.type === 'enemyHit');
      expect(sent.length, 'one hit, one event').toBe(1);
      const guarded = (sent[0] as { guarded?: boolean }).guarded === true;
      // The knight goes back to where he stood: the body's keys hold toward that place through the steps.
      rider.x = home.x;
      rider.y = home.y;
      expect(out.dealt, guarded ? 'a cut hit deals the share' : 'a whole hit deals what was asked').toBeCloseTo(guarded ? asked * MULT : asked);
      return guarded;
    };
    const keys = keysWay(e);
    expect(cutFrom(keys), 'none told: a hit from before its keys is cut').toBe(true);
    expect(cutFrom(against(keys)), 'none told: a hit from behind its keys lands whole').toBe(false);
    // Another hand tells the way against its keys.
    const told = against(keys);
    e.facing = { x: told.x, y: told.y };
    bed.step();
    expect(attacking(e), 'the bed\'s premise: it still walks').toBe(false);
    const now = keysWay(e);
    expect(now.x * told.x + now.y * told.y, 'the bed\'s premise: its keys still hold against the told way').toBeLessThan(0);
    expect(e.facing, 'the told way stands').toEqual(told);
    expect(cutFrom(told), 'told: a hit from before the told way is cut').toBe(true);
    expect(cutFrom(against(told)), 'told: a hit from behind the told way lands whole').toBe(false);
    delete e.facing;
    bed.step();
    expect(attacking(e), 'the bed\'s premise: it walks to the end').toBe(false);
    const own = keysWay(e);
    expect(cutFrom(own), 'taken away: a hit from before its keys is cut again').toBe(true);
    expect(cutFrom(against(own)), 'taken away: a hit from behind its keys lands whole again').toBe(false);
  });
});

const FIGHTS: { level: LevelId; fight: number }[] = [];
for (const land of levels) {
  if (land.number !== LAND) continue;
  for (const lv of land.levels) lv.fights.forEach((f, at) => {
    if (f.role === 'Warlord') FIGHTS.push({ level: `LA${land.number}.${lv.level}`, fight: at });
  });
}

/** What the watch of the enemies' moves found in the rides it stood on. */
interface Watch {
  /** The moves watched, and the bodies of the enemies they found, one a body a move. */
  moves: number;
  bodyTicks: number;
  /** The bodies that stood when one move began and stood no more when the next began. */
  went: number;
  /** 10: the facings when a move begins that are not absent, not the keys' and not the one the bag names; the first KEPT of them named. */
  strays: Found;
  /** 11: the notes of a told facing after a move on a body the bag does not name; the first KEPT of them named. */
  falseNotes: Found;
}

/** How many were found, and where the first KEPT of them stood (a red names its first cases, not a hundred thousand). */
interface Found { count: number; first: string[] }
/** The cases a red names: the test's own patience. */
const KEPT = 12;
function find(found: Found, where: () => string): void {
  found.count += 1;
  if (found.first.length < KEPT) found.first.push(where());
}
const NONE: Found = { count: 0, first: [] };

/** The facings the Warlord's signature names among those told at an entry, by the guard's id; none where no such fight stands. */
function namedBy(state: State): Map<number, Vec> {
  const named = new Map<number, Vec>();
  const fight = state.boss;
  if (fight === null) return named;
  let faced: { id: number; x: number; y: number }[] = [];
  try {
    faced = huntOwn(fight).faced;
  } catch {
    // Another boss's fight: its bag is not hers, and names nothing.
  }
  for (const f of faced) named.set(f.id, { x: f.x, y: f.y });
  return named;
}

/** A body the watch asks of: the enemies' own, not gone and no part (the cure passes the same). */
const asked = (e: Enemy): boolean => e.owner === 'enemies' && !e.gone && e.form !== 'part';

/**
 * Every real module, the enemies' move watched from outside it: what stands when it begins and after it.
 * `door`, the control's alone: what the hit's door does after the enemies' own.
 */
function watched(watch: Watch, where: string, door?: (e: Enemy) => void): Modules {
  const modules = buildModules();
  const move = modules.enemies.move;
  const damage = modules.enemies.damage;
  let stood = new Set<number>();
  modules.enemies = {
    ...modules.enemies,
    move(state, ctx) {
      const named = namedBy(state);
      const stand = new Set<number>();
      watch.moves += 1;
      for (const e of state.enemies) {
        if (!asked(e)) continue;
        stand.add(e.id);
        watch.bodyTicks += 1;
        if (e.facing === undefined) continue;
        const keys = keysWay(e);
        if (e.facing.x === keys.x && e.facing.y === keys.y) continue;
        const told = named.get(e.id);
        if (told !== undefined && e.facing.x === told.x && e.facing.y === told.y) continue;
        find(watch.strays, () => `${where}, tick ${state.clock.tick}, ${e.form} ${String(e.body)} ${e.id}`);
      }
      for (const id of stood) if (!stand.has(id)) watch.went += 1;
      stood = stand;
      move(state, ctx);
      for (const e of state.enemies) {
        if (!asked(e) || e.ai['toldX'] === undefined || named.has(e.id)) continue;
        find(watch.falseNotes, () => `${where}, tick ${state.clock.tick}, ${e.form} ${String(e.body)} ${e.id}`);
      }
    },
    damage(state, ctx, hit) {
      const result = damage(state, ctx, hit);
      if (door !== undefined) {
        const e = state.enemies.find((b) => b.id === hit.enemyId);
        if (e !== undefined && asked(e)) door(e);
      }
      return result;
    },
  };
  return modules;
}

const watch: Watch = { moves: 0, bodyTicks: 0, went: 0, strays: { count: 0, first: [] }, falseNotes: { count: 0, first: [] } };

/** Each land's first level and its last, as the data lays them. */
const LAND_RIDES: LevelId[] = [];
for (const land of levels) {
  const numbers = land.levels.map((lv) => lv.level);
  for (const n of new Set([Math.min(...numbers), Math.max(...numbers)])) LAND_RIDES.push(`LA${land.number}.${n}`);
}

let landsRidden = false;
/** The rides of the lands, once: HOLD_STEPS steps of each from its start, the bed's kiter, his health filled. */
function landRides(): void {
  if (landsRidden) return;
  landsRidden = true;
  const seed = BED_SEEDS[0];
  for (const level of LAND_RIDES) {
    const sim = createSim({ ...start, level, firstRun: false, fieldZoomStart: VIEW_OF_ONE }, seed, 'computer', watched(watch, `${level}, seed ${seed}`));
    const kiter = new EveryTickRider(seed);
    for (let steps = 0; steps < HOLD_STEPS && sim.state.run.end === null; steps++) {
      sim.state.rider.hp = sim.state.rider.maxHp;
      sim.step(kiter.inputs(sim.state));
    }
  }
}

interface Ridden {
  /** The guards the bag named among the facings told at an entry. */
  told: number;
  /** The ticks each entry lasted: the ticks the bag named the guard. */
  lasted: number[];
  /** The body-ticks of an entry on which the guard did not carry the facing the bag held. */
  lost: string[];
  /** The guards that did not carry the facing of their keys on the tick after the bag let them go. */
  notBack: string[];
  /** The body-ticks of an entry on which a guard's step went against the facing it carried. */
  backward: number;
  moved: number;
}

let ridden: Ridden | null = null;
function rides(): Ridden {
  if (ridden !== null) return ridden;
  const out: Ridden = { told: 0, lasted: [], lost: [], notBack: [], backward: 0, moved: 0 };
  for (const where of FIGHTS) {
    for (const seed of BED_SEEDS) {
      const row = data.level(where.level);
      const sim = createSim({ ...start, level: where.level, firstRun: false, fieldZoomStart: VIEW_OF_ONE }, seed, 'computer', watched(watch, `${where.level} fight ${where.fight}, seed ${seed}`));
      const state = sim.state;
      state.fightsDone = row.fights.map((_, i) => i).filter((i) => i < where.fight);
      state.clock.wave = ticksOf(row.fights[where.fight]!.atS) - 1;
      const kiter = new EveryTickRider(seed);
      /** The guards the bag named at the end of the last step, and the ticks it has named each. */
      let named = new Set<number>();
      const ticks = new Map<number, number>();
      /** The guards the bag let go on the last step. */
      let letGo: number[] = [];
      // The bound of the ride: as long as the level's waves last, a length of the data.
      const bound = ticksOf(row.lengthS);
      for (let steps = 0; steps < bound && state.run.end === null; steps++) {
        state.rider.hp = state.rider.maxHp;
        const tickBefore = state.clock.tick;
        sim.step(kiter.inputs(state));
        const fight = state.boss;
        if (fight === null || fight.fight !== where.fight) continue;
        if (state.clock.tick === tickBefore) continue;
        const tag = (id: number): string => `${where.level} fight ${where.fight}, seed ${seed}, tick ${state.clock.tick}, guard ${id}`;
        // 9. the guards let go on the last step: the enemies have stepped over them since.
        for (const id of letGo) {
          const e = state.enemies.find((o) => o.id === id && !o.gone);
          if (e === undefined) continue;
          const keys = keysWay(e);
          if (e.facing === undefined || e.facing.x !== keys.x || e.facing.y !== keys.y) out.notBack.push(tag(id));
        }
        let faced: { id: number; x: number; y: number }[] = [];
        try { faced = huntOwn(fight).faced; } catch { faced = []; }
        const now = new Set<number>();
        for (const f of faced) {
          const e = state.enemies.find((o) => o.id === f.id && !o.gone);
          if (e === undefined) continue;
          now.add(f.id);
          if (!ticks.has(f.id)) out.told += 1;
          ticks.set(f.id, (ticks.get(f.id) ?? 0) + 1);
          // 8. the facing the bag holds.
          if (e.facing === undefined || e.facing.x !== f.x || e.facing.y !== f.y) out.lost.push(tag(f.id));
          const dx = e.pos.x - e.prev.x;
          const dy = e.pos.y - e.prev.y;
          if (dx !== 0 || dy !== 0) {
            out.moved += 1;
            if (dx * f.x + dy * f.y < 0) out.backward += 1;
          }
        }
        letGo = [...named].filter((id) => !now.has(id));
        for (const id of letGo) out.lasted.push(ticks.get(id) ?? 0);
        named = now;
        if (fight.stage === 'fight' && (warlordOwn(fight)?.loop ?? 0) >= LOOPS) break;
      }
    }
  }
  ridden = out;
  return out;
}

describe('O3479 on the real loop: the guards of Land 2\'s Warlord keep the facing their entry gave them until the entry ends (LA2-blackwood-weald.md l.124)', () => {
  it('7. the weight of the rides: the data lays her fight, and guards are told a facing at their entry', { timeout: RIDE_LIMIT_MS }, () => {
    expect(FIGHTS.length).toBeGreaterThan(0);
    const r = rides();
    const lasted = [...r.lasted].sort((a, b) => a - b);
    console.log(`O3479  the real loop, view ${VIEW_OF_ONE}: ${FIGHTS.length} fights, ${FIGHTS.length * BED_SEEDS.length} rides; guards told a facing at their entry ${r.told}; entries ended with the guard living ${lasted.length}, the ticks they lasted ${lasted.length > 0 ? `${lasted[0]} to ${lasted[lasted.length - 1]}` : 'none'}; body-ticks of an entry without the facing told ${r.lost.length}; guards without their own facing the tick after ${r.notBack.length}; body-ticks of an entry with a step ${r.moved}, of them against the facing kept ${r.backward}`);
    expect(r.told).toBeGreaterThan(0);
  });

  it('8. on every tick the signature\'s bag names a guard among the facings told at an entry, the guard carries that facing', { timeout: RIDE_LIMIT_MS }, () => {
    expect(rides().lost).toEqual([]);
  });

  it('9. on the tick after the bag lets a living guard go, the guard carries the facing of its own keys', { timeout: RIDE_LIMIT_MS }, () => {
    const r = rides();
    expect(r.lasted.length, 'the weight: entries ended with the guard living').toBeGreaterThan(0);
    expect(r.notBack).toEqual([]);
  });
});

describe('O3479, the ground of the cure on the real loop: the keys of a body are written in the enemies\' move alone, so a facing that is not the keys\' at its top is another hand\'s', () => {
  it('10. when a move of the enemies begins, the facing of each of their bodies is absent, its own keys\', or the very one the Warlord\'s bag names for it', { timeout: GROUND_LIMIT_MS }, () => {
    landRides();
    rides();
    console.log(`O3479  the ground, view ${VIEW_OF_ONE}: ${LAND_RIDES.length} rides of the lands (${LAND_RIDES.join(', ')}; ${HOLD_STEPS} steps each at the most) and ${FIGHTS.length * BED_SEEDS.length} of her fights; moves of the enemies watched ${watch.moves}, bodies in them ${watch.bodyTicks}, bodies that stood at one move and no more at the next ${watch.went}; facings when a move began that no bag names and the keys do not hold ${watch.strays.count}; notes after a move that the bag does not name ${watch.falseNotes.count}`);
    expect(LAND_RIDES.length, 'the weight: the lands').toBeGreaterThan(0);
    expect(watch.bodyTicks, 'the weight: bodies were watched').toBeGreaterThan(0);
    expect(watch.went, 'the weight: bodies died or left in the rides').toBeGreaterThan(0);
    expect(watch.strays).toEqual(NONE);
  });

  it('11. after every move of the enemies, no body carries the note of a told facing that the bag does not name', { timeout: GROUND_LIMIT_MS }, () => {
    landRides();
    rides();
    expect(watch.falseNotes).toEqual(NONE);
  });
});
