// Settings with its row RESTORE PURCHASES (game-plan/PACKS.md section 7): the seam's call `settingsLayout`
// hands the Settings binder the Save group as it was composed with the row in it, with the row's state laid
// on it (src/packs/settings.ts). Proved on the four shapes at the three Text sizes.
import { describe, expect, it, vi } from 'vitest';
import type { PackWhere } from '../../src/app/doorways/pack-pages';
import { SETTINGS, SETTINGS_MOMENT } from '../../src/packs/settings';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { RESTORE_ANSWERS } from '../../src/packs/view';
import { hasPackLayout } from '../../src/packs/layouts';
import { words } from '../../src/ui/words';
import { A, HERE, SHAPES, TEXT_PCTS, allWords, carried, composedFor, each, launched } from './helpers';
import type { Phone } from './helpers';

// The file's own patience (no number of the game; the lead's rule of Dec 4, 2026, 1:22 AM MT: a test that
// reads a pack or a carried file names its own limit, of a minute at least, and stands on no default).
const READ_MS = 60_000;
vi.setConfig({ testTimeout: READ_MS });

const ROW = 'menu.settings.restore';
const PAUSE: PackWhere = { secondTab: false, fromPause: true };
const TAB: PackWhere = { secondTab: true, fromPause: false };
const turn = (): Promise<void> => new Promise((done) => setTimeout(done));
const count = (calls: string[], call: string): number => calls.filter((c) => c === call || c.startsWith(`${call} `)).length;
const rowIn = (file: LayoutFile): LayoutElement => {
  const rows = [...each(file.elements)].filter((el) => el.text_key === ROW);
  expect(rows).toHaveLength(1);
  return rows[0]!;
};
/** A file without what the call lays on it: the row's control, part and state, and the answer's key. */
function bare(file: LayoutFile): LayoutFile {
  const copy = structuredClone(file);
  for (const el of each(copy.elements)) {
    if (el.text_key === ROW) { delete el.control; delete el.part; delete el.state; }
    if (el.name === 'line restore_answer') delete el.text_key;
  }
  return copy;
}
/** The Save group's rows. */
const rowsOf = (file: LayoutFile): LayoutElement[] => {
  for (const el of each(file.elements)) if (el.children?.some((c) => c.text_key === ROW)) return el.children;
  return [];
};
/** The names of the Save group's rows, in the order they stand. */
const rowNames = (file: LayoutFile): string[] => {
  for (const el of each(file.elements)) if (el.children?.some((c) => c.text_key === ROW)) return el.children.map((c) => c.name);
  return [];
};
/** The row as the game composes it for a shape, with its list moved so far that the row stands in the window (never past the list's end). */
function composedRow(file: LayoutFile, shape: (typeof SHAPES)[number]) {
  const atRest = composedFor(file, shape);
  const resting = atRest.controls.find((c) => c.id === ROW)!;
  const scroll: Record<string, number> = {};
  for (const list of atRest.scrolls) scroll[list.name] = Math.min(list.over, Math.max(0, resting.drawn.y + resting.drawn.height - (list.rect.y + list.rect.height) + list.at));
  const row = composedFor(file, shape, scroll).controls.find((c) => c.id === ROW)!;
  // In sight: the composer calls a control `unseen` that waits out of its list's window.
  expect(row.unseen, `${file.screen} ${shape.family}`).toBe(false);
  return row;
}
const everyWindow = async (run: (shape: (typeof SHAPES)[number], pct: number) => Promise<void>): Promise<void> => {
  for (const shape of SHAPES) for (const pct of TEXT_PCTS) await run(shape, pct);
};
const layout = (p: Phone, where: PackWhere, shape: (typeof SHAPES)[number], pct: number, reason = false): Promise<LayoutFile> =>
  p.pages.settingsLayout(where, shape.family, pct, reason);

