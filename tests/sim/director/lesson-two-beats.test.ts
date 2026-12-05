// The lesson's beat on a level that holds two of them, Lesson A and Lesson B, in a ride of such a level in the
// director's own run (work/OWED.md, O430: "the lesson of a level with two beats (Lesson A and B) is played by
// no test of a ride of such a level"; lesson.test.ts rides the first level alone, which holds one).
// game-plan/ENEMIES-behaviours.md l.646: "`Lesson A` means the first new regular role in that level's
// first-meeting entry ...; `Lesson B` means the second. The lesson slot itself may debut that role, never a
// different untaught one. ... The 18 s `lesson_beat_s` reserves the new role's first display and at most one
// active warning of that new role, with a familiar Swarmer as its only companion"; l.657, "60 s (1:00) | Lesson
// A or Pack Flanker + Swarmer"; l.659, "180 s (3:00) | Lesson B or Skirmisher or Sapper + Swarmer"; l.38, "Give
// the first clear lesson tell its reserved place".
// What is asked of the two beats together, beyond what lesson.test.ts asks of one: each begins on its own
// minute with its own role, on a field the role was never on before; the second holds no note of the first's
// tell; nothing writes the bag between them; each beat's one note is of its own role's first tell.
// Every expected number is read from the data; the levels are found by the plan's own rows.
import { beforeAll, describe, expect, it } from 'vitest';
import { proseNumber } from '../../../src/data/index';
import type { Enemy, SimEvent, State } from '../../../src/sim/contract/index';
import { LESSON_COMPANION, lessonRoles, minutePlan, profilesByMinute } from '../../../src/sim/director/index';
import { warningBudget } from '../../../src/sim/enemies/index';
import { LEVEL_RIDE_LIMIT_MS, makeBed, mine } from './driver';

/** The seed of lesson.test.ts's ride (the lead's order of Dec 3, 2026, 5:32 AM MT): a seed is no number of the game. */
const RIDE_SEED = 20261202;
const S_PER_MIN = 60;
/**
 * How many levels are ridden, the first of the first land that hold two beats: a count of this file's rides,
 * no number of the game. MEASURED alone (Dec 4, 2026): the two rides together under 30,000 ms.
 */
const RIDES = 2;

interface Bag { minute: number; lessonUntil: number; lessonRole?: string; lessonTold?: number }
const bagOf = (state: State): Bag => state.director.own as unknown as Bag;
const noteOf = (bag: Bag): Pick<Bag, 'lessonUntil' | 'lessonRole' | 'lessonTold'> => {
  const out: Pick<Bag, 'lessonUntil' | 'lessonRole' | 'lessonTold'> = { lessonUntil: bag.lessonUntil };
  if (bag.lessonRole !== undefined) out.lessonRole = bag.lessonRole;
  if (bag.lessonTold !== undefined) out.lessonTold = bag.lessonTold;
  return out;
};
const placeOf = (e: Enemy): number | undefined => e.ai['place'] as number | undefined;
const holders = (state: State): Enemy[] => mine(state).filter((e) => placeOf(e) !== undefined && e.ai['off'] !== 1);
const elite = (e: Enemy): boolean => e.form === 'elite' || e.form === 'namedElite';
const telling = (state: State, role: string): boolean => mine(state).some((e) => e.role === role && !elite(e) && e.act?.state === 'tell');

/** One beat of a ride, as the ride saw it. */
interface Beat {
  /** The tick the bag first held this beat, the clock's minute on it and on the tick before, and the bag on both. */
  from: number;
  minute: number;
  minuteBefore: number;
  atFrom: ReturnType<typeof noteOf>;
  before: ReturnType<typeof noteOf>;
  /** The first tick in the beat a body of its role that is no elite stood in a tell; -1 when none did. */
  firstTell: number;
  /** The tick the bag first held a note, and the note; -1 when it never did. */
  toldSeenOn: number;
  toldAt: number;
  /** The most places bodies of the role held at once in the beat, and every fault of the kept place. */
  mostOfRole: number;
  over: string[];
  /** Starts of other bodies in the beat before its first tell. */
  startsBefore: number;
  /** Ticks of the beat before its note on which a body of the beat before's role stood in a tell. */
  oldTells: number;
  /** The regular bodies that arrived in the beat, a count a role. */
  arrivals: Record<string, number>;
  /** Ticks after the beat's end and before the next beat on which a body of its role stood in a tell. */
  lateTells: number;
}

