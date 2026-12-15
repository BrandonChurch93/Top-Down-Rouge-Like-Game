// What a land's signature may put into a role's loop, the same in every role: a BEAT (a tell, its marks, a
// strike, a recovery, played at a joint of the loop), a STAND (the body stops, open, and the loop is taken up
// after it), and GROUND (marks that lie on their own clock beside the loop). The role keeps the clock, the
// hazards, the opening and the gold; the signature answers in plain data (role.ts, Signature).
//
// The shapes of Beat, Joint, BeatNow, BeatEnd and the four seams are the ask of the signatures of lands 2 to
// 5 (SIGNS A, mail of Dec 3, 2026, 1:56 AM MT); tick, the stand with a place and Ground are the ask of the
// signatures of lands 6 to 8 (SIGNS B, mail of 2:12 AM MT).
//
// THE JOINTS. A role asks `beat` where something of its loop is about to begin, by the role's own word of it
// (each role file lists its words): an attack by its name, the rest, the opening, the Skylord's perch. A beat
// whose way-out check fails is not played and the loop goes on plain (ENEMIES-bosses.md l.144, l.145).
// While a beat or a stand is under way the role's phase is 'beat' and its attack is the beat's name ('' in a
// stand); the body stands where it is.
//
// No number of the game is typed here.
import { addHazard, enemyById } from '../contract/index';
import type { AnyShape, BossFight, Ctx, DamageClass, DangerMarkKind, Enemy, EnemyHit, Hazard, State, Tick, Vec } from '../contract/index';
import { dist, flownPart, footingOf, freeSpot, holdInRing, isTick, leadingBand, lingering, lyingOf, rideToward, setOpen, stepToward, tellEntryMarks, tellSeconds } from './role';
import type { Frame, LoopOwn, Round } from './role';

/** One mark of a beat. A mark of no class is neutral: no hazard, it never hurts; it is kept for the picture. */
export interface BeatMark {
  shape: AnyShape;
  class: DamageClass | null;
  /** True when the mark is spent by its first landed hit (a bolt); left out, it stays for the strike. */
  once?: boolean;
  /**
   * The mark locks this long after the beat's first tick, and fills for the rest of the tell
   * (LA4-scorched-wastes.md l.187 "erupts inside a locked 1.4 L Landing ring (1.0 s fill before breach":
   * the fill is the last part of the time under the ground). Its shape is the one given at the beat's first
   * tick. It locks no later than the tick before the tell's end. Left out: it locks on the first tick.
   */
  afterS?: number;
  /**
   * True on a neutral mark answered as `also` at the lock of `lines` or `rings` that tells ground to come
   * there (Ground.told): the lock counts it in its one way-out check as what will hurt (LR29, all that
   * locks together), though it hurts nothing while it is a mark. Read at those two locks only.
   */
  lands?: boolean;
}

export interface Beat {
  /** The hazards' `attack`. */
  name: string;
  /**
   * All lock on the beat's first tick but those with a time of their own (BeatMark.afterS); the danger marks
   * are one way-out check (LR29) on that first tick, with the time of the shortest fill among them.
   */
  marks: BeatMark[];
  /** The way-out check runs on these instead (a rim he must be able to leave); null: on the danger marks. */
  clearOf: AnyShape[] | null;
  /** The role adds boss_first_loop_extra_tell_s in a first loop (tellSeconds). */
  tellS: number;
  /** The danger marks are live this long; nothing with no danger mark. */
  strikeS: number;
  recoveryS: number;
  /** Open from the beat's first tick for this long, no longer than the beat; nothing: not open. */
  openS: number;
  /** True: played in place of what was about to begin; false: before it (the joint is asked again after). */
  instead: boolean;
  /** The id of the body the marks belong to (Hazard.ownerId): the boss's own, or a guard's. */
  by: number;
  /** Where the body faces through the beat, in radians (LoopOwn.aim); null: as it stands. */
  face: number | null;
  /**
   * Helpers called at the end of the strike, under the role's cap: at the role's own marks, or, with `at`,
   * at these places in turn (LA5-frostpeak-pass.md l.160 "burst free" beside the sled). `graceS`: the card's
   * own arrival grace of those that came (l.160 "with 0.60 s arrival grace"); it stands in the bag (`graced`).
   * The Runner's kit has one helper call (ENEMIES-bosses.md l.546): a beat's call is that call (the bag's
   * `helped`), and its own at `runner.helpers_at_s` comes no more.
   * `marks` (the lead's ruling of Dec 6, 2026, 2:19 AM MT: "a helper that enters during a fight enters on a
   * mark that was told through the beat's tell, unless the land's card says by name that it does not"; card
   * S3, ENEMIES-bosses.md l.453 "Edge markers show where the helpers will enter"): true, and the beat tells
   * its helpers' entry points. They are fixed on the beat's first tick: `at`, or the role's own for so many
   * helpers (BeatHost.entryPoints); they stand as the contract's BossFight.entryMarks from that tick, through
   * the tell and the strike, to the tick the helpers step in, each at a point told, in the points' order,
   * as many as the cap leaves room for; a beat that ends early (a BeatEnd, a hit, a Rise again) takes them
   * off on that tick and no helper comes. Left out: no mark is told, as before the ruling; the land's card
   * must say so by name.
   */
  helpers: { behaviour: string; count: number; at?: Vec[]; graceS?: number; marks?: true } | null;
  /**
   * True: the body stands on the ground through the beat (the Skylord lands: LA5-frostpeak-pass.md l.106
   * "When she lands for Glacial Breath and Call", l.107 "grounded"), and through a stand the beat ends in;
   * it takes off when the loop is taken up. Another role is on the ground as it is.
   */
  ground?: boolean;
  /**
   * True, on a beat played `instead` of an attack: where the beat has no way out (LR29), the role's plain
   * attack is played in the attack's place (ENEMIES-bosses.md l.144), or its rest where that has none either
   * (l.145). Left out: the kit's attack the beat stood for is played, under its own check.
   */
  elsePlain?: boolean;
  /**
   * The Warlord's alone (LA3-blighted-mire.md l.141, l.145): from the beat's first tick its living guards
   * walk to this place, deal nothing and begin no attack, until the beat ends, and a beat that follows it at
   * the same joint. Null, or left out: the guards go on as they are. Another role does nothing with it.
   */
  guardsTo?: Vec | null;
  /**
   * The Warlord's alone (LA2-blackwood-weald.md l.141 "Other guards hold off"): true, and from the beat's
   * first tick its living guards begin no attack until the beat ends; a beat that follows it holds them
   * on only where it says the word itself. They are sent nowhere and stand or walk as they do; a card a
   * guard had under way runs out (the hold refuses the BEGINNING of a card only, as the hold of the
   * Warlord's own tells does, ENEMIES-bosses.md l.485). Left out: the guards go on as they are. Another
   * role does nothing with it.
   * PICK (LA2-blackwood-weald.md l.141 says "Other guards hold off" and is silent on a card of the guard
   * the beat is by): every guard is held, the one the marks belong to (`by`) among them. Its lunge is the
   * beat's own mark ("no additive body hit", l.141), so its body begins no card of its own beside it.
   */
  guardsHold?: true;
  /**
   * True: nothing of this beat is laid or played, and what the joint was about to begin is left out: the loop
   * goes on with what follows it on this very tick, with no tick of a beat between (a beat of no seconds is
   * laid on one tick and first stepped on the next). Read at a joint's own asking only, and only of a beat
   * that stands in the place of what was about to begin (`instead`, or a joint asked again); of a beat played
   * before an attack it says nothing and no beat is played. Its name is not counted among the played, no
   * way-out check is run, and every other word of the beat is unread.
   * A signature that says it at every joint of a loop leaves the whole loop out and is asked without end.
   */
  skip?: boolean;
  /**
   * The beat takes the body under (LA4-scorched-wastes.md l.187 "plunges underground ... invulnerable while
   * submerged, escape clock paused per LR63"): through the beat's tell the body is no target of the rider's
   * weapons and its touch deals nothing (the Runner's escape clock counts the ticks it can be hit, so it
   * stands); at the tell's end it comes up at `toward`, inside the ring wall, a target again, for the strike.
   * A beat that ends in its tell (a BeatEnd, a Rise again) brings it up where it went under. Null, or left
   * out: the body stays above.
   */
  under?: { toward: Vec } | null;
  /**
   * True, on a beat played `instead`: at its own end (its recovery's last tick; not where a BeatEnd or a hit
   * ended it) the same joint is asked once more, and a beat laid there is laid `instead` too: two beats in
   * the place of one rest (LA4-scorched-wastes.md l.186 "in place of the rest between R2 and R3", l.192
   * "replaces rest; if collapsed, goes to opening and restarts loop; if it ... breaches, proceeds to" R3).
   * With no beat there the loop is taken up as after any beat played `instead`.
   */
  again?: boolean;
}

