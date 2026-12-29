import { expect, it } from 'vitest';
import { SceneModel } from '../../src/scenes/level/model';
import type { PictureSink } from '../../src/scenes/level/table';
import { buildModules, ticksOf } from '../../src/sim/index';
import { STEER_GRID } from '../../src/sim/contract/index';
import { hazard } from '../../src/world/marks/paint';
import { recorder } from '../world/marks/raster';
import { makeCore, SEED } from './helpers';

it('Rake the Furnace exposes the cage on contact and drags its links inside the moving head until release', () => {
  const model = new SceneModel();
  const core = makeCore('wide', SEED, () => {
    const m = buildModules();
    return { ...m, weapons: { ...m.weapons, fire() {} } };
  });
  core.rideAt('LA6.10');
  const s = core.state()!;
  const fights = core.data.level('LA6.10').fights;
  const index = fights.findIndex(f => f.row.lord);
  s.fightsDone = fights.slice(0, index).map((_, i) => i);
  s.clock.wave = ticksOf(fights[index]!.atS) - 1;
  core.onStep = (state, events) => model.tick(state, events);
  const rake = () => s.hazards.find(h => h.card === 'A4');
  for (let i = 0; i < ticksOf(25) && !rake(); i++) {
    s.rider.hp = s.rider.maxHp;
    expect(core.step()).toBe(true);
  }
  const h = rake()!;
  expect(h.phase).toBe('tell');
  if (h.shape.kind !== 'box') throw new Error('missing locked gash');
  const turn = Math.atan2(h.shape.hy, h.shape.hx);
  const boss = s.enemies.find(e => e.id === h.ownerId)!.pos;
  const dx = -Math.sin(turn), dy = Math.cos(turn);
  const side = (boss.x - s.rider.pos.x) * dx + (boss.y - s.rider.pos.y) * dy < 0 ? 1 : -1;
  core.steer(Math.round(side * STEER_GRID * dx), Math.round(side * STEER_GRID * dy));
  for (let i = 0; i < ticksOf(.35); i++) expect(core.step()).toBe(true);
  core.steer(0, 0);
  expect(Math.abs(dx * (s.rider.pos.x - h.shape.x) + dy * (s.rider.pos.y - h.shape.y))).toBeGreaterThan(h.shape.w);
  const row = () => model.list(s, 0).find(v => v.kind === 'hazard' && v.card === 'A4' && !v.line && !v.edges);
  while (s.clock.tick < h.liveAt) expect(core.step()).toBe(true);
  let frames = 0;
  while (s.clock.tick < h.endAt) {
    const box = h.shape;
    const half = Math.hypot(box.hx, box.hy);
    const pieces: Parameters<NonNullable<PictureSink['part']>>[] = [];
    const sink = Object.assign(recorder(.026, s.clock.tick).sink, {
      part(...args: Parameters<NonNullable<PictureSink['part']>>) { pieces.push(args); },
    });
    const item = row();
    expect(item?.form, `frame ${frames}`).toBe('live');
    hazard(item!, sink);
    expect(pieces[0]?.[0]).toContain('ashen_monarch_phase3_open');
    if (!frames) expect(pieces).toHaveLength(1);
    if (s.clock.tick === h.endAt - 1) expect(pieces).toHaveLength(2);
    for (const [, x, y, , , angle, , , , , , left, top, right, bottom] of pieces) {
      const front = (x - box.x) * Math.cos(turn) + (y - box.y) * Math.sin(turn);
      expect(angle).toBeCloseTo(turn);
      expect(front + left - x).toBeGreaterThanOrEqual(-half - 1e-8);
      expect(front + right - x).toBeLessThan(half);
      expect(Math.max(y - top, bottom - y)).toBeLessThan(box.w);
    }
    frames++;
    expect(core.step()).toBe(true);
  }
  expect(frames).toBe(h.endAt - h.liveAt);
  expect(row()?.liveBox).toBeUndefined();
});
