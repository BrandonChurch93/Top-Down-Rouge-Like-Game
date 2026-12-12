// THE LEVEL-UP HAND A FIRST RIDE OF LEVEL 1 MEETS (`level_up`), IN THE FOUR WINDOWS AT EACH TEXT SIZE: NO WORD OF
// IT NEEDS MORE HEIGHT THAN ITS OWN BOX.
// The keeper's lot PW of Dec 11, 2026, 11:59 PM MT: "THE SAME JUDGE (a word that needs more height than its own
// box, tests/ui/fit/measure.ts on the file bound as the page binds it) ON THE SCREENS A FIRST RIDE OF LEVEL 1
// MEETS, which are yours: the level-up hand of cards (every card of the data that Level 1 of a new save can
// offer, at each rank's words) and the chest's show, four windows, Text 100, 125 and 150."
//
// WHAT MAIN HOLDS ALREADY, and what it does not. tests/ui/fit.test.ts judges the words the carried files hold
// themselves (their samples), never a file bound to a ride. tests/app/card-fit.test.ts holds that no part of a
// bound card ends under the card (its boxes, not the lines its words take in them). tests/app/card-element.test.ts
// holds the lines of a weapon's NAME in its box at the first rank, where the pill stands under it.
// tests/app/card-lines-smaller.test.ts l.67 to l.80 holds a COUNT, by window and Text size, of the cards whose
// lines the binder sets smaller (the keeper's row O291: a stand-in that is known and owed), not that a word
// holds. No test of main lays the measure's own judge on every word of the bound hand; this file does.
//
// WHAT IS READ, on the page's core (the moment of the hand counted, as src/app/game.ts makes it):
// (1) THE FIRST HAND AS THE SEED DEALS IT: a ride from the Title of a new save, stepped to its first hand at
//     rest. Judged as it stands; with the focus on each card by the page's own door (`Core.handFocus`: the
//     detail strip); and with a finger rested on each card by the page's own doors (`Core.handRest`, the steps
//     of the rest, `Core.handLift`: the sheet). Nothing of it is laid by hand.
// (2) THE FIRST HAND OF EACH OF THE NEXT SEEDS, AS DEALT: the same ride on as many seeds after the showcase's as
//     the pool has items, each judged as it stands. Nothing of it is laid by hand either.
// (3) EVERY CARD THE RULES CAN OFFER THAT RIDE, LAID BY HAND ON THE SAME STATE: each item of the ride's own pool
//     (src/sim/cards/hand.ts `poolOf`: the starter, the weapons always open, every relic) at each rank a card
//     of it can say (the item carried at each rank under the cap, and not carried; the card is the rules' own,
//     `itemCard`), in every place of the hand at once. The rules never deal one card in every place: each card
//     is judged alone in its place, and the other two are only its neighbours. Judged: as the save's charges
//     stand; with the focus, and with the sheet, on each place (the app's two facts laid by hand in the words
//     part (1) reads the app say); with no charge left; with every card held; with Hold and with Banish chosen
//     (the page's own press on the tool, where the core takes it); and in the short hands of the rules
//     (`withFallbacks`: the card with Heal and Gold, and Heal and Gold alone).
// THE JUDGE: the file the page lays for the state (`Core.screen`), bound as the page binds it (src/ui/bound.ts
// `bound`, the screen's other moments and the road's view given: tests/app/helpers.ts `composed`), and every
// shown word of it judged in its own box (tests/ui/fit/measure.ts `judge`: the lines the words take in the
// box's width against the box's height, and the widest line against its width).
// NOT READ HERE: the pixels (the measure's own breaking of a line is used, not the painter's); the pictures;
// the entrance and the choice of the moment (the hand is judged at rest); a hand of a later level's pool (an
// unlock, a loan); the Banish prompt (`banish_confirm`, a screen of its own); the built page.
// No number of the game is typed: windows, sizes, items, ranks, charges and the hand's size are the data's.
import '../../ui/fit/limit-loop';
import { beforeAll, describe, expect, it } from 'vitest';
import showcase from '../../../config/showcase.json';
import { createCore } from '../../../src/app/core';
import type { Core } from '../../../src/app/core';
import { settingNumber } from '../../../src/data/index';
import { itemCard, poolOf, withFallbacks } from '../../../src/sim/cards/hand';
import { kindOf } from '../../../src/sim/cards/pool';
import type { HandCard, HandOverlay, Slot } from '../../../src/sim/contract/index';
import { PANE } from '../../../src/ui/binders/hand-detail';
import { bound } from '../../../src/ui/bound';
import { pctOf } from '../../../src/ui/chest-extras';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { saidBy, widths } from '../../../src/ui/own-words';
import type { RunUiFacts } from '../../../src/ui/run-moments';
import { textScales } from '../../../src/ui/window-rule';
import { SEED, WINDOW_NAMES, composed, handLimit, layoutFile, stepTo, windowOf } from '../../app/helpers';
import { judge } from '../../ui/fit/measure';
import { RIDES_LOOP_MS } from '../../ui/fit/patience';

