// THE SHOW'S WORDS, AS THE APP HANDS THEM ON (kit/addenda/030; the lead's ruling of Dec 7, 2026, 6:27 PM MT:
// "ONE sha over a015b1f7, tests alone in your folders, red first where a word of your player is read wrong
// (step, steps, place, count, sinceFlash, rays, steady)"). The apps' builder gives the look's drawer those
// seven beside the part on `ui.chestShow` (src/app/core.ts, `showAsk`), "each your player's own word".
//
// HOW IT IS HELD. A chest is dropped under the rider of a real ride of the app's core, as ./wiring.test.ts
// drops its own, and the ride is stepped as the page steps it. Beside the core the test rides the show's own
// player (src/app/chest-show/player.ts), told of the settings as the rules hold them before each step, and
// holds the app's eight words to what the player TOLD on that step: the moment's own step and length, the
// place of a lock, the count the part was begun on, the steps since the newest step the player said `flash`
// on, its `rays`, and Reduce Motion as its ask holds it. No length, no count and no step is typed.
//
// WHAT IT ADDS to tests/app/chest-show-shares.test.ts (the apps' builder's, which rides a first chest):
//   1. A chest of EVERY count the data names. The first chest of a first run holds first_chest_rank_count
//      whatever was rolled (exact-rules D2; src/sim/chests/index.ts, `open`), so a ride of one chest never
//      meets the least count nor the greatest, and the wheel of rays (rule 11: "on the peak of five alone")
//      is said by no step of it. Here the first chest is collected and a second is dropped, whose count is
//      the roll's; the seeds are tried in order from the showcase's own until each count has come.
//   2. The flash read from what was told: Flashing moved in mid show, turned off and on again too.
//   3. Reduce Motion turned on in mid show, the part after Not now, Pause, and the word that stands on after
//      the calm frame's fade.
import { describe, expect, it, vi } from 'vitest';
import type { Core } from '../../../src/app/core';
import { showData } from '../../../src/app/chest-show/data';
import { asked, begin, moved } from '../../../src/app/chest-show/player';
import type { Now, Opening, Player, Settings } from '../../../src/app/chest-show/player';
import { chestShow } from '../../../src/app/chest-show/index';
import type { MomentName } from '../../../src/app/chest-show/index';
import { fusions, settingNumber } from '../../../src/data/index';
import { ALWAYS_OPEN } from '../../../src/sim/cards/pool';
import { buildData, optionOn } from '../../../src/sim/contract/index';
import { buildModules, ticksOf } from '../../../src/sim/index';
import type { ChestOverlay, Ctx, Modules, Recipe, SimEvent, State } from '../../../src/sim/index';
import { chestOf, spareGold } from '../../../src/ui/binders/chest';
import { choiceAt, choiceValue, settingRow } from '../../../src/ui/settings-rows';
import { handLimit, makeCore, SEED } from '../helpers';
import { RIDES_REAL_LOOP_MS } from './patience';

vi.setConfig({ testTimeout: RIDES_REAL_LOOP_MS });

const DATA = showData();
const RULES = buildData();
const FIRST = 1;
const GUARD = ticksOf(settingNumber('card_input_delay_s'));
/** The counts a chest may hold, rising (the show's data: the counts of `chest_odds`). */
const COUNTS = DATA.counts;
const LEAST = COUNTS[0]!;
const GREATEST = COUNTS[COUNTS.length - FIRST]!;
/** The test's own patience, no number of the game: the seeds tried before it says the odds gave no chest of a count. */
const SEEDS_TRIED = 200;
const SOURCES = ['elite', 'war'] as const;
type Source = (typeof SOURCES)[number];
/** A fusion whose parents every ride may hold: a recipe to stand ready, as ./wiring.test.ts finds its own. */
const FUSION = Object.keys(fusions).find((id) => fusions[id]!.parents.every((p) => ALWAYS_OPEN.includes(p)))!;
const READY: Recipe = { into: FUSION, kind: 'fuse', from: [...fusions[FUSION]!.parents] as Recipe['from'] };
const SKIP = 'run.chest.skip';
const COLLECT = 'run.chest.collect';
const NOT_NOW = 'run.chest.not_now';
const FLASHING = 'flashing';

