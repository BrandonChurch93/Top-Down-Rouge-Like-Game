import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { layItem } from '../../../src/scenes/level/table';
import { bodyId } from '../../../src/sim/enemies/index';
import { num } from '../../../src/sim/enemies/reads';
import { eruptBend } from '../../../src/world/bodies/erupt-body';
import { hold } from '../../../src/world/sheets/pack';
import { makeBed } from '../../sim/enemies/driver';
import { recorder } from '../marks/raster';

it.each([[2, 'Root Creeper', 'regular'], [3, 'Mud Lurker', 'regular'],
  [4, 'Dune Wyrmling', 'elite'], [5, 'Ice Burrower', 'regular']] as const)(
  'LA%i %s %s rises at exposure and breaks vertically before following each live strip', (land, name, form) => {
    for (const pack of ['common', 'la' + land]) hold(JSON.parse(readFileSync('public/assets/' + pack + '/pack.json', 'utf8')));
    const bed = makeBed(4, undefined, `LA${land}.4`);
    const { state } = bed;
    const card = form === 'elite' ? 'Double Break, elite Burrower' : 'Erupt, Burrower';
    const d = (num(card, 'digFrom_L') + num(card, 'digTo_L')) / 2;
    const { x, y } = state.rider.pos;
    const e = bed.put(bodyId(bed.data, 'LA' + land, name), form, { x: x - d, y });
    const scene = new SceneModel();
    const directions: number[] = [];
    let compressed = 0, breaks = 0;
    const count = form === 'elite' ? 2 : 1;
    for (let i = 0; i < 480 && directions.length < count; i++) {
      bed.step();
      scene.tick(state, bed.events.splice(0));
      if (!e.targetable || (e.act?.state !== 'tell' && e.act?.state !== 'strike')) continue;
      if (form === 'elite' && e.act.state === 'tell') state.rider.pos.y = y - num(card, 'range_L') / 2;
      const q = scene.list(state, .5).find(row => row.kind === 'enemy' && row.id === e.id)!;
      const { sink } = recorder(1 / 64, state.clock.tick);
      layItem(q, { ...sink, picture(key, px, py, w, h, rot) {
        if (!key.includes(e.body)) return;
        const bend = eruptBend(q, sink, key, px, py, w, h, rot)!;
        expect(bend.from).toBe(0);
        if (q.state === 'tell') {
          if (!compressed) compressed = bend.dy;
          expect(bend.dy).toBeGreaterThan(0);
          return;
        }
        const strip = state.hazards.find(a => a.ownerId === e.id && a.phase === 'live')?.shape;
        if (strip?.kind !== 'box') throw Error('Missing live fissure');
        const dx = bend.dx - bend.to * Math.sin(rot);
        const dy = bend.dy + bend.to * (Math.cos(rot) - 1);
        if (state.clock.tick === q.stateSince) {
          expect(compressed).toBeGreaterThan(0);
          compressed = 0;
          expect(dx).toBeCloseTo(0);
          expect(dy).toBeLessThan(0);
          breaks++;
        } else if (state.clock.tick - q.stateSince! === Math.ceil((q.until! - q.stateSince!) / (count === 2 ? 4 : 3))) {
          expect(dx * strip.hx + dy * strip.hy).toBeGreaterThan(0);
          expect(dx * strip.hy - dy * strip.hx).toBeCloseTo(0);
          directions.push(Math.atan2(strip.hy, strip.hx));
        }
      } }, undefined, false, state);
    }
    expect(breaks).toBe(count);
    expect(directions).toHaveLength(count);
    if (count === 2) expect(Math.cos(directions[1]! - directions[0]!)).toBeCloseTo(0);
  });
