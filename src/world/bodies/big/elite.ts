// Which key of a named elite's painted body shows at a moment, what the code adds to it, and its painter: pure
// arithmetic on the tick of the rules, with no clock of the machine and no memory. The same moment gives the
// same pose, live or in a replay.
//
// The keys are whole painted pictures, moved pose to pose by squash and tilt by code: the named fallback of
// kit/03-METHOD.md (assets-src/body-la1-ironclad-captain/RECIPE.md, Layers). The rules this file holds:
//   game-plan/ENEMIES-behaviours.md, The animation set, the column Elite   the keys and the time of each clip;
//   game-plan/ENEMIES-animation.md l.46 to l.72   the tell's last key at a share of the tell, the snap, the
//                                                 strike and the recovery, the small motion of a hold;
//   game-plan/ENEMIES-animation.md l.31           an elite is driven by code as a regular, plus the elite rim
//                                                 (LR70; LR175 and LR202 of game-plan/LEAD-RULINGS.md);
//   game-plan/ENEMIES-elites.md l.24              a named elite of a level from the plan's on wears the veteran
//                                                 trim: by code the veteran ring outside his rim (LR202).
// What a regular's painter does, it does as /root/bodies_builder built it (src/world/bodies/clip.ts, regular.ts);
// what is the elite's own is said where it stands.
import type { WorldItem, WorldPainter, WorldSink } from '../../../contracts/world';
import { FLAG } from '../../index';
import type { Clip } from '../clip';
import { easeInOut, easeOut, keyAt, tellLoad } from '../clip';
import { glassStands, holdEndAt, iceOverMark, iceTint, iceVeil, layIce, noteBody } from '../ice';
import type { CodeMotion } from '../plan';
import { HIT_LOOK, edgeAndShadow, hitLookOf, reducedHitTint } from '../plan';
import type { FrameBook, Line } from '../regular';
import { SHADOW_FRAME, eliteLines, mixRgb, veteranBit } from '../regular';
import { boxOf } from './painter';
import { hitPulseRgb } from './plan';
import { layShape } from './shape';
import { leanAt, wayOf } from './way';

/** The three clips of one card of an elite, with the card's times in ticks as the rules count them. */
export interface EliteAttack {
  /** The names the rules may say for it: the card's name (`Heavy Cleave`) and its heading in the plan. */
  readonly names: readonly string[];
  /** The clips' name in the part: frames are `<prefix>-tell-<n>`, `<prefix>-strike-<n>`, `<prefix>-recovery-<n>`. */
  readonly prefix: string;
  readonly tell: Clip;
  readonly strike: Clip;
  readonly recovery: Clip;
}

export interface EliteClips {
  readonly move: Clip;
  readonly idle: Clip;
  readonly arrival: Clip;
  readonly hit: Clip;
  readonly death: Clip;
  /** In the order of the body's cards in the rules (src/sim/enemies/bodies.ts, `cards`): `card` may name one by its place. */
  readonly attacks: readonly EliteAttack[];
  readonly motion: CodeMotion;
}

/**
 * What the scene's item may say of an elite's moment. Every field but `id` is optional: what the item does not
 * say, the body does not show. `state`, `until` and `card` are R19 of kit/REQUESTS.md (the rules' own:
 * src/sim/enemies/index.ts, `ai.st`, `ai.until`, `ai.card`); `speed`, `since`, `hitAt` and `deadAt` the item
 * holds today. Ticks are ticks of the rules.
 */
