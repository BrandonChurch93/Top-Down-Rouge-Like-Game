// The Huntsman of the Glade's veteran trim, the Inward Chain Snap, ridden on the real loop.
//
// THE PLAN (game-plan/ENEMIES-elites.md):
//   l.450, the card's When: "Rider within 3.10 L after Glamour Spear-Vault or while Spear-Vault is on cooldown".
//   l.451, the Tell: "Hollow Donut Ring ..., 0.95 s (constant per LR50): harmless safe centre from 0.00 L to
//     2.10 L around his boots ..., harmful outer crimson band from 2.10 L to 3.10 L radius".
//   l.453, the Strike: "0.24 s, stationary feet, harmful outer crimson band from 2.10 L to 3.10 L radius (inner
//     0.00 to 2.10 L circle around his boots deals zero attack damage ...), Hit once. ... Clipped at solid
//     boundary walls only".
//   l.456, the Rider answer: "Either ride clean past 3.10 L, or read the wide unfilled hollow centre early and
//     dive inside 2.10 L beside his boots".
//   l.457, the Changes: "Level 6 veteran trim adds Inward Chain Snap (LR54): after S4, if the rider remains
//     inside the 2.10 L hollow centre and a clean outward exit past 1.60 L passes `EscapeGap` 2.1 L ...,
//     Huntsman reels both iron chains inward on a fresh 0.85 s tell (..., 0.16 s Hit once) sealing a solid
//     1.60 L radius crimson Landing ring around his boots while ground beyond 1.60 L goes completely safe".
//   l.24: "Starting on Level 6 of each land, named elites appear in veteran trim".
//
// THE HAND OF THE MEASURE is ./elite-ride.ts's (the lords' ride suite's: the clock put before his slot, the
// levels given, his health and the knight's filled, the safety after a hit put out, each said there). The
// bed's rider (AwayRider, 'far') steers the knight till an Orbit is told and again once its span is over; in
// the span he is moved by his inputs alone, one of four ways, each along the line from the Huntsman's boots
// to where the knight was when the Orbit was told:
//   - STAY: he dives into the hollow, to the middle of the part of it where his hurt circle
//     (`rider_hurt_radius_L`) is clear of the band, and stays there.
//   - OUT: the same dive; when a Snap is told he rides out, to the middle between the Snap's rim (his hurt
//     circle clear of it) and the Orbit's reach.
//   - BAND: he rides to the middle of the band and stands in it.
//   - PAST: he rides out past the Orbit's reach, his hurt circle clear of it.
// A ride ends when the span of its first Orbit is over. (MEASURED Dec 9, 2026: he comes at 375 s on the
// veteran's levels 6 to 9 and is gone from the field some 55 s later, and a knight the bed's rider steers is
// told one Orbit in that time, seldom two.)
// STAY and OUT are ridden on EVERY level of the veteran's that holds him, on the bed's two seeds; BAND and
// PAST on the first of them.
// THE CUT RIDE, a fifth way: he rides as STAY, on each level and seed whose STAY ride was told a Snap. THE
// TEST'S HAND, the one hand this file adds to the ride suite's: on the tick the Snap is told, the wave's clock
// is put one tick before the slot of the level's next fight (as `begin` put it one tick before the Huntsman's
// own), so that fight's warning is due on the tick after, inside the Snap's tell. The rules do the rest: the
// hand writes the clock and nothing of the Huntsman, of the mark or of the knight. This ride goes on after he
// is withdrawn, to the tick the Snap's span would have been over, so that the ticks on which the Snap would
// have struck are ridden with the knight standing where it would have struck him.
//
// A SNAP CUT BY THE BOSS'S WARNING (l.19, LR4: "The instant a boss or lord `boss_warning_s` 3.00 s warning
// begins ..., every living elite halts, cancels any in-progress attack tell, active ground hazard ... and
// withdraws cleanly"): a ride ends on the tick the Huntsman is gone, and where that is before a told Snap's
// first live tick the Snap never strikes. Such a Snap is held as CUT: told as every other, hurting nobody,
// no mark of the card left standing; what a Snap does to the knight is asked of the Snaps that were not cut.
// (MEASURED Dec 10, 2026 on the join 01ed7086: LA7.7, seed 20261202, the Orbit told at tick 2606 and held 22
// ticks, its Snap told at 2700, the warning and `eliteWithdrawn` at 2701. On main 817cc4b7 the same ride told
// no Orbit before the warning. Until then no ride of this file had a Snap cut, and the file read each told
// Snap as one that struck.)
// (MEASURED Dec 11, 2026 on main 567ee9a4: no STAY ride of the bed's two seeds has a Snap cut; the warning
// meets none in its tell, so the test of the cut Snap below ran no expect of the Snap. A warning that falls
// in a Snap's tell by the bed's own steering comes and goes with every change of a ride, so the cut is held
// by the CUT rides, where the test's hand brings the warning into the tell; the STAY rides are still read
// for one, and where one of them meets it the same test asks it of that ride as well.)
//
// A HIT TURNED BY THE KNIGHT'S SHIELD (game-plan/BALANCE-weapons.md l.572, `w_bulwark_block_rule`: "any one
// enemy hit, any class (rule): a charged shield turns the next hit that would remove rider health into 0, then
// fires the wave at once"). The Orbit hits once (l.453, "Hit once"), so where the knight carries a charged
// shield that one hit is turned: the shield's beat `block` is told (src/sim/weapons/iron_bulwark.ts), the mark
// is spent and gone from the state on that tick, and no `riderHit` of the card is told. Such an Orbit is held
// as TURNED: it landed on the knight once, as one that hurt him did, and took no health. The BAND knight is
// asked that the Orbit LANDS on him once, hurt or turned; and that it hurts, by the card's class, on some
// ride of the bed's seeds, so the band's harm is never held by turned hits alone.
// (MEASURED Dec 10, 2026 on the join aab567c1: LA7.6, seed 20261202, BAND: the Orbit told at tick 177, live
// from 234, the knight 2.64 L from the boots; on tick 234 the Iron Bulwark he carries tells `block`, the mark
// is gone and no hit of the card is told. The ride was moved by the weapons helper's 337e410b, O827, which the
// lead weighed and kept; before it this knight carried no charged shield at that tick and was hurt once. Seed
// 20261203 is hurt once, on tick 264. Until then no ride of this file had a hit turned, and the file read each
// Orbit over a knight in the band as one that hurt him.)
// NOT HELD, said so: a Snap turned by the shield. No ride of this file has met one (every Snap that struck a
// knight who stays hurt him once, by the test of it below).
//
// WHAT THIS FILE DOES NOT HOLD, said so: the plan's second condition of the Snap, the "clean outward exit
// past 1.60 L" that "passes `EscapeGap`", is the elites' hand's own test of the way out (hasRoom of
// src/sim/enemies/elites/play.ts), which no word of the contract lets a test read. So this file holds that a
// Snap is told only to a knight in the hollow, on the tick the Orbit ends or, where a hold stands on him on
// that tick, on the first tick he is free of it (below), and what it is where it is told;
// that it is told to SOME knight who stays (the trim lives); and it counts the Orbits after which none was
// told. Which of the hand's tests refused those is in the report (LAND-7 8: MEASURED by a probe not in this
// sha), not here.
// A hold of his (a stun of the knight's weapons) slides a mark's ticks (the elites' `hold`; the keeper's row
// of the question, LAND-7 6): a mark is read as it stands each tick, and its tell as it was laid.
//
// A FREEZE ON THE TICK THE ORBIT ENDS: A CLAUSE TURNED (Dec 13, 2026; the lead's ld222 (3), his en75 (4) of
// Dec 11 and his pr238; the text offered by floor reader 5, bettered and laid by the enemies' builder).
// WHAT IT ASKED BEFORE: every Snap is told on the very tick its Orbit ends. WHAT IT ASKS NOW: every Snap is
// told on the first tick at or after the Orbit's end on which no hold stands on him (`free`, read each tick
// from Enemy.stunUntil as the step before left it, which is what his own move reads: the weapons fire after
// the enemies move, src/sim/contract/steps.ts), which IS the tick the Orbit ends wherever no hold stands on
// it; never before the end, and no later than that first free tick; and where it is a later tick than the
// Orbit's end, every tick that held him from the end on was A FREEZE's (`frozen`: he showed the status
// `frozen`, Enemy.shown, which the weapons write each tick from the Freeze itself, as the step before left
// him). A root, a push and Chill write no Enemy.stunUntil: under them `free` is the tick the Orbit ends and
// the clause asks what it asked before. And, a test of its own, THE FLOOR: one Snap at least is told on the
// very tick its Orbit ends, so the plain case is never held by Freezes alone.
// THE RULE IT RESTS ON (game-plan/ENEMIES-elites.md l.20): "Freeze lasts 0.50x (`boss_freeze_resistance`)
// and pauses the elite, all its clocks, and its marks in place until thaw"; a root "stops travel only (tells
// run on". The lead's en75 (2) of Dec 11, 2026, 8:02 PM MT: a Freeze laid on the last tick before a mark's
// end lets the mark end as laid, and the held act waits for the thaw, provided nothing hurts in that gap
// without a mark of its own (held by tests/sim/enemies/freeze-mark-last-tick.test.ts). No line of the card
// (l.450 to l.457) says that a frozen Huntsman tells; "after S4" (l.457) names no tick.
// PICK (no line of the plan names the tick of a tell that a Freeze keeps from beginning): the first tick he
// is free, and no later, as the lead's ld222 (3)(b) has it. To undo: the two expects of `free` and of
// `frozen` for the one `toBe(o.ended)`, and the FLOOR's test.
// THE CAUSE, READ (the enemies' builder, by a probe of each tick, Dec 11, 2026, on the movers' src 60c9dc4c;
// work/reports/enemies_builder.md, D en74 item 7): LA7.8, seed 20261202, STAY: the Orbit told at tick 168,
// struck at 225, its mark to end at 240; on tick 239 the knight's own longbow lays a Freeze on him
// (Enemy.stunUntil 262); the elites' `hold` (src/sim/enemies/elites/play.ts) keeps his act the Orbit's
// strike through every tick to 262, the mark goes out at 240 as laid, and at 262 his act is the Snap's tell.
// The same, tick for tick, by the lords' builder's probe of Dec 13 on his join
// a42c22c12990ba797c440446e4d76c387c7c34f5 (his measure, STATED here). On main
// 48c727d8190b75617725200e34f229c76987478a this file's text of main read 23 of 23 (floor reader 1, STATED):
// the rides of main lay no Freeze on an Orbit's last tick; the movers move the rides. Whether a line of the
// hold differs between main and the movers is NOT READ here. WHERE THE OLD CLAUSE WAS RED: on the enemies'
// one head for the tenth, 5286a4ae9dbc8c6f354f92a921e4b3d38870d6e9 (main with the movers; MEASURED Dec 13,
// 3:37 AM MT: 1 failed of 23, l.412, 262 against 240), and on the lords' builder's join
// 13390620fad172e5313db4fc1101d8d49c7d485c (his measure, STATED): the same two figures.
// Of the Snaps it now lets through it asks all it asks of the others: the trim's fresh tell and strike, and
// the disk whole in the window.
//
// BAND AND PAST: A CASE ASKED OF THE RIDES THAT MEET IT (Dec 13, 2026; the lead's pr290 (4), on the enemies'
// builder's read of the cause, D en130 and D en131; laid by the enemies' builder).
// WHAT THE DESCRIBE ASKED BEFORE: of each of the bed's two seeds, that an Orbit was told on its BAND ride and
// on its PAST ride, that the BAND knight came to stand in the band and the PAST knight rode out past the reach.
// WHAT IS SO: whether a ride of the bed is told an Orbit, and where, is the course of the level's fight, and
// it moves with the view. The bed's rider keeps far; the card's When (l.450) asks the knight within 3.10 L
// with the Huntsman free of his Glamour Spear-Vault, so a knight who is never so near him then is told no
// Orbit, which is the card as the plan writes it; and an Orbit told to a knight who stands at the map's wall
// leaves him no ground to ride out on along his line. Neither is a fault of the foe, and neither is the case
// this describe is about. (READ Dec 13, 2026 by the enemies' builder's probe on the movers' head 5286a4ae,
// the zoom given by the ride itself, RunStart.fieldZoomStart, a probe's figures and no test's: at the view
// of 1 the bed's rider keeps so far that he stands on the map's wall; seed 20261203 is told three
// Spear-Vaults and no Orbit before the boss's warning withdraws him; seed 20261202 is told its Orbit with the
// knight 0.33 L from the wall, and his shield turns its hit. At the setting's own view both seeds meet the
// case.)
// WHAT IT ASKS NOW: all it asked, word for word, of every ride that MEETS THE CASE, which is two things read
// on the tick the Orbit is told and nothing of what follows it: (1) an Orbit was told in the ride; (2) FREE
// GROUND: a point at his way's length from the Orbit's middle (BAND_L, PAST_L) to which the knight's ground
// is free. Free is four things: the point lies inside the map's bounds (the contract's insideBounds, his body
// circle `rider_body_radius_L`); his body circle may stand at it (the contract's nearestSolid over solidsOf,
// no gap under nothing); the straight line of his middle to it meets no solid (the contract's firstHit); and
// it is no farther from him than his mount rides in the Orbit's tell (`state.build.derived.mountSpeed` by the
// card's `tell_s`, the measure src/sim/boss/warlord-la3.ts takes of a knight's reach).
// THE POINT: on the line from the Orbit's middle to where he stood, as before, where that point is free. Where
// it is not (a knight at the map's wall, whose line runs into it), the same length from the middle on the
// nearest bearing that is free, a step of the BEARINGS at a time to either side: the band is a ring and the
// card's words name no side of it (l.453). The rides of a knight whose first point is free do not move by it.
// A ride with free ground whose knight does not come to stand where his way sends him is red as before.
// THE FLOOR, never lowered: at every view FLOOR rides of each way meet its case, and of BAND's the Orbit hurt
// the knight on HURTS of them (the test of the band's harm, as before). The bed's own seeds are ridden first,
// all of them; where they give fewer, the file takes the seeds after the bed's last, one by one, until the
// floor stands, and no more than MORE of them. A view at which those seeds do not reach the floor turns the
// describe red: the floor is not lowered and no ride is forgiven.
// EVERY RIDE THAT DOES NOT MEET THE CASE IS COUNTED AND SAID in the output, always (not under LA7_SAY), by its
// seed and with why; and of such a ride it is still asked that the card landed on the knight no more than
// once, told what it told once, and that nothing of it strayed.
// A seed whose BAND ride was told no Orbit is not ridden again for PAST: until an Orbit is told the two rides
// are one ride (the bed's rider steers both, and the ways part only in the Orbit's span), so it is counted
// for PAST as told none, and said so.
// PICK (the lead's pr290 (4)(b), "The floor is a number in the file for each view"): ONE number for every
// view, the count of the bed's own seeds, which is what the describe asked at the setting's view before; a
// wider view is given no lower one. To undo: a floor by the view's zoom, read where FLOOR is read.
// PICK (no line of the plan or of the lead's word names the measure of free ground): the four things above,
// by the contract's own readers and the build's own speed, on the tick the Orbit is told; a solid raised
// later, or a knight slowed on free ground, is not read and such a ride is asked the case whole. His circle
// swept along the line is NOT asked: a knight who stands touching a wall starts every such sweep in it (the
// contract's firstHit, "A path that starts inside a solid meets it at once"), also one that leads away from
// the wall. To undo: `shut` in ride.
// PICK (the lead's pr290 (4)(b), "the file takes more seeds, never a lower floor"; probe 3 of the enemies'
// builder on the movers' head, Dec 13, 2026, the zoom given by the ride: at the view of 1 the bed's rider
// keeps so far that he stands on the map's wall, and of 12 seeds 4 were told an Orbit, each with the knight
// on the wall, so more seeds alone reach no floor there): the knight is sent to the nearest FREE bearing of
// his way's length, not into the wall. The test's hand steers him, as it did; no rule of the game is read
// otherwise. To undo: `aimOf` returns its first point, and BEARINGS goes.
// THE TEETH (the lead's pr290 (4)(d)), MEASURED once, Dec 13, 2026, on the movers' head 5286a4ae at the
// setting's view, by a scratch copy of this file with one line more in `ride` (the ring's `effect` set to
// 'none' on the tick it is first seen, so the loop's step 10 hurts by it no more): 2 of the 24 red, "BAND,
// each ride that meets the case" (seed 20261202, the Orbit of tick 212: hurt 0, turned 0) and "BAND: the band
// harms" (12 seeds taken, 4 rides meet the case, the Orbit hurt the knight on 0 of them); the other 22 green.
//
// THE CONTROL: the STAY knight on the land's first level under the veteran's that holds him. He is plain
// there, and no Snap is told after an Orbit that ends with the knight in the hollow.
//
// No number of the game is typed here: each time and length is asked of the data by its name.
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { firstHit, insideBounds, nearestSolid, solidsOf, ticksOf } from '../../../src/sim/contract/index';
import type { Enemy, InputBody, LevelId, ShownStatus, SimEvent, State, Vec, WeaponBeat } from '../../../src/sim/contract/index';
import { bodyId } from '../../../src/sim/enemies/bodies';
import { eliteClass, eliteNumber, eliteTrimOf } from '../../../src/sim/enemies/elites/reads';
import { data } from '../../sim/integration/bed';
import { HURT, SAY, SEEDS, begin, hands, meetingOf, meetingsOf, rideTo, wholeIn } from './elite-ride';
import type { Meeting } from './elite-ride';
import { LA7_LOOP_MS } from './limits';
import { LAND_CODE } from './ride';

