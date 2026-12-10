// THE PLAGUE MIRE AND THE DROWNED FEN (game-plan/BALANCE-weapons.md l.937 to l.984, Weapon 18; l.141, its timing:
// "A pool bubbles for 0.30 s (weapon colour, never enemy danger colour), then ticks every 0.50 s for its life";
// game-plan/GAME-PLAN-catalogue.md l.24: "Green-purple pools that stain the ground.", the picture WE5-3; l.195, the
// Drowned Fen, WE-EV10-3; game-plan/SOUND.md l.331 to l.334, W057 to W060: a pool opens, "a low thick glug and three
// heavy bubbles breaking"; the pools seethe; a pool closes, "sucked back into the ground"; the Fen spreads).
// THE LEAD'S ORDER of Dec 9, 2026, 3:57 AM MT: "the look BUILT as your line on your own head ..., a failing test
// first for each rule the look must hold"; the rules he names: BALANCE-weapons.md l.1208 (the Plague Mire IS named
// among the weapons held down inside a danger mark), l.1209 (brightness), l.1211 (the cap of a ground effect names
// "Plague Mire pools"), l.1212 (never the danger colour).
// HIS RULING of Dec 9, 2026, 9:11 AM MT on the join (l.955, w_mire_join_evolved, "touching pools draw one outline
// (rule): joining is a look only; ticks stay per pool"): "no drawn line; the Fens soft-edged pools in the one capped
// ground layer run together as one stain ... TWO CONDITIONS ... (a) where two Fen pools touch or lie over one another
// no rim, no lens and no darker patch is seen inside the stain, and nothing stands over the cap of l.1211 (0.35);
// (b) the base pool keeps its own rim, so that two base pools on one spot (l.953) read as two pools."
// What the painter lays for the rules' one circle of the look `plague_mire` (src/sim/weapons/plague_mire.ts,
// `pool<n>`): from the tick the pool is laid, in the phase `tell` while it bubbles and `live` while it ticks; its
// radius the circle that hits, growing with its age in the evolved form.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { inflateSync } from 'node:zlib';
import { describe, expect, it, vi } from 'vitest';
import mireCut from '../../../assets-src/fx-mire/pieces/index.json';
import mirePart from '../../../assets-src/fx-mire/part.json';
import { ROOT, buildPart, readPart, sharpest } from '../../../pipeline/art/pack.mjs';
import type { WorldItem, WorldPainter, WorldSink } from '../../../src/contracts/world';
import { settingNumber, settingNumbers, weapons } from '../../../src/data/index';
import { ticksOf } from '../../../src/sim/contract/ticks';
import { PACK, WAITS_ON_A_LOOK, installEffects, mirePartRadiusL, weaponLines } from '../../../src/world/effects/index';
import { FEN_FORM, FEN_FRAME, MIRE, MIRE_AREA_CAP_SETTING, MIRE_CUT, MIRE_LOOK, MIRE_PART, MIRE_PART_SETTING, MIRE_SPREAD_SETTING, POOL_FRAME } from '../../../src/world/effects/mire';
import type { FrameBook } from '../../../src/world/effects/steel';
import { DIM_IN_MARK } from '../../../src/world/effects/weapons';
import { dangerPalette } from '../../../src/world/marks/numbers';

// The time limit of this file's tests is a named number of its own (the lead's rule of Dec 4, 2026, 1:22 AM MT: none stands on vitest's own).
const OWN_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: OWN_LIMIT_MS });

type Pic = { frame: string; x: number; y: number; sx: number; sy: number; rot: number; tint: number; alpha: number; ax: number | undefined; ay: number | undefined; add: boolean };
type Part = { shape: string; x: number; y: number; sx: number; sy: number; rot: number; colour: number; alpha: number; p0: number | undefined; p1: number | undefined };
type Laid = { pics: Pic[]; parts: Part[] };
function sink(now: number, over: Partial<WorldSink> = {}): { laid: Laid; sink: WorldSink } {
  const laid: Laid = { pics: [], parts: [] };
  return {
    laid,
    sink: {
      now,
      add: (shape, x, y, sx, sy, rot, colour, alpha, p0, p1) => { laid.parts.push({ shape, x, y, sx, sy, rot, colour, alpha, p0, p1 }); },
      picture: (frame, x, y, sx, sy, rot, tint, alpha, ax, ay, add) => { laid.pics.push({ frame, x, y, sx, sy, rot, tint, alpha, ax, ay, add: add === true }); },
      ...over,
    } as WorldSink,
  };
}
// The frames of the look's part as the pack's own script makes them (pipeline/art/pack.mjs), not as this file thinks they are.
const FRAMES = (() => {
  const all = new Map<string, { wL: number; hL: number; ax: number; ay: number }>();
  const read = readPart(join(ROOT, 'assets-src', MIRE_PART)) as { part: unknown; faults: string[] };
  if (read.faults.length) throw new Error(read.faults.join('; '));
  for (const f of (buildPart(read.part, sharpest().pxPerL) as { frames: { key: string; wL: number; hL: number; ax: number; ay: number }[] }).frames) all.set(f.key, { wL: f.wL, hL: f.hL, ax: f.ax, ay: f.ay });
  return all;
})();
const book: FrameBook = (name) => FRAMES.get(name) ?? null;
const none: FrameBook = () => null;

