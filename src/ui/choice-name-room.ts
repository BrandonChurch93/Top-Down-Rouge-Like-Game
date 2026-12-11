// THE NAME OF A CARD OF A CHANGE TAKES THE LINES ITS OWN WORDS TELL (row O2912 of work/OWED.md; found by floor
// reader 9 on the built page of a judged ride, the iPad at Text size 150: "the card's name on two lines stands
// hard under the badge"; floor reader 1's tests/ui/choice-badge-name.test.ts).
// Every carried file of the chest's choice gives a card's name a room of the lines its SAMPLE name tells, one
// line in all but two cards, and lets the name take two (`lines`). A change whose name tells two lines in a
// room one line high was drawn small about the room's middle, its first capitals over the foot of the badge
// above and inside the badge's box.
// PICK (game-plan/SCREENS-run.md, Screen 21, names what a card holds and no height; src/ui/layouts stay byte for
// byte the carry's, so the binder lays it, as the file itself lays the card whose sample tells two lines: the
// room two lines high):
// - the name's room grows to the lines the composer tells its words (src/ui/line-break.ts `linesTold`);
// - the cards of one row (one top and one height in the file) give their names one room, the tallest's, so the
//   words under the names of a row stand level;
// - THE ROOM IS TAKEN INSIDE THE CARD FIRST. What the card shows under its name and in the name's column comes
//   down in its order, each thing only as far as it is pushed: where the binder took a thing off (the mount's
//   cue on every card, the closing line and its rule on most) the room it stood in is bare, and the push ends
//   there, less the gap the file leaves under the thing over it; so too at the card's foot, down to the foot of
//   the last thing the file lays there. SEEN on the built page of the first form, which made every card taller
//   (the computer, two changes): the name hard under its picture and on the line under it, in a card whose lower
//   third was bare, because the taller card would have passed NOT NOW;
// - only what a card still lacks makes it taller, the cards of its row with it; a card under it comes down by as
//   much; a thing with no words that stands in the middle of the card's height stays in the middle; a thing
//   beside the name (the picture, where the words stand at its side) stays where it stood;
// - where a card would then pass the first thing the file lays under the cards, or the foot of the ground that
//   holds them all (the window's own layer), nothing is moved at all: the look stays the file's.
// A room is never closed. With no table of widths yet (the app lays the screen again when it has come) nothing
// is moved.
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

/** Whether a thing stands in the name's column: its middle across lies in the name's width (the light behind a picture beside the name reaches a hair into it, and is not of it). */
const inColumn = (el: Boxed, name: Boxed): boolean => { const mid = el.box[X]! + el.box[W]! / HALF; return mid >= name.box[X]! - HAIR && mid <= name.box[X]! + name.box[W]! + HAIR; };
/** What a card lays under its name and in the name's column, shown or taken off, down the card. */
const underOf = (card: LayoutElement, name: Boxed): Boxed[] =>
  kids(card).filter((el): el is Boxed => el !== name && boxed(el) && el.box[Y]! >= foot(name) - HAIR && inColumn(el, name)).sort((a, b) => a.box[Y]! - b.box[Y]!);

/**
 * Where a card finds `by` more room under its name: each thing it shows there with how far it comes down, and what
 * the card lacks after its own bare room is used. A thing is pushed by the thing over it; the push ends in the room
 * a thing taken off left bare (less the gap the file leaves under the thing over it) and at the card's foot (down
 * to the foot of the last thing the file lays under the name).
 */
function pushed(card: LayoutElement, name: Boxed, by: number): { moves: { part: Boxed; by: number }[]; lack: number } {
  const all = underOf(card, name);
  const gapUnder = (at: number): number => { const next = all.find((el) => el.box[Y]! >= at - HAIR); return next === undefined ? 0 : next.box[Y]! - at; };
  const moves: { part: Boxed; by: number }[] = [];
  let over = foot(name), push = by;
  for (const part of all) {
    if (part.hidden === true) continue;
    // A thing beside the one over it (their rooms meet up and down) comes down with it.
    if (part.box[Y]! >= over - HAIR) push = Math.max(0, push - Math.max(0, part.box[Y]! - over - gapUnder(over)));
    moves.push({ part, by: push });
    over = Math.max(over, foot(part));
  }
  const last = Math.max(foot(name), ...all.map(foot));
  return { moves, lack: Math.max(0, push - (last - over)) };
}

