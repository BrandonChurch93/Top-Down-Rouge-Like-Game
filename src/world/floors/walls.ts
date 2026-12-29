// The painter of a walled map's walls (kit/addenda/016-the-hold-under-the-strip.md, rule 6: "What a window
// shows past a wall is painted, never void ... A wall is drawn as deep as a window can show past its inner
// face"; game-plan/BALANCE-feel.md l.175: "The player always sees the stone parapet clearly and never sees
// empty void beyond the wall"; kit/02-SUBJECT.md l.21).
//
// IN THE GAME since the manager's BUILD-47 (Dec 4, 2026, 6:05 AM MT: the third sheet confirmed as a WORKING
// look made by script, not approved, "a wall that is drawn") and the lead's order of 6:15 AM MT, THE SWITCH:
// the solids' painter (solids.ts, paintSolids) hands every solid of the look `wall` that carries the legal
// ground to `mapWall` below, for as long as the land's pack stands; the pictures are the part
// assets-src/walls-la1/ (part.json) in that pack. Before that word nothing of it was in the game (the lead's
// order of 1:06 AM MT). The dev page tests/world/floors/dev/walls.ts shows it through the app's own door.
//
// One wall of the scene's list (a solid of the look the scene names for a map wall: its middle, half its
// run in x2 or y2, half its depth in `size`) is laid here from its inner face outward:
//   1. the ground beyond the wall: the floor that already lies there (the ground's row covers the window,
//      and is listed before the walls), and standing in it a few things of the land from the kept floor's
//      own pack (WALL_LOOK.past: broken pillars, stones, a stump, rubble; the manager's word of
//      work/manager/BUILD-43.md, 7, point 5: "the kept floor under dusk with things of LA1 standing in it,
//      from pieces in hand"), each past the wall's own picture, the same in every picture (a hash of the
//      place along the wall), and none in the way of the wall's gate (gateMiddle); all of it under dusk (WALL_LOOK.beyond): one box darker and cooler than the
//      field, and over it a few more, each begun a step farther out from the face, so that the ground falls
//      into the dusk the farther it lies from the field and its paving and paths are lost there (the lead's
//      eye of Dec 4, 2026, 2:31 AM MT: "the paving and the worn paths run on under the wall into the dusk,
//      so the wall reads as laid over a picture"). No tile is stretched, and no line stands where two walls
//      meet: a side wall's boxes end at the legal ground's corners, and the wall along x lays the corners'
//      ground, each step as far from the side's face as from its own;
//   2. the wall's run, one long picture along the face (the upper wall: its face, its walk and its
//      merlons, standing on the face line; a side wall and the lower wall: their tops alone, which hide no
//      floor and no body: the lead's ruling 2a of the same mail), fitted whole between the two corners.
//      The picture holds the shade the wall casts on the floor at its foot; the pack's anchor of the
//      picture lies on the face line;
//   3. at the foot, on the floor's side: a few of the kept floor's stones and flowers, the same in every
//      picture (a hash of the place along the wall; no clock, no random number);
//   4. the corner's own picture over the ends of the two runs, laid with the wall along x (the scene lays
//      the walls along y first and those along x over their ends).
// THE LEGAL GROUND IS READ FROM THE ITEM (kit/REQUESTS.md, R80, the lead's working ruling of Dec 4, 2026,
// 2:56 AM MT: "on the MAP_WALL item a field bounds = the state's own field.bounds ... null where the way is
// open ... read and not kept"). A wall across x runs past the ground's corners by the deeper of the two
// walls it meets (src/scenes/level/model.ts, mapWalls), so its ends are not the corners: the corners are
// read from `bounds`, never from the wall's ends. An item that carries no bounds is not painted here.
// It reads the item and what it is handed and changes nothing; it keeps nothing between two pictures.
// A picture the pack does not hold is not laid: a wall with no run of its own yet shows the ground beyond.
import { mix32 } from '../../core/rng';
import { settingNumber } from '../../data/settings';
import type { WorldItem, WorldPainter, WorldSink } from '../../contracts/world';
import type { Bounds, SolidClass } from '../../sim/contract/types';
import { frameInfo } from '../index';
import { PART as FLOOR_PART } from './layout';
import { WALL_LOOK } from './look';

