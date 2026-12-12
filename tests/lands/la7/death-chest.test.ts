// A death of the land's bosses and giants and what it leaves, by its names and on the real loop
// (game-plan/boss-cards/LA7-gloaming-glade.md l.19: "Deaths follow the house rule: by element, a short
// fading spray, no pools, no dismemberment. Each death starts with the shared 0.12 s hitstop and dust ring
// from section 1 of the bosses file. Glade deaths fade into moss-dust and drifting motes, never blood.").
//
// SECTION 1 OF THE BOSSES FILE (game-plan/ENEMIES-bosses.md): "A boss's death plays 0.12 s of hitstop (a
// tiny freeze) and a shockwave of dust, then the body falls and fades in 1.0 s"; "Death: after the 0.12 s
// hitstop the four keys take 0.25 s each of the 1.0 s fall and fade". ITS DROPS: "A boss in the middle of a
// level always drops a chest that pays 1, 3 or 5"; "The boss that ends a level drops no chest. It pays the
// clear bonus, and the results screen follows."; "The Runner drops its war chest only if caught: always 3 or
// 5, never 1 (`runner_chest_min` = 3); the stronger Runner's is always 5 (`runner.dread_chest`). A Runner
// that escapes pays no chest (LR32)"; "A giant drops the same as any middle boss."
//
// WHAT OF l.19 REACHES THE RULES: the picture of a death is the scene's (NOT NOW). The rules read the
// hitstop in one place, src/sim/field/chest-wait.ts (bossChestWaitTicks: the hitstop, the fall less one key
// and the tick after), by which the field keeps the chest of a dead boss untouched till the scene shows it
// (src/sim/field/index.ts, heldChest; the field's own marked PICK there, by the lead's sc173 of Dec 10, 2026:
// "a chest that the knight can take must be seen"). So the card's hitstop is held here by its name and by
// the tick a chest of this land is first taken.
//
// WHY THIS FILE: no test of tests/lands/la7 read a death of a boss or what it drops; ./met.test.ts writes the
// chests a ride met into its stored tables and asks nothing of them. The field's own bed
// (tests/sim/field/boss-chest-wait.test.ts, its builder's) lays the chests by hand and kills one real boss,
// the first level's, on a fixture whose field is a stub. MEASURED on a copy of the tree, each alone, with
// that bed and ./runner-loop.test.ts, ./runner-spill.test.ts, ./boss-loop.test.ts, ./giant-loop.test.ts and
// ./met.test.ts: with a Runner that got away keeping a tick of a death, or dropping a war chest; with the
// stronger Runner's chest rolled by the war odds, or a war chest by the common odds; with the boss that
// ends a level dropping a chest; with a caught Runner's chest of source `boss`; with the data's hitstop
// another figure than the card's: all six files pass, and this one fails. (The roles' and the chests' own
// tests were not run under them.) With no chest held at all, those five of this folder and
// ./fights-ride.test.ts and ./queen-helpers.test.ts pass.
//
// LIVE HERE, AND WHY: the rides ask the wait of the one place the build counts it in, so a wait counted
// otherwise there with the hitstop still whole in it (no tick after the fall; the whole fall waited) passes
// this file. The field's bed counts the sum by the three names itself and fails under both (MEASURED).
//
// WHAT IS HELD:
//   (A) BY NAME. The card's "0.12 s" is `boss_death_hitstop_s`; the bosses file's two lines say the same
//       hitstop, and its fall and key are `boss_death_fall_s` and `boss_death_key_s` (the figures are read
//       off the lines, none is typed). The wait asks the data for those three names and no other, and the
//       hitstop stands whole in it: with the hitstop's name alone moved by STEP seconds the wait is longer
//       by STEP seconds of ticks. The war chest's odds and the stronger Runner's chest name no count under
//       `runner_chest_min`.
//   (B) ON THE REAL LOOP, every fight of the land's ten levels, each seed, the body struck down by the
//       knight's own weapons with the knight at its place (THE TEST'S HANDS: the knight's health filled, the
//       body's health put to the least a number holds once FOUGHT_S seconds are fought and he is by it):
//       - A BODY IN THE MIDDLE OF A LEVEL (a boss, a giant, a caught Runner) drops one chest on the tick of
//         its death, the tick the boss's own record keeps; of source `boss`, a giant's too, and `war` for a
//         Runner. On every tick from that one until the wait has run the chest is not touched, not opened
//         and not on the list of the touched, though the knight is inside its touch radius; it opens on the
//         first tick on which the wait has run AND the fall is over (THE FALL, below), no tick sooner or
//         later, and in the ticks between it is not opened and its screen is not up. A Runner's opens with
//         no fewer places than `runner_chest_min`, the stronger Runner's with `runner.dread_chest`.
//       - THE BODY THAT ENDS A LEVEL drops no chest: none is dropped, none lies on the ground, the run ends
//         by the route `clear` and the clock is held `cleared`.
//   (C) THE RUNNER THAT GETS AWAY (the body's health filled each tick, the bed's far rider): the loop says
//       `bossEscaped`, no chest is dropped then or in the wait after, none lies on the ground, and the
//       boss's record keeps no tick of a death (NO_TICK).
//
// THE FALL (the lead's bb66 and ct96 of Dec 11, 2026, 1:24 AM MT, his working pick by rule 24, the keeper's
// row O3029: "a chest touched inside the fall of a middle boss does not open inside it. It is queued and
// opens on the step the fall ends, before any queued hand"; the contract's BossModule.falling, asked by the
// loop ahead of the chest's arm): the chest's own wait is shorter than the fall by a key less a tick, so a
// knight who stands on it touches it inside the fall, and it opens on the step the fall ends. This file
// asks the word of the tree's own bosses' module on every tick from the death's (THE TURN of Dec 12, 2026,
// asked by the landing builder: on the cut of the eighth round, 13e37adf, the file as it stood held the
// wait alone and read 68 ticks for its 54, 36 failed of 108, STATED by him). Where the word stands, its
// ticks are held to be the data's two times together, the hitstop and the fall.
// PICK (a tree whose bosses' module has no such word, as main e6621f0f): the fall holds nothing there, and
// the chest opens on the tick the wait has run, as this file held it before. To undo once the word is on
// main: `fallen` below is asked without its `?`, and the condition of (the fall's ticks) goes.
//
// NOT HELD: the picture of a death, its dust ring, its spray, "no pools, no dismemberment", "never blood"
// (the scene's and the painted look: NOT NOW); "pays 1, 3 or 5" and the odds of a chest (the chests' own
// tests); the gold of a chest; "better odds of 3 and 5" from level 5; the clear bonus and the results screen;
// the lord's own death (tests/sim/boss/lords: here only that he, ending the level, drops no chest); where
// the chest lies (MEASURED, LAND-7 54, not asked here).
//
// No number of the game is typed: the times are the data's by their names, the plan's figures are read off
// its lines, the counts are of the ticks ridden. LA7_SAY=1 prints each ride.

