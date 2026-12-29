import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import { SceneModel } from '../../src/scenes/level/model';
import { layItem } from '../../src/scenes/level/table';
import { STEER_GRID, type InputBody } from '../../src/sim/contract/inputs';
import { hold, drop, type PackJson } from '../../src/world/sheets/pack';
import { ANY, register, unregister } from '../../src/world/index';
import { hazard } from '../../src/world/marks/paint';
import { recorder } from '../scenes/level/run';
import { idByName } from '../sim/enemies/elites/bed';
import { made, step } from '../sim/weapons/made_loop';

it('rides around Twin-Blade Rush and behind the locked X-Cleave through recovery', () => {
  const run = made('LA6.1', null);
  const { state, ctx } = run.sim;
  const model = new SceneModel();
  const packs = ['common', 'la6'].map(p => JSON.parse(readFileSync('public/assets/' + p + '/pack.json', 'utf8')) as PackJson);
  const foe = run.modules.enemies.spawn(state, ctx, { body: idByName('Dread Champion').id,
    form: 'namedElite', pos: { x: -3.4, y: 0 }, hpMult: 1, hp: null, slot: -1 });
  const rush = 'Twin-Blade Rush, Dread Champion', finish = 'X-Cleave Finish, Dread Champion';
  let inputs: InputBody[] = [];
  let pivot = 0, tell = 0, live = 0, recover = 0;
  let locked = { x: 0, y: 0 };
  const routes = vi.spyOn(run.modules.rider, 'wayOut');
  try {
    for (const pack of packs) hold(pack);
    register('hazard', ANY, ANY, hazard);
    for (let i = 0; i < ctx.ticks(8); i++) {
      const events = step(run, inputs);
      inputs = [];
      model.tick(state, events);
      const act = foe.act;
      if (!act || (act.card !== rush && act.card !== finish)) continue;
      const now = state.clock.tick, pos = state.rider.pos;
      const rows = model.list(state, .5);
      const body = rows.find(r => r.kind === 'enemy' && r.id === foe.id)!;
      const rec = recorder();
      layItem(body, {...rec.sink, now}, undefined, false, state);
      const cut = rec.pictures.find(p => p.frame.includes('dread_champion'))!;
      expect(events.filter(e => e.type === 'riderHit')).toHaveLength(0);
      expect(body).toMatchObject({ state: act.state, card: act.card });
      if (act.state === 'tell' || act.state === 'strike') expect(cut.frame).toContain('dread_champion_' + act.state);
      if (act.card === rush) {
        if (act.state === 'tell' && now === act.since) inputs.push({ type: 'steer', x: 0, y: STEER_GRID });
        if (act.state === 'tell' && pos.y > 1.25) inputs.push({ type: 'steer', x: 0, y: 0 });
        if (act.state === 'recover') {
          expect(cut.frame).toMatch(/dread_champion$/);
          if (pivot++ === 0) inputs.push({ type: 'steer', x: STEER_GRID, y: 0 });
          routes.mockClear();
        }
        continue;
      }
      const cones = rows.filter(r => r.kind === 'hazard' && r.card === finish && !r.line && !r.edges);
      if (act.state === 'recover') {
        expect(cones).toHaveLength(0);
        expect(cut.frame).toMatch(/dread_champion$/);
        if (++recover === ctx.ticks(.8)) {
          expect(pivot).toBe(ctx.ticks(.25));
          expect(tell).toBe(ctx.ticks(.9));
          expect(live).toBe(ctx.ticks(.16));
          return;
        }
        continue;
      }
      if (tell === 0) {
        // The stop's prediction is stale: the mount moved during the pivot.
        locked = { ...act.dir };
        expect(routes.mock.calls.some(([, , marks]) => marks.length === 2 &&
          marks.every(m => m.shape.kind === 'sector' && m.from === act.until))).toBe(true);
      }
      expect(act.dir).toEqual(locked);
      expect(cones).toHaveLength(2);
      if (act.state === 'tell') {
        expect(rec.parts.filter(p => p.colour === 0xfff9cb)).toHaveLength(3);
        if (tell === 23) inputs.push({ type: 'steer', x: 0, y: -STEER_GRID });
        if (pos.y < -1) inputs.push({ type: 'steer', x: 0, y: 0 });
        tell++;
      } else if (act.state === 'strike') {
        expect((pos.x - foe.pos.x) * locked.x + (pos.y - foe.pos.y) * locked.y).toBeLessThan(0);
        for (const cone of cones) {
          const arc = recorder();
          layItem(cone, {...arc.sink, now}, undefined, false, state);
          expect(arc.parts.some(p => p.colour === 0xff7227)).toBe(true);
        }
        live++;
      }
    }
    expect.fail('no linked recovery');
  } finally {
    routes.mockRestore();
    unregister('hazard', ANY, ANY);
    for (const pack of packs) drop(pack);
  }
});