/** A wall by the edge of the legal ground it stands on (the names of Bounds). */
export type WallSide = 'x0' | 'x1' | 'y0' | 'y1';

/**
 * What the painter is handed beside the item: which wall the item is, by the scene's own ids of its walls
 * (the lead's ruling of Dec 4, 2026, 2:31 AM MT, point 3: "the side from the item's id, the face from the
 * item").
 */
export interface WallHand {
  side(item: WorldItem): WallSide | null;
}

/** The legal ground a wall's item carries as the scene fills it under R80 (the contract's word, src/contracts/world.ts, WorldItem.bounds), or null. */
export const groundOf = (item: WorldItem): Bounds | null => item.bounds ?? null;

/** The contract's class of a walled map's edge (src/sim/contract/types.ts, SolidClass): the look of the scene's wall items. */
export const MAP_WALL_CLASS: SolidClass = 'wall';

/** The part that holds the wall's pictures (assets-src/walls-la1/part.json). */
export const WALLS_PART = 'walls-la1';

/**
 * Which wall an item is, read from its own place against the legal ground it carries (the lead's order of
 * Dec 4, 2026, 6:15 AM MT: "the side read from the item's own place against its bounds, no import of the
 * scene into src/world"): a wall with a run along x lies past the ground's lesser or greater y, one with a
 * run along y past its lesser or greater x. Null: no legal ground on the item, no run, an open way on that
 * side, or a middle inside the ground (a wall of the field, not of the map's edge).
 */
export function sideOf(item: WorldItem): WallSide | null {
  const b = groundOf(item);
  if (b === null) return null;
  if (item.x2 > 0 && !(item.y2 > 0)) {
    if (b.y0 !== null && item.y <= b.y0) return 'y0';
    if (b.y1 !== null && item.y >= b.y1) return 'y1';
    return null;
  }
  if (item.y2 > 0 && !(item.x2 > 0)) {
    if (b.x0 !== null && item.x <= b.x0) return 'x0';
    if (b.x1 !== null && item.x >= b.x1) return 'x1';
  }
  return null;
}

/** The names of a part's frames a wall is laid from (assets-src/walls-la1/). */
export const WALL_FRAMES = {
  run: { x0: 'run_left', x1: 'run_right', y0: 'run_top', y1: 'run_low' },
  /** The corners the wall along x lays over its two ends: at the lesser x, at the greater x. */
  corner: { y0: ['corner_ul', 'corner_ur'], y1: ['corner_ll', 'corner_lr'] },
} as const;

/**
 * THE BRIDGE'S RAIL (the lead's mail of Dec 4, 2026, 10:00 AM MT, on the look: "a low rail with one coping and
 * short posts, no battlement and no walk, the gate between two posts, a river in shade past it"). A wall
 * along x on a ground that is open at both ends of x is a Bridge's parapet (src/sim/field/maps.ts: the
 * Bridge is the one walled shape that is endless along x); it is laid from the rail's own runs and, past it,
 * from the river's tile (assets-src/walls-la1/rail.py), for as long as the pack holds them; a pack without
 * them shows the wall's own run as before.
 */
export const RAIL_FRAMES = { run: { y0: 'rail_top', y1: 'rail_low' }, river: 'river' } as const;

/**
 * One run of the rail is as long as the rules' gates stand apart, its gate in its middle
 * (game-plan/BALANCE-feel.md l.307: "side-wall gates every bridge_escape_gate_spacing_L = 24.0 L along both
 * parapets, staggered 12.0 L between top and bottom walls").
 */
export const RAIL_RUN_SETTING = 'bridge_escape_gate_spacing_L';

/** Whether a wall on `side` of the legal ground `b` is a Bridge's rail. */
export const isRail = (side: WallSide, b: Bounds): side is 'y0' | 'y1' => (side === 'y0' || side === 'y1') && b.x0 === null && b.x1 === null;

/**
 * Where the rail's runs begin along x: the rules' gates stand at every whole spacing from the start's x on
 * the upper wall and half a spacing on on the lower (src/sim/field/maps.ts, bridgeGateX, the PICK of
 * gatesOf), and a run holds its gate in its middle: the upper rail's runs begin half a spacing before the
 * start's x, the lower rail's at it. So a painted gate stands on every gate of the rules and nowhere else.
 */
