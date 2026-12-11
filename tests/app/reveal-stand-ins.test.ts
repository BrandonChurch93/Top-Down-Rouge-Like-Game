// THE STAND-IN BOXES OF THE REVEAL ARE NOT LAID IN A RIDE (the row O1601 of the keeper's list: "The composed
// files of the reveal of an evolution and of a fusion hold three placeholders, a box of purple with a bright
// rim round the card, and no binder hides them"; "whether a player meets them is not shown by a still in my
// hands"; seen by the readers on stills of the walk, which composes a file with no ride under it).
//
// A HOLDING TEST, green as main stands, written at the keeper's yes of Dec 10, 2026, 8:30 AM MT: it gives the
// row a test to name and holds what is built, no more. What is built (src/ui/compose.ts, the composer's rule of
// a ground over a ride, by the app's builder's PICK written there: "A placeholder of a painting or of an effect
// (a filled box with its words, a picture's layer) keeps the ground's transform and is left out over a ride as
// built: what stands in its place is the paintings' and the effects' row"): a top piece of a file that is
// marked `bleed` and holds children is left out when a ride is under the screen, and the reveal is shown in a
// ride alone (a chest's change).
//
// HELD: (1) THE FILES: every carried file of the two screens, in every family and at every Text size: each
// piece named as a stand-in, composed alone, lays something with no ride under it (the control: the stand-in
// is a thing the composer can lay, and the whole file lays it there) and nothing with a ride under it, alone
// or in its whole file. (2) THE APP: a real ride with a chest dropped under the rider, the change chosen by
// the app's own controls (as tests/app/reveal.test.ts makes its chest, whose making this file repeats), in
// each window: at every step of the reveal the page as the app composes it holds nothing of what the
// stand-ins of the moment's file lay.
// NOT HELD: what a player sees where the box stood (the effect itself is the effects' row), and a page: this
// is the composer's list, not a picture. NOT SEEN on a page by me.
// No name, no colour and no number of the game is typed: the stand-ins are found by the word the files name
// them with, and told apart from the rest by what the composer lays of them alone.
import '../ui/fit/limit-loop';
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import type { Core } from '../../src/app/core';
import { fusions, settingNumber, weapons } from '../../src/data/index';
import { ALWAYS_OPEN, partnerRelic } from '../../src/sim/cards/pool';
import { buildModules, ticksOf } from '../../src/sim/index';
import type { Ctx, DataId, Modules, Recipe, State } from '../../src/sim/index';
import { chestOf } from '../../src/ui/binders/chest';
import { MOMENTS as EVOLUTION } from '../../src/ui/binders/evolution';
import { MOMENTS as FUSED, SKIP } from '../../src/ui/binders/fusion';
import { compose } from '../../src/ui/compose';
import type { Item } from '../../src/ui/compose';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { layoutWindow } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { composed, handLimit, layoutFile, makeCore, windowOf, WINDOW_NAMES } from './helpers';

const FIRST = 1;
const CAP = settingNumber('rank_cap');
const FUSION = Object.keys(fusions).find((id) => fusions[id]!.parents.every((p) => ALWAYS_OPEN.includes(p)))!;
const [PARENT_A, PARENT_B] = fusions[FUSION]!.parents as [DataId, DataId];
const EVOLVED: DataId = weapons[PARENT_A]!.armoury['Evolved ID']!;
const EVOLVE: Recipe = { into: EVOLVED, kind: 'evolve', from: [PARENT_A, partnerRelic(PARENT_A)] };
const FUSE: Recipe = { into: FUSION, kind: 'fuse', from: [PARENT_A, PARENT_B] };
/** The settings of the moments that pass by themselves, in their order (kit/addenda/012 rule 9). */
const LENGTHS = ['transformation.moment_1_s', 'transformation.moment_2_s', 'transformation.moment_3_s'] as const;
const KINDS = [
  { name: 'an evolution', recipe: EVOLVE, screen: 'evolution', moments: EVOLUTION as readonly string[] },
  { name: 'a fusion', recipe: FUSE, screen: 'fusion', moments: FUSED as readonly string[] },
];
/** The windows of the showcase that are windows (the file holds a note beside them). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');

/** The word the composed files name a stand-in with, at the head of its name. */
const STAND_IN = /^PLACEHOLDER\b/;
const standIns = (file: LayoutFile): LayoutElement[] => file.elements.filter((el) => STAND_IN.test(el.name ?? ''));
/**
 * An item as its own line. A face is the whole item, its place with it. A word is the item less its place: the
 * composer sets a word in its room by the whole file's words (MEASURED: the stand-in's word of the upright
 * phone's first moment lies some px higher in its whole file than laid alone), so a word is known by what it
 * says and how it is set, wherever it lies. A word of the page that says and is set as a stand-in's word is
 * taken for it: the test then fails aloud, never passes in silence.
 */
