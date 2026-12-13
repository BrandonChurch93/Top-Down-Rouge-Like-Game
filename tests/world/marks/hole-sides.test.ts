// A CONE'S OWN SIDE IS OF THE CONE, AND A HOLE OF NO LENGTH HAS NO SIDE LINES (hole.ts, away and sideLines;
// the keeper's rows O2686 and O2699, the mutation sweep of src/world/marks/, a head a group: hole.ts, group 17).
// The file's own words: away, "How far a place lies outside a card's own shape, 0 inside it"; sideLines,
// "along each, inside the hole and flush with the side, `wide` across, wherever the side lies in the mark's
// paint". The sweep left three changed copies no test of the list failed on:
// - a place ON a cone's side counted as outside the cone: it then lies some 3e-17 L away and not 0, and a
//   side line asked with a paint grown by 0 ends before a side it should reach;
// - a hole of no length laid two lines of no length;
// - a hole of a length under 0 laid lines of a length under 0.
// No hole of the game has such a length (holeOf gives none: "a hole with no length or no width ... cuts
// nothing"); the lines are held here so that a caller with its own hole gets no shape of no ground.
import { describe, expect, it, vi } from 'vitest';
import { away, sideLines, type Hole } from '../../../src/world/marks/hole';
import type { Card, Lay } from '../../../src/world/marks/shapes';
import { READ_LIMIT_MS } from './limits';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: READ_LIMIT_MS });

/** The test's own: a quarter cone that looks along x, its sides along y; a disc; the line's width. */
const CONE: Card = { kind: 'wedge', x: 0, y: 0, r: 1, hole: 0, dir: 0, half: Math.PI / 2 };
const DISC_R = 5;
const DISC: Card = { kind: 'round', x: 0, y: 0, r: DISC_R, hole: 0 };
const LINE_WIDE = 0.1;
const HOLE_WIDE = 1;

type Box = { shape: string; x: number; y: number; sx: number; sy: number; rot: number };

function lines(hole: Hole, card: Card, grown = 0): Box[] {
  const out: Box[] = [];
  const lay: Lay = (shape, x, y, sx, sy, rot) => {
    out.push({ shape, x, y, sx, sy, rot });
  };
  sideLines(lay, hole, card, grown, LINE_WIDE);
  return out;
}

const along = (half: number): Hole => ({ x: 0, y: 0, ux: 1, uy: 0, half, wide: HOLE_WIDE });

describe('hole.ts, away: a cone\'s own side', () => {
  it('a place on the side of a cone, between its point and its rim, is 0 away: the side is of the cone', () => {
    // The place's turn about the point is the cone's half itself, number for number.
    expect(Math.atan2(0.5, 0)).toBe(CONE.half);
    expect(away(CONE, 0, 0.5)).toBe(0);
    expect(away(CONE, 0, -0.5)).toBe(0);
    expect(away(CONE, 0, 1)).toBe(0);
  });

  it('the test\'s ground: beyond the rim on that side, and beside the side, a place is as far as it lies off', () => {
    expect(away(CONE, 0, 2)).toBeCloseTo(1, 12);
    expect(away(CONE, -0.25, 0.5)).toBeCloseTo(0.25, 12);
    expect(away(CONE, 0.25, 0.5)).toBe(0);
  });
});

describe('hole.ts, sideLines: a hole with no length to lay a line along', () => {
  it('the test\'s ground: a hole across a disc lays one line a side, as long as the side lies in the disc', () => {
    const got = lines(along(10), DISC);
    expect(got).toHaveLength(2);
    // The side lies 1 L off the middle: in the disc for twice the root of 24.
    const chord = 2 * Math.sqrt(DISC_R * DISC_R - HOLE_WIDE * HOLE_WIDE);
    for (const b of got) {
      expect(b.shape).toBe('box');
      expect(b.sx).toBeCloseTo(chord, 4);
      expect(b.sy).toBe(LINE_WIDE);
      expect(b.x).toBeCloseTo(0, 4);
      expect(Math.abs(b.y)).toBeCloseTo(HOLE_WIDE - LINE_WIDE / 2, 12);
    }
  });

  it('a hole of no length that lies in the paint lays no line', () => {
    expect(away(DISC, 0, HOLE_WIDE)).toBe(0);
    expect(lines(along(0), DISC)).toEqual([]);
  });

  it('a hole of a length under 0 lays no line, across the paint and wholly within it', () => {
    expect(lines(along(-10), DISC)).toEqual([]);
    expect(lines(along(-1), DISC)).toEqual([]);
  });
});
