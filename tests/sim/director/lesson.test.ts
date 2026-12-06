// The lesson's beat as the director keeps it for the enemies' reserved place (the lead's order of Dec 3, 2026,
// 6:22 AM MT, Q2; ENEMIES-behaviours.md l.38, "Give the first clear lesson tell its reserved place"; l.646,
// "The 18 s `lesson_beat_s` reserves the new role's first display and at most one active warning of that new
// role"; l.648, the event-only lesson): the role and the note of the role's first tell; and
// the place kept in a ride of the first level. Every expected number is read from the data.
import { describe, expect, it } from 'vitest';
import { proseNumber, proseNumbers } from '../../../src/data/index';
import type { Enemy, State } from '../../../src/sim/contract/index';
import { minutePlan, profilesByMinute, taughtBodies } from '../../../src/sim/director/index';
import { SWEEP_ROLE, sweepBody } from '../../../src/sim/director/sweep';
import { warningBudget } from '../../../src/sim/enemies/index';
import { besideLine } from '../enemies/driver';
import { makeBed, mine, RIDE_LIMIT_MS } from './driver';
import type { Bed } from './driver';

/** The seed of the ride the lead names (its order of 5:32 AM MT): a seed is no number of the game. */
const RIDE_SEED = 20261202;
const S_PER_MIN = 60;

const placeOf = (e: Enemy): number | undefined => e.ai['place'] as number | undefined;
const holders = (state: State): Enemy[] => mine(state).filter((e) => placeOf(e) !== undefined && e.ai['off'] !== 1);
const elite = (e: Enemy): boolean => e.form === 'elite' || e.form === 'namedElite';

interface Bag { minute: number; lessonUntil: number; lessonRole?: string; lessonTold?: number }
const bagOf = (state: State): Bag => state.director.own as unknown as Bag;

describe('the lesson\'s beat of the first level, in the director\'s own run', () => {
  const bed = makeBed({ seed: RIDE_SEED });
  const data = bed.sim.data;
  const level = data.level(bed.state.meta.start.level);
  const lessons = profilesByMinute(data, level).map((names, minute) => ({ names, minute })).filter((r) => r.names.includes('Lesson')).map((r) => r.minute);
  const minute = lessons.find((m) => minutePlan(data, level, m).lessonBeat)!;
  const role = minutePlan(data, level, minute).slots[0]!.role;
  const beat = bed.sim.ctx.ticks(proseNumber('lesson_beat_s'));
  const budget = warningBudget(bed.state.meta.level.land);

  // The ride, once: to the lesson's minute, then through the beat and a little past it.
  let none = -1;
  let from = -1;
  let minuteBefore = -1;
  let atFrom: Bag | null = null;
  let firstTell = -1;
  let toldAt = -1;
  let toldSeenOn = -1;
  const over: string[] = [];
  let mostOfRole = 0;
  let startsBefore = 0;
  let mostAfter = 0;
  const each = (state: State): void => {
    const bag = bagOf(state);
    const tick = state.clock.tick;
    if (bag.lessonRole === undefined) {
      none = tick;
      minuteBefore = state.clock.minute;
      return;
    }
    if (from < 0) {
      from = tick;
      atFrom = { ...bag };
    }
    const told = bag.lessonTold !== undefined;
    if (told && toldSeenOn < 0) {
      toldSeenOn = tick;
      toldAt = bag.lessonTold!;
    }
    const telling = mine(state).some((e) => e.role === role && !elite(e) && e.act?.state === 'tell');
    if (telling && firstTell < 0) firstTell = tick;
    if (tick >= bag.lessonUntil) return;
    const held = holders(state);
    const ofRole = held.filter((e) => e.role === role && !elite(e)).length;
    mostOfRole = Math.max(mostOfRole, ofRole);
    if (ofRole > 1) over.push(`tick ${tick}: ${ofRole} warnings of ${role}`);
    if (told) mostAfter = Math.max(mostAfter, held.length);
    // Before the first tell a start of another body leaves the kept place free (a place in use when the beat
    // began is never taken back, so the count is of the starts and not of the places).
    else if (ofRole === 0) {
      for (const e of held) {
        if (placeOf(e) !== tick) continue;
        startsBefore += 1;
        if (held.length > budget - 1) over.push(`tick ${tick}: a start of ${e.role} took the last place before the first tell`);
      }
    }
  };
  bed.toWave(minute * S_PER_MIN, each);
  bed.steps(beat + S_PER_MIN, each);

  it('this level has one lesson minute with a beat, and its role is the plan\'s first slot', () => {
    expect(minute).toBeGreaterThan(0);
    expect(role).not.toBe(minutePlan(data, level, 0).slots[0]!.role);
  });

  it('before the lesson\'s minute the bag names no lesson; on the minute\'s first tick it holds the role, the tick and the beat\'s end, and no tell', () => {
    expect(none).toBeGreaterThan(0);
    expect(from).toBe(none + 1);
    expect(minuteBefore).toBe(minute - 1);
    expect(atFrom).not.toBeNull();
    expect(atFrom!.lessonRole).toBe(role);
    expect(atFrom!.lessonUntil).toBe(from + beat);
    expect(atFrom!.lessonTold).toBeUndefined();
    // The beat is the level's one: nothing wrote it anew to the ride's end.
    expect(bagOf(bed.state).lessonUntil).toBe(from + beat);
  });

  it('the first tell of a body of the role in the beat is noted on the director\'s next thought, once', () => {
    expect(firstTell).toBeGreaterThan(from);
    expect(firstTell).toBeLessThan(bagOf(bed.state).lessonUntil);
    // The enemies wrote the tell on tick `firstTell`; the director, which thinks first, saw it a tick on.
    expect(toldSeenOn).toBe(firstTell + 1);
    expect(toldAt).toBe(firstTell + 1);
    expect(bagOf(bed.state).lessonTold).toBe(toldAt);
  });

  it('in the beat: never two warnings of the new role, and before its first tell no start of another body takes the last place', () => {
    expect(over).toEqual([]);
    expect(mostOfRole).toBe(1);
    // The others did start cards in that time, and the land filled once the first tell was seen.
    expect(startsBefore).toBeGreaterThan(0);
    expect(mostAfter).toBe(budget);
  });
});

