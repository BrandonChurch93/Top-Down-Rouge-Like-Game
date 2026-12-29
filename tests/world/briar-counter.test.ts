import { expect, it } from 'vitest';
import { marksman, marksmanOwn } from '../../src/sim/boss/marksman';
import { thornOwn, thornStakes } from '../../src/sim/boss/marksman-la2';
import { raiseBarrier } from '../../src/sim/field/barriers';
import { thornString } from '../../src/world/thorn-string';
import { at, rideTo, roleFixture, tick, untilPhase } from '../sim/boss/role-helpers';
import { recorder } from './marks/raster';

function fan(outward: boolean) {
  const f = roleFixture(frame => marksman(frame, [thornStakes()]), 'Marksman', false, 2);
  f.ctx.modules.field.raise = raiseBarrier;
  const ring = f.fight.ring!;
  f.body.pos = at(ring, 0, ring.r - 3);
  f.body.prev = { ...f.body.pos };
  rideTo(f, at(ring, 0, outward ? ring.r - .4 : 0));
  tick(f);
  const loop = marksmanOwn(f.fight);
  expect(loop.attack).toBe('fan');
  expect(loop.shots).toHaveLength(f.kit.fan.count);
  const paint = () => {
    const { sink, parts } = recorder(.02, f.state.clock.tick);
    const sprouts: number[][] = [];
    sink.picture = (_, x, y) => { sprouts.push([x, y]); };
    thornString(f.state, sink);
    return { sprouts, parts };
  };
  return { f, loop, paint };
}

it('keeps the full Briar Fan but offers no stakes where the rim bars the far side of the vine', () => {
  const { f, paint } = fan(true);
  expect(paint().sprouts).toEqual([]);
  untilPhase(f, 'recovery', 'fan');
  expect(f.state.field.barriers ?? []).toHaveLength(0);
  expect(paint().parts).toHaveLength(0);
});

it('a reachable pair blocks only the two marked feet after both darts miss', () => {
  const { f, paint } = fan(false);
  const { sprouts } = paint();
  expect(sprouts).toHaveLength(2);
  untilPhase(f, 'recovery', 'fan');
  const posts = f.state.field.barriers!;
  expect(posts).toHaveLength(2);
  for (const [x, y] of sprouts) {
    expect(posts).toContainEqual(expect.objectContaining({
      what: 'stake', shape: { kind: 'circle', x, y, r: f.data.number('huntmistress.stake_diameter_L') / 2 },
    }));
  }
  expect(paint().parts.some(p => p.shape === 'box')).toBe(true);
});

it('a spent outer dart withdraws the reachable pair before either foot can block', () => {
  const { f, loop, paint } = fan(false);
  untilPhase(f, 'strike', 'fan');
  expect(paint().sprouts).toHaveLength(2);
  const dart = loop.shots.find(s => s.nth === thornOwn(f.fight).lines[0])!;
  f.state.hazards.find(h => h.id === dart.id)!.phase = 'spent';
  expect(paint().sprouts).toHaveLength(0);
  untilPhase(f, 'recovery', 'fan');
  expect(f.state.field.barriers ?? []).toHaveLength(0);
  expect(paint().parts).toHaveLength(0);
});
