// Which key of a painted body shows at a moment, and what the code adds to it (squash, tilt, a breath).
// Pure arithmetic on the tick of the rules: no picture, no clock of the machine, no memory. The same moment
// gives the same pose, live or in a replay. Every time is the plan's, read by name in plan.ts.
//
// The rules of game-plan/ENEMIES-animation.md this file holds (LR39, moved pose to pose):
//   section 4, l.46 to l.50  the tell: n keys, the last reached at a share of the tell and held to its end;
//                            a body with no moving layer changes key by a cut, squash and tilt carry the motion;
//   section 4, l.55          the snap: a cut to the first strike key on the tick the tell ends;
//   section 4, l.59          strike keys split the strike evenly, the motion fastest just after the cut;
//   section 4, l.63, l.64    recovery keys evenly spaced, and none moves back toward the last tell pose;
//   section 5, l.70 to l.72  no picture stands still longer than the hold; in the last tell hold the small
//                            motion builds and never settles.
import type { BodyOfPlan, CardTicks, ClipTable, CodeMotion } from './plan';
import { cardTicks, codeMotionOfRegular, gaitSpeedL, regularClipTable, stepHz, sweepClipTable } from './plan';
import { ticksOf } from '../../sim/contract/ticks';
import { enemyCardNumber } from '../../data/index';
import { leanOf } from './big/way';

export type ClipName = 'move' | 'idle' | 'arrival' | 'windup' | 'strike' | 'recovery' | 'hit' | 'death';

/** One clip: the tick each of its keys begins (from the clip's own start; not rounded: `now` is not either). */
export interface Clip {
  readonly name: ClipName;
  readonly starts: readonly number[];
  /** Its length in ticks. A loop begins again after it; any other clip holds its last key. */
  readonly ticks: number;
  readonly loop: boolean;
}

/** The three clips of one attack card, with the card's times in ticks as the rules count them. */
export interface AttackClips { readonly card: string; readonly times: CardTicks; readonly windup: Clip; readonly strike: Clip; readonly recovery: Clip }

export interface BodyClips {
  readonly id: string;
  readonly move: Clip;
  readonly idle: Clip;
  readonly arrival: Clip;
  readonly hit: Clip;
  readonly death: Clip;
  /** By the card's heading in the plan (`Hook, Swarmer`), in the plan's order. */
  readonly attacks: ReadonlyMap<string, AttackClips>;
  readonly motion: CodeMotion;
  /** An elite's death: its rim goes dark over the last key before the body goes (ENEMIES-behaviours.md l.629). */
  readonly rimGoesDark: boolean;
  /** A body with a moving layer (an elite's head, ENEMIES-animation.md l.32): its poses say where the layer travels (l.49). */
  readonly layered: boolean;
  /** A body of the Heavy column, whose moves "use planted weight" (ENEMIES-behaviours.md l.622): its walk takes no bob by code. */
  readonly planted: boolean;
  /** A Flier (ENEMIES-behaviours.md l.434): its poses say how high over its ground point it is drawn (`Pose.lift`). */
  readonly aloft: boolean;
  /**
   * A body that bursts into a faster gait (a Plunderer's Sprint, game-plan/ENEMIES-behaviours.md l.488): the
   * move's own keys at that gait's pose rate, shown while its speed is over `aboveL` (L a second). PICK (the
   * clip table gives a Regular ONE move clip and a pose rate for each gait, l.624; the item says a speed and
   * no gait): the burst has no key of its own, and it is read off the speed: over the half-way of the two
   * gaits' speeds, so that a hair of rounding at either gait does not change the clock.
   */
  readonly burst?: { readonly clip: Clip; readonly aboveL: number; /** The burst gait's own speed of the plan, L a second (for a proof that plays it). */ readonly speedL: number };
  /**
   * A body that flies level through every clip (a sweep's bird, sweepClipsOf): its poses say the flight's
   * height in every clip and the drop over its death; it never comes down to strike.
   */
  readonly level?: boolean;
}

/** The keys a painter has for a body: how many pictures stand for each clip. */
export type KeysPainted = Readonly<Record<ClipName, number>>;

function even(name: ClipName, keys: number, ticks: number, loop = false): Clip {
  return { name, starts: Array.from({ length: keys }, (_, k) => (ticks * k) / keys), ticks, loop };
}

/**
 * The code's own, no number of the game: how near a whole number a quotient of two of the plan's times must
 * stand to be that whole number. The plan's times are decimals and the machine's are not: the Lit Fuse's
 * 1.05 s over the 0.35 s of a key is three by the plan and a hair over three by the machine, whose ceiling
 * asked a fourth key no card paints (tests/world/bodies/sapper.test.ts).
 */
const WHOLE_WITHIN = 1e-9;

/** The plan's `ceil` of a count of keys: the whole number it stands at, or the next one up. */
function wholeKeys(count: number): number {
  const near = Math.round(count);
  return Math.abs(count - near) < WHOLE_WITHIN ? near : Math.ceil(count);
}

