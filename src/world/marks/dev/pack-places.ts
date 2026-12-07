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
import { wedgeBuild } from '../shapes';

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

// A THIN PACK ON A MARK, for the cure's sheet (the lead's order of Dec 4, 2026, 3:55 PM MT: "a thin pack,
// three to five bodies on a mark, where the line crosses bodies that hide little").
//
// PICKS, all the sheet's own and none a number of the game (the order names a count of three to five and
// no layout): four Gargoyle Hounds on each of the pair page's two marks (the ring and the lane above), each
// body's place ON the mark's outer line AS PAINTED (the card's own line grown by `mark_paint_outset_L`, by
// its name: GAME-PLAN-settings.md section 3), so that the line laid again crosses every one of them: about
// the ring at even bearings from the first, along the lane on its two long sides by turns, at even steps
// between its ends. To undo: any other layout; what the sheet says it measures on the stills.
export const THIN = {
  /** Bodies on each mark: of the lead's three to five. */
  bodies: 4,
  /** The first body's bearing about the ring, in turns: an eighth, so that none stands straight above or beside. */
  first: 1 / 8,
} as const;

/** The places of the thin pack's bodies on the ring or on the lane about (cx, cy). */
export function thinPlaces(mark: 'ring' | 'lane', cx: number, cy: number, r: number = packRadius()): { x: number; y: number }[] {
  const out: { x: number; y: number }[] = [];
  const grown = settingNumber('mark_paint_outset_L');
  if (mark === 'ring') {
    const ring = packRing(cx, cy, r);
    for (let i = 0; i < THIN.bodies; i++) {
      const a = (THIN.first + i / THIN.bodies) * Math.PI * 2;
      out.push({ x: ring.x + Math.cos(a) * (ring.rOuter + grown), y: ring.y + Math.sin(a) * (ring.rOuter + grown) });
    }
    return out;
  }
  const lane = packLane(cx, cy, r);
  const dx = lane.x1 - lane.x0;
  const dy = lane.y1 - lane.y0;
  const long = Math.hypot(dx, dy);
  // The lane's way and the way across it, each of length one.
  const ux = dx / long;
  const uy = dy / long;
  for (let i = 0; i < THIN.bodies; i++) {
    const along = (i + 1) / (THIN.bodies + 1) * long;
    const side = i % 2 === 0 ? 1 : -1;
    out.push({ x: lane.x0 + ux * along - uy * (lane.r + grown) * side, y: lane.y0 + uy * along + ux * (lane.r + grown) * side });
  }
  return out;
}

// A HEALTH MARK ON THE LINE, for the still the lead's ruling of Dec 4, 2026, 4:34 PM MT owes with the cure
// ("a still where the line crosses a bar").
//
// PICKS, all the still's own and none a number of the game: one elite Gargoyle Hound straight under the
// ring's leftmost place on its outer line AS PAINTED, where the line runs up and down, so many of its own
// radius under it that its health mark stands on that stretch of the line (how far over a body its mark
// stands is the scene's own to say and is read nowhere here: the test holds that the line runs through the
// mark); and plain Gargoyle Hounds on the line along that stretch, each so many of the body's radius
// farther round the ring, so that the line is seen on bodies up to the mark from both sides.
// To undo: any other layout; what the still shows is measured on the still.
export const BAR = {
  /** Plain bodies along the line. */
  behind: 6,
  /** Two neighbours' middles: this many of the body's radius apart along the line. */
  apart: 1.2,
  /** The first plain body: this many such steps before the leftmost place (the others each a step farther up). */
  first: -2,
  /** The elite body: this many of its radius straight under the leftmost place. */
  under: 4,
} as const;

/** The places about the ring at (cx, cy): the elite body's, and the plain bodies' on the painted line. */
export function barPlaces(cx: number, cy: number, r: number = packRadius()): { elite: { x: number; y: number }; behind: { x: number; y: number }[] } {
  const ring = packRing(cx, cy, r);
  const line = ring.rOuter + settingNumber('mark_paint_outset_L');
  const behind: { x: number; y: number }[] = [];
  for (let k = 0; k < BAR.behind; k++) {
    // On the picture up is the lesser y: from the leftmost place the line climbs as the bearing grows.
    const a = Math.PI + (BAR.first + k) * BAR.apart * r / line;
    behind.push({ x: ring.x + Math.cos(a) * line, y: ring.y + Math.sin(a) * line });
  }
  return { elite: { x: ring.x - line, y: ring.y + BAR.under * r }, behind };
}