describe('the Settings row RESTORE PURCHASES on its composed layouts (PACKS.md section 7)', () => {
  it('the row stands in the Save group after DELETE SAVE and before CREDITS, takes a press and is the one control of the packs on the screen', async () => {
    const p = await launched();
    await everyWindow(async (shape, pct) => {
      const at = `${shape.family} ${pct}`;
      const file = await layout(p, HERE, shape, pct);
      const source = carried(SETTINGS, SETTINGS_MOMENT.plain, shape.family, pct);
      // The composed file, and on it nothing but the row's control.
      expect(bare(file), at).toEqual(bare(source));
      const row = rowIn(file);
      expect(row, at).toEqual({ ...rowIn(source), control: ROW });
      expect([...each(file.elements)].filter((el) => el.control !== undefined), at).toEqual([row]);
      const names = rowNames(file);
      expect(names.indexOf(row.name), at).toBe(names.indexOf('DELETE SAVE') + 1);
      expect(names.indexOf(row.name), at).toBe(names.indexOf('CREDITS') - 1);
      expect(allWords(file), at).toContain(words(ROW));
      expect(composedRow(file, shape).enabled, at).toBe(true);
    });
    // The call reads; it asks the store nothing.
    expect(count(p.store.calls, 'restore')).toBe(0);
    expect(p.pages.screen()).toBeNull();
  });

  it('while a restore runs the row is the composed dimmed row and takes no press; when it ends the row takes one again', async () => {
    const p = await launched();
    p.store.hold('restore');
    const running = p.pages.pressRestoreRow(HERE);
    await turn();
    await everyWindow(async (shape, pct) => {
      const at = `${shape.family} ${pct}`;
      const file = await layout(p, HERE, shape, pct);
      expect(bare(file), at).toEqual(bare(carried(SETTINGS, SETTINGS_MOMENT.running, shape.family, pct)));
      expect(rowIn(file), at).toEqual({ ...rowIn(carried(SETTINGS, SETTINGS_MOMENT.running, shape.family, pct)), control: ROW });
      expect(composedRow(file, shape).enabled, at).toBe(false);
    });
    p.store.release('restore');
    await running;
    for (const shape of SHAPES) expect(composedRow(await layout(p, HERE, shape, TEXT_PCTS[0]!), shape).enabled).toBe(true);
    expect(count(p.store.calls, 'restore')).toBe(1);
  });

  it('each of the three answers stands over the row in its case, in its own words, and leaves with Settings', async () => {
    const cases = [
      { key: RESTORE_ANSWERS[0], start: { owned: [A] }, network: true },
      { key: RESTORE_ANSWERS[1], start: { owned: [] }, network: true },
      { key: RESTORE_ANSWERS[2], start: { owned: [] }, network: false },
    ];
    for (const c of cases) {
      const p = await launched(c.start);
      p.store.network(c.network);
      await p.pages.pressRestoreRow(HERE);
      expect(p.pages.restoreRow(HERE).answer).toBe(c.key);
      await everyWindow(async (shape, pct) => {
        const at = `${c.key} ${shape.family} ${pct}`;
        const file = await layout(p, HERE, shape, pct);
        const source = carried(SETTINGS, SETTINGS_MOMENT.answer, shape.family, pct);
        expect(bare(file), at).toEqual(bare(source));
        const line = [...each(file.elements)].find((el) => el.name === 'line restore_answer')!;
        expect(line.text_key, at).toBe(c.key);
        expect(allWords(file), at).toContain(words(c.key));
        for (const other of RESTORE_ANSWERS) if (other !== c.key) expect(allWords(file), at).not.toContain(words(other));
        // The answer stands over the row, and the row takes the next press.
        // Over the row: in the row's own column, its foot at or above the row's head, and no other row between them.
        const [lx, ly, lw, lh] = line.box as number[];
        const [rx, ry, rw] = rowIn(file).box as number[];
        expect(lx! < rx! + rw! && rx! < lx! + lw!, at).toBe(true);
        expect(ly! + lh!, at).toBeLessThanOrEqual(ry!);
        const between = rowsOf(file).filter((el) => el !== line && el.text_key !== ROW).filter((el) => {
          const [x, y, w] = el.box as number[];
          return x! < rx! + rw! && rx! < x! + w! && y! >= ly! + lh! && y! < ry!;
        });
        expect(between.map((el) => el.name), at).toEqual([]);
        expect(composedRow(file, shape).enabled, at).toBe(true);
        // The words are drawn: the game's composer lays them on the page.
        const drawn = composedFor(file, shape, Object.fromEntries(composedFor(file, shape).scrolls.map((s) => [s.name, s.over])))
          .items.flatMap((i) => (i.kind === 'text' ? [i.text] : [])).join(' ');
        for (const word of words(c.key).split(/\s+/)) expect(drawn, at).toContain(word);
      });
      p.pages.leftSettings();
      for (const shape of SHAPES) {
        const file = await layout(p, HERE, shape, TEXT_PCTS[0]!);
        expect(bare(file)).toEqual(bare(carried(SETTINGS, SETTINGS_MOMENT.plain, shape.family)));
        for (const answer of RESTORE_ANSWERS) expect(allWords(file)).not.toContain(words(answer));
      }
    }
  });

  it('from Pause the row is dimmed with IMPORT SAVE CODE and DELETE SAVE, the one reason line under the last of them, and a press calls nothing', async () => {
    const p = await launched();
    await everyWindow(async (shape, pct) => {
      const at = `${shape.family} ${pct}`;
      const file = await layout(p, PAUSE, shape, pct);
      const source = carried(SETTINGS, SETTINGS_MOMENT.fromPause, shape.family, pct);
      expect(bare(file), at).toEqual(bare(source));
      expect(rowIn(file), at).toEqual({ ...rowIn(source), control: ROW });
      expect(composedRow(file, shape).enabled, at).toBe(false);
      // The moment in which the list is brought to the reason line, where one was composed; elsewhere the same file.
      const reason = await layout(p, PAUSE, shape, pct, true);
      const has = hasPackLayout(SETTINGS, SETTINGS_MOMENT.reason, shape.family, pct);
      expect(bare(reason), at).toEqual(bare(carried(SETTINGS, has ? SETTINGS_MOMENT.reason : SETTINGS_MOMENT.fromPause, shape.family, pct)));
      expect(composedRow(reason, shape).enabled, at).toBe(false);
      // Wherever the reason line is composed it stands after the row: under the last of the dimmed rows.
      for (const f of [file, reason]) {
        const names = rowNames(f);
        const line = names.findIndex((n) => n.startsWith('line not_in_run'));
        if (line < 0) continue;
        const dimmed = [...each(f.elements)].filter((el) => el.state === 'disabled').map((el) => el.name);
        expect(dimmed, at).toContain(rowIn(f).name);
        if (names[line] === 'line not_in_run') expect(line, at).toBeGreaterThan(Math.max(...dimmed.map((n) => names.indexOf(n))));
      }
      // Outside Pause the reason changes nothing.
      expect(await layout(p, HERE, shape, pct, true), at).toEqual(await layout(p, HERE, shape, pct));
    });
    await p.pages.pressRestoreRow(PAUSE);
    expect(count(p.store.calls, 'restore')).toBe(0);
  });

  it('in the read-only second tab the row is dimmed as the composed dimmed row is, on the plain Save group, and a press calls nothing', async () => {
    const p = await launched();
    await everyWindow(async (shape, pct) => {
      const at = `${shape.family} ${pct}`;
      const file = await layout(p, TAB, shape, pct);
      const plainRow = rowIn(carried(SETTINGS, SETTINGS_MOMENT.plain, shape.family, pct));
      const dimmed = rowIn(carried(SETTINGS, SETTINGS_MOMENT.fromPause, shape.family, pct));
      expect(bare(file), at).toEqual(bare(carried(SETTINGS, SETTINGS_MOMENT.plain, shape.family, pct)));
      // In its own place, with the dimmed row's look.
      expect(rowIn(file), at).toEqual({ ...plainRow, part: dimmed.part, state: dimmed.state, control: ROW });
      expect(dimmed.state, at).toBe('disabled');
      expect(composedRow(file, shape).enabled, at).toBe(false);
    });
    await p.pages.pressRestoreRow(TAB);
    expect(count(p.store.calls, 'restore')).toBe(0);
  });
});
