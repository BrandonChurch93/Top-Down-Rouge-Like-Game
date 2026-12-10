// A FREEZE HOLDS A BODY ON THE REAL LOOP (the keeper's row O1940, the next open clause by my own choice,
// rule 24 (6): no file of this folder rode a Freeze before this one).
// THE PLAN: game-plan/BALANCE-build.md l.94, LR80: "When a regular or an elite freezes, its body and all its
// clocks stop. Its danger marks stay as they are and stop filling. At the thaw the body, clocks and marks
// resume from the same point. Shots already loosed fly on, and Freeze itself runs on live time so it can
// end." l.96, LR67: "A giant, boss or lord may hard-freeze only in a move, rest or recovery without a
// committed hostile tell or strike." game-plan/ENEMIES-behaviours.md l.28: "Freeze on a regular or elite
// pauses the body and its clocks, including warning fill and attack poses. Keep the mark at its paused
// state and resume from exactly there on thaw; shots already released continue."
// game-plan/ENEMIES-elites.md l.20: Freeze "pauses the elite, all its clocks, and its marks in place until
// thaw while shots already loosed fly on". game-plan/BALANCE-feel.md l.248, the separation: "capped at
// `enemy_sep_push_L_s`".
// THE RIDES: two levels of the first land, the one the roster names as the Ogre-Knight's first and the
// first whose row names a stronger form, both seeds of the bed, the bed's fighter, a view of 1 by name,
// the knight kept alive, no save's first run, the first half of the level. The weapons that freeze come
// to him by the cards the bed's fighter takes; nothing gives one, and a ride may meet no Freeze at all.
// HOW LONG, AND HOW SOON AGAIN (added Dec 10, 2026, the same row, my own pick): l.87 of the same file,
// "`status_freeze_s` = 0.75 s; `status_freeze_immunity_s` = 4.0 s after thaw", "consume all on Freeze",
// "During Freeze do not apply Chill", "The frozen enemy can still take hits"; l.102 to l.106, an elite, a
// giant, a boss: "`boss_freeze_resistance` = 0.50 x duration"; l.110, "No slow shortens an attack warning";
// l.125, the Stillwater Phial: "`phial_freeze_s` = 2.0 s nominal Freeze through ordinary Freeze immunity,
// then starts ordinary immunity. Elites get duration x0.50"; l.194, `mutation_cc_cap`, its third figure the
// "hard Freeze maximum" of a mutation.
// THE WATCH is four doors of the real modules, each calling the real one and writing nothing of the state:
// the enemies' `move` (before it: every body that is held on this step, `tick < Enemy.stunUntil`, and
// shows the status `frozen`, `Enemy.shown`: its place, the push that waits on it, the part of its card,
// `Enemy.act`, the end of its hold and every hazard of its own); the boss's `move`, the last call of the
// step of the moves (after it: the same of the same bodies); the rider's `takeHits` (the events
// `riderHit` it sends that name a frozen body); and the weapons' `fire`, the step that writes
// `Enemy.shown` (after it: the events `statusLaid` of a Freeze, which name who laid it, and what every
// body shows). The moves also read the events `attackBeat` they send (the loop's list of the step's
// events, read and not written). The last ride is ridden again on the plain modules: its end is the
// watched ride's.
// A FREEZE, for the clauses of its length, is a hold that rose between two moves (`Enemy.stunUntil` greater
// before a move than before the last one) and that a `statusLaid` of the status `freeze` on that body
// names, on the step it rose or on the next (the Phial's is told on the next: counted). It is LAID on the
// step before the first move it holds, and it ENDS on the step of `stunUntil`, the first move it does not
// hold. Who laid it: a weapon (the event's `weapon` is an item of `build.weapons`), the Phial (the field's
// word of the pickup), or else a mutation. A hold that rises with no such telling is counted and asked
// nothing, as is one that rises within a Freeze.
// A BODY HELD THAT SHOWS NO FREEZE is counted and asked nothing. MEASURED Dec 10, 2026, 12:20 PM MT by a
// throwaway probe on the second level's second seed: 49 bodies, each on the one first move of its hold,
// held by the Stillwater Phial's Freeze (the weapons' bag has `frozenUntil`), the status not yet written
// (the Phial is taken in the step of the pickups, after the step that writes `Enemy.shown`).
// A MOVE below is one step of the moves (the contract's step of `enemies.move` and `boss.move`) on which a
// body stood frozen. One clause a test:
//   the rides are whole: together they met a frozen regular, elite and named elite, a frozen body in a
//     tell, in a strike, in a recovery and in no part of a card, a mark in its tell on a frozen body, and
//     a thaw of a body caught in a part of a card;
//   "its body ... stop": a frozen body in a part of its card, or a hard one, with no push waiting on it,
//     stands after the move where it stood before it;
//   the same, of every frozen body: its own speed, `Enemy.vel`, is nothing after the move;
//   the same, of a frozen body in no part of a card with no push waiting: what parts it from its
//     neighbours carries it no farther in a move than the separation's cap of a step (l.248);
//   "pauses ... attack poses": the part of its card and the card are after the move what they were;
//   "all its clocks stop": the end of that part, `EnemyAct.until`, is one step later after the move;
//   "Its danger marks stay as they are and stop filling": a hazard of its own in its tell is after the
//     move in its tell, of the same shape, its `liveAt` and `endAt` each one step later;
//   "Shots already loosed fly on": a live hazard of its own either stands with it (the same shape, both
//     clocks one step later), or stands with it written back to its tell (the same shape, its `endAt`
//     one step later, its `liveAt` the step after the move: the shape the cure of the ruling's (b) gives
//     a held strike, MY PICK of Dec 10, 2026, 1:59 PM MT on the cards and chests' builder's question,
//     since `tell` "cannot hurt yet", src/sim/contract/types.ts), or runs on live time (both clocks as
//     they were); one of a single hit (`Hazard.once`, "a shot") that runs on live time is of another
//     shape after the move, it flies; none is spent in a move before its `endAt`, and none is half the
//     one and half the other;
//   "At the thaw ... marks resume from the same point": a hazard that stood with its held body and still
//     stands has, after the first move its body is not held on, as long to run as when it stood; a strike
//     (it stood live, or was written back) is live; a mark is in its tell with the `liveAt` it had, or
//     live. A STRIKE THAT STOOD is also a live hazard that stood through the one first move of a hold on
//     which the Freeze was not yet shown (the Phial's, the stage's), kept once the body shows it;
//   "all its clocks stop": the moves send no `attackBeat` of a body that stands frozen on them, and no
//     hazard of a body that stood frozen is named by a second beat `strike`;
//   no hazard of a frozen body appears in a move;
//   "Freeze itself runs on live time so it can end": the end of the hold, `Enemy.stunUntil`, is after
//     the move what it was;
//   "At the thaw ... resume from the same point": a body caught in a part of its card is, before the
//     first move it is not held on, in that part of that card with as long to run as when it was caught;
//   LR67: a hard body (a giant, a boss) that stands frozen is in no tell and no strike and owns no hazard
//     in its tell or live;
//   l.87, l.102 to l.106, l.125: a weapon's Freeze is laid for `status_freeze_s`, the Phial's for
//     `phial_freeze_s`, each times `boss_freeze_resistance` on an elite, a named elite, a giant or a boss,
//     in whole steps as the contract counts a length; a mutation's is no longer than the third figure of
//     `mutation_cc_cap`, the same share taken;
//   through its hold a Freeze is shown: the body shows `frozen` after every step it was laid before and
//     ends after, and not after the step it ends on, unless one is told anew on that step;
//   "`status_freeze_immunity_s` = 4.0 s after thaw": no weapon's and no mutation's Freeze is laid on a
//     body sooner after the end of its last Freeze than that length (the Phial's goes "through" it, and
//     is not asked);
//   "consume all on Freeze", "During Freeze do not apply Chill": no body shows `frozen` and `chill` after
//     one step;
//   "No slow shortens an attack warning": a body that is slowed (`Enemy.slowMult` under the whole) and
//     not held has, after the move, every hazard of its own that was in its tell with the `liveAt` and
//     the `endAt` it had;
//   the watch moved nothing; and the bed's guards find no fault.
// THREE CLAUSES STOOD AS EXPECTED FAILURES, the failing test first (the lead's rulings ct65 and ct69 of
// Dec 10, 2026, 1:16 and 1:57 PM MT, on LR80), each one test over all the rides, since a ride that met
// none would pass. The keeper's rows (his mail of 3:03 PM MT): O2778 (a), O2791 (b), O2816 the event's.
// TURNED to plain clauses in the head that joins the cure (Dec 10, 2026, 3:16 PM MT; the lead's ct67):
// the cure is the cards and chests' builder's, in src/sim/enemies/index.ts (`separate`, the held strike,
// `holdGap`), his head 4dd79fda2cd7258ea62e19b0b6afab813324901b on agent/land-8-freeze; their three rows
// are out of tests/tools/skips.list.ts. On a tree without that cure the three are red, and say the fault:
//   (a) "the enemy-to-enemy separation moves no frozen body": a frozen body in no part of a card, with no
//     push waiting on it, stands after the move where it stood (the clause above of a body in a part of
//     its card, asked of the rest);
//   (b) "a frozen body lands no strike": no `riderHit` names a body that stands frozen on that step with
//     an attack that is not a touch (`RiderHit.attack`, 'contact' "for a body's touch",
//     src/sim/contract/modules.ts) and of which a hazard of that body STOOD live with it. A touch is
//     ruled no fault and is counted as before. A hit of a hazard that ran on live time is a shot loosed
//     ("Shots already loosed fly on") and is counted apart; so is a hit on the step a Freeze was laid
//     after the moves (the weapons' step, the field's): the enemies have no step between, the cards and
//     chests' builder names it NOT CURED, and it is before the lead, asked nothing here;
//   the event's: "the body of an event is what its class says, a regular for LR80" (ct69): on the stage a
//     body of an event it froze, with no push waiting, stands after the move where it stood (what
//     carried it is `holdGap`, the ring's lane of BALANCE.md l.326, traced 2:02 PM MT; ct70 (1): "holdGap
//     moves no held body: it asks the hold").
// A CLAUSE OF THE THAW OF SUCH A BODY, plain (the lead's ct70 (3) and ct71 (4), 2:14 and 2:39 PM MT: "At
// the thaw a body inside the lane is not set to its side in one step", "none farther in a step than the
// cap of the separation"): on the stage, on the first move a body of an event is not held on, with no
// push waiting, it goes no farther than its own travel of that move (`Enemy.vel` over the step rate), the
// separation's cap and one step out of the lane of that same cap together. It was red on the cure's first
// head (4ad6792b: one thaw of 70 set a body 0.689 L in the step) and is green on 4dd79fda, where a body
// that stood held in the lane is set no farther a step than the separation's cap until it is out of it.
// THE STAGE (added Dec 10, 2026, 1:36 PM MT, a fault of my own design set right: the four rides met (a)
// on one ride alone, by one Phial, and under another seat's cure that ride changed and met none, so the
// expected failure passed with the fault uncured). A fifth ride, the first level on the bed's first seed,
// on which THE TEST'S HAND lays the Phial's Freeze, by the very call the field makes at a Phial's touch
// (`weapons.freeze` on every living body whose circle reaches `state.view`, the Phial's three settings
// and its name, after the field's `collect`, the step of the pickups), each time no hold of its own
// stands and the field holds what a clause needs: two regulars or elites in no part of a card, with no push
// waiting, closer than the separation keeps them (`enemy_sep_factor` times the sum of their radii), or a
// soft body in the strike of its card with a live hazard of its own. A staged body, for the two clauses,
// is one the hand froze, while it is held: from the first move, whether it shows the Freeze yet or not
// ("the freeze holds from the step it lands", the same ruling). The two clauses are asked of the four
// rides and of the stage together; a clause of its own asks that the stage laid what they need. The stage
// is the watch and the hand together: the watch's clauses of a mark in its tell, of a live hazard, of the
// thaw of a hazard and of the beats are asked of it too, in one test; no guard and no hash are, since
// the hand writes the state. On the stage (a) is asked of "a regular or an elite" (LR80's words: the
// forms `regular`, `elite`, `namedElite`) and of a move farther than the slack of a sum of floats. The
// hand also lays where a body of an event stands in no part of a card, for the event's clause and the
// clause of its thaw.
// A FOURTH EXPECTED FAILURE, THE STAGE OF ONE STEP (the lead's ruling ct72 (2) of Dec 10, 2026, 3:24 PM
// MT: "a Freeze laid after the enemies move leaves a standing strike live for the riders step of that
// same step. LR80 says a Freeze stops the body and all its clocks, so that strike should not land: a
// FAULT, a small one"; the keeper's row O2842 by his mail of 3:29 PM MT; the cure is the enemies'
// builder's). The loop's order is the cause to be read: the bodies move, then the weapons fire and the
// field collects, then the knight takes the hits; a Freeze of a weapon or of the Phial is laid after the
// bodies' move of its step. On the fifth ride the hand holds nearly every body, so no strike of a body
// not yet held lands there (counted: none). So: the first ride of the four is the scout as well, behind
// three doors more that read and write nothing, and finds every step on which a strike that stands with
// its body (a hazard of the body, of the hit's attack, with the shape it had before the move, or laid in
// that move) landed on the knight, of a soft body in view that no hold held. A sixth ride plays the
// same level and seed on the plain modules to the first such step, and there, after the field's
// `collect`, the hand lays the Phial's Freeze once on every living body in view. Up to that call the
// ride is the scout's, step for step. The clause: no strike that stands with its body lands on the
// knight on that step of a body the hand froze on it. A clause of its own asks that the scout found
// such a step, that the ride ran to it, that the hand laid once and that the scout's body stood held.
// NOT HELD HERE: the multiplier of a mutation's Freeze under its cap; the two stacks of Chill a body takes
// in its immunity; that a hard body in a committed tell takes the slow in the Freeze's place (the moves
// of a hard body at that very slow are counted); how the immunity runs for a Freeze the Phial laid over
// one that stood; a hold that is no Freeze (a lord's cut of a helper, a Bombardier's helper held to
// its burst: counted where met); Chill's own strength and length; a root; of the ruling's (a),
// that the neighbour "takes the whole of the parting, under the same cap and never through a wall or
// prop", and the parting of a body on the one first move of the Phial's hold, when it shows no Freeze
// yet; of its (b), that the strike that goes on at the thaw lands (the clauses of the thaw ask the part,
// the hazard and their lengths, not the hit), and a body with a strike that stood and a shot loosed of
// one attack's name at once (the hit is then read as the strike's); of the Freeze laid after the moves
// (O2842), a weapon's or a pickup's own in the rides (the watch counts such hits: none met), a body in
// the tell of its card on that step, a shot (taken by the name of its attack: an attack a hazard of
// which had another shape after a move than before it on the scout's ride is left out whole, its
// standing hazards too), and any step but the first the scout found; of the thaw of a body of an
// event, the steps after the first; a frozen body's touch (ruled no fault: counted); the cooldowns, the arrival grace,
// a rally's link, a land rule's step (the module's own bag: tests/sim/enemies); a lord, a part, a helper;
// other levels and lands; anything painted or heard.
// No number of the game is typed: the cap and the lengths are the data's, the levels are the roster's and
// the table's, the seeds the bed's, every count is of what the rides met.
import { describe, expect, it } from 'vitest';
import { hypot } from '../../../src/core/math';
import { rosters } from '../../../src/data/index';
import { PICKUP } from '../../../src/sim/field/index';
import { ZOOM_NONE, buildModules, levelId, ticksOf } from '../../../src/sim/index';
import type { Ctx, Enemy, LevelId, Modules, RunStart, SimEvent, State } from '../../../src/sim/index';
import { BED_SEEDS, FightRider, bedRun, data, start } from './bed';
import type { BedRider, BedRun } from './bed';
import { rideLimit } from './limits';

