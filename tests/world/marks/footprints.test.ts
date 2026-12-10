// The ends of a lane against the data's footprints (the lead's mail of Dec 3, 2026, 8:22 AM MT: "one test in
// your folder that reads the cards of src/data ... and is red on the first box footprint whose kind is not
// none, lane or stampede, with the card named in its message"). The data names each footprint's term and
// its shape in the plan's word (src/data/attack-cards: `terms`, and each card's marks). The painter's
// answer for a kind is read from the same terms (paint.ts, shapesOf): here every term and every card of the
// data is held against it, so that a footprint of a shape the painter has no answer for is met here first.
import { describe, expect, it, vi } from 'vitest';
import { attackCards, type AttackMark, type AttackMarkShape } from '../../../src/data/index';
import { NEUTRAL_WORDS, ROUND_SHAPE, patchWord, shapesOf, squareEnded } from '../../../src/world/marks/paint';
import { CHEVRON, DIVE, FUSE, PATCH, SHOCK_TICKS, SWEEP, TEETH } from '../../../src/world/marks/numbers';
import type { MarkKind } from '../../../src/world/marks/seam';
import { markFamilyOf } from '../../../src/sim/contract/marks';
import { READ_LIMIT_MS } from './limits';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: READ_LIMIT_MS });

// Every kind of the rules' Hazard.mark: a kind the contract gains is red at tsc until it stands here.
// The four neutral families (the contract's R71, NEUTRAL_MARK_KINDS: spark, aura, spot, bracket) stand here
// from MARKS 15 on, on a base whose contract has them and on one that has not yet (the second half of the
// type lets a word ahead of the contract stand; the first still asks every kind the contract has).
// `patch` and `fuse` (the contract builder's mail of Dec 5, 2026, 7:09 AM MT: the words the MAKER of a hazard
// writes in Hazard.mark.kind, joining DANGER_MARK_KINDS in round T48) stand here ahead of the contract, by
// the same second half of the type.
// `chevrons` (the contract builder's mail of Dec 5, 2026, 9:11 PM MT: the last word of DANGER_MARK_KINDS on
// agent/contract-t50 e8803bd6, for round T50; the lead's row of 5:15 PM MT: "the makers of a lane print
// Hazard.mark chevrons") stands here the same way, ahead of the contract on a base that has it not yet.
// RED FIRST, 9:13 PM MT, with the row alone: 1 failed of 5 ("the kind chevrons: expected [] to have a length
// of 1"): the word is a dress word (below), and stood in no list of them.
// `sweep` and `sweep.against` (the contract builder's mail of Dec 6, 2026, 4:14 AM MT: the two words right
// behind `cone` in DANGER_MARK_KINDS on his tree for round T52; the lead's ruling of 3:15 AM MT, point 3: "the
// cone's item carries the mark word and the rules write it from the turn they hold") stand here the same way.
// RED FIRST, 4:15 AM MT, with the row alone: 1 failed of 6 ("the kind sweep: expected [] to have a length of 1").
// `teeth` (the contract builder's mail of Dec 6, 2026, 5:30 AM MT: the word right behind `stampede` in
// DANGER_MARK_KINDS on agent/contract-t52 47411030, for round T52; the lead's ruling of 5:23 AM MT: "THE WORD
// teeth IS WIRED, T52: the contract builder names the word and its place on a lane's telling; the lords
// builder writes it for Castellan Vane's Pike Wall alone") stands here the same way. RED FIRST, 5:35 AM MT, on
// the merge of the contract's tree, with the row alone: 1 failed of 7 ("the kind teeth: expected [] to have a
// length of 1").
// `patch.cross` (the contract builder's mail of Dec 6, 2026, 7:43 AM MT: the word behind `fuse` in
// DANGER_MARK_KINDS on agent/contract-t52 2d41bd8e, for round T52; the lead's ruling of 7:41 AM MT as he
// mailed it: the Hex-Cross Root Glyph's own word, of the patch's family) stands here the same way.
// RED FIRST, 7:49 AM MT, with the row alone (456dd4a3): 1 failed of 7 ("the kind patch.cross: expected [] to
// have a length of 1").
// `sweep.beam`, `sweep.head`, `sweep.against.head`, `cone.front` and `ring.front` (the contract builder's mails
// of Dec 6, 2026, 10:25 and 10:29 AM MT: the five words of R-SWEEP-3, R-SWEEP-4 and the front in
// DANGER_MARK_KINDS on agent/contract-t53, for round T53; the lead's order of 10:16 AM MT) stand here the same
// way, ahead of the contract. RED FIRST, 10:30 AM MT, with the row alone: 1 failed of 9 ("the kind sweep.beam:
// expected [] to have a length of 1").
// `dive` (the lead's ruling of Dec 9, 2026, 10:08 AM MT, point 1: "YES, dive; the contract builder adds it to
// DANGER_MARK_KINDS"; his order of 10:17 AM MT: "lay the key dive in that KINDS ... The word will stand right
// behind ring.front in the contracts list") stands here the same way, ahead of the contract: with the word
// in the contract's list and no key here tsc is red at this line (TS2322, the contract builder's measure of
// 10:14 AM MT). RED FIRST, 10:19 AM MT, with the row alone: 1 failed of 10 ("the kind dive: expected [] to
// have a length of 1"): the word is a dress word (below), and stood in no list of them.
// `ticks` (the lead's mp31 of Dec 9, 2026, 2:55 PM MT, point 1: "YES to PICK 78 (a), the word ticks, as dive
// was ruled: ordered of the contract builder into DANGER_MARK_KINDS (ct33)"; the contract builder's mail of
// 3:05 PM MT: the word right behind `dive`, a family of its own with no front, and his ask that the key and
// the dress word be laid here AHEAD of the contract, so that the one head is green by tsc) stands here the
// same way. RED FIRST, 3:08 PM MT, with the row alone: 1 failed of 11 ("the kind ticks: expected [] to have
// a length of 1"; out/work/marks/a3/ticks-red.log).
// The four auras that say which they are (`aura.howl`, `aura.toll`, `aura.sun`, `aura.chime`: MARKS 204; the
// contract builder's f3aa72e1 of Dec 9, 2026, 10:35 PM MT, on agent/door-cover, and his measure of it: "tsc
// at tests/world/marks/footprints.test.ts l.62 (KINDS lacks the four keys)") stand here the same way, AHEAD
// of the contract: neutral families (NEUTRAL_WORDS of paint.ts holds them), so no footprint of the data
// words them and the looks answer for them (tests/world/marks/aura-words.test.ts).
const KINDS: Record<MarkKind, true> & Record<string, true> = {
  none: true, cone: true, lane: true, ring: true, boltLine: true, fissure: true, clamp: true, stampede: true,
  spark: true, aura: true, spot: true, bracket: true,
  'aura.howl': true, 'aura.toll': true, 'aura.sun': true, 'aura.chime': true,
  patch: true, fuse: true,
  chevrons: true,
  sweep: true, 'sweep.against': true,
  teeth: true,
  'patch.cross': true,
  'sweep.beam': true, 'sweep.head': true, 'sweep.against.head': true, 'cone.front': true, 'ring.front': true,
  dive: true,
  ticks: true,
};
/** The neutral families: no footprint of the data's attack cards words them; the looks answer for them. */
const neutralWord = (k: string): boolean => (NEUTRAL_WORDS as readonly string[]).includes(k);
/**
 * The maker's words that DRESS a danger mark and name no footprint of their own. Two dress a round mark:
 * `patch`, a ring that lies on as caltrops (card M3), and `fuse`, the Great Barrel's ring with its fuse
 * marks (card Bo4). The attack cards word the ring under them, never the dress: no term of the data holds
 * either word, so neither has a shape here and neither is a lane with ends. One dresses a LANE: `chevrons`,
 * a Charge lane whose tell wears way A's travelling chevrons (game-plan/ENEMIES-behaviours.md l.48, l.131).
 * The cards word the Charge lane under it; no term holds the word; and a lane that carries it keeps the
 * Charge lane's square ends (the test after the last). Two dress a CONE: `sweep` and `sweep.against`, a cone whose blade crosses
 * it, with the state's growing angle or against it (game-plan/ENEMIES-lords.md l.64, l.108): its tell wears
 * the swept edge in the crescent's place (sweep.ts). The cards word the cone under them; no term holds
 * either; and a cone that carries one is read as the cone is (the test before the last). One dresses a
 * STAMPEDE lane: `teeth`, Castellan Vane's Pike Wall, whose tell wears teeth behind its fill
 * (game-plan/ENEMIES-lords.md l.86; teeth.ts). The card words the Stampede lane under it; no term holds the
 * word; and a lane that carries it keeps the Stampede lane's ends (the test before the last). A third dresses a
 * ROUND mark: `dive`, the Landing ring of a Flier's Dive, whose tell wears one break at its foot and a turning
 * pair inside its rim (game-plan/ENEMIES-behaviours.md l.50; dive.ts; numbers.ts, DIVE.word). The cards word
 * the ring under it; no term holds the word; and a ring that carries it is read as the ring is (the test
 * before the last). A fourth dresses a ROUND mark too: `ticks`, a Shockwave ring drawn as its full path (the
 * Ogre's Quake Stomp), whose tell wears way A's ticks that run outward along the band
 * (game-plan/ENEMIES-bosses.md l.280; shock.ts; numbers.ts, SHOCK_TICKS.word). The cards word the ring
 * under it; no term holds the word; and a ring that carries it is read as the ring is (the last test).
 * THE PAINTER'S OWN WORDS (numbers.ts, PATCH.word,
 * FUSE.word and CHEVRON.word; tied Dec 5, 2026, 8:48 AM MT, for T48, where the two words become the contract's and the scene
 * hands them): the list is read from the painter, and KINDS above still types the two as the maker writes
 * them, so a painter that listens for another word than the maker's is red here ("the painter listens for
 * the maker's two words").
 */
