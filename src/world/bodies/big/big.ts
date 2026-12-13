// Which key of a big painted body (a giant, a boss) shows at a moment, and what the code adds to it: pure
// arithmetic on the tick of the rules, with no picture, no clock of the machine and no memory. The same moment
// gives the same pose, live or in a replay.
//
// The keys are whole painted pictures, moved pose to pose by squash and tilt by code: the named fallback of
// kit/03-METHOD.md, taken after three tries at painted layers (assets-src/body-la1-giant-boar-raider/RECIPE.md,
// Layers). The rules this file holds:
//   game-plan/ENEMIES-bosses.md l.216 to l.221   a tell's keys; a strike's; a recovery's; no picture still
//                                                longer than boss_max_still_s; the first loop's extra tell is
//                                                spent in the last tell key (LR79);
//   game-plan/ENEMIES-bosses.md l.225 to l.231   entry, flinch, rest, opening and death (LR108);
//   game-plan/ENEMIES-animation.md l.46 to l.72  the tell's last key at a share of the tell, the snap, the
//                                                strike and the recovery, the small motion of a hold.
import type { WorldItem } from '../../../contracts/world';
import type { Clip } from '../clip';
import { easeInOut, easeOut, keyAt, tellLoad } from '../clip';
import type { CodeMotion } from '../plan';
import type { BigTimes } from './plan';
import { aimOf, leanAt, strikeShareOf, wayOf } from './way';

/** The three clips of one attack of a fight, with its times in ticks as the rules count them. */
export interface BigAttack {
  /** The names the rules give it: the boss module's code name (`hook`) and its card's name (`Giant Hook`). */
  readonly names: readonly string[];
  /** The clips' name in the part: frames are `<prefix>-tell-<n>`, `<prefix>-strike-<n>`, `<prefix>-recovery-<n>`. */
  readonly prefix: string;
  readonly tell: Clip;
  readonly strike: Clip;
  /**
   * The key shown from each start of the strike, where a strike plays a key more than once (the Ogre's Charge:
   * the steps of its run, again and again, then the impact). Without it the strike's starts are its keys in order.
   */
  readonly strikeKeys?: readonly number[] | undefined;
  /**
   * The frames shown from each start of the strike, by the run of the attack the moment names (`BigMoment.run`: the
   * lane of a Pounce Chain it lunges along), where the runs of one attack are painted apart (the Giant Dire Wolf:
   * "Three impacts ... One travel key each"). A moment that names no run shows the first run's; one past the last,
   * the last's. Without it the strike's frames are `<prefix>-strike-<n>`.
   */
  readonly strikeFrames?: readonly (readonly string[])[] | undefined;
  readonly recovery: Clip;
  /**
   * The strike MOVES the body along its aim (a lunge of a Pounce Chain, a Cut-in, a Ram): the body's own word
   * (`travelling`, below). The recovery of such an attack begins from the tilt its strike ended with: the share
   * of its aim that does not go up the screen (./way.ts, strikeShareOf, of `BigMoment.aim`), so that after a
   * leap up the screen the head is not thrown down it as the body lands (row O3442). Absent: the strike stands,
   * and its recovery begins from the whole limit, as every recovery did.
   */
  readonly travels?: boolean | undefined;
}

/** The attack `a`, said to travel (BigAttack.travels). */
export function travelling(a: BigAttack): BigAttack {
  return { ...a, travels: true };
}

/**
 * A clip a body plays through a state of its own (the Ogre's Wall Stun and its Wrong Foot): frames
 * `<prefix>-<n>`. The clip is as long as the state, and ends on the tick the state ends (`until`).
 */
export interface BigOwnClip {
  readonly prefix: string;
  readonly clip: Clip;
  /**
   * The key shown from each start of the clip, where the state shows keys of a clip that holds more (a Pounce
   * Chain's crouch is "the third pose of each Cut-in strike, held"; a Wall Breaker's slam is its strike's
   * impact pose). Without it the clip's starts are the keys in order.
   */
  readonly keys?: readonly number[] | undefined;
}

/**
 * The keys a body walks on where the rules move it no faster than `maxLs` (L a second), in place of `move`'s:
 * frames `<prefix>-<n>`. A body whose card gives it a gait faster than the Walk the rules walk a giant at.
 */
export interface BigPace {
  readonly prefix: string;
  readonly clip: Clip;
  /** The key shown from each start, where the walk plays a key more than once in a stride. */
  readonly keys?: readonly number[] | undefined;
  readonly maxLs: number;
}

