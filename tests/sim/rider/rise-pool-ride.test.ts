// ROW O3361, its first half: A POOL THAT CAN HURT AT A KNIGHT'S FALL AND INSIDE HIS SAFETY, ON THE REAL LOOP.
//
// THE PLAN:
//  - game-plan/GAME-PLAN-exact-rules.md l.95, G2: "Clear every enemy projectile in flight and all active
//    tells or marks; existing pools keep their remaining lives and are harmless to the rider during
//    `revive_safety_s`. Reinstate a surviving pool's edge marker before it can harm again."
//  - game-plan/ENEMIES-bosses.md l.196: "At that moment every enemy attack in flight (bolts, kegs, dives,
//    charges, travelling bands) is removed, and every mark is cleared. Lingering pools, clouds and caltrop
//    patches stay but cannot hurt during the safety window."
//  - game-plan/GAME-PLAN-systems.md l.114: "pools stay but cannot hurt during it".
//  - game-plan/ENEMIES-behaviours.md l.548 to l.557, Lingering Bile, the rule of its land: "Live for 2.50 s,
//    marked disk, Graze once on the first eligible overlap"; "Same pool on tougher and elite versions".
//
// WHY THIS FILE: the rides of the rise that stand (./rise-ride.test.ts and its neighbours, on their own
// heads) meet pools at a fall, and each of those carries an `effect` (a slow patch, a solid), so none of
// them can land a hit; they say so themselves. A pool that CAN hurt was held on stubs alone. On the real
// loop the pools that can hurt are of two makings (src/sim/contract/types.ts, at 'patch': "a patch that
// lands once (`once` true: a pool, a bile), one that stays and lands again (Hazard.again)"). The land whose
// rule is Lingering Bile lays the first kind in every level, and a knight who falls beside one is met here.
//
// THE FAULT IT WAS WRITTEN RED FOR (found Dec 12, 2026, by this row's probes; the lead's word rf122 of
// 9:09 PM MT that day: "A live pool that grazes once and is taken off the field at a rise is A FAULT ... a
// live thing whose mark is lingering ground is kept; one still in its tell is cleared as now"): the rise
// spent every live hazard that is `once`, as a shot in flight is, and a pool that grazes once is `once`
// too. So a live Lingering Bile pool went off the field with the shots. Clauses (3) to (6) are red on that.
//
// THE KNIGHT WHO FALLS BESIDE A POOL (PoolRider): a rider's reckoning and no rule; he reads the state as a
// player reads the screen and answers through inputs alone.
//  - He rides at the nearest body (tests/sound/arms.ts, AtRider) until one more hit as hard as the hardest
//    he has taken would fell him.
//  - From then he is the bed's kiter (tests/sim/integration/bed.ts, EveryTickRider) while no pool that can
//    hurt lies live, and rides at the nearest body again while one does: so he falls with it on the field.
//  - After his rise he rides to the middle of the nearest live pool that can hurt and stands there; with
//    none he rides at the nearest body.
//  - Under a hand or a chest he is the bed's kiter (its answers); under the revive's prompt he sends nothing
//    while the guard stands and Rise again from then.
// A POOL THAT CAN HURT is read from the contract's words alone, never from its maker's own bag: a hazard
// with no `effect`, a raw damage above nothing and a mark of the family of lingering ground (markFamilyOf,
// 'patch').
//
// THE RIDES: every level of the land whose rule is named Lingering Bile in the plan's text, both seeds of
// the bed, the Revive owned, by a save that has ridden before.
// PICK (game-plan/GAME-PLAN-exact-rules.md l.95, G2, names no level): those levels, because the plan lays
// a pool that can hurt in each of them by the land's own rule; clause (2) is red when no ride of them
// meets one at a fall. To undo: other levels in `rides`.
// A ride ends with its run, or on the first world tick after the safety and after the end of every pool of
// his fall: nothing later is asked.
//
// One clause a test, each at the data's own start of the view and at a view of 1 BY NAME (ZOOM_NONE): none
// is a clause of the view.
//   (1) the modules are the real ones; the data gives a charge and a safety;
//   (2) THE MEETING: on one ride at least a pool that can hurt, and lands once, lies live at his fall with
//       life left;
//   (3) G2, "existing pools keep their remaining lives": each such pool lies after the call of his answer
//       as it lay at his fall: live, with its end, its shape and its mark;
//   (4) and on every world tick after it before its end, unless its own one hit landed; on none past its end;
//   (5) G2, "harmless to the rider during revive_safety_s": on no world tick inside the safety does a hit
//       land or his health fall, and on one ride at least he stands there in a live pool of his fall that
//       lands once, and its hit is met and turned away;
//   (6) "before it can harm again" (G2); "Graze once" (ENEMIES-behaviours.md l.553): on one ride at least a
//       pool of his fall that outlives the safety with him in it lands its one hit after the safety, and is
//       off the field by that hit;
//   (7) G2, "Clear ... all active tells or marks": nothing that stood in its tell at his fall stands after
//       the call of his answer, a pool that can hurt among it; on one ride at least something stood in its
//       tell at his fall. (The witness is any hazard in its tell: on these rides no POOL that can hurt
//       stood in its tell at a fall, STATED by this row's probe of Dec 12, 2026, so a clause of such
//       pools alone held nothing.)
//
// NOT HELD HERE, and said so that no clause is read for more than it holds:
//  - that a pool that STAYS and lands again (the pools of a named elite, `again: 'overlap'`) is MET at a
//    fall. Where a ride meets one, clauses (3) to (5) ask of it what they ask of the others, for the rule
//    names no making of a pool; but no clause is red when none is met. This row's probe of Dec 12, 2026
//    met one on one ride of these, at the view of 1 alone (STATED in work/reports/rider_field_builder.md),
//    and it lay through his rise before this row's cure: the rise never spent a pool that is not `once`.
//    ./rise.test.ts and ./life.test.ts hold that kind on their stage;
//  - "Reinstate a surviving pool's edge marker": the picture is not the rider's. Clause (3) holds that the
//    rise moves nothing of the pool's mark in the state, so the state has nothing to reinstate;
//  - a boss's own lying ground at a rise (rows O3173 and O3182 of the keeper's list).
//
// No number of the game is typed here: the safety, the charge and the guard's end are read from the data
// and the state.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber, strings, views } from '../../../src/data/index';
import { hypot } from '../../../src/core/math';
import { MODULE_NAMES, STEER_GRID, ZOOM_NONE, buildModules, createSim, levelId, markFamilyOf, ticksOf } from '../../../src/sim/index';
import type { Hazard, InputBody, LevelId, RunStart, SimEvent, State } from '../../../src/sim/index';
import { AtRider } from '../../sound/arms';
import { BED_SEEDS, EveryTickRider, data, realModules, start } from '../integration/bed';
import { LEVEL_LIMIT_MS } from './ride-limit';