vi.setConfig({ testTimeout: LA7_LOOP_MS, hookTimeout: LA7_LOOP_MS });

/** The test's own choice, no number of the game: the Orbits a ride is ridden to. */
const TIMES = 1;
/** The clip of the Orbit's band, as the contract names it (l.453). */
const WALLS = 'walls';

/** The beat a shield tells when it turns a hit (src/sim/contract/events.ts, WEAPON_BEATS; BALANCE-weapons.md l.572). */
const BLOCK: WeaponBeat = 'block';
/** The status a frozen body shows (src/sim/contract/types.ts, SHOWN_STATUSES, E14): written by the weapons each tick from the Freeze itself. */
const FROZEN: ShownStatus = 'frozen';

const ELITE = 'Huntsman of the Glade';
const ORBIT = `Chain-Snare Orbit, ${ELITE}`;
/** The card's name as the rules say it in a beat and in a hit: the heading before its comma. */
const ATTACK = ORBIT.slice(0, ORBIT.indexOf(','));
const BODY = bodyId(data, LAND_CODE, ELITE);
const TRIM = (() => {
  const trim = eliteTrimOf(ORBIT);
  if (trim === null) throw new Error(`the data names no veteran trim of "${ORBIT}"`);
  return trim;
})();
const INNER = eliteNumber(ORBIT, 'inner_L');
const REACH = eliteNumber(ORBIT, 'reach_L');
const RANGE = eliteNumber(ORBIT, 'range_L');
const TELL_S = eliteNumber(ORBIT, 'tell_s');
const TELL = ticksOf(TELL_S);
const STRIKE = ticksOf(eliteNumber(ORBIT, 'strike_s'));
const CLS = eliteClass(ORBIT);
const SNAP_R = TRIM.n('trimRadius_L');
const SNAP_TELL = ticksOf(TRIM.n('trimTell_s'));
const SNAP_LIVE = ticksOf(TRIM.n('trimStrike_s'));
const SNAP_REST = ticksOf(TRIM.n('trimRecovery_s'));
/** Where the knight rides to from the Huntsman's boots, and how near is near enough: parts of the card's own lengths. */
const POCKET_L = (INNER - HURT) / 2;
const BAND_L = (INNER + REACH) / 2;
const PAST_L = REACH + HURT + HURT;
const OUT_L = (SNAP_R + HURT + REACH) / 2;
const SLACK_L = HURT / 4;
/** The circle the rules hold the knight's body by, among the solids and inside the map's bounds (the data's name). */
const BODY_L = data.number('rider_body_radius_L');