export interface BigClips {
  readonly entry: Clip;
  readonly move: Clip;
  /** The walk at the rules' Walk, where the body's own gait is faster and both are painted. Absent: `move` at every speed. */
  readonly pace?: BigPace | undefined;
  readonly rest: Clip;
  readonly flinch: Clip;
  /**
   * The painted keys of the opening, where a body holds more than one: `open-1` the breath in and `open-2` the
   * breath out, each through its half of the code's breath. Absent or one: the one key `open-1`, breathing by code.
   */
  readonly openKeys?: number | undefined;
  /** The painted keys of the death: each stands `times.deathKey`, or its even share of the fall where that is shorter; the last fades to the fall's end (deathShares). */
  readonly deathKeys: number;
  /**
   * THE FALL OUT OF AN OPENING: the death key its fall begins on where it died in its opening, counted from 1 as
   * the frames name it (`death-<n>`). RULED by the lead on Dec 8, 2026, 3:41 AM MT: "the first key of the fall
   * BODY BY BODY through ONE door in big.ts (the clips of a body may name the key its fall begins on out of an
   * opening; absent: death-1, as today)." A body that kneels in its opening and stands in its first death key
   * would stand up to die; which key of a fall kneels no data says, so a body is named here only after its own
   * sheet was looked at. Absent: the first key, as every death (`bigPoseAt`, below).
   */
  readonly openFall?: number | undefined;
  /**
   * THE EASE OUT OF THE OPENING'S KEY: true where the body, killed in its opening, does not switch from the
   * opening's key to the first key of its fall in one tick: through `openEaseTicks` the opening's key stays whole
   * beneath as the hitstop held it and the fall's key grows over it (`bigPoseAt`, BigPose.ease; ./painter.ts).
   * RULED by the lead on Dec 9, 2026, 10:00 PM MT on the Giant Hellhound's sheet (assets-src/
   * body-la6-giant-hellhound/proof/, FALL-SHEET.json; his keys turn from warm brown to grey in that one tick):
   * "C keeps him solid and takes the warmth down evenly. QUESTION 1: YOUR PICK STANDS, C, at the switch out of the
   * openings key ALONE, the ease a third of the time a key of the fall stands". No line of the plan names an ease
   * of a fall (game-plan/ENEMIES-bosses.md l.223, l.231). NAMED BY THE BODY, as the key of its fall is: a body
   * whose keys step in shape and not in colour shows two bodies one over the other through it (the Giant Iron
   * Juggernaut's sheet of the same kind). Absent: the switch in one tick, as every death.
   */
  readonly openEase?: boolean | undefined;
  /**
   * THE RECOVERY INTO THE OPENING: how many keys of the recovery of the body's LAST attack (a giant's added
   * attack, whose loop the rules end in the opening: src/sim/boss/index.ts, afterAttack) are laid BEFORE the
   * opening. Those show through the recovery, spread evenly over its ticks; the opening's key is held; the keys
   * left out show as the opening closes, each through the ticks it stands in the recovery as built, with the
   * recovery's own motion of those ticks (`intoOpening`, below). The same painted keys in another order: none is
   * added and none goes unseen.
   * WHY (seen on the sheets at play, assets-src/body-la1-giant-boar-raider/proof/, INTO-ALL.json): a card's
   * recovery poses end by bringing the body up into its rest (game-plan/boss-cards/LA6-ashen-citadel.md l.194:
   * "3. Scrambles back onto all four claws into prowling rest") and the same line writes the first of them as
   * the opening itself ("1. Skids long across the basalt into the open Opening pose"): played whole before the
   * opening's key, the body went down, came up and was laid low again.
   * RULED by the lead on Dec 10, 2026, 1:08 AM MT on the three sheets of every order of the painted keys (the
   * same folder, INTO-WAYS-1-4.json, INTO-WAYS-5-6.json, INTO-WAYS-7-8.json): "RULED: ROAD C FOR EVERY GIANT,
   * WITH YOUR OWN COUNTS ... A working look under the guard, not called finished." (The door was built on my
   * pick before that word, by the lead's standing word that I build on a held pick unless told no.)
   * game-plan/ENEMIES-bosses.md l.230 says "Opening: one held pose for `boss_opening_s`"; a body that names a
   * count holds it for the opening less the ticks of the keys left out, which the rules still count open.
   * NAMED BY THE BODY, after its own rows of the sheets were looked at. Absent, or no whole
   * number from 1 to the recovery's keys less one, or keys left out that stand as long as the opening: the
   * recovery whole and the opening's key to its last tick, as every body before.
   * KILLED WHILE THE KEYS LEFT OUT SHOW: `blowOf`, below. Where the dead item says the opening's clock it holds
   * the key it showed alive and falls as a standing body; where it says none (every item before the scene writes
   * the clause) it is frozen in the opening's key, one switch of a key at the blow, as before.
   */
  readonly openInto?: number | undefined;
  readonly attacks: readonly BigAttack[];
  /**
   * The clips of the states of its own, by the word the rules say for the state (the boss module's phase:
   * `wallStun`, `wrongFoot`). A body with none, and a moment that does not say when the state ends, show the
   * opening's one key there.
   */
  readonly own?: Readonly<Record<string, BigOwnClip>> | undefined;
  readonly times: BigTimes;
  readonly motion: CodeMotion;
}

/** A clip whose keys split its length evenly. */
export function even(keys: number, ticks: number, loop = false): Clip {
  return { name: 'idle', starts: Array.from({ length: keys }, (_, k) => (ticks * k) / keys), ticks, loop };
}

/**
 * The code's own, no number of the game: how near a whole number a quotient of two of the plan's times must
 * stand to be that whole number. The plan's times are decimals and the machine's are not: a tell that is a whole
 * count of key times by the plan can stand a hair over it by the machine, whose ceiling then asked one key more
 * than any card paints, and the body was not drawn while that key was asked (found by /root/bodies_builder on the
 * Siege Sapper's Lit Fuse; tests/world/bodies/big/tell-keys.test.ts). THE SAME ROUNDING as the regular bodies'
 * (../clip.ts, `wholeKeys`, his sha 07e3dc2f6484291528af14db3c13f765866692c3), so the two files do not round two
 * ways.
 */
const WHOLE_WITHIN = 1e-9;

/**
 * The plan's `ceil` of a count of keys: the whole number it stands at, or the next one up. Exported: every count
 * of tell keys of a big body asks this word and types no ceiling of its own (the lead's word of Dec 5, 2026).
 */
export function wholeKeys(count: number): number {
  const near = Math.round(count);
  return Math.abs(count - near) < WHOLE_WITHIN ? near : Math.ceil(count);
}

/**
 * The keys of a boss's tell of `tellS` seconds (ENEMIES-bosses.md l.216: one key for every boss_tell_pose_every_s,
 * never fewer than boss_tell_pose_min; the painted count wins if larger): key k of n at
 * lastShare x T x (k - 1) / (n - 1), the last held to the tell's end (ENEMIES-animation.md l.47, l.48).
 */
export function bigTell(tellS: number, tellTicks: number, painted: number, t: BigTimes): Clip {
  const n = Math.max(t.tellKeysMin, wholeKeys(tellS / t.tellKeyEveryS), painted);
  return { name: 'windup', starts: Array.from({ length: n }, (_, k) => (t.tellLastKeyShare * tellTicks * k) / (n - 1)), ticks: tellTicks, loop: false };
}

/** The state of a fight's body as the painter reads it. */
export type BigState = 'entry' | 'move' | 'tell' | 'strike' | 'recovery' | 'rest' | 'open';
/**
 * The words the rules and the scene may say for a state: the boss module's own (src/sim/boss/index.ts,
 * BossPhase: entry, approach, tell, strike, recovery, rest, opening, wallStun, wrongFoot) and those of R7 of
 * kit/REQUESTS.md for a regular (move, tell, strike, recover).
 */
const STATES: Readonly<Record<string, BigState>> = {
  entry: 'entry', approach: 'move', move: 'move', tell: 'tell', strike: 'strike', recovery: 'recovery', recover: 'recovery',
  rest: 'rest', opening: 'open', open: 'open', wallStun: 'open', wrongFoot: 'open',
};

/**
 * What the scene's item may say of a big body's moment. Every field but `id` and `open` is optional: what the
 * item does not say, the body does not show. `state`, `until`, `card` and `first` are asked of the lead for
 * kit/REQUESTS.md (the fight's body gets them from state.boss.own: phase, until, attack, and whether the first
 * loop's extra tell runs); `speed`, `since`, `hitAt` and `deadAt` the item holds today. Ticks are ticks of the rules.
 */
