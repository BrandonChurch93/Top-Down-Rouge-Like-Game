// The loop of the land's three giants, ridden on the real loop against a knight who keeps near.
//
// THE PLAN (game-plan/ENEMIES-bosses.md):
//   l.614: "Loop for every giant: inherited move, rest, inherited move, rest, added attack, opening (2.0 s, a
//     winded pose of the regular's own body). Rests are the land's value in `boss_rest_by_land_s` (0.80 s in
//     land 1); the opening is `boss_opening_s` (2.0 s); the loop then starts again."
//   l.606 to l.611, the table: the Giant Swarmer's inherited move is the Hook and its added attack the Warcry
//     Rally; the Giant Pack Flanker's the Cut-in and the Pounce Chain; the Giant Heavy's the Shield Shove and
//     the Bulwark Slam.
//   kit/addenda/010-a-giant-against-its-body.md, rule 4: "On the first tick of that place the added attack
//     starts if its card's When holds. If it does not, the giant's inherited move is told in that place, with
//     its own full tell, and the opening follows as written".
//   The first loop's tells are longer by the kit's own time (`firstLoopExtraTellS`, as the cards' files of
//     this folder hold it for the added attacks).
//   game-plan/LEAD-RULINGS.md l.93 (LR67), a Freeze on a giant: it holds the body "only while it walks, rests
//     or recovers", and the clock of that rest, recovery or opening stops, "so the opening is longer by the
//     hold"; "During a tell or a strike ... the attack's timing does not change". The knight of these rides
//     bears the bed's weapons, and one of them freezes: a rest, a recovery or an opening in which the giant
//     stood under a freeze (Enemy.stunUntil, the weapons' clock) is held to be no shorter than its time and
//     longer by no more than the ticks so stood; every other one is held to the tick. Each stretch so
//     stood is held to begin on the tick a weapon laid a freeze on the giant (the event statusLaid). PICK
//     (LEAD-RULINGS.md l.93 names the Freeze, not where a test reads it): the cause is read of the event,
//     which is what a screen and the sound are given; the freeze's length is the weapons' owner's to hold.
//
// THE FIGHTS are asked of the data: the land's first level whose list of fights holds a giant made of each of
// the three behaviours.
//
// THE HAND OF THE MEASURE is ./elite-ride.ts's (each of its hands is said there). The bed's rider steers the
// knight till the fight's ring is locked; from then, on every tick, he rides to NEAR of the giant, on his own
// side of it: a place inside the When of the giant's inherited move, and inside the added attack's where the
// two overlap. He is hurt and healed; nothing of what hurts him is held here (the cards' files hold it).
// A ride ends when LOOPS openings are over, or the fight is.
//
// AN ATTACK is read off the event attackBeat: from a tell of the giant's to the recovery said after it (a
// Pounce Chain tells a lane at a time: its tells before its recovery are one attack). A beat of another
// name's (the land rule's word, Fae Glamour, has class `none`) is no attack and is left out, counted.
// THE KNIGHT KEPT FAR (the second way; kit/addenda/005-a-giants-loop.md, rules 1 to 4): he rides to FAR of the
// giant, beyond the far end of its inherited move's When, as the ring's wall lets him. "An inherited slot is
// a length of the loop and not a wait. It stays open for as long as its own move lasts: the tell, the strike
// and the recovery of the giant's inherited card, at their plain values"; "A slot that closes with no move
// started is passed. The loop goes on as it does after a move: the land's rest, then its next place"; "The
// added attack and the opening stay as written". So where a loop's first told attack is its added one, both
// slots were passed, and it is told two slots and two rests after the loop began. The boss builder holds the
// rider who only rides away on its own bed and, as a reading, on the real loop for the Heavy
// (tests/sim/boss/giant*.test.ts); here it is held on this land's three, on the real loop, to the tick.
// THE KNIGHT WHO ONLY RIDES AWAY (the third way; the same rules of addendum 005): at full speed, always, out to
// the ring's wall on the side away from the giant, then round it. His steer is the boss builder's `kites`
// (tests/sim/boss/giant-heavy-level.test.ts, mark for mark), who holds him on his own bed and, as a reading,
// on the real loop for the Heavy; here the loop is held against him on this land's three, as against the
// knight kept far: he cannot stall the loop, each still comes round with its opening.
// THE KNIGHT WHO COMES BACK (the fourth way; kit/addenda/011-a-mend-to-010.md, rule 3: the third place of a
// knight too far "is a slot ... It stays open for as long as the added attack itself lasts", so an added
// attack whose When comes to hold while the slot stands open is told in it): he only rides away, as the
// third way's knight, till the tick after the first of the loop's third place, and from then rides to NEAR
// till the loop's opening is over. The tick is counted as he rides, by the same count the test reads the
// place by (`thirdOf`). Of him a third place is asked to be MET on whose first tick he was beyond the added
// attack's far end and in which the added attack was told all the same: on main 567ee9a4 neither of the two
// ways before him meets one (MEASURED Dec 11, 2026: that half of the test of the third place ran no expect).
// THE THIRD PLACE (kit/addenda/010, rule 4; kit/addenda/011-a-mend-to-010.md, rules 3 and 4), read on each of
// these ways in the loops in which the giant stood under no freeze (the first loop begins at the entry's end,
// LR108; each next at the end of the opening before it): its first tick is
// counted from the loop's start through the two places before it (a move told while its slot stood open fills
// the place to its recovery's end; a slot with none told runs its length; the land's rest after each). "On
// the first tick of that place the added attack starts if its card's When holds"; too near, the inherited
// move is told in it; too far, "the place is a slot ... It stays open for as long as the added attack itself
// lasts, from the start of its tell to the end of its recovery at their plain values", and "A slot of rule 3
// that closes with nothing started is passed, and the opening follows".
// THE OPENING'S BONUS (l.142: "During an opening it takes extra damage by the opening bonus named in
// `BALANCE.md` (lead ruling LR44)"; BALANCE.md l.1029, `open_bonus_giant`, "as a share"): of the knight kept
// near, each blow on the giant in the opening's own time (the last ticks of the open stretch, as many as the
// opening has: an open recovery before it is the card's, held in giant-rings.test.ts) is a plain amount of
// its weapon and the giant's bonus. A weapon's plain amounts are those of its blows on the giant while
// nothing is open, cut by no guard; a critical blow is judged against the critical ones. PICK (the test's
// own measure): a weapon is judged where its plain blows of the ride are of ONE amount. One whose blows are
// of several (the Blight Curse's returns are a share of the strike that sent them, parted by the jumps left:
// src/sim/weapons/blight_curse.ts; a mutation's burn) cannot be told plain from more by its amount, and one
// with no plain blow has nothing to be told by: neither is judged, both are counted. It is asked of the knight
// kept far and of the one who only rides away as well: the bonus is the giant's, wherever the knight is.
// THE OPENING is read off the state (`state.boss.open`), tick by tick. NOT HELD, said so: the event bossOpen,
// which is sent false and true on one tick between an open recovery and the opening (the report, LAND-7 13;
// a row for the keeper).
//
// No number of the game is typed here: each time is the kit's or the data's, read by its name.
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { kitOf } from '../../../src/sim/boss/kit';
import type { AttackTimes } from '../../../src/sim/boss/kit';
import { levelId, ticksOf } from '../../../src/sim/contract/index';
import type { InputBody, LevelId, SimEvent, State, Vec } from '../../../src/sim/contract/index';
import { data } from '../../sim/integration/bed';
import { HURT, SAY, SEEDS, begin, hands, rideTo, steer } from './elite-ride';
import { LA7_LOOP_MS } from './limits';
import { land } from './ride';