export interface Joint {
  /** What is about to begin, in the role's own word. */
  next: string;
  /** The attack or the beat that began last in this loop; '' at a loop's start. */
  last: string;
  /** How many times `last` was played in this loop, from 1; nothing at a loop's start. */
  nth: number;
  step: number;
  loop: number;
}

export interface BeatNow {
  name: string;
  phase: 'tell' | 'strike' | 'recovery';
  /** The part's first tick and the tick it ends; the beat's first tick. */
  from: Tick;
  until: Tick;
  began: Tick;
}

/**
 * A beat ends early, or a hit makes the role stand: the beat's marks are spent, the role stands open for
 * `openS` from this tick, spills `coins` (the Runner, in its cap), skips `skip` places of the loop and goes
 * on. `slowTo` is its pace from now to the fight's end, in L a second; null leaves it.
 */
export interface BeatEnd {
  openS: number;
  coins: number;
  skip: number;
  slowTo: number | null;
}

/** Marks a signature has the role lay beside its loop: a tell, then live for `lifeS`, on their own clock. */
export interface Ground {
  name: string;
  class: DamageClass;
  /** The role adds boss_first_loop_extra_tell_s in a first loop. */
  tellS: number;
  lifeS: number;
  /**
   * True when a mark is spent by its first landed hit (a bolt); false when it stays (a pool): lingering
   * ground, whose patches of one laying share one clock, a hit at most once in lingering_ground_every_s
   * (ENEMIES-bosses.md l.158; role.ts, lingering).
   */
  once: boolean;
  /** Checked as one mark; with no way out none is laid. */
  marks: AnyShape[];
  /**
   * True when its place was told with the attack: each of its marks is, shape for shape and place for
   * place, a mark the signature answered as `also` at the lock of `lines` or `rings`, which locked with
   * the attack, was counted in that lock's way-out check (it hurts, it says `lands`, or it is one of the
   * attack's own marks), stands yet, and has stood for the whole tell the card gives that piece (ToldMark). Then
   * it is laid live on the tick it is answered, with no tell of its own (`tellS` is not read, no extra of
   * a first loop) and no second check (LA2-blackwood-weald.md l.87, the cloud "from impact";
   * LA3-blighted-mire.md l.59, the disk that "goes live there on arrival"). Where a mark of it was not so
   * told, none is laid: no strike with nothing drawn before it.
   */
  told?: boolean;
  /**
   * The family its footprint is printed in (the contract's H7, HazardMark.kind), one word for all of its
   * marks: each mark is printed as its own shape from the tick it is laid. Left out: as before, no print
   * of its own.
   */
  mark?: DangerMarkKind;
  /**
   * True when its marks share one hit (the contract's H2): they are one group, the first mark's, so a hit
   * that lands spends every live mark of it. Ground that stays (`once` false) is one group already, on
   * the lingering clock.
   */
  shared?: boolean;
  /**
   * The last of `marks` goes along a lane in the ground's life: that mark is the lane as it is told (role.ts,
   * laneTold), the signature's to give as every mark is; it is told and checked so, and in its life it hurts
   * only where it is on the tick (ENEMIES-bosses.md l.155, l.156). `lifeS` is the time it takes the lane.
   * It is no ground that stays: no lingering clock is laid on it.
   * A list (SIGNS A, the Ricochet's two shards, LA5-frostpeak-pass.md l.55): one Travel for each of the
   * LAST marks, in their order; a Travel more than there are marks is none.
   */
  travels?: Travel | readonly Travel[];
}

/**
 * The lane of a ground's travelling mark, from its start to its end, as wide as `wideL`, and how the thing
 * goes it:
 *  - 'roll' (and where `as` is left out): a thing that rolls or is hauled: its leading band hurts, as deep
 *    as boss_leading_edge_L, cut at the lane's start (l.155).
 *  - 'shot': a shot: the part of its line it flew through since the last tick hurts, half its width before
 *    and behind it (l.156).
 * What hurts reaches past neither end of the lane. A thing that rolls hurts a part of its lane's rectangle,
 * the contract's box (role.ts, leadingBand; the keeper's row O783); a shot hurts the path its disc sweeps,
 * round at its ends (role.ts, flownPart). No second shape is laid as a print: the rider and the picture
 * read the one shape (the lead's rule of Dec 3, 2026, 9:02 PM MT).
 */
export interface Travel {
  from: Vec;
  to: Vec;
  wideL: number;
  as?: 'roll' | 'shot';
}

/**
 * A mark a signature answered as `also` at a lock, while it stands: its shape, the tick it locked and the
 * tick the tell the card gives that piece is over. The role keeps these in its bag beside what it draws
 * and takes them away with it.
 */
export interface ToldMark {
  shape: AnyShape;
  from: Tick;
  liveAt: Tick;
  /** True when the lock's way-out check counted this shape at this place. */
  counted: boolean;
}

/** True where two shapes are the same shape at the same place: the same words, each with the same value. */
export function sameShape(a: AnyShape, b: AnyShape): boolean {
  const one = a as unknown as Record<string, unknown>;
  const other = b as unknown as Record<string, unknown>;
  const words = Object.keys(one);
  return words.length === Object.keys(other).length && words.every((w) => one[w] === other[w]);
}

