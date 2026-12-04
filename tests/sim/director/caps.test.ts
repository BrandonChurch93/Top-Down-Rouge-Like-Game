// S5 of work/PHASE-1-MAP.md, 3.8: with the cap of each row the count never passes it, and the budget not
// spawned becomes health (cap_toughness_convert): BALANCE.md l.297 to l.309. The spawn places: l.336 to l.339.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import type { SettingName } from '../../../src/data/index';
import { makeFixture } from '../../../src/sim/contract/index';
import type { CapRowName, LevelData } from '../../../src/sim/contract/index';
import { minutePlan, spawnPlace } from '../../../src/sim/director/index';
import { makeBed, mine, pastEdge, LEVEL_RIDE_LIMIT_MS } from './driver';

const S_PER_MIN = 60;

/** The growth of health at a moment of the wave clock, from the settings (BALANCE.md, the health of a body). */
function growthAt(level: LevelData, waveS: number): number {
  return (1 + settingNumber('hp_clock_growth') * (waveS / level.lengthS))
    * (1 + settingNumber('level_hp_step') * (level.level - 1))
    * (1 + settingNumber('land_hp_step') * (level.land - 1));
}

describe('the cap rows', () => {
  it('the three rows of the plan are the settings cap_<row> and cap_event_<row>', () => {
    for (const name of ['phone', 'ipad', 'computer'] as CapRowName[]) {
      const row = makeFixture({ capRow: name }).state.meta.capRow;
      expect(row.ordinary).toBe(settingNumber(`cap_${name}` as SettingName));
      expect(row.event).toBe(settingNumber(`cap_event_${name}` as SettingName));
    }
  });

  // The computer row runs the whole Ride in run.test.ts; the two smaller rows run here to past the first ring.
  it.each(['phone', 'ipad'] as CapRowName[])('%s: the count never passes the cap, and what is not spawned becomes health', (name) => {
    const bed = makeBed({ capRow: name });
    const data = bed.sim.data;
    const level = data.level(bed.state.meta.start.level);
    const row = bed.state.meta.capRow;
    const hz = data.stepHz;
    let mostOrdinary = 0;
    let mostBodies = 0;
    let mostOnScreen = 0;
    let pastWithoutEvent = false;
    const born = new Map<number, number>();
    // The least and the most the stopped arrivals can have turned into health: every one the lightest body of
    // its minute's plan, or every one the heaviest, at the growth of its moment.
    let least = 0;
    let most = 0;
    let before = 0;
    bed.toWave(settingNumber('ev_ring_first_s') + settingNumber('ev_min_gap_s'), (state, events) => {
      for (const e of events) if (e.type === 'enemySpawned') born.set(e.id, mine(state).find((b) => b.id === e.id)!.maxHp);
      const all = mine(state);
      const event = all.filter((e) => e.form === 'event').length;
      mostBodies = Math.max(mostBodies, all.length);
      mostOrdinary = Math.max(mostOrdinary, all.length - event);
      mostOnScreen = Math.max(mostOnScreen, all.filter((e) => pastEdge(state, e) < 0).length);
      if (event === 0 && all.length > row.ordinary) pastWithoutEvent = true;
      const stopped = state.director.unspawned - before;
      before = state.director.unspawned;
      if (stopped > 0) {
        const hps = minutePlan(data, level, state.clock.minute).slots.map((s) => settingNumber(`hp_${s.hpClass.toLowerCase()}` as SettingName));
        const growth = growthAt(level, state.clock.wave / hz);
        least += stopped * Math.min(...hps) * growth;
        most += stopped * Math.max(...hps) * growth;
      }
    });
    expect(mostOrdinary).toBeLessThanOrEqual(row.ordinary);
    expect(mostBodies).toBeLessThanOrEqual(row.event);
    expect(mostOnScreen).toBeLessThanOrEqual(row.event);
    expect(pastWithoutEvent).toBe(false);
    // The run reaches the cap: the test is no empty one.
    expect(mostBodies).toBeGreaterThanOrEqual(row.ordinary);
    expect(bed.state.director.unspawned).toBeGreaterThan(0);
    // No weapon: no body of the waves died, so what they gained is what was not spawned.
    expect(data.on('cap_toughness_convert')).toBe(true);
    const regulars = mine(bed.state).filter((e) => e.form === 'regular');
    const gained = regulars.reduce((a, e) => a + e.maxHp - born.get(e.id)!, 0);
    expect(gained).toBeGreaterThan(0);
    expect(gained).toBeGreaterThanOrEqual(least * (1 - Number.EPSILON * regulars.length));
    expect(gained).toBeLessThanOrEqual(most * (1 + Number.EPSILON * regulars.length));
    // Every body of the waves gained, and none is hurt by it; no event body and no elite gained.
    for (const e of regulars) {
      expect(e.maxHp).toBeGreaterThan(born.get(e.id)!);
      expect(e.hp).toBe(e.maxHp);
    }
    for (const e of mine(bed.state)) if (e.form !== 'regular') expect(e.maxHp).toBe(born.get(e.id)!);
  }, LEVEL_RIDE_LIMIT_MS);

  it('at the cap an arrival that is due is not spawned, and its health is shared out in proportion to each body\'s own', () => {
    const bed = makeBed();
    const data = bed.sim.data;
    const level = data.level(bed.state.meta.start.level);
    const hz = data.stepHz;
    // A minute whose plan is one body: the health of a stopped arrival is then one class's, with no choice.
    const minute = Array.from({ length: level.lengthS / S_PER_MIN }, (_, m) => m).find((m) => minutePlan(data, level, m).slots.length === 1)!;
    const slot = minutePlan(data, level, minute).slots[0]!;
    const base = settingNumber(`hp_${slot.hpClass.toLowerCase()}` as SettingName);
    // Half of that minute in, the cap is set at the count on the field.
    bed.toWave(minute * S_PER_MIN + S_PER_MIN / 2);
    const there = mine(bed.state);
    expect(there.length).toBeGreaterThan(1);
    // Two bodies of unlike health, to show the proportion.
    there[0]!.maxHp *= there.length;
    there[0]!.hp = there[0]!.maxHp / 2;
    bed.state.meta.capRow = { ...bed.state.meta.capRow, ordinary: there.length };
    const was = new Map(there.map((e) => [e.id, { maxHp: e.maxHp, hp: e.hp }]));
    let expected = 0;
    let before = bed.state.director.unspawned;
    expect(before).toBe(0);
    bed.steps(bed.sim.ctx.ticks(S_PER_MIN / 4), (state) => {
      expected += (state.director.unspawned - before) * base * growthAt(level, state.clock.wave / hz);
      before = state.director.unspawned;
    });
    expect(bed.state.director.unspawned).toBeGreaterThan(0);
    // Nothing came, nothing left.
    expect(mine(bed.state).map((e) => e.id)).toEqual([...was.keys()]);
    const sumWas = [...was.values()].reduce((a, w) => a + w.maxHp, 0);
    const sumNow = mine(bed.state).reduce((a, e) => a + e.maxHp, 0);
    expect(sumNow - sumWas).toBeCloseTo(expected);
    for (const e of mine(bed.state)) {
      const w = was.get(e.id)!;
      // Each body's share of the new health is its share of the health there was; its wound stays as deep.
      expect((e.maxHp - w.maxHp) / expected).toBeCloseTo(w.maxHp / sumWas);
      expect(e.maxHp - e.hp).toBeCloseTo(w.maxHp - w.hp);
    }
  });
});

