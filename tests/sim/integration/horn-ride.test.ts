// THE RALLYING HORN ON THE REAL LOOP (the keeper's row O1940, the next open clause by my own choice, rule
// 24 (6): the Phial's and the Keg's touch are ridden in this folder; the Horn's is not: what it pulls, what
// it leaves, and what an arrival is).
// THE PLAN: game-plan/BALANCE-build.md l.123: "Rallying Horn | Pull every visible floor XP gem to the
// rider, including merged gems. Pick them up as ordinary XP on arrival. No gold, chest, food or
// outside-screen gems.", and its field limit: "`horn_field_cap` = 2 reserved+loose". l.118: "Drops stay
// until taken ... Use one camera-viewport snapshot on contact for a screen effect". l.42: "Horn chooses
// visible gems separately, other items use pickup touch." l.134 (the merge): at `gem_merge_over` gems on
// the ground a new gem's XP joins the nearest one, "No XP is lost".
// THE RIDE: a level of the first land in whose every fight the table names a stronger form (a level with
// fights, so that a touch may fall inside a ring too), the bed's second seed, a view of 1 by name, the
// knight kept alive, to a half of the level's length. THE RIDER is the bed's fighter with one thing more,
// his own and no rule: while a Horn lies loose on the field and he would steer or say nothing, he steers
// at the nearest one. A Horn is rare (l.130: 8% of standard props, a third of the marked regulars), so a
// ride meets one by luck: the ride is asked every clause and NO count of what it met.
// THE STAGE: a second ride, that level on the bed's first seed, to the level's whole length, on which THE
// TEST'S HAND, by the contract's own door for it (`field.place`), just before the field's `collect` of a
// step, puts a Horn on the ground at the knight's feet, so that the touch and the pull are the field's
// own. The hand lays one when no Horn lies loose and a while has run since its last (the length of
// `food_carrier_fallback_s`: the stage's own choice of a while the data names, no rule of the Horn). With
// a Horn it has put down, and no ring locked (the field clears the band of a locked ring, and the hand
// lays nothing there), it lays by the same door, at places it reads from `state.view` and the knight's
// place: a gem on the screen out of his reach, a gem off the screen, a coin on the screen out of his
// reach, and a food on the screen out of his touch. ONCE, with its first Horn, it lays gems on the screen
// until the ground holds `gem_merge_over` of them, and one more: the gem that grew by it is a MERGED gem.
// So the stage meets by its build what the plan's line names. No guard and no hash are asked of the
// stage: the hand writes the state.
// THE WATCH: the field's `collect` is called through a watch that writes nothing: before the call it
// reads the gems, the coins, the pickups and the chests on the ground, the knight's place and his reach
// (`state.build.derived.pickupRadius`), the bodies' health; after it the loop's events of the call, the
// calls of `cards.gainXp` made within it, and the same again. A TOUCH is a call that sent a
// `pickupCollected` of the Horn's kind. A gem is ON THE SCREEN where its place lies in `state.view` (a gem
// has no size in the data). A thing MOVED in a call where its place after is not its place before, or it
// is gone.
// THE WORD `flies` (set right Dec 12, 2026, on the landing builder's finding in his mail of 4:32 AM MT; the
// contract's GroundThing, src/sim/contract/modules.ts; game-plan/BALANCE.md l.369, a middle boss is "paid as
// one shower of gems that all fly to him"): a gem laid by `field.place` with the word is pulled "from the
// tick it is laid, wherever it lies, in view or out of it". So the watch reads that door too, and writes
// nothing: a gem that is new after a call with the word, or that grew by it (the field's pick: the gem joined
// flies), is a gem OF THE WORD. It is no gem of the Horn and no stray: it moves in the first live call of
// `collect` after it is laid and in every one from then until it is gone, and its arrival is asked as any
// gem's. A ride meets a middle boss's fall by luck: no count of them is asked.
// One clause a test: see the tests' own names.
// NOT HELD HERE: the speed of the flight (tests/sim/field); what the cards make of the XP (their
// multiplier, a level gained); the way and the speed of a gem of the word `flies`, and that it waits with the
// knight down (tests/sim/field/gem-flies.test.ts, gem-flies-held.test.ts); a Horn in the band of a locked ring; two Horns in one touch; a chest on the
// screen at a touch is met by luck and no count of it is asked; the drop chances and the carriers' mark
// (tests/sim/field/tactical.test.ts); the touch radius; a Horn the cap turns away; a coin or a food the
// knight is already pulling or touching; other levels and lands; anything painted or heard.
// No number of the game is typed: the caps, the while, the XP and the gold of the things laid are the
// data's, the level the table's, the seeds the bed's, every count is of what the rides met.
import { describe, expect, it } from 'vitest';
import { hypot } from '../../../src/core/math';
import { LINE, PICKUP, tacticalCount } from '../../../src/sim/field/index';
import { STEER_GRID, ZOOM_NONE, buildModules, levelId, ticksOf } from '../../../src/sim/index';
import type { Ctx, GroundThing, InputBody, LevelId, Modules, RunStart, SimEvent, State } from '../../../src/sim/index';
import { BED_SEEDS, FightRider, bedRun, data, start } from './bed';
import type { BedRider, BedRun } from './bed';
import { rideLimit } from './limits';

