import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { layItem } from '../../../src/scenes/level/table';
import { eliteSlots } from '../../../src/sim/director/index';
import { bodyId } from '../../../src/sim/enemies/index';
import { elitePairBend } from '../../../src/world/bodies/elite-pair';
import { hold } from '../../../src/world/sheets/pack';
import { makeBed } from '../../sim/enemies/driver';
import { recorder } from '../marks/raster';

it.each([[2, 'Briar Thrall', 2], [4, 'Sand Wraith', 1]] as const)(
  'LA%i %s stays planted and cuts across each locked hazard', (land, name, cuts) => {
    for (const pack of ['common', 'la' + land]) hold(JSON.parse(readFileSync('public/assets/' + pack + '/pack.json', 'utf8')));
    const bed = makeBed(4, undefined, `LA${land}.4`);
    const { data, state } = bed;
    const body = bodyId(data, 'LA' + land, name);
    if (cuts === 2) expect(eliteSlots(data, data.level(state.meta.start.level))).toContainEqual(
      expect.objectContaining({ body, form: 'elite' }));
    const { x, y } = state.rider.pos;
    const e = bed.put(body, 'elite', { x: x + .55, y: y + .25 });
    const scene = new SceneModel();
    const locks: number[] = [];
    let loaded = 0, crossed = 0;
    for (let i = 0; i < 230 && crossed < cuts; i++) {
      bed.step();
      scene.tick(state, bed.events.splice(0));
      if (!e.act || (e.act.state !== 'tell' && e.act.state !== 'strike')) continue;
      const q = scene.list(state, .5).find(row => row.kind === 'enemy' && row.id === e.id)!;
      const { sink } = recorder(1 / 64, state.clock.tick);
      const shape = state.hazards.find(a => a.ownerId === e.id)?.shape;
      if (shape?.kind !== 'sector' && shape?.kind !== 'box') throw Error('Missing cone or clamp');
      const angle = shape.kind === 'sector' ? shape.dir : Math.atan2(shape.hy, shape.hx);
      layItem(q, { ...sink, picture(key, px, py, w, h, rot) {
        if (!key.includes(body)) return;
        const bend = elitePairBend(q, sink, key, px, py, w, h, rot)!;
        expect(bend.from).toBe(0);
        const forward = bend.dx * Math.cos(angle) + bend.dy * Math.sin(angle);
        const side = bend.dy * Math.cos(angle) - bend.dx * Math.sin(angle);
        if (q.state === 'tell') {
          if (shape.kind === 'box') expect(forward).toBeCloseTo(0, 6);
          loaded = side;
        } else {
          expect(forward).toBeGreaterThan(0);
          if (q.stateSince === state.clock.tick) locks.push(angle);
          if (side * loaded < -1e-6) {
            crossed++;
            loaded = 0;
          }
        }
      } }, undefined, false, state);
    }
    expect(crossed).toBe(cuts);
    expect(locks).toHaveLength(cuts);
    if (cuts === 2) expect(Math.cos(locks[0]! - locks[1]!)).toBeCloseTo(Math.cos(35 * Math.PI / 180));
  });
