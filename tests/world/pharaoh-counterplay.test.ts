import { expect, it } from 'vitest';
import { SceneModel } from '../../src/scenes/level/model';
import { STEER_GRID } from '../../src/sim/contract/index';
import { strikesNow } from '../../src/world/marks/paint';
import { enter, hazards, lordFixture, own, tick, toPhase, untilStep } from '../sim/boss/lords/helpers';
import { recorder } from './marks/raster';

it('keeps the Pharaoh’s delayed lanes charging until contact, with a safe turn between pairs', () => {
  const f = lordFixture({ land: 4, rider: true });
  const body = enter(f);
  const { state, ctx } = f;
  const scene = new SceneModel();
  const fired: string[] = [];
  for (const card of ['D1', 'D5', 'D7']) {
    if (card === 'D5') toPhase(f, 3);
    untilStep(f, 'tell', card);
    const previous = new Set<number>();
    const hp = state.rider.hp;
    expect(hp).toBeGreaterThan(0);
    const start = { ...state.rider.pos };
    const aim = body.act!.dir;
    let rest = 0, firstCutoff = -1;
    while (own(f).step === 'tell' || own(f).step === 'strike') {
      const now = state.clock.tick;
      state.run.gateTick = now;
      scene.tick(state, ctx.takeEvents());
      const marks = scene.list(state, 0).filter(i => i.kind === 'hazard' && i.card === card && !i.edges && !i.line);
      const active = hazards(f).filter(h => h.card === card);
      expect(marks.length).toBe(active.length);
      const pivot = previous.size > 0 && !active.some(h => h.phase === 'live');
      if (pivot && ++rest === 1) expect(firstCutoff).toBe(now);
      for (const h of active) {
        const mark = marks.find(i => i.id === h.id)!;
        expect(mark.form).toBe(h.phase);
        if (h.phase === 'tell') {
          expect(mark.t, card+' tell tick '+now).toBeLessThan(1);
        } else if (!previous.has(h.id)) {
          previous.add(h.id);
          fired.push(card+':'+(h.strikeBeat ?? 1));
          if (h.strikeBeat === 1) firstCutoff = mark.endAt!;
          expect(mark.liveAt).toBe(now);
          expect(strikesNow(mark, recorder(0, now).sink)).toBe(true);
        }
      }
      // Ride the centre of D1, then steer through D7's pivot along the new corridor.
      const steer = card === 'D1' && now-own(f).from < 5 && own(f).step === 'tell' ? aim :
        card === 'D7' && pivot && rest <= 8
          ? { x: -aim.y, y: aim.x } : { x: 0, y: 0 };
      state.rider.steer = { x: Math.round(steer.x*STEER_GRID), y: Math.round(steer.y*STEER_GRID) };
      Object.assign(state.rider.prev, state.rider.pos);
      f.modules.rider.move(state, ctx);
      tick(f);
    }
    if (card !== 'D1') expect(rest).toBeGreaterThan(0);
    if (card !== 'D5') {
      expect(state.rider.pos).not.toEqual(start);
      expect(state.rider.hp).toBe(hp);
    }
  }
  expect(fired).toEqual(['D1:1', 'D1:1', 'D5:1', 'D5:2', 'D7:1', 'D7:1', 'D7:2', 'D7:2']);
  expect(state.boss!.open).toBe(true);
});
