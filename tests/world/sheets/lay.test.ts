// The lay of a pack's sheets (the lead's ruling of Dec 4, 2026, 2:32 PM MT): no sheet of any pack is over
// 2048 px a side, the largest picture WebGL 2 promises every device, so that no device that keeps that promise
// is turned away at the door; a body's own layers of one key (the picture, its edge, its flash, its rim, the
// travelling head's pair) lie on ONE sheet; and a kind's keys lie together, sheet after sheet, so that the more
// sheets cost the drawing as little as can be. The plan's own ceiling (game-plan/STORES.md l.175, 4096 px)
// stays, and the packer stands under it.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { LAYERS, MAX_SIDE, PAD, PLAN_SIDE, ROOT, setOf } from '../../../pipeline/art/pack.mjs';
import { LAYS, LEAST_WIDTH, SHAKE_SEED, SHAKE_STARTS, SHAKE_WORK, WIDTH_STEP, layBy, shaken, tightest, together } from '../../../pipeline/art/lib/image.mjs';
import { settingNumber } from '../../../src/data/index';
import { PACKS } from '../../../src/world/sheets/load';
import { groupOfPart, overSide, type PackJson } from '../../../src/world/sheets/pack';

/**
 * The time limit of every test of this file, a named number of its own (the lead's rule of
 * Dec 4, 1:22 AM MT: at least 60,000 ms for a test that reads a pack). It is a limit of the
 * machine's time, not an expect of the game.
 */
const FILE_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

/**
 * The largest side of a picture that WebGL 2 promises on every device: the least value of MAX_TEXTURE_SIZE in
 * OpenGL ES 3.0 (the Khronos specification, table 6.30), which WebGL 2 is laid over. A number of the standard,
 * not of the game.
 */
const WEBGL2_PROMISE = 2048;

const packs = PACKS.filter((p) => existsSync(join(ROOT, 'public/assets', p, 'pack.json')))
  .map((p) => JSON.parse(readFileSync(join(ROOT, 'public/assets', p, 'pack.json'), 'utf8')) as PackJson);
const partOf = (key: string): string => key.slice(0, key.indexOf('/'));
/** The sheets a frame of each set lies on: the set's name, then the sheets' numbers. */
function sheetsOfSets(json: PackJson): Map<string, Set<number>> {
  const names = new Set(Object.keys(json.frames));
  const of = new Map<string, Set<number>>();
  for (const [key, f] of Object.entries(json.frames)) {
    const set = setOf(key, names);
    (of.get(set) ?? of.set(set, new Set()).get(set)!).add(f.sheet);
  }
  return of;
}

