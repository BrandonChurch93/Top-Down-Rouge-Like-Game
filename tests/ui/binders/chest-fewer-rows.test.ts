// A CHEST THAT SHOWS FEWER ROWS THAN ITS FILE HOLDS (found by me on the stills of row CP1, Dec 9, 2026: a war
// chest of three places on the war chest's file, which is composed for five).
//
// THE RULES, research/round7/compose/look/chest/RULES.md:
// l.102, rule 13: "The three wide shapes: one row; on the iPad and the computer two rows, the lower centred".
// l.105, rule 16: "One line for each position that ranks [...] The panel is as high as its lines ask and
// stands centred in its room."
// l.126, rule 37: "never a bare band under the last whole row".
//
// WHAT STOOD: the binder shows a file's rows by the rewards and hides the others where they are. Three cards of
// five stood at the left of the row with two cards' room bare at the right; three lines of five stood in a
// frame as high as five, the room of two lines bare under the last.
//
// THE RULE HELD HERE, on the file as the page binds it, in the four windows at every Text size, for a chest of
// every count the data gives it with every count of ranks from one up:
// (1) the cards shown of a row of the file stand centred where the file's whole row is centred, to the half
//     of a unit;
// (2) a list's frame (or its window) keeps under its last line shown no more than it keeps over its first.
// No number of the game is typed: the counts are the data's, the rows are the file's own.
import '../fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../../config/showcase.json';
import { relics, settingNumber, settings } from '../../../src/data/index';
import type { ChestOverlay, ChestSource } from '../../../src/sim/contract/index';
import { rewardRows } from '../../../src/ui/binders/chest';
import { bound } from '../../../src/ui/bound';
import { chestFile, pctOf } from '../../../src/ui/chest-extras';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { textScales } from '../../../src/ui/window-rule';
import { layoutFile, makeCore } from '../../app/helpers';
import { G2_READS_FILES_MS } from './g2-kit';

/** One rank, one row: a count. */
const STEP = 1;
/** Half of a span; the half of a unit the layouts are laid on. */
const HALF = 2;
const GRAIN = STEP / HALF;
const [X, Y, W, H] = [0, 1, 2, 3] as const;
const sized = showcase.windows as unknown as Record<string, { width?: number } | string>;
const WINDOWS = Object.keys(sized).filter((name) => typeof sized[name] === 'object');
const RELICS = Object.keys(relics.items);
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
const isWindow = (el: LayoutElement | null): boolean => el !== null && el.clip !== undefined && el.clip !== false;

/** The file composed for a chest of `countOf` places of which `rows` give a rank, and the page as it is bound. */
function pages(window: string, scale: number, source: ChestSource, rows: number, countOf: number): { file: LayoutFile; laid: LayoutFile; moment: string } {
  const core = makeCore(window);
  core.setTextSize(pctOf(scale));
  core.act('menu.title.ride');
  core.step();
  const state = core.state()!;
  const id = state.field.chests.length;
  state.field.chests.push({ id, pos: { ...state.rider.pos }, source, baseGold: settingNumber('war_chest_gold'), opened: false, touched: true });
  const paid = settingNumber('chest_overflow_gold');
  const places: ChestOverlay['places'] = Array.from({ length: countOf }, (_, i) => (i < rows ? { kind: 'rank' as const, item: RELICS[i]!, rank: STEP, gold: 0 } : { kind: 'gold' as const, item: null, rank: 0, gold: paid }));
  state.run.overlay = { kind: 'chest', chestId: id, stage: 'summary', count: countOf, choices: [], places, redraws: 0, inputFrom: state.run.gateTick };
  const screen = core.screen();
  const family = core.layout().family;
  const sibling = (moment: string): LayoutFile | null => { try { return layoutFile(screen.id, moment, family, scale); } catch { return null; } };
  const file = layoutFile(screen.id, screen.moment!, family, scale);
  // As the page takes it: with Redraw and the overflow's note from the files that hold them (src/ui/chest-extras.ts).
  const taken = chestFile(file, state, (moment, at) => layoutFile(screen.id, moment, family, at))!;
  return { file, laid: bound(screen.id, taken, state, core.ui(), true, sibling, core.view()), moment: screen.moment! };
}

/** What the walk of a window weighed: its faults, its rows of cards, its lists, and the files of cards it met. */
interface Walk { faults: string[]; cards: number; lists: number; cardFiles: number }

