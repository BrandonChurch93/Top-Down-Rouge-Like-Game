// THE BATTLEMENT GARGOYLE'S BODY (EN5-1; land 1's Skylord: game-plan/ENEMIES-bosses.md l.417 to l.470, the kit
// and its cards S1 to S4; game-plan/boss-cards/LA1-borderland-keep.md l.102 to l.126, the land's card): which key
// of its part shows at a moment of its fight, how high it is drawn over its shadow, and its painter. Pure
// arithmetic on the tick of the rules: no picture is read, no clock of the machine, no memory; the same item at
// the same tick lays the same pictures, live or in a replay. It reads the item and changes nothing.
//
// A boss that flies is neither the giants' painter's big body (./big/painter.ts: one key on the ground) nor a
// regular Flier (./regular.ts: one height): it is on the ground, in the air and out of the view by turns, and it
// carries a block that is its own picture. So it has a painter of its own, as a lord has (./lord.ts), built of
// the big bodies' parts where they fit (./big/big.ts: the tell's keys, the moment; ./big/shape.ts: the flash).
//
// WHAT THE ITEM SAYS (src/contracts/world.ts; the fight's body): `state` = the phase of the rules' bag
// (src/sim/boss/skylord.ts, SkylordPhase: start, tell, strike, perch, recovery, flight, rest, toMiddle, opening,
// beat; and `entry`), `stateSince`, `until`, and through a tell, a strike and a recovery `card` = the kit's
// code (S1 Swoop, S2 Block Drop, S3 Rookery Call, S4 Cross Swoop). A dead item says `deadAt`.
// WHAT IT DOES NOT SAY, and how this file reads it meanwhile (each a PICK, each asked of the lead for
// kit/REQUESTS.md):
//   (a) whether he is on the ground, in the air or out of the view (the rules' Enemy.pose): read from the state,
//       by the loop of l.425 (below, AT);
//   (b) that a perch is a crash against a fallen block (LA1-borderland-keep.md l.122): read from the perch's
//       length, `gargoyle.block_crash_open_s` beside the kit's perch time (the lead's YES of Dec 5, 2026, 6:00 PM
//       MT; tests/world/bodies/battlement.test.ts fails if the two are ever one number of ticks);
//   (c) whether he died aloft: the dead item's `state` 'aloft' (the lead's ruling of 6:00 PM MT; the scene's
//       builder's agent/scene-t50 8b8335d4) says he did; a dead item without it died on the ground (below,
//       battlementPoseAt).
//
// THE HEIGHTS, all PICKS (the plan names no height; the lead's YES of 6:00 PM MT), none typed: he hangs his own
// drawn length (BALANCE-feel.md l.241, the row Boss) over his shadow, as the Rookery Gargoyle does; out of the
// view is that plus `boss_arena_radius_L`; the shadow of a body out of the view is the spot of l.433, as wide as
// the Fodder is drawn long (the smallest drawn length the plan names).
import type { WorldItem, WorldPainter, WorldSink } from '../../contracts/world';
import { settingNumber } from '../../data/index';
import { buildData } from '../../sim/contract/data';
import { ticksOf } from '../../sim/contract/ticks';
import { skylordKit } from '../../sim/boss/skylord';
import { FLAG } from '../index';
import type { Clip } from './clip';
import { easeInOut, easeOut, keyAt } from './clip';
import { noteBody } from './ice';
import type { CodeMotion } from './plan';
import { drawnLengthL, edgeAndShadow, hitLookOf, reducedHitTint, stepHz } from './plan';
import type { FrameBook } from './regular';
import { SHADOW_FRAME } from './regular';
import type { BigMoment } from './big/big';
import { BIG_SHARES, bigMomentOf, bigTell, even } from './big/big';
import { boxOf } from './big/painter';
import type { BigTimes } from './big/plan';
import { bigTimes, bossMovePoseRate, bossShadowShare, codeMotionOfBig, landOf } from './big/plan';
import { layShape } from './big/shape';
import part from './battlement.json';

/** The body, as its part names it (battlement.json, made by assets-src/body-la1-battlement-gargoyle/make-part.py). */
export const BATTLEMENT = { id: part.look, part: part.part, pack: part.pack, form: part.form } as const;