vi.setConfig({ testTimeout: LA7_LOOP_MS, hookTimeout: LA7_LOOP_MS });

/** The test's own choices, no number of the game: the loops a ride is ridden to; how near his place is near enough. */
const LOOPS = 4;
const SLACK_L = HURT / 4;
/** How near two amounts are the same (a rounding of the machine's sums, no number of the game). */
const EPS = 1e-9;
/** The places of a loop (l.614: two inherited moves and the added attack's). */
const PLACES = 3;

const KIT = kitOf(data, land.number);
const G = KIT.giant;
/** The land's rest, read of the data by the plan's own name (l.614), and the opening. */
const REST_S = data.numbers('boss_rest_by_land_s')[land.number - 1]!;
const REST = ticksOf(REST_S);
const OPENING = ticksOf(KIT.openingS);
const BONUS = G.openBonus;
/**
 * The giant's entry (game-plan/LEAD-RULINGS.md l.165, LR108: "The ring locks, the entry plays, and the first
 * full tell starts when the last entry key's 0.25 s ends (... 0.75 s for a giant)"): the first loop begins
 * when it ends.
 */
const ENTRY = ticksOf(G.entryS);

interface Giant {
  /** The behaviour the giant is the giant of, in the data's list of a level's fights. */
  kind: string;
  own: AttackTimes;
  added: AttackTimes;
  /** True where the inherited move's strike follows a lane, which a solid may cut short. */
  lane: boolean;
  /** Where the knight keeps, from the giant's middle; and where the knight kept far does. */
  nearL: number;
  farL: number;
  /** The far end of the added attack's When; null: its card says any range. */
  beyondL: number | null;
  /**
   * The added attack's own time (addendum 011, rule 3: "from the start of its tell to the end of its recovery
   * at their plain values"). For the Pounce Chain, card G2's Timeline (l.641): the first lane's tell, each
   * lunge, the crouch between two, the recovery.
   */
  addedSlot: number;
}
/**
 * NEAR. PICK (no line of the plan: the test's own knight): the middle of the ground between the giant's body,
 * or the near end of the added attack's When where it has one, and the far end of the inherited move's When.
 */
const near = (from: number, to: number): number => (Math.max(G.bodyR, from) + to) / 2;
/**
 * FAR. PICK (no line of the plan: the test's own knight): as far beyond the far end of the inherited move's
 * When as NEAR is inside it.
 */
const far = (from: number, to: number): number => to + (to - near(from, to));
/** A tell, a strike (a tick at the least) and a recovery, in ticks. */
const whole = (a: AttackTimes): number => ticksOf(a.tellS) + Math.max(1, ticksOf(a.strikeS ?? 0)) + ticksOf(a.recoveryS);
const GIANTS: readonly Giant[] = [
  { kind: 'Swarmer', own: G.hook, added: G.warcry, lane: false, nearL: near(0, G.hook.rangeL), farL: far(0, G.hook.rangeL), beyondL: null, addedSlot: whole(G.warcry) },
  {
    kind: 'Pack Flanker',
    own: G.cutin,
    added: G.pounce,
    lane: true,
    nearL: near(G.pounce.fromL, G.cutin.toL),
    farL: far(G.pounce.fromL, G.cutin.toL),
    beyondL: G.pounce.toL,
    addedSlot: whole(G.pounce) + (G.pounce.lanes - 1) * (Math.max(1, ticksOf(G.pounce.strikeS ?? 0)) + ticksOf(G.pounce.crouchS)),
  },
  { kind: 'Heavy', own: G.shove, added: G.bulwark, lane: false, nearL: near(0, G.shove.rangeL), farL: far(0, G.shove.rangeL), beyondL: G.bulwark.withinL, addedSlot: whole(G.bulwark) },
];

