// A LORD'S BODY: which key of his part shows at a moment of his fight, and his painter. Pure arithmetic on the
// tick of the rules: no picture is read, no clock of the machine, no memory; the same moment gives the same
// key, live or in a replay. Asked by the sheets' builder in the lead's name (Dec 5, 2026, 9:02 AM MT) for
// Castellan Vane, painted by the knight's painter (assets-src/body-la1-castellan-vane/).
//
// WHAT A LORD'S PART HOLDS (the knight's painter's names, assets-src/body-la1-castellan-vane/RECIPE.md):
//   once in the fight      entry, gate1, gate2, death
//   a phase N (p1, p2, p3) pN-move (the march's two weight transfers), pN-guard (the ready pose he returns to),
//                          pN-rest, pN-open, pN-flinch
//   a card vM of a phase   pN-vM-tell, pN-vM-strike, pN-vM-rec and, where the card lists an open recovery,
//                          pN-vM-recopen
// A frame is `<part>/<set>-<n>`, its outline frame `<part>/edge-<set>-<n>`. HOW MANY KEYS A SET HOLDS IS ASKED
// OF THE PACK (the painter's book of frames), never typed here: the part is the one place that says it.
//
// THE RULES THIS FILE HOLDS (game-plan/ENEMIES-lords.md):
//   l.33  a tell of the first pass is longer by a hold on its last wound-up pose, with no new key (LR79);
//   l.38  a phase break: the three keys of its gate at their three times;
//   l.43  the death: its six keys at their times, the last to the end;
//         AND AFTER ITS END (the scene lists the dead body with `deadAt` and no step, src/scenes/level/model.ts,
//         layDead): the last death key lies and fades over the boss's fall (lordPoseAt, the first lines);
//   l.45  a tell's keys within the base tell; an impact key at a strike's onset; a plain recovery's keys at
//         three shares of its time; an open one's exposed pose at onset, its second key, the pick-up to guard;
//   l.840 the march: K1 and K2 a weight transfer each, the drawn step over his speed; K3 the ready pose.
// and game-plan/ENEMIES-animation.md l.47: a tell's last key at a share of the tell, held to its end.
import type { WorldItem, WorldPainter, WorldSink } from '../../contracts/world';
import { settingNumber } from '../../data/index';
import { timesOf, nameOf } from '../../sim/boss/lords/cards';
import { lordKit, lordSection } from '../../sim/boss/lords/numbers';
import { buildData } from '../../sim/contract/data';
import { ticksOf } from '../../sim/contract/ticks';
import { FLAG } from '../index';
import { easeInOut } from './clip';
import { noteBody } from './ice';
import type { CodeMotion } from './plan';
import { codeMotionOfRegular, drawnLengthL, edgeAndShadow, hitLookOf, hitPulseRgb, lineNumber, reducedHitTint } from './plan';
import type { FrameBook } from './regular';
import { SHADOW_FRAME } from './regular';

// EN6 loses the banner at the second gate. Follow the short hook instead:
// the cutting edge folds back across the gauntlet in the last two V5 keys.
// Coordinates are relative to each trimmed cut, before facing and breath.
const reversalEdge: Readonly<Record<string, readonly [number, number, number, number, number, number]>> = {
  'p3-v5-tell-1': [108/143, 93/163, 116/143, 83/163, 135/143, 81/163],
  'p3-v5-tell-2': [102/124, 118/161, 111/124, 116/161, 121/124, 121/161],
  'p3-v5-tell-3': [64/134, 109/180, 76/134, 99/180, 95/134, 99/180],
  'p3-v5-tell-4': [13/110, 90/166, 14/110, 83/166, 23/110, 76/166],
};

export const VANE_PART = 'body-la1-castellan-vane';

