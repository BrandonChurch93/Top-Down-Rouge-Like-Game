// The Skull-Banner Warchief, the Warlord of Borderland Keep (game-plan/boss-cards/LA1-borderland-keep.md, the
// section Skull-Banner Warchief (Warlord); the approved picture is EN5-2): a body of whole painted keys, laid by
// the big bodies' painter (./painter.ts), its clips timed by the rules' own kit of a Warlord's fight
// (src/sim/boss/warlord.ts) and by his signature, Strike the Standard (warlord-la1.ts).
//
// THE STANDARD IS NOT IN HIS KEYS. In the rules it is a body of its own (warlord.ts, `tend`: a part of the boss,
// form `part`, his own look) that stands where he planted it while he walks from it, and the scene lays it as an
// item of its own: ./standard.ts paints it. His keys hold it in the entry alone, where the rules have no part yet
// (the bag's `start`: "The tick before its first attack"; the part is added once it is planted).
//
// The item says (src/scenes/level/model.ts): `state`, the word of the role's bag (start, toPlace, tell, strike,
// recovery, back, rest, opening, toBanner, raise, beat) or the fight's (entry); `stateSince`, `until`; `card`,
// the code of the card played. SHOWN says which key a pose shows where it is not the key of its own clip.
//
// HIS STRONGER FORM (the card, l.131: "Stronger form EN10-2, drawn: the standard with three crossbars and three
// banners one above the other"; l.153: "Added attack W4 Muster Line"): the item says it by its picture
// (src/contracts/world.ts, WorldItem.picture; ./big.ts, STRONGER_PICTURE). His body is the plain form's, as
// EN10-2 draws it; the keys that hold the standard are painted anew with the three-tier standard, and the
// Muster Line's keys. STRONGER and PLAIN say which.
import { settingNumber } from '../../../data/index';
import { warlordKit } from '../../../sim/boss/warlord';
import { buildData } from '../../../sim/contract/data';
import { ticksOf } from '../../../sim/contract/ticks';
import type { Clip } from '../clip';
import { stepHz } from '../plan';
import type { BigAttack, BigClips, BigMoment, BigPose } from './big';
import { BIG_SHARES, STRONGER_PICTURE, bigPoseAt, blowMoment, even, holds } from './big';
import { cardAttack, need } from './cards';
import type { BigBody } from './painter';
import type { PartName } from './plan';
import { bigTimes, bossMovePoseRate, bossShadowShare, codeMotionOfBig, landOf, partKeys } from './plan';
import { leanOf } from './way';

/** The part of assets-src/ that holds his keys. Its id, pack and form are the part's own (keys.json). */
export const WARCHIEF_PART: PartName = 'body-la1-skull-banner-warchief';

/**
 * The words the Warlord's bag gives his attacks, and each one's kit card (src/sim/boss/warlord.ts): the regular
 * form's three, and the Muster Line the stronger form's loop adds.
 */
const CALL = 'call';
const ROAR = 'roar';
const REAVE = 'reave';
const MUSTER = 'muster';
const CODES = { [CALL]: 'W1', [ROAR]: 'W2', [REAVE]: 'W3', [MUSTER]: 'W4' } as const;
/** The bag's words of the Warlord's own phases (warlord.ts, WarlordPhase). */
const START = 'start';
const TO_PLACE = 'toPlace';
const BACK = 'back';
const TO_BANNER = 'toBanner';
const RAISE = 'raise';
/** The clips of his own poses: the standard still in his hands, the lunge for the fallen pole, the heave. */
const IN_HAND = 'in-hand';
const LUNGE = 'to-banner';
const HEAVE = 'heave';

/**
 * Which key a pose shows where it is not the key of its own clip and number (the card's table and its line of
 * Strike the Standard).
 *  - Call to Arms. "Strike 1: the scimitar points at a mark as the first guard steps in (no damage)", and the
 *    rules give that strike no time (warlord.ts, `next`: "The strike has no time of its own (l.492): the guards
 *    step in and the recovery starts"). PICK: the strike's one pose opens the recovery, before its three
 *    ("lowers the scimitar; points it at the rider; steps back to the standard"). To undo: drop it from the list.
 *  - The bag's first tick (`start`): the entry's last key, the standard in his hand, since no standard stands yet.
 *  - Strike the Standard: "2, the Warchief turns and lunges for the pole" is the run to the standard; "3, back
 *    to the rider, heaving the pole up with both arms" and "4, ... it plants it with a stamp (the opening
 *    ends)" are the raising.
 *  - Muster Line (W4; the card's table: recovery "3: lowers the standard; plants it; snorts"). PICK (no key of
 *    this recovery is painted, and the rules plant the standard as the strike ends, warlord.ts: "the standard
 *    is lowered and planted"): the recovery shows the Rallying Roar's three ("slams the standard down; snorts;
 *    turns to the rider"), beside the standard that stands again. To undo: three keys of the part and their
 *    names here.
 */
