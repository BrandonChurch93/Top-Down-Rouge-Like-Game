// THE WARCHIEF'S STANDARD IN HIS FIST (game-plan/boss-cards/LA1-borderland-keep.md, the Skull-Banner Warchief:
// "Painted apart: the standard (its own layer, planted or carried)"; card W2, Rallying Roar, tell "3: throws its
// head back; chest swelling; standard shaken overhead (held)", recovery "slams the standard down").
//
// WHAT WAS SEEN (Dec 5, 2026, the clips of a rider's own ride from main 054cb0ea, steps 41,046 to 41,171): the
// rules take the standard out of the ground for the whole tell and strike of the Roar and hold its body at his
// place (src/sim/boss/warlord.ts: "held up through the Roar and the Muster Line"); his keys of the Roar are
// painted without it, the far fist clenched about a post that is not drawn, raised over his head in the tell's
// last key and in the strike; and the part's painter drew the standard planted beside him the whole while. So
// he shook an empty fist at the sky with his standard standing in the ground at his elbow.
//
// WHAT THIS FILE DOES. No new picture: the standard's own planted keys (./standard.ts, the ripple) are laid by
// the Warchief's painter BEHIND his body, hung by the pole on his far fist, key by key of the Roar (FIST: the
// fist's place in each key, MEASURED on the key; GRIP: how high on the pole he grips it, MEASURED on the
// approved arrival's planted key). Where the fist is lower than the grip the pole stands on the ground through
// the fist; where it is higher the standard is lifted off the ground and leans with his body; where the fist is
// over his head it is shaken. His fist, painted over the pole, closes on it.
// WHO DRAWS IT. The scene lays the standard as an item of its own right after him (src/scenes/level/model.ts:
// bodies by their y, two at one y in id order; the part is made after its boss and held at his place), so a
// pole laid by the part's painter lies over his fist. The Warchief's painter knows from his own key that he
// holds it, lays it under his body, and TELLS the part's painter (./standard.ts, tellCarried), which lays
// nothing in that picture. No word of the item is asked for it.
// HIS STRONGER FORM'S MUSTER LINE holds the three-tier standard in his keys (./warchief.ts, PLAIN): there he
// tells and lays nothing, so the part's planted standard no longer stands beside the painted one.
// WHAT A FRESH EYE WOULD FAULT, AND IS NOT CURED HERE:
//  - the rules move the standard's body to his place on the Roar's first tick, wherever it stood: a standard he
//    planted a few steps off is in his fist at once (the rules' own; as before this file);
//  - a Warchief who dies with the standard overhead holds it so through the freeze of his death (`layCarried`,
//    THE FREEZE); on the tick the freeze ends the part's own painter stands it on the ground beside him and
//    lets it fall with him (./standard.ts, standardFrozen: why, and what was found). The drop of the lift is
//    one picture, the same in which his own key changes from the Roar's to his death's first.
import type { WorldItem, WorldPainter, WorldSink } from '../../../contracts/world';
import { FLAG } from '../../index';
import { edgeAndShadow, hitLookOf, reducedHitTint } from '../plan';
import type { FrameBook } from '../regular';
import { SHADOW_FRAME } from '../regular';
import { firstStandard } from '../keep-standard';
import type { BigMoment, BigPose } from './big';
import { STRONGER_PICTURE, bigMomentOf } from './big';
import type { BigBody } from './painter';
import { bigPainter } from './painter';
import type { PartName } from './plan';
import { bigTimes, codeMotionOfBig, hitPulseRgb, landOf, partKeys } from './plan';
import { layShape } from './shape';
import type { StandardBody } from './standard';
import { STANDARD_PART, forgetCarried, layStandard, leftStandard, plantedStandardKey, standardKeyAt, strongerStandardKey, tellCarried } from './standard';
import { drawnTopL, partReach } from './top';
import { PLAIN, WARCHIEF_PART } from './warchief';

/**
 * His far fist in each key that holds the standard: `out` and `up`, the fist's middle in pixels of the key's
 * canvas, toward the side he faces from the part's ground point and above it; `overhead`, the fist is the top
 * of the key, raised over his head. MEASURED on the keys of assets-src/body-la1-skull-banner-warchief/keys/
 * (tests/world/bodies/big/carried.test.ts reads the pictures: each point lies on the key, at its outer edge on
 * the side he faces, and is the key's top where `overhead` says so and nowhere else).
 */
