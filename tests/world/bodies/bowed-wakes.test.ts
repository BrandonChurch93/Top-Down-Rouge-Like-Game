import { expect, it } from 'vitest';
import { bendWeight } from '../../../src/scenes/level/bend';
import { SceneModel } from '../../../src/scenes/level/model';
import { lordBendLA3 } from '../../../src/world/bodies/lord-la3';
import { enter, hazards, lordFixture, own, rideRound, tick, toPhase, until, untilStep, view } from '../../sim/boss/lords/helpers';
import { inRange, toTell } from '../../sim/boss/lords/lord-suite';
import { recorder } from '../marks/raster';

function cast(clipped: boolean) {
  const f = lordFixture({ land: 3 }), scene = new SceneModel();
  const boss = enter(f);
  toPhase(f, 2);
  if (clipped) {
    until(f, () => { inRange(f); return own(f).step === 'rest' && own(f).slot === 2; }, 'last rest');
    toTell(f, 'B4', () => rideRound(f, boss.hurtRadius + 1, view(f).gate));
  }
  const base = 'field-la3/enemy_la3_the_drowned_baron_phase2';
  const draw = (suffix: string) => {
    scene.tick(f.state, []);
    const b = scene.list(f.state, 0).find(q => q.kind === 'enemy' && q.id === boss.id)!;
    return lordBendLA3(b, recorder(0, f.state.clock.tick).sink, base + suffix, 0, 0, b.facing, 1, 0)!;
  };
  untilStep(f, 'strike', 'B4');
  const lift = [];
  while (own(f).step === 'strike') {
    const live = hazards(f).filter(h => h.phase === 'live');
    expect(live.length).toBeGreaterThan(0);
    if (!lift.length) expect(new Set(live.map(h => h.own['side'])).size).toBe(2);
    const bend = draw('_strike');
    expect(bendWeight(bend, 0)).toBe(0);
    lift.push(bend.dy);
    tick(f);
  }
  expect(hazards(f)).toHaveLength(0);
  expect(own(f).step).toBe('recovery');
  const release = draw('_strike');
  expect(release.dy).toBeCloseTo(lift[lift.length - 1]!);
  const end = boss.act!.until;
  const mid = Math.floor((end + f.state.clock.tick) / 2);
  until(f, () => f.state.clock.tick === mid, 'draining cape');
  expect(draw('').dy).toBeGreaterThan(.06);
  until(f, () => f.state.clock.tick === end - 1, 'settled boots');
  expect(draw('').dy).toBeCloseTo(0);
  return lift;
}

it('B4 lifts at the same front speed but drops the cape at the later actual rim cutoff', () => {
  const full = cast(false), short = cast(true);
  expect(short.length).toBeLessThan(full.length);
  expect(short.slice(0, 8)).toEqual(full.slice(0, 8));
  expect(short[7]).toBeLessThan(short[0]! - .12);
  expect(short[short.length - 1]).toBeGreaterThan(full[short.length - 1]! + .04);
});
