import { readFileSync } from 'node:fs';
import { expect, it, onTestFinished } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, makeFixture, STEER_GRID } from '../../../src/sim/index';
import { fieldPainter } from '../../../src/world/bodies/field-motion';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import type { EnemyAct } from '../../../src/sim/contract/index';
import { bodyId } from '../../../src/sim/enemies/index';
import { rangedLA7 } from '../../../src/world/bodies/ranged-la7';
import { glamourCopies } from '../../../src/world/bodies/glamour-copy';
import { FLAG } from '../../../src/world/sheets/words';
import { makeBed, VIEW_OF_ONE } from '../../sim/enemies/driver';
import { item, recorder } from '../marks/raster';

function encounter(name: string, distance: number) {
  const bed = makeBed(undefined, VIEW_OF_ONE);
  bed.state.meta.level = { ...bed.state.meta.level, land: 7, level: 6 };
  const { x, y } = bed.state.rider.pos;
  const e = bed.put(bodyId(bed.data, 'LA7', name), 'regular', { x: x + distance, y });
  function draw(act: EnemyAct, now: number, tough = false, flags = 0) {
    const { sink, parts } = recorder(0, now);
    const enemy = item('enemy', { form: 'regular', state: act.state, stateSince: act.since,
      until: act.until, angle: Math.atan2(act.dir.y, act.dir.x), card: act.card, flags,
      glamour: glamourCopies(bed.state, 1)?.get(e.id), facing: -1 });
    const key = (tough ? 'field-la7-tough/' : 'field-la7/') + e.body + '_' + act.state;
    rangedLA7(enemy, sink, key, 0, 0, -.58, 1, .13);
    return parts;
  }
  return { bed, e, draw };
}

it('waits out Glamour, then focuses the lantern on the locked Single Bolt through release only', () => {
  const { bed, e, draw } = encounter("Will-o'-Wisp", 6);
  let copy = false;
  for (let i = 0; i < bed.ctx.ticks(10) && !e.act; i++) {
    bed.step();
    if (glamourCopies(bed.state, 1)?.has(e.id)) {
      copy = true;
      expect(e.act).toBeUndefined();
    }
  }
  expect(copy).toBe(true);
  const lock = e.act!;
  expect(lock.state).toBe('tell');
  for (const tough of [false, true]) {
    const early = draw(lock, lock.since, tough), late = draw(lock, lock.until - 1, tough);
    expect(late.at(-1)!.sx).toBeGreaterThan(early.at(-1)!.sx);
    expect(late.at(-1)!.rot).toBeCloseTo(Math.atan2(lock.dir.y, lock.dir.x));
    expect(draw(lock, lock.since, tough, FLAG.reduceMotion)).toEqual(draw(lock, lock.until - 1, tough, FLAG.reduceMotion));
    expect(draw(lock, lock.until, tough)).toHaveLength(0);
  }
  bed.step(lock.until - lock.since);
  expect(e.act!.state).toBe('strike');
  expect(draw(e.act!, bed.state.clock.tick).length).toBeGreaterThan(0);
  bed.step(e.act!.until - bed.state.clock.tick);
  expect(draw(e.act!, bed.state.clock.tick)).toHaveLength(0);
}, 15000);

it('burns the Cap-Blight sparks inward until the single live contact, not through its smoke', () => {
  const pack = JSON.parse(readFileSync('public/assets/la7/pack.json', 'utf8')) as PackJson;
  hold(pack);
  onTestFinished(() => drop(pack));
  const scene = new SceneModel();
  const { state, ctx, modules } = makeFixture({ modules: buildModules(), start: { level: 'LA7.3' } });
  const { x, y } = state.rider.pos;
  const e = modules.enemies.spawn(state, ctx, { body: bodyId(ctx.data, 'LA7', 'Cap-Blight Toadstool'),
    form: 'regular', pos: { x: x + 2, y }, hpMult: 1, hp: null, slot: -1 });
  const step = () => {
    state.clock.tick++;
    modules.rider.move(state, ctx);
    modules.enemies.move(state, ctx);
    modules.rider.takeHits(state, ctx);
    modules.enemies.cleanUp(state, ctx);
    scene.tick(state, ctx.takeEvents());
  };
  const rays = () => {
    const body = scene.list(state, 1).find(q => q.kind === 'enemy' && q.id === e.id)!;
    const { sink, parts } = recorder(0, state.clock.tick);
    const frames: string[] = [];
    sink.picture = key => { frames.push(key); };
    fieldPainter(body.look)!(body, sink);
    if (body.state === 'tell') expect(frames).toContain('field-la7/' + e.body + '_tell');
    return parts.filter(p => p.shape === 'diamond' && p.colour === 0xffea93).map(p => p.sx);
  };
  state.rider.steer.x = STEER_GRID;
  step();
  state.rider.steer.x = 0;
  for (let i = 0; !e.act && i < ctx.ticks(5); i++) step();
  const { since, until } = e.act!, hp = state.rider.hp;
  while (state.clock.tick < since + .8 * (until - since)) step();
  const lit = rays();
  expect(lit).toHaveLength(6);
  while (state.clock.tick < until - 1) step();
  const last = rays();
  expect(last).toHaveLength(6);
  expect(last.every((size, i) => size > 0 && size < lit[i]!)).toBe(true);
  expect(state.rider.hp).toBe(hp);
  step();
  expect(rays()).toHaveLength(0);
  expect(state.rider.hp).toBeLessThan(hp);
  const blast = state.departed.find(d => d.enemyId === e.id)!.blast!;
  while (state.clock.tick < blast.strikeUntil) step();
  expect(state.hazards.some(h => h.ownerId === e.id && h.phase === 'live')).toBe(false);
});

it('primes all three bells through the real Lit Fuse and clears them at the retained blast cutoff', () => {
  const { bed, e, draw } = encounter('Cap-Blight Toadstool', 1);
  for (let i = 0; i < bed.ctx.ticks(5) && !e.act; i++) bed.step();
  const fuse = e.act!;
  expect(fuse.state).toBe('tell');
  bed.step(fuse.until - fuse.since);
  const gone = bed.state.departed.find(d => d.enemyId === e.id)!;
  expect(gone.tick).toBe(fuse.until);
  const strike: EnemyAct = { ...fuse, state: 'strike', since: gone.tick, until: gone.blast!.strikeUntil };
  for (const tough of [false, true]) {
    const bells = (act: EnemyAct, tick: number) => draw(act, tick, tough).filter(p =>
      p.shape === 'disc' && p.colour === (tough ? 0xfffdf1 : 0xffea93));
    const hot = bells(fuse, fuse.until - 1);
    expect(hot).toHaveLength(3);
    expect(hot[0]!.sx).toBeGreaterThan(bells(fuse, fuse.since)[0]!.sx);
    expect(bells(strike, strike.since)).toHaveLength(3);
    expect(draw(strike, strike.until, tough)).toHaveLength(0);
  }
}, 15000);
