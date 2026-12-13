// THE STORM LAYERS OF A MUTATION'S SECOND STAGE, MANE AND TAIL: TWO WORKING LAYERS ON A CLEAR GROUND, CUT FROM THE
// APPROVED ROUND PICTURE OF THE VERY MOMENT AND LAID BY A SCRIPT, BY NO TAKE, ON ONE WORKING SHEET (the mapper's row
// O1744, "stable / mutation_preview and mutation_preview_stepper: two small purple boxes in the stage"; the lead's
// naming knp6 of Dec 12, 2026, 6:45 PM MT: "where an approved Round picture holds the thing it is cut and laid and
// nothing is painted anew; else a WORKING picture ... on a sheet in the four windows, shown as not approved").
// WRITTEN RED FIRST: on the tree before the script's run every clause but the last fails, since neither the layers
// nor their record stand. The script is `assets-src/rider/storm-layers/layers.py`; its record `layers.json`; the
// sheet's words `layers-sheet.json`; the layers `storm-2-mane.png` and `storm-2-tail.png`.
// WHAT IS HELD: the record says what the layers are (working, not approved, by no take, bound nowhere) and no file of
// their names stands under public/; they are cut from the approved picture the approved list names for the moment
// (its sum and bytes the list's own), and laid over the picture the Stable's layouts name for that moment, the
// tree's file; each layer is the file its record names, its ground clear at its four corners, wholly inside the
// picture it lies over, and both are laid at ONE scale that reduces the approved picture to whole pixels on both
// sides, each from a corner on a whole pixel (no stretch, no turn); the paint and the cover the record says are the files' own
// count and the record's own sum, and the mount's own mane and tail are covered by the least share the script asks;
// the boxes the record holds for every layout are the layouts' own, and every drawn box of the four windows is the
// game's own rule of a picture laid whole, with the box its layout clips it by; the sheet is the file the record names, under the proofs' most bytes,
// and its words say it is not approved and what a fresh eye would fault.
// WHAT IS NOT HELD: that the game lays the layers (the layouts and the Stable's binder are not the painter's: today
// both layouts hold a purple stand-in, and the last clause is marked to fail on that); that the cut is the approved
// picture's own pixels (the approved picture is no file of every seat: the script proves its sum before it reads a
// pixel, and stops where it differs); how the layers read to an eye (the sheet's matter, and Brandon's).
// No number of the game is typed here.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { decodePng } from '../../../pipeline/art/lib/png.mjs';
import { decodeWebp } from '../../../pipeline/art/lib/webp.mjs';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's time limit is a named number of its own. Small files are read
// from the disk and one WebP is read through the pipeline's own reader; no loop of the game is ridden.
const LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: LIMIT_MS });

const ROOT = join(__dirname, '..', '..', '..');
const AT = 'assets-src/rider/storm-layers';
const RECORD = `${AT}/layers.json`;
const WORDS = `${AT}/layers-sheet.json`;
const LAYOUTS = 'src/ui/layouts/stable';
const APPROVED_LIST = 'references/approved/APPROVED.tsv';
const has = (rel: string): boolean => existsSync(join(ROOT, rel));
const read = (rel: string): Buffer => readFileSync(join(ROOT, rel));
const json = <T>(rel: string): T => JSON.parse(read(rel).toString('utf8')) as T;
const sha = (rel: string): string => createHash('sha256').update(read(rel)).digest('hex');

/** The most bytes of a proof sheet (the lead's rule: no proof over 3 MB). */
const MOST_BYTES = 3_000_000;
/** The heads of the names the Stable's layouts give the mount's picture and an owed stage layer (src/ui/binders/stable.ts `ART`; the layouts' own word). */
const ART = 'mount art ';
const OWED = 'PLACEHOLDER storm layer, stage 2, ';
/** The two layers the layouts name, and the head of the layouts of the moment (its two forms). */
const PARTS = ['mane', 'tail'] as const;
const MOMENT = 'mutation_preview';
/** The alpha from which a pixel counts as paint: half of the whole, a unit of the picture and not a number of the game. */
const PAINT = 128;
/** How near two figures stand when they are one (a rounding's room, of the record's own digits). */
const DIGITS = 3;

