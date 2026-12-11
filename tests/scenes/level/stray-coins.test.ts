// THE CAMP LOOTER'S STRAY COINS ON THE SCENE'S LIST (kit/REQUESTS.md R162: "The scene lists a burst of the look
// `coin_stray`"; src/scenes/level/stray-coins.ts). What the item says is the effects' painter's
// (src/world/effects/strays.ts, StrayItem: x, y the Looter's ground point at the drop, kept; size his body
// radius; angle his way at the drop; t the share of its life spent); when a coin drops and how long it is listed
// are his counts (src/world/effects/index.ts, strayCoinDropTicks and strayCoinLifeTicks), read here and never
// typed. The burst is the rules' own (src/sim/enemies/plunderer.ts, playOf: `burstUntil`), read by the scene by
// name with the enemies' builder's yes of Dec 10, 2026, 10:33 PM MT: the first test holds both names against
// playOf. The bed is that of tests/world/effects/strays-order.test.ts, which holds the order for the painter.
// NO STAND-IN: the scene lists a coin where a painter is named for the look and none where no painter is (as the
// Dead Fuse's pop, src/scenes/level/dead-fuse.ts); the ride names one of this test's own, and the last test none.
import { afterEach, describe, expect, it } from 'vitest';
import { playOf, plunderer } from '../../../src/sim/enemies/plunderer';
import { num } from '../../../src/sim/enemies/reads';
import type { Enemy } from '../../../src/sim/contract/index';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { LOOTER_BAG, LOOTER_BURST_UNTIL, STRAY_COIN_KIND, STRAY_COIN_LOOK, StrayCoins, burstLeft } from '../../../src/scenes/level/stray-coins';
import { strayCoinDropTicks, strayCoinLifeTicks } from '../../../src/world/effects/index';
import { STRAY_KIND, STRAY_LOOKS } from '../../../src/world/effects/strays';
import { ANY, register, unregister } from '../../../src/world/index';
import { makeHandBed } from '../../sim/enemies/handbed';
import { copy } from './run';

const KICK = 'Back Kick, Plunderer';
/** Ticks more than a burst and a coin's life need: a stand-in of this test, no number of the game. */
const TICKS_MOST = 600;
/** The kinds a stray coin lies under (the lead's word of Dec 5, 2026, 3:36 PM MT). */
const OVER_IT = ['gem', 'coin', 'pickup', 'chest', 'enemy', 'rider'];

interface Step { k: number; tick: number; x: number; y: number; way: number; radius: number; left: number; same: boolean; list: DrawItem[] }

let named = false;
afterEach(() => {
  if (named) unregister(STRAY_COIN_KIND, STRAY_COIN_LOOK, ANY);
  named = false;
});

const isStray = (it0: DrawItem): boolean => it0.kind === STRAY_COIN_KIND && it0.look === STRAY_COIN_LOOK;

/** A Camp Looter the rules put into his Sprint burst: every tick from the burst's first to the tick the first burst's coins are listed no more. `k` counts the first burst's ticks from 0 and is -1 after it. */
function ride(painted = true): { steps: Step[]; coins: number[] } {
  if (painted) { register(STRAY_COIN_KIND, STRAY_COIN_LOOK, ANY, () => {}); named = true; }
  const bed = makeHandBed([plunderer]);
  const { state } = bed;
  const back = num(KICK, 'range_L') / 2;
  bed.rider({ x: -back, y: 0 });
  const e = bed.put('LA1', 'Camp Looter', 'regular', { x: 0, y: 0 });
  const model = new SceneModel();
  const steps: Step[] = [];
  const coins: number[] = [];
  let k = -1;
  let over = false;
  for (let i = 0; i < TICKS_MOST; i++) {
    bed.step(1);
    bed.rider({ x: e.pos.x - back, y: e.pos.y });
    const tick = state.clock.tick;
    const inBurst = tick < playOf(e).burstUntil;
    if (k >= 0 && !inBurst) over = true;
    if (!over && inBurst) {
      k++;
      if (k === 0) {
        // things of the rules behind him, where a stray coin falls
        state.field.gems.push({ id: 900001, pos: { x: e.pos.x - e.radius * 2, y: e.pos.y }, xp: 1, tier: 0 });
        state.field.coins.push({ id: 900002, pos: { x: e.pos.x - e.radius * 3, y: e.pos.y }, gold: 1, line: 'coin' });
      }
    }
    state.view.x = e.pos.x;
    state.view.y = e.pos.y;
    model.tick(state, []);
    if (k < 0) continue;
    const list = copy(model.list(state, 0));
    if (!over) for (const it0 of list) if (isStray(it0) && !coins.includes(it0.id)) coins.push(it0.id);
    steps.push({
      k: over ? -1 : k, tick, x: e.pos.x, y: e.pos.y, way: Math.atan2(e.vel.y, e.vel.x), radius: e.radius, left: burstLeft(e, tick),
      same: e.ai[LOOTER_BAG] === playOf(e) && LOOTER_BURST_UNTIL in playOf(e), list,
    });
    if (over && !list.some((it0) => coins.includes(it0.id) && isStray(it0)) && (painted || steps.length > strayCoinLifeTicks() * 2)) break;
  }
  return { steps, coins };
}