/** Give the name of every card of `elements` the room of its own lines; what was given room, for a test. */
export function layNameRooms(elements: LayoutElement[], file: Pick<LayoutFile, 'shape' | 'text_scale'>, isCard: (el: LayoutElement) => boolean, isBadge: (el: LayoutElement) => boolean, reach?: number): Roomed[] {
  const cards = elements.filter((el): el is Boxed => isCard(el) && el.hidden !== true && boxed(el));
  const named = cards.map((card) => { const name = nameOf(card, isBadge); return { card, name, need: name === null ? { lines: 0, by: 0 } : needOf(name, file) }; });
  if (named.every((p) => p.need.by <= HAIR)) return [];
  // The names of a row have one room, the tallest's; each card finds it inside itself first.
  const plan = named.map((p) => {
    const room = Math.max(...named.filter((o) => o.name !== null && inRow(o.card, p.card)).map((o) => o.name!.box[H]! + o.need.by));
    const by = p.name === null ? 0 : Math.max(0, room - p.name.box[H]!);
    return { ...p, by, ...(p.name === null || by <= HAIR ? { moves: [], lack: 0 } : pushed(p.card, p.name, by)) };
  });
  // A row grows by the most its cards lack; a card stands lower by all the rows over it in its column.
  const rowBy = (card: Boxed): number => Math.max(...plan.filter((p) => inRow(p.card, card)).map((p) => p.lack));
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
  const floor = reach ?? Math.min(Infinity, ...under, ...ground);
  if (moves.some((m) => foot(m.card) + m.down + m.grows > floor + HAIR)) return [];
  const out: Roomed[] = [];
  for (const m of moves) {
    if (m.down > HAIR) down(m.card, m.down);
    const tall = m.card.box[H]!;
    if (m.grows > HAIR) {
      // What has no words and stands in the middle of the card's height stays in the middle.
      const below = m.name === null ? [] : underOf(m.card, m.name);
      for (const part of kids(m.card)) {
        if (part === m.name || !boxed(part) || below.includes(part) || part.size !== undefined) continue;
        if (Math.abs(part.box[Y]! + part.box[H]! / HALF - tall / HALF) <= HAIR) down(part, m.grows / HALF);
      }
      taller(m.card, m.grows);
    }
    if (m.name === null || m.by <= HAIR) continue;
    for (const move of m.moves) if (move.by > HAIR) down(move.part, move.by);
    taller(m.name, m.by);
    if (m.need.by > HAIR) m.name.lines = Math.max(m.name.lines ?? 1, m.need.lines);
    out.push({ card: m.card.name, lines: m.need.lines, by: m.by });
  }
  return out;
}

/**
 * The same for the cards that stand in a window of their own (the run that scrolls: the carried files of
 * `choice_many_scrolling`, and a run grown past its room, src/ui/binders/g2/card-run.ts), which `layNameRooms`
 * of the screen's own list does not meet.
 * PICK (game-plan/LEAD-RULINGS.md LR360: "the cards scroll along their own run (down where they are stacked,
 * across where they stand side by side)", and no height of a card):
 * - DOWN A STACK the run has no foot: a card grows by what it lacks, the cards under it come down, and the
 *   window's length (`content_h`, where the file tells it) grows by as much, so the scroll still ends at the
 *   last card's foot;
 * - ACROSS A ROW the cards may reach no lower than the file lays them (the room the file leaves over the cards
 *   is left under them): a name finds its room inside its card, or the look stays the file's.
 */
export function layRunRooms(elements: LayoutElement[], file: Pick<LayoutFile, 'shape' | 'text_scale'>, isCard: (el: LayoutElement) => boolean, isBadge: (el: LayoutElement) => boolean): Roomed[] {
  const out: Roomed[] = [];
  const walk = (list: LayoutElement[]): void => {
    for (const run of list) {
      if (isCard(run)) continue;
      const held = kids(run);
      walk(held);
      const cards = held.filter((el): el is Boxed => isCard(el) && el.hidden !== true && boxed(el));
      if (cards.length === 0 || !boxed(run)) continue;
      const feet = (): number => Math.max(...cards.map(foot));
      const was = feet();
      const stacked = run.clip !== 'x';
      out.push(...layNameRooms(held, file, isCard, isBadge, stacked ? Infinity : run.box[H]! - Math.min(...cards.map((card) => card.box[Y]!))));
      if (stacked && run.content_h !== undefined) run.content_h += feet() - was;
    }
  };
  walk(elements);
  return out;
}
