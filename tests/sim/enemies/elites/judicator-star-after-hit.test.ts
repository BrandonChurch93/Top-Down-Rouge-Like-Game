// The veteran Judicator's 45-Degree Star-Turn after a Cross that LANDED (game-plan/ENEMIES-elites.md l.521, the
// Cross's Strike: "all four 2.60 L by 0.65 L cardinal arms burst simultaneously for Heavy once"; l.525, its
// Changes: "after S4, if rider stays inside 2.60 L and safe route holds, Judicator twists the buried halberd 45
// degrees clockwise to project a fresh 0.95 s tell (4 Wind-up keys) on the four diagonal arms (NE/SE/SW/NW,
// 2.40 L by 0.60 L each, Hit once, 4 Strike keys) before his 0.85 s unguarded Recovery").
//
// THE FAULT (found by the team of Land 8 in a ride of LA8.6, Dec 9, 2026, 4:10 PM MT; their
// tests/lands/la8/judicator-ride.test.ts): the Cross's four arms share one hit, and so do the Star-Turn's four,
// and the two acts carried ONE number for it. The rider keeps a group spent once a hit of it landed (the
// contract's H2, src/sim/contract/types.ts, Hazard.group: "a mark laid under the same number after the hit
// landed is spent from its first tick"), and this hand keeps its own count beside it (./play.ts, `tend`: "its
// group lands once"). So a Cross that hit the rider spent the Star-Turn on the tick it was laid: its tell was
// said and nothing stood, nothing struck. The trims' own tests (./trims.test.ts) ride a bed with no rider to
// be hit and did not see it. "Heavy once" and "Hit once" are two hits, one of each act.
//
// Every place and time below is made of the card's and the trim's own numbers, read by their keys.
import { describe, expect, it } from 'vitest';
import { eliteTrimClass, eliteTrimNumber, enemyCards } from '../../../../src/data/index';
import { cardsOfElite, eliteNumber } from '../../../../src/sim/enemies/elites/index';
import { half, makeEliteBed, polar, runOut, start } from './bed';

/**
 * The time limit of one test of this file, in the machine's milliseconds: a limit of the test's own and no
 * number of the game (the lead's rule of Dec 4, 2026: none stands on vitest's own). PICK (no line of the plan;
 * the bed is no real loop and reads no pack): the least the rule names for a reader.
 */
const LIMIT_MS = 60_000;

const ELITES = [
  'Alpha Dire Wolf', 'Armillary Countess', 'Bile-Belly Troll', 'Blizzard Caller', 'Brimstone Warlock', 'Chime Caller',
  'Coven Mire-Witch', 'Dread Champion', 'Elder Briar Witch', 'Frost Giant Jarl', 'Houndmaster', 'Huntsman of the Glade',
  'Ironclad Captain', 'Judicator of the Gate', 'Obsidian Scarab-Guard', 'Sun-Priestess',
];
const JUDICATOR = 'Judicator of the Gate';
const CROSS = 'Judgement Halberd-Cross, Judicator of the Gate';
/** No group: a mark that is its own hit (./cards.ts, Mark.group). */
const OWN = 0;
/** The plan's file of the elites' cards, as the data names it. */
const PLAN = 'game-plan/ENEMIES-elites.md';
/** The cards the plan heads with an elite's name ("<card>, <elite>"), counted off the data: each trim of his holds them all. */
const planned = (elite: string): number => enemyCards.filter((c) => c.file === PLAN && c.heading.endsWith(`, ${elite}`)).length;

