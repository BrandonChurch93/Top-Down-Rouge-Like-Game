// The end of a lesson's beat as the bound of its note (src/sim/director/index.ts, noteLessonTell: no note is
// written from the tick the beat ends on). lesson-two-beats.test.ts leaves it unasked ("NOT asked here: a beat
// that ends with no note and a tell of its role after it"): no ride of that file brings one. This file rides one.
// game-plan/ENEMIES-behaviours.md l.38: "Give the first clear lesson tell its reserved place"; l.646: "The 18 s
// `lesson_beat_s` reserves the new role's first display and at most one active warning of that new role". The
// place is kept for the beat's length and no longer: a tell of the role after the beat is no lesson's first tell,
// and the bag, which the enemies read and a kept run carries, names none.
// THE RIDE. MEASURED Dec 4, 2026, 7:13 to 7:29 PM MT, a scan of every level with a lesson's beat in this bed
// (seed 20261202, each ridden one minute past its last beat; the knight of the bed never moves): the case is
// live in the Splitter's beat alone, in six rides; the first of them in the lands' order with one beat is
// ridden here. The Heavy Shieldbearer's beat of every land's second level sees no tell at all in the bed.
// Every expected number is read from the data; the level is found by the plan's own rows.
import { beforeAll, describe, expect, it } from 'vitest';
import { proseNumber } from '../../../src/data/index';
import type { Enemy, SimEvent, State } from '../../../src/sim/contract/index';
import { minutePlan, profilesByMinute } from '../../../src/sim/director/index';
import { makeBed, mine, RIDE_LIMIT_MS } from './driver';

/** The seed of lesson.test.ts's ride and lesson-two-beats.test.ts's: a seed is no number of the game. */
const RIDE_SEED = 20261202;
/** The role whose beat ends with no tell in this bed (the scan above): a name, no number. */
const LATE_ROLE = 'Splitter';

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
}

/** The first level, in the lands' order, whose rows hold one minute with a lesson's beat, the late role's. */
function lateLevel(): string | null {
  const data = makeBed().sim.data;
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

function ride(id: string): Ride {
  const first = makeBed();
  type LevelId = Parameters<typeof first.sim.data.level>[0];
  const bed = makeBed({ seed: RIDE_SEED, start: { level: id as LevelId } });
  const data = bed.sim.data;
  const level = data.level(bed.state.meta.start.level);
  const minutes = profilesByMinute(data, level).map((_, m) => m).filter((m) => minutePlan(data, level, m).lessonBeat);
  const beatTicks = bed.sim.ctx.ticks(proseNumber('lesson_beat_s'));
  const out: Ride = {
    id, minutes, beatTicks, role: minutePlan(data, level, minutes[0]!).lessonRole,
    begins: [], minuteAt: -1, minuteBefore: -1, atFrom: { lessonUntil: 0 }, before: { lessonUntil: 0 },
    arrived: 0, most: 0, tellsInBeat: 0, late: -1, lateTells: 0, noted: [], stray: [], afterLate: null,
    end: { lessonUntil: 0 }, endTick: 0, held: 0,
  };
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
  // again has run past it, or the level's wave is over.
  const length = bed.sim.ctx.ticks(level.lengthS);
  while (bed.state.run.end === null && bed.state.clock.wave < length && !(out.late >= 0 && bed.state.clock.tick >= out.late + beatTicks)) bed.steps(1, each);
  out.end = noteOf(bagOf(bed.state));
  out.endTick = bed.state.clock.tick;
  return out;
}

describe('a lesson\'s beat that ends with no tell of its role, in the director\'s own run: a tell after it is no lesson\'s', () => {
  const id = lateLevel();
  let r: Ride;
  beforeAll(() => {
    r = ride(id!);
    console.log(`LESSON, A LATE TELL, ${r.id}, seed ${RIDE_SEED}: the beat of ${r.atFrom.lessonRole} from tick ${r.begins[0]} to ${r.atFrom.lessonUntil}, ${r.arrived} of the role arrived in it, most at once ${r.most}, ticks of a tell in it ${r.tellsInBeat}; first tell after it tick ${r.late}, ticks of a tell after it ${r.lateTells}; ticks the bag held a note ${r.noted.length}; ticks ridden ${r.endTick}, held ${r.held}`);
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
  });

  it('the late tell is noted by nothing: the bag holds no note on any tick of the ride, and stands from the beat\'s begin to the ride\'s end as the begin wrote it', () => {
    expect(r.noted).toEqual([]);
    expect(r.stray).toEqual([]);
    // The director thinks before the enemies: it saw the late tell a tick on, and wrote nothing.
    expect(r.afterLate).toEqual(r.atFrom);
    expect(r.end).toEqual(r.atFrom);
  });
});
