// THE ELEMENT A PAGE SAYS OF A WEAPON IS THE ELEMENT THE RULES HOLD FOR IT (row O1600 of work/OWED.md: "The
// Armoury reads a weapon's element by a second reader ...: the page and the rules could differ there; and the
// Banish confirm's element is held by no test of its own").
//
// The rules' own door is src/sim/weapons/recipes.ts `factsOf` (the weapon table of the systems file). Held here,
// with no reader of the page's own asked what the element is:
//  - the Armoury: on every carried file of a weapon's moment, with that weapon chosen, the detail's one line of
//    an element says the word the rules hold for the weapon; an entry that is no weapon shows none;
//  - the Banish confirm: on every carried file of the prompt, over a hand whose first card is each weapon of
//    the rules in turn, the card behind the panel says that weapon's element by one line, and the panel itself
//    says none; a card that is no weapon says none.
// No number of the game is typed here.
import './fit/limit-loop';
import { beforeAll, describe, expect, it } from 'vitest';
import { weapons } from '../../src/data/index';
import type { HandOverlay, State } from '../../src/sim/contract/index';
import { factsOf } from '../../src/sim/weapons/recipes';
import { each, named } from '../../src/ui/bind';
import { armouryMoment, entries, sectionOf, show, shownView } from '../../src/ui/binders/codex_armoury';
import type { ArmouryView } from '../../src/ui/binders/codex_armoury';
import { PANE } from '../../src/ui/binders/hand-detail';
import { bind } from '../../src/ui/binders/level_up';
import type { RunUi } from '../../src/ui/flow';
import type { LayoutElement } from '../../src/ui/layouts';
import { widths } from '../../src/ui/own-words';
import { hasWords, nameOf, words } from '../../src/ui/words';
import { makeCore, toHand } from '../app/helpers';
import { carried, FAMILIES, said } from './binders/g2-kit';
import { READS_FILES_MS, RIDES_LOOP_MS } from './fit/patience';

/** The head of an element's key in the text (game-plan/GAME-PLAN-text.md l.761 to l.770, `card.element.steel` and its five fellows). */
const ELEMENT_KEY = 'card.element.';
const ARMOURY = 'codex_armoury';
const PROMPT = 'banish_confirm';
/** The layer a file of the prompt lays between its hand and its panel (src/data/ui/styles.json `dim_layer_panel`), by its word in a file. */
const PANEL_DIM = 'panel';
const NONE = 0;
const ONE = 1;
const shown = (el: LayoutElement): boolean => el.hidden !== true;
const isCard = (el: LayoutElement): boolean => el.role === 'row' && el.name.startsWith('card ');
/** The lines of an element that show in a part of a page: what each says, in its place's order. */
const elementLines = (part: LayoutElement[]): string[] => {
  const out: string[] = [];
  const walk = (el: LayoutElement): void => {
    if (!shown(el)) return;
    if (el.text_key?.startsWith(ELEMENT_KEY) === true) out.push(said(el));
    for (const kid of el.children ?? []) walk(kid);
  };
  for (const el of part) walk(el);
  return out;
};
/** The weapons of the data, and the element the rules hold for each: the rules' own door, asked here and nowhere in the page. */
const WEAPONS = Object.keys(weapons);
const ruled = (id: string): string => factsOf(id)!.element;
/** The words the text holds for the six elements. */
const SAID = (): string[] => WEAPONS.map(ruled).filter((element, i, all) => all.indexOf(element) === i);

