// BACK INSIDE THE PICK STEP OF HOLD AND OF BANISH, AND ON THE BANISH CONFIRM. game-plan/LEAD-RULINGS.md LR349 (4):
// "Inside the step, Back (`Esc`, controller `B`, Android Back) does what the step's `Cancel` does and nothing
// else; it never closes the hand (exact rules C6)". The lead's ruling of Dec 7, 2026, 3:33 AM MT, on floor
// reader 6's table 28: "the confirm is the last part of the Banish pick step, so Back on it does what its
// CANCEL does: the panel closes, no charge is spent, the same hand stands; it never closes the hand."
//
// HELD HERE, on the page's core and by the page's own route of a key and of a button (src/app/inputs/intents.ts
// `takeIntent`: Esc is the intent `pause`, the controller's B off the ride is `back`):
//  - in the pick step of Banish and of Hold, Back ends the step as the tool's Cancel does: the hand waits for
//    nothing again, the same hand stands, no charge is spent and the rules are sent nothing;
//  - on the confirm, Back answers as CANCEL answers: the prompt goes, no charge is spent, the cards are as
//    they were, the same hand stands;
//  - on the hand that waits for nothing, Back does nothing (exact rules C6).
// tests/app/banish-panel-check.mjs holds the same on the built page, with the ring.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { Focus, takeIntent } from '../../src/app/inputs/intents';
import type { Intent } from '../../src/app/inputs/intents';
import { SEED, composed, stepTo, windowOf } from './helpers';

const HAND = 'level_up';
const PROMPT = 'banish_confirm';
const RIDE = 'menu.title.ride';
const FIRST_CARD = 'card:0';
const BANISH = 'run.card.tool_banish';
const HOLD = 'run.card.tool_hold';
const CANCEL = 'run.card.cancel';
const WINDOW = 'wide';
/** The two routes of Back: the key's (Esc) and the controller's (B off the ride). */
const BACKS: Intent[] = [{ kind: 'pause' }, { kind: 'back' }];

/** The hand, open and taking presses. */
function atRest(): Core {
  const core = createCore({ window: windowOf(WINDOW), seed: SEED, handMoment: true });
  core.act(RIDE);
  stepTo(core, HAND);
  while (core.ui().handMoment!.name !== 'rest') expect(core.step()).toBe(true);
  return core;
}
const hand = (core: Core) => {
  const overlay = core.state()!.run.overlay;
  if (overlay === null || overlay.kind !== 'hand') throw new Error('No hand stands.');
  return overlay;
};
/** What must stand as it stood: the hand's number, its cards, the charges. */
const kept = (core: Core): string => JSON.stringify({ hand: hand(core).handNo, cards: hand(core).cards, charges: core.state()!.charges });
const sent = (core: Core): number => core.replay()!.inputs.length;
const back = (core: Core, intent: Intent) => takeIntent(core, new Focus(), composed(core).controls, intent);
/** The confirm opened: the tool, a card, and the step of the page at which the rules take the press. */
function asked(): Core {
  const core = atRest();
  core.act(BANISH);
  core.act(FIRST_CARD);
  expect(core.step()).toBe(true);
  expect(core.screen().id).toBe(PROMPT);
  expect(hand(core).banishAsk).not.toBeNull();
  return core;
}

describe('Back inside the pick step of Hold and of Banish, and on the Banish confirm', () => {
  for (const intent of BACKS) {
    for (const tool of [BANISH, HOLD]) {
      it(`${intent.kind}: in the pick step of ${tool}, Back ends the step and the same hand stands`, () => {
        const core = atRest();
        const before = kept(core);
        const inputs = sent(core);
        core.act(tool);
        expect(core.ui().handMode, 'the tool opened its pick step').not.toBe('pick');
        expect(back(core, intent), 'Back is taken').not.toBe('none');
        expect(core.ui().handMode).toBe('pick');
        expect(core.screen().id).toBe(HAND);
        expect(kept(core)).toBe(before);
        expect(sent(core), 'the rules are sent nothing').toBe(inputs);
        expect(core.state()!.run.pause).toBeNull();
      });
    }

    it(`${intent.kind}: on the confirm, Back answers as CANCEL does`, () => {
      const before = kept(atRest());
      const core = asked();
      // What CANCEL comes to, on a core of its own.
      const other = asked();
      other.act(CANCEL);
      expect(other.step()).toBe(true);
      expect(back(core, intent), 'Back is taken').not.toBe('none');
      expect(core.step()).toBe(true);
      expect(hand(core).banishAsk).toBeNull();
      expect(core.screen().id).toBe(HAND);
      expect(core.ui().handMode).toBe('pick');
      expect(kept(core)).toBe(before);
      expect(kept(core)).toBe(kept(other));
      expect(core.replay()!.inputs).toEqual(other.replay()!.inputs);
      expect(core.state()!.run.pause).toBeNull();
    });

    it(`${intent.kind}: on the hand that waits for nothing, Back does nothing`, () => {
      const core = atRest();
      const before = kept(core);
      const inputs = sent(core);
      expect(back(core, intent)).toBe('none');
      expect(core.screen().id).toBe(HAND);
      expect(kept(core)).toBe(before);
      expect(sent(core)).toBe(inputs);
      expect(core.state()!.run.pause).toBeNull();
    });
  }
});
