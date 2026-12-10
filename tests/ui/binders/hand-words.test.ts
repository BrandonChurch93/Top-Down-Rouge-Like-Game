// The words LEVEL UP on a frame of the Level Up moment (kit/addenda/037, rules 7, 11 and 14; the lead's order of
// Dec 6, 2026, 12:16 PM MT: "THE DROP OF THE WORDS: in hand-parts.ts, by the share words and the settings of
// addendum 037 ..., read from the data, no number written in your file"). Walked by the schedule's own frames
// (src/app/hand-moment/stage.ts `stageOf`), so what is held here is what the app will say.
import '../fit/limit-loop';
import { beforeAll, describe, expect, it } from 'vitest';
import { momentData, stageData } from '../../../src/app/hand-moment/data';
import { stageOf } from '../../../src/app/hand-moment/stage';
import type { Stage } from '../../../src/app/hand-moment/stage';
import { settingNumbers } from '../../../src/data/index';
import { ticksOf } from '../../../src/sim/contract/index';
import type { State } from '../../../src/sim/contract/index';
import { each } from '../../../src/ui/bind';
import type { RunUi } from '../../../src/ui/flow';
import { handCards, handHeading, handParts, handWordsDrop, wordsEased } from '../../../src/ui/binders/hand-parts';
import type { CardShare, HandFrame, HandShares, WordsShare } from '../../../src/ui/binders/hand-parts';
import { bind } from '../../../src/ui/binders/level_up';
import type { LayoutElement } from '../../../src/ui/layouts';
import { makeCore, toHand } from '../../app/helpers';
import { carried, composedOf, FAMILIES, G2_READS_FILES_MS, said } from './g2-kit';
import type { Carried } from './g2-kit';

const HAND = 'level_up';
/** The key of the words LEVEL UP (game-plan/GAME-PLAN-text.md, `run.card.title`). */
const TITLE = 'run.card.title';
/** The pin of a piece of the top strip's centre (src/ui/window-rule.ts `PINS`). */
const CENTRE_PIN = 'top';
/** The sizes the words pass through, as the data says them. */
const SIZES = settingNumbers('level_up_heading_scales');
const LEAST = Math.min(...SIZES);
const MOST = Math.max(...SIZES);
const OWN = SIZES[SIZES.length - 1]!;
/** Shares: none, the whole; and how many steps of a share a test walks. Units and the tests' own counts, none of the game's. */
const NONE = 0;
const WHOLE = 1;
const STEPS = 48;
const shares = Array.from({ length: STEPS + 1 }, (_, i) => i / STEPS);
/** Under a hundredth of a unit is no move: the arithmetic's own dust. */
const DUST = 1 / 100;
const X = 0, Y = 1, W = 2, H = 3;

const RESTING: CardShare = { light: WHOLE, rise: WHOLE, pulse: null, fall: NONE };
const atRest = (cards: number): HandShares => ({ cards: Array.from({ length: cards }, () => RESTING), tools: WHOLE, swap: null });
const WORDS_AT_REST: WordsShare = { light: WHOLE, fall: WHOLE, scale: OWN };
/** The schedule's size at a share of the fall: through the sizes in their order, each leg an even share (its PICK P7). */
function evenSize(fall: number): number {
  const last = SIZES.length - WHOLE;
  if (fall >= WHOLE || last === NONE) return OWN;
  const leg = Math.min(Math.floor(fall * last), last - WHOLE);
  return SIZES[leg]! + (SIZES[leg + WHOLE]! - SIZES[leg]!) * (fall * last - leg);
}