/** The words of Flashing in the row's own order: the first is on, the others are its calm words. */
function flashingWords(): string[] {
  const row = settingRow(FLASHING);
  if (row === null || row.kind !== 'choice') throw new Error('Flashing is no row of choices');
  return row.choices.map((choice) => String(choiceValue(choice)));
}
const FLASHING_ON = flashingWords()[0]!;
const FLASHING_CALM = flashingWords().slice(FIRST);

/**
 * The rules of the game with a chest dropped under the rider at the first tick and, with `second`, one more
 * once the first is collected: its count is the roll's (the first's is first_chest_rank_count, D2).
 * `ready`: one recipe stands ready.
 */
function modulesOf(first: Source, second: Source | null, ready: boolean): () => Modules {
  return () => {
    const base = buildModules();
    return {
      ...base,
      weapons: ready ? { ...base.weapons, readyRecipes: () => [structuredClone(READY)] } : base.weapons,
      enemies: {
        ...base.enemies,
        init() {},
        move(state: State, ctx: Ctx) {
          const at = { ...state.rider.pos };
          if (state.clock.tick === FIRST) ctx.modules.chests.drop(state, ctx, at, first);
          else if (second !== null && state.stats.chests === FIRST && state.run.overlay === null && state.field.chests.every((c) => c.opened)) ctx.modules.chests.drop(state, ctx, at, second);
        },
      },
    };
  };
}

/** A ride of the core with every step's events kept. */
interface Ride { core: Core; step(): SimEvent[] }
interface How { first?: Source; second?: Source | null; ready?: boolean; seed?: number; set?: (core: Core) => void }
function ride(how: How = {}): Ride {
  const core = makeCore(undefined, how.seed ?? SEED, modulesOf(how.first ?? SOURCES[0], how.second ?? null, how.ready ?? false));
  how.set?.(core);
  const events: SimEvent[][] = [];
  core.onStep = (_state, now) => { events.push([...now]); };
  core.act('menu.title.ride');
  return { core, step() { const before = events.length; core.step(); return events.length > before ? events[events.length - FIRST]! : []; } };
}
/** Steps until the step whose events hold the one asked for. */
function until(r: Ride, type: SimEvent['type']): void {
  for (let n = 0; n < handLimit(); n++) if (r.step().some((e) => e.type === type)) return;
  throw new Error(`No ${type} in ${handLimit()} steps`);
}
const chest = (core: Core): ChestOverlay => chestOf(core.state()!)!;
/**
 * The first chest opened, skipped and collected by the player's own presses, to the step the second opens on:
 * the ride stands on the state of that step, as the app's show is begun on it.
 */
function toSecond(r: Ride): void {
  until(r, 'chestOpened');
  const first = chest(r.core).chestId;
  for (let n = 0; n < handLimit(); n++) {
    const open = chestOf(r.core.state()!);
    if (open !== null && open.chestId !== first) return;
    if (open !== null) r.core.act(open.stage === 'reveal' ? SKIP : COLLECT);
    r.step();
  }
  throw new Error(`No second chest opened in ${handLimit()} steps`);
}

/** Where the odds give a chest of each count as a ride's second: the first seed and source found, tried in order. */
let found: Map<number, { seed: number; source: Source }> | null = null;
function secondOf(count: number): { seed: number; source: Source } {
  if (found === null) {
    const seen = new Map<number, { seed: number; source: Source }>();
    for (let n = 0; n < SEEDS_TRIED && seen.size < COUNTS.length; n++) {
      for (const source of SOURCES) {
        const r = ride({ second: source, seed: SEED + n });
        toSecond(r);
        const got = chest(r.core).count;
        if (!seen.has(got)) seen.set(got, { seed: SEED + n, source });
      }
    }
    found = seen;
  }
  const at = found.get(count);
  if (at === undefined) throw new Error(`No second chest of ${count} in ${SEEDS_TRIED} seeds from ${SEED}: found ${[...found.keys()].join(', ')}`);
  return at;
}
/** A ride standing on the opening of a second chest of the count asked for. */
function rideOf(count: number, set?: (core: Core) => void): Ride {
  const r = ride({ second: secondOf(count).source, seed: secondOf(count).seed, ...(set ? { set } : {}) });
  toSecond(r);
  expect(chest(r.core).count, 'the count of the second chest').toBe(count);
  return r;
}

