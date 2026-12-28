import { expect, it } from 'vitest';
import type { WorldSink } from '../../../src/contracts/world';
import { blankItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildData, buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import { fieldBend } from '../../../src/world/bodies/field-bends';
import { recorder } from '../marks/raster';
import { eliteLA3 } from '../../../src/world/bodies/elite-la3';
import { FLAG } from '../../../src/world/sheets/words';
import { tellOf } from '../../sim/enemies/elites/looks';

it('snaps the Witch claw on each locked Mire Grasp after a mounted turn out of Drowned Toll', () => {
  const data = buildData();
  const sim = createSim({ ...firstRideStart(data), level: 'LA3.5', firstRun: false }, 20261204, 'computer', buildModules());
  const { state, ctx } = sim, scene = new SceneModel();
  state.build.weapons = [];
  const witch = ctx.modules.enemies.spawn(state, ctx, {
    body: 'enemy_la3_coven_mire_witch', form: 'namedElite', pos: { x: 4, y: 0 }, hpMult: 100, hp: null, slot: -1,
  });
  const grasp = 'Mire Grasp, Coven Mire-Witch';
  let x = 0, y = 0, impacts = 0, gap = false;
  for (let i = 0; i < ctx.ticks(5); i++) {
    const { events } = sim.step([{ type: 'steer', x, y }]);
    scene.tick(state, events);
    expect(events.some(e => e.type === 'riderHit')).toBe(false);
    const act = witch.act;
    if (!act) continue;
    if (act.card === 'Drowned Toll, Coven Mire-Witch' && act.state === 'recover' &&
        act.until - state.clock.tick <= 10) x = -1000;
    if (act.card !== grasp) continue;
    if (act.state === 'tell') { x = 0; y = -1000; continue; }
    if (act.state !== 'strike') break;
    const now = state.clock.tick;
    const rings = state.hazards.filter(h => h.ownerId === witch.id && h.card === grasp);
    const body = scene.list(state, 0).find(r => r.kind === 'enemy' && r.id === witch.id)!;
    const bend = fieldBend(body, recorder(0, now).sink, 'field-la3/' + witch.body + '_strike',
      0, 0, body.facing, 1, 0, false, false, true);
    if (rings.some(h => h.phase === 'live' && h.liveAt === now)) {
      expect(bend?.dy).toBeGreaterThan(0);
      impacts++;
    } else if (rings.every(h => h.phase === 'tell')) {
      expect(bend?.dy).toBeLessThan(0);
      gap = true;
    }
  }
  expect([impacts, gap]).toEqual([2, true]);
});

it.each([
  ['bile_belly_troll', 'Belly Belch, Bile-Belly Troll', 'Acid Stampede, Bile-Belly Troll'],
  ['coven_mire_witch', 'Drowned Toll, Coven Mire-Witch', 'Mire Grasp, Coven Mire-Witch'],
])('keeps the %s cue on the correct moving body part, not the sibling attack', (look, special, sibling) => {
  const { bed } = tellOf(special);
  const other = tellOf(sibling).bed.e.act!;
  const rot = .19;
  function draw(act: typeof other, phase: number, face = 1, quiet = false) {
    const item = { ...blankItem(), state: act.state, stateSince: act.since, until: act.until,
      card: act.card, angle: Math.atan2(act.dir.y, act.dir.x), flags: quiet ? FLAG.reduceMotion : 0 };
    const calls: Parameters<WorldSink['add']>[] = [];
    const now = act.since + phase * (act.until - act.since);
    const key = 'field-la3' + (face < 0 ? '-veteran' : '') + '/enemy_la3_' + look + '_' + act.state;
    eliteLA3(item, { now, add: (...args) => calls.push(args), picture: () => {} }, key, 4, 5, face, 1, rot);
    return calls;
  }
  expect(draw(other, .5)).toEqual([]);
  const tell = bed.e.act!;
  expect(draw(tell, 0)).not.toEqual(draw(tell, .5));
  expect(draw(tell, 0, -1, true)).toEqual(draw(tell, .5, -1, true));
  for (let i = 0; i < 2; i++) {
    const act = bed.e.act!;
    expect(act.state).toBe(i ? 'strike' : 'tell');
    for (const face of [1, -1]) {
      const calls = draw(act, .5, face);
      expect(calls.length).toBeGreaterThan(0);
      for (const [, x, y] of calls) {
        const u = .5 + face * ((x - 4) * Math.cos(rot) + (y - 5) * Math.sin(rot));
        const v = 1 + (y - 5) * Math.cos(rot) - (x - 4) * Math.sin(rot);
        expect(u).toBeGreaterThan(.4);
        expect(u).toBeLessThan(1);
        expect(Math.abs(v - (look === 'bile_belly_troll' ? .56 : .25))).toBeLessThan(.15);
      }
    }
    if (!i) for (let tick = act.since; tick < act.until; tick++) bed.step();
  }
});
