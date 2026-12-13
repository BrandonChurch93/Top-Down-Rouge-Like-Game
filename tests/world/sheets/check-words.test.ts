// THE WORDS OF THE CHECK (pipeline/art/pack.mjs, checkAll; `npm run art -- --check`, a gate of every hand-in).
// tests/world/sheets/pack.test.ts holds that the check passes on what the pack made and hears four of its
// faults (a source changed, a packed file changed, a file laid by hand, an original changed). Here every other
// word of it is brought about, one at a time, on a tree THE TEST MAKES: the packer's two test parts packed
// into a folder of the test's, then one thing put wrong, the check heard, and the tree put back.
// No number of the game is typed: sizes and limits are read from what the pack made.
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { MAX_SIDE, PACKER, ROOT, buildAll, checkAll, foreign, listText, mine, writeAll } from '../../../pipeline/art/pack.mjs';

/** The time limit of every test of this file (the lead's rule of Dec 4, 1:22 AM MT: at least 60,000 ms for a test that reads a pack). */
const FILE_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

type Sheet = { file: string; width: number; height: number; bytes: number; sha256: string };
type Frame = { sheet: number; x: number; y: number; w: number; h: number };
type PackJson = { packer: unknown; sheets: Sheet[]; frames: Record<string, Frame>; sources: Record<string, string>; originals?: Record<string, string>; held?: unknown[] };
type Checked = { faults: string[]; notes: string[]; parts: number; packs: number; sheets: number; frames: number; bytes: number; read: { files: number; bytes: number } };

/** The test's two folders and the paths in them, made as `beforeAll` begins and not as the file is read (why: tiles-words.test.ts, WORK). */
let root = '';
let keep = '';
afterAll(() => { for (const dir of [root, keep]) if (dir !== '') rmSync(dir, { recursive: true, force: true }); });
let SRC = '';
let OUT = '';
let LIST = '';
let HELD = '';
let CONFIG = '';
const PACK = 'test';
const DIR = `public/assets/${PACK}`;
let JSON_FILE = '';
const ORIGINAL = 'assets-src/test-body/original/take.png';

const put = (file: string, data: string | Uint8Array): void => { mkdirSync(dirname(file), { recursive: true }); writeFileSync(file, data); };
const sha = (b: Uint8Array): string => createHash('sha256').update(b).digest('hex');
const check = (): Checked => checkAll({ src: SRC, out: OUT, root, list: LIST }) as Checked;
const packJson = (): PackJson => JSON.parse(readFileSync(JSON_FILE, 'utf8')) as PackJson;
/** Change the pack's JSON on disk. */
const tamper = (change: (j: PackJson) => void): PackJson => { const j = packJson(); change(j); writeFileSync(JSON_FILE, JSON.stringify(j)); return j; };
/** Change a part's manifest on disk. */
const manifest = (part: string, change: (m: Record<string, unknown>) => void): void => {
  const file = join(SRC, part, 'part.json');
  const m = JSON.parse(readFileSync(file, 'utf8')) as Record<string, unknown>;
  change(m);
  writeFileSync(file, JSON.stringify(m));
};
const held = (rows: Record<string, unknown>): void => put(HELD, JSON.stringify({ held: [], ...rows }));

beforeAll(() => {
  root = realpathSync(mkdtempSync(join(tmpdir(), 'check-words-')));
  keep = realpathSync(mkdtempSync(join(tmpdir(), 'check-words-keep-')));
  SRC = join(root, 'assets-src');
  OUT = join(root, 'public/assets');
  LIST = join(root, 'packs.json');
  HELD = join(root, 'pipeline/art/held.json');
  CONFIG = join(root, 'config/showcase.json');
  JSON_FILE = join(OUT, PACK, 'pack.json');
  put(CONFIG, readFileSync(join(ROOT, 'config/showcase.json')));
  put(join(root, 'src/data/settings.json'), readFileSync(join(ROOT, 'src/data/settings.json')));
  for (const part of ['test-body', 'test-floor']) cpSync(join(ROOT, 'pipeline/art/test-part', part), join(SRC, part), { recursive: true });
  // the body stands on an original of the picture tool's, so that the mark is in the pack
  put(join(root, ORIGINAL), 'the untouched take');
  manifest('test-body', (m) => { delete m.made; m.from = 'original/take.png'; });
  const r = buildAll({ src: SRC, format: 'png', root }) as { faults: string[]; packs: Map<string, unknown> };
  expect(r.faults).toEqual([]);
  writeAll(OUT, r.packs);
  writeFileSync(LIST, listText(r.packs.keys()));
  cpSync(SRC, join(keep, 'src'), { recursive: true });
  cpSync(OUT, join(keep, 'out'), { recursive: true });
  cpSync(CONFIG, join(keep, 'showcase.json'));
  cpSync(LIST, join(keep, 'packs.json'));
});
/** The tree as the pack left it, before each clause. */
beforeEach(() => {
  for (const dir of [SRC, OUT, dirname(HELD)]) rmSync(dir, { recursive: true, force: true });
  cpSync(join(keep, 'src'), SRC, { recursive: true });
  cpSync(join(keep, 'out'), OUT, { recursive: true });
  cpSync(join(keep, 'showcase.json'), CONFIG);
  cpSync(join(keep, 'packs.json'), LIST);
});