export interface EliteMoment {
  readonly id: number;
  readonly state?: string | undefined;
  /** The tick the state ends. */
  readonly until?: number | undefined;
  /** The card it plays: a name of `EliteAttack.names`, or its place among the body's cards. Absent: the first. */
  readonly card?: string | number | undefined;
  readonly since?: number | undefined;
  readonly hitAt?: number | undefined;
  readonly speed?: number | undefined;
  /** The way he moves this tick (the item's `moveAngle`: ./way.ts). Absent: he stands, or the caller says none. His walk leans by it. */
  readonly way?: number | undefined;
  readonly deadAt?: number | undefined;
  /**
   * The rules hold him (the item's bit of a stun: a Freeze, game-plan/GAME-PLAN-systems.md l.175, "it cannot move
   * or attack"; src/sim/enemies/index.ts, `standStill`): he stands as a regular does (`alive`, below). Absent: free.
   */
  readonly held?: boolean | undefined;
  /**
   * The tick the hold ends, where he is held (the item's `heldUntil`: src/contracts/world.ts, "the tick the hold
   * ends", said with `heldSince` by every item of a held body). His rim reads it (`elitePoseAt`). Absent: no end said.
   */
  readonly heldUntil?: number | undefined;
}

export function eliteMomentOf(item: WorldItem): EliteMoment {
  const more = item as WorldItem & { state?: unknown; until?: unknown; card?: unknown };
  // as a regular's (src/world/bodies/regular.ts, frozenOf): the bit of a stun, and never of a dead body
  const held = item.deadAt === undefined && (item.flags & FLAG.stunned) !== 0;
  return {
    id: item.id,
    state: typeof more.state === 'string' ? more.state : undefined,
    until: typeof more.until === 'number' ? more.until : undefined,
    card: typeof more.card === 'string' || typeof more.card === 'number' ? more.card : undefined,
    since: item.since, hitAt: item.hitAt, speed: item.speed, way: wayOf(item), deadAt: item.deadAt,
    held, heldUntil: held ? item.heldUntil : undefined,
  };
}

/** A pose: the frame's name within the part, and what the code adds. */
export interface ElitePose {
  /** `<clip>-<key from 1>`: `cleave-tell-3`, `idle-1`. */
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
  /** How much of the elite rim shows, 0 to 1, and how far it has gone dark, 0 to 1. */
  readonly rim: number;
  readonly rimDark: number;
}

// ---- the shares of the plan's two limits that the code motion uses ----
// PICKS, every one a share of `enemy_squash_height_share` or of `enemy_facing_tilt_deg` (game-plan/
// ENEMIES-animation.md l.29 gives the two limits, l.31 gives them to an elite "As regular", l.71: "the amplitude
// stays under the squash limit"). The plan gives the limits and not their use clip by clip; the shares are
// /root/bodies_builder's of the regular (src/world/bodies/clip.ts), so that an elite moves as the regulars round him.
const BREATH_SHARE = 1 / 2;
const WALK_LEAN_SHARE = 1 / 2;
const LOAD_SHARE = 3 / 4;
const TREMBLE_SHARE = 1 - LOAD_SHARE;
const TREMBLE_FROM = 1 / 2;
const TREMBLES_A_HOLD = 3;
const HUNCH_SHARE = 1 / 2;
/** The recoil of a hit where the hit keys do not show (in a tell, a strike, a recovery): half the limit, gone by the hit's end. */
const RECOIL_SHARE = 1 / 2;
/** The shares that say how far off its painting a key is ever drawn: src/world/bodies/big/top.ts reads them for a body's one top. */
export const ELITE_SHARES = { breath: BREATH_SHARE, walkLean: WALK_LEAN_SHARE, load: LOAD_SHARE, tremble: TREMBLE_SHARE, recoil: RECOIL_SHARE } as const;
const TURN = 2 * Math.PI;
/** The golden section: two bodies of neighbouring ids stand apart by it in a loop. The code's own, no number of the game. */
const APART_SHARE = (Math.sqrt(5) - 1) / 2;

function phased(now: number, id: number, ticks: number): number {
  const own = ((id * APART_SHARE) % 1) * ticks;
  return (((now + own) % ticks) + ticks) % ticks;
}
const clamp = (v: number, lo: number, hi: number): number => Math.min(Math.max(v, lo), hi);

/** The attack a moment names; the first where it names none or one this body does not have. */
export function eliteAttackOf(clips: EliteClips, card: string | number | undefined): EliteAttack | undefined {
  const named = typeof card === 'number' ? clips.attacks[card] : card !== undefined ? clips.attacks.find((a) => a.names.includes(card)) : undefined;
  return named ?? clips.attacks[0];
}

