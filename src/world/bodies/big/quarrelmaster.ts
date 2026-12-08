// The Brigand Quarrelmaster, the Marksman of Borderland Keep (game-plan/boss-cards/LA1-borderland-keep.md l.46
// to l.71; the approved picture is EN4-2): a body painted in layers (./layered.ts), its clips timed by the
// rules' own kit of a Marksman's fight (src/sim/boss/marksman.ts) and by his signature (marksman-la1.ts).
//
// WHAT IS PAINTED: the body without bow and arms in its keys (move, rest, flinch, entry, the braced stance),
// the bow with both arms and the crank as a layer that turns at the shoulder, a second picture of it for a
// steep aim down, the hood again to lie over a raised bow; the death and the Reload as whole keys with the bow
// in them (the lead's rulings of Dec 5, 2026, 4:17 and 4:34 AM MT). So an attack has no key of its own: its
// tell, its strike and its recovery are a body key and an angle of the bow, read below from the card's poses.
//
// HIS STRONGER FORM (the card, l.48: "Stronger form EN9-2, drawn: a deeper crossbow bank with a second row of
// bolts and a wheel at its side"; l.70: "Stronger form, levels as the bosses file's table sets: the doubled
// ten-bolt crossbow (EN9-2, drawn). Added attack M4 Bolt Wall as in the table"; the approved picture is EN9-2.
// Both quotes read anew on Dec 7, 2026: the two that stood here before were not the card's words and are
// gone): the item says it by its picture (src/contracts/world.ts,
// WorldItem.picture: "A boss that is no lord: 2 in its stronger form"). The part holds the doubled bow as a
// second level layer with its crank's turn and a second layer of a steep aim down, and the death and the
// Reload again as whole keys with the doubled bow in them; the body keys under the layers are the plain
// form's own. PICK (l.48 and l.70 name the stronger form by its crossbow alone and ask no body key of its own;
// EN9-2 wears the plain form's hood, mantle, quiver and boots): no body key is painted twice, the bow
// alone tells the form. To undo: body keys of its own in the part, and their names in `layOf`. The painter
// (./layered.ts, strongerLaid) lays the stronger form's pictures over the poses `layOf` gives.
//
// The item says (src/scenes/level/model.ts): `state`, the word of the role's bag (start, tell, strike,
// recovery, rest, opening, beat) or the fight's (entry); `stateSince`, `until`; `card`, the code of the card
// played; `angle`, the bag's aim on every tick (the scene's builder's word of 4:19 AM MT).
import { ticksOf } from '../../../sim/contract/ticks';
import { buildData } from '../../../sim/contract/data';
import { marksmanKit } from '../../../sim/boss/marksman';
import type { MarksmanKit } from '../../../sim/boss/marksman';
import { settingNumber } from '../../../data/index';
import { crankGlint } from '../../effects/crank';
import { easeInOut, easeOut } from '../clip';
import type { Clip } from '../clip';
import { stepHz } from '../plan';
import type { BigAttack, BigClips, BigMoment, BigPose } from './big';
import { BIG_SHARES, bigPoseAt, even } from './big';
import { cardAttack, need } from './cards';
import type { Laid, LayeredBody, LayeredPart, Layers } from './layered';
import { BRACE_FRAME, STRONGER_DOWN_FRAME, STRONGER_KEY, layersOf } from './layered';
import type { PartName } from './plan';
import { bigTimes, bossMovePoseRate, bossShadowShare, codeMotionOfBig, landOf, partKeys } from './plan';

/** The part of assets-src/ that holds his keys and his layers. Its id, pack and form are the part's own (keys.json). */
export const QUARRELMASTER_PART: PartName & LayeredPart = 'body-la1-brigand-quarrelmaster';

/** The words the Marksman's bag gives its four attacks, and each one's kit card (src/sim/boss/marksman.ts, the role's last line). */
const FAN = 'fan';
const BURST = 'burst';
const FALLBACK = 'fallback';
const WALL = 'wall';
const CODES = { [FAN]: 'M1', [BURST]: 'M2', [FALLBACK]: 'M3', [WALL]: 'M4' } as const;
/** The bag's words for the tick before its first attack and for a stand (src/sim/boss/marksman.ts, MarksmanPhase; beat.ts). */
const START = 'start';
const BEAT = 'beat';
/** The bag's word for the Reload, in which he stands winded (src/sim/boss/index.ts, BossPhase). */
const OPENING = 'opening';

