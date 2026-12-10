// The event-only flock's role place (game-plan/ENEMIES-behaviours.md l.649: "An event-only flock or fleeing
// loot target takes one role place while active"; l.647: "zero any slot a scripted event replaces and
// renormalize the remaining shares without sliding a later slot into an earlier weight"; l.645: "Previously
// living bodies retain their scripts"), as the lead ruled it on Dec 4, 2026, 8:57 PM MT (the mapper's row
// O1100, question 2): "While it is active in a minute whose slots already fill the blocks count it REPLACES
// a slot ...: the rows optional slot if it has one, else its last slot that is no lesson slot; never the
// first slot unless it is the only one. That slot is zero for the events active time, the shares are made
// anew by l.647 without sliding a later slot into an earlier weight, living bodies keep their scripts
// (l.645), and the slot returns when the event ends". Every number is read from the data or from the plan
// of the minute; none is typed.
import { describe, expect, it } from 'vitest';
import { levels, roleCaps } from '../../../src/data/index';
import { levelId, makeFixture } from '../../../src/sim/contract/index';
import type { LevelData } from '../../../src/sim/contract/index';
import { LIVE_NONE, liveNow, liveShares, minutePlan, minuteRule, rowsOfLevel } from '../../../src/sim/director/index';
import type { LiveNow, MinutePlan } from '../../../src/sim/director/index';
import { SWEEP_ROLE, sweepBody } from '../../../src/sim/director/sweep';
import { RIDE_LIMIT_MS, makeBed, mine } from './driver';

const { data } = makeFixture();
const S_PER_MIN = 60;
const caps = roleCaps();
const all: LevelData[] = levels.flatMap((land) => land.levels.map((l) => data.level(levelId({ land: land.number, level: l.level }))));
const minutes: { level: LevelData; minute: number; plan: MinutePlan }[] = all.flatMap((level) =>
  rowsOfLevel(level).map((row) => ({ level, minute: row.startS / S_PER_MIN, plan: minutePlan(data, level, row.startS / S_PER_MIN) })));
const live = (over: Partial<LiveNow>): LiveNow => ({ ...LIVE_NONE, ...over });
const FLOCK = live({ scripted: true, flock: true });
const capOf = (level: LevelData): number => (caps.capstoneLevels.from <= level.level && level.level <= caps.capstoneLevels.to ? caps.capstoneBlockRoles : caps.ordinaryBlockRoles);
const where = (m: { level: LevelData; minute: number }): string => `${m.level.landCode} level ${m.level.level}, minute ${m.minute}`;
const sum = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0);
/** The digits two shares are held equal to: a length of the test's sight, no number of the game. */
const CLOSE = 12;
/** The minute's slots fill the block's count: with the flock's place they would pass it. */
const full = (plan: MinutePlan, level: LevelData): boolean => plan.slots.length + caps.eventRolePlaces > capOf(level);
/** The slot of `plan.slots` the row writes as optional, the last of them, or -1. */
const optionalOf = (plan: MinutePlan): number => plan.slots.reduce((last, s, i) => (plan.row!.slots[s.nth - 1]!.optional ? i : last), -1);
/** The plan with the row's slots rewritten, a slot of the row a slot of the plan (`nth`). */
function rewritten(plan: MinutePlan, slot: (nth: number) => Partial<NonNullable<MinutePlan['row']>['slots'][number]>): MinutePlan {
  const row = plan.row!;
  return { ...plan, row: { ...row, slots: row.slots.map((s, i) => ({ ...s, ...slot(i + 1) })) } };
}
/** A slot the row writes as a lesson's, by the rule's own first name of one. */
const LESSON = { alternatives: [{ role: minuteRule().lessons[0]!, known: false }] } as Partial<NonNullable<MinutePlan['row']>['slots'][number]>;
/** A full minute of the game, the fullest of them: the bed of the made-up rows below. */
const fullest = minutes.filter((m) => full(m.plan, m.level)).sort((a, b) => b.plan.slots.length - a.plan.slots.length)[0]!;

