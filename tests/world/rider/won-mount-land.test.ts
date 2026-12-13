// THE THIRD TAKE OF THE REVEAL PAINTING OF MOUNT WON, LAND 1: THE LAND ALONE, AND THE APPROVED MOUNT LAID ON IT IN THE
// ROOM EACH WINDOW KEEPS, HELD IN A RECORD (the lead's knp11 of Dec 12, 2026, 11:41 PM MT: "ONE third take on this
// word: THE LAND ALONE, no rider, no mount, no other figure ... The game lays the approved mount (the kits cut of the
// approved picture, as passed in) in the room: so the figure is the mount he has just ridden, and its box lies whole in
// the room by the record and not by the paint"; "(1) a soft ground shade under the hooves, laid by the page ... (2) ONE
// sheet: the four windows at true size ... beside the second take ... (4) NO FOURTH TAKE before Brandon or I have
// spoken ... (5) A working picture: bound nowhere and cut into no pack before my word on that sheet"; the mapper's row
// O1727).
// WRITTEN RED FIRST: on the tree before the record every clause here fails at its first line, since the record
// `assets-src/rider/won-mount/land.json` does not stand. The script is `land.py` beside it; its words `land-sheet.json`;
// the sheet lies in `assets-src/rider/proof/`.
// WHAT IS HELD: the record says what it is (the third take, a working picture, not approved, no fourth, bound nowhere,
// in no pack); the take is the file the record names, byte for byte, of the second take's size and another file than
// the two before it; its words and every picture passed in are named by their bytes, its model named, the second
// take's; neither the kit's register nor the menus' pack names the take; the mount laid is the kit's own cut of the
// first mount a lord gives, byte for byte, from an approved picture; in each of the four windows the painting's place
// and the mount's room are the layout's boxes in the window's pixels and the bounds of the drawing up the plate's
// record's; the mount's box is the game's own rule (src/ui/art-fill.ts `wholeOf`); the shade lies under the mount by
// the record's own picks; the stand's boxes lie in the take; the piece the record gives a window is the script's rule
// said again here; every piece has its place's shape, lies in the take and sets the shade whole on a box of the stand;
// the sheet is the file the record names, under the proofs' most bytes, and its words say it is not approved, what a
// fresh eye would fault, whether the crisp figure reads as cut out and in which window worst; the script removes no
// file and names no model.
// WHAT IS NOT HELD: that the stand is level and plain (a pick read by eye on the take, drawn on the sheet for an eye to
// check); that the shade is as wide as the legs' paint (the script's, read from the cut's own pixels); how the take
// and the laid mount read (an eye's, on the sheet); that the game lays a painting or a mount at Mount won (it lays
// neither); that the sheet's page is the game's (it is drawn by the script, and says so). That the mount's box lies
// whole in the room in all four windows is held by tests/world/rider/won-mount-pieces.test.ts, the clause the lead
// turned. No number of the game is typed.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it, vi } from 'vitest';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's time limit is a named number of its own. Small files are read
// from the disk and a handful of pictures are hashed; no loop of the game is ridden.
const LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: LIMIT_MS });

const ROOT = join(__dirname, '..', '..', '..');
const AT = 'assets-src/rider/won-mount';
const KIT = 'public/assets/ui/kit';
const PACK = 'public/assets/pictures';
const TAKES = 'assets-src/rider/original/';
const WORDS_AT = 'assets-src/rider/prompts/';
const has = (rel: string): boolean => existsSync(join(ROOT, rel));
const read = (rel: string): Buffer => readFileSync(join(ROOT, rel));
const json = <T>(rel: string): T => JSON.parse(read(rel).toString('utf8')) as T;
const sha = (rel: string): string => createHash('sha256').update(read(rel)).digest('hex');

