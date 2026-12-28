import { expect, it } from 'vitest';
import { bendWeight } from '../../../src/scenes/level/bend';
import { SceneModel } from '../../../src/scenes/level/model';
import { counterLA2 } from '../../../src/world/bodies/counter-la2';
import { FLAG } from '../../../src/world/sheets/words';
import { enter, lordFixture, rideRound, ticks, toPhase, untilStep } from '../../sim/boss/lords/helpers';
import { inRange, toTell } from '../../sim/boss/lords/lord-suite';
import { recorder } from '../marks/raster';

it.each([[1, 'W2'], [2, 'W5'], [3, 'W6']] as const)('phase %i: %s lifts into guard before the bonus ends', (phase, card) => {
  const f = lordFixture({ land: 2 });
  const lord = enter(f);
  toPhase(f, phase);
  toTell(f, card, () => card === 'W2' ? rideRound(f, 2, Math.PI/2) : inRange(f));
  untilStep(f, 'recovery', card);
  const model = new SceneModel();
  const read = () => {
    model.tick(f.state, []);
    return { ...model.list(f.state, 0).find(i => i.kind === 'enemy' && i.id === lord.id)! };
  };
  const start = read();
  const key = 'field-la2/'+start.look+(phase === 1 ? '' : '_phase'+phase)+'_open';
  const pose = (row = start, w = 320) =>
    counterLA2(row, recorder(0, f.state.clock.tick).sink, key, 0, 0, w, 234, 0);
  const first = pose()!;
  expect(bendWeight(first, -15)).toBe(0);
  if (card === 'W6') expect(bendWeight(first, 158-234)).toBe(0);
  expect(pose(start, -320)!.dx).toBeCloseTo(-first.dx);
  expect(pose({ ...start, flags: start.flags & ~FLAG.open })).toBeUndefined();
  for (const flag of [FLAG.stunned, FLAG.reduceMotion, FLAG.untargetable])
    expect(pose({ ...start, flags: start.flags | flag })).toBeUndefined();
  expect(pose({ ...start, deadAt: f.state.clock.tick })).toBeUndefined();
  const at = (pct: number) => {
    ticks(f, start.stateSince! + Math.round((start.until!-start.stateSince!)*pct/100) - f.state.clock.tick);
    return read();
  };
  const second = pose(at(f.data.number('lord_open_key_2_pct')))!;
  expect(second.dy).toBeLessThan(first.dy);
  expect(Math.sign(second.dx-first.dx)).toBe(card === 'W2' ? -1 : 1);
  const guard = at(f.data.number('lord_open_guard_pct'));
  expect(guard.flags & FLAG.open).toBeTruthy();
  expect(pose(guard)!.dy).toBeLessThan(second.dy);
  expect(pose(at(100))).toBeUndefined();
  expect(pose(start)).toBeUndefined();
});
