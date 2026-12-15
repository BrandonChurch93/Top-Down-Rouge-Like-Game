// THE WINDOW HIDDEN FOR TEN SECONDS WITH "PAUSE ON FOCUS LOSS" OFF (the lead's order of Dec 11, 2026, 10:37 AM MT,
// fr1s201: "say by a test under Node what a player gets when the window is hidden for ten seconds with the
// switch off, against the plan's word").
//
// THE PLAN'S WORD: game-plan/GAME-PLAN-settings.md l.56, the row of the switch: "Pauses live play when the
// browser window loses focus while still visible; backgrounding always saves and pauses (Exact Rules I6)."
// game-plan/GAME-PLAN-exact-rules.md l.195, I6: "When visibility goes to background, save and pause live play
// every time; leave any open decision frozen. When foreground returns do not auto-ride: require Resume or
// return to the still-frozen decision with a fresh press. ... For ordinary focus loss while still visible,
// `Pause on focus loss` controls whether live play pauses".
//
// WHY IT WAS ASKED: the loop asks the DATA'S start value, not the player's, whether a long frame is a stall
// (src/sim/loop/accumulator.ts l.29 and l.56), and the picture that comes when the window is seen again is one
// long frame. So this walks the whole of it on a field with foes in live play: the page hidden (core.away, as
// src/app/save/page-hidden.ts calls it), one frame of ten seconds at the return, two seconds of pictures with the
// stick held and no press, then Resume.
//
// GREEN ON MAIN 567ee9a4: the plan's own will. The page's own hiding in a real browser is
// tests/app/hidden-page-check.mjs; the call alone, with the switch on and off, is tests/app/away.test.ts.
// No number of the game is typed here: ten seconds is the lead's, the two seconds of waiting are this file's.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { stepHz } from '../../src/sim/index';
import { flagWords } from '../../src/ui/settings-rows';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { SEED, windowOf } from './helpers';

const SWITCH = 'pause_on_focus_loss';
const [ON, OFF] = flagWords();
const HIDDEN_S = 10;
const WAITED_S = 2;
const picture = (): number => 1 / stepHz();

/**
 * The state without the two things that go on under a Pause and that no player sees: the gate's own count of
 * steps (`run.gateTick`) and the stick as it is held (`rider.steer`, held here on purpose).
 */
function field(core: Core): string {
  const state = JSON.parse(JSON.stringify(core.state())) as { run: { gateTick?: number }; rider: { steer?: unknown } };
  delete state.run.gateTick;
  delete state.rider.steer;
  return JSON.stringify(state);
}

describe('the window hidden for ten seconds', () => {
  for (const word of [OFF, ON]) {
    it(`with Pause on focus loss ${word}: the ride is saved and paused, nothing of the field moves while it is away or after, and only Resume rides on`, async () => {
      const map = new Map<string, string>();
      const saves = createSaves({ door: memoryDoor(map) });
      await saves.open();
      const core = createCore({ window: windowOf('wide'), seed: SEED, saves });
      core.store.setSetting(SWITCH, word!);
      expect(core.store.setting(SWITCH), 'the word of the switch as the store reads it back').toBe(word); // row O4169: the premise of the title
      expect(core.act('menu.title.ride')).toBe('screen');
      while (core.screen().id !== 'hud') core.step();
      // Live play with a foe on the field and nothing standing over it.
      for (let i = 0; i < stepHz() * WAITED_S || core.state()!.enemies.length === 0; i++) { core.steer(1, 0); core.frame(picture()); }
      expect(core.state()!.run.overlay, 'a hand or a chest stands over the ride').toBeNull();
      expect(core.state()!.run.pause).toBeNull();
      expect(core.state()!.enemies.length).toBeGreaterThan(0);
      const tick = core.state()!.clock.tick;

      // HIDDEN: paused and saved in the call, whatever the switch says.
      const gone = core.away();
      expect(core.state()!.run.pause, 'the Pause at the hiding').not.toBeNull();
      expect(core.screen().id).toBe('pause');
      expect(gone).not.toBeNull();
      expect(gone!.why).toBe('background');
      await saves.leave(gone!.state, gone!.why);
      const kept = await createSaves({ door: memoryDoor(new Map(map)) }).open();
      expect(kept.run.kind).toBe('ready');
      if (kept.run.kind === 'ready') expect({ why: kept.run.why, tick: kept.run.state.clock.tick }).toEqual({ why: 'background', tick });
      const away = field(core);

      // SEEN AGAIN: the first picture is ten seconds long.
      core.frame(HIDDEN_S);
      expect(core.state()!.run.pause, 'the Pause after the frame of ten seconds').not.toBeNull();
      expect(core.screen().id).toBe('pause');
      expect(core.state()!.clock.tick).toBe(tick);
      expect(field(core), 'the field after the frame of ten seconds').toBe(away);
      expect(core.ui().selfPause ?? null, 'a Pause that names a stalled frame').toBeNull();

      // NO AUTO-RIDE: two seconds of pictures with the stick held and no press.
      for (let i = 0; i < stepHz() * WAITED_S; i++) { core.steer(1, 0); core.frame(picture()); }
      expect(core.state()!.run.pause, 'the Pause two seconds on, with no press').not.toBeNull();
      expect(core.state()!.clock.tick).toBe(tick);
      expect(field(core), 'the field two seconds on, with no press').toBe(away);

      // RESUME: the ride goes on.
      expect(core.act('run.pause.resume')).not.toBe('none');
      for (let i = 0; i < stepHz() * WAITED_S; i++) { core.steer(1, 0); core.frame(picture()); }
      expect(core.state()!.run.pause).toBeNull();
      expect(core.state()!.clock.tick).toBeGreaterThan(tick);
    }, RIDES_LOOP_MS);
  }
});
