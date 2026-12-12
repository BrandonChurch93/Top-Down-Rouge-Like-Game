// A second card that waits on the first: "after the first card" is ONCE THE FIRST HAS BEEN MADE IN THIS FIGHT.
//
// THE FAULT (found by the team of Land 8 on hand set rides of LA8.6 to LA8.10, Dec 9, 2026, 6:50 PM MT): THE
// JUDICATOR OF THE GATE HAD NO CARD FOR A KNIGHT WHO KEEPS AT HIS FEET. One Cardinal Bastion March and one
// Judgement Halberd-Cross, then no beat to the ride's end. The Cross was built as "the March is on its
// cooldown"; the March asks the rider no nearer than its least range (game-plan/ENEMIES-elites.md l.507, "Rider
// within 1.20 to 3.40 L"), so with the knight at his feet it never began again, its cooldown never ran again,
// and the Cross never came again.
//
// THE LEAD'S RULING (Dec 9, 2026, 7:35 PM MT) of l.518 ("Rider within 2.60 L after Cardinal Bastion March or
// while March is on cooldown") and of l.450, "which has the same words": "after the first card means once that
// card has been made in this fight; from then the second card comes whenever its own When holds and its own
// Cooldown is over; where both cards hold, the first goes first, as the plan lists them. Why: the plan gives
// the Cross a Cooldown of its own (4.40 s) longer than the March's (4.20 s), which the built reading can never
// reach". And his order: "the same read for every card built with that word". Seven cards were built with it:
// the six of FOLLOWERS below, whose When names the rider, bear the read; the seventh, the Alpha Dire Wolf's Pack
// Snarl (l.119), whose When names no rider, stays as built (the PICK at its When in cards.ts, said to the lead).
//
// HIS SECOND RULING (Dec 9, 2026, 7:58 PM MT), on the measure this file made (a knight who comes in between two
// axes and keeps at his feet before any March: no card at all in 7 approaches of 8): "the Judicator's arrival
// is a march by the plan's own words (game-plan/ENEMIES-elites.md l.502: Marches straight onto an unblocked
// terrace inlay line), so it counts as the March once made for the When of the Cross (l.518). From the end of
// his arrival the Cross comes whenever its own When holds and its own Cooldown is over; where the March's When
// holds too, the March goes first. No number is invented; the March's own Cooldown is not begun by the
// arrival." Of the six other cards: "the same measure ...: one line each to me, no cure before my word".
// On this bed the body may begin a card from the first tick (its host says so: `may`): the arrival is over.
//
// HIS THIRD RULING (Dec 9, 2026, 8:59 PM MT), on the measure this file made of the others (a knight at the feet
// before the first card was made: no card at all), "for the four second cards whose When names the rider
// (X-Cleave Finish l.383, Chain-Snare Orbit l.450, Belly Belch l.185, Horn-Toss Fissure l.251 of
// game-plan/ENEMIES-elites.md): from the end of the arrival, where the first card has never been made in this
// fight and the first card's own When does not hold, the second card comes when the rest of its own When holds
// and its Cooldown is over; where the first card's When holds, the first goes first. No number invented." And:
// "Frost Giant Jarl: nothing (no such knight). Alpha Dire Wolf: a knight inside the Lunge's least range (1.10 L,
// l.108) meets no card; no cure now; a row to the keeper with your measure ... for a play review."
//
// Every place and time below is made of the cards' own numbers, read by their keys; the rides are hand set on
// the bed of one elite (./bed.ts), the rider put where the test says tick by tick.
import { describe, expect, it } from 'vitest';
import { eliteCards, eliteHas, eliteNumber } from '../../../../src/sim/enemies/elites/index';
import type { Card, Lock, Look } from '../../../../src/sim/enemies/elites/index';
import { wholeOf } from '../../../../src/sim/contract/index';
import type { Enemy, Hazard, Vec } from '../../../../src/sim/contract/index';
import { half, makeEliteBed, PLAYS, polar } from './bed';
import type { EliteBed } from './bed';

/**
 * The time limit of one test of this file, in the machine's milliseconds: a limit of the test's own and no
 * number of the game (the lead's rule of Dec 4, 2026: none stands on vitest's own). PICK (no line of the plan;
 * the bed is no real loop and reads no pack): the least the rule names for a reader.
 */
const LIMIT_MS = 60_000;
/**
 * How long a ride of this file is: the cooldowns of the elite's two cards together, this many times over. A
 * length of the test's own and no number of the game: long enough that a second card which comes "whenever its
 * own Cooldown is over" comes more than twice.
 */
const ROUNDS = 4;
/** No card: the hand's word for a body between cards, and for a tick on which no recovery ended (./play.ts). */
const NONE = -1;

