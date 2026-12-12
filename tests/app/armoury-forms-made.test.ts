// ROW O2710, RED FIRST: THE CODEX'S ARMOURY SHOWS NO FORM MADE, EVER. As main stands, `viewOf` of
// src/ui/binders/codex_armoury.ts lays `made: []` for every account, by its own PICK ("the word is the save's to
// keep first"): the tile of every evolved form and of every fusion is a silhouette with a padlock for good, and
// takes no press, whatever the player has made.
// THE SAVE KEEPS THE WORD SINCE ROW O2722: each settled ride's receipt holds its evidence, the weapons evolved by
// the base weapon and the fusions made (src/app/save/account.ts `Evidence`; game-plan/GAME-PLAN-catalogue.md
// l.156: "Add committed run evidence at settlement, once per run receipt").
// THE PLAN: game-plan/SCREENS-menus.md l.246 (a silhouette with a padlock has no detail); l.503 ("Base entries
// link to their matching relic and evolved form"); l.29 and l.197 (the Armoury's entries open by what the account
// has done).
// WHAT IS HELD HERE, through the core alone on a real save, off the file as the page binds it and by the page's
// own presses: (1) the tile of a form stands dark and dead on an account whose rides made none, and open, with
// its own detail under its press, once a settled ride evolved the weapon or made the fusion; (2) over all the
// settled rides each form opens once, and no other form opens; (3) a receipt of before the evidence, a name the
// data does not hold, a fusion named among the weapons and a weapon among the fusions open nothing; (4) the road
// whole: a ride on the page that hears the rules tell an evolution and a fusion, ended by End run, opens both;
// (5) the names every object carries (`constructor` and its like: found by the third screens' helper reading the
// cure, Dec 11, 2026), which the save takes as it takes any name that is not empty, open nothing and break
// nothing: the page stands, and the form a ride did make is open.
// PICK, said to the keeper and through him to the lead (Dec 11, 2026): a form is made once a ride that made it
// is settled, by whatever end; the account keeps no second list.
// No number of the game is typed: the weapons, the fusions, the level and the mount are the data's own first; the
// counts of rides are a test's own.
import '../ui/fit/limit-files';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { createSaves, knownIds, memoryDoor } from '../../src/app/save/index';
import type { Evidence, Receipt, Saves } from '../../src/app/save/index';
import { CLEAR } from '../../src/app/settle';
import { fusions } from '../../src/data/index';
import type { Modules } from '../../src/sim/index';
import { bound } from '../../src/ui/bound';
import { TABS, baseWeapons, chosenIn, controlOf, evolvedOf, isDark, sectionOf, tilesOf } from '../../src/ui/binders/codex_armoury';
import type { Section } from '../../src/ui/binders/codex_armoury';
import { EARNED } from '../../src/ui/binders/main_menu';
import { MAIN_MENU as TO_MAIN, RIDE } from '../../src/ui/binders/title';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { textScales } from '../../src/ui/window-rule';
import { handLimit, layoutFile, quietField, SEED, WINDOW_NAMES, windowOf } from './helpers';

const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const TO_CODEX = 'menu.main.codex';
const ARMOURY = Object.values(TABS)[0]!;
const PAUSE = 'pause';
const LEAVE = 'run.pause.leave';
const END = 'run.pause.leave_end_btn';

/** Two weapons that evolve and two fusions, the data's first. */
const [A, B] = baseWeapons() as [string, string];
const [F, G] = Object.keys(fusions) as [string, string];
/** The sections of the forms: what is made, not found or bought. */
const FORMS: readonly Section[] = ['evolved', 'fusion'];