export const FIST: Readonly<Record<string, { readonly out: number; readonly up: number; readonly overhead: boolean }>> = {
  'roar-tell-1': { out: 157, up: 233, overhead: false },
  'roar-tell-2': { out: 141, up: 383, overhead: false },
  'roar-tell-3': { out: 82, up: 628, overhead: true },
  'roar-strike-1': { out: 156, up: 585, overhead: true },
};

/**
 * How high above the pole's foot he grips it, in pixels of the standard's keys. MEASURED on the approved
 * arrival's planted key (the Warchief's `entry-3`: from the pole's foot up to the middle of the fist that
 * holds it), the one picture of his that shows the grip; the standard is cut at his own scale. On the pole
 * under the crossbar, beside the end of the banner's longer tail (the test reads the standard's keys).
 */
export const GRIP_PX = 342;

/**
 * The shake of a standard held overhead, about his fist. PICK (the card: "standard shaken overhead (held)", no size
 * and no rate): it swings to each side by the plan's whole lean of a body (`enemy_facing_tilt_deg`), twice in
 * the longest a boss's picture may stand still (`boss_max_still_s`), over the lean it takes from his body. To
 * undo: `share` 0, and it stands in his fist as his body leans.
 */
export const SHAKE = { share: 1, swingsAHold: 2 } as const;

const TURN = 2 * Math.PI;
/** The name of the pose a dead big body shows through its hitstop (./big.ts, bigPoseAt; ./warchief.ts, poseAt). */
const HITSTOP = 'hitstop';
const WHITE = 0xffffff;

/** The lengths of a part's keys: L for a pixel, by the part's own measure (tops.json: its top in both). */
function lAPixel(part: PartName): number {
  const reach = partReach(part);
  return reach.topL / reach.topPx;
}

/** True for a key that is painted with the standard in his hands: the stronger form's Muster Line (./warchief.ts, PLAIN). */
export function holdsPaintedStandard(key: string): boolean {
  return key.slice(0, key.lastIndexOf('-')) in PLAIN;
}

/** The fist of a key and the grip, in L at the painted size: where the pole hangs, how high on it, whether that lifts it off the ground, and whether it is shaken. */
export interface Carried { readonly out: number; readonly up: number; readonly grip: number; readonly lifted: boolean; readonly shaken: boolean }
export function carriedAt(key: string, part: PartName = WARCHIEF_PART, standard: PartName = STANDARD_PART): Carried | null {
  const fist = FIST[key];
  if (!fist) return null;
  const out = fist.out * lAPixel(part), up = fist.up * lAPixel(part), grip = GRIP_PX * lAPixel(standard);
  return { out, up, grip: Math.min(grip, up), lifted: up > grip, shaken: up > grip && fist.overhead };
}

/** The turn of the shake at the moment `now`, in radians, to one side above 0. */
export function shakeAt(now: number, hold: number): number {
  return hold > 0 ? codeMotionOfBig().tiltRad * SHAKE.share * Math.sin((TURN * now * SHAKE.swingsAHold) / hold) : 0;
}

/**
 * What the Warchief's painter lays behind his body (./painter.ts, `behind`): the standard in his fist.
 * The fist's point is the key's own, squashed and leaned about his feet with the key; the standard's key hangs
 * on it by the grip's point of the pole, at his scale. Lifted, it turns with his lean, and overhead with the
 * shake too; on the ground it stands upright with its foot on the ground under the fist, wherever his breath
 * and his load move the fist, and casts its own shadow, as planted.
 */
