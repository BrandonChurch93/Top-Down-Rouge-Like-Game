// A PAGE PAINTING IS COUNTED WITH ITS PAGE ALONE (the keeper's row O3483; the lead's ruling kt110 (4) of Dec 12,
// 2026: "the page paintings that never stand together (the Ending, the forge, Mount won and the like) are held
// ONE AT A TIME: the app takes a page painting up when its page opens and lets it go when the page closes, and
// the measure counts the heaviest of them, not their sum. A failing test first. THE MEASURE NEVER COUNTS LESS
// THAN THE APP HOLDS: the test shows the first painting let go before the second is held.").
// THE MEASURE'S HALF (src/app/doorways/picture-memory.mjs): a row of a pack's `sheets[]` may carry `screens`,
// ALWAYS A LIST of the ids of the screens whose layouts lay the picture (the kit builder's name and form, his
// mail of Dec 12, 2026, 9:31 PM MT); of the pictures marked menus and over that carry it, each of the two sums
// counts those of the page that weighs most in it. The loader's half, that the first painting is let go before
// the second is fetched, is held by tests/ui/paint-screen.test.ts.
// THE LINE the peak is judged by is the plan's own (game-plan/STORES.md), read by the measure from the plan's
// sentence as before (`planLine`): this file types no number and asks no new name of the data (the keeper's
// pick for this row, Dec 12, 2026, 9:44 PM MT). That a painting is held BY PAGE stands in no line of the kit or
// the plan: it rests on kt110 alone, quoted above.
// PICKS (the scaffold builder's, rule 24; each with its undo in the measure's own head): the heaviest page is
// taken group by group; the kept bytes count every file, whatever its page; a word that is no list of ids, and
// the word on a picture of another group, is a fault and the picture is counted under every page.
// NOT HELD HERE: the played check (tests/doorways/picture-memory-check.mjs, a browser); that the pack's row and
// the register's row of one picture carry the same list (the kit's tool writes both).
// No screen is typed: the ids are the data's own, read by name.
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { describe, expect, it } from 'vitest';
import screensMenus from '../../src/data/ui/screens_menus.json';
import * as memory from '../../src/app/doorways/picture-memory.mjs';
import { ASKED, BASE, CHANNELS, HOLD_FIELD, MENUS, OVER, PACK_FILE, RUN, landCodes, ledgerText, measure, planLine, sum } from '../../src/app/doorways/picture-memory.mjs';

/** The words of the page as the cure names them, read loosely so that this file is red by its expects and not by its types. */
const named = memory as unknown as { SCREENS_FIELD?: string; OTHER_PAGE?: string; PAGED?: string[] };
const SCREENS_FIELD = named.SCREENS_FIELD ?? 'screens';
const plan = planLine();
const codes = landCodes();
const pixel = CHANNELS.length;
const PAGES = (screensMenus as { screens: { id: string }[] }).screens.map((screen) => screen.id);
const [FIRST, SECOND, THIRD] = PAGES as [string, string, string];
const [land] = codes as [string];

type Row = { group: string; file: string; width: number; height: number; bytes: number; hold: string | null; kept: number } & Record<string, unknown>;
type Summed = { faults: string[]; peakBytes: number; menusBytes: number; keptBytes: number; groups: { group: string; files: number; bytes: number }[]; pages?: { counted: Record<string, string | null>; of: { page: string; files: number; bytes: number }[] } | null };
const reckon = (rows: Row[]): Summed => (sum as unknown as (rows: Row[], plan: unknown, codes: string[]) => Summed)(rows, plan, codes);
const row = (group: string, file: string, bytes: number, hold: string | null, word?: unknown, kept = 0): Row => ({ group, file, width: 1, height: 1, bytes, hold, kept, ...(word === undefined ? {} : { [SCREENS_FIELD]: word }) });
const of = (m: Summed, group: string): number => m.groups.find((g) => g.group === group)!.bytes;
/** What a page holds of a list of rows by the loader's rule: every row without the word, and the rows whose list names the page. */
const heldBy = (rows: Row[], page: string, groups: string[]): number => rows.filter((r) => groups.includes(r.group) && (r[SCREENS_FIELD] === undefined || (r[SCREENS_FIELD] as string[]).includes(page))).reduce((n, r) => n + r.bytes, 0);
// Weights with no meaning of their own: a unit of the measure's bytes a pixel, each a different count of it.
const [LIGHT, MIDDLE, HEAVY] = [pixel, pixel + pixel, pixel + pixel + pixel] as [number, number, number];

/** A PNG's first bytes: the signature and an IHDR chunk that names a size. */
function pngHeader(width: number, height: number): Uint8Array {
  const bytes = new Uint8Array(33);
  bytes.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13, 0x49, 0x48, 0x44, 0x52]);
  const view = new DataView(bytes.buffer);
  view.setUint32(16, width);
  view.setUint32(20, height);
  return bytes;
}