interface Laid { at: string; of: Carried; elements: LayoutElement[]; cards: number; heading: LayoutElement[] }
type Rect4 = [number, number, number, number];
const light = (el: LayoutElement): number => (el.hidden === true ? NONE : el.opacity ?? WHOLE);
function sameIn(from: LayoutElement[], to: LayoutElement[], was: LayoutElement): LayoutElement {
  const a = [...each(from)], b = [...each(to)];
  expect(b.length).toBe(a.length);
  return b[a.indexOf(was)]!;
}
/** Where an element stands in the file: its own box and the place of every element it lies in. */
function inFile(elements: readonly LayoutElement[], el: LayoutElement, origin: [number, number] = [NONE, NONE]): Rect4 | null {
  for (const other of elements) {
    const b = other.box ?? [NONE, NONE, NONE, NONE];
    const here: Rect4 = [origin[X]! + b[X]!, origin[Y]! + b[Y]!, b[W]!, b[H]!];
    if (other === el) return here;
    const deeper = other.children === undefined ? null : inFile(other.children, el, [here[X], here[Y]]);
    if (deeper !== null) return deeper;
  }
  return null;
}
const laps = (a: Rect4, b: Rect4): boolean => a[X] < b[X] + b[W] - DUST && b[X] < a[X] + a[W] - DUST && a[Y] < b[Y] + b[H] - DUST && b[Y] < a[Y] + a[H] - DUST;
const midX = (b: Rect4): number => b[X] + b[W] / 2;
const midY = (b: Rect4): number => b[Y] + b[H] / 2;
/** The pieces of the top strip that stay through the moment (rule 7: health, gold, kills and Pause "stay where they are"): pinned, and not of the centre. */
const stays = (elements: readonly LayoutElement[]): LayoutElement[] => elements.filter((el) => el.hidden !== true && el.pin !== undefined && el.pin !== CENTRE_PIN && el.box !== undefined);
const centre = (elements: readonly LayoutElement[]): LayoutElement[] => elements.filter((el) => el.hidden !== true && el.pin === CENTRE_PIN);
/** A frame told its stage alone: the words and the light of the strip's centre. */
const stage = (words: WordsShare | null, mid: number = WHOLE): HandFrame => ({ stage: { words, centre: mid } });

/** The frames of an entrance as the schedule says them, first to last. */
function entrance(reduceMotion: boolean): Stage[] {
  const data = momentData();
  const steps = ticksOf(reduceMotion ? data.reduceMotionInputOpensS : data.inputOpensS);
  // `since` (the cards builder's Moment of his head bf1a49a1, PICK P19: the page steps since the hand's first step;
  // on an entrance it is the step) is said here too, in a moment held by its name, so that the line stands on
  // a head whose Moment asks it and on one whose Moment does not hold it yet (his mail of Dec 6, 2026, 1:33 PM MT).
  return Array.from({ length: steps }, (_, step) => { const moment = { name: 'entrance' as const, step, steps, since: step }; return stageOf(moment, reduceMotion, stageData()); });
}

