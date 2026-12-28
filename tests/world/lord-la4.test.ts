import { expect, it } from 'vitest';
import { lordBendLA4 } from '../../src/world/bodies/lord-la4';
import { FLAG } from '../../src/world/sheets/words';
import { enter, lordFixture, tick, toPhase, until } from '../sim/boss/lords/helpers';
import { inRange, toTell } from '../sim/boss/lords/lord-suite';
import { item, recorder } from './marks/raster';

it('keeps the crown sunk until D3 goes live and switches D5 shoulders on the second beam', () => {
  for (const [phase, card] of [[1, 'D2'], [2, 'D3'], [2, 'D6'], [3, 'D4'], [3, 'D5']] as const) {
    const f = lordFixture({ land: 4 });
    const body = enter(f);
    if (phase !== 1) toPhase(f, phase);
    toTell(f, card, () => inRange(f));
    const bend = (flags = 0, hidden = false) => {
      const a = body.act!, look = 'enemy_la4_pharaoh_of_dust';
      const key = 'field-la4/' + look + (phase === 1 ? '' : '_phase' + phase) + '_' + a.state;
      const row = item('enemy', { look, flags, picture: phase === 1 ? undefined : phase, state: f.state.boss!.pose, card: a.card,
        pose: hidden ? 'under' : undefined, stateSince: a.since, until: a.until });
      return lordBendLA4(row, recorder(0, f.state.clock.tick).sink, key, 0, 0, 1, 1, 0);
    };
    const start = bend();
    until(f, () => f.state.clock.tick === body.act!.until - 1, 'loaded wrists');
    expect(bend()).not.toEqual(start);
    expect(bend(FLAG.open)).toBeUndefined();
    expect(bend(FLAG.reduceMotion)).toBeUndefined();
    expect(bend(0, true)).toBeUndefined();
    tick(f);
    expect(body.act!.state).toBe('strike');
    const end = body.act!.until;
    const live = () => f.state.hazards.find(h => h.ownerId === body.id && h.own['card'] === card && h.phase === 'live');
    if (card === 'D3') {
      expect(bend()!.dy).toBeGreaterThan(0);
      while (!live() && f.state.clock.tick < end) {
        expect(bend()!.dy).toBeGreaterThan(0);
        tick(f);
      }
      expect(bend()!.dy).toBeLessThan(0);
    } else if (card === 'D5') {
      expect(live()?.strikeBeat).toBe(1);
      expect(bend()!.dx).toBeGreaterThan(0);
      while (live() && f.state.clock.tick < end) tick(f);
      expect(bend()!.dy).toBe(0);
      while (!live() && f.state.clock.tick < end) tick(f);
      expect(live()?.strikeBeat).toBe(2);
      expect(bend()!.dx).toBeLessThan(0);
    } else if (card === 'D6') {
      expect(bend()!.dx).toBeLessThan(0);
      expect(bend()!.dy).toBeGreaterThan(0);
      while (live()?.own['part'] !== 'far' && f.state.clock.tick < end) tick(f);
      expect(live()?.own['part']).toBe('far');
      expect(bend()!.dx).toBeGreaterThan(0);
      expect(bend()!.dy).toBeCloseTo(0);
    }
  }
});
