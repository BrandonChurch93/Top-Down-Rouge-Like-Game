// The end of a lesson's beat as the bound of its note (src/sim/director/index.ts, noteLessonTell: no note is
// written from the tick the beat ends on). lesson-two-beats.test.ts leaves it unasked ("NOT asked here: a beat
// that ends with no note and a tell of its role after it"): no ride of that file brings one. This file rides one.
// game-plan/ENEMIES-behaviours.md l.38: "Give the first clear lesson tell its reserved place"; l.646: "The 18 s
// `lesson_beat_s` reserves the new role's first display and at most one active warning of that new role". The
// place is kept for the beat's length and no longer: a tell of the role after the beat is no lesson's first tell,
// and the bag, which the enemies read and a kept run carries, names none.
// THE RIDE. The director's own run of the first level, in the lands' order, whose one lesson is the Splitter's
// (seed 20261202; the knight of the bed never moves), to the end of its beat: bodies of the role come in the
// beat and none of them tells in it (the crowd round a knight who stands keeps them out of their card's reach).
// THE LATE TELL IS SET BY THE TEST'S HAND, on the first tick after the beat's end: one regular body of the role
// is stood within its card's reach of the knight (between the touch of the two circles and the reach), and
// tells by the enemies' own rule on the next tick. Before Dec 10, 2026 the ride waited for a late tell of the
// run's own (MEASURED Dec 4, 2026: live in six rides, tick 18,315 on LA4.5); with an elite's card under its
// regular's cap (src/sim/enemies/index.ts, capCard) that run brings none on LA4.5, LA6.5 and LA8.5 in the whole
// level and one at tick 21,489 on LA5.5 (STATED, a probe of Dec 10, 2026, 11:13 AM MT): an accident of a ride
// is no bed for a clause. What is asked is as before: what the bag notes at a tell of the role after its beat.
// Every expected number is read from the data; the level is found by the plan's own rows.
// THE VIEW AND THE BOUND (the lead's rule of Dec 5, 2026, 7:54 PM MT: "a test NOT about the view lays its bed at
// a view of 1 BY NAME; a loop in a test has a bound"). This test is NOT about the view: it asks what the bag
// notes after a beat's end, and the view only makes the bed's crowd (the bed's knight stands and kills nothing).
// So every bed of this file names the view of 1 (ZOOM_NONE, a row of field_zoom_start_choices) in its start,
// and the setting field_zoom_start does not reach it. The ride's loop counts its steps: no more of them than
// the level's wave is long, so a wave clock that stands cannot run it for ever; the last test is its control.
import { beforeAll, describe, expect, it } from 'vitest';
import { proseNumber, settingNumber } from '../../../src/data/index';
import { ZOOM_NONE } from '../../../src/sim/contract/index';
import type { Enemy, SimEvent, State } from '../../../src/sim/contract/index';
import { minutePlan, profilesByMinute } from '../../../src/sim/director/index';
import { cardOf, first } from '../enemies/driver';
import { makeBed, mine, RIDE_LIMIT_MS } from './driver';
import type { Bed, BedOptions } from './driver';

/** A bed of this file: the director's, with the view of 1 named in its start (the header: not a test of the view). */
const bedAt = (options: BedOptions = {}): Bed => makeBed({ ...options, start: { ...options.start, fieldZoomStart: ZOOM_NONE } });

/** The seed of lesson.test.ts's ride and lesson-two-beats.test.ts's: a seed is no number of the game. */
const RIDE_SEED = 20261202;
/** The role whose beat ends with no tell in this bed (the header): a name, no number. */
const LATE_ROLE = 'Splitter';
/** The reach of the role's card (ENEMIES-behaviours.md l.317, "Rider at most 0.75 L in front"), from the card's own When. */
const REACH = first(cardOf('Shell Snap'), 'When', 'L');

interface Bag { lessonUntil: number; lessonRole?: string; lessonTold?: number }
type Note = Pick<Bag, 'lessonUntil' | 'lessonRole' | 'lessonTold'>;
const bagOf = (state: State): Bag => state.director.own as unknown as Bag;
const noteOf = (bag: Bag): Note => {
  const out: Note = { lessonUntil: bag.lessonUntil };
  if (bag.lessonRole !== undefined) out.lessonRole = bag.lessonRole;
  if (bag.lessonTold !== undefined) out.lessonTold = bag.lessonTold;
  return out;
};
const elite = (e: Enemy): boolean => e.form === 'elite' || e.form === 'namedElite';
const ofRole = (state: State, role: string): Enemy[] => mine(state).filter((e) => e.role === role && !elite(e));
const telling = (state: State, role: string): boolean => ofRole(state, role).some((e) => e.act?.state === 'tell');

