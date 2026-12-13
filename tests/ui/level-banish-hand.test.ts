// THE BANISH PANEL STANDS OVER THE HAND THE PLAYER HOLDS (the lead's row of Dec 6, 2026, 6:48 PM MT, reader 6,
// table 26, RULED A FAULT: "with the BANISH? panel up the hand behind it is the sample of the file, not the
// hand of the player (bindBanish ...); the panel stands over the hand the player holds").
//
// A file of the Banish prompt lays a hand, then the prompt's own layer and its panel over it. Held here, on
// every carried file of the prompt, with the first, a middle and the last card of the dealt hand asked for:
//  - every card behind the panel says the name of the player's own card in its place (before, the first card
//    of the file said the card asked for and the others said the file's sample);
//  - all that the file lays under the prompt's own layer is that part as the hand's own binder binds it;
//  - the panel says the item asked for, by its name and by its picture.
// No number of the game is typed here.
import { beforeAll, describe, expect, it } from 'vitest';
import type { HandOverlay, State } from '../../src/sim/contract/index';
import { each } from '../../src/ui/bind';
import { PANE } from '../../src/ui/binders/hand-detail';
import { bind } from '../../src/ui/binders/level_up';
import type { RunUi } from '../../src/ui/flow';
import { showItem } from '../../src/ui/item-art';
import type { LayoutElement } from '../../src/ui/layouts';
import { widths } from '../../src/ui/own-words';
import { nameOf } from '../../src/ui/words';
import { makeCore, toHand } from '../app/helpers';
import { carried, FAMILIES, said } from './binders/g2-kit';

/** This test reads the carried files of the prompt: its own limit, in ms. */
const READS_FILES_MS = 60_000;
const HAND = 'level_up';
const PROMPT = 'banish_confirm';
/** The layer a file of the prompt lays between its hand and its panel (src/data/ui/styles.json `dim_layer_panel`), by its word in a file. */
const PANEL_DIM = 'panel';
const NONE = 0;
const ONE = 1;
// A whole choice laid a second time, beside its list, is no card of the hand: the hand names it as a pane (src/ui/binders/hand-detail.ts, `PANE`; the keeper's row O2768).
const isCard = (el: LayoutElement): boolean => el.role === 'row' && el.name.startsWith('card ') && el.name !== PANE;
const shown = (el: LayoutElement): boolean => el.hidden !== true;
const cut = (elements: LayoutElement[]): number => elements.map((el) => el.dim).lastIndexOf(PANEL_DIM);
/** What a card says its name is: the element the file names `<item> name`, by the item it names or by its own words. */
const nameOn = (card: LayoutElement): string => {
  const el = (card.children ?? []).find((kid) => shown(kid) && kid.name.endsWith(' name'));
  return el === undefined ? '' : el.name_id !== undefined ? nameOf(el.name_id) : said(el);
};

describe('the Banish prompt stands over the hand the player holds', () => {
  let dealt: State;
  let ui: RunUi;
  let asks: number[];
  const handOf = (state: State): HandOverlay => state.run.overlay as HandOverlay;
  const asked = (ask: number): State => { const state = structuredClone(dealt); handOf(state).banishAsk = ask; return state; };
  const files = (): ReturnType<typeof carried> => carried(PROMPT);

  beforeAll(async () => {
    await widths();
    const core = makeCore();
    toHand(core);
    dealt = core.state()!;
    ui = core.ui();
    const last = handOf(dealt).cards.length - ONE;
    asks = [...new Set([NONE, Math.floor(last / (ONE + ONE)) + (last > ONE ? NONE : ONE), last])].filter((i) => i <= last);
  }, READS_FILES_MS);

  it('stands on a dealt hand of items, on files of the four shapes that lay a hand under the prompt\'s layer', () => {
    expect(handOf(dealt).cards.every((card) => card.item !== null)).toBe(true);
    for (const family of FAMILIES) expect([family, files().some((of) => of.family === family)]).toEqual([family, true]);
    for (const of of files()) expect([of.name, cut(of.file.elements) > NONE, of.file.elements.slice(NONE, cut(of.file.elements)).filter(isCard).length >= handOf(dealt).cards.length]).toEqual([of.name, true, true]);
  }, READS_FILES_MS);

  it('every card behind the panel says the player\'s own card in its place, whichever card is asked for', () => {
    for (const of of files()) for (const ask of asks) {
      const state = asked(ask);
      const elements = structuredClone(of.file.elements);
      bind(elements, { screen: PROMPT, state, ui, file: of.file });
      const cards = elements.slice(NONE, cut(elements)).filter((el) => isCard(el) && shown(el));
      expect([of.name, ask, cards.map(nameOn)]).toEqual([of.name, ask, handOf(state).cards.map((card) => nameOf(card.item!))]);
    }
  }, READS_FILES_MS);

  it('all that the file lays under the prompt\'s layer is that part as the hand\'s own binder binds it', () => {
    for (const of of files()) for (const ask of asks) {
      const state = asked(ask);
      const want = structuredClone(of.file.elements.slice(NONE, cut(of.file.elements)));
      bind(want, { screen: HAND, state, ui, file: of.file });
      const got = structuredClone(of.file.elements);
      bind(got, { screen: PROMPT, state, ui, file: of.file });
      expect([of.name, ask, got.slice(NONE, cut(got))]).toEqual([of.name, ask, want]);
    }
  }, READS_FILES_MS);

  it('the panel says the item asked for, by its name and by its picture', () => {
    for (const of of files()) for (const ask of asks) {
      const state = asked(ask);
      const item = handOf(state).cards[ask]!.item!;
      const elements = structuredClone(of.file.elements);
      bind(elements, { screen: PROMPT, state, ui, file: of.file });
      const panel = [...each(elements.slice(cut(elements)))];
      const lines = panel.filter((el) => shown(el) && el.vars !== undefined && said(el) !== '');
      expect([of.name, ask, lines.length > NONE, lines.some((el) => said(el).includes(nameOf(item)))]).toEqual([of.name, ask, true, true]);
      const pictures = panel.filter((el) => shown(el) && el.picture !== undefined);
      const samples = [...each(structuredClone(of.file.elements).slice(cut(of.file.elements)))].filter((el) => shown(el) && el.picture !== undefined);
      for (const sample of samples) showItem(sample, item);
      expect([of.name, ask, pictures.length > NONE, pictures.map((el) => el.picture)]).toEqual([of.name, ask, true, samples.map((el) => el.picture)]);
    }
  }, READS_FILES_MS);
});