const WINDUP = ticksOf(settingNumber('w_mire_windup_s'));
const TICK = ticksOf(settingNumber('w_mire_tick_s'));
const R = settingNumbers('w_mire_radius_L')[0]!;
const R_FEN = settingNumber('w_mire_radius_L_evolved');
const SPREAD = settingNumber('w_mire_spread_L_evolved');
const LIFE = ticksOf(settingNumbers('w_mire_life_s')[0]!);
const LIFE_FEN = ticksOf(settingNumber('w_mire_life_s_evolved'));
const AREA_CAP = settingNumber('area_mult_cap');
/** The largest pool the rules can lay: the Fen at the end of its growth under the cap of Area (src/sim/weapons/plague_mire.ts: Area scales the radius and the growth). */
const LARGEST = (R_FEN + SPREAD) * AREA_CAP;
const MOST = settingNumber('weapon_ground_alpha_max');
const BORN = 500;
const OPEN = BORN + WINDUP;
const AT = { x: 7, y: 4 };
const KEPT = 12;
const TURN = Math.PI * 2;
const lifeOf = (form: string): number => (form === FEN_FORM ? LIFE_FEN : LIFE);
/** The pool as the rules list it on the tick `now` (plague_mire.ts, show): a tell while it bubbles, live after; the Fen grown by its age. */
const pool = (now: number, form = 'base', over: Partial<WorldItem> = {}): WorldItem => ({
  kind: 'shape', id: 3, x: AT.x, y: AT.y, x2: 0, y2: 0, angle: 0, arc: 0, facing: 1, size2: 0,
  size: form === FEN_FORM ? R_FEN + (SPREAD * Math.max(now - OPEN, 0)) / LIFE_FEN : R,
  look: MIRE_LOOK, form, t: 0, value: 0, shape: 'circle', stateSince: BORN, until: OPEN + lifeOf(form) - 1, state: now < OPEN ? 'tell' : 'live', ...over,
} as WorldItem);
/** The pool let go by the rules on its last tick, as the scene lists it on. */
const letGo = (form = 'base', over: Partial<WorldItem> = {}): WorldItem => {
  const endAt = OPEN + lifeOf(form) - 1;
  return pool(endAt, form, { endAt, keptUntil: endAt + KEPT, ...over });
};
const line = (b: FrameBook = book) => {
  const l = weaponLines(b).find((x) => x.look === MIRE_LOOK);
  if (!l) throw new Error('no line for the Plague Mire');
  return l;
};
const lay = (it: WorldItem, now: number, over: Partial<WorldSink> = {}, b: FrameBook = book): Laid => { const s = sink(now, over); line(b).painter(it, s.sink); return s.laid; };
const near = (a: number, b: number, eps = 1e-9): boolean => Math.abs(a - b) <= eps;
const PALETTES = ['default', 'red_green', 'blue_yellow'];
const FORMS = ['base', FEN_FORM] as const;
const frameOf = (form: string): string => (form === FEN_FORM ? FEN_FRAME : POOL_FRAME);
const cutOf = (form: string) => (form === FEN_FORM ? mireCut.fen : mireCut.pool);
const paintOf = (form: string) => (form === FEN_FORM ? MIRE_CUT.fen : MIRE_CUT.pool);
/** The radius a pool's picture stands for as it is laid: the part's radius by the share of its frame it is drawn at. */
const radiusOf = (p: Pic): number => mirePartRadiusL() * (Math.abs(p.sx) / FRAMES.get(p.frame)!.wL);
/** Every state of both forms: [what, the item, the tick it is drawn on]. */
const every: [string, WorldItem, number][] = FORMS.flatMap((form): [string, WorldItem, number][] => {
  const end = OPEN + lifeOf(form) - 1;
  return [
    [`${form}: laid, its first tick`, pool(BORN, form), BORN],
    [`${form}: bubbling`, pool(BORN + 9, form), BORN + 9],
    [`${form}: the last tick before it opens`, pool(OPEN - 1, form), OPEN - 1],
    [`${form}: it opens, its first tick`, pool(OPEN, form), OPEN],
    [`${form}: between two ticks`, pool(OPEN + TICK + 17, form), OPEN + TICK + 17],
    [`${form}: the last tick before a tick`, pool(OPEN + 2 * TICK - 1, form), OPEN + 2 * TICK - 1],
    [`${form}: its last tick`, pool(end, form), end],
    [`${form}: let go`, letGo(form), end + 3],
    [`${form}: let go, the last tick it is listed`, letGo(form), end + KEPT],
    [`${form}: the largest the rules can lay`, pool(end, form, { size: form === FEN_FORM ? LARGEST : R * AREA_CAP }), end],
    [`${form}: closed early by a newer pool (l.954)`, pool(OPEN + 40, form, { endAt: OPEN + 40, keptUntil: OPEN + 40 + KEPT }), OPEN + 44],
  ];
});

