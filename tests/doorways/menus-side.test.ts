// THE MENUS' SIDE OF THE LEDGER IS JUDGED BY A PLAYED ROW (the lead's rulings of Dec 10, 2026: pr44, 2:39 PM MT,
// "the menus side is judged as the lands side is, by a played row (held in all with every screen of the menus
// shown, by window, the tripwire of 290 judging it), and the sum by rule stays a told line on that side ... the
// sum by rule is still printed for both sides, and the lands side keeps both judges as today"; pr45, 2:48 PM MT,
// "the judge of the menus side is THE BOUND, by window: the most held with every moment of every screen shown,
// plus the bytes of every menus row of which the showing never made a picture, against the tripwire of 290. A
// row never made does not fail by itself: its bytes count against the line as if held, so no row passes by a
// screen not shown").
// AND THE WORD `land` ON A PACK'S ROW (the lead's ruling of pr44 for row R225 of kit/REQUESTS.md: "a word land
// on a packs row, read as the word window is read ... of rows bearing the word land the ledger counts those of
// ONE land alone").
// Made codes, made families, made files and made bytes: nothing of the game's is typed here.
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import * as ledger from '../../src/app/doorways/picture-memory.mjs';

const { ASKED, BASE, CHANNELS, LEDGER, MENUS, OVER, PACK_FILE, PAGE_RECORD, PLAYED_STATE, RUN, TRIPWIRE, ledgerText, mb, measure, pageRecordText, pageRow, planLine, sum } = ledger;
/** Read as they stand, so that the file fails in its tests and not at its head while the names are not there. */
type MenusWindow = { family: string | null; held: number; at: string; moments: number; made: string[]; never: Record<string, number> };
type MenusRow = { windows: Record<string, MenusWindow> };
type Judged = { windows: { window: string; family: string | null; held: number; at: string; files: number; never: { file: string; bytes: number }[]; neverBytes: number; bytes: number }[]; heaviest: { window: string; bytes: number } | null; tripBytes: number; faults: string[] };
const { LAND_FIELD, MENUS_ROW, MENUS_STATE, OTHER_LAND, menusJudged, menusRow, landsOf } = ledger as unknown as {
  LAND_FIELD?: string; MENUS_ROW?: string; MENUS_STATE?: string; OTHER_LAND?: string;
  menusJudged?: (m: unknown, families?: string[] | null) => Judged;
  menusRow?: (record: unknown) => MenusRow | null;
  landsOf?: (dir: string) => Map<string, unknown>;
};
type Sides = { peakBytes: number; peakWith: string | null; peakLand: string | null; menusBytes?: number; menusWords?: string; pageBytes: number; menusPageBytes?: number; faults: string[]; groups: { group: string; files: number; bytes: number }[]; lands?: { counted: string; of: { land: string; files: number; bytes: number }[] } | null };
const sides = (m: unknown): Sides => m as Sides;

const root = resolve(__dirname, '..', '..');
// The file's own patience (no number of the game; the lead's rule of Dec 4, 2026, 1:22 AM MT).
const READ_MS = 60_000;
const pixel = CHANNELS.length;
const plan = planLine();
const FAMILIES = ['desk', 'slate'];
const CODES = ['ZZ1', 'ZZ2', 'ZZ3'];
const row = (group: string, file: string, bytes: number, hold: string | null = null, more: Record<string, unknown> = {}) => ({ group, file, width: 1, height: 1, bytes, hold, ...more });
const third = Math.floor(plan.dangerBytes / 3);

