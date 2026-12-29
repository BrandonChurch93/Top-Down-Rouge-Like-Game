// A working clip does not guarantee a picture on the field. Exercise the ordinary door with the
// shipped pack list and the director's level looks, not installBig alone or an all-frames book.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../../src/contracts/world';
import { levelLooks } from '../../../../src/scenes/level/level-looks';
import { SceneModel } from '../../../../src/scenes/level/model';
import { buildData, buildModules, createSim, firstRideStart } from '../../../../src/sim';
import { STEER_GRID } from '../../../../src/sim/contract';
import { frame, install, leave, lookFor, SHARED } from '../../../../src/world/index';
import type { PackJson } from '../../../../src/world/sheets/pack';

// Replace only the browser and GPU boundary. The loader still slices textures by the real manifest.
vi.mock('pixi.js', () => ({
  Assets: {
    load: async ({ src }: { src: string }) => ({ source: { label: src } }),
    unload: async () => undefined,
  },
  Rectangle: class {
    constructor(readonly x: number, readonly y: number, readonly width: number, readonly height: number) {}
  },
  Texture: class {
    constructor(readonly options: { source: unknown; frame: unknown }) {}
    get source() { return this.options.source; }
    get frame() { return this.options.frame; }
    destroy() {}
  },
}));

// The common pack also retains cropped rider paint for outfit changes.
// Leave only the browser's pixel copy to the test double.
function usePackFiles() {
  vi.stubGlobal('document', { createElement: () => ({ getContext: () => ({ drawImage() {} }) }) });
  vi.stubGlobal('fetch', async (url: string) => new Response(readFileSync(url)));
}

const fights = [
  ['LA3.1', 'bog_drowned'],
  ['LA3.2', 'marsh_leech'],
  ['LA3.4', 'mire_troll'],
] as const;

it('loads the Mire giant of each fight and paints its own cut before first sight', async () => {
  usePackFiles();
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

it('the Giant Marsh Leech paints the committed Pounce Chain impact before each travel key', async () => {
  const level = 'LA3.2';
  const data = buildData();
  const sim = createSim({ ...firstRideStart(data), level, firstRun: false }, 20261204, 'computer', buildModules());
  const { state, ctx } = sim;
  state.build.weapons = [];
  state.clock.wave = ctx.ticks(data.level(level).fights[0]!.atS) - 1;
  const scene = new SceneModel();
  usePackFiles();
  const door = install('public/assets/');
  try {
    expect(await door.enter(level, levelLooks(level))).toBe(true);
    expect(door.faults()).toEqual([]);
    const look = 'enemy_la3_giant_marsh_leech';
    const paint = lookFor('enemy', look, 'giant')!;
    const shown: string[] = [];
    let cuts = 0, last = '', steerAt = -1;
    for (let i = 0; i < ctx.ticks(20); i++) {
      state.rider.hp = state.rider.maxHp;
      // Ride across the second Cut-in's recovery into G2 range.
      const steer = i === steerAt ? STEER_GRID : steerAt >= 0 && i === steerAt + 55 ? 0 : undefined;
      const { events } = sim.step(steer === undefined ? [] : [{ type: 'steer', x: 0, y: steer }]);
      scene.tick(state, events);
      const fight = state.boss;
      if (!fight) continue;
      if (fight.pose !== last && fight.pose === 'recovery' && fight.own.attack === 'cutin') {
        cuts++;
        if (cuts === 2) steerAt = i + 1;
      }
      last = fight.pose ?? '';
      if (fight.own.attack !== 'pounce') continue;
      if (fight.pose === 'recovery') break;
      if (fight.pose !== 'strike') continue;
      const row = scene.list(state, 0).find(it => it.kind === 'enemy' && it.look === look)!;
      const keys: string[] = [];
      // A spent hit can retire the hazard before the body finishes travelling.
      const chain = fight.own.chain as { aim: number }[];
      const aim = chain[row.run!]!.aim;
      paint(row, { now: state.clock.tick, add() {}, picture(key, x, y, w, h, rot, _rgb, _alpha, ax, ay) {
        keys.push(key);
        if (!key.startsWith('body-la3-giant-marsh-leech/pounce-')) return;
        expect(Math.sign(w) * Math.cos(rot - aim)).toBeCloseTo(1);
        const u = (1 - ax!) * w, v = (.5 - ay!) * h;
        expect(x + u*Math.cos(rot) - v*Math.sin(rot)).toBeCloseTo(row.x + row.size*Math.cos(aim));
        expect(y + u*Math.sin(rot) + v*Math.cos(rot)).toBeCloseTo(row.y + row.size*Math.sin(aim));
      } });
      const key = keys.find(k => k.startsWith('body-la3-giant-marsh-leech/pounce-'))!;
      expect(frame(key)).not.toBeNull();
      expect(keys).toContain(key.replace('/', '/edge-'));
      if (shown.at(-1) !== key) shown.push(key);
    }
    expect(shown.map(key => key.split('/')[1])).toEqual([
      'pounce-strike-1', 'pounce-travel-1', 'pounce-strike-2', 'pounce-travel-1', 'pounce-strike-3', 'pounce-travel-1',
    ]);
  } finally {
    leave('la3');
    leave(SHARED);
    vi.unstubAllGlobals();
  }
}, 60_000);