type ClipName = keyof typeof part.clips;
/** Where the block frame's anchor lies from the body's in a key, in px of the keys' canvas. */
type Offsets = Readonly<Record<string, readonly number[]>>;
const CARRIED: Offsets = part.block.carried, STOOD: Offsets = part.block.stood;

/** The kit's codes of his four cards, as the fight's item says them, and the rules' own names beside them. */
const CARDS: Readonly<Record<string, 'swoop' | 'drop' | 'call' | 'cross'>> = { S1: 'swoop', S2: 'drop', S3: 'call', S4: 'cross', swoop: 'swoop', drop: 'drop', call: 'call', cross: 'cross' };

/** His own times in ticks, read by name; the big bodies' shared times beside them. */
export interface BattlementTimes {
  /** The perch after a dive (card S1, Recovery) and the crash against a block (`gargoyle.block_crash_open_s`). */
  readonly perch: number;
  readonly crash: number;
  /** The four cards' own tells, in seconds and in ticks. */
  readonly tellS: Readonly<Record<'swoop' | 'drop' | 'call' | 'cross', number>>;
  /** One turn of the wings: the move's keys at a boss's poses a second. */
  readonly wings: number;
  /** The entry and the opening, as the kit times them: a tell that begins both after the body's first tick follows an opening (below, RISES). */
  readonly entry: number;
  readonly opening: number;
  readonly big: BigTimes;
  readonly motion: CodeMotion;
}

let kept: BattlementTimes | undefined;
export function battlementTimes(): BattlementTimes {
  if (kept) return kept;
  const land = landOf(BATTLEMENT.id), kit = skylordKit(buildData(), land);
  kept = {
    perch: ticksOf(kit.perchS),
    crash: ticksOf(settingNumber('gargoyle.block_crash_open_s')),
    tellS: { swoop: kit.swoop.tellS, drop: kit.drop.tellS, call: kit.call.tellS, cross: kit.cross.tellS },
    wings: (part.clips.move * stepHz()) / bossMovePoseRate(),
    entry: ticksOf(kit.entryS),
    opening: ticksOf(kit.openingS),
    big: bigTimes(land),
    motion: codeMotionOfBig(),
  };
  return kept;
}

/** How high he hangs over his shadow, in L: his own drawn length (PICK; the head of this file). */
export function hoverL(): number {
  return drawnLengthL('Boss');
}
/** How high he is when he is out of the view, in L: the hover and the ring's radius (PICK; the head of this file). */
export function outL(): number {
  return hoverL() + settingNumber('boss_arena_radius_L');
}
/** The share of the shared shadow's frame the spot wears: as wide as the Fodder is drawn long (PICK; the head of this file). */
export function spotShare(): number {
  return drawnLengthL('Fodder') / edgeAndShadow().shadowWL;
}

/** A pose: the key, how high its feet are over the ground in L, what the code adds, and what the shadow and the block do. */
export interface BattlementPose {
  /** `<clip>-<key from 1>`. */
  readonly frame: string;
  /** L over the ground point; 0 on the ground. */
  readonly lift: number;
  /** The height's change as a share of the height (on the ground alone: in the air the breath is a bob of the lift). */
  readonly squash: number;
  readonly tilt: number;
  readonly alpha: number;
  /** 0: the boss's own shadow; 1: the spot. */
  readonly spot: number;
  /** False: the block is not laid though the key has a place for it (empty claws; a death on the ground). */
  readonly block: boolean;
  /** The state's own keys show, and no flinch key takes their place. */
  readonly held: boolean;
}

const TURN = 2 * Math.PI;
const clamp = (v: number, lo: number, hi: number): number => Math.min(Math.max(v, lo), hi);
const share = (t: number, of: number): number => (of > 0 ? clamp(t / of, 0, 1) : 1);
/** `ease-in`: the plan's ease-out (./clip.ts) turned about. The code's own, no number of the game. */
const easeIn = (x: number): number => (x <= 0 ? 0 : x >= 1 ? 1 : 1 - easeOut(1 - x));
/** What is left of a way down at the share `x` of its time: 1 at its start, 0 at its end, easing out. */
const left = (x: number): number => (x >= 1 ? 0 : x <= 0 ? 1 : 1 - easeOut(x));
/** Half and one: the code's own. */
const HALF = 1 / 2;

function pose(frame: string, lift: number, more: Partial<BattlementPose> = {}): BattlementPose {
  return { frame, lift, squash: 0, tilt: 0, alpha: 1, spot: 0, block: true, held: true, ...more };
}

