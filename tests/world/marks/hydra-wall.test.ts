import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildData, buildModules, createSim, firstRideStart } from '../../../src/sim';
import { hazard } from '../../../src/world/marks/paint';
import { bossBendLA3 } from '../../../src/world/bodies/boss-la3';
import { recorder } from './raster';

it('the Dread Hydra marks four early and six delayed spits on the locked wall', () => {
  const data = buildData();
  const sim = createSim({ ...firstRideStart(data), level: 'LA3.8', firstRun: false }, 20261204, 'computer', buildModules());
  const { state, ctx } = sim;
  state.build.weapons = [];
  const level = data.level('LA3.8');
  const fight = level.fights.findIndex(f => f.row.cardName === 'Fen Hydra-Spawn');
  const model = new SceneModel();
  state.clock.wave = ctx.ticks(level.fights[fight]!.atS) - 1;
  state.fightsDone = Array.from({ length: fight }, (_, i) => i);
  for (let i = 0; i < ctx.ticks(40); i++) {
    model.tick(state, sim.step([]).events);
    const wall = state.hazards.filter(h => h.card === 'M4');
    if (!wall.length) continue;
    const rows = model.list(state, 0);
    expect(wall).toHaveLength(10);
    const first = Math.min(...wall.map(h => h.liveAt));
    const second = first + ctx.ticks(data.number('hydra.wall.second_volley_s'));
    for (const h of wall) {
      const row = rows.find(r => r.id === h.id && r.kind === 'hazard' && !r.line && !r.edges)!;
      const beat = h.liveAt === first ? 1 : 2;
      expect(row).toMatchObject({ form: 'tell', mark: 'boltLine', strikeBeat: beat });
      const { sink, parts } = recorder(1 / 64, state.clock.tick);
      hazard(row, sink);
      const bars = parts.filter(p => p.shape === 'box' && p.sx < row.size && p.sy > row.size);
      expect(bars).toHaveLength(beat);
      const dx = row.x2 - row.x, dy = row.y2 - row.y;
      for (const bar of bars) {
        expect((bar.x - row.x) * dy - (bar.y - row.y) * dx).toBeCloseTo(0);
        expect(bar.sy).toBeLessThan(2 * row.size);
      }
    }
    // Ride between the two most widely separated neighbouring rays.
    const lanes = wall.map(h => rows.find(r => r.id === h.id && r.kind === 'hazard' && !r.line && !r.edges)!);
    const angles = lanes.map(r => Math.atan2(r.y2 - r.y, r.x2 - r.x));
    let gap = 0, aim = 0;
    for (let j = 1; j < angles.length; j++) {
      const delta = angles[j]! - angles[j - 1]!;
      const turn = Math.atan2(Math.sin(delta), Math.cos(delta));
      if (Math.abs(turn) > gap) { gap = Math.abs(turn); aim = angles[j - 1]! + turn / 2; }
    }
    const origin = lanes[5]!;
    const hp = state.rider.hp;
    const end = Math.max(...wall.map(h => h.endAt));
    for (let tick = state.clock.tick + 1; tick <= end; tick++) {
      const dx = origin.x + 4.5 * Math.cos(aim) - state.rider.pos.x;
      const dy = origin.y + 4.5 * Math.sin(aim) - state.rider.pos.y;
      const d = Math.hypot(dx, dy), speed = d > .06 ? 1000 / d : 0;
      model.tick(state, sim.step([{ type: 'steer', x: Math.round(dx * speed), y: Math.round(dy * speed) }]).events);
      if (tick !== first && tick !== second) continue;
      const frame = model.list(state, 0);
      const shots = frame.filter(r => r.kind === 'shot' && r.card === 'M4' && r.liveAt === tick);
      expect(shots).toHaveLength(tick === first ? 4 : 6);
      const body = frame.find(r => r.kind === 'enemy' && r.id === wall[0]!.ownerId)!;
      const bend = bossBendLA3(body, recorder(0, tick).sink,
        'field-la3-dread/' + body.look + '_strike', 0, 0, body.facing, 1, 0)!;
      expect(bend.pins?.points.some(p => p.du < 0) ?? false).toBe(tick === first);
    }
    expect(state.rider.hp).toBe(hp);
    expect(model.list(state, 0).some(r => r.card === 'M4' && (r.kind === 'shot' || r.kind === 'hazard'))).toBe(false);
    return;
  }
  throw new Error('No Ten-Glob Wall');
});
