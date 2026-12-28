import { expect, it } from 'vitest';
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