type Way = 'stay' | 'out' | 'band' | 'past' | 'cut';

/** Every level of the veteran's that holds him, the first of them, and the first under them. */
const VETERANS = meetingsOf(BODY, true);
const VETERAN = VETERANS[0]!;
const PLAIN = meetingOf(BODY, false);

/**
 * The test's own choices for BAND and PAST, no numbers of the game (the head of this file). FLOOR: the rides
 * of each way that must meet its case, at every view: one for each seed of the bed. HURTS: of BAND's, the
 * rides on which the Orbit must hurt the knight, turned by no shield. MORE: the seeds after the bed's last
 * the file may take to reach them.
 */
const FLOOR = SEEDS.length;
const HURTS = 1;
const MORE = 10;
/** The test's own choice, no number of the game: the bearings round an Orbit's middle the point of BAND or of PAST may lie on, a full turn in this many steps. */
const BEARINGS = 16;
/** The seeds BAND and PAST are ridden on, in the order they are taken: the bed's own, then the MORE after its last. */
const TAKEN: number[] = (() => {
  const own = SEEDS.map(({ seed }) => seed);
  const last = Math.max(...own);
  return [...own, ...Array.from({ length: MORE }, (_, i) => last + i + 1)];
})();

interface Snap {
  /** The mark's own number in the state. */
  hz: number;
  told: number;
  /** Its tell and its live ticks as it was laid. */
  tell: number;
  live: number;
  liveAt: number;
  endAt: number;
  x: number;
  y: number;
  r: number;
  cls: string;
  clip: string | null;
  /** How far the knight was from its middle on its first live tick; null where the ride ended before that tick. */
  at: number | null;
  /** Cut: the Huntsman was withdrawn (a boss's warning, l.19, LR4) before its first live tick, so it never struck. */
  cut: boolean;
}
interface Orbit {
  hz: number;
  /** The ticks on which a mark of this Orbit stood later than it stood the tick before (a hold of his). */
  slid: number;
  told: number;
  /** Its tell and its live ticks as it was laid, and how far the Huntsman's boots were from its middle then. */
  tell: number;
  live: number;
  boots: number | null;
  struck: number;
  ended: number;
  x: number;
  y: number;
  rInner: number;
  rOuter: number;
  cls: string;
  clip: string | null;
  /** Where the knight stood when it was told, and how far that was from the Huntsman's boots. */
  from: Vec;
  far: number;
  /**
   * BAND and PAST alone, read on the tick it was told (aimOf): the point the knight is sent to and the steps
   * of the BEARINGS it lies turned from his own line; FREE GROUND: what shut his ground to the point on his
   * line where no bearing gave him a free one, null where one did. The other ways: no point kept, null.
   */
  aim: Vec | null;
  bent: number;
  shut: string | null;
  /** How far he was from the boots on the Orbit's first live tick, and on its last. */
  atStrike: number | null;
  atEnd: number | null;
  /**
   * The first tick at or after the Orbit's end on which he lived and was not held (a freeze, a stun:
   * Enemy.stunUntil as it stood when he moved that tick); null where the ride ended before one.
   */
  free: number | null;
  /** Of the ticks from the Orbit's end on which a hold stood on him: whether on each he showed the status `frozen` (Enemy.shown, as the step before left it), so the hold was a Freeze; null where no tick held him. */
  frozen: boolean | null;
  /** On the Orbit's last live tick: whether the Huntsman lived, how far the knight was from him, whether the Snap's disk would lie whole in the window. */
  lived: boolean | null;
  toHim: number | null;
  whole: boolean | null;
  snap: Snap | null;
  byOrbit: number;
  bySnap: number;
  /** The first tick of its live span on which its mark stood in the state no longer; null where it stood to its end. */
  gone: number | null;
  /** Turned by the knight's shield: 1 where a `block` was told on the tick its mark went, with no hit of the card on that tick; else 0. */
  turned: number;
}
interface Ride {
  seed: number;
  level: LevelId;
  way: Way;
  steps: number;
  arrived: number;
  veteran: boolean;
  orbits: Orbit[];
  classes: string[];
  hits: number[];
  stray: number;
  tells: Record<string, number>;
  view: string;
  /** The tick the rules said him withdrawn (`eliteWithdrawn`), and the marks of the card that stood once the ride was over. */
  withdrawn: number | null;
  marksLeft: number;
  /** The tick a boss's warning was told (`bossWarning`); null where none was in the ride. */
  warned: number | null;
  /** The marks of the card seen standing on a tick on which he was withdrawn, his own tick of it among them. */
  marksAfter: number;
  /** The last tick ridden. */
  last: number;
}

