// THE NAME OF A CARD OF A CHANGE TAKES THE LINES ITS OWN WORDS TELL (row O2912 of work/OWED.md; found by floor
// reader 9 on the built page of a judged ride, the iPad at Text size 150: "the card's name on two lines stands
// hard under the badge"; floor reader 1's tests/ui/choice-badge-name.test.ts).
// Every carried file of the chest's choice gives a card's name a room of the lines its SAMPLE name tells, one
// line in all but two cards, and lets the name take two (`lines`). A change whose name tells two lines in a
// room one line high was drawn small about the room's middle, its first capitals over the foot of the badge
// above and inside the badge's box.
// PICK (game-plan/SCREENS-run.md, Screen 21, names what a card holds and no height; src/ui/layouts stay byte for
// byte the carry's, so the binder lays it, as the file itself lays the card whose sample tells two lines: the
// room two lines high, the card taller by a line, the picture in the middle of the card's height still):
// - the name's room grows to the lines the composer tells its words (src/ui/line-break.ts `linesTold`); what
//   stands under the name in the card comes down by as much; what has no words and stands in the middle of the
//   card's height (the picture, the light behind it) stays in the middle; the card is taller by as much;
// - the cards of one row (one top and one height in the file) take the tallest's height, so a row stays even;
// - a card under a card that grew comes down by as much;
// - where a card would then pass the first thing the file lays under the cards, or the foot of the ground that
//   holds them all (the window's own layer), nothing is moved at all: the look stays the file's.
// A room is never closed: a name of one line in a room of two stays as the file lays it.
// With no table of widths yet (the app lays the screen again when it has come) nothing is moved.
// To undo: return [] before the first line of `layNameRooms`.
import { kids } from './bind';
import type { LayoutElement, LayoutFile } from './layouts';
import { linesTold } from './line-break';
import { LINE_HEIGHT } from './own-words';
import { sizeAt } from './text-size';

const [X, Y, W, H] = [0, 1, 2, 3];
const HALF = 2;
/** What a sum of the files' half units may lose. */
const HAIR = 1e-3;

/** One card that was given room. */
export interface Roomed { card: string; lines: number; by: number }

type Boxed = LayoutElement & { box: number[] };
const boxed = (el: LayoutElement): el is Boxed => el.box !== undefined;
const foot = (el: Boxed): number => el.box[Y]! + el.box[H]!;
const meet = (a: Boxed, b: Boxed): boolean => a.box[X]! < b.box[X]! + b.box[W]! - HAIR && b.box[X]! < a.box[X]! + a.box[W]! - HAIR;
const inRow = (a: Boxed, b: Boxed): boolean => Math.abs(a.box[Y]! - b.box[Y]!) <= HAIR && Math.abs(a.box[H]! - b.box[H]!) <= HAIR;
const down = (el: Boxed, by: number): void => { el.box = el.box.map((n, i) => (i === Y ? n + by : n)); };
const taller = (el: Boxed, by: number): void => { el.box = el.box.map((n, i) => (i === H ? n + by : n)); };

/** The card's name: the first word after its badge. */
function nameOf(card: LayoutElement, isBadge: (el: LayoutElement) => boolean): Boxed | null {
  const parts = kids(card);
  const badge = parts.findIndex(isBadge);
  const name = badge < 0 ? undefined : parts.slice(badge + 1).find((el) => el.size !== undefined && el.text !== undefined);
  return name !== undefined && boxed(name) ? name : null;
}

/** By how much the name's room is lower than the lines the composer tells its words, in the file's units; nought where it holds them, or the lines are not told. */
function needOf(name: Boxed, file: Pick<LayoutFile, 'shape' | 'text_scale'>): { lines: number; by: number } {
  const lines = linesTold(name, file, String(name.text))?.length ?? 0;
  // A room of so many lines, up to the next half unit, as the files' own rooms stand (src/ui/own-words.ts `needOf`).
  const room = Math.ceil(lines * sizeAt(name, file) * (name.line_height ?? LINE_HEIGHT) * HALF - HAIR) / HALF;
  return { lines, by: Math.max(0, room - name.box[H]!) };
}

/** Give the name of every card of `elements` the room of its own lines; what was moved, for a test. */
export function layNameRooms(elements: LayoutElement[], file: Pick<LayoutFile, 'shape' | 'text_scale'>, isCard: (el: LayoutElement) => boolean, isBadge: (el: LayoutElement) => boolean): Roomed[] {
  const cards = elements.filter((el): el is Boxed => isCard(el) && el.hidden !== true && boxed(el));
  const plan = cards.map((card) => { const name = nameOf(card, isBadge); return { card, name, need: name === null ? { lines: 0, by: 0 } : needOf(name, file) }; });
  if (plan.every((p) => p.need.by <= HAIR)) return [];
  // A row takes the most of its cards; a card stands lower by all the rows over it in its column.
  const rowBy = (card: Boxed): number => Math.max(...plan.filter((p) => inRow(p.card, card)).map((p) => p.need.by));
  const moves = plan.map((p) => {
    const over = plan.filter((o) => o.card !== p.card && meet(o.card, p.card) && foot(o.card) <= p.card.box[Y]! + HAIR);
    const rows = over.filter((o, i) => over.findIndex((q) => inRow(q.card, o.card)) === i);
    return { ...p, down: rows.reduce((sum, o) => sum + rowBy(o.card), 0), grows: rowBy(p.card) };
  });
  // The room the file has: the first thing it lays under the cards, and the foot of the ground that holds them all.
  const low = Math.max(...cards.map(foot));
  const others = elements.filter((el): el is Boxed => !isCard(el) && el.hidden !== true && boxed(el));
  const under = others.filter((el) => el.box[Y]! >= low - HAIR && cards.some((card) => meet(card, el))).map((el) => el.box[Y]!);
  const ground = others.filter((el) => cards.every((card) => el.box[X]! <= card.box[X]! + HAIR && el.box[Y]! <= card.box[Y]! + HAIR && el.box[X]! + el.box[W]! >= card.box[X]! + card.box[W]! - HAIR && foot(el) >= foot(card) - HAIR)).map(foot);
  const floor = Math.min(Infinity, ...under, ...ground);
  if (moves.some((m) => foot(m.card) + m.down + m.grows > floor + HAIR)) return [];
  const out: Roomed[] = [];
  for (const m of moves) {
    if (m.down > HAIR) down(m.card, m.down);
    if (m.grows <= HAIR) continue;
    const tall = m.card.box[H]!;
    if (m.name !== null && m.need.by > HAIR) {
      const line = foot(m.name);
      for (const part of kids(m.card)) {
        if (part === m.name || !boxed(part)) continue;
        // What stands under the name comes down with its foot; what has no words and stands in the middle of the card's height stays in the middle.
        if (part.box[Y]! >= line - HAIR) down(part, m.need.by);
        else if (part.size === undefined && Math.abs(part.box[Y]! + part.box[H]! / HALF - tall / HALF) <= HAIR) down(part, m.grows / HALF);
      }
      taller(m.name, m.need.by);
      m.name.lines = Math.max(m.name.lines ?? 1, m.need.lines);
      out.push({ card: m.card.name, lines: m.need.lines, by: m.need.by });
    } else {
      // A card of a row whose fellow grew: as tall as the row, its picture in the middle still.
      for (const part of kids(m.card)) if (boxed(part) && part.size === undefined && Math.abs(part.box[Y]! + part.box[H]! / HALF - tall / HALF) <= HAIR) down(part, m.grows / HALF);
    }
    taller(m.card, m.grows);
  }
  return out;
}