type Bare = Omit<ElitePose, 'rim' | 'rimDark'>;

// PICK (a WORKING PICK, asked of the lead on Dec 13, 2026; game-plan/ENEMIES-animation.md l.47 parts a tell by
// shares of its own length, and no word of the rules' act says the length of its state in a way a hold does not
// move: src/sim/enemies/elites/play.ts, `show`, `since` stands while `until` moves on a held tick): a state is
// read from its END, `left`, on the clip of the PLAIN card. So through the act a veteran's card adds
// (game-plan/ENEMIES-elites.md l.60, l.92), whose times are its own, a shorter tell enters the clip past its
// beginning (its first key shows the shorter) and a longer recovery holds its first key the longer; no key is
// lost and the tell's last key is held as on the plain card (tests/world/bodies/big/veteran-act.test.ts). To
// undo: once the act says its state's own length, part the clip over that length here.
function attackPose(a: EliteAttack, state: 'tell' | 'strike' | 'recover', left: number, m: CodeMotion): Bare {
  const sq = m.squashShare, tilt = m.tiltRad;
  if (state === 'tell') {
    const c = a.tell, t = clamp(c.ticks - left, 0, c.ticks), key = keyAt(c, t), load = tellLoad(c, t);
    const holdFrom = c.starts[c.starts.length - 1]!;
    let tremble = 0;
    if (t >= holdFrom && c.ticks > holdFrom) {
      const build = TREMBLE_FROM + (1 - TREMBLE_FROM) * ((t - holdFrom) / (c.ticks - holdFrom));
      tremble = TREMBLE_SHARE * build * Math.sin((TURN * (t - holdFrom) * TREMBLES_A_HOLD) / m.holdTicks);
    }
    // he sinks and leans away from where the blow will go: loaded like a drawn bow
    return { frame: `${a.prefix}-tell-${key + 1}`, clip: `${a.prefix}-tell`, key, t, squash: -sq * (LOAD_SHARE * load + tremble), tilt: -tilt * load, alpha: 1 };
  }
  if (state === 'strike') {
    const c = a.strike, t = clamp(c.ticks - left, 0, c.ticks), key = keyAt(c, t);
    // the snap: full back on the tell's last tick, full forward on the strike's first
    return { frame: `${a.prefix}-strike-${key + 1}`, clip: `${a.prefix}-strike`, key, t, squash: sq * (1 - easeOut(t / c.ticks)), tilt, alpha: 1 };
  }
  const c = a.recovery, t = clamp(c.ticks - left, 0, c.ticks), key = keyAt(c, t), share = t / c.ticks;
  // forward and down, easing to upright: never back past upright, never toward the tell (ENEMIES-animation.md l.64)
  return { frame: `${a.prefix}-recovery-${key + 1}`, clip: `${a.prefix}-recovery`, key, t, squash: -sq * HUNCH_SHARE * Math.sin(Math.PI * share), tilt: tilt * (1 - easeInOut(share)), alpha: 1 };
}

