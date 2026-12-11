// O2946, THE SECONDS' HALF: THE TIP `Save code copied.` IS PUT AWAY BY THE PLAN'S SECONDS WITH NO PRESS
// (game-plan/rulings/LR508.md l.21, point (2)(g); LR508 is the row l.667 of game-plan/LEAD-RULINGS.md and its
// own head says the file governs: "`Save code copied.` (`menu.save.export_done`) keeps no room of its own: it
// shows in the `tooltip` part over Export after the code is copied, and a tap or 3 seconds put it away (P2C-82
// (a), which ends `settings 6` (a))."). Whose the putting away is, research/round7/compose/screens/settings.py
// l.733: "a tap or three seconds put it away: the game's, not a layout's". The find is the second screens'
// helper's; the taps' half of the same line is tests/app/export-tip-put-away.test.ts (not on main at this
// file's making).
//
// WHAT MAIN DOES (caf5e0f3, src/app/core.ts `exported`): a copy the page made shows the Save group's moment
// with the line, and nothing counts a second on a menu: `Core.frame` answers 0 at once where no ride stands,
// and the page's loop hands its pictures to the core in a ride alone (src/app/game.ts, `onePicture`). So the
// line stands for as long as the player looks at the Save group.
//
// HOW THE SECONDS ARE TOLD HERE: by `Core.frame(frameS)`, the one call of the core that carries the seconds of
// the page's pictures. THAT IS THIS FILE'S READING, not a line of the plan: a cure that hears the page's clock
// by another call changes the one helper `pictures` below, and nothing else of the file.
//
// WHAT IS ASKED, in the four windows, on the screen as the app composes it:
//  - the control: after an Export whose copy the page made the line is on the screen;
//  - the guard: one picture short of the plan's seconds it is still there;
//  - RED AT ITS MAKING: one picture past the plan's seconds, with no press, the Settings stand on the Save
//    group, bare, Export live, and the line is NOT on the screen; copied again, it is said again and put away
//    again.
// NOT ASKED, held by no test: whether a second press of Export while the line stands begins the seconds anew;
// what a picture longer than the plan's seconds does; the seconds over a paused ride (the tip is not shown
// there on main: my head 64f0c237); the built page.
// The seconds are read from the plan's own line and a picture's length from the rules' step: no number of the
// game is typed here.
import '../ui/fit/limit-loop';
import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { createCore, SETTINGS_TAB } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { stepHz } from '../../src/sim/index';
import { EARNED } from '../../src/ui/binders/main_menu';
import { widths } from '../../src/ui/own-words';
import { words } from '../../src/ui/words';
import { WINDOWS } from '../ui/binders/screens3_helpers';
import { READS_FILES_MS, RIDES_LOOP_MS } from '../ui/fit/patience';
import { composed, SEED, toDefeat, windowOf } from './helpers';

const EXPORT = 'menu.settings.export';
const EXPORT_DONE = 'menu.save.export_done';
const SETTINGS = 'settings';
const SETTINGS_GEAR = 'settings';

/** The plan's line and the seconds it names (game-plan/rulings/LR508.md, point (2)(g)). */
const PLAN = 'game-plan/rulings/LR508.md';
const LINE = /a tap or (\S+) seconds put it away/;
const planSeconds = (): number => Number(LINE.exec(readFileSync(PLAN, 'utf8'))?.[1]);
/** One picture of the page, in seconds: a step of the rules. */
const pictureS = (): number => 1 / stepHz();
/** The pictures that make the plan's seconds whole. */
const whole = (): number => Math.ceil(planSeconds() * stepHz());
/** One picture short of them, and one picture past them: a sum of pictures is not asked to the last bit. */
const short = (): number => whole() - 1;
const past = (): number => whole() + 1;

/** THE ONE PLACE THAT SAYS HOW THE APP HEARS THE PAGE'S SECONDS: so many pictures pass, each told by `Core.frame`. */
const pictures = (core: Core, count: number): void => { for (let i = 0; i < count; i++) core.frame(pictureS()); };

const live = (core: Core): string[] => composed(core).controls.filter((c) => c.enabled).map((c) => c.id);
const said = (core: Core): boolean => composed(core).items.some((item) => item.kind === 'text' && item.text === words(EXPORT_DONE));

