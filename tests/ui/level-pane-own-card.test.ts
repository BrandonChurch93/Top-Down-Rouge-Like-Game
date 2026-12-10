// THE PANE BESIDE THE ROWS OF A HAND SAYS THE PLAYER'S OWN CARD (the keeper's row O2755, Dec 10, 2026: "on the
// sideways phone at Text 150 the pane beside the cards of the first hand reads a Greatsword's words while the
// three cards offered are others (Knight's Lance, Blight Curse, Troll's Heart; the ride carries a Greatsword)").
//
// THE RULE (research/round7/compose/look/level_up/RULES.md, the rules the carried files were composed by):
//  - l.72, 125% Text size, sideways phone: "a list of closed rows at the left ... and one pane ... between the
//    list and the rail with the stat lines and foot lines of the choice in focus; the row in focus and the pane
//    wear the same gold rim"; l.74, 150%: "list 320 pt wide and pane 238 by 304 pt".
//  - l.23, rule 10: "Where one choice is open in a pane (the sideways phone at 125% and 150%, the iPad at 150%),
//    the pane's first line is the open choice's name, in the name's role, over the stat lines."
//
// WHAT WAS FOUND (MEASURED on main 57b00891, Dec 10, 2026, by binding every carried file of the hand to the
// first hand of a new save): a file of the sideways phone at 125% and at 150% lays the open choice in an element
// the file names `card pane`, with the sample's name by its `name_id` and the sample's stat lines and foot lines
// by their keys. The hand's binder (src/ui/binders/level_up.ts `bindHand`) binds the rows (`isCard`: a row whose
// name begins `card `) and never the pane: no file of src names it. So the rows say the three cards dealt and
// the pane says the file's sample still, name and lines; and the lines of the dealt cards stand nowhere on that
// shape, for the rows there are closed.
//
// WHAT IS HELD, on every carried file of the hand that lays such a pane and a row for each card dealt (a file of
// a shorter hand is left out: it has no row for the dealt hand's last card), bound to the first hand of a new save:
//  - a pane that is shown names the card of the row that wears the pane's own rim (its `state`), and one row
//    alone wears it;
//  - every line such a pane says beside its name is a line that same card says where the shape lays it whole (the
//    file of the same moment and shape at the plain Text size, bound to the same hand): none of another item.
// WHAT IS NOT HELD: that a pane must stand (a pane the binder does not show holds nothing here; kit/addenda/
// 037-level-up-is-a-moment.md lays another hand, and which stands is not a test's to say); which row wears the rim
// where the app tells a focus (RunFacts.handFocus); that the pane holds EVERY line of its card; the same pane in
// the files of banish_confirm and of teach_captions; the iPad at 150%, where the open choice is a row of its own.
// No number, name or word of the game is typed here: every name is the dealt hand's, every line the binder's.
import { beforeAll, describe, expect, it } from 'vitest';
import type { HandOverlay, State } from '../../src/sim/contract/index';
import { each, kids } from '../../src/ui/bind';
import { bind } from '../../src/ui/binders/level_up';
import type { RunUi } from '../../src/ui/flow';
import type { LayoutElement } from '../../src/ui/layouts';
import { widths } from '../../src/ui/own-words';
import { nameOf } from '../../src/ui/words';
import { makeCore, toHand } from '../app/helpers';
import { carried, said } from './binders/g2-kit';
import type { Carried } from './binders/g2-kit';
import { READS_FILES_MS } from './fit/patience';

const HAND = 'level_up';
/** The name a file of the hand gives the element that lays its open choice beside the rows. */
const PANE = 'card pane';
/** How a file names the line of a card or of a pane that says the item's name. */
const NAME_END = ' name';
/** The plain Text size, as a carried file's name tells it (tests/ui/binders/g2-kit.ts `TEXT_SIZES`). */
const PLAIN_SIZE = '';
const NONE = 0;
const ONE = 1;
const isRow = (el: LayoutElement): boolean => el.role === 'row' && el.name.startsWith('card ');
const shown = (el: LayoutElement): boolean => el.hidden !== true;
const paneOf = (elements: LayoutElement[]): LayoutElement | undefined => elements.find((el) => el.name === PANE);
const nameLine = (holder: LayoutElement): LayoutElement | undefined => kids(holder).find((kid) => shown(kid) && kid.name.endsWith(NAME_END));
/** What a line says: an item's name by the item it names, else its own words. */
const saidBy = (el: LayoutElement): string => (el.name_id !== undefined ? nameOf(el.name_id) : said(el));
/** Every line a holder shows that says a word, the holder's own among them. */
const linesOf = (holder: LayoutElement): string[] => [...each([holder])].filter(shown).map(saidBy).filter((line) => line !== '');