/** The pose of a living elite, without its rim. */
function alive(clips: EliteClips, at: EliteMoment, asked: number): Bare {
  const m = clips.motion, sq = m.squashShare, tilt = m.tiltRad;
  // HELD (the lead's ruling of Dec 6, 2026, 7:48 AM MT, "A HELD GIANT HOLDS HIS KEY as a regular does"; PICK: an
  // elite the same, src/world/bodies/clip.ts, "held in ice it stands in the first key of its idle ... with no
  // breath, no lean and no recoil from a hit (the hit's flash still shows). An attack it was in stands still by
  // its own clock"): no hit is read, an attack's clock is read at the whole tick (the rules move its end on by
  // one each held tick, `standStill`; the share between two ticks would shake it), and where he does not attack
  // he stands in his idle's first key. To undo: `held` false in eliteMomentOf.
  const held = at.held === true, now = held ? Math.floor(asked) : asked;
  const hit = !held && at.hitAt !== undefined && now - at.hitAt >= 0 && now - at.hitAt < clips.hit.ticks ? now - at.hitAt : -1;
  if ((at.state === 'tell' || at.state === 'strike' || at.state === 'recover') && at.until !== undefined) {
    const a = eliteAttackOf(clips, at.card);
    if (a) {
      const pose = attackPose(a, at.state, at.until - now, m);
      if (hit < 0) return pose;
      // PICK (the rules let no hit end or delay a tell, a strike or a recovery: src/sim/enemies/index.ts,
      // `damage` writes no word of `ai`; with whole painted keys there is no layer under the attack's pose): the
      // key stays the card's own and the hit shows as the code's recoil and the flash; the three hit keys of
      // the column Elite show where he walks or stands.
      const back = 1 - easeOut(hit / clips.hit.ticks);
      return { ...pose, squash: clamp(pose.squash - sq * RECOIL_SHARE * back, -sq, sq), tilt: clamp(pose.tilt - tilt * RECOIL_SHARE * back, -tilt, tilt) };
    }
  }
  if (hit >= 0) {
    const c = clips.hit, key = keyAt(c, hit), back = 1 - easeOut(hit / c.ticks);
    return { frame: `hit-${key + 1}`, clip: 'hit', key, t: hit, squash: -sq * back, tilt: -tilt * back, alpha: 1 };
  }
  if (held) return { frame: 'idle-1', clip: 'idle', key: 0, t: 0, squash: 0, tilt: 0, alpha: 1 };
  if (at.since !== undefined && now - at.since >= 0 && now - at.since < clips.arrival.ticks) {
    const c = clips.arrival, t = now - at.since, key = keyAt(c, t), share = t / c.ticks;
    // he lands tall and settles: the stretch is gone by the clip's end
    return { frame: `arrival-${key + 1}`, clip: 'arrival', key, t, squash: sq * Math.cos(Math.PI * share) * (1 - share), tilt: 0, alpha: 1 };
  }
  if (at.speed !== undefined && at.speed <= 0) {
    const c = clips.idle, t = phased(now, at.id, c.ticks), key = keyAt(c, t);
    return { frame: `idle-${key + 1}`, clip: 'idle', key, t, squash: sq * BREATH_SHARE * Math.sin((TURN * t) / c.ticks), tilt: 0, alpha: 1 };
  }
  // the walk: two bobs to a stride of two steps, leaning where he goes: up or down the screen by the share of
  // his way that goes there, upright on a level way; where he says no way, the whole lean as before where
  // he moves or says no speed, and none where he stands (./way.ts, leanAt: the lead's ruling gp176)
  const c = clips.move, t = phased(now, at.id, c.ticks), key = keyAt(c, t);
  return { frame: `move-${key + 1}`, clip: 'move', key, t, squash: sq * BREATH_SHARE * Math.sin((TURN * 2 * t) / c.ticks), tilt: tilt * WALK_LEAN_SHARE * leanAt(at), alpha: 1 };
}

/**
 * How much of the rim shows while he arrives. PICK (ENEMIES-behaviours.md, the column Elite, Arrival: "boot or
 * claws, upper silhouette, rim comes in, ready"; the line orders the four keys and says no more of the rim):
 * no rim through the first two keys, the rim rising through the third, whole from the fourth.
 */
function rimIn(clips: EliteClips, at: EliteMoment, now: number): number {
  const c = clips.arrival, n = c.starts.length;
  if (at.since === undefined || n < 2) return 1;
  const t = now - at.since, from = c.starts[n - 2]!, to = c.starts[n - 1]!;
  return t < 0 || t >= to ? 1 : t <= from ? 0 : easeOut((t - from) / (to - from));
}

/**
 * The ticks from an elite's death to the tick he begins to pale: the first tick of his last death key (elitePoseAt:
 * through that key the rim goes dark and the body goes with it). At that tick he is still laid whole.
 */