/** The first tick after the span in which an Orbit's Snap is, or would be, over. */
const spanEnd = (o: Orbit): number => (o.snap !== null ? o.snap.endAt : o.ended + SNAP_TELL + SNAP_LIVE + SNAP_REST);

/** The second of the wave's clock the data gives the level's next fight after a meeting: its warning is due there. */
function nextFightS(at: Meeting): number {
  const after = data.level(at.level).fights.map((f) => f.atS).filter((s) => s > at.atS);
  if (after.length === 0) throw new Error(`the data names no fight of ${at.level} after the Huntsman's slot`);
  return Math.min(...after);
}

/** The point a way sends the knight to: on the line from the Orbit's middle to where he stood when it was told. */
function pointOf(way: Way, orbit: { x: number; y: number; from: Vec; snap: Snap | null }): Vec {
  const reach = way === 'band' ? BAND_L : way === 'past' ? PAST_L : way === 'out' && orbit.snap !== null ? OUT_L : POCKET_L;
  const d = Math.hypot(orbit.from.x - orbit.x, orbit.from.y - orbit.y);
  const ux = d > 0 ? (orbit.from.x - orbit.x) / d : 1;
  const uy = d > 0 ? (orbit.from.y - orbit.y) / d : 0;
  return { x: orbit.x + ux * reach, y: orbit.y + uy * reach };
}

/**
 * What shuts the knight's ground from a place to a point, as the state stands; null where it is free (the
 * head of this file): the point inside the map's bounds, his body circle free to stand at it, the straight
 * line of his middle to it met by no solid, and the point no farther than his mount rides in the Orbit's tell.
 */
function shutBy(state: State, from: Vec, to: Vec): string | null {
  if (!insideBounds(state.field.bounds, to.x, to.y, BODY_L)) return 'the map\'s bounds at its point';
  const solids = solidsOf(state);
  const by = nearestSolid(solids, to.x, to.y, BODY_L);
  if (by !== null && by.gap < 0) return `a solid of class ${by.solid.class} (#${by.solid.id}) where his body would stand at its point`;
  const far = Math.hypot(to.x - from.x, to.y - from.y);
  const hit = firstHit(solids, from.x, from.y, to.x, to.y);
  if (hit !== null) return `a solid of class ${hit.solid.class} (#${hit.solid.id}) ${(far * hit.t).toFixed(2)} L along it`;
  const rides = state.build.derived.mountSpeed * TELL_S;
  return far > rides ? `its length, ${far.toFixed(2)} L, where his mount rides ${rides.toFixed(2)} L in the Orbit's tell` : null;
}

/**
 * The point BAND or PAST sends the knight to, picked on the tick the Orbit is told: the point of his way on
 * the line from the Orbit's middle to where he stood (pointOf) where his ground to it is free; else the same
 * length from the middle on the nearest bearing whose ground is free, a step of the BEARINGS at a time, to
 * the one side and then to the other. `bent`: the steps it was turned. Where no bearing is free: the first
 * point, with what shut it.
 */
function aimOf(state: State, way: Way, x: number, y: number, from: Vec): { to: Vec; bent: number; shut: string | null } {
  const first = pointOf(way, { x, y, from, snap: null });
  const dx = first.x - x;
  const dy = first.y - y;
  let why: string | null = null;
  for (let k = 0; k < BEARINGS; k += 1) {
    const bent = k % 2 === 1 ? (k + 1) / 2 : 0 - k / 2;
    const turn = (bent / BEARINGS) * Math.PI * 2;
    const to = k === 0 ? first : { x: x + dx * Math.cos(turn) - dy * Math.sin(turn), y: y + dx * Math.sin(turn) + dy * Math.cos(turn) };
    const shut = shutBy(state, from, to);
    if (shut === null) return { to, bent: k === 0 ? 0 : bent, shut: null };
    if (why === null) why = shut;
  }
  return { to: first, bent: 0, shut: `${why!}, and on none of the ${BEARINGS} bearings round its middle was it free` };
}

/** The knight's inputs once the Huntsman has come; null where the bed's rider answers (a hand). */
function inputs(state: State, way: Way, orbit: Orbit | undefined): InputBody[] | null {
  if (state.run.overlay !== null || orbit === undefined || state.clock.tick >= spanEnd(orbit)) return null;
  return rideTo(state, orbit.aim ?? pointOf(way, orbit), SLACK_L);
}

