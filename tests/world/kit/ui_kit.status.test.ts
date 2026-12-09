// KIT 117: THE FIVE STATUS MARKS AS PARTS OF THE KIT, for the row under the bar of a boss.
//
// The lead's order of Dec 8, 2026, 3:31 AM MT: "KIT 117, THE FIVE STATUS MARKS AS PARTS OF THE KIT, for the row under
// the bar of a boss (O2008, ruled now, built by screens_helper_3): Bleed, Burn, Chill (the flake alone; its pips are
// code), Rot, Shock. THE SAME PIXELS as the painted marks of look B that the marks painter draws over a foe (he sends
// you the files and the chip sizes in one line). Each cut to its drawn pixels, so a binder can lay the tops level; at
// the sizes the four windows need; red first; the cost in bytes and in picture memory said; ONE sha over KIT 116."
// His word of 3:44 AM MT: "The row under the bar of a boss is built at the number of the PLAN in every window (16 on
// the computer; the phones and the iPad keep the number of the plan ...); 24 on the computer is my recommendation to
// Brandon and waits for his word. So the five parts serve BOTH 16 and 24 on the computer without a new cut later:
// your pick how (one cut drawn smaller, or two cuts)". PICK: ONE cut, drawn smaller (assets-src/ui-kit/RECIPE.md,
// KIT 117, says why and what each way costs).
// The marks painter's mail of 3:33 AM MT (STATED by him; `MARKS` below holds his sha256 as he wrote them): the five
// files of his sha eb5f891a69d110963b11ab827aec04a1be10227a, "THE CHIP is ONE size for all five, read by name, never
// typed: hud_status_chip_pt".
// The third screens helper's mail of 3:46 AM MT (STATED by him; this file holds what the KIT gives him, not his
// row): "reads each picture's shape from the register row's `size` and lays every part by its name in a box of that
// shape on whole pixels, all five at ONE scale (the tallest of the five as high as the chip), so I need: kind piece,
// no bleed, `size` the drawn px of the file. ... Names accepted as you picked them."
//
// Held here: the five rows by their names and who waits for them (the boss's bar, whose row lays them by code: no
// carried layout names one); that each is a piece, a working picture, NOT APPROVED, traced to the reference it was
// cut from; that each ships as the marks painter's file BYTE FOR BYTE, a PNG, not reduced by the trim; that each is
// cut to its drawn px (a drawn px on each of its four edges) and its `size` is the file's px; that each is held
// through a ride; that no window draws one larger than its cut, laid as the third helper lays them; and that the
// pack as committed holds the five as they are built.
// No size of the game is typed here: the chip is read by its name from src/data/settings.json and a window's px to
// a point from src/data/ui/rules.json.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { decodePng } from '../../../pipeline/art/lib/png.mjs';
import { HOLDS, LAID_BY_CODE, NOT_DRAWN_YET, ROOT, SRC, build } from '../../../pipeline/art/ui_kit.mjs';

/** Every test of this file reads the built kit, a carried file or decodes pictures: a named limit of its own in ms
 * (the lead's rule of Dec 4, 2026, 1:22 AM MT: "at least 60,000 for one that reads a pack, a carried file or
 * decodes pictures; none stands on vitest's own 5,000"). */
const READS_MS = 60_000;

type Row = { file: string; kind: string; size: [number, number]; frame?: { x: number; y: number; w: number; h: number }; status?: string; hold?: string; awaited_by?: string[]; asked_by?: string[]; take?: string; from?: string; bound?: string; sha256?: string; trimmed?: unknown; bleed?: unknown; well?: unknown; [key: string]: unknown };
type Img = { width: number; height: number; data: Uint8Array };