const SHOWN: Readonly<Record<string, readonly string[]>> = {
  'call-recovery': ['call-strike-1', 'call-rec-1', 'call-rec-2', 'call-rec-3'],
  'roar-recovery': ['roar-rec-1', 'roar-rec-2', 'roar-rec-3'],
  'reave-recovery': ['reave-rec-1', 'reave-rec-2', 'reave-rec-3'],
  'muster-recovery': ['roar-rec-1', 'roar-rec-2', 'roar-rec-3'],
  [IN_HAND]: ['entry-4'],
  [LUNGE]: ['lunge-1'],
  [HEAVE]: ['heave-1', 'heave-2'],
};

/**
 * THE STRONGER FORM'S KEYS, clip by clip: the plain clip and the clip that shows in its place while the item
 * says the stronger picture, key for key. The arrival and the bag's first tick (SHOWN, `in-hand`: the entry's
 * last key) are the keys of the plain form that hold the standard; in the stronger form it is the three-tier
 * standard of EN10-2.
 */
export const STRONGER: Readonly<Record<string, string>> = { entry: 'dreadentry' };

/**
 * THE CLIPS THE STRONGER FORM ALONE PLAYS, and the plain clip each falls back to. The Muster Line's tell
 * ("raises the three-tier standard high; swings it back; swings it down to point along the lane; held
 * pointing, six drum beats") and its strike ("the point as the spectral row starts to march") hold the
 * three-tier standard in both hands, the scimitar in his belt.
 * FRAME BY FRAME, a picture the stronger form lacks is the plain form's ("A painter that has no further picture
 * of a body draws its first", src/contracts/world.ts): each such pose names its plain key (BigPose.plain) and
 * the painter shows it where the book holds no frame of the stronger one; where the item does not say the
 * stronger picture, the plain key is the pose. PICK (the plain form has no Muster Line): its plain keys are the
 * Rallying Roar's, the other attack of his that lifts the standard (warlord.ts holds the standard at his place
 * through both), so that he is never drawn at rest through an attack; a tell of more keys than the Roar's
 * holds the Roar's last. To undo: another clip here.
 */
export const PLAIN: Readonly<Record<string, string>> = { 'muster-tell': 'roar-tell', 'muster-strike': 'roar-strike' };
/** The clips whose keys hold the standard in his hands: the Muster Line's two and the Roar's two they fall back to (./carried.ts, FIST, names the fist key by key). */
const IN_HANDS: readonly string[] = [...Object.keys(PLAIN), ...Object.values(PLAIN)];

/** A key of the part that the stronger form alone shows (`dreadentry-2`, `muster-tell-1`): no key of the plain form. */
export function strongerKey(key: string): boolean {
  const clip = key.slice(0, key.lastIndexOf('-'));
  return Object.values(STRONGER).includes(clip) || clip in PLAIN;
}

/** Longest holds in one breath of a held pose, as the opening breathes (./big.ts, HOLDS_A_BREATH: the code's own). */
const HOLDS_A_BREATH = 4;
const TURN = 2 * Math.PI;
const clamp = (v: number, lo: number, hi: number): number => Math.min(Math.max(v, lo), hi);

/** The clip and the number of a key's name: `call-tell-2` is key 2 of `call-tell`. */
function keyOf(frame: string): readonly [string, number] {
  const cut = frame.lastIndexOf('-');
  return [frame.slice(0, cut), Number(frame.slice(cut + 1))];
}

/**
 * The moment the clips are asked with. The rules walk him in his rest (warlord.ts: he paces by his standard and
 * keeps from the rider), to the one place of a standard (`toPlace`) and back toward the banner after a Reave
 * (`back`), and the bag's word is not `move`: where he moves in one of them he shows the walk, where he stands
 * the rest. No entry is played twice: the fight's own word says the entry, so the tick he came on screen is left out.
 */
