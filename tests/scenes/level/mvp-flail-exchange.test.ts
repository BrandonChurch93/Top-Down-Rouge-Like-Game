import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { rotOn } from '../../../src/sim/weapons/frame';
import { buildModules, createSim, type InputBody } from '../../../src/sim/index';
import { STEER_GRID } from '../../../src/sim/contract/index';
import { partnerRelic } from '../../../src/sim/cards/pool';
import { taughtBodies } from '../../../src/sim/director/index';
import { weaponLines } from '../../../src/world/effects/index';
import { FLAIL_PART } from '../../../src/world/effects/starters';
import { BED_SEEDS, data, level, start } from '../../sim/integration/bed';

it('keeps the packed pass gated and the new Morning Star opposite the moving first head at Collect', () => {
  const item = 'spiked_flail';
  const sim = createSim({ ...start, firstRun: false, loadout: { ...start.loadout, starter: item } },
    BED_SEEDS[0], 'computer', buildModules());
  const { state, ctx, modules } = sim;
  for (let i = 1; i < data.number('rank_cap'); i++) modules.cards.grant(state, ctx, item);
  modules.cards.grant(state, ctx, partnerRelic(item));
  const scene = new SceneModel();
  const frames = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8')).frames;
  const paint = weaponLines(key => frames[key]).find(l => l.look === item)!.painter;
  const step = (inputs: InputBody[]) => {
    const { events } = sim.step(inputs);
    scene.tick(state, events);
    return events;
  };
  const ride: InputBody[] = [{ type: 'steer', x: STEER_GRID, y: 0 }];
  for (let i = 0; i < 8; i++) step(ride);
  const angle = () => Number(state.build.weapons[0]!.own['angle']);
  const turn = 2 * Math.PI / ctx.ticks(data.number('w_flail_period_s_evolved'));
  const spawn = (a: number) => modules.enemies.spawn(state, ctx, {
    body: taughtBodies(data, level)[0]!.id, form: 'regular', hp: 500, hpMult: 1, slot: -1,
    pos: { x: state.rider.pos.x + 2 * Math.cos(a), y: state.rider.pos.y + 2 * Math.sin(a) },
  });
  const pack = [-1, 0, 1].map(i => spawn(angle() + (1 + i) * turn));
  const other = spawn(angle() + 2 * turn + Math.PI);
  modules.chests.drop(state, ctx, { ...state.rider.pos }, 'elite');
  const before = step(ride);
  for (const e of pack) expect(before).toContainEqual(expect.objectContaining({ type: 'enemyHit', weapon: item, id: e.id }));
  const phase = angle();
  let events: typeof before = [];
  for (let i = 0; i < ctx.ticks(4) && state.run.overlay; i++) {
    const o = state.run.overlay;
    if (o.kind !== 'chest') throw Error('expected chest');
    if (state.run.gateTick < o.inputFrom) step([]);
    else if (o.stage === 'reveal') step([{ type: 'skip' }]);
    else if (o.stage === 'choice') step([{ type: 'prompt', prompt: 'chestChoice', choice: 'evolved_morning_star_of_ruin' }]);
    else events = step([{ type: 'prompt', prompt: 'chestCollect' }, ...ride]);
  }
  expect(angle()).toBeCloseTo(phase + turn);
  expect(events.flatMap(e => e.type === 'enemyHit' && e.weapon === item ? [e.id] : [])).toEqual([other.id]);
  expect(rotOn(state, other)).toBeCloseTo(data.number('w_flail_rot_bonus_evolved'));
  for (const a of [1, .5, 0]) {
    const rows = scene.list(state, a);
    const rider = rows.find(r => r.kind === 'rider')!;
    const heads: { x: number; y: number }[] = [];
    for (const row of rows.filter(r => r.kind === 'shape' && r.look === item)) {
      paint(row, { now: state.clock.tick, add() {}, picture(name, x, y, _w, _h, _rot, _t, alpha) {
        if (name === FLAIL_PART + '/ball' && alpha === 1) heads.push({ x, y });
      } });
    }
    expect(heads).toHaveLength(2);
    if (a === 1) {
      const contacts = state.shapes.flatMap(s => s.weapon === item && s.shape.kind === 'circle'
        ? [{ x: s.shape.x, y: s.shape.y }] : []);
      expect(heads).toEqual(contacts);
    }
    expect(heads[0]!.x + heads[1]!.x).toBeCloseTo(2 * rider.x, 6);
    expect(heads[0]!.y + heads[1]!.y).toBeCloseTo(2 * rider.y, 6);
  }
  expect(step(ride).some(e => e.type === 'enemyHit' && e.weapon === item)).toBe(false);
});
