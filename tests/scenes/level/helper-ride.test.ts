// THE HELPERS' PAGE RIDE, ITS READING (the mapper's row O665; the keeper's line of Dec 12, 2026, 12:24 AM MT).
// The page's ride is src/scenes/level/dev/helper-ride.ts (helperRideOf), called by the dev page
// (dev.ts, helperRide) and asked by dev/helper-ride-page.mjs. This file holds that reading in memory: the same
// function, the scene's own model for the list, the rules' own level.
// WHAT STANDS WHERE THIS FILE FAILS. No player sees a difference: a dev tool's reading. Where the first test
// fails the page's ride would count no strike of a helper, or count one with no warning in its tell (the
// fault of O665, cured in src/scenes/level/kinds.ts, WIND_UP_FORMS). Where the second fails the ride would
// have written into the rules' state, and its count would be of another game than the player's.
import { describe, expect, it, vi } from 'vitest';
import { buildData, buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import type { LevelId, RunStart, Sim } from '../../../src/sim/index';
import { settingNumber } from '../../../src/data/index';
import { SceneModel } from '../../../src/scenes/level/model';
import { standInputs } from '../../../src/scenes/level/dev/death-fire';
import { helperRideOf, helperRows, helperStrikesSeen } from '../../../src/scenes/level/dev/helper-ride';
import { BED_SEEDS } from '../../sim/integration/bed';

/** The clock's limit of a ride. No rule reads it. */
const RIDE_MS = 480_000;
vi.setConfig({ testTimeout: RIDE_MS });

/** The test's own counts, not the game's: the strikes that are enough, and the ride's bound in level lengths. */
const ENOUGH = 3;
const LENGTHS = 3;
/** A level of the first land whose first fight calls helpers that walk up and strike a standing knight (src/data/levels.json, its fights: the Skull-Banner Warchief's, a Warlord). */
const HELPER_LEVEL = 'LA1.8' as LevelId;

const data = buildData();
const hz = settingNumber('sim_step_hz');
const seed = BED_SEEDS[0];

/** A sim of the level as the page makes it (dev.ts, helperRide): not a first run, the knight kept alive. */
function make(): Sim {
  const start: RunStart = { ...firstRideStart(data), level: HELPER_LEVEL, firstRun: false, keptAlive: true };
  return createSim(start, seed, 'computer', buildModules());
}

/** What of a state a ride must leave as the rules alone made it. */
const stands = (sim: Sim): string => {
  const s = sim.state;
  return JSON.stringify({ tick: s.clock.tick, x: s.rider.pos.x, y: s.rider.pos.y, hp: s.rider.hp, bodies: s.enemies.map((e) => [e.id, e.pos.x, e.pos.y, e.hp, e.gone]), end: s.run.end });
};

describe("the helpers' page ride reads the tell before every strike of a helper (O665)", () => {
  const sim = make();
  const model = new SceneModel();
  const most = LENGTHS * sim.ctx.ticks(data.level(HELPER_LEVEL).lengthS);
  const found = helperRideOf(sim, { most, enough: ENOUGH, hz }, (state, alpha) => model.list(state, alpha), (state, events) => model.tick(state, events));
  const rows = helperRows(found.strikes);
  console.log(`HELPER RIDE: ${HELPER_LEVEL}, seed ${seed}: ${found.end} after ${found.steps} steps, tick ${found.tick}, strikes ${found.strikes.length}`);
  for (const r of rows) console.log(`  ${r.body}, ${r.card}: strikes ${r.strikes}, with a tell ${r.told}, tell ${r.least} to ${r.most} ticks, listed ${r.listed}, a mark on the floor ${r.marked}, the wind-up ${r.wound}`);

  it('ends on enough strikes, each with its tell, and a warning in every tell the picture held: a mark on the floor or the wind-up', () => {
    expect(found.end).toBe('enough');
    expect(helperStrikesSeen(found.strikes)).toBeGreaterThanOrEqual(ENOUGH);
    for (const s of found.strikes) {
      const what = `tick ${s.tick}, helper ${s.id} (${s.body}), card ${s.card}`;
      expect(s.tell, `${what}: a tell before the strike`).not.toBeNull();
      const t = s.tell!;
      expect(t.until, `${what}: the tell has a length`).toBeGreaterThan(t.since);
      if (t.listed) expect(t.marked || t.wound, `${what}: a warning in its tell (a mark on the floor ${t.marked}, the wind-up ${t.wound})`).toBe(true);
    }
  });

  it('counts every strike once in its rows', () => {
    let strikes = 0;
    let listed = 0;
    for (const r of rows) {
      strikes += r.strikes;
      listed += r.listed;
      expect(r.told).toBeLessThanOrEqual(r.strikes);
      expect(r.least).toBeLessThanOrEqual(r.most);
      expect(r.marked).toBeLessThanOrEqual(r.told);
      expect(r.wound).toBeLessThanOrEqual(r.told);
    }
    expect(strikes).toBe(found.strikes.length);
    expect(listed).toBe(helperStrikesSeen(found.strikes));
  });

  it('writes nothing into the rules: a plain ride of the same steps, with no reading, stands as this one', () => {
    const plain = make();
    const other = new SceneModel();
    for (let k = 0; k < found.steps; k++) other.tick(plain.state, plain.step(standInputs(plain.state, hz)).events);
    expect(stands(plain)).toBe(stands(sim));
  });
});