/**
 * The keys of a tell of `tellS` seconds: n = max(the least, ceil(T / a key's longest), the card's own count),
 * key k of n at lastShare x T x (k - 1) / (n - 1), the last held to T (ENEMIES-animation.md l.46, l.47, l.80).
 */
export function tellKeys(tellS: number, tellTicks: number, cardKeys: number, m: CodeMotion): Clip {
  const n = Math.max(m.tellKeysMin, wholeKeys(tellS / m.tellKeyEveryS), cardKeys);
  const starts = Array.from({ length: n }, (_, k) => (m.tellLastKeyShare * tellTicks * k) / (n - 1));
  return { name: 'windup', starts, ticks: tellTicks, loop: false };
}

/** The card's field and name of the time its strike's first key is held (the data's measures of a card, src/data/enemy-card-measures.json). */
const HELD_FIRST = { field: 'Frames to draw', name: 'for_s' } as const;

/**
 * A strike whose first key is held for the card's own time and whose other keys part what is left evenly
 * (game-plan/ENEMIES-behaviours.md l.445, the Dive: `Hold S1 for 0.18 s, then divide remaining 0.10 s across S2
 * onward`). The hold is read by its name from the card's measures and counted in whole ticks as the rules count
 * a time (ticksOf): the second key stands on the tick the feet touch. A card that names no such hold, or one as
 * long as its strike, throws: no hold is made up.
 */
function heldFirst(card: string, keys: number, ticks: number): Clip {
  const hold = ticksOf(enemyCardNumber(card, HELD_FIRST.field, HELD_FIRST.name));
  if (!(hold > 0 && hold < ticks) || keys < 2) throw new Error(`The card ${card} gives no hold of its strike's first key inside the strike (${hold} of ${ticks} ticks, ${keys} keys)`);
  const each = (ticks - hold) / (keys - 1);
  return { name: 'strike', starts: [0, ...Array.from({ length: keys - 1 }, (_, k) => hold + each * k)], ticks, loop: false };
}

/** The clips of a regular body, timed by the plan's clip table and by the cards of its role. */
export function clipsOf(body: BodyOfPlan, table: ClipTable = regularClipTable(), m: CodeMotion = codeMotionOfRegular(), rimGoesDark = false, layered = false): BodyClips {
  const hz = stepHz();
  const poseRate = table.movePoseRate[body.gait];
  if (poseRate === undefined || !(poseRate > 0)) throw new Error(`The plan's clip table gives no pose rate of the walk at the gait ${body.gait} (${body.name})`);
  const burstRate = body.burst === undefined ? undefined : table.movePoseRate[body.burst];
  if (body.burst !== undefined && (burstRate === undefined || !(burstRate > 0))) throw new Error(`The plan's clip table gives no pose rate of the walk at the gait ${body.burst}, the gait of its bursts (${body.name})`);
  const attacks = new Map<string, AttackClips>();
  for (const card of body.cards) {
    const times = cardTicks(card);
    attacks.set(card, {
      card, times,
      windup: tellKeys(times.tellS, times.tell, table.tellKeys, m),
      strike: table.firstStrikeKeyHeld === true ? heldFirst(card, table.strikeKeys, times.strike) : even('strike', table.strikeKeys, times.strike),
      recovery: even('recovery', table.recoveryKeys, times.recovery),
    });
  }
  return {
    id: body.id,
    // a pose a second by the body's gait; not rounded to whole ticks, so the rate is the plan's at any step rate
    move: even('move', table.moveKeys, (table.moveKeys * hz) / poseRate, true),
    // a Flier idles on its wingbeats: the clip names the move's keys, at the idle's rate (ENEMIES-behaviours.md l.624)
    idle: even(table.idleReusesMove === true ? 'move' : 'idle', table.idleKeys, (table.idleKeys * hz) / table.idlePoseRate, true),
    arrival: even('arrival', table.arrivalKeys, ticksOf(table.arrivalS)),
    hit: even('hit', table.hitKeys, ticksOf(table.hitS)),
    death: even('death', table.deathKeys, ticksOf(table.deathS)),
    attacks,
    motion: m,
    rimGoesDark,
    layered,
    planted: body.heavy,
    aloft: body.flier,
    ...(body.burst !== undefined && burstRate !== undefined
      ? { burst: { clip: even('move', table.moveKeys, (table.moveKeys * hz) / burstRate, true), aboveL: (gaitSpeedL(body.gait) + gaitSpeedL(body.burst)) / 2, speedL: gaitSpeedL(body.burst) } }
      : {}),
  };
}

/**
 * The clips of a sweep's body (game-plan/ENEMIES-behaviours.md l.112 to l.121, the Crow Sweep; plan.ts,
 * sweepClipTable): the wind-up's keys over the lane's warning, the last held `until release` (l.116) by the
 * rule of a tell's keys; the strike's keys LOOPED at the card's pose rate for as long as the crossing lasts
 * (l.117, `loop S1 to S3 across the crossing`: the crossing's time is the locked distance's, no card's); the
 * recovery's keys over the card's recovery.
 * PICK (the card names no key of a flock that is in no act, and the rules give a bird an act from the tick its
 * flock forms, src/sim/enemies/crow.ts): outside an act it beats on the strike's loop, moving or still.
 * The times of the card as this body's clips keep them: the tell's and the recovery's are the plan's; `strike`
 * is ONE TURN of the loop, not the crossing's time, which only the rules know.
 */