/** The alpha of every pixel of an 8-bit RGBA PNG that is not interlaced (what cut.py writes); as tests/world/effects/falcons.test.ts reads its pieces. */
function alphaOf(file: string): { w: number; h: number; a: Uint8Array } {
  const b = readFileSync(file);
  let at = 8, w = 0, h = 0;
  const data: Buffer[] = [];
  while (at < b.length) {
    const len = b.readUInt32BE(at), type = b.toString('latin1', at + 4, at + 8);
    if (type === 'IHDR') {
      w = b.readUInt32BE(at + 8); h = b.readUInt32BE(at + 12);
      if (b[at + 16] !== 8 || b[at + 17] !== 6 || b[at + 20] !== 0) throw new Error(`${file}: not an 8-bit RGBA PNG without interlace`);
    } else if (type === 'IDAT') data.push(b.subarray(at + 8, at + 8 + len));
    at += len + 12;
  }
  const raw = inflateSync(Buffer.concat(data));
  const row = w * 4, out = new Uint8Array(w * h), cur = new Uint8Array(row), prev = new Uint8Array(row);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (row + 1)]!, from = y * (row + 1) + 1;
    for (let i = 0; i < row; i++) {
      const left = i >= 4 ? cur[i - 4]! : 0, up = prev[i]!, corner = i >= 4 ? prev[i - 4]! : 0;
      let add = 0;
      if (f === 1) add = left;
      else if (f === 2) add = up;
      else if (f === 3) add = (left + up) >> 1;
      else if (f === 4) { const q = left + up - corner, pa = Math.abs(q - left), pb = Math.abs(q - up), pc = Math.abs(q - corner); add = pa <= pb && pa <= pc ? left : pb <= pc ? up : corner; }
      cur[i] = (raw[from + i]! + add) & 255;
    }
    for (let x = 0; x < w; x++) out[y * w + x] = cur[x * 4 + 3]!;
    prev.set(cur);
  }
  return { w, h, a: out };
}
/** The mean and the least alpha of a piece in rings about its measured middle, each a twentieth of the part's radius wide: [0] the middle, [19] the ring that ends on the part's radius. */
function ringsOf(form: string): { mean: number[]; least: number[]; most: number[] } {
  const cut = cutOf(form), png = alphaOf(join(ROOT, 'assets-src', MIRE_PART, cut.file));
  const sum = new Array<number>(20).fill(0), n = new Array<number>(20).fill(0), least = new Array<number>(20).fill(255), most = new Array<number>(20).fill(0);
  for (let y = 0; y < png.h; y++) for (let x = 0; x < png.w; x++) {
    const k = Math.floor((Math.hypot(x + 0.5 - cut.middlePx[0]!, y + 0.5 - cut.middlePx[1]!) / mireCut.partRadiusPx) * 20);
    if (k >= 20) continue;
    const v = png.a[y * png.w + x]!;
    sum[k]! += v; n[k]! += 1; if (v < least[k]!) least[k] = v; if (v > most[k]!) most[k] = v;
  }
  return { mean: sum.map((s, k) => s / n[k]!), least, most };
}

describe('the Plague Mire in the weapons\' register', () => {
  it('has one line, named by the weapon\'s id of the data, for every form; the plan\'s list of the weapons held down inside a danger mark NAMES it, with nothing in brackets (BALANCE-weapons.md l.1208: "... Censer, Saint\'s Ray, Plague Mire, and all six fusions"): its painter says the word, in both forms', () => {
    expect(weaponLines(none).filter((l) => l.look === MIRE_LOOK).length).toBe(1);
    expect(MIRE_LOOK).toBe('plague_mire');
    expect(Object.keys(weapons)).toContain(MIRE_LOOK);
    expect(DIM_IN_MARK).toContain(MIRE_LOOK);
    expect(line().painter.dimInMark).toBe(true);
    expect(line().forms).toBeUndefined();
  });
  it('TWO TAKES, ONE PART: the pool and the Fen\'s surface are cut by script (assets-src/fx-mire/cut.py) into the two frames of one part, whose radius stands for THE LARGEST POOL THE RULES CAN LAY, read by name (the Fen\'s radius and its growth by the cap of Area), all the paint of both inside it; the colours of the coded parts are the cut\'s own measures', () => {
    expect(mirePart.part).toBe(MIRE_PART);
    expect(mirePart.pack).toBe('common');
    expect(mirePart.size.setting).toBe(MIRE_PART_SETTING);
    expect(mirePart.size.px).toBe(mireCut.partRadiusPx);
    expect([MIRE_PART_SETTING, MIRE_SPREAD_SETTING, MIRE_AREA_CAP_SETTING]).toEqual(['w_mire_radius_L_evolved', 'w_mire_spread_L_evolved', 'area_mult_cap']);
    expect(near(mirePart.size.times * settingNumber(MIRE_PART_SETTING), LARGEST)).toBe(true);
    expect(near(mirePartRadiusL(), LARGEST)).toBe(true);
    expect(mirePart.frames.map((f) => `${MIRE_PART}/${f.name}`)).toEqual([POOL_FRAME, FEN_FRAME]);
    expect(mirePart.frames.map((f) => f.from)).toEqual([mireCut.pool.take, mireCut.fen.take]);
    for (const form of FORMS) {
      expect(cutOf(form).farthestPaintPx, form).toBeLessThanOrEqual(mireCut.partRadiusPx);
      expect(cutOf(form).farthestPaintPx, form).toBeGreaterThan(mireCut.partRadiusPx * 0.97);
      expect(paintOf(form), form).toEqual({ pale: Number(cutOf(form).pale), murk: Number(cutOf(form).murk), deep: Number(cutOf(form).deep) });
    }
    // the frames the pack makes are as wide as twice the part's radius and a little more, and no wider
    for (const name of [POOL_FRAME, FEN_FRAME]) {
      expect(FRAMES.get(name)!.wL, name).toBeGreaterThanOrEqual(2 * LARGEST * 0.97);
      expect(FRAMES.get(name)!.wL, name).toBeLessThan(2 * LARGEST * 1.02);
    }
  });
  it('a shape the rules do not lay for a pool lays nothing, nor a circle of no size', () => {
    for (const form of FORMS) {
      expect(lay(pool(OPEN + 3, form, { shape: 'box' }), OPEN + 3), form).toEqual({ pics: [], parts: [] });
      expect(lay(pool(OPEN + 3, form, { size: 0 }), OPEN + 3), form).toEqual({ pics: [], parts: [] });
    }
  });
});

