// A pack of twelve with a ring and a lane through it, for the question of BUILD-56 point 2 (the lead's mail
// of Dec 4, 2026, 11:07 AM MT: "a sheet: a ring and a lane through a pack of 12, free and held, on the
// palest and the darkest floor"). The places alone, read by the dev page (pack.ts) and by the test that
// holds the answer (tests/world/marks/ice.test.ts): both ask of the same pack.
//
// PICKS, all the sheet's own and none a number of the game (no line of the plan lays a pack out: the rules
// part no two bodies, so a pack's bodies stand where their moves leave them): the twelve stand in three rows
// of four, every other row set half a place aside, their middles so many of the body's own radius apart
// that floor is seen between two free bodies. To undo: any other layout; the measure is made on the stills.
import { enemyAttackNumber, settingNumber } from '../../../data/index';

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

// THE DENSEST PACK AND THE SMALLEST MARK (the manager's BUILD-57, 7 (a), work/manager/BUILD-57.md l.43: "No
// mark is hidden whole by held bodies: the smallest mark of the land under the densest pack the cap allows
// is on the sheet").
//
// The densest pack: the land's smallest body, the Fodder (la1's Boar Raider, work/PHASE-1-MAP.md, 1.3), as
// near to one another as the rules leave two bodies: "soft repulsion keeps enemy centres at least
// `enemy_sep_factor = 0.90` times `(body_rA + body_rB)` apart" (game-plan/BALANCE-feel.md l.248). No floor
// is packed closer than rows of that way set half a place aside (each body touched by six), so that is the
// layout, and as many bodies as the window's cap (`cap_phone`, `cap_ipad`, `cap_computer`, by name).
//
// The smallest mark of la1: the Cone of the elite Boar Raider's Raking Pair, the Hook's own ("Each cut is a
// stationary 0.75 L, 55-degree Cone", game-plan/ENEMIES-behaviours.md l.95; a regular's Hook lays no mark,
// l.81), its reach and its angle read from the data by name. The other marks of the land are larger by the
// plan's words: the Crossing Pair's lane "1.50 L long by 0.52 L wide" (l.133, l.142), and the cards of the
// captain, the giant and the Ogre are an elite's, a giant's and a boss's (UNKNOWN by measure: none of
// those is compared by a test; their sizes were read by eye in the plan).
//
// PICKS of the sheet: the cone points up the screen, and it lies with the middle of its reach on the
// pack's middle (so bodies stand all about it); no body stands at its point (the pair's packs have no
// owner either). To undo: any other way or place; the measure is made on the stills.

/** The card whose Cone is the smallest mark of la1. */
export const SMALLEST = 'Raking Pair, elite Swarmer' as const;

/** The caps of bodies by window, by the names of their settings (game-plan/BALANCE.md, the cap's row). */
export type CapName = 'cap_phone' | 'cap_ipad' | 'cap_computer';

/** The body radius of the densest pack's body (a Boar Raider is a Fodder body: src/data, by its name). */
export function denseRadius(): number {
  return settingNumber('enemy_fodder_body_radius_L');
}

/** The least way between two middles the separation leaves (BALANCE-feel.md l.248). */
export function denseApart(r: number = denseRadius()): number {
  return settingNumber('enemy_sep_factor') * (r + r);
}

/** The `count` places of the densest pack about (cx, cy): the nearest of the packed rows, nearest first. */
export function densePlaces(cx: number, cy: number, count: number, apart: number = denseApart()): { x: number; y: number }[] {
  // The height of a triangle of three touching bodies, in ways: geometry, no number of the game.
  const rowWay = Math.sqrt(3) / 2;
  const reach = Math.ceil(Math.sqrt(count)) + 1;
  const all: { x: number; y: number; d: number; j: number; i: number }[] = [];
  for (let j = -reach; j <= reach; j++) {
    for (let i = -reach; i <= reach; i++) {
      const x = (i + (j % 2 === 0 ? 0 : 1 / 2)) * apart;
      const y = j * rowWay * apart;
      all.push({ x, y, d: x * x + y * y, j, i });
    }
  }
  all.sort((a, b) => a.d - b.d || a.j - b.j || a.i - b.i);
  return all.slice(0, count).map((p) => ({ x: cx + p.x, y: cy + p.y }));
}

/** The smallest mark about (cx, cy): the card's Cone, pointing up the screen, the middle of its reach there. */
export function denseCone(cx: number, cy: number): { x: number; y: number; rInner: number; rOuter: number; dir: number; halfAngle: number } {
  const reach = enemyAttackNumber(SMALLEST, 'reach_L');
  // Degrees to radians: a unit of angle, no number of the game.
  const halfAngle = (enemyAttackNumber(SMALLEST, 'cone_deg') * Math.PI) / 180 / 2;
  return { x: cx, y: cy + reach / 2, rInner: 0, rOuter: reach, dir: -Math.PI / 2, halfAngle };
}