export function sweepClipsOf(body: BodyOfPlan, m: CodeMotion = codeMotionOfRegular()): BodyClips {
  if (body.sweep === undefined) throw new Error(`The body ${body.name} is the body of no event's card`);
  const t = sweepClipTable(body.sweep), hz = stepHz();
  if (!(t.strikePoseRate > 0)) throw new Error(`The card ${t.card} gives no pose rate of its strike's loop`);
  const tell = ticksOf(t.tellS), recovery = ticksOf(t.recoveryS);
  const beat = even('strike', t.strikeKeys, (t.strikeKeys * hz) / t.strikePoseRate, true);
  const attack: AttackClips = {
    card: t.card,
    times: { card: t.card, tellS: t.tellS, strikeS: beat.ticks / hz, recoveryS: t.recoveryS, tell, strike: beat.ticks, recovery },
    windup: tellKeys(t.tellS, tell, t.tellKeys, m),
    strike: beat,
    recovery: even('recovery', t.recoveryKeys, recovery),
  };
  return {
    id: body.id,
    move: beat,
    idle: beat,
    arrival: even('arrival', t.arrivalKeys, ticksOf(t.arrivalS)),
    hit: even('hit', t.hitKeys, ticksOf(t.hitS)),
    death: even('death', t.deathKeys, ticksOf(t.deathS)),
    attacks: new Map([[t.card, attack]]),
    motion: m,
    rimGoesDark: false,
    layered: false,
    planted: false,
    aloft: false,
    level: true,
  };
}

/** The key of a clip that shows `t` ticks after the clip began (0 for its first). */
export function keyAt(clip: Clip, t: number): number {
  const at = clip.loop ? ((t % clip.ticks) + clip.ticks) % clip.ticks : Math.min(Math.max(t, 0), clip.ticks);
  let k = 0;
  while (k + 1 < clip.starts.length && clip.starts[k + 1]! <= at) k++;
  return k;
}

/**
 * What the scene's item may say of a body's moment. Every field is optional: what the item does not say, the
 * body does not show (R7 of kit/REQUESTS.md brings state, until and card with CONTRACT 3; speed, since, hitAt
 * and the dead body with step 2 of R1). Ticks are ticks of the rules.
 */
export interface Moment {
  readonly id: number;
  readonly state?: 'move' | 'tell' | 'strike' | 'recover' | undefined;
  /** The tick the state ends (a stun moves it on, so the pose stands still while the body is stunned: LR80). */
  readonly until?: number | undefined;
  /** The card it plays, by its heading in the plan. Absent: the first card of the body's role. */
  readonly card?: string | undefined;
  /** The tick it came onto the field. */
  readonly since?: number | undefined;
  /** The tick of its last hit. */
  readonly hitAt?: number | undefined;
  /** Its speed in L a second; 0 stands idle. Absent: it walks. */
  readonly speed?: number | undefined;
  /** The tick it died. */
  readonly deadAt?: number | undefined;
  /**
   * It is held in ice (a Freeze: `it cannot move or attack`, game-plan/GAME-PLAN-systems.md l.175): it stands
   * in one key with no motion of the code's until it thaws or dies. Absent: it is not.
   */
  readonly held?: boolean | undefined;
  /**
   * The way it goes on the ground this tick, in radians as the item's `angle` is (the item's `moveAngle`, read
   * by `wayOf` of ./big/way.ts). Absent: it says none, and a walk leans as it did before the way was told.
   */
  readonly way?: number | undefined;
}

/** A pose: the key to show and what the code adds. */
export interface Pose {
  readonly clip: ClipName;
  /** The key within the clip, from 0. */
  readonly key: number;
  /** Ticks into the clip. */
  readonly t: number;
  /** The height's change as a share of the height: above 0 taller, under 0 squashed. Within the plan's limit. */
  readonly squash: number;
  /** The lean in radians, toward the facing above 0 and away from it under 0. Within the plan's limit. */
  readonly tilt: number;
  readonly alpha: number;
  /** How far an elite's rim has gone dark: 0 or absent its own colours, 1 the dark line's. */
  readonly rimDark?: number;
  /**
   * Of a body with a moving layer: the frame (`<clip>-<n>`) whose pose the layer travels toward, and how far
   * it has gone, 0 to 1, eased as the plan eases that clip (ENEMIES-animation.md l.49, l.59, l.63). Absent:
   * the layer stands in its key (a body with no moving layer; a key the clip leaves by a cut, l.50, l.55).
   */
  readonly toward?: string;
  readonly travel?: number;
  /**
   * Of a Flier: how high over its ground point (where its shadow lies) the body is drawn, as a share of its
   * drawn length: 1 in flight, 0 with its feet on the ground. Absent: a body of the ground.
   */
  readonly lift?: number;
  /**
   * Of a body whose flight is not its own drawn length high (a sweep's bird, levelOf): its share of that flight,
   * 1 in flight and 0 on the ground, by which its shadow wears the strength of a body aloft (regular.ts).
   * Absent: the lift itself is that share (a Flier).
   */
  readonly high?: number;
}

