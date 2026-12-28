import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { courtDouble } from '../../../src/scenes/level/queen-figure';
import { layItem, type PictureSink } from '../../../src/scenes/level/table';
import { shapeTouchesRider } from '../../../src/sim/rider/geometry';
import { SHADOW_FRAME } from '../../../src/world/bodies/regular';
import { hold } from '../../../src/world/sheets/pack';
import { at, enter, hazards, hit, lordFixture, rideTo, toPhase, untilStep } from '../../sim/boss/lords/helpers';
import { toTell } from '../../sim/boss/lords/lord-suite';

it('Last Court leaves both false feet clear through the real Queen’s opening', () => {
  for (const pack of ['common', 'la7']) hold(JSON.parse(readFileSync('public/assets/' + pack + '/pack.json', 'utf8')));
  const f = lordFixture({ land: 7 });
  const queen = enter(f);
  toPhase(f, 3);
  const fight = f.state.boss!;
  toTell(f, 'G8', () => rideTo(f, at(fight.ring!, 0, 3.6)));
  const scene = new SceneModel();
  const check = () => {
    scene.tick(f.state, []);
    const rows = scene.list(f.state, 1).filter(q => q.kind === 'enemy' && q.look === queen.body);
    const doubles = rows.filter(q => q.pale !== undefined);
    expect(doubles).toHaveLength(2);
    const frames: string[] = [];
    const sink: PictureSink = {
      now: f.state.clock.tick, add() {}, picture(key) { frames.push(key); },
      part(key, x, y, w, h, _rot, _tint, alpha, _ax, _ay, _add, left, _top, right, bottom) {
        expect(key).toBe('field-la7/' + queen.body);
        expect(alpha).toBeLessThan(1);
        expect(bottom).toBeLessThan(y - h * .4);
        expect(left).toBeLessThan(right);
        const u = [(left - x) / w + .5, (right - x) / w + .5];
        expect(Math.min(...u)).toBeGreaterThan(.4);
        expect(Math.max(...u)).toBeLessThan(.86);
        frames.push('torso');
      },
    };
    for (const q of doubles) {
      for (const h of hazards(f)) {
        expect(shapeTouchesRider(h.shape, q, q, f.data.number('rider_hurt_radius_L'))).toBe(false);
      }
      expect(layItem(q, sink, undefined, false, f.state)).toBe(true);
    }
    expect(new Set(frames)).toEqual(new Set(['torso']));
    const real = rows.find(q => q.id === queen.id)!;
    expect(courtDouble(real, sink, f.state)).toBeUndefined();
    layItem(real, sink, undefined, false, f.state);
    expect(frames).toContain(SHADOW_FRAME);
    return frames;
  };
  expect(hazards(f)).toHaveLength(2);
  check();
  untilStep(f, 'recovery', 'G8');
  expect(fight.open).toBe(true);
  expect(check()).toContain('field-la7/' + queen.body + '_phase3_open');
  expect(hit(f, 1).dealt).toBeGreaterThan(0);
});
