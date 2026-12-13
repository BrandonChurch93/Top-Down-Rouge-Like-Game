// A big body PAINTED IN LAYERS: a body without its weapon and arms, and over it the weapon with both arms as a
// picture of its own that turns about the shoulder to the aim the rules lock. The first is the Brigand
// Quarrelmaster (game-plan/boss-cards/LA1-borderland-keep.md l.50, "Painted apart: the crossbow (aims on its own
// pivot at the shoulder); the crank handle (spins on its own)"; the lead's rulings of Dec 5, 2026, 4:02, 4:17,
// 4:27 and 4:34 AM MT). This file is the laying; what a body shows at a moment is its own file's (quarrelmaster.ts).
//
// THE ORDER, as ruled at 4:34 AM MT: the body, the bow, the hood. THE AIM, as the scene's builder says it (the
// item's `angle`: radians, atan2 of the way, 0 to the right, above 0 down the screen, NOT mirrored by `facing`):
// folded here for a body that looks left, so that every angle below is in the picture's own space, 0 toward his
// facing and above 0 down the screen.
//
// The numbers of the layers (the shoulder from the feet, its move in each body key, each layer's painted aim and
// mouth, where the level layer hands over to the layer painted for a steep aim down, how wide the easing is) are
// the part's: src/world/bodies/big/layers.json, written by the part's make-part.py from its measured files.
//
// It reads the item and the moment (`sink.now`) and changes nothing; it keeps no memory, so the same run gives
// the same pictures.
import type { WorldItem, WorldPainter, WorldSink } from '../../../contracts/world';
import { settingNumber } from '../../../data/index';
import { FLAG } from '../../index';
import { glassStands, holdEndAt, iceOverMark, iceTint, iceVeil, layIce, noteBody } from '../ice';
import { edgeAndShadow, hitLookOf, reducedHitTint } from '../plan';
import type { FrameBook } from '../regular';
import { SHADOW_FRAME } from '../regular';
import type { BigMoment, BigPose } from './big';
import { STRONGER_PICTURE, bigMomentOf, bigPoseAt, blowMoment, holds } from './big';
import type { BigBody } from './painter';
import { boxOf, deathSprayOf } from './painter';
import { hitPulseRgb } from './plan';
import { layShape } from './shape';
import layersJson from './layers.json';

export type LayeredPart = keyof typeof layersJson.parts;

/**
 * One layer of the weapon as it was painted: the aim it was painted at, and its mouth from the shoulder, in L.
 * `knuckleL`: the knuckle of its crank from the shoulder as painted, in L, where the layer holds a handle: the
 * joint of the handle's arm and its shaft. The handle turns about it, so it is this one point of the picture in
 * every place of the turn (the part's make-part.py and turn-crank.py).
 */
export interface BowLayer { readonly paintedRad: number; readonly mouthL: readonly number[]; readonly knuckleL?: readonly number[] | undefined }

/** The pictures of one form's weapon: its level layer, its layer of a steep aim down, the frames of one turn of its crank. */
export interface BowForm {
  readonly level: BowLayer;
  readonly down: BowLayer;
  readonly crankTurn: readonly string[];
  /**
   * The frames of one turn of its crank on the layer of a steep aim down, where the part holds them. Absent:
   * the down layer is one picture and shows no turn.
   */
  readonly downTurn?: readonly string[] | undefined;
}

/** What layers.json keeps of a part (the part's make-part.py says each). */
export interface Layers {
  readonly pivotL: readonly number[];
  readonly keys: Readonly<Record<string, readonly number[]>>;
  readonly level: BowLayer;
  readonly down: BowLayer;
  readonly handOverRad: number;
  readonly easeRad: number;
  readonly restRad: number;
  readonly kickRad: number;
  readonly dipRad: number;
  readonly tipRad: number;
  readonly crankTurn: readonly string[];
  readonly downTurn?: readonly string[] | undefined;
  /** How far the weapon ever reaches from the shoulder, in L, whatever its angle and whichever its form. */
  readonly reachL: number;
  /** The weapon of the body's stronger form, where the part holds one: every other number is the plain form's. */
  readonly stronger?: BowForm | undefined;
}
export function layersOf(part: LayeredPart): Layers {
  return layersJson.parts[part];
}