type Box = [number, number, number, number];
interface Rect { x: number; y: number; width: number; height: number }
interface Fill { cut: Rect; drawn: Rect }
interface Img { width: number; height: number; data: Uint8Array }
/** The game's rule of a single picture laid whole in its box (src/ui/art-fill.ts), loaded once before the clauses. */
let rule: { wholeOf: (box: Rect, file: { width: number; height: number }) => Fill };
beforeAll(async () => {
  // PixiJS reads the browser's name when it is loaded; the test runs in node, which has none (as tests/ui/menu-pictures-fill.test.ts).
  if (typeof navigator === 'undefined') Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '' }, configurable: true });
  rule = (await import('../../../src/ui/art-fill')) as unknown as typeof rule;
});

interface El { name: string; box?: Box; picture?: string; clip?: boolean; children?: El[] }
interface Layout { elements: El[] }
interface Rules { shapes: Record<string, { pt: [number, number]; px_per_pt: number }> }
interface Layer {
  file: string; sha256: string; px: [number, number]; atPx: [number, number]; shareOfTheArt: Box;
  fit: { scale: number; cornerAtPx: [number, number] };
  paintPx: number; furUnderPx: number; furLeftBarePx: number; coveredShare: number;
}
interface Lay { layout: string; artPt: Box; ownedPt: Record<string, Box>; ownedShareOfTheArt: Record<string, Box> }
interface Window { layout: string; windowPx: [number, number]; pxPerPt: number; artRoomPx: Box; artDrawnPx: Box; clipPx: Box | null; layersDrawnPx: Record<string, Box> }
interface Record_ {
  row: string; status: string; takes: number; bound: string; pack: string; leastCover: number;
  from: { key: string; what: string; file: string; sha256: string; bytes: number; px: [number, number] };
  under: { id: string; file: string; sha256: string; px: [number, number] };
  layers: Record<string, Layer>;
  layouts: Record<string, Lay>;
  windows: Record<string, Window>;
  sheet: { file: string; bytes: number; sha256: string };
}
interface Words { title: string; file: string; says: string; faults: string }

const rules = json<Rules>('src/data/ui/rules.json').shapes;
const FAMILIES = Object.keys(rules).sort();
/** Every element of a layout with its box in the window's own points: a child's box is laid from its parent's corner. */
function placed(els: El[], ox = 0, oy = 0): { el: El; at: Box }[] {
  return els.flatMap((el) => {
    const b = el.box ?? [0, 0, 0, 0];
    const at: Box = [ox + b[0], oy + b[1], b[2], b[3]];
    return [{ el, at }, ...placed(el.children ?? [], at[0], at[1])];
  });
}
/** The box of the nearest element above the named one that clips its children, in the window's own points; null where none does. */
function placedClip(els: El[], name: string, ox = 0, oy = 0, clip: Box | null = null): Box | null | undefined {
  for (const el of els) {
    if (el.name === name) return clip;
    const b = el.box ?? [0, 0, 0, 0];
    const at: Box = [ox + b[0], oy + b[1], b[2], b[3]];
    const found = placedClip(el.children ?? [], name, at[0], at[1], el.clip === true ? at : clip);
    if (found !== undefined) return found;
  }
  return undefined;
}
/** The layouts of the moment at the plain text size: `<form>_<family>.json`, a form being the moment's name or the moment's name and more. */
const FILES = readdirSync(join(ROOT, LAYOUTS)).filter((f) => f.startsWith(MOMENT) && f.endsWith('.json')).sort();
function formsOf(family: string): string[] {
  return FILES.filter((f) => f.endsWith(`_${family}.json`)).map((f) => f.slice(0, -`_${family}.json`.length)).filter((form) => !/_t\d+$/.test(form));
}
const record = (): Record_ => json<Record_>(RECORD);
const px = (box: Box, by: number): Box => [box[0] * by, box[1] * by, box[2] * by, box[3] * by];
const rect = (b: Box): Rect => ({ x: b[0], y: b[1], width: b[2], height: b[3] });
const boxOf = (r: Rect): Box => [r.x, r.y, r.width, r.height];
const near = (a: readonly number[], b: readonly number[]): void => { expect(a.length).toBe(b.length); a.forEach((v, i) => expect(v).toBeCloseTo(b[i] ?? NaN, DIGITS)); };
const alphaAt = (img: Img, x: number, y: number): number => img.data[(y * img.width + x) * 4 + 3] ?? NaN;

