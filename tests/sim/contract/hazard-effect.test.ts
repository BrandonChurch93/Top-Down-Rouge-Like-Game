// Contract 3B's fifth line: Hazard.effect takes the word 'solid' (types.ts; the README, "A hazard that will
// be a solid"). A hazard with any effect never hurts, and none but a slow patch slows: held here against the
// real rider's step, so the widening moves no rule. No number is typed: each is read from the data or the state.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { HAZARD_EFFECTS, STEER_GRID, addHazard, firstRideStart, makeFixture, stubModules } from '../../../src/sim/contract/index';
import type { Fixture, Hazard, HazardEffect } from '../../../src/sim/contract/index';
import { createSim } from '../../../src/sim/loop/index';
import { rider } from '../../../src/sim/rider/index';
import { slowShare } from '../../../src/sim/rider/words';
import { rideLimit } from '../integration/limits';

rideLimit();

/** A share of his health and of his speed that is no whole of it. */
const SHARE = settingNumber('revive_health');
/** His body's radius: a circle of it about his centre holds his centre and touches his body. */
const BODY = settingNumber('rider_body_radius_L');

/** A live hazard over the rider's centre, with a hit and a share written on it, of the effect given (or none). */
function over(effect?: HazardEffect): { f: Fixture; h: Hazard } {
  const f = makeFixture({ modules: { rider } });
  const at = f.state.rider.pos;
  const h = addHazard(f.state, {
    ownerId: -1, owner: 'enemies', attack: 'effect', class: 'Hit', phase: 'live',
    shape: { kind: 'circle', x: at.x, y: at.y, r: BODY }, liveAt: f.state.clock.tick, endAt: f.state.clock.tick + f.ctx.ticks(SHARE),
    once: true, own: {},
  });
  h.raw = f.state.rider.maxHp * SHARE;
  h.share = SHARE;
  if (effect !== undefined) h.effect = effect;
  f.ctx.takeEvents();
  return { f, h };
}

/** The hits the rider's step tells of the hazard over him. */
function hits(effect?: HazardEffect): { told: number; lost: number } {
  const { f } = over(effect);
  const before = f.state.rider.hp;
  rider.takeHits(f.state, f.ctx);
  return { told: f.ctx.takeEvents().filter((e) => e.type === 'riderHit').length, lost: before - f.state.rider.hp };
}

describe('contract 3B: the words of a hazard\'s effect', () => {
  it('the list holds no word twice, and the solid-to-be is among them', () => {
    expect(new Set(HAZARD_EFFECTS).size).toBe(HAZARD_EFFECTS.length);
    expect(HAZARD_EFFECTS).toContain('solid');
  });

  it('the same hazard with no effect hurts the real rider; with any effect of the list it tells no hit and takes no health', () => {
    const bare = hits();
    expect(bare.told).toBeGreaterThan(0);
    expect(bare.lost).toBeGreaterThan(0);
    for (const effect of HAZARD_EFFECTS) expect([effect, hits(effect)]).toEqual([effect, { told: 0, lost: 0 }]);
  });

  it('only a slow patch slows: every other effect leaves the share of his speed as no hazard does', () => {
    const none = slowShare([], makeFixture().state.rider.pos);
    for (const effect of HAZARD_EFFECTS) {
      const { f, h } = over(effect);
      expect([effect, slowShare(f.state.hazards, f.state.rider.pos)]).toEqual([effect, effect === 'slow' ? h.share : none]);
    }
    expect(SHARE).toBeLessThan(none);
  });
});

/** A length of time of the plan, for a tell and for a standing: any setting in seconds serves. */
const A_WHILE_S = settingNumber('victory_settle_s');

interface Tick {
  phase: Hazard['phase'];
  /** His whole part of the state after the tick, as plain data. */
  rider: string;
  hp: number;
  /** The hits and the statuses told on the tick. */
  hits: number;
  statuses: number;
}

/**
 * A whole run of the loop with the real rider, steered one way from the first tick, with a hazard that hurts
 * and slows laid over him as its maker keeps it: in its tell for a while, then live for as long, on his
 * centre at every tick. `effect` is the hazard's; 'bare' lays no hazard at all.
 */
