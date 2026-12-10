// A STRAY COIN IS NEVER LAID OVER A PICKUP OF THE RULES OR A GEM (the lead's order of Dec 5, 2026, 3:14 PM MT: "a
// test that a stray coin is never laid over a pickup of the rules or a gem (it yields: drawn under them), so that a
// real coin is never hidden by a false one"; his word of 3:36 PM MT: "the scene lists the coin_stray item BEFORE
// the gems (after the hazards under bodies), so that it lies under gems, coins, pickups, chests and bodies ... your
// test stands as an expected fail until the scene hands the item").
//
// The order of a picture is the order of the scene's list (src/scenes/level/model.ts, l.2: "The list is in the
// order of drawing"); no painter can change it. So the test reads the scene's own list of a Camp Looter the RULES
// put into his Sprint burst (the bed of the Plunderer's own tests; `playOf(e).burstUntil`, src/sim/enemies/
// plunderer.ts), with a gem, a coin and a pickup of the rules lying behind him where his stray coins fall.
//
// TWO TESTS. The first is an EXPECTED FAIL until the scene lists the item: the day it does, it passes, vitest calls
// that a failure, and `it.fails` is made `it`. The second is the order itself: it holds for every coin_stray the
// list holds, which is none today (it says so by the first test alone); from that day on it bites.
import { describe, expect, it } from 'vitest';
import { playOf, plunderer } from '../../../src/sim/enemies/plunderer';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { num } from '../../../src/sim/enemies/reads';
import { STRAY_KIND } from '../../../src/world/effects/strays';
import { makeHandBed } from '../../sim/enemies/handbed';

const KICK = 'Back Kick, Plunderer';
const COIN_STRAY = 'coin_stray';
/** The kinds a stray coin must lie under: the things of the rules a rider fetches, and every body. */
const OVER_IT = ['gem', 'coin', 'pickup', 'chest', 'enemy', 'rider'] as const;
/** Ticks more than a burst needs to begin: a stand-in of this test, no number of the game. */
const TICKS_MOST = 240;

/** Every list of the scene from the tick the Looter's burst begins to its end, with real things of the rules behind him. */
function listsOfABurst(): { lists: (readonly DrawItem[])[]; sprinted: boolean } {
  const bed = makeHandBed([plunderer]);
  const { state } = bed;
  // the rider near behind him on the x axis: a fresh Looter with the rider that near bursts first (ENEMIES-behaviours.md l.488)
  const back = num(KICK, 'range_L') / 2;
  bed.rider({ x: -back, y: 0 });
  const e = bed.put('LA1', 'Camp Looter', 'regular', { x: 0, y: 0 });
  state.view.x = 0;
  state.view.y = 0;
  const model = new SceneModel();
  const lists: (readonly DrawItem[])[] = [];
  let sprinted = false;
  for (let i = 0; i < TICKS_MOST; i++) {
    bed.step(1);
    bed.rider({ x: e.pos.x - back, y: e.pos.y });
    const inBurst = state.clock.tick < playOf(e).burstUntil;
    if (sprinted && !inBurst) break;
    if (inBurst && !sprinted) {
      sprinted = true;
      // things of the rules on the ground behind him, where a stray coin falls (between him and the rider)
      const behind = (share: number): { x: number; y: number } => ({ x: e.pos.x - e.radius * share, y: e.pos.y });
      state.field.gems.push({ id: 900001, pos: behind(1.5), xp: 1, tier: 0 });
      state.field.coins.push({ id: 900002, pos: behind(2), gold: 1, line: 'coin' });
      state.field.gems.push({ id: 900003, pos: behind(2.5), xp: 1, tier: 0 });
    }
    state.view.x = e.pos.x;
    state.view.y = e.pos.y;
    model.tick(state, []);
    if (sprinted) lists.push(model.list(state, 0).map((it0) => ({ ...it0 })));
  }
  return { lists, sprinted };
}

const strays = (list: readonly DrawItem[]): number[] => list.flatMap((it0, i) => (it0.kind === STRAY_KIND && it0.look === COIN_STRAY ? [i] : []));
/** Every stray coin of a list is listed before the first thing it must lie under (true of a list that holds none). */
function everyStrayUnder(list: readonly Pick<DrawItem, 'kind' | 'look'>[]): boolean {
  const first = list.findIndex((it0) => (OVER_IT as readonly string[]).includes(it0.kind));
  return list.every((it0, i) => !(it0.kind === STRAY_KIND && it0.look === COIN_STRAY) || first < 0 || i < first);
}

describe('a stray coin and the things of the rules', () => {
  it('the bed is true: the rules put the Looter into his Sprint burst, and the scene lists the gems, the coin and his body on every tick of it', () => {
    const { lists, sprinted } = listsOfABurst();
    expect(sprinted).toBe(true);
    expect(lists.length).toBeGreaterThan(1);
    for (const list of lists) {
      expect(list.filter((it0) => it0.kind === 'gem')).toHaveLength(2);
      expect(list.filter((it0) => it0.kind === 'coin')).toHaveLength(1);
      expect(list.filter((it0) => it0.kind === 'enemy')).toHaveLength(1);
    }
  });
  it.fails('EXPECTED FAIL UNTIL THE SCENE HANDS IT (kit/REQUESTS.md, the burst look coin_stray): while a Camp Looter sprints in his burst a list of the scene holds a stray coin', () => {
    const { lists } = listsOfABurst();
    expect(lists.some((list) => strays(list).length > 0)).toBe(true);
  });
  it('THE CONTROL: the reading tells a right list from a wrong one: a stray coin before the gem is under it, one listed with the scene\'s effects after the bodies is over it', () => {
    const k = (kind: string, look = ''): Pick<DrawItem, 'kind' | 'look'> => ({ kind, look }) as Pick<DrawItem, 'kind' | 'look'>;
    expect(everyStrayUnder([k('ground'), k('hazard'), k(STRAY_KIND, COIN_STRAY), k('gem'), k('coin'), k('enemy'), k(STRAY_KIND, 'keg_blast')])).toBe(true);
    expect(everyStrayUnder([k('ground'), k('gem'), k('coin'), k('enemy'), k(STRAY_KIND, COIN_STRAY)])).toBe(false);
    expect(everyStrayUnder([k('ground'), k('gem'), k(STRAY_KIND, COIN_STRAY), k('enemy')])).toBe(false);
    expect(everyStrayUnder([k('ground'), k(STRAY_KIND, COIN_STRAY), k('enemy'), k(STRAY_KIND, COIN_STRAY)])).toBe(false);
  });
  it('no stray coin of any list lies over a gem, a coin, a pickup, a chest or a body: each is listed before the first of them (no list holds one before the scene hands it)', () => {
    const { lists } = listsOfABurst();
    expect(lists.length).toBeGreaterThan(1);
    for (const list of lists) expect(everyStrayUnder(list)).toBe(true);
  });
});
