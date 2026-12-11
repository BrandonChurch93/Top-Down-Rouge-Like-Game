// ONE OPEN ON THE UPRIGHT PHONE, IN THE PICK STEP OF HOLD AND OF BANISH: A TAP ON A CLOSED CHOICE OPENS IT
// AND PICKS NOTHING; A TAP ON THE OPEN ONE PICKS IT (rows O2923, O2924 and O2925 of work/OWED.md, the keeper's
// naming of Dec 10, 2026, 8:04 PM MT: "the Level Up shown one open, IN THE PICK STEP of Hold and of Banish ...
// NOT RUN by any hand"). The rule: research/round7/compose/look/level_up/RULES.md l.87, ruling 10: "past the
// order, the hand is shown one open. ... The first choice is open when the hand arrives. A tap on a closed
// choice opens it; a tap on the open one takes it (in a pick step: picks it) ... Whether a shape at a Text
// size is one open is fixed by the count, never by the hand. A new rule of play."; l.88, ruling 11: "one open
// on both phones at 125% and 150% and on the iPad at 150%; on the computer never; never at 100% on any shape".
//
// WHICH FORMS ARE HELD HERE: the upright phone alone, at each Text size past the first. The iPad's halves and
// the sideways phone's list and pane in the pick step are in hand with the core math builder, test and cure
// (his answer of Dec 10, 2026, 8:05 PM MT: tests/app/hand-open.test.ts, not on main at this writing), and are
// not read here. The plain hand's taps on the upright phone are held by tests/lands/la8/hand-one-open-tap.test.ts
// (head bcee2bd2, not on main at this writing) and are not repeated; keys and the controller are another seat's.
//
// HELD HERE, on the page's core, by a tap as the page sends it (src/app/game.ts: the finger's landing is told by
// `handRest`, its lift by `handLift`, and where that says `tap` the control under the landing is acted). The
// step is opened by its tool (`run.card.tool_hold`, `run.card.tool_banish`), as a press opens it.
//   WHAT "PICKS" IS: the word the rules are sent, read from the ride's own record (`core.replay().inputs`):
//   `hold` of the position, after which that card is the held one; `banish` of the position, after which the
//   hand asks for that card and the confirm stands.
//   WHAT "PICKS NOTHING" IS: the rules are sent no word, the hand and the charges are as they were, and the
//   step stays open (this file's reading of "opens it": nothing but a pick, the tool again or Back ends a step).
//   HOW "OPEN" IS READ ON THE PICTURE, this file's own reading until the cure names a fact (the same reading as
//   hand-one-open-tap.test.ts): the choice tapped is drawn higher than it stood closed, and the first choice
//   lower than it stood open.
// WHICH FILE IS ONE OPEN is read from the carried file itself, never typed: its first choice holds stat lines
// and no later choice holds one. The hand's files are loaded first, as the page holds them (src/ui/layouts.ts
// `loadLayout`), so that a core that reads the form from the file the page holds finds it.
// No number of the game is typed: the Text sizes are the rule's (`textScales`), the window the showcase's.
import { beforeAll, describe, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { pctOf } from '../../src/ui/chest-extras';
import type { LayoutElement } from '../../src/ui/layouts';
import { layoutsOf, loadLayout } from '../../src/ui/layouts';
import { textScales } from '../../src/ui/window-rule';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { SEED, composed, layoutFile, stepTo, windowOf } from './helpers';

const HAND = 'level_up';
const PROMPT = 'banish_confirm';
const RIDE = 'menu.title.ride';
const WINDOW = 'phoneUpright';
const CARD = 'card:';
/** The two pick steps: the tool that opens each, the app's word of the step (the word the rules are sent is the same), the screen's moment. */
const STEPS = [
  { tool: 'run.card.tool_hold', mode: 'hold', moment: 'hand_pick_hold' },
  { tool: 'run.card.tool_banish', mode: 'banish', moment: 'hand_pick_banish' },
] as const;
type Step = (typeof STEPS)[number];
/** A choice of a carried file, by the composing's own names: `card <name>`, a row. */
const isChoice = (el: LayoutElement): boolean => el.role === 'row' && el.name.startsWith('card ');
/** A stat line of a choice, by the composing's own name: `<name> stat <n>`. */
const STAT = / stat \d+$/;
const stats = (el: LayoutElement): number => (el.children ?? []).filter((c) => STAT.test(c.name)).length;
const [PLAIN, ...LARGER] = textScales();

/** The first hand of a first ride, open and taking presses, at a Text size, as the page counts its moment. */
function atRest(scale: number): Core {
  const core = createCore({ window: windowOf(WINDOW), seed: SEED, handMoment: true });
  core.setTextSize(pctOf(scale));
  core.act(RIDE);
  stepTo(core, HAND);
  while (core.ui().handMoment!.name !== 'rest') expect(core.step()).toBe(true);
  return core;
}
const hand = (core: Core) => {
  const overlay = core.state()!.run.overlay;
  if (overlay === null || overlay.kind !== 'hand') throw new Error(`No hand stands: ${JSON.stringify(core.screen())}`);
  return overlay;
};
/** The screen that stands, in words, and the screen of a pick step. */
const screenOf = (core: Core): string => `${core.screen().id}/${core.screen().moment ?? ''}`;
const stepScreen = (step: Step): string => `${HAND}/${step.moment}`;
/** The pick step of a tool, open on the first hand: the tool pressed where a charge of it is left, and one step of the page. */
function inStep(scale: number, step: Step): Core {
  const core = atRest(scale);
  if (core.state()!.charges[step.mode] <= 0) throw new Error(`The first hand holds no charge of ${step.mode}: its pick step cannot be opened, and this file would hold nothing.`);
  expect(core.act(step.tool), `${step.tool} is taken`).not.toBe('none');
  expect(core.ui().handMode, 'the tool opened its pick step').toBe(step.mode);
  expect(core.step()).toBe(true);
  expect(screenOf(core), 'the step stands on the hand').toBe(stepScreen(step));
  return core;
}
/** The file the screen that stands is laid from. */
const fileOf = (core: Core, scale: number) => layoutFile(HAND, core.screen().moment ?? HAND, core.layout().family, scale);
/** The file lays one choice open: its first holds stat lines, no later one does, and it holds more than one. */
function oneOpen(core: Core, scale: number): boolean {
  const choices = fileOf(core, scale).elements.filter(isChoice);
  return choices.length > 1 && stats(choices[0]!) > 0 && choices.slice(1).every((c) => stats(c) === 0);
}
/** Every word the rules were sent on this ride, in order, each with its position where it bears one. */
const told = (core: Core): string[] => core.replay()!.inputs.map((input) => ('position' in input ? `${input.type} ${input.position}` : input.type));
/** What must stand as it stood where nothing is picked: the hand the rules hold (its cards, what it asks) and the charges. */
const kept = (core: Core): string => JSON.stringify({ hand: hand(core), charges: core.state()!.charges });
const cards = (core: Core): number => composed(core).controls.filter((c) => c.id.startsWith(CARD)).length;
const height = (core: Core, position: number): number => {
  const found = composed(core).controls.find((c) => c.id === `${CARD}${position}`);
  if (found === undefined) throw new Error(`The hand lays no choice ${position}: ${composed(core).controls.map((c) => c.id).join(', ')}`);
  return found.drawn.height;
};
/** A tap as the page sends it: the landing held back, the lift a tap, the control under it acted; then one step of the page. */
function tap(core: Core, position: number): void {
  const found = composed(core).controls.find((c) => c.id === `${CARD}${position}`);
  if (found === undefined) throw new Error(`The screen lays no choice ${position}: ${JSON.stringify(core.screen())}`);
  expect(core.handRest({ id: found.id, name: found.name }), `choice ${position}: the finger on a choice is held back`).toBe(true);
  expect(core.handLift(), `choice ${position}: lifted at once it is a tap`).toBe('tap');
  core.act(found.id);
  expect(core.step()).toBe(true);
}
/** The pick is told and has taken hold: the one word sent, and what stands after it by the step. */
function picked(core: Core, step: Step, position: number, at: string): void {
  expect(told(core), `${at}: the words the rules were sent`).toEqual([`${step.mode} ${position}`]);
  if (step.mode === 'hold') {
    expect(hand(core).cards.map((c) => c.held), `${at}: the held card`).toEqual(hand(core).cards.map((_, i) => i === position));
    expect(core.ui().handMode, `${at}: the step is over`).toBe('pick');
  } else {
    expect(hand(core).banishAsk, `${at}: the card the hand asks for`).toBe(position);
    expect(core.screen().id, `${at}: the confirm stands`).toBe(PROMPT);
  }
}

describe('one open on the upright phone, in the pick step of Hold and of Banish: a tap on a closed choice opens it and picks nothing; a tap on the open one picks it (RULES.md l.87, l.88)', () => {
  beforeAll(async () => {
    // The hand's files and the confirm's, of this shape at every Text size, held as the page holds them.
    const family = createCore({ window: windowOf(WINDOW), seed: SEED }).layout().family;
    for (const scale of textScales()) for (const [id, moment] of layoutsOf([HAND, PROMPT], family, pctOf(scale))) await loadLayout(id, moment, family, pctOf(scale));
  }, RIDES_LOOP_MS);

  it('THE CONTROL: the rule holds Text sizes past the first, and the first hand lays more than one choice', () => {
    expect(LARGER.length).toBeGreaterThan(0);
    expect(cards(atRest(PLAIN!))).toBeGreaterThan(1);
  }, RIDES_LOOP_MS);

  for (const step of STEPS) {
    it(`${step.mode}, THE CONTROL, the first Text size: the step's file is not one open, and a tap on the second choice picks it at once`, () => {
      const core = inStep(PLAIN!, step);
      expect(oneOpen(core, PLAIN!), JSON.stringify(core.screen())).toBe(false);
      tap(core, 1);
      picked(core, step, 1, 'choice 1');
    }, RIDES_LOOP_MS);

    for (const scale of LARGER) {
      const at = `${step.mode}, Text size ${pctOf(scale)}`;

      it(`${at}, THE CONTROL: the step's file is one open by its own count, the first choice stands higher than each other, and a tap on it picks it`, () => {
        const core = inStep(scale, step);
        expect(oneOpen(core, scale), JSON.stringify(core.screen())).toBe(true);
        for (let position = 1; position < cards(core); position++) expect(height(core, 0), `choice ${position}`).toBeGreaterThan(height(core, position));
        tap(core, 0);
        picked(core, step, 0, 'the open choice');
      }, RIDES_LOOP_MS);

      it(`${at}: a tap on a closed choice picks nothing: the rules are sent no word, the same hand and charges stand, and the step stays open`, () => {
        const count = cards(inStep(scale, step));
        for (let position = 1; position < count; position++) {
          const core = inStep(scale, step);
          const before = kept(core);
          tap(core, position);
          expect(told(core), `choice ${position}: the words the rules were sent`).toEqual([]);
          expect(kept(core), `choice ${position}: the hand the rules hold, and the charges`).toBe(before);
          expect(core.ui().handMode, `choice ${position}: the step stays open`).toBe(step.mode);
          expect(screenOf(core), `choice ${position}: the step's screen stands`).toBe(stepScreen(step));
          expect(cards(core), `choice ${position}: the choices on the screen`).toBe(count);
        }
      }, RIDES_LOOP_MS);

      it(`${at}: the closed choice tapped is open after it, and the first is closed`, () => {
        const count = cards(inStep(scale, step));
        for (let position = 1; position < count; position++) {
          const core = inStep(scale, step);
          const before = { first: height(core, 0), tapped: height(core, position) };
          tap(core, position);
          expect(screenOf(core), `choice ${position}: the step's screen stands`).toBe(stepScreen(step));
          expect(height(core, position), `choice ${position} stands higher than it stood closed`).toBeGreaterThan(before.tapped);
          expect(height(core, 0), `choice ${position} tapped: the first stands lower than it stood open`).toBeLessThan(before.first);
        }
      }, RIDES_LOOP_MS);

      it(`${at}: a second tap on the choice, now open, picks it, and it alone`, () => {
        const count = cards(inStep(scale, step));
        for (let position = 1; position < count; position++) {
          const core = inStep(scale, step);
          tap(core, position);
          expect(told(core), `choice ${position}: after the first tap`).toEqual([]);
          tap(core, position);
          picked(core, step, position, `choice ${position}, after the second tap`);
        }
      }, RIDES_LOOP_MS);
    }
  }
});
