// No loose paving by a pillar's foot (the lead's ruling of Dec 6, 2026, 5:20 AM MT, on the sheet of a pillar
// against a crowd at the closer view, its fault 4: "THE SLABS BY THE PILLAR that read as a fallen piece: YOURS,
// a T52 row, red first, by the lay's code alone (the pack does not move, 0 bytes): no loose paving slab of the
// pillar's stone colour is laid nearer a pillar's foot than the pillar's own height").
// The Walled Courtyard's pillars are the plan's own pinned places (BALANCE-feel.md l.305; src/sim/field/solids.ts,
// courtyardSolids: "No seed moves them"), so the lay knows them from the data and from the legal ground the
// ground's item carries, with no word of the state. This file holds the lay's feet to the rules' pillars and to
// the painter's own frames, and the floor to the bound. It is not about the view: its one run of the rules
// starts at a view of 1 BY NAME (dev/courtyard-ride.ts, startCourtyard, 'one') and is read for its ground and
// its solids alone. It types no number of the game: a height is a frame's own, read from solids.json.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { settingNumber } from '../../../src/data/settings';
import meta from '../../../src/world/floors/frames.json';
import { paintGround } from '../../../src/world/floors/index';
import { PART, feetOf, floor, lotsIn, type FloorPart, type Foot, type LaidLot } from '../../../src/world/floors/layout';
import { DECALS, KEEP } from '../../../src/world/floors/look';
import solids from '../../../src/world/floors/solids.json';
import { PILLAR, startCourtyard } from './dev/courtyard-ride';
import { RIDE_MS, SUMS_MS } from './limits';

const ROOT = join(import.meta.dirname, '..', '..', '..');
const SEED = (JSON.parse(readFileSync(join(ROOT, 'config', 'showcase.json'), 'utf8')) as { seed: number }).seed;
const SIZES = meta.frames as Readonly<Record<string, { readonly wL: number; readonly hL: number }>>;
const PAVING = DECALS.find((k) => k.name === 'paving')!;
const short = (frame: string): string => frame.slice(PART.length + 1);
// a paving picture: a group's, or one of a group's pieces (the paving lies as lots of its groups' pieces: look.ts, `lots`)
// a lot's pictures are its group's pieces and the joints of two of them (`<group>_j<u>_<v>`: pieces.py, joints_of; row O2869)
const isPaving = (p: FloorPart): boolean => PAVING.frames.some((f) => short(p.frame) === f || short(p.frame).startsWith(`${f}_p`) || short(p.frame).startsWith(`${f}_j`));
const isUnder = (p: FloorPart): boolean => (PAVING.under ?? []).includes(short(p.frame));
const key = (p: FloorPart): string => `${p.frame}@${p.x.toFixed(6)},${p.y.toFixed(6)},${p.sx.toFixed(6)},${p.sy.toFixed(6)},${p.rot.toFixed(6)},${p.alpha}`;

/** How far a place lies from a paving group's box (the paving is not turned: its box is its picture's). */
function fromBox(p: FloorPart, x: number, y: number): number {
  const size = SIZES[short(p.frame)]!;
  return Math.hypot(Math.max(Math.abs(x - p.x) - size.wL / 2, 0), Math.max(Math.abs(y - p.y) - size.hL / 2, 0));
}
/** How far a place lies from a lot's box. */
const fromLot = (l: LaidLot, x: number, y: number): number => Math.hypot(Math.max(Math.abs(x - l.x) - l.wide / 2, 0), Math.max(Math.abs(y - l.y) - l.high / 2, 0));
/** The paving pictures of a list that lie nearer a foot than the foot's own reach. */
const near = (parts: readonly FloorPart[], feet: readonly Foot[]): FloorPart[] => parts.filter((p) => isPaving(p) && feet.some((f) => fromBox(p, f.x, f.y) < f.r));

/** The rows of the pillars' class as the painter reads them (src/world/floors/solids.ts: a pillar wears the row of its id). */
const ROWS = solids.solids.filter((s) => s.class === PILLAR);
const heightOf = (id: number): number => ROWS[id % ROWS.length]!.px[1]! / solids.pxPerL;

