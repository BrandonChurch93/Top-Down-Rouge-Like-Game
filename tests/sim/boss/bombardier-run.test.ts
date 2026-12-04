// THE RUN OF THE GREAT BARREL, measured (the manager's ruling BUILD-28 of Dec 3, 2026, 7:47 AM MT, 3b: "the
// same four riders on the new run; and a rider who rides into its way while it runs (does it pass him, turn
// or stop), so that I know whether the rider's job of l.414 can be done by riding at all").
//
// The plan: game-plan/ENEMIES-bosses.md l.406 to l.415 (card Bo4, Great Barrel: "sets it down and slaps the
// lid; then it runs away at Run", l.410; "If it is still inside the ring when it bursts, it takes its own
// blast", l.412; "leave the ring, and if possible keep the Bombardier inside it", l.414), and l.362 (its
// ride: the band it keeps, the length it flees within, its share and its stun).
//
// THREE MEASURES, a printed line each rider:
//  1. THE ROLE ALONE, as the measure of the run before was taken (work/reports/boss_roles_builder.md,
//     BOMBARDIER 2, "the line of truth"): the stronger Bombardier with the kit the data makes, the riders of
//     that table, put where the measure says on each tick, so many Great Barrels a rider.
//  2. THE REAL LOOP with every real module, on fights of a stronger Bombardier of the data: a rider who
//     stands in the ring's middle, and two who ride into its way while it runs and stand there.
//     What its body does at him is read off the ticks: whether its way turned, whether a stride of its run
//     fell short of Run with no wall and no prop at its end, whether it came out past him.
//  4. THE BUILD'S CHILL in the real loop (the lead's order of Dec 3, 2026, 8:36 AM MT: "whether the build's
//     Chill reaches a running Bombardier in a real fight is UNKNOWN: measure it when a weapon with Chill
//     can be put in a role ride, one line"): the Frost Horn laid into the build at its first rank and at
//     the rank cap, a rider who rides to its side and turns the horn at it.
//  3. WHAT DOES KEEP IT INSIDE in the role alone: the share of its speed (Enemy.slowMult, the weapons'
//     slow) at which it is first caught, from a barrel set at the ring's middle and from one set where the
//     data's band puts it against a rider in the middle.
//
// No rider here is a player's: these are the measure's hands. The rider's health is filled on every tick
// and so is the Bombardier's, so that a fight is ridden for as many barrels as the measure asks. Every
// number of the game is read by its name from the data; the counts of barrels, seeds and steps of a search
// are the measure's own.
import { describe, expect, it, vi } from 'vitest';
// THE TIME LIMIT of every test of this file that names none of its own, in milliseconds: a named number of
// the file's own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT, and his word of 3:17 AM MT: no test file
// stands on vitest's own 5,000). Its ground: such a test rides a fixture, well under a second alone, and a
// whole run on two cores has made a file many times slower. No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });
import { STEER_GRID, buildData, buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import type { LevelId, State } from '../../../src/sim/index';
import { levels } from '../../../src/data/index';
import { settingNumber } from '../../../src/data/settings';
import type { Vec } from '../../../src/sim/contract/index';
import { bombardier, bombardierOwn } from '../../../src/sim/boss/bombardier';
import type { BombardierKit } from '../../../src/sim/boss/bombardier';
import { at, fightOf, rideTo, roleFixture, tick } from './role-helpers';
import type { RoleFixture } from './role-helpers';
import { EveryTickRider } from '../integration/bed';
import type { BedRider } from '../integration/bed';

const data = buildData();

/** The measure's own choices, no numbers of the game. */
const ALL = process.env['BOMBARDIER_RUN'] === 'all';
const BARRELS = 12;
const SEEDS = ALL ? 3 : 1;
const SEARCH = 12;
/**
 * The time limits, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT: a named number of the
 * test's own, at least 240,000 for a test that rides the real loop, at least 60,000 for one that reads a
 * carried file).
 * The two of the role alone ride no loop and are given as much; the two of the fights ride the real loop.
 */
const STAND_MS = 300_000;
const SHARES_MS = 300_000;
const FIGHTS_MS = 900_000;
const CHILL_MS = 900_000;
/** A hair, for the comparisons of lengths: no number of the game. */
const HAIR = 1 / 1_000_000;

const RIDER_R = data.number('rider_body_radius_L');
const RIDE_LS = data.number('knight_ride_speed_L_s');
const far = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);