/** A body as the keeper of the drops reads it: its id, whether it is gone, its velocity, its bag. */
function body(id: number, until: number | null): Enemy {
  return { id, gone: false, vel: { x: 1, y: 0 }, ai: until === null ? {} : { [LOOTER_BAG]: { [LOOTER_BURST_UNTIL]: until } } } as unknown as Enemy;
}
const untilOf = (e: Enemy): number => (e.ai[LOOTER_BAG] as { [name: string]: number })[LOOTER_BURST_UNTIL]!;
const setUntil = (e: Enemy, until: number): void => { (e.ai[LOOTER_BAG] as { [name: string]: number })[LOOTER_BURST_UNTIL] = until; };

describe('the Camp Looter\'s stray coins', () => {
  it('THE NAMES: the scene\'s bag and number are the rules\' own (playOf), the scene reads the burst as the rules do, and the kind and the look are the painter\'s', () => {
    const { steps } = ride();
    const inBurst = steps.filter((s) => s.k >= 0);
    expect(inBurst.length).toBeGreaterThan(1);
    for (const s of steps) expect(s.same, `tick ${s.tick}`).toBe(true);
    for (const s of inBurst) expect(s.left, `tick ${s.tick}`).toBeGreaterThan(0);
    expect(steps[steps.length - 1]!.k).toBe(-1);
    expect(STRAY_COIN_KIND).toBe(STRAY_KIND);
    expect([...STRAY_LOOKS]).toContain(STRAY_COIN_LOOK);
  });
  it('a burst drops as many coins as the painter counts, each first listed on the tick of the burst he names (0 its first)', () => {
    const { steps, coins } = ride();
    const drops = strayCoinDropTicks();
    expect(coins).toHaveLength(drops.length);
    const first = coins.map((id) => steps.find((s) => s.list.some((it0) => isStray(it0) && it0.id === id))!.k);
    expect(first).toEqual(drops);
  });
  it('a coin says the Looter\'s ground point, his radius and his way at the drop, keeps them, and is listed the painter\'s count of ticks with its share rising below one', () => {
    const { steps, coins } = ride();
    expect(coins.length).toBeGreaterThan(0);
    const life = strayCoinLifeTicks();
    for (const id of coins) {
      const at = steps.filter((s) => s.list.some((it0) => isStray(it0) && it0.id === id));
      const items = at.map((s) => s.list.find((it0) => isStray(it0) && it0.id === id)!);
      const drop = at[0]!;
      expect(items).toHaveLength(life);
      expect(at[at.length - 1]!.tick - drop.tick).toBe(life - 1);
      for (const it0 of items) {
        expect([it0.x, it0.y, it0.size]).toEqual([drop.x, drop.y, drop.radius]);
        expect(it0.angle).toBeCloseTo(drop.way, 9);
      }
      expect(items[0]!.t).toBe(0);
      for (let n = 1; n < items.length; n++) expect(items[n]!.t).toBeGreaterThan(items[n - 1]!.t);
      expect(items[items.length - 1]!.t).toBeLessThan(1);
    }
  });
  it('every stray coin is listed before the first gem, coin, pickup, chest or body', () => {
    const { steps } = ride();
    let seen = 0;
    for (const s of steps) {
      const first = s.list.findIndex((it0) => OVER_IT.includes(it0.kind));
      expect(first).toBeGreaterThanOrEqual(0);
      s.list.forEach((it0, i) => {
        if (!isStray(it0)) return;
        seen++;
        expect(i, `tick ${s.tick}`).toBeLessThan(first);
      });
    }
    expect(seen).toBeGreaterThan(0);
  });
  it('NO STAND-IN: with no painter named for the look the same ride lists no stray coin on any tick', () => {
    const { steps, coins } = ride(false);
    expect(steps.filter((s) => s.k >= 0).length).toBeGreaterThan(1);
    expect(coins).toHaveLength(0);
    for (const s of steps) expect(s.list.some(isStray), `tick ${s.tick}`).toBe(false);
  });
  it('THE KEEPER OF THE DROPS: a freeze, which adds one a tick to a running burst, drops nothing while it lasts and begins no burst; a rest and a new burst drop anew; a body with no bag or gone drops none', () => {
    const drops = strayCoinDropTicks();
    // a burst of this test's own length: one tick past the painter's last drop, and a freeze as long
    const long = drops[drops.length - 1]! + 2;
    const keeper = new StrayCoins();
    const looter = body(1, 0);
    const bare = body(2, null);
    const left = body(3, 0);
    left.gone = true;
    const all = [looter, bare, left];
    const dropped: { id: number; tick: number }[] = [];
    let tick = 1;
    const step = (): void => { keeper.tick(all, tick, (e) => dropped.push({ id: e.id, tick })); tick++; };
    step();
    expect(dropped).toHaveLength(0);
    // the first burst, frozen after its first tick
    setUntil(looter, tick + long);
    setUntil(left, tick + long);
    const began = tick;
    step();
    const before = dropped.length;
    for (let n = 0; n < long; n++) { setUntil(looter, untilOf(looter) + 1); step(); }
    expect(dropped).toHaveLength(before);
    while (tick < untilOf(looter)) step();
    expect(dropped.map((d) => d.id)).toEqual(drops.map(() => looter.id));
    expect(dropped.map((d) => d.tick - began)).toEqual(drops.map((d) => (d === 0 ? 0 : d + long)));
    // a rest, then a second burst
    step();
    step();
    setUntil(looter, tick + long);
    const again = tick;
    while (tick < untilOf(looter)) step();
    expect(dropped.slice(drops.length).map((d) => d.tick - again)).toEqual(drops);
  });
});
