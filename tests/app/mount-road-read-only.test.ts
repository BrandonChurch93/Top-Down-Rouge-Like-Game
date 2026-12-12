// OWED O833, THE LORD'S ROAD ON A PAGE THAT READS ONLY (the keeper's row, work/OWED.md: "The road on a read-only
// page (a second tab) is not measured; the code writes nothing there"; the screens app builder's yes of Dec 11,
// 2026, 6:26 AM MT: a test alone, no file of src).
//
// THE RULES ASKED HERE, each in the plan's own words:
// - game-plan/GAME-PLAN-exact-rules.md l.129, H6: "One browser tab can write and run against the profile. Other
//   tabs ... can view the last saved menu and settings read-only; starting, resuming, buying, importing,
//   exporting new progress or deleting is disabled there"; "Losing the claim pauses the run and prevents any
//   later change to its shared profile, including a second settlement".
// - the same file l.89, F6: "Main shows View victory for an unfinished presentation"; l.127, H5: "Save the result
//   navigation when earned reveals or the ending remain unseen".
// So: a Victory owed (its mount and its land unseen) stays owed WHOLE in the store whatever a page that reads
// only shows of it, and the page that writes is shown it afterwards as if the other had never looked.
//
// TWO PAGES THAT READ ONLY, both on one store with the page that won:
// (1) A SECOND TAB opened beside the page that holds the Victory: its Main is the read-only one, whose VIEW
//     VICTORY takes no press (src/ui/binders/main_menu.ts, SHUT_READ_ONLY, a PICK of the build named there).
// (2) THE OLD TAB, standing on its lord's Victory when the other takes over: the road it still walks (the
//     Victory's CONTINUE, the mount's Back and CONTINUE) is walked here press by press, and after every press
//     the store is read again. What each press ANSWERS on that page is printed and not judged: the plan names no
//     answer for it, and the answer is the screens app builder's to rule. What IS judged: nothing is written, no
//     second settlement is made, no ride is begun from it, and the writer is still owed the Victory whole.
//
// HOW "NOTHING IS WRITTEN" IS READ: the STORE ITSELF, every key behind the door with its text, is read after
// every press and held equal to what lay there before the first; and what each page holds of the Victory owed
// (`pending`, the receipts, the mounts, the clears) beside it. A page opened afresh at the end reads the same.
// THE RED CONTROL: the same road walked afterwards by the page that WRITES moves both readings.
// NOT MEASURED HERE: a real browser's tabs and its storage (the stand-ins of tests/app/stand-ins.ts are asked);
// one window alone (the first of the showcase's), for the store knows no window.
//
// The ride is tests/app/mount-road.test.ts's own: a whole first level on a quiet field, the lord whose victory
// locked laid in the state as the lord's module lays it (`stats.lordKilled`) and the land's other levels laid as
// cleared; no lord's level is ridden here (that half of O833 stays open). The mount and the land are read from
// the data. No number of the game is typed here; the one time limit is the folder's named one.
import '../ui/fit/limit-loop';
import { describe, expect, it, vi } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { createSaves, landCode, memoryDoor } from '../../src/app/save/index';
import type { Saves } from '../../src/app/save/index';
import { CLEAR } from '../../src/app/settle';
import { firstRideStart } from '../../src/sim/index';
import { READ_ONLY, SHUT_READ_ONLY, VIEW_VICTORY } from '../../src/ui/binders/main_menu';
import { CONTINUE as MOUNT_CONTINUE, WON, landOfMount } from '../../src/ui/binders/mount_won';
import { CONTINUE } from '../../src/ui/binders/results';
import { OFFERS } from '../../src/ui/binders/save_notices';
import { LANDS } from '../../src/ui/binders/world_map';
import type { MapView } from '../../src/ui/binders/world_map';
import showcase from '../../config/showcase.json';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { WINDOW_NAMES, composed, quietField, SEED, windowOf } from './helpers';
import { browser } from './stand-ins';

const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const BACK = 'back';
const RETRY = 'run.result.retry';
const TO_MAIN = 'menu.title.main_menu';
const settled = (saves: Saves): Promise<unknown> => saves.retry();
const drawn = (core: Core): string[] => [...new Set(composed(core).controls.map((c) => c.id))];
const live = (core: Core): string[] => [...new Set(composed(core).controls.filter((c) => c.enabled).map((c) => c.id))];

