// KIT 105 (the lead's ruling of Dec 7, 2026, 10:39 AM MT, after his look at the sheet of KIT 104: "YES, height 261
// as offered: cut it in as ONE sha over the main c1274b26 (it takes the kept plates place, with its row of the part
// edges) ... Still a working picture, NOT approved"; and of 10:43 AM MT: "plate.boss_name.tall stays as it is").
// THE NAME PLATE OF THE BOSS'S BAR WITH A LARGER LIT FACE stands in the place of the record's picture under the
// record's own name (assets-src/ui-kit/binds.json, `cut_anew_of_the_record`): a piece the kit's code cuts anew of
// that very picture (assets-src/ui-kit/lit/make.py, which holds every px to the take). This file holds the bind,
// the record's row and file kept untouched, the ends carried from the record, the larger share of flat face, and
// that the two-line plate stays made of the kept plate. Every number here is read on the pictures or on the kit's
// own files; none is a number of the game.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { decodePng } from '../../../pipeline/art/lib/png.mjs';
import { CUT_ANEW, IN_PLACE, INSETS, ROOT, SRC, build } from '../../../pipeline/art/ui_kit.mjs';
import { drawsOf } from '../../../pipeline/art/ui_kit.base_draws.mjs';
import { ASKED, KEPT_UNDRAWN, planOfKit } from '../../../pipeline/art/ui_kit.trim.mjs';

type Record_ = { kind: string; status: string; caps: [number, number]; size: [number, number]; source: string; original: string; sha256: string };
type Row = { file: string; size: [number, number]; kind: string; caps?: [number, number]; run?: number; clear_from?: [number, number]; from: string; status?: string; take?: string; bound?: string; face_inset?: [number, number]; trimmed?: { from: [number, number]; of: string }; record_row?: Record_ };
type KitRow = { original: string; size: [number, number]; sha256: string; take?: string; take_sha256?: string; caps?: [number, number]; run?: number; clear_from?: [number, number]; record_row?: Record_ };

/** The limit of a test of this file, in ms of the runner's clock (no number of the game): each reads the built kit and decodes pictures. */
const READS_MS = 60_000;

/** The limit of the test that composes every carried layout in every window (the trim's measure), in ms of the runner's clock (no number of the game). */
const MEASURES_MS = 240_000;

/** The plate, the two-line plate that stays made of the kept one, and the folder of the cut. */
const PLATE = 'plate.boss_name';
const TALL = 'plate.boss_name.tall';
const LIT = 'lit';
/** The word every working picture is registered by. */
const STATUS = 'not approved';
const CHANNELS = 4;

const sha = (b: Uint8Array): string => createHash('sha256').update(b).digest('hex');
const json = <T>(path: string): T => JSON.parse(readFileSync(join(ROOT, path), 'utf8')) as T;
const made = build(ROOT) as { register: { parts: Record<string, Row>; originals: Record<string, string> }; files: Map<string, Uint8Array>; faults: string[] };
const parts = made.register.parts;
const binds = json<{ rows: Record<string, Record<string, unknown>> }>(`${SRC}/binds.json`).rows;
const kit = json<{ rows: Record<string, KitRow> }>(`${SRC}/kit.json`).rows;
const numbers = json<{ of: string; name: string; high: number }>(`${SRC}/${LIT}/cut.json`);

