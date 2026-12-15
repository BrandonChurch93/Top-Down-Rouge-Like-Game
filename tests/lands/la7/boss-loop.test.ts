// The loop of three of the land's bosses, the Bombardier, the Marksman and the Warlord, each in its plain and
// its stronger form, ridden on the real loop: the order of the attacks, and each tell, strike, recovery, rest
// and opening to the tick.
//
// THE PLAN (game-plan/ENEMIES-bosses.md):
//   l.134: "Every boss runs a loop: a fixed order of attacks, each followed by a rest, and at the end of the
//     loop an opening. Then the loop starts again. It is never a random pick. A few attacks are triggers (the
//     Marksman's Fall Back when the rider comes close); a trigger takes the place of the next rest".
//   l.136 to l.141: the rest is the land's, `boss_rest_by_land_s`; "No land card overrides it."
//   l.142: "`boss_opening_s` = 2.0 s at the end of the loop."
//   l.146: "The first loop of a boss's first fight in a run plays every tell 0.2 s longer
//     (`boss_first_loop_extra_tell_s` = 0.2 s) ... Later loops get no extra time".
//   l.308, the Marksman: "Loop: Fan Volley, rest, Tracking Burst, rest, Fan Volley, opening. Trigger: Fall
//     Back, once per loop, in place of the next rest, when the rider comes within 2.5 L."; l.346, card M4:
//     "Bolt Wall (stronger Marksman; slotted between Tracking Burst and the second Fan Volley)".
//   l.366, the Bombardier: "Loop: (helpers called), Keg Lob, rest, Fuse Roll, rest, Powder Ring, opening.";
//     l.376, card Bo1: "Wind-up, 0.6 s before the first throw"; l.400, card Bo3: "Recovery: straight into the
//     opening."; l.406, card Bo4: "Great Barrel (stronger Bombardier; slotted after Powder Ring, before the
//     opening)"; l.362: "if a blast catches the Bombardier itself it loses a share of health ... and is
//     stunned for 1.5 s, open."
//   l.481, the Warlord: "Loop: Call to Arms, rest, Rallying Roar, rest, Scimitar Reave (if the rider is within
//     2.5 L; otherwise a second Call to Arms up to the cap), opening."; l.519, card W4: "Muster Line (stronger
//     Warlord; slotted after Rallying Roar)".
//   game-plan/LEAD-RULINGS.md l.165 (LR108): "The ring locks, the entry plays, and the first full tell starts
//     when the last entry key's 0.25 s ends".
//   A Freeze (LEAD-RULINGS.md l.93, LR67; src/sim/boss/bombardier.ts: "A Freeze holds its rest, its recovery
//     and its opening, and no wind-up, no tell and no strike"): the knight of these rides bears the bed's
//     weapons, and some freeze. A recovery, a rest or an opening in which the boss stood under a freeze
//     (Enemy.stunUntil, the weapons' clock) is held to be no shorter than its time and longer by no more than
//     the ticks so stood; every other one is held to the tick, and a tell and a strike always. Each stretch
//     so stood is held to begin on the tick a weapon laid a freeze on the boss (the event statusLaid), as
//     ./giant-loop.test.ts holds it of the giants.
//     PICK (LEAD-RULINGS.md l.93 names the hold, not how a test knows one): the cause of a held tick is
//     read from the freezes the ride laid (statusLaid), not guessed from a late clock.
//     ROW O3883 (Dec 14, 2026): those two bounds alone let a hold that stood no clock at all go by (a late
//     clock was asked to be no sooner than its time, and it was not). So a recovery, a rest or an opening in
//     which a freeze was LAID is held, besides, to be longer by no less than the ticks the boss stood under
//     that freeze after the tick it was laid on, in that span (sureOf).
//     PICK (LEAD-RULINGS.md l.93 says the freeze holds, not whether the tick it is laid on is a tick held):
//     that tick is not counted as held for sure; the upper bound still counts it. A stretch that began before
//     the span (in a tell or a strike, where l.93 has it hold nothing) is not counted for sure either. The
//     entry and a wind-up are no rest, recovery or opening: of them the two old bounds stand alone.
//
// WHAT THE BOSS BUILDER HOLDS ALREADY (tests/sim/boss/bombardier*.test.ts, marksman*.test.ts,
// warlord*.test.ts): each role's loop and each card on his own bed, the role and its signature handed in by
// the test, and one ride of the Herald on the real loop for its stilts (warlord-la7-ride.test.ts). HELD HERE
// and by no other file: on the real loop, on this land's own levels, with the land's signatures and the
// land's rule in the registry and nothing handed in, the loop still comes round in the plan's order and each
// of its times is the kit's.
//
// THE THREE: the roles whose loop has no place that hangs on where the knight is, once he keeps beyond the
// one range each names (the Marksman's Fall Back, the Warlord's Reave). The Breaker, the Skylord and the
// Runner are NOT HELD here (their loops turn on the ring's wall, a perch and a flight for the gate).
//
// THE HAND OF THE MEASURE is ./elite-ride.ts's (each of its hands is said there): the bed's rider steers the
// knight till the fight's ring is locked; from then, on every tick, he rides to KEEP of the boss on his own
// side of it. His health and the boss's are filled before every tick. A ride ends when the first attack of
// the loop after LOOPS loops is told, or the fight is over.
// PICK (no line of the plan: the test's own knight), KEEP: BEYOND_L beyond the range within which the
// Marksman falls back and the Warlord reaves; of the Bombardier the near end of where it keeps from him
// (l.362, "keeps 3 to 4 L away"), which is beyond where it flees him.
//
// AN ATTACK is read off the event attackBeat: its tells (the ticks on which one was said; several marks of
// one tick are one tell), its strikes, and the recovery said after it. A new attack begins at a tell of
// another name's, or at a tell after the recovery was said.
// PICK (no line of the plan names the tick an attack is over): an attack that says a recovery is over when
// that recovery's time has run from the tick it was said; one that says none (the Great Barrel, l.412
// "Recovery: none for the barrel") when its strike's time has run from its strike.
//
// No number of the game is typed here: each time is the kit's or the data's, read by its name.
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { bombardierKit } from '../../../src/sim/boss/bombardier';
import { kitOf } from '../../../src/sim/boss/kit';
import { marksmanKit } from '../../../src/sim/boss/marksman';
import { warlordKit } from '../../../src/sim/boss/warlord';
import { levelId, ticksOf } from '../../../src/sim/contract/index';
import type { InputBody, LevelId, SimEvent, State } from '../../../src/sim/contract/index';
import { data } from '../../sim/integration/bed';
import { HURT, SAY, SEEDS, begin, hands, rideTo } from './elite-ride';
import { LA7_LOOP_MS } from './limits';
import { land } from './ride';