// THE PLAGUE MIRE HAS LEFT THE LIST OF LOOKS THAT WAIT, base and the Drowned Fen together (the lead's RULE 24 of
// Dec 9, 2026, 1:08 PM MT: "(1) YOU DECIDE INSIDE YOUR OWN PIECE by the kit and the plan: looks inside your
// files"; "(4) ... A question of yours still open with me that lies inside your piece: your own pick stands, build
// on it"; my record of 1:41 PM (5): "Each look leaves the list in one sha with its test and a sheet from the
// pack, as the Falcons did"). Its two frames stand in the shared pack since the sheets builder's f7e6cb2c, and the
// scene lists its circles among the ground looks (the clause HANDED BY THE SCENE, below). The pool stays at the
// plan's cap (l.1211 names the Plague Mire's pools). A WORKING LOOK under the guard of the lead's fx20 (1:51 PM
// MT), never a finished one.
describe('the Plague Mire in the game\'s register', () => {
  const COMMON = (JSON.parse(readFileSync(join(ROOT, 'public/assets/common/pack.json'), 'utf8')) as { sheets: unknown[]; parts: Record<string, unknown>; frames: Record<string, { sheet: number; wL: number; hL: number; ax: number; ay: number }> });
  const packed: FrameBook = (name) => { const f = COMMON.frames[name]; return f ? { wL: f.wL, hL: f.hL, ax: f.ax, ay: f.ay } : null; };

  it('HAS LEFT THE LIST OF THE LOOKS THAT WAIT, base and evolved together (one painter for every form, for the common pack): the game\'s register is handed the look\'s painter, it says the word of a look held down inside a danger mark (l.1208), and it lays in every state of both forms what this file\'s clauses measure, a picture each and never the pool of code', () => {
    expect(WAITS_ON_A_LOOK).not.toContain(MIRE_LOOK);
    const got = new Map<string, { pack: string; painter: WorldPainter }>();
    installEffects({ paint: (pack, kind, look, form, painter) => { got.set(`${kind}|${look}|${form}`, { pack, painter }); }, frameInfo: packed, ANY: '*' });
    const handed = got.get(`shape|${MIRE_LOOK}|*`);
    expect(handed).toBeDefined();
    expect([...got.keys()].filter((k) => k.startsWith(`shape|${MIRE_LOOK}|`))).toEqual([`shape|${MIRE_LOOK}|*`]);
    expect(handed!.pack).toBe(PACK);
    expect((handed!.painter as { dimInMark?: boolean }).dimInMark).toBe(true);
    for (const [what, it, now] of every) {
      const a = sink(now); handed!.painter(it, a.sink);
      expect(a.laid, what).toEqual(lay(it, now, {}, packed));
      expect(a.laid.pics.length, what).toBe(1);
      expect(a.laid.pics[0]!.frame, what).toBe(frameOf(it.form));
    }
  });

  it('EVERY PICTURE IT LAYS STANDS IN THE COMMON PACK OF THIS TREE (public/assets/common/pack.json; no frame read from assets-src), on a sheet the pack names, and the pack is on the game\'s list: the pool and the Fen\'s surface, and no other; each as the pack\'s own script cuts it from its part', () => {
    const listed = (JSON.parse(readFileSync(join(ROOT, 'src/world/sheets/packs.json'), 'utf8')) as { packs: string[] }).packs;
    expect(listed).toContain(PACK);
    expect(COMMON.parts[MIRE_PART]).toBeDefined();
    const seen = new Set<string>();
    for (const [what, it, now] of every) {
      const laid = lay(it, now, {}, packed);
      for (const pic of laid.pics) {
        seen.add(pic.frame);
        expect(COMMON.frames[pic.frame], `${what}: ${pic.frame}`).toBeDefined();
        expect(COMMON.sheets[COMMON.frames[pic.frame]!.sheet], `${what}: ${pic.frame}`).toBeDefined();
      }
    }
    expect([...seen].sort()).toEqual([POOL_FRAME, FEN_FRAME].sort());
    for (const frame of [POOL_FRAME, FEN_FRAME]) {
      const f = COMMON.frames[frame]!, own = FRAMES.get(frame)!;
      expect([f.wL, f.hL, f.ax, f.ay].every((v, i) => near(v, [own.wL, own.hL, own.ax, own.ay][i]!, 1e-6)), frame).toBe(true);
    }
  });
});