export const railOrigin = (side: 'y0' | 'y1', spacing: number): number => (side === 'y0' ? -spacing / 2 : 0);

const WHITE = 0xffffff;

/** A tile's side on an axis: the tile's own where the ground is open, else the nearest that fits whole between the two edges. */
export function fitted(tile: number, lo: number | null, hi: number | null): number {
  if (lo === null || hi === null || !(hi > lo) || !(tile > 0)) return tile;
  return (hi - lo) / Math.max(1, Math.round((hi - lo) / tile));
}

/** The first whole step of `step` from `from` at or under `at`, as a count of steps. */
const stepsTo = (at: number, from: number, step: number): number => Math.floor((at - from) / step + 1e-9);

/** A share in [0, 1) from 8 bits of a hash. */
const share8 = (n: number, bit: number): number => ((n >>> bit) & 0xff) / 256;

/** The contract's class of a gate in a walled map's edge (src/sim/contract/types.ts, SolidClass): the look of the scene's gate items. */
export const MAP_GATE_CLASS: SolidClass = 'gate';

/** The plan's width of a gate (game-plan/BALANCE-feel.md l.307, "escape_gate_width_L = 2.0 L"). */
const GATE_WIDTH_SETTING = 'escape_gate_width_L';

/**
 * THE GATE'S WAY PAST A WALL (the sandbox prober's sheet of Dec 10, 2026, 6:10 AM MT, his d41ebcc4, fault 5,
 * and the lead's fb21 of 6:19 AM MT: "a stone pillar stands in the line of the upper opening beyond it", "a way
 * that reads as stopped"). A run holds its gate in its own middle (assets-src/walls-la1/make.py, gate_bay: the
 * bay about the run's middle, as wide as the plan's gate by name), the run is fitted whole between the legal
 * ground's two corners, and the things of the land past a wall were stood by a hash of the place along it that
 * knew no gate. So past a wall nothing stands in the way of its gate: along the wall, within half the plan's
 * gate width of the middle between the two corners and the thing's own half breadth more.
 * PICK (the plan names no ground past a gate: game-plan/BALANCE-feel.md l.305 to l.307 has the Courtyard's
 * gates "centred on its four walls" and `escape_gate_width_L`, l.175 that the player "never sees empty void
 * beyond the wall"): the way is as wide as the gate itself and no wider, and a thing in it is left out, not
 * moved, so every other thing stands where it stood. A wall whose ground is open along it has no middle and
 * keeps every thing. To undo: `gateMiddle` returns null.
 */
function gateMiddle(b: Bounds, along: boolean): number | null {
  const lo = along ? b.x0 : b.y0, hi = along ? b.x1 : b.y1;
  return lo === null || hi === null ? null : (lo + hi) / 2;
}
const gateWayHalf = (): number => settingNumber(GATE_WIDTH_SETTING) / 2;

/**
 * Whether a run of the wall's pictures holds a PAINTED gate where this gate of the rules stands (the scene
 * lists each gate of the rules as an item of its own after the map's walls: its middle, its half spine, its
 * radius; the scene's builder, Dec 4, 2026, 10:13 AM MT). The walls of a walled map lie evenly about the
 * start (src/sim/field/maps.ts, wallsOf: halfX, halfY), and a gate's item carries no legal ground, so its
 * wall is read from the side of the start its middle lies on:
 *  - a gate along y stands in a side wall, whose run holds its gate in its own middle (O1121): level with
 *    the start;
 *  - a gate along x above the start stands in the upper wall: level with the start in the Courtyard's run,
 *    and a whole spacing of the Bridge's gates on in the rail's (railOrigin);
 *  - a gate along x below it in the lower wall: level with the start, or half a spacing on in the rail's.
 * And the pack must hold a run of that wall. A gate anywhere else is no painted one.
 */