rideLimit();

/** Counts of the test, no number of the game. */
const NONE = 0;
const ONCE = 1;
const TWO = ONCE + ONCE;
/** How many of a clause's finds are printed. */
const SAID = TWO + TWO + TWO;
/** The slack of a sum of floats, in L: a bound of the watch, not a figure of the rule. */
const SLACK = Math.sqrt(Number.EPSILON);
/** The status a frozen body shows (the contract's SHOWN_STATUSES). */
const FROZEN = 'frozen';
/** The attack's name of a body's touch on a `riderHit` (src/sim/contract/modules.ts, `RiderHit.attack`). */
const TOUCH = 'contact';
/** The body whose first level is ridden, by the roster's name of it (ENEMIES-roster.md, the first land). */
const OGRE = 'Ogre-Knight';
/** The farthest the separation carries a body in one step (BALANCE-feel.md l.248), read. */
const PARTED = data.number('enemy_sep_push_L_s') / data.stepHz;
/** The farthest a thawed body is set out of a ring's lane in one step (the lead's ruling ct71 of Dec 10, 2026, 2:39 PM MT: "none farther in a step than the cap of the separation"), read. */
const LANE_STEP = PARTED;

/** The lengths the plan names (BALANCE-build.md l.87, l.102, l.125, l.194), read; `LAST` is a list's last place. */
const FREEZE_S = data.number('status_freeze_s');
const IMMUNE = ticksOf(data.number('status_freeze_immunity_s'));
const PHIAL_S = data.number('phial_freeze_s');
const SHARE = data.number('boss_freeze_resistance');
/** The Phial's two settings of a hard body (l.125), and how near the separation lets two centres come, in sums of their radii (l.248), read. */
const PHIAL_SLOW = data.number('phial_hard_body_slow');
const PHIAL_SLOW_S = data.number('phial_hard_body_slow_s');
const KEPT_APART = data.number('enemy_sep_factor');
const MUTATION_MOST_S = data.numbers('mutation_cc_cap').slice(-ONCE)[NONE]!;
/** The speed a hard body keeps under the slow that stands for a Freeze it resists (l.110), read. */
const HARD_SLOWED = ONCE - data.number('hard_body_control_slow');
/** The status of Chill a body shows, and the word of a Freeze in the event `statusLaid`. */
const CHILL = 'chill';
const FREEZE = 'freeze';
/** The bodies that take a control for the share (l.102 to l.106). */
const SHARED: readonly string[] = ['elite', 'namedElite', 'giant', 'boss'];

/** The first land's rows; the level the roster names as the body's first, and the first that names a stronger form. */
const LAND = data.tables.levels[NONE]!;
const ROSTERED = rosters.find((l) => l.number === LAND.number)?.bodies.find((b) => b.name === OGRE);
const FIRST_MET = LAND.levels.find((r) => r.level === ROSTERED?.fields['First met']?.level);
const STRONGER = LAND.levels.find((r) => r.fights.some((f) => f.strongerForm === true));
const LEVELS: readonly LevelId[] = [FIRST_MET, STRONGER].flatMap((row) => (row === undefined ? [] : [levelId({ land: LAND.number, level: row.level })]));

