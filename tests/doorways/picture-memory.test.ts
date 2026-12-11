// The ledger of picture memory (game-plan/STORES.md section 4, l.175): the file is current, no sheet is wider
// than the plan's side, the peak stands under the plan's danger line. The two numbers are the plan's, read by
// src/app/doorways/picture-memory.mjs from the plan's own sentence; this file types neither.
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ASKED, BASE, CHANNELS, HOLDS, HOLD_FIELD, KEPT, LEDGER, MENUS, OVER, PACK_FILE, PAGE_GRAIN_BYTES, PAGE_RECORD, PAGE_STATES, PLAYED, PLAYED_STATE, RUN, SHIPS, TRIPWIRE, groupOf, holdsOf, landCodes, ledgerText, mb, measure, pageRecordText, pageRow, pictureSize, planLine, playedJudged, playedRow, sum } from '../../src/app/doorways/picture-memory.mjs';

const root = resolve(__dirname, '..', '..');
const plan = planLine();
const codes = landCodes();
const pixel = CHANNELS.length;
// The test's own patience (no number of the game; the lead's rule of Dec 4, 2026, 1:22 AM MT: a test that
// reads a pack or pictures names its own limit, of a minute at least, and stands on no default).
const READ_MS = 60_000;

/** A PNG's first bytes: the signature and an IHDR chunk that names a size. */
function pngHeader(width: number, height: number): Uint8Array {
  const bytes = new Uint8Array(33);
  bytes.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13, 0x49, 0x48, 0x44, 0x52]);
  const view = new DataView(bytes.buffer);
  view.setUint32(16, width);
  view.setUint32(20, height);
  return bytes;
}

/** A folder of pictures and packs made for one test: `files` are pictures by path, `packs` the pack.json of a folder. */
function shipped(files: Record<string, [number, number]>, packs: Record<string, { file: string; hold?: unknown }[]>): string {
  const dir = mkdtempSync(join(tmpdir(), 'picture-ledger-'));
  for (const [file, [w, h]] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, file)), { recursive: true });
    writeFileSync(join(dir, file), pngHeader(w, h));
  }
  for (const [folder, sheets] of Object.entries(packs)) {
    mkdirSync(join(dir, folder), { recursive: true });
    writeFileSync(join(dir, folder, PACK_FILE), JSON.stringify({ sheets }));
  }
  return dir;
}

