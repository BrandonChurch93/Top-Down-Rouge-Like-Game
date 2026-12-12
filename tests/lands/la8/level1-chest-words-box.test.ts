// THE CHEST'S SHOW A FIRST RIDE OF LEVEL 1 MEETS (`chest`), IN THE FOUR WINDOWS AT EACH TEXT SIZE: NO WORD OF IT
// NEEDS MORE HEIGHT THAN ITS OWN BOX, ON ANY STEP FROM THE CHEST'S OPENING TO ITS COLLECT.
// The keeper's lot PW of Dec 11, 2026, 11:59 PM MT: "THE SAME JUDGE (a word that needs more height than its own
// box, tests/ui/fit/measure.ts on the file bound as the page binds it) ON THE SCREENS A FIRST RIDE OF LEVEL 1
// MEETS, which are yours: the level-up hand of cards ... and the chest's show, four windows, Text 100, 125 and
// 150." The hand is ./level1-hand-words-box.test.ts.
//
// WHAT MAIN HOLDS ALREADY, and what it does not. tests/ui/fit.test.ts judges the words the carried files of the
// chest hold themselves (their samples), never a file bound to a ride. tests/app/chest-show/ holds the show's
// words as the app hands them on (its step, its part, its count), no box of a word. No test of main lays the
// measure's own judge on the chest's files bound to a chest; this file does.
//
// WHAT IS READ, on the page's core. A chest of an elite is dropped under the rider on the first step of a ride
// from the Title of a new save (by this test's hand, through the rules' own door `chests.drop`, as
// tests/app/chest-show/words.test.ts drops its own); the opening, the places, the show the app counts and the
// summary are the rules' and the app's. The first chest of a first run holds the data's own count of places
// (exact-rules D2). The ride is stepped as the page steps it, and on every step the chest stands the file the
// page lays (`Core.screen`; the summary's foot borrowed as the page borrows it, src/ui/chest-extras.ts
// `chestFile`) is bound as the page binds it (src/ui/bound.ts `bound`; the frame a fade goes to as well,
// `Core.fading`) and every shown word of it judged in its own box (tests/ui/fit/measure.ts `judge`).
// (1) THE CHEST OF THE RIDE AS IT IS (the starter alone): the whole show with no press, the summary, Collect;
//     and once more with Skip pressed as soon as the show takes it.
// (2) EVERY ITEM THE RIDE CAN CARRY, AT EVERY RANK A CHEST CAN GIVE IT: the build laid by hand on the first
//     step, before the drop, so that the rules themselves draw the places. For each item of the ride's pool
//     (src/sim/cards/hand.ts `poolOf`) the item is carried at a rank and is the one legal target (the starter
//     beside it is banished, as a player may banish a carried item: no rank of it is given), so the places are
//     its next ranks in order and, past the cap, the overflow's gold; the rank it starts from steps by the
//     chest's count until every rank under the cap has been a place. A bed says itself: the chest opened holds
//     the item's ranks in order, and no change stood ready. These rides are judged on the first and the last
//     step of each stretch of the show (a file laid, a count of places locked), not on every step: inside a
//     stretch the words change by the gold's figure alone, which only grows; every step is (1)'s.
// MORE THAN THE PAGE LAYS: a top piece of a file marked as a stand-in of art is left out over a ride by the
// composer (STATED: tests/app/reveal-stand-ins.test.ts, its head); its words are judged here all the same.
// NOT READ HERE: the pixels (the measure's own breaking of a line is used, not the painter's); the pictures and
// the lights; a chest of another count than the first's, a war chest, a boss's chest; a Redraw (a new save
// holds none); the choice of a change (./change-choice-words-tap.test.ts on its own head); the built page.
// No number of the game is typed: windows, sizes, items, ranks, the count and the gold are the data's.
import '../../ui/fit/limit-loop';
import { beforeAll, describe, expect, it } from 'vitest';
import showcase from '../../../config/showcase.json';
import { createCore } from '../../../src/app/core';
import type { Core } from '../../../src/app/core';
import { settingNumber } from '../../../src/data/index';
import { poolOf } from '../../../src/sim/cards/hand';
import { kindOf } from '../../../src/sim/cards/pool';
import { buildModules } from '../../../src/sim/index';
import type { ChestOverlay, Ctx, Modules, Slot, State } from '../../../src/sim/index';
import { bound } from '../../../src/ui/bound';
import { chestFile, pctOf } from '../../../src/ui/chest-extras';
import type { RunUi, ScreenNow } from '../../../src/ui/flow';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { saidBy, widths } from '../../../src/ui/own-words';
import { textScales } from '../../../src/ui/window-rule';
import { SEED, WINDOW_NAMES, handLimit, layoutFile, windowOf } from '../../app/helpers';
import { judge } from '../../ui/fit/measure';
import { RIDES_LOOP_MS } from '../../ui/fit/patience';