// ---- easings of the plan (ENEMIES-animation.md l.49): CSS cubic-bezier through (x1, y1), (x2, y2) ----
function bezier(x1: number, y1: number, x2: number, y2: number, x: number): number {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  // the parameter whose x is the share asked: bisection, exact enough at 2^-20 and the same on every machine
  let lo = 0, hi = 1;
  for (let i = 0; i < BISECTIONS; i++) {
    const mid = (lo + hi) / 2;
    const bx = 3 * (1 - mid) * (1 - mid) * mid * x1 + 3 * (1 - mid) * mid * mid * x2 + mid * mid * mid;
    if (bx < x) lo = mid; else hi = mid;
  }
  const u = (lo + hi) / 2;
  return 3 * (1 - u) * (1 - u) * u * y1 + 3 * (1 - u) * u * u * y2 + u * u * u;
}
/** Steps of the bisection: a count of arithmetic, not a number of the game. */
const BISECTIONS = 20;
/** `ease-in-out`, cubic-bezier(0.42, 0, 0.58, 1), and `ease-out`, cubic-bezier(0, 0, 0.58, 1): CSS's own, named by the plan (l.49). */
const EASE = { x1: 0.42, x2: 0.58 } as const;
export const easeInOut = (x: number): number => bezier(EASE.x1, 0, EASE.x2, 1, x);
export const easeOut = (x: number): number => bezier(0, 0, EASE.x2, 1, x);

// ---- the shares of the plan's two limits that the code motion uses ----
// PICKS, every one a share of `enemy_squash_height_share` or of `enemy_facing_tilt_deg`, so that no motion
// passes the plan's limit (game-plan/ENEMIES-animation.md l.29 gives the two limits; l.71: "the amplitude
// stays under the squash limit"). The plan gives the limits and not their use clip by clip.
/** The breath of an idle body and the bob of a walk: half the limit, up and down. PICK (ENEMIES-animation.md l.71). */
const BREATH_SHARE = 1 / 2;
/**
 * The bob of a walk of the Heavy column: none. PICK (game-plan/ENEMIES-behaviours.md l.622, the column's head:
 * "Heavy (1.4x moves use planted weight)"; ENEMIES-animation.md l.30 gives a Heavy regular the regular's code
 * motion and no share of it): the keys carry his walk, the code does not lift and sink him. MEASURED with the
 * regular's bob on the Ogre-Knight at the wide window: 79 to 87 px above the feet through one turn, where his
 * keys stand 83 to 84 (assets-src/body-la1-ogre-knight/proof/, played tick by tick); the lead's measure of a
 * hop is 4 px of 84 (Dec 4, 2026, 9:36 AM MT). The lean, the idle's breath and every other clip are the regular's.
 */
const PLANTED_BOB_SHARE = 0;
/** The lean of a walking body toward where it goes: half the limit. PICK (ENEMIES-animation.md l.29). */
const WALK_LEAN_SHARE = 1 / 2;
/**
 * THE SHARE OF ITS WALK'S LEAN A REGULAR BODY SHOWS GOING ITS WAY: the rule of the big bodies (./big/way.ts,
 * `leanOf`; row O2633 of work/OWED.md, the lead's ruling gp173 of Dec 10, 2026, 2:14 PM MT), read here and not
 * written a second time: the whole lean going straight down the screen, none on a level way (the mirror alone
 * tells the side), the whole lean backward going straight up. Never above the lean it had, so no top stands
 * higher than its law (./top.ts).
 * PICK (a moment that says no way: a proof's still, a top's measure, a tree whose scene writes none): the WHOLE
 * lean, as before the way was told. The big bodies' pick is no lean (./big/way.ts l.21); here the walk with no
 * way is the measure the tops and the stored proofs were made by, and in the game a body that walks always says
 * its way (src/scenes/level/model.ts l.4756). To undo: answer `leanOf(way)` for every way, none included.
 */
function walkLeanShare(way: number | undefined): number {
  return way === undefined ? 1 : leanOf(way);
}
/** How deep the tell crouches at its loaded pose, and what is left of the limit for the tremble. PICK (l.47, l.72). */
const LOAD_SHARE = 3 / 4;
const TREMBLE_SHARE = 1 - LOAD_SHARE;
/** The tremble's size where the hold begins, as a share of its size at the release: it builds, never settles. PICK (l.72). */
const TREMBLE_FROM = 1 / 2;
/** Trembles in one longest hold (`hold_still_max_s`). PICK (ENEMIES-animation.md l.70, l.72). */
const TREMBLES_A_HOLD = 3;
/** The hunch of the first recovery key: half the limit, gone by the clip's end. PICK (the card: "R1 hunched and overbalanced"). */
const HUNCH_SHARE = 1 / 2;
const TURN = 2 * Math.PI;

