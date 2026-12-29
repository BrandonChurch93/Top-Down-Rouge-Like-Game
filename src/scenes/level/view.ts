// The scene of a level as pictures: the model's list laid on the canvas through PixiJS on WebGL 2.
// One pass over the list a picture; every part is a pooled Graphics that wears one of the unit shapes
// (shapes.ts), so no object is made for a body in a picture once the pool has grown to the crowd.
//
// The picture seam (src/contracts/world.ts): a thing with a painter of src/world/ is laid by it, and a
// picture part is a pooled Sprite standing in the same place of the order as a shape would. With nothing
// registered no Sprite is ever made and the level draws as it did before the seam.
//
// STAND-IN: every part here wears stand-in art (table.ts, standins.ts).
import { AlphaFilter, Container, DOMAdapter, Graphics, Rectangle, RenderContainer, State as DrawState, STENCIL_MODES, Texture } from 'pixi.js';
import type { GraphicsContext, Renderer, WebGLRenderer } from 'pixi.js';
import type { LevelLight, LevelLightView, LevelScene, SceneDiagnostic, SceneStandIn } from '../../contracts/level-scene';
import type { CapRowName, SimEvent, State } from '../../sim/contract/index';
import { SceneModel, shareOf } from './model';
import { RiderOutfit } from '../../world/rider/outfit';
import { bellToll } from './bell-toll';
import type { Camera, ListedBar, WindowBox } from './model';
import type { PropSignal } from './prop-sounds';
import { makeDynamicShape, makeStaticShapes } from './shapes';
import { extendGround, type HeldPicture } from './turn-ground';
import { STAND_INS } from './standins';
import { STAND_IN_FLAG_COLOUR } from './standin-style';
import { asWorldSink, layItem, standInIdsLeft } from './table';
import { bareWing } from '../../world/bare-wing';
import { feedingReach } from '../../world/feeding-reach';
import { frostCounter, frostPressure } from '../../world/frost-counter';
import { queenCounter } from '../../world/queen-counter';
import { thornString } from '../../world/thorn-string';
import { wyrmCounter } from '../../world/wyrm-counter';
import { fusedBand } from '../../world/fused-groove';
import { drumContact, looseDrum, paintDrumBreak, paintDrumRelease, paintLooseDrum } from '../../world/loose-drum';
import { dawnSteps } from '../../world/floors/dawn-court';
import { marshCounter, marshVent } from '../../world/marsh-counter';
import { paintSeraphHead, seraphHead } from '../../world/seraph-head';
import { stepPlates } from '../../world/step-plates';
import { venomTail } from '../../world/venom-tail';
import { bendWeight, recoilBounds } from './bend';
import { recoilChart, type RecoilChart } from './recoil';
import type { DynamicShape, PictureSink, ShapeName, StaticShape } from './table';
import { frame as worldFrame, frameInfo, lookFor } from '../../world/index';
import { paintsHeadDrop } from '../../world/floors/raised';
import { endGateTick, isKnight, groundAlphaMax, groundShownAt, groundUnderSmokeAt, isGroundShape, isSmokeLook, listedInMarkShare, markWashCap, smokeAlphaMax, smokeInMarkShare, smokeShownAt, MARK_OVERLAP_PAINT } from './kinds';
import { asWorldItem, EDGED_KINDS, LIGHT_CLASS, MARK_KINDS, litColour, litPlus } from './kinds';
import type { DrawItem } from './kinds';
import type { GroundRect, HiddenDanger } from './hidden-mark';
import { WashGate, WASH_TURN } from './wash';
import { DIM_MODES, DIM_TURN, turnDim } from './dim';
import type { DimMode } from './dim';
import { hazardsOf, inMark, isThinningMark, markOutsetL, markOver, shotCentreY, shotClearL } from './in-mark';
import { FlatPicture, contextsTold } from './flat-picture';
import { GroundCap, SMOKE_SHOWN, SMOKE_TURN } from './ground-cap';
import { GrownBoxes, LaidBoxes } from './laid-box';
import { StoodPictures, standsWhole } from './stood-cut';
import { OwnMarks } from './own-marks';
import type { OwnMark } from './own-marks';
import type { PictureBend, LaidBox } from '../../contracts/world';

/** The name of the scene's one picture that no pixel shows (LevelView, `warm`; R134): the scene's child, after the field and before the frame. */
export const WARM_PICTURE = 'warm';
/** The name of the scene's one pixel under a filter of the ground cap's class, shown before a ride's first step alone (LevelView, `warmCap`; R134). */
export const WARM_CAP = 'warm cap';
/** How far that picture lies clear of the canvas's first corner, in pixels of the canvas. A measure of the card, no number of the game. */
const WARM_CLEAR_PX = 1;
/** The label of the box that draws the stencil's states before a ride's first step (LevelView, warmth). */
export const WARM_STENCIL = 'warm stencil';
/**
 * Where that box's parts lie, in pixels of the canvas from its first corner: their middle, clear of the
 * corner by more than their whole size, and their size. No number of the game.
 */
const WARM_AT_PX = -8;
const WARM_SIDE_PX = 2;
/** The warm box is laid (to undo the cure of row O2716: false). */
const STENCIL_WARM = true;

/**
 * Whether the engine can be given a canvas here (its adapter's own door, which a filter's program is made
 * through): true on every page; false in a test's node with no page, where the door throws. Nothing but
 * that door's own failure is caught: a filter that cannot be made on a page still fails aloud.
 */
function canMakeACanvas(): boolean {
  try {
    DOMAdapter.get().createCanvas(WARM_CLEAR_PX, WARM_CLEAR_PX);
    return true;
  } catch {
    return false;
  }
}

/**
 * The label of the one layer of the ground looks (kit/REQUESTS.md R70; kinds.ts, GROUND_SHAPE_LOOKS,
 * groundAlphaMax): a child of a picture's box that holds every part of the knight's weapons' shapes that lie
 * on the ground, drawn first into a picture of their own and that picture then laid at the plan's most
 * opacity of a ground effect. Inside it each part is laid at its own strength over that most, so one look
 * alone is drawn as strong as it asked, and looks that lie over each other never pass the most.
 */
export const GROUND_LAYER = 'ground looks';

/**
 * THE CENSER'S SMOKE OUTSIDE A MARK: A SECOND LAYER, A SECOND TEXTURE (kit/addenda/022 and 049; the lead's
 * order of Dec 8, 2026, 11:17 AM MT, and its word of 11:31 AM MT on rules 2 and 4 of addendum 022, the way
 * taken at 11:57 AM MT). The label of the smoke's own layer, in the tick's own picture.
 *
 * Where a LISTED look of the Censer stands (kinds.ts, isSmokeLook; its painter says the word of R88), its
 * parts are laid in this layer, each at its strength over the smoke's most (kinds.ts, smokeAlphaMax), and the
 * layer is drawn into a second texture of the scene's own (ground-cap.ts). In the picture's box, in this order:
 *   the ground looks' layer between its two turns (drawn into its texture, as ever);
 *   the smoke's first turn (its texture bound, cleared);
 *   the picture of the ground looks' texture, drawn INTO the smoke's at the share groundUnderSmokeAt();
 *   the smoke's layer, over it;
 *   the smoke's second turn, and the picture of the smoke's texture, shown ONCE at smokeShownAt().
 * So the other ground looks alone stand at or under `weapon_ground_alpha_max`, the smoke alone at or under
 * `censer_smoke_alpha_max_outside_mark`, and the two together never over the smoke's setting (RULE 4 of
 * addendum 022, which wants them no stronger than 0.55 together).
 *
 * INSIDE A MARK (RULE 2 of addendum 022; R88): the smoke is a run of the dim as every listed look. Its first
 * laying, where the bit is not set, lies in this layer. Its second laying, where the bit is set, at the smoke's
 * share of `effect_in_mark_alpha` (kinds.ts, smokeInMarkShare), lies in the GROUND LOOKS' layer with the
 * others, each part at its strength over the ground looks' most. So inside a mark as painted every ground effect is in the one texture of the ground
 * looks and nothing of the smoke's own layer lies there: together at or under `weapon_ground_alpha_max`, the
 * smoke at or under the share of its setting (a part that asks over the setting is held to the setting before
 * the share: the share of what it shows outside a mark). The bit is written from the picture's
 * marks into each of the two textures' own stencil.
 *
 * WHAT KEEPS THE ONE CAP, as before this piece: a smoke whose painter does not say the word, and a smoke
 * with no painter (nothing dims them inside a mark, so nothing shows them stronger outside one); every
 * other ground look, in every place (rule 3 of addendum 049); the picture before a cut; a picture laid with
 * the dim or the cap switched off (a dev page's two controls).
 * PICK (the order names no order of the two): outside a mark the smoke lies OVER the other ground looks
 * whatever the list's order of them. To undo: nothing short of a third texture.
 * PICK (the picture before a cut, shown for `cut_fade_s` under Reduce motion and going out, is laid with no
 * dim: lay's own pick): it keeps the one cap, the smoke in it at the ground looks' most. To undo: the
 * `layer === this.world` of `smokes` in lay.
 */
export const SMOKE_LAYER = 'smoke of the Censer';

/** True for an item of the list that is laid in the ground looks' layer. */
/**
 * Whether a list holds a danger mark, an event's warning that counts as one (row O2126) or a drawn enemy
 * missile at all (in-mark.ts, inMark: what counts).
 */
function holdsMark(list: readonly DrawItem[]): boolean {
  for (const it of list) if (isThinningMark(it) || it.kind === 'shot') return true;
  return false;
}

function isGroundLook(it: DrawItem): boolean {
  // But the light of the wing sweep, which is listed outside the cap (kinds.ts, DrawItem.noCap).
  // By the look, or by the look and the kind of the shape (kinds.ts, SHAPES_ON_THE_GROUND: the Cathedral's smoke),
  // or by the look where the shape says no word (GROUND_LOOKS_WHERE_NO_WORD: the Stormward Snares' snare).
  // A snare that has sprung is none: it is listed over the bodies, outside the layer (kinds.ts, isSprungSnare).
  return it.kind === 'shape' && isGroundShape(it.look, it.shape, it.what, it.state) && it.noCap !== true;
}

/** True for an item of the list that is the Censer's smoke (kinds.ts, isSmokeLook): of the ground looks. */
function isSmoke(it: DrawItem): boolean {
  return isSmokeLook(it.look) && isGroundLook(it);
}

/** Where an item of the list is laid: the picture's own layer, the ground looks' layer, the smoke's own layer (SMOKE_LAYER). */
type Where = 0 | 1 | 2;

/**
 * Whether the ground looks' layer is shown once at the most (the game, always) or its parts are laid plainly
 * at the strengths they asked, as a view with no such layer lays them.
 */
let groundCapped = true;

/**
 * For a dev page's and a test's red control (dev/ground-cap.mjs: "the layer off reads over the cap"; the
 * lead's order of Dec 3, 2026, 2:51 PM MT): false lays the ground looks plainly, in their own box still, so
 * that what they are laid at can be measured apart from the rest of the picture; true is the game's.
 * Nothing of the game calls it.
 */
export function setGroundCapped(on: boolean): void {
  groundCapped = on;
}

/**
 * Whether the listed weapons' pictures are held down inside a danger mark and round a drawn missile (dim.ts;
 * kit/REQUESTS.md R88): the game's is true.
 */
let inMarkDim = true;

/**
 * For a dev page's and a test's red control (the picture with the dim off against the picture with it on):
 * false lays every listed part once, whole, as before R88. Nothing of the game calls it.
 */
export function setInMarkDim(on: boolean): void {
  inMarkDim = on;
}

/**
 * Whether a thing of the list is a listed look (src/contracts/world.ts, WorldPainter.dimInMark; R88): its
 * painter says the word. A stand-in (no painter) carries no word: whether it thins is the scene's rule
 * (STAND_INS_THIN, below).
 */
export function isListed(it: DrawItem): boolean {
  return lookFor(it.kind, it.look, it.form)?.dimInMark === true;
}

/**
 * THE STAND-IN INSIDE A MARK (the keeper's row O2162; the lead's rulings of Dec 8, 2026, 9:43 PM and 11:51 PM
 * MT, the second widening the first: "Every shape of a weapon that has no painter thins inside the paint of a
 * danger mark and within the clear radius of a drawn missile, as a listed look does, the lines over the bodies
 * too"; game-plan/BALANCE-weapons.md l.1208 names the weapons that "must hold their brightness down inside a
 * mark" and all six fusions, weapons, not painters, and l.1210 the share): the scene's stand-in of a weapon's
 * shape (table.ts, weaponShape) is laid twice about the dim's bit, as a listed painter's look is, in the layer
 * where it lay: the fill of a ground look in the ground looks' layer, the line of every other shape in the
 * picture's own, over the bodies. A look with a painter is ruled by its painter's word alone, as before.
 * A WORKING PICK OF THE LEAD BEYOND THE PLAN'S LIST (the ruling of 9:43 PM, standing with the second: "no
 * second list of names; a weapon outside the plan's list that has no painter thins too; a stand-in stands only
 * until its painter is named, whose word then rules"): the plan's list is prose and the painters' list
 * (src/world/effects/weapons.ts, DIM_IN_MARK) holds painted looks alone, so the scene could know the listed
 * weapons by a second list of names only; it thins every stand-in of a weapon's shape, the unlisted ones with
 * them. To undo the pick: one list read from one place, asked here in place of the constant.
 * To undo the clause: false.
 * NOT REACHED: the trace of a hit (the kind `trace`), which is no shape of a weapon.
 */
export const STAND_INS_THIN = true;

/** Whether a thing of the list is laid twice about the dim's bit: a listed look, or the stand-in of a weapon's shape. */
function thins(it: DrawItem): boolean {
  const painter = lookFor(it.kind, it.look, it.form);
  if (painter) return painter.dimInMark === true;
  return STAND_INS_THIN && it.kind === 'shape';
}

/** The name of a dim turn's node: `DIM_TURN`, a space, and the turn's word (dim.ts, DIM_MODES). */
const DIM_LABELS = Object.fromEntries(DIM_MODES.map((mode) => [mode, `${DIM_TURN} ${mode}`])) as Record<DimMode, string>;

/** A turn of the dim at a place of the order (dim.ts): a node with no pixel of its own, before the place's shape. */
interface DimTurn {
  node: RenderContainer;
  mode: DimMode;
}

/** A part of a run of listed parts as it was asked, kept to be laid a second time at the share (LevelView, endRun). */
interface Kept {
  /** 0: a shape (part). 1: a picture, or its shape in one colour (picture). 2: a piece of a picture (piece). */
  how: 0 | 1 | 2;
  name: string;
  x: number; y: number; sx: number; sy: number; rot: number; colour: number; alpha: number;
  p0: number; p1: number;
  ax: number | undefined; ay: number | undefined; add: boolean; flat: boolean;
  bend?: PictureBend;
  x0: number; y0: number; x1: number; y1: number;
  /** Whether a painter laid it (onPainter): its second laying wears the flag of the `standins` view as its first did. */
  painted: boolean;
}

/** What the dim did in the last picture laid, for a dev page's measure and a test: nothing of the game reads it. */
export const dimFacts = { runs: 0, relaid: 0, stencilParts: 0, turns: 0 };

/** No list: between two pictures nothing is being laid. */
const NO_ITEMS: readonly DrawItem[] = [];
/** The one row of the knight's own store of boxes (LaidBoxes asks an id of a row; he is one): a name, no number of the game. */
const RIDER_ROW = 0;

/**
 * The most shapes made for their numbers kept before the view lets some go; past it the shapes the last
 * picture did not ask for are let go, and the ones it asked for stand (the mapper's O1546). A size of the
 * pool, no number of the game.
 */
export const DYNAMIC_SHAPES_KEPT = 96;
const WHITE = 0xffffff;
/** The scene's views by name (src/contracts/level-scene.ts, SceneDiagnostic). */
const VIEWS: readonly SceneDiagnostic[] = ['none', 'standins', 'albedo', 'light', 'marks', 'edges'];
/** Whether the light is shown in a view: in the game, over the flagged stand-ins, and alone. */
const lightShownIn = (view: SceneDiagnostic): boolean => view === 'none' || view === 'standins' || view === 'light';

/**
 * A part's colour with the flag colour laid over it: the two multiplied, channel by channel, as a tint lies
 * over a picture. Every part turns to the flag's hue and the shapes stay apart. PICK
 * (src/contracts/level-scene.ts l.11, "shown in the `standins` view", and the task's "one flag colour over
 * it" do not say laid over how): multiplied, as the test scene tints, so a body can still be told from
 * another; a flat fill is the other reading and is this one function.
 */
export function flagged(colour: number): number {
  const f = STAND_IN_FLAG_COLOUR;
  const r = Math.round((((colour >>> 16) & 255) * ((f >>> 16) & 255)) / 255);
  const g = Math.round((((colour >>> 8) & 255) * ((f >>> 8) & 255)) / 255);
  const b = Math.round(((colour & 255) * (f & 255)) / 255);
  return (r << 16) | (g << 8) | b;
}

/** Where a frame's texture is found by its name: the register of src/world/, or what a dev page or a test set. */
let frameOf: (name: string) => Texture | null = worldFrame;

/**
 * Where every view finds a frame's texture by its name; null gives it back to the register of src/world/. For
 * a dev page and a test, which make a texture of their own and load no sheet: nothing of the game calls it.
 */
export function setFrameSource(find: ((name: string) => Texture | null) | null): void {
  frameOf = find ?? worldFrame;
}