export interface BigMoment {
  readonly id: number;
  readonly state?: string | undefined;
  /** The tick the state ends. */
  readonly until?: number | undefined;
  /** The attack it plays, by a name of `BigAttack.names`. Absent: the first attack. */
  readonly card?: string | undefined;
  /** True while a tell carries the first loop's extra hold (LR79): a caller that knows it (the dev page) says it. */
  readonly first?: boolean | undefined;
  /**
   * The first tick of the state, as the scene's item says it (WorldItem.stateSince). The scene says no `first`:
   * "Whether a tell is the card's first is the painter's to reckon (`until` less `stateSince` beside the card's
   * tell)" (src/contracts/world.ts). A tell that runs longer than its card's own carries the extra hold.
   */
  readonly stateSince?: number | undefined;
  /**
   * The run of the attack it plays, from 0: the lane of a Pounce Chain it tells or lunges along (the boss module's
   * `run`, src/sim/boss/index.ts). The scene's item says none today (asked of the lead for kit/REQUESTS.md): a
   * caller that knows it (the dev page, a test) says it; without it every run shows the first run's keys.
   */
  readonly run?: number | undefined;
  readonly since?: number | undefined;
  readonly hitAt?: number | undefined;
  readonly speed?: number | undefined;
  /**
   * The way the body moves this tick (the item's `moveAngle`: ./way.ts), in radians as `angle` is, a quarter
   * turn down the screen, not mirrored by the side. Absent: it stands, or the caller says none. A walk and a
   * ride lean by it (./way.ts, leanOf), and a strike that goes up the screen keeps of its forward tilt the share
   * that does not go up (./way.ts, strikeShareOf); nothing else reads it.
   */
  readonly way?: number | undefined;
  /**
   * The aim of the body's act (the item's `angle`: ./way.ts, aimOf), in radians as `way` is. It stands where
   * the body stands too: in a recovery, where the item says no way, it is the aim the strike went by
   * (src/contracts/world.ts, `angle`). Read in the recovery of an attack that travels and nowhere else
   * (BigAttack.travels). Absent: the caller says none.
   */
  readonly aim?: number | undefined;
  readonly deadAt?: number | undefined;
  /** The body is open (the scene's flag `open`). */
  readonly open: boolean;
  /** Which picture of its entry the item asks (WorldItem.picture). Absent: the first. */
  readonly picture?: number | undefined;
  /**
   * The rules hold it (the item's bit of a stun: a Freeze, game-plan/GAME-PLAN-systems.md l.175, "it cannot move
   * or attack"): it stands in one key with no motion of the code's (`alive`, below). Absent: it is not held.
   */
  readonly held?: boolean | undefined;
  /**
   * The ticks the rules still count of a spin of the body's crank, this one counted (the Quarrelmaster's Crank
   * Wind: src/sim/boss/marksman-la1.ts, `crankWindOwn(fight).left` on every tick `crankSpins(fight)` is true).
   * Absent: the rules count none. A count of the rules' ticks, no tick of a clock.
   */
  readonly spin?: number | undefined;
  /**
   * On a dead item: the word of `state` its living item said at the last tick the scene saw it alive (`blowMoment`,
   * below; the contract builder's sha 55453da89870e61c4fb8fc46a0f7e5e99c1a3d15). With it the item says `card`,
   * `stateSince` and `until` as that living item said them. Absent: it said none, or the scene lays no word yet.
   */
  readonly diedIn?: string | undefined;
}

/**
 * The picture of a boss's stronger form: the first further picture inside its entry (src/contracts/world.ts,
 * WorldItem.picture: "Absent: 1, the body's first picture ... A boss that is no lord: 2 in its stronger form").
 * The contract's order and no number of the rules; tests/world/bodies/big/stronger.test.ts holds it to the
 * scene's own word for it (src/scenes/level/kinds.ts, FURTHER_PICTURE).
 */
export const STRONGER_PICTURE = 2;

export function bigMomentOf(item: WorldItem, openFlag: number, heldFlag = 0): BigMoment {
  // `spin` is the contract's own word (src/contracts/world.ts: the ticks a body's crank still spins, the rules' own
  // count on every tick the crank spins, absent otherwise) and is read off the item as it stands, by no cast.
  const more = item as WorldItem & { state?: unknown; stateSince?: unknown; until?: unknown; card?: unknown; first?: unknown; run?: unknown; diedIn?: unknown };
  return {
    id: item.id,
    state: typeof more.state === 'string' ? more.state : undefined,
    // the word of a dead item (`blowMoment`, below): read as the living words are, absent on every item until the scene lays it
    diedIn: typeof more.diedIn === 'string' ? more.diedIn : undefined,
    until: typeof more.until === 'number' ? more.until : undefined,
    card: typeof more.card === 'string' ? more.card : undefined,
    first: more.first === true,
    stateSince: typeof more.stateSince === 'number' ? more.stateSince : undefined,
    run: typeof more.run === 'number' ? more.run : undefined,
    since: item.since, hitAt: item.hitAt, speed: item.speed, way: wayOf(item), aim: aimOf(item), deadAt: item.deadAt,
    open: (item.flags & openFlag) !== 0,
    picture: item.picture,
    // a caller that names no bit of a hold asks none (the Captain of ../battlement.ts): its body plays as before
    held: (item.flags & heldFlag) !== 0,
    // a whole count above none; anything else is no word
    spin: typeof item.spin === 'number' && Number.isInteger(item.spin) && item.spin > 0 ? item.spin : undefined,
  };
}

