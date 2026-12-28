import { expect, it } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { bendWeight } from '../../../src/scenes/level/bend';
import { SceneModel } from '../../../src/scenes/level/model';
import { sharedStatus } from '../../../src/sim/contract/index';
import { bodyId } from '../../../src/sim/enemies/index';
import { diveBendLA2 } from '../../../src/world/bodies/dive-la2';
import { fieldBend } from '../../../src/world/bodies/field-bends';
import { wingBeat } from '../../../src/world/bodies/wing-clock';
import { FLAG } from '../../../src/world/sheets/words';
import { makeBed } from '../../sim/enemies/driver';
import { made, step } from '../../sim/weapons/made_loop';
import { recorder } from '../marks/raster';

it('keeps the Rookery Call owl on its own orbit and single Dive, never a cleared or child copy', () => {
  const run = made('LA2.4', null);
  const { state, ctx } = run.sim;
  state.due.bossWarning = 1;
  run.modules.boss.warning(state, ctx);
  const scene = new SceneModel();
  const seen = new Set<string>();
  let id: number | undefined;
  for (let i = 0; i < ctx.ticks(40) && seen.size < 3; i++) {
    const events = step(run);
    id ??= state.enemies.find(e => e.form === 'helper' && !e.gone)?.id;
    if (id === undefined) continue;
    scene.tick(state, events);
    const row = scene.list(state, 0).find(r => r.kind === 'enemy' && r.id === id);
    if (!row || row.state === 'recover') continue;
    const phase = row.state ?? 'orbit';
    if (seen.has(phase)) continue;
    const key = 'field-la2/' + row.look + (row.state ? '_' + row.state : '');
    const pose = (patch: Partial<WorldItem>) => diveBendLA2({ ...row, ...patch },
      recorder(0, state.clock.tick).sink, key, 0, 0, 192, 141, 0);
    expect(row.look).toBe('enemy_la2_night_owlkin');
    expect(row.fieldRecruit).toBe(true);
    expect(pose({})).toBeDefined();
    expect(pose({ fieldRecruit: false })).toBeUndefined();
    expect(pose({ form: 'event', fieldRecruit: undefined })).toBeUndefined();
    expect(pose({ fieldRecruit: true, splitterAge: 0 })).toBeUndefined();
    expect(pose({ fieldRecruit: true, clearedAt: state.clock.tick })).toBeUndefined();
    if (row.state) {
      expect(row.card).toBe('Dive, Flier');
      expect(pose({ fieldRecruit: true, card: 'Echo Dive, elite Flier' })).toBeUndefined();
    }
    seen.add(phase);
  }
  expect(seen).toEqual(new Set(['orbit', 'tell', 'strike']));
  const boss = state.enemies.find(e => e.id === state.boss!.enemyId)!;
  const hit = { enemyId: boss.id, amount: boss.maxHp * 2, weapon: 'test-weapon', crit: false };
  expect(run.modules.boss.damage(state, ctx, boss, hit).killed).toBe(true);
  scene.tick(state, step(run));
  expect(state.hazards.some(h => h.ownerId === id && h.phase === 'live')).toBe(false);
  for (const row of scene.list(state, 0).filter(r => r.kind === 'enemy' && r.id === id)) {
    expect(diveBendLA2(row, recorder(0, state.clock.tick).sink,
      'field-la2/' + row.look, 0, 0, 192, 141, 0)).toBeUndefined();
  }
});

it('beats above and below the harness during a live Night Owlkin orbit, outside Dive', () => {
  const bed = makeBed();
  const { state } = bed;
  const { x, y } = state.rider.pos;
  const owl = bed.put(bodyId(bed.data, 'LA2', 'Night Owlkin'), 'regular', { x: x-4, y });
  const scene = new SceneModel();
  const seen = new Set<string>();
  for (let i = 0; i < 400 && seen.size < 2; i++) {
    bed.step();
    scene.tick(state, []);
    if (owl.act || owl.pose !== 'air') continue;
    const row = scene.list(state, 0).find(r => r.kind === 'enemy' && r.id === owl.id);
    if (!row || row.card || row.state || !row.speed) continue;
    const now = state.clock.tick;
    const stride = wingBeat(row, now).cycle < .5;
    const cut = row.look + (stride ? '_stride' : '');
    const pose = (item: WorldItem = row, tier = 'field-la2/', w = 192/141, at = now) =>
      fieldBend(item, recorder(0, at).sink, tier+cut, 0, 0, w, 1, 0, false, false, false);
    const wing = pose()!;
    expect(wing).toBeDefined();
    expect(bendWeight(wing, -60/141)).toBe(0);
    expect(bendWeight(wing, stride ? -12/141 : -133/141)).toBe(1);
    expect(pose(row, 'field-la2-tough/', -192/141)!.dx).toBeCloseTo(-wing.dx);
    expect(pose(row, 'field-la2/', 192/141, now+1)).not.toEqual(wing);
    expect(pose({ ...row, flags: row.flags | FLAG.reduceMotion })).toBeUndefined();
    expect(pose({ ...row, flags: row.flags | FLAG.stunned })).toBeUndefined();
    seen.add(cut);
  }
  expect(seen.size).toBe(2);
});

