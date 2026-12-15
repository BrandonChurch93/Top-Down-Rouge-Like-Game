// The loop of the land's Runner, the Hob Horse-Thief, in its plain and its stronger form, ridden on the real
// loop to the tick it gets away: the order of the attacks, each tell, strike, recovery, rest and opening to
// the tick, the stretched shadow's place in the loop, and what it does once its escape time has run out.
// (The Bombardier, the Marksman and the Warlord: ./boss-loop.test.ts. The Skylord: ./moth-loop.test.ts. The
// Breaker: ./breaker-loop.test.ts.)
//
// THE PLAN (game-plan/ENEMIES-bosses.md):
//   l.550: "Loop: Caltrop Spill, rest, Knife Flick, rest, Wheel and Gore, opening. No opening while it is
//     running for the gate."
//   l.552: "Opening pose: the boar skids to a halt ... 1.5 s (`runner.opening_s` = 1.5)."
//   l.555, card R1: "When: the rider is behind it within 5 L."; l.558: "Strike: the caltrops land in the
//     rings"; l.559: "Recovery: none; the run goes on."
//   l.567, card R2: "When: the rider is behind it within 6 L."; l.570: "Strike, 0.25 s: the knives fly.";
//     l.571: "Recovery, 0.4 s: it turns forward again."
//   l.577, card R3: "When: the rider is within 4 L."; l.580: "Strike: the boar charges the 5 L lane in 0.6 s
//     (... `runner.gore.travel_s` = 0.6)."; l.581: "Recovery: the opening (1.5 s), then it turns and runs."
//   l.154: "Clipping: a mark that would pass the ring wall, a map wall or a solid block is drawn only up to
//     it. A travelling body stops with its front edge at the first solid thing on its lane. Its travel time
//     is the clipped length divided by the card's pace." So a charge is held to its lane's own length at the
//     card's pace, the lane read as the role locked it with the tell (runnerOwn(fight).lane.length).
//     ROW O3929 (Dec 14, 2026), a word of this test's own, no fault of the code: that the charge down the
//     card's whole lane takes `runner.gore.travel_s` (l.580) was held only of the test's own reckoning of
//     the kit's two numbers (chargeOf of the card's length against the travel time), which says nothing of
//     what the code does with them. So where the role locked the card's whole length as the lane, the ticks
//     from the strike to the opening's first tick are held to be that time itself, read straight and not
//     through the lane's share of it.
//   l.587, card R4: "Cart Fishtail (stronger Runner; after Knife Flick)."; l.592: "Strike, 0.3 s";
//     l.593: "Recovery, 0.5 s".
//   l.542: "`runner.escape_s` = 30 s ... When it runs out, the Runner finishes the attack under way and
//     starts no other. The gate farthest from the knight unbars ... and the Runner rides for it".
//   l.136 to l.141: the rest is the land's, `boss_rest_by_land_s`; l.146: "The first loop of a boss's first
//     fight in a run plays every tell 0.2 s longer (`boss_first_loop_extra_tell_s` = 0.2 s) ... Later loops
//     get no extra time".
//   game-plan/boss-cards/LA7-gloaming-glade.md, its signature Pin the Shadow:
//     l.193: "once each loop, in the rest after Pin Flick, the Horse-Thief raises one hand ... Its own shadow
//       stretches straight out behind the horse ... and stays so for `horsethief.shadow_s` = 3.0 s".
//     l.194: "if the knight's footprint covers the centre of the shadow's head while the shadow is stretched,
//       the shadow is pinned. The horse stops dead ... It is open (`open_bonus_boss`) for
//       `horsethief.pinned_open_s` = 2.0 s. Then the shadow snaps back to its normal length and the loop
//       goes on. If no pin happens, the shadow shrinks back at the end of the 3.0 s and nothing else
//       happens. One stretch a loop."
//     l.196: "No mark of the Horse-Thief's is showing or live while the shadow is stretched, and the stretch
//       never starts while it runs for the gate."
//     What pins it and where the shadow lies is ./signatures.test.ts's; here a stretch and a pin are read of
//     the signature's own state (src/sim/boss/runner-la7.ts, shadowOwn(fight)) and their place and their
//     time in the loop are held.
//   game-plan/LEAD-RULINGS.md l.165 (LR108): "The ring locks, the entry plays, and the first full tell starts
//     when the last entry key's 0.25 s ends".
//   A Freeze (LEAD-RULINGS.md l.93, LR67): as ./boss-loop.test.ts holds it. A rest, a recovery, an opening,
//     a stretch or a run in which the Horse-Thief stood under a freeze (Enemy.stunUntil, the weapons' clock)
//     is held to be no shorter than its time and longer by no more than the ticks so stood; every other one
//     is held to the tick, and a tell and a strike always.
//     PICK (LEAD-RULINGS.md l.93 names the hold, not how a test knows one): the cause of a held tick is
//     read from the freezes the ride laid (statusLaid), not guessed from a late clock.
//
// A RUNNER'S LOOP IS NOT A CLOCK ALONE: each card has a When, and the role plays the card of the loop's
// place on the first tick its When holds (the boss builder's PICK, src/sim/boss/runner.ts, `seek`: the plan
// names no wait). So a tell is held to come NO SOONER than the loop allows it, and, where it came later, the
// Horse-Thief is held to have fled with no attack under way from that tick to the tell (its phase `run`),
// and the knight to be within the card's range on the tick of the tell.
//
// THE HAND OF THE MEASURE is ./elite-ride.ts's: the bed's rider steers the knight till the fight's ring is
// locked; from then, on every tick, he rides to TAIL_L of the Horse-Thief on his own side of it. His health
// and the Horse-Thief's are filled before every tick, so the fight ends as the Horse-Thief gets away.
// PICK (no line of the plan: the test's own knight), TAIL_L: the length of the stretched shadow
// (`horsethief.shadow_length_L`, LA7 l.195 "stay on its tail after Pin Flick"), which lies inside the range of
// every card's When. Two hands, so that both ends of a stretch are ridden:
//   tail: he keeps there always; the shadow's head lies half its length nearer the horse and is not pinned.
//   pin:  the same, but while the shadow is stretched he rides for the middle of its head (the point half
//     the head's length, `horsethief.shadow_head_L`, short of the shadow's far end, straight behind the way
//     the horse heads: where the picture shows it).
// PICK (events alone do not say which place of the loop a rest stood in, nor when a run began): each attack
// is filed under its loop and its place by the role's own count, and each rest, run and ride for the gate is
// read of the role's own phase (src/sim/boss/runner.ts, runnerOwn(fight).loop, .step, .phase and .leaving),
// read and never written; so is the length of a Wheel and Gore's lane (.lane.length). Every other tick held here is an event's (attackBeat) or the fight's own word
// (BossFight.open).
//
// NOT HELD: "behind it" (l.555, l.567: the plan names no angle) and "of the cart" (l.589: the plan names no
// place of the cart), so of the Cart Fishtail's When nothing; where a mark lies; the gaits and the bursts;
// the helpers; the gold; the tick the escape time begins to run and the ride to the gate (said under
// LA7_SAY, not held); the tick a stretch cut short by the escape time's end is gone (LA7 l.196 says only that
// none starts on the way to the gate).
//
// No number of the game is typed here: each time is the kit's or the data's, read by its name.
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { kitOf } from '../../../src/sim/boss/kit';
import { runnerKit, runnerOwn } from '../../../src/sim/boss/runner';
import { shadowOwn } from '../../../src/sim/boss/runner-la7';
import { levelId, ticksOf } from '../../../src/sim/contract/index';
import type { InputBody, LevelId, SimEvent, State } from '../../../src/sim/contract/index';
import { data } from '../../sim/integration/bed';
import { HURT, SAY, SEEDS, begin, hands, rideTo } from './elite-ride';
import { LA7_LOOP_MS } from './limits';
import { land } from './ride';

