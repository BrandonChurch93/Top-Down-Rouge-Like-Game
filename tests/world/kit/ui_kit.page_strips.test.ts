// KIT 181: THE TWO PAGE PICTURES SHIP AS THE STRIPS OF THEIR BAND (kit/REQUESTS.md R210, line 1; the kit's half).
// The lead's ruling kt90 of Dec 12, 2026, 6:27 AM MT: "YES TO THE KITS HALF, YOUR PICK, as a working look under the
// guard: the two page pictures as packs by R210 line 1, the failing test first, in your folders alone. TERMS: (a) a
// test holds what you measured, so that a worse draw reads against it: in the wide window no pixel differs by more
// than 5 of 255, on the iPad by more than 1, on the two phones none, and none outside the band of the page picture;
// (b) the cause stays open with G3 in O2592 and is not called found or closed by this".
//
// WHY. `frame.page.corners.t2` and `frame.page.rails.t1` are the riveted frame at the page's edge on Mount won and on
// the campaign's ending: two pictures of the page's whole size whose middle is clear. A picture loaded costs its
// width times its height; the clear middle costs as much as the band. The register's reader and the painter draw a
// row that carries `strips` from ONE file that holds the band alone (src/ui/kit-register.ts `stripBoxes`; the third
// screens' helper's half, on main), and no row of the kit carried the word until now.
//
// WHAT IS HELD, part one (no browser): the script names the two; each row carries `strips`, the largest clear middle
// the whole picture has; the file that ships is the pack, of the size the register's own reader lays by, and the
// pack unpacked is the whole picture as the kit cuts it, BYTE FOR BYTE of its px; a reader of px that asks the kit
// for the picture as cut still reads the whole.
// WHAT IS HELD, part two (a browser stands behind it; the lead's term (a)): the game's own composer and painter draw
// Mount won and the campaign's ending in the four judged windows three times from the source: as the kit ships (the
// packs), with the two rows answered WHOLE (tests/world/kit/stills.mjs `--rows`: the rows without `strips`, their
// files the whole pictures of assets-src/ui-kit/lossless/), and with the page frame left out (`--without`). No px of
// the first differs from the second by more than the lead's figure for its window, and none where the second and the
// third are alike: the band of the page picture is where the frame changes the still.
//
// NOT HELD HERE: the cause of the 1 to 5 of 255 (row O2592 of work/OWED.md, the third screens' helper's, open by the
// lead's term (b)); the seven other mounts' moments and Text 125 and 150 (the same two rows, the same layout's
// frame; not drawn here); the picture record (pipeline/PICTURE-MEMORY.tsv is made at the join, kt88 (2)).
// No test of this file is skipped: where no browser is found, or no python3 with Pillow, the test that needs it is RED.
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { decodePng } from '../../../pipeline/art/lib/png.mjs';
import * as kitScript from '../../../pipeline/art/ui_kit.mjs';
import { stripBoxes } from '../../../src/ui/kit-register';
import { findBrowser } from '../../../tools/browser.mjs';
import { WINDOWS } from './lay_measure.mjs';

/** Every test of part one reads the built kit and decodes pictures: the named limit of a test that does (the lead's rule of Dec 4, 2026). */
const READS_MS = 60_000;
/** The drawing before part two: three runs of the stills tool, one after another, each waiting its turn behind the
 * other files of the folder that draw (stills_turn.mjs; the bound reckoned in ui_kit.lot_O1921.test.ts, DRAWS_MS). */
const DRAWS_MS = 7_200_000;

const { ROOT, SRC, build, cutOf, sizeOf, sha256 } = kitScript;
/** The new names of the script, read loosely so that this file says what is missing where they are. */
const STRIPS = (kitScript as unknown as { STRIPS?: string }).STRIPS;
const WRITTEN_AS_STRIPS = (kitScript as unknown as { WRITTEN_AS_STRIPS?: Record<string, string> }).WRITTEN_AS_STRIPS ?? {};
const LOSSLESS = (kitScript as unknown as { LOSSLESS: string }).LOSSLESS;

