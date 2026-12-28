import { expect, it } from 'vitest';
import type { WorldItem, WorldSink } from '../../src/contracts/world';
import { asWorldItem, isKnight } from '../../src/scenes/level/kinds';
import { SceneModel } from '../../src/scenes/level/model';
import { buildModules, resumeRide } from '../../src/sim/index';
import { emptyKept } from '../../src/ui/binders/g2/account';
import { RIDE_OUT, tileControl } from '../../src/ui/binders/loadout';
import { FLAG } from '../../src/world/index';
import { riderPainter } from '../../src/world/rider/index';
import { makeCore } from './helpers';

const boar = 'mount_giant_boar';
const frame = { wL: 2, hL: 1.75, ax: 0.42, ay: 0.86 };

function draw(item: WorldItem, available: boolean) {
  const pictures: Parameters<WorldSink['picture']>[] = [];
  const shapes: Parameters<NonNullable<WorldSink['shapeOf']>>[] = [];
  const paint = riderPainter(name => name.startsWith('ride-')
    ? available && /^ride-mount_giant_boar\/(halt|gallop|rear)-\d+$/.test(name) ? frame : null
    : frame);
  paint(item, {
    now: 0, picture: (...args) => { pictures.push(args); },
    shapeOf: (...args) => { shapes.push(args); },
    add: () => { throw new Error('unexpected stand-in'); },
  });
  return { pictures, shapes };
}

it('rides the chosen boar at its own anchor across resume, with the same seated knight and a per-pose fallback', () => {
  const account = emptyKept();
  const core = makeCore('wide', undefined, undefined, {
    ...account, unlocks: { ...account.unlocks, mounts: [boar] },
  });
  core.openScreen('title', 'returning_main');
  for (const id of ['menu.title.main_menu', 'level_select', 'menu.map.enter', 'menu.land.start', tileControl('mount', boar), RIDE_OUT]) {
    expect(core.act(id), id).not.toBe('none');
  }
  const started = core.state()!;
  expect(started.meta.start.loadout.mount).toBe(boar);
  for (const state of [started, resumeRide(structuredClone(started), buildModules()).state]) {
    const item = asWorldItem(new SceneModel().list(state, 0).find(isKnight)!);
    const { pictures, shapes } = draw(item, true);
    const bases = pictures.filter(([key]) => key.startsWith('ride-'));
    expect(bases).toHaveLength(1);
    expect(bases[0]![0]).toMatch(/^ride-mount_giant_boar\/halt-/);
    expect(bases[0]!.slice(8, 10)).toEqual([frame.ax, frame.ay]);
    expect([...pictures, ...shapes].some(([key]) => /\/(edge-)?(horse|tail|mane)-/.test(key))).toBe(false);
    const fallback = draw(item, false).pictures;
    expect(fallback.some(([key]) => key.startsWith('mount-destrier/horse-'))).toBe(true);
    const knight = (calls: typeof pictures) => calls.filter(([key]) => key.startsWith('rider/'));
    expect(knight(pictures).some(([key]) => key === 'rider/knight-greatsword')).toBe(true);
    expect(knight(pictures)).toEqual(knight(fallback));
  }
  const rider = asWorldItem(new SceneModel().list(started, 0).find(isKnight)!);
  const moving = { ...rider, facing: -1 as const, speed: 4, look: 'frost2 holy1 storm1' };
  const tinted = draw(moving, true);
  const body = tinted.pictures.find(([key]) => key.startsWith('ride-'))!;
  expect(body[0]).toBe('ride-mount_giant_boar/gallop-1');
  expect(body[3]).toBe(-frame.wL);
  expect(tinted.pictures.some(([key]) => key.endsWith('/thin-halo'))).toBe(true);
  expect(tinted.pictures.map(([key]) => key)).toEqual(expect.arrayContaining([
    'mount-destrier/frost-2-horse-halt-1', 'mount-destrier/storm-1-mane-1', 'mount-destrier/storm-1-tail-1',
  ]));
  const hit = draw({ ...moving, look: '', hitAt: 0, flags: FLAG.flash }, true);
  expect(hit.shapes.some(([key]) => key === body[0])).toBe(true);
  expect(hit.shapes.some(([key]) => key === 'rider/knight-greatsword')).toBe(true);
  expect([...hit.pictures, ...hit.shapes, ...tinted.pictures].some(([key]) =>
    /\/(edge-|rim-)?(horse|mane|tail)-/.test(key))).toBe(false);
});
