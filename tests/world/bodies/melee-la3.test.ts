import { expect, it } from 'vitest';
import { bendWeight } from '../../../src/scenes/level/bend';
import { bodyId } from '../../../src/sim/enemies/index';
import { meleeBendLA3 } from '../../../src/world/bodies/melee-la3';
import { FLAG } from '../../../src/world/sheets/words';
import { cardOf, makeBed, nearOf, toItsSide } from '../../sim/enemies/driver';
import { item, recorder } from '../marks/raster';

it.each([
  ['Bog Drowned', 'Hook', false], ['Bog Drowned', 'Hook', true],
  ['Marsh Leech', 'Cut-in', false], ['Marsh Leech', 'Cut-in', true],
] as const)('%s loads, releases and resets on %s (tough: %s)', (name, move, tough) => {
  const bed = makeBed(undefined, undefined, tough ? 'LA3.6' : 'LA3.1');
  const rider = bed.state.rider.pos, face = tough ? -1 : 1;
  const distance = nearOf(cardOf(move));
  const e = toItsSide(bed, bed.put(bodyId(bed.data, 'LA3', name), 'regular',
    { x: rider.x - face * distance * 0.8, y: rider.y + distance * 0.6 }));
  e.slowMult = 0;
  for (let i = 0; !e.act && i < bed.ctx.ticks(4); i++) bed.step();
  expect(e.act?.state).toBe('tell');
  const draw = (flags = 0, primary = false) => {
    const a = e.act, now = bed.state.clock.tick;
    const picture = item('enemy', { form: e.form, flags, ...(a && {
      state: a.state, stateSince: a.since, until: a.until, card: a.card, angle: Math.atan2(a.dir.y, a.dir.x),
    }) });
    const key = (tough ? 'field-la3-tough/' : 'field-la3/') + e.body +
      (primary ? '' : a?.state === 'tell' ? '_tell' : a?.state === 'strike' || (a && now - a.since < 6) ? '_strike' : '');
    return meleeBendLA3(picture, recorder(0, now).sink, key, 0, 0, face * 192, move === 'Hook' ? 190 : 105, 0);
  };
  const advance = () => bed.step(e.act!.until - bed.state.clock.tick);
  bed.step(e.act!.until - bed.state.clock.tick - 1);
  const lock = Math.sign(e.act!.dir.x);
  expect(draw()!.dx * lock).toBeLessThan(0);
  if (move === 'Cut-in' && !tough) expect(draw(0, true)!.dx * lock).toBeLessThan(0);
  for (const flag of [FLAG.reduceMotion, FLAG.stunned, FLAG.leaving]) expect(draw(flag)).toBeUndefined();
  advance();
  expect(e.act?.state).toBe('strike');
  bed.step(Math.floor((e.act!.until - bed.state.clock.tick) / 2));
  const release = draw()!;
  expect(release.dx * lock).toBeGreaterThan(0);
  if (move === 'Cut-in' && !tough) {
    const bite = draw(0, true)!;
    expect(bite.dx * lock).toBeGreaterThan(0);
    expect(bendWeight(bite, -78)).toBe(1);
    expect(bendWeight(bite, -5)).toBe(0);
  }
  expect(bendWeight(release, -5)).toBe(0);
  advance();
  expect(e.act?.state).toBe('recover');
  expect(draw()).toBeDefined();
  bed.step(8);
  expect(Math.sign(draw()!.dx) * lock).toBe(move === 'Hook' ? 1 : -1);
  advance();
  expect(draw()).toBeUndefined();
});
