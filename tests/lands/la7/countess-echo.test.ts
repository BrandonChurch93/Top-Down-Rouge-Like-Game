// The Armillary Countess's veteran trim, the Closing Rim Echo, ridden on the real loop (the report, LAND-7 2
// to 5: "UNKNOWN: the Countess's Closing Rim echo gate"; LAND-7 2: "The echo is absent after some Snares: its
// gate was not read").
//
// THE PLAN (game-plan/ENEMIES-elites.md):
//   l.468, her veteran trim: "Fairy Ring Snare adds a separately warned Closing Rim Echo outside the 1.40 L
//     ring so hugging its perimeter is punished."
//   l.479, the card's Changes: "Level 6 veteran trim adds Closing Rim Echo (...; elite-only secondary ring on
//     Countess's existing warning place): 0.20 s after S1, locks a separately warned hollow outer crimson ring
//     from 1.40 L to 2.10 L radius with a 0.85 s tell, ... 1 impact key (0.14 s active Graze pulse clipped at
//     walls, safe inside 1.40 L or outside 2.10 L ...)".
//   l.475, the Strike: "the 1.40 L marked disk pulses Graze once".
//   l.24: "Starting on Level 6 of each land, named elites appear in veteran trim".
//   game-plan/ENEMIES-behaviours.md l.37: "A tell starts only when the full hurt shape is readable".
//
// THE GATE, as the elites' hand has it (src/sim/enemies/elites/play.ts, its PICK under l.37: "a tell the
// window hides is as one its own check refused: none of its marks is laid"): the ring is told only where it
// lies whole in what the window shows on the tick it is due. This file reads the same of the state by the
// contract's own words (State.view, hudOverGround, the data's `mark_paint_outset_L`).
//
// THE HAND OF THE MEASURE, as tests/sim/boss/lords/ride-suite.ts has it: the real loop with every real module
// of the registry, on the bed's two seeds and the bed's window; the wave's clock is put one tick before the
// second the data gives her slot and the fights before it are marked done; the knight has not ridden those
// minutes, so levels are given him through the real cards.gainXp, each hand answered by an input; his
// health is filled before every tick, AND SO IS HERS, so that his weapons do not fell her. The hand itself is
// ./elite-ride.ts's, shared with the Huntsman's file.
// THE TEST'S HAND ON THE SAFETY, said so: the rules hold a knight safe for `safety_after_hit_s` after a hit
// that landed (src/sim/rider/index.ts, ruling O13: "safetyUntil turns away every hit"), and a wave's body
// that has just hurt him so turns the ring's pulse away. MEASURED with the safety left as the rules run it,
// Dec 9, 2026: the rim knight was hurt by 1 ring of 4 and the inside knight by the disk on one seed of two.
// That is the rules at work and not the card, so the safety is put out before every tick here, and what is
// read is the card alone: where it hurts and where it does not. A hit is still one a pulse: the disk is live
// longer than a tick and the ring too, and each hurts once with no safety standing.
// HIS SHIELD: a pulse the Iron Bulwark turned is a landed hit of 0 (the lead's ruling of Dec 10, 2026, rows O2717
// and O2720, said whole in ./elite-ride.ts): the pulse is spent on him and no riderHit is sent. The turns are
// read at the weapons' one door (./elite-ride.ts, `Turned`), and the disk or the ring LANDED where it hurt him or,
// not hurting him, was turned (`landed`). MEASURED on the cure's line (f3fb1df8), Dec 10, 2026: without this the
// INSIDE knight of one seed read the disk's one pulse as none.
// A HOLD ON HER (row O3013, Dec 11, 2026; a narrowing of how this file reads, no clause of the card let go):
// "Freeze ... pauses the elite, all its clocks, and its marks in place until thaw" (ENEMIES-elites.md l.20; the
// elites' `hold`, src/sim/enemies/elites/play.ts): on each tick she is held, what she has yet to lay is due a
// tick later, and each mark of hers that is not spent is live, and ends, a tick later. His weapons hold her so
// in these rides, by the luck of the ride. This file read a mark's span ONCE, on the tick it was told, and
// counted the card's times in ticks of the clock: so a ride in which a hold fell between a Snare's telling and
// its ring's end read the mark's one pulse as a hit in no span (`stray`) and the mark as hurting nobody.
// MEASURED Dec 11, 2026 on the tree of 42a249a8, the one value `field_zoom_start` of src/data/settings.json
// turned on disk to each other row of `field_zoom_start_choices` (the capture builder's find, 3 tests red at
// the first of them): at 2 rows of 3 the RIM knight of seed 20261202 was hurt once by a ring on the tick it
// went live after a hold in its tell, and was read as not hurt; at the third the INSIDE knight's disk, held
// in its tell, pulsed him as many ticks later as she was held and was read as none. At the data's own row
// holds fell in the same spans, and nothing was read wrong only because nobody stood in the moved mark. No
// rule was broken in any of them.
// SO each mark is kept by its id and its span is read of the state on every tick it stands (`struck`,
// `liveAt`: the tick it went live; `ended`, `endAt`: as the state last held it), and the card's times are
// counted in the ticks on which she was NOT held (`unheld`). She is held on a tick that is under her
// Enemy.stunUntil as the step before left it: what her own move reads, since the weapons fire after the
// enemies move (src/sim/contract/steps.ts; ./huntsman-snap.test.ts reads the Huntsman's so).
// The bed's rider steers him until she arrives; from that tick he is moved by his inputs alone, one of
// three ways:
//   - AWAY: he stands where he stood. She holds her band to him, so he is past the outer rim.
//   - RIM: when her Snare is told he rides into the ring's band on his own side of the disk, to the middle
//     of the part of it where his hurt circle (`rider_hurt_radius_L`) is clear of the disk, and stands
//     there: "hugging its perimeter".
//   - INSIDE: when her Snare is told he rides to the middle of the disk's radius on his own side and stands.
// THE CONTROL of the level: the RIM knight on the land's level under the veteran's on which she arrives
// first. She is plain there, no ring is told, and the rim does not hurt him: so it is the trim that punishes.
//
// THE GATE'S TWO BRANCHES, on the judged window `wide` of config/showcase.json (the window the stored tables
// of this land were ridden on; its view and its cap row are the app's own, through bots/levels-ride.ts's
// rideWindows and the app's window rule): the window is wider than tall and a strip of the HUD lies over its
// top, so the same ring is whole or not by where the knight stands. Two ways more, each to the middle of the
// ring's band:
//   - OVER: he rides to the rim straight over the disk's middle (nearer the window's top). The ring lies
//     under him, whole in the window: it is told and it punishes him.
//   - UNDER: he rides to the rim straight under the disk's middle. The ring reaches up past what the window
//     shows under the strip: it is not told, and the rim does not hurt him. This ride is ridden as many
//     steps as the OVER ride of its seed, and her tells in it are counted by their card and class.
// Which of the two a place is, this file does not say by a number: it reads the state on the tick the ring is
// due, as the bed's rides do.
// THE ROWS OF THE FIELD ZOOM (row O3013, Dec 11, 2026; a narrowing with its floor): how much of the ground the
// window shows is the field zoom's (State.view; the contract's fieldZoomStart), so which branch a ride meets
// at a place is the luck of the row it starts at. Two clauses asked that luck of the data's own row: "OVER:
// every ring whole" and "UNDER: the first ring hidden". MEASURED as above: at the row under the data's own
// the OVER knight's ring was hidden at 3 Snares of 4; at the row of the window itself the UNDER knight's ring
// was whole on both seeds; the gate held at every Snare of every row (told where whole, and only there).
// So both ways are ridden at the data's own start (a ride that carries no row) and at every other row of the
// data's `field_zoom_start_choices`, each carried by its name (RunStart.fieldZoomStart), and each Snare is
// asked what the state says of it: told where whole and only there; where told, he is hurt once by the ring,
// by its class; where hidden, he is not hurt by the card.
// THE FLOOR, so that neither branch is let go: on each seed, at some row, every ring of the OVER ride is told
// and the ring of the Snare the UNDER knight rides under is hidden. A turn of the data's own start to another
// row of the list leaves these rides as they are.
//
// No number of the game is typed here: each time and length is asked of the data by its name.
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { fieldZoomChoices, fieldZoomStart, ticksOf } from '../../../src/sim/contract/index';
import type { Enemy, InputBody, LevelId, SimEvent, State, Vec } from '../../../src/sim/contract/index';
import { bodyId } from '../../../src/sim/enemies/bodies';
import { eliteNumber, eliteTrimOf } from '../../../src/sim/enemies/elites/reads';
import * as simIndex from '../../../src/sim/index';
import { rideWindows } from '../../../bots/levels-ride';
import { appRule } from '../../bots/doubles';
import { read } from '../../bots/files';
import { data, start } from '../../sim/integration/bed';
import { HURT, SAY, SEEDS, begin, earliestOf, hands, landed, steer, wholeIn } from './elite-ride';
import type { Meeting } from './elite-ride';
import { LA7_LOOP_MS } from './limits';
import { LAND_CODE } from './ride';