rideLimit();

/** Counts of the test, no number of the game. */
const NONE = 0;
const ONCE = 1;
const TWO = ONCE + ONCE;
const FOUR = TWO + TWO;
/** How many of a clause's finds are printed. */
const SAID = FOUR + TWO;
/** The room of a sum of floats in "straight at the knight": the test's own, no number of the game. */
const TINY = 1e-9;

const CAP = data.number('horn_field_cap');
const MERGE = data.number('gem_merge_over');
/** The stage's while between two Horns of its hand: a length the data names, the stage's own choice. */
const WHILE = ticksOf(data.number('food_carrier_fallback_s'));
/** What the hand lays: a gem of the least body's XP, one coin, a food of the plan's heal. */
const GEM_XP = data.number('xp_fodder');
const COIN_GOLD = data.number('coin');
const FOOD = data.number('food_heal');

/** The first land's rows in whose every fight the table names a stronger form; the first of them is ridden. */
const LAND = data.tables.levels[NONE]!;
const LEVELS: readonly LevelId[] = LAND.levels
  .filter((row) => row.fights.length > NONE && row.fights.every((f) => f.strongerForm === true))
  .map((row) => levelId({ land: LAND.number, level: row.level }))
  .slice(NONE, ONCE);

interface At { x: number; y: number }
const looseHorns = (state: State): { id: number; x: number; y: number }[] => state.field.pickups.filter((p) => p.kind === PICKUP.horn).map((p) => ({ id: p.id, x: p.pos.x, y: p.pos.y }));
/** l.118, "one camera-viewport snapshot": a place in `state.view`. */
const onScreen = (state: State, p: At): boolean => Math.abs(p.x - state.view.x) <= state.view.w / TWO && Math.abs(p.y - state.view.y) <= state.view.h / TWO;
/** Whether a place lies in the knight's reach, as the field asks it: the squares compared. */
const inReach = (p: At, him: At, reach: number): boolean => (p.x - him.x) * (p.x - him.x) + (p.y - him.y) * (p.y - him.y) <= reach * reach;
const ringLocked = (state: State): boolean => state.boss?.ring?.locked === true;

/**
 * The rider of this file: the bed's fighter, who steers at the nearest loose Horn while one lies on the
 * field and he would steer or say nothing. With no Horn on the field his inputs are the fighter's own. A
 * rider's reading and no rule: he writes nothing.
 */
class HornSeeker implements BedRider {
  private readonly fighter = new FightRider();
  /** The askings he steered at a Horn on. */
  sought = NONE;

  inputs(state: State): InputBody[] {
    const said = this.fighter.inputs(state);
    const steers = said.length === NONE || (said.length === ONCE && said[NONE]!.type === 'steer');
    if (state.run.overlay !== null || !steers) return said;
    const him = state.rider.pos;
    let near: At | null = null;
    let least = Number.POSITIVE_INFINITY;
    for (const p of looseHorns(state)) {
      const far = hypot(p.x - him.x, p.y - him.y);
      if (far < least) {
        least = far;
        near = p;
      }
    }
    if (near === null || least === NONE) return said;
    this.sought += ONCE;
    // `+ NONE` so that no minus zero goes into an input, as the bed's steers.
    return [{ type: 'steer', x: Math.round(((near.x - him.x) / least) * STEER_GRID) + NONE, y: Math.round(((near.y - him.y) / least) * STEER_GRID) + NONE }];
  }
}

/** What the watch saw of one ride. */
interface Seen {
  /** The steps a touch was on; touches that told more than one Horn; the most Horns the field held, reserved and loose. */
  touches: number[]; twice: number; most: number;
  /** Horns that were not on the field before a call of `collect` and lie loose after it (a drop of that call: a carrier the call killed, a prop the knight's touch broke), and the steps of the touches whose call left one. */
  born: number; bornAt: number[];
  /** At the touches: gems on the screen not yet in flight (and of them those out of the knight's reach); gems off the screen not in flight; of those, the ones out of his reach in the call after, which did not move. */
  onMet: number; onFar: number; offMet: number; offLeft: number;
  /** Gems the Horn set flying that moved in the call after, and those that arrived. */
  pulled: number; arrived: number;
  /** Merged gems (the hand's word) on the screen at a touch, and those that arrived. */
  mergedMet: number; mergedArrived: number;
  /** At the touches, on the screen: coins out of his reach in the call after; foods out of his touch; chests not opened. */
  coinMet: number; foodMet: number; chestMet: number;
  /** The ids of the gems that grew by a merge: written by the stage's hand, read by the watch. */
  merged: Set<number>;
  /** Gems laid with the contract's word `flies` (new by such a call of `place`, or grown by it). */
  worded: number;
  /** The clauses' finds, each a line. */
  pull: string[]; way: string[]; xp: string[]; stray: string[]; word: string[]; gold: string[]; stays: string[]; harm: string[]; taken: string[]; lies: string[]; cap: string[];
}

