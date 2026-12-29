import { expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildData, buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import { bodyId } from '../../../src/sim/enemies/index';
import { rangedBend, rangedLA3 } from '../../../src/world/bodies/ranged-la3';
import { FLAG } from '../../../src/world/sheets/words';
import { makeBed } from '../../sim/enemies/driver';
import { inPart, item, recorder } from '../marks/raster';

it.each([false, true])('joins the regular Toad jaw to the live spit only through launch (reduce motion: %s)', quiet => {
  const data = buildData();
  const sim = createSim({ ...firstRideStart(data), level: 'LA3.5', firstRun: false }, 20261204, 'computer', buildModules());
  const { state, ctx } = sim, scene = new SceneModel();
  scene.setReduceMotion(quiet);
  state.build.weapons = [];
  const e = ctx.modules.enemies.spawn(state, ctx, {
    body: bodyId(data, 'LA3', 'Venom Toad'), form: 'regular', pos: { x: -3.5, y: 0 }, hpMult: 100, hp: null, slot: -1,
  });
  let joined = false, separated = false;
  for (let i = 0; i < ctx.ticks(2); i++) {
    scene.tick(state, sim.step([]).events);
    const rows = scene.list(state, .5);
    const body = rows.find(r => r.kind === 'enemy' && r.id === e.id)!;
    const shot = rows.find(r => r.kind === 'shot' && r.by === e.body);
    if (!shot || body.state !== 'strike') continue;
    const { parts, sink } = recorder(0, state.clock.tick + .5);
    const key = 'field-la3/' + e.body + '_strike';
    const args = [body.x, body.y, 192 * body.facing / 163, 1, 0] as const;
    rangedLA3(body, sink, key, ...args);
    const bend = rangedBend(body, sink, key, ...args);
    expect(bend === undefined).toBe(quiet);
    const jawX = body.x + body.facing * (173 - 96) / 163 + (bend?.dx ?? 0);
    const jawY = body.y - (163 - 32) / 163 + (bend?.dy ?? 0);
    const atJaw = parts.some(p => inPart(p, jawX, jawY));
    if (shot.flown! < settingNumber('shot_settle_L') / 2) {
      expect(atJaw).toBe(true);
      expect(parts.some(p => inPart(p, shot.x, shot.y - settingNumber('shot_flight_height_L')))).toBe(true);
      joined = true;
    } else if (shot.flown! >= settingNumber('shot_settle_L')) {
      expect(atJaw).toBe(false);
      separated = true;
    }
  }
  expect(joined && separated).toBe(true);
});

it.each(['Venom Toad', 'Bloat Corpse'])('primes the actual %s tell on both signed field cuts and ends it on time', name => {
  const toad = name === 'Venom Toad';
  for (const tough of [false, true]) {
    const bed = makeBed(undefined, undefined, tough ? 'LA3.6' : 'LA3.3');
    const rider = bed.state.rider.pos;
    const e = bed.put(bodyId(bed.data, 'LA3', name), 'regular', { x: rider.x + (toad ? 3.5 : .9), y: rider.y });
    for (let i = 0; !e.act && i < bed.ctx.ticks(4); i++) bed.step();
    const act = e.act!;
    expect(act.state).toBe('tell');
    const key = 'field-la3' + (tough ? '-tough/' : '/') + e.body;
    function draw(now: number, face = 1, flags = 0, a = act) {
      const { parts, sink } = recorder(0, now);
      const picture = item('enemy', { form: 'regular', look: e.body, state: a.state, stateSince: a.since,
        until: a.until, card: a.card, angle: Math.atan2(a.dir.y, a.dir.x), flags });
      rangedLA3(picture, sink, key + '_' + a.state, 0, 0, face, 1, 0);
      const bend = rangedBend(picture, sink, key + '_' + a.state, 0, 0, face, 1, 0);
      if (flags || !parts.length) expect(bend).toBeUndefined();
      else {
        expect(bend!.from).toBeLessThan(0);
        if (now === act.since) expect(bend!.dy).toBeGreaterThan(0);
        if (now === act.until - 1) expect(bend!.dy).toBeLessThan(0);
      }
      return parts;
    }
    const early = draw(act.since), full = draw(act.until - 1);
    expect(early.length).toBeGreaterThan(0);
    expect(full[0]!.sx).toBeGreaterThan(early[0]!.sx);
    expect(full.every(p => p.y < 0)).toBe(true);
    expect(draw(act.until - 1, -1).map(p => p.x)).toEqual(full.map(p => -p.x));
    expect(draw(act.since, 1, FLAG.reduceMotion)).toEqual(draw(act.until - 1, 1, FLAG.reduceMotion));
    expect(draw(act.until)).toEqual([]);
    bed.step(act.until - bed.state.clock.tick);
    if (toad) {
      const release = e.act!;
      expect(release.state).toBe('strike');
      expect(draw(release.since, 1, 0, release)[0]!.sx).toBeGreaterThan(draw(release.until - 1, 1, 0, release)[0]!.sx);
    } else {
      expect(e.gone).toBe(true);
      expect(draw(act.since, 1, 0, { ...act, card: 'Dead Fuse, Sapper killed by the player or by another Sapper before a live blast' })).toEqual([]);
    }
  }
});
