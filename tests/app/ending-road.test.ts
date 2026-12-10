// THE ROAD TO THE CAMPAIGN'S ENDING (the keeper's row O2600, the weapons' helper's reading: "no road of the core
// opens the campaign's ending: src/app/settle.ts lays `ending: false` on every Victory owed, so `app.screen
// ending` (S032) is never sent"; the screens and app builder's brief of Dec 10, 2026, 5:29 AM MT: "the last
// level of the last land won, and what the core lays after its Victory; the plan's line for when the ending
// comes, quoted with file and line").
//
// THE PLAN, WHEN THE ENDING COMES:
//  - game-plan/GAME-PLAN-exact-rules.md l.89 (F6): "On the first Dawn Archon clear, Next plays the Gryphon
//    reveal, the ending and credits, then opens the fully open World Map. The Gryphon is already owned and
//    selectable for replays. Lord replays go straight to the World Map without awarding the mount or
//    auto-playing the ending again. ... Main and Upgrades do not throw away an unseen earned reveal or ending.
//    Main shows View victory for an unfinished presentation";
//  - game-plan/GAME-PLAN-exact-rules.md l.127 (H5): "Save the result navigation when earned reveals or the
//    ending remain unseen";
//  - game-plan/SCREENS-menus.md l.40: "Campaign ending | All four shapes | After Gryphon reveal and before
//    credits. Back returns to Victory; the ending stays pending and the grant is kept.";
//  - game-plan/SCREENS-menus.md l.589: "Campaign ending | Final result route through Gryphon reveal;
//    first-viewing Back returns to Victory with the ending still pending. ... | Continue opens Credits.";
//  - game-plan/SCREENS-menus.md l.590: "The first viewing's `WORLD MAP` button opens the fully open World Map";
//  - game-plan/sound/music.tsv l.18 (S032): "The ending view stands after the last lord".
//
// THE RIDE: the last level of the last land of the data (src/ui/binders/world_map.ts `LANDS`), begun through
// the core (`rideAt`) on an account that has cleared every other level, and ridden whole on a quiet field to
// its Clear. No lord is fought here: the lord's victory is laid in the state as the lords' seam lays it
// (src/sim/boss/lords/seam.ts: `state.stats.lordKilled`), with the mount and the land the data's own section of
// that lord names (src/sim/boss/lords/numbers.ts `lordSection`). tests/app/mount-road.test.ts holds the same
// road for a lord who opens a land, on the first level.
//
// The screens, their moments and their buttons are the binders' own names (src/ui/binders/campaign_ending.ts,
// credits.ts, mount_won.ts, results.ts, main_menu.ts); no number and no word of the game is typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { BACK, createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Saves } from '../../src/app/save/index';
import { CLEAR, lordWon, settlementOf } from '../../src/app/settle';
import { SCREEN_KEYS, lineName } from '../../src/app/sound-signals';
import { lordSection } from '../../src/sim/boss/lords/numbers';
import { levelId } from '../../src/sim/contract/data';
import type { Moves } from '../../src/sound/count';
import { SoundSession } from '../../src/sound/session';
import type { Signal } from '../../src/sound/triggers';
import { CONTINUE as ENDING_CONTINUE, CREDITS, MOMENT as ENDING_MOMENT, screens as ENDING_SCREENS } from '../../src/ui/binders/campaign_ending';
import { TO_MAP, WORLD_MAP, creditsMoment } from '../../src/ui/binders/credits';
import { VIEW_VICTORY } from '../../src/ui/binders/main_menu';
import { CONTINUE as MOUNT_CONTINUE } from '../../src/ui/binders/mount_won';
import { CONTINUE } from '../../src/ui/binders/results';
import { LANDS } from '../../src/ui/binders/world_map';
import type { MapView } from '../../src/ui/binders/world_map';
import { layoutMoments } from '../../src/ui/layouts';
import showcase from '../../config/showcase.json';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { WINDOW_NAMES, composed, quietField, SEED, windowOf } from './helpers';

/** The named windows of config/showcase.json (its `windows` also holds a note; tests/app/mount-road.test.ts reads them so). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
/** The screens of the road, by their folders (src/ui/layouts/): the ending's is its binder's own. */
const ENDING = ENDING_SCREENS[0];
const VICTORY = 'victory';
const MOUNT_WON = 'mount_won';
const MAIN_MENU = 'main_menu';
/** Victory's way to Main (tests/app/mount-road.test.ts presses the same). */
const MAIN = 'run.result.main_menu';
/** The trigger of a screen that stands, as the core sends it to the sound (src/app/sound-signals.ts, `sig('app.screen', next)`). */
const SCREEN_STANDS = 'app.screen';
/** The first viewing of the Credits, on the finale's road (src/ui/binders/campaign_ending.ts `press`). */
const FIRST_VIEWING = creditsMoment({ finale: true, paused: false, endingSeen: false });