/** The real modules with the watch on the field's `collect` and `place` and on the cards' `gainXp`. It calls the real ones with what it was given and writes nothing of the state. */
function watched(): { modules: Modules; seen: Seen; still: () => number } {
  const real = buildModules();
  const seen: Seen = {
    touches: [], twice: NONE, most: NONE, born: NONE, bornAt: [], onMet: NONE, onFar: NONE, offMet: NONE, offLeft: NONE, pulled: NONE, arrived: NONE,
    mergedMet: NONE, mergedArrived: NONE, coinMet: NONE, foodMet: NONE, chestMet: NONE, merged: new Set(), worded: NONE,
    pull: [], way: [], xp: [], stray: [], word: [], gold: [], stays: [], harm: [], taken: [], lies: [], cap: [],
  };
  /** The gems in flight: the step each began on, and whether the Horn set it flying. */
  const flight = new Map<number, { since: number; horn: boolean }>();
  /** The gems a touch found on the screen, not yet in flight: the step of the touch. They fly from the call after. */
  let horned = new Map<number, number>();
  /** The gems of the word `flies` that lie on the ground yet: the step each was laid on. Kept over a step that is not live: the field keeps them too. */
  const worded = new Map<number, number>();
  /** The gems a touch found off the screen, the coins, and the things that lie (foods, chests) it found on it: for the call after. */
  let offGems = new Set<number>();
  let coins = new Set<number>();
  /** The coins in flight to the knight by his own reach. */
  const coinFlight = new Set<number>();
  let lying = new Map<string, string>();
  /** The loose Horns after the last call; the calls of `gainXp` within the call that runs. */
  let lay = new Map<number, string>();
  let gains: { amount: number; source: string }[] | null = null;
  const modules: Modules = {
    ...real,
    cards: {
      ...real.cards,
      gainXp(state: State, ctx: Ctx, amount: number, source: string): void {
        gains?.push({ amount, source });
        real.cards.gainXp(state, ctx, amount, source);
      },
    },
    field: {
      ...real.field,
      place(state: State, ctx: Ctx, thing: GroundThing): void {
        if (thing.kind !== 'gem' || thing.flies !== true) {
          real.field.place(state, ctx, thing);
          return;
        }
        // The word `flies`: the gem that is new after the call, or the one that grew by it, is of the word.
        const were = new Map(state.field.gems.map((g) => [g.id, g.xp]));
        real.field.place(state, ctx, thing);
        for (const g of state.field.gems) {
          if (were.get(g.id) === g.xp) continue;
          if (!worded.has(g.id)) seen.worded += ONCE;
          worded.set(g.id, worded.get(g.id) ?? state.clock.tick);
        }
      },
      collect(state: State, ctx: Ctx): void {
        const tick = state.clock.tick;
        // The field does nothing on a step that is not live or with a knight who is down: nothing is asked of it.
        if (state.run.phase !== 'live' || state.rider.hp <= NONE) {
          real.field.collect(state, ctx);
          for (const id of [...worded.keys()]) if (!state.field.gems.some((g) => g.id === id)) worded.delete(id);
          flight.clear();
          coinFlight.clear();
          horned = new Map();
          offGems = new Set();
          coins = new Set();
          lying = new Map();
          lay = new Map(looseHorns(state).map((p) => [p.id, `${p.x},${p.y}`]));
          return;
        }
        // The loop's list of the step's events, read and not written; with none to read no touch is seen.
        const sent = (ctx as Ctx & { events?: readonly SimEvent[] }).events ?? [];
        const from = sent.length;
        const him = { x: state.rider.pos.x, y: state.rider.pos.y };
        const reach = state.build.derived.pickupRadius;
        const locked = ringLocked(state);
        const gemsWere = state.field.gems.map((g) => ({ id: g.id, x: g.pos.x, y: g.pos.y, xp: g.xp, tier: g.tier }));
        const coinsWere = state.field.coins.map((c) => ({ id: c.id, x: c.pos.x, y: c.pos.y }));
        const bodies = state.enemies.filter((e) => !e.gone).map((e) => ({ id: e.id, form: e.form, hp: e.hp }));
        const knight = state.rider.hp;
        const loose = looseHorns(state);
        if (!locked) {
          // A Horn that lay loose after the last call lies where it lay.
          for (const p of loose) {
            const was = lay.get(p.id);
            if (was !== undefined && was !== `${p.x},${p.y}`) seen.lies.push(`the step ${tick}: the Horn ${p.id} lay at ${was} and lies at ${p.x},${p.y}`);
          }
        }
        for (const [id, was] of lay) if (!loose.some((p) => p.id === id)) seen.lies.push(`the step ${tick}: the Horn ${id} that lay at ${was} is gone with no touch`);
        const all = tacticalCount(state, PICKUP.horn);
        seen.most = Math.max(seen.most, all);
        if (all > CAP) seen.cap.push(`the step ${tick}: the field holds ${all} Horns, reserved and loose; the cap is ${CAP}`);

        gains = [];
        real.field.collect(state, ctx);
        const gained = gains.filter((g) => g.source === 'gem');
        gains = null;

        const news = sent.slice(from);
        const told = news.filter((event) => event.type === 'pickupCollected' && event.kind === PICKUP.horn).length;
        const gemTold = news.flatMap((event) => (event.type === 'pickupCollected' && event.kind === 'gem' ? [event] : []));
        const gemsAre = new Map(state.field.gems.map((g) => [g.id, g]));
        const coinsAre = new Map(state.field.coins.map((c) => [c.id, c]));

        // THE GEMS: who moved in this call, and by what leave.
        const taken: { id: number; xp: number; horn: boolean }[] = [];
        for (const b of gemsWere) {
          const a = gemsAre.get(b.id);
          const gone = a === undefined;
          const moved = gone || a.pos.x !== b.x || a.pos.y !== b.y;
          const who = `the step ${tick}, gem ${b.id} at ${b.x},${b.y}`;
          const flew = flight.get(b.id);
          const touchAt = horned.get(b.id);
          if (flew !== undefined) {
            if (!moved) (flew.horn ? seen.pull : seen.stray).push(`${who}: in flight since the step ${flew.since}, it did not move`);
          } else if (touchAt !== undefined) {
            // It lay on the screen at the touch of the call before: it flies from this call.
            if (moved) {
              seen.pulled += ONCE;
              flight.set(b.id, { since: tick, horn: true });
            } else seen.pull.push(`${who}: it lay on the screen at the touch of the step ${touchAt} and did not move in the call after`);
          } else if (worded.has(b.id)) {
            // Laid with the word `flies`, not yet in flight by the watch's book: it flies from this call, wherever it lies.
            if (moved) flight.set(b.id, { since: tick, horn: false });
            else seen.word.push(`${who}: laid with the word \`flies\` on the step ${worded.get(b.id)}, it did not move in a live call after`);
          } else if (moved) {
            // Neither in flight, nor found by a touch, nor of the word: only the knight's own reach may move it.
            if (inReach(b, him, reach)) flight.set(b.id, { since: tick, horn: false });
            else seen.stray.push(`${who}: out of the knight's reach (${hypot(b.x - him.x, b.y - him.y)} L of ${reach}), found by no touch, ${gone ? 'it is gone' : `it moved to ${a.pos.x},${a.pos.y}`}`);
          } else if (offGems.has(b.id) && !inReach(b, him, reach)) seen.offLeft += ONCE;
          const fly = flight.get(b.id);
          if (fly?.horn === true && !gone) {
            // Straight at the knight: nearer by the whole length of its move.
            const was = hypot(b.x - him.x, b.y - him.y);
            const is = hypot(a.pos.x - him.x, a.pos.y - him.y);
            const went = hypot(a.pos.x - b.x, a.pos.y - b.y);
            if (!(is < was) || Math.abs(was - is - went) > TINY * Math.max(ONCE, was)) seen.way.push(`${who}: it moved ${went} L to ${a.pos.x},${a.pos.y}; it was ${was} L from the knight and is ${is}`);
          }
          if (gone) {
            taken.push({ id: b.id, xp: b.xp, horn: fly?.horn === true });
            flight.delete(b.id);
            worded.delete(b.id);
          }
        }
        // An arrival: one event of the gem's kind and one gain of XP by the gem's word, of the gem's XP, in the order of the ground.
        if (taken.length !== gemTold.length || taken.length !== gained.length) seen.xp.push(`the step ${tick}: ${taken.length} gems left the ground in the call; ${gemTold.length} were told collected and ${gained.length} gains of XP were by a gem`);
        else {
          taken.forEach((b, i) => {
            const event = gemTold[i]!;
            if (event.amount !== b.xp || gained[i]!.amount !== b.xp) seen.xp.push(`the step ${tick}, gem ${b.id} of ${b.xp} XP: told collected with ${event.amount}, and the gain of XP was ${gained[i]!.amount}`);
            else if (event.pos.x !== him.x || event.pos.y !== him.y) seen.xp.push(`the step ${tick}, gem ${b.id}: told collected at ${event.pos.x},${event.pos.y}; the knight stands at ${him.x},${him.y}`);
            else if (b.horn) {
              seen.arrived += ONCE;
              if (seen.merged.has(b.id)) seen.mergedArrived += ONCE;
            }
          });
        }
        horned = new Map();
        offGems = new Set();

        // THE COINS the last touch found on the screen: out of his reach, none moves in the call after.
        for (const b of coinsWere) {
          const a = coinsAre.get(b.id);
          const moved = a === undefined || a.pos.x !== b.x || a.pos.y !== b.y;
          const found = coins.has(b.id) && !inReach(b, him, reach);
          if (a === undefined) coinFlight.delete(b.id);
          else if (moved) coinFlight.add(b.id);
          if (!found) continue;
          seen.coinMet += ONCE;
          if (moved) seen.gold.push(`the step ${tick}, coin ${b.id} at ${b.x},${b.y}, on the screen at the touch of the step before and out of the knight's reach: ${a === undefined ? 'it is gone' : `it moved to ${a.pos.x},${a.pos.y}`}`);
        }
        coins = new Set();
        // THE FOODS AND THE CHESTS the last touch found on the screen: each lies where it lay, or was taken by his touch.
        if (!locked) {
          for (const p of state.field.pickups) {
            const was = lying.get(`pickup ${p.id}`);
            if (was !== undefined && was !== `${p.pos.x},${p.pos.y}`) seen.stays.push(`the step ${tick}: the ${p.kind} ${p.id} lay at ${was} at the touch of the step before and lies at ${p.pos.x},${p.pos.y}`);
          }
          for (const c of state.field.chests) {
            const was = lying.get(`chest ${c.id}`);
            if (was !== undefined && was !== `${c.pos.x},${c.pos.y}`) seen.stays.push(`the step ${tick}: the chest ${c.id} lay at ${was} at the touch of the step before and lies at ${c.pos.x},${c.pos.y}`);
          }
        }
        lying = new Map();

        const after = looseHorns(state);
        lay = new Map(after.map((p) => [p.id, `${p.x},${p.y}`]));
        // THE COUNT IS BY NAME (set right Dec 10, 2026, on the boss builder's finding of 5:21 PM MT): a Horn the call
        // itself dropped is new after it and is no Horn not taken; the taken are those that lay before and are gone.
        const went = loose.filter((p) => !after.some((q) => q.id === p.id));
        const born = after.filter((q) => !loose.some((p) => p.id === q.id));
        seen.born += born.length;
        if (told === NONE) {
          if (went.length > NONE) seen.taken.push(`the step ${tick}: the Horns ${went.map((p) => p.id).join(', ')} lay loose before the call and are gone after it, and no touch was told`);
          return;
        }

        // A TOUCH. The snapshot is the ground as the call leaves it: the field takes a pickup after the gems and the coins have flown.
        seen.touches.push(tick);
        if (told > ONCE) seen.twice += ONCE;
        if (born.length > NONE) seen.bornAt.push(tick);
        if (went.length !== told) seen.taken.push(`the step ${tick}: the touch told ${told} of the Horn; of the ${loose.length} that lay loose before it ${went.length} are gone after it (new in the call: ${born.length})`);
        for (const g of state.field.gems) {
          if (flight.has(g.id)) continue;
          if (onScreen(state, g.pos)) {
            horned.set(g.id, tick);
            seen.onMet += ONCE;
            if (!inReach(g.pos, him, reach)) seen.onFar += ONCE;
            if (seen.merged.has(g.id)) seen.mergedMet += ONCE;
          } else {
            offGems.add(g.id);
            seen.offMet += ONCE;
          }
        }
        for (const c of state.field.coins) if (onScreen(state, c.pos) && !coinFlight.has(c.id)) coins.add(c.id);
        for (const p of state.field.pickups) {
          if (!onScreen(state, p.pos)) continue;
          lying.set(`pickup ${p.id}`, `${p.pos.x},${p.pos.y}`);
          if (p.kind === PICKUP.food) seen.foodMet += ONCE;
        }
        for (const c of state.field.chests) {
          if (c.opened || !onScreen(state, c.pos)) continue;
          lying.set(`chest ${c.id}`, `${c.pos.x},${c.pos.y}`);
          seen.chestMet += ONCE;
        }
        // The Horn hurts no one: with no Keg in the call no body loses health or is gone, and the knight loses none.
        if (!news.some((event) => event.type === 'pickupCollected' && event.kind === PICKUP.keg)) {
          for (const b of bodies) {
            const e = state.enemies.find((x) => x.id === b.id);
            if (e === undefined || e.gone) seen.harm.push(`the step ${tick}, body ${b.id}, ${b.form}: gone in the call of the touch`);
            else if (e.hp < b.hp) seen.harm.push(`the step ${tick}, body ${b.id}, ${b.form}: its health was ${b.hp} and is ${e.hp}`);
          }
        }
        if (state.rider.hp < knight) seen.harm.push(`the step ${tick}: the knight's health was ${knight} before the touch and is ${state.rider.hp} after`);
      },
    },
  };
  /** The gems of the Horn that fly yet: asked at a ride's end. */
  const still = (): number => [...flight.values()].filter((f) => f.horn).length;
  return { modules, seen, still };
}

