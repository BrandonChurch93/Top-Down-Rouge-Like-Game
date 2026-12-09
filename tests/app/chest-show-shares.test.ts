// WHERE THE SHOW'S COUNT STANDS, AS THE LOOK'S DRAWER READS IT (the lead's order of Dec 6, 2026, 10:49 PM MT:
// "ui.chestShow gains the step inside the moment (today it gives part, locked, gold and no step), read by the
// drawer"; src/ui/chest-show-look.ts `ChestShowShares`: step, steps, place, count, sinceFlash, rays, steady).
//
// HOW IT IS HELD. A chest is dropped under the rider of a real ride of the app's core, as tests/app/chest-show/
// wiring.test.ts drops its own, and the ride is stepped as the page steps it. Beside the core the test rides
// the show's own player (src/app/chest-show/player.ts) from the step of the rules' event, one asking a step,
// and holds the core's word to it on every step. No length, no count and no step is typed: the steps are the
// player's, the flashes the schedule's (src/app/chest-show/index.ts `Show.flashes`), the count the chest's.
import { describe, expect, it, vi } from 'vitest';
import type { Core } from '../../src/app/core';
import { showData } from '../../src/app/chest-show/data';
import { chestShow } from '../../src/app/chest-show/index';
import { asked, begin } from '../../src/app/chest-show/player';
import type { Now, Player } from '../../src/app/chest-show/player';
import { buildModules } from '../../src/sim/index';
import type { ChestOverlay, Ctx, Modules, SimEvent, State } from '../../src/sim/index';
import { chestOf, spareGold } from '../../src/ui/binders/chest';
import type { ChestShowShares } from '../../src/ui/chest-show-look';
import { choiceAt, choiceValue, settingRow } from '../../src/ui/settings-rows';
import { handLimit, makeCore } from './helpers';

// A test of this file rides the app's core on the real rules: its own time limit, in ms, not vitest's (the lead's three rules of Dec 5, 2026).
const RIDES_REAL_LOOP_MS = 240_000;
vi.setConfig({ testTimeout: RIDES_REAL_LOOP_MS });

const DATA = showData();
const FIRST = 1;

/** One chest more, asked for by a test: dropped under the rider on the next step of the rules, once. */
interface Again { asked: boolean }

/** The rules of the game with a chest dropped under the rider at the first tick, and one more on the step a test asks for it. */
function modulesOf(source: 'elite' | 'war', again?: Again): () => Modules {
  return () => {
    const base = buildModules();
    return {
      ...base,
      enemies: {
        ...base.enemies,
        init() {},
        move(state: State, ctx: Ctx) {
          const more = again?.asked === true;
          if (more) again.asked = false;
          if (state.clock.tick === FIRST || more) ctx.modules.chests.drop(state, ctx, { ...state.rider.pos }, source);
        },
      },
    };
  };
}

/** The keys the drawer reads of the app's word, by its own type. */
const KEYS = ['part', 'step', 'steps', 'place', 'count', 'sinceFlash', 'rays', 'steady'] as const satisfies readonly (keyof ChestShowShares)[];
type Shares = Pick<ChestShowShares, (typeof KEYS)[number]>;
/** What the app gives the drawer on a step: those keys of ui.chestShow, each as it stands (a key not given is told as not given). */
function given(core: Core): Record<string, unknown> | null {
  const word = (core.ui() as { chestShow?: Record<string, unknown> | null }).chestShow ?? null;
  return word === null ? null : Object.fromEntries(KEYS.map((key) => [key, key in word ? word[key] : 'NOT GIVEN']));
}

interface Ride { core: Core; step(): SimEvent[] }
function ride(source: 'elite' | 'war', set?: (core: Core) => void, again?: Again): Ride {
  const core = makeCore(undefined, undefined, modulesOf(source, again));
  set?.(core);
  const events: SimEvent[][] = [];
  core.onStep = (_state, now) => { events.push([...now]); };
  core.act('menu.title.ride');
  return { core, step() { const before = events.length; core.step(); return events.length > before ? events[events.length - 1]! : []; } };
}
function until(r: Ride, type: SimEvent['type']): void {
  for (let n = 0; n < handLimit(); n++) if (r.step().some((e) => e.type === type)) return;
  throw new Error(`No ${type} in ${handLimit()} steps`);
}
const chest = (core: Core): ChestOverlay => chestOf(core.state()!)!;
/** The player's own control that takes what the chest gave (src/data/ui/controls.json). */
const COLLECT = 'run.chest.collect';
/** The chest that stands open is collected by the player's control, on the first step the app takes the press. */
function collect(r: Ride): void {
  for (let n = 0; n < handLimit(); n++) {
    const took = r.core.act(COLLECT) === 'input';
    r.step();
    if (took) return;
  }
  throw new Error(`Collect was not taken in ${handLimit()} steps`);
}
/** Flashing as it stands: true for the row's first word alone. */
function flashing(core: Core): boolean {
  const row = settingRow('flashing');
  return row !== null && row.kind === 'choice' && choiceAt(row, core.flashing()) === 0;
}
/** The words Flashing can be set to that are not its first: the calm ones. */
function calmFlashing(): string[] {
  const row = settingRow('flashing');
  if (row === null || row.kind !== 'choice') throw new Error('Flashing is no row of choices');
  return row.choices.map((choice) => String(choiceValue(choice))).slice(FIRST);
}
/** The show's own player, begun as the app is told to begin it: on the state of the step of the event. */
function mirror(core: Core): Player {
  const overlay = chest(core);
  const whole = core.state()!.field.chests.find((c) => c.id === overlay.chestId)!.baseGold + spareGold(overlay);
  return begin({
    places: overlay.count, ready: overlay.choices.length > 0, chosen: 'none', gold: whole,
    quickChests: overlay.stage !== 'reveal', reduceMotion: core.options().reduceMotion, flashing: flashing(core),
  }, DATA);
}
/** What the drawer is to read of a step of the player: the moment's own step and length, the schedule's flashes, the chest's count. */
function shares(now: Now, player: Player): Shares {
  const { name, place, step, steps } = now.moment!;
  // The schedule's newest flash at or before this step; none: null.
  const before = chestShow(player.ask, DATA).flashes.filter((at) => at <= now.step);
  return {
    part: name, step, steps, place: name === 'lock' ? place : null, count: player.ask.places,
    sinceFlash: before.length === 0 ? null : now.step - Math.max(...before), rays: now.rays, steady: player.ask.reduceMotion,
  };
}