/**
 * A turn of the wash's gate at a place of the order (wash.ts; kit/REQUESTS.md R28): a node with no pixel of
 * its own that stands before the place's shape and, when the picture is drawn, opens the gate for the mark
 * `mark` or, at 0, closes it. Shown only where the gate turns: before the first wash part of a mark, and
 * before the first part after a wash.
 */
interface Turn {
  node: RenderContainer;
  mark: number;
  /** The first wash of the picture: the count starts from nothing. */
  fresh: boolean;
  /** The layer's last child: after every part, it ends the count of the picture. */
  last: boolean;
}

/** One picture's parts: a container at the camera's place and scale, and its pool of parts. */
interface Layer {
  box: Container;
  parts: Graphics[];
  /** The gate's turn of a place of the order, where one was ever needed there. Empty until a wash is laid. */
  turns: (Turn | undefined)[];
  /** The last child of the box: it ends the count of a picture that laid a wash. Absent until a wash is laid. */
  tail?: Turn;
  /** The mark the gate stands open for as the list is laid (0: closed), and whether the picture laid a wash yet. */
  gate: number;
  washed: boolean;
  /**
   * The picture of a place of the order, where a picture was ever laid there: it stands right after that
   * place's shape among the box's children, and only one of the two shows. Empty until a painter lays a picture.
   */
  pics: (FlatPicture | undefined)[];
  /** The dim's turn of a place of the order, where one ever stood there (dim.ts). Empty until a listed look meets a mark. */
  dims: (DimTurn | undefined)[];
  /** Whether the picture being laid has written the dim's bit into this layer's own stencil yet. */
  dimWritten: boolean;
  /** The texture of a place's own for a piece of a picture (piece): made at the place's first piece, no picture's memory of its own. */
  cuts: (Texture | undefined)[];
  used: number;
  shown: number;
  /** How many of the parts shown are pictures. */
  pictures: number;
  /**
   * 0 for a picture's own layer. For the ground looks' layer (GROUND_LAYER) the most opacity it is shown
   * at: a part is laid in it at its strength over this, and no part of it is a wash.
   */
  most: number;
  /** The ground looks' layer of this picture's layer: made when the first ground look is laid. */
  ground?: Layer;
  /** Of the ground looks' layer: the turn right before it in the picture's box, which closes the wash's gate where a wash stood open before the layer. */
  head?: Turn;
  /** Whether the picture being laid has opened its ground looks' layer yet. */
  grounded: boolean;
  /** The smoke's own layer of the tick's own picture (SMOKE_LAYER): made when the first listed smoke is laid. `own`: the scene's second texture. */
  smoke?: Layer;
  /** Whether the picture being laid has opened its smoke's layer yet. */
  smoked: boolean;
  /**
   * Of the ground looks' layer of the tick's own picture: the scene's one texture it is drawn into and shown
   * from (ground-cap.ts). Of the ground looks' layer of the picture before a cut alone: `cap`, the engine's
   * filter, and whether it is on the layer now (groundCapped).
   */
  own?: GroundCap;
  cap?: AlphaFilter;
  capped?: boolean;
}

/** A picture's layer and the layers it holds: the ground looks', the smoke's. */
function layersOf(own: Layer): Layer[] {
  const out = [own];
  if (own.ground) out.push(own.ground);
  if (own.smoke) out.push(own.smoke);
  return out;
}

function makeLayer(most = 0): Layer {
  return { box: new Container(), parts: [], turns: [], gate: 0, washed: false, pics: [], dims: [], dimWritten: false, cuts: [], used: 0, shown: 0, pictures: 0, most, grounded: false, smoked: false };
}

export class LevelView implements LevelScene {
  // The signature records contact even when a lethal cut removes the
  // fight in that same tick. Only the sparks survive onto the death cut.
  private titanContact: ReturnType<typeof drumContact>;
  readonly root = new Container();
  /** The picture of the tick, and over it the picture before a cut while Reduce motion's cross-fade runs. */
  private readonly world = makeLayer();
  private readonly ghost = makeLayer();
  /** The tick of the cut the ghost holds the picture before (-1: none), and whether it is one texture now. */
  private ghostOf = -1;
  private into: Layer = this.world;
  private readonly frame = new Graphics();
  private readonly model = new SceneModel();
  private readonly outfit = new RiderOutfit();
  private readonly shapes: Record<StaticShape, GraphicsContext> = makeStaticShapes();
  private readonly dynamic = new Map<string, GraphicsContext>();
  /** The made shapes the last picture asked for, by their key: the ones that stand when the others are let go. */
  private readonly asked = new Set<string>();
  private width = 0;
  private height = 0;
  // resize() can precede a second fit of the same frozen picture. Keep its submitted size,
  // not the next canvas's, and only a pool reference or the unpainted land's word.
  private drawnWidth = 0;
  private drawnHeight = 0;
  private drawnFloor: FlatPicture | string | null = null;

  turnGround(widthPx: number, heightPx: number, held: HeldPicture) {
    if (this.destroyed || !this.world.shown || this.drawnFloor === null) return null;
    return extendGround(widthPx, heightPx, held, this.drawnWidth, this.drawnHeight,
      this.world.box, this.world.parts[0], this.drawnFloor, this.shapes);
  }
  /** The gate's tick at which this view first drew an ended run whose log holds no checkpoint of the end; -1: none. */
  private endGate = -1;
  /** The steps of the app's loop since the run's end, as the app tells them (setSinceEnd); null: not told. */
  private toldSinceEnd: number | null = null;
  private diagnostic: SceneDiagnostic = 'none';
  private destroyed = false;
  private pxPerPt = 1;
  /** The list a painter is called with a part of, for `sink.inMark`; none between two pictures. */
  private laying: readonly DrawItem[] = NO_ITEMS;
  private readonly shotClear = shotClearL();
  private readonly markOutset = markOutsetL();
  /** The danger marks of the list being laid, for `sink.markOver`: gathered at a picture's first ask, once a picture. */
  private readonly marksOfLaying: DrawItem[] = [];
  private marksGathered = false;
  private marksLaying(): readonly DrawItem[] {
    if (!this.marksGathered) {
      hazardsOf(this.laying, this.marksOfLaying);
      this.marksGathered = true;
    }
    return this.marksOfLaying;
  }
  /**
   * The boxes of the bodies' pictures (laid-box.ts; `sink.laidBox`, R123): of the tick's picture, and of the
   * picture before a cut apart, so that the second never answers for the first. `laid`: of the one being laid.
   */
  private readonly laidWorld = new LaidBoxes();
  private readonly laidGhost = new LaidBoxes();
  private laid = this.laidWorld;
  /**
   * The boxes of the makers of standing marks, grown from picture to picture of the tick's own layer (laid-box.ts,
   * GrownBoxes; the lead's ruling of Dec 4, 2026, 11:03 PM MT, point 1). The picture before a cut apart is laid
   * once from one state (fade): it answers of itself alone.
   */
  private readonly grown = new GrownBoxes();
  /** Whether the item being laid is a body (the kind `enemy`), and its id: its pictures are noted (noteLaid). */
  private bodyLaying = false;
  private bodyId = 0;
  /**
   * The box of the knight's own pictures (src/contracts/world.ts, WorldSink.riderBox; the lead's order of Dec
   * 6, 2026, 10:03 PM MT: "a way to ask the knights laid box", for a mark's `edges`, which are "never over
   * the rider", game-plan/ENEMIES-lords.md l.31): of the tick's picture, and of the picture before a cut
   * apart, as the bodies' boxes are kept. A store of his own and no row of the bodies': his item's id is 0,
   * which an enemy may carry too. `riderLaid`: of the one being laid. `riderLaying`: whether the item being
   * laid is the knight's own (kinds.ts, isKnight: not the ring of his safety), so that its pictures are noted.
   */
  private readonly riderWorld = new LaidBoxes();
  private readonly riderGhost = new LaidBoxes();
  private riderLaid = this.riderWorld;
  private riderLaying = false;
  // Each seated outline repeats the same local mesh at translated positions.
  // Keep just the last full rider chart within this layer's draw.
  private seatMesh?: { bend: PictureBend; texture: Texture; sx: number; sy: number; rot: number;
    ax: number | undefined; ay: number | undefined; chart: RecoilChart; box: ReturnType<typeof recoilBounds> } | undefined;
  /**
   * The boxes a mark's edges are left out of (src/contracts/world.ts, WorldSink.coverBox; the lead's ruling of
   * Dec 7, 2026, 3:12 AM MT, row (a): "both lines left out of the box of EVERY body laid in the picture and of
   * every health mark, so over a foe stands only what addendum 029 ruled"): one row for each item of the kind
   * `enemy` or `health` that laid a picture, in the order laid, of the tick's picture and of the picture
   * before a cut apart, as the bodies' boxes are kept. A store of its own beside `laid`: that one is asked by
   * a body's id and holds no health mark, this one is walked by its rows; a body's picture is noted in both
   * (four compares a picture). `coverLaying`: whether the item being laid is of the two kinds.
   * PICK (the ruling names no kept box; the contract's sentence marks it as mine): this picture's box alone,
   * of a mark's maker too; the grown box of a maker stays `laidBox`. To undo: answer `grown.of` for a row
   * whose body is a maker.
   */
  private readonly coverWorld = new LaidBoxes();
  private readonly coverGhost = new LaidBoxes();
  private cover = this.coverWorld;
  private coverLaying = false;
  private coverId = 0;
  /**
   * What the standing solids laid at full strength (stood-cut.ts; the lead's ruling of Dec 5, 2026, 7:43 AM
   * MT: "no line where a raised solid stands"): of the tick's picture, and of the picture before a cut apart,
   * as the bodies' boxes are kept. `stood`: of the one being laid. `solidLaying`: whether the item being
   * laid is such a solid, so that its pictures and its shapes are noted.
   */
  private readonly stoodWorld = new StoodPictures();
  private readonly stoodGhost = new StoodPictures();
  private stood = this.stoodWorld;
  private solidLaying = false;
  /**
   * The cut's switch of this view: whether a mark's line is laid less what the standing solids laid
   * (stood-cut.ts). ON, as ruled; for a dev page's still with and without the cut, and the cure's undo (rule
   * 13: this one word). The game sets it nowhere.
   */
  lineCut = true;
  /**
   * Whether that cut takes a standing solid's picture strip by strip where its frame says its tops
   * (FrameStand.top; stood-cut.ts, `standing`; the keeper's row O1620), and not by its whole box. ON; for a
   * dev page's still with and without, and the cure's undo (this one word). The game sets it nowhere.
   */
  lineTops = true;
  private readonly sink: { add: PictureSink['add']; wash: NonNullable<PictureSink['wash']>; picture: PictureSink['picture']; shapeOf: NonNullable<PictureSink['shapeOf']>; part: NonNullable<PictureSink['part']>; pointL: number; pixelL: number; widthPx: number; heightPx: number; capRow?: CapRowName; now: number; sinceEnd?: number; numbersPt?: { big: number; plain: number }; quality?: string; blood?: boolean; brightnessPct?: number; highlightAttacks?: boolean; markPalette?: string; flashing?: string; inMark: (x: number, y: number) => boolean; markOver: (x0: number, y0: number, x1: number, y1: number) => boolean; laidBox: NonNullable<PictureSink['laidBox']>; riderBox: NonNullable<PictureSink['riderBox']>; coverBox: NonNullable<PictureSink['coverBox']> } = {
    add: (shape, x, y, sx, sy, rot, colour, alpha, p0 = 0, p1 = 0) => this.part(shape, x, y, sx, sy, rot, colour, alpha, p0, p1, 0),
    wash: (shape, x, y, sx, sy, rot, colour, alpha, p0 = 0, p1 = 0) => this.part(shape, x, y, sx, sy, rot, colour, alpha, p0, p1, this.washMark()),
    // The twelfth number, `cutFoot` (cutFootOf below; src/contracts/world.ts, WorldSink.picture): a call with
    // eleven numbers is as it was.
    picture: (frame: string, x: number, y: number, sx: number, sy: number, rot: number, tint: number, alpha: number, ax?: number, ay?: number, add = false, cutFoot?: number, bend?: PictureBend) => {
      if (cutFoot !== undefined && cutFoot > 0) this.cutFootOf(frame, x, y, sx, sy, rot, tint, alpha, ax, ay, add, cutFoot, bend);
      else this.picture(frame, x, y, sx, sy, rot, tint, alpha, ax, ay, add, false, bend);
    },
    // A frame's shape in one colour, made at the draw (table.ts, PictureSink.shapeOf; flat-picture.ts).
    shapeOf: (frame, x, y, sx, sy, rot, rgb, alpha, ax, ay, add = false, bend) => this.picture(frame, x, y, sx, sy, rot, rgb, alpha, ax, ay, add, true, bend),
    // A piece of a picture that is cut at its foot (table.ts, layCut hands the picture's `cutFoot` on): of the
    // box only what lies over the cut.
    part: (frame, x, y, sx, sy, rot, tint, alpha, ax, ay, add, x0, y0, x1, y1, cutFoot, bend, flat) => {
      if (cutFoot !== undefined && cutFoot > 0) this.cutFootOf(frame, x, y, sx, sy, rot, tint, alpha, ax, ay, add, cutFoot, bend, x0, y0, x1, y1);
      else this.piece(frame, x, y, sx, sy, rot, tint, alpha, ax, ay, add, x0, y0, x1, y1, bend, flat);
    },
    // Of the list that is being laid (kit/REQUESTS.md R50; in-mark.ts).
    inMark: (x, y) => inMark(this.laying, x, y, this.shotClear),
    markOver: (x0, y0, x1, y1) => markOver(this.marksLaying(), x0, y0, x1, y1, this.markOutset),
    // Of the pictures laid so far in the picture that is being laid (kit/REQUESTS.md R123; laid-box.ts).
    laidBox: (id) => this.boxOf(id),
    // Of the knight's own pictures laid so far in the picture that is being laid (WorldSink.riderBox).
    riderBox: () => this.riderLaid.of(RIDER_ROW),
    // Of the pictures laid so far for each body and each health mark of the picture that is being laid (WorldSink.coverBox).
    coverBox: (i) => this.cover.row(i),
    pointL: 0,
    pixelL: 0,
    widthPx: 0,
    heightPx: 0,
    now: 0,
  };
  /** The wash's gate (wash.ts), one for both layers: a layer is drawn whole before the other. */
  private readonly washGate = new WashGate();
  /** What PixiJS believes it last set of the graphics card's state, to be laid again after the gate. */
  private readonly believed = new DrawState();
  /** The place in the list of the thing being laid, the thing whose wash was laid last, and the marks with a wash so far. */
  private item = -1;
  private washItem = -1;
  private marks = 0;
  /** The number of the wash being laid, and the numbers of this picture's casts (washMark). */
  private washNumber = 0;
  private readonly castMarks = new Map<NonNullable<DrawItem['cast']>, number>();
  /** True while a painter of src/world/ lays its parts: they are no stand-in and wear no flag. */
  private painting = false;
  private readonly onPainter = (on: boolean): void => { this.painting = on; };
  /**
   * The light pass (kit/REQUESTS.md R2; src/contracts/level-scene.ts, LevelLight), or null: none, and the
   * picture is laid as it is without one. The state and the share of the picture being drawn, for its
   * `begin` (null outside draw()); the view it is handed; the tint of the item being laid.
   */
  private light: LevelLight | null = null;
  private litState: State | null = null;
  private litAlpha = 0;
  private readonly lightView: LevelLightView = { x: 0, y: 0, w: 0, h: 0, pxPerL: 1, widthPx: 0, heightPx: 0, shakeL: 0 };
  private lit = WHITE;
  /** True in the view `light`: a part is laid in the light's tint alone, and not in its own colour times it. */
  private litFlat = false;
  /** The sink of an item the light reaches: the picture's own, each part's colour taken through the item's tint. Made at the first such item. */
  private litSinkMade: LevelView['sink'] | null = null;
  /** The light a weapon adds to the item being laid, 0xRRGGBB (LevelLight.more); 0: none. */
  private litMore = 0;
  /**
   * The added laying of a picture is no second picture of its item: while it is laid, no box of a body, of a
   * cover or of the knight and no standing solid's stretch is noted twice. The words that were on, as bits.
   */
  private hush(): number {
    const held = (this.bodyLaying ? 1 : 0) | (this.riderLaying ? 2 : 0) | (this.coverLaying ? 4 : 0) | (this.solidLaying ? 8 : 0);
    this.bodyLaying = false;
    this.riderLaying = false;
    this.coverLaying = false;
    this.solidLaying = false;
    return held;
  }
  private unhush(held: number): void {
    this.bodyLaying = (held & 1) !== 0;
    this.riderLaying = (held & 2) !== 0;
    this.coverLaying = (held & 4) !== 0;
    this.solidLaying = (held & 8) !== 0;
  }
  private litSink(): LevelView['sink'] {
    if (this.litSinkMade) return this.litSinkMade;
    const s = this.sink;
    // In the view `light` a part is laid in the tint and the added light together (kinds.ts, litPlus).
    const of = (colour: number): number => (this.litFlat ? litPlus(this.lit, this.litMore) : litColour(colour, this.lit));
    // THE LIGHT A WEAPON ADDS (src/contracts/level-scene.ts, LevelLight.more): a picture is laid once more
    // right over itself, added, in its own colour times the answer, at its own strength. PICK (the light's
    // owner's words were "lays that item's parts once more, right over the item and under the next"): each
    // picture right over ITSELF and not the whole item again, since laid after the whole item the hidden
    // share of an under picture (the horse under the knight) would light the picture that covers it. To
    // undo: lay the item a second time through a sink that adds. A picture that is itself laid added (a
    // glow) is not laid again, nor is a flat shape (`add`, `wash`: a stand-in's, or a painter's coded
    // shadow), which has no added blend; not in the view `light`, whose parts are flat shapes.
    const again = (add: boolean | undefined): boolean => this.litMore !== 0 && add !== true && !this.litFlat;
    // The picture's measures and its moment are read through to the picture's own sink, as it holds them now.
    const sink = Object.create(s) as LevelView['sink'];
    sink.add = (shape, x, y, sx, sy, rot, colour, alpha, p0, p1) => s.add(shape, x, y, sx, sy, rot, of(colour), alpha, p0, p1);
    sink.wash = (shape, x, y, sx, sy, rot, colour, alpha, p0, p1) => s.wash(shape, x, y, sx, sy, rot, of(colour), alpha, p0, p1);
    sink.picture = (frame, x, y, sx, sy, rot, tint, alpha, ax, ay, add, cutFoot, bend) => {
      s.picture(frame, x, y, sx, sy, rot, of(tint), alpha, ax, ay, add, cutFoot, bend);
      if (!again(add)) return;
      const held = this.hush();
      s.picture(frame, x, y, sx, sy, rot, litColour(tint, this.litMore), alpha, ax, ay, true, cutFoot, bend);
      this.unhush(held);
    };
    sink.shapeOf = (frame, x, y, sx, sy, rot, rgb, alpha, ax, ay, add, bend) => {
      s.shapeOf(frame, x, y, sx, sy, rot, of(rgb), alpha, ax, ay, add, bend);
      if (!again(add)) return;
      const held = this.hush();
      s.shapeOf(frame, x, y, sx, sy, rot, litColour(rgb, this.litMore), alpha, ax, ay, true, bend);
      this.unhush(held);
    };
    sink.part = (frame, x, y, sx, sy, rot, tint, alpha, ax, ay, add, x0, y0, x1, y1, cutFoot, bend, flat) => {
      s.part(frame, x, y, sx, sy, rot, of(tint), alpha, ax, ay, add, x0, y0, x1, y1, cutFoot, bend, flat);
      if (!again(add)) return;
      const held = this.hush();
      s.part(frame, x, y, sx, sy, rot, litColour(tint, this.litMore), alpha, ax, ay, true, x0, y0, x1, y1, cutFoot, bend, flat);
      this.unhush(held);
    };
    this.litSinkMade = sink;
    return sink;
  }