const HAND = 'level_up';
const RIDE = 'menu.title.ride';
const CARD = /^card:(\d+)$/;
/** The part of the moment at which the hand stands still (src/ui/hand-moment.ts). */
const REST = 'rest';
/** The two tools that change what a press on a card does (src/app/core.ts: `handMode`). */
const TOOLS = { hold: 'run.card.tool_hold', banish: 'run.card.tool_banish' } as const;
/** What the core answers a press that changed the screen alone. */
const SCREEN = 'screen';
const NONE = [].length;
const ONE = [NONE].length;
/** The windows of the showcase: the rows that hold a size (the file also holds a note). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');

const PARTS = ['first', 'firstStrip', 'firstSheet', 'seeds', 'plain', 'strip', 'sheet', 'usedUp', 'held', 'hold', 'banish', 'short', 'fallbacks'] as const;
type Part = typeof PARTS[number];
interface Tally { hands: number; words: number; low: Map<string, { times: number; first: string }>; moments: Set<string> }
interface Found { family: string; pool: string[]; cards: number; dealt: Set<string>; astray: string[]; parts: Record<Part, Tally> }

/** Every shown element under a list of elements, with the way to it. */
function* shownUnder(elements: LayoutElement[], way: string): Generator<{ el: LayoutElement; way: string }> {
  for (const el of elements) {
    if (el.hidden === true) continue;
    yield { el, way: `${way} / ${el.name}` };
    yield* shownUnder(el.children ?? [], `${way} / ${el.name}`);
  }
}

/** A carried file, read once and handed out new each time (a binder may write on what it is given). */
const READ = new Map<string, string | null>();
function carried(moment: string, family: string, scale: number): LayoutFile | null {
  const key = `${moment} ${family} ${scale}`;
  if (!READ.has(key)) { try { READ.set(key, JSON.stringify(layoutFile(HAND, moment, family, scale))); } catch { READ.set(key, null); } }
  const text = READ.get(key);
  return text === null || text === undefined ? null : JSON.parse(text) as LayoutFile;
}

const handOf = (core: Core): HandOverlay => {
  const overlay = core.state()!.run.overlay;
  if (overlay === null || overlay.kind !== 'hand') throw new Error(`The overlay is not a hand: ${JSON.stringify(core.screen())}`);
  return overlay;
};

/** The first hand of a ride from the Title of a new save, at rest and taking presses, on a window at a Text size: the showcase's seed, or one named. */
function firstHand(window: string, scale: number, seed: number = SEED): Core {
  const core = createCore({ window: windowOf(window), seed, handMoment: true });
  core.setTextSize(pctOf(scale));
  core.act(RIDE);
  stepTo(core, HAND);
  for (let n = NONE; n < handLimit() && (core.ui().handMoment?.name !== REST || core.state()!.run.gateTick < handOf(core).inputFrom); n += ONE) core.step();
  return core;
}

