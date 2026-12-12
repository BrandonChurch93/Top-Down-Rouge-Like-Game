// UNDER THE BANISH PROMPT ON THE iPAD AT THE LARGEST TEXT SIZE THE CHOICE IN FOCUS STANDS WHOLE BESIDE THE LIST,
// AND IT IS THE PLAYER'S OWN CARD (the keeper's row O2768, numbered Dec 10, 2026, 12:17 PM MT; beside
// ./level-ipad-open-choice.test.ts, which holds the hand's own files, and ./banish-pane-own-card.test.ts, which
// holds the pane of the sideways phone under the same prompt).
//
// THE RULE (research/round7/compose/look/level_up/RULES.md, the rules the carried files were composed by):
//  - l.74, 150% Text size: "iPad: two halves, the three closed choices stacked at the left (481 by 108 pt each),
//    the choice in focus whole at the right (481 by 367 pt), no strip (fourth list 22 (d))".
//  - l.88, rule 11: "one open on both phones at 125% and 150% and on the iPad at 150%".
//  - The lead's row of Dec 6, 2026, 6:48 PM MT (./level-banish-hand.test.ts): "the panel stands over the hand
//    the player holds", not over the sample of the file.
//
// WHAT WAS FOUND (MEASURED on main 57b00891, Dec 10, 2026): a file of the prompt on the iPad at 150% lays, under
// the prompt's own layer, the hand's two halves: one choice twice, closed in the list and whole beside it, both
// under one rim (their `state`). The prompt's binder (src/ui/binders/level_up.ts) binds all that lies under
// that layer as the hand's own binder binds it, and that binder takes every row in the file's order for the
// cards dealt and hides each row it has no card for. A hand of three fills the three rows of the list, so the
// whole one, the last row under the layer, is hidden behind the panel on every such file.
//
// WHAT IS HELD, on every carried file of the prompt that lays a choice twice under its layer and a row of its
// list for each card dealt, bound to the first hand of a new save with its first, a middle and its last card
// asked for:
//  - the choice the file lays whole beside its list is shown, one row of the list alone wears its rim, and it
//    names the card of that row;
//  - every line that whole choice says is a line the same card says where the shape lays all its cards whole (the
//    file of the same moment and shape at the plain Text size, bound to the same hand and the same asking).
// WHAT IS NOT HELD: which choice is in focus (the card asked for or another); that a whole choice must stand
// behind the panel where the plan would rather hide it (then the list's rim has nothing to answer to, and the
// first test says so); that the whole choice holds EVERY line of its card; the panel itself
// (./level-banish-hand.test.ts); the sizes of the halves.
// No number, name or word of the game is typed here: every name is the dealt hand's, every line the binder's.
import './fit/limit-files';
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
/** The layer a file of the prompt lays between its hand and its panel (src/data/ui/styles.json `dim_layer_panel`), by its word in a file. */
const PANEL_DIM = 'panel';
/** How a file names the line of a card that says the item's name. */
const NAME_END = ' name';
/** The plain Text size, as a carried file's name tells it (tests/ui/binders/g2-kit.ts `TEXT_SIZES`). */
const PLAIN_SIZE = '';
const NONE = 0;
const ONE = 1;
const isRow = (el: LayoutElement): boolean => el.role === 'row' && el.name.startsWith('card ');
const shown = (el: LayoutElement): boolean => el.hidden !== true;
/** Where the prompt's own layer lies in a file: all before it is the hand. */
const cut = (elements: LayoutElement[]): number => elements.map((el) => el.dim).lastIndexOf(PANEL_DIM);
/** Every row of a card a file lays under the prompt's own layer, in the file's order: as the hand's binder walks them. */
const rowsOf = (elements: LayoutElement[]): LayoutElement[] => [...each(elements.slice(NONE, Math.max(cut(elements), NONE)))].filter(isRow);
/** The places among a file's rows of the choices it lays a second time: the same choice, by its name in the file, as a row before it. */
const again = (rows: LayoutElement[]): number[] => rows.map((row, i) => (rows.findIndex((other) => other.name === row.name) < i ? i : -ONE)).filter((i) => i >= NONE);
const nameLine = (holder: LayoutElement): LayoutElement | undefined => kids(holder).find((kid) => shown(kid) && kid.name.endsWith(NAME_END));
/** What a line says: an item's name by the item it names, else its own words. */
const saidBy = (el: LayoutElement): string => (el.name_id !== undefined ? nameOf(el.name_id) : said(el));
/** Every line a holder shows that says a word, the holder's own among them. */
const linesOf = (holder: LayoutElement): string[] => [...each([holder])].filter(shown).map(saidBy).filter((line) => line !== '');