  /**
   * NO WAIT INSIDE A RIDE (R134, the lead's order of Dec 5, 2026, 12:51 AM MT: "that program is made before
   * the ride's first step (at the land's load: your choice of one flat picture drawn off the screen or the
   * program made outright)"; its mail of 12:59 AM MT: the warm-up draws "one flat picture through the SAME
   * path the game's sink uses (same program, same blend, same batch kind as shapeOf lays)").
   * THE FAULT (MEASURED by the third helper on the built page of main f66c178e): the card makes the batch
   * program of a shape in one colour (flat-picture.ts) when a batcher first draws by it, which was the first
   * flat picture of a ride, a hit's flash: one picture of the ride stood 617 to 717 ms for it.
   * THE WAY, of the two the order names: ONE FLAT PICTURE DRAWN OFF THE SCREEN. It is a picture of the
   * scene's own kind with the word (FlatPicture, flat), drawn by the scene's own pipe into the batch the
   * field's pictures lie in, as `shapeOf` lays one (laid over, whole strength), of the engine's own one
   * white pixel (no texture of the scene's), a pixel clear of the canvas's first corner: on no pixel of it.
   * It stands in every picture of the scene, so the batcher draws by the program with the word from the
   * scene's first picture on: the land's first picture, which the app draws with no step and waits for
   * (src/app/game.ts, loop; src/app/frame-clock.ts, onePicture), so the program is made before the ride's
   * clock begins; and the pictures laid again after a lost drawing context are drawn by it at once, too.
   * It is no part of the field: it is the scene's own child after the field and the picture before a cut,
   * before the frame, and in no list of the model.
   */
  private readonly warm = new FlatPicture(Texture.WHITE);
  /**
   * THE SAME for the program of the engine's AlphaFilter, the cap of the ground looks of the PICTURE BEFORE A
   * CUT alone since ground-cap.ts (groundOf, `cap`; the tick's own picture is drawn into the scene's own
   * texture and shown by a picture of the batch, with no filter and no program of its own), which the
   * card made at the first ground look of a ride (MEASURED on the built page of cc2187bb, the upright phone,
   * the stored ride la1-1-all-seed-0: at step 699; dev/programs.mjs). One pixel of the engine's own white
   * under a filter of the cap's class and the cap's own settings at strength none: the filter is run, by the
   * cap's program, and what it lays is nothing (a filter whose picture lies outside the canvas is not run
   * at all, so this one lies on the canvas's first pixel and changes it by nothing). It stands in the
   * pictures drawn before a ride's first step alone (reset shows it, tick hides it): a filter is a pass of
   * its own in every picture it stands in, so it is not left standing as the flat picture is.
   * AFTER A LOST DRAWING CONTEXT (row O1452; it was "NOT CURED" here: the cap's program was made again at
   * the next ground look of a picture before a cut, inside the ride): the card forgets the program with its
   * context, and the engine tells the scene's pipe of every context made or made again (flat-picture.ts,
   * contextsTold). Where the count grew since the last picture laid, the pixel is shown again, until the
   * next step. The game holds its steps after a lost context until a press (src/app/game.ts, loop), so the
   * pictures it draws meanwhile make the program before the ride goes on; a drive that is not told and
   * steps on (the driven drive) has it made in the one picture of its next step.
   */
  private readonly warmCap = new Container();
  /**
   * THE SAME for what a ride's first mark asks of the card (row O2716; the lead's sc174 of Dec 10, 2026,
   * 9:50 AM MT). MEASURED on the built page of 9d46a69b, the software card, the wide window, the stored ride
   * la1-1-all-seed-0: the picture of step 5770 stood 559.9 ms among neighbours of 330 to 390, and 376.6 ms
   * where one picture of step 5775 had been drawn on the page before the ride was loaded anew (the cap's
   * texture was made anew in it all the same). First said to the card in that picture: the dim's bit written
   * and read (dim.ts), the wash's gate (wash.ts), a texture of the cap with its stencil (ground-cap.ts), the
   * blend that adds, the ramp of the shape `fade`.
   * THE WAY: a layer of the scene's own kind, laid by the view's own hands (dimTurn, part, sprite, groundOf,
   * the cap's aim), so the words said to the card are the ones a picture says: the bit written under a part,
   * a run laid twice (a shape, the ramp, a flat picture, a picture that adds), the gate turned for a first
   * mark, a second and shut, and the same in a layer of ground looks drawn into a cap's own texture. Every
   * part lies clear of the canvas's first corner, as the flat picture does (warm): on no pixel of it, at
   * whole strength (a box of strength none is not drawn at all: the engine runs no turn in it; MEASURED so,
   * 526.2 ms). The cap's texture stands on the pixel of the cap (warmCap; a cap's texture stands only on
   * the canvas, ground-cap.ts, aim): no part of the layer lies on it, so its picture lays an empty texture.
   * The bit and the count are cleared by the layer's own last turns.
   * WITH IT the scene's turns leave the card's front face alone (layBelieved): the layer is drawn with one
   * face, and a ride's draws must be drawn with the same. MEASURED, five runs each, the picture of step 5770
   * over the middle one of its 18 neighbours: neither 208.8 to 246.1 ms; this layer alone 121.8 to 233.9
   * (six runs, its parts on the canvas in a faint box); the face alone 115.2 to 195.2; both 9.1 to 54.0.
   * Shown with the pixel of the cap, in the pictures before a ride's
   * first step and after a lost drawing context, and laid once each time it is shown.
   * PICK (hand-made rows of the model's list would have to follow model.ts and every painter by hand): no
   * row is laid; the view's own hands are. To undo: STENCIL_WARM false.
   */
  private readonly warmth = makeLayer();
  private readonly warmGround = new GroundCap();
  /** The count of contexts the pipe was told of when the last picture was laid (contextsTold). */
  private contextsSeen = contextsTold();
  /** The one texture the ground looks of the tick's own picture are drawn into, and its three nodes (ground-cap.ts). */
  private readonly groundCap = new GroundCap();
  /** The second texture, of the Censer's smoke outside a mark (SMOKE_LAYER). */
  private readonly smokeCap = new GroundCap(SMOKE_TURN, SMOKE_SHOWN);

  constructor() {
    this.root.addChild(this.world.box);
    this.root.addChild(this.ghost.box);
    this.ghost.box.visible = false;
    this.warm.label = WARM_PICTURE;
    this.warm.flat = true;
    // Its last corner a pixel short of the canvas's first: the whole of it lies outside.
    this.warm.anchor.set(1, 1);
    this.warm.position.set(-WARM_CLEAR_PX, -WARM_CLEAR_PX);
    this.root.addChild(this.warm);
    this.warmCap.label = WARM_CAP;
    this.warmCap.addChild(new FlatPicture(Texture.WHITE));
    // Where no canvas can be made (a test's node with no page: the engine makes a filter's program by asking
    // a canvas of its adapter) nothing is ever drawn and there is nothing to warm: the box stands empty of
    // a filter there, as the cap of the ground looks is made at a ground look alone.
    if (canMakeACanvas()) this.warmCap.filters = [new AlphaFilter({ alpha: 0, resolution: 'inherit', antialias: 'inherit' })];
    this.root.addChild(this.warmCap);
    this.warmth.box.label = WARM_STENCIL;
    this.warmth.box.visible = false;
    this.root.addChild(this.warmth.box);
    // The frame of a diagnostic view stays the scene's last child, over all.
    this.root.addChild(this.frame);
  }

  /**
   * The canvas, in device pixels, and the device pixels of one point of the screen (absent: 1), in which the
   * floors of a mark's line and of a digit are held (game-plan/BALANCE-feel.md l.153).
   */
  /**
   * The canvas, the pixels of a point of the screen, and the two sizes of a number in the field in points of
   * the screen for this window's family: a big hit's and the others' (the lead's ruling of Dec 2, 2026,
   * 11:06 PM MT: the app knows the family and hands the scene the two sizes, read from the data). They do
   * not grow with Text size. Absent: the scene's own two ratios stand (kinds.ts, numberColours).
   */
  resize(widthPx: number, heightPx: number, pxPerPt = 1, fieldNumbersPt?: { big: number; plain: number }): void {
    if (!(widthPx > 0) || !(heightPx > 0)) throw new Error(`The scene's canvas has a size above 0, got ${widthPx} by ${heightPx}`);
    if (!(pxPerPt > 0)) throw new Error(`A point of the screen is more than 0 pixels, got ${pxPerPt}`);
    if (fieldNumbersPt && (!(fieldNumbersPt.big > 0) || !(fieldNumbersPt.plain > 0))) throw new Error(`A number in the field has a size above 0 points, got ${fieldNumbersPt.big} and ${fieldNumbersPt.plain}`);
    if (fieldNumbersPt) this.sink.numbersPt = { big: fieldNumbersPt.big, plain: fieldNumbersPt.plain };
    else delete this.sink.numbersPt;
    // A picture before a cut was laid for the old canvas: it is let go.
    if (this.ghostOf >= 0) this.dropGhost();
    // The warm layer is laid anew on the new canvas by the next picture that shows it (warmth).
    if (this.warmth.box.visible) this.dropWarm();
    this.pxPerPt = pxPerPt;
    this.width = widthPx;
    this.height = heightPx;
    // The model keeps a damage figure under the top interface by the same window (model.ts, setScreen; O893).
    this.model.setScreen(widthPx / pxPerPt, heightPx / pxPerPt, fieldNumbersPt, pxPerPt);
    this.drawFrame();
  }

  /** Reduce motion on or off: the zoom's ease to a ring and back is a cut (model.ts, setReduceMotion). */
  setReduceMotion(on: boolean): void {
    this.model.setReduceMotion(on);
  }

  /**
   * The boxes of the window a damage figure is kept under, as the app names them (model.ts, setCovered; the
   * screens' app builder's door of Dec 10, 2026, 4:50 AM MT; the mapper's row O893): in the pixels resize
   * is told, from the window's top left. Null or an empty list: none. The app's word; it stands through
   * reset(). No line of the contract names it yet: the app asks whether the scene has it.
   * `standing`: the boxes under which what stands at the edge of a walled map is drawn thin (the run's
   * clock while the HUD shows it; the mapper's row O2577), in the same pixels; null or left out: none.
   */
  setCovered(figures: readonly WindowBox[] | null, standing: readonly WindowBox[] | null = null): void {
    this.model.setCovered(figures, standing);
  }

  /**
   * The player's Guide arrows, on or off (model.ts, setGuideArrows): off, the scene lists no gold cue of an
   * elite going off or coming on. On until it is called.
   */
  setGuideArrows(on: boolean): void {
    this.model.setGuideArrows(on);
  }

  /**
   * The player's Screen shake, as the setting writes it (model.ts, setScreenShake;
   * game-plan/GAME-PLAN-settings.md l.35); null takes it back to the setting's start. Handed by the one who
   * shows the scene, as Reduce motion is. Not in the contract of the scene yet (asked of the contract's builder).
   */
  setScreenShake(pct: number | null): void {
    this.model.setScreenShake(pct);
  }

  /**
   * The player's Health bar under mount, as the setting writes it (model.ts, setMountHealthBar;
   * game-plan/GAME-PLAN-settings.md l.32); null takes it back to the setting's start. Handed by the one who
   * shows the scene, as the Damage numbers are. Not in the contract of the scene yet (asked of the contract's builder).
   */
  setMountHealthBar(on: boolean | null): void {
    this.model.setMountHealthBar(on);
  }

  /** Whether the field shows the health bar under the mount (setMountHealthBar). */
  fieldMountHealthBar(): boolean {
    return this.model.mountHealthBar();
  }

  /** The shake of the last picture: its most move in L, and what it moved and rolled the picture by. */
  shake(): { x: number; y: number; roll: number; amplitudeL: number } {
    return { ...this.model.shake };
  }

  /** One point of the screen in L at the last picture (0 before the first). */
  pointL(): number {
    return this.sink.pointL;
  }

  /** One device pixel in L at the last picture (0 before the first). */
  pixelL(): number {
    return this.sink.pixelL;
  }

  /** The two sizes of a number in the field as the app handed them, in points of the screen; null where it handed none. */
  fieldNumbersPt(): { big: number; plain: number } | null {
    return this.sink.numbersPt ? { ...this.sink.numbersPt } : null;
  }

  /**
   * The word of the player's graphics quality (the setting `graphics_quality`), for the painters of src/world/
   * (`sink.quality`); null takes it back. The scene has no way to read the option itself: the one who shows
   * the scene hands it, as with Reduce motion. Not in the contract of the scene yet (asked of the lead).
   */
  setQuality(word: string | null): void {
    if (word === null) delete this.sink.quality;
    else this.sink.quality = word;
    this.light?.setWords?.({ quality: word });
  }

  /**
   * The player's `blood_effects` (true: on) and `vfx_brightness_pct` (in hundredths, as the setting is
   * written), for the painters of src/world/ (`sink.blood`, `sink.brightnessPct`); null takes one back. Handed
   * by the one who shows the scene, as the quality's word is. Not in the contract of the scene yet.
   */
  setBlood(on: boolean | null): void {
    if (on === null) delete this.sink.blood;
    else this.sink.blood = on;
  }

  setBrightness(pct: number | null): void {
    if (pct === null) delete this.sink.brightnessPct;
    else if (!(pct >= 0)) throw new Error(`The brightness of the effects is 0 or more hundredths, got ${pct}`);
    else this.sink.brightnessPct = pct;
    this.light?.setWords?.({ brightnessPct: pct });
  }

  /**
   * The player's `highlight_enemy_attacks` (true: on) and the word of his `danger_mark_palette`, for the
   * painters of the danger marks (`sink.highlightAttacks`, `sink.markPalette`; kit/REQUESTS.md R30); null
   * takes one back. Handed by the one who shows the scene, as the blood and the brightness are: the
   * contract's two members (src/contracts/level-scene.ts, setHighlightAttacks and setMarkPalette; the lead's
   * ruling of Dec 7, 2026, 12:28 AM MT). Both are the player's words and stand through reset().
   */
  setHighlightAttacks(on: boolean | null): void {
    if (on === null) delete this.sink.highlightAttacks;
    else this.sink.highlightAttacks = on;
  }

  setMarkPalette(word: string | null): void {
    if (word === null) delete this.sink.markPalette;
    else if (word === '') throw new Error('The palette of the danger marks is a word of the setting danger_mark_palette, got an empty one');
    else this.sink.markPalette = word;
  }

  /**
   * The word of the player's `flashing` (src/contracts/level-scene.ts, setFlashing): for the painters
   * (`sink.flashing`; kit/REQUESTS.md, the marks' painter's row of update 17) and for the list (model.ts,
   * setFlashing: which body carries a flash, and the knight's capped pulse); null takes it back. Handed by
   * the one who shows the scene, as the palette is. A word that is none of the setting's three throws.
   */
  setFlashing(word: string | null): void {
    this.model.setFlashing(word);
    if (word === null) delete this.sink.flashing;
    else this.sink.flashing = word;
    this.light?.setWords?.({ flashing: word });
  }

  /**
   * The word of the player's Damage numbers (model.ts, setDamageNumbers; game-plan/GAME-PLAN-settings.md
   * l.38): which hits get a number; null takes it back to the setting's start. A word that is none of the
   * setting's three throws. Handed by the one who shows the scene, as the flashing is.
   */
  setDamageNumbers(word: string | null): void {
    this.model.setDamageNumbers(word);
  }