/** The hand that stands on the core, judged word by word under the app's word given. */
function judged(core: Core, scale: number, ui: RunUiFacts, where: string, found: Found, part: Part): void {
  const screen = core.screen();
  const moment = screen.moment;
  const family = core.layout().family;
  const own = screen.id === HAND && moment !== null && moment !== undefined ? carried(moment, family, scale) : null;
  if (own === null || moment === null || moment === undefined) { found.astray.push(`${part}: ${where}: ${JSON.stringify(screen)} has no file of the hand`); return; }
  const file = bound(HAND, own, core.state()!, ui, !core.fixed(), (other) => carried(other, family, scale), core.view());
  const tally = found.parts[part];
  tally.hands += ONE;
  tally.moments.add(moment);
  for (const { el, way } of shownUnder(file.elements, moment)) {
    const said = saidBy(el);
    if (said === '' || el.box === undefined || el.size === undefined) continue;
    tally.words += ONE;
    const j = judge(el, file, said);
    if (j.fits) continue;
    const key = `${way}: \`${said}\` takes ${j.used} lines (${j.allowed} allowed) in a box ${j.roomW.toFixed(ONE)} by ${j.roomH.toFixed(ONE)}: ${Math.max(NONE, j.overX).toFixed(ONE)} too wide, ${Math.max(NONE, j.overY).toFixed(ONE)} too high`;
    const had = tally.low.get(key);
    if (had === undefined) tally.low.set(key, { times: ONE, first: where }); else had.times += ONE;
  }
}