type Page = { saves: Saves; core: Core };
type Won = { a: Page; open: () => Promise<Page>; mount: string; opens: string; /** The store itself, as it lies behind the door: every key with its text. */ stored: () => [string, string][] };

/**
 * Two pages' worth of one store: the first rides a whole first level to a Clear with a lord's victory locked
 * (as tests/app/mount-road.test.ts lays it) and stands on its Victory, settled; `open` opens another page on
 * the same store and the same browser, which then reads only.
 */
async function won(window: string): Promise<Won> {
  const map = new Map<string, string>();
  const web = browser();
  const open = async (): Promise<Page> => {
    const saves = createSaves({ door: memoryDoor(map), tabs: web.tab() });
    await saves.open();
    return { saves, core: createCore({ window: windowOf(window), seed: SEED, saves, modules: quietField }) };
  };
  const a = await open();
  expect(a.saves.status()).toBe('saved');
  a.core.act('menu.title.ride');
  const state = a.core.state()!;
  const land = landCode(state.meta.level.land)!;
  const mount = WON.find((m) => landOfMount(m) === land) ?? WON[0]!;
  const next = LANDS[LANDS.findIndex((l) => l.code === land) + 1]!;
  state.stats.lordKilled = { card: 'a lord of a test', mount, opensLand: next.number };
  const others = LANDS.find((l) => l.code === land)!.levels.map((l) => l.level).filter((l) => l !== state.meta.level.level);
  await a.saves.changeAccount((draft) => { draft.clears[land] = others; });
  const level = a.core.data.level(firstRideStart().level);
  const limit = level.lengthS * a.core.data.stepHz * 2;
  for (let n = 0; a.core.state()!.run.end === null && n < limit; n += 1) if (!a.core.step()) break;
  expect(a.core.state()!.run.end?.route).toBe(CLEAR);
  expect(a.core.screen().id).toBe('victory');
  await settled(a.saves);
  return { a, open, mount, opens: next.code, stored: () => [...map.entries()].sort(([x], [y]) => (x < y ? -1 : x > y ? 1 : 0)) };
}

/** What of the profile a lord's Victory wrote, as a page holds it: read again after every press of a page that reads only. */
const kept = (saves: Saves): { pending: unknown; receipts: unknown; mounts: unknown; clears: unknown } => {
  const account = saves.account();
  return structuredClone({ pending: account.pending, receipts: account.receipts, mounts: account.unlocks.mounts, clears: account.clears });
};

