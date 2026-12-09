// LAND 5, a difference of the build from the contract's word: THE SPIKE CLUSTER OF ICE-SPIKE BOX-IN SAYS WHAT IT IS.
//
// The plan: game-plan/boss-cards/LA5-frostpeak-pass.md l.79 to l.85, Ice-Spike Box-In, the signature of the
// Icebound Mortarman: his shells leave clusters of ice spikes that stand as solids. The contract (src/sim/
// contract/types.ts, T49, the lead's yes of Dec 5, 2026, 11:11 AM MT: "ONE optional word on Barrier saying
// WHAT it is"; BARRIER_WHATS): "'cluster', the Bombardier's land's spikes (bombardier-la5)"; "A new thing a
// module raises gets its word here first"; the scene hands the word on as the item's `what`, for the painters.
//
// The build: src/sim/boss/bombardier-la5.ts raises its cluster with no `what`, so the scene is told a barrier
// and not which (the elites' builder's line to this team of Dec 9, 2026, 4:00 PM MT, read on main 988badfc;
// Land 2's stake has the same gap, their D5). THE CURE IS THE LAND 5 TEAM'S OWN (src/sim/boss/
// bombardier-la5.ts, by the lead's ld5b of Dec 9, 2:01 PM MT), after the merge of round B.
//
// CARRIED AS AN EXPECTED FAIL (the lead's rule R47, his mail ld5a of Dec 9, 2026, 3:42 PM MT), with its row
// in tests/tools/skips.list.ts. It fails for its own reason: it asserts what the contract's word asks.
// TO LIFT IT: write `it` for `it.fails`, take EXPECTED FAIL and its brackets out of the name, and take its
// row out of the kept list; once the cure holds, vitest reds the expected fail until that is done.
//
// The ride: the land's own level where the Mortarman first stands in the order of fights, on the real loop,
// from his warning to the fall of his ring. No number of the game is typed.
import { describe, expect, it } from 'vitest';
import type { LevelId } from '../../../src/sim/contract/index';
import { enemyById } from '../../../src/sim/index';
import { RIDE_LIMIT_MS, landData, rideLevel } from './ride';

/** The land's place in the order of the lands, not a number of the game's balance. */
const LAND = 5;
const BOSS = 'Icebound Mortarman';
/** The contract's word for the Bombardier's land's spikes. */
const WORD = 'cluster';

/** The first level of the land whose order of fights holds this body. */
function levelOf(name: string): LevelId {
  const land = landData.tables.levels.find((l) => l.number === LAND);
  if (!land) throw new Error(`The data holds no land ${LAND}`);
  for (const l of land.levels) if (JSON.stringify(l.fights).includes(`"${name}"`)) return `LA${LAND}.${l.level}` as LevelId;
  throw new Error(`No level of land ${LAND} holds a fight named ${name}`);
}

describe('Land 5: the spike cluster of Ice-Spike Box-In says what it is (the contract\'s T49, BARRIER_WHATS; boss-cards/LA5-frostpeak-pass.md l.79)', () => {
  it.fails('EXPECTED FAIL D4 (the contract\'s T49, src/sim/contract/types.ts BARRIER_WHATS; game-plan/boss-cards/LA5-frostpeak-pass.md l.79; the cure is the Land 5 team\'s, lords_builder): every solid the Mortarman raises in his ring carries the word cluster', { timeout: RIDE_LIMIT_MS }, () => {
    const whats = new Map<number, string | undefined>();
    let fight: number | null = null;
    rideLevel(levelOf(BOSS), (state, events) => {
      for (const ev of events) {
        if (ev.type === 'bossWarning' && ev.card === BOSS && fight === null) fight = ev.fight;
        else if (ev.type === 'ringFell' && ev.fight === fight) return true;
      }
      if (fight === null) return false;
      for (const b of state.field.barriers ?? []) {
        if (b.owner === 'boss' && b.ownerId !== undefined && enemyById(state, b.ownerId)?.owner === 'boss') whats.set(b.id, b.what);
      }
      return false;
    });
    expect(fight, `the ride met the ${BOSS}`).not.toBeNull();
    expect(whats.size, 'the ride saw him raise a solid').toBeGreaterThan(0);
    expect([...whats.values()]).toEqual([...whats.values()].map(() => WORD));
  });
});