interface Ride {
  id: string;
  minutes: number[];
  roles: (string | null)[];
  companions: string[][];
  budget: number;
  beatTicks: number;
  /** The last tick the bag named no lesson. */
  none: number;
  beats: Beat[];
  /** Every change of the bag's lesson that is neither a beat's begin nor a beat's one note, as a line. */
  stray: string[];
  /** The ticks the wave clock was held on. */
  held: number;
  /** The first tick a regular body of each role arrived on. */
  debut: Record<string, number>;
  end: ReturnType<typeof noteOf>;
  endTick: number;
}

/** The levels of the first land whose rows hold two minutes with a lesson's beat, in order. */
function twoBeatLevels(): string[] {
  const data = makeBed().sim.data;
  type LevelId = Parameters<typeof data.level>[0];
  const land = data.tables.rosters[0]!.code;
  const out: string[] = [];
  for (let n = 1; ; n++) {
    const id = `${land}.${n}`;
    let level;
    try {
      level = data.level(id as LevelId);
    } catch {
      break;
    }
    const beats = profilesByMinute(data, level).filter((_, m) => minutePlan(data, level, m).lessonBeat).length;
    if (beats === RIDES) out.push(id);
  }
  return out;
}

function ride(id: string): Ride {
  const first = makeBed();
  type LevelId = Parameters<typeof first.sim.data.level>[0];
  const bed = makeBed({ seed: RIDE_SEED, start: { level: id as LevelId } });
  const data = bed.sim.data;
  const level = data.level(bed.state.meta.start.level);
  const minutes = profilesByMinute(data, level).map((_, m) => m).filter((m) => minutePlan(data, level, m).lessonBeat);
  const beatTicks = bed.sim.ctx.ticks(proseNumber('lesson_beat_s'));
  const budget = warningBudget(bed.state.meta.level.land);
  const out: Ride = {
    id, minutes, budget, beatTicks,
    roles: minutes.map((m) => minutePlan(data, level, m).lessonRole),
    companions: minutes.map((m) => minutePlan(data, level, m).slots.map((s) => s.role)),
    none: -1, beats: [], stray: [], held: 0, debut: {}, end: { lessonUntil: 0 }, endTick: 0,
  };
  let last = noteOf(bagOf(bed.state));
  let lastMinute = bed.state.clock.minute;
  const each = (state: State, events: SimEvent[]): void => {
    const bag = bagOf(state);
    const tick = state.clock.tick;
    const now = noteOf(bag);
    if (state.clock.held !== 'none') out.held += 1;
    let beat = out.beats[out.beats.length - 1];
    // A beat begins where the bag's end is written anew.
    if (now.lessonUntil !== last.lessonUntil) {
      beat = {
        from: tick, minute: state.clock.minute, minuteBefore: lastMinute, atFrom: now, before: last, firstTell: -1, toldSeenOn: -1, toldAt: -1,
        mostOfRole: 0, over: [], startsBefore: 0, oldTells: 0, arrivals: {}, lateTells: 0,
      };
      out.beats.push(beat);
    } else if (now.lessonRole !== last.lessonRole) {
      out.stray.push(`tick ${tick}: the role ${last.lessonRole} became ${now.lessonRole} with no new beat`);
    } else if (now.lessonTold !== last.lessonTold) {
      // The one note of a beat: written in it, where none stood.
      if (beat !== undefined && tick < now.lessonUntil && last.lessonTold === undefined && beat.toldSeenOn < 0) {
        beat.toldSeenOn = tick;
        beat.toldAt = now.lessonTold!;
      } else out.stray.push(`tick ${tick}: the note ${last.lessonTold} became ${now.lessonTold}`);
    }
    last = now;
    lastMinute = state.clock.minute;
    const inBeat = beat !== undefined && tick < bag.lessonUntil;
    for (const ev of events) {
      if (ev.type !== 'enemySpawned' || ev.form !== 'regular') continue;
      const e = state.enemies.find((x) => x.id === ev.id);
      if (!e) continue;
      out.debut[e.role] ??= tick;
      if (inBeat) beat!.arrivals[e.role] = (beat!.arrivals[e.role] ?? 0) + 1;
    }
    if (beat === undefined) {
      out.none = tick;
      return;
    }
    const role = bag.lessonRole!;
    if (!inBeat) {
      if (telling(state, role)) beat.lateTells += 1;
      return;
    }
    if (telling(state, role) && beat.firstTell < 0) beat.firstTell = tick;
    const told = bag.lessonTold !== undefined;
    const before = out.beats[out.beats.length - 2];
    if (!told && before !== undefined && telling(state, before.atFrom.lessonRole!)) beat.oldTells += 1;
    const held = holders(state);
    const ofRole = held.filter((e) => e.role === role && !elite(e)).length;
    beat.mostOfRole = Math.max(beat.mostOfRole, ofRole);
    if (ofRole > 1) beat.over.push(`tick ${tick}: ${ofRole} warnings of ${role}`);
    // Before the first tell a start of another body leaves the kept place free (lesson.test.ts: a place in
    // use when the beat began is never taken back, so the count is of the starts and not of the places).
    if (!told && ofRole === 0) {
      for (const e of held) {
        if (placeOf(e) !== tick) continue;
        beat.startsBefore += 1;
        if (held.length > budget - 1) beat.over.push(`tick ${tick}: a start of ${e.role} took the last place before the first tell`);
      }
    }
  };
  // The ride, once: to the last lesson's minute, then through its beat and one tick past its end.
  bed.toWave(minutes[minutes.length - 1]! * S_PER_MIN, each);
  bed.steps(beatTicks, each);
  while (bed.state.clock.tick <= bagOf(bed.state).lessonUntil && bed.state.run.end === null) bed.steps(1, each);
  out.end = noteOf(bagOf(bed.state));
  out.endTick = bed.state.clock.tick;
  return out;
}

