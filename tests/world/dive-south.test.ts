import { expect, it } from 'vitest';
import { bendWeight } from '../../src/scenes/level/bend';
import { SceneModel } from '../../src/scenes/level/model';
import { bodyId } from '../../src/sim/enemies/index';
import { diveBendLA3 } from '../../src/world/bodies/dive-la3';
import { diveBendLA4 } from '../../src/world/bodies/dive-la4';
import { makeBed, VIEW_OF_ONE } from '../sim/enemies/driver';
import { recorder } from './marks/raster';

for (const [land, name, bend] of [
  ['LA3', 'Plague Mosquito', diveBendLA3],
  ['LA4', 'Desert Roc-Chick', diveBendLA4],
] as const) {
  it.each(['helper', 'event'] as const)(name + ' %s orbits and lands only on the live Dive tick', form => {
    const bed = makeBed(undefined, VIEW_OF_ONE, land === 'LA3' ? 'LA3.4' : 'LA4.4');
    const { state, ctx } = bed, rider = state.rider.pos;
    const e = bed.put(bodyId(bed.data, land, name), form, { x: rider.x - 5, y: rider.y });
    const scene = new SceneModel();
    const pose = (cut: string) => {
      const now = state.clock.tick;
      scene.tick(state, bed.events.splice(0));
      const row = scene.list(state, 0).find(x => x.kind === 'enemy' && x.id === e.id)!;
      expect(row.form).toBe(form);
      const key = 'field-' + land.toLowerCase() + '/' + row.look + cut;
      const draw = (fieldRecruit: boolean) => {
        const frame = { ...row, fieldRecruit };
        return bend(frame, recorder(0, now).sink, key, 0, 0, 1, 1, 0);
      };
      expect(draw(false)).toBeUndefined();
      return draw(true)!;
    };
    bed.step();
    expect(pose('').from).toBeLessThan(0);
    bed.step();
    expect(pose('_stride').from).toBeLessThan(0);
    for (let n = 0; !e.act && n < ctx.ticks(8); n++) bed.step();
    expect(e.act?.card).toBe('Dive, Flier');
    const ring = state.hazards.find(h => h.ownerId === e.id && h.mark?.kind === 'dive')!;
    bed.step(e.act!.until - state.clock.tick - 1);
    expect(pose('_tell').dy).toBeLessThan(0);
    bed.step(ring.liveAt - state.clock.tick - 1);
    const last = pose('_strike');
    expect(last.dy * bendWeight(last, 0)).toBeLessThan(0);
    bed.step();
    expect(ring.phase).toBe('live');
    expect(bendWeight(pose('_strike'), 0)).toBe(0);
  });
}
