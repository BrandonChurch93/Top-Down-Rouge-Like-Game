// How far the pack looks for a walker's stride (the lead's YES of Dec 5, 2026, 11:09 AM MT, "THE SECOND CURE
// (the reach by the walkers own radius): YES as you pick, T49 after the ridge, with its red-first count and
// the stored rides as judge"). src/sim/enemies/pack.ts, packStep: a stride reads the bodies within the
// distance the walker keeps to a body, and two strides more. The grid's cell is the widest pair's distance
// (two of the widest radius, by enemy_sep_factor); the walk looked one such cell and two strides to each
// side, as if the walker were the widest body itself. A narrower walker keeps a shorter distance to every
// body: (its radius + the widest radius) by the factor is the farthest any body can be and still be read.
// The count held here is of cells looked up, not a clock. No rule moves: a cell left out held no body the
// stride could read, which the second test holds body by body, and the stored rides hold bit for bit
// (npm run replay).
// No number of the game is typed here: the radii are the rosters', the factor and the stride the data's.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import type { DataId, Enemy, Vec } from '../../../src/sim/contract/index';
import { bodyDef, bodyId, gaitSpeed } from '../../../src/sim/enemies/bodies';
import { openPack, packStep } from '../../../src/sim/enemies/pack';
import type { Pack } from '../../../src/sim/enemies/pack';
import { RIDE_LIMIT_MS, makeBed } from './driver';
import type { Bed } from './driver';

const FACTOR = settingNumber('enemy_sep_factor');

const probe = makeBed();
/** Every regular body of the rosters with its radius. */
const BODIES: { id: DataId; radius: number; swarmer: boolean }[] = probe.data.tables.rosters.flatMap((land) => land.bodies.map((b) => {
  const id = bodyId(probe.data, land.code, b.name);
  return { id, radius: bodyDef(probe.data, id, 'regular').radius, swarmer: b.fields['Behaviour']?.raw === 'Swarmer' };
}));
/** The widest regular body of the rosters, and the narrowest Swarmer. */
const WIDE = BODIES.reduce((a, b) => (b.radius > a.radius ? b : a));
const NARROW = BODIES.filter((b) => b.swarmer).reduce((a, b) => (b.radius < a.radius ? b : a));
const STRIDE = gaitSpeed(probe.data, bodyDef(probe.data, NARROW.id, 'regular').gait) / probe.data.stepHz;
const FAR = STRIDE + STRIDE;
/** The grid's cell where the widest body stands in the crowd. */
const CELL = WIDE.radius * 2 * FACTOR;
/** The farthest a body can be from the end of the narrow walker's stride, on one axis, and still be read. */
const REACH = (NARROW.radius + WIDE.radius) * FACTOR + FAR;

/** The cells a square of `reach` round `to` lies in. */
function cellsOf(to: Vec, reach: number): number {
  const span = (v: number) => Math.floor((v + reach) / CELL) - Math.floor((v - reach) / CELL) + 1;
  return span(to.x) * span(to.y);
}

/** One stride of the body at 0 of `all`, with the cells the pack looked up and the bodies it found in them. */
function stride(bed: Bed, all: Enemy[], was: Vec, to: Vec): { at: Vec; cells: number; found: Set<number> } {
  const pack: Pack = openPack(bed.ctx, all);
  expect(pack.cell).toBe(CELL);
  const real = pack.grid.get.bind(pack.grid);
  let cells = 0;
  const found = new Set<number>();
  pack.grid.get = (key) => {
    cells += 1;
    const list = real(key);
    for (const j of list ?? []) found.add(j);
    return list;
  };
  pack.now = 0;
  const at = packStep(pack, was, to, [], null, { x: 1, y: 0 });
  return { at, cells, found };
}

describe('how far the pack looks for a stride', () => {
  it('looks up the cells the walker\'s own distance to the widest body reaches, not the widest pair\'s', { timeout: RIDE_LIMIT_MS }, () => {
    // The data tells the two apart: the narrow walker's reach is under one cell, the widest pair's over it.
    expect(NARROW.radius).toBeLessThan(WIDE.radius);
    expect(REACH).toBeLessThan(CELL);
    const bed = makeBed();
    // The stride ends on a corner of four cells, where the old look took the most.
    const to = { x: 0, y: 0 };
    const was = { x: STRIDE, y: 0 };
    const walker = bed.put(NARROW.id, 'regular', was);
    // The widest body, far off: it sets the cell and is read by no stride here.
    const wide = bed.put(WIDE.id, 'regular', { x: CELL * CELL + CELL, y: CELL * CELL + CELL });
    const got = stride(bed, [walker, wide], was, to);
    expect(got.at).toBe(to);
    expect(cellsOf(to, REACH)).toBeLessThan(cellsOf(to, CELL + FAR));
    expect(got.cells).toBe(cellsOf(to, REACH));
  });

  it('misses no body the stride can read: every body within the walker\'s distance to it and two strides is in a cell looked up', { timeout: RIDE_LIMIT_MS }, () => {
    const bed = makeBed();
    const was = { x: STRIDE, y: 0 };
    const walker = bed.put(NARROW.id, 'regular', was);
    // A lattice of bodies round the walker, a narrow and the widest by turns, out past the old look.
    const edge = Math.ceil((CELL + FAR + CELL) / NARROW.radius);
    const all: Enemy[] = [walker];
    for (let a = -edge; a <= edge; a++) {
      for (let b = -edge; b <= edge; b++) {
        const body = (a + b) % 2 === 0 ? NARROW : WIDE;
        all.push(bed.put(body.id, 'regular', { x: a * NARROW.radius, y: b * NARROW.radius }));
      }
    }
    // The stride's end at each place of a lattice finer than the cell, across one whole cell.
    const fine = Math.ceil(CELL / STRIDE);
    let read = 0;
    const missed: string[] = [];
    for (let a = 0; a <= fine; a++) {
      for (let b = 0; b <= fine; b++) {
        const to = { x: (a / fine) * CELL, y: (b / fine) * CELL };
        const from = { x: to.x + STRIDE, y: to.y };
        walker.pos.x = from.x;
        walker.pos.y = from.y;
        const got = stride(bed, all, from, to);
        for (let j = 1; j < all.length; j++) {
          const o = all[j]!;
          const near = (walker.radius + o.radius) * FACTOR + FAR;
          if (Math.abs(to.x - o.pos.x) >= near || Math.abs(to.y - o.pos.y) >= near) continue;
          read += 1;
          if (!got.found.has(j)) missed.push(`the body ${j} at ${o.pos.x}, ${o.pos.y} for a stride to ${to.x}, ${to.y}`);
        }
      }
    }
    expect(missed).toEqual([]);
    expect(read).toBeGreaterThan(all.length);
  });
});
