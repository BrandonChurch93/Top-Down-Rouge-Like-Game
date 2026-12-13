// THE PLATE OF THE SECOND REVEAL TAKE OF MOUNT WON, LAND 1: A PLATE MADE BY A SCRIPT THAT MARKS WHERE AND HOW LARGE
// THE FIGURE STANDS (the lead's knp10 (1) of Dec 12, 2026, 10:11 PM MT: "ONE second take on this word: the same model,
// the same words, with the plate made by script that marks where and how large the figure stands ... It is bound
// nowhere and cut into no pack"; Q2: "one painting, a piece cut for each window, held in a record, as the Titles
// painting is cut. The record names each windows box by its numbers, and one test holds that the figures box lies
// whole inside the room in all four windows"; the mapper's row O1727).
// WRITTEN RED FIRST: on the tree before the plate every clause here fails, since neither the record, the plate, the
// script nor the words of the second take stand. The script is `assets-src/rider/won-mount/plate.py`; its record
// `plate.json`; the plate `plate.png`; the words `assets-src/rider/prompts/t17_won_mount_reveal.txt`.
// WHAT IS HELD: the record says what it is (a plate, no picture of the game, bound nowhere, in no pack); the plate is
// the file the record names, byte for byte, a PNG of the first take's size; the figure laid on it is the kit's cut of
// the approved picture, in its own shape, whole on the plate; in each of the four windows the painting's place and
// the mount's room are the layout's boxes in the window's pixels; no window draws its piece up more than the Title's
// own painting is drawn up in that family; each window's piece has its place's shape, lies in the painting and
// covers its place; THE FIGURE'S BOX LIES WHOLE INSIDE THE ROOM IN ALL FOUR WINDOWS; the plate's figure is the
// largest that every window holds, less the spare the record names; the script removes no file and names no model;
// the words of the second take stand and name the plate as their fourth picture.
// WHAT IS NOT HELD: that a take obeys the plate (the take is the model's; its own record and test hold its box when
// it is made); how the plate reads; that the game lays a painting (it lays none). No number of the game is typed.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it, vi } from 'vitest';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's time limit is a named number of its own. Small files are read
// from the disk and two pictures are hashed; no loop of the game is ridden.
const LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: LIMIT_MS });

const ROOT = join(__dirname, '..', '..', '..');
const AT = 'assets-src/rider/won-mount';
const KIT = 'public/assets/ui/kit';
const has = (rel: string): boolean => existsSync(join(ROOT, rel));
const read = (rel: string): Buffer => readFileSync(join(ROOT, rel));
const json = <T>(rel: string): T => JSON.parse(read(rel).toString('utf8')) as T;
const sha = (rel: string): string => createHash('sha256').update(read(rel)).digest('hex');

/** The heads of the elements the layouts name: the mount's room, the painting owed, the Title's painting. */
const ART = 'mount art ';
const OWED = 'PLACEHOLDER reveal painting owed';
const TITLE = 'PLACEHOLDER ART OWED: Title painting';
/** A PNG's own head: where its width and its height lie (the file format's, none of the game's). */
const PNG_WIDTH_AT = 16;
const PNG_HEIGHT_AT = 20;
/** How near two measures stand when they are one: the record's digits; a pixel of the plate; a thousandth of a pixel
 *  of a window where a box is said to lie in another. */
const DIGITS = 3;
const ONE_PX = 1;
const NEAR_PX = 0.001;
/** The halving of a box to its middle. */
const HALF = 2;

type Box = [number, number, number, number];
interface Rect { x: number; y: number; width: number; height: number }
interface Fill { cut: Rect; drawn: Rect }
let rule: { fillOf: (box: Rect, file: { width: number; height: number }) => Fill };
beforeAll(async () => {
  // PixiJS reads the browser's name when it is loaded; the test runs in node, which has none (as tests/ui/menu-pictures-fill.test.ts).
  if (typeof navigator === 'undefined') Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '' }, configurable: true });
  rule = (await import('../../../src/ui/art-fill')) as unknown as typeof rule;
});
interface El { name: string; box?: Box; children?: El[] }
interface Layout { elements: El[] }
interface Rules { shapes: Record<string, { pt: [number, number]; px_per_pt: number }> }
interface Register { parts: Record<string, { file: string; size: [number, number] }> }
interface Window {
  layout: string; windowPx: [number, number]; pxPerPt: number; placePx: Box; roomPx: Box;
  title: { layout: string; part: string; placePx: Box; filePx: [number, number]; drawnUp: number };
  mostDrawnUp: number; coverScale: number; scale: number; cutPx: Box; drawnPx: Box; figurePx: Box; shareOfTheRoomsFit: number;
}
interface Record_ {
  what: string; row: string; status: string; bound: string; pack: string;
  mount: { id: string; land: string };
  painting: { px: [number, number]; sizeOf: string };
  cut: { file: string; sha256: string; px: [number, number] };
  picks: { spare: number };
  largest: { boxPx: Box };
  figure: { boxPx: Box; shares: Record<string, number> };
  windows: Record<string, Window>;
  plate: { file: string; px: [number, number]; bytes: number; sha256: string };
  words: { file: string };
}

