// THE RAISED SOLIDS OF LAND 1 (src/world/floors/raised.ts; look.ts, RAISED, PIKE_ROW, FALLEN_BLOCK). The lead's
// rulings of Dec 5, 2026, 9:02 AM MT:
//  - THE PIKE ROW (Castellan Vane's Pike Wall; the pikes' pictures are the knights' painter's part, the laying by
//    code is the floors'): "clumps side by side on the row's spine one row deep, the gap bare; the band as a flat
//    layer under every body from rise-1's first tick to the sinking's last, fading in over rise-1's three ticks
//    and out over the sinking's last three; the sinking played before the end or after an early end"; "the clumps
//    whose foot lies inside the rider's footprint are not laid while that segment is non-solid to him, and rise
//    by the rise's keys once he has left it".
//  - THE FALLEN BLOCK (the Battlement Gargoyle's; game-plan/boss-cards/LA1-borderland-keep.md l.121 to l.125):
//    "the five pictures in land 1's pack, whole on landing, cracked from the step a lane ends at it, then chunks,
//    stones and grit as its life runs out, the contact shadow as every solid of your painter".
// THE ITEM'S WORDS, agreed with the scene's builder (its mail of Dec 5, 2026, stamped 9:14 AM MT): a live barrier
// is (solid, barrier), `x2`, `y2` its half spine (0, 0: round), `since`, `until`; listed ONCE MORE with the form
// `foot` under every body (R116's habit); `state: 'passing'` and `hole` while the rider stands in it, then
// `stateSince` and the hole kept; a gone one with `brokenAt`, `t` and `state` 'shattered' or 'spent'. The scene of
// this tree lists none of it yet (its T48): the items here are the test's own, made by those words.
// The pikes' frames here are the test's own, at the sizes the knights' painter's part.json and keys/index.json
// name (STATED from reading 57b5e080). His part stands on the tree (assets-src/body-la1-castellan-vane-pikes/):
// the case "takes its step from the knights' painter's part" reads it there, and is a fault where it does not
// stand (row O3988 of work/OWED.md; until then it passed there unasked).
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { blankItem } from '../../../src/scenes/level/kinds';
import { lookFor } from '../../../src/world/index';
import { PIKE_SINK_TICKS as SINK_FROM_INDEX } from '../../../src/world/floors/index';
import { FALLEN_BLOCK, PIKE_ROW, RAISED, SOLID_SHADOW } from '../../../src/world/floors/look';
import { PIKE_SINK_TICKS, paintRaised, paintRaisedFalling, paintRaisedFoot, registerRaised, unregisterRaised } from '../../../src/world/floors/raised';
import { WALLS_PART } from '../../../src/world/floors/walls';
import { drop, hold } from '../../../src/world/sheets/pack';
import { decodePng } from '../../../pipeline/art/lib/png.mjs';
import { READ_MS } from './limits';
import { partPack } from './walled';

const ROOT = join(import.meta.dirname, '..', '..', '..');
const KEY = PIKE_ROW.keyTicks;
const pike = (frame: string): string => `${PIKE_ROW.part}/${frame}`;
const block = (frame: string): string => `${FALLEN_BLOCK.part}/${frame}`;

interface Laid { kind: 'picture' | 'shape'; what: string; x: number; y: number; sx: number; sy: number; rot: number; alpha: number; ax: number; ay: number }

/** A sink that writes down what is laid, at the moment `now` (ticks of the rules). */
function sinkOf(laid: Laid[], now: number): WorldSink {
  return {
    add: (shape: string, x: number, y: number, sx: number, sy: number, rot: number, _colour: number, alpha: number) => { laid.push({ kind: 'shape', what: shape, x, y, sx, sy, rot, alpha, ax: 0.5, ay: 0.5 }); },
    picture: (frame: string, x: number, y: number, sx: number, sy: number, rot: number, _tint: number, alpha: number, ax = 0.5, ay = 0.5) => { laid.push({ kind: 'picture', what: frame, x, y, sx, sy, rot, alpha, ax, ay }); },
    now,
  } as unknown as WorldSink;
}

/** The pikes' frames as the test's own pack: the canvas, the anchor and the size of the knights' painter's part. */
const CANVAS = { w: 187, h: 502, ax: 91, ay: 361, pxPerL: 324 / 1.17 };
function pikesPack(): { packer: number; pack: string; frames: Record<string, object> } {
  const frames: Record<string, object> = {};
  for (const name of [...PIKE_ROW.rise, PIKE_ROW.stand, ...PIKE_ROW.band]) {
    frames[pike(name)] = { sheet: 0, x: 0, y: 0, w: CANVAS.w, h: CANVAS.h, wL: CANVAS.w / CANVAS.pxPerL, hL: CANVAS.h / CANVAS.pxPerL, ax: CANVAS.ax / CANVAS.w, ay: CANVAS.ay / CANVAS.h, from: ['test'] };
  }
  return { packer: 1, pack: 'pikes-test', frames };
}

type More = Partial<Pick<WorldItem, 'since' | 'until' | 'state' | 'stateSince' | 'brokenAt' | 't' | 'hole' | 'form' | 'lanedAt'>>;

/** A raised barrier's item: its middle, its radius, its half spine (0, 0: round), and what the scene's words add. */
function raised(x: number, y: number, r: number, hx: number, hy: number, more: More = {}): WorldItem {
  return Object.freeze({ ...blankItem(), kind: 'solid', look: RAISED.look, id: 7, x, y, size: r, x2: hx, y2: hy, ...more }) as unknown as WorldItem;
}

/** What a painter lays for an item at `now`, with the pikes' frames and the walls' part's frames held (or neither). */
function laidFor(painter: typeof paintRaised, item: WorldItem, now: number, packs = true): Laid[] {
  const laid: Laid[] = [];
  const held = packs ? [pikesPack(), partPack()] : [];
  for (const p of held) hold(p as never);
  try { painter(item, sinkOf(laid, now)); } finally { for (const p of held) drop(p as never); }
  return laid;
}

