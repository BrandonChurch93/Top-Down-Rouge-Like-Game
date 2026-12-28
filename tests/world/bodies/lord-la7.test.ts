import { expect, it } from 'vitest';
import { lordBendLA7 } from '../../../src/world/bodies/lord-la7';
import { FLAG } from '../../../src/world/sheets/words';
import { enter, hazards, lordBody, lordFixture, own, tick, toPhase, untilStep } from '../../sim/boss/lords/helpers';
import { inRange, toTell } from '../../sim/boss/lords/lord-suite';
import { item, recorder } from '../marks/raster';

it('times the Queen’s tap to the live band and mirror release to the hunt, never her copies', () => {
  const f = lordFixture({ land: 7 });
  enter(f);
  function draw(face = 1, flags = 0) {
    const a = lordBody(f).act!, phase = own(f).phase;
    const base = 'field-la7/enemy_la7_the_gloaming_queen' + (phase > 1 ? '_phase' + phase : '');
    const body = item('enemy', { form: 'boss', picture: phase, state: a.state, card: a.card,
      stateSince: a.since, until: a.until, flags });
    return lordBendLA7(body, recorder(0, f.state.clock.tick).sink, base + '_' + a.state, 0, 0, face * .644, 1, 0);
  }
  toTell(f, 'G2', () => inRange(f));
  expect(f.state.boss!.figures?.length).toBeGreaterThan(0);
  expect(draw()).toBeUndefined();
  untilStep(f, 'strike', 'G2');
  expect(draw()).toBeUndefined();
  toTell(f, 'G3', () => inRange(f));
  expect(draw(1, FLAG.reduceMotion)).toBeUndefined();
  untilStep(f, 'strike', 'G3');
  const band = hazards(f).find(h => h.attack === 'Bad Ground for Dancing')!;
  expect(draw()!.dy).toBeLessThan(0);
  let firstLive = -1, deepest = -Infinity, tap = -1;
  while (own(f).step === 'strike') {
    const bend = draw();
    if (band.phase === 'live' && firstLive < 0) firstLive = f.state.clock.tick;
    if (band.phase === 'spent') expect(bend).toBeUndefined();
    else if (bend!.dy > deepest) {
      deepest = bend!.dy;
      tap = f.state.clock.tick;
    }
    tick(f);
  }
  expect(firstLive).toBeGreaterThan(0);
  expect(tap).toBe(firstLive);
  expect(draw()).toBeUndefined();
  toPhase(f, 2);
  untilStep(f, 'tell', 'G4');
  const before = f.calls.spawned.length;
  untilStep(f, 'strike', 'G4');
  expect(f.calls.spawned.length).toBeGreaterThan(before);
  expect(draw()!.from).toBeLessThan(-.35);
  expect(draw()!.dx).toBeGreaterThan(0);
  expect(draw(-1)!.dx).toBeCloseTo(-draw()!.dx);
  expect(draw(1, FLAG.open)).toBeUndefined();
  expect(hazards(f)).toHaveLength(0);
}, 30000);