/** THE TWO, by the lead's ruling kt90 ("the two page pictures"). */
const TWO = ['frame.page.corners.t2', 'frame.page.rails.t1'];
/** THE LEAD'S TERM (a), kt90: the most a px may differ, of 255, by window. */
const MOST: Record<string, number> = { wide: 5, ipad: 1, phoneUpright: 0, phoneSideways: 0 };
/** The moments the kit's sheet of KIT 180 shows: the two screens that ask the page frame. */
const MOMENTS = ['mount_won/gryphon', 'campaign_ending/ending'];

type Sides = { left: number; top: number; right: number; bottom: number };
type Row = { file: string; size: [number, number]; frame: { x: number; y: number; w: number; h: number }; kind: string; strips?: Sides; turned?: boolean; ink?: unknown; px_per_pt?: number; from?: string };
type Made = { files: Map<string, Uint8Array>; asCut?: Map<string, Uint8Array>; was?: Map<string, string>; register: { parts: Record<string, Row> }; faults: string[] };
const made = build(ROOT) as unknown as Made;
const rowOf = (name: string): Row => made.register.parts[name]!;
const SIDE_NAMES = ['left', 'top', 'right', 'bottom'] as const;
const isSides = (v: unknown): v is Sides => typeof v === 'object' && v !== null && SIDE_NAMES.every((s) => Number.isInteger((v as Sides)[s]) && (v as Sides)[s] >= 0);
/** A lossless WebP by its header: RIFF....WEBPVP8L. */
const isLosslessWebp = (b: Uint8Array) => Buffer.from(b.subarray(0, 4)).toString('latin1') === 'RIFF' && Buffer.from(b.subarray(8, 16)).toString('latin1') === 'WEBPVP8L';

/** The pack read by the script that writes and reads it (tests/ui/kit-register/strips.py, the third screens' helper's:
 * read, not changed): for each asked, whether the pack unpacked is the whole px for px, and the whole's own reach. */
const READ = `
import sys, io, json, base64
sys.path.insert(0, sys.argv[1])
from PIL import Image
import strips
out = {}
for name, ask in json.load(sys.stdin).items():
    whole = Image.open(io.BytesIO(base64.b64decode(ask['whole']))).convert('RGBA')
    pack = Image.open(io.BytesIO(base64.b64decode(ask['pack']))).convert('RGBA')
    row = {'whole': list(whole.size), 'pack': list(pack.size), 'reach': strips.reach(whole)}
    try:
        back = strips.unpack(pack, ask['size'], ask['strips'])
        row['same'] = back.size == whole.size and back.tobytes() == whole.tobytes()
    except Exception as e:
        row['same'] = False
        row['why'] = str(e)
    out[name] = row
json.dump(out, sys.stdout)
`;
type Read = { whole: [number, number]; pack: [number, number]; reach: Sides | null; same: boolean; why?: string };
const readPacks = (): Record<string, Read> => {
  const asks = Object.fromEntries(TWO.map((name) => {
    const row = rowOf(name);
    return [name, { whole: Buffer.from(cutOf(made, row.file)).toString('base64'), pack: Buffer.from(made.files.get(row.file)!).toString('base64'), size: row.size, strips: row.strips }];
  }));
  const ran = spawnSync('python3', ['-c', READ, join(ROOT, 'tests', 'ui', 'kit-register')], { input: JSON.stringify(asks), encoding: 'utf8', maxBuffer: 1 << 28, env: { ...process.env, PYTHONDONTWRITEBYTECODE: '1' } });
  if (ran.status !== 0) throw new Error(`python3 with Pillow did not read the packs (status ${ran.status}): ${String(ran.stderr).split('\n').slice(-3).join(' | ')}`);
  return JSON.parse(ran.stdout) as Record<string, Read>;
};