/** The heads of the elements the layouts name: the mount's room and the painting owed. */
const ART = 'mount art ';
const OWED = 'PLACEHOLDER reveal painting owed';
/** The mark of an approved Round picture's file. */
const APPROVED = 'Dusk Knight - Approved - ';
/** The model the lead forbids. */
const NEVER = 'seedream_5';
/** The most bytes of a proof sheet (the lead's rule: no proof over 3 MB). */
const MOST_BYTES = 3_000_000;
/** A PNG's own head: where its width and its height lie (the file format's, none of the game's). */
const PNG_WIDTH_AT = 16;
const PNG_HEIGHT_AT = 20;
/** How near two measures stand when they are one: the record's digits; a thousandth of a pixel where a box is said to lie in another. */
const DIGITS = 3;
const NEAR_PX = 0.001;
/** The halving of a box to its middle. */
const HALF = 2;

type Box = [number, number, number, number];
interface Rect { x: number; y: number; width: number; height: number }
interface El { name: string; box?: Box; children?: El[] }
interface Layout { elements: El[] }
interface Rules { shapes: Record<string, { pt: [number, number]; px_per_pt: number }> }
interface Piece { by: string; scale: number; cutPx: Box; drawnPx: Box; standPx: Box; shadeOnTheTakePx: Box; mountOnTheTakePx: Box }
interface Window {
  layout: string; windowPx: [number, number]; pxPerPt: number; placePx: Box; roomPx: Box;
  mostDrawnUp: number; coverScale: number; mountPx: Box; shadePx: Box; fits: boolean; piece: Piece | null;
}
interface Land {
  row: string; status: string; bound: string; pack: string;
  take: { file: string; sha256: string; px: [number, number]; model: string; aspect: string; made: string; words: string; wordsSha256: string; passedIn: { file: string; sha256: string }[] };
  mount: { id: string; land: string; row: string; file: string; sha256: string; px: [number, number]; from: string };
  stand: { boxesPx: Box[] };
  shade: { picks: { feet: number; wider: number; flatness: number } };
  fitsAllFour: boolean; windows: Record<string, Window>;
  besideIt: { take: string; file: string; sha256: string };
  sheet: { file: string; bytes: number; sha256: string };
}
interface Words { title: string; file: string; says: string; faults: string; cutOut: { says: string; reads: string; worst: string }; standPx: Box[] }
interface Painted { takes: Record<string, { file: string; sha256: string; px: [number, number]; model: string; aspect: string }> }
interface PlateRecord { windows: Record<string, { mostDrawnUp: number }> }
interface Register { parts: Record<string, { file: string; size: [number, number]; from: string }> }
interface Mounts { tables: { mounts: { order: string[]; rows: Record<string, { lands?: string[] }> } } }

/** The game's rule of a picture laid whole in its box (src/ui/art-fill.ts), loaded once before the clauses. */
let rule: { wholeOf: (box: Rect, file: { width: number; height: number }) => { drawn: Rect } };
beforeAll(async () => {
  // PixiJS reads the browser's name when it is loaded; the test runs in node, which has none (as tests/world/rider/won-mount-stage.test.ts).
  if (typeof navigator === 'undefined') Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '' }, configurable: true });
  rule = (await import('../../../src/ui/art-fill')) as unknown as typeof rule;
});

const flat = (els: El[]): El[] => els.flatMap((el) => [el, ...flat(el.children ?? [])]);
const record = (): Land => json<Land>(`${AT}/land.json`);
const shapes = (): Rules['shapes'] => json<Rules>('src/data/ui/rules.json').shapes;
const scaled = (box: Box, by: number): Box => box.map((v) => v * by) as Box;
const within = (inner: Box, outer: Box, by: number): boolean =>
  inner[0] >= outer[0] - by && inner[1] >= outer[1] - by && inner[0] + inner[2] <= outer[0] + outer[2] + by && inner[1] + inner[3] <= outer[1] + outer[3] + by;
const stem = (rel: string): string => (rel.split('/').pop() ?? '').replace(/\.[a-z]+$/, '');
/** How near two scales stand when they are one: the scripts' own bound, read from the line that names it (plate.py `NEAR`,
 *  which land.py uses in `piece_on` and `land_piece`), so that the rule said again here is bounded as the script's is. */
