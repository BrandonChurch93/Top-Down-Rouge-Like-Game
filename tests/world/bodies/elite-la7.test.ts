import { expect, it } from 'vitest';
import { eliteNumber } from '../../../src/sim/enemies/elites/index';
import { eliteLA7 } from '../../../src/world/bodies/elite-la7';
import { FLAG } from '../../../src/world/sheets/words';
import { makeEliteBed, PLAYS, start } from '../../sim/enemies/elites/bed';
import { item, recorder } from '../marks/raster';

it('reads all four live Glade elite locks without painting the decoy or filling the split', () => {
  for (const [move, body] of [
    ['Glamour Spear-Vault', 'huntsman_of_the_glade'],
    ['Chain-Snare Orbit', 'huntsman_of_the_glade'],
    ['Fairy Ring Snare', 'armillary_countess'],
    ['Armillary Ring-Volley', 'armillary_countess'],
  ] as const) {
    const play = PLAYS.find(p => p.heading.startsWith(move + ','))!;
    const bed = makeEliteBed(play.heading.split(', ')[1]!);
    const rider = play.rider(k => eliteNumber(play.heading, k));
    bed.rider(-rider.x, rider.y);
    start(bed, play.heading);
    for (const state of ['tell', 'strike'] as const) {
      const act = bed.e.act!;
      expect(act.state).toBe(state);
      const angle = Math.atan2(act.dir.y, act.dir.x);
      const draw = (t: number, flags = 0, pale?: number) => {
        const { sink, parts } = recorder(0, act.since + t * (act.until - act.since));
        const enemy = item('enemy', { form: 'namedElite', state: act.state, card: act.card, angle,
          stateSince: act.since, until: act.until, flags, pale, facing: -1 });
        const tier = flags & FLAG.veteran ? '-veteran' : '';
        eliteLA7(enemy, sink, 'field-la7' + tier + '/enemy_la7_' + body + '_' + state,
          2, 3, body === 'armillary_countess' ? -1.37 : -1.67, 1.8, 0.13);
        return parts;
      };
      const parts = draw(0.9);
      expect(parts.length).toBeGreaterThan(0);
      expect(draw(0.9, 0, 1)).toHaveLength(0);
      expect(draw(0, FLAG.reduceMotion)).toEqual(draw(0.9, FLAG.reduceMotion));
      if (move === 'Glamour Spear-Vault') {
        expect(parts.find(p => p.shape === 'diamond')!.rot).toBeCloseTo(Math.PI);
      } else if (move === 'Chain-Snare Orbit') {
        expect(parts.every(p => p.shape === 'disc')).toBe(true);
      } else if (move === 'Fairy Ring Snare') {
        const xs = parts.map(p => p.x), ys = parts.map(p => p.y);
        expect(Math.max(...xs) - Math.min(...xs)).toBeGreaterThan(2 * (Math.max(...ys) - Math.min(...ys)));
      } else {
        for (const flags of [0, FLAG.veteran]) {
          const lights = draw(0.9, flags).filter(p => p.colour === 0xed3852);
          expect(lights).toHaveLength(4);
          const centre = lights.reduce((sum, p) => sum + p.x, 0) / 4;
          expect(lights.filter(p => p.x + p.sx < centre)).toHaveLength(2);
          expect(lights.filter(p => p.x - p.sx > centre)).toHaveLength(2);
        }
      }
      if (state === 'tell') while (bed.state.clock.tick < act.until) bed.step();
    }
  }
}, 15000);
