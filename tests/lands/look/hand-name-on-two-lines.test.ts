// A CARD'S NAME ON TWO LINES STANDS CLEAR OF ITS OWN TAGS AND OF ITS OWN RANK ROW, A MEASURE AND NO LOOK (the
// keeper's row O2754, lent to the keeper of the look sample by the lead's word of Dec 10, 2026, 11:56 AM MT, sm32:
// "the next row the keeper names you", and the keeper's of 11:59 AM MT: "the failing test alone, a new file
// under tests, no file of src"; the owner's yes, the screens' second helper, 12:03 PM MT).
//
// TURNED WITH THE CURE (the sound's builder, by the lead's cm183 of Dec 10, 2026, 2:14 PM MT: "ONE head of yours
// over his with the marks out of 04a62979 and 2f42e46e and l.228 turned, so that the control asks what now
// holds"). This file is its writer's, the keeper of the look sample, as it stands at 2f42e46e; here it rides over
// the app builder's 906f313c with the cure laid: the names of a hand step down one list of sizes together
// (src/ui/binders/g2/hand-names.ts, called from `bindHand` of src/ui/binders/level_up.ts). What is changed: the
// marks are out and the clauses are plain tests; the words about them say what now holds. The rows of
// tests/tools/skips.list.ts are not on this tree (they stand on the writer's line) and go at the join.
//
// THE ROW, the keeper's words: "at Text 150 a card's name of two lines ("Knight's Lance") runs under its tags
// and over its own "New" and pips row on both phones, on the first hand of a new save's first ride". Found by
// floor reader 1 on stills of builds that are not main. THE TREE THIS FILE STANDS ON: main
// 57b00891ece29f0883179de1aeb3f2093a1a3a6c with the head of this file's line over it, which moves no file of
// src/ui, of src/app or of src/sim/cards (READ at GitHub by the writer: the files of src it moves are of
// src/data, src/sim/boss/lords and src/sim/enemies). So what is composed here is composed by main's own
// composer, binders and carried files.
//
// THE PICK (mine, rule 24; no line of the plan names the measure): the first hand of a first ride is reached by
// the app's own road (tests/app/helpers.ts `toHand`, from the Title of a first launch) in each judged window at
// each Text size, and composed as the page composes it (`composed`), the widths' table come. Each card's name
// is then laid as the painter lays it: on the lines it is told (src/ui/line-break.ts, by the composer), each as
// tall as the word's size times its line height, the block in its room by its `valign` (the painter's rule of
// fitting, tests/ui/warning-walk.ts `blockOf`, written there because Node has no canvas). THE RULE HELD: where
// that block stands outside the name's own room, over it or under it, it meets no other word of its own card
// and none of the card's tags. A box that only touches is no meeting; what two rooms of a carried file share by
// the file's own hand is not measured (the room is the layout's, the lines are the row's).
//
// WHAT IS HELD:
//   1. THE ROAD IS LIVE, and the rule can be met: every judged window at every Text size opens a hand of cards,
//      each card's name is composed once, some name of the road is told on two lines, and every name whose room
//      is as tall as the lines it is told stays inside its room.
//   2. (O2754) every name stands clear. BEFORE THE CURE it did not (the writer's measure on main 57b00891): where
//      a name was told on two lines in a room one line tall, its lines stood over the tags above it and over the
//      rank words under it, on the upright phone at the two larger Text sizes and the sideways phone at the
//      largest. A fault is named by its place and how far, in px.
// What is NOT held: the look; the built page (no page is opened: the block is the painter's rule written again,
// not the browser's own laying); a hand other than the first of a first ride at the judged seed; the pips, which
// are no word (the rank words beside them are measured).
//
// No number of the game is typed: windows, sizes, names and boxes are read by name. No file of src is touched.
import { beforeAll, describe, expect, it } from 'vitest';
import showcase from '../../../config/showcase.json';
import { PANE } from '../../../src/ui/binders/hand-detail';
import { bound } from '../../../src/ui/bound';
import { pctOf } from '../../../src/ui/chest-extras';
import type { Control, Item } from '../../../src/ui/compose';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { saidBy } from '../../../src/ui/own-words';
import { textScales } from '../../../src/ui/window-rule';
import type { Rect } from '../../../src/ui/window-rule';
import { WINDOW_NAMES, composed, layoutFile, makeCore, toHand } from '../../app/helpers';
import { blockOf, bottom, linesOf, meetsBy, ready, right, type Word } from '../../ui/warning-walk';