type F = RoleFixture<BombardierKit>;

// ---------------------------------------------------------------------------------------------------
// 1. The role alone

type Alone = 'stands still in the ring\'s middle' | 'circles the Bombardier in the middle of its band, at the ride speed' | 'circles the ring\'s middle at that length, at the ride speed'
  | 'stands at the ring\'s wall, across from where it starts' | 'stands at the ring\'s wall, a quarter round from where it starts';
const ALONE: Alone[] = [
  'stands still in the ring\'s middle', 'circles the Bombardier in the middle of its band, at the ride speed', 'circles the ring\'s middle at that length, at the ride speed',
  'stands at the ring\'s wall, across from where it starts', 'stands at the ring\'s wall, a quarter round from where it starts',
];

interface Count {
  set: number;
  caught: number;
  /** At each burst: how far its hurt circle stood clear of the barrel's ring (under nought: caught). */
  clear: number[];
}

/** The barrels of the fight as they stand after a tick: each counted once when it locks and once when it bursts. */
function watcher(): { count: Count; see(blasts: ReturnType<typeof bombardierOwn>['blasts'], body: { pos: Vec; hurtRadius: number }): void } {
  const count: Count = { set: 0, caught: 0, clear: [] };
  const seen = new Set<number>();
  const judged = new Set<number>();
  return {
    count,
    see(blasts, body) {
      for (const b of blasts) {
        if (b.attack !== 'barrel') continue;
        if (!seen.has(b.id)) {
          seen.add(b.id);
          count.set += 1;
        }
        if (b.lit && !judged.has(b.id)) {
          judged.add(b.id);
          if (b.self) count.caught += 1;
          count.clear.push(far(body.pos, b) - b.r - body.hurtRadius);
        }
      }
    },
  };
}

/** The stronger Bombardier of the role's fixture, its kit as the data makes it; the measure asks that the data names its ride. */
function alone(): F {
  const f = roleFixture((frame) => bombardier(frame, []), 'Bombardier', true);
  expect(f.kit.keepFromL, 'bombardier.keep_from_L').not.toBeNull();
  expect(f.kit.keepToL, 'bombardier.keep_to_L').not.toBeNull();
  expect(f.kit.fleeL, 'bombardier.flee_within_L').not.toBeNull();
  return f;
}

/** Ride the role alone until so many Great Barrels have burst; `put` gives the rider's place before each tick. */
function rideAlone(f: F, put: (i: number) => Vec, slow = 1): Count {
  const w = watcher();
  // Long enough for the barrels asked: a limit of the measure, no number of the game.
  const cap = BARRELS * f.ctx.ticks(data.level(fightOf('Bombardier', true).level).lengthS);
  for (let i = 0; i < cap && w.count.clear.length < BARRELS; i += 1) {
    rideTo(f, put(i));
    f.body.hp = f.body.maxHp;
    f.body.slowMult = slow;
    tick(f);
    w.see(bombardierOwn(f.fight).blasts, f.body);
  }
  return w.count;
}

function putOf(f: F, way: Alone): (i: number) => Vec {
  const ring = f.fight.ring!;
  const mid = { x: ring.x, y: ring.y };
  const band = (f.kit.keepFromL! + f.kit.keepToL!) / 2;
  const wall = ring.r - RIDER_R;
  // Where it starts: the fixture lays it by the wall, on the ring's right.
  const start = Math.atan2(f.body.pos.y - ring.y, f.body.pos.x - ring.x);
  const round = (i: number): number => start + Math.PI + (i * RIDE_LS) / band / data.stepHz;
  /** Inside the ring's wall. */
  const kept = (p: Vec): Vec => {
    const d = far(p, mid);
    return d <= wall ? p : { x: mid.x + ((p.x - mid.x) / d) * wall, y: mid.y + ((p.y - mid.y) / d) * wall };
  };
  switch (way) {
    case 'stands still in the ring\'s middle': return () => mid;
    case 'circles the Bombardier in the middle of its band, at the ride speed': return (i) => kept(at(f.body.pos, round(i), band));
    case 'circles the ring\'s middle at that length, at the ride speed': return (i) => at(mid, round(i), band);
    case 'stands at the ring\'s wall, across from where it starts': return () => at(mid, start + Math.PI, wall);
    case 'stands at the ring\'s wall, a quarter round from where it starts': return () => at(mid, start + Math.PI / 2, wall);
  }
}

