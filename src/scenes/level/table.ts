// The draw table: one row for each kind of thing, and in a row one small function that lays the kind's
// stand-in as parts (a named unit shape, a place, a scale, a turn, a colour). No PixiJS here: the view
// (view.ts) only puts each part on the canvas. A painted sprite swaps in at one place: the kind's row.
//
// STAND-IN: every row draws stand-in art, and names its line of standins.ts.
import { BARRIER, FLAG, FLASHING, ITEM_KINDS, ashColour, MAP_GATE, MAP_WALL, COIN_LOOKS, ELITE_FORMS, RING_GOING, RING_COMING, RING_HOOF_DUST, RING_SHUFFLE_DUST, RING_STONE_BOUNCE, WARNING_SOLID, WARNING_NEUTRAL, asWorldItem, isGroundShape, gemLook, hazardLook, landBodies, shapeCases, traceLooks, SOLID_CLASSES, SPARK_GUARD, SPARK_SMITE, SPARK_LOOKS, arenaBandL, arenaWarningShare, lineFloorPt, numberColours, numberFloorPt, bodyLook, gemEdgeColour, gemTiers, DAMAGE_CLASSES, HAZARD_SHAPES, PICKUP_LOOKS, PROP_LOOKS, RING_LOOKS, ENEMY_FORMS, CHEST_SOURCES, FORMS_WITH_HEALTH, STATUS_LOOKS, RING_REVIVE, RIDER_FORM, SWING_FORMS, PLAIN_FORMS, WARNING_ENTRY, WARNING_LOOKS } from './kinds';
import type { BodyLook, DrawItem, ItemKind, Silhouette, PickupLook, PropLook, RingLook, HazardShape, StatusLook } from './kinds';
import type { DamageClass, EnemyForm, SolidClass, State } from '../../sim/contract/index';
import { courtDouble } from './queen-figure';
import { mix32 } from '../../core/rng';
import type { PictureBend, WorldPainter, WorldShape, WorldSink } from '../../contracts/world';
import { frameInfo, lookFor } from '../../world/index';
import { snagCenser } from '../../world/chain-snag';
import { paintVaneRest } from '../../world/bodies/vane-rest';
import { broodBirth } from '../../world/brood-birth';
import { slabCoals } from '../../world/wyrm-counter';
import { blackwoodBomb } from '../../world/blackwood-bomb';
import { mireBomb } from '../../world/mire-bomb';
import { mireEdge } from './mire-edge';
import { wastesBomb } from '../../world/wastes-bomb';
import { frostBomb } from '../../world/frost-counter';
import { forgeBomb } from '../../world/forge-bomb';
import { gladeBomb } from '../../world/glade-bomb';
import { highdawnBomb } from '../../world/highdawn-bomb';
import { isKegLook } from './kegs';
import { ALPHA, BRACKET, COLOUR, GATE, GROUND_TILE_L, LINE_SHARE, RATIO } from './standin-style';
import { FIRST_LAND, LAND_FLOORS, landFloorParts } from './lands';
// On a line of its own, away from the list of './kinds' above, so that this rev and a rev that moves that list merge without a hand (SCENE 42).
import { figurePale } from './row-figures';
import type { LandBody } from './kinds';
import { levelBodyLooks, levelEliteLooks } from './level-looks';
import { SHAPE_REACH, gateWidthL, hitFlashColour, shotLiftL, shotShadow, solidSeenThroughShare } from './kinds';
import { FOOT_RAMP_STEPS, FOOT_RAMP_STEP_OF_RADIUS, rampOver, rampUnder } from './give-way';
import type { GivePart, GiveWay } from './give-way';
import { isBarrierFoot, isStoneFoot, isWallFoot } from './wall-foot';

/** The unit shapes drawn once by code (shapes.ts) and laid many times. */
export const STATIC_SHAPES = [
  'disc', 'discBig', 'half', 'edge', 'edgeThin', 'dash', 'arena', 'box', 'tri', 'diamond', 'tile0', 'tile1', 'tile2',
  'd0', 'd1', 'd2', 'd3', 'd4', 'd5', 'd6', 'd7', 'd8', 'd9',
  // The fading box (shapes.ts): a box whose strength falls evenly from the whole at its near end (x = -1/2)
  // to nothing at its far end (x = +1/2). For a painter's faded end, ONE part; no stand-in of the scene lays it.
  'fade',
] as const;
/**
 * The line shapes that are no closed line: a ring of separated segments (shapes.ts, dashesOf). A harmless
 * cue that is ring-shaped is laid with one of these (game-plan/LEAD-RULINGS.md l.377, LR290 (2)).
 */
export const BROKEN_RING_SHAPES: readonly StaticShape[] = ['dash'];
/**
 * The shapes made for their numbers: an annulus by its inner share, a sector by its half angle and inner
 * share; the two cut boxes (shapes.ts, cutBox; row O3598) by the slants of their near and far ends.
 */
export const DYNAMIC_SHAPES = ['annulus', 'sector', 'fadeCut', 'boxCut'] as const;
export type StaticShape = (typeof STATIC_SHAPES)[number];
export type DynamicShape = (typeof DYNAMIC_SHAPES)[number];
export type ShapeName = StaticShape | DynamicShape;

/**
 * Where a row lays its stand-in: shapes only. Places and scales are in L; `rot` in radians; `p0` and `p1` are a
 * dynamic shape's numbers.
 */
export interface PartSink {
  add(shape: ShapeName, x: number, y: number, sx: number, sy: number, rot: number, colour: number, alpha: number, p0?: number, p1?: number): void;
  /**
   * A part of the wash of a danger mark, counted by the one who draws (src/contracts/world.ts, `wash`;
   * kit/REQUESTS.md R28). Absent: a sink that counts nothing; the wash goes through `add`.
   */
  wash?(shape: ShapeName, x: number, y: number, sx: number, sy: number, rot: number, colour: number, alpha: number, p0?: number, p1?: number): void;
  /**
   * The length of one point of the screen in L, at this picture (the view sets it from the canvas, the
   * logical view and the pixels of a point). Absent or 0: no floor is held (a list drawn for no screen).
   */
  readonly pointL?: number;
  /** The length of one device pixel in L, at this picture (the view sets it). Absent or 0: no screen. */
  readonly pixelL?: number;
  /**
   * The word of the player's `flashing` (src/contracts/world.ts, `flashing`): a stand-in of a hit body reads
   * it as a painter does. Absent: the setting's start.
   */
  readonly flashing?: string;
  /**
   * The two sizes of a number in the field, in points of the screen, a big hit's and the others', as the app
   * hands them for the window's family (view.ts, resize). Absent: the scene's own two ratios stand.
   */
  readonly numbersPt?: { readonly big: number; readonly plain: number };
  /**
   * The box on the ground about every picture laid so far in this picture for one body (src/contracts/world.ts,
   * WorldSink.laidBox; kit/REQUESTS.md R123; laid-box.ts): the stand-in of a mark's line asks it for the
   * mark's maker. Absent: the one who lays cannot say.
   */
  laidBox?: WorldSink['laidBox'];
  /**
   * The box on the ground about every picture laid so far in this picture for the knight's own item
   * (src/contracts/world.ts, WorldSink.riderBox): the marks' painter asks it for a mark's `edges`, which are
   * never laid over the rider, and lays nothing of them where the word is absent. The view's sink carries it
   * (view.ts); a sink made over it reads it through. Absent: the one who lays cannot say.
   */
  riderBox?: WorldSink['riderBox'];
  /**
   * The box about the pictures laid so far in this picture for the i-th item of the kind `enemy` or `health`
   * (src/contracts/world.ts, WorldSink.coverBox): the marks' painter walks it for a mark's `edges`, which are
   * left out of every body's box and every health mark's, and lays nothing of them where the word is absent.
   * The view's sink carries it (view.ts); a sink made over it reads it through. Absent: the one who lays
   * cannot say.
   */
  coverBox?: WorldSink['coverBox'];
}

/**
 * The whole sink of a picture: the shapes of the stand-ins and, for a painter of src/world/, the picture part,
 * the moment and the quality's word (the picture seam, src/contracts/world.ts: the contract's WorldSink says
 * each of them). The parts are drawn in the order they were laid, shapes and pictures among each other.
 */
export interface PictureSink extends PartSink {
  picture: WorldSink['picture'];
  readonly now?: number;
  readonly widthPx?: number;
  readonly quality?: string;
  readonly blood?: boolean;
  readonly brightnessPct?: number;
  readonly highlightAttacks?: boolean;
  readonly markPalette?: string;
  inMark?: WorldSink['inMark'];
  /**
   * Whether a box of the ground, in L, touches an enemy danger mark of this picture AS PAINTED (in-mark.ts,
   * markOver; the lead's ask of Dec 4, 2026, 3:33 PM MT, for the ice of a held body). Not a drawn missile,
   * not a warning. The contract's word (src/contracts/world.ts, WorldSink.markOver); a painter reads it as
   * absent where the one who lays cannot say.
   */
  markOver?: WorldSink['markOver'];
  /**
   * A piece of a picture: what of the frame, laid as `picture` lays it, lies inside the box from (x0, y0) to
   * (x1, y1), in L; a bound may be without end (Infinity). The box is of the picture's own frame: the ground
   * turned by `rot` about the picture's place (x, y), so the box's sides run along the picture's (with no
   * turn, a box of the ground). The scene's own, for a standing solid that gives way (layItem; give-way.ts):
   * no word of src/contracts/world.ts, and no painter is handed it. Absent: a sink that cannot cut a
   * picture; the whole picture is then laid at the least strength of its pieces.
   * `cutFoot`: the picture's own twelfth number (src/contracts/world.ts, WorldSink.picture), handed on with each
   * of its pieces: of the box only what lies over the cut is laid. Absent or 0: the box whole.
   * The optional bend is the whole frame's too: clip before bending, never move the seat
   * or restart the displacement at a piece's edge. For an unfooted silhouette,
   * flat uses the frame's alpha alone, like shapeOf, inside the same crop.
   */
  part?(frame: string, x: number, y: number, sx: number, sy: number, rot: number, tint: number, alpha: number, ax: number | undefined, ay: number | undefined, add: boolean, x0: number, y0: number, x1: number, y1: number, cutFoot?: number, bend?: PictureBend, flat?: boolean): void;
  /**
   * A frame's SHAPE in one colour, made at the draw (the lead's order of Dec 4, 2026, 1:21 PM MT, the flash of
   * a struck body made at the draw; flat-picture.ts): the frame's own alpha in the colour `rgb` at the
   * strength `alpha`, laid where and as `picture` lays the frame (the same place, size, turn and anchor;
   * `add` as there). No picture is made and none is kept; it ends no batch.
   * Use the contract's own signature: the white shape bends with the picture.
   * Absent: a sink that cannot make it (a measuring sink; the sink that cuts a solid's picture, cutBy); the
   * painter then lays its stored frame by `picture`, as today.
   */
  shapeOf?: WorldSink['shapeOf'];
}

/** The seam holds: the scene's sink is the contract's, and its shapes are the contract's, one for one. */
type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : never) : never;
export const SHAPES_ARE_THE_SEAMS: Same<ShapeName, WorldShape> = true;
export function asWorldSink(s: PictureSink): WorldSink {
  return s;
}

let lineFloor = -1;
let numberFloor = -1;

/** The least width of a mark's line in L at this picture: the plan's floor in points of the screen. */
function lineFloorL(s: PartSink): number {
  if (!s.pointL) return 0;
  if (lineFloor < 0) lineFloor = lineFloorPt();
  return lineFloor * s.pointL;
}

/** The least height of a digit in L at this picture. */
function numberFloorL(s: PartSink): number {
  if (!s.pointL) return 0;
  if (numberFloor < 0) numberFloor = numberFloorPt();
  return numberFloor * s.pointL;
}

/**
 * The line of a mark, a ring of the radius `r`: the shape's own line where it is as wide as the floor of
 * the screen or wider, else a ring whose line is the floor (rounded up to a step, never under it).
 */
function markLine(s: PartSink, shape: keyof typeof LINE_SHARE, x: number, y: number, r: number, colour: number, alpha: number): void {
  const floor = lineFloorL(s);
  if (r <= 0) return;
  if (floor <= r * LINE_SHARE[shape]) {
    s.add(shape, x, y, r, r, 0, colour, alpha);
    return;
  }
  const inner = Math.max(0, Math.floor((1 - floor / r) * RATIO.lineSteps) / RATIO.lineSteps);
  s.add('annulus', x, y, r, r, 0, colour, alpha, inner);
}

export interface Row {
  /** The ids of the stand-ins this row draws (standins.ts). */
  standIns: readonly string[];
  parts(it: DrawItem, s: PartSink): void;
}

const DIGITS: readonly StaticShape[] = ['d0', 'd1', 'd2', 'd3', 'd4', 'd5', 'd6', 'd7', 'd8', 'd9'];
const TILES: readonly StaticShape[] = ['tile0', 'tile1', 'tile2'];
const HALF_PI = Math.PI / 2;
const TAU = Math.PI * 2;

// ---------------------------------------------------------------------------------------------------
// The ground

/** A whole number from a cell of the ground: the same cell gives the same number, with no random draw. */
function cellHash(ix: number, iy: number): number {
  return mix32(mix32(ix) ^ Math.imul(mix32(iy), 31));
}

/** The looks of the ground, one a land in the plan's order: the codes of the data. The row's stand-ins lie in the same order. */
export const GROUND_LOOKS: readonly string[] = /* @__PURE__ */ (() => [FIRST_LAND, ...LAND_FLOORS.map((f) => f.land)])();

/**
 * The ground of a level, by its land (`it.look`, the land's code of the data): the first land's is the ground
 * of Phase 1 below, every other land's its own floor of lands.ts. An item with no land ('': a test's, a dev
 * page's) takes the first land's. A code the data lacks is said aloud by lands.ts.
 */
function ground(it: DrawItem, s: PartSink): void {
  if (it.look !== '' && it.look !== FIRST_LAND) {
    landFloorParts(it, s);
    return;
  }
  const w = it.x2;
  const h = it.y2;
  const p = GROUND_TILE_L;
  // One flat field under all, a tile's width past every edge; then the pattern, fixed to the ground.
  s.add('box', it.x, it.y, w + 2 * p, h + 2 * p, 0, COLOUR.ground, 1);
  const x0 = Math.floor((it.x - w / 2) / p);
  const x1 = Math.floor((it.x + w / 2) / p);
  const y0 = Math.floor((it.y - h / 2) / p);
  const y1 = Math.floor((it.y + h / 2) / p);
  for (let iy = y0; iy <= y1; iy++) {
    for (let ix = x0; ix <= x1; ix++) {
      const n = cellHash(ix, iy);
      const flip = (n >>> 8) & 1 ? -1 : 1;
      s.add(TILES[n % TILES.length]!, (ix + 0.5) * p, (iy + 0.5) * p, p * flip, p, 0, COLOUR.groundTuft[(n >>> 4) % COLOUR.groundTuft.length]!, ALPHA.tuft);
    }
  }
}

// ---------------------------------------------------------------------------------------------------
// Bodies

type BodyFn = (it: DrawItem, s: PartSink, look: BodyLook, colour: number, accent: number, a: number) => void;

/** The dark rim under a round mass of a body, so that two bodies side by side are two and no one mass. */
function rim(s: PartSink, x: number, y: number, rx: number, ry: number, r: number, a: number): void {
  s.add('disc', x, y, rx + r * RATIO.rim, ry + r * RATIO.rim, 0, COLOUR.rim, a);
}

