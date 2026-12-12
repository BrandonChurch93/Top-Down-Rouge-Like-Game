// A PICTURE OF ONE WINDOW IS COUNTED WITH ITS WINDOW ALONE (the third screens' agent's finding of Dec 5, 2026,
// 4:13 AM MT, for kit/REQUESTS.md R132; the lead's yes of 4:59 AM MT: "the ledger counts the rows without the
// window's word plus the heaviest family's, read from pack.json sheets[], red first").
// THE WORD: a row of a pack's `sheets[]` may carry `window` (the kit's WINDOW_KEY, pipeline/art/ui_kit.mjs; the
// screens' reader, src/ui/kit-register.ts `KitPart.window`): a family of the window rule (src/data/ui/rules.json
// `shapes`), or a list of them where windows share a picture. A window fetches and decodes the rows of its own
// family alone, so no window holds two families' pictures together.
// THE RULE (src/app/doorways/picture-memory.mjs, `sum`, WINDOW_WHY): of the pictures that carry the word, the
// sums and the peak count those of ONE family, the one whose window stands highest (the peak with its rows; of
// equals the heavier rows, then the first by name); every row stays a row of the ledger, and those in no sum are
// named in lines of their own. The KEPT bytes count every file (PICK: a window that changes its family, a phone
// turned, a computer's window pulled narrow, keeps what it fetched; the worst case, as the base). A word that is
// no family is a fault and its picture is counted in every window, the heavy side.
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import * as ledger from '../../src/app/doorways/picture-memory.mjs';

const { BASE, CHANNELS, LEDGER, MENUS, PACK_FILE, SHIPS, holdsOf, ledgerText, measure, planLine, sum } = ledger;
/** Read as they stand, so that the file fails in its tests and not at its head while the names are not there. */
const { OTHER_WINDOW, WINDOW_FIELD, WINDOW_WHY, familiesOf, windowsOf } = ledger as unknown as {
  OTHER_WINDOW?: string; WINDOW_FIELD?: string; WINDOW_WHY?: string;
  familiesOf?: () => string[]; windowsOf?: (dir: string) => Map<string, unknown>;
};
type Windows = { counted: string; of: { window: string; files: number; bytes: number; peakBytes: number }[] } | null;
const windowsIn = (m: unknown): Windows | undefined => (m as { windows?: Windows }).windows;

const root = resolve(__dirname, '..', '..');
// The file's own patience (no number of the game; the lead's rule of Dec 4, 2026, 1:22 AM MT: a test that
// reads a pack or pictures names its own limit, of a minute at least).
const READ_MS = 60_000;
const pixel = CHANNELS.length;
const plan = planLine();
/** Made families and made codes: nothing of the game's is typed. */
const FAMILIES = ['desk', 'slate', 'tall', 'long'];
const CODES = ['ZZ1', 'ZZ2'];

/** A PNG's first bytes: the signature and an IHDR chunk that names a size. */
function pngHeader(width: number, height: number, tail = 0): Uint8Array {
  const bytes = new Uint8Array(33 + tail);
  bytes.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13, 0x49, 0x48, 0x44, 0x52]);
  const view = new DataView(bytes.buffer);
  view.setUint32(16, width);
  view.setUint32(20, height);
  return bytes;
}

type Made = { size: [number, number]; hold?: string; window?: unknown; tail?: number };
/** A made folder of pictures and the pack that names them. */
function made(files: Record<string, Made>): string {
  const dir = mkdtempSync(join(tmpdir(), 'one-window-'));
  for (const [file, f] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, 'pics', file)), { recursive: true });
    writeFileSync(join(dir, 'pics', file), pngHeader(f.size[0], f.size[1], f.tail ?? 0));
  }
  writeFileSync(join(dir, 'pics', PACK_FILE), JSON.stringify({ sheets: Object.entries(files).map(([file, f]) => ({ file, ...(f.hold ? { hold: f.hold } : {}), ...(f.window !== undefined ? { window: f.window } : {}) })) }));
  return dir;
}
const measured = (dir: string) => measure({ dir, own: [], page: null, played: null, forecasts: [], codes: CODES, families: FAMILIES } as Parameters<typeof measure>[0]);
const of = (m: { groups: { group: string; files: number; bytes: number }[] }, group: string) => m.groups.find((g) => g.group === group)!;