/** The seventh card built with the word, the one left as built: its When names no rider (l.119). */
const SNARL = { elite: 'Alpha Dire Wolf', first: 'Triple Briar Lunge, Alpha Dire Wolf', second: 'Pack Snarl, Alpha Dire Wolf', line: 119 };
/** The six cards built with the word whose When names the rider, each after the first card of its elite, by their headings and plan lines. */
const FOLLOWERS: readonly { elite: string; first: string; second: string; line: number }[] = [
  { elite: 'Bile-Belly Troll', first: 'Acid Stampede, Bile-Belly Troll', second: 'Belly Belch, Bile-Belly Troll', line: 185 },
  { elite: 'Obsidian Scarab-Guard', first: 'Obsidian Lance-Charge, Obsidian Scarab-Guard', second: 'Horn-Toss Fissure, Obsidian Scarab-Guard', line: 251 },
  { elite: 'Frost Giant Jarl', first: 'Glacial Cleave, Frost Giant Jarl', second: 'Frost-Wake Drag, Frost Giant Jarl', line: 317 },
  { elite: 'Dread Champion', first: 'Twin-Blade Rush, Dread Champion', second: 'X-Cleave Finish, Dread Champion', line: 383 },
  { elite: 'Huntsman of the Glade', first: 'Glamour Spear-Vault, Huntsman of the Glade', second: 'Chain-Snare Orbit, Huntsman of the Glade', line: 450 },
  { elite: 'Judicator of the Gate', first: 'Cardinal Bastion March, Judicator of the Gate', second: 'Judgement Halberd-Cross, Judicator of the Gate', line: 518 },
];
const JUDICATOR = FOLLOWERS.find((f) => f.elite === 'Judicator of the Gate')!;
/** The four of the third ruling, by their plan lines: the second card comes in the first's stead where the first was never made and its own When does not hold. */
const FREED_LINES: readonly number[] = [185, 251, 383, 450];
const FREED = FOLLOWERS.filter((f) => FREED_LINES.includes(f.line));
/** How far a card's own When reaches with no word of the first card in it: the Belch's nearer ring (l.185, "closes inside"), else its range. */
const reach = (heading: string): number => eliteNumber(heading, eliteHas(heading, 'near_L') ? 'near_L' : 'range_L');

/** The least range a card names ("Rider within 1.20 to 3.40 L": `rangeFrom_L`), or none: it reaches his feet. */
const least = (heading: string): number => (eliteHas(heading, 'rangeFrom_L') ? eliteNumber(heading, 'rangeFrom_L') : 0);
const at = (bed: EliteBed, heading: string): number => {
  const i = bed.cards.findIndex((c) => c.heading === heading);
  expect(i, `the hand holds ${heading}`).toBeGreaterThanOrEqual(0);
  return i;
};
const long = (bed: EliteBed): number => ROUNDS * bed.cards.reduce((sum, c) => sum + c.cooldown, 0);

/** One card of a ride: which, the tick it began, the tick it was over (NONE: the ride ended in it), and whether the first card was on its cooldown as it began. */
interface Cast { card: number; began: number; ended: number; firstCooled: boolean }

/** A ride's watch: call `note` after every step. A chained card (the Rush into its Finish) is a cast of its own. */
function watchOf(bed: EliteBed): { casts: Cast[]; note: () => void } {
  const casts: Cast[] = [];
  let was = NONE;
  const note = (): void => {
    const bag = bed.bag();
    const tick = bed.state.clock.tick;
    if (bag.card === was) return;
    const open = casts[casts.length - 1];
    if (was !== NONE && open && open.ended === NONE) open.ended = tick;
    if (bag.card !== NONE) casts.push({ card: bag.card, began: tick, ended: NONE, firstCooled: tick < (bag.cds[0] ?? 0) });
    was = bag.card;
  };
  return { casts, note };
}

/**
 * How far along the ground's x a shape reaches: the test's own measure, apart from the hand's. A cone's is
 * taken as its whole circle's (never less than the cone's own): it is asked only of what must lie INSIDE a
 * window; a lane's and a disk's are their own.
 */
function farX(shape: Hazard['shape']): number {
  const s = wholeOf(shape);
  if (s.kind === 'circle') return s.x + s.r;
  if (s.kind === 'capsule') return Math.max(s.x0, s.x1) + s.r;
  if (s.kind === 'box') {
    const len = Math.hypot(s.hx, s.hy);
    return s.x + Math.abs(s.hx) + (len > 0 ? Math.abs(s.hy / len) * s.w : 0);
  }
  return s.x + s.rOuter;
}

/** The rider is put `off` from the body's own feet: where a knight who rides with him is, wherever the body steps. */
const beside = (bed: EliteBed, off: Vec): void => bed.rider(bed.e.pos.x + off.x, bed.e.pos.y + off.y);

/** Step the bed, the rider set by `set` before each tick, while `going` holds; no longer than the ride's length. */
function ride(bed: EliteBed, watch: { note: () => void }, set: () => void, going: () => boolean, what: string): void {
  const most = long(bed);
  let i = 0;
  for (; i < most && going(); i++) {
    set();
    bed.step(1, watch.note);
  }
  expect(going(), `${what}: over inside the ride's length of ${most} ticks`).toBe(false);
}

/**
 * The ride of the fault. The first card is made once, the rider where the card's own test has him (./bed
 * PLAYS); from the tick it is over he keeps at the body's feet: nearer than the first card's least range and no
 * nearer than the second's, on the ground's x. With a body the second card links (the Alpha's Snarl) one walks
 * beside the elite, put there tick by tick as the rider is.
 */