export function eliteDeathFadeFrom(clips: Pick<EliteClips, 'death'>): number {
  return clips.death.starts[clips.death.starts.length - 1]!;
}

/** The pose of an elite at the moment `now` (ticks of the rules, with the share between two ticks). */
export function elitePoseAt(clips: EliteClips, at: EliteMoment, now: number): ElitePose {
  // A HELD ELITE'S RIM. PICK (LR80, game-plan/BALANCE-build.md l.94: "its body and all its clocks stop ... At the
  // thaw the body, clocks and marks resume from the same point"; the plan names no rim of a held body): held, his
  // rim stands as it will be at the thaw (`heldUntil`, the item's own word of the hold's end), so through the hold
  // it is one thing and at the thaw it neither falls nor jumps. Until Dec 13, 2026 it was whole whatever of his
  // arrival was left, and a hold that ended inside the arrival showed it whole, then gone, then rising (MEASURED,
  // tests/world/bodies/big/arrival-held-scene.test.ts). So l.94 is met under the hold and at the thaw and NOT on
  // the hold's first tick: there the rim steps from what it was to what it is at the thaw, because the item's
  // `since` stands through a hold and the arrival's clock runs on under it (the scene's and the contract's, not
  // this painter's). Where no end of the hold is said (a word laid by hand) the rim is whole, as before. To undo:
  // `1` where he is held. Once the item's `since` stands the clock in a hold: `rimIn` at the whole tick in its place.
  const rim = at.held !== true ? rimIn(clips, at, now) : at.heldUntil !== undefined ? rimIn(clips, at, at.heldUntil) : 1;
  if (at.deadAt === undefined) return { ...alive(clips, at, now), rim, rimDark: 0 };
  const c = clips.death, t = clamp(now - at.deadAt, 0, c.ticks), key = keyAt(c, t), last = c.starts[c.starts.length - 1]!;
  // PICK (the column Elite, Death: "impact, crest/shape breaks stance, weight goes down, slow rim goes dark"):
  // through the last key the rim goes dark, and the body lies and goes with it, as a regular's last key does
  // (src/world/bodies/clip.ts): nothing is left of him at the clip's end.
  const gone = t <= last ? 0 : easeInOut((t - last) / (c.ticks - last));
  return { frame: `death-${key + 1}`, clip: 'death', key, t, squash: 0, tilt: 0, alpha: now - at.deadAt >= c.ticks ? 0 : 1 - gone, rim: 1, rimDark: gone };
}

/**
 * How much of the veteran ring stands in a pose, 0 to 1.
 * PICK (game-plan/ENEMIES-elites.md l.24 and LR202, game-plan/LEAD-RULINGS.md l.259, give the ring its lines and
 * its place outside the rim, and no word of how it comes or goes): it comes in with the rim as he arrives
 * (`rimIn`); in his death it draws in to the rim and goes to its own dark line through the key before the last
 * (the column Elite, Death: "weight goes down"), so that nothing of it is left when the body starts to fade in
 * the last key ("slow rim goes dark"): a line laid under a body shows through it once the body is clear
 * (src/world/bodies/regular.ts, the bodies' pick of the rim of a body that fades).
 */
export function eliteRingOf(clips: EliteClips, pose: ElitePose): number {
  if (pose.clip !== 'death') return pose.rim;
  const s = clips.death.starts, n = s.length;
  if (n < 2) return 0;
  const from = s[n - 2]!, to = s[n - 1]!;
  return pose.t <= from ? 1 : pose.t >= to ? 0 : 1 - easeInOut((pose.t - from) / (to - from));
}

/**
 * The turn of the veteran ring: each of its lines is the body's own white shape laid this many times round
 * him, a step of the turn apart, under the body (as /root/bodies_builder lays an elite's lines, regular.ts).
 * PICK (the code's own count, no number of the game): at this count a line's least reach, between two
 * neighbours of the turn, is its reach times the cosine of half a step, under a fiftieth short of it, so the
 * light line shows past his painted rim all the way round (tests/world/bodies/big/captain.test.ts measures it).
 */