/** Four paintings, one a made family, the second the heaviest; a menus' picture of every window; a bar of the base. */
const PAINTINGS: Record<string, Made> = {
  'paint.desk.png': { size: [1920, 1080], hold: MENUS, window: 'desk', tail: 400 },
  'paint.slate.png': { size: [2048, 1536], hold: MENUS, window: 'slate', tail: 300 },
  'paint.tall.png': { size: [1179, 2556], hold: MENUS, window: 'tall', tail: 200 },
  'paint.long.png': { size: [2556, 1179], hold: MENUS, window: 'long', tail: 100 },
  'rider.png': { size: [600, 400], hold: MENUS },
  'bar.png': { size: [100, 10] },
};
const loaded = (file: string) => PAINTINGS[file]!.size[0] * PAINTINGS[file]!.size[1] * pixel;

describe('a picture of one window is counted with its window alone', () => {
  it('reads the word from the pack\'s sheets[]: a family or a list of families; a row without it is in no map', () => {
    expect(WINDOW_FIELD).toBe('window');
    const dir = made({ 'a.png': { size: [4, 4], hold: MENUS, window: 'desk' }, 'b.png': { size: [4, 4], hold: MENUS, window: ['tall', 'long'] }, 'c.png': { size: [4, 4], hold: MENUS } });
    try {
      expect([...windowsOf!(dir)]).toEqual([['pics/a.png', 'desk'], ['pics/b.png', ['tall', 'long']]]);
      expect([...holdsOf(dir).keys()]).toEqual(['pics/a.png', 'pics/b.png', 'pics/c.png']);
    } finally { rmSync(dir, { recursive: true, force: true }); }
  }, READ_MS);

  it('the families are the window rule\'s own, read from the data by name', () => {
    const shapes = (JSON.parse(readFileSync(resolve(root, 'src', 'data', 'ui', 'rules.json'), 'utf8')) as { shapes: Record<string, unknown> }).shapes;
    expect(familiesOf!()).toEqual(Object.keys(shapes));
    expect(familiesOf!().length).toBeGreaterThan(1);
  }, READ_MS);

  it('RED FIRST: four paintings, one a window: the menus count the rows without the word and the heaviest window\'s painting, never the four', () => {
    const dir = made(PAINTINGS);
    try {
      const m = measured(dir);
      const rider = loaded('rider.png');
      const heaviest = loaded('paint.slate.png');
      expect(of(m, MENUS)).toEqual({ group: MENUS, files: 2, bytes: rider + heaviest });
      expect(of(m, BASE)).toEqual({ group: BASE, files: 1, bytes: loaded('bar.png') });
      // The kept bytes count every file of the menus: a window that changes its family keeps what it fetched.
      const kept = (file: string) => 33 + (PAINTINGS[file]!.tail ?? 0);
      expect(m.keptBytes).toBe(['paint.desk.png', 'paint.slate.png', 'paint.tall.png', 'paint.long.png', 'rider.png'].reduce((n, f) => n + kept(f), 0));
      // The menus' sum by rule (told; no land stands in this tree, so the peak is the base and the kept bytes).
      const menusBytes = (m as unknown as { menusBytes: number }).menusBytes;
      expect(menusBytes).toBe(loaded('bar.png') + rider + heaviest + m.keptBytes);
      expect(m.peakBytes).toBe(loaded('bar.png') + m.keptBytes);
      // Every picture keeps its row; which window is counted, and each window's own, is said.
      expect(m.rows.length).toBe(6);
      expect(windowsIn(m)).toEqual({
        counted: 'slate',
        of: [
          { window: 'desk', files: 1, bytes: loaded('paint.desk.png'), peakBytes: loaded('bar.png') + rider + loaded('paint.desk.png') + m.keptBytes },
          { window: 'long', files: 1, bytes: loaded('paint.long.png'), peakBytes: loaded('bar.png') + rider + loaded('paint.long.png') + m.keptBytes },
          { window: 'slate', files: 1, bytes: heaviest, peakBytes: menusBytes },
          { window: 'tall', files: 1, bytes: loaded('paint.tall.png'), peakBytes: loaded('bar.png') + rider + loaded('paint.tall.png') + m.keptBytes },
        ],
      });
      expect(m.faults).toEqual([]);
    } finally { rmSync(dir, { recursive: true, force: true }); }
  }, READ_MS);

  it('a picture two windows share is counted in each of them, and the window counted is the one that stands highest', () => {
    // `tall` and `long` share a picture; with it either stands over `slate`, whose own painting is the largest single one.
    const dir = made({ ...PAINTINGS, 'shared.png': { size: [2000, 1000], hold: MENUS, window: ['tall', 'long'] } });
    try {
      const m = measured(dir);
      const shared = 2000 * 1000 * pixel;
      // Of equals (tall and long weigh the same) the first by name.
      expect(windowsIn(m)!.counted).toBe('long');
      expect(of(m, MENUS)).toEqual({ group: MENUS, files: 3, bytes: loaded('rider.png') + loaded('paint.long.png') + shared });
      expect(windowsIn(m)!.of.find((w) => w.window === 'tall')).toMatchObject({ files: 2, bytes: loaded('paint.tall.png') + shared });
      expect(windowsIn(m)!.of.find((w) => w.window === 'slate')).toMatchObject({ files: 1, bytes: loaded('paint.slate.png') });
    } finally { rmSync(dir, { recursive: true, force: true }); }
  }, READ_MS);

  it('where the peak is the same in every window (a land stands over the menus), the window with the heavier rows is the one counted', () => {
    const row = (file: string, w: number, h: number, group: string, hold: string | null, window?: string) => ({ group, file, width: w, height: h, bytes: w * h * pixel, hold, kept: 0, ...(window ? { window } : {}) });
    const m = sum([
      row('land/zz1/sheet.png', 2048, 2048, 'ZZ1', null),
      row('menus/a.png', 100, 100, MENUS, MENUS, 'desk'),
      row('menus/b.png', 200, 200, MENUS, MENUS, 'tall'),
    ], plan, CODES, null, FAMILIES);
    expect(m.peakWith).toBe('ZZ1');
    expect(windowsIn(m)!.counted).toBe('tall');
    expect(of(m, MENUS)).toEqual({ group: MENUS, files: 1, bytes: 200 * 200 * pixel });
    expect(windowsIn(m)!.of.map((w) => w.peakBytes)).toEqual([m.peakBytes, m.peakBytes]);
  }, READ_MS);

  it('the ledger\'s file keeps every picture\'s row, names each row that is in no sum and why, and gives each window a line', () => {
    const dir = made(PAINTINGS);
    try {
      const lines = ledgerText(measured(dir)).split('\n');
      expect(lines.filter((l) => l !== '' && !l.startsWith('#')).length).toBe(1 + 6);
      expect(lines.filter((l) => l.startsWith(`# ${OTHER_WINDOW}\t`))).toEqual([
        `# ${OTHER_WINDOW}\tpics/paint.desk.png\t1920\t1080\t${loaded('paint.desk.png')}\tdesk`,
        `# ${OTHER_WINDOW}\tpics/paint.long.png\t2556\t1179\t${loaded('paint.long.png')}\tlong`,
        `# ${OTHER_WINDOW}\tpics/paint.tall.png\t1179\t2556\t${loaded('paint.tall.png')}\ttall`,
        `# ${OTHER_WINDOW}\t3 files\t${ledger.mb(loaded('paint.desk.png') + loaded('paint.long.png') + loaded('paint.tall.png'))} MB\t${WINDOW_WHY}`,
      ]);
      expect(lines.filter((l) => l.startsWith(`# ${WINDOW_FIELD}\t`))).toEqual([
        `# ${WINDOW_FIELD}\tdesk\t1 files\t${ledger.mb(loaded('paint.desk.png'))} MB\tin no sum`,
        `# ${WINDOW_FIELD}\tlong\t1 files\t${ledger.mb(loaded('paint.long.png'))} MB\tin no sum`,
        `# ${WINDOW_FIELD}\tslate\t1 files\t${ledger.mb(loaded('paint.slate.png'))} MB\tcounted: the heaviest`,
        `# ${WINDOW_FIELD}\ttall\t1 files\t${ledger.mb(loaded('paint.tall.png'))} MB\tin no sum`,
      ]);
      expect(lines).toContain(`# sum\t${MENUS}\t2 files\t${ledger.mb(loaded('rider.png') + loaded('paint.slate.png'))} MB`);
      expect(WINDOW_WHY).toMatch(/its own family alone/);
      expect(WINDOW_WHY).toMatch(/kept/);
    } finally { rmSync(dir, { recursive: true, force: true }); }
  }, READ_MS);

  it('a folder where no row carries the word reads as it did: no line of a window, every picture in its sum', () => {
    const bare = Object.fromEntries(Object.entries(PAINTINGS).map(([file, f]) => [file, { size: f.size, hold: f.hold, tail: f.tail }])) as Record<string, Made>;
    const dir = made(bare);
    try {
      const m = measured(dir);
      expect(windowsIn(m)).toBeNull();
      expect(of(m, MENUS)).toEqual({ group: MENUS, files: 5, bytes: ['paint.desk.png', 'paint.slate.png', 'paint.tall.png', 'paint.long.png', 'rider.png'].reduce((n, f) => n + loaded(f), 0) });
      const text = ledgerText(m);
      expect(text).not.toContain(`# ${OTHER_WINDOW}`);
      expect(text).not.toContain(`# ${WINDOW_FIELD}\t`);
    } finally { rmSync(dir, { recursive: true, force: true }); }
  }, READ_MS);

  it('the red control: a word that is no family, an empty list and a word that is no name are faults, and such a picture is counted in every window', () => {
    for (const [word, says] of [['slat', /"slat"/], [[], /\[\]/], [7, /7/], [['desk', 'nowhere'], /nowhere/]] as [unknown, RegExp][]) {
      const dir = made({ ...PAINTINGS, 'odd.png': { size: [300, 300], hold: MENUS, window: word } });
      try {
        const m = measured(dir);
        const fault = m.faults.filter((f) => f.startsWith('pics/odd.png: '));
        expect(fault.length, JSON.stringify(word)).toBe(1);
        expect(fault[0]).toMatch(says);
        expect(fault[0]).toContain(FAMILIES.join(', '));
        // Counted with the heaviest window, whichever it is: the heavy side.
        expect(of(m, MENUS)).toEqual({ group: MENUS, files: 3, bytes: loaded('rider.png') + loaded('paint.slate.png') + 300 * 300 * pixel });
      } finally { rmSync(dir, { recursive: true, force: true }); }
    }
  }, READ_MS);

  it('THE TREE: every word of a window in a shipped pack is a family of the window rule, the ledger\'s file says which window is counted, and no picture has lost its row', () => {
    const m = measure();
    const words = windowsOf!(resolve(root, SHIPS));
    const families = familiesOf!();
    for (const [file, word] of words) for (const one of Array.isArray(word) ? word : [word]) expect(families, `${file}: ${JSON.stringify(word)}`).toContain(one);
    const text = readFileSync(resolve(root, LEDGER), 'utf8');
    const windows = windowsIn(m);
    if (words.size === 0) {
      expect(windows).toBeNull();
      expect(text).not.toContain(`# ${OTHER_WINDOW}`);
    } else {
      expect(windows!.of.map((w) => w.window).sort()).toEqual([...new Set([...words.values()].flat() as string[])].sort());
      expect(text).toContain(`# ${WINDOW_FIELD}\t${windows!.counted}\t`);
      const out = m.rows.filter((r) => words.has(r.file) && ![words.get(r.file)].flat().includes(windows!.counted));
      for (const r of out) expect(text, r.file).toContain(`# ${OTHER_WINDOW}\t${r.file}\t`);
      // The sums hold the rows without the word and the counted window's, and no other.
      // (A land's sum is its whole; what the peak counts of it, its heaviest level, stands beside: tests/doorways/level-row.test.ts.)
      expect(m.groups.reduce((n, g) => n + (g.whole ?? g.bytes), 0)).toBe(m.rows.filter((r) => !out.includes(r)).reduce((n, r) => n + (r.bytes ?? 0), 0));
    }
    expect(text.split('\n').filter((l) => l !== '' && !l.startsWith('#')).length - 1).toBe(m.rows.length);
  }, READ_MS);
});
