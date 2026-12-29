import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { WorldSink } from '../../../src/contracts/world';
import { settingNumber, settingNumbers } from '../../../src/data/index';
import { SceneModel } from '../../../src/scenes/level/model';
import { weapons } from '../../../src/sim/weapons/index';
import { power } from '../../../src/sim/weapons/mutation';
import { mutationLines } from '../../../src/world/effects/index';
import { MUTATION_BLIGHT } from '../../../src/world/effects/mutations';
import type { FrameFacts } from '../../../src/world/effects/steel';
import { ANY, register, unregister } from '../../../src/world/index';
import { run, still, weaponFixture } from '../../sim/weapons/helper';
import { lordRide } from '../../sim/boss/lords/union-ride';

it('spreads once from a Rotted helper killed by mount contact inside a locked ring', () => {
  const ride = lordRide(1, 1);
  const { state, ctx, sim, slot } = ride;
  expect(state.boss?.ring?.locked).toBe(true);
  state.build.weapons = [{ ...slot, item: 'blight_curse', rank: settingNumber('rank_cap'), form: 'evolved', own: {} }];
  weapons.rebuild(state, ctx);
  const at = state.rider.pos;
  const helper = (dx: number) => sim.modules.enemies.spawn(state, ctx, {
    body: 'enemy_la1_camp_looter', form: 'helper', pos: { x: at.x + dx, y: at.y }, hpMult: 1, hp: null, slot: -1,
  });
  const doomed = helper(0);
  ride.step();
  expect(doomed.status.rot).toHaveLength(1);
  state.build.weapons.push({ ...slot, item: 'greatsword', rank: 3, form: 'base', own: {} });
  weapons.rebuild(state, ctx);
  const others = [1, 1.2, 1.4, 1.6, 1.8].map(helper);
  const hp = others.map(e => e.hp);
  doomed.hp = .01;
  const start = ride.events.length;
  ride.step();
  expect(ride.events.slice(start)).toContainEqual(expect.objectContaining({ type: 'enemyKilled', id: doomed.id, weapon: 'mutation_steel' }));
  const spreads = () => state.shapes.filter(s => s.weapon === MUTATION_BLIGHT);
  expect(spreads()).toHaveLength(1);
  expect(others.map(e => e.hp)).toEqual(hp);
  expect(others.map(e => e.status.rot ?? [])).toEqual([...[1,2,3,4].map(() => [expect.objectContaining({ weapon: MUTATION_BLIGHT })]), []]);
  const model = new SceneModel();
  model.tick(state, ride.events.slice(start));
  const spread = model.list(state, 0).find(r => r.kind === 'shape' && r.look === MUTATION_BLIGHT)!;
  expect(spread.cast).toHaveLength(4);
  const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8')) as { frames: Record<string, FrameFacts> };
  const { painter } = mutationLines(key => frames[key]).find(line => line.look === MUTATION_BLIGHT)!;
  const pics: string[] = [];
  painter(spread, { now: state.clock.tick, picture: key => pics.push(key), add() {} });
  expect(pics.filter(key => key === 'fx-curse/vine')).toHaveLength(4);
  for (let i = 0; i <= ctx.ticks(settingNumbers('mutation_blight_blightborn')[3]!); i++) {
    ride.step();
    expect(spreads()).toHaveLength(0);
  }
});

it('joins a real Blightborn corpse to the marked neighbours, not the extra body inside its radius', () => {
  const fx = weaponFixture('blight_curse', settingNumber('rank_cap'), 'evolved');
  const { state, ctx } = fx;
  weapons.rebuild(state, ctx);
  const [range, radius, cap] = settingNumbers('mutation_blight_blightborn');
  const scale = power(state).G;
  const y = -range! * scale / 2;
  const corpse = still(fx, 0, y);
  const neighbours = Array.from({ length: cap! + 1 }, (_, i) => {
    const angle = (i / cap! - 0.5) * Math.PI;
    const distance = radius! * scale * (i + 1) / (cap! + 2);
    return still(fx, Math.sin(angle) * distance, y - Math.cos(angle) * distance);
  });
  for (const e of state.enemies) e.body = 'Briar Thrall';
  const limit = ctx.ticks(settingNumber('mutation_damage_window_s'));
  for (let i = 0; i < limit && !corpse.gone; i++) {
    if (corpse.status['rot']) corpse.hp = Number.MIN_VALUE;
    run(fx, 1);
  }
  expect(corpse.gone).toBe(true);
  const marked = neighbours.filter(e => (e.status['rot'] as { weapon: string }[] | undefined)?.some(m => m.weapon === MUTATION_BLIGHT));
  expect(marked).toHaveLength(cap!);
  const cast = marked.map(e => ({ ...e.pos, r: e.hurtRadius }));
  const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8')) as { frames: Record<string, FrameFacts> };
  const { painter } = mutationLines(key => frames[key]).find(line => line.look === MUTATION_BLIGHT)!;
  const model = new SceneModel();
  register('shape', MUTATION_BLIGHT, ANY, painter);
  try {
    // run() increments the clock after firing. Show the actual death tick.
    state.clock.tick--;
    model.tick(state, ctx.takeEvents());
    const spread = model.list(state, 0).find(row => row.kind === 'shape' && row.look === MUTATION_BLIGHT)!;
    expect(spread.cast).toEqual(cast);
    const vines = (row: typeof spread) => {
      const pics: Parameters<WorldSink['picture']>[] = [];
      painter(row, {
        now: state.clock.tick, flashing: 'off', picture: (...args) => pics.push(args),
        add: () => { throw new Error('Unexpected placeholder geometry'); },
      });
      return pics.filter(p => p[0] === 'fx-curse/vine');
    };
    expect(vines({ ...spread, cast: undefined })).toHaveLength(0);
    const links = vines(spread);
    expect(links).toHaveLength(marked.length);
    links.forEach(([, x, y, length, , angle, , alpha, , , add], i) => {
      const dx = Math.cos(angle) * length / 2, dy = Math.sin(angle) * length / 2;
      expect(x - dx).toBeCloseTo(corpse.pos.x);
      expect(y - dy).toBeCloseTo(corpse.pos.y);
      expect(x + dx).toBeCloseTo(marked[i]!.pos.x);
      expect(y + dy).toBeCloseTo(marked[i]!.pos.y);
      expect(alpha).toBeGreaterThan(0);
      expect(add).toBe(false);
    });
    state.clock.tick++;
    state.shapes = [];
    marked[0]!.pos.x += 1;
    model.tick(state, []);
    const kept = model.list(state, 0).find(row => row.kind === 'shape' && row.look === MUTATION_BLIGHT)!;
    expect(kept.cast).toEqual(cast);
  } finally {
    unregister('shape', MUTATION_BLIGHT, ANY);
  }
});