describe('the ledger of picture memory (game-plan/STORES.md section 4)', () => {
  it('M12.8: the ledger file is current, no sheet is wider than the plan\'s side, and the peak stands under the danger line', () => {
    const m = measure();
    expect(m.faults).toEqual([]);
    expect(existsSync(resolve(root, LEDGER)), `${LEDGER} exists`).toBe(true);
    expect(readFileSync(resolve(root, LEDGER), 'utf8'), `${LEDGER} is current (node src/app/doorways/picture-memory.mjs makes it)`).toBe(ledgerText(m));
    expect(m.peakBytes).toBeLessThan(plan.dangerBytes);
    for (const r of m.rows) expect(Math.max(r.width ?? Infinity, r.height ?? Infinity), r.file).toBeLessThanOrEqual(plan.sideMax);
  }, READ_MS);

  it('reads the two numbers from the plan\'s own sentence', () => {
    const line = readFileSync(resolve(root, 'game-plan', 'STORES.md'), 'utf8').split('\n')[plan.line - 1]!;
    expect(line).toContain(`Sprite sheets are ${plan.sideMax} px a side at most`);
    expect(line).toContain(`danger line at about ${plan.dangerMb} MB`);
    expect(plan.dangerBytes).toBeGreaterThan(plan.dangerMb);
    expect(() => planLine('no such line')).toThrow();
  });

  it('reads a picture\'s size from its own header, and says so when it cannot', () => {
    expect(pictureSize(pngHeader(plan.sideMax, 2))).toEqual({ width: plan.sideMax, height: 2 });
    const gif = new Uint8Array(10);
    gif.set([...'GIF89a'].map((c) => c.charCodeAt(0)));
    new DataView(gif.buffer).setUint16(6, 3, true);
    new DataView(gif.buffer).setUint16(8, 5, true);
    expect(pictureSize(gif)).toEqual({ width: 3, height: 5 });
    expect(pictureSize(new Uint8Array(64))).toBeNull();
    const m = sum([{ group: BASE, file: 'unread.png', width: null, height: null, bytes: null }], plan, codes);
    expect(m.faults.join(' ')).toContain('unread.png');
  }, READ_MS);

  it('refuses a sheet wider than the plan\'s side, on either side', () => {
    const wide = plan.sideMax + 1;
    for (const [width, height] of [[wide, 1], [1, wide]] as const) {
      const m = sum([{ group: BASE, file: 'wide.png', width, height, bytes: width * height * pixel }], plan, codes);
      expect(m.faults.length, `${width} by ${height}`).toBe(1);
    }
    const fits = sum([{ group: BASE, file: 'fits.png', width: plan.sideMax, height: plan.sideMax, bytes: plan.sideMax * plan.sideMax * pixel }], plan, codes);
    expect(fits.faults).toEqual([]);
  }, READ_MS);

  it('counts the base and the heaviest land as the peak, for a land\'s sheets are released when it is left', () => {
    const [first, second] = codes as [string, string];
    const row = (group: string, file: string, bytes: number) => ({ group, file, width: 1, height: 1, bytes });
    const third = Math.floor(plan.dangerBytes / 3);
    const m = sum([row(BASE, 'kit.png', third), row(first, 'a.png', third), row(second, 'b.png', third + 1)], plan, codes);
    expect(m.peakBytes).toBe(third + third + 1);
    expect(m.peakLand).toBe(second);
    expect(m.faults, 'two lands that are never loaded together stand under the line').toEqual([]);
    const over = sum([row(BASE, 'kit.png', third), row(first, 'a.png', plan.dangerBytes - third)], plan, codes);
    expect(over.faults.length, 'the peak at the danger line is refused').toBe(1);
  }, READ_MS);

  // SINCE DEC 10, 2026 (the lead's ruling of 2:39 PM MT, pr44; tests/doorways/menus-side.test.ts): the peak the danger
  // line judges is the LANDS' side; the menus' sum by rule is a told line, judged by its played row.
  it('M12.8: the peak is the base and the heaviest land, the menus\' sum by rule is told beside it, the hold read from the pack\'s field', () => {
    // The tree as it stands: every picture counted with the menus is one its pack marks so, and no other.
    const m = measure();
    const marked = holdsOf(resolve(root, SHIPS));
    for (const word of marked.values()) expect(HOLDS, `a pack's ${HOLD_FIELD}`).toContain(word);
    expect(m.rows.filter((r) => r.group === MENUS).map((r) => r.file).sort()).toEqual([...marked].filter(([, hold]) => hold === MENUS).map(([file]) => file).sort());
    // The same of the two words of Dec 4, 2026 (`over`, `asked`): a group holds the pictures its word marks, and no other.
    for (const word of [OVER, ASKED]) expect(m.rows.filter((r) => r.group === word).map((r) => r.file).sort(), word).toEqual([...marked].filter(([, hold]) => hold === word).map(([file]) => file).sort());
    for (const r of m.rows) if (marked.get(r.file) === RUN) expect(r.group, r.file).toBe(BASE);
    const bytesOf = (group: string): number => m.groups.find((g) => g.group === group)!.bytes;
    // The kept bytes (the lead's ruling of Dec 3, 2026, 3:30 PM MT): the menus' files as they lie under public/,
    // byte for byte, and no other file's; they stand in the peak beside the base and the heaviest.
    const lying = (file: string): number => readFileSync(resolve(root, SHIPS, file)).length;
    // (Since Dec 4, 2026 the files marked `over` and `asked` are kept as the menus' are; the pictures marked `over` and
    // `asked` can stand beside the menus and beside a land, so the peak counts them with either.)
    for (const r of m.rows) expect(r.kept, r.file).toBe(KEPT.includes(r.group) ? lying(r.file) : 0);
    expect(m.keptBytes).toBe(m.rows.filter((r) => KEPT.includes(r.group)).reduce((n, r) => n + lying(r.file), 0));
    // The page's own textures (the lead's ruling of Dec 4, 2026, 12:37 PM MT): the record the played check wrote
    // stands in the tree, and the menus' sum counts what the page makes with the menus shown, the peak (a
    // land's) what it makes in a ride.
    expect(m.page, `${PAGE_RECORD} stands (node tests/doorways/picture-memory-check.mjs --write makes it)`).not.toBeNull();
    expect(m.page).toEqual(pageRow(JSON.parse(readFileSync(resolve(root, PAGE_RECORD), 'utf8'))));
    const [shown, ride] = PAGE_STATES.map((state) => m.page![state as 'shown' | 'ride'].bytes) as [number, number];
    expect(m.peakBytes).toBe(bytesOf(BASE) + bytesOf(OVER) + bytesOf(ASKED) + m.keptBytes + Math.max(...codes.map((code) => bytesOf(code))) + ride);
    expect(m.menusBytes).toBe(bytesOf(BASE) + bytesOf(OVER) + bytesOf(ASKED) + m.keptBytes + bytesOf(MENUS) + shown);

    // The sums: the menus and a land are never held together; each stands beside the base on its own side.
    const [first, second] = codes as [string, string];
    const row = (group: string, file: string, bytes: number, hold: string | null = null) => ({ group, file, width: 1, height: 1, bytes, hold });
    const third = Math.floor(plan.dangerBytes / 3);
    const menusHeaviest = sum([row(BASE, 'kit.png', third, RUN), row(BASE, 'old.png', 1), row(MENUS, 'road.png', third + 2, MENUS), row(first, 'a.png', third), row(second, 'b.png', third + 1)], plan, codes);
    expect(menusHeaviest.faults).toEqual([]);
    expect(menusHeaviest.peakBytes, 'the menus are the heavier: the peak is still the heaviest land\'s').toBe(third + 1 + third + 1);
    expect(menusHeaviest.peakWith).toBe(second);
    expect(menusHeaviest.peakLand).toBe(second);
    expect(menusHeaviest.menusBytes).toBe(third + 1 + third + 2);
    const landHeaviest = sum([row(BASE, 'kit.png', third, RUN), row(MENUS, 'road.png', third, MENUS), row(first, 'a.png', third + 1)], plan, codes);
    expect(landHeaviest.faults, 'the menus and a land, each under the line beside the base, are never loaded together').toEqual([]);
    expect(landHeaviest.peakBytes).toBe(third + third + 1);
    expect(landHeaviest.peakWith).toBe(first);
    const over = sum([row(BASE, 'kit.png', third, RUN), row(MENUS, 'road.png', plan.dangerBytes - third, MENUS)], plan, codes);
    expect(over.faults, 'the base and the menus at the danger line by rule: told, the played row judges that side').toEqual([]);
    expect(over.menusBytes).toBe(plan.dangerBytes);
    expect(ledgerText(menusHeaviest)).toContain(`# sum\t${MENUS}\t1 files`);
    expect(ledgerText(menusHeaviest)).toContain(`# peak\tthe base and ${second}\t`);
    expect(ledgerText(menusHeaviest)).toContain(`# ${MENUS}\tthe base and the menus\t`);

    // The kept bytes stand beside a land too, where the menus' pictures do not; a kept byte of a row that is not
    // of the menus is not counted.
    const kept = (group: string, file: string, bytes: number, hold: string | null, packed: number) => ({ ...row(group, file, bytes, hold), kept: packed });
    const withKept = sum([row(BASE, 'kit.png', third, RUN), kept(MENUS, 'road.png', third, MENUS, 7), kept(BASE, 'bar.png', 1, RUN, 5), row(first, 'a.png', third + 1)], plan, codes);
    expect(withKept.faults).toEqual([]);
    expect(withKept.keptBytes).toBe(7);
    expect(withKept.peakWith).toBe(first);
    expect(withKept.peakBytes).toBe(third + 1 + 7 + third + 1);
    expect(ledgerText(withKept)).toContain(`# kept\tthe files of the ${MENUS}, as fetched\t1 files`);
    expect(ledgerText(withKept)).toContain(`# peak\tthe base, the kept bytes of the ${MENUS}' files and ${first}\t`);
    // The red control of the kept bytes: the same rows stand under the line without them and at it with them.
    const room = plan.dangerBytes - (third + third + 1);
    expect(sum([row(BASE, 'kit.png', third, RUN), kept(MENUS, 'road.png', third, MENUS, room - 1), row(first, 'a.png', third + 1)], plan, codes).faults).toEqual([]);
    const keptOver = sum([row(BASE, 'kit.png', third, RUN), kept(MENUS, 'road.png', third, MENUS, room), row(first, 'a.png', third + 1)], plan, codes);
    expect(keptOver.faults.length, 'the kept bytes carry the peak to the danger line').toBe(1);
    expect(keptOver.faults[0]).toContain('kept bytes');
  }, READ_MS);

  it('M12.8: a picture marked over or asked is let go while a ride goes and can stand beside a land: the peak counts it beside the heaviest land, the menus\' sum beside the menus, and each the kept bytes of their files', () => {
    expect(HOLDS).toEqual([RUN, OVER, MENUS, ASKED]);
    expect(KEPT).toEqual([MENUS, OVER, ASKED]);
    const [first, second] = codes as [string, string];
    const row = (group: string, file: string, bytes: number, hold: string | null = null, packed = 0) => ({ group, file, width: 1, height: 1, bytes, hold, kept: packed });
    const third = Math.floor(plan.dangerBytes / 3);
    const rows = [row(BASE, 'kit.png', third, RUN), row(OVER, 'defeat.png', 5, OVER, 3), row(ASKED, 'sword.png', 7, ASKED, 11), row(MENUS, 'road.png', third, MENUS, 2), row(first, 'a.png', third + 1), row(second, 'b.png', third - 1)];
    const m = sum(rows, plan, codes);
    expect(m.faults).toEqual([]);
    expect(m.peakWith).toBe(first);
    // The kept bytes: of the menus' file and of the files marked over and asked (nothing is asked of the network twice).
    expect(m.keptBytes).toBe(2 + 3 + 11);
    expect(m.peakBytes).toBe(third + 5 + 7 + (2 + 3 + 11) + third + 1);
    // Beside the menus too, on their side.
    const menusHeavier = sum([row(BASE, 'kit.png', third, RUN), row(OVER, 'defeat.png', 5, OVER, 3), row(ASKED, 'sword.png', 7, ASKED), row(MENUS, 'road.png', third + 2, MENUS, 2), row(first, 'a.png', third + 1)], plan, codes);
    expect(menusHeavier.peakWith).toBe(first);
    expect(menusHeavier.peakBytes).toBe(third + 5 + 7 + (2 + 3) + third + 1);
    expect(menusHeavier.menusBytes).toBe(third + 5 + 7 + (2 + 3) + third + 2);
    expect(ledgerText(menusHeavier)).not.toContain(`# kept\tthe files marked ${ASKED}`);
    const text = ledgerText(m);
    expect(text).toContain(`# sum\t${OVER}\t1 files`);
    expect(text).toContain(`# sum\t${ASKED}\t1 files`);
    expect(text).toContain(`# kept\tthe files marked ${OVER}, as fetched\t1 files`);
    expect(text).toContain(`# kept\tthe files marked ${ASKED}, as fetched\t1 files`);
    expect(text).toContain(`# peak\tthe base, the pictures marked ${OVER}, the pictures marked ${ASKED}, the kept bytes of the let-go files and ${first}\t`);
    // The red control: the same rows stand under the line without the picture marked over and at it with it.
    const room = plan.dangerBytes - (third + third + 1);
    expect(sum([row(BASE, 'kit.png', third, RUN), row(OVER, 'defeat.png', room - 1, OVER), row(first, 'a.png', third + 1)], plan, codes).faults).toEqual([]);
    const over = sum([row(BASE, 'kit.png', third, RUN), row(OVER, 'defeat.png', room, OVER), row(first, 'a.png', third + 1)], plan, codes);
    expect(over.faults.length, 'a picture marked over carries the peak to the danger line').toBe(1);
    expect(over.faults[0]).toContain(`the pictures marked ${OVER}`);
    expect(sum([row(BASE, 'kit.png', third, RUN), row(ASKED, 'sword.png', room, ASKED), row(first, 'a.png', third + 1)], plan, codes).faults.length, 'and so does one marked asked').toBe(1);

    // The word is the pack's: a group without its word, a word counted elsewhere, and either word on a land's sheet are faults.
    for (const word of [OVER, ASKED]) {
      expect(groupOf('kit/defeat.png', codes, word)).toBe(word);
      expect(groupOf(`lands/${first.toLowerCase()}/sheet-0.png`, codes, word), 'a land\'s sheet stays its land\'s').toBe(first);
      expect(sum([row(word, 'typed.png', pixel, null)], plan, codes).faults.length, `counted with ${word} by a list and not by the pack's field`).toBe(1);
      expect(sum([row(BASE, 'kit.png', pixel, word)], plan, codes).faults.length, `marked ${word}, counted with the base`).toBe(1);
      const onLand = sum([row(first, 'a.png', pixel, word)], plan, codes);
      expect(onLand.faults.length, `a land's sheet marked ${word}`).toBe(1);
      expect(onLand.faults[0]).toContain(first);
    }

    // The same from files: the words are read from the pack's field, and a file marked over is kept as it lies.
    const files: Record<string, [number, number]> = { 'ui/kit/defeat.png': [8, 4], 'ui/kit/bar.png': [4, 4], 'items/sword.png': [2, 2] };
    const dir = shipped(files, { ui: [{ file: 'kit/defeat.png', hold: OVER }, { file: 'kit/bar.png', hold: RUN }], items: [{ file: 'sword.png', hold: ASKED }] });
    try {
      const made = measure({ dir, plan, codes });
      expect(made.faults).toEqual([]);
      expect(Object.fromEntries(made.rows.map((r) => [r.file, r.group]))).toEqual({ 'ui/kit/defeat.png': OVER, 'ui/kit/bar.png': BASE, 'items/sword.png': ASKED });
      expect(made.keptBytes).toBe(pngHeader(8, 4).length + pngHeader(2, 2).length);
      expect(made.peakBytes).toBe((8 * 4 + 4 * 4 + 2 * 2) * pixel + made.keptBytes);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  }, READ_MS);

  it('M12.8: the textures the page makes itself stand in the sums, as the played check measured them: in the menus\' sum what it makes while they are shown, in the peak (a land\'s) what it makes in a ride', () => {
    const [first, second] = codes as [string, string];
    const row = (group: string, file: string, bytes: number, hold: string | null = null) => ({ group, file, width: 1, height: 1, bytes, hold });
    const third = Math.floor(plan.dangerBytes / 3);
    // The record: by window, the bytes of each state; the heaviest window of each state is the ledger's row.
    const page = pageRow({ windows: { narrow: { shown: 3, ride: 2 }, broad: { shown: 1, ride: 4 } } });
    expect(page.shown).toEqual({ window: 'narrow', bytes: 3 });
    expect(page.ride).toEqual({ window: 'broad', bytes: 4 });
    const rows = [row(BASE, 'kit.png', third, RUN), row(MENUS, 'road.png', third, MENUS), row(first, 'a.png', third + 1), row(second, 'b.png', third - 1)];
    // Without a row the peak is as before; with it the land's side carries what a ride makes, not what the menus make.
    expect(sum(rows, plan, codes).peakBytes).toBe(third + third + 1);
    expect(sum(rows, plan, codes).pageBytes).toBe(0);
    const withPage = sum(rows, plan, codes, page);
    expect(withPage.faults).toEqual([]);
    expect(withPage.peakWith).toBe(first);
    expect(withPage.pageBytes).toBe(4);
    expect(withPage.peakBytes).toBe(third + third + 1 + 4);
    expect(withPage.menusBytes, 'the menus\' side carries what the page makes while they are shown').toBe(third + third + 3);
    // What the page makes with the menus shown makes their side the heavier: the peak stays the land's.
    const wordy = sum(rows, plan, codes, pageRow({ windows: { narrow: { shown: 9, ride: 2 } } }));
    expect(wordy.peakWith).toBe(first);
    expect(wordy.pageBytes).toBe(2);
    expect(wordy.peakBytes).toBe(third + third + 1 + 2);
    expect(wordy.menusBytes).toBe(third + third + 9);
    expect(wordy.menusPageBytes).toBe(9);
    // Beside the pictures marked over and asked, which stand with either side: the page's row is one part more.
    const marked = sum([...rows, row(OVER, 'defeat.png', 5, OVER), row(ASKED, 'sword.png', 7, ASKED)], plan, codes, page);
    expect(marked.peakBytes).toBe(third + 5 + 7 + third + 1 + 4);
    expect(ledgerText(marked)).toContain(`# peak\tthe base, the pictures marked ${OVER}, the pictures marked ${ASKED}, the page's own textures and ${first}\t`);
    expect(ledgerText(withPage)).toContain(`# page\tthe textures the page makes itself, as the played check measured them (${PAGE_RECORD})\twith the menus shown 0.0 MB (narrow)\tin a ride 0.0 MB (broad)`);
    expect(ledgerText(withPage)).toContain(`# peak\tthe base, the page's own textures and ${first}\t`);
    expect(ledgerText(sum(rows, plan, codes)), 'no row, no line of it').not.toContain('\n# page\t');
    // The red control: the same rows stand under the line without the page's row and at it with it.
    const room = plan.dangerBytes - (third + third + 1);
    expect(sum(rows, plan, codes, pageRow({ windows: { narrow: { shown: 0, ride: room - 1 } } })).faults).toEqual([]);
    const over = sum(rows, plan, codes, pageRow({ windows: { narrow: { shown: 0, ride: room } } }));
    expect(over.faults.length, 'the page\'s own textures carry the peak to the danger line').toBe(1);
    expect(over.faults[0]).toContain('the page\'s own textures');
    // A record that names no window, or a window without the bytes of a state, is refused aloud.
    expect(() => pageRow({ windows: {} })).toThrow('window');
    expect(() => pageRow({})).toThrow('window');
    expect(() => pageRow({ windows: { narrow: { shown: 1 } } })).toThrow('ride');
    expect(() => pageRow({ windows: { narrow: { shown: -1, ride: 1 } } })).toThrow('shown');
    // A tree made for a test reads no record of the real tree.
    const dir = shipped({ 'ui/kit/bar.png': [4, 4] }, {});
    try { expect(measure({ dir, plan, codes }).page).toBeNull(); } finally { rmSync(dir, { recursive: true, force: true }); }
  }, READ_MS);

  // RULED (the lead's mail of Dec 4, 2026, 8:33 PM MT): "the played check rides the heavy moments (a level up,
  // a chest, Pause and Settings, Defeat) in each of the four windows and writes what stands BESIDE THE LAND at
  // its highest count into the ledger as a measured row, as the row of the page is, judged against 290 MB on
  // the iPad; the sum stays the ceiling and nothing is taken out of it by hand."
  it('M12.8: the played row stands in the tree\'s ledger: what a ride held beside its land in its heavy moments, each judged window measured, the canvas named as not counted, the tripwire\'s window with the heaviest land under the tripwire', () => {
    const m = measure();
    expect(m.played, `${PAGE_RECORD} holds the row \`${PLAYED}\` (node tests/doorways/picture-memory-check.mjs --write makes it)`).not.toBeNull();
    const judged = playedJudged(m);
    expect(judged.faults).toEqual([]);
    const windows = Object.keys(m.page!.windows);
    expect(Object.keys(m.played!.windows), 'every window the page\'s row was measured in').toEqual(windows);
    expect(windows).toContain(TRIPWIRE.window);
    expect(judged.bytes!).toBeLessThan(judged.tripBytes);
    const text = readFileSync(resolve(root, LEDGER), 'utf8');
    const lines = text.split('\n').filter((l) => l.startsWith(`# ${PLAYED}\t`));
    expect(lines.length, 'the row and its judging').toBe(2);
    expect(lines[0]).toContain('NOT COUNTED: the canvas\'s own buffers');
    for (const name of windows) expect(lines[0], name).toContain(`${name} ${m.played!.windows[name]!.canvas.width} by ${m.played!.windows[name]!.canvas.height} px`);
    expect(lines[1]).toContain(`of the tripwire of ${TRIPWIRE.mb} MB`);
  }, READ_MS);

  it('M12.8: the played row moves no sum and no peak; it is judged of its own, the tripwire\'s window with the heaviest land, and red at the tripwire', () => {
    const [first, second] = codes as [string, string];
    const row = (group: string, file: string, bytes: number, hold: string | null = null) => ({ group, file, width: 1, height: 1, bytes, hold });
    const rows = [row(BASE, 'kit.png', 10, RUN), row(first, 'a.png', 30), row(second, 'b.png', 50)];
    const bare = sum(rows, plan, codes);
    const canvas = { width: 4, height: 2 };
    const made = (beside: number) => playedRow({ [PLAYED]: { [TRIPWIRE.window]: { [PLAYED_STATE]: beside, at: 'defeat/defeat_standard', canvas }, narrow: { [PLAYED_STATE]: beside + 5, at: 'chest/chest_lands', canvas } } })!;
    const played = made(7);
    expect(played.heaviest).toEqual({ window: 'narrow', bytes: 12, at: 'chest/chest_lands' });
    const m = { ...bare, played };
    // Judged: the tripwire's window, with the heaviest land (the second, not the first).
    const judged = playedJudged(m, codes);
    expect(judged.faults).toEqual([]);
    expect(judged.land!.group).toBe(second);
    expect(judged.bytes).toBe(7 + 50);
    // The ledger's text: the row with every window and the canvas named as not counted, and the judging; the sums and the peak as they were.
    const text = ledgerText(m);
    expect(text).toContain(`# ${PLAYED}\t`);
    expect(text).toContain(`${TRIPWIRE.window} 0.0 MB at defeat/defeat_standard, narrow 0.0 MB at chest/chest_lands`);
    expect(text).toContain(`NOT COUNTED: the canvas's own buffers, the browser's (${TRIPWIRE.window} 4 by 2 px, ${mb(4 * 2 * pixel)} MB a buffer`);
    expect(text).toContain(`\tof the tripwire of ${TRIPWIRE.mb} MB`);
    expect(text.split('\n').filter((l) => !l.startsWith(`# ${PLAYED}\t`)).join('\n'), 'nothing else of the ledger moves').toBe(ledgerText(bare));
    expect(ledgerText(bare), 'no row, no line of it').not.toContain(`# ${PLAYED}\t`);
    // The red controls: no row; a row without the tripwire's window; the two at the tripwire (a byte under holds).
    expect(playedJudged({ ...bare, played: null }, codes).faults.length).toBe(1);
    expect(playedJudged({ ...bare, played: null }, codes).faults[0]).toContain(`holds no row \`${PLAYED}\``);
    const other = playedRow({ [PLAYED]: { narrow: { [PLAYED_STATE]: 1, at: 'pause/pause_build', canvas } } })!;
    expect(playedJudged({ ...bare, played: other }, codes).faults[0]).toContain(`names no window ${TRIPWIRE.window}`);
    const room = judged.tripBytes - 50;
    expect(playedJudged({ ...bare, played: made(room - 1) }, codes).faults).toEqual([]);
    const at = playedJudged({ ...bare, played: made(room) }, codes);
    expect(at.faults.length).toBe(1);
    expect(at.faults[0]).toContain(`at or over the tripwire of ${TRIPWIRE.mb} MB`);
    // A record without the row reads as none; a row that names no window, or a window without its bytes, its moment or its canvas, is refused aloud.
    expect(playedRow({ windows: {} })).toBeNull();
    expect(() => playedRow({ [PLAYED]: {} })).toThrow('window');
    expect(() => playedRow({ [PLAYED]: { narrow: { at: 'a/b', canvas } } })).toThrow(PLAYED_STATE);
    expect(() => playedRow({ [PLAYED]: { narrow: { [PLAYED_STATE]: 1, canvas } } })).toThrow('moment');
    expect(() => playedRow({ [PLAYED]: { narrow: { [PLAYED_STATE]: 1, at: 'a/b' } } })).toThrow('canvas');
    // The record's text carries the row beside the page's and reads back the same; without it the text is the page's alone.
    const page = { narrow: { shown: 3, ride: 2 } };
    const record = JSON.parse(pageRecordText(page, { narrow: { [PLAYED_STATE]: 9, at: 'a/b', canvas } }));
    expect(playedRow(record)!.windows.narrow).toEqual({ [PLAYED_STATE]: 9, at: 'a/b', canvas });
    expect(pageRow(record).windows.narrow).toEqual({ shown: 3, ride: 2 });
    expect(record[`${PLAYED}_what`]).toContain('NOT in the count');
    expect(Object.keys(JSON.parse(pageRecordText(page)))).toEqual(['what', 'windows']);
    // A tree made for a test reads no record of the real tree.
    const dir = shipped({ 'ui/kit/bar.png': [4, 4] }, {});
    try { expect(measure({ dir, plan, codes }).played).toBeNull(); } finally { rmSync(dir, { recursive: true, force: true }); }
  }, READ_MS);

  // RULED (the lead's mail of Dec 4, 2026, 7:14 PM MT, QUESTION 2): "the row's line judges in tenths of a MB".
  it('the grain the page\'s row is judged by is the last digit the ledger prints: a tenth of its MB, a whole number of bytes', () => {
    expect(Number.isInteger(PAGE_GRAIN_BYTES)).toBe(true);
    expect(mb(0)).toBe('0.0');
    expect(mb(PAGE_GRAIN_BYTES)).toBe('0.1');
    expect(mb(PAGE_GRAIN_BYTES * 10)).toBe('1.0');
  }, READ_MS);

  it('M12.8, the red control: a picture marked menus and counted beside a land goes red, and so does every hold that is no hold', () => {
    const [first] = codes as [string];
    const row = (group: string, file: string, hold: string | null) => ({ group, file, width: 1, height: 1, bytes: pixel, hold });
    // The control's own green: the same rows rightly held.
    expect(sum([row(MENUS, 'road.png', MENUS), row(BASE, 'kit.png', RUN), row(first, 'a.png', null)], plan, codes).faults).toEqual([]);
    const beside = sum([row(first, 'road.png', MENUS)], plan, codes);
    expect(beside.faults.length, 'marked menus, counted with a land').toBe(1);
    expect(beside.faults[0]).toContain('road.png');
    expect(beside.faults[0]).toContain(first);
    expect(sum([row(BASE, 'road.png', MENUS)], plan, codes).faults.length, 'marked menus, counted with the base').toBe(1);
    expect(sum([row(first, 'a.png', RUN)], plan, codes).faults.length, 'a land\'s sheet marked run').toBe(1);
    expect(sum([row(MENUS, 'typed.png', null)], plan, codes).faults.length, 'counted with the menus by a list and not by the pack\'s field').toBe(1);
    expect(sum([row(BASE, 'odd.png', 'land')], plan, codes).faults.length, 'a word that is no hold').toBe(1);

    // The same from files: a pack's field on a land's sheet goes red; the same pack rightly marked does not.
    const land = first.toLowerCase();
    const files: Record<string, [number, number]> = { 'ui/kit/road.png': [8, 4], 'ui/kit/bar.png': [4, 4], 'ui/kit/old.png': [2, 2], [`${land}/${land}-0.png`]: [16, 16] };
    const kit = [{ file: 'kit/road.png', hold: MENUS }, { file: 'kit/bar.png', hold: RUN }, { file: 'kit/old.png' }, { file: 'fonts/face.ttf' }];
    const right = shipped(files, { ui: kit, [land]: [{ file: `${land}-0.png` }] });
    const wrong = shipped(files, { ui: kit, [land]: [{ file: `${land}-0.png`, hold: MENUS }] });
    const word = shipped(files, { ui: [{ file: 'kit/road.png', hold: 'sometimes' }], [land]: [] });
    try {
      const good = measure({ dir: right, plan, codes });
      expect(good.faults).toEqual([]);
      expect(Object.fromEntries(good.rows.map((r) => [r.file, r.group]))).toEqual({ 'ui/kit/road.png': MENUS, 'ui/kit/bar.png': BASE, 'ui/kit/old.png': BASE, [`${land}/${land}-0.png`]: first });
      // Base 4*4 and 2*2, the menus 8*4, the land 16*16: the land is the heavier and stands beside the base, the menus do not.
      // The kept bytes: the one file of the menus, as it lies in the folder.
      expect(good.keptBytes).toBe(pngHeader(8, 4).length);
      expect(good.peakBytes).toBe((4 * 4 + 2 * 2 + 16 * 16) * pixel + good.keptBytes);
      expect(good.peakWith).toBe(first);
      const bad = measure({ dir: wrong, plan, codes });
      expect(bad.faults.length).toBe(1);
      expect(bad.faults[0]).toContain(`${land}-0.png`);
      expect(bad.rows.find((r) => r.file === `${land}/${land}-0.png`)!.group, 'it stays counted with its land').toBe(first);
      expect(measure({ dir: word, plan, codes }).faults.length).toBe(1);
    } finally {
      for (const dir of [right, wrong, word]) rmSync(dir, { recursive: true, force: true });
    }
  }, READ_MS);

  it('puts a picture with a land\'s code in its path to that land, and every other to the base', () => {
    const [first] = codes as [string];
    expect(groupOf(`lands/${first.toLowerCase()}/sheet-0.png`, codes)).toBe(first);
    expect(groupOf(`sheets/${first}_ground.webp`, codes)).toBe(first);
    expect(groupOf('kit/frame.png', codes)).toBe(BASE);
    expect(groupOf(`kit/${first}x.png`, codes)).toBe(BASE);
    expect(groupOf('kit/road.png', codes, MENUS)).toBe(MENUS);
    expect(groupOf('kit/bar.png', codes, RUN)).toBe(BASE);
    expect(groupOf(`lands/${first.toLowerCase()}/sheet-0.png`, codes, MENUS), 'a land\'s sheet stays its land\'s; the sum names the fault').toBe(first);
  }, READ_MS);
});
