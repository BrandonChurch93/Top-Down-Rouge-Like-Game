// THE BANISH CONFIRM SHOWS A WEAPON'S ELEMENT AS THE RULES HOLD IT (the keeper's row O1600, its open half: "the
// Banish confirm's element is held by no test of its own"; the screens and app builder's brief of Dec 10, 2026,
// 4:48 AM MT: "through the core, a hand opened, Banish begun on a weapon's card, the confirm as composed: the
// pill says the element the rules' own door says (src/sim/weapons/recipes.ts `factsOf`), for every weapon, four
// windows, three Text sizes. Measure first; red if it differs").
// THE PLAN: game-plan/SCREENS-run.md l.1323 to l.1324 ("Card 1 Greatsword ... element Steel"); the keys of the
// words, game-plan/GAME-PLAN-text.md l.761 to l.770. tests/app/card-element.test.ts holds the pill on the five
// moments of the hand (`level_up`); the screen `banish_confirm` lays the same hand under its panel
// (src/ui/binders/level_up.ts `bindBanish`) and was held by none.
// THE ROAD, through the core alone: a first ride from the Title to its first hand, on each window of the
// showcase at each Text size; the hand's places are dealt one weapon (as tests/app/card-element.test.ts deals
// them: a card stands in any place), once as a weapon new to the build and once as one carried, which are the
// flow's two moments of the confirm (src/ui/flow.ts `runScreen`: `banish_new`, `banish_carried`); the Banish
// tool is pressed, then a card, and the page's next step opens the confirm; Cancel gives the hand back for the
// next. Every weapon of the data is asked for in turn, and the card pressed goes round the places.
// THE FILES JUDGED, two of each confirm: the moment's own, which the tests' helper lays (tests/app/helpers.ts
// `composed`), and the one the page lays in a live ride (src/app/game.ts `refresh`, by src/ui/flow.ts
// `formMoment`: the build's own file of the moment where the shape holds one).
// WHAT IS JUDGED of each, twice:
//  - AS BOUND (src/ui/bound.ts `bound`, with the core's state, its word of the app and its view, as the page
//    binds): every card shown under the panel holds one pill, its key the rules' own element, and no sample's
//    word left in it;
//  - AS COMPOSED (src/ui/compose.ts `compose`, told as tests/app/helpers.ts tells it): the words of an element
//    that are drawn on the screen are that one word, once a card, and no other element's word is drawn on it.
// No item, word, size or place of the game is typed: the weapons are the data's, the element the rules' door's.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { weapons } from '../../src/data/index';
import type { Core } from '../../src/app/core';
import type { HandCard } from '../../src/sim/contract/index';
import { factsOf } from '../../src/sim/weapons/recipes';
import { bound } from '../../src/ui/bound';
import { PANE } from '../../src/ui/binders/hand-detail';
import { pctOf } from '../../src/ui/chest-extras';
import { compose } from '../../src/ui/compose';
import { formMoment } from '../../src/ui/flow';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { isFace } from '../../src/ui/hand-face';
import { textScales } from '../../src/ui/window-rule';
import { hasWords, nameOf, words } from '../../src/ui/words';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { WINDOW_NAMES, layoutFile, makeCore, toHand } from './helpers';

const HAND = 'level_up';
const PROMPT = 'banish_confirm';
/** The controls pressed, by the ids the composed screens give them (tests/app/hand-back.test.ts presses the same). */
const BANISH = 'run.card.tool_banish';
const CANCEL = 'run.card.cancel';
const cardAt = (place: number): string => `card:${place}`;
/** The head of an element's key (game-plan/GAME-PLAN-text.md l.761). */
const KEY = 'card.element.';
const keyOf = (id: string): string => `${KEY}${factsOf(id)!.element.toLowerCase()}`;

const kidsOf = (el: LayoutElement): LayoutElement[] => el.children ?? [];
const shown = (el: LayoutElement): boolean => el.hidden !== true && el.box !== undefined;
/** Every piece of a card, however deep. */
const partsOf = (el: LayoutElement): LayoutElement[] => kidsOf(el).flatMap((k) => [k, ...partsOf(k)]);
/**
 * The cards a bound file shows: a row whose name begins as a card's (tests/app/card-element.test.ts `cardsOf`;
 * src/ui/binders/level_up.ts `isCard`), and not hidden: a file may lay more cards than a hand deals (the iPad at
 * the largest Text lays four), and the hand's binder hides each card no place of the hand fills. The whole
 * choice beside the list (`PANE`, rows O2768 and O2804) says a card again and is no card of the hand's count.
 */