/** A missing attack may borrow a guard, never an unrelated attack or a fallen pose. */
export function vaneGuard(frames: FrameBook, phase = 1): string | undefined {
  for (const n of phase === 3 ? [3, 2, 1] : phase === 2 ? [2, 1, 3] : [1, 2, 3]) {
    const key = `p${n}-guard-1`;
    if (frames(`${VANE_PART}/${key}`)) return key;
  }
  return undefined;
}

/**
 * The lords that have painted keys: the id of the data (the item's look), the pack, the part, the land he is
 * the lord of. Each is named for the scene's form of a lord's body, `boss` (src/sim/boss/lords/frame.ts: the
 * frame makes his body in that form).
 */
export const LORDS: readonly { readonly id: string; readonly pack: string; readonly part: string; readonly land: number }[] = [
  // CASTELLAN VANE (game-plan/ENEMIES-lords.md l.48 to l.125; EN6). Packed once, as a group of land 1's pack
  // that LA1.10 alone names (the sheets' builder, T48). NOT THIS PAINTER'S: his pike wall (a solid of the
  // floors', assets-src/body-la1-castellan-vane-pikes/), his danger marks, the two Rammers he calls.
  { id: 'enemy_la1_castellan_vane', pack: 'la1', part: VANE_PART, land: 1 },
];
/** The form a lord's item carries. */
export const LORD_FORM = 'boss';

/**
 * THE KEY OF HIS PHASE HE IS HELD IN through a step whose item does not say the card or the step's two ticks.
 * The rules write `act` on a lord's body since the lords' builder's agent/lords-act 487ace88 (Dec 5, 2026,
 * 10:10 AM MT; src/sim/boss/lords/frame.ts, showsAct: state, since, until, card, dir, from the warning's first
 * tick to his last), and the scene's item carries them (`stateSince`, `until`, `card`; `state` is the fight's
 * pose): his tells, strikes and recoveries play their cards' keys by those ticks (lordPoseAt).
 * PICK (the lead's YES of 9:15 AM MT: "read the fields; where absent, hold the phase's guard key"): an item
 * that says a step without them (a scene that does not hand them, a card his part holds no set of) shows him
 * in his guard, so that he is never undrawn. tests/world/bodies/lord.test.ts holds this list and, by the real
 * rules of his level, that his body's act is there.
 */
export const HELD_WITHOUT_ACT = { tell: 'guard', strike: 'guard', recovery: 'guard' } as const;

/** One card of a lord as his painter needs it: the names the rules may say for it, its set's name, its base tell. */
interface LordCardTimes {
  readonly names: readonly string[];
  /** The card's part of a set's name: `v1`. */
  readonly set: string;
  readonly tell: number;
}

export interface LordTimes {
  /** A tell's last key is reached at this share of the base tell (ENEMIES-animation.md l.47). */
  readonly tellLastKeyShare: number;
  /** A plain recovery's second and third key, and an open one's second key and its pick-up to guard, as shares of its time (l.45). */
  readonly recKey2: number;
  readonly recKey3: number;
  readonly openKey2: number;
  readonly openGuard: number;
  /** The ticks from one key of a gate to the next (l.38), and of the death (l.43). */
  readonly gateKey: number;
  readonly deathKey: number;
  /** The ticks his last death key takes to fade once he is dead (the item's `deadAt`). */
  readonly deadFade: number;
  /** One weight transfer of the march at his walk: the drawn step over his speed (l.840). */
  readonly marchStep: number;
  /** The flinch, whole. */
  readonly flinch: number;
  /** One breath of a held key. */
  readonly breath: number;
}

export interface LordBody {
  /** The body's id in the data, the item's `look`. */
  readonly id: string;
  /** The part of the sheets that holds his keys. */
  readonly part: string;
  /** How many phases his fight has. */
  readonly phases: number;
  readonly cards: readonly LordCardTimes[];
  readonly times: LordTimes;
  readonly motion: CodeMotion;
  /** The share of the shared shadow's frame he wears. */
  readonly shadowShare: number;
}