vi.setConfig({ testTimeout: LA7_LOOP_MS, hookTimeout: LA7_LOOP_MS });

/** The test's own choices, no number of the game: the loops a ride is ridden to; how far beyond a range he keeps; how near his place is near enough. */
const LOOPS = 3;
const BEYOND_L = 0.5;
const SLACK_L = HURT / 4;

const KIT = kitOf(data, land.number);
const EXTRA_S = KIT.firstLoopExtraTellS;
/** The land's rest, read of the data by the plan's own name (l.136 to l.141). */
const REST_S = data.numbers('boss_rest_by_land_s')[land.number - 1]!;
const REST = ticksOf(REST_S);
const OPENING = ticksOf(data.number('boss_opening_s'));

const BO = bombardierKit(data, land.number);
const MA = marksmanKit(data, land.number);
const WA = warlordKit(data, land.number);

/** One place of a loop, by its card. */
interface Step {
  name: string;
  /** Its tells, one after another, and the seconds between two. */
  tells: number;
  gapS: number;
  tellS: number;
  /** The seconds from its last tell's strike to the end of the strike; null: the card names none (a keg's roll, a row's march, a call). */
  strikeS: number | null;
  /** False where the card has no recovery to say (l.412). */
  says: boolean;
  recoveryS: number;
  /** A wind-up before its first tell that is no tell (card Bo1, l.376). */
  beforeS: number;
  /** True where the role may make the rest before it longer (the Bombardier walks in for its plus, src/sim/boss/bombardier.ts `walksIn`). PICK (ENEMIES-bosses.md l.394, card Bo3, gives the walk no time): no shorter is held, not the tick. */
  late: boolean;
}
const step = (name: string, tellS: number, strikeS: number | null, recoveryS: number, more: Partial<Step> = {}): Step =>
  ({ name, tells: 1, gapS: 0, tellS, strikeS, says: true, recoveryS, beforeS: 0, late: false, ...more });