  /**
   * The steps of the app's loop since the step that ended the run, as the app counts them (the lead's order
   * of Dec 6, 2026, 7:39 AM MT; agreed with the apps builder at 7:41 AM MT): 0 on the picture of the ending
   * step itself, one more at each call of its loop that took no step of the rules, counting on under Defeat
   * and Victory; null where it is not told (while a run lives, no run, a state handed in already ended).
   * WHY: the app takes no step of the rules after the end (src/app/core.ts), so on the page the gate does
   * not count on and a `sinceEnd` read from it never passed one tick: the knight's fall held its first
   * picture through the death moment and under Defeat. Where a count is told, `sinceEnd` is that count with
   * the loop's share (draw); where none is, the gate's as before (a ride the rules step past its end: the
   * tools, a replay). Nothing of the state is read or written by it. A count under zero or not finite throws.
   */
  setSinceEnd(steps: number | null): void {
    if (steps !== null && !(steps >= 0 && Number.isFinite(steps))) throw new Error(`setSinceEnd: the steps since the end are a number of zero or more, or null; got ${steps}.`);
    this.toldSinceEnd = steps;
    // The model's marks age by the same count after the end (model.ts, stoodFor): a body's flash, a spark, a number.
    this.model.setSinceEnd(steps);
  }

  /**
   * A screen of the app's own that halts the field stands (true) or stands no more (false): the
   * lost-controller prompt over live play, which the state carries no word of (the lead's order of Dec 8,
   * 2026, 10:09 AM MT, row O1734's sixth screen). The app tells it at the step the prompt opens and at the
   * step it closes; the field's own numbers are gone at the call and none is listed while it stands, as
   * under a screen of the rules (model.ts, setFieldHalted and numbersCut). Nothing of the state is read or
   * written by it; the same word told again changes nothing; it stands through reset().
   */
  setFieldHalted(on: boolean): void {
    this.model.setFieldHalted(on);
  }

  /** Whether a screen of the app's own that halts the field is told to stand (setFieldHalted): for a test of the app's that opens its prompt and reads it on the field. */
  fieldHalted(): boolean {
    return this.model.fieldHalted();
  }

  /** The word of the Damage numbers in force (setDamageNumbers; the setting's start where none was handed): for a test that sets it in Settings and reads it on the field. */
  fieldDamageNumbers(): string {
    return this.model.damageNumbers();
  }

  tick(state: State, events: readonly SimEvent[]): void {
    // A pick can start the first peal immediately. Use the hand's reading
    // time for the base picture, then keep the evolution ready for Collect.
    const hand = state.run.overlay;
    if (state.build.weapons.some(w => w.item === 'frost_horn')) {
      this.outfit.warmItem('frost_horn');
      this.outfit.warmItem('evolved_horn_of_the_long_winter');
    } else if (hand?.kind === 'hand' && hand.cards.some(c => c.item === 'frost_horn')) {
      this.outfit.warmItem('frost_horn');
    }
    if (state.build.weapons.some(w => w.item === 'thunder_bell')) {
      this.outfit.warmItem('thunder_bell');
      this.outfit.warmItem('evolved_doom_bell');
    } else if (hand?.kind === 'hand' && hand.cards.some(c => c.item === 'thunder_bell')) {
      this.outfit.warmItem('thunder_bell');
    }
    if (state.build.weapons.some(w => w.item === 'iron_bulwark')) {
      this.outfit.warmItem('iron_bulwark');
      this.outfit.warmItem('evolved_aegis_of_the_last_keep');
    } else if (hand?.kind === 'hand' && hand.cards.some(c => c.item === 'iron_bulwark')) {
      this.outfit.warmItem('iron_bulwark');
    }
    // A ride's first step is taken: the cap's program was made by the pictures before it (warmCap).
    this.warmCap.visible = false;
    if (state.boss) this.titanContact = drumContact(state.boss);
    this.model.tick(state, events);
  }

  /** The signals for the sound since the last taking (prop-sounds.ts; src/contracts/level-scene.ts, takeSignals). */
  takeSignals(): PropSignal[] {
    return this.model.takeSignals();
  }

  /**
   * The line's switch of this view (kinds.ts, MARK_LINE_LISTED, by which it starts; model.ts,
   * SceneModel.markLine): whether a danger mark is listed a second time as its pale line (R123; addendum 029,
   * rule 9). For a test and a dev page's measure with and without the line; the game sets it nowhere.
   */
  get markLine(): boolean {
    return this.model.markLine;
  }
  set markLine(on: boolean) {
    this.model.markLine = on;
  }

  /**
   * The switch of the edges over the weapons' shapes of this view (kinds.ts, MARK_EDGES_LISTED, by which it
   * starts; model.ts, SceneModel.markEdges): whether every danger mark that hurts is listed once more, after
   * the last weapon's shape, as its two edge lines. For a test and a dev page's measure with and without the
   * edges; the game sets it nowhere.
   */
  get markEdges(): boolean {
    return this.model.markEdges;
  }
  set markEdges(on: boolean) {
    this.model.markEdges = on;
  }

  /**
   * Whether a mark's line is cut at a map's walls in this view (model.ts, SceneModel.lineWallCut, which starts
   * on): for a test and a dev page's measure with and without the cut; the game sets it nowhere.
   */
  get lineWallCut(): boolean {
    return this.model.lineWallCut;
  }
  set lineWallCut(on: boolean) {
    this.model.lineWallCut = on;
  }

  /**
   * The share of a body's picture that may show beside a standing solid and the body still counts as hidden
   * (model.ts, SceneModel.bodySliverShare; give-way.ts, BODY_SLIVER_SHARE; row O1264): for a dev page's
   * sheet of two or three shares; the game sets it nowhere.
   */
  get bodySliverShare(): number {
    return this.model.bodySliverShare;
  }
  set bodySliverShare(share: number) {
    this.model.bodySliverShare = share;
  }

  /**
   * The box on the ground, in L, about every picture the last draw() laid for the body with the id `id` (the
   * id of its item of the kind enemy, a body's own id of the rules), in the tick's picture; null where it
   * laid none for it (the body is gone, off the view, or a stand-in's shapes). What `sink.laidBox` answers a
   * painter at the picture's end (kit/REQUESTS.md R123; laid-box.ts), kept until the next draw(): for the
   * one who must know a body's picture as it was drawn (the lead's ruling of Dec 4, 2026, 6:56 PM MT, the
   * giant's box: "it follows the picture's own width, read from the view's laidBox of R123"). The box is the
   * view's own, written again at the next asking: read it, do not keep it.
   */
  laidBox(id: number): LaidBox | null {
    return this.laidWorld.of(id);
  }

  /**
   * The box on the ground, in L, about every picture the last draw() laid for the knight's own item, or null
   * where it laid none for him (a stand-in's shapes, or he was not drawn). What `sink.riderBox` answers a
   * painter at the picture's end (src/contracts/world.ts, WorldSink.riderBox), kept until the next draw():
   * for the one who must know of a still where a mark's edges were left out (the marks' painter's ask of Dec
   * 6, 2026, 11:54 PM MT). The box is the view's own, written again at the next asking: read it, do not keep it.
   */
  riderBox(): LaidBox | null {
    return this.riderWorld.of(RIDER_ROW);
  }

  /**
   * The box on the ground, in L, about the pictures the last draw() laid for ONE item of the kind `enemy` or
   * `health`, the `i`-th of them counted from 0 in the order laid, in the tick's picture; null where `i` is
   * no place of one (past the last, under 0, no whole number). What `sink.coverBox` answers a painter at the
   * picture's end (src/contracts/world.ts, WorldSink.coverBox), kept until the next draw(): for the one who
   * must know of a still where a mark's edges were left out. The box is the view's own, written again at the
   * next asking: read it, do not keep it.
   */
  coverBox(i: number): LaidBox | null {
    return this.coverWorld.row(i);
  }

  /**
   * What `sink.laidBox` answers a painter (src/contracts/world.ts, WorldSink.laidBox): the box about every
   * picture laid so far in this picture for the body; and for the MAKER of a mark that stands in this picture,
   * once it has laid in it, the box about every picture laid for it since its mark first stood, at the body's
   * place of this picture (laid-box.ts, GrownBoxes; the lead's ruling of Dec 4, 2026, 11:03 PM MT, point 1).
   * A maker that has laid nothing in this picture has null, as every body has.
   * PICK (the ruling names `laidBox` of the mark's painter; the view's own door above is read for a body's
   * picture "as it was drawn", the lead's ruling of 6:56 PM MT on the giant's box): the view's own door keeps
   * the box of the last picture alone, of a maker too. To undo: answer `this.grown.of(id)` first there as here.
   */
  private boxOf(id: number): LaidBox | null {
    if (this.laid !== this.laidWorld) return this.laid.of(id);
    return this.grown.of(id) ?? this.laid.of(id);
  }

  /**
   * The ids of the elites whose coming cue the pictures of the last tick() list (model.ts, cuedBodies): the
   * app lays no edge marker of its own on a body named here (the manager's BUILD-37, point 3).
   */
  cuedBodies(): readonly number[] {
    return this.model.cuedBodies();
  }

  /**
   * The danger marks whose marker shows on the step of the last tick() (kit/addenda/041; model.ts,
   * hiddenDangers; hidden-mark.ts): for the interface, which lays the marker at the HUD-safe edge. The list
   * and its entries are the scene's own and are used again by its next tick: copy what you keep.
   */
  hiddenDangers(): readonly HiddenDanger[] {
    return this.model.hiddenDangers();
  }

  /**
   * The small health bars of the living bodies the last picture listed (model.ts, listedBars): the body's
   * id, the bar's middle and the body's radius, in L. For the app, whose edge marker gives way to its own
   * body's bar (the keeper's row O1829). The scene's own, used again by its next picture: copy what you keep.
   */
  listedBars(): readonly ListedBar[] {
    return this.model.listedBars();
  }

  /**
   * The camera of the last picture, its middle and its size in L, or null before a first picture and after
   * reset() (model.ts, pictureCamera). A place on the ground stands in the window at the window's middle
   * plus its distance from the camera's middle times the larger of width / w and height / h (lay), moved and
   * rolled by `shake()` about the picture's middle where a shake runs.
   */
  pictureCamera(): Readonly<Camera> | null {
    return this.model.pictureCamera();
  }

  /** Where the interface is drawn over the window, in shares of it, or null (model.ts, setDrawnOver; kit/addenda/041, rule 3). */
  setDrawnOver(rects: readonly GroundRect[] | null): void {
    this.model.setDrawnOver(rects);
  }

  /**
   * Whether the scene still holds a picture of a body of this look and form (model.ts, held; the lead's
   * ruling of Dec 5, 2026, 2:53 PM MT): for the one who lets a fight's sheets go, asked after tick() and
   * before draw() of that tick. The picture before a cut (the ghost of fade) is the model's to say as well:
   * it stands for the ticks of the model's cutFade and is dropped by the first draw() after them, before
   * anything is rendered.
   */
  held(look: string, form: string): boolean {
    return this.model.held(look, form);
  }

  draw(state: State, alpha: number, outfit?: Readonly<Record<string, string>>): void {
    this.outfit.wear(outfit, state.meta.start.loadout.starter);
    if (this.width === 0) throw new Error('The scene was asked for a picture before resize() gave it the canvas');
    // A context made again since the last picture: the cap's program is gone with the old one (warmCap).
    const contexts = contextsTold();
    if (contexts !== this.contextsSeen) {
      this.contextsSeen = contexts;
      this.warmCap.visible = true;
    }
    // The shapes made for their numbers are let go only while no picture before a cut holds them, and only
    // the ones the last picture did not ask for.
    if (this.dynamic.size > DYNAMIC_SHAPES_KEPT && this.ghostOf < 0) this.dropUnaskedShapes();
    // The stencil's states: laid when the pixel of the cap is shown, let go when it is hidden (warmth).
    if (STENCIL_WARM && this.warmCap.visible !== this.warmth.box.visible) {
      if (this.warmCap.visible) this.layWarm();
      else this.dropWarm();
    }
    this.asked.clear();
    // The moment of this picture for a painter: the tick and the share between two ticks, and no clock.
    // A world that stands is drawn at the end of its last tick, `now` with its bodies (model.ts, shareOf; the
    // lead's ruling of Dec 4, 2026, 12:44 AM MT).
    // PICK (the ruling names the bodies' places and not the painters' moment): `now` stands with them, so a
    // painter's own motion read from `now` does not tremble with the loop's share either. To undo: `alpha`.
    this.sink.now = state.clock.tick + shareOf(state, alpha);
    // After the run's end the world stands, and `now` with it; the gate counts on (kit/REQUESTS.md R79; the
    // lead's ruling of Dec 3, 2026, 12:58 PM MT: "sink.now stands with the world; the fall is timed apart by
    // ONE new optional field on the sink, sinceEnd ... the gate's ticks since the run's end, absent while
    // the run lives"). The end's own gate tick is the rules': the checkpoint `end` of the state's log
    // (src/sim/field/index.ts, endRun), so a state this view never saw a tick of says the same.
    // PICK (the ruling counts in the gate's ticks and names no share between two): the loop's share between
    // two steps is added, so a fall moves at every picture (the gate's ticks run while the world stands, so
    // this share is the frame's own and not the standing one). To undo: `+ alpha` here.
    // PICK (a state made by hand may hold an end and no checkpoint of it): counted then from the gate's
    // tick at which this view first drew that end. To undo: the three lines of `endGate`.
    if (state.run.end === null) {
      this.endGate = -1;
      delete this.sink.sinceEnd;
    } else {
      const at = endGateTick(state);
      if (at === undefined && this.endGate < 0) this.endGate = state.run.gateTick;
      // The app's own count where it tells one (setSinceEnd: on the page the rules take no step after the
      // end and the gate stands); else the gate's.
      this.sink.sinceEnd = (this.toldSinceEnd ?? state.run.gateTick - (at ?? this.endGate)) + alpha;
    }
    // The run's cap row (kit/REQUESTS.md R77).
    // PICK (R77 names "the word of src/core/window.ts"; the scene is handed no window, only its size in
    // pixels): the rules' own word of it, the row the window rule chose at the run's start and kept to
    // its end (src/sim/contract/types.ts, CapRow), the same three words. To undo: a word handed by the app.
    this.sink.capRow = state.meta.capRow.name;
    // The light of this picture is begun as each of its lists is laid (lay), from this state and share.
    this.litState = state;
    this.litAlpha = alpha;
    this.fade(state, alpha);
    const list = this.model.list(state, alpha);
    this.lay(this.world, list);
    this.litState = null;
    // What ownMarks answers from: this picture's list, who laid its marks, and the container as it was set.
    const box = this.world.box;
    this.own.picture(state, list, box.scale.x, box.pivot.x, box.pivot.y, box.rotation, box.position.x, box.position.y);
  }

  /**
   * Reduce motion's cross-fade (model.ts, cutFade): while it runs, the picture before the cut lies over the
   * picture of the tick as one texture, and fades. It is laid once, at the first picture after the cut, from
   * the state and the model's memory alone (model.ts, list, `beforeCut`), and from no picture drawn before.
   * One texture, so that it fades as a whole picture and its parts do not show through each other. PICK
   * (game-plan/GAME-PLAN-settings.md l.101 names the cross-fade and not how the picture before is kept): it
   * is one texture no larger than the canvas's longer side, dropped at the fade's end, on resize() and on
   * reset().
   */
  private fade(state: State, alpha: number): void {
    const left = this.model.cutFade(state, alpha);
    const box = this.ghost.box;
    if (left <= 0) {
      if (this.ghostOf >= 0) this.dropGhost();
      return;
    }
    const cut = this.model.cutTick;
    if (this.ghostOf !== cut) {
      if (this.ghostOf >= 0) this.dropGhost();
      const k = this.lay(this.ghost, this.model.list(state, alpha, true));
      // The texture is no larger than the canvas's longer side: parts that reach past the picture's edge make it softer, not larger.
      const bounds = box.getLocalBounds();
      const longest = Math.max(bounds.width, bounds.height);
      box.cacheAsTexture({ resolution: longest > 0 ? Math.min(k, Math.max(this.width, this.height) / longest) : k, antialias: true });
      box.visible = true;
      this.ghostOf = cut;
    }
    box.alpha = left;
  }

  /** How much of the picture before a cut the last picture still showed, from 1 to 0: for the dev page. */
  fadeLeft(): number {
    return this.ghostOf >= 0 ? this.ghost.box.alpha : 0;
  }

  private dropGhost(): void {
    const g = this.ghost;
    g.box.cacheAsTexture(false);
    g.box.visible = false;
    // The light's node of the picture before the cut leaves with it (LevelLight.nodeBefore).
    if (this.light && this.light.nodeBefore.parent === g.box) g.box.removeChild(this.light.nodeBefore);
    this.hide(g, 0);
    g.shown = 0;
    g.pictures = 0;
    this.ghostOf = -1;
  }

