// THE TRIM (the lead's ruling of Dec 5, 2026, 2:12 AM MT): "TRIM THE 51 TO THEIR WIDEST DRAW, for T47, ONE sha on
// T46's landed main: no picture under its widest draw of the table (round up so every slice of binds.json stays a
// whole px), the slices scaled with it, --check of the table before and after"; and of 2:18 AM MT, (a): "the four
// icons (resume, restart, quit, close) cut again from their 1254 px takes at their widest draw, in the trims' rev:
// free and exact".
//
// No size is typed here: what is asked is read from the plan pipeline/art/ui_kit.trim.mjs writes from the game's
// own composer (assets-src/ui-kit/trim/asked.json), what is made from the index assets-src/ui-kit/trim/make.py
// writes, and both are held to the kit as it is built. THE MEASURE ITSELF (that no trimmed picture is drawn larger
// than cut in any window) needs the game's composer through vite and is no test of `npm test`: it is the plan's
// own `--check` (`node pipeline/art/ui_kit.trim.mjs --check`), run by the kit's builder before every hand-in, as
// the base's table is (the lead, Dec 5, 2026, 2:12 AM MT: "YES while --check is in your list before every hand-in").
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { LARGER_CUT, ROOT, SRC, TRIM_PX, asRimmed, build, picturesOf, rimmed, sizeOf, withoutRim } from '../../../pipeline/art/ui_kit.mjs';
import { MEASURED_AS_CUT } from '../../../pipeline/art/ui_kit.trim.mjs';

/** Every test of this file reads the built kit, a carried file or decodes pictures: a named limit of its own in ms,
 * not the runner's (the lead's rule of Dec 4, 2026, 1:22 AM MT: "at least 60,000 for one that reads a pack, a carried
 * file or decodes pictures; none stands on vitest's own 5,000"). */
const READS_MS = 60_000;
const ASKED = 'trim/asked.json';
const INDEX = 'trim/trim.json';
/** Less than this of a px is no px more (the plan's own hair). */
const HAIR = 1e-6;
/** The eight the lead names as the largest of the trim (its mail of 2:12 AM MT), by the file each ships as. */
const NAMED = ['plate.row', 'card.frame.evolved', 'chest.front.open', 'card.frame.dark', 'stepper.plate', 'chest.front.closed', 'divider', 'card.frame.gold'];
/** The four icons the lead names to be cut again from their takes (its mail of 2:18 AM MT, (a)). */
const ICONS = ['icon.resume', 'icon.restart', 'icon.quit', 'icon.close'];
/** KIT 121, THE SWAP (the lead's ruling R56 of Dec 9, 2026, 4:53 PM MT): the record's picture of the page's frame, which KIT 40
 * trimmed, ships no more; the frame drawn anew ships under the same row as `kit/panel.frame.png`, at the hand's own size, in no row
 * of the plan. The plan and the index still hold the old file's rows (the tool makes both anew only when it is run whole, which asks
 * other pictures another size: NOT DONE, said in the recipe); a row of a file the kit ships no more is held to be exactly that. */
const GONE = ['kit/panel.frame.webp'];
const ANEW = 'kit/panel.frame.png';

type Sides = { left: number; top: number; right: number; bottom: number };
type Numbers = { slice?: Sides; caps?: [number, number]; well?: number[] };
type Line = [number, number];
type Larger = { row: string; own: { size: [number, number]; caps: [number, number]; original: string; sha256: string } };
type Asked = { of: string; of_sha256: string; from: [number, number]; scale: number; x: Line[]; y: Line[]; size: [number, number]; short?: number; rows?: Record<string, Numbers> };
type Made = Asked & { file: string; sha256: string; well?: number[] };
type Part = { file: string; kind: string; size: [number, number]; frame: { x: number; y: number; w: number; h: number }; slice?: Sides; slice_pt?: number; caps?: [number, number]; well?: number[]; well_mask?: string; from?: string; status?: string; trimmed?: { from: [number, number]; of: string; scale: number; before: Numbers; says: string }; narrowed?: unknown; hold?: string };