interface Boss {
  role: string;
  strong: boolean;
  entryS: number;
  /** Where the knight keeps, from the boss's middle. */
  keepL: number;
  /** The loop, in the plan's order. */
  loop: Step[];
  /** The seconds it stands stunned, open, where its own blast catches it (l.362); null: the role has no such thing. */
  stunS: number | null;
}

const lob = step(BO.lob.name, BO.lob.tellS, BO.lob.strikeS, BO.lob.recoveryS, { tells: BO.lob.count, gapS: BO.lob.gapS, beforeS: BO.lob.windupS });
const roll = step(BO.roll.name, BO.roll.tellS, null, BO.roll.recoveryS);
const ring = step(BO.ring.name, BO.ring.tellS, BO.ring.strikeS, BO.ring.recoveryS, { late: true });
const barrel = step(BO.barrel.name, BO.barrel.tellS, BO.barrel.strikeS, BO.barrel.recoveryS, { says: false });
const fan = step(MA.fan.name, MA.fan.tellS, MA.fan.strikeS, MA.fan.recoveryS);
const burst = step(MA.burst.name, MA.burst.tellS, MA.burst.strikeS, MA.burst.recoveryS, { tells: MA.burst.count, gapS: MA.burst.gapS });
const wall = step(MA.wall.name, MA.wall.tellS, MA.wall.strikeS, MA.wall.recoveryS);
const call = step(WA.call.name, WA.call.tellS, null, WA.call.recoveryS);
const roar = step(WA.roar.name, WA.roar.tellS, WA.roar.strikeS, WA.roar.recoveryS);
const muster = step(WA.muster.name, WA.muster.tellS, null, WA.muster.recoveryS);

const bossOf = (role: string, strong: boolean): Boss => {
  switch (role) {
    case 'Bombardier':
      // l.366 and l.406.
      return { role, strong, entryS: BO.entryS, keepL: BO.keepFromL ?? Number.NaN, loop: strong ? [lob, roll, ring, barrel] : [lob, roll, ring], stunS: BO.stunS };
    case 'Marksman':
      // l.308 and l.346.
      return { role, strong, entryS: MA.entryS, keepL: MA.fallback.withinL + BEYOND_L, loop: strong ? [fan, burst, wall, fan] : [fan, burst, fan], stunS: null };
    default:
      // l.481 and l.519: beyond the Reave's range the third place is a second Call to Arms.
      return { role, strong, entryS: WA.entryS, keepL: WA.reave.withinL + BEYOND_L, loop: strong ? [call, roar, muster, call] : [call, roar, call], stunS: null };
  }
};
const ROLES = ['Bombardier', 'Marksman', 'Warlord'] as const;
const BOSSES: readonly Boss[] = ROLES.flatMap((role) => [bossOf(role, false), bossOf(role, true)]);

interface Where {
  level: LevelId;
  fight: number;
  atS: number;
  card: string;
  body: string;
}
/** The land's first level whose list of fights holds the role in the form, and that fight's place in it; undefined: the land has none. */
function whereOf(b: Boss): Where | undefined {
  for (const row of land.levels) {
    const level = levelId({ land: land.number, level: row.level });
    const fights = data.level(level).fights;
    const fight = fights.findIndex((f) => {
      const r = f.row as { role?: string; strongerForm?: boolean; giantOf?: readonly string[]; lord?: boolean };
      return r.giantOf === undefined && r.lord !== true && r.role === b.role && (r.strongerForm === true) === b.strong;
    });
    if (fight >= 0) return { level, fight, atS: fights[fight]!.atS, card: fights[fight]!.card, body: (fights[fight]!.row as { body: string }).body };
  }
  return undefined;
}