describe('the flock\'s role place (ENEMIES-behaviours.md l.649, l.647; the lead\'s ruling of Dec 4, 2026, 8:57 PM MT)', () => {
  it('the plan of a minute holds its block\'s count (l.649: three in an ordinary block, four in a capstone level\'s)', () => {
    for (const m of minutes) expect(m.plan.roleCap, where(m)).toBe(capOf(m.level));
  }, RIDE_LIMIT_MS);

  it('"in a minute whose slots already fill the blocks count it REPLACES a slot ...: the rows optional slot if it has one": that slot sends nothing while the flock is active', () => {
    const rows = minutes.filter((m) => full(m.plan, m.level) && optionalOf(m.plan) >= 0);
    expect(rows.length).toBeGreaterThan(0);
    for (const m of rows) {
      const got = liveShares(m.plan, FLOCK);
      const at = optionalOf(m.plan);
      expect(got[at], where(m)).toBe(0);
      expect(got.filter((w) => w === 0).length, where(m)).toBe(1);
    }
  }, RIDE_LIMIT_MS);

  it('in a minute whose slots do not fill the block\'s count the flock takes no slot: the shares are the plan\'s own', () => {
    const rows = minutes.filter((m) => !full(m.plan, m.level) && m.plan.row?.event?.kind !== 'scripted');
    expect(rows.length).toBeGreaterThan(0);
    for (const m of rows) expect(liveShares(m.plan, FLOCK), where(m)).toEqual(m.plan.slots.map((s) => s.share));
  }, RIDE_LIMIT_MS);

  it('"else its last slot that is no lesson slot": a full row with no optional slot gives its last slot', () => {
    const plain = rewritten(fullest.plan, () => ({ optional: false }));
    const got = liveShares(plain, FLOCK);
    expect(got[got.length - 1]).toBe(0);
    expect(got.filter((w) => w === 0).length).toBe(1);
  }, RIDE_LIMIT_MS);

  it('"its last slot that is no lesson slot": where the row\'s last slot is a lesson\'s, the slot before it is given', () => {
    const last = fullest.plan.slots[fullest.plan.slots.length - 1]!.nth;
    const lesson = rewritten(fullest.plan, (nth) => (nth === last ? { optional: false, ...LESSON } : { optional: false }));
    const got = liveShares(lesson, FLOCK);
    expect(got[got.length - 1]).toBeGreaterThan(0);
    expect(got[got.length - 2]).toBe(0);
    expect(got.filter((w) => w === 0).length).toBe(1);
  }, RIDE_LIMIT_MS);

  it('"never the first slot unless it is the only one": where every slot after the first is a lesson\'s, no slot is given', () => {
    const first = fullest.plan.slots[0]!.nth;
    const lessons = rewritten(fullest.plan, (nth) => (nth === first ? { optional: false } : { optional: false, ...LESSON }));
    expect(liveShares(lessons, FLOCK)).toEqual(fullest.plan.slots.map((s) => s.share));
  }, RIDE_LIMIT_MS);

  it('"unless it is the only one": a minute of one slot that fills its count gives it, and the arrivals pause (l.647, "If no slot remains, pause")', () => {
    const slot = fullest.plan.slots[0]!;
    const only: MinutePlan = { ...rewritten(fullest.plan, () => ({ optional: false })), slots: [{ ...slot, share: sum(fullest.plan.slots.map((s) => s.share)) }] };
    const one: MinutePlan = { ...only, roleCap: only.slots.length };
    expect(liveShares(one, FLOCK)).toEqual(only.slots.map(() => 0));
    // The same slot under its block's own count is not given.
    expect(liveShares(only, FLOCK)).toEqual(only.slots.map((s) => s.share));
  }, RIDE_LIMIT_MS);

  it('l.647, "renormalize the remaining shares without sliding a later slot into an earlier weight": every slot that stays keeps its own weight beside the others, and they add to one', () => {
    const rows = minutes.filter((m) => full(m.plan, m.level) && optionalOf(m.plan) >= 0);
    expect(rows.length).toBeGreaterThan(0);
    for (const m of rows) {
      const got = liveShares(m.plan, FLOCK);
      const kept = m.plan.slots.map((s, i) => (i === optionalOf(m.plan) ? 0 : s.share));
      got.forEach((w, i) => expect(w, `${where(m)}, slot ${i}`).toBeCloseTo(kept[i]! / sum(kept), CLOSE));
      expect(sum(got), where(m)).toBeCloseTo(sum(m.plan.slots.map((s) => s.share)), CLOSE);
    }
  }, RIDE_LIMIT_MS);

  it('a slot another clause of the rows already holds at nought makes the room: the flock takes no second slot (l.661, the gold runner\'s slot)', () => {
    const rows = minutes.filter((m) => full(m.plan, m.level) && m.plan.row?.event?.kind === 'gold');
    expect(rows.length).toBeGreaterThan(0);
    for (const m of rows) {
      const gold = liveShares(m.plan, live({ gold: true }));
      expect(gold.some((w) => w === 0), where(m)).toBe(true);
      expect(liveShares(m.plan, { ...FLOCK, gold: true }), where(m)).toEqual(gold);
    }
  }, RIDE_LIMIT_MS);

  it('a scripted event that is no flock takes no role place: the shares of a full minute stand (l.649 names the flock and the loot target alone)', () => {
    const rows = minutes.filter((m) => full(m.plan, m.level) && m.plan.row?.event?.kind !== 'scripted');
    expect(rows.length).toBeGreaterThan(0);
    for (const m of rows) expect(liveShares(m.plan, live({ scripted: true })), where(m)).toEqual(m.plan.slots.map((s) => s.share));
  }, RIDE_LIMIT_MS);
});

