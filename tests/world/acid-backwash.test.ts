import { expect, it } from 'vitest';
import type { WorldItem } from '../../src/contracts/world';
import { marksman, marksmanOwn } from '../../src/sim/boss/marksman';
import { acidBackwash, acidPool } from '../../src/sim/boss/marksman-la3';
import { listAcidBackwash, paintAcidBackwash } from '../../src/world/acid-backwash';
import { at, rideTo, roleFixture, tick, until, untilPhase } from '../sim/boss/role-helpers';
import { item, recorder } from './marks/raster';

it('hands the striped reservation to live acid and traces the locked retreat rather than following the rider', () => {
  const f = roleFixture(frame => marksman(frame, [acidBackwash()]), 'Marksman', false, 3);
  const ring = f.fight.ring!;
  f.body.pos = at(ring, 2/3, ring.r/2);
  f.body.prev = { ...f.body.pos };
  rideTo(f, at(ring, 5/2, ring.r/3));
  tick(f);
  const bag = marksmanOwn(f.fight);
  const cues = () => {
    const out: WorldItem[] = [];
    listAcidBackwash(f.state, (id, x, y, size) => {
      const cue = item('prop', { id, x, y, size });
      out.push(cue);
      return cue;
    });
    return out;
  };
  const preview = cues();
  expect(preview).toHaveLength(1);
  const { parts, sink } = recorder();
  paintAcidBackwash(preview[0]!, sink);
  expect(parts.some(p => p.shape === 'box')).toBe(true);
  expect(parts.some(p => p.shape === 'sector')).toBe(true);
  until(f, () => {
    const p = f.body.pos;
    rideTo(f, at(p, Math.atan2(ring.y-p.y, ring.x-p.x), f.data.number('marksman.keep_L')));
    return !!acidPool(f.state, f.body);
  }, 'first reserved glob lands');
  const pool = acidPool(f.state, f.body)!.shape;
  expect(pool).toMatchObject({ x: preview[0]!.x, y: preview[0]!.y, r: preview[0]!.size });
  expect(cues()).toEqual([]);
  rideTo(f, at(f.body.pos, 0, .5));
  untilPhase(f, 'tell', 'fallback');
  const { x0, y0, x1, y1 } = bag.leap;
  expect(cues()).toMatchObject([{ form: 'wake', x: x1, y: y1, x2: x0, y2: y0 }]);
  rideTo(f, at(f.body.pos, Math.PI, 1));
  untilPhase(f, 'strike', 'fallback');
  tick(f);
  expect(cues()).toMatchObject([{ x: x1, y: y1, x2: f.body.pos.x, y2: f.body.pos.y }]);
  until(f, () => bag.phase !== 'strike', 'surfaced');
  expect(cues()).toEqual([]);
});