/** One draw function for each silhouette. `r` is the body's radius of the state; all else is a share of it. */
const SILHOUETTE: Record<Silhouette, BodyFn> = {
  // Upright and round, a head forward and up, two tusks, a cleaver behind (the Boar Raider).
  biped(it, s, _look, colour, accent, a) {
    const r = it.size, f = it.facing;
    s.add('box', it.x - f * r * 0.95, it.y - r * 0.45, r * 0.3, r * 1.1, f * 0.35, accent, a);
    rim(s, it.x, it.y, r, r, r, a);
    rim(s, it.x + f * r * 0.45, it.y - r * 0.8, r * 0.62, r * 0.62, r, a);
    s.add('disc', it.x, it.y, r, r, 0, colour, a);
    s.add('disc', it.x + f * r * 0.45, it.y - r * 0.8, r * 0.62, r * 0.62, 0, colour, a);
    s.add('tri', it.x + f * r * 1.0, it.y - r * 0.7, f * r * 0.5, r * 0.22, -f * 0.5, accent, a);
    s.add('tri', it.x + f * r * 0.95, it.y - r * 0.45, f * r * 0.42, r * 0.2, -f * 0.3, accent, a);
  },
  // Low and long, a wedge head, two wings raised, a tail (the Gargoyle Hound).
  beast(it, s, _look, colour, accent, a) {
    const r = it.size, f = it.facing;
    s.add('tri', it.x - f * r * 1.7, it.y - r * 0.1, -f * r * 0.8, r * 0.3, 0, colour, a);
    s.add('tri', it.x - f * r * 0.5, it.y - r * 1.0, r * 1.3, r * 0.7, -HALF_PI - f * 0.5, accent, a);
    s.add('tri', it.x + f * r * 0.1, it.y - r * 0.95, r * 1.1, r * 0.6, -HALF_PI - f * 0.2, accent, a);
    rim(s, it.x, it.y, r * 1.45, r * 0.78, r, a);
    s.add('disc', it.x, it.y, r * 1.45, r * 0.78, 0, colour, a);
    s.add('tri', it.x + f * r * 1.6, it.y - r * 0.15, f * r * 1.0, r * 0.9, 0, colour, a);
  },
  // Round, a small head, a tall shield forward, a plume (the Ironclad Captain, the Ogre-Knight).
  shield(it, s, _look, colour, accent, a) {
    const r = it.size, f = it.facing;
    rim(s, it.x, it.y, r, r, r, a);
    rim(s, it.x, it.y - r * 0.85, r * 0.5, r * 0.5, r, a);
    s.add('disc', it.x, it.y, r, r, 0, colour, a);
    s.add('disc', it.x, it.y - r * 0.85, r * 0.5, r * 0.5, 0, colour, a);
    s.add('tri', it.x - f * r * 0.1, it.y - r * 1.55, r * 0.7, r * 0.35, -HALF_PI, accent, a);
    s.add('box', it.x + f * r * 0.95, it.y - r * 0.05, r * 0.45, r * 1.8, 0, accent, a);
  },
  // Wide, two shoulders, a small head, a long club forward (the Siege-Breaker Ogre).
  hulk(it, s, _look, colour, accent, a) {
    const r = it.size, f = it.facing;
    rim(s, it.x - r * 0.9, it.y - r * 0.4, r * 0.55, r * 0.55, r, a);
    rim(s, it.x + r * 0.9, it.y - r * 0.4, r * 0.55, r * 0.55, r, a);
    rim(s, it.x, it.y, r * 1.15, r, r, a);
    rim(s, it.x, it.y - r * 0.95, r * 0.42, r * 0.42, r, a);
    s.add('disc', it.x - r * 0.9, it.y - r * 0.4, r * 0.55, r * 0.55, 0, colour, a);
    s.add('disc', it.x + r * 0.9, it.y - r * 0.4, r * 0.55, r * 0.55, 0, colour, a);
    s.add('disc', it.x, it.y, r * 1.15, r, 0, colour, a);
    s.add('disc', it.x, it.y - r * 0.95, r * 0.42, r * 0.42, 0, colour, a);
    s.add('box', it.x + f * r * 1.5, it.y - r * 0.7, r * 0.42, r * 2.3, f * 0.6, accent, a);
    s.add('disc', it.x + f * r * 2.1, it.y - r * 1.6, r * 0.45, r * 0.45, 0, accent, a);
  },
  // A body of a land not yet built: a disc and a wedge the way it faces.
  plain(it, s, _look, colour, accent, a) {
    const r = it.size, f = it.facing;
    rim(s, it.x, it.y, r, r, r, a);
    s.add('disc', it.x, it.y, r, r, 0, colour, a);
    s.add('tri', it.x + f * r * 0.9, it.y, f * r * 0.7, r * 0.7, 0, accent, a);
  },
};

function spikes(it: DrawItem, s: PartSink, count: number, colour: number, a: number): void {
  const r = it.size;
  for (let i = 0; i < count; i++) {
    const ang = (i / count) * TAU - HALF_PI;
    const d = r * (RATIO.formRing + RATIO.spike / 2);
    s.add('tri', it.x + Math.cos(ang) * d, it.y + Math.sin(ang) * d, r * RATIO.spike, r * RATIO.spike, ang, colour, a);
  }
}

/** The mark of a form, laid under the body: what tells an elite, a named elite, a giant and a boss from a regular. */
const FORM_MARK: Record<EnemyForm, (it: DrawItem, s: PartSink, a: number) => void> = {
  regular() {},
  elite(it, s, a) {
    s.add('edge', it.x, it.y, it.size * RATIO.formRing, it.size * RATIO.formRing, 0, COLOUR.elite, a);
    spikes(it, s, 3, COLOUR.elite, a);
  },
  namedElite(it, s, a) {
    const r = it.size;
    s.add('edge', it.x, it.y, r * RATIO.formRing, r * RATIO.formRing, 0, COLOUR.elite, a);
    s.add('edge', it.x, it.y, r * RATIO.formRingOuter, r * RATIO.formRingOuter, 0, COLOUR.namedElite, a);
    // A banner on a pole behind him.
    s.add('box', it.x - it.facing * r * 1.2, it.y - r * 1.3, r * 0.12, r * 2.6, 0, COLOUR.namedElite, a);
    s.add('tri', it.x - it.facing * r * 1.65, it.y - r * 2.2, -it.facing * r * 0.9, r * 0.7, 0, COLOUR.elite, a);
  },
  giant(it, s, a) {
    s.add('edge', it.x, it.y, it.size * RATIO.formRing, it.size * RATIO.formRing, 0, COLOUR.giant, a);
    spikes(it, s, 6, COLOUR.giant, a);
  },
  boss(it, s, a) {
    const colour = it.flags & FLAG.open ? COLOUR.bossOpen : COLOUR.boss;
    s.add('edge', it.x, it.y, it.size * RATIO.formRing, it.size * RATIO.formRing, 0, colour, a);
    s.add('edge', it.x, it.y, it.size * RATIO.formRingOuter, it.size * RATIO.formRingOuter, 0, colour, a);
    spikes(it, s, 10, colour, a);
  },
  helper(it, s, a) {
    s.add('edgeThin', it.x, it.y, it.size * RATIO.formRing, it.size * RATIO.formRing, 0, COLOUR.helper, a);
  },
  event(it, s, a) {
    s.add('dash', it.x, it.y, it.size * RATIO.formRing, it.size * RATIO.formRing, 0, COLOUR.event, a);
  },
  // A boss's part that is a target (EnemyForm 'part', CONTRACT 3, B15): no mark of a form.
  part() {},
  // A summoned child (EnemyForm 'child', CONTRACT 3, E2): no mark of a form.
  child() {},
};

function shadow(it: DrawItem, s: PartSink, half: number): void {
  s.add('disc', it.x, it.y + it.size * RATIO.shadowDrop, half * RATIO.shadowX, it.size * RATIO.shadowY, 0, COLOUR.shadow, ALPHA.shadow);
}

function enemy(it: DrawItem, s: PartSink): void {
  // A dead body has no stand-in: the burst is the stand-in's death (model.ts lists a dead body for a painter alone).
  if (it.deadAt !== undefined) return;
  const look = bodyLook(it.look);
  const mark = FORM_MARK[it.form as EnemyForm];
  if (!mark) throw new Error(`The scene has no row for the enemy form "${it.form}" (body ${it.look}, id ${it.id})`);
  // A hit body by the word of the player's `flashing` (model.ts, setFlashing; game-plan/GAME-PLAN-settings.md
  // l.36, l.97): on, drawn white; reduced, "a gentle 0.05 s opacity tint with no bright pulse", its own
  // colours a little thinner; off, as if not hit, whatever flag came.
  const hit = (it.flags & FLAG.flash) !== 0;
  const gentle = hit && s.flashing === FLASHING.reduced;
  const flash = hit && !gentle && s.flashing !== FLASHING.off;
  const a = (it.flags & FLAG.untargetable ? ALPHA.untargetable : 1) * (gentle ? ALPHA.hitTint : 1);
  // The pulse's colour is the data's (kit/addenda/047, rule 2: read, not typed).
  const pulse = hitFlashColour();
  const r = it.size;
  if (it.windPart) {
    // The second item of a winding body (model.ts): its striking part alone, over the rider. On a dark rim,
    // as every mass of a body is, so that it stays apart from the pack and from the knight.
    // PICK, game-plan/ENEMIES-behaviours.md l.81 ("The wind-up is the warning"): the part is laid in a
    // warning's own colour and not in the body's accent, which is the knight's mount's cream on a Boar
    // Raider and cannot be told from him. The item carries no damage class, so it is the stand-in's colour
    // of a ground mark of the middle class (COLOUR.tell.Hit) for every card.
    const w = it.wind;
    const share = Math.abs(w);
    const by = r * (w < 0 ? w * RATIO.windBack : w * RATIO.windAhead);
    const px = it.x + it.windX * (by + r * RATIO.windPartAt), py = it.y + it.windY * (by + r * RATIO.windPartAt);
    const long = r * RATIO.windPartLong * share, wide = r * RATIO.windPartWide * share;
    const turn = Math.atan2(it.windY, it.windX);
    s.add('tri', px, py, long + 2 * r * RATIO.rim, wide + 2 * r * RATIO.rim, turn, COLOUR.rim, a);
    s.add('tri', px, py, long, wide, turn, flash ? pulse : COLOUR.tell.Hit, a);
    return;
  }
  shadow(it, s, r);
  mark(it, s, a);
  // The wind-up by code (kinds.ts, windShare; the manager's BUILD-24 point 1): through a tell the body is
  // drawn back along the locked aim, off its shadow and its form's mark, which keep the place the rules
  // hold; at the strike it is let go, ahead of its place, and comes back to it by the strike's end. The
  // striking part, a point in a warning's colour ahead of it along the aim, grows as it winds:
  // it is laid by the body's second item, over the rider (above; model.ts).
  // PICK, game-plan/ENEMIES-animation.md l.29 and l.50: the plan names a regular's layers (the body key and
  // "the striking part") and, for a body with no moving layer, "the code squash and tilt carry the motion";
  // a squash of 8% and a tilt of 8 degrees cannot be read on a stand-in of discs, so the lead's pick stands
  // (5:17 AM MT, Dec 3, 2026: "the body drawn back along `dir` and let go at the strike").
  const w = it.wind;
  const x = it.x, y = it.y;
  if (w !== 0) {
    const by = r * (w < 0 ? w * RATIO.windBack : w * RATIO.windAhead);
    it.x = x + it.windX * by;
    it.y = y + it.windY * by;
    it.size = r * (1 + RATIO.windSwell * Math.abs(w));
  }
  SILHOUETTE[look.silhouette](it, s, look, flash ? pulse : look.colour, flash ? pulse : look.accent, a);
  if (w !== 0) {
    it.x = x;
    it.y = y;
    it.size = r;
  }
}

/**
 * A status mark of a body (the row `status`, kit/REQUESTS.md R62): by its look, a slowed body's ring, a
 * stunned body's mark over it, a gold carrier's dot. An item of its own, listed right after its body, so
 * that a painter who is not the body's can take each look; `size` is the body's radius, `flags` the body's.
 */
function status(it: DrawItem, s: PartSink): void {
  const r = it.size;
  const a = it.flags & FLAG.untargetable ? ALPHA.untargetable : 1;
  switch (it.look as StatusLook) {
    // A harmless cue (game-plan/LEAD-RULINGS.md l.377, LR290 (2): "A ring-shaped cue is broken into
    // separated segments", no closed outline, no glow, no fill; the manager's BUILD-31, 8 (d)): dashes.
    case 'slowed': s.add('dash', it.x, it.y, r * 1.15, r * 1.15, 0, COLOUR.slow, a); break;
    case 'stunned': s.add('dash', it.x, it.y - r * 1.5, r * 0.6, r * 0.6, 0, COLOUR.stun, a); break;
    // The ice of a Freeze (kinds.ts, STATUS_FROZEN): a pale block over the body, through which it is seen.
    case 'frozen': s.add('box', it.x, it.y, r * 2.4, r * 2.4, 0, COLOUR.ice, a * ALPHA.ice); break;
    case 'gold': s.add('disc', it.x, it.y + r * 0.2, r * 0.32, r * 0.32, 0, COLOUR.goldCarrier, a); break;
    default: throw new Error(`The scene has no row for the status mark "${it.look}" (body ${it.id}): its rows are ${STATUS_LOOKS.join(', ')}`);
  }
}

/**
 * The gold cue of an elite going off at a boss's warning (the row `ring`, the look `going`, R36): two points
 * ahead of him the way he goes (the form's own gold, never a danger's red). `size` is his radius, `angle`
 * his way. The cue of an elite coming on through an edge of the view (the look `coming`: a first arrival, a
 * re-entry from far behind, a return after a middle boss) is the same two points, ahead of him the way he
 * comes, held inside the view while he is outside it.
 */
function goingCue(it: DrawItem, s: PartSink): void {
  const r = it.size;
  const ahead = r * RATIO.formRing;
  const dx = Math.cos(it.angle);
  const dy = Math.sin(it.angle);
  const coming = it.look === RING_COMING;
  // A coming one outside the view: how far along his way the view's edge lies (`x2`, `y2`, his place held
  // to the view). The points are laid from that place, the first no nearer the edge than its own size, so
  // that the cue is seen before he is; once he is in, they stand ahead of his body as the going's do.
  const edge = coming ? (it.x2 - it.x) * dx + (it.y2 - it.y) * dy : 0;
  const fromX = coming ? it.x2 - dx * edge : it.x;
  const fromY = coming ? it.y2 - dy * edge : it.y;
  for (const step of [RATIO.leavingNear, RATIO.leavingFar]) {
    const at = Math.max(ahead * step, coming ? edge + r * RATIO.leavingPoint + ahead * (step - RATIO.leavingNear) : 0);
    s.add('tri', fromX + dx * at, fromY + dy * at, r * RATIO.leavingPoint, r * RATIO.leavingPoint, it.angle, COLOUR.elite, 1);
  }
}

/**
 * The health mark of a body (the row `health`, kit/REQUESTS.md R38): a dark bar with its middle at the
 * item's place and the share left, from its left end. `size` is the body's radius.
 */
function health(it: DrawItem, s: PartSink): void {
  const r = it.size;
  const a = it.flags & FLAG.untargetable ? ALPHA.untargetable : 1;
  const wide = r * RATIO.hpWide;
  const tall = r * RATIO.hpTall;
  s.add('box', it.x, it.y, wide * RATIO.hpBackWide, tall * RATIO.hpBackTall, 0, COLOUR.hpBack, a);
  if (it.value > 0) s.add('box', it.x - (wide * (1 - it.value)) / 2, it.y, wide * it.value, tall, 0, COLOUR.hpFill, a);
}

