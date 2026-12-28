import { expect, it } from 'vitest';
import { SceneModel } from '../../src/scenes/level/model';
import { strikesNow } from '../../src/world/marks/paint';
import { at, enter, hazards, lordFixture, rideTo, tick, toPhase, untilStep, view } from '../sim/boss/lords/helpers';
import { recorder } from './marks/raster';

it.each([1, 2])('shows each of %i legal Pharaoh glasses until its own impact', count => {
  const f = lordFixture({ land: 4, rider: true });
  enter(f);
  toPhase(f, 2);
  untilStep(f, 'recovery', 'D3');
  const { state, ctx } = f;
  const ring = state.boss!.ring!;
  rideTo(f, at(ring, view(f).gate + Math.PI / 2, ring.r - (count === 1 ? 1 : 3.5)));
  untilStep(f, 'tell', 'D6');
  const scene = new SceneModel();
  const hp = state.rider.hp;
  expect(hp).toBeGreaterThan(0);
  const disks = hazards(f).filter(h => h.card === 'D6');
  expect(disks).toHaveLength(count);
  const fired = new Set<number>();
  for (let t = 0; t < ctx.ticks(1.4 + .65); t++, tick(f)) {
    const now = state.clock.tick;
    state.run.gateTick = now;
    scene.tick(state, ctx.takeEvents());
    const marks = scene.list(state, 0).filter(i => i.kind === 'hazard' && i.card === 'D6' && !i.edges && !i.line);
    for (const h of hazards(f).filter(h => h.card === 'D6')) {
      const mark = marks.find(i => i.id === h.id)!;
      expect(mark.form).toBe(h.phase);
      if (h.phase === 'tell') expect(mark.t).toBeLessThan(1);
      else if (!fired.has(h.id)) {
        fired.add(h.id);
        expect(t).toBe(ctx.ticks(1.4) + (mark.strikeBeat === 2 ? ctx.ticks(.35) : 0));
        expect(strikesNow(mark, recorder(0, now).sink)).toBe(true);
      }
    }
  }
  expect(fired.size).toBe(count);
  expect(state.rider.hp).toBe(hp);
});
