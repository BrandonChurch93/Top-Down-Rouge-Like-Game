import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import { partnerRelic } from '../../../src/sim/cards/pool';
import { sharedStatus } from '../../../src/sim/contract/index';
import { bodyId } from '../../../src/sim/enemies/index';
import { weaponLines } from '../../../src/world/effects/index';
import { MAW_FRAME, SNARE_LOOK, SNARES } from '../../../src/world/effects/snares';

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