/** The wings' turn: the move's keys, each body apart by its id (no two beat as one). */
function wingKey(T: BattlementTimes, id: number, now: number): number {
  const c: Clip = even(part.clips.move, T.wings, true);
  return keyAt(c, now + id * T.wings * APART);
}
/** The golden section: two bodies of neighbouring ids stand apart by it in a loop. The code's own, no number of the game. */
const APART = (Math.sqrt(5) - 1) / 2;

/**
 * He hangs: a wingbeat of the move, bobbing by the code's breath about the hover (ENEMIES-animation.md l.71: the
 * amplitude stays under the squash limit; in the air the breath lifts the body and does not squash it).
 */
function hang(T: BattlementTimes, at: BigMoment, now: number, clip: 'move' | 'rest', more: Partial<BattlementPose> = {}): BattlementPose {
  const sq = T.motion.squashShare, bob = hoverL() * sq * BIG_SHARES.breath * Math.sin((TURN * (now + at.id * T.wings * APART)) / T.wings);
  const key = clip === 'move' ? wingKey(T, at.id, now) : keyAt(even(part.clips.rest, (part.clips.rest * stepHz()) / bossMovePoseRate(), true), now);
  return pose(`${clip}-${key + 1}`, hoverL() + bob, { tilt: clip === 'move' ? T.motion.tiltRad * BIG_SHARES.walkLean : 0, held: false, ...more });
}

/** The key `k` (from 0) of the clip `clip`, held within the keys the part holds. */
const keyName = (clip: ClipName, k: number): string => `${clip}-${clamp(Math.floor(k), 0, part.clips[clip] - 1) + 1}`;

/** A key on the ground that stands long breathes by the code (ENEMIES-bosses.md l.219: no picture stands frozen). */
function breath(T: BattlementTimes, t: number): number {
  return T.motion.squashShare * BIG_SHARES.breath * Math.sin((TURN * t) / (HOLDS_A_BREATH * T.big.hold));
}
/** Longest holds in one breath, as the big bodies breathe (./big/big.ts): the code's own. */
const HOLDS_A_BREATH = 4;

/**
 * THE POSE OF THE LIVING BODY, state by state, by the loop of ENEMIES-bosses.md l.425 ("Block Drop, rest (it
 * flies to the ring wall and tears a new block from it ...), Swoop, perch, Rookery Call, rest, Swoop, perch,
 * opening. The stronger form adds Cross Swoop and its perch after the second Swoop's perch"):
 *   entry      he comes down out of the view to the hover (entry-1), then hangs (entry-2);
 *   start, rest, beat, a state not known
 *              he hangs on the wingbeats; a hit shows the three flinch keys there;
 *   S2 tell    wingbeats over the rider, the last key the block raised (drop-tell-1); strike: the release, empty claws;
 *   flight     wingbeats with empty claws to the wall, then the two keys that tear the new block out;
 *   S1 tell    THE WIND-UP (the lead's rulings of Dec 5, 2026, 6:57 PM MT, (6) and (c)): the rules put him out
 *              of reach on its first step (skylord.ts, climb), so on that step he begins to climb and to fade,
 *              from the hover, and is gone by the half of the tell: the gathering (swoop-tell-1), then the climb
 *              (swoop-tell-2), the card's first two tell poses of four; the shadow shrinks to the spot over the
 *              same steps. Then the spot alone slides. In the tell's last `boss_entry_key_s` he returns in the
 *              dive's first key: fading in, coming down from the hover's height, the spot growing back; it ends
 *              on the tell's last step, never whole. S4 tell: the same FROM THE GROUND (a Cross Swoop follows a
 *              perch, and its second tell the first dive's end: l.466);
 *   S1, S4 strike  whole on every step, AT THE GROUND, where the lane hurts (l.434 "The body hurts (the lane's
 *              leading 1.8 L)"): the two dive keys, half the dive each;
 *   perch      the three perch keys on the ground; a crash: the four crash keys;
 *   S3         on the ground through tell and strike (l.453 "it rears up on its hind legs on the ground"); the
 *              recovery's last key takes off (l.456);
 *   toMiddle   he rises from the ground from its first step, over one entry key, and flies; opening: he comes
 *              down over one entry key (l.425 "it lands in the middle of the ring") and lies open, breathing, on
 *              the ground TO ITS LAST STEP (the same rulings, (d)); the rise is drawn in the step after: the Block
 *              Drop's tell that follows an opening rises from the ground from its first step (below, RISES).
 * PICKS, all of them where the plan names a pose and no time within it: the time of a landing, a take-off and a
 * return is `boss_entry_key_s`, the one time the plan gives a boss's key of arriving.
 */
