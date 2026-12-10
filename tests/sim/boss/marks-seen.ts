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
 *
 * THE EDGE MARKER OF A HIDDEN DANGER MARK (kit/addenda/041, rule 4: it shows "On every step on which the
 * mark's hidden share is `hidden_hazard_marker_share` or more AND the nearest paint of the mark lies within
 * `hidden_hazard_marker_reach_L` of the knight's place"; rule 2: "The lanes of the plan's list keep their
 * chevrons and get no second marker"). Counted where a marker is given (hiddenMarker reads the two settings
 * from the data): the steps a mark was hidden by the share or more, those of them within the reach of his
 * place and with no chevron of their own (the marker's steps), and those within it with one. The hidden
 * share is read of the window the caller gives (marks-window.ts, hiddenShare).
 */
import { wholeOf } from '../../../src/sim/index';
import type { AnyShape, Hazard, SimEvent, State } from '../../../src/sim/index';
import { bodyGap, gapTo, hiddenShare, partIn, warningMark } from './marks-window';
import type { Rect } from './marks-window';

/** When the edge marker of a hidden danger mark shows (addendum 041): the least share of the mark's paint hidden, and the farthest its nearest paint may lie from the knight's place, in L. */
export interface Marker { share: number; reachL: number }

/** The marker's two settings, read from the data by their names: typed in no file of the measure. */
export function hiddenMarker(data: { number(key: 'hidden_hazard_marker_share' | 'hidden_hazard_marker_reach_L'): number }): Marker {
  return { share: data.number('hidden_hazard_marker_share'), reachL: data.number('hidden_hazard_marker_reach_L') };
}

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
  /** The last step of its tell on which it showed a mark: the step, the mark, the window, where he stood. */
  last: { tick: number; mark: AnyShape; win: Rect; knight: { x: number; y: number } } | null;
  /** The step it first reached or passed him: the window, where he stood, the gap, and whether the rules' word gave it (a hit said) and not the gap. */
  near: { win: Rect; knight: { x: number; y: number }; gap: number; byWord: boolean } | null;
  /** The gap between its shape and his body on the last step it was seen from its live step on; none before. */
  gap: number;
  /** Its shape as last seen in the state. */
  shape: AnyShape;
}

/** A strike that reached the knight's body with no part of its mark seen before: the steps and the ground, to be looked at. */
export interface Unwarned {
  tellAt: number;
  liveAt: number;
  /** The step it reached him, the gap then, and whether the rules' word gave it. */
  at: number;
  gap: number;
  byWord: boolean;
  knight: { x: number; y: number };
  win: Rect;
  /** The last step of its tell on which it showed a mark, with the mark, the window and where he stood then. */
  last: { tick: number; mark: AnyShape; win: Rect; knight: { x: number; y: number } } | null;
}

/** What is counted of one card's hazards in one fight. */
export interface AttackSeen {
  /** (b) The steps its marks showed, a mark a step; those with no part of the mark in the window; of those, with a chevron, with the boss's marker, with neither. */
  markSteps: number;
  unseen: number;
  unseenChevron: number;
  unseenBoss: number;
  unseenNeither: number;
  /** Of the steps with no part in the window: the least gap between the mark and his body; the same of those with neither marker. Infinity where there was none. */
  unseenGap: number;
  neitherGap: number;
  /** Of ALL its marks' steps, in the window or out: those on which an attack-entry chevron stood for it. */
  chevronSteps: number;
  /** Addendum 041, where a marker is given: its marks' steps hidden by the share or more; of those, within the reach of his place with no chevron of its own (the marker would show), and within it with one (it keeps its chevron). */
  hidden: number;
  markerSteps: number;
  markerChevron: number;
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
  unwarned: Unwarned[];
  bare: number;
  short: number;
}

const newAttack = (): AttackSeen => ({
  markSteps: 0, unseen: 0, unseenChevron: 0, unseenBoss: 0, unseenNeither: 0, unseenGap: Infinity, neitherGap: Infinity, chevronSteps: 0, hidden: 0, markerSteps: 0, markerChevron: 0, bareSteps: 0,
  strikes: 0, lifted: 0, reached: 0, passed: 0, tellsAll: [], toLiveAll: [], shortAll: 0, neverAll: 0, bareAll: 0, tells: [], toLive: [], toNear: [], never: 0, neverReached: 0, unwarned: [], bare: 0, short: 0,
});

/**
 * What a player is owed, asked of one card's count (the lead's clause of Dec 6, 2026, 7:06 AM MT: "your
 * measure HOLDS the two figures as a test, so that a later change shows: (1) no strike that reaches the
 * knight or passes within 1.0 L comes with a warning shorter than its tell; (2) the nearest mark with no
 * part in the window lies farther from him than the reach of addendum 041 ... If (2) ever fails, THAT is
 * the row for a marker"). `reachL` is that reach, from his body. The faults in words; none where both hold.
 */
export function owedFaults(a: AttackSeen, reachL: number): string[] {
  const faults: string[] = [];
  if (a.short > 0) faults.push(`${a.short} of its ${a.tells.length} strikes that reached him or passed near came with a warning shorter than the tell (${a.never} with no part of the mark seen before, ${a.bare} with no mark at all)`);
  if (a.unseenGap <= reachL) faults.push(`a mark with no part in the window lay ${a.unseenGap} L from his body, within the reach ${reachL} L`);
  return faults;
}