describe('the check on what the pack made', () => {
  it('passes with no fault and no note, and counts the parts, the packs, the sheets, the frames and the bytes; each source is read once', () => {
    const j = packJson();
    const c = check();
    expect([c.faults, c.notes]).toEqual([[], []]);
    expect([c.parts, c.packs, c.sheets, c.frames]).toEqual([2, 1, j.sheets.length, Object.keys(j.frames).length]);
    expect(c.bytes).toBe(j.sheets.reduce((n, s) => n + s.bytes, 0));
    // the sources and the one original, each once
    const files = [...Object.keys(j.sources), ...Object.keys(j.originals!)];
    expect(Object.keys(j.originals!)).toEqual([ORIGINAL]);
    expect(c.read).toEqual({ files: files.length, bytes: files.reduce((n, f) => n + readFileSync(join(root, f)).length, 0) });
  });
});

describe('the parts passed by, and the folders that are no part', () => {
  it('a row that passes by a folder that is not there, or one that holds no part.json, is stale', () => {
    held({ passed: [{ part: 'gone', why: 'waits' }] });
    expect(check().faults).toEqual(['pipeline/art/held.json passes by assets-src/gone, which is no folder: the row is stale']);
    mkdirSync(join(SRC, 'gone'));
    expect(check().faults).toEqual(['pipeline/art/held.json passes by assets-src/gone, which holds no part.json: the row is stale']);
  });

  it('the row that is no folder is asked of the tree\'s own assets-src alone: a scratch folder holds other parts', () => {
    held({ passed: [{ part: 'gone', why: 'waits' }] });
    const scratch = join(root, 'scratch');
    cpSync(SRC, scratch, { recursive: true });
    const faults = (checkAll({ src: scratch, out: OUT, root, list: LIST }) as Checked).faults;
    expect(faults.filter((f) => f.includes('stale'))).toEqual([]);
    rmSync(scratch, { recursive: true, force: true });
  });

  it('a part passed by is a note with the row\'s why, and the pack that still holds it is told to be made anew', () => {
    held({ passed: [{ part: 'test-floor', why: 'the look is not approved' }] });
    const c = check();
    expect(c.notes).toEqual(['assets-src/test-floor: passed by whole (pipeline/art/held.json), so the pack takes nothing from it: the look is not approved']);
    expect(c.parts).toBe(1);
    expect(c.faults).toEqual([
      `${DIR}: pack.json names the source assets-src/test-floor/part.json, which no manifest names now; run npm run art`,
      `${DIR}: pack.json names the source assets-src/test-floor/tile.png, which no manifest names now; run npm run art`,
      `${DIR}: the frame test-floor/tile is in the pack and no manifest names it now (or it is held back); run npm run art`,
    ]);
  });

  it('a folder that holds no part.json is a note, and a file beside the folders is nothing', () => {
    mkdirSync(join(SRC, 'empty'));
    writeFileSync(join(SRC, 'notes.txt'), 'a file');
    const c = check();
    expect([c.faults, c.notes]).toEqual([[], ['assets-src/empty: the folder holds no part.json, so the pack takes nothing from it']]);
  });

  it('a held.json that is refused is a fault by the file\'s word, once', () => {
    put(HELD, '{ "held": [');
    const faults = check().faults;
    expect(faults).toHaveLength(1);
    expect(faults[0]).toMatch(/^pipeline\/art\/held\.json is not JSON \(.+\)$/);
    held({ passed: 'test-floor' });
    expect(check().faults).toEqual(['pipeline/art/held.json: "passed" must be a list of { part, why }']);
  });

  it('a part\'s own faults are the check\'s', () => {
    manifest('test-floor', (m) => { m.alpha = 'dirty'; });
    expect(check().faults).toEqual(['assets-src/test-floor/part.json: "alpha" must be "clean" or "asis"', `${DIR}: the source assets-src/test-floor/part.json has changed since the pack; run npm run art`]);
  });

  it('no folder of sources: no part, and the pack on disk is told to be made anew', () => {
    rmSync(SRC, { recursive: true, force: true });
    const c = check();
    expect([c.parts, c.packs, c.sheets, c.frames, c.bytes]).toEqual([0, 0, 0, 0, 0]);
    expect(c.faults).toEqual([`${DIR}: no part goes to this pack any more; run npm run art`, 'packs.json does not name the packs of public/assets (none); run npm run art']);
  });
});

