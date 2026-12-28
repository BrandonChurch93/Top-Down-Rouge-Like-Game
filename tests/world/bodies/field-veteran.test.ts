import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { WorldSink } from '../../../src/contracts/world';
import { blankItem } from '../../../src/scenes/level/kinds';
import { layItem } from '../../../src/scenes/level/table';
import { ticksOf } from '../../../src/sim/contract/ticks';
import { eliteClipTable } from '../../../src/world/bodies/plan';
import { FLAG } from '../../../src/world/index';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';

it('keeps veteran poses, rims and hit flashes together on the named elite footprint', () => {
  const pack = JSON.parse(readFileSync('public/assets/la2/pack.json', 'utf8')) as PackJson;
  const look = 'enemy_la2_alpha_dire_wolf';
  const base = 'field-la2/' + look, veteran = 'field-la2-veteran/' + look;
  const frames: Record<string, PackJson['frames'][string]> = {};
  for (const pose of ['', '_tell', '_strike', '_fall']) {
    const frame = pack.frames[base + pose]!;
    frames[base + pose] = frame;
    frames[veteran + pose] = { ...frame, w: 17, ax: 0.1, ay: 0.6 };
  }
  const cuts = { ...pack, frames };
  const item = blankItem();
  Object.assign(item, { kind: 'enemy', look, form: 'namedElite', size: 0.38, facing: -1, x: 3, y: 5 });
  function draw(now: number, flags: number) {
    item.flags = flags | FLAG.flash;
    const bodies: Parameters<WorldSink['picture']>[] = [];
    const shapes: Parameters<NonNullable<WorldSink['shapeOf']>>[] = [];
    layItem(item, { now, add: () => { throw new Error('stand-in'); },
      picture: (...args) => { bodies.push(args); }, shapeOf: (...args) => { shapes.push(args); } });
    const body = bodies.at(-1)!;
    expect(shapes.length).toBeGreaterThan(1);
    expect(shapes.every(s => s[0] === body[0] && s[8] === body[8] && s[9] === body[9])).toBe(true);
    expect(shapes.at(-1)!.slice(0, 6)).toEqual(body.slice(0, 6));
    return body;
  }
  hold(cuts);
  try {
    for (const [state, pose] of [['rest', ''], ['tell', '_tell'], ['strike', '_strike'], ['dead', '_fall']] as const) {
      item.state = state;
      item.deadAt = state === 'dead' ? 0 : undefined;
      const now = ticksOf(eliteClipTable().deathS) * 0.38;
      const plain = draw(now, 0);
      expect(plain[0]).toBe(base + pose);
      expect(draw(now, FLAG.veteran)).toEqual([veteran + pose, ...plain.slice(1)]);
    }
    item.deadAt = undefined;
    item.state = 'tell';
    item.form = 'elite';
    expect(draw(0, FLAG.veteran)[0]).toBe(base + '_tell');
    item.form = 'veteran';
    expect(draw(0, 0)[0]).toBe(veteran + '_tell');
    drop({ ...pack, frames: { [veteran + '_tell']: frames[veteran + '_tell']! } });
    expect(draw(0, 0)[0]).toBe(base + '_tell');
  } finally { drop(cuts); }
});