describe('the storm layers of a mutation\'s second stage, mane and tail: working layers on a clear ground, cut from the approved picture by a script (row O1744)', () => {
  it('the record says what the layers are: of the row, by no take, working and not approved, bound nowhere, and no file of their names stands under public/', () => {
    const r = record();
    expect(r.row).toBe('O1744');
    expect(r.takes).toBe(0);
    expect(r.status).toMatch(/NOT APPROVED/);
    expect(r.status).toMatch(/WORKING/);
    expect(r.bound).toMatch(/^nowhere/);
    expect(r.pack).toMatch(/^none/);
    expect(Object.keys(r.layers).sort()).toEqual([...PARTS].sort());
    for (const part of PARTS) {
      const file = r.layers[part]?.file ?? '';
      expect(file).toMatch(/\.png$/);
      for (const dir of ['public/assets/mutations', 'public/assets/ui/kit', 'public/assets/pictures']) expect(has(`${dir}/${file}`)).toBe(false);
    }
  });

  it('they are cut from the approved picture the approved list names for the moment: its key, its sum, its bytes and its size are the list\'s own row', () => {
    const r = record();
    const rows = read(APPROVED_LIST).toString('utf8').split('\n').map((line) => line.split('\t'));
    const head = rows[0] ?? [];
    const col = (name: string): number => { const i = head.indexOf(name); expect(i).toBeGreaterThanOrEqual(0); return i; };
    const row = rows.find((cells) => cells[col('key')] === r.from.key);
    expect(row).toBeDefined();
    expect(r.from.what).toBe(row?.[col('what')]);
    expect(r.from.file).toBe(row?.[col('source_path')]);
    expect(r.from.sha256).toBe(row?.[col('sha256')]);
    expect(r.from.bytes).toBe(Number(row?.[col('bytes')]));
    expect(r.from.px).toEqual([Number(row?.[col('width')]), Number(row?.[col('height')])]);
  });

  it('they lie over the picture the Stable\'s layouts name for the moment, and that picture is the tree\'s file', () => {
    const r = record();
    expect(has(r.under.file)).toBe(true);
    expect(sha(r.under.file)).toBe(r.under.sha256);
    const under = decodeWebp(read(r.under.file)) as Img;
    expect([under.width, under.height]).toEqual(r.under.px);
    for (const family of FAMILIES) for (const form of formsOf(family)) {
      const els = placed(json<Layout>(`${LAYOUTS}/${form}_${family}.json`).elements);
      const art = els.find(({ el }) => el.name.startsWith(ART) && el.picture !== undefined);
      expect(art?.el.name).toBe(ART + r.under.id);
    }
  });

  it('each layer is the file its record names, its ground clear at its four corners, wholly inside the picture it lies over; both are laid at one scale that reduces the approved picture to whole pixels, from a corner on a whole pixel', () => {
    const r = record();
    for (const part of PARTS) {
      const layer = r.layers[part];
      expect(layer).toBeDefined();
      if (layer === undefined) continue;
      const rel = `${AT}/${layer.file}`;
      expect(has(rel)).toBe(true);
      expect(sha(rel)).toBe(layer.sha256);
      const img = decodePng(read(rel), rel) as Img;
      expect([img.width, img.height]).toEqual(layer.px);
      for (const [x, y] of [[0, 0], [img.width - 1, 0], [0, img.height - 1], [img.width - 1, img.height - 1]] as const) expect(alphaAt(img, x, y)).toBe(0);
      expect(layer.atPx[0]).toBeGreaterThanOrEqual(0);
      expect(layer.atPx[1]).toBeGreaterThanOrEqual(0);
      expect(layer.atPx[0] + layer.px[0]).toBeLessThanOrEqual(r.under.px[0]);
      expect(layer.atPx[1] + layer.px[1]).toBeLessThanOrEqual(r.under.px[1]);
      near(layer.shareOfTheArt, [layer.atPx[0] / r.under.px[0], layer.atPx[1] / r.under.px[1], layer.px[0] / r.under.px[0], layer.px[1] / r.under.px[1]]);
    }
    expect(r.layers.mane?.fit.scale).toBe(r.layers.tail?.fit.scale);
    for (const part of PARTS) {
      const fit = r.layers[part]?.fit;
      expect(fit?.scale).toBeGreaterThan(0);
      for (const side of r.from.px) expect(side * (fit?.scale ?? NaN)).toBeCloseTo(Math.round(side * (fit?.scale ?? NaN)), DIGITS);
      for (const v of fit?.cornerAtPx ?? [NaN]) expect(Number.isInteger(v)).toBe(true);
    }
  });

  it('the paint the record says is the file\'s own count, the cover its own sum, and the mount\'s own mane and tail are covered by the least share the script asks', () => {
    const r = record();
    for (const part of PARTS) {
      const layer = r.layers[part];
      expect(layer).toBeDefined();
      if (layer === undefined) continue;
      const rel = `${AT}/${layer.file}`;
      const img = decodePng(read(rel), rel) as Img;
      let paint = 0;
      for (let i = 3; i < img.data.length; i += 4) if ((img.data[i] ?? 0) >= PAINT) paint += 1;
      expect(paint).toBe(layer.paintPx);
      expect(paint).toBeGreaterThan(0);
      expect(layer.furUnderPx).toBeGreaterThan(0);
      expect(layer.furLeftBarePx).toBeGreaterThanOrEqual(0);
      expect(layer.coveredShare).toBeCloseTo(1 - layer.furLeftBarePx / layer.furUnderPx, DIGITS);
      expect(layer.coveredShare).toBeGreaterThanOrEqual(r.leastCover);
    }
  });

  it('the boxes the record holds for every layout of the moment are the layouts\' own, and each stand-in\'s share of the picture\'s box is their own quotient', () => {
    const r = record();
    const keys: string[] = [];
    for (const family of FAMILIES) for (const form of formsOf(family)) {
      const key = `${form}/${family}`;
      keys.push(key);
      const rel = `${LAYOUTS}/${form}_${family}.json`;
      const els = placed(json<Layout>(rel).elements);
      const art = els.find(({ el }) => el.name === ART + r.under.id);
      expect(art).toBeDefined();
      const lay = r.layouts[key];
      expect(lay?.layout).toBe(rel);
      near(lay?.artPt ?? [], art?.at ?? []);
      for (const part of PARTS) {
        const owed = els.find(({ el }) => el.name === OWED + part);
        expect(owed).toBeDefined();
        near(lay?.ownedPt[part] ?? [], owed?.at ?? []);
        const a = art?.at ?? [NaN, NaN, NaN, NaN];
        const o = owed?.at ?? [NaN, NaN, NaN, NaN];
        near(lay?.ownedShareOfTheArt[part] ?? [], [(o[0] - a[0]) / a[2], (o[1] - a[1]) / a[3], o[2] / a[2], o[3] / a[3]]);
      }
    }
    expect(keys.length).toBeGreaterThan(0);
    expect(Object.keys(r.layouts).sort()).toEqual(keys.sort());
  });

  it('in each of the four windows the picture stands where the game\'s own rule lays it whole, and each layer on its own share of it', () => {
    const r = record();
    expect(Object.keys(r.windows).sort()).toEqual(FAMILIES);
    for (const family of FAMILIES) {
      const w = r.windows[family];
      const shape = rules[family];
      expect(w).toBeDefined();
      if (w === undefined || shape === undefined) continue;
      expect(w.layout).toBe(`${LAYOUTS}/${MOMENT}_${family}.json`);
      expect(w.pxPerPt).toBe(shape.px_per_pt);
      expect(w.windowPx).toEqual(shape.pt.map((v) => v * shape.px_per_pt));
      const art = placed(json<Layout>(w.layout).elements).find(({ el }) => el.name === ART + r.under.id);
      const room = px(art?.at ?? [NaN, NaN, NaN, NaN], w.pxPerPt);
      near(w.artRoomPx, room);
      const drawn = boxOf(rule.wholeOf(rect(room), { width: r.under.px[0], height: r.under.px[1] }).drawn);
      near(w.artDrawnPx, drawn);
      const clip = placedClip(json<Layout>(w.layout).elements, ART + r.under.id);
      expect(clip).not.toBeUndefined();
      if (clip === null || clip === undefined) expect(w.clipPx).toBeNull(); else near(w.clipPx ?? [], px(clip, w.pxPerPt));
      // no picture is drawn larger than its file: the layers stand at the picture's own share of its file, or smaller
      expect(drawn[2]).toBeLessThanOrEqual(r.under.px[0]);
      for (const part of PARTS) {
        const s = r.layers[part]?.shareOfTheArt ?? [NaN, NaN, NaN, NaN];
        near(w.layersDrawnPx[part] ?? [], [drawn[0] + s[0] * drawn[2], drawn[1] + s[1] * drawn[3], s[2] * drawn[2], s[3] * drawn[3]]);
        expect(w.layersDrawnPx[part]?.[2] ?? NaN).toBeLessThanOrEqual((r.layers[part]?.px[0] ?? NaN) + 10 ** -DIGITS);
      }
    }
  });

  it('the sheet of the four windows is the file the record names, under the proofs\' most bytes, and its words say it is not approved and what a fresh eye would fault', () => {
    const r = record();
    const words = json<Words>(WORDS);
    const rel = join(AT, r.sheet.file).replace(/\\/g, '/');
    expect(has(rel)).toBe(true);
    const bytes = read(rel);
    expect(bytes.length).toBe(r.sheet.bytes);
    expect(bytes.length).toBeLessThan(MOST_BYTES);
    expect(sha(rel)).toBe(r.sheet.sha256);
    expect(r.sheet.file).toMatch(/\/Dusk Knight - .+ - \d+x\d+\.jpg$/);
    expect(r.sheet.file).toContain(words.file);
    expect(`${words.title} ${words.says}`).toMatch(/NOT APPROVED/);
    expect(words.file).toMatch(/not approved/);
    expect(words.faults.length).toBeGreaterThan(0);
  });

  it.fails('WANTED, NOT SO TODAY (O1744; the layouts and the binder are not the painter\'s): no layout of the Stable\'s mutation preview holds a stand-in where a storm layer of the second stage is owed', () => {
    const owed = FILES.filter((f) => placed(json<Layout>(`${LAYOUTS}/${f}`).elements).some(({ el }) => el.name.startsWith(OWED)));
    expect(owed).toEqual([]);
  });
});