const CHEST = 'chest';
const RIDE = 'menu.title.ride';
const SKIP = 'run.chest.skip';
const COLLECT = 'run.chest.collect';
/** Whose chest is dropped: an elite's, the chest a first level's ride meets. */
const SOURCE = 'elite';
const NONE = [].length;
const ONE = [NONE].length;
/** The windows of the showcase: the rows that hold a size (the file also holds a note). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');

const PARTS = ['first', 'skipped', 'items'] as const;
type Part = typeof PARTS[number];
interface Tally { rides: number; steps: number; binds: number; words: number; low: Map<string, { times: number; first: string }>; moments: Set<string> }
interface Found { family: string; pool: string[]; ranks: Set<string>; overflow: number; astray: string[]; parts: Record<Part, Tally> }
/** A build laid before the drop: the item, the rank it is carried at. */
interface Bed { item: string; rank: number }

/** Every shown element under a list of elements, with the way to it. */
function* shownUnder(elements: LayoutElement[], way: string): Generator<{ el: LayoutElement; way: string }> {
  for (const el of elements) {
    if (el.hidden === true) continue;
    yield { el, way: `${way} / ${el.name}` };
    yield* shownUnder(el.children ?? [], `${way} / ${el.name}`);
  }
}

/** A carried file, read once and handed out new each time (a binder may write on what it is given). */
const READ = new Map<string, string | null>();
function carried(id: string, moment: string, family: string, scale: number): LayoutFile | null {
  const key = `${id} ${moment} ${family} ${scale}`;
  if (!READ.has(key)) { try { READ.set(key, JSON.stringify(layoutFile(id, moment, family, scale))); } catch { READ.set(key, null); } }
  const text = READ.get(key);
  return text === null || text === undefined ? null : JSON.parse(text) as LayoutFile;
}

const chestOf = (state: State | null): ChestOverlay | null => {
  const overlay = state === null ? null : state.run.overlay;
  return overlay !== null && overlay.kind === 'chest' ? overlay : null;
};

/** The rules with a chest dropped under the rider on the first step, the build laid before it where a bed is given. */
function modulesOf(bed: Bed | null): () => Modules {
  return () => {
    const base = buildModules();
    return {
      ...base,
      enemies: {
        ...base.enemies,
        init() {},
        move(state: State, ctx: Ctx) {
          if (state.clock.tick !== ONE) return;
          if (bed !== null) {
            const starter = state.meta.start.loadout.starter;
            const row: Slot = { item: bed.item, rank: bed.rank, form: 'base', since: state.clock.tick, own: {} };
            const weapon = kindOf(bed.item) === 'weapon';
            if (bed.item === starter) state.build.weapons = state.build.weapons.map((s) => (s.item === starter ? { ...s, rank: bed.rank } : s));
            else {
              if (weapon) state.build.weapons = [...state.build.weapons, row]; else state.build.relics = [...state.build.relics, row];
              state.build.banished = [...state.build.banished, starter];
            }
          }
          ctx.modules.chests.drop(state, ctx, { ...state.rider.pos }, SOURCE);
        },
      },
    };
  };
}