function ride(effect: HazardEffect | undefined | 'bare'): Tick[] {
  const sim = createSim(firstRideStart(), settingNumber('sim_step_hz'), 'computer', { ...stubModules(), rider });
  const { state, ctx } = sim;
  const aWhile = ctx.ticks(A_WHILE_S);
  sim.step([{ type: 'steer', x: STEER_GRID, y: 0 }]);
  const liveAt = state.clock.tick + aWhile;
  const endAt = liveAt + aWhile;
  let h: Hazard | undefined;
  if (effect !== 'bare') {
    h = addHazard(state, {
      ownerId: -1, owner: 'enemies', attack: 'effect', class: 'Hit', phase: 'tell',
      shape: { kind: 'circle', x: state.rider.pos.x, y: state.rider.pos.y, r: BODY }, liveAt, endAt, once: false, own: {},
    });
    h.raw = state.rider.maxHp * SHARE * SHARE;
    h.share = SHARE;
    if (effect !== undefined) h.effect = effect;
  }
  const out: Tick[] = [];
  while (state.clock.tick < endAt) {
    // The bound of this loop: every call is a world tick here, so the ticks to the end are the most calls.
    if (out.length >= endAt) throw new Error(`The ride did not come to tick ${endAt} in ${endAt} calls`);
    const phase: Hazard['phase'] = state.clock.tick + 1 >= liveAt ? 'live' : 'tell';
    if (h !== undefined) {
      h.phase = phase;
      h.shape = { kind: 'circle', x: state.rider.pos.x, y: state.rider.pos.y, r: BODY };
    }
    const report = sim.step([]);
    out.push({
      phase, rider: JSON.stringify(state.rider), hp: state.rider.hp,
      hits: report.events.filter((e) => e.type === 'riderHit').length, statuses: report.events.filter((e) => e.type === 'statusLaid').length,
    });
  }
  return out;
}

describe('contract 3B: a solid to be takes no health and lays no status, at any tick (the manager\'s BUILD-30, 2e)', () => {
  const bare = ride('bare');
  const phases = (run: Tick[], phase: Hazard['phase']): Tick[] => run.filter((t) => t.phase === phase);
  /** The ticks on which his part of the state is not what it is with no hazard at all. */
  const moved = (run: Tick[], phase: Hazard['phase']): number => run.filter((t, i) => t.phase === phase && t.rider !== bare[i]!.rider).length;

  it('the run covers ticks of the tell and ticks of the standing, and he rides through it', () => {
    expect(phases(bare, 'tell').length).toBeGreaterThan(0);
    expect(phases(bare, 'live').length).toBeGreaterThan(0);
    expect(bare[bare.length - 1]!.rider).not.toBe(bare[0]!.rider);
  });

  it('the red control: the same hazard with no effect hurts him while it stands, and one that slows changes his ride', () => {
    const hurting = ride(undefined);
    expect(moved(hurting, 'tell')).toBe(0);
    expect(moved(hurting, 'live')).toBeGreaterThan(0);
    expect(hurting.reduce((n, t) => n + t.hits, 0)).toBeGreaterThan(0);
    expect(hurting[hurting.length - 1]!.hp).toBeLessThan(bare[bare.length - 1]!.hp);
    const slowing = ride('slow');
    expect(moved(slowing, 'tell')).toBe(0);
    expect(moved(slowing, 'live')).toBeGreaterThan(0);
    expect(slowing.reduce((n, t) => n + t.hits, 0)).toBe(0);
  });

  it.each(['solid', 'none'] as const)('%s: at every tick, in the tell and standing, his whole part of the state is what it is with no hazard, and no hit and no status is told', (effect) => {
    const run = ride(effect);
    expect(run.length).toBe(bare.length);
    for (const phase of ['tell', 'live'] as const) {
      expect([phase, moved(run, phase)]).toEqual([phase, 0]);
      expect([phase, phases(run, phase).reduce((n, t) => n + t.hits + t.statuses, 0)]).toEqual([phase, 0]);
    }
    expect(run.map((t) => t.hp)).toEqual(bare.map((t) => t.hp));
  });
});