/** The words the painter listens for by name, read from the painter (numbers.ts). */
/**
 * The sweep's pointed words, as the maker writes them (DANGER_MARK_KINDS, from T53): the cone whose strike
 * is a beam (F1) and the two whose strike is a head, with the growing angle and against it (A6). The painter
 * reads each from its parts (sweep.ts; numbers.ts, SWEEP.asAgainst, SWEEP.asBeam, SWEEP.asHead).
 */
const SWEEP_POINTED: readonly string[] = [`${SWEEP.word}.${SWEEP.asBeam}`, `${SWEEP.word}.${SWEEP.asHead}`, `${SWEEP.word}.${SWEEP.asAgainst}.${SWEEP.asHead}`];
const SWEEP_WORDS: readonly string[] = [SWEEP.word, `${SWEEP.word}.${SWEEP.asAgainst}`, ...SWEEP_POINTED];
const PAINTED_DRESS: readonly string[] = [PATCH.word, FUSE.word, CHEVRON.word, SWEEP.word, `${SWEEP.word}.${SWEEP.asAgainst}`, TEETH.word, ...SWEEP_POINTED, DIVE.word, SHOCK_TICKS.word];
/**
 * The word of the patch's family that dresses a round mark, as the maker writes it (src/sim/contract/types.ts,
 * DANGER_MARK_KINDS, from T52): `patch.cross`, the Hex-Cross Root Glyph. The cards word the ring under it; no
 * term holds the word; the painter asks the family and no pointed word by name (paint.ts, patchWord).
 */
