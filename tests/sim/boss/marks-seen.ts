/**
 * A measure's own counting, no rule of the game: whether a boss's warning can be SEEN before its strike.
 * The lead's ruling of Dec 6, 2026, 5:13 AM MT, point 2: "WHAT A PLAYER IS OWED is not a whole ring but a
 * warning he can see ... (a) for every strike of a boss or lord that reached the knight's body or passed
 * within 1.0 L of it: the seconds between the first step on which any part of its mark lay inside the
 * HUD-clear window and the strike's step, the least and the median by attack and window, beside the tell's
 * own length in the data; (b) for every tell: the steps on which no part of its mark lay in the HUD-clear
 * window, and on how many of those an edge marker stood for it". Read by marks-in-window.measure.test.ts.
 *
 * THE READINGS (said to the lead 5:16 AM MT, taken 5:18 AM MT: "ALL YES"):
 *  - A STRIKE is a hazard of the boss's module that can hurt (no `effect`), followed from its first step
 *    to its last by its id. It struck when it was seen live on a step, or the rules said its hit; a tell
 *    that was taken off before, or spent in its tell (the mark of a cast whose one hit has landed), is no
 *    strike.
 *  - IT REACHED THE KNIGHT'S BODY when, on a step it was live, the gap between its shape and his body (a
 *    disc of rider_body_radius_L about his place) was nothing, or when the rules said a hit of its attack on
 *    that step (the event riderHit: a shot spent by its hit may be gone from the state before it is seen
 *    live). IT PASSED NEAR when that gap was at most the length given at the asking (the lead's 1.0 L),
 *    which is typed in no file.
 *  - THE MARK WAS SEEN on a step of its tell when any part of the mark's own shape lay in the window under
 *    the top strip (marks-window.ts: warningMark, partIn, windowUnderStrip).
 *  - TWO FIGURES A STRIKE: his warning to the step the strike is live (liveAt less the first step seen: the
 *    one to hold against the tell), and to the first step it reached or passed him (a shot that travels
 *    strikes later than it is live). A mark never seen before that step gave no warning: nothing.
 *  - THE TELL'S OWN LENGTH is the tell as its maker laid it in the state (liveAt less tellAt); the card's
 *    row is not read again.
 *  - AN EDGE MARKER STOOD FOR IT: asked by the caller of the page's own functions (src/ui/edge-marker.ts,
 *    entryChevrons for that one hazard; bossMarker), counted apart.
 */
import type { Hazard, SimEvent, State } from '../../../src/sim/index';
import { gapTo, partIn, warningMark } from './marks-window';
import type { Rect } from './marks-window';

/** One hazard, followed. Ticks; -1 where a thing has not happened. */
interface Track {
  attack: string;
  tellAt: number;
  liveAt: number;
  /** The first step of its tell on which a part of its mark lay in the window. */
  seenAt: number;
  /** The steps of its tell on which it showed a mark at all. */
  markSteps: number;
  /** The first step it reached his body or passed near. */
  nearAt: number;
  reached: boolean;
  /** It was seen live on a step. */
  live: boolean;
  /** The gap between its shape and his body on the last step it was seen from its live step on; none before. */
  gap: number;
}

/** What is counted of one card's hazards in one fight. */
export interface AttackSeen {
  /** (b) The steps its marks showed, a mark a step; those with no part of the mark in the window; of those, with a chevron, with the boss's marker, with neither. */
  markSteps: number;
  unseen: number;
  unseenChevron: number;
  unseenBoss: number;
  unseenNeither: number;
  /** Of ALL its marks' steps, in the window or out: those on which an attack-entry chevron stood for it. */
  chevronSteps: number;
  /** The steps of its tells on which no mark showed at all (none written to show, or not yet). */
  bareSteps: number;
  /** (a) Its strikes; the tells taken off before they struck. */
  strikes: number;
  lifted: number;
  /** Of its strikes: those that reached his body; those that passed near and did not reach. */
  reached: number;
  passed: number;
  /** Of ALL its strikes, wherever the knight stood, a strike each, in ticks: the tell as laid; his warning to the live step. And how many gave a warning shorter than the tell; showed no part of the mark before the live step; showed no mark at all. */
  tellsAll: number[];
  toLiveAll: number[];
  shortAll: number;
  neverAll: number;
  bareAll: number;
  /** Of those that reached or passed, a strike each, in ticks: the tell as laid; his warning to the live step; his warning to the step it reached or passed him. */
  tells: number[];
  toLive: number[];
  toNear: number[];
  /** Of those: no part of its mark in the window on any step before it struck (and those of them that reached his body); no mark shown at all; a warning shorter than the tell. */
  never: number;
  neverReached: number;
  bare: number;
  short: number;
}

const newAttack = (): AttackSeen => ({
  markSteps: 0, unseen: 0, unseenChevron: 0, unseenBoss: 0, unseenNeither: 0, chevronSteps: 0, bareSteps: 0,
  strikes: 0, lifted: 0, reached: 0, passed: 0, tellsAll: [], toLiveAll: [], shortAll: 0, neverAll: 0, bareAll: 0, tells: [], toLive: [], toNear: [], never: 0, neverReached: 0, bare: 0, short: 0,
});