describe('the note of the first tell', () => {
  /** A bed of the first level at the first tick of its lesson's beat. */
  function atBeat(): { bed: Bed; role: string; minute: number; beat: number } {
    const bed = makeBed({ seed: RIDE_SEED });
    const data = bed.sim.data;
    const level = data.level(bed.state.meta.start.level);
    const minute = profilesByMinute(data, level).findIndex((_, m) => minutePlan(data, level, m).lessonBeat);
    bed.toWave(minute * S_PER_MIN);
    if (bagOf(bed.state).lessonRole === undefined) bed.steps(1);
    return { bed, role: minutePlan(data, level, minute).slots[0]!.role, minute, beat: bed.sim.ctx.ticks(proseNumber('lesson_beat_s')) };
  }

  it('an elite of the new role\'s body in its tell is no lesson tell: nothing is noted', () => {
    const { bed, role, beat } = atBeat();
    const state = bed.state;
    const ctx = bed.sim.ctx;
    const enemies = bed.sim.modules.enemies;
    expect(bagOf(state).lessonRole).toBe(role);
    const body = taughtBodies(bed.sim.data, bed.sim.data.level(state.meta.start.level)).find((b) => b.role === role)!;
    const [least, most] = proseNumbers('cut_in_range_L');
    const d = (least! + most!) / 2;
    const big = enemies.spawn(state, ctx, { body: body.id, form: 'elite', pos: { x: state.rider.pos.x, y: state.rider.pos.y + d }, hpMult: 1, hp: null, slot: -1 });
    expect(big.role).toBe(role);
    let tells = 0;
    bed.steps(beat - 1, (now) => {
      // The field is kept clear of the waves' bodies: only the elite shows a tell, of the place that is not kept.
      for (const e of mine(now)) if (e.id !== big.id) enemies.remove(now, ctx, e.id, 'silent');
      // It is held on its half of the rider's line, in the Cut-in's range: its first cut locks from there. The
      // line of a rider who stands is the way forward, rider.dir (addendum 036, rule 6; the enemies' driver).
      if (big.act === undefined) {
        big.pos = besideLine(now.rider, big.ai['side'] as number, d);
        big.prev = { x: big.pos.x, y: big.pos.y };
      }
      if (!big.gone && big.act?.state === 'tell') tells += 1;
    });
    expect(tells).toBeGreaterThan(0);
    expect(bagOf(state).lessonTold).toBeUndefined();
  }, RIDE_LIMIT_MS);

  it('a beat that begins anew holds no note of the beat before', () => {
    const { bed, minute, beat } = atBeat();
    const state = bed.state;
    let left = beat;
    while (bagOf(state).lessonTold === undefined && left-- > 0) bed.steps(1);
    expect(bagOf(state).lessonTold).toBeDefined();
    const until = bagOf(state).lessonUntil;
    // The director begins a beat where its minute's count is behind the clock's and the minute is a lesson's:
    // its own count set back a minute makes it begin this one again.
    expect(state.clock.minute).toBe(minute);
    bagOf(state).minute = minute - 1;
    bed.steps(1);
    expect(bagOf(state).lessonUntil).toBe(state.clock.tick + beat);
    expect(bagOf(state).lessonUntil).toBeGreaterThan(until);
    expect(bagOf(state).lessonTold).toBeUndefined();
  }, RIDE_LIMIT_MS);
});

describe('the event-only lesson (l.648)', () => {
  const bed0 = makeBed();
  const data = bed0.sim.data;
  type LevelId = Parameters<typeof data.level>[0];
  const levels = data.tables.rosters.flatMap((land) => {
    const out = [];
    for (let n = 1; ; n++) {
      try {
        out.push(data.level(`${land.code}.${n}` as LevelId));
      } catch {
        break;
      }
    }
    return out;
  });
  const level = levels.find((l) => sweepBody(data, l)?.first === true)!;
  const body = sweepBody(data, level)!;

  it('the first sweep of the level that first meets the flock begins a beat of the flock\'s role', () => {
    const bed: Bed = makeBed({ start: { level: `${level.landCode}.${level.level}` as LevelId } });
    let formed = -1;
    let bag: Bag | null = null;
    bed.toWave(data.number('ev_stampede_first_s') + data.number('ev_stampede_warn_s'), (state) => {
      for (const e of mine(state)) if (e.form === 'regular') bed.sim.modules.enemies.remove(state, bed.sim.ctx, e.id, 'silent');
      if (formed < 0 && mine(state).some((e) => e.body === body.id)) {
        formed = state.clock.tick;
        bag = { ...bagOf(state) };
      }
    });
    expect(formed).toBeGreaterThan(0);
    expect(bag).not.toBeNull();
    expect(bag!.lessonRole).toBe(SWEEP_ROLE);
    expect(bag!.lessonTold).toBeUndefined();
    expect(bag!.lessonUntil - formed).toBe(bed.sim.ctx.ticks(proseNumber('lesson_beat_s')));
  }, RIDE_LIMIT_MS);
});
