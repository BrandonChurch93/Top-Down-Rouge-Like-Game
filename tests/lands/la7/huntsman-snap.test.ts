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
// Snap is told only to a knight in the hollow, on the tick the Orbit ends, and what it is where it is told;
// that it is told to SOME knight who stays (the trim lives); and it counts the Orbits after which none was
// told. Which of the hand's tests refused those is in the report (LAND-7 8: MEASURED by a probe not in this
// sha), not here.
// A hold of his (a stun of the knight's weapons) slides a mark's ticks (the elites' `hold`; the keeper's row
// of the question, LAND-7 6): a mark is read as it stands each tick, and its tell as it was laid.
//
// A HOLD ON THE ORBIT'S LAST TICK, AND A PAST KNIGHT BARRED BY THE CROWD, turned Dec 10, 2026 (floor reader
// 5, on the lead's fr5v; both first red at the enemies builder's ff91ea3246df82dad6670dcc9216810a23991ba9,
// his row wh21; green on the commit before it and on main). THE CAUSES, MEASURED, this file alone:
//   - STAY: on one ride a stun of the knight's weapons took the Huntsman on the Orbit's last live tick (the
//     weapons fire after the enemies move, contract/steps.ts), so on the tick the Orbit ended he was held
//     and told nothing; the Snap was told on the tick he thawed, whole and fresh. It is the plan's
//     (ENEMIES-elites.md l.20, as src/sim/enemies/elites/play.ts quotes it: "Freeze ... pauses the elite,
//     all its clocks, and its marks in place until thaw"); before that row the same hold fell inside the
//     Snap's tell, which this file already reads. THE NARROWING: a Snap is told on the first tick at or
//     after the Orbit's end on which he is not held (`free`, read each tick from Enemy.stunUntil as his own
//     think reads it), which IS the tick the Orbit ends wherever no hold stands on it; and the floor, a
//     test of its own, that on one ride at least it is told on that very tick.
//   - PAST: on one seed the Orbit was told with the knight in a crowd; he steered out the whole tell and
//     stood still (the bodies barred him), short of the reach, and the Orbit hit him once. No rule is
//     broken: l.456's answer is for a knight who CAN ride clean past. THE NARROWING: the clause of the
//     clean ride is asked of a knight who came clear by the strike (his hurt circle past the reach); a
//     knight who did not is counted and said and asked what the card says of him where he stands ("Hit
//     once" at most, by the card's class, exactly once where his hurt circle lay in the band at the
//     strike; no Snap, for he is outside the hollow); and the floor, that on one seed at least the knight
//     comes clear.
//
// A RIDE OF THE BAND OR THE PAST KNIGHT ON WHICH NO ORBIT IS TOLD, turned Dec 11, 2026 (floor reader 5; the
// keeper's row O3234; the core math builder's yes of 5:48 PM MT). THE CAUSE, MEASURED, this file alone, the
// data's `field_zoom_start` turned on disk to its legal row 1.00 (`field_zoom_start_choices`; the view is
// then 18.00 by 18.00), on the head 7ec1a75e and again over main 567ee9a4's src: on the veteran's first
// level, seed 20261203, he comes at tick 1, tells his Spear-Vault three times (four over main's src) and no
// Orbit before the boss's warning withdraws him at tick 2701, whichever way the knight rides. The card
// promises no Orbit to a knight the bed's rider keeps far (l.450: "Rider within 3.10 L after ..."), and the
// STAY and OUT knights were always asked on the rides that were told one. But the BAND and the PAST knight
// were asked for one Orbit on each seed, and their two floors stood on that one level's two seeds: at 1.00
// the seed that is told one has it turned by the shield (this head) or stands barred 3.39 L out (main's
// src), so both floors had nothing left. On this head each seed is told one at the merged row and at 0.67
// and 0.83; over main's src one seed is told none at 0.83 as well.
// THE NARROWING, and what it does not let pass:
//   - each ride of the BAND and of the PAST knight is asked for one Orbit AT MOST, and everything the card
//     says of an Orbit where one is told; a ride with none is said and counted, and asks nothing;
//   - THE TWO FLOORS are kept and their bed is widened: the rides of the veteran's first level, and where
//     those do not answer the floor the rides of his next level, and so on over every level that holds
//     him. Each ride so added is asked what the card says of the knight WHERE HE STOOD (whereHeStood
//     below: on those levels he does not always reach the place he rides to). The BAND knight's floor
//     counts a hurt of a knight whose middle stood in the band. A floor first asks that an Orbit was
//     told on its bed at all, so a row of the view at which none is told to the BAND or to the PAST knight
//     on any level fails here and does not pass in silence (the core math builder's word); the STAY
//     knight's own floor (an Orbit on more than one ride) stands as it was.
// Each ride a floor adds has the limit of a ride of a part of a level, ./limits's LA7_LOOP_MS.
// LEFT AS IT IS AND NAMED: the PAST knight's floor. MEASURED Dec 11, 2026, the narrowed file alone: over
// main 567ee9a4's src it is green at the four legal rows (0.67, 0.75, 0.83, 1.00); on the head 7ec1a75e,
// whose src is the enemies builder's line f6d80445, it is green at 0.67, 0.75 and 0.83 and at 1.00 the PAST
// knight's floor is RED: on the ten rides of the veteran's five levels three Orbits are told, with the
// knight 1.93, 1.67 and 2.72 L from the boots, and he stands 2.39, 2.08 and 3.07 L out at the strike (clear
// is past 3.42 L): he rides some 0.4 to 0.5 L in the tell, so only a knight told the Orbit near the edge of
// its range comes clear. The clean ride of l.456 is then not ridden on that src at that row, and the floor
// says so; it is not narrowed, for a clause that is never ridden holds nothing.
//
// THE CONTROL: the STAY knight on the land's first level under the veteran's that holds him. He is plain
// there, and no Snap is told after an Orbit that ends with the knight in the hollow.
//
// No number of the game is typed here: each time and length is asked of the data by its name.
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { ticksOf } from '../../../src/sim/contract/index';
import type { Enemy, InputBody, LevelId, SimEvent, State, Vec, WeaponBeat } from '../../../src/sim/contract/index';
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
const TELL = ticksOf(eliteNumber(ORBIT, 'tell_s'));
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