describe('the two page pictures ship as the strips of their band (KIT 181; R210 line 1, the kit\'s half)', { timeout: READS_MS }, () => {
  it('builds with no fault', () => {
    expect(made.faults).toEqual([]);
  });

  it('the script names the two, each with why, and the index of the made packs', () => {
    expect(Object.keys(WRITTEN_AS_STRIPS).sort()).toEqual([...TWO].sort());
    for (const why of Object.values(WRITTEN_AS_STRIPS)) expect(why.length).toBeGreaterThan(0);
    expect(typeof STRIPS).toBe('string');
    expect(existsSync(join(ROOT, SRC, STRIPS!))).toBe(true);
  });

  it('each of the two rows carries `strips`, four whole lengths, and keeps every number of the whole picture; a row the register\'s reader would leave out is none of them', () => {
    for (const name of TWO) {
      const row = rowOf(name);
      expect(row, name).toBeDefined();
      expect(isSides(row.strips), `${name}: the row carries no \`strips\` of four whole lengths`).toBe(true);
      const cut = sizeOf(cutOf(made, row.file), row.file) as [number, number];
      expect(row.size, name).toEqual(cut);
      expect(row.frame, name).toEqual({ x: 0, y: 0, w: cut[0], h: cut[1] });
      // What src/ui/kit-register.ts (`stripsFault`) leaves out: a plate, a turned row, a row in one ink, a floor.
      expect(row.kind, name).toBe('piece');
      expect(row.turned, name).toBeUndefined();
      expect(row.ink, name).toBeUndefined();
      expect(row.px_per_pt, name).toBeUndefined();
      // A file is a pack for every row that names it or for none.
      for (const [other, r] of Object.entries(made.register.parts)) if (r.file === row.file) expect(r.strips, `${other} names ${row.file} too`).toEqual(row.strips);
    }
    // And no other row of the kit is written so: what is not ruled stays whole.
    expect(Object.entries(made.register.parts).filter(([, r]) => r.strips !== undefined).map(([name]) => name).sort()).toEqual([...TWO].sort());
  });

  it('the file that ships is the pack, a lossless WebP of the size the register\'s reader lays by; unpacked it is the whole picture as the kit cuts it, px for px; the strips are the largest clear middle the whole has', () => {
    for (const name of TWO) expect(isSides(rowOf(name).strips), `${name}: the row carries no \`strips\`: its file is no pack`).toBe(true);
    const read = readPacks();
    for (const name of TWO) {
      const row = rowOf(name);
      const bytes = made.files.get(row.file)!;
      expect(isLosslessWebp(bytes), name).toBe(true);
      expect(sizeOf(bytes, row.file), name).toEqual(stripBoxes(row.size, row.strips!).pack);
      expect(read[name]!.pack, name).toEqual(stripBoxes(row.size, row.strips!).pack);
      expect(read[name]!.whole, name).toEqual(row.size);
      expect(read[name]!.same, `${name}: the pack unpacked is not the whole picture${read[name]!.why ? ` (${read[name]!.why})` : ''}`).toBe(true);
      expect(read[name]!.reach, name).toEqual(row.strips);
      // The gain: the pack holds fewer px than the whole it stands for.
      const [pw, ph] = stripBoxes(row.size, row.strips!).pack;
      expect(pw * ph, name).toBeLessThan(row.size[0] * row.size[1]);
    }
  });

  it('the index names each pack with the whole picture it was made of, as the kit ships it whole today, and with the bytes that ship; the pack\'s row of pack.json is the pack\'s', () => {
    expect(typeof STRIPS).toBe('string');
    const index = (JSON.parse(readFileSync(join(ROOT, SRC, STRIPS!), 'utf8')) as { files: Record<string, { file: string; from: string; from_sha256: string; sha256: string; bytes: number; size: [number, number]; pack: [number, number]; strips: Sides }> }).files;
    const lossless = (JSON.parse(readFileSync(join(ROOT, SRC, LOSSLESS), 'utf8')) as { files: Record<string, { ships: string; file: string; sha256: string }> }).files;
    const pack = JSON.parse(Buffer.from(made.files.get('pack.json')!).toString('utf8')) as { sheets: { file: string; bytes: number; sha256: string }[] };
    expect(Object.keys(index).sort()).toEqual(TWO.map((name) => rowOf(name).file).sort());
    for (const name of TWO) {
      const row = rowOf(name);
      const told = index[row.file]!;
      // The whole it was made of: the lossless WebP the kit shipped whole (assets-src/ui-kit/lossless/), by its sha256.
      const whole = Object.values(lossless).find((r) => r.ships === row.file)!;
      expect(whole, name).toBeDefined();
      expect(told.from, name).toBe(whole.file);
      expect(told.from_sha256, name).toBe(whole.sha256);
      expect(sha256(readFileSync(join(ROOT, SRC, told.from))), name).toBe(told.from_sha256);
      const bytes = made.files.get(row.file)!;
      expect(told.sha256, name).toBe(sha256(bytes));
      expect(told.bytes, name).toBe(bytes.length);
      expect(Buffer.from(readFileSync(join(ROOT, SRC, told.file))).equals(Buffer.from(bytes)), name).toBe(true);
      expect(told.size, name).toEqual(row.size);
      expect(told.strips, name).toEqual(row.strips);
      expect(told.pack, name).toEqual(stripBoxes(row.size, row.strips!).pack);
      const sheet = pack.sheets.find((s) => s.file === row.file)!;
      expect(sheet.sha256, name).toBe(told.sha256);
      expect(sheet.bytes, name).toBe(told.bytes);
    }
  });

  it('a reader of px that asks the kit for a picture as cut reads the whole (the trim, the tables, the faces): a PNG of the row\'s size', () => {
    for (const name of TWO) {
      const row = rowOf(name);
      expect(isSides(row.strips), `${name}: the row carries no \`strips\``).toBe(true);
      const cut = decodePng(Buffer.from(cutOf(made, row.file)), row.file) as { width: number; height: number };
      expect([cut.width, cut.height], name).toEqual(row.size);
    }
  });
});