vi.setConfig({ testTimeout: LA7_LOOP_MS, hookTimeout: LA7_LOOP_MS });

/** The test's own choice, no number of the game: how near a place is near enough. */
const SLACK_L = HURT / 4;

const K = runnerKit(data, land.number);
const EXTRA_S = kitOf(data, land.number).firstLoopExtraTellS;
/** The land's rest, read of the data by the plan's own name (l.136 to l.141). */
const REST_S = data.numbers('boss_rest_by_land_s')[land.number - 1]!;
const REST = ticksOf(REST_S);
const OPENING = ticksOf(data.number('runner.opening_s'));
const ENTRY = ticksOf(K.entryS);
const TRAVEL = ticksOf(K.gore.travelS);
/** The ticks of a charge down a lane of a length, at the card's pace (l.154, l.580). */
const chargeOf = (laneL: number): number => ticksOf((K.gore.travelS * laneL) / K.gore.longL);
/** Pin the Shadow (LA7-gloaming-glade.md l.193, l.194), by the data's own names. */
const SHADOW = ticksOf(data.number('horsethief.shadow_s'));
const PINNED = ticksOf(data.number('horsethief.pinned_open_s'));
const SHADOW_L = data.number('horsethief.shadow_length_L');
const HEAD_L = data.number('horsethief.shadow_head_L');
/** The name the signature's tell is said under (LA7 l.192). */
const PIN_THE_SHADOW = 'Pin the Shadow';
/** PICK (the head of the file): where the test's knight keeps, in L. */
const TAIL_L = SHADOW_L;

const CARDS = [K.caltrop, K.flick, K.gore, K.cart];
const NAMES = CARDS.map((c) => c.name);
/** The ticks of a card's tell in a loop (l.146). */
const tellOf = (name: string, loop: number): number => ticksOf(CARDS.find((c) => c.name === name)!.tellS + (loop === 0 ? EXTRA_S : 0));