interface Attack {
  name: string;
  /** The ticks a tell of it was said, a strike of it, and the tick its recovery was (-1: not said). */
  tells: number[];
  strikes: number[];
  rec: number;
}
interface Ride {
  role: string;
  strong: boolean;
  seed: number;
  level: LevelId;
  steps: number;
  /** The tick the fight's ring was locked; -1: the ride never came to it. */
  fought: number;
  attacks: Attack[];
  /** Each stretch the fight said open: from its first tick to the first tick it no longer did (-1: still open). */
  open: { from: number; to: number }[];
  /** The ticks at whose end the boss stood under a freeze or a stun of the weapons' (Enemy.stunUntil). */
  held: number[];
  /** The freezes laid on the boss (the event statusLaid): the tick and the weapon that laid it. */
  froze: { tick: number; weapon: string }[];
  /** How near the knight came to the boss, middle to middle, from the first tell on; how far he was at the most. */
  nearest: number;
  farthest: number;
  ended: string;
}

function ride(b: Boss, where: Where, seed: number): Ride {
  const { sim, bed, cap } = begin({ level: where.level, atS: where.atS }, seed);
  const state: State = sim.state;
  const out: Ride = { role: b.role, strong: b.strong, seed, level: where.level, steps: 0, fought: -1, attacks: [], open: [], held: [], froze: [], nearest: Number.POSITIVE_INFINITY, farthest: 0, ended: 'the level\'s length' };
  let id = -1;
  while (state.run.end === null && out.steps < cap) {
    hands(state, id);
    const body = id < 0 ? undefined : state.enemies.find((e) => e.id === id && !e.gone);
    let inputs: InputBody[] = bed.inputs(state);
    if (body !== undefined && state.run.overlay === null) {
      const k = state.rider.pos;
      const d = Math.hypot(k.x - body.pos.x, k.y - body.pos.y);
      const ux = d > 0 ? (k.x - body.pos.x) / d : 1;
      const uy = d > 0 ? (k.y - body.pos.y) / d : 0;
      inputs = rideTo(state, { x: body.pos.x + ux * b.keepL, y: body.pos.y + uy * b.keepL }, SLACK_L);
    }
    const events: readonly SimEvent[] = sim.step(inputs).events;
    out.steps += 1;
    const tick = state.clock.tick;
    const fight = state.boss;
    if (id < 0 && fight !== null && fight.fight === where.fight && fight.stage === 'fight') {
      id = fight.enemyId;
      out.fought = tick;
    }
    let over = false;
    for (const e of events) {
      if ((e.type === 'bossKilled' || e.type === 'bossEscaped') && id >= 0) over = true;
      if (id < 0) continue;
      if (e.type === 'statusLaid' && e.id === id && e.status === 'freeze') out.froze.push({ tick, weapon: e.weapon });
      if (e.type !== 'attackBeat' || e.id !== id) continue;
      let now = out.attacks[out.attacks.length - 1];
      if (e.beat === 'tell' && (now === undefined || now.name !== e.attack || now.rec >= 0)) {
        now = { name: e.attack, tells: [], strikes: [], rec: -1 };
        out.attacks.push(now);
      }
      if (now === undefined || now.name !== e.attack) continue;
      if (e.beat === 'tell' && !now.tells.includes(tick)) now.tells.push(tick);
      if (e.beat === 'strike' && !now.strikes.includes(tick)) now.strikes.push(tick);
      if (e.beat === 'recovery' && now.rec < 0) now.rec = tick;
    }
    const boss = id < 0 ? undefined : state.enemies.find((e) => e.id === id && !e.gone);
    if (boss !== undefined && boss.stunUntil > tick) out.held.push(tick);
    if (boss !== undefined && out.attacks.length > 0) {
      const d = Math.hypot(boss.pos.x - state.rider.pos.x, boss.pos.y - state.rider.pos.y);
      out.nearest = Math.min(out.nearest, d);
      out.farthest = Math.max(out.farthest, d);
    }
    const isOpen = id >= 0 && fight !== null && fight.open === true;
    const last = out.open[out.open.length - 1];
    if (isOpen && (last === undefined || last.to >= 0)) out.open.push({ from: tick, to: -1 });
    if (!isOpen && last !== undefined && last.to < 0) last.to = tick;
    if (out.attacks.length > LOOPS * b.loop.length) {
      out.ended = 'loops';
      break;
    }
    if (over || (id >= 0 && boss === undefined)) {
      out.ended = 'fight over';
      break;
    }
  }
  if (state.run.end !== null) out.ended = `run ${JSON.stringify(state.run.end)}`;
  if (SAY) console.log(JSON.stringify(out));
  return out;
}