describe('the two pieces, MEASURED on the files the cut wrote', () => {
  it('(b) THE BASE POOL KEEPS ITS OWN RIM (the lead, Dec 9, 2026, 9:11 AM MT): whole on the rim all the way round, and inside the rim at the cut\'s share of whole, under 1, so that two pools on one spot (l.953) lie denser than one and each shows its rim', () => {
    const rings = ringsOf('base'), cut = mireCut.pool;
    expect(cut.inside).toBeLessThan(1);
    expect(cut.inside).toBeGreaterThanOrEqual(0.5);
    // REV 1: the inside's dark cells are sunk toward the take's own deep purple by the cut's share (the take's olive was not seen on the grass); the veins keep their colour
    expect(cut.sink).toBeGreaterThan(0);
    expect(cut.sink).toBeLessThanOrEqual(1);
    expect(cut.rimOfRadius).toBeGreaterThan(0.08);
    expect(cut.rimOfRadius).toBeLessThan(0.25);
    // the inside: every ring that ends before the rim begins is at the cut's share, to a level of 255
    const inner = Math.floor((1 - cut.rimOfRadius) * (cut.roundness - (1 - cut.roundness)) * 20) - 1;
    expect(inner).toBeGreaterThan(10);
    for (let k = 0; k < inner; k++) {
      expect(Math.abs(rings.mean[k]! - cut.inside * 255), `${k}`).toBeLessThan(1.5);
      expect(rings.most[k]!, `${k}`).toBeLessThanOrEqual(Math.round(cut.inside * 255) + 1);
    }
    // the rim: whole paint in the rings of the rim, and more of it than inside
    const rim = Math.floor((1 - cut.rimOfRadius / 2) * cut.roundness * 20);
    expect(rings.most[rim]!).toBe(255);
    expect(rings.mean[rim]!).toBeGreaterThan(cut.inside * 255 + 20);
  });
  it('(a) THE FEN HAS NO RIM AND NO LINE (the same ruling: "no drawn line ... soft-edged"): whole in its middle, nothing at the part\'s radius, and ring after ring outward its mean strength never rises', () => {
    const rings = ringsOf(FEN_FORM);
    expect(rings.least[0]).toBe(255);
    expect(rings.least[10]).toBe(255);
    expect(rings.mean[19]!).toBeLessThan(40);
    for (let k = 1; k < 20; k++) expect(rings.mean[k]!, `${k}`).toBeLessThanOrEqual(rings.mean[k - 1]! + 1e-9);
    expect(mireCut.fen.nearestNothingPx).toBeLessThanOrEqual(mireCut.partRadiusPx);
    expect(mireCut.fen.wholeOutToPx).toBeGreaterThan(mireCut.partRadiusPx * 0.6);
  });
});

describe('a pool', () => {
  it('IS ONE PICTURE ON THE RULES\' PLACE, AS LARGE AS THE CIRCLE THAT HITS: the base pool the pool\'s picture, the Fen its surface, untinted, about its measured middle; from the tick it opens to its last tick its radius is the item\'s, so the Fen grows as the rules grow it (l.966) and Area scales both', () => {
    for (const form of FORMS) for (const now of [OPEN, OPEN + 7, OPEN + TICK, OPEN + lifeOf(form) - 1]) {
      for (const scale of [1, AREA_CAP]) {
        const it = pool(now, form);
        const l = lay({ ...it, size: it.size * scale }, now);
        expect(l.pics.length, `${form} ${now}`).toBe(1);
        const p = l.pics[0]!, whole = FRAMES.get(frameOf(form))!;
        expect(p.frame).toBe(frameOf(form));
        expect([p.x, p.y]).toEqual([AT.x, AT.y]);
        expect([p.ax, p.ay]).toEqual([whole.ax, whole.ay]);
        expect(p.tint).toBe(0xffffff);
        expect(p.add).toBe(false);
        expect(near(radiusOf(p), it.size * scale), `${form} ${now} ${scale}`).toBe(true);
        expect(near(p.sy / whole.hL, p.sx / whole.wL), `${form} ${now}`).toBe(true);
      }
    }
    expect(lay(pool(OPEN + LIFE_FEN - 1, FEN_FORM), OPEN + LIFE_FEN - 1).pics[0]!.sx).toBeGreaterThan(lay(pool(OPEN, FEN_FORM), OPEN).pics[0]!.sx);
  });
  it('WELLS UP over the rules\' own tell (l.141: "A pool bubbles for 0.30 s"; SOUND.md l.331, W057: "Bog water welling up through mud"): laid from its first tick, at the pick\'s share of its radius, never smaller than on the tick before, whole on the tick before it opens; its strength does not change with it', () => {
    for (const form of FORMS) {
      let last = 0;
      for (let now = BORN; now < OPEN; now++) {
        const l = lay(pool(now, form), now);
        expect(l.pics.length, `${form} ${now}`).toBe(1);
        const r = radiusOf(l.pics[0]!);
        expect(r, `${form} ${now}`).toBeGreaterThanOrEqual(last);
        expect(near(l.pics[0]!.alpha, MOST), `${form} ${now}`).toBe(true);
        last = r;
      }
      const whole = pool(OPEN - 1, form).size;
      expect(near(radiusOf(lay(pool(BORN, form), BORN).pics[0]!), whole * MIRE.wellFrom), form).toBe(true);
      expect(near(last, whole), form).toBe(true);
    }
    expect(MIRE.wellFrom).toBeGreaterThan(0);
    expect(MIRE.wellFrom).toBeLessThan(1);
  });
  it('TURNS ITS OWN WAY: two pools of one cast do not lie the same way round; the base pool lies still, the Fen\'s swirl turns slowly, once in the pick\'s count of the rules\' tick times, by the tick alone', () => {
    for (const form of FORMS) expect(lay(pool(OPEN + 5, form, { id: 3 }), OPEN + 5).pics[0]!.rot, form).not.toBe(lay(pool(OPEN + 5, form, { id: 4 }), OPEN + 5).pics[0]!.rot);
    expect(lay(pool(OPEN + 5), OPEN + 5).pics[0]!.rot).toBe(lay(pool(OPEN + 90), OPEN + 90).pics[0]!.rot);
    const a = lay(pool(OPEN + 5, FEN_FORM), OPEN + 5).pics[0]!.rot, b = lay(pool(OPEN + 6, FEN_FORM), OPEN + 6).pics[0]!.rot;
    expect(near(Math.abs(b - a), TURN / (TICK * MIRE.turnTickTimes))).toBe(true);
    expect(MIRE.turnTickTimes).toBeGreaterThanOrEqual(12);
  });
  it('where the pack holds no frame A POOL OF CODE is laid in its place: one disc of the cut\'s own murk on the rules\' place, as large as the picture would be, and no picture; the bubbles as with it', () => {
    for (const [what, it, now] of every) {
      const coded = lay(it, now, {}, none), drawn = lay(it, now);
      expect(coded.pics, what).toEqual([]);
      expect(coded.parts.length, what).toBe(drawn.parts.length + 1);
      const d = coded.parts[0]!;
      expect([d.shape, d.x, d.y, d.colour], what).toEqual(['disc', AT.x, AT.y, paintOf(it.form!).murk]);
      expect(near(d.sx, radiusOf(drawn.pics[0]!)) && near(d.sy, d.sx), what).toBe(true);
      expect(near(d.alpha, drawn.pics[0]!.alpha), what).toBe(true);
      expect(coded.parts.slice(1), what).toEqual(drawn.parts);
    }
  });
});