function rider(it: DrawItem, s: PartSink): void {
  // The ring of his safety (kinds.ts, RIDER_FORM; R85): the picture is his painter's, and the scene lays
  // nothing of it on the floor (game-plan/LEAD-RULINGS.md l.377, LR290 (1)).
  if (it.form === RIDER_FORM.safetyRing) return;
  const r = it.size;
  const half = it.size2;
  const f = it.facing;
  const a = it.flags & FLAG.down ? ALPHA.down : 1;
  const flash = (it.flags & FLAG.flash) !== 0;
  // His flash at a hit: the data's colour of a hit's pulse, read and not typed (the mapper's row O2515, by
  // the lead's word of Dec 9, 2026, 10:23 PM MT: the stand-in follows the painted knight's flash, which the
  // knight's painter lays in `HitFlash_rgb`; kit/addenda/047, rule 4: "until a sheet of his shows it in this
  // colour"). A working pick: it falls if Brandon refuses the colour on the knight. To undo: a colour of
  // standin-style.ts in the place of `pulse`.
  const pulse = flash ? hitFlashColour() : 0;
  const horse = flash ? pulse : COLOUR.horse;
  const dark = flash ? pulse : COLOUR.horseDark;
  const steel = flash ? pulse : COLOUR.knight;
  shadow(it, s, half);
  // The ground ring under him: where the player's eye goes first in a crowd.
  // Separated dashes, as every harmless thing's ring (LEAD-RULINGS.md l.377, LR290 (1), (2); the lead's ruling
  // of Dec 3, 2026, 1:52 PM MT: "A stand-in for a harmless thing is held to the same line").
  s.add('dash', it.x, it.y + r * RATIO.shadowDrop, half * RATIO.riderMark, half * RATIO.riderMark * RATIO.shadowY, 0, COLOUR.riderMark, ALPHA.riderMark * a);
  // The mount, one L from rump to muzzle (the plan's measure, BALANCE-feel.md l.19), seen from the side so
  // that it reads as a horse when small: a long barrel from the rump forward, a neck that rises, a head
  // that ends at the muzzle, an ear, a mane, a tail, and four legs apart, each with a hoof. Every mass and
  // every leg lies on a dark rim, so the whole outline holds against the ground and a crowd.
  const edge = r * RATIO.rim;
  const barrelX = it.x - f * half * 0.4;
  const barrelRx = half * 0.6;
  const barrelRy = r * 0.62;
  const headX = it.x + f * half * 0.7;
  const headY = it.y - r * 1.2;
  const headRx = half * 0.3;
  const headRy = r * 0.36;
  // The neck: from the barrel's fore end up to the head.
  const neckFromX = it.x + f * half * 0.05;
  const neckFromY = it.y - r * 0.2;
  const neckToX = it.x + f * half * 0.55;
  const neckToY = it.y - r * 1.05;
  const neckX = (neckFromX + neckToX) / 2;
  const neckY = (neckFromY + neckToY) / 2;
  const neckLong = Math.hypot(neckToX - neckFromX, neckToY - neckFromY) + r * 0.3;
  const neckWide = r * 0.62;
  const neckTurn = Math.atan2(neckToX - neckFromX, neckFromY - neckToY);
  // The tail, behind the rump.
  s.add('box', it.x - f * half * 1.08, it.y + r * 0.25, r * 0.3 + edge, r * 1.0 + edge, f * 0.35, COLOUR.rim, a);
  s.add('box', it.x - f * half * 1.08, it.y + r * 0.25, r * 0.3, r * 1.0, f * 0.35, dark, a);
  // Four legs: the far pair darker and a little back, the near pair in the coat's colour.
  const legTall = r * 1.15;
  const legWide = r * 0.24;
  const legY = it.y + r * 0.95;
  for (const [at, near] of [[-0.62, false], [0.02, false], [-0.86, true], [-0.16, true]] as const) {
    const x = it.x + f * at * half;
    s.add('box', x, legY, legWide + edge, legTall + edge, 0, COLOUR.rim, a);
    s.add('box', x, legY, legWide, legTall, 0, near ? horse : dark, a);
    s.add('box', x, legY + legTall / 2 - r * 0.1, legWide, r * 0.2, 0, COLOUR.rim, a);
  }
  rim(s, barrelX, it.y, barrelRx, barrelRy, r * 0.6, a);
  s.add('box', neckX, neckY, neckWide + edge, neckLong + edge, neckTurn, COLOUR.rim, a);
  rim(s, headX, headY, headRx, headRy, r * 0.6, a);
  s.add('tri', headX - f * headRx * 0.55, headY - headRy * 1.15, r * 0.5, r * 0.34, -Math.PI / 2, COLOUR.rim, a);
  s.add('disc', barrelX, it.y, barrelRx, barrelRy, 0, horse, a);
  s.add('box', neckX, neckY, neckWide, neckLong, neckTurn, horse, a);
  // The mane, along the neck's back.
  s.add('box', neckX - f * neckWide * 0.42, neckY - r * 0.12, neckWide * 0.3, neckLong * 0.8, neckTurn, dark, a);
  s.add('disc', headX, headY, headRx, headRy, 0, horse, a);
  s.add('tri', headX - f * headRx * 0.55, headY - headRy * 1.1, r * 0.34, r * 0.2, -Math.PI / 2, horse, a);
  s.add('disc', headX + f * headRx * 0.1, headY - headRy * 0.2, r * 0.07, r * 0.07, 0, COLOUR.rim, a);
  // The knight, seated on the barrel behind the neck: a cape behind, a body, a helm, a lance held forward.
  const seatX = it.x - f * half * 0.3;
  rim(s, seatX, it.y - r * 1.15, r * 0.6, r * 0.8, r * 0.6, a);
  rim(s, seatX + f * r * 0.08, it.y - r * 2.1, r * 0.45, r * 0.45, r * 0.6, a);
  s.add('tri', seatX - f * r * 0.85, it.y - r * 1.05, -f * r * 1.3, r * 1.2, 0, flash ? pulse : COLOUR.cape, a);
  s.add('disc', seatX, it.y - r * 1.15, r * 0.6, r * 0.8, 0, steel, a);
  s.add('disc', seatX + f * r * 0.08, it.y - r * 2.1, r * 0.45, r * 0.45, 0, steel, a);
  s.add('box', it.x + f * half * 0.75, it.y - r * 0.85, half * 2.4, r * 0.14, -f * 0.1, COLOUR.lance, a);
}

// ---------------------------------------------------------------------------------------------------
// Hazards, the arena ring, shots

interface HazardRow { shape: HazardShape; tell: number; strike: number }
const HAZARD_ROWS = new Map<string, HazardRow>();
for (const shape of HAZARD_SHAPES) {
  for (const cls of DAMAGE_CLASSES) HAZARD_ROWS.set(`${shape}.${cls}`, { shape, tell: COLOUR.tell[cls as DamageClass], strike: COLOUR.strike[cls as DamageClass] });
}

/**
 * A part laid as any part, or, `washed`, as a part of a danger mark's wash: counted where the sink counts
 * (src/contracts/world.ts, `wash`; kit/REQUESTS.md R28), and through `add` where it does not.
 */
function lay(s: PartSink, washed: boolean, shape: ShapeName, x: number, y: number, sx: number, sy: number, rot: number, colour: number, alpha: number, p0?: number, p1?: number): void {
  if (washed && s.wash) s.wash(shape, x, y, sx, sy, rot, colour, alpha, p0, p1);
  else s.add(shape, x, y, sx, sy, rot, colour, alpha, p0, p1);
}

/** A capsule from one place to another: a box its length and a half disc at each end, so no part lies over another. */
function capsule(s: PartSink, x0: number, y0: number, x1: number, y1: number, r: number, colour: number, alpha: number, washed = false): void {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const len = Math.hypot(dx, dy);
  if (len === 0) {
    lay(s, washed, 'disc', x0, y0, r, r, 0, colour, alpha);
    return;
  }
  const turn = Math.atan2(dy, dx);
  lay(s, washed, 'box', (x0 + x1) / 2, (y0 + y1) / 2, len, 2 * r, turn, colour, alpha);
  lay(s, washed, 'half', x1, y1, r, r, turn, colour, alpha);
  lay(s, washed, 'half', x0, y0, r, r, turn + Math.PI, colour, alpha);
}

/**
 * A lane with square ends (a hazard's row of a box, model.ts: `size2` its half length, `angle` its way, its
 * middle half way between its two ends; footprint.ts, Lane): its rectangle, from its back flat end on over
 * the share `t` of its length. Nothing round is laid: what is drawn is the box that hurts.
 */
function squareLane(s: PartSink, washed: boolean, it: DrawItem, t: number, colour: number, alpha: number): void {
  const back = it.size2 * (t - 1);
  lay(s, washed, 'box', (it.x + it.x2) / 2 + Math.cos(it.angle) * back, (it.y + it.y2) / 2 + Math.sin(it.angle) * back, 2 * it.size2 * t, 2 * it.size, it.angle, colour, alpha);
}

/** The edge of a rectangle about (x, y), `half` its half length along `turn` and `r` its half width: its two long sides and its two ends, each `w` wide and inside it. */
function rectEdge(s: PartSink, x: number, y: number, half: number, r: number, turn: number, w: number, colour: number, alpha: number, broken: boolean): void {
  const ux = Math.cos(turn);
  const uy = Math.sin(turn);
  for (const side of [-1, 1]) {
    sideLine(s, x - uy * (r - w / 2) * side, y + ux * (r - w / 2) * side, 2 * half, w, turn, colour, alpha, broken);
    sideLine(s, x + ux * (half - w / 2) * side, y + uy * (half - w / 2) * side, 2 * r, w, turn + Math.PI / 2, colour, alpha, broken);
  }
}

/**
 * The hole of a mark that has one (kinds.ts, DrawItem.hole; kit/REQUESTS.md R81), as the stand-in reads it:
 * the four sides of its rectangle, each a thin pale line inside it, laid over the mark's own parts. Pale,
 * the notice's colour, and never the danger's (game-plan/boss-cards/LA7-gloaming-glade.md l.53: "The strip's
 * edges are drawn with a thin ivory line, never the danger colour"). A hole with no length lays nothing.
 * PICK (the same line, "left unfilled behind it"; the stand-in's parts are whole shapes laid over each
 * other and none takes a rectangle out of another): the stand-in still FILLS inside the hole and only lines
 * it, so the safe strip is shown by its edges and not by bare floor; wrong toward danger only, and only
 * where no painter of the marks answers. To undo: this function, when a part can be cut.
 */
function holeEdge(it: DrawItem, s: PartSink): void {
  const hole = it.hole;
  if (hole === undefined || hole.size2 <= 0 || hole.size <= 0) return;
  const line = Math.max(hole.size * RATIO.warningEdge, lineFloorL(s));
  rectEdge(s, (hole.x + hole.x2) / 2, (hole.y + hole.y2) / 2, hole.size2, hole.size, hole.angle, line, COLOUR.warning, ALPHA.warningEdge, false);
}

/**
 * THE LINE of a danger mark as the stand-in reads it (kinds.ts, DrawItem.line; kit/REQUESTS.md R123;
 * kit/addenda/029-the-pale-line-of-a-danger-mark.md, rules 2 to 4 and 7): the mark's pale edge and nothing
 * else of the mark, over the bodies; a holed mark's on the hole's edge too (holeEdge, laid after it). Pale, the notice's colour (holeEdge), and
 * never the danger's; no wash, no fill.
 *  - "No line is drawn where an item has a maker and the sink lacks the word, and never across the maker's
 *    own body" (R123). PICK (the stand-in has no part for an edge in pieces, and where the maker's pictures
 *    were laid a painter of src/world/ lays the bodies): where the sink answers a box for the maker the
 *    stand-in lays NO line at all; where it answers null (the maker is a stand-in's disk, or gone) the line
 *    is laid whole. Less line and never one across a painted body. To undo: cut the edge at the box.
 *  - The shapes the stand-in has an edge for: a round mark and a ring (their rim, one thin ring), a lane
 *    with square ends (its rectangle's four sides). PICK (no part of the stand-in is the edge of a sector,
 *    of a lane with round ends or of a mark cut at the walls): those lay no line. To undo: a part for each.
 */
/**
 * Whether the stand-in lays a mark's line at all (addendum 029, rule 4, and the PICK of hazardLine): a mark
 * with no maker, always; one with a maker, where the sink can be asked and answers no box for him.
 */
function lineStands(it: DrawItem, s: PartSink): boolean {
  return it.maker === undefined || (s.laidBox !== undefined && s.laidBox(it.maker) === null);
}

function hazardLine(it: DrawItem, s: PartSink): void {
  const row = HAZARD_ROWS.get(it.look);
  if (!row) throw new Error(`The scene has no row for the hazard look "${it.look}" (hazard ${it.id})`);
  if (!lineStands(it, s)) return;
  if (it.cut) return;
  // THE EDGES over the weapons' shapes (kinds.ts, DrawItem.edges): the two edge lines and nothing else, the
  // dark outer one on the mark's own edge and the pale inner one right inside it, each as wide as the
  // stand-in's line. PICK (the stand-in has no dark line of a mark: the painted marks have, src/world/marks):
  // the stand-in's rim colour, at the pale line's strength. The shapes are the line's (hazardLine, above):
  // a sector and a lane with round ends lay none. The knight's box is not asked: a stand-in's sink has no
  // word for it (the NEED of DrawItem.edges).
  const edges = it.edges === true;
  if (row.shape === 'circle' || row.shape === 'ring') {
    if (edges) markLine(s, 'edgeThin', it.x, it.y, it.size, COLOUR.rim, ALPHA.warningEdge);
    markLine(s, 'edgeThin', it.x, it.y, edges ? it.size * (1 - LINE_SHARE.edgeThin) : it.size, COLOUR.warning, ALPHA.warningEdge);
  } else if (row.shape === 'capsule' && it.size2 > 0) {
    const line = Math.max(it.size * RATIO.warningEdge, lineFloorL(s));
    const x = (it.x + it.x2) / 2;
    const y = (it.y + it.y2) / 2;
    if (edges) rectEdge(s, x, y, it.size2, it.size, it.angle, line, COLOUR.rim, ALPHA.warningEdge, false);
    const inset = edges ? line : 0;
    rectEdge(s, x, y, it.size2 - inset, it.size - inset, it.angle, line, COLOUR.warning, ALPHA.warningEdge, false);
  }
}

/**
 * A hazard by its shape, in two readings. The tell: its edge at full size and a fill that grows to meet it
 * as the tell runs. The strike: the whole shape, bright. Its second item (kinds.ts, DrawItem.line) is its
 * line alone (hazardLine).
 */
function hazard(it: DrawItem, s: PartSink): void {
  const row = HAZARD_ROWS.get(it.look);
  if (!row) throw new Error(`The scene has no row for the hazard look "${it.look}" (hazard ${it.id})`);
  if (it.form !== 'tell' && it.form !== 'live') throw new Error(`The scene has no row for the hazard phase "${it.form}" (hazard ${it.id})`);
  if (it.line === true) {
    hazardLine(it, s);
    return;
  }
  const tell = it.form === 'tell';
  const colour = tell ? row.tell : row.strike;
  const whole = tell ? ALPHA.tellFill : ALPHA.strike;
  // The faint fill of a tell is the mark's wash: the one who draws counts it, and no pixel carries more than
  // `mark_overlap_wash_cap` of them (kit/REQUESTS.md R28). PICK (game-plan/GAME-PLAN-settings.md l.167,
  // l.168: the wash is counted, "Fronts, lines and the Bolt's track are not counted or capped"; the stand-in
  // of a strike is one fill, which the plan names neither): a strike's fill is its front, and is not counted.
  // THE FILL THAT GROWS AS THE TELL RUNS IS A PART OF THE SAME WASH (row O407; until Dec 10, 2026 it was laid
  // through `add` as "the stand-in's front of the tell", uncounted, and where tells lay over each other it
  // stacked: one tell more than the cap, each only just begun, weighed more at its middle than one strike,
  // against the why of l.167, "a pile of attacks that have only just begun must never look like one").
  // PICK (l.168's fronts are lines and bands of a painted mark; a fill over the mark's whole grown part is
  // its wash): where the sink counts (`wash`), the grown part is laid FIRST, at what the faint fill and the
  // growing fill weighed together there (`grown`), and the faint fill after it under the same number, so the
  // one who draws lays the faint fill only where the grown part is not (wash.ts l.8 to l.11): one tell alone
  // is the picture it was, and a pile is counted. A sink that does not count is laid as before. To undo:
  // `counted` false.
  const washed = tell;
  const counted = tell && s.wash !== undefined;
  const grown = whole + (1 - whole) * ALPHA.tellGrow;
  const r = it.size;
  switch (row.shape) {
    case 'circle':
      if (it.cut) {
        cutMark(it, s, washed, colour, whole, tell);
        break;
      }
      if (counted) lay(s, true, 'discBig', it.x, it.y, r * it.t, r * it.t, 0, colour, grown);
      lay(s, washed, 'discBig', it.x, it.y, r, r, 0, colour, whole);
      if (tell && !counted) s.add('discBig', it.x, it.y, r * it.t, r * it.t, 0, colour, ALPHA.tellGrow);
      markLine(s, 'edgeThin', it.x, it.y, r, colour, ALPHA.tellEdge);
      break;
    case 'capsule':
      if (it.size2 > 0) {
        // A box: its rectangle, and in the tell a fill that grows from its back end to its far end.
        if (counted && it.t > 0) squareLane(s, true, it, it.t, colour, grown);
        squareLane(s, washed, it, 1, colour, whole);
        if (tell && !counted && it.t > 0) squareLane(s, false, it, it.t, colour, ALPHA.tellGrow);
        break;
      }
      if (counted) capsule(s, it.x, it.y, it.x + (it.x2 - it.x) * it.t, it.y + (it.y2 - it.y) * it.t, r, colour, grown, true);
      capsule(s, it.x, it.y, it.x2, it.y2, r, colour, whole, washed);
      if (tell && !counted) capsule(s, it.x, it.y, it.x + (it.x2 - it.x) * it.t, it.y + (it.y2 - it.y) * it.t, r, colour, ALPHA.tellGrow);
      break;
    case 'sector': {
      if (it.cut) {
        cutMark(it, s, washed, colour, whole, tell);
        break;
      }
      const inner = r > 0 ? it.size2 / r : 0;
      // The fill grows from the inner edge to the outer.
      const reach = it.size2 + (r - it.size2) * it.t;
      if (counted && reach > 0) lay(s, true, 'sector', it.x, it.y, reach, reach, it.angle, colour, grown, it.arc, it.size2 / reach);
      lay(s, washed, 'sector', it.x, it.y, r, r, it.angle, colour, whole, it.arc, inner);
      if (tell && !counted && reach > 0) s.add('sector', it.x, it.y, reach, reach, it.angle, colour, ALPHA.tellGrow, it.arc, it.size2 / reach);
      break;
    }
    case 'ring': {
      if (it.cut) {
        cutMark(it, s, washed, colour, whole, tell);
        break;
      }
      const inner = r > 0 ? it.size2 / r : 0;
      const reach = it.size2 + (r - it.size2) * it.t;
      if (counted && reach > 0) lay(s, true, 'annulus', it.x, it.y, reach, reach, 0, colour, grown, it.size2 / reach);
      lay(s, washed, 'annulus', it.x, it.y, r, r, 0, colour, whole, inner);
      if (tell && !counted && reach > 0) s.add('annulus', it.x, it.y, reach, reach, 0, colour, ALPHA.tellGrow, it.size2 / reach);
      markLine(s, 'edgeThin', it.x, it.y, r, colour, ALPHA.tellEdge);
      break;
    }
  }
}