/** The screen given, bound as the page binds it, and every shown word of it judged. */
function judged(core: Core, scale: number, screen: ScreenNow, state: State, ui: RunUi, where: string, found: Found, part: Part): void {
  const family = core.layout().family;
  const moment = screen.moment ?? screen.id;
  const own = carried(screen.id, moment, family, scale);
  // The chest's summary takes Redraw and the overflow's note from other carried files, as the page does (tests/app/helpers.ts).
  const file = own === null ? null : screen.id === CHEST ? chestFile(own, state, (other, at) => carried(screen.id, other, family, at)) : own;
  if (file === null) { found.astray.push(`${part}: ${where}: ${JSON.stringify(screen)} has no file`); return; }
  const made = bound(screen.id, file, state, ui, !core.fixed(), (other) => carried(screen.id, other, family, scale), core.view());
  const tally = found.parts[part];
  tally.binds += ONE;
  tally.moments.add(`${screen.id}/${moment}`);
  for (const { el, way } of shownUnder(made.elements, `${screen.id}/${moment}`)) {
    const said = saidBy(el);
    if (said === '' || el.box === undefined || el.size === undefined) continue;
    tally.words += ONE;
    const j = judge(el, made, said);
    if (j.fits) continue;
    const key = `${way}: \`${said}\` takes ${j.used} lines (${j.allowed} allowed) in a box ${j.roomW.toFixed(ONE)} by ${j.roomH.toFixed(ONE)}: ${Math.max(NONE, j.overX).toFixed(ONE)} too wide, ${Math.max(NONE, j.overY).toFixed(ONE)} too high`;
    const had = tally.low.get(key);
    if (had === undefined) tally.low.set(key, { times: ONE, first: where }); else had.times += ONE;
  }
}

/** What a chest held as it opened. */
interface Opened { count: number; places: string[]; choices: number; pool: string[] }

/** The stretch of the show a step stands in: the file laid, the rules' stage, the places locked, the frame a fade goes to. Words change inside a stretch by the gold's figure alone, which only grows. */
function stretchOf(core: Core): string {
  const screen = core.screen();
  const show = core.ui().chestShow;
  const fade = core.fading();
  return JSON.stringify([screen.id, screen.moment, chestOf(core.state())?.stage, show?.part, show?.locked, show?.place, fade === null ? null : [fade.screen.id, fade.screen.moment]]);
}

/**
 * One ride from the Title to the Collect of its chest: `at(core, n)` is called on every step the chest stands,
 * before the step's press. `skip`: Skip is pressed on every step of the show until the show takes it. Returns
 * the chest as it opened, or null with a line of what stood where none opened or the chest never left.
 */
function walk(window: string, scale: number, bed: Bed | null, skip: boolean, at: (core: Core, n: number) => void): Opened | string {
  const core = createCore({ window: windowOf(window), seed: SEED, modules: modulesOf(bed) });
  core.setTextSize(pctOf(scale));
  core.act(RIDE);
  for (let n = NONE; n < handLimit() && chestOf(core.state()) === null; n += ONE) core.step();
  const opened = chestOf(core.state());
  if (opened === null) return `no chest opened: ${JSON.stringify(core.screen())}`;
  const told: Opened = { count: opened.count, places: opened.places.map((p) => (p.kind === 'rank' ? `${p.item} ${p.rank}` : p.kind)), choices: opened.choices.length, pool: poolOf(core.state()!) };
  let n = NONE;
  for (; n < handLimit() && chestOf(core.state()) !== null; n += ONE) {
    at(core, n);
    if (chestOf(core.state())!.stage === 'summary') core.act(COLLECT);
    else if (skip) core.act(SKIP);
    core.step();
  }
  return chestOf(core.state()) === null ? told : `the chest still stands after ${n} steps: ${JSON.stringify(core.screen())}`;
}

/**
 * A ride judged. `every`: on every step. Else on the first and the last step of each stretch of the show
 * (`stretchOf`): the ride is walked once to find those steps and once more, the same ride step for step (the
 * page's loop holds no chance of its own), to judge on them; a second walk that stood elsewhere is said.
 */
function ride(window: string, scale: number, bed: Bed | null, skip: boolean, every: boolean, where: string, found: Found, part: Part): Opened | null {
  const stretches: string[] = [];
  if (!every) {
    const first = walk(window, scale, bed, skip, (core) => { stretches.push(stretchOf(core)); });
    if (typeof first === 'string') { found.astray.push(`${part}: ${where}: ${first}`); return null; }
  }
  const tally = found.parts[part];
  const told = walk(window, scale, bed, skip, (core, n) => {
    found.family = core.layout().family;
    tally.steps += ONE;
    if (!every) {
      const stands = stretchOf(core);
      if (stands !== stretches[n]) { found.astray.push(`${part}: ${where}; step ${n}: the second walk stands on ${stands}, the first stood on ${stretches[n]}`); return; }
      if (stands === stretches[n - ONE] && stands === stretches[n + ONE]) return;
    }
    judged(core, scale, core.screen(), core.state()!, core.ui(), `${where}; step ${n}`, found, part);
    const fade = core.fading();
    if (fade !== null) judged(core, scale, fade.screen, fade.state, fade.ui, `${where}; step ${n}, the frame the fade goes to`, found, part);
  });
  if (typeof told === 'string') { found.astray.push(`${part}: ${where}: ${told}`); return null; }
  tally.rides += ONE;
  return told;
}