export class Seen {
  readonly attacks = new Map<string, AttackSeen>();
  private readonly open = new Map<number, Track>();

  /** `bodyR` is the knight's body's radius; `nearL` the length a strike may pass him by and be counted, or null for those that reached him alone. */
  constructor(private readonly bodyR: number, private readonly nearL: number | null) {}

  private of(attack: string): AttackSeen {
    let a = this.attacks.get(attack);
    if (a === undefined) {
      a = newAttack();
      this.attacks.set(attack, a);
    }
    return a;
  }

  /**
   * One step of a fight, after the rules': the state as it stands, the step's events, the window under the
   * strip. `chevron` says whether an attack-entry chevron stands for a hazard (asked on every step its mark
   * shows), `bossMarked` whether the boss's own marker stands (asked only for a mark with no part in the
   * window).
   */
  step(state: State, tick: number, win: Rect, events: readonly SimEvent[], chevron: (h: Hazard) => boolean, bossMarked: () => boolean): void {
    const knight = state.rider.pos;
    const here = new Set<number>();
    let boss: boolean | null = null;
    for (const h of state.hazards) {
      if (h.owner !== 'boss' || h.effect !== undefined) continue;
      here.add(h.id);
      let t = this.open.get(h.id);
      if (t === undefined) {
        t = { attack: h.attack, tellAt: h.tellAt ?? tick, liveAt: h.liveAt, seenAt: -1, markSteps: 0, nearAt: -1, reached: false, live: false, gap: Infinity };
        this.open.set(h.id, t);
      }
      const a = this.of(h.attack);
      if (h.phase === 'tell') {
        t.liveAt = h.liveAt;
        t.tellAt = h.tellAt ?? t.tellAt;
        const mark = warningMark(h, tick);
        if (mark === null) {
          a.bareSteps += 1;
          continue;
        }
        t.markSteps += 1;
        a.markSteps += 1;
        const entry = chevron(h);
        if (entry) a.chevronSteps += 1;
        if (partIn(mark, win)) {
          if (t.seenAt < 0) t.seenAt = tick;
          continue;
        }
        a.unseen += 1;
        boss ??= bossMarked();
        if (entry) a.unseenChevron += 1;
        if (boss) a.unseenBoss += 1;
        if (!entry && !boss) a.unseenNeither += 1;
        continue;
      }
      // Spent in its tell: no strike of its own. From its live step on: where its shape stands against his
      // body (a shot spent by its hit is given the hit by the rules' word below, not by where it lies).
      if (h.phase !== 'live' && tick < t.liveAt) continue;
      t.gap = gapTo(h.shape, knight.x, knight.y) - this.bodyR;
      if (h.phase !== 'live') continue;
      t.live = true;
      if (t.gap <= 0) t.reached = true;
      if (t.nearAt < 0 && (t.gap <= 0 || (this.nearL !== null && t.gap <= this.nearL))) t.nearAt = tick;
    }
    // A hit the rules said: the strike of that attack that stood nearest him, seen live or gone on this step.
    for (const e of events) {
      if (e.type !== 'riderHit') continue;
      let hit: Track | null = null;
      for (const t of this.open.values()) {
        if (t.attack !== e.attack || t.liveAt > tick) continue;
        if (hit === null || t.gap < hit.gap) hit = t;
      }
      if (hit === null) continue;
      hit.reached = true;
      if (hit.nearAt < 0) hit.nearAt = tick;
    }
    for (const [id, t] of this.open) {
      if (here.has(id)) continue;
      this.close(t);
      this.open.delete(id);
    }
  }

  /** The fight is over: what still stands is closed as it is. */
  end(): void {
    for (const t of this.open.values()) this.close(t);
    this.open.clear();
  }

  private close(t: Track): void {
    const a = this.of(t.attack);
    if (!t.live && !t.reached) {
      a.lifted += 1;
      return;
    }
    a.strikes += 1;
    const tell = t.liveAt - t.tellAt;
    const before = t.seenAt >= 0 && t.seenAt <= t.liveAt;
    const warned = before ? t.liveAt - t.seenAt : 0;
    a.tellsAll.push(tell);
    a.toLiveAll.push(warned);
    if (t.markSteps === 0) a.bareAll += 1;
    else if (!before) a.neverAll += 1;
    if (warned < tell) a.shortAll += 1;
    if (t.nearAt < 0) return;
    if (t.reached) a.reached += 1;
    else a.passed += 1;
    const seen = t.seenAt >= 0 && t.seenAt <= t.nearAt;
    const toLive = seen ? Math.max(0, t.liveAt - t.seenAt) : 0;
    a.tells.push(tell);
    a.toLive.push(toLive);
    a.toNear.push(seen ? t.nearAt - t.seenAt : 0);
    if (t.markSteps === 0) a.bare += 1;
    else if (!seen) {
      a.never += 1;
      if (t.reached) a.neverReached += 1;
    }
    if (toLive < tell) a.short += 1;
  }
}
