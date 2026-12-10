// THE ORDER NOTCHES (the Ashen Monarch's A6 Hung Chain; numbers.ts, ORDER_NOTCH; the lead's ruling of Dec 6, 2026,
// 4:36 AM MT: "A6 Hung Chain's cone: SWEPT, the strike's blade decides, the card's two notches kept on it").
// ONE CHILD THAT CAN BE LEFT OUT: paint.ts asks it of a round mark's or a cone's tell whose item carries the
// word, OVER the mark's own front and under its two edge lines, and where it says no (or where it is taken
// out) the mark wears what it wears without the word.
//
// THE PLAN (game-plan/ENEMIES-lords.md l.531, A6: "One notch marks the disk, two the sweep";
// game-plan/GAME-PLAN-settings.md l.136: "a landing ring's notch and three ticks ... What the fixture keeps
// at a set distance from the shape's edge keeps that distance, in L, from the painted outline. A glyph's own
// size (a chevron's arms, a tick's length) and every line weight are not scaled"; l.137: "Every pale line is
// `Bright interior motion` at full strength, with the dark surround ... All of it lies inside the two edge
// lines").
//
// WHAT IT LAYS: so many short pale lines along the rim, each in its dark surround whole about it and round at
// both ends, a bare length of rim between two; about 12 o'clock on a round mark, about its middle line on a
// cone. They say an ORDER (which of a card's marks hurts first), not a time: the same at every share of the
// tell, with Reduce Motion too, and none in the strike. One made shape for a mark (a piece of a ring), laid
// twice (the surround, the pale) for each notch, and four discs. It reads no clock. It never throws.
import { FUSE, ORDER_NOTCH } from './numbers';
import type { Card, Lay } from './shapes';

const TURN = Math.PI * 2;
const RAD = Math.PI / 180;

/** What a word of an item's `mark` says of notches: how many (0: none), and the mark's other words (undefined: none). */
export interface NotchAsk { readonly count: number; readonly rest: string | undefined }

const NONE: NotchAsk = { count: 0, rest: undefined };

/**
 * The notches a word asks: the word of the notch and after a point the word of a count, last in the mark,
 * alone or after a point behind the mark's other words. A mark without the word asks none and keeps its
 * words; a mark with the word and no count this file knows asks nothing at all (as without any word).
 */
export function notchAsk(mark: string | undefined): NotchAsk {
  if (typeof mark !== 'string') return NONE;
  const parts = mark.split('.');
  const at = parts.indexOf(ORDER_NOTCH.word);
  if (at < 0) return { count: 0, rest: mark };
  if (at !== parts.length - 2) return NONE;
  const count = (ORDER_NOTCH.counts as Record<string, number>)[parts[at + 1]!];
  if (typeof count !== 'number' || !(count > 0)) return NONE;
  return { count, rest: at > 0 ? parts.slice(0, at).join('.') : undefined };
}

/** The widths of a mark's paint that a notch reads, in L (paint.ts, Widths). */
interface Lines { readonly pale: number; readonly surround: number }

/**
 * Whether a mark can hold so many notches: on a whole round mark or on a cone, their whole run with a bare
 * gap at each end no longer than the rim's line there.
 */
function runOf(card: Card, count: number, outsetL: number, w: Lines): { at: number; mid: number; long: number; gap: number; whole: number } | null {
  if (card.kind === 'lane' || !(count > 0) || (card.kind === 'round' && card.hole > 0)) return null;
  const cord = w.pale * FUSE.cordOfPale;
  const all = cord + w.surround * 2;
  const at = card.r + outsetL - FUSE.insetL;
  const long = ORDER_NOTCH.spanDeg * RAD * ORDER_NOTCH.atL;
  const gap = ORDER_NOTCH.gapDeg * RAD * ORDER_NOTCH.atL;
  const whole = count * long + (count - 1) * gap;
  const mid = card.kind === 'wedge' ? card.dir : -TURN / 4;
  const room = card.kind === 'wedge' ? 2 * card.half * at : TURN * at;
  if (!Number.isFinite(card.x + card.y + at + mid + whole + room) || !(at > all) || !(long > cord) || !(whole + gap * 2 <= room)) return null;
  if (card.kind === 'wedge' && !(card.half > 0)) return null;
  return { at, mid, long, gap, whole };
}

/** The notches of a tell (the head of this file). Says whether it laid them. */
export function notchMarks(card: Card, count: number, dark: Lay, pale: Lay, outsetL: number, w: Lines): boolean {
  const run = runOf(card, count, outsetL, w);
  if (run === null) return false;
  const { at, mid, long, gap, whole } = run;
  const cord = w.pale * FUSE.cordOfPale;
  const all = cord + w.surround * 2;
  // A notch runs from the middle of its near cap to the middle of its far cap: the pale caps' tips are its ends.
  const half = (long - cord) / 2 / at;
  const line = (lay: Lay, b: number): void => {
    for (let i = 0; i < count; i++) {
      const a = mid + (-whole / 2 + i * (long + gap) + long / 2) / at;
      lay('sector', card.x, card.y, at + b / 2, at + b / 2, a, half, (at - b / 2) / (at + b / 2));
      for (const end of [a - half, a + half]) lay('disc', card.x + Math.cos(end) * at, card.y + Math.sin(end) * at, b / 2, b / 2, 0);
    }
  };
  line(dark, all);
  line(pale, cord);
  return true;
}