function layCarried(body: BigBody, standard: StandardBody, frames: FrameBook, standing: WorldPainter, hold: number, item: WorldItem, sink: WorldSink, pose: BigPose, scale: number, alpha: number): void {
  const frame = pose.frame, dead = item.deadAt !== undefined;
  // THE FREEZE (./standard.ts, standardFrozen; the lead's word of Dec 10, 2026, 6:35 PM MT: "the Warchief holding
  // his standard through the freeze: yes"). A DEAD Warchief lays a standard through the hitstop alone
  // (./warchief.ts, poseAt, names the pose of those ticks `hitstop`), and what he lays is the picture of the
  // tick he died, held: every moment below is read at that tick, the standard's ripple and the shake too.
  //  - his key holds it in a fist (FIST: his dead item says the word of his last state, the Roar's tell or
  //    strike): laid in that fist as alive, unless the part's painter said it laid the standard itself in this
  //    death (`leftStandard` null: a part that stood planted or lay when he died; no rule writes the two
  //    together, and no picture holds two);
  //  - his key is painted with it (the stronger form's Muster Line): nothing is laid;
  //  - his key holds none (his dead item says no word: a scene before the head that lays `diedIn`): the part's
  //    standard, standing upright where the rules held it, laid here with the item the part's painter left him
  //    (`leftStandard`; ./standard.ts, layStandard), behind his body as the part itself is listed.
  // From the hitstop's end he lays none: it is the part's painter's, and falls with him.
  // The dead tell no word of `carried`: a dead part reads its own item (`standardFrozen`), not his word.
  // To undo: `if (dead) { forgetCarried(item.look); return; }` here, `standardFrozen` answering false, and
  // ./warchief.ts, poseAt, showing the death of before for a key of a clip of PLAIN.
  if (dead) {
    forgetCarried(item.look);
    if (pose.clip !== HITSTOP) return;
    const part = leftStandard(item);
    if (holdsPaintedStandard(frame)) return;
    if (!(frame in FIST)) { if (part) standing(part, sink); return; }
    if (part === null) return;
  } else {
    if (holdsPaintedStandard(frame)) { tellCarried(sink, item.look); return; }
    // every painting of him says anew whether he holds it
    forgetCarried(item.look);
  }
  // The smaller resident cut has the native world dimensions and grip.
  const at = carriedAt(frame, body.part as PartName, standard.part === 'first-la1/' + STANDARD_PART
    ? STANDARD_PART : standard.part as PartName);
  if (!at) return;
  // the moment the standard is read at: this picture's; of a dead boss the tick he died (the freeze holds one picture)
  const now = item.deadAt ?? sink.now ?? 0, strong = item.picture === STRONGER_PICTURE;
  const plain = standardKeyAt(standard, now);
  if (plain === null) return;
  const further = strong ? standardKeyAt(standard, now, true) : null;
  const key = further !== null && frames(`${standard.part}/${further}`) ? further : plain;
  const f = frames(`${standard.part}/${key}`);
  if (!f) return;
  const tall = 1 + pose.squash, rot = pose.tilt * item.facing;
  const out = at.out * scale * item.facing, up = at.up * scale * tall;
  const x = item.x + out * Math.cos(rot) + up * Math.sin(rot), y = item.y + out * Math.sin(rot) - up * Math.cos(rot);
  const turn = !at.lifted ? 0 : rot + (at.shaken ? shakeAt(now, hold) * item.facing : 0);
  // on the ground the fist slides on the pole: the grip is the fist's own height at this moment
  const grip = at.lifted ? at.grip : Math.max(item.y - y, 0) / scale;
  if (!at.lifted) {
    const look = edgeAndShadow(), shadow = frames(SHADOW_FRAME);
    if (shadow) sink.picture(SHADOW_FRAME, x, item.y, shadow.wL * standard.shadowShare * scale, shadow.hL * standard.shadowShare * scale, 0, look.shadowRgb, look.shadowAlpha * alpha, shadow.ax, shadow.ay);
  }
  sink.picture(`${standard.part}/${key}`, x, y, f.wL * scale * item.facing, f.hL * scale, turn, WHITE, alpha, f.ax, f.ay - grip / f.hL);
  const edge = frames(`${standard.part}/edge-${key}`);
  if (edge) sink.picture(`${standard.part}/edge-${key}`, x, y, edge.wL * scale * item.facing, edge.hL * scale, turn, WHITE, alpha, edge.ax, edge.ay - grip / edge.hL);
  // THE HIT. PICK (no line of the plan names the standard in his fist under a hit; a body's weapon takes the
  // hit's white with the body, ./layered.ts, "the flash of a hit over body and weapon"; before this the banner
  // stood in full colour behind a figure gone white): while he holds it the standard shows the hit as he does
  // (./painter.ts): its own key's white shape over it, behind his body, hung on the grip as its picture is;
  // under the player's `flashing` reduced the bodies' tint for the tint's own time; under off nothing. The
  // planted standard's own hits are its painter's (./standard.ts). To undo: these lines.
  if ((item.flags & FLAG.flash) !== 0) {
    const hit = hitLookOf(sink.flashing), tint = reducedHitTint(), pulse = hitPulseRgb();
    // (the tint's own time runs on through the freeze: the moment of the picture, not the tick he died)
    const shown = hit === 'white' || (hit === 'tint' && (item.hitAt === undefined || (sink.now ?? 0) - item.hitAt < tint.ticks));
    // (a frame the book answers hangs on the grip: the key's own for a sink that makes the shape, the stored shape's else)
    const hung: FrameBook = (name) => { const g = frames(name); return g ? { ...g, ay: g.ay - grip / g.hL } : g; };
    if (shown) layShape(sink, hung, standard.part, key, hung(`${standard.part}/${key}`)!, (g) => [g.wL * scale * item.facing, g.hL * scale], x, y, turn, hit === 'tint' ? tint.rgb : pulse, hit === 'tint' ? alpha * tint.alpha : alpha);
  }
  if (!dead) tellCarried(sink, item.look);
}

