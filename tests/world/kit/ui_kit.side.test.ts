// KIT 27: the most a side of one picture of the kit may be (the lead's ask of Dec 4, 2026, 2:58 PM MT, and its
// ruling of 3:05 PM MT): "(a) The nine are BAKED NARROWER as you pick: the run alone squeezed to a file of 2048 px,
// caps pixel for pixel, height the same, the two wells' masks cut. Originals untouched; each row says narrowed and
// by how much. stepper.plate and button.disabled ship as working pictures not byte for byte their original, said
// on the row. (b) THE GUARD as you name it: the kit's build faults and names any kit picture over the side; the
// header test reads every PNG and WebP under public/assets/ui/. (c) THE SIDE'S NAME: your marked PICK constant in
// ui_kit.mjs".
//
// No list of pictures is typed here: what is over the side is read from the record's own sizes, and what is
// narrowed from the index assets-src/ui-kit/narrow/make.py writes.
import { spawnSync } from 'node:child_process';
import { closeSync, existsSync, openSync, readFileSync, readSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { decodePng } from '../../../pipeline/art/lib/png.mjs';
import { NARROW, ROOT, SIDE_MOST, SIDE_NAME, SRC, WELLS, build, overSide, sizeOf } from '../../../pipeline/art/ui_kit.mjs';

/** Every test of this file reads the built kit, a carried file or decodes pictures: a named limit of its own in ms,
 * not the runner's (the lead's rule of Dec 4, 2026, 1:22 AM MT: "at least 60,000 for one that reads a pack, a carried
 * file or decodes pictures; none stands on vitest's own 5,000"). */
const READS_MS = 60_000;
/** The bytes of a file that hold a PNG's or a WebP's size: the header alone is read, no picture is decoded. */
const HEADER_BYTES = 64;

type Narrowed = { from: [number, number]; by: number; original: string; says: string };
type Part = { file: string; kind: string; size: [number, number]; frame: { x: number; y: number; w: number; h: number }; caps?: [number, number]; slice?: { left: number; top: number; right: number; bottom: number }; run?: number | [number, number]; status?: string; well_mask?: string; narrowed?: Narrowed };
type KitRow = { original?: string; sha256?: string; size?: [number, number]; turned?: boolean; kind?: string; caps?: [number, number]; slice?: { left: number; right: number }; run?: number | [number, number] };
type NarrowRow = { file: string; sha256: string; size: [number, number]; of: string; of_sha256: string; from: [number, number]; by: number; ends: [number, number]; run: [number, number]; rows: string[]; masks?: Record<string, { file: string; sha256: string; of: string; of_sha256: string }> };
type Img = { width: number; height: number; data: Uint8Array };

/**
 * THE PICTURES AS NARROWED (KIT 32): this file holds each narrowed picture to its original and to the record's
 * numbers, so it reads the kit before any trim; a narrowed picture no window draws as large as it is cut ships
 * smaller still, made of the narrowed file (tests/world/kit/ui_kit.trim.test.ts holds that). The side's own rule
 * is held on the kit as it ships as well: `shipped`.
 */
const made = build(ROOT, { trim: {} }) as { register: { parts: Record<string, Part> }; files: Map<string, Uint8Array>; faults: string[] };
const shipped = build(ROOT) as { files: Map<string, Uint8Array>; faults: string[] };
const parts = made.register.parts;
const kit = JSON.parse(readFileSync(join(ROOT, SRC, 'kit.json'), 'utf8')).rows as Record<string, KitRow>;
const narrow = JSON.parse(readFileSync(join(ROOT, SRC, NARROW), 'utf8')) as { side: number; rows: Record<string, NarrowRow> };
const wells = JSON.parse(readFileSync(join(ROOT, SRC, WELLS), 'utf8')).rows as Record<string, { file: string }>;
const PICTURE = /\.(png|webp)$/;
/** The names of the record whose picture, as the file lies, has a side over the most. */
const wide = Object.entries(kit).filter(([, r]) => Array.isArray(r.size) && Math.max(...r.size) > SIDE_MOST).map(([n]) => n).sort();
const column = (p: Img, x: number) => { const out: number[] = []; for (let y = 0; y < p.height; y += 1) for (let c = 0; c < 4; c += 1) out.push(p.data[(y * p.width + x) * 4 + c]!); return out.join(','); };

/** A made PNG's first bytes: the signature and a header of that size, no pixels. */
function header(w: number, h: number): Buffer {
  const b = Buffer.alloc(HEADER_BYTES);
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]).copy(b, 0);
  b.write('IHDR', 12, 'latin1');
  b.writeUInt32BE(w, 16);
  b.writeUInt32BE(h, 20);
  return b;
}

