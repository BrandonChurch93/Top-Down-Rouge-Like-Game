// The loop of the land's Breaker, the Briar Boggart, in its plain and its stronger form, ridden on the real
// loop: the order of the attacks, and each tell, run, Wall Stun, open recovery, rest and opening to the tick.
// (The Bombardier, the Marksman and the Warlord: ./boss-loop.test.ts. The Skylord: ./moth-loop.test.ts. The
// Runner is NOT HELD here.)
//
// THE PLAN (game-plan/ENEMIES-bosses.md):
//   l.253: "Loop (`breaker.loop`): Charge, rest, Overhead Smash (if the rider is within 3.5 L; otherwise a
//     second Charge), rest, Quake Stomp, opening. A Charge that ends in the ring wall replaces the next rest
//     with Wall Stun."
//   l.261, card B1: "the Ogre runs the lane club first at a fixed pace of 8 L/s, so the full 8 L lane takes
//     1.0 s and a shorter lane less"; l.262: "Recovery, 0.7 s, if it stops short of the wall ... If it
//     reaches the ring wall: Wall Stun instead, 1.8 s ... and is open".
//   l.267, card B2: "When: the rider is within 3.5 L at this point of the loop."; l.270: "Strike, 0.15 s";
//     l.271: "Recovery, 1.2 s ... Open (opening bonus, can be staggered)."
//   l.283, card B3: "Strike, 1.0 s"; l.284: "Recovery, 0.8 s".
//   l.289, card B4: "Twin Charge (stronger Breaker; slotted after Quake Stomp, before the opening)"; l.292:
//     "When the first run ends, a second lane appears at once from where the Ogre stopped ... and fills for
//     1.1 s."; l.295: "Timeline: first tell 0 to 1.1 s; first run 1.1 s to at most 2.1 s; second tell from
//     the end of the first run for 1.1 s; second run at most 1.0 s."; l.296: "Recovery: if the first run
//     reaches the wall, the Ogre takes Wall Stun (1.8 s, open) and the second run is cancelled before its lane
//     shows; Twin Charge ends and the loop goes on to the opening. If the second run reaches the wall, Wall
//     Stun replaces the skid. Otherwise a 0.9 s skid after the second run. The second lane also follows the
//     way-out rule: if it would leave no way out, it is cancelled the same way, with the 0.9 s skid."
//   l.134: "Every boss runs a loop: a fixed order of attacks, each followed by a rest, and at the end of the
//     loop an opening."; l.136 to l.141: the rest is the land's, `boss_rest_by_land_s`; l.142:
//     "`boss_opening_s` = 2.0 s at the end of the loop."
//   l.145: "If the plain attack itself would fail the check (the knight pinned against a wall by a block),
//     the boss takes its rest instead." A place of the loop whose attack is not told holds the land's rest
//     in its place, and the loop goes on as after that attack (src/sim/boss/index.ts, restInstead: the way-out
//     check of l.144; a lane a solid leaves shorter than the front that hurts, the lead's ruling of Dec 6,
//     2026, 9:35 PM MT). Which of the two it was is the frame's and is NOT HELD here; that the rest stands
//     there, and for how long, is.
//   l.146: "The first loop of a boss's first fight in a run plays every tell 0.2 s longer
//     (`boss_first_loop_extra_tell_s` = 0.2 s) ... Later loops get no extra time".
//   game-plan/boss-cards/LA7-gloaming-glade.md l.54, its signature Standing Stone: "If the knight is inside
//     the strip when the band passes the stone, the Boggart ... flies into a tantrum ... for
//     `boggart.tantrum_open_s` = 1.5 s, open (`open_bonus_boss`). Then it goes to haul out the stone, which is
//     its normal opening."; l.58, the stronger form: "the Twin Charge, slotted after Quake Stomp". What earns
//     a tantrum is ./signatures.test.ts's; here one is read of the signature's own state
//     (src/sim/boss/breaker-la7.ts, standingStoneOwn(fight).tantrum) and its place and its time in the loop
//     are held: after the Quake's recovery; in the plain form the opening follows it at once; in the stronger
//     form the Twin Charge is told as it ends, the rest between them used up (the PICK of breaker-la7.ts).
//   game-plan/LEAD-RULINGS.md l.165 (LR108): "The ring locks, the entry plays, and the first full tell starts
//     when the last entry key's 0.25 s ends".
//   A Freeze (LEAD-RULINGS.md l.93, LR67): as ./boss-loop.test.ts holds it. A recovery, a rest, a Wall Stun,
//     a tantrum or an opening in which the Boggart stood under a freeze (Enemy.stunUntil, the weapons' clock)
//     is held to be no shorter than its time and longer by no more than the ticks so stood; every other one
//     is held to the tick, and a tell, a run and a strike always.
//     PICK (LEAD-RULINGS.md l.93 names the hold, not how a test knows one): the cause of a held tick is
//     read from the freezes the ride laid (statusLaid), not guessed from a late clock.
//
// THE HAND OF THE MEASURE is ./elite-ride.ts's: the bed's rider steers the knight till the fight's ring is
// locked; from then, on every tick, he rides to his keep of the Boggart. His health and the Boggart's are
// filled before every tick. A ride ends on the tick its last loop's opening ends, or when the fight is over.
// PICK (no line of the plan: the test's own knight), two keeps, so that the rides come to both attacks of
// the second place, to a run that ends in the wall and to one that does not, and to both runs of a Twin
// Charge:
//   near: on his own side of the Boggart, halfway between the Charge's range and the Smash's
//     (`breaker.charge.range_min_L`, `breaker.smash.range_L`), so inside both;
//   far: across the middle of the ring from the Boggart, a ring's radius from it (`boss_arena_radius_L`), so
//     outside the Smash's range and with the longest run before the wall.
// PICK (events alone do not say which place of the loop a rest stood in): each attack is filed under its
// loop and its place by the frame's own count (src/sim/boss/index.ts, bossOwn(fight).loop and .step), read
// and never written. Every tick held here is an event's (attackBeat) or the fight's own word (BossFight.open).
//
// THE PREMISE, ride by ride: a case below asks of a ride what the ride came to, and nothing of a ride that came
// to nothing of the kind: a first place that told, a Charge in the place of the Smash, a run into the wall, a
// tantrum, a clock under a freeze, an opening of its own. What each ride comes to is the table COMES, MEASURED
// in these rides; a ride is asked to come to its row and to no other thing, so the test says which rides ask
// what; and every thing of THINGS is asked to be come to in some ride.
// PICK (no line of the plan: what a ride comes to is the hand's and the seed's): the rows are the measure's.
//
// NOT HELD: why a place was not told (above); where a mark lies; the stone and its strip
// (./signatures.test.ts).
//
// No number of the game is typed here: each time is the kit's or the data's, read by its name.
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { standingStoneOwn } from '../../../src/sim/boss/breaker-la7';
import { bossOwn } from '../../../src/sim/boss/index';
import { kitOf } from '../../../src/sim/boss/kit';
import { levelId, ticksOf } from '../../../src/sim/contract/index';
import type { InputBody, LevelId, SimEvent, State } from '../../../src/sim/contract/index';
import { data } from '../../sim/integration/bed';
import { HURT, SAY, SEEDS, begin, hands, rideTo } from './elite-ride';
import { LA7_LOOP_MS } from './limits';
import { land } from './ride';

