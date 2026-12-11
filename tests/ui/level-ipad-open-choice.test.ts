// ON THE iPAD AT THE LARGEST TEXT SIZE THE CHOICE IN FOCUS STANDS WHOLE BESIDE THE LIST, AND IT IS THE PLAYER'S
// OWN CARD (the keeper's word of Dec 10, 2026, 12:07 PM MT, his third thing: "on the iPad at Text 150 the open
// choice hidden by the binder for a hand of three: read the rule first and say fault or plan"; beside
// ./level-pane-own-card.test.ts, the row O2755, which holds the pane of the sideways phone).
//
// THE RULE (research/round7/compose/look/level_up/RULES.md, the rules the carried files were composed by):
//  - l.74, 150% Text size: "iPad: two halves, the three closed choices stacked at the left (481 by 108 pt each),
//    the choice in focus whole at the right (481 by 367 pt), no strip (fourth list 22 (d))".
//  - l.88, rule 11: "one open on both phones at 125% and 150% and on the iPad at 150%; on the computer never ...
//    The upright form, the two halves of the iPad and the sideways list and pane are as under Arrangement."
//  - l.23, rule 10: "Where one choice is open in a pane (the sideways phone at 125% and 150%, the iPad at 150%),
//    the pane's first line is the open choice's name, in the name's role, over the stat lines."
//
// WHAT WAS FOUND (MEASURED on main 57b00891, Dec 10, 2026): a file of the hand on the iPad at 150% lays one of
// its choices twice, once closed in the list at the left and once whole at the right, both under one rim (their
// `state`). The hand's binder (src/ui/binders/level_up.ts, bindHand) takes every row of the file in the file's
// order for the cards dealt and hides each row it has no card for. A hand of three fills the three rows of the
// list, so the whole one, the file's last row, is hidden on every such file: where the file lays the choice in
// focus whole nothing of a card is laid, and the lines the file lays in the whole choice alone no row says.
//
// WHAT IS HELD, on every carried file of the hand that lays a choice twice and a row of its list for each card
// dealt, bound to the first hand of a new save:
//  - the choice the file lays whole beside its list is shown, one row of the list alone wears its rim, and it
//    names the card of that row;
//  - every line that whole choice says is a line the same card says where the shape lays all its cards whole (the
//    file of the same moment and shape at the plain Text size, bound to the same hand).
// WHAT IS NOT HELD: which choice is in focus; that the list's rows stay as they are when the focus moves; that
// the whole choice holds EVERY line of its card; the prompt's files and the lessons' files that lay the same two
// halves; the sizes of the halves.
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

const HAND = 'level_up';
/** How a file names the line of a card that says the item's name. */
const NAME_END = ' name';
/** The plain Text size, as a carried file's name tells it (tests/ui/binders/g2-kit.ts `TEXT_SIZES`). */
const PLAIN_SIZE = '';
const NONE = 0;
const ONE = 1;
const isRow = (el: LayoutElement): boolean => el.role === 'row' && el.name.startsWith('card ');
const shown = (el: LayoutElement): boolean => el.hidden !== true;
/** Every row of a card a file lays, in the file's order: as the hand's binder walks them. */
const rowsOf = (elements: LayoutElement[]): LayoutElement[] => [...each(elements)].filter(isRow);
/** The places among a file's rows of the choices it lays a second time: the same choice, by its name in the file, as a row before it. */
const again = (rows: LayoutElement[]): number[] => rows.map((row, i) => (rows.findIndex((other) => other.name === row.name) < i ? i : -ONE)).filter((i) => i >= NONE);
const nameLine = (holder: LayoutElement): LayoutElement | undefined => kids(holder).find((kid) => shown(kid) && kid.name.endsWith(NAME_END));
/** What a line says: an item's name by the item it names, else its own words. */
const saidBy = (el: LayoutElement): string => (el.name_id !== undefined ? nameOf(el.name_id) : said(el));
/** Every line a holder shows that says a word, the holder's own among them. */
const linesOf = (holder: LayoutElement): string[] => [...each([holder])].filter(shown).map(saidBy).filter((line) => line !== '');

describe('on the iPad at 150% the choice in focus stands whole beside the list and is the player\'s own card (RULES.md l.74, l.88, l.23)', () => {
  let dealt: State;
  let ui: RunUi;
  let files: Carried[];
  let twoHalves: Carried[];
  const handOf = (state: State): HandOverlay => state.run.overlay as HandOverlay;
  /** A carried file's elements, a copy, bound to the dealt hand as the hand's own binder binds them. */
  const bound = (of: Carried): LayoutElement[] => {
    const elements = structuredClone(of.file.elements);
    bind(elements, { screen: HAND, state: structuredClone(dealt), ui, file: of.file });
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
    files = carried(HAND);
    const dealtCards = handOf(dealt).cards.length;
    // The files that lay one choice twice and a row of the list for each card dealt, beside a file of the plain size that lays those cards with none twice.
    twoHalves = files.filter((of) => {
      const rows = rowsOf(of.file.elements);
      const plain = wholeOf(of);
      return again(rows).length === ONE && rows.length - ONE >= dealtCards && plain !== undefined && of !== plain && rowsOf(plain.file.elements).length >= dealtCards && again(rowsOf(plain.file.elements)).length === NONE;
    });
  }, READS_FILES_MS);

  it('the bed: files of the hand lay one choice twice, closed in the list and whole beside it under one rim, the whole one with more lines; the dealt hand is of items, and the whole choice of some file names none of them', () => {
    expect(twoHalves.length).toBeGreaterThan(NONE);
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
    const got: [string, boolean, number, string][] = [];
    const want: [string, boolean, number, string][] = [];
    for (const of of twoHalves) {
      const { whole, list } = halves(of, rowsOf(bound(of)));
      const at = rimmed(list, whole!);
      const card = handOf(dealt).cards[at[NONE] ?? -ONE];
      const name = shown(whole!) ? nameLine(whole!) : undefined;
      got.push([of.name, shown(whole!), at.length, name === undefined ? '' : saidBy(name)]);
      want.push([of.name, true, ONE, card === undefined || card.item === null ? '' : nameOf(card.item)]);
    }
    expect(got).toEqual(want);
  }, READS_FILES_MS);

  it('every line a whole choice that is shown says is a line the same card says where the shape lays all its cards whole (it walks none while none is shown)', () => {
    const strays: [string, string][] = [];
    for (const of of twoHalves) {
      const { whole, list } = halves(of, rowsOf(bound(of)));
      if (!shown(whole!)) continue;
      const at = rimmed(list, whole!)[NONE];
      const card = at === undefined ? undefined : rowsOf(bound(wholeOf(of)!))[at];
      const told = card === undefined || !shown(card) ? [] : linesOf(card);
      for (const line of linesOf(whole!)) if (!told.includes(line)) strays.push([of.name, line]);
    }
    expect(strays).toEqual([]);
  }, READS_FILES_MS);
});