const least = (list: number[]): string => (list.length === 0 ? 'none' : Math.min(...list).toFixed(2));

describe('the run of the Great Barrel, measured in the role alone (BUILD-28, 3b: "the same four riders on the new run")', () => {
  it(`the stronger Bombardier with the data's kit, ${BARRELS} Great Barrels a rider: the riders who only stand see it caught by none`, () => {
    for (const way of ALONE) {
      const f = alone();
      const c = rideAlone(f, putOf(f, way));
      console.log(`BARREL RUN, the role alone, the rider who ${way}: ${c.set} Great Barrels set, ${c.clear.length} burst, it was caught by ${c.caught}; nearest, its hurt circle stood ${least(c.clear)} L clear of the ring at the burst`);
      expect(c.clear.length, way).toBe(BARRELS);
      // "The words `if possible` make its own blast the rider's prize and not the barrel's habit" (3a).
      // The riders who only stand do nothing to keep it inside.
      if (way.startsWith('stands')) expect(c.caught, way).toBe(0);
    }
  }, STAND_MS);

  it('what does keep it inside, in the role alone: the shares of its speed at which a slowed Bombardier is caught', () => {
    // Slowed over the whole fight by the measure's hand (Enemy.slowMult, the field the weapons' slow writes).
    for (const way of ['stands still in the ring\'s middle', 'stands at the ring\'s wall, across from where it starts'] as Alone[]) {
      const caughtAt = (slow: number): number => {
        const f = alone();
        return rideAlone(f, putOf(f, way), slow).caught;
      };
      expect(caughtAt(1), way).toBe(0);
      /** The largest share of its speed at which so many barrels catch it, by halving: a search of the measure. */
      const largest = (atLeast: number): number => {
        let free = 1;
        let held = 0;
        for (let i = 0; i < SEARCH; i += 1) {
          const mid = (free + held) / 2;
          if (caughtAt(mid) >= atLeast) held = mid;
          else free = mid;
        }
        return held;
      };
      const some = largest(1);
      const every = largest(BARRELS);
      console.log(`BARREL RUN, the role alone, slowed for the whole fight, the rider who ${way}: at the whole of its speed it is caught by 0 of ${BARRELS}; by one at least at ${(some * 100).toFixed(1)}% of its speed and under`
        + ` (${caughtAt(some)} of ${BARRELS} there); by every one at ${(every * 100).toFixed(1)}% and under (the first loop's tell is longer by boss_first_loop_extra_tell_s, so its first run is)`);
      expect(caughtAt(every), way).toBe(BARRELS);
      expect(some, way).toBeGreaterThanOrEqual(every);
    }
  }, SHARES_MS);
});

// ---------------------------------------------------------------------------------------------------
// 2. The real loop

/** Every fight of a stronger Bombardier in the data, and the fight's place in its level. */
const FIGHTS: { id: LevelId; fight: number }[] = [];
for (const land of levels) {
  for (const lv of land.levels) {
    lv.fights.forEach((x, fight) => {
      const id = `LA${land.number}.${lv.level}` as LevelId;
      if (x.role === 'Bombardier' && data.level(id).fights[fight]!.row.strongerForm) FIGHTS.push({ id, fight });
    });
  }
}
/** Without the switch: the first such fight of each land. */
const PLAYED = ALL ? FIGHTS : FIGHTS.filter((x, i) => FIGHTS.findIndex((y) => y.id.split('.')[0] === x.id.split('.')[0]) === i);

type Real = 'stands in the ring\'s middle' | 'rides into its way and stands against its front' | 'rides into its way and stands there, half his body off its line'
  | 'rides to its side and turns the Frost Horn at it';
/** The weapon of measure 4: its data id (a name of the data, no number of the game). */
const HORN = 'frost_horn';
const REAL: Real[] = ['stands in the ring\'s middle', 'rides into its way and stands against its front', 'rides into its way and stands there, half his body off its line'];

