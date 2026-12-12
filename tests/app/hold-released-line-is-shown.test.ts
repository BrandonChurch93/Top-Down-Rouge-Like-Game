// OWED, row O3276 (the keeper's number of Dec 11, 2026, 9:31 PM MT; the lead's order fr7r8 of 9:10 PM and
// fr7r9 of 9:27 PM): THE SCREEN SHOWS NO LINE WHERE THE RULES LET GO A RESERVE OF HOLD.
//
// THE PLAN. kit/addenda/053-a-reserve-the-rules-let-go-is-told-in-one-line.md. Rule 2, the words:
// `run.card.hold_released`, "{item} is no longer a choice. Hold charge returned.". Rule 3: "The line stands on
// the first Level up hand that opens after the release, from its opening until a tool's own line takes its
// place or the hand closes. Its place is the place of a tool's reason (LR350 as LR493 and LR489 changed it;
// `game-plan/SCREENS-run.md`, line 1049): at the Hold tool, in the helper's place where the tool helper lines
// are drawn, and in the `tooltip` part where they are not. The screen's owner picks inside that." Rule 5: one
// such line at most on a hand. The addendum's own UNKNOWN: "The real widths of the line in the four windows at
// the three Text sizes. The first gate passes (above); the screen's test says the rest." The first gate was a
// count of characters: 75 with the longest item name the words of the game hold for `{item}`.
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. He kept a card with Hold. Before his next hand the rules let the
// reserve go, because the item can no longer be chosen, and gave the charge back. The next hand opens with no
// held card and a Hold he can press again, and nothing on it says why his card is gone.
//
// WHY, by reading. The rules send the event `holdReleased` (src/sim/cards/index.ts `checkHold`) and the words
// stand in the game's text; no file of the screens takes the event or binds the key. THE CURE IS NOT THIS
// FILE'S AND NOT ITS WRITER'S: the hand's binders and the app's word to them are their owners' alone.
//
// WHAT IS HELD, under Node, in every window of config/showcase.json at every Text size of the rules, twice:
// with the name of the item the player himself kept, and with the longest name the words hold for `{item}`.
//   THE CONTROLS, each measured in the same test: the player's own presses reserve the item; the rules let it
//   go once before the next hand (the event seen once, the reserve empty, the charge back); the widths' table
//   measures (the hand's own title is laid on one line of its room).
//   OWED 1, rule 3 and rule 5: on that hand the line stands once. Where the tools' helper lines are drawn
//   (measured on the first hand: Hold's helper line is on it) it stands with no press, and its middle lies in
//   the Hold tool's width; where they are not drawn it stands once the finger has rested on Hold for
//   `level_up_long_press_s` (kit/addenda/037, rule 4), in the caption over the tool.
//   OWED 2, the real widths: by the kit's own measure (tests/ui/fit/measure.ts `wrap`, the faces' widths) the
//   line takes no more lines than its place allows, those lines are no higher than its room, none is wider
//   than its room, and its room lies on the page.
//   OWED 3, rule 3, "the first Level up hand that opens after the release": on the hand after that one the
//   line stands nowhere (true today, since it stands nowhere at all: a fence for the cure).
// THE RIG, named. The reserve is the player's own (Hold, then the first card of an item). What makes it no
// longer a choice is set on the state by this file's hand, between the two hands: for the first case the kept
// item is put at its last rank, as a chest's ranks leave it (tests/sim/cards/hold-released.test.ts `capped`);
// for the second the reserve itself is turned into the thing of the longest name (the lead's fr7r8: "Your
// test measures the real widths in the four windows at the three Text sizes with that name"), which no hand
// deals. The next hand is owed as tests/app/hand-head.ts `owe` owes one.
// NOT HELD: which element bears the line and whether Hold's helper line stands beside it (the owner's pick
// inside rule 3); that a tool's own line takes its place; rule 4 (nothing where the player himself picks or
// banishes the kept item: the event's own test holds that none is sent); the caption on focus by keys or a
// controller; the sound; a built page.
// No number of the game is typed: the windows, the Text sizes, the long press, the last rank and every line
// are read from the game's own files.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import type { Core } from '../../src/app/core';
import { settingNumber } from '../../src/data/index';
import { placeholders } from '../../src/data/text';
import { legalPicks } from '../../src/sim/cards/hand';
import { ticksOf } from '../../src/sim/contract/index';
import type { DataId, State } from '../../src/sim/contract/index';
import { bound } from '../../src/ui/bound';
import { pctOf } from '../../src/ui/chest-extras';
import type { Item } from '../../src/ui/compose';
import type { LayoutElement } from '../../src/ui/layouts';
import { saidBy } from '../../src/ui/own-words';
import { textScales } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { cap, carry, slotOfItem } from '../sim/cards/helpers';
import { wrap } from '../ui/fit/measure';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { everyElement } from '../ui/fit/walk';
import { owe } from './hand-head';
import { WINDOW_NAMES, composed, handLimit, layoutFile, makeCore, toHand } from './helpers';

