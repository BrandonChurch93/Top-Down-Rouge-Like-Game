// The minute's shares on a tick (game-plan/ENEMIES-behaviours.md l.645 to l.648, l.658, l.661, l.666, l.668;
// game-plan/BALANCE.md l.328): a slot at nought while a lesson's beat runs, while an event takes it, in the
// row's last quiet seconds; the gold runner's event and its event-only lesson. Every number is read from the
// data or from the plan of the minute; none is typed.
import { describe, expect, it } from 'vitest';
import { levels, minuteRows } from '../../../src/data/index';
import type { MinuteRow } from '../../../src/data/index';
import { levelId, makeFixture } from '../../../src/sim/contract/index';
import type { LevelData, SimEvent } from '../../../src/sim/contract/index';
import {
  GOLD_EVENT, LESSON_COMPANION, LIVE_NONE, goldLessonLevel, goldRunner, goldTimesS, lessonBeatS, liveNow, liveShares, minutePlan, mixOf, newRoles, quietAt,
  rowsOfLevel, taughtBodies, walledLevel,
} from '../../../src/sim/director/index';
import type { LiveNow, MinutePlan } from '../../../src/sim/director/index';
import { SWEEP_ROLE, sweepBody } from '../../../src/sim/director/sweep';
import { RIDE_LIMIT_MS, makeBed, mine } from './driver';

const { data } = makeFixture();
const S_PER_MIN = 60;
const all: LevelData[] = levels.flatMap((land) => land.levels.map((l) => data.level(levelId({ land: land.number, level: l.level }))));
const live = (over: Partial<LiveNow>): LiveNow => ({ ...LIVE_NONE, ...over });
/** Every minute of every level with its plan, where the plan holds a row. */
const minutes: { level: LevelData; minute: number; plan: MinutePlan; row: MinuteRow }[] = all.flatMap((level) =>
  rowsOfLevel(level).map((row) => ({ level, minute: row.startS / S_PER_MIN, plan: minutePlan(data, level, row.startS / S_PER_MIN), row })));
const sum = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0);
/** The shares of `plan` with the slots of `gone` at nought and the rest scaled to one, each by its own weight. */
function without(plan: MinutePlan, gone: (i: number) => boolean): number[] {
  const kept = plan.slots.map((s, i) => (gone(i) ? 0 : s.share));
  const total = sum(kept);
  return kept.map((w) => (total > 0 ? w / total : 0));
}
function near(got: readonly number[], want: readonly number[], what: string): void {
  expect(got.length, what).toBe(want.length);
  got.forEach((g, i) => expect(g, `${what}, slot ${i}`).toBeCloseTo(want[i]!));
}