/**
 * The measure's riders of the real loop. Each rides the warning as the bed's kiter does. In the fight the
 * first steers for the ring's middle and stands there (the barrel is set in its band from him, so its way
 * across the ring's middle is over his place). The two others do the same until a Great Barrel is told.
 * Then the second steers for the place on its way where his body touches its front, and stands when he is
 * there; the third steers for a place of the ground on its way, half the barrel's radius from the barrel
 * and half his body's radius off its line, and stands when he is there. Before its way is chosen each
 * takes the line from the barrel across the ring's middle for it, the way it takes where nothing cuts it.
 */
class RunRider implements BedRider {
  private readonly kiter: EveryTickRider;

  constructor(seed: number, private readonly way: Real) {
    this.kiter = new EveryTickRider(seed);
  }

  inputs(state: State): ReturnType<BedRider['inputs']> {
    const fight = state.boss;
    const body = fight !== null && fight.stage === 'fight' ? state.enemies.find((e) => e.id === fight.enemyId && !e.gone) : undefined;
    if (state.run.overlay !== null || fight === null || fight.ring === null || body === undefined) return this.kiter.inputs(state);
    const me = state.rider.pos;
    const to = (p: Vec): ReturnType<BedRider['inputs']> => {
      const dx = p.x - me.x;
      const dy = p.y - me.y;
      const d = Math.hypot(dx, dy);
      // Nearer than a stride of his: he stands.
      if (!(d > RIDE_LS / data.stepHz)) return [{ type: 'steer', x: 0, y: 0 }];
      return [{ type: 'steer', x: Math.round((dx / d) * STEER_GRID) + 0, y: Math.round((dy / d) * STEER_GRID) + 0 }];
    };
    const own = bombardierOwn(fight);
    if (this.way === 'rides to its side and turns the Frost Horn at it') {
      // The horn's cone lies on his facing, left or right: he rides to its side at its own height, on the
      // side he is on, and from there straight at it, so that he faces it.
      const side = me.x <= body.pos.x ? -1 : 1;
      const beside = { x: body.pos.x + side * (body.radius + RIDER_R), y: body.pos.y };
      if (far(me, beside) > RIDE_LS / data.stepHz) return to(beside);
      return [{ type: 'steer', x: -side * STEER_GRID, y: 0 }];
    }
    if (this.way === 'stands in the ring\'s middle' || own.phase !== 'tell' || own.attack !== 'barrel') return to(fight.ring);
    let way = own.way;
    if (way === null) {
      const across = far(own.spot, fight.ring);
      if (!(across > 0)) return to(fight.ring);
      way = Math.atan2(fight.ring.y - own.spot.y, fight.ring.x - own.spot.x);
    }
    if (this.way === 'rides into its way and stands against its front') return to(at(body.pos, way, body.radius + RIDER_R));
    const barrel = own.blasts.find((b) => b.attack === 'barrel');
    return to(at(at(own.spot, way, (barrel?.r ?? 0) / 2), way + Math.PI / 2, RIDER_R / 2));
  }
}

/** What one rider's fights came to. */
interface Tally {
  fights: number;
  unended: number;
  set: number;
  burst: number;
  caught: number;
  clear: number[];
  /** The runs in which his body touched its body on some tick, and the ticks of the touch. */
  met: number;
  metTicks: number;
  /** Of the runs that met him: its way turned on some tick; a stride fell short of its Run with no wall or prop at its end; at the burst it stood past him on its way. */
  turned: number;
  short: number;
  passed: number;
  /** Of the runs that met him: how far he was moved while he gave no steering and touched it, and the farthest it stood from its straight way. */
  moved: number[];
  off: number[];
  /** The rider's hits of the whole fight by its body or its marks, by the attack's name. */
  hits: Record<string, number>;
  /** The runs counted, and of them those in which a slow lay on it on some tick; the least share of its speed in each of those. */
  runs: number;
  slowed: number;
  share: number[];
}

const tally = (): Tally => ({ fights: 0, unended: 0, set: 0, burst: 0, caught: 0, clear: [], met: 0, metTicks: 0, turned: 0, short: 0, passed: 0, moved: [], off: [], hits: {}, runs: 0, slowed: 0, share: [] });