export class Seen {
  readonly attacks = new Map<string, AttackSeen>();
  private readonly open = new Map<number, Track>();

  /** `bodyR` is the knight's body's radius; `nearL` the length a strike may pass him by and be counted, or null for those that reached him alone; `marker` says when the edge marker of a hidden mark shows, or null where that is not counted. */
  constructor(private readonly bodyR: number, private readonly nearL: number | null, private readonly marker: Marker | null = null) {}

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
    const telling = new Set<number>();
    let boss: boolean | null = null;
    for (const h of state.hazards) {
      if (h.owner !== 'boss' || h.effect !== undefined) continue;
      here.add(h.id);
      let t = this.open.get(h.id);
      if (t === undefined) {
        t = { attack: h.attack, tellAt: h.tellAt ?? tick, liveAt: h.liveAt, seenAt: -1, markSteps: 0, nearAt: -1, reached: false, live: false, gap: Infinity, last: null, near: null, shape: wholeOf(h.shape) };
        this.open.set(h.id, t);
      }
      const a = this.of(h.attack);
      // Kept WHOLE, by name (the contract's 3C, wholeOf; row O1849): where the mark stood when it is gone
      // from the state, asked only for a hit the rules said, and a knight who was hit lay in no hole.
      t.shape = wholeOf(h.shape);
      if (h.phase === 'tell') {
        telling.add(h.id);
        t.liveAt = h.liveAt;
        t.tellAt = h.tellAt ?? t.tellAt;
        const mark = warningMark(h, tick);
        if (mark === null) {
          a.bareSteps += 1;
          continue;
        }
        t.markSteps += 1;
        a.markSteps += 1;
        t.last = { tick, mark, win, knight: { x: knight.x, y: knight.y } };
        const entry = chevron(h);
        if (entry) a.chevronSteps += 1;
        if (this.marker !== null && hiddenShare(mark, win) >= this.marker.share) {
          a.hidden += 1;
          if (gapTo(mark, knight.x, knight.y) <= this.marker.reachL) {
            if (entry) a.markerChevron += 1;
            else a.markerSteps += 1;
          }
        }
        if (partIn(mark, win)) {
          if (t.seenAt < 0) t.seenAt = tick;
          continue;
        }
        a.unseen += 1;
        boss ??= bossMarked();
        if (entry) a.unseenChevron += 1;
        if (boss) a.unseenBoss += 1;
        const far = gapTo(mark, knight.x, knight.y) - this.bodyR;
        if (far < a.unseenGap) a.unseenGap = far;
        if (!entry && !boss) {
          a.unseenNeither += 1;
          if (far < a.neitherGap) a.neitherGap = far;
        }
        continue;
      }
      // Spent in its tell: no strike of its own. From its live step on: where its shape stands against his
      // body (a shot spent by its hit is given the hit by the rules' word below, not by where it lies).
      if (h.phase !== 'live' && tick < t.liveAt) continue;
      // Did the strike reach him: the hole is TESTED (marks-window.ts, bodyGap; row O1849). A knight wholly
      // inside the hole of a mark is not reached by it.
      t.gap = bodyGap(h.shape, knight.x, knight.y, this.bodyR);
      if (h.phase !== 'live') continue;
      t.live = true;
      if (t.gap <= 0) t.reached = true;
      if (t.nearAt < 0 && (t.gap <= 0 || (this.nearL !== null && t.gap <= this.nearL))) {
        t.nearAt = tick;
        t.near = { win, knight: { x: knight.x, y: knight.y }, gap: t.gap, byWord: false };
      }
    }
    // A hit the rules said: the strike of that attack that stood nearest him, seen live or gone on this step.
    // A mark still in its tell cannot have hit. One gone from the state on this step (a lord's row is made
    // live, lands and is swept away within one step, while its fellow row stands live far from him) is
    // measured where it last stood, so that the hit is not given to its fellow.
    for (const e of events) {
      if (e.type !== 'riderHit') continue;
      let hit: Track | null = null;
      let least = Infinity;
      for (const [id, t] of this.open) {
        if (t.attack !== e.attack || t.liveAt > tick || telling.has(id)) continue;
        const gap = here.has(id) ? t.gap : gapTo(t.shape, knight.x, knight.y) - this.bodyR;
        if (hit === null || gap < least) {
          hit = t;
          least = gap;
        }
      }
      if (hit === null) continue;
      hit.gap = least;
      hit.reached = true;
      if (hit.nearAt < 0) {
        hit.nearAt = tick;
        hit.near = { win, knight: { x: knight.x, y: knight.y }, gap: hit.gap, byWord: true };
      }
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
      if (t.reached) {
        a.neverReached += 1;
        if (t.near !== null) a.unwarned.push({ tellAt: t.tellAt, liveAt: t.liveAt, at: t.nearAt, gap: t.near.gap, byWord: t.near.byWord, knight: t.near.knight, win: t.near.win, last: t.last });
      }
    }
    if (toLive < tell) a.short += 1;
  }
}
