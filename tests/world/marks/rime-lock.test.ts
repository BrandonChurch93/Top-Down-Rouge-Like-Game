import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { cardOf, hazard } from '../../../src/world/marks/paint';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { enter, lordFixture, rideTo, tick, toPhase } from '../../sim/boss/lords/helpers';
import { toTell } from '../../sim/boss/lords/lord-suite';
import { recorder } from './raster';

it('locks both F7 bands with the painted guide crystals that start their dive, outside the refuge and exit', () => {
  const f = lordFixture({ land: 5 }), scene = new SceneModel();
  enter(f);
  toPhase(f, 2);
  const ring = f.state.boss!.ring!;
  toTell(f, 'F4', () => rideTo(f, ring));
  const south = { x: ring.x, y: ring.y + ring.r - 1 };
  rideTo(f, south);
  toPhase(f, 3);
  toTell(f, 'F7', () => rideTo(f, south));
  scene.tick(f.state, f.ctx.takeEvents());
  const rows = scene.list(f.state, 0).filter(row => row.kind === 'hazard' && row.card === 'F7' &&
    row.form === 'tell' && !row.edges && !row.line).map(row => ({ ...row }));
  expect(rows.map(row => row.strikeBeat).sort()).toEqual([1, 2]);
  const pack = JSON.parse(readFileSync('public/assets/la5/pack.json', 'utf8')) as PackJson;
  hold(pack);
  try {
    for (const row of rows.sort((a, b) => a.strikeBeat! - b.strikeBeat!)) {
      const card = cardOf(row);
      if (card.kind !== 'wedge') throw Error('Expected a locked F7 sector');
      const draw = (mark: typeof row, flags: number) => {
        const part = vi.fn();
        const sink = { ...recorder(1/24, f.state.clock.tick).sink, part };
        hazard({ ...mark, flags }, sink);
        return part.mock.calls;
      };
      const guides = draw(row, 0);
      expect(guides).toHaveLength(2);
      expect(draw(row, REDUCE_MOTION_BIT)).toEqual(guides);
      for (let i = 0; i < f.ctx.ticks(4) && !f.state.hazards.some(h => h.id === row.id && h.phase === 'live'); i++) {
        tick(f);
        scene.tick(f.state, f.ctx.takeEvents());
      }
      const live = scene.list(f.state, 0).find(mark => mark.kind === 'hazard' && mark.id === row.id &&
        mark.form === 'live' && !mark.edges && !mark.line);
      expect(live?.liveAt).toBe(f.state.clock.tick);
      expect(draw(live!, 0).slice(0, 2)).toEqual(guides);
      for (const [key, x, y, , , angle, , , , , , left, top, right, bottom] of guides) {
        expect(key).toBe('field-la5/enemy_la5_the_winter_sovereign_phase3_strike');
        for (const u of [left-x, right-x]) for (const v of [top-y, bottom-y]) {
          const dx = x-card.x + u*Math.cos(angle) - v*Math.sin(angle);
          const dy = y-card.y + u*Math.sin(angle) + v*Math.cos(angle);
          const delta = Math.atan2(dy, dx) - card.dir;
          expect(Math.hypot(dx, dy)).toBeGreaterThan(card.hole);
          expect(Math.hypot(dx, dy)).toBeLessThan(card.r);
          expect(Math.abs(Math.atan2(Math.sin(delta), Math.cos(delta)))).toBeLessThan(card.half);
        }
      }
    }
  } finally { drop(pack); }
});
