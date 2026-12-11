// The rider's reading of a hazard's three words (Contract 3, H2 to H5: src/sim/contract/types.ts, Hazard;
// the lead's mail of Dec 3, 2026, 5:17 AM MT: "the reader is you"):
//  - `effect`: what a touch does. Absent, it hurts. 'none' and 'slow' never hurt (step 10 skips them); a
//    'slow' patch slows him while his centre is inside it (step 5).
//  - `again`: when a hazard that stays may land again. Absent, as soon as his safety is over; 'overlap',
//    once an overlap; { every }, at most once in so many ticks.
//  - `group`: the hazards of one cast share one hit.
// The memories are his own (rider.own.words) and plain data. They are there only while they hold something,
// so a run in which no hazard carries a word has the state, and the hash, it had before.
import { seenSpent } from '../contract/index';
import type { Hazard, Tick, Vec } from '../contract/index';
import { shapeTouchesRider } from './geometry';

/**
 * What he remembers of the hazards (rider.own.words).
 *  - spent: a group that a landed hit spent, by its number: the tick before which it stays spent
 *    (Hazard.groupUntil), or WHILE_LIVE where its maker gave none.
 *  - over: the clocks ('overlap') on which a hit landed in the overlap he is still in.
 *  - next: the clocks ({ every }) and the first tick at which each may land again.
 * A clock is a group's where the hazard has one, else the hazard's own (clockOf).
 */
export interface WordsOwn {
  spent?: Record<string, number>;
  over?: string[];
  next?: Record<string, number>;
}

/** A spent group whose maker gave no `groupUntil`: spent until no live hazard carries its number (types.ts, H2). */
const WHILE_LIVE = -1;

/** The clock a hazard's `again` runs on: its group's, or its own with no group (types.ts, H3). */
function clockOf(h: Hazard): string {
  return h.group !== undefined ? `g${h.group}` : `h${h.id}`;
}

/** True for a hazard that can hurt: one with an `effect` never does (types.ts, H4, H5). */
export function hurts(h: Hazard): boolean {
  return h.effect === undefined;
}

/**
 * SEEN AND HURTING NO MORE (Hazard.seen, src/sim/contract/types.ts; the lead's ruling of Dec 6, 2026, 3:30 PM
 * MT: "a hazard seen and hurting no more stays in the lists to the end of its strike"; his order of 4:06 PM
 * MT; game-plan/ENEMIES-lords.md l.34, l.389). The one place the rider's rule spends a `once` hazard at a
 * hit of its own or of its cast: one whose maker said 'hurting' gets the word 'spent' and keeps its phase,
 * so it stays in the lists and is seen to its end; one that is spent by the word already is left; one with
 * no word (or a word that is none of the contract's: the guard's fault, seenStrays) is spent by its phase
 * and leaves the lists at the clean-up, as before the word.
 */
export function spend(h: Hazard): void {
  if (h.seen === 'hurting') h.seen = 'spent';
  else if (!seenSpent(h)) h.phase = 'spent';
}

/** True for a hazard that hurts no more: spent by its phase, or by the word (seenSpent, the one reading). */
export function isSpent(h: Hazard): boolean {
  return h.phase === 'spent' || seenSpent(h);
}

/**
 * Step 5: the share of his speed that the slow patches over him leave (types.ts, H5;
 * game-plan/ENEMIES-behaviours.md l.542: "rider movement inside it uses `BriarSpeedShare` 0.85 of the
 * current movement speed. No effect outside, no lingering slow, no stacking"; "acts when the rider's
 * ground pivot is inside the painted shape"). The least share of the live patches his centre is in; one
 * where he is in none. Nothing is kept: the tick he is out of it he rides at his own speed.
 * A patch whose share is no share is a FAULT OF THE DATA and is caught here, its one home (the manager's
 * BUILD-55 point 6 (g); the lead's order of Dec 4, 2026, 10:00 AM MT): the contract's range is "above 0 and
 * at most 1" (src/sim/contract/types.ts, Hazard.share), and a live slow patch whose share is absent, 0 or
 * less, above 1 or no number throws, naming the hazard's card (its attack where it has none), whether his
 * centre is in it or not. It never passes as a patch that slows nothing, and it never pins him (a share of
 * zero would: ENEMIES-lords.md l.34, "No hit changes the knight's ground position or steering"). Every
 * share the rules lay today is a setting inside the range (tests/sim/rider/words.test.ts, B SLOW 1), so
 * no ride meets the throw. A patch in its tell or spent is not read.
 * THE WALLS' CUT (the lead's row of Dec 6, 2026, 2:41 PM MT, found by the elites builder on BRIAR 1, and
 * his word of 3:19 PM MT; game-plan/GAME-PLAN-settings.md l.138, "act when the ground pivot is inside the
 * painted shape"; ENEMIES-behaviours.md l.540, the snag's circle is "clipped to dry playable floor at
 * lock"): a patch that `cut` says is cut at his pivot is not the painted shape there, and slows nothing.
 * The caller gives the contract's one reading (clippedAt of his pivot); with none given, no patch is cut.
 * The data's fault throws before the cut is asked: cut at his pivot or not.
 */
