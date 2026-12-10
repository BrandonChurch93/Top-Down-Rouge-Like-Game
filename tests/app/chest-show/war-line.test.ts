// THE WAR CHEST'S LINE, ON A WAR CHEST OF EVERY COUNT. Found on the built page by
// tests/app/chest-show/states-check.mjs (Dec 9, 2026: the ride LA1.3 seed 4, its sixth chest, the caught
// Runner's, three places): the summary showed the chest's whole gold and no line of the war chest.
//
// THE PLAN: game-plan/GAME-PLAN-text.md l.207, `run.chest.war_gold`: "One line under the chest summary's gold
// number, only for a war chest"; game-plan/LEAD-RULINGS.md l.479, LR356: "Each extra is told once, where it
// arises ... a war chest by one line", and why: "the player who caught a Runner sees what the catch paid";
// l.653, LR494 (2)(d): the line "stands on a dark pill just over" the gold block. No line of the plan keeps it
// to a chest of five, and a war chest holds three places 85 times in 100 (`war_chest_odds`).
// THE GAME AS FOUND: the pill stood on the files of the chest of the most places alone (chest_war_chest), so a
// war chest of fewer places was laid on a summary that held none. It stood here as the expected fail CP1 (the
// keeper's row O2534).
// CURED by the second screens' helper in 5293cdbed7e9a6d037231dff05575458553f1762 (`summaryForm` of
// src/ui/binders/chest.ts gives every chest whose source is war the file chest_war_chest; his own test is
// tests/ui/binders/chest-war-line.test.ts). The mark and its row came out over that sha (Dec 10, 2026; the
// lead's order of 1:08 AM MT), and this file now holds the line plainly, as the page's ride asks it.
//
// The chest is laid on the state by hand, as tests/ui/binders/chest_five.test.ts lays its own: no ride drops a
// war chest under Node without the Runner's whole fight. Every expectation is read from the state, the data or
// the words; no number of the game is typed.
import { describe, expect, it } from 'vitest';
import showcase from '../../../config/showcase.json';
import type { Core } from '../../../src/app/core';
import { relics, settingNumber, warChestOdds } from '../../../src/data/index';
import type { ChestOverlay, State } from '../../../src/sim/contract/index';
import { count } from '../../../src/ui/bind';
import { credited, mostPlaces } from '../../../src/ui/binders/chest';
import { words } from '../../../src/ui/words';
import { composed, makeCore } from '../helpers';
import { RIDES_REAL_LOOP_MS } from './patience';

/** One rank: a count. */
const STEP = 1;
const sized = showcase.windows as unknown as Record<string, { width?: number } | string>;
const WINDOWS = Object.keys(sized).filter((name) => typeof sized[name] === 'object');
const RELICS = Object.keys(relics.items);
/** The counts a war chest may hold under the most places a chest holds: the counts whose summary is no file of five. */
const SMALLER = warChestOdds().map((o) => o.items).filter((items) => items < mostPlaces());

/** A ride with a war chest open at its summary: so many places, each a rank of a relic of its own, its gold the war chest's. */
function warChest(window: string, places: number): { core: Core; state: State } {
  const core = makeCore(window);
  core.act('menu.title.ride');
  core.step();
  const state = core.state()!;
  const id = state.field.chests.length;
  state.field.chests.push({ id, pos: { ...state.rider.pos }, source: 'war', baseGold: settingNumber('war_chest_gold'), opened: true, touched: false });
  const overlay: ChestOverlay = {
    kind: 'chest', chestId: id, stage: 'summary', count: places, choices: [],
    places: RELICS.slice(0, places).map((item) => ({ kind: 'rank' as const, item, rank: STEP, gold: 0 })),
    redraws: 0, inputFrom: state.run.gateTick,
  };
  state.run.overlay = overlay;
  return { core, state };
}
const texts = (core: Core): string[] => composed(core).items.flatMap((item) => (item.kind === 'text' ? [item.text] : []));
const line = (state: State): string => words('run.chest.war_gold', { amount: count(credited(state, settingNumber('war_chest_gold'))) });

describe('the war chest\'s line on a war chest of fewer places than the most', () => {
  it('the data holds such a war chest, and its summary is laid here as the page lays it: the gold figure and Collect stand', () => {
    expect(SMALLER.length).toBeGreaterThan(0);
    for (const window of WINDOWS) {
      for (const places of SMALLER) {
        const { core, state } = warChest(window, places);
        expect(core.screen().id, `${window}, ${places} places`).toBe('chest');
        expect(texts(core), `${window}, ${places} places`).toContain(words('run.chest.gold', { amount: count(credited(state, settingNumber('war_chest_gold'))) }));
        expect(texts(core), `${window}, ${places} places`).toContain(words('run.chest.collect'));
      }
    }
  }, RIDES_REAL_LOOP_MS);

  it('a war chest of fewer places than the most shows the war chest\'s line once, in every window (game-plan/GAME-PLAN-text.md l.207, game-plan/LEAD-RULINGS.md l.479 LR356, l.653 LR494 (2)(d))', () => {
    for (const window of WINDOWS) {
      for (const places of SMALLER) {
        const { core, state } = warChest(window, places);
        expect(texts(core).filter((text) => text === line(state)), `${window}, ${places} places`).toEqual([line(state)]);
      }
    }
  }, RIDES_REAL_LOOP_MS);
});
