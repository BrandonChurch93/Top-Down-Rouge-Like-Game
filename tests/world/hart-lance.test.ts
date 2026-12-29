import { expect, it } from 'vitest';
import { SceneModel } from '../../src/scenes/level/model';
import { layItem } from '../../src/scenes/level/table';
import { runnerKit, runnerOwn } from '../../src/sim/boss/runner';
import { cutoffOwn } from '../../src/sim/boss/runner-la2';
import { buildModules, createSim, type InputBody, STEER_GRID } from '../../src/sim/index';
import { hold, drop, type PackJson } from '../../src/world/sheets/pack';
import pack from '../../public/assets/la2/pack.json';
import { at, fightOf } from '../sim/boss/role-helpers';
import { BED_SEEDS, EveryTickRider, data, start } from '../sim/integration/bed';
import { recorder } from './marks/raster';

it('rides level with the live Bramble Cutoff and trips the chest with the starter lance', () => {
  const where = fightOf('Runner', false, 2), row = data.level(where.level), seed = BED_SEEDS[0];
  const sim = createSim({ ...start, level: where.level, firstRun: false, fieldZoomStart: 1,
    loadout: { ...start.loadout, starter: 'knight_lance' } }, seed, 'computer', buildModules());
  const { state, ctx } = sim, bed = new EveryTickRider(seed), model = new SceneModel();
  const kit = runnerKit(data, 2);
  state.fightsDone = row.fights.map((_, i) => i).filter(i => i < where.fight);
  state.clock.wave = ctx.ticks(row.fights[where.fight]!.atS) - 1;
  let tripped = false, ready = false;
  const land = pack as unknown as PackJson;
  hold(land);
  try {
    for (let i = 0; i < ctx.ticks(60) && !state.run.end; i++) {
      const fight = state.boss;
      const body = state.enemies.find(e => e.id === fight?.enemyId && !e.gone);
      let inputs: InputBody[];
      if (!fight?.ring || !fight.own.runner || !body || state.run.overlay) inputs = bed.inputs(state);
      else {
        const head = runnerOwn(fight).head, link = cutoffOwn(fight);
        const side = Math.cos(head)*(fight.ring.y-body.pos.y) - Math.sin(head)*(fight.ring.x-body.pos.x);
        const base = at(body.pos, head, link.until > state.clock.tick ? .22 : -kit.caltrop.withinL / 2);
        const target = at(base, head + Math.sign(side) * Math.PI / 2, kit.caltrop.radiusL * 2 + data.number('rider_body_radius_L'));
        const here = state.rider.pos;
        const vector = (p: typeof here) => {
          const k = STEER_GRID / (Math.hypot(p.x-here.x, p.y-here.y) || 1);
          return { x: Math.round((p.x-here.x)*k)+0, y: Math.round((p.y-here.y)*k)+0 };
        };
        inputs = [{ type: 'steer', ...vector(target) }, { type: 'face', ...vector(body.pos), side: body.pos.x < here.x ? -1 : 1 }];
      }
      const { events } = sim.step(inputs);
      model.tick(state, events);
      if (!body || !fight?.own.runner || fight !== state.boss) continue;
      const link = cutoffOwn(fight);
      if (!link.until) continue;
      const hart = model.list(state, 1).find(q => q.kind === 'enemy' && q.id === body.id)!;
      if (hart?.hartHinge === 'ready') ready = true;
      if (link.hinge && !tripped) {
        expect(ready).toBe(true);
        expect(events).toContainEqual(expect.objectContaining({ type: 'enemyHit', id: body.id, weapon: 'knight_lance' }));
        expect(hart.hartHinge).toBe('open');
        tripped = true;
      }
      if (!tripped || !fight.open) continue;
      const { sink, parts } = recorder(.02, state.clock.tick);
      const sockets: { x: number; y: number }[] = [];
      sink.picture = (key, x, y, w, h, rot, _tint, _alpha, _ax, _ay, _add, _cut, bend) => {
        if (!key.endsWith('reliquary_hart_open')) return;
        // The clasp is above the crown's full-motion row on the kneeling cut.
        const u = w * 65 / 320, v = -h * 148 / 238;
        sockets.push({ x: x + u * Math.cos(rot) - v * Math.sin(rot) + (bend?.dx ?? 0),
          y: y + u * Math.sin(rot) + v * Math.cos(rot) + (bend?.dy ?? 0) });
      };
      layItem(hart, sink);
      const pin = parts.find(p => p.shape === 'disc' && p.colour === 0xd89a39)!;
      expect(pin.x).toBeCloseTo(sockets[0]!.x, 5);
      expect(pin.y).toBeCloseTo(sockets[0]!.y, 5);
      expect(fight.openUntil - state.clock.tick).toBe(ctx.ticks(data.number('hart.cutoff.open_s')));
      return;
    }
    throw Error(JSON.stringify({ready,tripped,tick:state.clock.tick,link:state.boss?.own['runner.la2']}));
  } finally { drop(land); }
}, 15000);
