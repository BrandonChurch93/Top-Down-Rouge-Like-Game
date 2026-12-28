import { expect, it } from 'vitest';
import { runner, runnerOwn } from '../../src/sim/boss/runner';
import { brambleCutoff, cutoffOwn } from '../../src/sim/boss/runner-la2';
import { hartHinge, paintBramble, paintHartHinge } from '../../src/world/hart-hinge';
import { rideTo, roleFixture } from '../sim/boss/role-helpers';
import { item, recorder } from './marks/raster';

it('the real inside-flank hit opens the latch once without ending the wall', () => {
  const sign = brambleCutoff();
  const f = roleFixture(frame => runner(frame, [sign]), 'Runner', false, 2);
  const { fight, body, state } = f;
  const ring = fight.ring!;
  body.pos = { x: ring.x + 3, y: ring.y };
  runnerOwn(fight).head = Math.PI / 2;
  const link = cutoffOwn(fight);
  link.from = state.clock.tick + 1;
  link.until = link.from + f.ctx.ticks(f.data.number('hart.bramble.life_s'));
  const read = () => hartHinge(fight, body, state.clock.tick, state.rider.pos);
  const hit = () => sign.seams.hit!(state, f.ctx, fight, body, 1, null);
  expect(read()).toBeUndefined();
  state.clock.tick = link.from;
  for (const [x, y] of [[1, 0], [0, 1], [-2.1, 0]] as const) {
    rideTo(f, { x: body.pos.x + x, y: body.pos.y + y });
    expect(read()).toBe('latched');
    expect(hit()).toBeNull();
  }
  rideTo(f, { x: body.pos.x - 1, y: body.pos.y });
  expect(read()).toBe('ready');
  expect(hit()).not.toBeNull();
  expect(read()).toBe('open');
  expect(hit()).toBeNull();
  state.clock.tick = link.until;
  expect(read()).toBeUndefined();
});

it('mirrors the chest hardware with the field cut and lifts its lid on the earned hit', () => {
  function hardware(hartHinge: 'ready' | 'open', face: number) {
    const { sink, parts } = recorder();
    const hart = { ...item('enemy', { look: 'enemy_la2_reliquary_hart', form: 'boss' }), hartHinge };
    paintHartHinge(hart, sink, hart.look, 0, 0, face * 2, 1.6, 0);
    return parts;
  }
  const right = hardware('ready', 1);
  expect(right.length).toBeGreaterThan(0);
  expect(hardware('ready', -1).map(p => p.x)).toEqual(right.map(p => -p.x));
  expect(Math.min(...hardware('open', 1).map(p => p.y))).toBeLessThan(Math.min(...right.map(p => p.y)));
});

it('keeps each bramble inside its own solid disc and clears it when the field drops it', () => {
  const { sink, parts } = recorder();
  const disc = item('solid', { look: 'barrier', what: 'bramble', size: .6 });
  paintBramble(disc, sink);
  expect(parts.some(p => p.shape === 'tri')).toBe(true);
  for (const p of parts) {
    const reach = p.shape === 'tri' ? Math.hypot(p.sx, p.sy) / 2 : Math.max(p.sx, p.sy);
    expect(Math.hypot(p.x, p.y) + reach).toBeLessThanOrEqual(disc.size + 1e-8);
  }
  parts.length = 0;
  paintBramble({ ...disc, brokenAt: 0 }, sink);
  paintBramble({ ...disc, what: 'stake' }, sink);
  expect(parts).toHaveLength(0);
});
