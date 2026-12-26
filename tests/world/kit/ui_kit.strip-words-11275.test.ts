// KIT 53 measures the Buy pair only at the default Text size. Keep its other layouts under
// the same painted-ink rule, and check both descender and non-descender at the repaired sizes
// without the waiting-row exception list. A missing browser or draw is a failure here.
import { mkdtempSync, mkdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { drawBy, kept } from './drawn.mjs';
import { ROOT, ROWS, WINDOWS, elementsOf, inkOf, measureCell, plateHolds, stillOf } from './lay_measure.mjs';

const READS_MS = 60_000;
const DRAWS_MS = 7_200_000; // Same shared drawing turn as ui_kit.lay.
const sizes = ['', '125', '150'];
const buy = 'upgrades/first_defeat_buy';
const hand = 'level_up/hand_standard';
const chest = 'chest/chest_summary_no_redraw';
type Cell = { moment: string; name: string; window: string; text: string };
type Reading = { holds: boolean; says: string };
const draw = drawBy(join('tests', 'world', 'kit', 'stills.mjs'), ROOT);

describe('the painted Buy pair, element pills and chest summary across Text sizes', { timeout: READS_MS }, () => {
  let dir: string;
  const drawn = kept(async () => {
    const parent = join(ROOT, 'out', 'work', 'tests');
    mkdirSync(parent, { recursive: true });
    dir = mkdtempSync(join(parent, 'strip-words-'));
    const args = ['--text', sizes.slice(1).join(','), buy, hand, chest];
    await draw(['--out', join(dir, 'words'), ...args]);
    await draw(['--wordless', '--out', join(dir, 'bare'), ...args]);
  });
  beforeAll(drawn.before, DRAWS_MS);
  afterAll(() => { if (dir) rmSync(dir, { recursive: true, force: true }); });

  for (const moment of [buy, hand, chest]) {
    it(`${moment}: the group stays centred or the tail has its two clear rows`, () => {
      drawn.said();
      const faults: string[] = [];
      for (const text of sizes) {
        const windows = (WINDOWS as string[]).filter((w) => moment !== chest || w === 'wide');
        const names = moment === buy ? ['BUY'] : ['Greatsword', "Knight's Lance"].map((n) => n + (moment === hand ? ' kind' : ' name'));
        const cells = windows.flatMap((window) => names.map((name) => ({ moment, window, name, text })));
        const row = moment === buy ? ROWS.find((r) => r.row === 'e')! : {
          measure: plateHolds((cell: Cell) => cell.name, () => cells, moment === chest),
        };
        const [screen, key] = moment.split('/') as [string, string];
        for (const window of windows) {
          const words = stillOf(dir, 'words', screen, key, window, text);
          const bare = stillOf(dir, 'bare', screen, key, window, text);
          const elements = elementsOf(screen, key, window, text, words.width) as { name: string; px: number[] }[];
          for (const cell of cells.filter((c) => c.window === window)) {
            const ink = inkOf(words, bare, elements.find((e) => e.name === cell.name)!.px);
            if (!ink) throw new Error(`no ink: ${JSON.stringify(cell)}`);
            const m = measureCell(row, cell, dir, text) as Reading;
            const line = `${window} ${text || '100'} ${cell.name} width=${ink[2] - ink[0] + 1}: ${m.says}`;
            console.log(line);
            // The other pale pills remain subject to KIT 53, not a blanket claim that row v is cured.
            if (moment === hand && (text !== '150' || !window.startsWith('phone'))) continue;
            if (!m.holds) faults.push(line);
          }
        }
      }
      expect(faults).toEqual([]);
    });
  }
});