/**
 * A round mark, a ring or a sector cut at the walls (kinds.ts, DrawItem.cut; wall-clip.ts): each piece that is left as
 * a wedge of the mark, from its hole (a ring's `size2`, else its middle) to the piece's reach, and in the
 * tell the fill that grows inside it. No edge line: the stand-in has no part for an edge in pieces, and a
 * whole one would show the mark behind the wall.
 */
function cutMark(it: DrawItem, s: PartSink, washed: boolean, colour: number, whole: number, tell: boolean): void {
  const counted = tell && s.wash !== undefined;
  const grown = whole + (1 - whole) * ALPHA.tellGrow;
  for (const p of it.cut!) {
    const r = Math.min(it.size, p.r);
    if (!(r > it.size2)) continue;
    const dir = (p.from + p.to) / 2;
    const half = (p.to - p.from) / 2;
    const reach = Math.min(r, it.size2 + (it.size - it.size2) * it.t);
    // The grown part first where the sink counts, the faint fill after it under the same number (hazard, above).
    if (counted && reach > it.size2) lay(s, true, 'sector', it.x, it.y, reach, reach, dir, colour, grown, half, it.size2 / reach);
    lay(s, washed, 'sector', it.x, it.y, r, r, dir, colour, whole, half, it.size2 / r);
    if (tell && !counted && reach > it.size2) s.add('sector', it.x, it.y, reach, reach, dir, colour, ALPHA.tellGrow, half, it.size2 / reach);
  }
}

/**
 * The warning of an event, by its shape: a pale notice on the ground that hurts nobody. A faint fill, a fill
 * that grows as the warning runs, and an edge line; a lane has chevrons the way it runs, a ring has its gap
 * left open. The mark of a hazard whose effect is solid is its shape's edge in pieces, and no fill.
 */
function warning(it: DrawItem, s: PartSink): void {
  const c = COLOUR.warning;
  const r = it.size;
  const line = Math.max(r * RATIO.warningEdge, lineFloorL(s));
  if (it.look === WARNING_SOLID || it.look === WARNING_NEUTRAL) {
    // The tell of a thing that will stand solid (kinds.ts, WARNING_SOLID; game-plan/ENEMIES-behaviours.md
    // l.562, "neutral broken tan bracket"): the edge of its shape in pieces, pale, and no more. None of
    // danger's shapes (LEAD-RULINGS.md l.377, LR290): no fill, no line that closes, nothing that grows.
    // The mark of every other hazard with an effect (kinds.ts, WARNING_NEUTRAL) is drawn the same by this
    // stand-in: the two are told apart by the marks' painter, by the look's word.
    if (!shapeEdge(it, s, line, c, ALPHA.warningEdge, true)) throw new Error(`The scene has no row for the mark "${it.look}" of the shape "${String(it.shape)}" (warning ${it.id})`);
    return;
  }
  // An entry mark of a boss's call (kinds.ts, WARNING_ENTRY) is drawn as a circle's warning is.
  switch ((it.look === WARNING_ENTRY ? 'circle' : it.look) as HazardShape) {
    case 'circle':
      s.add('discBig', it.x, it.y, r, r, 0, c, ALPHA.warningFill);
      s.add('discBig', it.x, it.y, r * it.t, r * it.t, 0, c, ALPHA.warningGrow);
      markLine(s, 'edge', it.x, it.y, r, c, ALPHA.warningEdge);
      break;
    case 'capsule': {
      const dx = it.x2 - it.x;
      const dy = it.y2 - it.y;
      const len = Math.hypot(dx, dy);
      if (it.size2 > 0) {
        // A box: its rectangle and its two edge lines, each as long as the box.
        squareLane(s, false, it, 1, c, ALPHA.warningFill);
        for (const side of [-1, 1]) s.add('box', (it.x + it.x2) / 2 + Math.sin(it.angle) * r * side, (it.y + it.y2) / 2 - Math.cos(it.angle) * r * side, 2 * it.size2, line, it.angle, c, ALPHA.warningEdge);
      } else capsule(s, it.x, it.y, it.x2, it.y2, r, c, ALPHA.warningFill);
      if (len === 0) break;
      const ux = dx / len;
      const uy = dy / len;
      const turn = Math.atan2(dy, dx);
      // The two edge lines of the lane, and chevrons along its middle the way it runs.
      if (!(it.size2 > 0)) for (const side of [-1, 1]) s.add('box', (it.x + it.x2) / 2 - uy * r * side, (it.y + it.y2) / 2 + ux * r * side, len, line, turn, c, ALPHA.warningEdge);
      const step = r * RATIO.chevronStep;
      const count = Math.floor(len / step);
      const from = (len - count * step) / 2;
      for (let i = 0; i <= count; i++) {
        const d = from + i * step;
        s.add('tri', it.x + ux * d, it.y + uy * d, r * RATIO.chevron, r * RATIO.chevron * 2, turn, c, ALPHA.warningGrow + (ALPHA.warningEdge - ALPHA.warningGrow) * it.t);
      }
      break;
    }
    case 'sector': {
      const inner = r > 0 ? it.size2 / r : 0;
      s.add('sector', it.x, it.y, r, r, it.angle, c, ALPHA.warningFill + ALPHA.warningGrow * it.t, it.arc, inner);
      break;
    }
    case 'ring': {
      const inner = r > 0 ? it.size2 / r : 0;
      // A whole ring, or the ring less its gap: an arc that faces away from the gap and stops at its two sides.
      if (it.arc > 0) s.add('sector', it.x, it.y, r, r, it.angle + Math.PI, c, ALPHA.warningFill + ALPHA.warningEdge * it.t * 0.5, Math.PI - it.arc, inner);
      else s.add('annulus', it.x, it.y, r, r, 0, c, ALPHA.warningFill + ALPHA.warningEdge * it.t * 0.5, inner);
      break;
    }
    default:
      throw new Error(`The scene has no row for the warning look "${it.look}" (warning ${it.id})`);
  }
}

let arenaBand = -1;
let arenaShare = -1;

/**
 * A boss's ring. Its band lies outside the wall, as wide as the plan's (BALANCE-feel.md l.132): in the boss's
 * warning it is all there is, at the plan's share of its strength, with no wall (ENEMIES-bosses.md l.78);
 * locked, it is whole and the wall rises on its inner edge (`t` the share of the rise done); when the boss
 * is dead the wall is gone and the band fades (`t` the share of the fade done). The wall's line is held at
 * the screen's floor.
 */
function arena(it: DrawItem, s: PartSink): void {
  const r = it.size;
  if (r <= 0) return;
  if (arenaBand < 0) { arenaBand = arenaBandL(); arenaShare = arenaWarningShare(); }
  const t = Math.min(Math.max(it.t, 0), 1);
  const dead = it.form === 'dead';
  const locked = (it.flags & FLAG.set) !== 0 && !dead;
  const outer = r + arenaBand;
  const strength = dead ? 1 - t : locked ? 1 : arenaShare;
  const steps = RATIO.lineSteps * RATIO.lineSteps;
  s.add('annulus', it.x, it.y, outer, outer, 0, COLOUR.arena, ALPHA.arenaBand * strength, Math.floor((r / outer) * steps) / steps);
  if (locked) markLine(s, 'arena', it.x, it.y, r, COLOUR.arena, ALPHA.arena * t);
}

/** A shot's height and its shadow, read once (kinds.ts, shotLiftL and shotShadow). */
let shotLift = -1;
let shotShade: ReturnType<typeof shotShadow> | undefined;

/**
 * A shot in flight: its shadow on the ground point (the item's place: where it can hit), then the missile
 * and its tail the flight height up the screen (game-plan/BALANCE-feel.md l.198 and l.200;
 * game-plan/ENEMIES-behaviours.md l.246, "Shoot at height visually but use a small ground shadow").
 * PICK (game-plan/BALANCE-feel.md l.205, "the shadow is drawn with the other contact shadows, over floor and
 * ground marks", the missile "above every body"): a stand-in's shadow is laid with its missile, in the shot's
 * own place of the order, and so over a body it passes; a shadow under the bodies is a second item of the
 * list, the painted shot's.
 */
function shot(it: DrawItem, s: PartSink): void {
  if (shotShade === undefined) { shotLift = shotLiftL(); shotShade = shotShadow(); }
  s.add('disc', it.x, it.y, it.size * shotShade.wShare, it.size * shotShade.hShare, 0, shotShade.colour, shotShade.alpha);
  const y = it.y - shotLift;
  capsule(s, it.x2, it.y2 - shotLift, it.x, y, it.size * 0.5, COLOUR.shot, ALPHA.trace);
  s.add('disc', it.x, y, it.size, it.size, 0, COLOUR.shot, 1);
}

/**
 * The line of an arc of the radius `r` about a place, `half` to each side of `angle`, `w` wide, inside the
 * arc; never under `w`. Broken: in pieces with gaps between and at both ends (standin-style.ts, BRACKET).
 */
function arcLine(s: PartSink, x: number, y: number, r: number, angle: number, half: number, w: number, colour: number, alpha: number, broken = false): void {
  if (r <= 0) return;
  const steps = RATIO.lineSteps * RATIO.lineSteps;
  const inner = Math.max(0, Math.floor((1 - w / r) * steps) / steps);
  const whole = Math.min(half, Math.PI);
  if (broken) {
    // A whole round has as many pieces to each quarter as an arc has in all.
    const n = half >= Math.PI ? BRACKET.pieces * 4 : BRACKET.pieces;
    const slot = (2 * whole) / n;
    for (let i = 0; i < n; i++) s.add('sector', x, y, r, r, angle - whole + slot * (i + 0.5), colour, alpha, (slot * BRACKET.share) / 2, inner);
  } else if (half >= Math.PI) s.add('annulus', x, y, r, r, 0, colour, alpha, inner);
  else s.add('sector', x, y, r, r, angle, colour, alpha, half, inner);
}

/** A straight line about its middle, `len` long along `turn` and `w` wide. Broken: in pieces with gaps between and at both ends. */
function sideLine(s: PartSink, x: number, y: number, len: number, w: number, turn: number, colour: number, alpha: number, broken: boolean): void {
  if (!broken) {
    s.add('box', x, y, len, w, turn, colour, alpha);
    return;
  }
  const slot = len / BRACKET.pieces;
  for (let i = 0; i < BRACKET.pieces; i++) {
    const d = -len / 2 + slot * (i + 0.5);
    s.add('box', x + Math.cos(turn) * d, y + Math.sin(turn) * d, slot * BRACKET.share, w, turn, colour, alpha);
  }
}

/**
 * The edge of a shape of the rules by its geometry (`it.shape`, with the fields of that geometry), and no
 * more: a line `w` wide inside the shape, with no fill. Broken: every side and arc in pieces, so that no
 * line closes into a loop. False where the scene has no row for the geometry.
 */
function shapeEdge(it: DrawItem, s: PartSink, w: number, colour: number, alpha: number, broken: boolean): boolean {
  const r = it.size;
  switch (it.shape) {
    case 'circle':
      arcLine(s, it.x, it.y, r, 0, Math.PI, w, colour, alpha, broken);
      return true;
    case 'capsule': {
      const dx = it.x2 - it.x;
      const dy = it.y2 - it.y;
      const len = Math.hypot(dx, dy);
      if (it.size2 > 0) {
        // A lane with square ends (a box's row): the edge of its rectangle.
        rectEdge(s, (it.x + it.x2) / 2, (it.y + it.y2) / 2, it.size2, r, it.angle, w, colour, alpha, broken);
        return true;
      }
      if (len === 0) {
        arcLine(s, it.x, it.y, r, 0, Math.PI, w, colour, alpha, broken);
        return true;
      }
      const turn = Math.atan2(dy, dx);
      const off = r - w / 2;
      // Its two long sides, and a half round at each end.
      for (const side of [-1, 1]) sideLine(s, (it.x + it.x2) / 2 - (dy / len) * off * side, (it.y + it.y2) / 2 + (dx / len) * off * side, len, w, turn, colour, alpha, broken);
      arcLine(s, it.x2, it.y2, r, turn, Math.PI / 2, w, colour, alpha, broken);
      arcLine(s, it.x, it.y, r, turn + Math.PI, Math.PI / 2, w, colour, alpha, broken);
      return true;
    }
    case 'sector': {
      const inner = Math.min(it.size2, r);
      arcLine(s, it.x, it.y, r, it.angle, it.arc, w, colour, alpha, broken);
      if (inner > 0) arcLine(s, it.x, it.y, Math.min(inner + w, r), it.angle, it.arc, w, colour, alpha, broken);
      if (it.arc >= Math.PI) return true;
      // Its two straight sides, from the inner edge to the outer, each inside the cut.
      for (const side of [-1, 1]) {
        const way = it.angle + side * it.arc;
        const mid = (inner + r) / 2;
        const x = it.x + Math.cos(way) * mid + Math.sin(way) * side * (w / 2);
        const y = it.y + Math.sin(way) * mid - Math.cos(way) * side * (w / 2);
        sideLine(s, x, y, r - inner, w, way, colour, alpha, broken);
      }
      return true;
    }
    case 'ring':
      arcLine(s, it.x, it.y, r, 0, Math.PI, w, colour, alpha, broken);
      if (it.size2 > 0) arcLine(s, it.x, it.y, Math.min(it.size2 + w, r), 0, Math.PI, w, colour, alpha, broken);
      return true;
    case 'box': {
      // Its two long sides and its two ends.
      rectEdge(s, it.x, it.y, Math.hypot(it.x2 - it.x, it.y2 - it.y), r, it.angle, w, colour, alpha, broken);
      return true;
    }
    default:
      return false;
  }
}

/** The share of a live shape's strength the stand-in lays a shape at that does not hit: a tell, a waiting shape, a kept one. Named, not moved. */
export const STAND_IN_NOT_LIVE = 0.5;

/**
 * A weapon's shape of the rules (kit/REQUESTS.md R24), by its geometry: the place the weapon hits, in the
 * colour of its slot (the trace's own), half as strong before it is live and once it left the rules' list.
 * It is the stand-in of every weapon's swing, shot and area.
 * A shape that lies on the ground (kinds.ts, GROUND_SHAPE_LOOKS: listed under the bodies) is washed faint
 * over its whole area. Every other shape is listed over the bodies (R60) and is drawn by its edge alone, a
 * line inside the shape, with no fill.
 * PICK (the lead's ruling of Dec 3, 2026, 10:31 AM MT, on a fault seen on main's built page: a body in its
 * tell under the wash read fainter than one walking, where game-plan/ENEMIES-behaviours.md l.81 makes that
 * wind-up "the warning"): "the stand-in of a weapon's shape draws the shape's edge alone and lays no fill
 * over bodies". The line is the thin edge's share of the shape's size, held at the screen's floor of a
 * mark's line. A stand-in's look: no rule and no order moved. It ends with the weapons' painted shapes.
 */
function weaponShape(it: DrawItem, s: PartSink): void {
  // A shape's second listing as its reach on the ground (kinds.ts, SHAPES_REACH_UNDER_THE_MARKS).
  // PICK (the ask of the row is a painted look of the effects' painter; no ruling names a stand-in of it):
  // the stand-in lays nothing for it, its line over the bodies being the place the weapon hits already. To
  // undo: drop this line.
  if (it.state === SHAPE_REACH) return;
  const n = COLOUR.weapon.length;
  const colour = COLOUR.weapon[((Math.trunc(it.value) % n) + n) % n]!;
  const strength = it.state === 'live' && it.endAt === undefined ? 1 : STAND_IN_NOT_LIVE;
  const r = it.size;
  // The Cathedral's smoke with them, by its look and its circle (kinds.ts, SHAPES_ON_THE_GROUND; row O2110,
  // term (d): "its stand-in is the other ground looks stand-in, nothing new drawn for it").
  // The Stormward Snares' snare too, by its look and no word (kinds.ts, GROUND_LOOKS_WHERE_NO_WORD).
  // A snare that has sprung is drawn as every shape over the bodies is (kinds.ts, isSprungSnare).
  if (isGroundShape(it.look, it.shape, it.what, it.state)) {
    const alpha = ALPHA.tellFill * strength;
    switch (it.shape) {
      case 'circle':
        s.add('discBig', it.x, it.y, r, r, 0, colour, alpha);
        break;
      case 'capsule':
        capsule(s, it.x, it.y, it.x2, it.y2, r, colour, alpha);
        break;
      case 'sector':
        s.add('sector', it.x, it.y, r, r, it.angle, colour, alpha, it.arc, r > 0 ? it.size2 / r : 0);
        break;
      case 'ring':
        s.add('annulus', it.x, it.y, r, r, 0, colour, alpha, r > 0 ? it.size2 / r : 0);
        break;
      case 'box':
        s.add('box', it.x, it.y, 2 * Math.hypot(it.x2 - it.x, it.y2 - it.y), 2 * r, it.angle, colour, alpha);
        break;
      default:
        throw new Error(`The scene has no row for the weapon's shape "${String(it.shape)}" (shape ${it.id})`);
    }
    return;
  }
  const w = Math.max(lineFloorL(s), r * LINE_SHARE.edgeThin);
  if (!shapeEdge(it, s, w, colour, ALPHA.tellEdge * strength, false)) throw new Error(`The scene has no row for the weapon's shape "${String(it.shape)}" (shape ${it.id})`);
}