const browser = (() => { try { return findBrowser() as { path: string; from: string }; } catch { return null; } })();
const DIR = join(ROOT, 'out', 'work', 'tests', 'page_strips');
const TOOL = join('tests', 'world', 'kit', 'stills.mjs');
const draw = (args: string[]): Promise<string> => new Promise((resolve, reject) => {
  const run = spawn(process.execPath, [TOOL, '--source', ...args], { cwd: ROOT, stdio: ['ignore', 'pipe', 'pipe'] });
  let said = '';
  run.stdout.on('data', (d: Buffer) => { said += d.toString(); });
  run.stderr.on('data', (d: Buffer) => { said += d.toString(); });
  run.on('error', reject);
  run.on('close', (code) => (code === 0 ? resolve(said) : reject(new Error(`stills.mjs ${args.join(' ')} ended with ${code}: ${said.split('\n').slice(-6).join(' | ')}`))));
});
type Still = { width: number; height: number; data: Uint8Array };
const still = (kind: string, moment: string, window: string): Still => {
  const path = join(DIR, kind, `${moment}_${window}.png`);
  return decodePng(readFileSync(path), path) as Still;
};
/** How far two stills differ at a px: the most of its three colours. */
const apart = (a: Still, b: Still, i: number): number => Math.max(Math.abs(a.data[i]! - b.data[i]!), Math.abs(a.data[i + 1]! - b.data[i + 1]!), Math.abs(a.data[i + 2]! - b.data[i + 2]!));
/** The windows whose layouts lay the page frame: where a still with the frame and one without it differ. */
const FRAMED = ['wide', 'ipad'];

