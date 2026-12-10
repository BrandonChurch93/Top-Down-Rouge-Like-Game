// THE POINTED RULE IS LAID FROM THE KIT (the look sample, Borderland Keep level 1: the lines chest 281 and
// defeat 98 of research/round7/compose/STAND-INS.md Part 2; the kit builder's word to G2 of Dec 9, 2026, 2:13 PM
// MT, by the lead's words of Dec 4, 2026, 7:47 and 7:57 AM MT, kept in the kit's rows `divider.arm` and
// `divider.star`: "offer the whole divider as three parts in one box, the star at the box's height, each arm
// laid ALONG to the box's end at the thickness the box's height gives it, so the rule fills its box's width and
// never stands taller than it"; "the arm a plate, the star a piece, the whole laid arm, star, arm mirrored").
// The carried files hold the pointed rule's stand-in in two forms: an element of the kit's first `divider`
// (its row says `fault`), and a holder of two hairlines by code with a diamond of `pips` between them.
// THE MENUS (the keeper's row O2373: thirty screens still laid the rule by code; the lead's ruling s2p: "each
// binder calls it once"): the thirteen menus of MENUS below are held with the four, each file bound as the road
// binds a file with no view told. The Title is not among them yet: its binder is moved by an unlanded head.
// Held here, on every carried file of the screens G2 binds, bound as the page binds it:
//   1. NO STAND-IN IS LEFT: no element names the part `divider`, and no holder is two hairlines and a diamond.
//   2. EACH IS THE KIT'S THREE PARTS in the rule's own box: an arm from the box's left end to the star, the
//      star in the middle at the box's height and of its picture's own shape, the same arm mirrored from the
//      star to the right end; the three abut and fill the box's width, none taller than it.
// No number of the game is typed: the star's shape is the kit's register's own.
import '../fit/limit-loop';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import type { ChestPlace, Modules, Sim } from '../../../src/sim/index';
import type { BindContext, BinderModule } from '../../../src/ui/bind';
import { each, kids } from '../../../src/ui/bind';
import * as abandonConfirm from '../../../src/ui/binders/abandon_confirm';
import * as buyConfirm from '../../../src/ui/binders/buy_confirm';
import { bind as bindChest, chestOf, rewardRows, screens as chestScreens } from '../../../src/ui/binders/chest';
import * as landView from '../../../src/ui/binders/land_view';
import * as loadout from '../../../src/ui/binders/loadout';
import * as mainMenu from '../../../src/ui/binders/main_menu';
import * as mountWon from '../../../src/ui/binders/mount_won';
import * as outfitter from '../../../src/ui/binders/outfitter';
import { bind as bindPause, screens as pauseScreens } from '../../../src/ui/binders/pause';
import * as refundConfirm from '../../../src/ui/binders/refund_confirm';
import * as remapKeys from '../../../src/ui/binders/remap_keys';
import { bind as bindResults, screens as resultScreens } from '../../../src/ui/binders/results';
import { bind as bindSettings, screens as settingsScreens } from '../../../src/ui/binders/settings';
import * as stable from '../../../src/ui/binders/stable';
import * as store from '../../../src/ui/binders/store';
import * as upgrades from '../../../src/ui/binders/upgrades';
import * as worldMap from '../../../src/ui/binders/world_map';
import { freshRunUi } from '../../../src/ui/flow';
import { COMMITTED } from '../../../src/ui/kit-register';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { widths } from '../../../src/ui/own-words';
import { makeCore, toDefeat, WINDOW_NAMES } from '../../app/helpers';
import { carried, G2_READS_FILES_MS } from './g2-kit';
import type { Carried } from './g2-kit';

vi.setConfig({ testTimeout: G2_READS_FILES_MS });

/** The kit's names: the first divider (its row says `fault`), the pointed rule's arm and star, the diamond's piece. */
const [FAULTY, ARM, STAR, PIPS] = ['divider', 'divider.arm', 'divider.star', 'pips'] as const;
const DIAMOND = /diamond/;
const MIRRORED = 'h';
const FIRST = 1;
const SEED = 1;
const [X, Y, W, H] = [0, 1, 2, 3] as const;
/** Less than this of a unit of the layout is the arithmetic's own. */
const HAIR = 1e-3;
/** How many faults a red test shows of all it found. */
const SHOWN = 12;

/** The menus whose binders lay the rule (row O2373), each bound as the road binds a file with no view told. */
const MENUS: readonly BinderModule[] = [abandonConfirm, buyConfirm, landView, loadout, mainMenu, mountWon, outfitter, refundConfirm, remapKeys, stable, store, upgrades, worldMap];

