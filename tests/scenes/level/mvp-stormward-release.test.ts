import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim } from '../../../src/sim/index';
import { sharedStatus, STEER_GRID, ticksOf, type Enemy } from '../../../src/sim/contract/index';
import { taughtBodies } from '../../../src/sim/director/index';
import { weaponLines } from '../../../src/world/effects/index';
import { BELL_PART } from '../../../src/world/effects/open';
import { SNARE_FRAME, SNARE_LOOK, SNARES } from '../../../src/world/effects/snares';
import { BED_SEEDS, data, level, start } from '../../sim/integration/bed';

it('keeps planted iron through fusion but ends the first lethal Stormward burst with its snap', () => {
  const fused = 'stormward_snares';
  const sim = createSim(start, BED_SEEDS[0], 'computer', buildModules());
  const { state, ctx, modules } = sim;
  state.build.weapons = ['thunder_bell', SNARE_LOOK].map(item => ({
    item, rank: settingNumber('rank_cap'), form: 'base', since: 0, own: {},
  }));
  modules.weapons.rebuild(state, ctx);
  const model = new SceneModel();
  const step = () => {
    const { events } = sim.step([{ type: 'steer', x: STEER_GRID, y: 0 }]);
    model.tick(state, events);
    return events;
  };
  const armed = (weapon: string) => state.shapes.find(s => s.weapon === weapon && s.phase === 'armed');
  for (let i = 0; i < ticksOf(1) && !armed(SNARE_LOOK); i++) step();
  const old = armed(SNARE_LOOK)!;
  modules.weapons.applyRecipe(state, ctx, modules.weapons.readyRecipes(state, ctx).find(r => r.into === fused)!);
  for (let i = 0; i < ticksOf(1) && !armed(fused); i++) step();
  expect(armed(SNARE_LOOK)).toMatchObject({ id: old.id, shape: old.shape });
  const trap = armed(fused)!;
  if (trap.shape.kind !== 'circle') throw Error('No Stormward jaw');
  const { x, y } = trap.shape;
  const foe = modules.enemies.spawn(state, ctx, {
    body: taughtBodies(data, level)[0]!.id, form: 'regular', pos: { x, y }, hpMult: 1, hp: 20, slot: -1,
  });
  foe.spawnTick = foe.onScreenTick = -100;
  const frames = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8')).frames;
  const paint = weaponLines(name => frames[name]).find(l => l.look === fused)!.painter;
  const burst = () => {
    const radii: number[] = [];
    for (const jaw of model.list(state, 1)) {
      if (jaw.kind !== 'shape' || jaw.id !== trap.id || jaw.look !== fused) continue;
      paint(jaw, { now: state.clock.tick, picture() {}, add(kind, _x, _y, radius) {
        if (kind === 'sector') radii.push(radius);
      } });
    }
    return radii;
  };
  expect(step().filter(e => e.type === 'enemyHit' && e.weapon === fused && e.id === foe.id)).toHaveLength(2);
  expect(foe.hp).toBeLessThanOrEqual(0);
  for (let i = 0; i < ticksOf(settingNumber('w_snares_hit_s')); i++) {
    expect(burst()).toContain(settingNumber('f_stormward_snap_radius_L'));
    step();
  }
  expect(state.shapes.some(s => s.id === trap.id)).toBe(false);
  expect(burst()).toEqual([]);
});

