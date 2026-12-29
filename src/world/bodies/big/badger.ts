// The Powder-Badger, the Bombardier of Borderland Keep (game-plan/boss-cards/LA1-borderland-keep.md l.73 to
// l.98; the approved picture is EN4-3): a body of whole painted keys, laid by the big bodies' painter
// (./painter.ts), its clips timed by the rules' own kit of a Bombardier's fight (src/sim/boss/bombardier.ts)
// and by his signature, Hold Still (bombardier-la1.ts).
//
// HIS STRONGER FORM (the card, l.75: "Stronger form EN9-3, drawn: one great barrel on its back with three lit
// fuses on the lid"; l.99: "Added attack Bo4 Great Barrel"): the item says it by its picture (src/contracts/
// world.ts, WorldItem.picture; ./big.ts, STRONGER_PICTURE). His arrival and the Great Barrel are painted with
// the great barrel; every other clip of the stronger form is the plain form's, the frame of kegs on his back.
// STRONGER and PLAIN say which. WOULD FAULT, and is said in the part's RECIPE.md: in the stronger form he walks
// in under one great barrel and then rests, lobs and rolls with the frame of three kegs on his back.
//
// The item says (src/scenes/level/model.ts): `state`, the word of the role's bag (start, windup, tell, strike,
// recovery, rest, opening, beat) or the fight's (entry); `stateSince`, `until`; `card`, the code of the card
// played. A pose of his is not always a key of its own clip: the card gives more poses than keys were painted
// in some clips, and some poses stand on a key of another clip. SHOWN says which key each such pose shows.
//
// WHAT THE ITEM DOES NOT SAY, and what is shown in its place (each asked of the lead for kit/REQUESTS.md):
//  - A `beat` of his is the singed paw of Hold Still OR the stun of a blast of his own (src/sim/boss/beat.ts:
//    "While a beat or a stand is under way the role's phase is 'beat'", the card ''). PICK: a `beat` shows the
//    singed paw. The self-blast's four keys are in the part and play under a word of their own (`blasted`,
//    the word the role's stand already carries, bombardier.ts selfBlast), which no item says today.
//  - A throw cancelled by the way-out check still shows the throw's poses. Hold Still is separate:
//    bossBodyCues says `lost` while the Badger hunts for the rider with the lit keg in its paw.
import { settingNumber } from '../../../data/index';
import { bombardierKit } from '../../../sim/boss/bombardier';
import { buildData } from '../../../sim/contract/data';
import { ticksOf } from '../../../sim/contract/ticks';
import type { Clip } from '../clip';
import { easeOut } from '../clip';
import { stepHz } from '../plan';
import type { BigAttack, BigClips, BigMoment, BigPose } from './big';
import { BIG_SHARES, STRONGER_PICTURE, attackOf, bigPoseAt, blowMoment, even, holds } from './big';
import { cardAttack, need } from './cards';
import type { BigBody } from './painter';
import { FLAG } from '../../sheets/words';
import type { PartName } from './plan';
import { bigTimes, bossMovePoseRate, bossRunPoseRate, bossShadowShare, codeMotionOfBig, landOf, partKeys } from './plan';
import { leanAt } from './way';

/** The part of assets-src/ that holds his keys. Its id, pack and form are the part's own (keys.json). */
export const BADGER_PART: PartName = 'body-la1-powder-badger';

/**
 * HIS DEATH WITH THE SINGED PAW: THE FALL BEGINS ON THE KEY IN WHICH HE SITS (./big.ts, BigClips.openFall). RULED by
 * the lead on Dec 8, 2026, 4:21 AM MT on his sheet (assets-src/body-la1-powder-badger/proof/, KNEE-FALL.json):
 * "Powder-Badger death-2 (he sits, death-1 stands him up; the jump of his keg is a fault of the keys either way: a
 * row for the keeper, owner you, no cure ordered now)". The key stands through the first key's ticks and its own;
 * the fall takes the ticks it took. A death with no bit `open` on the dead item is the death of before. To undo:
 * this word and its line in the clips of `badgerBody`.
 */
const SIT_FALL = 2;

/**
 * The words the Bombardier's bag gives the regular form's three attacks and the Great Barrel the stronger form's
 * loop adds, and each one's kit card (src/sim/boss/bombardier.ts).
 */
