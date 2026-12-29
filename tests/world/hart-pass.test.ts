import { expect, it } from 'vitest';
import { SceneModel } from '../../src/scenes/level/model';
import { asWorldItem } from '../../src/scenes/level/kinds';
import { runnerKit, runnerOwn } from '../../src/sim/boss/runner';
import { buildModules, createSim, STEER_GRID } from '../../src/sim/index';
import { hold, drop, type PackJson } from '../../src/world/sheets/pack';
import { paintBramble } from '../../src/world/hart-hinge';
import pack from '../../public/assets/la2/pack.json';
import { at, fightOf } from '../sim/boss/role-helpers';
import { BED_SEEDS, EveryTickRider, data, start } from '../sim/integration/bed';
import { recorder } from './marks/raster';

it('shows the rider a way off the one bramble that grew beneath the horse, only until clear', () => {
  const where = fightOf('Runner', false, 2), row = data.level(where.level), seed = BED_SEEDS[0];
  const sim = createSim({ ...start, level: where.level, firstRun: false, fieldZoomStart: 1,
    loadout: { ...start.loadout, starter: 'knight_lance' } }, seed, 'computer', buildModules());
  const { state, ctx } = sim, bed = new EveryTickRider(seed), scene = new SceneModel();
  const kit = runnerKit(data, 2);
  state.fightsDone = row.fights.map((_, i) => i).filter(i => i < where.fight);
  state.clock.wave = ctx.ticks(row.fights[where.fight]!.atS) - 1;
  const land = pack as unknown as PackJson;
  hold(land);
  let id: number | undefined;
  try {
    for (let i = 0; i < ctx.ticks(60) && !state.run.end; i++) {
      const fight = state.boss;
      const body = state.enemies.find(e => e.id === fight?.enemyId && !e.gone);
      const here = state.rider.pos;
      const steer = (p: typeof here) => {
        const k = STEER_GRID / (Math.hypot(p.x-here.x, p.y-here.y) || 1);
        return { type: 'steer' as const, x: Math.round((p.x-here.x)*k)+0, y: Math.round((p.y-here.y)*k)+0 };
      };
      const inputs = () => {
        if (!fight?.ring || !fight.own.runner || !body || state.run.overlay) return bed.inputs(state);
        const { head, solids } = runnerOwn(fight);
        if (id !== undefined) return [steer(body.pos)];
        if (solids.length) {
          const gap = (p: typeof here) => Math.hypot(p.x-here.x, p.y-here.y);
          return [steer(solids.reduce((a,b) => gap(a) < gap(b) ? a : b))];
        }
        const side = Math.cos(head)*(fight.ring.y-body.pos.y) - Math.sin(head)*(fight.ring.x-body.pos.x);
        const base = at(body.pos, head, -kit.caltrop.withinL / 2);
        return [steer(at(base, head + Math.sign(side) * Math.PI / 2, kit.caltrop.radiusL * 2 + data.number('rider_body_radius_L')))];
      };
      const { events } = sim.step(inputs());
      scene.tick(state, events);
      if (!state.field.barriers?.length) continue;
      const rows = scene.list(state, 1).filter(q => q.what === 'bramble' && q.form !== 'foot');
      const root = rows.find(q => id === undefined ? q.state === 'passing' : q.id === id);
      if (!root) continue;
      const { sink, parts } = recorder(.02, state.clock.tick);
      const hedge: number[] = [];
      sink.picture = (_key,_x,_y,_w,_h,_rot,_tint,alpha) => { hedge.push(alpha); };
      paintBramble(asWorldItem(root), sink);
      if (root.state === 'passing') {
        id = root.id;
        expect(parts.some(p => p.alpha > 0 && p.sx === root.size)).toBe(true);
        expect(hedge.some(a => a > 0)).toBe(true);
        expect([...parts.map(p => p.alpha), ...hedge].every(a => a < 1)).toBe(true);
      } else {
        expect(hedge.some(a => a === 1)).toBe(true);
        return;
      }
    }
    throw Error('Never left the overlapping bramble');
  } finally { drop(land); }
});
