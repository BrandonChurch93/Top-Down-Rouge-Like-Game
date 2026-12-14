// ONE OPEN ON THE UPRIGHT PHONE: A TAP ON A CLOSED CHOICE OPENS IT AND TAKES NOTHING (row O2925 to be, the
// keeper's word of Dec 10, 2026, 7:50 PM MT; research/round7/compose/look/level_up/RULES.md l.87, ruling 10:
// "past the order, the hand is shown one open. ... The first choice is open when the hand arrives. A tap on a
// closed choice opens it; a tap on the open one takes it (in a pick step: picks it) ... Whether a shape at a
// Text size is one open is fixed by the count, never by the hand. A new rule of play."; l.88, ruling 11: "one
// open on both phones at 125% and 150% and on the iPad at 150%; on the computer never; never at 100% on any
// shape ... A choice that opens covers the place where its closed form stood.").
//
// HELD HERE, on the page's core, by a tap as the page sends it (src/app/game.ts: the finger's landing is told
// by `handRest`, its lift by `handLift`, and where that says `tap` the control under the landing is acted):
// the upright phone alone, at each Text size past the first. The iPad's halves and the sideways phone's list
// and pane are other rows (O2923 and O2924 to be, the sound's builder's) and are not read here.
//
// WHICH FILE IS ONE OPEN is read from the carried file itself, never typed: its first choice holds stat lines
// and no later choice holds one (the composing lays the first open and the others closed).
// HOW "OPEN" IS READ ON THE PICTURE, this test's own reading until the cure names a fact: the choice tapped is
// drawn higher than it stood closed, and the first choice lower than it stood open.
// No number of the game is typed: the Text sizes are the rule's (`textScales`), the window the showcase's.
import { describe, expect, it } from 'vitest';
import { createCore } from '../../../src/app/core';
import type { Core } from '../../../src/app/core';
import { pctOf } from '../../../src/ui/chest-extras';
import type { LayoutElement } from '../../../src/ui/layouts';
import { textScales } from '../../../src/ui/window-rule';
import { SEED, composed, handLimit, layoutFile, stepTo, windowOf } from '../../app/helpers';
import { RIDES_LOOP_MS } from '../../ui/fit/patience';

const HAND = 'level_up';
const RIDE = 'menu.title.ride';
const WINDOW = 'phoneUpright';
const CARD = 'card:';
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
  while ((core.ui().handMoment ?? null) !== null ? core.ui().handMoment!.name !== 'rest' : core.state()!.run.gateTick < core.state()!.run.overlay!.inputFrom) expect(core.step()).toBe(true);
  return core;
}
/** The file the hand that stands is laid from. */
const fileOf = (core: Core, scale: number) => layoutFile(HAND, core.screen().moment ?? HAND, core.layout().family, scale);
/** The file lays one choice open: its first holds stat lines, no later one does, and it holds more than one. */
function oneOpen(core: Core, scale: number): boolean {
  const choices = fileOf(core, scale).elements.filter(isChoice);
  return choices.length > 1 && stats(choices[0]!) > 0 && choices.slice(1).every((c) => stats(c) === 0);
}
const picks = (core: Core): number[] => core.replay()!.inputs.flatMap((input) => (input.type === 'pick' ? [input.position] : []));
const cards = (core: Core): number => composed(core).controls.filter((c) => c.id.startsWith(CARD)).length;
const height = (core: Core, position: number): number => {
  const found = composed(core).controls.find((c) => c.id === `${CARD}${position}`);
  if (found === undefined) throw new Error(`The hand lays no choice ${position}: ${composed(core).controls.map((c) => c.id).join(', ')}`);
  return found.drawn.height;
};
/** The hand's moment of a choice taken (src/app/hand-moment/index.ts l.153, `choice`: "The ride goes on at its end"); the pick is told to the rules as it ends. */
const CHOICE = 'choice';
/** The choice the hand's moment says taken, or null while none is. */
const chosen = (core: Core): number | null => { const m = core.ui().handMoment ?? null; return m !== null && m.name === CHOICE ? m.chosen ?? null : null; };
/**
 * A tap as the page sends it: the landing held back, the lift a tap, the control under it acted; then one
 * step, and the moment of a choice, where one began, stepped to its end (the pick is told to the rules there).
 * Returns the choice the moment said taken on the step after the tap, or null.
 */