/** The Warchief's painter: the big bodies' own, with his standard laid behind his body where his key holds it. */
export function warchiefPainter(body: BigBody, standard: StandardBody, frames: FrameBook, moment: (item: WorldItem) => BigMoment = (item) => bigMomentOf(item, FLAG.open, FLAG.stunned)): WorldPainter {
  const hold = bigTimes(landOf(partKeys(body.part as PartName).look)).hold;
  const standing = layStandard(standard, frames);
  const first = firstStandard(standard), cold = layStandard(first, frames);
  return bigPainter(body, frames, moment, (item, sink, pose, scale, alpha) => {
    // The boss can arrive before his destructible part. The part suppresses
    // its own draw while held, so choose its sheet here on every lift.
    const backup = !frames(standard.part + '/stand-1') && frames(first.part + '/stand-1');
    layCarried(body, backup ? first : standard, frames, backup ? cold : standing, hold, item, sink, pose, scale, alpha);
  });
}

/**
 * The highest the carried standard is ever drawn, in L above the Warchief's ground point at the painted size:
 * over every key of FIST, the fist as high as the plan's two limits ever draw it, and over it the standard's
 * planted keys from the grip up, leaned by his whole lean and, overhead, the whole shake. `keep` says which keys of the
 * standard count (the plain standard's, for both forms, as ./index.ts counts his own keys).
 * HIS ONE TOP STANDS OVER IT ALREADY (./index.ts, the Warchief's line, is as it was): the first key of his
 * arrival holds the standard higher than his fist ever lifts it here, and his top is over that key with both
 * limits whole (tests/world/bodies/big/carried.test.ts reads both numbers and fails if this one is the higher).
 */
export function carriedTopL(part: PartName = WARCHIEF_PART, standard: PartName = STANDARD_PART, keep: (key: string) => boolean = (key) => !strongerStandardKey(key)): number {
  const m = codeMotionOfBig(), reach = partReach(standard);
  let top = 0;
  for (const key of Object.keys(FIST)) {
    const at = carriedAt(key, part, standard)!;
    // on the ground the standard stands as planted, whatever the fist does
    const fist = at.lifted ? drawnTopL(at.up, at.out, m.squashShare, m.tiltRad) : at.grip;
    const most = !at.lifted ? 0 : m.tiltRad * (at.shaken ? 1 + SHAKE.share : 1);
    for (const [name, corners] of Object.entries(reach.keys)) {
      if (!plantedStandardKey(name) || !keep(name)) continue;
      for (const corner of corners) top = Math.max(top, fist + drawnTopL(corner[0]! - at.grip, corner[1]!, 0, most));
    }
  }
  return top;
}