describe('the folders of the packs', () => {
  it('a pack of this packer that no part goes to any more is a fault', () => {
    put(join(OUT, 'old/pack.json'), JSON.stringify({ packer: PACKER }));
    expect(check().faults).toEqual(['public/assets/old: no part goes to this pack any more; run npm run art']);
  });

  it('a folder with no pack.json, with one that names its packer by a word, or with one that is no JSON, is another script\'s: a note, and left alone', () => {
    mkdirSync(join(OUT, 'bare'));
    put(join(OUT, 'kit/pack.json'), JSON.stringify({ packer: 'ui_kit' }));
    put(join(OUT, 'torn/pack.json'), '{ "packer": ');
    writeFileSync(join(OUT, 'readme.txt'), 'a file beside the packs');
    for (const name of ['bare', 'kit', 'torn']) expect(mine(join(OUT, name)), name).toBe(false);
    expect(mine(join(OUT, PACK))).toBe(true);
    const c = check();
    expect(c.faults).toEqual([]);
    expect(c.notes).toEqual(['bare', 'kit', 'torn'].map((n) => `public/assets/${n}: it holds no pack.json of this packer, so it is another script's and the check leaves it alone`));
  });

  it('a pack whose folder is another script\'s: no part may name it, said by the tree\'s own path', () => {
    tamper((j) => { j.packer = 'ui_kit'; });
    const word = `${DIR} is another script's folder (no pack.json of this packer): no part may name the pack "${PACK}"`;
    expect(check().faults).toEqual([word]);
    expect(foreign(OUT, [PACK, 'none'], root)).toEqual([word]);
    // an empty folder, or none, is no one's
    rmSync(join(OUT, PACK), { recursive: true, force: true });
    expect(foreign(OUT, [PACK], root)).toEqual([]);
    mkdirSync(join(OUT, PACK));
    expect(foreign(OUT, [PACK], root)).toEqual([]);
  });

  it('a pack that is not there, or whose folder is empty: its pack.json is not there', () => {
    const word = `${DIR}/pack.json is not there; run npm run art`;
    rmSync(join(OUT, PACK), { recursive: true, force: true });
    expect(check().faults).toEqual([word]);
    mkdirSync(join(OUT, PACK));
    expect(check().faults).toEqual([word]);
    rmSync(OUT, { recursive: true, force: true });
    expect(check().faults).toEqual([word]);
  });

  it('the list of the packs: not there, or not the packs of the parts, is a fault that names them; with no list asked, none', () => {
    const word = 'packs.json does not name the packs of public/assets (test); run npm run art';
    rmSync(LIST);
    expect(check().faults).toEqual([word]);
    writeFileSync(LIST, listText(['test', 'other']));
    expect(check().faults).toEqual([word]);
    expect((checkAll({ src: SRC, out: OUT, root }) as Checked).faults).toEqual([]);
  });
});

