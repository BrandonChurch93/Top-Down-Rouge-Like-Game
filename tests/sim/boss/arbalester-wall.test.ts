import { expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { shotPainter } from '../../../src/world/effects/shots';
import type { FrameFacts } from '../../../src/world/effects/steel';
import { SceneModel } from '../../../src/scenes/level/model';
import { marksman } from '../../../src/sim/boss/marksman';
import { slagFusedGroove } from '../../../src/sim/boss/marksman-la6';
import { at, rideTo, roleFixture, until, loopOf, tick, standing } from './role-helpers';

it('Cinder Bead keeps its locked bearing on release and at a close wall', () => {
  const f = roleFixture(frame => marksman(frame, [slagFusedGroove()]), 'Marksman', false, 6);
  const { state, body, kit } = f;
  const model = new SceneModel();
  const { frames }: { frames: Record<string, FrameFacts> } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const paint = shotPainter(name => frames[name]);
  until(f, () => {
    const p = body.pos, ring = f.fight.ring!;
    rideTo(f, at(p, Math.atan2(ring.y - p.y, ring.x - p.x), f.data.number('marksman.keep_L')));
    return loopOf(f).attack === 'burst' && loopOf(f).phase === 'tell';
  }, 'Cinder Bead');
  // The second lock aims at the rider against the left wall. The shot
  // travels less than its radius per tick, so the two end slices turn.
  const wall = body.pos.x - body.hurtRadius - 1.3, y = body.pos.y;
  state.field.bounds = { x0: wall, x1: null, y0: null, y1: null };
  rideTo(f, { x: wall + f.data.number('rider_body_radius_L'), y });
  const first = standing(f).find(h => h.attack === kit.burst.name)!;
  const second = () => standing(f).find(h => h.attack === first.attack && h.id !== first.id);
  until(f, () => !!second(), 'second M2 lock');
  const h = second()!, line = h.mark!.shape;
  if (line.kind !== 'capsule') throw new Error('missing bolt line');
  expect(line.x1 - line.r).toBeCloseTo(wall);
  model.tick(state, []);
  rideTo(f, f.fight.ring!);
  const shot = () => model.list(state, 0).find(v => v.kind === 'shot' && v.id === h.id);
  while (state.clock.tick < h.endAt) {
    const item = shot();
    if (state.clock.tick < h.liveAt) expect(item).toBeUndefined();
    else {
      expect(item!.by).toBe('enemy_la6_ruin_arbalester');
      expect(Math.cos(item!.angle)).toBeCloseTo(-1);
      expect(item!.lineEnd?.x).toBeCloseTo(wall);
      expect(item!.y).toBeCloseTo(y);
      const painted: string[] = [];
      paint(item!, {
        add() {},
        picture(key, x, _y, w, _h, angle, _colour, _alpha, ax) {
          painted.push(key);
          expect(Math.cos(angle)).toBeCloseTo(-1);
          expect(x - w * (1 - (ax ?? .5))).toBeGreaterThanOrEqual(wall - 1e-8);
        },
      });
      expect(painted).toEqual(['fx-cinder/cinder']);
    }
    tick(f);
    model.tick(state, []);
  }
  expect(shot()).toBeUndefined();
});