/** The limit of a test of this file: it rides the real loop to the first hand and on to the next two. */
const HOLD_RELEASED_MS = RIDES_LOOP_MS;
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const KEY = 'run.card.hold_released';
const HOLD = 'run.card.tool_hold';
const HELP = 'run.card.help_hold';
const TITLE = 'run.card.title';
const RELEASED = 'holdReleased';
const CARD = 'card:';
const HAND = 'hand';
/** The longest name the words of the game hold for `{item}` (src/data/text.json `placeholders`). */
const LONGEST = placeholders['item']!.longest;
const NONE = 0;
const ONE = 1;
const HALVES = 2;
/** A hair of a pixel: the composed rooms stand on half units. */
const HAIR = ONE / HALVES;
type TextItem = Extract<Item, { kind: 'text' }>;

function settle(core: Core): void {
  const state = core.state()!;
  for (let n = NONE; n < handLimit() && state.run.overlay !== null && state.run.gateTick < state.run.overlay.inputFrom; n += ONE) core.step();
}
function press(core: Core, id: string): void {
  expect(core.act(id), `the press of ${id}`).not.toBe('none');
  core.step();
  settle(core);
}
/** The next hand, owed by this file's hand (tests/app/hand-head.ts `owe`), open and taking presses. */
function nextHand(core: Core, state: State): void {
  for (let n = NONE; n < handLimit() && state.run.overlay !== null; n += ONE) core.step();
  expect(state.run.overlay, 'the hand before is closed').toBeNull();
  owe(state, true);
  for (let n = NONE; n < handLimit() && state.run.overlay?.kind !== HAND; n += ONE) core.step();
  expect(state.run.overlay?.kind, 'the next hand').toBe(HAND);
  settle(core);
}
const texts = (core: Core, line: string): TextItem[] => composed(core).items.flatMap((item) => (item.kind === 'text' && item.text === line ? [item] : []));
/** The elements of the hand as its binder leaves them that say the line: theirs is the style the widths are measured in. */
function sayers(core: Core, scale: number, line: string): LayoutElement[] {
  const screen = core.screen();
  const lay = core.layout();
  const sibling = (moment: string): ReturnType<typeof layoutFile> | null => { try { return layoutFile(screen.id, moment, lay.family, scale); } catch { return null; } };
  const file = bound(screen.id, layoutFile(screen.id, screen.moment ?? screen.id, lay.family, scale), core.state(), core.ui(), true, sibling, core.view());
  return everyElement(file).map((e) => e.el).filter((el) => (el.text !== undefined || el.text_key !== undefined) && saidBy(el) === line);
}
/** The finger rests on Hold for the long press (kit/addenda/037, rule 4). */
function rest(core: Core): void {
  const tool = composed(core).controls.find((c) => c.id === HOLD)!;
  expect(core.handRest({ id: tool.id, name: tool.name }), 'the finger on Hold is held back').toBe(true);
  for (let step = NONE; step < ticksOf(settingNumber('level_up_long_press_s')); step += ONE) core.step();
}
/** How the line stands by the real widths: the kit's own measure of it in the room it is drawn in. */
function fit(core: Core, scale: number, line: string): { lines: boolean; height: boolean; width: boolean; onPage: boolean } | null {
  const [item] = texts(core, line);
  const [el] = sayers(core, scale, line);
  if (item === undefined || el?.style === undefined) return null;
  const laid = wrap(line, el.style, item.sizePx, item.rect.width);
  const lay = core.layout();
  return {
    lines: laid.length <= item.lines,
    height: laid.length * item.sizePx * item.lineHeight <= item.rect.height + HAIR,
    width: laid.every((l) => l.width <= item.rect.width + HAIR),
    onPage: item.rect.x >= -HAIR && item.rect.y >= -HAIR && item.rect.x + item.rect.width <= lay.widthPx + HAIR && item.rect.y + item.rect.height <= lay.heightPx + HAIR,
  };
}

