// ACROSS, A MARKED WORD STANDS BY ITS INK, one clause a test, on things made here: no file of the game and no word
// of it is read; the sizes, boxes and spacings of this file are no number of the game. The rule of the lead (Dec 7,
// 2026, 1:00 PM MT), for Brandon's first point of Dec 5 ("Pretty much everything is misaligned inside of its
// container"): "every word judged on a container stands with the middle of its capitals body within 2 px of the
// middle of the painted face of its container, up and down and across". Up and down the painter sets a word the
// composer marks by its capitals (the ruling of Dec 5, 11:52 PM MT, (1)); ACROSS it set the word by its letters, the
// letter spacing after the last letter counted as a browser counts it: the ink stood left of the middle by half
// that spacing and half of what the last letter's own margin is more than the first's (MEASURED on the built page,
// Dec 8, 2026: 2.5 px on the upright phone, Title and Credits, the gold button's word at Text 125 and 150).
// The painter's own sum is asked (src/ui/paint.ts `wordSpot`, which `ScreenPainter.word` puts its canvas by).
// The same rule on the carried files: tests/ui/ink-middle.test.ts; on the built page: tests/ui/words-middle-page-check.mjs.
import { beforeAll, describe, expect, it } from 'vitest';
import type { Item } from '../../src/ui/compose';
import ink from '../../src/ui/face-ink.json';
import { wordInk } from '../../src/ui/strip-words';

/** A test of made things alone: no pack and no picture is read, and no loop is ridden. */
const LIMIT_MS = 60_000;
type Text = Item & { kind: 'text' };
type Paint = typeof import('../../src/ui/paint');
let paint: Paint;
const FACE = ink as unknown as { rise: number; fall: number; weights: Record<string, { sides: Record<string, [number, number]> }> };
const WEIGHT = 700;
const HALF = 2;
/** The canvas is put on a whole pixel: the ink's middle is within half a pixel of the room's, and a hair for the sums. */
const HALF_PX = 0.5;
const HAIR_PX = 1e-6;
const PAINT = { color: 0xffffff, alpha: 1 };
const BOX = { x: 93, y: 200, width: 993, height: 258 };
/** Made sizes, small to large, and made spacings, in parts of the size. */
const SIZES = [14, 23.5, 40, 84, 96, 115.5, 160];
const SPACINGS = [0, 0.02, 0.08];
const LINE = 1.2;

/** Two letters of the table whose margins differ most, first and last, with one between them: a made word. */
const sides = FACE.weights[String(WEIGHT)]!.sides;
const letters = Object.keys(sides).filter((c) => /^[A-Z]$/.test(c));
const slim = letters.reduce((a, b) => (sides[b]![0] < sides[a]![0] ? b : a));
const wide = letters.reduce((a, b) => (sides[b]![1] > sides[a]![1] ? b : a));
const WORD = `${slim}${wide}${slim}${wide}`;
/** A made word whose last letter's ink hangs past its advance, further than its first letter's margin: the letter of the table that hangs most, after the slim one. */
const every = Object.keys(sides);
const hung = every.reduce((a, b) => (sides[b]![1] < sides[a]![1] ? b : a));
const HUNG = `${slim}${hung}${hung}`;

const word = (sizePx: number, tracking: number, more: Partial<Text> = {}): Text => ({
  kind: 'text', rect: BOX, text: WORD, color: PAINT, sizePx, weight: WEIGHT, align: 'center', valign: 'middle', lines: 1, lineHeight: LINE, alpha: 1, unit: 1, caps: true, tracking, ...more,
});
/**
 * The canvas of a made word: its letters `ADVANCE` of its size each, the spacing after every letter (`advance`: with
 * none after the last). The canvas tells the GREATER of that and the width of the word's ink (`letters`, the spacing
 * after the last letter counted: PixiJS `CanvasTextMetrics._measureText`; MEASURED Dec 8, 2026 in the build's browser,
 * "Off" of the heaviest weight at 64 px: advance 95.6 px, ink 98.8 px).
 */