interface Where {
  level: LevelId;
  fight: number;
  atS: number;
  card: string;
}
/** The land's first level whose list of fights holds a giant made of a behaviour, and that fight's place in it. */
function whereOf(kind: string): Where {
  for (const row of land.levels) {
    const level = levelId({ land: land.number, level: row.level });
    const fights = data.level(level).fights;
    const fight = fights.findIndex((f) => (f.row as { giantOf?: readonly string[] }).giantOf?.[0] === kind);
    if (fight >= 0) return { level, fight, atS: fights[fight]!.atS, card: fights[fight]!.card };
  }
  throw new Error(`no level of land ${land.number} holds a giant made of the ${kind}`);
}

interface Attack {
  name: string;
  /** The ticks of its first tell, its first strike and its recovery; -1: not said. */
  told: number;
  struck: number;
  rest: number;
  /** How far the knight was from the giant, middle to middle, when it was told. */
  away: number;
  /** How far the knight was inside the ring's wall when it was told (a reading only: nothing is held of it). */
  room: number;
}
interface Ride {
  kind: string;
  /** How far of the giant the knight kept; `round`: he only rode away, round the wall; `back`: so, and back near in each third place. */
  keptL: number | 'round' | 'back';
  seed: number;
  level: LevelId;
  steps: number;
  /** The tick the fight's ring was locked; -1: the ride never came to it. */
  fought: number;
  attacks: Attack[];
  /** Each stretch the fight said open: from its first tick to the first tick it no longer did (-1: still open). */
  open: { from: number; to: number }[];
  /** Tells of the giant's of a name that is neither of its two; beats of such a name of any kind. */
  strange: string[];
  other: Record<string, number>;
  /** The ticks at whose end the giant stood under a freeze or a stun of the weapons' (Enemy.stunUntil). */
  held: number[];
  /** The freezes laid on the giant (the event statusLaid): the tick and the weapon that laid it. */
  froze: { tick: number; weapon: string }[];
  /** A weapon's plain amounts: of its blows on the giant while nothing was open, cut by no guard (critical ones under their own name). */
  plain: Record<string, number[]>;
  /** The knight's blows on the giant while the fight said open before the step and after it. */
  blows: { tick: number; key: string; amount: number; guarded: boolean }[];
  /** How far the knight was from the giant, middle to middle, after each tick of the fight (by the tick; not said aloud). */
  apart: number[];
  /** The event bossOpen, as it was sent: the tick and the word. */
  said: { tick: number; open: boolean }[];
  ended: string;
}

const dist = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);

/** He only rides away, at full speed: out to the ring's wall on the side away from the giant, then round it (the boss builder's `kites`). */
function away(state: State, giant: Vec): Vec {
  const unit = (x: number, y: number): Vec => {
    const l = Math.hypot(x, y);
    return l > 0 ? { x: x / l, y: y / l } : { x: 0, y: 0 };
  };
  const ring = state.boss?.ring ?? null;
  const r = state.rider.pos;
  if (ring === null) return unit(r.x - giant.x, r.y - giant.y);
  const out = unit(r.x - ring.x, r.y - ring.y);
  if (out.x === 0 && out.y === 0) return unit(r.x - giant.x, r.y - giant.y);
  const stride = data.number('knight_ride_speed_L_s') / data.stepHz;
  if (dist(r, ring) < ring.r - data.number('rider_body_radius_L') - stride) return out;
  return unit(out.x - out.y, out.y + out.x);
}

/** Addendum 005, rule 1: an inherited slot, "the tell, the strike and the recovery ... at their plain values". */
const slotOf = (g: Giant): number => whole(g.own);
/**
 * The first tick of the third place of a loop begun at a tick, and what was told from it on: an inherited move
 * told while its slot stood open fills the place to its recovery's end, a slot with none told runs its
 * length; the land's rest after each (addendum 005, rules 1 to 3). Asked while a move of a place before it is
 * still under way (its recovery not said), the tick is not known yet: Infinity.
 */
function thirdOf(g: Giant, start: number, attacks: readonly Attack[]): { at: number; told: Attack[] } {
  const left = [...attacks];
  let at = start;
  for (let place = 1; place < PLACES; place += 1) {
    const a = left[0];
    if (a !== undefined && a.name === g.own.name && a.told < at + slotOf(g)) {
      left.shift();
      at = a.rest < 0 ? Infinity : a.rest + ticksOf(g.own.recoveryS) + REST;
    } else at += slotOf(g) + REST;
  }
  return { at, told: left };
}

