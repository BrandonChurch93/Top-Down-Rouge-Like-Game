import { expect, it } from 'vitest';
import pack from '../../../public/assets/common/pack.json';
import { SceneModel } from '../../../src/scenes/level/model';
import { recoilChart } from '../../../src/scenes/level/recoil';
import { buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import { resumeRide } from '../../../src/sim/loop/sim';
import { weaponLines } from '../../../src/world/effects/index';
import { HATCHET_FRAME, HATCHET_LOOK, HATCHET_TONGUE } from '../../../src/world/effects/hatchets';

it('keeps one tumbling axe on the resumed LA4.3 fan through piercing contact and sheet arrival', () => {
  const run = createSim({ ...firstRideStart(), firstRun: false, level: 'LA4.3', poolUnlocks: [HATCHET_LOOK] },
    20261202, 'computer', buildModules());
  run.modules.cards.grant(run.state, run.ctx, HATCHET_LOOK);
  run.step([{ type: 'pause' }]);
  const sim = resumeRide(run.saved(), buildModules());
  const { state, ctx, modules } = sim;
  sim.step([{ type: 'resume' }]);
  for (const x of [2.5, 4]) {
    const e = modules.enemies.spawn(state, ctx, { body: 'enemy_la4_jackal_raider', form: 'regular',
      pos: { x, y: 0 }, hpMult: 1, hp: 500, slot: -1 });
    e.spawnTick = e.onScreenTick = -100;
    e.stunUntil = ctx.ticks(3);
  }
  const scene = new SceneModel();
  let ready = false, flew = false, pierced = false;
  const paint = weaponLines(k => !ready && k === HATCHET_FRAME ? null : pack.frames[k as keyof typeof pack.frames])
    .find(l => l.look === HATCHET_LOOK)!.painter;
  for (let i = 0; i < ctx.ticks(2); i++) {
    const { events } = sim.step([{ type: 'face', side: 1, x: 1000, y: 0 }]);
    scene.tick(state, events);
    const blade = scene.list(state, 1).find(r => r.look === HATCHET_LOOK && r.shape === 'capsule' &&
      r.endAt === undefined && Math.abs(r.y2 - r.y) < .001);
    if (!blade) continue;
    const draw = (loaded: boolean) => {
      ready = loaded;
      const axes: number[][] = [];
      paint(blade, { now: state.clock.tick + 1, add() {}, picture(key, x, y, w, h, rot, _t, alpha, ax, ay, _add, _cut, bend) {
        if (key === HATCHET_TONGUE) return;
        expect(key).toBe(loaded ? HATCHET_FRAME : 'fx-knife/knife');
        if (!loaded) {
          const mesh = recoilChart(bend!, w, h, rot, ax!, ay!);
          // The renderer drops folded triangles. Keep every strip from grip to edge.
          const { columns, points } = bend!.pins!;
          expect(mesh.indices.length).toBe(6 * (columns - 1) * (points.length / columns - 1));
        }
        axes.push([x, y, rot, alpha]);
      } });
      expect(axes).toHaveLength(1);
      return axes[0]!;
    };
    const early = draw(false);
    expect(draw(true)).toEqual(early);
    if (blade.what === 'impact') {
      expect(early.slice(0, 2)).toEqual([blade.x2, blade.y2]);
      expect(flew && pierced).toBe(true);
      return;
    }
    if (events.some(e => e.type === 'enemyHit' && e.weapon === HATCHET_LOOK)) pierced = true;
    if (blade.x2 > 1) {
      expect(early[0]).toBeCloseTo(blade.x2);
      flew = true;
    }
  }
  throw Error('No final contact from the resumed fan');
});