/** A settled ride of the test, with the evidence its receipt holds (none: a receipt of before the evidence). */
function receipt(n: number, evidence: Evidence | undefined): Receipt {
  const [level] = [...knownIds().levels] as [string];
  const [mount] = [...knownIds().mounts] as [string];
  return { run_id: `a ride of the Armoury's test ${n}`, level, route: CLEAR, gold: 0, mount_used_id: mount, mount_awarded_id: '', end: null, ...(evidence === undefined ? {} : { evidence }) };
}
/** The Codex's Armoury of a page, from Main. */
function toArmoury(core: Core): Core {
  expect(core.act(TO_CODEX), 'the Codex opens to an account whose door is earned').toBe('screen');
  expect(core.screen().id, 'the Codex opens on its Armoury').toBe(ARMOURY);
  return core;
}
/** A page on a real save whose account holds the settled rides, standing on the Codex's Armoury. */
async function armouryOf(window: string, rides: (Evidence | undefined)[]): Promise<Core> {
  const saves = createSaves({ door: memoryDoor(new Map()) });
  await saves.open();
  await saves.changeAccount((draft) => {
    draft.doors = [...EARNED];
    draft.rides = rides.length;
    rides.forEach((evidence, n) => { const r = receipt(n, evidence); draft.receipts[r.run_id] = r; });
  });
  expect(Object.keys(saves.account().receipts), 'the save keeps the rides').toHaveLength(rides.length);
  const core = createCore({ window: windowOf(window), seed: SEED, saves });
  expect(core.act(TO_MAIN)).toBe('screen');
  return toArmoury(core);
}
const pctOf = (scale: number): number => Math.round(scale * 100);
/** The file of the screen that stands, as the page's binder leaves it (tests/app/item-binding.test.ts, `files`). */
function laid(core: Core): LayoutElement[] {
  const screen = core.screen();
  const scale = textScales().find((s) => pctOf(s) === core.store.textSizePct()) ?? textScales()[0]!;
  const own = layoutFile(screen.id, screen.moment ?? screen.id, core.layout().family, scale);
  const sibling = (moment: string): LayoutFile | null => { try { return layoutFile(screen.id, moment, core.layout().family, scale); } catch { return null; } };
  const { lesson: _lesson, ...ui } = core.ui() as ReturnType<Core['ui']> & { lesson?: unknown };
  return bound(screen.id, structuredClone(own), core.state(), ui, true, sibling, core.view()).elements;
}
/** The forms whose tile stands open (no silhouette with a padlock), in the list's order. */
const openForms = (core: Core): string[] => tilesOf(laid(core)).filter((t) => FORMS.includes(sectionOf(t.id)!) && !isDark(t.tile)).map((t) => t.id);
/** The control of a form's tile. */
const tileOf = (core: Core, id: string): string => controlOf(tilesOf(laid(core)).find((t) => t.id === id)!.tile.name);
const NO_RISE = { rises: 0 };