vi.setConfig({ testTimeout: LA7_LOOP_MS, hookTimeout: LA7_LOOP_MS });

/** The test's own choice, no number of the game: the Snares a ride is ridden to. */
const TIMES = 2;
/** The judged window of config/showcase.json the gate's two branches are ridden on: its name, no number. */
const WIDE_NAME = 'wide';
const WIDE = (() => {
  const found = rideWindows(simIndex, { read }, data, appRule('tests/lands/la7/countess-echo.test.ts')).find((w) => w.name === WIDE_NAME);
  if (found === undefined) throw new Error(`config/showcase.json names no window ${WIDE_NAME}`);
  return found;
})();

const ELITE = 'Armillary Countess';
const SNARE = `Fairy Ring Snare, ${ELITE}`;
/** The card's name as the rules say it in a beat and in a hit: the heading before its comma. */
const ATTACK = SNARE.slice(0, SNARE.indexOf(','));
const BODY = bodyId(data, LAND_CODE, ELITE);
const TRIM = (() => {
  const trim = eliteTrimOf(SNARE);
  if (trim === null) throw new Error(`the data names no veteran trim of "${SNARE}"`);
  return trim;
})();
/** The card's own disk and the trim's ring, each by its name in the data. */
const REACH = eliteNumber(SNARE, 'reach_L');
const INNER = TRIM.n('trimInner_L');
const OUTER = TRIM.n('trimOuter_L');
const AFTER = ticksOf(TRIM.n('trimAfter_s'));
const TELL = ticksOf(TRIM.n('trimTell_s'));
const LIVE = ticksOf(TRIM.n('trimStrike_s'));
/**
 * THE WAIT FOR A LATER SNARE (row O3108, the keeper's, at the merge of main of Dec 11, 2026; the clause it
 * narrows is one of row O3013's). A veteran's Snare is its disk
 * and its ring (src/sim/enemies/elites/cards.ts: the echo is a mark of the card's one act), and a card whose
 * shape does not lie whole in the window does not begin (ENEMIES-behaviours.md l.37; play.ts, `inFull`). So a
 * Countess whose knight stands OVER her first disk may make no second Snare before she withdraws, and that is
 * the gate and no fault: MEASURED Dec 11, 2026 on that merge, seed 20261202, the row 0.67 on the window wide:
 * the first Snare is told at tick 145 as before the merge; the knight's own fireball strikes her at ticks
 * 714, 1853, 2322 and 2523 and each strike carries her a little way from him down the window; from each of
 * her places the ring of a Snare locked toward him lay over the window's lower edge with the paint's outset
 * on every tick she stood ready (nearest at tick 2255, by less than a twentieth of an L); she made the
 * Ring-Volley eight times and withdrew at tick 2701, one Snare made. Before the merge no fireball moved her
 * and the window, growing from its row, held the ring of her second Snare at tick 1505.
 *
 * What is counted, so that a Snare she could have begun and did not is still said: `open`, the ticks after
 * the last Snare of the ride on which the card could begin again by the data's own times (its recovery and
 * its cooldown after the disk's end, in the ticks she was not held) and the ring of a Snare locked from her
 * place toward the knight would lie whole in the window. The reading is this file's own (./elite-ride.ts,
 * wholeIn), not the hand's. It counts a tick she spends in her other card too: that errs toward saying so.
 */