describe('a page painting is counted with its page alone (O3483, kt110 (4))', () => {
  it('the data names three screens at least, each by an id of its own', () => {
    expect(PAGES.length).toBeGreaterThanOrEqual(3);
    expect(new Set(PAGES).size).toBe(PAGES.length);
  });

  it('the measure names the word, the groups it is read in and the line of the rows in no sum', () => {
    expect(named.SCREENS_FIELD).toBe(SCREENS_FIELD);
    expect(named.PAGED).toEqual([MENUS, OVER]);
    expect(typeof named.OTHER_PAGE).toBe('string');
  });

  it('two paintings marked over, each of a page of its own: the heavier is counted, not their sum', () => {
    const rows = [row(BASE, 'kit.png', LIGHT, RUN), row(OVER, 'ending.png', HEAVY, OVER, [FIRST]), row(OVER, 'forge.png', MIDDLE, OVER, [SECOND])];
    const m = reckon(rows);
    expect(m.faults).toEqual([]);
    expect(of(m, OVER)).toBe(HEAVY);
    expect(m.peakBytes).toBe(LIGHT + HEAVY);
    expect(m.pages?.counted[OVER]).toBe(FIRST);
  });

  it('two paintings of the menus, each of a page of its own: the heavier is counted in the menus\' sum, not their sum', () => {
    const rows = [row(BASE, 'kit.png', LIGHT, RUN), row(MENUS, 'title.png', MIDDLE, MENUS, [FIRST]), row(MENUS, 'store.png', HEAVY, MENUS, [SECOND])];
    const m = reckon(rows);
    expect(m.faults).toEqual([]);
    expect(of(m, MENUS)).toBe(HEAVY);
    expect(m.menusBytes).toBe(LIGHT + HEAVY);
    expect(m.pages?.counted[MENUS]).toBe(SECOND);
  });

  it('a picture without the word is counted beside every page\'s, as before', () => {
    const rows = [row(OVER, 'plain.png', LIGHT, OVER), row(OVER, 'ending.png', HEAVY, OVER, [FIRST]), row(OVER, 'forge.png', MIDDLE, OVER, [SECOND])];
    expect(of(reckon(rows), OVER)).toBe(LIGHT + HEAVY);
  });

  it('a painting two pages lay is counted under each of the two', () => {
    const rows = [row(OVER, 'of_two.png', MIDDLE, OVER, [FIRST, SECOND]), row(OVER, 'second.png', MIDDLE, OVER, [SECOND]), row(OVER, 'third.png', HEAVY, OVER, [THIRD])];
    const m = reckon(rows);
    expect(of(m, OVER)).toBe(MIDDLE + MIDDLE);
    expect(m.pages?.counted[OVER]).toBe(SECOND);
  });

  it('the heaviest page is taken group by group: the page heaviest in the menus need not be the one heaviest over a land', () => {
    const rows = [row(MENUS, 'title.png', HEAVY, MENUS, [FIRST]), row(MENUS, 'store.png', LIGHT, MENUS, [SECOND]), row(OVER, 'title_over.png', LIGHT, OVER, [FIRST]), row(OVER, 'forge.png', HEAVY, OVER, [SECOND])];
    const m = reckon(rows);
    expect(m.pages?.counted).toEqual({ [MENUS]: FIRST, [OVER]: SECOND });
    expect(of(m, MENUS)).toBe(HEAVY);
    expect(of(m, OVER)).toBe(HEAVY);
  });

  it('THE MEASURE NEVER COUNTS LESS THAN THE APP HOLDS: under every page, what that page holds is no more than the sums count', () => {
    const rows = [
      row(BASE, 'kit.png', LIGHT, RUN), row(OVER, 'plain_over.png', LIGHT, OVER), row(MENUS, 'plain_menus.png', LIGHT, MENUS),
      row(MENUS, 'title.png', HEAVY, MENUS, [FIRST, SECOND]), row(MENUS, 'store.png', MIDDLE, MENUS, [THIRD]),
      row(OVER, 'ending.png', MIDDLE, OVER, [FIRST]), row(OVER, 'forge.png', HEAVY, OVER, [THIRD]), row(OVER, 'prompt.png', LIGHT, OVER, [SECOND, THIRD]),
      row(land, 'land.png', MIDDLE, null),
    ];
    const m = reckon(rows);
    expect(m.faults).toEqual([]);
    for (const page of [FIRST, SECOND, THIRD]) {
      // Beside a land: the base, the pictures marked over and asked, the land.
      expect(m.peakBytes, `${page}, beside a land`).toBeGreaterThanOrEqual(heldBy(rows, page, [BASE, OVER, ASKED, land]));
      // With the menus: the base, the pictures marked over and asked, the menus.
      expect(m.menusBytes, `${page}, with the menus`).toBeGreaterThanOrEqual(heldBy(rows, page, [BASE, OVER, ASKED, MENUS]));
    }
    // And less than their sum: the paintings of two pages are not both counted.
    expect(of(m, OVER)).toBeLessThan(rows.filter((r) => r.group === OVER).reduce((n, r) => n + r.bytes, 0));
    expect(of(m, MENUS)).toBeLessThan(rows.filter((r) => r.group === MENUS).reduce((n, r) => n + r.bytes, 0));
  });

  it('the kept bytes count every file, whatever its page', () => {
    const rows = [row(OVER, 'ending.png', HEAVY, OVER, [FIRST], LIGHT), row(OVER, 'forge.png', MIDDLE, OVER, [SECOND], MIDDLE)];
    const m = reckon(rows);
    expect(m.keptBytes).toBe(LIGHT + MIDDLE);
    expect(m.peakBytes).toBe(HEAVY + LIGHT + MIDDLE);
  });

  it.each([['a bare id', FIRST], ['an empty list', []], ['a list with an empty word', [FIRST, '']], ['a list with a word that is no string', [FIRST, { page: SECOND }]]])('%s is a fault, and its picture is counted under every page', (_what, word) => {
    const rows = [row(OVER, 'odd.png', MIDDLE, OVER, word), row(OVER, 'ending.png', HEAVY, OVER, [SECOND])];
    const m = reckon(rows);
    expect(m.faults.filter((fault) => fault.startsWith('odd.png: '))).toHaveLength(1);
    expect(of(m, OVER)).toBe(MIDDLE + HEAVY);
  });

  it.each([[BASE, RUN], [ASKED, ASKED], [land, null]])('the word on a picture counted with %s is a fault, and the picture is counted under every page', (group, hold) => {
    const rows = [row(group, 'worded.png', MIDDLE, hold, [FIRST]), row(OVER, 'ending.png', HEAVY, OVER, [SECOND])];
    const m = reckon(rows);
    expect(m.faults.filter((fault) => fault.startsWith('worded.png: '))).toHaveLength(1);
    expect(of(m, group)).toBe(MIDDLE);
    expect(of(m, OVER)).toBe(HEAVY);
  });

  it('the ledger names every row in no sum by its file, and writes no such line where no row carries the word', () => {
    const paged = reckon([row(OVER, 'ending.png', HEAVY, OVER, [FIRST]), row(OVER, 'forge.png', MIDDLE, OVER, [SECOND])]);
    const text = (ledgerText as unknown as (m: Summed) => string)(paged);
    expect(typeof named.OTHER_PAGE).toBe('string');
    expect(text).toContain(`\n# ${named.OTHER_PAGE}\tforge.png\t`);
    expect(text).not.toContain(`\n# ${named.OTHER_PAGE}\tending.png\t`);
    const plain = reckon([row(OVER, 'ending.png', HEAVY, OVER), row(OVER, 'forge.png', MIDDLE, OVER)]);
    expect(plain.pages ?? null).toBeNull();
    expect((ledgerText as unknown as (m: Summed) => string)(plain)).not.toContain(`# ${named.OTHER_PAGE ?? SCREENS_FIELD}\t`);
    expect(of(plain, OVER)).toBe(HEAVY + MIDDLE);
  });

  it('the word is read from the pack\'s row: two shipped paintings of two pages are counted as the heavier', () => {
    const dir = mkdtempSync(join(tmpdir(), 'picture-ledger-page-'));
    try {
      const files: Record<string, [number, number]> = { 'ui/ending.png': [3, 1], 'ui/forge.png': [2, 1] };
      for (const [path, [width, height]] of Object.entries(files)) {
        mkdirSync(dirname(join(dir, path)), { recursive: true });
        writeFileSync(join(dir, path), pngHeader(width, height));
      }
      writeFileSync(join(dir, 'ui', PACK_FILE), JSON.stringify({ sheets: [{ file: 'ending.png', [HOLD_FIELD]: OVER, [SCREENS_FIELD]: [FIRST] }, { file: 'forge.png', [HOLD_FIELD]: OVER, [SCREENS_FIELD]: [SECOND] }] }));
      const m = (measure as unknown as (o: { dir: string }) => Summed & { rows: Row[] })({ dir });
      expect(m.faults).toEqual([]);
      expect(m.rows.find((r) => r.file === 'ui/ending.png')?.[SCREENS_FIELD]).toEqual([FIRST]);
      expect(of(m, OVER)).toBe(3 * pixel);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