function alive(T: BattlementTimes, at: Moment, now: number): BattlementPose {
  const times = T.big, h = hoverL();
  const since = at.stateSince, until = at.until;
  const whole = since !== undefined && until !== undefined ? until - since : undefined;
  /** Ticks into the state: by its first tick, else by its last; undefined where the item says neither. */
  const t = since !== undefined ? Math.max(now - since, 0) : undefined;
  const card = at.card !== undefined ? CARDS[at.card] : undefined;
  switch (at.state) {
    case 'entry': {
      if (t === undefined) return pose(keyName('entry', part.clips.entry - 1), h);
      // the first key's time he comes down, easing into the hover; then he hangs in the entry's last key
      const down = times.entryKey, u = share(t, down);
      const k = t < down ? 0 : Math.min(1 + Math.floor(((t - down) * (part.clips.entry - 1)) / Math.max(1, (whole ?? down * part.clips.entry) - down)), part.clips.entry - 1);
      return pose(keyName('entry', k), h + (outL() - h) * left(u), { alpha: share(t + 1, down * HALF), spot: left(u) });
    }
    case 'tell': {
      if (card === 'swoop' || card === 'cross') {
        const from = card === 'cross' ? 0 : h, len = whole ?? ticksOf(T.tellS[card]);
        const tt = t ?? (until !== undefined ? Math.max(len - (until - now), 0) : 0);
        // the climb: the tell's first half, begun on its first step; the return: its last entry key, never
        // begun before the climb is over
        const half = Math.ceil(len * HALF), back = Math.max(len - times.entryKey, half);
        if (tt >= back) {
          const n = len - back, k = Math.min(tt - back, n - 1), down = left(share(k + 1, n));
          // one step short of whole on the tell's last step: the strike's first step is the whole body
          return pose(keyName('swoop-strike', 0), h * down, { alpha: share(k + 1, n + 1), spot: down });
        }
        const u = share(tt + 1, half);
        return pose(keyName('swoop-tell', (tt * part.clips['swoop-tell']) / Math.max(1, half)), from + (outL() - from) * u, { alpha: 1 - u, spot: u });
      }
      if (card === 'call') {
        const tellTicks = ticksOf(T.tellS.call), c = bigTell(T.tellS.call, tellTicks, part.clips['call-tell'], times);
        const tt = t ?? (until !== undefined ? Math.max(c.ticks - (until - now), 0) : 0);
        return pose(keyName('call-tell', Math.min(keyAt(c, tt), part.clips['call-tell'] - 1)), 0, { squash: breath(T, tt) });
      }
      // the Block Drop (and a tell that names no card): he flies over the rider; the last key raises the block
      const tellTicks = ticksOf(T.tellS.drop), c = bigTell(T.tellS.drop, tellTicks, part.clips['drop-tell'], times);
      const tt = t ?? (until !== undefined ? Math.max(c.ticks - (until - now), 0) : 0);
      const p = keyAt(c, tt) >= c.starts.length - 1 ? pose(keyName('drop-tell', 0), h) : hang(T, at, now, 'move', { held: true });
      return rises(T, at) ? { ...p, lift: p.lift * risen(times, tt) } : p;
    }
    case 'strike': {
      if (card === 'call') return pose(keyName('call-strike', 0), 0, { squash: breath(T, t ?? 0) });
      if (card === 'drop' || card === undefined) return pose(keyName('drop-strike', 0), h);
      // the dive: a body that hurts is drawn whole, on every step, at the ground
      const tt = t ?? 0;
      const k = whole !== undefined ? Math.floor((tt * part.clips['swoop-strike']) / Math.max(1, whole)) : part.clips['swoop-strike'] - 1;
      return pose(keyName('swoop-strike', k), 0);
    }
    case 'perch': {
      const crash = whole !== undefined && whole === T.crash && T.crash !== T.perch;
      if (crash) {
        // Stone on Stone: hold the legs-up stun; the roll to his feet signals the opening is ending.
        const tt = t ?? 0, stunned = part.clips.crash - 2;
        const k = tt >= T.crash - times.entryKey ? stunned + 1 : Math.min(Math.floor(tt / times.entryKey), stunned);
        return pose(keyName('crash', k), 0, { squash: k === stunned ? breath(T, tt) : 0 });
      }
      const tt = t ?? 0, k = whole !== undefined ? Math.floor((tt * part.clips.perch) / Math.max(1, whole)) : 0;
      return pose(keyName('perch', k), 0, { squash: breath(T, tt) });
    }
    case 'recovery': {
      // the Rookery Call's: two keys on the ground, the last takes off
      const n = part.clips['call-recovery'], tt = t ?? 0, len = whole ?? n * times.entryKey;
      const k = Math.min(Math.floor((tt * n) / Math.max(1, len)), n - 1), from = (len * (n - 1)) / n;
      return k < n - 1 ? pose(keyName('call-recovery', k), 0) : pose(keyName('call-recovery', k), h * easeOut(share(tt - from, len - from)));
    }
    case 'flight': {
      // a third of the way with empty claws, then the two keys at the wall
      const n = part.clips['drop-recovery'] + 1, tt = t ?? 0, len = whole ?? n * times.entryKey;
      const k = Math.min(Math.floor((tt * n) / Math.max(1, len)), n - 1);
      return k === 0 ? hang(T, at, now, 'move', { block: false, held: true }) : pose(keyName('drop-recovery', k - 1), h);
    }
    case 'toMiddle': {
      const up = t !== undefined ? risen(times, t) : 1, p = hang(T, at, now, 'move', { held: up < 1 });
      return { ...p, lift: p.lift * up };
    }
    case 'opening': {
      const tt = t ?? times.entryKey, n = part.clips.open;
      if (tt < times.entryKey) return pose(TAKE_OFF_KEY, h * left(share(tt, times.entryKey)));
      // breathing in while the code draws him taller, out while he sinks (./big/big.ts, the opening)
      const span = HOLDS_A_BREATH * times.hold, in1 = ((tt % span) + span) % span;
      return pose(keyName('open', n > 1 && in1 >= span * HALF ? 1 : 0), 0, { squash: breath(T, tt) });
    }
    case 'beat':
      // a beat or a stand of the land's signature: open on the ground where the scene says open, else he hangs
      if (at.open) return pose(keyName('open', 0), 0, { squash: breath(T, now) });
      return hang(T, at, now, 'move');
    case 'rest':
      return hang(T, at, now, at.speed !== undefined && at.speed <= 0 ? 'rest' : 'move');
    default:
      return hang(T, at, now, 'move');
  }
}
/**
 * How much of the hover he has risen to, `t` ticks into a state that begins on the ground and is in the air by
 * the rules from its first tick: off the ground on that tick, at the hover one entry key later.
 */