vi.setConfig({ testTimeout: LA7_LOOP_MS, hookTimeout: LA7_LOOP_MS });

/** The test's own choices, no number of the game: the loops a ride is ridden to; how near a place is near enough. */
const LOOPS = 3;
const SLACK_L = HURT / 4;

const KIT = kitOf(data, land.number);
const B = KIT.breaker;
const EXTRA_S = KIT.firstLoopExtraTellS;
/** The land's rest, read of the data by the plan's own name (l.136 to l.141). */
const REST_S = data.numbers('boss_rest_by_land_s')[land.number - 1]!;
const REST = ticksOf(REST_S);
const OPENING = ticksOf(data.number('boss_opening_s'));
const ENTRY = ticksOf(B.entryS);
/** The longest run: the Charge's whole lane at its pace (l.261). */
const RUN_MOST = ticksOf(B.charge.lengthL / B.charge.paceLs);
const WALL = ticksOf(B.wallStunS);
/** The tantrum of the Standing Stone (LA7-gloaming-glade.md l.54), by the data's own name. */
const TANTRUM = ticksOf(data.number('boggart.tantrum_open_s'));
/** PICK (the head of the file): the two keeps of the test's knight, in L. */
const NEAR_L = (B.charge.rangeMinL + B.smash.rangeL) / 2;
const FAR_L = KIT.ringR;

const CARDS = [B.charge, B.smash, B.quake, B.twin];
const NAMES = CARDS.map((c) => c.name);
/** The ticks of a card's tell in a loop (l.146). */
const tellOf = (name: string, loop: number): number => ticksOf(CARDS.find((c) => c.name === name)!.tellS + (loop === 0 ? EXTRA_S : 0));

const FORMS = [false, true].map((strong) => ({
  strong,
  // l.253 and l.289: what each place of the loop may tell.
  places: strong
    ? [[B.charge.name], [B.smash.name, B.charge.name], [B.quake.name], [B.twin.name]]
    : [[B.charge.name], [B.smash.name, B.charge.name], [B.quake.name]],
}));
type Form = (typeof FORMS)[number];
const HANDS = ['near', 'far'] as const;
type Hand = (typeof HANDS)[number];

interface Where {
  level: LevelId;
  fight: number;
  atS: number;
  body: string;
}
/** The land's first level whose list of fights holds the Breaker in the form, and that fight's place in it; undefined: the land has none. */
function whereOf(strong: boolean): Where | undefined {
  for (const row of land.levels) {
    const level = levelId({ land: land.number, level: row.level });
    const fights = data.level(level).fights;
    const fight = fights.findIndex((f) => {
      const r = f.row as { role?: string; strongerForm?: boolean; giantOf?: readonly string[]; lord?: boolean };
      return r.giantOf === undefined && r.lord !== true && r.role === 'Breaker' && (r.strongerForm === true) === strong;
    });
    if (fight >= 0) return { level, fight, atS: fights[fight]!.atS, body: (fights[fight]!.row as { body: string }).body };
  }
  return undefined;
}

