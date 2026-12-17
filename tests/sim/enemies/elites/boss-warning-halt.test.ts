// EVERY LIVING ELITE HALTS ON THE TICK A BOSS'S OR A LORD'S WARNING FALLS DUE (the keeper's row O3067, the
// second part; the first is ./boss-warning-first-tick.test.ts). A RED: a test alone, no line of src is
// changed with it.
//
// THE PLAN. game-plan/ENEMIES-elites.md l.19: "The instant a boss or lord `boss_warning_s` 3.00 s warning
// begins ..., every living elite halts, cancels any in-progress attack tell, active ground hazard, rally link
// or pending summon, and withdraws". The lead's ruling on the row (el51, Dec 11, 2026, 6:45 AM MT): "So no
// hurt comes from an elite from that instant, the step of the withdrawal among them".
//
// THE GAME AS BUILT. The warning falls due at step 3 of a tick (State.due.bossWarning,
// src/sim/contract/steps.ts), the enemies think at step 6 and the withdrawal takes the elite off at step 14.
// So on that tick the hand still plays: a card begins or goes on, a beat is said, a mark is laid, a child is
// born, a link is asked, the body steps, and the module's touch stands on him.
//
// WHAT IS ASKED HERE, of the hand alone, on its bed. Each of the hand's cards is played once with no warning,
// and every tick on which the hand did a thing is kept: it began a card, said a beat or a moment, laid a
// mark, bore a child, asked a link, or took the card's first step. Then the same play is made again to the tick before
// each of those, the warning falls due, written before the step as the loop writes it, and on that tick the
// hand does none of them. The touch: the module gives the body its touch before the hand thinks
// (src/sim/enemies/index.ts, "The touch: the module's rule; a hand only takes it away"); the bed's share of
// the module does not, so the test gives it, and on the tick the warning falls due the hand has taken it
// away. No number of the game is typed.
// WHAT THIS FILE CANNOT SEE: the loop's order of steps and the module's own walk of a body whose hand says
// `busy`. It holds the hand.
import { describe, expect, it } from 'vitest';
import { eliteHas, eliteNumber } from '../../../../src/sim/enemies/elites/index';
import { beatsOf, loopBound, makeEliteBed, momentsOf, NEVER, PLAYS } from './bed';
import type { EliteBed, Play } from './bed';

/** The time limit of a test of this file, in milliseconds: a count of the test, of its own (it reads the data's cards in a bed, no ride of the loop). */
const LIMIT_MS = 60_000;
/** The fight whose warning falls due: the level's first, by its place in the list (Due.bossWarning is an index). */
const FIRST_FIGHT = 0;
/** The words of what the hand did on a tick, as a red of this file says them. */
const CARD = 'a card begun';
const BEAT = 'an attack beat said';
const MOMENT = 'a moment said';
const MARK = 'a mark laid';
const CHILD = 'a child born';
const LINK = 'a link asked';
const STEP = 'a step';
const WORDS = [CARD, BEAT, MOMENT, MARK, CHILD, LINK, STEP] as const;

const eliteOf = (heading: string): string => heading.slice(heading.indexOf(',') + 1).trim();

/** The card's elite, the knight where the card's "When" has him, the card ready and every other waiting; no tick stepped. */
function laid(p: Play, ready: boolean, veteran: boolean): EliteBed {
  const bed = makeEliteBed(eliteOf(p.heading), false, veteran);
  const n = (key: string): number => (eliteHas(p.heading, key) ? eliteNumber(p.heading, key) : 0);
  const spot = p.rider(n);
  bed.rider(spot.x, spot.y);
  p.setup?.(bed, n);
  const at = bed.cards.findIndex((c) => c.heading === p.heading);
  expect(at, `the hand holds ${p.heading}`).toBeGreaterThanOrEqual(0);
  const bag = bed.bag();
  bag.cds = bag.cds.map((_, i) => (ready && i === at ? 0 : NEVER));
  return bed;
}

interface Count { card: number; beats: number; moments: number; marks: number[]; born: number; links: number; x: number; y: number }

const count = (bed: EliteBed): Count => ({
  card: bed.bag().card, beats: beatsOf(bed).length, moments: momentsOf(bed).length, marks: bed.hazards().map((h) => h.id),
  born: bed.children.length, links: bed.links.length, x: bed.e.pos.x, y: bed.e.pos.y,
});