const CASES: readonly { name: string; rig: (state: State, kept: DataId) => DataId }[] = [
  {
    name: 'the item the player kept, put at its last rank',
    rig: (state, kept) => {
      const slot = slotOfItem(state, kept) as ReturnType<typeof slotOfItem> | undefined;
      if (slot === undefined) carry(state, kept, cap());
      else slot.rank = cap();
      return kept;
    },
  },
  { name: `the longest name the words hold, ${LONGEST}`, rig: (state) => { state.xp.held = LONGEST as DataId; return LONGEST as DataId; } },
];

describe('addendum 053, rule 3: "The line stands on the first Level up hand that opens after the release [...] at the Hold tool, in the helper\'s place where the tool helper lines are drawn, and in the `tooltip` part where they are not"; its UNKNOWN: "The real widths of the line in the four windows at the three Text sizes"', () => {
  for (const window of WINDOWS) for (const scale of textScales()) for (const c of CASES) {
    it(`${window} at ${pctOf(scale)}%, ${c.name}: the hand after the release says so once at Hold, and the line holds in its place`, { timeout: HOLD_RELEASED_MS }, () => {
      const core = makeCore(window);
      core.setTextSize(pctOf(scale));
      const seen: string[] = [];
      core.onStep = (_state, events) => { for (const e of events) seen.push((e as { type: string }).type); };
      toHand(core);
      const state = core.state()!;
      // Where the tools' helper lines are drawn, measured: Hold's own helper line is on the first hand.
      const drawn = texts(core, words(HELP)).length > NONE;
      // THE CONTROL: the widths' table measures. The hand's own title lies on one line of its room.
      const word = words(TITLE);
      const [wordItem] = texts(core, word);
      const [wordEl] = sayers(core, scale, word);
      expect(wordItem !== undefined && wordEl?.style !== undefined ? wrap(word, wordEl.style, wordItem.sizePx, wordItem.rect.width).length : null, 'the lines of the hand\'s title by the real widths').toBe(ONE);
      // THE PLAYER'S OWN RESERVE: Hold, then the first card of an item; then he takes another card.
      const hand = state.run.overlay as Extract<State['run']['overlay'], { kind: 'hand' }>;
      const at = hand.cards.findIndex((card) => card.item !== null);
      expect(at, 'a card of an item on the first hand').toBeGreaterThanOrEqual(NONE);
      const kept = hand.cards[at]!.item!;
      press(core, HOLD);
      press(core, `${CARD}${at}`);
      expect(state.xp.held, 'the reserve').toBe(kept);
      press(core, `${CARD}${hand.cards.findIndex((_card, n) => n !== at)}`);
      const charges = state.charges.hold;
      // THE RIG of the head, between the two hands.
      const item = c.rig(state, kept);
      expect(legalPicks(state), 'the reserve is no longer a choice').not.toContain(item);
      seen.length = NONE;
      nextHand(core, state);
      // THE CONTROL: the rules let the reserve go, once, and gave the charge back.
      expect({ released: seen.filter((type) => type === RELEASED).length, held: state.xp.held, charges: state.charges.hold }, 'the release by the rules').toEqual({ released: ONE, held: null, charges: charges + ONE });
      // OWED.
      const line = words(KEY, { item: nameOf(item) });
      const before = texts(core, line).length;
      if (!drawn) rest(core);
      const shown = texts(core, line);
      const tool = composed(core).controls.find((control) => control.id === HOLD)!;
      const middle = shown[NONE] === undefined ? null : shown[NONE].rect.x + shown[NONE].rect.width / HALVES;
      // At the Hold tool: where the line stands with no press, its middle lies in the tool's width; in the caption, the rest on Hold brought it.
      const atHold = middle !== null && (!drawn || (middle >= tool.drawn.x - HAIR && middle <= tool.drawn.x + tool.drawn.width + HAIR));
      const holds = fit(core, scale, line);
      if (!drawn) expect(core.handLift(), 'the finger lifts').toBe('read');
      // The hand after that one: the player takes a card, and the next hand is owed.
      const now = state.run.overlay as Extract<State['run']['overlay'], { kind: 'hand' }>;
      press(core, `${CARD}${now.cards.findIndex((card) => !card.held)}`);
      nextHand(core, state);
      if (!drawn) rest(core);
      const after = texts(core, line).length;
      expect(
        { helperLinesDrawn: drawn, saidWithNoPress: before, said: shown.length, atHold, holds, saidOnTheHandAfter: after },
        `${window} at ${pctOf(scale)}%: the line "${line}" on the first hand after the release`,
      ).toEqual({ helperLinesDrawn: drawn, saidWithNoPress: drawn ? ONE : before, said: ONE, atHold: true, holds: { lines: true, height: true, width: true, onPage: true }, saidOnTheHandAfter: NONE });
    });
  }
});
