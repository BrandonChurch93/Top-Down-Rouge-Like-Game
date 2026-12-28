import { expect, it } from 'vitest';
import { SceneModel } from '../../src/scenes/level/model';
import { buildModules, ticksOf, type Modules } from '../../src/sim/index';
import { STEER_GRID, type Hazard } from '../../src/sim/contract/index';
import { bodyId } from '../../src/sim/enemies/index';
import { CINDER_CARRIERS, cinderMeasures, PULSE } from '../../src/sim/enemies/landrule';
import { hazard } from '../../src/world/marks/paint';
import { cinderFall } from '../../src/world/marks/cinder-fall';
import { recorder } from '../world/marks/raster';
import { makeCore, SEED } from './helpers';

it('LA6.7: the last Cinder splashes as the ambush lands, even when its one Graze consumes it', () => {
  for (const escape of [false, true]) {
    const model = new SceneModel();
    const hits: number[] = [];
    let pulse: Hazard | undefined;
    const m = cinderMeasures();
    const modules = buildModules();
    // Align a real carrier death with the director's landing, not a fabricated hit event.
    function fight(): Modules {
      return { ...modules, weapons: { ...modules.weapons, fire(state, ctx) {
        modules.weapons.fire(state, ctx);
        const mark = state.hazards.find(h => h.own['event'] === 'ambush');
        if (!mark || pulse || state.clock.tick !== mark.liveAt - ctx.ticks(m.tell)) return;
        const pos = { x: state.rider.pos.x - m.radius / 2, y: state.rider.pos.y };
        const body = bodyId(ctx.data, 'LA6', CINDER_CARRIERS[0]!);
        const foe = ctx.modules.enemies.spawn(state, ctx, { body, form: 'regular', pos, hpMult: 1, hp: null, slot: -1 });
        ctx.modules.enemies.kill(state, ctx, foe.id, null);
        pulse = state.hazards.find(h => h.own['hand'] === PULSE);
        expect(pulse?.liveAt).toBe(mark.liveAt);
      } } };
    }
    const core = makeCore('wide', SEED, fight);
    core.rideAt('LA6.7');
    const state = core.state()!;
    // Bring only this event forward, beyond start protection.
    (state.director.own['next'] as Record<string, number>)['ambush'] = 4;
    core.onStep = (s, events) => {
      model.tick(s, events);
      for (const e of events) if (e.type === 'riderHit' && e.attack === pulse?.attack) hits.push(s.clock.tick);
    };
    for (let i = 0; !pulse && i < ticksOf(6); i++) core.step();
    expect(pulse).toBeDefined();
    const h = pulse!;
    const row = () => model.list(state, 0).find(v => v.kind === 'hazard' && v.card === h.card && !v.line && !v.edges);
    while (state.clock.tick < h.liveAt) {
      expect(row()?.form).toBe('tell');
      if (escape) core.press({ type: 'steer', x: STEER_GRID, y: 0 });
      expect(core.step()).toBe(true);
    }
    expect(state.enemies.some(e => e.form === 'event')).toBe(true);
    while (state.clock.tick < h.endAt) {
      const item = row();
      expect(item?.form).toBe('live');
      expect(item?.seen).toBe(escape ? undefined : 'spent');
      expect(state.hazards.some(v => v.id === h.id)).toBe(escape);
      const { sink, parts } = recorder(.026, state.clock.tick);
      hazard(item!, sink);
      const splash = recorder(sink.pointL, state.clock.tick);
      cinderFall({ ...item!, seen: undefined }, splash.sink);
      expect(splash.parts.length).toBeGreaterThan(0);
      if (escape) expect(parts).toEqual(expect.arrayContaining(splash.parts));
      else expect(parts).toEqual(splash.parts); // No live fill or rim after the hit.
      expect(core.step()).toBe(true);
    }
    expect(row()).toBeUndefined();
    expect(hits).toEqual(escape ? [] : [h.liveAt]);
  }
});