/** A pose: the frame's name within the part, and what the code adds. */
export interface BigPose {
  /** `<clip>-<key from 1>`: `hook-tell-3`, `rest-1`. */
  readonly frame: string;
  readonly clip: string;
  /** The key within the clip, from 0. */
  readonly key: number;
  /** Ticks into the clip. */
  readonly t: number;
  /** The height's change as a share of the height: above 0 taller, under 0 squashed. Within the plan's limit. */
  readonly squash: number;
  /** The lean in radians, toward the facing above 0 and away from it under 0. Within the plan's limit. */
  readonly tilt: number;
  readonly alpha: number;
  /**
   * A second key laid over the first, where a body is painted in two layers that share one canvas and one anchor
   * (the Fox Plunder-Rider: the rider over the galloping boar, ./fox.ts): `frame`, its name within the part; `dy`,
   * how far it is moved from the first key's feet, in L of the picture's own space, above 0 down the screen. It
   * takes the first key's squash, lean, strength and hit (./painter.ts). Absent: one key.
   */
  readonly over?: { readonly frame: string; readonly dy: number } | undefined;
  /**
   * The plain form's key of this pose, where `frame` is a further picture's (a boss's stronger form): the
   * painter shows it where the book holds no `frame` ("A painter that has no further picture of a body draws
   * its first", src/contracts/world.ts, WorldItem.picture), so that a pack made before the further picture was
   * painted shows the body whole, frame by frame. Absent: `frame` alone.
   */
  readonly plain?: string | undefined;
  /**
   * THE KEY IT EASES OUT OF (BigClips.openEase), through the ease alone: `frame`, the key before, with the
   * `squash` and the `tilt` it was last drawn with, laid WHOLE beneath this pose's key at the body's strength;
   * `grown`, the share of that strength this pose's own key is laid at over it, above 0 and under 1 and growing.
   * The body stays solid: nothing of the ground shows through it (./painter.ts). Absent: one key, as every pose.
   */
  readonly ease?: { readonly frame: string; readonly squash: number; readonly tilt: number; readonly grown: number } | undefined;
  /**
   * True where the body is laid to the side AWAY from its aim (./painter.ts, drawnSide): a body that rides on,
   * away from the one it aims at, through a wind-up and a strike aimed behind it. The scene turns every body to
   * its aim on the first step of a wind-up and holds it there through the strike (src/scenes/level/bodies.ts,
   * TURN_LOCKED_STATES; game-plan/ENEMIES-behaviours.md l.618); a body painted to throw BACKWARD from the saddle
   * would then gallop backward and throw away from its aim (O1840 of work/OWED.md: ./fox.ts). Absent: the
   * item's own side, as every other pose.
   */
  readonly away?: boolean | undefined;
}

// ---- the shares of the plan's two limits that the code motion uses ----
// PICKS, every one a share of `enemy_squash_height_share` or of `enemy_facing_tilt_deg` (game-plan/
// ENEMIES-animation.md l.29 gives the two limits, l.32 and l.33 give them to a giant and a boss, l.71: "the
// amplitude stays under the squash limit"). The plan gives the limits and not their use clip by clip; the shares
// are /root/bodies_builder's of the regular (src/world/bodies/clip.ts), so that a giant moves as the regular it grows from.
/** The breath of a body that stands and the bob of its walk: half the limit, up and down. */
const BREATH_SHARE = 1 / 2;
const WALK_LEAN_SHARE = 1 / 2;
/** How deep the tell sinks at its loaded pose, and what is left of the limit for the tremble. */
const LOAD_SHARE = 3 / 4;
const TREMBLE_SHARE = 1 - LOAD_SHARE;
/** The tremble's size where the hold begins, as a share of its size at the release: it builds, never settles (l.72). */
const TREMBLE_FROM = 1 / 2;
/** Trembles in one longest hold. */
const TREMBLES_A_HOLD = 3;
/** The hunch of the first recovery key: half the limit, gone by the clip's end. */
const HUNCH_SHARE = 1 / 2;
/** The recoil of a hit, where the flinch keys do not show: half the limit, gone by the flinch's end. */
const RECOIL_SHARE = 1 / 2;
/** The shares that say how far off its painting a key is ever drawn: src/world/bodies/big/top.ts reads them for a body's one top. */
export const BIG_SHARES = { breath: BREATH_SHARE, walkLean: WALK_LEAN_SHARE, load: LOAD_SHARE, tremble: TREMBLE_SHARE, recoil: RECOIL_SHARE } as const;
/**
 * Longest holds in one breath of a body that holds one key (the opening; a strike of one key). PICK
 * (ENEMIES-bosses.md l.219: "Every hold has small motion (breath ...), so no picture stands frozen longer than"
 * boss_max_still_s): one breath in and out over four such holds, so that a quarter of a breath is one hold.
 */
const HOLDS_A_BREATH = 4;
const TURN = 2 * Math.PI;
/** The golden section: two bodies of neighbouring ids stand apart by it in a loop. The code's own, no number of the game. */
const APART_SHARE = (Math.sqrt(5) - 1) / 2;

function phased(now: number, id: number, ticks: number): number {
  const own = ((id * APART_SHARE) % 1) * ticks;
  return (((now + own) % ticks) + ticks) % ticks;
}
const clamp = (v: number, lo: number, hi: number): number => Math.min(Math.max(v, lo), hi);

/** The attack a moment names; the first where it names none or one this body does not have. */
export function attackOf(clips: BigClips, card: string | undefined): BigAttack | undefined {
  return (card !== undefined ? clips.attacks.find((a) => a.names.includes(card)) : undefined) ?? clips.attacks[0];
}

/**
 * The recovery into the opening of a body that names one (BigClips.openInto): the attack, the keys laid before
 * the opening and the ticks the keys left out stand in the recovery as built. Undefined where the body names none
 * or names what cannot be laid.
 */
function intoOpening(clips: BigClips): { readonly a: BigAttack; readonly kept: number; readonly tail: number } | undefined {
  const kept = clips.openInto, a = clips.attacks[clips.attacks.length - 1];
  if (kept === undefined || a === undefined || !Number.isInteger(kept) || kept < 1 || kept >= a.recovery.starts.length) return undefined;
  const tail = a.recovery.ticks - a.recovery.starts[kept]!;
  return tail < clips.times.opening ? { a, kept, tail } : undefined;
}

/**
 * `way`, in a strike alone: the way the body goes (BigMoment.way). `kept`, in a recovery alone: the first keys of
 * it that show, spread evenly over its ticks (BigClips.openInto). `aim`, in a recovery alone: the aim of the act
 * (BigMoment.aim), read where the attack travels (BigAttack.travels).
 */