describe('the two sides of the ledger: the lands\' side is the peak the danger line judges, the menus\' side a told sum', () => {
  it('RED FIRST: the peak is the base and the heaviest land; the menus\' sum by rule is told beside it and turns no line red, however heavy', () => {
    const rows = [row(BASE, 'kit.png', third, RUN), row(MENUS, 'road.png', third + 2, MENUS), row('ZZ1', 'a.png', third), row('ZZ2', 'b.png', third + 1)];
    const m = sides(sum(rows, plan, CODES, null, FAMILIES));
    // The menus are the heavier by a byte: the peak is still the land's.
    expect(m.peakBytes).toBe(third + third + 1);
    expect(m.peakWith).toBe('ZZ2');
    expect(m.peakLand).toBe('ZZ2');
    expect(m.menusBytes).toBe(third + third + 2);
    expect(m.faults).toEqual([]);
    // The menus' sum at and over the danger line: told, no fault (the played row judges that side).
    const heavy = sides(sum([row(BASE, 'kit.png', third, RUN), row(MENUS, 'road.png', plan.dangerBytes, MENUS), row('ZZ1', 'a.png', third)], plan, CODES, null, FAMILIES));
    expect(heavy.menusBytes).toBe(third + plan.dangerBytes);
    expect(heavy.peakBytes).toBe(third + third);
    expect(heavy.faults).toEqual([]);
    // The lands' side keeps its judge: the same rows with a land at the line are red.
    const land = sides(sum([row(BASE, 'kit.png', third, RUN), row(MENUS, 'road.png', 1, MENUS), row('ZZ1', 'a.png', plan.dangerBytes - third)], plan, CODES, null, FAMILIES));
    expect(land.faults.length).toBe(1);
    expect(land.faults[0]).toContain('danger line');
    // No land at all: the lands' side is the base alone, and the menus' side stands beside it.
    const none = sides(sum([row(BASE, 'kit.png', 9, RUN), row(MENUS, 'road.png', 5, MENUS)], plan, CODES, null, FAMILIES));
    expect(none.peakBytes).toBe(9);
    expect(none.peakWith).toBeNull();
    expect(none.menusBytes).toBe(9 + 5);
  }, READ_MS);

  it('each side carries what the page makes in its own state, the kept bytes and the pictures marked over and asked', () => {
    const page = pageRow({ windows: { narrow: { shown: 9, ride: 4 } } });
    const rows = [row(BASE, 'kit.png', 100, RUN), row(MENUS, 'road.png', 50, MENUS, { kept: 7 }), row(OVER, 'defeat.png', 5, OVER, { kept: 2 }), row(ASKED, 'sword.png', 3, ASKED, { kept: 1 }), row('ZZ1', 'a.png', 40)];
    const m = sides(sum(rows, plan, CODES, page, FAMILIES));
    const common = 100 + 5 + 3 + (7 + 2 + 1);
    expect(m.peakBytes).toBe(common + 40 + 4);
    expect(m.pageBytes).toBe(4);
    expect(m.menusBytes).toBe(common + 50 + 9);
    expect(m.menusPageBytes).toBe(9);
    // The ledger's file prints both: the peak of the danger line, and the menus' sum as told.
    const text = ledgerText(sum(rows, plan, CODES, page, FAMILIES));
    const peak = text.split('\n').filter((l) => l.startsWith('# peak\t'));
    expect(peak.length).toBe(1);
    expect(peak[0]).toContain('and ZZ1\t');
    expect(peak[0]).toContain(`\tof ${plan.dangerMb} MB`);
    const told = text.split('\n').filter((l) => l.startsWith(`# ${MENUS}\t`));
    expect(told.length, 'the menus\' sum by rule, one line').toBe(1);
    expect(told[0]).toContain(`the ${MENUS}\t`);
    expect(told[0]).toContain('TOLD, not judged');
  }, READ_MS);

  it('the forecast of a land stands beside what the ledger counts beside a LAND, whichever side is the heavier', () => {
    // The tree's own measure: what stands beside a land is the peak less its land, and no byte of the menus' showing.
    const m = measure();
    const land = m.groups.find((g) => g.group === m.peakLand);
    const beside = m.peakBytes - (land?.bytes ?? 0);
    const lines = ledgerText(m).split('\n').filter((l) => l.startsWith('# forecast\t') && l.includes('this ledger counts beside a land'));
    for (const l of lines) expect(l).toContain(`beside the ${mb(beside)} MB this ledger counts beside a land`);
    expect(sides(m).peakWith, 'the peak is never with the menus').not.toBe(MENUS);
  }, READ_MS);
});

