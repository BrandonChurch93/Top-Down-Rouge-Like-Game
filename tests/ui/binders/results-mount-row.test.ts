// The mount's row in the list Damage by weapon of Victory and of Defeat says that it is the mount's (the lead's
// order of Dec 6, 2026, 7:54 AM MT, row (2): "THE RESULTS' "Damage by weapon" LIST CARRIES THE MOUNT'S ROW";
// the data builder's key `run.result.damage_mount`, its blank filled with the word of the line's element,
// `card.element.<line>`, both read by their keys).
// THE FAULT: the row of a mutation line read the element's word alone ("the row's NAME ... should say it is the
// mount's", the lead's ruling of 7:25 AM MT, (a)).
// Held here, on the binder as the page calls it, in every carried file of the two screens (a defeat inside a
// ring with its form at hand), with every line of the data in the rows beside the ride's weapon: the row's name
// is the key's words with the line's element; it stands on the lines its box holds, in a box as high as they
// ask, no piece of it wider than the box (all six words, not the longest alone: the data builder's note).
// NOT HELD HERE: the element's mark in the picture's place (the kit's carry row first).
// No number of the game is typed: the damage is the test's own digits.
import '../fit/limit-loop';
import { beforeAll, describe, expect, it } from 'vitest';
import { makeCore, WINDOW_NAMES } from '../../app/helpers';
import { dataTableIds } from '../../../src/data/index';
import { mutationId } from '../../../src/sim/weapons/frame';
import { each, kids } from '../../../src/ui/bind';
import { bind as bindResults, screens } from '../../../src/ui/binders/results';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { needOf, over, widestPiece, widths } from '../../../src/ui/own-words';
import { words } from '../../../src/ui/words';
import { carried, G2_READS_FILES_MS } from './g2-kit';

const RING = 'defeat_boss_ring';
const ROWS_FORM = 'defeat_standard';
const MOUNT = 'run.result.damage_mount';
const END = ['pause', 'run.pause.leave', 'run.pause.leave_end_btn', 'run.pause.leave_end_btn'];
const [W, H] = [2, 3] as const;
const NEAR = 1e-6;
/** The test's own damage: every line the same, the weapon one more (it stands first). */
const DEALT = Number('123');

const isRow = (el: LayoutElement): boolean => /^damage row [^,]*$/.test(el.name) && kids(el).length > 0;
const rowsOf = (elements: LayoutElement[]): LayoutElement[] => [...each(elements)].filter(isRow);
const nameIn = (row: LayoutElement): LayoutElement | undefined => kids(row).find((k) => /^damage name /.test(k.name));

describe('Victory and Defeat: the mount\'s row says that it is the mount\'s', () => {
  beforeAll(async () => { await widths(); }, G2_READS_FILES_MS);

  it('the row of every line of the data reads the key\'s words with the line\'s element, on the lines its box holds, in every carried file of the two screens', () => {
    const core = makeCore(WINDOW_NAMES[0]!);
    core.act('menu.title.ride');
    core.step();
    for (const id of END) { core.act(id); core.step(); }
    const state = structuredClone(core.state()!);
    const ui = core.ui();
    expect(state.run.end).not.toBeNull();
    const weapon = state.build.weapons[0]!.item;
    const lines = dataTableIds('mutations');
    expect(lines.length).toBeGreaterThan(1);
    const all = screens.flatMap((screen) => carried(screen).map((c) => ({ screen, ...c })));
    const formOf = (family: string, size: string): LayoutFile | null => all.find((c) => c.moment === ROWS_FORM && c.family === family && c.size === size)?.file ?? null;
    const faults: string[] = [];
    const seen = new Set<string>();
    let files = 0, rowsHeld = 0, twoLines = 0;
    for (const { screen, name, moment, family, size, file } of all) {
      const places = rowsOf(file.elements).length;
      if (places < 2) continue;
      files += 1;
      const form = moment === RING ? formOf(family, size) : null;
      for (let from = 0; from < lines.length; from += places - 1) {
        const some = lines.slice(from, from + places - 1);
        state.stats.damageByWeapon = Object.fromEntries([[weapon, DEALT + 1], ...some.map((line) => [mutationId(line), DEALT] as [string, number])]);
        const elements = structuredClone(file.elements);
        bindResults(elements, { screen, state, ui, file, ...(form === null ? {} : { sibling: (m: string) => (m === ROWS_FORM ? form : null) }) });
        const rows = rowsOf(elements).filter((row) => row.hidden !== true);
        expect(rows.length, name).toBe(some.length + 1);
        // The lines stand under the weapon in the order of their ids (the binder's rule of equal damage).
        [...some].sort((a, b) => (mutationId(a) < mutationId(b) ? -1 : 1)).forEach((line, i) => {
          const title = nameIn(rows[i + 1]!)!;
          const want = words(MOUNT, { element: words(`card.element.${line}`) });
          const at = `${name}: ${line}`;
          rowsHeld += 1;
          seen.add(line);
          if (title.text !== want) { faults.push(`${at}: the row reads ${title.text}, the key's words are ${want}`); return; }
          const asks = needOf(title, file)!;
          if (asks.lines > 1) twoLines += 1;
          if (asks.lines > (title.lines ?? 1)) faults.push(`${at}: the name asks ${asks.lines} lines and is told ${title.lines ?? 1}`);
          if (asks.height > title.box![H]! + NEAR) faults.push(`${at}: the name asks ${asks.height} of height in a box of ${title.box![H]}`);
          if (over(widestPiece(title, file)!, title.box![W]!)) faults.push(`${at}: the name's widest piece ${widestPiece(title, file)!.toFixed(2)} in a box of ${title.box![W]}`);
        });
      }
    }
    console.log(`mount row: ${files} files, ${rowsHeld} rows of ${seen.size} lines, ${twoLines} names on more lines than one; ${faults.length} faults${faults.length > 0 ? `; the first: ${faults.slice(0, 3).join(' | ')}` : ''}`);
    expect(seen.size).toBe(lines.length);
    expect(faults).toEqual([]);
  }, G2_READS_FILES_MS);
});