function ride(g: Giant, where: Where, seed: number, keepL: number | 'round' | 'back'): Ride {
  const { sim, bed, cap } = begin({ level: where.level, atS: where.atS }, seed);
  const state: State = sim.state;
  const out: Ride = { kind: g.kind, keptL: keepL, seed, level: where.level, steps: 0, fought: -1, attacks: [], open: [], strange: [], other: {}, held: [], froze: [], plain: {}, blows: [], apart: [], said: [], ended: 'cap' };
  let id = -1;
  while (state.run.end === null && out.steps < cap) {
    hands(state, id);
    const body = id < 0 ? undefined : state.enemies.find((e) => e.id === id && !e.gone);
    let inputs: InputBody[] = bed.inputs(state);
    // The knight who comes back: near from the tick after the first of the loop's third place, till the loop's opening is over.
    let toL: number | 'round' = keepL === 'back' ? 'round' : keepL;
    if (keepL === 'back' && out.fought >= 0) {
      const before = out.open.filter((o) => o.to >= 0);
      const start = before.length === 0 ? out.fought + ENTRY : before[before.length - 1]!.to;
      if (state.clock.tick >= thirdOf(g, start, out.attacks.filter((a) => a.told >= start)).at) toL = g.nearL;
    }
    if (toL === 'round') {
      if (body !== undefined && state.run.overlay === null) {
        const way = away(state, body.pos);
        inputs = steer(way.x, way.y);
      }
    } else if (body !== undefined && state.run.overlay === null) {
      const k = state.rider.pos;
      const d = dist(k, body.pos);
      const ux = d > 0 ? (k.x - body.pos.x) / d : 1;
      const uy = d > 0 ? (k.y - body.pos.y) / d : 0;
      inputs = rideTo(state, { x: body.pos.x + ux * toL, y: body.pos.y + uy * toL }, SLACK_L);
    }
    const openWas = id >= 0 && state.boss !== null && state.boss.open === true;
    const events: readonly SimEvent[] = sim.step(inputs).events;
    out.steps += 1;
    const tick = state.clock.tick;
    const fight = state.boss;
    const openIs = id >= 0 && fight !== null && fight.open === true;
    if (id < 0 && fight !== null && fight.fight === where.fight && fight.stage === 'fight') {
      id = fight.enemyId;
      out.fought = tick;
    }
    let over = false;
    for (const e of events) {
      if ((e.type === 'bossKilled' || e.type === 'bossEscaped') && id >= 0) over = true;
      if (id < 0) continue;
      if (e.type === 'bossOpen' && e.fight === where.fight) out.said.push({ tick, open: e.open });
      if (e.type === 'statusLaid' && e.id === id && e.status === 'freeze') out.froze.push({ tick, weapon: e.weapon });
      if (e.type === 'enemyHit' && e.id === id && e.source !== 'enemy') {
        const key = `${e.weapon ?? '(no weapon)'}${e.kind === undefined ? '' : ` ${e.kind}`}${e.crit ? ' critical' : ''}`;
        if (!openWas && !openIs && e.guarded !== true) {
          const list = (out.plain[key] ??= []);
          if (!list.includes(e.amount)) list.push(e.amount);
        }
        if (openWas && openIs) out.blows.push({ tick, key, amount: e.amount, guarded: e.guarded === true });
      }
      if (e.type !== 'attackBeat' || e.id !== id) continue;
      if (e.attack !== g.own.name && e.attack !== g.added.name) {
        out.other[e.attack] = (out.other[e.attack] ?? 0) + 1;
        if (e.beat === 'tell') out.strange.push(`${e.attack} at tick ${tick}`);
        continue;
      }
      const now = out.attacks[out.attacks.length - 1];
      const running = now !== undefined && now.rest < 0 ? now : undefined;
      if (e.beat === 'tell') {
        if (running === undefined) {
          const giant = state.enemies.find((b) => b.id === id && !b.gone);
          const ring = fight?.ring ?? null;
          out.attacks.push({
            name: e.attack,
            told: tick,
            struck: -1,
            rest: -1,
            away: giant === undefined ? Number.NaN : dist(giant.pos, state.rider.pos),
            room: ring === null ? Number.NaN : ring.r - dist(ring, state.rider.pos),
          });
        } else if (running.name !== e.attack) out.strange.push(`${e.attack} told at tick ${tick} inside the ${running.name}`);
      } else if (running === undefined || running.name !== e.attack) out.strange.push(`a ${e.beat} of the ${e.attack} at tick ${tick} with no tell before it`);
      else if (e.beat === 'strike') {
        if (running.struck < 0) running.struck = tick;
      } else if (e.beat === 'recovery') running.rest = tick;
    }
    const giant = id < 0 ? undefined : state.enemies.find((b) => b.id === id && !b.gone);
    if (giant !== undefined && giant.stunUntil > tick) out.held.push(tick);
    if (giant !== undefined) out.apart[tick] = dist(giant.pos, state.rider.pos);
    const isOpen = id >= 0 && fight !== null && fight.open === true;
    const last = out.open[out.open.length - 1];
    if (isOpen && (last === undefined || last.to >= 0)) out.open.push({ from: tick, to: -1 });
    if (!isOpen && last !== undefined && last.to < 0) last.to = tick;
    const done = out.open.filter((o) => o.to >= 0).length;
    // The knight kept near meets every place told; the knight kept far may meet places that pass.
    if (done >= LOOPS && (keepL !== g.nearL || out.attacks.length >= LOOPS * PLACES)) {
      out.ended = 'loops';
      break;
    }
    if (over || (id >= 0 && state.enemies.find((e) => e.id === id && !e.gone) === undefined)) {
      out.ended = 'fight over';
      break;
    }
  }
  if (state.run.end !== null) out.ended = `run ${JSON.stringify(state.run.end)}`;
  if (SAY) console.log(JSON.stringify({ ...out, apart: undefined }));
  return out;
}

const RIDES = new Map<string, Ride>();

/** The first tick of each stretch the giant stood held. */
const heldFrom = (r: Ride): number[] => r.held.filter((t, i) => i === 0 || r.held[i - 1] !== t - 1);

/**
 * l.142 and `open_bonus_giant`, asked of a ride: each blow of the knight's in the opening's own time, of a
 * weapon whose plain blows of the ride are of one amount, is that amount and the giant's bonus. Says how
 * many blows were so judged.
 */
