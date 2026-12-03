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
import { STEER_GRID } from '../../../../src/sim/contract/index';
import { bodyDef } from '../../../../src/sim/enemies/bodies';
import { isLordFight, lordOf, lordOwn, lordSection, lordView, lords, owedSince } from '../../../../src/sim/boss/lords/index';
import type { LordOwed } from '../../../../src/sim/boss/lords/index';
import { AwayRider } from '../../integration/bed';

const data = buildData();

/** The test's own choices, no numbers of the game: the levels given, the seed, how near the rider circles. */
const LEVELS = 30;
const SEED = 20261203;
const ORBIT_L = 1;
const ORBIT_STEP = 0.5;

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
  phases: number[];
  mostHelpers: number;
  hits: number;
  won: { mount: string | null; opensLand: number | null } | null;
  hash: string;
  steps: number;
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

function ride(seed: number): Ride {
  const real = buildModules();
  const modules: Modules = {
    ...real,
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
  const out: Ride = { state, events: [], owed: [], struck: [], phases: [], mostHelpers: 0, hits: 0, won: null, hash: '', steps: 0 };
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
    if (out.phases[out.phases.length - 1] !== own.phase) out.phases.push(own.phase);
    if (own.step === 'strike' && step !== 'strike') out.struck.push({ phase: own.phase, card: own.card });
    step = own.step;
    out.mostHelpers = Math.max(out.mostHelpers, own.helpers.length);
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

  it('the warning is the lord\'s, the field is cleared and the ring locks', () => {
    const r = run();
    const warning = r.events.find((e) => e.type === 'bossWarning');
    expect(warning).toMatchObject({ fight: lordAt, card: section.name });
    expect(r.events.some((e) => e.type === 'fieldCleared')).toBe(true);
    expect(r.events.find((e) => e.type === 'ringLocked')).toMatchObject({ fight: lordAt });
  });

  it('he goes through his phases in order, each begun with its first card', () => {
    const r = run();
    expect(r.phases).toEqual(section.order.map((_, i) => i + 1));
    expect(r.owed.filter((e) => e.type === 'lordPhase').map((e) => (e as { phase: number }).phase)).toEqual(r.phases.slice(1));
    for (const phase of r.phases) {
      const first = r.struck.find((s) => s.phase === phase);
      const order = section.order[phase - 1]!;
      // The first card of a phase (its one-time entry card where it has one), or the plain fallback when the
      // rider stood outside its range.
      expect([section.entry[phase - 1] ?? order[0], section.fallback]).toContain(first?.card);
    }
  });

  it('every card that struck is a card of the phase it struck in, or the fallback', () => {
    const r = run();
    expect(r.struck.length).toBeGreaterThan(0);
    for (const s of r.struck) expect([...section.order[s.phase - 1]!, section.entry[s.phase - 1], section.fallback]).toContain(s.card);
  });

  it('every card of his reaches its strike, and his strikes land on a rider who rides round him and holds still through every second loop', () => {
    const r = run();
    expect([...new Set(r.struck.map((s) => s.card))].sort()).toEqual(Object.keys(section.cardHeading).sort());
    expect(r.hits).toBeGreaterThan(0);
  });

  it('never more helpers stand than his cap', () => {
    expect(run().mostHelpers).toBeLessThanOrEqual(helpers?.cap ?? 0);
  });

  it('he dies once, the last boss of the level: the Clear, then the run ends by the clear', () => {
    const r = run();
    const kills = r.events.filter((e) => e.type === 'bossKilled');
    expect(kills).toHaveLength(1);
    expect(kills[0]).toMatchObject({ fight: lordAt, card: section.name, last: true });
    expect(r.state.fightsDone).toContain(lordAt);
    expect(r.state.run.phase).toBe('victory');
    expect(r.state.run.end).toMatchObject({ route: 'clear' });
    expect(r.events.filter((e) => e.type === 'runEnded')).toHaveLength(1);
  });

  it('his death names the mount won and the land opened (the seam: lordKilled)', () => {
    const r = run();
    const killed = r.owed.filter((e) => e.type === 'lordKilled');
    expect(killed).toHaveLength(1);
    expect(killed[0]).toMatchObject({ fight: lordAt, card: section.name, land: LAND, mount: section.mount, opensLand: section.opensLand });
    expect(r.won).toEqual({ mount: section.mount, opensLand: section.opensLand });
  });

  it('the same seed rides to the same state', () => {
    expect(ride(SEED).hash).toBe(run().hash);
  });

  // A lord who calls none has no such test.
  if (helperId !== null) it.skipIf(!realHelpers)(`the helpers of the ride are the real ${helpers?.name ?? 'helpers'} (waits for the body's behaviour, package D1)`, () => {
    const r = run();
    const helpers = r.events.filter((e) => e.type === 'enemySpawned' && (e as { body?: string }).body === helperId);
    expect(helpers.length).toBeGreaterThan(0);
  });
});
}