const FORMS = [false, true].map((strong) => ({
  strong,
  // l.550 and l.587.
  loop: strong ? [K.caltrop.name, K.flick.name, K.cart.name, K.gore.name] : [K.caltrop.name, K.flick.name, K.gore.name],
}));
type Form = (typeof FORMS)[number];
const HANDS = ['tail', 'pin'] as const;
type Hand = (typeof HANDS)[number];

interface Where {
  level: LevelId;
  fight: number;
  atS: number;
  body: string;
}
/** The land's first level whose list of fights holds the Runner in the form, and that fight's place in it; undefined: the land has none. */
function whereOf(strong: boolean): Where | undefined {
  for (const row of land.levels) {
    const level = levelId({ land: land.number, level: row.level });
    const fights = data.level(level).fights;
    const fight = fights.findIndex((f) => {
      const r = f.row as { role?: string; strongerForm?: boolean; giantOf?: readonly string[]; lord?: boolean };
      return r.giantOf === undefined && r.lord !== true && r.role === 'Runner' && (r.strongerForm === true) === strong;
    });
    if (fight >= 0) return { level, fight, atS: fights[fight]!.atS, body: (fights[fight]!.row as { body: string }).body };
  }
  return undefined;
}

interface Attack {
  name: string;
  /** The loop and the place it was told in, from 0, by the role's own count. */
  loop: number;
  place: number;
  /** The ticks a tell of it was said, a strike of it, and the tick its recovery was (-1: not said). */
  tells: number[];
  strikes: number[];
  rec: number;
  /**
   * How far the knight was from the Horse-Thief on the tick of its tell, middle to middle, in L: both before
   * the tick, both after it, and the knight after it from the Horse-Thief before it.
   */
  away: [number, number, number];
  /** The length of the lane the role locked with the tell, in L (a Wheel and Gore's; else what the role last held). */
  laneL: number;
}
interface Stretch {
  from: number;
  to: number;
}
interface Phase extends Stretch {
  phase: string;
  place: number;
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
  /** The role's own phases, each from its first tick to the first tick of the next (-1: to the ride's end). */
  phases: Phase[];
  /** Each stretch the fight said open: from its first tick to the first tick it no longer did (-1: still open). */
  open: Stretch[];
  /** Each stretch the signature said the shadow stretched (shadowOwn(fight).stretch): the same way. */
  shadows: Stretch[];
  /** The first tick of each pin (shadowOwn(fight).pinned). */
  pins: number[];
  /** The first tick the role said its escape time had run out, and the first of its ride for the gate (-1: never). */
  leaving: number;
  gate: number;
  /** The ticks at whose end the Horse-Thief stood under a freeze or a stun of the weapons' (Enemy.stunUntil). */
  held: number[];
  /** The freezes laid on the Horse-Thief (the event statusLaid): the tick and the weapon that laid it. */
  froze: { tick: number; weapon: string }[];
  ended: string;
}

