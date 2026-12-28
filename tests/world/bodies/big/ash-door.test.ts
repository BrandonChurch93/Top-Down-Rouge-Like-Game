// LA6 through the app's door, not the dev register. Double only the browser and Pixi boundary;
// the director, loader, manifests, sheet bytes, frame book and painters are the game's.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../../src/contracts/world';
import { levelLooks } from '../../../../src/scenes/level/level-looks';
import { frame, install, leave, lookFor, SHARED } from '../../../../src/world/index';
import type { PackJson } from '../../../../src/world/sheets/pack';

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

// First encounters. At zero speed the Hellhound walks, not the faster lope.
const fights = [
  ['LA6.1', 'hellhound', 'pace-1'],
  ['LA6.2', 'ash_thrall', 'move-1'],
  ['LA6.4', 'iron_juggernaut', 'move-1'],
] as const;

it('loads, paints and releases each Ashen Citadel giant on its own level', async () => {
  vi.stubGlobal('document', {});
  vi.stubGlobal('fetch', async (url: string) => new Response(readFileSync(url)));
  const door = install('public/assets/');
  try {
    const pack: PackJson = JSON.parse(readFileSync('public/assets/la6/pack.json', 'utf8'));
    for (const [level, name, cut] of fights) {
      const look = `enemy_la6_giant_${name}`;
      const part = `body-la6-giant-${name.replaceAll('_', '-')}`;
      const key = `${part}/${cut}`;
      const edge = `${part}/edge-${cut}`;
      expect(frame(key)).toBeNull();
      expect(lookFor('enemy', look, 'giant')).toBeNull();
      expect(await door.enter(level, levelLooks(level)), level).toBe(true);
      expect(door.faults()).toEqual([]);
      const sheet = pack.sheets[pack.frames[key]!.sheet]!;
      const path = `public/assets/la6/${sheet.file}`;
      const data = readFileSync(path);
      expect(data.length).toBe(sheet.bytes);
      expect(createHash('sha256').update(data).digest('hex')).toBe(sheet.sha256);
      expect(frame(key)?.source.label).toBe(path);
      const paint = lookFor('enemy', look, 'giant');
      expect(paint, look).not.toBeNull();
      const item: WorldItem = { kind: 'enemy', id: 0, x: 0, y: 0, x2: 0, y2: 0, size: 0, size2: 0,
        angle: 0, arc: 0, facing: 1, look, form: 'giant', t: 0, value: 1, flags: 0 };
      const pictures: string[] = [];
      const sink: WorldSink = {
        now: 0,
        add: () => { throw new Error('a painted giant must not fall back to a shape'); },
        picture: id => { pictures.push(id); },
      };
      paint!(item, sink);
      expect(pictures).toContain(key);
      expect(pictures).toContain(edge);
      for (const id of pictures) expect(frame(id), id).not.toBeNull();
      door.leave(level);
      expect(frame(key)).toBeNull();
      expect(frame(edge)).toBeNull();
      expect(lookFor('enemy', look, 'giant')).toBeNull();
    }
  } finally {
    leave('la6');
    leave(SHARED);
    vi.unstubAllGlobals();
  }
}, 60_000);
