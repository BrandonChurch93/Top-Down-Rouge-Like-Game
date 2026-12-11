// The box of Damage by weapon holds its rows where the two stand in one list that scrolls (row O3042: Victory
// and Defeat in the room under the save's banner; game-plan/SCREENS-run.md l.868, "Damage by weapon ... with
// per-weapon total damage and DPS").
// THE FAULT, met on the built page (the iPad, a defeat inside a ring under the storage's banner, Text 125 and
// 150, the list at its end): the rows shown asked more height than the file's rows of dashes (a name on two
// lines, the damage under the name), the binder made the rows' holder as high as its rows and left the box
// behind them as the file laid it: the box's foot crossed a row and the last row stood under the box, outside
// it. With fewer rows than the file lays the box stood empty under the last.
// Held here, on the binder as the page calls it, in every carried file of the two screens whose own list holds
// both the box and the rows (a defeat inside a ring with its form at hand), with one row, two, and as many as
// the file lays, the rows under the first being lines of the data (the longest names a row shows): every row
// shown stands whole inside the box, and the box's foot is as far under the last row shown as the file lays it
// under its rows. Where the binder takes the rows into a window of their own (the two boxes side by side, the
// box on the page behind the window) the two boxes end on one line, as the file lays them: counted, and fewer
// than the looks.
// No number of the game is typed: the damage is the test's own digits.
import '../fit/limit-loop';
import { beforeAll, describe, expect, it } from 'vitest';
import { makeCore, WINDOW_NAMES, toDefeat } from '../../app/helpers';
import { dataTableIds } from '../../../src/data/index';
import { mutationId } from '../../../src/sim/weapons/frame';
import { kids } from '../../../src/ui/bind';
import { bind as bindResults, screens } from '../../../src/ui/binders/results';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { widths } from '../../../src/ui/own-words';
import { carried, G2_READS_FILES_MS, calmOf, inRoomOf } from './g2-kit';

const RING = 'defeat_boss_ring';
const ROWS_FORM = 'defeat_standard';
const [NONE, ONE] = [[].length, [null].length];
const [Y, H] = [ONE, ONE + ONE + ONE];
const NEAR = 1e-6;
/** The test's own damage: every line the same, the weapon one more (it stands first). */
const DEALT = Number('12345');

const isRow = (el: LayoutElement): boolean => /^damage row [^,]*$/.test(el.name) && kids(el).length > NONE;
const isBox = (el: LayoutElement): boolean => /^damage box /.test(el.name);
const footOf = (el: LayoutElement): number => el.box![Y]! + el.box![H]!;

/** The list of a file that holds both the damage's box and the holder of its rows, side by side: the box, the holder. */
function boxAndRows(list: LayoutElement[]): { box: LayoutElement; holder: LayoutElement } | null {
  const box = list.find(isBox);
  const holder = list.find((el) => kids(el).some(isRow));
  if (box?.box !== undefined && holder?.box !== undefined) return { box, holder };
  for (const el of list) { const found = boxAndRows(kids(el)); if (found !== null) return found; }
  return null;
}
const isGold = (el: LayoutElement): boolean => /^gold box /.test(el.name);
/** The foot of the first thing a list holds that answers `is`, on the page. */
function footOnPage(list: LayoutElement[], is: (el: LayoutElement) => boolean, y = NONE): number | null {
  for (const el of list) {
    if (el.box === undefined) continue;
    if (is(el)) return y + footOf(el);
    const found = footOnPage(kids(el), is, y + el.box[Y]!);
    if (found !== null) return found;
  }
  return null;
}
/** Whether a window that scrolls holds them: a list that cuts what passes its foot. */
function inWindow(list: LayoutElement[], want: LayoutElement, cut = false): boolean {
  return list.some((el) => (el === want ? cut : inWindow(kids(el), want, cut || el.clip !== undefined)));
}

describe('Victory and Defeat: the box of Damage by weapon holds its rows in a list that scrolls', () => {
  beforeAll(async () => { await widths(); }, G2_READS_FILES_MS);

  it('every row shown stands whole inside the box, the box\'s foot as far under the last as the file lays it, in every carried file whose list holds both', () => {
    const core = makeCore(WINDOW_NAMES[NONE]!);
    core.act('menu.title.ride');
    core.step();
    toDefeat(core);
    const state = structuredClone(core.state()!);
    const ui = core.ui();
    expect(state.run.end).not.toBeNull();
    const weapon = state.build.weapons[NONE]!.item;
    const lines = dataTableIds('mutations');
    const all = screens.flatMap((screen) => carried(screen).map((c) => ({ screen, ...c })));
    const formOf = (family: string, size: string, like: string): LayoutFile | null => all.find((c) => c.moment === inRoomOf(like, ROWS_FORM) && c.family === family && c.size === size)?.file ?? null;
    const faults: string[] = [];
    let files = NONE, looks = NONE, apart = NONE;
    for (const { screen, name, moment, family, size, file } of all) {
      const laid = boxAndRows(file.elements);
      if (laid === null || !inWindow(file.elements, laid.box)) continue;
      const places = kids(laid.holder).filter(isRow).length;
      const under = footOf(laid.box) - footOf(laid.holder);
      files += ONE;
      const form = calmOf(moment) === RING ? formOf(family, size, moment) : null;
      for (const shown of new Set([ONE, ONE + ONE, Math.min(places, lines.length + ONE)])) {
        state.stats.damageByWeapon = Object.fromEntries([[weapon, DEALT + ONE], ...lines.slice(NONE, shown - ONE).map((line) => [mutationId(line), DEALT] as [string, number])]);
        const elements = structuredClone(file.elements);
        bindResults(elements, { screen, state, ui, file, ...(form === null ? {} : { sibling: (m: string) => (m === ROWS_FORM ? form : null) }) });
        const now = boxAndRows(elements);
        const at = `${name}, ${shown} rows`;
        looks += ONE;
        // The binder took the rows into a window of their own, the box on the page behind it, beside the gold's.
        if (now === null) {
          apart += ONE;
          const [gold, damage] = [footOnPage(elements, isGold), footOnPage(elements, isBox)];
          if (gold === null || damage === null || Math.abs(gold - damage) > NEAR) faults.push(`${at}: the two boxes side by side end at ${gold} and ${damage}`);
          continue;
        }
        const rows = kids(now.holder).filter((row) => isRow(row) && row.hidden !== true);
        expect(rows.length, at).toBe(shown);
        const [top, foot] = [now.box.box![Y]!, footOf(now.box)];
        const out = rows.filter((row) => now.holder.box![Y]! + row.box![Y]! < top - NEAR || now.holder.box![Y]! + footOf(row) > foot + NEAR);
        const last = now.holder.box![Y]! + footOf(rows[rows.length - ONE]!);
        if (out.length > NONE) faults.push(`${at}: ${out.length} rows pass the box (its foot ${foot}, the last row's ${last})`);
        else if (Math.abs(foot - last - under) > NEAR) faults.push(`${at}: the box's foot stands ${foot - last} under the last row, the file lays ${under}`);
      }
    }
    console.log(`box holds rows: ${files} files, ${looks} looks, ${apart} of them with the rows in a window of their own; ${faults.length} faults${faults.length > NONE ? `; the first: ${faults.slice(NONE, ONE + ONE + ONE).join(' | ')}` : ''}`);
    expect(files).toBeGreaterThan(NONE);
    expect(looks).toBeGreaterThan(apart);
    expect(faults).toEqual([]);
  }, G2_READS_FILES_MS);
});