const lineOf = (item: Item): string => JSON.stringify(item.kind === 'text' ? { ...item, rect: undefined } : item);
/** What the composer lays of a file, each item as its own line, with a ride under the screen or with none. */
function laid(file: LayoutFile, lay: ReturnType<typeof layoutWindow>, deviceScale: number, overScene: boolean): string[] {
  return compose(file, lay, { overScene, words, nameOf, deviceScale }).items.map(lineOf);
}
/** The file with one piece of it alone. */
const alone = (file: LayoutFile, el: LayoutElement): LayoutFile => ({ ...file, elements: [el] });

/** The rules of the game, with one ready recipe and an elite's chest dropped under the rider at the first tick (reveal.test.ts). */
function modulesOf(recipe: Recipe): () => Modules {
  return () => {
    const base = buildModules();
    return {
      ...base,
      weapons: { ...base.weapons, readyRecipes: () => [structuredClone(recipe)] },
      enemies: {
        ...base.enemies,
        init() {},
        move(state: State, ctx: Ctx) {
          if (state.clock.tick !== FIRST) return;
          for (const parent of [PARENT_A, PARENT_B]) {
            for (let r = state.build.weapons.find((s) => s.item === parent)?.rank ?? 0; r < CAP; r++) ctx.modules.cards.grant(state, ctx, parent);
            ctx.modules.cards.grant(state, ctx, partnerRelic(parent));
          }
          ctx.modules.chests.drop(state, ctx, { ...state.rider.pos }, 'elite');
        },
      },
    };
  };
}
/** A ride of a window whose chest's one change is chosen: the step that takes the choice is taken (reveal.test.ts). */
function chosen(window: string, recipe: Recipe): Core {
  const core = makeCore(window, undefined, modulesOf(recipe));
  if (core.options().quickChests) core.setQuickChests(false);
  core.act('menu.title.ride');
  for (let n = 0; n < handLimit() && core.screen().id !== 'evolve_fuse_choice'; n++) {
    if (core.screen().id === 'chest') core.act(SKIP);
    core.step();
  }
  expect(core.screen().id).toBe('evolve_fuse_choice');
  for (let n = 0; n < handLimit(); n++) {
    const overlay = core.state()!.run.overlay;
    if (overlay === null || core.state()!.run.gateTick >= overlay.inputFrom) break;
    core.step();
  }
  expect(core.act('card:0')).toBe('input');
  core.step();
  expect(chestOf(core.state()!)!.places[0]).toMatchObject({ kind: recipe.kind, item: recipe.into });
  return core;
}