function attackPose(clips: BigClips, a: BigAttack, state: 'tell' | 'strike' | 'recovery', left: number, extra: number, run: number | undefined, way: number | undefined, kept?: number, aim?: number): BigPose {
  const m = clips.motion, sq = m.squashShare, tilt = m.tiltRad, hold = clips.times.hold;
  if (state === 'tell') {
    // the first loop's extra tell is spent in the last key: the keys run on the card's own tell (LR79)
    const whole = a.tell.ticks + extra;
    const t = clamp(whole - left, 0, whole);
    const key = keyAt(a.tell, t), load = tellLoad(a.tell, Math.min(t, a.tell.ticks));
    const holdFrom = a.tell.starts[a.tell.starts.length - 1]!;
    let tremble = 0;
    if (t >= holdFrom && whole > holdFrom) {
      const build = TREMBLE_FROM + (1 - TREMBLE_FROM) * ((t - holdFrom) / (whole - holdFrom));
      tremble = TREMBLE_SHARE * build * Math.sin((TURN * (t - holdFrom) * TREMBLES_A_HOLD) / hold);
    }
    // it sinks and leans away from where the blow will go: loaded like a drawn bow
    return { frame: `${a.prefix}-tell-${key + 1}`, clip: `${a.prefix}-tell`, key, t, squash: -sq * (LOAD_SHARE * load + tremble), tilt: -tilt * load, alpha: 1 };
  }
  if (state === 'strike') {
    const c = a.strike, t = clamp(c.ticks - left, 0, c.ticks), at = keyAt(c, t), key = a.strikeKeys?.[at] ?? at;
    // the snap: full back on the tell's last tick, full forward on the strike's first (less forward where the
    // strike goes up the screen: ./way.ts, strikeShareOf); a strike of one long key (a bellow) shakes on, so that
    // it never stands still
    const shake = c.ticks / c.starts.length > hold ? TREMBLE_SHARE * Math.sin((TURN * t * TREMBLES_A_HOLD) / hold) : 0;
    const runs = a.strikeFrames;
    const named = runs && runs.length > 0 ? runs[clamp(Math.floor(run ?? 0), 0, runs.length - 1)]![at] : undefined;
    return { frame: named ?? `${a.prefix}-strike-${key + 1}`, clip: `${a.prefix}-strike`, key, t, squash: sq * ((1 - TREMBLE_SHARE) * (1 - easeOut(t / c.ticks)) + shake), tilt: tilt * strikeShareOf(way), alpha: 1 };
  }
  const c = a.recovery, t = clamp(c.ticks - left, 0, c.ticks), share = t / c.ticks;
  const key = kept === undefined ? keyAt(c, t) : Math.min(Math.floor(share * kept), kept - 1);
  // forward and down, easing to upright: never back past upright, never toward the tell (ENEMIES-animation.md l.64).
  // Where the strike travelled it begins from the tilt that strike ended with (BigAttack.travels, row O3442): a
  // working pick until measured at play. To undo: `from` is 1.
  const from = a.travels === true ? strikeShareOf(aim) : 1;
  return { frame: `${a.prefix}-recovery-${key + 1}`, clip: `${a.prefix}-recovery`, key, t, squash: -sq * HUNCH_SHARE * Math.sin(Math.PI * share), tilt: tilt * from * (1 - easeInOut(share)), alpha: 1 };
}

/** How far back a hit still throws the body at `now`: 1 on the hit's tick, 0 from the flinch's end. */
function recoilAt(clips: BigClips, at: BigMoment, now: number): number {
  if (at.hitAt === undefined) return 0;
  const t = now - at.hitAt;
  return t >= 0 && t < clips.flinch.ticks ? 1 - easeOut(t / clips.flinch.ticks) : 0;
}

/**
 * A walking or riding pose thrown back by a hit leans no farther back than its walk leans (`most`, the walk's
 * share of the tilt limit, in radians): going up the screen the head is lifted already (./way.ts), and the
 * recoil lifts it on only to that share, so the pose lies under the row of its key (./top.ts, keyMotion: a
 * walk's lean) as it did when every walk leaned forward.
 */
export function walkKept(pose: BigPose, most: number): BigPose {
  return pose.tilt < -most ? { ...pose, tilt: -most } : pose;
}

/** A pose of a clip the fight's script or a card plays, with a hit's recoil added by code, inside the limits. */
export function recoiled(clips: BigClips, pose: BigPose, at: BigMoment, now: number): BigPose {
  const back = recoilAt(clips, at, now);
  if (back <= 0) return pose;
  const m = clips.motion;
  return { ...pose, squash: clamp(pose.squash - m.squashShare * RECOIL_SHARE * back, -m.squashShare, m.squashShare), tilt: clamp(pose.tilt - m.tiltRad * RECOIL_SHARE * back, -m.tiltRad, m.tiltRad) };
}

/**
 * The ticks of the first loop's extra hold a tell carries (LR79): the whole of it where the caller says `first`;
 * else what the tell runs longer than its card's own, by the item's `stateSince` and `until`, never more than
 * the extra hold. PICK (src/contracts/world.ts: "the painter's to reckon"): a tell the rules shift while the body
 * is held reads as a longer tell, so the keys do not stand still through that hold. To undo: answer 0 here
 * where `first` is not true.
 */
function extraTellOf(clips: BigClips, a: BigAttack, at: BigMoment): number {
  if (at.first === true) return clips.times.extraTell;
  if (at.stateSince === undefined || at.until === undefined) return 0;
  return clamp(at.until - at.stateSince - a.tell.ticks, 0, clips.times.extraTell);
}

/**
 * The words of a state a hold stops nothing of (src/sim/boss/index.ts, `frozen`: "During a tell or a strike ...
 * the attack's timing does not change"; a signature's beat, a Pounce Chain's crouch and a Wall Breaker's slam stand
 * inside their attack; "the entry walk of LR108 is not held; its keys keep their time").
 */
const FREE_OF_A_HOLD: readonly string[] = ['entry', 'tell', 'strike', 'sign', 'crouch', 'slam'];

/**
 * The pose of a living body.
 * RULED Dec 6, 2026 (the lead, 7:48 AM MT, on PICK 2 of the report of 7:43 AM MT): "A HELD GIANT HOLDS HIS KEY as
 * a regular does" (../clip.ts: a held body "stands in one key with no motion of the code's until it thaws or
 * dies"). SEEN BEFORE IT, counted over the judged and stored rides of main fe55e8f6 (dev/flinch-count.mjs): the
 * Giant Boar Raider named a flinch key in 10 held steps of his walk and the Ogre in 82 held steps of his rest,
 * and a giant held in his walk walked on in place (the walk's keys run by the picture's clock).
 * A body is held here where the item's bit says so, the speed told is not above 0 (the rules stand a held body;
 * one that travels is not held by them, and no key is pinned under a body that travels) and its state is none of
 * FREE_OF_A_HOLD. Then: no hit is read (no flinch key, no recoil); every clock of the rules is read at the whole
 * tick (the rules move a held state's end on by one each tick, so the time left stands, and the share between
 * two ticks would shake it); and a clip that runs by the picture's own clock stands at its first key.
 * PICK (no line of the plan names the key of a frozen giant; a regular stands in its idle's first key): where the
 * rules' own clock names the key (a rest, a recovery, a state of its own) it is the key he stood in as the ice
 * closed; a walk stands in the walk's first key, a rest with no end in the rest's first, the opening in its
 * first. To undo: `held` false in bigMomentOf.
 */
function alive(clips: BigClips, at: BigMoment, now: number): BigPose {
  return holds(at) ? posed(clips, { ...at, hitAt: undefined }, Math.floor(now), true) : posed(clips, at, now, false);
}

/** Whether the body of this moment is drawn held: the one rule of `alive`, for a body that poses by code of its own (./fox.ts). */
export function holds(at: BigMoment): boolean {
  return at.held === true && !(at.speed !== undefined && at.speed > 0) && !(at.state !== undefined && FREE_OF_A_HOLD.includes(at.state));
}

