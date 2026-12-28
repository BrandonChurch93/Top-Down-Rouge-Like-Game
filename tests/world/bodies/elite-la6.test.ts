import { expect, it } from 'vitest';
import { eliteLA6 } from '../../../src/world/bodies/elite-la6';
import { FLAG } from '../../../src/world/sheets/words';
import { item, recorder } from '../marks/raster';

const champion = 'enemy_la6_dread_champion', warlock = 'enemy_la6_brimstone_warlock';
const cleave = 'X-Cleave Finish, Dread Champion', barrage = 'Tri-Orb Barrage, Brimstone Warlock';

function draw(look: string, card: string, now: number, angle = 0, flags = 0, state = 'tell') {
  const { sink, parts } = recorder(0, now);
  const actor = item('enemy', { look, flags, state, card, angle, stateSince: 10, until: 60, form: 'namedElite' });
  const tier = flags & FLAG.veteran ? '-veteran' : '';
  eliteLA6(actor, sink, 'field-la6' + tier + '/' + look + '_tell', 0, 0, -506, 396, 0);
  return parts;
}

it('heats both crossed edges only during Cleave and holds the lock from 80% until impact', () => {
  const start = draw(champion, cleave, 10), hot = draw(champion, cleave, 50);
  const edges = hot.filter(p => p.colour === 0xfff9cb);
  expect(edges.some(p => p.rot < 0)).toBe(true);
  expect(edges.some(p => p.rot > 0)).toBe(true);
  expect(start).not.toEqual(hot);
  expect(draw(champion, cleave, 59)).toEqual(hot);
  expect(draw(champion, cleave, 60)).toEqual([]);
  expect(draw(champion, 'Twin-Blade Rush, Dread Champion', 50)).toEqual([]);
});

it('re-aims the mirrored veteran orb in world space without tracking or moving in reduced motion', () => {
  const flags = FLAG.veteran | FLAG.reduceMotion;
  const east = draw(warlock, barrage, 10, 0, flags);
  const south = draw(warlock, barrage, 10, Math.PI/2, flags);
  const focus = east.find(p => p.shape === 'annulus')!;
  expect(focus.x).toBeCloseTo(-214);
  expect(east.at(-1)!.x).toBeGreaterThan(focus.x);
  expect(south.at(-1)!.x).toBeCloseTo(focus.x);
  expect(south.at(-1)!.y).toBeGreaterThan(focus.y);
  expect(draw(warlock, barrage, 59, 0, flags)).toEqual(east);
  expect(draw(warlock, barrage, 30, 0, FLAG.stunned)).toEqual([]);
  expect(draw(warlock, barrage, 30, 0, flags, 'recover')).toEqual([]);
  expect(draw(warlock, 'Cinder Muster, Brimstone Warlock', 30)).toEqual([]);
});
