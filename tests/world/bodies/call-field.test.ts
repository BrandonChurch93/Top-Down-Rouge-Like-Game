import { expect, it } from 'vitest';
import { stepHz, ticksOf } from '../../../src/sim/contract/ticks';
import { eliteCards } from '../../../src/sim/enemies/elites/cards';
import { bodyId } from '../../../src/sim/enemies/index';
import { callBend } from '../../../src/world/bodies/call-field';
import { FLAG } from '../../../src/world/sheets/words';
import { makeBed } from '../../sim/enemies/driver';
import { item, recorder } from '../marks/raster';

it.each([
  ['LA3', 'Swamp Hag'], ['LA5', 'Runecarver'], ['LA6', 'Banner of Ruin'],
  ['LA7', 'Gloom Piper'], ['LA8', 'Standard of Dawn'],
])('%s %s moves on the real Rally and Marching Rally beats only', (land, name) => {
  for (const form of ['regular', 'elite'] as const) {
    const bed = makeBed();
    const { x, y } = bed.state.rider.pos;
    const e = bed.put(bodyId(bed.data, land, name), form, { x: x + 3, y });
    bed.put(bodyId(bed.data, 'LA8', 'Marble Acolyte'), 'regular', { x: x + 3, y: y + 1 });
    for (let i = 0; !e.act && i < bed.ctx.ticks(4); i++) bed.step();
    for (const state of ['tell', 'strike', 'recover'] as const) {
      const a = e.act!;
      expect(a.state).toBe(state);
      const key = 'field-' + land.toLowerCase() + (form === 'elite' ? '-tough/' : '/') + e.body + '_' + state;
      function draw(now: number, w = 1, flags = 0, rot = 0) {
        const picture = item('enemy', { form, flags, look: e.body, state, card: a.card, stateSince: a.since, until: a.until });
        return callBend(picture, recorder(0, now).sink, key, 0, 0, w, 1, rot);
      }
      if (state === 'recover') {
        expect(draw(a.since)).toBeUndefined();
        break;
      }
      const now = state === 'tell' ? a.until - 1 : a.since;
      const bend = draw(now)!;
      expect(bend.from).toBeLessThan(0);
      expect(bend.to).toBeLessThan(bend.from);
      expect(draw(a.since)).not.toEqual(draw(a.until - 1));
      expect(draw(now, -1)!.dx).toBeCloseTo(-bend.dx);
      expect(draw(now, 1, 0, Math.PI/2)!.dx).toBeCloseTo(-bend.dy);
      expect(draw(now, 1, FLAG.reduceMotion)).toBeUndefined();
      expect(draw(now, 1, FLAG.stunned)).toBeUndefined();
      expect(draw(a.until)).toBeUndefined();
      bed.step(a.until - bed.state.clock.tick);
    }
  }
});

it.each([
  ['enemy_la2_alpha_dire_wolf', 'Pack Snarl, Alpha Dire Wolf'],
  ['enemy_la4_sun_priestess', 'Solar Standard, Sun-Priestess'],
  ['enemy_la8_chime_caller', 'Harmonic Cadence, Chime Caller'],
])('%s reserves the veteran call for its rally card', (look, card) => {
  const act = eliteCards(ticksOf, stepHz(), true).find(c => c.heading === card)!.acts[0]!;
  for (const state of ['tell', 'strike'] as const) {
    const key = 'field-' + look.slice(6, 9) + '-veteran/' + look + '_' + state;
    const picture = item('enemy', { look, state, card, stateSince: 0, until: act[state] });
    const { sink } = recorder(0, 1);
    expect(callBend(picture, sink, key, 0, 0, 1, 1, 0)).toBeDefined();
    expect(callBend({ ...picture, card: 'Rally, War Banner' }, sink, key, 0, 0, 1, 1, 0)).toBeUndefined();
  }
});