const PATCH_DRESS: readonly string[] = ['patch.cross'];
/**
 * The words of the FRONT, as the maker writes them (DANGER_MARK_KINDS, from T53): a cone and a ring whose
 * strike hurts in a part of the told mark (`part`). The cards word the cone and the ring under them; no term
 * holds either; the painter asks the family (markFamilyOf) and paints the whole mark to the last live tick
 * until the front is built (NOT BUILT here: no painter of the marks reads `part.inner` or `part.outer`).
 */
const FRONT_DRESS: Readonly<Record<string, string>> = { 'cone.front': 'cone', 'ring.front': 'ring' };
const DRESS_WORDS: readonly string[] = [...PAINTED_DRESS, ...PATCH_DRESS, ...Object.keys(FRONT_DRESS)];
const dressWord = (k: string): boolean => DRESS_WORDS.includes(k);
const kinds = Object.keys(KINDS) as MarkKind[];

/** The ends of each shape the plan words: a rectangle's are square, a line's are round, the others have none. */
const ENDS = { lane: 'square', box: 'square', strip: 'square', line: 'round', cone: 'none', ring: 'none' } satisfies Record<AttackMarkShape, 'square' | 'round' | 'none'>;

/** The kinds whose words a term holds. */
const kindsOf = (term: string): MarkKind[] => kinds.filter((k) => shapesOf(k).length > 0 && ` ${term.toLowerCase()} `.includes(` ${k.replace(/[A-Z]/g, (c) => ` ${c.toLowerCase()}`)} `));