/** A store that holds a profile that has ridden once and ended its ride, with Main's earned doors (as tests/app/no-dead-control.test.ts makes one). */
async function profile(): Promise<Map<string, string>> {
  const map = new Map<string, string>();
  const saves = createSaves({ door: memoryDoor(map) });
  await saves.open();
  const core = createCore({ window: windowOf(WINDOWS[0]!), seed: SEED, saves });
  core.act('menu.title.ride');
  while (core.screen().id !== 'hud') core.step();
  core.step();
  toDefeat(core);
  expect(core.state()!.run.end).not.toBeNull();
  await saves.changeAccount((draft) => { Object.assign(draft, { doors: [...EARNED] }); });
  await saves.retry();
  return map;
}

/** The page answers an Export that the copy was made. */
function copy(core: Core): void {
  core.onExport = () => core.exported(true);
  expect(core.act(EXPORT), 'the press of Export').toBe('screen');
}

/** A page that saves, on a copy of the store, in a window: the Settings' Save group after an Export whose copy the page made, and the group's bare moment. */
async function exported(kept: Map<string, string>, window: string): Promise<{ core: Core; bare: string | null }> {
  const saves = createSaves({ door: memoryDoor(new Map(kept)) });
  await saves.open();
  await saves.retry();
  const core = createCore({ window: windowOf(window), seed: SEED, saves });
  core.act('menu.title.main_menu');
  expect(core.act(SETTINGS_GEAR), 'the gear opens the Settings').toBe('screen');
  for (const tab of live(core).filter((id) => SETTINGS_TAB.test(id))) { if (live(core).includes(EXPORT)) break; core.act(tab); }
  expect(live(core), 'the group that holds Export, live').toContain(EXPORT);
  const bare = core.screen().moment;
  copy(core);
  expect(core.screen().id).toBe(SETTINGS);
  expect(core.screen().moment, 'a copy made shows another moment of the group').not.toBe(bare);
  return { core, bare };
}

describe('the plan names the seconds that put `Save code copied.` away (LR508 (2)(g))', () => {
  it('the line of game-plan/rulings/LR508.md gives a number of seconds, and a picture of the page is shorter', () => {
    expect(LINE.test(readFileSync(PLAN, 'utf8')), 'the plan\'s line is where it was').toBe(true);
    expect(Number.isFinite(planSeconds())).toBe(true);
    expect(planSeconds()).toBeGreaterThan(0);
    expect(pictureS()).toBeLessThan(planSeconds());
    expect(short()).toBeGreaterThan(0);
  });
});

describe('the tip `Save code copied.` is put away by the plan\'s seconds (O2946, LR508 (2)(g))', () => {
  let kept: Map<string, string>;
  beforeAll(async () => {
    await widths();
    kept = await profile();
  }, RIDES_LOOP_MS + READS_FILES_MS);

  for (const window of WINDOWS) {
    it(`${window}: the control: the line is on the screen after the copy`, async () => {
      const { core } = await exported(kept, window);
      expect(said(core), 'the line "Save code copied." is on the screen').toBe(true);
    }, RIDES_LOOP_MS);

    it(`${window}: the guard: one picture short of the plan's seconds, the line is still on the screen`, async () => {
      const { core } = await exported(kept, window);
      pictures(core, short());
      expect(core.screen().id).toBe(SETTINGS);
      expect(said(core), 'the plan\'s seconds are not yet whole').toBe(true);
    }, RIDES_LOOP_MS);

    it(`${window}: one picture past the plan's seconds, with no press, the line is put away and the Save group stands bare`, async () => {
      const { core, bare } = await exported(kept, window);
      pictures(core, past());
      expect(core.screen().id, 'the Settings still stand').toBe(SETTINGS);
      expect(live(core), 'on the Save group, Export live').toContain(EXPORT);
      expect(said(core), '"Save code copied." after the plan\'s seconds').toBe(false);
      expect(core.screen().moment, 'the Save group, bare').toBe(bare);
    }, RIDES_LOOP_MS);

    it(`${window}: copied again after it was put away, the line is said again and the plan's seconds put it away again`, async () => {
      const { core, bare } = await exported(kept, window);
      pictures(core, past());
      copy(core);
      expect(said(core), 'copied again').toBe(true);
      pictures(core, past());
      expect(said(core), '"Save code copied." after the plan\'s seconds, the second time').toBe(false);
      expect(core.screen().moment, 'the Save group, bare').toBe(bare);
    }, RIDES_LOOP_MS);
  }
});