describe('the groups of one hit, act by act (the contract\'s H2; ENEMIES-elites.md l.521, l.525)', () => {
  it('no act of a card lays a hurting mark under a group of one hit that an earlier act of that card laid one under: every elite, plain and veteran', () => {
    const shared: string[] = [];
    /** The cards read, trim by trim. */
    const read = new Map<string, number>();
    for (const elite of ELITES) {
      for (const veteran of [false, true]) {
        const trim = `${elite}${veteran ? ' (veteran)' : ''}`;
        const bed = makeEliteBed(elite, false, veteran);
        const cards = cardsOfElite((s) => bed.ctx.ticks(s), bed.data.stepHz, elite, veteran);
        for (const card of cards) {
          read.set(trim, (read.get(trim) ?? 0) + 1);
          const before = new Set<number>();
          card.acts.forEach((act, at) => {
            const mine = new Set(act.marks.filter((m) => m.cls !== null && m.group !== OWN).map((m) => m.group));
            for (const g of mine) if (before.has(g)) shared.push(`${card.heading}${veteran ? ' (veteran)' : ''}: act ${at} lays under group ${g} of an act before it`);
            for (const g of mine) before.add(g);
          });
        }
      }
    }
    // Both trims of every elite were read whole: each holds the cards the plan heads with his name, counted off the
    // data. Held trim by trim (the keeper's row O4149: a sum over all the trims let a read of the plain half alone
    // through, and the line below then held no veteran).
    const short = ELITES.flatMap((elite) => [elite, `${elite} (veteran)`].filter((trim) => read.get(trim) !== planned(elite)));
    expect(short, 'the trims whose cards were not all read').toEqual([]);
    expect(shared).toEqual([]);
  }, LIMIT_MS);

  /**
   * One ride of the veteran's Cross on the bed with the real rider (a hit that lands is taken, and its group is
   * spent as the rider spends it). He stands on the eastern arm, inside the card's range and the trim's reach; once
   * the Cross has landed he either steps onto a diagonal arm ("teaching one crisp step" the other way) or stays.
   */
  const ride = (steps: boolean) => {
    const n = (key: string): number => eliteNumber(CROSS, key);
    const t = (key: string): number => eliteTrimNumber(JUDICATOR, key);
    const bed = makeEliteBed(JUDICATOR, true, true);
    const r = { x: half(Math.min(n('range_L'), t('trimWithin_L'))), y: 0 };
    bed.rider(r.x, r.y);
    const at = start(bed, CROSS);
    const card = bed.cards[at]!;
    const own = card.acts[0]!.marks.length;
    const trimAct = card.acts[card.acts.length - 1]!;
    /** Each mark of the ride: the ticks it was first and last seen unspent and how many, the first it was seen live (-1: never). */
    const marks = new Map<number, { first: number; last: number; stood: number; live: number; liveAt: number; endAt: number; cls: string }>();
    let moved = false;
    const seen = runOut(bed, at, () => {
      const tick = bed.state.clock.tick;
      for (const h of bed.hazards()) {
        if (h.phase === 'spent') continue;
        const was = marks.get(h.id) ?? { first: tick, last: tick, stood: 0, live: -1, liveAt: h.liveAt, endAt: h.endAt, cls: h.class };
        was.last = tick;
        was.stood += 1;
        if (h.phase === 'live' && was.live < 0) was.live = tick;
        marks.set(h.id, was);
      }
      if (steps && !moved && bed.hits.length > 0) {
        moved = true;
        const p = polar(half(Math.min(t('trimReach_L'), t('trimWithin_L'))), t('trimTurn_deg'));
        bed.rider(bed.e.pos.x + p.x, bed.e.pos.y + p.y);
      }
    });
    const all = [...marks.values()];
    const cross = all.slice(0, own);
    const star = all.slice(own);
    // The Cross landed, once, for the card's own class.
    expect(bed.hits.length, 'hits landed in the whole card').toBeGreaterThan(0);
    expect(bed.hits[0]!.class).toBe(cross[0]!.cls);
    expect(bed.hits.filter((h) => h.class === cross[0]!.cls).length, 'the Cross is one hit').toBe(1);
    // The Star-Turn was told: four arms of the trim's class, after the Cross, each standing unspent its whole tell,
    // tick by tick from the one it is laid to the last before it goes live, the trim's tell long.
    expect(star.length, 'the Star-Turn\'s arms that stood on a tick').toBe(trimAct.marks.length);
    const tell = bed.ctx.ticks(t('trimTell_s'));
    for (const s of star) {
      expect(s.cls).toBe(eliteTrimClass(JUDICATOR));
      expect(s.first).toBeGreaterThan(bed.hits[0]!.tick);
      expect(s.liveAt - s.first, 'the trim\'s tell').toBe(tell);
      expect(s.last, 'it stands unspent to the last tick of its tell').toBeGreaterThanOrEqual(s.liveAt - 1);
      expect(Math.min(s.stood, tell), 'the ticks of its tell it stood unspent').toBe(tell);
    }
    const starHits = bed.hits.filter((h) => h.tick > bed.hits[0]!.tick);
    const recovery = seen.end - Math.max(...star.map((s) => s.endAt));
    return { star, starHits, recovery, trimRecovery: bed.ctx.ticks(t('trimRecovery_s')), trimClass: eliteTrimClass(JUDICATOR) };
  };

  it('a veteran\'s Cross lands on the rider, he steps onto a diagonal: the Star-Turn\'s four arms stand through their tell and land their own one hit on the tick the tell ends', () => {
    const { star, starHits, recovery, trimRecovery, trimClass } = ride(true);
    // "Hit once": one hit of the trim's class, on the first live tick; the hit spends the four arms with it (H2).
    expect(starHits.map((h) => h.class)).toEqual([trimClass]);
    expect(starHits[0]!.tick).toBe(star[0]!.liveAt);
    // And the card ends in the trim's recovery, counted from the Star-Turn's strike.
    expect(recovery, 'the trim\'s recovery').toBe(trimRecovery);
  }, LIMIT_MS);

  it('a veteran\'s Cross lands on the rider, he stays on the cardinal arm between two diagonals: the Star-Turn\'s four arms go live on the tick their tell ends, stand their whole strike and land no hit', () => {
    const { star, starHits, recovery, trimRecovery } = ride(false);
    for (const s of star) {
      expect(s.live, 'it goes live on the tick its tell ends').toBe(s.liveAt);
      expect(s.last, 'it stands to the last tick of its strike').toBe(s.endAt - 1);
    }
    expect(starHits, 'the star\'s hits on a rider who stands between its arms').toEqual([]);
    expect(recovery, 'the trim\'s recovery').toBe(trimRecovery);
  }, LIMIT_MS);
});
