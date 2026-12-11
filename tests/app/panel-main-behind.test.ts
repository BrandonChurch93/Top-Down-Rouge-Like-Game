// ROW O3065, THE MAIN DRAWN BEHIND THE RESUME PANEL IS NOT THE PLAYER'S. A FAILING TEST ALONE (no file of src
// is written here).
//
// THE PLAN: game-plan/SCREENS-menus.md l.545: "The panel lies over the dimmed Main menu or Title on every
// shape"; l.578: "Title or Main; Back from Resume preserves the save and returns to its opener." What lies
// under the panel is so the Main the player opened it from. Of that Main:
// game-plan/GAME-PLAN-exact-rules.md l.145, I3: "Show Codex locked with the first boss kill condition and
// Stable locked with the first mutation condition until earned"; game-plan/LEAD-RULINGS.md LR430: "(2) The
// gold `badge` ... stands ... on Main's entry to that screen. (3) Each clears when nothing under it is new."
//
// WHAT STANDS: the panel's file carries a copy of Main (the lists' Save A: NEW over STORE, STABLE and CODEX
// open), and the panel's binder (src/ui/binders/resume_panel.ts `show`) lays on that copy the wallet, the open
// level and the Resume card alone; Main's own binder (src/ui/binders/main_menu.ts `show`) locks each door not
// earned and takes the badge off where nothing is new, and is not asked here. SEEN on the built page of
// trial/t65 48134a75 (Dec 11, 2026, 4:01 AM MT, wide window, real clicks, a first profile whose first ride was
// saved and left): Main drew STABLE and CODEX locked and no NEW; the gold card pressed, the panel stood over a
// Main with NEW over STORE and STABLE and CODEX open.
//
// HELD HERE: what Main draws of each of its doors and of the badge is read off Main itself, and the same is
// asked behind the panel. The first two cases fail today. The third holds today and is a bound on the cure:
// where Main does draw the badge and its doors open, so does the Main behind the panel.
// NOT ASKED HERE: the Main behind the dark panel of a ride the build cannot read (on this head Main shows no
// card for such a ride, row O2618), and the Title behind the panel.
// The store is the save's own door of memory (as tests/app/resume-road.test.ts lays it). No number and no word
// of the game is typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it, vi } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Saves } from '../../src/app/save/index';
import { EARNED, RESUME_CARD, STORE, UPGRADES, doorKey } from '../../src/ui/binders/main_menu';
import type { MainView } from '../../src/ui/binders/main_menu';
import { ITEMS } from '../../src/ui/binders/store';
import { MAIN_MENU as TO_MAIN, RIDE } from '../../src/ui/binders/title';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { composed, quietField, SEED, windowOf } from './helpers';
import { MAIN, badges } from './main-new-badge';
import { inside } from './prompt-over';

vi.setConfig({ testTimeout: RIDES_LOOP_MS });

const NONE = [].length;
const PANEL = 'resume_panel';
const SAVE_AND_LEAVE = ['run.pause.leave', 'run.pause.leave_save_btn'];
/** Main's entries under the Resume card: UPGRADES, STORE, and each door that is earned. */
const ENTRIES: readonly string[] = [UPGRADES, STORE, ...EARNED.map(doorKey)];
/** A found weapon of the Store's own list (tests/app/main-new-badge.ts takes the same). */
const FOUND = ITEMS.find((item) => item.lock.kind === 'reveal')!;

interface Page { saves: Saves; core: Core; map: Map<string, string> }
async function page(map: Map<string, string>): Promise<Page> {
  const saves = createSaves({ door: memoryDoor(map) });
  await saves.open();
  return { saves, map, core: createCore({ window: windowOf('wide'), seed: SEED, saves, modules: quietField }) };
}
/** Everything asked of the store so far has been answered. */
const settled = (saves: Saves): Promise<unknown> => saves.retry();

/** A first profile whose first ride was saved and left: Main stands with the gold card. */
async function left(): Promise<Page> {
  const at = await page(new Map());
  expect(at.core.act(RIDE)).toBe('screen');
  at.core.step();
  expect(at.core.act('pause')).toBe('input');
  at.core.step();
  await settled(at.saves);
  for (const id of SAVE_AND_LEAVE) {
    expect(at.core.act(id), `${id} takes the press`).not.toBe('none');
    await settled(at.saves);
    at.core.step();
  }
  expect(at.core.screen().id).toBe(MAIN);
  expect((at.core.view() as MainView).run, 'Main holds the ride kept').toBe(true);
  return at;
}

/** What an entry of Main draws inside its own box: its plate (the part, its state, its strength) and its word (its colour, its strength). */
function drawn(core: Core, id: string): unknown[] {
  const all = composed(core);
  const control = all.controls.find((c) => c.id === id);
  if (control === undefined) throw new Error(`${core.screen().id}: no ${id} is drawn; the controls are ${all.controls.map((c) => c.id).join(', ')}`);
  return all.items.filter((item) => inside(item.rect, control.drawn)).map((item) => (item.kind === 'text' ? { word: item.text, color: item.color, alpha: item.alpha } : { kind: item.kind, piece: item.piece ?? null, alpha: item.alpha }));
}
/** Main as it stands: what each entry draws, and how many badges. */
const told = (core: Core): { entries: Record<string, unknown[]>; badges: number } => ({ entries: Object.fromEntries(ENTRIES.map((id) => [id, drawn(core, id)])), badges: badges(core).length });
/** The panel opened from Main's gold card. */
function open(core: Core): void {
  expect(core.act(RESUME_CARD)).toBe('screen');
  expect(core.screen().id).toBe(PANEL);
}

describe('row O3065, SCREENS-menus.md l.545 ("The panel lies over the dimmed Main menu"): the Main drawn behind the Resume panel is the Main the player opened it from', () => {
  it('LR430 (3), "Each clears when nothing under it is new": on a profile with nothing new Main draws no NEW, and none is drawn behind the panel opened from its card', async () => {
    const { core } = await left();
    expect((core.view() as MainView).fresh, 'Main is told nothing new').toBe(false);
    expect(badges(core).length, 'Main draws no NEW').toBe(NONE);
    open(core);
    expect(badges(core).map((item) => item.kind === 'text' && item.text), 'no NEW behind the panel').toEqual([]);
  });

  it('exact-rules I3, "Show Codex locked ... and Stable locked ... until earned": each door Main draws locked is drawn as Main draws it behind the panel opened from its card', async () => {
    const { core } = await left();
    expect((core.view() as MainView).doors, 'no door is earned').toEqual([]);
    const main = told(core);
    open(core);
    for (const id of ENTRIES) expect(drawn(core, id), `${id} behind the panel, against ${id} on Main`).toEqual(main.entries[id]);
  });

  it('A BOUND ON THE CURE (holds today): on a profile with every door earned and a new thing in the Store, Main draws its doors open and NEW over STORE, and so does the Main behind the panel', async () => {
    const first = await left();
    await first.saves.changeAccount((draft) => { draft.doors.push(...EARNED); draft.revealed.push(FOUND.id); draft.fresh.push(FOUND.id); });
    await settled(first.saves);
    const { core } = await page(new Map(first.map));
    expect(core.act(TO_MAIN)).toBe('screen');
    expect(core.screen().id).toBe(MAIN);
    expect((core.view() as MainView).doors).toEqual([...EARNED]);
    const main = told(core);
    expect(main.badges, 'Main draws NEW').toBeGreaterThan(NONE);
    open(core);
    expect(told(core)).toEqual(main);
  });
});