/**
 * How far the tell has gone toward its loaded pose, 0 to 1: `ease-in-out` from key to key and `ease-out`
 * into the last (l.49), 1 from the last key's time to the tell's end.
 */
export function tellLoad(clip: Clip, t: number): number {
  const n = clip.starts.length;
  const k = keyAt(clip, t);
  if (k >= n - 1) return 1;
  const from = clip.starts[k]!, to = clip.starts[k + 1]!;
  const share = (t - from) / (to - from);
  return (k + (k + 1 === n - 1 ? easeOut(share) : easeInOut(share))) / (n - 1);
}

function attackPose(a: AttackClips, state: 'tell' | 'strike' | 'recover', left: number, m: CodeMotion): Pose {
  const sq = m.squashShare, tilt = m.tiltRad;
  if (state === 'tell') {
    const c = a.windup, t = Math.min(Math.max(c.ticks - left, 0), c.ticks);
    const load = tellLoad(c, t);
    const holdFrom = c.starts[c.starts.length - 1]!;
    let tremble = 0;
    if (t >= holdFrom && c.ticks > holdFrom) {
      const build = TREMBLE_FROM + (1 - TREMBLE_FROM) * ((t - holdFrom) / (c.ticks - holdFrom));
      tremble = TREMBLE_SHARE * build * Math.sin((TURN * (t - holdFrom) * TREMBLES_A_HOLD) / m.holdTicks);
    }
    // it leans away from where the swing will go and sinks: loaded like a drawn bow
    return { clip: 'windup', key: keyAt(c, t), t, squash: -sq * (LOAD_SHARE * load + tremble), tilt: -tilt * load, alpha: 1 };
  }
  if (state === 'strike') {
    const c = a.strike, t = Math.min(Math.max(c.ticks - left, 0), c.ticks);
    // the snap: on the tell's last tick the lean is full back, on the strike's first it is full forward
    return { clip: 'strike', key: keyAt(c, t), t, squash: sq * (1 - easeOut(t / c.ticks)), tilt, alpha: 1 };
  }
  const c = a.recovery, t = Math.min(Math.max(c.ticks - left, 0), c.ticks);
  const share = t / c.ticks;
  // forward and down, easing to upright: never back past upright, never toward the tell (l.64)
  return { clip: 'recovery', key: keyAt(c, t), t, squash: -sq * HUNCH_SHARE * Math.sin(Math.PI * share), tilt: tilt * (1 - easeInOut(share)), alpha: 1 };
}

/**
 * The attack clips of the card the item names. The rules name a card by its code, whose form is the data's to
 * name (src/sim/contract/types.ts, EnemyAct.card and Hazard.card), so it is found by its heading in the plan
 * (`Hook, Swarmer`), then by its bare name (`Hook`); a word that names no card of the body, and no word at
 * all, is the first card of the body's role, so that no form of the code can hide a tell (the wind-up is a
 * regular's only warning: ENEMIES-behaviours.md, `No ground mark for a regular`).
 * PICK (game-plan/ENEMIES-behaviours.md l.36 to l.38, a tell is shown before a hit lands; the manager's rule
 * BUILD-24 point 1 of Dec 3, 2026, 5:10 AM MT): the first card where the rules name none.
 */
export function attackOf(clips: BodyClips, card: string | undefined): AttackClips | undefined {
  if (card !== undefined && card !== '') {
    const named = clips.attacks.get(card);
    if (named) return named;
    for (const [heading, a] of clips.attacks) if (heading.split(',')[0]!.trim() === card) return a;
  }
  return clips.attacks.values().next().value;
}

/**
 * HOW MUCH OF A KEY'S OWN TIME IS GONE at a pose: 0 on the key's first tick and under 1 on its last (the key ends
 * where the next begins, the clip's last key at the clip's end). For what is laid over one key by its own time (the
 * sight's glint on a Crossbowman's W3: sight.ts). The card is the item's, as `poseAt` reads it (`attackOf`).
 * A clip of no length, or a key of none, is gone whole.
 */
export function keyShareOf(clips: BodyClips, card: string | undefined, pose: Pose): number {
  const attack = pose.clip === 'windup' || pose.clip === 'strike' || pose.clip === 'recovery' ? attackOf(clips, card) : undefined;
  const c = attack ? attack[pose.clip as 'windup' | 'strike' | 'recovery'] : clips[pose.clip as 'move' | 'idle' | 'arrival' | 'hit' | 'death'];
  if (c === undefined || !(c.ticks > 0)) return 1;
  const t = c.loop ? ((pose.t % c.ticks) + c.ticks) % c.ticks : Math.min(Math.max(pose.t, 0), c.ticks);
  const from = c.starts[pose.key] ?? 0, to = c.starts[pose.key + 1] ?? c.ticks;
  return to > from ? Math.min(Math.max((t - from) / (to - from), 0), 1) : 1;
}