function rideReal(level: { id: LevelId; fight: number }, seed: number, way: Real, t: Tally, hornRank = 0): void {
  const row = data.level(level.id);
  const modules = buildModules();
  const sim = createSim({ ...firstRideStart(data), level: level.id, firstRun: false }, seed, 'computer', modules);
  const state = sim.state;
  if (hornRank > 0) {
    // Measure 4: the weapon laid into the build as a card lays it, and the build made again by the weapons.
    state.build.weapons.push({ item: HORN, rank: hornRank, form: 'base', since: state.clock.tick, own: {} });
    modules.weapons.rebuild(state, sim.ctx);
  }
  state.fightsDone = row.fights.map((_, i) => i).filter((i) => i < level.fight);
  state.clock.wave = sim.ctx.ticks(row.fights[level.fight]!.atS) - 1;
  const rider = new RunRider(seed, way);
  const cap = 2 * sim.ctx.ticks(data.number('boss_warning_s')) + BARRELS * sim.ctx.ticks(row.lengthS);
  const runLs = data.number('speed_run') * RIDE_LS;
  const w = watcher();
  /** The run under way: its way as first chosen, and what was seen of it. */
  let run: { way: number; met: number; turned: boolean; short: boolean; moved: number; off: number; id: number; share: number } | null = null;
  t.fights += 1;
  let began = false;
  for (let i = 0; i < cap && state.run.end === null && w.count.clear.length < BARRELS; i += 1) {
    state.rider.hp = state.rider.maxHp;
    const fightBefore = state.boss;
    const bodyBefore = fightBefore !== null && fightBefore.stage === 'fight' ? state.enemies.find((e) => e.id === fightBefore.enemyId && !e.gone) : undefined;
    if (bodyBefore !== undefined) bodyBefore.hp = bodyBefore.maxHp;
    const was = bodyBefore === undefined ? null : { x: bodyBefore.pos.x, y: bodyBefore.pos.y };
    const me = { x: state.rider.pos.x, y: state.rider.pos.y };
    const inputs = rider.inputs(state);
    const stands = inputs.some((x) => x.type === 'steer' && x.x === 0 && x.y === 0);
    const events = sim.step(inputs).events;
    const fight = state.boss;
    if (fight === null) {
      if (began) break;
      continue;
    }
    began = true;
    const body = state.enemies.find((e) => e.id === fight.enemyId && !e.gone);
    if (fight.stage !== 'fight' || body === undefined || fight.ring === null) continue;
    const own = bombardierOwn(fight);
    w.see(own.blasts, body);
    const barrel = own.blasts.find((b) => b.attack === 'barrel');
    for (const e of events) if (e.type === 'riderHit' && e.from === body.id) t.hits[e.attack] = (t.hits[e.attack] ?? 0) + 1;
    const running = own.phase === 'tell' && own.attack === 'barrel' && own.way !== null && barrel !== undefined && !barrel.lit;
    if (running && was !== null) {
      if (run === null || run.id !== barrel.id) run = { way: own.way!, met: 0, turned: false, short: false, moved: 0, off: 0, id: barrel.id, share: 1 };
      run.share = Math.min(run.share, body.slowMult);
      const touch = far(state.rider.pos, body.pos) <= body.radius + RIDER_R + HAIR || far(me, was) <= body.radius + RIDER_R + HAIR;
      if (touch) {
        run.met += 1;
        if (stands) run.moved += far(state.rider.pos, me);
      }
      if (own.way !== run.way) run.turned = true;
      const ux = Math.cos(run.way);
      const uy = Math.sin(run.way);
      run.off = Math.max(run.off, Math.abs((body.pos.x - own.spot.x) * -uy + (body.pos.y - own.spot.y) * ux));
      // A stride short of its Run: by the ring's wall where its edge is at the wall; else by something else.
      const stride = far(body.pos, was);
      const atWall = far(body.pos, fight.ring) >= fight.ring.r - body.radius - HAIR;
      if (stride < (runLs * body.slowMult) / data.stepHz - HAIR && !atWall) run.short = true;
    }
    if (run !== null && barrel !== undefined && barrel.lit && barrel.id === run.id) {
      t.runs += 1;
      if (run.share < 1) {
        t.slowed += 1;
        t.share.push(run.share);
      }
      if (run.met > 0) {
        t.met += 1;
        t.metTicks += run.met;
        if (run.turned) t.turned += 1;
        if (run.short) t.short += 1;
        const ux = Math.cos(run.way);
        const uy = Math.sin(run.way);
        const along = (p: Vec): number => (p.x - own.spot.x) * ux + (p.y - own.spot.y) * uy;
        if (along(body.pos) > along(state.rider.pos)) t.passed += 1;
        t.moved.push(run.moved);
        t.off.push(run.off);
      }
      run = null;
    }
  }
  t.set += w.count.set;
  t.burst += w.count.clear.length;
  t.caught += w.count.caught;
  t.clear.push(...w.count.clear);
  if (w.count.clear.length < BARRELS) t.unended += 1;
}