/** The time the road to the first hand may take in every window at every Text size, in ms: a real ride each. A test's patience, not a number of the game. */
const WALK_MS = 240_000;
/** The keeper's row this file is the failing test of. */
const ROW = 'O2754';
/** The screen of the hand, by its folder. */
const HAND = 'level_up';
/** The judged windows by their names in config/showcase.json (its `windows` holds a note beside them, as tests/app/hand-frame.test.ts reads it). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
/** A card of the hand among the screen's controls, by its id's head (src/ui/compose.ts). */
const CARD = 'card:';
/** A card's row in a carried file, by its name's head. */
const CARD_ROW = 'card ';
/** A card's name in a carried file, by its name's tail. */
const NAME_TAIL = ' name';
/** One line; and nothing. Counts of the test's own. */
const ONE = 1;
const NONE = 0;
/** What a room may lack of its lines' height and still hold them, in px: a sum's rounding. */
const HAIR_PX = 0.01;

/** A name of the road as it is laid. */
interface Named {
  window: string;
  pct: number;
  moment: string;
  name: string;
  /** The lines the name is drawn on. */
  lines: string[];
  /** The lines its room is tall enough for. */
  roomLines: number;
  /** How far its lines stand outside its own room, over it and under it together, in px. */
  leaves: number;
  /** What its lines meet of its own card where they stand outside its room: each with how far the two share, in px, down and across. */
  meets: { what: string; down: number; across: number }[];
}

const centreIn = (inner: Rect, outer: Rect): boolean => {
  const x = inner.x + inner.width / 2;
  const y = inner.y + inner.height / 2;
  return x >= outer.x && x <= right(outer) && y >= outer.y && y <= bottom(outer);
};
const shared = (a: Rect, b: Rect): { down: number; across: number } => ({
  down: Math.min(bottom(a), bottom(b)) - Math.max(a.y, b.y),
  across: Math.min(right(a), right(b)) - Math.max(a.x, b.x),
});

/** The name elements of the cards of a bound file, in the file's order: the binder says the name's own words in the element the carried file names so. */
function nameElements(file: LayoutFile): LayoutElement[] {
  const out: LayoutElement[] = [];
  const walk = (el: LayoutElement, inCard: boolean): void => {
    const card = inCard || (el.role === 'row' && el.name.startsWith(CARD_ROW));
    if (card && el.name.endsWith(NAME_TAIL) && saidBy(el) !== '' && el.hidden !== true) out.push(el);
    for (const kid of el.children ?? []) walk(kid, card);
  };
  for (const el of file.elements) walk(el, false);
  return out;
}

/**
 * The rows of the cards a name is read from in a bound file, by the row's own name, as `nameElements` reads them.
 *
 * TURNED Dec 11, 2026 by the screens app builder, with the yes of this file's owner, the keeper of the look
 * sample (5:13 PM MT). Since the cure of row O2925 (the cards builder's c722a735; the lead's cm192 and cm194)
 * the pane of the sideways phone at the two larger Text sizes takes a press as the open choice does: it is a
 * control whose id begins as a card's, standing after the last card (src/app/core.ts, the hand's cards: "The
 * pane is the control after the last card"), and its role is no row's, so no name is read from it here. The
 * road counted every control so begun and threw: "4 cards composed, 3 names in the bound file" (MEASURED, the
 * file alone: 2 of 2 green on the app builder's d479baf9, 2 of 2 red on c722a735 and on the line over it). Now
 * the controls judged are those laid on a row a name was read from, so a pane is judged where its name is read
 * (the iPad at the largest Text) and left out where it is not; every name judged before is judged still.
 * THE OWNER'S KEEPING, the first of his two: the throw keeps its force for a CARD. A control left out must
 * stand past the cards the hand's own state offers; a card composed with no name read is red as before.
 *
 * TURNED Dec 13, 2026 by the screens app builder, on the lead's ruling sa167 (9:47 PM MT: "The test yields in
 * WHERE it reads, not in WHAT it asks") and with the yes by path of this file's owner, the cards builder
 * (9:48:12 PM MT), read by floor reader 5. Since the page's door gives the file a script has laid for the
 * Level up hand in the carried file's place (src/ui/layouts.ts; tests/app/helpers.ts `layoutFile` likewise),
 * the binder of a laid face (src/ui/hand-face.ts) names the card's words by the item's id (`name_id`, or a
 * text key for a fallback) and leaves no text of its own on the name's element: a bound row may name its
 * words by id. BEFORE: the two finders (`nameElements`, `nameRows`) counted a name only where the element's
 * own text field was there, and the road took the name said from that field; a laid hand gave no row and
 * the road threw at its first card. NOW: all three read the words through `saidBy` (src/ui/own-words.ts),
 * the words an element shows as the screen is composed (src/ui/compose.ts, by the `nameOf` the page gives
 * it, src/app/game.ts): its own text, else its text key filled, else the shown name of its item. A name
 * that shows no words is still no name's row; the said name must still stand once among the composed words
 * of its card; every expect and every throw stands for a laid face as for a carried one. To undo: the
 * import of `saidBy` out, and the element's own text field asked again at the three lines.
 *
 * TURNED A SECOND TIME Dec 13, 2026 by the screens app builder, on the lead's lb271 (3) (9:55 PM MT: the file
 * "leaves the panes control out by what it is, not by its place in the count"; the cards builder's yes by
 * path holds this too by the lead's ruling there), read by floor reader 5. Since the core math builder's
 * cure of the lead's cm202 (src/ui/binders/hand-detail.ts `handPane`) the press laid over the pane of the
 * sideways phone at the two larger Text sizes bears in its id the place of the row it says again, no longer
 * the place after the last row shown: a number under the count the hand offers, so the road threw at it as
 * at a card without a name (MEASURED by the landing builder on the trial cut 7507e15a, the file alone: at
 * Text 125 the control named as the pane, "composed and no name of it is read in the bound file"). BEFORE:
 * the road left out a control with no name row only by the number in its id standing past the cards
 * offered. NOW: it leaves out first the control that is named as the pane is (`PANE` of that file, taken by
 * import, not typed) AND whose role is not the rows' (the role word the two finders ask of a card's row), and
 * the clause by the count stays as it stood for every other control. A row of the cards' own role that
 * bears that name (the whole choice of the iPad at the largest Text, renamed when bound) is left in: the
 * pass-over of a row a name was read from comes first and is unchanged, so it is judged where its name is
 * read, and without a name row it comes to the throw by the clause of the count as any card does. The role
 * of a composed control is a field that may be absent (src/ui/compose.ts `Control`): a control named as the
 * pane that bears no role at all is left out as the pane. A card composed with no name row of its own throws
 * as before. To undo: the import of `PANE` out and the one line of the road that asks it.
 */
