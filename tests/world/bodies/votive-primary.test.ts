import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { num } from '../../../src/sim/enemies/reads';
import { fieldPainter } from '../../../src/world/bodies/field-motion';
import { drop, showSheet, type PackJson } from '../../../src/world/sheets/pack';
import { makeBed } from '../../sim/enemies/driver';
import { recorder } from '../marks/raster';

it('burns the standing Votive Censer wick to the lid and extinguishes it on the first blast tick', ({ onTestFinished }) => {
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la8/pack.json', 'utf8'));
  const look = 'enemy_la8_votive_censer', key = 'field-la8/' + look;
  showSheet(pack, pack.frames[key]!.sheet, true);
  onTestFinished(() => drop(pack));
  const bed = makeBed(undefined, undefined, 'LA8.6'), scene = new SceneModel();
  const { state, ctx } = bed, rider = state.rider.pos;
  const e = bed.put(look, 'regular', { x: rider.x + num('Lit Fuse, Sapper', 'range_L')/2, y: rider.y });
  e.slowMult = 0;
  const wick: number[] = [];
  for (let i = 0; i < ctx.ticks(6); i++) {
    bed.step();
    scene.tick(state, bed.events.splice(0));
    const row = scene.list(state, 1).find(q => q.kind === 'enemy' && q.id === e.id);
    if (!row || row.card !== 'Lit Fuse, Sapper') continue;
    const { sink, parts } = recorder(0, state.clock.tick);
    let pose: [number, number, number, number] | undefined;
    sink.picture = (name, x, y, _w, h, rot) => { if (name === key) pose = [x, y, h, rot]; };
    fieldPainter(look)!(row, sink);
    const spark = parts.find(p => p.shape === 'diamond' && p.colour === 0xffefc5);
    if (row.state === 'strike') {
      expect(state.departed.find(d => d.enemyId === e.id)!.tick).toBe(state.clock.tick);
      expect(spark).toBeUndefined();
      expect(wick[0]).toBeLessThan(.32);
      expect(wick.at(-1)).toBeCloseTo(.4, 2);
      expect(wick.length).toBeGreaterThan(1);
      return;
    }
    if (row.state !== 'tell') continue;
    expect(spark).toBeDefined();
    const [x, y, h, rot] = pose!;
    wick.push(1 + ((spark!.y-y)*Math.cos(rot) - (spark!.x-x)*Math.sin(rot))/h);
  }
  throw Error('Missing retained Lit Fuse strike');
});