/** Whole hundredths in one: a unit of share, not a number of the game. */
const PER_CENT = 100;
/**
 * Longest holds in one breath of a key that stands. PICK (the giants' painter's of a boss, src/world/bodies/big/
 * big.ts, HOLDS_A_BREATH; game-plan/ENEMIES-lords.md l.38 "moving cloth, weight or glow in every hold"): one
 * breath in and out over four of the longest holds of a picture.
 */
const HOLDS_A_BREATH = 4;
/** The breath's share of the squash limit: half, up and down (the regular's and the giants' share). */
const BREATH_SHARE = 1 / 2;
const TURN = 2 * Math.PI;
/** The golden section: two bodies of neighbouring ids stand apart by it in a loop. The code's own, no number of the game. */
const APART_SHARE = (Math.sqrt(5) - 1) / 2;

/**
 * A lord of the data as his painter needs him: his cards and their base tells from the rules' own readers of
 * his section of the plan (src/sim/boss/lords/numbers.ts, cards.ts), the times of his keys from the plan's lines.
 * PICK (game-plan/ENEMIES-lords.md names no time of a lord's flinch; l.40 "A small flinch inside a hold"): the
 * boss's `boss_flinch_s`. To undo: another setting's name here.
 */
export function lordBody(id: string, part: string, land: number): LordBody {
  const data = buildData(), section = lordSection(data, land), kit = lordKit(data, land), motion = codeMotionOfRegular();
  const cards = Object.entries(section.cardHeading).map(([code, heading]): LordCardTimes => ({ names: [code, nameOf(heading)], set: code.toLowerCase(), tell: ticksOf(timesOf(heading).tellS) }));
  return {
    id, part, phases: kit.phases, cards, motion,
    times: {
      tellLastKeyShare: motion.tellLastKeyShare,
      recKey2: lineNumber('lord_recovery_key_2_pct') / PER_CENT,
      recKey3: lineNumber('lord_recovery_key_3_pct') / PER_CENT,
      openKey2: lineNumber('lord_open_key_2_pct') / PER_CENT,
      openGuard: lineNumber('lord_open_guard_pct') / PER_CENT,
      gateKey: ticksOf(lineNumber('lord_gate_key_every_s')),
      deathKey: ticksOf(lineNumber('lord_death_key_every_s')),
      // PICK (the lead's YES of Dec 5, 2026, 2:26 PM MT: "an item with deadAt shows the last death key faded over
      // the fall"; game-plan/ENEMIES-lords.md l.43 names the death's keys and "cleanup" at its end, and no time
      // of a fade): the fall of every boss, `boss_death_fall_s` (game-plan/ENEMIES-bosses.md l.231, "fall and
      // fade"; the giants' painter fades a boss's last death key through it, big/big.ts). To undo: another
      // setting's name here.
      deadFade: ticksOf(settingNumber('boss_death_fall_s')),
      marchStep: ticksOf(kit.marchStepL / kit.walkLs),
      flinch: ticksOf(settingNumber('boss_flinch_s')),
      breath: HOLDS_A_BREATH * motion.holdTicks,
    },
    // PICK (game-plan/BALANCE-feel.md l.222 gives the one shadow of every enemy): as wide as the body is drawn,
    // as the giants' painter lays a boss's (src/world/bodies/big/plan.ts, bossShadowShare); never smaller than the frame.
    shadowShare: Math.max(1, drawnLengthL('Lord') / edgeAndShadow().shadowWL),
  };
}