/** The forms the plan's LR80 speaks of ("a regular or an elite") and LR67's hard bodies that the levels hold. */
const SOFT: readonly string[] = ['regular', 'event', 'elite', 'namedElite'];
const HARD: readonly string[] = ['giant', 'boss'];
/** LR80's "a regular or an elite", the forms the stage asks the ruling's (a) of. */
const ASKED: readonly string[] = ['regular', 'elite', 'namedElite'];

/** A hazard of a body as the watch keeps it. */
interface Kept { phase: string; liveAt: number; endAt: number; shape: string; once: boolean; attack: string }
/** A hazard that stood with a held body: its body, how long it had to run from the step after the move, its phase and `liveAt` after the move, and whether it is a strike (it stood live, or was live before a held move). */
interface Stood { body: number; form: string; left: number; attack: string; phase: string; liveAt: number; strike: boolean }
/** A frozen body before a move. */
interface Before {
  id: number; form: string; x: number; y: number; pushed: boolean; part: string; card: string | null; until: number | null; hold: number;
  hazards: Map<number, Kept>;
}
/** A body caught by a Freeze in a part of its card: the part, the card, and how long the part had to run. */
interface Caught { part: string; card: string | null; left: number }
/** What the watch saw of one ride. */
interface Seen {
  /** The moves a body stood frozen on, by its form and the part of its card. */
  moves: Map<string, number>;
  /** The moves a body was held on and showed no Freeze (a stun that is none). */
  otherHolds: number;
  /** The clauses' finds, each a line; and the counts the clauses print. */
  stood: string[]; gait: string[]; parted: string[]; partedMoves: number; partedFarthest: number; pose: string[]; clock: string[];
  marks: string[]; markMoves: number; live: string[]; standing: number; onLiveTime: number; flying: number; appeared: string[];
  hold: string[]; thaw: string[]; thaws: number; hard: string[]; hardMoves: number;
  /** The ruling's (a) and (b): a frozen body in no part of a card that moved with no push waiting; a strike of a frozen body that landed. */
  crowd: string[]; struck: string[];
  /** A live strike written back to its tell with its held body; the thaws of a hazard that stood; the beats `strike` the moves sent; and the finds of the two clauses. */
  heldBack: number; resumes: number; resumed: string[]; strikeBeats: number; beats: string[];
  /** A live hazard that stood through the one first move of a hold, before the Freeze was shown; and the thaws of a strike. */
  unshown: number; resumesStrike: number;
  /** Hits of a frozen body that are no touch and no strike that stood: of a hazard that ran on live time (a shot loosed); on the step the Freeze was laid, after the moves. */
  loosed: number; sameStep: number;
  /** The hits the knight took that name a body frozen on that step: the attack's name and the count. */
  hits: Map<string, number>;
  /** The Freezes laid, by the body's form, who laid it and its length in steps. */
  lays: Map<string, number>;
  /** Told a step after the hold rose; holds that rose with no telling; holds that rose within a Freeze. */
  toldLate: number; untold: number; within: number;
  length: string[]; shown: string[]; shownSteps: number; immune: string[]; again: number; soonest: number; chill: string[];
  /** The moves a frozen body stood on with less HP than on the move before. */
  hurt: number;
  slowed: string[]; slowedMarks: number; hardSlowed: number;
}
function newSeen(): Seen {
  return {
    moves: new Map(), otherHolds: NONE, stood: [], gait: [], parted: [], partedMoves: NONE, partedFarthest: NONE, pose: [], clock: [], marks: [], markMoves: NONE,
    live: [], standing: NONE, onLiveTime: NONE, flying: NONE, appeared: [], hold: [], thaw: [], thaws: NONE, hard: [], hardMoves: NONE, hits: new Map(),
    lays: new Map(), toldLate: NONE, untold: NONE, within: NONE, length: [], shown: [], shownSteps: NONE, immune: [], again: NONE, soonest: Number.POSITIVE_INFINITY, chill: [],
    hurt: NONE, slowed: [], slowedMarks: NONE, hardSlowed: NONE, crowd: [], struck: [],
    heldBack: NONE, resumes: NONE, resumed: [], unshown: NONE, resumesStrike: NONE, strikeBeats: NONE, beats: [], loosed: NONE, sameStep: NONE,
  };
}
const frozenNow = (state: State, e: Enemy): boolean => !e.gone && state.clock.tick < e.stunUntil && (e.shown ?? []).includes(FROZEN);
const partOf = (e: Enemy): string => (e.act === undefined || e.act.state === 'move' ? 'none' : e.act.state);
function hazardsOf(state: State, id: number): Map<number, Kept> {
  const out = new Map<number, Kept>();
  for (const h of state.hazards) if (h.ownerId === id && h.phase !== 'spent') out.set(h.id, { phase: h.phase, liveAt: h.liveAt, endAt: h.endAt, shape: JSON.stringify(h.shape), once: h.once, attack: h.attack });
  return out;
}
function bump(map: Map<string, number>, key: string): void {
  map.set(key, (map.get(key) ?? NONE) + ONCE);
}

