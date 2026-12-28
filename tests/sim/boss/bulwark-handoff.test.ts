import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildData, buildModules, createSim, firstRideStart, STEER_GRID } from '../../../src/sim/index';
import { RIDGE_RULE } from '../../../src/sim/enemies/ridges';
import { seenSpent } from '../../../src/sim/contract/seen';

it('LA4.4 keeps the Golem’s rear gap and moving Slam edges beside a live sand ridge', () => {
  const data = buildData();
  const level = 'LA4.4';
  const sim = createSim({ ...firstRideStart(data), level, firstRun: false }, 1, 'computer', buildModules());
  const { state, ctx } = sim;
  state.clock.wave = ctx.ticks(data.level(level).fights[0]!.atS) - 1;
  const scene = new SceneModel();
  const liveLands = new Set<string | undefined>();
  let warned = false, besideRidge = false;
  let firstInner: number | undefined, lastInner = 0, lastOuter = 0;

  // Circle close enough for G4 after the second Shove, while its ridge still stands.
  for (let i = 0; i < ctx.ticks(20); i++) {
    state.rider.hp = state.rider.maxHp;
    sim.step(i % 10 ? [] : [{
      type: 'steer', x: Math.round(STEER_GRID*Math.cos(i/35)), y: Math.round(STEER_GRID*Math.sin(i/35)),
    }]);
    const slam = state.hazards.find(h => h.card === 'G4' && h.ownerId === state.boss?.enemyId);
    if (!slam && !warned) continue;
    const items = scene.list(state, .5);
    if (!slam) {
      expect(items.some(item => item.crestLand !== undefined)).toBe(false);
      expect(besideRidge).toBe(true);
      expect(lastInner).toBeGreaterThan(firstInner!);
      expect([...liveLands]).toEqual(['LA4']);
      return;
    }
    const item = items.find(row => row.kind === 'hazard' && row.id === slam.id && !row.line)!;
    if (slam.phase !== 'live' || seenSpent(slam)) {
      expect(item.crestLand).toBeUndefined();
      if (slam.phase === 'tell') warned = true;
      continue;
    }
    const s = slam.shape;
    if (s.kind !== 'sector') throw new Error('Expected a Bulwark Slam sector');
    expect(warned).toBe(true);
    liveLands.add(item.crestLand);
    expect([item.x, item.y, item.part?.inner ?? item.size2, item.part?.outer ?? item.size,
      item.part?.angle ?? item.angle, item.part?.arc ?? item.arc])
      .toEqual([s.x, s.y, s.rInner, s.rOuter, s.dir, s.halfAngle]);
    besideRidge ||= state.hazards.some(h => h.attack === RIDGE_RULE && h.phase === 'live');
    firstInner ??= s.rInner;
    expect(s.rOuter).toBeGreaterThan(lastOuter);
    lastInner = s.rInner;
    lastOuter = s.rOuter;
  }
  throw new Error('LA4.4 did not finish a Bulwark Slam');
}, 30_000);
