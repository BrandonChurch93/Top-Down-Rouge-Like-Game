// KIT 192, THE ROUND TOOLS OF LEVEL UP, THE SHEETS (the keeper's row O3525; the lead's sa145 (3) and kt115 of
// Dec 12, 2026: "the round tool button with its count badge and its states, and the four tool icons, are yours by
// rule 17 of 037 (the first round, sheets first). They are drawn to the boxes the layout names and swapped in by
// name, moving no box"; his kp120 (2): "the sheets first, as WORKING PICTURES NOT APPROVED ... nothing is cut into a
// pack before my word on the sheets").
//
// WHAT IS HELD HERE, of the sheets alone: two takes of the picture tool lie under original/takes/ as the tool gave
// them, and assets-src/ui-kit/tool_round/sheet.json says of each its model, its px, its sha256 and which piece
// stands in which cell. Held of them:
//   - A TAKE IS THE TOOL'S FILE, untouched: its px and its sha256 are the sheet's, and its own `caBX` chunk names
//     the model the sheet names (every take names its model);
//   - EVERY PIECE STANDS WHOLE AND ALONE IN ITS CELL: what is drawn of it touches no edge of its cell, so that a
//     cut of one piece takes nothing of another;
//   - THE ROUND BUTTONS ARE ROUND AND OF ONE SIZE, so that one is swapped for another by name and no box moves;
//   - NO TAKE IS ENLARGED IN A JUDGED WINDOW: a round button holds at least the px of a tool's box in each of the
//     four windows of config/showcase.json. The box is READ, never typed: the plan's point 6 as
//     kit/addenda/037-level-up-is-a-moment.md quotes it (a tool's side in pt of the sketch, and the sketch's
//     width), times the window's px over the sketch's width; the iPad as the computer's scaled to its width (the
//     addendum's rule 8). NOT ASKED HERE: the film's wide window and the stores' captures, which the kit's base
//     table measures by itself once a layout names the pieces; the badges and the icons, whose boxes the plan's
//     point 6 does not give (the layout names them);
//   - BOUND AS THE CUTS ALONE (turned by the cuts, below; before them it read BOUND NOWHERE): the rows of binds.json
//     that name a take of the sheet are the cuts of that take and no other, each under the cut's own name; no part of
//     the built kit that is no cut names a take except the four light copies; the new buttons and count plates are
//     the cuts that bear one; a piece the cuts leave out by name is no row (today's four icons stand on their own
//     pictures).
//
// THE CUTS (the lead's kt116 of Dec 12, 2026, 11:25 PM MT, (2): "after the red test you cut the pieces into the kit as
// WORKING pictures, one head, one finished piece, passed by floor reader 2; nothing of it is called finished before he
// has seen it and the look sample of its round stands"). assets-src/ui-kit/tool_round/make.py makes them by code of the
// two takes and writes cut.json beside them. Held of them:
//   - THE RECORD IS THE FOLDER: every cut is a file beside cut.json of the size, the bytes and the sha256 it says, cut
//     from the take and the cell sheet.json gives its piece; every picture of the folder is a cut; every piece of the
//     sheet is cut once or left out by name (the spent button: kt116 (1), "the iron one dimmed by the page, no further
//     take");
//   - NOTHING IS ENLARGED BY THE CUT: no cut holds more drawn px across or down than its piece does in the take;
//   - NOTHING IS ENLARGED BY THE PAGE, in any window the game is shown or recorded in: a round button's box (its
//     picture less its bleed) is at least a tool's circle in the LARGEST of the windows of assets-src/ui-kit/trim/
//     asked.json (the four judged, the stores' and the film's), read on point 4 of
//     kit/addenda/038-level-up-keeps-one-margin.md ("tools 48" of a sketch "873 by 491"), each window by the sketch
//     whose shape is nearest its own; and the record says that px, that window and the side it cut to;
//   - THE BUTTONS ARE ONE BOX: gold and iron are one square, drawn to its four sides, clear at its corners, with no
//     bleed; the lit one is that box with its light AROUND it (kt116 (3), fault (b): "the ring of light inside the rim
//     where it was asked around it: yours to cure inside the piece, by code over the cut"): a bleed on every side in
//     which the light is drawn at the box, falls away from it and is nothing where the canvas ends;
//   - THE PLATES: the count plate is square and at the buttons' own scale; the wide one is a plate as high as it with
//     two equal round ends, half its height each;
//   - THE ICONS ARE ONE FLAT INK ON ONE CANVAS (kt116 (6): "One flat ink an icon, tinted by the page: your pick,
//     taken"): every px of each bears the dark ink of the kit's icons (src/data/ui/styles.json), the four are of one
//     scale and their canvas is the buttons' box;
//   - BOUND AS WORKING PICTURES HELD FOR A RUN: each cut is a row of binds.json under its name, not approved, and
//     a part of the built kit of its size, its caps and its bleed, which Level up waits for. The four light copies
//     use those same pictures with the light ink of icon.hold.light. The register and pack must agree before the
//     Level up binder joins; this test needs no binder.
//   - THE KIT TYPES NO BLEED: the lit button's bind names its maker's record (`bleed_of`), the kit's row says the
//     record's four sides, and the reading (ui_kit.mjs `bleedSaid`) refuses a record that is of another picture or
//     another size, that holds no row of the piece, or whose bleed is not four sides of whole px inside the picture.
// NOT ASKED HERE: the boxes of the count plates and of the icons in a window (the sample mapper's sheet of row O3525
// gives them and no file of this tree does: the layout names them).
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { decodePng } from '../../../pipeline/art/lib/png.mjs';
import * as kitScript from '../../../pipeline/art/ui_kit.mjs';
import { HOLDS, LAID_BY_CODE, NOT_DRAWN_YET, ROOT, SRC, build } from '../../../pipeline/art/ui_kit.mjs';