describe('the two page pictures drawn from their packs against the same drawn whole, in the four judged windows (the lead\'s term (a), kt90)', { timeout: READS_MS }, () => {
  let broke: unknown = null;
  let answered = '';

  beforeAll(async () => {
    if (!browser) return;
    try {
      for (const name of TWO) if (!isSides(rowOf(name)?.strips)) throw new Error(`${name}: the row carries no \`strips\`: the kit ships the picture whole, and there is nothing to hold against it`);
      rmSync(DIR, { recursive: true, force: true });
      mkdirSync(DIR, { recursive: true });
      // The two rows answered WHOLE: the register's own rows without `strips`, their files the whole pictures.
      const lossless = (JSON.parse(readFileSync(join(ROOT, SRC, LOSSLESS), 'utf8')) as { files: Record<string, { ships: string; file: string }> }).files;
      const parts = Object.fromEntries(TWO.map((name) => {
        const { strips: _strips, ...row } = rowOf(name);
        return [name, { ...row, from: `${SRC}/${Object.values(lossless).find((r) => r.ships === row.file)!.file}` }];
      }));
      const rows = join(DIR, 'whole.json');
      writeFileSync(rows, JSON.stringify({ parts }));
      // One run after another: no seat draws two at a time.
      await draw(['--out', join(DIR, 'packs'), ...MOMENTS]);
      answered = await draw(['--rows', rows, '--out', join(DIR, 'whole'), ...MOMENTS]);
      await draw(['--without', TWO.join(','), '--windows', FRAMED.join(','), '--out', join(DIR, 'none'), ...MOMENTS]);
    } catch (e) { broke = e; }
  }, DRAWS_MS);

  afterAll(() => rmSync(DIR, { recursive: true, force: true }));

  it('the lead\'s figure stands for each of the four judged windows, and the page frame is laid in two of them', () => {
    expect(Object.keys(MOST).sort()).toEqual([...(WINDOWS as string[])].sort());
    for (const window of FRAMED) expect(WINDOWS as string[]).toContain(window);
  });

  it('the stills are drawn: the kit as it ships, the two rows answered whole from the kit\'s own whole pictures, and the page frame left out', () => {
    if (!browser) throw new Error('no browser is found on this host (tools/browser.mjs): the two page pictures are not drawn, and the lead\'s term (a) is not held');
    if (broke) throw broke;
    expect(answered).toMatch(/their files answered [1-9][0-9]* times from the trial's own bytes/);
    for (const moment of MOMENTS) {
      for (const window of WINDOWS as string[]) for (const kind of ['packs', 'whole']) expect(existsSync(join(DIR, kind, `${moment}_${window}.png`)), `${kind} ${moment} ${window}`).toBe(true);
      for (const window of FRAMED) expect(existsSync(join(DIR, 'none', `${moment}_${window}.png`)), `none ${moment} ${window}`).toBe(true);
    }
  });

  for (const window of WINDOWS as string[]) {
    it(`${window}: no px drawn from the packs differs from the same drawn whole by more than ${MOST[window]} of 255, and none outside the band of the page picture`, () => {
      if (!browser) throw new Error('no browser is found on this host (tools/browser.mjs): the two page pictures are not drawn');
      if (broke) throw broke;
      for (const moment of MOMENTS) {
        const packs = still('packs', moment, window);
        const whole = still('whole', moment, window);
        expect([packs.width, packs.height], `${moment} ${window}`).toEqual([whole.width, whole.height]);
        const none = FRAMED.includes(window) ? still('none', moment, window) : null;
        let most = 0;
        let outside = 0;
        let band = 0;
        for (let i = 0; i < whole.data.length; i += 4) {
          const d = apart(packs, whole, i);
          if (d > most) most = d;
          // The band of the page picture: where the frame changes the still. A window that lays no frame has none.
          const inBand = none !== null && apart(whole, none, i) > 0;
          if (inBand) band += 1;
          else if (d > 0) outside += 1;
        }
        expect(most, `${moment} ${window}: the most a px differs, of 255`).toBeLessThanOrEqual(MOST[window]!);
        expect(outside, `${moment} ${window}: px that differ outside the band of the page picture`).toBe(0);
        // The frame is seen where it is laid: a still with no band there would hold nothing.
        if (none !== null) expect(band, `${moment} ${window}: the page frame changes no px of the still`).toBeGreaterThan(0);
      }
    });
  }
});