/** What the hand did between two counts, in words; none: it did nothing a player meets. */
function did(a: Count, b: Count): string[] {
  const out: string[] = [];
  // No card under way is a place before the first (`EliteBag.card`).
  if (a.card < 0 && b.card >= 0) out.push(CARD);
  if (b.beats > a.beats) out.push(BEAT);
  if (b.moments > a.moments) out.push(MOMENT);
  if (b.marks.some((id) => !a.marks.includes(id))) out.push(MARK);
  if (b.born > a.born) out.push(CHILD);
  if (b.links > a.links) out.push(LINK);
  if (b.x !== a.x || b.y !== a.y) out.push(STEP);
  return out;
}

/** One tick, and what the hand did on it. */
function stepped(bed: EliteBed): string[] {
  const before = count(bed);
  bed.step();
  return did(before, count(bed));
}

/** What a red says: on how many of the ticks asked, each word and its count, and the first of them. */
function told(done: readonly { where: string; what: string[] }[], asked: number): string {
  if (done.length === 0) return `on 0 of ${asked}`;
  const each = WORDS.map((w) => ({ w, n: done.filter((d) => d.what.includes(w)).length })).filter((x) => x.n > 0).map((x) => `${x.w} on ${x.n}`);
  return `on ${done.length} of ${asked}: ${each.join('; ')}. The first: ${done[0]!.where}: ${done[0]!.what.join(', ')}`;
}

/** The ticks of the card's play, with no warning, on which the hand did a thing: a card begun, every beat, mark, birth and link, and the first step. */
function busy(p: Play, veteran: boolean): number[] {
  const bed = laid(p, true, veteran);
  const at = bed.cards.findIndex((c) => c.heading === p.heading);
  const turn = loopBound(bed, p.heading);
  const ticks: number[] = [];
  let walked = false;
  let first = true;
  do {
    turn();
    const what = stepped(bed);
    if (first) expect(bed.bag().card, `${p.heading} begins`).toBe(at);
    first = false;
    if (what.some((w) => w !== STEP) || (what.includes(STEP) && !walked)) ticks.push(bed.state.clock.tick);
    walked = walked || what.includes(STEP);
  } while (bed.bag().card === at || bed.bag().later.length > 0);
  return ticks;
}

