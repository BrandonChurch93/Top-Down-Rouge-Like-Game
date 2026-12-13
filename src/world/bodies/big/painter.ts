// The painter of a big painted body: its contact shadow, the key of its moment, the outline pair over it (and a
// second key with its own edge where the pose names one, BigPose.over), the
// flash of a hit, as /root/bodies_builder's painter of a regular lays them (src/world/bodies/regular.ts). It
// reads the item and the moment (`sink.now`) and changes nothing; it keeps no memory, so the same run gives the
// same pictures.
import type { WorldItem, WorldPainter, WorldSink } from '../../../contracts/world';
import { settingNumber } from '../../../data/index';
// the spray is read from the effects' file of its own, never from their index: the index reads the bodies' list,
// which the door reads after this folder, and the built page then stops at its start (tests/world/bodies/big/ring.test.ts)
import { bigDeathSpray } from '../../effects/big';
import { FLAG } from '../../index';
import { glassStands, holdEndAt, iceOverMark, iceTint, iceVeil, layIce, noteBody } from '../ice';
import { edgeAndShadow, hitLookOf, reducedHitTint } from '../plan';
import type { FrameBook } from '../regular';
import { SHADOW_FRAME } from '../regular';
import type { BigClips, BigMoment, BigPose } from './big';
import { bigMomentOf, bigPoseAt, deathSprayShare } from './big';
import { hitPulseRgb } from './plan';
import { layShape } from './shape';

export interface BigBody {
  /** The body's id in the data, the item's `look`. */
  readonly id: string;
  /** The part of the sheets that holds its keys: frames are `<part>/<clip>-<n>`, `<part>/edge-...` and, in a pack that still stores a key's white shape, `<part>/flash-...` (shape.ts). */
  readonly part: string;
  readonly clips: BigClips;
  /** The radius the keys were painted for, in L: a body the rules made larger is drawn larger by the same share. */
  readonly radiusL: number;
  /** The share of the shared shadow's frame it wears. */
  readonly shadowShare: number;
  /**
   * The pose of a moment, where the body's clips alone do not say it (./badger.ts: a pose that stands on a key
   * of another clip, the throws of a Keg Lob). Absent: `bigPoseAt` of its clips.
   */
  readonly poseAt?: ((at: BigMoment, now: number) => BigPose) | undefined;
  /**
   * What the body holds behind it, of a book of frames (./fox.ts: the Fox's loose coins): laid after the shadow
   * and before every key, wherever the body is painted. `shadow` is the name of the shared shadow's frame in
   * that book, told here so that a body's file need not load the regular bodies' to know it. Absent: nothing.
   * A painter given a `behind` of its own (./carried.ts) lays that one instead.
   */
  readonly behind?: ((frames: FrameBook, shadow: string) => Behind) | undefined;
  /**
   * What the body holds before it, of a book of frames (./fox.ts: the near coins of the ring of the Fox's death):
   * laid after every key of the body, its edges and the shapes of a hit, and under the spray of its death, wherever
   * the body is painted. Absent: nothing. A painter given a `behind` of its own still lays the body's own `before`.
   */
  readonly before?: ((frames: FrameBook, shadow: string) => Behind) | undefined;
  /**
   * Its death ends in the spray the effects painter painted (src/world/effects/big.ts, bigDeathSpray: dark red,
   * or grit for a body of stone and with blood off). Said by the body's own file with the line of its card.
   * Absent: none; the cards of the other lands name other elements (sap, venom mist, sand, sparks), which are
   * not painted.
   */
  readonly spray?: boolean | undefined;
}

const WHITE = 0xffffff;
/** The clip a falling body's pose names (./big.ts, bigPoseAt): the freeze of the blow names another. */
const DEATH = 'death';

