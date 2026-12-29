import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, type InputBody } from '../../../src/sim/index';
import { partnerRelic } from '../../../src/sim/cards/pool';
import { greatswordPainter } from '../../../src/world/effects/index';
import { BED_SEEDS, data, start } from '../../sim/integration/bed';
import { lordRide } from '../../sim/boss/lords/union-ride';

it('carries the clockwise Steel impact through Vane’s gate, opening and delayed death', () => {
  const r = lordRide(1, 1), { state, ctx, sim } = r;
  const body = r.body(), sword = 'greatsword';
  r.strike();
  r.until(() => body.targetable, 'second phase');
  r.strike();
  expect(body.targetable).toBe(false);
  state.build.weapons.push({ ...r.slot, own: {} });
  const { weapons, cards, enemies } = ctx.modules;
  for (let i = r.slot.rank; i < data.number('rank_cap'); i++) cards.grant(state, ctx, sword);
  cards.grant(state, ctx, partnerRelic(sword));
  weapons.applyRecipe(state, ctx, weapons.readyRecipes(state, ctx)[0]!);
  const scene = new SceneModel();
  const frames = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8')).frames;
  const paint = greatswordPainter(k => frames[k]);
  const step = () => {
    state.rider.hp = state.rider.maxHp;
    const { events } = sim.step([{ type: 'face', side: 1, x: 1000, y: 0 }]);
    scene.tick(state, events);
    return events;
  };
  const beside = () => {
    state.rider.pos = { x: body.pos.x - 1.9, y: body.pos.y };
    state.rider.prev = { ...state.rider.pos };
  };
  const round = () => state.shapes.find(s => s.weapon === sword && s.shape.kind === 'sector' && s.shape.halfAngle > 3);
  beside();
  for (let i = 0; i < ctx.ticks(1) && round()?.phase !== 'live'; i++) {
    expect(step().some(e => e.type === 'enemyHit' && e.weapon === sword && e.id === body.id)).toBe(false);
  }
  expect(round()?.phase).toBe('live');
  expect(body.targetable).toBe(false);
  let locked = false, bearing = 0;
  for (let i = 0; i < ctx.ticks(40); i++) {
    const cut = round();
    if (!locked && state.boss?.open && cut?.phase === 'tell' && cut.until === state.clock.tick) {
      beside();
      body.hp = 1;
      const rear = enemies.spawn(state, ctx, { body: 'enemy_la1_boar_raider', form: 'regular',
        pos: { x: state.rider.pos.x - 1.5, y: state.rider.pos.y }, hp: 1, hpMult: 1, slot: -1 });
      rear.stunUntil = state.clock.tick + 100;
      rear.spawnTick = rear.onScreenTick = -100;
    }
    const events = step();
    if (events.some(e => e.type === 'lordKilled')) {
      const rows = scene.list(state, 1);
      const live = rows.find(q => q.look === sword && q.state === 'live' && q.arc > 3 && q.endAt === undefined)!;
      const pieces: string[] = [];
      paint(live, { now: state.clock.tick, add() {}, picture(key) { pieces.push(key); } });
      expect(pieces[0]).toMatch(/^fx-greatsword\/cut-/);
      const spark = rows.find(q => q.kind === 'spark' && q.form === 'boss')!;
      bearing = Math.atan2(body.pos.y - live.y, body.pos.x - live.x) + Math.PI / 2;
      expect(spark.angle).toBeCloseTo(bearing);
      const rear = rows.find(q => q.kind === 'burst' && q.form === 'regular')!;
      expect(rear.what).toBe('steel');
      expect(Math.sin(rear.angle)).toBeCloseTo(-1);
      locked = true;
    }
    if (events.some(e => e.type === 'enemyKilled' && e.id === body.id)) {
      expect(locked).toBe(true);
      const end = scene.list(state, 1).find(q => q.kind === 'burst' && q.form === 'boss')!;
      expect(end.what).toBe('steel');
      expect(end.angle).toBeCloseTo(bearing);
      return;
    }
  }
  throw Error('no open Oath finish');
});

it('keeps a late hit base across Collect, then turns into Crimson Oath and paints its round', () => {
  const sword = 'greatsword';
  const sim = createSim({ ...start, firstRun: false }, BED_SEEDS[0], 'computer', buildModules());
  const { state, ctx, modules } = sim;
  for (let i = 1; i < data.number('rank_cap'); i++) modules.cards.grant(state, ctx, sword);
  modules.cards.grant(state, ctx, partnerRelic(sword));
  const scene = new SceneModel();
  scene.setDamageNumbers('big_hits');
  const frames = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8')).frames;
  const paint = greatswordPainter(k => frames[k]);
  let id = -1, late = false, turned = false;
  const angles: number[] = [];
  for (let i = 0; i < ctx.ticks(4); i++) {
    const inputs: InputBody[] = [];
    const o = state.run.overlay;
    if (!o && state.clock.tick === 9 && id < 0) modules.chests.drop(state, ctx, { ...state.rider.pos }, 'elite');
    if (o?.kind === 'chest' && state.run.gateTick >= o.inputFrom) {
      inputs.push({ type: 'face', side: -1, x: -1000, y: 0 });
      if (o.stage === 'reveal') inputs.push({ type: 'skip' });
      else if (o.stage === 'choice') inputs.push({ type: 'prompt', prompt: 'chestChoice', choice: 'evolved_crimson_oath' });
      else inputs.push({ type: 'prompt', prompt: 'chestCollect' });
    }
    const { events } = sim.step(inputs);
    scene.tick(state, events);
    if (events.some(e => e.type === 'evolved')) {
      const foe = modules.enemies.spawn(state, ctx, { body: 'enemy_la1_boar_raider', form: 'regular',
        pos: { x: 1.6, y: -.6 }, hpMult: 1, hp: 500, slot: -1 });
      foe.onScreenTick = foe.spawnTick = -100;
      foe.stunUntil = ctx.ticks(4);
      id = foe.id;
    }
    const rows = scene.list(state, 1);
    const cut = rows.find(q => q.look === sword && q.state === 'live' && q.endAt === undefined);
    if (!cut) continue;
    if (!late && events.some(e => e.type === 'enemyHit' && e.id === id && !e.crit)) {
      expect(cut.form).toBe('base');
      expect(rows.some(q => q.kind === 'number')).toBe(false);
      late = true;
    }
    if (late && cut.form === 'base' && Math.cos(cut.angle) < 0) turned = true;
    if (cut.arc < 3) continue;
    expect(cut.form).toBe('evolved');
    paint(cut, { now: state.clock.tick, add() {}, picture(_key, _x, _y, _w, _h, angle, _tint, alpha, _ax, _ay, glow) {
      if (!glow && alpha > 0) angles.push(angle);
    } });
    if (state.clock.tick === cut.until) break;
  }
  expect(turned).toBe(true);
  expect(angles.at(-1)! - angles[0]!).toBeGreaterThan(Math.PI);
});