/** The pose of a living body at `now`; `still`: the clips that run by the picture's own clock stand at their first key. */
function posed(clips: BigClips, at: BigMoment, now: number, still: boolean): BigPose {
  const m = clips.motion, sq = m.squashShare, tilt = m.tiltRad, times = clips.times;
  const state = at.state !== undefined ? STATES[at.state] : undefined;
  const left = at.until !== undefined ? at.until - now : undefined;
  const clock = (ticks: number): number => (still ? 0 : phased(now, at.id, ticks));
  if ((state === 'tell' || state === 'strike' || state === 'recovery') && left !== undefined) {
    const a = attackOf(clips, at.card), into = state === 'recovery' ? intoOpening(clips) : undefined;
    if (a) return recoiled(clips, attackPose(clips, a, state, left, state === 'tell' ? extraTellOf(clips, a, at) : 0, at.run, at.way, into && into.a === a ? into.kept : undefined, at.aim), at, now);
  }
  const own = at.state !== undefined ? clips.own?.[at.state] : undefined;
  if (own && left !== undefined) {
    // a state of its own, key by key to the tick it ends; a key that stands long breathes hard, as the opening does
    const c = own.clip, t = clamp(c.ticks - left, 0, c.ticks), shown = keyAt(c, t), key = own.keys?.[shown] ?? shown, breath = HOLDS_A_BREATH * times.hold;
    return recoiled(clips, { frame: `${own.prefix}-${key + 1}`, clip: own.prefix, key, t, squash: sq * BREATH_SHARE * Math.sin((TURN * t) / breath), tilt: 0, alpha: 1 }, at, now);
  }
  if (at.state === 'opening' && left !== undefined) {
    // THE KEYS LEFT OUT OF THE RECOVERY, as the opening closes (BigClips.openInto): what the recovery as built
    // showed over its last ticks, tick for tick, so that the body comes up out of its opening into its walk. Read
    // by the rules' own clock of the opening and by no other: an opening that says no end holds its key.
    const into = intoOpening(clips);
    if (into && left <= into.tail) return recoiled(clips, attackPose(clips, into.a, 'recovery', left, 0, undefined, undefined), at, now);
  }
  if (state === 'open' || (state === undefined && at.open)) {
    // one held pose, breathing hard: the pose the rider reads as his opening (ENEMIES-bosses.md l.229). A body
    // painted breathing in and breathing out shows each key through its half of the code's breath: the breath in
    // while the code draws it taller, the breath out while it sinks.
    const breath = HOLDS_A_BREATH * times.hold, t = clock(breath);
    const key = (clips.openKeys ?? 1) > 1 && t >= breath / 2 ? 1 : 0;
    return recoiled(clips, { frame: `open-${key + 1}`, clip: 'open', key, t, squash: sq * BREATH_SHARE * Math.sin((TURN * t) / breath), tilt: 0, alpha: 1 }, at, now);
  }
  // the entry: by the fight's own clock where the item says it, else from the tick the body came on screen
  const entered = state === 'entry' && left !== undefined ? clips.entry.ticks - left : state === undefined && at.since !== undefined && !still ? now - at.since : -1;
  if (state === 'entry' || (entered >= 0 && entered < clips.entry.ticks)) {
    const c = clips.entry, t = clamp(entered, 0, c.ticks), key = keyAt(c, t);
    // each key lands with weight: tall on its first tick and settled by its end
    const into = (t - c.starts[key]!) / (c.ticks / c.starts.length);
    return recoiled(clips, { frame: `entry-${key + 1}`, clip: 'entry', key, t, squash: sq * BREATH_SHARE * Math.cos(Math.PI * into) * (1 - into), tilt: 0, alpha: 1 }, at, now);
  }
  // PICK (game-plan/ENEMIES-bosses.md l.228: the flinch is "on the body's own layer only" and "never restarts,
  // retargets or delays a tell, a strike or a recovery"; with whole painted keys there is no layer under the
  // attack's pose): the three flinch keys show where the body stands at rest; in a tell, a strike, a recovery,
  // the opening and the entry the key stays the clip's own and the hit shows as the code's recoil and the flash.
  // RULED Dec 6, 2026 (the lead, 5:34 AM MT, for every giant and boss with no code of its own): "where the speed
  // told is above 0 a hit recoils the move's key by code and the walk's keys go on; the three baked keys only
  // where he stands." SEEN AT PLAY before it (LA1.1, rider all, seed 20261202, the wide window): the Giant Boar
  // Raider wore a flinch key in 117 of the 140 steps of his approach and 176 of the 189 of his rest, walking in
  // every one, and two keys of his walk were named in no step of the fight. He moves where the item's speed is
  // above 0 (src/contracts/world.ts, `speed`: "0 where it stands"); an item that says no speed stands. The
  // recoil is the one a tell takes (recoiled). To undo: `moves` false.
  const moves = at.speed !== undefined && at.speed > 0;
  if (!moves && at.hitAt !== undefined && now - at.hitAt >= 0 && now - at.hitAt < clips.flinch.ticks) {
    const c = clips.flinch, t = now - at.hitAt, key = keyAt(c, t), back = 1 - easeOut(t / c.ticks);
    return { frame: `flinch-${key + 1}`, clip: 'flinch', key, t, squash: -sq * RECOIL_SHARE * back, tilt: -tilt * RECOIL_SHARE * back, alpha: 1 };
  }
  if (state === 'rest' || (state === undefined && at.speed !== undefined && at.speed <= 0)) {
    // the rest's keys spread evenly over the land's rest (l.229); a rest the rules make longer plays them again
    const c = clips.rest;
    const t = state === 'rest' && left !== undefined ? (((c.ticks - left) % c.ticks) + c.ticks) % c.ticks : clock(c.ticks);
    return recoiled(clips, { frame: `rest-${keyAt(c, t) + 1}`, clip: 'rest', key: keyAt(c, t), t, squash: sq * BREATH_SHARE * Math.sin((TURN * t) / c.ticks), tilt: 0, alpha: 1 }, at, now);
  }
  // the walk: two bobs to a stride of two steps, leaning where it goes: up or down the screen by the share of
  // its way that goes there, upright on a level way; where it says no way, the whole lean as before where
  // it moves or says no speed, and none where it stands (./way.ts, leanAt: the lead's ruling gp176)
  const lean = tilt * WALK_LEAN_SHARE, leant = lean * leanAt(at);
  const pace = clips.pace;
  if (pace && (at.speed === undefined || at.speed <= pace.maxLs)) {
    const c = pace.clip, t = clock(c.ticks), shown = keyAt(c, t), key = pace.keys?.[shown] ?? shown;
    return walkKept(recoiled(clips, { frame: `${pace.prefix}-${key + 1}`, clip: pace.prefix, key, t, squash: sq * BREATH_SHARE * Math.sin((TURN * 2 * t) / c.ticks), tilt: leant, alpha: 1 }, at, now), lean);
  }
  const c = clips.move, t = clock(c.ticks);
  return walkKept(recoiled(clips, { frame: `move-${keyAt(c, t) + 1}`, clip: 'move', key: keyAt(c, t), t, squash: sq * BREATH_SHARE * Math.sin((TURN * 2 * t) / c.ticks), tilt: leant, alpha: 1 }, at, now), lean);
}