/** What the hand did: the Horns it asked the field to put down, those the field put none down for; the gems it laid on the screen and off it, the coins, the foods; the gems it laid to fill the ground, and the merges it made. */
interface Hand { lays: number; refused: number; near: number; far: number; coins: number; foods: number; fill: number; merges: number }
/**
 * The stage: the watch, and the test's hand that lays by the contract's door (`field.place`) just before
 * the field's `collect`: a Horn at the knight's feet when none lies loose and the stage's while has run
 * since its last; and with a Horn put down, no ring locked, a gem and a coin and a food on the screen and
 * a gem off it, at places read from `state.view`: the corners of the view by how far they lie from the
 * knight, each drawn a quarter of its way in to the view's middle, and for the gem off the screen the
 * farthest corner pushed half as far again out. Once, with its first such Horn, it fills the ground with
 * gems at the farthest of those places to `gem_merge_over`, and lays one more: the gem that grew is merged.
 */
function staged(): { modules: Modules; seen: Seen; hand: Hand; still: () => number } {
  const watch = watched();
  const base = watch.modules;
  const hand: Hand = { lays: NONE, refused: NONE, near: NONE, far: NONE, coins: NONE, foods: NONE, fill: NONE, merges: NONE };
  /** The step the hand may lay on next. */
  let next = NONE;
  const modules: Modules = {
    ...base,
    field: {
      ...base.field,
      collect(state: State, ctx: Ctx): void {
        const tick = state.clock.tick;
        if (state.run.phase === 'live' && state.rider.hp > NONE && tick >= next && looseHorns(state).length === NONE) {
          const him = state.rider.pos;
          hand.lays += ONCE;
          base.field.place(state, ctx, { kind: 'pickup', pos: { x: him.x, y: him.y }, pickup: PICKUP.horn, amount: NONE });
          if (looseHorns(state).length === NONE) hand.refused += ONCE;
          else {
            next = tick + WHILE;
            if (!ringLocked(state)) {
              const v = state.view;
              const corners = [-ONCE, ONCE].flatMap((sx) => [-ONCE, ONCE].map((sy) => ({ x: v.x + (sx * v.w) / TWO, y: v.y + (sy * v.h) / TWO })))
                .sort((a, b) => hypot(b.x - him.x, b.y - him.y) - hypot(a.x - him.x, a.y - him.y));
              /** A corner drawn a quarter of its way in to the view's middle. */
              const inward = (c: At): At => ({ x: c.x + (v.x - c.x) / FOUR, y: c.y + (v.y - c.y) / FOUR });
              const first = inward(corners[NONE]!);
              const outward = { x: v.x + ((corners[NONE]!.x - v.x) * (TWO + ONCE)) / TWO, y: v.y + ((corners[NONE]!.y - v.y) * (TWO + ONCE)) / TWO };
              const gems = state.field.gems;
              if (hand.merges === NONE) {
                // Once: the ground filled to the cap of the merge, and one gem more, which joins one that lies there.
                while (gems.length < MERGE) {
                  base.field.place(state, ctx, { kind: 'gem', pos: { x: first.x, y: first.y }, xp: GEM_XP });
                  hand.fill += ONCE;
                }
                const were = new Map(gems.map((g) => [g.id, g.xp]));
                base.field.place(state, ctx, { kind: 'gem', pos: { x: first.x, y: first.y }, xp: GEM_XP });
                for (const g of gems) {
                  const was = were.get(g.id);
                  if (was !== undefined && g.xp > was) {
                    watch.seen.merged.add(g.id);
                    hand.merges += ONCE;
                  }
                }
              } else {
                base.field.place(state, ctx, { kind: 'gem', pos: { x: first.x, y: first.y }, xp: GEM_XP });
                hand.near += ONCE;
              }
              base.field.place(state, ctx, { kind: 'gem', pos: outward, xp: GEM_XP });
              hand.far += ONCE;
              base.field.place(state, ctx, { kind: 'coin', pos: inward(corners[ONCE]!), gold: COIN_GOLD, line: LINE.coin });
              hand.coins += ONCE;
              base.field.place(state, ctx, { kind: 'pickup', pos: inward(corners[TWO]!), pickup: PICKUP.food, amount: FOOD });
              hand.foods += ONCE;
            }
          }
        }
        base.field.collect(state, ctx);
      },
    },
  };
  return { modules, seen: watch.seen, hand, still: watch.still };
}

