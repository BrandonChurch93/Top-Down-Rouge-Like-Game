import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import { blankItem } from '../../../src/scenes/level/kinds';
import { layItem } from '../../../src/scenes/level/table';
import { buildModules, createSim } from '../../../src/sim/index';
import { firstRideStart } from '../../../src/sim/contract/index';
import { FLAG, frame, install, leave, SHARED } from '../../../src/world/index';
import { recorder } from '../../scenes/level/run';

const load = vi.hoisted(() => vi.fn(async (_: { src: string }) => ({ source: {} })));
vi.mock('pixi.js', () => ({
  Assets: { load, unload: vi.fn(async () => {}) },
  Rectangle: class {},
  Texture: class { destroy() {} },
}));

it('resumes LA8.10 with a painted Archon before the lord opening and finale arrive', async () => {
  const land = JSON.parse(readFileSync('public/assets/la8/pack.json', 'utf8'));
  const common = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const level = 'LA8.10';
  const ride = createSim({ ...firstRideStart(), firstRun: false, level }, 5, 'computer', buildModules()).state;
  vi.stubGlobal('document', {});
  vi.stubGlobal('fetch', async (url: string) => ({
    ok: true, json: async () => url.includes('/la8/') ? land : common,
  }));
  const door = install('/lord/', [SHARED, 'la8']);
  const files = ['/lord/la8/field-la8-open.webp', '/lord/la8/finale-la8.webp'];
  const waiting = new Set<string>();
  let release!: () => void;
  const held = new Promise<void>(resolve => { release = resolve; });
  load.mockImplementation(async ({ src }) => {
    if (files.includes(src)) { waiting.add(src); await held; }
    return { source: {} };
  });
  const settle = () => new Promise<void>(resolve => setTimeout(resolve, 0));
  const look = 'enemy_la8_the_dawn_archon';
  const base = 'field-la8/' + look;
  function visible(pose: { flags: number } | { deadAt: number }, key: string) {
    const { sink, pictures } = recorder();
    layItem({ ...blankItem(), kind: 'enemy', id: 1, look, form: 'boss', size: .8, facing: 1, ...pose },
      { ...sink, now: 10, pointL: .02 });
    expect(pictures.some(p => p.frame === key && p.alpha > 0 && p.sx !== 0 && p.sy !== 0), key).toBe(true);
    expect(frame(key)).not.toBeNull();
  }
  try {
    const resume = door.enter(level, undefined, ride);
    await settle();
    expect(waiting).toEqual(new Set(files));
    expect(await Promise.race([resume, settle()]), 'Resume waited for lord-finale').toBe(true);
    visible({ flags: FLAG.open }, base);
    visible({ deadAt: 10 }, base + '_fall');
    release();
    await settle();
    visible({ flags: FLAG.open }, base + '_open');
    visible({ deadAt: 10 }, 'finale-la8/' + look + '_k6');
  } finally {
    release();
    await settle();
    door.leave(level);
    leave(SHARED);
    vi.unstubAllGlobals();
  }
});