function feetRide(f: (typeof FOLLOWERS)[number], veteran: boolean): { bed: EliteBed; first: number; second: number; kept: Cast[]; from: number; until: number } {
  const bed = makeEliteBed(f.elite, false, veteran);
  const first = at(bed, f.first);
  const second = at(bed, f.second);
  expect(first, 'the first card is the first the plan lists').toBe(0);
  expect(least(f.first), `${f.first} names a least range: the knight may stand nearer`).toBeGreaterThan(least(f.second));
  const watch = watchOf(bed);
  const play = PLAYS.find((p) => p.heading === f.first)!;
  const stood = play.rider((key) => eliteNumber(f.first, key));
  bed.rider(stood.x, stood.y);
  ride(bed, watch, () => undefined, () => watch.casts.length === 0, `${f.first} begins`);
  expect(watch.casts[0]!.card).toBe(first);
  ride(bed, watch, () => undefined, () => bed.bag().card !== NONE, 'the first card and what it chains into end');
  const from = bed.state.clock.tick;
  const feet: Vec = { x: half(least(f.first) + least(f.second)), y: 0 };
  const rally = bed.cards[second]!.rally;
  const ally: Enemy | null = rally ? bed.regular(bed.e.pos.x, bed.e.pos.y + half(rally.reach)) : null;
  const side: Vec = rally ? { x: 0, y: half(rally.reach) } : { x: 0, y: 0 };
  for (let i = 0; i < long(bed); i++) {
    beside(bed, feet);
    if (ally) ally.pos = { x: bed.e.pos.x + side.x, y: bed.e.pos.y + side.y };
    bed.step(1, watch.note);
  }
  return { bed, first, second, kept: watch.casts.filter((c) => c.began > from), from, until: bed.state.clock.tick };
}

