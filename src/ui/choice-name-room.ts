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
// - ROW O3292: where the cards may not grow at all (the room the file has is passed: a row that pans across, the
//   first thing under the cards), each card is tried alone, by its own name's lines and with no card grown: what
//   it still lacks is taken from the rooms it holds higher than their own words' lines (a line of two lines' room
//   whose words tell one), down the card, each closed to its lines at most. A card that finds the room so takes
//   it; a card that does not stands as it stood. SEEN on the built page (the iPad, three changes, Text 100): a
//   name of two lines in a room of one, hard on the line under it, in a card whose two lines under it each stood
//   in a room of two lines and told one.
// - ROW O3292: every line under the name (what it uses, what it does, what it closes or keeps) is given the room
//   of its own lines in the same way, down the card (`layLineRooms`): drawn about the middle of a room too low,
//   a line of two lines stood over the line above it and the line under it.
// - ROW O3292: what a card that may not grow lacks even so is taken over the word: it rises into the bare room
//   the card holds over it (`roomOver`), under the foot of what stands over it there, less the least air the
//   file leaves between two things of the column.
// A room is closed, and a word rises, in no other case. With no table of widths yet (the app lays the screen
// again when it has come) nothing is moved.
// To undo: return [] before the first line of `layRooms`.
import { kids } from './bind';
import type { LayoutElement, LayoutFile } from './layouts';
import { linesTold } from './line-break';
import { LINE_HEIGHT, saidBy } from './own-words';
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

/** The room of so many lines of a word, up to the next half unit, as the files' own rooms stand (src/ui/own-words.ts `needOf`). */
const roomOf = (lines: number, word: Boxed, file: Pick<LayoutFile, 'shape' | 'text_scale'>): number => Math.ceil(lines * sizeAt(word, file) * (word.line_height ?? LINE_HEIGHT) * HALF - HAIR) / HALF;
/** The lines the composer tells a word's own words; nought where they are not told. */
const toldOf = (word: Boxed, file: Pick<LayoutFile, 'shape' | 'text_scale'>): number => linesTold(word, file, saidBy(word))?.length ?? 0;

/** By how much a word's room is lower than the lines the composer tells its words, in the file's units; nought where it holds them, or the lines are not told. */
function needOf(name: Boxed, file: Pick<LayoutFile, 'shape' | 'text_scale'>): { lines: number; by: number } {
  const lines = toldOf(name, file);
  return { lines, by: Math.max(0, roomOf(lines, name, file) - name.box[H]!) };
}
/** By how much a word's room is higher than the lines the composer tells its words; nought where the lines are not told, and for what has no words. */
function spareOf(part: Boxed, file: Pick<LayoutFile, 'shape' | 'text_scale'>): number {
  if (part.size === undefined) return 0;
  const lines = toldOf(part, file);
  return lines === 0 ? 0 : Math.max(0, part.box[H]! - roomOf(lines, part, file));
}

/** Whether a thing stands in the name's column: its middle across lies in the name's width (the light behind a picture beside the name reaches a hair into it, and is not of it). */
const inColumn = (el: Boxed, name: Boxed): boolean => { const mid = el.box[X]! + el.box[W]! / HALF; return mid >= name.box[X]! - HAIR && mid <= name.box[X]! + name.box[W]! + HAIR; };
/** What a card lays under its name and in the name's column, shown or taken off, down the card. */
const underOf = (card: LayoutElement, name: Boxed): Boxed[] =>
  kids(card).filter((el): el is Boxed => el !== name && boxed(el) && el.box[Y]! >= foot(name) - HAIR && inColumn(el, name)).sort((a, b) => a.box[Y]! - b.box[Y]!);

/** One thing a card shows under a word that is given room: how far it comes down, and by how much its own room is closed. */
interface Move { part: Boxed; by: number; less: number }

/**
 * Where a card finds `by` more room under its name: each thing it shows there with how far it comes down, and what
 * the card lacks after its own bare room is used. A thing is pushed by the thing over it; the push ends in the room
 * a thing taken off left bare (less the gap the file leaves under the thing over it) and at the card's foot (down
 * to the foot of the last thing the file lays under the name).
 * With `file` given (a card that may not grow, row O3292) the card has its whole inside: under a thing it keeps
 * no more than the least air the file leaves between two things of the column, and its foot is the card's own,
 * less the inset the file gives the card at its side. What it still lacks is taken from the rooms that stand
 * higher than their own lines, down the card, each closed to its lines at most; what stands under a room that
 * is closed comes down by so much less.
 */
