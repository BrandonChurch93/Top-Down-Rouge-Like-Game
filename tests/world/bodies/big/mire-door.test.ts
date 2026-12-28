// A working clip does not guarantee a picture on the field. Exercise the ordinary door with the
// shipped pack list and the director's level looks, not installBig alone or an all-frames book.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../../src/contracts/world';
import { levelLooks } from '../../../../src/scenes/level/level-looks';
import { frame, install, leave, lookFor, SHARED } from '../../../../src/world/index';
import type { PackJson } from '../../../../src/world/sheets/pack';

// Replace only the browser and GPU boundary. The loader still slices textures by the real manifest.
vi.mock('pixi.js', () => ({
  Assets: {
    load: async ({ src }: { src: string }) => ({ source: { label: src } }),
    unload: async () => undefined,
  },
  Rectangle: class {},
  Texture: class {
    constructor(readonly options: { source: unknown }) {}
    get source() { return this.options.source; }
    destroy() {}
  },
}));

const fights = [
  ['LA3.1', 'bog_drowned'],
  ['LA3.2', 'marsh_leech'],
  ['LA3.4', 'mire_troll'],
] as const;

it('loads the Mire giant of each fight and paints its own cut before first sight', async () => {
  vi.stubGlobal('document', {});
  vi.stubGlobal('fetch', async (url: string) => new Response(readFileSync(url)));
  const door = install('public/assets/');
  try {
    for (const [level, name] of fights) {
      const look = `enemy_la3_giant_${name}`;
      const part = `body-la3-giant-${name.replaceAll('_', '-')}`;
      expect(await door.enter(level, levelLooks(level)), level).toBe(true);
      expect(door.faults()).toEqual([]);
      const pack: PackJson = JSON.parse(readFileSync('public/assets/la3/pack.json', 'utf8'));
      // Without a speed the leech walks; its move clip is for the faster gait.
      const cut = name === 'marsh_leech' ? 'pace-1' : 'move-1';
      const key = `${part}/${cut}`;
      const sheet = pack.sheets[pack.frames[key]!.sheet]!;
      const path = `public/assets/la3/${sheet.file}`;
      expect(frame(key)?.source.label).toBe(path);
      expect(createHash('sha256').update(readFileSync(path)).digest('hex')).toBe(sheet.sha256);
      const item: WorldItem = { kind: 'enemy', id: 0, x: 0, y: 0, x2: 0, y2: 0, size: 0, size2: 0,
        angle: 0, arc: 0, facing: 1, look, form: 'giant', t: 0, value: 1, flags: 0 };
      const pictures: string[] = [];
      const sink: WorldSink = {
        now: 0,
        add: () => { throw new Error('stand-in instead of a painted giant'); },
        picture: (id) => { pictures.push(id); },
      };
      const paint = lookFor(item.kind, look, item.form);
      expect(paint, look).not.toBeNull();
      paint!(item, sink);
      expect(pictures).toContain(key);
      expect(pictures).toContain(`${part}/edge-${cut}`);
      for (const id of pictures) expect(frame(id), id).not.toBeNull();
      door.leave(level);
      expect(frame(key)).toBeNull();
      expect(lookFor(item.kind, look, item.form)).toBeNull();
    }
  } finally {
    leave('la3');
    leave(SHARED);
    vi.unstubAllGlobals();
  }
}, 60_000);