const AHEAD = eliteNumber(SNARE, 'ahead_L');
const AGAIN = ticksOf(eliteNumber(SNARE, 'recovery_s')) + ticksOf(eliteNumber(SNARE, 'cooldown_s'));
/** Where the knight stands to the disk's middle, and how near his place is near enough: parts of the card's own lengths. */
/**
 * The rim: the middle of the part of the ring's band in which his hurt circle is clear of the disk, so that
 * what hurts him there is the ring alone. (MEASURED Dec 9, 2026 at the middle of the whole band: the disk's
 * pulse reached a knight who had stopped a little inside it.)
 */
const RIM_L = (INNER + HURT + OUTER) / 2;
const INSIDE_L = INNER / 2;
const SLACK_L = (OUTER - INNER - HURT) / 4;

type Way = 'away' | 'rim' | 'inside' | 'over' | 'under';
/**
 * The field zoom a ride starts at: null, the data's own start (the ride carries no row); else a row of the
 * data's `field_zoom_start_choices`, carried by its name. No number of the game.
 */
type Zoom = number | null;
const OWN = fieldZoomStart(start, data);
/** The rows the gate's two branches are ridden at: the data's own start and every other row of the data's list. */
const ROWS: readonly Zoom[] = [null, ...fieldZoomChoices(data).filter((row) => row !== OWN)];
const rowName = (zoom: Zoom): string => (zoom === null ? `the data's own start (${OWN})` : `the row ${zoom}`);
/** The window of a ride: the bed's square, or the judged window `wide`. */
type Win = 'bed' | 'wide';

const VETERAN = earliestOf(BODY, true);
const PLAIN = earliestOf(BODY, false);

