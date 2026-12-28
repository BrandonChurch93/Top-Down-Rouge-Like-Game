// The road after a lord's Victory (game-plan/GAME-PLAN-exact-rules.md l.89, F6: "On the first defeat of a lord
// other than the Dawn Archon, Next plays the mount reveal, then opens the revealed land on the World Map with
// the fog lifting"; "Lord replays go straight to the World Map without awarding the mount"; "Main shows View
// victory for an unfinished presentation"; l.127, H5: the receipt's `mount_awarded_id`, "Save the result
// navigation when earned reveals or the ending remain unseen"; l.172: Mount won's Back "Returns to Victory
// with continuation pending; Continue follows F6"). The seam with the save (src/app/save/account.ts,
// `pending`): the settle adds the Victory at the end; what is seen is emptied; an entry with nothing unseen
// is taken out.
// The ride is a whole first level on a quiet field, with the lord whose victory locked laid in the state as
// the lord's module lays it (contract 3, B4: `stats.lordKilled`) and the land's other levels laid as cleared:
// no lord's level is ridden here. The mount
// and the land are read from the data, not typed. No number of the game is typed here.
import '../ui/fit/limit-loop';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { describe, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { createSaves, landCode, memoryDoor } from '../../src/app/save/index';
import type { Saves } from '../../src/app/save/index';
import { CLEAR, lordWon, settlementOf } from '../../src/app/settle';
import { firstRideStart } from '../../src/sim/index';
import { VIEW_VICTORY } from '../../src/ui/binders/main_menu';
import { CONTINUE as MOUNT_CONTINUE, WON, landOfMount, momentOf } from '../../src/ui/binders/mount_won';
import { CONTINUE, NEXT } from '../../src/ui/binders/results';
import { LANDS } from '../../src/ui/binders/world_map';
import type { MapView } from '../../src/ui/binders/world_map';
import { layoutMoments } from '../../src/ui/layouts';
import showcase from '../../config/showcase.json';
import { WINDOW_NAMES, composed, quietField, SEED, windowOf } from './helpers';

const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const BACK = 'back';
const MAIN = 'run.result.main_menu';
const settled = (saves: Saves): Promise<unknown> => saves.retry();
const live = (core: Core): string[] => [...new Set(composed(core).controls.filter((c) => c.enabled).map((c) => c.id))];

/** A page on an empty store whose first ride ends in a Clear with a lord's victory locked: his mount, and the land after the ride's. */
async function wonPage(window: string): Promise<{ saves: Saves; core: Core; mount: string; opens: string }> {
  const saves = createSaves({ door: memoryDoor(new Map()) });
  await saves.open();
  const core = createCore({ window: windowOf(window), seed: SEED, saves, modules: quietField });
  core.act('menu.title.ride');
  const state = core.state()!;
  const land = landCode(state.meta.level.land)!;
  // The mount the ride's land gives where it gives one, else the first a lord gives; the land after the ride's.
  const mount = WON.find((m) => landOfMount(m) === land) ?? WON[0]!;
  const next = LANDS[LANDS.findIndex((l) => l.code === land) + 1]!;
  state.stats.lordKilled = { card: 'a lord of a test', mount, opensLand: next.number };
  // The ride's level stands for the lord's: the land's other levels are laid as cleared, so that this Clear
  // completes the land, as a lord's fall does, and the next land is open on the map (src/ui/binders/world_map.ts, isOpen).
  const others = LANDS.find((l) => l.code === land)!.levels.map((l) => l.level).filter((l) => l !== state.meta.level.level);
  await saves.changeAccount((draft) => { draft.clears[land] = others; });
  const level = core.data.level(firstRideStart().level);
  const limit = level.lengthS * core.data.stepHz * 2;
  for (let n = 0; core.state()!.run.end === null && n < limit; n += 1) if (!core.step()) break;
  expect(core.state()!.run.end?.route).toBe(CLEAR);
  expect(core.screen().id).toBe('victory');
  await settled(saves);
  return { saves, core, mount, opens: next.code };
}

describe('the road after a lord\'s Victory', () => {
  for (const window of WINDOWS) {
    it(`${window}: the first win is settled with its mount and owed; CONTINUE shows the mount, Back returns to the Victory, CONTINUE opens the World Map with the fog lifting, and nothing is owed`, async () => {
      const { saves, core, mount, opens } = await wonPage(window);
      const state = core.state()!;
      // Settled: the receipt names the mount, the profile owns it, and the Victory is owed whole.
      const receipts = Object.values(saves.account().receipts);
      expect(receipts.map((r) => r.mount_awarded_id)).toEqual([mount]);
      expect(saves.account().unlocks.mounts).toContain(mount);
      expect(saves.account().pending).toEqual([{ run_id: receipts[0]!.run_id, mount, land: opens, ending: false }]);
      expect(lordWon(state, state.run.end!)).toEqual({ mount, land: opens });
      // The Victory of a lord's level: CONTINUE in NEXT LEVEL's place, live; NEXT LEVEL is not there.
      expect(live(core)).toContain(CONTINUE);
      expect(core.act(NEXT)).toBe('none');
      expect(core.act(CONTINUE)).toBe('screen');
      expect(core.screen().id).toBe('mount_won');
      const family = core.layout().family;
      const held = layoutMoments(family).filter((m) => m.startsWith('mount_won/')).map((m) => m.slice('mount_won/'.length));
      expect(core.screen().moment).toBe(momentOf({ mount }, held));
      expect(live(core)).toContain(MOUNT_CONTINUE);
      // Back returns to the Victory with the continuation pending.
      expect(core.act(BACK)).toBe('screen');
      expect(core.screen().id).toBe('victory');
      expect(saves.account().pending.map((e) => e.mount)).toEqual([mount]);
      // CONTINUE again, and CONTINUE of the mount: the run is left, the map opens with the fog lifting over the land won.
      expect(core.act(CONTINUE)).toBe('screen');
      expect(core.act(MOUNT_CONTINUE)).toBe('screen');
      expect(core.state()).toBeNull();
      expect(core.screen()).toEqual({ id: 'world_map', moment: 'fog_lifting' });
      expect((core.view() as MapView).lifting).toBe(LANDS.find((l) => l.code === opens)!.number);
      expect((core.view() as MapView).picked, 'Enter should take the player to the newly revealed land').toBe((core.view() as MapView).lifting);
      expect(composed(core).controls.length).toBeGreaterThan(0);
      await settled(saves);
      expect(saves.account().pending).toEqual([]);
      expect(Object.values(saves.account().receipts).map((r) => r.mount_awarded_id)).toEqual([mount]);
      // The map's parent is Main, which shows no VIEW VICTORY now.
      expect(core.act(BACK)).toBe('screen');
      expect(core.screen().id).toBe('main_menu');
      expect(live(core)).not.toContain(VIEW_VICTORY);
      console.log(`mount-road: ${window}: ${mount} awarded, ${opens} opened; mount_won/${momentOf({ mount }, held)}; the map on fog_lifting; nothing owed after`);
    }, RIDES_LOOP_MS);
  }

  it('Main keeps the Victory owed: VIEW VICTORY shows the mount, Back returns to Main with it still owed, CONTINUE opens the map with the fog lifting', async () => {
    const { saves, core, mount, opens } = await wonPage(WINDOWS[0]!);
    expect(core.act(MAIN)).toBe('screen');
    expect(core.screen().id).toBe('main_menu');
    expect(live(core)).toContain(VIEW_VICTORY);
    expect(core.act(VIEW_VICTORY)).toBe('screen');
    expect(core.screen().id).toBe('mount_won');
    expect(core.act(BACK)).toBe('screen');
    expect(core.screen().id).toBe('main_menu');
    expect(saves.account().pending.map((e) => e.mount)).toEqual([mount]);
    expect(live(core)).toContain(VIEW_VICTORY);
    expect(core.act(VIEW_VICTORY)).toBe('screen');
    expect(core.act(MOUNT_CONTINUE)).toBe('screen');
    expect(core.screen()).toEqual({ id: 'world_map', moment: 'fog_lifting' });
    expect((core.view() as MapView).lifting).toBe(LANDS.find((l) => l.code === opens)!.number);
    await settled(saves);
    expect(saves.account().pending).toEqual([]);
    expect(core.act(BACK)).toBe('screen');
    expect(core.screen().id).toBe('main_menu');
    expect(live(core)).not.toContain(VIEW_VICTORY);
  }, RIDES_LOOP_MS);

  it('a lord beaten again awards nothing and owes nothing: the settlement of a level cleared before names no mount', async () => {
    const { saves, core } = await wonPage(WINDOWS[0]!);
    const state = structuredClone(core.state()!);
    state.meta.start.clearedBefore = true;
    expect(lordWon(state, state.run.end!)).toBeNull();
    const end = settlementOf(state, state.run.end!);
    expect(end.mountAwardedId).toBeUndefined();
    const draft = structuredClone(saves.account()) as Parameters<NonNullable<typeof end.also>>[0];
    draft.pending = [];
    end.also!(draft, Object.values(saves.account().receipts)[0]!);
    expect(draft.pending).toEqual([]);
    expect(draft.unlocks.mounts).toEqual(saves.account().unlocks.mounts);
  }, RIDES_LOOP_MS);
});