describe('a named elite halts on the tick a boss\'s or a lord\'s warning falls due (ENEMIES-elites.md l.19; O3067)', () => {
  it.each([false, true])('veteran %s: on a tick the hand begins a card, says a beat, lays a mark, bears a child, asks a link or steps with no warning, it does none of them with the warning due', (veteran) => {
    const quiet: string[] = [];
    const done: { where: string; what: string[] }[] = [];
    let asked = 0;
    for (const p of PLAYS) {
      const ticks = busy(p, veteran);
      if (ticks.length === 0) quiet.push(p.heading);
      for (const tick of ticks) {
        // The same play to the tick before (a bound: a tick the play with no warning reached).
        const bed = laid(p, true, veteran);
        for (let t = bed.state.clock.tick; t < tick - 1; t++) bed.step();
        expect(bed.state.due.bossWarning, p.heading).toBeNull();
        bed.state.due.bossWarning = FIRST_FIGHT;
        const what = stepped(bed);
        expect(bed.state.clock.tick, p.heading).toBe(tick);
        asked += 1;
        if (what.length > 0) done.push({ where: `${p.heading}, tick ${tick}`, what });
      }
    }
    // The control: every card's play has such a tick with no warning (its tell's beat at the least).
    expect(quiet).toEqual([]);
    expect(asked).toBeGreaterThan(0);
    expect(told(done, asked)).toBe(told([], asked));
  }, LIMIT_MS);

  // THE PLANTED ZONE (the keeper's row O4308, a red of src against O3067, found Dec 15, 2026): the zone is tended by the hand's own step of the tick (play.ts, `tick`), not by the body's thinking, so the halt of the body alone does not hold it. l.19: "cancels any in-progress attack tell, active ground hazard, rally link or pending summon".
  it('a planted zone links a regular that walks in with no warning, and asks no link of him on the tick the warning falls due', () => {
    const p = PLAYS.find((x) => x.heading === 'Solar Standard, Sun-Priestess')!;
    const walkedIn = (warned: boolean): string[] => {
      const bed = laid(p, true, false);
      const turn = loopBound(bed, p.heading);
      do { turn(); bed.step(); } while (bed.bag().zone === null);
      const z = bed.bag().zone!;
      const ally = bed.state.enemies.find((o) => o.form === 'regular')!;
      expect(bed.bag().rallied, 'the ally of the setup is linked').toEqual([ally.id]);
      expect(z.targets, 'the zone has room').toBeGreaterThan(bed.bag().rallied.length);
      expect(bed.state.due.bossWarning, 'no warning before').toBeNull();
      if (warned) bed.state.due.bossWarning = FIRST_FIGHT;
      // The ally's place mirrored through the staff: as near the staff as the ally, so inside the zone.
      bed.regular(z.x - (ally.pos.x - z.x), z.y - (ally.pos.y - z.y));
      return stepped(bed);
    };
    expect(walkedIn(false), 'with no warning the zone links him').toContain(LINK);
    expect(walkedIn(true), 'with the warning due').toEqual([]);
  }, LIMIT_MS);

  // THE LINKED BODY OUT OF THE ZONE (the same row; floor reader 8's read of Dec 15, 2026, 12:31 PM MT): the same tending lets go a linked regular that stands out of the zone and says the snap (l.275: "links break if a regular leaves"). On the tick the warning falls due it says nothing: the links are the withdrawal's.
  it('a planted zone says the snap of a linked regular that stands out of it with no warning, and says nothing of him on the tick the warning falls due', () => {
    const p = PLAYS.find((x) => x.heading === 'Solar Standard, Sun-Priestess')!;
    const leftOut = (warned: boolean): string[] => {
      const bed = laid(p, true, false);
      const turn = loopBound(bed, p.heading);
      do { turn(); bed.step(); } while (bed.bag().zone === null);
      const z = bed.bag().zone!;
      const ally = bed.state.enemies.find((o) => o.form === 'regular')!;
      expect(bed.bag().rallied, 'the ally of the setup is linked').toEqual([ally.id]);
      expect(bed.state.due.bossWarning, 'no warning before').toBeNull();
      if (warned) bed.state.due.bossWarning = FIRST_FIGHT;
      // The ally taken along the line from the staff through him, the zone's reach farther: out of the zone.
      const far = Math.hypot(ally.pos.x - z.x, ally.pos.y - z.y);
      expect(far, 'the ally stands off the staff').toBeGreaterThan(0);
      ally.pos = { x: ally.pos.x + ((ally.pos.x - z.x) / far) * z.r, y: ally.pos.y + ((ally.pos.y - z.y) / far) * z.r };
      return stepped(bed);
    };
    expect(leftOut(false), 'with no warning the snap is said').toContain(MOMENT);
    expect(leftOut(true), 'with the warning due').toEqual([]);
  }, LIMIT_MS);

  it.each([false, true])('veteran %s: the touch the module gives him is taken away by the hand on the tick the warning falls due, between cards and as a card would begin', (veteran) => {
    const stands: string[] = [];
    const touches: string[] = [];
    for (const p of PLAYS) {
      for (const ready of [false, true]) {
        const where = `${p.heading}, ${ready ? 'as the card would begin' : 'between cards'}`;
        // The control: with no warning the touch the module gave stands through the hand's think.
        const plain = laid(p, ready, veteran);
        plain.e.contact = true;
        plain.step();
        if (plain.e.contact) stands.push(where);
        else continue;
        const bed = laid(p, ready, veteran);
        bed.e.contact = true;
        bed.state.due.bossWarning = FIRST_FIGHT;
        bed.step();
        if (bed.e.contact) touches.push(where);
      }
    }
    expect(stands.length, 'plays on whose tick the touch stands with no warning').toBeGreaterThan(0);
    expect(`on ${touches.length} of ${stands.length}${touches.length > 0 ? `; the first: ${touches[0]!}` : ''}`).toBe(`on 0 of ${stands.length}`);
  }, LIMIT_MS);
});