describe('the shares of a tick (l.647)', () => {
  it('with nothing on the field that a row asks about, are the plan\'s own in every minute of every level', () => {
    for (const m of minutes) expect(liveShares(m.plan, LIVE_NONE)).toEqual(m.plan.slots.map((s) => s.share));
  });

  it('l.658: a slot written "after the lesson beat" sends nothing while a lesson\'s beat runs, and the others keep their own weights', () => {
    const held = minutes.filter((m) => m.plan.slots.some((s) => m.row.slots[s.nth - 1]!.afterLessonBeat));
    expect(held.length).toBeGreaterThan(0);
    for (const m of held) {
      const what = `${m.level.id} minute ${m.minute}`;
      const flagged = (i: number): boolean => m.row.slots[m.plan.slots[i]!.nth - 1]!.afterLessonBeat;
      const got = liveShares(m.plan, live({ lessonBeat: true }));
      near(got, without(m.plan, flagged), what);
      expect(got.some((w, i) => flagged(i) && w === 0), what).toBe(true);
      expect(sum(got), what).toBeCloseTo(1);
    }
    // No other slot of any minute is touched by a beat alone.
    for (const m of minutes.filter((x) => !held.includes(x))) expect(liveShares(m.plan, live({ lessonBeat: true }))).toEqual(m.plan.slots.map((s) => s.share));
  });

  it('l.661: a gold runner on the field takes the last occupied slot that is not the Swarmer\'s, in the rows that say so and in no other', () => {
    const rows = minutes.filter((m) => m.row.event?.kind === 'gold' && m.plan.slots.some((s) => s.role !== LESSON_COMPANION));
    expect(rows.length).toBeGreaterThan(0);
    for (const m of rows) {
      const what = `${m.level.id} minute ${m.minute}`;
      let last = -1;
      m.plan.slots.forEach((s, i) => {
        if (s.role !== LESSON_COMPANION) last = i;
      });
      const got = liveShares(m.plan, live({ gold: true }));
      expect(got[last], what).toBe(0);
      near(got, without(m.plan, (i) => i === last), what);
      // A scripted event in play is no gold event.
      expect(liveShares(m.plan, live({ scripted: true })), what).toEqual(m.plan.slots.map((s) => s.share));
    }
    for (const m of minutes.filter((x) => x.row.event?.kind !== 'gold')) expect(liveShares(m.plan, live({ gold: true }))).toEqual(m.plan.slots.map((s) => s.share));
  });

  it('l.661: the slot a gold runner takes is never the Swarmer\'s, though the Swarmer\'s be the last', () => {
    const m = minutes.find((x) => x.row.event?.kind === 'gold' && x.plan.slots.some((s) => s.role !== LESSON_COMPANION))!;
    // The same minute with a Swarmer's slot after its last (a plan made here: no row of the data ends so).
    const plan: MinutePlan = { ...m.plan, slots: [...m.plan.slots, { ...m.plan.slots[0]!, role: LESSON_COMPANION, nth: m.plan.slots.length + 1 }] };
    let last = -1;
    plan.slots.forEach((s, i) => {
      if (s.role !== LESSON_COMPANION) last = i;
    });
    const got = liveShares(plan, live({ gold: true }));
    expect(last).toBeLessThan(plan.slots.length - 1);
    expect(got[last]).toBe(0);
    expect(got[plan.slots.length - 1]).toBeGreaterThan(0);
  });

  it('l.661, l.666: a scripted event in play takes the slot of the row\'s number, in the rows that say so and in no other', () => {
    const rows = minutes.filter((m) => m.row.event?.kind === 'scripted');
    expect(rows.length).toBeGreaterThan(0);
    let taken = 0;
    for (const m of rows) {
      const what = `${m.level.id} minute ${m.minute}`;
      const at = m.plan.slots.findIndex((s) => s.nth === m.row.event!.slot);
      const got = liveShares(m.plan, live({ scripted: true }));
      near(got, without(m.plan, (i) => i === at), what);
      if (at >= 0) {
        taken += 1;
        expect(got[at], what).toBe(0);
      }
      expect(liveShares(m.plan, live({ gold: true })), what).toEqual(m.plan.slots.map((s) => s.share));
    }
    expect(taken).toBeGreaterThan(0);
    for (const m of minutes.filter((x) => x.row.event?.kind !== 'scripted')) expect(liveShares(m.plan, live({ scripted: true }))).toEqual(m.plan.slots.map((s) => s.share));
  });

  it('l.647: a later slot does not slide into an earlier weight: each slot left keeps its share of the others', () => {
    let seen = 0;
    for (const m of minutes) {
      if (m.row.event === null) continue;
      const got = liveShares(m.plan, live({ gold: true, scripted: true }));
      const left = got.map((w, i) => (w > 0 ? i : -1)).filter((i) => i >= 0);
      for (const a of left) for (const b of left) {
        expect(got[a]! * m.plan.slots[b]!.share, `${m.level.id} minute ${m.minute}`).toBeCloseTo(got[b]! * m.plan.slots[a]!.share);
        seen += 1;
      }
    }
    expect(seen).toBeGreaterThan(0);
  });

  it('l.647: with no slot left every share is nought (the pause)', () => {
    const m = minutes.find((x) => x.row.event?.kind === 'scripted' && x.plan.slots.some((s) => s.nth === x.row.event!.slot))!;
    const only: MinutePlan = { ...m.plan, slots: m.plan.slots.filter((s) => s.nth === m.row.event!.slot).map((s) => ({ ...s, share: sum(m.plan.slots.map((x) => x.share)) })) };
    expect(liveShares(only, LIVE_NONE)).toEqual(only.slots.map((s) => s.share));
    expect(liveShares(only, live({ scripted: true }))).toEqual(only.slots.map(() => 0));
  });

  it('l.648: in an event-only lesson\'s beat only the Swarmer\'s slot sends; with no such slot nothing does', () => {
    let mixed = 0;
    for (const m of minutes) {
      const what = `${m.level.id} minute ${m.minute}`;
      const got = liveShares(m.plan, live({ lessonBeat: true, eventLesson: true }));
      const companion = m.plan.slots.findIndex((s) => s.role === LESSON_COMPANION);
      got.forEach((w, i) => {
        if (i !== companion) expect(w, `${what}, slot ${i}`).toBe(0);
      });
      // The Swarmer's slot holds the whole of the minute's shares, or there is none and nothing is sent.
      expect(sum(got), what).toBeCloseTo(companion >= 0 ? sum(m.plan.slots.map((s) => s.share)) : 0);
      if (m.plan.slots.length > 1) mixed += 1;
    }
    expect(mixed).toBeGreaterThan(0);
    // A slot's own lesson (no event's) leaves its row as written: the new role and the Swarmer.
    const lesson = minutes.find((m) => m.plan.lessonRole !== null)!;
    expect(liveShares(lesson.plan, live({ lessonBeat: true }))).toEqual(lesson.plan.slots.map((s) => s.share));
  });

  it('l.668: in the row\'s quiet seconds every share is nought', () => {
    for (const m of minutes) expect(liveShares(m.plan, live({ quiet: true }))).toEqual(m.plan.slots.map(() => 0));
  });

  it('l.647: the mix is another word when a slot stops or starts sending, and the same word when only the weights move', () => {
    const m = minutes.find((x) => x.row.event?.kind === 'scripted' && x.plan.slots.some((s) => s.nth === x.row.event!.slot))!;
    const plain = liveShares(m.plan, LIVE_NONE);
    expect(mixOf(liveShares(m.plan, live({ scripted: true })))).not.toBe(mixOf(plain));
    expect(mixOf(plain.map((w) => w / plain.length))).toBe(mixOf(plain));
  });
});