type Way = 'stay' | 'out' | 'band' | 'past';

/** Every level of the veteran's that holds him, the first of them, and the first under them. */
const VETERANS = meetingsOf(BODY, true);
const VETERAN = VETERANS[0]!;
const PLAIN = meetingOf(BODY, false);
/**
 * THE SEEDS A FLOOR'S BED MAY ADD TO THE BED'S OWN TWO: a count of the test bed, not of the game (turned
 * Dec 12, 2026 by the enemies' builder on floor reader 5's lend of 11:43 PM MT, Dec 11: the floor's bed and
 * FLOOR_MS, and nothing else of the file). Eight seeds in all, the count of a riders' table of the house
 * (eight seeds a level); the bound was set BEFORE its measure, and no seed is picked because it answers: the
 * added seeds are taken in the bed's own order from where its two end, each the bed's own step past the one
 * before it. MEASURED by this file's own floor at a view of 1.00 on Dec 12, 2026, before the turn: on main
 * e6621f0f's src 1 of 2 Orbits on 6 rides found the PAST knight clear; on the enemies' line 71473e18 (not
 * yet joined) 0 of 3 Orbits on 10 rides, the bed's two seeds ridden out over every level of his. After the
 * turn, on that line: 1 of 4 Orbits on 19 rides, answered on the second of the six seeds added. The floor
 * prints its own count each run.
 */
const FLOOR_SEEDS = 8;
/** The bed's own step from a seed to its next, and the seeds a floor's bed may add after the bed's own. */
const SEED_STEP = SEEDS[SEEDS.length - 1]!.seed - SEEDS[SEEDS.length - 2]!.seed;
const MORE_SEEDS = Array.from({ length: Math.max(0, FLOOR_SEEDS - SEEDS.length) }, (_, k) => SEEDS[SEEDS.length - 1]!.seed + (k + 1) * SEED_STEP);
/** The limit of a floor's test: ./limits's limit of one ride of a part of a level, for each ride its bed may add past the first level's. */
const FLOOR_MS = LA7_LOOP_MS * Math.max(1, (VETERANS.length - 1) * SEEDS.length + VETERANS.length * MORE_SEEDS.length);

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
  /** How far he was from the boots on the Orbit's first live tick, and on its last. */
  atStrike: number | null;
  atEnd: number | null;
  /**
   * The first tick at or after the Orbit's end on which he lived and was not held (a freeze, a stun:
   * Enemy.stunUntil as it stood when he moved that tick); null where the ride ended before one.
   */
  free: number | null;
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
}

