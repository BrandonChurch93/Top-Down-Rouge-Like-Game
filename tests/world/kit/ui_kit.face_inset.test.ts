// THE FLAT FACE OF A PLATE, UP AND DOWN: THE WORD `face_inset` OF THE REGISTER (KIT 65).
//
// The lead's order of Dec 6, 2026, 7:54 AM MT, on the third screens helper's table of plates on which a word sits
// too low: "for each of the eight, measure the face's own middle (the flat field a word stands on, without rim,
// shadow and tail) against the frame's middle in px at the cut size, and write it into the kit's table as the
// face's inset (top, bottom), so that the screens centre a word on the FACE and not on the frame. A test that reads
// the inset from the picture itself and fails when a face's middle lies more than 1 px from where the table says.
// No picture is painted again for this; no take." His yes of 8:06 AM MT to the word: "your pick face_inset [top,
// bottom] on the eight rows: YES" (a new word, because the composer reads a row's `face` today and a new `face`
// would move words unmeasured).
//
// assets-src/ui-kit/faces/inset.py measures each asked plate on the picture the kit ships and writes
// faces/insets.json; pipeline/art/ui_kit.mjs lays `face_inset` on the register's row: [top, bottom], px IN from the
// shipped picture's top and bottom to the first and the last row of the flat face.
//
// THIS FILE READS THE PICTURES ITSELF, by its own walk and not the script's. The light of a row is the middle value
// (the median) of the light of its px over the plate's run, between its caps. A word stands in the middle third of a
// plate's rows, and the face's own light is the straight line fitted to the rows' light over that third.
//  - A flat face (the line changes by no more than FLAT over the third): the lead's bound of 8:08 AM MT, as both
//    readers count it: "the face's last row is the last row whose light is within 4 levels of the face's light
//    beside the word's foot". Beside the foot: the line's value at the third's last row; beside the head: at its
//    first. A walk goes out from each while a row stays within FLAT of that light.
//  - A shaded face (the line changes by more: the chip, the dark pill, the gold button): a row is held to the mean of
//    the WINDOW rows behind the walk, the face's own light where the row stands (the third screens helper's pick of
//    8:18 AM MT that an even shade is followed and only the fade at the rim ends it; the lead's to rule).
// Held: the eight plates of the order are asked; every asked row is measured on the very bytes the kit ships; the
// register says what the table says; and the middle of the face this file reads lies no more than 1 px from the
// middle the table says.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { decodePng } from '../../../pipeline/art/lib/png.mjs';
import * as facesScript from '../../../pipeline/art/ui_kit.faces.mjs';
import * as kitScript from '../../../pipeline/art/ui_kit.mjs';

/** Every test of this file reads the built kit, a carried file or decodes pictures: a named limit of its own in ms
 * (the lead's rule of Dec 4, 2026, 1:22 AM MT: "at least 60,000 for one that reads a pack, a carried file or
 * decodes pictures; none stands on vitest's own 5,000"). */
const READS_MS = 60_000;
const { ROOT, SRC, build } = kitScript;
/** The table's place under assets-src/ui-kit/, as the kit's script names it (undefined until it does). */
const INSETS = (kitScript as { INSETS?: string }).INSETS;
const beforeInsets = (facesScript as unknown as { beforeInsets: (root: string) => unknown }).beforeInsets;

/** The eight plates of the lead's order of 7:54 AM MT, by their rows' names. */
const ORDERED = ['chip', 'pill.dark', 'section.pill', 'stepper.plate', 'plate.boss_name', 'pill.dark.plain', 'bar.escape.track', 'pill.pale'];
/** KIT 70: the boss's name plate and its taller cut, the first thing to try for the five names too high for the
 * short plate (the lead's word of Dec 6, 2026, 8:45 AM MT; his word of 9:58 AM MT: "the face_inset row of the tall
 * plate in the register, red first, its own pack commit"). */
const NAME_PLATE = 'plate.boss_name';
const TALL_NAME_PLATE = 'plate.boss_name.tall';
/** KIT 71: the chest ribbon and its tall kind (the lead's row of Dec 6, 2026, 10:17 AM MT: "EVERY CHEST RIBBON IS TOO LOW
 * FOR A NAME WITH A TAIL ... THE FACE GROWS, THE WORD DOES NOT SHRINK: a tall kind of the chest ribbon"; his word of
 * 10:42 AM MT: "the name section.strip.iron.tall, a working picture NOT APPROVED, bound like plate.boss_name.tall: YES"). */