vi.setConfig({ testTimeout: LEVEL_LIMIT_MS });

const NONE = 0;
const ONCE = 1;
/** The most faults one clause prints. */
const SHOWN = 5;

const CHARGES = settingNumber('revive_charges');
const SAFE = ticksOf(settingNumber('revive_safety_s'));

/** The plan's name of the land rule that leaves a pool (game-plan/ENEMIES-behaviours.md l.548; GAME-PLAN-text.md l.615). */
const RULE = 'Lingering Bile';
/** The family of a mark that is lingering ground (src/sim/contract/types.ts, DANGER_MARK_KINDS, 'patch'). */
const GROUND = 'patch';

const RISE: InputBody = { type: 'prompt', prompt: 'revive', rise: true };

/** The two rows of the view these clauses are ridden at: none of them is a clause of the view. */
const VIEWS: readonly (readonly [string, Partial<RunStart>])[] = [
  ['the data\'s own start of the view', {}],
  ['a view of 1, by name (ZOOM_NONE)', { fieldZoomStart: ZOOM_NONE }],
];

/** A pool that can hurt, by the contract's words alone: lingering ground with no effect and a raw damage. */
const canHurt = (h: Hazard): boolean => h.effect === undefined && (h.raw ?? NONE) > NONE && h.mark !== undefined && markFamilyOf(h.mark.kind) === GROUND;
/** One that lies live and has not landed its hit (a pool seen to its end is spent by the word). */
const lies = (h: Hazard): boolean => canHurt(h) && h.phase === 'live' && h.seen !== 'spent';
/** One still in its tell. */
const warned = (h: Hazard): boolean => canHurt(h) && h.phase === 'tell';