describe('a second card "after" the first: once the first has been made in this fight (ENEMIES-elites.md l.450, l.518; the lead\'s ruling of Dec 9, 2026, 7:35 PM MT)', () => {
  for (const veteran of [false, true]) {
    it(`the Judicator${veteran ? ', a veteran' : ''}, one March made and the knight kept at his feet: no March begins there, and the Cross comes again each time its own cooldown is over, to the ride's end`, () => {
      const { bed, first, second, kept, until } = feetRide(JUDICATOR, veteran);
      // At his feet the March's own When does not hold (l.507): none begins.
      expect(kept.filter((c) => c.card === first).map((c) => c.began), 'Marches begun with the knight at his feet').toEqual([]);
      const crosses = kept.filter((c) => c.card === second);
      expect(crosses.length, 'Crosses begun with the knight at his feet').toBeGreaterThan(0);
      const cooldown = bed.cards[second]!.cooldown;
      // "`Cooldown` 4.40 s after Recovery" (l.518): each next Cross begins on the tick the cooldown of the one
      // before it is over, and not a tick later: nothing else holds it.
      const gaps = crosses.slice(1).map((c, i) => c.began - crosses[i]!.ended);
      expect(gaps, 'the ticks from a Cross\'s end to the next Cross').toEqual(gaps.map(() => cooldown));
      // To the ride's end: as many as the ride has room for after the first, each a cast and a cooldown long.
      const one = crosses[0]!.ended - crosses[0]!.began;
      const room = Math.floor((until - crosses[0]!.ended) / (one + cooldown));
      expect(room, 'the ride is long enough for more than one Cross after the first').toBeGreaterThan(1);
      expect(crosses.length - 1, 'Crosses after the first').toBeGreaterThanOrEqual(room);
      // And the built reading could not reach them: more than one began with the March not on its cooldown.
      expect(crosses.filter((c) => !c.firstCooled).length, 'Crosses begun with the March not on its cooldown').toBeGreaterThan(0);
    }, LIMIT_MS);
  }

  it('where both cards hold and both cooldowns are over, the first goes first, as the plan lists them: the Judicator marches', () => {
    const bed = makeEliteBed(JUDICATOR.elite);
    const first = at(bed, JUDICATOR.first);
    const second = at(bed, JUDICATOR.second);
    const n = (key: string): number => eliteNumber(JUDICATOR.first, key);
    const watch = watchOf(bed);
    // On the eastern axis, inside the range of both cards.
    const both: Vec = { x: half(n('rangeFrom_L') + Math.min(n('range_L'), eliteNumber(JUDICATOR.second, 'range_L'))), y: 0 };
    beside(bed, both);
    ride(bed, watch, () => undefined, () => watch.casts.length === 0, 'the first March begins');
    // Out of the range of both from the March's first tick (its lane is locked) until both cooldowns are over.
    const away: Vec = { x: n('range_L') + n('range_L'), y: 0 };
    ride(bed, watch, () => beside(bed, away), () => bed.bag().card !== NONE, 'the first March ends');
    ride(bed, watch, () => beside(bed, away), () => bed.bag().cds.some((cd) => bed.state.clock.tick < cd), 'both cooldowns end');
    expect(watch.casts.length, 'cards begun so far: the one March').toBe(1);
    beside(bed, both);
    bed.step(1, watch.note);
    expect(watch.casts.length).toBe(1 + 1);
    expect(watch.casts[1]!.card, 'the card that begins where both hold').toBe(first);
    void second;
  }, LIMIT_MS);

  /**
   * THE KNIGHT OF THE MEASURE (the lead's order of 7:35 PM: "a knight who comes in off the four axes and keeps
   * at his feet before any March was made"; his ruling of 7:58 PM: that knight "meets a Cross"). The knight
   * comes in at his own speed on the bearing halfway between two of the Cross's arms, from twice the March's
   * range to the place at his feet, and keeps there. On that bearing the March's own When holds on a thin ring
   * only (in its range and still inside `axis_L` of an axis, l.507), thinner than one stride of the knight:
   * whether a tick falls on it hangs on where the approach began. So the approach is begun APPROACHES times,
   * each a part of a stride farther out. Held of each: the first card he meets is a Cross, begun with no March
   * made (the arrival is the March once made, l.502), and the Cross comes again each time its own cooldown is
   * over, to the ride's end. What each ride showed is said in the log.
   */
  const APPROACHES = 8;
  for (const veteran of [false, true]) {
    it(`the Judicator${veteran ? ', a veteran' : ''}, a knight who comes in between two axes and keeps at his feet before any March was made meets a Cross: his arrival is the March once made (l.502)`, () => {
      const wrong: string[] = [];
      const said: string[] = [];
      for (let part = 0; part < APPROACHES; part++) {
        const bed = makeEliteBed(JUDICATOR.elite, false, veteran);
        const first = at(bed, JUDICATOR.first);
        const second = at(bed, JUDICATOR.second);
        const n = (key: string): number => eliteNumber(JUDICATOR.first, key);
        const watch = watchOf(bed);
        const arms = bed.cards[second]!.acts[0]!.marks.length;
        const between = half(360 / arms);
        const stride = bed.data.number('knight_ride_speed_L_s') / bed.data.stepHz;
        const feet = half(n('rangeFrom_L'));
        let d = n('range_L') + n('range_L') + (stride * part) / APPROACHES;
        const ticks = long(bed);
        for (let i = 0; i < ticks; i++) {
          d = Math.max(feet, d - stride);
          beside(bed, polar(d, between));
          bed.step(1, watch.note);
        }
        const marches = watch.casts.filter((c) => c.card === first);
        const crosses = watch.casts.filter((c) => c.card === second);
        said.push(`part ${part} of ${APPROACHES} of a stride: ${marches.length} Marches, ${crosses.length} Crosses, ${watch.casts.length} cards in all in ${ticks} ticks; the first card ${watch.casts[0] ? `${bed.cards[watch.casts[0].card]!.heading.split(',')[0]} on tick ${watch.casts[0].began}` : 'none'}`);
        if (crosses.length === 0) { wrong.push(`part ${part}: no Cross in ${ticks} ticks (${watch.casts.length} cards in all)`); continue; }
        // The Cross's When holds on the way in before the March's can (its range is the nearer, l.518), and on
        // this bearing the March's holds on the thin ring alone: the first card is the Cross.
        if (watch.casts[0]!.card !== second) wrong.push(`part ${part}: the first card is not the Cross`);
        // "Its own Cooldown" (l.518): each next Cross on the tick the cooldown of the one before it is over,
        // but where a March came between (the thin ring: the first goes first).
        const cooldown = bed.cards[second]!.cooldown;
        for (const [i, c] of crosses.slice(1).entries()) {
          const before = crosses[i]!;
          const between2 = marches.some((m) => m.began > before.ended && m.began < c.began);
          if (!between2 && c.began - before.ended !== cooldown) wrong.push(`part ${part}: a Cross ${c.began - before.ended} ticks after the one before it, not its cooldown of ${cooldown}`);
        }
        const one = crosses[0]!.ended - crosses[0]!.began;
        const room = Math.floor((ticks - crosses[0]!.ended) / (one + cooldown)) - marches.length;
        if (crosses.length - 1 < room) wrong.push(`part ${part}: ${crosses.length - 1} Crosses after the first, room for ${room}`);
      }
      console.log(`MEASURE, the Judicator${veteran ? ' (veteran)' : ''}, the knight in between two axes to half the March's least range of him:\n  ${said.join('\n  ')}`);
      expect(wrong).toEqual([]);
    }, LIMIT_MS);
  }

  /**
   * "Where the March's When holds too, the March goes first" (the ruling of 7:58 PM): a knight on an axis in the
   * March's range, no card made before, meets the March first. On each of the four axes, at a place where the
   * Cross's When holds too and at one where the March's holds alone.
   */
  it('the Judicator, a knight on an axis inside the March\'s range, no card made before, meets the March first, on each of the four axes', () => {
    const n = (key: string): number => eliteNumber(JUDICATOR.first, key);
    const cross = eliteNumber(JUDICATOR.second, 'range_L');
    expect(cross, 'the Cross reaches inside the March\'s range').toBeGreaterThan(n('rangeFrom_L'));
    expect(cross, 'and not to its end').toBeLessThan(n('range_L'));
    const places = [half(n('rangeFrom_L') + cross), half(cross + n('range_L'))];
    const firsts: string[] = [];
    let axes = 0;
    for (const d of places) {
      const probe = makeEliteBed(JUDICATOR.elite);
      axes = probe.cards[at(probe, JUDICATOR.second)]!.acts[0]!.marks.length;
      for (let axis = 0; axis < axes; axis++) {
        const bed = makeEliteBed(JUDICATOR.elite);
        const watch = watchOf(bed);
        const where = polar(d, (axis * 360) / axes);
        ride(bed, watch, () => beside(bed, where), () => watch.casts.length === 0, 'a card begins');
        firsts.push(bed.cards[watch.casts[0]!.card]!.heading);
      }
    }
    expect(firsts.length).toBe(places.length * axes);
    expect(firsts).toEqual(firsts.map(() => JUDICATOR.first));
  }, LIMIT_MS);

  it('the arrival is a making of the first card for the Judicator alone (l.502, "Marches straight onto"): no other card of the hand bears the word', () => {
    for (const veteran of [false, true]) {
      const bed = makeEliteBed(JUDICATOR.elite, false, veteran);
      const all = eliteCards((s) => bed.ctx.ticks(s), bed.data.stepHz, veteran);
      expect(all.filter((c) => c.arrives).map((c) => c.heading)).toEqual([JUDICATOR.first]);
    }
  }, LIMIT_MS);

  /**
   * THE THIRD RULING, the four: a knight at the body's feet from the end of the arrival (nearer than the first
   * card's least range, no nearer than the second's), no card made before. There the first card's own When
   * does not hold, so the second comes, and again each time its own cooldown is over; no first card begins.
   * Before the ruling this knight met no card at all (the measure of 8:14 PM MT: 1,824 to 2,160 ticks).
   */
  for (const f of FREED) {
    for (const veteran of [false, true]) {
      it(`${f.elite}${veteran ? ', a veteran' : ''}, a knight inside the least range of ${f.first.split(',')[0]} from the end of the arrival, no card made before, meets ${f.second.split(',')[0]} (l.${f.line}), and again when its own cooldown is over`, () => {
        const bed = makeEliteBed(f.elite, false, veteran);
        const first = at(bed, f.first);
        const second = at(bed, f.second);
        expect(least(f.first), `${f.first} names a least range the second card reaches inside of`).toBeGreaterThan(least(f.second));
        const watch = watchOf(bed);
        const feet: Vec = { x: half(least(f.first) + least(f.second)), y: 0 };
        const ticks = long(bed);
        for (let i = 0; i < ticks; i++) {
          beside(bed, feet);
          bed.step(1, watch.note);
        }
        const seconds = watch.casts.filter((c) => c.card === second);
        console.log(`MEASURE, ${f.elite}${veteran ? ' (veteran)' : ''}, the knight ${feet.x} L of him from the first tick: ${seconds.length} ${f.second.split(',')[0]}, ${watch.casts.length} cards in all in ${ticks} ticks; begun on ticks ${seconds.map((c) => c.began).join(', ')}`);
        expect(watch.casts.filter((c) => c.card === first).map((c) => c.began), `${f.first} begun inside its least range`).toEqual([]);
        expect(seconds.length, `${f.second} begun with no ${f.first.split(',')[0]} ever made`).toBeGreaterThan(1);
        expect(watch.casts.map((c) => c.card), 'every card of the ride is the second').toEqual(watch.casts.map(() => second));
        // "Its Cooldown is over": each next one begins on the tick the cooldown of the one before it is over, and
        // not a tick later: nothing else holds it.
        const cooldown = bed.cards[second]!.cooldown;
        const gaps = seconds.slice(1).map((c, i) => c.began - seconds[i]!.ended);
        expect(gaps, `the ticks from one ${f.second.split(',')[0]}'s end to the next`).toEqual(gaps.map(() => cooldown));
        // From the end of the arrival: the first begins on the ride's first tick.
        expect(seconds[0]!.began, 'the tick the first one begins, after the ride\'s first step').toBe(bed.state.clock.tick - ticks + 1);
      }, LIMIT_MS);
    }

    it(`${f.elite}, "where the first card's When holds, the first goes first": a knight where both hold, no card made before, meets ${f.first.split(',')[0]} first; and so does one who rides in through its range to the feet`, () => {
      // Where both hold, on the ground's x.
      {
        const bed = makeEliteBed(f.elite);
        const watch = watchOf(bed);
        const far = Math.min(eliteNumber(f.first, 'range_L'), reach(f.second));
        expect(far, 'the second card reaches inside the first card\'s range').toBeGreaterThan(least(f.first));
        const both: Vec = { x: half(least(f.first) + far), y: 0 };
        ride(bed, watch, () => beside(bed, both), () => watch.casts.length === 0, 'a card begins');
        expect(bed.cards[watch.casts[0]!.card]!.heading, 'the card that begins where both hold').toBe(f.first);
      }
      // Riding in at the knight's own speed from twice the first card's range to the feet, and keeping there.
      {
        const bed = makeEliteBed(f.elite);
        const second = at(bed, f.second);
        const watch = watchOf(bed);
        const feet = half(least(f.first) + least(f.second));
        const stride = bed.data.number('knight_ride_speed_L_s') / bed.data.stepHz;
        let d = eliteNumber(f.first, 'range_L') + eliteNumber(f.first, 'range_L');
        const ticks = long(bed);
        for (let i = 0; i < ticks; i++) {
          d = Math.max(feet, d - stride);
          beside(bed, { x: d, y: 0 });
          bed.step(1, watch.note);
        }
        expect(bed.cards[watch.casts[0]!.card]!.heading, 'the first card he meets on the way in').toBe(f.first);
        expect(watch.casts.filter((c) => c.card === second).length, `${f.second} at the feet after it`).toBeGreaterThan(1);
      }
    }, LIMIT_MS);

    /**
     * "The first card's own When does not hold" for its lane as for its range (its When line names both: "with
     * clear straight lane", l.174, l.240, l.372, l.439): a knight where both ranges hold with a wall across
     * the first card's lane, no card made before, meets the second.
     */
    it(`${f.elite}, a knight where both ranges hold with a wall across the lane of ${f.first.split(',')[0]}, no card made before, meets ${f.second.split(',')[0]}`, () => {
      const bed = makeEliteBed(f.elite);
      const first = at(bed, f.first);
      const second = at(bed, f.second);
      const watch = watchOf(bed);
      const far = Math.min(eliteNumber(f.first, 'range_L'), reach(f.second));
      const both: Vec = { x: half(least(f.first) + far), y: 0 };
      expect(bed.cards[first]!.acts[0]!.rush, 'the first card rushes farther than half the way to this knight').toBeGreaterThan(half(both.x));
      // The wall: half way between the body and the knight on the ground's x, kept there as the body steps.
      const ticks = long(bed);
      for (let i = 0; i < ticks; i++) {
        beside(bed, both);
        bed.wall = bed.e.pos.x + half(both.x);
        bed.step(1, watch.note);
      }
      expect(watch.casts.filter((c) => c.card === first).map((c) => c.began), `${f.first} begun into the wall`).toEqual([]);
      expect(watch.casts.filter((c) => c.card === second).length, `${f.second} begun with no ${f.first.split(',')[0]} ever made`).toBeGreaterThan(1);
    }, LIMIT_MS);
  }

  /**
   * THE PICK'S OTHER HALF, THE VIEW (the lead, 10:00 PM MT: "YES, with one thing owed, a test for the view"):
   * "the first card's own When does not hold" is read as: the first may not begin where the body stands, by
   * all the hand asks of its place, and one of those is its shape whole in view (ENEMIES-behaviours.md l.37,
   * "A tell starts only when the full hurt shape is readable"). A knight where both ranges hold, the lane
   * clear, the window cut across the first card's lane past the second card's shape, no card made before:
   * the second comes. How far each card reaches is read off what it lays on the tick it begins, each in the
   * bed's own window, the knight on the ground's x: the first with him where both ranges hold, the second
   * with him at the feet (the first test of the four: neither the lane nor the view is asked there). The
   * window is laid anew about the body on every tick, as the wall is.
   */
  for (const f of FREED) {
    it(`${f.elite}, a knight where both ranges hold and the lane is clear, the window cut across the lane of ${f.first.split(',')[0]} past the shape of ${f.second.split(',')[0]}, no card made before, meets ${f.second.split(',')[0]}`, () => {
      const far = Math.min(eliteNumber(f.first, 'range_L'), reach(f.second));
      const both: Vec = { x: half(least(f.first) + far), y: 0 };
      const feet: Vec = { x: half(least(f.first) + least(f.second)), y: 0 };
      /** How far past the body's feet, along the ground's x, the card that begins first on a bed reaches, the knight `where`. */
      const reachOf = (where: Vec, heading: string): number => {
        const bed = makeEliteBed(f.elite);
        const watch = watchOf(bed);
        ride(bed, watch, () => beside(bed, where), () => watch.casts.length === 0, `${heading} begins`);
        expect(bed.cards[watch.casts[0]!.card]!.heading).toBe(heading);
        const laid = bed.hazards().filter((h) => h.phase !== 'spent');
        expect(laid.length, `${heading} lays a shape on the tick it begins`).toBeGreaterThan(0);
        return Math.max(...laid.map((h) => farX(h.shape))) - bed.e.pos.x;
      };
      const lane = reachOf(both, f.first);
      const shape = reachOf(feet, f.second);
      const bed = makeEliteBed(f.elite);
      const paint = bed.data.number('mark_paint_outset_L');
      expect(lane, 'the first card\'s lane reaches past the second card\'s shape as it is painted').toBeGreaterThan(shape + paint);
      const first = at(bed, f.first);
      const second = at(bed, f.second);
      const watch = watchOf(bed);
      // The window's right side: half way between the second card's paint and the lane's end. Its other sides
      // stand off the body by the lane's whole length and as much again: clear of everything either lays.
      const cut = half(shape + paint + lane);
      const wide = lane + lane;
      const ticks = long(bed);
      for (let i = 0; i < ticks; i++) {
        beside(bed, both);
        const v = bed.state.view;
        v.w = wide + cut;
        v.h = wide + wide;
        v.x = bed.e.pos.x + half(cut - wide);
        v.y = bed.e.pos.y;
        v.base = { w: v.w / v.zoom, h: v.h / v.zoom, hudTop: 0 };
        bed.step(1, watch.note);
      }
      expect(watch.casts.filter((c) => c.card === first).map((c) => c.began), `${f.first} begun with its lane cut by the window`).toEqual([]);
      expect(watch.casts.filter((c) => c.card === second).length, `${f.second} begun with no ${f.first.split(',')[0]} ever made`).toBeGreaterThan(1);
    }, LIMIT_MS);
  }

  it('the second card comes in the first card\'s stead for those four alone: not for the Jarl\'s Drag (l.317, no such knight), nor the Judicator\'s Cross (his arrival is the March), nor Pack Snarl (l.119)', () => {
    for (const veteran of [false, true]) {
      const bed = makeEliteBed(JUDICATOR.elite, false, veteran);
      const all = eliteCards((s) => bed.ctx.ticks(s), bed.data.stepHz, veteran);
      expect(all.filter((c) => c.instead).map((c) => c.heading).sort()).toEqual(FREED.map((f) => f.second).sort());
      for (const c of all.filter((o) => o.instead)) expect(c.after, `${c.heading} names the card it comes in the stead of`).not.toBeNull();
    }
  }, LIMIT_MS);

  /**
   * THE ALPHA DIRE WOLF, MEASURED AND NOT CURED (the lead, 8:59 PM MT: "a knight inside the Lunge's least range
   * (1.10 L, l.108) meets no card; no cure now; a row to the keeper with your measure ... for a play review").
   * (a) the knight at the body's feet from the first tick, a regular beside the Alpha to link; (b) the knight
   * comes in at his own speed along the ground's x from twice the Lunge's range to the feet and keeps there.
   * Held of each ride, as the Snarl stands as built: no Snarl begins before a Lunge was made. What each ride
   * showed is said in the log.
   */
  it('MEASURE, the Alpha Dire Wolf (l.108, l.119): a knight at the feet before the Lunge was made; no Pack Snarl begins before a Lunge was made', () => {
    const early: string[] = [];
    const said: string[] = [];
    for (const f of [SNARL]) {
      expect(least(f.first), 'the Lunge names a least range').toBeGreaterThan(least(f.second));
      for (const comes of [false, true]) {
        const bed = makeEliteBed(f.elite);
        const first = at(bed, f.first);
        const second = at(bed, f.second);
        const watch = watchOf(bed);
        const feet = half(least(f.first) + least(f.second));
        const stride = bed.data.number('knight_ride_speed_L_s') / bed.data.stepHz;
        const rally = bed.cards[second]!.rally;
        const ally: Enemy | null = rally ? bed.regular(bed.e.pos.x, bed.e.pos.y + half(rally.reach)) : null;
        let d = comes ? eliteNumber(f.first, 'range_L') + eliteNumber(f.first, 'range_L') : feet;
        const ticks = long(bed);
        for (let i = 0; i < ticks; i++) {
          d = Math.max(feet, d - stride);
          beside(bed, { x: d, y: 0 });
          if (ally && rally) ally.pos = { x: bed.e.pos.x, y: bed.e.pos.y + half(rally.reach) };
          bed.step(1, watch.note);
        }
        const firsts = watch.casts.filter((c) => c.card === first);
        const seconds = watch.casts.filter((c) => c.card === second);
        const made = firsts.find((c) => c.ended !== NONE)?.ended ?? Number.MAX_SAFE_INTEGER;
        said.push(`${f.elite} (l.${f.line}), the knight ${comes ? 'comes in to' : 'from the first tick at'} ${feet} L of him: ${firsts.length} ${f.first.split(',')[0]}, ${seconds.length} ${f.second.split(',')[0]}, ${watch.casts.length} cards in all in ${ticks} ticks`);
        for (const c of seconds) if (c.began < made && !firsts.some((m) => m.began < c.began)) early.push(`${f.second}: begun on tick ${c.began}, no ${f.first} made`);
      }
    }
    console.log(`MEASURE, the Alpha Dire Wolf:\n  ${said.join('\n  ')}`);
    expect(early).toEqual([]);
  }, LIMIT_MS);

  it('each of the six cards whose When names the rider names the first card of its elite, and its own When asks nothing of that card\'s cooldown; Pack Snarl (l.119) is as built: it names none, and its When asks the Lunge\'s cooldown', () => {
    const wrong: string[] = [];
    for (const f of [...FOLLOWERS, SNARL]) {
      const bed = makeEliteBed(f.elite);
      const first = at(bed, f.first);
      const second = at(bed, f.second);
      const card: Card = bed.cards[second]!;
      expect(card.line, `${f.second} is the card of l.${f.line}`).toBeLessThan(f.line);
      // Where the card's own test has the rider (./bed PLAYS), with a body to link for a rally.
      const play = PLAYS.find((p) => p.heading === f.second)!;
      const num = (key: string): number => eliteNumber(f.second, key);
      const p = play.rider(num);
      bed.rider(p.x, p.y);
      play.setup?.(bed, num);
      const allies = bed.state.enemies.filter((o) => o.id !== bed.e.id);
      const d = Math.hypot(p.x - bed.e.pos.x, p.y - bed.e.pos.y);
      const lock: Lock = { ox: bed.e.pos.x, oy: bed.e.pos.y, ux: (p.x - bed.e.pos.x) / d, uy: (p.y - bed.e.pos.y) / d, ax: p.x, ay: p.y, vx: 0, vy: 0 };
      // What the hand would show the card on a tick on which no card of the body is on its cooldown.
      const look: Look = { state: bed.state, e: bed.e, d, fresh: NONE, cool: () => false, regulars: () => allies, adds: 0, bear: (_child, sites) => [...sites], lock: () => ({ ...lock }) };
      if (f === SNARL) {
        if (card.after !== null) wrong.push(`${f.second} (l.${f.line}): after is ${String(card.after)}, not none`);
        if (card.when(look) !== null) wrong.push(`${f.second} (l.${f.line}): its When holds with the Lunge not on its cooldown`);
        if (card.when({ ...look, cool: (o) => o === first }) === null) wrong.push(`${f.second} (l.${f.line}): its When does not hold with the Lunge on its cooldown`);
        continue;
      }
      if (card.after !== first) wrong.push(`${f.second} (l.${f.line}): after is ${String(card.after)}, not the place of ${f.first}`);
      if (card.when(look) === null) wrong.push(`${f.second} (l.${f.line}): its When does not hold with no card on its cooldown`);
    }
    expect(wrong).toEqual([]);
  }, LIMIT_MS);

  // The same read on the rides of the four others whose first card names a least range the second reaches
  // inside of: the knight at the feet, the second card comes again with the first not on its cooldown. (The
  // Jarl's Cleave names no least range, l.306: no place holds his Drag's When and not his Cleave's.)
  for (const f of FOLLOWERS.filter((o) => o !== JUDICATOR && least(o.first) > least(o.second))) {
    it(`${f.elite}, the first card made once and the knight kept inside its least range: ${f.second.split(',')[0]} (l.${f.line}) begins again with ${f.first.split(',')[0]} not on its cooldown`, () => {
      const { first, second, kept } = feetRide(f, false);
      expect(kept.filter((c) => c.card === first).map((c) => c.began), 'the first card begun inside its least range').toEqual([]);
      const seconds = kept.filter((c) => c.card === second);
      expect(seconds.filter((c) => !c.firstCooled).length, 'the second card begun with the first not on its cooldown').toBeGreaterThan(0);
      expect(seconds.length, 'the second card, times begun').toBeGreaterThan(1);
    }, LIMIT_MS);
  }

  it('the Jarl\'s Cleave names no least range: it is the one first card of the six that holds wherever its second does', () => {
    expect(FOLLOWERS.filter((f) => least(f.first) <= least(f.second)).map((f) => f.elite)).toEqual(['Frost Giant Jarl']);
  }, LIMIT_MS);

  /**
   * "Health and attack cooldown remainder are preserved" (l.19): a body that leaves at a boss's warning and
   * comes back. A first card made before it left is still made when it is back, its cooldown over or not; one
   * never made is still never made: "in this fight" is the elite's whole time on the field (the hand's note of
   * its cooldown stays unset). Held on the Dread Champion (l.383), whose arrival is no card: at his feet the
   * Rush's own When does not hold, so by the third ruling his X-Cleave comes there all the same; and on the
   * Judicator, whose arrival is the March once made, so his Cross comes after the return with no March ever made.
   */
  const CHAMPION = FOLLOWERS.find((f) => f.elite === 'Dread Champion')!;
  for (const f of [CHAMPION, JUDICATOR]) {
    it(`${f.elite} leaves and returns, the knight then at his feet: ${f.second.split(',')[0]} comes after the return, the first card made before he left or never made (${f === JUDICATOR ? 'his arrival is the March once made' : 'at his feet the first card\'s own When does not hold'}); a first card never made is still never made when he is back`, () => {
      for (const madeBefore of [true, false]) {
        const bed = makeEliteBed(f.elite);
        const first = at(bed, f.first);
        const second = at(bed, f.second);
        const n = (key: string): number => eliteNumber(f.first, key);
        const watch = watchOf(bed);
        const away: Vec = { x: n('range_L') + n('range_L'), y: n('range_L') + n('range_L') };
        if (madeBefore) {
          beside(bed, { x: half(n('rangeFrom_L') + n('range_L')), y: 0 });
          ride(bed, watch, () => undefined, () => watch.casts.length === 0, 'the first card begins');
          ride(bed, watch, () => beside(bed, away), () => bed.bag().card !== NONE, 'the first card ends');
          ride(bed, watch, () => beside(bed, away), () => bed.bag().cds.some((cd) => bed.state.clock.tick < cd), 'both cooldowns end');
          expect(watch.casts.map((c) => bed.cards[c.card]!.heading), 'cards begun before he leaves: the first, once').toEqual([f.first]);
        }
        const before = watch.casts.length;
        beside(bed, away);
        bed.leave();
        bed.may = false;
        bed.step(1, watch.note);
        bed.may = true;
        // Back, the knight at his feet for the ride's length.
        const feet: Vec = { x: half(least(f.first) + least(f.second)), y: 0 };
        for (let i = 0; i < long(bed); i++) {
          beside(bed, feet);
          bed.step(1, watch.note);
        }
        const after = watch.casts.slice(before);
        // The hand's note of the first card's cooldown: unset (the clock's first tick) for one never made.
        if (!madeBefore) expect(bed.bag().cds[first], 'the first card\'s cooldown after the return, never made').toBe(0);
        expect(after.filter((c) => c.card === second).length, `${f.second} after the return, the first card ${madeBefore ? 'made before' : 'never made'}`).toBeGreaterThan(1);
        expect(after.filter((c) => c.card !== second).map((c) => c.began), 'and no other card at his feet').toEqual([]);
      }
    }, LIMIT_MS);
  }
});