describe('the menus\' played row and its bound', () => {
  const canvas = { width: 4, height: 2 };
  const page = { narrow: { shown: 3, ride: 2 }, [TRIPWIRE.window]: { shown: 1, ride: 1 } };
  const played = { narrow: { [PLAYED_STATE]: 9, at: 'a/b', canvas }, [TRIPWIRE.window]: { [PLAYED_STATE]: 9, at: 'a/b', canvas } };
  const rows = [
    row(BASE, 'kit.png', 10, RUN),
    row(MENUS, 'shown.png', 20, MENUS),
    row(MENUS, 'hidden.png', 30, MENUS),
    row(MENUS, 'paint.desk.png', 40, MENUS, { window: 'desk' }),
    row(MENUS, 'paint.slate.png', 50, MENUS, { window: 'slate' }),
    row('ZZ1', 'a.png', 60),
  ];
  const windowOf = (family: string | null, held: number, made: string[], never: Record<string, number> = {}): MenusWindow => ({ family, held, at: 'stable/stall', moments: 7, made, never });

  it('RED FIRST: the record holds the row by window, and reads back as written', () => {
    expect(MENUS_ROW).toBe('menus');
    expect(MENUS_STATE).toBe('held');
    const menus = { narrow: windowOf('desk', 100, ['shown.png', 'paint.desk.png'], { 'hidden.png': 30 }), [TRIPWIRE.window]: windowOf('slate', 90, ['shown.png'], { 'hidden.png': 30, 'paint.slate.png': 50 }) };
    const text = (pageRecordText as unknown as (w: unknown, p: unknown, m: unknown) => string)(page, played, menus);
    const record = JSON.parse(text);
    expect(Object.keys(record)).toEqual(['what', 'windows', 'played_what', 'played', `${MENUS_ROW}_what`, MENUS_ROW!]);
    expect(menusRow!(record)!.windows).toEqual(menus);
    expect(pageRow(record).windows.narrow).toEqual({ shown: 3, ride: 2 });
    // Without the row the record is as it was; a record without it reads as none.
    expect(Object.keys(JSON.parse(pageRecordText(page, played)))).toEqual(['what', 'windows', 'played_what', 'played']);
    expect(menusRow!({ windows: {} })).toBeNull();
    // A row that names no window, or a window without its bytes, its moment, its count of moments, its family or its lists, is refused aloud.
    expect(() => menusRow!({ [MENUS_ROW!]: {} })).toThrow('window');
    const whole = windowOf('desk', 1, []);
    for (const lacking of ['held', 'at', 'moments', 'made', 'never', 'family']) {
      const one: Record<string, unknown> = { ...whole };
      delete one[lacking];
      expect(() => menusRow!({ [MENUS_ROW!]: { narrow: one } }), lacking).toThrow(lacking === 'held' ? MENUS_STATE! : lacking);
    }
    expect(menusRow!({ [MENUS_ROW!]: { narrow: windowOf(null, 1, []) } })!.windows.narrow!.family, 'a window may tell no family').toBeNull();
  }, READ_MS);

  it('RED FIRST: the bound of a window is the most it held and the bytes of every row of the menus it never made a picture of; a row the record does not know counts as never made', () => {
    const bare = sum(rows, plan, CODES, null, FAMILIES);
    const menus = menusRow!({ [MENUS_ROW!]: { narrow: windowOf('desk', 100, ['shown.png', 'paint.desk.png'], { 'hidden.png': 30 }), [TRIPWIRE.window]: windowOf('slate', 90, ['shown.png'], { 'hidden.png': 30, 'paint.slate.png': 50 }) } })!;
    const j = menusJudged!({ ...bare, menus }, FAMILIES);
    expect(j.faults).toEqual([]);
    const [narrow, trip] = [j.windows.find((w) => w.window === 'narrow')!, j.windows.find((w) => w.window === TRIPWIRE.window)!];
    // narrow is of the family desk: its rows are the two without the word and desk's painting; slate's is another window's.
    expect(narrow.files).toBe(3);
    expect(narrow.never).toEqual([{ file: 'hidden.png', bytes: 30 }]);
    expect(narrow.bytes).toBe(100 + 30);
    expect(trip.never).toEqual([{ file: 'hidden.png', bytes: 30 }, { file: 'paint.slate.png', bytes: 50 }]);
    expect(trip.bytes).toBe(90 + 30 + 50);
    expect(j.heaviest).toEqual({ window: TRIPWIRE.window, bytes: 170 });
    expect(j.tripBytes).toBe(TRIPWIRE.bytes);
    // A row marked menus after the record was written is in neither list: it counts as never made, by the ledger's own rows.
    const later = sum([...rows, row(MENUS, 'map.png', 11, MENUS)], plan, CODES, null, FAMILIES);
    const jl = menusJudged!({ ...later, menus }, FAMILIES);
    expect(jl.windows.find((w) => w.window === 'narrow')!.never).toEqual([{ file: 'hidden.png', bytes: 30 }, { file: 'map.png', bytes: 11 }]);
    expect(jl.windows.find((w) => w.window === 'narrow')!.bytes).toBe(100 + 30 + 11);
    // A window that tells no family is judged with every row of the menus (the heavy side).
    const any = menusJudged!({ ...bare, menus: menusRow!({ [MENUS_ROW!]: { [TRIPWIRE.window]: windowOf(null, 5, ['shown.png']) } })! }, FAMILIES);
    expect(any.windows[0]!.files).toBe(4);
    expect(any.windows[0]!.bytes).toBe(5 + 30 + 40 + 50);
  }, READ_MS);

  it('the red controls: no row; no window of the tripwire; a window\'s bound at the tripwire (a byte under holds), by its held or by a row never made', () => {
    const bare = sum(rows, plan, CODES, null, FAMILIES);
    const none = menusJudged!({ ...bare, menus: null }, FAMILIES);
    expect(none.faults.length).toBe(1);
    expect(none.faults[0]).toContain(`holds no row \`${MENUS_ROW}\``);
    const other = menusJudged!({ ...bare, menus: menusRow!({ [MENUS_ROW!]: { narrow: windowOf('desk', 1, ['shown.png', 'hidden.png', 'paint.desk.png']) } })! }, FAMILIES);
    expect(other.faults.length).toBe(1);
    expect(other.faults[0]).toContain(`names no window ${TRIPWIRE.window}`);
    const all = ['shown.png', 'hidden.png', 'paint.slate.png'];
    const at = (held: number, made: string[]) => menusJudged!({ ...bare, menus: menusRow!({ [MENUS_ROW!]: { [TRIPWIRE.window]: windowOf('slate', held, made) } })! }, FAMILIES);
    expect(at(TRIPWIRE.bytes - 1, all).faults).toEqual([]);
    expect(at(TRIPWIRE.bytes, all).faults.length).toBe(1);
    expect(at(TRIPWIRE.bytes, all).faults[0]).toContain(`at or over the tripwire of ${TRIPWIRE.mb} MB`);
    // The same held, a byte under with every row made: a row never made carries it to the line, and is named.
    const hidden = at(TRIPWIRE.bytes - 30, ['shown.png', 'paint.slate.png']);
    expect(hidden.faults.length).toBe(1);
    expect(hidden.faults[0]).toContain('hidden.png');
    expect(at(TRIPWIRE.bytes - 31, ['shown.png', 'paint.slate.png']).faults).toEqual([]);
    // Every window is judged, not the tripwire's alone: another window at the line is red.
    const two = menusJudged!({ ...bare, menus: menusRow!({ [MENUS_ROW!]: { [TRIPWIRE.window]: windowOf('slate', 1, all), narrow: windowOf('desk', TRIPWIRE.bytes, ['shown.png', 'hidden.png', 'paint.desk.png']) } })! }, FAMILIES);
    expect(two.faults.length).toBe(1);
    expect(two.faults[0]).toContain('narrow');
  }, READ_MS);

  it('the ledger\'s file tells the row: each window\'s held, its bound of the tripwire, and every row never made by name with its bytes and its windows; it moves no sum and no peak', () => {
    const bare = sum(rows, plan, CODES, null, FAMILIES);
    const menus = menusRow!({ [MENUS_ROW!]: { narrow: windowOf('desk', 100, ['shown.png', 'paint.desk.png'], { 'hidden.png': 30 }), [TRIPWIRE.window]: windowOf('slate', 90, ['shown.png'], { 'hidden.png': 30, 'paint.slate.png': 50 }) } })!;
    const text = ledgerText({ ...bare, menus } as unknown as Parameters<typeof ledgerText>[0]);
    const lines = text.split('\n').filter((l) => l.startsWith(`# ${MENUS} ${'played'}\t`));
    expect(lines.some((l) => l.includes('narrow') && l.includes(`of the tripwire of ${TRIPWIRE.mb} MB`))).toBe(true);
    const never = text.split('\n').filter((l) => l.startsWith('# never made\t'));
    expect(never.map((l) => l.split('\t').slice(1, 3))).toEqual([['hidden.png', '30'], ['paint.slate.png', '50']]);
    expect(never[0]).toContain(`narrow, ${TRIPWIRE.window}`);
    expect(never[1]!.split('\t')[3]).toBe(TRIPWIRE.window);
    expect(text.split('\n').filter((l) => !l.startsWith(`# ${MENUS} played\t`) && !l.startsWith('# never made\t')).join('\n'), 'nothing else of the ledger moves').toBe(ledgerText(bare));
  }, READ_MS);

  it('M12.8: the tree\'s record holds the menus\' row of every window the page\'s row was measured in, and each window\'s bound stands under the tripwire', () => {
    const m = measure() as unknown as { menus?: MenusRow | null; page: { windows: Record<string, unknown> } | null };
    expect(m.menus, `${PAGE_RECORD} holds the row \`${MENUS_ROW}\` (node tests/doorways/picture-memory-check.mjs --write makes it)`).toBeTruthy();
    const j = menusJudged!(m);
    expect(j.faults).toEqual([]);
    expect(j.windows.map((w) => w.window)).toEqual(Object.keys(m.page!.windows));
    for (const w of j.windows) expect(w.bytes, w.window).toBeLessThan(TRIPWIRE.bytes);
    const text = readFileSync(resolve(root, LEDGER), 'utf8');
    expect(text.split('\n').filter((l) => l.startsWith(`# ${MENUS} played\t`)).length).toBeGreaterThan(0);
  }, READ_MS);
});