  /** Lays a list in a layer at the model's camera of that list; gives the device pixels of one L. */
  private lay(layer: Layer, list: readonly DrawItem[]): number {
    this.seatMesh = undefined;
    const cam = this.model.camera;
    const box = layer.box;
    // The logical view fills the canvas with no bar: where the two shapes differ the larger scale holds.
    const k = Math.max(this.width / cam.w, this.height / cam.h);
    box.scale.set(k);
    // One point of the screen in L at this picture: the floors of a mark's line and of a digit hold in it.
    this.sink.pointL = this.pxPerPt / k;
    // One device pixel in L: the canvas is in device pixels (src/core/renderer.ts, resolution 1).
    this.sink.pixelL = 1 / k;
    // The window's width in the same pixels (kit/REQUESTS.md R47).
    this.sink.widthPx = this.width;
    this.sink.heightPx = this.height;
    // The shake is the drawing's own (work/CAMERA.md rule 8): the picture moved and rolled about its centre.
    const shake = this.model.shake;
    if (shake.amplitudeL === 0) {
      box.pivot.set(0, 0);
      box.rotation = 0;
      box.position.set(this.width / 2 - cam.x * k, this.height / 2 - cam.y * k);
    } else {
      box.pivot.set(cam.x + shake.x, cam.y + shake.y);
      box.rotation = shake.roll;
      box.position.set(this.width / 2, this.height / 2);
    }
    this.into = layer;
    layer.used = 0;
    layer.pictures = 0;
    layer.gate = 0;
    layer.washed = false;
    layer.grounded = false;
    layer.smoked = false;
    // The light pass (R2) of the tick's own picture and of the picture before a cut: begun before the first
    // item is laid, with the view the box was just set to. No light for the warm layer, nor outside draw().
    const view = this.diagnostic;
    const light = this.litState && (layer === this.world || layer === this.ghost) ? this.light : null;
    const lightNode = light ? (layer === this.ghost ? light.nodeBefore : light.node) : null;
    if (light) {
      const v = this.lightView;
      v.x = cam.x; v.y = cam.y; v.w = cam.w; v.h = cam.h;
      v.pxPerL = k; v.widthPx = this.width; v.heightPx = this.height; v.shakeL = shake.amplitudeL;
      light.begin(this.litState!, this.litAlpha, v, layer === this.ghost);
    }
    // Whether the light's tints are asked: in the game and in the view of the light alone.
    const asks = light !== null && lightShownIn(view);
    // The views that show a share of the picture alone: what is not of the share is not laid.
    const apart = view === 'light' || view === 'marks' || view === 'edges';
    let lightPlaced = false;
    this.washItem = -1;
    this.marks = 0;
    this.washNumber = 0;
    if (this.castMarks.size > 0) this.castMarks.clear();
    this.laying = list;
    this.marksGathered = false;
    this.laid = layer === this.ghost ? this.laidGhost : this.laidWorld;
    this.laid.reset();
    this.riderLaid = layer === this.ghost ? this.riderGhost : this.riderWorld;
    this.riderLaid.reset();
    this.cover = layer === this.ghost ? this.coverGhost : this.coverWorld;
    this.cover.reset();
    this.stood = layer === this.ghost ? this.stoodGhost : this.stoodWorld;
    this.stood.reset();
    const grown = layer === this.ghost ? null : this.grown;
    if (grown) grown.begin();
    layer.dimWritten = false;
    if (layer.ground) layer.ground.dimWritten = false;
    if (layer.smoke) layer.smoke.dimWritten = false;
    dimFacts.runs = 0; dimFacts.relaid = 0; dimFacts.stencilParts = 0; dimFacts.turns = 0;
    // The dim (dim.ts; R88) is laid where the picture holds a mark or a missile at all.
    // PICK (R88 names the picture; the picture before a cut, shown for the cross-fade's `cut_fade_s` under
    // Reduce motion, is a second picture over it that goes out): the dim is laid in the tick's own picture
    // alone; in the fading one the listed looks are whole. To undo: drop the layer's check.
    // Nor in a view that shows a share of the picture alone: the marks or the listed looks are not laid there.
    const dims = inMarkDim && layer === this.world && !apart && holdsMark(list);
    this.dimMarks = list;
    // The smoke's own layer (SMOKE_LAYER) stands in the tick's own picture alone, with the cap and the dim on.
    const smokes = groundCapped && inMarkDim && layer === this.world;
    if (layer === this.world) this.drawnFloor = null;
    for (let i = 0; i < list.length; i++) {
      const it = list[i]!;
      const lightClass = LIGHT_CLASS[it.kind];
      // The light's node stands right over the ground and under all else (placeLight).
      if (lightNode && !lightPlaced && it.kind !== 'ground') {
        this.placeLight(layer, lightNode);
        lightPlaced = true;
      }
      // The views `marks`, `edges` and `light` (kit/04-LOOK.md l.211 to l.218): the danger marks' rows alone;
      // the bodies and the knight alone; what the light reaches alone.
      if (apart && (view === 'marks' ? !MARK_KINDS.includes(it.kind) : view === 'edges' ? !EDGED_KINDS.includes(it.kind) : lightClass === 'after')) continue;
      // The item's tint: asked once, at its place, by its kind. The ground is lit by the light's node over
      // it, and an item after the light is not changed by it (kit/03-METHOD.md l.152): neither is asked.
      const reached = asks && lightClass !== 'after' && it.kind !== 'ground';
      this.lit = reached ? light!.at(it.x, it.y, it.kind) : WHITE;
      // The light a weapon adds (LevelLight.more): asked right after the tint, with the same words; a
      // light with no such line adds nothing.
      this.litMore = reached && light!.more ? light!.more(it.x, it.y, it.kind) & WHITE : 0;
      this.litFlat = view === 'light';
      const sink = this.litFlat || this.lit !== WHITE || this.litMore !== 0 ? this.litSink() : this.sink;
      // A run of listed things that follow each other in one layer is laid twice, about the dim's bit.
      const ground = isGroundLook(it);
      const listed = dims && thins(it);
      // A listed smoke of the Censer has its own layer (its painter says the word); every other ground look,
      // and the smoke's stand-in, the ground looks' one.
      const where: Where = !ground ? 0 : smokes && isSmoke(it) && isListed(it) ? 2 : 1;
      if (this.run && (!listed || this.runWhere !== where)) this.endRun();
      this.item = i;
      this.bodyLaying = it.kind === 'enemy';
      this.bodyId = it.id;
      this.riderLaying = isKnight(it);
      this.coverLaying = it.kind === 'enemy' || it.kind === 'health';
      this.coverId = it.id;
      this.solidLaying = standsWhole(it);
      if (this.solidLaying) this.stood.begin();
      // A mark with a maker stands in this picture: its maker's box is kept from picture to picture (GrownBoxes).
      if (grown && it.kind === 'hazard' && it.maker !== undefined) grown.stands(it.maker);
      // The ground looks are laid in their one layer (R70), everything else in the picture's own.
      if (where === 2) this.into = this.smokeOf(layer);
      else if (where === 1) this.into = this.groundOf(layer);
      else this.into = layer;
      if (listed && !this.run) this.beginRun(layer, where);
      // A mark's line is laid less what the standing solids laid before it (stood-cut.ts).
      // In the view `light` every thing is its row's shape, in the light's tint.
      const painted = layItem(it, it.line === true && this.lineCut ? this.stood.lineSink(sink) : sink,
        this.onPainter, this.litFlat, layer === this.world ? this.litState : null);
      // The live arena is below attacks and riders. Never repeat its cues on
      // the retreating ring, the ghost layer, or the over-body edge pass.
      if (layer === this.world && !this.litFlat && this.litState) {
        if (this.riderLaying) {
          // The suspended weapon is not part of the rider's occlusion box.
          this.riderLaying = false;
          bellToll(this.litState, it, sink);
        } else if (it.kind === 'enemy' && it.look === 'enemy_la8_gold_seam_titan' && !it.line &&
            it.deadAt !== undefined && !this.litState.boss && this.titanContact?.brokeOn === 'titan') {
          paintDrumBreak(this.titanContact, asWorldSink(sink));
        } else if (it.kind === 'enemy' && it.look === 'enemy_la5_icebound_mortarman' && !it.line) {
          frostPressure(asWorldItem(it), asWorldSink(sink));
        } else if (it.kind === 'arena' && !it.line && it.form !== 'dead') {
          if (this.litState.meta.level.land === 8 && this.litState.boss?.role === 'lord') dawnSteps(it, sink);
          marshCounter(this.litState, sink);
          stepPlates(this.litState, sink);
          feedingReach(this.litState, sink);
          thornString(this.litState, sink);
          queenCounter(this.litState, sink);
          wyrmCounter(this.litState, sink);
          frostCounter(this.litState, asWorldSink(sink));
          fusedBand(this.litState, sink);
          const fight = this.litState.boss;
          if (fight) {
            const head = seraphHead(fight);
            if (head) paintSeraphHead(head, asWorldSink(sink), !paintsHeadDrop(this.model.landInHand()));
            paintDrumRelease(fight, asWorldSink(sink), this.litState);
            const drum = looseDrum(fight, this.litState);
            if (drum) paintLooseDrum(drum, asWorldSink(sink));
            paintDrumBreak(drumContact(fight), asWorldSink(sink));
          }
        } else if (it.look === 'enemy_la2_hollowmoon_owl') {
          bareWing(it, this.litState.boss, sink);
        } else if (!apart && it.kind === 'hazard' && !it.line && !it.edges) {
          venomTail(this.litState, it.id, sink);
          if (it.form === 'live' && !it.seen) marshVent(this.litState, it.id, sink);
        }
      }
      if (i === 0 && layer === this.world && it.kind === 'ground' && !painted && !this.litFlat) this.drawnFloor = it.look;
      // A maker's item has laid: its kept box grows by the pictures of this picture, about the body's place.
      if (grown && this.bodyLaying && grown.has(it.id)) {
        const box = this.laid.of(it.id);
        if (box) grown.grow(it.id, it.x, it.y, box);
      }
    }
    if (this.run) this.endRun();
    this.into = layer;
    if (lightNode && !lightPlaced) this.placeLight(layer, lightNode);
    this.lit = WHITE;
    this.litMore = 0;
    this.litFlat = false;
    this.bodyLaying = false;
    this.riderLaying = false;
    this.coverLaying = false;
    this.solidLaying = false;
    // After the last part of a layer that wrote the dim's bit, the bit is cleared.
    if (layer.ground && layer.ground.dimWritten) {
      this.into = layer.ground;
      this.dimTurn('clear');
    }
    if (layer.smoke && layer.smoke.dimWritten) {
      this.into = layer.smoke;
      this.dimTurn('clear');
    }
    this.into = layer;
    if (layer.dimWritten) this.dimTurn('clear');
    this.dimMarks = NO_ITEMS;
    if (layer === this.world) {
      this.lastList = list;
      this.drawnWidth = this.width;
      this.drawnHeight = this.height;
    }
    if (grown) grown.end();
    this.laying = NO_ITEMS;
    this.marksGathered = false;
    this.bodyLaying = false;
    this.laid = this.laidWorld;
    this.riderLaid = this.riderWorld;
    this.cover = this.coverWorld;
    // After every part of a picture that laid a wash, its count is ended.
    if (layer.tail) layer.tail.node.visible = layer.washed;
    this.hide(layer, layer.used);
    layer.shown = layer.used;
    const ground = layer.ground;
    if (ground) {
      if (!layer.grounded) ground.used = 0;
      this.hide(ground, ground.used);
      ground.shown = ground.used;
      if (!layer.grounded) ground.head!.node.visible = false;
      ground.box.visible = layer.grounded && ground.used > 0;
      // The scene's one texture: sized to the layer's rectangle on the screen and aimed where a ground look
      // stands in this picture; destroyed where none does (ground-cap.ts). Laid plainly (a dev page's
      // control), the layer is drawn into the picture's own target and no texture stands.
      // WHERE THE CAP FINDS NO RECTANGLE THE BOX IS NOT SHOWN (the keeper's row O2138; the lead's ruling of
      // Dec 8, 2026, 4:11 PM MT): the layer lays no part on a pixel of the canvas (a kept look whose painter
      // lays nothing past its end, a look off the view), so nothing of it could be seen; shown, it was drawn
      // into the picture's OWN target under no cap, and its dim turns wrote and cleared the bit the picture
      // had written for a listed look laid before it, so that every listed look after it stood whole inside
      // a danger mark. To undo: show the box whatever the cap answers.
      const own = ground.own;
      if (own) {
        if (ground.box.visible && groundCapped) {
          if (!own.aim(ground.box, layer.box, this.root, this.width, this.height, groundShownAt())) ground.box.visible = false;
        } else own.drop();
      }
    }
    // The smoke's own layer and the scene's second texture (SMOKE_LAYER): sized to the smoke's rectangle and
    // the ground looks' together, since the picture of the ground looks' texture is drawn into it, at the
    // share that leaves the others at or under their own most; destroyed where no listed smoke stands.
    const smoke = layer.smoke;
    if (smoke) {
      if (!layer.smoked) smoke.used = 0;
      this.hide(smoke, smoke.used);
      smoke.shown = smoke.used;
      smoke.box.visible = layer.smoked && smoke.used > 0;
      const own = smoke.own!;
      const under = ground!.own!;
      if (smoke.box.visible && groundCapped && own.aim(smoke.box, layer.box, this.root, this.width, this.height, smokeShownAt(), under.at)) {
        if (under.at) under.shown.alpha = groundUnderSmokeAt();
      } else {
        own.drop();
        // The smoke's box the same (row O2138, named to the lead on Dec 8, 2026, 5:27 PM MT): where its cap
        // is asked and finds no rectangle it is not shown. MY PICK, with the ground looks' line; to undo: this line.
        if (groundCapped) smoke.box.visible = false;
      }
    }
    return k;
  }

  /**
   * The light's node in a picture's box (R2; LevelLight.node): right after the last child of the place of
   * the order the list has come to, which is the ground's last part where the list begins with the ground,
   * so that it lies over the ground alone and under all that is laid after. The scene never fills it. It
   * moves among the children only when that place is another than the picture before's. The ground looks'
   * layer, where it opens at the same place, stands after it (groundOf: right before the next place's shape).
   */
  private placeLight(layer: Layer, node: Container): void {
    const box = layer.box;
    const at = layer.used;
    const last = at > 0 ? (layer.pics[at - 1] ?? layer.parts[at - 1]!) : null;
    const want = last ? box.getChildIndex(last) + 1 : 0;
    if (node.parent === box && box.children[want] === node) return;
    if (node.parent) node.parent.removeChild(node);
    box.addChildAt(node, last ? box.getChildIndex(last) + 1 : 0);
  }

  /**
   * The ground looks' layer of a picture's layer (GROUND_LAYER), opened at the first ground look of the
   * picture: it is put among the box's children at the place of the order the list has come to, right
   * before the shape of the next place, so that it lies over all that was laid before it and under all that
   * is laid after. It moves among the children only when that place is another than the picture before's.
   * A wash that stood open is closed by a turn right before the layer: the layer is no wash.
   */
  private groundOf(layer: Layer): Layer {
    let ground = layer.ground;
    if (!ground) {
      ground = makeLayer(groundAlphaMax());
      ground.box.label = GROUND_LAYER;
      // Shown at the cap's floor on a screen's channel, never at a strength a screen rounds up over it
      // (kinds.ts, groundShownAt). A part's own strength stays its share of the cap itself (`most`).
      // The tick's own picture: into the scene's one texture (ground-cap.ts), sized and aimed when the
      // picture is laid (lay's end). The picture before a cut, drawn once into its own cache: the engine's filter.
      if (layer === this.world) ground.own = this.groundCap;
      else if (layer === this.warmth) ground.own = this.warmGround;
      else ground.cap = new AlphaFilter({ alpha: groundShownAt(), resolution: 'inherit', antialias: 'inherit' });
      ground.head = this.makeTurn();
      layer.ground = ground;
    }
    if (layer.grounded) return ground;
    layer.grounded = true;
    if (ground.cap && ground.capped !== groundCapped) {
      ground.capped = groundCapped;
      ground.box.filters = groundCapped ? [ground.cap] : null;
    }
    ground.used = 0;
    ground.pictures = 0;
    const box = layer.box;
    const at = layer.used;
    let g = layer.parts[at];
    if (!g) {
      g = new Graphics(this.shapes.disc);
      g.visible = false;
      layer.parts.push(g);
      this.addPart(layer, g);
    }
    const next = layer.turns[at]?.node ?? layer.dims[at]?.node ?? g;
    const head = ground.head!;
    // In the picture's box, in this order: the head's turn, [the cap's turn that begins its texture], the
    // layer's box, [the cap's turn that ends it, the picture that shows it], the shape of the next place.
    // And where a smoke's layer was ever made (SMOKE_LAYER), about the picture that shows the ground looks'
    // texture: the smoke's first turn before it; after it the smoke's layer, its second turn and its picture.
    const own = ground.own;
    const smoke = layer.smoke;
    const over = smoke?.own;
    if (box.children[box.getChildIndex(next) - 1] !== (over ? over.shown : own ? own.shown : ground.box)) {
      if (ground.box.parent === box) {
        box.removeChild(head.node, ground.box);
        if (own) box.removeChild(own.begin, own.end, own.shown);
        if (smoke && over && smoke.box.parent === box) box.removeChild(over.begin, smoke.box, over.end, over.shown);
      }
      box.addChildAt(head.node, box.getChildIndex(next));
      if (own) box.addChildAt(own.begin, box.getChildIndex(next));
      box.addChildAt(ground.box, box.getChildIndex(next));
      if (own) {
        box.addChildAt(own.end, box.getChildIndex(next));
        if (smoke && over) box.addChildAt(over.begin, box.getChildIndex(next));
        box.addChildAt(own.shown, box.getChildIndex(next));
        if (smoke && over) {
          box.addChildAt(smoke.box, box.getChildIndex(next));
          box.addChildAt(over.end, box.getChildIndex(next));
          box.addChildAt(over.shown, box.getChildIndex(next));
        }
      }
    }
    // The gate, where it stands open, is shut right before the layer, in the picture the wash is counted
    // in; the parts laid after the layer find it shut.
    head.mark = 0;
    head.node.visible = layer.gate !== 0;
    layer.gate = 0;
    return ground;
  }