/**
 * The side a body is drawn to. A pose that says `away` (BigPose.away) is laid to the side AWAY from the item's
 * aim (src/contracts/world.ts, `angle`: "the aim of the body's act ... not mirrored by `facing`") where the aim
 * leans to a side by the data's `enemy_mirror_deadzone_share` and more, the share by which the scene itself
 * turns a body to its aim (src/scenes/level/bodies.ts, aimSide; game-plan/ENEMIES-behaviours.md l.618: "0.10 of
 * horizontal travel relative to total travel; inside it retain last clear side"). Inside that share the scene
 * turned nothing, so the item's side is the one the body had, and it is kept. Every other pose: the item's side.
 * PICK, mine by RULE 24 (O1840, read at play Dec 10, 2026; the card names the aim "backward" and "behind the
 * cart" and names no side of the picture): the side is read from the AIM and not from the way the body goes,
 * which no word of the item says and no painter remembers; l.618 itself orders "Use the locked attack vector to
 * place the weapon or spell release, not the last direction input". Where the body goes nearly straight up or
 * down the screen with the knight behind it on the side it leans to, it is drawn leaning the other way for the
 * wind-up and the strike: the throw is then still drawn at the knight. To undo: `away` off in ./fox.ts.
 */
export function drawnSide(item: { readonly angle: number; readonly facing: 1 | -1 }, away: boolean | undefined): 1 | -1 {
  if (away !== true) return item.facing;
  const lean = Math.cos(item.angle);
  if (Math.abs(lean) < DEAD_SHARE()) return item.facing;
  return lean < 0 ? 1 : -1;
}
let deadShare: number | undefined;
const DEAD_SHARE = (): number => (deadShare ??= settingNumber('enemy_mirror_deadzone_share'));

/**
 * What a body lays BEHIND its key, over its shadow: a thing it holds that is painted apart and drawn by code
 * (./carried.ts: the Warchief's standard in his fist). It is handed the pose as it is shown (the plain form's
 * key where the book holds no further picture), the body's scale and its strength.
 */
export type Behind = (item: WorldItem, sink: WorldSink, pose: BigPose, scale: number, alpha: number) => void;

/**
 * The painter. `frames` answers a frame's size and anchor (the sheets' `frameInfo`); `moment`, where given,
 * says the body's moment in place of the item's own words (a dev page that reads the rules' state; a test);
 * `behind`, where given, lays what the body holds behind it; where not, the body's own (BigBody.behind).
 */