/** The watch of a ride: the real modules behind four doors, and what the doors saw. */
function watched(): { modules: Modules; seen: Seen } {
  const real = buildModules();
  const seen = newSeen();
  let before: Before[] = [];
  const caught = new Map<number, Caught>();
  /** The end of each body's hold before the last move; the holds that rose before this one; the last telling of a Freeze. */
  const holdWas = new Map<number, number>();
  let rose: { id: number; form: string; laid: number; until: number }[] = [];
  const told = new Map<number, { by: string; at: number }>();
  /** The Freeze that stands on a body, the end of its last one, and its HP on the last move it stood frozen. */
  const spell = new Map<number, { by: string; until: number }>();
  const ended = new Map<number, number>();
  const hpWas = new Map<number, number>();
  /** The hazards that stood with a frozen body, each with how long it had to run; those whose body thaws on this move; the beats `strike` a hazard was named by; the hazards of a body that stood frozen; where the step's events stood before the moves. */
  const stood = new Map<number, Stood>();
  /** The live hazards of a body held and not yet showing its Freeze, before a move; and those of them that stood, until the step that writes what a body shows. */
  let unshownBefore: { id: number; form: string; hazards: Map<number, Kept> }[] = [];
  let pending: (Stood & { id: number })[] = [];
  /** The step of the last move each body stood frozen on. */
  const movedFrozenAt = new Map<number, number>();
  let thawing: (Stood & { id: number })[] = [];
  const struckBeats = new Map<number, number>();
  const ofFrozen = new Set<number>();
  let beatsFrom = NONE;
  /** The bodies slowed and not held before a move, each with the clocks of its hazards in their tell. */
  let slowedBefore: { id: number; form: string; marks: Map<number, Kept> }[] = [];
  const modules: Modules = {
    ...real,
    enemies: {
      ...real.enemies,
      move(state, ctx) {
        const tick = state.clock.tick;
        before = [];
        rose = [];
        slowedBefore = [];
        beatsFrom = ((ctx as Ctx & { events?: readonly SimEvent[] }).events ?? []).length;
        // A hazard that stood with a frozen body and still stands, whose body is not frozen on this move: its thaw.
        thawing = [];
        for (const [id, st] of [...stood]) {
          const e = state.enemies.find((x) => x.id === st.body);
          if (e === undefined || e.gone || !hazardsOf(state, st.body).has(id)) stood.delete(id);
          else if (!(tick < e.stunUntil)) {
            thawing.push({ id, ...st });
            stood.delete(id);
          }
        }
        unshownBefore = state.enemies.filter((e) => !e.gone && tick < e.stunUntil && !frozenNow(state, e) && SOFT.includes(e.form))
          .map((e) => ({ id: e.id, form: e.form, hazards: new Map([...hazardsOf(state, e.id)].filter(([, h]) => h.phase === 'live')) }));
        for (const e of state.enemies) {
          if (e.gone) continue;
          const frozen = frozenNow(state, e);
          // A hold that rose since the last move, and holds on this one: laid on the step before.
          if (e.stunUntil > (holdWas.get(e.id) ?? NONE) && tick < e.stunUntil) rose.push({ id: e.id, form: e.form, laid: tick - ONCE, until: e.stunUntil });
          holdWas.set(e.id, e.stunUntil);
          if (frozen) {
            if (e.hp < (hpWas.get(e.id) ?? e.hp)) seen.hurt += ONCE;
            hpWas.set(e.id, e.hp);
          } else hpWas.delete(e.id);
          if (!(tick < e.stunUntil) && e.slowMult < ONCE) {
            const marks = new Map([...hazardsOf(state, e.id)].filter(([, h]) => h.phase === 'tell'));
            slowedBefore.push({ id: e.id, form: e.form, marks });
            if (HARD.includes(e.form) && e.slowMult === HARD_SLOWED) seen.hardSlowed += ONCE;
          }
          if (!frozen && tick < e.stunUntil) seen.otherHolds += ONCE;
          const part = partOf(e);
          const left = e.act === undefined ? null : e.act.until - tick;
          if (!frozen) {
            // The thaw: the first move a caught body is not held on.
            const was = caught.get(e.id);
            if (was !== undefined && tick >= e.stunUntil) {
              seen.thaws += ONCE;
              if (part !== was.part || (e.act?.card ?? null) !== was.card || left !== was.left) {
                seen.thaw.push(`the step ${tick}, body ${e.id}, ${e.form}: caught in ${was.part} of ${was.card} with ${was.left} steps to run, thawed in ${part} of ${e.act?.card ?? null} with ${left}`);
              }
              caught.delete(e.id);
            }
            continue;
          }
          if (!caught.has(e.id) && part !== 'none' && left !== null) caught.set(e.id, { part, card: e.act?.card ?? null, left });
          before.push({
            id: e.id, form: e.form, x: e.pos.x, y: e.pos.y, pushed: (e.status as { push?: unknown } | undefined)?.push !== undefined,
            part, card: e.act?.card ?? null, until: e.act?.until ?? null, hold: e.stunUntil, hazards: hazardsOf(state, e.id),
          });
        }
        real.enemies.move(state, ctx);
      },
    },
    boss: {
      ...real.boss,
      move(state, ctx) {
        real.boss.move(state, ctx);
        const tick = state.clock.tick;
        for (const b of before) {
          const e = state.enemies.find((x) => x.id === b.id);
          if (e === undefined || e.gone) { caught.delete(b.id); continue; }
          const who = `the step ${tick}, body ${b.id}, ${b.form}, in ${b.part}`;
          bump(seen.moves, `${b.form} ${b.part}`);
          const far = hypot(e.pos.x - b.x, e.pos.y - b.y);
          const hard = HARD.includes(b.form);
          if (!b.pushed) {
            if (b.part !== 'none' || hard) {
              if (far !== NONE) seen.stood.push(`${who}: moved ${far} L with no push waiting`);
            } else if (far !== NONE) {
              seen.partedMoves += ONCE;
              seen.partedFarthest = Math.max(seen.partedFarthest, far);
              if (far > SLACK && ASKED.includes(b.form)) seen.crowd.push(`${who}: moved ${far} L with no push waiting`);
              if (far > PARTED + SLACK) seen.parted.push(`${who}: moved ${far} L with no push waiting, the separation's cap of a step is ${PARTED} L`);
            }
          }
          if (e.vel.x !== NONE || e.vel.y !== NONE) seen.gait.push(`${who}: its own speed after the move is (${e.vel.x}, ${e.vel.y}) L/s`);
          const part = partOf(e);
          if (part !== b.part || (e.act?.card ?? null) !== b.card) seen.pose.push(`${who} of ${b.card}: after the move in ${part} of ${e.act?.card ?? null}`);
          if (b.part !== 'none' && b.until !== null && e.act?.until !== b.until + ONCE) seen.clock.push(`${who}: the part's end was ${b.until}, after the move ${e.act?.until ?? null}`);
          if (e.stunUntil !== b.hold) seen.hold.push(`${who}: the hold's end was ${b.hold}, after the move ${e.stunUntil}`);
          const after = hazardsOf(state, b.id);
          for (const id of b.hazards.keys()) ofFrozen.add(id);
          movedFrozenAt.set(b.id, tick);
          for (const [id, h] of b.hazards) {
            const now = after.get(id);
            const said = `${who}, its hazard ${id}, ${h.phase}, liveAt ${h.liveAt}, endAt ${h.endAt}`;
            const later = now !== undefined && now.liveAt === h.liveAt + ONCE && now.endAt === h.endAt + ONCE;
            const same = now !== undefined && now.liveAt === h.liveAt && now.endAt === h.endAt;
            if (h.phase === 'tell') {
              seen.markMoves += ONCE;
              if (now === undefined) seen.marks.push(`${said}: gone or spent after the move`);
              else if (now.phase === 'tell' && later && now.shape === h.shape) stood.set(id, { body: b.id, form: b.form, left: now.endAt - tick - ONCE, attack: now.attack, phase: now.phase, liveAt: now.liveAt, strike: stood.get(id)?.strike ?? false });
              else seen.marks.push(`${said}: after the move ${now.phase}, liveAt ${now.liveAt}, endAt ${now.endAt}, the shape ${now.shape === h.shape ? 'as it was' : 'another'}`);
              continue;
            }
            if (now === undefined) {
              if (tick < h.endAt) seen.live.push(`${said}: gone or spent after the move, before its end`);
              else seen.onLiveTime += ONCE;
            } else if (later && now.shape === h.shape && now.phase === h.phase) {
              seen.standing += ONCE;
              stood.set(id, { body: b.id, form: b.form, left: now.endAt - tick - ONCE, attack: now.attack, phase: now.phase, liveAt: now.liveAt, strike: true });
            } else if (now.phase === 'tell' && now.shape === h.shape && now.endAt === h.endAt + ONCE && now.liveAt === tick + ONCE) {
              // The strike held with its body (the cure of the ruling's (b), the key chosen Dec 10, 2026, 1:59 PM MT): it cannot hurt, so it is a `tell`.
              seen.heldBack += ONCE;
              stood.set(id, { body: b.id, form: b.form, left: now.endAt - tick - ONCE, attack: now.attack, phase: now.phase, liveAt: now.liveAt, strike: true });
            }
            else if (same && now.phase === h.phase && (now.shape !== h.shape || !h.once)) {
              seen.onLiveTime += ONCE;
              if (now.shape !== h.shape) seen.flying += ONCE;
            } else seen.live.push(`${said}: after the move ${now.phase}, liveAt ${now.liveAt}, endAt ${now.endAt}, the shape ${now.shape === h.shape ? 'as it was' : 'another'}`);
          }
          for (const [id, h] of after) if (!b.hazards.has(id)) seen.appeared.push(`${who}: its hazard ${id}, ${h.phase}, appeared in the move`);
          if (hard) {
            seen.hardMoves += ONCE;
            const committed = [...b.hazards.values()].filter((h) => h.phase === 'tell' || h.phase === 'live').length;
            if (b.part === 'tell' || b.part === 'strike' || committed > NONE) seen.hard.push(`${who}: a hard body frozen with ${committed} hazards of its own in a tell or live`);
          }
        }
        // The thaw of a hazard that stood with its body: after the first move the body is not held on.
        for (const t of thawing) {
          const e = state.enemies.find((x) => x.id === t.body);
          if (e === undefined || e.gone) continue;
          const now = hazardsOf(state, t.body).get(t.id);
          seen.resumes += ONCE;
          if (t.strike) seen.resumesStrike += ONCE;
          const whole = now === undefined ? t.left <= NONE : now.endAt - tick === t.left
            && (t.strike ? now.phase === 'live' : now.phase === 'live' || (now.phase === 'tell' && now.liveAt === t.liveAt));
          if (!whole) {
            seen.resumed.push(`the step ${tick}, body ${t.body}, ${t.form}, thawed, its hazard ${t.id}, ${t.strike ? 'a strike' : 'a mark'} that stood ${t.phase}, liveAt ${t.liveAt}, with ${t.left} steps to run from the step after: after the move ${now === undefined ? 'gone or spent' : `${now.phase}, liveAt ${now.liveAt}, with ${now.endAt - tick}`}`);
          }
        }
        // A live hazard of a body held and not yet showing its Freeze, that stood through the move: kept until the step that writes what a body shows.
        for (const u of unshownBefore) {
          const e = state.enemies.find((x) => x.id === u.id);
          if (e === undefined || e.gone) continue;
          const after = hazardsOf(state, u.id);
          for (const [id, h] of u.hazards) {
            const now = after.get(id);
            if (now !== undefined && now.endAt === h.endAt + ONCE && now.shape === h.shape) pending.push({ id, body: u.id, form: u.form, left: now.endAt - tick - ONCE, attack: now.attack, phase: now.phase, liveAt: now.liveAt, strike: true });
          }
        }
        unshownBefore = [];
        thawing = [];
        // The beats of the moves: none of a body that stood frozen on this move, and no second `strike` of a hazard of a body that stood frozen.
        const held = new Set(before.map((b) => b.id));
        for (const event of ((ctx as Ctx & { events?: readonly SimEvent[] }).events ?? []).slice(beatsFrom)) {
          if (event.type !== 'attackBeat') continue;
          if (held.has(event.id)) seen.beats.push(`the step ${tick}, body ${event.id}, frozen: the beat ${event.beat} of ${event.attack}, hazard ${event.hazard}, sent in the move`);
          if (event.beat !== 'strike' || event.hazard < NONE) continue;
          seen.strikeBeats += ONCE;
          const sent = struckBeats.get(event.hazard) ?? NONE;
          struckBeats.set(event.hazard, sent + ONCE);
          if (sent > NONE && ofFrozen.has(event.hazard)) seen.beats.push(`the step ${tick}, body ${event.id}: the beat strike of ${event.attack} names the hazard ${event.hazard} of a body that stood frozen again, ${sent} sent before`);
        }
        before = [];
        for (const b of slowedBefore) {
          const after = hazardsOf(state, b.id);
          for (const [id, h] of b.marks) {
            const now = after.get(id);
            if (now === undefined) continue;
            seen.slowedMarks += ONCE;
            if (now.liveAt !== h.liveAt || now.endAt !== h.endAt) seen.slowed.push(`the step ${tick}, body ${b.id}, ${b.form}, slowed, its hazard ${id} in its tell, liveAt ${h.liveAt}, endAt ${h.endAt}: after the move liveAt ${now.liveAt}, endAt ${now.endAt}`);
          }
        }
        slowedBefore = [];
      },
    },
    weapons: {
      ...real.weapons,
      fire(state, ctx) {
        const sent = (ctx as Ctx & { events?: readonly SimEvent[] }).events ?? [];
        const from = sent.length;
        real.weapons.fire(state, ctx);
        const tick = state.clock.tick;
        // What stood through the first move of a hold is a Freeze's if the body shows it now.
        for (const st of pending) {
          const e = state.enemies.find((x) => x.id === st.body);
          if (e === undefined || !frozenNow(state, e)) continue;
          seen.unshown += ONCE;
          const { id, ...rest } = st;
          stood.set(id, rest);
        }
        pending = [];
        for (const event of sent.slice(from)) if (event.type === 'statusLaid' && event.status === FREEZE) told.set(event.id, { by: event.weapon, at: tick });
        // The holds that rose before this step's move, each named by a telling of the step it rose or of this one.
        for (const r of rose) {
          const said = told.get(r.id);
          const stands = spell.get(r.id);
          if (stands !== undefined) {
            seen.within += ONCE;
            stands.until = Math.max(stands.until, r.until);
            continue;
          }
          if (said === undefined || said.at < r.laid) { seen.untold += ONCE; continue; }
          if (said.at === tick) seen.toldLate += ONCE;
          const steps = r.until - r.laid;
          const share = SHARED.includes(r.form) ? SHARE : ONCE;
          const who = `the step ${r.laid}, body ${r.id}, ${r.form}, a Freeze laid by ${said.by} for ${steps} steps`;
          const weapon = state.build.weapons.some((slot) => slot.item === said.by);
          const kind = said.by === PICKUP.phial ? 'the Phial' : weapon ? 'a weapon' : 'a mutation';
          bump(seen.lays, `${r.form} by ${said.by} (${kind}) ${steps}`);
          if (kind === 'the Phial') {
            if (steps !== ticksOf(PHIAL_S * share)) seen.length.push(`${who}: the Phial's is ${ticksOf(PHIAL_S * share)} steps on that body`);
          } else if (kind === 'a weapon') {
            if (steps !== ticksOf(FREEZE_S * share)) seen.length.push(`${who}: a weapon's is ${ticksOf(FREEZE_S * share)} steps on that body`);
          } else if (!(steps > NONE && steps <= ticksOf(MUTATION_MOST_S * share))) seen.length.push(`${who}: a mutation's is ${ticksOf(MUTATION_MOST_S * share)} steps at the most on that body`);
          const last = ended.get(r.id);
          if (kind !== 'the Phial' && last !== undefined) {
            seen.again += ONCE;
            seen.soonest = Math.min(seen.soonest, r.laid - last);
            if (r.laid - last < IMMUNE) seen.immune.push(`${who}: its last Freeze ended on the step ${last}, ${r.laid - last} steps before; the immunity is ${IMMUNE} steps`);
          }
          spell.set(r.id, { by: said.by, until: r.until });
        }
        rose = [];
        const living = new Set<number>();
        for (const e of state.enemies) {
          if (e.gone) continue;
          living.add(e.id);
          const shows = (e.shown ?? []).includes(FROZEN);
          if (shows && (e.shown ?? []).includes(CHILL)) seen.chill.push(`the step ${tick}, body ${e.id}, ${e.form}: shows ${(e.shown ?? []).join(', ')}`);
          const stands = spell.get(e.id);
          if (stands === undefined) continue;
          if (tick < stands.until) {
            seen.shownSteps += ONCE;
            if (!shows) seen.shown.push(`the step ${tick}, body ${e.id}, ${e.form}, held by a Freeze of ${stands.by} to the step ${stands.until}: shows ${(e.shown ?? []).join(', ') || 'nothing'}`);
            continue;
          }
          if (shows && told.get(e.id)?.at !== tick) seen.shown.push(`the step ${tick}, body ${e.id}, ${e.form}, its Freeze of ${stands.by} ended on the step ${stands.until}: shows ${FROZEN} still, with none told anew`);
          ended.set(e.id, stands.until);
          spell.delete(e.id);
        }
        for (const id of [...spell.keys()]) if (!living.has(id)) spell.delete(id);
      },
    },
    rider: {
      ...real.rider,
      takeHits(state, ctx) {
        // The loop's list of the step's events, read and not written; with none to read no hit is counted.
        const sent = (ctx as Ctx & { events?: readonly SimEvent[] }).events ?? [];
        const from = sent.length;
        real.rider.takeHits(state, ctx);
        for (const event of sent.slice(from)) {
          if (event.type !== 'riderHit') continue;
          const e = state.enemies.find((x) => x.id === event.from);
          if (e === undefined || !frozenNow(state, e)) continue;
          bump(seen.hits, `${e.form} in ${partOf(e)}, ${event.attack}`);
          if (event.attack === TOUCH) continue;
          // A strike, for the ruling's (b), is a hazard of that attack that stood with the body on a frozen move; one that ran on live time is a shot loosed, and flies on.
          if ([...stood.values()].some((st) => st.body === e.id && st.attack === event.attack && st.phase === 'live')) seen.struck.push(`the step ${state.clock.tick}, body ${e.id}, ${e.form}, in ${partOf(e)}: its ${event.attack}, a hazard that stood with it, landed on the knight, ${event.taken} taken of ${event.raw}`);
          else if (movedFrozenAt.get(e.id) === state.clock.tick) seen.loosed += ONCE;
          else seen.sameStep += ONCE;
        }
      },
    },
  };
  return { modules, seen };
}