function ride(at: Meeting, seed: number, way: Way): Ride {
  const { sim, bed, cap } = begin(at, seed);
  const state = sim.state;
  const out: Ride = { seed, level: at.level, way, steps: 0, arrived: -1, veteran: false, orbits: [], classes: [], hits: [], stray: 0, tells: {}, view: '', withdrawn: null, marksLeft: 0, warned: null, marksAfter: 0, last: 0 };
  const seen = new Set<number>();
  let id = -1;
  /** His Enemy.stunUntil as the step before left it: what his own move reads this tick (the weapons fire after it, contract/steps.ts). */
  let heldTo = 0;
  /** Whether he showed `frozen` as the step before left him. */
  let wasFrozen = false;
  while (state.run.end === null && out.steps < cap) {
    hands(state, id);
    const last = out.orbits[out.orbits.length - 1];
    const events: readonly SimEvent[] = sim.step((id >= 0 ? inputs(state, way, last) : null) ?? bed.inputs(state)).events;
    out.steps += 1;
    const tick = state.clock.tick;
    out.last = tick;
    for (const e of events) {
      if (e.type === 'eliteArrived' && e.body === BODY && id < 0) {
        id = e.id;
        out.arrived = tick;
        out.veteran = e.veteran === true;
        out.view = `${state.view.w.toFixed(2)}x${state.view.h.toFixed(2)}`;
      }
      if (e.type === 'eliteWithdrawn' && e.id === id && out.withdrawn === null) out.withdrawn = tick;
      if (e.type === 'bossWarning' && out.warned === null) out.warned = tick;
      if (e.type === 'attackBeat' && e.id === id && e.beat === 'tell') {
        const said = `${e.attack}, ${e.class}`;
        out.tells[said] = (out.tells[said] ?? 0) + 1;
      }
      if (e.type === 'riderHit' && e.from === id && e.attack === ATTACK) {
        out.classes.push(e.class);
        out.hits.push(tick);
        const orbit = out.orbits.find((o) => tick >= o.struck && tick < o.ended);
        const snap = out.orbits.find((o) => o.snap !== null && tick >= o.snap.liveAt && tick < o.snap.endAt);
        if (orbit !== undefined) orbit.byOrbit += 1;
        else if (snap !== undefined) snap.bySnap += 1;
        else out.stray += 1;
      }
    }
    if (id < 0) continue;
    const him: Enemy | undefined = state.enemies.find((e) => e.id === id && !e.gone);
    const knight = state.rider.pos;
    for (const h of state.hazards) {
      if (h.ownerId !== id || h.card !== ORBIT) continue;
      if (out.withdrawn !== null) out.marksAfter += 1;
      if (seen.has(h.id)) {
        // A hold of his (a stun) slides a mark's ticks (the elites' `hold`): the mark is read as it stands now.
        const of = out.orbits.find((o) => o.hz === h.id || o.snap?.hz === h.id);
        if (of !== undefined && of.hz === h.id) {
          if (of.struck !== h.liveAt) of.slid += 1;
          of.struck = h.liveAt;
          of.ended = h.endAt;
        } else if (of !== undefined && of.snap !== null) {
          if (of.snap.liveAt !== h.liveAt) of.slid += 1;
          of.snap.liveAt = h.liveAt;
          of.snap.endAt = h.endAt;
        }
        continue;
      }
      seen.add(h.id);
      if (h.shape.kind === 'ring') {
        const from = { x: knight.x, y: knight.y };
        const aim = way === 'band' || way === 'past' ? aimOf(state, way, h.shape.x, h.shape.y, from) : null;
        out.orbits.push({
          hz: h.id, slid: 0, told: tick, tell: h.liveAt - tick, live: h.endAt - h.liveAt, boots: him === undefined ? null : Math.hypot(him.pos.x - h.shape.x, him.pos.y - h.shape.y), struck: h.liveAt, ended: h.endAt, x: h.shape.x, y: h.shape.y, rInner: h.shape.rInner, rOuter: h.shape.rOuter, cls: h.class, clip: h.clip ?? null,
          from, far: Math.hypot(knight.x - h.shape.x, knight.y - h.shape.y), aim: aim === null ? null : aim.to, bent: aim === null ? 0 : aim.bent, shut: aim === null ? null : aim.shut,
          atStrike: null, atEnd: null, free: null, frozen: null, lived: null, toHim: null, whole: null, snap: null, byOrbit: 0, bySnap: 0, gone: null, turned: 0,
        });
      } else if (h.shape.kind === 'circle') {
        const of = out.orbits[out.orbits.length - 1];
        if (of === undefined || of.snap !== null) throw new Error(`a disk of "${ORBIT}" at tick ${tick} follows no Orbit of this ride`);
        of.snap = { hz: h.id, told: tick, tell: h.liveAt - tick, live: h.endAt - h.liveAt, liveAt: h.liveAt, endAt: h.endAt, x: h.shape.x, y: h.shape.y, r: h.shape.r, cls: h.class, clip: h.clip ?? null, at: null, cut: false };
        // THE TEST'S HAND of the CUT ride (the head of this file): the wave's clock one tick before the next fight's slot.
        if (way === 'cut') state.clock.wave = ticksOf(nextFightS(at)) - 1;
      } else {
        throw new Error(`a ${h.shape.kind} of "${ORBIT}" at tick ${tick}: no shape of the card this file knows`);
      }
    }
    const now = out.orbits[out.orbits.length - 1];
    if (now !== undefined) {
      const away = Math.hypot(knight.x - now.x, knight.y - now.y);
      if (tick === now.struck) now.atStrike = away;
      if (tick === now.ended - 1) {
        now.atEnd = away;
        now.lived = him !== undefined;
        now.toHim = him === undefined ? null : Math.hypot(knight.x - him.pos.x, knight.y - him.pos.y);
        now.whole = wholeIn(state, now.x, now.y, SNAP_R);
      }
      // The Orbit's mark goes on a tick of its live span: turned where a shield's block is told on that tick and no hit of the card is.
      if (now.gone === null && tick >= now.struck && tick < now.ended && !state.hazards.some((h) => h.id === now.hz)) {
        now.gone = tick;
        if (events.some((e) => e.type === 'weaponFired' && e.beat === BLOCK) && !out.hits.includes(tick)) now.turned = 1;
      }
      if (now.snap !== null && tick === now.snap.liveAt) now.snap.at = Math.hypot(knight.x - now.snap.x, knight.y - now.snap.y);
      if (now.free === null && him !== undefined && tick >= now.ended) {
        if (tick >= heldTo) now.free = tick;
        else now.frozen = (now.frozen ?? true) && wasFrozen;
      }
      if (out.orbits.length >= TIMES && tick >= spanEnd(now)) break;
    }
    // A ride ends on the tick he is gone; the CUT ride goes on to the tick its Snap's span would have been over (above).
    if (him === undefined && (way !== 'cut' || now === undefined || now.snap === null)) break;
    if (him !== undefined) {
      heldTo = him.stunUntil;
      wasFrozen = (him.shown ?? []).includes(FROZEN);
    }
  }
  out.marksLeft = state.hazards.filter((h) => h.ownerId === id && h.card === ORBIT).length;
  // PICK (game-plan/ENEMIES-elites.md l.19 says "the instant" the warning begins; no line says whether a mark
  // whose first live tick is the warning's own tick still strikes): it is read as cut, and a hit of it would
  // turn the test of the cut Snap red. No ride of this file has met that tick. To undo: `<` for `<=`.
  for (const o of out.orbits) if (o.snap !== null) o.snap.cut = out.withdrawn !== null && out.withdrawn <= o.snap.liveAt;
  if (SAY) console.log(JSON.stringify(out));
  return out;
}

const RIDES = new Map<string, Ride>();
const ridden = (at: Meeting, seed: number, way: Way): Ride => {
  const k = `${at.level} ${seed} ${way}`;
  const had = RIDES.get(k);
  if (had !== undefined) return had;
  const made = ride(at, seed, way);
  RIDES.set(k, made);
  return made;
};