/** The frames of the layers within a part (the part's make-part.py names them). */
export const DOWN_FRAME = 'bowdown-1';
/** The stronger form's layer of a steep aim down, and what its whole keys wear before the plain key's name. */
export const STRONGER_DOWN_FRAME = 'dreadbowdown-1';
export const STRONGER_KEY = 'dread';
/** Whether a frame of a layered part is of its stronger form's pictures: its own whole keys and layers, and their edges. */
export const isStrongerFrame = (name: string): boolean => name.startsWith(STRONGER_KEY) || name.startsWith(EDGE + STRONGER_KEY);
export const HOOD_FRAME = 'hood-1';
/** The body key the hood was cut from: the hood is laid over the bow on this key alone. */
export const BRACE_FRAME = 'brace-1';
const EDGE = 'edge-';

/** What a layered body shows at a moment. */
export interface Laid {
  /** The body's frame within the part. */
  readonly body: string;
  /**
   * The weapon over it: `rad`, the angle it is drawn at in the picture's own space; `turn`, how far the crank
   * has turned, in turns (its whole part is dropped); `of`, the aim whose picture it shows where that is not
   * `rad` (a kick lifts the bow off its locked aim and must not change the picture for those few ticks).
   * Absent: the key holds the weapon itself (a death, an opening), and nothing is laid over it.
   * `strong`: the weapon of the stronger form (Layers.stronger), where the part holds one.
   */
  readonly bow?: { readonly rad: number; readonly turn: number; readonly of?: number | undefined; readonly strong?: boolean | undefined } | undefined;
}

export interface LayeredBody extends BigBody {
  readonly layers: Layers;
  /** What it shows in the pose `pose` (bigPoseAt of its clips) with its aim at `aim`, in the picture's own space. */
  readonly lay: (pose: BigPose, at: BigMoment, aim: number, now: number) => Laid;
  /** The moment the clips are asked with, where the body reads a state otherwise than the item says it. */
  readonly momentOf?: ((at: BigMoment) => BigMoment) | undefined;
  /** The pose of a state the clips do not hold (a signature's own), or undefined. */
  readonly ownPose?: ((at: BigMoment, now: number) => BigPose | undefined) | undefined;
  /**
   * What is laid over the body's own item right after the body's own pictures, or nothing: a painter of the same
   * item, made once when the body's painter is (layeredPainter), from the same book and this body. It is asked on
   * every item, also where the body lays nothing; what it lays there is its own to say. The Quarrelmaster's alone
   * names one, the glint of his crank (./quarrelmaster.ts; the lead's ruling of Dec 7, 2026, 4:57 PM MT: "LayeredBody
   * gains an optional over, laid right after the bodys own item; layeredPainter calls it", so that the register's
   * line in ./index.ts is not touched). Not BigPose.over (./big.ts), which is a pose's word for a second picture.
   */
  readonly over?: ((frames: FrameBook, body: LayeredBody) => WorldPainter) | undefined;
}

const WHITE = 0xffffff;
const TURN = 2 * Math.PI;
const clamp = (v: number, lo: number, hi: number): number => Math.min(Math.max(v, lo), hi);
/** An angle brought into (-pi, pi]. */
function wrapped(a: number): number {
  const w = a - TURN * Math.floor((a + Math.PI) / TURN);
  return w <= -Math.PI ? w + TURN : w > Math.PI ? w - TURN : w;
}
/** A point turned by `a` in a space whose y runs down: above 0 turns the way of x toward the way of y. */
function turned(p: readonly number[], a: number): readonly [number, number] {
  const c = Math.cos(a), s = Math.sin(a), x = p[0] ?? 0, y = p[1] ?? 0;
  return [x * c - y * s, x * s + y * c];
}

