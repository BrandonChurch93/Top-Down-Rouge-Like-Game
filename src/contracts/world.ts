// The picture seam: the contract between the scene of a level (src/scenes/level/) and the painted world
// (src/world/). Types only. It is the lead's: a change goes through the lead, as with src/sim/contract/.
//
// The scene makes, for every picture, a list of the things to draw. For each thing it asks the register of
// src/world/ `lookFor(kind, look, form)`. A painter answered lays that thing's parts in the place of the
// scene's stand-in; null answered, the stand-in is laid as before and still flags itself. With nothing
// registered the level draws as it did before the seam.
//
// A painter is a plain function of the item and the sink. It keeps no memory a picture depends on and reads
// no clock of the machine (tests/no-clock.test.ts): what moves, moves by `sink.now`, so the same run gives
// the same pictures at any picture rate, live or in a replay.
import type { Texture } from 'pixi.js';

/** The kinds of things a level's scene lists, in the order of their layers from the ground up. */
export type WorldKind =
  | 'ground' | 'solid' | 'prop' | 'arena' | 'warning' | 'hazard' | 'gem' | 'coin' | 'pickup' | 'chest' | 'enemy' | 'rider'
  | 'shot' | 'trace' | 'spark' | 'burst' | 'ring' | 'number';

/**
 * The yes or no facts of a thing, as bits of `WorldItem.flags`. The values live twice, in the scene and in
 * src/world/index.ts (`FLAG`), both typed by this, so neither can move alone.
 */
export interface WorldFlags {
  /** A body hit a moment ago. */
  readonly flash: 1;
  readonly stunned: 2;
  readonly slowed: 4;
  readonly untargetable: 8;
  readonly carriesGold: 16;
  /** A boss in its opening. */
  readonly open: 32;
  /** A crit, on a damage number. */
  readonly crit: 64;
  /** A chest the rider touched; an arena ring that is locked. */
  readonly set: 128;
  /** The rider at zero health or under. */
  readonly down: 256;
  /** A big hit, on a damage number. */
  readonly big: 512;
  /** An elite going off at a boss's warning. */
  readonly leaving: 1024;
}

/**
 * One thing to draw, as a painter may read it. Places and sizes are in L on the ground of the rules (x to
 * the right, y down the screen). The fields a kind does not use are 0 or ''. A painter never writes it: the
 * scene uses the item again for the next thing.
 */
export interface WorldItem {
  readonly kind: WorldKind;
  /** The id the state gives the thing; the scene's own count for a mark of its own; 0 where there is one only. */
  readonly id: number;
  /** Where it is in this picture, already placed between two ticks. */
  readonly x: number;
  readonly y: number;
  /** A second place: the far end of a capsule or a trace. For the ground: the view's width and height. */
  readonly x2: number;
  readonly y2: number;
  /** The radius, or the outer radius. */
  readonly size: number;
  /** The inner radius of a ring or a sector; the half length of the rider's mount. */
  readonly size2: number;
  /** The direction and the half angle of a sector, in radians. */
  readonly angle: number;
  readonly arc: number;
  /** 1: it looks to the right; -1: to the left. */
  readonly facing: 1 | -1;
  /**
   * The row inside the kind. enemy: the body's id of the data (`enemy_la1_boar_raider`). hazard:
   * `<shape>.<class>` (`circle.Heavy`). warning: the shape. gem: its tier. coin: coin, pouch, purse. pickup:
   * food, horn, keg, phial. prop: standard, food. solid: its size class. ring, spark, burst: the cause.
   * ground, rider, arena, chest, shot, trace, number: ''.
   */
  readonly look: string;
  /**
   * enemy: its form (regular, elite, namedElite, giant, boss, helper, event). hazard and warning: the phase
   * (tell, live). arena: warning, fight, dead. chest: its source (elite, boss, war). Else '' or a damage class.
   */
  readonly form: string;
  /** A share from 0 to 1: how far a tell has run, how much of a mark's life is spent. */
  readonly t: number;
  /** A damage number's value; a body's share of health left. */
  readonly value: number;
  /** Bits of `WorldFlags`. */
  readonly flags: number;
}

/**
 * The unit shapes of the scene's stand-in art, all white (the colour is the part's tint). disc: a round of
 * radius 1. annulus: outer radius 1, `p0` its inner share. sector: outer radius 1 towards angle 0, `p0` its
 * half angle in radians, `p1` its inner share. The scene may add a name; it drops none without a mail.
 */
export type WorldShape =
  | 'disc' | 'discBig' | 'half' | 'edge' | 'edgeThin' | 'dash' | 'arena' | 'box' | 'tri' | 'diamond' | 'tile0' | 'tile1' | 'tile2'
  | 'd0' | 'd1' | 'd2' | 'd3' | 'd4' | 'd5' | 'd6' | 'd7' | 'd8' | 'd9'
  | 'annulus' | 'sector';

/**
 * Where a painter (and a row of the scene) lays its parts. The parts are drawn in the order they were laid,
 * shapes and pictures among each other: a coded shadow laid first lies under a painted body laid after it.
 */
export interface WorldSink {
  /** A unit shape. Place and scales in L; `rot` in radians; `colour` 0xRRGGBB; `p0`, `p1` a made shape's numbers. */
  add(shape: WorldShape, x: number, y: number, sx: number, sy: number, rot: number, colour: number, alpha: number, p0?: number, p1?: number): void;
  /**
   * A picture: one frame of a sheet, by its name in the register of src/world/ (`frame(name)`).
   * `x`, `y`: where the frame's anchor lies, in L. `sx`, `sy`: the width and the height the whole frame is
   * drawn at, in L, whatever its pixels (a negative `sx` mirrors it left to right). `rot` in radians.
   * `tint` 0xRRGGBB, 0xffffff for none. `ax`, `ay`: the anchor as shares of the frame from its top left;
   * absent, the middle (0.5, 0.5). A frame the register does not hold is not drawn.
   */
  picture(frame: string, x: number, y: number, sx: number, sy: number, rot: number, tint: number, alpha: number, ax?: number, ay?: number): void;
  /**
   * The moment of this picture in ticks of the rules: the state's tick plus the share between two ticks.
   * What a painter moves (a stride, a breath), it moves by this. Absent: 0 (a list drawn for no run).
   */
  readonly now?: number;
  /** The length of one point of the screen in L at this picture. Absent or 0: no floor is held. */
  readonly pointL?: number;
  /** The two heights of a number in the field, in points of the screen. Absent: the scene's own. */
  readonly numbersPt?: { readonly big: number; readonly plain: number };
}

/** Lays the parts of one thing. The same shape as a row of the scene's draw table. */
export type WorldPainter = (item: WorldItem, sink: WorldSink) => void;

/**
 * The painter of a kind, a look and a form, or null where none is registered (the scene then lays its
 * stand-in). The scene asks with the item's own `kind`, `look` and `form`.
 */
export type LookFor = (kind: WorldKind, look: string, form: string) => WorldPainter | null;

/** What src/world/index.ts gives the scene. */
export interface WorldRegister {
  lookFor: LookFor;
  /** The texture of a frame by its name, or null where no sheet loaded holds it. */
  frame(name: string): Texture | null;
}