export function slowShare(hazards: readonly Hazard[], centre: Vec, cut?: (h: Hazard) => boolean): number {
  let least = 1;
  for (const h of hazards) {
    if (h.effect !== 'slow' || h.phase !== 'live') continue;
    const share = h.share;
    if (share === undefined || !(share > 0) || !(share <= 1)) {
      throw new Error(`The slow patch ${h.id} of "${h.card ?? h.attack}" says the share ${share}: a slow patch's share lies above 0 and at most 1 (src/sim/contract/types.ts, Hazard.share)`);
    }
    if (!(share < least)) continue;
    if (shapeTouchesRider(h.shape, centre, centre, 0) && !(h.clip !== undefined && cut !== undefined && cut(h))) least = share;
  }
  return least;
}

/**
 * Step 10, before the hazards are read: a group whose time is over is spent no longer (the first tick at
 * or past its `groupUntil`; with none, the first tick at which no live hazard carries its number), and a
 * clock of { every } whose time has run is forgotten.
 * PICK (src/sim/contract/types.ts, H2, "spent until no live hazard carries its number", and Hazard.seen,
 * "Its phase stays what it was", say nothing of a hazard spent by the word here; the contract builder's
 * mail of Dec 6, 2026, 3:43 PM MT: "your call"): a hazard whose phase is live carries its cast's number
 * on, spent by the word or not, so a cast that is seen still on the floor stays spent, and a piece of it
 * laid meanwhile lands no second hit (game-plan/ENEMIES-lords.md l.34, "One damage event per card, even if
 * more than one patch overlaps the rider or the rider re-enters"). To undo: `&& !seenSpent(h)` in the
 * asking below, and the cast is whole again on the tick after its hit, as it is where no hazard says the
 * word.
 */
export function wordsBegin(w: WordsOwn, hazards: readonly Hazard[], now: Tick): void {
  if (w.spent !== undefined) {
    for (const g of Object.keys(w.spent)) {
      const until = w.spent[g]!;
      const stays = until === WHILE_LIVE ? hazards.some((h) => h.phase === 'live' && h.group !== undefined && String(h.group) === g) : now < until;
      if (!stays) delete w.spent[g];
    }
    if (Object.keys(w.spent).length === 0) delete w.spent;
  }
  if (w.next !== undefined) {
    for (const c of Object.keys(w.next)) if (now >= w.next[c]!) delete w.next[c];
    if (Object.keys(w.next).length === 0) delete w.next;
  }
}

/**
 * True for a `once` hazard of a group that is spent: "a mark laid under the same number after the hit
 * landed is spent from its first tick" (types.ts, H2). The caller spends it, whatever its phase.
 */
export function ofSpentGroup(w: WordsOwn, h: Hazard): boolean {
  return h.once && h.group !== undefined && w.spent !== undefined && w.spent[String(h.group)] !== undefined;
}

/** True where a hazard that stays, and touches him, may land now by its `again` (types.ts, H3). A `once` hazard has no `again`. */
export function mayLand(w: WordsOwn, h: Hazard): boolean {
  if (h.once || h.again === undefined) return true;
  const clock = clockOf(h);
  if (h.again === 'overlap') return !(w.over?.includes(clock) ?? false);
  return w.next?.[clock] === undefined;
}

/**
 * A hit of this hazard landed. Its group, where it has one, is spent, and every live `once` hazard of the
 * group with it (types.ts, H2: "The hazards of one cast share one hit"); a hazard that stays starts the
 * clock of its `again`.
 * PICK (game-plan/ENEMIES-elites.md l.177, "Graze once per rider overlap"; ENEMIES-bosses.md l.158, "one
 * Graze at most once a second"; types.ts l.754 to l.757 say "once" and not once of what): a hit that
 * landed, as a `once` hazard is spent by "its first landed hit" (types.ts l.732). A touch that his safety
 * or the model's way turned away starts no clock. To undo: call this on a touch.
 * A hit the shield turned into 0 is a landed hit of 0 (the lead's rulings of Dec 10, 2026, 9:53 and 11:02 AM
 * MT, rows O2717 and O2720): the caller calls this for it as for a hit that landed (index.ts, takeHits).
 */
export function wordsLanded(w: WordsOwn, hazards: readonly Hazard[], h: Hazard, now: Tick): void {
  if (h.group !== undefined) {
    (w.spent ??= {})[String(h.group)] = h.groupUntil ?? WHILE_LIVE;
    for (const o of hazards) if (o.once && o.phase === 'live' && o.group === h.group) spend(o);
  }
  if (h.once || h.again === undefined) return;
  const clock = clockOf(h);
  if (h.again === 'overlap') {
    if (!(w.over ??= []).includes(clock)) w.over.push(clock);
  } else {
    (w.next ??= {})[clock] = now + h.again.every;
  }
}

/** The clock of a staying 'overlap' hazard that touches him on this tick, for wordsEnd; null for any other hazard. */
export function overlapClock(h: Hazard): string | null {
  return !h.once && h.again === 'overlap' ? clockOf(h) : null;
}

/**
 * Step 10, after the hazards are read: an overlap he has left is armed again (types.ts, H3: "armed again
 * when the rider has left it"). He has left it on a tick on which no live hazard of that clock touches him.
 */
export function wordsEnd(w: WordsOwn, touched: readonly string[]): void {
  if (w.over === undefined) return;
  w.over = w.over.filter((c) => touched.includes(c));
  if (w.over.length === 0) delete w.over;
}
