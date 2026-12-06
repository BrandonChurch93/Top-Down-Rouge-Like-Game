// The hurt's outline after a LORD'S hit, by the rules themselves (O366; kit/addenda/012-sizes-and-lengths.md,
// rule 7: the outline lasts `the safety which that hit starts`, `safety_after_hit_s` or `lord_hit_grace_s`): a
// land's tenth level begun at its lord as the lords' own test begins it (tests/sim/boss/lords/ride-suite.ts
// l.146 and l.147), the stick never touched, `keptAlive` on (src/sim/contract/types.ts l.118), until a hit of
// the lord's own lands. The rider's item is the scene's own, of the rules' own event; the painter lays it.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { settingNumber } from '../../../src/data/index';
import { buildData, buildModules, createSim, enemyById, firstRideStart } from '../../../src/sim/index';
import type { LevelId } from '../../../src/sim/index';
import { ticksOf } from '../../../src/sim/contract/ticks';
import { SceneModel } from '../../../src/scenes/level/model';
import { lineNumber } from '../../../src/world/bodies/plan';
import { SAFETY_RING, poseAt, riderPainter } from '../../../src/world/rider/index';
import type { FrameBook } from '../../../src/world/rider/index';
import { copy } from '../../scenes/level/run';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's time limit is a named number of its own, and none stands on
// vitest's. This file rides the rules' own loop.
const LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: LIMIT_MS });

const every: FrameBook = () => ({ wL: 1, hL: 2, ax: 0.5, ay: 0.9 });
/** The seed of the proofs (the lead's order). */
const SEED = 20261202;
/** The test's own patience, in steps of the rules: no number of the game. */
const PATIENCE = 6000;
const LEVEL = 'LA1.10' as LevelId;

/** How many pictures of the outline the painter lays for the item at a time (the flash's own left out by `flags` 0). */
function outline(item: WorldItem, now: number): number {
  let n = 0;
  // A whole key's white shape is made at the draw (`shapeOf`; no pack holds its `flash-` frame since the lead's
  // ruling of Dec 4, 2026, 11:03 PM MT): a shape counts as the stored frame it was.
  const sink: WorldSink = { now, add: () => { throw new Error('the painted rider lays no stand-in shape'); }, picture: (f) => { if (f.split('/')[1]!.startsWith('flash-')) n++; }, shapeOf: () => { n++; } };
  riderPainter(every)({ ...item, flags: 0 }, sink);
  return n;
}

describe('the hurt\'s outline after a lord\'s hit: the rider\'s painter on the scene\'s own item, the rules\' own ride', () => {
  it('stands for lord_hit_grace_s from the tick of the lord\'s hit, past the tick safety_after_hit_s would end it, and is gone on the tick that safety ends', () => {
    const data = buildData();
    const sim = createSim({ ...firstRideStart(data), level: LEVEL, firstRun: false, keptAlive: true }, SEED, 'computer', buildModules());
    const row = data.level(LEVEL);
    const lordAt = row.fights.findIndex((f) => f.row.lord === true);
    expect(lordAt).toBeGreaterThanOrEqual(0);
    sim.state.fightsDone = row.fights.map((_, i) => i).filter((i) => i < lordAt);
    sim.state.clock.wave = sim.ctx.ticks(row.fights[lordAt]!.atS) - 1;
    const model = new SceneModel();
    const rider = (): WorldItem => copy(model.list(sim.state, 0)).find((it) => it.kind === 'rider' && it.form !== SAFETY_RING)! as unknown as WorldItem;
    let hit = false;
    for (let i = 0; i < PATIENCE && !hit; i++) {
      const overlay = sim.state.run.overlay;
      const due = overlay !== null && sim.state.run.gateTick >= overlay.inputFrom;
      const report = sim.step(due && overlay.kind === 'hand' ? [{ type: 'pick', position: 0 }] : due && overlay.kind === 'chest' ? [{ type: 'prompt', prompt: 'chestCollect' }] : []);
      model.tick(sim.state, report.events);
      for (const e of report.events) {
        if (e.type !== 'riderHit' || e.from < 0) continue;
        const by = enemyById(sim.state, e.from);
        hit = hit || (by !== undefined && by.form === 'boss' && by.hpClass === 'Lord');
      }
    }
    expect(hit, 'a hit of the lord\'s own landed within the test\'s patience').toBe(true);
    const at = sim.state.clock.tick;
    const grace = ticksOf(settingNumber('lord_hit_grace_s'));
    const safety = ticksOf(settingNumber('safety_after_hit_s'));
    expect(grace).toBeGreaterThan(safety);
    let item = rider();
    let last = item;
    expect(item.hitAt).toBe(at);
    expect(item.endAt).toBe(at + grace);
    expect(sim.state.rider.safetyUntil).toBe(at + grace);
    for (let now = at; now < at + grace; now++) {
      expect(sim.state.clock.tick, 'no overlay stopped the world inside the safety').toBe(now);
      expect(outline(item, now), `tick ${now - at} of the safety`).toBeGreaterThan(0);
      expect(poseAt(item, now).hurt).toBeGreaterThanOrEqual(lineNumber('edge_dark_L'));
      last = item;
      model.tick(sim.state, sim.step([]).events);
      item = rider();
    }
    expect(sim.state.clock.tick).toBe(at + grace);
    // the item of the safety's last tick, drawn on the tick the safety ends: the outline is gone
    expect(outline(last, at + grace)).toBe(0);
    expect(poseAt(last, at + grace).hurt).toBe(0);
    // and so is the scene's own item of that tick, where no later hit has landed on it
    if (item.hitAt === at) expect(outline(item, at + grace)).toBe(0);
  });
});