describe('the pack\'s JSON against the manifests of now', () => {
  it('a pack of another packer is told to be made anew', () => {
    const other = (PACKER as number) + 1;
    tamper((j) => { j.packer = other; });
    expect(check().faults).toEqual([`${DIR}/pack.json was made by packer ${other}, this is ${PACKER}; run npm run art`]);
  });

  it('a source the JSON does not name, and one it names that no manifest names now', () => {
    tamper((j) => { delete j.sources['assets-src/test-body/disc.png']; j.sources['assets-src/test-body/gone.png'] = 'a hash'; });
    expect(check().faults).toEqual([
      `${DIR}: the source assets-src/test-body/disc.png is not in pack.json; run npm run art`,
      `${DIR}: pack.json names the source assets-src/test-body/gone.png, which no manifest names now; run npm run art`,
    ]);
  });

  it('an original the JSON does not name, one it names that no manifest names now, and a JSON with no originals at all', () => {
    tamper((j) => { delete j.originals![ORIGINAL]; j.originals!['assets-src/test-body/original/gone.png'] = 'a hash'; });
    expect(check().faults).toEqual([
      `${DIR}: the original ${ORIGINAL} is not in pack.json; run npm run art`,
      `${DIR}: pack.json names the original assets-src/test-body/original/gone.png, which no manifest names now; run npm run art`,
    ]);
    tamper((j) => { delete j.originals; });
    expect(check().faults).toEqual([`${DIR}: the original ${ORIGINAL} is not in pack.json; run npm run art`]);
  });

  it('an original that is not the file the pack was made from', () => {
    writeFileSync(join(root, ORIGINAL), 'touched');
    expect(check().faults).toEqual([`${DIR}: the original ${ORIGINAL} is not the file the pack was made from (sha256 differs): an original is never changed`]);
  });

  it('a frame a manifest names that is not in the pack, and one in the pack that no manifest names', () => {
    const j = tamper((j) => { j.frames['test-body/ghost'] = { ...j.frames['test-body/disc']! }; delete j.frames['test-body/disc']; delete j.frames['test-body/turn_3']; });
    const c = check();
    expect(c.faults).toEqual([
      `${DIR}: the frame test-body/disc is named by the manifest and is not in the pack`,
      `${DIR}: the frame test-body/turn_3 is named by the manifest and is not in the pack`,
      `${DIR}: the frame test-body/ghost is in the pack and no manifest names it now (or it is held back); run npm run art`,
    ]);
    expect(c.frames).toBe(Object.keys(j.frames).length);
  });

  it('what is held back now and what the pack holds back must be the same', () => {
    const word = `${DIR}: pack.json does not hold back what pipeline/art/held.json names now; run npm run art`;
    // the pack says a look is held, and nothing is
    tamper((j) => { j.held = [{ kind: 'enemy', look: 'test_body', form: '*', part: 'test-body', why: 'retaken' }]; });
    expect(check().faults).toEqual([word]);
    // a frame is held back now, and the pack was made before
    tamper((j) => { delete j.held; });
    held({ held: [{ part: 'test-body', frames: ['disc'], why: 'retaken' }] });
    expect(check().faults).toEqual([
      `${DIR}: pack.json names the source assets-src/test-body/disc.png, which no manifest names now; run npm run art`,
      word,
      `${DIR}: the frame test-body/disc is in the pack and no manifest names it now (or it is held back); run npm run art`,
    ]);
  });

  it('a JSON that holds a packer and nothing else names what it lacks and throws nothing', () => {
    writeFileSync(JSON_FILE, JSON.stringify({ packer: PACKER }));
    const faults = check().faults;
    expect(faults).toContain(`${DIR}: the source assets-src/test-floor/tile.png is not in pack.json; run npm run art`);
    expect(faults).toContain(`${DIR}: the original ${ORIGINAL} is not in pack.json; run npm run art`);
    expect(faults).toContain(`${DIR}: the frame test-floor/tile is named by the manifest and is not in the pack`);
    const sheets = (JSON.parse(readFileSync(join(keep, 'out', PACK, 'pack.json'), 'utf8')) as PackJson).sheets;
    expect(sheets.length).toBeGreaterThan(0);
    for (const s of sheets) expect(faults).toContain(`${DIR}/${s.file} is not named by pack.json (public/assets/ is written by the pack alone)`);
  });
});