const flat = (els: El[]): El[] => els.flatMap((el) => [el, ...flat(el.children ?? [])]);
const record = (): Record_ => json<Record_>(`${AT}/plate.json`);
const shapes = (): Rules['shapes'] => json<Rules>('src/data/ui/rules.json').shapes;
const scaled = (box: Box, by: number): Box => box.map((v) => v * by) as Box;
const rect = (b: Box): Rect => ({ x: b[0], y: b[1], width: b[2], height: b[3] });
const within = (inner: Box, outer: Box, by: number): boolean =>
  inner[0] >= outer[0] - by && inner[1] >= outer[1] - by && inner[0] + inner[2] <= outer[0] + outer[2] + by && inner[1] + inner[3] <= outer[1] + outer[3] + by;

/** The piece of the painting a window is given, by the script's own rule said again: the figure as large as its room
 *  holds and no more drawn up than `most`, the piece of the place's shape, in the painting, the figure whole in the
 *  room and its middle as near the room's middle as the painting allows. Nothing where no such piece is. */
function pieceOf(fig: Box, size: [number, number], place: Box, room: Box, most: number): { scale: number; cut: Box; figure: Box } | null {
  const [fx, fy, fw, fh] = fig;
  const [pw, ph] = [place[2], place[3]];
  const [rx, ry, rw, rh] = [room[0] - place[0], room[1] - place[1], room[2], room[3]];
  const s = Math.min(most, rw / fw, rh / fh);
  if (s < Math.max(pw / size[0], ph / size[1]) - NEAR_PX) return null;
  const lo = [Math.max(0, fx + fw - (rx + rw) / s), Math.max(0, fy + fh - (ry + rh) / s)];
  const hi = [Math.min(size[0] - pw / s, fx - rx / s), Math.min(size[1] - ph / s, fy - ry / s)];
  if (lo[0] > hi[0] + NEAR_PX || lo[1] > hi[1] + NEAR_PX) return null;
  const want = [fx + fw / HALF - (rx + rw / HALF) / s, fy + fh / HALF - (ry + rh / HALF) / s];
  const at = want.map((w, i) => Math.min(Math.max(w, lo[i]), Math.max(lo[i], hi[i])));
  return { scale: s, cut: [at[0], at[1], pw / s, ph / s], figure: [place[0] + (fx - at[0]) * s, place[1] + (fy - at[1]) * s, fw * s, fh * s] };
}