const ADVANCE = 0.6;
const lettersOf = (item: Text): { letters: number; spacing: number; advance: number } => {
  const spacing = (item.tracking ?? 0) * item.sizePx;
  const advance = [...item.text].length * (ADVANCE * item.sizePx + spacing) - spacing;
  const of = wordInk(item.text, item.sizePx, item.weight);
  return { letters: advance + (of === null ? 0 : Math.max(0, -(of.left + of.right))) + spacing, spacing, advance };
};
const boxOf = (item: Text): ReturnType<Paint['lineBox']> => {
  const line = item.sizePx * LINE;
  return paint.lineBox(line, 1, { ascent: 0, content: line }, { rise: Math.round(FACE.rise * item.sizePx), fall: Math.round(FACE.fall * item.sizePx), unit: item.unit! });
};
/** How far the middle of the word's ink stands right of the middle of its box, as the painter puts its canvas. */
const off = (item: Text, byLine = false): number => {
  const { letters: wide, spacing, advance } = lettersOf(item);
  const fit = Math.min(1, item.rect.width / wide);
  const at = paint.wordSpot(item, item.text, wide, spacing, boxOf(item), fit, true, byLine);
  const of = wordInk(item.text, item.sizePx, item.weight)!;
  // The ink: from the first letter's own start to the last letter's own end, the spacing after it no part of the word.
  const [from, to] = [at.x + of.left * fit, at.x + (advance - of.right) * fit];
  return (from + to) / HALF - (item.rect.x + item.rect.width / HALF);
};
/** The same by the letters: how far the middle of the word's letters, the spacing after the last counted, stands right of the middle of its box. */
const offLetters = (item: Text, byLine = false): number => {
  const { letters: wide, spacing } = lettersOf(item);
  const fit = Math.min(1, item.rect.width / wide);
  const at = paint.wordSpot(item, item.text, wide, spacing, boxOf(item), fit, true, byLine);
  return at.x + (wide * fit) / HALF - (item.rect.x + item.rect.width / HALF);
};

beforeAll(async () => {
  // PixiJS reads the browser's name when it is loaded; the test runs in node, which has none.
  if (typeof navigator === 'undefined') Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '' }, configurable: true });
  paint = await import('../../src/ui/paint');
}, LIMIT_MS);