describe('the pane beside the rows of a hand says the player\'s own card (RULES.md l.23, l.72, l.74; O2755)', () => {
  let dealt: State;
  let ui: RunUi;
  let files: Carried[];
  let withPane: Carried[];
  const handOf = (state: State): HandOverlay => state.run.overlay as HandOverlay;
  /** A carried file's elements, a copy, bound to the dealt hand as the hand's own binder binds them. */
  const bound = (of: Carried): LayoutElement[] => {
    const elements = structuredClone(of.file.elements);
    bind(elements, { screen: HAND, state: structuredClone(dealt), ui, file: of.file });
    return elements;
  };
  /** The file that lays the same moment on the same shape at the plain Text size: there a card is laid whole. */
  const wholeOf = (of: Carried): Carried | undefined => files.find((other) => other.moment === of.moment && other.family === of.family && other.size === PLAIN_SIZE);
  /** The places among a file's rows of those that wear the pane's rim. */
  const rimmed = (elements: LayoutElement[], pane: LayoutElement): number[] => elements.filter(isRow).map((row, i) => (shown(row) && pane.state !== undefined && row.state === pane.state ? i : -ONE)).filter((i) => i >= NONE);

  beforeAll(async () => {
    await widths();
    const core = makeCore();
    toHand(core);
    dealt = core.state()!;
    ui = core.ui();
    files = carried(HAND);
    // The files that lay a pane and a row for each card dealt, beside a file that lays those cards whole (a
    // file of a shorter hand has no row for the dealt hand's last card and is no bed of this test).
    const dealtCards = handOf(dealt).cards.length;
    const holds = (of: Carried | undefined): boolean => of !== undefined && of.file.elements.filter(isRow).length >= dealtCards;
    withPane = files.filter((of) => paneOf(of.file.elements) !== undefined && holds(of) && holds(wholeOf(of)));
  }, READS_FILES_MS);

  it('the bed: files of the hand lay a pane with a name and lines of its own, each beside a file that lays its cards whole; the dealt hand is of items, and the pane of some file names none of them', () => {
    expect(withPane.length).toBeGreaterThan(NONE);
    const names = handOf(dealt).cards.map((card) => (card.item === null ? '' : nameOf(card.item)));
    expect(names.every((name) => name !== '')).toBe(true);
    for (const of of withPane) {
      const pane = paneOf(of.file.elements)!;
      const name = nameLine(pane);
      // RED CONTROL: the file's own pane is shown and says a name and more lines than its name.
      expect([of.name, shown(pane), name !== undefined, linesOf(pane).length > ONE]).toEqual([of.name, true, true, true]);
      expect([of.name, rimmed(of.file.elements, pane).length]).toEqual([of.name, ONE]);
      // The shape lays the same moment at the plain size with no pane: there a card is laid whole.
      expect([of.name, paneOf(wholeOf(of)!.file.elements) === undefined]).toEqual([of.name, true]);
    }
    // RED CONTROL: the walk tells. Among the files are some whose own pane names no card of the dealt hand, so a
    // pane left as its file lays it cannot pass by the sample's luck on every file.
    const telling = withPane.filter((of) => !names.includes(saidBy(nameLine(paneOf(of.file.elements)!)!)));
    expect(telling.length).toBeGreaterThan(NONE);
  }, READS_FILES_MS);

  it('a pane that is shown names the card of the row that wears its rim, and one row alone wears it', () => {
    const got: [string, number, string][] = [];
    const want: [string, number, string][] = [];
    for (const of of withPane) {
      const elements = bound(of);
      const pane = paneOf(elements);
      if (pane === undefined || !shown(pane)) continue;
      const rows = rimmed(elements, pane);
      const card = handOf(dealt).cards[rows[NONE] ?? -ONE];
      const name = nameLine(pane);
      got.push([of.name, rows.length, name === undefined ? '' : saidBy(name)]);
      want.push([of.name, ONE, card === undefined || card.item === null ? '' : nameOf(card.item)]);
    }
    expect(got).toEqual(want);
  }, READS_FILES_MS);

  it('every line such a pane says beside its name is a line the same card says where the shape lays it whole', () => {
    const strays: [string, string][] = [];
    for (const of of withPane) {
      const elements = bound(of);
      const pane = paneOf(elements);
      if (pane === undefined || !shown(pane)) continue;
      const at = rimmed(elements, pane)[NONE];
      const whole = wholeOf(of);
      const card = at === undefined || whole === undefined ? undefined : bound(whole).filter(isRow)[at];
      const told = card === undefined || !shown(card) ? [] : linesOf(card);
      const name = nameLine(pane);
      const lines = [...each(kids(pane))].filter((el) => shown(el) && el !== name).map(saidBy).filter((line) => line !== '');
      for (const line of lines) if (!told.includes(line)) strays.push([of.name, line]);
    }
    expect(strays).toEqual([]);
  }, READS_FILES_MS);
});