/** The seams every role asks at. Each role's own seams extend these. */
export interface BeatSeams {
  /** The fight begins: the role has laid its own bag. A signature that keeps state lays it here. */
  begin?(state: State, ctx: Ctx, fight: BossFight, body: Enemy): void;
  /**
   * A tick of the entry, before the role's loop is played (role.ts, Role.entry; ENEMIES-bosses.md l.227,
   * "each entry key is held `boss_entry_key_s`"): asked on every tick from the one `begin` was asked on until
   * the entry ends. A signature says here a moment its card's sounds name by an entry key (role.ts,
   * entryKeyBegins; game-plan/SOUND.md l.150, "A prop that a card's Entry line draws sounds at entry, with
   * its key pose, whether or not the same sound is a tell later"). It lays nothing and writes its own key only.
   */
  entry?(state: State, ctx: Ctx, fight: BossFight, body: Enemy): void;
  /**
   * First thing on every tick the role is moved, a held tick too. The signature writes its own key only;
   * a key of its role's bag only where the role's file gives it leave by name (one such stands: warlord.ts,
   * `paused`, to warlord-la2.ts; the keeper's row O3479).
   */
  tick?(state: State, ctx: Ctx, fight: BossFight, body: Enemy): void;
  /** Asked at every joint of the loop. */
  beat?(state: State, ctx: Ctx, fight: BossFight, body: Enemy, joint: Joint): Beat | null;
  /** Every tick of a beat under way, after its clock moved. */
  beatTick?(state: State, ctx: Ctx, fight: BossFight, body: Enemy, now: BeatNow): BeatEnd | null;
  /**
   * The role's word on the tick a beat is laid, once a beat: its marks lie, the bag holds it, and no tick of
   * it has been stepped (`beatTick` is first called on the tick after). An answer of `beat` or of `hit` is
   * no beat yet: the role may refuse it (no way out, LR29), or keep it waiting to the next joint; this word
   * is said of the beat that is laid, on the tick it is, wherever it came from (a joint, a waiting answer, a
   * hit). `now` is the beat's tell, from this tick to the tick its strike begins. A stand is no beat; a beat
   * that skips (Beat.skip) is not laid. The signature writes its own key only.
   */
  beatLaid?(state: State, ctx: Ctx, fight: BossFight, body: Enemy, now: BeatNow): void;
  /**
   * The role's word on ground a signature asked for (a Ground it answered at a seam of its role), on the
   * tick the role answers it. Laid: the ids of its hazards in the order of its marks, the tick they go
   * live and the tick they end. Not laid (no way out of it, LR29; told ground on a place not told): null.
   * The signature may spend a hazard of it by its id (role.ts, `spend`): one spent before it is live never
   * goes live. The signature writes its own key only.
   */
  groundLaid?(state: State, ctx: Ctx, fight: BossFight, body: Enemy, ground: Ground, laid: { ids: number[]; liveAt: Tick; endAt: Tick } | null): void;
  /**
   * Every hit on the role's own body that leaves it alive; `now` is the beat under way, or null. A BeatEnd
   * ends the beat under way; with none under way the role stands open as it says. A Beat is played at once.
   * Either waits for the end of an attack of the kit that is under way (its tell and its strike).
   * `hit` is the hit itself, the very words the frame handed the role (role.ts, Role.hit): where it comes
   * from (`from`, the contract's word), its weapon, its kind. Absent where the frame hands none. A
   * signature whose card asks where the BLOW fell reads it there (LA5-frostpeak-pass.md l.107, l.133; the
   * keeper's row O2432); one that reads none of it rides as before. Read only: the signature writes no
   * word of it.
   */
  hit?(state: State, ctx: Ctx, fight: BossFight, body: Enemy, dealt: number, now: BeatNow | null, hit?: EnemyHit): BeatEnd | Beat | null;
}

/** A beat or a stand under way. */
export type Interlude = {
  /** `come`: on its way to a stand's place; `stand`: it stands, open; the others are a beat's parts. */
  part: 'come' | 'tell' | 'strike' | 'recovery' | 'stand';
  name: string;
  began: Tick;
  /** The ids of the beat's hazards, and its neutral marks. */
  hazards: number[];
  neutral: AnyShape[];
  /** The danger marks that lock later in the tell (BeatMark.afterS), each with the tick it locks. */
  later: { shape: AnyShape; class: DamageClass; once: boolean; by: number; raw: number; at: Tick }[];
  /** True while the beat's own end asks its joint once more (Beat.again). */
  again: boolean;
  strikeS: number;
  recoveryS: number;
  /** A stand's opening, in seconds. */
  openS: number;
  /**
   * A stand's wait, in seconds: it stands that long where it has come, shut, before its opening (the stand of
   * a role's `before` with `waitS`). `shut` is true while that wait runs. Left out of a bag laid before these
   * words: no wait.
   */
  waitS?: number;
  shut?: boolean;
  /** The place of a stand, while the body is on its way there. */
  to: { x: number; y: number } | null;
  /**
   * The helpers still to come. `told`: the places of `at` are told as the fight's entry marks until they
   * come (Beat.helpers.marks).
   */
  helpers: { behaviour: string; count: number; at: { x: number; y: number }[] | null; graceS: number | null; told?: true } | null;
  /** How the loop is taken up: what `next` names begins, or, with `instead`, what follows it. */
  next: string;
  instead: boolean;
  /** Where a beat sends the Warlord's guards (Beat.guardsTo); null: nowhere. */
  guardsTo: { x: number; y: number } | null;
  /** True while a beat holds the Warlord's guards off (Beat.guardsHold). Left out of every other beat's bag. */
  guardsHold?: true;
  /** True while a beat holds the body on the ground (Beat.ground), and through the stand it ends in. */
  ground: boolean;
  /**
   * While the body is under (Beat.under): where it comes up, whether its touch hurt before it went under,
   * and what its body said of where it was (Enemy.pose) where it said a thing. Null: it is above.
   */
  under: { x: number; y: number; contact: boolean; pose?: NonNullable<Enemy['pose']> } | null;
};

/** The part of a role's bag the beats keep. */
export type BeatsOwn = {
  inter: Interlude | null;
  /** The attack or beat that began last in this loop, and how often each was played in it. */
  last: string;
  played: { [name: string]: number };
  /** What a hit asked for while an attack of the kit was under way: played at the next joint. */
  queued: Beat | BeatEnd | null;
  /** A pace a signature set to the fight's end, in L a second (BeatEnd.slowTo); null: the kit's. */
  pace: number | null;
  /** Ground on its own clock. */
  ground: { id: number; liveAt: Tick; endAt: Tick; travel?: { x0: number; y0: number; x1: number; y1: number; length: number; wideL: number; shot: boolean } }[];
  /** The helpers of a beat that came with a grace of the card's own (Beat.helpers.graceS), and its last tick. */
  graced: { id: number; until: Tick }[];
};

export function beatsOwn(): BeatsOwn {
  return { inter: null, last: '', played: {}, queued: null, pace: null, ground: [], graced: [] };
}

