import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { resumeSim, STEER_GRID, ticksOf } from '../../../src/sim';
import { lordOwn } from '../../../src/sim/boss/lords';
import { paintNumbers } from '../../../src/world/marks/numbers';
import { hazard, strikesNow } from '../../../src/world/marks/paint';
import { made } from '../../sim/weapons/made_loop';
import { recorder } from './raster';

it('carries the Edict dashes through both saved gaps until the rider is struck on side three', () => {
  const run = made('LA8.10', null);
  const { modules } = run;
  let sim = run.sim;
  sim.state.due.bossWarning = sim.ctx.data.level('LA8.10').fights.findIndex(f => f.row.lord);
  modules.boss.warning(sim.state, sim.ctx);
  for (let i = 0; i < 1600; i++) {
    sim.step([]);
    const f = sim.state.boss;
    if (f?.stage !== 'fight') continue;
    const own = lordOwn(f);
    const boss = sim.state.enemies.find(e => e.id === f.enemyId)!;
    if (own.phase === 1 && boss.targetable)
      modules.enemies.damage(sim.state, sim.ctx, { enemyId: boss.id, amount: boss.maxHp, weapon: 'longbow', crit: false });
    if (own.card === 'R5' && own.step === 'tell') break;
  }
  const third = sim.state.hazards.find(h => h.card === 'R5' && h.own['side'] === 2)!;
  if (third.shape.kind !== 'box') throw new Error('expected a locked side');
  const target = third.shape;
  const first = third.liveAt;
  const opening = new SceneModel();
  opening.tick(sim.state, []);
  const sides = opening.list(sim.state, 0).filter(i => i.kind === 'hazard' && i.card === 'R5' && !i.line && !i.edges);
  expect(sides).toHaveLength(3);
  for (const side of sides) {
    expect(side.form).toBe('tell');
    const { sink, parts } = recorder(1 / 96, sim.state.clock.tick);
    hazard(side, sink);
    // Both long borders span the side even before its dashes start travelling.
    const half = Math.hypot(target.hx, target.hy);
    expect(parts.filter(p => p.shape === 'box' && p.sx > half && p.alpha > 0).length).toBeGreaterThanOrEqual(2);
  }
  const hits: number[] = [];
  function advance(offset: number) {
    const to = first + ticksOf(offset);
    while (sim.state.clock.tick < to) {
      const { x, y } = sim.state.rider.pos;
      const dx = target.x - x, dy = target.y - y;
      const distance = Math.hypot(dx, dy);
      const scale = distance > .14 ? STEER_GRID / distance : 0;
      const tick = sim.state.clock.tick;
      const result = sim.step([{ type: 'steer', x: Math.round(dx * scale), y: Math.round(dy * scale) }]);
      if (result.events.some(e => e.type === 'riderHit')) hits.push(sim.state.clock.tick);
      expect(sim.state.clock.tick).toBeGreaterThan(tick);
    }
  }
  function picture() {
    const model = new SceneModel();
    model.tick(sim.state, []);
    const items = model.list(sim.state, 0).filter(i => i.kind === 'hazard' && i.card === 'R5' && !i.line && !i.edges);
    const { sink, parts } = recorder(1 / 96, sim.state.clock.tick);
    const edge = items.find(i => i.id === third.id)!;
    hazard(edge, sink);
    const bright = paintNumbers().palette.bright;
    const dashes = parts.filter(p => p.shape === 'box' && p.colour === bright && p.sx > p.sy &&
      Math.abs((p.x - target.x) * target.hy - (p.y - target.y) * target.hx) < 1e-6);
    expect(dashes).toHaveLength(3);
    const live = items.filter(i => strikesNow(i, sink)).map(i => i.strikeBeat);
    const remaining = Math.hypot(target.x + target.hx - dashes[0]!.x, target.y + target.hy - dashes[0]!.y);
    return { live, remaining };
  }
  function gap() {
    sim.step([{ type: 'pause' }]);
    const before = picture();
    sim = resumeSim(JSON.parse(JSON.stringify(sim.saved())), modules);
    expect(picture()).toEqual(before);
    expect(before.live).toEqual([]);
    expect(sim.state.hazards.some(h => h.card === 'R5' && h.phase === 'live')).toBe(false);
    sim.step([{ type: 'resume' }]);
    return before.remaining;
  }
  advance(0);
  const start = picture();
  advance(.25);
  const early = gap();
  advance(.45);
  const middle = picture();
  advance(.70);
  const late = gap();
  advance(.90);
  expect(hits).toEqual([first + ticksOf(.90)]);
  expect(start.live).toEqual([1]);
  expect(early).toBeLessThan(start.remaining);
  expect(middle.live).toEqual([2]);
  expect(late).toBeLessThan(early);
});
