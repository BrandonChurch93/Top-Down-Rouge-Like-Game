import { readFileSync } from 'node:fs';
import { expect, it, onTestFinished } from 'vitest';
import { Thumbs } from '../../../src/app/inputs/touch';
import { faceBearing, faceTold } from '../../../src/app/inputs/face';
import { settingNumber, settingWord } from '../../../src/data/index';
import { settingRow } from '../../../src/ui/settings-rows';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import { ANY, register, unregister } from '../../../src/world/index';
import { mutationLines } from '../../../src/world/effects/index';
import { riderPainter } from '../../../src/world/rider/index';

it('keeps the painted frost cone on the chilled side when the right thumb reverses', () => {
  const start = firstRideStart();
  const sim = createSim({ ...start, firstRun: false, loadout: { ...start.loadout, starter: 'longbow' } },
    16897, 'computer', buildModules());
  const { state, ctx, modules } = sim;
  const scene = new SceneModel();
  const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const paint = mutationLines(k => frames[k]).find(l => l.look === 'mutation_frost')!.painter;
  register('rider', ANY, ANY, riderPainter(k => frames[k]));
  onTestFinished(() => { unregister('rider', ANY, ANY); });
  const thumbs = new Thumbs(50, k => settingRow(k)?.kind === 'choice'
    ? settingWord(k as Parameters<typeof settingWord>[0]) : settingNumber(k as Parameters<typeof settingNumber>[0]), () => 852);
  thumbs.fit(1);
  thumbs.lands(1, 100, 300, 393);
  thumbs.moves(1, 100, 210);
  thumbs.lands(2, 700, 300, 393);
  thumbs.moves(2, 790, 300);
  function ride() {
    thumbs.step({ x: 100, y: 300 });
    const f = { thumb: thumbs.aim(), stickOn: false, mouseOn: false, pointer: null, aim: null, mount: state.rider.pos };
    const { events } = sim.step([{ type: 'steer', ...thumbs.steer() },
      { type: 'face', side: faceTold(f)!, ...faceBearing(f)! }]);
    scene.tick(state, events);
  }
  ride();
  const due = (state.build.own['mutation_frost'] as { breathAt: number }).breathAt;
  for (let n = 0; n < due - 2; n++) ride();
  const foe = (dx: number) => {
    const e = modules.enemies.spawn(state, ctx, { body: 'enemy_la1_boar_raider', form: 'regular',
      pos: { x: state.rider.pos.x + dx, y: state.rider.pos.y }, hp: 500, hpMult: 1, slot: -1 });
    e.spawnTick = e.onScreenTick = -100;
    e.stunUntil = due + 60;
    return e;
  };
  const left = foe(-1.15), right = foe(1.15);
  for (const turn of [610, 790, 610]) {
    thumbs.moves(2, turn, 300);
    ride();
    expect(state.rider.faceToldDir?.x).toBe(Math.sign(turn - 700));
    expect(state.rider.steer.y).toBeLessThan(0);
    expect(left.status['chill']).toBeDefined();
    expect(right.status['chill']).toBeUndefined();
    const breath = scene.list(state, .5).find(q => q.look === 'mutation_frost')!;
    let plume = false, edge = 0;
    paint(breath, { now: state.clock.tick + .5, add() {}, picture(key, x, _y, width, _h, angle, _color, alpha, ax) {
      if (key.startsWith('fx-frost/breath-') && alpha > 0) edge = x + width * (1 - ax!) * Math.cos(angle);
      if (key.startsWith('fx-frost/fall-') && alpha > 0) plume = true;
    } });
    expect(edge).toBeCloseTo(breath.x - breath.size, 1);
    expect(plume).toBe(state.clock.tick === due);
  }
});