/**
 * The poses the card gives each part of an attack (l.59 to l.62), as the clips count them: a tell of three (the
 * Bolt Wall's of four), a strike of one, a recovery of three. They are poses of the layers and no painted keys.
 */
const TELL_POSES = 3;
const WALL_TELL_POSES = 4;
const STRIKE_POSES = 1;
const RECOVERY_POSES = 3;
/** The card's entry (l.51) and flinch (l.54): four poses and three, on three painted keys and one. */
const ENTRY_POSES = 4;
const FLINCH_POSES = 3;
/**
 * PICK (l.59: "bow lowered with the crank spinning (signature window)"; l.65: "the crank handle spins by itself
 * with a fast ratchet clatter"; no line counts its turns): the crank goes round this many times in a Fan
 * Volley's recovery. To undo: another count here.
 */
const SPIN_TURNS = 3;
/** The clip of the jam, a state of his own. */
const JAM = 'jam';
/** Longest holds in one breath of a held pose, as the opening breathes (./big.ts, HOLDS_A_BREATH: the code's own). */
const HOLDS_A_BREATH = 4;
const TURN = 2 * Math.PI;
/**
 * The code's own, no number of the game: a hair of a turn. A count of whole ticks puts the handle on the very
 * edge of a picture every few ticks, and the division's last bit then decides which of two pictures shows
 * (MEASURED in tests/world/bodies/big/crank-wind.test.ts before this: one picture held three ticks and the next
 * one, where the pace gives two and two). The hair puts such a turn on its own picture.
 */
const HAIR = 1e-12;

const clamp = (v: number, lo: number, hi: number): number => Math.min(Math.max(v, lo), hi);
const mix = (a: number, b: number, share: number): number => a + (b - a) * share;

/** How far through its key a pose of an even or a tell's clip stands, 0 to 1. */
function intoKey(clip: Clip, key: number, t: number): number {
  const from = clip.starts[key] ?? 0, to = clip.starts[key + 1] ?? clip.ticks;
  return to > from ? clamp((t - from) / (to - from), 0, 1) : 1;
}

interface Times {
  readonly clips: BigClips;
  readonly kit: MarksmanKit;
  /** The ticks from one bolt of a Tracking Burst to the next, and the bolts of one burst. */
  readonly burstGap: number;
  readonly burstCount: number;
  /** The ticks of the Crank Wind's whole window: the setting `quarrel.crank_wind_s`, as the rules count it (src/sim/boss/marksman-la1.ts, `recovers`). */
  readonly wind: number;
}

/**
 * What he shows in a pose: the body key and the bow's angle.
 *
 * AT REST AND WALKING the bow is the level layer held low (`restRad`), whatever the aim (the lead's ruling of
 * 4:17 AM MT: "AT REST THE BOW IS THE LEVEL LAYER held low ... so that rest to aim is one swing and no pop").
 * PICK (the card, l.49: "circles sideways at Walk with the crossbow up"): walking he holds it low as at rest.
 * A bow that followed the rider while he walks would cross the hand-over tick by tick as the rider rides
 * round him, which the lead's line (b) forbids, and the painter keeps no memory to hold it back. To undo: give
 * `move` the aim, stopped short of the hand-over.
 *
 * A TELL (l.59, l.60, l.62): in its first pose the bow swings from low to the locked aim; in the second the
 * crank goes round once (the Bolt Wall: in the second and the third, "crank wound once; crank wound twice");
 * then it is held. THE STRIKE: the bow jumps up by the kick; a Tracking Burst kicks once a bolt. THE RECOVERY:
 * the kick eases back; a half step (the second rest key); the bow lowered to rest, the crank spinning through
 * a Fan Volley's recovery.
 * PICK (l.60: "the bow turns between lines on its pivot"): the bow stands at the newest line's aim from the
 * tick the rules lock it; no turn between two aims is drawn, the painter knowing no aim but the item's.
 * THE CRANK WIND'S SPIN (l.65: "after every Fan Volley the crank handle spins by itself with a fast ratchet
 * clatter ... for `quarrel.crank_wind_s`"; l.50: "At rest the bow is held low across the body and
 * the crank ticks slowly"; l.59: "bow lowered with the crank spinning (signature window)") lasts longer than the Fan Volley's recovery and runs on into the rest.
 * ORDERED by the lead on Dec 7, 2026, 6:53 AM MT: "the handle turns at its fast pace through the WHOLE window
 * the rules give, whatever clip the body is in (the recovery or the rest), and falls back to the slow tick only
 * when the window ends; the window read from the rules state, no number of your own". So: while the moment
 * says the ticks the rules still count (`BigMoment.spin`, ./big.ts), the handle stands the ticks the window
 * has run times the pace on, whatever he shows with a bow in it (the recovery, the rest, the walk the rules
 * give him in that rest, a flinch); the window's length is the setting's, read by name (`Times.wind`). A count
 * the rules hold (a Freeze: marksman-la1.ts, "the spin is counted on the ticks the role is not held") holds
 * the handle with it. WHERE THE MOMENT SAYS NO COUNT (the scene tells none yet) the spin shows through the
 * recovery alone, as before, at the same turn tick for tick, and at rest the crank ticks on a step a rest key.
 * PICK (no line names the handle's pace; SPIN_TURNS above is the recovery's): the fast pace is the recovery's
 * own, SPIN_TURNS in the recovery's ticks, kept to the window's end. To undo: another pace in `spun`.
 *
 * FALL BACK (l.61) HAS NO KEY OF ITS OWN YET: it plays on the entry's keys, which hold the same body shapes
 * (the crouch to spring and the landing: the entry's crouch; the leap with the cloak streaming: the entry's
 * vault; "stands": the entry's third), the bow held low. The bag flung at his feet is not painted.
 */