describe('the bubbles (l.141: "A pool bubbles for 0.30 s ... then ticks every 0.50 s for its life"; SOUND.md l.331, W057: "three heavy bubbles breaking"; l.332, W058: "slow thick bubbling")', () => {
  // REV 1 after the first stills of the game (Dec 9, 2026): a pale disc alone was not seen on its pool on either
  // floor, so a bubble is a dark drop of the form's own deep with a pale heart on it. `bubbles` are the drops.
  const DEEP: number[] = [MIRE_CUT.pool.deep, MIRE_CUT.fen.deep], PALE: number[] = [MIRE_CUT.pool.pale, MIRE_CUT.fen.pale];
  const bubbles = (l: Laid): Part[] => l.parts.filter((p) => p.shape === 'disc' && DEEP.includes(p.colour));
  const hearts = (l: Laid): Part[] => l.parts.filter((p) => p.shape === 'disc' && PALE.includes(p.colour));
  it('SWELL AND BREAK ON THE TICK: none on the tick the pool is laid, none on the tick it opens, none on any tick of the rules; over the tell and between two ticks each swells where it stands and never shrinks, and on the last tick before a tick the pick\'s count stands', () => {
    for (const form of FORMS) {
      expect(bubbles(lay(pool(BORN, form), BORN)), form).toEqual([]);
      for (let k = 0; k < 4; k++) expect(bubbles(lay(pool(OPEN + k * TICK, form), OPEN + k * TICK)), `${form} ${k}`).toEqual([]);
      for (const [from, to] of [[BORN, OPEN], [OPEN, OPEN + TICK], [OPEN + 2 * TICK, OPEN + 3 * TICK]] as const) {
        const seen = new Map<string, number>();
        for (let now = from + 1; now < to; now++) {
          const it = pool(now, form);
          for (const b of bubbles(lay(it, now))) {
            // a bubble is known by the way it lies from the pool's middle (the pool wells up and the Fen grows under it)
            const key = Math.atan2(b.y - AT.y, b.x - AT.x).toFixed(6);
            expect(b.sx / it.size, `${form} ${now}`).toBeGreaterThanOrEqual((seen.get(key) ?? 0) - 1e-9);
            expect(b.sy).toBe(b.sx);
            seen.set(key, b.sx / it.size);
          }
        }
        expect(seen.size, `${form} ${from}`).toBe(MIRE.bubbles);
        expect(bubbles(lay(pool(to - 1, form), to - 1)).length, `${form} ${from}`).toBe(MIRE.bubbles);
        for (const r of seen.values()) { expect(r).toBeGreaterThanOrEqual(MIRE.bubbleFrom - 1e-9); expect(r).toBeLessThanOrEqual(MIRE.bubbleTo + 1e-9); }
      }
    }
    expect(MIRE.bubbles).toBeGreaterThanOrEqual(3);
  });
  it('STAND INSIDE THE POOL: every bubble whole inside the circle that hits, and in the base pool inside its rim; in the cut\'s own pale yellow-green of its form; under the plan\'s cap', () => {
    expect(MIRE.bubbleWithin + MIRE.bubbleTo).toBeLessThanOrEqual(1 - mireCut.pool.rimOfRadius - (1 - mireCut.pool.roundness));
    for (const [what, it, now] of every) for (const b of bubbles(lay(it, now))) {
      expect(Math.hypot(b.x - AT.x, b.y - AT.y) + b.sx, what).toBeLessThanOrEqual(it.size * (MIRE.bubbleWithin + MIRE.bubbleTo) + 1e-9);
      expect(b.colour, what).toBe(paintOf(it.form!).deep);
      expect(near(b.alpha, MOST * MIRE.bubbleAlpha), what).toBe(true);
    }
    expect(MIRE.bubbleAlpha).toBeLessThanOrEqual(1);
  });
  it('A BUBBLE IS SEEN ON ITS POOL: a dark drop of the form\'s own deep and, laid right over it on the same middle, a smaller heart of the form\'s pale yellow-green, both at the pool\'s whole strength (a pale disc at three quarters was not seen on the game\'s stills, on the grass nor on the paving)', () => {
    expect(MIRE.bubbleAlpha).toBe(1);
    expect(MIRE.bubbleHeart).toBeGreaterThan(0.3);
    expect(MIRE.bubbleHeart).toBeLessThan(0.9);
    let seen = 0;
    for (const [what, it, now] of every) {
      const l = lay(it, now), drops = bubbles(l), lit = hearts(l);
      expect(lit.length, what).toBe(drops.length);
      drops.forEach((b, n) => {
        const h = lit[n]!;
        expect(l.parts.indexOf(h), what).toBe(l.parts.indexOf(b) + 1);
        expect([h.x, h.y, h.alpha, h.colour], what).toEqual([b.x, b.y, b.alpha, paintOf(it.form!).pale]);
        expect(near(h.sx, b.sx * MIRE.bubbleHeart) && h.sy === h.sx, what).toBe(true);
        seen++;
      });
    }
    expect(seen).toBeGreaterThan(0);
  });
  it('ARE NEW EACH TIME AND A POOL\'S OWN: other places after each tick, other places in the pool beside it; a pool the rules let go lays none', () => {
    const places = (it: WorldItem, now: number): string => bubbles(lay(it, now)).map((b) => `${(b.x - AT.x).toFixed(4)},${(b.y - AT.y).toFixed(4)}`).join(' ');
    for (const form of FORMS) {
      const a = places(pool(OPEN + TICK - 1, form), OPEN + TICK - 1), b = places(pool(OPEN + 2 * TICK - 1, form, { size: pool(OPEN + TICK - 1, form).size }), OPEN + 2 * TICK - 1);
      expect(a, form).not.toBe(b);
      expect(places(pool(OPEN + TICK - 1, form, { id: 4 }), OPEN + TICK - 1), form).not.toBe(a);
      for (let now = OPEN + lifeOf(form); now <= OPEN + lifeOf(form) + KEPT; now++) expect(bubbles(lay(letGo(form), now)), `${form} ${now}`).toEqual([]);
    }
  });
});

