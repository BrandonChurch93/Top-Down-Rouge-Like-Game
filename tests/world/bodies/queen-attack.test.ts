import { expect, it } from 'vitest';
import { queenAttack } from '../../../src/world/bodies/queen-attack';
import { FLAG } from '../../../src/world/sheets/words';
import { enter, hazards, lordBody, lordFixture, own, tick, toPhase, untilStep } from '../../sim/boss/lords/helpers';
import { inRange, toTell } from '../../sim/boss/lords/lord-suite';
import { item, recorder } from '../marks/raster';

it('keeps Thorn Courtesy separate from the two true Last Court gestures and closes both in the gap', () => {
  const f = lordFixture({ land: 7 });
  enter(f);
  const draw = (flags = 0, pale?: number, face = 1) => {
    const act = lordBody(f).act!;
    const phase = own(f).phase;
    const cut = 'field-la7/enemy_la7_the_gloaming_queen' + (phase > 1 ? '_phase' + phase : '');
    const { sink, parts } = recorder(0, f.state.clock.tick);
    queenAttack(item('enemy', { form: 'boss', picture: phase, state: act.state, card: act.card,
      stateSince: act.since, until: act.until, flags, pale }), sink, cut + '_' + act.state, 0, 0, face * 2.06, 3.2, 0);
    return parts;
  };
  untilStep(f, 'tell', 'G1');
  expect(draw().some(p => p.colour === 0xffdda1)).toBe(true);
  expect(draw().some(p => p.colour === 0x22505a)).toBe(false);
  toPhase(f, 3);
  toTell(f, 'G8', () => inRange(f));
  const poses = new Set<string>();
  const quiet = draw(FLAG.reduceMotion);
  while (own(f).step === 'tell') {
    poses.add(JSON.stringify(draw()));
    expect(draw(FLAG.reduceMotion)).toEqual(quiet);
    expect(draw(0, 0.5)).toHaveLength(0);
    tick(f);
  }
  expect(poses.size).toBe(6);
  const order = new Set<string>();
  while (own(f).step === 'strike') {
    const live = hazards(f).find(h => h.phase === 'live' && h.attack === 'Last Court');
    const beat = String(live?.own['part'] ?? 'gap');
    order.add(beat);
    for (const flags of [0, FLAG.reduceMotion]) {
      const marks = draw(flags);
      expect(marks.some(p => p.colour === 0x22505a)).toBe(true);
      expect(marks.some(p => p.colour === 0xffdda1)).toBe(beat === 'first');
      // Glass is on the opposite wrist, outside both folded sleeves.
      expect(marks.some(p => p.shape === 'diamond' && p.x > 0.89 && p.y < -2)).toBe(beat === 'second');
      expect(draw(flags, 0.5)).toHaveLength(0);
    }
    const left = draw(0, undefined, -1);
    expect(left.map(p => p.x)).toEqual(draw().map(p => -p.x));
    tick(f);
  }
  expect([...order]).toEqual(['first', 'gap', 'second']);
  expect(draw()).toHaveLength(0);
}, 30000);