/** Flashing as it stands: true for the row's first word alone. */
function flashing(core: Core): boolean {
  const row = settingRow(FLASHING);
  return row !== null && row.kind === 'choice' && choiceAt(row, core.flashing()) === 0;
}
/** The three settings as the show is told them: the two options as the rules hold them, Flashing as it stands. */
const settingsOf = (core: Core): Settings => ({
  quickChests: optionOn(core.state()!, RULES, 'quickChests'),
  reduceMotion: optionOn(core.state()!, RULES, 'reduceMotion'),
  flashing: flashing(core),
});
/** The show's own player, begun as the app is told to begin it: on the state of the step of the event. */
function mirror(core: Core, chosen: Opening['chosen']): Player {
  const overlay = chest(core);
  const whole = core.state()!.field.chests.find((c) => c.id === overlay.chestId)!.baseGold + spareGold(overlay);
  const settings = settingsOf(core);
  return begin({
    places: overlay.count, ready: overlay.choices.length > 0 || chosen !== 'none', chosen, gold: whole,
    ...settings, quickChests: chosen === 'none' ? overlay.stage !== 'reveal' : settings.quickChests,
  }, DATA);
}

/** The eight words the look's drawer is given of a step (src/ui/chest-show-look.ts, `ChestShowShares`, less the gold's). */
const KEYS = ['part', 'step', 'steps', 'place', 'count', 'sinceFlash', 'rays', 'steady'] as const;
interface Words { part: MomentName; step: number; steps: number; place: number | null; count: number; sinceFlash: number | null; rays: boolean; steady: boolean }
/** What the app gives on a step: those keys of ui.chestShow, each as it stands (a key not given is told as not given). */
function given(core: Core): Record<string, unknown> | null {
  const word = (core.ui() as unknown as { chestShow?: Record<string, unknown> | null }).chestShow ?? null;
  if (word === null) return null;
  const out: Record<string, unknown> = {};
  for (const key of KEYS) out[key] = key in word ? word[key] : 'not given';
  return out;
}
/**
 * What the player told of a step. `lit`: the newest step it said `flash` on since Flashing last stood on, none
 * null. With Flashing calm no flash is named (rule 11: "With Flashing reduced or off there is no strobe, no
 * wheel of rays and no flash at a lock"; "one changed while a show plays holds from the next step").
 */
function wordsOf(now: Now, player: Player, lit: number | null): Words {
  const { name, place, step, steps } = now.moment!;
  return {
    part: name, step, steps, place: name === 'lock' ? place : null, count: player.ask.places,
    sinceFlash: lit === null || !player.ask.flashing ? null : now.step - lit, rays: now.rays, steady: player.ask.reduceMotion,
  };
}

/** One step of the walk, as the test's deed sees it. */
interface Step { now: Now; said: Words; core: Core }
/** The walk of a part: every step's word of the core, what the player told of it, and the player as the part ended. */
interface Walk { told: (Record<string, unknown> | null)[]; said: Words[]; nows: Now[]; end: NonNullable<Now['end']>; player: Player }
/**
 * The part ridden to its end beside the player. Before each step after the first the player is told of the
 * settings as they stood before it, as the app tells its own (src/app/core.ts, `showCount`: the count is asked
 * before the rules' step). `deed`: what the test does after a step is read (a setting moved, a press).
 */
function along(r: Ride, chosen: Opening['chosen'] = 'none', deed?: (at: Step) => void): Walk {
  let player = mirror(r.core, chosen);
  let lit: number | null = null;
  const told: (Record<string, unknown> | null)[] = [];
  const said: Words[] = [];
  const nows: Now[] = [];
  for (let n = 0; n < handLimit(); n++) {
    if (n > 0) {
      const stood = settingsOf(r.core);
      r.step();
      player = moved(player, stood);
    }
    const answer = asked(player, DATA);
    player = answer.player;
    if (answer.now.end !== null) return { told, said, nows, end: answer.now.end, player };
    // A flash of before Flashing was turned off does not come back (the lead's ruling of Dec 7, 2026, 7:14 PM MT).
    if (!player.ask.flashing) lit = null;
    if (answer.now.flash) lit = answer.now.step;
    const words = wordsOf(answer.now, player, lit);
    told.push(given(r.core));
    said.push(words);
    nows.push(answer.now);
    deed?.({ now: answer.now, said: words, core: r.core });
  }
  throw new Error('The part did not end');
}
/** The steps of a walk on one part. */
const on = (walk: Walk, part: MomentName): Words[] => walk.said.filter((at) => at.part === part);