/**
 * How far past straight up and straight down the bow still turns before it stops.
 * The lead's line of Dec 5, 2026, 4:17 AM MT, (a): "at an aim straight up or down he keeps the facing he had,
 * flips only past a named margin". The facing is the scene's (the item's `facing`), and the scene turns a body
 * only once its way leans sideways by the data's `facing_flip_deadzone` of its length (src/scenes/level/
 * bodies.ts, facingDeadShare): that share IS the named margin. Inside it the aim lies past straight up or
 * down while he still looks the way he did, and the bow follows it there; an aim farther behind him (the turn
 * the scene still holds back by its hold between two turns) stops at the margin.
 */
export function aimMarginRad(): number {
  return Math.asin(clamp(settingNumber('facing_flip_deadzone'), 0, 1));
}

/** The item's aim in the picture's own space: folded for a body that looks left, stopped at the margin behind him. */
export function aimOf(angle: number, facing: number, margin: number): number {
  const local = wrapped(facing < 0 ? Math.PI - angle : angle);
  return clamp(local, -Math.PI / 2 - margin, Math.PI / 2 + margin);
}

/**
 * Which picture of the weapon an aim shows, turned how far from its painting, and moved by how much, in L of the picture's own space.
 * `first`: the same layer as it was painted, which a book that does not hold `frame` shows (a pack made before
 * the layer's turn was cut shows the layer still, never a body without its bow). `steep`: the layer of a steep aim down.
 */
export interface BowLay {
  readonly frame: string; readonly first: string; readonly steep: boolean; readonly rot: number; readonly dx: number; readonly dy: number; readonly mouth: readonly [number, number];
  /** Where the knuckle of the crank lies from the shoulder at this aim, in L, where the layer shown says one: moved through the hand-over with the layer, as the mouth is. */
  readonly knuckle?: readonly [number, number] | undefined;
}

/** The picture of a crank's turn at `turn` turns (its whole part dropped), or undefined where no turn is held. */
function turnFrame(frames: readonly string[] | undefined, turn: number): string | undefined {
  if (!frames || frames.length === 0) return undefined;
  const n = frames.length, at = Math.floor((turn - Math.floor(turn)) * n);
  return frames[clamp(at, 0, n - 1)];
}

/**
 * The weapon's picture at the aim `rad` (the lead's rulings of 4:27 and 4:34 AM MT): the level layer from the
 * hand-over up to straight up; past the hand-over, down the screen, the layer painted for a steep aim down. AT
 * the hand-over the down layer is laid moved so that its mouth lies where the level layer's mouth lies, and
 * the move fades evenly to nothing over `easeRad`, so no pop is seen where the pictures change.
 * (b) of the lead's line of 4:17 AM MT ("a hand-over is not crossed back and forth in consecutive steps") holds
 * by what the rules give: an aim is LOCKED at a tell and stands through its strike and its recovery, and at
 * rest the bow is held low at one angle whatever the aim, so the hand-over is crossed once in a swing; and a
 * kick off a locked aim keeps the picture of that aim (`of`), so it crosses nothing.
 * `mouth`: where the mouth lies from the shoulder, in L.
 */
export function bowAt(l: Layers, rad: number, turn: number, of: number = rad, strong = false): BowLay {
  // the stronger form's weapon, where the part holds one: its own pictures, the plain form's hand-over and ease
  const form: BowForm = strong && l.stronger ? l.stronger : l, steep = form === l ? DOWN_FRAME : STRONGER_DOWN_FRAME;
  if (of <= l.handOverRad) {
    const frame = turnFrame(form.crankTurn, turn) ?? steep;
    return { frame, first: form.crankTurn[0] ?? steep, steep: false, rot: rad - form.level.paintedRad, dx: 0, dy: 0, mouth: turned(form.level.mouthL, rad - form.level.paintedRad), knuckle: form.level.knuckleL && turned(form.level.knuckleL, rad - form.level.paintedRad) };
  }
  const levelMouth = turned(form.level.mouthL, l.handOverRad - form.level.paintedRad);
  const downMouth = turned(form.down.mouthL, l.handOverRad - form.down.paintedRad);
  const left = l.easeRad > 0 ? clamp(1 - (rad - l.handOverRad) / l.easeRad, 0, 1) : 0;
  const dx = (levelMouth[0] - downMouth[0]) * left, dy = (levelMouth[1] - downMouth[1]) * left;
  const mouth = turned(form.down.mouthL, rad - form.down.paintedRad);
  // the down layer's own turn, where the part holds one: the handle goes round on it as on the level layer
  const knuckle = form.down.knuckleL && turned(form.down.knuckleL, rad - form.down.paintedRad);
  return { frame: turnFrame(form.downTurn, turn) ?? steep, first: steep, steep: true, rot: rad - form.down.paintedRad, dx, dy, mouth: [mouth[0] + dx, mouth[1] + dy], knuckle: knuckle && [knuckle[0] + dx, knuckle[1] + dy] };
}