/**
 * The code's own, no number of the game: the share of a loop by which two bodies of neighbouring ids stand
 * apart in it (the golden section, so that no run of ids falls into step and a crowd shows every key at once).
 * PICK (game-plan/ENEMIES-animation.md l.66: "Play rate is painted keys over named phase seconds, not tied to
 * display frames"; the plan sets the rate of a loop and no line of it sets where in the loop a body begins):
 * the rate is the plan's, the place in the loop is the body's id.
 */
export const APART_SHARE = (Math.sqrt(5) - 1) / 2;

/** The parts of an elite's last death key: its rim goes dark, then the body goes. A count of parts, not a number of the game. */
const LAST_KEY_PARTS = 2;

/** Where in a loop of `ticks` the body `id` stands at `now`: the rules' tick, moved on by the body's own share of the loop. */
function phased(now: number, id: number, ticks: number): number {
  const own = ((id * APART_SHARE) % 1) * ticks;
  return (((now + own) % ticks) + ticks) % ticks;
}

/** The loop a body is in when no clip plays: it stands idle at speed 0 and walks at any other. */
function loopOf(clips: BodyClips, at: Moment): Clip {
  return at.speed !== undefined && at.speed <= 0 ? clips.idle : clips.move;
}

/**
 * Where the moving layer of a pose travels and how far it has gone (ENEMIES-animation.md):
 *   l.49  a tell: `ease-in-out` from key to key and `ease-out` into the last; none in the last key's hold;
 *   l.55  the snap is a cut: the last tell key travels nowhere;
 *   l.59  a strike: `ease-out` between its keys;
 *   l.63  a recovery: `ease-in-out`, and its last key eases into the idle or move clip over its own share;
 * PICK (the plan eases the attack's clips by name and no other): a loop, an arrival, a hit and a death travel
 * `ease-in-out` from key to key as a recovery does, a loop from its last key round to its first; the last key
 * of an arrival, a hit, a strike and a death travels nowhere (the clip ends by a cut or by the body's going).
 */
function travelOf(clips: BodyClips, at: Moment, pose: Pose): { toward?: string; travel?: number } {
  const attack = pose.clip === 'windup' || pose.clip === 'strike' || pose.clip === 'recovery'
    ? attackOf(clips, at.card)
    : undefined;
  const c = attack ? attack[pose.clip as 'windup' | 'strike' | 'recovery'] : clips[pose.clip as 'move' | 'idle' | 'arrival' | 'hit' | 'death'];
  const n = c.starts.length, k = pose.key, last = k + 1 >= n;
  let toward: string;
  if (!last) toward = `${c.name}-${k + 2}`;
  else if (c.loop) toward = `${c.name}-1`;
  else if (c.name === 'recovery' && at.until !== undefined) {
    const loop = loopOf(clips, at);
    toward = `${loop.name}-${keyAt(loop, phased(at.until, at.id, loop.ticks)) + 1}`;
  } else return {};
  const from = c.starts[k]!, to = last ? c.ticks : c.starts[k + 1]!;
  const share = to > from ? Math.min(Math.max((pose.t - from) / (to - from), 0), 1) : 1;
  const ease = c.name === 'strike' || (c.name === 'windup' && k + 1 === n - 1) ? easeOut : easeInOut;
  return { toward, travel: ease(share) };
}

/** The pose of a body at the moment `now` (ticks of the rules, with the share between two ticks). */
export function poseAt(clips: BodyClips, at: Moment, now: number): Pose {
  const key = keyPose(clips, at, now);
  const pose = clips.aloft ? flightOf(clips, at, key) : clips.level === true ? levelOf(clips, key) : key;
  return clips.layered ? { ...pose, ...travelOf(clips, at, pose) } : pose;
}

/**
 * THE HEIGHT OF A FLIER over its ground point, where its shadow lies (game-plan/ENEMIES-behaviours.md l.436,
 * `Its shadow clings to the floor, always present`; l.443, `Wing art stays separate from the ground shadow`).
 * PICK (the plan gives a Flier no height; the lead's yes of Dec 5, 2026, 8:27 AM MT: "its own drawn length read
 * by name, down over S1's first 0.18 s, up at R3, down over the death; no new number"): the pose says the height
 * as a share of the body's drawn length (`lift`), and the painter lays the body that far over the shadow:
 *   in flight (the wingbeats, moving or idle; the arrival; a hit, l.628 `flight does not suddenly touch
 *   ground`; the whole tell, l.442 `W3 ... stays above striking height`): 1;
 *   the strike: down evenly over the hold of its first key, 0 from the tick the feet touch (l.443, l.445);
 *   the recovery: 0 through every key but the last, up `ease-out` over the last (l.444, `R3 kicks away into
 *   the original orbit`; the plan's own easing of a kick, ENEMIES-animation.md l.49);
 *   the death: down evenly to the last key, 0 from it on (l.629, `wings close on the drop, body settles at its
 *   own ground point`).
 * PICK (ENEMIES-animation.md l.71, `The amplitude stays under the squash limit`): the breath and the bob of a
 * body of the ground squash it about its feet; a body in the air has no ground to be squashed against, so the
 * same share of the same limit lifts and sinks it once a turn of its wings, and its height is left whole.
 * NOT KNOWN TO THE PAINTER: whether a Flier died on the ground (the scene knows, src/scenes/level/bodies.ts,
 * DeadBody.air; the contract's item does not say it): every death falls from the flight's height.
 */
