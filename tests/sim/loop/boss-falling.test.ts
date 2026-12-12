// NO HAND AND NO CHEST OPENS WHILE A MIDDLE BOSS FALLS: the word the bosses' builder asked for (his mail of Dec 11, 2026,
// 1:08 AM MT, on the lead's bb64 of 1:06 AM MT, his working pick by rule 24: the fall of a middle boss is
// seen whole; no hand opens during the steps of his death, and a level earned in them opens its hand on the
// step the fall ends; game-plan/ENEMIES-bosses.md l.223, the settings boss_death_hitstop_s and
// boss_death_fall_s). The word is `falling?(state, ctx): boolean` on BossModule
// (src/sim/contract/modules.ts), additive, and one line of the loop ahead of both arms
// (src/sim/loop/sim.ts, openRewards: step 13 and the gate after a closed overlay).
// WIDENED TO THE CHEST the same night (the bosses' builder's mail of 1:24 AM MT on the lead's bb66 of
// 1:24 AM MT, his working pick by rule 24: a chest touched inside the fall does not open inside it; it
// opens on the step the fall ends, before any queued hand; exact-rules D8 gives the order). Before it the
// asking stood ahead of the hand's arm alone and a touched chest opened as ever (06368c15).
// Held here, on the loop with the doubles of this folder and a boss of the test that says the word over a
// span of ticks: the word's form and its sentence; the stub says false; a hand earned in the span stays
// queued, the world's ticks going on, and opens on the first tick the word says false; a chest touched in
// the span stays touched and opens on that tick too, before the hand; the gate after a closed overlay
// opens neither while the word says true; the word is asked only where a chest or a hand waits; with no
// word, or with the stub's, the hand opens on its own tick and the checkpoints are the same; the ride
// replays equal.
// What the bosses' module says, and when, is held by the bosses' own tests.
// No number of the game is typed: the span is the two settings', the ticks are the level's own times.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { stubBoss, ticksOf } from '../../../src/sim/contract/index';
import type { BossModule, Modules, State } from '../../../src/sim/contract/index';
import { checkReplay } from '../../../src/sim/loop/index';
import type { Sim } from '../../../src/sim/loop/index';
import { level, spied, testModules, testSim } from './doubles';
import { rideLimit } from '../integration/limits';

rideLimit();

const ROOT = path.resolve(__dirname, '../../..');
/** Counts of the test, no number of the game. */
const NONE = 0;
const ONCE = 1;
const TWO = ONCE + ONCE;

/** The word's line of the contract. */
const LINE = '  falling?(state: State, ctx: Ctx): boolean;';
/** The line of the loop that asks it. */
const ASKED = 'if (modules.boss.falling?.(state, ctx) === true) return;';

/** The span of the test's fall: from the level's first quarter mark, as long as the two settings say a boss's death plays. A bound of the test. */
const FROM = ticksOf(level.quarterMarksS[NONE]!);
const SPAN = ticksOf(settingNumber('boss_death_hitstop_s')) + ticksOf(settingNumber('boss_death_fall_s'));
const END = FROM + SPAN;
/** The tick a hand is earned on, and the tick a chest is touched on: both inside the span. */
const EARNED = FROM + ONCE;
const TOUCHED = FROM + TWO;

/** A boss of the test that says the word over the span, and counts its askings. */
function fallingBoss(asked: { n: number }): BossModule {
  return { ...stubBoss, falling: (state: State) => { asked.n += ONCE; return state.clock.tick >= FROM && state.clock.tick < END; } };
}
/** A boss with no word at all: the registry as it stood before the word. */
function bareBoss(): BossModule {
  const { falling: _none, ...bare } = stubBoss as BossModule & { falling?: unknown };
  void _none;
  return bare;
}

function simOf(boss: BossModule, hands: number[], chests: number[], log?: string[]): { sim: Sim; modules: Modules } {
  const base: Modules = { ...testModules({ made: NONE }, { hands, chests }), boss };
  const modules = log === undefined ? base : spied(base, log);
  return { sim: testSim(modules), modules };
}
/** Steps with no input until the world's tick is `tick`; each step is asked to be a world tick. */
function to(sim: Sim, tick: number): void {
  while (sim.state.clock.tick < tick) {
    const before = sim.state.clock.tick;
    sim.step();
    expect(sim.state.clock.tick, `a world tick after ${before}`).toBe(before + ONCE);
  }
}