describe('the name plate of the boss\'s bar with a larger lit face, cut in under the record\'s own name (KIT 105)', { timeout: READS_MS }, () => {
  it('is bound as a piece cut anew of the record\'s picture, the only bind that says so, a working picture not approved, and the kit has no fault', () => {
    expect(CUT_ANEW, 'pipeline/art/ui_kit.mjs exports CUT_ANEW').toBeDefined();
    expect(made.faults).toEqual([]);
    const b = binds[PLATE]!;
    expect(b, PLATE).toBeDefined();
    expect(b[CUT_ANEW]).toBe(true);
    expect(b[IN_PLACE]).toBeUndefined();
    expect(Object.entries(binds).filter(([, v]) => v[CUT_ANEW] !== undefined).map(([n]) => n)).toEqual([PLATE]);
    expect(b.status).toBe(STATUS);
    expect(parts[PLATE]!.status).toBe(STATUS);
    expect(String(b.why)).toMatch(/NOT APPROVED/);
    // The piece is the file the cut's numbers name, of the plate they name.
    expect(numbers.of).toBe(PLATE);
    expect(b.piece).toBe(`${LIT}/${numbers.name}.png`);
  });

  it('keeps the record\'s row and the record\'s file untouched: the take of the cut is that file, and the row says what the record held', () => {
    const row = kit[PLATE]!;
    const was = row.record_row!;
    expect(was, 'record_row').toBeDefined();
    expect(binds[PLATE]!.take).toBe(was.original);
    expect(row.take).toBe(was.original);
    expect(row.take_sha256).toBe(was.sha256);
    // The record's file lies under original/ as it came, and the register and the kit name it by its sha256.
    const take = readFileSync(join(ROOT, SRC, was.original));
    expect(sha(take)).toBe(was.sha256);
    const picture = decodePng(take) as { width: number; height: number };
    expect([picture.width, picture.height]).toEqual(was.size);
    expect(made.register.originals[`${SRC}/${was.original}`]).toBe(was.sha256);
    expect(parts[PLATE]!.record_row).toEqual(was);
    expect(parts[PLATE]!.from).toBe(`${SRC}/${was.original}`);
  });

  it('is the record\'s plate across and higher up and down: its width, its ends, its run and its studs\' columns are the record\'s, its height the cut\'s', () => {
    const row = kit[PLATE]!;
    const was = row.record_row!;
    const piece = readFileSync(join(ROOT, SRC, row.original));
    expect(sha(piece)).toBe(row.sha256);
    const picture = decodePng(piece) as { width: number; height: number; data: Uint8Array };
    expect(picture.data.length).toBe(picture.width * picture.height * CHANNELS);
    expect([picture.width, picture.height]).toEqual(row.size);
    expect(row.size[0]).toBe(was.size[0]);
    expect(row.size[1]).toBe(numbers.high);
    expect(row.size[1]).toBeGreaterThan(was.size[1]);
    expect(row.caps).toEqual(was.caps);
    expect(row.run).toBe(was.size[0] - was.caps[0] - was.caps[1]);
    expect(row.clear_from?.length).toBe(was.caps.length);
    for (const [i, from] of row.clear_from!.entries()) expect(from).toBeLessThanOrEqual(was.caps[i]!);
  });

  it('ships trimmed to its widest draw like the kept plate before it, its ends and its run whole px, with the flat face its row of the register names', () => {
    const row = parts[PLATE]!;
    const asked = json<{ rows: Record<string, { of: string; of_sha256: string; from: [number, number]; size: [number, number] }> }>(`${SRC}/${ASKED}`).rows[row.file]!;
    expect(asked, row.file).toBeDefined();
    expect(asked.of).toBe(`${SRC}/${kit[PLATE]!.original}`);
    expect(asked.of_sha256).toBe(kit[PLATE]!.sha256);
    expect(asked.from).toEqual(kit[PLATE]!.size);
    expect(row.size).toEqual(asked.size);
    expect(row.trimmed?.from).toEqual(kit[PLATE]!.size);
    const shipped = decodePng(made.files.get(row.file)!) as { width: number; height: number };
    expect([shipped.width, shipped.height]).toEqual(row.size);
    expect(row.size[0]).toBeLessThanOrEqual(asked.from[0]);
    expect(row.caps!.every(Number.isInteger)).toBe(true);
    expect(row.run).toBe(row.size[0] - row.caps![0] - row.caps![1]);
    // The flat face (face_inset, assets-src/ui-kit/faces/insets.json): asked, measured on the shipped file, inside the picture.
    const insets = json<{ asked: string[]; rows: Record<string, { sha256: string; size: [number, number]; inset: [number, number] }> }>(`${SRC}/${INSETS}`);
    expect(insets.asked).toContain(PLATE);
    expect(insets.rows[PLATE]!.sha256).toBe(sha(made.files.get(row.file)!));
    expect(row.face_inset).toEqual(insets.rows[PLATE]!.inset);
    expect(row.face_inset![0] + row.face_inset![1]).toBeLessThan(row.size[1]);
  });

  it('gives its word the larger share of its height than the two-line plate, which stays made of the kept plate: the flat face is over half of the one, and the rims of the other are the kept plate\'s', () => {
    const share = (name: string): number => { const r = parts[name]!; return (r.size[1] - r.face_inset![0] - r.face_inset![1]) / r.size[1]; };
    expect(share(PLATE)).toBeGreaterThan(share(TALL));
    // The two-line plate: its take is the record's picture still, and the kit's make of it reads the record's row.
    expect(binds[TALL]!.take).toBe(kit[PLATE]!.record_row!.original);
    expect(kit[TALL]!.take_sha256).toBe(kit[PLATE]!.record_row!.sha256);
    expect(kit[TALL]!.size[0]).toBe(kit[PLATE]!.record_row!.size[0]);
    expect(kit[TALL]!.caps).toEqual(kit[PLATE]!.record_row!.caps);
    expect(binds[TALL]![CUT_ANEW]).toBeUndefined();
  });
});