const pictures = (laid: Laid[]): Laid[] => laid.filter((l) => l.kind === 'picture');

/**
 * The figures of look.ts (PIKE_ROW.pitch, and the frames it names) asked of the knights' painter's part as it lies
 * in the folder `dir`: the asks of the row's last case, lifted here sign for sign so that the case's control can
 * hand them a folder of its own (row O3988 of work/OWED.md).
 */
function askPart(dir: string): void {
  const pitch = PIKE_ROW.pitch;
  expect(existsSync(join(dir, 'part.json')), `the part's part.json stands at ${dir}`).toBe(true);
  const part = JSON.parse(readFileSync(join(dir, 'part.json'), 'utf8')) as { size: { px: number; L?: number }; frames: { name: string }[] };
  const keys = JSON.parse(readFileSync(join(dir, 'keys', 'index.json'), 'utf8')) as { clumpPitchPx: number };
  expect(keys.clumpPitchPx).toBe(pitch.px);
  expect(part.size.px).toBe(pitch.sizePx);
  if (part.size.L !== undefined) expect(part.size.L).toBe(pitch.sizeL);
  const names = part.frames.map((f) => f.name);
  for (const n of [...PIKE_ROW.rise, PIKE_ROW.stand, ...PIKE_ROW.band]) expect(names, n).toContain(n);
}
const frameOf = (l: Laid): string => l.what.slice(l.what.indexOf('/') + 1);

// A row of the Pike Wall's own length, across the screen: its half spine and its radius are the test's own
// (the rules' are read by no test of the floors; any length does).
const ROW = { x: 2, y: -1, r: 0.25, hx: 3.225, hy: 0 };
const LEN = 2 * (Math.hypot(ROW.hx, ROW.hy) + ROW.r);
const COUNT = Math.ceil(LEN / PIKE_ROW.pitchL - 1e-9);