function layOf(l: Layers, times: Times): (pose: BigPose, at: BigMoment, aim: number, now: number) => Laid {
  const clips = times.clips;
  const attackOfClip = (clip: string): BigAttack | undefined => clips.attacks.find((a) => clip.startsWith(`${a.prefix}-`));
  /** The turns a tick of the fast pace: the Fan Volley's recovery's own. */
  const fanTicks = Math.max(clips.attacks.find((a) => a.prefix === FAN)?.recovery.ticks ?? 1, 1);
  /** How far round the handle stands while the rules count a spin: the window's ticks run, at the fast pace. None where the moment says no count. */
  const spun = (at: BigMoment): number | undefined => (at.spin !== undefined && at.spin > 0 ? (SPIN_TURNS * Math.max(times.wind - at.spin, 0)) / fanTicks + HAIR : undefined);
  const plain = layPlain(l, times, attackOfClip);
  return (pose, at, aim, now) => {
    const laid = plain(pose, at, aim, now), turn = spun(at);
    return turn === undefined || !laid.bow ? laid : { ...laid, bow: { ...laid.bow, turn } };
  };
}

/** What he shows in a pose where the rules count no spin of the crank (`layOf`, above, lays the spin over it). */
function layPlain(l: Layers, times: Times, attackOfClip: (clip: string) => BigAttack | undefined): (pose: BigPose, at: BigMoment, aim: number, now: number) => Laid {
  const clips = times.clips, low = l.restRad, steps = l.crankTurn.length;
  return (pose, at, aim, now) => {
    switch (pose.clip) {
      // whole keys, the bow in them
      case 'death': case 'open': return { body: pose.frame };
      case 'move': return { body: pose.frame, bow: { rad: low, turn: 0 } };
      case 'rest': return { body: pose.frame, bow: { rad: low, turn: steps > 0 ? pose.key / steps : 0 } };
      case 'flinch': {
        // l.54: "1, the hood jerks back; 2, the crossbow dips; 3, it steadies"
        const into = intoKey(clips.flinch, pose.key, pose.t);
        const dip = pose.key <= 0 ? 0 : pose.key === 1 ? easeOut(into) : 1 - easeInOut(into);
        return { body: pose.key <= 0 ? 'flinch-1' : 'rest-1', bow: { rad: low + l.dipRad * dip, turn: 0 } };
      }
      case 'entry': {
        // l.51: "1, it vaults the stakes, cloak flaring; 2, lands in a crouch; 3, stands and swings the crossbow
        // up; 4, a quick turn of the crank, a click". The fourth pose is the braced stance: the crank goes round
        // in its first half and the bow comes down to rest in its second, so that the rest begins without a pop.
        const into = intoKey(clips.entry, pose.key, pose.t);
        if (pose.key <= 1) return { body: `entry-${pose.key + 1}`, bow: { rad: low, turn: 0 } };
        if (pose.key === 2) return { body: 'entry-3', bow: { rad: mix(low, 0, easeInOut(into)), turn: 0 } };
        return { body: BRACE_FRAME, bow: { rad: mix(0, low, easeInOut(clamp(into * 2 - 1, 0, 1))), turn: clamp(into * 2, 0, 1) } };
      }
      case JAM: {
        // l.69: "2, the fumble, bow tipping forward, eyes wide; 3, the jam held, both hands on the bow ...; 4, the
        // crank caught and stopped": the hood jerked back while the bow tips and the crank still runs; held;
        // the bow comes back to rest in the last.
        if (pose.key <= 0) return { body: 'flinch-1', bow: { rad: mix(low, l.tipRad, easeOut(pose.t)), turn: SPIN_TURNS * pose.t } };
        if (pose.key === 1) return { body: 'rest-1', bow: { rad: l.tipRad, turn: 0 } };
        return { body: 'rest-1', bow: { rad: mix(l.tipRad, low, easeInOut(pose.t)), turn: 0 } };
      }
      default:
    }
    const a = attackOfClip(pose.clip);
    if (!a) return { body: 'rest-1', bow: { rad: low, turn: 0 } };
    const part = pose.clip.slice(a.prefix.length + 1);
    if (a.prefix === FALLBACK) {
      if (part === 'tell') return { body: pose.key <= 0 ? BRACE_FRAME : 'entry-2', bow: { rad: low, turn: 0 } };
      if (part === 'strike') return { body: 'entry-1', bow: { rad: low, turn: 0 } };
      return { body: pose.key <= 0 ? 'entry-2' : pose.key === 1 ? 'entry-3' : BRACE_FRAME, bow: { rad: low, turn: 0 } };
    }
    if (part === 'tell') {
      const into = intoKey(a.tell, pose.key, pose.t);
      if (pose.key <= 0) return { body: BRACE_FRAME, bow: { rad: mix(low, aim, easeInOut(into)), turn: 0 } };
      const winds = a.prefix === WALL ? 2 : 1;
      return { body: BRACE_FRAME, bow: { rad: aim, turn: pose.key <= winds ? into : 0 } };
    }
    if (part === 'strike') {
      // a Tracking Burst lets a bolt go every gap from the strike's first tick, each a kick of its own
      let since = pose.t, span = a.strike.ticks;
      if (a.prefix === BURST && times.burstGap > 0) {
        const run = at.stateSince !== undefined ? now - at.stateSince : pose.t;
        since = run < times.burstGap * times.burstCount ? run % times.burstGap : run - times.burstGap * (times.burstCount - 1);
        span = times.burstGap;
      }
      const up = since <= 0 ? 0 : a.prefix === BURST ? 1 - easeOut(clamp(since / span, 0, 1)) : easeOut(clamp(since / span, 0, 1));
      return { body: BRACE_FRAME, bow: { rad: aim - l.kickRad * up, turn: 0, of: aim } };
    }
    // the recovery
    const c = a.recovery, into = intoKey(c, pose.key, pose.t), spin = a.prefix === FAN ? (SPIN_TURNS * pose.t) / Math.max(c.ticks, 1) : 0;
    // a Tracking Burst's last kick is over before its recovery; a volley's eases back through the first pose
    if (pose.key <= 0) return { body: BRACE_FRAME, bow: { rad: aim - (a.prefix === BURST ? 0 : l.kickRad * (1 - easeInOut(into))), turn: spin, of: aim } };
    const lowered = easeInOut(clamp((pose.key - 1 + into) / Math.max(c.starts.length - 1, 1), 0, 1));
    return { body: pose.key === 1 ? 'rest-2' : 'rest-1', bow: { rad: mix(aim, low, lowered), turn: spin } };
  };
}