const LOB = 'lob';
const ROLL = 'roll';
const RING = 'ring';
const BARREL = 'barrel';
const CODES = { [LOB]: 'Bo1', [ROLL]: 'Bo2', [RING]: 'Bo3', [BARREL]: 'Bo4' } as const;
/** The bag's words for the tick before its first attack, for the Keg Lob's wind-up and for a stand (bombardier.ts, BombardierPhase; beat.ts). */
const START = 'start';
const WINDUP = 'windup';
const BEAT = 'beat';
/** The word the role's stand carries for the stun of a blast of his own (bombardier.ts, selfBlast): no item says it today. */
const BLASTED = 'blasted';
/** The hunt between a lost throw and the singed paw (Hold Still). */
const LOST = 'lost';
/** The clips of his own poses: the throws of a Keg Lob, the singed paw, the first poses of the opening, the sniff. */
const THROWS = 'lob-throw';
const SINGED = 'singed';
const COUGH = 'open-first';
const SNIFF = 'sniff';
/**
 * The clips of the Great Barrel's tell (the card, l.90, "7: unshoulders the barrel with both arms; sets it down;
 * slaps the lid; first fuse burning; turns to run; running (walk cycle at Run); looks back over its shoulder
 * (held as the last fuse burns)"): the four keys of the wind-up, in which the barrel is painted; the turn; the
 * run's four; the look back.
 */
const SET = 'barrel-tell';
const TURN_TO_RUN = 'barrel-turn';
const RUN = 'barrel-run';
const LOOK = 'barrel-look';

/**
 * Which key a pose shows where it is not the key of its own clip and number (the card's lines, l.85 to l.87,
 * l.97, l.98).
 *  - Keg Lob, recovery, "3: pats the empty slot on its frame; looks at the ring; grins": the grin is the entry's.
 *  - Fuse Roll, recovery, "3: straightens; shades its eyes to watch; claps once": straightened he stands as at rest.
 *  - Powder Ring, tell, "6: unhooks the first keg; drops it to the left; drops one to the right; drops one in
 *    front; drops the last behind; crouches between them, paws over its ears (held)". PICK: three keys are
 *    painted (a keg hoisted, a keg set down, the crouch), so the five poses before the crouch are a keg set
 *    down and a keg hoisted in turn, three set down for the card's four. To undo: one take of the four drops.
 *  - Powder Ring, strike, "it cowers in the safe middle": the tell's crouch. Its recovery, "straight into the
 *    opening pose, first a cough, then soot shaken off, then the sit": the first poses of the opening.
 *  - Hold Still, "3, the yelp, paw flung open, the keg falling; 4, shaking the singed paw, held and breathing
 *    as the opening pose; 5, it relights the match": the relight is the entry's third, where he blows on the match.
 *  - The throws of a Keg Lob: the follow-through of the keg just thrown, then the three poses of the next keg's tell.
 *  - Great Barrel (the stronger form), strike, "1: the barrel bursts as the damage starts". PICK (the card names
 *    the barrel and no pose of his): the look back over his shoulder, a paw before his face, the pose the tell
 *    ends on. Its recovery, "3: wherever it stands, into the opening pose": the first poses of the opening, as
 *    the Powder Ring's three. To undo: other keys here.
 */
const SHOWN: Readonly<Record<string, readonly string[]>> = {
  'lob-recovery': ['lob-rec-1', 'lob-rec-2', 'entry-4'],
  'roll-recovery': ['rest-1', 'watch-1', 'clap-1'],
  'ring-tell': ['ring-tell-2', 'ring-tell-1', 'ring-tell-2', 'ring-tell-1', 'ring-tell-2', 'ring-tell-3'],
  'ring-strike': ['ring-tell-3'],
  'ring-recovery': ['cough-1', 'soot-1', 'open-1'],
  [THROWS]: ['lob-strike-1', 'lob-tell-1', 'lob-tell-2', 'lob-tell-3'],
  [SINGED]: ['hold-2', 'hold-3', 'entry-3'],
  [COUGH]: ['cough-1', 'soot-1'],
  [SNIFF]: ['hold-1'],
  'barrel-strike': ['barrel-look-1'],
  'barrel-recovery': ['cough-1', 'soot-1', 'open-1'],
  [SET]: ['barrel-tell-1', 'barrel-tell-2', 'barrel-tell-3', 'barrel-tell-4'],
  [TURN_TO_RUN]: ['barrel-turn-1'],
  [RUN]: ['barrel-run-1', 'barrel-run-2', 'barrel-run-3', 'barrel-run-4'],
  [LOOK]: ['barrel-look-1'],
};