function bonusOf(r: Ride): number {
  let judged = 0;
  for (const [i, o] of r.open.slice(0, LOOPS).entries()) {
    for (const b of r.blows) {
      if (b.tick <= o.to - OPENING || b.tick >= o.to) continue;
      const plain = r.plain[b.key];
      if (plain === undefined || plain.length !== 1) continue;
      judged += 1;
      const what = `loop ${i + 1}, ${b.key} at tick ${b.tick}, ${b.amount}${b.guarded ? ', guarded' : ''}, against ${plain[0]!}`;
      expect(Math.abs(b.amount - plain[0]! * (1 + BONUS)), what).toBeLessThanOrEqual(EPS * Math.max(1, Math.abs(b.amount)));
    }
  }
  return judged;
}

describe.each(GIANTS.map((g) => ({ g, where: whereOf(g.kind) })).map((x) => ({ ...x, name: x.where.card, level: x.where.level })))(
  'the loop of the $name, $level',
  ({ g, where }) => {
    const of = (seed: number): Ride => {
      const k = `${g.kind} ${seed}`;
      const had = RIDES.get(k);
      if (had !== undefined) return had;
      const made = ride(g, where, seed, g.nearL);
      RIDES.set(k, made);
      return made;
    };
    /** The loops of a ride: its attacks by threes, as they were told. */
    const loopsOf = (r: Ride): Attack[][] => Array.from({ length: LOOPS }, (_, i) => r.attacks.slice(i * PLACES, (i + 1) * PLACES));
    const tellOf = (a: Attack): number => ticksOf((a.name === g.own.name ? g.own : g.added).tellS);
    const firstOf = (a: Attack): number => ticksOf((a.name === g.own.name ? g.own : g.added).tellS + KIT.firstLoopExtraTellS);
    const recOf = (a: Attack): number => ticksOf((a.name === g.own.name ? g.own : g.added).recoveryS);
    const openRec = (a: Attack): boolean => (a.name === g.own.name ? g.own : g.added).openRecovery;
    /** LR67: a clock due at a tick came on it, or, where the giant stood under a freeze in its span, no sooner and later by no more than the ticks so stood. */
    const due = (r: Ride, got: number, from: number, at: number, what: string): void => {
      const stood = r.held.filter((t) => t >= from - 1 && t <= got).length;
      if (stood === 0) expect(got, what).toBe(at);
      else {
        expect(got, `${what} (under a freeze for ${stood} ticks)`).toBeGreaterThanOrEqual(at);
        expect(got, `${what} (under a freeze for ${stood} ticks)`).toBeLessThanOrEqual(at + stood);
      }
    };

    beforeAll(() => {
      if (SAY) console.log(JSON.stringify({ consts: { kind: g.kind, where, nearL: g.nearL, REST_S, REST, OPENING, own: g.own, added: g.added, first: KIT.firstLoopExtraTellS, ENTRY, beyondL: g.beyondL, addedSlot: g.addedSlot } }));
    });

    it('l.614: the land\'s rest is the kit\'s, read of `boss_rest_by_land_s` by the land\'s number', () => {
      expect(KIT.restS).toBe(REST_S);
      expect(REST).toBeGreaterThan(0);
    });

    it.each(SEEDS)(`$name: the fight is come to, and ${LOOPS} loops are ridden, each attack to its recovery; no tell of the giant's is of another name`, ({ seed }) => {
      const r = of(seed);
      expect(r.fought, 'the tick the ring was locked').toBeGreaterThan(0);
      expect(r.ended).toBe('loops');
      expect(r.strange).toEqual([]);
      expect(r.attacks[0]?.told ?? -1, 'LR108: the first tell, no sooner than the entry\'s end').toBeGreaterThanOrEqual(r.fought + ENTRY);
      // LR67's hold is a weapon's freeze: each stretch the giant stood held begins on the tick one was laid on it.
      expect(heldFrom(r), 'the stretches held, against the freezes laid').toEqual(r.froze.map((f) => f.tick));
      expect(r.attacks.length).toBeGreaterThanOrEqual(LOOPS * PLACES);
      for (const a of r.attacks.slice(0, LOOPS * PLACES)) {
        expect(a.struck, `the ${a.name} told at tick ${a.told}: its strike`).toBeGreaterThan(a.told);
        expect(a.rest, `the ${a.name} told at tick ${a.told}: its recovery`).toBeGreaterThanOrEqual(a.struck);
      }
    });

    it.each(SEEDS)('$name, l.614 and addendum 010 rule 4: a loop is the inherited move twice, then the added attack or, where its When fails, the inherited move; the added attack is told in the ride', ({ seed }) => {
      const r = of(seed);
      let added = 0;
      for (const [i, loop] of loopsOf(r).entries()) {
        expect(loop, `loop ${i + 1}`).toHaveLength(PLACES);
        expect(loop[0]!.name, `loop ${i + 1}, place 1`).toBe(g.own.name);
        expect(loop[1]!.name, `loop ${i + 1}, place 2`).toBe(g.own.name);
        expect([g.own.name, g.added.name], `loop ${i + 1}, place 3`).toContain(loop[2]!.name);
        if (loop[2]!.name === g.added.name) added += 1;
      }
      expect(added, 'loops whose third place held the added attack').toBeGreaterThan(0);
    });

    it.each(SEEDS)('$name: a tell runs the move\'s own time, in the first loop the kit\'s longer one', ({ seed }) => {
      for (const [i, loop] of loopsOf(of(seed)).entries()) {
        for (const a of loop) expect(a.struck - a.told, `loop ${i + 1}, the ${a.name} told at tick ${a.told}`).toBe(i === 0 ? firstOf(a) : tellOf(a));
      }
    });

    it.each(SEEDS)('$name: the inherited move\'s strike runs the row\'s time (a lane\'s: no longer)', ({ seed }) => {
      const whole = Math.max(1, ticksOf(g.own.strikeS ?? 0));
      for (const a of of(seed).attacks.slice(0, LOOPS * PLACES)) {
        if (a.name !== g.own.name) continue;
        const at = `the ${a.name} told at tick ${a.told}`;
        if (g.lane) {
          expect(a.rest - a.struck, at).toBeGreaterThanOrEqual(1);
          expect(a.rest - a.struck, at).toBeLessThanOrEqual(whole);
        } else expect(a.rest - a.struck, at).toBe(whole);
      }
    });

    it.each(SEEDS)('$name, l.614 "rest" and LR67: the next move of a loop is told when the recovery of the one before and the land\'s rest are over, and on that very tick at least once', ({ seed }) => {
      const r = of(seed);
      let onTheTick = 0;
      for (const [i, loop] of loopsOf(r).entries()) {
        for (let p = 1; p < loop.length; p += 1) {
          const before = loop[p - 1]!;
          const at = before.rest + recOf(before) + REST;
          due(r, loop[p]!.told, before.rest, at, `loop ${i + 1}, place ${p + 1}`);
          if (loop[p]!.told === at) onTheTick += 1;
        }
      }
      expect(onTheTick, 'moves told on the tick the rest ended').toBeGreaterThan(0);
    });

    it.each(SEEDS)('$name, l.614 "opening" and LR67: the fight says open once a loop, from the third move\'s recovery\'s end (its beginning where the recovery is open) for the opening\'s time, on the tick at least once, and at no other time', ({ seed }) => {
      const r = of(seed);
      const loops = loopsOf(r);
      expect(r.open.length).toBeGreaterThanOrEqual(LOOPS);
      let onTheTick = 0;
      for (const [i, loop] of loops.entries()) {
        const third = loop[PLACES - 1]!;
        const o = r.open[i]!;
        const what = `loop ${i + 1}, after the ${third.name} told at tick ${third.told}`;
        if (openRec(third)) expect(o.from, `${what}: open from`).toBe(third.rest);
        else due(r, o.from, third.rest, third.rest + recOf(third), `${what}: open from`);
        const end = third.rest + recOf(third) + OPENING;
        due(r, o.to, third.rest, end, `${what}: open to`);
        if (o.to === end) onTheTick += 1;
      }
      expect(onTheTick, 'openings over on the tick of their time').toBeGreaterThan(0);
    });

    it.each(SEEDS)('$name, l.142 and `open_bonus_giant`: each blow of the knight\'s in the opening\'s own time is a plain amount of its weapon and the giant\'s bonus; such blows are met', ({ seed }) => {
      expect(bonusOf(of(seed)), 'blows judged').toBeGreaterThan(0);
    });

    it.each(SEEDS)('$name, l.614 "the loop then starts again": the next loop\'s first move is told no sooner than the opening\'s end, and on that very tick at least once', ({ seed }) => {
      const r = of(seed);
      let onTheTick = 0;
      for (let i = 1; i < LOOPS; i += 1) {
        const first = r.attacks[i * PLACES]!;
        const end = r.open[i - 1]!.to;
        expect(first.told, `loop ${i + 1}`).toBeGreaterThanOrEqual(end);
        if (first.told === end) onTheTick += 1;
      }
      expect(onTheTick, 'loops begun on the tick the opening ended').toBeGreaterThan(0);
    });
  },
);

