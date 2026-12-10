// UNDER THE BANISH PROMPT THE PANE BESIDE THE ROWS SAYS THE PLAYER'S OWN CARD (the keeper's row O2755, his word
// of Dec 10, 2026, 12:07 PM MT: "the same pane in the 8 files of banish_confirm, under O2755"; beside
// ./level-pane-own-card.test.ts, which holds the hand's own files).
//
// THE RULE (research/round7/compose/look/level_up/RULES.md, the rules the carried files were composed by):
//  - l.72, 125% Text size, sideways phone: "a list of closed rows at the left ... and one pane ... between the
//    list and the rail with the stat lines and foot lines of the choice in focus; the row in focus and the pane
//    wear the same gold rim"; l.74, 150%: "list 320 pt wide and pane 238 by 304 pt".
//  - l.23, rule 10: "Where one choice is open in a pane (the sideways phone at 125% and 150%, the iPad at 150%),
//    the pane's first line is the open choice's name, in the name's role, over the stat lines."
//  - The lead's row of Dec 6, 2026, 6:48 PM MT (./level-banish-hand.test.ts): "the panel stands over the hand
//    the player holds", not over the sample of the file.
//
// WHAT WAS FOUND (MEASURED on main 57b00891, Dec 10, 2026): a file of the prompt on the sideways phone at 125%
// and at 150% lays, under the prompt's own layer, the hand's rows and the element the hand's files name
// `card pane`, with the sample's name and lines. The prompt's binder (src/ui/binders/level_up.ts) binds all that
// lies under that layer as the hand's own binder binds it, and that binder binds the rows and never the pane.
// So behind the panel the rows say the cards dealt and the pane says the file's sample.
//
// WHAT IS HELD, on every carried file of the prompt that lays such a pane under its layer, bound to the first
// hand of a new save with its first, a middle and its last card asked for:
//  - a pane that is shown names the card of the row that wears the pane's own rim (its `state`), and one row
//    alone wears it;
//  - every line such a pane says beside its name is a line that same card says where the shape lays it whole (the
//    file of the same moment and shape at the plain Text size, bound to the same hand and the same asking).
// WHAT IS NOT HELD: that a pane must stand behind the panel (a pane the binder does not show holds nothing
// here); which row wears the rim (the card asked for or another); that the pane holds EVERY line of its card;
// the panel itself (./level-banish-hand.test.ts).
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

const PROMPT = 'banish_confirm';
/** The name a file of the hand gives the element that lays its open choice beside the rows. */
const PANE = 'card pane';
/** How a file names the line of a card or of a pane that says the item's name. */
const NAME_END = ' name';
/** The layer a file of the prompt lays between its hand and its panel (src/data/ui/styles.json `dim_layer_panel`), by its word in a file. */
const PANEL_DIM = 'panel';
/** The plain Text size, as a carried file's name tells it (tests/ui/binders/g2-kit.ts `TEXT_SIZES`). */
const PLAIN_SIZE = '';
const NONE = 0;
const ONE = 1;
const isRow = (el: LayoutElement): boolean => el.role === 'row' && el.name.startsWith('card ');
const shown = (el: LayoutElement): boolean => el.hidden !== true;
/** Where the prompt's own layer lies in a file: all before it is the hand. */
const cut = (elements: LayoutElement[]): number => elements.map((el) => el.dim).lastIndexOf(PANEL_DIM);
/** What a file lays under the prompt's own layer. */
const under = (elements: LayoutElement[]): LayoutElement[] => elements.slice(NONE, Math.max(cut(elements), NONE));
const paneOf = (elements: LayoutElement[]): LayoutElement | undefined => under(elements).find((el) => el.name === PANE);
const nameLine = (holder: LayoutElement): LayoutElement | undefined => kids(holder).find((kid) => shown(kid) && kid.name.endsWith(NAME_END));
/** What a line says: an item's name by the item it names, else its own words. */
const saidBy = (el: LayoutElement): string => (el.name_id !== undefined ? nameOf(el.name_id) : said(el));
/** Every line a holder shows that says a word, the holder's own among them. */
const linesOf = (holder: LayoutElement): string[] => [...each([holder])].filter(shown).map(saidBy).filter((line) => line !== '');