describe('the pike row of land 1: clumps side by side on the row\'s spine, one row deep', () => {
  it('lays the length over the pitch rounded UP, spread evenly from end to end, each clump upright at the pack\'s size on its foot anchor', () => {
    const laid = laidFor(paintRaised, raised(ROW.x, ROW.y, ROW.r, ROW.hx, ROW.hy), 100);
    const clumps = pictures(laid);
    expect(laid.length).toBe(clumps.length);
    expect(clumps.length).toBe(COUNT);
    expect(COUNT).toBeGreaterThan(2);
    const step = LEN / COUNT;
    expect(step).toBeLessThanOrEqual(PIKE_ROW.pitchL + 1e-9);
    clumps.forEach((c, i) => {
      expect(c.what).toBe(pike(PIKE_ROW.stand));
      expect(c.x).toBeCloseTo(ROW.x - LEN / 2 + (i + 0.5) * step, 9);
      expect(c.y).toBeCloseTo(ROW.y, 9);
      expect([c.sx, c.sy, c.rot, c.alpha]).toEqual([CANVAS.w / CANVAS.pxPerL, CANVAS.h / CANVAS.pxPerL, 0, 1]);
      expect([c.ax, c.ay]).toEqual([CANVAS.ax / CANVAS.w, CANVAS.ay / CANVAS.h]);
    });
  });

  it('follows a spine that runs any way, each clump upright, the higher on the screen laid first', () => {
    const hx = 1.2, hy = -1.6;
    const clumps = pictures(laidFor(paintRaised, raised(0, 0, 0.25, hx, hy), 100));
    const len = 2 * (Math.hypot(hx, hy) + 0.25);
    expect(clumps.length).toBe(Math.ceil(len / PIKE_ROW.pitchL - 1e-9));
    for (const c of clumps) {
      expect(c.rot).toBe(0);
      // on the spine's line: no share across it
      expect(Math.abs(c.x * hy - c.y * hx) / Math.hypot(hx, hy)).toBeLessThan(1e-9);
      expect(Math.hypot(c.x, c.y)).toBeLessThanOrEqual(len / 2);
    }
    for (let i = 1; i < clumps.length; i++) expect(clumps[i]!.y).toBeGreaterThan(clumps[i - 1]!.y);
  });

  it('rises by the rise\'s keys, each for the part\'s ticks a key from the tick the row came, then stands; a row with no such tick stands whole', () => {
    const since = 40;
    const keys = (now: number, more: More = { since, until: since + 600 }): string[] => [...new Set(pictures(laidFor(paintRaised, raised(ROW.x, ROW.y, ROW.r, ROW.hx, ROW.hy, more), now)).map(frameOf))];
    PIKE_ROW.rise.forEach((key, k) => {
      for (let tick = 0; tick < KEY; tick++) expect(keys(since + k * KEY + tick), `tick ${k * KEY + tick}`).toEqual([key]);
      expect(keys(since + k * KEY + KEY - 0.01)).toEqual([key]);
    });
    expect(keys(since + PIKE_ROW.rise.length * KEY)).toEqual([PIKE_ROW.stand]);
    expect(keys(since + 300)).toEqual([PIKE_ROW.stand]);
    expect(keys(since + 1, { until: since + 600 })).toEqual([PIKE_ROW.stand]);
  });

  it('sinks over the last ticks before its end, the rise\'s keys last to first, and is gone at its end', () => {
    const since = 40, until = 400;
    const keys = (now: number): string[] => [...new Set(pictures(laidFor(paintRaised, raised(ROW.x, ROW.y, ROW.r, ROW.hx, ROW.hy, { since, until }), now)).map(frameOf))];
    expect(PIKE_SINK_TICKS).toBe(PIKE_ROW.rise.length * KEY);
    expect(SINK_FROM_INDEX).toBe(PIKE_SINK_TICKS);
    expect(keys(until - PIKE_SINK_TICKS - 0.01)).toEqual([PIKE_ROW.stand]);
    const down = [...PIKE_ROW.rise].reverse();
    down.forEach((key, k) => {
      for (let tick = 0; tick < KEY; tick++) expect(keys(until - PIKE_SINK_TICKS + k * KEY + tick), `tick ${k * KEY + tick} of the sinking`).toEqual([key]);
    });
    expect(keys(until)).toEqual([]);
    expect(keys(until + 5)).toEqual([]);
    // A row whose life is shorter than a rise and a sinking: the lower key of the two, never one above the other's.
    const short = (now: number): string[] => [...new Set(pictures(laidFor(paintRaised, raised(ROW.x, ROW.y, ROW.r, ROW.hx, ROW.hy, { since: 0, until: 4 * KEY }), now)).map(frameOf))];
    expect(short(0)).toEqual([PIKE_ROW.rise[0]]);
    expect(short(KEY)).toEqual([PIKE_ROW.rise[1]]);
    expect(short(2 * KEY)).toEqual([PIKE_ROW.rise[1]]);
    expect(short(3 * KEY)).toEqual([PIKE_ROW.rise[0]]);
  });

  it('lays the band in the foot\'s slot alone: a flat piece under each clump, band 1, 2, 3 in turn, fading in over the first key and out over the sinking\'s last', () => {
    const since = 40, until = 400;
    const item = (form: string, more: More = {}): WorldItem => raised(ROW.x, ROW.y, ROW.r, ROW.hx, ROW.hy, { since, until, form, ...more });
    const standing = laidFor(paintRaised, item(''), 200);
    expect(standing.map(frameOf).filter((n) => (PIKE_ROW.band as readonly string[]).includes(n))).toEqual([]);
    const foot = laidFor(paintRaisedFoot, item(RAISED.foot), 200);
    expect(foot.length).toBe(COUNT);
    const clumps = pictures(standing);
    foot.forEach((b, i) => {
      expect(b.kind).toBe('picture');
      expect(frameOf(b)).toBe(PIKE_ROW.band[i % PIKE_ROW.band.length]);
      expect([b.x, b.y]).toEqual([clumps[i]!.x, clumps[i]!.y]);
      expect([b.rot, b.alpha]).toEqual([0, 1]);
    });
    const alpha = (now: number, more: More = {}): number[] => [...new Set(laidFor(paintRaisedFoot, item(RAISED.foot, more), now).map((l) => l.alpha))];
    // In with rise-1's first tick, whole when rise-1 ends.
    expect(alpha(since - 1)).toEqual([]);
    expect(alpha(since + KEY / 3)[0]).toBeCloseTo(1 / 3, 9);
    expect(alpha(since + KEY)).toEqual([1]);
    // Out over the sinking's last key; none at the end.
    expect(alpha(until - KEY)).toEqual([1]);
    expect(alpha(until - KEY / 3)[0]).toBeCloseTo(1 / 3, 9);
    expect(alpha(until)).toEqual([]);
    // A row with no tick of its coming: whole.
    expect(alpha(since + 1, { since: undefined })).toEqual([1]);
    // The scene hands the foot's item to the foot's painter alone; the standing painter handed it lays no clump twice.
    expect(laidFor(paintRaised, item(RAISED.foot), 200)).toEqual([]);
  });

  it('lays no clump and no band in the rider\'s footprint while he passes, and raises them by the keys once he has left it', () => {
    const since = 40, until = 400;
    const size = 0.3;
    const hole = { x: ROW.x + 0.4, y: ROW.y, x2: ROW.x + 0.4, y2: ROW.y, size, size2: size, angle: 0 };
    const all = pictures(laidFor(paintRaised, raised(ROW.x, ROW.y, ROW.r, ROW.hx, ROW.hy, { since, until }), 200));
    const step = LEN / COUNT;
    // A clump's foot: its stretch of the spine, half a step either way, the row's radius across.
    const inHole = (c: Laid): boolean => Math.abs(c.x - hole.x) <= hole.size2 + step / 2 && Math.abs(c.y - hole.y) <= hole.size + ROW.r;
    const off = all.filter(inHole);
    expect(off.length).toBeGreaterThan(0);
    expect(off.length).toBeLessThan(all.length);
    const passing = { since, until, state: 'passing', hole };
    const stood = pictures(laidFor(paintRaised, raised(ROW.x, ROW.y, ROW.r, ROW.hx, ROW.hy, passing), 200));
    expect(stood.map((c) => c.x)).toEqual(all.filter((c) => !inHole(c)).map((c) => c.x));
    for (const c of stood) expect(frameOf(c)).toBe(PIKE_ROW.stand);
    const bands = laidFor(paintRaisedFoot, raised(ROW.x, ROW.y, ROW.r, ROW.hx, ROW.hy, { ...passing, form: RAISED.foot }), 200);
    expect(bands.map((c) => c.x)).toEqual(stood.map((c) => c.x));
    // He has left it at tick 210: the hole kept as it last stood, the clumps in it rise from that tick.
    const left = { since, until, stateSince: 210, hole };
    PIKE_ROW.rise.forEach((key, k) => {
      const now = 210 + k * KEY;
      const laid = pictures(laidFor(paintRaised, raised(ROW.x, ROW.y, ROW.r, ROW.hx, ROW.hy, left), now));
      expect(laid.length).toBe(all.length);
      for (const c of laid) expect(frameOf(c), `tick ${k * KEY}`).toBe(inHole(c) ? key : PIKE_ROW.stand);
    });
    const after = pictures(laidFor(paintRaised, raised(ROW.x, ROW.y, ROW.r, ROW.hx, ROW.hy, left), 210 + PIKE_SINK_TICKS));
    expect(after.map(frameOf)).toEqual(all.map(() => PIKE_ROW.stand));
    // Their band comes with them, fading in over the first key.
    const bandsAfter = laidFor(paintRaisedFoot, raised(ROW.x, ROW.y, ROW.r, ROW.hx, ROW.hy, { ...left, form: RAISED.foot }), 210 + KEY / 3);
    expect(bandsAfter.length).toBe(all.length);
    for (const b of bandsAfter) expect(b.alpha).toBeCloseTo(inHole(b) ? 1 / 3 : 1, 9);
  });

  it('plays the sinking after an early end from the tick it went, band and all, and lays nothing of a row that ended at its own time', () => {
    const gone = (state: string, now: number): Laid[] => laidFor(paintRaised, raised(ROW.x, ROW.y, ROW.r, ROW.hx, ROW.hy, { brokenAt: 300, t: 0.1, state }), now);
    const down = [...PIKE_ROW.rise].reverse();
    down.forEach((key, k) => {
      const laid = gone('shattered', 300 + k * KEY);
      const bands = laid.slice(0, COUNT), clumps = laid.slice(COUNT);
      expect(laid.length).toBe(2 * COUNT);
      // every band lies under every clump
      for (const b of bands) expect((PIKE_ROW.band as readonly string[]).includes(frameOf(b))).toBe(true);
      for (const c of clumps) expect(frameOf(c)).toBe(key);
      for (const b of bands) expect(b.alpha).toBe(1);
    });
    const last = gone('shattered', 300 + PIKE_SINK_TICKS - KEY / 3).slice(0, COUNT);
    for (const b of last) expect(b.alpha).toBeCloseTo(1 / 3, 9);
    expect(gone('shattered', 300 + PIKE_SINK_TICKS)).toEqual([]);
    expect(gone('spent', 300)).toEqual([]);
    expect(gone('spent', 303)).toEqual([]);
  });

  // R181 (the contract builder's ba538c8dd447da2027c09fda4e6d9bbe3ef01b55, src/contracts/world.ts, "THE WORDS OF AN END";
  // the scene builder's mail of Dec 10, 2026, 10:26 PM MT, his follower c8a29dfe5c0de2078b9ac185402c4568f1094b07):
  // a row whose end the rules tell 'sunk' is the kept item that sinks where it stood, with `state` 'sunk'.
  it('plays the same sinking of a row whose end is told sunk (R181): at every tick of it what a row told shattered lays, and nothing after', () => {
    const gone = (state: string, now: number): Laid[] => laidFor(paintRaised, raised(ROW.x, ROW.y, ROW.r, ROW.hx, ROW.hy, { brokenAt: 300, t: 0.1, state }), now);
    for (let now = 300; now <= 300 + PIKE_SINK_TICKS; now++) expect(gone('sunk', now)).toEqual(gone('shattered', now));
    expect(gone('sunk', 300).length).toBe(2 * COUNT);
    expect(gone('sunk', 300 + PIKE_SINK_TICKS)).toEqual([]);
    // no pack: gone, nothing is left of it, as of every row
    expect(laidFor(paintRaised, raised(ROW.x, ROW.y, ROW.r, ROW.hx, ROW.hy, { brokenAt: 300, t: 0.1, state: 'sunk' }), 301, false)).toEqual([]);
  });

  it('leaves no row unseen where the pack holds none of the pikes\' frames: a plain flat row by shapes over the solid, and no band', () => {
    const item = raised(ROW.x, ROW.y, ROW.r, ROW.hx, ROW.hy, { since: 0, until: 400 });
    const laid = laidFor(paintRaised, item, 200, false);
    expect(laid.length).toBeGreaterThan(0);
    for (const l of laid) expect(l.kind).toBe('shape');
    const widest = laid.reduce((a, l) => (l.sx > a.sx ? l : a));
    expect([widest.x, widest.y]).toEqual([ROW.x, ROW.y]);
    expect(widest.sx).toBeCloseTo(LEN, 9);
    expect(widest.sy).toBeCloseTo(2 * ROW.r, 9);
    expect(laidFor(paintRaisedFoot, { ...item, form: RAISED.foot } as WorldItem, 200, false)).toEqual([]);
    // Gone, it leaves nothing behind.
    expect(laidFor(paintRaised, raised(ROW.x, ROW.y, ROW.r, ROW.hx, ROW.hy, { brokenAt: 300, t: 0.1, state: 'shattered' }), 301, false)).toEqual([]);
  });

  it('takes its step from the knights\' painter\'s part: the clump\'s pitch on his canvas, at his part\'s size', { timeout: READ_MS }, () => {
    const pitch = PIKE_ROW.pitch;
    expect(PIKE_ROW.pitchL).toBeCloseTo(pitch.px * pitch.sizeL / pitch.sizePx, 12);
    // The bar runs off both sides of a clump: a step is narrower than the canvas.
    expect(pitch.px).toBeLessThan(CANVAS.w);
    askPart(join(ROOT, 'assets-src', PIKE_ROW.part));
  });

  // THE CONTROL (row O3988 of work/OWED.md; a find of the floors' builder's own sweep of his tests' teeth, Dec 14,
  // 2026, by reads): the case above left by its early way out where the part's part.json did not stand, and so it
  // passed with not one of its figures asked; CURED: askPart asks first that it stands.
  // WHO NEEDS IT: the case's own title, "takes its step from the knights' painter's part"; look.ts, PIKE_ROW, "copied here and held to that part by a test (tests/world/floors/
  // raised.test.ts)"; raised.ts, which names every frame it lays by PIKE_ROW.part. Made here: the name of a folder
  // that does not stand; no file is written.
  it('THE CONTROL (row O3988): asked of a folder that holds no part, the case is a fault and no pass', { timeout: READ_MS }, () => {
    const made = join(ROOT, 'assets-src', `${PIKE_ROW.part}-no-such-part`);
    expect(existsSync(made), 'the made folder does not stand').toBe(false);
    expect(() => askPart(made)).toThrow('the part\'s part.json stands');
  });
});