/** What the stage saw: the layings of the hand, the bodies they held, what the field held at a laying, the moves and the hits of a staged body, and the two clauses' finds. */
interface Staged {
  lays: number; bodies: number; pairs: number; strikes: number; events: number; moves: number; eventHeld: number; touches: number; dust: number; eventFarthest: number;
  crowd: string[]; ring: string[]; late: string[];
  /** The thaws of a body of an event the stage froze: how many, the farthest one went past its own travel on that move, and the finds of the clause. */
  eventThaws: number; thawOver: number; leap: string[];
}
const pushWaits = (e: Enemy): boolean => (e.status as { push?: unknown } | undefined)?.push !== undefined;
/** The stage: the real modules, and the test's hand that lays the Phial's Freeze after the field's `collect`. */
function staged(): { modules: Modules; seen: Staged; watch: Seen } {
  const watch = watched();
  const base = watch.modules;
  const seen: Staged = { lays: NONE, bodies: NONE, pairs: NONE, strikes: NONE, events: NONE, moves: NONE, eventHeld: NONE, touches: NONE, dust: NONE, eventFarthest: NONE, crowd: [], ring: [], late: [], eventThaws: NONE, thawOver: NONE, leap: [] };
  /** The bodies the hand froze, and the step the last of its holds ends on. */
  const mine = new Set<number>();
  let standsTo = NONE;
  let before: { id: number; form: string; part: string; x: number; y: number; pushed: boolean }[] = [];
  /** The bodies of an event that stood staged on the last move, and those of them not held on this one: their thaw. */
  let heldLast = new Set<number>();
  let thawed: { id: number; form: string; part: string; x: number; y: number; pushed: boolean }[] = [];
  const stagedNow = (state: State, e: Enemy): boolean => !e.gone && mine.has(e.id) && state.clock.tick < e.stunUntil && SOFT.includes(e.form);
  const modules: Modules = {
    ...base,
    enemies: {
      ...base.enemies,
      move(state, ctx) {
        before = state.enemies.filter((e) => stagedNow(state, e)).map((e) => ({ id: e.id, form: e.form, part: partOf(e), x: e.pos.x, y: e.pos.y, pushed: pushWaits(e) }));
        thawed = state.enemies.filter((e) => !e.gone && heldLast.has(e.id) && !(state.clock.tick < e.stunUntil)).map((e) => ({ id: e.id, form: e.form, part: partOf(e), x: e.pos.x, y: e.pos.y, pushed: pushWaits(e) }));
        heldLast = new Set(before.filter((b) => !ASKED.includes(b.form)).map((b) => b.id));
        base.enemies.move(state, ctx);
      },
    },
    boss: {
      ...base.boss,
      move(state, ctx) {
        base.boss.move(state, ctx);
        for (const b of before) {
          const e = state.enemies.find((x) => x.id === b.id);
          if (e === undefined || e.gone) continue;
          seen.moves += ONCE;
          if (!ASKED.includes(b.form)) seen.eventHeld += ONCE;
          const far = hypot(e.pos.x - b.x, e.pos.y - b.y);
          if (b.pushed || far === NONE) continue;
          if (!(far > SLACK)) seen.dust += ONCE;
          else if (!ASKED.includes(b.form)) {
            seen.eventFarthest = Math.max(seen.eventFarthest, far);
            seen.ring.push(`the step ${state.clock.tick}, body ${b.id}, ${b.form}, in ${b.part}, frozen by the stage: moved ${far} L with no push waiting`);
          } else seen.crowd.push(`the step ${state.clock.tick}, body ${b.id}, ${b.form}, in ${b.part}, frozen by the stage: moved ${far} L with no push waiting`);
        }
        before = [];
        // The thaw of a body of an event: on the first move it is not held on it goes no farther than its own travel, what parts it from its neighbours and one step out of the gap's lane.
        for (const t of thawed) {
          const e = state.enemies.find((x) => x.id === t.id);
          if (e === undefined || e.gone || t.pushed) continue;
          seen.eventThaws += ONCE;
          const far = hypot(e.pos.x - t.x, e.pos.y - t.y);
          const own = hypot(e.vel.x, e.vel.y) / data.stepHz;
          seen.thawOver = Math.max(seen.thawOver, far - own);
          if (far > own + PARTED + LANE_STEP + SLACK) seen.leap.push(`the step ${state.clock.tick}, body ${t.id}, ${t.form}, in ${t.part}, thawed of the stage's Freeze: moved ${far} L in the move, its own travel ${own} L, the separation's cap ${PARTED} L, a step out of the lane ${LANE_STEP} L`);
        }
        thawed = [];
      },
    },
    field: {
      ...base.field,
      collect(state, ctx) {
        base.field.collect(state, ctx);
        const freeze = base.weapons.freeze;
        const tick = state.clock.tick;
        if (freeze === undefined || state.run.phase !== 'live' || tick < standsTo) return;
        const v = state.view;
        const inView = state.enemies.filter((e) => !e.gone && Math.abs(e.pos.x - v.x) <= v.w / TWO + e.radius && Math.abs(e.pos.y - v.y) <= v.h / TWO + e.radius);
        const free = inView.filter((e) => SOFT.includes(e.form) && !(tick < e.stunUntil));
        const loose = free.filter((e) => ASKED.includes(e.form) && partOf(e) === 'none' && !pushWaits(e));
        let pairs = NONE;
        loose.forEach((a, i) => {
          for (const b of loose.slice(i + ONCE)) if (hypot(b.pos.x - a.pos.x, b.pos.y - a.pos.y) < (a.radius + b.radius) * KEPT_APART - SLACK) pairs += ONCE;
        });
        const strikes = free.filter((e) => partOf(e) === 'strike' && [...hazardsOf(state, e.id).values()].some((h) => h.phase === 'live')).length;
        const events = free.filter((e) => !ASKED.includes(e.form) && partOf(e) === 'none' && !pushWaits(e)).length;
        if (pairs === NONE && strikes === NONE && events === NONE) return;
        seen.lays += ONCE;
        seen.pairs += pairs;
        seen.strikes += strikes;
        seen.events += events;
        for (const e of inView) freeze(state, ctx, e.id, PHIAL_S, PHIAL_SLOW, PHIAL_SLOW_S, PICKUP.phial);
        for (const e of inView) {
          if (!(tick < e.stunUntil) || !SOFT.includes(e.form)) continue;
          mine.add(e.id);
          seen.bodies += ONCE;
          standsTo = Math.max(standsTo, e.stunUntil);
        }
      },
    },
    rider: {
      ...base.rider,
      takeHits(state, ctx) {
        const sent = (ctx as Ctx & { events?: readonly SimEvent[] }).events ?? [];
        const from = sent.length;
        base.rider.takeHits(state, ctx);
        for (const event of sent.slice(from)) {
          if (event.type !== 'riderHit') continue;
          const e = state.enemies.find((x) => x.id === event.from);
          if (e === undefined || !stagedNow(state, e)) continue;
          if (event.attack === TOUCH) seen.touches += ONCE;
          // A hit that is no touch, of a body the hand froze on this very step, after the moves: the Freeze is not shown yet, and the watch does not take it.
          else if (!frozenNow(state, e)) seen.late.push(`the step ${state.clock.tick}, body ${e.id}, ${e.form}, in ${partOf(e)}, frozen by the stage on this step: its ${event.attack} landed on the knight, ${event.taken} taken of ${event.raw}`);
        }
      },
    },
  };
  return { modules, seen, watch: watch.seen };
}