describe('the ends of a lane against the footprints of the data', () => {
  it('the data words every shape the test knows, and `line` is the round one', () => {
    expect([...attackCards.shapes].sort()).toEqual(Object.keys(ENDS).sort());
    expect(ENDS[ROUND_SHAPE]).toBe('round');
    for (const t of attackCards.terms) expect(Object.keys(ENDS), `the term ${t.term}`).toContain(t.shape);
  });

  it('every kind but `none`, a neutral family and a dress word has one shape in the data', () => {
    // A neutral family is no danger mark and no attack card words it: its answer is a form of the broken
    // mark (paint.ts, brokenMark; tests/world/marks/looks.test.ts asks each of the four), not a shape here.
    for (const k of kinds) expect(shapesOf(k), `the kind ${k}`).toHaveLength(k === 'none' || neutralWord(k) || dressWord(k) ? 0 : 1);
    // A dress word stands in the list of kinds, and no term of the data words it (else it had a shape of its own).
    for (const w of DRESS_WORDS) {
      expect(kinds as string[], `the dress word ${w}`).toContain(w);
      for (const t of attackCards.terms) expect(kindsOf(t.term) as string[], `the term ${t.term}`).not.toContain(w);
    }
    for (const w of NEUTRAL_WORDS) expect(kinds as string[], `the neutral family ${w}`).toContain(w);
  });

  it('the painter listens for the maker\'s words: PATCH.word is `patch`, FUSE.word is `fuse`, CHEVRON.word is `chevrons`, SWEEP.word is `sweep` and with SWEEP.asAgainst `sweep.against`, TEETH.word is `teeth`, DIVE.word is `dive`, SHOCK_TICKS.word is `ticks`, and the three pointed words of the sweep with SWEEP.asBeam and SWEEP.asHead, eleven words and no two alike', () => {
    // The words as the maker of a hazard writes them (KINDS, typed above from the contract builder's mails).
    const MAKERS: Record<string, true> = { patch: true, fuse: true, chevrons: true, sweep: true, 'sweep.against': true, teeth: true, 'sweep.beam': true, 'sweep.head': true, 'sweep.against.head': true, dive: true, ticks: true };
    expect(Object.keys(MAKERS).length).toBe(11);
    expect([...PAINTED_DRESS].sort()).toEqual(Object.keys(MAKERS).sort());
    expect(new Set(DRESS_WORDS).size).toBe(DRESS_WORDS.length);
    for (const w of DRESS_WORDS) expect(KINDS[w], `the word ${w}`).toBe(true);
  });

  it('every term with ends has a kind', () => {
    for (const t of attackCards.terms) if (ENDS[t.shape] !== 'none') expect(kindsOf(t.term), `the term ${t.term} (${t.shape}) has no kind of Hazard.mark`).not.toHaveLength(0);
  });

  it('every card\'s footprint is painted with the ends its shape has: a box and a strip square, a line round', () => {
    const marks = (c: { marks: AttackMark[]; eliteMarks?: AttackMark[] }): AttackMark[] => [...c.marks, ...(c.eliteMarks ?? [])];
    let held = 0;
    for (const card of attackCards.cards) {
      for (const m of marks(card.groundMark)) {
        const ends = ENDS[m.shape];
        if (ends === 'none') continue;
        for (const k of kindsOf(m.term)) {
          expect(squareEnded(k), `the card "${card.card}" (${card.set}, ${card.file}) lays a ${m.term}, a ${m.shape}: the kind ${k} must be painted ${ends}`).toBe(ends === 'square');
          held++;
        }
        expect(kindsOf(m.term), `the card "${card.card}" (${card.set}) lays a ${m.term} that no kind of Hazard.mark names`).not.toHaveLength(0);
      }
    }
    expect(held).toBeGreaterThan(0);
  });

  it('a lane that carries `chevrons` keeps the Charge lane\'s ends: square, as the kind `lane` is painted', () => {
    // The word takes the place of `lane` in Hazard.mark.kind (the scene hands the kind on as the row's mark):
    // were its ends another's, the footprint would change with the dress.
    expect(shapesOf('lane')).toEqual(['lane']);
    expect(ENDS.lane).toBe('square');
    expect(squareEnded('lane')).toBe(true);
    expect(squareEnded(CHEVRON.word)).toBe(squareEnded('lane'));
  });

  it('a cone that carries `sweep`, `sweep.against` or one of the sweep\'s three pointed words is read as the kind `cone` is: a shape with no ends, and no round one', () => {
    // The word takes the place of `cone` in Hazard.mark.kind: were it read as a round-ended line, a painter
    // that asks the ends of a row's mark would change the footprint with the dress.
    expect(shapesOf('cone')).toEqual(['cone']);
    expect(ENDS.cone).toBe('none');
    for (const w of SWEEP_WORDS) {
      expect(KINDS[w], `the word ${w}`).toBe(true);
      expect(markFamilyOf(w), `the word ${w}`).toBe(SWEEP.word);
      expect(squareEnded(w), `the word ${w}`).toBe(squareEnded('cone'));
    }
  });

  it('a mark that carries `cone.front` or `ring.front` is of the cone\'s or the ring\'s family and is read as that kind is: its shape, its ends', () => {
    for (const [w, family] of Object.entries(FRONT_DRESS)) {
      expect(KINDS[w], `the word ${w}`).toBe(true);
      expect(markFamilyOf(w), `the word ${w}`).toBe(family);
      expect(shapesOf(family), `the family ${family}`).toHaveLength([family].length);
      expect(squareEnded(w), `the word ${w}`).toBe(squareEnded(family));
      expect(patchWord(w), `the word ${w}`).toBe(false);
    }
  });

  it('a round mark that carries `patch.cross` is of the patch\'s family and is read as `patch` is: no lane, no ends', () => {
    for (const w of PATCH_DRESS) {
      expect(KINDS[w], `the word ${w}`).toBe(true);
      expect(patchWord(w), `the word ${w}`).toBe(true);
      expect(squareEnded(w), `the word ${w}`).toBe(squareEnded(PATCH.word));
      expect(shapesOf(w as MarkKind), `the word ${w}`).toEqual(shapesOf(PATCH.word as MarkKind));
    }
    expect(patchWord(PATCH.word)).toBe(true);
    for (const w of [SWEEP.word, `${SWEEP.word}.${SWEEP.asAgainst}`, TEETH.word, FUSE.word, CHEVRON.word, 'none']) expect(patchWord(w), `the word ${w}`).toBe(false);
  });

  it('a lane that carries `teeth` keeps the Stampede lane\'s ends: square, as the kind `stampede` is painted', () => {
    // The word takes the place of `stampede` in Hazard.mark.kind on the Pike Wall's two rows: were its ends
    // another's, the footprint would change with the dress.
    expect(shapesOf('stampede')).toEqual(['lane']);
    expect(ENDS.lane).toBe('square');
    expect(squareEnded('stampede')).toBe(true);
    expect(squareEnded(TEETH.word)).toBe(squareEnded('stampede'));
  });

  it('a round mark that carries `dive` is read as the kind `ring` is: a shape with no ends, no patch, and a family of its own word', () => {
    // The word takes the place of `ring` in Hazard.mark.kind on the Landing ring of a Flier's Dive: were it
    // read as a round-ended line or as a patch, the footprint would change with the dress.
    expect(KINDS[DIVE.word]).toBe(true);
    expect(shapesOf('ring')).toEqual(['ring']);
    expect(ENDS.ring).toBe('none');
    expect(squareEnded(DIVE.word)).toBe(squareEnded('ring'));
    expect(patchWord(DIVE.word)).toBe(false);
    // No pointed word: the painter asks the word itself (paint.ts, diveOf).
    expect(markFamilyOf(DIVE.word)).toBe(DIVE.word);
  });

  it('a round mark that carries `ticks` is read as the kind `ring` is: a shape with no ends, no patch, and a family of its own word', () => {
    // The word takes the place of `ring` in Hazard.mark.kind on a Shockwave ring drawn as its full path:
    // were it read as a round-ended line or as a patch, the footprint would change with the dress.
    expect(KINDS[SHOCK_TICKS.word]).toBe(true);
    expect(SHOCK_TICKS.word).toBe('ticks');
    expect(squareEnded(SHOCK_TICKS.word)).toBe(squareEnded('ring'));
    expect(patchWord(SHOCK_TICKS.word)).toBe(false);
    // No pointed word: the painter asks the word itself (paint.ts, ticksOf).
    expect(markFamilyOf(SHOCK_TICKS.word)).toBe(SHOCK_TICKS.word);
  });
});