describe('no loose paving by a pillar\'s foot (the lead\'s ruling of Dec 6, 2026, 5:20 AM MT)', () => {
  // One run of the real rules at the first Courtyard, read for its legal ground and its pillars alone.
  const state = startCourtyard(1, SEED, 'computer', 'one').state;
  const bounds = state.field.bounds!;
  const pillars = (state.field.solids ?? []).filter((s) => s.class === PILLAR);
  const box = { cx: (bounds.x0! + bounds.x1!) / 2, cy: (bounds.y0! + bounds.y1!) / 2, w: bounds.x1! - bounds.x0!, h: bounds.y1! - bounds.y0! };
  const feet = feetOf(bounds);

  it('the lay knows the Courtyard\'s pillars from its legal ground: each foot where the rules hold the pillar, its reach the height of the frame the painter gives that pillar', { timeout: RIDE_MS }, () => {
    expect(pillars).toHaveLength(settingNumber('courtyard_pillar_count'));
    expect(ROWS.length).toBeGreaterThan(1);
    expect(feet).toBeDefined();
    expect(feet!).toHaveLength(pillars.length);
    for (const s of pillars) {
      expect(s.shape.kind).toBe('circle');
      const f = feet![s.id]!;
      expect([f.x, f.y], `pillar ${s.id}`).toEqual([s.shape.x, s.shape.y]);
      expect(f.r, `pillar ${s.id}`).toBe(heightOf(s.id));
      // a pillar's height is more than its body is wide: the bound reaches past the body of the rules
      expect(f.r).toBeGreaterThan(s.shape.kind === 'circle' ? s.shape.r : 0);
    }
  });

  it('a ground that is no walled square has no such feet: the open field, a Bridge, a ground with no word', { timeout: SUMS_MS }, () => {
    expect(feetOf(undefined)).toBeUndefined();
    expect(feetOf(null)).toBeUndefined();
    expect(feetOf({ x0: null, y0: null, x1: null, y1: null })).toBeUndefined();
    expect(feetOf({ x0: null, y0: bounds.y0, x1: null, y1: bounds.y1 })).toBeUndefined();
  });

  it('THE FAULT AS IT STOOD: laid with no feet, the Courtyard holds paving nearer a pillar\'s foot than the pillar\'s height', { timeout: SUMS_MS }, () => {
    const was = floor(box.cx, box.cy, box.w, box.h, 'high');
    expect(near(was, feet!).length).toBeGreaterThan(0);
  });

  it('laid with the feet, no paving group lies nearer a pillar\'s foot than that pillar\'s own height, at every word of graphics_quality', { timeout: SUMS_MS }, () => {
    for (const quality of Object.keys(KEEP)) {
      const now = floor(box.cx, box.cy, box.w, box.h, quality, undefined, feet);
      expect(now.filter(isPaving).length, quality).toBeGreaterThan(0);
      expect(near(now, feet!), quality).toEqual([]);
    }
  });

  it('only those lots go, each whole and with the patch of wear under it; every other picture lies where it lay, in the same order: nothing is moved and none is brought', { timeout: SUMS_MS }, () => {
    const was = floor(box.cx, box.cy, box.w, box.h, 'high');
    const now = floor(box.cx, box.cy, box.w, box.h, 'high', undefined, feet);
    // the lots whose box lies nearer a foot than its reach: the lay's own bound (a lot goes whole, never a piece of it alone)
    const lots = lotsIn(box.cx, box.cy, box.w, box.h, 'high');
    const gone = lots.filter((l) => feet!.some((f) => fromLot(l, f.x, f.y) < f.r));
    expect(lotsIn(box.cx, box.cy, box.w, box.h, 'high', undefined, feet)).toEqual(lots.filter((l) => !gone.includes(l)));
    // a lot's pictures lie in its box (two lots lie apart, box to box); its patch of wear at its own place
    const mine = (l: LaidLot, p: FloorPart): boolean => (isPaving(p) && Math.abs(p.x - l.x) <= l.wide / 2 && Math.abs(p.y - l.y) <= l.high / 2) || (isUnder(p) && p.x === l.x && p.y === l.y);
    const dropped = new Set(was.filter((p) => gone.some((l) => mine(l, p))));
    expect(now.map(key)).toEqual(was.filter((p) => !dropped.has(p)).map(key));
    // every picture that lay too near went with its lot
    for (const p of near(was, feet!)) expect(dropped.has(p), key(p)).toBe(true);
    expect(gone.length).toBeGreaterThan(0);
    expect([...dropped].some(isUnder)).toBe(true);
  });

  it('the ground\'s painter lays it so on a ground that carries the Courtyard\'s legal ground, and lays every other ground as before', { timeout: SUMS_MS }, () => {
    const laid = (item: WorldItem): string[] => {
      const out: string[] = [];
      const sink = { add: () => undefined, picture: (frame: string, x: number, y: number, sx: number, sy: number, rot: number, _tint: number, alpha: number) => void out.push(key({ frame, x, y, sx, sy, rot, alpha })), quality: 'high' } as unknown as WorldSink;
      paintGround(item, sink);
      return out;
    };
    const item = { kind: 'ground', id: 0, x: box.cx, y: box.cy, x2: box.w, y2: box.h, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look: '', form: '', t: 0, value: 0, flags: 0 } as WorldItem;
    expect(laid({ ...item, bounds })).toEqual(floor(box.cx, box.cy, box.w, box.h, 'high', undefined, feet).map(key));
    expect(laid(item)).toEqual(floor(box.cx, box.cy, box.w, box.h, 'high').map(key));
    const deck = { x0: null, y0: bounds.y0, x1: null, y1: bounds.y1 };
    expect(laid({ ...item, bounds: deck })).toEqual(floor(box.cx, box.cy, box.w, box.h, 'high', { y0: bounds.y0!, y1: bounds.y1! }).map(key));
  });
});