/**
 * THE STRONGER FORM'S KEYS, clip by clip: the plain clip and the clip that shows in its place while the item
 * says the stronger picture, key for key. The arrival: he comes in backside first under the one great barrel
 * of EN9-3.
 */
export const STRONGER: Readonly<Record<string, string>> = { entry: 'dreadentry' };

/**
 * THE CLIPS THE STRONGER FORM ALONE PLAYS, and the plain clip each falls back to, FRAME BY FRAME ("A painter
 * that has no further picture of a body draws its first", src/contracts/world.ts): each such pose names its
 * plain key (BigPose.plain) and the painter shows it where the book holds no frame of the stronger one. PICK
 * (the plain form has no Great Barrel): the wind-up falls back to the Powder Ring's tell, where he hoists a keg,
 * sets it down and crouches; the turn and the run to his walk; the look back to the watch of a Fuse Roll, a paw
 * shading his eyes. To undo: another clip here.
 */
export const PLAIN: Readonly<Record<string, string>> = { [SET]: 'ring-tell', [TURN_TO_RUN]: 'move', [RUN]: 'move', [LOOK]: 'watch' };

/** A key of the part that the stronger form alone shows (`dreadentry-2`, `barrel-tell-1`): no key of the plain form. */
export function strongerBadgerKey(key: string): boolean {
  const clip = key.slice(0, key.lastIndexOf('-'));
  return Object.values(STRONGER).includes(clip) || clip in PLAIN;
}

/** Longest holds in one breath of a held pose, as the opening breathes (./big.ts, HOLDS_A_BREATH: the code's own). */
const HOLDS_A_BREATH = 4;
const TURN = 2 * Math.PI;
const clamp = (v: number, lo: number, hi: number): number => Math.min(Math.max(v, lo), hi);

/** The clip and the number of a key's name: `lob-tell-2` is key 2 of `lob-tell`. */
function keyOf(frame: string): readonly [string, number] {
  const cut = frame.lastIndexOf('-');
  return [frame.slice(0, cut), Number(frame.slice(cut + 1))];
}

/**
 * The moment the clips are asked with. The rules walk him in his rest (bombardier.ts, `act`: he keeps from the
 * rider and flees him), and the bag's word stays `rest`: a rest in which he moves shows the walk. The bag's first
 * tick (`start`) is a rest. No entry is played twice: the fight's own word says the entry, so the tick he came on
 * screen is left out.
 */
function momentOf(at: BigMoment): BigMoment {
  const moving = at.speed !== undefined && at.speed > 0;
  if (at.state === 'rest' && moving) return { ...at, state: undefined, since: undefined, open: false };
  if (at.state === START) return { ...at, state: moving ? undefined : 'rest', until: undefined, since: undefined };
  return { ...at, since: undefined };
}