/**
 * The jam (the card, l.66: "The Quarrelmaster fumbles: it grabs at the spinning crank, the bow tips, and it stands
 * open for `quarrel.jam_open_s`"): the rules play it as a stand of the bag, whose word on the item is `beat`
 * with no card (src/sim/boss/beat.ts: "While a beat or a stand is under way the role's phase is 'beat'"; his
 * signature lays no beat of its own, so a `beat` of his is the jam). Three poses: the fumble and the catch
 * each `quick` ticks long, the hold what lies between. `t` of the pose is the share of its own pose played.
 */
function jamPose(clips: BigClips, quick: number): (at: BigMoment, now: number) => BigPose | undefined {
  return (at, now) => {
    if (at.state !== BEAT) return undefined;
    const m = clips.motion, breath = HOLDS_A_BREATH * clips.times.hold;
    const run = at.stateSince !== undefined ? Math.max(now - at.stateSince, 0) : quick;
    const left = at.until !== undefined ? at.until - now : quick + 1;
    const key = run < quick ? 0 : left <= quick ? 2 : 1;
    const t = key === 0 ? run / quick : key === 2 ? clamp(1 - left / quick, 0, 1) : 0;
    return { frame: key === 0 ? 'flinch-1' : 'rest-1', clip: JAM, key, t, squash: m.squashShare * BIG_SHARES.breath * Math.sin((TURN * run) / breath), tilt: 0, alpha: 1 };
  };
}