function risen(times: BigTimes, t: number): number {
  return easeOut(share(t + 1, times.entryKey));
}

/**
 * What a living boss's item says of where the body is (the scene's builder's agent/scene-t50 9a11eaa0, his mail of
 * Dec 5, 2026, 7:08 PM MT; asked for kit/REQUESTS.md, the lead's YES of 6:57 PM MT, (9)): `pose` the body's own
 * word (the rules' Enemy.pose: 'air', 'out'; absent on the ground) and `poseSince` the first tick the scene saw it
 * with the word it has now. Not yet fields of the contract's WorldItem: read where they stand.
 */
interface Where { readonly pose?: string | undefined; readonly poseSince?: number | undefined }
type Moment = BigMoment & Where;

/**
 * RISES: whether a tell of the Block Drop begins on the ground. The loop's first card follows the entry at the
 * fight's start, where he hangs, and an opening ever after, where he lies (skylord.ts, next: the opening's end
 * begins step 0 again).
 * BY THE ITEM'S WORD where it says one (Where, above): he rises where the first tick he is aloft is the tell's
 * first, and hangs where he was aloft before it.
 * ELSE A PICK, by arithmetic and no memory: the item's `since` is the body's first tick, which is the entry's first
 * (src/sim/boss/index.ts: onScreenTick is the tick the body is made, and the entry is counted from it), so a tell
 * that follows an opening begins an entry and an opening after it at the least, and the fight's first tell begins
 * before that. An item that says neither rises nowhere: he pops to the hover (a named fault there).
 */
