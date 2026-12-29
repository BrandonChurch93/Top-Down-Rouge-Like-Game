import { expect, it } from 'vitest';
import { stepHz, ticksOf } from '../../../src/sim/contract/ticks';
import { eliteCards } from '../../../src/sim/enemies/elites/cards';
import { chimeReforming, eliteLA8 } from '../../../src/world/bodies/elite-la8';
import { FLAG } from '../../../src/world/sheets/words';
import { item, recorder } from '../marks/raster';

const cards = eliteCards(ticksOf, stepHz(), true);
const judge = 'enemy_la8_judicator_of_the_gate';
const caller = 'enemy_la8_chime_caller';

it('holds the empty hand for a shattered staff but not an intact recall', () => {
  const staff = cards.find(c => c.heading.startsWith('Resonant Chime'))!;
  const recovering = (duration: number) => item('enemy', {
    look: caller, state: 'recover', stateSince: 20, until: 20 + duration, card: staff.heading,
  });
  const broken = { ...recovering(staff.prop!.recovery), chimeBroken: true as const };
  expect(chimeReforming(broken)).toBe(true);
  expect(chimeReforming({ ...broken, flags: FLAG.stunned })).toBe(true);
  expect(chimeReforming({ ...broken, flags: FLAG.leaving })).toBe(false);
  expect(chimeReforming({ ...broken, state: 'move' })).toBe(false);
  expect(chimeReforming(recovering(staff.recovery))).toBe(false);
  expect(chimeReforming(recovering(staff.recovery + stepHz()))).toBe(false);
});

function draw(name: string, prefix: string, state = 'tell', t = .5, face = 1, flags = 0, angle = 0, act = 0) {
  const card = cards.find(c => c.heading.startsWith(prefix))!;
  const beat = card.acts[act]!;
  const duration = state === 'tell' ? beat.tell : beat.strike;
  const { parts, sink } = recorder(0, 20 + t*duration);
  const pictures: string[] = [];
  sink.picture = key => { pictures.push(key); };
  const body = item('enemy', { state, stateSince: 20, until: 20 + duration, flags, angle, card: card.heading });
  const key = 'field-la8/' + name + (state === 'tell' ? '_tell' : '_strike');
  eliteLA8(body, sink, key, 0, 0, face, 1, 0);
  expect(pictures).toEqual(prefix === 'Harmonic Cadence' ? ['field-la8/chime_staff'] : []);
  return parts;
}

it('separates shield from prongs in both cuts and mirrors only once on the veteran cross', () => {
  for (const state of ['tell', 'strike']) {
    const march = draw(judge, 'Cardinal Bastion', state);
    const cross = draw(judge, 'Judgement Halberd', state);
    expect(march[0]!.x).toBeGreaterThan(0);
    expect(cross[0]!.x).toBeLessThan(0);
    expect(draw(judge, 'Judgement Halberd', state, .5, -1, FLAG.veteran, 0, 1)[0]!.x).toBeCloseTo(-cross[0]!.x);
  }
  expect(draw(judge, 'Cardinal Bastion', 'tell', .5, 1, 0, -Math.PI/2)[0]!.y)
    .toBeLessThan(draw(judge, 'Cardinal Bastion', 'tell', .5, 1, 0, Math.PI/2)[0]!.y);
});

it('keeps the echo on the halo, gathers Cadence at the hand and leaves broken-staff recovery silent', () => {
  const echo = (t: number, flags = 0) => draw(caller, 'Resonant Chime', 'tell', t, 1, flags, 0, 1);
  expect(echo(.1)).not.toEqual(echo(.9));
  expect(echo(.1, FLAG.reduceMotion)).toEqual(echo(.9, FLAG.reduceMotion));
  expect(echo(.5).some(p => p.x < 0)).toBe(true);
  const rally = draw(caller, 'Harmonic Cadence');
  expect(rally.length).toBeGreaterThan(0);
  expect(rally.every(p => p.x > 0)).toBe(true);
  expect(draw(caller, 'Resonant Chime', 'recover')).toEqual([]);
  expect(echo(.5, FLAG.stunned)).toEqual([]);
});