describe('the lay of the sheets: 2048 px a side, a key\'s layers on one sheet, a kind\'s keys together', () => {
  it('holds the packer to the data\'s named side (addendum 028), under WebGL 2\'s promise and under the plan\'s ceiling, and the packer types neither', () => {
    expect(MAX_SIDE).toBe(settingNumber('shipped_picture_side_max_px'));
    expect(PLAN_SIDE).toBe(settingNumber('sprite_sheet_side_max_px'));
    expect(MAX_SIDE).toBeLessThanOrEqual(WEBGL2_PROMISE);
    expect(MAX_SIDE).toBeLessThanOrEqual(PLAN_SIDE);
    // the packer's own text, its comments taken out: neither side stands in it as a typed number
    const code = readFileSync(join(ROOT, 'pipeline/art/pack.mjs'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, '')).split('\n').map((l) => l.replace(/^\s*\/\/.*$/, ''));
    const typed = code.map((l, i) => ({ l, i })).filter(({ l }) => new RegExp(`(^|[^0-9.])(${MAX_SIDE}|${PLAN_SIDE})([^0-9.]|$)`).test(l.replace(/(['"`]).*?\1/g, '')));
    expect(typed.map(({ i }) => i + 1)).toEqual([]);
  });

  it('holds the game\'s packs, and none of them has a sheet that a device of WebGL 2\'s promise refuses', () => {
    expect(packs.length).toBe(PACKS.length);
    for (const json of packs) expect(overSide(json, WEBGL2_PROMISE), json.pack).toBeNull();
  });

  it('gives no sheet of a pack the size of a sheet of another pack, so that a sheet on the card is told by its size (below the full side)', () => {
    // The played check (tests/doorways/picture-memory-check.mjs, land-held.mjs) tells a land's sheets on the card
    // by the sizes that are theirs and no other picture's. Two sheets of ONE pack may share a size (they are
    // counted together); at the full side two packs cannot be kept apart by a row and are named by the packer.
    const seen = new Map<string, string>();
    for (const json of packs) {
      const mine = new Set<string>();
      for (const s of json.sheets) {
        const size = `${s.width}x${s.height}`;
        if (s.width < MAX_SIDE || s.height < MAX_SIDE) expect(seen.get(size), `${json.pack}/${s.file} ${size}`).toBeUndefined();
        mine.add(size);
      }
      for (const size of mine) seen.set(size, json.pack);
    }
  });

  it('names the layers of a key, and takes a name for a layer only where the key it lies on is a frame', () => {
    expect(LAYERS).toContain('edge-');
    expect(LAYERS).toContain('flash-');
    const names = new Set(['a/move-1', 'a/edge-move-1', 'a/flash-move-1', 'a/flash-edge-move-1', 'a/edge-alone', 'b/move-1']);
    expect(setOf('a/move-1', names)).toBe('a/move-1');
    expect(setOf('a/edge-move-1', names)).toBe('a/move-1');
    expect(setOf('a/flash-edge-move-1', names)).toBe('a/move-1');
    expect(setOf('a/edge-alone', names)).toBe('a/edge-alone');
    expect(setOf('b/move-1', names)).toBe('b/move-1');
  });

  it('lays no frame of any pack with a layer of its key on another sheet', () => {
    for (const json of packs) {
      const of = sheetsOfSets(json);
      const names = new Set(Object.keys(json.frames));
      const split = Object.keys(json.frames).filter((key) => of.get(setOf(key, names))!.size > 1);
      expect(split, `${json.pack}: frames whose key has its layers on two sheets`).toEqual([]);
    }
  });

  it('lays a kind\'s keys together: its sheets are a row, and no sheet begins a kind before the kind before it is ended', () => {
    for (const json of packs) {
      // a frame that is a sheet of its own (a floor's repeating tile) is of no row
      const perSheet = new Map<number, number>();
      for (const f of Object.values(json.frames)) perSheet.set(f.sheet, (perSheet.get(f.sheet) ?? 0) + 1);
      const laid = Object.entries(json.frames).filter(([, f]) => { const s = json.sheets[f.sheet]!; return !(perSheet.get(f.sheet) === 1 && s.width === f.w && s.height === f.h); });
      const of = new Map<string, number[]>();
      for (const [key, f] of laid) (of.get(partOf(key)) ?? of.set(partOf(key), []).get(partOf(key))!).push(f.sheet);
      const rows = [...of].map(([part, sheets]) => ({ part, first: Math.min(...sheets), last: Math.max(...sheets), sheets: new Set(sheets) })).sort((a, b) => {
        // the lay's order (PACK.md, The groups): the parts every level holds first, then the groups, each by name
        const [ga, gb] = [groupOfPart(json, a.part) === null ? 0 : 1, groupOfPart(json, b.part) === null ? 0 : 1];
        return ga !== gb ? ga - gb : a.part < b.part ? -1 : 1;
      });
      for (const r of rows) expect(r.sheets.size, `${json.pack}: ${r.part} lies on sheets ${[...r.sheets].sort().join(', ')}`).toBe(r.last - r.first + 1);
      for (let i = 1; i < rows.length; i++) expect(rows[i]!.first, `${json.pack}: ${rows[i]!.part} begins before ${rows[i - 1]!.part} is ended`).toBeGreaterThanOrEqual(rows[i - 1]!.last);
    }
  });

  it('lays sets whole: when a sheet is full, the next set goes to the next sheet with every frame of it', () => {
    // 30 keys of three layers each, of sizes that fill a sheet of 512 px several times over
    const items = Array.from({ length: 30 }, (_, i) => {
      const key = `k${String(i).padStart(2, '0')}`;
      const kind = i < 12 ? 'a' : 'b';
      return [{ key: `${kind}/${key}`, w: 100 + (i % 7) * 6, h: 90 + (i % 5) * 9, kind, set: `${kind}/${key}` },
        { key: `${kind}/edge-${key}`, w: 104 + (i % 7) * 6, h: 94 + (i % 5) * 9, kind, set: `${kind}/${key}` },
        { key: `${kind}/flash-${key}`, w: 100 + (i % 7) * 6, h: 90 + (i % 5) * 9, kind, set: `${kind}/${key}` }];
    }).flat();
    const size = new Map(items.map((it) => [it.key, it]));
    const sheets = together(items, PAD, 512) as { width: number; height: number; at: Map<string, [number, number]> }[];
    expect(sheets.length).toBeGreaterThan(1);
    expect(sheets.reduce((n, s) => n + s.at.size, 0)).toBe(items.length);
    const sheetOf = new Map<string, number>();
    sheets.forEach((s, i) => { for (const key of s.at.keys()) sheetOf.set(key, i); });
    for (const it of items) expect(sheetOf.get(it.key), it.key).toBe(sheetOf.get(it.set));
    // a kind's sheets are a row, and kind b begins no earlier than a's last sheet
    const lastA = Math.max(...items.filter((it) => it.kind === 'a').map((it) => sheetOf.get(it.key)!));
    const firstB = Math.min(...items.filter((it) => it.kind === 'b').map((it) => sheetOf.get(it.key)!));
    expect(firstB).toBeGreaterThanOrEqual(lastA);
    // every frame inside its sheet with its border, and no two frames' borders over each other
    for (const s of sheets) {
      expect(s.width).toBeLessThanOrEqual(512);
      expect(s.height).toBeLessThanOrEqual(512);
      const boxes = [...s.at].map(([key, [x, y]]) => ({ key, x: x - PAD, y: y - PAD, w: size.get(key)!.w + 2 * PAD, h: size.get(key)!.h + 2 * PAD }));
      for (const b of boxes) expect(b.x >= 0 && b.y >= 0 && b.x + b.w <= s.width && b.y + b.h <= s.height, b.key).toBe(true);
      for (let a = 0; a < boxes.length; a++) for (let b = a + 1; b < boxes.length; b++) {
        const p = boxes[a]!, q = boxes[b]!;
        expect(p.x < q.x + q.w && q.x < p.x + p.w && p.y < q.y + q.h && q.y < p.y + p.h, `${p.key} over ${q.key}`).toBe(false);
      }
    }
    // the same frames in another order of the list land in the same places
    const again = together([...items].reverse(), PAD, 512) as { at: Map<string, [number, number]> }[];
    expect(again.map((s) => [...s.at].sort())).toEqual(sheets.map((s) => [...s.at].sort()));
    // a set that no sheet holds is named
    expect(() => together([{ key: 'a/big', w: 600, h: 10, kind: 'a', set: 'a/big' }], PAD, 512)).toThrow(/over 512 a side/);
  });
});

// THE TIGHTER LAY (the lead's word of Dec 6, 2026, 5:09 AM MT, on the sheets builder's pick of 5:05 AM: "the
// tighter lay of your own sheets, the same pixels"). A sheet's frames were laid ONE way (the tallest first, the
// lowest free rectangle and then the leftmost). Now a sheet is laid by every order and every placing rule of
// LAYS at every width of a power of two, and the fewest pixels are kept. Every frame keeps its size and its
// sheet: no picture is made smaller, only the empty rows go.
type Laid = { width: number; height: number; at: Map<string, [number, number]>; by?: string };
/** A list of frames of many sizes, made from a seed by whole-number steps (no Math.random): the same list every run. */
function made(count: number, seed: number): { key: string; w: number; h: number; kind: string; set: string }[] {
  let n = seed;
  const next = (most: number): number => { n = (n * 1103515245 + 12345) % 2147483648; return n % most; };
  return Array.from({ length: count }, (_, i) => {
    const key = `m/f${String(i).padStart(3, '0')}`;
    return { key, w: 12 + next(140), h: 12 + next(180), kind: 'm', set: key };
  });
}
/**
 * How many frames a made list of the tighter lay's own test holds, and the side they are laid under: enough that
 * the ways and the widths differ, few enough that the test lays them at every width well inside its limit
 * (MEASURED Dec 8, 2026: 120 frames under the packer's own side took 133 s beside the other files). Numbers of
 * this test, not of the game nor of the packer.
 */
const COUNT = 80;
const SIDE = 1024;
const pixels = (s: { width: number; height: number }): number => s.width * s.height;
/** Every width the tighter lay tries: from the side down by the packer's step, to its least width. */
const widthsOf = (max: number): number[] => { const w: number[] = []; for (let x = max; x >= LEAST_WIDTH; x -= WIDTH_STEP) w.push(x); return w; };
/** The widths the lay tried until Dec 8, 2026: the powers of two alone. */
const powersOf = (max: number): number[] => { const w: number[] = []; for (let x = max; x >= LEAST_WIDTH; x /= 2) w.push(x); return w; };
/**
 * The time limit of a test that lays a sheet again at every width of the step: a named number of this file,
 * a limit of the machine's time and not an expect of the game. MEASURED Dec 8, 2026 on the builder's machine:
 * the shared pack's one sheet, 307 frames, is laid at every width and way in 16 s.
 */
const LAY_LIMIT_MS = 240_000;

describe('the tighter lay: a sheet is laid by every way of LAYS and the fewest pixels are kept', () => {
  it('names its ways, the old way first, and keeps the fewest pixels of all of them at every width of the packer\'s step, the powers of two among them', () => {
    expect(LAYS[0]).toBe('height/low');
    expect(new Set(LAYS).size).toBe(LAYS.length);
    expect(LAYS.length).toBeGreaterThan(1);
    expect(Number.isInteger(WIDTH_STEP) && WIDTH_STEP > 0).toBe(true);
    expect(powersOf(SIDE).every((w) => widthsOf(SIDE).includes(w))).toBe(true);
    let tighter = 0, finer = 0;
    for (const seed of [20261202, 20261203, 20261204]) {
      const items = made(COUNT, seed);
      const best = tightest(items, PAD, SIDE) as Laid;
      const old = layBy(items, PAD, SIDE, SIDE, LAYS[0]) as Laid | null;
      for (const width of widthsOf(SIDE)) for (const by of LAYS) {
        const one = layBy(items, PAD, width, SIDE, by) as Laid | null;
        if (one) expect(pixels(best), `seed ${seed}: ${by} at ${width}`).toBeLessThanOrEqual(pixels(one));
      }
      if (old && pixels(best) < pixels(old)) tighter += 1;
      // the step is not idle: a width that is no power of two lays these frames in fewer pixels than every power of two
      const ofPowers = Math.min(...powersOf(SIDE).flatMap((width) => LAYS.map((by) => layBy(items, PAD, width, SIDE, by) as Laid | null)).filter((one): one is Laid => one !== null).map(pixels));
      if (pixels(best) < ofPowers) finer += 1;
      // every frame placed once, inside its sheet with its border, and no two borders over each other
      const size = new Map(items.map((it) => [it.key, it]));
      expect(best.at.size).toBe(items.length);
      const boxes = [...best.at].map(([key, [x, y]]) => ({ key, x: x - PAD, y: y - PAD, w: size.get(key)!.w + 2 * PAD, h: size.get(key)!.h + 2 * PAD }));
      for (const b of boxes) expect(b.x >= 0 && b.y >= 0 && b.x + b.w <= best.width && b.y + b.h <= best.height, b.key).toBe(true);
      for (let a = 0; a < boxes.length; a++) for (let b = a + 1; b < boxes.length; b++) {
        const p = boxes[a]!, q = boxes[b]!;
        expect(p.x < q.x + q.w && q.x < p.x + p.w && p.y < q.y + q.h && q.y < p.y + p.h, `${p.key} over ${q.key}`).toBe(false);
      }
      // the same frames handed in another order land in the same places
      const again = tightest([...items].reverse(), PAD, SIDE) as Laid;
      expect([...again.at].sort()).toEqual([...best.at].sort());
      expect([again.width, again.height]).toEqual([best.width, best.height]);
    }
    // the ways are not all one: on these lists another way beats the old one at least once
    expect(tighter).toBeGreaterThan(0);
    expect(finer).toBeGreaterThan(0);
  }, LAY_LIMIT_MS);

  it('is what `together` lays: each of its sheets is the shaken lay of the frames it holds, never more pixels than the tightest of the ways', () => {
    const items = made(260, 20261202);
    const size = new Map(items.map((it) => [it.key, it]));
    const sheets = together(items, PAD, 512) as Laid[];
    expect(sheets.length).toBeGreaterThan(1);
    for (const s of sheets) {
      const mine = [...s.at.keys()].map((key) => size.get(key)!);
      const best = shaken(mine, PAD, 512) as Laid;
      expect([s.width, s.height]).toEqual([best.width, best.height]);
      expect([...s.at].sort()).toEqual([...best.at].sort());
      expect(pixels(s)).toBeLessThanOrEqual(pixels(tightest(mine, PAD, 512) as Laid));
    }
  }, LAY_LIMIT_MS);

  // THE SHAKEN LAY (Dec 10, 2026; `shaken` of lib/image.mjs): from the best lays of the ways the order is shaken
  // by a seeded row of numbers and the fewest pixels are kept. No frame changes its size; only its place.
  it('shakes the order of the best ways by a seeded row: never more pixels than the tightest way, fewer on these lists, every frame placed whole, and the same lay whatever order the frames come in', () => {
    expect(Number.isInteger(SHAKE_SEED) && Number.isInteger(SHAKE_STARTS) && SHAKE_STARTS > 0 && Number.isInteger(SHAKE_WORK) && SHAKE_WORK > 0).toBe(true);
    let fewer = 0;
    for (const seed of [20261202, 20261203, 20261204]) {
      const items = made(COUNT, seed);
      const tight = tightest(items, PAD, SIDE) as Laid;
      const best = shaken(items, PAD, SIDE) as Laid;
      expect(pixels(best), `seed ${seed}`).toBeLessThanOrEqual(pixels(tight));
      if (pixels(best) < pixels(tight)) { fewer += 1; expect(best.by).toMatch(/\+shaken$/); }
      else expect([...best.at].sort()).toEqual([...tight.at].sort());
      const size = new Map(items.map((it) => [it.key, it]));
      expect(best.at.size).toBe(items.length);
      const boxes = [...best.at].map(([key, [x, y]]) => ({ key, x: x - PAD, y: y - PAD, w: size.get(key)!.w + 2 * PAD, h: size.get(key)!.h + 2 * PAD }));
      for (const b of boxes) expect(b.x >= 0 && b.y >= 0 && b.x + b.w <= best.width && b.y + b.h <= best.height, b.key).toBe(true);
      for (let a = 0; a < boxes.length; a++) for (let b = a + 1; b < boxes.length; b++) {
        const p = boxes[a]!, q = boxes[b]!;
        expect(p.x < q.x + q.w && q.x < p.x + p.w && p.y < q.y + q.h && q.y < p.y + p.h, `${p.key} over ${q.key}`).toBe(false);
      }
      // no clock and no chance in it: the same frames in another order, and once more, land in the same places
      for (const again of [shaken([...items].reverse(), PAD, SIDE) as Laid, shaken(items, PAD, SIDE) as Laid]) {
        expect([again.width, again.height]).toEqual([best.width, best.height]);
        expect([...again.at].sort()).toEqual([...best.at].sort());
      }
    }
    expect(fewer).toBeGreaterThan(0);
  }, LAY_LIMIT_MS);

  it('leaves a sheet of one or two frames as the tightest way lays it', () => {
    for (const count of [1, 2]) {
      const items = made(count, 20261202);
      const tight = tightest(items, PAD, SIDE) as Laid, best = shaken(items, PAD, SIDE) as Laid;
      expect([best.width, best.height, [...best.at].sort()]).toEqual([tight.width, tight.height, [...tight.at].sort()]);
    }
  });

  // ON THE PACKED FILES: no sheet of the game's packs can be laid in fewer pixels by any way of LAYS at any
  // width of the step. A test a sheet, each under its own limit: a sheet is laid again at every width.
  const sizes = new Map<string, string>();
  for (const json of packs) for (const s of json.sheets) sizes.set(`${json.pack}\n${s.width}x${s.height}`, json.pack);
  const ofOther = (pack: string, width: number, height: number): boolean => packs.some((o) => o.pack !== pack && sizes.has(`${o.pack}\n${width}x${height}`));
  const laidSheets = packs.flatMap((json) => {
    const on = json.sheets.map(() => [] as { key: string; w: number; h: number }[]);
    for (const [key, f] of Object.entries(json.frames)) on[f.sheet]!.push({ key, w: f.w, h: f.h });
    // a picture alone is its own sheet: nothing to lay
    return json.sheets.map((s, i) => ({ pack: json.pack, i, s, items: on[i]! })).filter((one) => one.items.length >= 2);
  });
  it('holds the border on the packed files: every frame lies inside its sheet with its border around it, and no two frames\' borders lie over each other', () => {
    const faults: string[] = [];
    for (const one of laidSheets) {
      const boxes = one.items.map((it) => { const f = packs.find((p) => p.pack === one.pack)!.frames[it.key]!; return { key: it.key, x: f.x - PAD, y: f.y - PAD, w: f.w + 2 * PAD, h: f.h + 2 * PAD }; });
      for (const b of boxes) if (b.x < 0 || b.y < 0 || b.x + b.w > one.s.width || b.y + b.h > one.s.height) faults.push(`${one.pack}-${one.i}: ${b.key} with its border leaves the sheet`);
      // by rows: a frame is held against those whose top lies above its bottom
      boxes.sort((p, q) => p.y - q.y);
      for (let a = 0; a < boxes.length; a++) for (let b = a + 1; b < boxes.length && boxes[b]!.y < boxes[a]!.y + boxes[a]!.h; b++) {
        const p = boxes[a]!, q = boxes[b]!;
        if (p.x < q.x + q.w && q.x < p.x + p.w) faults.push(`${one.pack}-${one.i}: the border of ${p.key} lies over that of ${q.key}`);
      }
    }
    expect(faults).toEqual([]);
  });
  it('finds sheets of more than one frame in the game\'s packs to hold the lay on', () => {
    expect(laidSheets.length).toBeGreaterThan(0);
  });
  /**
   * Up to how many frames a sheet of the packed files is laid again by the SHAKEN lay in a test (a sheet of more
   * frames is held by the ways alone, below: its shaking is the packer's minutes, not a test's). MEASURED Dec 10,
   * 2026: the game's sheets hold 31 frames or fewer, or 52 and more. A number of this test.
   */
  const SHAKEN_HELD_FRAMES = 31;
  const shakenSheets = laidSheets.filter((one) => one.items.length >= 3 && one.items.length <= SHAKEN_HELD_FRAMES);
  it('finds sheets of the game\'s packs small enough to lay again by the shaken lay', () => {
    expect(shakenSheets.length).toBeGreaterThan(0);
  });
  it.each(shakenSheets.map((one) => [`${one.pack}-${one.i}`, one] as const))('holds on the packed files: %s lies as the shaken lay lays its frames, each in its place', (_name, one) => {
    const best = shaken(one.items, PAD, MAX_SIDE) as Laid;
    let height = best.height;
    while (ofOther(one.pack, best.width, height) && height < MAX_SIDE) height += 1;
    expect([one.s.width, one.s.height], `${one.pack}-${one.i}: ${best.by} lays it ${best.width}x${height}`).toEqual([best.width, height]);
    const frames = packs.find((p) => p.pack === one.pack)!.frames;
    expect(one.items.map((it) => [it.key, frames[it.key]!.x, frames[it.key]!.y]).sort()).toEqual([...best.at].map(([key, [x, y]]) => [key, x, y]).sort());
  }, LAY_LIMIT_MS);
  it.each(laidSheets.map((one) => [`${one.pack}-${one.i}`, one] as const))('holds on the packed files: %s can be laid in no fewer pixels by any way of LAYS at any width of the step', (_name, one) => {
    const best = tightest(one.items, PAD, MAX_SIDE) as Laid;
    // TOLD BY ITS SIZE (`told` of pack.mjs): a sheet may stand a clear row taller for each size another pack holds
    let height = best.height;
    while (ofOther(one.pack, best.width, height) && height < MAX_SIDE) height += 1;
    expect(one.s.width * one.s.height, `${one.pack}-${one.i}: ${one.s.width}x${one.s.height}, and ${best.by} lays it ${best.width}x${height}`).toBeLessThanOrEqual(best.width * height);
  }, LAY_LIMIT_MS);
});