function ride(f: Form, hand: Hand, where: Where, seed: number): Ride {
  const { sim, bed, cap } = begin({ level: where.level, atS: where.atS }, seed);
  const state: State = sim.state;
  const out: Ride = {
    strong: f.strong, hand, seed, level: where.level, steps: 0, fought: -1, attacks: [], others: [], phases: [], open: [], shadows: [], pins: [],
    leaving: -1, gate: -1, held: [], froze: [], ended: 'the level\'s cap',
  };
  let id = -1;
  let pinned = false;
  const mark = (list: Stretch[], on: boolean, tick: number): void => {
    const last = list[list.length - 1];
    if (on && (last === undefined || last.to >= 0)) list.push({ from: tick, to: -1 });
    if (!on && last !== undefined && last.to < 0) last.to = tick;
  };
  const bodyOf = (): { x: number; y: number } | undefined => {
    const body = state.enemies.find((e) => e.id === id && !e.gone);
    return body === undefined ? undefined : { x: body.pos.x, y: body.pos.y };
  };
  const far = (a: { x: number; y: number } | undefined, b: { x: number; y: number }): number => (a === undefined ? -1 : Math.hypot(a.x - b.x, a.y - b.y));
  while (state.run.end === null && out.steps < cap) {
    hands(state, id);
    const was = id < 0 ? undefined : bodyOf();
    const knightWas = { x: state.rider.pos.x, y: state.rider.pos.y };
    let inputs: InputBody[] = bed.inputs(state);
    if (was !== undefined && state.boss !== null && state.run.overlay === null) {
      const d = far(was, knightWas);
      // On his own side of the Horse-Thief, at its tail.
      let to = { x: was.x + (d > 0 ? (knightWas.x - was.x) / d : 1) * TAIL_L, y: was.y + (d > 0 ? (knightWas.y - was.y) / d : 0) * TAIL_L };
      if (hand === 'pin' && shadowOwn(state.boss).stretch !== null) {
        // The middle of the stretched shadow's head, straight behind the way the horse heads.
        const head = runnerOwn(state.boss).head + Math.PI;
        const long = SHADOW_L - HEAD_L / 2;
        to = { x: was.x + Math.cos(head) * long, y: was.y + Math.sin(head) * long };
      }
      inputs = rideTo(state, to, SLACK_L);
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
    const own = live ? runnerOwn(fight) : undefined;
    let over = '';
    for (const e of events) {
      if ((e.type === 'bossKilled' || e.type === 'bossEscaped') && id >= 0) over = e.type;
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
        const is = bodyOf();
        now = { name: e.attack, loop: own.loop, place: own.step, tells: [], strikes: [], rec: -1, away: [far(was, knightWas), far(is, state.rider.pos), far(was, state.rider.pos)], laneL: own.lane.length };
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
    if (live && own !== undefined) {
      const last = out.phases[out.phases.length - 1];
      if (last === undefined || last.phase !== own.phase || last.place !== own.step) {
        if (last !== undefined) last.to = tick;
        out.phases.push({ phase: own.phase, place: own.step, from: tick, to: -1 });
      }
      const shadow = shadowOwn(fight);
      mark(out.shadows, shadow.stretch !== null, tick);
      if (shadow.pinned && !pinned) out.pins.push(tick);
      pinned = shadow.pinned;
      if (own.leaving && out.leaving < 0) out.leaving = tick;
      if (own.phase === 'gate' && out.gate < 0) out.gate = tick;
    }
    if (over !== '' || (id >= 0 && boss === undefined)) {
      out.ended = over === '' ? 'the body is gone' : over;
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

/** The first tick of each stretch the Horse-Thief stood held. */
const heldFrom = (r: Ride): number[] => r.held.filter((t, i) => i === 0 || r.held[i - 1] !== t - 1);

/** LR67: a clock due at a tick came on it, or, where the Horse-Thief stood under a freeze in its span, no sooner and later by no more than the ticks so stood. */
const due = (r: Ride, got: number, from: number, at: number, what: string): void => {
  const stood = r.held.filter((t) => t >= from - 1 && t <= got).length;
  if (stood === 0) expect(got, what).toBe(at);
  else {
    expect(got, `${what} (under a freeze for ${stood} ticks)`).toBeGreaterThanOrEqual(at);
    expect(got, `${what} (under a freeze for ${stood} ticks)`).toBeLessThanOrEqual(at + stood);
  }
};

/** What a walk of a ride holds: one part of the plan a test; 'none': it holds nothing and counts. */
type Part = 'none' | 'first' | 'tells' | 'flick' | 'cart' | 'gore' | 'rests' | 'shadow' | 'opening';
/** What a walk saw of a ride, for the test of what the rides come to and for LA7_SAY. */
interface Seen {
  told: Record<string, number>;
  /** Tells that came on the tick the loop allowed them, and tells the Horse-Thief fled on to. */
  atOnce: number;
  ran: number;
  /** Stretches of the shadow that ran their time, and stretches pinned. */
  shrunk: number;
  pinned: number;
  openings: number;
  /** Charges down the card's whole lane, and charges down a lane a wall or a block cut short. */
  whole: number;
  clipped: number;
  /** What the escape time's end cut short: '' where the walk came to no such thing. */
  cut: string;
}

/**
 * A ride walked by the plan, attack by attack: the tick each tell is allowed from, what follows each attack,
 * and the opening. It goes on from the ticks the ride said (a strike, a recovery, the end of a rest or of an
 * open stretch), so that a held clock moves nothing after it; it holds the one part named and counts what it
 * saw. It ends where the escape time's end cut the loop short (l.542): that end is the last test's.
 */
function walk(f: Form, r: Ride, part: Part): Seen {
  const seen: Seen = { told: {}, atOnce: 0, ran: 0, shrunk: 0, pinned: 0, openings: 0, whole: 0, clipped: 0, cut: '' };
  const holds = (p: Part): boolean => p === part;
  const last = f.loop.length - 1;
  const spent: Stretch[] = [];
  /** True where the escape time ran out at or before a tick: what was due on it is not owed. */
  const left = (tick: number): boolean => r.leaving >= 0 && r.leaving <= tick;
  /** The rest of a place that begins on a tick, by the role's own phase. */
  const restFrom = (place: number, tick: number): Phase | undefined => r.phases.find((p) => p.phase === 'rest' && p.place === place && p.from === tick);
  const done = (): void => {
    // The fight holds the open stretches the plan gives it and no other.
    if (holds('opening')) expect(r.open, 'the fight\'s open stretches').toEqual(spent);
  };
  // LR108: the first place of the first loop is allowed when the entry ends.
  let at = r.fought + ENTRY;
  let from = r.fought;
  for (const [n, a] of r.attacks.entries()) {
    const what = `loop ${a.loop + 1}, place ${a.place + 1}, the ${a.name} told at tick ${a.tells[0]!}`;
    seen.told[a.name] = (seen.told[a.name] ?? 0) + 1;
    // The tell: on the tick the loop allows it, or after a run with no attack under way from that tick.
    const ran = r.phases.find((p) => p.phase === 'run' && p.place === a.place && p.to === a.tells[0]!);
    if (ran === undefined) seen.atOnce += 1;
    else seen.ran += 1;
    if (holds(n === 0 ? 'first' : 'rests')) due(r, ran === undefined ? a.tells[0]! : ran.from, from, at, `${what}: ${ran === undefined ? 'its tell' : `the run it was told out of, begun at tick ${ran.from}`}, due from tick ${from}`);
    if (holds('tells')) {
      expect(a.tells.length, `${what}: its tells`).toBe(1);
      expect(a.strikes.length, `${what}: its strikes`).toBe(1);
      expect(a.strikes[0]! - a.tells[0]!, `${what}: its tell, in ticks`).toBe(tellOf(a.name, a.loop));
    }
    const struck = a.strikes[0];
    if (struck === undefined) return seen;
    /** The tick the attack and its recovery are over. */
    let ends = struck;
    if (a.name === K.flick.name || a.name === K.cart.name) {
      const card = a.name === K.flick.name ? K.flick : K.cart;
      const p: Part = a.name === K.flick.name ? 'flick' : 'cart';
      // l.570, l.592: the strike's time, to the tick. l.542: an attack under way is finished.
      if (holds(p)) expect(a.rec - struck, `${what}: its strike, in ticks`).toBe(ticksOf(card.strikeS));
      if (a.rec < 0) return seen;
      // l.571, l.593: its recovery, after which the rest begins.
      const after = r.phases.find((x) => x.place === a.place && x.from > a.rec && x.phase !== 'recovery');
      if (holds(p)) expect(after, `${what}: what follows its recovery, said at tick ${a.rec}`).toBeDefined();
      if (after === undefined) return seen;
      if (holds(p)) due(r, after.from, a.rec, a.rec + ticksOf(card.recoveryS), `${what}: the end of its recovery, said at tick ${a.rec}`);
      ends = after.from;
    } else if (a.name === K.gore.name) {
      // l.580, l.154: the charge takes its lane's time at the card's pace; l.581: its recovery is the opening.
      ends = struck + chargeOf(a.laneL);
      if (chargeOf(a.laneL) === TRAVEL) seen.whole += 1;
      else seen.clipped += 1;
      if (holds('gore')) {
        expect(a.laneL, `${what}: its lane, in L`).toBeGreaterThan(0);
        expect(a.laneL, `${what}: its lane, in L`).toBeLessThanOrEqual(K.gore.longL);
      }
    }
    if (a.place === last) {
      // l.550, l.552: the opening, after the Wheel and Gore.
      const o = r.open.find((x) => x.from >= struck && !spent.includes(x));
      if (o === undefined && left(ends)) {
        // "No opening while it is running for the gate" (l.550).
        seen.cut = 'no opening after the charge';
        return done(), seen;
      }
      if (holds('gore') || holds('opening')) expect(o, `${what}: the opening after it`).toBeDefined();
      if (o === undefined) return seen;
      spent.push(o);
      if (holds('gore') && a.laneL === K.gore.longL) expect(o.from - struck, `${what}: its charge down the card's whole lane, in ticks, to the first tick of the opening`).toBe(TRAVEL);
      if (holds('gore')) expect(o.from - struck, `${what}: its charge down a lane of ${a.laneL.toFixed(3)} L, in ticks, to the first tick of the opening`).toBe(chargeOf(a.laneL));
      if (left(o.to)) {
        seen.cut = 'the opening';
        return done(), seen;
      }
      seen.openings += 1;
      if (holds('opening')) due(r, o.to, o.from, o.from + OPENING, `${what}: the end of the opening begun at tick ${o.from}`);
      // The loop starts again as the opening ends.
      at = o.to;
      from = o.from;
      continue;
    }
    // l.550: the land's rest after it; l.559: the Caltrop Spill has no recovery of its own.
    const rest = restFrom(a.place, ends);
    if (rest === undefined && left(ends)) {
      seen.cut = `no rest after the ${a.name}`;
      return done(), seen;
    }
    if (holds('rests')) expect(rest, `${what}: the rest after it, from tick ${ends}`).toBeDefined();
    if (rest === undefined) return seen;
    if (a.name !== K.flick.name) {
      if (left(rest.to)) {
        seen.cut = `the rest after the ${a.name}`;
        return done(), seen;
      }
      if (holds('rests')) due(r, rest.to, rest.from, rest.from + REST, `${what}: the end of the rest begun at tick ${rest.from}`);
      at = rest.to;
      from = rest.from;
      continue;
    }
    // LA7 l.193: "once each loop, in the rest after Pin Flick" the shadow stretches.
    const s = r.shadows.find((x) => x.from >= rest.from);
    const next = r.attacks[n + 1];
    if (s === undefined || (next !== undefined && s.from >= next.tells[0]!)) {
      if (left(rest.to)) {
        seen.cut = 'the rest after the Pin Flick, before its stretch';
        return done(), seen;
      }
      if (holds('shadow')) expect(s, `${what}: the stretch of the shadow in the rest after it, begun at tick ${rest.from}`).toBeDefined();
      if (holds('shadow') && s !== undefined && next !== undefined) expect(s.from, `${what}: the stretch of the shadow in the rest after it`).toBeLessThan(next.tells[0]!);
      return seen;
    }
    if (holds('shadow')) {
      const said = r.others.filter((o) => o.name === PIN_THE_SHADOW && o.beat === 'tell' && o.tick >= rest.from && (next === undefined || o.tick < next.tells[0]!));
      expect(said.map((o) => o.tick), `${what}: the tells of the ${PIN_THE_SHADOW} in the rest after it`).toEqual([s.from]);
      expect(r.shadows.filter((x) => x.from >= rest.from && (next === undefined || x.from < next.tells[0]!)), `${what}: one stretch a loop`).toHaveLength(1);
    }
    const pin = r.pins.find((t) => t >= s.from && (s.to < 0 || t < s.to));
    if (pin === undefined) {
      if (left(s.to)) {
        seen.cut = 'the stretched shadow';
        return done(), seen;
      }
      // LA7 l.194: "If no pin happens, the shadow shrinks back at the end of the 3.0 s and nothing else happens."
      seen.shrunk += 1;
      if (holds('shadow')) {
        due(r, s.to, s.from, s.from + SHADOW, `${what}: the end of the stretch begun at tick ${s.from}`);
        // LA7 l.196: no mark of its own while the shadow is stretched, so the rest lasts as long.
        expect(rest.to, `${what}: the end of the rest that held the stretch`).toBe(s.to);
      }
      at = s.to;
      from = s.from;
      continue;
    }
    // LA7 l.194: pinned, it is open for the data's time; "Then the shadow snaps back ... and the loop goes on."
    const o = r.open.find((x) => x.from === pin);
    if (holds('shadow')) expect(o, `${what}: open from the pin at tick ${pin}`).toBeDefined();
    if (o === undefined) return seen;
    spent.push(o);
    if (left(o.to)) {
      seen.cut = 'the pinned shadow\'s opening';
      return done(), seen;
    }
    seen.pinned += 1;
    if (holds('shadow')) {
      due(r, o.to, o.from, o.from + PINNED, `${what}: the end of the opening of the pin at tick ${pin}`);
      expect(s.to, `${what}: the shadow snaps back as that opening ends`).toBe(o.to);
    }
    at = o.to;
    from = o.from;
  }
  seen.cut = seen.cut === '' && r.leaving >= 0 ? 'a run with no attack under way' : seen.cut;
  return done(), seen;
}

describe('the land\'s Runner by the data', () => {
  it('the land holds it in its plain and in its stronger form; its rest is the land\'s (l.136 to l.141), its opening `runner.opening_s` (l.552); the test\'s knight keeps inside the range of every card\'s When; the pinned shadow\'s opening is shorter than its stretch', () => {
    for (const f of FORMS) expect(whereOf(f.strong), f.strong ? 'the stronger form' : 'the plain form').toBeDefined();
    expect(K.restS).toBe(REST_S);
    expect(ticksOf(K.openingS)).toBe(OPENING);
    for (const n of [REST, OPENING, ENTRY, TRAVEL, SHADOW, PINNED]) expect(n).toBeGreaterThan(0);
    expect(chargeOf(K.gore.longL), 'the charge down the card\'s whole lane').toBe(TRAVEL);
    for (const c of CARDS) expect(TAIL_L, `the keep against the range of the ${c.name}`).toBeLessThanOrEqual(c.withinL);
    expect(HEAD_L).toBeLessThan(SHADOW_L);
    expect(PINNED).toBeLessThan(SHADOW);
    expect(tellOf(K.caltrop.name, 0), 'the first loop\'s tell is the longer').toBeGreaterThan(tellOf(K.caltrop.name, 1));
  });
});

describe.each(FORMS.flatMap((f) => {
  const where = whereOf(f.strong);
  return where === undefined ? [] : HANDS.map((hand) => ({ f, hand, where, name: where.body, level: where.level }));
}))('the loop of the $name (Runner), $level, the knight\'s hand: $hand', ({ f, hand, where }) => {
  const of = (seed: number): Ride => rideOf(f, hand, where, seed);

  beforeAll(() => {
    if (SAY) console.log(JSON.stringify({ consts: { strong: f.strong, hand, where, TAIL_L, REST_S, REST, OPENING, ENTRY, TRAVEL, SHADOW, PINNED, SHADOW_L, HEAD_L, EXTRA_S, escapeS: K.escapeS, cards: CARDS.map((c) => ({ name: c.name, tellS: c.tellS, recoveryS: c.recoveryS, withinL: c.withinL })) } }));
  });

  it.each(SEEDS)('$name, l.550 and l.587: the fight is come to and ridden till the Horse-Thief gets away; the attacks are told in the loop\'s order, each in its own place, once, and no other card is told', ({ seed }) => {
    const r = of(seed);
    expect(r.fought, 'the tick the ring was locked').toBeGreaterThan(0);
    expect(r.ended).toBe('bossEscaped');
    expect(r.attacks.length, 'the attacks told').toBeGreaterThan(f.loop.length);
    for (const [n, a] of r.attacks.entries()) {
      const what = `the ${a.name} told at tick ${a.tells[0]!}, loop ${a.loop + 1}, place ${a.place + 1}`;
      expect(f.loop[a.place], what).toBe(a.name);
      // No place is passed over: the n-th attack stands in the n-th place of the loops, counted on.
      expect(a.loop * f.loop.length + a.place, what).toBe(n);
    }
    // What else the body said is the signature's and hurts nobody.
    for (const o of r.others) expect(o.class, `the ${o.name} said at tick ${o.tick}`).toBe('none');
    // LR67's hold is a weapon's freeze: each stretch the Horse-Thief stood held begins on the tick one was laid on it.
    expect(heldFrom(r), 'the stretches held, against the freezes laid').toEqual(r.froze.map((z) => z.tick));
    if (SAY) console.log(JSON.stringify({ seen: { strong: f.strong, hand, seed, leaving: r.leaving - r.fought, gate: r.gate - r.fought, away: r.steps, ...walk(f, r, 'none') } }));
  });

  it.each(SEEDS)('$name, LR108: the first attack is told no sooner than the entry ends, on that tick or out of a run begun on it', ({ seed }) => {
    walk(f, of(seed), 'first');
  });

  it.each(SEEDS)('$name, l.146: each tell runs its card\'s time to its strike, in the first loop the kit\'s longer one, and in no later loop', ({ seed }) => {
    walk(f, of(seed), 'tells');
  });

  it.each(SEEDS)('$name, l.555, l.567 and l.577: on the tick a Caltrop Spill, a Knife Flick or a Wheel and Gore is told the knight is within its card\'s range of the Horse-Thief', ({ seed }) => {
    for (const a of of(seed).attacks.filter((x) => x.name !== K.cart.name)) {
      const within = CARDS.find((c) => c.name === a.name)!.withinL;
      const what = `loop ${a.loop + 1}, the ${a.name} told at tick ${a.tells[0]!}, the knight ${a.away.map((d) => d.toFixed(3)).join(', ')} L away (before the tick, after it, and after it from the Horse-Thief before it)`;
      expect(a.away[2], what).toBeLessThanOrEqual(within);
    }
  });

  it.each(SEEDS)('$name, l.570 and l.571: the Knife Flick strikes for its card\'s time and recovers for its card\'s time, and the rest begins', ({ seed }) => {
    walk(f, of(seed), 'flick');
  });

  if (f.strong) {
    it.each(SEEDS)('$name, l.592 and l.593: the Cart Fishtail strikes for its card\'s time and recovers for its card\'s time, and the rest begins', ({ seed }) => {
      walk(f, of(seed), 'cart');
    });
  }

  it.each(SEEDS)('$name, l.580, l.154 and l.581: the Wheel and Gore\'s charge takes `runner.gore.travel_s` down the card\'s lane and its share of that down a lane cut short, and the opening begins as it ends', ({ seed }) => {
    walk(f, of(seed), 'gore');
  });

  it.each(SEEDS)('$name, l.550 and l.559: the land\'s rest follows the Caltrop Spill from its strike and every attack but the last from its recovery\'s end; the next attack is told no sooner than the rest ends, on that tick or out of a run begun on it', ({ seed }) => {
    walk(f, of(seed), 'rests');
  });

  it.each(SEEDS)('$name, LA7 l.193, l.194 and l.196: in the rest after the Pin Flick the shadow stretches once, told as a mark of no class; not pinned, it shrinks back after `horsethief.shadow_s` and the rest ends with it; pinned, the Horse-Thief is open for `horsethief.pinned_open_s`, the shadow snaps back and the loop goes on', ({ seed }) => {
    walk(f, of(seed), 'shadow');
  });

  it.each(SEEDS)('$name, l.550 and l.552: the opening follows the Wheel and Gore and lasts `runner.opening_s`; the fight holds no open stretch but the opening\'s and a pin\'s', ({ seed }) => {
    walk(f, of(seed), 'opening');
  });

  it.each(SEEDS)('$name, l.542, l.550 and LA7 l.196: once the escape time has run out the attack under way is finished and no other is told; it rides for the gate as that attack ends, or at once where none was under way; no shadow stretches and nothing is open on that ride; it gets away', ({ seed }) => {
    const r = of(seed);
    expect(r.leaving, 'the tick the escape time ran out').toBeGreaterThan(r.fought);
    expect(r.gate, 'the first tick of the ride for the gate').toBeGreaterThanOrEqual(r.leaving);
    // "starts no other".
    for (const a of r.attacks) expect(a.tells[0]!, `the ${a.name}, loop ${a.loop + 1}: the tick of its tell`).toBeLessThan(r.leaving);
    // "finishes the attack under way": its strike is said, and the recovery of a card that has one.
    const under = r.attacks[r.attacks.length - 1]!;
    const what = `the ${under.name} told at tick ${under.tells[0]!}, the last`;
    expect(under.strikes.length, `${what}: its strikes`).toBe(1);
    const struck = under.strikes[0]!;
    let ends = struck;
    let from = struck;
    if (under.name === K.flick.name || under.name === K.cart.name) {
      expect(under.rec, `${what}: its recovery`).toBeGreaterThanOrEqual(struck);
      ends = under.rec + ticksOf((under.name === K.flick.name ? K.flick : K.cart).recoveryS);
      from = under.rec;
    } else if (under.name === K.gore.name) ends = struck + chargeOf(under.laneL);
    // "and the Runner rides for it": as the attack under way ends, or, with none under way, as the time runs out.
    if (ends >= r.leaving) due(r, r.gate, from, ends, `${what}, over at tick ${ends}: the ride for the gate begins as it ends`);
    else due(r, r.gate, r.leaving, r.leaving, `${what}, over at tick ${ends}: the ride for the gate begins as the escape time runs out`);
    // "the stretch never starts while it runs for the gate"; "No opening while it is running for the gate".
    for (const s of r.shadows) expect(s.from, `the stretch of the shadow: its first tick`).toBeLessThan(r.leaving);
    for (const o of r.others.filter((x) => x.name === PIN_THE_SHADOW)) expect(o.tick, `the ${PIN_THE_SHADOW} said`).toBeLessThan(r.leaving);
    for (const o of r.open) expect(o.to, `the open stretch begun at tick ${o.from}: its end`).toBeGreaterThan(0);
    for (const o of r.open) expect(o.to, `the open stretch begun at tick ${o.from}: its end`).toBeLessThanOrEqual(r.gate);
    // From then on it does nothing but ride for the gate.
    expect(r.phases.filter((p) => p.from >= r.gate).map((p) => p.phase), 'its phases from the ride for the gate on').toEqual(['gate']);
  });
});

describe.each(FORMS.flatMap((f) => {
  const where = whereOf(f.strong);
  return where === undefined ? [] : [{ f, where, name: where.body, level: where.level }];
}))('what the rides of the $name (Runner), $level, come to', ({ f, where }) => {
  it('every card of the form is told; a tell comes on the tick the loop allows it and one out of a run; a stretched shadow shrinks back and one is pinned; an opening is ridden whole; a charge runs the card\'s whole lane', () => {
    const sum = { told: {} as Record<string, number>, atOnce: 0, ran: 0, shrunk: 0, pinned: 0, openings: 0, whole: 0, clipped: 0, cuts: [] as string[] };
    for (const hand of HANDS) {
      for (const { seed } of SEEDS) {
        const s = walk(f, rideOf(f, hand, where, seed), 'none');
        for (const [name, n] of Object.entries(s.told)) sum.told[name] = (sum.told[name] ?? 0) + n;
        sum.atOnce += s.atOnce;
        sum.ran += s.ran;
        sum.shrunk += s.shrunk;
        sum.pinned += s.pinned;
        sum.openings += s.openings;
        sum.whole += s.whole;
        sum.clipped += s.clipped;
        sum.cuts.push(`${hand} ${seed}: ${s.cut}`);
      }
    }
    if (SAY) console.log(JSON.stringify({ sum: { strong: f.strong, ...sum } }));
    for (const name of f.loop) expect(sum.told[name] ?? 0, `the ${name}, times told`).toBeGreaterThan(0);
    expect(sum.atOnce, 'tells on the tick the loop allowed them').toBeGreaterThan(0);
    expect(sum.ran, 'tells out of a run').toBeGreaterThan(0);
    expect(sum.shrunk, 'stretches that shrank back').toBeGreaterThan(0);
    expect(sum.pinned, 'stretches pinned').toBeGreaterThan(0);
    expect(sum.openings, 'openings ridden whole').toBeGreaterThan(0);
    expect(sum.whole, 'charges down the card\'s whole lane').toBeGreaterThan(0);
  });
});
