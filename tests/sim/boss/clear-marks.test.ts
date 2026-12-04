// The field clearing and the marks of the enemies (game-plan/ENEMIES-bosses.md l.72: "Enemy shots and harmful
// ground marks still on screen vanish, and marks not yet released are dropped. Only ordinary enemies die.").
// The lords' agent's note of Dec 3, 2026, 4:32 PM MT ("your clearField ... spends no hazard itself") and the
// mapper's row O843 ("no test with the real enemies module that the hazards of a body dead before the warning
// are spent"). The enemies' module spends a body's marks as the body leaves, but for what is laid to outlive
// it (a land rule's patch, a loosed glob and its pool, a live blast): those were still on the field after the
// clearing. Two kinds of test: the boss's fixture with hazards laid as the enemies lay them, and a ride of
// the whole rules, every module the real one, to a Lingering Bile of land 3.
//
// No number of the game is typed here.
import { describe, expect, it, vi } from 'vitest';
import { levels } from '../../../src/data/index';
import { addHazard } from '../../../src/sim/contract/index';
import type { Hazard, HazardEffect, LevelId, Vec } from '../../../src/sim/contract/index';
import { buildModules, createSim } from '../../../src/sim/index';
import type { RunStart } from '../../../src/sim/index';
import { EveryTickRider, start } from '../integration/bed';
import { bossFixture, own, tick, warn } from './helpers';
import type { BossFixture } from './helpers';

/**
 * The time a test of this file may take: a test's own clock, no number of the game. It rides the real loop of
 * the rules (createSim), so it has the long limit of the lead's rule of Dec 4, 1:22 AM MT, and none stands on
 * vitest's own.
 */
const REAL_LOOP_MS = 240_000;
vi.setConfig({ testTimeout: REAL_LOOP_MS });

/** A hazard as the enemies lay one: of a body that is no longer on the field (no such id stands). */
function mark(f: BossFixture, at: Vec, with_: { phase: Hazard['phase']; once: boolean; effect?: HazardEffect; owner?: Hazard['owner'] }): Hazard {
  const now = f.state.clock.tick;
  const long = f.ctx.ticks(f.data.number('boss_warning_s')) * 2;
  return addHazard(f.state, {
    ownerId: -1, owner: with_.owner ?? 'enemies', attack: 'a mark of the test', class: 'Graze', phase: with_.phase,
    shape: { kind: 'circle', x: at.x, y: at.y, r: f.data.number('rider_hurt_radius_L') },
    liveAt: with_.phase === 'live' ? now : now + long, endAt: now + long * 2, once: with_.once,
    ...(with_.effect === undefined ? {} : { effect: with_.effect }),
    own: {},
  });
}

describe('the field clearing takes the enemies\' shots and harmful marks with it (ENEMIES-bosses.md l.72)', () => {
  it('a live pool, a shot in flight and a mark not yet released, each of a body already gone: all vanish at the clearing, on screen or off; what cannot hurt stays', () => {
    const f = bossFixture();
    const r = f.state.rider.pos;
    const near = (k: number): Vec => ({ x: r.x + k, y: r.y });
    // Off the screen: a view's width away.
    const far: Vec = { x: r.x + f.state.view.w * 2, y: r.y };
    const pool = mark(f, near(1), { phase: 'live', once: false });
    const shot = mark(f, near(2), { phase: 'live', once: true });
    const told = mark(f, near(3), { phase: 'tell', once: false });
    const farPool = mark(f, far, { phase: 'live', once: false });
    // What hurts nobody (the contract's H4, H5 and 3B: a hazard with an `effect` never hurts): a rule's rest,
    // a patch that slows, a wall to be.
    const rest = mark(f, near(4), { phase: 'tell', once: true, effect: 'none' });
    const slow = mark(f, near(5), { phase: 'live', once: false, effect: 'slow' });
    const wall = mark(f, near(6), { phase: 'tell', once: false, effect: 'solid' });
    warn(f, levels[0]!.levels[0]!.fights.findIndex((x) => x.giantOf === undefined || x.giantOf === null));
    const harmful = [pool, shot, told, farPool];
    const harmless = [rest, slow, wall];
    // The clearing is not the warning's first tick (l.59 "At 1.0 s: the field clears"): until then all stand.
    let ticks = 0;
    while (!own(f).cleared) {
      for (const h of [...harmful, ...harmless]) expect(h.phase, `hazard ${h.id} before the clearing`).not.toBe('spent');
      tick(f);
      ticks += 1;
      expect(ticks).toBeLessThanOrEqual(f.ctx.ticks(f.data.number('boss_warning_s')));
    }
    expect(ticks).toBeGreaterThan(1);
    for (const h of harmful) expect(h.phase, `hazard ${h.id} after the clearing`).toBe('spent');
    expect(harmless.map((h) => h.phase)).toEqual(['tell', 'live', 'tell']);
    // None of them would have ended by itself by now.
    for (const h of harmful) expect(h.endAt).toBeGreaterThan(f.state.clock.tick);
  });

  it('a hazard laid after the clearing is not the clearing\'s to take', () => {
    const f = bossFixture();
    warn(f, levels[0]!.levels[0]!.fights.findIndex((x) => x.giantOf === undefined || x.giantOf === null));
    while (!own(f).cleared) tick(f);
    const late = mark(f, { x: f.state.rider.pos.x + 1, y: f.state.rider.pos.y }, { phase: 'live', once: false });
    tick(f);
    tick(f);
    expect(late.phase).toBe('live');
  });
});

describe('the field clearing in a ride of the whole rules, every module the real one', () => {
  it('land 3, a Lingering Bile on the field when the warning starts: no mark of the enemies that can hurt is left by the clearing', () => {
    // The first level of the land whose rule leaves a patch that outlives its maker's attack
    // (ENEMIES-behaviours.md l.510, "LA3: Lingering Bile").
    const RULE = 'Lingering Bile';
    const level: LevelId = 'LA3.1';
    const seed = 20261202;
    const begin: RunStart = { ...start, level };
    const sim = createSim(begin, seed, 'computer', buildModules());
    const rider = new EveryTickRider(seed);
    const state = sim.state;
    const cap = Math.round(sim.data.level(level).lengthS * sim.data.stepHz);
    // Ride until a patch of the rule has just been laid.
    const harmful = (): Hazard[] => state.hazards.filter((h) => h.owner === 'enemies' && h.phase !== 'spent' && h.effect === undefined);
    let steps = 0;
    while (!harmful().some((h) => h.attack === RULE && h.phase === 'tell' && h.tellAt === state.clock.tick)) {
      expect(state.run.end, `the ride ended before a ${RULE} was laid`).toBeNull();
      expect(steps, `no ${RULE} in the whole level`).toBeLessThan(cap);
      sim.step(rider.inputs(state));
      steps += 1;
    }
    const patch = harmful().find((h) => h.attack === RULE)!;
    // The warning of the level's first fight, as the director asks for it (the contract's step 14).
    state.due.bossWarning = 0;
    let cleared = false;
    let left: Hazard[] = [];
    for (let i = 0; i < cap && !cleared; i++) {
      const out = sim.step(rider.inputs(state));
      cleared = out.events.some((e) => e.type === 'fieldCleared');
      if (cleared) left = harmful();
    }
    expect(cleared).toBe(true);
    // The patch would still lie there by its own clock, and it is gone; nothing of the enemies' that can
    // hurt is left on the field.
    expect(patch.endAt).toBeGreaterThan(state.clock.tick);
    expect(patch.phase).toBe('spent');
    expect(left.map((h) => `${h.attack}, ${h.phase}`)).toEqual([]);
  });
});
