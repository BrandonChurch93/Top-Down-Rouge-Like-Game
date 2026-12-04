// The share accounting's last clause but one (ENEMIES-behaviours.md l.647): "When a role's next placement has
// no legal spawn point, try the next owed legal slot and carry the deficit; if none works, wait." The field
// of these tests is a double that calls a place blocked by a rule of the test (FieldModule.freePlace: the
// place itself where it is clear, else another); the level, its minute and every size are the data's.
import { describe, expect, it } from 'vitest';
import { levels } from '../../../src/data/index';
import { levelId, makeFixture, stubModules } from '../../../src/sim/contract/index';
import type { FieldModule, LevelData } from '../../../src/sim/contract/index';
import { bodyRadius, goldRunner, minutePlan, owedCounts, owedSlot } from '../../../src/sim/director/index';
import type { MinutePlan } from '../../../src/sim/director/index';
import { RIDE_LIMIT_MS, makeBed } from './driver';
import type { Bed } from './driver';

const { data } = makeFixture();
const S_PER_MIN = 60;
const all: LevelData[] = levels.flatMap((land) => land.levels.map((l) => data.level(levelId({ land: land.number, level: l.level }))));
const radiusOf = (plan: MinutePlan, i: number): number => bodyRadius(data, plan.slots[i]!.hpClass, 'regular');

/**
 * A minute of a level with no gold runner, no lesson and no event of its row, whose slots hold a body with a
 * radius no other slot of the minute has: the slot the field of the test refuses. The minute holds two
 * slots more at the least; `held`: and one of them is written "after the lesson beat" (l.658).
 */
function pick(held = false): { level: LevelData; minute: number; plan: MinutePlan; odd: number } {
  for (const level of all) {
    if (goldRunner(data, level) !== null) continue;
    for (let minute = 1; minute * S_PER_MIN < level.lengthS; minute++) {
      const plan = minutePlan(data, level, minute);
      if (plan.row === null || plan.row.event !== null || plan.lessonRole !== null || plan.row.quietLastS !== null) continue;
      const odd = plan.slots.findIndex((_, i) => plan.slots.every((__, j) => j === i || radiusOf(plan, j) !== radiusOf(plan, i)));
      if (odd >= 0 && plan.slots.length > 2 && (!held || plan.slots.some((s, i) => i !== odd && plan.row!.slots[s.nth - 1]?.afterLessonBeat === true))) return { level, minute, plan, odd };
    }
  }
  throw new Error('the plan holds no such minute');
}

/** A bed of the minute picked, its wave clock set to the minute's start, no event due, with a field that refuses by `blocked`. */
function bedOf(p: ReturnType<typeof pick>, blocked: (radius: number) => boolean): Bed {
  const field: FieldModule = {
    ...stubModules().field,
    freePlace: (_state, _ctx, pos, radius) => (blocked(radius) ? { x: pos.x + radius, y: pos.y + radius } : { x: pos.x, y: pos.y }),
  };
  const bed = makeBed({ start: { level: p.level.id }, modules: { field } });
  bed.state.clock.wave = bed.sim.ctx.ticks(p.minute * S_PER_MIN);
  const next = (bed.state.director.own as { next: Record<string, number> }).next;
  for (const kind of Object.keys(next)) next[kind] = p.level.lengthS;
  return bed;
}

/** The bodies of the waves that came in `bed`'s events from the event of this number on, a slot's number each. */
function came(bed: Bed, plan: MinutePlan, from: number): number[] {
  const out: number[] = [];
  for (const ev of bed.events.slice(from)) {
    if (ev.type !== 'enemySpawned' || ev.form !== 'regular') continue;
    out.push(plan.slots.findIndex((s) => s.body === ev.body));
  }
  return out;
}