describe('the stand-in boxes of the reveal of an evolution and of a fusion (O1601)', () => {
  it('THE FILES: every stand-in of every carried file is a thing the composer lays with no ride under the screen, and leaves out, alone and in its file, with a ride under it', () => {
    let files = 0;
    let pieces = 0;
    const faults: string[] = [];
    for (const { screen } of KINDS) {
      const folder = new URL(`../../src/ui/layouts/${screen}/`, import.meta.url);
      for (const name of readdirSync(folder).filter((n) => n.endsWith('.json')).sort()) {
        const file = JSON.parse(readFileSync(new URL(name, folder), 'utf8')) as LayoutFile;
        const boxes = standIns(file);
        if (boxes.length === 0) continue;
        files += 1;
        // The window of the family the file is laid for: the first of the showcase's of that family.
        const window = WINDOWS.map(windowOf).find((w) => layoutWindow(w).family === file.shape);
        if (window === undefined) { faults.push(`${name}: no window of the showcase is of the family ${file.shape}`); continue; }
        const lay = layoutWindow(window);
        const whole = { none: new Set(laid(file, lay, window.deviceScale, false)), ride: new Set(laid(file, lay, window.deviceScale, true)) };
        for (const el of boxes) {
          pieces += 1;
          const own = laid(alone(file, el), lay, window.deviceScale, false);
          if (own.length === 0) faults.push(`${name}, ${el.name}: laid as nothing with no ride under it (no control)`);
          if (!own.every((item) => whole.none.has(item))) faults.push(`${name}, ${el.name}: its whole file with no ride under it does not lay what it lays alone (no control)`);
          const over = laid(alone(file, el), lay, window.deviceScale, true);
          if (over.length > 0) faults.push(`${name}, ${el.name}: ${over.length} items laid alone with a ride under it`);
          const kept = own.filter((item) => whole.ride.has(item));
          if (kept.length > 0) faults.push(`${name}, ${el.name}: ${kept.length} of its ${own.length} items laid by its file with a ride under it`);
        }
      }
    }
    console.log(`the reveal's stand-ins: ${pieces} pieces in ${files} carried files of ${KINDS.map((k) => k.screen).join(' and ')}`);
    expect(faults).toEqual([]);
    // The row stands on files that hold them: the day the files hold none this test has nothing to hold and says so.
    expect(pieces).toBeGreaterThan(0);
  });

  for (const window of WINDOWS) {
    for (const { name, recipe, screen, moments } of KINDS) {
      it(`THE APP, ${window}, ${name}: at every step of the reveal the page as the app composes it lays nothing of the stand-ins of the moment's file`, () => {
        const core = chosen(window, recipe);
        const lay = core.layout();
        const scale = core.window().deviceScale;
        const length = LENGTHS.map((key) => ticksOf(core.data.number(key))).reduce((a, b) => a + b, 0);
        /** What the stand-ins of a moment's file lay with no ride under them, read once a moment. */
        const owed = new Map<string, string[]>();
        const looked = new Map<string, number>();
        const faults: string[] = [];
        // Every step of the three moments that pass by themselves, and the card at rest after them.
        for (let n = 0; n <= length + FIRST; n++) {
          const at = core.screen();
          if (at.id === screen) {
            const moment = at.moment!;
            if (!owed.has(moment)) {
              const file = layoutFile(screen, moment, lay.family);
              owed.set(moment, standIns(file).flatMap((el) => laid(alone(file, el), lay, scale, false)));
            }
            looked.set(moment, (looked.get(moment) ?? 0) + 1);
            expect(core.state(), 'the reveal stands in a ride').not.toBeNull();
            const page = new Set(composed(core).items.map(lineOf));
            const met = owed.get(moment)!.filter((item) => page.has(item));
            if (met.length > 0 && faults.length < moments.length) faults.push(`${moment}, look ${looked.get(moment)}: ${met.length} items of its stand-ins are laid: ${met[0]!.slice(0, 200)}`);
          }
          core.step();
        }
        console.log(`${window}, ${name}: ${[...looked].map(([moment, n]) => `${moment} ${n} looks, ${owed.get(moment)!.length} items its stand-ins lay with no ride under them`).join('; ')}`);
        expect(faults).toEqual([]);
        // Every moment of the screen was looked at, and a moment whose file holds a stand-in was among them.
        expect([...looked.keys()].sort()).toEqual([...moments].sort());
        expect([...owed.values()].some((items) => items.length > 0)).toBe(true);
      });
    }
  }
});