const read = <T>(path: string): T | null => (existsSync(join(ROOT, SRC, path)) ? (JSON.parse(readFileSync(join(ROOT, SRC, path), 'utf8')) as T) : null);
const asked = read<{ rows: Record<string, Asked>; recut: Record<string, { high: number; scale: number }>; left?: { file: string; why: string }[] }>(ASKED);
const index = read<{ rows: Record<string, Made> }>(INDEX);
/** The kit as it is cut (`lossless: false`): a picture let go at a land's load ships as the lossless WebP of the PNG read here, the same pixels (pipeline/art/ui_kit.mjs LOSSLESS; tests/world/kit/ui_kit.lossless.test.ts holds it px for px). */
const made = build(ROOT, { lossless: false }) as { register: { parts: Record<string, Part> }; files: Map<string, Uint8Array>; faults: string[] };
const bare = build(ROOT, { trim: {} }) as { register: { parts: Record<string, Part> }; files: Map<string, Uint8Array>; faults: string[] };
const parts = made.register.parts;
const whole = (v: number): number => Math.max(1, Math.ceil(v - HAIR));

describe('the pictures cut wider than any window draws them', { timeout: READS_MS }, () => {
  it('have a plan, written from the measure, that names the eight largest and the icons cut again', () => {
    expect(asked, `${SRC}/${ASKED} (run pipeline/art/ui_kit.trim.mjs)`).not.toBeNull();
    const files = Object.keys(asked!.rows);
    expect(files.length).toBeGreaterThan(0);
    for (const name of NAMED) expect(files.some((f) => f.slice('kit/'.length, f.lastIndexOf('.')) === name), `${name} is one of the plan's`).toBe(true);
    for (const name of ICONS) expect(asked!.recut[name]?.high, `${name} is cut again at a height of the measure`).toBeGreaterThan(0);
  });

  it('the kit builds with no fault, with its trims and without', () => {
    expect(made.faults).toEqual([]);
    expect(bare.faults).toEqual([]);
  });

  it('every picture of the plan ships at the size the plan asks, made of the file the kit shipped before', () => {
    expect(index, `${SRC}/${INDEX} (run ${SRC}/trim/make.py)`).not.toBeNull();
    for (const [file, a] of Object.entries(asked!.rows)) {
      const m = index!.rows[file];
      expect(m, `${file} is made`).toBeDefined();
      const ships = made.files.get(file);
      if (GONE.includes(file)) { expect(ships, `${file} ships no more`).toBeUndefined(); expect(bare.files.get(file), `${file} ships no more, trimmed or not`).toBeUndefined(); continue; }
      expect(ships, `${file} ships`).toBeDefined();
      expect(sizeOf(ships!, file), `${file} as it ships`).toEqual(a.size);
      expect(Buffer.from(ships!).equals(readFileSync(join(ROOT, SRC, m!.file))), `${file} is the made file, byte for byte`).toBe(true);
      // What it was made of is what the kit ships with no trim: the original, or its narrowed file.
      const was = bare.files.get(file)!;
      expect(sizeOf(was, file), `${file} before`).toEqual(a.from);
      expect(Buffer.from(was).equals(readFileSync(join(ROOT, a.of))), `${file} was made of ${a.of}`).toBe(true);
    }
    expect(Object.keys(index!.rows).sort()).toEqual(Object.keys(asked!.rows).sort());
  });

  it('no stretch of a picture between two of its cuts holds fewer px than its widest draw, every cut on a whole px, and none grows', () => {
    for (const [file, a] of Object.entries(asked!.rows)) {
      // A picture shipped with a short run (pipeline/art/ui_kit.trim.mjs `SHORT`; the lead's ruling of Dec 6, 2026,
      // 5:18 AM MT) is of the plan where no window draws its ends smaller too, and the stretch between its two ends
      // is held to its named px, not to its draw: the painter stretches a run along every box
      // (tests/world/kit/ui_kit.short.test.ts holds it). Its ends hold their draw as every stretch does.
      if (a.short === undefined) expect(a.scale, `${file}: drawn smaller than cut`).toBeLessThan(1);
      const k = Math.min(1, a.scale);
      for (const lines of [a.x, a.y]) {
        expect(lines[0]).toEqual([0, 0]);
        for (let i = 1; i < lines.length; i += 1) {
          const [was, now] = [lines[i]![0] - lines[i - 1]![0], lines[i]![1] - lines[i - 1]![1]];
          expect(Number.isInteger(lines[i]![1]) && now >= 1, `${file}: a cut on a whole px`).toBe(true);
          if (a.short !== undefined && lines.length === 4 && i === 2) expect(now, `${file}: its run of ${was} px is short`).toBeLessThanOrEqual(a.short);
          else expect(now, `${file}: a stretch of ${was} px drawn at ${a.scale} holds its draw`).toBeGreaterThanOrEqual(whole(was * k));
          expect(now, `${file}: a stretch of ${was} px does not grow`).toBeLessThanOrEqual(was);
        }
      }
      expect([a.x[a.x.length - 1]![0], a.y[a.y.length - 1]![0]]).toEqual(a.from);
      expect([a.x[a.x.length - 1]![1], a.y[a.y.length - 1]![1]]).toEqual(a.size);
      expect(a.size[0] * a.size[1], `${file} is smaller`).toBeLessThan(a.from[0] * a.from[1]);
    }
  });

  it('every row of a trimmed picture gives its size and its cuts in the made file\'s px, each cut where the plan lays it, and says what it was', () => {
    let rows = 0;
    for (const [name, row] of Object.entries(parts)) {
      const a = asked!.rows[row.file];
      const before = bare.register.parts[name]!;
      // A row whose picture is not trimmed is the row it was, whole, and ships the file it shipped.
      if (!a) {
        // (but for the words of its rim: the build without the trim holds no rims, a rim being made of the track as shipped;
        // and but for the shape of today, which a row with a rim ships no more: `asRimmed`)
        expect(withoutRim(row), `${name} is not trimmed`).toEqual(asRimmed(before, row));
        expect(Buffer.from(made.files.get(row.file)!).equals(Buffer.from(bare.files.get(row.file)!)), `${name}: ${row.file} ships as before`).toBe(true);
        continue;
      }
      rows += 1;
      // A trimmed row is the row it was but for its px: its size, its frame and the numbers given in px of its
      // picture (TRIM_PX), each of which it says as it was (`trimmed.before`). Nothing else of it moves: not its
      // original, its status, its kind, a number in pt (slice_pt, band_pt), who asks it or what it stands for.
      const PX = ['size', 'frame', 'trimmed', ...(TRIM_PX as string[])];
      const rest = (r: Part): Record<string, unknown> => Object.fromEntries(Object.entries(r).filter(([k]) => !PX.includes(k)));
      // (and but for the words of its painted face, KIT 53: a face is measured on the picture as shipped, so the
      // build without the trim lays none)
      expect(rest(withoutRim(row) as Part), `${name}: but for its px, the row it was`).toEqual(rest(before));
      for (const k of TRIM_PX as string[]) {
        const was = (before as unknown as Record<string, unknown>)[k];
        // A word in a number's place (a middle the record calls its `own`) is no px: it stays as it is.
        if (typeof was === 'string') { expect((row as unknown as Record<string, unknown>)[k], `${name}: ${k}`).toBe(was); continue; }
        expect((row.trimmed?.before as Record<string, unknown> | undefined)?.[k], `${name}: ${k} as it was`).toEqual(was);
        expect((row as unknown as Record<string, unknown>)[k] === undefined, `${name}: ${k} is given where it was`).toBe(was === undefined);
      }
      const [w, h] = a.size;
      expect(row.size, name).toEqual(a.size);
      expect(row.frame, name).toEqual({ x: 0, y: 0, w, h });
      expect(row.trimmed?.from, name).toEqual(a.from);
      expect(row.trimmed?.of, name).toBe(a.of);
      expect(row.trimmed?.says ?? '', name).toContain('not byte for byte its original');
      // The original it is traced to does not move, nor its status, nor a number in pt.
      expect(row.from, name).toBe(before.from);
      expect(row.status, name).toBe(before.status);
      expect(row.slice_pt, name).toBe(before.slice_pt);
      const at = (lines: Line[], v: number): number => lines.find(([was]) => was === v)![1];
      if (before.slice) {
        const s = before.slice;
        expect(row.slice, `${name}: its slices`).toEqual({ left: at(a.x, s.left), top: at(a.y, s.top), right: w - at(a.x, a.from[0] - s.right), bottom: h - at(a.y, a.from[1] - s.bottom) });
        expect(row.trimmed?.before.slice, name).toEqual(s);
        for (const v of Object.values(row.slice!)) expect(Number.isInteger(v) && v >= 1, `${name}: a slice of a whole px`).toBe(true);
      }
      if (before.caps) {
        const c = before.caps;
        expect(row.caps, `${name}: its caps`).toEqual([at(a.x, c[0]), w - at(a.x, a.from[0] - c[1])]);
        expect(row.trimmed?.before.caps, name).toEqual(c);
      }
      if (before.well) {
        expect(row.trimmed?.before.well, name).toEqual(before.well);
        expect(row.well!.every((v) => Number.isInteger(v) && v >= 0), `${name}: its well in whole px`).toBe(true);
        expect(row.well![0]! + row.well![2]! < w && row.well![1]! + row.well![3]! < h, `${name}: its well inside its picture`).toBe(true);
      }
    }
    expect(rows).toBeGreaterThan(0);
  });

  it('no picture is left as cut for a test of the screens any more; the page\'s frame, trimmed by KIT 40, ships no more, and the frame drawn anew in its place is of no plan and says no trim', () => {
    // KIT 32 left kit/panel.frame.webp as cut (1439 by 917) because tests/ui/binders/codex_bestiary.test.ts held
    // its band "in px of the picture" as cut (tests/ui/binders/codex_band.json). Since the third screens helper's
    // d669ea3e (on main 1fe21cdc) that test reads the row's own px and what the row says it was, so the line of
    // MEASURED_AS_CUT goes (his mail of Dec 5, 2026, 6:20 AM MT: "yours to drop when you like").
    expect(Object.keys(MEASURED_AS_CUT)).toEqual([]);
    // KIT 40 trimmed that file. KIT 121 (R56): it left with the record's faulty picture; no row of the register lays it and no build ships it.
    for (const file of GONE) {
      expect(Object.entries(parts).filter(([, row]) => row.file === file).map(([name]) => name), file).toEqual([]);
      expect(made.files.get(file), file).toBeUndefined();
      expect((asked!.left ?? []).find((l) => l.file === file), `${file}: the plan leaves it no more`).toBeUndefined();
    }
    // The frame drawn anew: its rows name the new file, which no row of the plan asks smaller and no row of the index made; no row says a trim.
    const rows = Object.entries(parts).filter(([, row]) => row.file === ANEW);
    expect(rows.length).toBeGreaterThan(0);
    expect(asked!.rows[ANEW]).toBeUndefined();
    expect(index!.rows[ANEW]).toBeUndefined();
    for (const [name, row] of rows) {
      expect(row.trimmed, `${name}: no trim`).toBeUndefined();
      expect(sizeOf(made.files.get(ANEW)!, ANEW), name).toEqual(row.size);
      expect(bare.register.parts[name]!.size, `${name}: the same with no trim`).toEqual(row.size);
    }
  }, READS_MS);

  it('no track with a well\'s mask is trimmed, nor its mask: the plan leaves both and says why', () => {
    let tracks = 0;
    const left = new Set((asked!.left ?? []).map((l) => l.file));
    for (const [name, row] of Object.entries(parts)) {
      // A track: a row with a shape of its well, or with a rim (whose shape of today ships no more since the
      // painter's swap; the build without the trim holds no rim, so a rim's two pictures are held to the plan alone).
      if (typeof row.well_mask !== 'string' && !rimmed(row)) continue;
      tracks += 1;
      for (const file of (picturesOf(row) as (string | undefined)[]).filter((f): f is string => typeof f === 'string')) {
        expect(asked!.rows[file], `${name}: ${file} is not in the plan`).toBeUndefined();
        expect(index!.rows[file], `${name}: ${file} is not in the index`).toBeUndefined();
        if (file === row.file || file === row.well_mask) expect(Buffer.from(made.files.get(file)!).equals(Buffer.from(bare.files.get(file)!)), `${name}: ${file} ships as before any trim`).toBe(true);
      }
      expect(row.trimmed, name).toBeUndefined();
      expect(row.well, name).toEqual(bare.register.parts[name]!.well);
    }
    expect(tracks).toBeGreaterThan(0);
    // What the plan leaves, it leaves with its reason, and ships as before any trim.
    for (const l of asked!.left ?? []) {
      expect(l.why.length, l.file).toBeGreaterThan(0);
      expect(index!.rows[l.file], l.file).toBeUndefined();
    }
    expect(left.size).toBeGreaterThan(0);
  });

  it('the icons cut again from their takes ship at the height of their widest draw, and are no row of the trims', () => {
    for (const [name, r] of Object.entries(asked!.recut)) {
      const row = parts[name]!;
      expect(row, name).toBeDefined();
      expect(row.size[1], `${name}: its height`).toBe(r.high);
      expect(row.trimmed, `${name} is made from its take, not trimmed`).toBeUndefined();
      expect(asked!.rows[row.file], `${name} is not in the plan of the trims`).toBeUndefined();
    }
  });

  it('a plate the record cuts at two heights is taken at the larger: the level\'s plate is the record\'s plate.level.h145, its row and its file, and its row says so', () => {
    // The lead's yes of Dec 5, 2026, 2:18 AM MT, (b): "plate.level from the record's h145 cut if the two side by
    // side are one plate". (That they are one plate is MEASURED by assets-src/ui-kit/proof_trim.py on the two files.)
    expect(LARGER_CUT).toEqual({ 'plate.level': 'plate.level.h145' });
    const kit = (JSON.parse(readFileSync(join(ROOT, SRC, 'kit.json'), 'utf8')) as { rows: Record<string, { size: [number, number]; caps: [number, number]; source: string; original: string; larger_cut?: Larger }> }).rows;
    for (const [name, of] of Object.entries(LARGER_CUT as Record<string, string>)) {
      const row = kit[name]!;
      const said = row.larger_cut;
      expect(said?.row, `${name}: the kit's row says which row of the record it is`).toBe(of);
      // The larger cut: wider and higher than the name's own row of the record, of one shape and one share of caps, each within a px of the smaller.
      const own = said!.own;
      expect(row.size[0] > own.size[0] && row.size[1] > own.size[1], `${name}: ${row.size.join(' x ')} against ${own.size.join(' x ')}`).toBe(true);
      expect(Math.abs(row.size[0] / row.size[1] - own.size[0] / own.size[1]), `${name}: one shape`).toBeLessThan(1 / own.size[1]);
      for (const i of [0, 1]) expect(Math.abs(row.caps[i]! / row.size[1] - own.caps[i]! / own.size[1]), `${name}: one share of caps`).toBeLessThan(1 / own.size[1]);
      // Its file is the record's file of the larger cut, and no file of the name's own cut is taken.
      expect(row.source.endsWith('.plate_h145.png'), row.source).toBe(true);
      expect(sizeOf(readFileSync(join(ROOT, SRC, row.original)), row.original)).toEqual(row.size);
      // The name's own cut stays in the kit beside it, the bytes the row names.
      const kept = readFileSync(join(ROOT, SRC, own.original));
      expect(sizeOf(kept, own.original), own.original).toEqual(own.size);
      expect(createHash('sha256').update(kept).digest('hex'), own.original).toBe(own.sha256);
      // The larger cut is no row of its own: the name alone is laid, and its row of the register says so and names the larger file.
      expect(kit[of], `${of} is no row of the kit`).toBeUndefined();
      expect(parts[of], `${of} is no row of the register`).toBeUndefined();
      const part = parts[name]!;
      expect((part as unknown as { larger_cut?: Larger }).larger_cut, name).toEqual(said);
      expect(part.from, name).toBe(`${SRC}/${row.original}`);
      // No window draws it larger than the larger cut: it is one of the trimmed, made of that file, no higher than it.
      expect(part.trimmed?.from, `${name}: trimmed from the larger cut`).toEqual(row.size);
      expect(part.size[1], name).toBeLessThan(row.size[1]);
      expect(part.size[1], `${name}: more px than its own cut had`).toBeGreaterThan(own.size[1]);
    }
  });

  // KIT 138 (Dec 10, 2026; the keeper's row O1401, the list of the pictures drawn larger than cut). The base's table
  // (assets-src/ui-kit/BASE-TABLE.md, "Drawn larger than cut") says of each such picture whether its kept original holds
  // the px of its widest draw: a YES there reads as a cure that costs no take, a cut made again. A picture shipped
  // with a short run (the plan's `short`) is narrower and lower than its original by its RUN alone; where each of its
  // four ends is as long in the made file as in the original, the original holds no px more of what is drawn, and
  // the table may not say YES. The ends are read from the plan's own cut lines, no size typed. NOT HELD by this test:
  // that the table is what the kit gives now (its own --check, in the builder's list before every hand-in).
  it('the base\'s table says of no picture shipped with a short run and its ends px for px that its original holds the px of a larger draw', () => {
    const HEAD = '## Drawn larger than cut';
    const NEXT = '## ';
    const table = readFileSync(join(ROOT, SRC, 'BASE-TABLE.md'), 'utf8').split('\n');
    const from = table.indexOf(HEAD);
    expect(from, `${SRC}/BASE-TABLE.md holds no section "${HEAD}"`).toBeGreaterThan(-1);
    const upTo = table.findIndex((line, i) => i > from && line.startsWith(NEXT));
    const rows = table.slice(from, upTo === -1 ? table.length : upTo).filter((line) => line.startsWith('| `'));
    expect(rows.length, 'no row of the section is read').toBeGreaterThan(0);
    const said = new Map(rows.map((line) => { const cells = line.split('|').map((c) => c.trim()); return [cells[1]!.replaceAll('`', ''), cells[cells.length - 2]!] as [string, string]; }));
    // An end of the made file against the same end of its original: the first and the last stretch of the plan's cut lines.
    const endsAsCut = (lines: Line[]): boolean => {
      const [a, b, c, d] = [lines[0]!, lines[1]!, lines[lines.length - 2]!, lines[lines.length - 1]!];
      return b[1] - a[1] >= b[0] - a[0] && d[1] - c[1] >= d[0] - c[0];
    };
    const short = Object.entries(asked!.rows).filter(([file, row]) => row.short !== undefined && said.has(file) && endsAsCut(row.x) && endsAsCut(row.y)).map(([file]) => file);
    const wrong = short.filter((file) => said.get(file) !== 'no').map((file) => `${file}: "${said.get(file)}"`);
    expect(wrong, 'a picture whose ends are its original\'s px for px, said to hold the px of a larger draw').toEqual([]);
  });

  // THIS TEST'S TIME: a limit of its own (the lead's rule of Dec 4, 2026, 1:22 AM MT). The script's check makes the
  // pixels and encodes nothing (as narrow/make.py's since KIT 30); the measure is written beside the limit below.
  const TRIM_CHECK_MS = READS_MS;
  const pillow = spawnSync('python3', ['-c', 'import PIL, numpy'], { encoding: 'utf8' }).status === 0;
  it.skipIf(!pillow)('the kit\'s own script finds every trimmed file whole, pixel for pixel, where python3 with Pillow answers', () => {
    const ran = spawnSync('python3', [join(ROOT, SRC, 'trim/make.py'), '--check'], { encoding: 'utf8', env: { ...process.env, PYTHONDONTWRITEBYTECODE: '1' } });
    expect(ran.status, `${ran.stdout}${ran.stderr}`).toBe(0);
    expect(ran.stdout).toContain('whole');
  }, TRIM_CHECK_MS);
});