/** What a role gives the beats. */
export interface BeatHost {
  frame: Frame;
  bag(fight: BossFight): LoopOwn & BeatsOwn;
  seams(state: State): BeatSeams | null;
  /** The loop is taken up: what `next` names begins, or, with `instead`, what follows it. */
  go(state: State, ctx: Ctx, fight: BossFight, body: Enemy, next: string, instead: boolean): void;
  /**
   * What is under way is broken off: the role clears what is its own (marks not yet live, an opening) and
   * answers the word by which `go(word, true)` takes the loop up after it.
   */
  cut(state: State, ctx: Ctx, fight: BossFight, body: Enemy): string;
  /** True while a hit's answer must wait: an attack of the kit is under way, or the body walks in. */
  busy(state: State, fight: BossFight): boolean;
  /** How far it comes in a tick on its way to a stand's place, in L. */
  stride(state: State, ctx: Ctx, fight: BossFight, body: Enemy): number;
  /**
   * A ground body's turn round a solid prop, of its role's bag (role.ts, roundSolids): with it the body
   * comes to a stand's place round the props and comes up clear of them (GAME-PLAN-systems.md l.449). A
   * flier's role leaves it out: it passes over them.
   */
  round?(fight: BossFight): Round;
  /** The marks a signature told with the attack under way that stand yet (Ground.told); left out: none. */
  told?(fight: BossFight): readonly ToldMark[];
  /** It has come to a stand's place (the Skylord is on the ground). */
  arrived?(state: State, ctx: Ctx, fight: BossFight, body: Enemy): void;
  /** A beat that held it on the ground is over (the Skylord takes off). */
  lifted?(state: State, ctx: Ctx, fight: BossFight, body: Enemy): void;
  /**
   * The role's plain attack in the place of `next` (l.144), or its rest where that has no way out either
   * (l.145). False when `next` is no attack: nothing was begun.
   */
  plain?(state: State, ctx: Ctx, fight: BossFight, body: Enemy, next: string): boolean;
  /** Helpers of a behaviour under the role's cap: at the role's own marks, or at the places given. */
  helpers(state: State, ctx: Ctx, fight: BossFight, body: Enemy, behaviour: string, count: number, at: Vec[] | null): void;
  /**
   * The role's own entry points for so many helpers, laid now as its own call lays them: asked on the first
   * tick of a beat that tells its helpers' marks and names no places of its own (Beat.helpers.marks). A
   * role without it has no points of its own to tell: such a beat names its places (`at`).
   */
  entryPoints?(state: State, ctx: Ctx, fight: BossFight, body: Enemy, count: number): Vec[];
  /** Coins of a beat's end (the Runner's capped spill). */
  spill?(state: State, ctx: Ctx, fight: BossFight, body: Enemy, coins: number): void;
}

function isBeat(x: Beat | BeatEnd): x is Beat {
  return 'marks' in x;
}