const RIBBON = 'section.strip.iron';
const TALL_RIBBON = 'section.strip.iron.tall';
/** The lead's 6:41 AM and 8:08 AM MT: a row is of the lit flat face when its light is within this many levels of the face's own. */
const FLAT = 4;
/** A word stands in the middle third of a plate's rows: the face's own light is read there. */
const THIRD = 3;
/** The rows behind the walk whose mean is a shaded face's own light where the row stands. */
const WINDOW = 12;
/** The lead's 7:54 AM MT: "fails when a face's middle lies more than 1 px from where the table says". */
const NEAR_PX = 1;
/** RGBA: four bytes a px. The light of a px: the weights of Rec. 709 on its red, green and blue. */
const BYTES = 4;
/** A plate has two caps. */
const ENDS = 2;
const LIGHT = [0.2126, 0.7152, 0.0722] as const;
/** The least share of a plate's height its flat face takes: a walk that ends about the middle row has read no face. */
const LEAST_SHARE = 0.25;

type Inset = { file: string; sha256: string; size: [number, number]; inset: [number, number] };
type Row = { file: string; size: [number, number]; kind: string; caps?: [number, number]; face?: number[]; face_inset?: [number, number]; states?: Record<string, string>; default_state?: string };
type Img = { width: number; height: number; data: Uint8Array };
type Built = { register: { parts: Record<string, Row> }; faults: string[]; files: Map<string, Uint8Array> };

/** The kit as it is cut (`lossless: false`): a picture let go at a land's load ships as the lossless WebP of the PNG read here, the same pixels (pipeline/art/ui_kit.mjs LOSSLESS; tests/world/kit/ui_kit.lossless.test.ts holds it px for px). */
const made = build(ROOT, { lossless: false }) as Built;
const parts = made.register.parts;
const tablePath = INSETS === undefined ? undefined : join(ROOT, SRC, INSETS);
const table = tablePath !== undefined && existsSync(tablePath) ? (JSON.parse(readFileSync(tablePath, 'utf8')) as { asked: string[]; rows: Record<string, Inset> }) : undefined;

/** A shipped picture's px: a PNG by the kit's own reader, a WebP through Pillow (the build machine's, as pipeline/art/lib/webp.mjs uses it). */
function picture(file: string, size: [number, number]): Img {
  const bytes = Buffer.from(made.files.get(file)!);
  if (file.endsWith('.png')) return decodePng(bytes, file) as Img;
  const got = spawnSync('python3', ['-c', 'import sys, io\nfrom PIL import Image\nsys.stdout.buffer.write(Image.open(io.BytesIO(sys.stdin.buffer.read())).convert("RGBA").tobytes())'], { input: bytes, maxBuffer: size[0] * size[1] * BYTES + 1 });
  if (got.status !== 0) throw new Error(`${file}: python3 with Pillow did not read it: ${String(got.stderr)}`);
  return { width: size[0], height: size[1], data: new Uint8Array(got.stdout) };
}
/** The light of each row: the median over the run between the caps. */
function rowsLight(img: Img, caps: [number, number]): number[] {
  const out: number[] = [];
  for (let y = 0; y < img.height; y++) {
    const row: number[] = [];
    for (let x = caps[0]; x < img.width - caps[1]; x++) {
      const at = (y * img.width + x) * BYTES;
      row.push(LIGHT[0] * img.data[at]! + LIGHT[1] * img.data[at + 1]! + LIGHT[2] * img.data[at + 2]!);
    }
    row.sort((a, b) => a - b);
    const half = row.length >> 1;
    out.push(row.length % 2 === 1 ? row[half]! : (row[half - 1]! + row[half]!) / 2);
  }
  return out;
}
/** The straight line of least squares through `ys` over the rows `from` to `to`: [its rise a row, its value at row 0]. */
function line(ys: number[], from: number, to: number): [number, number] {
  let n = 0, sx = 0, sy = 0, sxx = 0, sxy = 0;
  for (let x = from; x <= to; x++) { n++; sx += x; sy += ys[x]!; sxx += x * x; sxy += x * ys[x]!; }
  const rise = (n * sxy - sx * sy) / (n * sxx - sx * sx);
  return [rise, (sy - rise * sx) / n];
}
/** [first row, last row] of the flat face of a row's shipped picture, as this file reads it. */
function flat(name: string): [number, number] {
  const part = parts[name]!;
  const light = rowsLight(picture(part.file, part.size), part.caps!);
  const h = light.length;
  const head = Math.floor(h / THIRD);
  const foot = h - Math.floor(h / THIRD) - 1;
  const [rise, at0] = line(light, head, foot);
  const shaded = Math.abs(rise * (foot - head)) > FLAT;
  const reach = (start: number, step: number): number => {
    const beside = rise * start + at0;
    // The rows of the third behind the walk, the nearest last.
    const behind = step > 0 ? light.slice(head, foot + 1) : light.slice(head, foot + 1).reverse();
    let y = start;
    while (y + step >= 0 && y + step < h) {
      const last = behind.slice(-WINDOW);
      const own = shaded ? last.reduce((a, b) => a + b, 0) / last.length : beside;
      if (Math.abs(light[y + step]! - own) > FLAT) break;
      y += step;
      behind.push(light[y]!);
    }
    return y;
  };
  return [reach(head, -1), reach(foot, 1)];
}