describe('the plate of the second reveal take of Mount won, land 1: made by a script, where and how large the figure stands', () => {
  it('the record says what it is: a plate of a script, no picture of the game, bound nowhere, in no pack', () => {
    expect(has(`${AT}/plate.json`), 'the record stands').toBe(true);
    const r = record();
    expect(r.row).toBe('O1727');
    expect(r.status).toContain('NO PICTURE OF THE GAME');
    expect(r.bound.startsWith('nowhere')).toBe(true);
    expect(r.pack.startsWith('none')).toBe(true);
  });

  it('the plate is the file the record names, byte for byte, a PNG of the size of the first take', () => {
    const r = record();
    const rel = `${AT}/${r.plate.file}`;
    expect(has(rel), 'the plate stands').toBe(true);
    const bytes = read(rel);
    expect(bytes.length).toBe(r.plate.bytes);
    expect(sha(rel)).toBe(r.plate.sha256);
    expect([bytes.readUInt32BE(PNG_WIDTH_AT), bytes.readUInt32BE(PNG_HEIGHT_AT)]).toEqual(r.plate.px);
    const take = read(r.painting.sizeOf);
    expect([take.readUInt32BE(PNG_WIDTH_AT), take.readUInt32BE(PNG_HEIGHT_AT)]).toEqual(r.plate.px);
    expect(r.painting.px).toEqual(r.plate.px);
  });

  it('the figure laid on the plate is the kit\'s cut of the approved picture of the first mount, in its own shape, whole on the plate', () => {
    const r = record();
    const part = json<Register>(`${KIT}/register.json`).parts[`picture.${r.mount.id}`];
    expect(r.cut.file).toBe(`public/assets/ui/${part.file}`);
    expect(sha(r.cut.file)).toBe(r.cut.sha256);
    expect(r.cut.px).toEqual(part.size);
    const [fx, fy, fw, fh] = r.figure.boxPx;
    expect(Math.abs(fh - (fw * part.size[1]) / part.size[0])).toBeLessThanOrEqual(ONE_PX);
    expect(within([fx, fy, fw, fh], [0, 0, r.painting.px[0], r.painting.px[1]], 0)).toBe(true);
  });

  it('in each of the four windows the painting\'s place and the mount\'s room are the layout\'s boxes in the window\'s pixels', () => {
    const r = record();
    const families = Object.keys(shapes()).sort();
    expect(Object.keys(r.windows).sort()).toEqual(families);
    for (const fam of families) {
      const w = r.windows[fam];
      const by = shapes()[fam].px_per_pt;
      const els = flat(json<Layout>(w.layout).elements);
      const owed = els.find((el) => el.name.startsWith(OWED));
      const art = els.find((el) => el.name === ART + r.mount.id);
      expect(w.layout.endsWith(`_${fam}.json`), fam).toBe(true);
      expect(w.windowPx, fam).toEqual(shapes()[fam].pt.map((v) => v * by));
      expect(w.placePx, fam).toEqual(scaled(owed!.box!, by));
      expect(w.roomPx, fam).toEqual(scaled(art!.box!, by));
    }
  });

  it('no window draws its piece up more than the Title\'s own painting is drawn up in that family', () => {
    const r = record();
    const parts = json<Register>(`${KIT}/register.json`).parts;
    for (const [fam, w] of Object.entries(r.windows)) {
      const by = shapes()[fam].px_per_pt;
      const el = flat(json<Layout>(w.title.layout).elements).find((e) => e.name.startsWith(TITLE));
      expect(w.title.layout.endsWith(`_${fam}.json`), fam).toBe(true);
      expect(w.title.part, fam).toBe(`art.title.${fam}`);
      expect(w.title.placePx, fam).toEqual(scaled(el!.box!, by));
      expect(w.title.filePx, fam).toEqual(parts[w.title.part].size);
      const laid = rule.fillOf(rect(w.title.placePx), { width: w.title.filePx[0], height: w.title.filePx[1] });
      expect(w.title.drawnUp, fam).toBeCloseTo(laid.drawn.width / laid.cut.width, DIGITS);
      expect(w.mostDrawnUp, fam).toBeCloseTo(Math.max(1, w.title.drawnUp), DIGITS);
      expect(w.scale, fam).toBeLessThanOrEqual(w.mostDrawnUp + NEAR_PX);
    }
  });

  it('each window\'s piece has its place\'s shape, lies in the painting and covers its place', () => {
    const r = record();
    for (const [fam, w] of Object.entries(r.windows)) {
      expect(w.drawnPx, fam).toEqual(w.placePx);
      expect(w.cutPx[2] * w.scale, fam).toBeCloseTo(w.placePx[2], DIGITS);
      expect(w.cutPx[3] * w.scale, fam).toBeCloseTo(w.placePx[3], DIGITS);
      expect(within(w.cutPx, [0, 0, r.painting.px[0], r.painting.px[1]], NEAR_PX), fam).toBe(true);
      expect(w.scale, fam).toBeGreaterThanOrEqual(w.coverScale - NEAR_PX);
      expect(w.coverScale, fam).toBeCloseTo(Math.max(w.placePx[2] / r.painting.px[0], w.placePx[3] / r.painting.px[1]), DIGITS);
    }
  });

  it('THE FIGURE\'S BOX LIES WHOLE INSIDE THE ROOM IN ALL FOUR WINDOWS, drawn where the piece and its scale put it', () => {
    const r = record();
    expect(Object.keys(r.windows)).toHaveLength(Object.keys(shapes()).length);
    for (const [fam, w] of Object.entries(r.windows)) {
      const [fx, fy, fw, fh] = r.figure.boxPx;
      const drawn: Box = [w.drawnPx[0] + (fx - w.cutPx[0]) * w.scale, w.drawnPx[1] + (fy - w.cutPx[1]) * w.scale, fw * w.scale, fh * w.scale];
      drawn.forEach((v, i) => expect(w.figurePx[i], `${fam} ${i}`).toBeCloseTo(v, DIGITS));
      expect(within(w.figurePx, w.roomPx, NEAR_PX), fam).toBe(true);
      expect(w.shareOfTheRoomsFit, fam).toBeCloseTo(w.scale / Math.min(w.roomPx[2] / fw, w.roomPx[3] / fh), DIGITS);
      expect(w.shareOfTheRoomsFit, fam).toBeLessThanOrEqual(1 + NEAR_PX);
    }
  });

  it('the record\'s pieces are the script\'s rule said again here: as large as the room holds, the middle as near the room\'s as the painting allows', () => {
    const r = record();
    for (const [fam, w] of Object.entries(r.windows)) {
      const p = pieceOf(r.figure.boxPx, r.painting.px, w.placePx, w.roomPx, w.mostDrawnUp);
      expect(p, fam).not.toBeNull();
      expect(w.scale, fam).toBeCloseTo(p!.scale, DIGITS);
      p!.cut.forEach((v, i) => expect(w.cutPx[i], `${fam} cut ${i}`).toBeCloseTo(v, DIGITS));
      p!.figure.forEach((v, i) => expect(w.figurePx[i], `${fam} figure ${i}`).toBeCloseTo(v, DIGITS));
    }
  });

  it('the plate\'s figure is the largest that every window holds less the spare: the largest fits, one pixel wider fits nowhere on the plate', () => {
    const r = record();
    const size = r.painting.px;
    const shape = r.cut.px[0] / r.cut.px[1];
    const fitsSomewhere = (fw: number): boolean => {
      const fh = fw / shape;
      let [xl, xh, yl, yh] = [0, size[0], 0, size[1]];
      for (const w of Object.values(r.windows)) {
        const [pw, ph] = [w.placePx[2], w.placePx[3]];
        const [rx, ry, rw, rh] = [w.roomPx[0] - w.placePx[0], w.roomPx[1] - w.placePx[1], w.roomPx[2], w.roomPx[3]];
        const s = Math.min(w.mostDrawnUp, rw / fw, rh / fh);
        if (s < w.coverScale) return false;
        xl = Math.max(xl, rx / s); xh = Math.min(xh, size[0] - (pw - rx - rw) / s - fw);
        yl = Math.max(yl, ry / s); yh = Math.min(yh, size[1] - (ph - ry - rh) / s - fh);
      }
      return xl <= xh && yl <= yh;
    };
    const most = r.largest.boxPx[2];
    expect(fitsSomewhere(most), 'the largest fits').toBe(true);
    expect(fitsSomewhere(most + ONE_PX), 'one pixel wider fits nowhere').toBe(false);
    expect(r.picks.spare).toBeGreaterThan(0);
    expect(r.picks.spare).toBeLessThan(1);
    expect(r.figure.boxPx[2]).toBe(Math.floor(most * (1 - r.picks.spare)));
    for (const w of Object.values(r.windows)) expect(pieceOf(r.largest.boxPx, size, w.placePx, w.roomPx, w.mostDrawnUp)).not.toBeNull();
  });

  it('the script removes no file and names no model', () => {
    expect(has(`${AT}/plate.py`), 'the script stands').toBe(true);
    const text = read(`${AT}/plate.py`).toString('utf8');
    for (const word of ['os.remove', 'os.unlink', 'os.rmdir', 'rmtree', 'shutil.move', 'os.rename', 'os.replace']) expect(text, word).not.toContain(word);
    for (const word of ['nano_banana', 'gpt_image', 'seedream', 'generate_image']) expect(text, word).not.toContain(word);
  });

  it('the words of the second take stand, are the words the record names, and name the plate as their fourth picture', () => {
    const r = record();
    expect(r.words.file.startsWith('assets-src/rider/prompts/')).toBe(true);
    expect(has(r.words.file), 'the words stand').toBe(true);
    const text = read(r.words.file).toString('utf8');
    expect(text).toContain('Image 4 is a PLATE');
    expect(text).toContain('Image 1');
    expect(text).toContain('Image 2');
    expect(text).toContain('Image 3');
  });
});
