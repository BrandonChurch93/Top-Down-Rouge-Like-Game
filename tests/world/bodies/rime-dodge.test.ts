import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { WorldSink } from '../../../src/contracts/world';
import { SceneModel } from '../../../src/scenes/level/model';
import { STEER_GRID } from '../../../src/sim/contract/index';
import { bodyId } from '../../../src/sim/enemies/index';
import { fieldPainter } from '../../../src/world/bodies/field-motion';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { made, put, standOutStart, step } from '../../sim/weapons/made_loop';
import { recorder } from '../marks/raster';

it('raises the carried Rime spear, holds aim through a dodge and releases on the locked line', () => {
  const run = made('LA5.3', null);
  standOutStart(run);
  const { state, data } = run.sim;
  const scene = new SceneModel();
  const rider = state.rider;
  const enemy = put(run, bodyId(data, 'LA5', 'Rime Javelineer'), { x: rider.pos.x - 3.5, y: rider.pos.y });
  function advance(dodge = false) {
    const events = step(run, dodge ? [{ type: 'steer', x: 0, y: STEER_GRID }] : []);
    expect(events.some(e => e.type === 'riderHit')).toBe(false);
    scene.tick(state, events);
  }
  for (let i = 0; i < 240 && !enemy.act; i++) advance();
  expect(enemy.act?.state).toBe('tell');
  const { since, until } = enemy.act!;
  const dir = { ...enemy.act!.dir };
  const pack = JSON.parse(readFileSync('public/assets/la5/pack.json', 'utf8')) as PackJson;
  hold(pack);
  try {
    const paint = () => {
      const item = scene.list(state, 1).find(i => i.kind === 'enemy' && i.id === enemy.id)!;
      const { sink, parts } = recorder(0, state.clock.tick);
      const cuts: Parameters<WorldSink['picture']>[] = [];
      sink.picture = (...args) => { cuts.push(args); };
      fieldPainter(item.look)!(item, sink);
      return { body: cuts.at(-1)!, parts };
    };
    const draw = (tick: number) => {
      while (state.clock.tick < tick) advance();
      const { body, parts } = paint();
      expect(body[0]).toMatch(/javelineer_tell$/);
      const [, x, y, w, h, rot] = body;
      const bend = body[12]!;
      expect(rot).toBeCloseTo(0);
      const grip = parts.filter(p => p.colour === 0xc28a60)[1]!;
      expect(grip.y).toBeCloseTo(y + (43/192 - 1)*h + bend.dy);
      expect(Math.abs(grip.x - (x + (52/192 - .5)*w + bend.dx))).toBeLessThan(Math.abs(w)*.02);
      const sight = parts.find(p => p.colour === 0xcd2449)!;
      expect(sight.y).toBeCloseTo(y + ((42 + 8*dir.y)/192 - 1)*h + bend.dy);
      return sight.y;
    };
    const low = draw(since + Math.floor((until - since)/3));
    const held = draw(since + Math.ceil(2*(until - since)/3));
    expect(held).toBeLessThan(low);
    advance(true);
    expect(draw(until - 1)).toBeCloseTo(held);
    expect(state.hazards.some(h => h.ownerId === enemy.id)).toBe(false);
    advance();
    const release = paint();
    expect(release.body[0]).toMatch(/javelineer_strike$/);
    expect(release.parts.some(p => p.colour === 0xcd2449)).toBe(false);
    const shot = state.hazards.find(h => h.ownerId === enemy.id && h.phase === 'live')!;
    const origin = { ...enemy.pos };
    for (let i = 0; i < 36; i++) {
      const s = shot.shape;
      if (s.kind !== 'capsule') throw Error('missing javelin');
      expect(s.y1 - origin.y).toBeCloseTo((s.x1 - origin.x)*dir.y/dir.x);
      if (s.x1 > rider.pos.x) return;
      advance();
    }
    throw Error('javelin did not pass the dodging rider');
  } finally {
    drop(pack);
  }
});