describe('OWED O833: the road after a lord\'s Victory on a page that reads only (exact rules H6)', () => {
  it('a second tab beside the page that won: the Victory is owed in the store it reads, its Main draws VIEW VICTORY and takes no press on it, and nothing of the Victory owed is changed', async () => {
    const { a, open, mount, opens, stored } = await won(WINDOWS[0]!);
    const owed = kept(a.saves);
    const receipts = Object.values(a.saves.account().receipts);
    expect(receipts.map((r) => r.mount_awarded_id)).toEqual([mount]);
    expect(owed.pending).toEqual([{ run_id: receipts[0]!.run_id, mount, land: opens, ending: false }]);
    const b = await open();
    expect(b.saves.status()).toBe('elsewhere');
    // The store itself from here on: the opening of a page that reads only is done, and nothing after it may write.
    const lying = stored();
    // The page that reads only holds the Victory owed as the store has it.
    expect(kept(b.saves)).toEqual(owed);
    expect(b.core.act(TO_MAIN)).toBe('screen');
    expect(b.core.screen().id).toBe('main_menu');
    expect((b.core.view() as { trouble?: string }).trouble).toBe(READ_ONLY);
    // VIEW VICTORY stands on the read-only Main and is dead with the doors the binder shuts by name.
    expect(SHUT_READ_ONLY).toContain(VIEW_VICTORY);
    expect(drawn(b.core)).toContain(VIEW_VICTORY);
    expect(live(b.core)).not.toContain(VIEW_VICTORY);
    expect(live(b.core)).toEqual(expect.arrayContaining([...OFFERS.other_tab]));
    expect(b.core.act(VIEW_VICTORY)).toBe('none');
    expect(b.core.screen().id).toBe('main_menu');
    await settled(b.saves);
    await settled(a.saves);
    expect(kept(b.saves)).toEqual(owed);
    expect(kept(a.saves)).toEqual(owed);
    expect(stored()).toEqual(lying);
    // The page that writes is owed it still and is shown it: its Main, VIEW VICTORY live.
    expect(a.saves.status()).toBe('saved');
    expect(a.core.act('run.result.main_menu')).toBe('screen');
    expect(live(a.core)).toContain(VIEW_VICTORY);
  }, RIDES_LOOP_MS);

  it('the old tab on its lord\'s Victory after the other took over: no press of the road it still walks writes a thing, no ride begins from it, no second settlement is made; the page that took over is owed the Victory whole and is shown the mount and the land', async () => {
    const { a, open, mount, opens, stored } = await won(WINDOWS[0]!);
    const b = await open();
    expect(b.core.act(TO_MAIN)).toBe('screen');
    for (const offer of OFFERS.other_tab) expect(b.core.act(offer), offer).toBe('screen');
    await vi.waitFor(() => expect(b.saves.status()).toBe('saved'));
    expect(a.saves.status()).toBe('elsewhere');
    await settled(b.saves);
    await settled(a.saves);
    const owed = kept(b.saves);
    // The store itself, after the taking over is written and before the old page's first press.
    const lying = stored();
    const receipts = Object.values(b.saves.account().receipts);
    expect(receipts.map((r) => r.mount_awarded_id)).toEqual([mount]);
    expect(owed.pending).toEqual([{ run_id: receipts[0]!.run_id, mount, land: opens, ending: false }]);
    // The old page stands where it stood: on the Victory of its ended run.
    expect(a.core.screen().id).toBe('victory');
    // No ride begins from a page that reads only (H6: "starting ... is disabled there").
    expect(a.core.act(RETRY)).toBe('none');
    expect(a.core.screen().id).toBe('victory');
    // The road, press by press: what each answers is printed, not judged; after each the store is as it was.
    const road: string[] = [];
    for (const press of [CONTINUE, BACK, CONTINUE, MOUNT_CONTINUE]) {
      const answer = a.core.act(press);
      expect(['screen', 'none'], press).toContain(answer);
      const at = a.core.screen();
      road.push(`${press} -> ${answer}: ${at.id}${at.moment === undefined ? '' : `/${at.moment}`}`);
      await settled(a.saves);
      await settled(b.saves);
      expect(a.saves.status(), press).toBe('elsewhere');
      expect(kept(b.saves), press).toEqual(owed);
      expect(kept(a.saves), press).toEqual(owed);
      expect(stored(), press).toEqual(lying);
    }
    console.log(`mount-road-read-only: the old tab, ${WINDOWS[0]}: ${road.join('; ')}`);
    // No second settlement: one receipt, the mount once.
    expect(Object.values(b.saves.account().receipts).map((r) => r.mount_awarded_id)).toEqual([mount]);
    expect(b.saves.account().unlocks.mounts.filter((m) => m === mount)).toEqual([mount]);
    // A page opened now reads the store afresh and holds the Victory owed whole; its opening writes nothing.
    const c = await open();
    expect(c.saves.status()).toBe('elsewhere');
    expect(kept(c.saves)).toEqual(owed);
    expect(stored()).toEqual(lying);
    // The page that took over is owed the Victory whole: VIEW VICTORY live on its Main, the mount, then the
    // World Map with the fog lifting over the land won, and nothing owed after (F6; tests/app/mount-road.test.ts).
    b.core.screen();
    expect(b.core.screen().id).toBe('main_menu');
    expect((b.core.view() as { trouble?: string }).trouble).toBeUndefined();
    expect(live(b.core)).toContain(VIEW_VICTORY);
    expect(b.core.act(VIEW_VICTORY)).toBe('screen');
    expect(b.core.screen().id).toBe('mount_won');
    expect(b.core.act(MOUNT_CONTINUE)).toBe('screen');
    expect(b.core.screen()).toEqual({ id: 'world_map', moment: 'fog_lifting' });
    expect((b.core.view() as MapView).lifting).toBe(LANDS.find((l) => l.code === opens)!.number);
    await settled(b.saves);
    // RED CONTROL of the reading: the same road walked by the page that WRITES moves the store and what is owed.
    expect(stored()).not.toEqual(lying);
    expect(kept(b.saves)).not.toEqual(owed);
    expect(b.saves.account().pending).toEqual([]);
    expect(Object.values(b.saves.account().receipts).map((r) => r.mount_awarded_id)).toEqual([mount]);
  }, RIDES_LOOP_MS);
});