function rises(T: BattlementTimes, at: Moment): boolean {
  if (at.stateSince === undefined) return false;
  if (at.poseSince !== undefined) return at.pose !== undefined && at.poseSince >= at.stateSince;
  return at.since !== undefined && at.stateSince - at.since >= T.entry + T.opening;
}

/** The key that takes off and comes down: the Rookery Call's last recovery key, "it takes off again" (l.456). */
const TAKE_OFF_KEY = `call-recovery-${part.clips['call-recovery']}`;

/** A hit where he hangs: the three flinch keys over `boss_flinch_s` (l.228); in a state's own keys the code's recoil alone. */
function hit(T: BattlementTimes, p: BattlementPose, at: BigMoment, now: number): BattlementPose {
  const start = at.flinchAt ?? at.hitAt;
  if (start === undefined) return p;
  const t = now - start, len = T.big.flinch;
  if (t < 0 || t >= len) return p;
  const back = 1 - easeOut(t / len), sq = T.motion.squashShare * BIG_SHARES.recoil * back;
  if (p.held) return p.lift > 0 ? p : { ...p, squash: clamp(p.squash - sq, -T.motion.squashShare, T.motion.squashShare) };
  return { ...p, frame: keyName('flinch', (t * part.clips.flinch) / len), tilt: -T.motion.tiltRad * BIG_SHARES.recoil * back };
}

/**
 * THE DEAD ITEM'S WORD (the lead's ruling of Dec 5, 2026, 6:00 PM MT; built by the scene's builder on his
 * agent/scene-t50 8b8335d4, his mail of 6:06 PM MT): a dead enemy's item says `state` 'aloft' where the body was
 * aloft (the rules' Enemy.pose 'air') at the last tick the scene saw it alive; a body that died on the ground says
 * no state, and no `stateSince`, `until` or `card` either way.
 */
export const DEAD_ALOFT = 'aloft';

/**
 * The pose at `now`. Dead: the hitstop (ENEMIES-bosses.md l.223, "a tiny freeze"), then the death's keys, one each
 * `boss_death_key_s`, the last fading to the fall's end (l.231).
 * ALOFT (the item says DEAD_ALOFT): the freeze holds him on the wingbeat where he hung; he falls through the
 * first key and lies from the second; the block falls with him through the first key (the lead's ruling of 4:09 PM
 * MT: none from the death's second key).
 * ON THE GROUND (any other dead item: l.423 teaches the player to hit him where he rests after a dive, so most
 * of his deaths are here): every key is on the ground and no block is picked up to die with. PICK (the dead item
 * says neither the state nor the key he died in): the freeze holds the death's first key where he stood.
 * A KNOWN LAPSE, on a scene that does not say the word yet: he dies on the ground wherever he was killed.
 */
export function battlementPoseAt(item: WorldItem, now: number, T: BattlementTimes = battlementTimes()): BattlementPose {
  const said = item as WorldItem & Where;
  const at: Moment = { ...bigMomentOf(item, FLAG.open), pose: said.pose, poseSince: said.poseSince };
  if (at.deadAt === undefined) return hit(T, alive(T, at, now), at, now);
  const times = T.big, t = Math.max(now - at.deadAt, 0), aloft = at.state === DEAD_ALOFT;
  if (t < times.deathHitstop) return aloft ? hang(T, { ...at, state: undefined }, at.deadAt, 'move') : pose(keyName('death', 0), 0, { block: false });
  const u = t - times.deathHitstop, n = part.clips.death, painted = n * times.deathKey;
  const k = Math.min(Math.floor(u / times.deathKey), n - 1);
  const alpha = u < painted ? 1 : u >= times.deathFall ? 0 : 1 - easeInOut((u - painted) / (times.deathFall - painted));
  const lift = !aloft || k > 0 ? 0 : hang(T, { ...at, state: undefined }, at.deadAt, 'move').lift * (1 - easeIn(share(u, times.deathKey)));
  return pose(keyName('death', k), lift, { alpha, block: aloft });
}

/** The radius the keys were painted for, in L: a body the rules made larger is drawn larger by the same share. */
function radiusL(): number {
  return settingNumber('enemy_boss_body_radius_L');
}

const WHITE = 0xffffff;

