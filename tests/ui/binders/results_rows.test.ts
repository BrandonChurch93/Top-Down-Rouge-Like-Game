// Damage by weapon on the results (src/ui/binders/results.ts): a place of the list is a row, and each weapon of
// the run stands in its own, the most damage first. The lead's look of Dec 3, 2026, 12:14 PM MT at the Victory in
// the upright phone found a pale bar under two weapons' rows: the binder took each row's plate (`damage row plate
// <name>`) for a place, so every second weapon was handed to a plate and never shown, and rows past the first
// stood half bound. Every carried file of the two results is walked; the weapons are the sample's own names'
// count, the damage a count of the test (no number of the game).
import '../fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { makeCore, WINDOW_NAMES } from '../../app/helpers';
import { count, each, kids } from '../../../src/ui/bind';
import { bind as bindResults, screens } from '../../../src/ui/binders/results';
import type { LayoutElement } from '../../../src/ui/layouts';
import type { State } from '../../../src/sim/contract/index';
import { layoutsOf } from '../fit/walk';

const END = ['pause', 'run.pause.leave', 'run.pause.leave_end_btn', 'run.pause.leave_end_btn'];
/** A ride ended by End the run: a state with its end, for the binder. */
function ended(): { state: State; ui: ReturnType<ReturnType<typeof makeCore>['ui']> } {
  const core = makeCore(WINDOW_NAMES[0]!);
  core.act('menu.title.ride');
  core.step();
  for (const id of END) { core.act(id); core.step(); }
  const state = core.state()!;
  expect(state.run.end).not.toBeNull();
  return { state: structuredClone(state), ui: core.ui() };
}
const isRow = (el: LayoutElement): boolean => /^damage row [^,]*$/.test(el.name) && kids(el).length > 0;
const nameOf = (row: LayoutElement): string | undefined => kids(row).find((k) => /^damage name /.test(k.name))?.text;
const damageOf = (row: LayoutElement): string | undefined => kids(row).find((k) => /^damage (?!art |row |name |rule |per second )/.test(k.name) && k.text !== undefined)?.text;

describe('the results: damage by weapon', () => {
  it('every carried file of the results: n weapons fill the first n rows whole, in the order of their damage; the rows after are hidden whole', () => {
    const { state, ui } = ended();
    let files = 0;
    let most = 0;
    let trapped = 0;
    for (const screen of screens) for (const { file, name } of layoutsOf(screen)) {
      const places = [...each(file.elements)].filter(isRow);
      if (places.length === 0) continue;
      files += 1;
      most = Math.max(most, places.length);
      // A row that holds a plate named like a row: the trap. Some files' rows hold one, some none.
      if (places.some((row) => kids(row).some((k) => /^damage row plate /.test(k.name)))) trapped += 1;
      for (let n = 0; n <= places.length; n++) {
        // n weapons, each with its own damage: the first named deals the least, so the order is turned.
        const ids = Array.from({ length: n }, (_, i) => `weapon_${i}`);
        state.stats.damageByWeapon = Object.fromEntries(ids.map((id, i) => [id, i + 1]));
        const elements = structuredClone(file.elements);
        bindResults(elements, { screen, state, ui, file });
        const rows = [...each(elements)].filter(isRow);
        expect(rows.length, name).toBe(places.length);
        const shown = rows.filter((row) => row.hidden !== true);
        expect(shown.length, `${name}: ${n} weapons`).toBe(n);
        // The rows shown are the first n, with no gap.
        expect(rows.slice(0, n).every((row) => row.hidden !== true), `${name}: ${n} weapons`).toBe(true);
        const want = [...ids].reverse();
        expect(shown.map(damageOf), `${name}: ${n} weapons`).toEqual(want.map((id) => count(state.stats.damageByWeapon[id]!)));
        expect(new Set(shown.map(nameOf)).size, `${name}: ${n} weapons, each its own name`).toBe(n);
        // No plate was taken for a place: a plate is hidden only with its row.
        for (const row of rows) for (const k of kids(row)) if (/^damage row plate /.test(k.name)) expect(k.hidden, `${name}: ${k.name}`).not.toBe(true);
      }
    }
    expect(files).toBeGreaterThan(0);
    expect(trapped).toBeGreaterThan(0);
    console.log(`results_rows: ${files} files of the results with damage rows, ${trapped} of them with a plate in each row, ${most} rows at the most`);
  });
});