describe('the most a side of one picture of the kit may be', { timeout: READS_MS }, () => {
  it('is one named number of the kit\'s script, whole and over nothing the plan allows', () => {
    const settings = JSON.parse(readFileSync(join(ROOT, 'src/data/settings.json'), 'utf8')) as Record<string, { value: number }>;
    expect(Number.isInteger(SIDE_MOST) && SIDE_MOST > 0).toBe(true);
    // The plan's own ceiling for a sheet stands over it (game-plan/STORES.md l.175, the data's sprite_sheet_side_max_px).
    expect(SIDE_MOST).toBeLessThanOrEqual(settings.sprite_sheet_side_max_px!.value);
    expect(narrow.side, 'the index of the narrowed pictures was made for this side').toBe(SIDE_MOST);
  });

  // Addendum 028, rule 7 (kit/addenda/028-the-largest-side-of-a-shipped-picture.md): "Until the data's row stands, the
  // packer and the kit hold the number as a marked constant that names this addendum; once it stands they read it by
  // name." The row stands on main e72159e3 (src/data/settings.json, shipped_picture_side_max_px).
  it('is the data\'s setting read by its name, typed in neither script of the kit', () => {
    const settings = JSON.parse(readFileSync(join(ROOT, 'src/data/settings.json'), 'utf8')) as Record<string, { kind: string; value: number; unitInValue?: string }>;
    const row = settings[SIDE_NAME];
    expect(row, `src/data/settings.json holds no ${SIDE_NAME}`).toBeDefined();
    expect([row!.kind, row!.unitInValue]).toEqual(['number', 'px']);
    expect(SIDE_MOST).toBe(row!.value);
    // Neither script gives the name a number of its own: the line that names the side holds no digit after its `=`.
    const script = readFileSync(join(ROOT, 'pipeline/art/ui_kit.mjs'), 'utf8');
    const line = script.split('\n').find((l) => l.startsWith('export const SIDE_MOST ='));
    expect(line, 'pipeline/art/ui_kit.mjs names SIDE_MOST').toBeDefined();
    expect(/=\s*\d/.test(line!), line).toBe(false);
    expect(line).toContain('SIDE_NAME');
    const baker = readFileSync(join(ROOT, SRC, 'narrow/make.py'), 'utf8');
    expect(baker, 'the baker reads the same setting by the same name').toContain(SIDE_NAME);
    expect(/SIDE_MOST = \(\\d\+\)/.test(baker), 'the baker no longer reads a typed number out of the script').toBe(false);
  });

  it('the guard names a picture over the side by its file and its size, wide or tall, and passes one of the side', () => {
    const files = new Map<string, Uint8Array>([
      ['kit/wide.png', header(SIDE_MOST + 1, 1)], ['kit/tall.png', header(1, SIDE_MOST + 1)], ['kit/whole.png', header(SIDE_MOST, SIDE_MOST)],
      ['kit/register.json', Buffer.from('{}')], ['fonts/a.woff2', Buffer.from('wOF2')],
    ]);
    const faults = overSide(files) as string[];
    expect(faults).toHaveLength(2);
    expect(faults.find((f) => f.includes('kit/wide.png'))).toContain(`${SIDE_MOST + 1} x 1`);
    expect(faults.find((f) => f.includes('kit/tall.png'))).toContain(`1 x ${SIDE_MOST + 1}`);
    for (const f of faults) expect(f).toContain(`${SIDE_MOST} px`);
  });

  it('the build faults and names every picture over the side where none is narrowed, and has no fault as it stands', () => {
    expect(made.faults).toEqual([]);
    expect(overSide(made.files)).toEqual([]);
    expect(shipped.faults).toEqual([]);
    expect(overSide(shipped.files)).toEqual([]);
    expect(wide.length, 'the record holds pictures over the side: the guard has work').toBeGreaterThan(0);
    // The same build with no picture narrowed: the originals ship, and each is a fault by name.
    const bare = build(ROOT, { narrow: {} }) as { files: Map<string, Uint8Array>; faults: string[] };
    const over = [...bare.files].filter(([f, b]) => PICTURE.test(f) && Math.max(...(sizeOf(b, f) as [number, number])) > SIDE_MOST).map(([f]) => f).sort();
    expect(over.length).toBeGreaterThan(0);
    for (const f of over) expect(bare.faults.some((x) => x.includes(f) && x.includes('over the side')), `${f}: no fault names it`).toBe(true);
  });

  it('no PNG or WebP under public/assets/ui/ is over the side: every one, by its header alone', () => {
    const top = join(ROOT, 'public/assets/ui');
    expect(existsSync(top), 'public/assets/ui/ is there (npm run kit)').toBe(true);
    const over: string[] = [];
    let read = 0;
    const walk = (dir: string) => {
      for (const d of readdirSync(dir, { withFileTypes: true })) {
        const path = join(dir, d.name);
        if (d.isDirectory()) { walk(path); continue; }
        if (!PICTURE.test(d.name)) continue;
        const b = Buffer.alloc(HEADER_BYTES);
        const fd = openSync(path, 'r');
        try { readSync(fd, b, 0, HEADER_BYTES, 0); } finally { closeSync(fd); }
        const [w, h] = sizeOf(b, path) as [number, number];
        read += 1;
        if (Math.max(w, h) > SIDE_MOST) over.push(`${path.slice(ROOT.length + 1)}: ${w} x ${h}`);
      }
    };
    walk(top);
    expect(read).toBeGreaterThan(0);
    expect(over).toEqual([]);
  });
});