export function bigPainter(body: BigBody, frames: FrameBook, moment: (item: WorldItem) => BigMoment = (item) => bigMomentOf(item, FLAG.open, FLAG.stunned), behind?: Behind): WorldPainter {
  const look = edgeAndShadow(), tint = reducedHitTint(), pulse = hitPulseRgb();
  const back = behind ?? body.behind?.(frames, SHADOW_FRAME);
  const front = body.before?.(frames, SHADOW_FRAME);
  const spray = deathSprayOf(body, frames);
  return (given: WorldItem, sink: WorldSink): void => {
    const at = moment(given), now = sink.now ?? 0;
    const asked = body.poseAt ? body.poseAt(at, now) : bigPoseAt(body.clips, at, now);
    if (asked.alpha <= 0) return;
    // the side it is drawn to (drawnSide): the item's own, but for a pose laid away from its aim; all that is
    // laid below, the keys, their edges, the shapes of a hit and the box of a hold, is laid on that one side
    const side = drawnSide(given, asked.away);
    const item = side === given.facing ? given : { ...given, facing: side };
    // a further picture the book does not hold is the plain form's, frame by frame (BigPose.plain)
    const pose = asked.plain !== undefined && !frames(`${body.part}/${asked.frame}`) ? { ...asked, frame: asked.plain } : asked;
    const f = frames(`${body.part}/${pose.frame}`);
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
    const ease = pose.ease, under = ease ? frames(`${body.part}/${ease.frame}`) : undefined;
    // A second layer over the first (BigPose.over): hung on the same feet and moved down the picture's own space,
    // so squashed and leaned about the feet with the key under it.
    const over = pose.over, top = over ? frames(`${body.part}/${over.frame}`) : undefined;
    const down = over ? over.dy * scale * tall : 0;
    // THE BOX OF THE KEY IT STANDS IN (boxOf, below), which the ice is laid round and which is told at the end
    let [cx, cy, w, h] = boxOf(f, item, scale, tall);
    if (over && top) {
      // two layers: the one box that holds both keys
      const [ux, uy, uw, uh] = boxOf(top, item, scale, tall);
      const x0 = Math.min(cx - w / 2, ux - uw / 2), x1 = Math.max(cx + w / 2, ux + uw / 2);
      const y0 = Math.min(cy - h / 2, uy + down - uh / 2), y1 = Math.max(cy + h / 2, uy + down + uh / 2);
      [cx, cy, w, h] = [(x0 + x1) / 2, (y0 + y1) / 2, x1 - x0, y1 - y0];
    }
    if (ease && under) {
      // through an ease: the one box that holds the key before and this pose's key
      const [ux, uy, uw, uh] = boxOf(under, item, scale, 1 + ease.squash);
      const x0 = Math.min(cx - w / 2, ux - uw / 2), x1 = Math.max(cx + w / 2, ux + uw / 2);
      const y0 = Math.min(cy - h / 2, uy - uh / 2), y1 = Math.max(cy + h / 2, uy + uh / 2);
      [cx, cy, w, h] = [(x0 + x1) / 2, (y0 + y1) / 2, x1 - x0, y1 - y0];
    }
    // HELD IN THE PAINTED ICE, IT STANDS IN IT (../ice.ts l.22 to l.30: "a cluster BEHIND the body, seen through; the
    // body under the pale wash of its own shape (the veil, on every held body); one or two thin panes before its
    // sides, never over the face; an uneven row of three shards before its feet"; the lead's gp244 of Dec 13, 2026:
    // "the painted ice laid whole over a giant or a boss, cluster before him and no veil, stands against a written
    // ruling"), as the bodies' painter stands a regular (../regular.ts, `within`) and ./elite.ts a named elite:
    // the ice's half under it here, after its shadow and under all that is its own; then the veil and the ice's
    // other half, below. Round the box of the key it stands in, the first pane on the side its back is on, and in
    // a long hold's last ordinary Freeze's length as its telling says (ice.ts, holdEndAt: the item's `heldSince`
    // and `heldUntil`, and its bit of Reduce Motion).
    // HELD: the bit of a stun on a living body's item. No rule but the weapons' Freeze writes a hold on a giant
    // or a boss (READ on Dec 13, 2026: Enemy.stunUntil is written by the two Freezes of src/sim/weapons/frame.ts
    // and, beside them, on a HELPER alone, src/sim/boss/lords/frame.ts, cutHelper, and src/sim/boss/
    // bombardier-la4.ts; no body drawn here is of that form; a Wall Stun is a phase of the fight and writes none),
    // as the bodies' painter reads the bit of every form but a helper's (../regular.ts, frozenOf: "A dead body is
    // not frozen.").
    // THE ICE OF CODE STAYS (gp244: "The code ice stays as ice.ts l.20 writes it (a body with no rim wears the whole
    // crystal)"): on a book that holds no piece of the ice nothing is laid here, and the scene's `frozen` item
    // right after the body lays the crystal whole round the box told below.
    // Before Dec 13, 2026 no ice was laid here on either book: the scene's item laid the painted pieces WHOLE over
    // the body, the cluster before it and no veil on it (tests/world/bodies/big/giants-in-ice.test.ts).
    // A working look until the look sample. To undo: `within` false.
    const stunned = (item.flags & FLAG.stunned) !== 0;
    const within = stunned && item.deadAt === undefined && glassStands(frames);
    const aft = item.facing < 0 ? 1 : -1;
    const end = within ? holdEndAt(item.heldSince, item.heldUntil, now, (item.flags & FLAG.reduceMotion) !== 0) : null;
    if (within) layIce(sink, cx, cy, w, h, item.id, alpha, 'under', frames, aft, end);
    if (back) back(item, sink, pose, scale, alpha);
    // THE EASE OUT OF THE OPENING'S KEY (BigPose.ease; ./big.ts, BigClips.openEase): the key before and its edge
    // WHOLE beneath, as it was last drawn, so that the body stays solid and no ground shows through it; this
    // pose's own key and edge over it at the grown share. A book that holds no picture of the key before shows
    // the pose's key whole, as built. It reads no word of the player's Flashing and no bit of Reduce Motion: an
    // ease of colour is neither a flash nor a motion (game-plan/GAME-PLAN-settings.md l.36 and its section 2,
    // whose calm forms are themselves fades; game-plan/ENEMIES-animation.md l.102: "Body keys ... still play").
    if (ease && under) {
      const was = 1 + ease.squash, turned = ease.tilt * item.facing;
      sink.picture(`${body.part}/${ease.frame}`, item.x, item.y, under.wL * scale * item.facing, under.hL * scale * was, turned, WHITE, alpha, under.ax, under.ay);
      const rim = frames(`${body.part}/edge-${ease.frame}`);
      if (rim) sink.picture(`${body.part}/edge-${ease.frame}`, item.x, item.y, rim.wL * scale * item.facing, rim.hL * scale * was, turned, WHITE, alpha, rim.ax, rim.ay);
    }
    const own = ease && under ? alpha * ease.grown : alpha;
    // A KEY THAT HOLDS ITS DARK EDGE is drawn, held in the painted ice, in the ice's colour and wears no veil
    // (../regular.ts, THE VEIL OF A BAKED BODY, the lead's ruling of Dec 6, 2026, 6:58 AM MT: "the veil laid so that
    // the edge stays dark"; FrameFacts.baked, the sheets' word of the frame). No part drawn here is baked on Dec
    // 13, 2026; one baked later keeps its edge.
    const inIce = (g: { readonly baked?: boolean }): number => (within && g.baked === true ? iceTint() : WHITE);
    sink.picture(`${body.part}/${pose.frame}`, item.x, item.y, f.wL * scale * item.facing, f.hL * scale * tall, rot, inIce(f), own, f.ax, f.ay);
    const edge = frames(`${body.part}/edge-${pose.frame}`);
    if (edge) sink.picture(`${body.part}/edge-${pose.frame}`, item.x, item.y, edge.wL * scale * item.facing, edge.hL * scale * tall, rot, WHITE, own, edge.ax, edge.ay);
    // The second layer over the first (BigPose.over, above): its key and its dark edge.
    const ox = item.x - down * Math.sin(pose.tilt) * item.facing, oy = item.y + down * Math.cos(pose.tilt);
    if (over && top) {
      sink.picture(`${body.part}/${over.frame}`, ox, oy, top.wL * scale * item.facing, top.hL * scale * tall, rot, inIce(top), alpha, top.ax, top.ay);
      const rim = frames(`${body.part}/edge-${over.frame}`);
      if (rim) sink.picture(`${body.part}/edge-${over.frame}`, ox, oy, rim.wL * scale * item.facing, rim.hL * scale * tall, rot, WHITE, alpha, rim.ax, rim.ay);
    }
    // The hit, as the bodies' painter lays it (src/world/bodies/plan.ts, hitLookOf, reducedHitTint): the key's whole
    // shape in the pulse's colour (./plan.ts, hitPulseRgb: the data's `HitFlash_rgb`, addendum 047, typed nowhere
    // here); under the player's `flashing` (sink.flashing) `reduced` the bodies' tint in its place, for the
    // tint's own time from the hit where the moment gives the hit's tick, else for the flag's length; under
    // `off` nothing, whatever the flag says. The shape is the key's own, made at the draw where the sink has the
    // word (shape.ts, layShape; the contract's WorldSink.shapeOf): no second picture of the key is asked of the sheets.
    if ((item.flags & FLAG.flash) !== 0) {
      const hit = hitLookOf(sink.flashing);
      const shown = hit === 'white' || (hit === 'tint' && (at.hitAt === undefined || now - at.hitAt < tint.ticks));
      if (shown) {
        // through an ease (BigPose.ease) every key shown wears the shape at the strength the key is shown at: the
        // key before whole, this pose's key at its grown share (the scene's dead item keeps the hit's bit for the
        // flash's own life: src/scenes/level/model.ts, layDead)
        if (ease && under) layShape(sink, frames, body.part, ease.frame, under, (p) => [p.wL * scale * item.facing, p.hL * scale * (1 + ease.squash)], item.x, item.y, ease.tilt * item.facing, hit === 'tint' ? tint.rgb : pulse, hit === 'tint' ? alpha * tint.alpha : alpha);
        layShape(sink, frames, body.part, pose.frame, f, (p) => [p.wL * scale * item.facing, p.hL * scale * tall], item.x, item.y, rot, hit === 'tint' ? tint.rgb : pulse, hit === 'tint' ? own * tint.alpha : own);
        if (over && top) layShape(sink, frames, body.part, over.frame, top, (p) => [p.wL * scale * item.facing, p.hL * scale * tall], ox, oy, rot, hit === 'tint' ? tint.rgb : pulse, hit === 'tint' ? alpha * tint.alpha : alpha);
      }
    }
    // what the body holds before it (BigBody.before), over its keys
    if (front) front(item, sink, pose, scale, alpha);
    // the spray its death ends in (deathSprayOf below), over the body
    if (spray) spray(item, sink, pose, f, scale, tall);
    // IT TELLS THE BOX OF THE KEY IT STANDS IN (src/world/bodies/ice.ts, noteBody). Stunned, as before, `held`:
    // the scene's `frozen` item right after it finds the body it is of, and lays the ice of code whole round this
    // box where none was laid here. On a book that holds the painted pieces, FREE too and `within` (this painter
    // stands a held body IN its ice): the scene's `thawed` item (ice.ts, thawMarkOf) lays the thaw round this box
    // and, under Reduce Motion, fades the half that stood over the body alone (noteBody: "what stood behind the
    // body would step before it"); a body told free is to the `frozen` item as one no painter told of.
    // On a book of code a free body tells nothing, as before Dec 13, 2026: its thaw falls round the disc of the
    // item (ice.ts, thawMarkOf, the bodies builder's PICK, "a body whose painter tells a held body alone"; the
    // thaw under the ice of code is not this seat's to move: floor reader 2, Dec 13, 2026, 7:31 AM MT).
    // IT SAYS WHETHER MOTION IS ON (noteBody, `moves`: the bit reduceMotion read off its own item and found clear;
    // src/contracts/world.ts, WorldFlags, reduceMotion: "on a held living body's item ... A painter reads it and
    // stills what it moves"), as the bodies' painter of a regular says it: the scene's `frozen` item wears no such
    // bit and shakes the ice of code it lays round this box, in a long hold's telling, only where this painter
    // said so (ice.ts, frozenMarkOf). Until Dec 13, 2026 it said nothing and that ice told its end by the still
    // change with the option off too (tests/world/bodies/big/giants-code-ice-end.test.ts).
    if (stunned || glassStands(frames)) noteBody(sink, item.id, cx, cy, w, h, alpha, stunned, glassStands(frames), (item.flags & FLAG.reduceMotion) === 0);
    if (within) {
      // The veil on its own shape: the shape of every key it shows, as a hit lays it (above), at the wash's
      // strength, whole over a danger mark where the cluster gives way (ice.ts, iceVeil, iceOverMark). A key that
      // holds its edge wears the ice's colour in the veil's place (above) and, over a danger mark alone, is laid
      // once more there, added (../regular.ts, THE FIFTH WAY). An ease is a dead body's (./big.ts, BigPose.ease)
      // and a dead body wears no ice: no key before is shown here.
      // PICK (ice.ts names "the body under the pale wash of its own shape"; no line says where the wash lies
      // against what a body carries): the veil is laid after all that is the body's own, what it holds before
      // it too, and on the shape of its keys alone; what it carries behind or before it (BigBody.behind, before)
      // wears none and stands under the panes with it. To undo: the veil before `front`.
      const overMark = glassStands(frames) && iceOverMark(sink, frames, cx, cy, w, h, item.id);
      const veil = iceVeil(frames, overMark);
      if (f.baked !== true) layShape(sink, frames, body.part, pose.frame, f, (p) => [p.wL * scale * item.facing, p.hL * scale * tall], item.x, item.y, rot, veil.rgb, veil.alpha * own);
      else if (overMark) sink.picture(`${body.part}/${pose.frame}`, item.x, item.y, f.wL * scale * item.facing, f.hL * scale * tall, rot, iceTint(), veil.alpha * own, f.ax, f.ay, true);
      if (over && top) {
        if (top.baked !== true) layShape(sink, frames, body.part, over.frame, top, (p) => [p.wL * scale * item.facing, p.hL * scale * tall], ox, oy, rot, veil.rgb, veil.alpha * alpha);
        else if (overMark) sink.picture(`${body.part}/${over.frame}`, ox, oy, top.wL * scale * item.facing, top.hL * scale * tall, rot, iceTint(), veil.alpha * alpha, top.ax, top.ay, true);
      }
      layIce(sink, cx, cy, w, h, item.id, alpha, 'over', frames, aft, end);
    }
  };
}