/**
 * THE FLINCH IN THE OPENING: A LOOK, NOT THE GAME'S. ORDERED by the lead on Dec 8, 2026, 1:56 AM MT: "(a), THE
 * OPENING, IS THE PLANS WAY ... (a) AS A LOOK FIRST, in his own file for him alone, nothing wired into a round
 * before my look." The plan (game-plan/ENEMIES-bosses.md): l.142, of the opening, "A heavy hit staggers it (a
 * short flinch) but it is never knocked back far"; l.228, "Flinch: `boss_flinch_s` ... over its three keys, on
 * the body's own layer only"; l.1261, the decision D15, "Bosses resist knockback; a heavy hit in an opening
 * staggers", decided "Stagger only in openings". TODAY (./big.ts, the PICK above the flinch's branch of `posed`)
 * the opening keeps its own key and a hit shows as the code's recoil of that key and the flash; the three
 * flinch poses show only in a rest in which he stands, and the rules walk him in his rest.
 * WHILE THIS IS false THE GAME IS AS IT WAS: `openingFlinch` is asked nothing. The look's build sets it true in
 * the working tree alone and says so on its sheet. To undo the whole: this word, `openingFlinch` and its line
 * in `quarrelmasterBody`.
 */
export const FLINCH_IN_THE_OPENING: boolean = false;

/**
 * His flinch's three poses in the opening: from the tick of a hit no guard halved (`hitAt`) for the flinch's
 * length, the pose `bigPoseAt` gives a body that stands at rest and was hit (the baked keys' own law: ./big.ts),
 * so that `layOf` lays it as it lays a flinch (l.54: "1, the hood jerks back; 2, the crossbow dips; 3, it
 * steadies"). Before the hit and from the flinch's end: undefined, and the winded pose stands. A body the rules
 * hold is asked with no hit (./layered.ts, layeredPoseAt), so a Freeze keeps the winded key. WHAT A HIT IS is
 * the scene's (src/scenes/level/model.ts, the event enemyHit: every hit no guard halved that is no tick of a
 * status): no measure of a heavy one is read here, the plan giving none.
 */
export function openingFlinch(clips: BigClips): (at: BigMoment, now: number) => BigPose | undefined {
  return (at, now) => {
    if (at.state !== OPENING || at.hitAt === undefined) return undefined;
    const since = now - at.hitAt;
    if (since < 0 || since >= clips.flinch.ticks) return undefined;
    return bigPoseAt(clips, { ...at, state: 'rest', until: undefined, open: false, speed: 0 }, now);
  };
}

/**
 * HIS DEATH FROM THE WINDED POSE: A LOOK, NOT THE GAME'S. ORDERED by the lead on Dec 8, 2026, 2:21 AM MT: "ONE
 * MORE ROW of that same sheet and nothing built into the game: his death from the winded pose TWO WAYS, step by
 * step: as the game draws it today (winded, flinch-1 upright through the hitstop, then the three poses of the
 * fall), and with the winded pose kept through the hitstop, recoiled as the opening already recoils it, and the
 * fall begun from his knee, with no upright picture between."
 * TODAY the dead item says no word of the state it died in (src/scenes/level/model.ts, layDead: the place, the
 * facing, a speed of 0, `since`, `hitAt`, `deadAt`), so through the hitstop the clips name what a body standing
 * at rest and hit shows, the upright flinch-1, and the fall begins on its first key, death-1, which stands.
 * THE LOOK (`deathFromTheKnee`): through the hitstop the opening's own key as the clips recoil it (./big.ts,
 * the opening's branch of `posed`); then the fall's SECOND key, in which he kneels, through the first key's
 * ticks and its own. PICK (no key of the part shows a fall begun on the knee; the lead: "If the second needs a
 * picture you do not have, say which and paint none before my word"): the second key twice as long. NOT PAINTED
 * and missed by it: the bow going from upright on its butt (the winded keys) to flat on the ground (death-2).
 * WHILE THIS IS false THE GAME IS AS IT WAS. To undo the whole: this word, `deathFromTheKnee`, KNEE_FALL and
 * their lines in `quarrelmasterBody` and `ownPoseOf`.
 */