/**
 * What a layered body's stronger form shows where its plain form shows `laid` (the item's picture is the
 * stronger form's, STRONGER_PICTURE): the same body key under the stronger form's weapon; a whole key (no
 * weapon is laid over it) is the stronger form's own key of the same clip and number (STRONGER_KEY before its
 * name). Frame by frame, a picture the book does not hold is the plain form's ("A painter that has no further
 * picture of a body draws its first", src/contracts/world.ts, WorldItem.picture): a pack made before the
 * stronger form was painted shows the plain form whole, never a body without its bow.
 */
export function strongerLaid(laid: Laid, l: Layers, held: (frame: string) => boolean): Laid {
  if (!l.stronger) return laid;
  if (!laid.bow) return held(STRONGER_KEY + laid.body) ? { body: STRONGER_KEY + laid.body } : laid;
  const bow = bowAt(l, laid.bow.rad, laid.bow.turn, laid.bow.of, true);
  return held(bow.frame) || held(bow.first) ? { body: laid.body, bow: { ...laid.bow, strong: true } } : laid;
}

/** The shoulder of a body key from the feet, in L of the picture's own space: the braced stance's, moved by the key's own. */
export function shoulderOf(l: Layers, key: string): readonly [number, number] {
  const move = l.keys[key];
  return [(l.pivotL[0] ?? 0) + (move?.[0] ?? 0), (l.pivotL[1] ?? 0) + (move?.[1] ?? 0)];
}

/** The pose of a layered body at a moment: its own state's where it has one, else its clips'; through the hitstop of a death the pose of the tick it died. */
export function layeredPoseAt(body: LayeredBody, at: BigMoment, now: number): BigPose {
  const asked = body.momentOf ? body.momentOf(at) : at;
  if (asked.deadAt !== undefined && now - asked.deadAt < body.clips.times.deathHitstop) {
    // by the word its living item last said where the dead item says one (./big.ts, blowMoment)
    const alive = blowMoment(asked);
    return body.ownPose?.(alive, asked.deadAt) ?? bigPoseAt(body.clips, alive, asked.deadAt);
  }
  if (asked.deadAt === undefined) {
    // held by the rules (./big.ts, `holds`): a pose of its own reads no hit and the whole tick, as the clips' poses do
    const own = holds(asked) ? body.ownPose?.({ ...asked, hitAt: undefined }, Math.floor(now)) : body.ownPose?.(asked, now);
    if (own) return own;
  }
  return bigPoseAt(body.clips, asked, now);
}

/**
 * The tick the layers are laid by: through the hitstop of a death the tick it died, as its pose is (layeredPoseAt,
 * above): the freeze is the picture of the tick it died, the weapon in it. A layer that reads the clock of a state
 * (./quarrelmaster.ts, the kick of each bolt of a Tracking Burst, from `stateSince`, which the dead item keeps)
 * would else go on playing through the freeze. Held by tests/world/bodies/big/dead-aim.test.ts.
 */
export function layClock(body: LayeredBody, at: BigMoment, now: number): number {
  return at.deadAt !== undefined && now - at.deadAt < body.clips.times.deathHitstop ? at.deadAt : now;
}

