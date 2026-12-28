import { expect, it } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { SceneModel } from '../../../src/scenes/level/model';
import { doubleBreak } from '../../../src/world/marks/double-break';
import { eliteContact } from '../../../src/world/marks/elite';
import { REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { cardOf } from '../../../src/world/marks/paint';
import { made, put, standOutStart, step } from '../../sim/weapons/made_loop';
import { recorder, sidesOf } from './raster';

it('breaks the regular Mud Lurker strip only while live, inside even a shortened diagonal seam', () => {
  const run = made('LA3.5', null);
  standOutStart(run);
  const s = run.sim.state, scene = new SceneModel();
  const e = put(run, 'enemy_la3_mud_lurker', { x: s.rider.pos.x + 2.9, y: s.rider.pos.y });
  for (let i = 0; i < 300; i++) {
    scene.tick(s, step(run));
    // Step out of the lock: a hit consumes this once-only hazard.
    if (e.act?.state === 'tell') s.rider.pos.y = e.pos.y + 1.5;
    if (e.act?.state === 'strike') break;
  }
  const row = scene.list(s, 0).find(q => q.kind === 'hazard' && q.maker === e.id && !q.line)!;
  expect(row).toMatchObject({ form: 'live', card: 'Erupt, Burrower', mark: 'fissure', contactLand: 'LA3' });
  const draw = (now: number, patch: Partial<WorldItem> = {}) => {
    const item = { ...row, ...patch };
    const { sink, parts } = recorder(0, now);
    doubleBreak(item, cardOf(item), sink);
    return parts;
  };
  const start = row.liveAt!, end = row.endAt!;
  const { sink, parts } = recorder(0, start);
  eliteContact(row, cardOf(row), sink);
  expect(parts).toEqual(draw(start));
  expect(draw(start).length).toBeGreaterThan(0);
  expect(draw(start)).not.toEqual(draw(start + 5));
  expect(draw(start, { flags: REDUCE_MOTION_BIT })).toEqual(draw(end - 1, { flags: REDUCE_MOTION_BIT }));
  expect(draw(end)).toEqual([]);
  expect(draw(start, { form: 'tell' })).toEqual([]);
  expect(draw(start, { card: 'Horn-Toss Fissure, Obsidian Scarab-Guard' })).toEqual([]);
  const angle = .8, c = Math.cos(angle), s1 = Math.sin(angle);
  for (let tick = start; tick < end; tick++) {
    const parts = draw(tick, { angle, x: 1, y: 2, x2: 1, y2: 2, size2: .34 });
    expect(parts.length).toBeGreaterThan(0);
    for (const part of parts) for (const { ax, ay } of sidesOf(part).sides) {
      expect(Math.abs((ax - 1)*c + (ay - 2)*s1)).toBeLessThan(.34);
      expect(Math.abs((ay - 2)*c - (ax - 1)*s1)).toBeLessThan(row.size);
    }
  }
});