const RING_STEPS = 16;
const RING_ROUND: readonly (readonly [number, number])[] = Array.from({ length: RING_STEPS }, (_, i) => [Math.cos((TURN * i) / RING_STEPS), Math.sin((TURN * i) / RING_STEPS)]);
/** The count of the turn, for a test: how many times a line's shape is laid. */
export const eliteRingSteps = RING_STEPS;

export interface EliteBody {
  /** The body's id in the data, the item's `look`. */
  readonly id: string;
  /** The part of the sheets that holds its keys: frames are `<part>/<clip>-<n>`, `<part>/edge-...`, `<part>/rim-...` and, in a pack that still stores a key's white shape, `<part>/flash-...` (shape.ts). */
  readonly part: string;
  readonly clips: EliteClips;
  /** The radius the keys were painted for, in L: a body the rules made larger is drawn larger by the same share. */
  readonly radiusL: number;
  /** The share of the shared shadow's frame it wears. */
  readonly shadowShare: number;
  /** The colour the rim goes to as it goes dark (0xRRGGBB): the colour of its own dark line. */
  readonly rimDarkRgb: number;
  /**
   * How far his painted rim (the part's `rim-` frames, made by its derive.py) stands past the body's own dark
   * edge, in L at the radius the keys were painted for: its gold line and its dark line. The veteran ring
   * begins there.
   */
  readonly rimL: number;
}

const WHITE = 0xffffff;
const BYTE = 0xff;
/** A tint between white and `to` (0xRRGGBB), channel by channel. */
function towards(to: number, share: number): number {
  let out = 0;
  for (const shift of [16, 8, 0]) out |= Math.round(BYTE + (((to >> shift) & BYTE) - BYTE) * share) << shift;
  return out;
}

/**
 * The painter: the contact shadow, on a veteran the veteran ring, the key of the moment, the outline pair over
 * it, the elite rim outside the pair, the flash of a hit. `frames` answers a frame's size and anchor (the sheets' `frameInfo`); `moment`,
 * where given, says the body's moment in place of the item's own words (a dev page that reads the rules' state; a test).
 */