// A HOLED MARK UNDER BODIES, for the sheet addendum 029 rule 7 owes ("a holed mark wears the line on its
// outer edge and on the hole's edge alike: one sheet of it with your hand-in").
//
// PICKS, all the sheet's own and none a number of the game (the plan's one holed mark is a boss's, LA7-
// gloaming-glade.md l.53, "clipped at the stone ... and left unfilled behind it, in a strip", and no land
// with a pack lays it): the pair page's ring with a strip cut out of it, from the ring's middle outward
// past its outer line as painted, at the bearing midway between two bodies of the thin pack; the thin
// pack's bodies on the ring's outer line as painted, and one body more on each long side of the strip, in
// the middle of the ring's band, so that the outer edge's line and the hole's line each cross bodies.
// To undo: any other layout; what the sheet says it measures on the stills.
export const HOLED = {
  /** The strip's bearing from the ring's middle, in turns: midway between the thin pack's first body and its second. */
  bearing: THIN.first + 1 / (THIN.bodies + THIN.bodies),
  /** Half the strip's width, in the body's radius. */
  half: 1.25,
  /** How far past the ring's outer line as painted the strip ends, in the body's radius. */
  past: 2,
} as const;

/**
 * The strip cut out of the ring about (cx, cy): the two ends of its middle line and half its width, in L, as
 * the rules' box (`half`), and half the width of the floor that is SEEN bare (`seen`, HOLED.half): a mark
 * that hurts is painted grown and its hole drawn in by the paint's growth on every side (hole.ts, seenHole;
 * tests/world/marks/hole-hurt.test.ts), so the rules' box is laid wider than the sheet's strip by the growth
 * to each side, and the sheet's strip, with a body on each of its long sides, is what the picture shows.
 */
export function holedStrip(cx: number, cy: number, r: number = packRadius()): { x0: number; y0: number; x1: number; y1: number; half: number; seen: number } {
  const ring = packRing(cx, cy, r);
  const a = HOLED.bearing * Math.PI * 2;
  const grown = settingNumber('mark_paint_outset_L');
  const far = ring.rOuter + grown + grown + HOLED.past * r;
  return { x0: ring.x, y0: ring.y, x1: ring.x + Math.cos(a) * far, y1: ring.y + Math.sin(a) * far, half: HOLED.half * r + grown, seen: HOLED.half * r };
}

/** The places of the two bodies on the strip's long sides, in the middle of the ring's band. */
export function holedPlaces(cx: number, cy: number, r: number = packRadius()): { x: number; y: number }[] {
  const ring = packRing(cx, cy, r);
  const a = HOLED.bearing * Math.PI * 2;
  const mid = (ring.rInner + ring.rOuter) / 2;
  const half = HOLED.half * r;
  return [1, -1].map((side) => ({ x: ring.x + Math.cos(a) * mid - Math.sin(a) * half * side, y: ring.y + Math.sin(a) * mid + Math.cos(a) * half * side }));
}

// A CLOSING WEDGE WITH AN OPEN HOLE, for the sheet of its fill and its line (tests/world/marks/closing-hole.test.ts;
// the lead's order of Dec 6, 2026, 6:57 PM MT: "the closing wedge"). NO CARD OF THE GAME IS SUCH A BAND
// (tests/world/marks/fill-join.test.ts, its header): a stand-in of this page, hand-set.
//
// PICKS, all the page's own and none a number of the game: a band wider than a half turn about the place
// where the pack page's ring stands, its outer radius the ring's (packRing), its hole a count of the paint's
// growths (`mark_paint_outset_L`, by its name), so that its safe wedge is narrower than twice the growth at
// the hole and the hole stays open under the paint (shapes.ts, wedgeBuild: `closing`; islandOf). `half` is
// the band's half angle as a share of a half turn and `dir` its way as a share of a turn: geometry.
//   before   the hole ends before the foot of the grown apex: the island's point lies between the two
//   beyond   the hole ends beyond the foot: the closed part is the two corners' rounds alone
//   narrow   a narrow safe wedge and a wide hole: the island large, its point short
// A band whose safe wedge closes wholly under the paint is painted as a round (wedgeBuild: `round`) and is no
// case of this sheet: closingBand throws where a stand-in is not built `closing`.
export const CLOSING = {
  before: { half: 0.83, dir: 0.11, holes: 1.5 },
  beyond: { half: 0.67, dir: 0.02, holes: 1.1 },
  narrow: { half: 0.9, dir: 0.38, holes: 2.4 },
} as const;
export type ClosingWhich = keyof typeof CLOSING;

/** The stand-in band `which` about (cx, cy), as the rules' sector. */
export function closingBand(cx: number, cy: number, which: ClosingWhich, r: number = packRadius()): { x: number; y: number; rInner: number; rOuter: number; dir: number; halfAngle: number } {
  const c = CLOSING[which];
  const grown = settingNumber('mark_paint_outset_L');
  const band = { x: cx, y: cy, rInner: grown * c.holes, rOuter: packRing(cx, cy, r).rOuter, dir: c.dir * Math.PI * 2, halfAngle: c.half * Math.PI };
  const build = wedgeBuild({ r: band.rOuter, hole: band.rInner, half: band.halfAngle }, grown);
  if (build !== 'closing' || !(band.rInner > grown)) throw new Error(`The stand-in band "${which}" is built "${build}" under the paint, not as a closing wedge with an open hole`);
  return band;
}