export function gateIsPainted(part: string, item: WorldItem): boolean {
  const held = (frame: string): boolean => frameInfo(`${part}/${frame}`) !== null || frameInfo(`${part}/${frame}_0`) !== null;
  const whole = (n: number): boolean => Math.abs(n - Math.round(n)) < 1e-6;
  if (item.y2 > 0 && !(item.x2 > 0)) return item.y === 0 && item.x !== 0 && held(WALL_FRAMES.run[item.x < 0 ? 'x0' : 'x1']);
  if (!(item.x2 > 0) || item.y === 0) return false;
  const side = item.y < 0 ? 'y0' : 'y1';
  const spacing = settingNumber(RAIL_RUN_SETTING);
  if (held(RAIL_FRAMES.run[side]) && whole((item.x - railOrigin(side, spacing)) / spacing - 1 / 2)) return true;
  return item.x === 0 && held(WALL_FRAMES.run[side]);
}

/**
 * The painter of a gate of the rules (`solid`, `gate`). Where a run of the wall holds its painted gate there
 * it lays NOTHING: the wall's painter has laid the iron, the posts and the shade with the run, and the
 * scene's stand-in (a pale capsule with bars) no longer lies over it. Anywhere else (a gate no run paints,
 * or a pack without the wall's runs) it lays a dark opening with pale bars across the gate's own depth, as
 * wide as the plan's gate and never longer than the gate itself, so that a gate of the rules is never unseen.
 * It reads the item and changes nothing.
 */
export function gatePainter(part: string): WorldPainter {
  return (item: WorldItem, sink: WorldSink): void => {
    if (gateIsPainted(part, item)) return;
    const g = WALL_LOOK.gate;
    const half = Math.hypot(item.x2 ?? 0, item.y2 ?? 0);
    const ux = half > 0 ? (item.x2 ?? 0) / half : 1, uy = half > 0 ? (item.y2 ?? 0) / half : 0;
    const turn = Math.atan2(uy, ux);
    const wide = Math.min(settingNumber(GATE_WIDTH_SETTING), (half + item.size) * 2);
    const deep = item.size * 2;
    sink.add('box', item.x, item.y, wide, deep, turn, g.opening, 1);
    const pitch = wide / g.bars;
    for (let n = 0; n < g.bars; n++) {
      const at = -wide / 2 + pitch * (n + 1 / 2);
      sink.add('box', item.x + ux * at, item.y + uy * at, pitch * g.barShare, deep, turn, g.bar, 1);
    }
  };
}

/**
 * THE WALL AND ITS FOOT (the lead's ruling of Dec 4, 2026, 1:25 PM MT; kit/REQUESTS.md R99, R116). The scene
 * lists a map's walls after the marks and under every body, so a mark that laps onto a wall is covered by it;
 * what a wall laid on the ground's side of its face (its thrown shade, the stones and flowers at its foot)
 * covered a mark on ground a body can stand on (MEASURED Dec 4, 2026: opaque to 0.66 L inside on every side).
 * So a wall is laid twice, by two painters and from two sets of frames of one part:
 *  - THE WALL (`wallPainter`, the item as the scene lists it today): the ground beyond, the run, the corners.
 *    Every picture and box of it ends on the bound: nothing of it lies inside the legal ground.
 *  - ITS FOOT (`wallFootPainter`, the same item with the form MAP_WALL_FOOT, listed by the scene after the
 *    ground and before the marks): each piece's foot (the frame `<piece>_foot`, cut from the piece on its face
 *    line by assets-src/walls-la1/make.py, cut_at_face), the floor's small things at the foot, the corners'
 *    feet. All of it on the ground's side of the face.
 * A pack that predates the cut holds the pieces whole and no foot: then the wall lays them as before and the
 * foot lays the small things alone.
 */
export const MAP_WALL_FOOT = 'foot';
/** What make.py adds to a piece's name for its foot, and for the part of a corner under the face line that is the wall's. */
export const FOOT_FRAMES = { foot: '_foot', side: '_side' } as const;

/** The gates' painter of the game: beside the wall's pictures of the part walls-la1. */
export const mapGate: WorldPainter = gatePainter(WALLS_PART);

/** The wall's painter: the ground beyond, the run and the corners; nothing inside the legal ground (see MAP_WALL_FOOT). */
export function wallPainter(part: string, hand: WallHand): WorldPainter {
  return layer(part, hand, false);
}