const RIDES = new Map<string, Ride>();

/** The first tick of each stretch the boss stood held. */
const heldFrom = (r: Ride): number[] => r.held.filter((t, i) => i === 0 || r.held[i - 1] !== t - 1);

/**
 * LR67, ROW O3883: the ticks the boss stood held FOR SURE in a rest, a recovery or an opening that runs from
 * `from` and is over at `till`: of each stretch it stood under a freeze laid in that span (the stretch's first
 * tick is no sooner than `from` and sooner than `till`), the ticks after its first that are sooner than `till`.
 */
const sureOf = (r: Ride, from: number, till: number): number => {
  let first = -1;
  let sure = 0;
  for (const [i, t] of r.held.entries()) {
    if (i === 0 || r.held[i - 1] !== t - 1) first = t;
    else if (first >= from && first < till && t < till) sure += 1;
  }
  return sure;
};

describe(`the land's ${ROLES.join(', ')} by the data`, () => {
  it('the land holds each of the three in its plain and in its stronger form, and the kits name where the knight keeps', () => {
    for (const b of BOSSES) {
      expect(whereOf(b), `${b.role}${b.strong ? ', stronger form' : ''}`).toBeDefined();
      expect(b.keepL, `${b.role}: where the knight keeps`).toBeGreaterThan(0);
    }
    // He keeps beyond where the Bombardier flees him (l.362).
    expect(BO.fleeL).not.toBeNull();
    expect(bossOf('Bombardier', false).keepL).toBeGreaterThan(BO.fleeL!);
  });

  it('l.136 to l.141: each role\'s rest is the land\'s, read of `boss_rest_by_land_s` by the land\'s number; l.142: each opening is `boss_opening_s`', () => {
    expect(REST).toBeGreaterThan(0);
    for (const kit of [BO, MA, WA]) {
      expect(kit.restS).toBe(REST_S);
      expect(ticksOf(kit.openingS)).toBe(OPENING);
    }
  });
});