// ---------------------------------------------------------------------------------------------------
// Things on the ground

const GEM_EDGE = gemEdgeColour(COLOUR.gemEdgeFallback);

function gem(it: DrawItem, s: PartSink): void {
  const tier = Number(it.look.slice('tier'.length));
  const share = RATIO.gemByTier[tier];
  const colour = COLOUR.gem[tier];
  if (share === undefined || colour === undefined) throw new Error(`The scene's stand-in has no size and colour for the gem "${it.look}"`);
  const size = it.size * share * 2;
  s.add('diamond', it.x, it.y, size * 1.3, size * 1.3, 0, GEM_EDGE, 1);
  s.add('diamond', it.x, it.y, size, size, 0, colour, 1);
}

const COIN_ROW = {
  coin: { share: RATIO.coin, colour: COLOUR.coin },
  pouch: { share: RATIO.pouch, colour: COLOUR.pouch },
  purse: { share: RATIO.purse, colour: COLOUR.purse },
} as const;

function coin(it: DrawItem, s: PartSink): void {
  const row = COIN_ROW[it.look as keyof typeof COIN_ROW];
  if (!row) throw new Error(`The scene has no row for the gold look "${it.look}"`);
  const r = it.size * row.share;
  s.add('disc', it.x, it.y, r * 1.25, r * 1.25, 0, GEM_EDGE, 1);
  s.add('disc', it.x, it.y, r, r, 0, row.colour, 1);
  if (it.look !== 'coin') s.add('tri', it.x, it.y - r * 1.1, r * 0.9, r * 0.9, -HALF_PI, row.colour, 1);
  if (it.look === 'purse') s.add('dash', it.x, it.y, r * 1.6, r * 1.6, 0, row.colour, 1);
}

const PICKUP_ROW: Record<PickupLook, (it: DrawItem, s: PartSink, r: number) => void> = {
  // The Roast Haunch: a round of meat on a bone.
  food(it, s, r) {
    s.add('box', it.x + r * 0.7, it.y - r * 0.7, r * 1.3, r * 0.28, -0.8, COLOUR.bone, 1);
    s.add('disc', it.x, it.y, r * 0.85, r * 0.7, -0.8, COLOUR.food, 1);
  },
  // The Rallying Horn: a long wedge.
  horn(it, s, r) {
    s.add('tri', it.x, it.y, r * 2, r * 1.1, Math.PI, COLOUR.horn, 1);
  },
  // The Powder Keg: a box with two bands.
  keg(it, s, r) {
    s.add('box', it.x, it.y, r * 1.3, r * 1.6, 0, COLOUR.keg, 1);
    s.add('box', it.x, it.y - r * 0.4, r * 1.4, r * 0.18, 0, COLOUR.bone, 1);
    s.add('box', it.x, it.y + r * 0.4, r * 1.4, r * 0.18, 0, COLOUR.bone, 1);
  },
  // The Stillwater Phial: a drop under a small neck.
  phial(it, s, r) {
    s.add('box', it.x, it.y - r * 0.8, r * 0.35, r * 0.6, 0, COLOUR.bone, 1);
    s.add('disc', it.x, it.y, r * 0.7, r * 0.7, 0, COLOUR.phial, 1);
  },
};

function pickup(it: DrawItem, s: PartSink): void {
  const row = PICKUP_ROW[it.look as PickupLook];
  if (!row) throw new Error(`The scene has no row for the pickup look "${it.look}"`);
  const r = it.size * RATIO.pickup;
  s.add('dash', it.x, it.y, r * 1.5, r * 1.5, 0, COLOUR.halo, ALPHA.halo);
  row(it, s, r);
}

function chest(it: DrawItem, s: PartSink): void {
  if (!(CHEST_SOURCES as readonly string[]).includes(it.form)) throw new Error(`The scene has no row for a chest of the source "${it.form}" (chest ${it.id})`);
  const r = it.size * RATIO.chest;
  const colour = it.form === 'boss' ? COLOUR.chestBoss : it.form === 'war' ? COLOUR.chestWar : COLOUR.chestElite;
  s.add('disc', it.x, it.y + r * 0.5, r * 1.1, r * 0.4, 0, COLOUR.shadow, ALPHA.shadow);
  s.add('box', it.x, it.y, r * 1.9, r * 1.2, 0, colour, 1);
  s.add('box', it.x, it.y - r * 0.55, r * 2.0, r * 0.5, 0, COLOUR.chestBand, 1);
  s.add('box', it.x, it.y + r * 0.15, r * 0.18, r * 0.9, 0, COLOUR.chestBand, 1);
  s.add('disc', it.x, it.y - r * 0.2, r * 0.2, r * 0.2, 0, COLOUR.chestLock, 1);
  // The rings of a harmless thing's stand-in are separated segments, as every harmless cue's (the lead's
  // ruling of Dec 3, 2026, 1:52 PM MT: "A stand-in for a harmless thing is held to the same line";
  // game-plan/LEAD-RULINGS.md l.377, LR290 (2)).
  if (it.form === 'boss') s.add('dash', it.x, it.y, r * 1.7, r * 1.7, 0, COLOUR.chestBoss, 1);
  if (it.flags & FLAG.set) s.add('dash', it.x, it.y, r * 1.5, r * 1.5, 0, COLOUR.chestLock, 1);
}

const PROP_ROW: Record<PropLook, (it: DrawItem, s: PartSink) => void> = {
  // A standard breakable: a crate with two boards.
  standard(it, s) {
    const d = it.size * 1.6;
    s.add('box', it.x, it.y, d, d, 0, COLOUR.crate, 1);
    s.add('box', it.x, it.y, d * 1.25, d * 0.14, 0.785, COLOUR.crateDark, 1);
    s.add('box', it.x, it.y, d * 1.25, d * 0.14, -0.785, COLOUR.crateDark, 1);
  },
  // A food breakable: a barrel with the haunch's mark.
  food(it, s) {
    const r = it.size;
    s.add('disc', it.x, it.y, r * 0.85, r, 0, COLOUR.barrel, 1);
    s.add('box', it.x, it.y, r * 1.7, r * 0.16, 0, COLOUR.crateDark, 1);
    s.add('disc', it.x, it.y - r * 0.45, r * 0.3, r * 0.25, 0, COLOUR.food, 1);
  },
};

function prop(it: DrawItem, s: PartSink): void {
  const row = PROP_ROW[it.look as PropLook];
  if (!row) throw new Error(`The scene has no row for the prop look "${it.look}"`);
  s.add('disc', it.x, it.y + it.size * 0.6, it.size * 1.1, it.size * 0.45, 0, COLOUR.shadow, ALPHA.shadow);
  row(it, s);
}

// ---------------------------------------------------------------------------------------------------
// The solid props

/**
 * The foot of a solid, as the rules hold it (src/sim/contract/types.ts, SolidShape): a circle of the radius
 * `r` about (x, y); or, with a half spine (hx, hy), a capsule: a box along the spine and a disc at each end.
 * `r` may be less than the solid's own, for the layers inside its rim; the spine is the same for each.
 */
function solidFoot(s: PartSink, x: number, y: number, hx: number, hy: number, r: number, colour: number, alpha: number): void {
  // A band and two half discs that meet and do not lie over one another: thinned, it is one even shape.
  capsule(s, x - hx, y - hy, x + hx, y + hy, r, colour, alpha);
}

/** What a class adds on the pale top of its solid, at the top's place (x, y) and radius. */
const SOLID_ROW: Record<(typeof SOLID_CLASSES)[number], (it: DrawItem, s: PartSink, x: number, y: number, top: number) => void> = {
  // A pillar or a stump: a dark dot at the middle of its top.
  small(_it, s, x, y, top) {
    s.add('disc', x, y, top * 0.3, top * 0.3, 0, COLOUR.solidRim, ALPHA.shadow);
  },
  // A Walled Courtyard's pillar (the contract's class `pillar`): the Small solid size class
  // (game-plan/BALANCE-feel.md l.305), drawn as a small until a painter says otherwise.
  pillar(_it, s, x, y, top) {
    s.add('disc', x, y, top * 0.3, top * 0.3, 0, COLOUR.solidRim, ALPHA.shadow);
  },
  // A tower, a shrine, a boulder: a ring on its top.
  medium(_it, s, x, y, top) {
    s.add('edge', x, y, top * 0.6, top * 0.6, 0, COLOUR.solidRim, 1);
  },
  // A wall or a log: a dark line along its spine.
  long(it, s, x, y, top) {
    s.add('box', x, y, 2 * Math.hypot(it.x2, it.y2), top * 0.3, Math.atan2(it.y2, it.x2), COLOUR.solidRim, ALPHA.shadow);
  },
};

/**
 * The classes of a walled map's edge (kinds.ts, MAP_WALL and MAP_GATE; src/sim/contract/types.ts, SolidClass:
 * "the walled maps add 'wall', 'pillar' and 'gate'"). A wall is what the walls' clip cuts a mark at
 * (Hazard.clip; wall-clip.ts), and what the scene lays from the bounds of a walled map (model.ts, mapWalls:
 * there the field's own wall is not drawn a second time; a wall comes to this row from the bounds, or as a
 * solid where the state holds no bounds).
 * PICK (game-plan/GAME-PLAN-systems.md l.437 to l.449 names the walled maps and no picture of a wall or of a
 * gate; the list of the classes a painter is asked for, kinds.ts SOLID_CLASSES, is read by the floors'
 * painter and is not widened here): a wall and a gate are drawn by the stand-in as a Long solid is where
 * they have a spine, as a Small where they are round. Neither is asked of a painter (casesOf does not list
 * them) and neither has a stand-in id of its own: the Long solid's line of standins.ts says them.
 * A gate (BALANCE-feel.md l.307) is drawn as the wall it stands in, and told from it (gateOpening below).
 * To undo: drop the class from EDGE_SOLIDS.
 */
const EDGE_SOLIDS: readonly SolidClass[] = [MAP_WALL, MAP_GATE];

/**
 * The classes of a solid the stand-in draws by the shape alone: a walled map's edge (EDGE_SOLIDS) and a
 * raised solid (kinds.ts, BARRIER; the lead's order of Dec 5, 2026, 3:56 AM MT: "a plain working look that
 * reads as a solid is enough for the first round").
 * PICK (game-plan/ENEMIES-bosses.md l.444, ENEMIES-lords.md l.87 and ENEMIES-behaviours.md l.510 name a
 * drum, a wall and a ridge and no picture of any; a Barrier holds a shape, an owner and no card): every
 * barrier is drawn as a Long solid where it has a spine and as a Small one where it is round, whoever laid
 * it. To undo: a painter named for ('solid', BARRIER), or a row of its own here.
 */
const SHAPED_SOLIDS: readonly SolidClass[] = [...EDGE_SOLIDS, BARRIER];

/**
 * What tells a gate from the wall it stands in (the lead's order of Dec 4, 2026, 6:17 AM MT: "a GATE's
 * stand-in is told from the wall it stands in, so that the eye sees where a Plunderer leaves ... the plainest
 * form that reads at 100 percent in the four windows"; the manager's BUILD-49 35, 1): over the wall's own
 * stand-in, a dark opening and pale bars across it.
 * PICK (game-plan/BALANCE-feel.md l.307, "permanent NPC-only barred perimeter gates (`escape_gate_width_L =
 * 2.0 L` ...)", names the gate barred and its width and no picture of it; the contract's Solid of the class
 * gate holds a shape and no opening):
 *  - the opening lies on the solid's middle, along its spine: the plan's width, `escape_gate_width_L`, and
 *    never longer than the solid itself along that line (its spine and its two round ends); a round one has
 *    no line and takes x. Across, it is the solid's own depth, which on a walled map runs from the bound's
 *    line to the far side of the wall the rules hold;
 *  - the bars (standin-style.ts, GATE) run across that depth, evenly along the width, as a grate seen from
 *    above: light and dark by turns, which nothing else of the wall is.
 * It moves no rule and no ride: the stand-in is drawn, never read. A gate a lord's ring clears sinks as the
 * wall does, with no opening (no rule clears one). To undo: drop the call in solid().
 */
function gateOpening(it: DrawItem, s: PartSink): void {
  const half = Math.hypot(it.x2, it.y2);
  const ux = half > 0 ? it.x2 / half : 1;
  const uy = half > 0 ? it.y2 / half : 0;
  const turn = Math.atan2(uy, ux);
  const wide = Math.min(gateWidthL(), (half + it.size) * 2);
  const deep = it.size * 2;
  s.add('box', it.x, it.y, wide, deep, turn, COLOUR.gateOpening, 1);
  const pitch = wide / GATE.bars;
  for (let n = 0; n < GATE.bars; n++) {
    const at = -wide / 2 + pitch * (n + 1 / 2);
    s.add('box', it.x + ux * at, it.y + uy * at, pitch * GATE.barShare, deep, turn, COLOUR.gateBar, 1);
  }
}

function solid(it: DrawItem, s: PartSink): void {
  const row = SHAPED_SOLIDS.includes(it.look as SolidClass) ? (it.x2 !== 0 || it.y2 !== 0 ? SOLID_ROW.long : SOLID_ROW.small) : SOLID_ROW[it.look as (typeof SOLID_CLASSES)[number]];
  if (!row) throw new Error(`The scene has no row for the solid class "${it.look}" (id ${it.id})`);
  const r = it.size;
  if (it.clearedAt !== undefined) {
    // Cleared by a lord's ring (kit/addenda/009-a-lords-ring.md, rule 3): it sinks to its foot and fades. The
    // pale top comes down onto the foot and draws in to nothing, the foot keeps its place and its size, and
    // all of it thins evenly; its own stone colours to the end, with no flash, no ring and no mark on its top.
    const left = 1 - it.t;
    solidFoot(s, it.x, it.y + r * RATIO.solidShadow * left, it.x2, it.y2, r, COLOUR.shadow, ALPHA.shadow * left);
    solidFoot(s, it.x, it.y, it.x2, it.y2, r, COLOUR.solidRim, left);
    solidFoot(s, it.x, it.y, it.x2, it.y2, r * (1 - RATIO.solidRim), COLOUR.solid, left);
    solidFoot(s, it.x, it.y - r * RATIO.solidLift * left, it.x2, it.y2, r * RATIO.solidTop * left, COLOUR.solidTop, left);
    return;
  }
  // A shadow a little below; the foot itself, dark, to the size the rules stop a body at and no larger;
  // the stone inside the rim; a pale top a little up, so that it reads as a thing that stands.
  solidFoot(s, it.x, it.y + r * RATIO.solidShadow, it.x2, it.y2, r, COLOUR.shadow, ALPHA.shadow);
  solidFoot(s, it.x, it.y, it.x2, it.y2, r, COLOUR.solidRim, 1);
  solidFoot(s, it.x, it.y, it.x2, it.y2, r * (1 - RATIO.solidRim), COLOUR.solid, 1);
  const top = r * RATIO.solidTop;
  const y = it.y - r * RATIO.solidLift;
  solidFoot(s, it.x, y, it.x2, it.y2, top, COLOUR.solidTop, 1);
  row(it, s, it.x, y, top);
  if (it.look === MAP_GATE) gateOpening(it, s);
}

// ---------------------------------------------------------------------------------------------------
// The scene's own marks

function trace(it: DrawItem, s: PartSink): void {
  const dx = it.x2 - it.x;
  const dy = it.y2 - it.y;
  const len = Math.hypot(dx, dy);
  if (len === 0) return;
  const colour = COLOUR.weapon[Number(it.look) % COLOUR.weapon.length]!;
  // From the rider's place at the hit to the hit's place: the far half stays longest.
  const from = it.t;
  const x0 = it.x + dx * from;
  const y0 = it.y + dy * from;
  s.add('box', (x0 + it.x2) / 2, (y0 + it.y2) / 2, len * (1 - from), RATIO.traceWide * (1 - it.t), Math.atan2(dy, dx), colour, ALPHA.trace * (1 - it.t));
}