/**
 * THE SPRAY A BIG BODY'S DEATH ENDS IN (BigBody.spray; the house rule of deaths, game-plan/boss-cards/
 * LA1-borderland-keep.md l.15: "by element, a short fading spray, no pools, no dismemberment"; the last death key
 * of the body's own card). It is the effects painter's, "called by the body's painter", who alone knows when its
 * keys end (src/world/effects/big.ts, bigDeathSpray: no row of the seam): what a painter of this folder calls
 * after the body's own pictures, so the spray lies OVER the body: for the body's own item at the middle of what
 * its last key paints (`key`, the frame as the book answers it; `scale` and `tall` as the key is drawn), of the
 * body's radius, on the side the body is drawn to, through the ticks the last key fades (./big.ts,
 * deathSprayShare). The fall is known by the pose, so a painter told its moment by another than the item sprays
 * as well. What it lays, how many spurts, blood or grit, the thinning by the player's settings: his, read by him
 * from the item and the sink; no word of it here. Undefined for a body that names no spray.
 * PICK, mine by RULE 24 (his mail of Dec 10, 2026, 5:49 AM MT: "x and y = where the spray rises"; his proof of
 * Dec 3: "the place is the middle of what that key paints"): the middle of the key's box as drawn (boxOf).
 * The effects' painter is asked of their door at the first fall drawn and not when this one is made: their door
 * and this folder are loaded through each other (src/world/index.ts names both).
 * A LOOK NOT YET SEEN BY BRANDON at play: working, and named so in the report. To undo: `spray` off the body.
 */