import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { warChestOdds } from '../../../src/data/index';
import type { SettingName } from '../../../src/data/index';
import { NO_TICK, levelId, ticksOf } from '../../../src/sim/contract/index';
import type { Ctx } from '../../../src/sim/contract/index';
import type { LevelId, State } from '../../../src/sim/contract/types';
import { bossChestWaitTicks } from '../../../src/sim/field/chest-wait';
import { data } from '../../sim/integration/bed';
import { SAY, SEEDS, begin, hands, rideTo } from './elite-ride';
import { LA7_LOOP_MS } from './limits';
import { land } from './ride';

vi.setConfig({ testTimeout: LA7_LOOP_MS, hookTimeout: LA7_LOOP_MS });

const HITSTOP: SettingName = 'boss_death_hitstop_s';
const FALL: SettingName = 'boss_death_fall_s';
const KEY: SettingName = 'boss_death_key_s';
const TOUCH: SettingName = 'pickup_collect_radius_L';
const RUNNER_MIN: SettingName = 'runner_chest_min';
const DREAD_CHEST: SettingName = 'runner.dread_chest';

/**
 * The test's own choices, no number of the game: the seconds of a fight that are fought before the body is
 * struck down, the seconds the stand-in moves a name by, and the health the strike leaves (the least a
 * number holds over nothing).
 */