describe('the row\'s last quiet seconds (l.668)', () => {
  const quiet = [...minuteRows('run'), ...minuteRows('lord')].filter((r) => r.quietLastS !== null);

  it('the plan writes them on a row', () => {
    expect(quiet.length).toBeGreaterThan(0);
  });

  it('run from the row\'s end less its seconds to its end, on the levels of the row, and at no other second of any level', () => {
    for (const level of all) {
      const rows = rowsOfLevel(level);
      rows.forEach((row, i) => {
        const next = rows[i + 1];
        const what = `${level.id} row ${row.startS}`;
        expect(quietAt(level, row.startS), what).toBe(false);
        if (!next) return;
        // The row's middle second, and its last whole second.
        expect(quietAt(level, (row.startS + next.startS) / 2), what).toBe(false);
        // Its last tick, and for a row that writes the seconds their first tick and the tick before it.
        const tickS = 1 / data.stepHz;
        expect(quietAt(level, next.startS - tickS), what).toBe(row.quietLastS !== null);
        if (row.quietLastS === null) return;
        expect(quietAt(level, next.startS - row.quietLastS), what).toBe(true);
        expect(quietAt(level, next.startS - row.quietLastS - tickS), what).toBe(false);
      });
    }
    expect(all.some((level) => rowsOfLevel(level).some((r) => r.quietLastS !== null))).toBe(true);
  });
});

