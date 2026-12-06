// A weapon's damage a second under one, in the list Damage by weapon of Victory and of Defeat (the lead's row (5)
// of Dec 6, 2026, 8:51 AM MT, said again at 9:17 AM MT: "0 DPS: Knight's Lance 127 reads 0 DPS; rule: a weapon
// whose total is above 0 never reads 0: under 1 a second it is written with one decimal place and never less
// than 0.1").
// Held here, on the binder as the page calls it, in every carried file of the two screens that holds rows (a
// defeat inside a ring with its form at hand): a weapon with a total above nought that dealt under one a second
// reads a nought, the full stop and one figure, never the nought alone; the least it reads is one tenth; from
// one a second up it reads whole, as before.
// PICK (the row names one decimal place and no rounding; the totals beside it are "CUT, NEVER ROUNDED UP",
// kit/addenda/040-a-weapons-total-written-short.md): the tenth is cut, so that no rate under one reads 1.0.
// No number of the game is typed: the totals and the time held are the test's own figures, and what a rate
// reads is reckoned here from whole numbers alone.
import '../fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { makeCore, WINDOW_NAMES } from '../../app/helpers';
import { weapons } from '../../../src/data/index';
import { stepHz } from '../../../src/sim/contract/ticks';
import { count, each, kids } from '../../../src/ui/bind';
import { bind as bindResults, screens } from '../../../src/ui/binders/results';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import type { State } from '../../../src/sim/contract/index';
import { carried, G2_READS_FILES_MS, TOTAL_STOP } from './g2-kit';

const RING = 'defeat_boss_ring';
const ROWS_FORM = 'defeat_standard';
const RATE = 'run.result.damage_dps';
const END = ['pause', 'run.pause.leave', 'run.pause.leave_end_btn', 'run.pause.leave_end_btn'];
const DIGITS = '0123456789';
const TEN = DIGITS.length;
/** The time every weapon is held, the test's own: a thousand seconds. */
const HELD_S = TEN * TEN * TEN;
/** The totals, the test's own: the least a weapon can deal; one and a half tenths and nine and a half tenths of a point a second (a cut reads the lower tenth); one a second; one and a half. */
const TOTALS = [1, HELD_S / TEN + HELD_S / (TEN + TEN), HELD_S - HELD_S / (TEN + TEN), HELD_S, HELD_S + HELD_S / 2];
/** What a rate reads, from whole numbers alone. */
const reads = (total: number): string => (total < HELD_S ? `${DIGITS[0]}${TOTAL_STOP}${Math.max(1, Math.floor((total * TEN) / HELD_S))}` : count(total / HELD_S));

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
const rowsOf = (elements: LayoutElement[]): LayoutElement[] => [...each(elements)].filter(isRow);
const damageIn = (row: LayoutElement): LayoutElement | undefined => kids(row).find((k) => /^damage (?!art |row |name |rule |per second )/.test(k.name) && k.text !== undefined);
const rateIn = (row: LayoutElement): LayoutElement | undefined => kids(row).find((k) => k.text_key === RATE);
const IDS = Object.keys(weapons).sort();

describe('the damage a second of a weapon that dealt under one a second', () => {
  it('NEVER 0 DPS: a total above nought reads one figure after the full stop under one a second, one tenth at the least, and whole from one up', () => {
    const { state, ui } = ended();
    const all = screens.flatMap((screen) => carried(screen).map((c) => ({ screen, ...c })));
    const formOf = (family: string, size: string): LayoutFile | null => all.find((c) => c.moment === ROWS_FORM && c.family === family && c.size === size)?.file ?? null;
    const [faults, seen] = [[] as string[], new Map<string, string>()];
    let [files, rates] = [0, 0];
    for (const c of all) {
      const most = rowsOf(c.file.elements).length;
      if (most === 0) continue;
      files++;
      // The totals a file's rows have room for, turn about, so that every total is read in the files of few rows too.
      const totals = TOTALS.map((_, i) => TOTALS[(i + files) % TOTALS.length]!).slice(0, most);
      const own = structuredClone(state);
      const end = own.run.end!;
      const slot = own.build.weapons[0]!;
      own.stats.damageByWeapon = Object.fromEntries(totals.map((total, i) => [IDS[i]!, total]));
      own.build.weapons = totals.map((_, i) => ({ ...structuredClone(slot), item: IDS[i]!, since: end.tick - HELD_S * stepHz() }));
      const elements = structuredClone(c.file.elements);
      const form = c.moment === RING ? formOf(c.family, c.size) : null;
      bindResults(elements, { screen: c.screen, state: own, ui, file: c.file, ...(form === null ? {} : { sibling: (m: string) => (m === ROWS_FORM ? form : null) }) });
      const shown = rowsOf(elements).filter((row) => row.hidden !== true);
      const at = `${c.screen} ${c.moment} ${c.family}${c.size}`;
      if (shown.length !== totals.length) faults.push(`${at}: ${shown.length} rows shown of ${totals.length} weapons`);
      for (const row of shown) {
        const total = totals.find((t) => count(t) === damageIn(row)?.text);
        const rate = rateIn(row);
        if (total === undefined || rate === undefined) { faults.push(`${at}: ${row.name} holds no total of the test's or no damage a second`); continue; }
        rates++;
        const got = rate.hidden === true ? 'hidden' : String(rate.vars?.dps);
        seen.set(`${count(total)} in ${count(HELD_S)} s`, got);
        if (got !== reads(total)) faults.push(`${at}: a total of ${count(total)} in ${count(HELD_S)} s reads ${got}, not ${reads(total)}`);
      }
    }
    console.log(`never 0 DPS: ${files} files, ${rates} rates read; ${[...seen].map(([k, v]) => `${k} reads ${v}`).join('; ')}; ${faults.length} faults`);
    expect(seen.size).toBe(TOTALS.length);
    expect(faults, faults.slice(0, 8).join('\n')).toEqual([]);
  }, G2_READS_FILES_MS);
});
