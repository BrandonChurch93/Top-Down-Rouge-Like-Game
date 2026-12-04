// A pack of twelve with a ring and a lane through it, for the question of BUILD-56 point 2 (the lead's mail
// of Dec 4, 2026, 11:07 AM MT: "a sheet: a ring and a lane through a pack of 12, free and held, on the
// palest and the darkest floor"). The places alone, read by the dev page (pack.ts) and by the test that
// holds the answer (tests/world/marks/ice.test.ts): both ask of the same pack.
//
// PICKS, all the sheet's own and none a number of the game (no line of the plan lays a pack out: the rules
// part no two bodies, so a pack's bodies stand where their moves leave them): the twelve stand in three rows
// of four, every other row set half a place aside, their middles so many of the body's own radius apart
// that floor is seen between two free bodies. To undo: any other layout; the measure is made on the stills.
import { settingNumber } from '../../../data/index';

export const PACK = {
  /** The lead's count. */
  bodies: 12,
  across: 4,
  /** Two neighbours' middles: this many of the body's radius apart along a row, and row from row. */
  apart: 4.5,
  rows: 3.5,
  /** The ring through the pack: its two radii, in places of a row. */
  ring: [0.9, 1.45],
  /** The lane through it: half its width in places of a row, and how far past the pack's corner bodies its ends lie. */
  lane: 0.3,
  past: 0.8,
  /** Where the two packs stand from the rider: this share of the window's longer side, either way. */
  aside: 0.27,
} as const;

/** The body radius of the pack's body (a Gargoyle Hound is a Light body: src/data, by its name). */
export function packRadius(): number {
  return settingNumber('enemy_light_body_radius_L');
}

/** The twelve places about (cx, cy), row by row from the far row to the near. */
export function packPlaces(cx: number, cy: number, r: number = packRadius()): { x: number; y: number }[] {
  const dx = PACK.apart * r;
  const dy = PACK.rows * r;
  const rows = PACK.bodies / PACK.across;
  const out: { x: number; y: number }[] = [];
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < PACK.across; i++) {
      const aside = (j % 2 === 0 ? -1 : 1) * dx / 4;
      out.push({ x: cx + (i - (PACK.across - 1) / 2) * dx + aside, y: cy + (j - (rows - 1) / 2) * dy });
    }
  }
  return out;
}

/** The ring through the pack at (cx, cy): its middle and its two radii in L. */
export function packRing(cx: number, cy: number, r: number = packRadius()): { x: number; y: number; rInner: number; rOuter: number } {
  const dx = PACK.apart * r;
  return { x: cx, y: cy, rInner: PACK.ring[0] * dx, rOuter: PACK.ring[1] * dx };
}

/** The lane through the pack at (cx, cy): from before its near left corner to past its far right one. */
export function packLane(cx: number, cy: number, r: number = packRadius()): { x0: number; y0: number; x1: number; y1: number; r: number } {
  const dx = PACK.apart * r;
  const dy = PACK.rows * r;
  const rows = PACK.bodies / PACK.across;
  const hx = ((PACK.across - 1) / 2 + PACK.past) * dx;
  const hy = ((rows - 1) / 2 + PACK.past) * dy;
  return { x0: cx - hx, y0: cy + hy, x1: cx + hx, y1: cy - hy, r: PACK.lane * dx };
}
