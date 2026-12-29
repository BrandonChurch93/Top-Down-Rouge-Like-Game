import { expect, it } from 'vitest';
import pack from '../../../public/assets/common/pack.json';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildData, buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import { ARROW_PART_SETTING, arrowFlight, arrowPose } from '../../../src/world/effects/starters';
import { hatchetGrip } from '../../../src/world/rider/index';

it('looses from the mounted glove while riding away, reaching the real lane before the hit', () => {
  const data = buildData(), start = firstRideStart(data);
  const sim = createSim({ ...start, level: 'LA1.3', firstRun: false,
    loadout: { ...start.loadout, starter: 'longbow' } }, 20261202, 'computer', buildModules());
  const { state, ctx } = sim;
  const scene = new SceneModel(), arrow = pack.frames['fx-longbow/arrow'];
  const paint = arrowFlight(() => arrow, data.number(ARROW_PART_SETTING));
  state.rider.pos = { x: 0, y: 16 };
  state.rider.prev = { ...state.rider.pos };
  state.view.y = 14;
  const target = ctx.modules.enemies.spawn(state, ctx, { body: 'enemy_la1_boar_raider', form: 'regular',
    pos: { x: -1, y: 12 }, hpMult: 1, hp: null, slot: -1 });
  let released = false;
  for (let i = 0; i < 40; i++) {
    const { events } = sim.step([{ type: 'steer', x: 1000, y: 0 }, { type: 'face', side: -1, x: -425, y: -905 }]);
    scene.tick(state, events);
    const flight = state.shapes.find(s => s.weapon === 'longbow' && s.flight);
    if (flight?.shape.kind !== 'capsule') continue;
    const first = state.clock.tick === flight.from;
    const rows = scene.list(state, first ? 0 : 1);
    const shot = rows.find(q => q.id === flight.id && q.kind === 'shape')!;
    const rider = rows.find(q => q.kind === 'rider')!;
    const hit = events.some(e => e.type === 'enemyHit' && e.id === target.id);
    const lane = flight.shape;
    paint({ ...shot, x: shot.x2, y: shot.y2, x2: shot.x, y2: shot.y }, {
      now: state.clock.tick, add() {}, picture(_key, x, y, width, _h, rot) {
        expect(rot).toBeCloseTo(Math.atan2(lane.y1 - lane.y0, lane.x1 - lane.x0));
        if (first) {
          const grip = hatchetGrip(rider, state.clock.tick)!;
          expect(x - width * arrow.ax * Math.cos(rot)).toBeCloseTo(rider.x + grip.x);
          expect(y - width * arrow.ax * Math.sin(rot)).toBeCloseTo(rider.y + grip.y);
          released = true;
        }
        if (hit) {
          expect(x).toBeCloseTo(lane.x1);
          expect(y).toBeCloseTo(lane.y1);
        }
      },
    });
    if (hit) { expect(released).toBe(true); return; }
  }
  throw Error('No Longbow hit');
});

it('seats both directions of a split volley at the glove even with a close first target', () => {
  const data = buildData(), start = firstRideStart(data);
  for (const form of ['evolved', 'fusion'] as const) {
    const sim = createSim({ ...start, level: 'LA1.3', firstRun: false,
      loadout: { ...start.loadout, starter: 'longbow' } }, 20261202, 'computer', buildModules());
    const { state, ctx } = sim;
    const item = form === 'fusion' ? 'the_wild_hunt' : 'longbow';
    state.build.weapons.splice(0, 1, { item, form, rank: data.number('rank_cap'), since: 0, own: {} });
    ctx.modules.weapons.rebuild(state, ctx);
    const scene = new SceneModel();
    for (const dx of [-1.6, 4]) ctx.modules.enemies.spawn(state, ctx, {
      body: 'enemy_la1_boar_raider', form: 'regular', hpMult: 1, hp: null, slot: -1,
      pos: { x: state.rider.pos.x + dx, y: state.rider.pos.y },
    });
    const directions = new Set<number>();
    for (let i = 0; i < 40; i++) {
      const { events } = sim.step([]);
      scene.tick(state, events);
      const rows = scene.list(state, 0);
      const rider = rows.find(q => q.kind === 'rider')!;
      for (const shot of rows.filter(q => q.look === item && q.shape === 'capsule')) {
        const grip = hatchetGrip(rider, state.clock.tick)!;
        const pose = arrowPose({ ...shot, x: shot.x2, y: shot.y2, x2: shot.x, y2: shot.y },
          pack.frames['fx-longbow/arrow'], data.number(ARROW_PART_SETTING));
        directions.add(Math.sign(Math.cos(pose.rot)));
        expect(pose.x - pose.width * pose.ax * Math.cos(pose.rot)).toBeCloseTo(rider.x + grip.x);
        expect(pose.y - pose.width * pose.ax * Math.sin(pose.rot)).toBeCloseTo(rider.y + grip.y);
      }
      if (directions.size) break;
    }
    expect(directions, form).toEqual(new Set([-1, 1]));
  }
});
