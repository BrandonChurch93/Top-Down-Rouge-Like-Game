// A LAID FILE OF THE LEVEL UP HAND SAYS THE PLAYER'S OWN HAND (the lead's sa145 to sa150 of Dec 12 and 13, 2026: the
// hand is laid by a script, src/ui/lay-hand.mjs, into src/ui/laid/level_up/; kit/addenda/037-level-up-is-a-moment.md
// l.66 to l.75, the plan's points 2 and 3, and rule 3, l.129; kit/addenda/038-level-up-keeps-one-margin.md).
//
// THE FIRST STEP OF THE JOIN: the binder (src/ui/binders/level_up.ts). The laid files are not yet behind the
// page's door; this file binds them as the page binds a carried file (`bound`) and reads what a player would be
// told. A laid card is the sample's until the binder says the hand's own: its kind in one word, its picture and
// its partners' small pictures, its name, its rank in pips, ONE line (l.71: an owned item the first stat line of
// its next rank, a new item its description), and a tag on its top edge only when it matters (l.66; a held card
// keeps today's mark, l.129). The four tools say the charges left and are off where the rules' door says so;
// Skip says what it gives; the pill says the level, and the counter only where more hands wait (l.61).
//
// No number of the game is typed here: every figure is asked of the rules, the data or the file.
import '../ui/fit/limit-loop';
import { existsSync, readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { settingNumber, weapons } from '../../src/data/index';
import { fallbackCard } from '../../src/sim/cards/hand';
import { SKIP_FLOOR_XP } from '../../src/sim/cards/index';
import { RELIC_IDS } from '../../src/sim/cards/pool';
import { cardTold, toolTold } from '../../src/sim/cards/told';
import type { HandCard, State } from '../../src/sim/contract/index';
import { bindHud, each, kids } from '../../src/ui/bind';
import { MUTATION_TAG, READY_TAG } from '../../src/ui/binders/level_up';
import { bound } from '../../src/ui/bound';
import { bodyLines, partnerItems } from '../../src/ui/card-lines';
import { pctOf } from '../../src/ui/chest-extras';
import { compose } from '../../src/ui/compose';
import { HAND_STANDARD } from '../../src/ui/flow';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { widths } from '../../src/ui/own-words';
import type { RunUiFacts } from '../../src/ui/run-moments';
import { textScales } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import type { Core } from '../../src/app/core';
import { HAIR, HALVES, RIDES_REAL_LOOP_MS, WINDOWS, openHand, owe } from './hand-head';
import { layoutFile, makeCore } from './helpers';

const LAID = 'src/ui/laid/level_up';
const HUD = ['hud', 'hud_wave'] as const;
const NEW_TAG = 'run.card.badge_new';
const HELD_TAG = 'run.card.badge_held';
const TOOLS = ['reroll', 'hold', 'banish'] as const;
const READY = 'ready';
const FIRST = 1; // a rank and a hand's number count from one
const NONE = 0; // no charge left: a count, not a number of the game
const X = 0;
const WIDTH = 2;
const HEIGHT = 3;
/** What a laid card holds beside its words: the parts' names end so (src/ui/lay-hand.mjs). */
const LINE = / line$/;
const EVO = / evo \d+$/;
const RANK = / rank$/;
const TAG = /^badge /;
/** The parts of a card's face over its line, in the order the script stacks them. */
const PARTS = [/ kind word$/, / well$/, / art$/, / name$/];
/**
 * The script's file of a hand that holds items and a fallback: its cards are as high as the standard hand's at
 * every Text size, so its fallback is the script's own answer for a fallback among items. (The file of
 * fallbacks alone lays a card of another height at the two larger Text sizes: 171 against 174.6 at Text 125.)
 */
const MIXED = 'hand_short_two_items_heal';
/** The grain the script lays a box to: a tenth of a point (src/ui/lay-hand.mjs `r1`). */
const GRAIN = 1 / 10;

const tailOf = (scale: number): string => (scale === textScales()[0] ? '' : `_t${pctOf(scale)}`);
const laidPath = (moment: string, family: string, scale: number): string => `${LAID}/${moment}_${family}${tailOf(scale)}.json`;
/** The windows whose shape the script has laid the standard hand for. */
const laidWindows = WINDOWS.filter((window) => existsSync(laidPath(HAND_STANDARD.moment, makeCore(window).layout().family, textScales()[0]!)));

const shown = (el: LayoutElement): boolean => el.hidden !== true;
/** What an element tells in words, as the composer reads it; undefined where it tells none. */
const said = (el: LayoutElement): string | undefined => el.text ?? (el.name_id !== undefined ? nameOf(el.name_id) : el.text_key !== undefined ? words(el.text_key, el.vars) : undefined);
const cardsOf = (file: LayoutFile): LayoutElement[] => [...each(file.elements)].filter((el) => el.role === 'row' && el.name.startsWith('card ') && shown(el));
const named = (file: LayoutFile, name: string): LayoutElement => {
  const el = [...each(file.elements)].find((e) => e.name === name);
  if (el === undefined) throw new Error(`The laid file holds no "${name}".`);
  return el;
};

interface Bound { core: Core; state: State; file: LayoutFile; family: string }
/** The hand of a ride on a window at a Text size, and the laid file of it bound as the page binds a file. */
function handOn(window: string, scale: number, change: (state: State) => void = () => undefined): Bound {
  const { core, state } = openHand(window, scale);
  change(state);
  const family = core.layout().family;
  const moment = core.screen().moment ?? HAND_STANDARD.moment;
  const laid = JSON.parse(readFileSync(laidPath(moment, family, scale), 'utf8')) as LayoutFile;
  const sibling = (other: string): LayoutFile | null => { try { return layoutFile(HAND_STANDARD.id, other, family, scale); } catch { return null; } };
  return { core, state, family, file: bound(HAND_STANDARD.id, laid, state, core.ui(), true, sibling, core.view()) };
}
const overlayOf = (state: State): Extract<NonNullable<State['run']['overlay']>, { kind: 'hand' }> => {
  const overlay = state.run.overlay;
  if (overlay === null || overlay.kind !== 'hand') throw new Error('The overlay is not a hand.');
  return overlay;
};

/** The words a card of the hand is owed, by the plan's point 2: its kind, its name, its one line, its tags. */
function owed(state: State, card: HandCard): string[] {
  const fallback = card.kind === 'heal' || card.kind === 'gold';
  const lines = bodyLines(card.kind, card.item, card.rank, state.meta.level.land);
  // l.71: an owned item says the first stat line of its next rank, a new one its description. A relic's lines
  // begin with its description (src/ui/card-lines.ts), so an owned relic's stat line is the one after it.
  const line = !card.isNew && card.kind === 'relic' ? lines[FIRST] ?? lines[0] : lines[0];
  const told = cardTold(state, card);
  const tags = [...(card.isNew && !fallback && !card.held ? [NEW_TAG] : []), ...(told.mount === null ? [] : [MUTATION_TAG]), ...(told.ready ? [READY_TAG] : []), ...(card.held ? [HELD_TAG] : [])];
  return [
    words(fallback ? 'run.card.fallback_badge' : `run.card.badge_${card.kind}`),
    fallback ? words(`run.card.fallback_${card.kind}_name`) : nameOf(card.item ?? ''),
    ...(line === undefined ? [] : [words(line.key, line.vars)]),
    ...tags.map((key) => words(key)),
  ];
}

/** Hands that between them hold every kind of card: a new weapon, a weapon risen, each fallback, a relic new and risen, a held card. */
function hands(state: State): HandCard[][] {
  const base = overlayOf(state).cards[0]!;
  const loan = state.meta.start.loan;
  const [sword, lance] = Object.keys(weapons).filter((id) => id !== loan);
  const [relic] = RELIC_IDS;
  const weapon = (item: string, rank: number, isNew: boolean, held = false): HandCard => ({ ...base, kind: 'weapon', item, rank, isNew, held });
  const risen = FIRST + FIRST;
  return [
    [weapon(sword!, FIRST, true), weapon(lance!, risen, false), structuredClone(fallbackCard('heal'))],
    [{ ...base, kind: 'relic', item: relic!, rank: FIRST, isNew: true, held: false }, { ...base, kind: 'relic', item: relic!, rank: risen, isNew: false, held: false }, structuredClone(fallbackCard('gold'))],
    [weapon(lance!, settingNumber('rank_cap'), false, true), weapon(sword!, FIRST, true, true)],
  ];
}

beforeAll(async () => { await widths(); });

describe('a laid file of the Level up hand says the hand the rules hold', () => {
  it('the script has laid the standard hand for a window of the game', () => {
    expect(laidWindows.length).toBeGreaterThan(NONE);
  });

  for (const window of laidWindows) for (const scale of textScales()) {
    const at = `${window} at ${scale}`;

    it(`${at}: each card says its own kind, name, one line and tags, and nothing of the sample's`, () => {
      const first = handOn(window, scale);
      for (const hand of hands(first.state)) {
        const { state, file } = handOn(window, scale, (s) => { overlayOf(s).cards = hand; });
        const cards = cardsOf(file);
        expect(cards.length, `${at}: as many cards as the hand holds`).toBe(hand.length);
        cards.forEach((el, i) => {
          const card = hand[i]!;
          const who = `${at}, card ${i + FIRST} (${card.item ?? card.kind}, rank ${card.rank}${card.isNew ? ', new' : ''}${card.held ? ', held' : ''})`;
          const told = kids(el).filter(shown).map(said).filter((word): word is string => word !== undefined);
          expect([...told].sort(), `${who}: its words`).toEqual(owed(state, card).sort());
          // Its rank in pips; a fallback has no rank and shows none.
          const pips = kids(el).filter((k) => RANK.test(k.name)).flatMap(kids).filter(shown);
          const fallback = card.kind === 'heal' || card.kind === 'gold';
          expect(pips.filter((pip) => pip.state?.includes('filled') === true).length, `${who}: its pips filled`).toBe(fallback ? NONE : card.rank);
          // Its partners' small pictures, as many as the plan names partners.
          expect(kids(el).filter((k) => EVO.test(k.name) && shown(k)).length, `${who}: its partners' pictures`).toBe(partnerItems(card.kind, card.item).length);
          // The tags stand in one row, none over another, the row's middle on the card's.
          const tags = kids(el).filter((k) => TAG.test(k.name) && shown(k)).sort((a, b) => a.box![X]! - b.box![X]!);
          tags.forEach((tag, n) => { if (n > NONE) expect(tag.box![X]!, `${who}: tag ${n + FIRST} stands after the one before it`).toBeGreaterThanOrEqual(tags[n - FIRST]!.box![X]! + tags[n - FIRST]!.box![WIDTH]! - HAIR); });
          const last = tags[tags.length - FIRST];
          if (last !== undefined) expect(Math.abs((tags[0]!.box![X]! + last.box![X]! + last.box![WIDTH]!) / HALVES - el.box![WIDTH]! / HALVES), `${who}: the tags' row is centred on the card`).toBeLessThanOrEqual(FIRST);
          expect(kids(el).filter((k) => LINE.test(k.name)).length, `${who}: one line`).toBe(FIRST);
        });
      }
    }, RIDES_REAL_LOOP_MS);

    it(`${at}: each tool says the charges left, a tool the rules' door refuses is off, and Skip says what it gives`, () => {
      const { core, state, file } = handOn(window, scale, (s) => { s.charges.reroll = NONE; });
      const overlay = overlayOf(state);
      const door = toolTold(state, overlay);
      expect(door.reroll, 'the control: a tool with no charge left is not ready').not.toBe(READY);
      expect(TOOLS.some((tool) => door[tool] === READY), 'the control: a tool is ready').toBe(true);
      const screen = compose(file, core.layout(), { overScene: true, words, nameOf, deviceScale: core.window().deviceScale, shut: core.shut });
      for (const tool of TOOLS) {
        expect(said(named(file, `tool ${tool} count`)), `${at}: the count of ${tool}`).toBe(String(state.charges[tool]));
        const control = screen.controls.find((c) => c.id === `run.card.tool_${tool}`);
        expect(control, `${at}: ${tool} is a control`).toBeDefined();
        expect(control!.enabled, `${at}: ${tool} is live where the rules' door says ready, and nowhere else`).toBe(door[tool] === READY);
      }
      expect(named(file, 'tool skip xp').vars, `${at}: what Skip gives`).toEqual({ xp: Math.max(SKIP_FLOOR_XP, Math.floor(overlay.cost * settingNumber('skip_xp_share'))) });
      // Each card of the hand is pressed by its place.
      overlay.cards.forEach((_, i) => { expect(screen.controls.some((c) => c.id === `card:${i}`), `${at}: card ${i + FIRST} is a control`).toBe(true); });
    }, RIDES_REAL_LOOP_MS);

    it(`${at}: Skip's pill is shown, and a fallback on a card the file lays for an item stands as the script lays a fallback`, () => {
      const first = handOn(window, scale);
      const hand = [{ ...overlayOf(first.state).cards[0]!, held: false }, structuredClone(fallbackCard('heal')), structuredClone(fallbackCard('gold'))];
      const { state, family, file } = handOn(window, scale, (s) => { overlayOf(s).cards = hand; });
      expect(shown(named(file, 'tool skip xp')), `${at}: what Skip gives is shown`).toBe(true);
      // The script's own fallback among items at this Text size: where its kind word, its well, its picture and its name stand.
      const sample = cardsOf(JSON.parse(readFileSync(laidPath(MIXED, family, scale), 'utf8')) as LayoutFile).find((el) => !kids(el).some((k) => RANK.test(k.name)));
      expect(sample, 'the control: the script has laid a fallback among items').toBeDefined();
      expect(sample!.box![HEIGHT], 'the control: that card is as high as the cards of this file').toBe(cardsOf(file)[0]!.box![HEIGHT]);
      const places = (card: LayoutElement): (number[] | undefined)[] => PARTS.map((part) => kids(card).find((k) => part.test(k.name) && shown(k))?.box);
      const cards = cardsOf(file);
      expect(cards.length).toBe(hand.length);
      expect(overlayOf(state).cards.filter((c) => c.kind === 'heal' || c.kind === 'gold').length, 'the control: the hand holds fallbacks').toBeGreaterThan(NONE);
      cards.forEach((el, i) => {
        if (hand[i]!.kind !== 'heal' && hand[i]!.kind !== 'gold') return;
        places(el).forEach((box, n) => {
          const laid = places(sample!)[n];
          expect(box, `${at}, card ${i + FIRST}: part ${n + FIRST} of a fallback is laid`).toBeDefined();
          expect(laid, 'the control: the script lays that part').toBeDefined();
          box!.forEach((v, k) => { if (k !== X) expect(Math.abs(v - laid![k]!), `${at}, card ${i + FIRST}: part ${n + FIRST}, figure ${k + FIRST} of its box`).toBeLessThanOrEqual(GRAIN + HAIR); });
        });
      });
    }, RIDES_REAL_LOOP_MS);

    it(`${at}: the pill says the level, and the counter only where more hands wait`, () => {
      for (const more of [false, true]) {
        const { core, state, family, file } = handOn(window, scale, (s) => { owe(s, more); });
        const hud = structuredClone(layoutFile(HUD[0], HUD[1], family, scale).elements);
        bindHud(hud, state);
        const level = [...each(hud)].find((el) => el.text_key === 'run.hud.level');
        expect(level, 'the control: the HUD says the level').toBeDefined();
        expect(said(named(file, 'head level')), `${at}: the pill's level is the HUD's`).toBe(said(level!));
        const counter = named(file, 'head counter');
        const chain = (core.ui() as RunUiFacts).handChain ?? null;
        const from = chain?.from ?? FIRST;
        const to = Math.max(chain?.to ?? NONE, from + state.xp.handQueue.length);
        expect(to > FIRST, `the control: ${more ? 'more hands wait' : 'no hand more waits'}`).toBe(more);
        expect(shown(counter), `${at}: the counter stands only where more hands wait`).toBe(more);
        if (more) expect(counter.vars, `${at}: the counter`).toEqual({ from, to });
        // The pill holds what it says and no more, its middle under the middle of LEVEL UP.
        const pill = named(file, 'head pill');
        const inside = kids(pill).filter(shown);
        const [left, right] = [Math.min(...inside.map((el) => el.box![X]!)), Math.max(...inside.map((el) => el.box![X]! + el.box![WIDTH]!))];
        expect(Math.abs(left - (pill.box![WIDTH]! - right)), `${at}: the pill's words stand in its middle`).toBeLessThanOrEqual(FIRST);
        const word = named(file, 'head word');
        expect(Math.abs(pill.box![X]! + pill.box![WIDTH]! / HALVES - (word.box![X]! + word.box![WIDTH]! / HALVES)), `${at}: the pill stands under the middle of LEVEL UP`).toBeLessThanOrEqual(FIRST);
      }
    }, RIDES_REAL_LOOP_MS);

    it(`${at}: what stays of the HUD says the ride's own, as the HUD's file bound says it`, () => {
      const { state, family, file } = handOn(window, scale);
      const hud = structuredClone(layoutFile(HUD[0], HUD[1], family, scale).elements);
      bindHud(hud, state);
      const tells = (el: LayoutElement): string => JSON.stringify([said(el), el.amount, el.state, el.picture, el.hidden === true]);
      const ofHud = new Map([...each(hud)].map((el) => [el.name, el] as const));
      let read = NONE;
      for (const el of each(file.elements)) {
        const own = ofHud.get(el.name);
        if (own === undefined || el.name.startsWith('card ')) continue;
        read += FIRST;
        expect(tells(el), `${at}: "${el.name}" of the HUD`).toBe(tells(own));
      }
      expect(read, 'the control: parts of the HUD stand in the laid file').toBeGreaterThan(NONE);
    }, RIDES_REAL_LOOP_MS);
  }
});
