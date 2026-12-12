// A DEAD BOSS'S TOLD ATTACK IS NOT LISTED ON (row O2706; the lead's sc176 of Dec 10, 2026, 10:13 AM MT: "the
// band of a told attack is gone by the first death key of its boss").
// THE FAULT AS SEEN (the giants' painter's eye on one clip, STATED): the dead Powder Badger's warning band
// stays on the floor through his whole death and goes on filling. THE READING SENT WITH THE ROW (not
// measured): model.ts keeps a shape that left the rules' list a short time (keptAfter), and at a boss's
// death the world stands on that tick.
// WHAT THIS FILE MEASURES on the stored ride of the row, by the real rules and the scene's model, typed
// nowhere: the step of the boss's death is the first step state.boss is null after it was not; the
// hazards of his are those of owner `boss` the rules held on the step before.
//  1. From the step of his death on, no hazard of his is listed, at no step, while the world stands and after.
//  2. From that step on the scene lists no hazard the rules do not hold at that step: none is kept.
//  3. A band that IS listed while he dies is another's: a hazard the rules bear after his death, not of
//     owner `boss`. (On the main of Dec 10, 2026 it is the Crow Sweep of src/sim/enemies/crow.ts, born on
//     the tick after his death: the rules' own, a danger that hurts, so the scene shows it. Whether a
//     level's event may begin while a boss dies is the rules' to say; the day it may not, 3 holds on nothing.)
// Followed to the end of the first hazard born after his death, or of the ride.
// THE TEST'S HAND, and nothing else (the recipe of part-stand-ride.test.ts): before a step of his fight,
// while a hazard of his own stood on the rules' list at the step before, his health is held at the least a
// body can have, so the ride's next blow kills him by the real frame in a tell of his own; where none of
// his stands, it is given back as the rules left it. WHY (the landing builder's mail of Dec 12, 2026,
// 4:58 AM MT): the bed was asked of the stored ride, a boss who happens to die in a tell of his own. A ride
// stored anew by the rules need not have one: the file stood red at its bed on the join of the eighth
// round, and the scene was not read at all. From the hand's first step on the ride is the test's own and
// no stored one; its taps are still the file's.
// A HOLDING TEST: green on the scene as it stands; it holds the scene to the finder's rule.
import { describe, expect, it } from 'vitest';
import type { BossStage } from '../../../src/sim/contract/index';
import { SceneModel } from '../../../src/scenes/level/model';
import { storedRide } from './stored-ride';

const RIDE = 'replays/la1-5-all-seed-0.json';
/** A test of this file rides a stored ride to its boss's death: its own limit, in milliseconds. */
const RIDE_MS = 600_000;
/** The least health a living body can have: the test's hand on the boss. No number of the game. */
const LEAST = Number.MIN_VALUE;
/** The stage of a fight that is fought (src/sim/contract/types.ts, BossStage). */
const FIGHT: BossStage = 'fight';

describe('a dead boss and the bands on the floor', () => {
  it('lists no hazard of a dead boss, keeps none the rules have dropped, and shows another body\'s band alone', { timeout: RIDE_MS }, () => {
    const { file, sim, inputsAt } = storedRide(RIDE);
    const model = new SceneModel();
    let had = false;
    let dead = -1;
    let his = new Set<number>();
    let before = new Set<number>();
    let follow = -1;
    let steps = 0;
    let own: number | null = null;
    let hand = 0;
    const ofHisListed: string[] = [];
    const keptListed: string[] = [];
    const hisBornAfter: string[] = [];
    for (let step = 0; step < file.steps; step++) {
      // The test's hand: his health at the least while a hazard of his stands, given back where none does.
      const boss = sim.state.boss;
      const body = boss ? sim.state.enemies.find((e) => e.id === boss.enemyId && !e.gone) : undefined;
      if (dead < 0 && boss && body) {
        if (boss.stage === FIGHT && before.size > 0) {
          if (own === null) own = body.hp;
          body.hp = Math.min(body.hp, LEAST);
          hand++;
        } else if (own !== null) {
          body.hp = own;
          own = null;
        }
      }
      const report = sim.step(inputsAt(sim.state.run.gateTick));
      model.tick(sim.state, report.events);
      const s = sim.state;
      const alive = s.boss !== null && s.boss !== undefined;
      if (alive) had = true;
      if (had && !alive && dead < 0) { dead = step; his = before; }
      if (dead < 0) {
        before = new Set(s.hazards.filter((h) => h.owner === 'boss').map((h) => h.id));
        continue;
      }
      steps++;
      const held = new Set(s.hazards.map((h) => h.id));
      for (const it of model.list(s, 0)) {
        if (it.kind !== 'hazard') continue;
        if (his.has(it.id)) ofHisListed.push(`step ${step}: hazard ${it.id}`);
        if (!held.has(it.id)) keptListed.push(`step ${step}: hazard ${it.id}`);
      }
      for (const h of s.hazards) {
        if (his.has(h.id)) continue;
        if (follow < 0) follow = h.id;
        if (h.owner === 'boss') hisBornAfter.push(`step ${step}: hazard ${h.id} (${h.attack})`);
      }
      if (follow >= 0 && !held.has(follow)) break;
    }
    console.log(`${RIDE}: the hand held his health on ${hand} step(s); he died at step ${dead} with ${his.size} hazard(s) of his own held the step before; ${steps} step(s) followed`);
    // The bed: the ride has a boss, he dies in a tell of his own, and the steps after are followed.
    expect(dead).toBeGreaterThan(0);
    expect(his.size).toBeGreaterThan(0);
    expect(steps).toBeGreaterThan(0);
    expect(ofHisListed).toEqual([]);
    expect(keptListed).toEqual([]);
    expect(hisBornAfter).toEqual([]);
  });
});
