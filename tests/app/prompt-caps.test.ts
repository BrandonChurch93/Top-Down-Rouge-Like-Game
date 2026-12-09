// THE FACT OF THE BANISH PROMPT'S CAPS STANDS ONLY WHILE THE PROMPT DOES (src/app/core.ts `promptCaps`;
// `RunFacts.promptCaps`, src/ui/run-moments.ts). The page tells the device whose caps are drawn and the control
// its ring stands on at each laying of a screen (src/app/game.ts `tellPromptCaps`); the core keeps what is told
// while the rules' hand asks for a Banish, and nothing while it does not, whatever is told. The lead's ruling of
// Dec 6, 2026, 10:23 PM MT: "CANCEL the cap of Back always, BANISH the cap of the confirm key only in focus".
// Held here, on the page's core:
//  - on the hand that asks for nothing, a telling leaves no fact;
//  - on the prompt, the fact says what was told last: each device, the ring on a button and on none, and none;
//  - the prompt cancelled, the next telling leaves no fact;
//  - a telling sends the rules nothing and moves no screen.
// tests/ui/banish-caps-bind.test.ts holds what the binder draws by the fact; tests/app/banish-panel-check.mjs
// the caps on the built page.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import type { RunFacts } from '../../src/ui/run-moments';
import { SEED, stepTo, windowOf } from './helpers';

const HAND = 'level_up';
const PROMPT = 'banish_confirm';
const RIDE = 'menu.title.ride';
const FIRST_CARD = 'card:0';
const BANISH = 'run.card.tool_banish';
const CANCEL = 'run.card.cancel';
const CONFIRM = 'run.card.banish_confirm';
const WINDOW = 'wide';
type Caps = NonNullable<RunFacts['promptCaps']>;
/** Every saying of the fact: each device, the ring on each button and on none. */
const SAYINGS: Caps[] = (['keys', 'pad'] as const).flatMap((by) => [CANCEL, CONFIRM, null].map((on) => ({ by, on })));

/** The hand, open and taking presses. */
function atRest(): Core {
  const core = createCore({ window: windowOf(WINDOW), seed: SEED, handMoment: true });
  core.act(RIDE);
  stepTo(core, HAND);
  while (core.ui().handMoment!.name !== 'rest') expect(core.step()).toBe(true);
  return core;
}
const fact = (core: Core): Caps | null => core.ui().promptCaps ?? null;
const sent = (core: Core): number => core.replay()!.inputs.length;

describe('the fact of the Banish prompt\'s caps stands only while the prompt does', () => {
  it('on the hand that asks for nothing a telling leaves no fact', () => {
    const core = atRest();
    for (const caps of SAYINGS) { core.promptCaps(caps); expect([caps, fact(core)]).toEqual([caps, null]); }
  });

  it('on the prompt the fact says what was told last, and none where none is told; cancelled, the next telling leaves none', () => {
    const core = atRest();
    core.act(BANISH);
    core.act(FIRST_CARD);
    expect(core.step()).toBe(true);
    expect(core.screen().id).toBe(PROMPT);
    const before = sent(core);
    for (const caps of SAYINGS) {
      core.promptCaps(caps);
      expect(fact(core)).toEqual(caps);
      // What was told is the page's own to change: the fact is not the thing handed in.
      core.promptCaps({ ...caps });
      expect(fact(core)).toEqual(caps);
      core.promptCaps(null);
      expect(fact(core)).toBeNull();
    }
    const last = SAYINGS[SAYINGS.length - [CANCEL].length]!;
    core.promptCaps(last);
    expect(fact(core)).toEqual(last);
    // A telling presses nothing: the rules were sent nothing and the prompt stands.
    expect([sent(core), core.screen().id]).toEqual([before, PROMPT]);
    core.act(CANCEL);
    expect(core.step()).toBe(true);
    expect(core.screen().id).toBe(HAND);
    core.promptCaps(last);
    expect(fact(core)).toBeNull();
  });
});