describe('the fallen block of land 1: one chunk that fell, whole, cracked, then chunks, stones and grit', () => {
  const R = 0.5;
  const at = { x: -3, y: 4 };
  const size = (name: string): { wL: number; hL: number; ax: number; ay: number } => (partPack().frames[block(name)] as { wL: number; hL: number; ax: number; ay: number });

  // THE LEAD'S RULING of Dec 7, 2026, 3:00 PM MT, (5) ("the fallen block as it stands ... lay their shadow among the
  // bodies and so over a mark. THE SAME CURE: the grounds painter lays those shadows flat with the ground and the
  // solids painters lay none"), built by his word of 3:02 PM MT on the block alone: the block's foot is listed by the
  // scene after the ground and before the danger marks (src/scenes/level/model.ts, "The feet of the raised barriers"),
  // so the shadow is the foot's and the standing block's painter lays the block alone.
  it('stands whole at the pack\'s size, its ground pivot on the place the rules hold, and lays NO shadow among the bodies: the contact shadow of every solid is its foot\'s, flat with the ground under every mark', { timeout: READ_MS }, () => {
    const laid = laidFor(paintRaised, raised(at.x, at.y, R, 0, 0, { since: 10, until: 500 }), 100);
    const pics = pictures(laid);
    expect(pics.length).toBe(1);
    expect(laid, 'the standing block lays its picture and nothing else').toEqual(pics);
    const f = size(FALLEN_BLOCK.whole);
    expect(f, 'the walls\' part holds the block').toBeDefined();
    expect(pics[0]!.what).toBe(block(FALLEN_BLOCK.whole));
    expect([pics[0]!.x, pics[0]!.y, pics[0]!.sx, pics[0]!.sy, pics[0]!.rot, pics[0]!.alpha, pics[0]!.ax, pics[0]!.ay]).toEqual([at.x, at.y, f.wL, f.hL, 0, 1, f.ax, f.ay]);
    // The shadow is the foot's: about the place, as wide as the solids' (look.ts, SOLID_SHADOW), and no picture of the block.
    const shadow = laidFor(paintRaisedFoot, raised(at.x, at.y, R, 0, 0, { since: 10, until: 500, form: RAISED.foot }), 100);
    expect(shadow.length).toBeGreaterThan(0);
    for (const s of shadow) {
      expect(s.kind).toBe('shape');
      expect([s.x, s.y]).toEqual([at.x, at.y]);
      expect(s.sx).toBeLessThanOrEqual(R * SOLID_SHADOW.wide + 1e-9);
    }
    expect(Math.max(...shadow.map((s) => s.sx))).toBeCloseTo(R * SOLID_SHADOW.wide, 9);
    // The cracked block's is the same shadow, and it moves by nothing: the same at any tick of the rules.
    const cracked = laidFor(paintRaisedFoot, raised(at.x, at.y, R, 0, 0, { since: 10, until: 500, lanedAt: 120, form: RAISED.foot }), 300);
    expect(cracked).toEqual(shadow);
    expect(pictures(laidFor(paintRaised, raised(at.x, at.y, R, 0, 0, { since: 10, until: 500, lanedAt: 120 }), 300)).length).toBe(1);
    expect(laidFor(paintRaised, raised(at.x, at.y, R, 0, 0, { since: 10, until: 500, lanedAt: 120 }), 300).length).toBe(1);
    // Where the pack holds no picture of the block the plain round is laid with no shadow, as it was: the foot lays none.
    expect(laidFor(paintRaisedFoot, raised(at.x, at.y, R, 0, 0, { since: 10, until: 500, form: RAISED.foot }), 100, false)).toEqual([]);
    for (const l of laidFor(paintRaised, raised(at.x, at.y, R, 0, 0, { since: 10, until: 500 }), 100, false)) expect([l.kind, l.what]).toEqual(['shape', 'disc']);
    // A block that is gone keeps no foot, and the standing painter lays nothing of a foot's item.
    expect(laidFor(paintRaisedFoot, raised(at.x, at.y, R, 0, 0, { brokenAt: 300, t: 0.1, state: 'shattered', form: RAISED.foot }), 301)).toEqual([]);
    expect(laidFor(paintRaised, raised(at.x, at.y, R, 0, 0, { since: 10, until: 500, form: RAISED.foot }), 100)).toEqual([]);
  });

  it('is cracked from the step a lane ends at it, the same chunk at the same place and size', { timeout: READ_MS }, () => {
    const show = (now: number, lanedAt?: number): string[] => pictures(laidFor(paintRaised, raised(at.x, at.y, R, 0, 0, { since: 10, until: 500, ...(lanedAt === undefined ? {} : { lanedAt }) }), now)).map(frameOf);
    expect(show(100)).toEqual([FALLEN_BLOCK.whole]);
    expect(show(100, 120)).toEqual([FALLEN_BLOCK.whole]);
    expect(show(120, 120)).toEqual([FALLEN_BLOCK.cracked]);
    expect(show(300, 120)).toEqual([FALLEN_BLOCK.cracked]);
    const whole = size(FALLEN_BLOCK.whole), cracked = size(FALLEN_BLOCK.cracked);
    const ppl = partPack().pxPerL;
    // No jump when it cracks: the two pictures' sizes and pivots agree to a px of the pack.
    expect(Math.abs(whole.wL - cracked.wL) * ppl).toBeLessThanOrEqual(1);
    expect(Math.abs(whole.hL - cracked.hL) * ppl).toBeLessThanOrEqual(1);
    expect(Math.abs(whole.ax * whole.wL - cracked.ax * cracked.wL) * ppl).toBeLessThanOrEqual(1);
    expect(Math.abs(whole.ay * whole.hL - cracked.ay * cracked.hL) * ppl).toBeLessThanOrEqual(1);
  });

  // THE THIRTY-SEVENTH SHEET, fault 7 and "THE PIVOT" (my pick, a lower pivot; the lead's mail of Dec 5, 2026, 3:31 PM
  // MT: "build on your picks meanwhile, none is refused"): the block's picture reached 0.29 L under its place on a
  // solid that reaches half a L, so a body from below was stopped short of anything seen. The shares here are the
  // test's own; the look value is block.py's FOOT_UNDER.
  it('stands on its solid\'s lower edge: the picture\'s foot lies in the lowest fifth of the round the rules hold, not past it, and the block still stands over its place', { timeout: READ_MS }, () => {
    const cards = (JSON.parse(readFileSync(join(ROOT, 'src', 'data', 'views.json'), 'utf8')) as { kitNumbers: { cards: Record<string, { numbers: Record<string, number> }> } }).kitNumbers.cards;
    const r = cards.S2!.numbers['Strike.across_L']! / 2;
    for (const name of [FALLEN_BLOCK.whole, FALLEN_BLOCK.cracked]) {
      const f = size(name);
      const under = (1 - f.ay) * f.hL, over = f.ay * f.hL;
      expect(under, `${name}: its foot under the place`).toBeGreaterThanOrEqual(r * 0.8);
      expect(under, `${name}: its foot under the place`).toBeLessThanOrEqual(r);
      expect(over, `${name}: its top over the place`).toBeGreaterThanOrEqual(r * 0.6);
    }
  });

  // THE SAME SHEET, fault 6 (my pick: the crack made to read at the game's size by script, block.py crack()): at 100
  // percent the cracked block was not told from the whole one. Read on the two pictures themselves: the px of the
  // cracked one that are darker than the whole one's by a third of the full range or more.
  it('is told from the whole block at the pack\'s size: its crack is a dark line through two fifths of its rows or more', { timeout: READ_MS }, () => {
    const dir = join(ROOT, 'assets-src', WALLS_PART);
    const read = (name: string): { width: number; height: number; data: Uint8Array } => decodePng(readFileSync(join(dir, `${name}.png`))) as { width: number; height: number; data: Uint8Array };
    const whole = read(FALLEN_BLOCK.whole), cracked = read(FALLEN_BLOCK.cracked);
    expect(cracked.width).toBe(whole.width);
    const rows = Math.min(whole.height, cracked.height);
    const light = (p: { width: number; data: Uint8Array }, x: number, y: number): number => { const i = (y * p.width + x) * 4; return p.data[i + 3]! < 128 ? -1 : Math.max(p.data[i]!, p.data[i + 1]!, p.data[i + 2]!); };
    let dark = 0;
    for (let y = 0; y < rows; y++) {
      let row = false;
      for (let x = 0; x < whole.width && !row; x++) {
        const a = light(whole, x, y), b = light(cracked, x, y);
        row = a >= 0 && b >= 0 && a - b >= 255 / 3;
      }
      if (row) dark++;
    }
    expect(dark / rows).toBeGreaterThanOrEqual(2 / 5);
  });

  it('gone, lies flat with no shadow: shattered as chunks, then stones, then grit; spent or taken as stones, then grit; and fades at the end', { timeout: READ_MS }, () => {
    const gone = (state: string, t: number): Laid[] => laidFor(paintRaised, raised(at.x, at.y, R, 0, 0, { brokenAt: 300, t, state }), 300 + t * 30);
    const [chunks, stones, grit] = FALLEN_BLOCK.heaps;
    // 'sunk' (R181): a round block so told did not break, so no chunks: drawn as one whose time ran out. A PICK of the
    // floors (src/sim/contract/types.ts, BARRIER_ENDS: 'shattered' "ONLY where the plan's word for that end is a break").
    const seen: Record<string, string[]> = { shattered: [], spent: [], taken: [], sunk: [] };
    for (const state of Object.keys(seen)) {
      let before = 2;
      for (let i = 0; i < 100; i++) {
        const laid = gone(state, i / 100);
        expect(laid.length, `${state} at ${i / 100}`).toBe(1);
        const l = laid[0]!;
        expect(l.kind).toBe('picture');
        const f = size(frameOf(l));
        expect([l.x, l.y, l.sx, l.sy, l.rot, l.ax, l.ay]).toEqual([at.x, at.y, f.wL, f.hL, 0, f.ax, f.ay]);
        if (seen[state]!.at(-1) !== frameOf(l)) seen[state]!.push(frameOf(l));
        // whole until the look's `fadeFrom`, then down and never up
        if (i / 100 <= FALLEN_BLOCK.fadeFrom) expect(l.alpha).toBe(1);
        expect(l.alpha).toBeLessThanOrEqual(before);
        expect(l.alpha).toBeGreaterThan(0);
        before = l.alpha;
      }
      expect(before).toBeLessThan(0.2);
      expect(gone(state, 1)).toEqual([]);
    }
    expect(seen.shattered).toEqual([chunks, stones, grit]);
    expect(seen.spent).toEqual([stones, grit]);
    expect(seen.taken).toEqual([stones, grit]);
    expect(seen.sunk).toEqual([stones, grit]);
  });

  it('leaves no block unseen where the pack holds none of its pictures: a plain round by shapes over the solid', () => {
    const laid = laidFor(paintRaised, raised(at.x, at.y, R, 0, 0, { since: 10, until: 500 }), 100, false);
    expect(laid.length).toBeGreaterThan(0);
    for (const l of laid) expect([l.kind, l.what, l.x, l.y]).toEqual(['shape', 'disc', at.x, at.y]);
    expect(Math.max(...laid.map((l) => l.sx))).toBeCloseTo(R, 9);
  });

  it('is five pictures of the walls\' part, the two blocks from the chunk\'s take and the three heaps from the heaps\' own', { timeout: READ_MS }, () => {
    expect(FALLEN_BLOCK.part).toBe(WALLS_PART);
    const dir = join(ROOT, 'assets-src', WALLS_PART);
    const part = JSON.parse(readFileSync(join(dir, 'part.json'), 'utf8')) as { frames: { name: string; from: string; lies?: string; top?: number[] }[] };
    const mine = part.frames.filter((f) => f.name.startsWith('block_'));
    expect(mine.map((f) => f.name).sort()).toEqual([FALLEN_BLOCK.whole, FALLEN_BLOCK.cracked, ...FALLEN_BLOCK.heaps].sort());
    for (const f of mine) {
      const heap = (FALLEN_BLOCK.heaps as readonly string[]).includes(f.name);
      expect(f.lies, f.name).toBe(heap ? 'flat' : 'stands');
      expect(Array.isArray(f.top), f.name).toBe(!heap);
      expect(f.from, f.name).toBe(heap ? 'original/fallen_heaps_t1.png' : 'original/fallen_chunk_t1.png');
    }
    // A heap is no wider than the block's solid by more than a tenth, and lower than half the block.
    const whole = size(FALLEN_BLOCK.whole);
    for (const h of FALLEN_BLOCK.heaps) {
      expect(size(h).wL, h).toBeLessThanOrEqual(whole.wL * 1.1);
      expect(size(h).hL, h).toBeLessThanOrEqual(whole.hL * 0.55);
    }
  });
});

