import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { WorldSink } from '../../../src/contracts/world';
import { asWorldItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { skylordOwn } from '../../../src/sim/boss/skylord';
import { buildModules, createSim, firstRideStart } from '../../../src/sim';
import { fieldPainter } from '../../../src/world/bodies/field-motion';
import { SHADOW_FRAME } from '../../../src/world/bodies/regular';
import { drop, hold, showSheet, type PackJson } from '../../../src/world/sheets/pack';
import { StandRider } from '../../sim/integration/bed';
import { recorder } from '../marks/raster';

it.each(['LA5.4', 'LA5.8'] as const)('brings the Matriarch down over the committed lane before contact in %s', level => {
  const sim = createSim({ ...firstRideStart(), level, firstRun: false }, 20261204, 'computer', buildModules());
  const { state, ctx } = sim, scene = new SceneModel(), rider = new StandRider();
  const fights = ctx.data.level(level).fights;
  const index = fights.findIndex(f => f.row.role === 'Skylord');
  state.fightsDone = fights.slice(0, index).map((_, i) => i);
  state.clock.wave = ctx.ticks(fights[index]!.atS) - 1;
  const step = () => {
    state.rider.hp = state.rider.maxHp;
    scene.tick(state, sim.step(rider.inputs(state)).events);
  };
  const dread = level === 'LA5.8';
  const locked = () => state.boss?.stage === 'fight' && state.hazards.find(h =>
    h.card === (dread ? 'S4' : 'S1') && h.phase === 'tell' && !h.mark?.preview &&
    (!dread || skylordOwn(state.boss!).dive === 2));
  for (let i = 0; i < 2600 && !locked(); i++) step();
  const lane = locked();
  if (!lane) throw Error('missing committed dive');
  const packs: PackJson[] = ['common', 'la5'].map(p => JSON.parse(readFileSync('public/assets/' + p + '/pack.json', 'utf8')));
  packs.forEach(p => hold(p));
  try {
    const look = 'enemy_la5_crag_wyvern_matriarch';
    const stem = (dread ? 'field-la5-dread/' : 'field-la5/') + look;
    const land = packs[1]!;
    const poses = (ready: boolean) => land.sheets.forEach((sheet, i) => {
      if (sheet.file.startsWith('field-la5-')) showSheet(land, i, ready);
    });
    if (!dread) poses(false);
    const paint = fieldPainter(look)!;
    const draw = (quiet = false) => {
      scene.setReduceMotion(quiet);
      const row = scene.list(state, .5).find(q => q.kind === 'enemy' && q.id === lane.ownerId)!;
      const pics: Parameters<WorldSink['picture']>[] = [];
      const { sink } = recorder(1/64, state.clock.tick + .5);
      sink.picture = (...args) => pics.push(args);
      paint(asWorldItem(row), sink);
      const shadow = pics.find(p => p[0] === SHADOW_FRAME)!;
      expect(shadow.slice(1, 3)).toEqual([row.x, row.y]);
      return { body: pics.find(p => p[0].startsWith(stem)), shadow, angle: row.angle };
    };
    const half = Math.floor((state.clock.tick + lane.liveAt) / 2);
    while (state.clock.tick < half) step();
    expect(draw().body).toBeUndefined();
    while (state.clock.tick < lane.liveAt - 10) step();
    if (!dread) {
      const launch = draw().body!;
      expect(launch?.[0]).toBe(stem);
      expect(launch[7]).toBeGreaterThan(0);
      poses(true);
      expect(draw().body!.slice(1)).toEqual(launch.slice(1));
    }
    const height = (quiet = false) => {
      const { body, shadow, angle } = draw(quiet);
      expect(body?.[0]).toBe(stem + '_tell');
      expect(body![1]).toBe(shadow[1]);
      const { x0, x1, y0, y1 } = skylordOwn(state.boss!).lane;
      expect(Math.cos(angle - Math.atan2(y1 - y0, x1 - x0))).toBeCloseTo(1);
      if (Math.abs(x1-x0) > .01) expect(Math.sign(body![3])).toBe(Math.sign(x1-x0));
      return shadow[2] - body![2];
    };
    const high = height(), still = height(true);
    while (state.clock.tick < lane.liveAt - 1) step();
    expect(height()).toBeLessThan(high);
    expect(height()).toBeGreaterThan(0);
    expect(height(true)).toBeCloseTo(still);
    expect(lane.phase).toBe('tell');
    if (!dread) poses(false);
    step();
    expect(lane.phase).toBe('live');
    if (!dread) {
      const skim = draw().body!;
      expect(skim?.[0]).toBe(stem);
      poses(true);
      expect(draw().body!.slice(1, 3)).toEqual(skim.slice(1, 3));
    }
    expect(draw().body?.[0]).toBe(stem + '_strike');
  } finally {
    packs.forEach(p => drop(p));
  }
});