/** A look and the sha256 of the marks painter's file of it (his mail of Dec 8, 2026, 3:33 AM MT; his sha eb5f891a). */
const MARKS: Record<string, string> = {
  bleed: 'e02e41f16fd02a252d682a34c38de2c381f88b8c549b4640f2620ab1bc615ab1',
  burn: 'fe7dfaa16afb9878d16600aa9782ba9c4ffd083b18b9c8ddf46616414f4bfcb8',
  chill: '597587afda8cc89e6901c394098f6c47a320f68017bb99cc1c23657b0119aa76',
  rot: '775b935325e67bd5d1b55b35e47ee4ec7537369cd0c5e80a495ea2b3fe4111e8',
  shock: 'dd0cd74aba07c7deb410e60c737750c40073f327c5fc535d3e8b5bac599de84f',
};
const LOOKS = Object.keys(MARKS);
const nameOf = (look: string): string => `icon.status.${look}`;
/** The folder of the five pieces under assets-src/ui-kit/, a file a look. */
const pieceOf = (look: string): string => `status/${look}.png`;
/** The reference each was cut from by the marks painter's script, as the kit holds its byte copy (assets-src/ui-kit/binds.json `take`). */
const TAKES: Record<string, string> = {
  bleed: 'original/picked/st1_marks_bare.png',
  burn: 'original/picked/st1_marks_bare.png',
  chill: 'original/picked/st1_marks_bare.png',
  rot: 'original/picked/st1_marks_bare.png',
  shock: 'original/picked/st2_marks_badge.png',
};
/** The references' own sha256 (ASSETS.md, the rows of `assets-src/fx-status/original/`; the marks painter's script stops where one differs). */
const REFERENCES: Record<string, string> = {
  'original/picked/st1_marks_bare.png': '3d832b1e23bd8ddd522c630934ed485d11f6b9496d3beee29f6b0f275c3fe6db',
  'original/picked/st2_marks_badge.png': '68b53e611fb1e2e9a5288e6ae1489f3d49cb358912663e5930e515e08400bfd6',
};
/** The screen whose row lays the five by code. */
const SCREEN = 'boss_bar';
const STATUS = 'not approved';
const REGISTER = 'public/assets/ui/kit/register.json';
const SHIPPED = 'public/assets/ui';
const ASKED = `${SRC}/trim/asked.json`;
const SETTINGS = 'src/data/settings.json';
const RULES = 'src/data/ui/rules.json';
/** The plan's name of the chip of a status, in points (game-plan/BALANCE-feel.md; the marks painter's mail). */
const CHIP = 'hud_status_chip_pt';
/** RGBA: four bytes a px. */
const BYTES = 4;
/** A px fainter than this is not drawn (assets-src/ui-kit/pieces/make.py `DRAWN`). */
const DRAWN = 8;

const sha256 = (bytes: Uint8Array): string => createHash('sha256').update(bytes).digest('hex');
const read = (path: string): unknown => JSON.parse(readFileSync(join(ROOT, path), 'utf8'));

/** The kit as it is cut (`lossless: false`: by the names its tables are keyed by; a picture of a run ships as it is cut either way). */
const made = build(ROOT, { lossless: false }) as { register: { parts: Record<string, Row> }; faults: string[]; files: Map<string, Uint8Array> };
const parts = made.register.parts;
const fileOf = (look: string): Uint8Array => {
  const row = parts[nameOf(look)];
  expect(row, `the register's row ${nameOf(look)}`).toBeDefined();
  const bytes = made.files.get(row!.file);
  expect(bytes, `the kit's file ${row!.file}`).toBeDefined();
  return bytes!;
};
const alpha = (img: Img, x: number, y: number): number => img.data[(y * img.width + x) * BYTES + BYTES - 1]!;