describe('a chest that shows fewer rows than its file holds', () => {
  /** The walk of a window, kept: a window is walked once, whichever case asks it first. */
  const walks = new Map<string, Walk>();
  const walk = (window: string): Walk => {
    const kept = walks.get(window);
    if (kept !== undefined) return kept;
    const faults: string[] = [];
    let cards = 0;
    let lists = 0;
    let cardFiles = 0;
    for (const scale of textScales()) for (const source of SOURCES) for (const countOf of COUNTS) for (let rows = STEP; rows <= countOf; rows += STEP) {
      const { file, laid, moment } = pages(window, scale, source, rows, countOf);
      const names = rewardRows(file.elements).map((row) => row.name);
      if (rows >= names.length) continue;
      const before = placed(file.elements).filter((p) => names.includes(p.el.name) && kids(p.el).length > 0 && rewardRows([p.el]).length > 0);
      const after = placed(laid.elements).filter((p) => names.slice(0, rows).includes(p.el.name) && p.shown && p.holder?.name !== p.el.name);
      const where = `${window} Text ${pctOf(scale)}, a chest of ${countOf} places by "${source}", ${rows} with a rank, on ${moment}`;
      if (after.length !== rows) { faults.push(`${where}: ${after.length} rows are shown, not ${rows}`); continue; }
      const list = before.every((p) => p.holder !== null && p.el.part === undefined);
      if (!list) {
        cardFiles += STEP;
        // The file's rows of cards, by their tops; the cards shown of each, by their names.
        const tops = [...new Set(before.map((p) => p.box[Y]!))];
        for (const top of tops) {
          const row = before.filter((p) => p.box[Y] === top);
          const seen = after.filter((p) => row.some((r) => r.el.name === p.el.name));
          if (seen.length === 0 || seen.length === row.length) continue;
          cards += STEP;
          const mid = (list_: Placed[]): number => (Math.min(...list_.map((p) => p.box[X]!)) + Math.max(...list_.map((p) => p.box[X]! + p.box[W]!))) / HALF;
          const off = mid(seen) - mid(row);
          if (Math.abs(off) > GRAIN) faults.push(`${where}: ${seen.length} cards of a row of ${row.length} stand ${-off} left of the row's middle`);
        }
        continue;
      }
      lists += STEP;
      // The frame: what holds the lines, or the window that holds them, with the note where it stands in the window.
      const first = after[0]!;
      const all = placed(laid.elements);
      const holder = all.find((p) => p.el === first.holder)!;
      const inside = all.filter((p) => p.holder === holder.el && p.shown);
      const over = first.box[Y]! - holder.box[Y]!;
      const under = holder.box[Y]! + holder.box[H]! - Math.max(...inside.map((p) => p.box[Y]! + p.box[H]!));
      if (under > over + GRAIN) faults.push(`${where}: the ${isWindow(holder.el) ? 'window' : 'frame'} keeps ${under} under its last line and ${over} over its first`);
    }
    const walked: Walk = { faults, cards, lists, cardFiles };
    walks.set(window, walked);
    return walked;
  };

  it.each(WINDOWS)('%s: the cards shown of a row stand centred on the file\'s row, and a list, where the window lays one, ends on its last line', (window) => {
    const { faults, cards, lists, cardFiles } = walk(window);
    console.log(`fewer rows than the file's, ${window}: ${cards} rows of cards, ${lists} lists, ${cardFiles} files of cards met, ${faults.length} faults`);
    expect(cards + lists).toBeGreaterThan(0);
    // Rows of cards are weighed where a file of cards is met, and only there: one truth against the other, no ask under an if.
    expect(cards > 0, `${cards} rows of cards weighed, ${cardFiles} files of cards met`).toBe(cardFiles > 0);
    expect(faults.length, faults.slice(0, 14).join('\n')).toBe(0);
  }, G2_READS_FILES_MS);

  it('the sieve of the showcase leaves a window, and among the windows a row of cards and a list are weighed', () => {
    expect(WINDOWS.length, 'the sieve left no window of config/showcase.json: no window is walked').toBeGreaterThan(0);
    const weighed = WINDOWS.map((window) => walk(window));
    expect(weighed.filter((w) => w.cards > 0).length, 'no window weighed a row of cards').toBeGreaterThan(0);
    expect(weighed.filter((w) => w.lists > 0).length, 'no window weighed a list').toBeGreaterThan(0);
  }, G2_READS_FILES_MS * WINDOWS.length);
});
