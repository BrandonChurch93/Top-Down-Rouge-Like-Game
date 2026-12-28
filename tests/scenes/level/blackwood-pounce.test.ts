import { expect, it } from 'vitest';
import { levels } from '../../../src/data';
import { asWorldItem, type DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, ticksOf } from '../../../src/sim';
import type { LevelId } from '../../../src/sim';
import { bossOwn } from '../../../src/sim/boss';
import { FLAG } from '../../../src/world';
import { bigMomentOf, bigPoseAt } from '../../../src/world/bodies/big/big';
import { flankerGiantBody, GIANT_WOLF_PART } from '../../../src/world/bodies/big/flanker';
import { kitOfLand } from '../../../src/world/bodies/big/plan';
import { BED_SEEDS, EveryTickRider, start } from '../../sim/integration/bed';

const RIDE_MS = 240_000;

// Both giants play the same attack. Only the wolf has separate painted impacts.
it.each([
  ['LA2', 'Giant Dire Wolf', GIANT_WOLF_PART],
  ['LA1', 'Giant Gargoyle Hound', undefined],
] as const)('%s: %s shows its own impacts through a real Pounce Chain', (code, name, part) => {
  const giant = flankerGiantBody(part);
  const land = levels.find(l => l.code === code)!;
  const row = land.levels.find(l => l.fights.some(f => f.cardName === name))!;
  const level = `${code}.${row.level}` as LevelId;
  const { pounce } = kitOfLand(land.number).giant;
  const seed = BED_SEEDS[0];
  const sim = createSim({ ...start, level, firstRun: false }, seed, 'computer', buildModules());
  const rider = new EveryTickRider(seed);
  const model = new SceneModel();
  const { state } = sim;
  const impacts = new Map<number, string>();
  const cap = 2 * ticksOf(sim.data.level(level).lengthS);
  const struck = new Set<DrawItem>();
  let reused = false;
  for (let step = 0; step < cap && !state.run.end; step++) {
    const events = sim.step(rider.inputs(state)).events;
    if (!state.boss) continue;
    model.tick(state, events);
    const own = bossOwn(state.boss);
    if (own.attack !== 'pounce') continue;
    const items = model.list(state, 0);
    const body = items.find(o => o.kind === 'enemy' && o.look === giant.id && o.id === state.boss!.enemyId);
    for (const o of items) {
      if (part && o === body && o.state === 'strike') continue;
      if (struck.has(o)) reused = true;
      if (o.run !== undefined) throw new Error(`lane leaked to ${o.kind} ${o.look} ${o.state}`);
    }
    if (!body) continue;
    const item = asWorldItem(body);
    const moment = bigMomentOf(item, FLAG.open, FLAG.stunned);
    if (item.state === 'strike' && !impacts.has(own.run)) {
      struck.add(body);
      const pose = bigPoseAt(giant.clips, moment, state.clock.tick);
      impacts.set(own.run, pose.frame);
    }
    if (impacts.size === pounce.lanes && item.state === 'recovery') break;
  }
  expect([...impacts]).toEqual(Array.from({ length: pounce.lanes }, (_, i) => [i, `pounce-strike-${part ? i + 1 : 1}`]));
  if (part) expect(reused).toBe(true);
}, RIDE_MS);