describe('the run of the Great Barrel, measured in the real loop (BUILD-28, 3b: "a rider who rides into its way while it runs (does it pass him, turn or stop)")', () => {
  it(`${SEEDS} seeds a fight on ${PLAYED.length} of the ${FIGHTS.length} fights of a stronger Bombardier, ${BARRELS} Great Barrels a fight, ${REAL.length} riders: every barrel asked bursts, its way never turns and no stride of its run is cut`, () => {
    expect(PLAYED.length).toBeGreaterThan(0);
    for (const way of REAL) {
      const t = tally();
      for (const level of PLAYED) for (let seed = 1; seed <= SEEDS; seed += 1) rideReal(level, seed, way, t);
      const most = (list: number[]): string => (list.length === 0 ? 'none' : Math.max(...list).toFixed(2));
      console.log(`BARREL RUN, the real loop (${PLAYED.map((l) => l.id).join(', ')}; ${SEEDS} seeds a fight), the rider who ${way}: ${t.fights} fights, ${t.set} Great Barrels set, ${t.burst} burst, it was caught by ${t.caught}`
        + `; nearest, its hurt circle stood ${least(t.clear)} L clear of the ring at the burst; his body touched its body in ${t.met} of the runs (${t.metTicks} ticks)`
        + `; of those runs: its way turned in ${t.turned}, a stride fell short of its Run away from the ring's wall in ${t.short}, it stood past him on its way at the burst in ${t.passed}`
        + `; farthest it stood from its straight way ${most(t.off)} L; most he was moved in a run while he gave no steering and touched it ${most(t.moved)} L; the rider's hits by its attacks: ${Object.keys(t.hits).sort().map((k) => `${k} ${t.hits[k]}`).join(', ') || 'none'}`);
      expect(t.unended, way).toBe(0);
      // "It runs straight ... at Run" (3a): nothing of the rider turns its way or cuts a stride of it
      // (nothing is built for a rider in its way: kit/addenda/008, the shove is the rider's module's).
      expect(t.turned, way).toBe(0);
      expect(t.short, way).toBe(0);
      // "The words `if possible` make its own blast the rider's prize and not the barrel's habit" (3a).
      if (way === 'stands in the ring\'s middle') expect(t.caught, way).toBe(0);
    }
  }, FIGHTS_MS);

  it(`the build's Chill on a running Bombardier: the Frost Horn at its first rank and at the rank cap and the same rider without it, ${SEEDS} seeds a fight`, () => {
    const way: Real = 'rides to its side and turns the Frost Horn at it';
    // Rank 0: the same rider with no horn in his build, the measure's own check of what his place alone does.
    for (const rank of [0, 1, settingNumber('rank_cap')]) {
      const t = tally();
      for (const level of PLAYED) for (let seed = 1; seed <= SEEDS; seed += 1) rideReal(level, seed, way, t, rank);
      const pc = (x: number): string => `${(x * 100).toFixed(1)} percent`;
      console.log(`BARREL RUN, the build's Chill in the real loop (${PLAYED.map((l) => l.id).join(', ')}; ${SEEDS} seeds a fight), the rider who ${way}, ${rank === 0 ? 'no horn in his build' : `the horn at rank ${rank}`}: ${t.fights} fights, ${t.set} Great Barrels set, ${t.burst} burst`
        + `; a slow lay on it in ${t.slowed} of ${t.runs} runs, and in those it was left at the least ${t.share.length === 0 ? 'none' : pc(Math.min(...t.share))} and in the middle run ${t.share.length === 0 ? 'none' : pc([...t.share].sort((a, b) => a - b)[Math.floor(t.share.length / 2)]!)} of its speed`
        + `; it was caught by its own blast in ${t.caught} of ${t.burst}; nearest, its hurt circle stood ${least(t.clear)} L clear of the ring at the burst`);
      expect(t.unended, `rank ${rank}`).toBe(0);
      // Its way holds under a slow as without one.
      expect(t.turned, `rank ${rank}`).toBe(0);
    }
  }, CHILL_MS);
});