export const DEATH_FROM_THE_KNEE: boolean = false;
/** The key of the fall in which he kneels, the bow fallen: the second of the three (keys/death-2.png). */
const KNEE_FALL = 'death-2';
/** The look's own, no number of the game: how many ticks after the last tick it saw him winded a death still counts as one in the opening. */
const WINDED_SLACK = 2;

/**
 * The look of his death from the winded pose. IT REMEMBERS, FOR THE SCENE SAYS NOTHING: each tick a living
 * moment of his is asked in the opening is kept by the item's id, and a death within WINDED_SLACK ticks of it
 * counts as a death in the opening. A dead moment that says the opening itself (`state`; no scene says it
 * today) needs no memory. `own` is asked as LayeredBody.ownPose is: of a living moment it keeps the tick and
 * answers nothing; of the hitstop's moment (./layered.ts, layeredPoseAt: the dead moment without its death, at
 * the tick it died; it stands and says no state) it answers the winded key recoiled. `lay` turns the fall's
 * first pose into the kneeling key and leaves every other pose as it was laid.
 */
export function deathFromTheKnee(clips: BigClips): { own: (at: BigMoment, now: number) => BigPose | undefined; lay: (pose: BigPose, at: BigMoment, laid: Laid) => Laid } {
  const windedAt = new Map<number, number>();
  const winded = (at: BigMoment, died: number): boolean => at.state === OPENING || died - (windedAt.get(at.id) ?? Number.NEGATIVE_INFINITY) <= WINDED_SLACK;
  return {
    own: (at, now) => {
      if (at.state === OPENING) { windedAt.set(at.id, now); return undefined; }
      const stands = at.speed === undefined || at.speed <= 0;
      if (at.state !== undefined || at.deadAt !== undefined || !stands || !winded(at, now)) return undefined;
      return bigPoseAt(clips, { ...at, state: OPENING, until: undefined, open: true }, now);
    },
    lay: (pose, at, laid) => (pose.clip === 'death' && pose.key <= 0 && at.deadAt !== undefined && winded(at, at.deadAt) ? { body: KNEE_FALL } : laid),
  };
}

/**
 * The moment the clips are asked with. The rules walk him in his rest (src/sim/boss/marksman.ts, `act`: he
 * backs off while the rider is nearer than he keeps), and the bag's word stays `rest`: a rest in which he
 * moves shows the walk (and no opening: the Reload is the bag's `opening`, in which he stands). The bag's
 * first tick (`start`) is a rest. No entry is played twice: the fight's own word says the entry, so the tick
 * he came on screen is left out.
 */
function momentOf(at: BigMoment): BigMoment {
  const moving = at.speed !== undefined && at.speed > 0;
  if (at.state === 'rest' && moving) return { ...at, state: undefined, since: undefined, open: false };
  if (at.state === START) return { ...at, state: moving ? undefined : 'rest', until: undefined, since: undefined };
  return { ...at, since: undefined };
}

/** The poses of his own: the jam; and, in a look's build alone (FLINCH_IN_THE_OPENING, DEATH_FROM_THE_KNEE), the flinch in the opening and the winded key through the hitstop of a death in it. */
function ownPoseOf(clips: BigClips, knee: ReturnType<typeof deathFromTheKnee> | undefined): (at: BigMoment, now: number) => BigPose | undefined {
  const jam = jamPose(clips, ticksOf(settingNumber('boss_flinch_s')));
  const flinch = FLINCH_IN_THE_OPENING ? openingFlinch(clips) : undefined;
  if (!flinch && !knee) return jam;
  return (at, now) => knee?.own(at, now) ?? jam(at, now) ?? flinch?.(at, now);
}