/**
 * THE PAINTER. In this order: the shadow on the ground at the item's place, AT ALL TIMES (l.421), from the
 * boss's own to the spot and from the contact shadow's strength to the shot shadow's by his height, never
 * fainter for his fading; the block and its dark edge UNDER the body where the key shows one (in his claws it
 * hangs and turns with him; on the perch it stands on the ground behind his hind feet); the key and its dark
 * edge; the flash of a hit by the key's own shape; a stunned body tells its box (./ice.ts).
 */
export function battlementPainter(frames: FrameBook): WorldPainter {
  const look = edgeAndShadow(), tint = reducedHitTint(), full = bossShadowShare(), spot = spotShare();
  const pxL = part.sizeL / part.sizePx, block = `${BATTLEMENT.part}/${part.block.frame}`, blockEdge = `${BATTLEMENT.part}/edge-${part.block.frame}`;
  return (item: WorldItem, sink: WorldSink): void => {
    const now = sink.now ?? 0, p = battlementPoseAt(item, now);
    const dead = item.deadAt !== undefined;
    if (dead && p.alpha <= 0) return;
    const scale = radiusL() > 0 && item.size > 0 ? item.size / radiusL() : 1;
    const shadow = frames(SHADOW_FRAME);
    if (shadow) {
      const wide = (full + (spot - full) * p.spot) * scale, high = clamp(p.lift / hoverL(), 0, 1);
      const strength = look.shadowAlpha + (look.aloftShadowAlpha - look.shadowAlpha) * high;
      // a dead body's shadow goes with it; a living one's never does, however far he has climbed
      sink.picture(SHADOW_FRAME, item.x, item.y, shadow.wL * wide, shadow.hL * wide, 0, look.shadowRgb, strength * (dead ? p.alpha : 1), shadow.ax, shadow.ay);
    }
    if (p.alpha <= 0) return;
    const name = `${BATTLEMENT.part}/${p.frame}`, f = frames(name);
    if (!f) return;
    const tall = 1 + p.squash, rot = p.tilt * item.facing, y = item.y - p.lift * scale;
    const carried = p.block ? CARRIED[p.frame] : undefined, stood = p.block ? STOOD[p.frame] : undefined;
    const b = (carried ?? stood) !== undefined ? frames(block) : null;
    if (b) {
      const [dx, dy] = (carried ?? stood) as readonly [number, number];
      // in his claws: about his anchor, turned with his lean; stood: on the ground, where his feet are
      const ox = dx * pxL * scale * item.facing, oy = dy * pxL * scale;
      const turn = carried ? rot : 0, cos = Math.cos(turn), sin = Math.sin(turn);
      const bx = item.x + ox * cos - oy * sin, by = y + ox * sin + oy * cos;
      sink.picture(block, bx, by, b.wL * scale * item.facing, b.hL * scale, turn, WHITE, p.alpha, b.ax, b.ay);
      const e = frames(blockEdge);
      if (e) sink.picture(blockEdge, bx, by, e.wL * scale * item.facing, e.hL * scale, turn, WHITE, p.alpha, e.ax, e.ay);
    }
    sink.picture(name, item.x, y, f.wL * scale * item.facing, f.hL * scale * tall, rot, WHITE, p.alpha, f.ax, f.ay);
    const edge = frames(`${BATTLEMENT.part}/edge-${p.frame}`);
    if (edge) sink.picture(`${BATTLEMENT.part}/edge-${p.frame}`, item.x, y, edge.wL * scale * item.facing, edge.hL * scale * tall, rot, WHITE, p.alpha, edge.ax, edge.ay);
    // the hit, as the big bodies' painter lays it (./big/painter.ts): the key's own shape, made at the draw
    if ((item.flags & FLAG.flash) !== 0) {
      const hitLook = hitLookOf(sink.flashing);
      const shown = hitLook === 'white' || (hitLook === 'tint' && (item.hitAt === undefined || now - item.hitAt < tint.ticks));
      if (shown) layShape(sink, frames, BATTLEMENT.part, p.frame, f, (q) => [q.wL * scale * item.facing, q.hL * scale * tall], item.x, y, rot, tint.rgb, hitLook === 'tint' ? p.alpha * tint.alpha : p.alpha);
    }
    if ((item.flags & FLAG.stunned) !== 0) {
      const [cx, cy, w, hgt] = boxOf(f, { ...item, y }, scale, tall);
      noteBody(sink, item.id, cx, cy, w, hgt, p.alpha, true, false, (item.flags & FLAG.reduceMotion) === 0);
    }
  };
}
