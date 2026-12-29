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
import { noteBody } from '../ice';
import { edgeAndShadow, hitLookOf, reducedHitTint } from '../plan';
import type { FrameBook } from '../regular';
import { SHADOW_FRAME } from '../regular';
import { paintTreantSeam } from '../treant-seam';
import { wheelEye } from './eye-wheel';
import { plantLance } from './axis-lancer';
import type { BigClips, BigMoment, BigPose } from './big';
import { bigMomentOf, bigPoseAt, deathSprayShare } from './big';
import { hitPulseRgb } from './plan';
import { layShape } from './shape';

const wolfMuzzle: Readonly<Record<string, readonly [number, number]>> = {
  'pounce-tell-4': [526 / 536, 128 / 260],
  'pounce-crouch-1': [513 / 527, 149 / 269],
  'pounce-strike-1': [484 / 495, 105 / 293],
  'pounce-strike-2': [489 / 514, 90 / 303],
  'pounce-strike-3': [502 / 515, 163 / 281],
  'pounce-travel-1': [638 / 673, 120 / 264],
};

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
  const spray = deathSprayOf(body, frames);
  return (given: WorldItem, sink: WorldSink): void => {
    const at = moment(given), now = sink.now ?? 0;
    const asked = body.poseAt ? body.poseAt(at, now) : bigPoseAt(body.clips, at, now);
    if (asked.alpha <= 0) return;
    // the side it is drawn to (drawnSide): the item's own, but for a pose laid away from its aim; all that is
    // laid below, the keys, their edges, the shapes of a hit and the box of a hold, is laid on that one side
    // Standing between rolls can face the rider even after the next lane locked.
    const wheel = body.id === 'enemy_la8_giant_brazen_eye_wheel';
    const roll = wheel && (at.state === 'tell' || at.state === 'strike' || at.state === 'crouch' || at.state === 'recovery');
    // Crossing the planted guard must not flip its art. The Golem and
    // Blackthorn also leave the shield extended through Shove recovery.
    const shield = body.id === 'enemy_la7_giant_blackthorn_knight' || body.id === 'enemy_la4_giant_sandstone_golem';
    const slab = ((shield || body.id === 'enemy_la3_giant_mire_troll') && at.card === 'G4' &&
      (at.state === 'tell' || at.state === 'strike' || at.state === 'recovery')) ||
      (shield && at.state === 'recovery' && asked.frame.startsWith('shove-recovery-'));
    // The Fox points at the open gate before the gallop. Only this
    // baked key follows the exit rather than the boar's path round a pillar.
    const points = body.id === 'enemy_la1_fox_plunder_rider' && at.state === 'gate' && asked.frame === 'escape-1';
    const leech = body.id === 'enemy_la3_giant_marsh_leech';
    const landing = leech && asked.frame === 'pounce-recovery-1' && at.deadAt === undefined &&
      !(given.flags & FLAG.reduceMotion);
    const side = (roll || slab || points || landing) && Math.abs(Math.cos(given.angle)) >= DEAD_SHARE()
      ? Math.cos(given.angle) < 0 ? -1 : 1 : drawnSide(given, asked.away);
    let item = side === given.facing ? given : { ...given, facing: side };
    // a further picture the book does not hold is the plain form's, frame by frame (BigPose.plain)
    const lancer = body.id === 'enemy_la8_giant_dawn_lancer';
    // Both recovery cuts put the spike overhead. The exposed G3 heave
    // needs the same buried point as the slam: bow, then strain upright.
    const planted = lancer && at.card === 'G3' && at.state === 'recovery' && at.open
      ? asked.frame === 'breaker-recovery-1' ? 'open-2' : asked.frame === 'breaker-recovery-2' ? 'open-1' : undefined
      : undefined;
    // Keep the shoulder rest, but finish with the low-blade Warcry snort.
    // Both painted rest cuts otherwise hold the cleaver at Hook windup height.
    const preferred = body.id === 'enemy_la1_giant_boar_raider' && asked.frame === 'rest-3'
      ? 'cry-recovery-2' : planted;
    const pose = preferred && frames(`${body.part}/${preferred}`) ? { ...asked, frame: preferred }
      : asked.plain !== undefined && !frames(`${body.part}/${asked.frame}`) ? { ...asked, frame: asked.plain } : asked;
    const f = frames(`${body.part}/${pose.frame}`);
    if (!f) return;
    const scale = body.radiusL > 0 && item.size > 0 ? item.size / body.radiusL : 1;
    const iron = body.id === 'enemy_la6_giant_iron_juggernaut';
    const rammer = body.id === 'enemy_la1_giant_battering_rammer';
    if (lancer && at.card === 'G3' && (at.state === 'slam' || at.state === 'recovery' || at.state === 'opening')) {
      item = plantLance(item, sink, pose.frame, f.ax, f.wL * scale);
    }
    if ((iron || rammer || body.id === 'enemy_la5_giant_glacial_ram') && at.card === 'G3' &&
        (at.state === 'slam' || at.state === 'recovery')) {
      // endRingOf stops the front, not the feet, on the landing mark.
      // Trace the midpoint between the Juggernaut's gauntlets in each
      // trimmed cut, just as the other chargers pin their spear or horn.
      // The iron-banded foot of the Keep log, not the helmet or the hands.
      const contact = rammer ? (
        pose.frame === 'breaker-strike-2' ? 140 / 173
        : pose.frame === 'breaker-recovery-1' ? 148 / 170
        : pose.frame === 'breaker-recovery-2' ? 130 / 152 : 0
      ) : iron ? (
        pose.frame === 'breaker-strike-2' ? 155 / 214
        : pose.frame === 'breaker-recovery-1' ? 108 / 186
        : pose.frame === 'breaker-recovery-2' ? 99 / 180 : 0
      ) : pose.frame === 'breaker-strike-2' ? 127 / 164
        : pose.frame === 'breaker-recovery-1' ? 124 / 174
        : pose.frame === 'breaker-recovery-2' ? 146 / 189 : 0;
      if (contact) {
        const from = at.stateSince ?? now, until = at.until ?? now;
        const held = at.state === 'slam' ? 1 : Math.max(0, Math.min(1, (until - now) / Math.max(1, until - from)));
        const front = settingNumber('enemy_giant_hurt_radius_L');
        const ahead = (contact - f.ax) * f.wL * scale * side;
        item = { ...item, x: item.x + held * (front * Math.cos(item.angle) - ahead),
          y: item.y + held * front * Math.sin(item.angle) };
      }
    }
    const gone = (item.flags & FLAG.untargetable) !== 0 ? look.contourAlpha : 1;
    const alpha = pose.alpha * gone;
    const shadow = frames(SHADOW_FRAME);
    if (shadow) {
      sink.picture(SHADOW_FRAME, item.x, item.y, shadow.wL * body.shadowShare * scale, shadow.hL * body.shadowShare * scale, 0, look.shadowRgb, look.shadowAlpha * alpha, shadow.ax, shadow.ay);
    }
    if (back) back(item, sink, pose, scale, alpha);
    // THE EASE OUT OF THE OPENING'S KEY (BigPose.ease; ./big.ts, BigClips.openEase): the key before and its edge
    // WHOLE beneath, as it was last drawn, so that the body stays solid and no ground shows through it; this
    // pose's own key and edge over it at the grown share. A book that holds no picture of the key before shows
    // the pose's key whole, as built. It reads no word of the player's Flashing and no bit of Reduce Motion: an
    // ease of colour is neither a flash nor a motion (game-plan/GAME-PLAN-settings.md l.36 and its section 2,
    // whose calm forms are themselves fades; game-plan/ENEMIES-animation.md l.102: "Body keys ... still play").
    const ease = pose.ease, under = ease ? frames(`${body.part}/${ease.frame}`) : undefined;
    if (ease && under) {
      const was = 1 + ease.squash, turned = ease.tilt * item.facing;
      sink.picture(`${body.part}/${ease.frame}`, item.x, item.y, under.wL * scale * item.facing, under.hL * scale * was, turned, WHITE, alpha, under.ax, under.ay);
      const rim = frames(`${body.part}/edge-${ease.frame}`);
      if (rim) sink.picture(`${body.part}/edge-${ease.frame}`, item.x, item.y, rim.wL * scale * item.facing, rim.hL * scale * was, turned, WHITE, alpha, rim.ax, rim.ay);
    }
    const own = ease && under ? alpha * ease.grown : alpha;
    // the height alone takes the squash, about the feet; the lean turns the picture about the feet
    // The extended Leech is all stripe and jaw. A side flip alone points it
    // across a vertical lane, especially on a short final pounce at the rim.
    // The first two Cut-in keys dip and coil. From the open lip onward,
    // centre the tooth ring on the locked act direction, not the feet.
    // Mouth heights measured from the top of each cropped LA3 key.
    // LA2 G2: the crouch warns the next committed lane. Measure the
    // nose in each cropped key; the reaching paws can lead it in travel.
    const muzzle = body.id === 'enemy_la2_giant_dire_wolf' ? wolfMuzzle[pose.frame] : undefined;
    const jaw = !leech ? muzzle?.[1]
      : pose.frame === 'cutin-tell-3' ? 30 / 102
      : pose.frame === 'cutin-tell-4' ? 30 / 70
      : pose.frame === 'cutin-strike-1' ? 25 / 101
      : pose.frame === 'cutin-strike-2' ? 28 / 60
      : pose.frame === 'cutin-strike-3' ? 84 / 101
      // G2 turns on landing. The crouch already faces the next lane.
      : pose.frame === 'pounce-tell-4' ? 19 / 98
      : pose.frame === 'pounce-crouch-1' ? 31 / 71
      : pose.frame === 'pounce-strike-1' ? 23 / 96
      : pose.frame === 'pounce-strike-2' ? 27 / 91
      : pose.frame === 'pounce-strike-3' ? 80 / 96
      : landing ? 55 / 73
      : pose.frame === 'pounce-travel-1' ? 24 / 69 : undefined;
    // Keep the giant's striped flank as deep as strike 2 (91 rows)
    // through travel and its first coast key (69 rows). Stretch across
    // the lane only; the tooth ring stays pinned to the same front radius.
    const depth = leech && pose.frame === 'pounce-travel-1' ? 91 / 69 : 1;
    const tall = (1 + pose.squash) * depth;
    let rot = jaw !== undefined
      ? item.angle - (item.facing < 0 ? Math.PI : 0) : pose.tilt * item.facing;
    let x = item.x, y = item.y;
    if (body.id === 'enemy_la5_giant_frost_draugr' && pose.frame === 'hook-recovery-1') {
      // The planted boot centres on column 124 of this 244 px cut,
      // but the sheet pivot is under the blade. Keep the boot 52 px
      // ahead of centre as in the strike (127 - 75) and next stride.
      x += (f.ax - (124 - 52) / 244) * f.wL * scale * side;
    }
    if (lancer && pose.clip === 'ram-strike' && Math.abs(Math.sin(item.angle)) < 1e-6) {
      // The three horizontal cuts pivot at different boots. Pin the bronze
      // point (rows in the trimmed keys) to the advancing capsule, including
      // the lean about the feet. Leave the ground shadow on the actual stride.
      const tip = pose.frame === 'ram-strike-1' ? 21 / 165 : pose.frame === 'ram-strike-2' ? 31 / 152 : 29 / 141;
      const ahead = (1 - f.ax) * f.wL * scale * item.facing * Math.cos(rot)
        + (f.ay - tip) * f.hL * scale * tall * Math.sin(rot);
      x += settingNumber('enemy_giant_hurt_radius_L') * Math.cos(item.angle) - ahead;
    }
    if (jaw !== undefined) {
      // Pin the mouth end to the front radius instead of revolving the
      // feet anchor around the lane (which can put the jaw past the wall).
      const nose = muzzle?.[0] ?? 1;
      const along = (body.radiusL - (nose - f.ax) * f.wL) * scale * item.facing;
      const across = (f.ay - jaw) * f.hL * scale * tall;
      // Let the flattened lip land at the tooth ring before settling
      // onto the feet. Take the short turn even on an up-left lunge.
      const hold = landing ? Math.max(0, 1 - pose.t / 12) ** 2 : 1;
      x += hold * (along * Math.cos(rot) - across * Math.sin(rot));
      y += hold * (along * Math.sin(rot) + across * Math.cos(rot));
      if (landing) rot = hold * Math.atan2(Math.sin(rot), Math.cos(rot)) + (1 - hold) * pose.tilt * side;
    }
    sink.picture(`${body.part}/${pose.frame}`, x, y, f.wL * scale * item.facing, f.hL * scale * tall, rot, WHITE, own, f.ax, f.ay);
    const edge = frames(`${body.part}/edge-${pose.frame}`);
    if (edge) sink.picture(`${body.part}/edge-${pose.frame}`, x, y, edge.wL * scale * item.facing, edge.hL * scale * tall, rot, WHITE, own, edge.ax, edge.ay);
    // A second layer over the first (BigPose.over): its key and its dark edge, hung on the same feet and moved
    // down the picture's own space, so squashed and leaned about the feet with the key under it.
    const over = pose.over, top = over ? frames(`${body.part}/${over.frame}`) : undefined;
    const down = over ? over.dy * scale * tall : 0;
    const ox = item.x - down * Math.sin(pose.tilt) * item.facing, oy = item.y + down * Math.cos(pose.tilt);
    if (over && top) {
      sink.picture(`${body.part}/${over.frame}`, ox, oy, top.wL * scale * item.facing, top.hL * scale * tall, rot, WHITE, alpha, top.ax, top.ay);
      const rim = frames(`${body.part}/edge-${over.frame}`);
      if (rim) sink.picture(`${body.part}/edge-${over.frame}`, ox, oy, rim.wL * scale * item.facing, rim.hL * scale * tall, rot, WHITE, alpha, rim.ax, rim.ay);
    }
    if (item.card === 'G4') paintTreantSeam(item, sink);
    if (body.id === 'enemy_la4_giant_sandstone_golem' && pose.frame === 'slam-tell-3' &&
        !(item.flags & (FLAG.reduceMotion | FLAG.stunned))) {
      // Monolith Drop: rose sand spills from the three iron strap ends
      // on the raised 169 x 245 shield cut. Follow its lean, then fall
      // vertically, leaving the teal eyes and the wave's safe gap clear.
      for (let i = 0; i < 6; i++) {
        const band = i % 3;
        const u = ((band === 0 ? 70 : band === 1 ? 102 : 159) / 169 - f.ax) * f.wL * scale * side;
        const v = ((band === 0 ? 42 : 48) / 245 - f.ay) * f.hL * scale * tall;
        const t = ((now - (at.stateSince ?? now)) / 14 + i / 6) % 1;
        const drift = (band === 0 ? -1 : 1) * (i < 3 ? .09 : .035);
        const gx = x + u * Math.cos(rot) - v * Math.sin(rot) + side * scale * t * drift;
        const gy = y + u * Math.sin(rot) + v * Math.cos(rot) + scale * .81 * t * t;
        const grain = scale * (.055 - .022 * t);
        const fade = own * (1 - t * t);
        sink.add('diamond', gx, gy, grain * 1.5, grain * 2.3, 0, 0x49251f, fade);
        sink.add('diamond', gx, gy, grain, grain * 1.65, 0, i < 3 ? 0xf4ae7b : 0xffd5ac, fade);
      }
    }
    if (body.id === 'enemy_la5_giant_snow_stalker' && pose.clip === 'cutin-tell') {
      // The three trimmed jaws close as the chest drops. Send the breath
      // down the locked lane even when the two-facing wolf aims up or down.
      const [lip, row] = pose.frame === 'cutin-tell-1' ? [170 / 180, 69 / 94]
        : pose.frame === 'cutin-tell-2' ? [178 / 190, 62 / 97] : [164 / 174, 67 / 96];
      const dx = (lip - f.ax) * f.wL * scale * side, dy = (row - f.ay) * f.hL * scale * tall;
      const mx = x + dx * Math.cos(rot) - dy * Math.sin(rot);
      const my = y + dx * Math.sin(rot) + dy * Math.cos(rot);
      const from = at.stateSince ?? now;
      const t = Math.max(0, Math.min(1, (now - from) / Math.max(1, (at.until ?? now) - from)));
      const length = scale * (.21 + .51 * t);
      sink.picture('fx-steel/puff-2', mx, my, length, length * .43, item.angle,
        0xb3ecff, own * (.48 + .32 * t), .08, .5, true);
    }
    if (wheel) wheelEye(item, sink, pose.frame, f, scale, tall, rot, own, at.open);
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
        layShape(sink, frames, body.part, pose.frame, f, (p) => [p.wL * scale * item.facing, p.hL * scale * tall], x, y, rot, hit === 'tint' ? tint.rgb : pulse, hit === 'tint' ? own * tint.alpha : own);
        if (over && top) layShape(sink, frames, body.part, over.frame, top, (p) => [p.wL * scale * item.facing, p.hL * scale * tall], ox, oy, rot, hit === 'tint' ? tint.rgb : pulse, hit === 'tint' ? alpha * tint.alpha : alpha);
      }
    }
    // the spray its death ends in (deathSprayOf below), over the body
    if (spray) spray(item, sink, pose, f, scale, tall);
    // A stunned body tells the box of the key it stands in (src/world/bodies/ice.ts, noteBody), so that the
    // scene's `frozen` item right after it lays the ice block round the body as drawn, not round its disc. No
    // ice is laid here: a stunned boss or elite is not always frozen (the Wall Stun), and the scene knows.
    if ((item.flags & FLAG.stunned) !== 0) {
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
      noteBody(sink, item.id, cx, cy, w, h, alpha);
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
