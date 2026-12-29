import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { asWorldItem, isKnight } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, firstRideStart, STEER_GRID } from '../../../src/sim';
import { riderPainter } from '../../../src/world/rider';
import { weaponLines } from '../../../src/world/effects';

it('seats a picked Lance in one grip for its jab and returns to the Greatsword after contact', () => {
  const sim = createSim(firstRideStart(), 1, 'computer', buildModules());
  const { modules, state, ctx } = sim;
  const scene = new SceneModel();
  const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const ride = riderPainter(k => frames[k]);
  const thrust = weaponLines(k => frames[k]).find(q => q.look === 'knight_lance')!.painter;
  const foe = modules.enemies.spawn(state, ctx, { body: 'enemy_la1_boar_raider', form: 'regular',
    pos: { x: -1.7, y: 0 }, hp: 500, hpMult: 1, slot: -1 });
  foe.spawnTick = foe.onScreenTick = -100;
  let hit = false;
  for (let i = 0; i < ctx.ticks(2); i++) {
    if (i === 1) modules.cards.grant(state, ctx, 'knight_lance');
    const { events } = sim.step([{ type: 'face', side: -1, x: -STEER_GRID, y: 0 }]);
    scene.tick(state, events);
    const list = scene.list(state, 1);
    const rider = asWorldItem(list.find(isKnight)!);
    const keys: string[] = [];
    let handY: number | undefined, steelY: number | undefined;
    const sink = { now: state.clock.tick, add() {}, picture(key: string, _x: number, y: number) {
      keys.push(key);
      if (key === 'rider/lance-shaft') handY = y;
      if (key === 'fx-lance/thrust-tip') steelY = y;
    } };
    ride(rider, sink);
    const lane = list.find(q => q.look === 'knight_lance' && q.state === 'live' && q.endAt === undefined);
    if (!lane) {
      expect(keys).toContain('rider/knight-greatsword');
      if (hit) return;
      continue;
    }
    thrust(asWorldItem(lane), sink);
    expect(keys).not.toContain('rider/knight-greatsword');
    expect(keys.filter(k => k === 'rider/knight-grip')).toHaveLength(1);
    expect(keys.filter(k => k === 'rider/lance-shaft')).toHaveLength(1);
    expect(handY).toBeLessThan(rider.y);
    expect(steelY).toBeCloseTo(handY!);
    hit ||= events.some(e => e.type === 'enemyHit' && e.weapon === 'knight_lance' && e.id === foe.id);
  }
  throw Error('No jab and return');
});

it('grips a picked Greatsword between Lance thrusts, then returns to the equipped Lance', () => {
  const start = firstRideStart();
  const loadout = { ...start.loadout, starter: 'knight_lance' };
  const sim = createSim({ ...start, firstRun: false, loadout }, 1, 'computer', buildModules());
  const { modules, state, ctx } = sim;
  const scene = new SceneModel();
  const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const ride = riderPainter(k => frames[k]);
  const foe = modules.enemies.spawn(state, ctx, { body: 'enemy_la1_boar_raider', form: 'regular',
    pos: { x: -1.7, y: 0 }, hp: 500, hpMult: 1, slot: -1 });
  foe.spawnTick = foe.onScreenTick = -100;
  let cut = false;
  for (let i = 0; i < ctx.ticks(2); i++) {
    if (i === ctx.ticks(.4)) modules.cards.grant(state, ctx, 'greatsword');
    const { events } = sim.step([{ type: 'face', side: -1, x: -STEER_GRID, y: 0 }]);
    scene.tick(state, events);
    const list = scene.list(state, 1);
    const rider = asWorldItem(list.find(isKnight)!);
    const keys: string[] = [];
    ride(rider, { now: state.clock.tick, add() {}, picture(key) { keys.push(key); } });
    expect(rider.starterId).toBe('knight_lance');
    const sword = state.shapes.find(s => s.weapon === 'greatsword' && s.shape.kind === 'sector');
    const lance = list.some(q => q.look === 'knight_lance' && q.shape === 'capsule' && q.endAt === undefined);
    if (sword && !lance) {
      expect(keys).toContain('rider/knight-greatsword');
      expect(keys).not.toContain('rider/lance-shaft');
      cut ||= sword.phase === 'live';
    } else {
      expect(keys).toContain('rider/lance-shaft');
      expect(keys).not.toContain('rider/knight-greatsword');
      if (cut && !sword) return;
    }
  }
  throw Error('No Greatsword cut and return');
});

it('draws a picked Longbow between Greatsword cuts and looses from the glove', () => {
  const sim = createSim(firstRideStart(), 1, 'computer', buildModules());
  const { modules, state, ctx } = sim;
  const scene = new SceneModel();
  const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const ride = riderPainter(k => frames[k]);
  const shoot = weaponLines(k => frames[k]).find(q => q.look === 'longbow')!.painter;
  const foe = modules.enemies.spawn(state, ctx, { body: 'enemy_la1_boar_raider', form: 'regular',
    pos: { x: 5, y: 0 }, hp: 500, hpMult: 1, slot: -1 });
  foe.spawnTick = foe.onScreenTick = -100;
  let overlap = false, pulled = false, released = false;
  for (let i = 0; i < ctx.ticks(2); i++) {
    // Start drawing during the last two ticks of the first sword attack.
    if (i === 32) modules.cards.grant(state, ctx, 'longbow');
    const { events } = sim.step([]);
    scene.tick(state, events);
    const list = scene.list(state, 1);
    const rider = asWorldItem(list.find(isKnight)!);
    const keys: string[] = [];
    ride(rider, { now: state.clock.tick, add() {}, picture(key, ...args) {
      keys.push(key);
      if (key === 'rider/knight-longbow' && (args[11]?.bowPull ?? 0) > 0) pulled = true;
    } });
    if (i >= 32 && rider.swordSweep !== undefined) {
      expect(keys).toContain('rider/knight-greatsword');
      overlap = true;
    }
    const arrow = list.find(q => q.look === 'longbow' && q.shape === 'capsule' && q.endAt === undefined);
    if (arrow && !released) {
      expect(keys).toContain('rider/knight-longbow');
      expect(keys).not.toContain('rider/knight-greatsword');
      let shaftY: number | undefined;
      shoot(asWorldItem(arrow), { now: state.clock.tick, add() {}, picture(key, _x, y) {
        if (key === 'fx-longbow/arrow') shaftY = y;
      } });
      expect(shaftY).toBeLessThan(rider.y - .25);
      released = true;
    }
    if (events.some(e => e.type === 'enemyHit' && e.weapon === 'longbow' && e.id === foe.id)) {
      expect(keys).toContain('rider/knight-greatsword');
      expect({ overlap, pulled, released }).toEqual({ overlap: true, pulled: true, released: true });
      return;
    }
  }
  throw Error('No Longbow hit');
});