/**
 * The painter of a layered body: the shadow, the body's key and its dark edge, the weapon and its dark edge,
 * the hood, the flash of a hit over body and weapon, as bigPainter lays a whole key (painter.ts); and after them
 * what the body names as its `over`, where it names one.
 */
export function layeredPainter(body: LayeredBody, frames: FrameBook, moment: (item: WorldItem) => BigMoment = (item) => bigMomentOf(item, FLAG.open, FLAG.stunned)): WorldPainter {
  const look = edgeAndShadow(), tint = reducedHitTint(), pulse = hitPulseRgb(), margin = aimMarginRad(), l = body.layers;
  const spray = deathSprayOf(body, frames);
  const own = (item: WorldItem, sink: WorldSink): void => {
    const at = moment(item), now = sink.now ?? 0;
    const pose = layeredPoseAt(body, at, now);
    if (pose.alpha <= 0) return;
    const plain = body.lay(pose, at, aimOf(item.angle, item.facing, margin), layClock(body, at, now));
    const laid = at.picture === STRONGER_PICTURE ? strongerLaid(plain, l, (name) => !!frames(`${body.part}/${name}`)) : plain;
    const f = frames(`${body.part}/${laid.body}`);
    if (!f) return;
    const scale = body.radiusL > 0 && item.size > 0 ? item.size / body.radiusL : 1;
    const gone = (item.flags & FLAG.untargetable) !== 0 ? look.contourAlpha : 1;
    const alpha = pose.alpha * gone;
    const shadow = frames(SHADOW_FRAME);
    if (shadow) {
      sink.picture(SHADOW_FRAME, item.x, item.y, shadow.wL * body.shadowShare * scale, shadow.hL * body.shadowShare * scale, 0, look.shadowRgb, look.shadowAlpha * alpha, shadow.ax, shadow.ay);
    }
    // the height alone takes the squash, about the feet; the lean turns the picture about the feet
    const tall = 1 + pose.squash, rot = pose.tilt * item.facing;
    // HELD IN THE PAINTED ICE, HE STANDS IN IT, as bigPainter stands a body (./painter.ts, `within`, with its
    // reasons and its reading of the bit; the lead's gp244 of Dec 13, 2026): the ice's half under him here, after
    // his shadow, round the box of his body's own key; the veil and the ice's other half below. On a book that
    // holds no piece of the ice nothing is laid here and the scene's `frozen` item lays the crystal whole.
    // Before Dec 13, 2026 no ice was laid here (tests/world/bodies/big/giants-in-ice.test.ts). A working look
    // until the look sample. To undo: `within` false.
    const [cx, cy, w, h] = boxOf(f, item, scale, tall);
    const stunned = (item.flags & FLAG.stunned) !== 0;
    const within = stunned && item.deadAt === undefined && glassStands(frames);
    const aft = item.facing < 0 ? 1 : -1;
    const end = within ? holdEndAt(item.heldSince, item.heldUntil, now, (item.flags & FLAG.reduceMotion) !== 0) : null;
    if (within) layIce(sink, cx, cy, w, h, item.id, alpha, 'under', frames, aft, end);
    const lays: { name: string; x: number; y: number; rot: number; tall: number; f: NonNullable<ReturnType<FrameBook>> }[] = [];
    const put = (name: string, x: number, y: number, r: number, high: number, shaped: boolean): void => {
      const g = frames(`${body.part}/${name}`);
      if (!g) return;
      // a key of his own shape that holds its dark edge is drawn, held in the painted ice, in the ice's colour (./painter.ts, inIce)
      sink.picture(`${body.part}/${name}`, x, y, g.wL * scale * item.facing, g.hL * scale * high, r, shaped && within && g.baked === true ? iceTint() : WHITE, alpha, g.ax, g.ay);
      if (shaped) lays.push({ name, x, y, rot: r, tall: high, f: g });
    };
    put(laid.body, item.x, item.y, rot, tall, true);
    put(EDGE + laid.body, item.x, item.y, rot, tall, false);
    if (laid.bow) {
      const bow = bowAt(l, laid.bow.rad, laid.bow.turn, laid.bow.of, laid.bow.strong === true);
      // The shoulder: from the feet as the key stands, lowered or raised by the squash with the body and leaned
      // about the feet with the body. The bow hangs on it by its own anchor and turns about it to its angle:
      // it takes neither the squash nor the lean, so that it points where the rules' lines go.
      const s = shoulderOf(l, laid.body);
      const [sx, sy] = turned([(s[0] + bow.dx) * scale, (s[1] + bow.dy) * scale * tall], pose.tilt);
      const x = item.x + sx * item.facing, y = item.y + sy, r = bow.rot * item.facing;
      // a book that does not hold this place of the layer's turn shows the layer as it was painted
      const shown = frames(`${body.part}/${bow.frame}`) ? bow.frame : bow.first;
      put(shown, x, y, r, 1, true);
      put(EDGE + shown, x, y, r, 1, false);
      // the hood over the bow, where the body is the key it was cut from and the bow is the level layer; it
      // lies inside the body's own shape, so the flash needs no shape of it
      if (laid.body === BRACE_FRAME && !bow.steep) {
        put(HOOD_FRAME, item.x, item.y, rot, tall, false);
        put(EDGE + HOOD_FRAME, item.x, item.y, rot, tall, false);
      }
    }
    // The hit, as bigPainter lays it: the shape of the body and of the weapon in the pulse's colour (./plan.ts,
    // hitPulseRgb: the data's `HitFlash_rgb`), each made at the draw from
    // its own frame (shape.ts); under `reduced` the bodies' tint for the tint's own time; under `off` nothing.
    if ((item.flags & FLAG.flash) !== 0) {
      const hit = hitLookOf(sink.flashing);
      const shown = hit === 'white' || (hit === 'tint' && (at.hitAt === undefined || now - at.hitAt < tint.ticks));
      if (shown) for (const p of lays) layShape(sink, frames, body.part, p.name, p.f, (g) => [g.wL * scale * item.facing, g.hL * scale * p.tall], p.x, p.y, p.rot, hit === 'tint' ? tint.rgb : pulse, hit === 'tint' ? alpha * tint.alpha : alpha);
    }
    // the spray its death ends in, over the body, as bigPainter lays it (./painter.ts, deathSprayOf): about the body's own key
    if (spray) spray(item, sink, pose, f, scale, tall);
    // He tells the box of the key he stands in (ice.ts, noteBody), as bigPainter does and with its reasons: the
    // body's own key; stunned as before, `held`; on a book that holds the painted pieces free too, and `within`.
    // He says whether motion is on (noteBody, `moves`), as bigPainter does and with its reason: the scene's
    // `frozen` item shakes the ice of code it lays round this box only where he said so.
    if (stunned || glassStands(frames)) noteBody(sink, item.id, cx, cy, w, h, alpha, stunned, glassStands(frames), (item.flags & FLAG.reduceMotion) === 0);
    if (within) {
      // the veil on his own shape, the body's and the weapon's as a hit lays them (above), then the ice's other
      // half: as bigPainter lays both (./painter.ts, with its PICK of where the veil lies)
      const overMark = glassStands(frames) && iceOverMark(sink, frames, cx, cy, w, h, item.id);
      const veil = iceVeil(frames, overMark);
      for (const p of lays) {
        if (p.f.baked !== true) layShape(sink, frames, body.part, p.name, p.f, (g) => [g.wL * scale * item.facing, g.hL * scale * p.tall], p.x, p.y, p.rot, veil.rgb, veil.alpha * alpha);
        else if (overMark) sink.picture(`${body.part}/${p.name}`, p.x, p.y, p.f.wL * scale * item.facing, p.f.hL * scale * p.tall, p.rot, iceTint(), veil.alpha * alpha, p.f.ax, p.f.ay, true);
      }
      layIce(sink, cx, cy, w, h, item.id, alpha, 'over', frames, aft, end);
    }
  };
  // what the body lays over its own item (LayeredBody.over): made once here, asked after the body's own pictures
  if (!body.over) return own;
  const over = body.over(frames, body);
  return (item: WorldItem, sink: WorldSink): void => { own(item, sink); over(item, sink); };
}