function flightOf(clips: BodyClips, at: Moment, pose: Pose): Pose {
  switch (pose.clip) {
    case 'death': {
      const last = clips.death.starts[clips.death.starts.length - 1]!;
      return { ...pose, lift: last > 0 ? Math.max(1 - pose.t / last, 0) : 0 };
    }
    case 'strike': {
      const down = attackOf(clips, at.card)!.strike.starts[1] ?? 0;
      return { ...pose, lift: down > 0 ? Math.max(1 - pose.t / down, 0) : 0 };
    }
    case 'recovery': {
      const c = attackOf(clips, at.card)!.recovery, up = c.starts[c.starts.length - 1]!;
      return { ...pose, lift: pose.t <= up ? 0 : easeOut((pose.t - up) / (c.ticks - up)) };
    }
    case 'move':
    case 'idle': {
      if (at.held === true) return { ...pose, lift: 1 };
      const turn = loopOf(clips, at).ticks;
      return { ...pose, squash: 0, lift: 1 + clips.motion.squashShare * BREATH_SHARE * Math.sin((TURN * pose.t) / turn) };
    }
    default:
      return { ...pose, lift: 1 };
  }
}

/**
 * THE HEIGHT OF A BODY THAT FLIES LEVEL (a sweep's bird: `banking together in level flight`,
 * game-plan/ENEMIES-rosters.md l.108). The plan gives it no height. THE LEAD'S RULING of Dec 5, 2026, 4:05 PM
 * MT, 2, on the sheet of both hangs over a lane: `THE HANG: half the drawn length, YES`. It hangs LEVEL_HANG of
 * its own drawn length over its ground point in every clip (see there why that is no longer the half), and down
 * evenly to the last key of its death, as a Flier's. `high`: its share of that flight, for its shadow's strength.
 */
function levelOf(clips: BodyClips, pose: Pose): Pose {
  if (pose.clip !== 'death') return { ...pose, lift: LEVEL_HANG, high: 1 };
  const last = clips.death.starts[clips.death.starts.length - 1]!;
  const high = last > 0 ? Math.max(1 - pose.t / last, 0) : 0;
  return { ...pose, lift: LEVEL_HANG * high, high };
}

/**
 * How high a body that flies level hangs over its ground point, as a share of its own drawn length. A share of
 * the plan's length read by name, no length of its own.
 * THE LEAD RULED THE HALF (Dec 5, 2026, 4:05 PM MT, 2: `THE HANG: half the drawn length, YES`). PICK of the
 * bodies' painter, marked, Dec 5, 2026, 10:00 PM MT, TO BE RULED: three quarters. At the half a bird that heads
 * right or left lies with its lower wing over its own shadow, where its dark edge stands against the shadow and
 * not against the floor, and the outline's judge stops on it (MEASURED, assets-src/body-common/outline-judge.py:
 * under the gate at one cut of the sideways phone and on the whole floor of all four windows; at three quarters
 * under it nowhere; both runs' numbers: assets-src/body-la1-carrion-crow-swarm/proof/hang-measures.json, and
 * tests/world/bodies/sweep.test.ts holds the hang in force to them). The gate's own rule is to mend at the body
 * (the lead's ruling of Dec 4, 2026, 2:47 PM MT, THE OUTLINE). To undo: this one line.
 */
export const LEVEL_HANG = 3 / 4;

