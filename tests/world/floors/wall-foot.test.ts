// THE WALL AND ITS FOOT (the lead's ruling of Dec 4, 2026, 1:25 PM MT, on the measure of 1:09 PM: "make.py cuts
// each piece at its face line into WALL and FOOT; a second painter of yours lays the feet and the small things;
// the scene lists them UNDER the marks with the floor's paint (R116); the wall's painter then lays 0 px inside
// the ground's bounds, opaque or shaded, on every side and gate, in the four windows, held by a test, red
// first"). The scene lists the map's walls and gates after the marks and under every body (R99): what a wall's
// picture lays inside the legal ground covers a mark there.
// HELD HERE BY THE BOXES, which is more than by the px of four windows: every picture and every box the wall's
// and the gates' painters lay ends on the bound or before it, so no px of any window lies inside, whatever its
// alpha. The pieces are the part's own as its folder holds them (walled.ts, partPack), not the land's pack: this
// test does not wait for the pack. No size of the game is typed here.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { WALL_LOOK } from '../../../src/world/floors/look';
import { registerSolids, unregisterSolids } from '../../../src/world/floors/solids';
import * as walls from '../../../src/world/floors/walls';
import { WALLS_PART, gatePainter, sideOf, wallPainter } from '../../../src/world/floors/walls';
import { lookFor } from '../../../src/world/index';
import type { WorldPainter } from '../../../src/contracts/world';
import { drop, hold } from '../../../src/world/sheets/pack';
import { READ_MS } from './limits';
import { boxOf, gate, inside, land1, partPack, sinkOf, wall, type Laid } from './walled';

const ROOT = join(import.meta.dirname, '..', '..', '..');
/** Sums of L: what two sums of the same lengths may differ by. */
const EPS = 1e-9;
/** The names this rev adds to walls.ts, read so that the file stands (and is red) on a tree without them. */
const NEW = walls as unknown as { MAP_WALL_FOOT?: string; FOOT_FRAMES?: { foot: string; side: string }; wallFootPainter?: (part: string, hand: { side: typeof sideOf }) => WorldPainter };

function laidBy(what: 'wall' | 'foot'): { laid: Laid[]; ppl: number } {
  const pack = partPack();
  const { deep, width, maps } = land1();
  const laid: Laid[] = [];
  hold(pack as never);
  try {
    if (what === 'wall') {
      const paint = wallPainter(WALLS_PART, { side: sideOf });
      const gates = gatePainter(WALLS_PART);
      for (const m of maps) {
        for (const [side, from, to] of m.walls) paint(wall(side, m.b, deep, from, to), sinkOf(laid, m.name, side, 'the wall\'s painter'));
        for (const [name, side, at] of m.gates) gates(gate(side, m.b, at, deep / 2, width), sinkOf(laid, m.name, name, 'the gate\'s painter'));
      }
    } else {
      const paint = NEW.wallFootPainter!(WALLS_PART, { side: sideOf });
      for (const m of maps) for (const [side, from, to] of m.walls) paint(wall(side, m.b, deep, from, to, NEW.MAP_WALL_FOOT), sinkOf(laid, m.name, side, 'the foot\'s painter'));
    }
  } finally { drop(pack as never); }
  // The gates where no run paints them: the coded opening.
  if (what === 'wall') {
    const coded = gatePainter('no-such-part');
    for (const m of maps) for (const [name, side, at] of m.gates) coded(gate(side, m.b, at, deep / 2, width), sinkOf(laid, m.name, `${name}, coded`, 'the gate\'s painter, no run in the pack'));
  }
  return { laid, ppl: pack.pxPerL };
}
const boundsOf = (name: string) => land1().maps.find((m) => m.name === name)!.b;