describe('the files of a pack', () => {
  it('a sheet that is not there is a fault and is not counted', () => {
    const j = packJson();
    rmSync(join(OUT, PACK, j.sheets[0]!.file));
    const c = check();
    expect(c.faults).toEqual([`${DIR}/${j.sheets[0]!.file} is not there`]);
    expect([c.sheets, c.bytes]).toEqual([j.sheets.length - 1, j.sheets.slice(1).reduce((n, s) => n + s.bytes, 0)]);
  });

  it('a sheet that is not the file the JSON names, of the same length and the same head, is a fault by its sha256', () => {
    const s = packJson().sheets[0]!;
    const bytes = Buffer.from(readFileSync(join(OUT, PACK, s.file)));
    bytes[bytes.length - 1] = bytes[bytes.length - 1]! ^ 1;
    writeFileSync(join(OUT, PACK, s.file), bytes);
    const c = check();
    expect(c.faults).toEqual([`${DIR}/${s.file} is not the file pack.json names (sha256 differs)`]);
    expect(c.bytes).toBe(packJson().sheets.reduce((n, t) => n + t.bytes, 0));
  });

  it('a sheet whose size is not the JSON\'s: both sizes are said', () => {
    const j = tamper((j) => { j.sheets[0]!.width += 1; j.sheets[1]!.height += 2; });
    const [a, b] = j.sheets as [Sheet, Sheet];
    expect(check().faults).toEqual([
      `${DIR}/${a.file} is ${a.width - 1} by ${a.height}; pack.json says ${a.width} by ${a.height}`,
      `${DIR}/${b.file} is ${b.width} by ${b.height - 2}; pack.json says ${b.width} by ${b.height}`,
    ]);
  });

  /** A sheet's file with another size written into its head (the PNG's own width and height), and the JSON made to name it. */
  const resized = (width: number, height: number): Sheet => {
    const j = packJson();
    const s = j.sheets[0]!;
    const bytes = Buffer.from(readFileSync(join(OUT, PACK, s.file)));
    bytes.writeUInt32BE(width, 16);
    bytes.writeUInt32BE(height, 20);
    writeFileSync(join(OUT, PACK, s.file), bytes);
    tamper((t) => { Object.assign(t.sheets[0]!, { width, height, sha256: sha(bytes) }); });
    return { ...s, width, height };
  };

  it('a sheet over the packer\'s side, across or down, is a fault; one at the side is not', () => {
    const j = packJson();
    const at = resized(MAX_SIDE, MAX_SIDE);
    expect(check().faults).toEqual([]);
    const across = resized(MAX_SIDE + 1, j.sheets[0]!.height);
    expect(check().faults).toEqual([`${DIR}/${across.file} is ${MAX_SIDE + 1} by ${across.height}, over ${MAX_SIDE} a side`]);
    const down = resized(j.sheets[0]!.width, MAX_SIDE + 1);
    expect(check().faults).toEqual([`${DIR}/${down.file} is ${down.width} by ${MAX_SIDE + 1}, over ${MAX_SIDE} a side`]);
    expect(at.file).toBe(j.sheets[0]!.file);
  });

  it('a file of the limit of config/showcase.json or more is a fault; one byte under it is not', () => {
    const j = packJson();
    const most = j.sheets.reduce((a, b) => (b.bytes > a.bytes ? b : a));
    const MB = 1024 * 1024;
    const limit = (bytes: number): void => {
      const config = JSON.parse(readFileSync(join(keep, 'showcase.json'), 'utf8')) as { repo: { maxFileMb: number } };
      config.repo.maxFileMb = bytes / MB;
      writeFileSync(CONFIG, JSON.stringify(config));
    };
    limit(most.bytes);
    expect(check().faults).toEqual([`${DIR}/${most.file} is ${most.bytes} bytes, the limit of ${most.bytes} or more`]);
    limit(most.bytes + 1);
    expect(check().faults).toEqual([]);
  });

  it('a frame that lies outside its sheet, by any side, or on a sheet that is not there', () => {
    const key = 'test-body/disc';
    const word = [`${DIR}: the frame ${key} lies outside its sheet`];
    const was = packJson().frames[key]!;
    const sheet = packJson().sheets[was.sheet]!;
    const moves: Partial<Frame>[] = [{ x: -1 }, { y: -1 }, { x: sheet.width - was.w + 1 }, { y: sheet.height - was.h + 1 }, { sheet: packJson().sheets.length }];
    for (const move of moves) {
      tamper((j) => { j.frames[key] = { ...was, ...move }; });
      expect(check().faults, JSON.stringify(move)).toEqual(word);
    }
    // to the very edge it lies inside
    for (const move of [{ x: 0, y: 0 }, { x: sheet.width - was.w, y: sheet.height - was.h }]) {
      tamper((j) => { j.frames[key] = { ...was, ...move }; });
      expect(check().faults, JSON.stringify(move)).toEqual([]);
    }
  });
});