/** The key and the code motion of a pose, before any layer's travel. */
function keyPose(clips: BodyClips, at: Moment, now: number): Pose {
  const m = clips.motion, sq = m.squashShare, tilt = m.tiltRad;
  if (at.deadAt !== undefined) {
    const c = clips.death, t = Math.min(Math.max(now - at.deadAt, 0), c.ticks);
    const key = keyAt(c, t), last = c.starts[c.starts.length - 1]!;
    const into = t <= last ? 0 : (t - last) / (c.ticks - last);
    if (clips.rimGoesDark) {
      // PICK (game-plan/ENEMIES-behaviours.md l.629, the Elite's fourth key is `slow rim goes dark`, and gives
      // the key no time of its own; a rim laid under a body shows through one that fades, regular.ts): the
      // last key is two halves: the rim goes dark over the first while the body lies whole, the body goes
      // over the second without it.
      const dark = Math.min(into * LAST_KEY_PARTS, 1), gone = Math.max(into * LAST_KEY_PARTS - 1, 0);
      return { clip: 'death', key, t, squash: 0, tilt: 0, alpha: 1 - easeInOut(gone), rimDark: easeInOut(dark) };
    }
    // it lies and goes: the last key fades to nothing by the clip's end
    return { clip: 'death', key, t, squash: 0, tilt: 0, alpha: 1 - easeInOut(into) };
  }
  // A body that flies level (a sweep's bird) is in an act its whole life (src/sim/enemies/crow.ts), and the rules
  // let it be struck in any of them. PICK (the lead's ruling of Dec 5, 2026, 4:05 PM MT, 4, gives it two keys of
  // a hit; a body of the ground plays no hit over an act, below): it plays its hit's keys over whatever act it
  // is in, for the hit's own time, knocked off its heading by the lean and with no squash (it is seen from
  // above: a squash would shorten its wings), and flies on.
  if (clips.level === true && at.hitAt !== undefined && now - at.hitAt >= 0 && now - at.hitAt < clips.hit.ticks) {
    const c = clips.hit, t = now - at.hitAt, back = 1 - easeOut(t / c.ticks);
    return { clip: 'hit', key: keyAt(c, t), t, squash: 0, tilt: -tilt * back, alpha: 1 };
  }
  if ((at.state === 'tell' || at.state === 'strike' || at.state === 'recover') && at.until !== undefined) {
    const a = attackOf(clips, at.card);
    // a strike that loops for as long as the rules hold it (a sweep's crossing) is played by the body's own
    // clock, each body out of step with its neighbours by its id, and takes no snap of a strike with one end
    if (a && at.state === 'strike' && a.strike.loop) {
      const c = a.strike, t = phased(now, at.id, c.ticks);
      return { clip: 'strike', key: keyAt(c, t), t, squash: 0, tilt: 0, alpha: 1 };
    }
    if (a) return attackPose(a, at.state, at.until - now, m);
  }
  // PICK (GAME-PLAN-systems.md l.175, a frozen foe `cannot move or attack and still takes damage`; the plan
  // names no key of a frozen body; game-plan/ENEMIES-behaviours.md l.65 freezes `a braced silhouette`): held
  // in ice it stands in the first key of its idle, the key in which it stands, with no breath, no lean and no
  // recoil from a hit (the hit's flash still shows). An attack it was in stands still by its own clock above
  // (LR80: a stun moves `until` on).
  // (a Flier's idle is played on its wingbeats, so the clip's own name is the frame's: clipsOf)
  if (at.held === true) return { clip: clips.idle.name, key: 0, t: 0, squash: 0, tilt: 0, alpha: 1 };
  if (at.hitAt !== undefined && now - at.hitAt >= 0 && now - at.hitAt < clips.hit.ticks) {
    const c = clips.hit, t = now - at.hitAt, back = 1 - easeOut(t / c.ticks);
    return { clip: 'hit', key: keyAt(c, t), t, squash: -sq * back, tilt: -tilt * back, alpha: 1 };
  }
  // (a sweep's bird plays no arrival: its card paints 5 / 3 / 3 and no key of one, and it comes on screen in its flight)
  if (clips.level !== true && at.since !== undefined && now - at.since >= 0 && now - at.since < clips.arrival.ticks) {
    const c = clips.arrival, t = now - at.since, share = t / c.ticks;
    // it lands tall and settles: the stretch is gone by the clip's end
    return { clip: 'arrival', key: keyAt(c, t), t, squash: sq * Math.cos(Math.PI * share) * (1 - share), tilt: 0, alpha: 1 };
  }
  if (at.speed !== undefined && at.speed <= 0) {
    const c = clips.idle, t = phased(now, at.id, c.ticks);
    return { clip: c.name, key: keyAt(c, t), t, squash: sq * BREATH_SHARE * Math.sin((TURN * t) / c.ticks), tilt: 0, alpha: 1 };
  }
  // the walk: each body out of step with its neighbours by its id, two bobs to a stride of two steps
  // (a body in a burst plays the same keys by the faster gait's clock: BodyClips.burst)
  const c = clips.burst !== undefined && at.speed !== undefined && at.speed > clips.burst.aboveL ? clips.burst.clip : clips.move, t = phased(now, at.id, c.ticks);
  // (the loop's own name is the frame's: a sweep's bird moves on its strike's loop, sweepClipsOf)
  return { clip: c.name, key: keyAt(c, t), t, squash: sq * (clips.planted ? PLANTED_BOB_SHARE : BREATH_SHARE) * Math.sin((TURN * 2 * t) / c.ticks), tilt: tilt * WALK_LEAN_SHARE * walkLeanShare(at.way), alpha: 1 };
}

/** The name of a pose's frame within its part: `<clip>-<key from 1>`. */
export function frameOf(pose: Pose): string {
  return `${pose.clip}-${pose.key + 1}`;
}

/** The whole attack of a card as one line of time, for a proof's timeline: the state and the ticks left at tick `t` from the tell's start. */
export function attackAt(a: AttackClips, t: number): { state: 'tell' | 'strike' | 'recover' | 'move'; left: number } {
  const { tell, strike, recovery } = a.times;
  if (t < tell) return { state: 'tell', left: tell - t };
  if (t < tell + strike) return { state: 'strike', left: tell + strike - t };
  if (t < tell + strike + recovery) return { state: 'recover', left: tell + strike + recovery - t };
  return { state: 'move', left: 0 };
}