/** The contract's lines, and the sentence over one of them as one run of words. */
const read = (file: string): string => fs.readFileSync(path.join(ROOT, file), 'utf8');
function sentenceOver(line: string): string {
  const text = read('src/sim/contract/modules.ts');
  const at = text.indexOf(line);
  expect(at, `${line} in src/sim/contract/modules.ts`).toBeGreaterThan(-ONCE);
  const from = text.lastIndexOf('/**', at);
  return text.slice(from, at).replace(/^\s*\/?\*+\/?/gm, ' ').replace(/`/g, '').replace(/\s+/g, ' ').trim();
}

describe('BossModule.falling: no hand and no chest opens while a middle boss falls', () => {
  it('the contract types it once, a word that may be absent, and the stub says false', () => {
    const typed = read('src/sim/contract/modules.ts').split('\n').filter((line) => line.trimStart().startsWith('falling'));
    expect(typed).toEqual([LINE]);
    const { sim } = simOf(stubBoss, [], []);
    expect(stubBoss.falling?.(sim.state, undefined as never)).toBe(false);
  });

  it('its sentence says who asks it and when, what it holds back and what it leaves, and that it writes nothing', () => {
    const said = sentenceOver(LINE);
    for (const words of [
      'step 13', 'the gate after a closed overlay', 'true while a middle boss\'s death plays', 'the loop opens no hand and no chest',
      'stays on xp.handQueue', 'stays on field.touchedChests', 'the first step it says false', 'the chest first, then the hands',
      'only where a chest or a hand waits', 'writes nothing', 'bb66',
      'boss_death_hitstop_s', 'boss_death_fall_s', 'game-plan/ENEMIES-bosses.md l.223', 'bb64', 'Absent',
    ]) expect(said, words).toContain(words);
  });

  it('the loop asks it in one place, ahead of the chest\'s arm and the hand\'s', () => {
    const loop = read('src/sim/loop/sim.ts');
    expect(loop.split(ASKED).length - ONCE).toBe(ONCE);
    const at = loop.indexOf(ASKED);
    expect(loop.indexOf('modules.chests.open(state, ctx, chest)')).toBeGreaterThan(at);
    expect(loop.indexOf('modules.cards.openHand(state, ctx)')).toBeGreaterThan(at);
  });

  it('it is asked only where a chest or a hand waits: on no tick before the first is earned', () => {
    const asked = { n: NONE };
    const { sim } = simOf(fallingBoss(asked), [EARNED], []);
    to(sim, EARNED - ONCE);
    expect(asked.n).toBe(NONE);
    to(sim, EARNED);
    expect(asked.n).toBe(ONCE);
  });

  it('a hand earned in the span stays queued while the word says true, the world\'s ticks going on, and opens on the first tick it says false', () => {
    const asked = { n: NONE };
    const { sim, modules } = simOf(fallingBoss(asked), [EARNED], []);
    to(sim, EARNED);
    expect(sim.state.xp.handQueue.length).toBe(ONCE);
    expect(sim.state.run.overlay).toBeNull();
    while (sim.state.clock.tick < END - ONCE) {
      to(sim, sim.state.clock.tick + ONCE);
      expect(sim.state.run.overlay, `tick ${sim.state.clock.tick}`).toBeNull();
      expect(sim.state.xp.handQueue.length, `tick ${sim.state.clock.tick}`).toBe(ONCE);
    }
    to(sim, END);
    expect(sim.state.run.overlay?.kind).toBe('hand');
    expect(sim.state.xp.handQueue.length).toBe(NONE);
    expect(asked.n).toBeGreaterThan(NONE);
    // The ride with the word replays to the same hashes.
    expect(checkReplay(sim.replay(), modules).equal).toBe(true);
  });

  it('two hands earned in the span open one after the other from the first tick the word says false, with no live tick between', () => {
    const { sim } = simOf(fallingBoss({ n: NONE }), [EARNED, EARNED], []);
    to(sim, END - ONCE);
    expect(sim.state.run.overlay).toBeNull();
    expect(sim.state.xp.handQueue.length).toBe(TWO);
    to(sim, END);
    expect(sim.state.run.overlay?.kind).toBe('hand');
    expect(sim.state.xp.handQueue.length).toBe(ONCE);
    sim.step([{ type: 'pick', position: NONE }]);
    expect(sim.state.run.overlay?.kind).toBe('hand');
    expect(sim.state.xp.handQueue.length).toBe(NONE);
    expect(sim.state.clock.tick).toBe(END);
  });

  it('a chest touched in the span stays touched while the word says true, the world\'s ticks going on, and opens on the first tick it says false, before the hand; the hand follows with no live tick between', () => {
    const { sim, modules } = simOf(fallingBoss({ n: NONE }), [EARNED], [TOUCHED]);
    to(sim, TOUCHED);
    expect(sim.state.field.touchedChests.length).toBe(ONCE);
    while (sim.state.clock.tick < END - ONCE) {
      to(sim, sim.state.clock.tick + ONCE);
      expect(sim.state.run.overlay, `tick ${sim.state.clock.tick}`).toBeNull();
      expect(sim.state.field.touchedChests.length, `tick ${sim.state.clock.tick}`).toBe(ONCE);
      expect(sim.state.xp.handQueue.length, `tick ${sim.state.clock.tick}`).toBe(ONCE);
    }
    to(sim, END);
    expect(sim.state.run.overlay?.kind).toBe('chest');
    expect(sim.state.field.touchedChests.length).toBe(NONE);
    expect(sim.state.xp.handQueue.length).toBe(ONCE);
    sim.step([{ type: 'prompt', prompt: 'chestCollect' }]);
    expect(sim.state.run.overlay?.kind).toBe('hand');
    expect(sim.state.xp.handQueue.length).toBe(NONE);
    expect(sim.state.clock.tick).toBe(END);
    expect(checkReplay(sim.replay(), modules).equal).toBe(true);
  });

  it('the gate after a closed overlay opens neither while the word says true: the rider is told the rewards closed, the world goes on, and what waits opens on the first tick the word says false', () => {
    // A boss of the test whose word is a switch of the test: a chest and two hands come on one tick with
    // the word false, so the chest opens; the word turns true under the open chest.
    const says = { now: false };
    const log: string[] = [];
    const base: Modules = { ...testModules({ made: NONE }, { hands: [EARNED, EARNED], chests: [EARNED] }), boss: { ...stubBoss, falling: () => says.now } };
    const sim = testSim(spied(base, log));
    to(sim, EARNED);
    expect(sim.state.run.overlay?.kind).toBe('chest');
    expect(sim.state.xp.handQueue.length).toBe(TWO);
    says.now = true;
    log.length = NONE;
    sim.step([{ type: 'prompt', prompt: 'chestCollect' }]);
    expect(sim.state.run.overlay).toBeNull();
    expect(sim.state.xp.handQueue.length).toBe(TWO);
    expect(log.indexOf('chests.overlayInput')).toBe(NONE);
    expect(log.indexOf('boss.falling')).toBe(ONCE);
    expect(log.indexOf('rider.rewardsClosed')).toBe(TWO);
    expect(log).not.toContain('cards.openHand');
    to(sim, sim.state.clock.tick + TWO);
    expect(sim.state.run.overlay).toBeNull();
    expect(sim.state.xp.handQueue.length).toBe(TWO);
    says.now = false;
    sim.step();
    expect(sim.state.run.overlay?.kind).toBe('hand');
    expect(sim.state.xp.handQueue.length).toBe(ONCE);
  });

  it('with no word, and with the stub\'s false, the hand opens on the tick it is earned on, and the two rides\' checkpoints are the same', () => {
    const rides = [bareBoss(), stubBoss].map((boss) => {
      const { sim } = simOf(boss, [EARNED], []);
      to(sim, EARNED);
      expect(sim.state.run.overlay?.kind).toBe('hand');
      expect(sim.state.xp.handQueue.length).toBe(NONE);
      return sim.state.log.checkpoints.map((c) => ({ tick: c.tick, why: c.why, hash: c.hash }));
    });
    expect(rides[NONE]!.length).toBeGreaterThan(NONE);
    expect(rides[ONCE]).toEqual(rides[NONE]);
  });
});