interface Attack {
  name: string;
  /** The loop and the place it was told in, from 0, by the frame's own count. */
  loop: number;
  place: number;
  /** The ticks a tell of it was said, a strike of it, and the tick its recovery was (-1: not said). */
  tells: number[];
  strikes: number[];
  rec: number;
  /** How far the knight was from the Boggart on the tick of its first tell, before the tick and after it, in L. */
  away: [number, number];
}
interface Stretch {
  from: number;
  to: number;
}
interface Ride {
  strong: boolean;
  hand: Hand;
  seed: number;
  level: LevelId;
  steps: number;
  /** The tick the fight's ring was locked; -1: the ride never came to it. */
  fought: number;
  attacks: Attack[];
  /** A beat of the body's that is none of the kit's four cards (the signature's): its name, its class, its tick. */
  others: { name: string; class: string; beat: string; tick: number }[];
  /** Each stretch the fight said open: from its first tick to the first tick it no longer did (-1: still open). */
  open: Stretch[];
  /** Each stretch the signature said a tantrum owed (standingStoneOwn(fight).tantrum): the same way. */
  owed: Stretch[];
  /** The ticks at whose end the Boggart stood under a freeze or a stun of the weapons' (Enemy.stunUntil). */
  held: number[];
  /** The freezes laid on the Boggart (the event statusLaid): the tick and the weapon that laid it. */
  froze: { tick: number; weapon: string }[];
  /** The loops the frame counted played through at the ride's end. */
  loops: number;
  ended: string;
}

