import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { layItem } from '../../../src/scenes/level/table';
import { eliteSlots } from '../../../src/sim/director/index';
import { bodyId } from '../../../src/sim/enemies/index';
import { eliteCloseBend } from '../../../src/world/bodies/elite-close';
import { hold } from '../../../src/world/sheets/pack';
import { makeBed } from '../../sim/enemies/driver';
import { pairAtItsStart } from '../../sim/enemies/pair-start';
import { recorder } from '../marks/raster';

it.each([[2, 'Barkskin Treant', 1], [4, 'Jackal Raider', 2]] as const)(
  'LA%i scheduled %s braces and drives the painted cut along every live lock', (land, name, count) => {
    for (const pack of ['common', 'la' + land]) hold(JSON.parse(readFileSync('public/assets/' + pack + '/pack.json', 'utf8')));
    const bed = makeBed(4, undefined, `LA${land}.6`);
    const { state, data } = bed;
    const slot = eliteSlots(data, data.level(state.meta.start.level)).find(s => s.body === bodyId(data, 'LA' + land, name))!;
    const rider = state.rider.pos;
    const e = bed.put(slot.body, slot.form, { x: rider.x + .9, y: rider.y });
    if (count === 2) pairAtItsStart(bed, e);
    const scene = new SceneModel();
    const hits: number[] = [];
    let braced = false;
    for (let i = 0; i < 240 && hits.length < count; i++) {
      bed.step();
      scene.tick(state, bed.events.splice(0));
      if (!e.act || (e.act.state !== 'tell' && e.act.state !== 'strike')) continue;
      const { dir, since } = e.act;
      const q = scene.list(state, .5).find(row => row.kind === 'enemy' && row.id === e.id)!;
      const { sink } = recorder(1 / 64, state.clock.tick);
      layItem(q, { ...sink, picture(key, x, y, w, h, rot) {
        if (!key.includes(e.body)) return;
        const bend = eliteCloseBend(q, sink, key, x, y, w, h, rot)!;
        expect(bend.from).toBe(0);
        const forward = bend.dx * dir.x + bend.dy * dir.y;
        if (q.state === 'tell') braced = forward < 0;
        else if (since === state.clock.tick) {
          expect(braced).toBe(true);
          expect(forward).toBeGreaterThan(0);
          hits.push(q.angle);
          braced = false;
        }
      } }, undefined, false, state);
    }
    expect(hits).toHaveLength(count);
    if (count === 2) expect(Math.cos(hits[0]! - hits[1]!)).toBeLessThan(0);
  });
