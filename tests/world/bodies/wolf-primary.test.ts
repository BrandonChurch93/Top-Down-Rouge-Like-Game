import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { layItem } from '../../../src/scenes/level/table';
import { recoilChart } from '../../../src/scenes/level/recoil';
import { bodyId } from '../../../src/sim/enemies/index';
import { drop, showSheet, type PackJson } from '../../../src/world/sheets/pack';
import { cardOf, makeBed, nearOf, toItsSide } from '../../sim/enemies/driver';
import { recorder } from '../marks/raster';

it('keeps the primary Dire Wolf bite and leading paw on a steep locked Cut-in after a dodge', ({ onTestFinished }) => {
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la2/pack.json', 'utf8'));
  const base = 'field-la2/enemy_la2_dire_wolf';
  showSheet(pack, pack.frames[base]!.sheet, true);
  onTestFinished(() => drop(pack));
  const bed = makeBed(), { state } = bed, scene = new SceneModel();
  const p = state.rider.pos, n = nearOf(cardOf('Cut-in'));
  const e = toItsSide(bed, bed.put(bodyId(bed.data, 'LA2', 'Dire Wolf'), 'regular',
    { x: p.x + .18*n, y: p.y - .98*n }));
  e.slowMult = 0;
  for (let i = 0; i < 400 && e.act?.state !== 'tell'; i++) bed.step();
  const { x: ax, y: ay } = e.act!.dir;
  p.x -= 3*ay; p.y += 3*ax;
  bed.step(e.act!.until - state.clock.tick);
  expect(e.act!.state).toBe('strike');
  const len = e.act!.until - state.clock.tick;
  function pose() {
    scene.tick(state, []);
    const row = scene.list(state, 1).find(r => r.id === e.id && r.kind === 'enemy')!;
    const { sink } = recorder(0, state.clock.tick);
    const cuts: Parameters<typeof sink.picture>[] = [];
    sink.picture = (...args) => { if (args[0] === base) cuts.push(args); };
    layItem(row, sink);
    expect(cuts).toHaveLength(1);
    const [, x, y, w, h, rot, , , ox, oy, , , bend] = cuts[0]!;
    const { positions, uvs } = recoilChart(bend!, w, h, rot, ox!, oy!);
    function along(px: number, py: number) {
      const i = uvs.findIndex((u,j) => j%2 === 0 && u === Math.fround(px/192) && uvs[j+1] === Math.fround(py/115));
      expect(i).toBeGreaterThanOrEqual(0);
      return (x-row.x+positions[i]!)*ax + (y-row.y+positions[i+1]!)*ay;
    }
    return {
      nose: along(185,53), paw: along(185,104),
      gape: along(185,67)-along(185,53),
    };
  }
  const start = pose();
  bed.step(Math.floor(len/2));
  const bite = pose();
  expect(bite.nose).toBeGreaterThan(0);
  expect(bite.paw).toBeGreaterThan(start.paw);
  expect(bite.gape).toBeLessThan(start.gape);
});