describe('let go by the rules (its life over, or closed by a newer pool: l.954; SOUND.md l.333, W059: "Bog water sucked back into the ground")', () => {
  it('THE BASE POOL thins evenly to nothing and draws in toward its middle, to the pick\'s share of its radius, over the time the scene lists it on; nothing is laid after', () => {
    const end = OPEN + LIFE - 1;
    let alpha = MOST, r = R;
    for (let now = end + 1; now <= end + KEPT; now++) {
      const l = lay(letGo(), now);
      expect(l.pics.length, `${now}`).toBe(1);
      expect(l.pics[0]!.alpha, `${now}`).toBeLessThan(alpha);
      expect(l.pics[0]!.alpha, `${now}`).toBeGreaterThan(0);
      expect(radiusOf(l.pics[0]!), `${now}`).toBeLessThan(r);
      expect(radiusOf(l.pics[0]!), `${now}`).toBeGreaterThanOrEqual(R * MIRE.drawsInTo);
      alpha = l.pics[0]!.alpha; r = radiusOf(l.pics[0]!);
    }
    expect(lay(letGo(), end + KEPT + 1)).toEqual({ pics: [], parts: [] });
  });
  it('THE FEN draws in to nothing AT ITS FULL STRENGTH and does not thin: a pool of a stain that thinned over another would stand as a paler lens in it ((a) of the ruling); nothing is laid after', () => {
    const end = OPEN + LIFE_FEN - 1, whole = R_FEN + SPREAD * (LIFE_FEN - 1) / LIFE_FEN;
    let r = whole;
    for (let now = end + 1; now <= end + KEPT; now++) {
      const l = lay(letGo(FEN_FORM), now);
      expect(l.pics.length, `${now}`).toBe(1);
      expect(near(l.pics[0]!.alpha, MOST), `${now}`).toBe(true);
      expect(radiusOf(l.pics[0]!), `${now}`).toBeLessThan(r);
      r = radiusOf(l.pics[0]!);
    }
    expect(r).toBeLessThan(whole * 0.2);
    expect(lay(letGo(FEN_FORM), end + KEPT + 1)).toEqual({ pics: [], parts: [] });
  });
});

