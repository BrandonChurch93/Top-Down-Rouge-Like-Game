// ROW O1687 OF work/OWED.md, AT THE PAGE'S OWN LEVEL ("The damage rows of the Defeat inside a ring hold no
// weapon's picture and no damage a second"; the screens app builder's yes of Dec 10, 2026, 6:43 AM MT: "O1687 at
// the page's level as a green file of yours").
//
// THE PLAN: game-plan/SCREENS-run.md l.868 ("Damage by weapon ... with per-weapon total damage and DPS, top
// weapon highlighted"); l.1357 ("listing each weapon carried with icon, final rank, total damage, and DPS").
//
// WHAT IS HELD ELSEWHERE: tests/ui/binders/results-ring-rows.test.ts holds the binder, the form of the rows
// given to it by the test's own hand (`BindContext.sibling`), in every carried file of the ring, with every
// weapon of the data. It does not hold that the PAGE gives the binder that form: the page asks the file of the
// moment of a defeat outside a ring, of the same family and Text size, and hands it on (src/app/game.ts, the
// `sibling` of `showScreen`; src/ui/binders/results.ts `bindEnded`, `ROWS_FORM`). Without it the rows stand as
// the ring's file has them: a rule, a name and a dash.
//
// HELD HERE, GREEN, in the four windows at every Text size the data names: a ride of the first level ended by a
// death (./helpers `toDefeat`), a BOSS'S ring standing about the rider at the fall (set on the state as
// tests/app/flow.test.ts sets it: a boss that stands, laid with no place among the level's fights and no count of
// phases; the flow's own answer for it is the moment of a boss's ring, src/ui/binders/results.ts
// `RING_MOMENTS.boss`), the screen laid as the page lays it (./helpers `composedAs`: its reading of the carried file
// and its call of `bound` are said again here, since they are not exported; what that helper lays besides, the
// page's own file of the packs and the room under a banner of the save, is not said again here; the same in
// tests/app/item-binding.test.ts `files`), and composed as the page composes it (./helpers `composed`):
//   the screen that stands is the Defeat at the moment of a boss's ring;
//   every weapon the ride carried has a row shown, and the row holds that weapon's own picture and a damage a
//   second with its figure said;
//   the picture composed is the address of that weapon's own picture in the site, in sight as the screen opens
//   or, where the rows lie in a list that scrolls (the phones), with that list moved to its end;
//   THE CONTROL: the same screen bound with no form at hand holds no picture in any row.
//
// NOT HELD HERE: the rows' places, widths and lines (the binder's file holds them); a ride with more than the
// weapons a first ride begins with; the page itself in a browser (tests/app/page-check.mjs is the app's own);
// A DEFEAT INSIDE A LORD'S RING: the binder names two moments of a ring (src/ui/binders/results.ts `RING_MOMENTS`,
// `ringMoment`: the lord's where the fight has more phases than one), and no case here walks the lord's.
// No number of the game is typed: the damage dealt is the test's own digits, one of each.
import '../ui/fit/limit-loop';
import { afterAll, describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import type { Core } from '../../src/app/core';
import type { State } from '../../src/sim/contract/index';
import { each, kids } from '../../src/ui/bind';
import { ROWS_FORM } from '../../src/ui/binders/results';
import { bound } from '../../src/ui/bound';
import { pctOf } from '../../src/ui/chest-extras';
import type { Item } from '../../src/ui/compose';
import { composedPicture, itemAddress } from '../../src/ui/item-art';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { textScales } from '../../src/ui/window-rule';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { WINDOW_NAMES, composed, layoutFile, makeCore, toDefeat } from './helpers';

/** The time one case may take, in ms: it rides the real loop to a death and reads the carried files of the Defeat (tests/ui/fit/patience.ts). A test's patience, not a number of the game. */
const RING_ROWS_MS = RIDES_LOOP_MS;

const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
/** The screen and its moment inside a boss's ring (src/ui/flow.ts `runScreen`; src/ui/binders/results.ts `RING_MOMENTS.boss`). */
const DEFEAT = { id: 'defeat', moment: 'defeat_boss_ring' };
/** The key of the words of a row's damage a second (src/data/text.ts). */
const RATE = 'run.result.damage_dps';
/** The ring's reach about the rider where he fell, in L: one, a unit of length; the ring's own shape is nothing the screen reads (tests/app/flow.test.ts lays its ring so). */
const ONE_L = 1;
/** The damage each weapon dealt: the test's own digits, one of each, no number of the game. */
const DEALT = Number('123456789');

const isRow = (el: LayoutElement): boolean => /^damage row [^,]*$/.test(el.name) && kids(el).length > 0;
const rowsShown = (elements: LayoutElement[]): LayoutElement[] => [...each(elements)].filter(isRow).filter((row) => row.hidden !== true);
const artIn = (row: LayoutElement): LayoutElement | undefined => kids(row).find((k) => /^damage art /.test(k.name) && k.picture !== undefined && k.hidden !== true);
const rateIn = (row: LayoutElement): LayoutElement | undefined => kids(row).find((k) => k.text_key === RATE && k.hidden !== true);

/** A ride of the first level ended by a real death at a Text size, a ring standing about the rider: the Defeat inside a ring. */
function fallenInARing(window: string, scale: number): { core: Core; ids: string[] } {
  const core = makeCore(window);
  core.setTextSize(pctOf(scale));
  core.act('menu.title.ride');
  core.step();
  toDefeat(core);
  const state = core.state()!;
  // A boss in its fight with its ring locked about the rider, as tests/app/flow.test.ts lays one on a state.
  state.boss = { stage: 'fight', ring: { x: state.rider.pos.x, y: state.rider.pos.y, r: ONE_L, locked: true }, last: false } as unknown as State['boss'];
  const ids = state.build.weapons.map((slot) => slot.item);
  state.stats.damageByWeapon = Object.fromEntries(ids.map((id) => [id, DEALT]));
  return { core, ids };
}

/** The carried file of the screen that stands, bound by the call ./helpers `composedAs` makes (what that helper lays besides, the page's own file of the packs and the room under a banner of the save, is not said again here), with the form the page gives or with none. */
function laid(core: Core, withForm: boolean): LayoutFile {
  const screen = core.screen();
  const scale = textScales().find((s) => pctOf(s) === core.store.textSizePct()) ?? textScales()[0]!;
  const family = core.layout().family;
  const own = layoutFile(screen.id, screen.moment ?? screen.id, family, scale);
  const sibling = (moment: string): LayoutFile | null => { if (!withForm) return null; try { return layoutFile(screen.id, moment, family, scale); } catch { return null; } };
  return bound(screen.id, structuredClone(own), core.state(), core.ui(), !core.fixed(), sibling, core.view());
}

describe('row O1687 at the page: a defeat inside a boss\'s ring shows each weapon\'s picture and its damage a second', () => {
  const seen: string[] = [];
  afterAll(() => { console.log(`ring rows at the page:\n${seen.join('\n')}`); });
  for (const window of WINDOWS) for (const scale of textScales()) {
    it(`${window}, Text ${pctOf(scale)}: the ring's Defeat stands; every weapon carried has a row with its own picture and a damage a second, and the picture is composed; with no form at hand, no picture`, () => {
      const { core, ids } = fallenInARing(window, scale);
      expect(core.store.textSizePct()).toBe(pctOf(scale));
      expect(core.screen()).toEqual(DEFEAT);
      expect(ids.length, 'the ride carried a weapon').toBeGreaterThan(0);

      // The form the page asks for is a file of the same family and Text size.
      expect(() => layoutFile(DEFEAT.id, ROWS_FORM, core.layout().family, scale), 'the form of the rows').not.toThrow();

      const rows = rowsShown(laid(core, true).elements);
      expect(rows.length, 'a row a weapon').toBe(ids.length);
      const pictures = rows.map((row) => artIn(row)?.picture ?? null);
      expect([...pictures].sort(), 'each row its weapon\'s own picture').toEqual(ids.map((id) => composedPicture(id)).sort());
      for (const row of rows) {
        const rate = rateIn(row);
        expect(rate, `${row.name}: a damage a second`).toBeDefined();
        expect(typeof rate!.vars?.dps, `${row.name}: its figure is said`).toBe('string');
        expect(rate!.vars!.dps, `${row.name}: its figure is said`).not.toBe('');
      }

      // As the page composes it: each weapon's picture is an item of the screen, by its address in the site, in
      // sight as the screen opens or, where the file lays the rows in a list that scrolls (the phones' `results
      // list`), with that list moved to its end.
      const rest = composed(core);
      const ends = Object.fromEntries(rest.scrolls.filter((sc) => sc.over > 0).map((sc) => [sc.name, sc.over]));
      const addressesOf = (items: Item[]): (string | undefined)[] => items.map((item) => (item.kind === 'text' ? undefined : item.art?.address));
      const inSight = [...addressesOf(rest.items), ...addressesOf(composed(core, ends).items)];
      for (const id of ids) expect(inSight, `${id}: its picture composed`).toContain(itemAddress(id));
      seen.push(`${window} Text ${pctOf(scale)}: ${ids.length} rows; ${ids.filter((id) => addressesOf(rest.items).includes(itemAddress(id))).length} of ${ids.length} pictures in sight as the screen opens; lists that scroll: ${Object.keys(ends).join(', ') || 'none'}`);

      // THE CONTROL: with no form at hand the rows stand as the ring's file has them.
      const bare = rowsShown(laid(core, false).elements);
      expect(bare.length, 'the control lays the same rows').toBe(ids.length);
      expect(bare.filter((row) => artIn(row) !== undefined), 'the control holds no picture').toEqual([]);
    }, RING_ROWS_MS);
  }
});
