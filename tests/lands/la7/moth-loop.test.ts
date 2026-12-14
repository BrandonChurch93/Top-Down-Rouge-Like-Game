// The loop of the land's Skylord, the Death's-Head Moth, in its plain and its stronger form, ridden on the
// real loop: the order of the attacks, and each tell, strike, flight, perch, rest and opening to the tick.
// (The Bombardier, the Marksman and the Warlord: ./boss-loop.test.ts. The Breaker and the Runner are NOT
// HELD here.)
//
// THE PLAN (game-plan/ENEMIES-bosses.md):
//   l.425: "Loop: Block Drop, rest (it flies to the ring wall and tears a new block from it, 1.2 s, in place
//     of the usual 0.8 s rest; Block Drop has no other recovery), Swoop, perch, Rookery Call, rest, Swoop,
//     perch, opening. The stronger form adds Cross Swoop and its perch after the second Swoop's perch."
//   l.427: "Perch: after a Swoop it lands at the far end, wings half folded, 1.5 s, open. Opening pose: it
//     lands in the middle of the ring ... 2.0 s."
//   l.434, card S1: "it dives along the lane at a fixed pace of 10 L/s ... so a lane of 12 L (wall to wall
//     across a 6 L ring) takes 1.2 s and a shorter lane less."; l.435: "Recovery: the perch (1.5 s, open)".
//   l.444, card S2: "Strike, 0.15 s: the block lands."; l.445: "Recovery: none of its own. The rest that
//     follows it in the loop is the 1.2 s flight to the ring wall to tear out a new block; it is counted
//     once, as that rest."
//   l.455, card S3: "Strike, 0.6 s"; l.456: "Recovery, 0.6 s: it takes off again."
//   l.462, card S4: "Cross Swoop (stronger Skylord; slotted after the second Swoop's perch, before the
//     opening)"; l.468: "Timeline: first tell 0 to 1.2 s; first dive 1.2 s to at most 2.4 s; second tell
//     from the end of the first dive for 1.2 s; second dive at most 1.2 s."; l.469: "Recovery: a perch of
//     1.5 s after the second, open."
//   l.136 to l.141: the rest is the land's, `boss_rest_by_land_s`; l.142: "`boss_opening_s` = 2.0 s at the
//     end of the loop."; l.146: "The first loop of a boss's first fight in a run plays every tell 0.2 s
//     longer (`boss_first_loop_extra_tell_s` = 0.2 s) ... Later loops get no extra time".
//   game-plan/boss-cards/LA7-gloaming-glade.md l.138, its signature Lost in the Dust: "if the knight is
//     inside the cloud when the next Swoop's tell would start, the Moth cannot find him. It drops to land at
//     the cloud's edge nearest it ... and searches for `deathshead.lost_open_s` = 2.0 s, open
//     (`open_bonus_boss`). Then it fans the cloud away with its wings and the Swoop starts with its full
//     tell." What makes it lost, and how often, is ./signatures.test.ts's; here a search is read of the
//     signature's own state (src/sim/boss/skylord-la7.ts, dustOwn(fight).lost) and its place and its time in
//     the loop are held.
//   game-plan/LEAD-RULINGS.md l.165 (LR108): "The ring locks, the entry plays, and the first full tell starts
//     when the last entry key's 0.25 s ends".
//   A Freeze (LEAD-RULINGS.md l.93, LR67): as ./boss-loop.test.ts holds it. A perch, a rest, a flight in a
//     rest's place, a search or an opening in which the Moth stood under a freeze (Enemy.stunUntil, the
//     weapons' clock) is held to be no shorter than its time and longer by no more than the ticks so stood;
//     every other one is held to the tick, and a tell and a dive always.
//     PICK (LEAD-RULINGS.md l.93 names the hold, not how a test knows one): the cause of a held tick is
//     read from the freezes the ride laid (statusLaid), not guessed from a late clock.
//     ROW O3892 (Dec 14, 2026), four words of this test's own, no fault of the code in any:
//     (a) l.427, "it lands in the middle of the ring": that the opening begins after the last perch's end
//     is true of any ride as the test reads one (two stretches said open never touch), so that line could
//     not fall. What the plan says of the way between them is held beside it: on the opening's first tick
//     the Moth stands in the middle of the fight's ring.
//     (b) The two bounds above alone let a hold that stood no clock at all go by (a late clock was asked to
//     be no sooner than its time, and it was not). So such a stretch is held to be longer by no less than
//     the ticks the Moth stood under a freeze LAID in it, after the tick it was laid on (sureOf), as
//     ./boss-loop.test.ts has it since ROW O3883.
//     (c) And they let a clock that stood a tick too long go by: the tick a freeze is laid on was counted
//     as a tick stood. PICK (LEAD-RULINGS.md l.93 says the freeze holds, not whether the tick it is laid
//     on is a tick held): it is none; the weapons lay the freeze when the body has moved on that tick, and
//     the hold begins with the next. So such a stretch is longer by no more than its ticks that BEGAN
//     under a freeze (mostOf). Where every freeze of a stretch was laid in it, the two bounds are one
//     figure.
//     (d) PICK, as src/sim/boss/index.ts (`frozen`) has it (LR67 names "walks, rests or recovers"; LR108
//     gives the entry's keys their time): no freeze holds the entry. The first tell of the fight is held
//     to the tick always, a freeze in the entry or none.
//
// THE HAND OF THE MEASURE is ./elite-ride.ts's: the bed's rider steers the knight till the fight's ring is
// locked; from then, on every tick, he rides to KEEP_L of the Moth on his own side of it. His health and the
// Moth's are filled before every tick. A ride ends when the first attack of the loop after LOOPS loops is
// told, or the fight is over.
// PICK (no line of the plan: the test's own knight), KEEP_L: no range of the Skylord's cards turns its loop
// ("When: any range", l.431, l.441, l.452, l.464), so he keeps where ./boss-loop.test.ts keeps him of the
// Bombardier. Where he stands when a Swoop would be told decides whether the Moth is lost; the test holds
// both ways and says which the ride took.
//
// NOT HELD (the plan gives them no time): the flight from the last perch to the middle of the ring before
// the opening (l.427), and the flight to the cloud's edge before a search (LA7 l.138).
//
// No number of the game is typed here: each time is the kit's or the data's, read by its name.
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { kitOf } from '../../../src/sim/boss/kit';
import { skylordKit } from '../../../src/sim/boss/skylord';
import { dustOwn } from '../../../src/sim/boss/skylord-la7';
import { levelId, ticksOf } from '../../../src/sim/contract/index';
import type { InputBody, LevelId, SimEvent, State } from '../../../src/sim/contract/index';
import { data } from '../../sim/integration/bed';
import { HURT, SAY, SEEDS, begin, hands, rideTo } from './elite-ride';
import { LA7_LOOP_MS } from './limits';
import { land } from './ride';