/** How far his centre is from the middle of a round pool; null for a shape that is no circle. */
function farOf(state: State, h: Hazard): number | null {
  const shape = h.shape;
  if (shape.kind !== 'circle') return null;
  return hypot(shape.x - state.rider.pos.x, shape.y - state.rider.pos.y);
}
/** True where his centre lies in a round pool. */
function standsIn(state: State, h: Hazard): boolean {
  const far = farOf(state, h);
  return far !== null && h.shape.kind === 'circle' && far <= h.shape.r;
}

/** A pool as the watch writes it: everything of it the rise might move. */
interface PoolSeen {
  id: number;
  attack: string;
  once: boolean;
  endAt: number;
  /** Its phase, its ticks, its raw, its shape and its mark, as one text. */
  whole: string;
}
const seenOf = (h: Hazard): PoolSeen => ({
  id: h.id, attack: h.attack, once: h.once, endAt: h.endAt,
  whole: JSON.stringify({ phase: h.phase, liveAt: h.liveAt, endAt: h.endAt, once: h.once, raw: h.raw, shape: h.shape, mark: h.mark }),
});

/** One world tick after the rise. */
interface After {
  tick: number;
  /** The ids of the pools that lie live after it. */
  live: number[];
  /** Of those, the ones his centre lies in. */
  inside: number[];
  hp0: number;
  hp1: number;
  /** The hits that landed in it, by the count of the run. */
  landed: number;
  /** The hits of a mark that were met in it, and those of them turned away (rider.own.kinds). */
  met: number;
  turned: number;
  /** The attacks of the hits told in it. */
  hits: string[];
}

interface PoolRide {
  /** Null where he never fell. */
  fall: { tick: number; live: PoolSeen[]; warned: PoolSeen[]; tells: PoolSeen[] } | null;
  /** Null where he never rose. */
  rise: { tick: number; until: number; live: PoolSeen[]; all: number[] } | null;
  /** The world ticks after the call of his answer, that call's own among them. */
  after: After[];
  rises: number;
}

class PoolRider {
  private readonly kiter: EveryTickRider;
  private readonly at: AtRider;
  /** His health at his last call, and the hardest hit he has taken. */
  private health: number | null = null;
  private hardest = NONE;

  constructor(seed: number) {
    this.kiter = new EveryTickRider(seed);
    this.at = new AtRider(seed);
  }

  inputs(state: State): InputBody[] {
    if (state.run.overlay !== null) return this.kiter.inputs(state);
    const now = state.rider.hp;
    if (this.health !== null && this.health - now > this.hardest) this.hardest = this.health - now;
    this.health = now;
    let aim: Hazard | undefined;
    let near = NONE;
    for (const h of state.hazards) {
      if (!lies(h)) continue;
      const far = farOf(state, h);
      if (far === null || (aim !== undefined && far >= near)) continue;
      aim = h;
      near = far;
    }
    if (state.stats.rises > NONE) return aim === undefined ? this.at.inputs(state) : this.into(state, aim, near);
    const low = this.hardest > NONE && now <= this.hardest;
    return low && aim === undefined ? this.kiter.inputs(state) : this.at.inputs(state);
  }

  /** To the pool's middle; well inside it he stands. `+ 0` as the bed's riders do: no minus zero goes into an input. */
  private into(state: State, h: Hazard, far: number): InputBody[] {
    if (h.shape.kind !== 'circle' || far + far <= h.shape.r) return [{ type: 'steer', x: NONE, y: NONE }];
    const from = state.rider.pos;
    return [{ type: 'steer', x: Math.round(((h.shape.x - from.x) / far) * STEER_GRID) + NONE, y: Math.round(((h.shape.y - from.y) / far) * STEER_GRID) + NONE }];
  }
}