const nearOfTheScript = (): number => {
  const line = /^NEAR = (\S+)/m.exec(read(`${AT}/plate.py`).toString('utf8'));
  expect(line, 'plate.py names its NEAR').not.toBeNull();
  return Number(line![1]);
};
const onTake = (b: Box, p: { scale: number; cutPx: Box; drawnPx: Box }): Box => [p.cutPx[0] + (b[0] - p.drawnPx[0]) / p.scale, p.cutPx[1] + (b[1] - p.drawnPx[1]) / p.scale, b[2] / p.scale, b[3] / p.scale];

/** The piece that sets the shade's box whole on ONE box of the stand, by the script's own rule (land.py `piece_on`)
 *  said again: of the place's shape and in the painting, the least drawn up that covers the place, never more than
 *  `most`; of such pieces the one that sets the shade's middle nearest the box's middle. Nothing where no such piece is. */
function pieceOn(size: [number, number], place: Box, most: number, shade: Box, stand: Box, near: number): { scale: number; cut: Box } | null {
  const b0 = [shade[0] - place[0], shade[1] - place[1]];
  const b1 = [b0[0] + shade[2], b0[1] + shade[3]];
  const axes = [0, 1];
  const s = Math.max(...axes.map((i) => Math.max(place[HALF + i] / size[i], b1[i] / (stand[i] + stand[HALF + i]), (place[HALF + i] - b0[i]) / (size[i] - stand[i]), (b1[i] - b0[i]) / stand[HALF + i])));
  if (s > most + near) return null;
  const at = axes.map((i) => {
    const lo = Math.max(0, stand[i] - b0[i] / s);
    const hi = Math.min(size[i] - place[HALF + i] / s, stand[i] + stand[HALF + i] - b1[i] / s);
    const want = stand[i] + stand[HALF + i] / HALF - (b0[i] + b1[i]) / HALF / s;
    return Math.min(Math.max(want, lo), Math.max(lo, hi));
  });
  return { scale: s, cut: [at[0], at[1], place[2] / s, place[3] / s] };
}

/** The piece a window is given (land.py `land_piece`): the least drawn up of the stand's boxes' pieces, the first named where two are drawn up alike. */
function landPiece(size: [number, number], place: Box, most: number, shade: Box, stands: Box[], near: number): { scale: number; cut: Box; stand: Box } | null {
  let best: { scale: number; cut: Box; stand: Box } | null = null;
  for (const stand of stands) {
    const p = pieceOn(size, place, most, shade, stand, near);
    if (p !== null && (best === null || p.scale < best.scale - near)) best = { ...p, stand };
  }
  return best;
}