it('trails the barred feathers at entry, then keeps both strokes alive at zero ground speed', () => {
  const item: WorldItem = {
    kind: 'enemy', look: 'enemy_la2_night_owlkin', form: 'regular', facing: 1, id: 4, speed: 0,
    x: 0, y: 0, x2: 0, y2: 0, angle: 0, arc: 0, size: .4, size2: 0, t: 0, value: 0, flags: 0, since: 100,
  };
  const sample = (now: number) => {
    const down = wingBeat(item, now).cycle < .5;
    const key = 'field-la2/' + item.look + (down ? '_stride' : '');
    const bend = diveBendLA2(item, recorder(0, now).sink, key, 0, 0, 1, 1, 0)!;
    expect(bendWeight(bend, -60/141)).toBe(0);
    return bend;
  };
  const edge = sample(100);
  const hover = Array.from({ length: 60 }, (_, i) => sample(200+i));
  expect(hover.every(b => b.dx > edge.dx)).toBe(true);
  expect(hover.some(b => b.to > b.from && b.dy > 0)).toBe(true);
  expect(hover.some(b => b.to < b.from && b.dy < 0)).toBe(true);
});

function dive(form: 'regular' | 'elite') {
  const bed = makeBed();
  const { state } = bed;
  const { x, y } = state.rider.pos;
  const e = bed.put(bodyId(bed.data, 'LA2', 'Night Owlkin'), form, { x: x-2.2, y });
  for (let i = 0; i < 400 && e.act?.state !== 'tell'; i++) bed.step();
  const ring = state.hazards.find(h => h.ownerId === e.id && h.mark?.kind === 'dive')!;
  const model = new SceneModel();
  function pose(tough = false, flags = 0) {
    model.tick(state, []);
    const row = model.list(state, 0).find(i => i.kind === 'enemy' && i.id === e.id)!;
    const key = (tough ? 'field-la2-tough/' : 'field-la2/') + row.look + '_' + row.state;
    return diveBendLA2({ ...row, flags }, recorder(0, state.clock.tick).sink, key, 0, 0, row.facing*1.3, 1, 0);
  }
  return { bed, e, ring, pose };
}

it.each(['regular', 'elite'] as const)('brakes the %s owl above the mark until the real Dive lands', form => {
  const { bed, e, ring, pose } = dive(form);
  const high = pose()!, quiet = pose(true, FLAG.reduceMotion);
  bed.step(Math.floor((e.act!.until - bed.state.clock.tick)/3));
  expect(pose()!.dy).toBeLessThan(high.dy);
  expect(pose(true, FLAG.reduceMotion)).toEqual(quiet);
  bed.step(e.act!.until - bed.state.clock.tick);
  const start = pose(true)!;
  bed.step(ring.liveAt - bed.state.clock.tick - 1);
  const last = pose(true)!;
  expect(ring.phase).toBe('tell');
  expect(last.dy * bendWeight(last, 0)).toBeLessThan(0);
  expect(last.dy).toBeGreaterThan(start.dy);
  bed.step();
  const landed = pose()!;
  expect(ring.phase).toBe('live');
  expect(bendWeight(landed, 0)).toBe(0);
  expect(landed.dy).toBeGreaterThan(0);
  expect(pose(false, FLAG.stunned)).toBeUndefined();
});

it('abandons the swoop on a real root without replaying touchdown', () => {
  const { bed, e, pose, ring } = dive('regular');
  bed.step(e.act!.until - bed.state.clock.tick);
  sharedStatus(e).rootUntil = ring.liveAt + 1;
  bed.step();
  expect(e.act?.state).toBe('recover');
  expect(bendWeight(pose()!, 0)).toBe(0);
  expect(pose(true, FLAG.reduceMotion)).toBeUndefined();
  bed.step(e.act!.until - bed.state.clock.tick);
  expect(pose()).toBeUndefined();
});