describe('across, a word the composer marks stands by its ink', () => {
  it('the made word has margins that differ, so the test can see a word set by its letters', () => {
    expect(sides[wide]![1]).toBeGreaterThan(sides[slim]![0]);
    expect(wordInk(WORD, SIZES[0]!, WEIGHT)).not.toBeNull();
  }, LIMIT_MS);

  it('a marked word of one line set in the middle: the middle of its ink is within half a pixel of the middle of its box, at every size and spacing', () => {
    const faults: string[] = [];
    for (const size of SIZES) for (const tracking of SPACINGS) {
      const by = off(word(size, tracking));
      if (Math.abs(by) > HALF_PX + HAIR_PX) faults.push(`${size} px, spacing ${tracking}: ${by.toFixed(2)} px off the middle`);
    }
    expect(faults).toEqual([]);
  }, LIMIT_MS);

  it('a word whose last letter\'s ink hangs past its advance, further than its first letter\'s margin: the canvas tells the width of its ink, and the middle of its ink still stands within half a pixel of the middle of its box', () => {
    expect(sides[slim]![0] + sides[hung]![1]).toBeLessThan(0);
    const faults: string[] = [];
    for (const size of SIZES) for (const tracking of SPACINGS) {
      const item = word(size, tracking, { text: HUNG });
      expect(lettersOf(item).letters - lettersOf(item).spacing).toBeGreaterThan(lettersOf(item).advance);
      const by = off(item);
      if (Math.abs(by) > HALF_PX + HAIR_PX) faults.push(`${size} px, spacing ${tracking}: ${by.toFixed(2)} px off the middle`);
    }
    expect(faults).toEqual([]);
  }, LIMIT_MS);

  it('a word drawn smaller to fit its box stands by its ink as well', () => {
    const narrow = { ...BOX, width: 300 };
    const faults: string[] = [];
    for (const size of SIZES.filter((s) => lettersOf(word(s, 0)).letters > narrow.width)) for (const tracking of SPACINGS) {
      const by = off(word(size, tracking, { rect: narrow }));
      if (Math.abs(by) > HALF_PX + HAIR_PX) faults.push(`${size} px, spacing ${tracking}: ${by.toFixed(2)} px off the middle`);
    }
    expect(SIZES.some((s) => lettersOf(word(s, 0)).letters > narrow.width)).toBe(true);
    expect(faults).toEqual([]);
  }, LIMIT_MS);

  it('a word set at the left or at the right keeps its end: its letters begin at the box\'s left, or end at its right', () => {
    for (const size of SIZES) for (const tracking of SPACINGS) {
      const { letters: wide, spacing } = lettersOf(word(size, tracking));
      const left = word(size, tracking, { align: 'left' });
      const right = word(size, tracking, { align: 'right' });
      expect(paint.wordSpot(left, WORD, wide, spacing, boxOf(left), 1, true, false).x).toBe(Math.round(BOX.x));
      expect(paint.wordSpot(right, WORD, wide, spacing, boxOf(right), 1, true, false).x).toBe(Math.round(BOX.x + BOX.width - wide));
    }
  }, LIMIT_MS);

  it('a word the composer does not mark, a word on more lines than one and a word laid by its line stand by their letters, as before', () => {
    for (const size of SIZES) for (const tracking of SPACINGS) {
      expect(Math.abs(offLetters(word(size, tracking, { caps: undefined })))).toBeLessThanOrEqual(HALF_PX + HAIR_PX);
      expect(Math.abs(offLetters(word(size, tracking), true))).toBeLessThanOrEqual(HALF_PX + HAIR_PX);
      const item = word(size, tracking);
      const { letters: wide, spacing } = lettersOf(item);
      const at = paint.wordSpot(item, WORD, wide, spacing, boxOf(item), 1, false, false);
      expect(Math.abs(at.x + wide / HALF - (BOX.x + BOX.width / HALF))).toBeLessThanOrEqual(HALF_PX + HAIR_PX);
    }
  }, LIMIT_MS);

  it('a word whose first or last letter the face\'s table does not tell stands by its letters', () => {
    const untold = String.fromCodePoint(0x4e00);
    expect(wordInk(`${untold}${WORD}`, SIZES[0]!, WEIGHT)).toBeNull();
    // THE LAST LETTER AS WELL (row O4221): the case's name says first or last, and the made letter stood first alone.
    expect(wordInk(`${WORD}${untold}`, SIZES[0]!, WEIGHT)).toBeNull();
    for (const text of [`${untold}${WORD}`, `${WORD}${untold}`]) for (const size of SIZES) {
      const item = word(size, SPACINGS[1]!, { text });
      const { letters: wide, spacing } = lettersOf(item);
      const at = paint.wordSpot(item, item.text, wide, spacing, boxOf(item), 1, true, false);
      expect(Math.abs(at.x + wide / HALF - (BOX.x + BOX.width / HALF))).toBeLessThanOrEqual(HALF_PX + HAIR_PX);
    }
  }, LIMIT_MS);

  it('up and down nothing moves: the row of a marked word is the row of its capitals, whatever its place across', () => {
    for (const size of SIZES) {
      const item = word(size, SPACINGS[1]!);
      const { letters: wide, spacing } = lettersOf(item);
      const rows = (['left', 'center', 'right'] as const).map((align) => paint.wordSpot({ ...item, align }, WORD, wide, spacing, boxOf(item), 1, true, false).y);
      expect(new Set(rows).size).toBe(1);
    }
  }, LIMIT_MS);
});