type Kinds = Record<string, { met: number; turned: number }>;
function metOf(state: State): { met: number; turned: number } {
  const kinds = (state.rider.own as unknown as { kinds: Kinds }).kinds;
  let met = NONE;
  let turned = NONE;
  for (const k of Object.values(kinds)) {
    met += k.met;
    turned += k.turned;
  }
  return { met, turned };
}

function ride(view: Partial<RunStart>, seed: number, id: LevelId): PoolRide {
  // A level after the bed's own is ridden by a save that has ridden before (tests/sim/integration/level-ride.ts).
  const begun: RunStart = { ...start, ...view, level: id, firstRun: false, purchases: { ...start.purchases, revive: true } };
  const sim = createSim(begun, seed, 'computer', buildModules());
  const length = ticksOf(data.level(id).lengthS);
  const rider = new PoolRider(seed);
  const out: PoolRide = { fall: null, rise: null, after: [], rises: NONE };
  // A ride ends with its run or at its stop below; the cap is the bed's own, twice the level's length.
  const cap = length + length;
  for (let n = NONE; n < cap && sim.state.run.end === null; n++) {
    const before = sim.state;
    const prompt = before.run.overlay !== null && before.run.overlay.kind === 'revive';
    const hp0 = before.rider.hp;
    const hits0 = before.stats.hitsTaken;
    const met0 = metOf(before);
    const sent = !prompt ? rider.inputs(before) : before.run.gateTick < before.run.overlay!.inputFrom ? [] : [RISE];
    const report = sim.step(sent);
    const state = sim.state;
    if (out.fall === null && hp0 > NONE && state.rider.hp <= NONE) {
      out.fall = { tick: state.clock.tick, live: state.hazards.filter(lies).map(seenOf), warned: state.hazards.filter(warned).map(seenOf), tells: state.hazards.filter((h) => h.phase === 'tell').map(seenOf) };
    }
    const rose = out.rise === null && state.stats.rises > NONE;
    if (rose) {
      out.rise = { tick: state.clock.tick, until: state.rider.reviveSafetyUntil, live: state.hazards.filter(lies).map(seenOf), all: state.hazards.filter((h) => h.phase !== 'spent').map((h) => h.id) };
    }
    out.rises = state.stats.rises;
    if (out.rise !== null && report.worldTick) {
      const met1 = metOf(state);
      const live = state.hazards.filter(lies);
      out.after.push({
        tick: state.clock.tick, live: live.map((h) => h.id), inside: live.filter((h) => standsIn(state, h)).map((h) => h.id),
        hp0, hp1: state.rider.hp, landed: state.stats.hitsTaken - hits0, met: met1.met - met0.met, turned: met1.turned - met0.turned,
        hits: report.events.filter((e): e is Extract<SimEvent, { type: 'riderHit' }> => e.type === 'riderHit').map((e) => e.attack),
      });
      // THE STOP: past the safety and past the end of every pool of his fall nothing more is asked.
      const last = out.fall === null ? NONE : out.fall.live.reduce((most, p) => Math.max(most, p.endAt), NONE);
      if (state.clock.tick > out.rise.until && state.clock.tick > last) break;
    }
    // A stop a right game never meets: a rise beyond the data's charges.
    if (out.rises > CHARGES) break;
  }
  return out;
}

/**
 * The world tick on which a pool that lands once landed its hit: a hit of its attack is told and lands, he
 * stood in it on the tick before, and it lies no more. Undefined where it never did.
 */
function hitOf(r: PoolRide, pool: PoolSeen): After | undefined {
  return r.after.find((t, i) => {
    const before = r.after[i - ONCE];
    return t.tick <= pool.endAt && t.landed > NONE && t.hits.includes(pool.attack) && !t.live.includes(pool.id) && before !== undefined && before.inside.includes(pool.id);
  });
}

const shown = (faults: readonly string[]): string => `${faults.length} such; the first: ${faults.slice(NONE, SHOWN).join('; ')}`;