/** The bed's start with a level in its place, no save's first run, a view of 1 by name, the knight kept alive. */
function startOn(level: LevelId): RunStart {
  return { ...start, level, firstRun: false, keptAlive: true, fieldZoomStart: ZOOM_NONE };
}
/** The steps of the ride: a half of the level's length; of the stage: the whole of it. Bounds, not figures of the rule. */
function watchOf(level: LevelId): number {
  return Math.floor(ticksOf(data.level(level).lengthS) / TWO);
}
function stageOf(level: LevelId): number {
  return ticksOf(data.level(level).lengthS);
}

const LEVEL = LEVELS[NONE]!;
/** The ride: the level on the bed's second seed, the seeker, behind the watch. */
const RIDE = (() => {
  const seed = BED_SEEDS[ONCE]!;
  const watch = watched();
  const rider = new HornSeeker();
  const run = bedRun(`a Horn on ${LEVEL}, the seeker, seed ${seed}`, seed, rider, { start: startOn(LEVEL), capSteps: watchOf(LEVEL), modules: watch.modules });
  return { seed, seen: watch.seen, run, sought: rider.sought, still: watch.still() };
})();
/** The ride again on the plain modules, ridden once. */
let plain: BedRun | null = null;
function plainOf(): BedRun {
  plain ??= bedRun(`the same ride on the plain modules, ${LEVEL}, seed ${RIDE.seed}`, RIDE.seed, new HornSeeker(), { start: startOn(LEVEL), capSteps: watchOf(LEVEL) });
  return plain;
}
/** The stage: the level on the bed's first seed, the seeker, its whole length, the test's hand laying. */
const STAGE = (() => {
  const seed = BED_SEEDS[NONE]!;
  const stage = staged();
  const rider = new HornSeeker();
  const run = bedRun(`a Horn laid by the test's hand on ${LEVEL}, the seeker, seed ${seed}`, seed, rider, { start: startOn(LEVEL), capSteps: stageOf(LEVEL), modules: stage.modules });
  return { seed, seen: stage.seen, hand: stage.hand, run, sought: rider.sought, still: stage.still() };
})();
/** A ride's line of what it met. */
function lineOf(name: string, steps: number, sought: number, s: Seen, still: number): string {
  return `${name}: ${steps} steps, ${sought} askings steered at a Horn; touches ${s.touches.length} (of more than one Horn ${s.twice}; Horns new in a call ${s.born}, at a touch on the steps ${s.bornAt.slice(NONE, SAID).join(', ') || 'none'}), the first on the steps ${s.touches.slice(NONE, SAID).join(', ') || 'none'}; gems on the screen at a touch, not in flight ${s.onMet} (out of the knight's reach ${s.onFar}), that moved in the call after ${s.pulled}, that arrived ${s.arrived}, that fly yet ${still}; merged gems on the screen at a touch ${s.mergedMet}, arrived ${s.mergedArrived}; gems off the screen at a touch ${s.offMet}, out of his reach in the call after and left ${s.offLeft}; coins on the screen at a touch and out of his reach after ${s.coinMet}; foods on the screen at a touch ${s.foodMet}; chests ${s.chestMet}; the most Horns on the field, reserved and loose ${s.most}; gems laid with the word \`flies\` ${s.worded}`;
}
/** The finds of a clause, of the ride and of the stage. */
const finds = (of: (seen: Seen) => string[]): string => [
  ...of(RIDE.seen).slice(NONE, SAID).map((line) => `${LEVEL}, seed ${RIDE.seed}: ${line}`),
  ...of(STAGE.seen).slice(NONE, SAID).map((line) => `the stage: ${line}`),
].join('\n');