const FOUND = new Map<string, Found>();
function read(window: string, scale: number): Found {
  const key = `${window} ${scale}`;
  const had = FOUND.get(key);
  if (had !== undefined) return had;
  const tally = (): Tally => ({ hands: NONE, words: NONE, low: new Map(), moments: new Set() });
  const found: Found = { family: '', pool: [], cards: NONE, dealt: new Set(), astray: [], parts: Object.fromEntries(PARTS.map((part) => [part, tally()])) as Record<Part, Tally> };
  FOUND.set(key, found);

  // (1) The first hand as the seed deals it, by the page's own doors.
  const core = firstHand(window, scale);
  found.family = core.layout().family;
  if (core.screen().id !== HAND || core.ui().handMoment?.name !== REST || core.state()!.run.gateTick < handOf(core).inputFrom) { found.astray.push(`the first hand is not at rest: ${JSON.stringify(core.screen())}`); return found; }
  const dealt = handOf(core).cards.map((c) => `${c.item ?? c.kind} rank ${c.rank}`).join(', ');
  judged(core, scale, core.ui(), dealt, found, 'first');
  // The whole choice laid a second time beside its list (`PANE`) is no card of the hand's count (the keeper's rows O2768, O2804).
  const controls = composed(core).controls.filter((c) => CARD.test(c.id) && c.name !== PANE);
  const places = [...new Set(controls.map((c) => Number(CARD.exec(c.id)![ONE])))];
  if (places.length !== handOf(core).cards.length) found.astray.push(`the first hand lays ${places.length} places for ${handOf(core).cards.length} cards`);
  for (const control of controls) {
    const at = Number(CARD.exec(control.id)![ONE]);
    const door = { id: control.id, name: control.name };
    core.handFocus(door);
    if (JSON.stringify(core.ui().handFocus) !== JSON.stringify({ card: at })) found.astray.push(`${control.name}: the focus says ${JSON.stringify(core.ui().handFocus)}`);
    judged(core, scale, core.ui(), `${dealt}; the focus on ${control.name}`, found, 'firstStrip');
    core.handFocus(null);
    core.handRest(door);
    for (let n = NONE; n < handLimit() && (core.ui().handDetail ?? null) === null; n += ONE) core.step();
    if (JSON.stringify(core.ui().handDetail) !== JSON.stringify({ card: at })) found.astray.push(`${control.name}: the rest says ${JSON.stringify(core.ui().handDetail)}`);
    judged(core, scale, core.ui(), `${dealt}; a finger rested on ${control.name}`, found, 'firstSheet');
    core.handLift();
    core.step();
  }

  // (2) The first hand of each of the next seeds, as dealt: as many seeds after the showcase's as the pool has items.
  const state = core.state()!;
  found.pool = poolOf(state);
  for (const c of handOf(core).cards) found.dealt.add(`${c.item ?? c.kind} rank ${c.rank}`);
  for (let n = ONE; n < found.pool.length; n += ONE) {
    const other = firstHand(window, scale, SEED + n);
    if (other.screen().id !== HAND || other.ui().handMoment?.name !== REST) { found.astray.push(`seed ${SEED + n}: the first hand is not at rest: ${JSON.stringify(other.screen())}`); continue; }
    for (const c of handOf(other).cards) found.dealt.add(`${c.item ?? c.kind} rank ${c.rank}`);
    judged(other, scale, other.ui(), `seed ${SEED + n}: ${handOf(other).cards.map((c) => `${c.item ?? c.kind} rank ${c.rank}`).join(', ')}`, found, 'seeds');
  }

  // (3) Every card the rules can offer this ride, laid by hand on the same state.
  const overlay = handOf(core);
  const size = settingNumber('hand_size');
  const cap = settingNumber('rank_cap');
  const starter = state.meta.start.loadout.starter;
  const before = { weapons: state.build.weapons, relics: state.build.relics, charges: { ...state.charges } };
  const since = before.weapons[NONE]!.since;
  const row = (item: string, rank: number): Slot => ({ item, rank, form: 'base', since, own: {} });
  const none = (): void => { state.charges.reroll = NONE; state.charges.banish = NONE; state.charges.hold = NONE; };
  const withUi = (facts: Partial<RunUiFacts>): RunUiFacts => ({ ...core.ui(), ...facts });
  for (const item of found.pool) for (let carriedAt = NONE; carriedAt < cap; carriedAt += ONE) {
    // The starter is carried from the first step: no card of it says it new.
    if (carriedAt === NONE && item === starter) continue;
    const own = carriedAt === NONE ? [] : [row(item, carriedAt)];
    const weapon = kindOf(item) === 'weapon';
    state.build.weapons = weapon ? [...before.weapons.filter((s) => s.item !== item), ...own] : before.weapons;
    state.build.relics = weapon ? before.relics : [...before.relics.filter((s) => s.item !== item), ...own];
    Object.assign(state.charges, before.charges);
    const card = itemCard(state, item, false, false);
    const where = `${item} rank ${card.rank}`;
    if (card.rank !== carriedAt + ONE || card.isNew !== (carriedAt === NONE)) { found.astray.push(`${where}: the rules' card of ${item} carried at ${carriedAt} is ${JSON.stringify(card)}`); continue; }
    found.cards += ONE;
    const full: HandCard[] = Array.from({ length: size }, () => ({ ...card }));
    overlay.cards = full;
    judged(core, scale, core.ui(), where, found, 'plain');
    full.forEach((_, at) => {
      judged(core, scale, withUi({ handFocus: { card: at } }), `${where}; the focus on place ${at + ONE}`, found, 'strip');
      judged(core, scale, withUi({ handDetail: { card: at } }), `${where}; a finger rested on place ${at + ONE}`, found, 'sheet');
    });
    // The two tools, by the page's own press, where the core takes it; pressed again, the hand is as it was.
    for (const tool of ['hold', 'banish'] as const) {
      if (core.act(TOOLS[tool]) !== SCREEN) continue;
      judged(core, scale, core.ui(), `${where}; ${tool} chosen`, found, tool);
      if (core.act(TOOLS[tool]) !== SCREEN) found.astray.push(`${where}: ${tool} pressed again did not go back`);
    }
    overlay.cards = full.map((c) => ({ ...c, held: true }));
    judged(core, scale, core.ui(), `${where}; every card held`, found, 'held');
    overlay.cards = withFallbacks([{ ...card }]);
    judged(core, scale, core.ui(), `${where}; with ${overlay.cards.length - ONE} fallbacks`, found, 'short');
    overlay.cards = full;
    none();
    judged(core, scale, core.ui(), `${where}; no charge left`, found, 'usedUp');
  }
  state.build.weapons = before.weapons;
  state.build.relics = before.relics;
  Object.assign(state.charges, before.charges);
  overlay.cards = withFallbacks([]);
  judged(core, scale, core.ui(), 'the fallbacks alone', found, 'fallbacks');
  return found;
}

