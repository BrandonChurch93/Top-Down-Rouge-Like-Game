// PAUSE AND THE LEVEL UP MOMENT, ON THE PAGE'S CORE (kit/addenda/037-level-up-is-a-moment.md; the lead's
// ruling of Dec 6, 2026, 1:36 PM MT on the mark at src/app/core.ts, "The choice of a hand"):
//  - rule 12: "The field stays stopped until then, and no other press is taken meanwhile": between the press
//    that chooses a card and the ride going on, a PRESS of Pause is not taken. THE PRESS ALONE, and only there.
//  - rule 7: "Pause stays where it is, dimmed": through the entrance and while the hand waits for a pick the
//    press of Pause is taken as before.
//  - rule 9: "While Pause or a lost controller stands over it, its count stands too": a Pause that stands over
//    the entrance holds its count; a lost controller holds the count of the choice too, and the choice goes on
//    where it stood.
//  - a Pause that NO PRESS makes is not refused in the choice: the page out of sight pauses the ride every
//    time (game-plan/GAME-PLAN-exact-rules.md l.195, I6: "When visibility goes to background, save and pause
//    live play every time"). How the choice stands under it is the player's own (src/app/hand-moment/index.ts,
//    the cards and chests builder's pick: the pick is the rules' at once, then the Pause); held here is only
//    that the Pause stands and the field has not moved.
// tests/app/hand-moment/player.test.ts holds the player's halves by a stand-in page; here the core's own.
// No number of the game is typed: the lengths are the moment's own, read from the frames the app says.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import type { HandMomentNow } from '../../src/ui/hand-moment';
import { SEED, stepTo, windowOf } from './helpers';

const HAND = 'level_up';
const PAUSE_SCREEN = 'pause';
const RIDE = 'menu.title.ride';
const PAUSE = 'pause';
const RESUME = 'run.pause.resume';
const LOST_RESUME = 'run.ctrl.lost_resume';
const FIRST_CARD = 'card:0';
/** Steps a standing thing is watched for: more than one, so a count that crept would show. */
const WATCHED = 3;

const page = (): Core => createCore({ window: windowOf('wide'), seed: SEED, handMoment: true });
const momentOf = (core: Core): HandMomentNow | null => core.ui().handMoment ?? null;
const tickOf = (core: Core): number => core.state()!.clock.tick;

function toHandOpen(): Core {
  const core = page();
  core.act(RIDE);
  stepTo(core, HAND);
  return core;
}
function toRest(core: Core): void {
  while (momentOf(core)?.name !== 'rest') expect(core.step()).toBe(true);
}
function toChoice(core: Core): HandMomentNow {
  toRest(core);
  expect(core.act(FIRST_CARD)).not.toBe('none');
  expect(core.step()).toBe(true);
  const now = momentOf(core);
  expect(now?.name, 'the choice plays after the pick').toBe('choice');
  // A step of the choice with steps to spare on both sides of what is watched.
  expect(now!.steps! - now!.step!).toBeGreaterThan(WATCHED);
  return now!;
}

describe('Pause and the Level Up moment, on the page\'s core', () => {
  it('THE ENTRANCE: the press of Pause is taken; its count stands while Pause stands and goes on after it', () => {
    const core = toHandOpen();
    expect(core.step()).toBe(true);
    const before = momentOf(core)!;
    expect(before.name).toBe('entrance');
    expect(core.act(PAUSE), 'the press of Pause in the entrance').not.toBe('none');
    expect(core.step()).toBe(true);
    expect(core.state()!.run.pause).not.toBeNull();
    expect(core.screen().id).toBe(PAUSE_SCREEN);
    const stood = momentOf(core)!;
    expect(stood.name).toBe('entrance');
    for (let i = 0; i < WATCHED; i++) {
      expect(core.step()).toBe(true);
      expect([momentOf(core)!.name, momentOf(core)!.step], `step ${i} under Pause`).toEqual([stood.name, stood.step]);
    }
    expect(core.act(RESUME)).not.toBe('none');
    expect(core.step()).toBe(true);
    expect(core.state()!.run.pause).toBeNull();
    expect(core.step()).toBe(true);
    const after = momentOf(core)!;
    // The count went on from where it stood: it is past it, and by no more than the steps taken since.
    if (after.name === 'entrance') expect(after.step!).toBeGreaterThan(stood.step!);
    toRest(core);
    expect(core.screen().id).toBe(HAND);
  });

  it('THE HAND WAITING FOR A PICK: the press of Pause is taken', () => {
    const core = toHandOpen();
    toRest(core);
    expect(core.act(PAUSE), 'the press of Pause at rest').not.toBe('none');
    expect(core.step()).toBe(true);
    expect(core.state()!.run.pause).not.toBeNull();
    expect(core.screen().id).toBe(PAUSE_SCREEN);
    expect(core.act(RESUME)).not.toBe('none');
    expect(core.step()).toBe(true);
    expect(core.state()!.run.pause).toBeNull();
    expect(core.screen().id).toBe(HAND);
  });

  it('THE CHOICE: the press of Pause is not taken, on any of its steps, and the ride goes on with no Pause', () => {
    const core = toHandOpen();
    toChoice(core);
    while (momentOf(core)?.name === 'choice') {
      expect(core.act(PAUSE), `the press of Pause on step ${momentOf(core)!.step} of the choice`).toBe('none');
      expect(core.step()).toBe(true);
    }
    expect(core.state()!.run.overlay).toBeNull();
    expect(core.state()!.run.pause).toBeNull();
    // The ride goes on, and Pause is the player's again.
    expect(core.act(PAUSE)).not.toBe('none');
    expect(core.step()).toBe(true);
    expect(core.state()!.run.pause).not.toBeNull();
  });

  it('THE CHOICE UNDER A LOST CONTROLLER: no press made it, it stands, the count stands with it and goes on after it', () => {
    const core = toHandOpen();
    const at = toChoice(core);
    const tick = tickOf(core);
    core.setControllerLost(true);
    for (let i = 0; i < WATCHED; i++) {
      core.step();
      expect(core.ui().controllerLost, `step ${i} under the lost controller`).toBe(true);
      expect([momentOf(core)!.name, momentOf(core)!.step], `step ${i} under the lost controller`).toEqual([at.name, at.step]);
      expect(tickOf(core)).toBe(tick);
    }
    expect(core.act(LOST_RESUME)).not.toBe('none');
    expect(core.step()).toBe(true);
    const after = momentOf(core)!;
    expect(after.name).toBe('choice');
    expect(after.step!).toBeGreaterThan(at.step!);
    while (momentOf(core)?.name === 'choice') expect(core.step()).toBe(true);
    expect(core.state()!.run.overlay).toBeNull();
    expect(core.state()!.run.pause).toBeNull();
  });

  it('THE CHOICE UNDER A PAGE OUT OF SIGHT: no press made it, and the Pause stands; the field has not moved', () => {
    const core = toHandOpen();
    toChoice(core);
    const tick = tickOf(core);
    core.away();
    expect(core.state()!.run.pause, 'the page out of sight pauses the ride every time').not.toBeNull();
    expect(tickOf(core), 'no step of the field').toBe(tick);
    for (let i = 0; i < WATCHED; i++) {
      core.step();
      expect(core.state()!.run.pause, `step ${i} out of sight`).not.toBeNull();
      expect(tickOf(core)).toBe(tick);
    }
  });
});