/** What the scene's item says of a lord's moment. Ticks are ticks of the rules. */
export interface LordMoment {
  readonly id: number;
  /** The fight's pose (src/sim/boss/lords/seam.ts, POSE): entry, approach, tell, strike, recovery, rest, break, dying. */
  readonly state?: string | undefined;
  /** His phase, from 1 (the item's `picture`: absent = the first). */
  readonly phase: number;
  /** The first and the last tick of the step, and the card under way (the rules' body.act); absent: HELD_WITHOUT_ACT. */
  readonly stateSince?: number | undefined;
  readonly until?: number | undefined;
  readonly card?: string | undefined;
  readonly hitAt?: number | undefined;
  /**
   * The tick of the hit that began the flinch in course (the lead's ruling of Dec 9, 2026, 12:24 PM MT, his order
   * sc42: "a hit inside a flinch in course does not begin it anew"; the scene's `flinchAt`, src/scenes/level/kinds.ts
   * at the scene builder's 467fea40): a hit inside the flinch from it moves `hitAt` and not this. Absent: an item
   * that does not say it. Read from the item by lordMomentOf (the contract's word: src/contracts/world.ts at the
   * contract builder's 074740b1).
   */
  readonly flinchAt?: number | undefined;
  readonly speed?: number | undefined;
  /** The tick the rules ended him (the scene's item of a dead body); absent while he lives, his death's six keys included. */
  readonly deadAt?: number | undefined;
  /** He is open (the scene's flag `open`). */
  readonly open: boolean;
}

export function lordMomentOf(item: WorldItem): LordMoment {
  const picture = item.picture;
  return {
    id: item.id, state: item.state, phase: typeof picture === 'number' && picture >= 1 ? Math.floor(picture) : 1,
    stateSince: item.stateSince, until: item.until, card: item.card !== undefined && item.card !== '' ? item.card : undefined,
    hitAt: item.hitAt, flinchAt: (item as FlinchSaid).flinchAt, speed: item.speed, deadAt: item.deadAt, open: (item.flags & FLAG.open) !== 0,
  };
}

/**
 * The item's own word of the flinch in course (src/contracts/world.ts, `flinchAt`: `readonly flinchAt?: number |
 * undefined;`, the contract builder's 074740b1, Dec 9, 2026, 2:16 PM MT). PICK (the contract builder's word of
 * 1:19 PM MT: "a reader written against that today will stand"): read by this type of the same line, so this file
 * builds on a tree whose contract does not yet hold the word and on one that does. To undo, once main's contract
 * holds it: `item.flinchAt` in lordMomentOf and this type gone.
 */
type FlinchSaid = WorldItem & { readonly flinchAt?: number | undefined };

/** A pose: the frame's name within the part, and what the code adds. */
export interface LordPose {
  /** `<set>-<key from 1>`. */
  readonly frame: string;
  /** The height's change as a share of the height: the breath of a held key. Within the plan's limit. */
  readonly squash: number;
  /** How much of him shows, 0 to 1; absent: all of him. Less than all only once he is dead. */
  readonly alpha?: number;
}

/** How many keys a set holds, as the pack says it. */
export type KeysOf = (set: string) => number;

/** The key of a list of starts (ticks from the step's first) that stands at `t`: the last begun. */
function begun(starts: readonly number[], t: number): number {
  let k = 0;
  for (let i = 1; i < starts.length; i++) if (t >= starts[i]!) k = i;
  return k;
}

/**
 * The pose of a lord at the moment `now` (ticks of the rules, with the share between two ticks).
 * A key the pack does not hold is never named: the phase's guard key stands in its place.
 */
