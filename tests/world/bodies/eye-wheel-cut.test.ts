import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { STEER_GRID, seenSpent } from '../../../src/sim/contract';
import { fieldPainter } from '../../../src/world/bodies/field-motion';
import { drop, hold } from '../../../src/world/sheets/pack';
import { besideLine, cardOf, nearOf } from '../../sim/enemies/driver';
import { made, standOutStart } from '../../sim/weapons/made_loop';
import { recorder } from '../../scenes/level/run';

it.each([
  { name: 'Eye-Wheel', land: 'la8', level: 'LA8.6', look: 'enemy_la8_brazen_eye_wheel' },
  { name: 'Hellhound', land: 'la6', level: 'LA6.6', look: 'enemy_la6_hellhound' },
] as const)('trails only the live $name cut and skids without a second strike as the rider crosses', ({land, level, look}) => {
  const packs = ['common',land].map(p => JSON.parse(readFileSync('public/assets/'+p+'/pack.json','utf8')));
  for (const pack of packs) hold(pack);
  try {
    const run = made(level, null), { state, ctx } = run.sim;
    standOutStart(run);
    const e = run.modules.enemies.spawn(state, ctx, { body: look, form: 'regular', tougher: true,
      pos: besideLine(state, 1, 1), hpMult: 1, hp: null, slot: -1 });
    e.pos = e.prev = besideLine(state, Number(e.ai.side), nearOf(cardOf('Cut-in')));
    const scene = new SceneModel(), start = state.rider.pos.x;
    let swept = 0, crossed = false, skid = false;
    for (let i = 0; i < ctx.ticks(4); i++) {
      const act = e.act;
      const dir = act?.state === 'tell' && act.until - state.clock.tick <= 9 ? -1 :
        act?.state === 'strike' || act?.state === 'recover' ? 1 : 0;
      const { events } = run.sim.step([{ type: 'steer', x: dir*STEER_GRID, y: 0 }]);
      scene.tick(state, events);
      if (!e.act) continue;
      const body = scene.list(state, 1).find(q => q.kind === 'enemy' && q.id === e.id)!;
      const { sink, pictures, parts } = recorder();
      fieldPainter(look)!(body, { ...sink, now: state.clock.tick });
      const trail = pictures.find(p => p.frame === 'fx-pulse/streak');
      const cut = state.hazards.find(h => h.ownerId === e.id && h.phase === 'live' && !seenSpent(h));
      if (cut?.shape.kind === 'box') {
        const { x, y, hx, hy, w } = cut.shape;
        expect(trail!.x).toBeCloseTo(x);
        expect(trail!.y).toBeCloseTo(y);
        expect(trail!.sx).toBeCloseTo(2*Math.min(w, Math.hypot(hx,hy)));
        expect(trail!.sx*trail!.sy).toBeCloseTo(4*w*Math.hypot(hx,hy));
        swept++;
      } else expect(trail).toBeUndefined();
      if (e.act.state === 'strike' && state.rider.pos.x > start) crossed = true;
      if (e.act.state === 'recover') {
        const sparks = parts.filter(p => p.shape === 'diamond' && p.colour === 0xffefc3);
        expect(pictures.some(p => p.frame === 'field-'+land+'-tough/'+look+'_strike')).toBe(true);
        expect(sparks.length).toBeGreaterThan(0);
        expect(sparks.every(p => Math.hypot(p.x-e.pos.x, p.y-e.pos.y) < e.radius)).toBe(true);
        skid = true;
        break;
      }
    }
    expect(swept).toBeGreaterThan(1);
    expect(crossed && skid).toBe(true);
  } finally { for (const pack of packs) drop(pack); }
});
