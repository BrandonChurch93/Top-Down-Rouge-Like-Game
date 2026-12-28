import { expect, it } from 'vitest';
import { eliteLA2 } from '../../../src/world/bodies/elite-la2';
import { FLAG } from '../../../src/world/sheets/words';
import { makeEliteBed, start, stepWhile } from '../../sim/enemies/elites/bed';
import { item, recorder } from '../marks/raster';

function cast(name: string, attack: string, veteran = false) {
  const bed = makeEliteBed(name, false, veteran);
  bed.rider(2.5, 0);
  if (attack === 'Pack Snarl') bed.regular(1, 0);
  start(bed, attack + ', ' + name);
  const look = name === 'Alpha Dire Wolf' ? 'enemy_la2_alpha_dire_wolf' : 'enemy_la2_elder_briar_witch';
  function paint(t = .75, flags = 0, w = 1.7) {
    const act = bed.e.act!;
    const { parts, sink } = recorder(.01, act.since + (act.until - act.since) * t);
    const key = (veteran ? 'field-la2-veteran/' : 'field-la2/') + look + '_' + act.state;
    eliteLA2(item('enemy', { look, form: bed.e.form, card: act.card, state: act.state,
      stateSince: act.since, until: act.until, angle: Math.atan2(act.dir.y, act.dir.x), flags }),
      sink, key, 0, 0, w, 1, 0);
    return parts;
  }
  return { bed, paint };
}

it('raises the howl above the muzzle and reserves the splayed paws for a full lunge recovery', () => {
  const howl = cast('Alpha Dire Wolf', 'Pack Snarl');
  const { bed, paint } = cast('Alpha Dire Wolf', 'Triple Briar Lunge');
  expect(Math.min(...howl.paint().map(p => p.y))).toBeLessThan(Math.min(...paint().map(p => p.y)));
  const feet = () => paint().some(p => p.y > -.08);
  stepWhile(bed, () => bed.e.act?.state !== 'recover', () => bed.step(), 'first pivot');
  expect(feet()).toBe(false);
  bed.rider(10, 0);
  stepWhile(bed, () => bed.bag().st === 'pivot', () => bed.step(), 'aborted follow-up');
  expect(feet()).toBe(true);
});

it('keeps the veteran hex tips high and the thrall call down in the skirt, mirrored and still', () => {
  const hex = cast('Elder Briar Witch', 'Crossed Hex-Wands', true);
  const call = cast('Elder Briar Witch', 'Briar Ring Call', true);
  expect(hex.paint().some(p => p.y < -.89)).toBe(true);
  expect(call.paint().some(p => p.y > -.35)).toBe(true);
  expect(hex.paint().some(p => p.y > -.35)).toBe(false);
  expect(call.paint(.1, FLAG.reduceMotion)).toEqual(call.paint(.95, FLAG.reduceMotion));
  expect(hex.paint(.75, 0, -1.7).map(p => p.x)).toEqual(hex.paint().map(p => -p.x));
  expect(hex.paint(.75, FLAG.stunned)).toEqual([]);
});