/** The limit of a test that reads carried files and decodes pictures (the lead's rule: a named number of its own). */
const READS_MS = 60_000;
const SHEET = `${SRC}/tool_round/sheet.json`;
const TAKES = `${SRC}/original/takes`;
const PLAN = 'archive/pre-mvp/kit/addenda/037-level-up-is-a-moment.md';
/** The chunk of a PNG file in which the picture tool says what made it. */
const MADE_BY = 'caBX';
/** A pixel fainter than this is not drawn (the makers' DRAWN, of the picture alone; no number of the game). */
const DRAWN = 8;
/** How far two sides that should be one may lie apart, as a share of the longer (of the picture alone). */
const ONE_SIZE = 0.02;
/** The names of the round buttons begin so; the new names of the sheet that the kit holds no row of begin with one of these. */
const ROUND = 'button.round.';
const NEW = [ROUND, 'badge.count'];
/** The plan's point 6, one line a sketched window: the window's key of config/showcase.json and how its line begins. */
const SKETCHED: Record<string, string> = { phoneSideways: '> - Phone held sideways, ', wide: '> - Computer, ', phoneUpright: '> - Upright phone, ' };
/** The window that takes another's layout scaled to its width (the addendum's rule 8), and whose. */
const SCALED: Record<string, string> = { ipad: 'wide' };

type Picture = { width: number; height: number; data: Uint8Array };
type Take = { model: string; says: string; size: [number, number]; bytes: number; sha256: string; grid: [number, number]; pieces: Record<string, [number, number]> };
type Sheet = { note: string; status: string; takes: Record<string, Take> };
type Window = { width: number; height: number };
type Box = { x: number; y: number; w: number; h: number; cell: { x: number; y: number; w: number; h: number } };
type Sides = { left: number; top: number; right: number; bottom: number };
type Cut = { file: string; of: string; size: [number, number]; bytes: number; sha256: string; take: string; cell: [number, number]; scale: number; bleed?: Sides; kind?: string; caps?: [number, number]; ink?: string };
type Cuts = { status: string; largest: { px: number; side: number; window: string }; not_cut: string[]; cuts: Record<string, Cut> };
type Bind = { piece?: string; take?: string; status?: string; why?: string };
type KitRow = { sha256?: string; size?: [number, number]; take_sha256?: string };
type Part = { from?: string; size: [number, number]; kind: string; status?: string; caps?: [number, number]; bleed?: Sides; awaited_by?: string[]; hold?: string;
  file: string; frame?: unknown; copy_of?: string; ink?: boolean; ink_colour?: string };
type Pack = { sheets: { file: string; hold?: string; bytes: number; sha256: string }[] };

/** The folder of the cuts and their record, which its maker writes (assets-src/ui-kit/tool_round/make.py). */
const FOLDER = `${SRC}/tool_round`;
const CUT = `${FOLDER}/cut.json`;
/** The plan's numbers as they stand now: point 4 of the addendum that keeps one margin, one line a sketched window. */
const MARGIN = 'archive/pre-mvp/kit/addenda/038-level-up-keeps-one-margin.md';
/** The windows the game is shown or recorded in: the four judged, the stores' and the film's (the trim's own list). */
const SHOWN = `${SRC}/trim/asked.json`;
const STYLES = 'src/data/ui/styles.json';
/** The screen that waits for the cuts. */
const WAITS = 'level_up';
const SIDES = ['left', 'top', 'right', 'bottom'] as const;
const NO_BLEED: Sides = { left: 0, top: 0, right: 0, bottom: 0 };
/** The names of the round count plates, and of the cuts of the icons, begin so. */
const COUNT = 'badge.count';
const ICON = 'icon.tool.';
const MARKS = ['reroll', 'hold', 'banish', 'skip'].map((word) => ICON + word);
const LIGHTS = MARKS.map((name) => name + '.light');
const INK_OF = 'icon.hold.light';
const [RUN] = HOLDS as [string, string, string];
/** The two names of the script by which a bind takes its bleed from its maker's record, read loosely so that this file says what is missing where they are. */
const BLEED_KEY = (kitScript as unknown as { BLEED_KEY?: string }).BLEED_KEY;
const bleedSaid = (kitScript as unknown as { bleedSaid?: (bound: string, path: string, said: unknown, row: { sha256: string; size: [number, number] }) => Sides }).bleedSaid;