it('hands a live catch to Stormward with one closed jaw and the Bell pulse on the hit', () => {
  const fused = 'stormward_snares';
  const frames = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8')).frames;
  const lines = weaponLines(name => frames[name]);
  const model = new SceneModel();
  const base = buildModules();
  let runner: Enemy | undefined;
  let fuse = false;
  // Stage capped parents and a survivor. The outer trap catches it, then the fusion drops in the
  // same lane before the first root ends, so its snap renews the root with no intervening free tick.
  const sim = createSim(start, BED_SEEDS[0], 'computer', {
    ...base,
    weapons: { ...base.weapons, init(s, c) {
      base.weapons.init(s, c);
      s.build.weapons = ['thunder_bell', SNARE_LOOK].map(item => ({
        item, rank: settingNumber('rank_cap'), form: 'base', since: 0, own: {},
      }));
      base.weapons.rebuild(s, c);
    } },
    enemies: { ...base.enemies, move(s, c) {
      const trap = s.shapes?.filter(sh => sh.weapon === SNARE_LOOK && sh.phase === 'armed').at(-1)?.shape;
      if (!runner && trap?.kind === 'circle') {
        runner = base.enemies.spawn(s, c, {
          body: taughtBodies(data, level)[0]!.id, form: 'regular', pos: { x: trap.x - 1.2, y: trap.y },
          hpMult: 1, hp: 500, slot: -1,
        });
      }
      if (fuse) {
        base.chests.drop(s, c, { ...s.rider.pos }, 'elite');
        fuse = false;
      }
      base.enemies.move(s, c);
    } },
  });
  const state = sim.state;
  const step = () => {
    const chest = state.run.overlay;
    const { events } = sim.step(chest?.kind !== 'chest' || state.run.gateTick < chest.inputFrom ? [] :
      chest.stage === 'choice' ? [{ type: 'prompt', prompt: 'chestChoice', choice: fused }] :
        [{ type: 'prompt', prompt: 'chestCollect' }]);
    model.tick(state, events);
    return events;
  };
  const pictures = () => {
    const out: { look: string; name: string; x: number; y: number; h: number }[] = [];
    for (const item of model.list(state, 1)) {
      if (item.kind !== 'shape' || (item.look !== fused && item.look !== SNARE_LOOK)) continue;
      lines.find(l => l.look === item.look)!.painter(item, {
        now: state.clock.tick, add() {},
        picture(name, x, y, _w, h, _r, _t, alpha) {
          if (alpha > 0) out.push({ look: item.look, name, x, y, h });
        },
      });
    }
    return out;
  };
  const jaws = () => pictures().filter(p => p.name === SNARE_FRAME && p.h === frames[SNARE_FRAME].hL * SNARES.shut);
  for (let i = 0; i < ticksOf(3) && !runner?.shown?.includes('root'); i++) step();
  const foe = runner!;
  const original = sharedStatus(foe).rootUntil!;
  const caught = { ...foe.pos };
  for (let i = 0; i < ticksOf(settingNumber('w_snares_hit_s')); i++) step();
  expect(jaws()).toHaveLength(1);
  const jaw = jaws()[0]!;
  fuse = true;
  step();
  for (let i = 0; i < ticksOf(3) && state.build.weapons.length > 1; i++) step();
  expect(state.build.weapons.map(w => w.item)).toEqual([fused]);
  while (state.clock.tick < original && sharedStatus(foe).rootUntil === original) {
    const events = step();
    if (sharedStatus(foe).rootUntil === original) continue;
    const hits = events.filter(e => e.type === 'enemyHit').filter(e => e.id === foe.id && e.weapon === fused);
    expect(hits).toHaveLength(2);
    expect(hits).toMatchObject([{ pos: caught }, { pos: caught }]);
    // The first hit bursts out from the jaw; the second falls on the catch from above.
    expect(hits[0]!.arrowWay).toBeCloseTo(Math.atan2(caught.y - jaw.y, caught.x - jaw.x));
    expect(hits[1]!.arrowWay).toBeCloseTo(Math.PI / 2);
    expect(model.list(state, 1).some(q => q.kind === 'spark' && q.x === caught.x && q.y === caught.y &&
      Math.abs(q.angle - Math.PI / 2) < 1e-6)).toBe(true);
    expect(pictures()).toContainEqual(expect.objectContaining({ name: BELL_PART + '/strike', ...caught }));
    break;
  }
  const release = sharedStatus(foe).rootUntil!;
  expect(release).toBeGreaterThan(original);
  expect(release - state.clock.tick).toBe(ticksOf(settingNumber('f_stormward_root_s')));
  while (state.clock.tick < release) {
    expect(foe.pos).toEqual(caught);
    expect(jaws(), 'tick ' + state.clock.tick).toEqual([{ ...jaw, look: fused }]);
    step();
  }
  expect(foe.shown).not.toContain('root');
  expect(jaws()).toEqual([]);
  expect(foe.pos).not.toEqual(caught);
});