/** The ticks a dead big body is drawn: the hitstop and the fall and fade. */
export function deathTicks(clips: BigClips): number {
  return clips.times.deathHitstop + clips.times.deathFall;
}

/**
 * The ticks each death key stands, and the tick of the fall its last key begins to fade.
 * The plan (ENEMIES-bosses.md, Death under LR108): "after the 0.12 s hitstop the four keys take 0.25 s each of the
 * 1.0 s fall and fade". A body of fewer keys than the fall holds key times: each stands its key time and the last
 * then fades through what is left of the fall. A body whose keys fill the fall (the Fox Plunder-Rider's four) or
 * overrun it (the six of land 4's giants): PICK (the lead's ruling of Dec 5, 2026: "last key fades over its own
 * share inside the fall"; no line of the plan times six keys): the keys share the fall evenly where a key time
 * each would overrun it, and the last fades through its own share. Before this the last of four stood whole to
 * the fall's last tick and was gone on the next, and the fifth and sixth of six were never shown
 * (tests/world/bodies/big/death-fade.test.ts, red first).
 */
export function deathShares(clips: Pick<BigClips, 'times' | 'deathKeys'>): readonly [number, number] {
  const times = clips.times, n = Math.max(clips.deathKeys, 1);
  const stand = Math.min(times.deathKey, times.deathFall / n);
  return [stand, n * stand < times.deathFall ? n * stand : (n - 1) * stand];
}

/**
 * The ticks from a big body's death to the tick its last death key begins to fade: the hitstop, then the fall up
 * to that key's fade (deathShares). At that tick the key is still laid whole; it is paler from the next and gone
 * at deathTicks. What the scene reads to list what a dead body leaves (./index.ts, bigDeathFadeTicks).
 */
export function deathFadeFrom(clips: Pick<BigClips, 'times' | 'deathKeys'>): number {
  return clips.times.deathHitstop + deathShares(clips)[1];
}

/**
 * How strong a dead big body is drawn `u` ticks into its fall (the hitstop behind it): whole until its last key
 * begins to fade, nothing from the fall's end. A part that dies with its boss (./standard.ts) pales by the same.
 */
export function deathStrength(clips: Pick<BigClips, 'times' | 'deathKeys'>, u: number): number {
  const fall = clips.times.deathFall, fadeFrom = deathShares(clips)[1];
  return u < fadeFrom ? 1 : u >= fall ? 0 : 1 - easeInOut((u - fadeFrom) / (fall - fadeFrom));
}

/**
 * The share of a death key's stand the ease out of the opening's key lasts. PICK (the lead's ruling of Dec 9, 2026,
 * 10:00 PM MT: "the ease a third of the time a key of the fall stands (your pick of the page, yours to change)";
 * no line of the plan times an ease of a fall): a third; the sheet he ruled from was drawn with 0.33 of a key
 * (FALL-SHEET.json, `easeShare`), the same whole ticks. A share of the fall's own key time and no time of the
 * game typed here.
 */
const OPEN_EASE_SHARE = 1 / 3;

/**
 * The ticks the ease out of the opening's key lasts (BigClips.openEase): the share of a death key's stand, in whole
 * ticks and never none; 0 for a body that names no ease.
 */
export function openEaseTicks(clips: Pick<BigClips, 'times' | 'deathKeys' | 'openEase'>): number {
  return clips.openEase === true ? Math.max(1, Math.round(deathShares(clips)[0] * OPEN_EASE_SHARE)) : 0;
}

/**
 * THE MOMENT OF THE BLOW of a dead body, as its living painter read it, and whether it had COME UP out of its
 * opening by then.
 * THE WORD (the contract builder's clause, 3047436555e092eda5aadf94f369f9bb2702323e on agent/door-cover,
 * src/contracts/world.ts l.415 to l.423, as he wrote it to me on Dec 10, 2026, 2:29 AM MT): "on a dead item that
 * says the bit `open`, `stateSince` and `until` as its living item said them at the last tick the scene saw it
 * alive ... each absent where the living item said none and on every dead body without the bit; no `state` but
 * 'aloft', no key's name, no `card`." The scene lays the bit for a death in the word `opening` alone (the lead's
 * ruling of Dec 8, 2026, 4:45 AM MT), so the bit with an end is the opening's own clock.
 * A body that lays keys as its opening closes (BigClips.openInto) and died inside them is read as its living item
 * was: in its opening, by that clock. So the freeze holds the key it showed, with no switch of a key at the blow.
 * PICK, mine (a question inside my own piece; no line of the plan names a fall begun in a recovery's last keys;
 * the cards write those keys as the body come up: game-plan/boss-cards/LA6-ashen-citadel.md l.194, "3. Scrambles
 * back onto all four claws into prowling rest", l.208, "3. Squares back into wide hunched rest stance"): such a
 * body falls as one killed standing, from the first key of its death and with no ease; the low key of a fall out
 * of an opening (BigClips.openFall) and the ease (BigClips.openEase) are for a body that lies.
 * ABSENT-SAFE: an item that says no end (every item until the scene writes the clause), a body that names no
 * count, a death while the opening's key is held, a dead body without the bit: the moment as it is, as before.
 * To undo: return `{ was, up: false }` alone.
 */
function blowOf(clips: BigClips, at: BigMoment): { readonly was: BigMoment; readonly up: boolean } {
  const was = blowMoment(at);
  const into = intoOpening(clips);
  if (!into || !at.open || (was.state !== undefined && was.state !== 'opening') || at.until === undefined || at.deadAt === undefined) return { was, up: false };
  return at.until - at.deadAt <= into.tail ? { was: { ...was, state: 'opening' }, up: true } : { was, up: false };
}