describe('under the Banish prompt on the iPad at 150% the choice in focus stands whole beside the list and is the player\'s own card (RULES.md l.74, l.88; O2768)', () => {
  let dealt: State;
  let ui: RunUi;
  let asks: number[];
  let files: Carried[];
  let twoHalves: Carried[];
  const handOf = (state: State): HandOverlay => state.run.overlay as HandOverlay;
  /** A carried file's elements, a copy, bound to the dealt hand with a card asked for, as the prompt's own binder binds them. */
  const bound = (of: Carried, ask: number): LayoutElement[] => {
    const state = structuredClone(dealt);
    handOf(state).banishAsk = ask;
    const elements = structuredClone(of.file.elements);
    bind(elements, { screen: PROMPT, state, ui, file: of.file });
    return elements;
  };
  /** The file that lays the same moment on the same shape at the plain Text size: there every card is laid whole. */
  const wholeOf = (of: Carried): Carried | undefined => files.find((other) => other.moment === of.moment && other.family === of.family && other.size === PLAIN_SIZE);
  /**
   * The whole choice among rows (the one its file lays a second time) and the rows of the list (all the others),
   * by their places in the FILE: a binder may name a row anew, its place it keeps.
   */
  const halves = (of: Carried, rows: LayoutElement[] = rowsOf(of.file.elements)): { whole: LayoutElement | undefined; list: LayoutElement[] } => {
    const twice = again(rowsOf(of.file.elements));
    return { whole: rows[twice[NONE] ?? -ONE], list: rows.filter((_, i) => !twice.includes(i)) };
  };
  /** The places in the list of the rows that are shown and wear the whole choice's rim. */
  const rimmed = (list: LayoutElement[], whole: LayoutElement): number[] => list.map((row, i) => (shown(row) && whole.state !== undefined && row.state === whole.state ? i : -ONE)).filter((i) => i >= NONE);

  beforeAll(async () => {
    await widths();
    const core = makeCore();
    toHand(core);
    dealt = core.state()!;
    ui = core.ui();
    files = carried(PROMPT);
    const dealtCards = handOf(dealt).cards.length;
    const last = dealtCards - ONE;
    // The first card, a middle one and the last, each once.
    asks = [...new Set([NONE, Math.ceil(last / (ONE + ONE)), last])];
    // The files that lay one choice twice and a row of the list for each card dealt, beside a file of the plain size that lays those cards with none twice.
    twoHalves = files.filter((of) => {
      const rows = rowsOf(of.file.elements);
      const plain = wholeOf(of);
      return again(rows).length === ONE && rows.length - ONE >= dealtCards && plain !== undefined && of !== plain && rowsOf(plain.file.elements).length >= dealtCards && again(rowsOf(plain.file.elements)).length === NONE;
    });
  }, READS_FILES_MS);

  it('the bed: files of the prompt lay one choice twice under their layer, closed in the list and whole beside it under one rim, the whole one with more lines; the dealt hand is of items, and the whole choice of some file names none of them', () => {
    expect(twoHalves.length).toBeGreaterThan(NONE);
    expect(asks.length).toBeGreaterThan(NONE);
    const names = handOf(dealt).cards.map((card) => (card.item === null ? '' : nameOf(card.item)));
    expect(names.every((name) => name !== '')).toBe(true);
    for (const of of twoHalves) {
      const rows = rowsOf(of.file.elements);
      const { whole, list } = halves(of);
      // RED CONTROL: the file's own whole choice is shown, comes after every row of the list, says a name and
      // more lines than the row of the list it is laid a second time for; one row of the list wears its rim.
      const first = rows.find((row) => row.name === whole!.name)!;
      expect([of.name, shown(whole!), rows.indexOf(whole!) === rows.length - ONE, nameLine(whole!) !== undefined, linesOf(whole!).length > linesOf(first).length]).toEqual([of.name, true, true, true, true]);
      expect([of.name, rimmed(list, whole!).length]).toEqual([of.name, ONE]);
    }
    // RED CONTROL: the walk tells. Among the files are some whose whole choice names no card of the dealt hand, so
    // a whole choice left as its file lays it cannot pass by the sample's luck on every file.
    const telling = twoHalves.filter((of) => !names.includes(saidBy(nameLine(halves(of).whole!)!)));
    expect(telling.length).toBeGreaterThan(NONE);
  }, READS_FILES_MS);

  it('the whole choice beside the list is shown, one row of the list alone wears its rim, and it names the card of that row', () => {
    const got: [string, number, boolean, number, string][] = [];
    const want: [string, number, boolean, number, string][] = [];
    for (const of of twoHalves) for (const ask of asks) {
      const { whole, list } = halves(of, rowsOf(bound(of, ask)));
      const at = rimmed(list, whole!);
      const card = handOf(dealt).cards[at[NONE] ?? -ONE];
      const name = shown(whole!) ? nameLine(whole!) : undefined;
      got.push([of.name, ask, shown(whole!), at.length, name === undefined ? '' : saidBy(name)]);
      want.push([of.name, ask, true, ONE, card === undefined || card.item === null ? '' : nameOf(card.item)]);
    }
    expect(got).toEqual(want);
  }, READS_FILES_MS);

  it('every line a whole choice that is shown says is a line the same card says where the shape lays all its cards whole (it walks none while none is shown)', () => {
    const strays: [string, number, string][] = [];
    for (const of of twoHalves) for (const ask of asks) {
      const { whole, list } = halves(of, rowsOf(bound(of, ask)));
      if (!shown(whole!)) continue;
      const at = rimmed(list, whole!)[NONE];
      const card = at === undefined ? undefined : rowsOf(bound(wholeOf(of)!, ask))[at];
      const told = card === undefined || !shown(card) ? [] : linesOf(card);
      for (const line of linesOf(whole!)) if (!told.includes(line)) strays.push([of.name, ask, line]);
    }
    expect(strays).toEqual([]);
  }, READS_FILES_MS);
});