/** The part ridden to its end beside the player; every step's word of the core, and what the player says of it. */
function along(r: Ride): { told: (Record<string, unknown> | null)[]; said: Shares[]; nows: Now[] } {
  let player = mirror(r.core);
  const told: (Record<string, unknown> | null)[] = [];
  const said: Shares[] = [];
  const nows: Now[] = [];
  for (let n = 0; n < handLimit(); n++) {
    if (n > 0) r.step();
    const answer = asked(player, DATA);
    if (answer.now.end !== null) return { told, said, nows };
    told.push(given(r.core));
    said.push(shares(answer.now, player));
    nows.push(answer.now);
    player = answer.player;
  }
  throw new Error('The part did not end');
}

describe('the show\'s count as the look\'s drawer reads it (ui.chestShow: step, steps, place, count, sinceFlash, rays, steady)', () => {
  for (const source of ['elite', 'war'] as const) {
    it(`a plain chest (${source}): every step of the show gives the moment's own step and length, the place that locks, the chest's count, the steps since the schedule's newest flash, the rays and no stillness`, () => {
      const r = ride(source);
      until(r, 'chestOpened');
      const { told, said, nows } = along(r);
      expect(told).toEqual(said);
      // The ride is the one the test means: it moved through locks, a flash stood on a lock's first step, and the count is the chest's.
      expect(said.some((at) => at.part === 'lock' && at.sinceFlash === 0 && at.step === 0)).toBe(true);
      expect(said.every((at) => at.count === chest(r.core).count && !at.steady)).toBe(true);
      // A step inside its moment: from nothing to under the moment's length, one more each step of a moment.
      for (const at of said) expect(at.step).toBeLessThan(at.steps);
      said.forEach((at, n) => { if (n > 0 && nows[n]!.moment!.step > 0) expect(at.step).toBe(said[n - FIRST]!.step + FIRST); });
      // The flash: nothing before the first lock; 0 on each step the schedule lights, one more each step after it.
      nows.forEach((now, n) => { expect(said[n]!.sinceFlash === 0, `a flash on step ${now.step}`).toBe(now.flash); });
      expect(said.findIndex((at) => at.sinceFlash !== null)).toBe(said.findIndex((at) => at.part === 'lock'));
    });
  }

  it('a second chest of the same ride: its show is counted from its own first step, no step and no flash of the first chest left in it', () => {
    const again: Again = { asked: false };
    const r = ride('elite', undefined, again);
    until(r, 'chestOpened');
    const first = along(r);
    expect(first.told).toEqual(first.said);
    const opened = chest(r.core).chestId;
    collect(r);
    expect(chestOf(r.core.state()!)).toBeNull();
    expect(given(r.core)).toBeNull();
    // The second chest, under the rider as the first was.
    again.asked = true;
    until(r, 'chestOpened');
    expect(chest(r.core).chestId).not.toBe(opened);
    const second = along(r);
    expect(second.told).toEqual(second.said);
    // The ride is the one the test means: the second show moved through its locks, from its own beginning.
    const [start] = second.said;
    expect(start).toBeDefined();
    expect(start!.step).toBe(first.said[0]!.step);
    expect(start!.sinceFlash).toBeNull();
    expect(second.said.some((at) => at.part === 'lock' && at.sinceFlash === 0 && at.step === 0)).toBe(true);
    expect(second.said.findIndex((at) => at.sinceFlash !== null)).toBe(second.said.findIndex((at) => at.part === 'lock'));
    expect(second.said.every((at) => at.count === chest(r.core).count && !at.steady)).toBe(true);
  });

  it('with Flashing calm no flash is named on any step, whatever the chest', () => {
    for (const word of calmFlashing()) {
      const r = ride('war', (core) => core.store.setSetting('flashing', word));
      until(r, 'chestOpened');
      const { told, said } = along(r);
      expect(told, `Flashing ${word}`).toEqual(said);
      expect(said.some((at) => at.part === 'lock'), `Flashing ${word}: the show moved`).toBe(true);
      expect(said.every((at) => at.sinceFlash === null && !at.rays), `Flashing ${word}`).toBe(true);
    }
  });

  it('under Reduce Motion the calm frame says it stands still, on every step of it', () => {
    const r = ride('elite', (core) => core.setReduceMotion('on'));
    until(r, 'chestOpened');
    const { told, said } = along(r);
    expect(told).toEqual(said);
    expect(said.length).toBeGreaterThan(0);
    expect(said.every((at) => at.part === 'calm' && at.steady && at.place === null && at.sinceFlash === null)).toBe(true);
  });
});