// THE FALLING BLOCK (the lead's ruling of Dec 5, 2026, 9:29 AM MT, (5): "solid item, look barrier, state falling,
// over the bodies until it lands"; game-plan/ENEMIES-bosses.md l.444, card S2: "Strike, 0.15 s: the block lands.
// Heavy."). THE ITEM'S WORDS, the scene's builder's mails of 11:39 and 11:41 AM MT: (solid, barrier), `form` and
// `state` 'falling', at the place it will lie, `size` its radius, `x2`, `y2` its half spine (0, 0: round),
// `stateSince` the tick the fall began, `until` the tick it lands, `t` the share of the fall that is spent (0 to
// under 1). The scene of this tree lists none yet (its T49): the items here are the test's own, by those words.
describe('the falling block of land 1: the whole block coming down over its place, never one that stands', () => {
  const R = 0.5;
  const at = { x: -3, y: 4 };
  const size = (name: string): { wL: number; hL: number; ax: number; ay: number } => (partPack().frames[block(name)] as { wL: number; hL: number; ax: number; ay: number });
  const falling = (t: number, more: More = {}): WorldItem => raised(at.x, at.y, R, 0, 0, { form: RAISED.falling, state: RAISED.falling, stateSince: 200, until: 209, t, ...more });
  const fall = (t: number, now = 204): Laid[] => laidFor(paintRaisedFalling, falling(t), now);
  const STEPS = 20;

  it('lays one picture, the whole block at the pack\'s size, straight over its place: from the look\'s height at the fall\'s first tick down to the place, faster with every step', { timeout: READ_MS }, () => {
    const f = size(FALLEN_BLOCK.whole);
    const up: number[] = [];
    for (let i = 0; i < STEPS; i++) {
      const pics = pictures(fall(i / STEPS));
      expect(pics.length, `at ${i / STEPS}`).toBe(1);
      const p = pics[0]!;
      expect([p.what, p.x, p.sx, p.sy, p.rot, p.ax, p.ay]).toEqual([block(FALLEN_BLOCK.whole), at.x, f.wL, f.hL, 0, f.ax, f.ay]);
      up.push(at.y - p.y);
    }
    expect(up[0]).toBeCloseTo(FALLEN_BLOCK.fall.fromL, 9);
    for (let i = 1; i < STEPS; i++) expect(up[i]!, `step ${i}`).toBeLessThan(up[i - 1]!);
    for (let i = 2; i < STEPS; i++) expect(up[i - 1]! - up[i]!, `step ${i} falls farther than the one before`).toBeGreaterThan(up[i - 2]! - up[i - 1]!);
    // No jump at the landing: a hair before it lands the block is at its place, within a hundredth of its height.
    expect(at.y - pictures(fall(0.999))[0]!.y).toBeLessThan(FALLEN_BLOCK.fall.fromL / 100);
    for (const l of pictures(fall(0.999))) expect(l.alpha).toBe(1);
  });

  it('is whole from the fall\'s first tick: never faint (the lead\'s ruling of Dec 5, 2026, 4:11 PM MT: "the faint first ticks go")', { timeout: READ_MS }, () => {
    for (let i = 0; i < STEPS; i++) expect(pictures(fall(i / STEPS))[0]!.alpha, `at ${i / STEPS}`).toBe(1);
    for (const l of laidFor(paintRaisedFalling, falling(0), 204, false)) expect(l.alpha).toBe(1);
  });

  it('lays no shadow of its own: the one picture and nothing else (the same ruling: "the shadow leaves the falling item and lies on the ground under every body")', { timeout: READ_MS }, () => {
    for (let i = 0; i < STEPS; i++) {
      const laid = fall(i / STEPS);
      expect(laid.length, `at ${i / STEPS}`).toBe(1);
      expect(laid[0]!.kind).toBe('picture');
    }
    // No picture in the pack: the plain round over its place and nothing on the ground under it.
    for (const l of laidFor(paintRaisedFalling, falling(0.5), 204, false)) expect(l.y).toBeLessThan(at.y);
  });

  it('moves by the share the scene hands and by nothing else: the same at any tick of the rules, held at its ends where the share runs out of 0 to 1', { timeout: READ_MS }, () => {
    expect(fall(0.4, 3)).toEqual(fall(0.4, 90000));
    expect(fall(-0.5)).toEqual(fall(0));
    expect(pictures(fall(1.5))[0]!.y).toBe(at.y);
  });

  it('is never laid as a block that stands: the painter of every form lays nothing of an item whose state or form is falling', { timeout: READ_MS }, () => {
    expect(laidFor(paintRaised, falling(0.5), 204)).toEqual([]);
    expect(laidFor(paintRaised, falling(0.5, { form: '' }), 204)).toEqual([]);
    expect(laidFor(paintRaisedFoot, falling(0.5), 204)).toEqual([]);
  });

  it('leaves no falling block unseen where the pack holds no picture of it: the plain round by shapes, over its place', () => {
    const laid = laidFor(paintRaisedFalling, falling(0.5), 204, false);
    expect(laid.length).toBeGreaterThan(0);
    for (const l of laid) expect([l.kind, l.what, l.x]).toEqual(['shape', 'disc', at.x]);
    const body = laid.filter((l) => l.y < at.y);
    expect(body.length).toBeGreaterThan(0);
    expect(Math.max(...body.map((l) => l.sx))).toBeCloseTo(R, 9);
  });

  it('lays nothing of a long one that falls: land 1 has no long block, and a row of pikes never falls', { timeout: READ_MS }, () => {
    expect(laidFor(paintRaisedFalling, raised(at.x, at.y, R, 1, 0, { form: RAISED.falling, state: RAISED.falling, t: 0.5 }), 204)).toEqual([]);
    expect(laidFor(paintRaised, raised(at.x, at.y, R, 1, 0, { form: RAISED.falling, state: RAISED.falling, t: 0.5 }), 204)).toEqual([]);
  });
});