describe('the rules of the plan on every state of both forms', () => {
  it('THE CAP OF A GROUND EFFECT (BALANCE-weapons.md l.1211, `weapon_ground_alpha_max`: "ground effects (Censer smoke, Plague Mire pools, snares, Fireball scorch) never draw above this opacity anywhere"): no part and no picture is laid over it, in any state', () => {
    for (const [what, it, now] of every) {
      const l = lay(it, now);
      expect(l.pics.length, what).toBe(1);
      for (const p of [...l.pics, ...l.parts]) { expect(p.alpha, what).toBeLessThanOrEqual(MOST + 1e-9); expect(p.alpha, what).toBeGreaterThan(0); }
    }
  });
  it('(a) THE FEN IS LAID WHOLE OR NOT AT ALL: in every state its surface is laid at exactly the plan\'s most, so that in the scene\'s one capped layer a pool over a pool is as strong as a pool alone (no lens, no darker patch); and it lays no ring, no line and no wedge: a picture and its bubbles', () => {
    for (const [what, it, now] of every) {
      if (it.form !== FEN_FORM) continue;
      const l = lay(it, now);
      expect(near(l.pics[0]!.alpha, MOST), what).toBe(true);
      for (const p of l.parts) expect(p.shape, what).toBe('disc');
    }
  });
  // The bubbles lie OVER the pool's picture, and a pool may lie over a pool (l.953): outside the scene's one
  // capped layer the two together stand over the cap. Asked of the scene builder on Dec 9, 2026, 7:39 AM MT, a
  // copy to the lead: `plague_mire` among the ground looks. HANDED by the scene as
  // 3bf2b9b0d8ae6c51614387bf1b18ec425ff4c0c7 and merged under this head by the lead's word of 12:24 PM MT: the
  // word `fails` is off and the clause is a plain one.
  it('HANDED BY THE SCENE: the look is listed among the scene\'s ground looks, in the one layer that is shown at the plan\'s most (src/scenes/level/kinds.ts, GROUND_SHAPE_LOOKS), so that a bubble over its pool and a pool over a pool never pass the cap', () => {
    const text = readFileSync(join(ROOT, 'src/scenes/level/kinds.ts'), 'utf8');
    const list = /GROUND_SHAPE_LOOKS[^=]*=\s*\[([^\]]*)\]/.exec(text)?.[1] ?? '';
    expect(list).toContain(`'${MIRE_LOOK}'`);
  });
  it('NEVER THE DANGER COLOUR (l.1212; l.141: "weapon colour, never enemy danger colour"): every coded part is laid in a colour the cut MEASURED on the form\'s own take, none a colour of any of the three danger palettes, and none a red (its red channel never its greatest by more than a tenth of whole... the purple\'s blue stands over its red, the yellow-green\'s green over its red); the pictures are laid untinted', () => {
    const danger = PALETTES.flatMap((name) => { const p = dangerPalette(name); return [p.rim, p.core, p.fill, p.bright]; });
    for (const [what, it, now] of every) for (const b of [book, none]) {
      const l = lay(it, now, {}, b), own = paintOf(it.form!);
      for (const p of l.parts) {
        expect(danger, what).not.toContain(p.colour);
        expect([own.pale, own.murk, own.deep], what).toContain(p.colour);
      }
      for (const p of l.pics) expect(p.tint, what).toBe(0xffffff);
    }
    for (const form of FORMS) {
      const own = paintOf(form), ch = (c: number): number[] => [16, 8, 0].map((sh) => (c >> sh) & 255);
      expect(ch(own.pale)[1]!, form).toBeGreaterThan(ch(own.pale)[0]!);
      for (const c of [own.murk, own.deep]) expect(ch(c)[2]!, form).toBeGreaterThan(ch(c)[0]!);
    }
  });
  it('answers WHOLE to the player\'s Effect brightness (l.1209: "every weapon effect\'s opacity is multiplied by the player\'s slider"): at half, every picture and every part at half its strength, and nothing else changed', () => {
    for (const [what, it, now] of every) {
      const whole = lay(it, now, { brightnessPct: 100 }), half = lay(it, now, { brightnessPct: 50 });
      expect(half.pics.length, what).toBe(whole.pics.length);
      expect(half.parts.length, what).toBe(whole.parts.length);
      half.pics.forEach((p, i) => { const w = whole.pics[i]!; expect(near(p.alpha, w.alpha / 2), what).toBe(true); expect({ ...p, alpha: 0 }, what).toEqual({ ...w, alpha: 0 }); });
      half.parts.forEach((p, i) => { const w = whole.parts[i]!; expect(near(p.alpha, w.alpha / 2), what).toBe(true); expect({ ...p, alpha: 0 }, what).toEqual({ ...w, alpha: 0 }); });
      expect(lay(it, now, { brightnessPct: 0 }), what).toEqual({ pics: [], parts: [] });
    }
  });
  it('lays NO ADDED LIGHT and nothing that flashes: under the player\'s Flashing reduced and off it lays what it lays under on (GAME-PLAN-settings.md l.36; the lead, Dec 6, 2026: the light is not laid, the paint stays; this is all paint)', () => {
    for (const [what, it, now] of every) {
      const on = lay(it, now, { flashing: 'on' } as Partial<WorldSink>);
      for (const p of on.pics) expect(p.add, what).toBe(false);
      for (const word of ['reduced', 'off']) expect(lay(it, now, { flashing: word } as Partial<WorldSink>), `${what} ${word}`).toEqual(on);
    }
  });
  it('NEVER LARGER THAN ITS FILE: no picture is drawn wider or higher than the pack holds its frame, in any state, the largest pool the rules can lay among them', () => {
    for (const [what, it, now] of every) for (const p of lay(it, now).pics) {
      const whole = FRAMES.get(p.frame)!;
      expect(Math.abs(p.sx), what).toBeLessThanOrEqual(whole.wL + 1e-9);
      expect(Math.abs(p.sy), what).toBeLessThanOrEqual(whole.hL + 1e-9);
    }
    const end = OPEN + LIFE_FEN - 1;
    expect(near(radiusOf(lay(pool(end, FEN_FORM, { size: LARGEST }), end).pics[0]!), LARGEST)).toBe(true);
  });
  it('reads the item and the tick and nothing else: the same item on the same tick lays the same', () => {
    for (const [what, it, now] of every) expect(lay(it, now), what).toEqual(lay(it, now));
  });
});