const isFaulty = (el: LayoutElement): boolean => el.part === FAULTY;
const isLine = (el: LayoutElement): boolean => el.fill !== undefined && el.part === undefined && kids(el).length === 0 && el.text === undefined && el.text_key === undefined;
/** A holder of two hairlines by code and one diamond of `pips`, and nothing else. */
function isByCode(el: LayoutElement): boolean {
  const all = kids(el);
  const diamonds = all.filter((k) => k.part === PIPS && DIAMOND.test(k.state ?? ''));
  const rest = all.filter((k) => !diamonds.includes(k));
  return diamonds.length === FIRST && rest.length === FIRST + FIRST && rest.every(isLine);
}
const isPointed = (el: LayoutElement): boolean => kids(el).some((k) => k.part === ARM || k.part === STAR);

/** A first ride whose first tick drops a chest under the rider: the rules open it (tests/ui/binders/chest-tile.test.ts). */
function firstChest(): Sim {
  const base = buildModules();
  const modules: Modules = {
    ...base,
    enemies: { ...base.enemies, init() {}, move(state, ctx) { if (state.clock.tick === FIRST) ctx.modules.chests.drop(state, ctx, { ...state.rider.pos }, 'elite'); } },
  };
  const sim = createSim(firstRideStart(), SEED, 'computer', modules);
  const wait = (): void => { for (let o = sim.state.run.overlay; o !== null && sim.state.run.gateTick < o.inputFrom; o = sim.state.run.overlay) sim.step([]); };
  while (sim.state.run.overlay === null) sim.step([]);
  wait();
  if (chestOf(sim.state)?.stage === 'reveal') { sim.step([{ type: 'skip' }]); wait(); }
  return sim;
}

interface Bound { at: string; was: number; elements: LayoutElement[] }
const standIns = (elements: LayoutElement[]): number => [...each(elements)].filter((el) => isFaulty(el) || isByCode(el)).length;
const at = (screen: string, c: Carried): string => `${screen} ${c.moment} ${c.family}${c.size}`;

/** Every carried file of the screens G2 binds, bound as the page binds it. */
function boundAll(): Bound[] {
  const out: Bound[] = [];
  // The chest: a rank of the first place's item on every row the file holds.
  const sim = firstChest();
  for (const screen of chestScreens) for (const c of carried(screen)) {
    const state = structuredClone(sim.state);
    const overlay = chestOf(state)!;
    const pattern = overlay.places.find((p) => p.kind === 'rank') ?? overlay.places[0]!;
    const elements = structuredClone(c.file.elements);
    overlay.places = Array.from({ length: Math.max(FIRST, rewardRows(elements).length) }, (): ChestPlace => ({ ...pattern }));
    overlay.count = overlay.places.length;
    bindChest(elements, { screen, state, ui: freshRunUi(), file: c.file });
    out.push({ at: at(screen, c), was: standIns(c.file.elements), elements });
  }
  // The results: a ride that ended in a defeat.
  const ended = makeCore(WINDOW_NAMES[0]!);
  ended.act('menu.title.ride');
  ended.step();
  toDefeat(ended);
  for (const screen of resultScreens) {
    const files = carried(screen);
    for (const c of files) {
      const elements = structuredClone(c.file.elements);
      const sibling = (moment: string): LayoutFile | null => files.find((o) => o.moment === moment && o.family === c.family && o.size === c.size)?.file ?? null;
      bindResults(elements, { screen, state: structuredClone(ended.state()!), ui: ended.ui(), file: c.file, sibling });
      out.push({ at: at(screen, c), was: standIns(c.file.elements), elements });
    }
  }
  // Pause and the prompts over it: a ride that is paused.
  const paused = makeCore(WINDOW_NAMES[0]!);
  paused.act('menu.title.ride');
  paused.step();
  paused.act('pause');
  paused.step();
  for (const screen of pauseScreens) for (const c of carried(screen)) {
    const elements = structuredClone(c.file.elements);
    bindPause(elements, { screen, state: structuredClone(paused.state()!), ui: paused.ui(), file: c.file });
    out.push({ at: at(screen, c), was: standIns(c.file.elements), elements });
  }
  // Settings: as the road binds a file with no view told.
  for (const screen of settingsScreens) {
    const files = carried(screen);
    for (const c of files) {
      const elements = structuredClone(c.file.elements);
      const sibling = (moment: string): LayoutFile | null => files.find((o) => o.moment === moment && o.family === c.family && o.size === c.size)?.file ?? null;
      bindSettings(elements, { screen, state: null, ui: freshRunUi(), file: { ...c.file, elements }, sibling } as BindContext);
      out.push({ at: at(screen, c), was: standIns(c.file.elements), elements });
    }
  }
  // The menus: as the road binds a file with no view told.
  for (const menu of MENUS) for (const screen of menu.screens) {
    const files = carried(screen);
    for (const c of files) {
      const elements = structuredClone(c.file.elements);
      const sibling = (moment: string): LayoutFile | null => files.find((o) => o.moment === moment && o.family === c.family && o.size === c.size)?.file ?? null;
      menu.bind(elements, { screen, state: null, ui: freshRunUi(), file: { ...c.file, elements }, sibling } as BindContext);
      out.push({ at: at(screen, c), was: standIns(c.file.elements), elements });
    }
  }
  return out;
}
let kept: Bound[] | null = null;
const bound = (): Bound[] => (kept ??= boundAll());