describe('the size of a WebP, read from its head', () => {
  const W = 300;
  const H = 200;
  /** A sheet of the pack put in the place of the first: its bytes, under a name of the test's. */
  const sheetOf = (file: string, bytes: Uint8Array): void => {
    const first = packJson().sheets[0]!.file;
    rmSync(join(OUT, PACK, first));
    writeFileSync(join(OUT, PACK, file), bytes);
    tamper((j) => { Object.assign(j.sheets[0]!, { file, width: W, height: H, sha256: sha(bytes) }); });
  };
  const head = (kind: string): Buffer => { const b = Buffer.alloc(32); b.write('RIFF', 0, 'latin1'); b.write('WEBP', 8, 'latin1'); b.write(kind, 12, 'latin1'); return b; };
  // the frames of the first sheet lie inside W by H (the pack's own sheet is smaller than both)
  it('the test\'s size holds the first sheet\'s frames', () => {
    const s = packJson().sheets[0]!;
    expect(s.width).toBeLessThanOrEqual(W);
    expect(s.height).toBeLessThanOrEqual(H);
  });

  it('a lossless WebP: 14 bits of the width less 1, then 14 of the height less 1', () => {
    const b = head('VP8L');
    b[20] = 0x2f;
    b.writeUInt32LE(((W - 1) | ((H - 1) << 14)) >>> 0, 21);
    sheetOf('lossless.webp', b);
    expect(check().faults).toEqual([]);
  });

  it('a lossy WebP: its start code, then the width and the height in 14 bits each', () => {
    const b = head('VP8 ');
    b[23] = 0x9d; b[24] = 0x01; b[25] = 0x2a;
    // the two bits over the 14 are the scale's, not the size's
    b.writeUInt16LE(W | 0x4000, 26);
    b.writeUInt16LE(H | 0x8000, 28);
    sheetOf('lossy.webp', b);
    expect(check().faults).toEqual([]);
  });

  it('a WebP with a canvas: 24 bits of the width less 1, then 24 of the height less 1', () => {
    const b = head('VP8X');
    b.writeUIntLE(W - 1, 24, 3);
    b.writeUIntLE(H - 1, 27, 3);
    // the byte after the height's three is the first letter of the next chunk's name, and no part of the height
    b.write('A', 30, 'latin1');
    sheetOf('canvas.webp', b);
    expect(check().faults).toEqual([]);
  });

  it('a file that is none of the three is named, and its size is taken on the JSON\'s word', () => {
    const wrong: [string, Buffer][] = [];
    wrong.push(['other.webp', head('VP8Q')]);
    const noStart = head('VP8 '); noStart.writeUInt16LE(W, 26); noStart.writeUInt16LE(H, 28);
    wrong.push(['nostart.webp', noStart]);
    // the start code is three bytes and all three are asked: one of them right, whichever, is no start
    const START: [at: number, byte: number][] = [[23, 0x9d], [24, 0x01], [25, 0x2a]];
    for (const [at, byte] of START) {
      const one = head('VP8 '); one[at] = byte; one.writeUInt16LE(W, 26); one.writeUInt16LE(H, 28);
      wrong.push([`start-${at}.webp`, one]);
    }
    const noMark = head('VP8L'); noMark.writeUInt32LE(((W - 1) | ((H - 1) << 14)) >>> 0, 21);
    wrong.push(['nomark.webp', noMark]);
    // the lossless mark and the lossless size under another kind's name: the kind is asked, not the mark alone
    const marked = head('VP8Q'); marked[20] = 0x2f; marked.writeUInt32LE(((W - 1) | ((H - 1) << 14)) >>> 0, 21);
    wrong.push(['marked.webp', marked]);
    for (const [file, bytes] of wrong) {
      sheetOf(file, bytes);
      expect(check().faults, file).toEqual([`${DIR}/${file} is no WebP this check can read`]);
      // back to the pack's own, for the next
      rmSync(join(OUT, PACK), { recursive: true, force: true });
      cpSync(join(keep, 'out', PACK), join(OUT, PACK), { recursive: true });
    }
    expect(existsSync(JSON_FILE)).toBe(true);
  });
});