function ride(f: Form, hand: Hand, where: Where, seed: number): Ride {
  const { sim, bed, cap } = begin({ level: where.level, atS: where.atS }, seed);
  const state: State = sim.state;
  const out: Ride = { strong: f.strong, hand, seed, level: where.level, steps: 0, fought: -1, attacks: [], others: [], open: [], owed: [], held: [], froze: [], loops: 0, ended: 'the level\'s cap' };
  let id = -1;
  const mark = (list: Stretch[], on: boolean, tick: number): void => {
    const last = list[list.length - 1];
    if (on && (last === undefined || last.to >= 0)) list.push({ from: tick, to: -1 });
    if (!on && last !== undefined && last.to < 0) last.to = tick;
  };
  const awayOf = (): number => {
    const body = state.enemies.find((e) => e.id === id && !e.gone);
    return body === undefined ? -1 : Math.hypot(state.rider.pos.x - body.pos.x, state.rider.pos.y - body.pos.y);
  };
  while (state.run.end === null && out.steps < cap) {
    hands(state, id);
    const body = id < 0 ? undefined : state.enemies.find((e) => e.id === id && !e.gone);
    let inputs: InputBody[] = bed.inputs(state);
    const before = awayOf();
    if (body !== undefined && state.run.overlay === null) {
      const k = state.rider.pos;
      const d = Math.hypot(k.x - body.pos.x, k.y - body.pos.y);
      // Near: on his own side of the Boggart.
      let ux = d > 0 ? (k.x - body.pos.x) / d : 1;
      let uy = d > 0 ? (k.y - body.pos.y) / d : 0;
      let keep = NEAR_L;
      if (hand === 'far') {
        keep = FAR_L;
        // Far: across the middle of the ring; where the Boggart stands on the middle, on his own side as near.
        const ring = state.boss?.ring;
        const c = ring ? Math.hypot(ring.x - body.pos.x, ring.y - body.pos.y) : 0;
        if (ring && c > SLACK_L) {
          ux = (ring.x - body.pos.x) / c;
          uy = (ring.y - body.pos.y) / c;
        }
      }
      inputs = rideTo(state, { x: body.pos.x + ux * keep, y: body.pos.y + uy * keep }, SLACK_L);
    }
    const events: readonly SimEvent[] = sim.step(inputs).events;
    out.steps += 1;
    const tick = state.clock.tick;
    const fight = state.boss;
    if (id < 0 && fight !== null && fight.fight === where.fight && fight.stage === 'fight') {
      id = fight.enemyId;
      out.fought = tick;
    }
    const live = id >= 0 && fight !== null;
    const own = live ? bossOwn(fight) : undefined;
    let over = false;
    for (const e of events) {
      if ((e.type === 'bossKilled' || e.type === 'bossEscaped') && id >= 0) over = true;
      if (id < 0) continue;
      if (e.type === 'statusLaid' && e.id === id && e.status === 'freeze') out.froze.push({ tick, weapon: e.weapon });
      if (e.type !== 'attackBeat' || e.id !== id) continue;
      if (!NAMES.includes(e.attack) || own === undefined) {
        out.others.push({ name: e.attack, class: e.class, beat: e.beat, tick });
        continue;
      }
      let now = out.attacks[out.attacks.length - 1];
      // A new attack begins at a tell in another place of the loop, or in another loop.
      if (e.beat === 'tell' && (now === undefined || now.loop !== own.loop || now.place !== own.step)) {
        now = { name: e.attack, loop: own.loop, place: own.step, tells: [], strikes: [], rec: -1, away: [before, awayOf()] };
        out.attacks.push(now);
      }
      if (now === undefined || now.name !== e.attack) {
        out.others.push({ name: e.attack, class: e.class, beat: e.beat, tick });
        continue;
      }
      if (e.beat === 'tell' && !now.tells.includes(tick)) now.tells.push(tick);
      if (e.beat === 'strike' && !now.strikes.includes(tick)) now.strikes.push(tick);
      if (e.beat === 'recovery' && now.rec < 0) now.rec = tick;
    }
    const boss = id < 0 ? undefined : state.enemies.find((e) => e.id === id && !e.gone);
    if (boss !== undefined && boss.stunUntil > tick) out.held.push(tick);
    mark(out.open, live && fight.open === true, tick);
    mark(out.owed, live && standingStoneOwn(fight).tantrum, tick);
    if (own !== undefined) out.loops = own.loop;
    if (out.loops >= LOOPS) {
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
const rideOf = (f: Form, hand: Hand, where: Where, seed: number): Ride => {
  const k = `${f.strong} ${hand} ${seed}`;
  const had = RIDES.get(k);
  if (had !== undefined) return had;
  const made = ride(f, hand, where, seed);
  RIDES.set(k, made);
  return made;
};

/** The first tick of each stretch the Boggart stood held. */
const heldFrom = (r: Ride): number[] => r.held.filter((t, i) => i === 0 || r.held[i - 1] !== t - 1);

/** The ticks the Boggart stood held in the span of a clock: from the tick before the clock began to the tick it came. */
const stoodIn = (r: Ride, got: number, from: number): number => r.held.filter((t) => t >= from - 1 && t <= got).length;

/** LR67: a clock due at a tick came on it, or, where the Boggart stood under a freeze in its span, no sooner and later by no more than the ticks so stood. */
const due = (r: Ride, got: number, from: number, at: number, what: string): void => {
  const stood = stoodIn(r, got, from);
  if (stood === 0) expect(got, what).toBe(at);
  else {
    expect(got, `${what} (under a freeze for ${stood} ticks)`).toBeGreaterThanOrEqual(at);
    expect(got, `${what} (under a freeze for ${stood} ticks)`).toBeLessThanOrEqual(at + stood);
  }
};

/** What a walk of a ride holds: one part of the plan a test; 'none': it holds nothing and counts. */
type Part = 'none' | 'first' | 'tells' | 'charge' | 'smash' | 'quake' | 'twin' | 'rests' | 'opening';
/** What a walk saw of a ride, for the test of what the rides come to and for LA7_SAY. */
interface Seen {
  told: Record<string, number>;
  rests: number;
  stuns: number;
  skids: number;
  twoRuns: number;
  tantrums: number;
}
/** What a walk saw besides, for THE PREMISE: the things the cases lean on, each counted where the walk comes to it. */
interface Came extends Seen {
  /** The first place of the first loop told its attack. */
  first: number;
  /** A Charge told in the place of the Smash. */
  second: number;
  /** A Twin Charge whose last run ended in the wall, and one whose last run ended short of it: of `stuns` and of `skids`. */
  twinStuns: number;
  twinSkids: number;
  /** An opening of its own: one that is not the end of the open stretch of a tantrum or of a Wall Stun. */
  openings: number;
  /** A clock of the plan in whose span the Boggart stood under a freeze. */
  frozen: number;
}

/**
 * A ride walked by the plan, loop by loop and place by place: where each place's attack is due, what follows
 * it, and the opening. It goes on from the ticks the ride said (a tell, a recovery, the end of an open
 * stretch), so that a held clock moves nothing after it; it holds the one part named and counts what it saw.
 */
function walk(f: Form, r: Ride, part: Part): Came {
  const seen: Came = { told: {}, rests: 0, stuns: 0, skids: 0, twoRuns: 0, tantrums: 0, first: 0, second: 0, twinStuns: 0, twinSkids: 0, openings: 0, frozen: 0 };
  const holds = (p: Part): boolean => p === part;
  /** A clock of the plan: held by `due` where the part named is this walk's; counted where the Boggart stood under a freeze in its span. */
  const clock = (p: Part, got: number, from: number, when: number, what: string): void => {
    if (stoodIn(r, got, from) > 0) seen.frozen += 1;
    if (holds(p)) due(r, got, from, when, what);
  };
  const last = f.places.length - 1;
  /** The stretch said open from a tick. */
  const openFrom = (tick: number): Stretch | undefined => r.open.find((o) => o.from === tick);
  /** A run from its strike to the tick it ended: no longer than the whole lane at the Charge's pace (l.261, l.295). */
  const runOf = (p: Part, struck: number, ended: number, what: string): void => {
    if (!holds(p)) return;
    expect(ended - struck, `${what}: the run, in ticks`).toBeGreaterThan(0);
    expect(ended - struck, `${what}: the run, in ticks`).toBeLessThanOrEqual(RUN_MOST);
  };
  // LR108: the first place of the first loop begins when the entry ends.
  let at = r.fought + ENTRY;
  let from = r.fought;
  for (let i = 0; i < LOOPS; i += 1) {
    const spent: Stretch[] = [];
    const began = at;
    let opened: Stretch | undefined;
    for (let p = 0; p <= last; p += 1) {
      const a = r.attacks.find((x) => x.loop === i && x.place === p);
      if (a === undefined) {
        // l.145: the land's rest in the attack's place; then the loop goes on as after the attack: its own
        // rest, or, from the last place, the opening.
        seen.rests += 1;
        at += p < last ? REST + REST : REST;
        continue;
      }
      const what = `loop ${i + 1}, place ${p + 1}, the ${a.name} told at tick ${a.tells[0]!}`;
      seen.told[a.name] = (seen.told[a.name] ?? 0) + 1;
      if (i === 0 && p === 0) seen.first += 1;
      clock(i === 0 && p === 0 ? 'first' : 'rests', a.tells[0]!, from, at, `${what}: its tell, due from tick ${from}`);
      if (holds('tells')) {
        expect(a.strikes.length, `${what}: a strike a tell`).toBe(a.tells.length);
        expect(a.tells.length, `${what}: its tells`).toBeLessThanOrEqual(a.name === B.twin.name ? 2 : 1);
        for (const [t, told] of a.tells.entries()) expect(a.strikes[t]! - told, `${what}, tell ${t + 1}`).toBe(tellOf(a.name, i));
        expect(a.rec, `${what}: its recovery is said`).toBeGreaterThanOrEqual(a.strikes[a.strikes.length - 1]!);
      }
      const struck = a.strikes[a.strikes.length - 1]!;
      if (a.name === B.charge.name) {
        // l.253: "otherwise a second Charge": a Charge told in a place that may tell the Smash.
        if (f.places[p]!.includes(B.smash.name)) seen.second += 1;
        runOf('charge', struck, a.rec, what);
        const stun = openFrom(a.rec);
        if (stun !== undefined) {
          // l.253, l.262: the Wall Stun, open, in the place of the recovery and of the next rest.
          seen.stuns += 1;
          spent.push(stun);
          clock('charge', stun.to, a.rec, a.rec + WALL, `${what}: the end of the Wall Stun begun at tick ${a.rec}`);
          at = stun.to;
          from = stun.to;
        } else {
          seen.skids += 1;
          at = a.rec + ticksOf(B.charge.recoveryS) + REST;
          from = a.rec;
        }
      } else if (a.name === B.smash.name) {
        if (holds('smash')) expect(a.rec - struck, `${what}: its strike, in ticks`).toBe(ticksOf(B.smash.strikeS ?? 0));
        // l.271: its recovery is open.
        const o = openFrom(a.rec);
        if (holds('smash')) expect(o, `${what}: open from its recovery, said at tick ${a.rec}`).toBeDefined();
        if (o === undefined) return seen;
        spent.push(o);
        clock('smash', o.to, a.rec, a.rec + ticksOf(B.smash.recoveryS), `${what}: the end of its open recovery`);
        at = o.to + REST;
        from = o.to;
      } else if (a.name === B.quake.name) {
        if (holds('quake')) expect(a.rec - struck, `${what}: its strike, in ticks`).toBe(ticksOf(B.quake.strikeS ?? 0));
        const ends = a.rec + ticksOf(B.quake.recoveryS);
        // LA7 l.54: a tantrum the knight earned in the strip while the band went by.
        const owed = r.owed.some((o) => o.from >= struck && o.from <= a.rec);
        if (!owed) {
          at = p < last ? ends + REST : ends;
          from = a.rec;
        } else {
          seen.tantrums += 1;
          const o = r.open.find((x) => x.from >= a.rec);
          if (holds('quake')) expect(o, `${what}: the tantrum it owed`).toBeDefined();
          if (o === undefined) return seen;
          spent.push(o);
          clock('quake', o.from, a.rec, ends, `${what}: the tantrum begins as its recovery ends`);
          if (p === last) {
            // "Then it goes to haul out the stone, which is its normal opening": the two are one open stretch.
            clock('quake', o.to, o.from, o.from + TANTRUM + OPENING, `${what}: the end of the tantrum and the opening after it`);
            opened = o;
          } else {
            clock('quake', o.to, o.from, o.from + TANTRUM, `${what}: the end of the tantrum`);
            // The rest is used up: the Twin Charge is told as the tantrum ends.
            at = o.to;
            from = o.to;
          }
        }
      } else {
        // The Twin Charge (l.292 to l.296).
        if (a.tells.length > 1) {
          seen.twoRuns += 1;
          // "second tell from the end of the first run".
          runOf('twin', a.strikes[0]!, a.tells[1]!, `${what}, its first run`);
        }
        runOf('twin', struck, a.rec, `${what}, its last run`);
        const stun = openFrom(a.rec);
        if (stun !== undefined) {
          // A run that reached the wall: the Wall Stun, open, and the opening after it, one open stretch.
          seen.stuns += 1;
          seen.twinStuns += 1;
          spent.push(stun);
          clock('twin', stun.to, a.rec, a.rec + WALL + OPENING, `${what}: the end of the Wall Stun begun at tick ${a.rec} and of the opening after it`);
          opened = stun;
        } else {
          // The skid, after the second run or after a second run that was cancelled.
          seen.skids += 1;
          seen.twinSkids += 1;
          at = a.rec + ticksOf(B.twin.recoveryS);
          from = a.rec;
        }
      }
    }
    if (opened === undefined) {
      // l.142: the opening, after the last place.
      const o = r.open.find((x) => x.from >= from && !spent.includes(x));
      if (holds('opening')) expect(o, `loop ${i + 1}: its opening`).toBeDefined();
      if (o === undefined) return seen;
      spent.push(o);
      seen.openings += 1;
      clock('opening', o.from, from, at, `loop ${i + 1}: the first tick of the opening, due from tick ${from}`);
      clock('opening', o.to, o.from, o.from + OPENING, `loop ${i + 1}: the end of the opening begun at tick ${o.from}`);
      opened = o;
    }
    // A loop holds the open stretches the plan gives it and no other.
    if (holds('opening')) expect(r.open.filter((o) => o.from >= began && o.from < opened!.to), `loop ${i + 1}: its open stretches`).toEqual(spent);
    // The loop starts again as the opening ends.
    at = opened.to;
    from = opened.to;
  }
  return seen;
}

/**
 * THE PREMISE: the things a ride may come to, each by the count the walk keeps of it. A case that leans on a thing
 * asks nothing of a ride that did not come to it. The lines of the plan the cases hold stand above each.
 */
const THINGS: Record<string, (s: Came) => boolean> = {
  // LR108.
  'first place told': (s) => s.first > 0,
  // l.261; then l.253 and l.267, a Charge where the Smash is out of range; l.262, the Wall Stun; l.262 and l.134, the recovery and the rest behind a run that ends short.
  'Charge': (s) => (s.told[B.charge.name] ?? 0) > 0,
  'Charge in the place of the Smash': (s) => s.second > 0,
  'Charge into the wall': (s) => s.stuns - s.twinStuns > 0,
  'Charge short of the wall': (s) => s.skids - s.twinSkids > 0,
  // l.267, l.270 and l.271.
  'Smash': (s) => (s.told[B.smash.name] ?? 0) > 0,
  // l.283; then LA7 l.54.
  'Quake': (s) => (s.told[B.quake.name] ?? 0) > 0,
  'tantrum': (s) => s.tantrums > 0,
  // l.292 to l.296.
  'Twin Charge': (s) => (s.told[B.twin.name] ?? 0) > 0,
  'Twin Charge that ran again': (s) => s.twoRuns > 0,
  'Twin Charge into the wall': (s) => s.twinStuns > 0,
  'Twin Charge short of the wall': (s) => s.twinSkids > 0,
  // l.145.
  'rest in a place': (s) => s.rests > 0,
  // l.142.
  'opening of its own': (s) => s.openings > 0,
  // LR67.
  'clock under a freeze': (s) => s.frozen > 0,
};
/**
 * What each ride comes to, MEASURED in these rides: a row a seed, in the order of SEEDS. A ride that says otherwise
 * fails at THE PREMISE till its row is put right.
 */
const COMES: Record<'plain' | 'stronger', Record<Hand, string[][]>> = {
  plain: {
    near: [
      ['Charge', 'Charge into the wall', 'Smash', 'Quake', 'tantrum', 'rest in a place', 'opening of its own', 'clock under a freeze'],
      ['first place told', 'Charge', 'Charge into the wall', 'Charge short of the wall', 'Smash', 'Quake', 'opening of its own'],
    ],
    far: [
      ['Charge', 'Charge in the place of the Smash', 'Charge short of the wall', 'Quake', 'rest in a place', 'opening of its own'],
      ['first place told', 'Charge', 'Charge in the place of the Smash', 'Charge into the wall', 'Charge short of the wall', 'Quake', 'opening of its own'],
    ],
  },
  stronger: {
    near: [
      ['first place told', 'Charge', 'Charge into the wall', 'Smash', 'Quake', 'tantrum', 'Twin Charge', 'Twin Charge short of the wall', 'rest in a place', 'opening of its own'],
      ['first place told', 'Charge', 'Charge into the wall', 'Charge short of the wall', 'Smash', 'Quake', 'Twin Charge', 'Twin Charge short of the wall', 'rest in a place', 'opening of its own'],
    ],
    far: [
      ['first place told', 'Charge', 'Charge in the place of the Smash', 'Charge into the wall', 'Charge short of the wall', 'Quake', 'Twin Charge', 'Twin Charge that ran again', 'Twin Charge into the wall', 'Twin Charge short of the wall', 'rest in a place', 'opening of its own'],
      ['first place told', 'Charge', 'Charge in the place of the Smash', 'Charge into the wall', 'Charge short of the wall', 'Quake', 'Twin Charge', 'Twin Charge that ran again', 'Twin Charge into the wall', 'Twin Charge short of the wall', 'opening of its own'],
    ],
  },
};
/** The things a walk came to, by their names in THINGS. */
const comes = (s: Came): string[] => Object.keys(THINGS).filter((thing) => THINGS[thing]!(s));

describe('the land\'s Breaker by the data', () => {
  it('the land holds it in its plain and in its stronger form; its rest is the land\'s (l.136 to l.141), its opening `boss_opening_s` (l.142); the near keep is inside the Charge\'s range and the Smash\'s, the far keep outside the Smash\'s', () => {
    for (const f of FORMS) expect(whereOf(f.strong), f.strong ? 'the stronger form' : 'the plain form').toBeDefined();
    expect(KIT.restS).toBe(REST_S);
    expect(ticksOf(KIT.openingS)).toBe(OPENING);
    for (const n of [REST, OPENING, ENTRY, RUN_MOST, WALL, TANTRUM]) expect(n).toBeGreaterThan(0);
    expect(NEAR_L).toBeGreaterThanOrEqual(B.charge.rangeMinL);
    expect(NEAR_L).toBeLessThanOrEqual(B.smash.rangeL);
    expect(FAR_L).toBeGreaterThan(B.smash.rangeL);
    expect(tellOf(B.charge.name, 0), 'the first loop\'s tell is the longer').toBeGreaterThan(tellOf(B.charge.name, 1));
  });
});

describe.each(FORMS.flatMap((f) => {
  const where = whereOf(f.strong);
  return where === undefined ? [] : HANDS.map((hand) => ({ f, hand, where, name: where.body, level: where.level }));
}))('the loop of the $name (Breaker), $level, the knight $hand', ({ f, hand, where }) => {
  const of = (seed: number): Ride => rideOf(f, hand, where, seed);

  beforeAll(() => {
    if (SAY) console.log(JSON.stringify({ consts: { strong: f.strong, hand, where, NEAR_L, FAR_L, REST_S, REST, OPENING, ENTRY, RUN_MOST, WALL, TANTRUM, EXTRA_S, cards: CARDS.map((c) => ({ name: c.name, tellS: c.tellS, strikeS: c.strikeS, recoveryS: c.recoveryS })) } }));
  });

  it.each(SEEDS)(`$name, l.253 and l.289: the fight is come to and ${LOOPS} loops are ridden; every place of every loop tells its own card or none, once, and no other card is told`, ({ seed }) => {
    const r = of(seed);
    expect(r.fought, 'the tick the ring was locked').toBeGreaterThan(0);
    expect(r.ended).toBe('loops');
    for (const [n, a] of r.attacks.entries()) {
      const what = `the ${a.name} told at tick ${a.tells[0]!}, loop ${a.loop + 1}, place ${a.place + 1}`;
      expect(f.places[a.place], what).toContain(a.name);
      // One attack a place, in the loop's order.
      const before = r.attacks[n - 1];
      if (before !== undefined) expect(a.loop * f.places.length + a.place, what).toBeGreaterThan(before.loop * f.places.length + before.place);
    }
    // What else the body said is the signature's and hurts nobody.
    for (const o of r.others) expect(o.class, `the ${o.name} said at tick ${o.tick}`).toBe('none');
    // LR67's hold is a weapon's freeze: each stretch the Boggart stood held begins on the tick one was laid on it.
    expect(heldFrom(r), 'the stretches held, against the freezes laid').toEqual(r.froze.map((z) => z.tick));
    if (SAY) console.log(JSON.stringify({ seen: { strong: f.strong, hand, seed, ...walk(f, r, 'none') } }));
  });

  it.each(SEEDS)('$name, LR108: the first place of the first loop begins when the entry ends', ({ seed }) => {
    walk(f, of(seed), 'first');
  });

  // That test asks nothing of a ride whose first place told nothing (l.145: the land's rest in the attack's
  // place), so a first place that tells is asked to be met on some seed. (MEASURED Dec 11, 2026 on main
  // 567ee9a4: the plain Breaker, near and far, tells nothing there on seed 20261202 and tells there on seed
  // 20261203; until then no test asked that the place be met.)
  it('the rides hold such a place: the first place of the first loop tells its attack on some seed', () => {
    expect(SEEDS.filter(({ seed }) => of(seed).attacks.some((x) => x.loop === 0 && x.place === 0)).length, 'the seeds whose first place told').toBeGreaterThan(0);
  });

  it.each(SEEDS)('$name, THE PREMISE: the ride comes to the things of its row of COMES, and to no other', ({ seed }) => {
    const row = COMES[f.strong ? 'stronger' : 'plain'][hand][SEEDS.findIndex((s) => s.seed === seed)] ?? [];
    expect(comes(walk(f, of(seed), 'none')).sort(), 'the things this ride came to, against its row of COMES').toEqual([...row].sort());
  });

  it.each(SEEDS)('$name, l.146: each tell runs its card\'s time to its strike, in the first loop the kit\'s longer one, and in no later loop; a Twin Charge has one or two', ({ seed }) => {
    walk(f, of(seed), 'tells');
  });

  it.each(SEEDS)('$name, l.253 and l.267: the second place tells the Overhead Smash where the knight is within its range, and a second Charge where he is not', ({ seed }) => {
    for (const a of of(seed).attacks.filter((x) => x.place === 1)) {
      const what = `loop ${a.loop + 1}, the ${a.name} told at tick ${a.tells[0]!}, the knight ${a.away[0].toFixed(2)} L away before the tick and ${a.away[1].toFixed(2)} L after it`;
      if (a.name === B.smash.name) expect(Math.min(...a.away), what).toBeLessThanOrEqual(B.smash.rangeL + SLACK_L);
      else expect(Math.max(...a.away), what).toBeGreaterThanOrEqual(B.smash.rangeL - SLACK_L);
    }
  });

  it.each(SEEDS)('$name, l.261 and l.262: a Charge\'s run is no longer than its lane at its pace; one that ends in the wall is followed by the Wall Stun, open, for the kit\'s time', ({ seed }) => {
    walk(f, of(seed), 'charge');
  });

  it.each(SEEDS)('$name, l.270 and l.271: the Overhead Smash strikes for its card\'s time; its recovery is open, for its card\'s time', ({ seed }) => {
    walk(f, of(seed), 'smash');
  });

  it.each(SEEDS)('$name, l.283 and LA7 l.54: the Quake Stomp strikes for its card\'s time; a tantrum it owed begins as its recovery ends, open, for the data\'s time', ({ seed }) => {
    walk(f, of(seed), 'quake');
  });

  if (f.strong) {
    it.each(SEEDS)('$name, l.292 to l.296: each run of the Twin Charge is no longer than the lane at the Charge\'s pace; its second tell begins as its first run ends; a run that ends in the wall is followed by the Wall Stun and the opening', ({ seed }) => {
      walk(f, of(seed), 'twin');
    });
  }

  it.each(SEEDS)('$name, l.134, l.145 and l.253: each attack is told when the one before it, its recovery and the land\'s rest are over, or as a Wall Stun or a tantrum ends; a place that tells none holds the land\'s rest', ({ seed }) => {
    walk(f, of(seed), 'rests');
  });

  it.each(SEEDS)('$name, l.142: the opening follows the last place, lasts `boss_opening_s`, and the loop holds no open stretch but the plan\'s', ({ seed }) => {
    walk(f, of(seed), 'opening');
  });
});

describe.each(FORMS.flatMap((f) => {
  const where = whereOf(f.strong);
  return where === undefined ? [] : [{ f, where, name: where.body, level: where.level }];
}))('what the rides of the $name (Breaker), $level, come to', ({ f, where }) => {
  it('every card of the form is told; a Charge ends in the wall and one short of it; a place holds a rest; the stronger form\'s Twin Charge makes both its runs', () => {
    const sum: Seen = { told: {}, rests: 0, stuns: 0, skids: 0, twoRuns: 0, tantrums: 0 };
    for (const hand of HANDS) {
      for (const { seed } of SEEDS) {
        const s = walk(f, rideOf(f, hand, where, seed), 'none');
        for (const [name, n] of Object.entries(s.told)) sum.told[name] = (sum.told[name] ?? 0) + n;
        sum.rests += s.rests;
        sum.stuns += s.stuns;
        sum.skids += s.skids;
        sum.twoRuns += s.twoRuns;
        sum.tantrums += s.tantrums;
      }
    }
    if (SAY) console.log(JSON.stringify({ sum: { strong: f.strong, ...sum } }));
    for (const names of f.places) for (const name of names) expect(sum.told[name] ?? 0, `the ${name}, times told`).toBeGreaterThan(0);
    expect(sum.stuns, 'runs that ended in the wall').toBeGreaterThan(0);
    expect(sum.skids, 'runs that ended short of it').toBeGreaterThan(0);
    expect(sum.rests, 'places that held a rest').toBeGreaterThan(0);
    if (f.strong) expect(sum.twoRuns, 'Twin Charges of two runs').toBeGreaterThan(0);
  });
});

describe('what the rides of the land\'s Breaker come to, every form and every hand', () => {
  it('every thing of THINGS is come to in some ride: no case that leans on a thing asks nothing in all of them', () => {
    const came = new Set<string>();
    for (const f of FORMS) {
      const where = whereOf(f.strong);
      if (where === undefined) continue;
      for (const hand of HANDS) for (const { seed } of SEEDS) for (const thing of comes(walk(f, rideOf(f, hand, where, seed), 'none'))) came.add(thing);
    }
    for (const thing of Object.keys(THINGS)) expect(came.has(thing), `${thing}: come to in some ride`).toBe(true);
  });
});