interface Ring {
  /** The mark's id in the state: its span is read of the state on every tick it stands (A HOLD ON HER, above). */
  hz: number;
  told: number;
  /** The tick it went live (`live`: the ride saw it so; till then, where the state holds it), and its end as the state last held it. */
  liveAt: number;
  endAt: number;
  live: boolean;
  x: number;
  y: number;
  rInner: number;
  rOuter: number;
  cls: string;
  clip: string | null;
}
interface Snare {
  /** The disk: the tick it was told, the tick of its pulse (S1), the tick it ended; its middle and radius. */
  told: number;
  struck: number;
  ended: number;
  /**
   * The disk's id in the state, and whether the ride saw it live: `struck` is then the tick it went live (till
   * then, where the state holds it), and `ended` its end as the state last held it (A HOLD ON HER, above).
   */
  hz: number;
  live: boolean;
  /** Whether the span in which its ring is, or would be, live has ended. */
  over: boolean;
  x: number;
  y: number;
  r: number;
  /** Where the knight stood when it was told. */
  from: Vec;
  /**
   * On the tick the ring is due (the trim's time after S1, in the ticks she was not held): whether she lived,
   * and whether the ring would lie whole in the window. Null where the ride ended before that tick.
   */
  lived: boolean | null;
  whole: boolean | null;
  /** The same reading one tick of the clock earlier: the window as the step of the due tick found it. */
  wholeBefore: boolean | null;
  ring: Ring | null;
  /** The knight's hits by the card: in the disk's live ticks, in the ring's, and how far he was from the middle at each span's first tick. */
  byDisk: number;
  byRing: number;
  /** The hits of the card his shield turned, in the same two spans (./elite-ride.ts, `Turned`). */
  turnedDisk: number;
  turnedRing: number;
  atDisk: number | null;
  atRing: number | null;
}
/** How often the disk and the ring of a Snare landed on him: their hurts, or one where a pulse did not hurt him and his shield turned it. */
const landings = (s: Snare): { byDisk: number; byRing: number } => ({ byDisk: landed(s.byDisk, s.turnedDisk), byRing: landed(s.byRing, s.turnedRing) });
interface Ride {
  seed: number;
  level: LevelId;
  way: Way;
  win: Win;
  zoom: Zoom;
  steps: number;
  /**
   * How the ride ended: at the Snares this file rides to; as she was gone; by the count of steps it was given;
   * or at the level's own length or the run's end.
   */
  end: 'snares' | 'gone' | 'steps' | 'level';
  /** The ticks, from her arrival on, on which she was held (A HOLD ON HER, above). */
  held: number[];
  arrived: number;
  veteran: boolean;
  snares: Snare[];
  /** The classes of his hits by the card, and those that fell in no span of a Snare. */
  classes: string[];
  hits: number[];
  stray: number;
  /** Her tells from her arrival on, counted by the attack's name and the beat's class. */
  tells: Record<string, number>;
  /** The tick the rules told that she withdrew (`eliteWithdrawn`), or null. */
  withdrew: number | null;
  /** THE WAIT FOR A LATER SNARE, above: the ticks on which she could have begun one whose ring the window held whole. */
  open: number;
}

/**
 * The ticks after `from`, up to and with `to`, on which she was not held: what her clocks and her marks
 * counted (A HOLD ON HER, above).
 */
const unheld = (r: Pick<Ride, 'held'>, from: number, to: number): number => to - from - r.held.filter((t) => t > from && t <= to).length;

/** The knight's inputs once she has come; null where the bed's rider answers (a hand). */
function inputs(state: State, way: Way, snare: Snare | undefined): InputBody[] | null {
  if (state.run.overlay !== null) return null;
  if (way === 'away' || snare === undefined || snare.over) return steer(0, 0);
  const at = state.rider.pos;
  if (way === 'over' || way === 'under') {
    // The window's top is the lesser y (State.view: the strip is counted down from y - h / 2).
    const to = { x: snare.x, y: snare.y + (way === 'over' ? -RIM_L : RIM_L) };
    return Math.hypot(to.x - at.x, to.y - at.y) > SLACK_L ? steer(to.x - at.x, to.y - at.y) : steer(0, 0);
  }
  const reach = way === 'rim' ? RIM_L : INSIDE_L;
  const d = Math.hypot(snare.from.x - snare.x, snare.from.y - snare.y);
  const to = { x: snare.x + ((snare.from.x - snare.x) / d) * reach, y: snare.y + ((snare.from.y - snare.y) / d) * reach };
  return Math.hypot(to.x - at.x, to.y - at.y) > SLACK_L ? steer(to.x - at.x, to.y - at.y) : steer(0, 0);
}

/**
 * One ride. `steps`: where given, the ride is ridden that many steps (or till she is gone) and does not end
 * at the Snares this file rides to. `zoom`: the row of the field zoom it starts at (`Zoom`).
 */