describe('the map wall and its foot', () => {
  it('the wall\'s and the gates\' painters lay NOTHING inside the legal ground: every picture and every box ends on the bound or before it, on every side and gate of land 1\'s two walled shapes', { timeout: READ_MS }, () => {
    const { laid } = laidBy('wall');
    expect(laid.filter((l) => l.kind === 'picture' && l.frame.startsWith(`${WALLS_PART}/`)).length).toBeGreaterThan(0);
    const bad = laid.filter((l) => { const [ox, oy] = inside(l, boundsOf(l.map)); return ox > EPS && oy > EPS; })
      .map((l) => { const [ox, oy] = inside(l, boundsOf(l.map)); return `${l.map}, ${l.of}: ${l.kind} ${l.frame} lies ${Math.min(ox, oy).toFixed(4)} L inside`; });
    expect(bad).toEqual([]);
    // Each side of each shape is laid from the part's own pieces (a wall with no picture would pass idly).
    for (const m of land1().maps) for (const [side] of m.walls) expect(laid.some((l) => l.map === m.name && l.of === side && l.frame.startsWith(`${WALLS_PART}/`)), `${m.name}, ${side}`).toBe(true);
  });

  it('the foot\'s painter lays each piece\'s foot on the face line where its wall ends, and the floor\'s small things wholly on the ground', { timeout: READ_MS }, () => {
    expect(typeof NEW.wallFootPainter, 'walls.ts has no wallFootPainter').toBe('function');
    const { foot } = NEW.FOOT_FRAMES!;
    const w = laidBy('wall').laid, { laid: f, ppl } = laidBy('foot');
    const part = JSON.parse(readFileSync(join(ROOT, 'assets-src', WALLS_PART, 'part.json'), 'utf8')) as { frames: { name: string; from: string }[] };
    const feet = part.frames.filter((p) => p.name.endsWith(foot));
    expect(feet.length).toBeGreaterThan(0);
    // Every foot of the part is laid, and comes from the take its wall comes from.
    for (const p of feet) {
      expect(f.some((l) => l.frame === `${WALLS_PART}/${p.name}`), p.name).toBe(true);
      expect(p.from).toBe(part.frames.find((q) => q.name === p.name.slice(0, -foot.length))!.from);
    }
    // No box, no dusk, nothing of the wall's own: feet and the floor's small things alone.
    expect(f.filter((l) => l.kind === 'box')).toEqual([]);
    expect(f.filter((l) => l.frame.startsWith(`${WALLS_PART}/`) && !l.frame.endsWith(foot))).toEqual([]);
    const tufts = f.filter((l) => !l.frame.startsWith(`${WALLS_PART}/`));
    expect(tufts.length).toBeGreaterThan(0);
    for (const l of f) {
      const b = boundsOf(l.map);
      const [left, top, right, bottom] = boxOf(l);
      const side = l.of as 'x0' | 'x1' | 'y0' | 'y1';
      const face = b[side]!;
      // How far it lies PAST the face (out of the ground), and whether it begins there.
      const past = side === 'y0' ? face - top : side === 'y1' ? bottom - face : side === 'x0' ? face - left : right - face;
      if (l.frame.startsWith(`${WALLS_PART}/`)) {
        // A foot begins on the face line (a corner's may begin a part of one px before it: its anchor lies mid px).
        expect(past, `${l.map} ${side} ${l.frame}`).toBeGreaterThanOrEqual(-EPS);
        expect(past, `${l.map} ${side} ${l.frame}`).toBeLessThan(1 / ppl);
        // Its wall's piece is laid at the same place along the wall, as long, and ends on the same line.
        const mine = l.frame.slice(0, -foot.length);
        const along = side === 'y0' || side === 'y1';
        const twin = w.find((p) => p.map === l.map && p.of === l.of && p.frame === mine && (mine.includes('corner') || Math.abs((along ? p.x : p.y) - (along ? l.x : l.y)) < EPS));
        expect(twin, `${l.map} ${side} ${l.frame}: its wall`).toBeDefined();
        if (!mine.includes('corner')) expect(along ? twin!.sx : twin!.sy).toBeCloseTo(along ? l.sx : l.sy, 9);
      } else {
        // A small thing of the floor: wholly on the ground's side of the face (the wall, laid later, cuts nothing of it).
        expect(past, `${l.map} ${side} ${l.frame}`).toBeLessThanOrEqual(EPS);
      }
    }
    // The small things lie where they lay before the cut along the wall: as many, each side (the look's own share).
    expect(WALL_LOOK.tuft.inShare).toBeGreaterThanOrEqual(1 / 2);
  });

  it('stands in the register for a wall\'s item of the form `foot`; the wall\'s item as the scene lists it keeps the wall\'s painter', { timeout: READ_MS }, () => {
    expect(typeof NEW.MAP_WALL_FOOT, 'walls.ts has no MAP_WALL_FOOT').toBe('string');
    const pack = partPack();
    const { deep, maps } = land1();
    const m = maps[0]!;
    hold(pack as never); registerSolids();
    try {
      const a: Laid[] = [], b: Laid[] = [];
      const [side, from, to] = m.walls[1]!;
      lookFor('solid', 'wall', '')!(wall(side, m.b, deep, from, to), sinkOf(a, m.name, side, 'the register, the wall'));
      lookFor('solid', 'wall', NEW.MAP_WALL_FOOT!)!(wall(side, m.b, deep, from, to, NEW.MAP_WALL_FOOT), sinkOf(b, m.name, side, 'the register, the foot'));
      expect(a.some((l) => l.kind === 'box')).toBe(true);
      expect(a.some((l) => l.frame.endsWith(NEW.FOOT_FRAMES!.foot))).toBe(false);
      expect(b.length).toBeGreaterThan(0);
      expect(b.every((l) => l.kind === 'picture')).toBe(true);
      expect(b.some((l) => l.frame.endsWith(NEW.FOOT_FRAMES!.foot))).toBe(true);
      // A wall of the field (no legal ground on it) has no foot of the map's.
      const none: Laid[] = [];
      lookFor('solid', 'wall', NEW.MAP_WALL_FOOT!)!({ ...wall(side, m.b, deep, from, to, NEW.MAP_WALL_FOOT), bounds: undefined } as never, sinkOf(none, m.name, side, 'the register, a field\'s wall'));
      expect(none).toEqual([]);
    } finally { unregisterSolids(); drop(pack as never); }
    expect(lookFor('solid', 'wall', NEW.MAP_WALL_FOOT!)).toBeNull();
  });

  it('make.py cut each piece on its face line and changed no px: make.json says which, and how each pair joins', { timeout: READ_MS }, () => {
    const facts = JSON.parse(readFileSync(join(ROOT, 'assets-src', WALLS_PART, 'make.json'), 'utf8')) as { feet?: Record<string, { wall_px: number[]; foot_px: number[]; joined_equal: boolean }> };
    expect(facts.feet, 'make.json has no `feet`').toBeDefined();
    const names = Object.keys(facts.feet!);
    for (const run of ['run_top_0', 'run_left_0', 'run_right_0', 'rail_top_0', 'corner_ul', 'corner_ur']) expect(names, run).toContain(run);
    for (const [name, f] of Object.entries(facts.feet!)) expect(f.joined_equal, name).toBe(true);
  });
});