function pushed(card: LayoutElement, name: Boxed, by: number, file?: Pick<LayoutFile, 'shape' | 'text_scale'>): { moves: Move[]; lack: number } {
  const all = underOf(card, name);
  // The air the file leaves between two things of this column at the least: all a card that may not grow keeps under a thing.
  const tight = file === undefined ? Infinity : Math.max(0, Math.min(Infinity, ...[name, ...all].map((el) => { const next = all.find((o) => o !== el && o.box[Y]! >= foot(el) - HAIR); return next === undefined ? Infinity : next.box[Y]! - foot(el); })));
  const gapUnder = (at: number): number => { const next = all.find((el) => el.box[Y]! >= at - HAIR); return next === undefined ? 0 : Math.min(tight, next.box[Y]! - at); };
  const moves: Move[] = [];
  let over = foot(name), push = by;
  for (const part of all) {
    if (part.hidden === true) continue;
    // A thing beside the one over it (their rooms meet up and down) comes down with it.
    if (part.box[Y]! >= over - HAIR) push = Math.max(0, push - Math.max(0, part.box[Y]! - over - gapUnder(over)));
    moves.push({ part, by: push, less: 0 });
    over = Math.max(over, foot(part));
  }
  // A card that may not grow has its whole inside: down to its foot less the inset the file gives it at its side.
  const inset = file === undefined || !boxed(card) ? Infinity : Math.max(0, Math.min(...kids(card).filter(boxed).map((el) => el.box[X]!)));
  const last = Math.max(foot(name), ...all.map(foot), boxed(card) && Number.isFinite(inset) ? card.box[H]! - inset : -Infinity);
  let lack = Math.max(0, push - (last - over));
  if (file !== undefined) for (const [i, move] of moves.entries()) {
    if (lack <= HAIR) break;
    const less = Math.min(lack, spareOf(move.part, file));
    if (less <= HAIR) continue;
    move.less = less;
    lack -= less;
    // What stands under the closed room (not beside it) comes down by so much less.
    for (const under of moves.slice(i + 1)) if (under.part.box[Y]! >= foot(move.part) - HAIR) under.by = Math.max(0, under.by - less);
  }
  return { moves, lack: lack <= HAIR ? 0 : lack };
}

/** A word of a card is given its room, `rise` of it over where it stood, and what stands under it is moved. */
function give(word: Boxed, by: number, lines: number | null, moves: Move[], rise = 0): void {
  for (const move of moves) {
    if (move.by > HAIR) down(move.part, move.by);
    if (move.less > HAIR) taller(move.part, -move.less);
  }
  if (rise > HAIR) down(word, -rise);
  taller(word, by);
  if (lines !== null) word.lines = Math.max(word.lines ?? 1, lines);
}

/** The bare room a card holds over a word: up to the foot of what stands over it in its column, less the least air the file leaves between two things of the column. */
function roomOver(card: LayoutElement, word: Boxed): number {
  const column = kids(card).filter((el): el is Boxed => el !== word && boxed(el) && inColumn(el, word));
  const over = column.filter((el) => el.hidden !== true && foot(el) <= word.box[Y]! + HAIR).map(foot);
  if (over.length === 0) return 0;
  const sorted = [...column, word].sort((a, b) => a.box[Y]! - b.box[Y]!);
  const air = sorted.flatMap((el) => { const next = sorted.find((o) => o !== el && o.box[Y]! >= foot(el) - HAIR); return next === undefined ? [] : [next.box[Y]! - foot(el)]; });
  return Math.max(0, word.box[Y]! - Math.max(...over) - Math.max(0, Math.min(...air)));
}

/** The words a card shows under its name, down the card: what it uses, what it does, what it closes or keeps. */
function linesOf(card: LayoutElement, isBadge: (el: LayoutElement) => boolean): Boxed[] {
  const name = nameOf(card, isBadge);
  const parts = kids(card);
  const from = name === null ? parts.findIndex(isBadge) : parts.indexOf(name);
  return parts.slice(from + 1).filter((el): el is Boxed => boxed(el) && el.hidden !== true && el.size !== undefined && saidBy(el) !== '').sort((a, b) => a.box[Y]! - b.box[Y]!);
}

/**
 * Give one word of every card of `elements` (`pick`: the card's name, or one of its lines) the room of its own
 * lines; what was given room, for a test. `level`: the words of one row of cards are given one room, the tallest's.
 * Where the cards would then pass the room the file has, each card alone is tried once more with no card grown and
 * no room levelled: a card that finds the room inside itself, the rooms it holds over their own lines closed
 * where it must (`pushed`) and the word risen into the bare room over it at the last (`roomOver`), takes it; a
 * card that does not stands as it stood.
 */