function ride(at: Meeting, seed: number, way: Way, win: Win, steps: number | null, zoom: Zoom): Ride {
  const { level } = at;
  const { sim, bed, cap, turned } = begin(at, seed, win === 'wide' ? WIDE : undefined, zoom ?? undefined);
  const state = sim.state;
  const out: Ride = { seed, level, way, win, zoom, steps: 0, end: 'level', held: [], arrived: -1, veteran: false, snares: [], classes: [], hits: [], stray: 0, tells: {}, withdrew: null, open: 0 };
  const seen = new Set<number>();
  let id = -1;
  /** Her Enemy.stunUntil as the step before left it: what her own move reads this tick (A HOLD ON HER, above). */
  let heldTo = 0;
  let end: Ride['end'] | null = null;
  while (state.run.end === null && out.steps < (steps ?? cap)) {
    // THE TEST'S HANDS (./elite-ride.ts): his health filled, no safety standing, her health filled.
    hands(state, id);
    const last = out.snares[out.snares.length - 1];
    const turnedBefore = turned.length;
    const events: readonly SimEvent[] = sim.step((id >= 0 ? inputs(state, way, last) : null) ?? bed.inputs(state)).events;
    out.steps += 1;
    const tick = state.clock.tick;
    // She was held on this tick (said once of a tick: a step with a hand open does not move the clock).
    const heldNow = tick < heldTo;
    if (heldNow && out.held[out.held.length - 1] !== tick) out.held.push(tick);
    // Each mark's span as the state holds it now, read before this step's hits are given to a span.
    for (const s of out.snares) {
      const d = state.hazards.find((h) => h.id === s.hz);
      if (d !== undefined) {
        if (!s.live) s.struck = d.liveAt;
        s.ended = d.endAt;
      }
      if (!s.live && tick >= s.struck) s.live = true;
      const g = s.ring;
      if (g === null) continue;
      const m = state.hazards.find((h) => h.id === g.hz);
      if (m !== undefined) {
        if (!g.live) g.liveAt = m.liveAt;
        g.endAt = m.endAt;
      }
      if (!g.live && tick >= g.liveAt) g.live = true;
    }
    for (const e of events) {
      if (e.type === 'eliteArrived' && e.body === BODY && id < 0) {
        id = e.id;
        out.arrived = tick;
        out.veteran = e.veteran === true;
      }
      if (e.type === 'eliteWithdrawn' && e.id === id) out.withdrew = tick;
      if (e.type === 'attackBeat' && e.id === id && e.beat === 'tell') {
        const said = `${e.attack}, ${e.class}`;
        out.tells[said] = (out.tells[said] ?? 0) + 1;
      }
      if (e.type === 'riderHit' && e.from === id && e.attack === ATTACK) {
        out.hits.push(tick);
        const disk = out.snares.find((s) => tick >= s.struck && tick < s.ended);
        const ring = out.snares.find((s) => s.ring !== null && tick >= s.ring.liveAt && tick < s.ring.endAt);
        // Its class is said once a landing: not again by a hurt that follows a turn of the same pulse (main before the cure of O2717).
        const first = disk !== undefined ? landed(disk.byDisk, disk.turnedDisk) === 0 || disk.byDisk > 0 : ring === undefined || landed(ring.byRing, ring.turnedRing) === 0 || ring.byRing > 0;
        if (first) out.classes.push(e.class);
        if (disk !== undefined) disk.byDisk += 1;
        else if (ring !== undefined) ring.byRing += 1;
        else out.stray += 1;
      }
    }
    // The hits of the card his shield turned on this step: each is the disk's or the ring's, as a hurt is, or a stray.
    if (id >= 0) for (const t of turned.slice(turnedBefore)) {
      if (t.from !== id || t.attack !== ATTACK) continue;
      const disk = out.snares.find((s) => tick >= s.struck && tick < s.ended);
      const ring = out.snares.find((s) => s.ring !== null && tick >= s.ring.liveAt && tick < s.ring.endAt);
      if (disk !== undefined ? landed(disk.byDisk, disk.turnedDisk) === 0 : ring === undefined || landed(ring.byRing, ring.turnedRing) === 0) out.classes.push(t.cls);
      if (disk !== undefined) disk.turnedDisk += 1;
      else if (ring !== undefined) ring.turnedRing += 1;
      else out.stray += 1;
    }
    if (id < 0) continue;
    const her: Enemy | undefined = state.enemies.find((e) => e.id === id && !e.gone);
    heldTo = her?.stunUntil ?? 0;
    for (const h of state.hazards) {
      if (h.ownerId !== id || h.card !== SNARE || seen.has(h.id)) continue;
      seen.add(h.id);
      // The card's disk is the circle of its reach (the neutral circles of the births are smaller); its ring is the trim's.
      if (h.shape.kind === 'circle' && h.shape.r === REACH) {
        out.snares.push({
          told: tick, struck: h.liveAt, ended: h.endAt, hz: h.id, live: false, over: false, x: h.shape.x, y: h.shape.y, r: h.shape.r, from: { x: state.rider.pos.x, y: state.rider.pos.y },
          lived: null, whole: null, wholeBefore: null, ring: null, byDisk: 0, byRing: 0, turnedDisk: 0, turnedRing: 0, atDisk: null, atRing: null,
        });
      } else if (h.shape.kind === 'ring') {
        const of = out.snares[out.snares.length - 1];
        if (of === undefined || of.ring !== null) throw new Error(`a ring of "${SNARE}" at tick ${tick} follows no Snare of this ride`);
        of.ring = { hz: h.id, told: tick, liveAt: h.liveAt, endAt: h.endAt, live: false, x: h.shape.x, y: h.shape.y, rInner: h.shape.rInner, rOuter: h.shape.rOuter, cls: h.class, clip: h.clip ?? null };
      }
    }
    const now = out.snares[out.snares.length - 1];
    if (now !== undefined && now.live) {
      const away = Math.hypot(state.rider.pos.x - now.x, state.rider.pos.y - now.y);
      // What her clocks have counted since S1: the ticks after it on which she was not held.
      const since = unheld(out, now.struck, tick);
      if (tick === now.struck) now.atDisk = away;
      // The tick before the due tick is the clock's, whoever was held on it: read on each tick till the ring is due.
      if (since < AFTER) now.wholeBefore = wholeIn(state, now.x, now.y, OUTER);
      if (since === AFTER && !heldNow) {
        now.lived = her !== undefined;
        now.whole = wholeIn(state, now.x, now.y, OUTER);
      }
      // The first tick of the ring's span: the tick it went live; where none was told, the tick it would have.
      if (now.ring !== null ? now.ring.live && tick === now.ring.liveAt : since === AFTER + TELL && !heldNow) now.atRing = away;
      now.over = now.ring !== null ? tick >= now.ring.endAt : since >= AFTER + TELL + LIVE;
      if (steps === null && out.snares.length >= TIMES && now.over) {
        end = 'snares';
        break;
      }
    }
    // THE WAIT FOR A LATER SNARE (above): a tick on which the card could begin again and the window held its ring whole.
    if (her !== undefined && now !== undefined && now.over && unheld(out, now.ended, tick) >= AGAIN) {
      const to = { x: state.rider.pos.x - her.pos.x, y: state.rider.pos.y - her.pos.y };
      const d = Math.hypot(to.x, to.y);
      if (d > 0 && wholeIn(state, her.pos.x + (to.x / d) * AHEAD, her.pos.y + (to.y / d) * AHEAD, OUTER)) out.open += 1;
    }
    if (her === undefined) {
      end = 'gone';
      break;
    }
  }
  out.end = end ?? (steps !== null && out.steps >= steps && state.run.end === null ? 'steps' : 'level');
  if (SAY) console.log(JSON.stringify(out));
  return out;
}

