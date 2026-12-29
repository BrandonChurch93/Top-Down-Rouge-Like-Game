// The Warlord (game-plan/ENEMIES-bosses.md, section 2.5, l.473 to l.528): a boss that hangs back by its
// planted banner and fights through its guards. Its kit cards: W1 Call to Arms, W2 Rallying Roar, W3 Scimitar
// Reave and, on the stronger form, W4 Muster Line.
//
// The loop (l.481): Call to Arms, rest, Rallying Roar, rest, Scimitar Reave (if the rider is within its
// range; otherwise a second Call to Arms up to the cap), opening. The stronger form slots the Muster Line
// after the Rallying Roar (l.519).
//
// Every number is read by its name from src/data/ (the settings `warlord.*`, the kit cards W1 to W4). What a
// card's field holds without a measure of its own is read by the data's view of the kit cards' numbers
// (kitNumber).
//
// NAMED BY THE DATA (asked Dec 3, 2026; the plan's words of the role, in no card; src/data/settings.json on
// main 739c642a holds the three), each read `namedOrNull`, so a data set that names none leaves its part off:
// - `warlord.keep_L` (l.477 "hangs back at Slow, keeping 5 L away"; named since DV16): in its rests the
//   Warlord backs off at Slow to that far from the rider (`move`).
// - `warlord.banner_radius_L` (l.477 "Guards inside 3 L of the planted banner"): read by `writeGuards`, below.
// - `warlord.guard_keep_L` (l.485 "guards keep their distance (2 L)"): read into the kit; in the Warlord's
//   own tells each living guard is sent to the place that far from the knight (`keepPlace`, `writeGuards`).
// WAITS FOR THE DATA:
// - The guards of each land (l.477 "Keep: two Ogre-Knights, two Boar Raiders, two Gargoyle Hounds"; l.495
//   "later lands use their own guards"): see GUARDS below.
//
// STANDS IN THE BAG ALONE (asked of the mapper Dec 3, 2026; its answers of 12:47 AM MT in brackets; CONTRACT 3
// gave no field for either):
// - A mark that is no danger (W1's entry marks, W2's gust): no hazard is laid for them; the marks and the
//   gust's radius stand in this role's bag for the scene.
// - The haste of a guard the gust passed (l.502) [the rally's link, speed only; types.ts, E7 (a): "it has
//   no field here"]: the guards hasted and the tick each haste ends stand in the bag (`hasted`); this role
//   moves no guard, so nothing here makes one faster.
// WRITTEN ON THE GUARDS since CONTRACT 3 (E7; `writeGuards`, last thing on every tick):
// - `Enemy.takenMult` (l.477): a guard inside `warlord.banner_radius_L` of the planted, standing banner takes
//   the damage less `warlord.banner_guard_share`; not in the Warlord's opening (l.483), not while a stagger
//   took its glow (Stagger.noGlow).
// - `Enemy.holdAttackUntil` (l.485): the tick the hold of the Warlord's own tells ends, a beat's walk
//   (Beat.guardsTo), a stagger's pause (Stagger.hold), a beat's grace (Beat.helpers.graceS) and the turn of
//   the guards (below): the latest.
// - The guards' walk to a place a beat names (Beat.guardsTo; LA3-blighted-mire.md l.141 "Already risen guards
//   walk to the indicated bank, harmless while moving"): the place stands in the bag (`guardsTo`) and the
//   guards begin no attack (`Enemy.holdAttackUntil`, held at each guard's next step). Since OWED O297 (the
//   contract's words, src/sim/contract/types.ts and sent.ts) each living guard carries the place as
//   `Enemy.goTo`, a pair of its own, on every tick the sending stands, and a touch that deals nothing on
//   that tick, `Enemy.harmlessUntil`, a tick ahead; both are taken off (deleted, never nulled) on the tick
//   the sending ends, at a Rise again and at the Warlord's death. The walk is the enemies' own, on the word;
//   the touch is the rider's, which passes over a helper its boss holds harmless where a body's touch is
//   tested against him (src/sim/rider/index.ts, the reader of `harmlessAt`).
// - A paused guard (Stagger.hold; LA4-scorched-wastes.md l.158) begins no attack (`Enemy.holdAttackUntil`)
//   and, since O297, carries the tick its pause ends as `Enemy.pausedUntil` from the stagger's tick: the
//   bag's own tick (`paused`), so that it stands where it stood through the pause's seconds as the state
//   shows them; taken off on the tick the bag forgets the pause, at a Rise again and at the death.
// - "guards keep their distance (2 L)" in the Warlord's tells (l.485): on every tick of a tell of its own
//   each living guard carries, as `Enemy.goTo`, the place `warlord.guard_keep_L` from the knight on its own
//   side of him (`keepPlace`) and a harmless touch (`Enemy.harmlessUntil`, a tick ahead); both are taken off
//   on the tick the tell ends, at a Rise again and at the death. A beat that sends the guards (Beat.guardsTo)
//   stands before the keep. From the knight, and harmless: the lead's rulings of Dec 7, 2026, 3:08 AM and
//   3:11 AM MT. The walk is the enemies' own, on the word. A card a guard had under way when the tell
//   began runs out as it stands (the hold is asked where a card begins; his ruling of 3:11 AM MT: l.485 is
//   read as BEGIN NO ATTACK).
// - "Only one guard attack is allowed at a time" (l.485; `turnOf`; the lead's rulings of Dec 7, 2026,
//   4:44 AM and 4:50 AM MT): while the card of any guard is under way (`Enemy.act`, E15: its tell, its
//   strike, its recovery) every other guard begins none; when none is, one guard is free at each step and
//   the turn passes down the bag's order, a guard a step. The turn is given by the hold
//   (`Enemy.holdAttackUntil`: each guard but the one whose turn it is carries the tick after its next step)
//   and refuses the BEGINNING of a card only. A guard that stands still (a Freeze or a stun,
//   `Enemy.stunUntil`) is passed over, as a card under way and for the turn: its card runs on at the thaw
//   (BALANCE-build.md l.94, LR80), beside a card begun in the freeze if there is one, and no third begins
//   beside two. The plan names no order of the turns: the bag's is the role's own.
//   The end of l.485, "and none may cut off the rider's way out": where a guard's own card would begin, the
//   guards' owner asks the rider's reader (the regulars' rule, ENEMIES-behaviours.md l.39; the lead's ruling
//   of Dec 7, 2026, 10:10 AM MT; tests/sim/boss/warlord-guards-way-out.test.ts), and the role builds nothing
//   for it. What the role itself holds is the way out its own card shows: the aisle of the Muster Line, from
//   the row's first marching step until the row has passed the knight (`rowAhead`, `writeGuards`; the
//   keeper's row O3453).
import { TAU } from '../../core/math';
import { bossHelperCap, cueNumberOfBody, kitCard, kitCardDurationS, kitCardNumber, kitNumber, proseNumber } from '../../data/index';
import { addHazard, enemyById, shapeBox } from '../contract/index';
import type { BossFight, Ctx, DamageClass, DataId, Enemy, HazardFigure, HazardMark, HazardShape, Shape, SimData, State, Tick, Vec } from '../contract/index';
import { beats, beatsOwn } from './beat';
import { groundAt, hideGround, showGround } from './grounds';
import { sayMoment } from './beats';
import type { BeatSeams, BeatsOwn, Ground } from './beat';
import { bodyIdOf, rad } from './kit';
import { angleTo, dist, footingOf, freeSpot, held, holdOnGround, layOwn, namedOrNull, noRound, ownOf, rideToward, roundSolids, setOpen, spendButLying, stepBody, strongerForm, tellSeconds, unitOf, stamped } from './role';
import { addPart, entryKeyBeginsFor, entryKeyOfBody, fadePart, isTick, keepEntryMarks, laneBox, seamsOf, tellEntryMarks } from './role';
import type { Footing, Frame, LoopOwn, Role, RoleKit, Round, Signature } from './role';
import { committedOf } from './role';

/** The word of the standard's body, as a part of the Warlord (role.ts, partName). */
export const STANDARD = 'standard';

/** The word of the body of a land's placed target (WarlordSeams.clapper), as a part of the Warlord. */
export const CLAPPER = 'clapper';

/** The key of fight.own this role keeps its state under. */
export const WARLORD_KEY = 'warlord';

/** The moment it heaves its fallen standard upright, by its cue of the plan's sound list (beats.ts, sayMoment). */
const HEAVE = 'B052';
// The moments of the lands' Warlords that no attack's beat carries, each named here once.
/** The Mammoth Bull's trumpet (LA5): its helpers are called. */
const TRUMPET = 'B233';
/** The Hollow Herald's horn call (LA7): its helpers are called. */
const HORN_CALL = 'B320';
/** The fairy rings of toadstools the Herald's guards step through (LA7): its helpers are called. */
const TOADSTOOLS = 'B324';
/** The Herald's long horn (LA7): the gust of its Rallying Roar starts. */
const HORN_LONG = 'B321';
/** The Drowned Bell-Captain's marching splashes (LA3): the row of the stronger form's added attack marches. */
const SPLASHES = 'B148';
/** The Drowned Bell-Captain's boots pull out of the Mire on its entry (LA3; the family's heavy steps), both forms'. */
const BOOT_SUCTION = 'B447';

/**
 * The guards, by the roster's word for the behaviour of each (l.477 "Keep: two Ogre-Knights, two Boar
 * Raiders, two Gargoyle Hounds": the Keep's Heavy Shieldbearer, Swarmer and Pack Flanker), in the order of
 * the helpers' rule: "Warlord, two each of its Swarmer, Pack Flanker and Heavy. When fewer than the cap are
 * called, one of each kind comes before a second of any, in the order Swarmer, Pack Flanker, Heavy" (l.105).
 * As many of each as the cap shared evenly among them gives. Every land's guards are its own regulars of
 * these three behaviours "where a land card does not name a boss's helpers" (l.105): WAITS for the data to
 * name a land card's own helpers, where one does.
 */
const GUARDS = ['Swarmer', 'Pack Flanker', 'Heavy Shieldbearer'];

/**
 * One tick ahead: the order of a step, no number of the game (src/sim/loop/sim.ts: in a tick enemies.move
 * runs before boss.move, and rider.takeHits after it). A word this role writes on a guard in boss.move of a
 * tick is read by the rider's hits on the same tick and by the guard's own walk and its cards on the tick
 * after. So a touch that is to be harmless on this tick names the tick after it (`Enemy.harmlessUntil`: "a
 * tick ahead"), and a hold that is to stand at the guard's next step names the tick after that step.
 * Told out of the file, so that a signature that writes such a word of its own names this one (O3479).
 */
export const AHEAD = 1;

export type WarlordAttack = 'call' | 'roar' | 'reave' | 'muster';

/** A place of the loop: an attack, or the place where the Reave or a second Call to Arms is chosen (l.481). */
type Place = WarlordAttack | 'reaveOrCall';

export type WarlordPhase =
  /** The tick before its first attack: the entry has ended. */
  | 'start'
  /** Before its loop: it walks to the one place of its standard (WarlordSeams.place; addendum 014, rule 5). */
  | 'toPlace'
  | 'tell'
  | 'strike'
  | 'recovery'
  /** After the Reave's recovery: the step back toward the banner (l.513). */
  | 'back'
  | 'rest'
  | 'opening'
  /** The standard has toppled (a land's signature): it runs to the standard. */
  | 'toBanner'
  /** It heaves the standard upright, its back to the rider, open. */
  | 'raise'
  /** A beat or a stand of the land's signature (beat.ts). */
  | 'beat';

/**
 * The moments of the Warlord a land's signature may take (role.ts, Signature). Each is optional; without it
 * the kit is played plain.
 */
/** What a stagger of the land's signature asks (WarlordSeams.staggers). */
export interface Stagger {
  openS: number;
  at?: Vec;
  toppled?: boolean;
  noGlow?: number[];
  hold?: { ids: number[]; s: number };
  noHaste?: boolean;
}

export interface WarlordSeams extends BeatSeams {
  /**
   * Asked on every tick but in the walk in, the walk to the standard's place (`place`), a strike, an opening,
   * a stand and the raising of a toppled standard: an answer staggers it. Its marks that are not yet live are cleared (a call's, a roar's), it
   * comes to `at` (where it is, when left out), stands open `openS`, and takes the loop up after what was
   * broken off. With `toppled` the standard lies through the stand (the bag's `toppled`): no guard glows.
   * What else a stagger may take from the guards (LA4-scorched-wastes.md l.158): `noGlow`, the guards whose
   * banner glow falls (the bag's `noGlow`); `hold`, the guards that stand paused and for how long (the bag's
   * `paused`); `noHaste`, the gust of the Rallying Roar hastes no guard if that Roar is the attack that
   * follows (the bag's `noHaste`). Only this Warlord's own living guards are kept of the ids given.
   */
  staggers?(state: State, ctx: Ctx, fight: BossFight, body: Enemy): Stagger | null;
  /** A rider crossing is still live while Freeze holds the caster's recovery. */
  staggerWhileHeld?: boolean;
  /**
   * Asked at the lock of a Call to Arms, after the kit's own entry marks are laid (the bag's `marks`): the
   * land's entry marks in their place (LA4-scorched-wastes.md l.157, the V-fork), the neutral shapes that
   * run to them (kept for the picture in the bag's `trails`; no hazard, they never hurt, l.160), and how
   * long those run, `trailS`. A mark outside the ring wall is brought to it; a mark nearer the rider than
   * the card's length is left out, as of the kit's own (l.490, LA4 l.160). Null, or no seam: the kit's marks.
   * A neutral shape is any shape of the contract (HazardShape: a box, a holed shape too), since it is kept
   * for the picture alone and no reader of the sim tests it (the mapper's row O895).
   * `ground`: the word of the trails' look (the contract's FightGround.kind, "an open word its owner gives
   * and lists"): where the land gives it, the role shows each trail among the fight's grounds
   * (BossFight.grounds) while it runs, so that the picture may read it (the mapper's row O2238). Left out:
   * the trails stay in the bag alone, as before.
   */
  marksOf?(state: State, ctx: Ctx, fight: BossFight, body: Enemy): { marks: Vec[]; neutral: HazardShape[]; trailS: number; ground?: string } | null;
  /**
   * Asked whenever the role counts its guards against its cap: how many places of the cap the land's
   * signature keeps for helpers that are no body among the enemies (LA5-frostpeak-pass.md l.132 "Two Rime
   * Javelineers ride inside ... (counted in the Warlord's cap of 6 helpers)", l.135 "2 on platform plus up
   * to 4 on the ground"). The role calls no guard into those places. No seam: none.
   */
  riders?(state: State, ctx: Ctx, fight: BossFight, body: Enemy): number;
  /**
   * Asked at the strike of a Call to Arms, on the tick its guards step in, for each entry mark of the call
   * in the marks' order while the cap leaves room: who steps out at this mark, by the roster's word of a
   * behaviour (LA4-scorched-wastes.md l.148 "two linked Jackal Outriders and up to two regular guards",
   * l.157 "Each arm delivers one named Jackal Outrider ... plus one regular guard"). `mark` is the mark's
   * place as the bag holds it (the kit's, or the land's by `marksOf`, less those left out for the rider's
   * clearance); `nth` is its number among them, from nought. The guard so born stands in the bag under the
   * word named (`guards`, `{ id, kind }`). Null at a mark, or no seam: the kit's own rule at that mark
   * (ENEMIES-bosses.md l.105), which counts the guards the land named among those it has.
   * A kind the land names is not held to the kit's even share of the cap: l.105's "two each" is the rule
   * "where a land card does not name a boss's helpers". The cap holds (l.107): with no room it is not asked.
   * PICK (LA4-scorched-wastes.md l.157 names who comes by each arm and no other body in his place): a kind
   * named that cannot be born at its mark (the land has no body of it, or the frame gives none there)
   * leaves the mark empty; the kit's rule does not fill it. To undo: fall through to the rule in callGuards.
   */
  guardAt?(state: State, ctx: Ctx, fight: BossFight, body: Enemy, mark: Vec, nth: number): string | null;
  /** Guards covered by a live tether even beyond the planted standard's radius. */
  linkedGuards?(state: State, fight: BossFight): readonly number[];
  /**
   * The tick the guards of a Call to Arms step out at its entry marks: ground the role lays beside its loop,
   * a tell and then live, if there is a way out of it.
   */
  called?(state: State, ctx: Ctx, fight: BossFight, body: Enemy, marks: Vec[]): Ground | null;
  /**
   * Asked on every tick: the standard as a target of the rider's weapons (a part of the Warlord, role.ts).
   * With an answer the role keeps a body for it: a circle of `radiusL` about the pole's foot, the banner's
   * place, with a bar of `full` health (the body's `hp` over its `maxHp`), a target while the standard is
   * planted and stands and `takes` is true. Null, or no seam: the banner is no target.
   * `lieL`, where the land names one: how far the far end of the toppled, lying pole is from the standard's
   * place along the level line it lies on, in L (`fallSide` keeps it inside the ring's wall by it). None
   * named: the wall is not asked.
   */
  standard?(state: State, ctx: Ctx, fight: BossFight, body: Enemy): { radiusL: number; full: number; takes: boolean; lieL?: number } | null;
  /**
   * The planted, standing standard lost health: what it lost since the role last looked, and what its bar
   * has `left`. The answer, when this topples the standard, is how long the Warlord stands open while it
   * raises it; null when the standard stands. The role breaks off what it was doing, runs to the standard
   * and raises it (the phases `toBanner`, `raise`).
   */
  struck?(state: State, ctx: Ctx, fight: BossFight, body: Enemy, dealt: number, left: number): { openS: number } | null;
  /** The standard stands again: raised by the Warlord, or stood up by a Rise again. */
  raised?(state: State, ctx: Ctx, fight: BossFight): void;
  /**
   * Asked on every tick after the walk in: a thing of the land that hangs at a place as a target of the
   * rider's weapons (LA3-blighted-mire.md l.141, l.142: the clapper of the empty bank). With an answer the
   * role keeps a body for it (a part of the Warlord, role.ts): a circle of `radiusL` about `at`, a target
   * while `takes` is true. It has no health of its own: one hit counts, and its bar is filled again after
   * every hit. Null, or no seam: there is no such body.
   */
  clapper?(state: State, ctx: Ctx, fight: BossFight, body: Enemy): { at: Vec; radiusL: number; takes: boolean } | null;
  /**
   * A weapon of the rider's struck the clapper while it was a target: once for a tick's hits. A tick of a
   * status the weapon laid is no hit and is not told (BUILD-57 point 4). True when the
   * hit counts: it is no target again before the next tick's `clapper` says so.
   */
  rung?(state: State, ctx: Ctx, fight: BossFight, body: Enemy): boolean;
  /**
   * Asked once, in the role's `begin`, right after the signature's own `begin` (the body stands in the locked
   * ring): the one place of this Warlord's standard for the whole fight (kit/addenda/014-the-hierarchs-standard.md,
   * rule 1: "It is found once, when the ring locks, and it holds to the fight's end"). The role keeps it in
   * its bag (`place`) and never asks again. With a place:
   *  - rule 5: when the entry's last key ends it walks to the place at Slow, round a solid in its way, and
   *    starts no attack on the walk (the phase `toPlace`); its loop starts on the tick it stands on the place;
   *  - rule 7: on the place it stands: `warlord.keep_L` moves it in no rest and in no other state; moved off
   *    the place, it walks back at Slow in its rests, and nothing of the loop waits for that;
   *  - rule 9: the banner's place is this place at each Call to Arms, after the Rallying Roar and after the
   *    Muster Line.
   * Null, or no seam: the kit's Warlord, which hangs back (l.477) and plants its banner where it stands.
   */
  place?(state: State, ctx: Ctx, fight: BossFight, body: Enemy): Vec | null;
}