describe('the spawn places', () => {
  it('every place lies the whole body spawn_ring_margin_L past the edge, and spawn_ahead_share of them ahead of the rider', () => {
    const f = makeFixture();
    const row = f.state.meta.capRow;
    const n = row.event * row.event / row.ordinary;
    const radius = settingNumber('spawn_ring_margin_L') / 2;
    const arcDeg = settingNumber('spawn_ahead_arc_deg');
    const share = settingNumber('spawn_ahead_share');
    // The rider heads up the y axis, off the view's own axes.
    f.state.rider.vel = { x: 0, y: settingNumber('knight_ride_speed_L_s') };
    const heading = Math.PI / 2;
    let ahead = 0;
    const draws = f.ctx.stream('spawn.place').draws;
    for (let i = 0; i < n; i++) {
      const p = spawnPlace(f.state, f.ctx, radius)!;
      const past = Math.max(Math.abs(p.x - f.state.view.x) - f.state.view.w / 2 - radius, Math.abs(p.y - f.state.view.y) - f.state.view.h / 2 - radius);
      expect(past).toBeCloseTo(settingNumber('spawn_ring_margin_L'));
      const off = Math.atan2(p.y - f.state.view.y, p.x - f.state.view.x) - heading;
      if (Math.abs(Math.atan2(Math.sin(off), Math.cos(off))) <= radiansOf(arcDeg) / 2) ahead += 1;
    }
    // Two numbers of the stream for a place, and of no other stream.
    expect(f.ctx.stream('spawn.place').draws).toBe(draws + n * 2);
    // A place drawn ahead is in the arc; one drawn anywhere is in it by the arc's share of the ring.
    const p = share + (1 - share) * radiansOf(arcDeg) / (2 * Math.PI);
    expect(Math.abs(ahead - n * p)).toBeLessThanOrEqual(3 * Math.sqrt(n * p * (1 - p)));
  });
});

/** Degrees to radians: a unit of angle, no number of the game. */
function radiansOf(deg: number): number {
  return deg * Math.PI / 180;
}