const RIDES = new Map<string, Ride>();
const key = (at: Meeting, seed: number, way: Way, win: Win, zoom: Zoom): string => `${at.level} ${seed} ${way} ${win} ${zoom === null ? 'own' : zoom}`;
const ridden = (at: Meeting, seed: number, way: Way, win: Win = 'bed', steps: number | null = null, zoom: Zoom = null): Ride => {
  const k = key(at, seed, way, win, zoom);
  const had = RIDES.get(k);
  if (had !== undefined) return had;
  const made = ride(at, seed, way, win, steps, zoom);
  RIDES.set(k, made);
  return made;
};

describe(`the veteran Countess's Closing Rim Echo on the real loop, ${VETERAN.level} (ENEMIES-elites.md l.479, l.468, l.24)`, () => {
  beforeAll(() => {
    for (const { seed } of SEEDS) for (const way of ['away', 'rim', 'inside'] as const) ridden(VETERAN, seed, way);
  });

  describe.each(SEEDS)('$name', ({ seed }) => {
    it('she arrives in veteran trim and her Snare is struck the times this file rides to, whichever way the knight rides', () => {
      for (const way of ['away', 'rim', 'inside'] as const) {
        const r = ridden(VETERAN, seed, way);
        expect(r.veteran, `${way}: veteran`).toBe(true);
        expect(r.snares.length, `${way}: Snares told`).toBe(TIMES);
        for (const s of r.snares) expect(s.lived, `${way}: she lives when the ring of the Snare of tick ${s.told} is due`).toBe(true);
      }
    });

    it('each Snare is followed by its ring: told the trim\'s time after S1, for the trim\'s tell, live the trim\'s strike, each in the ticks she was not held', () => {
      // Row O3013: the three times were asked in ticks of the clock, of the AWAY ride alone. They are asked of
      // every way now, in the ticks her own clocks counted (A HOLD ON HER, above).
      for (const way of ['away', 'rim', 'inside'] as const) {
        const r = ridden(VETERAN, seed, way);
        for (const s of r.snares) {
          const said = `${way}: the Snare of tick ${s.told}`;
          expect(s.ring, said).not.toBeNull();
          expect(s.live && s.ring!.live, `${said}: the disk and the ring were seen live`).toBe(true);
          expect(unheld(r, s.struck, s.ring!.told), `${said}: S1 to the ring's telling`).toBe(AFTER);
          expect(unheld(r, s.ring!.told, s.ring!.liveAt), `${said}: the ring's tell`).toBe(TELL);
          // A ring that landed on him is spent on the tick it landed (the rider spends a mark that lands once): its end says nothing of the strike.
          if (landings(s).byRing === 0) expect(unheld(r, s.ring!.liveAt, s.ring!.endAt), `${said}: the ring's strike`).toBe(LIVE);
        }
      }
    });

    it('the ring lies round the disk\'s own middle, from the disk\'s rim to the trim\'s outer rim, of the trim\'s class, clipped at walls', () => {
      for (const s of ridden(VETERAN, seed, 'away').snares) {
        expect({ x: s.ring!.x, y: s.ring!.y }).toEqual({ x: s.x, y: s.y });
        expect(s.ring!.rInner).toBe(s.r);
        expect(s.ring!.rInner).toBe(INNER);
        expect(s.ring!.rOuter).toBe(OUTER);
        expect(s.ring!.cls).toBe(TRIM.cls);
        expect(s.ring!.clip).toBe('walls');
      }
    });

    it('the gate: a ring is told where it lies whole in the window on the tick it is due, and only there (ENEMIES-behaviours.md l.37)', () => {
      // The knight who stands: the window does not move in the step, so this file's reading is the hand's.
      for (const s of ridden(VETERAN, seed, 'away').snares) expect(s.ring !== null, `the Snare of tick ${s.told}`).toBe(s.whole);
    });

    it('safe outside the outer rim: the knight who stands past it is not hurt by the card', () => {
      const r = ridden(VETERAN, seed, 'away');
      for (const s of r.snares) {
        expect(s.atRing!).toBeGreaterThan(OUTER + HURT);
        expect(landings(s)).toEqual({ byDisk: 0, byRing: 0 });
      }
      expect(r.stray).toBe(0);
    });

    it('hugging its perimeter is punished: the knight on the rim is clear of the disk\'s pulse and is hurt once by each ring, by its class', () => {
      const r = ridden(VETERAN, seed, 'rim');
      for (const s of r.snares) {
        expect(s.ring, `the Snare of tick ${s.told}`).not.toBeNull();
        expect(s.atDisk!).toBeGreaterThan(s.r + HURT);
        expect(s.atRing!).toBeGreaterThan(INNER);
        expect(s.atRing!).toBeLessThan(OUTER);
        expect(landings(s)).toEqual({ byDisk: 0, byRing: 1 });
      }
      expect(r.classes).toEqual(r.snares.map(() => TRIM.cls));
      expect(r.stray).toBe(0);
    });

    it('safe inside the disk: the knight who rides in takes the disk\'s one pulse and is not hurt by the ring', () => {
      const r = ridden(VETERAN, seed, 'inside');
      for (const s of r.snares) {
        expect(s.ring, `the Snare of tick ${s.told}`).not.toBeNull();
        expect(s.atDisk!).toBeLessThan(s.r);
        expect(s.atRing!).toBeLessThan(INNER - HURT);
        expect(landings(s)).toEqual({ byDisk: 1, byRing: 0 });
      }
      expect(r.stray).toBe(0);
    });
  });
});