describe('the flock\'s role place on the real loop of the director and the enemies', () => {
  // A level that has a Crow Sweep and is not the flock's lesson (no beat of an event-only lesson runs), in
  // its first full minute with an optional slot.
  const level = all.find((l) => sweepBody(data, l)?.first === false && minutes.some((m) => m.level === l && full(m.plan, l) && optionalOf(m.plan) >= 0))!;
  const m = minutes.filter((x) => x.level === level && full(x.plan, level) && optionalOf(x.plan) >= 0).sort((a, b) => a.minute - b.minute)[0]!;
  const given = m.plan.slots[optionalOf(m.plan)]!;

  it('"That slot is zero for the events active time ... living bodies keep their scripts (l.645), and the slot returns when the event ends": the flock is told active while a body of it lives; no body of the given slot arrives then; the slot\'s living bodies stay; it sends again after', () => {
    const bed = makeBed({ start: { level: level.id } });
    const own = bed.state.director.own as { next: Record<string, number>; mix?: string };
    for (const kind of Object.keys(own.next)) own.next[kind] = level.lengthS;
    // The minute runs with no event: the slot sends.
    bed.state.clock.wave = bed.sim.ctx.ticks(m.minute * S_PER_MIN);
    const arrivalsOf = (from: number): number => bed.events.slice(from).filter((ev) => ev.type === 'enemySpawned' && ev.form === 'regular' && ev.body === given.body).length;
    const flockLives = (): boolean => mine(bed.state).some((e) => e.form === 'event' && e.role === SWEEP_ROLE);
    bed.steps(bed.sim.ctx.ticks(data.number('ev_min_gap_s')));
    expect(flockLives()).toBe(false);
    expect(liveNow(bed.state, bed.sim.ctx, level).flock).toBe(false);
    expect(arrivalsOf(0)).toBeGreaterThan(0);
    expect(own.mix).toBeUndefined();
    const before = mine(bed.state).filter((e) => e.body === given.body).map((e) => e.id);
    expect(before.length).toBeGreaterThan(0);
    // The sweep falls due: its flock forms.
    own.next['stampede'] = 0;
    // `formed`: the events before the step the flock forms in.
    let formed = bed.events.length;
    let guard = bed.sim.ctx.ticks(data.number('ev_min_gap_s'));
    while (!flockLives() && guard-- > 0) {
      formed = bed.events.length;
      bed.steps(1);
    }
    expect(flockLives()).toBe(true);
    own.next['stampede'] = level.lengthS;
    // While a body of the flock lives: told active, the slot at nought, none of its bodies born.
    let active = 0;
    let asked = bed.sim.ctx.ticks(S_PER_MIN);
    while (flockLives() && asked-- > 0) {
      expect(liveNow(bed.state, bed.sim.ctx, level).flock).toBe(true);
      bed.steps(1);
      active += 1;
    }
    expect(active).toBeGreaterThan(0);
    expect(flockLives()).toBe(false);
    // From the step the flock formed in (the events of a step run before its waves) no body of the slot was born.
    expect(arrivalsOf(formed)).toBe(0);
    // l.645: the bodies of the slot that lived when the flock came were not taken off the field by it.
    // A body that went by a card of its own is no body the flock took: the slot's body here is the land's
    // Sapper, whose fuse is its script ("living bodies keep their scripts"), and where it comes to the rider
    // while the flock lives it goes off. Such a one is known by its own tell, come to its strike.
    const now = bed.state.clock.tick;
    const wentByItsCard = (id: number): boolean => bed.events.some((ev) => ev.type === 'attackBeat' && ev.id === id && ev.beat === 'tell' && ev.liveAt !== undefined && ev.liveAt <= now);
    for (const id of before) expect(mine(bed.state).some((e) => e.id === id) || wentByItsCard(id)).toBe(true);
    // The event ended: the slot returns within the minute.
    bed.state.clock.wave = bed.sim.ctx.ticks(m.minute * S_PER_MIN);
    const after = bed.events.length;
    bed.steps(bed.sim.ctx.ticks(data.number('ev_min_gap_s')));
    expect(liveNow(bed.state, bed.sim.ctx, level).flock).toBe(false);
    expect(own.mix).toBeUndefined();
    expect(arrivalsOf(after)).toBeGreaterThan(0);
  }, RIDE_LIMIT_MS);
});