describe('the third take of the reveal painting of Mount won, land 1: the land alone, and the approved mount laid on it in each window\'s room', () => {
  it('the record says what it is: the third take, a working picture, not approved, no fourth, bound nowhere and cut into no pack', () => {
    expect(has(`${AT}/land.json`), 'the record stands').toBe(true);
    const r = record();
    expect(r.row).toBe('O1727');
    expect(r.status).toMatch(/working/i);
    expect(r.status).toMatch(/not approved/i);
    expect(r.status).toMatch(/third/i);
    expect(r.status).toMatch(/no fourth/i);
    expect(r.bound).toMatch(/nowhere/i);
    expect(r.pack).toMatch(/none/i);
  });

  it('the take is the file the record names, byte for byte, kept whole among the takes, of the second take\'s size and another file than the two before it', () => {
    const r = record();
    const before = json<Painted>(`${AT}/pieces.json`).takes;
    expect(r.take.file.startsWith(TAKES)).toBe(true);
    expect(has(r.take.file)).toBe(true);
    expect(sha(r.take.file)).toBe(r.take.sha256);
    const bytes = read(r.take.file);
    expect([bytes.readUInt32BE(PNG_WIDTH_AT), bytes.readUInt32BE(PNG_HEIGHT_AT)]).toEqual(r.take.px);
    expect(r.take.px).toEqual(before.second.px);
    for (const [name, t] of Object.entries(before)) {
      expect(r.take.file, name).not.toBe(t.file);
      expect(r.take.sha256, name).not.toBe(t.sha256);
    }
  });

  it('the take\'s words are the file the record names, byte for byte, its model is named and the second take\'s, and every picture passed in is named with its bytes', () => {
    const r = record();
    const second = json<Painted>(`${AT}/pieces.json`).takes.second;
    expect(r.take.words.startsWith(WORDS_AT)).toBe(true);
    expect(sha(r.take.words)).toBe(r.take.wordsSha256);
    expect(r.take.model.length).toBeGreaterThan(0);
    expect(r.take.model).not.toMatch(/default/i);
    expect(r.take.model).not.toBe(NEVER);
    expect(r.take.model).toBe(second.model);
    expect(r.take.aspect).toBe(second.aspect);
    expect(r.take.made.length).toBeGreaterThan(0);
    expect(r.take.passedIn.length).toBeGreaterThan(0);
    for (const p of r.take.passedIn) expect(sha(p.file), p.file).toBe(p.sha256);
  });

  it('the take is bound nowhere: the kit\'s register and the menus\' pack name neither it nor its folder', () => {
    const r = record();
    const register = read(`${KIT}/register.json`).toString('utf8');
    const pack = read(`${PACK}/pack.json`).toString('utf8');
    const name = stem(r.take.file);
    expect(name.length).toBeGreaterThan(0);
    for (const [where, text] of [['the register', register], ['the pack', pack]] as const) {
      expect(text.includes(name), where).toBe(false);
      expect(text.includes(AT), where).toBe(false);
    }
  });

  it('the mount laid is the kit\'s own cut of the first mount a lord gives, byte for byte, from an approved picture', () => {
    const r = record();
    const table = json<Mounts>('src/data/tables.json').tables.mounts;
    const first = table.order.find((id) => (table.rows[id].lands ?? []).length > 0);
    expect(r.mount.id).toBe(first);
    expect(r.mount.land).toBe(table.rows[first!].lands![0]);
    const part = json<Register>(`${KIT}/register.json`).parts[`picture.${r.mount.id}`];
    expect(r.mount.row).toBe(`picture.${r.mount.id}`);
    expect(r.mount.file).toBe(`public/assets/ui/${part.file}`);
    expect(sha(r.mount.file)).toBe(r.mount.sha256);
    expect(r.mount.px).toEqual(part.size);
    expect(r.mount.from).toBe(part.from);
    expect((part.from.split('/').pop() ?? '').startsWith(APPROVED)).toBe(true);
  });

  it('in each of the four windows the painting\'s place and the mount\'s room are the layout\'s boxes in the window\'s pixels', () => {
    const r = record();
    expect(Object.keys(r.windows).sort()).toEqual(Object.keys(shapes()).sort());
    for (const [fam, w] of Object.entries(r.windows)) {
      const by = shapes()[fam].px_per_pt;
      const els = flat(json<Layout>(w.layout).elements);
      const owed = els.find((el) => el.name.startsWith(OWED));
      const art = els.find((el) => el.name === ART + r.mount.id);
      expect(w.layout.endsWith(`_${fam}.json`), fam).toBe(true);
      expect(w.pxPerPt, fam).toBe(by);
      expect(w.windowPx, fam).toEqual(shapes()[fam].pt.map((v) => v * by));
      expect(w.placePx, fam).toEqual(scaled(owed!.box!, by));
      expect(w.roomPx, fam).toEqual(scaled(art!.box!, by));
    }
  });

  it('no window may draw its piece up more than the Title\'s own painting is drawn up in that family, as the plate\'s record holds it, nor less than covers the place', () => {
    const r = record();
    const plate = json<PlateRecord>(`${AT}/plate.json`).windows;
    for (const [fam, w] of Object.entries(r.windows)) {
      expect(w.mostDrawnUp, fam).toBeCloseTo(plate[fam].mostDrawnUp, DIGITS);
      expect(w.coverScale, fam).toBeCloseTo(Math.max(w.placePx[2] / r.take.px[0], w.placePx[3] / r.take.px[1]), DIGITS);
    }
  });

  it('the mount\'s box in each window is the game\'s own rule of a picture laid whole: the whole cut, never larger than its file, in the middle of its room', () => {
    const r = record();
    for (const [fam, w] of Object.entries(r.windows)) {
      const d = rule.wholeOf({ x: w.roomPx[0], y: w.roomPx[1], width: w.roomPx[2], height: w.roomPx[3] }, { width: r.mount.px[0], height: r.mount.px[1] }).drawn;
      [d.x, d.y, d.width, d.height].forEach((v, i) => expect(w.mountPx[i], `${fam} ${i}`).toBeCloseTo(v, DIGITS));
      expect(w.mountPx[2], fam).toBeLessThanOrEqual(r.mount.px[0] + NEAR_PX);
    }
  });

  it('the shade lies under the mount by the record\'s own picks: as flat as they say, no wider than the mount and their spare, its middle under the mount and its middle row on the mount\'s foot', () => {
    const r = record();
    const { feet, wider, flatness } = r.shade.picks;
    for (const k of [feet, wider, flatness]) {
      expect(k).toBeGreaterThan(0);
      expect(k).toBeLessThan(1);
    }
    for (const [fam, w] of Object.entries(r.windows)) {
      const [sx, sy, sw, sh] = w.shadePx;
      const [mx, my, mw, mh] = w.mountPx;
      expect(sh, fam).toBeCloseTo(sw * flatness, DIGITS);
      expect(sw, fam).toBeGreaterThan(0);
      expect(sw, fam).toBeLessThanOrEqual(mw * (1 + HALF * wider) + NEAR_PX);
      expect(sx + sw / HALF, fam).toBeGreaterThanOrEqual(mx);
      expect(sx + sw / HALF, fam).toBeLessThanOrEqual(mx + mw);
      expect(sy + sh / HALF, fam).toBeGreaterThanOrEqual(my + mh * (1 - feet));
      expect(sy + sh / HALF, fam).toBeLessThanOrEqual(my + mh + NEAR_PX);
    }
  });

  it('the stand is the boxes its words file names, each in the take', () => {
    const r = record();
    expect(r.stand.boxesPx).toEqual(json<Words>(`${AT}/land-sheet.json`).standPx);
    expect(r.stand.boxesPx.length).toBeGreaterThan(0);
    for (const b of r.stand.boxesPx) {
      expect(b.every((v) => Number.isInteger(v) && v >= 0), `${b}`).toBe(true);
      expect(b[2], `${b}`).toBeGreaterThan(0);
      expect(b[3], `${b}`).toBeGreaterThan(0);
      expect(within(b, [0, 0, r.take.px[0], r.take.px[1]], 0), `${b}`).toBe(true);
    }
  });

  it('the piece the record gives a window is the script\'s rule said again here, and where the rule has no piece the record says so', () => {
    const r = record();
    const near = nearOfTheScript();
    expect(near).toBeGreaterThan(0);
    expect(near).toBeLessThan(NEAR_PX);
    for (const [fam, w] of Object.entries(r.windows)) {
      const p = landPiece(r.take.px, w.placePx, w.mostDrawnUp, w.shadePx, r.stand.boxesPx, near);
      expect(w.piece === null, fam).toBe(p === null);
      if (p === null || w.piece === null) {
        expect(w.fits, fam).toBe(false);
        continue;
      }
      expect(w.piece.by, fam).toMatch(/land_piece/);
      expect(w.piece.scale, fam).toBeCloseTo(p.scale, DIGITS);
      p.cut.forEach((v, i) => expect(w.piece!.cutPx[i], `${fam} cut ${i}`).toBeCloseTo(v, DIGITS));
      expect(w.piece.standPx, fam).toEqual(p.stand);
    }
    expect(r.fitsAllFour).toBe(Object.values(r.windows).every((w) => w.fits));
  });

  it('every piece has its place\'s shape, lies in the take, is drawn over the whole place and sets the shade whole on a box of the stand, the mount and the shade where the piece and its scale put them', () => {
    const r = record();
    const pieces = Object.entries(r.windows).filter(([, w]) => w.piece !== null);
    expect(pieces.length).toBeGreaterThan(0);
    for (const [fam, w] of pieces) {
      const p = w.piece!;
      expect(p.drawnPx, fam).toEqual(w.placePx);
      expect(p.cutPx[2] * p.scale, fam).toBeCloseTo(w.placePx[2], DIGITS);
      expect(p.cutPx[3] * p.scale, fam).toBeCloseTo(w.placePx[3], DIGITS);
      expect(within(p.cutPx, [0, 0, r.take.px[0], r.take.px[1]], NEAR_PX), fam).toBe(true);
      onTake(w.shadePx, p).forEach((v, i) => expect(p.shadeOnTheTakePx[i], `${fam} shade ${i}`).toBeCloseTo(v, DIGITS));
      onTake(w.mountPx, p).forEach((v, i) => expect(p.mountOnTheTakePx[i], `${fam} mount ${i}`).toBeCloseTo(v, DIGITS));
      expect(r.stand.boxesPx, fam).toContainEqual(p.standPx);
      expect(within(p.shadeOnTheTakePx, p.standPx, NEAR_PX), fam).toBe(w.fits);
    }
  });

  it('the take it is shown beside is the second, the file the painted takes\' record names, byte for byte', () => {
    const r = record();
    const second = json<Painted>(`${AT}/pieces.json`).takes.second;
    expect(r.besideIt.take).toBe('second');
    expect(r.besideIt.file).toBe(second.file);
    expect(r.besideIt.sha256).toBe(second.sha256);
    expect(sha(r.besideIt.file)).toBe(second.sha256);
  });

  it('the sheet is the file the record names, under the proofs\' most bytes, and its words say it is not approved and what a fresh eye would fault', () => {
    const r = record();
    const words = json<Words>(`${AT}/land-sheet.json`);
    const rel = join(AT, r.sheet.file);
    expect(has(rel)).toBe(true);
    expect(read(rel).length).toBe(r.sheet.bytes);
    expect(sha(rel)).toBe(r.sheet.sha256);
    expect(r.sheet.bytes).toBeLessThan(MOST_BYTES);
    expect(r.sheet.file.startsWith(`../proof/Dusk Knight - ${words.file} - `)).toBe(true);
    expect(r.sheet.file.endsWith('.jpg')).toBe(true);
    expect(words.file).toMatch(/not approved/i);
    expect(words.title).toMatch(/NOT APPROVED/);
    expect(words.faults.length).toBeGreaterThan(0);
  });

  it('the sheet\'s words say whether the crisp figure reads as cut out on the soft painting, and in which of the four windows worst (the lead\'s knp11 (1))', () => {
    expect(has(`${AT}/land.json`), 'the record stands').toBe(true);
    const words = json<Words>(`${AT}/land-sheet.json`);
    expect(words.cutOut.says.length).toBeGreaterThan(0);
    expect(words.cutOut.reads.length).toBeGreaterThan(0);
    expect(Object.keys(shapes())).toContain(words.cutOut.worst);
    expect(Object.keys(record().windows)).toContain(words.cutOut.worst);
  });

  it('the script removes no file and names no model', () => {
    expect(has(`${AT}/land.json`), 'the record stands').toBe(true);
    expect(has(`${AT}/land.py`), 'the script stands').toBe(true);
    const text = read(`${AT}/land.py`).toString('utf8');
    for (const word of ['os.remove', 'os.unlink', 'os.rmdir', 'rmtree', 'shutil.move', 'os.rename', 'os.replace']) expect(text, word).not.toContain(word);
    for (const word of ['nano_banana', 'gpt_image', 'seedream', 'generate_image']) expect(text, word).not.toContain(word);
  });
});
