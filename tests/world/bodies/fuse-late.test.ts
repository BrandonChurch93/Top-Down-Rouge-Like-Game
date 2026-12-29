import { expect, it } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { fuseLate } from '../../../src/world/bodies/fuse-late';
import { FLAG } from '../../../src/world/sheets/words';
import { item, recorder } from '../marks/raster';
import { SceneModel } from '../../../src/scenes/level/model';
import { makeBed, VIEW_OF_ONE } from '../../sim/enemies/driver';

it.each([
  [7, 'enemy_la7_cap_blight_toadstool', 109, [[62, 15], [30, 51], [78, 73]]],
  [8, 'enemy_la8_votive_censer', 170, [[87, 79]]],
] as const)('arms the standing LA%i Deep Fuse at its painted sockets until detonation', (land, look, width, roots) => {
  const bed = makeBed(1, VIEW_OF_ONE, `LA${land}.3`), scene = new SceneModel();
  const { state, ctx } = bed, { x, y } = state.rider.pos;
  const unit = bed.put(look, 'elite', { x: x + 1.2, y });
  for (let i = 0; i < ctx.ticks(5) && !unit.act; i++) bed.step();
  scene.tick(state, bed.events.splice(0));
  const row = scene.list(state, 1).find(o => o.kind === 'enemy' && o.id === unit.id)!;
  expect(row.card).toBe('Deep Fuse, elite Sapper');
  const end = row.until!, start = Math.ceil(row.stateSince! + .82*(end-row.stateSince!));
  function draw(now: number, quiet = false) {
    const { sink, parts } = recorder(.01, now);
    fuseLate(quiet ? { ...row, flags: row.flags | FLAG.reduceMotion } : row, sink,
      'field-la' + land + '/' + look, width/2, 192, -width, 192, 0);
    return parts.filter(p => p.colour === (land === 7 ? 0xffe584 : 0xfff5d6));
  }
  expect(draw(start-1)).toHaveLength(0);
  expect(draw(start)).toHaveLength(roots.length*2);
  expect(draw(start)).not.toEqual(draw(end-1));
  expect(draw(end)).toHaveLength(0);
  const still = draw(start, true);
  expect(still).toEqual(draw(end-1, true));
  roots.forEach(([u, v], i) => {
    const leg = still[2*i]!, half = (leg.sx - leg.sy*.48)/2;
    expect(leg.x - half*Math.cos(leg.rot)).toBeCloseTo(width-u);
    expect(leg.y - half*Math.sin(leg.rot)).toBeCloseTo(v);
  });
});

it.each([
  ['enemy_la7_cap_blight_toadstool', 109, 3],
  ['enemy_la8_votive_censer', 170, 1],
] as const)('pins the final %s seams to the mirrored tell only', (look, width, count) => {
  const key = 'field-la' + look[8] + '/' + look + '_tell';
  function draw(now: number, more: Partial<WorldItem> = {}, sign = 1, frame = key) {
    const { sink, parts } = recorder(.01, now);
    fuseLate(item('enemy', { look, form: 'elite', state: 'tell', card: 'Deep Fuse, elite Sapper',
      stateSince: 10, until: 85, ...more }), sink, frame, 1, 2, sign*width/192, 1, 0);
    return parts;
  }
  expect(draw(71)).toEqual([]);
  expect(draw(85)).toEqual([]);
  expect(draw(84, { form: 'regular' })).toEqual([]);
  expect(draw(84, { card: 'Lit Fuse, Sapper' })).toEqual([]);
  expect(draw(84, { deadAt: 83 })).toEqual([]);
  expect(draw(84, { flags: FLAG.stunned })).toEqual([]);
  expect(draw(84, {}, 1, key.replace('_tell', '_strike'))).toEqual([]);
  const late = draw(84), mirrored = draw(84, {}, -1);
  expect(late).toHaveLength(count*4);
  expect(late).not.toEqual(draw(72));
  late.forEach((piece, i) => {
    expect(piece.x + mirrored[i]!.x).toBeCloseTo(2);
    expect(piece.y).toBeLessThan(1.75);
    expect(piece.y).toBeCloseTo(mirrored[i]!.y);
  });
  const quiet = { flags: FLAG.reduceMotion };
  expect(draw(72, quiet)).toHaveLength(count*4);
  expect(draw(72, quiet)).toEqual(draw(84, quiet));
});