interface Card {
  /** The attack's name on its card. */
  name: string;
  tellS: number;
  recoveryS: number;
}

export interface WarlordKit extends RoleKit {
  ringR: number;
  /** The land's rest between two attacks and the opening at the loop's end. */
  restS: number;
  openingS: number;
  /** Its walk, in L a second (Slow, l.477), and its run (Run), for a land's signature that makes it run. */
  walkLs: number;
  runLs: number;
  /** How far it keeps from the rider (`warlord.keep_L`); null on a data set that does not name it. */
  keepL: number | null;
  /** How near the banner a guard takes less damage (`warlord.banner_radius_L`), and that share; the radius null on a data set that does not name it. */
  bannerL: number | null;
  bannerGuardShare: number;
  /** How far the guards keep off in the Warlord's own tells (`warlord.guard_keep_L`); null on a data set that does not name it. */
  guardKeepL: number | null;
  helperCap: number;
  /** The guards' behaviours, and how many of each the cap leaves room for. */
  guards: string[];
  perGuard: number;
  call: Card & { marks: number; guards: number; clearL: number };
  roar: Card & { strikeS: number; fromL: number; toL: number; deepL: number; hasteS: number };
  reave: Card & { class: DamageClass; withinL: number; reachL: number; halfAngle: number; strikeS: number; backL: number };
  muster: Card & { class: DamageClass; deepL: number; gapL: number; offsetL: number; stepL: number; paceLs: number };
}

const cache = new WeakMap<SimData, Map<number, WarlordKit>>();

/**
 * A share of the data held as a share: no less than nothing and no more than the whole; no number is held
 * as nothing. A share the plan holds reads as it is, bit for bit. The lead's order of Dec 4, 2026, 2:02 PM
 * MT ("where the code would still ... pass a body's full health on a value the data lets through, the code
 * holds it").
 */
function heldShare(share: number): number {
  return share > 0 ? Math.min(1, share) : 0;
}

/** The Warlord's kit in a land (the rest between attacks is the land's: boss_rest_by_land_s). */
export function warlordKit(data: SimData, land: number): WarlordKit {
  let byLand = cache.get(data);
  if (!byLand) {
    byLand = new Map();
    cache.set(data, byLand);
  }
  const kept = byLand.get(land);
  if (kept) return kept;
  const rest = data.numbers('boss_rest_by_land_s')[land - 1];
  if (rest === undefined) throw new Error(`boss_rest_by_land_s holds no rest for land ${land}`);
  const ride = data.number('knight_ride_speed_L_s');
  const helperCap = bossHelperCap('Warlord');
  const kit: WarlordKit = {
    entryS: proseNumber('boss_entry_s'),
    bodyR: data.number('enemy_boss_body_radius_L'),
    hurtR: data.number('enemy_boss_hurt_radius_L'),
    openBonus: data.number('open_bonus_boss'),
    ringR: data.number('boss_arena_radius_L'),
    restS: rest,
    openingS: data.number('boss_opening_s'),
    walkLs: data.number('speed_slow') * ride,
    runLs: data.number('speed_run') * ride,
    keepL: namedOrNull(data, 'warlord.keep_L'),
    bannerL: namedOrNull(data, 'warlord.banner_radius_L'),
    bannerGuardShare: data.number('warlord.banner_guard_share'),
    guardKeepL: namedOrNull(data, 'warlord.guard_keep_L'),
    helperCap,
    guards: [...GUARDS],
    perGuard: Math.floor(helperCap / GUARDS.length),
    call: {
      name: kitCard('W1').name,
      tellS: kitCardNumber('W1', 'Tell', 'time_s'),
      recoveryS: kitCardDurationS('W1', 'Recovery'),
      // "entry marks ... at four points of the ring, at least 2 L from the rider" (l.490) and "up to four
      // guards step in" (l.492).
      marks: kitNumber('W1', 'Tell', 'count'),
      guards: kitNumber('W1', 'Strike', 'count'),
      clearL: kitNumber('W1', 'Tell', 'clear_L'),
    },
    roar: {
      name: kitCard('W2').name,
      tellS: kitCardNumber('W2', 'Tell', 'time_s'),
      recoveryS: kitCardDurationS('W2', 'Recovery'),
      strikeS: kitCardDurationS('W2', 'Strike'),
      fromL: kitCardNumber('W2', 'Tell', 'from_L'),
      toL: kitCardNumber('W2', 'Tell', 'to_L'),
      deepL: kitCardNumber('W2', 'Strike', 'deep_L'),
      hasteS: data.number('warlord.roar_haste_s'),
    },
    reave: {
      name: kitCard('W3').name,
      // Card W3, Strike (l.512): "the blade sweeps across the cone. Heavy."
      class: 'Heavy',
      withinL: kitCardNumber('W3', 'When', 'within_L'),
      tellS: data.number('warlord.reave.tell_s'),
      reachL: kitCardNumber('W3', 'Tell', 'reach_L'),
      // "Cone ... of 130 degrees" (l.510) and "steps back 1.5 L toward the banner" (l.513).
      halfAngle: rad(kitNumber('W3', 'Tell', 'cone_deg')) / 2,
      strikeS: kitCardDurationS('W3', 'Strike'),
      recoveryS: kitCardDurationS('W3', 'Recovery'),
      backL: kitNumber('W3', 'Recovery', 'back_L'),
    },
    muster: {
      name: kitCard('W4').name,
      // Card W4, Strike (l.524): "The row hurts (Hit) along its whole length".
      class: 'Hit',
      tellS: data.number('warlord.muster.tell_s'),
      recoveryS: kitCardDurationS('W4', 'Recovery'),
      deepL: kitCardNumber('W4', 'Tell', 'deep_L'),
      gapL: kitCardNumber('W4', 'Tell', 'wide_L'),
      offsetL: data.number('warlord.muster.gap_offset_L'),
      // "brought toward the rider in steps of 0.5 L" (l.522).
      stepL: kitNumber('W4', 'Tell', 'step_L'),
      // "marches broadside across the whole ring at Run" (l.524).
      paceLs: data.number('speed_run') * ride,
    },
  };
  byLand.set(land, kit);
  return kit;
}

export type WarlordOwn = LoopOwn & BeatsOwn & {
  phase: WarlordPhase;
  /** A WarlordAttack, the name of a signature's beat under way, or ''. */
  attack: string;
  /** True while the standard lies by a stagger of the signature (WarlordSeams.staggers), not by a hit on it. */
  staggered: boolean;
  /** True in a fight of the stronger form: the loop has the Muster Line. */
  strong: boolean;
  /** The ids of the hazards of the attack under way. */
  hazards: number[];
  /** Where the banner stands: where the Warlord last planted it. */
  banner: { x: number; y: number };
  /**
   * True while the banner is planted in the ground: from the first Call to Arms, but for the Roar and the
   * Muster Line, in whose wind-up and strike the Warlord holds it up (l.501, l.523).
   */
  planted: boolean;
  /**
   * True from the tick the standard topples (a land's signature) to the tick it stands again: no guard
   * glows by it (the smaller damage of l.477 does not hold), and no hit on it counts.
   */
  toppled: boolean;
  /** How long it stands open raising the standard, in seconds; nothing while the standard stands. */
  raiseS: number;
  /**
   * The standard as a target (WarlordSeams.standard): the id of its body, -1 while there is none; the health
   * the role last saw on it; whether it lay when the role last looked.
   */
  standard: number;
  standardHp: number;
  standardLay: boolean;
  /**
   * How many times this fight the role found the standard's body gone while it stood, and made it again
   * (BUILD-33 point 7: "each catch is counted where a test can read it"). The role never takes that body
   * off while the standard stands, so every count is another module's kill that went round the frame's
   * hand for a part. Nothing of the fight reads it: it is for a test and a measure.
   */
  standardCaught: number;
  /** True when what the topple broke off was the loop's opening: the next loop follows the raising. */
  brokeOpening: boolean;
  /** Call to Arms: the entry marks on the ring wall, locked with the tell. */
  marks: { x: number; y: number }[];
  /** The guards this Warlord called that still live: the id of each and its behaviour. */
  guards: { id: number; kind: string }[];
  /** Rallying Roar: how far the gust's front is from the banner; nothing when no gust blows. */
  gust: number;
  /** Rallying Roar: the guards this gust has passed. */
  passed: number[];
  /** The guards the gust hasted, and the tick each haste ends (l.502). */
  hasted: { id: number; until: Tick }[];
  /** The guards hold their attacks and keep their distance before this tick (l.485). */
  guardsHeldUntil: Tick;
  /**
   * The guard whose turn it last was to begin an attack (l.485 "Only one guard attack is allowed at a
   * time"; `turnOf`): its id; null before the first turn.
   */
  guardTurn: number | null;
  /**
   * Call to Arms: the neutral trails the land's signature runs to the entry marks (WarlordSeams.marksOf),
   * from the lock to the tick they end. Null: none. `grounds`: the ids of the fight's grounds that show
   * them (BossFight.grounds; `showTrails`), where the land gave the word of their look and a trail is a
   * shape a ground may lie in; the key absent where none is shown.
   */
  trails: { shapes: HazardShape[]; from: Tick; until: Tick; grounds?: number[] } | null;
  /** The guards whose banner glow a stagger took (Stagger.noGlow), while the stagger's stand lasts. */
  noGlow: number[];
  /**
   * The guards a stagger paused, and the tick each pause ends (Stagger.hold).
   * A LEAVE GIVEN BY NAME (Dec 12, 2026, 10:09 PM MT; the keeper's row O3479): land 2's signature
   * (warlord-la2.ts) writes this one key of the role's bag from its seams `tick`, `called` and `beat`, to
   * stand a guard still at its entry. No other signature writes a key of this bag (beat.ts, BeatSeams.tick).
   */
  paused: { id: number; until: Tick }[];
  /** True from a stagger that asked it (Stagger.noHaste) to the end of the attack that follows it. */
  noHaste: boolean;
  /**
   * Where a beat of the land's signature sends the living guards (Beat.guardsTo): they walk there, deal
   * nothing and begin no attack, from the beat's first tick to the tick the Warlord leaves its beats (a
   * beat that follows at the same joint holds them on). Null: nowhere.
   */
  guardsTo: { x: number; y: number } | null;
  /**
   * The land's placed target (WarlordSeams.clapper): the id of its body, -1 while there is none, and the
   * health the role last saw on it.
   */
  clapper: number;
  clapperHp: number;
  /** Muster Line: where along the row the gap's middle is, from the ring's middle, to the left of the march. */
  gap: number;
  /**
   * The one place of its standard in this fight (WarlordSeams.place), as the land's signature gave it at the
   * fight's start; null for the kit's Warlord.
   */
  place: { x: number; y: number } | null;
  /** The walk to the place before the loop, and the step back after a Reave: the strides it has taken toward its end, in L, whether or not the ground gave way. */
  walked: number;
  /** Where it walks in this phase. */
  goal: { x: number; y: number };
  /** The turn it keeps round a solid prop in its way (role.ts, roundSolids). */
  round: Round;
};

export function warlordOwn(fight: BossFight): WarlordOwn {
  return ownOf<WarlordOwn>(fight, WARLORD_KEY);
}

/**
 * The places of a loop, in order (l.481; the stronger form's Muster Line "slotted after Rallying Roar", l.519).
 * PICK (l.481 writes a rest between every two attacks and l.519 names none for the slotted card): the land's
 * rest follows the Muster Line as it follows the Roar.
 */
function orderOf(own: WarlordOwn): Place[] {
  return own.strong ? ['call', 'roar', 'muster', 'reaveOrCall'] : ['call', 'roar', 'reaveOrCall'];
}

/**
 * The two sides of a Muster Line's aisle, each by its way across the march (`leftOf`): to the march's left,
 * then to its right. The order of the role's two hazards of the card (`own.hazards`). No number of the game.
 */
const MUSTER_SIDES: readonly number[] = [1, -1];

/** The step to the left of a march (y grows down the screen): the aim turned a quarter against the clock. */
function leftOf(aim: number): Vec {
  const u = unitOf(aim);
  return { x: u.y, y: -u.x };
}

/** The look of one of the land's guards: the catalogue's id of its body, and that body's radius. */
interface GuardLook {
  body: DataId;
  radius: number;
}

/** The first id a ground is given, and the step to the next (ids of a list, no number of the game). */
const FIRST_ID = 0;
const NEXT_ID = 1;

/** True for the contract's four first shapes (Shape), in which alone a ground may lie (FightGround.shape). */
function groundShape(shape: HazardShape): shape is Shape {
  return shape.kind === 'circle' || shape.kind === 'capsule' || shape.kind === 'sector' || shape.kind === 'ring';
}

/**
 * The trails of a call, shown (the mapper's row O2238; the contract's BossFight.grounds, FightGround): where
 * the land's signature gave the word of their look (WarlordSeams.marksOf's `ground`), each trail joins the
 * fight's grounds under that word from the lock's tick (`since`) to the tick the trails end (`until`), a
 * copy of its shape, so that the picture may read it; the ids stand in the bag (`trails.grounds`). The
 * grounds hurt nobody and no rule reads them (LA4-scorched-wastes.md l.160 "never deals damage from the sand
 * trails"). Nothing where the land gave no word, and nothing for trails that would end on the tick they
 * begin (a ground stands "only while `until` is ahead of the world's tick").
 * PICK (FightGround: "no two grounds of one list say the same" id, "a whole number its owner gives", names
 * no way two owners of one list keep apart): each trail takes the lowest id that no ground of the list says
 * on the lock's tick, and keeps it while it stands; a ground a signature shows beside them keeps its own.
 * PICK (FightGround.shape is one of the four first shapes; a trail may be any shape of the contract, row
 * O895): a trail that is a box or a holed shape is shown by no ground and stays in the bag alone.
 */
function showTrails(fight: BossFight, own: WarlordOwn, kind: string | undefined, tick: Tick): void {
  const trails = own.trails;
  if (!trails || kind === undefined || kind === '' || trails.until <= tick) return;
  const ids: number[] = [];
  let id = FIRST_ID;
  for (const shape of trails.shapes) {
    if (!groundShape(shape)) continue;
    while (groundAt(fight, id) !== undefined) id += NEXT_ID;
    showGround(fight, { id, kind, shape: { ...shape }, since: trails.from, until: trails.until });
    ids.push(id);
  }
  if (ids.length > 0) trails.grounds = ids;
}

/**
 * The trails are over or given up: out of the bag, and their grounds out of the fight's list in the same
 * step (FightGround: "its owner takes it out in its own step of the tick `until`, ... and at once where the
 * fight gives it up (a Rise again, the death, the fight's end)"). Nothing where none stand.
 */
function dropTrails(fight: BossFight, own: WarlordOwn): void {
  for (const id of own.trails?.grounds ?? []) hideGround(fight, id);
  own.trails = null;
}

const lookCache = new WeakMap<SimData, Map<number, GuardLook[]>>();

/**
 * The looks of a land's guards, in the order of the guards' behaviours (GUARDS): the land's regular body of
 * each, as a helper of that behaviour is found (index.ts, helperOn: the roster's body of the behaviour, the
 * catalogue's id by its shown name), with the body radius of its health class (the settings
 * enemy_<class>_body_radius_L, as src/sim/enemies/bodies.ts reads a regular's). A behaviour of which the
 * land has no body, or whose class the data gives no radius, is left out. Read once for a data set and a
 * land; no part of the hashed state.
 */