function spark(it: DrawItem, s: PartSink): void {
  const d = it.size * RATIO.spark * (1 + it.t) * 2;
  const a = 1 - it.t;
  // A hit a guard halved: the shield's spark, an upright cross in a ring, steel blue (kinds.ts, SPARK_GUARD).
  if (it.look === SPARK_GUARD) {
    s.add('dash', it.x, it.y, d / 2, d / 2, 0, COLOUR.sparkGuard, a);
    s.add('box', it.x, it.y, d, d * 0.14, 0, COLOUR.sparkGuard, a);
    s.add('box', it.x, it.y, d, d * 0.14, HALF_PI, COLOUR.sparkGuard, a);
    return;
  }
  // A hit that took the Smite bonus (kinds.ts, SPARK_SMITE): the cross and an upright cross, pale gold.
  // PICK (kit/REQUESTS.md R76; parts/PARTS.json): a look of the stand-in `level.weapon.spark`, with no line
  // of its own in the stand-ins' list, since a new line stands in no register until the pipeline makes it again.
  const colour = it.look === SPARK_SMITE ? COLOUR.sparkSmite : COLOUR.spark;
  s.add('box', it.x, it.y, d, d * 0.14, 0.785, colour, a);
  s.add('box', it.x, it.y, d, d * 0.14, -0.785, colour, a);
  if (it.look === SPARK_SMITE) {
    s.add('box', it.x, it.y, d, d * 0.14, 0, colour, a);
    s.add('box', it.x, it.y, d, d * 0.14, HALF_PI, colour, a);
  }
}

function burst(it: DrawItem, s: PartSink): void {
  const r = it.size * (RATIO.burstFrom + (RATIO.burstTo - RATIO.burstFrom) * it.t);
  s.add('dash', it.x, it.y, r, r, 0, COLOUR.burst, 1 - it.t);
}

function ring(it: DrawItem, s: PartSink): void {
  if (it.look === RING_GOING || it.look === RING_COMING) return goingCue(it, s);
  // A Rune Stone's bounce (kinds.ts, RING_STONE_BOUNCE): a harmless ring of dashes in a spark's own white.
  // PICK (the effects' painter's ask names the item and no stand-in): no new colour and no new length.
  // The Ogre's shuffle dust (kinds.ts, RING_SHUFFLE_DUST, PICK (e)): the same stand-in.
  // The Badger's hoof dust (kinds.ts, RING_HOOF_DUST). PICK (the row names the item and no stand-in): the
  // same again, no new colour and no new length. To undo: give it a row of its own.
  if (it.look === RING_STONE_BOUNCE || it.look === RING_SHUFFLE_DUST || it.look === RING_HOOF_DUST) {
    const r = it.size * (RATIO.ringFrom + (RATIO.ringTo - RATIO.ringFrom) * it.t);
    s.add('dash', it.x, it.y, r, r, 0, COLOUR.spark, 1 - it.t);
    return;
  }
  const colour = COLOUR.ring[it.look as RingLook];
  if (colour === undefined) throw new Error(`The scene has no row for the ring look "${it.look}"`);
  // PICK (the lead's order of Dec 3, 2026, 1:52 PM MT, splits a revive in two items, its paint on the floor
  // under every body and the rest over the knight, and says nothing of the stand-in): the stand-in of a
  // revive is one ring of dashes, which is floor paint, so the item of the floor lays it and the item over
  // the knight lays nothing of the stand-in. To undo: drop this line (the ring is then laid twice).
  if (it.look === RING_REVIVE) return;
  const r = it.size * (RATIO.ringFrom + (RATIO.ringTo - RATIO.ringFrom) * it.t);
  // A harmless cue that is ring-shaped: separated segments, no closed line (game-plan/LEAD-RULINGS.md
  // l.377, LR290 (2); BROKEN_RING_SHAPES above).
  s.add('dash', it.x, it.y, r, r, 0, colour, 1 - it.t);
}

let numberFace: { big: number; plain: number } | null = null;

/** A damage number: its digits as strokes drawn by code, no typeface. It rises and fades. */
function number(it: DrawItem, s: PartSink): void {
  // A big hit in gold and the larger size, the others light and the smaller (kinds.ts, numberColours).
  const big = (it.flags & FLAG.big) !== 0;
  if (!numberFace) numberFace = numberColours();
  // The size the app handed for this window, in points of the screen, where it handed one and the picture
  // is for a screen; else the scene's own ratio of the pickup's reach. Never under the floor.
  // PICK: the size is the height of a digit of the seven strokes, whole, where a typeface's size is its em
  // and its digits stand lower; the plan sizes the two roles `mark` and `hud` as type and the digits here
  // are no typeface (research/round7/compose/dk/README.md l.48 and l.55). It ends with the painted digits.
  const own = s.numbersPt && s.pointL ? (big ? s.numbersPt.big : s.numbersPt.plain) * s.pointL : it.size * (big ? RATIO.digitBig : RATIO.digit) * 2;
  const tall = Math.max(own, numberFloorL(s));
  const step = tall * RATIO.digitStep;
  const value = Math.max(0, Math.floor(it.value));
  let count = 1;
  for (let v = value; v >= 10; v = Math.floor(v / 10)) count++;
  // It starts over the body, clear of a health bar's top (`size2`, 0 for a body with none), and rises.
  const rise = it.size * RATIO.numberRise;
  const y = it.y - Math.max(rise, it.size2 > 0 ? it.size2 + tall * RATIO.numberClear : 0) - rise * it.t;
  const a = 1 - it.t * it.t;
  let v = value;
  for (let i = count - 1; i >= 0; i--) {
    const x = it.x + (i - (count - 1) / 2) * step;
    const shape = DIGITS[v % 10]!;
    s.add(shape, x + tall * 0.06, y + tall * 0.06, tall, tall, 0, COLOUR.numberEdge, a);
    s.add(shape, x, y, tall, tall, 0, big ? numberFace.big : numberFace.plain, a);
    v = Math.floor(v / 10);
  }
}

// ---------------------------------------------------------------------------------------------------
// The table

/** The parts of a row with no stand-in: none. */
function nothing(): void {}

export const DRAW_TABLE: Record<ItemKind, Row> = {
  ground: { standIns: ['level.ground', ...LAND_FLOORS.map((f) => f.standIn)], parts: ground },
  solid: { standIns: ['level.solid.small', 'level.solid.medium', 'level.solid.long'], parts: solid },
  prop: { standIns: ['level.prop'], parts: prop },
  arena: { standIns: ['level.arena'], parts: arena },
  // The ring's wall as a kind of its own (kinds.ts, ARENA_WALL; the floors' painter's ask): no stand-in. With
  // no painter nothing is laid: the stand-in's wall is the line of the row `arena`, as before the kind was.
  arenaWall: { standIns: [], parts: nothing },
  warning: { standIns: ['level.warning'], parts: (it, s) => { warning(it, s); holeEdge(it, s); } },
  hazard: { standIns: ['level.hazard'], parts: (it, s) => { hazard(it, s); if (it.line !== true || (it.hole !== undefined && lineStands(it, s))) holeEdge(it, s); } },
  gem: { standIns: ['level.gem'], parts: gem },
  coin: { standIns: ['level.coin'], parts: coin },
  pickup: { standIns: ['level.pickup'], parts: pickup },
  chest: { standIns: ['level.chest'], parts: chest },
  enemy: { standIns: ['level.enemy', 'level.enemy.form', 'level.enemy.flash', 'level.elite.going'], parts: enemy },
  // A body's status marks share the stand-in of its hit flash: the one line of the list for both (R62).
  status: { standIns: ['level.enemy.flash'], parts: status },
  // The swing of a regular's close strike (kinds.ts, SWING_FORMS; R72): no stand-in. With no painter nothing
  // is laid, as before the kind was: the body's own wind-up and strike are the stand-in's show.
  swing: { standIns: [], parts: nothing },
  health: { standIns: ['level.enemy.health'], parts: health },
  rider: { standIns: ['level.rider'], parts: rider },
  shot: { standIns: ['level.shot'], parts: shot },
  // A weapon's shape shares the trace's stand-in: the two are the one stand-in of a weapon's swing.
  shape: { standIns: ['level.weapon.trace'], parts: weaponShape },
  trace: { standIns: ['level.weapon.trace'], parts: trace },
  // The weapon's spark (the looks '' and `smite`), then the guard's (standInsOf).
  spark: { standIns: ['level.weapon.spark', 'level.guard.spark'], parts: spark },
  burst: { standIns: ['level.burst'], parts: burst },
  // The cue of an elite's going is a look of this row (R36): its stand-in is the going's own.
  ring: { standIns: ['level.ring', 'level.elite.going'], parts: ring },
  number: { standIns: ['level.number'], parts: number },
};

/** The row of a kind. Throws by name on a kind the table lacks. */
export function rowOf(kind: string): Row {
  const row = (DRAW_TABLE as Record<string, Row | undefined>)[kind];
  if (!row) throw new Error(`The scene's draw table has no row for the kind "${kind}": its rows are ${ITEM_KINDS.join(', ')}`);
  return row;
}

/** What the tests walk: every look inside every kind that has looks. */
export const LOOKS = {
  silhouettes: Object.keys(SILHOUETTE) as Silhouette[],
  forms: ENEMY_FORMS,
  hazards: [...HAZARD_ROWS.keys()],
  warnings: WARNING_LOOKS,
  gemTiers: gemTiers(),
  pickups: PICKUP_LOOKS,
  props: PROP_LOOKS,
  solids: SOLID_CLASSES,
  rings: RING_LOOKS,
  chests: CHEST_SOURCES,
} as const;

// ---------------------------------------------------------------------------------------------------
// The picture seam (src/contracts/world.ts)

/** The painter of src/world/ for a thing, or null: the scene then lays its stand-in. */
export function painterOf(it: DrawItem): WorldPainter | null {
  if (it.kind === 'solid' && it.look === BARRIER && it.form === '' && (it.what === 'disk' || it.what === 'stake')) {
    return lookFor('solid', BARRIER, it.what) ?? lookFor(it.kind, it.look, it.form);
  }
  return lookFor(it.kind, it.look, it.form);
}

/** A sink that lays the pictures of a walled map's edge thin in a box of the ground: one for each sink it lays into, made once. */
interface BoxThinner { sink: PictureSink; box: readonly number[] }
const boxThinners = new WeakMap<PictureSink, BoxThinner>();

/**
 * The sink `s` for an item of a walled map's edge that carries a box to be drawn thin in (kinds.ts,
 * DrawItem.thinIn; the mapper's row O2577: the iron of the upper gate under the run's clock). A picture that
 * stands is laid in pieces by the sink's `part`:
 *  - in the box, at the share a solid is seen through (kinds.ts, solidSeenThroughShare: one share for a
 *    solid that gives way to a body and for one that gives way to the clock);
 *  - about the box, FOOT_RAMP_STEPS frames, each a step wider on every side, from that share up to whole
 *    (give-way.ts, rampUnder), so that no hard box stands in the wall (game-plan/SCREENS-run.md l.111, the
 *    clock has "no box"); a step is THIN_STEP_OF_HEIGHT of the box's height;
 *  - away from those, whole.
 * Laid whole, as it came: a picture whose frame says it lies flat (src/contracts/world.ts, FrameStand.lies),
 * one that does not reach the box and its frames, one that is turned (the box is of the ground, a piece of
 * the picture's own frame), and every picture of a sink that cannot cut. A shape is not cut.
 * PICK (the row names no look): every picture of the item that does not say it lies flat. To undo: the
 * pictures that say they stand alone.
 */
function thinInBox(s: PictureSink, box: readonly number[]): PictureSink {
  let t = boxThinners.get(s);
  if (!t) {
    const made: BoxThinner = { sink: s, box };
    const sink = Object.create(s) as { picture: PictureSink['picture'] };
    sink.picture = (frame, x, y, sx, sy, rot, tint, alpha, ax, ay, add, cutFoot, bend) => {
      const [x0, y0, x1, y1] = made.box as [number, number, number, number];
      const step = (y1 - y0) * THIN_STEP_OF_HEIGHT;
      const reach = step * FOOT_RAMP_STEPS;
      // The picture's own box on the ground: its anchor's share of its size from its place (the middle where none is handed).
      const w = Math.abs(sx);
      const h = Math.abs(sy);
      const left = x - w * (sx < 0 ? 1 - (ax ?? 0.5) : ax ?? 0.5);
      const top = y - h * (sy < 0 ? 1 - (ay ?? 0.5) : ay ?? 0.5);
      const away = left >= x1 + reach || left + w <= x0 - reach || top >= y1 + reach || top + h <= y0 - reach;
      if (!s.part || rot !== 0 || away || !(step > 0) || frameInfo(frame)?.lies === 'flat') {
        s.picture(frame, x, y, sx, sy, rot, tint, alpha, ax, ay, add, cutFoot, bend);
        return;
      }
      const lay = add === true;
      const thin = solidSeenThroughShare();
      // The box itself.
      s.part(frame, x, y, sx, sy, rot, tint, alpha * thin, ax, ay, lay, x0, y0, x1, y1, cutFoot, bend);
      // The frames about it, from the box out: over, under, left, right of the frame before.
      for (let i = 1; i <= FOOT_RAMP_STEPS; i++) {
        const k = alpha * rampUnder(thin, FOOT_RAMP_STEPS + 1 - i);
        const in0 = (i - 1) * step;
        const out = i * step;
        s.part(frame, x, y, sx, sy, rot, tint, k, ax, ay, lay, x0 - out, y0 - out, x1 + out, y0 - in0, cutFoot, bend);
        s.part(frame, x, y, sx, sy, rot, tint, k, ax, ay, lay, x0 - out, y1 + in0, x1 + out, y1 + out, cutFoot, bend);
        s.part(frame, x, y, sx, sy, rot, tint, k, ax, ay, lay, x0 - out, y0 - in0, x0 - in0, y1 + in0, cutFoot, bend);
        s.part(frame, x, y, sx, sy, rot, tint, k, ax, ay, lay, x1 + in0, y0 - in0, x1 + out, y1 + in0, cutFoot, bend);
      }
      // The rest, whole: over, under, left, right of the last frame.
      s.part(frame, x, y, sx, sy, rot, tint, alpha, ax, ay, lay, -Infinity, -Infinity, Infinity, y0 - reach, cutFoot, bend);
      s.part(frame, x, y, sx, sy, rot, tint, alpha, ax, ay, lay, -Infinity, y1 + reach, Infinity, Infinity, cutFoot, bend);
      s.part(frame, x, y, sx, sy, rot, tint, alpha, ax, ay, lay, -Infinity, y0 - reach, x0 - reach, y1 + reach, cutFoot, bend);
      s.part(frame, x, y, sx, sy, rot, tint, alpha, ax, ay, lay, x1 + reach, y0 - reach, Infinity, y1 + reach, cutFoot, bend);
    };
    made.sink = sink as PictureSink;
    boxThinners.set(s, made);
    t = made;
  }
  t.box = box;
  return t.sink;
}
/**
 * How wide one step of the ramp about a box the edge is drawn thin in is, as a share of the box's height:
 * the three together reach three eighths of the box's height past each side. The scene's own drawing
 * fineness, no number of the game.
 */
const THIN_STEP_OF_HEIGHT = 1 / 8;

/** A sink that lays a standing solid's pictures cut by what the solid gives way to: one for each sink it lays into, made once. */
interface Cutter { sink: PictureSink; give: GiveWay; part: GivePart; seen: number }
const cutters = new WeakMap<PictureSink, Cutter>();

/** The strength a column's part over the foot has in the item in hand. */
function strengthOf(g: GiveWay, part: GivePart, c: number): number {
  return part === 'over' ? g.over[c]! : g.under[c]!;
}

/**
 * Lays one picture of a standing solid that gives way (give-way.ts; the lead's ruling of Dec 4, 2026, 2:18 PM
 * MT, points 1 and 2), cut in pieces by the sink's `part`:
 *  - across, in the solid's columns; neighbours of one strength and one foot's top are laid as one piece,
 *    and neighbours that are whole as one piece whatever their foot's top;
 *  - down, at the top of the foot: the foot whole (in the solid's own place alone: the part laid after the
 *    knight has no foot), over it the ramp's steps (FOOT_RAMP_STEPS, each FOOT_RAMP_STEP_OF_RADIUS of the
 *    solid's radius high), and over those the rest at the column's strength.
 * The columns and the foot's top are of the frame of `g` (the ground turned as the solid's picture is,
 * GiveWay.rot), so a picture turned as `g` says is cut along its own sides. A piece of no strength is not
 * laid. A sink that cannot cut, or a picture turned otherwise than `g` says (none of a solid's is), takes
 * the whole picture at the least strength of the columns (in the solid's own place) or the greatest (the
 * part laid after the knight): never more of a solid over what lies behind it than its columns say.
 */