function cardsOf(elements: LayoutElement[]): LayoutElement[] {
  const out: LayoutElement[] = [];
  const walk = (el: LayoutElement): void => { if (el.role === 'row' && el.name.startsWith('card ') && el.name !== PANE && el.hidden !== true) out.push(el); for (const k of kidsOf(el)) walk(k); };
  for (const el of elements) walk(el);
  return out;
}
/** The whole choices a bound file shows beside its list (src/ui/binders/hand-detail.ts `PANE`; rows O2768 and O2804). */
function panesOf(elements: LayoutElement[]): LayoutElement[] {
  const out: LayoutElement[] = [];
  const walk = (el: LayoutElement): void => { if (el.name === PANE && el.hidden !== true) out.push(el); for (const k of kidsOf(el)) walk(k); };
  for (const el of elements) walk(el);
  return out;
}
/** The pills of an element a card shows: the names the composed files give them (tests/app/card-element.test.ts `headOf`). */
const pillsOf = (card: LayoutElement): LayoutElement[] => kidsOf(card).filter((k) => / kind$/.test(k.name) && shown(k));

const handOf = (core: Core) => {
  const overlay = core.state()!.run.overlay;
  if (overlay === null || overlay.kind !== 'hand') throw new Error('No hand stands.');
  return overlay;
};

/** A file of the screen showing, bound as the page binds it (tests/app/helpers.ts `composedAs`, its plain road). */
function boundAs(core: Core, moment: string, scale: number): LayoutFile {
  const screen = core.screen();
  const family = core.layout().family;
  const sibling = (other: string): LayoutFile | null => { try { return layoutFile(screen.id, other, family, scale); } catch { return null; } };
  return bound(screen.id, layoutFile(screen.id, moment, family, scale), core.state(), core.ui(), !core.fixed(), sibling, core.view());
}
/** The words a bound file draws, composed as the page composes it (tests/app/helpers.ts `composedAs`, its last line). */
const drawnOf = (core: Core, file: LayoutFile): string[] =>
  compose(file, core.layout(), { overScene: core.state() !== null, words, nameOf, deviceScale: core.window().deviceScale, shut: core.shut }).items.flatMap((item) => (item.kind === 'text' ? [item.text] : []));

