// ROW O3005: ON MAIN WITH A RIDE SAVED, THE LOCKED STABLE AND CODEX SAY NOTHING OF WHAT OPENS THEM. A RED.
//
// The plan: game-plan/GAME-PLAN-exact-rules.md l.145 (I3): "Show Codex locked with the first boss kill
// condition and Stable locked with the first mutation condition until earned. ... Locked map stops, mounts,
// shop entries and the like show what opens them on focus or tap; they do not lead to a blank page." The Back
// table of l.147-191 (I4) has the row "Locked tooltip: Closes tooltip".
//
// What stands (READ, src/ui/binders/main_menu.ts, `momentOf`): "NOT SHOWN, for no file of Main is composed
// with them: a lock tip or VIEW VICTORY beside the Resume card". So with a ride saved, the first minutes of
// a new save, the press on a locked door is taken, Main stands, and no line says what opens the door; the
// first Back then closes a tip nobody saw. With no ride saved the same press shows the line (held green by
// tests/app/roads-read-and-passed.test.ts, guards 3 and 9, where that file is laid).
//
// By the app's own doors, in each window of the showcase: a new profile rides, saves and leaves from Pause,
// and presses each earned door of Main. No number of the game is typed; the lines are the text's own keys.
// NOT HELD HERE: VIEW VICTORY beside the Resume card (not measured); how the tip is drawn or where it lies.
import '../ui/fit/limit-loop';
import { describe, expect, it, vi } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Saves } from '../../src/app/save/index';
import { EARNED, RESUME_CARD, doorKey, lockKey } from '../../src/ui/binders/main_menu';
import { words } from '../../src/ui/words';
import { WINDOWS } from '../ui/binders/screens3_helpers';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { composed, quietField, SEED, windowOf } from './helpers';

vi.setConfig({ testTimeout: RIDES_LOOP_MS });

const RIDE = 'menu.title.ride';
const LEAVE = 'run.pause.leave';
const SAVE_AND_LEAVE = 'run.pause.leave_save_btn';
const BACK = 'back';
const MAIN = 'main_menu';
const TITLE = 'title';
/** Main's moment with a ride saved: its Resume card stands (src/ui/binders/main_menu.ts, MainMoment). */
const SAVED = 'saved';

interface Page { saves: Saves; core: Core }
/** A page of a new profile on a store of its own. */
async function page(window: string): Promise<Page> {
  const saves = createSaves({ door: memoryDoor(new Map<string, string>()) });
  await saves.open();
  return { saves, core: createCore({ window: windowOf(window), seed: SEED, saves, modules: quietField }) };
}
const settled = (saves: Saves): Promise<unknown> => saves.retry();
const live = (core: Core): string[] => composed(core).controls.filter((c) => c.enabled).map((c) => c.id);
/** The lines the screen shows, a space that does not break read as a space. */
const plain = (line: string): string => line.replace(/\u00a0/g, ' ');
const lines = (core: Core): string[] => composed(core).items.flatMap((item) => (item.kind === 'text' ? [plain(item.text)] : []));
const press = (core: Core, id: string): void => {
  expect(live(core), `${core.screen().id}/${core.screen().moment}: "${id}" is live`).toContain(id);
  expect(core.act(id), id).not.toBe('none');
};
/** A new profile's first ride saved and left from Pause: Main stands with its Resume card. */
async function toMainWithRide({ core, saves }: Page): Promise<void> {
  press(core, RIDE); core.step();
  if (core.state()!.run.pause === null) { expect(core.act('pause')).toBe('input'); core.step(); }
  expect(core.screen().id).toBe('pause');
  await settled(saves);
  press(core, LEAVE); core.step();
  press(core, SAVE_AND_LEAVE);
  await settled(saves); core.step();
  expect(core.screen()).toEqual({ id: MAIN, moment: SAVED });
  expect(saves.hasRun(), 'the control: a ride is saved').toBe(true);
  expect(live(core), 'the control: the Resume card stands').toContain(RESUME_CARD);
}

describe.each(WINDOWS)('%s: on Main with a ride saved a locked door says what opens it (O3005; exact-rules l.145, I3)', (window) => {
  it('the control: Main has earned doors, and each has a lock line of the text', () => {
    expect(EARNED.length).toBeGreaterThan(0);
    for (const door of EARNED) expect(plain(words(lockKey(door))).length, door).toBeGreaterThan(0);
  });

  for (const door of EARNED) {
    it(`RED: ${door}, locked, pressed beside the Resume card shows its lock line, and the ride stays saved`, async () => {
      const at = await page(window);
      const { core, saves } = at;
      await toMainWithRide(at);
      const line = plain(words(lockKey(door)));
      expect(lines(core), 'the control: the lock line is not shown before the press').not.toContain(line);
      press(core, doorKey(door));
      expect(core.screen().id, `${door} opens no screen`).toBe(MAIN);
      expect(lines(core), `I3: "show what opens them on focus or tap": ${door} says what opens it`).toContain(line);
      // Beside it the ride is still there to take up.
      expect(saves.hasRun(), 'the ride is still saved').toBe(true);
      expect(live(core), 'the Resume card still stands').toContain(RESUME_CARD);
    });

    it(`RED: ${door}: Back closes the tip that was shown, and the next Back leaves Main for the Title (I4, "Locked tooltip: Closes tooltip")`, async () => {
      const at = await page(window);
      const { core, saves } = at;
      await toMainWithRide(at);
      const line = plain(words(lockKey(door)));
      press(core, doorKey(door));
      expect(lines(core), 'the tip stands before Back').toContain(line);
      expect(core.act(BACK), 'Back with the tip open').not.toBe('none');
      expect(core.screen(), 'Main stands with its card').toEqual({ id: MAIN, moment: SAVED });
      expect(lines(core), 'the tip is closed').not.toContain(line);
      expect(core.act(BACK), 'Back on Main').not.toBe('none');
      expect(core.screen().id).toBe(TITLE);
      expect(saves.hasRun(), 'the ride is still saved').toBe(true);
    });
  }

  it('a guard, green today: a press on a locked door beside the Resume card opens no screen and leaves the ride saved', async () => {
    const at = await page(window);
    const { core, saves } = at;
    await toMainWithRide(at);
    for (const door of EARNED) {
      press(core, doorKey(door));
      expect(core.screen().id, `${door} opens no screen`).toBe(MAIN);
      expect(core.act(BACK), 'Back closes what the press opened').not.toBe('none');
      expect(core.screen().id).toBe(MAIN);
    }
    expect(saves.hasRun()).toBe(true);
    expect(live(core)).toContain(RESUME_CARD);
  });
});