  /**
   * The smoke's own layer of the tick's own picture (SMOKE_LAYER), opened at the first listed smoke of the
   * picture. It stands with the ground looks' layer, at that layer's place of the order (groundOf, which it
   * opens where no ground look was laid before it), and is made once.
   */
  private smokeOf(layer: Layer): Layer {
    const ground = this.groundOf(layer);
    let smoke = layer.smoke;
    if (!smoke) {
      smoke = makeLayer(smokeAlphaMax());
      smoke.box.label = SMOKE_LAYER;
      smoke.own = this.smokeCap;
      layer.smoke = smoke;
      // About the picture that shows the ground looks' texture, which stands in the box since groundOf.
      const box = layer.box;
      const own = smoke.own;
      const under = ground.own!.shown;
      box.addChildAt(own.begin, box.getChildIndex(under));
      box.addChildAt(smoke.box, box.getChildIndex(under) + 1);
      box.addChildAt(own.end, box.getChildIndex(smoke.box) + 1);
      box.addChildAt(own.shown, box.getChildIndex(own.end) + 1);
    }
    if (layer.smoked) return smoke;
    layer.smoked = true;
    smoke.used = 0;
    smoke.pictures = 0;
    return smoke;
  }

  /** Hides every part of a layer from a place of the order on, up to the last one shown. */
  private hide(layer: Layer, from: number): void {
    for (let i = from; i < layer.shown; i++) {
      layer.parts[i]!.visible = false;
      const pic = layer.pics[i];
      if (pic) pic.visible = false;
      const turn = layer.turns[i];
      if (turn) turn.node.visible = false;
      const dim = layer.dims[i];
      if (dim) dim.node.visible = false;
    }
    if (from === 0 && layer.tail) layer.tail.node.visible = false;
    if (from === 0 && layer.ground) {
      this.hide(layer.ground, 0);
      layer.ground.shown = 0;
      layer.ground.pictures = 0;
      layer.ground.box.visible = false;
      layer.ground.head!.node.visible = false;
      // No ground look stands: the scene's texture of them is destroyed (ground-cap.ts).
      if (layer.ground.own) layer.ground.own.drop();
    }
    if (from === 0 && layer.smoke) {
      this.hide(layer.smoke, 0);
      layer.smoke.shown = 0;
      layer.smoke.pictures = 0;
      layer.smoke.box.visible = false;
      layer.smoke.own!.drop();
    }
  }

  /**
   * The mark of the wash being laid: all the wash parts of one thing of the list are one wash, and each
   * thing with a wash has a number of its own in the picture, from 1 (src/contracts/world.ts, `wash`).
   * THE PATCHES OF ONE CAST ARE ONE THING HERE (kinds.ts, DrawItem.cast; the marks' painter's ask of Dec 5,
   * 2026, 8:50 AM MT, on the lead's word of 5:37 AM MT): the things of a picture that carry the SAME `cast`
   * array, by identity, have ONE number, so that where two patches' washes lap the wash lies and counts
   * once (wash.ts: "the parts of one mark's wash that lie over each other ... lay and count once") and a
   * cast counts once against the cap. A thing with no cast has a number of its own, as before.
   * STATED, not cured: the gate holds a pixel back by the mark that LAST laid there, so where another
   * mark's wash is laid BETWEEN two patches of a cast in the list's order, on a pixel all three cover, the
   * cast lies twice there. The model lists the marks by the tick they go live (model.ts, the marks' order):
   * the patches of a cast that go live in one tick follow each other.
   */
  /** The parts a run may hold, each by its own way to the card: a shape, the ramp, a flat picture, a picture that adds. */
  private warmRun(): void {
    this.part('box', WARM_AT_PX, WARM_AT_PX, WARM_SIDE_PX, WARM_SIDE_PX, 0, WHITE, 1, 0, 0, 0);
    this.part('fade', WARM_AT_PX, WARM_AT_PX, WARM_SIDE_PX, WARM_SIDE_PX, 0, WHITE, 1, 0, 0, 0);
    for (const add of [false, true]) {
      for (const flat of [true, false]) {
        const pic = this.sprite(Texture.WHITE, 1, add, false);
        pic.flat = flat;
        pic.anchor.set(0.5, 0.5);
        pic.position.set(WARM_AT_PX, WARM_AT_PX);
        pic.scale.set(WARM_SIDE_PX / Texture.WHITE.width, WARM_SIDE_PX / Texture.WHITE.height);
        pic.rotation = 0;
        pic.tint = WHITE;
      }
    }
  }

  /** The turns of the dim about one part and one run, in the layer the view lays into. */
  private warmDim(): void {
    this.dimTurn('write');
    this.part('box', WARM_AT_PX, WARM_AT_PX, WARM_SIDE_PX, WARM_SIDE_PX, 0, WHITE, 1, 0, 0, 0);
    this.dimTurn('written');
    this.dimTurn('out');
    this.warmRun();
    this.dimTurn('in');
    this.warmRun();
    this.dimTurn('off');
  }

  /** The warm layer is laid (warmth): once, when it is shown. */
  private layWarm(): void {
    const layer = this.warmth;
    layer.box.visible = true;
    layer.used = 0;
    layer.pictures = 0;
    layer.gate = 0;
    layer.washed = false;
    layer.grounded = false;
    layer.smoked = false;
    this.into = layer;
    this.warmDim();
    // The wash's gate: a first mark, a second (the cap is read at the gate, wash.ts), and a part that is none.
    for (const mark of [1, 2, 0]) this.part('box', WARM_AT_PX, WARM_AT_PX, WARM_SIDE_PX, WARM_SIDE_PX, 0, WHITE, 1, 0, 0, mark);
    // The same turns in a layer of ground looks, drawn into a cap's own texture.
    const ground = this.groundOf(layer);
    this.into = ground;
    this.warmDim();
    this.dimTurn('clear');
    this.into = layer;
    this.dimTurn('clear');
    if (layer.tail) layer.tail.node.visible = layer.washed;
    this.hide(layer, layer.used);
    layer.shown = layer.used;
    this.hide(ground, ground.used);
    ground.shown = ground.used;
    ground.box.visible = ground.used > 0;
    // The texture's place is the pixel of the cap, on the canvas; the layer's parts lie clear of it.
    if (!groundCapped || !this.warmGround.aim(this.warmCap, layer.box, this.root, this.width, this.height, groundShownAt())) {
      this.warmGround.drop();
      ground.box.visible = false;
    }
    this.into = this.world;
  }

  /** Nothing of the warm layer is drawn, and its texture is let go. */
  private dropWarm(): void {
    this.warmth.box.visible = false;
    this.warmGround.drop();
  }

  private washMark(): number {
    if (MARK_OVERLAP_PAINT !== 'stacked') throw new Error(`The scene has no rule for mark_overlap_paint "${MARK_OVERLAP_PAINT}"`);
    if (this.washItem !== this.item) {
      this.washItem = this.item;
      const cast = this.laying[this.item]?.cast;
      const known = cast === undefined ? undefined : this.castMarks.get(cast);
      if (known !== undefined) this.washNumber = known;
      else {
        this.marks++;
        this.washNumber = this.marks;
        if (cast !== undefined) this.castMarks.set(cast, this.marks);
      }
    }
    return this.washNumber;
  }

  /** A node that turns the gate when the picture is drawn; hidden until a place needs it. */
  private makeTurn(last = false): Turn {
    const turn: Turn = { node: new RenderContainer((renderer) => this.turnGate(renderer, turn)), mark: 0, fresh: false, last };
    turn.node.label = WASH_TURN;
    turn.node.visible = false;
    return turn;
  }

  /**
   * The gate at a place of the order, as the list is laid: the part at `at` (its shape is `g`) is a wash
   * part of the mark `mark`, or at 0 no wash. A turn stands before the shape only where the gate turns there.
   */
  private gateAt(layer: Layer, at: number, g: Graphics, mark: number): void {
    let turn = layer.turns[at];
    if (mark === layer.gate) {
      if (turn) turn.node.visible = false;
      return;
    }
    if (!turn) {
      turn = this.makeTurn();
      layer.turns[at] = turn;
      // Before the place's dim turn, where one stands there: the gate is shut before the dim turns.
      layer.box.addChildAt(turn.node, layer.box.getChildIndex(layer.dims[at]?.node ?? g));
      if (!layer.tail) {
        layer.tail = this.makeTurn(true);
        layer.box.addChild(layer.tail.node);
      }
    }
    turn.mark = mark;
    turn.fresh = mark > 0 && !layer.washed;
    turn.node.visible = true;
    layer.gate = mark;
    if (mark > 0) layer.washed = true;
  }

  /**
   * The gate turned, as the picture is drawn (wash.ts). Where a mask about the scene holds the stencil, the
   * gate stays shut and the washes are laid uncounted. After the gate closes PixiJS forgets the stencil
   * comparison it last set and lays its own depth test and depth mask again, so that what it believes of the
   * graphics card is true.
   */
  private turnGate(renderer: Renderer, turn: Turn): void {
    const pixi = renderer as WebGLRenderer;
    const gl = pixi.gl;
    if (!gl) return;
    const gate = this.washGate;
    if (turn.mark > 0) {
      if (!gate.open) {
        const targets = renderer.renderTarget;
        // The buffers of the stencil and the depth, where the picture is drawn into a texture that has none yet.
        targets.ensureDepthStencil();
        const mode = (targets.getGpuRenderTarget(targets.renderTarget) as { stencilMode?: STENCIL_MODES }).stencilMode;
        if (mode !== undefined && mode !== STENCIL_MODES.DISABLED && mode !== STENCIL_MODES.NONE) return;
      }
      gate.before(gl, turn.mark, markWashCap(), turn.fresh);
      return;
    }
    if (turn.last) {
      if (!gate.end(gl)) return;
    } else {
      if (!gate.open) return;
      gate.after(gl);
    }
    this.layBelieved(pixi);
  }

  /**
   * What a turn of the scene's own moved on the card is laid again as the engine believes it: the stencil
   * (the engine forgets the comparison it last set), the depth's test and the depth's mask (wash.ts moves
   * them; dim.ts moves the stencil alone). NOT the engine's whole state (forceState), row O2716: that lays
   * the card's front face to the bound target's too, which the engine itself leaves as it is while nothing
   * is culled (GlStateSystem, onRenderTargetChange); so after a turn in a cap's texture every draw up to the
   * next turn on the canvas ran with the other face, and the software card makes its way of drawing anew for
   * each face (MEASURED: four draws of 29 to 40 ms at a ride's first mark that the warm layer, drawn with
   * the one face, did not spare). Nothing of the scene culls: the face shows on no pixel.
   */
  private layBelieved(pixi: WebGLRenderer): void {
    pixi.stencil.resetState();
    this.believed.data = pixi.state.stateId;
    pixi.state.setDepthTest(this.believed.depthTest);
    pixi.state.setDepthMask(this.believed.depthMask);
  }

  private part(shape: ShapeName, x: number, y: number, sx: number, sy: number, rot: number, colour: number, alpha: number, p0: number, p1: number, mark: number): void {
    if (sx === 0 || sy === 0 || alpha <= 0) return;
    // A standing solid's shape (a stand-in's solid is shapes alone), for the cut of a mark's line (stood-cut.ts).
    if (this.solidLaying) this.stood.shape(shape, x, y, sx, sy, rot, alpha);
    const ctx = shape === 'annulus' || shape === 'sector' || shape === 'fadeCut' || shape === 'boxCut' ? this.dynamicShape(shape, p0, p1) : this.shapes[shape];
    if (!ctx) throw new Error(`The scene has no shape "${shape}"`);
    const layer = this.into;
    if (this.run) {
      // A listed look's part (dim.ts): kept as asked for its second laying; no wash is counted inside a run
      // (the wash's count and the dim's test are one test of the card: a listed look is no danger mark).
      mark = 0;
      if (this.keeping) this.keep(0, shape, x, y, sx, sy, rot, colour, alpha, p0, p1, undefined, undefined, false, false, 0, 0, 0, 0);
    }
    if (layer.most > 0) {
      // In the ground looks' layer: no wash, and the part's strength over the most the layer is shown at.
      mark = 0;
      if (groundCapped) alpha = Math.min(1, alpha / layer.most);
    }
    let g = layer.parts[layer.used];
    if (!g) {
      g = new Graphics(ctx);
      layer.parts.push(g);
      this.addPart(layer, g);
    } else if (g.context !== ctx) {
      g.context = ctx;
    }
    if (mark !== layer.gate || layer.turns[layer.used]) this.gateAt(layer, layer.used, g, mark);
    const pic = layer.pics[layer.used];
    if (pic) pic.visible = false;
    const dim = layer.dims[layer.used];
    if (dim) dim.node.visible = false;
    // A part laid for the dim's bit alone is no part of the layer's size (the ground looks' layer is drawn
    // into a texture of the size of its parts).
    g.measurable = !this.stencilling;
    layer.used++;
    g.position.set(x, y);
    g.scale.set(sx, sy);
    g.rotation = rot;
    // A shape a painter laid (a coded shadow under a painted body) is no stand-in: it wears no flag.
    g.tint = this.diagnostic === 'standins' && !this.painting ? flagged(colour) : colour;
    g.alpha = alpha;
    g.visible = true;
  }

  // -------------------------------------------------------------------------------------------------
  // The dim of the listed looks inside a mark and round a missile (dim.ts; kit/REQUESTS.md R88)

  /** The run of listed parts being laid (null: none), which layer it lies in, the picture's layer it is of, and whether its parts are being kept. */
  private run: Kept[] | null = null;
  private runWhere: Where = 0;
  private runOwn: Layer = this.world;
  private keeping = false;
  /** The parts kept, pooled from picture to picture. */
  private readonly keptPool: Kept[] = [];
  private keptUsed = 0;
  /** True while the marks are laid for the dim's bit alone. */
  private stencilling = false;
  /** The list whose marks and missiles the bit is written from: the one being laid. */
  private dimMarks: readonly DrawItem[] = NO_ITEMS;
  private readonly dimShare = listedInMarkShare();
  /** The most of the Censer's smoke outside a mark (kinds.ts, smokeAlphaMax): what a smoke's part is held to before its share inside one (endRun). */
  private readonly smokeMost = smokeAlphaMax();
  /** The share a smoke's part is laid at inside a mark (kinds.ts, smokeInMarkShare). */
  private readonly smokeShare = smokeInMarkShare();
  /**
   * What the marks are laid through for the bit: every shape a mark's painter (or its stand-in) lays, wash
   * and edge alike, at full strength and in no colour that is seen (the colour is off); a part the painter
   * lays at no strength is not laid. No picture: a mark's paint is shapes, and a picture's box is not its paint.
   */
  private stencilSink: PictureSink | null = null;
  private stencilSinkNow(): PictureSink {
    const lay = (shape: ShapeName, x: number, y: number, sx: number, sy: number, rot: number, _colour: number, alpha: number, p0 = 0, p1 = 0): void => {
      if (alpha > 0) this.part(shape, x, y, sx, sy, rot, WHITE, 1, p0, p1, 0);
    };
    const none = (): void => undefined;
    const sink = this.stencilSink ?? ({ ...this.sink, add: lay, wash: lay, picture: none, shapeOf: none, part: none } as unknown as PictureSink);
    this.stencilSink = sink;
    // The picture's own measures and moment, as the picture's sink holds them now.
    for (const key of Object.keys(sink)) if (!(key in this.sink)) delete (sink as unknown as Record<string, unknown>)[key];
    Object.assign(sink, this.sink, { add: lay, wash: lay, picture: none, shapeOf: none, part: none });
    return sink;
  }

  private keep(how: Kept['how'], name: string, x: number, y: number, sx: number, sy: number, rot: number, colour: number, alpha: number, p0: number, p1: number, ax: number | undefined, ay: number | undefined, add: boolean, flat: boolean, x0: number, y0: number, x1: number, y1: number, bend?: PictureBend): void {
    let k = this.keptPool[this.keptUsed];
    if (!k) {
      k = { how, name, x, y, sx, sy, rot, colour, alpha, p0, p1, ax, ay, add, flat, x0, y0, x1, y1, painted: this.painting };
      this.keptPool.push(k);
    } else {
      k.how = how; k.name = name; k.x = x; k.y = y; k.sx = sx; k.sy = sy; k.rot = rot; k.colour = colour; k.alpha = alpha;
      k.p0 = p0; k.p1 = p1; k.ax = ax; k.ay = ay; k.add = add; k.flat = flat; k.x0 = x0; k.y0 = y0; k.x1 = x1; k.y1 = y1;
      k.painted = this.painting;
    }
    // Painters may reuse their argument before this run is replayed.
    k.bend = bend ? { ...bend } : undefined;
    this.keptUsed++;
    this.run!.push(k);
  }

  /** A place of the order that holds no pixel and turns the dim when the picture is drawn. */
  private dimTurn(mode: DimMode): void {
    const layer = this.into;
    const at = layer.used;
    let g = layer.parts[at];
    if (!g) {
      g = new Graphics(this.shapes.disc);
      layer.parts.push(g);
      this.addPart(layer, g);
    }
    g.visible = false;
    // The wash's gate, where it stands open, is shut before the dim turns: the two are one test of the card.
    if (layer.gate !== 0 || layer.turns[at]) this.gateAt(layer, at, g, 0);
    const pic = layer.pics[at];
    if (pic) pic.visible = false;
    let d = layer.dims[at];
    if (!d) {
      const made: DimTurn = { node: new RenderContainer((renderer) => this.turnDimNow(renderer, made)), mode };
      layer.dims[at] = made;
      layer.box.addChildAt(made.node, layer.box.getChildIndex(g));
      d = made;
    }
    d.mode = mode;
    // The node's name says its turn (a test and a dev page read the order of a picture by it).
    d.node.label = DIM_LABELS[mode];
    d.node.visible = true;
    layer.used++;
    dimFacts.turns++;
  }