const OF_CARD = `${ATTACK}, ${CLS}`;
const orbitsOf = (rides: readonly Ride[]): Orbit[] => rides.flatMap((r) => r.orbits);
/** Whether an Orbit's Snap was told and not cut by his withdrawal: a Snap that came to its strike. */
const struck = (o: Orbit): boolean => o.snap !== null && !o.snap.cut;
const veterans = (way: Way): Ride[] => VETERANS.flatMap((at) => SEEDS.map(({ seed }) => ridden(at, seed, way)));
/** The Orbits that hurt the knight, turned by no shield. */
const hurtOf = (rides: readonly Ride[]): Orbit[] => orbitsOf(rides).filter((o) => o.byOrbit > 0 && o.turned === 0);
/** Why a ride of BAND or of PAST does not meet its case (the head of this file); null where it does. */
const unmet = (r: Ride): string | null => {
  if (r.orbits.length < TIMES) return `no Orbit was told in its ${r.steps} ticks${r.withdrawn === null ? '' : ` (he was withdrawn on tick ${r.withdrawn})`}`;
  const shut = r.orbits.find((o) => o.shut !== null);
  return shut === undefined ? null : `no free ground: when the Orbit of tick ${shut.told} was told, the knight ${shut.far.toFixed(2)} L from its middle, his ground was shut by ${shut.shut}`;
};
/** The rides of a way on the first veteran level: those that meet its case, and each that does not with why (its ride null where it was not ridden for this way). */
interface Taken {
  way: 'band' | 'past';
  /** The seeds taken, the bed's own among them. */
  seeds: number;
  met: Ride[];
  out: { seed: number; why: string; ride: Ride | null }[];
}
const TAKES = new Map<string, Taken>();
/**
 * The bed's own seeds, all; then the seeds after them one by one until the floor stands (FLOOR rides that
 * meet the case; for BAND, HURTS of them hurt by the Orbit), and no more than MORE.
 */
function taken(way: 'band' | 'past'): Taken {
  const had = TAKES.get(way);
  if (had !== undefined) return had;
  const t: Taken = { way, seeds: 0, met: [], out: [] };
  for (const seed of TAKEN) {
    if (t.seeds >= SEEDS.length && t.met.length >= FLOOR && (way !== 'band' || hurtOf(t.met).length >= HURTS)) break;
    t.seeds += 1;
    // Until an Orbit is told the PAST ride of a seed is its BAND ride: one told none is not ridden a second time.
    const band = way === 'past' ? RIDES.get(`${VETERAN.level} ${seed} band`) : undefined;
    if (band !== undefined && band.orbits.length < TIMES) {
      t.out.push({ seed, why: `${unmet(band)!}: its BAND ride, which is this ride until an Orbit is told`, ride: null });
      continue;
    }
    const r = ridden(VETERAN, seed, way);
    const why = unmet(r);
    if (why === null) t.met.push(r);
    else t.out.push({ seed, why, ride: r });
  }
  TAKES.set(way, t);
  return t;
}
/** What is said of the rides taken: counted, each that does not meet the case by its seed and with why. */
const saidOf = (t: Taken): string => {
  const view = [...t.met, ...t.out.flatMap((o) => (o.ride === null ? [] : [o.ride]))].map((r) => r.view).find((v) => v !== '') ?? 'not read';
  const more = t.seeds - SEEDS.length;
  return `${t.way.toUpperCase()}, ${VETERAN.level}, the view ${view} L: ${t.seeds} seeds taken (the bed's ${SEEDS.length}${more > 0 ? ` and the ${more} after them` : ''}, of ${MORE} it may take); `
    + `${t.met.length} rides meet the case (${t.met.map((r) => `${r.seed}${r.orbits.some((o) => o.bent !== 0) ? ` on a bearing turned ${r.orbits.map((o) => o.bent).join(' and ')} of ${BEARINGS}` : ''}`).join(', ')}), the floor is ${FLOOR}${t.way === 'band' ? `; the Orbit hurt the knight on ${hurtOf(t.met).length} of them and was turned by his shield on ${orbitsOf(t.met).filter((o) => o.turned > 0).length}, the floor of the hurt is ${HURTS}` : ''}; `
    + `${t.out.length} do not${t.out.map((o) => `; seed ${o.seed}: ${o.why}`).join('')}`;
};
/** The CUT rides, each beside the STAY ride of its level and seed: one for every STAY ride that was told a Snap. */
const cuts = (): { stay: Ride; cut: Ride; at: string }[] => VETERANS.flatMap((at) => SEEDS.flatMap(({ seed }) => {
  const stay = ridden(at, seed, 'stay');
  return stay.orbits.some((o) => o.snap !== null) ? [{ stay, cut: ridden(at, seed, 'cut'), at: `${at.level} seed ${seed}` }] : [];
}));
/** What of an Orbit and its Snap is settled by the tick the Snap is told. */
const tillSnap = (o: Orbit | undefined): unknown => (o === undefined ? null : {
  told: o.told, struck: o.struck, ended: o.ended, x: o.x, y: o.y, from: o.from, atStrike: o.atStrike, atEnd: o.atEnd, byOrbit: o.byOrbit,
  snap: o.snap === null ? null : { told: o.snap.told, x: o.snap.x, y: o.snap.y, r: o.snap.r },
});

