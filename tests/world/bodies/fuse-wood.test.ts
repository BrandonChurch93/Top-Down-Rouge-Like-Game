import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { lookFor } from '../../../src/world';
import { drop, showSheet, type PackJson } from '../../../src/world/sheets/pack';
import { makeBed } from '../../sim/enemies/driver';
import { fuseWood } from '../../../src/world/bodies/fuse-wood';
import { FLAG } from '../../../src/world/sheets/words';
import { item, recorder } from '../marks/raster';

it.each([
  [2, 'enemy_la2_spore_puff', 0xffeb93, 138, 86],
  [3, 'enemy_la3_bloat_corpse', 0xd6ef9d, 139, 104],
] as const)('splits the standing LA%i elite seam only in the final quarter before both zones ignite', (land, look, colour, px, py) => {
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la' + land + '/pack.json', 'utf8'));
  const key = 'field-la' + land + '/' + look, frame = pack.frames[key]!;
  const bed = makeBed(1, undefined, `LA${land}.3`), scene = new SceneModel();
  const { state } = bed;
  const e = bed.put(look, 'elite', { x: state.rider.pos.x + 2, y: state.rider.pos.y });
  for (let i = 0; i < 360 && !e.act; i++) bed.step();
  expect(e.act?.card).toBe('Deep Fuse, elite Sapper');
  const end = e.act!.until, split = end - Math.floor((end - e.act!.since)/4);
  const draw = () => {
    scene.tick(state, []);
    const row = scene.list(state, 1).find(r => r.kind === 'enemy' && r.id === e.id);
    const { sink, parts } = recorder(0, state.clock.tick);
    let seam: number[] = [];
    sink.picture = (id, x, y, w, h, rot, _rgb, _a, ax, ay, _add, _clip, bend) => {
      if (id !== key || !bend) return;
      const u = (px/frame.w - ax!)*w, v = (py/frame.h - ay!)*h;
      const k = Math.min(1, (v - bend.from)/(bend.to - bend.from));
      seam = [x + u*Math.cos(rot) - v*Math.sin(rot) + k*bend.dx,
        y + u*Math.sin(rot) + v*Math.cos(rot) + k*bend.dy, h];
    };
    if (row) lookFor(row.kind, row.look, row.form)!(row, sink);
    const lines = parts.filter(p => p.colour === colour);
    if (lines.length) {
      const first = lines[0]!, half = (first.sx - .005*seam[2]!)/2;
      expect(first.x - half*Math.cos(first.rot)).toBeCloseTo(seam[0]!);
      expect(first.y - half*Math.sin(first.rot)).toBeCloseTo(seam[1]!);
    }
    return lines.length;
  };
  showSheet(pack, frame.sheet, true);
  try {
    bed.step(split - state.clock.tick - 1);
    expect(draw()).toBe(0);
    bed.step();
    expect(draw()).toBeGreaterThan(0);
    bed.step(end - state.clock.tick - 1);
    expect(draw()).toBe(4);
    bed.step();
    expect(state.hazards.filter(h => h.ownerId === e.id && h.phase === 'live')).toHaveLength(2);
    expect(draw()).toBe(0);
  } finally { drop(pack); }
});

it.each(['enemy_la2_spore_puff', 'enemy_la3_bloat_corpse'])('keeps the W4 split on the mirrored %s tell', look => {
  const body = item('enemy', { look, form: 'elite', card: 'Deep Fuse, elite Sapper', state: 'tell', stateSince: 10, until: 110 });
  const draw = (now: number, width = 1, flags = 0, form = 'elite') => {
    const { sink, parts } = recorder(.01, now);
    fuseWood({ ...body, flags, form }, sink, 'field-la' + look[8] + '/' + look + '_tell', 0, 0, width, 1, 0);
    return parts;
  };
  expect(draw(84)).toEqual([]);
  expect(draw(110)).toEqual([]);
  expect(draw(109, 1, 0, 'regular')).toEqual([]);
  const full = draw(109);
  expect(draw(85).length).toBeGreaterThan(0);
  expect(full.length).toBeGreaterThan(draw(85).length);
  const mirrored = draw(109, -1);
  full.forEach((p, i) => {
    expect(mirrored[i]!.x).toBeCloseTo(-p.x);
    expect(mirrored[i]!.y).toBeCloseTo(p.y);
    expect(p.y).toBeLessThan(-.4);
  });
  expect(draw(85, 1, FLAG.reduceMotion)).toEqual(draw(109, 1, FLAG.reduceMotion));
});