function nameRows(file: LayoutFile): Set<string> {
  const out = new Set<string>();
  const walk = (el: LayoutElement, row: string | null): void => {
    const at = row ?? (el.role === 'row' && el.name.startsWith(CARD_ROW) ? el.name : null);
    if (at !== null && el.name.endsWith(NAME_TAIL) && saidBy(el) !== '' && el.hidden !== true) out.add(at);
    for (const kid of el.children ?? []) walk(kid, at);
  };
  for (const el of file.elements) walk(el, null);
  return out;
}

let walked: { names: Named[]; hands: number; cards: number; sizes: number } | null = null;
/** The first hand of a first ride in every judged window at every Text size, each name laid. Walked once. */
function road(): { names: Named[]; hands: number; cards: number; sizes: number } {
  if (walked !== null) return walked;
  const names: Named[] = [];
  let hands = NONE;
  let cards = NONE;
  for (const window of WINDOWS) for (const scale of textScales()) {
    const core = makeCore(window);
    core.setTextSize(pctOf(scale));
    toHand(core);
    const screen = core.screen();
    if (screen.id !== HAND) throw new Error(`${window}: the road ends at ${screen.id}, not at the hand`);
    hands += ONE;
    const moment = screen.moment ?? screen.id;
    const family = core.layout().family;
    const sibling = (other: string): LayoutFile | null => { try { return layoutFile(screen.id, other, family, scale); } catch { return null; } };
    // The file as the binder leaves it (src/ui/bound.ts, as tests/app/helpers.ts `composed` binds it): the names' own elements, for their style's measure.
    const file = bound(screen.id, layoutFile(screen.id, moment, family, scale), core.state(), core.ui(), !core.fixed(), sibling, core.view());
    const now = composed(core);
    const words = now.items.filter((item): item is Word => item.kind === 'text');
    const every: Control[] = now.controls.filter((control) => control.id.startsWith(CARD));
    const rows = nameRows(file);
    const controls = every.filter((control) => rows.has(control.name));
    const elements = nameElements(file);
    // A control left out is no card's: it stands past the cards the hand's own state offers (the pane).
    const overlay = core.state()?.run.overlay ?? null;
    const offered = overlay !== null && overlay.kind === 'hand' ? overlay.cards.length : NONE;
    for (const left of every) {
      if (rows.has(left.name)) continue;
      // The press laid over the pane is left out by what it is: its name, and a role that is not the rows' (the second turn, over `nameRows`).
      if (left.name === PANE && left.role !== 'row') continue;
      if (Number(left.id.slice(CARD.length)) < offered) throw new Error(`${window}, Text ${pctOf(scale)}: the card ${left.id} ("${left.name}") is composed and no name of it is read in the bound file`);
    }
    if (elements.length !== controls.length) throw new Error(`${window}, Text ${pctOf(scale)}: ${controls.length} cards composed, ${elements.length} names in the bound file`);
    controls.forEach((control, index) => {
      cards += ONE;
      const el = elements[index]!;
      const said = saidBy(el);
      const mine = words.filter((word) => word.text === said && centreIn(word.rect, control.drawn));
      if (mine.length !== ONE) throw new Error(`${window}, Text ${pctOf(scale)}: the name "${said}" is composed ${mine.length} times in its card`);
      const item = mine[0]!;
      const lines = linesOf(item, el, file);
      const block = blockOf(item, el, lines).rect;
      const line = item.sizePx * Math.max(item.lineHeight, ONE);
      const others: { what: string; rect: Rect }[] = [
        ...words.filter((word) => word !== item && centreIn(word.rect, control.drawn) && !control.over.includes(word) && !control.over.some((tag) => tag.kind === 'text' && tag.text === word.text && tag.rect.x === word.rect.x && tag.rect.y === word.rect.y)).map((word) => ({ what: `the word "${word.text}"`, rect: word.rect })),
        ...control.over.map((over: Item) => ({ what: over.kind === 'text' ? `the tag's word "${over.text}"` : 'a tag\'s plate', rect: over.rect })),
      ];
      // What of the block stands outside the name's own room, over it and under it: the room is the layout's
      // (two boxes of a carried file may share a few px by the file's own hand: no fault of the lines).
      const over: Rect = { x: block.x, y: block.y, width: block.width, height: Math.max(NONE, item.rect.y - block.y) };
      const under: Rect = { x: block.x, y: bottom(item.rect), width: block.width, height: Math.max(NONE, bottom(block) - bottom(item.rect)) };
      const outside = [over, under].filter((strip) => strip.height > HAIR_PX);
      names.push({
        window, pct: pctOf(scale), moment, name: said, lines,
        roomLines: Math.floor((item.rect.height + HAIR_PX) / line),
        leaves: outside.reduce((sum, strip) => sum + strip.height, NONE),
        meets: outside.flatMap((strip) => others.filter((other) => meetsBy(strip, other.rect)).map((other) => ({ what: other.what, ...shared(strip, other.rect) }))),
      });
    });
  }
  walked = { names, hands, cards, sizes: textScales().length };
  return walked;
}