describe.each(BOSSES.flatMap((b) => {
  const where = whereOf(b);
  return where === undefined ? [] : [{ b, where, name: where.body, role: b.role, level: where.level }];
}))('the loop of the $name ($role), $level', ({ b, where }) => {
  const N = b.loop.length;
  const of = (seed: number): Ride => {
    const k = `${b.role} ${b.strong} ${seed}`;
    const had = RIDES.get(k);
    if (had !== undefined) return had;
    const made = ride(b, where, seed);
    RIDES.set(k, made);
    return made;
  };
  /** The loops of a ride: its attacks by the loop's length, as they were told. */
  const loopsOf = (r: Ride): Attack[][] => Array.from({ length: LOOPS }, (_, i) => r.attacks.slice(i * N, (i + 1) * N));
  /** The tick an attack is over (the PICK of the file's head). */
  const overAt = (a: Attack, s: Step): number =>
    s.says ? a.rec + ticksOf(s.recoveryS) : a.strikes[a.strikes.length - 1]! + Math.max(1, ticksOf(s.strikeS ?? 0));
  /** The opening of a loop. PICK (ENEMIES-bosses.md l.142 says the opening closes the loop, not which stretch said open it is): the first stretch said open that begins no sooner than the first tell of the loop's last attack. */
  const openingOf = (r: Ride, loop: Attack[]): { from: number; to: number } | undefined =>
    r.open.find((o) => o.from >= loop[N - 1]!.tells[0]!);
  /**
   * LR67: a clock due at a tick came on it, or, where the boss stood under a freeze in its span, no sooner and later by no more than the ticks so stood.
   * `till` (ROW O3883) is handed where the span is a rest, a recovery or an opening, the tick it is over: the clock is then later by no less than the ticks stood for sure.
   */
  const due = (r: Ride, got: number, from: number, at: number, what: string, till?: number): void => {
    const stood = r.held.filter((t) => t >= from - 1 && t <= got).length;
    if (stood === 0) expect(got, what).toBe(at);
    else {
      expect(got, `${what} (under a freeze for ${stood} ticks)`).toBeGreaterThanOrEqual(at);
      expect(got, `${what} (under a freeze for ${stood} ticks)`).toBeLessThanOrEqual(at + stood);
      if (till !== undefined) expect(got, `${what} (under a freeze for ${stood} ticks, held for sure for ${sureOf(r, from, till)} of them)`).toBeGreaterThanOrEqual(at + sureOf(r, from, till));
    }
  };

  beforeAll(() => {
    if (SAY) console.log(JSON.stringify({ consts: { role: b.role, strong: b.strong, where, keepL: b.keepL, REST_S, REST, OPENING, EXTRA_S, entryS: b.entryS, stunS: b.stunS, loop: b.loop } }));
  });

  it.each(SEEDS)(`$name, l.134: the fight is come to and ${LOOPS} loops are ridden; every loop is the plan's attacks in the plan's order, and no other is told`, ({ seed }) => {
    const r = of(seed);
    expect(r.fought, 'the tick the ring was locked').toBeGreaterThan(0);
    expect(r.ended).toBe('loops');
    for (const [i, loop] of loopsOf(r).entries()) expect(loop.map((a) => a.name), `loop ${i + 1}`).toEqual(b.loop.map((s) => s.name));
    // The first attack of the loop after them is the loop's first again.
    expect(r.attacks[LOOPS * N]?.name).toBe(b.loop[0]!.name);
    // LR67's hold is a weapon's freeze: each stretch the boss stood held begins on the tick one was laid on it.
    expect(heldFrom(r), 'the stretches held, against the freezes laid').toEqual(r.froze.map((f) => f.tick));
  });

  it.each(SEEDS)('$name: each attack has its card\'s tells, as far apart as the card says, a strike to each and, where the card has one, its recovery said', ({ seed }) => {
    for (const [i, loop] of loopsOf(of(seed)).entries()) {
      for (const [j, a] of loop.entries()) {
        const s = b.loop[j]!;
        const what = `loop ${i + 1}, the ${a.name} told at tick ${a.tells[0]!}`;
        expect(a.tells, what).toHaveLength(s.tells);
        for (let t = 1; t < a.tells.length; t += 1) expect(a.tells[t]! - a.tells[t - 1]!, `${what}, tell ${t + 1}`).toBe(ticksOf(s.gapS));
        expect(a.strikes.length, `${what}: its strikes`).toBeGreaterThanOrEqual(s.tells);
        if (s.says) expect(a.rec, `${what}: its recovery`).toBeGreaterThanOrEqual(a.strikes[s.tells - 1]!);
        else expect(a.rec, `${what}: no recovery is said`).toBe(-1);
      }
    }
  });

  it.each(SEEDS)('$name, l.146: each tell runs its card\'s time to its strike, in the first loop the kit\'s longer one, and in no later loop', ({ seed }) => {
    for (const [i, loop] of loopsOf(of(seed)).entries()) {
      for (const [j, a] of loop.entries()) {
        const s = b.loop[j]!;
        for (let t = 0; t < s.tells; t += 1) {
          expect(a.strikes[t]! - a.tells[t]!, `loop ${i + 1}, the ${a.name}, tell ${t + 1} at tick ${a.tells[t]!}`).toBe(ticksOf(s.tellS + (i === 0 ? EXTRA_S : 0)));
        }
      }
    }
    expect(ticksOf(b.loop[0]!.tellS + EXTRA_S), 'the first loop\'s tell is the longer').toBeGreaterThan(ticksOf(b.loop[0]!.tellS));
  });

  it.each(SEEDS)('$name: where the card names a strike\'s time, the recovery is said when it has run from the last tell\'s strike', ({ seed }) => {
    let asked = 0;
    for (const [i, loop] of loopsOf(of(seed)).entries()) {
      for (const [j, a] of loop.entries()) {
        const s = b.loop[j]!;
        if (!s.says || s.strikeS === null) continue;
        asked += 1;
        expect(a.rec - a.strikes[s.tells - 1]!, `loop ${i + 1}, the ${a.name} told at tick ${a.tells[0]!}`).toBe(Math.max(1, ticksOf(s.strikeS)));
      }
    }
    expect(asked).toBeGreaterThan(0);
  });

  it.each(SEEDS)('$name, LR108 and l.134: the first loop begins when the entry ends; each attack but the last is followed by its recovery and the land\'s rest, then the next is told', ({ seed }) => {
    const r = of(seed);
    const loops = loopsOf(r);
    const first = loops[0]![0]!;
    due(r, first.tells[0]!, r.fought, r.fought + ticksOf(b.entryS) + ticksOf(b.loop[0]!.beforeS), 'the first tell of the fight, from the tick the ring was locked');
    for (const [i, loop] of loops.entries()) {
      for (let j = 0; j + 1 < N; j += 1) {
        const s = b.loop[j]!;
        const next = b.loop[j + 1]!;
        const over = overAt(loop[j]!, s);
        const at = over + REST + ticksOf(next.beforeS);
        const got = loop[j + 1]!.tells[0]!;
        const what = `loop ${i + 1}, the ${next.name} after the ${s.name} over at tick ${over}`;
        if (next.late) expect(got, `${what} (the role may walk in before it)`).toBeGreaterThanOrEqual(at);
        else due(r, got, over - ticksOf(s.recoveryS), at, what, got - ticksOf(next.beforeS));
      }
    }
  });

  it.each(SEEDS)('$name, l.134 and l.142: the opening begins when the last attack is over, with no rest before it, lasts `boss_opening_s`, and the loop starts again at its end', ({ seed }) => {
    const r = of(seed);
    const loops = loopsOf(r);
    let blasts = 0;
    for (const [i, loop] of loops.entries()) {
      const s = b.loop[N - 1]!;
      const last = loop[N - 1]!;
      const o = openingOf(r, loop);
      expect(o, `loop ${i + 1}: its opening`).toBeDefined();
      expect(o!.to, `loop ${i + 1}: its opening is over`).toBeGreaterThan(o!.from);
      const struck = last.strikes[last.strikes.length - 1]!;
      if (b.stunS !== null && !s.says && o!.from === struck) {
        // l.362: its own blast caught it. It stands stunned, open, from the strike's tick, and the opening follows.
        blasts += 1;
        due(r, o!.to, o!.from, o!.from + ticksOf(b.stunS) + OPENING, `loop ${i + 1}: the end of the opening after its own blast at tick ${struck}`);
      } else {
        const over = overAt(last, s);
        due(r, o!.from, over - ticksOf(s.recoveryS), over, `loop ${i + 1}: the first tick of the opening`, o!.from);
        due(r, o!.to, o!.from, o!.from + OPENING, `loop ${i + 1}: the end of the opening begun at tick ${o!.from}`, o!.to);
      }
      const next = r.attacks[(i + 1) * N]!;
      expect(next.tells[0]!, `loop ${i + 2}: its first tell, from the opening's end at tick ${o!.to}`).toBe(o!.to + ticksOf(b.loop[0]!.beforeS));
    }
    if (SAY) console.log(JSON.stringify({ blasts: { role: b.role, strong: b.strong, seed, blasts } }));
  });

  it.each(SEEDS)('$name: the knight kept where he was meant to, beyond the range the role\'s loop turns on', ({ seed }) => {
    const r = of(seed);
    if (b.role === 'Marksman') expect(r.nearest).toBeGreaterThan(MA.fallback.withinL);
    if (b.role === 'Warlord') expect(r.nearest).toBeGreaterThan(WA.reave.withinL);
    if (b.role === 'Bombardier') expect(r.nearest).toBeGreaterThan(BO.fleeL!);
  });
});