describe(`THE CONTROL: the plain Countess, ${PLAIN.level}, the knight on the rim (ENEMIES-elites.md l.24, l.479)`, () => {
  beforeAll(() => {
    for (const { seed } of SEEDS) ridden(PLAIN, seed, 'rim');
  });

  it.each(SEEDS)('$name: she is no veteran, no ring is told after a Snare, and the rim does not hurt him', ({ seed }) => {
    const r = ridden(PLAIN, seed, 'rim');
    expect(r.veteran).toBe(false);
    expect(r.snares.length).toBe(TIMES);
    for (const s of r.snares) {
      expect(s.lived).toBe(true);
      expect(s.ring).toBeNull();
      expect(s.atDisk!).toBeGreaterThan(s.r + HURT);
      expect(s.atRing!).toBeGreaterThan(INNER);
      expect(s.atRing!).toBeLessThan(OUTER);
      expect(landings(s)).toEqual({ byDisk: 0, byRing: 0 });
    }
    expect(r.stray).toBe(0);
  });
});

describe(`THE GATE'S TWO BRANCHES on the window ${WIDE_NAME}, ${VETERAN.level} (ENEMIES-behaviours.md l.37; ENEMIES-elites.md l.479)`, () => {
  const over = (seed: number, zoom: Zoom): Ride => ridden(VETERAN, seed, 'over', 'wide', null, zoom);
  /** The UNDER ride is as many steps long as the OVER ride of its seed and its row. */
  const under = (seed: number, zoom: Zoom): Ride => ridden(VETERAN, seed, 'under', 'wide', over(seed, zoom).steps, zoom);
  beforeAll(() => {
    for (const { seed } of SEEDS) for (const zoom of ROWS) under(seed, zoom);
  });
  /**
   * What the state says of a Snare ridden to on the rim (row O3013): its ring is told where it lies whole in
   * the window on its due tick, and only there; the knight is clear of the disk's pulse and in the ring's
   * band; where the ring is told he is hurt once by it, where it is hidden he is not hurt by the card.
   */
  const asked = (s: Snare, said: string): void => {
    expect(s.whole, `${said}: the due tick was ridden`).not.toBeNull();
    expect(s.ring !== null, `${said}: told where whole, and only there`).toBe(s.whole);
    expect(s.atDisk!, said).toBeGreaterThan(s.r + HURT);
    expect(s.atRing!, said).toBeGreaterThan(INNER);
    expect(s.atRing!, said).toBeLessThan(OUTER);
    expect(landings(s), said).toEqual({ byDisk: 0, byRing: s.ring !== null ? 1 : 0 });
  };

  it('the window is wider than tall and is not the bed\'s', () => {
    expect(WIDE.view.w).toBeGreaterThan(WIDE.view.h);
    expect(WIDE.view.w).not.toBe(start.view.w);
  });

  it('the rows ridden are the data\'s own start and every row of the data\'s list, each once', () => {
    expect(ROWS.map((zoom) => zoom ?? OWN).sort()).toEqual([...new Set([OWN, ...fieldZoomChoices(data)])].sort());
  });

  describe.each(SEEDS)('$name', ({ seed }) => {
    it('at every row she arrives in veteran trim and lives when each ring is due; OVER meets the Snares this file rides to, or she withdrew with the gate shut through her whole wait; UNDER at least the one he rides under', () => {
      for (const zoom of ROWS) {
        const [o, u] = [over(seed, zoom), under(seed, zoom)];
        for (const r of [o, u]) expect(r.veteran, `${rowName(zoom)}, ${r.way}: veteran`).toBe(true);
        // Row O3108, at the merge of main (THE WAIT FOR A LATER SNARE, above): a ride short of the Snares is one
        // she withdrew from, a Snare made, with no tick on which she could have begun another whose ring the
        // window held; one such tick with no Snare is red. Before it the clause asked the count alone, and was
        // red on the gate's own work. MEASURED Dec 11, 2026: seed 20261202, the row 0.67: one Snare, told at tick
        // 145; his fireball struck her at ticks 714, 1853, 2322 and 2523; she withdrew at tick 2701; no such tick.
        if (o.snares.length !== TIMES) {
          expect(o.snares.length, `${rowName(zoom)}, over: a Snare was made`).toBeGreaterThan(0);
          expect(o.withdrew, `${rowName(zoom)}, over: short of the Snares only where she withdrew`).not.toBeNull();
          expect(o.open, `${rowName(zoom)}, over: the ticks of her wait on which a later Snare's ring lay whole in the window`).toBe(0);
        }
        for (const s of o.snares) expect(s.lived, `${rowName(zoom)}, over: she lives when the ring of the Snare of tick ${s.told} is due`).toBe(true);
        expect(u.snares.length, rowName(zoom)).toBeGreaterThan(0);
        // Row O3013: a later Snare of the UNDER ride that its count of steps cut before the due tick says nothing; one cut any other way does.
        u.snares.forEach((s, i) => expect(s.lived ?? (i > 0 && u.end === 'steps'), `${rowName(zoom)}, under: she lives when the ring of the Snare of tick ${s.told} is due`).toBe(true));
      }
      // THE FLOOR of that turn: the rows at which OVER meets the Snares are more than the rows it falls short at.
      const met = ROWS.filter((zoom) => over(seed, zoom).snares.length === TIMES);
      expect(met.length, `the rows at which OVER meets the Snares, of ${ROWS.map(rowName).join(', ')}`).toBeGreaterThan(ROWS.length - met.length);
    });

    it('the gate, at every row: a ring is told where it lies whole in the window on the tick it is due, and only there, both ways', () => {
      for (const zoom of ROWS) {
        for (const r of [over(seed, zoom), under(seed, zoom)]) {
          for (const s of r.snares) {
            const said = `${rowName(zoom)}, ${r.way}: the Snare of tick ${s.told}`;
            // A Snare whose due tick the ride did not reach has no ring and says no more (the clause above holds how a ride may be cut).
            if (s.whole === null) {
              expect(s.ring, said).toBeNull();
              continue;
            }
            // The knight rides here, and the window with him: the reading is asked on the due tick and on the one before.
            expect(s.wholeBefore, `${said}, the two readings`).toBe(s.whole);
            expect(s.ring !== null, said).toBe(s.whole);
          }
        }
      }
    });

    it('OVER the disk, at every row: each Snare is as the state says it; a ring that is told hurts the knight on the rim once, by its class', () => {
      for (const zoom of ROWS) {
        const r = over(seed, zoom);
        for (const s of r.snares) asked(s, `${rowName(zoom)}: the Snare of tick ${s.told}`);
        expect(r.classes, rowName(zoom)).toEqual(r.snares.filter((s) => s.ring !== null).map(() => TRIM.cls));
        expect(r.stray, rowName(zoom)).toBe(0);
      }
    });

    it('UNDER the disk, at every row: the Snare he rides under is as the state says it; a ring the window hides is not told and does not hurt him', () => {
      for (const zoom of ROWS) {
        const r = under(seed, zoom);
        // The Snare he rides under: the first.
        const s = r.snares[0]!;
        asked(s, `${rowName(zoom)}: the Snare of tick ${s.told}`);
        if (s.ring !== null) expect(r.classes[0], rowName(zoom)).toBe(TRIM.cls);
        expect(r.stray, rowName(zoom)).toBe(0);
      }
    });

    it('THE FLOOR: at some row the place decides: every ring of the OVER ride is told and hurts him, and the ring of the Snare he rides UNDER is hidden', () => {
      const decided = ROWS.filter((zoom) => over(seed, zoom).snares.every((s) => s.ring !== null) && under(seed, zoom).snares[0]!.ring === null);
      expect(decided.length, `the rows at which the place decides, of ${ROWS.map(rowName).join(', ')}`).toBeGreaterThan(0);
    });
  });
});