/** The ways of a knight who is not where the inherited move reaches (addendum 005), and of the one who comes back (addendum 011, rule 3). */
const WAYS = [
  { way: 'far', said: 'the knight kept far (addendum 005)' },
  { way: 'round', said: 'the knight who only rides away, round the wall (addendum 005)' },
  { way: 'back', said: 'the knight who only rides away and comes back near once the third place has begun (addendum 011 rule 3)' },
] as const;

describe.each(WAYS.flatMap((w) => GIANTS.map((g) => ({ ...w, g, where: whereOf(g.kind) })).map((x) => ({ ...x, name: x.where.card, level: x.where.level }))))(
  'the loop of the $name, $level, $said',
  ({ g, where, way }) => {
    const of = (seed: number): Ride => {
      const k = `${g.kind} ${way} ${seed}`;
      const had = RIDES.get(k);
      if (had !== undefined) return had;
      const made = ride(g, where, seed, way === 'far' ? g.farL : way);
      RIDES.set(k, made);
      return made;
    };
    const card = (a: Attack): AttackTimes => (a.name === g.own.name ? g.own : g.added);
    const SLOT = slotOf(g);
    interface Loop {
      /** The tick the loop began: the entry's end for the first (LR108), else the tick the opening before it ended. */
      start: number;
      attacks: Attack[];
      open: { from: number; to: number };
    }
    /** The loops of a ride: what was told from one opening's end to the next's. */
    const loopsOf = (r: Ride): Loop[] =>
      r.open.slice(0, LOOPS).map((open, i) => {
        const start = i === 0 ? r.fought + ENTRY : r.open[i - 1]!.to;
        return { start, open, attacks: r.attacks.filter((a) => a.told >= start && a.told < open.to) };
      });
    const due = (r: Ride, got: number, from: number, at: number, what: string): void => {
      const stood = r.held.filter((t) => t >= from - 1 && t <= got).length;
      if (stood === 0) expect(got, what).toBe(at);
      else {
        expect(got, `${what} (under a freeze for ${stood} ticks)`).toBeGreaterThanOrEqual(at);
        expect(got, `${what} (under a freeze for ${stood} ticks)`).toBeLessThanOrEqual(at + stood);
      }
    };
    const ADDED_SLOT = g.addedSlot;
    /** The loops in which the giant stood under no freeze: their places are on their ticks. */
    const plainOf = (r: Ride): { i: number; loop: Loop; at: number; told: Attack[] }[] =>
      loopsOf(r).flatMap((loop, i) => (r.held.some((t) => t >= loop.start - 1 && t <= loop.open.to) ? [] : [{ i, loop, ...thirdOf(g, loop.start, loop.attacks) }]));

    /** True where the knight stood beyond the far end of the added attack's When before and after a tick. */
    const beyond = (r: Ride, tick: number): boolean => g.beyondL !== null && r.apart[tick - 1]! > g.beyondL && r.apart[tick]! > g.beyondL;

    it.each(SEEDS)('$name, addenda 010 rule 4 and 011 rule 3: the third place tells one attack at most, inside its time, and on its first tick where the knight is not beyond the added attack\'s far end', ({ seed }) => {
      const r = of(seed);
      // The map's row O4334: the walk below asks nothing of a ride with a freeze in every loop. Such a ride is red here, by its name; none is passed in silence.
      expect(plainOf(r).length, `${g.kind} ${way} ${seed}: loops in which the giant stood under no freeze`).toBeGreaterThan(0);
      for (const { i, loop, at, told } of plainOf(r)) {
        if (SAY) console.log(`THIRD ${g.kind} ${way} ${seed} loop ${i + 1}: at ${at - loop.start}, apart ${r.apart[at]}, told ${told.map((a) => `${a.name} ${a.told - at}`).join('; ')}, open ${loop.open.from - at} for ${loop.open.to - loop.open.from}`);
        expect(told.length, `loop ${i + 1}: told from its third place on`).toBeLessThanOrEqual(1);
        const a = told[0];
        if (a === undefined) continue;
        const what = `loop ${i + 1}, the ${a.name} told at tick ${a.told}, its place begun at ${at}`;
        if (!beyond(r, at)) expect(a.told, what).toBe(at);
        else {
          expect(a.name, what).toBe(g.added.name);
          expect(a.told, what).toBeGreaterThanOrEqual(at);
          expect(a.told, what).toBeLessThan(at + ADDED_SLOT);
        }
      }
    });

    // The knight who comes back is asked to MEET the other half of that test: a third place on whose first tick
    // he was beyond the added attack's far end, with the added attack told in it all the same. It is asked of
    // addendum 011's own subject, the Giant Heavy (as the place that tells nothing is, below); of the Giant
    // Pack Flanker it is counted and, where met, held by the test above, not asked (MEASURED Dec 11, 2026 on
    // main 567ee9a4: the Heavy 7 such places over the two seeds, the Pack Flanker 1); the Giant Swarmer's added
    // attack's card says any range, so there is no far end to be beyond.
    if (way === 'back' && g.added.name === G.bulwark.name) {
      it('the rides hold such a place: the knight beyond the far end on its first tick, and the added attack told in it', () => {
        const met = SEEDS.reduce((n, { seed }) => n + plainOf(of(seed)).filter((x) => x.told.length > 0 && beyond(of(seed), x.at)).length, 0);
        expect(met, 'third places begun with the knight beyond the far end that told the added attack, over the seeds').toBeGreaterThan(0);
      });
    }

    /**
     * The loops, of those read, whose third place told nothing with the knight beyond the far end on its first
     * tick. (Nothing told with the knight too near is addendum 010's rest in the place: not met, not held.)
     */
    const emptyOf = (r: Ride): { i: number; loop: Loop; at: number }[] => plainOf(r).filter((x) => x.told.length === 0 && beyond(r, x.at));

    it.each(SEEDS)('$name, addendum 011 rules 3 and 4: where the knight is beyond the far end on the third place\'s first tick and nothing is told in it, he was beyond it for the whole of the added attack\'s own time, and the opening follows on its tick', ({ seed }) => {
      const r = of(seed);
      // The map's row O4334: the walk below asks nothing of a ride that holds no such place. Of addendum 011's own subject (the condition of the floor below) a ride
      // without one is red here, seed by seed; of every other ride it is said, not passed in silence.
      if (way === 'round' && g.added.name === G.bulwark.name) expect(emptyOf(r).length, `${g.kind} ${way} ${seed}: third places that told nothing with the knight beyond the far end`).toBeGreaterThan(0);
      else if (emptyOf(r).length === 0) console.log(`ASKED NOTHING ${g.kind} ${way} ${seed}: no third place told nothing with the knight beyond the far end, so addendum 011 rules 3 and 4 asked nothing of this ride`);
      for (const { i, loop, at } of emptyOf(r)) {
        const what = `loop ${i + 1}, its third place begun at ${at}`;
        for (let tick = at; tick < at + ADDED_SLOT; tick += 1) expect(beyond(r, tick), `${what}: the knight beyond ${g.beyondL} L at tick ${tick} (${r.apart[tick]})`).toBe(true);
        expect(loop.open.from, `${what}: open from`).toBe(at + ADDED_SLOT);
        expect(loop.open.to, `${what}: open to`).toBe(loop.open.from + OPENING);
      }
    });

    // Addendum 011's own subject and measure: "the Giant Heavy's rider who only rides away". Of him such a
    // place is asked to be met; of the other giants and of the knight kept far it is counted, not asked.
    if (way === 'round' && g.added.name === G.bulwark.name) {
      it('the rides hold such a place', () => {
        const empty = SEEDS.reduce((n, { seed }) => n + emptyOf(of(seed)).length, 0);
        expect(empty, 'third places that told nothing, over the seeds').toBeGreaterThan(0);
      });
    }

    it.each(SEEDS)(`$name, addendum 005 rule 4: the loop comes round ${LOOPS} times, each with its opening; no loop tells more than its three places, and the added attack only last`, ({ seed }) => {
      const r = of(seed);
      expect(r.fought, 'the tick the ring was locked').toBeGreaterThan(0);
      expect(r.ended).toBe('loops');
      expect(r.strange).toEqual([]);
      expect(r.attacks[0]?.told ?? -1, 'LR108: the first tell, no sooner than the entry\'s end').toBeGreaterThanOrEqual(r.fought + ENTRY);
      // LR67's hold is a weapon's freeze: each stretch the giant stood held begins on the tick one was laid on it.
      expect(heldFrom(r), 'the stretches held, against the freezes laid').toEqual(r.froze.map((f) => f.tick));
      const loops = loopsOf(r);
      expect(loops).toHaveLength(LOOPS);
      for (const [i, loop] of loops.entries()) {
        expect(loop.attacks.length, `loop ${i + 1}`).toBeLessThanOrEqual(PLACES);
        for (const [p, a] of loop.attacks.entries()) {
          expect(a.struck, `loop ${i + 1}, the ${a.name} told at tick ${a.told}: its strike`).toBeGreaterThan(a.told);
          expect(a.rest, `loop ${i + 1}, the ${a.name} told at tick ${a.told}: its recovery`).toBeGreaterThanOrEqual(a.struck);
          if (a.name === g.added.name) expect(p, `loop ${i + 1}, the ${a.name} told at tick ${a.told}: its place among the loop's told`).toBe(loop.attacks.length - 1);
          expect(a.struck - a.told, `loop ${i + 1}, the ${a.name} told at tick ${a.told}: its tell`).toBe(ticksOf(card(a).tellS + (i === 0 ? KIT.firstLoopExtraTellS : 0)));
        }
      }
    });

    it.each(SEEDS)('$name, l.142 and `open_bonus_giant`: each blow of the knight\'s in the opening\'s own time is a plain amount of its weapon and the giant\'s bonus; such blows are met', ({ seed }) => {
      expect(bonusOf(of(seed)), 'blows judged').toBeGreaterThan(0);
    });

    /** The loops whose first told attack is the added one: both inherited slots passed. */
    const passedOf = (r: Ride): { i: number; loop: Loop; first: Attack }[] =>
      loopsOf(r).flatMap((loop, i) => {
        const first = loop.attacks[0];
        return first === undefined || first.name !== g.added.name ? [] : [{ i, loop, first }];
      });

    it.each(SEEDS)('$name, addendum 005 rules 1 and 3: where a loop\'s first told attack is the added one, both slots passed, and it is told two slots and two rests after the loop began', ({ seed }) => {
      const r = of(seed);
      // The map's row O4334: the walk below asks nothing of a ride that holds no such loop. Where every seed held one (MEASURED Dec 15, 2026 at the row's parent 86ff3619: the
      // knight kept far of the giants but the Heavy, and the Heavy's rider round the wall) a ride without one is red here, seed by seed; of every other ride it is said.
      if (way === 'far' ? g.added.name !== G.bulwark.name : way === 'round' && g.added.name === G.bulwark.name) expect(passedOf(r).length, `${g.kind} ${way} ${seed}: loops whose first told attack is the added one`).toBeGreaterThan(0);
      else if (passedOf(r).length === 0) console.log(`ASKED NOTHING ${g.kind} ${way} ${seed}: no loop's first told attack is the added one, so addendum 005 rules 1 and 3 asked nothing of this ride`);
      for (const { i, loop, first } of passedOf(r)) due(r, first.told, loop.start, loop.start + 2 * (SLOT + REST), `loop ${i + 1}, the ${first.name}`);
    });

    // Of the knight who comes back such a loop is counted, not asked: he stands near the giant when a loop begins
    // (he came back for the place and the opening before it), so its first slot is seldom passed.
    if (way !== 'back') {
      it('the rides hold such a loop', () => {
        const passed = SEEDS.reduce((n, { seed }) => n + passedOf(of(seed)).length, 0);
        expect(passed, 'loops whose two slots passed, over the seeds').toBeGreaterThan(0);
      });
    }

    it.each(SEEDS)('$name, l.614 "opening" and LR67: the fight says open once a loop for the opening\'s time, after the last move told in it', ({ seed }) => {
      const r = of(seed);
      for (const [i, loop] of loopsOf(r).entries()) {
        const last = loop.attacks[loop.attacks.length - 1];
        if (last === undefined) {
          due(r, loop.open.to, loop.open.from, loop.open.from + OPENING, `loop ${i + 1}, nothing told: open to`);
          continue;
        }
        const what = `loop ${i + 1}, after the ${last.name} told at tick ${last.told}`;
        const rec = ticksOf(card(last).recoveryS);
        expect(loop.open.from, `${what}: open from`).toBeGreaterThanOrEqual(last.rest);
        if (last.name === g.added.name) {
          if (card(last).openRecovery) expect(loop.open.from, `${what}: open from`).toBe(last.rest);
          else due(r, loop.open.from, last.rest, last.rest + rec, `${what}: open from`);
          due(r, loop.open.to, last.rest, last.rest + rec + OPENING, `${what}: open to`);
        } else due(r, loop.open.to, loop.open.from, loop.open.from + OPENING, `${what}: open to`);
      }
    });
  },
);