/** His body of a part: the clips of his poses on the times of the kit of his land, and the pose of a moment. */
export function badgerBody(part: PartName = BADGER_PART): BigBody {
  const keys = partKeys(part), id = keys.look, land = landOf(id);
  const kit = bombardierKit(buildData(), land), times = bigTimes(land), m = codeMotionOfBig();
  const n = (clip: string) => need(keys.clips, clip, part);
  // every key a pose is said to show must be the part's
  for (const [clip, frames] of Object.entries(SHOWN)) {
    for (const frame of frames) {
      const [of, nth] = keyOf(frame);
      if (!(nth >= 1 && nth <= n(of))) throw new Error(`The part ${part} holds no key ${frame}; the Powder-Badger's pose ${clip} stands on it`);
    }
  }
  // his stronger form: a key for every key of the plain clip it stands for, and a plain clip under every clip of its own
  for (const [plain, strong] of Object.entries(STRONGER)) {
    if (n(strong) !== n(plain)) throw new Error(`The part ${part} holds ${n(strong)} keys of the clip ${strong}; the stronger form stands on the plain form's ${n(plain)} of ${plain}`);
  }
  for (const [strong, plain] of Object.entries(PLAIN)) { n(strong); n(plain); }
  /** The poses of a clip: the card's where SHOWN names them, else the part's painted keys. */
  const poses = (clip: string): number => SHOWN[clip]?.length ?? n(clip);
  const card = (word: keyof typeof CODES, c: { name: string; tellS: number; recoveryS: number }, strikeS: number): BigAttack =>
    cardAttack(word, word, { name: c.name, code: CODES[word], tellS: c.tellS, strikeS, recoveryS: c.recoveryS }, poses, times);
  const gap = ticksOf(kit.lob.gapS), kegs = kit.lob.count, quick = ticksOf(settingNumber('boss_flinch_s'));
  const singed = ticksOf(settingNumber('badger.singed_paw_open_s'));
  // THE HUNT'S LENGTH, by the rules (bombardier.ts, lobOn and `next`; bombardier-la1.ts, `rings` and `recovers`):
  // he loses the rider on the tick of a later throw, a gap after the throw before it, and drops the keg when
  // the ring of that throw before has burst, its tell and its strike after it was thrown.
  const hunt = Math.max(ticksOf(kit.lob.tellS) + Math.max(1, ticksOf(kit.lob.strikeS)) - gap, 1);
  // THE GREAT BARREL'S TIMES, by the rules (bombardier.ts, `act`: "it unshoulders the great barrel ..., sets it
  // down and slaps the lid; then it runs away", from the tick the wind-up ends): the wind-up, and the run's cycle
  // at the gait Run (./plan.ts, bossRunPoseRate).
  const windup = Math.max(ticksOf(kit.barrel.windupS), 1);
  const stride = even(n(RUN), (n(RUN) * stepHz()) / bossRunPoseRate(), true);
  const clips: BigClips = {
    entry: even(n('entry'), n('entry') * times.entryKey),
    move: even(n('move'), (n('move') * stepHz()) / bossMovePoseRate(), true),
    rest: even(n('rest'), times.rest),
    flinch: even(n('flinch'), times.flinch),
    deathKeys: n('death'),
    openFall: SIT_FALL,
    attacks: [
      // The Keg Lob's strike lasts from the first ring's burst to the last's (bombardier.ts, `next`: "The strike
      // lasts until the last ring has burst"): the gaps of the kegs after the first, and the last ring's own time.
      { ...card(LOB, kit.lob, kit.lob.strikeS), strike: even(poses('lob-strike'), ticksOf((kegs - 1) * kit.lob.gapS) + Math.max(1, ticksOf(kit.lob.strikeS))) },
      // The Fuse Roll's strike follows its lane (bombardier.ts, startRoll: the lane's length at his Run): the
      // clip is the longest roll, and a shorter one begins further into it.
      card(ROLL, kit.roll, kit.roll.longL / kit.runLs),
      card(RING, kit.ring, kit.ring.strikeS),
      // Great Barrel (the stronger form's loop alone plays it): the tell's poses are his own (`own`, below)
      card(BARREL, kit.barrel, kit.barrel.strikeS),
    ],
    own: {
      // The wind-up before the first throw (card Bo1): the three poses of a throw's tell, split evenly.
      [WINDUP]: { prefix: 'lob-tell', clip: even(n('lob-tell'), ticksOf(kit.lob.windupS)) },
      // PICK (the card, l.97, orders the poses of Hold Still and times none): the yelp and the relight each
      // stand `boss_flinch_s`, the plan's one time of a body thrown off its feet; the shaken paw holds what
      // lies between. To undo: another time in `quick`.
      [BEAT]: { prefix: SINGED, clip: singedClip(singed, quick) },
      // PICK (the card, l.98, orders the self-blast's four keys and times none): they split the stun evenly.
      [BLASTED]: { prefix: 'blast', clip: even(n('blast'), Math.max(1, ticksOf(kit.stunS ?? 0))) },
      // HOLD STILL, THE HUNT (l.93 "the Badger's ears swing about, hunting"; l.97 "sniffing left and right, the
      // fuse burning short"): he listens, sniffs to the left, sniffs to the right, and the keg's fuse is long,
      // half and a stub. PICK (the card orders the poses and times none): they split the hunt evenly and end
      // on the tick the keg drops (`until`), so the stub is what he holds as he yelps; a hunt the first loop's
      // longer tell made longer holds its first key for the more. To undo: other starts here.
      [LOST]: { prefix: 'hunt', clip: even(n('hunt'), hunt) },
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
    const left = at.until !== undefined ? at.until - now : undefined;
    const since = at.stateSince !== undefined ? Math.max(now - at.stateSince, 0) : undefined;
    if (at.state === 'tell' && attackOf(clips, at.card)?.prefix === LOB) {
      // THE THROWS (card Bo1: "three Landing rings, one per throw; throws are 0.4 s apart"; l.85, "3 per throw:
      // reaches back over the shoulder to pull a keg; touches the match to its fuse; arm cocked back", "the throw
      // follow-through is shown at the throw"). The first keg flies on the tell's first tick, each later one a
      // gap after the one before. PICK (no line times the four poses within a gap): they split it evenly; after
      // the last keg the follow-through is held, breathing, into the strike.
      const lob = clips.attacks[0]!;
      const run = since ?? (left !== undefined ? clamp(lob.tell.ticks + (at.first === true ? times.extraTell : 0) - left, 0, Number.MAX_SAFE_INTEGER) : 0);
      const nth = gap > 0 ? Math.min(Math.floor(run / gap), kegs - 1) : kegs - 1;
      const into = run - nth * gap, parts = SHOWN[THROWS]!.length;
      if (nth >= kegs - 1) return shown({ frame: '', clip: THROWS, key: 0, t: run, squash: breathing(into), tilt: m.tiltRad * (1 - easeOut(clamp(into / Math.max(gap, 1), 0, 1))), alpha: 1 });
      const key = clamp(Math.floor((into * parts) / gap), 0, parts - 1), share = clamp((into * parts) / gap - key, 0, 1);
      // thrown: forward, easing upright; cocked: back, loaded
      const tilt = key === 0 ? m.tiltRad * (1 - easeOut(share)) : key === parts - 1 ? -m.tiltRad * easeOut(share) : 0;
      return shown({ frame: '', clip: THROWS, key, t: run, squash: 0, tilt, alpha: 1 });
    }
    if (at.state === 'tell' && attackOf(clips, at.card)?.prefix === BARREL) {
      // THE GREAT BARREL (card Bo4; the card, l.90, orders the seven poses and times none but by the rules: the
      // wind-up, then "it runs away at Run", then "there it stands", bombardier.ts `act`).
      //  - Through the wind-up the four keys that hold the barrel: unshoulders, sets it down, slaps the lid, the
      //    fuse takes. PICK (no line times the four): they split the wind-up evenly. The barrel is painted in
      //    these keys with its base on the key's ground point from the second on, where the ring's middle is (the
      //    rules set it "where the Bombardier stands when the tell starts"); from the tick the wind-up ends the
      //    set barrel is the effects' painter's piece (body-la1-great-barrel) on the same point.
      //  - From the tick the wind-up ends: the turn, for as long as one key of the run stands; then the run's
      //    cycle while the rules move him; where they stand him (the ring's wall, a wall of the map, a prop),
      //    the look back over his shoulder, held and breathing. PICK ("looks back over its shoulder (held as
      //    the last fuse burns)"; the rules run him as far as his way is open, which may be to the burst): the
      //    look back is shown where he stands, not while the rules still move him, so no held key slides over
      //    the ground. To undo: the look back from the tick the last fuse begins to burn, here.
      const tell = attackOf(clips, at.card)!.tell;
      const run = since ?? (left !== undefined ? clamp(tell.ticks + (at.first === true ? times.extraTell : 0) - left, 0, Number.MAX_SAFE_INTEGER) : 0);
      if (run < windup) {
        const parts = SHOWN[SET]!.length, key = clamp(Math.floor((run * parts) / windup), 0, parts - 1);
        return shown({ frame: '', clip: SET, key, t: run, squash: 0, tilt: 0, alpha: 1 });
      }
      const after = run - windup, each = stride.ticks / SHOWN[RUN]!.length;
      if (after < each) return shown({ frame: '', clip: TURN_TO_RUN, key: 0, t: after, squash: 0, tilt: 0, alpha: 1 });
      if (at.speed !== undefined && at.speed > 0) {
        const into = (after - each) % stride.ticks;
        return shown({ frame: '', clip: RUN, key: clamp(Math.floor(into / each), 0, SHOWN[RUN]!.length - 1), t: into, squash: 0, tilt: m.tiltRad * BIG_SHARES.walkLean * leanAt(at), alpha: 1 });
      }
      return shown({ frame: '', clip: LOOK, key: 0, t: after, squash: breathing(after), tilt: 0, alpha: 1 });
    }
    if (at.state === 'recovery' && (attackOf(clips, at.card)?.prefix === RING || attackOf(clips, at.card)?.prefix === BARREL)) {
      // "Recovery: straight into the opening" (the kit's card Bo3), "Recovery: none for the barrel" (Bo4): no time of its own; the tick it may show is the opening's first pose
      return shown({ frame: '', clip: COUGH, key: 0, t: 0, squash: 0, tilt: 0, alpha: 1 });
    }
    if (at.state === 'opening' || at.state === 'open') {
      // THE OPENING BEGINS WITH THE COUGH AND THE SOOT (l.87: "straight into the opening pose, first a cough,
      // then soot shaken off, then the sit"): the regular form's opening always follows its Powder Ring
      // (bombardier.ts, orderOf), the stronger form's its Great Barrel, whose three poses of a recovery are
      // not named (SHOWN, above). PICK (no line times the two): each stands one key of the entry
      // (`boss_entry_key_s`); the sit holds what is left. To undo: another time here.
      const run = since ?? (left !== undefined ? times.opening - left : undefined);
      const each = times.entryKey, first = SHOWN[COUGH]!.length;
      if (run === undefined || run < 0 || run >= each * first) return undefined;
      const key = Math.floor(run / each), share = run / each - key;
      // the cough bobs him down; the soot is shaken off side to side
      return shown({ frame: '', clip: COUGH, key, t: run, squash: key === 0 ? -m.squashShare * BIG_SHARES.breath * Math.sin(Math.PI * share) : 0, tilt: key === 0 ? 0 : m.tiltRad * BIG_SHARES.walkLean * Math.sin(TURN * 2 * share), alpha: 1 });
    }
    if (at.state === BEAT && !at.open) {
      // a stand that is not open yet (beat.ts: it comes to its place, or waits shut): the keg raised, sniffing (l.97, pose 1)
      return shown({ frame: '', clip: SNIFF, key: 0, t: since ?? 0, squash: breathing(since ?? now), tilt: 0, alpha: 1 });
    }
    return undefined;
  };

  /** The pose of the form the item asks (STRONGER, PLAIN): `strong`, the item says the stronger picture. */
  const formed = (pose: BigPose, strong: boolean): BigPose => {
    const [of, nth] = keyOf(pose.frame);
    // a key of the arrival shown in another clip (the grin after a Keg Lob, the match relit in Hold Still) stays
    // the plain form's: its neighbours in that clip are, and the great barrel would come and go on his back
    const further = pose.clip === of ? STRONGER[of] : undefined;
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
    if (t < times.deathHitstop) return { ...living(blowMoment(at), at.deadAt), clip: 'hitstop', t };
    return bigPoseAt(clips, at, now);
  };
  // his death's last key (game-plan/boss-cards/LA1-borderland-keep.md l.83): "a short dark-red spray and a puff of black
  // powder, fading"; the spray is laid, the puff of powder is not painted
  return { id, part, clips, radiusL: kit.bodyR, shadowShare: bossShadowShare(), poseAt, spray: true,
    behind: part !== BADGER_PART ? undefined : frames => (item, sink, pose, scale, alpha) => {
      // Hold Still: hold-2 includes the falling keg. Carry it into the empty
      // hold-3 cut as a dud, never a lit projectile or a landing ring.
      if (pose.clip !== SINGED || pose.frame !== 'hold-3') return;
      const age = pose.t - quick;
      const life = ticksOf(.48);
      if (age < 0 || age >= life) return;
      const keg = frames('fx-keg/side-1'), puff = frames('fx-keg/puff-soft');
      if (!keg || !puff) return;
      const calm = (item.flags & FLAG.reduceMotion) !== 0;
      const fall = calm ? 1 : Math.min(1, age / ticksOf(.12));
      const t = age / life, side = item.facing;
      // EN4-3: centre at (112,98) in the 130x170 yelp cut, anchored at the boots.
      const x = item.x + side * (.60 + .22 * fall) * scale;
      const y = item.y - (.73 - .56 * fall * fall) * scale;
      sink.picture('fx-keg/side-1', x, y, side * keg.wL * scale, keg.hL * scale,
        side * (fall - 1), 0xffffff, alpha * (1 - t ** 3), keg.ax, keg.ay);
      const haze = (calm ? .35 : .17 + .32 * t) * scale;
      sink.picture('fx-keg/puff-soft', x + side * .20 * scale, y - (.12 + (calm ? 0 : .30 * t)) * scale,
        puff.wL * haze, puff.hL * haze, 0, 0xffffff, alpha * (1 - t), puff.ax, puff.ay);
    } };
}

/** The singed paw over the time he stands open: the yelp, the shaken paw held, the relight that ends it. */
function singedClip(open: number, quick: number): Clip {
  const keys = SHOWN[SINGED]!.length;
  if (quick * (keys - 1) >= open) return even(keys, open);
  return { name: 'hit', starts: Array.from({ length: keys }, (_, k) => (k < keys - 1 ? quick * k : open - quick)), ticks: open, loop: false };
}