interface Ride {
  id: string;
  minutes: number[];
  role: string | null;
  beatTicks: number;
  /** The ticks the bag's end was written anew on, and the bag on the first of them and on the tick before. */
  begins: number[];
  minuteAt: number;
  minuteBefore: number;
  atFrom: Note;
  before: Note;
  /** In the beat: regular bodies of the role that arrived, the most of them on the field at once, the ticks one stood in a tell. */
  arrived: number;
  most: number;
  tellsInBeat: number;
  /** After the beat: the first tick a body of the role stood in a tell (-1: none), and how many ticks one did. */
  late: number;
  lateTells: number;
  /** Every tick the bag held a note, and every change of the bag's lesson after the beat's begin, as lines. */
  noted: string[];
  stray: string[];
  /** The bag a tick after the first late tell, where the director has thought once more. */
  afterLate: Note | null;
  end: Note;
  endTick: number;
  held: number;
  /** The loop: the steps it took, the most it may take (the level's wave in ticks), and the wave clock before it and after. */
  steps: number;
  bound: number;
  waveFrom: number;
  waveTo: number;
}

/** The first level, in the lands' order, whose rows hold one minute with a lesson's beat, the late role's. */
function lateLevel(): string | null {
  const data = bedAt().sim.data;
  type LevelId = Parameters<typeof data.level>[0];
  for (const land of data.tables.rosters) {
    for (let n = 1; ; n++) {
      const id = `${land.code}.${n}`;
      let level;
      try {
        level = data.level(id as LevelId);
      } catch {
        break;
      }
      const beats = profilesByMinute(data, level).map((_, m) => minutePlan(data, level, m)).filter((p) => p.lessonBeat);
      if (beats.length === 1 && beats[0]!.lessonRole === LATE_ROLE) return id;
    }
  }
  return null;
}

/**
 * The ride of a level in the bed. `clockStands` is the control of the loop's bound alone: the wave clock is
 * held from before the first step, as a fight holds it (driver.ts, bossDouble), and nothing of the bed lets it go.
 */
function ride(id: string, clockStands = false): Ride {
  const first = bedAt();
  type LevelId = Parameters<typeof first.sim.data.level>[0];
  const bed = bedAt({ seed: RIDE_SEED, start: { level: id as LevelId } });
  const data = bed.sim.data;
  const level = data.level(bed.state.meta.start.level);
  const minutes = profilesByMinute(data, level).map((_, m) => m).filter((m) => minutePlan(data, level, m).lessonBeat);
  const beatTicks = bed.sim.ctx.ticks(proseNumber('lesson_beat_s'));
  const out: Ride = {
    id, minutes, beatTicks, role: minutePlan(data, level, minutes[0]!).lessonRole,
    begins: [], minuteAt: -1, minuteBefore: -1, atFrom: { lessonUntil: 0 }, before: { lessonUntil: 0 },
    arrived: 0, most: 0, tellsInBeat: 0, late: -1, lateTells: 0, noted: [], stray: [], afterLate: null,
    end: { lessonUntil: 0 }, endTick: 0, held: 0, steps: 0, bound: 0, waveFrom: 0, waveTo: 0,
  };
  if (clockStands) bed.state.clock.held = 'fight';
  let last = noteOf(bagOf(bed.state));
  let lastMinute = bed.state.clock.minute;
  const each = (state: State, events: SimEvent[]): void => {
    const bag = bagOf(state);
    const tick = state.clock.tick;
    const now = noteOf(bag);
    if (state.clock.held !== 'none') out.held += 1;
    if (now.lessonUntil !== last.lessonUntil) {
      if (out.begins.length === 0) {
        out.minuteAt = state.clock.minute;
        out.minuteBefore = lastMinute;
        out.atFrom = now;
        out.before = last;
      }
      out.begins.push(tick);
    } else if (now.lessonRole !== last.lessonRole || now.lessonTold !== last.lessonTold) {
      out.stray.push(`tick ${tick}: ${JSON.stringify(last)} became ${JSON.stringify(now)}`);
    }
    if (now.lessonTold !== undefined) out.noted.push(`tick ${tick}: a note of tick ${now.lessonTold}`);
    last = now;
    lastMinute = state.clock.minute;
    if (out.begins.length === 0) return;
    const role = bag.lessonRole!;
    if (tick < bag.lessonUntil) {
      for (const ev of events) {
        if (ev.type !== 'enemySpawned' || ev.form !== 'regular') continue;
        if (state.enemies.find((x) => x.id === ev.id)?.role === role) out.arrived += 1;
      }
      out.most = Math.max(out.most, ofRole(state, role).length);
      if (telling(state, role)) out.tellsInBeat += 1;
      return;
    }
    if (out.late >= 0 && tick === out.late + 1) out.afterLate = now;
    if (!telling(state, role)) return;
    out.lateTells += 1;
    if (out.late < 0) out.late = tick;
  };
  // The ride, once: on until a body of the role has stood in a tell after the beat and the beat's length
  // again has run past it, or the level's wave is over. THE BOUND: the wave clock stands while a fight holds
  // it, so the steps are counted too, and the loop takes no more of them than the level's wave is long.
  const length = bed.sim.ctx.ticks(level.lengthS);
  out.bound = length;
  out.waveFrom = bed.state.clock.wave;
  let stood = false;
  while (out.steps < out.bound && bed.state.run.end === null && bed.state.clock.wave < length && !(out.late >= 0 && bed.state.clock.tick >= out.late + beatTicks)) {
    bed.steps(1, each);
    out.steps += 1;
    // The test's hand (the header), once, after the beat's end: the first regular body of the role is stood
    // within its card's reach of the knight, on the bearing it was on, clear of his hurt circle.
    if (stood || out.begins.length === 0 || bed.state.clock.tick < out.atFrom.lessonUntil) continue;
    const one = ofRole(bed.state, out.atFrom.lessonRole!)[0];
    if (!one) continue;
    const rider = bed.state.rider.pos;
    const far = Math.hypot(one.pos.x - rider.x, one.pos.y - rider.y);
    const d = (one.radius + settingNumber('rider_hurt_radius_L') + REACH) / 2;
    one.pos = { x: rider.x + ((one.pos.x - rider.x) / far) * d, y: rider.y + ((one.pos.y - rider.y) / far) * d };
    one.prev = { x: one.pos.x, y: one.pos.y };
    stood = true;
  }
  out.waveTo = bed.state.clock.wave;
  out.end = noteOf(bagOf(bed.state));
  out.endTick = bed.state.clock.tick;
  return out;
}