/** A rider behind a count of the loop's steps: the bed asks its rider once a step, so the count on a step is that step's number. */
function counted(rider: BedRider): BedRider & { steps: number } {
  return { steps: NONE, inputs(state) { this.steps += ONCE; return rider.inputs(state); } };
}
const inViewOf = (state: State, e: Enemy): boolean => Math.abs(e.pos.x - state.view.x) <= state.view.w / TWO + e.radius && Math.abs(e.pos.y - state.view.y) <= state.view.h / TWO + e.radius;
const shapesOf = (state: State): Map<number, string> => new Map(state.hazards.map((h) => [h.id, JSON.stringify(h.shape)]));
/**
 * A strike that stands with its body, for the clause of the Freeze laid after the moves (O2842): a hazard of the body, of
 * the hit's attack, with the shape it had before the move, or laid in this move by an attack that is no shot. A shot in
 * flight has another shape after a move than before it, and flies on (LR80).
 */
function standsWith(state: State, shapes: ReadonlyMap<number, string>, shots: ReadonlySet<string>, body: number, attack: string): boolean {
  return attack !== TOUCH && state.hazards.some((h) => h.ownerId === body && h.attack === attack && (shapes.has(h.id) ? shapes.get(h.id) === JSON.stringify(h.shape) : !shots.has(h.attack)));
}
/** A step of a ride on which a strike that stands with its body landed on the knight, of a soft body in view that no hold held. */
interface Due { step: number; tick: number; body: number; form: string; attack: string }
/**
 * The scout: a ride's modules behind three doors that read and write nothing. What it finds: every such step
 * (its `standsWith` takes no attack for a shot: the list is cut by `flew` when the ride is whole), and the attacks
 * a hazard of which had another shape after a move than before it.
 */
function scouted(base: Modules, rider: { readonly steps: number }): { modules: Modules; due: Due[]; flew: Set<string> } {
  const due: Due[] = [];
  const flew = new Set<string>();
  let shapes = new Map<number, string>();
  const modules: Modules = {
    ...base,
    enemies: {
      ...base.enemies,
      move(state, ctx) {
        shapes = shapesOf(state);
        base.enemies.move(state, ctx);
      },
    },
    boss: {
      ...base.boss,
      move(state, ctx) {
        base.boss.move(state, ctx);
        for (const h of state.hazards) if (shapes.has(h.id) && shapes.get(h.id) !== JSON.stringify(h.shape)) flew.add(h.attack);
      },
    },
    rider: {
      ...base.rider,
      takeHits(state, ctx) {
        const sent = (ctx as Ctx & { events?: readonly SimEvent[] }).events ?? [];
        const from = sent.length;
        base.rider.takeHits(state, ctx);
        for (const event of sent.slice(from)) {
          if (event.type !== 'riderHit') continue;
          const e = state.enemies.find((x) => x.id === event.from);
          if (e === undefined || e.gone || !SOFT.includes(e.form) || state.clock.tick < e.stunUntil || !inViewOf(state, e)) continue;
          if (standsWith(state, shapes, flew, e.id, event.attack)) due.push({ step: rider.steps, tick: state.clock.tick, body: e.id, form: e.form, attack: event.attack });
        }
      },
    },
  };
  return { modules, due, flew };
}
/** What the stage of one step saw: the layings of the hand, whether the scout's body stood held by it, and the hits of that step of a body it froze. */
interface OneStep { laid: number; held: boolean; late: string[]; loosed: number }
/**
 * The stage of one step (the lead's ruling ct72 (2) of Dec 10, 2026, 3:24 PM MT; the keeper's O2842): the plain modules,
 * and the test's hand that lays the Phial's Freeze once, after the field's `collect` of the step the scout found, by the
 * very call the field makes at a Phial's touch. Up to that call the ride is the scout's, step for step.
 */
function laidOnce(due: Due, shots: ReadonlySet<string>): { modules: Modules; seen: OneStep } {
  const base = buildModules();
  const seen: OneStep = { laid: NONE, held: false, late: [], loosed: NONE };
  const mine = new Set<number>();
  let shapes = new Map<number, string>();
  const modules: Modules = {
    ...base,
    enemies: {
      ...base.enemies,
      move(state, ctx) {
        shapes = shapesOf(state);
        base.enemies.move(state, ctx);
      },
    },
    field: {
      ...base.field,
      collect(state, ctx) {
        base.field.collect(state, ctx);
        const freeze = base.weapons.freeze;
        const tick = state.clock.tick;
        if (freeze === undefined || tick !== due.tick || seen.laid > NONE) return;
        seen.laid += ONCE;
        const inView = state.enemies.filter((e) => !e.gone && inViewOf(state, e));
        for (const e of inView) freeze(state, ctx, e.id, PHIAL_S, PHIAL_SLOW, PHIAL_SLOW_S, PICKUP.phial);
        for (const e of inView) if (tick < e.stunUntil && SOFT.includes(e.form)) mine.add(e.id);
        seen.held = mine.has(due.body);
      },
    },
    rider: {
      ...base.rider,
      takeHits(state, ctx) {
        const sent = (ctx as Ctx & { events?: readonly SimEvent[] }).events ?? [];
        const from = sent.length;
        base.rider.takeHits(state, ctx);
        if (state.clock.tick !== due.tick || seen.laid === NONE) return;
        for (const event of sent.slice(from)) {
          if (event.type !== 'riderHit' || event.attack === TOUCH) continue;
          const e = state.enemies.find((x) => x.id === event.from);
          if (e === undefined || !mine.has(e.id) || !(state.clock.tick < e.stunUntil)) continue;
          if (standsWith(state, shapes, shots, e.id, event.attack)) seen.late.push(`the step ${state.clock.tick}, body ${e.id}, ${e.form}, in ${partOf(e)}, frozen by the test's hand on this step, after the moves: its ${event.attack} landed on the knight, ${event.taken} taken of ${event.raw}`);
          else seen.loosed += ONCE;
        }
      },
    },
  };
  return { modules, seen };
}

/** The bed's start with a level in its place, no save's first run, a view of 1 by name, the knight kept alive. */
function startOn(level: LevelId): RunStart {
  return { ...start, level, firstRun: false, keptAlive: true, fieldZoomStart: ZOOM_NONE };
}
/** The steps of a ride: a half of the level's length. A bound, not a figure of the rule. */
function watchOf(level: LevelId): number {
  return Math.floor(ticksOf(data.level(level).lengthS) / TWO);
}