describe('a picture of one land is counted with its land alone (the word `land` of a pack\'s row)', () => {
  /** A PNG's first bytes: the signature and an IHDR chunk that names a size. */
  function pngHeader(width: number, height: number, tail = 0): Uint8Array {
    const bytes = new Uint8Array(33 + tail);
    bytes.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13, 0x49, 0x48, 0x44, 0x52]);
    const view = new DataView(bytes.buffer);
    view.setUint32(16, width);
    view.setUint32(20, height);
    return bytes;
  }
  type Made = { size: [number, number]; hold?: string; land?: unknown; window?: unknown; tail?: number };
  function made(files: Record<string, Made>): string {
    const dir = mkdtempSync(join(tmpdir(), 'one-land-'));
    for (const [file, f] of Object.entries(files)) {
      mkdirSync(dirname(join(dir, 'pics', file)), { recursive: true });
      writeFileSync(join(dir, 'pics', file), pngHeader(f.size[0], f.size[1], f.tail ?? 0));
    }
    writeFileSync(join(dir, 'pics', PACK_FILE), JSON.stringify({ sheets: Object.entries(files).map(([file, f]) => ({ file, ...(f.hold ? { hold: f.hold } : {}), ...(f.land !== undefined ? { land: f.land } : {}), ...(f.window !== undefined ? { window: f.window } : {}) })) }));
    return dir;
  }
  const measured = (dir: string) => measure({ dir, own: [], page: null, played: null, forecasts: [], codes: CODES, families: FAMILIES } as Parameters<typeof measure>[0]);
  // Three views, a land each, the second the heaviest; a picture of every land; a bar of the base. No name holds a code.
  const VIEWS: Record<string, Made> = {
    'view.one.png': { size: [100, 100], hold: MENUS, land: 'ZZ1', tail: 40 },
    'view.two.png': { size: [200, 100], hold: MENUS, land: 'ZZ2', tail: 30 },
    'view.three.png': { size: [100, 150], hold: MENUS, land: 'ZZ3', tail: 20 },
    'rider.png': { size: [60, 40], hold: MENUS },
    'bar.png': { size: [10, 10] },
  };
  const loaded = (file: string) => VIEWS[file]!.size[0] * VIEWS[file]!.size[1] * pixel;

  it('RED FIRST: three views, a land each: the menus count the rows without the word and the heaviest land\'s view, never the three; the kept bytes count every file', () => {
    expect(LAND_FIELD).toBe('land');
    const dir = made(VIEWS);
    try {
      expect([...landsOf!(dir)]).toEqual([['pics/view.one.png', 'ZZ1'], ['pics/view.two.png', 'ZZ2'], ['pics/view.three.png', 'ZZ3']]);
      const m = sides(measured(dir));
      expect(m.groups.find((g) => g.group === MENUS)).toEqual({ group: MENUS, files: 2, bytes: loaded('rider.png') + loaded('view.two.png') });
      const kept = (file: string) => 33 + (VIEWS[file]!.tail ?? 0);
      expect((m as unknown as { keptBytes: number }).keptBytes).toBe(['view.one.png', 'view.two.png', 'view.three.png', 'rider.png'].reduce((n, f) => n + kept(f), 0));
      expect(m.menusBytes).toBe(loaded('bar.png') + loaded('rider.png') + loaded('view.two.png') + (m as unknown as { keptBytes: number }).keptBytes);
      expect(m.lands).toEqual({ counted: 'ZZ2', of: [{ land: 'ZZ1', files: 1, bytes: loaded('view.one.png') }, { land: 'ZZ2', files: 1, bytes: loaded('view.two.png') }, { land: 'ZZ3', files: 1, bytes: loaded('view.three.png') }] });
      expect((m as unknown as { rows: unknown[] }).rows.length, 'every picture keeps its row').toBe(5);
      expect(m.faults).toEqual([]);
      // The ledger's file: the rows in no sum by name, why, and a line a land.
      const text = ledgerText(measured(dir));
      const lines = text.split('\n').filter((l) => l.startsWith(`# ${OTHER_LAND}\t`));
      expect(lines.slice(0, 2).map((l) => l.split('\t')[1])).toEqual(['pics/view.one.png', 'pics/view.three.png']);
      expect(lines[2]).toContain('2 files');
      expect(text.split('\n').filter((l) => l.startsWith(`# ${LAND_FIELD}\t`)).map((l) => l.split('\t').slice(1, 3).join(' '))).toEqual(['ZZ1 1 files', 'ZZ2 1 files', 'ZZ3 1 files']);
    } finally { rmSync(dir, { recursive: true, force: true }); }
  }, READ_MS);

  it('a picture two lands share is counted with each of them; of equals the first by name; a tree without the word has no line of it', () => {
    const dir = made({ ...VIEWS, 'shared.png': { size: [300, 100], hold: MENUS, land: ['ZZ1', 'ZZ3'] } });
    try {
      const m = sides(measured(dir));
      // ZZ1: 100*100 + 300*100; ZZ3: 100*150 + 300*100, the heavier.
      expect(m.lands!.counted).toBe('ZZ3');
      expect(m.groups.find((g) => g.group === MENUS)!.bytes).toBe(loaded('rider.png') + loaded('view.three.png') + 300 * 100 * pixel);
    } finally { rmSync(dir, { recursive: true, force: true }); }
    const equal = sides(sum([row(MENUS, 'a.png', 8, MENUS, { land: 'ZZ2' }), row(MENUS, 'b.png', 8, MENUS, { land: 'ZZ1' })], plan, CODES, null, FAMILIES));
    expect(equal.lands!.counted).toBe('ZZ1');
    const plain = sum([row(BASE, 'kit.png', 8, RUN), row(MENUS, 'b.png', 8, MENUS)], plan, CODES, null, FAMILIES);
    expect(sides(plain).lands ?? null).toBeNull();
    expect(ledgerText(plain)).not.toContain(`# ${LAND_FIELD}\t`);
  }, READ_MS);

  it('the two words together: a window\'s and a land\'s rows are each counted for one alone', () => {
    const m = sides(sum([
      row(MENUS, 'paint.desk.png', 40, MENUS, { window: 'desk' }),
      row(MENUS, 'paint.slate.png', 50, MENUS, { window: 'slate' }),
      row(MENUS, 'view.one.png', 7, MENUS, { land: 'ZZ1' }),
      row(MENUS, 'view.two.png', 9, MENUS, { land: 'ZZ2' }),
      row(MENUS, 'rider.png', 1, MENUS),
    ], plan, CODES, null, FAMILIES));
    expect(m.groups.find((g) => g.group === MENUS)).toEqual({ group: MENUS, files: 3, bytes: 50 + 9 + 1 });
    expect(m.lands!.counted).toBe('ZZ2');
  }, READ_MS);

  it('the red control: a word that is no land\'s code is a fault, and its picture is counted with every land', () => {
    const m = sides(sum([row(MENUS, 'view.one.png', 7, MENUS, { land: 'ZZ1' }), row(MENUS, 'view.odd.png', 5, MENUS, { land: 'nowhere' }), row(MENUS, 'view.none.png', 3, MENUS, { land: [] })], plan, CODES, null, FAMILIES));
    expect(m.faults.length).toBe(2);
    expect(m.faults[0]).toContain('view.odd.png');
    expect(m.faults[0]).toContain('counted with every land');
    expect(m.groups.find((g) => g.group === MENUS)!.bytes).toBe(7 + 5 + 3);
  }, READ_MS);

  it('the bound of the menus\' played row counts of the rows that bear the word those of one land alone, the heaviest of them never made', () => {
    const rows = [row(MENUS, 'shown.png', 20, MENUS), row(MENUS, 'view.one.png', 7, MENUS, { land: 'ZZ1' }), row(MENUS, 'view.two.png', 9, MENUS, { land: 'ZZ2' }), row(MENUS, 'view.three.png', 8, MENUS, { land: 'ZZ3' })];
    const bare = sum(rows, plan, CODES, null, FAMILIES);
    const window = (made: string[]): MenusWindow => ({ family: null, held: 100, at: 'map/map', moments: 3, made, never: {} });
    // The showing made the view of ZZ1 alone: of the two never made one alone can stand in its place, the heavier.
    const j = menusJudged!({ ...bare, menus: menusRow!({ [MENUS_ROW!]: { [TRIPWIRE.window]: window(['shown.png', 'view.one.png']) } })! }, FAMILIES);
    expect(j.windows[0]!.never).toEqual([{ file: 'view.three.png', bytes: 8 }, { file: 'view.two.png', bytes: 9 }]);
    expect(j.windows[0]!.neverBytes, 'one land\'s alone: the heaviest never made').toBe(9);
    expect(j.windows[0]!.bytes).toBe(100 + 9);
  }, READ_MS);
});
