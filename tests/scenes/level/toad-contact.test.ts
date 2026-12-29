import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildData, buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import { claimBile } from '../../../src/sim/enemies/lands/la3';
import { TOAD_STOP } from '../../../src/world/effects/toad-stop';

it('hands an intercepted LA3.2 glob to either its fixed warning or a harmless splash, never both', () => {
  for (const capped of [false, true]) {
    const sim = createSim({ ...firstRideStart(buildData()), level: 'LA3.2', firstRun: false },
      20261202, 'computer', buildModules());
    const { state, ctx } = sim;
    const scene = new SceneModel();
    const spawn = (body: string, x: number) => sim.modules.enemies.spawn(state, ctx,
      { body, form: 'regular', pos: { x, y: 0 }, hpMult: 1, hp: null, slot: -1 });
    const toad = spawn('enemy_la3_venom_toad', -3.6);
    if (capped) expect(claimBile(state, ctx, spawn('enemy_la3_marsh_leech', -10))).not.toBeNull();
    const step = () => {
      const { events } = sim.step([{ type: 'steer', x: state.clock.tick < 2 ? 1000 : 0, y: 0 }]);
      scene.tick(state, events);
      return scene.list(state, 0);
    };
    let impact;
    for (let i = 0; i < 150; i++) {
      const shot = step().find(p => p.kind === 'shot' && p.by === toad.body);
      if (shot && !state.hazards.some(h => h.id === shot.id)) {
        impact = { x: shot.x, y: shot.y };
        break;
      }
    }
    expect(impact).toBeDefined();
    const rows = step();
    const splash = rows.filter(p => p.look === TOAD_STOP);
    const patch = state.hazards.find(h => h.ownerId === toad.id && h.mark?.kind === 'patch');
    if (capped) {
      expect(patch).toBeUndefined();
      expect(splash).toMatchObject([impact]);
    } else {
      expect(splash).toHaveLength(0);
      expect(patch?.shape).toMatchObject(impact!);
      expect(patch!.liveAt - state.clock.tick).toBe(ctx.ticks(.6));
      expect(rows.some(p => p.id === patch!.id && p.mark === 'patch' && p.form === 'tell')).toBe(true);
    }
  }
});