function layRooms(elements: LayoutElement[], file: Pick<LayoutFile, 'shape' | 'text_scale'>, isCard: (el: LayoutElement) => boolean, pick: (card: LayoutElement) => Boxed | null, level: boolean, reach?: number): Roomed[] {
  const cards = elements.filter((el): el is Boxed => isCard(el) && el.hidden !== true && boxed(el));
  const named = cards.map((card) => { const name = pick(card); return { card, name, need: name === null ? { lines: 0, by: 0 } : needOf(name, file) }; });
  if (named.every((p) => p.need.by <= HAIR)) return [];
  // The names of a row have one room, the tallest's; each card finds it inside itself first.
  const plan = named.map((p) => {
    const room = level ? Math.max(...named.filter((o) => o.name !== null && inRow(o.card, p.card)).map((o) => o.name!.box[H]! + o.need.by)) : p.name === null ? 0 : p.name.box[H]! + p.need.by;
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
  const out: Roomed[] = [];
  if (moves.some((m) => foot(m.card) + m.down + m.grows > floor + HAIR)) {
    // No card may grow: each card alone, by its own word's lines, inside itself.
    for (const p of named) {
      if (p.name === null || p.need.by <= HAIR) continue;
      // What the card lacks under the word is taken over it at the last: the word rises into the bare room there.
      const first = pushed(p.card, p.name, p.need.by, file);
      const rise = Math.min(first.lack, roomOver(p.card, p.name));
      const inside = rise > HAIR ? pushed(p.card, p.name, p.need.by - rise, file) : first;
      if (inside.lack > HAIR) continue;
      give(p.name, p.need.by, p.need.lines, inside.moves, rise);
      out.push({ card: p.card.name, lines: p.need.lines, by: p.need.by });
    }
    return out;
  }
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
    give(m.name, m.by, m.need.by > HAIR ? m.need.lines : null, m.moves);
    out.push({ card: m.card.name, lines: m.need.lines, by: m.by });
  }
  return out;
}

/** Give the name of every card of `elements` the room of its own lines; what was given room, for a test. */
export function layNameRooms(elements: LayoutElement[], file: Pick<LayoutFile, 'shape' | 'text_scale'>, isCard: (el: LayoutElement) => boolean, isBadge: (el: LayoutElement) => boolean, reach?: number): Roomed[] {
  return layRooms(elements, file, isCard, (card) => nameOf(card, isBadge), true, reach);
}

/**
 * Give every line a card shows under its name (what it uses, what it does, what it closes or keeps) the room of
 * its own lines, as the name is given its room, down the card (row O3292 of work/OWED.md; found by the cards'
 * builder's tests/lands/la8/change-choice-words-tap.test.ts: a card's line "needs more height than its own box").
 * A carried card gives each line the room of its SAMPLE's lines; a change whose line tells more was drawn about
 * the room's middle, over the line above it and the line under it.
 * PICK (game-plan/SCREENS-run.md, Screen 21, names what a card holds and no height): a line's room is its own
 * words' and is not levelled with the other cards' of its row (the files lay the lines of a row's cards at no
 * one level); the cards of a row stay of one height.
 */
export function layLineRooms(elements: LayoutElement[], file: Pick<LayoutFile, 'shape' | 'text_scale'>, isCard: (el: LayoutElement) => boolean, isBadge: (el: LayoutElement) => boolean, reach?: number): Roomed[] {
  const cards = elements.filter((el) => isCard(el) && el.hidden !== true);
  const most = Math.max(0, ...cards.map((card) => linesOf(card, isBadge).length));
  const out: Roomed[] = [];
  for (let at = 0; at < most; at += 1) out.push(...layRooms(elements, file, isCard, (card) => linesOf(card, isBadge)[at] ?? null, false, reach));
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
 * - ACROSS A ROW the cards may reach no lower than the file lays them (the foot of its lowest card): a name
 *   finds its room inside its card, or the card stays the file's.
 * The lines under the names are given their rooms in the same window, after the names (`layLineRooms`).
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
      const reach = stacked ? Infinity : was;
      out.push(...layNameRooms(held, file, isCard, isBadge, reach), ...layLineRooms(held, file, isCard, isBadge, reach));
      if (stacked && run.content_h !== undefined) run.content_h += feet() - was;
    }
  };
  walk(elements);
  return out;
}