export function lordPoseAt(body: LordBody, keys: KeysOf, at: LordMoment, now: number): LordPose {
  const T = body.times, phase = Math.min(Math.max(at.phase, 1), body.phases), P = `p${phase}`;
  const breath = body.motion.squashShare * BREATH_SHARE * Math.sin((TURN * (now + ((at.id * APART_SHARE) % 1) * T.breath)) / T.breath);
  const guard: LordPose = { frame: `${P}-guard-1`, squash: breath };
  const held = (set: string, key = 0): LordPose => (keys(set) > key ? { frame: `${set}-${key + 1}`, squash: breath } : guard);
  // HE IS DEAD (the item's `deadAt`). The rules end him at the END of his death (src/sim/boss/lords/frame.ts,
  // finish): the six keys have played while he was `dying`, and from that tick the scene lists his dead body
  // with `deadAt` and no step (src/scenes/level/model.ts, layDead) for as long as it lists a dead body. Before
  // this line that item fell through to the guard below, and he STOOD UP AGAIN in his guard, whole, for that
  // time (MEASURED Dec 5, 2026, on a made item that says his third phase: `p3-guard-1` at alpha 1 on every tick
  // of the listing; the scene's dead item says no phase, so in the game the first phase's guard, STATED by
  // reading layDead). Now the last death key lies, without breath, and fades to nothing over `times.deadFade`;
  // after it nothing of him is laid. A part without a death set lays nothing.
  if (at.deadAt !== undefined) {
    const n = keys('death'), u = Math.max(now - at.deadAt, 0);
    const alpha = n <= 0 || T.deadFade <= 0 || u >= T.deadFade ? 0 : u <= 0 ? 1 : 1 - easeInOut(u / T.deadFade);
    return { frame: `death-${Math.max(n, 1)}`, squash: 0, alpha };
  }
  // the step's ticks, where the item says them
  const timed = at.stateSince !== undefined && at.until !== undefined && at.until > at.stateSince;
  const t = timed ? Math.min(Math.max(now - at.stateSince, 0), at.until - at.stateSince) : 0;
  const whole = timed ? at.until - at.stateSince : 0;
  const card = at.card !== undefined ? body.cards.find((c) => c.names.includes(at.card!)) : undefined;
  // a hit's two flinch keys where he stands. PICK (l.40 "A small flinch inside a hold does not restart
  // the schedule"; the giants' painter's of a boss, big.ts): in a tell, a strike, a recovery, a break and the
  // death the key stays the step's own, and the hit shows as the flash.
  // THE FLINCH RUNS FROM THE HIT THAT BEGAN IT (`flinchAt`), not from the last hit: under a weapon that hits
  // often his rest was the flinch's first key again and again (the mapper's row O1604). PICK (the ruling names
  // the item that says the tick; an item of a scene that says none is not named): where `flinchAt` is absent,
  // from his last hit, as before. To undo: `at.flinchAt` alone, and such an item shows no flinch.
  const from = at.flinchAt ?? at.hitAt;
  const since = from !== undefined ? now - from : -1;
  const flinched = (): LordPose | null => {
    const n = keys(`${P}-flinch`);
    return n > 0 && since >= 0 && since < T.flinch ? { frame: `${P}-flinch-${Math.min(Math.floor((since * n) / T.flinch), n - 1) + 1}`, squash: 0 } : null;
  };
  // a step that plays one set from a tick: each key stands `every` ticks, the last to the step's end. Where the
  // item does not say the step's first tick, from the hit that began it: he is no target from that tick on
  // (src/sim/boss/lords/frame.ts, gate, lock), so the last hit his item knows is that hit. PICK, to undo: the
  // first key alone where `stateSince` is absent.
  const fromHit = (set: string, every: number, squash: number): LordPose => {
    const n = keys(set), since = at.stateSince ?? at.hitAt;
    if (n <= 0) return set === 'death' ? { frame: 'death-1', squash: 0, alpha: 0 } : guard;
    const k = since === undefined || every <= 0 ? 0 : Math.min(Math.max(Math.floor((now - since) / every), 0), n - 1);
    return { frame: `${set}-${k + 1}`, squash };
  };
  switch (at.state) {
    case 'entry': return held('entry');
    case 'rest': return flinched() ?? held(`${P}-rest`);
    case 'approach': {
      const n = keys(`${P}-move`);
      // he stands in his guard where he does not move (K3, the ready pose); K1 and K2 a weight transfer each
      if (n <= 0 || (at.speed !== undefined && at.speed <= 0)) return flinched() ?? guard;
      const loop = n * T.marchStep, own = ((at.id * APART_SHARE) % 1) * loop;
      const k = Math.min(Math.floor((((now + own) % loop) + loop) % loop / T.marchStep), n - 1);
      // A continuous volley must not replace both steps with planted feet.
      // Recoil around the foot pivot on the original hit's clock.
      const squash = since >= 0 && since < T.flinch
        ? -body.motion.squashShare * (1 - easeInOut(since / T.flinch)) : 0;
      return { frame: `${P}-move-${k + 1}`, squash };
    }
    case 'tell': {
      const set = card ? `${P}-${card.set}-tell` : '', n = card ? keys(set) : 0;
      if (!timed || !card || n <= 0) return guard;
      // the keys run on the card's base tell; what the step is longer by (the first pass) is held in the last (LR79)
      const base = Math.min(card.tell, whole);
      const starts = Array.from({ length: n }, (_, k) => (n > 1 ? (T.tellLastKeyShare * base * k) / (n - 1) : 0));
      return { frame: `${set}-${begun(starts, t) + 1}`, squash: breath };
    }
    case 'strike': {
      const set = card ? `${P}-${card.set}-strike` : '', n = card ? keys(set) : 0;
      if (!timed || !card || n <= 0) return guard;
      // PICK (l.45 "Each damaging beat has an impact key at its exact onset"; a card's own sub-beats are not in
      // the data by name): the first key on the strike's first tick, the keys an even share of the strike each.
      return { frame: `${set}-${Math.min(Math.floor((t * n) / whole), n - 1) + 1}`, squash: 0 };
    }
    case 'recovery': {
      // the opening: the card's own open set where his part holds one, else the phase's open key
      const open = at.open && card !== undefined && keys(`${P}-${card.set}-recopen`) > 0;
      if (at.open && !open) return held(`${P}-open`);
      if (!timed || !card) return guard;
      const set = `${P}-${card.set}-${open ? 'recopen' : 'rec'}`, n = keys(set);
      if (n <= 0) return guard;
      // the plan's three places of a recovery (l.45): its onset, its second key, its last. PICK (the part holds
      // fewer than three keys a set: the in-betweens are not made, RECIPE.md of the part): the painted keys take
      // the first places, and at the last place he picks up the phase's guard, the pose he returns to.
      const places = open ? [0, T.openKey2, T.openGuard] : [0, T.recKey2, T.recKey3];
      const last = places.length - 1, share = t / whole;
      if (n < places.length && share >= places[last]!) return guard;
      const k = begun(places.slice(0, Math.min(n, places.length)), share);
      return { frame: `${set}-${k + 1}`, squash: breath };
    }
    // the item's phase is the new one from the break's first tick (frame.ts, gate): the gate just reached is the one before it
    case 'break': return fromHit(`gate${Math.max(phase - 1, 1)}`, T.gateKey, breath);
    case 'dying': return fromHit('death', T.deathKey, 0);
    default: return guard;
  }
}

