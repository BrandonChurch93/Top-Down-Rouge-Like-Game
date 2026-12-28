import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import type { WorldItem } from '../../../src/contracts/world';
import { arriveLA2 } from '../../../src/world/bodies/arrive-la2';
import { made, put, standOutStart, step } from '../../sim/weapons/made_loop';
import { item } from '../marks/raster';

it.each([['event', 'briar_thrall'], ['event', 'dire_wolf'], ['event', 'bramble_pod'],
  ['helper', 'briar_thrall'], ['helper', 'dire_wolf']])(
  'plants the painted %s %s only on a free field arrival', (form, name) => {
    const look = 'enemy_la2_' + name;
    const pose = (patch: Partial<WorldItem>) => arriveLA2(item('enemy', { look, form, speed: 1, ...patch }),
      'field-la2/' + look + '_stride', -1, 1, .2, .3);
    const regular = pose({ form: 'regular' });
    expect(regular).toBeDefined();
    expect(pose({ fieldRecruit: true })).toEqual(regular);
    expect(pose({})).toBeUndefined();
    for (const cue of [{ huntEntry: 0 }, { splitterAge: 0 }, { raiseRise: 0 }, { rallyRise: 0 },
      { heldSince: 0 }, { form: 'boss' }]) {
      expect(pose({ fieldRecruit: true, ...cue })).toBeUndefined();
    }
  });

it('finishes the Thrall plant when contact opens and gives the wolf and shield different landings', () => {
  const run = made('LA2.1', null);
  standOutStart(run);
  const { state, ctx } = run.sim, scene = new SceneModel();
  const e = put(run, 'enemy_la2_briar_thrall', { x: state.rider.pos.x + 3, y: state.rider.pos.y });
  const span = ctx.ticks(ctx.data.number('arrival_grace_s'));
  for (let i = 0; i <= span; i++) {
    scene.tick(state, step(run));
    const q = scene.list(state, 0).find(o => o.kind === 'enemy' && o.id === e.id)!;
    const t = (state.clock.tick - q.since! - (q.heldTicks ?? 0))/span;
    const bend = arriveLA2(q, 'field-la2/' + q.look, -1, 1, 0, t);
    expect(!!bend).toBe(!e.contact);
    if (i === 0) {
      expect(bend!.dx).toBeGreaterThan(0);
      function pose(name: string, phase: number, patch: Partial<WorldItem> = {}) {
        const look = 'enemy_la2_' + name;
        return arriveLA2({ ...q, look, ...patch }, 'field-la2-tough/' + look + '_stride', 1, 1, 0, phase);
      }
      expect(pose('dire_wolf', .33)!.dy).toBeGreaterThan(0);
      expect(pose('barkskin_treant', .33)!.dy).toBeLessThan(0);
      expect(pose('barkskin_treant', .7)!.dy).toBeGreaterThan(0);
      expect(pose('briar_thrall', .2, { raiseRise: .5 })).toBeUndefined();
      expect(pose('dire_wolf', .2, { speed: 0 })).toBeUndefined();
      expect(pose('relic_stag', .2)).toBeUndefined();
    }
  }
  expect(e.contact).toBe(true);
});