/**
 * THE MOMENT OF THE BLOW, AS THE LIVING ITEM SAID IT: a dead moment read alive again with the word its living item
 * last said of its state.
 * THE WORD (the contract builder's sha 55453da89870e61c4fb8fc46a0f7e5e99c1a3d15 on agent/door-cover,
 * src/contracts/world.ts l.416 to l.428, as he wrote it to me on Dec 10, 2026, 2:55 AM MT): "YOU MAY READ on the
 * dead item of a body of a fight ..., once the scene lays them over this sha: `diedIn` (the living item's last word
 * of `state`), `card`, `stateSince`, `until`, and `angle` (the living item's aim at the blow ...). The moment of the
 * blow is your own form: {...at, deadAt: undefined, state: at.state ?? at.diedIn} at `deadAt`. `state` itself stays
 * 'aloft' or none." So the freeze of a death (ENEMIES-bosses.md l.223; the PICK in bigPoseAt: "the pose the body had
 * on that tick") holds the key of the wind-up, the strike or the recovery it died in, and not the key of a body
 * that stands and was hit. NOT GRANTED and not read: `spin` (the Quarrelmaster's handle stands at its key's place
 * at the blow).
 * ABSENT-SAFE: an item that says no `diedIn` (every item until the scene lays it) is the moment of before.
 * KNOWN LIMIT: a body killed walking shows the flinch's key at the blow, as before: the walk's key is chosen by the
 * speed, and a dead item says speed 0.
 * NOT READ (the cure of Dec 10, 2026, in the function): a word of the opening's key on a dead item without the bit.
 * To undo: `state: at.state` alone.
 */
export function blowMoment(at: BigMoment): BigMoment {
  // A WORD OF THE OPENING'S KEY (STATES: opening, open, wallStun, wrongFoot) IS READ ONLY WHERE THE DEAD ITEM SAYS
  // THE BIT. RULED by the lead on Dec 8, 2026, 4:45 AM MT: "The scene keeps the bit for the death only where the
  // living items state on its last step alive was the word opening ... A death in an open recovery or a wall stun
  // is the death of before ... falls from the first picture with no openings key in the freeze." FOUND on the
  // landing builder's dry cut of Dec 10, 2026, 5:59 PM MT, the first tree with the scene's `diedIn` and this
  // code together: the freeze of a death in the Ogre's wall stun or wrong foot held the opening's key
  // (tests/world/bodies/big/death-in-opening.test.ts l.260; tests/world/bodies/big/death-word-stands.test.ts).
  // Without the bit such a word is not read and the moment says no state: the death of before. A tell, a strike,
  // a recovery, a walk and a rest are read as they were. To undo: `word` is `at.diedIn` alone.
  const word = at.diedIn !== undefined && STATES[at.diedIn] === 'open' && !at.open ? undefined : at.diedIn;
  return { ...at, deadAt: undefined, state: at.state ?? word };
}

/**
 * The share of the life of the spray a death ends in (src/world/effects/big.ts, bigDeathSpray; the card's last
 * death key: "a short spray, fading"), `t` ticks after the blow: nothing before the last painted key begins to
 * fade, 0 on that tick, 1 from the fall's end. PICK (the effects painter's word of Dec 10, 2026, 5:49 AM MT: "t =
 * the share of the spray's life (0 at the start of your key 4, 1 at its end)"; agreed with him on Dec 3 as "after
 * deathHitstop + deathKeys * deathKey, for the rest of deathFall"; deathShares above is both: a body of fewer
 * keys than the fall holds key times fades its last through what is left, a body whose keys fill the fall fades
 * it through its own share): the spray lives as long as the last key fades, so the wreck pales under it and both
 * are gone on the same tick. To undo: this function and its one call (./painter.ts).
 */
export function deathSprayShare(clips: Pick<BigClips, 'times' | 'deathKeys'>, t: number): number | undefined {
  const fall = clips.times.deathFall, from = deathShares(clips)[1], u = t - clips.times.deathHitstop;
  if (u < from || !(fall > from)) return undefined;
  return Math.min((u - from) / (fall - from), 1);
}

/** The pose of a big body at the moment `now` (ticks of the rules, with the share between two ticks). */
export function bigPoseAt(clips: BigClips, at: BigMoment, now: number): BigPose {
  if (at.deadAt === undefined) return alive(clips, at, now);
  const times = clips.times, t = Math.max(now - at.deadAt, 0);
  // the hitstop, "a tiny freeze" (ENEMIES-bosses.md l.223): the picture of the tick it died, held without motion.
  // PICK (the line names the freeze and not its picture): the pose the body had on that tick.
  // KILLED IN ITS OPENING the dead item keeps the scene's bit `open` (src/scenes/level/model.ts, layDead; it says
  // no state), and `alive` shows a moment that is open and says no state in the opening's key: so the key of the
  // opening is held here, recoiled by the blow that killed it, and no body stands up for the freeze.
  // KILLED AS ITS OPENING CLOSES, where the dead item says the opening's clock: the key it showed alive (blowOf).
  const blow = blowOf(clips, at), low = at.open && !blow.up;
  if (t < times.deathHitstop) return { ...alive(clips, blow.was, at.deadAt), clip: 'hitstop', t };
  const u = t - times.deathHitstop, [stand] = deathShares(clips);
  // PICK (the card's last death key is "a short spray, fading": an effect and no pose): once the painted keys
  // are through, the last of them lies and fades to nothing by the end of the fall (l.231).
  // THE FALL OUT OF AN OPENING (BigClips.openFall): the key the body names stands through the ticks of the keys
  // before it and its own, so the fall takes the ticks it took and pales as it paled. PICK (no key is painted of a
  // fall begun low; the lead's ruling of Dec 8, 2026, 3:31 AM MT, "the fall begun on the kneeling key reads
  // right"): the named key the longer, and no key of the fall the shorter.
  const last = clips.deathKeys - 1;
  const from = low && clips.openFall !== undefined ? Math.min(Math.max(Math.floor(clips.openFall) - 1, 0), last) : 0;
  const key = Math.max(Math.min(Math.floor(u / stand), last), from);
  const pose: BigPose = { frame: `death-${key + 1}`, clip: 'death', key, t, squash: 0, tilt: 0, alpha: deathStrength(clips, u) };
  // THE EASE OUT OF THE OPENING'S KEY (BigClips.openEase), at this one switch and at no other: through its ticks
  // the picture the hitstop held stays whole beneath and the fall's key grows over it, a step a tick: 1 of
  // (ticks + 1) on the fall's first tick, then the opening's key is gone (way C of the sheet the lead ruled from).
  const ease = low ? openEaseTicks(clips) : 0;
  if (u >= ease) return pose;
  const before = alive(clips, blow.was, at.deadAt);
  return { ...pose, ease: { frame: before.frame, squash: before.squash, tilt: before.tilt, grown: (u + 1) / (ease + 1) } };
}
