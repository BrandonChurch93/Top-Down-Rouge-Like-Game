// ROW O1738 (the keeper's list; the marks' painter's ask of Dec 9, 2026, 10:08 PM MT; the lead's el57 of Dec
// 12, 2026, 6:11 AM MT: "O1738, the four aura words: YES, your pick: ... the failing test first, then the four
// words, a mover on a name of its own").
// The contract holds four words of the aura's family beside the plain 'aura' (src/sim/contract/types.ts,
// NEUTRAL_MARK_KINDS): "'aura.howl', 'aura.toll', 'aura.sun', 'aura.chime' ...: the aura of one card each,
// where the plan dresses it otherwise than the Captain's \"Broken warm bone-gold circle\"
// (game-plan/ENEMIES-elites.md l.43), each by its card's Tell in that file. 'aura.howl': l.120, the Alpha Dire
// Wolf's ...; 'aura.toll': l.207, the Coven Mire-Witch's ...; 'aura.sun': l.273, the Sun-Priestess's ...;
// 'aura.chime': l.552, the Chime Caller's ... Its MAKER writes it in place of 'aura', on that card alone; the
// plain 'aura' stays the Captain's and the War Banner's". And: "a reader that asks whether a mark is an aura
// asks markFamilyOf of marks.ts".
// This file holds the maker to it: which word each of the five rings prints, and that no other card of the
// sixteen elites writes a word of the family. No look is asked: colour, notches, rays and corners are the
// painter's. No number is typed: a size is the card's, read by its key.
import { describe, expect, it } from 'vitest';
import { markFamilyOf, NEUTRAL_MARK_KINDS, neutralMarkStrays } from '../../../../src/sim/contract/index';
import type { Hazard, NeutralMarkKind } from '../../../../src/sim/contract/index';
import { makeEliteBed, PLAYS } from './bed';
import { tellOf } from './looks';

/** This file's own limit: it rides no loop of a land; a bed of the real module for each card, a cast's ticks. */
const LIMIT_MS = 60_000;
/** The word of the family, the plain aura's own. */
const AURA: NeutralMarkKind = 'aura';
/** The five cards whose ring is an aura, each with the contract's word for it (types.ts, as quoted above). */
const WORDS: readonly (readonly [string, NeutralMarkKind])[] = [
  ['Shield-Wall Rally, Ironclad Captain', 'aura'],
  ['Pack Snarl, Alpha Dire Wolf', 'aura.howl'],
  ['Drowned Toll, Coven Mire-Witch', 'aura.toll'],
  ['Solar Standard, Sun-Priestess', 'aura.sun'],
  ['Harmonic Cadence, Chime Caller', 'aura.chime'],
];
const eliteOf = (heading: string): string => heading.slice(heading.indexOf(',') + 1).trim();
const isAura = (h: Hazard): boolean => h.mark !== undefined && markFamilyOf(h.mark.kind) === AURA;
/** The two forms of an elite: plain and veteran. */
const FORMS: readonly boolean[] = [false, true];
/** What the reading says of a roster too short to hold the words. */
const SHORT = 'the roster is too short to hold the words';

