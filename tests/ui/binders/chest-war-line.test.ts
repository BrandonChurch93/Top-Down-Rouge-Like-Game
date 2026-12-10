// EVERY WAR CHEST TELLS ITS OWN GOLD (the cards and chests builder's row CP1 of Dec 9, 2026, 11:34 PM MT, named
// mine by the lead's s2ab: "a war chest of 3 places shows no War chest line").
//
// THE PLAN: game-plan/GAME-PLAN-text.md l.207, `run.chest.war_gold`, "War chest: +{amount}": "only for a war
// chest"; game-plan/LEAD-RULINGS.md l.479, LR356: "a war chest by one line [...] A plain chest shows the number
// alone"; LR489 in it: the line "stands on a dark pill centred just over the gold block".
//
// THE CAUSE, READ. One composed file lays the line with its pill, `chest_war_chest`, and the page took it for a
// chest of the MOST places alone (src/ui/binders/chest.ts `summaryForm`, read by src/ui/flow.ts). A war chest
// of fewer places took the summary of a plain chest, which holds no such line.
//
// THE RULE HELD HERE, on the page as the app composes it, in the four windows at every Text size: a war chest
// of every count of places the data gives a chest, whether every place gives a rank, one alone or none (the
// others pay the overflow's gold, as the chests module lays them), shows the line once, with the war chest's
// gold as Collect credits it; a chest of another source of the same places shows it nowhere. No number of the
// game is typed: the counts are the data's (`chest_odds`), the gold the settings'.
import '../fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../../config/showcase.json';
import { relics, settingNumber, settings } from '../../../src/data/index';
import type { ChestOverlay, ChestSource, State } from '../../../src/sim/contract/index';
import { count } from '../../../src/ui/bind';
import { credited } from '../../../src/ui/binders/chest';
import { pctOf } from '../../../src/ui/chest-extras';
import { textScales } from '../../../src/ui/window-rule';
import { words } from '../../../src/ui/words';
import { composed, makeCore } from '../../app/helpers';
import type { Core } from '../../../src/app/core';
import { G2_READS_FILES_MS } from './g2-kit';

/** One rank, one line: a count. */
const STEP = 1;
const sized = showcase.windows as unknown as Record<string, { width?: number } | string>;
const WINDOWS = Object.keys(sized).filter((name) => typeof sized[name] === 'object');
const RELICS = Object.keys(relics.items);
/** The counts of places a chest may hold (game-plan/BALANCE-build.md, the chest's odds), the data's. */
const COUNTS = Object.keys(settings.chest_odds.value as Record<string, number>).map(Number).sort((a, b) => a - b);
const PLAIN: ChestSource = 'elite';
const WAR: ChestSource = 'war';

/** A ride with an open chest of `countOf` places, of which `rows` give a rank and the others pay the overflow's gold, dropped by the source given, at a Text size. */
function withChest(window: string, pct: number, source: ChestSource, rows: number, countOf: number): { core: Core; state: State } {
  const core = makeCore(window);
  core.setTextSize(pct);
  core.act('menu.title.ride');
  core.step();
  const state = core.state()!;
  const id = state.field.chests.length;
  state.field.chests.push({ id, pos: { ...state.rider.pos }, source, baseGold: settingNumber('war_chest_gold'), opened: false, touched: true });
  const paid = settingNumber('chest_overflow_gold');
  const places: ChestOverlay['places'] = Array.from({ length: countOf }, (_, i) => (i < rows ? { kind: 'rank' as const, item: RELICS[i]!, rank: STEP, gold: 0 } : { kind: 'gold' as const, item: null, rank: 0, gold: paid }));
  const overlay: ChestOverlay = { kind: 'chest', chestId: id, stage: 'summary', count: countOf, choices: [], places, redraws: 0, inputFrom: state.run.gateTick };
  state.run.overlay = overlay;
  return { core, state };
}
const texts = (core: Core): string[] => composed(core).items.flatMap((item) => (item.kind === 'text' ? [item.text] : []));

describe('every war chest tells its own gold', () => {
  it.each(WINDOWS)('%s: a war chest of every count of places, at every Text size, shows the line once; a chest of another source shows it nowhere', (window) => {
    const faults: string[] = [];
    let seen = 0;
    for (const pct of textScales().map(pctOf)) for (const countOf of COUNTS) for (const rows of new Set([countOf, STEP, 0])) for (const owned of [false, true]) {
      for (const source of [WAR, PLAIN]) {
        const { core, state } = withChest(window, pct, source, rows, countOf);
        state.meta.start.purchases.chestRedraw = owned;
        if (owned) state.charges.redraw = settingNumber('chest_redraw_charges');
        const line = words('run.chest.war_gold', { amount: count(credited(state, settingNumber('war_chest_gold'))) });
        const times = texts(core).filter((t) => t === line).length;
        const want = source === WAR ? STEP : 0;
        seen += 1;
        if (times !== want) faults.push(`${window} Text ${pct}, a chest of ${countOf} places, ${rows} with a rank, by "${source}", Redraw ${owned ? 'owned' : 'not owned'}, on ${core.screen().moment}: "${line}" stands ${times} times, not ${want}`);
      }
    }
    console.log(`the war chest's line, ${window}: ${seen} chests, ${faults.length} faults`);
    expect(seen).toBeGreaterThan(0);
    expect(faults.length, faults.slice(0, 12).join('\n')).toBe(0);
  }, G2_READS_FILES_MS);
});
