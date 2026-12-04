// The page out of sight, and a focus lost (kit/addenda/015 rule 1; game-plan/GAME-PLAN-exact-rules.md l.195,
// I6: "When visibility goes to background, save and pause live play every time, then on return apply `Pause on
// focus loss` and always clear stale input. For ordinary focus loss while still visible, `Pause on focus loss`
// controls whether live play pauses"; l.121, H2: a checkpoint at `background`; GAME-PLAN-settings.md l.56).
// The app's half: core.away pauses and checkpoints in the call itself, whatever the switch says, and gives the
// state to the save's `leave`; core.focusLost and a stalled frame pause by the player's own switch. The page's
// own hiding, through the built site in a real browser, is tests/app/hidden-page-check.mjs.
// No number of the game is typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it, vi } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Saves } from '../../src/app/save/index';
import { frameStallPauseS } from '../../src/data/index';
import { flagWords } from '../../src/ui/settings-rows';
import { makeCore, quietField, SEED, windowOf } from './helpers';

const SWITCH = 'pause_on_focus_loss';
const [ON, OFF] = flagWords();
const settled = (saves: Saves): Promise<unknown> => saves.retry();

/** A page on a store with a ride of the profile under way, at its hud, the switch as asked. */
async function riding(word: string, map = new Map<string, string>()): Promise<{ saves: Saves; core: Core; map: Map<string, string> }> {
  const saves = createSaves({ door: memoryDoor(map) });
  await saves.open();
  const core = createCore({ window: windowOf('wide'), seed: SEED, saves, modules: quietField });
  core.store.setSetting(SWITCH, word);
  expect(core.act('menu.title.ride')).toBe('screen');
  while (core.screen().id !== 'hud') core.step();
  core.step();
  await settled(saves);
  expect(core.state()!.run.pause).toBeNull();
  return { saves, core, map };
}
/** What a page opened on a copy of the store finds of the ride. */
async function found(map: Map<string, string>): Promise<{ why: string; tick: number } | null> {
  const opened = await createSaves({ door: memoryDoor(new Map(map)) }).open();
  return opened.run.kind === 'ready' ? { why: opened.run.why, tick: opened.run.state.clock.tick } : null;
}

describe('the page goes out of sight', () => {
  for (const word of [ON, OFF]) {
    it(`with Pause on focus loss ${word}: the ride is paused and checkpointed in the call itself, and what is given to the save's leave is that checkpoint`, async () => {
      const { saves, core, map } = await riding(word);
      const checkpoint = vi.spyOn(saves, 'checkpoint');
      const before = core.state()!.clock.tick;
      const kept = await found(map);
      const gone = core.away();
      // One step, in the call: the Pause stands with no step asked after it.
      expect(core.state()!.run.pause).not.toBeNull();
      expect(core.screen().id).toBe('pause');
      expect(gone).not.toBeNull();
      expect(gone!.why).toBe('background');
      expect(gone!.state.run.pause).not.toBeNull();
      // That step's checkpoint is leave's alone: the save's `checkpoint` was not handed it.
      expect(checkpoint).not.toHaveBeenCalled();
      // Nothing is written until leave is called; then the store holds the ride for `background`, where it was left.
      expect(await found(map)).toEqual(kept);
      await saves.leave(gone!.state, gone!.why);
      const after = await found(map);
      expect(after).toEqual({ why: 'background', tick: core.state()!.clock.tick });
      expect(after!.tick).toBeGreaterThanOrEqual(before);
    });
  }

  it('told twice with no step between (the document and the window), the second telling steps nothing and gives the first\'s answer', async () => {
    const { core } = await riding(OFF);
    const first = core.away();
    const tick = core.state()!.run.gateTick;
    const second = core.away();
    expect(second).toBe(first);
    expect(core.state()!.run.gateTick).toBe(tick);
    // Seen again and stepped, then hidden once more under the Pause that stands: a new checkpoint, the Pause as it was.
    core.step();
    const third = core.away();
    expect(third).not.toBe(first);
    expect(third!.why).toBe('background');
    expect(core.state()!.run.pause).not.toBeNull();
  });

  it('the steering held goes with it: the ride is given a stick at rest', async () => {
    const { core } = await riding(OFF);
    core.steer(1, 0);
    core.step();
    core.away();
    core.act('run.pause.resume');
    core.step();
    core.step();
    expect(core.state()!.rider.steer).toEqual({ x: 0, y: 0 });
  });

  it('with no save the ride is paused and nothing is given to keep; with no ride, or the ride ended, nothing happens', async () => {
    const core = makeCore('wide', SEED, quietField);
    expect(core.away()).toBeNull();
    core.act('menu.title.ride');
    while (core.screen().id !== 'hud') core.step();
    core.step();
    expect(core.away()).toBeNull();
    expect(core.state()!.run.pause).not.toBeNull();
    for (const id of ['run.pause.leave', 'run.pause.leave_end_btn', 'run.pause.leave_end_btn']) { core.act(id); core.step(); }
    expect(core.state()!.run.end).not.toBeNull();
    const tick = core.state()!.run.gateTick;
    expect(core.away()).toBeNull();
    expect(core.state()!.run.gateTick).toBe(tick);
  });
});

describe('a focus lost while the page is still seen, and a stalled frame', () => {
  it('with the player\'s switch on the ride pauses at the next step, checkpointed for `pause`; with it off the ride goes on', async () => {
    const on = await riding(ON);
    const checkpoint = vi.spyOn(on.saves, 'checkpoint');
    on.core.focusLost();
    expect(on.core.state()!.run.pause).toBeNull();
    on.core.step();
    expect(on.core.state()!.run.pause).not.toBeNull();
    expect(checkpoint.mock.calls.map((call) => call[1])).toEqual(['pause']);

    const off = await riding(OFF);
    const none = vi.spyOn(off.saves, 'checkpoint');
    const tick = off.core.state()!.clock.tick;
    off.core.focusLost();
    off.core.step();
    expect(off.core.state()!.run.pause).toBeNull();
    expect(off.core.state()!.clock.tick).toBeGreaterThan(tick);
    expect(none.mock.calls.filter((call) => call[1] === 'pause' || call[1] === 'background')).toEqual([]);
  });

  it('a frame longer than the stall pauses by the same switch, and never as a page out of sight', async () => {
    // Longer than the stall by the stall itself: the rules ask a frame longer than it (src/sim/loop/accumulator.ts).
    const stall = frameStallPauseS() + frameStallPauseS();
    const on = await riding(ON);
    const checkpoint = vi.spyOn(on.saves, 'checkpoint');
    on.core.frame(stall);
    expect(on.core.state()!.run.pause).not.toBeNull();
    expect(checkpoint.mock.calls.map((call) => call[1])).toEqual(['pause']);

    const off = await riding(OFF);
    off.core.frame(stall);
    expect(off.core.state()!.run.pause).toBeNull();
  });
});