function guardLooks(data: SimData, land: number): GuardLook[] {
  let byLand = lookCache.get(data);
  if (!byLand) {
    byLand = new Map();
    lookCache.set(data, byLand);
  }
  const kept = byLand.get(land);
  if (kept) return kept;
  const roster = data.tables.rosters.find((l) => l.number === land);
  const looks: GuardLook[] = [];
  for (const behaviour of GUARDS) {
    const body = roster?.bodies.find((b) => b.fields['Behaviour']?.raw === behaviour);
    const size = body?.fields['Stats']?.classes?.['health']?.class;
    const radius = size ? namedOrNull(data, `enemy_${size.toLowerCase()}_body_radius_L`) : null;
    if (!body || radius === null) continue;
    looks.push({ body: bodyIdOf(data, land, body.name), radius });
  }
  byLand.set(land, looks);
  return looks;
}

/** Share the actual call order with the Herald's wall preview. */
function nextGuard(kit: WarlordKit, guards: readonly { kind: string }[], none: Set<string>): string | null {
  let kind: string | null = null;
  let fewest = kit.perGuard;
  for (const g of kit.guards) {
    const have = guards.filter((x) => x.kind === g).length;
    if (!none.has(g) && have < fewest) {
      kind = g;
      fewest = have;
    }
  }
  return kind;
}

/** Project W1 from its original locks, never from yesterday's shifted points.
 * Reserve platform seats before counting ground guards. A guard dying during
 * the tell frees the next slot; moving near a mark can shift its entry. */
export function showGuardEntries(state: State, ctx: Ctx, fight: BossFight,
  arrival: (kind: string, mark: Vec) => Vec | null, reserved = 0): void {
  const own = warlordOwn(fight);
  if (own.phase !== 'tell' || own.attack !== 'call' || !own.marks.length) return;
  const kit = warlordKit(ctx.data, state.meta.level.land);
  const room = Math.min(kit.call.guards, kit.helperCap - reserved - liveHelpers(state));
  const guards: { kind: string }[] = own.guards.slice();
  const none = new Set<string>();
  const points: Vec[] = [];
  for (const mark of own.marks) {
    while (points.length < room) {
      const kind = nextGuard(kit, guards, none);
      if (!kind) break;
      const p = arrival(kind, mark);
      if (!p) { none.add(kind); continue; }
      points.push(p);
      guards.push({ kind });
      break;
    }
    if (points.length >= room) break;
  }
  tellEntryMarks(fight, points, own.from, own.until);
}

/** The helpers alive in the ring: the cap counts them all (l.107). */
function liveHelpers(state: State): number {
  let live = 0;
  for (const e of state.enemies) if (e.form === 'helper' && !e.gone) live += 1;
  return live;
}