describe.each(VIEWS)('O3361: a pool that can hurt at a knight\'s fall and inside his safety, on the real loop (GAME-PLAN-exact-rules.md l.95, G2); %s', (_name, view) => {
  /** Each ride is ridden once, by the first clause that asks for it. */
  const ridden = new Map<string, PoolRide>();
  function rides(): { name: string; r: PoolRide }[] {
    const named = Object.values(views.landRuleNames.byLand).find((e) => strings[e.key] === RULE)!;
    const land = data.tables.levels.find((l) => l.number === named.number)!;
    const ids: LevelId[] = land.levels.map((row) => levelId({ land: land.number, level: row.level }));
    return ids.flatMap((id) => BED_SEEDS.map((seed) => {
      const name = `${id}, seed ${seed}`;
      let r = ridden.get(name);
      if (r === undefined) {
        r = ride(view, seed, id);
        ridden.set(name, r);
      }
      return { name, r };
    }));
  }
  /** The rides on which he fell and rose, with the pools that lay live at his fall. */
  function met(): { name: string; r: PoolRide; fall: NonNullable<PoolRide['fall']>; rise: NonNullable<PoolRide['rise']> }[] {
    return rides().flatMap(({ name, r }) => (r.fall !== null && r.rise !== null && r.fall.live.length > NONE ? [{ name, r, fall: r.fall, rise: r.rise }] : []));
  }

  it('(1) the modules of the rides are the real ones, and the data gives a charge and a safety', () => {
    // Every module of the registry is its builder's own: none is the contract's stub.
    expect(realModules()).toEqual([...MODULE_NAMES]);
    expect(CHARGES).toBeGreaterThan(NONE);
    expect(SAFE).toBeGreaterThan(NONE);
  });

  it('(2) THE MEETING: every knight falls and rises once; on one ride at least a pool that can hurt, and lands once, lies live at his fall with life left', () => {
    const faults: string[] = [];
    for (const { name, r } of rides()) if (r.fall === null || r.rise === null) faults.push(`${name}: ${r.fall === null ? 'he never fell' : 'he never rose'}`);
    expect(faults, shown(faults)).toEqual([]);
    const once = met().filter(({ fall }) => fall.live.some((p) => p.once && p.endAt > fall.tick));
    expect(once.length, 'no knight fell beside a live pool that can hurt: the clauses after this one hold nothing').toBeGreaterThan(NONE);
  });

  it('(3) G2, "existing pools keep their remaining lives": each pool that can hurt and lay live at his fall lies after the call of his answer as it lay: live, with its end, its shape and its mark', () => {
    const faults: string[] = [];
    for (const { name, fall, rise } of met()) {
      for (const pool of fall.live) {
        // The call of his answer may ride one world tick: a pool whose end is that tick is past its life.
        if (pool.endAt <= rise.tick) continue;
        const now = rise.live.find((p) => p.id === pool.id);
        if (now === undefined) faults.push(`${name}: the pool ${pool.id} (${pool.attack}), ${pool.endAt - fall.tick} ticks from its end at his fall, is off the field after his rise`);
        else if (now.whole !== pool.whole) faults.push(`${name}: the pool ${pool.id} was ${pool.whole} and is ${now.whole}`);
      }
    }
    expect(met().length).toBeGreaterThan(NONE);
    expect(faults, shown(faults)).toEqual([]);
  });

  it('(4) G2, "keep their remaining lives": each such pool lies on every world tick after his rise that is before its end, unless its own one hit has landed; on none past its end; on one ride at least he outlives one', () => {
    const faults: string[] = [];
    const outlived: string[] = [];
    for (const { name, r, fall } of met()) {
      for (const pool of fall.live) {
        // A pool that lands once is off the field from the tick its hit is told (ENEMIES-behaviours.md l.553, "Graze once").
        const hit = pool.once ? hitOf(r, pool) : undefined;
        const gone = r.after.find((t) => t.tick < pool.endAt && (hit === undefined || t.tick < hit.tick) && !t.live.includes(pool.id));
        const late = r.after.find((t) => t.tick > pool.endAt && t.live.includes(pool.id));
        if (gone !== undefined) faults.push(`${name}: the pool ${pool.id} is off the field at world tick ${gone.tick}, ${pool.endAt - gone.tick} before its end, and no hit of it landed`);
        if (late !== undefined) faults.push(`${name}: the pool ${pool.id} lies yet at world tick ${late.tick}, past its end ${pool.endAt}`);
        if (r.after.some((t) => t.tick > pool.endAt)) outlived.push(`${name}: ${pool.id}`);
      }
    }
    expect(faults, shown(faults)).toEqual([]);
    expect(outlived.length, 'no knight outlived a pool of his fall: the clause holds no end').toBeGreaterThan(NONE);
  });

  it('(5) G2, "harmless to the rider during revive_safety_s": the safety ends no sooner than revive_safety_s after the tick of his fall; on no world tick before it does a hit land or his health fall; on one ride at least he stands there in a live pool of his fall that lands once, and a hit is met and turned away', () => {
    const faults: string[] = [];
    const stood: string[] = [];
    for (const { name, r } of rides()) {
      if (r.rise === null || r.fall === null) continue;
      const { until } = r.rise;
      // The prompt holds the world, so the tick of his rise is the tick of his fall; a hand or a chest that
      // waited starts the safety later, with live play (G2), and never sooner.
      if (until < r.fall.tick + SAFE) faults.push(`${name}: the safety ends at ${until}, sooner than revive_safety_s after his fall at ${r.fall.tick}`);
      // The witness is a pool that lands once: the kind the rise spent, so the kind the safety must now cover.
      const of = r.fall.live.filter((p) => p.once).map((p) => p.id);
      for (const t of r.after) {
        if (t.tick >= until) continue;
        if (t.landed > NONE || t.hp1 < t.hp0) faults.push(`${name}: world tick ${t.tick}, ${until - t.tick} before the safety's end: ${t.landed} hit(s) landed, ${t.hp0} to ${t.hp1}`);
        if (t.inside.some((id) => of.includes(id)) && t.met > NONE && t.turned === t.met) stood.push(`${name}: tick ${t.tick}`);
      }
    }
    expect(faults, shown(faults)).toEqual([]);
    expect(stood.length, 'no knight stood in a live pool of his fall that lands once inside the safety: nothing is shown to be turned away').toBeGreaterThan(NONE);
  });

  it('(6) G2, "before it can harm again"; "Graze once": on one ride at least a pool of his fall that lands once and outlives the safety with him in it lands its hit on a world tick at or after the safety\'s end, and is off the field by that hit', () => {
    const grazed: string[] = [];
    for (const { name, r, fall, rise } of met()) {
      for (const pool of fall.live) {
        if (!pool.once) continue;
        const hit = hitOf(r, pool);
        if (hit !== undefined && hit.tick >= rise.until) grazed.push(`${name}: ${pool.id} at ${hit.tick}`);
      }
    }
    expect(grazed.length, 'no pool of a fall landed its hit after the safety: nothing is shown to harm again').toBeGreaterThan(NONE);
  });

  it('(7) G2, "Clear ... all active tells or marks": nothing that stood in its tell at his fall stands after the call of his answer, a pool that can hurt among it; on one ride at least something stood in its tell at his fall', () => {
    const faults: string[] = [];
    const told: string[] = [];
    for (const { name, r } of rides()) {
      if (r.rise === null || r.fall === null) continue;
      if (r.fall.tells.length > NONE) told.push(`${name}: ${r.fall.tells.length}`);
      for (const h of r.fall.tells) if (r.rise.all.includes(h.id)) faults.push(`${name}: the hazard ${h.id} (${h.attack}), in its tell at his fall, stands after his rise`);
      // Every pool that can hurt and stood in its tell is one of those: held by name, so that the clause says so.
      for (const pool of r.fall.warned) if (!r.fall.tells.some((h) => h.id === pool.id)) faults.push(`${name}: the pool ${pool.id} (${pool.attack}) in its tell is none of the hazards in their tell`);
    }
    expect(faults, shown(faults)).toEqual([]);
    expect(told.length, 'nothing stood in its tell at any fall: the clause holds nothing').toBeGreaterThan(NONE);
  });
});
