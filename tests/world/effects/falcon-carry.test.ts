import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { settingNumbers } from '../../../src/data/index';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, STEER_GRID, type InputBody } from '../../../src/sim/index';
import { partnerRelic } from '../../../src/sim/cards/pool';
import { taughtBodies } from '../../../src/sim/director/index';
import { weaponLines } from '../../../src/world/effects/index';
import { EAGLE_FRAME, FALCON_FRAME } from '../../../src/world/effects/falcons';
import { BED_SEEDS, data, level, start } from '../../sim/integration/bed';
import { recorder } from '../../scenes/level/run';

it('keeps Falcon credit on the moving Hart and returns the first Eagle after prey loss', () => {
  const item = 'storm_falcons';
  const sim = createSim({ ...start, firstRun: false,
    loadout: { ...start.loadout, starter: item, mount: 'mount_ninth' } }, BED_SEEDS[0], 'computer', buildModules());
  const { state, ctx, modules } = sim;
  for (let i = 1; i < data.number('rank_cap'); i++) modules.cards.grant(state, ctx, item);
  modules.cards.grant(state, ctx, partnerRelic(item));
  const foe = modules.enemies.spawn(state, ctx, { body: taughtBodies(data, level)[0]!.id, form: 'regular',
    pos: { x: 5, y: 0 }, hpMult: 1, hp: 500, slot: -1 });
  const scene = new SceneModel();
  scene.setDamageNumbers('big_hits');
  const frames = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8')).frames;
  const paint = weaponLines(key => frames[key]).find(l => l.look === item)!.painter;
  let old = -1, eagle = -1, credited = false, returned = false;
  for (let i = 0; i < ctx.ticks(5) && !returned; i++) {
    const o = state.run.overlay;
    const inputs: InputBody[] = [];
    if (i === 0) inputs.push({ type: 'steer', x: STEER_GRID, y: 0 });
    if (o?.kind === 'chest' && state.run.gateTick >= o.inputFrom) {
      if (o.stage === 'reveal') inputs.push({ type: 'skip' });
      else if (o.stage === 'choice') inputs.push({ type: 'prompt', prompt: 'chestChoice', choice: 'evolved_storm_eagles' });
      else inputs.push({ type: 'prompt', prompt: 'chestCollect' });
    }
    const { events } = sim.step(inputs);
    scene.tick(state, events);
    if (old < 0) {
      const flight = state.shapes.find(s => s.weapon === item && s.flight);
      if (!flight) continue;
      old = flight.id;
      modules.chests.drop(state, ctx, { ...state.rider.pos }, 'elite');
    }
    if (state.build.weapons[0]!.form !== 'evolved') continue;
    const rows = scene.list(state, 1);
    for (const hit of events) {
      if (hit.type !== 'enemyHit' || hit.weapon !== item || hit.id !== foe.id || credited) continue;
      expect(hit.crit).toBe(false);
      expect(rows.some(q => q.kind === 'number')).toBe(false);
      expect(hit.castForm).toBe('base');
      credited = true;
    }
    const first = state.shapes.find(s => s.weapon === item && s.flight && s.form === 'evolved');
    if (first && eagle < 0) {
      eagle = first.id;
      expect(modules.enemies.damage(state, ctx, { enemyId: foe.id, amount: foe.hp, crit: false, weapon: 'longbow' }).killed).toBe(true);
    }
    for (const row of rows) {
      if (row.look !== item || row.kind !== 'shape' || (row.id !== eagle && row.id !== old)) continue;
      const rec = recorder();
      paint(row, { ...rec.sink, now: state.clock.tick });
      expect(rec.pictures.filter(p => p.frame === EAGLE_FRAME || p.frame === FALCON_FRAME).map(p => p.frame))
        .toEqual([row.id === old ? FALCON_FRAME : EAGLE_FRAME]);
      if (row.id === eagle && row.state === 'return') returned = true;
    }
  }
  expect([credited, returned]).toEqual([true, true]);
});

it('keeps an airborne Falcon on its original flight and strike when Collect grants Storm Eagles', () => {
  const item = 'storm_falcons';
  const sim = createSim({ ...start, firstRun: false, loadout: { ...start.loadout, starter: item } },
    BED_SEEDS[0], 'computer', buildModules());
  const { state, ctx, modules } = sim;
  const cap = data.number('rank_cap');
  for (let i = 1; i < cap; i++) modules.cards.grant(state, ctx, item);
  modules.cards.grant(state, ctx, partnerRelic(item));
  const foe = modules.enemies.spawn(state, ctx, { body: taughtBodies(data, level)[0]!.id, form: 'regular',
    pos: { x: state.rider.pos.x + 6, y: state.rider.pos.y }, hpMult: 1, hp: 500, slot: -1 });
  const scene = new SceneModel();
  const frames = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8')).frames;
  const paint = weaponLines(key => frames[key]).find(l => l.look === item)!.painter;
  let born = -1, collected = false, landed = false;
  const pictures = new Set<string>(), hits: number[] = [];
  for (let i = 0; i < ctx.ticks(5) && !landed; i++) {
    const o = state.run.overlay;
    const inputs: InputBody[] = [];
    if (o?.kind === 'chest' && state.run.gateTick >= o.inputFrom) {
      if (o.stage === 'reveal') inputs.push({ type: 'skip' });
      else if (o.stage === 'choice') inputs.push({ type: 'prompt', prompt: 'chestChoice', choice: 'evolved_storm_eagles' });
      else inputs.push({ type: 'prompt', prompt: 'chestCollect' });
    }
    const { events } = sim.step(inputs);
    scene.tick(state, events);
    for (const e of events) {
      if (e.type === 'evolved') collected = true;
      if (e.type === 'enemyHit' && e.weapon === item && e.id === foe.id) hits.push(e.amount);
      if (e.type === 'weaponFired' && e.weapon === item && e.beat === 'land') landed = true;
    }
    if (born < 0) {
      const flight = state.shapes.find(s => s.weapon === item && s.flight);
      if (!flight) continue;
      born = flight.from;
      modules.chests.drop(state, ctx, { ...state.rider.pos }, 'elite');
    }
    if (!collected) continue;
    const rows = scene.list(state, 1);
    const bird = rows.find(r => r.kind === 'shape' && r.look === item && r.stateSince === born && r.state === 'live')!;
    expect(bird.size).toBeCloseTo(data.number('w_falcons_strike_radius_L'));
    if (landed) expect([bird.x, bird.y]).toEqual([foe.pos.x, foe.pos.y]);
    else {
      expect(bird.size2).toBeCloseTo(data.number('w_falcons_dive_speed_L_s') / ctx.ticks(1));
      paint(bird, { now: state.clock.tick, add() {}, picture(key) {
        if (key === FALCON_FRAME || key === EAGLE_FRAME) pictures.add(key);
      } });
    }
  }
  expect(landed).toBe(true);
  expect(hits).toEqual([settingNumbers('w_falcons_damage')[cap - 1]]);
  expect([...pictures]).toEqual([FALCON_FRAME]);
});
