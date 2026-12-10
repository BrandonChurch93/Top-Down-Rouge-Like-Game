// THE NAME OF A LINE A CHEST'S ROW LAYS FOR ITS RANK (work/OWED.md O2546: "a number is read off a card's raw
// words by a typed pattern in src/ui/binders/chest.ts ... which falls back to a typed number").
//
// WHAT STOOD: a card named the lines it lays by the figure at the end of its rank words' name, read by a pattern
// typed in the binder, counted on from it, and from a typed one where the name ends in no figure. The data names
// no such number (the data's builder's list of Dec 9, 2026: "the figure at the end of a word's name", NOT DONE on
// his side): it is no number of the game, it is a way of naming, and a line of the list is already named with no
// figure at all (by its row and its key).
//
// THE RULE HELD HERE, on the file as the page binds it, in the four windows at every Text size, for a chest of
// every count the data gives it, every place a rank, of every weapon of the pool and every relic at every rank:
// (1) every line a reward's row lays for its rank is named by its row's own name, whole, and its own key;
// (2) no two lines of one row bear one name.
// No number of the game and no word of it is typed: the counts are the data's, the names are the file's own.
import '../fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../../config/showcase.json';
import { relics, settingNumber, settings } from '../../../src/data/index';
import { ALWAYS_OPEN } from '../../../src/sim/cards/pool';
import type { ChestOverlay, ChestSource } from '../../../src/sim/contract/index';
import { KEY_RANK, rewardRows } from '../../../src/ui/binders/chest';
import { bound } from '../../../src/ui/bound';
import { chestFile, pctOf } from '../../../src/ui/chest-extras';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { textScales } from '../../../src/ui/window-rule';
import { layoutFile, makeCore } from '../../app/helpers';
import { G2_READS_FILES_MS } from './g2-kit';

/** One rank, one row: a count. */
const STEP = 1;
const [X, Y, W, H] = [0, 1, 2, 3] as const;
const sized = showcase.windows as unknown as Record<string, { width?: number } | string>;
const WINDOWS = Object.keys(sized).filter((name) => typeof sized[name] === 'object');
/** What a chest may rank: the weapons of every run's pool and the relics, in the data's order. */
const ITEMS: readonly string[] = [...ALWAYS_OPEN, ...Object.keys(relics.items)];
const CAP = settingNumber('rank_cap');
const COUNTS = Object.keys(settings.chest_odds.value as Record<string, number>).map(Number).sort((a, b) => a - b);
const SOURCES: ChestSource[] = ['war', 'elite'];
const kids = (el: LayoutElement): LayoutElement[] => el.children ?? [];

/** Every element with its box on the page: its own box moved by what holds it. */
interface Placed { el: LayoutElement; box: number[]; holder: LayoutElement | null; shown: boolean }
function placed(list: LayoutElement[], at: readonly [number, number] = [0, 0], holder: LayoutElement | null = null, shown = true): Placed[] {
  return list.flatMap((el) => {
    const b = el.box ?? [0, 0, 0, 0];
    const box = [b[X]! + at[0], b[Y]! + at[1], b[W]!, b[H]!];
    const seen = shown && el.hidden !== true;
    return [{ el, box, holder, shown: seen }, ...placed(kids(el), [box[X]!, box[Y]!], el, seen)];
  });
}

/** The file composed for a chest whose every place gives `items` their rank `rank`, and the page as it is bound. */
function pages(window: string, scale: number, source: ChestSource, items: readonly string[], rank: number): { file: LayoutFile; laid: LayoutFile; moment: string } {
  const core = makeCore(window);
  core.setTextSize(pctOf(scale));
  core.act('menu.title.ride');
  core.step();
  const state = core.state()!;
  const id = state.field.chests.length;
  state.field.chests.push({ id, pos: { ...state.rider.pos }, source, baseGold: settingNumber('war_chest_gold'), opened: false, touched: true });
  const places: ChestOverlay['places'] = items.map((item) => ({ kind: 'rank' as const, item, rank, gold: 0 }));
  state.run.overlay = { kind: 'chest', chestId: id, stage: 'summary', count: items.length, choices: [], places, redraws: 0, inputFrom: state.run.gateTick };
  const screen = core.screen();
  const family = core.layout().family;
  const sibling = (moment: string): LayoutFile | null => { try { return layoutFile(screen.id, moment, family, scale); } catch { return null; } };
  const file = layoutFile(screen.id, screen.moment!, family, scale);
  // As the page takes it: with Redraw and the overflow's note from the files that hold them (src/ui/chest-extras.ts).
  const taken = chestFile(file, state, (moment, at) => layoutFile(screen.id, moment, family, at))!;
  return { file, laid: bound(screen.id, taken, state, core.ui(), true, sibling, core.view()), moment: screen.moment! };
}

describe('the name of a line a chest\'s row lays for its rank', () => {
  it.each(WINDOWS)('%s: each line is named by its row and its key, and no two lines of a row bear one name', (window) => {
    const faults: string[] = [];
    let lines = 0;
    for (const scale of textScales()) for (const source of SOURCES) for (const countOf of COUNTS) for (let rank = STEP; rank <= CAP; rank += STEP) for (let from = 0; from < ITEMS.length; from += countOf) {
      const items = ITEMS.slice(from, from + countOf);
      if (items.length < countOf) continue;
      const { file, laid, moment } = pages(window, scale, source, items, rank);
      const where = `${window} Text ${pctOf(scale)}, a chest of ${countOf} places by "${source}" at rank ${rank}, on ${moment}`;
      const named = rewardRows(file.elements).map((row) => row.name);
      for (const { el: row, shown } of placed(laid.elements)) {
        if (!shown || !named.includes(row.name) || !placed(kids(row)).some((p) => p.el.text_key === KEY_RANK)) continue;
        const said = kids(row).filter((k) => k.hidden !== true && k.text_key !== undefined && k.text_key !== KEY_RANK);
        for (const line of said) {
          lines += STEP;
          if (line.name !== `${row.name} ${line.text_key}`) faults.push(`${where}: in "${row.name}" the line of ${line.text_key} is named "${line.name}"`);
        }
        const names = said.map((k) => k.name);
        const twice = names.filter((name, at) => names.indexOf(name) !== at);
        if (twice.length > 0) faults.push(`${where}: in "${row.name}" ${twice.length} lines bear a name borne before ("${twice[0]}")`);
      }
    }
    console.log(`the names of a row's lines, ${window}: ${lines} lines, ${faults.length} faults`);
    expect(lines).toBeGreaterThan(0);
    expect(faults.length, faults.slice(0, 14).join('\n')).toBe(0);
  }, G2_READS_FILES_MS);
});
