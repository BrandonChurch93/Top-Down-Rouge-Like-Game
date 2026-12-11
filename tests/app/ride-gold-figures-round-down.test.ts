// OWED O3201 (the keeper's number of 4:24 PM MT, Dec 11, 2026): THE RIDE'S PAGES ROUND THE RIDE'S GOLD TO THE
// NEAREST COIN WHERE THE SETTLEMENT ROUNDS DOWN, SO THE HUD, THE PAUSE AND THE CHEST SUMMARY NAME A COIN THE
// RESULT DOES NOT GIVE (floor reader 7's walks 266 and 267 of that day).
//
// THE RULING ON THE CHEST SUMMARY (the lead's mail fr7r4 (A) of 4:36 PM MT, Dec 11, 2026): "THE CHEST SUMMARY
// ROUNDS DOWN ... no page may show gold that the settlement does not pay. The pick at src/ui/binders/chest.ts
// l.96 to l.97 (the amount shown is what Collect adds to the gold of the HUD) is turned to that amount rounded
// down."
// THE TEST OF MAIN THAT TURNS WITH THE CURE: tests/ui/binders/chest.test.ts l.156 on main c8fa7029 (l.155 on
// the line this file stands on), `expect([...amounts]).toEqual([count(sim.state.gold.collected - before)])`:
// it holds the summary's amount to the NEAREST coin of what Collect credits, and under the ruled figure it is
// red (MEASURED with a stand-in: 1 failed | 7 passed). By the ruling the cure and the turned test are the owner's
// of that file, in one head with the HUD and the Pause.
// SAID PLAINLY, as the ruling asks: with whole figures on both pages the HUD may rise by one coin more than
// the summary named, never by less (two chests of 63.6: each summary "+63", the HUD 63 and then 127).
//
// THE PLAN. game-plan/GAME-PLAN-exact-rules.md l.97, G3: "Apply the land and Gold gain multipliers at earning,
// not again at settlement. Sum exact adjusted amounts and take whole gold only once per settlement line; round a
// partial share down." game-plan/GAME-PLAN-text.md l.46, `{gold}`: "Gold in the wallet or in a run, with
// thousands commas."; l.44, `{hp}`: "rounded down".
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. He has bought ranks of Gold gain. He opens a chest: the summary
// says "+71". The HUD says 71, the Pause says 71. He clears the level: the Result's line of gold collected says
// 70, and 70 is what he is paid. The ride held 70.8: the pages of the ride wrote the nearest coin, the
// settlement took the whole coins.
//
// WHY, by reading. `count` of src/ui/bind.ts is `Math.round`; the HUD (bind.ts, `run.hud.gold`), the Pause's
// stat (src/ui/binders/pause.ts, `run.pause.stat_gold`) and the Chest summary (src/ui/binders/chest.ts,
// `run.chest.gold`) write the ride's gold by it; the Result and the kept share round down (G3). THE CURE IS NOT
// THIS FILE'S AND NOT ITS WRITER'S. This file takes the figure rounded down, G3's own way; if the owner rules
// another figure for a page of the ride, the line of this file that names it turns with his word.
//
// WHAT IS HELD, under Node, on every window:
//   THE CONTROL, green today: with no rank of Gold gain the ride's gold is whole, and the HUD, the Pause and
//     the Chest summary say it.
//   OWED: at the first rank of Gold gain that leaves the gold of one chest nearer the coin above than the coin
//     below, the HUD and the Pause say the whole coins held and not one more, and the Chest summary says the
//     whole coins it credits and not one more.
// NOT HELD: the Result's own lines (walk 267: they round down; tests/ui/binders/results.test.ts is theirs);
// the kept share of the Pause's prompts (rounded down once, walk 267); a ride with many chests; a built page.
// No number of the game is typed: the gold is the data's `chest_gold`, the ranks are the save's own count of
// the row `up_gold`, each figure is the ride's own, each sentence the words' own. What is typed: the ids of the
// road's controls and of the upgrade.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { knownIds } from '../../src/app/save/account';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { settingNumbers } from '../../src/data/index';
import { buildModules } from '../../src/sim/index';
import type { Ctx, Modules, State } from '../../src/sim/index';
import { count } from '../../src/ui/bind';
import { words } from '../../src/ui/words';
import { RIDES_REAL_LOOP_MS } from './hand-head';
import { SEED, WINDOW_NAMES, composed, handLimit, quietField, stepTo, windowOf } from './helpers';

/** This file's own time limit: short rides on each window. */
const GOLD_FIGURES_MS = RIDES_REAL_LOOP_MS;
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const GOLD_GAIN = 'up_gold';
/** The steps a ride is given to open. */
const OPENS = 30;
const HALF = 0.5;

/** A quiet field whose first step gives the ride the data's own least figure of a chest's gold. */
function withGold(): Modules {
  const quiet = quietField();
  const [gold] = settingNumbers('chest_gold');
  return { ...quiet, field: { ...quiet.field, collect: (state, ctx) => { if (state.gold.collected === 0) ctx.modules.field.addGold(state, ctx, gold!, 'coin'); quiet.field.collect(state, ctx); } } };
}
/** The game's own field with no enemy, and a chest under the rider on the first step. */
function withChest(): Modules {
  const base = buildModules();
  return { ...base, enemies: { ...base.enemies, init() {}, move(state: State, ctx: Ctx) { if (state.clock.tick === 1) ctx.modules.chests.drop(state, ctx, { ...state.rider.pos }, 'elite'); } } };
}