const told = (n: Named): string => `${n.window}, Text ${n.pct}, ${n.moment}: "${n.name}" on ${n.lines.length} lines in a room of ${n.roomLines} stands on ${n.meets.map((m) => `${m.what} by ${m.down.toFixed(1)} px down`).join(', ')}`;

describe(`a card's name on two lines stands clear of its own tags and rank row (the keeper's row ${ROW})`, () => {
  beforeAll(async () => { await ready(); });

  it('the road is live: every judged window at every Text size opens the first hand of a first ride, some name of it is told on two lines, and every name whose room is as tall as its lines stays inside it', () => {
    const { names, hands, cards, sizes } = road();
    expect(hands).toBe(WINDOWS.length * sizes);
    expect(cards).toBeGreaterThan(NONE);
    expect(names.length).toBe(cards);
    expect(names.some((n) => n.lines.length > ONE), 'a name of the road is told on more lines than one').toBe(true);
    const roomy = names.filter((n) => n.roomLines >= n.lines.length);
    expect(roomy.some((n) => n.lines.length > ONE), 'a name told on two lines has a room two lines tall somewhere: the rule can be met').toBe(true);
    expect(roomy.filter((n) => n.leaves > HAIR_PX || n.meets.length > NONE).map(told)).toEqual([]);
    // Printed, not held: what the road meets (the windows, the sizes, the names on two lines).
    console.log(`${ROW}: ${hands} hands, ${cards} cards; on two lines: ${names.filter((n) => n.lines.length > ONE).map((n) => `${n.window} ${n.pct} "${n.name}" room ${n.roomLines}`).join('; ')}`);
  }, WALK_MS);

  // WAS AN EXPECTED FAIL (the lead's word of Dec 10, 2026, 10:13 AM MT, sm29); its mark is out in the head of the
  // cure (the lead's cm183): a plain test.
  it('O2754 (the first hand of a first ride): no card\'s name, laid on the lines it is told, stands on its own tags or on its own rank words, in any judged window at any Text size', () => {
    const { names } = road();
    const faults = names.filter((n) => n.meets.length > NONE).map(told);
    expect(faults).toEqual([]);
  }, WALK_MS);
});
