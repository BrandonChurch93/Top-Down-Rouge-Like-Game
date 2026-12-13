// A TAP ON A DIMMED TOOL OF THE LEVEL UP HAND OPENS ITS REASON (the lead's pr248 (3) of Dec 13, 2026, 12:37 AM MT:
// "a tap on a DIMMED tool opens its reason too, since a dimmed tool takes no other input (SCREENS-run.md
// l.1049, LR493: on a tap or on focus). Keys and controller: on focus."; kit/addenda/037-level-up-is-a-moment.md
// l.131, rule 5: "A tool with no charge left and a tool that cannot act keep today's dimmed states, their
// reason on demand"; the lead's YES of the same mail to the two picks of row O3507: on demand a dimmed tool
// shows what it does and its reason; a finger at rest on a tool opens the words and never acts).
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS: on a phone he taps a tool that stands dim and nothing answers; he
// is told why Hold does nothing only if he thinks to keep his finger on it.
//
// WHAT IS HELD, under Node, on every window of config/showcase.json at its first Text size, on the first hand
// and on that hand with its Reroll, its Hold and its Banish spent by the player's own presses, through the
// doors the page uses for a finger (`Core.handRest` at the landing, `Core.handLift` at the lift):
//   A READY TOOL  a tap on it opens no words by itself (the press is the page's to act, as before).
//   A DIM TOOL    a tap on it opens what the tool does and its reason, each once, and the lines of no other
//                 tool; the hand stands as it stood: the same cards, the same word of the rules for every tool.
//   IT GOES       at the next landing of a finger on the hand (so the tap on another dim tool shows that one's
//                 words alone, and a tap on a ready tool shows none); by a second tap on the same tool; where the
//                 focus of keys, a controller or a mouse comes to a control of the hand (its own words stand
//                 then, alone); with the hand that held it.
//   THE REST      a finger at rest on a dim tool for the long press opens the same words and its lift closes
//                 them, a read as before (THE CONTROL: tests/app/no-tool-caption-at-rest.test.ts holds it).
// PICK (pr248 (3) says that the tap opens the reason and names no end of it; SCREENS-run.md l.1049 calls it "a
// tooltip"): the reason stands until one of the four things under IT GOES. To undo: the clause of the end that
// is to change, here and at `tipped` in src/app/core.ts.
// NOT HELD: that the page tells the landing and the lift of a finger on a dim tool (src/app/game.ts; a built
// page); where the caption stands and that it fits; the larger Text sizes; a mouse's press on a dim tool (its
// focus has opened the words before the press).
// No number of the game is typed: every line is read from the words of the game by its key.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import type { Core } from '../../src/app/core';
import { toolTold } from '../../src/sim/cards/told';
import type { ToolWord } from '../../src/sim/cards/told';
import { words } from '../../src/ui/words';
import { RIDES_REAL_LOOP_MS, WINDOWS } from './hand-head';
import { composed, handLimit, makeCore, toHand } from './helpers';

const TOOLS = ['reroll', 'hold', 'banish', 'skip'] as const;
type Tool = (typeof TOOLS)[number];
const idOf = (tool: Tool): string => `run.card.tool_${tool}`;
const helpOf = (tool: Tool): string => words(`run.card.help_${tool}`);
const USED = 'run.card.tool_dim_used';
const dimOf = (tool: Tool): string => `run.card.tool_dim_${tool}`;
/** The lead's mapping of Dec 6, 2026, 1:47 PM MT (src/ui/binders/hand-detail.ts `REASON`). */
const REASON: Record<ToolWord, (tool: Tool) => string | null> = {
  ready: () => null,
  used: () => USED,
  noItem: dimOf,
  fixed: () => dimOf('reroll'),
  held: () => USED,
};
/** Every line a caption of a tool can say: what each does, and each reason. */
const LINES: readonly string[] = [...new Set([...TOOLS.map(helpOf), ...TOOLS.map((tool) => words(dimOf(tool))), words(USED)])];
const FIRST_CARD = 'card:0';
/** A hand asks at least this many dim tools: one to open and another to follow it. */
const TWO = 2;

/** The lines of the tools' captions that stand on the screen, each as often as it stands. */
const standing = (core: Core): string[] => composed(core).items.flatMap((item) => (item.kind === 'text' && LINES.includes(item.text) ? [item.text] : [])).sort();
function control(core: Core, id: string): { id: string; name: string } {
  const found = composed(core).controls.find((c) => c.id === id);
  expect(found, `${id} is laid as a control`).toBeDefined();
  return { id: found!.id, name: found!.name };
}
function settle(core: Core): void {
  const state = core.state()!;
  for (let n = 0; n < handLimit() && state.run.overlay !== null && state.run.gateTick < state.run.overlay.inputFrom; n += 1) core.step();
}
function press(core: Core, id: string): void {
  expect(core.act(id), `the press of ${id}`).not.toBe('none');
  core.step();
  settle(core);
}
const told = (core: Core) => {
  const state = core.state()!;
  return toolTold(state, state.run.overlay as Parameters<typeof toolTold>[1]);
};
/** What the caption of a tool owes: what it does, and its reason where the rules tell it dim. */
function owed(core: Core, tool: Tool): string[] {
  const reason = REASON[told(core)[tool]](tool);
  return [helpOf(tool), ...(reason === null ? [] : [words(reason)])].sort();
}
/** The hand as the rules hold it: its cards and the word of every tool. */
const hand = (core: Core): string => JSON.stringify([core.state()!.run.overlay, told(core)]);
/** A tap of a finger as the page tells it: the landing, and the lift before the rest is whole. */
function tap(core: Core, tool: Tool, at: string): void {
  expect(core.handRest(control(core, idOf(tool))), `${at}: a finger lands on ${tool}`).toBe(true);
  expect(standing(core), `${at}: at the landing on ${tool} no words stand`).toEqual([]);
  expect(core.handLift(), `${at}: the finger lifted at once from ${tool} is a tap`).toBe('tap');
}