// The table of the faces' widths has come before a hand is bound: the binders lay a card's lines by it, and the
// page lays a hand again when it comes (src/ui/own-words.ts `widths`, `widthsOwed`).
beforeAll(() => widths());

/** The words of a part that need more than their box, each once, with how often and where first. */
const lowOf = (tally: Tally): string[] => [...tally.low].map(([line, { times, first }]) => `${line} [${times} times; first: ${first}]`);

describe.each(WINDOWS)('the level-up hand of a first ride of Level 1, every word in its own box: %s', (window) => {
  describe.each(textScales())('Text %s', (scale) => {
    it('the beds prove themselves: the first hand stands at rest, the app says its focus and its rest, and every card laid is the rules\' own', () => {
      const found = read(window, scale);
      expect(found.astray).toEqual([]);
      expect(found.pool.length).toBeGreaterThan(NONE);
      expect(found.cards).toBeGreaterThan(found.pool.length);
      // The seeds' first hands deal more cards than one hand holds.
      expect(found.dealt.size).toBeGreaterThan(settingNumber('hand_size'));
      for (const part of PARTS) if (part !== 'hold' && part !== 'banish') expect([part, found.parts[part].words > NONE]).toEqual([part, true]);
    }, RIDES_LOOP_MS);

    it('THE FIRST HAND AS THE SEED DEALS IT: as it stands, with the focus on each card, with a finger rested on each card', () => {
      const found = read(window, scale);
      expect({ asItStands: lowOf(found.parts.first), strip: lowOf(found.parts.firstStrip), sheet: lowOf(found.parts.firstSheet) }).toEqual({ asItStands: [], strip: [], sheet: [] });
    }, RIDES_LOOP_MS);

    it('THE FIRST HAND OF EACH OF THE NEXT SEEDS, AS DEALT (as many seeds after the showcase\'s as the pool has items)', () => {
      expect(lowOf(read(window, scale).parts.seeds)).toEqual([]);
    }, RIDES_LOOP_MS);

    it('every card of the ride\'s pool at each rank, in every place, as the save\'s charges stand', () => {
      expect(lowOf(read(window, scale).parts.plain)).toEqual([]);
    }, RIDES_LOOP_MS);

    it('the same cards with the focus on each place (the detail strip)', () => {
      expect(lowOf(read(window, scale).parts.strip)).toEqual([]);
    }, RIDES_LOOP_MS);

    it('the same cards with a finger rested on each place (the sheet)', () => {
      expect(lowOf(read(window, scale).parts.sheet)).toEqual([]);
    }, RIDES_LOOP_MS);

    it('the same cards with no charge left, every card held, and Hold and Banish chosen', () => {
      const found = read(window, scale);
      expect({ usedUp: lowOf(found.parts.usedUp), held: lowOf(found.parts.held), hold: lowOf(found.parts.hold), banish: lowOf(found.parts.banish) }).toEqual({ usedUp: [], held: [], hold: [], banish: [] });
    }, RIDES_LOOP_MS);

    it('the short hands of the rules: each card with Heal and Gold, and Heal and Gold alone', () => {
      const found = read(window, scale);
      expect({ short: lowOf(found.parts.short), fallbacks: lowOf(found.parts.fallbacks) }).toEqual({ short: [], fallbacks: [] });
    }, RIDES_LOOP_MS);
  });
});