function tap(core: Core, position: number): number | null {
  const found = composed(core).controls.find((c) => c.id === `${CARD}${position}`)!;
  expect(core.handRest({ id: found.id, name: found.name }), 'the finger on a choice is held back').toBe(true);
  expect(core.handLift(), 'lifted at once it is a tap').toBe('tap');
  core.act(found.id);
  core.step();
  const said = chosen(core);
  for (let n = 0; chosen(core) !== null; n++) {
    if (n >= handLimit() || !core.step()) throw new Error(`The moment of the choice did not end in ${n} steps.`);
  }
  return said;
}

describe('one open on the upright phone: a tap on a closed choice opens it and takes nothing (RULES.md l.87, l.88)', () => {
  it('THE CONTROL: the rule holds Text sizes past the first, and the first hand lays more than one choice', () => {
    expect(LARGER.length).toBeGreaterThan(0);
    expect(cards(atRest(PLAIN!))).toBeGreaterThan(1);
  }, RIDES_LOOP_MS);

  it('THE CONTROL, the first Text size: the file is not one open, and a tap on the second choice takes it at once', () => {
    const core = atRest(PLAIN!);
    expect(oneOpen(core, PLAIN!), JSON.stringify(core.screen())).toBe(false);
    expect(tap(core, 1), 'the choice the moment says taken').toBe(1);
    expect(picks(core)).toEqual([1]);
  }, RIDES_LOOP_MS);

  for (const scale of LARGER) {
    const at = `Text size ${pctOf(scale)}`;

    it(`${at}, THE CONTROL: the file is one open by its own count, the first choice stands higher than each other, and a tap on it takes it at once`, () => {
      const core = atRest(scale);
      expect(oneOpen(core, scale), JSON.stringify(core.screen())).toBe(true);
      for (let position = 1; position < cards(core); position++) expect(height(core, 0), `choice ${position}`).toBeGreaterThan(height(core, position));
      expect(tap(core, 0), 'the choice the moment says taken').toBe(0);
      expect(picks(core)).toEqual([0]);
    }, RIDES_LOOP_MS);

    it(`${at}: a tap on a closed choice takes nothing, and the same hand stands`, () => {
      const count = cards(atRest(scale));
      for (let position = 1; position < count; position++) {
        const core = atRest(scale);
        const hand = JSON.stringify(core.state()!.run.overlay);
        expect(tap(core, position), `choice ${position}: the choice the moment says taken`).toBeNull();
        expect(picks(core), `choice ${position}: the picks told`).toEqual([]);
        expect(core.screen().id, `choice ${position}`).toBe(HAND);
        expect(cards(core), `choice ${position}: the choices on the screen`).toBe(count);
        expect(JSON.stringify(core.state()!.run.overlay), `choice ${position}: the hand the rules hold`).toBe(hand);
      }
    }, RIDES_LOOP_MS);

    it(`${at}: the closed choice tapped is open after it, and the first is closed`, () => {
      const count = cards(atRest(scale));
      for (let position = 1; position < count; position++) {
        const core = atRest(scale);
        const before = { first: height(core, 0), tapped: height(core, position) };
        expect(tap(core, position), `choice ${position}: the choice the moment says taken`).toBeNull();
        expect(core.screen().id, `choice ${position}`).toBe(HAND);
        expect(height(core, position), `choice ${position} stands higher than it stood closed`).toBeGreaterThan(before.tapped);
        expect(height(core, 0), `choice ${position} tapped: the first stands lower than it stood open`).toBeLessThan(before.first);
      }
    }, RIDES_LOOP_MS);

    it(`${at}: a second tap on the choice, now open, takes it`, () => {
      const count = cards(atRest(scale));
      for (let position = 1; position < count; position++) {
        const core = atRest(scale);
        expect(tap(core, position), `choice ${position}: after the first tap`).toBeNull();
        expect(picks(core), `choice ${position}: after the first tap`).toEqual([]);
        expect(tap(core, position), `choice ${position}: after the second tap`).toBe(position);
        expect(picks(core), `choice ${position}: after the second tap`).toEqual([position]);
      }
    }, RIDES_LOOP_MS);
  }
});