export function elitePainter(body: EliteBody, frames: FrameBook, moment: (item: WorldItem) => EliteMoment = eliteMomentOf): WorldPainter {
  const look = edgeAndShadow(), tint = reducedHitTint(), pulse = hitPulseRgb();
  // The lines by code of an elite as the bodies' painter reads them (regular.ts, eliteLines): the rim's two and,
  // outside them, the veteran ring's two. His rim is painted (the part's `rim-` frames); the ring's two lines
  // are laid here by code, outside it. `veteran`: the bit of an item's flags that says a veteran (R46).
  const lines = eliteLines(), veteran = veteranBit();
  // The ring's lines from the outermost in, the rim's two last. The bodies' `eliteLines().ring` is today a
  // function of a window's width (LR202's letter, a ring that grows with the window, which BUILD-46, 12 (b) ruled
  // out) and gives the plan's own px at no width; the bodies' rev that follows the ruling (agent/world-bodies
  // 9fc3e0a5, not on main) gives the list itself. Both are read, so this file stands on either.
  const ringLines = lines.ring as unknown as readonly Line[] | ((widthPx: number) => readonly Line[]);
  return (item: WorldItem, sink: WorldSink): void => {
    const at = moment(item), now = sink.now ?? 0;
    const pose = elitePoseAt(body.clips, at, now);
    if (pose.alpha <= 0) return;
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
    // HELD, HE STANDS IN HIS ICE as the bodies' painter stands a body that wears a rim (../ice.ts l.14 to l.19, the
    // lead's hold of Dec 4, 2026, 7:39 AM MT, work/lead/ledger-dec3.txt l.1173: "an elites rim ... stay readable
    // through it"; ../regular.ts, `within`): the ice's half under him here, after his shadow; then his ring, his
    // key and his rim; then the veil and the ice's other half, below. Round the box of the key he stands in, the
    // first pane on the side his back is on, and in a long hold's last ordinary Freeze's length as its telling
    // says (ice.ts, holdEndAt: the item's `heldSince` and `heldUntil`, and its bit of Reduce Motion).
    // Before Dec 13, 2026 no ice was laid here and the scene's `frozen` item laid it whole OVER him and his rim.
    const iced = at.held === true;
    const [cx, cy, w, h] = boxOf(f, item, scale, tall);
    const back = item.facing < 0 ? 1 : -1;
    const end = iced ? holdEndAt(item.heldSince, item.heldUntil, now, (item.flags & FLAG.reduceMotion) !== 0) : null;
    if (iced) layIce(sink, cx, cy, w, h, item.id, alpha, 'under', frames, back, end);
    const lay = (name: string, tint: number, a: number, x = item.x, y = item.y): void => {
      const over = frames(name);
      if (over) sink.picture(name, x, y, over.wL * scale * item.facing, over.hL * scale * tall, rot, tint, a, over.ax, over.ay);
    };
    // His white shape in one colour: the key's own, made at the draw where the sink has the word (shape.ts,
    // layShape; the contract's WorldSink.shapeOf), so no second picture of the key is asked of the sheets.
    const shape = (rgb: number, a: number, x = item.x, y = item.y): void => layShape(sink, frames, body.part, pose.frame, f, (p) => [p.wL * scale * item.facing, p.hL * scale * tall], x, y, rot, rgb, a);
    // The veteran ring (LR202), under the body: his white shape in the line's colour, laid round him, the dark
    // line's turn first and farthest out, the light line's inside it; the body, its outline pair and his
    // painted rim go over both, so the edge reads gold, dark, light, dark from the body out. A line's reach
    // past the rim is its length in L where the sink gives no length of a device pixel, and its whole device px
    // where it does (`sink.pixelL`, R11): the plan's own px in every window, the rim's own widths band for band
    // (work/manager/BUILD-46.md l.42, 12 (b): `2 px light and 1 px dark in device px in all four windows`; no
    // width of the window is read). As the bodies' painter, a body that is not whole wears none.
    if (veteran !== 0 && (item.flags & veteran) !== 0 && alpha >= 1) {
      const stands = eliteRingOf(body.clips, pose);
      if (stands > 0) {
        const worn = typeof ringLines === 'function' ? ringLines(0) : ringLines;
        const rim = lines.rim[0]!, pixelL = sink.pixelL ?? 0, dying = pose.clip === 'death';
        for (const line of worn.slice(0, worn.length - lines.rim.length)) {
          const past = pixelL > 0 ? (line.px - rim.px) * pixelL : (line.l - rim.l) * scale;
          // as he dies the ring draws in to the rim and goes dark; as he arrives it comes in whole, with the rim
          // A line's reach is counted from the dark edge's outer side. The shape laid is the key's: of a key with
          // its dark edge BAKED in it (the sheets' word of the frame, FrameFacts.baked: ../regular.ts, which reads
          // it the same way for its own rim) the shape reaches there already; of a plain key it ends the edge's
          // outer strip short of it. Before Dec 11, 2026 no part drawn here was baked and the strip was always added.
          const outside = f.baked === true ? 0 : look.darkOutsideL;
          const r = (outside + body.rimL) * scale + past * (dying ? stands : 1);
          const rgb = dying ? mixRgb(line.rgb, line.dark, 1 - stands) : line.rgb;
          for (const [dx, dy] of RING_ROUND) shape(rgb, dying ? 1 : stands, item.x + dx * r, item.y + dy * r);
        }
      }
    }
    // A KEY THAT HOLDS ITS DARK EDGE is drawn, held, in the ice's colour and wears no veil (../regular.ts, THE VEIL
    // OF A BAKED BODY, the lead's ruling of Dec 6, 2026, 6:58 AM MT: "the veil laid so that the edge stays dark").
    const tinted = iced && f.baked === true;
    sink.picture(`${body.part}/${pose.frame}`, item.x, item.y, f.wL * scale * item.facing, f.hL * scale * tall, rot, tinted ? iceTint() : WHITE, alpha, f.ax, f.ay);
    // THE BAKED EDGE (FrameFacts.baked, the sheets' word of the part): the key holds its dark edge, the body is
    // ONE picture and no `edge-` frame is asked of the book (the pack holds none of a baked part).
    if (f.baked !== true) lay(`${body.part}/edge-${pose.frame}`, WHITE, alpha);
    if (pose.rim > 0) lay(`${body.part}/rim-${pose.frame}`, towards(body.rimDarkRgb, pose.rimDark), alpha * pose.rim);
    // The hit, as the bodies' painter lays it (src/world/bodies/plan.ts, hitLookOf, reducedHitTint): the whole
    // shape in the pulse's colour (./plan.ts, hitPulseRgb: the data's `HitFlash_rgb`, addendum 047) at the strength
    // the bodies' plan holds for the white with Flashing on (../plan.ts, HIT_LOOK.onAlpha: the lead's fx192, read
    // here and typed nowhere in this folder; the lead's bod276b (2)(B): a captain is of no capped form, so this is
    // the line his hit reaches); under `flashing` reduced the bodies' tint in its place, for the tint's own time
    // from the hit where the moment gives the hit's tick, else for the flag's length; under off nothing.
    if ((item.flags & FLAG.flash) !== 0) {
      const hit = hitLookOf(sink.flashing);
      if (hit === 'white') shape(pulse, alpha * HIT_LOOK.onAlpha);
      else if (hit === 'tint' && (at.hitAt === undefined || now - at.hitAt < tint.ticks)) shape(tint.rgb, alpha * tint.alpha);
    }
    // He tells the box of the key he stands in, free or held (src/world/bodies/ice.ts, noteBody), as the bodies'
    // painter tells every body's. `held` under the stunned bit: the scene's `frozen` item right after him finds
    // the body it is of (a body told free is to that item as one no painter told of). `within`, since he stands
    // IN his ice: the scene's `thawed` item (ice.ts, thawMarkOf) lays the thaw round this box and, under Reduce
    // Motion, fades the half that stood over him alone (ice.ts, THAW.fadeFrom: the half that stood behind him
    // would step before him, "a pop, where a plain fade is asked"). Until Dec 13, 2026 a free elite told nothing
    // and the thaw fell whole round the disc of the item (tests/world/bodies/big/thaw-elite.test.ts).
    // Held, he has laid the ice's half under him
    // above and lays the rest here, so that item lays nothing more: the veil over his own shape (a key with its
    // edge in it wears the ice's colour in the veil's place and, over a danger mark alone, is laid once more
    // there, added: regular.ts, THE FIFTH WAY), then the ice's half over him.
    // PICK (ice.ts l.14 to l.19 names "the rim and the body, then the ice's VEIL over the body's own shape"; a
    // regular's rim lies under its body, his is painted and lies over his key): the veil is laid after his rim
    // as after a regular's; it is his key's shape, and his rim stands from the dark edge's outer side outward
    // (assets-src/body-la1-ironclad-captain/derive.py), outside that shape. To undo: the veil before the rim.
    noteBody(sink, item.id, cx, cy, w, h, alpha, (item.flags & FLAG.stunned) !== 0, true);
    if (iced) {
      const overMark = glassStands(frames) && iceOverMark(sink, frames, cx, cy, w, h, item.id);
      const veil = iceVeil(frames, overMark);
      if (!tinted) shape(veil.rgb, veil.alpha * alpha);
      else if (overMark) sink.picture(`${body.part}/${pose.frame}`, item.x, item.y, f.wL * scale * item.facing, f.hL * scale * tall, rot, iceTint(), veil.alpha * alpha, f.ax, f.ay, true);
      layIce(sink, cx, cy, w, h, item.id, alpha, 'over', frames, back, end);
    }
  };
}