describe('under the Banish prompt the pane beside the rows says the player\'s own card (RULES.md l.23, l.72, l.74; O2755)', () => {
  let dealt: State;
  let ui: RunUi;
  let asks: number[];
  let files: Carried[];
  let withPane: Carried[];
  const handOf = (state: State): HandOverlay => state.run.overlay as HandOverlay;
  /** A carried file's elements, a copy, bound to the dealt hand with a card asked for, as the prompt's own binder binds them. */
  const bound = (of: Carried, ask: number): LayoutElement[] => {
    const state = structuredClone(dealt);
    handOf(state).banishAsk = ask;
    const elements = structuredClone(of.file.elements);
    bind(elements, { screen: PROMPT, state, ui, file: of.file });
    return elements;
  };
  /** The file that lays the same moment on the same shape at the plain Text size: there a card is laid whole. */
  const wholeOf = (of: Carried): Carried | undefined => files.find((other) => other.moment === of.moment && other.family === of.family && other.size === PLAIN_SIZE);
  /** The places among the rows under the layer of those that wear the pane's rim. */
  const rimmed = (elements: LayoutElement[], pane: LayoutElement): number[] => under(elements).filter(isRow).map((row, i) => (shown(row) && pane.state !== undefined && row.state === pane.state ? i : -ONE)).filter((i) => i >= NONE);

  beforeAll(async () => {
    await widths();
    const core = makeCore();
    toHand(core);
    dealt = core.state()!;
    ui = core.ui();
    const last = handOf(dealt).cards.length - ONE;
    asks = [...new Set([NONE, Math.floor(last / (ONE + ONE)) + (last > ONE ? NONE : ONE), last])].filter((i) => i <= last);
    files = carried(PROMPT);
    // The files that lay a pane and a row for each card dealt under their layer, beside a file that lays those cards whole.
    const dealtCards = handOf(dealt).cards.length;
    const holds = (of: Carried | undefined): boolean => of !== undefined && under(of.file.elements).filter(isRow).length >= dealtCards;
    withPane = files.filter((of) => paneOf(of.file.elements) !== undefined && holds(of) && holds(wholeOf(of)));
  }, READS_FILES_MS);

  it('the bed: files of the prompt lay a pane with a name and lines of its own under their layer, each beside a file that lays its cards whole; the dealt hand is of items, and the pane of some file names none of them', () => {
    expect(withPane.length).toBeGreaterThan(NONE);
    expect(asks.length).toBeGreaterThan(NONE);
    const names = handOf(dealt).cards.map((card) => (card.item === null ? '' : nameOf(card.item)));
    expect(names.every((name) => name !== '')).toBe(true);
    for (const of of withPane) {
      const pane = paneOf(of.file.elements)!;
      const name = nameLine(pane);
      // RED CONTROL: the file's own pane is shown and says a name and more lines than its name; one row wears its rim.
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

  it('a pane that is shown names the card of the row that wears its rim, and one row alone wears it, whichever card is asked for', () => {
    const got: [string, number, number, string][] = [];
    const want: [string, number, number, string][] = [];
    for (const of of withPane) for (const ask of asks) {
      const elements = bound(of, ask);
      const pane = paneOf(elements);
      if (pane === undefined || !shown(pane)) continue;
      const rows = rimmed(elements, pane);
      const card = handOf(dealt).cards[rows[NONE] ?? -ONE];
      const name = nameLine(pane);
      got.push([of.name, ask, rows.length, name === undefined ? '' : saidBy(name)]);
      want.push([of.name, ask, ONE, card === undefined || card.item === null ? '' : nameOf(card.item)]);
    }
    expect(got).toEqual(want);
  }, READS_FILES_MS);

  it('every line such a pane says beside its name is a line the same card says where the shape lays it whole', () => {
    const strays: [string, number, string][] = [];
    for (const of of withPane) for (const ask of asks) {
      const elements = bound(of, ask);
      const pane = paneOf(elements);
      if (pane === undefined || !shown(pane)) continue;
      const at = rimmed(elements, pane)[NONE];
      const whole = wholeOf(of);
      const card = at === undefined || whole === undefined ? undefined : under(bound(whole, ask)).filter(isRow)[at];
      const told = card === undefined || !shown(card) ? [] : linesOf(card);
      const name = nameLine(pane);
      const lines = [...each(kids(pane))].filter((el) => shown(el) && el !== name).map(saidBy).filter((line) => line !== '');
      for (const line of lines) if (!told.includes(line)) strays.push([of.name, ask, line]);
    }
    expect(strays).toEqual([]);
  }, READS_FILES_MS);
});
