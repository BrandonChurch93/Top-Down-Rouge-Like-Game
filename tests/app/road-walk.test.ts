// The whole road of the menus, walked (game-plan/SCREENS-menus.md l.569, "Parent and Back"): from the Title of a
// returning player, every live control of every screen the road reaches is pressed, each from the screen as
// it first stood. A press must lead to a screen that composes in this window (its moment has a layout), and
// Back from a screen newly opened returns to its opener. What the walk reached is printed, not typed.
import { describe, expect, it } from 'vitest';
import { BACK } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { ROADS } from '../../src/app/roads';
import { emptyKept } from '../../src/ui/binders/g2/account';
import type { Kept } from '../../src/ui/binders/g2/account';
import { EARNED } from '../../src/ui/binders/main_menu';
import { layoutMoments } from '../../src/ui/layouts';
import showcase from '../../config/showcase.json';
import { WINDOW_NAMES, composed, makeCore } from './helpers';

const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
/** The time one window's walk may take, in ms: a test's patience, not a number of the game. */
const WALK_MS = 120_000;
const at = (core: Core): string => `${core.screen().id}/${core.screen().moment}`;
const live = (core: Core): string[] => [...new Set(composed(core).controls.filter((c) => c.enabled && c.id !== 'pause').map((c) => c.id))];

/** The tabs of the Codex: the screens of the road whose id begins with the Codex's. */
const TABS = Object.keys(ROADS).filter((id) => id.startsWith('codex_'));
/** More gold than any price: a purse a test can buy from, not a number of the game. */
const RICH = Number.MAX_SAFE_INTEGER;
/** The accounts walked: one with nothing earned, and one with gold and Main's earned doors open (the save keeps no flag of the doors yet: the HOLE of src/ui/binders/g2/account.ts). */
const ACCOUNTS: readonly { name: string; account: Kept | undefined; reaches: readonly string[] }[] = [
  { name: 'nothing earned', account: undefined, reaches: ['main_menu', 'world_map', 'land_view', 'loadout', 'settings'] },
  { name: 'gold and the earned doors', account: { ...emptyKept(), gold: RICH, doors: [...EARNED] }, reaches: ['main_menu', 'store', ...EARNED.map((door) => (door === 'codex' ? 'codex_armoury' : door))] },
];

describe('the road of the menus, walked whole', () => {
  for (const { name, account, reaches } of ACCOUNTS) for (const window of WINDOWS) {
    it(`${window}, ${name}: every live control of every screen reached leads to a screen that composes, and Back returns to the opener`, () => {
      /** A core brought to a place by the presses that first led there. */
      const reach = (path: readonly string[]): Core => {
        const core = makeCore(window, undefined, undefined, account);
        core.openScreen('title', 'returning_main');
        for (const id of path) core.act(id);
        return core;
      };
      const held = layoutMoments(reach([]).layout().family);
      const paths = new Map<string, string[]>([[at(reach([])), []]]);
      const queue = [...paths.keys()];
      /** The screen each place was opened from. */
      const openers = new Map<string, string>();
      const faults: string[] = [];
      const rides: string[] = [];
      let presses = 0;
      while (queue.length > 0) {
        const place = queue.shift()!;
        const path = paths.get(place)!;
        for (const id of live(reach(path))) {
          const core = reach(path);
          const taken = core.act(id);
          presses += 1;
          if (taken === 'none') continue;
          // A press that starts a run leaves the road: the run's own tests take it from there.
          if (core.state() !== null) { rides.push(`${place} ${id}`); continue; }
          const now = at(core);
          if (!held.includes(now)) { faults.push(`${place}: ${id} leads to ${now}, which has no layout in this window`); continue; }
          try { composed(core); } catch (e) { faults.push(`${place}: ${id} leads to ${now}, which does not compose: ${(e as Error).message}`); continue; }
          if (paths.has(now)) continue;
          paths.set(now, [...path, id]);
          queue.push(now);
          // A screen newly opened (another screen than its opener, and no step back) returns to its opener by Back.
          // The tabs of the Codex are siblings (l.586): Back from a tab returns where the tab before it would.
          const [from] = place.split('/');
          const opener = TABS.includes(from!) && TABS.includes(core.screen().id) ? openers.get(place)! : from!;
          openers.set(now, opener);
          if (id !== BACK && core.screen().id !== from && core.screen().id in ROADS && core.screen().id !== 'title') {
            const back = reach([...path, id]);
            if (back.act(BACK) === 'none' || back.screen().id !== opener) faults.push(`${now}: Back gives ${at(back)}, not its opener ${opener}`);
          }
        }
      }
      expect(faults).toEqual([]);
      const screens = [...new Set([...paths.keys()].map((p) => p.split('/')[0]!))].sort();
      console.log(`road-walk: ${window}, ${name}: ${paths.size} places of ${screens.length} screens (${screens.join(', ')}); ${presses} presses; ${rides.length} lead into a run`);
      // The walk left the Title, and a run can be started from the road.
      for (const screen of reaches) expect(screens, screen).toContain(screen);
      expect(rides.length).toBeGreaterThan(0);
    }, WALK_MS);
  }
});