describe(`the veteran Huntsman's Inward Chain Snap on the real loop, ${VETERANS.map((at) => at.level).join(', ')} (ENEMIES-elites.md l.457, l.448 to l.456, l.24)`, () => {
  describe('the knight who dives into the hollow and stays (STAY), on every level of the veteran\'s that holds him', () => {
    beforeAll(() => {
      veterans('stay');
    });

    it('he arrives in veteran trim on each, and an Orbit is told on more than one ride', () => {
      for (const r of veterans('stay')) expect(r.veteran, `${r.level} seed ${r.seed}`).toBe(true);
      expect(veterans('stay').filter((r) => r.orbits.length > 0).length).toBeGreaterThan(1);
    });

    it('each Orbit is the card\'s: its tell and its strike as laid, a ring round his boots from the hollow\'s rim to the reach, of the card\'s class, clipped at walls', () => {
      for (const o of orbitsOf(veterans('stay'))) {
        expect({ tell: o.tell, live: o.live }).toEqual({ tell: TELL, live: STRIKE });
        expect(o.boots).toBe(0);
        expect({ rInner: o.rInner, rOuter: o.rOuter, cls: o.cls, clip: o.clip }).toEqual({ rInner: INNER, rOuter: REACH, cls: CLS, clip: WALLS });
        // "Rider within 3.10 L" (l.449).
        expect(o.far).toBeLessThanOrEqual(RANGE);
      }
    });

    it('the hollow is safe: the knight whose hurt circle is clear of the band is not hurt by the Orbit', () => {
      for (const o of orbitsOf(veterans('stay'))) {
        expect(o.atStrike! + HURT).toBeLessThan(INNER);
        expect(o.atEnd! + HURT).toBeLessThan(INNER);
        expect(o.byOrbit).toBe(0);
      }
    });

    it('the trim lives: a Snap is told after an Orbit, to a knight in the hollow, on more than one ride', () => {
      const told = orbitsOf(veterans('stay')).filter((o) => o.snap !== null);
      expect(told.length).toBeGreaterThan(1);
      for (const o of told) {
        expect(o.lived).toBe(true);
        expect(o.toHim!).toBeLessThanOrEqual(INNER);
      }
    });

    it('a Snap is told on the tick the Orbit ends ("after S4"), or where a Freeze holds him on that tick on the first tick he is free of it and no later (l.20), with the trim\'s fresh tell and strike, whole in the window', () => {
      let onEnd = 0;
      let afterHold = 0;
      for (const r of veterans('stay')) {
        for (const o of r.orbits) {
          if (o.snap === null) continue;
          const at = `${r.level} seed ${r.seed}, the Orbit of tick ${o.told} that ended on ${o.ended}`;
          // Never before the Orbit's end, and on the first tick from it on which no hold stood on him: no later.
          expect(o.snap.told, at).toBeGreaterThanOrEqual(o.ended);
          expect(o.snap.told, at).toBe(o.free);
          // A later tick than the Orbit's end is let through under a Freeze alone: each tick that held him showed `frozen`.
          if (o.snap.told !== o.ended) expect(o.frozen, `${at}: the Snap was told on ${o.snap.told}, and a tick held him from the end on that showed no Freeze`).toBe(true);
          if (o.snap.told === o.ended) onEnd += 1; else afterHold += 1;
          expect({ tell: o.snap.tell, live: o.snap.live }, at).toEqual({ tell: SNAP_TELL, live: SNAP_LIVE });
          expect(o.whole, at).toBe(true);
        }
      }
      if (SAY) console.log(`  the Snaps of the knight who stays: ${onEnd} told on the tick the Orbit ended, ${afterHold} on the first tick he was free of a Freeze that stood on it`);
    });

    it('THE FLOOR of the plain case: one Snap at least is told on the very tick its Orbit ends', () => {
      const told = orbitsOf(veterans('stay')).filter((o) => o.snap !== null);
      const onEnd = told.filter((o) => o.snap!.told === o.ended).length;
      expect(onEnd, `of ${told.length} Snaps told, ${onEnd} were told on the tick the Orbit ended`).toBeGreaterThan(0);
    });

    it('a Snap is a solid disk of the trim\'s radius round the boots the Orbit was round ("stationary feet"), of the trim\'s class, clipped by nothing', () => {
      for (const o of orbitsOf(veterans('stay'))) {
        if (o.snap === null) continue;
        expect({ x: o.snap.x, y: o.snap.y }).toEqual({ x: o.x, y: o.y });
        expect({ r: o.snap.r, cls: o.snap.cls, clip: o.snap.clip }).toEqual({ r: SNAP_R, cls: TRIM.cls, clip: null });
      }
    });

    it('the knight who stays is hurt once by each Snap told, by the trim\'s class, and by nothing of the card where none is told', () => {
      for (const r of veterans('stay')) {
        for (const o of r.orbits) {
          if (struck(o)) expect(o.snap!.at, `${r.level} seed ${r.seed}, the Snap of tick ${o.snap!.told}: the ride ended before its first live tick, and no withdrawal cut it`).not.toBeNull();
          if (struck(o)) expect(o.snap!.at!).toBeLessThan(SNAP_R);
          expect(o.bySnap, `${r.level} seed ${r.seed}, the Orbit of tick ${o.told}`).toBe(struck(o) ? 1 : 0);
        }
        expect(r.classes).toEqual(r.orbits.filter(struck).map(() => TRIM.cls));
        expect(r.stray).toBe(0);
      }
    });

    // What this one asks of a Snap it asks where a STAY ride meets a cut one, and on main today none does (the
    // head of this file): that a cut Snap is met and what it is are held by the CUT rides below.
    it('where a STAY ride has a Snap cut by a boss\'s warning it is cancelled with him (l.19, LR4): told, never live, hurting no knight who stays; and no mark of the card stands once he is withdrawn', () => {
      for (const r of veterans('stay')) {
        const at = `${r.level} seed ${r.seed}`;
        if (r.withdrawn !== null) expect(r.marksLeft, at).toBe(0);
        for (const o of r.orbits) {
          if (o.snap === null || !o.snap.cut) continue;
          expect(r.withdrawn!, at).toBeLessThanOrEqual(o.snap.liveAt);
          expect({ at: o.snap.at, bySnap: o.bySnap }, at).toEqual({ at: null, bySnap: 0 });
        }
      }
    });

    it('he tells the card once an Orbit and once a Snap, and no more', () => {
      for (const r of veterans('stay')) expect(r.tells[OF_CARD] ?? 0, `${r.level} seed ${r.seed}`).toBe(r.orbits.length + r.orbits.filter((o) => o.snap !== null).length);
    });
  });

  describe('the knight who stays, and a boss\'s warning that begins in the Snap\'s tell (CUT), on each level and seed whose STAY ride was told a Snap (l.19, LR4)', () => {
    beforeAll(() => {
      cuts();
    });

    it('the rides hold such a Snap: one CUT ride for each STAY ride that was told a Snap, and some ride of them', () => {
      expect(cuts().length).toBeGreaterThan(0);
      expect(cuts().length).toBe(orbitsOf(veterans('stay')).filter((o) => o.snap !== null).length);
    });

    it('up to the tick the Snap is told the ride is the STAY ride of its level and seed: the hand moved nothing before it', () => {
      for (const { stay, cut, at } of cuts()) {
        expect({ arrived: cut.arrived, veteran: cut.veteran, orbits: cut.orbits.length, first: tillSnap(cut.orbits[0]) }, at)
          .toEqual({ arrived: stay.arrived, veteran: stay.veteran, orbits: stay.orbits.length, first: tillSnap(stay.orbits[0]) });
      }
    });

    it('the warning begins after the Snap is told and no later than its first live tick, and he is withdrawn on the warning\'s own tick ("The instant", l.19)', () => {
      for (const { cut, at } of cuts()) {
        const snap = cut.orbits[0]!.snap!;
        expect(cut.warned, at).not.toBeNull();
        expect(cut.warned!, at).toBeGreaterThan(snap.told);
        expect(cut.warned!, at).toBeLessThanOrEqual(snap.liveAt);
        expect(cut.withdrawn, at).toBe(cut.warned);
        expect(snap.cut, at).toBe(true);
      }
    });

    it('the Snap is cancelled with him: told with the trim\'s tell as every other, its mark gone on the tick he is withdrawn and never standing after', () => {
      for (const { cut, at } of cuts()) {
        const snap = cut.orbits[0]!.snap!;
        expect({ tell: snap.tell, live: snap.live }, at).toEqual({ tell: SNAP_TELL, live: SNAP_LIVE });
        expect(cut.tells[OF_CARD] ?? 0, at).toBe(cut.orbits.length + cut.orbits.filter((o) => o.snap !== null).length);
        expect({ marksAfter: cut.marksAfter, marksLeft: cut.marksLeft }, at).toEqual({ marksAfter: 0, marksLeft: 0 });
      }
    });

    it('it never strikes: the ride goes on through the ticks it would have been live, the knight stands where it would have struck him, and nothing of the card hurts him', () => {
      for (const { cut, at } of cuts()) {
        const o = cut.orbits[0]!;
        const snap = o.snap!;
        expect(cut.last, at).toBeGreaterThanOrEqual(snap.endAt);
        // The knight was in the disk on what would have been its first live tick (as the STAY knight a Snap hurts is).
        expect(snap.at, at).not.toBeNull();
        expect(snap.at!, at).toBeLessThan(SNAP_R);
        expect({ byOrbit: o.byOrbit, bySnap: o.bySnap, stray: cut.stray, hits: cut.hits, classes: cut.classes }, at).toEqual({ byOrbit: 0, bySnap: 0, stray: 0, hits: [], classes: [] });
      }
    });
  });

  describe('the knight who dives in and rides out when the Snap is told (OUT), on the same levels', () => {
    beforeAll(() => {
      veterans('out');
    });

    it('the Snap is told to him as to the knight who stays: after the same Orbits', () => {
      const said = (rides: readonly Ride[]): string[] => rides.map((r) => `${r.level} ${r.seed}: ${r.orbits.map((o) => `${o.told} ${o.snap === null ? 'none' : o.snap.told}`).join(', ')}`);
      expect(said(veterans('out'))).toEqual(said(veterans('stay')));
    });

    it('"ground beyond 1.60 L goes completely safe": past the disk\'s rim, his hurt circle clear of it, no Snap hurts him', () => {
      const told = orbitsOf(veterans('out')).filter(struck);
      expect(told.length).toBeGreaterThan(1);
      for (const o of told) {
        expect(o.snap!.at).not.toBeNull();
        expect(o.snap!.at!).toBeGreaterThan(SNAP_R + HURT);
        expect({ byOrbit: o.byOrbit, bySnap: o.bySnap }).toEqual({ byOrbit: 0, bySnap: 0 });
      }
      // No hit of the card at all, so a Snap cut by his withdrawal (l.19, LR4) hurt him no more than one that struck.
      for (const r of veterans('out')) expect({ classes: r.classes, stray: r.stray }).toEqual({ classes: [], stray: 0 });
      for (const r of veterans('out')) if (r.withdrawn !== null) expect(r.marksLeft, `${r.level} seed ${r.seed}`).toBe(0);
    });
  });

  describe(`the knight who stands in the band (BAND) and the knight who rides past the reach (PAST), ${VETERAN.level}`, () => {
    beforeAll(() => {
      taken('band');
    });
    beforeAll(() => {
      taken('past');
    });

    it('THE FLOOR: of the bed\'s seeds, and of the seeds after them where the bed\'s give too few, the floor\'s rides of each way meet its case (an Orbit told, and free ground from the knight to the point of his ride); every ride that does not is counted and said', () => {
      for (const way of ['band', 'past'] as const) {
        const t = taken(way);
        console.log(saidOf(t));
        // Every seed of the bed is taken, and each seed taken is counted once: met, or not and said.
        expect(t.seeds, saidOf(t)).toBeGreaterThanOrEqual(SEEDS.length);
        expect(t.met.length + t.out.length, saidOf(t)).toBe(t.seeds);
        expect(t.met.length, saidOf(t)).toBeGreaterThanOrEqual(FLOOR);
      }
    });

    it('BAND, each ride that meets the case: the Orbit lands on him once (he is hurt once, by the card\'s class, or his charged shield turns that one hit), and no Snap is told to a knight outside the hollow', () => {
      const t = taken('band');
      expect(t.met.length, saidOf(t)).toBeGreaterThanOrEqual(FLOOR);
      for (const r of t.met) {
        expect(r.orbits.length, `${r.level} seed ${r.seed}`).toBe(TIMES);
        for (const o of r.orbits) {
          const at = `${r.level} seed ${r.seed}, the Orbit of tick ${o.told}`;
          expect(o.atStrike!, at).toBeGreaterThan(INNER);
          expect(o.atStrike!, at).toBeLessThan(REACH);
          expect(o.toHim!, at).toBeGreaterThan(INNER);
          // "Hit once" (l.453): one landing, a hurt or a hit the shield turned (BALANCE-weapons.md l.572), never both and never none.
          expect(o.byOrbit + o.turned, `${at}: hurt ${o.byOrbit}, turned ${o.turned}`).toBe(TIMES);
          // A turned hit is the Orbit's first: the shield's block is told on the tick the mark goes, in its live span.
          if (o.turned > 0) expect(o.gone, at).toBeGreaterThanOrEqual(o.struck);
          if (o.turned > 0) expect(o.gone!, at).toBeLessThan(o.ended);
          expect(o.snap, at).toBeNull();
        }
        // He is hurt by the card's class, once for each Orbit that was not turned, and by nothing else of the card.
        expect(r.classes, `${r.level} seed ${r.seed}`).toEqual(r.orbits.filter((o) => o.turned === 0).map(() => CLS));
        expect(r.stray, `${r.level} seed ${r.seed}`).toBe(0);
        expect(r.tells[OF_CARD], `${r.level} seed ${r.seed}`).toBe(r.orbits.length);
      }
    });

    it('BAND: the band harms: on a ride that meets the case the Orbit\'s one hit is a hurt of the card\'s class, turned by no shield', () => {
      const t = taken('band');
      expect(hurtOf(t.met).length, saidOf(t)).toBeGreaterThanOrEqual(HURTS);
      expect(t.met.flatMap((r) => r.classes), saidOf(t)).toContain(CLS);
    });

    it('PAST, each ride that meets the case: "ride clean past 3.10 L": the Orbit does not hurt him and no Snap is told', () => {
      const t = taken('past');
      expect(t.met.length, saidOf(t)).toBeGreaterThanOrEqual(FLOOR);
      for (const r of t.met) {
        expect(r.orbits.length, `${r.level} seed ${r.seed}`).toBe(TIMES);
        for (const o of r.orbits) {
          const at = `${r.level} seed ${r.seed}, the Orbit of tick ${o.told}`;
          expect(o.atStrike!, at).toBeGreaterThan(REACH + HURT);
          expect(o.toHim!, at).toBeGreaterThan(INNER);
          expect({ byOrbit: o.byOrbit, bySnap: o.bySnap }, at).toEqual({ byOrbit: 0, bySnap: 0 });
          expect(o.snap, at).toBeNull();
        }
        expect({ classes: r.classes, stray: r.stray }, `${r.level} seed ${r.seed}`).toEqual({ classes: [], stray: 0 });
        expect(r.tells[OF_CARD], `${r.level} seed ${r.seed}`).toBe(r.orbits.length);
      }
    });

    it('a ride that does not meet the case (where there is one): the card still lands on the knight no more than once, tells once what it tells, and nothing of it strays', () => {
      for (const way of ['band', 'past'] as const) {
        for (const { ride: r, seed } of taken(way).out) {
          if (r === null) continue;
          const at = `${way}, ${r.level} seed ${seed}`;
          for (const o of r.orbits) expect(o.byOrbit + o.turned, `${at}, the Orbit of tick ${o.told}: hurt ${o.byOrbit}, turned ${o.turned}`).toBeLessThanOrEqual(TIMES);
          expect(r.stray, at).toBe(0);
          expect(r.tells[OF_CARD] ?? 0, at).toBe(r.orbits.length + r.orbits.filter((o) => o.snap !== null).length);
        }
      }
    });
  });
});

describe(`THE CONTROL: the plain Huntsman, ${PLAIN.level}, the knight who stays (ENEMIES-elites.md l.24, l.457)`, () => {
  beforeAll(() => {
    for (const { seed } of SEEDS) ridden(PLAIN, seed, 'stay');
  });

  it.each(SEEDS)('$name: he is no veteran, and no Snap is told after an Orbit that ends with the knight in the hollow', ({ seed }) => {
    const r = ridden(PLAIN, seed, 'stay');
    expect(r.veteran).toBe(false);
    expect(r.orbits.length).toBe(TIMES);
    for (const o of r.orbits) {
      expect(o.lived).toBe(true);
      expect(o.toHim!).toBeLessThanOrEqual(INNER);
      expect(o.atEnd! + HURT).toBeLessThan(INNER);
      expect(o.snap).toBeNull();
      expect({ byOrbit: o.byOrbit, bySnap: o.bySnap }).toEqual({ byOrbit: 0, bySnap: 0 });
    }
    expect({ classes: r.classes, stray: r.stray }).toEqual({ classes: [], stray: 0 });
    expect(r.tells[OF_CARD]).toBe(r.orbits.length);
  });
});