const said = (core: Core): string[] => composed(core).items.flatMap((item) => (item.kind === 'text' ? [item.text] : []));
async function riding(window: string, rank: number, modules: () => Modules): Promise<Core> {
  const saves = createSaves({ door: memoryDoor(new Map()) });
  await saves.open();
  if (rank > 0) await saves.changeAccount((draft) => { draft.ranks = { ...draft.ranks, [GOLD_GAIN]: rank }; });
  const core = createCore({ window: windowOf(window), seed: SEED, saves, modules });
  expect(core.act('menu.title.ride')).not.toBe('none');
  core.step();
  return core;
}

/** What the HUD and the Pause said of a ride that holds the gold of one chest, and what it held. */
interface Told { held: number; hud: string[]; pause: string[] }
async function ridden(window: string, rank: number): Promise<Told> {
  const core = await riding(window, rank, withGold);
  for (let n = 0; n < OPENS; n += 1) core.step();
  const held = core.state()!.gold.collected;
  expect(held).toBeGreaterThan(0);
  const hud = said(core);
  expect(core.act('pause')).not.toBe('none');
  stepTo(core, 'pause');
  return { held, hud, pause: said(core) };
}

/** What the Chest summary said, and what its Collect then credited. */
interface Opened { credited: number; summary: string[] }
async function opened(window: string, rank: number): Promise<Opened> {
  const core = await riding(window, rank, withChest);
  const live = (): boolean => composed(core).controls.some((control) => control.id === 'run.chest.collect' && control.enabled);
  const takes = (): boolean => { const run = core.state()!.run; return run.overlay !== null && run.gateTick >= run.overlay.inputFrom; };
  for (let n = 0; n < handLimit() && core.state()!.run.overlay?.kind !== 'chest'; n += 1) { if (takes()) core.act('card:0'); core.step(); }
  for (let n = 0; n < handLimit() && !(live() && takes()); n += 1) core.step();
  const summary = said(core);
  const before = core.state()!.gold.collected;
  expect(core.act('run.chest.collect'), `Collect on ${core.screen().id}/${String(core.screen().moment)}`).not.toBe('none');
  core.step();
  return { credited: core.state()!.gold.collected - before, summary };
}

/** The first rank of Gold gain whose ride holds gold nearer the coin above than the coin below. */
let uneven: Promise<number> | null = null;
function unevenRank(): Promise<number> {
  uneven ??= (async () => {
    const ranks = knownIds().upgrades.get(GOLD_GAIN)!;
    for (let rank = 1; rank <= ranks; rank += 1) {
      const { held } = await ridden(WINDOWS[0]!, rank);
      if (held - Math.floor(held) >= HALF) return rank;
    }
    throw new Error(`No rank of ${GOLD_GAIN} leaves the gold of one chest nearer the coin above: this file's rig holds nothing.`);
  })();
  return uneven;
}
const chestWords = (amount: number): string => words('run.chest.gold', { amount: count(amount) });

describe('the gold the pages of a ride name, and the gold the ride holds (exact rules G3)', () => {
  for (const window of WINDOWS) {
    it(`THE CONTROL: ${window}: no rank of Gold gain: the HUD and the Pause say the gold held`, { timeout: GOLD_FIGURES_MS }, async () => {
      const { held, hud, pause } = await ridden(window, 0);
      expect(Number.isInteger(held)).toBe(true);
      expect(hud).toContain(words('run.hud.gold', { gold: count(held) }));
      expect(pause).toContain(count(held));
    });
    it(`THE CONTROL: ${window}: no rank of Gold gain: the Chest summary says the gold it credits`, { timeout: GOLD_FIGURES_MS }, async () => {
      const { credited, summary } = await opened(window, 0);
      expect(credited).toBeGreaterThan(0);
      expect(Number.isInteger(credited)).toBe(true);
      expect(summary).toContain(chestWords(credited));
    });
    it(`${window}: a rank of Gold gain that leaves a part of a coin: the HUD names the whole coins held, not one more`, { timeout: GOLD_FIGURES_MS }, async () => {
      const { held, hud } = await ridden(window, await unevenRank());
      expect(Math.ceil(held), 'the rig holds whole gold').toBeGreaterThan(Math.floor(held));
      expect(hud, `the ride holds ${held}`).not.toContain(words('run.hud.gold', { gold: count(Math.ceil(held)) }));
      expect(hud, `the ride holds ${held}`).toContain(words('run.hud.gold', { gold: count(Math.floor(held)) }));
    });
    it(`${window}: a rank of Gold gain that leaves a part of a coin: the Pause names the whole coins held, not one more`, { timeout: GOLD_FIGURES_MS }, async () => {
      const { held, pause } = await ridden(window, await unevenRank());
      expect(Math.ceil(held), 'the rig holds whole gold').toBeGreaterThan(Math.floor(held));
      expect(pause, `the ride holds ${held}`).not.toContain(count(Math.ceil(held)));
      expect(pause, `the ride holds ${held}`).toContain(count(Math.floor(held)));
    });
    it(`${window}: a rank of Gold gain that leaves a part of a coin: the Chest summary names the whole coins it credits, not one more`, { timeout: GOLD_FIGURES_MS }, async () => {
      const { credited, summary } = await opened(window, await unevenRank());
      expect(Math.ceil(credited), 'the rig credits whole gold').toBeGreaterThan(Math.floor(credited));
      expect(summary, `the chest credits ${credited}`).not.toContain(chestWords(Math.ceil(credited)));
      expect(summary, `the chest credits ${credited}`).toContain(chestWords(Math.floor(credited)));
    });
  }
});