export function deathSprayOf(body: Pick<BigBody, 'spray' | 'clips' | 'radiusL'>, frames: FrameBook): ((item: WorldItem, sink: WorldSink, pose: BigPose, key: Parameters<typeof boxOf>[0], scale: number, tall: number) => void) | undefined {
  if (body.spray !== true) return undefined;
  let spray: WorldPainter | undefined;
  return (item, sink, pose, key, scale, tall): void => {
    if (pose.clip !== DEATH) return;
    const share = deathSprayShare(body.clips, pose.t);
    if (share === undefined) return;
    const [cx, cy] = boxOf(key, item, scale, tall);
    // of the size the body is drawn at: its own radius times the scale its keys are laid at (an item that says no
    // size, the dev page's strips, is drawn at the body's own, and its spray with it)
    (spray ??= bigDeathSpray(frames))({ ...item, x: cx, y: cy, size: body.radiusL * scale, t: share }, sink);
  };
}

/**
 * The box a key covers on the ground as it is drawn: its middle and its sides in L. The key hangs on its anchor
 * (the feet) at the item's place, mirrored by the facing; the height alone takes the squash. The lean is left
 * out: the box of an upright key.
 */
export function boxOf(f: { readonly wL: number; readonly hL: number; readonly ax: number; readonly ay: number }, item: WorldItem, scale: number, tall: number): readonly [number, number, number, number] {
  const w = f.wL * scale, h = f.hL * scale * tall;
  return [item.x + (HALF - f.ax) * w * item.facing, item.y + (HALF - f.ay) * h, w, h];
}
const HALF = 1 / 2;
