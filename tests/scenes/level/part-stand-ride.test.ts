// THE WARLORD'S STANDARD AT HIS DEATH, ON THE REAL RIDE (T51; the lead's order of Dec 6, 2026, 12:48 AM MT:
// "keep the part listed with deadAt by the record of the frame on the step of the kill"). part-stand.test.ts
// holds the rule on records laid by hand; this file holds it on the records the rules write: the real loop
// with every real module into the Warlord's own fight (the recipe of part-under-boss-ride.test.ts), the
// integration bed's rider, to the step the Warlord is killed. THE TEST'S HAND, and nothing else: the
// knight's health is filled before each tick, and, from the first step a part of the Warlord's stands on
// the list in his fight, the Warlord's own health is held at the least a body can have (the bed's rider does
// not wear him down inside the ride's bound), so that the next hit the knight's own weapons land kills him
// by the real frame. On the step of the kill every part of his that stood on the
// list at the step before is read from the scene's own list: its item is there, dead since that tick, at the
// place the frame's record says. On every step before, a part's item says the word the state says
// (Enemy.stand). The ride proves something only if the kill was met with a part standing: the counts are
// asserted. No number of the game is typed: every tick, place and bound is the state's or the data's.
import { afterAll, describe, expect, it } from 'vitest';
import { ticksOf } from '../../../src/sim/contract/index';
import type { BossStage, Enemy, State } from '../../../src/sim/contract/index';
import { buildModules, createSim } from '../../../src/sim/index';
import { PART_FORM } from '../../../src/scenes/level/bodies';
import { bodyLook } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { lookFor, register, unregister } from '../../../src/world/index';
import { fightOf } from '../../sim/boss/role-helpers';
import { BED_SEEDS, EveryTickRider, data, start } from '../../sim/integration/bed';
import { copy } from './run';

/** This file's own time limit, in milliseconds: it rides the real loop through a boss's fight. */
const RIDE_MS = 240_000;
/** The least health a living body can have: the test's hand on the Warlord. No number of the game. */
const LEAST = Number.MIN_VALUE;
/** The stage of a fight that is fought (src/sim/contract/types.ts, BossStage). */
const FIGHT: BossStage = 'fight';

const laid: string[] = [];
afterAll(() => { for (const look of laid.splice(0)) unregister('enemy', look, PART_FORM); });

describe('the Warlord\'s standard at his death, on the real ride', () => {
  it('on the step the Warlord is killed, each part of his that stood the step before is listed dead since that tick at the place of the frame\'s record; before it, a living part\'s item says the state\'s word', () => {
    const where = fightOf('Warlord', false);
    const row = data.level(where.level);
    const seed = BED_SEEDS[0];
    const sim = createSim({ ...start, level: where.level, firstRun: false }, seed, 'computer', buildModules());
    const state: State = sim.state;
    state.fightsDone = row.fights.map((_, i) => i).filter((i) => i < where.fight);
    state.clock.wave = ticksOf(row.fights[where.fight]!.atS) - 1;
    const rider = new EveryTickRider(seed);
    const model = new SceneModel();
    const cap = 2 * ticksOf(row.lengthS);
    let steps = 0;
    let last = -1;
    let bossId = -1;
    let killedAt = -1;
    let kept = 0;
    let words = 0;
    let wordless = 0;
    let stood: Enemy[] = [];
    let stoodAtKill = 0;
    while (state.run.end === null && steps < cap && killedAt < 0) {
      state.rider.hp = state.rider.maxHp;
      if (stood.length > 0 && state.boss !== null && state.boss.stage === FIGHT) {
        const boss = state.enemies.find((e) => e.id === bossId && !e.gone);
        if (boss) boss.hp = Math.min(boss.hp, LEAST);
      }
      const events = sim.step(rider.inputs(state)).events;
      steps += 1;
      model.tick(state, events);
      if (state.clock.tick === last) continue;
      last = state.clock.tick;
      if (state.boss !== null) bossId = state.boss.enemyId;
      if (bossId < 0) continue;
      const parts = state.enemies.filter((e) => !e.gone && e.form === PART_FORM && e.owner === 'boss');
      // A painter of the test's own for the part's body where none answers: a dead body is listed only for a painter.
      for (const p of parts) {
        const look = bodyLook(p.body).id;
        if (lookFor('enemy', look, PART_FORM)) continue;
        register('enemy', look, PART_FORM, () => undefined);
        laid.push(look);
      }
      const list = copy(model.list(state, 0));
      for (const p of parts) {
        const item = list.find((it) => it.kind === 'enemy' && it.id === p.id && it.deadAt === undefined);
        if (!item) continue;
        expect(item.stand, `${where.level} Warlord, tick ${last}, part ${p.id}: the word`).toEqual(p.stand);
        if (p.stand !== undefined) words++;
        else wordless++;
      }
      const kill = state.departed.find((d) => d.enemyId === bossId && d.tick === last && d.credit);
      if (kill) {
        killedAt = last;
        stoodAtKill = stood.length;
        for (const p of stood) {
          const record = state.departed.find((d) => d.enemyId === p.id && d.tick === last);
          const what = `${where.level} Warlord, killed at tick ${last}, part ${p.id}`;
          expect(record, `${what}: the frame's record`).toBeDefined();
          const items = list.filter((it) => it.kind === 'enemy' && it.id === p.id);
          if (items.length === 0) continue;
          expect(items.map((it) => it.deadAt), what).toEqual([last]);
          expect({ x: items[0]!.x, y: items[0]!.y }, what).toEqual(record!.pos);
          expect(items[0]!.form, what).toBe(PART_FORM);
          kept++;
        }
      }
      stood = parts;
    }
    console.log(`${where.level} Warlord, seed ${seed}: ${steps} steps; killed at tick ${killedAt}; ${stoodAtKill} part(s) stood the step before, ${kept} kept dead in the window; a living part's item read ${words} times with a word, ${wordless} with none`);
    expect(killedAt, 'the ride met the kill').toBeGreaterThan(0);
    expect(kept, 'a part stood at the kill and was kept').toBeGreaterThan(0);
  }, RIDE_MS);
});