  /**
   * Before the first listed thing of a run: where the layer's own stencil does not hold the bit of this
   * picture yet, the marks and the missiles' rounds are laid for it; then the run's first laying begins.
   * The ground looks' layer has a stencil of its own where it is drawn into its own texture (the cap's
   * filter); where it is not (a dev page's control), the picture's own is written once more with the same.
   */
  private beginRun(own: Layer, where: Where): void {
    this.writeBit(own, where !== 0);
    this.dimTurn('out');
    this.run = [];
    this.runWhere = where;
    this.runOwn = own;
    this.keeping = true;
    dimFacts.runs++;
  }

  /** The marks and the missiles' rounds laid for the dim's bit in the layer being laid into, where it does not hold the bit of this picture yet. */
  private writeBit(own: Layer, ground: boolean): void {
    const layer = this.into;
    if (!layer.dimWritten) {
      layer.dimWritten = true;
      this.dimTurn('write');
      const before = layer.used;
      const body = this.bodyLaying;
      const rider = this.riderLaying;
      const cover = this.coverLaying;
      const item = this.item;
      this.bodyLaying = false;
      this.riderLaying = false;
      this.coverLaying = false;
      this.stencilling = true;
      const sink = this.stencilSinkNow();
      const clear = this.shotClear;
      for (const it of this.dimMarks) {
        // A mark's second item (kinds.ts, DrawItem.line) is the mark the first already said, and an event's
        // warning that counts is laid by its own painter as a mark is (in-mark.ts, isThinningMark; row O2126).
        if (isThinningMark(it)) layItem(it, sink);
        else if (it.kind === 'shot') this.part('discBig', it.x, shotCentreY(it), clear, clear, 0, WHITE, 1, 0, 0, 0);
      }
      this.stencilling = false;
      this.bodyLaying = body;
      this.riderLaying = rider;
      this.coverLaying = cover;
      this.item = item;
      dimFacts.stencilParts += layer.used - before;
      this.dimTurn('written');
      // Where the ground looks' layer is drawn into the picture's own target, its clearing at the end is the picture's.
      if (ground && !own.dimWritten && !groundCapped) own.dimWritten = true;
    }
  }

  /** After the last listed thing of a run: the run laid a second time where the bit is set, at the share. */
  private endRun(): void {
    const run = this.run!;
    this.keeping = false;
    const body = this.bodyLaying;
    const rider = this.riderLaying;
    const cover = this.coverLaying;
    this.bodyLaying = false;
    this.riderLaying = false;
    this.coverLaying = false;
    if (this.runWhere === 2) {
      // The smoke (SMOKE_LAYER): its own layer holds its first laying alone. Its second, where the bit is
      // set, lies in the ground looks' layer with the others, under their cap (rule 2 of addendum 022):
      // the bit is written there where it is not yet, and the test is turned on there before it is turned.
      this.dimTurn('off');
      this.into = this.groundOf(this.runOwn);
      this.writeBit(this.runOwn, true);
      this.dimTurn('out');
    }
    this.dimTurn('in');
    // The smoke's second laying is the share of what the smoke SHOWS outside a mark, and a part that asks
    // over the smoke's most shows there at the most: so the share is taken of the lesser of the two, and
    // it is the smoke's own (kinds.ts, smokeInMarkShare: R88's, brought down to a whole step of a channel).
    // Inside a mark no part of the smoke stands over the share of its setting, whatever its painter asks.
    // A part of the ground looks' layer shows outside a mark at the layer's most where it asks over it (part,
    // picture and piece lay it over the most, the whole of the layer at most), so its share too is taken of
    // the lesser of the two: a true dim of what is seen outside (BALANCE-weapons.md l.1208 to l.1210).
    // PICK: the lesser of the asked and the layer's most, as the smoke's. To undo: `most` 1 where no smoke.
    const smoke = this.runWhere === 2;
    const share = smoke ? this.smokeShare : this.dimShare;
    const most = smoke ? this.smokeMost : groundCapped && this.into.most > 0 ? this.into.most : 1;
    // Each part is laid again as the one who laid it first: a painter's coded shape is no stand-in the
    // second time either, and wears no flag in the `standins` view (row O2188).
    const painting = this.painting;
    for (const k of run) {
      const alpha = Math.min(k.alpha, most) * share;
      this.painting = k.painted;
      if (k.how === 0) this.part(k.name as ShapeName, k.x, k.y, k.sx, k.sy, k.rot, k.colour, alpha, k.p0, k.p1, 0);
      else if (k.how === 1) this.picture(k.name, k.x, k.y, k.sx, k.sy, k.rot, k.colour, alpha, k.ax, k.ay, k.add, k.flat, k.bend);
      else this.piece(k.name, k.x, k.y, k.sx, k.sy, k.rot, k.colour, alpha, k.ax, k.ay, k.add, k.x0, k.y0, k.x1, k.y1, k.bend, k.flat);
    }
    this.painting = painting;
    dimFacts.relaid += run.length;
    this.dimTurn('off');
    this.bodyLaying = body;
    this.riderLaying = rider;
    this.coverLaying = cover;
    this.run = null;
  }

  /**
   * The dim turned, as the picture is drawn (dim.ts). Where a mask about the scene holds the stencil the bit
   * is neither written nor read and the listed parts are drawn whole. After a turn that leaves the stencil's
   * test off PixiJS forgets the comparison it last set, as after the wash's gate (turnGate).
   */
  private turnDimNow(renderer: Renderer, turn: DimTurn): void {
    const pixi = renderer as WebGLRenderer;
    const gl = pixi.gl;
    if (!gl) return;
    const targets = renderer.renderTarget;
    // The buffer of the stencil, where the layer is drawn into a texture that has none yet.
    if (turn.mode === 'write') targets.ensureDepthStencil();
    const mode = (targets.getGpuRenderTarget(targets.renderTarget) as { stencilMode?: STENCIL_MODES }).stencilMode;
    const held = mode !== undefined && mode !== STENCIL_MODES.DISABLED && mode !== STENCIL_MODES.NONE;
    if (!turnDim(gl, turn.mode, held)) return;
    this.layBelieved(pixi);
  }

  /** What ownMarks answers from (own-marks.ts): the last picture's marks and who laid them. */
  private readonly own = new OwnMarks();

  /**
   * THE MARKS OF ONE BODY IN THE LAST PICTURE, AS PAINTED (ROW A of the lead's mail of Dec 6, 2026, 6:34 PM MT,
   * for the apps builder's edge marker that gives way; own-marks.ts says the picks): for the id of a body
   * (an enemy's or a boss's own id of the rules), every danger mark it laid that stood in the last draw(),
   * each with the rules' id of its hazard, its `phase` (`tell` or `live`) and its own place `x`, `y` as the
   * picture has it, in the canvas's pixels as resize() gave them (a fan's apex, a round mark's middle, a
   * lane's first end; the shake counted). With a box of the canvas in the same pixels (two corners, either
   * way round), `over` says of each whether the box touches THAT mark as painted (the mark's shape grown by
   * the paint's outset, its cuts kept), never false where its paint lies under the box; with no box, false.
   * An empty list: the body laid no mark that stands, or no picture was drawn yet. Read only: it changes
   * nothing of a picture. The list and its entries are the scene's own, used again at the next asking and
   * true until the next draw(): copy what you keep.
   */
  ownMarks(id: number, x0?: number, y0?: number, x1?: number, y1?: number): readonly OwnMark[] {
    return this.own.of(id, this.markOutset, x0, y0, x1, y1);
  }

  /** The list of the last picture laid, kept for `inMarkOf` alone. */
  private lastList: readonly DrawItem[] = NO_ITEMS;

  /**
   * What `sink.inMark` answered a painter of the last picture laid at a place of the ground, in L (in-mark.ts;
   * R50, R87): for a dev page's measure of the dim against it (dev/dim-proof.mjs). Nothing of the game calls it.
   */
  inMarkOf(x: number, y: number): boolean {
    return inMark(this.lastList, x, y, this.shotClear);
  }

  /** A new place's shape, last among the box's children but for the node that closes the gate after all. */
  private addPart(layer: Layer, g: Graphics): void {
    if (layer.tail) layer.box.addChildAt(g, layer.box.getChildIndex(layer.tail.node));
    else layer.box.addChild(g);
  }

  /**
   * A picture part: a pooled Sprite at this place of the order. The place's shape is made too where there is
   * none yet (hidden), and the Sprite is put right after it among the box's children, once: so the order of
   * the children is the order the parts were laid in, whatever was a shape and whatever a picture the picture
   * before, and nothing is moved among the children from one picture to the next.
   */
  private picture(name: string, x: number, y: number, sx: number, sy: number, rot: number, tint: number, alpha: number, ax: number | undefined, ay: number | undefined, add: boolean, flat: boolean, bend?: PictureBend): void {
    if (sx === 0 || sy === 0 || alpha <= 0) return;
    // Use the same source window for a whole bent picture, its white shape and a clipped piece.
    if (bend && (bend.pins || ((bend.dx !== 0 || bend.dy !== 0) && (bend.seated || bend.from !== bend.to)))) {
      this.piece(name, x, y, sx, sy, rot, tint, alpha, ax, ay, add, -Infinity, -Infinity, Infinity, Infinity, bend, flat);
      return;
    }
    const texture = this.outfit.frame(name, frameOf(name));
    // A frame the register does not hold is not drawn (a painter is registered only once its frames stand).
    if (!texture || !(texture.width > 0) || !(texture.height > 0)) return;
    if (this.run && this.keeping) this.keep(1, name, x, y, sx, sy, rot, tint, alpha, 0, 0, ax, ay, add, flat, 0, 0, 0, 0);
    const pic = this.sprite(texture, alpha, add, false);
    // Its shape in one colour (`tint`), and not its picture: the frame's own texture and one word (flat-picture.ts).
    pic.flat = flat;
    const anchor = texture.defaultAnchor;
    pic.anchor.set(ax ?? anchor?.x ?? 0.5, ay ?? anchor?.y ?? 0.5);
    // The chain crosses the saddle but must not cut danger marks as part of the rider.
    if ((this.bodyLaying || this.riderLaying || this.coverLaying || (this.solidLaying && !add)) && name !== 'fx-flail/chain') {
      // A body's picture, for `sink.laidBox` (R123): the stretch the frame holds of the picture (a trimmed
      // frame's `trim`, as `piece` holds a piece to it), about the picture's place, mirrored where it is.
      // A standing solid's, for the cut of a mark's line (stood-cut.ts): the same stretch.
      const w = texture.orig.width;
      const h = texture.orig.height;
      const trim = texture.trim;
      const kx = sx / w;
      const ky = sy / h;
      const px = pic.anchor.x * w;
      const py = pic.anchor.y * h;
      const u0 = trim ? trim.x : 0;
      const v0 = trim ? trim.y : 0;
      const u1 = trim ? trim.x + trim.width : w;
      const v1 = trim ? trim.y + trim.height : h;
      // A body's and a health mark's, for `sink.coverBox` (the boxes a mark's edges are left out of): the same stretch.
      if (this.coverLaying) this.cover.note(this.coverId, this.item, x, y, (u0 - px) * kx, (v0 - py) * ky, (u1 - px) * kx, (v1 - py) * ky, rot);
      if (this.bodyLaying) this.laid.note(this.bodyId, this.item, x, y, (u0 - px) * kx, (v0 - py) * ky, (u1 - px) * kx, (v1 - py) * ky, rot);
      else if (this.riderLaying) this.riderLaid.note(RIDER_ROW, this.item, x, y, (u0 - px) * kx, (v0 - py) * ky, (u1 - px) * kx, (v1 - py) * ky, rot);
      else if (this.solidLaying && !add) {
        const top = this.topsOf(name);
        if (top) this.stood.standing(x, y, rot, alpha, kx, ky, px, py, u0, v0, u1, v1, u0, v0, u1, v1, top);
        else this.stood.picture(x, y, (u0 - px) * kx, (v0 - py) * ky, (u1 - px) * kx, (v1 - py) * ky, rot, alpha);
      }
    }
    pic.position.set(x, y);
    // The whole frame at the width and the height asked, in L, whatever its pixels; a negative one mirrors.
    pic.scale.set(sx / texture.width, sy / texture.height);
    pic.rotation = rot;
    pic.tint = tint;
    // The floor painter lays an opaque box then its repeat. Never infer a base from
    // an arbitrary first decal, a ghost, or a frame lookup made after the shot.
    if (this.item === 0 && this.into === this.world && this.world.used === 2 &&
        this.laying[0]?.kind === 'ground' && name === 'floor-la1/base' && !add && !flat) this.drawnFloor = pic;
  }

  /**
   * The pooled Sprite of this place of the order, shown, at the strength `alpha` (held under the ground
   * layer's most where that layer is being laid), laid over or added. `own`: it wears the place's own
   * texture (a piece of a picture, `piece`), which the caller sets; else `texture`.
   */
  private sprite(texture: Texture, alpha: number, add: boolean, own: boolean, chart: RecoilChart | null = null): FlatPicture {
    const layer = this.into;
    // PICK (game-plan/BALANCE-weapons.md l.1211, "ground effects ... never draw above this opacity anywhere,
    // so a ground danger mark under them reads"; the plan says nothing of a picture that adds light): a
    // ground look's picture that adds light (`add`) is laid in the layer with the others, so it adds to the
    // layer and not to the ground, and the whole stays under the most. It is fainter than it was laid
    // alone on the ground. To undo: lay a picture with `add` in the picture's own layer (`this.world`).
    if (layer.most > 0 && groundCapped) alpha = Math.min(1, alpha / layer.most);
    const at = layer.used;
    let g = layer.parts[at];
    if (!g) {
      g = new Graphics(this.shapes.disc);
      layer.parts.push(g);
      this.addPart(layer, g);
    }
    g.visible = false;
    if (layer.gate !== 0 || layer.turns[at]) this.gateAt(layer, at, g, 0);
    const dim = layer.dims[at];
    if (dim) dim.node.visible = false;
    let wears = texture;
    if (own) {
      let cut = layer.cuts[at];
      if (!cut) {
        cut = new Texture({ source: texture.source, frame: new Rectangle(0, 0, 1, 1), orig: new Rectangle(0, 0, 1, 1), dynamic: true });
        layer.cuts[at] = cut;
      }
      wears = cut;
    }
    let pic = layer.pics[at];
    if (!pic) {
      pic = new FlatPicture(wears);
      layer.pics[at] = pic;
      layer.box.addChildAt(pic, layer.box.getChildIndex(g) + 1);
    } else if (pic.texture !== wears) {
      pic.texture = wears;
    }
    layer.used++;
    layer.pictures++;
    // Every use of a pool slot replaces its chart, including ordinary quads and cut windows.
    pic.setChart(chart);
    if (pic.skew.x !== 0 || pic.skew.y !== 0) pic.skew.set(0, 0);
    pic.alpha = alpha;
    pic.blendMode = add ? 'add' : 'normal';
    pic.visible = true;
    return pic;
  }

  /**
   * A picture less its foot (the contract's builder's sentence of Dec 5, 2026, src/contracts/world.ts,
   * WorldSink.picture, `cutFoot`, on agent/contract-t48 461e781b; the lead's ruling of 9:15 AM MT): "the share
   * of the whole frame's height that is NOT drawn, taken from the frame's own lower edge (its foot, in the
   * frame's own space: before the mirror and before the turn ...). What is left is drawn exactly where it
   * lies when the frame is drawn whole ... 1 or more: nothing is drawn." Laid as a piece (`piece`): the
   * frame's rows from its top down to the cut, every column, so nothing is moved, scaled or stretched.
   * A frame that lies turned in its sheet is laid whole, as a piece of it is ("more is seen, never less").
   * A wrapper of the scene that hands a painter's call on (table.ts: a solid that gives way, a thing that
   * thins) hands the number on with it; a solid that gives way with each of its pieces, whose box (x0, y0) to
   * (x1, y1), of the picture's own frame, is then held to the rows that stay. No box: the whole frame.
   */
  private cutFootOf(name: string, x: number, y: number, sx: number, sy: number, rot: number, tint: number, alpha: number, ax: number | undefined, ay: number | undefined, add: boolean, cutFoot: number, bend?: PictureBend, x0 = -Infinity, y0 = -Infinity, x1 = Infinity, y1 = Infinity): void {
    if (cutFoot >= 1 || sx === 0 || sy === 0) return;
    const texture = frameOf(name);
    if (!texture || !(texture.height > 0)) return;
    const h = texture.orig.height;
    const py = (ay ?? texture.defaultAnchor?.y ?? 0.5) * h;
    const ky = sy / h;
    // The rows that stay, on the picture's own ground: from the frame's top to the cut (a mirrored picture runs the other way).
    const top = y - py * ky;
    const cut = y + (h * (1 - cutFoot) - py) * ky;
    const from = Math.max(Math.min(top, cut), Math.min(y0, y1));
    const to = Math.min(Math.max(top, cut), Math.max(y0, y1));
    if (!(to > from)) return;
    this.piece(name, x, y, sx, sy, rot, tint, alpha, ax, ay, add, x0, from, x1, to, bend);
  }

