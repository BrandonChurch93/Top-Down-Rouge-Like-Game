// The lost drawing context (game-plan/GAME-PLAN-exact-rules.md l.195, I6: "A lost graphics context is handled
// the same way: it is noticed, the game pauses, the pictures load again and the run goes on from the pause";
// LR513 S6; STORES.md section 4). The fault (the packs' agent's tests/doorways/lost-context-check.mjs on the
// played page, Dec 3, 2026, 4:09 PM MT): steps of the run were taken between the loss and the return and after
// it with no press (the record went from 382 to 718 steps; the run opened Level up by itself), and no pause
// was entered at the loss. The lead's order of 6:03 PM MT: at the loss the run is saved and paused as for a
// page gone to the background, an open decision stays frozen, no step is taken until a fresh press after the
// pictures have loaded again.
// The app's half, under Node: core.contextLost, contextBack, pressed, holding, and what `frame` steps. The
// page's wiring (the stage's own watch of the context, src/core/context.ts) is proved on the built site by the
// packs' agent's check. No number of the game is typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it, vi } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Saves } from '../../src/app/save/index';
import { stepHz } from '../../src/sim/index';
import { composed, makeCore, quietField, SEED, toHand, windowOf } from './helpers';

/** One picture of the ride, in seconds: a tick and a little more, so each picture steps. */
const PICTURE_S = Math.ceil(1000 / stepHz()) / 1000;
/** A second of pictures by the clock. */
const pictures = (core: Core): void => { for (let i = 0; i < stepHz(); i++) core.frame(PICTURE_S); };
const steps = (core: Core): number => core.replay()!.steps;

/** A page on a store with a ride of the profile under way, at its hud. */
async function riding(): Promise<{ saves: Saves; core: Core; map: Map<string, string> }> {
  const map = new Map<string, string>();
  const saves = createSaves({ door: memoryDoor(map) });
  await saves.open();
  const core = createCore({ window: windowOf('wide'), seed: SEED, saves, modules: quietField });
  expect(core.act('menu.title.ride')).toBe('screen');
  while (core.screen().id !== 'hud') core.step();
  core.step();
  await saves.retry();
  return { saves, core, map };
}

describe('the drawing context is lost in a ride', () => {
  it('at the loss the ride is paused and its checkpoint given for the save, as for a page gone to the background', async () => {
    const { saves, core, map } = await riding();
    const checkpoint = vi.spyOn(saves, 'checkpoint');
    const gone = core.contextLost();
    expect(core.state()!.run.pause).not.toBeNull();
    expect(core.screen().id).toBe('pause');
    expect(gone).not.toBeNull();
    expect(gone!.why).toBe('background');
    expect(checkpoint).not.toHaveBeenCalled();
    await saves.leave(gone!.state, gone!.why);
    const opened = await createSaves({ door: memoryDoor(new Map(map)) }).open();
    expect(opened.run.kind).toBe('ready');
    expect(opened.run.kind === 'ready' && opened.run.why).toBe('background');
  });

  it('no step is taken between the loss and a fresh press after the return, however many pictures the clock brings', async () => {
    const { core } = await riding();
    pictures(core);
    core.contextLost();
    const at = steps(core);
    const hash = core.stateHash();
    expect(core.holding()).toBe(true);
    // The context is gone: the clock's pictures step nothing.
    pictures(core);
    expect(steps(core)).toBe(at);
    // It is back and the pictures load again: still nothing, until a press.
    core.contextBack();
    expect(core.holding()).toBe(true);
    pictures(core);
    expect(steps(core)).toBe(at);
    expect(core.stateHash()).toBe(hash);
    expect(core.screen().id).toBe('pause');
    // A fresh press: the hold ends; the run goes on from the pause, by Resume.
    expect(core.pressed()).toBe(true);
    expect(core.holding()).toBe(false);
    const tick = core.state()!.clock.tick;
    expect(core.act('run.pause.resume')).not.toBe('none');
    pictures(core);
    expect(steps(core)).toBeGreaterThan(at);
    expect(core.state()!.run.pause).toBeNull();
    expect(core.state()!.clock.tick).toBeGreaterThan(tick);
  });

  it('a press while the context is gone is dropped and ends nothing', async () => {
    const { core } = await riding();
    core.contextLost();
    const at = steps(core);
    expect(core.pressed()).toBe(false);
    expect(core.holding()).toBe(true);
    pictures(core);
    core.contextBack();
    pictures(core);
    expect(steps(core)).toBe(at);
    expect(core.pressed()).toBe(true);
    expect(core.holding()).toBe(false);
  });

  it('an open decision stays frozen: no step; after the return and a press the same hand stands with the same cards, and a card is picked', () => {
    const core = makeCore();
    toHand(core);
    expect(core.screen().id).toBe('level_up');
    const cards = composed(core).controls.map((c) => c.id);
    const overlay = JSON.stringify(core.state()!.run.overlay);
    core.contextLost();
    const at = steps(core);
    pictures(core);
    core.contextBack();
    pictures(core);
    expect(steps(core)).toBe(at);
    // The decision as it was, whatever the rules lay over it for the page gone (the Pause, as for the background).
    expect(JSON.stringify(core.state()!.run.overlay)).toBe(overlay);
    expect(core.pressed()).toBe(true);
    if (core.screen().id === 'pause') { expect(core.act('run.pause.resume')).not.toBe('none'); pictures(core); }
    expect(core.screen().id).toBe('level_up');
    expect(composed(core).controls.map((c) => c.id)).toEqual(cards);
    // After the Resume the decision is the same but for the tick its input is taken from: the rules may begin the
    // card input delay anew at the Resume (the keeper's row O3188, the lead's rulings ct107 (3) and fr7r4 (B); the
    // contract builder's f507d2e0). Held here on both sides of that cure: every other word of the decision as it was.
    const butFrom = (text: string): string => JSON.stringify({ ...JSON.parse(text), inputFrom: null });
    expect(butFrom(JSON.stringify(core.state()!.run.overlay))).toBe(butFrom(overlay));
    // The fresh press picks: the hand closes or the next opens, and the run goes on.
    const card = cards.find((id) => composed(core).controls.some((c) => c.id === id && c.enabled))!;
    const before = steps(core);
    expect(core.act(card)).not.toBe('none');
    pictures(core);
    expect(steps(core)).toBeGreaterThan(before);
    expect(JSON.stringify(core.state()!.run.overlay)).not.toBe(overlay);
  });

  it('with no ride nothing is kept, and the hold ends with the first press after the return all the same', () => {
    const core = makeCore('wide', SEED, quietField);
    expect(core.contextLost()).toBeNull();
    expect(core.holding()).toBe(true);
    expect(core.pressed()).toBe(false);
    core.contextBack();
    expect(core.pressed()).toBe(true);
    expect(core.holding()).toBe(false);
    // A ride begun after it runs by the clock.
    expect(core.act('menu.title.ride')).toBe('screen');
    pictures(core);
    expect(steps(core)).toBeGreaterThan(0);
  });

  it('a second loss before any press holds again; the driven step is the caller\'s own and is not held', async () => {
    const { core } = await riding();
    core.contextLost();
    core.contextBack();
    core.contextLost();
    expect(core.pressed()).toBe(false);
    core.contextBack();
    expect(core.holding()).toBe(true);
    const at = steps(core);
    core.step();
    expect(steps(core)).toBeGreaterThan(at);
  });
});