describe('the Rallying Horn on the real loop: its touch pulls every gem on the screen to the knight and nothing else', () => {
  it('the table of the first land names a level in whose every fight a stronger form comes, and the data has the Horn\'s cap, the cap of the merge and what the hand lays, each above nothing', () => {
    expect(LEVELS.length).toBeGreaterThan(NONE);
    for (const n of [CAP, MERGE, WHILE, GEM_XP, COIN_GOLD, FOOD]) expect(n).toBeGreaterThan(NONE);
  });

  it('the ride ran its steps, and the bed\'s guards find no fault', () => {
    console.log(lineOf(`${LEVEL}, seed ${RIDE.seed}`, RIDE.run.steps, RIDE.sought, RIDE.seen, RIDE.still));
    expect(RIDE.run.steps).toBe(watchOf(LEVEL));
    expect(RIDE.run.faults.slice(NONE, SAID).join('\n')).toBe('');
    expect(RIDE.run.faultCount).toBe(NONE);
  });

  it('the stage is whole: it ran, the hand laid, every Horn it laid was touched, and it made one merged gem', () => {
    const h = STAGE.hand;
    console.log(lineOf(`the stage on ${LEVEL}, seed ${STAGE.seed}: the hand asked for a Horn ${h.lays} times, the field put none down for ${h.refused}; it laid ${h.fill} gems to fill the ground and made ${h.merges} merged, ${h.near} gems more on the screen, ${h.far} off it, ${h.coins} coins, ${h.foods} foods`, STAGE.run.steps, STAGE.sought, STAGE.seen, STAGE.still));
    expect(STAGE.run.steps).toBeGreaterThan(NONE);
    expect(h.lays).toBeGreaterThan(h.refused);
    expect(STAGE.seen.touches.length).toBeGreaterThanOrEqual(h.lays - h.refused);
    expect(h.merges).toBe(ONCE);
  });

  it('the stage met, by its build, what the plan\'s line names: at a touch gems on the screen out of the knight\'s reach, a merged gem, gems off the screen, a coin and a food on the screen', () => {
    const s = STAGE.seen;
    expect(s.onFar).toBeGreaterThan(NONE);
    expect(s.mergedMet).toBeGreaterThan(NONE);
    expect(s.offLeft).toBeGreaterThan(NONE);
    expect(s.coinMet).toBeGreaterThan(NONE);
    expect(s.foodMet).toBeGreaterThan(NONE);
  });

  it('l.123, "Pull every visible floor XP gem to the rider": every gem that lay on the screen at a touch, not yet in flight, moves in the call after, and in every call from then until it is gone', () => {
    expect(finds((s) => s.pull)).toBe('');
    expect(STAGE.seen.pulled).toBeGreaterThan(NONE);
  });

  it('l.123, "to the rider": each move of a gem the Horn set flying is straight at the knight, nearer to him by its whole length', () => {
    expect(finds((s) => s.way)).toBe('');
  });

  it('l.123, "Pick them up as ordinary XP on arrival": a gem that leaves the ground in a call is told collected once, at the knight\'s place, with its XP, and the cards are given that XP once by the gem\'s own word; gems of the Horn arrived on the stage', () => {
    expect(finds((s) => s.xp)).toBe('');
    expect(STAGE.seen.arrived).toBeGreaterThan(NONE);
  });

  it('l.123, "including merged gems"; l.134, "No XP is lost": the merged gem of the stage is pulled as the others and arrives with the whole of its XP', () => {
    expect(STAGE.seen.mergedArrived).toBe(STAGE.seen.mergedMet);
    expect(STAGE.seen.mergedArrived).toBeGreaterThan(NONE);
  });

  it('l.123, "No ... outside-screen gems"; l.118, "one camera-viewport snapshot on contact": a gem moves only if it lay in the knight\'s reach or on the screen at a touch, or was laid with the contract\'s word `flies`: none off the screen at a touch, and none laid after it without the word', () => {
    expect(finds((s) => s.stray)).toBe('');
  });

  it('the contract\'s word `flies` (GroundThing; BALANCE.md l.369, \"gems that all fly to him\"): a gem laid with it, wherever it lies, moves in the first live call after it is laid; no count of them is asked', () => {
    expect(finds((s) => s.word)).toBe('');
  });

  it('l.123, "No gold": a coin on the screen at a touch, not in flight and out of the knight\'s reach, does not move in the call after', () => {
    expect(finds((s) => s.gold)).toBe('');
  });

  it('l.123, "No ... chest, food": a pickup or a chest not opened that lay on the screen at a touch lies where it lay in the call after, no ring locked', () => {
    expect(finds((s) => s.stays)).toBe('');
  });

  it('the Horn hurts no one: in the call of a touch, with no Keg in it, no body loses health or is gone, and the knight loses none', () => {
    expect(finds((s) => s.harm)).toBe('');
  });

  it('l.118, "Drops stay until taken": a touch takes from the field the Horns it tells, as many of those that lay there before it, no Horn leaves it with no touch, and one that lies loose lies where it lay, no ring locked', () => {
    expect(finds((s) => s.taken)).toBe('');
    expect(finds((s) => s.lies)).toBe('');
  });

  it('l.123, "`horn_field_cap` = 2 reserved+loose": on no step does the field hold more Horns, reserved and loose, than the cap', () => {
    expect(finds((s) => s.cap)).toBe('');
  });

  it('the watch moved nothing: the ride on the plain modules ends as the watched one', () => {
    expect(plainOf().hash).toBe(RIDE.run.hash);
    expect(plainOf().steps).toBe(RIDE.run.steps);
  });
});
