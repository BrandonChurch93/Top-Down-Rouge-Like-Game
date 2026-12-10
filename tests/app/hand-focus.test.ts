// THE FOCUS ON THE OPEN HAND, AS A FACT (kit/addenda/037-level-up-is-a-moment.md, rule 4: "On demand is: the
// detail strip, wherever a card or a tool has the focus of a mouse, keys or a controller, on every shape"; the
// lead's word of Dec 6, 2026, 1:23 PM MT: the second screens helper "needs from you a fact of the focus (for
// the strip of the detail by mouse, keys or controller)").
//
// HELD HERE, on the page's core (the page tells it the control its mouse is over, or its keys' or its
// controller's focus is on, or none):
//  - told a card or a tool of a hand that takes presses, the fact `ui().handFocus` says it, in the kinds of
//    `handDetail`: `{ card }` by the card's visible position, `{ tool }` by the tool's name in the layout;
//  - told none, or anything that is no card and no tool, it says nothing;
//  - it reads and presses nothing: the hand stands as it did, and no input of the ride is made by it;
//  - it goes with the hand: while the gate is shut it says nothing, and when the hand closes it says nothing
//    more without being told.
// The strip itself is the second helper's to draw (src/ui/binders/hand-detail.ts); no line here holds a picture.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { SEED, composed, stepTo, windowOf } from './helpers';

const HAND = 'level_up';
const RIDE = 'menu.title.ride';
const FIRST_CARD = 'card:0';
const TOOL = 'run.card.tool_';
const PAUSE = 'pause';
const WINDOW = 'wide';

const page = (moment: boolean): Core => createCore({ window: windowOf(WINDOW), seed: SEED, ...(moment ? { handMoment: true } : {}) });
const control = (core: Core, test: (id: string) => boolean): { id: string; name: string } => {
  const found = composed(core).controls.find((c) => test(c.id));
  if (found === undefined) throw new Error(`The hand lays no such control: ${composed(core).controls.map((c) => c.id).join(', ')}`);
  return { id: found.id, name: found.name };
};
/** The hand, open and taking presses. */
function atRest(moment: boolean): Core {
  const core = page(moment);
  core.act(RIDE);
  stepTo(core, HAND);
  while ((core.ui().handMoment ?? null) !== null ? core.ui().handMoment!.name !== 'rest' : core.state()!.run.gateTick < core.state()!.run.overlay!.inputFrom) expect(core.step()).toBe(true);
  return core;
}

describe('the focus on the open hand', () => {
  it.each([true, false])('a card and a tool (the moment counted: %s): the fact says what has the focus, and none where none has', (moment) => {
    const core = atRest(moment);
    const card = control(core, (id) => id === FIRST_CARD);
    const tool = control(core, (id) => id.startsWith(TOOL));
    const inputs = core.replay()!.inputs.length;
    expect(core.ui().handFocus ?? null).toBeNull();
    core.handFocus(card);
    expect(core.ui().handFocus).toEqual({ card: 0 });
    // It stands through the steps of the page, with no telling anew.
    expect(core.step()).toBe(true);
    expect(core.ui().handFocus).toEqual({ card: 0 });
    core.handFocus(tool);
    expect(core.ui().handFocus).toEqual({ tool: tool.name });
    core.handFocus(control(core, (id) => id === PAUSE));
    expect(core.ui().handFocus ?? null, 'Pause is no card and no tool').toBeNull();
    core.handFocus(card);
    core.handFocus(null);
    expect(core.ui().handFocus ?? null).toBeNull();
    // It read and pressed nothing.
    expect(core.screen().id).toBe(HAND);
    expect(core.replay()!.inputs.length).toBe(inputs);
  });

  it('says nothing while the hand\'s gate is shut', () => {
    const rested = atRest(true);
    const card = control(rested, (id) => id === FIRST_CARD);
    const core = page(true);
    core.act(RIDE);
    stepTo(core, HAND);
    expect(core.ui().handMoment?.name).toBe('entrance');
    core.handFocus(card);
    expect(core.ui().handFocus ?? null).toBeNull();
  });

  it('goes with the hand: after the choice it says nothing more, untold', () => {
    const core = atRest(true);
    core.handFocus(control(core, (id) => id === FIRST_CARD));
    expect(core.ui().handFocus).toEqual({ card: 0 });
    expect(core.act(FIRST_CARD)).not.toBe('none');
    expect(core.step()).toBe(true);
    expect(core.ui().handMoment?.name).toBe('choice');
    expect(core.ui().handFocus ?? null).toBeNull();
  });

  it('is beside the finger\'s fact: each says its own', () => {
    const core = atRest(true);
    const card = control(core, (id) => id === FIRST_CARD);
    const tool = control(core, (id) => id.startsWith(TOOL));
    core.handFocus(tool);
    expect(core.handRest(card)).toBe(true);
    expect(core.ui().handFocus).toEqual({ tool: tool.name });
    expect(core.handLift()).toBe('tap');
    expect(core.ui().handFocus).toEqual({ tool: tool.name });
  });
});