/** The rides: each level on each seed of the bed, the bed's fighter, behind the watch. */
const RIDES = LEVELS.flatMap((level) => BED_SEEDS.map((seed) => {
  const watch = watched();
  // The first ride is the scout of the stage of one step too: three doors more that read, and a count of its steps.
  const rider = counted(new FightRider());
  const scout = level === LEVELS[NONE] && seed === BED_SEEDS[NONE] ? scouted(watch.modules, rider) : null;
  const run = bedRun(`a Freeze on ${level}, the bed's fighter, seed ${seed}`, seed, rider, { start: startOn(level), capSteps: watchOf(level), modules: scout?.modules ?? watch.modules });
  return { level, seed, seen: watch.seen, run, scout, counted: rider.steps };
}));
/** The stage of one step: the first ride again on the plain modules, to the first step its scout found, the hand laying once on it. Null where the scout found none. */
const ONE = (() => {
  const first = RIDES[NONE];
  const scout = first?.scout ?? null;
  if (first === undefined || scout === null) return null;
  const all = scout.due.filter((d) => !scout.flew.has(d.attack));
  const due = all[NONE];
  if (due === undefined) return null;
  const stage = laidOnce(due, scout.flew);
  const run = bedRun(`a Freeze laid once by the test's hand on ${first.level}, the bed's fighter, seed ${first.seed}, on the step ${due.step}`, first.seed, new FightRider(), { start: startOn(first.level), capSteps: due.step, modules: stage.modules });
  return { level: first.level, seed: first.seed, due, found: all.length, shots: [...scout.flew].sort(), counted: first.counted, steps: first.run.steps, seen: stage.seen, run };
})();
/** The stage: the first level on the bed's first seed, the bed's fighter, the same half, the test's hand laying the Phial's Freeze. */
const STAGE = (() => {
  const level = LEVELS[NONE]!;
  const seed = BED_SEEDS[NONE]!;
  const stage = staged();
  const run = bedRun(`a Freeze laid by the test's hand on ${level}, the bed's fighter, seed ${seed}`, seed, new FightRider(), { start: startOn(level), capSteps: watchOf(level), modules: stage.modules });
  return { level, seed, seen: stage.seen, watch: stage.watch, run };
})();
/** The last ride again on the plain modules, ridden once. */
let plain: BedRun | null = null;
function plainOf(): BedRun {
  const last = RIDES[RIDES.length - ONCE]!;
  plain ??= bedRun(`the same ride on the plain modules, ${last.level}, seed ${last.seed}`, last.seed, new FightRider(), { start: startOn(last.level), capSteps: watchOf(last.level) });
  return plain;
}

/** The moves of the rides together that a reading of "form part" takes. */
function met(take: (form: string, part: string) => boolean): number {
  let count = NONE;
  for (const ride of RIDES) for (const [key, n] of ride.seen.moves) {
    const [form, part] = key.split(' ');
    if (take(form ?? '', part ?? '')) count += n;
  }
  return count;
}
const sum = (of: (seen: Seen) => number): number => RIDES.reduce((total, ride) => total + of(ride.seen), NONE);