function layCut(s: PictureSink, g: GiveWay, part: GivePart, frame: string, x: number, y: number, sx: number, sy: number, rot: number, tint: number, alpha: number, ax: number | undefined, ay: number | undefined, add: boolean | undefined, cutFoot: number | undefined, bend?: PictureBend): void {
  const over = part === 'over';
  if (!s.part || rot !== g.rot) {
    let k = strengthOf(g, part, 0);
    for (let c = 1; c < g.n; c++) k = over ? Math.max(k, strengthOf(g, part, c)) : Math.min(k, strengthOf(g, part, c));
    if (k > 0) s.picture(frame, x, y, sx, sy, rot, tint, alpha * k, ax, ay, add, cutFoot, bend);
    return;
  }
  // From the frame of `g` (turned about the solid's place) to the picture's own (turned about its place):
  // the same turn, so a move alone; none where the picture is laid on the solid's place, as a solid's is.
  let dx = 0;
  let dy = 0;
  if (rot !== 0 && (x !== g.px || y !== g.py)) {
    const ox = x - g.px;
    const oy = y - g.py;
    dx = ox - (ox * g.cos + oy * g.sin);
    dy = oy - (-ox * g.sin + oy * g.cos);
  }
  const step = g.r * FOOT_RAMP_STEP_OF_RADIUS;
  const lay = add === true;
  for (let c = 0; c < g.n;) {
    const k = strengthOf(g, part, c);
    const whole = !over && k === 1;
    const line = g.line[c]! + dy;
    let to = c + 1;
    while (to < g.n && strengthOf(g, part, to) === k && (whole || g.line[to] === g.line[c])) to++;
    const x0 = c === 0 ? -Infinity : g.left + c * g.width + dx;
    const x1 = to === g.n ? Infinity : g.left + to * g.width + dx;
    c = to;
    if (whole) {
      // Whole from top to bottom: one piece.
      s.part(frame, x, y, sx, sy, rot, tint, alpha, ax, ay, lay, x0, -Infinity, x1, Infinity, cutFoot, bend);
      continue;
    }
    // The foot, whole, in the solid's own place.
    if (!over) s.part(frame, x, y, sx, sy, rot, tint, alpha, ax, ay, lay, x0, line, x1, Infinity, cutFoot, bend);
    // The ramp over it, from the foot up.
    for (let i = 1; i <= FOOT_RAMP_STEPS; i++) {
      const strength = over ? rampOver(k, i) : rampUnder(k, i);
      if (strength > 0 && step > 0) s.part(frame, x, y, sx, sy, rot, tint, alpha * strength, ax, ay, lay, x0, line - i * step, x1, line - (i - 1) * step, cutFoot, bend);
    }
    // The rest, at the column's strength.
    if (k > 0) s.part(frame, x, y, sx, sy, rot, tint, alpha * k, ax, ay, lay, x0, -Infinity, x1, line - FOOT_RAMP_STEPS * step, cutFoot, bend);
  }
}

/**
 * The sink `s` for a standing solid that gives way: the picture that stands, every one whose frame says it
 * stands (src/contracts/world.ts, FrameStand.lies) and, of those that say nothing, the last its painter lays
 * (GiveWay.pictures; measure.ts, turnedBoxOf), or every picture of a solid all of whose pictures stand
 * (GiveWay.flat: a raised row), is cut by `g` (layCut), and nothing else of it is changed (the
 * moment, the sizes and the settings are read through to `s`). What lies on the ground under it, the shapes
 * a painter lays and the pictures before the last (a solid's shadow, coded or painted, lies on the ground
 * whatever stands on it), stays as it is in the solid's own place, and is not laid a second time with the
 * part that goes after the knight.
 */
function cutBy(s: PictureSink, g: GiveWay, part: GivePart): PictureSink {
  let t = cutters.get(s);
  if (!t) {
    const made: Cutter = { sink: s, give: g, part, seen: 0 };
    const sink = Object.create(s) as { add: PictureSink['add']; picture: PictureSink['picture']; shapeOf: PictureSink['shapeOf'] };
    // A shape is not cut here: the sink says it cannot make one, and the painter lays its stored frame by
    // `picture`, which is cut (PictureSink.shapeOf, absent). No solid's painter lays a shape today.
    sink.shapeOf = undefined;
    sink.add = (shape, x, y, sx, sy, rot, colour, alpha, p0, p1) => { if (made.part !== 'over') s.add(shape, x, y, sx, sy, rot, colour, alpha, p0, p1); };
    // The twelfth number, `cutFoot` (src/contracts/world.ts, WorldSink.picture), is handed on with the picture
    // and with every piece of it: a picture that sinks (the floors' pike row) sinks where it gives way too.
    sink.picture = (frame, x, y, sx, sy, rot, tint, alpha, ax, ay, add, cutFoot, bend) => {
      made.seen++;
      // Which picture stands: the frame's own word (FrameStand.lies), and by the count where it says nothing
      // (measure.ts, turnedBoxOf, reads the same).
      const lies = frameInfo(frame)?.lies;
      if (lies === 'stands' || (lies === undefined && made.seen > made.give.flat)) layCut(s, made.give, made.part, frame, x, y, sx, sy, rot, tint, alpha, ax, ay, add, cutFoot, bend);
      else if (made.part !== 'over') s.picture(frame, x, y, sx, sy, rot, tint, alpha, ax, ay, add, cutFoot, bend);
    };
    made.sink = sink as PictureSink;
    cutters.set(s, made);
    t = made;
  }
  t.give = g;
  t.part = part;
  t.seen = 0;
  return t.sink;
}

/** A sink that lays every part at a share of its strength, and the sink it lays into. */
interface Thinner { sink: PictureSink; into: PictureSink; left: number }
const thinners = new WeakMap<PictureSink, Thinner>();

/**
 * The sink `s` with every part laid at `left` of its own strength (kinds.ts, DrawItem.thins; O1082): the
 * shapes, a mark's wash, the pictures, their pieces and their shapes alike. Everything else of the sink is
 * the sink's own. One is kept for each sink and used again.
 */
function thinBy(s: PictureSink, left: number): PictureSink {
  let t = thinners.get(s);
  if (!t) {
    const made: Thinner = { sink: s, into: s, left };
    const sink = Object.create(s) as { add: PictureSink['add']; wash: PictureSink['wash']; picture: PictureSink['picture']; part: PictureSink['part']; shapeOf: PictureSink['shapeOf'] };
    sink.add = (shape, x, y, sx, sy, rot, colour, alpha, p0, p1) => made.into.add(shape, x, y, sx, sy, rot, colour, alpha * made.left, p0, p1);
    if (s.wash) sink.wash = (shape, x, y, sx, sy, rot, colour, alpha, p0, p1) => made.into.wash!(shape, x, y, sx, sy, rot, colour, alpha * made.left, p0, p1);
    sink.picture = (frame, x, y, sx, sy, rot, tint, alpha, ax, ay, add, cutFoot, bend) => made.into.picture(frame, x, y, sx, sy, rot, tint, alpha * made.left, ax, ay, add, cutFoot, bend);
    if (s.part) sink.part = (frame, x, y, sx, sy, rot, tint, alpha, ax, ay, add, x0, y0, x1, y1, cutFoot, bend) => made.into.part!(frame, x, y, sx, sy, rot, tint, alpha * made.left, ax, ay, add, x0, y0, x1, y1, cutFoot, bend);
    if (s.shapeOf) sink.shapeOf = (frame, x, y, sx, sy, rot, rgb, alpha, ax, ay, add, bend) => made.into.shapeOf!(frame, x, y, sx, sy, rot, rgb, alpha * made.left, ax, ay, add, bend);
    made.sink = sink as PictureSink;
    thinners.set(s, made);
    t = made;
  }
  t.left = left;
  return t.sink;
}

/** A sink that crumples, thins and greys every part, and the sink it lays into. */
interface Asher { sink: PictureSink; into: PictureSink; share: number; foot: number; grey: number }
const ashers = new WeakMap<PictureSink, Asher>();

/** A colour `share` of the way to another, channel by channel. */
function toward(colour: number, to: number, share: number): number {
  const ch = (shift: number): number => {
    const from = (colour >> shift) & BYTE;
    return Math.round(from + (((to >> shift) & BYTE) - from) * share) << shift;
  };
  return ch(RED_SHIFT) | ch(GREEN_SHIFT) | ch(0);
}
/** A colour's channels as a number holds them: eight bits each, red highest. The scene's own, no measure of the game. */
const BYTE = 0xff;
const GREEN_SHIFT = 8;
const RED_SHIFT = 16;

/**
 * The sink `s` for a body turning to ash (kinds.ts, DrawItem.ash; game-plan/ENEMIES-bosses.md l.67: "each
 * crumples and fades to grey ash in 0.4 s"), `share` of the ash's time run, `foot` the body's place on the
 * ground (its y). With `left` = 1 - share:
 *  - CRUMPLES: every part is drawn down to the foot: its place `left` of its way over the foot, its height
 *    `left` of its own;
 *  - FADES: every part is laid at `left` of its strength;
 *  - TO GREY: a shape's colour goes `share` of the way to the ash's grey (kinds.ts, ashColour); a picture is
 *    laid again as its own shape in that grey (shapeOf), the two so strong that what is seen of both is
 *    `left` and the grey's part of it is `share`: the grey at left * share, the picture under it at
 *    left * left / (1 - left * share). A sink that cannot lay a frame's shape lays the picture at `left`.
 * A picture that adds its light (a glow) is thinned and crumpled and gets no grey over it. A piece of a
 * picture (a solid's; no body lays one) is thinned alone.
 * PICKS (l.67 says "crumples" and "fades to grey ash" and no curve, no height and no order of the two):
 * the three run together and evenly over the whole time, each by the one share, so that no number is the
 * scene's own; the body is drawn down to nothing at its foot. To undo: the three lines of `left` below.
 * The crumple is along the ground's y: a part laid turned keeps its turn and is drawn down as it lies.
 * One is kept for each sink and used again.
 */
function ashBy(s: PictureSink, share: number, foot: number): PictureSink {
  let t = ashers.get(s);
  if (!t) {
    const made: Asher = { sink: s, into: s, share, foot, grey: ashColour() };
    const sink = Object.create(s) as { add: PictureSink['add']; wash: PictureSink['wash']; picture: PictureSink['picture']; part: PictureSink['part']; shapeOf: PictureSink['shapeOf'] };
    const left = (): number => 1 - made.share;
    const down = (y: number): number => made.foot + (y - made.foot) * left();
    sink.add = (shape, x, y, sx, sy, rot, colour, alpha, p0, p1) => made.into.add(shape, x, down(y), sx, sy * left(), rot, toward(colour, made.grey, made.share), alpha * left(), p0, p1);
    if (s.wash) sink.wash = (shape, x, y, sx, sy, rot, colour, alpha, p0, p1) => made.into.wash!(shape, x, down(y), sx, sy * left(), rot, toward(colour, made.grey, made.share), alpha * left(), p0, p1);
    sink.picture = (frame, x, y, sx, sy, rot, tint, alpha, ax, ay, add, cutFoot, bend) => {
      const l = left();
      const over = l * made.share;
      if (add === true || !made.into.shapeOf || over >= 1) {
        made.into.picture(frame, x, down(y), sx, sy * l, rot, tint, alpha * l, ax, ay, add, cutFoot, bend);
        return;
      }
      made.into.picture(frame, x, down(y), sx, sy * l, rot, tint, alpha * l * l / (1 - over), ax, ay, add, cutFoot, bend);
      made.into.shapeOf(frame, x, down(y), sx, sy * l, rot, made.grey, alpha * over, ax, ay, false, bend);
    };
    if (s.part) sink.part = (frame, x, y, sx, sy, rot, tint, alpha, ax, ay, add, x0, y0, x1, y1, cutFoot, bend) => made.into.part!(frame, x, y, sx, sy, rot, tint, alpha * left(), ax, ay, add, x0, y0, x1, y1, cutFoot, bend);
    if (s.shapeOf) sink.shapeOf = (frame, x, y, sx, sy, rot, rgb, alpha, ax, ay, add, bend) => made.into.shapeOf!(frame, x, down(y), sx, sy * left(), rot, toward(rgb, made.grey, made.share), alpha * left(), ax, ay, add, bend);
    made.sink = sink as PictureSink;
    ashers.set(s, made);
    t = made;
  }
  t.share = share;
  t.foot = foot;
  return t.sink;
}

interface Paler { sink: PictureSink; into: PictureSink; strength: number; pale: number }
const palers = new WeakMap<PictureSink, Paler>();

/**
 * The sink `s` for a figure of a row (kinds.ts, DrawItem.pale; row-figures.ts; game-plan/ENEMIES-bosses.md
 * l.524, "pale and see-through, no rim"; l.526, "with a pale wash"), laid at `strength`:
 *  - SEE-THROUGH: every part is laid at `strength` of its own;
 *  - PALE: a shape's colour goes the rest of the way (1 - strength) to the pale; a picture is laid again as
 *    its own shape in the pale (shapeOf), the two so strong that what is seen of both is `strength` and the
 *    pale's part of it is the rest: the pale at strength * (1 - strength), the picture under it at
 *    strength * strength / (1 - strength * (1 - strength)). A sink that cannot lay a frame's shape lays the
 *    picture at `strength`.
 * A picture that adds its light is thinned and gets no pale over it; a piece of a picture is thinned alone.
 * One is kept for each sink and used again.
 */
function paleBy(s: PictureSink, strength: number): PictureSink {
  let t = palers.get(s);
  if (!t) {
    const made: Paler = { sink: s, into: s, strength, pale: figurePale() };
    const sink = Object.create(s) as { add: PictureSink['add']; wash: PictureSink['wash']; picture: PictureSink['picture']; part: PictureSink['part']; shapeOf: PictureSink['shapeOf'] };
    const rest = (): number => 1 - made.strength;
    sink.add = (shape, x, y, sx, sy, rot, colour, alpha, p0, p1) => made.into.add(shape, x, y, sx, sy, rot, toward(colour, made.pale, rest()), alpha * made.strength, p0, p1);
    if (s.wash) sink.wash = (shape, x, y, sx, sy, rot, colour, alpha, p0, p1) => made.into.wash!(shape, x, y, sx, sy, rot, toward(colour, made.pale, rest()), alpha * made.strength, p0, p1);
    sink.picture = (frame, x, y, sx, sy, rot, tint, alpha, ax, ay, add, cutFoot, bend) => {
      const k = made.strength;
      const over = k * rest();
      if (add === true || !made.into.shapeOf || over >= 1) {
        made.into.picture(frame, x, y, sx, sy, rot, tint, alpha * k, ax, ay, add, cutFoot, bend);
        return;
      }
      made.into.picture(frame, x, y, sx, sy, rot, tint, alpha * k * k / (1 - over), ax, ay, add, cutFoot, bend);
      made.into.shapeOf(frame, x, y, sx, sy, rot, made.pale, alpha * over, ax, ay, false, bend);
    };
    if (s.part) sink.part = (frame, x, y, sx, sy, rot, tint, alpha, ax, ay, add, x0, y0, x1, y1, cutFoot, bend) => made.into.part!(frame, x, y, sx, sy, rot, tint, alpha * made.strength, ax, ay, add, x0, y0, x1, y1, cutFoot, bend);
    if (s.shapeOf) sink.shapeOf = (frame, x, y, sx, sy, rot, rgb, alpha, ax, ay, add, bend) => made.into.shapeOf!(frame, x, y, sx, sy, rot, toward(rgb, made.pale, rest()), alpha * made.strength, ax, ay, add, bend);
    made.sink = sink as PictureSink;
    palers.set(s, made);
    t = made;
  }
  t.strength = strength;
  return t.sink;
}

/**
 * Lays one thing: by its painter of src/world/ where one is registered for its kind, look and form; else by
 * its stand-in, exactly as before the seam. The scene lays nothing over a painted thing: what it once kept
 * over a painted body (the status marks) are items of their own, of the kind `status` (R62).
 * `painting` is told when a painter begins and ends, so the view knows which parts are no stand-in. Gives
 * true where a painter laid it.
 */
const landBomb: Readonly<Partial<Record<number, typeof frostBomb>>> = {
  2: blackwoodBomb, 3: mireBomb, 4: wastesBomb, 5: frostBomb,
  6: forgeBomb, 7: gladeBomb, 8: highdawnBomb,
};

