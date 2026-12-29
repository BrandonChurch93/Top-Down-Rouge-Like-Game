import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../src/scenes/level/model';
import { STEER_GRID, seenSpent } from '../../src/sim/contract';
import { BILE_POOL } from '../../src/sim/enemies/lands/la3';
import { fieldPainter } from '../../src/world/bodies/field-motion';
import { drop, hold, type PackJson } from '../../src/world/sheets/pack';
import { recorder } from '../scenes/level/run';
import { besideLine, cardOf, nearOf } from '../sim/enemies/driver';
import { made, standOutStart } from '../sim/weapons/made_loop';

it.for([.8, 1.1])('trails the locked Leech bite %s L from the rail and warns only for a clean landing', (gap, { onTestFinished }) => {
  for (const name of ['common', 'la3']) {
    const pack = JSON.parse(readFileSync('public/assets/' + name + '/pack.json', 'utf8')) as PackJson;
    hold(pack);
    onTestFinished(() => drop(pack));
  }
  const run = made('LA3.5', null), { state, ctx } = run.sim;
  standOutStart(run);
  const scene = new SceneModel(), look = 'enemy_la3_marsh_leech';
  const e = run.modules.enemies.spawn(state, ctx, { body: look, form: 'regular',
    pos: besideLine(state, 1, 1), hpMult: 1, hp: null, slot: -1 });
  const side = Number(e.ai.side), rail = ctx.data.number('bridge_width_L') / 2;
  state.rider.pos.y = state.rider.prev.y = -side * (rail - gap);
  e.pos = e.prev = besideLine(state, side, nearOf(cardOf('Cut-in')));
  const start = state.rider.pos.x;
  let swept = 0, crossed = false, landing = -1, hits = 0;
  for (let i = 0; i < ctx.ticks(4); i++) {
    const act = e.act;
    const dir = act?.state === 'tell' && act.until - state.clock.tick <= 9 ? -1 :
      act?.state === 'strike' || act?.state === 'recover' ? 1 : 0;
    const { events } = run.sim.step([{ type: 'steer', x: dir * STEER_GRID, y: 0 }]);
    scene.tick(state, events);
    hits += events.filter(ev => ev.type === 'riderHit' && ev.from === e.id).length;
    const now = state.clock.tick, rows = scene.list(state, 1);
    const body = rows.find(q => q.kind === 'enemy' && q.id === e.id)!;
    const rec = recorder();
    fieldPainter(look)!(body, { ...rec.sink, now });
    const trail = rec.pictures.find(p => p.frame === 'fx-pulse/streak');
    const cut = state.hazards.find(h => h.ownerId === e.id && h.shape.kind === 'box' && h.phase === 'live' && !seenSpent(h));
    if (cut?.shape.kind === 'box') {
      const { x, y, hx, hy, w } = cut.shape;
      expect(trail).toBeDefined();
      expect(trail!.x).toBeCloseTo(x);
      expect(trail!.y).toBeCloseTo(y);
      expect(trail!.sx * trail!.sy).toBeCloseTo(4 * w * Math.hypot(hx, hy));
      expect(Math.sin(trail!.rot)).toBeCloseTo(-side);
      expect(Math.abs(y) + trail!.sx / 2).toBeLessThan(rail);
      swept++;
    } else expect(trail).toBeUndefined();
    if (e.act?.state === 'strike' && state.rider.pos.x > start) crossed = true;
    const bile = state.hazards.find(h => h.ownerId === e.id && h.own['hand'] === BILE_POOL);
    if (gap === .8 && e.act?.state === 'recover') {
      expect(Math.abs(e.pos.y)).toBeCloseTo(rail - e.radius);
      expect(bile).toBeUndefined();
      expect(swept).toBeGreaterThan(1);
      return;
    }
    if (!bile) continue;
    if (landing < 0) {
      landing = now;
      expect(bile.shape).toMatchObject({ kind: 'circle', ...e.pos });
      expect(Math.abs(e.pos.y)).toBeGreaterThan(rail - .5);
    }
    const ring = rows.find(q => q.kind === 'hazard' && q.id === bile.id)!;
    expect(ring.form).toBe(bile.phase);
    if (bile.phase === 'live') {
      expect(now - landing).toBe(ctx.ticks(.6));
      expect(crossed).toBe(true);
      expect(hits).toBe(1);
      expect(swept).toBeGreaterThan(1);
      return;
    }
  }
  expect.fail('no bank landing');
});
