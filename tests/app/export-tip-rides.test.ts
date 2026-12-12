// THE TIP `Save code copied.` RIDES WITH EXPORT (the keeper's row O2943; the lead's sa101 (1)).
//
// THE PLAN: game-plan/rulings/LR508.md l.21 (g): "`Save code copied.` (`menu.save.export_done`) keeps no room of
// its own: it shows in the `tooltip` part over Export after the code is copied"; l.23 (h): "a tip never lies on
// a control other than the one it speaks of".
//
// THE FAULT, READ in src/app/game.ts `showScreen`: two roads move a list with the tip standing, and neither asks
// the tip to leave: the control pressed is brought whole into its list's view after the press (`pressedAt`), and
// the keys' focus moves the list to the control it comes to (`placesFor`). The carried file draws the tip
// outside the list, for the list standing where the file's own word says (`scroll` of the list, the place at
// which Export is whole); the composer read that word nowhere, so at every other place of the list the tip stood
// where it was drawn and the rows moved under it. Floor reader 3's tests/app/export-tip-on-no-control.test.ts
// holds what the plan forbids; this file holds the cure's own rule:
//  1. where the page stands the list after the press of Export (`pressedAt`), Export is whole and the tip's
//     pointer stands off Export's top as the carried file drew it;
//  2. wherever the list stands with Export whole and the pointer in sight, the pointer stands off Export's top
//     the same, in every form whose list moves; and there is such a form (THE CONTROL).
// NOT HELD HERE: the built page; the three seconds and the tap of LR508 (g).
// No number of the game is typed: the windows are the showcase's, the sizes the window rule's, every box the
// carried file's or the composer's own.
import '../ui/fit/limit-loop';
import { beforeAll, describe, expect, it } from 'vitest';
import { createCore, SETTINGS_TAB } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { pressedAt } from '../../src/app/inputs/lists';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { EARNED } from '../../src/ui/binders/main_menu';
import { pctOf } from '../../src/ui/chest-extras';
import type { Composed } from '../../src/ui/compose';
import type { LayoutElement } from '../../src/ui/layouts';
import { textScales } from '../../src/ui/window-rule';
import { WINDOWS } from '../ui/binders/screens3_helpers';
import { READS_FILES_MS, RIDES_LOOP_MS } from '../ui/fit/patience';
import { composed, layoutFile, SEED, toDefeat, windowOf } from './helpers';

const EXPORT = 'menu.settings.export';
const SETTINGS_GEAR = 'settings';
const POINTER = 'tooltip.pointer';
/** The places of a list asked, as shares of the way it can move: its top, its foot and three between. */
const PLACES = [0, 1 / 4, 1 / 2, 3 / 4, 1] as const;

/** A store that holds a profile that has ridden once and ended its ride, with Main's earned doors (as floor reader 3's file makes one). */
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

/** A page that saves, in a window at a Text size: the Settings' Save group after an Export whose copy the page made. */
async function exported(kept: Map<string, string>, window: string, scale: number): Promise<Core> {
  const saves = createSaves({ door: memoryDoor(new Map(kept)) });
  await saves.open();
  await saves.retry();
  const core = createCore({ window: windowOf(window), seed: SEED, saves });
  core.setTextSize(pctOf(scale));
  core.act('menu.title.main_menu');
  expect(core.act(SETTINGS_GEAR), 'the gear opens the Settings').toBe('screen');
  for (const tab of composed(core).controls.map((c) => c.id).filter((id) => SETTINGS_TAB.test(id))) { if (composed(core).controls.some((c) => c.id === EXPORT)) break; core.act(tab); }
  core.onExport = () => core.exported(true);
  expect(core.act(EXPORT), 'the press of Export').toBe('screen');
  return core;
}

/** How far the pointer's top stands from Export's top in the carried file, in the layout's units: Export where the file's list stood (`scroll`). */
function drawnApart(core: Core, scale: number): number {
  const screen = core.screen();
  let exportTop: number | null = null, pointerTop: number | null = null;
  const walk = (elements: LayoutElement[], y: number, moved: number): void => {
    for (const el of elements) {
      const top = y + (el.box?.[1] ?? 0);
      if (el.text_key === EXPORT) exportTop = top - moved;
      if (el.part === POINTER) pointerTop = top;
      walk(el.children ?? [], top, moved + (el.clip === 'y' ? el.scroll ?? 0 : 0));
    }
  };
  walk(layoutFile(screen.id, screen.moment ?? screen.id, core.layout().family, scale).elements, 0, 0);
  expect(exportTop, 'the carried file holds Export').not.toBeNull();
  expect(pointerTop, 'the carried file holds the tip\'s pointer').not.toBeNull();
  return pointerTop! - exportTop!;
}
/** How far the pointer's top stands from Export's top on the screen, in the layout's units; null where Export is not whole in its window or the pointer is out of sight. */
function apart(core: Core, now: Composed): number | null {
  const button = now.controls.find((c) => c.id === EXPORT);
  const pointer = now.items.find((item) => item.kind !== 'text' && item.piece?.part === POINTER);
  if (button === undefined || button.reach !== undefined || pointer === undefined) return null;
  return (pointer.rect.y - button.drawn.y) / core.layout().pxPerUnit;
}
/** The screen with every list of it moved a share of its way. */
function at(core: Core, share: number): Composed {
  const top = composed(core);
  return top.scrolls.length === 0 ? top : composed(core, Object.fromEntries(top.scrolls.map((list) => [list.name, list.over * share])));
}

describe('the tip `Save code copied.` rides with Export (LR508 l.21 (g), l.23 (h); row O2943)', () => {
  let kept: Map<string, string>;
  beforeAll(async () => { kept = await profile(); }, READS_FILES_MS + RIDES_LOOP_MS);
  /** The forms whose list moves and that were asked at a place other than the page's own. */
  const moved: string[] = [];

  for (const window of WINDOWS) {
    for (const scale of textScales()) {
      const form = `${window}, Text size ${pctOf(scale)}`;

      it(`${form}: where the page stands the list after the press, Export is whole and the tip's pointer stands off it as the carried file drew it`, async () => {
        const core = await exported(kept, window, scale);
        const top = composed(core);
        const places = pressedAt(EXPORT, top.controls, {}) ?? {};
        const now = composed(core, places);
        const stands = apart(core, now);
        expect(stands, 'Export whole and the pointer in sight').not.toBeNull();
        expect(stands!).toBeCloseTo(drawnApart(core, scale));
      });

      it(`${form}: wherever the list stands with Export whole and the pointer in sight, the pointer stands off Export the same`, async () => {
        const core = await exported(kept, window, scale);
        const drawn = drawnApart(core, scale);
        const top = composed(core);
        const own = pressedAt(EXPORT, top.controls, {}) ?? {};
        const found: string[] = [];
        let asked = 0;
        for (const share of PLACES) {
          const now = at(core, share);
          const stands = apart(core, now);
          if (stands === null) continue;
          if (now.scrolls.some((list) => list.at !== (own[list.name] ?? 0))) asked += 1;
          if (Math.abs(stands - drawn) > 1 / core.layout().pxPerUnit) found.push(`the list ${share} of its way: the pointer ${stands} of the layout's units off Export's top, drawn ${drawn}`);
        }
        if (asked > 0) moved.push(form);
        expect(found).toEqual([]);
      });
    }
  }

  it('THE CONTROL: in one form at least the list was asked at a place other than the page\'s own, with Export whole and the pointer in sight', () => {
    expect(moved.length).toBeGreaterThan(0);
  });
});
