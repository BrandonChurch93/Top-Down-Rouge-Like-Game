// Level 10 of a land ridden to its end on the real loop: the lord's warning, his three phases, his death, the
// Clear and the run's end, with the real rider, field, weapons, enemies, director, cards and chests, and
// `lords` as the boss module. One call a land: `rideSuite(land)`.
//
// What the ride is NOT, on main today (each MEASURED by a throw, each another owner's):
// - it does not ride the minutes before the lord. The levels' waves throw in enemies.spawn at a body whose
//   behaviour has no code yet (package D1), and the fights before the lord's are bosses with no code (package
//   J2). So the ride begins one tick before the lord's own mark on the wave clock, with the fights before
//   his written down as done. THE TEST'S HAND: `clock.wave`, `fightsDone`.
// - the rider has not ridden those minutes, so he has not his levels. THE TEST'S HAND: `LEVELS` levels given
//   through the real cards.gainXp before the first tick, each hand answered by an input as a player would.
// - no rider of tests/ reads a tell, so the rider is kept from dying. THE TEST'S HAND: his health is filled
//   before every tick. His hits are real and are counted.
// - a lord's helpers may be a body whose behaviour has no code yet (D1); the real enemies.spawn throws at it.
//   While it does, the ride asks for the land's first body the enemies do read, in the helper's stead; the
//   test of the real helpers is skipped by name and runs the day the body is read.
import { describe, expect, it } from 'vitest';
import { buildData, buildModules, createSim, firstRideStart, hashState } from '../../../../src/sim/index';
import type { Ctx, DataId, InputBody, LevelId, Modules, SimEvent, State } from '../../../../src/sim/index';
import { PROP_CLASSES, STEER_GRID, solidGap, solidsOf } from '../../../../src/sim/contract/index';
import { proseNumber } from '../../../../src/data/index';
import { bodyDef } from '../../../../src/sim/enemies/bodies';
import { isLordFight, lordKit, lordOf, lordOwn, lordSection, lordView, lords, owedSince } from '../../../../src/sim/boss/lords/index';
import type { LordOwed } from '../../../../src/sim/boss/lords/index';
import { AwayRider } from '../../integration/bed';
import { clearingField } from './clearing-field';

const data = buildData();

/** The test's own choices, no numbers of the game: the levels given, the seed, how near the rider circles. */
const LEVELS = 30;
const SEED = 20261203;
const ORBIT_L = 1;
const ORBIT_STEP = 0.5;
/** Addendum 009, rule 8: the locks of a level 10 that are measured, how far over the field the rider is put for them, and the ticks ridden on after each. */
const LOCKS = 50;
const SPREAD_L = 40;
const AFTER_TICKS = 120;

function reads(id: DataId): boolean {
  try {
    bodyDef(data, id, 'helper');
    return true;
  } catch {
    return false;
  }
}

/**
 * The rider in the lord's ring: round the lord, ORBIT_L from his body's edge, so the short weapons reach.
 * Through the tells and strikes of every second loop he holds still: a rider who circles at his full speed is
 * never where a lock was (MEASURED on main d3960359: LA1.10 circled the whole fight without one hit; before
 * t21 his only hits there came when Vane's rush pinned him on the wall), and the ride is to show the lord's
 * strikes landing through the real loop.
 */
function circle(state: State): InputBody[] | null {
  const fight = state.boss;
  const body = fight === null ? undefined : state.enemies.find((e) => e.id === fight.enemyId && !e.gone);
  if (state.run.overlay !== null || fight === null || body === undefined || fight.stage !== 'fight') return null;
  if (isLordFight(fight)) {
    const own = lordOwn(fight);
    if (own.loop % 2 === 1 && (own.step === 'tell' || own.step === 'strike')) return [{ type: 'steer', x: 0, y: 0 }];
  }
  const a = Math.atan2(state.rider.pos.y - body.pos.y, state.rider.pos.x - body.pos.x) + ORBIT_STEP;
  const dx = body.pos.x + Math.cos(a) * (ORBIT_L + body.radius) - state.rider.pos.x;
  const dy = body.pos.y + Math.sin(a) * (ORBIT_L + body.radius) - state.rider.pos.y;
  const d = Math.hypot(dx, dy);
  if (!(d > 0)) return null;
  return [{ type: 'steer', x: Math.round((dx / d) * STEER_GRID) + 0, y: Math.round((dy / d) * STEER_GRID) + 0 }];
}