function momentOf(at: BigMoment): BigMoment {
  const moving = at.speed !== undefined && at.speed > 0;
  if (at.state === TO_PLACE || at.state === BACK) return { ...at, state: moving ? undefined : 'rest', until: undefined, since: undefined, open: false };
  if (at.state === 'rest' && moving) return { ...at, state: undefined, since: undefined, open: false };
  return { ...at, since: undefined };
}

/** His body of a part: the clips of his poses on the times of the kit of his land, and the pose of a moment. */
export function warchiefBody(part: PartName = WARCHIEF_PART): BigBody {
  const keys = partKeys(part), id = keys.look, land = landOf(id);
  const data = buildData(), kit = warlordKit(data, land), times = bigTimes(land), m = codeMotionOfBig();
  const n = (clip: string) => need(keys.clips, clip, part);
  // every key a pose is said to show must be the part's
  for (const [clip, frames] of Object.entries(SHOWN)) {
    for (const frame of frames) {
      const [of, nth] = keyOf(frame);
      if (!(nth >= 1 && nth <= n(of))) throw new Error(`The part ${part} holds no key ${frame}; the Skull-Banner Warchief's pose ${clip} stands on it`);
    }
  }
  // his stronger form: a key for every key of the plain clip it stands for, and a plain clip under every clip of its own
  for (const [plain, strong] of Object.entries(STRONGER)) {
    if (n(strong) !== n(plain)) throw new Error(`The part ${part} holds ${n(strong)} keys of the clip ${strong}; the stronger form stands on the plain form's ${n(plain)} of ${plain}`);
  }
  for (const [strong, plain] of Object.entries(PLAIN)) { n(strong); n(plain); }
  /** The poses of a clip: the card's where SHOWN names them, else the part's painted keys. */
  const poses = (clip: string): number => SHOWN[clip]?.length ?? n(clip);
  const card = (word: keyof typeof CODES, c: { name: string; tellS: number; recoveryS: number }, strikeS: number | null): BigAttack =>
    cardAttack(word, word, { name: c.name, code: CODES[word], tellS: c.tellS, strikeS, recoveryS: c.recoveryS }, poses, times);
  // The raising (warlord-la1.ts, `struck`: he stands open for `warchief.raise_open_s`; warlord.ts, `raise`).
  const raise = Math.max(1, ticksOf(data.number('warchief.raise_open_s'))), quick = ticksOf(settingNumber('boss_flinch_s'));
  const clips: BigClips = {
    entry: even(n('entry'), n('entry') * times.entryKey),
    move: even(n('move'), (n('move') * stepHz()) / bossMovePoseRate(), true),
    rest: even(n('rest'), times.rest),
    flinch: even(n('flinch'), times.flinch),
    deathKeys: n('death'),
    attacks: [
      // Call to Arms: its strike has no time in the rules (the guards step in and the recovery starts).
      card(CALL, kit.call, null),
      card(ROAR, kit.roar, kit.roar.strikeS),
      card(REAVE, kit.reave, kit.reave.strikeS),
      // Muster Line (the stronger form's loop alone plays it): its strike lasts as long as the row marches
      // (warlord.ts: until the row's hazard ends), no time of the card; its one key holds.
      card(MUSTER, kit.muster, null),
    ],
    own: {
      // PICK (the card orders the two poses of the raising and times neither): the heave holds; the stamp that
      // plants it stands the last `boss_flinch_s` of the raising, the plan's one time of a body off its feet.
      [RAISE]: { prefix: HEAVE, clip: heaveClip(raise, quick) },
    },
    times,
    motion: m,
  };
  n('open');

  /** A pose of the clips with the key it shows. */
  const shown = (pose: BigPose): BigPose => {
    const frames = SHOWN[pose.clip];
    if (frames) return { ...pose, frame: frames[clamp(pose.key, 0, frames.length - 1)]! };
    // a clip the data made longer than its painted keys holds its last key
    const [of, nth] = keyOf(pose.frame);
    return nth > (keys.clips[of] ?? nth) ? { ...pose, frame: `${of}-${keys.clips[of]}` } : pose;
  };
  const breath = HOLDS_A_BREATH * times.hold;
  const breathing = (t: number): number => m.squashShare * BIG_SHARES.breath * Math.sin((TURN * t) / breath);

  /** The poses the clips do not hold; undefined where the clips say the pose. */
  const own = (at: BigMoment, now: number): BigPose | undefined => {
    const since = at.stateSince !== undefined ? Math.max(now - at.stateSince, 0) : now;
    // the bag's first tick: the entry's last key, the standard still in his hand
    if (at.state === START) return shown({ frame: '', clip: IN_HAND, key: 0, t: since, squash: breathing(since), tilt: 0, alpha: 1 });
    // THE RUN TO THE FALLEN STANDARD (the signature's pose 2): the one key of the lunge, leaning into the run
    // as the walk leans (./big.ts, BIG_SHARES.walkLean): by the share of his way that goes up or down the
    // screen (./way.ts; upright on a level run and where the item says no way), bobbing with his steps.
    if (at.state === TO_BANNER) {
      return shown({ frame: '', clip: LUNGE, key: 0, t: since, squash: m.squashShare * BIG_SHARES.breath * Math.sin((TURN * 2 * since) / clips.move.ticks), tilt: m.tiltRad * BIG_SHARES.walkLean * leanOf(at.way), alpha: 1 });
    }
    return undefined;
  };

  /** The pose of the form the item asks (STRONGER, PLAIN): `strong`, the item says the stronger picture. */
  const formed = (pose: BigPose, strong: boolean): BigPose => {
    const [of, nth] = keyOf(pose.frame);
    const further = STRONGER[of];
    if (further !== undefined) return strong ? { ...pose, frame: `${further}-${nth}`, plain: pose.frame } : pose;
    const first = PLAIN[of];
    if (first === undefined) return pose;
    const plain = `${first}-${Math.min(nth, keys.clips[first]!)}`;
    return strong ? { ...pose, plain } : { ...pose, frame: plain };
  };
  // held by the rules (./big.ts, `holds`): a pose of his own reads no hit and the whole tick, as the clips' poses do
  const living = (at: BigMoment, now: number): BigPose => formed((holds(at) ? own({ ...at, hitAt: undefined }, Math.floor(now)) : own(at, now)) ?? shown(bigPoseAt(clips, at, now)), at.picture === STRONGER_PICTURE);
  const poseAt = (item: BigMoment, now: number): BigPose => {
    const at = momentOf(item);
    if (at.deadAt === undefined) return living(at, now);
    const t = Math.max(now - at.deadAt, 0);
    // the hitstop: the picture of the tick it died (./big.ts, bigPoseAt), by the word its living item last said
    // where the dead item says one (./big.ts, blowMoment)
    // THE DEAD HOLD NOTHING (./carried.ts, layCarried; ./standard.ts, standardInHand: a dead boss's standard is
    // the part's painter's from the tick he died, standing where the rules held it). So a word of `diedIn` that
    // reads to a key of a card that holds the standard, the Roar's or the Muster Line's tell and strike
    // (IN_HANDS), is not read: he would stand through the freeze with his fist raised and empty, the standard
    // on the ground beside him. He shows the death of before, the picture of a dead item that says no word.
    // FOUND on the landing builder's cuts of Dec 10, 2026, 6:13 PM MT, the first trees with the scene's
    // `diedIn` and this code together: tests/world/bodies/big/carried-death-scene.test.ts l.150, 6 of 6,
    // "tick 0 of his death: roar-tell-1: expected true to be false". NOT BUILT, the better picture: the
    // standard in his fist through the freeze as at the blow (the part's painter is laid before him and reads
    // the part's own item, which says no word of his). To undo: `blow` alone.
    if (t < times.deathHitstop) {
      const blow = living(blowMoment(at), at.deadAt);
      const pose = IN_HANDS.includes(keyOf(blow.frame)[0]) ? living({ ...at, deadAt: undefined }, at.deadAt) : blow;
      return { ...pose, clip: 'hitstop', t };
    }
    return bigPoseAt(clips, at, now);
  };
  // his death's last key (game-plan/boss-cards/LA1-borderland-keep.md l.138): "a short dark-red spray, the banner settling last"
  return { id, part, clips, radiusL: kit.bodyR, shadowShare: bossShadowShare(), poseAt, spray: true };
}

/** The raising over the time he stands open: the heave held, the stamp that ends it. */
function heaveClip(open: number, quick: number): Clip {
  const keys = SHOWN[HEAVE]!.length;
  if (quick * (keys - 1) >= open) return even(keys, open);
  return { name: 'hit', starts: Array.from({ length: keys }, (_, k) => (k < keys - 1 ? 0 : open - quick)), ticks: open, loop: false };
}
