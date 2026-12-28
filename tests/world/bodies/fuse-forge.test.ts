import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { bodyId } from '../../../src/sim/enemies/bodies';
import { fuseForge } from '../../../src/world/bodies/fuse-forge';
import { FLAG } from '../../../src/world/sheets/words';
import { makeBed, VIEW_OF_ONE } from '../../sim/enemies/driver';
import { recorder } from '../marks/raster';

it.each([[4, 'Cinder Scarab'], [5, 'Shatter Wisp'], [6, 'Magma Imp']] as const)(
  'LA%i %s strains only in Deep Fuse W4 and holds fixed in reduced motion', (land, name) => {
    const bed = makeBed(1, VIEW_OF_ONE, `LA${land}.3`);
    const { state, ctx } = bed, scene = new SceneModel();
    const unit = bed.put(bodyId(ctx.data, 'LA' + land, name), 'elite',
      { x: state.rider.pos.x - 1.2, y: state.rider.pos.y });
    for (let i = 0; i < 180 && !unit.act; i++) bed.step(1, () => scene.tick(state, bed.events.splice(0)));
    const body = scene.list(state, 0).find(o => o.kind === 'enemy' && o.id === unit.id)!;
    expect(body.card).toBe('Deep Fuse, elite Sapper');
    const end = body.until!, w4 = Math.ceil(end - (end - body.stateSince!)/4);
    const draw = (tick: number, flags = body.flags, card = body.card) => {
      const { sink, parts } = recorder(0, tick);
      fuseForge({ ...body, flags, card }, sink, 'field-la' + land + '/' + body.look + '_tell', 0, 0, -1, 1, .1);
      return parts;
    };
    expect(draw(w4 - 1)).toHaveLength(0);
    expect(draw(w4).length).toBeGreaterThan(0);
    expect(draw(w4)).not.toEqual(draw(end - 1));
    expect(draw(end)).toHaveLength(0);
    expect(draw(end - 1, 0, 'Lit Fuse, Sapper')).toHaveLength(0);
    const fixed = draw(w4, FLAG.reduceMotion);
    expect(fixed.length).toBeGreaterThan(0);
    expect(fixed).toEqual(draw(end - 1, FLAG.reduceMotion));
  });