describe('the falling block\'s shadow of land 1: on the ground under every body, growing from the tell\'s first tick to the landing', () => {
  // The scene's item (its builder's mail of Dec 5, 2026, 4:24 PM MT): form `foot`, state `falling`, round, `stateSince`
  // the tick the tell began, `until` the tick the block lands, `t` the share of that whole stretch spent.
  const R = 0.5;
  const at = { x: -3, y: 4 };
  const foot = (t: number, more: More = {}): WorldItem => raised(at.x, at.y, R, 0, 0, { form: RAISED.foot, state: RAISED.falling, stateSince: 100, until: 229, t, ...more });
  const under = (t: number, now = 150, packs = true): Laid[] => laidFor(paintRaisedFoot, foot(t), now, packs);
  const widest = (laid: Laid[]): number => Math.max(...laid.map((l) => l.sx));
  const darkest = (laid: Laid[]): number => Math.max(...laid.map((l) => l.alpha));
  const STEPS = 40;

  it('lays the shadow alone, on the ground at the place the block will lie: no picture of the block, nothing over the place', { timeout: READ_MS }, () => {
    for (let i = 0; i < STEPS; i++) {
      const laid = under(i / STEPS);
      expect(laid.length, `at ${i / STEPS}`).toBeGreaterThan(0);
      for (const l of laid) {
        expect([l.x, l.y]).toEqual([at.x, at.y]);
        expect(l.what.startsWith(FALLEN_BLOCK.part)).toBe(false);
      }
    }
  });

  it('grows evenly, in width and in darkness, from the look\'s share at the tell\'s first tick to the lying block\'s own shadow at the landing: nothing jumps', { timeout: READ_MS }, () => {
    const lying = laidFor(paintRaisedFoot, raised(at.x, at.y, R, 0, 0, { since: 229, until: 500, form: RAISED.foot }), 300);
    expect(lying.length).toBeGreaterThan(0);
    // At the landing the falling block's shadow IS the lying block's: the same things laid, one for one.
    expect(under(1)).toEqual(lying);
    const w: number[] = [], a: number[] = [];
    for (let i = 0; i <= STEPS; i++) { w.push(widest(under(i / STEPS))); a.push(darkest(under(i / STEPS))); }
    for (let i = 1; i <= STEPS; i++) {
      expect(w[i]! - w[i - 1]!, `width, step ${i}`).toBeCloseTo((w[STEPS]! - w[0]!) / STEPS, 9);
      expect(a[i]! - a[i - 1]!, `darkness, step ${i}`).toBeCloseTo((a[STEPS]! - a[0]!) / STEPS, 9);
      expect(w[i]!).toBeGreaterThan(w[i - 1]!);
      expect(a[i]!).toBeGreaterThan(a[i - 1]!);
    }
    expect(w[0]!).toBeCloseTo(widest(lying) * FALLEN_BLOCK.fall.shadowFrom, 9);
    expect(a[0]!).toBeCloseTo(darkest(lying) * FALLEN_BLOCK.fall.shadowFrom, 9);
    expect(FALLEN_BLOCK.fall.shadowFrom).toBeGreaterThan(0);
    expect(FALLEN_BLOCK.fall.shadowFrom).toBeLessThan(0.5);
    expect(w[STEPS]!).toBeCloseTo(widest(lying), 9);
    expect(a[STEPS]!).toBeCloseTo(darkest(lying), 9);
  });

  it('moves by the share the scene hands and by nothing else: the same at any tick of the rules, held at its ends, with or without a pack', { timeout: READ_MS }, () => {
    expect(under(0.4, 3)).toEqual(under(0.4, 90000));
    expect(under(-0.5)).toEqual(under(0));
    expect(under(1.5)).toEqual(under(1));
    expect(under(0.4, 150, false)).toEqual(under(0.4));
  });

  it('grows for the falling block alone: a round foot that does not fall lays the lying block\'s whole shadow whatever share it carries, one that is gone lays nothing, nor a long one that falls', { timeout: READ_MS }, () => {
    expect(laidFor(paintRaisedFoot, foot(0.5, { state: '' }), 150)).toEqual(under(1));
    expect(laidFor(paintRaisedFoot, foot(0.1, { state: '' }), 150)).toEqual(under(1));
    expect(laidFor(paintRaisedFoot, foot(0.5, { brokenAt: 140 }), 150)).toEqual([]);
    expect(laidFor(paintRaisedFoot, raised(at.x, at.y, R, 1, 0, { form: RAISED.foot, state: RAISED.falling, stateSince: 100, until: 229, t: 0.5 }), 150)).toEqual([]);
    // The painter of every form lays nothing of the foot's item.
    expect(laidFor(paintRaised, foot(0.5), 150)).toEqual([]);
  });
});

describe('the painters of a raised solid are named for the scene\'s look, standing and under the bodies', () => {
  it('answers for (solid, barrier) in every form and for its foot, and for no other solid', () => {
    expect(lookFor('solid', RAISED.look, '')).toBeNull();
    registerRaised();
    try {
      expect(lookFor('solid', RAISED.look, '')).toBe(paintRaised);
      expect(lookFor('solid', RAISED.look, RAISED.foot)).toBe(paintRaisedFoot);
      // The falling block's own painter, named as the foot's is: the scene lists the item where one answers (its mail of 11:41 AM MT).
      expect(lookFor('solid', RAISED.look, RAISED.falling)).toBe(paintRaisedFalling);
      expect(RAISED.falling).toBe('falling');
      expect(lookFor('solid', 'small', '')).toBeNull();
    } finally { unregisterRaised(); }
    expect(lookFor('solid', RAISED.look, '')).toBeNull();
    expect(lookFor('solid', RAISED.look, RAISED.foot)).toBeNull();
    expect(lookFor('solid', RAISED.look, RAISED.falling)).toBeNull();
  });
});
