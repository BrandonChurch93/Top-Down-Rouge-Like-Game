import { existsSync, readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import { decodePng } from '../../../pipeline/art/lib/png.mjs';
import { blankItem } from '../../../src/scenes/level/kinds';
import { layItem } from '../../../src/scenes/level/table';
import { FLAG, frame, install, leave, lookFor, register, SHARED, unregister } from '../../../src/world/index';
import type { WorldSink } from '../../../src/contracts/world';

// One real cut as a single-frame sheet. The atlas can land independently:
// until the regular is in the checkout, take a Dire Wolf key from the same land.
const look = 'enemy_la2_dire_wolf', key = 'field-la2/' + look;
const regular = 'assets-src/field-la2/regular/' + look + '.png';
const wolf = existsSync(regular) ? regular : 'assets-src/body-la2-giant-dire-wolf/keys/rest-1.png';

vi.mock('pixi.js', () => ({
  Assets: {
    load: async ({ src }: { src: string }) => ({ source: { label: src, pixels: decodePng(readFileSync(src.slice(src.indexOf('/') + 1))) } }),
    unload: async () => undefined,
  },
  Rectangle: class {},
  Texture: class {
    constructor(readonly options: { source: unknown }) {}
    get source() { return this.options.source; }
    destroy() {}
  },
}));

it('installs a real field cut, paints moving live items behind dedicated art, and releases it', async () => {
  vi.stubGlobal('document', {});
  vi.stubGlobal('fetch', async (url: string) => {
    const pack = url.split('/')[0];
    const file = pack === 'la2' ? wolf : 'assets-src/body-common/shadow.png';
    const bytes = readFileSync(file);
    const { width: w, height: h } = decodePng(bytes);
    const sheet = { file, width: w, height: h, bytes: bytes.length };
    const facts = { sheet: 0, x: 0, y: 0, w, h, ax: 0.5, ay: 1, wL: w / 100, hL: h / 100 };
    const frames = pack === 'la2' ? { [key]: facts } :
      { 'body-common/shadow': { ...facts, wL: 0.75, hL: 0.24, ay: 0.5 } };
    return Response.json({ pack, packer: 1, frames, sheets: [sheet], parts: {}, looks: [] });
  });
  const door = install('', ['common', 'la2']);
  try {
    expect(lookFor('enemy', look, 'regular')).toBeNull();
    expect(await door.enter('LA2.1'), door.faults().join('; ')).toBe(true);
    expect(door.faults()).toEqual([]);
    expect(frame(key)).not.toBeNull();
    const item = blankItem();
    Object.assign(item, { kind: 'enemy', id: 7, look, form: 'regular', size: 0.24, x: 1, y: 2, facing: 1, speed: 3 });
    const draw = (now: number) => {
      const calls: Parameters<WorldSink['picture']>[] = [];
      const shapes: Parameters<NonNullable<WorldSink['shapeOf']>>[] = [];
      expect(layItem(item, {
        now, add: () => { throw new Error('stand-in'); },
        picture: (...args) => { calls.push(args); }, shapeOf: (...args) => { shapes.push(args); },
      })).toBe(true);
      return { calls, shapes, body: calls.find(c => c[0] === key)! };
    };
    const first = draw(0);
    expect(first.calls.map(c => c[0])).toEqual(['body-common/shadow', key]);
    expect(first.body.slice(8, 10)).toEqual([0.5, 1]);
    expect(draw(6).body).not.toEqual(first.body);
    item.facing = -1;
    expect(draw(0).body[3]).toBe(-first.body[3]);
    item.facing = 1;
    item.stateSince = 0; item.until = 20; item.state = 'tell';
    expect(draw(15).body[5]).toBeLessThan(0);
    item.state = 'strike';
    expect(draw(15).body[5]).toBeGreaterThan(0);
    item.flags = FLAG.stunned;
    expect(draw(10).body).toEqual(draw(15).body);
    item.flags = FLAG.flash;
    expect(draw(15).shapes[0]?.[0]).toBe(key);
    item.flags = 0; item.deadAt = 20;
    expect(draw(30).body[4]).toBeLessThan(draw(20).body[4]);
    expect(draw(200).calls).toEqual([]);
    for (const form of ['boss', 'namedElite', 'elite', 'helper', 'event', 'regular']) {
      expect(lookFor('enemy', look, form)).not.toBeNull();
    }
    const dedicated = () => {};
    register('enemy', look, 'regular', dedicated);
    expect(lookFor('enemy', look, 'regular')).toBe(dedicated);
    unregister('enemy', look, 'regular');
    door.leave('LA2.1');
    expect(lookFor('enemy', look, 'regular')).toBeNull();
  } finally {
    unregister('enemy', look, 'regular');
    leave('la2'); leave(SHARED);
    vi.unstubAllGlobals();
  }
});
