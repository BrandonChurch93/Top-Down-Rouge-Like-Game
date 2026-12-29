import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import { partnerRelic } from '../../../src/sim/cards/pool';
import { sharedStatus, STEER_GRID } from '../../../src/sim/contract/index';
import { bodyId } from '../../../src/sim/enemies/index';
import { weaponLines } from '../../../src/world/effects/index';
import { MAW_FRAME, SNARE_LOOK, SNARES } from '../../../src/world/effects/snares';

it('shows the full Maw pull to a late runner through the last tug, not through bite three', () => {
  const start = firstRideStart();
  const sim = createSim({ ...start, firstRun: false, loadout: { ...start.loadout, starter: SNARE_LOOK } },
    1, 'computer', buildModules());
  const { state, ctx, modules } = sim;
  for (let i = 1; i < ctx.data.number('rank_cap'); i++) modules.cards.grant(state, ctx, SNARE_LOOK);
  modules.cards.grant(state, ctx, partnerRelic(SNARE_LOOK));
  modules.weapons.applyRecipe(state, ctx, modules.weapons.readyRecipes(state, ctx).find(r => r.kind === 'evolve')!);
  const scene = new SceneModel();
  const step = () => {
    const { events } = sim.step([{ type: 'steer', x: STEER_GRID, y: 0 }]);
    scene.tick(state, events);
    return events;
  };
  const armed = () => state.shapes.find(q => q.weapon === SNARE_LOOK && q.phase === 'armed' &&
    q.shape.kind === 'circle' && q.shape.x < state.rider.pos.x);
  for (let i = 0; i < ctx.ticks(1) && !armed(); i++) step();
  const trap = armed()!;
  if (trap.shape.kind !== 'circle') throw Error('Expected planted Maw');
  const { x, y } = trap.shape;
  const runner = (back: number) => modules.enemies.spawn(state, ctx, { body: 'enemy_la1_boar_raider',
    form: 'regular', pos: { x: x - back, y }, hp: 500, hpMult: 1, slot: -1 });
  const lead = runner(.95), late = runner(2.55);
  const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const paint = weaponLines(key => frames[key]).find(line => line.look === SNARE_LOOK)!.painter;
  const reach = ctx.data.number('w_snares_pull_radius_L_evolved');
  let bites = 0, tugged = false, caught = false;
  for (let i = 0; i < ctx.ticks(2) && !caught; i++) {
    for (const e of step()) if (e.type === 'enemyHit' && e.weapon === SNARE_LOOK && !e.kind) {
      if (e.id === lead.id) bites++;
      if (e.id === late.id) caught = true;
    }
    const jaw = scene.list(state, 1).find(q => q.kind === 'shape' && q.id === trap.id)!;
    let edge = 0;
    paint(jaw, { now: state.clock.tick, picture() {}, add(kind, px, py, length) {
      if (kind === 'fade') edge = Math.max(edge, Math.hypot(px - x, py - y) + length / 2);
    } });
    if (sharedStatus(late).push) {
      if (!tugged) expect(Math.hypot(late.pos.x - x, late.pos.y - y)).toBeGreaterThan(reach);
      tugged = true;
      expect(edge).toBeCloseTo(reach);
    } else if (tugged || !bites) expect(edge).toBe(0);
  }
  expect({ bites, tugged, caught }).toEqual({ bites: 3, tugged: true, caught: true });
});

it('holds the Maw shut after bite three until the Acolyte walks free during Giant Cut-in', () => {
  const sim = createSim({ ...firstRideStart(), level: 'LA8.1', firstRun: false, poolUnlocks: [SNARE_LOOK] },
    1, 'computer', buildModules());
  const { state, ctx } = sim;
  const { cards, weapons, enemies, boss } = ctx.modules;
  const scene = new SceneModel();
  const step = () => {
    const { events } = sim.step([]);
    scene.tick(state, events);
    return events;
  };
  state.due.bossWarning = 0;
  boss.warning(state, ctx);
  for (let i = 0; i < ctx.ticks(6) && state.boss?.stage !== 'fight'; i++) step();
  expect(state.boss?.stage).toBe('fight');
  for (let i = 0; i < ctx.data.number('rank_cap'); i++) cards.grant(state, ctx, SNARE_LOOK);
  cards.grant(state, ctx, partnerRelic(SNARE_LOOK));
  weapons.applyRecipe(state, ctx, weapons.readyRecipes(state, ctx).find(r => r.from[0] === SNARE_LOOK)!);
  const jaw = () => state.shapes.find(q => q.weapon === SNARE_LOOK && q.phase === 'armed' &&
    q.shape.kind === 'circle' && q.shape.x < state.rider.pos.x && q.shape.y > state.rider.pos.y);
  for (let i = 0; i < ctx.ticks(2) && !jaw(); i++) step();
  const trap = jaw()!;
  if (trap.shape.kind !== 'circle') throw Error('Missing Maw');
  const { x, y } = trap.shape;
  const foe = enemies.spawn(state, ctx, { body: bodyId(ctx.data, 'LA8', 'Marble Acolyte'), form: 'regular',
    pos: { x: x - 1.1, y }, hp: 500, hpMult: 1, slot: -1 });
  const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const paint = weaponLines(key => frames[key]).find(line => line.look === SNARE_LOOK)!.painter;
  let bites = 0, overlap = false, released = false;
  for (let i = 0; i < ctx.ticks(3); i++) {
    const events = step();
    bites += events.filter(e => e.type === 'enemyHit' && e.weapon === SNARE_LOOK && e.id === foe.id && !e.kind).length;
    if (bites < 3 || state.shapes.some(q => q.id === trap.id)) continue;
    const iron = scene.list(state, 1).find(q => q.kind === 'shape' && q.id === trap.id);
    if (!sharedStatus(foe).rootUntil) {
      expect(iron).toBeUndefined();
      expect(foe.pos).not.toEqual({ x, y });
      released = true;
      break;
    }
    overlap ||= state.hazards.some(h => h.attack === 'Giant Cut-in' && h.phase === 'tell');
    expect(iron?.state).toBe('held');
    const pictures: number[][] = [];
    paint(iron!, { now: state.clock.tick, add() { throw Error('Bite or pull after the final hit'); },
      picture(name, px, py, _w, height) { if (name === MAW_FRAME) pictures.push([px, py, height]); } });
    expect(pictures).toEqual([[x, y, frames[MAW_FRAME].hL * SNARES.shut *
      (ctx.data.number('w_snares_trigger_radius_L') / ctx.data.number('w_snares_snap_radius_L_evolved'))]]);
  }
  expect({ bites, overlap, released }).toEqual({ bites: 3, overlap: true, released: true });
});