const text = (path: string) => readFileSync(join(ROOT, path), 'utf8');
/** Read as it stands at each test, so that the file fails in its tests and not at its head while the sheet is not there. */
const sheet = (): Sheet => JSON.parse(text(SHEET)) as Sheet;
const bytesOf = (take: string) => readFileSync(join(ROOT, TAKES, take));
/** The chunks of a PNG file: each one's type and its bytes. */
function chunks(bytes: Buffer): { type: string; data: Buffer }[] {
  const out: { type: string; data: Buffer }[] = [];
  for (let at = 8; at + 8 <= bytes.length;) {
    const n = bytes.readUInt32BE(at);
    out.push({ type: bytes.subarray(at + 4, at + 8).toString('latin1'), data: bytes.subarray(at + 8, at + 8 + n) });
    at += 12 + n;
  }
  return out;
}
/** What is drawn of a piece in its cell of a take: the box of every pixel not fainter than DRAWN, in px of the take. */
function drawn(p: Picture, grid: [number, number], at: [number, number]): Box {
  const cell = { x: Math.floor((p.width * at[0]) / grid[0]), y: Math.floor((p.height * at[1]) / grid[1]), w: Math.floor(p.width / grid[0]), h: Math.floor(p.height / grid[1]) };
  let x0 = Infinity, y0 = Infinity, x1 = -1, y1 = -1;
  for (let y = cell.y; y < cell.y + cell.h; y++) {
    for (let x = cell.x; x < cell.x + cell.w; x++) {
      if (p.data[(y * p.width + x) * 4 + 3]! < DRAWN) continue;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
  }
  return { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1, cell };
}
/** The record of the cuts, read as it stands at each test. */
const cuts = (): Cuts => JSON.parse(text(CUT)) as Cuts;
const cutBytes = (cut: Cut) => readFileSync(join(ROOT, FOLDER, cut.file));
const cutPicture = (cut: Cut) => decodePng(cutBytes(cut), cut.file) as Picture;
const alpha = (p: Picture, x: number, y: number): number => p.data[(y * p.width + x) * 4 + 3]!;
/** The strongest alpha on each of the four outermost lines of a picture. */
function onEdges(p: Picture): Sides {
  const out = { ...NO_BLEED };
  for (let x = 0; x < p.width; x++) { out.top = Math.max(out.top, alpha(p, x, 0)); out.bottom = Math.max(out.bottom, alpha(p, x, p.height - 1)); }
  for (let y = 0; y < p.height; y++) { out.left = Math.max(out.left, alpha(p, 0, y)); out.right = Math.max(out.right, alpha(p, p.width - 1, y)); }
  return out;
}
const corners = (p: Picture): number[] => [alpha(p, 0, 0), alpha(p, p.width - 1, 0), alpha(p, 0, p.height - 1), alpha(p, p.width - 1, p.height - 1)];
/** A tool's circle in px of each window the game is shown or recorded in, by the plan's point 4: each window by the sketch whose shape is nearest its own. */
function circles(): Map<string, number> {
  const sketches: { w: number; h: number; tool: number }[] = [];
  for (const line of text(MARGIN).split('\n')) {
    const size = /^> - [^,:]+, (\d+) by (\d+):/.exec(line);
    // a tool's side stands before its top ("tools 48, top 336.7"); the margin "under the tools" on the same line is none
    const tool = /\btools (\d+(?:\.\d+)?), top\b/.exec(line);
    if (size && tool) sketches.push({ w: Number(size[1]), h: Number(size[2]), tool: Number(tool[1]) });
  }
  if (sketches.length !== Object.keys(SKETCHED).length + Object.keys(SCALED).length) throw new Error(`${MARGIN}: a sketched window a judged one is looked for in its point 4, each with a tool's side, and ${sketches.length} stand`);
  const out = new Map<string, number>();
  for (const window of (JSON.parse(text(SHOWN)) as { windows: string[] }).windows) {
    const [across, down] = window.split(' x ').map(Number) as [number, number];
    const shape = (s: { w: number; h: number }) => Math.abs(Math.log(across / down / (s.w / s.h)));
    const nearest = sketches.reduce((a, b) => (shape(b) < shape(a) ? b : a));
    out.set(window, (nearest.tool * across) / nearest.w);
  }
  return out;
}
/** The largest of them, and its window. */
function largest(): { px: number; window: string } {
  let best = { px: 0, window: '' };
  for (const [window, px] of circles()) if (px > best.px) best = { px, window };
  return best;
}
/** Every piece of the sheet with what is drawn of it, by its name. */
function pieces(): Map<string, Box> {
  const out = new Map<string, Box>();
  for (const [take, row] of Object.entries(sheet().takes)) {
    const p = decodePng(bytesOf(take), take) as Picture;
    for (const [name, at] of Object.entries(row.pieces)) out.set(name, drawn(p, row.grid, at));
  }
  return out;
}
/** The px of a tool's box in each judged window, by the plan's point 6 as the addendum quotes it. */
function toolPx(): Record<string, number> {
  const windows = (JSON.parse(text('config/showcase.json')) as { windows: Record<string, Window | string> }).windows;
  const lines = text(PLAN).split('\n');
  const out: Record<string, number> = {};
  for (const [key, begins] of Object.entries(SKETCHED)) {
    const line = lines.filter((l) => l.startsWith(begins));
    if (line.length !== 1) throw new Error(`${PLAN}: one line beginning "${begins}" is looked for and ${line.length} stand`);
    const tool = /\bTools (\d+(?:\.\d+)?)\b/.exec(line[0]!);
    // the sketch's width in pt: the size in brackets where the line gives one (the computer's), else the size the line begins with
    const size = /\((\d+) x \d+\)/.exec(line[0]!) ?? /^(\d+) x \d+/.exec(line[0]!.slice(begins.length));
    if (!tool || !size) throw new Error(`${PLAN}: the line beginning "${begins}" no longer gives a tool's side and the sketch's width`);
    out[key] = (Number(tool[1]) * (windows[key] as Window).width) / Number(size[1]);
  }
  for (const [key, of] of Object.entries(SCALED)) out[key] = (out[of]! * (windows[key] as Window).width) / (windows[of] as Window).width;
  return out;
}

describe('the round tools of Level up, the sheets: working pictures, not approved (KIT 192)', { timeout: READS_MS }, () => {
  it('a take is the tool\'s file, untouched: its px and its sha256 are the sheet\'s, and its own chunk names the model the sheet names', () => {
    const takes = Object.entries(sheet().takes);
    expect(takes.length).toBeGreaterThan(0);
    expect(sheet().status).toBe('not approved');
    for (const [take, row] of takes) {
      const bytes = bytesOf(take);
      expect(bytes.length, take).toBe(row.bytes);
      expect(createHash('sha256').update(bytes).digest('hex'), take).toBe(row.sha256);
      const p = decodePng(bytes, take) as Picture;
      expect([p.width, p.height], take).toEqual(row.size);
      const said = chunks(bytes).filter((c) => c.type === MADE_BY);
      expect(said.length, take).toBeGreaterThan(0);
      expect(row.model, take).toMatch(/^[a-z0-9_]+$/);
      expect(row.says.length, take).toBeGreaterThan(0);
      // the model's name as the tool's call takes it and as the file says it are one name, its marks apart
      expect(row.says.replace(/[^a-z0-9]/g, ''), take).toBe(row.model.replace(/[^a-z0-9]/g, ''));
      expect(said.some((c) => c.data.includes(Buffer.from(row.says, 'latin1'))), take).toBe(true);
    }
  });

  it('every piece stands whole and alone in its cell: what is drawn of it touches no edge of the cell', () => {
    const all = pieces();
    expect(all.size).toBeGreaterThan(0);
    for (const [name, b] of all) {
      expect(b.w, name).toBeGreaterThan(0);
      expect(b.x, name).toBeGreaterThan(b.cell.x);
      expect(b.y, name).toBeGreaterThan(b.cell.y);
      expect(b.x + b.w, name).toBeLessThan(b.cell.x + b.cell.w);
      expect(b.y + b.h, name).toBeLessThan(b.cell.y + b.cell.h);
    }
  });

  it('the round buttons are round and of one size, so that one is swapped for another by name and no box moves', () => {
    const round = [...pieces()].filter(([name]) => name.startsWith(ROUND));
    expect(round.length).toBeGreaterThan(1);
    const sides = round.flatMap(([, b]) => [b.w, b.h]);
    for (const [name, b] of round) expect(Math.abs(b.w - b.h) / Math.max(b.w, b.h), name).toBeLessThanOrEqual(ONE_SIZE);
    expect((Math.max(...sides) - Math.min(...sides)) / Math.max(...sides)).toBeLessThanOrEqual(ONE_SIZE * 2);
  });

  it('no take is enlarged in a judged window: a round button holds at least the px of a tool\'s box there, read on the plan\'s point 6', () => {
    const asked = toolPx();
    expect(Object.keys(asked).sort()).toEqual([...Object.keys(SKETCHED), ...Object.keys(SCALED)].sort());
    const round = [...pieces()].filter(([name]) => name.startsWith(ROUND));
    expect(round.length).toBeGreaterThan(1);
    for (const [key, px] of Object.entries(asked)) {
      expect(px, key).toBeGreaterThan(0);
      for (const [name, b] of round) expect(Math.min(b.w, b.h), `${name} in ${key}`).toBeGreaterThanOrEqual(px);
    }
  });

  it('only cuts bind a take; only those cuts and their four light copies name it in the register', () => {
    const takes = Object.keys(sheet().takes);
    expect(takes.length).toBeGreaterThan(0);
    const names = Object.values(sheet().takes).flatMap((t) => Object.keys(t.pieces));
    expect(names.filter((n) => NEW.some((b) => n.startsWith(b))).length).toBeGreaterThan(0);
    const cut = cuts();
    const binds = (JSON.parse(text(`${SRC}/binds.json`)) as { rows: Record<string, { take?: string }> }).rows;
    const parts = (build(ROOT) as { register: { parts: Record<string, { from?: string }> } }).register.parts;
    const fresh = Object.keys(cut.cuts).filter((n) => NEW.some((b) => n.startsWith(b))).sort();
    expect(fresh.length).toBeGreaterThan(0);
    for (const take of takes) {
      expect(Object.entries(binds).filter(([, b]) => String(b.take ?? '').endsWith(`/${take}`)).map(([n]) => n).sort(), take).toEqual(Object.entries(cut.cuts).filter(([, c]) => c.take.endsWith(`/${take}`)).map(([n]) => n).sort());
      const copies = MARKS.filter((n) => cut.cuts[n]!.take.endsWith(`/${take}`)).map((n) => n + '.light').sort();
      expect(Object.entries(parts).filter(([n, p]) => !Object.hasOwn(cut.cuts, n) && String(p.from ?? '').endsWith(`/${take}`)).map(([n]) => n).sort(), take).toEqual(copies);
    }
    expect(Object.keys(parts).filter((n) => NEW.some((b) => n.startsWith(b))).sort()).toEqual(fresh);
    expect(Object.keys(binds).filter((n) => NEW.some((b) => n.startsWith(b))).sort()).toEqual(fresh);
    // a piece the cuts leave out by name is no row
    expect(cut.not_cut.length).toBeGreaterThan(0);
    for (const n of cut.not_cut) { expect(names, n).toContain(n); expect(binds[n], n).toBeUndefined(); expect(parts[n], n).toBeUndefined(); }
  });
});

describe('the round tools of Level up, the cuts: working pictures, not approved (KIT 192)', { timeout: READS_MS }, () => {
  it('the record is the folder: every cut is a file beside it of the size, the bytes and the sha256 it says, from the take and the cell of its piece; every picture of the folder is a cut; every piece of the sheet is cut once or left out by name', () => {
    const cut = cuts();
    expect(cut.status).toBe('not approved');
    const of = new Map<string, { take: string; at: [number, number] }>();
    for (const [take, row] of Object.entries(sheet().takes)) for (const [name, at] of Object.entries(row.pieces)) of.set(name, { take, at });
    expect(Object.keys(cut.cuts).length).toBeGreaterThan(0);
    for (const [name, c] of Object.entries(cut.cuts)) {
      expect(c.file, name).toBe(`${name}.png`);
      const bytes = cutBytes(c);
      expect(bytes.length, name).toBe(c.bytes);
      expect(createHash('sha256').update(bytes).digest('hex'), name).toBe(c.sha256);
      const p = cutPicture(c);
      expect([p.width, p.height], name).toEqual(c.size);
      const piece = of.get(c.of);
      expect(piece, `${name}: ${c.of} is a piece of the sheet`).toBeDefined();
      expect(c.take, name).toBe(`original/takes/${piece!.take}`);
      expect(c.cell, name).toEqual(piece!.at);
    }
    expect([...Object.values(cut.cuts).map((c) => c.of), ...cut.not_cut].sort()).toEqual([...of.keys()].sort());
    expect(readdirSync(join(ROOT, FOLDER)).filter((f) => f.endsWith('.png')).sort()).toEqual(Object.values(cut.cuts).map((c) => c.file).sort());
  });

  it('nothing is enlarged by the cut: no cut holds more drawn px across or down than its piece does in the take, and each says a scale of at most one', () => {
    const all = pieces();
    const made = Object.entries(cuts().cuts);
    expect(made.length).toBeGreaterThan(0);
    for (const [name, c] of made) {
      const painted = all.get(c.of)!;
      const now = drawn(cutPicture(c), [1, 1], [0, 0]);
      expect(now.w, name).toBeGreaterThan(0);
      expect(now.w, name).toBeLessThanOrEqual(painted.w);
      expect(now.h, name).toBeLessThanOrEqual(painted.h);
      expect(c.scale, name).toBeGreaterThan(0);
      expect(c.scale, name).toBeLessThanOrEqual(1);
    }
  });

  it('nothing is enlarged by the page: a round button\'s box, its picture less its bleed, is at least a tool\'s circle in the largest window the game is shown or recorded in, and the record says that px, that window and its side', () => {
    const cut = cuts();
    const { px, window } = largest();
    expect(px).toBeGreaterThan(0);
    // the four judged windows are among those read
    const shown = (JSON.parse(text(SHOWN)) as { windows: string[] }).windows;
    const judged = (JSON.parse(text('config/showcase.json')) as { windows: Record<string, Window | string> }).windows;
    for (const w of Object.values(judged)) if (typeof w !== 'string') expect(shown).toContain(`${w.width} x ${w.height}`);
    // the reading of point 4 is held to another: in each window the plan sketched, the circle is the tool's box that point 6 of the addendum before it gives
    const before = toolPx(), now = circles();
    for (const key of Object.keys(SKETCHED)) {
      const w = judged[key] as Window;
      expect(now.get(`${w.width} x ${w.height}`), `${key}: a tool's side by ${MARGIN} and by ${PLAN}`).toBeCloseTo(before[key]!, 6);
    }
    expect(cut.largest.window).toBe(window);
    expect(Math.abs(cut.largest.px - px)).toBeLessThan(0.001);
    expect(cut.largest.side).toBe(Math.ceil(px));
    const round = Object.entries(cut.cuts).filter(([name]) => name.startsWith(ROUND));
    expect(round.length).toBeGreaterThan(1);
    for (const [name, c] of round) {
      const bleed = c.bleed ?? NO_BLEED;
      expect(c.size[0] - bleed.left - bleed.right, name).toBeGreaterThanOrEqual(px);
      expect(c.size[1] - bleed.top - bleed.bottom, name).toBeGreaterThanOrEqual(px);
      expect(c.size[0] - bleed.left - bleed.right, name).toBe(cut.largest.side);
    }
  });

  it('the buttons are one box: those with no bleed are one square, drawn to its four sides and clear at its corners; the lit one is that box with its light around it, drawn at the box, falling away from it and nothing where the canvas ends', () => {
    const round = Object.entries(cuts().cuts).filter(([name]) => name.startsWith(ROUND));
    const plain = round.filter(([, c]) => c.bleed === undefined);
    const lit = round.filter(([, c]) => c.bleed !== undefined);
    expect(plain.length).toBeGreaterThan(1);
    expect(lit.map(([name]) => name)).toEqual([`${ROUND}lit`]);
    const box = plain[0]![1].size;
    expect(box[0]).toBe(box[1]);
    for (const [name, c] of plain) {
      expect(c.size, name).toEqual(box);
      const p = cutPicture(c);
      for (const side of SIDES) expect(onEdges(p)[side], `${name}: ${side}`).toBeGreaterThanOrEqual(DRAWN);
      expect(corners(p), name).toEqual([0, 0, 0, 0]);
    }
    for (const [name, c] of lit) {
      const b = c.bleed!;
      for (const side of SIDES) { expect(Number.isInteger(b[side]), `${name}: ${side}`).toBe(true); expect(b[side], `${name}: ${side}`).toBeGreaterThan(1); }
      expect([c.size[0] - b.left - b.right, c.size[1] - b.top - b.bottom], name).toEqual(box);
      const p = cutPicture(c);
      expect(onEdges(p), name).toEqual(NO_BLEED);
      // the light on the line through the middle of each side: beside the box, half way out, and where the canvas ends
      const midX = Math.floor(p.width / 2), midY = Math.floor(p.height / 2);
      const out: Record<(typeof SIDES)[number], (n: number) => number> = {
        left: (n) => alpha(p, b.left - 1 - n, midY), top: (n) => alpha(p, midX, b.top - 1 - n),
        right: (n) => alpha(p, p.width - b.right + n, midY), bottom: (n) => alpha(p, midX, p.height - b.bottom + n),
      };
      for (const side of SIDES) {
        const half = Math.floor(b[side] / 2);
        expect(out[side](0), `${name}: ${side}, beside the box`).toBeGreaterThanOrEqual(DRAWN);
        expect(out[side](half), `${name}: ${side}, half way out`).toBeGreaterThan(0);
        expect(out[side](half), `${name}: ${side}, falling away`).toBeLessThan(out[side](0));
        expect(out[side](b[side] - 1), `${name}: ${side}, where the canvas ends`).toBe(0);
      }
    }
  });

  it('the plates: the count plate is square and at the buttons\' scale; the wide one is a plate as high as it with two equal round ends of half its height', () => {
    const cut = cuts().cuts;
    const count = cut[COUNT], wide = cut[`${COUNT}.wide`], button = Object.entries(cut).find(([name]) => name.startsWith(ROUND));
    expect(count, COUNT).toBeDefined();
    expect(wide, `${COUNT}.wide`).toBeDefined();
    expect(button).toBeDefined();
    expect(count!.size[0]).toBe(count!.size[1]);
    expect(count!.scale).toBe(button![1].scale);
    expect(count!.kind).toBeUndefined();
    expect(wide!.kind).toBe('plate');
    expect(wide!.size[1]).toBe(count!.size[1]);
    expect(wide!.size[0]).toBeGreaterThan(wide!.size[1]);
    const caps = wide!.caps!;
    expect(caps).toHaveLength(2);
    expect(caps[0]).toBe(caps[1]);
    expect(caps[0]).toBe(Math.floor(wide!.size[1] / 2));
    expect(caps[0] + caps[1]).toBeLessThan(wide!.size[0]);
  });

  it('the icons are one flat ink on one canvas: every px of each bears the dark ink of the kit\'s icons, something of each is drawn whole, the four are of one scale and their canvas is the buttons\' box', () => {
    const cut = cuts().cuts;
    const ink = (JSON.parse(text(STYLES)) as { icon_colors: { dark: string } }).icon_colors.dark;
    expect(ink).toMatch(/^#[0-9a-f]{6}$/);
    const rgb = [1, 3, 5].map((at) => parseInt(ink.slice(at, at + 2), 16));
    const icons = Object.entries(cut).filter(([name]) => name.startsWith(ICON));
    expect(icons.map(([, c]) => c.of).sort()).toEqual(Object.values(sheet().takes).flatMap((t) => Object.keys(t.pieces)).filter((n) => n.startsWith('icon.')).sort());
    expect(icons.length).toBeGreaterThan(1);
    const box = Object.entries(cut).find(([name]) => name.startsWith(ROUND) && cut[name]!.bleed === undefined)![1].size;
    for (const [name, c] of icons) {
      expect(c.ink, name).toBe(ink);
      expect(c.size, name).toEqual(box);
      expect(c.scale, name).toBe(icons[0]![1].scale);
      const p = cutPicture(c);
      let other = 0, whole = 0;
      for (let at = 0; at < p.data.length; at += 4) {
        if (p.data[at] !== rgb[0] || p.data[at + 1] !== rgb[1] || p.data[at + 2] !== rgb[2]) other += 1;
        if (p.data[at + 3] === 255) whole += 1;
      }
      expect(other, `${name}: px of another colour than ${ink}`).toBe(0);
      expect(whole, name).toBeGreaterThan(0);
    }
  });

  it('all nine working cuts keep their size, caps and bleed and are held for a run for Level up', () => {
    const cut = cuts().cuts;
    const takes = sheet().takes;
    const binds = (JSON.parse(text(`${SRC}/binds.json`)) as { rows: Record<string, Bind> }).rows;
    const kit = (JSON.parse(text(`${SRC}/kit.json`)) as { rows: Record<string, KitRow> }).rows;
    const parts = (build(ROOT) as { register: { parts: Record<string, Part> } }).register.parts;
    const laid = LAID_BY_CODE as Record<string, { screens: string[]; by: string }>;
    expect(Object.keys(cut).sort()).toEqual(['button.round.gold', 'button.round.iron', 'button.round.lit', COUNT, COUNT + '.wide', ...MARKS].sort());
    for (const [name, c] of Object.entries(cut)) {
      const b = binds[name];
      expect(b, `${SRC}/binds.json: ${name}`).toBeDefined();
      expect(b!.piece, name).toBe(`tool_round/${c.file}`);
      expect(b!.take, name).toBe(c.take);
      expect(b!.status, name).toBe('not approved');
      expect((b!.why ?? '').length, name).toBeGreaterThan(0);
      const row = kit[name];
      expect(row, `${SRC}/kit.json: ${name}`).toBeDefined();
      expect(row!.sha256, name).toBe(c.sha256);
      expect(row!.size, name).toEqual(c.size);
      expect(row!.take_sha256, name).toBe(takes[c.take.slice(c.take.lastIndexOf('/') + 1)]!.sha256);
      const part = parts[name];
      expect(part, `the built kit: ${name}`).toBeDefined();
      expect(part!.size, name).toEqual(c.size);
      expect(part!.kind, name).toBe(c.kind ?? 'piece');
      expect(part!.status, name).toBe('not approved');
      expect(part!.caps, name).toEqual(c.caps);
      expect(part!.bleed, name).toEqual(c.bleed);
      expect(part!.awaited_by ?? [], name).toContain(WAITS);
      expect(laid[name]?.screens ?? [], `LAID_BY_CODE: ${name}`).toContain(WAITS);
      expect(Object.hasOwn(NOT_DRAWN_YET as Record<string, unknown>, name), `NOT_DRAWN_YET: ${name}`).toBe(false);
      expect(part!.hold, name).toBe(RUN);
    }
  });

  it('the four light tool marks share the dark pictures in the built and shipped registers, one run file apiece', () => {
    const made = build(ROOT) as { register: { parts: Record<string, Part> }; files: Map<string, Uint8Array>; faults: string[] };
    expect(made.faults).toEqual([]);
    const { parts } = made.register;
    const pack = JSON.parse(Buffer.from(made.files.get('pack.json')!).toString('utf8')) as Pack;
    const shipped = (JSON.parse(text('public/assets/ui/kit/register.json')) as { parts: Record<string, Part> }).parts;
    const onDisk = JSON.parse(text('public/assets/ui/pack.json')) as Pack;
    const binds = (JSON.parse(text(SRC + '/binds.json')) as { rows: Record<string, Bind & { copy_of?: string; ink_of?: string }> }).rows;
    const laid = LAID_BY_CODE as Record<string, { screens: string[] }>;
    const ink = parts[INK_OF]!.ink_colour;
    expect(ink, INK_OF).toMatch(/^#[0-9a-f]{6}$/);
    for (const rows of [parts, shipped, binds]) {
      expect(Object.keys(rows).filter((n) => n.startsWith(ICON)).sort()).toEqual([...MARKS, ...LIGHTS].sort());
    }
    for (const name of MARKS) {
      const light = name + '.light';
      const dark = parts[name]!, copy = parts[light]!;
      expect(binds[light], light).toMatchObject({ copy_of: name, ink_of: INK_OF });
      expect(binds[light]!.piece, light).toBeUndefined();
      expect(binds[light]!.take, light).toBeUndefined();
      expect(laid[light]!.screens, light).toEqual([WAITS]);
      expect(Object.hasOwn(NOT_DRAWN_YET, light), light).toBe(false);
      expect(dark.ink, name).not.toBe(true);
      expect(copy, light).toMatchObject({ copy_of: name, ink: true, ink_colour: ink, status: 'not approved',
        file: dark.file, from: dark.from, size: dark.size, frame: dark.frame, awaited_by: [WAITS], hold: RUN });
      expect(Object.entries(parts).filter(([, p]) => p.file === dark.file).map(([n]) => n).sort(), dark.file).toEqual([name, light]);
      expect(shipped[light], light).toEqual(copy);
    }
    const cutNames = Object.keys(cuts().cuts);
    const files = cutNames.map((name) => parts[name]!.file);
    expect(new Set(files).size).toBe(9);
    for (const name of cutNames) {
      const part = parts[name]!;
      expect(shipped[name], name).toEqual(part);
      expect(part.hold, name).toBe(RUN);
      const rows = pack.sheets.filter((s) => s.file === part.file);
      expect(rows.map((s) => s.hold), part.file).toEqual([RUN]);
      expect(onDisk.sheets.filter((s) => s.file === part.file), part.file).toEqual(rows);
    }
    for (const p of [pack, onDisk]) {
      expect(p.sheets.filter((s) => s.file.startsWith('kit/' + ICON)).map((s) => s.file).sort()).toEqual(MARKS.map((n) => parts[n]!.file).sort());
    }
  });

  it('the kit types no bleed: the lit button\'s bind names its maker\'s record, the kit\'s row says the record\'s four sides, and the reading refuses a record of another picture, of another size, with no row of the piece, or with a bleed that is not four sides of whole px inside the picture', () => {
    expect(BLEED_KEY, 'pipeline/art/ui_kit.mjs exports BLEED_KEY').toBeDefined();
    expect(bleedSaid, 'pipeline/art/ui_kit.mjs exports bleedSaid').toBeDefined();
    const record = cuts();
    const lit = Object.entries(record.cuts).filter(([, c]) => c.bleed !== undefined);
    expect(lit.length).toBe(1);
    const [name, c] = lit[0]!;
    const path = CUT.slice(SRC.length + 1);
    const binds = (JSON.parse(text(`${SRC}/binds.json`)) as { rows: Record<string, Record<string, unknown>> }).rows;
    const kit = (JSON.parse(text(`${SRC}/kit.json`)) as { rows: Record<string, Record<string, unknown>> }).rows;
    for (const other of Object.keys(record.cuts)) expect(binds[other]?.[BLEED_KEY!], other).toBe(other === name ? path : undefined);
    expect(binds[name]?.bleed, `${name}: the bind types no bleed`).toBeUndefined();
    expect(kit[name]?.[BLEED_KEY!], name).toBe(path);
    expect(kit[name]?.bleed, name).toEqual(c.bleed);
    const row = { sha256: c.sha256, size: c.size };
    const read = (change: (r: Cuts) => void, of: { sha256: string; size: [number, number] } = row) => {
      const copy = JSON.parse(JSON.stringify(record)) as Cuts;
      change(copy);
      return () => bleedSaid!(name, path, copy, of);
    };
    expect(read(() => {})()).toEqual(c.bleed);
    expect(read(() => {}, { ...row, sha256: row.sha256.split('').reverse().join('') })).toThrow(/is not of this piece/);
    expect(read(() => {}, { ...row, size: [c.size[0] + 1, c.size[1]] })).toThrow(/is not of this piece/);
    expect(read((r) => { delete r.cuts[name]; })).toThrow(/is not of this piece/);
    expect(read((r) => { delete (r.cuts[name]!.bleed as Partial<Sides>).left; })).toThrow(/not four sides of whole px inside its picture/);
    expect(read((r) => { r.cuts[name]!.bleed!.top += 0.5; })).toThrow(/not four sides of whole px inside its picture/);
    expect(read((r) => { r.cuts[name]!.bleed!.left = c.size[0]; })).toThrow(/not four sides of whole px inside its picture/);
  });
});