const settled = (saves: Saves): Promise<unknown> => saves.retry();
const live = (core: Core): string[] => [...new Set(composed(core).controls.filter((c) => c.enabled).map((c) => c.id))];
const at = (core: Core): string => `${core.screen().id}/${core.screen().moment}`;

/** A count of the sound that keeps what it was sent (tests/app/sound-lines.test.ts `Kept`). */
class Kept extends SoundSession {
  readonly sent: Signal[] = [];
  override signal(signal: Signal): Moves {
    this.sent.push(signal);
    return super.signal(signal);
  }
}

interface Won { saves: Saves; core: Core; heard: Kept; mount: string; level: string }

/**
 * A page on an empty store but for every other level of the campaign laid as cleared, whose ride of the last
 * level of the last land ends in a Clear with that land's lord fallen for the first time.
 */
async function lastWon(window: string): Promise<Won> {
  const saves = createSaves({ door: memoryDoor(new Map()) });
  await saves.open();
  const heard = new Kept();
  const core = createCore({ window: windowOf(window), seed: SEED, saves, modules: quietField, sounds: heard });
  const last = LANDS[LANDS.length - 1]!;
  const lastLevel = last.levels[last.levels.length - 1]!.level;
  await saves.changeAccount((draft) => { for (const land of LANDS) draft.clears[land.code] = land.levels.map((l) => l.level).filter((l) => land !== last || l !== lastLevel); });
  const level = levelId({ land: last.number, level: lastLevel });
  core.rideAt(level, true);
  const state = core.state()!;
  expect(state.meta.level).toEqual({ land: last.number, level: lastLevel });
  expect(state.meta.start.clearedBefore, 'the first ride of the level').toBe(false);
  // The lord of the last land, as the data names him: he gives a mount and opens no land (he is the last).
  const lord = lordSection(core.data, last.number);
  expect(lord.mount, `${lord.name} gives a mount`).not.toBeNull();
  expect(lord.opensLand, `${lord.name} opens no land`).toBeNull();
  state.stats.lordKilled = { card: lord.name, mount: lord.mount, opensLand: lord.opensLand };
  const limit = core.data.level(level).lengthS * core.data.stepHz * 2;
  for (let n = 0; core.state()!.run.end === null && n < limit; n += 1) if (!core.step()) break;
  expect(core.state()!.run.end?.route).toBe(CLEAR);
  expect(core.screen().id).toBe(VICTORY);
  await settled(saves);
  return { saves, core, heard, mount: lord.mount!, level };
}

/** The Victory's CONTINUE and the mount's reveal seen through: what stands after the mount's CONTINUE. */
async function pastTheMount({ saves, core }: Won): Promise<void> {
  expect(live(core)).toContain(CONTINUE);
  expect(core.act(CONTINUE)).toBe('screen');
  expect(core.screen().id, 'the reveal of the mount comes first').toBe(MOUNT_WON);
  expect(core.act(MOUNT_CONTINUE)).toBe('screen');
  await settled(saves);
}