/** His body of a part: the clips of his poses on the times of the kit of his land. */
export function quarrelmasterBody(part: PartName & LayeredPart = QUARRELMASTER_PART): LayeredBody {
  const keys = partKeys(part), id = keys.look, land = landOf(id);
  const kit = marksmanKit(buildData(), land), times = bigTimes(land), l = layersOf(part);
  const n = (clip: string) => need(keys.clips, clip, part);
  // the keys the poses stand on must be the part's
  for (const [clip, least] of [['move', 1], ['rest', 2], ['flinch', 1], ['entry', 3], ['brace', 1], ['bow', 1], ['bowdown', 1], ['hood', 1]] as const) {
    if (n(clip) < least) throw new Error(`The part ${part} holds ${n(clip)} keys of the clip ${clip}; the Quarrelmaster's poses stand on ${least}`);
  }
  const held = new Set<string>();
  for (const [clip, count] of Object.entries(keys.clips)) for (let i = 1; i <= count; i++) held.add(`${clip}-${i}`);
  // the down layer's turn, where the layers name one: every frame of it the part's
  for (const frame of l.downTurn ?? []) {
    if (!held.has(frame)) throw new Error(`The part ${part} holds no frame ${frame}, which its layers name for the down layer's turn`);
  }
  // his stronger form, where the part holds it: a whole key for every whole key of the plain form, and every frame its layers name
  if (l.stronger) {
    for (const clip of ['death', 'open'] as const) {
      if (n(STRONGER_KEY + clip) !== n(clip)) throw new Error(`The part ${part} holds ${n(STRONGER_KEY + clip)} keys of the clip ${STRONGER_KEY}${clip}; the stronger form stands on the plain form's ${n(clip)}`);
    }
    for (const frame of [...l.stronger.crankTurn, ...(l.stronger.downTurn ?? []), STRONGER_DOWN_FRAME]) {
      if (!held.has(frame)) throw new Error(`The part ${part} holds no frame ${frame}, which its stronger form's layers name`);
    }
  }
  const poses = (tell: number) => (clip: string): number => (clip.endsWith('-tell') ? tell : clip.endsWith('-strike') ? STRIKE_POSES : RECOVERY_POSES);
  const card = (word: keyof typeof CODES, c: { name: string; tellS: number; recoveryS: number }, strikeS: number, tell = TELL_POSES): BigAttack =>
    cardAttack(word, word, { name: c.name, code: CODES[word], tellS: c.tellS, strikeS, recoveryS: c.recoveryS }, poses(tell), times);
  const clips: BigClips = {
    entry: even(ENTRY_POSES, ENTRY_POSES * times.entryKey),
    move: even(n('move'), (n('move') * stepHz()) / bossMovePoseRate(), true),
    rest: even(n('rest'), times.rest),
    flinch: even(FLINCH_POSES, times.flinch),
    openKeys: n('open'),
    deathKeys: n('death'),
    attacks: [
      card(FAN, kit.fan, kit.fan.strikeS),
      card(BURST, kit.burst, kit.burst.strikeS),
      card(FALLBACK, kit.fallback, kit.fallback.leapS),
      card(WALL, kit.wall, kit.wall.strikeS, WALL_TELL_POSES),
    ],
    times,
    motion: codeMotionOfBig(),
  };
  const all: Times = { clips, kit, burstGap: ticksOf(kit.burst.gapS), burstCount: kit.burst.count, wind: ticksOf(settingNumber('quarrel.crank_wind_s')) };
  // a look's build alone (DEATH_FROM_THE_KNEE): the look lays over what `layOf` lays; else `layOf` alone, as before
  const plain = layOf(l, all), knee = DEATH_FROM_THE_KNEE ? deathFromTheKnee(clips) : undefined;
  return {
    id, part, clips, radiusL: kit.bodyR, shadowShare: bossShadowShare(), layers: l,
    lay: knee ? (pose, at, aim, now) => knee.lay(pose, at, plain(pose, at, aim, now)) : plain, momentOf, ownPose: ownPoseOf(clips, knee),
    // the glint of the spinning crank, the effects painter's (src/world/effects/crank.ts): laid on this body's own item by
    // layeredPainter right after its pictures, on the knuckle knuckleOf tells (the lead's ruling of Dec 7, 2026, 4:57 PM MT)
    over: crankGlint,
  };
}