describe('the show\'s words as the app hands them to the look\'s drawer (ui.chestShow: step, steps, place, count, sinceFlash, rays, steady)', () => {
  it('the odds give a second chest of every count the data names, and the first chest of a first ride holds first_chest_rank_count', () => {
    for (const count of COUNTS) expect(chest(rideOf(count).core).count).toBe(count);
    const r = ride();
    until(r, 'chestOpened');
    expect(chest(r.core).count).toBe(settingNumber('first_chest_rank_count'));
  });

  for (const count of COUNTS) {
    it(`a chest of ${count}: every step gives the moment's own step and length, the place that locks, the count, the steps since the flash the player told, and the rays on the peak of the greatest count alone`, () => {
      const r = rideOf(count);
      expect(flashing(r.core)).toBe(true);
      const walk = along(r);
      expect(walk.told).toEqual(walk.said);
      expect(walk.end).toMatchObject({ by: 'skip', shows: 'summary' });
      // The walk is the one the test means: each place locked in its turn, and the count is the chest's on every step.
      expect([...new Set(on(walk, 'lock').map((at) => at.place))]).toEqual(Array.from({ length: count }, (_, place) => place));
      expect(walk.said.every((at) => at.count === count && !at.steady)).toBe(true);
      expect(walk.said.every((at) => at.part === 'lock' || at.place === null)).toBe(true);
      // A step inside its moment: from nothing on the moment's first step to under its length, one more each step.
      walk.said.forEach((at, n) => {
        expect(at.step).toBeLessThan(at.steps);
        const before = n > 0 ? walk.said[n - FIRST]! : null;
        const begins = before === null || before.part !== at.part || before.place !== at.place;
        expect(at.step, `step ${n} of the part`).toBe(begins ? 0 : before.step + FIRST);
      });
      // The flash: none before the first lock; nothing gone on each step the player lit, one more each step after.
      expect(walk.said.findIndex((at) => at.sinceFlash !== null)).toBe(walk.said.findIndex((at) => at.part === 'lock'));
      walk.nows.forEach((now, n) => { expect(walk.said[n]!.sinceFlash === 0, `a flash on step ${now.step}`).toBe(now.flash); });
      for (const at of on(walk, 'lock')) expect(at.sinceFlash).toBe(at.step);
      // The strobe is the peak's beat above the least count; a chest of the least keeps its last lock's flash and no beat.
      const beats = on(walk, 'peak').filter((at) => at.sinceFlash === 0).length;
      if (count === LEAST) expect(beats).toBe(0); else expect(beats).toBeGreaterThan(FIRST);
      // The wheel of rays: on every step of the peak of the greatest count, and on no other step of any chest.
      expect(on(walk, 'peak').length).toBeGreaterThan(0);
      for (const at of walk.said) expect(at.rays, `${at.part}, step ${at.step}`).toBe(count === GREATEST && at.part === 'peak');
    });
  }

  it('with Flashing calm a chest of the greatest count says no rays and no flash on any step, its peak too', () => {
    for (const word of FLASHING_CALM) {
      const walk = along(rideOf(GREATEST, (core) => core.store.setSetting(FLASHING, word)));
      expect(walk.told, `Flashing ${word}`).toEqual(walk.said);
      expect(on(walk, 'peak').length, `Flashing ${word}: the peak stood`).toBeGreaterThan(0);
      expect(walk.said.every((at) => at.sinceFlash === null && !at.rays), `Flashing ${word}`).toBe(true);
    }
  });

  it('Flashing turned off in mid peak holds from the next step: the rays and the flash are said on the step it is turned on and on none after', () => {
    for (const word of FLASHING_CALM) {
      let turned: number | null = null;
      const walk = along(rideOf(GREATEST), 'none', ({ now, said, core }) => {
        // The second beat of the peak's strobe: a flash and the rays stand.
        if (turned === null && said.part === 'peak' && said.step > 0 && said.sinceFlash === 0) { core.store.setSetting(FLASHING, word); turned = now.step; }
      });
      expect(turned, `Flashing ${word}: turned in mid peak`).not.toBeNull();
      expect(walk.told, `Flashing ${word}`).toEqual(walk.said);
      const at = walk.nows.findIndex((now) => now.step === turned);
      expect(walk.said[at], `Flashing ${word}`).toMatchObject({ sinceFlash: 0, rays: true });
      expect(walk.said.length, `Flashing ${word}: the peak went on`).toBeGreaterThan(at + FIRST);
      expect(walk.said.slice(at + FIRST).every((after) => after.sinceFlash === null && !after.rays), `Flashing ${word}`).toBe(true);
    }
  });

  /** A chest of the greatest count begun with Flashing calm, and Flashing turned on in mid lock. */
  function turnedOn(): { walk: Walk; turned: number | null } {
    let turned: number | null = null;
    const walk = along(rideOf(GREATEST, (core) => core.store.setSetting(FLASHING, FLASHING_CALM[0]!)), 'none', ({ now, said, core }) => {
      if (turned === null && said.part === 'lock' && said.step > 0) { core.store.setSetting(FLASHING, FLASHING_ON); turned = now.step; }
    });
    return { walk, turned };
  }
  // The wrong read of Dec 7, 2026, 6:35 PM MT, mended in the schedule (the lead's ruling of 6:36 PM MT: "the ask
  // keeps the step Flashing was turned on at"; src/app/chest-show/index.ts, `lights`): the app read the afterglow
  // of a flash that was never lit, from the schedule's whole list. This case stood as a known failure on 906f729f.
  it('Flashing turned on in mid lock holds from the next step: no flash is named until the player tells one, and the peak of the greatest count has its rays', () => {
    const { walk, turned } = turnedOn();
    expect(turned).not.toBeNull();
    // The walk is the one the test means: the lock it was turned on in went on with no flash told, and later locks flashed.
    const at = walk.nows.findIndex((now) => now.step === turned);
    const next = walk.nows.findIndex((now, n) => n > at && now.flash);
    expect(next).toBeGreaterThan(at + FIRST);
    expect(walk.said.slice(0, next).every((before) => before.sinceFlash === null)).toBe(true);
    expect(walk.said[next]).toMatchObject({ part: 'lock', step: 0, sinceFlash: 0 });
    expect(on(walk, 'peak').length).toBeGreaterThan(0);
    expect(on(walk, 'peak').every((peak) => peak.rays)).toBe(true);
    expect(walk.told).toEqual(walk.said);
  });

  // The lead's ruling of Dec 7, 2026, 7:14 PM MT: "after Flashing is turned off in a show, the afterglow of an
  // earlier flash does NOT come back when Flashing is turned on again; what comes after starts from the next
  // flash told. Ground: nothing that flashes returns by itself to a player who turned it off."
  it('Flashing turned off after a lock\'s flash and on again in that lock: the flash of before does not come back; none is named until the next the player tells', () => {
    let off: number | null = null;
    let again: number | null = null;
    const walk = along(rideOf(GREATEST), 'none', ({ now, said, core }) => {
      if (off === null && said.part === 'lock' && said.sinceFlash === FIRST) { core.store.setSetting(FLASHING, FLASHING_CALM[0]!); off = now.step; return; }
      if (off !== null && again === null && now.step > off) { core.store.setSetting(FLASHING, FLASHING_ON); again = now.step; }
    });
    expect(off).not.toBeNull();
    expect(again).not.toBeNull();
    // The step it was turned on again on is the one step it stood off for: on again holds from the step after.
    const dark = walk.nows.findIndex((now) => now.step === again);
    const next = walk.nows.findIndex((now, n) => n > dark && now.flash);
    // The walk is the one the test means: a flash was named, it went out in the same lock, and that lock went on.
    expect(walk.said[dark - FIRST]).toMatchObject({ part: 'lock', sinceFlash: FIRST });
    expect(walk.said[dark]).toMatchObject({ part: 'lock', sinceFlash: null });
    expect(next).toBeGreaterThan(dark + FIRST);
    expect(walk.said.slice(dark, next).every((at) => at.part === 'lock' && at.sinceFlash === null)).toBe(true);
    expect(walk.said[next]).toMatchObject({ sinceFlash: 0 });
    expect(walk.told).toEqual(walk.said);
  });

  it('Reduce Motion turned on in mid show: the moving steps say they move, and the calm frame that follows says it stands still, from its own first step, with no place, no flash and no rays', () => {
    let turned = false;
    const walk = along(rideOf(GREATEST), 'none', ({ said, core }) => {
      if (!turned && said.part === 'lock' && said.place === FIRST && said.sinceFlash === 0) { core.setReduceMotion('on'); turned = true; }
    });
    expect(turned).toBe(true);
    expect(walk.told).toEqual(walk.said);
    const calm = walk.said.findIndex((at) => at.part === 'calm');
    expect(calm).toBeGreaterThan(0);
    expect(walk.said.slice(0, calm).every((at) => !at.steady)).toBe(true);
    const frame = walk.said.slice(calm);
    expect(frame.length).toBe(ticksOf(settingNumber('chest_reduce_motion_fade_s')));
    frame.forEach((at, n) => expect(at).toEqual({ part: 'calm', step: n, steps: frame.length, place: null, count: GREATEST, sinceFlash: null, rays: false, steady: true }));
  });

  it('under Reduce Motion from the start the calm frame\'s last word stands, the same on every step, until the rules take the skip', () => {
    const r = rideOf(GREATEST, (core) => core.setReduceMotion('on'));
    const walk = along(r);
    expect(walk.told).toEqual(walk.said);
    expect(walk.said.length).toBeGreaterThan(0);
    expect(walk.said.every((at) => at.part === 'calm' && at.steady && at.count === GREATEST)).toBe(true);
    const last = walk.said[walk.said.length - FIRST]!;
    expect(last.step).toBe(last.steps - FIRST);
    // The fade is shorter than the rules' guard (030, rule 10): the frame stands on its last word meanwhile.
    let stood = 0;
    for (let n = 0; n < handLimit() && chest(r.core).stage === 'reveal'; n++) { expect(given(r.core)).toEqual(last); stood += FIRST; r.step(); }
    expect(stood).toBeGreaterThan(0);
    expect(given(r.core)).toBeNull();
  });

  it('after Not now the rest of the show gives its words as the first part gave its own: the rise, each lock and the peak, counted from the step of the choice', () => {
    const r = ride({ ready: true });
    until(r, 'chestOpened');
    const first = along(r);
    expect(first.told).toEqual(first.said);
    expect(first.end).toMatchObject({ by: 'skip', shows: 'choice' });
    expect(first.said.every((at) => at.part !== 'lock' && at.part !== 'peak' && at.sinceFlash === null && at.place === null)).toBe(true);
    for (let n = 0; n <= GUARD; n++) r.step();
    expect(r.core.act(NOT_NOW)).toBe('input');
    until(r, 'chestChoice');
    const count = chest(r.core).count;
    const second = along(r, 'notNow');
    expect(second.told).toEqual(second.said);
    expect(second.end).toMatchObject({ by: 'own', shows: 'summary' });
    expect([...new Set(on(second, 'lock').map((at) => at.place))]).toEqual(Array.from({ length: count }, (_, place) => place));
    expect(on(second, 'peak').length).toBeGreaterThan(0);
    expect(second.said.every((at) => at.count === count)).toBe(true);
    expect(second.nows.some((now) => now.flash)).toBe(true);
    expect(given(r.core)).toBeNull();
  });

  it('Pause over the show holds every word where it stood, the steps since the flash too, and the count goes on from there', () => {
    const r = rideOf(GREATEST);
    let player = mirror(r.core, 'none');
    let lit: number | null = null;
    /** One asking of the player, as `along` asks it. */
    const ask = (): Words => {
      const answer = asked(player, DATA);
      player = answer.player;
      if (answer.now.flash) lit = answer.now.step;
      return wordsOf(answer.now, player, lit);
    };
    let stood = ask();
    expect(given(r.core)).toEqual(stood);
    // To the step after a lock's flash: the afterglow is counting.
    for (let n = 0; n < handLimit() && stood.sinceFlash !== FIRST; n++) { r.step(); stood = ask(); expect(given(r.core)).toEqual(stood); }
    expect(stood).toMatchObject({ part: 'lock', sinceFlash: FIRST });
    // The step that takes the Pause is counted (the count is asked before the rules' step); then it stands.
    expect(r.core.act('pause')).toBe('input');
    r.step();
    expect(r.core.state()!.run.pause).not.toBeNull();
    stood = ask();
    expect(given(r.core)).toEqual(stood);
    for (let n = 0; n < GUARD; n++) { r.step(); expect(given(r.core)).toEqual(stood); }
    expect(r.core.act('run.pause.resume')).toBe('input');
    r.step();
    expect(given(r.core)).toEqual(stood);
    r.step();
    const next = ask();
    expect(given(r.core)).toEqual(next);
    expect(next).toMatchObject({ part: stood.part, step: stood.step + FIRST, sinceFlash: stood.sinceFlash! + FIRST });
    // The schedule read whole agrees with what was told: the flashes of an ask no setting moved are its list's.
    expect(chestShow(player.ask, DATA).flashes).toContain(lit);
  });
});