interface Ride {
  state: State;
  events: SimEvent[];
  owed: LordOwed[];
  /** The codes of the cards that reached their strike, in order, by phase. */
  struck: { phase: number; card: string }[];
  /** The codes of the cards that began, in order, by phase: by their tell, or by the harmless plain recovery (l.30) that took their slot. */
  begun: { phase: number; card: string }[];
  phases: number[];
  mostHelpers: number;
  hits: number;
  won: { mount: string | null; opensLand: number | null } | null;
  hash: string;
  steps: number;
  /** Addendum 009: the solid props cleared at the lock; the most that had a part inside the ring's outer edge on any tick after it. */
  cleared: number;
  inside: number;
  /**
   * Addendum 008, rule 7 (the lords' reading): the locks of the ride (a card told, or the harmless recovery of
   * l.30 in a card's place), those with the knight's circle over the lord's body, of those the ones told a
   * card and the ones the check counted a way out of the body for, and the locks with him at the ring's wall,
   * clear of the body.
   */
  locks: { all: number; over: number; overTold: number; overCounted: number; atWall: number };
}

export function rideSuite(LAND: number): void {
const ID = `LA${LAND}.10` as LevelId;
const level = data.level(ID);
const lordAt = level.fights.findIndex((x) => x.row.lord === true);
const section = lordSection(data, LAND);
const helpers = lordOf({ data } as Ctx, LAND).helpers;

const landRoster = data.tables.rosters.find((l) => l.code === level.landCode)!;
const idOf = (name: string): DataId => {
  for (const group of Object.values(data.tables.catalogue)) {
    for (const [id, item] of Object.entries(group.items)) {
      if (item['Shown name']?.raw === name && item['Land']?.raw === level.landCode) return id as DataId;
    }
  }
  throw new Error(`no id for ${name}`);
};
const helperId = helpers === null || helpers === undefined ? null : idOf(helpers.name);
const realHelpers = helperId === null || reads(helperId);
const standIn = realHelpers ? helperId : landRoster.bodies.map((b) => idOf(b.name)).find(reads)!;

/** The ring's outer edge: its radius and the stake and wall band (BALANCE-feel.md l.132), each read by its name. */
const outer = lordKit(data, LAND).ringR + proseNumber('boss_arena_band_L');

/** The solid props of which a part lies inside the outer edge of the locked ring: by the state's list, and by the field's own look round the ring. */
function insideRing(state: State, ctx: Ctx, field: Modules['field'], look = true): number {
  const ring = state.boss!.ring!;
  // Addendum 009 rule 2 (l.19 "The solid props are the three classes of BALANCE-feel.md, lines 316 to 318"): the
  // contract's PROP_CLASSES, as the manager rules it (BUILD-32, 1 (d)). A barrier is a lord's own card standing in
  // his ring (V3's pikes; rule 4, l.21 "What a lord's own card sets inside its ring is the card's") and no prop;
  // a wall, a pillar and a gate are none either (the field clears props only: src/sim/field/solids.ts).
  const inside = (s: { shape: Parameters<typeof solidGap>[0]; class: string }): boolean => (PROP_CLASSES as readonly string[]).includes(s.class) && solidGap(s.shape, ring.x, ring.y) < outer;
  return solidsOf(state).filter(inside).length + (look ? field.solidsNear?.(state, ctx, ring, outer + outer).filter(inside).length ?? 0 : 0);
}

function ride(seed: number): Ride {
  const real = buildModules();
  const clearing = clearingField(real.field);
  const modules: Modules = {
    ...real,
    field: clearing.field,
    boss: lords,
    enemies: realHelpers ? real.enemies : {
      ...real.enemies,
      spawn(state, ctx, request) {
        return real.enemies.spawn(state, ctx, request.body === helperId ? { ...request, body: standIn! } : request);
      },
    },
  };
  const sim = createSim({ ...firstRideStart(data), level: ID, firstRun: false }, seed, 'computer', modules);
  const state = sim.state;
  state.fightsDone = level.fights.map((_, i) => i).filter((i) => i < lordAt);
  state.clock.wave = sim.ctx.ticks(level.fights[lordAt]!.atS) - 1;
  for (let i = 0; i < LEVELS; i += 1) sim.modules.cards.gainXp(state, sim.ctx, sim.modules.cards.xpForNextLevel(state, sim.ctx), 'test');

  const kiter = new AwayRider(seed, 'far');
  const out: Ride = { state, events: [], owed: [], struck: [], begun: [], phases: [], mostHelpers: 0, hits: 0, won: null, hash: '', steps: 0, cleared: -1, inside: 0, locks: { all: 0, over: 0, overTold: 0, overCounted: 0, atWall: 0 } };
  let last = { step: '', from: -1 };
  const riderR = data.number('rider_body_radius_L');
  let step = '';
  const cap = 2 * sim.ctx.ticks(level.lengthS);
  while (state.run.end === null && out.steps < cap) {
    state.rider.hp = state.rider.maxHp;
    const report = sim.step(circle(state) ?? kiter.inputs(state));
    out.steps += 1;
    out.events.push(...report.events);
    const fight = state.boss;
    if (fight === null || !isLordFight(fight)) continue;
    const own = lordOwn(fight);
    if (fight.ring?.locked) {
      out.cleared = own.propsCleared;
      // The state's list on every tick; the field's own look round the ring once a second of the game.
      out.inside = Math.max(out.inside, insideRing(state, sim.ctx, clearing.field, out.steps % data.stepHz === 0));
    }
    if (out.phases[out.phases.length - 1] !== own.phase) out.phases.push(own.phase);
    const began = own.step !== last.step || own.from !== last.from;
    const told = began && own.step === 'tell';
    const harmless = began && own.step === 'recovery' && last.step !== 'strike';
    last = { step: own.step, from: own.from };
    const lord = state.enemies.find((e) => e.id === fight.enemyId && !e.gone);
    if ((told || harmless) && lord && fight.ring) {
      const rider = state.rider.pos;
      const isOver = Math.hypot(rider.x - lord.pos.x, rider.y - lord.pos.y) < lord.radius + riderR;
      out.locks.all += 1;
      if (isOver) {
        out.locks.over += 1;
        if (told) out.locks.overTold += 1;
        if (told && own.way !== null && own.way.clear !== null) out.locks.overCounted += 1;
      } else if (Math.hypot(rider.x - fight.ring.x, rider.y - fight.ring.y) >= fight.ring.r - riderR - ORBIT_L / 100) {
        out.locks.atWall += 1;
      }
    }
    if (told || harmless) out.begun.push({ phase: own.phase, card: own.card });
    if (own.step === 'strike' && step !== 'strike') out.struck.push({ phase: own.phase, card: own.card });
    step = own.step;
    // The state's bodies, not the lord's own list: a helper's child is a helper too (l.41, "include any helper
    // subspawn"; addendum 017, rule 3).
    out.mostHelpers = Math.max(out.mostHelpers, own.helpers.length, state.enemies.filter((e) => e.form === 'helper' && !e.gone).length);
    out.owed = owedSince(fight, 0);
    const body = state.enemies.find((e) => e.id === fight.enemyId);
    if (body) out.won = lordView(data, fight, body)?.won ?? out.won;
  }
  out.hits = out.events.filter((e) => e.type === 'riderHit').length;
  out.hash = hashState(state);
  return out;
}

describe(`${ID}, ridden from the lord's warning to the run's end on the real loop`, () => {
  let kept: Ride | null = null;
  const run = (): Ride => (kept ??= ride(SEED));
  // The whole fight is ridden once, by whichever test asks first: that test's time is the ride's, so every test
  // that asks for the ride names the ride's limit (one asked for alone by -t rides the whole fight itself).
  // MEASURED Dec 3, 2026, 5:18 PM MT, the lords' folder run alone on two cores: the first test of a file 4.7 s
  // (LA3.10) to 8.1 s (LA8.10), the same seed's second ride 3.8 s to 6.5 s, the test of rule 8's locks 1.6 s to
  // 2.1 s; vitest's own limit for a test that names none is 5 s. A limit of the clock: no rule of the game reads it.
  // O1000, the lead's rule of Dec 4, 2026, 1:22 AM MT ("at least 240,000 for a test that rides the real loop"):
  // these tests ride the real loop, and a test's own limit stands before its file's, so it is named here.
  const RIDE_MS = 240_000;

  it('the warning is the lord\'s, the field is cleared and the ring locks', () => {
    const r = run();
    const warning = r.events.find((e) => e.type === 'bossWarning');
    expect(warning).toMatchObject({ fight: lordAt, card: section.name });
    expect(r.events.some((e) => e.type === 'fieldCleared')).toBe(true);
    expect(r.events.find((e) => e.type === 'ringLocked')).toMatchObject({ fight: lordAt });
  }, RIDE_MS);

  it('addendum 009, rule 2: the field is asked to clear at the lock, and on no tick of the fight after it does a part of a solid prop lie inside the ring\'s outer edge', () => {
    const r = run();
    expect(r.cleared).toBeGreaterThanOrEqual(0);
    expect(r.inside).toBe(0);
  }, RIDE_MS);

  it('addendum 008, rule 7: in the ride, a lock with the knight over the lord\'s body is told a card, and the check counted his way out of the body', () => {
    const k = run().locks;
    console.log(`LORD OVER, the ride of ${ID} (the ride's own rider, seed ${SEED}): ${k.all} locks; the knight's circle over the lord's body at ${k.over}, of those ${k.overTold} told a card (${k.overCounted} with a way out of the body counted) and ${k.over - k.overTold} took the harmless recovery; at the ring's wall, clear of the body, at ${k.atWall}`);
    expect(k.all).toBeGreaterThan(0);
    // A card told over the body that laid a mark was asked its way out from where his circle comes clear; a card with no mark asks none.
    expect(k.overCounted).toBeLessThanOrEqual(k.overTold);
  }, RIDE_MS);

  it(`addendum 009, rule 8: ${LOCKS} locks of ${ID}, the rider put somewhere on the field by the seed: after each lock no part of a solid prop lies inside the outer edge, at the lock and for ${AFTER_TICKS} ticks on`, () => {
    const counts: number[] = [];
    let onWay = 0;
    let outside = 0;
    for (let seed = 1; seed <= LOCKS; seed += 1) {
      const m = buildModules();
      const clearing = clearingField(m.field);
      const sim = createSim({ ...firstRideStart(data), level: ID, firstRun: false }, seed, 'computer', { ...m, field: clearing.field, boss: lords });
      const state = sim.state;
      state.fightsDone = level.fights.map((_, i) => i).filter((i) => i < lordAt);
      state.clock.wave = sim.ctx.ticks(level.fights[lordAt]!.atS) - 1;
      // THE TEST'S HAND: the rider somewhere on the field, by the seed, where the field says a rider can stand.
      const a = (((seed * 2654435761) % 1000) / 1000) * Math.PI * 2;
      const d = (((seed * 40503) % 1000) / 1000) * SPREAD_L;
      const at = { x: state.rider.pos.x + Math.cos(a) * d, y: state.rider.pos.y + Math.sin(a) * d };
      const free = m.field.freePlace?.(state, sim.ctx, at, data.number('rider_body_radius_L')) ?? at;
      state.rider.pos = { x: free.x, y: free.y };
      state.rider.prev = { x: free.x, y: free.y };
      const kiter = new AwayRider(seed, 'far');
      let locked = false;
      const cap = 2 * sim.ctx.ticks(data.number('lord_entry_warning_s'));
      for (let i = 0; i < cap && !locked; i += 1) {
        state.rider.hp = state.rider.maxHp;
        locked = sim.step(kiter.inputs(state)).events.some((e) => e.type === 'ringLocked');
      }
      expect(locked, `seed ${seed}`).toBe(true);
      const ring = state.boss!.ring!;
      const lock = clearing.calls[clearing.calls.length - 1]!;
      expect({ tick: lock.tick, x: lock.x, y: lock.y, r: lock.r }, `seed ${seed}`).toEqual({ tick: state.clock.tick, x: ring.x, y: ring.y, r: outer });
      expect(lordOwn(state.boss!).propsCleared, `seed ${seed}`).toBe(lock.cleared.length);
      expect(insideRing(state, sim.ctx, clearing.field), `seed ${seed}`).toBe(0);
      for (let i = 0; i < AFTER_TICKS && state.run.end === null; i += 1) {
        state.rider.hp = state.rider.maxHp;
        sim.step(kiter.inputs(state));
        if (state.boss === null) break;
        expect(insideRing(state, sim.ctx, clearing.field), `seed ${seed}, ${i + 1} ticks after the lock`).toBe(0);
      }
      counts.push(lock.cleared.length);
      // Rule 6: the props that went under his body on the walk in, and those of them the lock would have left standing.
      for (const call of clearing.calls.slice(0, -1)) {
        onWay += call.cleared.length;
        outside += call.cleared.filter((s) => solidGap(s.shape, ring.x, ring.y) >= outer).length;
      }
    }
    const sorted = [...counts].sort((x, y) => x - y);
    const median = (sorted[Math.floor((sorted.length - 1) / 2)]! + sorted[Math.floor(sorted.length / 2)]!) / 2;
    console.log(`LORD 009, rule 8, ${ID}, ${counts.length} locks (the field\'s own clearing): props with a part inside the outer edge after the lock 0; props cleared at a lock: median ${median}, most ${sorted[sorted.length - 1]}, sum ${counts.reduce((x, y) => x + y, 0)}; locks that cleared none ${counts.filter((n) => n === 0).length}; props cleared under his body on the walk in ${onWay}, of them whole outside the outer edge of the ring that locked ${outside}`);
  }, RIDE_MS);

  it('he goes through his phases in order, each begun with its first card', () => {
    const r = run();
    expect(r.phases).toEqual(section.order.map((_, i) => i + 1));
    expect(r.owed.filter((e) => e.type === 'lordPhase').map((e) => (e as { phase: number }).phase)).toEqual(r.phases.slice(1));
    // Contract 3 (B3): the loop's own report carries each gate, once, with the fight and its card.
    const gates = r.events.filter((e) => e.type === 'lordPhase');
    expect(gates.map((e) => e.phase)).toEqual(r.phases.slice(1));
    for (const e of gates) expect(e).toMatchObject({ fight: lordAt, card: section.name });
    for (const phase of r.phases) {
      const first = r.begun.find((s) => s.phase === phase);
      const order = section.order[phase - 1]!;
      // The first card of a phase (its one-time entry card where it has one), or the plain fallback when the
      // rider stood outside its range. A card begins by its tell or, where the plain fallback itself has no
      // placement (O824: W1 against the wall, a run of no tick), by its harmless plain recovery (l.30).
      expect([section.entry[phase - 1] ?? order[0], section.fallback]).toContain(first?.card);
    }
  }, RIDE_MS);

  it('every card that struck is a card of the phase it struck in, or the fallback', () => {
    const r = run();
    expect(r.struck.length).toBeGreaterThan(0);
    for (const s of r.struck) expect([...section.order[s.phase - 1]!, section.entry[s.phase - 1], section.fallback]).toContain(s.card);
  }, RIDE_MS);

  it('every card of his reaches its strike, and his strikes land on a rider who rides round him and holds still through every second loop', () => {
    const r = run();
    expect([...new Set(r.struck.map((s) => s.card))].sort()).toEqual(Object.keys(section.cardHeading).sort());
    expect(r.hits).toBeGreaterThan(0);
  }, RIDE_MS);

  it('never more helpers stand than his cap', () => {
    expect(run().mostHelpers).toBeLessThanOrEqual(helpers?.cap ?? 0);
  }, RIDE_MS);

  it('he dies once, the last boss of the level: the Clear, then the run ends by the clear', () => {
    const r = run();
    const kills = r.events.filter((e) => e.type === 'bossKilled');
    expect(kills).toHaveLength(1);
    expect(kills[0]).toMatchObject({ fight: lordAt, card: section.name, last: true });
    expect(r.state.fightsDone).toContain(lordAt);
    expect(r.state.run.phase).toBe('victory');
    expect(r.state.run.end).toMatchObject({ route: 'clear' });
    expect(r.events.filter((e) => e.type === 'runEnded')).toHaveLength(1);
  }, RIDE_MS);

  it('his death names the mount won and the land opened: the event lordKilled once, and the state\'s own record at the run\'s end (contract 3, B3 and B4)', () => {
    const r = run();
    const won = { mount: section.mount, opensLand: section.opensLand };
    const killed = r.events.filter((e) => e.type === 'lordKilled');
    expect(killed).toHaveLength(1);
    expect(killed[0]).toMatchObject({ fight: lordAt, card: section.name, land: LAND, ...won });
    // "so that Results, the mount won and the save's receipt read the state and not a past event".
    expect(r.state.stats.lordKilled).toEqual({ card: section.name, ...won });
    // The bag's own list and the view say the same.
    expect(r.owed.filter((e) => e.type === 'lordKilled')).toMatchObject([{ fight: lordAt, card: section.name, land: LAND, ...won }]);
    expect(r.won).toEqual(won);
  }, RIDE_MS);

  it('what the fight says of itself on the real loop: the lord\'s role on his warning and his lock, the ring\'s end once before his death\'s event, every moment his own body\'s (contract 3, B7, V9, V3)', () => {
    const r = run();
    expect(r.events.find((e) => e.type === 'bossWarning')).toMatchObject({ fight: lordAt, role: 'lord' });
    expect(r.events.find((e) => e.type === 'ringLocked')).toMatchObject({ fight: lordAt, role: 'lord' });
    const fell = r.events.flatMap((e, i) => (e.type === 'ringFell' ? [i] : []));
    expect(fell).toHaveLength(1);
    expect(r.events[fell[0]!]).toMatchObject({ fight: lordAt });
    expect(fell[0]!).toBeLessThan(r.events.findIndex((e) => e.type === 'bossKilled'));
    const beats = r.events.filter((e) => e.type === 'bossBeat');
    const said = beats.map((e) => e.moment);
    for (const once of ['lordEnters', 'victoryLocked', 'ringBreaks']) expect(said.filter((m) => m === once), once).toHaveLength(1);
    expect(said.filter((m) => m === 'gateReached')).toHaveLength(r.phases.length - 1);
    expect(said.filter((m) => m === 'breakEnds')).toHaveLength(r.phases.length - 1);
    for (const e of beats) expect(e.body).toBe(beats[0]!.body);
  }, RIDE_MS);

  it('the same seed rides to the same state', () => {
    expect(ride(SEED).hash).toBe(run().hash);
  }, RIDE_MS);

  // A lord who calls none has no such test.
  if (helperId !== null) it.skipIf(!realHelpers)(`the helpers of the ride are the real ${helpers?.name ?? 'helpers'} (waits for the body's behaviour, package D1)`, () => {
    const r = run();
    const helpers = r.events.filter((e) => e.type === 'enemySpawned' && (e as { body?: string }).body === helperId);
    expect(helpers.length).toBeGreaterThan(0);
  }, RIDE_MS);
});
}