describe('the words LEVEL UP on a frame of the Level Up moment, by the schedule\'s shares', () => {
  let state: State;
  let ui: RunUi;
  let hands: Laid[];
  /** The hands that lay the words. */
  let worded: Laid[];
  beforeAll(() => {
    const core = makeCore();
    toHand(core);
    state = core.state()!;
    ui = core.ui();
    hands = carried(HAND).flatMap((of) => {
      const bound = structuredClone(of.file.elements);
      bind(bound, { screen: HAND, state, ui, file: of.file });
      return [{ at: `${of.name} as carried`, of, elements: structuredClone(of.file.elements) }, { at: `${of.name} bound`, of, elements: bound }]
        .map((h) => ({ ...h, cards: handCards(h.elements).length, heading: [...each(h.elements)].filter((el) => el.text_key === TITLE && el.hidden !== true) }));
    });
    worded = hands.filter((h) => h.heading.length > 0);
  }, G2_READS_FILES_MS);

  it('finds the words where a hand lays them: the element that says the title, in each of the four shapes', () => {
    for (const h of hands) expect([h.at, handHeading(h.elements)]).toEqual([h.at, h.heading]);
    for (const family of FAMILIES) expect([family, worded.some((h) => h.of.family === family)]).toEqual([family, true]);
    for (const h of worded) expect([h.at, h.heading.length]).toEqual([h.at, WHOLE]);
  }, G2_READS_FILES_MS);

  it('NO STAGE (null or absent) and THE WHOLE (the words at rest, the centre whole): the hand is the very elements given', () => {
    for (const h of hands) {
      const before = structuredClone(h.elements);
      const rest = atRest(h.cards);
      expect([h.at, handParts(h.elements, rest, false, null) === h.elements, handParts(h.elements, rest, false, undefined) === h.elements, handParts(h.elements, rest, false) === h.elements]).toEqual([h.at, true, true, true]);
      expect([h.at, handParts(h.elements, rest, false, stage(WORDS_AT_REST)) === h.elements]).toEqual([h.at, true]);
      // No frame of the parts: no moment is counted, and nothing of a stage is drawn either.
      expect([h.at, handParts(h.elements, null, false, stage(null, NONE)) === h.elements]).toEqual([h.at, true]);
      expect(h.elements, h.at).toEqual(before);
    }
  }, G2_READS_FILES_MS);

  it('NO WORDS: the words are not there and nothing else of the hand is changed', () => {
    for (const h of hands) {
      const before = structuredClone(h.elements);
      const drawn = handParts(h.elements, atRest(h.cards), false, stage(null));
      expect(h.elements, h.at).toEqual(before);
      const want = structuredClone(h.elements);
      for (const el of each(want)) if (el.text_key === TITLE && el.hidden !== true) el.hidden = true;
      expect(drawn, h.at).toEqual(want);
      if (h.heading.length === NONE) expect([h.at, drawn === h.elements]).toEqual([h.at, true]);
    }
  }, G2_READS_FILES_MS);

  it('THE EASING keeps what the schedule asks (its P7): a share from none to the whole that never goes back, a size between the least and the most of the sizes, each size of the list met where its leg ends', () => {
    let was = NONE;
    for (const fall of shares) {
      const eased = wordsEased({ light: WHOLE, fall, scale: evenSize(fall) });
      expect([fall, eased.fall >= was && eased.fall >= NONE && eased.fall <= WHOLE]).toEqual([fall, true]);
      expect([fall, eased.scale >= LEAST - DUST * DUST && eased.scale <= MOST + DUST * DUST]).toEqual([fall, true]);
      expect([fall, eased.light]).toEqual([fall, WHOLE]);
      was = eased.fall;
    }
    const last = SIZES.length - WHOLE;
    SIZES.forEach((size, i) => {
      const fall = last === NONE ? WHOLE : i / last;
      const eased = wordsEased({ light: WHOLE, fall, scale: size });
      expect([i, Math.abs(eased.scale - size) < DUST * DUST]).toEqual([i, true]);
    });
    expect(wordsEased({ light: WHOLE, fall: NONE, scale: SIZES[0]! }).fall).toBe(NONE);
    // At the fall's end the words are the schedule's own: its light and its size, whatever it says them.
    for (const scale of [OWN, LEAST, MOST]) expect(wordsEased({ light: WHOLE / 2, fall: WHOLE, scale })).toEqual({ light: WHOLE / 2, fall: WHOLE, scale });
    // The easing is no even run: somewhere the words are further along than the steps (they fall fast and settle).
    expect(shares.some((fall) => wordsEased({ light: WHOLE, fall, scale: evenSize(fall) }).fall > fall + DUST)).toBe(true);
  });

  // The apps builder's ask of Dec 6, 2026, 2:19 PM MT, for the frame of the effects painter's paint (`words.drop`:
  // "HOW FAR OVER IT THEIR FALL BEGINS", the hand as laid before handParts): the one measure the drop itself uses.
  it('HOW FAR OVER THEIR REST THE FALL BEGINS is told by `handWordsDrop`, in the file\'s units: the very lift of the words where their fall is none; it changes nothing it is given', () => {
    const rose = new Set<string>();
    for (const h of worded) {
      const word = h.heading[0]!;
      const before = JSON.stringify(h.elements);
      const drop = handWordsDrop(h.elements, word);
      expect([h.at, JSON.stringify(h.elements) === before, Number.isFinite(drop) && drop >= NONE]).toEqual([h.at, true, true]);
      const drawn = handParts(h.elements, atRest(h.cards), false, stage({ light: WHOLE, fall: NONE, scale: OWN }));
      const up = midY(inFile(h.elements, word)!) - midY(inFile(drawn, sameIn(h.elements, drawn, word))!);
      expect([h.at, Math.abs(up - (WHOLE - wordsEased({ light: WHOLE, fall: NONE, scale: OWN }).fall) * drop) < DUST]).toEqual([h.at, true]);
      if (drop > DUST) rose.add(h.of.family);
    }
    expect([...rose].sort()).toEqual(expect.arrayContaining([FAMILIES[0], FAMILIES[1]].sort()));
  }, G2_READS_FILES_MS);

  it('THE DROP, by the schedule\'s own frames of an entrance: no words before they begin; then they come down to their rest and never under it, about their own middle, at a size inside the sizes, over no piece of the strip that stays; at its end the element given', () => {
    const frames = entrance(false);
    expect(frames.some((f) => f.words === null)).toBe(true);
    expect(frames[frames.length - 1]!.words).toEqual(WORDS_AT_REST);
    const fell = new Set<string>();
    for (const h of worded) {
      const word = h.heading[0]!;
      const rest = inFile(h.elements, word)!;
      const own = word.size!;
      // A piece the words at rest, at their most, lie on already is the file's own matter and none of the drop's.
      const most: Rect4 = [midX(rest) - rest[W] * MOST / 2, midY(rest) - rest[H] * MOST / 2, rest[W] * MOST, rest[H] * MOST];
      const clear = stays(h.elements).filter((el) => !laps(inFile(h.elements, el)!, most));
      let lift = Number.POSITIVE_INFINITY;
      let began = false;
      frames.forEach((frame, step) => {
        const drawn = handParts(h.elements, atRest(h.cards), false, stage(frame.words));
        const now = sameIn(h.elements, drawn, word);
        if (frame.words === null) { expect([h.at, step, now.hidden, began]).toEqual([h.at, step, true, false]); return; }
        began = true;
        expect([h.at, step, light(now)]).toEqual([h.at, step, light(word) * frame.words.light]);
        const b = inFile(drawn, now)!;
        const size = now.size! / own;
        expect([h.at, step, size >= LEAST - DUST && size <= MOST + DUST]).toEqual([h.at, step, true]);
        expect([h.at, step, Math.abs(b[W] - rest[W] * size) < DUST, Math.abs(b[H] - rest[H] * size) < DUST, Math.abs(midX(b) - midX(rest)) < DUST]).toEqual([h.at, step, true, true, true]);
        const up = midY(rest) - midY(b);
        expect([h.at, step, up >= -DUST && up <= lift + DUST]).toEqual([h.at, step, true]);
        for (const el of clear) expect([h.at, step, el.name, laps(inFile(h.elements, el)!, b)]).toEqual([h.at, step, el.name, false]);
        if (up > DUST) fell.add(h.of.family);
        lift = up;
        if (frame.words.fall >= WHOLE) {
          expect([h.at, step, Math.abs(up) < DUST]).toEqual([h.at, step, true]);
          if (OWN === WHOLE) expect([h.at, step, now === word, drawn === h.elements]).toEqual([h.at, step, true, true]);
        }
      });
      expect([h.at, began]).toEqual([h.at, true]);
    }
    // Where there is room over the words they fall: on the computer and the iPad the hand lays them under the strip.
    expect([...fell].sort()).toEqual(expect.arrayContaining([FAMILIES[0], FAMILIES[1]].sort()));
  }, G2_READS_FILES_MS);

  it('COMPOSED: the words on a frame of their fall are drawn at their frame\'s size in their frame\'s box, with no word of the composer changed', () => {
    const frame = entrance(false).find((f) => f.words !== null && f.words.fall < WHOLE && Math.abs(wordsEased(f.words).scale - OWN) > DUST)!;
    expect(frame).toBeDefined();
    for (const h of worded.filter((w) => w.at.endsWith('bound'))) {
      const word = h.heading[0]!;
      const words = said(word);
      const texts = (elements: LayoutElement[]): { sizePx: number; rect: { width: number; height: number } }[] =>
        composedOf(h.of.file, elements).items.flatMap((item) => (item.kind === 'text' && item.text === words ? [{ sizePx: item.sizePx, rect: item.rect }] : []));
      const before = texts(h.elements);
      const after = texts(handParts(h.elements, atRest(h.cards), false, stage(frame.words)));
      expect([h.at, before.length, after.length]).toEqual([h.at, WHOLE, WHOLE]);
      const grew = wordsEased(frame.words!).scale / OWN;
      expect([h.at, Math.abs(after[0]!.sizePx / before[0]!.sizePx - grew) < DUST, Math.abs(after[0]!.rect.width / before[0]!.rect.width - grew) < DUST]).toEqual([h.at, true, true]);
    }
  }, G2_READS_FILES_MS);

  it('REDUCE MOTION (rule 14: "nothing scales, flies"): on every frame of the calm entrance the words stand in their own box at their own size, by their light alone', () => {
    const frames = entrance(true);
    expect(frames.some((f) => f.words !== null && f.words.light < WHOLE)).toBe(true);
    for (const h of worded) {
      const word = h.heading[0]!;
      for (const frame of frames) {
        const drawn = handParts(h.elements, atRest(h.cards), false, stage(frame.words));
        const now = sameIn(h.elements, drawn, word);
        if (frame.words === null) { expect([h.at, now.hidden]).toEqual([h.at, true]); continue; }
        expect([h.at, frame.words.fall, frame.words.scale]).toEqual([h.at, WHOLE, OWN]);
        const want: LayoutElement = frame.words.light >= WHOLE ? word : { ...word, opacity: (word.opacity ?? WHOLE) * frame.words.light };
        if (OWN === WHOLE) expect(now, h.at).toEqual(want);
        expect([h.at, light(now)]).toEqual([h.at, light(word) * frame.words.light]);
      }
    }
  }, G2_READS_FILES_MS);

  it('THE CENTRE of the top strip (rule 7: it "fades out under the heading"): each piece pinned to the top\'s middle is drawn by the centre\'s light, gone at none, and no other piece is changed', () => {
    let seen = NONE;
    for (const h of hands) {
      const pieces = centre(h.elements);
      seen += pieces.length;
      for (const mid of [NONE, WHOLE / 4, WHOLE / 2, WHOLE]) {
        const drawn = handParts(h.elements, atRest(h.cards), false, stage(WORDS_AT_REST, mid));
        const want = structuredClone(h.elements);
        for (const el of want) {
          if (el.hidden === true || el.pin !== CENTRE_PIN || mid >= WHOLE) continue;
          if (mid <= NONE) el.hidden = true; else el.opacity = (el.opacity ?? WHOLE) * mid;
        }
        expect(drawn, `${h.at} at ${mid}`).toEqual(want);
        if (pieces.length === NONE || mid >= WHOLE) expect([h.at, mid, drawn === h.elements]).toEqual([h.at, mid, true]);
      }
    }
    expect(seen).toBeGreaterThan(NONE);
  }, G2_READS_FILES_MS);

  it('A SHARE THAT IS NONE is a fault said by its name', () => {
    const h = worded[0]!;
    const rest = atRest(h.cards);
    expect(() => handParts(h.elements, rest, false, stage({ ...WORDS_AT_REST, fall: WHOLE + WHOLE }))).toThrow(/words\.fall/);
    expect(() => handParts(h.elements, rest, false, stage({ ...WORDS_AT_REST, light: -WHOLE }))).toThrow(/words\.light/);
    expect(() => handParts(h.elements, rest, false, stage({ ...WORDS_AT_REST, scale: NONE }))).toThrow(/words\.scale/);
    expect(() => handParts(h.elements, rest, false, stage({ ...WORDS_AT_REST, scale: Number.NaN }))).toThrow(/words\.scale/);
    expect(() => handParts(h.elements, rest, false, stage(WORDS_AT_REST, WHOLE + WHOLE))).toThrow(/centre/);
  });
});
