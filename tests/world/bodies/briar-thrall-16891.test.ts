import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { FLAG, frameInfo, install, leave, lookFor } from '../../../src/world/index';
import { holdSide } from '../../../src/world/sheets/load';
import { attackAt } from '../../../src/world/bodies/clip';
import { regularBody } from '../../../src/world/bodies/regular';
import { BODY_TEST_LIMIT_MS } from './limit';

// Exercise the real level selection, pack group and registration. Only stand in
// for the browser's texture backend and the transport to the files on disk.
vi.mock('pixi.js', () => ({
  Assets: { load: async () => ({ source: { autoGarbageCollect: true } }), unload: async () => undefined },
  Rectangle: class {}, Texture: class { destroy(): void {} }, ImageSource: class {},
}));

afterEach(() => {
  leave('la2');
  leave('common');
  holdSide(null);
  vi.unstubAllGlobals();
});

it.each([
  ['enemy_la2_briar_thrall', 'body-la2-briar-thrall', 'Hook, Swarmer'],
  ['enemy_la2_dire_wolf', 'body-la2-dire-wolf', 'Cut-in, Pack Flanker'],
] as const)('%s: enters the Weald and paints every regular pose from %s, including %s', { timeout: BODY_TEST_LIMIT_MS }, async (look, part, expectedCard) => {
  vi.stubGlobal('document', {});
  vi.stubGlobal('fetch', async (url: string) => ({
    ok: true, status: 200,
    json: async () => JSON.parse(readFileSync(join(import.meta.dirname, '../../../public', url), 'utf8')),
  }));
  holdSide(2048);
  const door = install('/assets/');
  const body = regularBody(look, part);
  expect(lookFor('enemy', look, 'regular')).toBeNull();
  expect(await door.enter('LA2.3'), door.faults().join('; ')).toBe(true);
  const draw = lookFor('enemy', look, 'regular');
  expect(draw).not.toBeNull();
  // Neither giant spawns here. Loading only the giant's atlas, or
  // registering a painter with no textures, must not pass as a painted crowd.
  expect(frameInfo(part.replace('la2-', 'la2-giant-') + '/move-1')).toBeNull();
  const packed = JSON.parse(readFileSync('public/assets/la2/pack.json', 'utf8'));
  expect(packed.parts[part].sizeL).toBe(body.drawnL);
  const seen = new Set<string>();
  function pose(now: number, change: Partial<WorldItem>) {
    const names: string[] = [];
    const sink = { now, add: () => { throw Error('stand-in shape'); },
      picture: (name: string) => {
        expect(frameInfo(name), name).not.toBeNull();
        if (name.startsWith(part + '/')) names.push(name.slice(part.length + 1));
      },
      shapeOf: () => {},
    } as unknown as WorldSink;
    draw!({ kind: 'enemy', form: 'regular', look, id: 0, x: 0, y: 0, x2: 0, y2: 0, size: 0, size2: 0,
      angle: 0, arc: 0, facing: 1, t: 0, value: 1, flags: 0, ...change } as WorldItem, sink);
    expect(names).toHaveLength(1);
    seen.add(names[0]!);
  }
  const clips = body.clips;
  for (const [clip, state] of [
    [clips.move, {}], [clips.idle, { speed: 0 }], [clips.arrival, { since: 0 }],
    [clips.hit, { hitAt: 0, flags: FLAG.flash }], [clips.death, { deadAt: 0 }],
  ] as const) for (let t = 0; t < clip.ticks; t++) pose(t, state);
  expect([...clips.attacks.keys()]).toEqual([expectedCard]);
  for (const [card, attack] of clips.attacks) {
    const { tell, strike, recovery } = attack.times;
    for (let t = 0; t < tell + strike + recovery; t++) {
      const at = attackAt(attack, t);
      pose(t, { state: at.state, until: t + at.left, card });
    }
  }
  const keys = Object.keys(packed.frames).filter(k => k.startsWith(part + '/')).map(k => k.slice(part.length + 1));
  expect(seen).toEqual(new Set(keys));
  door.leave('LA2.3');
  expect(lookFor('enemy', look, 'regular')).toBeNull();
});