vi.setConfig({ testTimeout: LA7_LOOP_MS, hookTimeout: LA7_LOOP_MS });

/** The test's own choices, no number of the game: the loops a ride is ridden to; where the knight keeps, in the Bombardier's own keep (./boss-loop.test.ts); how near his place is near enough. */
const LOOPS = 3;
const SLACK_L = HURT / 4;

const EXTRA_S = kitOf(data, land.number).firstLoopExtraTellS;
/** The land's rest, read of the data by the plan's own name (l.136 to l.141). */
const REST_S = data.numbers('boss_rest_by_land_s')[land.number - 1]!;
const REST = ticksOf(REST_S);
const OPENING = ticksOf(data.number('boss_opening_s'));
const SK = skylordKit(data, land.number);
const PERCH = ticksOf(SK.perchS);
/** The longest dive: the ring from wall to wall at the dive's pace (l.434). */
const DIVE_MOST = ticksOf((2 * SK.ringR) / SK.swoop.paceLs);
/** The search of a lost Moth (LA7-gloaming-glade.md l.138), by the data's own name. */
const SEARCH = ticksOf(data.number('deathshead.lost_open_s'));
/** PICK (the head of the file): where the knight keeps, read of the kit of the land's Bombardier, in L. */
const KEEP_L = data.number('bombardier.keep_from_L');

