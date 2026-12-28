import { expect, it } from 'vitest';
import { levels } from '../../../src/data/index';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildData, buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import { bossBendLA3 } from '../../../src/world/bodies/boss-la3';
import { FLAG } from '../../../src/world/sheets/words';
import { bossFixture, enter, tick, until } from '../../sim/boss/helpers';
import { item, recorder } from '../marks/raster';

function fight(role: string, dread = false) {
  const land = levels.find(l => l.number === 3)!;
  for (const lv of land.levels) {
    const slot = lv.fights.findIndex(v => v.role === role && !!v.strongerForm === dread);
    if (slot < 0) continue;
    const f = bossFixture({ level: `LA3.${lv.level}` });
    const e = enter(f, slot);
    const draw = (flags = 0) => {
      const a = e.act!, now = f.state.clock.tick;
      const picture = item('enemy', { form: e.form, card: a.card, state: a.state,
        stateSince: a.since, until: a.until, angle: Math.atan2(a.dir.y, a.dir.x), flags });
      const key = (dread ? 'field-la3-dread/' : 'field-la3/') + e.body +
        (a.state === 'tell' ? '_tell' : a.state === 'strike' || now - a.since < 6 ? '_strike' : '');
      return bossBendLA3(picture, recorder(0, now).sink, key, 0, 0, 1, 1, 0);
    };
    const seek = (card: string, state: string) =>
      until(f, () => e.act?.card === card && e.act.state === state, card + state);
    return { f, e, draw, seek };
  }
  throw new Error(role);
}

it('releases the lantern on W1 recovery without starting another sweep', () => {
  const { seek, draw, f } = fight('Warlord');
  seek('W1', 'tell');
  seek('W1', 'recover');
  const lift = draw()!.dy;
  expect(lift).toBeLessThan(0);
  tick(f);
  expect(draw()!.dy).toBeGreaterThan(lift);
});

it('swings the cracked bell across the visor only on the real second lane', () => {
  const data = buildData(), level = 'LA3.7';
  const sim = createSim({ ...firstRideStart(data), level, firstRun: false }, 20261204, 'computer', buildModules());
  const { state, ctx } = sim, scene = new SceneModel();
  state.build.weapons = [];
  state.fightsDone = [0, 1];
  state.clock.wave = ctx.ticks(data.level(level).fights[2]!.atS) - 1;
  let x = 0, y = 0;
  const swings: number[] = [];
  for (let i = 0; i < ctx.ticks(24); i++) {
    state.rider.hp = state.rider.maxHp;
    const { events } = sim.step([{ type: 'steer', x, y }]);
    const fight = state.boss, e = state.enemies.find(v => v.id === fight?.enemyId);
    const act = e?.act;
    if (!act || !fight) continue;
    // Draw the Colossus to the left rim, then cross back so run one has its full length.
    if (act.card === 'B1' && act.state === 'strike' && state.clock.tick > act.since) x = -1000;
    if (act.card === 'B3') x = 1000;
    if (act.card !== 'B4') continue;
    x = fight.own.run === 0 ? -1000 : 0;
    y = x ? 0 : -1000;
    scene.tick(state, events);
    if (act.state !== 'tell' || state.clock.tick !== Math.floor((act.since + act.until) / 2)) continue;
    const body = scene.list(state, 0).find(v => v.kind === 'enemy' && v.id === fight.enemyId)!;
    const bend = bossBendLA3(body, recorder(0, state.clock.tick).sink,
      'field-la3-dread/' + body.look + '_tell', 0, 0, body.facing, 1, 0)!;
    swings.push(bend.dx * body.facing);
    if (swings.length === 2) break;
  }
  expect(swings[0]).toBeGreaterThan(0);
  expect(swings[1]).toBeLessThan(0);
});

it('loads the bell overhead without covering an earned opening', () => {
  const { seek, draw, f, e } = fight('Breaker');
  seek('B2', 'tell');
  until(f, () => f.state.clock.tick === e.act!.until - 1, 'loaded');
  expect(draw()!.dy).toBeLessThan(0);
  expect(draw(FLAG.open)).toBeUndefined();
  expect(draw(FLAG.reduceMotion)).toBeUndefined();
  tick(f);
  expect(draw()!.dy).toBeGreaterThan(0);
});

it.each(['M2', 'M4'])('snaps at the actual %s launches, not throughout flight', card => {
  const { seek, draw, f, e } = fight('Marksman', true);
  seek(card, 'strike');
  const launches = new Set<number>();
  const snaps: number[] = [];
  let last = -Infinity;
  while (e.act?.card === card && e.act.state === 'strike') {
    for (const h of f.state.hazards) if (h.ownerId === e.id && h.card === card) launches.add(h.liveAt);
    const forward = draw()!.dx * Math.sign(e.act.dir.x);
    if (forward > last + 0.1) snaps.push(f.state.clock.tick);
    last = forward;
    tick(f);
  }
  expect(launches.size).toBe(card === 'M2' ? 3 : 2);
  expect(snaps).toEqual([...launches].sort((a, b) => a - b));
});