// THREE SMALL THINGS OF THE SCRIPT AND ITS RECIPE, read by floor reader 2 on dbddb477 (his reading of Dec 12, 2026,
// 8:37 PM MT, and his PASSED of 8:38 PM MT, points 3 and 5): each a clause, held on the texts as they stand.
const SCRIPT = `${AT}/layers.py`;
const RECIPE = 'assets-src/rider/RECIPE.md';
/** The recipe's section of these layers: from its heading to the next heading of that depth. */
function recipeSection(): string {
  const text = read(RECIPE).toString('utf8');
  const from = text.indexOf('\n## THE STORM LAYERS OF A MUTATION\'S SECOND STAGE');
  expect(from).toBeGreaterThan(-1);
  const to = text.indexOf('\n## ', from + 1);
  return text.slice(from, to === -1 ? undefined : to);
}

describe('the storm layers\' script and its recipe, three small things a reader found (row O1744)', () => {
  it('the script writes a layer\'s file only after that layer has passed the stop under the least cover, so a stop leaves no new layer beside an old record', () => {
    const code = read(SCRIPT).toString('utf8');
    const stop = code.indexOf('if covered < LEAST_COVER:');
    const write = code.indexOf('im.save(os.path.join(HERE, FILES[part])');
    expect(stop).toBeGreaterThan(-1);
    expect(write).toBeGreaterThan(-1);
    expect(code.indexOf('im.save(os.path.join(HERE, FILES[part])', write + 1)).toBe(-1);
    expect(stop).toBeLessThan(write);
  });

  it('the script itself says that python writes no bytecode, before it loads the script of another folder, so a run by the recipe leaves no file beside that one', () => {
    const code = read(SCRIPT).toString('utf8');
    const says = code.indexOf('sys.dont_write_bytecode = True');
    const loads = code.indexOf('MAKE = load(');
    expect(loads).toBeGreaterThan(-1);
    expect(says).toBeGreaterThan(-1);
    expect(says).toBeLessThan(loads);
  });

  it('the recipe gives each layer\'s cover in the record\'s own digits, not rounded shorter', () => {
    const section = recipeSection();
    for (const part of PARTS) expect(section, part).toContain(String(record().layers[part]?.coveredShare));
  });
});
