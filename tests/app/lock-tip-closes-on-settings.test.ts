// THE LOCK TOOLTIP OF A LOCKED ROW OF THE MAIN MENU OUTLIVES A VISIT TO SETTINGS (the keeper's row O3181; found
// by floor reader 3, Dec 11, 2026, in a sweep by the keys of the screens after a ride).
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. On the Main menu the Stable or the Codex is still locked. He
// presses the locked row: its lock tooltip opens. He opens Settings by the gear and comes back: the lock
// tooltip still stands on Main, though he pressed another control and has been on another screen. His first
// Back only puts the tooltip away; he needs a second one to leave Main. Had he opened the World Map, the
// Upgrades or the Store instead, the tooltip is gone on his return and one Back leaves Main.
//
// THE RULE. game-plan/SCREENS-menus.md l.587: "a lock `tooltip` (a locked row of the Main menu, which has no
// detail area) closes on the next tap or by Back, Escape or B and restores focus to its row (LR243)". The
// binder of Main says the same of itself (src/ui/binders/main_menu.ts, over `press`): "the tip closes on the
// next press ... a press on a control puts the tip away and is taken".
//
// WHY, by reading (main 567ee9a4): `press` of src/ui/binders/main_menu.ts shuts the tip for the doors, Level
// Select, Upgrades, Store, VIEW VICTORY and the Resume card, and answers null for every other control. The
// gear is none of its own: Settings opens by another road and Main's view is kept as it was, the tip in it.
//
// WHAT IS HELD HERE, under Node, with no page, in each window of the showcase, for each door that is earned
// later (`EARNED`), on a Main menu reached after a first ride that ended in a real death (the doors locked):
//  (1) OWED, by the keys: the locked row is confirmed and its tip stands; the focus is stepped to the gear and
//      Confirm opens Settings; Back returns to Main: Main stands as it stood before the tip was opened (its
//      moment is the one read then). RED TODAY in every window for both doors.
//  (2) OWED, by a press with no focus (a tap or a click, `core.act`): the same. RED TODAY the same.
//  (3) CONTROL: the same road by Level Select, by the Upgrades and by the Store, by the keys: Main stands on
//      the return as it stood before the tip. Green today: the reading sees a tip that is put away.
//  (4) GUARD, in every case above: after the press of the locked row Main's moment is another than before (a
//      tip does stand), and after the press of the opener another screen than Main stands.
// No moment's name is typed: the moment with no tip is read from the screen before the locked row is pressed.
// NOT HELD HERE: what a move of the focus alone does to the tip (by the keys it stays today; the composed
// proposal quoted in the binder says "a move of the focus puts it away", the binder's PICK keeps the press
// alone: a question left with the keeper, no fault claimed); where the focus stands on the return (rows of
// the focus hold it); the tip under a banner or in a page that reads only; a controller; the built page.
import '../ui/fit/limit-loop';
import { beforeAll, describe, expect, it } from 'vitest';
import { BACK, SETTINGS, createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { Focus, takeIntent } from '../../src/app/inputs/intents';
import type { Intent } from '../../src/app/inputs/intents';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { EARNED, LEVEL_SELECT, STORE, UPGRADES, doorKey } from '../../src/ui/binders/main_menu';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { WINDOWS } from '../ui/binders/screens3_helpers';
import { SEED, composed, quietField, toDefeat, windowOf } from './helpers';

const TO_MAIN = 'menu.title.main_menu';
const MAIN = 'main_menu';

/** A save after a first ride that ended in a real death: the Title offers Main, and no door is earned. */
async function afterOneDeath(): Promise<Map<string, string>> {
  const map = new Map<string, string>();
  const saves = createSaves({ door: memoryDoor(map) });
  await saves.open();
  const core = createCore({ window: windowOf(WINDOWS[0]!), seed: SEED, saves, modules: quietField });
  core.act('menu.title.ride');
  while (core.screen().id !== 'hud') core.step();
  core.step();
  toDefeat(core);
  expect(core.state()!.run.end).not.toBeNull();
  await saves.retry();
  return map;
}

interface Seat { core: Core; focus: Focus }
const controls = (core: Core) => composed(core).controls;
const picture = (s: Seat): string | null => s.focus.on(s.core.screen(), controls(s.core));
const take = (s: Seat, intent: Intent): void => { picture(s); takeIntent(s.core, s.focus, controls(s.core), intent); picture(s); };
/** Steps the focus to a control, one way and then the other (a ring may stop at its ends). */
function reach(s: Seat, id: string): boolean {
  const n = controls(s.core).length * 3 + 3;
  for (let i = 0; i < n && picture(s) !== id; i += 1) take(s, { kind: 'focus', step: 1 });
  for (let i = 0; i < n && picture(s) !== id; i += 1) take(s, { kind: 'focus', step: -1 });
  return picture(s) === id;
}

/** Main as the kept save opens it in a window, by the Title's own row. */
async function onMain(kept: Map<string, string>, window: string): Promise<Seat> {
  const saves = createSaves({ door: memoryDoor(new Map(kept)) });
  await saves.open();
  await saves.retry();
  const core = createCore({ window: windowOf(window), seed: SEED, saves });
  const s = { core, focus: new Focus() };
  expect(reach(s, TO_MAIN), 'the Title offers the Main menu').toBe(true);
  take(s, { kind: 'confirm' });
  expect(core.screen().id).toBe(MAIN);
  return s;
}

type Way = 'keys' | 'press';
/** The locked row pressed, then an opener, then Back: what Main is before the tip, with it, and on the return. */
async function road(kept: Map<string, string>, window: string, door: (typeof EARNED)[number], opener: string, way: Way) {
  const s = await onMain(kept, window);
  const before = s.core.screen().moment;
  const row = doorKey(door);
  expect(controls(s.core).some((c) => c.id === row && c.enabled), `${row} takes a press`).toBe(true);
  if (way === 'keys') { expect(reach(s, row)).toBe(true); take(s, { kind: 'confirm' }); } else s.core.act(row);
  const tipped = `${s.core.screen().id}/${s.core.screen().moment}`;
  if (way === 'keys') { expect(reach(s, opener), `the focus reaches ${opener}`).toBe(true); take(s, { kind: 'confirm' }); } else s.core.act(opener);
  const opened = s.core.screen().id;
  if (way === 'keys') take(s, { kind: 'back' }); else s.core.act(BACK);
  return { before: `${MAIN}/${before}`, tipped, opened, returned: `${s.core.screen().id}/${s.core.screen().moment}` };
}

describe('the lock tooltip of a locked row of Main closes on the next press, Settings among them (row O3181)', () => {
  let kept: Map<string, string>;
  beforeAll(async () => { kept = await afterOneDeath(); }, RIDES_LOOP_MS);

  for (const window of WINDOWS) {
    for (const door of EARNED) {
      for (const way of ['keys', 'press'] as const) {
        it(`${window}, the locked ${door}, by ${way === 'keys' ? 'the keys' : 'a press with no focus'}: after Settings and Back the tooltip is gone`, async () => {
          const got = await road(kept, window, door, SETTINGS, way);
          expect(got.tipped, 'GUARD: the locked row opens its tooltip').not.toBe(got.before);
          expect(got.opened, 'GUARD: the gear opens another screen').not.toBe(MAIN);
          expect(got.returned).toBe(got.before);
        }, RIDES_LOOP_MS);
      }
      it(`${window}, the locked ${door}: THE CONTROL, after Level Select, the Upgrades or the Store and Back the tooltip is gone`, async () => {
        for (const opener of [LEVEL_SELECT, UPGRADES, STORE]) {
          const got = await road(kept, window, door, opener, 'keys');
          expect(got.tipped, `GUARD: the locked row opens its tooltip (${opener})`).not.toBe(got.before);
          expect(got.opened, `GUARD: ${opener} opens another screen`).not.toBe(MAIN);
          expect(got.returned, `after ${opener}`).toBe(got.before);
        }
      }, RIDES_LOOP_MS);
    }
  }
});