const FORMS = [false, true].map((strong) => ({
  strong,
  // l.425 and l.462.
  loop: strong
    ? [SK.drop.name, SK.swoop.name, SK.call.name, SK.swoop.name, SK.cross.name]
    : [SK.drop.name, SK.swoop.name, SK.call.name, SK.swoop.name],
}));
type Form = (typeof FORMS)[number];

interface Where {
  level: LevelId;
  fight: number;
  atS: number;
  body: string;
}
/** The land's first level whose list of fights holds the Skylord in the form, and that fight's place in it; undefined: the land has none. */
function whereOf(strong: boolean): Where | undefined {
  for (const row of land.levels) {
    const level = levelId({ land: land.number, level: row.level });
    const fights = data.level(level).fights;
    const fight = fights.findIndex((f) => {
      const r = f.row as { role?: string; strongerForm?: boolean; giantOf?: readonly string[]; lord?: boolean };
      return r.giantOf === undefined && r.lord !== true && r.role === 'Skylord' && (r.strongerForm === true) === strong;
    });
    if (fight >= 0) return { level, fight, atS: fights[fight]!.atS, body: (fights[fight]!.row as { body: string }).body };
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
interface Stretch {
  from: number;
  to: number;
}
interface Ride {
  strong: boolean;
  seed: number;
  level: LevelId;
  steps: number;
  /** The tick the fight's ring was locked; -1: the ride never came to it. */
  fought: number;
  attacks: Attack[];
  /** Each stretch the fight said open: from its first tick to the first tick it no longer did (-1: still open). */
  open: Stretch[];
  /** Each stretch the signature said the Moth lost (dustOwn(fight).lost): the same way. */
  lost: Stretch[];
  /** ROW O3892 (a): the middle of the fight's ring, in L; null: the fight had none when the ring was locked. */
  ring: { x: number; y: number } | null;
  /** ROW O3892 (a): where the Moth stood on the first tick of each stretch said open: the tick and its place, in L. */
  landed: { tick: number; x: number; y: number }[];
  /** The ticks at whose end the Moth stood under a freeze or a stun of the weapons' (Enemy.stunUntil). */
  held: number[];
  /** The freezes laid on the Moth (the event statusLaid): the tick and the weapon that laid it. */
  froze: { tick: number; weapon: string }[];
  ended: string;
}

function ride(f: Form, where: Where, seed: number): Ride {
  const { sim, bed, cap } = begin({ level: where.level, atS: where.atS }, seed);
  const state: State = sim.state;
  const out: Ride = { strong: f.strong, seed, level: where.level, steps: 0, fought: -1, attacks: [], open: [], lost: [], ring: null, landed: [], held: [], froze: [], ended: 'the level\'s cap' };
  let id = -1;
  const mark = (list: Stretch[], on: boolean, tick: number): void => {
    const last = list[list.length - 1];
    if (on && (last === undefined || last.to >= 0)) list.push({ from: tick, to: -1 });
    if (!on && last !== undefined && last.to < 0) last.to = tick;
  };
  while (state.run.end === null && out.steps < cap) {
    hands(state, id);
    const body = id < 0 ? undefined : state.enemies.find((e) => e.id === id && !e.gone);
    let inputs: InputBody[] = bed.inputs(state);
    if (body !== undefined && state.run.overlay === null) {
      const k = state.rider.pos;
      const d = Math.hypot(k.x - body.pos.x, k.y - body.pos.y);
      const ux = d > 0 ? (k.x - body.pos.x) / d : 1;
      const uy = d > 0 ? (k.y - body.pos.y) / d : 0;
      inputs = rideTo(state, { x: body.pos.x + ux * KEEP_L, y: body.pos.y + uy * KEEP_L }, SLACK_L);
    }
    const events: readonly SimEvent[] = sim.step(inputs).events;
    out.steps += 1;
    const tick = state.clock.tick;
    const fight = state.boss;
    if (id < 0 && fight !== null && fight.fight === where.fight && fight.stage === 'fight') {
      id = fight.enemyId;
      out.fought = tick;
      out.ring = fight.ring === null ? null : { x: fight.ring.x, y: fight.ring.y };
    }
    let over = false;
    for (const e of events) {
      if ((e.type === 'bossKilled' || e.type === 'bossEscaped') && id >= 0) over = true;
      if (id < 0) continue;
      if (e.type === 'statusLaid' && e.id === id && e.status === 'freeze') out.froze.push({ tick, weapon: e.weapon });
      if (e.type !== 'attackBeat' || e.id !== id) continue;
      let now = out.attacks[out.attacks.length - 1];
      // A new attack begins at a tell of another name's, or at a tell after the dives of the one before are
      // all struck (a Swoop has one, a Cross Swoop two) or its recovery was said.
      if (e.beat === 'tell' && (now === undefined || now.name !== e.attack || now.rec >= 0 || now.strikes.length >= (now.name === SK.cross.name ? 2 : 1))) {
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
    const live = id >= 0 && fight !== null;
    mark(out.open, live && fight.open === true, tick);
    if (boss !== undefined && out.open[out.open.length - 1]?.from === tick) out.landed.push({ tick, x: boss.pos.x, y: boss.pos.y });
    mark(out.lost, live && dustOwn(fight).lost !== null, tick);
    if (out.attacks.length > LOOPS * f.loop.length) {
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

/** The first tick of each stretch the Moth stood held. */
const heldFrom = (r: Ride): number[] => r.held.filter((t, i) => i === 0 || r.held[i - 1] !== t - 1);

/**
 * LR67, ROW O3892 (b): the ticks the Moth stood held FOR SURE in a stretch that runs from `from` and is over at
 * `till`: of each run of ticks it stood under a freeze laid in that stretch (the run's first tick is no sooner
 * than `from` and sooner than `till`), the ticks after its first that are sooner than `till`.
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

/**
 * LR67, ROW O3892 (c): the ticks of a stretch that runs from `from` and is over at `till` that BEGAN under a
 * freeze, at the most: its ticks at whose end the Moth stood held, and at the end of the tick before as well.
 */
const mostOf = (r: Ride, from: number, till: number): number => r.held.filter((t, i) => t >= from && t <= till && i > 0 && r.held[i - 1] === t - 1).length;

describe('the land\'s Skylord by the data', () => {
  it('the land holds it in its plain and in its stronger form; its rest is the land\'s (l.136 to l.141), its opening `boss_opening_s` (l.142), its perch shorter than its opening (l.427)', () => {
    for (const f of FORMS) expect(whereOf(f.strong), f.strong ? 'the stronger form' : 'the plain form').toBeDefined();
    expect(SK.restS).toBe(REST_S);
    expect(ticksOf(SK.openingS)).toBe(OPENING);
    expect(PERCH).toBeGreaterThan(0);
    expect(PERCH).toBeLessThan(OPENING);
    expect(DIVE_MOST).toBeGreaterThan(0);
    expect(SEARCH).toBeGreaterThan(0);
    expect(KEEP_L).toBeGreaterThan(0);
  });
});

describe.each(FORMS.flatMap((f) => {
  const where = whereOf(f.strong);
  return where === undefined ? [] : [{ f, where, name: where.body, level: where.level }];
}))('the loop of the $name (Skylord), $level', ({ f, where }) => {
  const N = f.loop.length;
  const of = (seed: number): Ride => {
    const k = `${f.strong} ${seed}`;
    const had = RIDES.get(k);
    if (had !== undefined) return had;
    const made = ride(f, where, seed);
    RIDES.set(k, made);
    return made;
  };
  /** The loops of a ride: its attacks by the loop's length, as they were told. */
  const loopsOf = (r: Ride): Attack[][] => Array.from({ length: LOOPS }, (_, i) => r.attacks.slice(i * N, (i + 1) * N));
  /** The stretches said open that begin from a tick on and before another. */
  const openIn = (r: Ride, from: number, before: number): Stretch[] => r.open.filter((o) => o.from >= from && o.from < before);
  /** The first tell of the loop after loop i. */
  const nextTold = (r: Ride, i: number): number => r.attacks[(i + 1) * N]!.tells[0]!;
  /** LR67: a clock due at a tick came on it, or, where the Moth stood under a freeze in its span, later by no less than the ticks it stood held for sure (ROW O3892 (b)) and by no more than the ticks that began under a freeze (ROW O3892 (c)). */
  const due = (r: Ride, got: number, from: number, at: number, what: string): void => {
    const stood = r.held.filter((t) => t >= from - 1 && t <= got).length;
    if (stood === 0) expect(got, what).toBe(at);
    else {
      expect(got, `${what} (under a freeze for ${stood} ticks, held for sure for ${sureOf(r, from, got)} of them)`).toBeGreaterThanOrEqual(at + sureOf(r, from, got));
      expect(got, `${what} (under a freeze for ${stood} ticks, ${mostOf(r, from, got)} of them begun under it)`).toBeLessThanOrEqual(at + mostOf(r, from, got));
    }
  };
  /** The perch after a dive struck at a tick: the first stretch said open from that tick on. It begins when the dive ends, no later than the longest dive (l.434), lasts the perch (l.427) and returns its end. */
  const perchAfter = (r: Ride, struck: number, what: string): number => {
    const p = r.open.find((o) => o.from >= struck);
    expect(p, `${what}: its perch`).toBeDefined();
    expect(p!.from - struck, `${what}: the dive, in ticks`).toBeGreaterThan(0);
    expect(p!.from - struck, `${what}: the dive, in ticks`).toBeLessThanOrEqual(DIVE_MOST);
    due(r, p!.to, p!.from, p!.from + PERCH, `${what}: the end of the perch begun at tick ${p!.from}`);
    return p!.to;
  };

  beforeAll(() => {
    if (SAY) console.log(JSON.stringify({ consts: { strong: f.strong, where, KEEP_L, REST_S, REST, OPENING, PERCH, DIVE_MOST, SEARCH, EXTRA_S, entryS: SK.entryS, drop: { tellS: SK.drop.tellS, strikeS: SK.drop.strikeS, flightS: SK.drop.flightS }, swoopTellS: SK.swoop.tellS, call: { tellS: SK.call.tellS, strikeS: SK.call.strikeS, recoveryS: SK.call.recoveryS }, crossTellS: SK.cross.tellS, loop: f.loop } }));
  });

  it.each(SEEDS)(`$name, l.425: the fight is come to and ${LOOPS} loops are ridden; every loop is the plan's attacks in the plan's order, and no other is told`, ({ seed }) => {
    const r = of(seed);
    expect(r.fought, 'the tick the ring was locked').toBeGreaterThan(0);
    expect(r.ended).toBe('loops');
    for (const [i, loop] of loopsOf(r).entries()) expect(loop.map((a) => a.name), `loop ${i + 1}`).toEqual(f.loop);
    // The first attack of the loop after them is the loop's first again.
    expect(r.attacks[LOOPS * N]?.name).toBe(f.loop[0]);
    // LR67's hold is a weapon's freeze: each stretch the Moth stood held begins on the tick one was laid on it.
    expect(heldFrom(r), 'the stretches held, against the freezes laid').toEqual(r.froze.map((z) => z.tick));
  });

  it.each(SEEDS)('$name, l.146: each tell runs its card\'s time to its strike or its dive, in the first loop the kit\'s longer one, and in no later loop; a Cross Swoop has two', ({ seed }) => {
    const tellS = [SK.drop.tellS, SK.swoop.tellS, SK.call.tellS, SK.swoop.tellS, SK.cross.tellS];
    for (const [i, loop] of loopsOf(of(seed)).entries()) {
      for (const [j, a] of loop.entries()) {
        const n = a.name === SK.cross.name ? 2 : 1;
        const what = `loop ${i + 1}, the ${a.name} told at tick ${a.tells[0]!}`;
        expect(a.tells, `${what}: its tells`).toHaveLength(n);
        expect(a.strikes, `${what}: its strikes`).toHaveLength(n);
        for (let t = 0; t < n; t += 1) expect(a.strikes[t]! - a.tells[t]!, `${what}, tell ${t + 1}`).toBe(ticksOf(tellS[j]! + (i === 0 ? EXTRA_S : 0)));
        // Of the four cards the Rookery Call alone has a recovery of its own (l.456).
        if (a.name === SK.call.name) expect(a.rec - a.strikes[0]!, `${what}: its recovery is said when its strike has run`).toBe(ticksOf(SK.call.strikeS));
        else expect(a.rec, `${what}: no recovery is said`).toBe(-1);
      }
    }
    expect(ticksOf(SK.drop.tellS + EXTRA_S), 'the first loop\'s tell is the longer').toBeGreaterThan(ticksOf(SK.drop.tellS));
  });

  it.each(SEEDS)('$name, LR108, l.425 and l.445: the first loop begins when the entry ends; after a Block Drop the flight in the rest\'s place, then the Swoop is told; or, the Moth lost (LA7 l.138), it searches, open, and the Swoop is told as the search ends', ({ seed }) => {
    const r = of(seed);
    const loops = loopsOf(r);
    // ROW O3892 (d): no freeze holds the entry (the head of the file): to the tick, a freeze in it or none.
    expect(loops[0]![0]!.tells[0]!, 'the first tell of the fight, from the tick the ring was locked').toBe(r.fought + ticksOf(SK.entryS));
    let searches = 0;
    for (const [i, loop] of loops.entries()) {
      const drop = loop[0]!;
      const swoop = loop[1]!;
      const what = `loop ${i + 1}, the Swoop after the Block Drop struck at tick ${drop.strikes[0]!}`;
      const landed = drop.strikes[0]! + ticksOf(SK.drop.strikeS);
      const flown = landed + ticksOf(SK.drop.flightS);
      const lost = r.lost.filter((l) => l.from >= drop.tells[0]! && l.from < swoop.tells[0]!);
      const open = openIn(r, drop.tells[0]!, swoop.tells[0]!);
      if (lost.length === 0) {
        expect(open, `${what}: nothing is open before it`).toHaveLength(0);
        due(r, swoop.tells[0]!, landed, flown, what);
        continue;
      }
      searches += 1;
      expect(lost, `${what}: one search`).toHaveLength(1);
      expect(open, `${what}: one open stretch, the search`).toHaveLength(1);
      // It is lost no sooner than the Swoop's tell would start, and stands open only once it is.
      expect(lost[0]!.from, `${what}: the tick it was lost`).toBeGreaterThanOrEqual(flown);
      expect(open[0]!.from, `${what}: the first tick of the search`).toBeGreaterThanOrEqual(lost[0]!.from);
      due(r, open[0]!.to, open[0]!.from, open[0]!.from + SEARCH, `${what}: the end of the search begun at tick ${open[0]!.from}`);
      expect(swoop.tells[0]!, `${what}: told as the search ends`).toBe(open[0]!.to);
    }
    if (SAY) console.log(JSON.stringify({ searches: { strong: f.strong, seed, searches } }));
  });

  it.each(SEEDS)('$name, l.427 and l.434: each Swoop\'s dive is no longer than the ring is wide at its pace; its perch follows, open, for the kit\'s time; the Rookery Call is told as the first perch ends', ({ seed }) => {
    const r = of(seed);
    for (const [i, loop] of loopsOf(r).entries()) {
      const first = perchAfter(r, loop[1]!.strikes[0]!, `loop ${i + 1}, the first Swoop struck at tick ${loop[1]!.strikes[0]!}`);
      expect(loop[2]!.tells[0]!, `loop ${i + 1}: the Rookery Call, from the first perch's end`).toBe(first);
      perchAfter(r, loop[3]!.strikes[0]!, `loop ${i + 1}, the second Swoop struck at tick ${loop[3]!.strikes[0]!}`);
    }
  });

  it.each(SEEDS)('$name, l.425 and l.456: after the Rookery Call its recovery and the land\'s rest, then the second Swoop is told', ({ seed }) => {
    const r = of(seed);
    for (const [i, loop] of loopsOf(r).entries()) {
      const call = loop[2]!;
      due(r, loop[3]!.tells[0]!, call.rec, call.rec + ticksOf(SK.call.recoveryS) + REST, `loop ${i + 1}, the second Swoop after the Rookery Call's recovery said at tick ${call.rec}`);
    }
  });

  if (f.strong) {
    it.each(SEEDS)('$name, l.462, l.468 and l.469: the Cross Swoop is told as the second Swoop\'s perch ends; its second tell begins as its first dive ends; a perch follows its second dive', ({ seed }) => {
      const r = of(seed);
      for (const [i, loop] of loopsOf(r).entries()) {
        const cross = loop[4]!;
        const what = `loop ${i + 1}, the Cross Swoop told at tick ${cross.tells[0]!}`;
        const perched = r.open.find((o) => o.from >= loop[3]!.strikes[0]!)!;
        expect(cross.tells[0]!, `${what}: from the second Swoop's perch's end`).toBe(perched.to);
        expect(cross.tells[1]! - cross.strikes[0]!, `${what}: its first dive, in ticks`).toBeGreaterThan(0);
        expect(cross.tells[1]! - cross.strikes[0]!, `${what}: its first dive, in ticks`).toBeLessThanOrEqual(DIVE_MOST);
        perchAfter(r, cross.strikes[1]!, `${what}, its second dive struck at tick ${cross.strikes[1]!}`);
      }
    });
  }

  it.each(SEEDS)('$name, l.425 and l.142: a loop holds its perches, its opening and, where the Moth was lost, its search, and no other open stretch; the opening is the last, lasts `boss_opening_s`, and the loop starts again at its end', ({ seed }) => {
    const r = of(seed);
    const loops = loopsOf(r);
    for (const [i, loop] of loops.entries()) {
      const from = loop[0]!.tells[0]!;
      const next = nextTold(r, i);
      const open = openIn(r, from, next);
      const lost = r.lost.filter((l) => l.from >= from && l.from < next);
      // Two Swoops' perches, the Cross Swoop's in the stronger form, and the opening.
      expect(open, `loop ${i + 1}: its open stretches`).toHaveLength((f.strong ? 3 : 2) + 1 + lost.length);
      const o = open[open.length - 1]!;
      const perched = open[open.length - 2]!;
      // PICK (l.427 gives the flight to the middle of the ring no time): the opening begins after the last perch's end, how long after is not held.
      expect(o.from, `loop ${i + 1}: the first tick of the opening, after the last perch's end`).toBeGreaterThan(perched.to);
      // ROW O3892 (a), l.427: it has landed in the middle of the ring (SLACK_L: how near is near enough, the test's own).
      const stood = r.landed.find((l) => l.tick === o.from)!;
      expect(Math.hypot(stood.x - r.ring!.x, stood.y - r.ring!.y), `loop ${i + 1}: the Moth on the first tick of the opening, from the middle of the ring, in L`).toBeLessThanOrEqual(SLACK_L);
      due(r, o.to, o.from, o.from + OPENING, `loop ${i + 1}: the end of the opening begun at tick ${o.from}`);
      expect(next, `loop ${i + 2}: its first tell, from the opening's end`).toBe(o.to);
    }
  });
});