describe('the road after the last lord\'s first Victory: the mount, the ending, the credits, the fully open World Map', () => {
  it('the layouts hold the ending and the first viewing of the Credits for every window, and the sound names a key for the ending: the screens stand ready', () => {
    for (const window of WINDOWS) {
      const family = createCore({ window: windowOf(window), seed: SEED }).layout().family;
      expect(layoutMoments(family), `${window} (${family})`).toEqual(expect.arrayContaining([`${ENDING}/${ENDING_MOMENT}`, `${CREDITS}/${FIRST_VIEWING}`]));
    }
    expect(SCREEN_KEYS[ENDING]).toBeDefined();
  }, RIDES_LOOP_MS);

  it('the settle: the last lord\'s first Clear is settled with his mount, and the Victory is owed with its ending', async () => {
    const { saves, core, mount, level } = await lastWon(WINDOWS[0]!);
    const state = core.state()!;
    const receipts = Object.values(saves.account().receipts);
    expect(receipts.map((r) => [r.level, r.mount_awarded_id])).toEqual([[level, mount]]);
    expect(saves.account().unlocks.mounts).toContain(mount);
    expect(lordWon(state, state.run.end!)).toEqual({ mount, land: '' });
    console.log(`ending-road: the settle of ${level}: pending ${JSON.stringify(saves.account().pending)}`);
    // H5, l.127: "Save the result navigation when earned reveals or the ending remain unseen".
    expect(saves.account().pending).toEqual([{ run_id: receipts[0]!.run_id, mount, land: '', ending: true }]);
  }, RIDES_LOOP_MS);

  for (const window of WINDOWS) {
    it(`${window}: CONTINUE shows the mount, its CONTINUE the ending, its CONTINUE the Credits' first viewing, WORLD MAP the World Map; the sound is told the ending stands; nothing is owed after`, async () => {
      const won = await lastWon(window);
      const { saves, core, heard } = won;
      const from = heard.sent.length;
      // The road, pressed as far as it leads: each screen by the one button its binder names for the way on.
      const ways: Readonly<Record<string, string>> = { [VICTORY]: CONTINUE, [MOUNT_WON]: MOUNT_CONTINUE, [ENDING]: ENDING_CONTINUE, [CREDITS]: TO_MAP };
      const laid: string[] = [core.screen().id];
      const owed: Record<string, boolean[]> = {};
      const moments: Record<string, string | null | undefined> = {};
      for (let way = ways[core.screen().id]; way !== undefined && laid.length <= Object.keys(ways).length; way = ways[core.screen().id]) {
        if (core.act(way) !== 'screen') break;
        await settled(saves);
        laid.push(core.screen().id);
        moments[core.screen().id] = core.screen().moment;
        owed[core.screen().id] = saves.account().pending.map((e) => e.ending);
      }
      const told = heard.sent.slice(from).filter((s) => s.trigger === SCREEN_STANDS).map(lineName);
      console.log(`ending-road: ${window}: laid ${laid.join(' > ')} (the last ${at(core)}); the ending owed at each ${JSON.stringify(owed)}; the sound told ${told.join(', ')}`);
      // F6, l.89: "Next plays the Gryphon reveal, the ending and credits, then opens the fully open World Map".
      expect(laid).toEqual([VICTORY, MOUNT_WON, ENDING, CREDITS, WORLD_MAP]);
      expect(moments[ENDING]).toBe(ENDING_MOMENT);
      expect(moments[CREDITS]).toBe(FIRST_VIEWING);
      // S032: the sound is told the ending stands.
      expect(told).toContain(lineName({ trigger: SCREEN_STANDS, key: SCREEN_KEYS[ENDING]! }));
      // The ending stays owed while it stands unseen, and nothing is owed once the map is open.
      expect(owed[ENDING]).toEqual([true]);
      expect(saves.account().pending).toEqual([]);
      // The map is the fully open one: every level of every land cleared, no fog to lift.
      expect(core.state()).toBeNull();
      const view = core.view() as MapView;
      expect(view.lifting).toBeNull();
      expect(view.cleared).toEqual(Object.fromEntries(LANDS.map((land) => [land.number, land.levels.length])));
    }, RIDES_LOOP_MS);
  }

  it('Back on the ending returns to the Victory with the ending still owed, and Main keeps it: VIEW VICTORY shows', async () => {
    const won = await lastWon(WINDOWS[0]!);
    const { saves, core } = won;
    await pastTheMount(won);
    console.log(`ending-road: after the mount's CONTINUE: ${at(core)}; pending ${JSON.stringify(saves.account().pending)}`);
    expect(core.screen()).toEqual({ id: ENDING, moment: ENDING_MOMENT });
    // SCREENS-menus.md l.40: "Back returns to Victory; the ending stays pending and the grant is kept".
    expect(core.act(BACK)).toBe('screen');
    expect(core.screen().id).toBe(VICTORY);
    await settled(saves);
    expect(saves.account().pending.map((e) => e.ending)).toEqual([true]);
    expect(saves.account().unlocks.mounts).toContain(won.mount);
    // F6: "Main and Upgrades do not throw away an unseen earned reveal or ending. Main shows View victory".
    expect(core.act(MAIN)).toBe('screen');
    expect(core.screen().id).toBe(MAIN_MENU);
    expect(live(core)).toContain(VIEW_VICTORY);
    expect(saves.account().pending.map((e) => e.ending)).toEqual([true]);
  }, RIDES_LOOP_MS);

  it('the last lord beaten again owes no ending: the settlement of a level cleared before adds nothing owed', async () => {
    const { saves, core } = await lastWon(WINDOWS[0]!);
    const state = structuredClone(core.state()!);
    state.meta.start.clearedBefore = true;
    // F6: "Lord replays go straight to the World Map without awarding the mount or auto-playing the ending again".
    expect(lordWon(state, state.run.end!)).toBeNull();
    const end = settlementOf(state, state.run.end!);
    expect(end.mountAwardedId).toBeUndefined();
    const draft = structuredClone(saves.account()) as Parameters<NonNullable<typeof end.also>>[0];
    draft.pending = [];
    end.also!(draft, Object.values(saves.account().receipts)[0]!);
    expect(draft.pending).toEqual([]);
  }, RIDES_LOOP_MS);
});
