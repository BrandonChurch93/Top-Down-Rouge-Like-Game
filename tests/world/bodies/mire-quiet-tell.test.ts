import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { meleeBendLA3 } from '../../../src/world/bodies/melee-la3';
import { fieldPainter } from '../../../src/world/bodies/field-motion';
import { drop, showSheet, type PackJson } from '../../../src/world/sheets/pack';
import { FLAG } from '../../../src/world/sheets/words';
import { makeBed, VIEW_OF_ONE } from '../../sim/enemies/driver';
import { recorder } from '../marks/raster';

it.each([
  ['enemy_la3_bog_drowned', 'Hook, Swarmer', 1],
  ['enemy_la3_marsh_leech', 'Cut-in, Pack Flanker', 3],
] as const)('holds the unmarked standing %s tell in Reduce Motion until strike', (look, card, distance) => {
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la3/pack.json', 'utf8'));
  const key = 'field-la3/' + look, frame = pack.frames[key]!;
  const bed = makeBed(0, VIEW_OF_ONE, 'LA3.1'), scene = new SceneModel();
  const { state } = bed, { x, y } = state.rider.pos;
  const e = bed.put(look, 'regular', { x: x - distance, y });
  scene.setReduceMotion(true);
  const draw = () => {
    scene.tick(state, []);
    const body = scene.list(state, 1).find(r => r.kind === 'enemy' && r.id === e.id)!;
    expect(body.flags & FLAG.reduceMotion).toBeTruthy();
    const { sink } = recorder(0, state.clock.tick);
    let painted = false;
    sink.picture = (name, _x, _y, _w, h, _rot, _tint, _alpha, _ax, _ay, _add, _clip, bend) => {
      if (name !== key) return;
      painted = true;
      if (body.state === 'tell') expect(bend && bend.dx / h).toBeLessThan(-.06);
      else expect(bend).toBeUndefined();
    };
    fieldPainter(look)!(body, sink);
    expect(painted).toBe(true);
    // Keep the shared field lean and stretch out of the attack pose comparison.
    return meleeBendLA3(body, sink, key, 0, 0, frame.w, frame.h, 0);
  };
  showSheet(pack, frame.sheet, true);
  try {
    for (let i = 0; i < 300 && e.act?.state !== 'tell'; i++) bed.step();
    expect(e.act?.card).toBe(card);
    const start = draw();
    expect(start?.dx).toBeLessThan(-.1 * frame.h);
    bed.step(e.act!.until - state.clock.tick - 1);
    expect(draw()).toEqual(start);
    bed.step();
    expect(e.act?.state).toBe('strike');
    expect(draw()).toBeUndefined();
  } finally { drop(pack); }
});
