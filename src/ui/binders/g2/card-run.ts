// THE RUN OF A CHOICE'S CARDS, GROWN PAST THE CARDS ITS FILE HOLDS.
//   game-plan/LEAD-RULINGS.md LR360: "The choice shows every ready change and `Not now`, with no cap (exact rules
//   D3). ... Three or more are shown whole wherever they fit ...; where they do not, the cards scroll along their
//   own run (down where they are stacked, across where they stand side by side), whole cards with one cut card to
//   show there is more, and `Not now` with its helper stays fixed outside the scroll."
// The planning composed the choice of three (`choice_many_scrolling`, twelve files); the rules can make more ready
// than three, and no file holds a fourth card. This lays one: a copy of a card of the file, set after the last
// along the run, at the file's own gap.
//   Where the file holds the cards in a window that scrolls (its `clip`), the window's length grows by the card.
//   Where it lays them whole with no window (three fit), and the grown run still fits its room, nothing more.
//   Where the grown run does not fit: a window is laid about the run, of the kind the composed files lay (their
//   name, `clip: "y"` down a stack, `clip: "x"` with `content_w` along a row; src/ui/compose.ts scrolls both).
// PICKS, each for want of a composed file of four (LR360 names the scroll and no figure of it):
//   1. THE CARD COPIED is the last of the run that is of the change's kind (by the word of its badge) and is laid
//      as the run's last card is (open with its lines, or closed); where none is, the last card.
//   2. THE ROOM of a window laid here: it begins the cards' gap before the first card, so that no card moves at
//      rest and the first card's edge is not cut; it ends the gap before the next thing of the file that stands
//      after the run in its lane (NOT NOW under a stack), and at the edge of the family's design box where nothing
//      does (src/data/ui/rules.json `shapes.design_box`). The card after the last whole one is so cut by the room.
//   3. A window laid here draws no scroll bar down a stack: the composed windows keep a bar's room beside their
//      cards and the cards of a file with no window fill their lane; the cut card tells there is more.
// No number of the game is typed: every figure is a box of the file or the family's design box.
import type { LayoutElement } from '../../layouts';
import { FAMILIES, designBox, referenceSize } from '../../window-rule';
import type { Family } from '../../window-rule';

const [X, Y, W, H] = [0, 1, 2, 3] as const;
type Box = [number, number, number, number];
/** The name the composed files give the window of their cards (choice_many_scrolling_*). */
export const RUN_WINDOW = 'ready changes';
/** As many cards as tell the way of a run and its gap: a file of fewer is never grown. */
export const RUN_TELLS = 2;
const boxOf = (el: LayoutElement): Box => el.box as Box;

/** The run of a file's cards: the list that holds them, the element whose list it is (null at the top), the cards in order. */
export interface Run { holder: LayoutElement[]; window: LayoutElement | null; cards: LayoutElement[] }

/**
 * The cards of the run: each card's first naming, in the file's order, of the list that holds the most of them
 * (a narrow file names a card twice, once in the run and once as the words set apart, which is no card of the run).
 */
export function runOf(elements: LayoutElement[], isCard: (el: LayoutElement) => boolean): Run | null {
  const named = new Set<string>();
  const runs: Run[] = [];
  const walk = (holder: LayoutElement[], window: LayoutElement | null): void => {
    const cards: LayoutElement[] = [];
    for (const el of holder) {
      if (isCard(el)) { if (!named.has(el.name) && el.box !== undefined) { named.add(el.name); cards.push(el); } } else if (el.children !== undefined) walk(el.children, el);
    }
    if (cards.length > 0) runs.push({ holder, window, cards });
  };
  walk(elements, null);
  return runs.reduce<Run | null>((most, run) => (most === null || run.cards.length > most.cards.length ? run : most), null);
}

/** The family a file is laid for, by the size of the picture it lays under all else. */
function familyOf(elements: LayoutElement[]): Family | null {
  const under = elements.find((el) => el.bleed === true && el.box !== undefined);
  if (under === undefined) return null;
  const [, , w, h] = boxOf(under);
  return FAMILIES.find((family) => referenceSize(family).width === w && referenceSize(family).height === h) ?? null;
}

/**
 * The run grown to `count` cards. `like(cards, place)` names the card of the file that the card of that place is a
 * copy of. Returns the cards of the run, the new ones last; the file's own where nothing is grown.
 */
export function growRun(elements: LayoutElement[], count: number, isCard: (el: LayoutElement) => boolean, like: (cards: readonly LayoutElement[], place: number) => LayoutElement): LayoutElement[] {
  const run = runOf(elements, isCard);
  if (run === null) return [];
  const first = [...run.cards];
  // The way of the run and its gap are told by two cards; a file of one card is never grown.
  if (count <= first.length || first.length < RUN_TELLS) return first;
  const [a, b] = [boxOf(first[first.length - RUN_TELLS]!), boxOf(first[first.length - 1]!)];
  const down = b[Y] >= a[Y] + a[H];
  const [at, size] = down ? [Y, H] as const : [X, W] as const;
  const gap = b[at] - (a[at] + a[size]);
  const cards = [...first];
  for (let place = first.length; place < count; place++) {
    const from = like(first, place);
    const before = cards[cards.length - 1]!;
    const copy = structuredClone(from);
    copy.name = `${from.name} +${place}`;
    const box: Box = [...boxOf(from)];
    box[at] = boxOf(before)[at] + boxOf(before)[size] + gap;
    copy.box = box;
    run.holder.splice(run.holder.indexOf(before) + 1, 0, copy);
    cards.push(copy);
  }
  const start = boxOf(cards[0]!)[at];
  const last = boxOf(cards[cards.length - 1]!);
  const end = last[at] + last[size];
  const grown = end - (b[at] + b[size]);
  if (run.window !== null) {
    // The file's own window: as much longer as the run is.
    if (down && run.window.content_h !== undefined) run.window.content_h += grown;
    if (!down && run.window.content_w !== undefined) run.window.content_w += grown;
    return cards;
  }
  // The room of the run, along it: to the next thing of the file after it in its lane, else to the design box's edge.
  const family = familyOf(elements);
  if (family === null) return cards;
  const [across, breadth] = down ? [X, W] as const : [Y, H] as const;
  const lane = Math.min(...cards.map((c) => boxOf(c)[across]));
  const wide = Math.max(...cards.map((c) => boxOf(c)[across] + boxOf(c)[breadth])) - lane;
  const design = designBox(family);
  const edge = down ? design.y + design.height : design.x + design.width;
  const filed = b[at] + b[size];
  const after = run.holder
    .filter((el) => !cards.includes(el) && el.box !== undefined && el.bleed !== true && el.hidden !== true)
    .map(boxOf)
    .filter((box) => box[at] >= filed && box[across] < lane + wide && box[across] + box[breadth] > lane)
    .map((box) => box[at] - gap);
  const room = Math.min(edge, ...after);
  if (end <= room) return cards;
  const origin = start - gap;
  const box: Box = down ? [lane, origin, wide, room - origin] : [origin, lane, room - origin, wide];
  for (const card of cards) { const own = boxOf(card); card.box = [own[X] - box[X], own[Y] - box[Y], own[W], own[H]]; }
  const window: LayoutElement = { name: RUN_WINDOW, box, clip: down ? 'y' : 'x', children: cards, ...(down ? { scrollbar: false } : { content_w: end + gap - origin }) };
  run.holder.splice(run.holder.indexOf(cards[0]!), cards.length, window);
  return cards;
}