/** The painter of a wall's foot: the pieces' feet, the floor's small things, the corners' feet; all inside the legal ground. */
export function wallFootPainter(part: string, hand: WallHand): WorldPainter {
  return layer(part, hand, true);
}

function layer(part: string, hand: WallHand, foot: boolean): WorldPainter {
  const name = (frame: string): string => `${part}/${frame}`;
  return (item: WorldItem, sink: WorldSink): void => {
    const side = hand.side(item);
    const b = groundOf(item);
    if (side === null || b === null) return;
    const along = side === 'y0' || side === 'y1';
    // The wall's box, in L.
    const hx = along ? item.x2 : item.size;
    const hy = along ? item.size : item.y2;
    const left = item.x - hx, right = item.x + hx, top = item.y - hy, bottom = item.y + hy;

    // 1. The ground beyond. A side wall's box ends at the legal ground's corners (the walls along x run past
    // them and lay the corners' ground).
    const y0 = along ? top : Math.max(top, b.y0 ?? top);
    const y1 = along ? bottom : Math.min(bottom, b.y1 ?? bottom);
    const dusk = WALL_LOOK.beyond;
    const face = side === 'x0' ? b.x0 : side === 'x1' ? b.x1 : side === 'y0' ? b.y0 : b.y1;
    // The run's pieces, end to end along it: <run>_0, <run>_1, ... (assets-src/walls-la1/make.py cuts each run
    // so that no frame is longer than the pack's sheet bears); a part that holds the run whole is one piece.
    // A Bridge's parapet is laid from the rail's runs where the pack holds them.
    const railSide = isRail(side, b) && frameInfo(name(`${RAIL_FRAMES.run[side]}_0`)) !== null ? side : null;
    const rail = railSide !== null;
    const runName = railSide !== null ? RAIL_FRAMES.run[railSide] : WALL_FRAMES.run[side];
    const cut: { frame: string; f: NonNullable<ReturnType<typeof frameInfo>> }[] = [];
    for (let k = 0; ; k++) {
      const frame = name(`${runName}_${k}`);
      const f = frameInfo(frame);
      if (!f) break;
      cut.push({ frame, f });
    }
    if (cut.length === 0) {
      const frame = name(runName);
      const f = frameInfo(frame);
      if (f) cut.push({ frame, f });
    }
    // Across the run every piece is the same picture's cut: the first stands for the depth and the anchor.
    const run = cut.length > 0 ? cut[0]!.f : null;
    const runL = cut.reduce((n, c) => n + (along ? c.f.wL : c.f.hL), 0);
    // 1r. Past a Bridge's rail lies no land: the river, lower than the deck. One box of the water's own colour
    // over the floor that lies there, and the river's tile side by side over it from the face line outward (the
    // rail's own picture holds the shade of the drop under its outer face). No thing of the land, no dusk.
    if (!foot && rail && face !== null) {
      const r = WALL_LOOK.river;
      sink.add('box', item.x, item.y, right - left, bottom - top, 0, r.colour, 1);
      const tile = name(RAIL_FRAMES.river);
      const f = frameInfo(tile);
      if (f) {
        const rows = Math.ceil((bottom - top) / f.hL - 1e-9);
        for (let row = 0; row < rows; row++) {
          const y = side === 'y0' ? face - (row + 1) * f.hL : face + row * f.hL;
          for (let c = stepsTo(left, 0, f.wL); c * f.wL < right; c++) sink.picture(tile, c * f.wL, y, f.wL, f.hL, 0, WHITE, 1, 0, 0);
        }
      }
    }
    // The things of the land that stand past the wall, laid first so that the dusk lies over them: each past
    // the wall's own picture (the part of the run that lies outward of its anchor), its foot toward the field.
    if (!foot && !rail && face !== null && y1 > y0) {
      const p = WALL_LOOK.past;
      const deep = !run ? 0 : along ? (side === 'y0' ? run.hL * run.ay : run.hL * (1 - run.ay)) : side === 'x0' ? run.wL * run.ax : run.wL * (1 - run.ax);
      const salt = WALL_LOOK.seamSalt + (side === 'x0' ? 5 : side === 'x1' ? 6 : side === 'y0' ? 7 : 8);
      const from = along ? left : y0, to = along ? right : y1;
      const outward = side === 'x0' || side === 'y0' ? -1 : 1;
      const far = along ? (outward < 0 ? top : bottom) : outward < 0 ? left : right;
      const mid = gateMiddle(b, along);
      const wayHalf = gateWayHalf();
      for (let c = stepsTo(from, 0, p.cellL); c * p.cellL < to; c++) {
        const h = mix32(mix32(c + Math.imul(salt, 0x9e3779b1)) ^ Math.imul(salt, 0x85ebca6b));
        if (share8(h, 0) >= p.share) continue;
        const frame = `${FLOOR_PART}/${p.frames[(h >>> 24) % p.frames.length]!}`;
        const f = frameInfo(frame);
        if (!f) continue;
        const at = (c + share8(h, 8)) * p.cellL;
        const foot = face + outward * (deep + p.gapL + share8(h, 16) * p.reachL);
        if (at < from || at > to || (foot - far) * outward >= 0) continue;
        // THE GATE'S WAY IS KEPT CLEAR: nothing stands where the thing's own breadth along the wall would reach
        // into the way (see gateWayHalf).
        if (mid !== null && Math.abs(at - mid) < wayHalf + (along ? f.wL : f.hL) / 2) continue;
        const sx = (h & 1) === 0 ? f.wL : -f.wL;
        if (along) sink.picture(frame, at, foot + (outward < 0 ? 0 : f.hL), sx, f.hL, 0, WHITE, 1, 0.5, 1);
        else sink.picture(frame, foot + outward * (f.wL / 2), at, sx, f.hL, 0, WHITE, 1, 0.5, 0.5);
      }
    }
    // The dusk: one box over the floor that lies there and over the things.
    if (!foot && !rail && y1 > y0) sink.add('box', item.x, (y0 + y1) / 2, right - left, y1 - y0, 0, dusk.colour, dusk.alpha);
    if (face === null) return;
    // The steps into the dusk: each a box from `d` past the face to the wall's far side. The wall along x
    // lays, at each closed end, the corner's part of the same step (as far past the side's face as `d`).
    const outward = side === 'x0' || side === 'y0' ? -1 : 1;
    for (let i = 0; !foot && !rail && i < dusk.steps; i++) {
      const d = dusk.fromL + i * dusk.stepL;
      if (along) {
        const far = outward < 0 ? top : bottom;
        const near = face + outward * d;
        if ((near - far) * outward >= 0) continue;
        sink.add('box', item.x, (near + far) / 2, right - left, Math.abs(far - near), 0, dusk.colour, dusk.stepAlpha);
        if (b.x0 !== null && b.x0 - d > left) sink.add('box', (left + b.x0 - d) / 2, (near + face) / 2, b.x0 - d - left, d, 0, dusk.colour, dusk.stepAlpha);
        if (b.x1 !== null && b.x1 + d < right) sink.add('box', (right + b.x1 + d) / 2, (near + face) / 2, right - b.x1 - d, d, 0, dusk.colour, dusk.stepAlpha);
      } else {
        const far = outward < 0 ? left : right;
        const near = face + outward * d;
        if ((near - far) * outward >= 0 || !(y1 > y0)) continue;
        sink.add('box', (near + far) / 2, (y0 + y1) / 2, Math.abs(far - near), y1 - y0, 0, dusk.colour, dusk.stepAlpha);
      }
    }

    // 2. The run, between the two corners where the ground is closed at both, else on the ground's own grid.
    const lo = along ? b.x0 : b.y0;
    const hi = along ? b.x1 : b.y1;
    const from = along ? left : top;
    const to = along ? right : bottom;
    if (run) {
      // A rail's run is as long as the rules' gates stand apart, by name, and begins where its gate lands on theirs.
      const step = rail ? settingNumber(RAIL_RUN_SETTING) : fitted(runL, lo, hi);
      const k = step / runL;
      const o = railSide !== null ? railOrigin(railSide, step) : lo ?? 0;
      const first = lo !== null ? 0 : stepsTo(from, o, step);
      for (let i = first; o + i * step < (hi ?? to) - 1e-9; i++) {
        const at = o + i * step;
        if (at + step <= from) continue;
        // Each piece's own anchor (the pack's) lies on the face line: the wall outward of it, and inward its
        // foot, a frame of its own with its anchor on the same point (as long along the run, by the same cut).
        let off = 0;
        for (const c of cut) {
          const len = (along ? c.f.wL : c.f.hL) * k;
          const frame = foot ? `${c.frame}${FOOT_FRAMES.foot}` : c.frame;
          const f = foot ? frameInfo(frame) : c.f;
          if (f) {
            // Both Weald root skirts and the Mire's lower ivy overhang
            // the mounted centre line. Move only the bridge-side foliage
            // outward, keeping its painted scale and the wall face fixed.
            let bank = 0;
            if (foot && isRail(side, b) && (part === 'walls-la2' || (part === 'walls-la3' && side === 'y1'))) {
              const inward = f.hL * (side === 'y1' ? f.ay : 1 - f.ay);
              bank = (side === 'y1' ? 1 : -1) * Math.max(0, inward - settingNumber('rider_body_radius_L'));
            }
            if (along) sink.picture(frame, at + off, face + bank, len, f.hL, 0, WHITE, 1, 0, f.ay);
            else sink.picture(frame, face, at + off, f.wL, len, 0, WHITE, 1, f.ax, 0);
          }
          off += len;
        }
      }
    }

    // 3. The foot, on the floor's side of the face: the small things.
    const a = Math.max(from, lo ?? from);
    const z = Math.min(to, hi ?? to);
    if (foot && run) {
      const t = WALL_LOOK.tuft;
      const salt = WALL_LOOK.seamSalt + (side === 'x0' ? 1 : side === 'x1' ? 2 : side === 'y0' ? 3 : 4);
      for (let c = stepsTo(a, 0, t.cellL); c * t.cellL < z; c++) {
        const h = mix32(mix32(c + Math.imul(salt, 0x9e3779b1)) ^ Math.imul(salt, 0x85ebca6b));
        if (share8(h, 0) >= t.share) continue;
        const frame = `${FLOOR_PART}/${t.frames[(h >>> 24) % t.frames.length]!}`;
        const f = frameInfo(frame);
        if (!f) continue;
        const at = (c + share8(h, 8)) * t.cellL;
        if (at < a + f.wL / 2 || at > z - f.wL / 2) continue;
        // Against the wall's foot, all of it on the ground's side of the face line (look.ts, `inShare`): the
        // wall is laid later and over the marks, and would cut what of it lay past the line.
        const inward = side === 'x0' || side === 'y0' ? 1 : -1;
        const out = share8(h, 16) * t.outL;
        const sx = (h & 1) === 0 ? f.wL : -f.wL;
        if (along) sink.picture(frame, at, face + inward * (out + f.hL * t.inShare), sx, f.hL, 0, WHITE, 1, 0.5, 0.5);
        else sink.picture(frame, face + inward * (out + f.wL * t.inShare), at, sx, f.hL, 0, WHITE, 1, 0.5, 0.5);
      }
    }

    // 4. The corners, over the ends of the two runs: laid with the wall along x.
    if (side === 'y0' || side === 'y1') {
      const pair = WALL_FRAMES.corner[side];
      const ends: readonly (number | null)[] = [b.x0, b.x1];
      for (let e = 0; e < 2; e++) {
        const x = ends[e];
        const f = frameInfo(name(pair[e]!));
        if (x === null || x === undefined || !f) continue;
        // The corner's own anchor (the pack's) lies on the legal ground's corner: the wall's parts of it (the
        // tower, and what lies under the face line past the side's face) or its foot, each on that point.
        for (const more of foot ? [FOOT_FRAMES.foot] : ['', FOOT_FRAMES.side]) {
          const frame = name(pair[e]! + more);
          const g = frameInfo(frame);
          if (g) sink.picture(frame, x, face, g.wL, g.hL, 0, WHITE, 1, g.ax, g.ay);
        }
      }
    }
  };
}

/** The map wall's painter of the game: the part's pictures, the side by the item's own place (sideOf). */
export const mapWall: WorldPainter = wallPainter(WALLS_PART, { side: sideOf });

/** The painter of a map wall's foot in the game (the wall's item with the form MAP_WALL_FOOT). */
export const mapWallFoot: WorldPainter = wallFootPainter(WALLS_PART, { side: sideOf });