const FOUND = new Map<string, Found>();
function read(window: string, scale: number): Found {
  const key = `${window} ${scale}`;
  const had = FOUND.get(key);
  if (had !== undefined) return had;
  const tally = (): Tally => ({ rides: NONE, steps: NONE, binds: NONE, words: NONE, low: new Map(), moments: new Set() });
  const found: Found = { family: '', pool: [], ranks: new Set(), overflow: NONE, astray: [], parts: Object.fromEntries(PARTS.map((part) => [part, tally()])) as Record<Part, Tally> };
  FOUND.set(key, found);

  // (1) The chest of the ride as it is: the whole show, and the show skipped.
  const first = ride(window, scale, null, false, true, 'the ride as it is', found, 'first');
  ride(window, scale, null, true, true, 'the ride as it is, Skip pressed', found, 'skipped');
  if (first === null) return found;
  if (first.count !== settingNumber('first_chest_rank_count')) found.astray.push(`the first chest holds ${first.count} places`);
  found.pool = first.pool;

  // (2) Every item the ride can carry, at every rank a chest can give it.
  const cap = settingNumber('rank_cap');
  for (const item of found.pool) for (let rank = ONE; rank < cap; rank += first.count) {
    const where = `${item} carried at rank ${rank}`;
    const got = ride(window, scale, { item, rank }, false, false, where, found, 'items');
    if (got === null) continue;
    // The bed says itself: the places are the item's next ranks in order, then the overflow's gold; no change stood ready.
    const want = got.places.map((_, at) => (rank + at + ONE <= cap ? `${item} ${rank + at + ONE}` : 'gold'));
    const have = got.places;
    if (got.choices !== NONE || JSON.stringify(have) !== JSON.stringify(want)) { found.astray.push(`${where}: the chest holds ${have.join(', ')} with ${got.choices} changes ready`); continue; }
    for (const place of have) if (place === 'gold') found.overflow += ONE; else found.ranks.add(place);
  }
  return found;
}

// The table of the faces' widths has come before a chest is bound: the binders lay their words by it, and the
// page lays a screen again when it comes (src/ui/own-words.ts `widths`, `widthsOwed`).
beforeAll(() => widths());

/** The words of a part that need more than their box, each once, with how often and where first. */
const lowOf = (tally: Tally): string[] => [...tally.low].map(([line, { times, first }]) => `${line} [${times} times; first: ${first}]`);

describe.each(WINDOWS)('the chest\'s show of a first ride of Level 1, every word in its own box: %s', (window) => {
  describe.each(textScales())('Text %s', (scale) => {
    it('the beds prove themselves: a chest opens on every ride, holds what the bed says, and is collected; every rank under the cap and the overflow are met', () => {
      const found = read(window, scale);
      expect(found.astray).toEqual([]);
      expect(found.pool.length).toBeGreaterThan(NONE);
      // Every item at every rank a chest can give: from the second to the cap.
      expect(found.ranks.size).toBe(found.pool.length * (settingNumber('rank_cap') - ONE));
      expect(found.overflow).toBeGreaterThan(NONE);
      for (const part of PARTS) expect([part, found.parts[part].words > NONE, found.parts[part].moments.size > ONE]).toEqual([part, true, true]);
    }, RIDES_LOOP_MS);

    it('THE CHEST OF THE RIDE AS IT IS: every step of the whole show, the summary, to its Collect', () => {
      expect(lowOf(read(window, scale).parts.first)).toEqual([]);
    }, RIDES_LOOP_MS);

    it('the same chest with Skip pressed as soon as the show takes it', () => {
      expect(lowOf(read(window, scale).parts.skipped)).toEqual([]);
    }, RIDES_LOOP_MS);

    it('every item of the ride\'s pool at every rank a chest can give it, and the overflow\'s gold', () => {
      expect(lowOf(read(window, scale).parts.items)).toEqual([]);
    }, RIDES_LOOP_MS);
  });
});