describe('the element a page says of a weapon is the rules\'', () => {
  it('the rules hold an element for every weapon of the data, and the text says each by a word of its own', () => {
    expect(WEAPONS.length).toBeGreaterThan(NONE);
    for (const id of WEAPONS) expect([id, factsOf(id)?.element !== undefined && factsOf(id)!.element !== '']).toEqual([id, true]);
    const keys = SAID().map((element) => `${ELEMENT_KEY}${element.toLowerCase()}`);
    for (const key of keys) expect([key, hasWords(key)]).toEqual([key, true]);
    // Each element's word in the text is the rules' own word of it: a line that says the word says the element.
    expect(keys.map((key) => words(key))).toEqual(SAID());
    expect(new Set(SAID()).size).toBeGreaterThan(ONE);
  }, READS_FILES_MS);

  describe('on the Armoury\'s card of a weapon', () => {
    const files = carried(ARMOURY);
    const whole = (chosen: string): ArmouryView => ({ ...shownView(), revealed: entries(), made: entries(), chosen });
    const detailOf = (id: string, file: (typeof files)[number]): LayoutElement[] => {
      const elements = structuredClone(file.file.elements);
      show(elements, whole(id));
      const detail = named(elements, 'detail');
      expect([id, file.name, detail !== null]).toEqual([id, file.name, true]);
      return [detail!];
    };

    it('stands on files of the four shapes for every weapon\'s moment', () => {
      for (const id of WEAPONS) {
        const moment = armouryMoment(id);
        expect([id, sectionOf(id), moment !== null]).toEqual([id, 'weapon', true]);
        for (const family of FAMILIES) expect([id, family, files.some((of) => of.moment === moment && of.family === family)]).toEqual([id, family, true]);
      }
    }, READS_FILES_MS);

    it('says the rules\' element of every weapon, by one line, on every carried file of its moment', () => {
      let read = NONE;
      for (const id of WEAPONS) for (const file of files.filter((of) => of.moment === armouryMoment(id))) {
        expect([id, file.name, elementLines(detailOf(id, file))]).toEqual([id, file.name, [ruled(id)]]);
        read += ONE;
      }
      expect(read).toBeGreaterThanOrEqual(WEAPONS.length * FAMILIES.length);
      console.log(`element-line-rules: the Armoury's detail of ${WEAPONS.length} weapons on ${read} bound files, each one line of the rules' element`);
    }, READS_FILES_MS);

    it('says no element of an entry that is no weapon', () => {
      const others = entries().filter((id) => sectionOf(id) !== 'weapon');
      expect(others.length).toBeGreaterThan(NONE);
      for (const id of others) for (const file of files.filter((of) => of.moment === armouryMoment(id))) {
        expect([id, file.name, elementLines(detailOf(id, file))]).toEqual([id, file.name, []]);
      }
    }, READS_FILES_MS);
  });

  describe('on the Banish confirm', () => {
    let dealt: State;
    let ui: RunUi;
    const files = carried(PROMPT);
    const handOf = (state: State): HandOverlay => state.run.overlay as HandOverlay;
    const cut = (elements: LayoutElement[]): number => elements.map((el) => el.dim).lastIndexOf(PANEL_DIM);
    /**
     * The prompt of a file bound over a hand: its cards behind the panel as they show, and the panel. The whole
     * choice a file lays beside its list (`PANE` of src/ui/binders/hand-detail.ts, rows O2768 and O2804) says a
     * card of the hand again and is no card of the hand's count: it is left out here, and its element is held
     * by tests/app/banish-pill-element.test.ts.
     */
    const prompt = (file: (typeof files)[number], state: State): { cards: LayoutElement[]; panel: LayoutElement[] } => {
      const elements = structuredClone(file.file.elements);
      bind(elements, { screen: PROMPT, state, ui, file: file.file });
      const at = cut(elements);
      expect([file.name, at > NONE]).toEqual([file.name, true]);
      return { cards: elements.slice(NONE, at).filter((el) => isCard(el) && el.name !== PANE && shown(el)), panel: elements.slice(at) };
    };

    beforeAll(async () => {
      await widths();
      const core = makeCore();
      toHand(core);
      dealt = core.state()!;
      ui = core.ui();
    }, RIDES_LOOP_MS);

    it('says, on the hand as dealt, the rules\' element of each weapon card behind the panel and none of another card, whichever card is asked for', () => {
      const cards = handOf(dealt).cards;
      const want = cards.map((card) => (card.kind === 'weapon' && card.item !== null ? [ruled(card.item)] : []));
      expect(want.some((lines) => lines.length > NONE)).toBe(true);
      for (const file of files) for (const ask of cards.keys()) {
        const state = structuredClone(dealt);
        handOf(state).banishAsk = ask;
        const { cards: behind, panel } = prompt(file, state);
        expect([file.name, ask, behind.map((card) => elementLines([card]))]).toEqual([file.name, ask, want]);
        expect([file.name, ask, elementLines(panel)]).toEqual([file.name, ask, []]);
      }
    }, READS_FILES_MS);

    it('says the rules\' element of every weapon, the asked card being that weapon in turn', () => {
      const place = handOf(dealt).cards.findIndex((card) => card.kind === 'weapon' && card.item !== null);
      expect(place).toBeGreaterThanOrEqual(NONE);
      let read = NONE;
      for (const id of WEAPONS) {
        const state = structuredClone(dealt);
        handOf(state).cards[place]!.item = id;
        handOf(state).banishAsk = place;
        for (const file of files) {
          const { cards: behind, panel } = prompt(file, state);
          expect([id, file.name, elementLines([behind[place]!])]).toEqual([id, file.name, [ruled(id)]]);
          expect([id, file.name, elementLines(panel)]).toEqual([id, file.name, []]);
          expect([id, file.name, [...each(panel)].some((el) => shown(el) && said(el).includes(nameOf(id)))]).toEqual([id, file.name, true]);
          read += ONE;
        }
      }
      console.log(`element-line-rules: the Banish confirm of ${WEAPONS.length} weapons on ${read} bound files, each card one line of the rules' element`);
    }, READS_FILES_MS);
  });
});