/**
 * The bow's mouth from the feet at an aim, in L of the picture's own space, in the braced stance: what the
 * effects' painter is told (the lead's ruling of 4:17 AM MT: "the bolt leaves by a release point measured from
 * the cut key").
 */
export function mouthOf(l: Layers, rad: number, strong = false): readonly [number, number] {
  const s = shoulderOf(l, BRACE_FRAME), m = bowAt(l, rad, 0, rad, strong).mouth;
  return [s[0] + m[0], s[1] + m[1]];
}

/**
 * The knuckle of the crank in the picture for an item, where the painter lays the weapon over it: what the
 * effects' painter is told for the glint of the Crank Wind (its sheet's row, assets-src/fx-crank/faults/
 * crank-glint.txt: "the knuckle's place told beside the bolt's mouth"; the lead's yes of Dec 7, 2026, 3:19 PM MT).
 * Reckoned as layeredPainter lays the weapon: the shoulder of the body's key from the feet, lowered or raised by
 * the squash and leaned about the feet with the body; the weapon hung on it, turned to its angle and mirrored
 * with his facing, at the item's size. Undefined where no weapon is laid (a death, an opening: the key holds
 * the weapon itself), where the body is not drawn, and where the layer shown says no knuckle.
 */
export function knuckleOf(body: LayeredBody, item: WorldItem, now: number, frames: FrameBook, moment: (item: WorldItem) => BigMoment = (it) => bigMomentOf(it, FLAG.open, FLAG.stunned)): readonly [number, number] | undefined {
  const l = body.layers, at = moment(item);
  const pose = layeredPoseAt(body, at, now);
  if (pose.alpha <= 0) return undefined;
  const plain = body.lay(pose, at, aimOf(item.angle, item.facing, aimMarginRad()), layClock(body, at, now));
  const laid = at.picture === STRONGER_PICTURE ? strongerLaid(plain, l, (name) => !!frames(`${body.part}/${name}`)) : plain;
  if (!laid.bow || !frames(`${body.part}/${laid.body}`)) return undefined;
  const bow = bowAt(l, laid.bow.rad, laid.bow.turn, laid.bow.of, laid.bow.strong === true);
  if (!bow.knuckle || !(frames(`${body.part}/${bow.frame}`) ?? frames(`${body.part}/${bow.first}`))) return undefined;
  const scale = body.radiusL > 0 && item.size > 0 ? item.size / body.radiusL : 1;
  // the weapon's anchor, as the painter lays it: the shoulder, moved by the hand-over's move, takes the squash and
  // the lean with the body; the weapon turns about it by its own angle and takes neither
  const s = shoulderOf(l, laid.body);
  const [sx, sy] = turned([(s[0] + bow.dx) * scale, (s[1] + bow.dy) * scale * (1 + pose.squash)], pose.tilt);
  return [item.x + (sx + (bow.knuckle[0] - bow.dx) * scale) * item.facing, item.y + sy + (bow.knuckle[1] - bow.dy) * scale];
}

/**
 * How high a layered body is ever drawn above its ground point, in L at its radius of the data: its shoulder
 * as far from the feet as its farthest key has it, stretched by the whole squash limit (a lean about the feet
 * lifts it no higher than that length), and above it the weapon's farthest reach from the shoulder (`reachL`
 * of layers.json: the farthest painted pixel of any picture of the weapon, with its edge, from its anchor),
 * whatever the angle; or the highest key as its frames stand, where that is higher (`keysTopL`, top.ts).
 */
export function layeredTopL(l: Layers, keysTopL: number, squashShare: number): number {
  let far = 0;
  for (const key of ['', ...Object.keys(l.keys)]) {
    const s = shoulderOf(l, key);
    far = Math.max(far, Math.hypot(s[0], s[1]));
  }
  return Math.max(far * (1 + squashShare) + l.reachL, keysTopL);
}