describe('a Freeze on the real loop: the body, its clocks and its marks stand, and resume at the thaw', () => {
  it('the roster and the table of the first land name the two levels, and the data has a cap of the separation above nothing', () => {
    expect(ROSTERED).toBeDefined();
    expect(FIRST_MET).toBeDefined();
    expect(STRONGER).toBeDefined();
    expect(new Set(LEVELS).size).toBe(TWO);
    expect(PARTED).toBeGreaterThan(NONE);
  });

  it('the rides are whole: each ran its steps, and together they met every body, part, mark and thaw the clauses ask of', () => {
    for (const ride of RIDES) {
      const seen = ride.seen;
      const moves = [...seen.moves].sort().map(([key, n]) => `${key} ${n}`).join(', ');
      const hits = [...seen.hits].sort().map(([key, n]) => `${key} ${n}`).join('; ');
      console.log(
        `a Freeze on ${ride.level}, seed ${ride.seed}: ${ride.run.steps} steps; moves a body stood frozen on: ${moves === '' ? 'none' : moves}`
        + `; held with no Freeze shown ${seen.otherHolds}; in no part of a card and parted by the crowd on ${seen.partedMoves} moves, the farthest ${seen.partedFarthest} L (the cap of a step ${PARTED} L)`
        + `; marks in their tell ${seen.markMoves}; live hazards that stood with the body ${seen.standing} (written back to their tell ${seen.heldBack}; thaws of one ${seen.resumes}; beats strike sent in the moves ${seen.strikeBeats}), on live time ${seen.onLiveTime} (of another shape after the move ${seen.flying})`
        + `; thaws of a body caught in a part of its card ${seen.thaws}; moves of a hard body ${seen.hardMoves}; hits on the knight that name a frozen body: ${hits === '' ? 'none' : hits}`
        + `; Freezes laid (the form, who, the steps): ${[...seen.lays].sort().map(([key, n]) => `${key}: ${n}`).join(', ') || 'none'}; told a step late ${seen.toldLate}; holds that rose with no telling ${seen.untold}, within a Freeze ${seen.within}`
        + `; steps a Freeze was asked to show ${seen.shownSteps}; laid again on a body after its last ${seen.again}, the soonest ${seen.soonest} steps after its end (the immunity ${IMMUNE})`
        + `; moves a frozen body stood on with less HP ${seen.hurt}; marks in their tell on a slowed body not held ${seen.slowedMarks}; moves of a hard body at the slow that stands for a Freeze ${seen.hardSlowed}`,
      );
      expect(ride.run.steps, `${ride.level}, seed ${ride.seed}`).toBe(watchOf(ride.level));
    }
    expect(met((form) => form === 'regular'), 'a frozen regular').toBeGreaterThan(NONE);
    expect(met((form) => form === 'elite'), 'a frozen elite').toBeGreaterThan(NONE);
    expect(met((form) => form === 'namedElite'), 'a frozen named elite').toBeGreaterThan(NONE);
    for (const part of ['tell', 'strike', 'recover', 'none']) expect(met((form, p) => SOFT.includes(form) && p === part), `a frozen body in ${part}`).toBeGreaterThan(NONE);
    expect(sum((s) => s.markMoves), 'a mark in its tell on a frozen body').toBeGreaterThan(NONE);
    expect(sum((s) => s.thaws), 'a thaw of a body caught in a part of its card').toBeGreaterThan(NONE);
    expect(sum((s) => s.strikeBeats), 'a beat strike sent in the moves').toBeGreaterThan(NONE);
    const laid = (take: (form: string, kind: string) => boolean): number => RIDES.reduce((total, ride) => total + [...ride.seen.lays].reduce((n, [key, count]) => {
      const [form, , kind] = key.split(/ by | \(|\) /);
      return take(form ?? '', kind ?? '') ? n + count : n;
    }, NONE), NONE);
    for (const kind of ['a weapon', 'a mutation', 'the Phial']) expect(laid((_, k) => k === kind), `a Freeze laid by ${kind}`).toBeGreaterThan(NONE);
    expect(laid((form, kind) => !SHARED.includes(form) && kind === 'a weapon'), 'a weapon\'s Freeze at its whole length').toBeGreaterThan(NONE);
    expect(laid((form, kind) => SHARED.includes(form) && kind === 'a weapon'), 'a weapon\'s Freeze at the share').toBeGreaterThan(NONE);
    expect(sum((s) => s.again), 'a Freeze laid again on a body after its last').toBeGreaterThan(NONE);
    expect(sum((s) => s.shownSteps), 'a step a Freeze was asked to show').toBeGreaterThan(NONE);
    expect(sum((s) => s.slowedMarks), 'a mark in its tell on a slowed body').toBeGreaterThan(NONE);
    // "The frozen enemy can still take hits" (l.87).
    expect(sum((s) => s.hurt), 'a frozen body that lost HP').toBeGreaterThan(NONE);
    expect(IMMUNE).toBeGreaterThan(NONE);
    expect(SHARE).toBeLessThan(ONCE);
  });

  describe.each(RIDES)('on $level, seed $seed', (ride) => {
    const seen = ride.seen;
    const first = (said: readonly string[]): string => said.slice(NONE, SAID).join('\n');

    it('"its body ... stop": a frozen body in a part of its card, or a hard one, with no push waiting on it, stands after the move where it stood', () => {
      expect(first(seen.stood)).toBe('');
    });

    it('"its body ... stop": the own speed of a frozen body is nothing after the move', () => {
      expect(first(seen.gait)).toBe('');
    });

    it('a frozen body in no part of a card, with no push waiting, is carried no farther in a move than the separation\'s cap of a step', () => {
      expect(first(seen.parted)).toBe('');
    });

    it('"pauses ... attack poses": the part of its card and the card are after the move what they were', () => {
      expect(first(seen.pose)).toBe('');
    });

    it('"all its clocks stop": the end of the part of its card is one step later after the move', () => {
      expect(first(seen.clock)).toBe('');
    });

    it('"Its danger marks stay as they are and stop filling": a hazard of its own in its tell stays in its tell, of the same shape, both its clocks one step later', () => {
      expect(first(seen.marks)).toBe('');
    });

    it('"Shots already loosed fly on": a live hazard of its own stands with it (live, or written back to its tell with its liveAt the step after the move, the same shape, its end one step later) or runs on live time, one of a single hit that runs on flies, and none is spent in a move before its end', () => {
      expect(first(seen.live)).toBe('');
    });

    it('"At the thaw ... marks resume from the same point": a hazard that stood with its held body and still stands has, after the first move its body is not held on, as long to run as when it stood; a strike is live, a mark is in its tell with the `liveAt` it had, or live', () => {
      expect(first(seen.resumed)).toBe('');
    });

    it('"all its clocks stop": a body sends no beat of an attack in a move it stands frozen on, and no hazard of a body that stood frozen is named by a second beat `strike`', () => {
      expect(first(seen.beats)).toBe('');
    });

    it('no hazard of a frozen body appears in a move', () => {
      expect(first(seen.appeared)).toBe('');
    });

    it('"Freeze itself runs on live time so it can end": the end of the hold is after the move what it was', () => {
      expect(first(seen.hold)).toBe('');
    });

    it('"At the thaw ... resume from the same point": a body caught in a part of its card is, at its thaw, in that part of that card with as long to run', () => {
      expect(first(seen.thaw)).toBe('');
    });

    it('LR67: a hard body that stands frozen is in no tell and no strike and owns no hazard in its tell or live', () => {
      expect(first(seen.hard)).toBe('');
    });

    it('l.87, l.102, l.125: a weapon\'s Freeze is laid for status_freeze_s, the Phial\'s for phial_freeze_s, each times boss_freeze_resistance on an elite, a giant or a boss; a mutation\'s for no longer than its cap', () => {
      expect(first(seen.length)).toBe('');
    });

    it('through its hold a Freeze is shown, and not after the step it ends on, unless one is told anew', () => {
      expect(first(seen.shown)).toBe('');
    });

    it('"status_freeze_immunity_s ... after thaw": no weapon\'s and no mutation\'s Freeze is laid on a body sooner after the end of its last', () => {
      expect(first(seen.immune)).toBe('');
    });

    it('"consume all on Freeze", "During Freeze do not apply Chill": no body shows frozen and chill after one step', () => {
      expect(first(seen.chill)).toBe('');
    });

    it('"No slow shortens an attack warning": a slowed body that is not held keeps the liveAt and the endAt of every hazard of its own in its tell over the move', () => {
      expect(first(seen.slowed)).toBe('');
    });

    it('the bed\'s guards find no fault', () => {
      expect(ride.run.faults.join('\n')).toBe('');
      expect(ride.run.faultCount).toBe(NONE);
    });
  });

  /** The ruling the first two clauses stand on; each names its row of the keeper. */
  const RULED = 'the lead\'s ruling ct65 of Dec 10, 2026, 1:16 PM MT, on LR80';
  const EVENT = 'O2816 (the lead\'s ruling ct69 of Dec 10, 2026, 1:57 PM MT, on LR80 and BALANCE.md l.325; `holdGap`)';
  /** The first finds of a clause on each of the four rides and on the stage, each with its ride. */
  const all = (of: (seen: Seen) => readonly string[], staged: readonly string[]): string => [...RIDES.map((ride) => ({ level: ride.level, seed: ride.seed, said: of(ride.seen) })), { level: STAGE.level, seed: STAGE.seed, said: staged }]
    .flatMap((ride) => ride.said.slice(NONE, SAID).map((line) => `${ride.level}, seed ${ride.seed}, ${line}`)).join('\n');

  it('the stage is whole: the test\'s hand laid the Phial\'s Freeze on two regulars or elites closer than the separation keeps them, on a soft body in its strike with a live hazard and on a body of an event, and a staged body stood through a move', () => {
    const seen = STAGE.seen;
    const watch = STAGE.watch;
    console.log(
      `the stage on ${STAGE.level}, seed ${STAGE.seed}: ${STAGE.run.steps} steps; layings ${seen.lays}, soft bodies they held ${seen.bodies}`
      + `; at a laying, pairs in no part of a card closer than the separation keeps them ${seen.pairs}, bodies in a strike with a live hazard ${seen.strikes}`
      + `; moves a staged body was held on ${seen.moves}, of them with no push waiting: a regular or an elite moved ${seen.crowd.length}, a body of an event moved ${seen.ring.length} (the farthest ${seen.eventFarthest} L, of ${seen.eventHeld} moves it was held on; ${seen.events} such bodies in no part of a card at a laying; thaws of one with no push waiting ${seen.eventThaws}, the farthest past its own travel ${seen.thawOver} L, farther than the two caps ${seen.leap.length}), moved no farther than the floats' slack ${seen.dust}; hits on the knight that name a staged body: a touch ${seen.touches}, on the step of its laying one that is no touch ${seen.late.length}`
      + `; the watch on the stage: live hazards that stood with the body ${watch.standing} (written back to their tell ${watch.heldBack}; through the one first move of a hold, the Freeze not yet shown ${watch.unshown}); thaws of a hazard that stood ${watch.resumes}, of them of a strike ${watch.resumesStrike}; marks in their tell ${watch.markMoves}, on live time ${watch.onLiveTime}`
      + `; hits of a body that shows its Freeze: of a strike that stood ${watch.struck.length}, of a shot loosed ${watch.loosed}, on the step it was laid ${watch.sameStep}`
      + `; the four rides: parted moves ${sum((s) => s.crowd.length)}, strikes that stood ${sum((s) => s.struck.length)}, shots loosed ${sum((s) => s.loosed)}, on the step it was laid ${sum((s) => s.sameStep)}`,
    );
    expect(STAGE.run.steps).toBe(watchOf(STAGE.level));
    expect(seen.pairs, 'a pair closer than the separation keeps them, frozen by the stage').toBeGreaterThan(NONE);
    expect(seen.strikes, 'a body in its strike with a live hazard, frozen by the stage').toBeGreaterThan(NONE);
    expect(seen.moves, 'a move a staged body was held on').toBeGreaterThan(NONE);
    expect(seen.eventHeld, 'a move a staged body of an event was held on').toBeGreaterThan(NONE);
    expect(watch.standing + watch.heldBack + watch.unshown, 'a live hazard that stood with its held body').toBeGreaterThan(NONE);
    expect(watch.resumesStrike, 'a thaw of a strike that stood with its body').toBeGreaterThan(NONE);
    expect(seen.eventThaws, 'a thaw of a body of an event the stage froze').toBeGreaterThan(NONE);
  });

  it('on the stage the strike stands with its body, as on the rides: the clauses of a mark in its tell, of a live hazard, of its thaw and of the beats find nothing', () => {
    const watch = STAGE.watch;
    const first = (said: readonly string[]): string => said.slice(NONE, SAID).join('\n');
    expect(first(watch.marks), 'a hazard in its tell').toBe('');
    expect(first(watch.live), 'a live hazard').toBe('');
    expect(first(watch.resumed), 'the thaw of a hazard that stood').toBe('');
    expect(first(watch.beats), 'the beats').toBe('');
  });

  it(`O2778 (${RULED}; \`separate\`): (a) "the enemy-to-enemy separation moves no frozen body": on the four rides a frozen body in no part of a card, and on the stage every body it froze, with no push waiting on it, stands after the move where it stood`, () => {
    expect(all((s) => s.crowd, STAGE.seen.crowd)).toBe('');
  });

  it(`O2791 (${RULED}; the strike of a card): (b) "a frozen body lands no strike": on the four rides and on the stage no hit on the knight names a body that stands frozen on that step with an attack that is no touch`, () => {
    expect(all((s) => s.struck, STAGE.watch.struck)).toBe('');
  });

  it(`${EVENT}: "the body of an event is what its class says, a regular for LR80": on the stage a body of an event it froze, with no push waiting on it, stands after the move where it stood`, () => {
    expect(STAGE.seen.ring.slice(NONE, SAID).join('\n')).toBe('');
  });

  it('at the thaw a body of an event "is not set to its side in one step" (the lead\'s rulings ct70 and ct71 of Dec 10, 2026, 2:14 and 2:39 PM MT): on the stage, on the first move it is not held on, with no push waiting, it goes no farther than its own travel of that move, the separation\'s cap and one step out of the lane of that same cap together', () => {
    expect(STAGE.seen.leap.slice(NONE, SAID).join('\n')).toBe('');
  });

  it('the stage of one step is whole: the scout found a step on which a strike that stands with its body landed of a soft body no hold held, the ride ran to that step, the hand laid the Phial\'s Freeze once on it after the moves, and that body stood held by it', () => {
    expect(ONE, 'a step the scout found').not.toBeNull();
    const one = ONE!;
    console.log(`the stage of one step on ${one.level}, seed ${one.seed}: the scout found ${one.found} such steps on its ride (the attacks that are shots: ${one.shots.join(', ') || 'none'}); the first is the step ${one.due.step}, tick ${one.due.tick}, body ${one.due.body}, ${one.due.form}, its ${one.due.attack}; the ride ran ${one.run.steps} steps, the hand laid ${one.seen.laid}, the body held ${String(one.seen.held)}; hits on that step of a body the hand froze: of a strike that stands with its body ${one.seen.late.length}, of a shot loosed ${one.seen.loosed}`);
    expect(one.counted, 'the count of the rider\'s calls is the ride\'s steps').toBe(one.steps);
    expect(one.run.steps).toBe(one.due.step);
    expect(one.seen.laid).toBe(ONCE);
    expect(one.seen.held).toBe(true);
  });

  it.fails(`EXPECTED FAIL O2842 (the lead's ruling ct72 (2) of Dec 10, 2026, 3:24 PM MT, on LR80; the row by the keeper's mail of 3:29 PM MT; the cure is the enemies' builder's): "a Freeze laid after the enemies' move leaves a standing strike live for the rider's step of that same step ... that strike should not land": on the stage of one step no strike that stands with its body lands on the knight of a body the hand froze on that step`, () => {
    expect(ONE!.seen.late.join('\n')).toBe('');
  });

  it('the watch moved nothing: the last ride on the plain modules ends as the watched one', () => {
    const last = RIDES[RIDES.length - ONCE]!;
    expect(plainOf().hash).toBe(last.run.hash);
    expect(plainOf().steps).toBe(last.run.steps);
  });
});