/** The first tick after the span in which an Orbit's Snap is, or would be, over. */
const spanEnd = (o: Orbit): number => (o.snap !== null ? o.snap.endAt : o.ended + SNAP_TELL + SNAP_LIVE + SNAP_REST);

/** The knight's inputs once the Huntsman has come; null where the bed's rider answers (a hand). */
function inputs(state: State, way: Way, orbit: Orbit | undefined): InputBody[] | null {
  if (state.run.overlay !== null || orbit === undefined || state.clock.tick >= spanEnd(orbit)) return null;
  const reach = way === 'band' ? BAND_L : way === 'past' ? PAST_L : way === 'out' && orbit.snap !== null ? OUT_L : POCKET_L;
  const d = Math.hypot(orbit.from.x - orbit.x, orbit.from.y - orbit.y);
  const ux = d > 0 ? (orbit.from.x - orbit.x) / d : 1;
  const uy = d > 0 ? (orbit.from.y - orbit.y) / d : 0;
  return rideTo(state, { x: orbit.x + ux * reach, y: orbit.y + uy * reach }, SLACK_L);
}

function ride(at: Meeting, seed: number, way: Way): Ride {
  const { sim, bed, cap } = begin(at, seed);
  const state = sim.state;
  const out: Ride = { seed, level: at.level, way, steps: 0, arrived: -1, veteran: false, orbits: [], classes: [], hits: [], stray: 0, tells: {}, view: '', withdrawn: null, marksLeft: 0 };
  const seen = new Set<number>();
  let id = -1;
  /** His Enemy.stunUntil as the step before left it: what his own move reads this tick (the weapons fire after it, contract/steps.ts). */
  let heldTo = 0;
  while (state.run.end === null && out.steps < cap) {
    hands(state, id);
    const last = out.orbits[out.orbits.length - 1];
    const events: readonly SimEvent[] = sim.step((id >= 0 ? inputs(state, way, last) : null) ?? bed.inputs(state)).events;
    out.steps += 1;
    const tick = state.clock.tick;
    for (const e of events) {
      if (e.type === 'eliteArrived' && e.body === BODY && id < 0) {
        id = e.id;
        out.arrived = tick;
        out.veteran = e.veteran === true;
        out.view = `${state.view.w.toFixed(2)}x${state.view.h.toFixed(2)}`;
      }
      if (e.type === 'eliteWithdrawn' && e.id === id && out.withdrawn === null) out.withdrawn = tick;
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
        out.orbits.push({
          hz: h.id, slid: 0, told: tick, tell: h.liveAt - tick, live: h.endAt - h.liveAt, boots: him === undefined ? null : Math.hypot(him.pos.x - h.shape.x, him.pos.y - h.shape.y), struck: h.liveAt, ended: h.endAt, x: h.shape.x, y: h.shape.y, rInner: h.shape.rInner, rOuter: h.shape.rOuter, cls: h.class, clip: h.clip ?? null,
          from: { x: knight.x, y: knight.y }, far: Math.hypot(knight.x - h.shape.x, knight.y - h.shape.y),
          atStrike: null, atEnd: null, free: null, lived: null, toHim: null, whole: null, snap: null, byOrbit: 0, bySnap: 0, gone: null, turned: 0,
        });
      } else if (h.shape.kind === 'circle') {
        const of = out.orbits[out.orbits.length - 1];
        if (of === undefined || of.snap !== null) throw new Error(`a disk of "${ORBIT}" at tick ${tick} follows no Orbit of this ride`);
        of.snap = { hz: h.id, told: tick, tell: h.liveAt - tick, live: h.endAt - h.liveAt, liveAt: h.liveAt, endAt: h.endAt, x: h.shape.x, y: h.shape.y, r: h.shape.r, cls: h.class, clip: h.clip ?? null, at: null, cut: false };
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
      if (now.free === null && him !== undefined && tick >= now.ended && tick >= heldTo) now.free = tick;
      if (out.orbits.length >= TIMES && tick >= spanEnd(now)) break;
    }
    if (him === undefined) break;
    heldTo = him.stunUntil;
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
/** Whether the knight came clear by the Orbit's strike: his hurt circle past the reach (l.456, "ride clean past"). */
const clear = (o: Orbit): boolean => o.atStrike !== null && o.atStrike > REACH + HURT;
const veterans = (way: Way): Ride[] => VETERANS.flatMap((at) => SEEDS.map(({ seed }) => ridden(at, seed, way)));
const first = (way: Way): Ride[] => SEEDS.map(({ seed }) => ridden(VETERAN, seed, way));
/**
 * The bed of a floor: the rides of a way on the bed's seeds, the veteran's first level first and then his
 * next, till the rides so far answer `found` or every level of his is ridden; and where those do not answer
 * it, the rides of the seeds the bed may add (MORE_SEEDS), seed after seed in their order and each over his
 * levels in theirs, till one answers or the bound is ridden out.
 */
const upTo = (way: Way, found: (rides: readonly Ride[]) => boolean): Ride[] => {
  const all: Ride[] = [];
  for (const at of VETERANS) {
    all.push(...SEEDS.map(({ seed }) => ridden(at, seed, way)));
    if (found(all)) return all;
  }
  for (const seed of MORE_SEEDS) {
    for (const at of VETERANS) {
      all.push(ridden(at, seed, way));
      if (found(all)) return all;
    }
  }
  return all;
};
/** Whether the knight stood in the band at an Orbit's strike, his middle between the hollow's rim and the reach. */
const inBand = (o: Orbit): boolean => o.atStrike !== null && o.atStrike > INNER && o.atStrike < REACH;
/** The Orbits that hurt a knight who stood in the band, by the card, turned by no shield; and whether a bed of rides holds one. */
const hurting = (rides: readonly Ride[]): Orbit[] => orbitsOf(rides).filter((o) => inBand(o) && o.byOrbit > 0 && o.turned === 0);
const harms = (rides: readonly Ride[]): boolean => hurting(rides).length > 0 && rides.flatMap((r) => r.classes).some((c) => c === CLS);
/** Whether a bed of rides holds an Orbit that found the knight clear past the reach at its strike. */
const cleared = (rides: readonly Ride[]): boolean => orbitsOf(rides).some(clear);
/** Said of a ride on which no Orbit was told: it asks nothing of the card, and is counted. */
const none = (r: Ride): void => {
  if (r.orbits.length === 0) console.log(`  ${r.level} seed ${r.seed}, ${r.way.toUpperCase()}: NO ORBIT was told to this knight in ${r.steps} ticks (he came at tick ${r.arrived}${r.withdrawn === null ? '' : `, withdrawn at ${r.withdrawn}`}); the ride asks nothing of the card`);
};

/**
 * What is asked of a ride a floor's bed adds past the first level, of either knight: what the card says of an
 * Orbit over a knight WHERE HE STOOD. On those levels the crowd may bar him from the place he rides to, or
 * the Orbit may be told with him too near to reach it in the tell (MEASURED Dec 11, 2026 at the row 1.00, on
 * the veteran's third level: told 1.67 L out, the BAND knight stood 2.05 L out at the strike and the PAST
 * knight 2.08 L, each hurt once), so the place is read, not asked.
 */
function whereHeStood(r: Ride): void {
  expect(r.orbits.length, `${r.level} seed ${r.seed}, ${r.way}: the Orbits of the ride`).toBeLessThanOrEqual(TIMES);
  none(r);
  for (const o of r.orbits) {
    const at = `${r.level} seed ${r.seed}, ${r.way}, the Orbit of tick ${o.told}: the knight ${o.atStrike} L out at the strike, hurt ${o.byOrbit}, turned ${o.turned}`;
    expect(o.atStrike, at).not.toBeNull();
    if (clear(o)) {
      // "Ride clean past 3.10 L" (l.456): no landing of the Orbit on him.
      expect({ byOrbit: o.byOrbit, turned: o.turned }, at).toEqual({ byOrbit: 0, turned: 0 });
    } else {
      // "Hit once" (l.453): once at most, and exactly once where his hurt circle lay in the band at the strike.
      expect(o.byOrbit + o.turned, at).toBeLessThanOrEqual(1);
      if (o.atStrike! - HURT < REACH && o.atStrike! + HURT > INNER) expect(o.byOrbit + o.turned, at).toBe(1);
    }
    // A knight outside the hollow when the Orbit ends is told no Snap (l.457: "if the rider remains inside the 2.10 L hollow centre").
    if (o.toHim! > INNER) expect(o.snap, at).toBeNull();
    else console.log(`  ${r.level} seed ${r.seed}, ${r.way.toUpperCase()}: the knight ended the Orbit of tick ${o.told} in the hollow, ${o.toHim!.toFixed(2)} L from him (${o.snap === null ? 'no Snap told' : `a Snap told at tick ${o.snap.told}`}); whether one is told there is asked of the knight who stays`);
    // A Snap hurts once at most, and only one that came to its strike.
    expect(o.bySnap, at).toBeLessThanOrEqual(struck(o) ? 1 : 0);
  }
  // Hurt by the card's classes alone: the Orbit's for each of its hits, the trim's for each of a Snap's.
  expect(r.classes).toEqual(r.orbits.flatMap((o) => [...Array.from({ length: o.byOrbit }, () => CLS), ...Array.from({ length: o.bySnap }, () => TRIM.cls)]));
  expect(r.stray).toBe(0);
  expect(r.tells[OF_CARD] ?? 0).toBe(r.orbits.length + r.orbits.filter((o) => o.snap !== null).length);
}

/** What is asked of every ride of the BAND knight on the veteran's first level. */
function bandHolds(r: Ride): void {
  // One Orbit at most (the ride ends with its span); a ride on which none was told asks nothing below.
  expect(r.orbits.length, `${r.level} seed ${r.seed}, BAND: the Orbits of the ride`).toBeLessThanOrEqual(TIMES);
  none(r);
  for (const o of r.orbits) {
    const at = `${r.level} seed ${r.seed}, the Orbit of tick ${o.told}`;
    expect(o.atStrike!).toBeGreaterThan(INNER);
    expect(o.atStrike!).toBeLessThan(REACH);
    expect(o.toHim!).toBeGreaterThan(INNER);
    // "Hit once" (l.453): one landing, a hurt or a hit the shield turned (BALANCE-weapons.md l.572), never both and never none.
    expect(o.byOrbit + o.turned, `${at}: hurt ${o.byOrbit}, turned ${o.turned}`).toBe(1);
    // A turned hit is the Orbit's first: the shield's block is told on the tick the mark goes, in its live span.
    if (o.turned > 0) expect(o.gone, at).toBeGreaterThanOrEqual(o.struck);
    if (o.turned > 0) expect(o.gone!, at).toBeLessThan(o.ended);
    expect(o.snap).toBeNull();
  }
  // He is hurt by the card's class, once for each Orbit that was not turned, and by nothing else of the card.
  expect(r.classes).toEqual(r.orbits.filter((o) => o.turned === 0).map(() => CLS));
  expect(r.stray).toBe(0);
  expect(r.tells[OF_CARD] ?? 0).toBe(r.orbits.length);
}

/** What is asked of every ride of the PAST knight on the veteran's first level. */
function pastHolds(r: Ride): void {
  // One Orbit at most (the ride ends with its span); a ride on which none was told asks nothing below.
  expect(r.orbits.length, `${r.level} seed ${r.seed}, PAST: the Orbits of the ride`).toBeLessThanOrEqual(TIMES);
  none(r);
  for (const o of r.orbits) {
    expect(o.atStrike).not.toBeNull();
    if (clear(o)) {
      // No landing of the Orbit on him: no hurt, and no hit his shield turned (the head words, A HIT TURNED).
      expect({ byOrbit: o.byOrbit, turned: o.turned, bySnap: o.bySnap }).toEqual({ byOrbit: 0, turned: 0, bySnap: 0 });
    } else {
      // Barred: he did not come past the reach by the strike. "Hit once" (l.453), and exactly once where his hurt circle lay in the band then;
      // a landing is a hurt or a hit his charged shield turned (the head words, A HIT TURNED), as for the BAND knight.
      console.log(`  ${r.level} seed ${r.seed}, PAST: NOT CLEAR, the knight stood ${o.atStrike!.toFixed(2)} L out at the strike (told at ${o.far.toFixed(2)} L; clear is past ${(REACH + HURT).toFixed(2)} L), hurt ${o.byOrbit} times by the Orbit, turned ${o.turned}`);
      expect(o.byOrbit + o.turned).toBeLessThanOrEqual(1);
      if (o.atStrike! - HURT < REACH && o.atStrike! + HURT > INNER) expect(o.byOrbit + o.turned).toBe(1);
      expect(o.bySnap).toBe(0);
    }
    expect(o.toHim!).toBeGreaterThan(INNER);
    expect(o.snap).toBeNull();
  }
  expect(r.classes).toEqual(r.orbits.flatMap((o) => Array.from({ length: o.byOrbit }, () => CLS)));
  expect(r.stray).toBe(0);
  expect(r.tells[OF_CARD] ?? 0).toBe(r.orbits.length);
}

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

    it('a Snap is told on the tick the Orbit ends ("after S4"), or where a hold stands on that tick on the first tick he is free of it (l.20), with the trim\'s fresh tell and strike, whole in the window', () => {
      let onEnd = 0;
      let afterHold = 0;
      for (const r of veterans('stay')) {
        for (const o of r.orbits) {
          if (o.snap === null) continue;
          const at = `${r.level} seed ${r.seed}, the Orbit of tick ${o.told} that ended on ${o.ended}`;
          // Never before the Orbit's end, and on the first tick from it on which no hold stood on him.
          expect(o.snap.told, at).toBeGreaterThanOrEqual(o.ended);
          expect(o.snap.told, at).toBe(o.free);
          if (o.snap.told === o.ended) onEnd += 1; else afterHold += 1;
          expect({ tell: o.snap.tell, live: o.snap.live }, at).toEqual({ tell: SNAP_TELL, live: SNAP_LIVE });
          expect(o.whole, at).toBe(true);
        }
      }
      console.log(`  the Snaps of the knight who stays: ${onEnd} told on the tick the Orbit ended, ${afterHold} on the first tick he was free of a hold that stood on it`);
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

    it('a Snap cut by a boss\'s warning is cancelled with him (l.19, LR4): told, never live, hurting no knight who stays, and no mark of the card stands once he is withdrawn', () => {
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
      first('band');
      first('past');
    });

    it.each(SEEDS)('$name, BAND: the Orbit lands on him once (he is hurt once, by the card\'s class, or his charged shield turns that one hit), and no Snap is told to a knight outside the hollow', ({ seed }) => {
      bandHolds(ridden(VETERAN, seed, 'band'));
    });

    it('BAND, THE FLOOR: the band harms: on a ride of these seeds, on this level or failing that on the veteran\'s next, the Orbit\'s one hit is a hurt of the card\'s class, turned by no shield', () => {
      const rides = upTo('band', harms);
      // Every ride the floor's bed adds past the first level is asked what the card says of the knight where he stood.
      for (const r of rides.slice(SEEDS.length)) whereHeStood(r);
      const told = orbitsOf(rides).length;
      // No row of the view passes in silence: an Orbit was told to the BAND knight on this bed.
      expect(told, `the Orbits told to the BAND knight on ${rides.length} rides of the veteran's levels`).toBeGreaterThan(0);
      console.log(`  BAND: ${hurting(rides).length} of ${told} Orbits hurt a knight who stood in the band, by the card's class, turned by no shield, on ${rides.length} rides (${[...new Set(rides.map((r) => r.level))].join(', ')})`);
      expect(hurting(rides).length, `${hurting(rides).length} of ${told} Orbits on ${rides.length} rides hurt a knight who stood in the band`).toBeGreaterThan(0);
      expect(rides.flatMap((r) => r.classes)).toContain(CLS);
    }, FLOOR_MS);

    it.each(SEEDS)('$name, PAST: "ride clean past 3.10 L": the Orbit does not hurt the knight who came clear by the strike, a knight the crowd barred is hurt once at most, by the card\'s class, and no Snap is told to either', ({ seed }) => {
      pastHolds(ridden(VETERAN, seed, 'past'));
    });

    it('PAST, THE FLOOR: on one ride at least, on this level or failing that on the veteran\'s next, the knight comes clear past the reach by the strike, so the clean ride is ridden', () => {
      const rides = upTo('past', cleared);
      // Every ride the floor's bed adds past the first level is asked what the card says of the knight where he stood.
      for (const r of rides.slice(SEEDS.length)) whereHeStood(r);
      const all = orbitsOf(rides);
      // No row of the view passes in silence: an Orbit was told to the PAST knight on this bed.
      expect(all.length, `the Orbits told to the PAST knight on ${rides.length} rides of the veteran's levels`).toBeGreaterThan(0);
      console.log(`  PAST: ${all.filter(clear).length} of ${all.length} Orbits found the knight clear past the reach at the strike, on ${rides.length} rides (${[...new Set(rides.map((r) => r.level))].join(', ')})`);
      expect(all.filter(clear).length, `${all.filter(clear).length} of ${all.length} Orbits on ${rides.length} rides found the knight clear past the reach at the strike: ${all.map((o) => `${o.atStrike} L out`).join(', ')}`).toBeGreaterThan(0);
    }, FLOOR_MS);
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