describe('a lesson\'s beat that ends with no tell of its role, in the director\'s own run: a tell after it is no lesson\'s', () => {
  const id = lateLevel();
  let r: Ride;
  beforeAll(() => {
    r = ride(id!);
    console.log(`LESSON, A LATE TELL, ${r.id}, seed ${RIDE_SEED}: the beat of ${r.atFrom.lessonRole} from tick ${r.begins[0]} to ${r.atFrom.lessonUntil}, ${r.arrived} of the role arrived in it, most at once ${r.most}, ticks of a tell in it ${r.tellsInBeat}; first tell after it tick ${r.late}, ticks of a tell after it ${r.lateTells}; ticks the bag held a note ${r.noted.length}; ticks ridden ${r.endTick}, held ${r.held}; steps ${r.steps} of a bound of ${r.bound}`);
  }, RIDE_LIMIT_MS);

  it('a level whose one lesson is the late role\'s stands in the rows, and its beat begins on the first tick of its minute with its role, its end and no note', () => {
    expect(id).not.toBeNull();
    expect(r.minutes.length).toBe(1);
    expect(r.role).toBe(LATE_ROLE);
    expect(r.held).toBe(0);
    expect(r.begins.length).toBe(1);
    expect(r.minuteAt).toBe(r.minutes[0]);
    expect(r.minuteBefore).toBe(r.minutes[0]! - 1);
    expect(r.before).toEqual({ lessonUntil: 0 });
    expect(r.atFrom).toEqual({ lessonUntil: r.begins[0]! + r.beatTicks, lessonRole: LATE_ROLE });
  });

  it('the case is live: bodies of the role came in the beat and none stood in a tell in it; after its end one did, and the ride went on the beat\'s length past that', () => {
    expect(r.arrived).toBeGreaterThan(0);
    expect(r.most).toBeGreaterThan(0);
    expect(r.tellsInBeat).toBe(0);
    expect(r.late).toBeGreaterThanOrEqual(r.atFrom.lessonUntil);
    expect(r.lateTells).toBeGreaterThan(0);
    expect(r.endTick).toBe(r.late + r.beatTicks);
    // The ride came to its mark: its own end stopped it, not the bound of its loop.
    expect(r.steps).toBe(r.endTick);
    expect(r.steps).toBeLessThan(r.bound);
  });

  it('the late tell is noted by nothing: the bag holds no note on any tick of the ride, and stands from the beat\'s begin to the ride\'s end as the begin wrote it', () => {
    expect(r.noted).toEqual([]);
    expect(r.stray).toEqual([]);
    // The director thinks before the enemies: it saw the late tell a tick on, and wrote nothing.
    expect(r.afterLate).toEqual(r.atFrom);
    expect(r.end).toEqual(r.atFrom);
  });

  it('the ride\'s loop has a bound: with the wave clock held from the first step it ends after as many steps as the level\'s wave is long', () => {
    const c = ride(id!, true);
    console.log(`LESSON, A LATE TELL, THE LOOP'S BOUND, ${c.id}: the wave clock held, steps ${c.steps} of a bound of ${c.bound}, ticks held ${c.held}, the wave clock from ${c.waveFrom} to ${c.waveTo}, beats begun ${c.begins.length}`);
    expect(c.bound).toBeGreaterThan(c.beatTicks);
    expect(c.steps).toBe(c.bound);
    expect(c.held).toBe(c.steps);
    expect(c.waveTo).toBe(c.waveFrom);
    expect(c.begins).toEqual([]);
  }, RIDE_LIMIT_MS);
});