describe('the pictures baked narrower', { timeout: READS_MS }, () => {
  const rowsOf = (original: string) => Object.entries(kit).filter(([, r]) => r.original === original).map(([n]) => n);

  it('every picture of the record over the side is narrowed, and nothing else is', () => {
    const originals = [...new Set(wide.map((n) => kit[n]!.original!))].sort();
    expect(Object.keys(narrow.rows).sort()).toEqual(originals);
    // The two the lead's ruling names are among them.
    for (const name of ['stepper.plate', 'button.disabled']) expect(wide, name).toContain(name);
  });

  it('each row says narrowed and by how much: the file is of the side, the height the same, the ends the record\'s, and it says it is not its original byte for byte', () => {
    for (const [original, n] of Object.entries(narrow.rows)) {
      expect(n.from[0] - n.by, original).toBe(SIDE_MOST);
      expect(n.size).toEqual([SIDE_MOST, n.from[1]]);
      expect(n.run[0] - n.run[1], `${original}: the run alone gives the px`).toBe(n.by);
      expect(n.ends[0] + n.run[0] + n.ends[1]).toBe(n.from[0]);
      // The original is untouched: the file kit.json holds, by sha256.
      const bytes = readFileSync(join(ROOT, SRC, original));
      expect(sizeOf(bytes, original)).toEqual(n.from);
      expect(rowsOf(original).sort()).toEqual([...n.rows].sort());
      for (const name of n.rows) {
        const row = kit[name]!;
        const part = parts[name]!;
        expect(n.of_sha256, name).toBe(row.sha256);
        expect(part.narrowed, `${name}: the row does not say narrowed`).toBeDefined();
        expect(part.narrowed!.from).toEqual(row.size);
        expect(part.narrowed!.by).toBe(n.by);
        expect(part.narrowed!.original).toBe(`${SRC}/${original}`);
        expect(part.narrowed!.says).toContain('not byte for byte');
        expect(part.narrowed!.says).toContain('working picture');
        expect(part.size).toEqual(n.size);
        expect(part.frame).toEqual({ x: 0, y: 0, w: n.size[0], h: n.size[1] });
        // The ends are the record's, and lie inside what was kept pixel for pixel.
        if (part.caps) { expect(part.caps).toEqual(row.caps); expect(part.caps[0]).toBeLessThanOrEqual(n.ends[0]); expect(part.caps[1]).toBeLessThanOrEqual(n.ends[1]); }
        if (part.slice) { expect(part.slice).toEqual(row.slice); expect(part.slice.left).toBeLessThanOrEqual(n.ends[0]); expect(part.slice.right).toBeLessThanOrEqual(n.ends[1]); }
        const run = Array.isArray(row.run) ? row.run[0] : row.run;
        if (run !== undefined) expect(Array.isArray(part.run) ? part.run[0] : part.run, `${name}: the run`).toBe(run - n.by);
        // What ships is the narrowed file, and not the original.
        const shipped = Buffer.from(made.files.get(part.file)!);
        expect(shipped.equals(readFileSync(join(ROOT, SRC, n.file))), `${name}: ${part.file} is not ${n.file}`).toBe(true);
        expect(shipped.equals(bytes)).toBe(false);
        expect(sizeOf(shipped, part.file)).toEqual(n.size);
      }
    }
  });

  it('a row not narrowed says nothing of it', () => {
    // By the file: every row that lays a narrowed file says so (a part that stands for its first state too), and no other.
    const narrowedFiles = new Set(Object.values(narrow.rows).flatMap((n) => n.rows).filter((n) => parts[n] !== undefined).map((n) => parts[n]!.file));
    expect(narrowedFiles.size).toBe(Object.keys(narrow.rows).length);
    const said = Object.entries(parts).filter(([, p]) => p.narrowed !== undefined).map(([n]) => n).sort();
    expect(said).toEqual(Object.entries(parts).filter(([, p]) => narrowedFiles.has(p.file)).map(([n]) => n).sort());
  });

  it('the ends are the original\'s pixel for pixel and the height is the same: the PNGs, read here', () => {
    let read = 0;
    for (const [original, n] of Object.entries(narrow.rows)) {
      if (!original.endsWith('.png')) continue;
      const a = decodePng(readFileSync(join(ROOT, SRC, original)), original) as Img;
      const b = decodePng(readFileSync(join(ROOT, SRC, n.file)), n.file) as Img;
      expect([b.width, b.height]).toEqual([SIDE_MOST, a.height]);
      for (let x = 0; x < n.ends[0]; x += 1) expect(column(b, x) === column(a, x), `${original}: column ${x} of the left end`).toBe(true);
      for (let x = 1; x <= n.ends[1]; x += 1) expect(column(b, b.width - x) === column(a, a.width - x), `${original}: column ${x} from the right`).toBe(true);
      read += 1;
    }
    expect(read).toBeGreaterThan(0);
  });

  it('a well\'s mask is cut with its track: the same ends pixel for pixel, the run shorter by the same px, every column of the run the one it was', () => {
    let read = 0;
    for (const [original, n] of Object.entries(narrow.rows)) {
      for (const [name, m] of Object.entries(n.masks ?? {})) {
        expect(m.of).toBe(wells[name]!.file);
        const a = decodePng(readFileSync(join(ROOT, SRC, m.of)), m.of) as Img;
        const b = decodePng(readFileSync(join(ROOT, SRC, m.file)), m.file) as Img;
        expect([a.width, a.height]).toEqual(n.from);
        expect([b.width, b.height]).toEqual(n.size);
        for (let x = 0; x < n.ends[0]; x += 1) expect(column(b, x) === column(a, x), `${name}: column ${x} of the mask's left end`).toBe(true);
        for (let x = 1; x <= n.ends[1]; x += 1) expect(column(b, b.width - x) === column(a, a.width - x), `${name}: column ${x} from the mask's right`).toBe(true);
        const one = column(a, n.ends[0]);
        for (let x = n.ends[0]; x < a.width - n.ends[1]; x += 1) expect(column(a, x) === one, `${name}: the mask's run is not one column all along (${x})`).toBe(true);
        for (let x = n.ends[0]; x < b.width - n.ends[1]; x += 1) expect(column(b, x) === one, `${name}: column ${x} of the cut mask's run`).toBe(true);
        // The track's row lays this mask.
        expect(Buffer.from(made.files.get(parts[name]!.well_mask!)!).equals(readFileSync(join(ROOT, SRC, m.file))), `${name}: the mask that ships`).toBe(true);
        expect(original).toBe(kit[name]!.original);
        read += 1;
      }
    }
    expect(read).toBeGreaterThan(0);
  });

  // THIS TEST'S TIME (KIT 30). It met its limit in a whole run: 61,509 ms against READS_MS of 60,000 in the sample
  // mapper's whole `npm test` (alone on its machine, Dec 4 to 5, 2026, 11:57:28 PM to 12:42:34 AM MT), and 55,801 ms
  // run alone right after; MEASURED on the kit's machine alone, the script by itself: 52,629 ms and 51,950 ms. The
  // lead's word of 12:51 AM MT, Dec 5: raise the limit to what holds under a whole run's load, both times in this
  // note. THE CAUSE WAS FOUND FIRST AND TAKEN OUT INSTEAD: the script's check encoded every narrowed file again (a
  // lossless WebP at the encoder's slowest setting) and then held the files to the PIXELS, never to those bytes. A
  // check makes the pixels only now (narrow/make.py, `make(encoded=False)`): 460 ms and 430 ms, MEASURED alone, so
  // the 60,000 ms of a test that decodes pictures is over a hundred times the measure and is not lifted. The limit
  // is named of this test's own, so that it is raised here alone, from a measure, should the script grow.
  const NARROW_CHECK_MS = READS_MS;
  const pillow = spawnSync('python3', ['-c', 'import PIL, numpy'], { encoding: 'utf8' }).status === 0;
  it.skipIf(!pillow)('the kit\'s own script finds every narrowed file whole (the WebPs too: ends pixel for pixel, the run squeezed again and equal), where python3 with Pillow answers', () => {
    const ran = spawnSync('python3', [join(ROOT, SRC, 'narrow/make.py'), '--check'], { encoding: 'utf8', env: { ...process.env, PYTHONDONTWRITEBYTECODE: '1' } });
    expect(ran.status, `${ran.stdout}${ran.stderr}`).toBe(0);
    expect(ran.stdout).toContain('whole');
  }, NARROW_CHECK_MS);
});