describe('the pointed rule is laid from the kit on the screens G2 binds', () => {
  beforeAll(async () => { await widths(); });

  it('the kit and the carried files give what this file reads: the arm a plate, the star a piece, and rules that stand in', () => {
    expect(COMMITTED.parts[ARM]?.kind).toBe('plate');
    expect(COMMITTED.parts[STAR]?.kind).toBe('piece');
    const all = bound();
    for (const screens of [chestScreens, resultScreens, pauseScreens, settingsScreens, ...MENUS.map((menu) => menu.screens)]) expect(all.some((b) => screens.some((s) => b.at.startsWith(`${s} `)) && b.was > 0), screens.join(', ')).toBe(true);
  });

  it('NO STAND-IN IS LEFT: no element names the first divider, no holder is two hairlines and a diamond', () => {
    const faults: string[] = [];
    let files = 0, rules = 0;
    for (const b of bound()) {
      if (b.was === 0) continue;
      files++;
      rules += b.was;
      const left = [...each(b.elements)].filter((el) => isFaulty(el) || isByCode(el));
      if (left.length > 0) faults.push(`${b.at}: ${left.length} of ${b.was} (${left[0]!.name})`);
    }
    console.log(`the pointed rule: ${files} files hold ${rules} rules that stand in; ${faults.length} files keep one bound`);
    expect(faults.length).toBe(0);
    expect(faults.slice(0, SHOWN)).toEqual([]);
  });

  it('EACH IS THE KIT\'S THREE PARTS in the rule\'s own box: arm, star, arm mirrored, abutting, the box\'s width and height', () => {
    const [starW, starH] = COMMITTED.parts[STAR]!.size;
    const faults: string[] = [];
    let seen = 0;
    for (const b of bound()) {
      const pointed = [...each(b.elements)].filter(isPointed);
      if (b.was > 0 && pointed.length === 0) faults.push(`${b.at}: no pointed rule at all`);
      for (const rule of pointed) {
        seen++;
        const say = (what: string): void => { faults.push(`${b.at}, ${rule.name}: ${what}`); };
        const [w, h] = [rule.box![W]!, rule.box![H]!];
        const parts = kids(rule);
        if (rule.part !== undefined || rule.fill !== undefined) say('the holder is drawn itself');
        if (parts.length !== FIRST + FIRST + FIRST) { say(`holds ${parts.length} parts`); continue; }
        const [left, star, right] = parts as [LayoutElement, LayoutElement, LayoutElement];
        if (left.part !== ARM || star.part !== STAR || right.part !== ARM) say(`is ${parts.map((p) => p.part).join(', ')}`);
        if (left.flip !== undefined || star.flip !== undefined || right.flip !== MIRRORED) say('the right arm alone is not the mirrored one');
        if (parts.some((p) => Math.abs(p.box![Y]!) > HAIR || Math.abs(p.box![H]! - h) > HAIR)) say('a part is not of the box\'s height');
        if (Math.abs(star.box![W]! / star.box![H]! - starW / starH) > HAIR) say('the star is not of its picture\'s shape');
        if (Math.abs(star.box![X]! + star.box![W]! / (FIRST + FIRST) - w / (FIRST + FIRST)) > HAIR) say('the star is not in the middle');
        if (Math.abs(left.box![X]!) > HAIR || Math.abs(left.box![X]! + left.box![W]! - star.box![X]!) > HAIR) say('the left arm does not run from the box\'s end to the star');
        if (Math.abs(right.box![X]! - star.box![X]! - star.box![W]!) > HAIR || Math.abs(right.box![X]! + right.box![W]! - w) > HAIR) say('the right arm does not run from the star to the box\'s end');
        if (!(left.box![W]! > 0)) say('an arm has no length');
      }
    }
    console.log(`the pointed rule: ${seen} laid`);
    expect(faults.length).toBe(0);
    expect(faults.slice(0, SHOWN)).toEqual([]);
  });
});