describe('the flat face of a plate up and down, the word face_inset (KIT 65)', { timeout: READS_MS }, () => {
  it('the kit names the table, and it asks the eight plates of the order, each a plate of the register', () => {
    expect(INSETS, 'pipeline/art/ui_kit.mjs exports INSETS').toBeDefined();
    expect(table, `${SRC}/${INSETS} (run python3 ${SRC}/faces/inset.py)`).toBeDefined();
    expect(made.faults).toEqual([]);
    for (const name of ORDERED) expect(table!.asked, name).toContain(name);
    expect(Object.keys(table!.rows).sort()).toEqual([...table!.asked].sort());
    // Each a row of the register with two caps and a run between them (a plate, or a key or a badge laid as one).
    for (const name of table!.asked) { expect(parts[name], name).toBeDefined(); expect(parts[name]!.caps?.length, name).toBe(ENDS); }
  });

  // KIT 105: until the lead's ruling of Dec 7, 2026, 10:39 AM MT this test held "at one width its flat face is higher
  // than the short plate's" (the share of the picture's WIDTH). The one-line plate is from that ruling the plate cut
  // anew with a larger lit face (261 rows of the take's 159, the width the same: tests/world/kit/ui_kit.lit.test.ts),
  // so at one width the one-line plate's face is now the higher, as ordered, and the two-line plate stays as it is
  // (his word of 10:43 AM MT). What stands of the old sentence: the two-line plate is asked, and its flat face is
  // higher than the face of the KEPT plate it is made of, each in rows of the take's own scale (their widths are one).
  it('asks the tall name plate of a boss as well, and its flat face is higher than the face of the kept plate it is made of', () => {
    expect(table).toBeDefined();
    expect(table!.asked).toContain(TALL_NAME_PLATE);
    const tall = parts[TALL_NAME_PLATE]!;
    expect(tall.face_inset, TALL_NAME_PLATE).toBeDefined();
    const kept = (JSON.parse(readFileSync(join(ROOT, SRC, 'kit.json'), 'utf8')) as { rows: Record<string, { size: [number, number]; record_row?: { size: [number, number] } }> }).rows[NAME_PLATE]!;
    const record = kept.record_row ?? kept;
    // The two are of one width (the taller is the kept plate with rows of its own laid in), so rows compare as they stand.
    expect(tall.size[0]).toBe(record.size[0]);
    // The kept plate's face is at most its height less the rows the taller plate's face stands in from its two sides:
    // the rims are the same px, so the rows laid in are all face.
    const [top, bottom] = tall.face_inset!;
    expect(tall.size[1] - top - bottom).toBeGreaterThan(record.size[1] - top - bottom);
    expect(record.size[1] - top - bottom).toBeGreaterThan(0);
  });

  it('asks the tall chest ribbon as well: the kept ribbon\'s width and caps, and every row it is higher is a row of its flat face', () => {
    expect(table).toBeDefined();
    expect(table!.asked).toContain(TALL_RIBBON);
    const kept = parts[RIBBON]!;
    const tall = parts[TALL_RIBBON];
    expect(tall, `${TALL_RIBBON}: no row of the register`).toBeDefined();
    expect(tall!.size[0]).toBe(kept.size[0]);
    expect(tall!.caps).toEqual(kept.caps);
    expect(tall!.size[1]).toBeGreaterThan(kept.size[1]);
    expect(kept.face_inset, RIBBON).toBeDefined();
    expect(tall!.face_inset, TALL_RIBBON).toBeDefined();
    // The rims over the face and under it are the kept ribbon's: what the tall one is higher, its flat face is higher,
    // or more (the table's walk reads the foot's shade against the face's own light, and the tall face's is its own).
    const rim = (row: Row): number => row.face_inset![0] + row.face_inset![1];
    expect(rim(tall!)).toBeLessThanOrEqual(rim(kept));
    expect(tall!.face_inset![0]).toBe(kept.face_inset![0]);
  });

  it('measured each on the very bytes the kit ships, and the register\'s row says what the table says', () => {
    expect(table, `${SRC}/${INSETS}`).toBeDefined();
    for (const [name, row] of Object.entries(table!.rows)) {
      expect(row.file, name).toBe(parts[name]!.file);
      expect(row.size, name).toEqual(parts[name]!.size);
      expect(createHash('sha256').update(made.files.get(row.file)!).digest('hex'), `${name}: ${row.file} is not the picture its inset was measured on (run python3 ${SRC}/faces/inset.py)`).toBe(row.sha256);
      expect(parts[name]!.face_inset, name).toEqual(row.inset);
      const [top, bottom] = row.inset;
      for (const n of row.inset) expect(Number.isInteger(n) && n > 0, `${name}: ${n}`).toBe(true);
      expect(top + bottom, name).toBeLessThan(row.size[1]);
    }
    // No other picture says the word: a row that says it and is not asked says an asked row's picture and its inset
    // (a name laid on another's picture). None of the eight gains a `face` by it (the composer reads `face` today).
    for (const [name, part] of Object.entries(parts)) {
      if (part.face_inset === undefined || table!.rows[name] !== undefined) continue;
      const same = Object.values(table!.rows).filter((row) => row.file === part.file);
      expect(same.length, `${name}: ${part.file}`).toBeGreaterThan(0);
      expect(part.face_inset, name).toEqual(same[0]!.inset);
    }
    for (const name of ORDERED) expect(parts[name]!.face, name).toBeUndefined();
  });

  it('the middle of the flat face this file reads on the picture lies no more than 1 px from the middle the table says', () => {
    expect(table, `${SRC}/${INSETS}`).toBeDefined();
    for (const [name, row] of Object.entries(table!.rows)) {
      const [first, last] = flat(name);
      const read = (first + last) / 2;
      const said = (row.inset[0] + (row.size[1] - 1 - row.inset[1])) / 2;
      expect(Math.abs(read - said), `${name}: the face's middle read at row ${read} of ${row.file} (rows ${first} to ${last}), the table says ${said} (inset ${row.inset.join(', ')})`).toBeLessThanOrEqual(NEAR_PX);
      // The face is the greater part of the plate's height between its rims: a walk that ends on the middle row has read no face.
      expect(last - first, name).toBeGreaterThan(row.size[1] * LEAST_SHARE);
    }
  });

  it('a table whose inset stands elsewhere than the picture\'s face fails the same reading', () => {
    expect(table, `${SRC}/${INSETS}`).toBeDefined();
    for (const [name, row] of Object.entries(table!.rows)) {
      const [first, last] = flat(name);
      // The top inset moved so far that the middle moves by twice the allowance and one px more.
      const moved = (row.inset[0] + 2 * (2 * NEAR_PX + 1) + (row.size[1] - 1 - row.inset[1])) / 2;
      expect(Math.abs((first + last) / 2 - moved), name).toBeGreaterThan(NEAR_PX);
    }
  });

  // The lock of a picture cut again (tests/world/kit/ui_kit.faces.test.ts, T52) holds for this table as for the faces'.
  it('refuses to ship a picture whose inset was measured at another size, and still gives the measure its pictures', () => {
    expect(table, `${SRC}/${INSETS}`).toBeDefined();
    const stale = structuredClone(table!.rows);
    for (const row of Object.values(stale)) row.size = [row.size[0], row.size[1] + 1];
    const locked = build(ROOT, { insets: stale }) as Built;
    // Every picture is refused under its own row's name: a row of states (the chip) says its resting state's row, which is refused under its own name.
    const own = table!.asked.filter((name) => parts[name]!.states === undefined);
    expect(own.length).toBeGreaterThan(0);
    expect([...new Set(locked.faults.filter((f) => f.includes(INSETS!)).map((f) => f.slice(0, f.indexOf(': '))))].sort(), locked.faults.join('; ')).toEqual([...own].sort());
    for (const name of table!.asked) if (parts[name]!.states !== undefined) expect(own, name).toContain(`${name}.${parts[name]!.default_state}`);
    const before = beforeInsets(ROOT) as { faults: string[]; parts: Record<string, { file: string; size: [number, number]; caps: [number, number] }>; files: Map<string, Uint8Array> };
    expect(before.faults).toEqual([]);
    expect(Object.keys(before.parts).sort()).toEqual([...table!.asked].sort());
    for (const [asked, part] of Object.entries(before.parts)) {
      expect(part.size, asked).toEqual(parts[asked]!.size);
      expect(Buffer.from(before.files.get(part.file)!).equals(Buffer.from(made.files.get(part.file)!)), `${asked}: ${part.file}`).toBe(true);
    }
    // The measuring script reads them there, and no folder of the shipped pack.
    const script = readFileSync(join(ROOT, SRC, 'faces/inset.py'), 'utf8');
    expect(script).toContain('pipeline/art/ui_kit.faces.mjs');
    expect(script).not.toMatch(/['"]public['"]/);
  });

  it('lays no inset in a build given other pictures than the kit ships', () => {
    const other = build(ROOT, { trim: {} }) as Built;
    expect(Object.keys(other.register.parts).filter((n) => other.register.parts[n]!.face_inset !== undefined)).toEqual([]);
  });
});