/** The rank a pick of a weapon new to the build gives, and of one carried the least it gives (src/sim/contract/types.ts `HandCard.rank`: "1 for a new item"). */
const NEW_RANK = 1;
const CARRIED_RANK = NEW_RANK + 1;
/** The named windows of config/showcase.json (its `windows` also holds a note; tests/app/field-numbers.test.ts reads them so). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');

describe('the Banish confirm: the pill of a weapon\'s card says the element the rules hold for it', () => {
  const weaponIds = Object.keys(weapons);

  it('the rules hold an element for every weapon of the data, and the text a word for each', () => {
    expect(weaponIds.length).toBeGreaterThan(0);
    for (const id of weaponIds) {
      expect(factsOf(id)?.element, id).toBeDefined();
      expect(hasWords(keyOf(id)), keyOf(id)).toBe(true);
    }
    // More elements than one stand among the weapons: a pill that kept one word for all would be seen.
    expect(new Set(weaponIds.map(keyOf)).size).toBeGreaterThan(1);
  }, RIDES_LOOP_MS);

  for (const window of WINDOWS) for (const scale of textScales()) {
    it(`${window} at ${scale}: Banish begun on every weapon's card, new and carried: the confirm shows that weapon's element on every card under it, as bound and as composed`, () => {
      const core = makeCore(window);
      core.setTextSize(pctOf(scale));
      toHand(core);
      expect(core.screen().id).toBe(HAND);
      expect(core.store.textSizePct()).toBe(pctOf(scale));
      const base = handOf(core).cards[0]!;
      const places = handOf(core).cards.length;
      const cardOf = (item: string, isNew: boolean): HandCard => ({ ...base, kind: 'weapon', item, rank: isNew ? NEW_RANK : CARRIED_RANK, isNew, held: false });
      /** The words of every element the rules hold for a weapon, as the text says them. */
      const elementWords = new Set(weaponIds.map((id) => words(keyOf(id))));
      const found: string[] = [];
      const files = new Set<string>();
      const flowMoments = new Set<string>();
      let asks = 0;
      let seen = 0;

      for (const isNew of [true, false]) weaponIds.forEach((id, n) => {
        const place = n % places;
        handOf(core).cards = Array.from({ length: places }, () => cardOf(id, isNew));
        core.act(BANISH);
        core.act(cardAt(place));
        expect(core.step(), id).toBe(true);
        expect(core.screen().id, `${id}: the confirm opened`).toBe(PROMPT);
        expect(handOf(core).banishAsk, id).toBe(place);
        const own = core.screen().moment!;
        flowMoments.add(own);
        asks += 1;
        const key = keyOf(id);
        const said = words(key);

        // The moment's own file, and the one the page lays in a live ride.
        for (const moment of new Set([own, formMoment(PROMPT, own, core.layout().family, core.store.textSizePct())])) {
          const where = `${id} on the card of place ${place + 1}, ${moment}`;
          files.add(moment);
          const file = boundAs(core, moment, scale);

          // AS BOUND: every card under the panel, one pill, the rules' key, no sample's word.
          const cards = cardsOf(file.elements);
          if (cards.length !== places) found.push(`${where}: ${cards.length} cards under the confirm, ${places} dealt`);
          // A HAND A SCRIPT HAS LAID under the prompt (src/ui/laid/banish_confirm/, served by the page's door on the
          // phone held on its side: the lead's cm260 of Dec 13, 2026). A CLAUSE TURNED for such a hand alone, by
          // the plan's later line: kit/addenda/037-level-up-is-a-moment.md l.130, rule 4: the face holds "Its kind
          // in one word", and "Everything else a card says today stands on demand and nowhere else: [...] the
          // element". BEFORE: every card under the confirm was asked one pill of the weapon's element, and the
          // element's word drawn once a card. NOW: a card that is a laid face is asked to hold NO piece of an
          // element, and the page to draw no element's word; every carried file is asked all it was. Where a
          // finger finds the element of such a card: tests/app/laid-hand-element-on-demand.test.ts.
          // To undo: `faces` out, here and below.
          const faces = cards.length > 0 && cards.every(isFace);
          if (cards.some(isFace) !== faces) found.push(`${where}: laid faces and carried cards stand in one hand`);
          cards.forEach((card, at) => {
            seen += 1;
            if (faces) {
              const says = partsOf(card).filter((k) => shown(k) && (/ kind$/.test(k.name) || k.text_key?.startsWith(KEY) === true));
              if (says.length > 0) found.push(`${where}: card ${at + 1}: the face holds ${says.length} pieces of an element (${says.map((k) => k.name).join(', ')})`);
              return;
            }
            const pills = pillsOf(card);
            if (pills.length !== 1) { found.push(`${where}: card ${at + 1} holds ${pills.length} pills of an element`); return; }
            const pill = pills[0]!;
            if (pill.text_key !== key) found.push(`${where}: card ${at + 1}: the pill says ${pill.text_key}, the rules ${key}`);
            if (pill.text !== undefined) found.push(`${where}: card ${at + 1}: the pill keeps the sample's word "${pill.text}"`);
          });

          // AS COMPOSED: the element words drawn on the screen are this weapon's, once a card.
          const drawn = drawnOf(core, file).filter((text) => elementWords.has(text));
          const ownWord = drawn.filter((text) => text === said).length;
          // The whole choice beside the list (`PANE`) says its row's card again, its element with it where it shows a pill of one.
          const again = panesOf(file.elements).filter((pane) => pillsOf(pane).length > 0).length;
          if (faces ? drawn.length > 0 : ownWord !== places + again) found.push(faces ? `${where}: an element's word is drawn over laid faces: ${[...new Set(drawn)].join(', ')}` : `${where}: "${said}" is drawn ${ownWord} times, ${places} cards stand${again > 0 ? ` and ${again} said again whole` : ''}`);
          if (!faces && drawn.length !== ownWord) found.push(`${where}: another element's word is drawn: ${[...new Set(drawn.filter((text) => text !== said))].join(', ')}`);
        }

        core.act(CANCEL);
        expect(core.step(), id).toBe(true);
        expect(core.screen().id, `${id}: Cancel gives the hand back`).toBe(HAND);
        expect(handOf(core).banishAsk, id).toBeNull();
      });

      console.log(`THE BANISH CONFIRM'S PILL, MEASURED: ${window} at ${scale}: ${weaponIds.length} weapons, ${asks} confirms, files ${[...files].join(', ')}: ${seen} cards read, ${found.length} faults`);
      // Both moments of the flow were asked, every weapon in each, and every card of every file was read.
      expect(flowMoments.size).toBe([true, false].length);
      expect(asks).toBe(weaponIds.length * flowMoments.size);
      expect(seen % places).toBe(0);
      expect(seen).toBeGreaterThanOrEqual(asks * places);
      expect(found.slice(0, 12)).toEqual([]);
      expect(found.length).toBe(0);
    }, RIDES_LOOP_MS);
  }
});
