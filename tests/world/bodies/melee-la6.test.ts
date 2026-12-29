import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { recoilChart } from '../../../src/scenes/level/recoil';
import { buildModules, createSim, firstRideStart } from '../../../src/sim';
import { lookFor } from '../../../src/world';
import { drop, showSheet, type PackJson } from '../../../src/world/sheets/pack';
import { sharedStatus } from '../../../src/sim/contract/index';
import { bodyId } from '../../../src/sim/enemies/index';
import { meleeBendLA6 } from '../../../src/world/bodies/melee-la6';
import { FLAG } from '../../../src/world/sheets/words';
import { cardOf, makeBed, nearOf, toItsSide } from '../../sim/enemies/driver';
import { item, recorder } from '../marks/raster';

it.for([
  ['enemy_la6_ash_thrall', 'Hook, Swarmer', -.5],
  ['enemy_la6_hellhound', 'Cut-in, Pack Flanker', -1],
] as const)('plants the unmarked %s tell on primary art with reduced motion', ([body, card, y], { onTestFinished }) => {
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la6/pack.json', 'utf8'));
  const key = 'field-la6/' + body;
  showSheet(pack, pack.frames[key]!.sheet, true);
  onTestFinished(() => drop(pack));
  const sim = createSim({ ...firstRideStart(), level: 'LA6.1', firstRun: false }, 1, 'computer', buildModules());
  const { state, ctx } = sim, scene = new SceneModel();
  scene.setReduceMotion(true);
  const enemy = ctx.modules.enemies.spawn(state, ctx, { body, form: 'regular',
    pos: { x: -.7, y }, hp: 200, hpMult: 1, slot: -1 });
  let planted: Float32Array | undefined, ticks = 0;
  for (let i = 0; i < ctx.ticks(3); i++) {
    scene.tick(state, sim.step([]).events);
    const row = scene.list(state, 1).find(q => q.kind === 'enemy' && q.id === enemy.id);
    if (row?.card !== card) continue;
    const { sink } = recorder(0, state.clock.tick);
    let drawn = false;
    sink.picture = (id, _x, _y, w, h, rot, _rgb, alpha, ax, ay, _add, _clip, bend) => {
      if (id !== key || !alpha) return;
      drawn = true;
      if (row.state === 'strike') return expect(bend).toBeUndefined();
      expect(bend?.pins).toBeDefined();
      const { positions, uvs } = recoilChart(bend!, w, h, rot, ax!, ay!);
      if (!planted) {
        const dog = body === 'enemy_la6_hellhound';
        const x = dog ? 188/192 : 181/192, v = dog ? 65/119 : 94/164;
        const j = uvs.findIndex((u, n) => !(n%2) && u === Math.fround(x) && uvs[n+1] === Math.fround(v));
        expect(j).toBeGreaterThanOrEqual(0);
        expect(Math.hypot(positions[j]! - (x-.5)*w, positions[j+1]! - (v-1)*h)).toBeGreaterThan(.1);
        planted = positions;
      } else {
        expect(positions.length).toBe(planted.length);
        expect(positions.every((v, n) => Math.abs(v - planted![n]!) < 1e-5)).toBe(true);
      }
    };
    lookFor(row.kind, row.look, row.form)!(row, sink);
    expect(drawn).toBe(true);
    if (row.state === 'strike') { expect(ticks).toBeGreaterThan(1); return; }
    ticks++;
  }
  throw Error('No first strike');
});

it.each([
  ['Hellhound', 'Cut-in', 'enemy_la6_hellhound'],
  ['Ash Thrall', 'Hook', 'enemy_la6_ash_thrall'],
] as const)('%s loads without a mark, strikes on lock and releases even on a retained strike cut', (name, attack, look) => {
  const bed = makeBed(), rider = bed.state.rider.pos;
  const e = toItsSide(bed, bed.put(bodyId(bed.data, 'LA6', name), 'regular',
    { x: rider.x + nearOf(cardOf(attack)), y: rider.y }));
  e.slowMult = 0;
  for (let i = 0; i < bed.ctx.ticks(3) && !e.act; i++) bed.step();
  expect(e.act?.state).toBe('tell');
  const angle = Math.atan2(e.act!.dir.y, e.act!.dir.x);
  function bend(suffix: string, tough = false, flags = 0) {
    const act = e.act!;
    const actor = item('enemy', { look, card: act.card, state: act.state, flags, angle,
      stateSince: act.since, until: act.until });
    const key = (tough ? 'field-la6-tough/' : 'field-la6/') + look + suffix;
    return meleeBendLA6(actor, recorder(0, bed.state.clock.tick).sink, key, 0, 0, -1, 1, 0);
  }
  bed.step(e.act!.until - bed.state.clock.tick - 1);
  expect(bed.state.hazards.some(h => h.ownerId === e.id)).toBe(false);
  const loaded = bend('_tell')!;
  expect(loaded.dy).toBeGreaterThan(0);
  expect(loaded.dx*Math.cos(angle)).toBeLessThan(0);
  expect(bend('_tell', true, FLAG.reduceMotion)).toBeUndefined();
  expect(bend('_tell', false, FLAG.stunned)).toBeUndefined();
  bed.step();
  expect(e.act!.state).toBe('strike');
  bed.step(Math.floor((e.act!.until - e.act!.since)/2));
  const strike = bend('_strike', true)!;
  expect(strike.dx*Math.cos(angle)).toBeGreaterThan(0);
  expect(strike.dy).toBeLessThan(loaded.dy);
  if (name === 'Hellhound') {
    sharedStatus(e).rootUntil = e.act!.until + 1;
    bed.step();
  } else bed.step(e.act!.until - bed.state.clock.tick);
  expect(e.act!.state).toBe('recover');
  const released = bend('_strike')!;
  expect(released.dy).toBeGreaterThan(strike.dy);
  expect(released).toEqual(bend('', true));
  expect(bend('', false, FLAG.leaving)).toBeUndefined();
});
