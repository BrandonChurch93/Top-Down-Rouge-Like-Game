import { expect, it } from 'vitest';
import { makeFixture, STEER_GRID } from '../../../../src/sim/contract/index';
import { buildModules } from '../../../../src/sim/index';
import { idByName } from './bed';

it('goes around the Lance ridge before locking Horn-Toss on the sheltered rider', () => {
  const { state, ctx, modules } = makeFixture({ modules: buildModules(), start: { level: 'LA4.4' } });
  const guard = modules.enemies.spawn(state, ctx, {
    body: idByName('Obsidian Scarab-Guard').id, form: 'namedElite', pos: { x: -3.55, y: 0 },
    hpMult: 1, hp: null, slot: -1,
  });
  const rider = state.rider;
  const hp = rider.hp;
  let lance = Infinity;
  let toss = Infinity;
  let sheltered = false;
  for (let i = 0; i < ctx.ticks(5); i++) {
    state.clock.tick++;
    // Sidestep the charge, round its endpoint, then return behind the bracket.
    const age = i - lance;
    rider.steer.x = i > toss || (age >= 18 && rider.pos.x < 2.7) ? STEER_GRID : 0;
    rider.steer.y = age >= 0 && age < 18 ? STEER_GRID : age > 65 && rider.pos.y > .15 ? -STEER_GRID : 0;
    modules.rider.move(state, ctx);
    modules.enemies.move(state, ctx);
    modules.rider.takeHits(state, ctx);
    modules.enemies.cleanUp(state, ctx);
    modules.field.cleanUp(state, ctx);
    const act = guard.act;
    if (act?.state === 'tell' && act.card.startsWith('Obsidian Lance')) lance = Math.min(lance, i);
    const crest = state.field.barriers?.find(b => b.what === 'ridge')?.shape;
    if (crest?.kind === 'capsule' && guard.pos.x < crest.x && rider.pos.x > crest.x && Math.abs(rider.pos.y) < crest.hy)
      sheltered = true;
    if (!act?.card.startsWith('Horn-Toss')) continue;
    if (act.state === 'tell' && toss === Infinity) {
      // The old lock was one tick before the solid rose, straight through it.
      expect(sheltered).toBe(true);
      if (crest?.kind !== 'capsule') throw Error('expected the original ridge still standing');
      expect(guard.pos.x).toBeGreaterThan(crest.x + crest.r);
      toss = i;
    }
    if (act.state === 'strike') {
      expect(i - toss).toBe(ctx.ticks(.9));
      expect(rider.hp).toBe(hp);
      return;
    }
  }
  throw Error('expected Horn-Toss to resume on clear floor');
});