describe('the five status marks as parts of the kit: Bleed, Burn, Chill, Rot, Shock', { timeout: READS_MS }, () => {
  it('builds with no fault; each is a row of its own, a piece, not approved, traced to the reference it was cut from, laid by the boss\'s bar by code and by no layout, held through a ride', () => {
    expect(made.faults).toEqual([]);
    for (const look of LOOKS) {
      const name = nameOf(look);
      const row = parts[name]!;
      expect(row, `the register's row ${name}`).toBeDefined();
      expect(row.kind, name).toBe('piece');
      expect(row.status, name).toBe(STATUS);
      expect(typeof row.bound, name).toBe('string');
      expect(row.bound, name).toContain('NOT APPROVED');
      expect(row.take, name).toBe(TAKES[look]);
      expect(row.from, name).toBe(`${SRC}/${TAKES[look]}`);
      const taken = join(ROOT, SRC, TAKES[look]!);
      expect(existsSync(taken), `${SRC}/${TAKES[look]}`).toBe(true);
      expect(sha256(readFileSync(taken)), `${SRC}/${TAKES[look]}`).toBe(REFERENCES[TAKES[look]!]);
      const laid = (LAID_BY_CODE as Record<string, { screens: string[] }>)[name]!;
      expect(laid, `LAID_BY_CODE: ${name}`).toBeDefined();
      expect(laid.screens, name).toEqual([SCREEN]);
      expect(row.asked_by ?? [], name).toEqual([]);
      expect(row.awaited_by ?? [], name).toEqual([SCREEN]);
      // The row under a boss's bar is drawn in a ride: never let go at a land's load, and no row of the list of the
      // pictures no code draws yet (the third helper's row lands in the round this cut is for).
      expect(Object.hasOwn(NOT_DRAWN_YET as Record<string, unknown>, name), name).toBe(false);
      expect(row.hold, name).toBe(HOLDS[0]);
    }
  });

  it('ships each as the marks painter\'s file byte for byte: the same pixels as the mark over a foe, a PNG, not reduced, with no well and no bleed', () => {
    const asked = (read(ASKED) as { rows: Record<string, unknown> }).rows;
    for (const look of LOOKS) {
      const name = nameOf(look);
      const bytes = fileOf(look);
      expect(sha256(bytes), `${name}: the file the kit ships`).toBe(MARKS[look]);
      expect(sha256(readFileSync(join(ROOT, SRC, pieceOf(look)))), `${SRC}/${pieceOf(look)}`).toBe(MARKS[look]);
      const row = parts[name]!;
      expect(row.file, name).toMatch(/\.png$/);
      expect(row.trimmed, name).toBeUndefined();
      expect(row.well, name).toBeUndefined();
      expect(row.bleed, name).toBeUndefined();
      expect(asked[row.file], `${ASKED}: ${row.file}`).toBeUndefined();
    }
  });

  it('cuts each to its drawn px: a drawn px on each of its four edges, and the row\'s size and frame are the file\'s px', () => {
    for (const look of LOOKS) {
      const name = nameOf(look);
      const row = parts[name]!;
      const img = decodePng(Buffer.from(fileOf(look)), row.file) as Img;
      expect(row.size, name).toEqual([img.width, img.height]);
      expect(row.frame, name).toEqual({ x: 0, y: 0, w: img.width, h: img.height });
      const across = [...Array(img.width).keys()];
      const down = [...Array(img.height).keys()];
      expect(across.some((x) => alpha(img, x, 0) > DRAWN), `${name}: a drawn px on its top row`).toBe(true);
      expect(across.some((x) => alpha(img, x, img.height - 1) > DRAWN), `${name}: a drawn px on its lowest row`).toBe(true);
      expect(down.some((y) => alpha(img, 0, y) > DRAWN), `${name}: a drawn px on its left column`).toBe(true);
      expect(down.some((y) => alpha(img, img.width - 1, y) > DRAWN), `${name}: a drawn px on its right column`).toBe(true);
    }
  });

  it('is drawn in no window larger than it is cut: the tallest of the five is no lower than the chip of the plan in the window of the most px to a point', () => {
    const chip = (read(SETTINGS) as Record<string, { value?: unknown; unit?: string }>)[CHIP];
    expect(chip, `${SETTINGS}: ${CHIP}`).toBeDefined();
    expect(chip!.unit, CHIP).toBe('pt');
    expect(typeof chip!.value, CHIP).toBe('number');
    const shapes = (read(RULES) as { shapes: Record<string, { px_per_pt: number }> }).shapes;
    const windows = Object.keys(shapes);
    expect(windows.length, `${RULES}: shapes`).toBeGreaterThan(0);
    // The third helper's row lays all five at ONE scale, the tallest of the five as high as the chip: where the
    // tallest is no lower than the chip's px, that scale is at most 1 and each of the five is drawn no larger than cut.
    const tallest = Math.max(...LOOKS.map((look) => parts[nameOf(look)]!.size[1]));
    for (const window of windows) {
      const px = (chip!.value as number) * shapes[window]!.px_per_pt;
      expect(tallest, `the tallest of the five against the chip of ${window}, ${px} px`).toBeGreaterThanOrEqual(px);
    }
  });

  it('is in the pack as committed, each as it is built and byte for byte the marks painter\'s file', () => {
    const shipped = (read(REGISTER) as { parts: Record<string, Row> }).parts;
    for (const look of LOOKS) {
      const name = nameOf(look);
      expect(shipped[name], `${REGISTER}: ${name}`).toBeDefined();
      expect(shipped[name]!.file, name).toBe(parts[name]!.file);
      expect(shipped[name]!.size, name).toEqual(parts[name]!.size);
      expect(shipped[name]!.hold, name).toBe(HOLDS[0]);
      const path = join(ROOT, SHIPPED, shipped[name]!.file);
      expect(existsSync(path), `${SHIPPED}/${shipped[name]!.file}`).toBe(true);
      expect(sha256(readFileSync(path)), `${SHIPPED}/${shipped[name]!.file}`).toBe(MARKS[look]);
    }
  });
});