describe('what the director reads of the field for the shares (liveNow)', () => {
  const lord = all.find((l) => rowsOfLevel(l).some((r) => r.quietLastS !== null))!;
  /** A bed of the level with a body of the waves on the field. */
  function bedOf(level: LevelData): ReturnType<typeof makeBed> {
    const bed = makeBed({ start: { level: level.id } });
    let left = bed.sim.ctx.ticks(S_PER_MIN);
    while (mine(bed.state).length === 0 && left-- > 0) bed.steps(1);
    return bed;
  }
  const bagOf = (bed: ReturnType<typeof makeBed>): Record<string, unknown> => bed.state.director.own as Record<string, unknown>;

  it('with a body of the waves alone on the field: nothing', () => {
    const bed = bedOf(lord);
    expect(mine(bed.state).length).toBeGreaterThan(0);
    expect(liveNow(bed.state, bed.sim.ctx, lord)).toEqual(LIVE_NONE);
  });

  it('a lesson\'s beat runs until its tick, and is an event-only lesson\'s only when the beat was begun so', () => {
    const bed = bedOf(lord);
    const bag = bagOf(bed);
    const until = bed.state.clock.tick + bed.sim.ctx.ticks(lessonBeatS());
    bag['lessonUntil'] = until;
    expect(liveNow(bed.state, bed.sim.ctx, lord)).toEqual({ ...LIVE_NONE, lessonBeat: true });
    bag['eventBeatUntil'] = until;
    expect(liveNow(bed.state, bed.sim.ctx, lord)).toEqual({ ...LIVE_NONE, lessonBeat: true, eventLesson: true });
    bag['lessonUntil'] = bed.state.clock.tick;
    bag['eventBeatUntil'] = bed.state.clock.tick;
    expect(liveNow(bed.state, bed.sim.ctx, lord)).toEqual(LIVE_NONE);
  });

  it('the gold runner is on the field while the body the event sent lives', () => {
    const bed = bedOf(lord);
    const e = mine(bed.state)[0]!;
    bagOf(bed)['gold'] = { sent: 0, id: e.id };
    expect(liveNow(bed.state, bed.sim.ctx, lord)).toEqual({ ...LIVE_NONE, gold: true });
    e.gone = true;
    expect(liveNow(bed.state, bed.sim.ctx, lord).gold).toBe(false);
  });

  it('an event is in play while a warning of one runs, or a body of the form `event` lives', () => {
    const bed = bedOf(lord);
    (bagOf(bed)['pending'] as unknown[]).push({});
    expect(liveNow(bed.state, bed.sim.ctx, lord)).toEqual({ ...LIVE_NONE, scripted: true });
    (bagOf(bed)['pending'] as unknown[]).pop();
    expect(liveNow(bed.state, bed.sim.ctx, lord)).toEqual(LIVE_NONE);
    mine(bed.state)[0]!.form = 'event';
    expect(liveNow(bed.state, bed.sim.ctx, lord)).toEqual({ ...LIVE_NONE, scripted: true });
  });

  it('the quiet seconds are the wave clock\'s (l.668)', () => {
    const bed = bedOf(lord);
    const rows = rowsOfLevel(lord);
    const at = rows.findIndex((r) => r.quietLastS !== null);
    const from = bed.sim.ctx.ticks(rows[at + 1]!.startS - rows[at]!.quietLastS!);
    bed.state.clock.wave = from;
    expect(liveNow(bed.state, bed.sim.ctx, lord)).toEqual({ ...LIVE_NONE, quiet: true });
    bed.state.clock.wave = from - 1;
    expect(liveNow(bed.state, bed.sim.ctx, lord)).toEqual(LIVE_NONE);
  });

  it('l.668, BALANCE.md l.330: the quiet seconds end on a fight\'s second and lie inside the seconds before a fight in which no event starts', () => {
    for (const level of all) {
      const rows = rowsOfLevel(level);
      rows.forEach((row, i) => {
        if (row.quietLastS === null) return;
        expect(level.fights.some((f) => f.atS === rows[i + 1]!.startS), level.id).toBe(true);
        expect(row.quietLastS, level.id).toBeLessThanOrEqual(data.number('ev_boss_clear_s'));
      });
    }
  });
});

