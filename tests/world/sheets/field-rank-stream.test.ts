import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import { blankItem } from '../../../src/scenes/level/kinds';
import { buildModules, createSim } from '../../../src/sim/index';
import { firstRideStart } from '../../../src/sim/contract/index';
import { frame, install, leave, SHARED } from '../../../src/world/index';
import { fieldPainter } from '../../../src/world/bodies/field-motion';

const load = vi.hoisted(() => vi.fn(async (_: { src: string }) => ({ source: {} })));
vi.mock('pixi.js', () => ({
  Assets: { load, unload: vi.fn(async () => {}) },
  Rectangle: class {},
  Texture: class { destroy() {} },
}));

it('resumes and renews LA2.7 on resident bodies while tougher and Dread art streams in', async () => {
  const land = JSON.parse(readFileSync('public/assets/la2/pack.json', 'utf8'));
  const common = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const level = 'LA2.7';
  const ride = createSim({ ...firstRideStart(), firstRun: false, level }, 5, 'computer', buildModules()).state;
  vi.stubGlobal('document', {});
  vi.stubGlobal('fetch', async (url: string) => ({
    ok: true, json: async () => url.includes('/la2/') ? land : common,
  }));
  const door = install('/rank/', [SHARED, 'la2']);
  let release!: () => void;
  const held = new Promise<void>(resolve => { release = resolve; });
  const waiting = new Set<string>();
  load.mockImplementation(async ({ src }) => {
    const rank = /field-la2-(tough|dread)\b/.exec(src)?.[1];
    if (rank) { waiting.add(rank); await held; }
    return { source: {} };
  });
  const settle = () => new Promise<void>(resolve => setTimeout(resolve, 0));
  const resume = () => door.enter(level, undefined, ride);
  const bodies = [
    ['enemy_la2_dire_wolf', 'regular', 'tough'],
    ['enemy_la2_hollowmoon_owl', 'boss', 'dread'],
  ] as const;
  try {
    const first = resume();
    await settle();
    expect(waiting).toEqual(new Set(['tough', 'dread']));
    expect(await Promise.race([first, settle()]), 'Resume waited for rank art').toBe(true);
    expect(await Promise.race([resume(), settle()]), 'Renew waited for rank art').toBe(true);
    const draws = bodies.map(([look, form, rank]) => {
      const paint = fieldPainter(look)!;
      const row = { ...blankItem(), kind: 'enemy' as const, look, form, picture: 2 as const, size: .7 };
      return (ranked: boolean) => {
        const key = (ranked ? 'field-la2-' + rank : 'field-la2') + '/' + look;
        const seen: string[] = [];
        paint(row, { now: ride.clock.tick, add() {}, picture(name, _x, _y, _sx, _sy, _rot, _tint, alpha) {
          if (alpha > 0) seen.push(name);
        } });
        expect(seen).toContain(key);
        expect(frame(key)).not.toBeNull();
      };
    });
    for (const draw of draws) draw(false);
    release();
    await settle();
    for (const draw of draws) draw(true);
  } finally {
    release();
    await settle();
    door.leave(level);
    leave(SHARED);
    vi.unstubAllGlobals();
  }
});