describe('a placement with no legal spawn point (l.647)', () => {
  const p = pick();
  const second = (bed: Bed): void => bed.steps(bed.sim.ctx.ticks(S_PER_MIN / S_PER_MIN));

  it('the plan holds a minute whose slots differ in their bodies\' radii', () => {
    expect(p.plan.slots.length).toBeGreaterThan(1);
    expect(p.odd).toBeGreaterThanOrEqual(0);
  });

  it('"try the next owed legal slot": while one slot\'s body has no legal place, the other slots\' bodies arrive and none of its own', () => {
    const bed = bedOf(p, (radius) => radius === radiusOf(p.plan, p.odd));
    for (let i = 0; i < S_PER_MIN / p.plan.slots.length; i++) second(bed);
    const got = came(bed, p.plan, 0);
    expect(got.length).toBeGreaterThan(p.plan.slots.length);
    expect(got.includes(p.odd)).toBe(false);
    expect(got.every((i) => i >= 0)).toBe(true);
    // "the next owed": each one is the slot owed the most of those with a legal place, ties by slot order.
    const shares = p.plan.slots.map((s) => s.share);
    const counts = p.plan.slots.map(() => 0);
    for (const slot of got) {
      const owed = owedCounts(shares, counts);
      let best = -1;
      owed.forEach((w, i) => {
        if (i !== p.odd && (best < 0 || w > owed[best]!)) best = i;
      });
      expect(slot).toBe(best);
      counts[slot] = counts[slot]! + 1;
    }
    expect(new Set(got).size).toBe(p.plan.slots.length - 1);
  }, RIDE_LIMIT_MS);

  it('a slot that sends nothing on the tick is no next slot: in a lesson\'s beat the slot written "after the lesson beat" takes no arrival passed over', () => {
    const q = pick(true);
    const bed = bedOf(q, (radius) => radius === radiusOf(q.plan, q.odd));
    const beat = S_PER_MIN / q.plan.slots.length;
    (bed.state.director.own as { lessonUntil: number }).lessonUntil = bed.state.clock.tick + bed.sim.ctx.ticks(beat) + 1;
    for (let i = 0; i < beat; i++) second(bed);
    const got = came(bed, q.plan, 0);
    const late = q.plan.slots.findIndex((s) => q.plan.row!.slots[s.nth - 1]?.afterLessonBeat === true);
    expect(late).toBeGreaterThanOrEqual(0);
    expect(got.length).toBeGreaterThan(0);
    expect(got.every((i) => i !== late && i !== q.odd && i >= 0)).toBe(true);
  }, RIDE_LIMIT_MS);

  it('"and carry the deficit": the slot passed over is owed what it did not get, and gets it first when its place is legal again', () => {
    let refuse = true;
    const bed = bedOf(p, (radius) => refuse && radius === radiusOf(p.plan, p.odd));
    for (let i = 0; i < S_PER_MIN / p.plan.slots.length; i++) second(bed);
    const before = came(bed, p.plan, 0).length;
    const own = bed.state.director.own as { arrivals: number[] };
    // What the slot is owed is its share of all that came, and it holds none.
    const shares = p.plan.slots.map((s) => s.share);
    const arrivalsThen = [...own.arrivals];
    const owed = owedCounts(shares, own.arrivals);
    expect(own.arrivals[p.odd]).toBe(0);
    expect(owed[p.odd]).toBeGreaterThan(1);
    expect(owed.every((w, i) => i === p.odd || w < owed[p.odd]!)).toBe(true);
    refuse = false;
    const from = bed.events.length;
    for (let i = 0; i < S_PER_MIN / p.plan.slots.length; i++) second(bed);
    const after = came(bed, p.plan, from);
    expect(before).toBeGreaterThan(0);
    expect(after.length).toBeGreaterThan(0);
    // The first to come is the slot's own, and each one after it is the owed-count rule's over the counts
    // as they stood: nothing of the deficit was dropped.
    expect(after[0]).toBe(p.odd);
    const counts = [...arrivalsThen];
    for (const slot of after) {
      expect(slot).toBe(owedSlot(shares, counts));
      counts[slot] = counts[slot]! + 1;
    }
  }, RIDE_LIMIT_MS);

  it('"if none works, wait": with no legal place for any slot no body of the waves arrives, the arrival is kept, and it comes when a place is legal', () => {
    let refuse = true;
    const bed = bedOf(p, () => refuse);
    second(bed);
    second(bed);
    expect(came(bed, p.plan, 0).length).toBe(0);
    expect((bed.state.director.own as { acc: number }).acc).toBeGreaterThanOrEqual(1);
    refuse = false;
    const from = bed.events.length;
    bed.steps(1);
    expect(came(bed, p.plan, from).length).toBeGreaterThan(0);
    // Nothing of the flow is lost in the wait: as many have come as on a field that refused nothing.
    const twin = bedOf(p, () => false);
    second(twin);
    second(twin);
    twin.steps(1);
    expect(came(bed, p.plan, 0).length).toBe(came(twin, p.plan, 0).length);
  }, RIDE_LIMIT_MS);
});