// KIT 105, A RED THE MEASURE SHOWED: from the main c1274b26 no layout draws the chest's ribbon (every chest ribbon
// is the tall one), so the trim's measure made again dropped its row and its file, and the tall ribbon, which is
// made of that trimmed file, stood on nothing (assets-src/ui-kit/red/, KIT 105). `KEPT_UNDRAWN` of
// pipeline/art/ui_kit.trim.mjs keeps such a row word for word while the page draws none of it.
describe('a trimmed picture that no layout draws and another picture of the kit is made of keeps its row (KEPT_UNDRAWN, KIT 105)', { timeout: MEASURES_MS }, () => {
  it('the measure made again holds the row as it stands, its file is the file the index names, and the picture made of it names it', async () => {
    expect(KEPT_UNDRAWN, 'pipeline/art/ui_kit.trim.mjs exports KEPT_UNDRAWN').toBeDefined();
    const kept = Object.entries(KEPT_UNDRAWN as Record<string, string>);
    expect(kept.length).toBeGreaterThan(0);
    const standing = json<{ rows: Record<string, unknown> }>(`${SRC}/${ASKED}`).rows;
    const index = json<{ rows: Record<string, { file: string; sha256: string }> }>(`${SRC}/trim/trim.json`).rows;
    const now = ((await planOfKit(ROOT)) as { asked: { rows: Record<string, unknown> } }).asked.rows;
    const { draws } = (await drawsOf(ROOT, build(ROOT, { trim: {}, redrawn: {} }))) as { draws: Map<string, unknown> };
    for (const [file, madeOfIt] of kept) {
      // The reason stands: the page draws none of it. (The day a layout draws it again this goes red, and the table's row goes.)
      expect(draws.get(file), `${file}: drawn by a layout`).toBeUndefined();
      expect(standing[file], file).toBeDefined();
      expect(now[file], file).toEqual(standing[file]);
      expect(sha(readFileSync(join(ROOT, SRC, index[file]!.file))), file).toBe(index[file]!.sha256);
      const rows = json<{ rows: Record<string, { of: string }> }>(`${SRC}/${madeOfIt}`).rows;
      expect(Object.values(rows).map((r) => r.of), madeOfIt).toContain(file);
    }
    // And the measure made again is asked.json as it stands, row for row: nothing else waits to move.
    expect(Object.keys(now).sort()).toEqual(Object.keys(standing).sort());
  });
});