const FOUGHT_S = 2;
const STEP = 1;
const LEAST = Number.MIN_VALUE;

const root = join(__dirname, '..', '..', '..');
const plan = (file: string): string => readFileSync(join(root, 'game-plan', file), 'utf8');
/** The figures a line of the plan holds: the one line that matches, and the groups of the match as numbers. */
function figures(text: string, line: RegExp): number[] {
  const hits = text.split('\n').map((l) => line.exec(l)).filter((m): m is RegExpExecArray => m !== null);
  expect(hits.length, `lines of the plan that say ${line.source}`).toBe(1);
  return hits[0]!.slice(1).map(Number);
}
const CARD = plan(join('boss-cards', 'LA7-gloaming-glade.md'));
const BOSSES = plan('ENEMIES-bosses.md');

/** The wait, as the build counts it, in ticks of the world from the death's tick. */
const WAIT = bossChestWaitTicks();

describe('l.19 by name: "Each death starts with the shared 0.12 s hitstop ... from section 1 of the bosses file"', () => {
  it('the card\'s hitstop is `boss_death_hitstop_s`, and the bosses file\'s two lines say the same hitstop, with the fall and the key of their names', () => {
    const [card] = figures(CARD, /Each death starts with the shared ([\d.]+) s hitstop and dust ring from section 1 of the bosses file/);
    const [plays, falls] = figures(BOSSES, /A boss's death plays ([\d.]+) s of hitstop \(a tiny freeze\) and a shockwave of dust, then the body falls and fades in ([\d.]+) s/);
    const [after, key, fall] = figures(BOSSES, /^- Death: after the ([\d.]+) s hitstop the four keys take ([\d.]+) s each of the ([\d.]+) s fall and fade/);
    expect(card, 'the card\'s hitstop').toBe(data.number(HITSTOP));
    expect([plays, after], 'the bosses file\'s hitstop, twice').toEqual([data.number(HITSTOP), data.number(HITSTOP)]);
    expect([falls, fall], 'the bosses file\'s fall, twice').toEqual([data.number(FALL), data.number(FALL)]);
    expect(key, 'the bosses file\'s key').toBe(data.number(KEY));
  });

  it('the wait of a dead boss\'s chest asks the data for the hitstop, the fall and the key and no other name, and the hitstop stands whole in it', () => {
    const asked = new Set<SettingName>();
    const read = (name: SettingName): number => {
      asked.add(name);
      return data.number(name);
    };
    expect(bossChestWaitTicks(read, ticksOf), 'the wait, by the test\'s reader').toBe(WAIT);
    expect([...asked].sort(), 'the names it asked').toEqual([HITSTOP, FALL, KEY].sort());
    expect(ticksOf(data.number(HITSTOP)), 'the hitstop holds a tick').toBeGreaterThan(0);
    expect(WAIT, 'the wait is longer than the hitstop').toBeGreaterThan(ticksOf(data.number(HITSTOP)));
    const longer = bossChestWaitTicks((name) => data.number(name) + (name === HITSTOP ? STEP : 0), ticksOf);
    expect(longer - WAIT, `the wait with ${HITSTOP} alone moved by ${STEP} s`).toBe(ticksOf(STEP));
  });

  it('the war chest\'s odds and the stronger Runner\'s chest name no count under `runner_chest_min`', () => {
    const counts = warChestOdds().map((o) => o.items);
    expect(counts.length, 'counts of the war chest\'s odds').toBeGreaterThan(0);
    for (const count of [...counts, data.number(DREAD_CHEST)]) expect(count, 'a count of places').toBeGreaterThanOrEqual(data.number(RUNNER_MIN));
  });
});

interface Where {
  level: LevelId;
  fight: number;
  atS: number;
  body: string;
  giant: boolean;
  runner: boolean;
  strong: boolean;
  /** The fight that ends its level: the last of the level's list. */
  last: boolean;
}

const WHERES: Where[] = land.levels.flatMap((row) => {
  const level = levelId({ land: land.number, level: row.level });
  const fights = data.level(level).fights;
  return fights.map((f, fight) => {
    const r = f.row as { body?: string; role?: string; strongerForm?: boolean; giantOf?: unknown; lord?: boolean };
    return {
      level, fight, atS: f.atS, body: r.body ?? 'the lord', giant: r.giantOf !== undefined,
      runner: r.lord !== true && r.giantOf === undefined && r.role === 'Runner', strong: r.strongerForm === true, last: fight === fights.length - 1,
    };
  });
});

interface Drop {
  tick: number;
  id: number;
  source: string;
}

interface Ride {
  form: string;
  /** The world's tick the body was first struck down, the tick the loop said `bossKilled`, the tick it said `bossEscaped`; NO_TICK where none. */
  struck: number;
  died: number;
  escaped: number;
  /** What `bossKilled` said of the fight: the last of its level or not. */
  saidLast: boolean | null;
  /** The boss's own record of the deaths, as the ride left it. */
  record: number[];
  drops: Drop[];
  /** Ticks of the world from the death's tick until the wait had run on which the chest lay on the ground. */
  waited: number;
  /** Of those, the ticks the knight was inside its touch radius as the step left him. */
  within: number;
  /** Steps before the wait had run on which the chest was touched, opened, on the list of the touched, or its screen was up. */
  early: number;
  /** Whether the tree's bosses' module has the word `falling` (THE FALL). */
  word: boolean;
  /** Ticks of the world from the death's tick on which the bosses' module said `falling`; 0 where it has no such word. */
  fall: number;
  /** Steps from the tick the wait had run, while the module said `falling`, on which the chest was opened or its screen was up. */
  inFall: number;
  /** The tick the chest opened and its count of places; the tick it was collected; NO_TICK where none. */
  opened: number;
  count: number;
  collected: number;
  /** Ticks ridden after the Runner got away. */
  after: number;
  onGround: number;
  ended: string;
  route: string;
  clock: string;
}

/** A ride of one fight: `strike` strikes the body down (the kill); without it the body's health is filled each tick (the Runner's escape). */
function ride(where: Where, seed: number, strike: boolean): Ride {
  const { sim, bed, cap } = begin({ level: where.level, atS: where.atS }, seed);
  const state: State = sim.state;
  const touch = data.number(TOUCH);
  const out: Ride = {
    form: '', struck: NO_TICK, died: NO_TICK, escaped: NO_TICK, saidLast: null, record: [], drops: [], waited: 0, within: 0, early: 0,
    word: false, fall: 0, inFall: 0,
    opened: NO_TICK, count: 0, collected: NO_TICK, after: 0, onGround: 0, ended: '', route: '', clock: '',
  };
  let id = -1;
  let came = NO_TICK;
  let steps = 0;
  let counted = NO_TICK;
  let fell = NO_TICK;
  let chest: { id: number; x: number; y: number } | undefined;
  // THE FALL: the word of the tree's own bosses' module, asked as the loop asks it; absent on a tree without it (the PICK).
  const fallen = (sim.modules.boss as { falling?: (state: State, ctx: Ctx) => boolean }).falling;
  out.word = fallen !== undefined;
  while (state.run.end === null && steps < cap && out.ended === '') {
    const body = id < 0 ? undefined : state.enemies.find((e) => e.id === id && !e.gone);
    hands(state, strike ? -1 : id);
    if (strike && body !== undefined && state.clock.tick - came >= ticksOf(FOUGHT_S)
      && Math.hypot(body.pos.x - state.rider.pos.x, body.pos.y - state.rider.pos.y) <= body.radius + touch) {
      if (out.struck === NO_TICK) out.struck = state.clock.tick;
      body.hp = Math.min(body.hp, LEAST);
    }
    // The bed's rider answers a screen and rides until the fight is come to; then the knight goes to the body, and to its chest once it lies.
    const to = chest ?? (strike && body !== undefined ? body.pos : undefined);
    const events = sim.step(state.run.overlay !== null || to === undefined ? bed.inputs(state) : rideTo(state, to, 0)).events;
    steps += 1;
    const tick = state.clock.tick;
    for (const e of events) {
      if (e.type === 'chestDropped') {
        out.drops.push({ tick, id: e.id, source: e.source });
        if (chest === undefined) chest = { id: e.id, x: e.pos.x, y: e.pos.y };
      } else if (e.type === 'bossKilled') {
        out.died = tick;
        out.saidLast = e.last;
      } else if (e.type === 'bossEscaped') {
        out.escaped = tick;
      } else if (e.type === 'chestOpened' && chest !== undefined && e.id === chest.id) {
        out.opened = tick;
        out.count = e.count;
      } else if (e.type === 'chestCollected' && chest !== undefined && e.id === chest.id) {
        out.collected = tick;
      }
    }
    if (id < 0) {
      const fight = state.boss;
      if (fight === null || fight.fight !== where.fight) continue;
      const first = state.enemies.find((e) => (e.form === 'boss' || e.form === 'giant') && !e.gone);
      if (first === undefined) continue;
      id = first.id;
      came = tick;
      out.form = first.form;
    }
    if (chest !== undefined && out.died !== NO_TICK && tick < out.died + WAIT) {
      const lies = state.field.chests.find((c) => c.id === chest!.id);
      if (lies !== undefined && tick !== counted) {
        counted = tick;
        out.waited += 1;
        const dx = lies.pos.x - state.rider.pos.x;
        const dy = lies.pos.y - state.rider.pos.y;
        if (dx * dx + dy * dy <= touch * touch) out.within += 1;
      }
      if (lies === undefined || lies.touched || lies.opened || state.field.touchedChests.includes(chest.id) || state.run.overlay?.kind === 'chest') out.early += 1;
    }
    if (out.died !== NO_TICK && fallen?.(state, sim.ctx) === true) {
      if (tick !== fell) {
        fell = tick;
        out.fall += 1;
      }
      const lies = chest === undefined ? undefined : state.field.chests.find((c) => c.id === chest!.id);
      if (tick >= out.died + WAIT && (lies === undefined || lies.opened || state.run.overlay?.kind === 'chest')) out.inFall += 1;
    }
    if (out.collected !== NO_TICK) out.ended = 'the chest is collected';
    if (out.escaped !== NO_TICK) {
      if (tick !== counted) {
        counted = tick;
        out.after += 1;
      }
      if (out.after > WAIT) out.ended = 'the Runner got away';
    }
  }
  if (out.ended === '') out.ended = state.run.end === null ? 'the level\'s length' : 'the run ended';
  out.record = [...state.stats.bossKillTicks];
  out.onGround = state.field.chests.length;
  out.route = state.run.end === null ? '' : state.run.end.route;
  out.clock = state.clock.held;
  if (SAY) console.log(JSON.stringify({ level: where.level, fight: where.fight, body: where.body, seed, strike, ...out }));
  return out;
}

const rides = new Map<string, Ride>();
const rideOf = (where: Where, seed: number, strike: boolean): Ride => {
  const key = `${where.level}|${where.fight}|${seed}|${strike}`;
  let r = rides.get(key);
  if (r === undefined) {
    r = ride(where, seed, strike);
    rides.set(key, r);
  }
  return r;
};

const MIDDLE = WHERES.filter((w) => !w.last);
const ENDS = WHERES.filter((w) => w.last);
const RUNNERS = WHERES.filter((w) => w.runner);

describe('l.19 on the real loop: the death of each body of the land and what it leaves', () => {
  it('the land\'s data holds middle bosses, giants, Runners in both forms, and a body that ends each level', () => {
    expect(MIDDLE.filter((w) => !w.giant && !w.runner).length, 'middle bosses').toBeGreaterThan(0);
    expect(MIDDLE.filter((w) => w.giant).length, 'giants').toBeGreaterThan(0);
    expect(RUNNERS.filter((w) => !w.strong).length, 'Runners, plain').toBeGreaterThan(0);
    expect(RUNNERS.filter((w) => w.strong).length, 'Runners, stronger').toBeGreaterThan(0);
    expect(RUNNERS.filter((w) => w.last), 'Runners that end a level').toEqual([]);
    expect(ENDS.length, 'bodies that end a level').toBe(land.levels.length);
  });

  describe.each(MIDDLE)('$body, $level, in the middle of its level', (where) => {
    it.each(SEEDS)('$name: struck down with the knight by it, it drops one chest on the tick of its death, the tick its record keeps', ({ seed }) => {
      const r = rideOf(where, seed, true);
      expect(r.form, 'the body\'s form').toBe(where.giant ? 'giant' : 'boss');
      expect(r.struck, 'the tick it was struck down').toBeGreaterThan(NO_TICK);
      expect(r.died, 'the tick the loop said bossKilled').toBeGreaterThanOrEqual(r.struck);
      expect(r.saidLast, 'the loop\'s word: the last of its level').toBe(false);
      expect(r.escaped, 'the tick of an escape').toBe(NO_TICK);
      expect(r.record, 'the boss\'s record of the deaths').toEqual([r.died]);
      expect(r.drops.map((d) => [d.tick, d.source]), 'the chests dropped: the tick and the source').toEqual([[r.died, where.runner ? 'war' : 'boss']]);
    });

    it.each(SEEDS)('$name: the chest is not touched while the wait runs, though the knight is on it, and opens on the first tick the wait has run and the fall is over', ({ seed }) => {
      const r = rideOf(where, seed, true);
      expect(r.waited, 'ticks from the death\'s on which the chest lay before the wait had run').toBe(WAIT);
      expect(r.within, 'of them, ticks the knight was inside its touch radius').toBeGreaterThan(0);
      expect(r.early, 'steps on which it was touched, opened, listed or on the screen before the wait had run').toBe(0);
      if (r.word) expect(r.fall, 'the fall\'s ticks: the hitstop and the fall together').toBe(ticksOf(data.number(HITSTOP) + data.number(FALL)));
      else expect(r.fall, 'the fall\'s ticks on a tree without the word').toBe(0);
      expect(r.inFall, 'steps after the wait, inside the fall, on which it was opened or on the screen').toBe(0);
      expect(r.opened - r.died, 'ticks from the death to the opening').toBe(Math.max(WAIT, r.fall));
      expect(r.ended, `the ride's end, collected at ${r.collected}`).toBe('the chest is collected');
      expect(r.onGround, 'chests the field holds').toBe(r.drops.length);
    });

    if (where.runner) {
      it.each(SEEDS)(`$name: the caught Runner's chest opens with ${where.strong ? '`runner.dread_chest` places' : 'no fewer places than `runner_chest_min`'}`, ({ seed }) => {
        const r = rideOf(where, seed, true);
        if (where.strong) expect(r.count, 'places').toBe(data.number(DREAD_CHEST));
        expect(r.count, 'places').toBeGreaterThanOrEqual(data.number(RUNNER_MIN));
      });
    }
  });

  describe.each(ENDS)('$body, $level, that ends its level', (where) => {
    it.each(SEEDS)('$name: struck down, it drops no chest, none lies on the ground, the run ends by `clear` and the clock is held `cleared`', ({ seed }) => {
      const r = rideOf(where, seed, true);
      expect(r.struck, 'the tick it was struck down').toBeGreaterThan(NO_TICK);
      expect(r.died, 'the tick the loop said bossKilled').toBeGreaterThanOrEqual(r.struck);
      expect(r.saidLast, 'the loop\'s word: the last of its level').toBe(true);
      expect(r.drops, 'the chests dropped').toEqual([]);
      expect(r.onGround, 'chests the field holds').toBe(0);
      expect([r.ended, r.route, r.clock], 'the ride\'s end, the run\'s route, the clock\'s hold').toEqual(['the run ended', 'clear', 'cleared']);
    });
  });

  describe.each(RUNNERS)('$body, $level, not caught', (where) => {
    it.each(SEEDS)('$name: it gets away, and no chest is dropped, none lies on the ground, and its record keeps no tick of a death', ({ seed }) => {
      const r = rideOf(where, seed, false);
      expect(r.escaped, 'the tick the loop said bossEscaped').toBeGreaterThan(NO_TICK);
      expect(r.died, 'the tick the loop said bossKilled').toBe(NO_TICK);
      expect(r.ended, 'the ride\'s end').toBe('the Runner got away');
      expect(r.after, 'ticks ridden after it got away').toBeGreaterThan(WAIT);
      expect(r.drops, 'the chests dropped').toEqual([]);
      expect(r.onGround, 'chests the field holds').toBe(0);
      expect(r.record, 'the boss\'s record of the deaths').toEqual([NO_TICK]);
    });
  });
});