/** The Warlord, on the frame's hand. */
export function warlord(frame: Frame, signs: readonly Signature<WarlordSeams>[] = []): Role<WarlordKit> {
  function kitFor(state: State, ctx: Ctx): WarlordKit {
    return warlordKit(ctx.data, state.meta.level.land);
  }

  /** The seams of the land's signature; null in a land whose signature was not handed in. */
  function seamsFor(state: State): WarlordSeams | null {
    return seamsOf(signs, 'Warlord', state.meta.level.land);
  }

  /** The bag forgets the guards that fell and the hastes that ran out. */
  function tidy(state: State, fight: BossFight, own: WarlordOwn): void {
    const tick = state.clock.tick;
    const alive = (id: number): boolean => state.enemies.some((e) => e.id === id && !e.gone);
    if (own.guards.some((g) => !alive(g.id))) own.guards = own.guards.filter((g) => alive(g.id));
    if (own.hasted.some((h) => tick >= h.until || !alive(h.id))) own.hasted = own.hasted.filter((h) => tick < h.until && alive(h.id));
    if (own.paused.some((h) => tick >= h.until || !alive(h.id))) own.paused = own.paused.filter((h) => tick < h.until && alive(h.id));
    if (own.noGlow.some((id) => !alive(id))) own.noGlow = own.noGlow.filter(alive);
    if (own.trails && tick >= own.trails.until) dropTrails(fight, own);
  }

  function spendAll(state: State, own: WarlordOwn): void {
    for (const h of state.hazards) if (own.hazards.includes(h.id)) h.phase = 'spent';
    own.hazards = [];
  }

  /**
   * Where the standard's foot goes into the ground: where the Warlord stands (l.491, l.503, l.525); for a
   * Warlord with a place of its standard, that place (addendum 014, rule 9: "its place is the standard's
   * place: at each Call to Arms, after the Rallying Roar and after the Muster Line").
   * PICK (addendum 014, rule 9, names those three plantings; the role plants a held-up banner at two more, a stagger that
   * cuts a Roar or a Muster Line and a Rise again): the place there too, by the rule's first words, "The
   * role's banner is this standard, and its place is the standard's place".
   */
  function plantAt(own: WarlordOwn, body: Enemy): { x: number; y: number } {
    const at = own.place ?? body.pos;
    return { x: at.x, y: at.y };
  }

  function phase(state: State, ctx: Ctx, own: WarlordOwn, name: WarlordPhase, seconds: number): void {
    own.phase = name;
    own.from = state.clock.tick;
    own.until = state.clock.tick + ctx.ticks(seconds);
  }

  /** A tell begins: its clock, and the guards' hold for as long as it lasts (l.485). */
  function tell(state: State, ctx: Ctx, own: WarlordOwn, attack: WarlordAttack, tellS: number): Tick {
    own.attack = attack;
    own.played[attack] = (own.played[attack] ?? 0) + 1;
    own.last = attack;
    // The banner is planted in the Call to Arms (l.491) and held up through the Roar and the Muster Line,
    // until each plants it again (l.503, l.525).
    if (attack === 'call') own.planted = true;
    else if (attack === 'roar' || attack === 'muster') own.planted = false;
    // "cancels the upcoming W2 haste if queued next" (LA4 l.158): only the Roar that follows the stagger.
    if (attack !== 'roar') own.noHaste = false;
    phase(state, ctx, own, 'tell', tellS);
    own.guardsHeldUntil = own.until;
    return own.until;
  }

  // -------------------------------------------------------------------------------------------------
  // The tells

  /**
   * Card W1, Call to Arms (l.487 to l.495), the Warlord's plain attack: it plants the standard, and entry
   * marks stand at the card's count of points of the ring wall. Skipped if the guard cap is full (l.489):
   * `skipped` says what then, the rest in the place of a plain attack (l.145) or what follows the card.
   * PICK (l.490 "at four points of the ring, at least 2 L from the rider" names no places; the frame's pick
   * for card G1 on l.628): evenly round the ring wall, the first half a step round from the line from the
   * ring's middle to the rider, so that he stands as far from the two nearest as he can; a mark nearer him
   * than the card's length is left out. A mark on whose point a guard cannot stand is told beside it on the
   * wall, or left out (entryMarks). No mark lies under the Warlord or under his standard's foot (the keeper's
   * row O2935): the four are turned together by the least turn that clears the two (entryMarks).
   */
  function startCall(state: State, ctx: Ctx, fight: BossFight, body: Enemy, skipped: () => void): void {
    const kit = kitFor(state, ctx);
    const own = warlordOwn(fight);
    if (liveHelpers(state) >= capFor(state, ctx, fight, body)) return skipped();
    const rider = state.rider.pos;
    const c = kit.call;
    own.aim = angleTo(body.pos, rider, own.aim);
    // "it plants the standard's foot in the ground" (l.491): the banner stands where the Warlord stands, or
    // on the one place of its standard (plantAt).
    own.banner = plantAt(own, body);
    own.marks = entryMarks(state, ctx, fight, kit, own.aim, [body.pos, own.banner]);
    let tellS = tellSeconds(ctx.data, own, c.tellS);
    dropTrails(fight, own);
    const land = seamsFor(state)?.marksOf?.(state, ctx, fight, body) ?? null;
    if (land) {
      const ring = fight.ring!;
      own.marks = [];
      for (const m of land.marks) {
        const out = dist(m, ring);
        const mark = out > ring.r && out > 0
          ? { x: ring.x + ((m.x - ring.x) / out) * ring.r + 0, y: ring.y + ((m.y - ring.y) / out) * ring.r + 0 }
          : { x: m.x + 0, y: m.y + 0 };
        if (dist(mark, rider) >= c.clearL) own.marks.push(mark);
      }
      // PICK (LA4-scorched-wastes.md l.157 "trails race inward from the ring wall for `sandkhan.fork_trail_s`
      // ... to two entry marks", l.159 "Read the V-fork sand ripples before the guards arrive", name no order
      // of the trails' end and the call's own tell): the guards step out no sooner than the trails end; the
      // call's tell lasts the longer of its own time and the trails'.
      if (land.trailS > tellS) tellS = land.trailS;
      const from = state.clock.tick;
      own.trails = { shapes: land.neutral, from, until: from + ctx.ticks(land.trailS) };
      showTrails(fight, own, land.ground, from);
    }
    tell(state, ctx, own, 'call', tellS);
    // T49: the call's entry marks in the contract's word, the kit's or the land's, from this tick, the tick
    // its tell starts, to the tick the tell ends and the guards step in (role.ts, tellEntryMarks; `move`
    // keeps the key and takes it off). A call with no mark at all writes none.
    tellEntryMarks(fight, own.marks, own.from, own.until);
  }

  /**
   * The cap of its guards: the role's cap of helpers (l.107), less those of the cap that the land's
   * signature keeps for itself and that are no body among the enemies (WarlordSeams.riders).
   */
  function capFor(state: State, ctx: Ctx, fight: BossFight, body: Enemy): number {
    const riders = seamsFor(state)?.riders?.(state, ctx, fight, body) ?? 0;
    return Math.max(0, kitFor(state, ctx).helperCap - Math.max(0, riders));
  }

  /**
   * The entry marks of a Call to Arms, as its pick lays them (startCall), each where a guard can stand.
   * The fault this cures (the keeper's row O2753): only the rider's clearance was asked of a mark, so one
   * was told on a solid of the field, and the guard was born at the field's nearest free place beside the
   * mark that was told (src/sim/enemies/index.ts, spawn; the field's freePlace).
   * PICK (ENEMIES-bosses.md l.490 "at four points of the ring, at least 2 L from the rider" and l.108
   * "Helpers enter ... on an entry mark" name no rule for a solid that stands on such a point;
   * ENEMIES-behaviours.md l.29 "Skip blocked or unsafe points"; the frame's own walk for the boss's entry,
   * index.ts, entryPlace): a mark whose point is no free place for the land's largest guard is tried round
   * the wall from its point, a guard's radius of wall at a step, to the one side and the other by turns,
   * and stands at the first point that is free and no nearer the rider than the card's length. It leaves
   * its own share of the wall at no step, and stays a step short of the share's end, so that two marks
   * never stand nearer than two guards side by side. With no such point in its share the mark is left out
   * (l.29). A mark nearer the rider than the card's length on its own point is left out as before, with no
   * walk. A field that answers no freePlace, or a land with no guard of a radius, has no solid to answer
   * for: the marks stand on their points.
   *
   * NO MARK UNDER THE WARLORD OR UNDER HIS STANDARD'S FOOT (the keeper's row O2935, found by the giants'
   * painter; the lead's bb52 and bb53 of Dec 10, 2026: "a fault, not the card"). The fault: the four were
   * laid from the rider's bearing alone, so a mark lay under the Warlord and his standard where he stands
   * by the wall, where no player reads it, and a guard was born inside his body.
   * PICK (the bosses' builder's, yes by the lead's bb53 as a working pick; ENEMIES-bosses.md l.490 "at four
   * points of the ring, at least 2 L from the rider" names no other body the points keep clear of; l.491
   * "it plants the standard's foot in the ground"; l.492 "the guards step in at the marks"; l.495 "their
   * entry marks give 1.0 s of warning", which a mark under him does not give; boss-cards/
   * LA1-borderland-keep.md l.134, l.142, where he stands at the stakes): the four marks stay even and are
   * turned together round the wall by the least turn that leaves each at least the card's own length
   * (l.490, `kit.call.clearL`) from each place of `keep`, his feet and the foot of his planted standard;
   * of two turns of one size, the one to the side the bearing grows to. Where the old laying is clear the
   * turn is none, and not a bit of it moves. A mark nearer the rider than the card's length is left out
   * as before, after the turn; the walk off a solid tries no point nearer a kept place than that length.
   * Should no turn clear them (a ring so small that the kept places leave no even laying: none of the
   * data), the four are not turned, and a mark nearer a kept place than the length is left out (l.29).
   * The least turn is also the kindest to the rider: the old laying sets the two nearest marks half a
   * share from his bearing, as far as they can stand, and a turn brings the nearest that much of a bearing
   * nearer him; so where the least turn leaves a mark nearer him than the length, every turn that clears
   * the kept places does, and no other turn is tried for his sake.
   * The land's own marks (seams, marksOf) are not turned; a caller that names no place to keep clear of
   * has the old laying. The seam `helpers`, where no call has laid the marks, names his feet, and his
   * standard's foot where it stands planted. To undo: `turn` below is always none, and no point is asked
   * for `apart`.
   */
  function entryMarks(state: State, ctx: Ctx, fight: BossFight, kit: WarlordKit, aim: number, keep: readonly Vec[] = []): { x: number; y: number }[] {
    const rider = state.rider.pos;
    const ring = fight.ring!;
    const from = angleTo(ring, rider, aim);
    const share = TAU / kit.call.marks;
    const free = ctx.modules.field.freePlace;
    let bodyR = 0;
    for (const look of guardLooks(ctx.data, state.meta.level.land)) if (look.radius > bodyR) bodyR = look.radius;
    const at = (a: number): { x: number; y: number } => {
      const u = unitOf(a);
      return { x: ring.x + u.x * ring.r, y: ring.y + u.y * ring.r };
    };
    const stands = (p: Vec): boolean => {
      if (!free || bodyR <= 0) return true;
      const to = free(state, ctx, p, bodyR);
      return to.x === p.x && to.y === p.y;
    };
    // The places the marks keep clear of (O2935), each once: his feet and his standard's foot are one place
    // wherever he plants it where he stands.
    const kept: Vec[] = [];
    for (const q of keep) if (!kept.some((p) => p.x === q.x && p.y === q.y)) kept.push(q);
    const apart = (p: Vec): boolean => kept.every((q) => dist(p, q) >= kit.call.clearL);
    // The mark's own point, in the words it was always laid by (not a bit of a ride moves where none is covered).
    const pointOf = (k: number): number => from + ((k + 1 / 2) * TAU) / kit.call.marks;
    // True where the four, turned so, stand clear of every kept place. A turn that is made to set one mark
    // at just the length from one place names the two (`onK`, `onQ`): that pair is not measured again, so
    // that the last bit of the arithmetic cannot call it too near.
    const clears = (by: number, onK: number, onQ: number): boolean => {
      for (let k = 0; k < kit.call.marks; k++) {
        const p = at(pointOf(k) + by);
        for (let q = 0; q < kept.length; q++) {
          if (k === onK && q === onQ) continue;
          if (dist(p, kept[q]!) < kit.call.clearL) return false;
        }
      }
      return true;
    };
    let turn = 0;
    let turned = clears(0, -1, -1);
    if (!turned) {
      let best: number | null = null;
      for (let q = 0; q < kept.length; q++) {
        // The two points of the wall at just the length from this place: where the wall's circle and the
        // circle of that length about the place meet. None where the wall is clear of it or within it all round.
        const out = dist(kept[q]!, ring);
        if (!(out > 0)) continue;
        const along = (ring.r * ring.r - kit.call.clearL * kit.call.clearL + out * out) / (2 * out);
        const aside = ring.r * ring.r - along * along;
        if (aside < 0) continue;
        const ux = (kept[q]!.x - ring.x) / out;
        const uy = (kept[q]!.y - ring.y) / out;
        const half = Math.sqrt(aside);
        for (const way of [1, -1]) {
          const edge = { x: ring.x + ux * along - way * uy * half, y: ring.y + uy * along + way * ux * half };
          // The mark nearest that point of the wall, and the turn that sets it there: half a share at the most.
          const off = angleTo(ring, edge, from) - pointOf(0);
          const nearest = Math.round(off / share);
          const by = off - nearest * share;
          const onK = ((nearest % kit.call.marks) + kit.call.marks) % kit.call.marks;
          if (!clears(by, onK, q)) continue;
          if (best === null || Math.abs(by) < Math.abs(best) || (Math.abs(by) === Math.abs(best) && by > best)) best = by;
        }
      }
      if (best !== null) {
        turn = best;
        turned = true;
      }
    }
    const marks: { x: number; y: number }[] = [];
    for (let k = 0; k < kit.call.marks; k++) {
      const point = pointOf(k) + turn;
      const mark = at(point);
      if (dist(mark, rider) < kit.call.clearL) continue;
      // No turn clears the kept places: a mark too near one is left out (the pick above).
      if (!turned && !apart(mark)) continue;
      if (stands(mark)) {
        marks.push(mark);
        continue;
      }
      const step = bodyR / ring.r;
      let found: { x: number; y: number } | null = null;
      for (let n = 1; found === null && (n + 1) * step <= share / 2; n++) {
        for (const way of [n, -n]) {
          const p = at(point + way * step);
          if (dist(p, rider) >= kit.call.clearL && apart(p) && stands(p)) {
            found = p;
            break;
          }
        }
      }
      if (found) marks.push(found);
    }
    return marks;
  }

  /** The land's rest (l.481). The joint `rest` is asked first. */
  function restNow(state: State, ctx: Ctx, fight: BossFight, body: Enemy): void {
    const own = warlordOwn(fight);
    own.attack = '';
    if (bt.joint(state, ctx, fight, body, 'rest')) return;
    phase(state, ctx, own, 'rest', kitFor(state, ctx).restS);
  }

  // -------------------------------------------------------------------------------------------------
  // The signature's beats and stands (beat.ts)

  /**
   * The Warlord's words of its loop, as a joint names them: an attack by its name (`call`, `roar`, `reave`,
   * `muster`), `rest`, `opening`.
   */
  const bt = beats({
    frame,
    bag: warlordOwn,
    seams: seamsFor,
    round: (fight) => warlordOwn(fight).round,
    go(state, ctx, fight, body, next, instead) {
      const own = warlordOwn(fight);
      if (own.staggered) {
        // The standard a stagger laid down stands again.
        own.staggered = false;
        own.toppled = false;
      }
      // The glow a stagger took is the guards' again when its stand is over.
      if (own.noGlow.length > 0) own.noGlow = [];
      switch (next) {
        case 'rest':
          if (!instead) return restNow(state, ctx, fight, body);
          return beginStep(state, ctx, fight, body, own.step + 1);
        case 'opening':
          if (!instead) return beginStep(state, ctx, fight, body, orderOf(own).length);
          own.loop += 1;
          bt.fresh(fight);
          return beginStep(state, ctx, fight, body, 0);
        default:
          // An attack, by its name.
          if (!instead) return beginStep(state, ctx, fight, body, Math.max(0, own.step));
          return after(state, ctx, fight, body);
      }
    },
    cut(state, ctx, fight, body) {
      const own = warlordOwn(fight);
      const tick = state.clock.tick;
      const word = own.phase === 'opening' ? 'opening' : own.phase === 'rest' || own.attack === '' ? 'rest' : own.attack;
      // "A call or roar whose mark is not yet live is cleared" (LA7 l.166).
      spendAll(state, own);
      if (own.phase === 'tell') {
        own.marks = [];
        dropTrails(fight, own);
      }
      own.gust = 0;
      own.passed = [];
      own.guardsHeldUntil = tick;
      // A banner held up (the Roar, the Muster Line) stands planted where the Warlord stands.
      if (!own.planted && own.phase !== 'start') {
        own.banner = plantAt(own, body);
        own.planted = true;
      }
      if (fight.open) setOpen(state, ctx, fight, false, tick);
      return word;
    },
    busy(_state, fight) {
      const own = warlordOwn(fight);
      // PICK (kit/addenda/014-the-hierarchs-standard.md, rule 5, "Its loop starts on the tick it stands on
      // the place", names no beat and no stand of a land's signature on the walk): none breaks the walk; a
      // hit its signature answers on the walk waits, as in a tell, and is played on the tick it stands on
      // the place.
      return own.phase === 'start' || own.phase === 'toPlace' || own.phase === 'tell' || own.phase === 'strike' || own.phase === 'toBanner' || own.phase === 'raise';
    },
    // To a stand's place it runs, as it runs to its standard.
    stride: (state, ctx, _fight, body) => (kitFor(state, ctx).runLs * body.slowMult) / ctx.data.stepHz,
    plain(state, ctx, fight, body, next) {
      if (next === 'rest' || next === 'opening') return false;
      plainInstead(state, ctx, fight, body);
      return true;
    },
    helpers(state, ctx, fight, body, behaviour, count, at) {
      const kit = kitFor(state, ctx);
      const own = warlordOwn(fight);
      let room = Math.min(count, capFor(state, ctx, fight, body) - liveHelpers(state));
      // The role's own marks: those of its last Call to Arms, or, before the first, as that card lays them:
      // clear of his feet and of his standard's foot where it stands planted (O2935, entryMarks; the boss
      // roles' builder's word of Dec 10, 2026, 10:09 PM MT). A standard not planted yet stands nowhere.
      const marks = at ?? (own.marks.length > 0 ? own.marks : entryMarks(state, ctx, fight, kit, own.aim, own.planted ? [body.pos, own.banner] : [body.pos]));
      for (const mark of marks) {
        if (room <= 0) break;
        const guard = frame.helper(state, ctx, fight, behaviour, mark);
        if (!guard) continue;
        own.guards.push({ id: guard.id, kind: behaviour });
        room -= 1;
      }
    },
  });

  /** The plain attack in the place of an attack with no way out (l.144), or the rest if the cap is full (l.145). */
  function plainInstead(state: State, ctx: Ctx, fight: BossFight, body: Enemy): void {
    startCall(state, ctx, fight, body, () => restNow(state, ctx, fight, body));
  }

  /**
   * Up to the card's count of guards step in at the marks, no more than the cap leaves room for (l.492,
   * l.107).
   * "One of each kind comes before a second of any, in the order Swarmer, Pack Flanker, Heavy" (l.105): each
   * mark in turn takes the guard this Warlord has the fewest of, the first of that order among equals, and
   * none of a kind beyond its share of the cap.
   */
  function callGuards(state: State, ctx: Ctx, fight: BossFight, body: Enemy): void {
    const kit = kitFor(state, ctx);
    const own = warlordOwn(fight);
    let room = Math.min(kit.call.guards, capFor(state, ctx, fight, body) - liveHelpers(state));
    const none = new Set<string>();
    const seams = seamsFor(state);
    for (let nth = 0; nth < own.marks.length; nth++) {
      const mark = own.marks[nth]!;
      // The land's signature may name who steps out at this mark (WarlordSeams.guardAt): asked only where a
      // guard can still be born. Its word is the whole word for the mark: born or not, the rule adds none.
      const named = room > 0 ? (seams?.guardAt?.(state, ctx, fight, body, { x: mark.x, y: mark.y }, nth) ?? null) : null;
      if (named !== null) {
        const guard = frame.helper(state, ctx, fight, named, mark);
        if (guard) {
          own.guards.push({ id: guard.id, kind: named });
          room -= 1;
        }
        continue;
      }
      while (room > 0) {
        const kind = nextGuard(kit, own.guards, none);
        if (kind === null) return;
        const guard = frame.helper(state, ctx, fight, kind, mark);
        if (guard) {
          own.guards.push({ id: guard.id, kind });
          room -= 1;
          break;
        }
        // The land has no body of this behaviour, or no place was free: the next kind is tried at this mark.
        none.add(kind);
      }
    }
  }

  /**
   * Card W2, Rallying Roar (l.497 to l.505): nothing is drawn on the floor in its wind-up; on release a gust
   * that never hurts the knight spreads from the banner. No way-out check: it lays no danger.
   */
  function startRoar(state: State, ctx: Ctx, fight: BossFight, body: Enemy): void {
    const kit = kitFor(state, ctx);
    const own = warlordOwn(fight);
    own.aim = angleTo(body.pos, state.rider.pos, own.aim);
    own.gust = 0;
    own.passed = [];
    tell(state, ctx, own, 'roar', tellSeconds(ctx.data, own, kit.roar.tellS));
  }

  /**
   * Card W3, Scimitar Reave (l.507 to l.515): a cone in front of the Warlord, from the front edge of its body
   * (l.153), locked on the rider at the first moment of the tell.
   */
  function startReave(state: State, ctx: Ctx, fight: BossFight, body: Enemy): void {
    const kit = kitFor(state, ctx);
    const own = warlordOwn(fight);
    const rider = state.rider.pos;
    const r = kit.reave;
    const aim = angleTo(body.pos, rider, own.aim);
    const u = unitOf(aim);
    const tellS = tellSeconds(ctx.data, own, r.tellS);
    const mark: Shape = {
      kind: 'sector', x: body.pos.x + u.x * body.hurtRadius, y: body.pos.y + u.y * body.hurtRadius,
      rInner: 0, rOuter: r.reachL, dir: aim, halfAngle: r.halfAngle,
    };
    // The way-out check (LR29; l.144): no place clear of the cone in reach, and the plain attack is played.
    if (!frame.wayOut(state, ctx, fight, rider, tellS, [mark])) return plainInstead(state, ctx, fight, body);
    own.aim = aim;
    const liveAt = tell(state, ctx, own, 'reave', tellS);
    const hazard = addHazard(state, {
      ownerId: body.id, owner: 'boss', attack: r.name, class: r.class, phase: 'tell', shape: mark,
      liveAt, endAt: liveAt + Math.max(1, ctx.ticks(r.strikeS)), once: false, raw: frame.raw(state, ctx, r.class), own: {},
    });
    own.hazards = [hazard.id];
  }

  /** A point of the ring by its place along the march and along the row (to the left of the march). */
  function ringPoint(fight: BossFight, aim: number, along: number, across: number): Vec {
    const ring = fight.ring!;
    const u = unitOf(aim);
    const l = leftOf(aim);
    return { x: ring.x + u.x * along + l.x * across, y: ring.y + u.y * along + l.y * across };
  }

  /**
   * The Muster Line's mark for a gap (l.522): the ring's floor from the start wall to the far wall on both
   * sides of one clear aisle, the gap's path. Each side is a lane along the march whose near edge is the
   * aisle's edge and whose far edge lies beyond the ring wall, where the mark is drawn only up to the wall
   * (l.154).
   */
  function sidesOf(fight: BossFight, kit: WarlordKit, aim: number, gap: number): Shape[] {
    const ring = fight.ring!;
    // Wide enough to reach the wall from any aisle a rider inside the ring can be given.
    const half = ring.r + kit.muster.offsetL + kit.muster.gapL;
    return MUSTER_SIDES.map((side) => {
      const across = gap + side * (kit.muster.gapL / 2 + half);
      const a = ringPoint(fight, aim, -ring.r, across);
      const b = ringPoint(fight, aim, ring.r, across);
      return { kind: 'capsule' as const, x0: a.x, y0: a.y, x1: b.x, y1: b.y, r: half };
    });
  }

  /**
   * The row along the march from the ring's middle, the march's front that far along it: from its back
   * (`from`), the card's depth behind its front, to its front (`to`) (l.522 "1.2 L deep from front to back";
   * l.524). The row stands whole at the start wall from the strike's first step, the card's depth inside
   * that wall, while the march's front would have come there, and marches from then on (l.522 "form side by
   * side in one straight row along the wall behind the Warlord"; the lead's ruling of Dec 8, 2026, 6:12 AM
   * MT, (a): "the row whole at the start wall from the strike's first step, standing while its front would
   * have come there, then marching; the march's length and every later step as now"). Before the ruling the
   * row grew out of the start wall, as deep as its front had gone, while its guards stood before it on the
   * line they had formed on: a guard a rider could stand on unhurt (tests/sim/boss/warlord-muster-row.test.ts).
   */
  function rowReach(fight: BossFight, kit: WarlordKit, front: number): { from: number; to: number } {
    const ring = fight.ring!;
    // No nearer the start wall than the row's depth inside it, and no farther than the far wall.
    const to = Math.min(Math.max(front, kit.muster.deepL - ring.r, -ring.r), ring.r);
    return { from: Math.min(Math.max(to - kit.muster.deepL, -ring.r), to), to };
  }

  /**
   * One side's mark for the paint (contract 3, H7; the lead's ruling of Dec 6, 2026, 1:23 PM MT, O790 (C)
   * and (B): "the floor AHEAD of the row stays marked while the row marches and clears behind it", "you
   * give each side its mark for the paint, the box from wall to wall along the march and from the edge of
   * the aisle to the wall"). A Stampede band's (l.522 "Tell: Stampede band, way B (FX6-5), over the row's
   * whole path (LR105)"), a box along the march, its start at the start wall's side so that its fill sweeps
   * the march's way (LR105 "Way B: the fill sweeps from the start wall to the far wall"): along the march
   * from `back` to the far wall, across it from the aisle's edge to the wall on this side, and no farther
   * than the wall on the other (a side that holds the whole ring, the aisle beyond the far wall). The box's
   * four corners lie beyond the round wall: the cut of a mark at a ring's wall (l.154) is the picture's.
   * `back` is the start wall in the tell and the row's back in the strike (l.524 "Behind the row the mark
   * clears as the row passes").
   * PICK (l.524 says that the mark clears behind the row and not who clears it; the dive's lane of
   * skylord.ts, laneMark, stands whole and leaves the clearing to the picture, which keeps a lane from the
   * back of what hurts OR of the body that owns the hazard, whichever is farther back, src/scenes/level/
   * footprint.ts, keptLane: right for a body that runs its own lane, and the Warlord runs no row, he stands
   * near the start wall on one side's floor, so that side would stay marked behind the row): the role
   * draws the box in itself, tick by tick, so what the mark says is the floor still to be struck and the
   * floor being struck, whoever reads it. To undo: `back` is the start wall on every tick (the caller in
   * the strike), and the clearing is the picture's.
   * PICK (l.522, LR105 name no mark for a side with no floor, the aisle's edge at or beyond the wall on that
   * side): that side says no mark at all (`none`), its box without width on the wall's line; its row is a
   * point without size (rowOf). To undo: the kind is a Stampede band's whatever the width.
   */
  function sideMark(fight: BossFight, kit: WarlordKit, aim: number, gap: number, side: number, back: number, from: Tick): HazardMark {
    const ring = fight.ring!;
    // Across the march, counted outward on this side: from the aisle's edge, no nearer than the other
    // wall, to this wall.
    const wide = Math.max(0, ring.r - Math.max(side * gap + kit.muster.gapL / 2, -ring.r));
    const across = side * (ring.r - wide / 2);
    const a = ringPoint(fight, aim, back, across);
    const b = ringPoint(fight, aim, ring.r, across);
    return { kind: wide > 0 ? 'stampede' : 'none', shape: laneBox({ x0: a.x, y0: a.y, x1: b.x, y1: b.y, length: ring.r - back }, wide), from };
  }

  /**
   * The row on one side of the gap, the march's front that far along it: a band the card's depth deep from
   * the aisle's edge to the ring's wall (l.522 "reaches from wall to wall of the ring wherever it stands",
   * l.524 "The row hurts (Hit) along its whole length, between the guards as well as on them; the gap does
   * not", "where the round wall cuts the row short, those beyond the wall do not show").
   * A BOX ACROSS THE MARCH (the contract's BoxShape, H1; the keeper's row O2045; the lead's order br196 of
   * Dec 11, 2026, 7:54 AM MT: "the Muster row is laid as a box from the aisle's edge to the wall"): its
   * middle line is the row's, its half width half the row's depth, its first end on the aisle's edge and
   * its second the wall's, so its half-length vector points out of the gap. Its end at the aisle is square
   * and lies on the aisle's edge: the row hurts into its corners there, and no part of it reaches into the
   * gap. Until this order the row was a STAND-IN, a capsule across the march (the pick of BUILD-36 1 (e),
   * "no reader takes a box yet", gone since Contract 3B; the lead's ruling of Dec 8, 2026, 6:12 AM MT, (b),
   * set its far tip on the wall on the row's middle line): its round ends spared the row's corners at the
   * aisle's edge and at the wall, a side whose floor on the middle line was shorter than the row is deep
   * was a disc, and a side with floor on the row's inner line and none on its middle line was no row
   * (tests/sim/boss/warlord-muster-row.test.ts, clause 6).
   * PICK (l.522, l.524 and the order name no end of a box at a ROUND wall): the far end lies on the wall on
   * the row's line nearest the ring's middle, where its floor between the walls is longest (`widest`): the
   * shortest box that holds the row's whole floor. So one far corner lies on the round wall and the rest of
   * that end beyond it, where no body stands; inside the wall the box is the row's strip and nothing more
   * (BUILD-36, one), and the cut at the wall is the picture's (l.154), as the mark's. To undo: `b` below
   * the ring's radius out, where the side's printed mark ends (sideMark), the row that mark's box cut to
   * the row's depth.
   * PICK (l.522, l.524 name no shape of a side with no floor; a box with no length has no way across, the
   * contract's "unit normal of (hx, hy)"): where the aisle's edge lies at or beyond the wall on every line
   * of the row, the side has no floor on that tick and is, as before the order, a point without size on
   * that edge on the row's middle line, which is no floor. To undo: a box of no length there.
   */
  function rowOf(fight: BossFight, kit: WarlordKit, aim: number, gap: number, side: number, front: number): HazardShape {
    const ring = fight.ring!;
    // Along the march from the ring's middle: the band from its back to its front.
    const { from, to } = rowReach(fight, kit, front);
    const half = (to - from) / 2;
    const along = to - half;
    // Across the march, counted outward on this side: the aisle's edge.
    const aisle = side * gap + kit.muster.gapL / 2;
    // The wall on the row's line nearest the ring's middle, where its floor between the walls is longest.
    const inner = Math.min(Math.max(0, from), to);
    const widest = Math.sqrt(Math.max(0, ring.r * ring.r - inner * inner));
    if (half <= 0 || aisle >= widest) {
      // No floor on any line of the row: a point without size on the aisle's edge.
      const at = ringPoint(fight, aim, along, side * aisle);
      return { kind: 'capsule', x0: at.x + 0, y0: at.y + 0, x1: at.x + 0, y1: at.y + 0, r: 0 };
    }
    // From the aisle's edge, no nearer than the other wall on that line (a side that holds the whole ring,
    // the aisle beyond the far wall: from wall to wall), to this wall on it.
    const a = ringPoint(fight, aim, along, side * Math.max(aisle, -widest));
    const b = ringPoint(fight, aim, along, side * widest);
    return shapeBox(a.x + 0, a.y + 0, b.x + 0, b.y + 0, half);
  }

  /**
   * The figures of one side of the row that show on a tick, the row's front that far along the march
   * (O1774; the contract's key Hazard.figures, the lead's yes of Dec 6, 2026, 3:19 PM MT to the scene
   * builder's muster row; l.522 "Six spectral guards form side by side in one straight row along the wall
   * behind the Warlord, at right angles to the march", l.524 "the row of six spectral guards in the land's
   * guard looks", "The guards stand evenly spaced outside the gap ...; where the round wall cuts the row
   * short, those beyond the wall do not show. ... They are a formation effect, not helpers, and they do not
   * count toward the cap"). In their order from the aisle outward. For the picture alone: no rule reads it,
   * no helper is called, what hurts is the hazard's shape (rowOf) as before.
   * PICK (l.522, l.524 say "six" and the data's view of W4 holds no count): as many as the Warlord's guards
   * at full count, `perGuard` of each of his three kinds, six at the helper cap of six (l.105, l.477 "two
   * Ogre-Knights, two Boar Raiders, two Gargoyle Hounds"). To undo: a datum of the card's Tell, read here.
   * PICK (l.524 "evenly spaced outside the gap" names no share of the six for a side): the row's line is
   * the ring's whole width less the gap; the six are shared between the two sides as their floors across
   * the march are long, to the nearest whole guard (the left side's count rounded, the right side the
   * rest), and each side's guards stand evenly over their own floor, half a space of theirs from the
   * aisle's edge and half a space from the wall: so all six show where the row is widest, and no guard
   * stands in the aisle. These are a guard's WIDE place and its side, which it keeps (none crosses the
   * gap). To undo: one space for both sides (the line's length by six), counted outward from each edge of
   * the aisle, where a side's last guard may stand in the wall at every place of the march.
   * THE GUARDS IN THE TELL (the lead's rulings of Dec 7, 2026, on the sheet of the row, where two of the
   * six showed at the start wall; 1:23 AM MT: "In the tell the six stand evenly on the chord the row has
   * at the start wall, outside the gap, none in the gap and none through the wall; as the row marches they
   * spread without a jump to the even spacing of l.524; at the far side those beyond the round wall do not
   * show, as l.524 says. The hurt, the band, the gap and the mark do not move by it: the guards are a
   * picture"; and 1:35 AM MT, way (B), on the measure that six on the chord with none in the gap and no
   * jump leave a side of the march with no guard: "l.524 to the letter: evenly on the widest row, a guard
   * with no floor on the chord not shown until the wall lets it"; the head of the seat's words of 1:34 AM
   * MT: "the sides as on 0c9cf86c; in the tell each side's guards stand evenly on that side's floor of the
   * chord at the start wall, none in the gap, none through the wall, a side with no floor on the chord
   * shows none until the wall lets it; no jump from the tell's last tick through the march"). So a guard
   * of a side with floor on the chord forms there (`start`) and moves to its wide place as the row
   * marches; a guard of a side with no floor there stands at its wide place from the first tick and shows
   * where the wall lets it, as before the ruling.
   * PICK (the rulings' "the chord the row has at the start wall", "none in the gap and none through the
   * wall" name no measure of a body): the chord of the row's middle line as it stands whole at the start
   * wall (the pick of the line, below), read for the middle of the WIDEST of the land's guard looks, its
   * whole body inside the round wall; on it a side's floor runs from the aisle's edge and that radius
   * more (the whole body outside the gap; no nearer than the chord's other end) to the chord's end, and
   * the side's guards stand evenly on it from end to end, the first body at the aisle's edge and the last
   * at the wall, one alone in its middle. So whichever look stands at a place, no body lies in the gap or
   * through the wall; on a short floor the guards lie over one another. To undo: `widest` is nothing (the
   * ground points alone), or each look's own radius.
   * PICK (the ruling's "as the row marches they spread without a jump" names no pace of the spread): by
   * the share the row's line has grown longer between the walls since it formed, from the chord at the
   * start wall (the ground's, l.522 "reaches from wall to wall of the ring wherever it stands") to the
   * ring's whole width at its middle; from the middle to the far wall the wide places stand as they did
   * before the ruling, and the round wall cuts the row short (l.524). A place moves on a straight line of
   * that share, so a side's guards are evenly spaced on every tick, and no body leaves the round wall
   * before the middle: the line's length grows fastest at the wall. To undo: `share` below is one from
   * the strike's first tick (a jump at the tell's end).
   * PICK (l.524 "the land's guard looks" names no order): the kinds in turn along the row from the march's
   * left end to its right, in the order of GUARDS, except where the land card names the row's look.
   * PICK (l.522 "along the wall behind the Warlord", "1.2 L deep from front to back"; l.524 names no line
   * of the guards within the row's depth): they stand on the row's middle line; through the tell, and in
   * the strike until the row's front has gone the card's depth from the start wall, on the middle line of
   * the row as it stands whole at that wall; since the lead's ruling of Dec 8, 2026, 6:12 AM MT, (a), what
   * hurts stands there with them (rowReach). To undo: the guards stand off the hazard's own middle (rowOf).
   * PICK (l.524 "those beyond the wall do not show" names no measure of beyond): a figure shows where its
   * whole body, by the radius of its look, lies inside the round wall. To undo: the radius is nothing.
   */
  function figuresOf(state: State, ctx: Ctx, fight: BossFight, kit: WarlordKit, aim: number, gap: number, side: number, front: number): HazardFigure[] {
    const ring = fight.ring!;
    const m = kit.muster;
    const looks = guardLooks(ctx.data, state.meta.level.land);
    const count = kit.perGuard * kit.guards.length;
    // Each side's floor across the march: from the aisle's edge, no nearer than the other wall, to its wall.
    const floors = MUSTER_SIDES.map((s) => Math.max(0, ring.r - Math.max(s * gap + m.gapL / 2, -ring.r)));
    const whole = floors[0]! + floors[1]!;
    if (looks.length === 0 || count <= 0 || whole <= 0) return [];
    const left = Math.round((count * floors[0]!) / whole);
    const k = MUSTER_SIDES.indexOf(side);
    const mine = k === 0 ? left : count - left;
    if (mine <= 0) return [];
    const edge = ring.r - floors[k]!;
    const space = floors[k]! / mine;
    // The row's middle line along the march: where it forms at the start wall, and where it stands now.
    const formed = m.deepL - ring.r - m.deepL / 2;
    const along = Math.max(front, m.deepL - ring.r) - m.deepL / 2;
    // This side's floor on the chord at the start wall, for the middle of the widest body: from the
    // aisle's edge and its radius more, no nearer than the chord's other end, to the chord's end.
    let widest = 0;
    for (const look of looks) widest = Math.max(widest, look.radius);
    const reach = Math.sqrt(Math.max(0, (ring.r - widest) * (ring.r - widest) - formed * formed));
    const nearest = Math.max(edge + widest, -reach);
    const chord = Math.max(0, reach - nearest);
    // How far the guards of the chord have spread: as the row's line has grown longer between the walls.
    const span = (at: number): number => (at < 0 ? Math.sqrt(Math.max(0, ring.r * ring.r - at * at)) : ring.r);
    const grown = ring.r - span(formed);
    const share = grown > 0 ? Math.min(1, Math.max(0, (span(along) - span(formed)) / grown)) : 1;
    const figures: HazardFigure[] = [];
    // Shieldwall March and Ash-Guard Line use one spectral shield troop, not the mixed W1 helpers.
    const troop = state.meta.level.land === 5 ? 'enemy_la5_icebound_huskarl'
      : state.meta.level.land === 6 ? 'enemy_la6_obsidian_knight' : null;
    const spectral = troop && looks.find(l => l.body === troop);
    for (let turn = 0; turn < mine; turn++) {
      const wide = edge + (turn + 1 / 2) * space;
      const start = chord <= 0 ? wide : mine > 1 ? nearest + (turn * chord) / (mine - 1) : nearest + chord / 2;
      // From the ring's middle on the wide place itself, to the last bit as before the ruling.
      const out = share < 1 ? start + (wide - start) * share : wide;
      // The place's turn along the whole row, from the march's left end.
      const p = k === 0 ? left - 1 - turn : left + turn;
      const look = spectral ?? looks[p % looks.length]!;
      const room = ring.r - look.radius;
      if (room < 0 || room * room < along * along + out * out) continue;
      const at = ringPoint(fight, aim, along, side * out);
      figures.push({ body: look.body, x: at.x + 0, y: at.y + 0 });
    }
    return figures;
  }

  /**
   * Card W4, Muster Line (l.519 to l.528): a row from wall to wall behind the Warlord, at right angles to the
   * march, with one gap. The gap's middle lies warlord.muster.gap_offset_L along the row from the rider's
   * place, to the left of the march in odd loops and to the right in even ones (LR29). If the way-out check
   * finds no part of the aisle in reach, the aisle is tried on the other side, then brought toward the rider
   * in the card's steps, at the last through his own place (LR471 (5)).
   * PICK (l.522 "tried on the other side, then brought toward the rider in steps" names no side for a step):
   * each step nearer is tried on the loop's side first, then on the other.
   * PICK (l.522 "along the wall behind the Warlord ... the direction of the march"): the march runs along the
   * line from the Warlord to the rider at the first moment of the tell, across the whole ring.
   */
  function startMuster(state: State, ctx: Ctx, fight: BossFight, body: Enemy): void {
    const kit = kitFor(state, ctx);
    const own = warlordOwn(fight);
    const rider = state.rider.pos;
    const ring = fight.ring!;
    const m = kit.muster;
    const aim = angleTo(body.pos, rider, own.aim);
    const l = leftOf(aim);
    const riderAcross = (rider.x - ring.x) * l.x + (rider.y - ring.y) * l.y;
    // Loops count from one on the card: the first is odd, the gap to the left.
    const side = own.loop % 2 === 0 ? 1 : -1;
    const tellS = tellSeconds(ctx.data, own, m.tellS);
    const tries: number[] = [];
    for (let off = m.offsetL; off > 0; off -= m.stepL) tries.push(riderAcross + side * off, riderAcross - side * off);
    tries.push(riderAcross);
    let gap: number | null = null;
    for (const at of tries) {
      if (frame.wayOut(state, ctx, fight, rider, tellS, sidesOf(fight, kit, aim, at))) {
        gap = at;
        break;
      }
    }
    // No aisle in reach, not even through his own place (l.144): the plain attack is played.
    if (gap === null) return plainInstead(state, ctx, fight, body);
    own.aim = aim;
    own.gap = gap + 0;
    const liveAt = tell(state, ctx, own, 'muster', tellS);
    // The row crosses the whole ring at its pace and fades at the far wall (l.524).
    const endAt = liveAt + Math.max(1, ctx.ticks((ring.r + ring.r) / m.paceLs));
    const raw = frame.raw(state, ctx, m.class);
    const tick = state.clock.tick;
    // The two sides in the order of sidesOf: to the march's left, then to its right. Each is told as before
    // (the way-out check's shape) and carries its mark for the paint: its floor from wall to wall (sideMark).
    own.hazards = sidesOf(fight, kit, aim, gap).map((shape, k) =>
      addHazard(state, {
        ownerId: body.id, owner: 'boss', attack: m.name, class: m.class, phase: 'tell', shape, liveAt, endAt, once: false, raw, own: {},
        tellAt: tick, mark: sideMark(fight, kit, aim, gap, MUSTER_SIDES[k]!, -ring.r, tick),
        // The row forms at the start wall in the tell (l.522): each side's guards that show there.
        figures: figuresOf(state, ctx, fight, kit, aim, gap, MUSTER_SIDES[k]!, -ring.r),
      }).id,
    );
  }

  // -------------------------------------------------------------------------------------------------
  // The loop

  function beginStep(state: State, ctx: Ctx, fight: BossFight, body: Enemy, step: number): void {
    const kit = kitFor(state, ctx);
    const own = warlordOwn(fight);
    const order = orderOf(own);
    own.step = step;
    if (step >= order.length) {
      // The loop's end: it leans on its banner pole, open (l.483).
      own.attack = '';
      if (bt.joint(state, ctx, fight, body, 'opening')) return;
      phase(state, ctx, own, 'opening', kit.openingS);
      setOpen(state, ctx, fight, true, own.until);
      return;
    }
    // A Call to Arms with the cap full is skipped (l.489): what follows the card follows at once.
    const skipped = (): void => after(state, ctx, fight, body);
    // "Scimitar Reave (if the rider is within 2.5 L; otherwise a second Call to Arms up to the cap)" (l.481).
    const place = order[step]!;
    const attack: WarlordAttack = place !== 'reaveOrCall' ? place : dist(body.pos, state.rider.pos) <= kit.reave.withinL ? 'reave' : 'call';
    if (bt.joint(state, ctx, fight, body, attack)) return;
    switch (attack) {
      case 'call': return startCall(state, ctx, fight, body, skipped);
      case 'roar': return startRoar(state, ctx, fight, body);
      case 'muster': return startMuster(state, ctx, fight, body);
      case 'reave': return startReave(state, ctx, fight, body);
    }
  }

  /** What follows an attack: the land's rest, or after the loop's last attack the opening (l.481). */
  function after(state: State, ctx: Ctx, fight: BossFight, body: Enemy): void {
    const own = warlordOwn(fight);
    own.attack = '';
    if (own.step + 1 >= orderOf(own).length) return beginStep(state, ctx, fight, body, own.step + 1);
    restNow(state, ctx, fight, body);
  }

  /** The phase ends: what follows it. */
  function next(state: State, ctx: Ctx, fight: BossFight, body: Enemy): void {
    const kit = kitFor(state, ctx);
    const own = warlordOwn(fight);
    const tick = state.clock.tick;
    switch (own.phase) {
      case 'start':
        // Addendum 014, rule 5: "When the last key ends the Hierarch walks to the standard's place at Slow".
        if (own.place !== null) {
          own.goal = { x: own.place.x, y: own.place.y };
          own.round = noRound();
          own.walked = 0;
          own.phase = 'toPlace';
          own.from = tick;
          own.until = tick;
          return;
        }
        return beginStep(state, ctx, fight, body, 0);
      case 'toPlace':
        return;
      case 'tell': {
        for (const h of state.hazards) if (own.hazards.includes(h.id)) h.phase = 'live';
        switch (own.attack) {
          case 'call':
            // The strike has no time of its own (l.492): the guards step in and the recovery starts.
            callGuards(state, ctx, fight, body);
            // "helpers are called (W1)" (game-plan/sound/cues.tsv, the Mammoth Bull's trumpet, the Hollow
            // Herald's horn call and toadstool ring): the card's strike, "guards step in through the ring wall
            // at the marks" (l.492); LA5-frostpeak-pass.md l.126, the strike pose "the trunk trumpets a booming
            // call"; LA7-gloaming-glade.md l.159 "the horn's call as the first guard steps in through a fairy
            // ring of tiny toadstools". A body the data keys none of them to says nothing.
            sayMoment(ctx, body, TRUMPET, HORN_CALL, TOADSTOOLS);
            {
              // The land's signature may lay ground at the entry marks as the guards step out.
              const ground = seamsFor(state)?.called?.(state, ctx, fight, body, own.marks) ?? null;
              if (ground) bt.ground(state, ctx, fight, body, ground);
            }
            return phase(state, ctx, own, 'recovery', kit.call.recoveryS);
          case 'roar':
            // "release (strike) of W2 Rallying Roar, as the gust starts" (game-plan/sound/cues.tsv, the
            // Herald's long horn): the first tick of the strike.
            sayMoment(ctx, body, HORN_LONG);
            return phase(state, ctx, own, 'strike', kit.roar.strikeS);
          case 'reave':
            return phase(state, ctx, own, 'strike', kit.reave.strikeS);
          case 'muster': {
            const hazard = state.hazards.find((h) => h.id === own.hazards[0]);
            own.phase = 'strike';
            own.from = tick;
            own.until = hazard ? hazard.endAt : tick;
            // PICK (game-plan/sound/cues.tsv, the Bell-Captain's marching splashes, "Dread (stronger) form
            // only: added attack W4", names no tick of the attack; the cue's own words, "A line of feet
            // marching through shallow water", and LA3-blighted-mire.md l.137, the strike "pale row walks
            // through start"): the tick the row begins to march, the first of the strike.
            sayMoment(ctx, body, SPLASHES);
            return;
          }
          default:
            return;
        }
      }
      case 'strike':
        spendAll(state, own);
        if (own.attack === 'roar') {
          own.gust = 0;
          own.passed = [];
          own.noHaste = false;
          // "it slams the banner down again" (l.503): the banner stands where the Warlord stands now, or on
          // the one place of its standard (plantAt).
          own.banner = plantAt(own, body);
          own.planted = true;
          return phase(state, ctx, own, 'recovery', kit.roar.recoveryS);
        }
        if (own.attack === 'reave') return phase(state, ctx, own, 'recovery', kit.reave.recoveryS);
        // "the standard is lowered and planted" (l.525): where it stands, or on the one place (plantAt).
        own.banner = plantAt(own, body);
        own.planted = true;
        return phase(state, ctx, own, 'recovery', kit.muster.recoveryS);
      case 'recovery':
        if (own.attack === 'reave') {
          // "It then steps back 1.5 L toward the banner" (l.513): no farther than the banner.
          // PICK (the same line names no pace): at its own walk, Slow (l.477), before what follows.
          const away = dist(body.pos, own.banner);
          const back = Math.min(kit.reave.backL, away);
          own.goal = away > 0
            ? { x: body.pos.x + ((own.banner.x - body.pos.x) / away) * back, y: body.pos.y + ((own.banner.y - body.pos.y) / away) * back }
            : { x: body.pos.x, y: body.pos.y };
          own.phase = 'back';
          own.walked = 0;
          own.from = tick;
          own.until = tick;
          return;
        }
        return after(state, ctx, fight, body);
      case 'back':
        return;
      case 'rest':
        return beginStep(state, ctx, fight, body, own.step + 1);
      case 'opening':
        setOpen(state, ctx, fight, false, tick);
        own.loop += 1;
        bt.fresh(fight);
        return beginStep(state, ctx, fight, body, 0);
      case 'toBanner':
        return;
      case 'raise':
        // The standard stands again; the guards may glow by it again.
        setOpen(state, ctx, fight, false, tick);
        own.toppled = false;
        own.raiseS = 0;
        seamsFor(state)?.raised?.(state, ctx, fight);
        // PICK (the land cards' "breaks off what it was doing to run and raise it", LA1 l.149, name no place
        // the loop is taken up at): what was broken off is over. What follows an attack follows the raising:
        // the land's rest and the loop's next place, or the opening after the loop's last attack; where the
        // opening itself was broken off, the land's rest and the next loop.
        if (own.brokeOpening) {
          own.brokeOpening = false;
          own.loop += 1;
          bt.fresh(fight);
          own.step = -1;
          return restNow(state, ctx, fight, body);
        }
        return after(state, ctx, fight, body);
    }
  }

  /**
   * The standard topples (a land's signature): the Warlord breaks off what it was doing, its marks are
   * spent, an opening closes, and it runs for the standard.
   * PICK (LA1 l.149 "to run and raise it" names no pace): at Run, the plan's word for that pace.
   */
  function topple(state: State, ctx: Ctx, fight: BossFight, openS: number): void {
    const own = warlordOwn(fight);
    const tick = state.clock.tick;
    spendAll(state, own);
    own.marks = [];
    own.gust = 0;
    own.passed = [];
    own.guardsHeldUntil = tick;
    own.brokeOpening = own.phase === 'opening';
    if (fight.open) setOpen(state, ctx, fight, false, tick);
    own.toppled = true;
    // A weapon can hit the guards again before the next writeGuards step.
    for (const g of own.guards) {
      const guard = enemyById(state, g.id);
      if (guard) delete guard.takenMult;
    }
    own.raiseS = openS;
    own.attack = '';
    own.phase = 'toBanner';
    own.from = tick;
    own.until = tick;
    own.goal = { x: own.banner.x, y: own.banner.y };
  }

  /**
   * T51, how the standard stands, in the contract's word (src/sim/contract/types.ts, Enemy.stand, PartStand;
   * the lead's ruling of Dec 6, 2026, 12:27 AM MT; LA1-borderland-keep.md l.133 "the standard (its own
   * layer, planted or carried)", l.148, l.149): the role made the part and writes its `facing`, so it
   * writes this beside it, from its own bag: 'lie' while the bag says toppled; else 'planted' while its
   * foot is in the ground; else 'held', in the Warlord's hands (the Roar and the Muster Line, l.501, l.523).
   * `since` is the tick the word changed. `until`, on a lying standard alone: through the heave (the phase
   * `raise`) the tick the heave ends, which is the tick it stands again: the role's step of that tick ends
   * the heave before it writes the word, so the state of the tick `until` is the first that holds it
   * 'planted', as the contract's sentence has it; a Freeze holds the heave (role.ts, `held`) and the word
   * is written on a held tick too, so `until` moves with the heave's end. No `until` while he runs to it,
   * and none through a stand a signature's stagger laid it down for.
   * PICK (LA1 l.149 names the heave alone as the time it lies before it "stands again"; the contract's
   * "Absent while its boss runs to it ... given through the heave"): a standard a stagger laid down (a
   * land's signature, WarlordSeams.staggers, `toppled`) lies with no `until`: no heave raises it, it stands
   * again where the stand ends. To undo: the stand's end is told there.
   * A body that leaves the field (the Warlord died, the signature gives the standard up, another module
   * removed it) keeps the word it had and loses its `until`: nothing raises it.
   */
  function sayStand(
    state: State, ctx: Ctx, fight: BossFight, own: WarlordOwn, body: Enemy, part: Enemy, lie: { lieL: number; halfL: number } | null,
  ): void {
    const tick = state.clock.tick;
    const how = own.toppled ? 'lie' : own.planted ? 'planted' : 'held';
    if (part.stand?.how !== how) {
      part.stand = { how, since: tick };
      // The tick it comes to lie: the side it falls to (`fallSide`). A stand that is not 'lie' names none.
      const fall = how === 'lie' ? fallSide(state, ctx, fight, own, body, lie) : null;
      if (fall !== null) part.stand.fall = fall;
    }
    if (how === 'lie' && own.phase === 'raise' && own.until > tick) part.stand.until = own.until;
    else delete part.stand.until;
  }

  /**
   * "A toppled standard never falls on the rider" (LA1-borderland-keep.md l.151, Never; the lead's row of
   * Dec 6, 2026, 2:16 PM MT, on the giants painter's sight in a ride of LA1.6: it fell toward the rider and
   * lay under him). The painted pole tips and lies to the left or to the right alone (src/world/bodies/big/
   * standard.ts), and it was drawn on the side the part faces, the side it took when it was planted, most
   * often the rider's. The lead's ruling of 3:05 PM MT: the side it falls to is a sign of its own, written
   * by the rules on the topple tick, not the part's `facing` turned on that tick. The sign is the contract's
   * `fall` on the part's stand (PartStand: 1 to the right, -1 to the left, as `facing` says the sides of the
   * state's ground; written on the tick `how` becomes 'lie' and kept as it is while it lies). `sayStand`
   * asks this on that tick alone, by either door (`topple`, a signature's `struck`; a stagger with
   * `toppled`), and the stand it writes is kept whole while it lies, through the heave: so the side is the
   * one away from the rider AS HE STOOD ON THE TOPPLE TICK, wherever he rides then (the card's word is of
   * the fall). It is counted from the pole's foot (the banner's place). No length of the pole is read.
   * PICK (the row's maker, J2, 2:25 PM MT; l.151 names no side for a rider on the pole's own line, his
   * place neither left nor right of its foot): there it falls to the side away from the Warlord's own body.
   * To undo: one side named for the line.
   * PICK (the same; the contract's "absent ... on a lying part whose maker names no side"): the rider and
   * the Warlord both on the pole's line, no side is named and the painter draws it as it stood. To undo:
   * a side named there.
   *
   * THE WALL (the lead's ruling of Dec 6, 2026, 3:56 PM MT, on the giants painter's still: fallen away from
   * the rider beside the wall, the lying pole lay out through it): "THE SIDE OF THE FALL is chosen by the
   * rules on the topple step: away from the rider first; where the reach of the lying pole on that side
   * would cross the wall of the ring, the other side; where both cross, the side that keeps more of it
   * inside." `lieL` is how far the pole's far end lies from the standard's place (the land's word,
   * WarlordSeams.standard; a length of the data, none typed here). The floor it has on a side is the level
   * line from the standard's place to the ring's wall on that side; it crosses where that is shorter than
   * `lieL`. With no `lieL` named, or no ring, the wall is not asked and the side is as above.
   *
   * THE PLAN FIRST (the lead's ruling of 4:55 PM MT on my measure, a standard at the wall with the rider
   * on its inner side fell to his side and lay over him; l.151): "the other side, BUT ONLY where the lying
   * pole does not cover the rider (... the lying pole's box against his body circle); where it would cover
   * him, it falls away from the rider and the pole lies out through the wall, which is the lesser fault
   * and a fault of look alone". So the other side is taken for the wall only where the pole lying there
   * would not touch his body circle (`rider_body_radius_L` about his place on the topple tick).
   * PICK (the ruling's "the lying pole's box" names no width, and the data holds none of the pole): the
   * box runs from the standard's place to the pole's far end along the level line and is as wide as the
   * standard's body, its radius to either side of the line; a circle that touches the box is covered. To
   * undo: a width of the pole from a row of the data.
   * PICK (the ruling's "would cross the wall" names no width of the pole and no part of it): the far end
   * of the lying pole alone is asked, a point on the level line through the standard's place; an end that
   * comes to lie on the wall itself does not cross. To undo: the pole's width counted too.
   * PICK (the ruling's "the side that keeps more of it inside" names no side for two floors of one
   * length): there the side away from the rider, as first. To undo: one side named.
   * PICK (the ruling begins "away from the rider first" and names no side where none is away, the rider
   * and the Warlord both on the pole's line): there, where a side would cross the wall, the side with the
   * longer floor; two floors of one length, or floor enough on both: no side named, as above. To undo: no
   * side named on that line at the wall either.
   */
  function fallSide(
    state: State, ctx: Ctx, fight: BossFight, own: WarlordOwn, body: Enemy, lie: { lieL: number; halfL: number } | null,
  ): 1 | -1 | null {
    const foot = own.banner.x;
    const from = state.rider.pos.x !== foot ? state.rider.pos.x : body.pos.x;
    const away = from === foot ? null : from < foot ? 1 : -1;
    const ring = fight.ring;
    if (lie === null || !ring) return away;
    const lieL = lie.lieL;
    // The floor on the pole's level line from the standard's place to the wall: to the right, to the left.
    const up = own.banner.y - ring.y;
    const half = Math.sqrt(Math.max(0, ring.r * ring.r - up * up));
    const right = ring.x + half - foot;
    const left = foot - (ring.x - half);
    if (away === null) {
      if ((right >= lieL && left >= lieL) || right === left) return null;
      return right > left ? 1 : -1;
    }
    const there = away > 0 ? right : left;
    const other = away > 0 ? left : right;
    if (there >= lieL || there >= other) return away;
    // The other side keeps more of the pole inside: taken, but never onto the rider (l.151). The pole's box
    // lying there, from the standard's place to its far end, against his body circle.
    const end = foot - away * lieL;
    const at = state.rider.pos;
    const along = Math.max(Math.min(foot, end) - at.x, 0, at.x - Math.max(foot, end));
    const across = Math.max(Math.abs(at.y - own.banner.y) - lie.halfL, 0);
    const reach = ctx.data.number('rider_body_radius_L');
    if (along * along + across * across <= reach * reach) return away;
    return away > 0 ? -1 : 1;
  }

  /**
   * The Warlord's own way through the heave (the contract's Enemy.facing, E4, "its owner writes it"; the
   * lead's ruling of Dec 6, 2026, 3:56 PM MT, on the giants painter's still: with the pole fallen away from
   * the rider and the Warchief drawn facing the rider, he stood on the pole that lay behind him: "the rules
   * write body.facing through the raise in warlord.ts so that he faces the side the standard fell to (the
   * pole before him, never under him)"; LA1 l.149 "While it heaves the pole upright it stands with its back
   * to the rider", l.152, key pose 3). Through the phase `raise` his body is told the level way to the side
   * the standard's part says it fell to (`stand.fall`, `fallSide`), wherever the rider rides then. The
   * tick the heave is over (`heaved`: the step began in the heave and left it; a Rise again broke it off)
   * the way goes again: he is told no way, as before (a reader takes the way it moves). On every other
   * tick the role leaves his way as it stands, so a way another hand told him is kept (`tend` reads one).
   * Asked after the role's step and before the standard's body is tended, so that the standard that stands
   * again on the heave's last tick takes its side as before (`tend`: his own `facing` where one is told,
   * else the rider's side), not the way the heave told.
   * PICK (the ruling names the side the standard fell to; l.149's "its back to the rider" is all the card
   * says where no side is named, the rider and the Warlord both on the pole's line on the topple tick, or
   * no body of the standard left): there his way is the bag's `aim`, the way from the rider to him on the
   * tick he came to the pole. To undo: untold there.
   * PICK (the ruling says "through the raise"; the giants painter's word of 3:48 PM MT: "`toBanner`: leave
   * it untold"): the run to the pole is not told. A Warlord that dies in the heave keeps the way it faced
   * (`died` has no step after it). To undo: the run's last ticks told too.
   */
  function sayFacing(state: State, own: WarlordOwn, body: Enemy, heaved: boolean): void {
    if (own.phase !== 'raise') {
      if (heaved) delete body.facing;
      return;
    }
    const part = own.standard < 0 ? undefined : enemyById(state, own.standard);
    const fall = part?.stand?.fall;
    const way = fall !== undefined ? { x: fall, y: 0 } : unitOf(own.aim);
    body.facing = { x: way.x + 0, y: way.y + 0 };
  }

  /** T51: a standard's body that leaves the field says no tick it stands again (`sayStand`). */
  function standLeft(part: Enemy | undefined): void {
    if (part?.stand) delete part.stand.until;
  }

  /** The lying pole of a standard, for `fallSide`: its far end from the standard's place, and half its width. */
  const lieOf = (spec: { radiusL: number; lieL?: number }): { lieL: number; halfL: number } | null => (
    spec.lieL === undefined ? null : { lieL: spec.lieL, halfL: spec.radiusL }
  );

  /**
   * The standard as a target (a land's signature, WarlordSeams.standard): its body is made the tick the
   * standard is first planted, stands at the pole's foot while it is planted and with the Warlord while it
   * is held up, and is a target while it is planted and stands. What its health lost since the last look
   * goes to the signature (`struck`), whose answer topples it. Its bar is empty while it lies and full the
   * tick it stands again (LA1 l.149 "Then the standard stands again with a full bar").
   * The frame lowers a part's health by a hit and never removes it (CONTRACT 3, B15; src/sim/boss/index.ts,
   * `damage`). A standard another module removed all the same (a kill that goes round the frame: MEASURED
   * Dec 3, 2026 in the real loop, the field's Powder Keg kills a part on screen) is made again on the role's
   * next tick with the bar as it stood.
   */
  function tend(state: State, ctx: Ctx, fight: BossFight, body: Enemy, place: boolean): void {
    const own = warlordOwn(fight);
    const seams = seamsFor(state);
    const asked = seams?.standard?.(state, ctx, fight, body) ?? null;
    /**
     * HELD, whatever the data says of the bar (the lead's order of Dec 4, 2026, 2:02 PM MT: at a
     * `warchief.standard_topple_share` of nothing or under the standard entered with no health and never
     * toppled): no body of no health enters the field.
     * PICK (LA1 l.148 "a target with its own small bar", l.149 "when the standard has taken ... of the
     * boss's health in damage" name a bar that holds health; none is named for a bar of nothing, of less
     * or of no number): such a standard is no target and has no body, as in a land with no standard; the
     * banner is planted and the loop goes on as the kit has them.
     */
    const spec = asked !== null && asked.full > 0 ? asked : null;
    let part = own.standard < 0 ? undefined : enemyById(state, own.standard);
    if (!spec) {
      standLeft(part);
      if (part) fadePart(state, ctx, part);
      own.standard = -1;
      return;
    }
    if (part && !part.gone && !place) {
      // What it lost since the last look: a hit counts while it is planted and stands (l.148).
      const hp = Math.max(0, part.hp);
      const dealt = own.standardHp - hp;
      if (dealt > 0) {
        if (own.planted && !own.toppled && own.phase !== 'beat' && spec.takes) {
          own.standardHp = hp;
          const fall = seams?.struck?.(state, ctx, fight, body, dealt, hp) ?? null;
          if (fall) {
            topple(state, ctx, fight, fall.openS);
            // T51: it lies from this tick, the hit's own (Enemy.stand).
            sayStand(state, ctx, fight, own, body, part, lieOf(spec));
            // And it is no target from this tick, the hit's own (the lead's row of Dec 7, 2026, 10:10 AM MT:
            // the weapons fire after the role's step, so a standard at no health was named a target until
            // the role's next step). What follows writes the same word every tick it lies (below, `up`).
            part.targetable = false;
          }
        } else {
          part.hp = own.standardHp;
        }
      }
    }
    if (!place) return;
    const up = own.planted && !own.toppled && own.phase !== 'start';
    if (!part || part.gone) {
      standLeft(part);
      if (!up) return;
      /**
       * PICK (BALANCE-build.md l.124 names what a Powder Keg does to an ordinary enemy and to "an elite, a
       * giant, a boss and a lord" and names no part of a boss; LA1 l.149 fills the bar only where "the
       * standard stands again" after a topple): a body lost while the standard stood keeps the bar as it
       * stood. What removed it went round the frame's hand, so it neither fills the bar (a keg would mend
       * the standard) nor topples it (a keg would open the Warchief for nothing). The other reading, the
       * keg's one hit of a boss on the part, is the field's to give through `enemies.damage`.
       */
      const stood = own.standard >= 0 && !own.standardLay && own.standardHp > 0 && own.standardHp < spec.full;
      // The net's catch, counted (BUILD-33 point 7): a body there was, and it is gone with the standard up.
      if (own.standard >= 0) own.standardCaught += 1;
      part = addPart(state, ctx, body, STANDARD, own.banner, spec.radiusL, spec.full);
      if (stood) part.hp = own.standardHp;
      own.standard = part.id;
      own.standardHp = part.hp;
      own.standardLay = false;
    }
    if (own.toppled) {
      own.standardLay = true;
    } else if (own.standardLay) {
      part.hp = part.maxHp;
      own.standardHp = part.hp;
      own.standardLay = false;
    }
    /**
     * The standard's way (the contract's Enemy.facing, E4; the giants painter's ask, ruled YES by the lead on
     * Dec 5, 2026, 11:09 AM MT: "the standard keeps the side it had when it was planted"): the painted pole
     * is drawn on the side its body faces, and a standing body told no way faces the rider, so the pole
     * changed sides when the knight rode past. It is told the side the Warlord faces on that tick: his own
     * `facing` where one is told, else the side the rider stands on from him (his aim where the two are one
     * place). It is held on every other tick, in his hands and lying toppled too.
     * PICK (the ruling's "when it was planted"; the ask names the tick the body is made and "a standard
     * raised again takes the side he faces then", and the body lives on through the Roar, the Muster Line
     * and a topple): it takes its side on the tick it comes to stand planted, each time: the tick its body
     * is made, each planting after it was held up, and the tick it stands again after it lay. What the part
     * keeps for it is one word in its own bag, `stands`.
     */
    const stands = own.planted && !own.toppled;
    if (stands && part.ai['stands'] !== true) {
      const told = body.facing;
      const way = told ? { x: told.x, y: told.y } : unitOf(angleTo(body.pos, state.rider.pos, own.aim));
      part.facing = { x: way.x + 0, y: way.y + 0 };
    }
    part.ai['stands'] = stands;
    // T51: how it stands, beside its way (Enemy.stand).
    sayStand(state, ctx, fight, own, body, part, lieOf(spec));
    // Planted, it stands at the pole's foot; held up (the Roar, the Muster Line), it is in the Warlord's hands.
    const at = own.planted ? own.banner : body.pos;
    part.prev.x = part.pos.x;
    part.prev.y = part.pos.y;
    part.pos.x = at.x + 0;
    part.pos.y = at.y + 0;
    part.radius = spec.radiusL;
    part.hurtRadius = spec.radiusL;
    part.targetable = up && own.phase !== 'beat' && spec.takes;
  }

  /**
   * A hit on the land's placed target (WarlordSeams.clapper) since the role last looked: its health is the
   * count, as the standard's. It has no health of its own: the bar is filled again, and the signature is
   * told once (`rung`). A frame that kills a body of the boss's whose health is at nothing has rung it all
   * the same; a new body hangs from the next tick's end.
   */
  function ringClapper(state: State, ctx: Ctx, fight: BossFight, body: Enemy): void {
    const own = warlordOwn(fight);
    const part = own.clapper < 0 ? undefined : enemyById(state, own.clapper);
    if (!part) return;
    const hp = part.gone ? 0 : Math.max(0, part.hp);
    if (hp >= own.clapperHp) return;
    if (!part.gone) part.hp = own.clapperHp;
    if (!part.targetable && !part.gone) return;
    if (seamsFor(state)?.rung?.(state, ctx, fight, body) === true) part.targetable = false;
  }

  /**
   * The land's placed target as this tick leaves it: its body is made the first tick the signature answers
   * (after the walk in), stands where the answer says, and is a target while the answer's `takes` is true.
   * With no answer it leaves the field, with no kill and no reward.
   * PICK (LA3-blighted-mire.md l.141, l.142 name a clapper that one hit rings and no health of it; a body of
   * the field needs some for a weapon to strike it): its bar is the Warlord's own whole health, filled
   * again after every hit, so that no one hit ends it.
   */
  function hangClapper(state: State, ctx: Ctx, fight: BossFight, body: Enemy): void {
    const own = warlordOwn(fight);
    const spec = own.phase === 'start' ? null : seamsFor(state)?.clapper?.(state, ctx, fight, body) ?? null;
    let part = own.clapper < 0 ? undefined : enemyById(state, own.clapper);
    if (!spec) {
      if (part) fadePart(state, ctx, part);
      own.clapper = -1;
      return;
    }
    if (!part || part.gone) {
      part = addPart(state, ctx, body, CLAPPER, spec.at, spec.radiusL, body.maxHp);
      own.clapper = part.id;
      own.clapperHp = part.hp;
    }
    part.prev.x = part.pos.x;
    part.prev.y = part.pos.y;
    part.pos.x = spec.at.x + 0;
    part.pos.y = spec.at.y + 0;
    part.radius = spec.radiusL;
    part.hurtRadius = spec.radiusL;
    part.targetable = spec.takes;
  }

  /**
   * What a stagger takes from the guards (Stagger; LA4-scorched-wastes.md l.158 "collapses the opposite
   * flank's banner guard buff, pauses that opposite flank's guards ..., cancels the upcoming W2 haste if
   * queued next"). It stands in the bag; `writeGuards` reads the glow taken and the pause from there on the
   * same tick, and the Roar reads `noHaste` when its gust blows.
   * PICK (LA4-scorched-wastes.md l.158 names no time the collapsed glow stays down): while the stagger's
   * stand lasts.
   */
  function takeFromGuards(ctx: Ctx, own: WarlordOwn, stagger: Stagger, tick: Tick): void {
    const mine = (id: number): boolean => own.guards.some((g) => g.id === id);
    own.noGlow = (stagger.noGlow ?? []).filter(mine);
    if (stagger.hold) {
      const until = tick + ctx.ticks(stagger.hold.s);
      for (const id of stagger.hold.ids) {
        if (!mine(id)) continue;
        const had = own.paused.find((p) => p.id === id);
        if (had) had.until = Math.max(had.until, until);
        else own.paused.push({ id, until });
      }
    }
    if (stagger.noHaste) own.noHaste = true;
  }

  /**
   * Where a guard keeps off in the Warlord's own tells (ENEMIES-bosses.md l.485 "During the Warlord's own
   * tells, guards keep their distance (2 L) and do not attack"; `warlord.guard_keep_L`): the place that far
   * from the knight on the guard's own side of him, as near it as the ground lets a body of its size stand
   * (freeSpot: clear of a prop, inside the map's walls). It is written as the guard's `Enemy.goTo` (O297: "a
   * place for each", the contract's own word), read anew on every tick of the tell, so a guard nearer than
   * that walks off, one farther comes no nearer than it, and each stands on its side of a knight who rides.
   * A guard that stands on the knight's own place has no side: it takes the side of the ring's middle.
   * From the knight: the lead's ruling of Dec 7, 2026, 3:08 AM MT on l.485 ("the sentence before it is about
   * the way out of the rider; the line keeps guards off him while he reads a tell of the Warlord"). Harmless
   * by touch for as long as it is kept off so, as a guard a beat sends is (`writeGuards`): his ruling of
   * 3:11 AM MT ("a guard sent off in a tell of the Warlord hurts nobody by touch, the knight who rides into
   * it included").
   * PICK (ENEMIES-bosses.md l.485 names no place for a guard whose side of the knight ends at the ring's wall
   * nearer than the keep): the place on the wall where its body meets it, on the line from the ring's middle
   * through the place asked; the guard stands there, nearer him than the keep, since the wall leaves it no
   * more. To undo: the lines of `keepPlace` that ask `ring`.
   */
  function keepPlace(state: State, fight: BossFight, footing: Footing, e: Enemy, keepL: number): Vec {
    const k = state.rider.pos;
    const ring = fight.ring ?? null;
    const side = unitOf(angleTo(k, e.pos, ring ? angleTo(k, ring, 0) : 0));
    let at = { x: k.x + side.x * keepL, y: k.y + side.y * keepL };
    if (ring) {
      const out = dist(at, ring);
      const most = ring.r - e.radius;
      if (out > most && out > 0) at = { x: ring.x + ((at.x - ring.x) / out) * most, y: ring.y + ((at.y - ring.y) / out) * most };
    }
    return freeSpot(footing, ring, e.radius, at);
  }

  /**
   * The turn of the guards (l.485 "Only one guard attack is allowed at a time"): the id of the one guard
   * that may begin an attack at its next step, or null when none may. The lead's rulings of Dec 7, 2026,
   * 4:44 AM and 4:50 AM MT.
   * A card is UNDER WAY from the first step of its tell to the last of its recovery, as the enemies tell it
   * (Enemy.act, E15: every state but 'move'). While the card of any guard is under way no guard has the
   * turn; when none is, one guard has it at each step and the turn passes down the bag's order, a guard a
   * step, round to the first again. The turn refuses the BEGINNING of a card only, as the hold of a tell
   * does: a card under way runs out.
   * A guard that stands still at its next step (a Freeze or a stun of the weapons: `tick < Enemy.stunUntil`
   * there) is passed over, both as a card under way and for the turn: its card is not broken off, it stops
   * with its body and runs on at the thaw from the same point (BALANCE-build.md l.94, LR80), so one cast of
   * ice does not hold the whole guard. From the step it runs on it is under way again: a card another guard
   * began in the freeze then stands beside it (the knight's own cast; taken by the lead), and no third
   * begins beside the two.
   * PICK (ENEMIES-bosses.md l.485 names no turn for a guard that may not begin a card): a guard a pause or a
   * beat's grace already holds at that step is passed over for the turn too, and no turn is given while
   * the hold of a tell or of a beat's walk holds them all, so the turn is not spent on a guard that may not
   * begin. To undo: the two conditions of `turnOf` that read the bag's holds.
   * The order is the order the guards were born in, which is the bag's (State.nextId gives the ids rising
   * and a guard joins the bag as it is born): after the guard that last had the turn (`guardTurn`, its
   * id) comes the living guard with the next greater id, and after the greatest the least. A guard that
   * falls takes no turn from the one behind it.
   */
  function turnOf(state: State, own: WarlordOwn): number | null {
    const next = state.clock.tick + AHEAD;
    if (own.guardsHeldUntil > next) return null;
    let first: number | null = null;
    let after: number | null = null;
    for (const g of own.guards) {
      const e = enemyById(state, g.id);
      if (!e || e.gone || next < e.stunUntil) continue;
      if (e.act !== undefined && e.act.state !== 'move') return null;
      if (own.paused.some((p) => p.id === g.id && p.until > next) || own.graced.some((p) => p.id === g.id && p.until > next)) continue;
      if (first === null || g.id < first) first = g.id;
      if (own.guardTurn !== null && g.id > own.guardTurn && (after === null || g.id < after)) after = g.id;
    }
    const mine = after ?? first;
    if (mine !== null) own.guardTurn = mine;
    return mine;
  }

  /**
   * Whether the Muster Line still stands between the knight and the far wall (card W4; l.485 "none may cut
   * off the rider's way out"; the keeper's row O3453): true through the Muster Line's tell, and in its
   * strike for as long as the row's back has not passed the knight's ground point along the march. While it
   * is true the guards are held as in a tell of the Warlord's own (`writeGuards`): they keep their distance
   * from him, their touch deals nothing, and none begins a card. The aisle is the one way out the card
   * shows (l.522 "one clear aisle", l.527 "What the rider does: ride to the gap"), and until the row has
   * passed him he cannot leave it. Before this the guards walked onto him there and began cards on him:
   * STATED by the riders' builder of LA3.8 (his mail of Dec 12, 2026, 8:20 PM MT: 18 hits by guards on a
   * knight in the aisle, 12 by touch and 6 by a Shield Shove begun while the row marched, none in the
   * tell); MEASURED in tests/sim/boss/warlord-way-out-march.test.ts, red first (the still knight of the
   * bed's two rides of LA3.8 touched by a guard before the row had passed him, cards begun on him there).
   * Behind the row the floor is clear (l.524 "Behind the row the mark clears as the row passes"): he rides
   * where he will and the guards are free again. A card a guard had under way runs out, as in a tell (the
   * lead's ruling of Dec 7, 2026, 3:11 AM MT: BEGIN NO ATTACK).
   * PICK (ENEMIES-bosses.md l.485 names no measure of a way cut off, and holds the guards off "During the
   * Warlord's own tells" by name): the hold of the tell lasts on into the Muster Line's strike until the
   * row's back has passed the knight's ground point, and no longer; the other strikes are as before. The
   * hold also refuses the step of the row's first marching tick, which the tell's own hold leaves free.
   * The other reading, the whole march to its end, would hold the guards off a knight who already rides
   * free behind the row. Wrong toward the plain reading of l.485 (tells alone) this eases the stronger
   * Warlord for the length of a march at most. To undo: the lines of `writeGuards` that ask `rowAhead`.
   * The row's place is reckoned as the strike lays it (`act`, the phase `strike`): nothing is kept in the
   * bag for it.
   */
  function rowAhead(state: State, fight: BossFight, kit: WarlordKit, own: WarlordOwn): boolean {
    if (own.attack !== 'muster' || !fight.ring) return false;
    if (own.phase === 'tell') return true;
    if (own.phase !== 'strike') return false;
    const ring = fight.ring;
    const share = (state.clock.tick - own.from + 1) / Math.max(1, own.until - own.from);
    const back = rowReach(fight, kit, -ring.r + (ring.r + ring.r) * share).from;
    const u = unitOf(own.aim);
    const k = state.rider.pos;
    return (k.x - ring.x) * u.x + (k.y - ring.y) * u.y >= back;
  }

  /**
   * What the Warlord writes on its living guards, last thing on a tick (CONTRACT 3, E7 (b) and (c)).
   * `holdAttackUntil` (l.485 "During the Warlord's own tells, guards ... do not attack"): the latest of the
   * hold of its own tells and its beats' walks, a stagger's pause and a beat's grace, and, on every guard
   * but the one whose turn it is (`turnOf`; l.485 "Only one guard attack is allowed at a time"), the tick
   * after the guard's next step; taken off the guard when none of them stands. `takenMult` (l.477 "Guards inside 3 L of the planted banner glow at the rim and
   * take less damage"; l.483 "The guards' glow fades while it leans"): what is left of a hit when the share
   * `warlord.banner_guard_share` is taken off it; taken off the guard when it does not glow. With `off`
   * (the Warlord died) both are taken off. The share is held as a share (heldShare): what is left of a hit
   * is never under nothing and never over the whole, whatever the data says.
   * Since OWED O297, the contract's three words of a helper its boss sends or stands still (types.ts; read
   * through sentTo, harmlessAt and pausedAt of sent.ts): `goTo`, the place a beat names (Beat.guardsTo;
   * LA3-blighted-mire.md l.141), a pair of the guard's own, and `harmlessUntil`, the tick after this one,
   * on every tick the sending stands; `pausedUntil`, the tick the bag says a stagger's pause ends
   * (Stagger.hold; LA4-scorched-wastes.md l.158). In a tell of the Warlord's own with no beat's sending the
   * place is the guard's keep from the knight (`keepPlace`; l.485), with the same harmless touch, on every
   * tick of the tell; and so on every tick of the Muster Line's strike on which its row has not passed the
   * knight (`rowAhead`), with the hold run tick for tick as a beat's sending runs it (`sendGuards`).
   * Each is deleted, never nulled, when what it says stands no
   * more, and with `off`. Only the Warlord's own guards are written: a helper of another's is left as it is.
   */
  function writeGuards(state: State, ctx: Ctx, fight: BossFight, off: boolean): void {
    const kit = kitFor(state, ctx);
    const own = warlordOwn(fight);
    const tick = state.clock.tick;
    const glows = !off && own.planted && !own.toppled && own.phase !== 'opening' && kit.bannerL !== null;
    const linked = !off && !own.toppled && own.phase !== 'opening' ? seamsFor(state)?.linkedGuards?.(state, fight) : undefined;
    const to = off ? null : own.guardsTo;
    // The Muster Line's row has not passed the knight (`rowAhead`): the hold runs on, tick for tick, to the
    // tick after the guards' next step (AHEAD twice, as `sendGuards` has it), before the turn is asked.
    const ahead = !off && rowAhead(state, fight, kit, own);
    // Broken Hunt Count: the locked Cut-in alone can hit, even if its wolf falls.
    const countHeld = !off && own.phase === 'beat' && own.inter?.guardsHold === true;
    if (ahead) own.guardsHeldUntil = Math.max(own.guardsHeldUntil, tick + AHEAD + AHEAD);
    // The keep of its own tells (l.485): where the hold of a tell stands and no beat sends the guards; and
    // of the Muster Line's march while its row has not passed the knight.
    const keepL = off || to !== null || (own.phase !== 'tell' && !ahead) ? null : kit.guardKeepL;
    const footing = keepL === null ? null : footingOf(state);
    // The turn (l.485 "Only one guard attack is allowed at a time"): see the doc above.
    const free = off ? null : turnOf(state, own);
    for (const g of own.guards) {
      const e = enemyById(state, g.id);
      if (!e || e.gone) continue;
      let hold = off ? tick : own.guardsHeldUntil;
      if (!off) {
        for (const p of own.paused) if (p.id === g.id && p.until > hold) hold = p.until;
        for (const p of own.graced) if (p.id === g.id && p.until > hold) hold = p.until;
        // Not its turn: held at its next step, the enemies' of the tick after this one (AHEAD twice).
        if (g.id !== free && tick + AHEAD + AHEAD > hold) hold = tick + AHEAD + AHEAD;
      }
      if (hold > tick) e.holdAttackUntil = hold;
      else if (e.holdAttackUntil !== undefined) delete e.holdAttackUntil;
      if (!own.noGlow.includes(g.id) && (linked?.includes(g.id) || (glows && dist(e.pos, own.banner) <= kit.bannerL!))) e.takenMult = 1 - heldShare(kit.bannerGuardShare);
      else if (e.takenMult !== undefined) delete e.takenMult;
      // O297: the place it is sent to and its harmless touch, for as long as the sending stands; in the
      // Warlord's own tells the place it keeps off at (l.485), harmless on its way as a sent guard is.
      const at = to ?? (keepL === null ? null : keepPlace(state, fight, footing!, e, keepL));
      if (at) {
        if (e.goTo === undefined || e.goTo.x !== at.x || e.goTo.y !== at.y) e.goTo = { x: at.x, y: at.y };
      } else if (e.goTo !== undefined) delete e.goTo;
      if (at || countHeld) e.harmlessUntil = tick + AHEAD;
      else if (e.harmlessUntil !== undefined) delete e.harmlessUntil;
      // O297: its pause, with the tick the bag says it ends.
      const pause = off ? undefined : own.paused.find((p) => p.id === g.id && p.until > tick);
      if (pause) e.pausedUntil = pause.until;
      else if (e.pausedUntil !== undefined) delete e.pausedUntil;
    }
  }

  /**
   * The guards of a beat (Beat.guardsTo): while the Warlord is in its beats and one of them named a place,
   * the place stands in the bag and the guards' hold runs tick for tick; the tick it leaves its beats both
   * end. A beat that follows at the same joint and names no place holds them where the last sent them.
   * The hold names the tick after the guards' next step (AHEAD twice): that step is the enemies' of the tick
   * after this one and asks `tick < holdAttackUntil` there. Before O297 it named the tick after this one and
   * no further, which held nothing at that step: a sent guard began its cards on the way (MEASURED in the
   * real loop, tests/sim/boss/warlord-sent-ride.test.ts, red before). On the tick the Warlord leaves its
   * beats the hold is written no more, so the guards' step after that tick is free.
   * A beat that says `guardsHold` (Beat.guardsHold) runs the same hold with no place: MEASURED before it
   * (tests/sim/boss/warlord-la2-count-others-hold.test.ts, the signs' builder's, red first, row O3338): in
   * a beat that named no place only the turn stood, and the guard whose turn it was began its card inside
   * the Broken Hunt Count.
   */
  function sendGuards(state: State, own: WarlordOwn): void {
    if (own.phase !== 'beat') {
      own.guardsTo = null;
      return;
    }
    const to = own.inter?.guardsTo ?? null;
    if (to) own.guardsTo = { x: to.x, y: to.y };
    // A beat that holds the guards off (Beat.guardsHold; LA2-blackwood-weald.md l.141 "Other guards hold
    // off"): the same hold, tick for tick, with no place and no walk. It stands while that beat is under
    // way: a beat that follows it and does not say the word leaves the guards' next step free.
    if (own.guardsTo || own.inter?.guardsHold === true) own.guardsHeldUntil = Math.max(own.guardsHeldUntil, state.clock.tick + AHEAD + AHEAD);
  }

  /** What the body does in its phase on this tick. */
  function act(state: State, ctx: Ctx, fight: BossFight, body: Enemy): void {
    const kit = kitFor(state, ctx);
    const own = warlordOwn(fight);
    const tick = state.clock.tick;
    // Its walk at Slow (l.477); a slow of the weapons slows it (LR67).
    const stride = ((own.pace ?? kit.walkLs) * body.slowMult) / ctx.data.stepHz;
    switch (own.phase) {
      case 'strike': {
        const share = (tick - own.from + 1) / Math.max(1, own.until - own.from);
        if (own.attack === 'roar') {
          // The gust grows from the banner over the strike (l.502). A guard its front passes is hasted for
          // warlord.roar_haste_s; a guard already hasted has its time started again; it does not stack.
          own.gust = kit.roar.fromL + (kit.roar.toL - kit.roar.fromL) * share;
          const until = tick + ctx.ticks(kit.roar.hasteS);
          for (const e of state.enemies) {
            if (e.form !== 'helper' || e.gone || own.passed.includes(e.id) || dist(e.pos, own.banner) > own.gust) continue;
            own.passed.push(e.id);
            // A stagger took this Roar's haste (Stagger.noHaste): the gust blows and hastes no guard.
            if (own.noHaste) continue;
            const had = own.hasted.find((h) => h.id === e.id);
            if (had) had.until = until;
            else own.hasted.push({ id: e.id, until });
          }
        } else if (own.attack === 'muster') {
          // The row marches from the wall behind the Warlord to the far wall (l.524).
          const ring = fight.ring!;
          const front = -ring.r + (ring.r + ring.r) * share;
          // Behind the row the mark clears as the row passes (l.524): each side's mark from the row's back on.
          const back = rowReach(fight, kit, front).from;
          MUSTER_SIDES.forEach((side, k) => {
            const hazard = state.hazards.find((h) => h.id === own.hazards[k]);
            if (!hazard) return;
            hazard.shape = rowOf(fight, kit, own.aim, own.gap, side, front);
            if (hazard.mark !== undefined) hazard.mark = sideMark(fight, kit, own.aim, own.gap, side, back, hazard.mark.from);
            // The guards march with the row (l.524): those that show on this tick, written anew.
            hazard.figures = figuresOf(state, ctx, fight, kit, own.aim, own.gap, side, front);
          });
        }
        break;
      }
      // The solid props stop its body (GAME-PLAN-systems.md l.449): it walks round them to its place, and
      // stands at the nearest free place to it where a prop holds the place itself (role.ts, footing).
      // PICK (ENEMIES-bosses.md l.513 "It then steps back 1.5 L toward the banner" names a step and no walk
      // round a prop that stands on it): what follows comes where it stands once the strides it took toward
      // the step's end, whether or not the ground gave way to them, add up to the card's step and one stride
      // more (so a step no prop holds ends by its own arrival, on the tick it always did). A prop by
      // the ring's wall whose pocket the step's end lies in, or beyond, held the step, and the fight with
      // it, for ever (tests/sim/boss/walk-wall-prop.test.ts). A Freeze holds the step (LR67) and counts no
      // stride. To undo: the two lines of `walked`.
      case 'back': {
        const on = rideToward(footingOf(state), fight.ring!, body, own.goal, stride, own.round);
        own.walked += stride;
        if (on || own.walked >= kit.reave.backL + stride) after(state, ctx, fight, body);
        break;
      }
      // Addendum 014, rule 5: the walk to the standard's place, "the way the role already walks to a place:
      // round a solid that stands in its way (`warlord.ts`, the phase `back`)", at Slow; "Its loop starts on
      // the tick it stands on the place".
      // PICK (addendum 014, rule 5, "The walk never holds the fight: where the Hierarch cannot come to the place, the
      // Builder's pick says when its loop starts, logged"): the loop starts where it stands once the strides
      // it took toward the place, whether or not the ground gave way to them, add up to the ring's diameter,
      // the longest straight way a ring holds. A Freeze holds the walk (LR67) and counts no stride; rule 7
      // brings it to the place in its rests.
      case 'toPlace': {
        const ring = fight.ring!;
        const on = rideToward(footingOf(state), ring, body, own.goal, stride, own.round);
        own.walked += stride;
        if (on || own.walked >= ring.r + ring.r) beginStep(state, ctx, fight, body, 0);
        break;
      }
      case 'toBanner':
        if (rideToward(footingOf(state), fight.ring!, body, own.goal, (kit.runLs * body.slowMult) / ctx.data.stepHz, own.round, true)) {
          // At the standard: it heaves the pole upright with its back to the rider, open.
          own.aim = angleTo(state.rider.pos, body.pos, own.aim);
          phase(state, ctx, own, 'raise', own.raiseS);
          setOpen(state, ctx, fight, true, own.until);
          // "the Warchief heaves the fallen pole upright with its back to the rider, open" (game-plan/sound/
          // cues.tsv, warchief_heave): on the tick the heave begins. Said for a body the data keys it to.
          sayMoment(ctx, body, HEAVE);
        }
        break;
      case 'rest':
        // Addendum 014, rule 7: with a place of its standard "it does not hang back, and `warlord.keep_L`
        // moves it in no rest and in no other state. ... Where anything has moved it off the place, it walks
        // back at Slow in its rests, and no tell, strike, recovery or opening waits for that."
        if (own.place !== null) {
          if (dist(body.pos, own.place) > 0) rideToward(footingOf(state), fight.ring!, body, own.place, stride, own.round);
          break;
        }
        // "hangs back at Slow, keeping 5 L away" (l.477): `warlord.keep_L`, named by the data since DV16.
        if (kit.keepL !== null) {
          const rider = state.rider.pos;
          const away = dist(body.pos, rider);
          if (away < kit.keepL && away > 0) {
            const step = Math.min(stride, kit.keepL - away);
            const stood = { x: body.pos.x, y: body.pos.y };
            body.pos.x += ((body.pos.x - rider.x) / away) * step;
            body.pos.y += ((body.pos.y - rider.y) / away) * step;
            const footing = footingOf(state);
            const at = roundSolids(footing, fight.ring!, body.radius, stood, body.pos, footing.aheadL, own.round);
            body.pos.x = at.x;
            body.pos.y = at.y;
          }
        }
        break;
      default:
        break;
    }
    holdOnGround(footingOf(state), fight.ring!, body);
  }

  return stamped({
    role: 'Warlord',
    key: WARLORD_KEY,
    kitOf: warlordKit,
    ringR: (data) => data.number('boss_arena_radius_L'),
    bodySize: (data, land) => {
      const kit = warlordKit(data, land);
      return { bodyR: kit.bodyR, hurtR: kit.hurtR };
    },

    begin(state, ctx, fight, body) {
      layOwn<WarlordOwn>(fight, WARLORD_KEY, {
        phase: 'start',
        attack: '',
        step: 0,
        loop: 0,
        from: state.clock.tick,
        until: 0,
        aim: 0,
        rose: false,
        unheld: 0,
        strong: strongerForm(state, ctx, fight),
        hazards: [],
        banner: { x: body.pos.x, y: body.pos.y },
        planted: false,
        toppled: false,
        raiseS: 0,
        standard: -1,
        standardHp: 0,
        standardLay: false,
        standardCaught: 0,
        brokeOpening: false,
        marks: [],
        guards: [],
        gust: 0,
        passed: [],
        hasted: [],
        guardsHeldUntil: 0,
        guardTurn: null,
        trails: null,
        noGlow: [],
        paused: [],
        noHaste: false,
        guardsTo: null,
        clapper: -1,
        clapperHp: 0,
        gap: 0,
        place: null,
        walked: 0,
        goal: { x: body.pos.x, y: body.pos.y },
        round: noRound(),
        staggered: false,
        ...beatsOwn(),
      });
      const seams = seamsFor(state);
      seams?.begin?.(state, ctx, fight, body);
      // Addendum 014, rule 1: the one place of its standard, asked once and kept to the fight's end.
      const place = seams?.place?.(state, ctx, fight, body) ?? null;
      if (place) warlordOwn(fight).place = { x: place.x, y: place.y };
    },

    /**
     * A tick of the entry (role.ts, `entry`; ENEMIES-bosses.md l.227): the moments the plan names by an entry
     * key. The Drowned Bell-Captain's boot suction (the map of the shared entry sound, coverage.tsv: "Drowned
     * Bell-Captain (LA3) with boot suction at entry key 2"; the keeper's row O3345, the lead's ruling of Dec
     * 12, 2026, 8:20 AM MT, "ONCE, ON ITS KEY"): once, on the first tick of its key, for the body the data
     * keys the cue to and for no other (beats.ts, sayMoment). The data holds this cue's key BY THE BODY and
     * none for the cue alone (the keeper's row O3496: another body plays the same cue at a key of its own
     * entry), so the key is read by the body (role.ts, entryKeyOfBody and entryKeyBeginsFor, through the
     * data's door cueNumberOfBody). A Warlord the table names no key for has no such moment and is not
     * asked: the read by the cue alone stopped every Warlord's entry aloud on such a table (the lead's
     * ruling lb240z of Dec 13, 2026, 9:01 AM MT). The land's signature is asked after, and says the moments
     * its own card's sounds name by a key (beat.ts, BeatSeams.entry).
     */
    entry(state, ctx, fight, body) {
      const keyed = entryKeyOfBody(BOOT_SUCTION, body.body, cueNumberOfBody) > 0;
      if (keyed && entryKeyBeginsFor(ctx, BOOT_SUCTION, body.body, state.clock.tick, warlordOwn(fight).from, cueNumberOfBody)) sayMoment(ctx, body, BOOT_SUCTION);
      seamsFor(state)?.entry?.(state, ctx, fight, body);
    },

    move(state, ctx, fight, body) {
      const own = warlordOwn(fight);
      const tick = state.clock.tick;
      const heaving = own.phase === 'raise';
      stepBody(ctx, body, () => {
        bt.pre(state, ctx, fight, body);
        tidy(state, fight, own);
        // The hits on the standard since the last tick, before anything else of this one.
        tend(state, ctx, fight, body, false);
        ringClapper(state, ctx, fight, body);
        // A Freeze holds its walk, its rest, its recovery and its opening, and no tell and no strike (LR67).
        const frozen = own.phase !== 'start' && held(state, fight, body, own, committedOf(own));
        if (frozen && !seamsFor(state)?.staggerWhileHeld) return;
        // The land's signature may stagger it; a strike under way is never broken.
        if (own.phase !== 'start' && own.phase !== 'toPlace' && own.phase !== 'strike' && own.phase !== 'opening' && own.phase !== 'beat' && own.phase !== 'toBanner' && own.phase !== 'raise') {
          const stagger = seamsFor(state)?.staggers?.(state, ctx, fight, body) ?? null;
          if (frozen && !stagger) return;
          if (stagger) {
            bt.stand(state, ctx, fight, body, stagger.openS, stagger.at ?? null, bt.cut(state, ctx, fight, body), true);
            if (stagger.toppled) {
              own.toppled = true;
              own.staggered = true;
            }
            takeFromGuards(ctx, own, stagger, tick);
          }
        } else if (frozen) return;
        if (own.phase === 'beat') bt.step(state, ctx, fight, body);
        else if (own.phase !== 'back' && own.phase !== 'toBanner' && own.phase !== 'toPlace' && tick >= own.until) next(state, ctx, fight, body);
        act(state, ctx, fight, body);
      });
      // His own way: told through the heave alone, before the standard takes its side from it (`sayFacing`).
      sayFacing(state, own, body, heaving);
      // The standard's body, as the tick left the standard.
      tend(state, ctx, fight, body, true);
      hangClapper(state, ctx, fight, body);
      sendGuards(state, own);
      writeGuards(state, ctx, fight, false);
      // T49: last on every tick, a held one too: the key of a Call to Arms stands while the bag says its tell
      // is under way and holds a mark, and is gone on the tick the tell ends or is broken off (role.ts,
      // keepEntryMarks). In a beat the key is the beats' own: a beat that tells its helpers' marks (beat.ts,
      // keepTold).
      const telling = own.phase === 'tell' && own.attack === 'call' && own.marks.length > 0;
      if (own.phase !== 'beat') keepEntryMarks(fight, telling, own.until, state.clock.tick);
    },

    /**
     * A Rise again (LR34; l.196): its marks are spent, an opening closes, it rests for the seconds given and
     * starts its loop again from the first attack, with plain tells. Its guards and its banner stay.
     */
    rest(state, ctx, fight, body, seconds) {
      const own = warlordOwn(fight);
      const tick = state.clock.tick;
      // T49: a call given up in its tell is told no more, at once (BossFight.entryMarks).
      keepEntryMarks(fight, false, tick, tick);
      if (own.phase === 'start') return;
      // PICK (kit/addenda/014-the-hierarchs-standard.md, rule 5, "No attack starts on the walk. Its loop
      // starts on the tick it stands on the place", names no Rise again on the walk): the walk goes on, as
      // the walk in does (the line above): no loop has begun that a rest could begin again, and no mark of
      // its own stands to be spent.
      if (own.phase === 'toPlace') return;
      const heaving = own.phase === 'raise';
      // What lies stays (l.196 "Lingering pools, clouds and caltrop patches stay"; role.ts, lyingOf): a signature's ground
      // that stays (beat.ts, `lying`); the role's own hazards are attacks in flight and marks, and go.
      spendButLying(state, body, bt.lying(state, fight));
      own.hazards = [];
      own.gust = 0;
      own.passed = [];
      own.guardsHeldUntil = tick;
      dropTrails(fight, own);
      own.noGlow = [];
      own.paused = [];
      own.noHaste = false;
      if (fight.open) setOpen(state, ctx, fight, false, tick);
      // A banner held up, or toppled, when the knight rose stands planted again: held up, where the Warlord
      // stands; toppled, where it stood.
      if (!own.planted) {
        own.banner = plantAt(own, body);
        own.planted = true;
      }
      if (own.toppled) {
        own.toppled = false;
        own.raiseS = 0;
        seamsFor(state)?.raised?.(state, ctx, fight);
      }
      own.brokeOpening = false;
      own.staggered = false;
      bt.clear(state, fight);
      own.attack = '';
      phase(state, ctx, own, 'rest', seconds);
      // The place before the loop's first: the rest's end begins the place after it.
      own.step = -1;
      own.rose = true;
      body.vel.x = 0;
      body.vel.y = 0;
      // A heave the Rise again broke off tells his way no more (`sayFacing`).
      sayFacing(state, own, body, heaving);
      tend(state, ctx, fight, body, true);
      hangClapper(state, ctx, fight, body);
      sendGuards(state, own);
      writeGuards(state, ctx, fight, false);
    },

    /** The body is shut while a beat holds it under (Role.shut, role.ts; beat.ts): no tick of a status pays. */
    shut(_state, _ctx, fight) {
      return bt.shut(fight);
    },

    /**
     * A hit on the Warlord's own body goes to its signature's `hit` (beat.ts). A hit on its standard (a
     * part of it, role.ts) is read off the standard's health, here and on every tick (`tend`): the frame
     * that hands a part's hits here has it topple on the hit's own tick, and with a frame that does not it
     * topples on the tick after. No hit is counted twice: the health is the one count.
     */
    hit(state, ctx, fight, body, dealt, hit) {
      const own = warlordOwn(fight);
      if (own.phase === 'start') return;
      const mine = enemyById(state, fight.enemyId);
      if (!mine || mine.gone) return;
      if (body.id === fight.enemyId) return bt.hit(state, ctx, fight, body, dealt, hit);
      // The standard sums damage, a tick's as a weapon's (BUILD-57 point 4 (b): "STANDS AS BUILT where a
      // card sums damage").
      if (body.id === own.standard) tend(state, ctx, fight, mine, false);
      if (body.id !== own.clapper) return;
      // BUILD-57 point 4, "A TICK IS DAMAGE AND NEVER A HIT. Where a card counts hits, or asks for a hit
      // made from a place, a status tick is none" (F2 and F3: the Bell Captain's clapper, LA3 l.142 "hit
      // its clapper from inside its circle with any weapon", l.143 "A hit cannot count remotely"): a tick
      // of a status rings nothing, in this window or a later one; the bar is whole again all the same.
      if (isTick(hit)) {
        if (!body.gone) body.hp = own.clapperHp;
        return;
      }
      ringClapper(state, ctx, fight, mine);
    },

    /** The Warlord dies: its standard goes with it, with no kill and no reward. */
    died(state, ctx, fight) {
      const own = warlordOwn(fight);
      // T49: a call the death breaks off is told no more, at once (BossFight.entryMarks).
      keepEntryMarks(fight, false, state.clock.tick, state.clock.tick);
      // Its trails leave the fight's grounds with it (FightGround: "at once where the fight gives it up").
      dropTrails(fight, own);
      const part = own.standard < 0 ? undefined : enemyById(state, own.standard);
      standLeft(part);
      if (part) fadePart(state, ctx, part);
      own.standard = -1;
      const clapper = own.clapper < 0 ? undefined : enemyById(state, own.clapper);
      if (clapper) fadePart(state, ctx, clapper);
      own.clapper = -1;
      writeGuards(state, ctx, fight, true);
    },
  }, { call: 'W1', roar: 'W2', reave: 'W3', muster: 'W4' });
}
