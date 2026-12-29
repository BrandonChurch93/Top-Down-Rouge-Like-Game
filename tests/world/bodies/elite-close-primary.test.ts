import { readFileSync } from 'node:fs';
import { expect, it, onTestFinished } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { bendWeight } from '../../../src/scenes/level/bend';
import { eliteSlots } from '../../../src/sim/director';
import { bodyId } from '../../../src/sim/enemies';
import { lookFor } from '../../../src/world';
import { drop, showSheet, type PackJson } from '../../../src/world/sheets/pack';
import { makeBed } from '../../sim/enemies/driver';
import { pairAtItsStart } from '../../sim/enemies/pair-start';
import { recorder } from '../marks/raster';

it.each([[2, 'Barkskin Treant', 158, 72, 1], [4, 'Jackal Raider', 190, 104, 2]] as const)(
  'LA%i primary %s withdraws and drives its painted contact along each elite lock',
  (land, name, px, py, count) => {
    const bed = makeBed(4, undefined, `LA${land}.6`), { state, data } = bed;
    const slot = eliteSlots(data, data.level(state.meta.start.level)).find(s => s.body === bodyId(data, 'LA' + land, name))!;
    const key = 'field-la' + land + '/' + slot.body;
    const pack = JSON.parse(readFileSync('public/assets/la' + land + '/pack.json', 'utf8')) as PackJson;
    const cut = pack.frames[key]!;
    showSheet(pack, cut.sheet, true);
    onTestFinished(() => drop(pack));
    const e = bed.put(slot.body, slot.form, { x: state.rider.pos.x + .9, y: state.rider.pos.y });
    if (count === 2) pairAtItsStart(bed, e);
    const scene = new SceneModel(), hits: number[] = [];
    let brace: number | undefined;
    for (let i = 0; i < 240 && hits.length < count; i++) {
      bed.step();
      scene.tick(state, bed.events.splice(0));
      if (!e.act || (e.act.state !== 'tell' && e.act.state !== 'strike')) continue;
      const { dir, since } = e.act;
      const row = scene.list(state, .5).find(o => o.kind === 'enemy' && o.id === e.id)!;
      const { sink } = recorder(.01, state.clock.tick);
      sink.picture = (frame, _x, _y, w, h, rot, _rgb, _a, ax, ay, _add, _cut, bend) => {
        if (frame !== key) return;
        expect(bend, row.card).toBeDefined();
        const u = (px/cut.w-ax!)*w, v = (py/cut.h-ay!)*h;
        const share = bendWeight(bend!, v);
        const dx = u*Math.cos(rot)-v*Math.sin(rot)+share*bend!.dx-u;
        const dy = u*Math.sin(rot)+v*Math.cos(rot)+share*bend!.dy-(py-cut.h)*Math.abs(w)/cut.w;
        const along = dx*dir.x + dy*dir.y;
        if (row.state === 'tell') brace = along;
        else if (since === state.clock.tick) {
          expect(brace).toBeLessThan(0);
          expect(along).toBeGreaterThan(0);
          hits.push(row.angle);
          brace = undefined;
        }
      };
      lookFor(row.kind, row.look, row.form)!(row, sink);
    }
    expect(hits).toHaveLength(count);
    if (count === 2) expect(Math.cos(hits[0]! - hits[1]!)).toBeLessThan(0);
  });