/** The beats of a role. */
export function beats(host: BeatHost) {
  function nowOf(own: LoopOwn & BeatsOwn): BeatNow | null {
    const it = own.inter;
    if (!it || it.part === 'come' || it.part === 'stand') return null;
    return { name: it.name, phase: it.part, from: own.from, until: own.until, began: it.began };
  }

  function spendMarks(state: State, it: Interlude): void {
    if (it.hazards.length > 0) for (const h of state.hazards) if (it.hazards.includes(h.id)) h.phase = 'spent';
    it.hazards = [];
    it.neutral = [];
    it.later = [];
  }

  /** The ticks after a beat's first at which a mark locks: none for a mark with no time of its own, and never the tell's last. */
  function lockAfter(ctx: Ctx, mark: BeatMark, tellTicks: number): number {
    if (mark.afterS === undefined) return 0;
    return Math.max(0, Math.min(ctx.ticks(mark.afterS), tellTicks - 1));
  }

  /**
   * The way-out check of a beat (LR29), with the tell it would have now.
   * PICK (LR29 gives the rider the tell to leave a mark; LA4-scorched-wastes.md l.187 shows the ring for its
   * fill only): a danger mark that locks later is seen for its fill alone, so the check's time is the
   * shortest fill among the beat's danger marks, in whole ticks.
   */
  function fits(state: State, ctx: Ctx, fight: BossFight, beat: Beat): boolean {
    const own = host.bag(fight);
    const danger = beat.marks.filter((m) => m.class !== null);
    const checked = beat.clearOf ?? danger.map((m) => m.shape);
    if (checked.length === 0) return true;
    const tellS = tellSeconds(ctx.data, own, beat.tellS);
    const tellTicks = ctx.ticks(tellS);
    const late = danger.reduce((most, m) => Math.max(most, lockAfter(ctx, m, tellTicks)), 0);
    return host.frame.wayOut(state, ctx, fight, state.rider.pos, late > 0 ? (tellTicks - late) / ctx.data.stepHz : tellS, checked);
  }

  type Called = NonNullable<Interlude['helpers']>;

  function helpersOf(h: NonNullable<Beat['helpers']>): Called {
    return {
      behaviour: h.behaviour, count: h.count,
      at: h.at ? h.at.map((p) => ({ x: p.x + 0, y: p.y + 0 })) : null,
      graceS: h.graceS ?? null,
    };
  }

  /**
   * A beat's helpers are called. Those that came with a grace of the card's own stand in the bag with the
   * tick it ends, and begin no attack before it (Enemy.holdAttackUntil, CONTRACT 3 E7 (c)); the frame gives
   * each its own grace besides (`arrival_grace_s`).
   */
  function call(state: State, ctx: Ctx, fight: BossFight, body: Enemy, h: Called): void {
    const before = h.graceS === null ? null : new Set(state.enemies.filter((e) => e.form === 'helper').map((e) => e.id));
    host.helpers(state, ctx, fight, body, h.behaviour, h.count, h.at);
    if (before === null || h.graceS === null) return;
    const own = host.bag(fight);
    const until = state.clock.tick + ctx.ticks(h.graceS);
    for (const e of state.enemies) {
      if (e.form !== 'helper' || e.gone || before.has(e.id)) continue;
      own.graced.push({ id: e.id, until });
      if (until > (e.holdAttackUntil ?? 0)) e.holdAttackUntil = until;
    }
  }

  /** A body a beat took under comes up, where it is: a target again, its touch as it was. */
  function surface(state: State, fight: BossFight, it: Interlude): void {
    const under = it.under;
    if (!under) return;
    it.under = null;
    const body = enemyById(state, fight.enemyId);
    if (!body || body.gone) return;
    body.targetable = true;
    body.contact = under.contact;
    // It says again what it said before it went under (a body that said nothing says nothing).
    if (under.pose === undefined) delete body.pose;
    else body.pose = under.pose;
  }

  /**
   * The fight's entry marks while the role's phase is 'beat' are the beats' own to keep (the role keeps the
   * key of its own call, role.ts, keepEntryMarks): the key is what the bag says. It stands where a beat is
   * in its tell or its strike with told helpers still to come (Beat.helpers.marks), with the beat's first
   * tick, the tick its tell ends and the tick its strike ends, on which the helpers step in; anywhere else
   * it is taken off. Called wherever that changes: a beat or a stand is laid, the tell ends, the helpers
   * come, the beat is ended early or is over.
   * PICK (the lead's ruling of Dec 6, 2026, 2:19 AM MT, "the kit's edge markers STAND through her 1.0 s
   * inhale", names the tell; game-plan/ENEMIES-bosses.md l.453 "Edge markers show where the helpers will
   * enter"; game-plan/boss-cards/LA5-frostpeak-pass.md l.109 "never calls helpers if her breath was
   * interrupted", l.107 the helpers called after the 0.4 s breath; a beat's helpers come at its strike's
   * end, Beat.helpers): the marks stand to the tick the helpers step in, as a giant's call's stand to its
   * strike's end (types.ts, EntryMarks: "`endAt` the tick the marks are over"), so no helper enters where
   * no mark stands. To undo: `endAt` is `liveAt` here and the key is taken off where the tell ends.
   */
  function keepTold(ctx: Ctx, fight: BossFight): void {
    const own = host.bag(fight);
    const it = own.inter;
    const at = it && it.helpers && it.helpers.told === true && (it.part === 'tell' || it.part === 'strike') ? it.helpers.at : null;
    if (!it || !at || at.length === 0) {
      delete fight.entryMarks;
      return;
    }
    if (it.part === 'strike') return tellEntryMarks(fight, at, it.began, own.from, own.until);
    // The strike's ticks as the tell's end reckons them (`step`): a strike with a danger mark has one at the least.
    const strike = it.hazards.length + it.later.length > 0 ? Math.max(1, ctx.ticks(it.strikeS)) : ctx.ticks(it.strikeS);
    tellEntryMarks(fight, at, it.began, own.until, own.until + strike);
  }

  /** A beat begins: its marks lock. */
  function lay(state: State, ctx: Ctx, fight: BossFight, self: Enemy, beat: Beat, next: string, instead: boolean): void {
    const own = host.bag(fight);
    // A beat that takes the place of one under way, in its tell under the ground: the body is up first.
    if (own.inter) surface(state, fight, own.inter);
    const body = beat.under ? enemyById(state, fight.enemyId) : undefined;
    const under: Interlude['under'] = beat.under && body ? { x: beat.under.toward.x + 0, y: beat.under.toward.y + 0, contact: body.contact } : null;
    if (under && body) {
      if (body.pose !== undefined) under.pose = body.pose;
      body.targetable = false;
      body.contact = false;
      // Under the ground its body says so (CONTRACT 3, E3, `Enemy.pose` 'under', written by the body's
      // owner; the lead's order of Dec 4, 2026, 2:01 PM MT), from this tick to the tick it comes up.
      body.pose = 'under';
    }
    // A beat that takes the place of one that held the body on the ground holds it there.
    const ground = beat.ground === true || own.inter?.ground === true;
    if (beat.ground && !under) {
      const landed = enemyById(state, fight.enemyId);
      if (landed) host.arrived?.(state, ctx, fight, landed);
    }
    const tick = state.clock.tick;
    const liveAt = tick + ctx.ticks(tellSeconds(ctx.data, own, beat.tellS));
    const endAt = liveAt + Math.max(1, ctx.ticks(beat.strikeS));
    const hazards: number[] = [];
    const neutral: AnyShape[] = [];
    const later: Interlude['later'] = [];
    for (const m of beat.marks) {
      if (m.class === null) {
        neutral.push(m.shape);
        continue;
      }
      const after = lockAfter(ctx, m, liveAt - tick);
      if (after > 0) {
        later.push({ shape: m.shape, class: m.class, once: m.once === true, by: beat.by, raw: host.frame.raw(state, ctx, m.class), at: tick + after });
        continue;
      }
      hazards.push(addHazard(state, {
        ownerId: beat.by, owner: 'boss', attack: beat.name, class: m.class, phase: 'tell', shape: m.shape,
        liveAt, endAt, once: m.once === true, raw: host.frame.raw(state, ctx, m.class), own: {},
      }).id);
    }
    own.inter = {
      part: 'tell', name: beat.name, began: tick, hazards, neutral, later, again: instead && beat.again === true,
      strikeS: beat.strikeS, recoveryS: beat.recoveryS,
      openS: 0, to: null, helpers: beat.helpers ? helpersOf(beat.helpers) : null,
      next, instead, guardsTo: beat.guardsTo ? { x: beat.guardsTo.x + 0, y: beat.guardsTo.y + 0 } : null, ground, under,
    };
    // The word of a beat that holds the guards off stands in the bag of that beat alone (Beat.guardsHold).
    if (beat.guardsHold === true) own.inter.guardsHold = true;
    own.played[beat.name] = (own.played[beat.name] ?? 0) + 1;
    own.last = beat.name;
    own.phase = 'beat';
    own.attack = beat.name;
    own.from = tick;
    own.until = liveAt;
    if (beat.face !== null) own.aim = beat.face;
    if (beat.helpers?.marks === true && own.inter.helpers) {
      // The helpers' entry points are fixed on this tick, the beat's first: its own places, or the role's.
      const places = own.inter.helpers.at ?? host.entryPoints?.(state, ctx, fight, self, beat.helpers.count) ?? null;
      if (places === null) throw new Error(`the beat ${beat.name} tells its helpers' marks and has no entry points: it names no places (Beat.helpers.at) and its role gives none (BeatHost.entryPoints)`);
      own.inter.helpers.at = places.slice(0, Math.max(0, beat.helpers.count)).map((p) => ({ x: p.x + 0, y: p.y + 0 }));
      if (own.inter.helpers.at.length > 0) own.inter.helpers.told = true;
    }
    // A beat laid ends what was told before it; its own told helpers are told from this tick.
    keepTold(ctx, fight);
    if (beat.openS > 0) setOpen(state, ctx, fight, true, tick + ctx.ticks(beat.openS));
    // The beat is laid: the signature is told on this very tick (BeatSeams.beatLaid).
    const now = nowOf(own);
    if (now) host.seams(state)?.beatLaid?.(state, ctx, fight, self, now);
  }

  /** The body has come to where it stands: the stand's opening starts. */
  function settle(state: State, ctx: Ctx, fight: BossFight, body: Enemy, it: Interlude): void {
    const own = host.bag(fight);
    const tick = state.clock.tick;
    it.part = 'stand';
    it.to = null;
    own.from = tick;
    const wait = ctx.ticks(it.waitS ?? 0);
    if (wait > 0) {
      // It has come there and waits, shut; its opening starts when the wait is over (`opens`).
      it.shut = true;
      own.until = tick + wait;
      if (fight.open) setOpen(state, ctx, fight, false, tick);
    } else {
      opens(state, ctx, fight, it);
    }
    host.arrived?.(state, ctx, fight, body);
  }

  /** A stand's opening starts, for its whole time, on this tick. */
  function opens(state: State, ctx: Ctx, fight: BossFight, it: Interlude): void {
    const own = host.bag(fight);
    const tick = state.clock.tick;
    it.shut = false;
    own.from = tick;
    own.until = tick + ctx.ticks(it.openS);
    if (it.openS > 0) setOpen(state, ctx, fight, true, own.until);
    else if (fight.open) setOpen(state, ctx, fight, false, tick);
  }

  /**
   * The place of a stand: the place asked, brought inside the ring's wall by the body's own radius. The role
   * holds its body inside that wall on every tick (holdInRing; ENEMIES-bosses.md l.84, l.421 "it stays
   * inside"), so a place beyond it (a mark that lies where the rider stood at the wall: the rider's body is
   * the smaller) is one the body would ride at for ever and never stand on.
   */
  function standAt(fight: BossFight, body: Enemy, at: Vec): { x: number; y: number } {
    const ring = fight.ring;
    if (!ring) return { x: at.x + 0, y: at.y + 0 };
    const out = dist(at, ring);
    const most = Math.max(0, ring.r - body.radius);
    if (out <= most || out <= 0) return { x: at.x + 0, y: at.y + 0 };
    return { x: ring.x + ((at.x - ring.x) / out) * most, y: ring.y + ((at.y - ring.y) / out) * most };
  }

  /**
   * The role stands, open for `openS`, where it is or at `at`; after it the loop is taken up by `next`.
   * PICK (the land cards name a stand's place and its seconds and no way there; ENEMIES-bosses.md l.427 "it
   * lands in the middle of the ring" is the kit's one stand with a place): it comes to the place at the
   * role's own pace, and the opening's whole time starts when it stands there, as the kit's opening does.
   * With `waitS` it first stands there that long, shut, and the opening's whole time follows the wait.
   */
  function stand(state: State, ctx: Ctx, fight: BossFight, body: Enemy, openS: number, at: Vec | null, next: string, instead: boolean, waitS = 0): void {
    const own = host.bag(fight);
    const tick = state.clock.tick;
    if (own.inter) {
      spendMarks(state, own.inter);
      surface(state, fight, own.inter);
    }
    const it: Interlude = {
      part: 'come', name: '', began: tick, hazards: [], neutral: [], later: [], again: false, strikeS: 0, recoveryS: 0, openS,
      waitS: waitS > 0 ? waitS : 0, shut: false,
      to: at ? standAt(fight, body, at) : null, helpers: null, next, instead, guardsTo: null, ground: false, under: null,
    };
    own.inter = it;
    own.phase = 'beat';
    own.attack = '';
    own.from = tick;
    own.until = tick;
    // A stand ends what was told: a call's marks, or a beat's (BossFight.entryMarks).
    keepTold(ctx, fight);
    if (fight.open) setOpen(state, ctx, fight, false, tick);
    if (!at) settle(state, ctx, fight, body, it);
  }

  /** What a BeatEnd says besides its opening. */
  function dues(state: State, ctx: Ctx, fight: BossFight, body: Enemy, end: BeatEnd): void {
    const own = host.bag(fight);
    if (end.coins > 0) host.spill?.(state, ctx, fight, body, end.coins);
    if (end.skip > 0) own.step += end.skip;
    if (end.slowTo !== null) own.pace = end.slowTo;
  }

  /** The beat under way ends early: the role stands open as the end says, and then goes on as the beat would. */
  function endWith(state: State, ctx: Ctx, fight: BossFight, body: Enemy, it: Interlude, end: BeatEnd): void {
    const own = host.bag(fight);
    spendMarks(state, it);
    surface(state, fight, it);
    it.helpers = null;
    keepTold(ctx, fight);
    it.again = false;
    it.openS = end.openS;
    own.attack = '';
    settle(state, ctx, fight, body, it);
    dues(state, ctx, fight, body, end);
  }

  /** A beat or a stand is over: the loop is taken up. */
  function finish(state: State, ctx: Ctx, fight: BossFight, body: Enemy, it: Interlude): void {
    const own = host.bag(fight);
    spendMarks(state, it);
    surface(state, fight, it);
    if (fight.open) setOpen(state, ctx, fight, false, state.clock.tick);
    own.inter = null;
    keepTold(ctx, fight);
    own.attack = '';
    if (it.ground) host.lifted?.(state, ctx, fight, body);
    // The beat's own end asks its joint once more (Beat.again): what is laid there stands in the same place.
    if (it.again && it.instead && ask(state, ctx, fight, body, it.next, true)) return;
    host.go(state, ctx, fight, body, it.next, it.instead);
  }

  /**
   * A joint is asked: `next` is about to begin. True when a beat or a stand took its place for now. `must`:
   * what is laid is laid `instead`, whatever it says of itself (the joint of a beat that asks again).
   */
  function ask(state: State, ctx: Ctx, fight: BossFight, body: Enemy, next: string, must: boolean): boolean {
    const own = host.bag(fight);
    const queued = own.queued;
    if (queued) {
      own.queued = null;
      if (!isBeat(queued)) {
        stand(state, ctx, fight, body, queued.openS, null, next, must);
        dues(state, ctx, fight, body, queued);
        return true;
      }
      if (fits(state, ctx, fight, queued)) {
        lay(state, ctx, fight, body, queued, next, must || queued.instead);
        return true;
      }
    }
    const seam = host.seams(state)?.beat;
    if (!seam) return false;
    const beat = seam(state, ctx, fight, body, { next, last: own.last, nth: own.played[own.last] ?? 0, step: own.step, loop: own.loop });
    if (!beat) return false;
    if (beat.skip === true) {
      // What was about to begin is left out (Beat.skip): the loop is taken up after it, on this tick.
      if (!must && !beat.instead) return false;
      host.go(state, ctx, fight, body, next, true);
      return true;
    }
    if (!fits(state, ctx, fight, beat)) {
      // No way out of the beat (LR29): the plain attack where the beat asks it (l.144), else the kit's own.
      return (must || beat.instead) && beat.elsePlain === true && (host.plain?.(state, ctx, fight, body, next) ?? false);
    }
    lay(state, ctx, fight, body, beat, next, must || beat.instead);
    return true;
  }

  /** A ground's ways as a list: one way alone is a list of one, none is an empty list. */
  function waysOf(travels: Ground['travels']): readonly Travel[] {
    if (travels === undefined) return [];
    return 'from' in travels ? [travels] : travels;
  }

  /**
   * One mark of ground on a tick of its clock (`pre`, first thing on every tick; and `layGround`, for a
   * travelling mark laid live at once): spent at its end, live from its tell's end, and a mark that travels
   * laid as the piece of its lane of this tick.
   */
  function keepGround(ctx: Ctx, h: Hazard, g: BeatsOwn['ground'][number], tick: Tick): void {
    if (tick >= g.endAt) h.phase = 'spent';
    else if (tick >= g.liveAt && h.phase === 'tell') h.phase = 'live';
    if (g.travel?.shot === true && h.phase === 'live') {
      // T49 (src/sim/contract/types.ts, Hazard.mouth and Hazard.flown): a mark sent along its lane as a
      // shot (Ground.travels, `as: 'shot'`) is a travelling shot, and the beats are its maker: its mouth
      // is its lane's first point, written once, on the first tick it is laid as a piece of its lane, as
      // a point of the hazard's own; and the way behind it, a tick's step more on each tick it is laid
      // again. A shot a hit has spent is laid no more and keeps both as they stood. A mark that rolls
      // (no `as`, or 'roll') is no shot and says neither (the contract's builder's word of Dec 6, 2026,
      // 1:41 AM MT: only a hazard laid each tick, live and once, as the capsule piece of its line owes
      // them; a keg does not).
      // PICK (src/sim/contract/types.ts l.1129 to 1131, "nought at the release, and its maker adds each
      // tick's step on the tick it lays the shot again", does not say whether a tick's own step is
      // behind the shot on that tick; game-plan/ENEMIES-bosses.md l.156): `flown` is the way to the near
      // end of this tick's piece, `was` below, as the Runner's knives and the Marksman's bolts say it
      // (runner.ts, `act`; marksman.ts, `clocks`); his word, the same mail: it stands. To undo: `is`.
      // Ground laid live at once (`told`, or a tell of no length) is laid so on the tick it is laid
      // (`layGround`): its mouth and nought there, as any release.
      h.mouth ??= { x: g.travel.x0 + 0, y: g.travel.y0 + 0 };
      h.flown = (g.travel.length * (tick - g.liveAt)) / Math.max(1, g.endAt - g.liveAt) + 0;
    }
    if (g.travel && g.travel.length > 0 && h.phase === 'live') {
      // It hurts where it is on this tick (l.155, l.156), nothing of it past either end of its lane.
      const t = g.travel;
      const span = Math.max(1, g.endAt - g.liveAt);
      const was = (t.length * (tick - g.liveAt)) / span;
      const is = (t.length * Math.min(span, tick - g.liveAt + 1)) / span;
      h.shape = t.shot
        ? flownPart(t, t.wideL, was, is)
        : leadingBand(t, t.wideL, Math.min(ctx.data.number('boss_leading_edge_L'), t.length), is);
    }
  }

  /**
   * The ground on its own clock that lies (role.ts, lyingOf): it stays, it is live, and it does not travel.
   * PICK (ENEMIES-bosses.md l.196 "travelling bands" are among the attacks in flight that are removed): a
   * mark that travels goes at a Rise again though it stays (`once` false). To undo: leave the filter out.
   */
  function lyingGround(state: State, own: BeatsOwn): number[] {
    return lyingOf(state, own.ground.filter((g) => g.travel === undefined).map((g) => g.id));
  }

  /** Ground is laid beside the loop: its hazards' ids and clock, or null when none is laid. */
  function layGround(state: State, ctx: Ctx, fight: BossFight, body: Enemy, ground: Ground): { ids: number[]; liveAt: Tick; endAt: Tick } | null {
    const own = host.bag(fight);
    const tick = state.clock.tick;
    const told = ground.told === true;
    const tellS = told ? 0 : tellSeconds(ctx.data, own, ground.tellS);
    if (ground.marks.length === 0) return null;
    if (told) {
      // Ground with no tell of its own is laid only on a place told: each mark the same shape at the
      // same place as one that locked with the attack, was counted there and has stood its whole tell. It was counted in
      // that lock's check: no second check.
      const stands = host.told?.(fight) ?? [];
      if (!ground.marks.every((shape) => stands.some((m) => m.counted && tick >= m.liveAt && sameShape(m.shape, shape)))) return null;
    } else if (!host.frame.wayOut(state, ctx, fight, state.rider.pos, tellS, ground.marks)) {
      return null;
    }
    const liveAt = tick + ctx.ticks(tellS);
    const endAt = liveAt + Math.max(1, ctx.ticks(ground.lifeS));
    const laid = ground.marks.map((shape) => addHazard(state, {
      ownerId: body.id, owner: 'boss', attack: ground.name, class: ground.class, phase: told ? 'live' : 'tell', shape,
      liveAt, endAt, once: ground.once, raw: host.frame.raw(state, ctx, ground.class), own: {},
    }));
    // Ground that stays is lingering ground: its patches share one clock (ENEMIES-bosses.md l.158).
    // The marks that travel (Ground.travels): the last, one for each way given. They are no ground that stays.
    const ways = waysOf(ground.travels).slice(0, laid.length);
    const first = laid.length - ways.length;
    const travelOf = (nth: number) => {
      const way = nth >= first ? ways[nth - first] : undefined;
      return way ? { x0: way.from.x + 0, y0: way.from.y + 0, x1: way.to.x + 0, y1: way.to.y + 0, length: dist(way.from, way.to), wideL: way.wideL, shot: way.as === 'shot' } : null;
    };
    if (!ground.once) lingering(ctx, laid.slice(0, first));
    if (ground.shared === true) laid.forEach((h, nth) => {
      if (ground.once || nth >= first) h.group = laid[0]!.id;
    });
    // The print is the mark as the signature gave it (the hazard was laid with that shape on this tick).
    const kind = ground.mark;
    if (kind !== undefined) laid.forEach((h, nth) => {
      h.mark = { kind, shape: { ...ground.marks[nth]! }, from: tick };
    });
    laid.forEach((h, nth) => {
      const travel = travelOf(nth);
      const kept = travel ? { id: h.id, liveAt, endAt, travel } : { id: h.id, liveAt, endAt };
      own.ground.push(kept);
      // A travelling mark laid live at once (`told`, or a tell of no length): this tick is the first of its
      // life, and `pre` of this tick is past. It is laid now as the first piece of its lane, live, a shot
      // with its mouth and nought (l.155, l.156: "it hurts only where it is on the tick"), not as its whole
      // lane for a tick with the first step never laid. No built signature lays such ground today.
      // PICK (no line of the plan): a mark of the same ground that does not travel keeps its tick: laid
      // with a tell of no length it is 'tell' on this tick and live on the next, as before. To undo: every
      // mark of ground whose tell is over on the tick it is laid is laid live.
      if (travel && tick >= liveAt) keepGround(ctx, h, kept, tick);
    });
    return { ids: laid.map((h) => h.id), liveAt, endAt };
  }

  return {
    stand,
    cut: host.cut,

    /**
     * True while a beat holds the body under (Beat.under; LA4-scorched-wastes.md l.187 "invulnerable while
     * submerged"): what a role answers to Role.shut. It reads the bag and writes nothing; with no bag yet
     * (before the fight's begin) it is false.
     */
    shut(fight: BossFight): boolean {
      const own = host.bag(fight) as (LoopOwn & BeatsOwn) | undefined;
      return own?.inter?.under != null;
    },

    /** First thing on a tick: the signature's own clock, and the ground's. */
    pre(state: State, ctx: Ctx, fight: BossFight, body: Enemy): void {
      host.seams(state)?.tick?.(state, ctx, fight, body);
      const own = host.bag(fight);
      const tick = state.clock.tick;
      if (own.graced.length > 0 && own.graced.some((g) => tick > g.until)) own.graced = own.graced.filter((g) => tick <= g.until);
      if (own.ground.length === 0) return;
      for (const g of own.ground) {
        const h = state.hazards.find((x) => x.id === g.id);
        if (!h) continue;
        keepGround(ctx, h, g, tick);
      }
      if (own.ground.some((g) => tick >= g.endAt)) own.ground = own.ground.filter((g) => tick < g.endAt);
    },

    /**
     * A joint of the loop: `next` is about to begin. True when a beat or a stand took its place for now: the
     * role begins nothing.
     */
    joint(state: State, ctx: Ctx, fight: BossFight, body: Enemy, next: string): boolean {
      return ask(state, ctx, fight, body, next, false);
    },

    /** One tick of the beat or the stand under way (the role's phase is 'beat'). */
    step(state: State, ctx: Ctx, fight: BossFight, body: Enemy): void {
      const own = host.bag(fight);
      const it = own.inter;
      if (!it) return;
      const tick = state.clock.tick;
      if (it.part === 'come') {
        const round = host.round?.(fight);
        const stride = host.stride(state, ctx, fight, body);
        if (it.to && !(round ? rideToward(footingOf(state), fight.ring, body, it.to, stride, round, true) : stepToward(body, it.to, stride))) return;
        settle(state, ctx, fight, body, it);
        return;
      }
      // A mark with a time of its own locks (BeatMark.afterS): it fills to the tell's end.
      if (it.part === 'tell' && it.later.length > 0 && it.later.some((m) => tick >= m.at || tick >= own.until)) {
        const strike = Math.max(1, ctx.ticks(it.strikeS));
        for (const m of it.later) {
          if (tick < m.at && tick < own.until) continue;
          it.hazards.push(addHazard(state, {
            ownerId: m.by, owner: 'boss', attack: it.name, class: m.class, phase: 'tell', shape: m.shape,
            liveAt: own.until, endAt: own.until + strike, once: m.once, raw: m.raw, own: {},
          }).id);
        }
        it.later = it.later.filter((m) => tick < m.at && tick < own.until);
      }
      while (tick >= own.until) {
        if (it.part === 'tell') {
          if (it.hazards.length > 0) for (const h of state.hazards) if (it.hazards.includes(h.id)) h.phase = 'live';
          if (it.under) {
            // It comes up at the beat's place: no ride between, so it stood there on the tick before too.
            body.pos.x = it.under.x;
            body.pos.y = it.under.y;
            if (fight.ring) holdInRing(fight.ring, body);
            if (host.round) {
              // A ground body comes up clear of a solid prop: at the nearest free place to the beat's.
              const up = freeSpot(footingOf(state), fight.ring, body.radius, body.pos);
              body.pos.x = up.x;
              body.pos.y = up.y;
            }
            body.prev.x = body.pos.x;
            body.prev.y = body.pos.y;
            surface(state, fight, it);
          }
          it.part = 'strike';
          own.from = tick;
          own.until = tick + (it.hazards.length > 0 ? Math.max(1, ctx.ticks(it.strikeS)) : ctx.ticks(it.strikeS));
          keepTold(ctx, fight);
        } else if (it.part === 'strike') {
          if (it.hazards.length > 0) for (const h of state.hazards) if (it.hazards.includes(h.id)) h.phase = 'spent';
          it.hazards = [];
          if (it.helpers) call(state, ctx, fight, body, it.helpers);
          it.helpers = null;
          // The helpers stepped in at the points told: the marks are over on this tick.
          keepTold(ctx, fight);
          it.part = 'recovery';
          own.from = tick;
          own.until = tick + ctx.ticks(it.recoveryS);
        } else if (it.part === 'stand' && it.shut === true) {
          // The wait of a stand is over: its opening starts (a stand with no opening ends on this tick).
          opens(state, ctx, fight, it);
        } else {
          finish(state, ctx, fight, body, it);
          return;
        }
      }
      if (it.part === 'stand') return;
      // A beat's opening is no longer than its seconds.
      if (fight.open && tick >= fight.openUntil) setOpen(state, ctx, fight, false, tick);
      const now = nowOf(own);
      const end = now ? host.seams(state)?.beatTick?.(state, ctx, fight, body, now) ?? null : null;
      if (end) endWith(state, ctx, fight, body, it, end);
    },

    /** A hit on the role's own body that left it alive. */
    hit(state: State, ctx: Ctx, fight: BossFight, body: Enemy, dealt: number, hit?: EnemyHit): void {
      const seam = host.seams(state)?.hit;
      if (!seam) return;
      /**
       * PICK (BUILD-57 point 4, "Where a card counts hits, or asks for a hit made from a place, a status
       * tick is none", is headed THE PARTS and names no body): a tick of a status on the boss's own body
       * is told to no signature's `hit` either. Every signature that answers one reads where the rider
       * stands as it lands, and a tick lands wherever he is. The health it took is the signature's by its
       * `beat`, asked at every joint.
       */
      if (isTick(hit)) return;
      const own = host.bag(fight);
      const answer = seam(state, ctx, fight, body, dealt, nowOf(own), hit);
      if (!answer) return;
      const it = own.inter;
      if (it && it.part !== 'come' && it.part !== 'stand') {
        // A beat is under way: it ends as the answer says, or the new beat takes its place in the loop.
        if (!isBeat(answer)) return endWith(state, ctx, fight, body, it, answer);
        if (!fits(state, ctx, fight, answer)) return;
        spendMarks(state, it);
        if (fight.open) setOpen(state, ctx, fight, false, state.clock.tick);
        lay(state, ctx, fight, body, answer, it.next, it.instead || answer.instead);
        return;
      }
      if (it || host.busy(state, fight)) {
        own.queued = answer;
        return;
      }
      if (isBeat(answer)) {
        if (!fits(state, ctx, fight, answer)) return;
        const word = host.cut(state, ctx, fight, body);
        lay(state, ctx, fight, body, answer, word, answer.instead);
        return;
      }
      // PICK (the land cards' "open ... from that hit" name no place the loop is taken up at; as the pick of
      // the Warlord's standard): what the stand broke off is over, and what follows it follows the stand.
      const word = host.cut(state, ctx, fight, body);
      stand(state, ctx, fight, body, answer.openS, null, word, true);
      dues(state, ctx, fight, body, answer);
    },

    /**
     * The role lays ground beside its loop; false when it has no way out and none is laid. The signature
     * is told either way (BeatSeams.groundLaid).
     */
    ground(state: State, ctx: Ctx, fight: BossFight, body: Enemy, ground: Ground): boolean {
      const laid = layGround(state, ctx, fight, body, ground);
      host.seams(state)?.groundLaid?.(state, ctx, fight, body, ground, laid);
      return laid !== null;
    },

    /** An attack of the kit begins: it is the loop's last, played once more. */
    count(fight: BossFight, attack: string): void {
      const own = host.bag(fight);
      own.played[attack] = (own.played[attack] ?? 0) + 1;
      own.last = attack;
    },

    /** A loop begins: nothing was played in it. */
    fresh(fight: BossFight): void {
      const own = host.bag(fight);
      own.last = '';
      own.played = {};
    },

    /**
     * The ground beside the loop that lies at a Rise again (role.ts, lyingOf; ENEMIES-bosses.md l.196 "Lingering
     * pools, clouds and caltrop patches stay"): ground that stays, live, and no mark that travels (the same
     * line: "travelling bands" are removed). The role asks it before it spends its hazards, and `clear`
     * keeps the same.
     */
    lying(state: State, fight: BossFight): number[] {
      return lyingGround(state, host.bag(fight));
    },

    /**
     * A Rise again: the beat's marks and the ground are spent, but the ground that lies (`lying`), which
     * keeps its clock; nothing waits.
     */
    clear(state: State, fight: BossFight): void {
      const own = host.bag(fight);
      if (own.inter) {
        spendMarks(state, own.inter);
        surface(state, fight, own.inter);
      }
      const stays = lyingGround(state, own);
      if (own.ground.length > 0) for (const h of state.hazards) if (!stays.includes(h.id) && own.ground.some((g) => g.id === h.id)) h.phase = 'spent';
      own.ground = own.ground.filter((g) => stays.includes(g.id));
      own.graced = [];
      own.inter = null;
      // What a beat told is told no more (BossFight.entryMarks); the role takes off its own call's.
      delete fight.entryMarks;
      own.queued = null;
      own.last = '';
      own.played = {};
    },
  };
}

export type Beats = ReturnType<typeof beats>;