  /**
   * A piece of a picture (table.ts, PictureSink.part): what of the frame, laid as `picture` lays it, lies in
   * the box from (x0, y0) to (x1, y1), in L, of the picture's own frame (the ground turned by `rot` about
   * (x, y): the box's sides run along the picture's). A Sprite of this place of the order that wears
   * the place's own texture: the frame's own source, and of it the stretch the box leaves. No picture is
   * made and none is kept: the texture is a window on the sheet the frame lies in.
   * Two pieces that meet at a bound meet in the picture too: each is drawn from the same pixels of the
   * sheet, with its edge at the same place of the ground.
   * A frame that lies turned in its sheet is laid whole (no pack of the game turns one today).
   */
  private piece(name: string, x: number, y: number, sx: number, sy: number, rot: number, tint: number, alpha: number, ax: number | undefined, ay: number | undefined, add: boolean, x0: number, y0: number, x1: number, y1: number, bend?: PictureBend, flat = false): void {
    if (sx === 0 || sy === 0 || alpha <= 0) return;
    const texture = this.outfit.frame(name, frameOf(name));
    if (!texture || !(texture.width > 0) || !(texture.height > 0)) return;
    const meshed = bend?.pins || (bend?.seated && (bend.dx !== 0 || bend.dy !== 0));
    if (texture.rotate !== 0 && !meshed) {
      this.picture(name, x, y, sx, sy, rot, tint, alpha, ax, ay, add, flat);
      return;
    }
    if (this.run && this.keeping) this.keep(2, name, x, y, sx, sy, rot, tint, alpha, 0, 0, ax, ay, add, flat, x0, y0, x1, y1, bend);
    const anchor = texture.defaultAnchor;
    const w = texture.orig.width;
    const h = texture.orig.height;
    // One pixel of the frame in L, across and down: negative where the picture is mirrored.
    const kx = sx / w;
    const ky = sy / h;
    const px = (ax ?? anchor?.x ?? 0.5) * w;
    const py = (ay ?? anchor?.y ?? 0.5) * h;
    // The box in the frame's own pixels, from its top left; a mirrored picture runs the other way.
    let u0 = px + (x0 - x) / kx;
    let u1 = px + (x1 - x) / kx;
    if (u0 > u1) { const t = u0; u0 = u1; u1 = t; }
    let v0 = py + (y0 - y) / ky;
    let v1 = py + (y1 - y) / ky;
    if (v0 > v1) { const t = v0; v0 = v1; v1 = t; }
    // Held to what the frame holds of the picture: a trimmed frame is the stretch `trim` of the whole.
    const trim = texture.trim;
    const tx = trim ? trim.x : 0;
    const ty = trim ? trim.y : 0;
    const tw = trim ? trim.width : w;
    const th = trim ? trim.height : h;
    if (u0 < tx) u0 = tx;
    if (u1 > tx + tw) u1 = tx + tw;
    if (v0 < ty) v0 = ty;
    if (v1 > ty + th) v1 = ty + th;
    if (!(u1 > u0) || !(v1 > v0)) return;
    if (meshed && bend) {
      const wholeSeat = this.riderLaying && bend.seated && !bend.pins &&
        u0 === tx && v0 === ty && u1 === tx + tw && v1 === ty + th;
      const saved = wholeSeat ? this.seatMesh : undefined;
      let chart: RecoilChart, bounds: ReturnType<typeof recoilBounds> | undefined;
      if (saved && saved.bend === bend && saved.texture === texture && saved.sx === sx && saved.sy === sy &&
          saved.rot === rot && saved.ax === ax && saved.ay === ay) {
        chart = saved.chart;
        bounds = saved.box;
      } else {
        chart = recoilChart(bend, sx, sy, rot, ax ?? anchor?.x ?? 0.5, ay ?? anchor?.y ?? 0.5,
          u0 / w, v0 / h, u1 / w, v1 / h);
        if (!chart.indices.length) return;
        // This new chart belongs to this atlas window. Map the UVs once,
        // before sharing it with any other outline sprites.
        const q = texture.uvs, uvs = chart.uvs;
        for (let i = 0; i < uvs.length; i += 2) {
          const u = (Math.max(u0, Math.min(u1, uvs[i]! * w)) - tx) / tw;
          const v = (Math.max(v0, Math.min(v1, uvs[i + 1]! * h)) - ty) / th;
          uvs[i] = q.x0 + u * (q.x1 - q.x0) + v * (q.x3 - q.x0);
          uvs[i + 1] = q.y0 + u * (q.y1 - q.y0) + v * (q.y3 - q.y0);
        }
        if (wholeSeat) {
          bounds = recoilBounds(chart);
          this.seatMesh = { bend, texture, sx, sy, rot, ax, ay, chart, box: bounds };
        }
      }
      const pic = this.sprite(texture, alpha, add, false, chart);
      pic.flat = flat;
      pic.anchor.set(0, 0);
      pic.position.set(x, y);
      pic.scale.set(1, 1);
      pic.rotation = 0;
      pic.tint = tint;
      // Rotation, scale and displacement already live in the indexed vertices.
      if (this.coverLaying || this.bodyLaying || this.riderLaying || (this.solidLaying && !add)) {
        const box = bounds ?? recoilBounds(chart);
        const { x0: left, y0: top, x1: right, y1: bottom } = box;
        if (this.coverLaying) this.cover.note(this.coverId, this.item, x, y, left, top, right, bottom, 0);
        if (this.bodyLaying) this.laid.note(this.bodyId, this.item, x, y, left, top, right, bottom, 0);
        else if (this.riderLaying) this.riderLaid.note(RIDER_ROW, this.item, x, y, left, top, right, bottom, 0);
        if (this.solidLaying && !add) this.stood.picture(x, y, left, top, right, bottom, 0, alpha);
      }
      return;
    }
    if (bend && (bend.dx !== 0 || bend.dy !== 0) && bend.from !== bend.to) {
      // Hinge rows in the ORIGINAL frame. Never round or renormalise at a trim, foot or part.
      // A negative sy reverses their order. Clip before splitting; no zero-width bands.
      const a = py + bend.from / ky;
      const b = py + bend.to / ky;
      const first = Math.min(a, b);
      const last = Math.max(a, b);
      const cos = Math.cos(rot), sin = Math.sin(rot);
      const ox = (u0 - px) * kx;
      const right = (u1 - px) * kx;
      for (let start = v0; start < v1;) {
        const end = Math.min(v1, start < first ? first : start < last ? last : v1);
        const top = (start - py) * ky;
        const bottom = (end - py) * ky;
        const t0 = bendWeight(bend, top);
        const t1 = bendWeight(bend, bottom);
        const pic = this.windowOf(texture, alpha, add, flat, u0 - tx, start - ty, u1 - u0, end - start);
        pic.position.set(x + ox * cos - top * sin + t0 * bend.dx, y + ox * sin + top * cos + t0 * bend.dy);
        pic.rotation = rot;
        pic.tint = tint;
        // Pixi's second column is scale.y * (-sin(rot-skew.x), cos(rot-skew.x)).
        // The x column stays unchanged; add the displacement slope in WORLD axes to y.
        const slope = (t1 - t0) / (end - start);
        const vx = -sin * ky + slope * bend.dx;
        const vy = cos * ky + slope * bend.dy;
        if (slope === 0) pic.scale.set(kx, ky);
        else {
          pic.skew.x = rot - Math.atan2(-vx, vy);
          pic.scale.set(kx, Math.hypot(vx, vy));
        }
        // The parallel ends bound the entire affine strip. Record them at their displaced
        // anchors so mark clearance includes the helm but never moves the actual foot.
        for (let edge = 0; edge < 2; edge++) {
          const t = edge ? t1 : t0, v = edge ? bottom : top;
          const ex = x + t * bend.dx, ey = y + t * bend.dy;
          if (this.coverLaying) this.cover.note(this.coverId, this.item, ex, ey, ox, v, right, v, rot);
          if (this.bodyLaying) this.laid.note(this.bodyId, this.item, ex, ey, ox, v, right, v, rot);
          else if (this.riderLaying) this.riderLaid.note(RIDER_ROW, this.item, ex, ey, ox, v, right, v, rot);
        }
        if (this.solidLaying && !add) {
          // A sheared strip has no rectangular top profile. Enclose its displaced corners.
          const dx = bend.dx * cos + bend.dy * sin, dy = bend.dy * cos - bend.dx * sin;
          this.stood.picture(x, y, Math.min(ox, right) + Math.min(t0 * dx, t1 * dx), top + t0 * dy,
            Math.max(ox, right) + Math.max(t0 * dx, t1 * dx), bottom + t1 * dy, rot, alpha);
        }
        start = end;
      }
      return;
    }
    const pic = this.windowOf(texture, alpha, add, flat, u0 - tx, v0 - ty, u1 - u0, v1 - v0);
    // The piece's own corner about the picture's place, turned with the picture.
    const ox = (u0 - px) * kx;
    const oy = (v0 - py) * ky;
    if (this.coverLaying) this.cover.note(this.coverId, this.item, x, y, ox, oy, (u1 - px) * kx, (v1 - py) * ky, rot);
    if (this.bodyLaying) this.laid.note(this.bodyId, this.item, x, y, ox, oy, (u1 - px) * kx, (v1 - py) * ky, rot);
    else if (this.riderLaying) this.riderLaid.note(RIDER_ROW, this.item, x, y, ox, oy, (u1 - px) * kx, (v1 - py) * ky, rot);
    else if (this.solidLaying && !add) {
      const top = this.topsOf(name);
      if (top) this.stood.standing(x, y, rot, alpha, kx, ky, px, py, tx, ty, tx + tw, ty + th, u0, v0, u1, v1, top);
      else this.stood.picture(x, y, ox, oy, (u1 - px) * kx, (v1 - py) * ky, rot, alpha);
    }
    if (rot === 0) pic.position.set(x + ox, y + oy);
    else {
      const c = Math.cos(rot);
      const sn = Math.sin(rot);
      pic.position.set(x + ox * c - oy * sn, y + ox * sn + oy * c);
    }
    pic.scale.set(kx, ky);
    pic.rotation = rot;
    pic.tint = tint;
  }

  /** A slot's own reusable window on the source sheet. The shared texture is never edited. */
  private windowOf(texture: Texture, alpha: number, add: boolean, flat: boolean, u: number, v: number, w: number, h: number): FlatPicture {
    const pic = this.sprite(texture, alpha, add, true);
    pic.flat = flat;
    const cut = pic.texture;
    // The rider tree reader names a leaf by its frame, not its sheet or pool slot.
    cut.label = texture.label;
    if (cut.source !== texture.source) cut.source = texture.source;
    cut.frame.x = texture.frame.x + u;
    cut.frame.y = texture.frame.y + v;
    cut.frame.width = cut.orig.width = w;
    cut.frame.height = cut.orig.height = h;
    cut.update();
    pic.anchor.set(0, 0);
    return pic;
  }

  /**
   * The tops a standing frame says of itself (FrameStand.top), for the cut of a mark's line; null where the
   * frame says none, lies flat or says nothing, or the switch `lineTops` is off: its whole box is taken.
   */
  private topsOf(name: string): readonly number[] | null {
    if (!this.lineTops) return null;
    const info = frameInfo(name);
    return info !== null && info.lies === 'stands' && info.top !== undefined && info.top.length > 0 ? info.top : null;
  }

  private dynamicShape(shape: DynamicShape, p0: number, p1: number): GraphicsContext {
    const key = `${shape}:${p0}:${p1}`;
    let ctx = this.dynamic.get(key);
    if (!ctx) {
      ctx = makeDynamicShape(shape, p0, p1);
      this.dynamic.set(key, ctx);
    }
    this.asked.add(key);
    return ctx;
  }

  /**
   * The made shapes the last picture did not ask for are destroyed, and every part that still wears one (a
   * part of the pool that picture did not show) lets go of it. A shape asked for in every picture is made
   * once and stands (the mapper's O1546: before, all were let go at once and the standing ones made anew).
   */
  private dropUnaskedShapes(): void {
    const gone = new Set<GraphicsContext>();
    for (const [key, ctx] of this.dynamic) {
      if (this.asked.has(key)) continue;
      gone.add(ctx);
      this.dynamic.delete(key);
    }
    if (gone.size === 0) return;
    for (const own of [this.world, this.ghost]) for (const layer of layersOf(own)) for (const g of layer.parts) if (gone.has(g.context)) g.context = this.shapes.disc;
    for (const ctx of gone) ctx.destroy();
  }

  setDiagnostic(name: SceneDiagnostic): void {
    if (!VIEWS.includes(name)) throw new Error(`The scene has no diagnostic view "${String(name)}": its views are ${VIEWS.join(', ')}`);
    this.diagnostic = name;
    // The light is hidden in the views that show the picture before it or a share of it with no light on it.
    if (this.light) this.light.setShown(lightShownIn(name));
    this.drawFrame();
  }

  /**
   * The light pass, or null for none (R2; src/contracts/level-scene.ts, LevelLight). The nodes of the one
   * before leave the pictures; the new one is told whether the view in hand shows it.
   */
  setLight(light: LevelLight | null): void {
    if (this.light === light) return;
    this.dropLightNodes();
    this.light = light;
    if (!light) return;
    light.setShown(lightShownIn(this.diagnostic));
    // The player's three words as they stand (LevelLight.setWords): null for one never said.
    light.setWords?.({ brightnessPct: this.sink.brightnessPct ?? null, flashing: this.sink.flashing ?? null, quality: this.sink.quality ?? null });
  }

  /** The light's nodes are the light's own: taken out of the pictures, never destroyed here. */
  private dropLightNodes(): void {
    const light = this.light;
    if (!light) return;
    for (const node of [light.node, light.nodeBefore]) if (node.parent === this.world.box || node.parent === this.ghost.box) node.parent.removeChild(node);
  }

  /** In the `standins` view the whole picture is stand-in art: a frame in the flag colour says so at the canvas's edge. */
  private drawFrame(): void {
    this.frame.clear();
    if (this.diagnostic !== 'standins' || this.width === 0) return;
    const t = Math.max(6, Math.round(Math.min(this.width, this.height) / 90));
    this.frame
      .rect(0, 0, this.width, t).rect(0, this.height - t, this.width, t)
      .rect(0, 0, t, this.height).rect(this.width - t, 0, t, this.height)
      .fill(WHITE);
    this.frame.tint = STAND_IN_FLAG_COLOUR;
  }

  /**
   * The stand-ins the scene can still lay, true to what is drawn in the level in hand: an id leaves when
   * every look of its kind that the level can show has a painter of src/world/ (table.ts, standInIdsLeft; the
   * lead's ruling of Dec 9, 2026, 3:57 AM MT, (1), which changes his words of Dec 3, 2026, 9:02 AM MT: the
   * level in hand, where it was the land). Before the first level is listed there is no level in hand: then
   * every land's. With nothing registered and no level: all of them. To undo: `landInHand()` here.
   */
  standIns(): readonly SceneStandIn[] {
    const left = standInIdsLeft(this.model.levelInHand() || undefined);
    return left.size === STAND_INS.length ? STAND_INS : STAND_INS.filter((s) => left.has(s.id));
  }

  reset(): void {
    this.model.reset();
    this.titanContact = undefined;
    this.warmCap.visible = true;
    this.endGate = -1;
    delete this.sink.sinceEnd;
    this.hide(this.world, 0);
    this.world.shown = 0;
    this.world.pictures = 0;
    if (this.ghostOf >= 0) this.dropGhost();
    // A level's end: the makers' kept boxes are forgotten (laid-box.ts, GrownBoxes).
    this.grown.clear();
    // And the marks of the last picture (own-marks.ts): no picture stands.
    this.own.reset();
  }

  /** How many parts the last picture laid, and how many the pool holds: for the measure of the dev page. */
  counts(): { parts: number; pool: number; dynamicShapes: number; pictures: number } {
    const ground = this.world.ground;
    const smoke = this.world.smoke;
    return {
      parts: this.world.shown + (ground ? ground.shown : 0) + (smoke ? smoke.shown : 0),
      pool: this.world.parts.length + (ground ? ground.parts.length : 0) + (smoke ? smoke.parts.length : 0),
      dynamicShapes: this.dynamic.size,
      pictures: this.world.pictures + (ground ? ground.pictures : 0) + (smoke ? smoke.pictures : 0),
    };
  }

  /**
   * The texture the ground looks of the last picture laid are drawn into (ground-cap.ts): its rectangle on
   * the screen and its sides in pixels, or null where none stands, and how many were made and destroyed
   * since the scene was made. For a test and a dev page.
   */
  groundTexture(): { now: ReturnType<GroundCap['facts']>; made: number; gone: number } {
    return { now: this.groundCap.facts(), made: this.groundCap.made, gone: this.groundCap.gone };
  }

  /** The same of the second texture, of the Censer's smoke outside a mark (SMOKE_LAYER). For a test and a dev page. */
  smokeTexture(): { now: ReturnType<GroundCap['facts']>; made: number; gone: number } {
    return { now: this.smokeCap.facts(), made: this.smokeCap.made, gone: this.smokeCap.gone };
  }

  destroy(): void {
    if (this.destroyed) return;
    this.destroyed = true;
    this.dropLightNodes();
    this.light = null;
    this.groundCap.drop();
    this.smokeCap.drop();
    this.warmGround.drop();
    this.root.destroy({ children: true });
    this.outfit.clear();
    // The places' own textures (piece): windows on the packs' sheets, which are not this view's to destroy.
    for (const own of [this.world, this.ghost]) for (const layer of layersOf(own)) for (const cut of layer.cuts) if (cut) cut.destroy(false);
    for (const ctx of Object.values(this.shapes)) ctx.destroy();
    for (const ctx of this.dynamic.values()) ctx.destroy();
    this.dynamic.clear();
  }
}