describe('a level with two lessons, in the director\'s own run: Lesson A\'s beat and Lesson B\'s', () => {
  const ids = twoBeatLevels().slice(0, RIDES);
  const rides: Ride[] = [];
  beforeAll(() => {
    for (const id of ids) rides.push(ride(id));
    for (const r of rides) {
      console.log(`LESSON, TWO BEATS, ${r.id}, seed ${RIDE_SEED}: ${r.beats.map((b, i) => `beat ${i + 1} of ${b.atFrom.lessonRole} from tick ${b.from}, first tell ${b.firstTell}, noted ${b.toldAt}, starts of others before it ${b.startsBefore}, tells of the role before it ${b.oldTells}, tells after the beat ${b.lateTells}, arrivals ${JSON.stringify(b.arrivals)}`).join('; ')}; ticks ridden ${r.endTick}, held ${r.held}`);
    }
  }, LEVEL_RIDE_LIMIT_MS);

  it('the first land holds levels with two lesson minutes, and their roles are the level\'s Lesson A and Lesson B in order, each with the Swarmer as its only companion', () => {
    expect(ids.length).toBe(RIDES);
    const data = makeBed().sim.data;
    type LevelId = Parameters<typeof data.level>[0];
    for (const r of rides) {
      const level = data.level(r.id as LevelId);
      expect(r.minutes.length, r.id).toBe(RIDES);
      expect(r.roles, r.id).toEqual(lessonRoles(data, level).slice(0, RIDES));
      expect(new Set(r.roles).size, r.id).toBe(RIDES);
      r.roles.forEach((role, i) => expect(r.companions[i], `${r.id}, beat ${i + 1}`).toEqual([role, LESSON_COMPANION]));
      expect(r.roles, r.id).not.toContain(LESSON_COMPANION);
    }
  });

  it('the wave clock ran the whole ride, and the bag named no lesson before the first lesson\'s minute', () => {
    for (const r of rides) {
      expect(r.held, r.id).toBe(0);
      expect(r.none, r.id).toBe(r.beats[0]!.from - 1);
      expect(r.beats[0]!.before, r.id).toEqual({ lessonUntil: 0 });
    }
  });

  it('two beats begin and no more: each on the first tick of its own minute, with its own role, the beat\'s end and no note', () => {
    for (const r of rides) {
      expect(r.beats.length, r.id).toBe(RIDES);
      r.beats.forEach((b, i) => {
        const what = `${r.id}, beat ${i + 1}`;
        expect(b.minute, what).toBe(r.minutes[i]);
        expect(b.minuteBefore, what).toBe(r.minutes[i]! - 1);
        expect(b.atFrom, what).toEqual({ lessonUntil: b.from + r.beatTicks, lessonRole: r.roles[i] });
      });
      // The clock ran straight from the one to the other: the minutes between them, in ticks.
      const [a, b] = r.beats as [Beat, Beat];
      expect((b.from - a.from) % (b.minute - a.minute), r.id).toBe(0);
      expect((b.from - a.from) / (b.minute - a.minute), r.id).toBe(a.from / a.minute);
      // The first beat was over before the second began.
      expect(a.atFrom.lessonUntil, r.id).toBeLessThan(b.from);
    }
  });

  it('nothing writes the bag\'s lesson but a beat\'s begin and its one note: from the first beat\'s note to the second\'s begin it stands, through every later tell of the first role', () => {
    for (const r of rides) {
      expect(r.stray, r.id).toEqual([]);
      const [a, b] = r.beats as [Beat, Beat];
      const stood: ReturnType<typeof noteOf> = { ...a.atFrom };
      if (a.toldSeenOn >= 0) stood.lessonTold = a.toldAt;
      expect(b.before, r.id).toEqual(stood);
      const ended: ReturnType<typeof noteOf> = { ...b.atFrom };
      if (b.toldSeenOn >= 0) ended.lessonTold = b.toldAt;
      expect(r.end, r.id).toEqual(ended);
      expect(r.endTick, r.id).toBeGreaterThan(b.atFrom.lessonUntil);
    }
    // The cases are live in these rides: a first beat that was noted, so that the second had a note to
    // drop, with bodies of the first role in their tells after their beat and the note as it stood.
    // NOT asked here: a beat that ends with no note and a tell of its role after it (the beat's end as the
    // bound of a note). No ride of this file brings one: the Heavy Shieldbearer of the first land's second
    // level stands in no tell at all before the ride's end in this bed, whose knight never moves (MEASURED
    // Dec 4, 2026; in the whole game's loop it does, inside its beat).
    expect(rides.some((r) => r.beats[0]!.toldSeenOn >= 0 && r.beats[0]!.lateTells > 0)).toBe(true);
  });

  it('the first tell of the beat\'s role in the beat is noted on the director\'s next thought, once; a beat with no tell of its role holds none', () => {
    for (const r of rides) {
      r.beats.forEach((b, i) => {
        const what = `${r.id}, beat ${i + 1}`;
        if (b.firstTell < 0) {
          expect([b.toldSeenOn, b.toldAt], what).toEqual([-1, -1]);
          return;
        }
        expect(b.firstTell, what).toBeGreaterThan(b.from);
        expect(b.firstTell, what).toBeLessThan(b.atFrom.lessonUntil);
        // The enemies wrote the tell on tick `firstTell`; the director, which thinks first, saw it a tick on.
        expect([b.toldSeenOn, b.toldAt], what).toEqual([b.firstTell + 1, b.firstTell + 1]);
      });
      // The second beat's note is of its own role's tell.
      expect(r.beats[1]!.firstTell, r.id).toBeGreaterThan(0);
    }
    // Both beats of one ride were noted, each of its own role.
    expect(rides.some((r) => r.beats.every((b) => b.toldSeenOn >= 0))).toBe(true);
  });

  it('in each beat: never two warnings of the new role; before its first tell no start of another body takes the last place; the new role and the Swarmer alone arrive', () => {
    for (const r of rides) {
      r.beats.forEach((b, i) => {
        const what = `${r.id}, beat ${i + 1}`;
        const role = r.roles[i]!;
        expect(b.over, what).toEqual([]);
        expect(b.mostOfRole, what).toBe(b.firstTell < 0 ? 0 : 1);
        expect(Object.keys(b.arrivals).sort(), what).toEqual([role, LESSON_COMPANION].sort());
        // "The lesson slot itself may debut that role" (l.646): no regular body of it came before its minute.
        expect(r.debut[role], what).toBeGreaterThanOrEqual(b.from);
        expect(r.debut[role], what).toBeLessThan(b.atFrom.lessonUntil);
      });
    }
    // The kept place was asked for: other bodies did start cards in a beat before its first tell.
    expect(rides.some((r) => r.beats.some((b) => b.startsBefore > 0))).toBe(true);
  });
});