describe('the gold runner\'s event (BALANCE.md l.328; l.648), in the director\'s own run', () => {
  // The manager's reading (BUILD-40 point 3; the lead's word (b) of Dec 4, 2026, 12:18 AM MT): the beat is held
  // at his first gold time on the first level that sends him, the first from his first meeting whose map lays
  // no wall; a level after it that sends him holds none.
  const met = all.find((l) => {
    const runner = goldRunner(data, l);
    return runner !== null && newRoles(data, l).includes(taughtBodies(data, l).find((b) => b.id === runner.id)!.role);
  })!;
  const first = all.find((l) => l.landCode === met.landCode && l.level === goldLessonLevel(data, met.landCode))!;
  const later = all.find((l) => l.landCode === first.landCode && l.level > first.level && !walledLevel(l.level))!;

  interface Ride { end: Record<string, unknown>; counts: { before: number; at: number; cameNow: number } | null; beatTicks: number; spawned: { tick: number; wave: number; body: string; form: string }[]; started: { wave: number; kind: string }[]; bag: Record<string, unknown> | null; beat: string[] }
  /** A level ridden from its start to the end of the beat after its first gold time; the ordinary bodies are taken off as they come, so the field stays thin. */
  function ride(level: LevelData): Ride {
    const bed = makeBed({ start: { level: level.id } });
    const runner = goldRunner(data, level)!;
    const out: Ride = { end: {}, counts: null, beatTicks: bed.sim.ctx.ticks(lessonBeatS()), spawned: [], started: [], bag: null, beat: [] };
    let until = -1;
    let counted = 0;
    const countsOf = (own: unknown): number => sum((own as { arrivals: number[] }).arrivals);
    bed.toWave(goldTimesS(level)[0]! + lessonBeatS() * 2, (state, sent: SimEvent[]) => {
      for (const ev of sent) {
        if (ev.type === 'enemySpawned') {
          out.spawned.push({ tick: state.clock.tick, wave: state.clock.wave, body: ev.body, form: ev.form });
          if (until >= 0 && state.clock.tick < until && ev.body !== runner.id && ev.form === 'regular') out.beat.push(ev.body);
        }
        if (ev.type === 'eventStarted') out.started.push({ wave: state.clock.wave, kind: ev.kind });
      }
      if (out.bag === null && mine(state).some((e) => e.body === runner.id)) {
        out.bag = { ...(state.director.own as Record<string, unknown>) };
        const cameNow = sent.filter((ev) => ev.type === 'enemySpawned' && ev.form === 'regular' && ev.body !== runner.id).length;
        out.counts = { before: counted, at: countsOf(state.director.own), cameNow };
        until = typeof out.bag['eventBeatUntil'] === 'number' ? out.bag['eventBeatUntil'] : -1;
      }
      counted = countsOf(state.director.own);
      for (const e of mine(state)) if (e.form === 'regular' && e.body !== runner.id) bed.sim.modules.enemies.remove(state, bed.sim.ctx, e.id, 'silent');
    });
    out.end = { ...(bed.state.director.own as Record<string, unknown>) };
    return out;
  }

  it('the plan gives a level that first meets a gold runner, the first level that sends him, and one after it that does', () => {
    expect(met).toBeDefined();
    expect(first).toBeDefined();
    expect(first.level).toBeGreaterThanOrEqual(met.level);
    expect(walledLevel(first.level)).toBe(false);
    for (let n = met.level; n < first.level; n++) expect(walledLevel(n), `level ${n}`).toBe(true);
    expect(later).toBeDefined();
    expect(goldTimesS(first).length).toBeGreaterThan(0);
  });

  describe('on the first level that sends it', () => {
    let r: Ride;
    it('rides', () => {
      r = ride(first);
      expect(r.spawned.length).toBeGreaterThan(0);
    }, RIDE_LIMIT_MS);

    it('one runner comes, alone, on or after the level\'s first gold time and not before, and the event is said once', () => {
      const runner = goldRunner(data, first)!;
      const came = r.spawned.filter((s) => s.body === runner.id);
      expect(came.length).toBe(1);
      expect(came[0]!.wave).toBeGreaterThanOrEqual(goldTimesS(first)[0]! * data.stepHz);
      expect(r.started.filter((s) => s.kind === GOLD_EVENT).length).toBe(1);
    });

    it('its coming begins an event-only lesson\'s beat of its role (l.648)', () => {
      const runner = goldRunner(data, first)!;
      const role = taughtBodies(data, first).find((b) => b.id === runner.id)!.role;
      const came = r.spawned.find((s) => s.body === runner.id)!;
      expect(r.bag).not.toBeNull();
      expect(r.bag!['lessonRole']).toBe(role);
      expect(r.bag!['eventBeatUntil']).toBe(r.bag!['lessonUntil']);
      expect((r.bag!['lessonUntil'] as number) - came.tick).toBe(r.beatTicks);
      // The gap between two events is counted from its coming (BALANCE.md l.330).
      expect(r.bag!['lastEvent']).toBe(came.wave);
    });

    it('the slots\' counts start anew on the tick the mix changes (l.647, "Reset counts ... when the eligible mix changes")', () => {
      expect(r.counts).not.toBeNull();
      expect(r.counts!.before).toBeGreaterThan(r.counts!.cameNow);
      expect(r.counts!.at).toBe(r.counts!.cameNow);
    });

    it('the bag holds the word of the mix while a slot is at nought, and none once every slot sends again', () => {
      expect(typeof r.bag!['mix']).toBe('string');
      expect(r.bag!['mix']).not.toBe(mixOf(minutePlan(data, first, Math.floor(goldTimesS(first)[0]! / S_PER_MIN)).slots.map((s) => s.share)));
      expect('mix' in r.end).toBe(false);
    });

    it('in that beat every ordinary arrival is the Swarmer\'s body (l.648, "only familiar Swarmer pressure")', () => {
      const swarmer = taughtBodies(data, first).find((b) => b.role === LESSON_COMPANION)!;
      expect(r.beat.length).toBeGreaterThan(0);
      expect(r.beat.every((body) => body === swarmer.id)).toBe(true);
    });
  });

  describe('what holds a runner back, on a bed whose wave clock is set by hand', () => {
    /** A bed of the level after the first, a body of the waves on its field, its wave clock set to `waveS`. */
    function at(level: LevelData, waveS: number): { bed: ReturnType<typeof makeBed>; bag: Record<string, unknown>; came: () => number } {
      const bed = makeBed({ start: { level: level.id } });
      let left = bed.sim.ctx.ticks(S_PER_MIN);
      while (mine(bed.state).length === 0 && left-- > 0) bed.steps(1);
      bed.state.clock.wave = bed.sim.ctx.ticks(waveS);
      const runner = goldRunner(data, level)!;
      const bag = bed.state.director.own as Record<string, unknown>;
      // No other event is due in the test: each kind's next time is the level's end.
      const next = bag['next'] as Record<string, number>;
      for (const kind of Object.keys(next)) next[kind] = level.lengthS;
      return { bed, bag, came: () => bed.events.filter((ev) => ev.type === 'enemySpawned' && ev.body === runner.id).length };
    }
    /** A second of the bed's steps. */
    const second = (bed: ReturnType<typeof makeBed>): void => bed.steps(bed.sim.ctx.ticks(S_PER_MIN / S_PER_MIN));

    it('the runner before it, while it is on the field (BALANCE.md l.328, one runner)', () => {
      const t = at(later, goldTimesS(later)[0]!);
      const other = mine(t.bed.state)[0]!;
      t.bag['gold'] = { sent: 0, id: other.id };
      second(t.bed);
      expect(t.came()).toBe(0);
      t.bed.sim.modules.enemies.remove(t.bed.state, t.bed.sim.ctx, other.id, 'silent');
      second(t.bed);
      expect(t.came()).toBeGreaterThan(0);
    }, RIDE_LIMIT_MS);

    it('an event that started less than the gap ago (BALANCE.md l.330, `ev_min_gap_s`)', () => {
      const t = at(later, goldTimesS(later)[0]!);
      t.bag['lastEvent'] = t.bed.state.clock.wave;
      second(t.bed);
      expect(t.came()).toBe(0);
      t.bag['lastEvent'] = t.bed.state.clock.wave - t.bed.sim.ctx.ticks(data.number('ev_min_gap_s'));
      second(t.bed);
      expect(t.came()).toBeGreaterThan(0);
    }, RIDE_LIMIT_MS);

    it('a fight\'s warning nearer than the clear seconds (BALANCE.md l.330, `ev_boss_clear_s`)', () => {
      const fight = later.fights.find((f) => f.atS > goldTimesS(later)[0]!)!;
      const t = at(later, fight.atS - data.number('ev_boss_clear_s') / 2);
      t.bag['lastEvent'] = -1;
      second(t.bed);
      expect(t.came()).toBe(0);
    }, RIDE_LIMIT_MS);

    it('a later runner of the first level is no new lesson (l.648, "Subsequent encounters ... not a new level lesson")', () => {
      const times = goldTimesS(first);
      const t = at(first, times[times.length - 1]!);
      t.bag['gold'] = { sent: times.length - 1, id: -1 };
      t.bag['lastEvent'] = -1;
      second(t.bed);
      expect(t.came()).toBeGreaterThan(0);
      expect(t.bag['eventBeatUntil']).toBeUndefined();
      expect(times.length).toBeGreaterThan(1);
    }, RIDE_LIMIT_MS);

    it('at the cap a body of the waves leaves for it: the field holds no body more than the cap', () => {
      const t = at(later, goldTimesS(later)[0]!);
      t.bag['lastEvent'] = -1;
      const cap = mine(t.bed.state).length;
      t.bed.state.meta.capRow = { ...t.bed.state.meta.capRow, ordinary: cap };
      let most = 0;
      t.bed.steps(t.bed.sim.ctx.ticks(S_PER_MIN / S_PER_MIN), (state) => {
        most = Math.max(most, mine(state).length);
      });
      expect(t.came()).toBeGreaterThan(0);
      expect(most).toBe(cap);
    }, RIDE_LIMIT_MS);
  });

  describe('a level no clause of the rows touches', () => {
    it('keeps the director\'s bag as it was: no word of the mix on the first level\'s first minute and a half (the stored rides\' hash holds the bag)', () => {
      const bed = makeBed();
      const keys = new Set<string>();
      bed.toWave(S_PER_MIN + S_PER_MIN / 2, (state) => {
        for (const key of Object.keys(state.director.own as Record<string, unknown>)) keys.add(key);
      });
      expect(keys.size).toBeGreaterThan(0);
      for (const key of ['mix', 'gold', 'eventBeatUntil']) expect(keys.has(key), key).toBe(false);
    }, RIDE_LIMIT_MS);
  });

  describe('the pause (l.647, "If no slot remains, pause ordinary arrivals until a legal slot opens")', () => {
    it('no body of the waves arrives while every share is nought, and they arrive again after', () => {
      const lord = all.find((l) => rowsOfLevel(l).some((r) => r.quietLastS !== null))!;
      const rows = rowsOfLevel(lord);
      const row = rows.findIndex((r) => r.quietLastS !== null);
      const quietS = rows[row]!.quietLastS!;
      const bed = makeBed({ start: { level: lord.id } });
      const next = (bed.state.director.own as { next: Record<string, number> }).next;
      for (const kind of Object.keys(next)) next[kind] = lord.lengthS;
      /** The ordinary arrivals of the seconds that end one tick before `endS` of the wave clock. */
      const arrivals = (endS: number): number => {
        bed.state.clock.wave = bed.sim.ctx.ticks(endS - quietS);
        const from = bed.events.length;
        bed.steps(bed.sim.ctx.ticks(quietS) - 1);
        return bed.events.slice(from).filter((ev) => ev.type === 'enemySpawned' && ev.form === 'regular').length;
      };
      const end = rows[row + 1]!.startS;
      expect(arrivals(end - quietS)).toBeGreaterThan(0);
      expect(arrivals(end)).toBe(0);
      expect(arrivals(end - quietS)).toBeGreaterThan(0);
    }, RIDE_LIMIT_MS);
  });

  describe('the flock\'s lesson (l.648, "Crow Sweep on LA1 level 5 ... use their first eligible formation")', () => {
    it('the first sweep of the level that first meets the flock begins an event-only lesson\'s beat', () => {
      const level = all.find((l) => sweepBody(data, l)?.first === true)!;
      const body = sweepBody(data, level)!;
      const bed = makeBed({ start: { level: level.id } });
      let bag: Record<string, unknown> | null = null;
      bed.toWave(data.number('ev_stampede_first_s') + data.number('ev_stampede_warn_s'), (state) => {
        for (const e of mine(state)) if (e.form === 'regular') bed.sim.modules.enemies.remove(state, bed.sim.ctx, e.id, 'silent');
        if (bag === null && mine(state).some((e) => e.body === body.id)) bag = { ...(state.director.own as Record<string, unknown>) };
      });
      expect(bag).not.toBeNull();
      expect(bag!['lessonRole']).toBe(SWEEP_ROLE);
      expect(typeof bag!['lessonUntil']).toBe('number');
      expect(bag!['eventBeatUntil']).toBe(bag!['lessonUntil']);
    }, RIDE_LIMIT_MS);
  });

  describe('on a level after it that sends it', () => {
    let r: Ride;
    it('rides', () => {
      r = ride(later);
      expect(r.spawned.length).toBeGreaterThan(0);
    }, RIDE_LIMIT_MS);

    it('the runner comes at the first gold time with no lesson of its own (l.648, "not a new level lesson")', () => {
      const runner = goldRunner(data, later)!;
      expect(r.spawned.filter((s) => s.body === runner.id).length).toBe(1);
      expect(r.bag).not.toBeNull();
      expect(r.bag!['eventBeatUntil']).toBeUndefined();
      expect(r.bag!['lessonRole']).not.toBe(taughtBodies(data, later).find((b) => b.id === runner.id)!.role);
    });

    it('its coming changes no mix in a row that names no gold event: the counts run on; in a row that names one they start anew (l.661)', () => {
      expect(r.counts).not.toBeNull();
      const came = r.spawned.find((s) => s.body === goldRunner(data, later)!.id)!;
      // The row of the minute he came in, by the plan's own rows of this level.
      const row = rowsOfLevel(later).filter((x) => x.startS * data.stepHz <= came.wave).sort((a, b) => b.startS - a.startS)[0]!;
      const takes = row.event?.kind === 'gold' && minutePlan(data, later, row.startS / S_PER_MIN).slots.some((s) => s.role !== LESSON_COMPANION);
      // A minute's first tick starts the counts anew by itself (l.647, "Reset counts at a minute change").
      const anew = takes || came.wave === row.startS * data.stepHz;
      expect(r.counts!.at).toBe(anew ? r.counts!.cameNow : r.counts!.before + r.counts!.cameNow);
    });
  });
});