const WHITE = 0xffffff;
const HALF = 1 / 2;

/**
 * The painter of a lord: his contact shadow, the key of his moment, its outline frame over it, the flash of a
 * hit, as the painter of a regular lays them (regular.ts). It reads the item and the moment (`sink.now`) and
 * changes nothing. The number of visible keys can change while the same painter is in use.
 * He is drawn at his part's own size (the Lord's drawn length), whatever the item's radius.
 */
export function lordPainter(body: LordBody, frames: FrameBook): WorldPainter {
  const look = edgeAndShadow(), tint = reducedHitTint(), pulse = hitPulseRgb();
  // The last two V5 wind-ups live on a separate sheet. Count only this
  // pose's resident run so it can shrink on loss and grow again on retry.
  const keys: KeysOf = (set) => {
    let n = 0;
    while (frames(`${body.part}/${set}-${n + 1}`)) n++;
    return n;
  };
  return (item: WorldItem, sink: WorldSink): void => {
    const at = lordMomentOf(item), now = sink.now ?? 0;
    const pose = lordPoseAt(body, keys, at, now);
    // a dead lord whose last key has faded out: nothing of him, no shadow, no box told
    if (pose.alpha !== undefined && pose.alpha <= 0) return;
    const key = body.part === VANE_PART && pose.frame.endsWith('-guard-1') ? vaneGuard(frames, at.phase) : pose.frame;
    if (!key) return;
    const name = `${body.part}/${key}`, f = frames(name);
    if (!f) return;
    // PICK (game-plan/ENEMIES-lords.md l.38 "the visible safe break", l.42 "A shield hatch and text cue signal
    // invulnerability in breaks"): a lord who is no target (his entrance, a break, his death) is drawn whole:
    // the keys of his gates and of his death are read there, and the HUD says the shield. A regular that is no
    // target is drawn at the contour's alpha (regular.ts); to undo, that line here.
    // Once he is dead his last key fades (lordPoseAt), and his shadow and his outline with it.
    const alpha = pose.alpha ?? 1;
    const shadow = frames(SHADOW_FRAME);
    if (shadow) sink.picture(SHADOW_FRAME, item.x, item.y, shadow.wL * body.shadowShare, shadow.hL * body.shadowShare, 0, look.shadowRgb, look.shadowAlpha * alpha, shadow.ax, shadow.ay);
    // the height alone takes the breath, about the feet
    const w = f.wL * item.facing, h = f.hL * (1 + pose.squash);
    sink.picture(name, item.x, item.y, w, h, 0, WHITE, alpha, f.ax, f.ay);
    const edgeName = `${body.part}/edge-${key}`, edge = frames(edgeName);
    if (edge) sink.picture(edgeName, item.x, item.y, edge.wL * item.facing, edge.hL * (1 + pose.squash), 0, WHITE, alpha, edge.ax, edge.ay);
    const hook = at.card === 'V5' && reversalEdge[key];
    if (hook) {
      const [u, v, midU, midV, endU, endV] = hook;
      const x = item.x + (midU - f.ax) * w, y = item.y + (midV - f.ay) * h;
      const bevel = (dx: number, dy: number) =>
        sink.add('box', x + dx/2, y + dy/2, Math.hypot(dx, dy), .034, Math.atan2(dy, dx), 0xffedbf, alpha);
      bevel((u - midU) * w, (v - midV) * h);
      bevel((endU - midU) * w, (endV - midV) * h);
    }
    // The hit (plan.ts, hitLookOf, hitPulseRgb, reducedHitTint): the key's own shape in the pulse's colour (the
    // setting HitFlash_rgb, kit/addenda/047-a-hits-pulse-is-warm-white.md, typed nowhere), made at the draw where
    // the sink has the word (the contract's WorldSink.shapeOf): his part holds no flash frame. Under `reduced`,
    // and as a line of a capped form of the register, the bodies' tint for its own time; under `off` nothing.
    if ((item.flags & FLAG.flash) !== 0 && sink.shapeOf !== undefined) {
      const hit = hitLookOf(sink.flashing);
      if (hit === 'white') sink.shapeOf(name, item.x, item.y, w, h, 0, pulse, alpha, f.ax, f.ay);
      else if (hit === 'tint' && (at.hitAt === undefined || now - at.hitAt < tint.ticks)) sink.shapeOf(name, item.x, item.y, w, h, 0, tint.rgb, tint.alpha * alpha, f.ax, f.ay);
    }
    // He tells the box of the key he stands in (ice.ts, noteBody), so that a status mark of the scene's laid
    // right after him finds the body it is of.
    noteBody(sink, item.id, item.x + (HALF - f.ax) * f.wL * item.facing, item.y + (HALF - f.ay) * h, f.wL, h, alpha, (item.flags & FLAG.stunned) !== 0, false, (item.flags & FLAG.reduceMotion) === 0);
  };
}