describe('ROW O1738: each aura says which it is, by the contract\'s word for its card (ENEMIES-elites.md l.43, l.120, l.207, l.273, l.552)', () => {
  it('the five words are the contract\'s, each of the aura\'s family, and no two cards share one', () => {
    for (const [, word] of WORDS) {
      expect(NEUTRAL_MARK_KINDS).toContain(word);
      expect(markFamilyOf(word)).toBe(AURA);
    }
    expect(new Set(WORDS.map(([, word]) => word)).size).toBe(WORDS.length);
    // Every word of the family the contract holds has its card here.
    expect(NEUTRAL_MARK_KINDS.filter((k) => markFamilyOf(k) === AURA).sort()).toEqual(WORDS.map(([, word]) => word).sort());
  }, LIMIT_MS);

  for (const [heading, word] of WORDS) {
    it(`${heading}: its one ring prints '${word}' from the tell's first tick to the last tick it lies, and no other mark of the cast is of the family`, () => {
      const t = tellOf(heading);
      const rings = t.marks.filter(isAura);
      expect(rings).toHaveLength(1);
      const ring = rings[0]!;
      expect(ring.shape).toMatchObject({ kind: 'circle', r: t.n('reach_L') });
      expect(ring.mark!.kind).toBe(word);
      expect(neutralMarkStrays(ring)).toBe(false);
      // To the tick it is off the ground: the word as written on every tick, and one ring of the family alone
      // among the hazards of this cast.
      const cast = (): Hazard[] => t.bed.hazards().filter((h) => h.card === heading && h.own['form'] !== 'zone');
      for (let tick = t.tellAt; tick < ring.endAt - 1; tick++) {
        t.bed.step();
        const now = cast().filter(isAura);
        expect(now.map((h) => h.id), `the tick ${t.bed.state.clock.tick}`).toEqual([ring.id]);
        expect(now[0]!.mark!.kind).toBe(word);
        expect(neutralMarkStrays(now[0]!)).toBe(false);
      }
      expect(t.bed.state.clock.tick).toBe(ring.endAt - 1);
    }, LIMIT_MS);
  }

  // "anchoring a fixed ground aura zone (radius 3.20 L)" and "bone-gold sun-ring settles on the floor under all
  // danger marks" (l.275); "the 3.20 L gold circle" (l.278). The zone's own hazard is the same card's aura,
  // laid on the tick its tell's ring is off the ground (./sun-priestess.test.ts): it says the same word.
  // PICK of this test (l.275; the contract words the card's Tell, l.273, and names no line of the zone): the
  // planted zone prints the card's word, 'aura.sun', and not the plain one. To undo: this test.
  it('Solar Standard: the planted zone\'s own hazard prints the card\'s word on every tick it lies, one hazard of the family alone', () => {
    const [heading, word] = WORDS.find(([h]) => eliteOf(h) === 'Sun-Priestess')!;
    const t = tellOf(heading);
    const ring = t.marks.filter(isAura)[0]!;
    t.bed.step(ring.endAt - t.tellAt);
    expect(t.bed.state.clock.tick).toBe(ring.endAt);
    const zone = t.bed.bag().zone;
    expect(zone).not.toBeNull();
    const auras = (): Hazard[] => t.bed.hazards().filter((h) => h.phase !== 'spent' && h.card === heading && isAura(h));
    let ticks = 0;
    for (let tick = ring.endAt; tick < zone!.until; tick++) {
      const now = auras();
      expect(now, `the tick ${tick}`).toHaveLength(1);
      expect(now[0]!.id).not.toBe(ring.id);
      expect(now[0]!.own['form']).toBe('zone');
      expect(now[0]!.mark!.kind).toBe(word);
      expect(neutralMarkStrays(now[0]!)).toBe(false);
      t.bed.step();
      ticks += 1;
    }
    expect(ticks).toBe(t.bed.ctx.ticks(t.n('duration_s')) - (ring.endAt - ring.liveAt));
    expect(auras()).toEqual([]);
  }, LIMIT_MS);

  /**
   * The reading of a roster of cards: of every card of every elite it names, plain and veteran, those of WORDS
   * alone hold a mark with a word of the family, each its own; and the roster is long enough to hold them.
   */
  const read = (headings: readonly string[]): void => {
    const elites = [...new Set(headings.map(eliteOf))];
    const want = new Map(WORDS);
    let seen = 0;
    for (const elite of elites) {
      for (const veteran of FORMS) {
        for (const card of makeEliteBed(elite, false, veteran).cards) {
          const words = card.acts.flatMap((a) => a.marks).map((m) => m.neutral).filter((k): k is NeutralMarkKind => k !== undefined && markFamilyOf(k) === AURA);
          expect(words, `${card.heading}${veteran ? ', veteran' : ''}`).toEqual(want.has(card.heading) ? [want.get(card.heading)] : []);
          seen += words.length;
        }
      }
    }
    expect(elites.length * FORMS.length, SHORT).toBeGreaterThan(WORDS.length);
    expect(seen).toBe(WORDS.length * FORMS.length);
  };

  it('on that card alone: of every card of the sixteen elites, plain and veteran, the five alone hold a mark with a word of the family, each its own', () => {
    read(PLAYS.map((p) => p.heading));
  }, LIMIT_MS);

  // THE CONTROL OF THE ROSTER'S LENGTH (the lead's el68 of Dec 12, 2026, 10:44 PM MT: "If a made roster of two
  // shows it in a few lines of test alone, add that control"). No turn of the cure reaches that line: it fails
  // on a short roster alone. Made here: the first elites of WORDS, as many as cannot hold the words in their
  // two forms, every card of theirs right; then one elite more, who can.
  it('THE CONTROL: a made roster too short to hold the words is refused for its length, each card of it being right; one elite longer is not refused for that', () => {
    const few = Math.floor(WORDS.length / FORMS.length);
    const short = WORDS.slice(0, few).map(([heading]) => heading);
    expect(new Set(short.map(eliteOf)).size).toBe(few);
    expect(() => read(short)).toThrow(SHORT);
    const longer = WORDS.slice(0, few + 1).map(([heading]) => heading);
    expect(new Set(longer.map(eliteOf)).size).toBe(few + 1);
    expect(() => read(longer)).not.toThrow(SHORT);
  }, LIMIT_MS);
});