export function layItem(it: DrawItem, s: PictureSink, painting?: (on: boolean) => void, standIn = false,
  state?: State | null): boolean {
  const row = DRAW_TABLE[it.kind];
  if (!row) throw new Error(`The scene's draw table has no row for the kind "${String(it.kind)}": its rows are ${ITEM_KINDS.join(', ')}`);
  // `standIn`: the thing's row whatever painter stands for it (view.ts, the view `light`: a shape in the light's tint).
  const painter = standIn ? undefined : painterOf(it);
  // A body that left through a gate (kinds.ts, DrawItem.thins; O1082): all that is laid for it thins.
  if (it.thins !== undefined) s = thinBy(s, 1 - it.thins);
  // A body the field's clearing took (kinds.ts, DrawItem.ash): all that is laid for it crumples, thins and greys.
  if (it.ash !== undefined) s = ashBy(s, it.ash, it.y);
  // A figure of a row (kinds.ts, DrawItem.pale): all that is laid for it is thinned and washed pale.
  if (it.pale !== undefined) s = (painter && courtDouble(it, s, state)) ?? paleBy(s, it.pale);
  // The foot of a map's wall (wall-foot.ts, R116) is laid by the painter named for the foot and by nothing
  // else: a stand-in is laid once, by the wall's own item, and the wall's painter of every form (a pack whose
  // code names no foot) is not handed the wall a second time, under the marks.
  // The foot of a raised barrier (wall-foot.ts, BARRIER_FOOT_FORM) and the foot of a standing stone
  // (STONE_FOOT_FORM) by the same rule.
  if ((isWallFoot(it) || isBarrierFoot(it) || isStoneFoot(it)) && (!painter || painter === lookFor(it.kind, it.look, ''))) return false;
  if (!painter) {
    // A stand-in is its foot alone: it never gives way, and is not laid a second time after the knight.
    if (it.givePart === 'over') return false;
    // The registered painter and field art both had first refusal. A lost
    // sheet can leave another phase's outlined rest resident on the GPU.
    if (!standIn && it.kind === 'enemy' && it.look === 'enemy_la1_castellan_vane' && !it.windPart) {
      painting?.(true);
      try {
        if (paintVaneRest(asWorldItem(it), asWorldSink(s))) return true;
      } finally {
        painting?.(false);
      }
    }
    row.parts(it, s);
    return false;
  }
  // A solid that gives way (kinds.ts, DrawItem.gives): its pictures are cut by what it keeps for that.
  if (it.gives !== undefined) s = cutBy(s, it.gives, it.givePart ?? 'under');
  // The edge of a walled map under a box the app names (kinds.ts, DrawItem.thinIn): its pictures are laid thin in it.
  if (it.thinIn !== undefined) s = thinInBox(s, it.thinIn);
  if (state && it.kind === 'shape' && it.look === 'plague_mire') s = mireEdge(s, it, state);
  if (painting) painting(true);
  try {
    if (it.kind === 'burst' && isKegLook(it.look)) {
      if (it.look === 'keg_roll' && snagCenser(asWorldItem(it), s)) return true;
      if (state && landBomb[state.meta.level.land]?.(state, it, asWorldSink(s))) return true;
    }
    if (state && broodBirth(asWorldItem(it), asWorldSink(s), state)) return true;
    if (it.windPart && it.look === 'enemy_la8_shattered_idol') {
      if (!s.part) return true;
      // Bronze frame and gauntlets on the two 86×192 cuts. Clip in
      // local rows so the locked Shell Snap bend moves both passes alike.
      const grip: PictureSink = Object.create(s);
      grip.add = () => {};
      grip.shapeOf = undefined;
      grip.picture = (key, x, y, w, h, rot, tint, alpha, ax, ay, add, cut, bend) => {
        const strike = key.endsWith('/enemy_la8_shattered_idol_strike');
        if (!strike && !key.endsWith('/enemy_la8_shattered_idol_tell')) return;
        const a = x + w * ((strike ? 27 : 20) / 86 - .5);
        const b = x + w * ((strike ? 82 : 85) / 86 - .5);
        s.part?.(key, x, y, w, h, rot, tint, alpha, ax, ay, !!add,
          Math.min(a, b), y - h * (1 - (strike ? 71 : 55) / 192),
          Math.max(a, b), y - h * (1 - (strike ? 139 : 117) / 192), cut, bend);
      };
      painter(asWorldItem(it), asWorldSink(grip));
      return true;
    }
    if (it.windPart && (it.look === 'enemy_la8_marble_acolyte' || it.look === 'enemy_la1_boar_raider' ||
        it.look === 'enemy_la3_bog_drowned')) {
      if (!s.part) return true;
      // The notched sword and guard occupy the same rows in both 88×192
      // cuts. Clip before bending so they stay on the real loaded hands.
      const blade: PictureSink = Object.create(s);
      blade.add = () => {};
      blade.shapeOf = undefined;
      blade.picture = (key, x, y, w, h, rot, tint, alpha, ax, ay, add, cut, bend) => {
        if (it.rearReveal !== undefined) {
          if (!key.startsWith('body-la1-boar-raider/')) return;
          // Keep the inked head and weapon. Feather the shield into the
          // cape before the legs so there is no second footing on the horse.
          const left = x - w * (ax ?? .5), top = y - h * (ay ?? 1);
          const edge = Math.min(left, left + w), end = Math.max(left, left + w);
          const strength = alpha * it.rearReveal;
          for (let i = 0; i < 4; i++) {
            s.part?.(key, x, y, w, h, rot, tint, strength * (1 - i / 4), ax, ay, !!add,
              edge, top + h * (i ? .41 + .07 * i : 0), end, top + h * (.48 + .07 * i), cut, bend);
          }
          return;
        }
        // EN14-1: only the iron beyond the glove, never the face or coat.
        if (key.endsWith('/enemy_la3_bog_drowned_tell') || key.endsWith('/enemy_la3_bog_drowned')) {
          const left = x - w * (ax ?? .5), top = y - h * (ay ?? 1);
          const loaded = key.endsWith('_tell');
          const start = left + w * (loaded ? 98 : 114) / 192;
          s.part?.(key, x, y, w, h, rot, tint, alpha, ax, ay, !!add,
            Math.min(start, left + w), top + h * (loaded ? 51 : 67) / 190,
            Math.max(start, left + w), top + h * 106 / 190, cut, bend);
          return;
        }
        // The Raider raises the cleaver on W2 and draws it back on W3.
        // Clip the actual mirrored cel above the ears, before its lean.
        if (key === 'body-la1-boar-raider/windup-2' || key === 'body-la1-boar-raider/windup-3') {
          const loaded = key.endsWith('-3');
          const left = x - w * (ax ?? .5), top = y - h * (ay ?? 1);
          const end = left + w * (loaded ? 38 / 60 : 22 / 59);
          s.part?.(key, x, y, w, h, rot, tint, alpha, ax, ay, !!add,
            Math.min(left, end), top, Math.max(left, end), top + h * (loaded ? 21 / 88 : 22 / 78), cut, bend);
          return;
        }
        if (!key.endsWith('/enemy_la8_marble_acolyte_tell')) return;
        const edge = x + w * (66 / 88 - .5);
        s.part?.(key, x, y, w, h, rot, tint, alpha, ax, ay, !!add,
          Math.min(x, edge), y - h, Math.max(x, edge), y - h * (1 - 55 / 192), cut, bend);
      };
      painter(asWorldItem(it), asWorldSink(blade));
      return true;
    }
    painter(asWorldItem(it), asWorldSink(s));
    if (state && it.kind === 'solid' && it.form === 'hot-slab' && it.brokenAt === undefined) {
      slabCoals(state, it.id, asWorldSink(s));
    }
  } finally {
    if (painting) painting(false);
  }
  return true;
}

const PHASES = ['tell', 'live'] as const;
const ARENA_STAGES = ['warning', 'fight', 'dead'] as const;
/** The stage with no wall (model.ts: the wall is listed only while the ring is locked or the fight is dead). */
const ARENA_WARNING: (typeof ARENA_STAGES)[number] = 'warning';

function pairs(looks: readonly string[], forms: readonly string[]): [string, string][] {
  const out: [string, string][] = [];
  for (const look of looks) for (const form of forms) out.push([look, form]);
  return out;
}

/** The code of the land a word of the list names: a land's code as it is, a level's name ("LA1.3") less its number. */
function landOfWord(at: string): string {
  const dot = at.indexOf('.');
  return dot < 0 ? at : at.slice(0, dot);
}

/**
 * The bodies a word of the list asks, each with the forms it can show (kinds.ts, landBodies): with none,
 * those of every land; with a level's name, the bodies the loader loads for that level (level-looks.ts,
 * levelBodyLooks: the one source), of whatever land; with a land's code alone, the land whole, as the
 * door loads it whole.
 */
function bodiesAt(at: string | undefined): readonly LandBody[] {
  if (at === undefined) return landBodies();
  const looks = levelBodyLooks(at);
  return looks === null ? landBodies(landOfWord(at)) : landBodies().filter((body) => looks.has(body.id));
}

/** The form a level's own slot alone gives a body (level-looks.ts, levelEliteLooks). */
const SLOT_FORM: EnemyForm = 'elite';

/**
 * Each body the word asks in each form it can show (bodiesAt), kept where `keep` says so.
 * With a level's name, a body is asked as an elite only where that level's own slot names it (the lead's
 * ruling of Dec 9, 2026, 5:07 AM MT: the residue of (1) "rides with (2)"; level-looks.ts, levelEliteLooks).
 * PICK (the ruling of (1) reads the list "by the body"; the forms neither list names, a boss's helper
 * among them, stay by the body): the one form narrowed by the level is the one the rules send from the
 * level's slot alone. To undo: `slotted` out of the line below.
 */
function bodyCases(at: string | undefined, keep: (form: EnemyForm) => boolean): [string, string][] {
  const out: [string, string][] = [];
  const slotted = at === undefined ? null : levelEliteLooks(at);
  for (const body of bodiesAt(at)) {
    for (const form of body.forms) {
      if (form === SLOT_FORM && slotted !== null && !slotted.has(body.id)) continue;
      if (keep(form)) out.push([body.id, form]);
    }
  }
  return out;
}

const everyForm = (): boolean => true;

/**
 * Every look and form a kind's row can be asked to draw, as the model writes them: with a level's name
 * ("LA1.3"), those the level in hand can show (the lead's ruling of Dec 9, 2026, 3:57 AM MT, (1), which
 * changes his words of Dec 3, 2026, 9:02 AM MT: "an id leaves when every look of its kind that the LEVEL in
 * hand can show has a painter"); with a land's code alone, those of the land whole; with none, those of
 * every land. Each case is one a painter can be named for, look by look: no kind is left to a painter of
 * every look alone.
 *
 * What a level narrows: the bodies (those the loader loads for it, bodiesAt, each in the forms its kind can
 * show) and with them the health marks, the wind-ups and the deaths. Held from the other side by
 * tests/scenes/level/forms-held.test.ts: a pair a ride fields that the list of its level lacks is red.
 * To undo: `landOfWord(at)` handed to landBodies in bodiesAt, and the land in hand in view.ts, standIns.
 * What a land narrows, a level's as its own: the ground (its own floor) and the solids.
 * PICK (src/sim/field/solids.ts l.168, "the pillar's class is 'small'"; src/sim/contract/types.ts l.874): the
 * class `pillar` is drawn by this table and listed by no rule of today, so no land in hand can show it and
 * it is asked for only with no land. To undo: drop the filter of the row `solid` below.
 * PICK (kinds.ts, RIDER_FORM; kit/REQUESTS.md R85: the ring of the knight's safety is an item of kind `rider`
 * with a form of its own, and the row's stand-in lays nothing for it): that form is no case here. A case
 * holds a row's stand-in ids until it has a painter (standInsWhy), and no stand-in is drawn for the ring, so
 * the knight's id leaves with the knight's own painter. To undo: name both forms in the row `rider` below.
 * PICK (src/scenes/level/model.ts, hazard: a shot's form is its hazard's phase): a shot is asked for in both
 * phases, though one in flight is `live`; a painter named for every form of a look answers both.
 */
export function casesOf(kind: ItemKind, at?: string): [string, string][] {
  const land = at === undefined ? undefined : landOfWord(at);
  switch (kind) {
    case 'ground': return pairs(land === undefined ? GROUND_LOOKS : GROUND_LOOKS.filter((look) => look === land), ['']);
    case 'rider': return [['', RIDER_FORM.own]];
    case 'solid': return pairs(land === undefined ? SOLID_CLASSES : SOLID_CLASSES.filter((cls) => cls !== UNLISTED_SOLID), ['']);
    case 'prop': return pairs(PROP_LOOKS, ['']);
    case 'arena': return pairs([''], ARENA_STAGES);
    case 'arenaWall': return pairs([''], ARENA_STAGES.filter((stage) => stage !== ARENA_WARNING));
    case 'warning': return pairs(WARNING_LOOKS, PHASES);
    case 'hazard': return pairs([...HAZARD_ROWS.keys()], PHASES);
    case 'gem': return pairs(Array.from({ length: gemTiers() }, (_, tier) => gemLook(tier)), ['']);
    case 'coin': return pairs(COIN_LOOKS, ['']);
    case 'pickup': return pairs(PICKUP_LOOKS, ['']);
    case 'chest': return pairs([''], CHEST_SOURCES);
    case 'enemy': return bodyCases(at, everyForm);
    case 'status': return pairs(STATUS_LOOKS, ['']);
    case 'swing': return bodyCases(at, (form) => SWING_FORMS.includes(form));
    case 'health': return bodyCases(at, (form) => FORMS_WITH_HEALTH.includes(form));
    case 'shot': return pairs(DAMAGE_CLASSES.map((cls) => hazardLook(SHOT_SHAPE, cls)), PHASES);
    case 'shape': return shapeCases();
    case 'trace': return pairs(traceLooks(), ['']);
    case 'spark': return pairs(SPARK_LOOKS, ['']);
    case 'burst': return bodyCases(at, everyForm);
    case 'ring': return [...pairs(RING_LOOKS, ['']), ...pairs([RING_STONE_BOUNCE, RING_SHUFFLE_DUST, RING_HOOF_DUST], ['']), ...pairs([RING_GOING, RING_COMING], ELITE_FORMS)];
    case 'number': return [['', '']];
  }
}

/** The class of a solid the table can draw and no rule of today lists (casesOf, the PICK). */
const UNLISTED_SOLID: (typeof SOLID_CLASSES)[number] = 'pillar';
/** The shape of a shot's hazard (model.ts, hazard). */
const SHOT_SHAPE: HazardShape = 'capsule';

/** True where every look and form of a kind's row has a painter of src/world/: the row lays no stand-in of its own. */
export function wholeKindPainted(kind: ItemKind, at?: string): boolean {
  for (const [look, form] of casesOf(kind, at)) if (!lookFor(kind, look, form)) return false;
  return true;
}

/** One thing a stand-in can be laid for: a kind, a look and a form. */
export type StandInCase = readonly [kind: ItemKind, look: string, form: string];

/**
 * The stand-in a case is laid with, among those of its kind's row, where the row has more than one:
 * the ground's by its land, a solid's by its class, a spark's by its look, a ring's by whether it is the cue
 * of an elite's going, a body's by its form. Null: every stand-in of the row.
 */
function standInsOf(kind: ItemKind, look: string, form: string): readonly string[] | null {
  const ids = DRAW_TABLE[kind].standIns;
  switch (kind) {
    case 'ground': return [ids[GROUND_LOOKS.indexOf(look)]!];
    // A pillar is drawn as a Small solid with a mark of its own (SOLID_ROW): it has no stand-in but the Small one's.
    case 'solid': return [SOLID_STAND_IN[look as (typeof SOLID_CLASSES)[number]]];
    case 'spark': return [ids[look === SPARK_GUARD ? 1 : 0]!];
    case 'ring': return [look === RING_GOING || look === RING_COMING ? GOING_STAND_IN : ids[0]!];
    case 'enemy': return ids.filter((id) => (id !== FORM_STAND_IN || !PLAIN_FORMS.includes(form as EnemyForm)) && (id !== GOING_STAND_IN || ELITE_FORMS.includes(form as EnemyForm)));
    default: return null;
  }
}

const SOLID_STAND_IN: Readonly<Record<(typeof SOLID_CLASSES)[number], string>> = {
  small: 'level.solid.small', medium: 'level.solid.medium', long: 'level.solid.long', pillar: 'level.solid.small',
};
const FORM_STAND_IN = 'level.enemy.form';
const GOING_STAND_IN = 'level.elite.going';

/**
 * Every stand-in of the scene with the cases it can be laid for: with a level's name, in the level in hand;
 * with a land's code, in that land whole; with none, in any land (casesOf). A stand-in no case asks for has
 * an empty list (another land's floor).
 */
export function standInCases(at?: string): Map<string, StandInCase[]> {
  const out = new Map<string, StandInCase[]>();
  for (const kind of ITEM_KINDS) {
    const row = DRAW_TABLE[kind];
    for (const id of row.standIns) if (!out.has(id)) out.set(id, []);
    for (const [look, form] of casesOf(kind, at)) {
      for (const id of standInsOf(kind, look, form) ?? row.standIns) out.get(id)!.push([kind, look, form]);
    }
  }
  return out;
}

/**
 * Why each stand-in is still on the list, an id a line: its cases of the level (or the land) with no
 * painter. An id that has left is not in it.
 */
export function standInsWhy(at?: string): Map<string, string[]> {
  const why = new Map<string, string[]>();
  for (const [id, cases] of standInCases(at)) {
    const open = cases.filter(([kind, look, form]) => !lookFor(kind, look, form)).map(([kind, look, form]) => `${kind} ${look}/${form}`);
    if (open.length > 0) why.set(id, open);
  }
  return why;
}

/**
 * The ids of the stand-ins the scene can still lay, true to what is drawn in the level in hand (with a
 * land's code: in that land; with none: in any land): an id leaves when every case it can be laid for has a
 * painter (standInCases). An id with one
 * case unpainted stays: nothing is taken off the list by a name alone.
 */
export function standInIdsLeft(at?: string): Set<string> {
  return new Set(standInsWhy(at).keys());
}
