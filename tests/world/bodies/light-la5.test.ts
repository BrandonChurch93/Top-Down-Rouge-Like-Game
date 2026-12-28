import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { bodyId } from '../../../src/sim/enemies/index';
import { rangedLA5 } from '../../../src/world/bodies/ranged-la5';
import { lightLA5 } from '../../../src/world/bodies/light-la5';
import { FLAG } from '../../../src/world/sheets/words';
import { makeBed } from '../../sim/enemies/driver';
import { recorder } from '../marks/raster';

it.each(['event', 'helper'] as const)('%s Wisp winds the regular fuse on its standing cut', form => {
  const bed = makeBed(1, undefined, 'LA5.3'), scene = new SceneModel();
  const { state, data } = bed;
  const e = bed.put(bodyId(data, 'LA5', 'Shatter Wisp'), form, { x: state.rider.pos.x + .7, y: state.rider.pos.y });
  for (let i = 0; i < 180 && e.act?.state !== 'tell'; i++) bed.step(1, () => scene.tick(state, bed.events.splice(0)));
  const body = scene.list(state, 0).find(i => i.kind === 'enemy' && i.id === e.id)!;
  expect(body.card).toBe('Lit Fuse, Sapper');
  const key = 'field-la5/' + body.look, from = body.stateSince!, end = body.until!;
  function draw(now: number, flags = body.flags, regular = false) {
    const { sink, parts } = recorder(0, now);
    const row = { ...body, flags, form: regular ? 'regular' : form };
    const frame = regular ? key + '_tell' : key;
    if (regular) rangedLA5(row, sink, frame, 0, 0, -162, 192, .15);
    lightLA5(row, sink, frame, 0, 0, -162, 192, .15);
    return parts;
  }
  for (const t of [from, Math.floor((from + end)/2), end - 1]) {
    const reference = draw(t, 0, true);
    expect(reference.length).toBeGreaterThan(0);
    expect(draw(t, 0)).toEqual(reference);
  }
  expect(draw(from, FLAG.reduceMotion)).toEqual(draw(from + 1, FLAG.reduceMotion));
  expect(draw(end)).toHaveLength(0);
});