describe('O2710: the Codex\'s Armoury opens the evolved forms and the fusions the account\'s settled rides made', () => {
  it('the data holds what this file asks of it: two weapons with a form each, two fusions, and a tile of each in every window', async () => {
    expect(A).toBeTruthy();
    expect(B).toBeTruthy();
    expect(F).toBeTruthy();
    expect(G).toBeTruthy();
    expect(new Set([evolvedOf(A), evolvedOf(B), F, G]).size).toBe([A, B, F, G].length);
    expect(sectionOf(evolvedOf(A))).toBe(FORMS[0]);
    expect(sectionOf(F)).toBe(FORMS[1]);
    for (const window of WINDOWS) {
      const tiles = tilesOf(laid(await armouryOf(window, [undefined]))).map((t) => t.id);
      for (const id of [evolvedOf(A), evolvedOf(B), F, G]) expect(tiles, `${window}: ${id}`).toContain(id);
    }
  });

  for (const window of WINDOWS) {
    for (const [what, form, evidence] of [['a weapon evolved', evolvedOf(A), { evolved: [A], fused: [], ...NO_RISE }], ['a fusion made', F, { evolved: [], fused: [F], ...NO_RISE }]] as const) {
      it(`${window}, ${what}: the form's tile is dark and takes no press where no ride made it; a settled ride that made it opens the tile, and its press opens the form's own detail`, async () => {
        const none = await armouryOf(window, [undefined]);
        expect(openForms(none), 'no form is open on an account that made none').toEqual([]);
        expect(none.act(tileOf(none, form)), 'a silhouette with a padlock has no detail').toBe('none');
        const made = await armouryOf(window, [{ evolved: [...evidence.evolved], fused: [...evidence.fused], rises: evidence.rises }]);
        expect(openForms(made), 'the form made is open, and it alone').toEqual([form]);
        expect(made.act(tileOf(made, form)), 'the open tile takes the press').toBe('screen');
        expect(made.screen().id).toBe(ARMOURY);
        expect(chosenIn(laid(made)), 'the detail is the form\'s own').toBe(form);
      });
    }

    it(`${window}: over all the settled rides each form opens once, whichever ride made it, and no other form opens`, async () => {
      const core = await armouryOf(window, [{ evolved: [A], fused: [F], ...NO_RISE }, undefined, { evolved: [B, A], fused: [G, F], ...NO_RISE }]);
      const open = openForms(core);
      expect(new Set(open)).toEqual(new Set([evolvedOf(A), evolvedOf(B), F, G]));
      expect(open, 'each once').toHaveLength([A, B, F, G].length);
    });

    it(`${window}: a receipt of before the evidence, a name the data does not hold, a fusion named among the weapons evolved and a weapon among the fusions open nothing, and the page stands`, async () => {
      const core = await armouryOf(window, [undefined, { evolved: ['a weapon of no rack', F], fused: ['a fusion of no recipe', A], ...NO_RISE }, { evolved: [], fused: [], ...NO_RISE }]);
      expect(core.screen().id).toBe(ARMOURY);
      expect(openForms(core)).toEqual([]);
    });

    it(`${window}: the names every object carries, named among the weapons evolved and among the fusions made, open nothing and break nothing: the page stands, and the form a ride did make is open, it alone`, async () => {
      /** The names of the language's own, not the game's: what `in` finds on every object. */
      const carried = Object.getOwnPropertyNames(Object.prototype);
      expect(carried.length, 'the language carries such names').toBeGreaterThan(0);
      const core = await armouryOf(window, [{ evolved: [...carried], fused: [...carried], ...NO_RISE }, { evolved: [A], fused: [], ...NO_RISE }]);
      expect(core.screen().id).toBe(ARMOURY);
      expect(openForms(core)).toEqual([evolvedOf(A)]);
    });
  }

  it('the road whole: a ride on the page that hears the rules tell an evolution and a fusion, ended by End run and settled, opens both forms on the Armoury of that page', async () => {
    /** A quiet field whose enemies tell, once, an evolution and a fusion as the rules tell them (src/sim/contract/events.ts; tests/app/deeds-kept.test.ts, `telling`). */
    const said = { done: false };
    const telling = (): Modules => {
      const quiet = quietField();
      return {
        ...quiet,
        enemies: {
          ...quiet.enemies,
          move(state, ctx) {
            quiet.enemies.move(state, ctx);
            if (said.done) return;
            said.done = true;
            ctx.emit({ type: 'evolved', item: A, into: evolvedOf(A) });
            ctx.emit({ type: 'fused', parents: [], into: F });
          },
        },
      };
    };
    const saves: Saves = createSaves({ door: memoryDoor(new Map()) });
    await saves.open();
    // The Codex's door is earned by a boss's fall (exact-rules l.145, I3), which a quiet field holds none of: laid before the page.
    await saves.changeAccount((draft) => { draft.doors = [...EARNED]; });
    const core = createCore({ window: windowOf(WINDOWS[0]!), seed: SEED, saves, modules: telling });
    let heard = 0;
    core.onStep = (_state, events) => { heard += events.filter((event) => event.type === 'evolved' || event.type === 'fused').length; };
    expect(core.act(RIDE)).toBe('screen');
    for (let n = 0; heard === 0 && n < handLimit(); n += 1) core.step();
    expect(heard, 'the two were told').toBe([A, F].length);
    expect(core.act(PAUSE)).toBe('input');
    core.step();
    expect(core.screen().id).toBe(PAUSE);
    for (const id of [LEAVE, END, END]) { expect(core.act(id), id).toBe('input'); core.step(); }
    expect(core.screen().id).toBe('main_menu');
    await saves.retry();
    const [settled] = Object.values(saves.account().receipts) as [Receipt];
    expect(settled.route, 'no Clear: the ride was ended').not.toBe(CLEAR);
    expect(settled.evidence).toMatchObject({ evolved: [A], fused: [F] });
    expect(openForms(toArmoury(core))).toEqual([evolvedOf(A), F]);
  });
});
