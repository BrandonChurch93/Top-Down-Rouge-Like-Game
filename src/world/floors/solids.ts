// The painter of the three solid props of land 1 (game-plan/BALANCE-feel.md l.316 to l.318; work/SAMPLE-MAP.md
// 3.2, P10): a broken pillar, a standing stone or a stump for a Small solid, a round tower's ruin or a mound
// of rubble for a Medium one, a run of ruined wall for a Long one. One solid is one painted picture over the
// plan's contact shadow, with its ground pivot on the place the rules hold. Which of a class's pictures a
// solid wears is read from its id, so it never changes; a wall wears the picture painted nearest the way its
// spine runs, turned by what is left. It reads the item and the moment and changes nothing; it keeps nothing
// between two pictures.
import type { WorldItem, WorldPainter, WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { settingNumber } from '../../data/settings';
import { ANY, frameInfo, paint, register, unregister } from '../index';
import { PILLAR_SHADOW, SOLID_SHADOW, WALL_LOOK } from './look';
import made from './solids.json';
import { shadowOf } from './things';
import { MAP_GATE_CLASS, MAP_WALL_CLASS, MAP_WALL_FOOT, groundOf, mapGate, mapWall, mapWallFoot, sideOf, wallFootPainter, wallPainter } from './walls';

/** One row of solids.json (assets-src/floor-la1/solids.py). */
export interface SolidRow {
  readonly frame: string;
  /** The class of the rules: small, medium, long. */
  readonly class: string;
  /** How wide (a wall: how long) its painted body is, in L: the rules' own size. */
  readonly bodyL: number;
  /** A wall: the way it was painted to run, an angle of the screen in degrees (x to the right, y down), 0 to 180. */
  readonly angleDeg?: number;
}

export const SOLIDS: readonly SolidRow[] = made.solids;
export const SOLIDS_PACK: string = made.pack;
export const SOLID_CLASSES_PAINTED: readonly string[] = [...new Set(SOLIDS.map((s) => s.class))];

const WHITE = 0xffffff;
const HALF_TURN = Math.PI;
const DEG = Math.PI / 180;

/** A wall as it can be laid: a painted frame, mirrored or not, and the way it then runs (radians, 0 to a half turn). */
interface Way { readonly row: SolidRow; readonly mirror: boolean; readonly angle: number }

/** Every way a class's walls can be laid: each painted frame as it is, and mirrored left to right. */
function waysOf(rows: readonly SolidRow[]): readonly Way[] {
  const ways: Way[] = [];
  for (const row of rows) {
    const a = (row.angleDeg ?? 0) * DEG;
    ways.push({ row, mirror: false, angle: a });
    ways.push({ row, mirror: true, angle: HALF_TURN - a });
  }
  return ways;
}

/** How far `to` lies from `from` round the half turn, in radians, from minus a quarter turn to a quarter turn. */
export function turnBetween(from: number, to: number): number {
  const d = (to - from) % HALF_TURN;
  const half = HALF_TURN / 2;
  return d > half ? d - HALF_TURN : d < -half ? d + HALF_TURN : d;
}

/** The way to lay a wall whose spine runs at `angle` (radians): the nearest painted way and the turn left over. */
export function wayFor(ways: readonly Way[], angle: number): { way: Way; turn: number } {
  let best = ways[0]!;
  let turn = turnBetween(best.angle, angle);
  for (const w of ways) {
    const t = turnBetween(w.angle, angle);
    if (Math.abs(t) < Math.abs(turn)) { best = w; turn = t; }
  }
  return { way: best, turn };
}

/**
 * How much of a solid is left: 1 while it stands. Addendum 009 (kit/addenda/009-a-lords-ring.md, rule 3): a
 * solid that a lord's lock cleared carries `clearedAt` and is listed by the scene for the length of its
 * leaving, with `t` the share of that leaving that is spent (src/contracts/world.ts; the length is the
 * scene's, no time is typed here). It sinks to its foot and fades by that share; 0: it is not drawn. No
 * flash, no ring, no burst, no colour of danger, no new picture.
 */
export function leftOf(item: WorldItem): number {
  if (item.clearedAt === undefined) return 1;
  return item.t <= 0 ? 1 : item.t >= 1 ? 0 : 1 - item.t;
}

/** The class of a Walled Courtyard's pillar (src/sim/contract/types.ts, SolidClass): its shadow has a width of its own (look.ts, PILLAR_SHADOW) and is laid with the ground (pillarShadows). */
const PILLAR_CLASS = 'pillar';

/**
 * THE PILLARS' SHADOWS, FOR THE GROUND'S PAINTER (index.ts, paintGround; the lead's ruling of Dec 7, 2026,
 * 10:39 AM MT: the width of look.ts, PILLAR_SHADOW, on the condition that a danger mark across the shadow
 * "must not be dimmed by it"). A standing solid is listed among the bodies (src/scenes/level/kinds.ts,
 * STANDING_SOLIDS), over every mark, and all its painter lays goes with it; so the pillar's painter lays no
 * shadow, and the ground lays one at each of the Courtyard's feet (layout.ts, feetOf: the plan's pinned
 * places in the rules' order, a pillar's id its number there; the rules never take a pillar from the field,
 * src/sim/field/solids.ts, courtyardSolids), under every mark and every body. A foot wears the body of the
 * row its pillar wears (painterOf: the row of its id). A foot whose shadow lies wholly outside the ground's
 * item (its middle and its two sides) is not laid.
 */
export function pillarShadows(sink: WorldSink, feet: readonly { readonly x: number; readonly y: number }[], x: number, y: number, w: number, h: number, keep = false): void {
  const rows = SOLIDS.filter((r) => r.class === PILLAR_CLASS);
  if (rows.length === 0) return;
  for (let id = 0; id < feet.length; id++) {
    const f = feet[id]!;
    const bodyL = rows[id % rows.length]!.bodyL;
    const reach = 0.5 * bodyL * PILLAR_SHADOW.wide;
    if (Math.abs(f.x - x) > w / 2 + reach || Math.abs(f.y - y) > h / 2 + reach) continue;
    shadowOf(sink, f.x, f.y, bodyL, PILLAR_SHADOW.wide);
    // The Keep's three square plinths stop .32–.33 L below their pivot.
    // Ground the remaining solid toe under the Ram lane, never over it.
    if (keep && frameInfo(rows[id % rows.length]!.frame) && frameInfo('floor-la1/solid_medium_rubble')) {
      const r = settingNumber('prop_small_radius_L');
      keepPlinth(sink, f.x, f.y, r);
      sink.picture('floor-la1/solid_medium_rubble', f.x, f.y + .44*r, 1.82*r, 1.08*r, 0, 0xdbc9ab, 1, .5, .5);
    }
  }
}

/**
 * THE FOOT OF A STANDING STONE (the lead's ruling of Dec 7, 2026, 3:00 PM MT, (5): "the same cure for the
 * standing stones and the fallen block: the grounds painter lays those shadows flat with the ground and the
 * solids painters lay none; red first; no width changes and no new picture"; his order of 4:05 PM MT). A
 * standing solid is listed among the bodies (src/scenes/level/kinds.ts, STANDING_SOLIDS), over every danger
 * mark, and all its painter lays goes with it: a shadow laid in the stone's own call lies over a mark across
 * it. The scene lists a solid of these classes once more with this form, after the ground and before the
 * danger marks, where a painter of its own answers for it (src/scenes/level/wall-foot.ts, STONE_FOOT_FORM and
 * STONE_FOOT_CLASSES: the same word and the same classes, held by tests/world/floors/solids.test.ts), and a
 * cleared stone's foot for as long as the stone's own item, with the same `clearedAt` and `t`. So the stone's
 * painter lays the stone ALONE and its foot's painter lays the shadow: the same oval on the same place, as
 * wide as before (look.ts, SOLID_SHADOW), along a wall's spine, by the share of a leaving stone that is left.
 * The pillar is not among them: its shadow is the ground's to lay (pillarShadows).
 */
export const STONE_FOOT = MAP_WALL_FOOT;
export const STONE_FOOT_CLASSES: readonly string[] = ['small', 'medium', 'long'];

/** The row a solid wears, and how: mirrored, turned from its painting by `rot`, its spine running `spin`. One reading for the stone and for its foot. */
function wornOf(rows: readonly SolidRow[]): (item: WorldItem) => { row: SolidRow; mirror: boolean; rot: number; spin: number } {
  const ways = waysOf(rows);
  const walls = rows.some((r) => r.angleDeg !== undefined);
  return (item: WorldItem) => {
    if (!walls) return { row: rows[item.id % rows.length]!, mirror: false, rot: 0, spin: 0 };
    const spin = Math.atan2(item.y2, item.x2);
    const laid = wayFor(ways, spin);
    return { row: laid.way.row, mirror: laid.way.mirror, rot: laid.turn, spin };
  };
}

// The fallen trunk's hollow end and high bark leave walkable-looking
// ground along the near side. Root it below the marks, not over them.
function logFoot(item: WorldItem, sink: WorldSink, spin: number, left: number): void {
  const { x, y, x2: hx, y2: hy, size } = item;
  const span = 2 * Math.hypot(hx, hy);
  function layer(r: number, colour: number): void {
    sink.add('box', x, y, span, 2 * r, spin, colour, left);
    sink.add('disc', x - hx, y - hy, r, r, 0, colour, left);
    sink.add('disc', x + hx, y + hy, r, r, 0, colour, left);
  }
  layer(size, 0x221e1b);
  layer(size * .89, 0x666039);
  layer(size * .78, 0x49392d);
}

// The mossy wall stands high on its pivot. Its loose stones show the
// blocking toe on the approach from the bridge lane, below attack marks.
function wealdStoneFoot(item: WorldItem, sink: WorldSink): void {
  const { x, y, size: r } = item;
  sink.add('disc', x, y, r, r, 0, 0x191b20, 1);
  sink.add('disc', x, y, .95*r, .95*r, 0, 0x68643e, 1);
  sink.add('disc', x, y, .87*r, .87*r, 0, 0x353943, 1);
  const stone = 'props-la2/small';
  if (!frameInfo(stone)) return;
  // The low block ends just .195 L below its pivot. Fit a split course
  // under its overhang so the rider can see the ground it still blocks.
  if (item.look === 'small') {
    sink.picture(stone, x, y + .23*r, 1.91*r, 1.22*r, 0, 0x94a196, 1, .5, .5);
    sink.picture(stone, x + .29*r, y + .50*r, -1.07*r, .72*r, 0, 0xb7c6bd, 1, .5, .5);
    sink.picture(stone, x - .21*r, y + .60*r, 1.08*r, .74*r, 0, 0xd8dfc9, 1, .5, .5);
    return;
  }
  sink.picture(stone, x - .32*r, y + .30*r, -.92*r, .65*r, 0, 0xbcc5ba, 1, .5, .5);
  sink.picture(stone, x + .34*r, y + .36*r, .78*r, .55*r, 0, 0xabb7c1, 1, .5, .5);
  sink.picture(stone, x - .04*r, y + .70*r, .57*r, .36*r, 0, 0xcac7aa, 1, .5, .5);
}

// A lost prop sheet must not erase the circle or capsule that stops the rider.
function blockBed(item: WorldItem, sink: WorldSink, edge: number, rim: number, core: number): void {
  const { x, y, size: r } = item;
  const long = item.look === 'long';
  const hx = long ? item.x2 : 0, hy = long ? item.y2 : 0;
  const span = 2 * Math.hypot(hx, hy), turn = Math.atan2(hy, hx);
  function bed(radius: number, colour: number): void {
    if (span) {
      sink.add('box', x, y, span, 2 * radius, turn, colour, 1);
      sink.add('disc', x - hx, y - hy, radius, radius, 0, colour, 1);
    }
    sink.add('disc', x + hx, y + hy, radius, radius, 0, colour, 1);
  }
  bed(r, edge);
  bed(.91 * r, rim);
  bed(.81 * r, core);
}

// Both lands pack all four obstacles together. Their arena sheets
// keep timber or Citadel ironwork available on the collision footprint.
function arenaBlock(item: WorldItem, sink: WorldSink, land: 'la3' | 'la6'): void {
  if (item.clearedAt !== undefined) return;
  if (land === 'la6') blockBed(item, sink, 0x160f10, 0x977762, 0x403538);
  else blockBed(item, sink, 0x18130f, 0x716e5c, 0x37382e);
  const { x, y, size: r, x2: hx, y2: hy } = item;
  const long = item.look === 'long', turn = Math.atan2(hy, hx);
  if (long) {
    const rail = 'arena-' + land + '/rim_8';
    if (frameInfo(rail)) for (const at of [-1, 0, 1]) {
      sink.picture(rail, x + at * hx, y + at * hy, 1.55*r, .85*r, turn, WHITE, 1, .5, .5);
    }
  } else {
    const post = 'arena-' + land + '/rim_0';
    if (frameInfo(post)) sink.picture(post, x, y, 1.2*r, 1.6*r, 0, WHITE, 1, .5, .5);
  }
}

// The pass's snow-capped left pier is on the walls sheet, not the prop
// sheet. Stop at column 56 before the crossbars; use only its lower course
// on low blocks, below danger marks. No standing substitute after clearing.
function frostpeakBlock(item: WorldItem, sink: WorldSink & Pick<PictureSink, 'part'>): void {
  if (item.clearedAt !== undefined) return;
  blockBed(item, sink, 0x091524, 0xb6c8db, 0x374051);
  const key = 'walls-la5/gate', art = frameInfo(key);
  if (!sink.part || !art || art.w !== 378 || art.h !== 130) return;
  const { x, y, size: r } = item;
  const pillar = item.look === 'pillar', long = item.look === 'long';
  const half = (pillar ? .52 : .55) * r;
  const scale = half / 26;
  const top = pillar ? 0 : 66;
  const height = (art.h - top) * scale;
  const count = long ? 3 : 1;
  for (let i = 0; i < count; i++) {
    const u = long ? i - 1 : 0;
    const px = long ? x + u * item.x2 : x, py = long ? y + u * item.y2 : y;
    const bottom = py + (pillar ? .72 * r : height / 2);
    sink.part(key, px, bottom, art.w * scale, art.h * scale, 0, WHITE, 1, 30 / art.w, 1, false,
      px - half, bottom - height, px + half, bottom);
  }
}

// The Mire pile spans its diameter across the lane but only half that
// depth. Bed both approaches in the same rubble below the danger marks.
function mireRubbleFoot({ x, y, size: r }: WorldItem, sink: WorldSink): void {
  const rubble = 'props-la3/medium';
  sink.picture(rubble, x, y - .42*r, -1.75*r, 1.16*r, 0, 0xb2b6a4, 1, .5, .5);
  sink.picture(rubble, x, y + .38*r, -1.78*r, 1.02*r, 0, 0xa6a690, 1, .5, .5);
  sink.picture(rubble, x + .03*r, y + .66*r, 1.22*r, .68*r, 0, 0xded8be, 1, .5, .5);
}

// The diagonal ice slab ends just .38 L below its pivot. Bank the
// remaining solid snow with the pass's own rubble, under the marks.
function frostpeakFoot({ x, y, size: r }: WorldItem, sink: WorldSink): void {
  const stone = 'props-la5/small';
  if (!frameInfo(stone)) return;
  shadowOf(sink, x, y + .52*r, 1.58*r, 1);
  sink.picture(stone, x - .4*r, y + .41*r, -1.03*r, .59*r, .36, 0xc9daed, 1, .5, .5);
  sink.picture(stone, x + .33*r, y + .39*r, 1.18*r, .72*r, -.35, 0xe0ecff, 1, .5, .5);
  sink.picture(stone, x - .06*r, y + .65*r, 1.12*r, .68*r, .08, WHITE, 1, .5, .5);
}

// PR4's skull sits high against its masonry. On the near approach the
// bottom of the cut reaches just .28 L into the 1 L blocking radius.
// Bed the ruin in broken sandstone below the marks, not on the rider.
function wastesRuinFoot(item: WorldItem, sink: WorldSink): void {
  const { x, y, size: r } = item;
  const stone = 'props-la4/long';
  if (!frameInfo(stone)) return;
  sink.add('disc', x, y, r, r, 0, 0x392318, 1);
  sink.add('disc', x, y, .95*r, .95*r, 0, 0x96603c, 1);
  sink.picture(stone, x + .28*r, y + .26*r, 1.17*r, .47*r, -.39, 0xd6ae87, 1, .5, .5);
  sink.picture(stone, x - .31*r, y + .41*r, -1.02*r, .41*r, .31, 0xecc594, 1, .5, .5);
  sink.picture(stone, x + .12*r, y + .69*r, .83*r, .34*r, -.19, 0xffe4bd, 1, .5, .5);
}

/** Keep Blackwood's collision silhouette under danger marks even if the props sheet drops. */
function footOf(rows: readonly SolidRow[]): WorldPainter {
  const worn = wornOf(rows);
  return (item: WorldItem, sink: WorldSink): void => {
    const left = leftOf(item);
    if (left <= 0) return;
    const { row, spin } = worn(item);
    if (frameInfo(row.frame) || (row.frame.startsWith('props-la7/') && item.clearedAt === undefined))
      shadowOf(sink, item.x, item.y, row.bodyL, SOLID_SHADOW.wide, spin, left);
    else if (row.frame.startsWith('props-la3/')) return arenaBlock(item, sink, 'la3');
    else if (row.frame.startsWith('props-la6/')) return arenaBlock(item, sink, 'la6');
    else if (row.frame.startsWith('props-la5/')) return frostpeakBlock(item, sink);
    else if (!row.frame.startsWith('props-la2/')) return;
    // The Keep tower and mound both end .57 L below centre, leaving
    // more than a rider radius of apparently open deck at the rail.
    if (row.class === 'medium' && row.frame.startsWith('floor-la1/') && item.clearedAt === undefined) {
      const rubble = 'floor-la1/solid_medium_rubble';
      const r = row.bodyL / 2;
      if (frameInfo(rubble))
        sink.picture(rubble, item.x, item.y + .48*r, -1.8*r, 1.04*r, 0, 0xdbc9ab, 1, .5, .5);
    }
    if (row.frame === 'props-la2/long' && item.clearedAt === undefined) logFoot(item, sink, spin, left);
    if ((row.frame === 'props-la2/medium' || row.frame === 'props-la2/small') && item.clearedAt === undefined)
      wealdStoneFoot(item, sink);
    if (row.frame === 'props-la4/medium' && item.clearedAt === undefined) wastesRuinFoot(item, sink);
    if (row.frame === 'props-la5/medium' && item.clearedAt === undefined) frostpeakFoot(item, sink);
    if (row.frame === 'props-la3/medium' && item.clearedAt === undefined) mireRubbleFoot(item, sink);
  };
}

function keepPlinth(sink: WorldSink, x: number, y: number, r: number): void {
  sink.add('disc', x, y, r, r, 0, 0x332718, 1);
  sink.add('disc', x, y, .94*r, .94*r, 0, 0x806441, 1);
}

// PR1 and the standing obelisk share a collision circle and a props sheet.
// Use only the sandstone post at the left of the separate courtyard gate.
function wastesPillar(item: WorldItem, sink: WorldSink & Pick<PictureSink, 'part'>): void {
  const { x, y, size: r } = item;
  sink.add('disc', x, y, r, r, 0, 0x392318, 1);
  sink.add('disc', x, y, .93*r, .93*r, 0, 0x96603c, 1);
  const gate = 'walls-la4/gate', art = frameInfo(gate);
  if (!art || !sink.part) return;
  const post = 88, scale = 2*r/post, height = art.h*scale;
  sink.part(gate, x, y, art.w*scale, height, 0, WHITE, 1, post/(2*art.w), .8, false,
    x-r, y-.8*height, x+r, y+.2*height);
}

// The Keep's loose wall blocks share sheet 0 with the field stones.
// The lower courtyard wall on sheet 1 survives that loss.
function keepStone(item: WorldItem, sink: WorldSink & Pick<PictureSink, 'part'>): void {
  const { x, y, x2, y2, size: r } = item;
  const wall = 'walls-la1/run_low_0';
  const art = frameInfo(wall);
  if (item.look === 'long') {
    const turn = Math.atan2(y2, x2), span = 2 * Math.hypot(x2, y2);
    keepPlinth(sink, x - x2, y - y2, r);
    keepPlinth(sink, x + x2, y + y2, r);
    sink.add('box', x, y, span, 2*r, turn, 0x332718, 1);
    if (art) sink.picture(wall, x, y, span, 2*r, turn, WHITE, 1, .5, .5);
    return;
  }
  keepPlinth(sink, x, y, r);
  // A short section inscribed in the round footprint, not the whole curtain wall.
  if (art && sink.part) sink.part(wall, x, y, 1.2*r * art.w/art.h, 1.2*r, 0, WHITE, 1, .5, .5, false,
    x - .8*r, y - .6*r, x + .8*r, y + .6*r);
}

// The terrace gate lives on the walls sheet, separate from every prop.
// Never span two obstacles: each gate ends at its own capsule tips.
function terraceStone(item: WorldItem, sink: WorldSink & Pick<PictureSink, 'part'>, rot: number): void {
  const { x, y, x2, y2, size: r } = item;
  const gate = 'walls-la8/gate';
  const art = frameInfo(gate);
  if (item.look === 'long') {
    if (art) sink.picture(gate, x, y, 2 * (Math.hypot(x2, y2) + r), 2 * r, rot, WHITE, 1, .5, .5);
    return;
  }
  sink.add('disc', x, y, r, r, 0, 0x281f29, 1);
  sink.add('disc', x, y, .93*r, .93*r, 0, 0xb68a45, 1);
  if (!art || !sink.part) return;
  // Only the left marble pier (first 80 px), not the rail beside it.
  sink.part(gate, x, y, 2*r * art.w/80, 2*r, 0, WHITE, 1, 40/art.w, .5, false,
    x - r, y - r, x + r, y + r);
}

function painterOf(rows: readonly SolidRow[]): WorldPainter {
  const worn = wornOf(rows);
  // Courtyard pillars and the broken field pillar share the Small collision circle.
  const keepPillars = rows[0]?.class === PILLAR_CLASS && rows[0].frame.startsWith('floor-la1/')
    ? [...rows.map(r => r.frame), 'floor-la1/solid_small_pillar'] : null;
  return (item: WorldItem, sink: WorldSink): void => {
    const left = leftOf(item);
    if (left <= 0) return;
    const { row, mirror, rot } = worn(item);
    const f = frameInfo(row.frame);
    if (!f) {
      // Only the courtyard pillar has no foot pass below the marks.
      if (row.frame === 'props-la3/pillar') return arenaBlock(item, sink, 'la3');
      if (row.frame === 'props-la6/pillar') return arenaBlock(item, sink, 'la6');
      if ((row.frame === 'props-la4/pillar' || row.frame === 'props-la4/small') && item.clearedAt === undefined)
        return wastesPillar(item, sink);
      if (row.frame === 'props-la5/pillar') return frostpeakBlock(item, sink);
      if (row.frame.startsWith('props-la8/') && item.clearedAt === undefined) return terraceStone(item, sink, rot);
      // Glade props share one sheet. Borrow the arena mushrooms for round
      // blockers and the woven panel for a log, never across a cleared path.
      if (row.frame.startsWith('props-la7/') && item.clearedAt === undefined) {
        const long = row.class === 'long';
        const key = long ? 'walls-la7/gate' : 'arena-la7/rim_0';
        if (!frameInfo(key)) return;
        const depth = 2 * item.size;
        const span = long ? 2 * Math.hypot(item.x2, item.y2) : 0;
        sink.picture(key, item.x, item.y, span + depth, long ? depth : depth * 1.1,
          rot, WHITE, 1, .5, long ? .5 : .68);
        return;
      }
      if (row.frame.startsWith('floor-la1/') && item.clearedAt !== undefined) return;
      if (keepPillars) {
        for (const key of keepPillars) {
          const spare = frameInfo(key);
          if (!spare) continue;
          sink.picture(key, item.x, item.y, spare.wL, spare.hL, 0, WHITE, 1, spare.ax, spare.ay);
          return;
        }
      }
      if (row.frame.startsWith('floor-la1/')) return keepStone(item, sink);
      if (!row.frame.startsWith('props-la2/') || row.class === 'long' || item.clearedAt !== undefined) return;
      // Only the round stones share a footprint. The pillar has no separate foot pass.
      const key = row.class === 'small' ? 'props-la2/medium' : 'props-la2/small';
      const stone = frameInfo(key);
      if (stone) {
        const width = 2 * item.size;
        sink.picture(key, item.x, item.y, width, width * stone.hL / stone.wL, 0, WHITE, 1, stone.ax, stone.ay);
      } else if (row.class === PILLAR_CLASS) wealdStoneFoot(item, sink);
      return;
    }
    // No shadow in the stone's own call: a pillar's is the ground's to lay (pillarShadows), every other solid's its foot's (footOf).
    // The size in L and the anchor are the pack's; a cleared solid is drawn lower by the share that is left.
    sink.picture(row.frame, item.x, item.y, mirror ? -f.wL : f.wL, f.hL * left, rot, WHITE, left, f.ax, f.ay);
  };
}

// These packs have one silhouette per class. The long frame is painted
// horizontally; wornOf turns it along the actual collision capsule.
export function paintObstacles(pack: string): void {
  for (const cls of [...STONE_FOOT_CLASSES, PILLAR_CLASS]) {
    const bodyL = SOLIDS.find(row => row.class === cls)!.bodyL;
    const rows = [{ class: cls, frame: 'props-' + pack + '/' + cls, bodyL,
      ...(cls === 'long' ? { angleDeg: 0 } : {}) }];
    paint(pack, 'solid', cls, ANY, painterOf(rows));
    if (cls !== PILLAR_CLASS) paint(pack, 'solid', cls, STONE_FOOT, footOf(rows));
  }
}

function byClass(): ReadonlyMap<string, readonly SolidRow[]> {
  const out = new Map<string, SolidRow[]>();
  for (const s of SOLIDS) out.set(s.class, [...(out.get(s.class) ?? []), s]);
  return out;
}

/**
 * A wall of the field that is no edge of a walled map, on a land with no row of the walls' class: a flat
 * along its spine, as long and as deep as the item says, of the look's own grey (look.ts, WALL_LOOK.plain).
 * It is here so that naming a painter for the class never leaves a wall that stops a body unseen.
 */
export function plainWall(item: WorldItem, sink: WorldSink): void {
  const p = WALL_LOOK.plain;
  const spine = Math.hypot(item.x2 ?? 0, item.y2 ?? 0);
  const turn = spine > 0 ? Math.atan2(item.y2 ?? 0, item.x2 ?? 0) : 0;
  const long = 2 * (spine + item.size), deep = 2 * item.size;
  sink.add('box', item.x, item.y, long, deep, turn, p.edge, 1);
  sink.add('box', item.x, item.y, long - deep * p.edgeShare, deep * (1 - p.edgeShare), turn, p.colour, 1);
}

/**
 * The painter of each class. A solid of the walls' class that carries the legal ground (R80: a wall of a
 * walled map's edge, as the scene lists it) is handed to the map wall's painter (walls.ts); every other solid
 * of the class, and every other class, is laid from its rows as before. The walls' class has a painter even
 * where no row of the land is of it: the map's edge is no row.
 * A gate of the map's edge (the scene lists each gate of the rules as its own item) has the gates' painter.
 */
/** The painter of the foot of each class of STONE_FOOT_CLASSES that this part paints. */
function feet(): ReadonlyMap<string, WorldPainter> {
  const out = new Map<string, WorldPainter>();
  for (const [cls, rows] of byClass()) if (STONE_FOOT_CLASSES.includes(cls)) out.set(cls, footOf(rows));
  return out;
}

function painters(): ReadonlyMap<string, WorldPainter> {
  const out = new Map<string, WorldPainter>();
  for (const [cls, rows] of byClass()) out.set(cls, painterOf(rows));
  const field = out.get(MAP_WALL_CLASS);
  out.set(MAP_WALL_CLASS, (item: WorldItem, sink: WorldSink): void => {
    if (groundOf(item) !== null) mapWall(item, sink);
    else if (field) field(item, sink);
    else plainWall(item, sink);
  });
  // A gate of the rules in a walled map's edge: the wall's run holds its painted gate, and where none does a
  // dark opening with bars is laid (walls.ts, gatePainter). Without it the scene's stand-in lies over the
  // painted gate.
  out.set(MAP_GATE_CLASS, mapGate);
  return out;
}

/**
 * The foot of a map's wall (walls.ts, MAP_WALL_FOOT): the wall's item of that form, which the scene lists under
 * the marks (kit/REQUESTS.md R116). A wall of the field carries no legal ground and has no such foot.
 */
const wallFoot: WorldPainter = (item: WorldItem, sink: WorldSink): void => {
  if (groundOf(item) !== null) mapWallFoot(item, sink);
};

// Each gate follows its legal capsule, while interior walls that are not
// a map boundary retain their shape rather than disappearing into the rim.
function paintBoundary(pack: string, tint = WHITE): void {
  const part = 'walls-' + pack;
  const rim = wallPainter(part, { side: sideOf });
  paint(pack, 'solid', MAP_WALL_CLASS, ANY, (item, sink) => {
    if (sideOf(item)) rim(item, sink);
    else plainWall(item, sink);
  });
  paint(pack, 'solid', MAP_WALL_CLASS, MAP_WALL_FOOT, wallFootPainter(part, { side: sideOf }));
  const frame = part + '/gate';
  paint(pack, 'solid', MAP_GATE_CLASS, ANY, (item, sink) => {
    const gate = frameInfo(frame);
    if (!gate) return;
    const width = Math.min((Math.hypot(item.x2, item.y2) + item.size) * 2, gate.wL);
    sink.picture(frame, item.x, item.y, width, Math.min(item.size * 2, gate.hL),
      Math.atan2(item.y2, item.x2), tint, 1, 0.5, 0.5);
  });
}

/** Name the painters of the solids for as long as their pack stands (`paint` of src/world/index.ts). */
export function paintSolids(): void {
  paintBoundary('la2', 0xd8e2ee);
  paintBoundary('la3', 0xd7dbcc);
  for (const pack of ['la4', 'la5', 'la6', 'la7', 'la8']) paintBoundary(pack);
  for (const [cls, painter] of painters()) paint(SOLIDS_PACK, 'solid', cls, ANY, painter);
  paint(SOLIDS_PACK, 'solid', MAP_WALL_CLASS, MAP_WALL_FOOT, wallFoot);
  for (const [cls, foot] of feet()) paint(SOLIDS_PACK, 'solid', cls, STONE_FOOT, foot);
}

/** Name them outright, with no pack (a test). */
export function registerSolids(): void {
  for (const [cls, painter] of painters()) register('solid', cls, ANY, painter);
  register('solid', MAP_WALL_CLASS, MAP_WALL_FOOT, wallFoot);
  for (const [cls, foot] of feet()) register('solid', cls, STONE_FOOT, foot);
}

/** Take them back (a test). */
export function unregisterSolids(): void {
  for (const cls of painters().keys()) unregister('solid', cls, ANY);
  unregister('solid', MAP_WALL_CLASS, MAP_WALL_FOOT);
  for (const cls of feet().keys()) unregister('solid', cls, STONE_FOOT);
}
