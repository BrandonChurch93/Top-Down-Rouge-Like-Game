import { expect, it } from 'vitest';
import { SceneModel } from '../../src/scenes/level/model';
import { layItem } from '../../src/scenes/level/table';
import { recorder } from '../scenes/level/run';
import { buildModules, createSim, firstRideStart, resumeSim } from '../../src/sim';
import { bombardierOwn } from '../../src/sim/boss/bombardier';
import { ICE_SPIKE_BOX_IN_KEY } from '../../src/sim/boss/bombardier-la5';
import { installEffects } from '../../src/world/effects';
import { ANY, register, unregister } from '../../src/world';
import { frameInfo, hold, drop, type PackJson } from '../../src/world/sheets/pack';
import { readFileSync } from 'node:fs';

it('rebuilds the Mortarman lob while a shell bursts under the next falling shell', ({ onTestFinished }) => {
  const pack = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8')) as PackJson;
  hold(pack);
  onTestFinished(() => drop(pack));
  installEffects({ frameInfo, ANY, paint(pack, kind, look, form, painter) {
    if (pack === 'common' && kind === 'burst' && (look === 'keg_lob' || look === 'keg_blast')) {
      register(kind, look, form, painter);
      onTestFinished(() => unregister(kind, look, form));
    }
  } });
  const level = 'LA5.3';
  const sim = createSim({ ...firstRideStart(), level, firstRun: false }, 20261204, 'computer', buildModules());
  const { state, ctx } = sim;
  const fights = ctx.data.level(level).fights;
  state.fightsDone = fights.slice(0, -1).map((_, i) => i);
  state.clock.wave = ctx.ticks(fights.at(-1)!.atS) - 1;
  const scene = new SceneModel();
  for (let i = 0; i < 1200; i++) {
    const { events } = sim.step();
    scene.tick(state, events);
    if (!state.boss?.own[ICE_SPIKE_BOX_IN_KEY]) continue;
    const blasts = bombardierOwn(state.boss).blasts;
    const impact = blasts.find(b => b.attack === 'lob' && b.lit && state.clock.tick === b.liveAt + 2);
    const falling = blasts.find(b => b.attack === 'lob' && !b.lit);
    if (!impact || !falling) continue;
    // The first shell landed on the rider. Its spent hazard cannot be
    // used to drive the remaining ice, or to stand in for the next lob.
    expect(state.hazards.some(h => h.id === impact.id)).toBe(false);
    expect(state.hazards.some(h => h.id === falling.id && h.phase === 'tell')).toBe(true);
    const replay = resumeSim(structuredClone(state), buildModules());
    const rebuilt = new SceneModel();
    rebuilt.tick(replay.state, []);
    const items = (model: SceneModel, s: typeof state) => model.list(s, 0)
      .filter(p => p.kind === 'hazard' || p.look.startsWith('keg_') || p.what === 'cluster')
      .map(({ id, look, form, t, x, y, x2, y2, size, stateSince, until }) =>
        ({ id, look, form, t, x, y, x2, y2, size, stateSince, until }));
    expect(items(rebuilt,replay.state)).toEqual(items(scene,state));
    function ice(model: SceneModel, s: typeof state, id: number) {
      const burst = model.list(s, 0).find(p => p.look === 'keg_blast' && p.id === id);
      if (!burst) return false;
      const rec = recorder();
      expect(layItem(burst, rec.sink, undefined, false, s)).toBe(true);
      return ['body-ice/chunk', 'body-ice/pane-1', 'body-ice/pane-2'].every(key =>
        rec.pictures.some(p => p.frame === key));
    }
    expect(ice(scene, state, impact.id)).toBe(true);
    expect(ice(rebuilt, replay.state, impact.id)).toBe(true);
    const spikes = () => replay.state.field.barriers?.filter(b => b.what === 'cluster') ?? [];
    for (let tick = state.clock.tick + 1; tick <= falling.endAt; tick++) {
      const live = sim.step(), resumed = replay.step();
      scene.tick(state, live.events);
      rebuilt.tick(replay.state, resumed.events);
      expect(resumed.events).toEqual(live.events);
      expect(replay.state.rider.hp).toBe(state.rider.hp);
      expect(replay.state.rider.safetyUntil).toBe(state.rider.safetyUntil);
      expect(items(rebuilt, replay.state)).toEqual(items(scene, state));
      expect(ice(scene, state, impact.id)).toBe(tick < impact.endAt);
      expect(ice(rebuilt, replay.state, falling.id)).toBe(tick >= falling.liveAt && tick < falling.endAt);
      expect(spikes()).toHaveLength(Number(tick >= impact.endAt) + Number(tick >= falling.endAt));
    }
    expect(spikes()[1]!.shape).toMatchObject({ x: falling.x, y: falling.y });
    return;
  }
  throw Error('no lob');
});