describe('pr248 (3): "a tap on a DIMMED tool opens its reason too, since a dimmed tool takes no other input"; addendum 037 rule 5: "their reason on demand"', () => {
  for (const window of WINDOWS) {
    it(`${window}: a tap on a dim tool opens what it does and why; a ready tool's tap opens nothing; the words go at the next landing, a second tap, a focus, the hand's end`, { timeout: RIDES_REAL_LOOP_MS }, () => {
      const core = makeCore(window);
      toHand(core);
      // A READY TOOL, on the first hand.
      const first = TOOLS.filter((tool) => told(core)[tool] === 'ready');
      expect(first.length, 'the first hand: tools the rules tell ready').toBeGreaterThan(0);
      for (const tool of first) {
        tap(core, tool, 'the first hand');
        expect(standing(core), `the first hand: a tap on the ready tool ${tool} opens no words`).toEqual([]);
        expect(core.ui().handDetail ?? null, `the first hand: no fact after a tap on ${tool}`).toBeNull();
      }
      // The same hand with three tools spent, by the player's own presses.
      press(core, idOf('reroll'));
      press(core, idOf('hold'));
      press(core, 'card:1');
      press(core, idOf('banish'));
      press(core, FIRST_CARD);
      press(core, 'run.card.banish_confirm');
      const at = 'the hand with three tools spent';
      expect(core.state()!.run.overlay?.kind, `${at}: a hand stands`).toBe('hand');
      const dim = TOOLS.filter((tool) => told(core)[tool] !== 'ready');
      const ready = TOOLS.filter((tool) => told(core)[tool] === 'ready');
      // THE CONTROL: the hand holds dim tools to open and to follow, and a ready one.
      expect(dim.length, `${at}: tools the rules tell dim`).toBeGreaterThanOrEqual(TWO);
      expect(ready.length, `${at}: tools the rules tell ready`).toBeGreaterThan(0);
      const before = hand(core);
      // A DIM TOOL: each in its turn; the landing on the next closes the one before (`tap` asks it).
      for (const tool of dim) {
        tap(core, tool, at);
        expect(standing(core), `${at}: a tap on the dim tool ${tool} (the rules tell it ${told(core)[tool]}): what it does and its reason`).toEqual(owed(core, tool));
        expect(owed(core, tool).length, `${at}: ${tool} owes two lines`).toBe(TWO);
        expect(hand(core), `${at}: the tap on ${tool} changed nothing of the hand`).toBe(before);
        // It stands while the page steps on.
        core.step();
        expect(standing(core), `${at}: the words of ${tool} a step later`).toEqual(owed(core, tool));
      }
      const [one, other] = [dim[0]!, dim[1]!];
      // A SECOND TAP ON THE SAME TOOL closes it.
      tap(core, one, at);
      expect(standing(core), `${at}: ${one} tapped`).toEqual(owed(core, one));
      tap(core, one, at);
      expect(standing(core), `${at}: ${one} tapped a second time`).toEqual([]);
      expect(core.ui().handDetail ?? null, `${at}: no fact after the second tap on ${one}`).toBeNull();
      // THE FOCUS come to another control of the hand: its own words alone, and none when it is gone.
      tap(core, one, at);
      expect(standing(core), `${at}: ${one} tapped again`).toEqual(owed(core, one));
      core.handFocus(control(core, idOf(other)));
      expect(standing(core), `${at}: the focus come to ${other} after a tap on ${one}`).toEqual(owed(core, other));
      core.handFocus(null);
      expect(standing(core), `${at}: the focus gone`).toEqual([]);
      // A TAP ON A READY TOOL after it: no words.
      tap(core, one, at);
      expect(standing(core), `${at}: ${one} tapped once more`).toEqual(owed(core, one));
      tap(core, ready[0]!, at);
      expect(standing(core), `${at}: a tap on the ready tool ${ready[0]!} after it`).toEqual([]);
      // THE REST on another dim tool after it: a read, as before, and its lift closes the words.
      tap(core, one, at);
      expect(core.handRest(control(core, idOf(other))), `${at}: a finger lands on ${other}`).toBe(true);
      expect(standing(core), `${at}: at the landing on ${other}`).toEqual([]);
      for (let n = 0; n < handLimit() && (core.ui().handDetail ?? null) === null; n += 1) core.step();
      expect(standing(core), `${at}: a finger at rest on ${other}`).toEqual(owed(core, other));
      expect(core.handLift(), `${at}: the lift from ${other}`).toBe('read');
      expect(standing(core), `${at}: the finger lifted from ${other}`).toEqual([]);
      expect(hand(core), `${at}: nothing of the hand changed by all of it`).toBe(before);
      // WITH THE HAND THAT HELD IT: a card is chosen, and nothing of the reason stays.
      tap(core, one, at);
      expect(standing(core), `${at}: ${one} tapped before the choice`).toEqual(owed(core, one));
      press(core, FIRST_CARD);
      expect(core.ui().handDetail ?? null, `${at}: no fact after the choice`).toBeNull();
      if (core.state()!.run.overlay?.kind === 'hand') expect(standing(core), 'the hand that follows').toEqual([]);
    });
  }
});
