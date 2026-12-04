// A hit no weapon of the rider dealt (kit/REQUESTS.md R109; the lead's order of Dec 4, 2026, 11:51 AM MT:
// "for a hit whose source is the enemy, no trace item and no jolt; the flash and the spark stay. The number
// waits on the manager's word (my pick to it: none in any setting); build it so that one line switches it").
// The rules say such a hit by the event's own word (src/sim/contract/events.ts, enemyHit: "a hit no weapon of
// the rider dealt (the Sapper's blast, the Dead Fuse) says `source: 'enemy'`; such a hit is credited to no
// weapon, whatever `weapon` holds"; `weapon` may be null on it).
// Every expected number is read from the made list itself, from the data or from a named word of kinds.ts;
// none is typed.
import { describe, expect, it, vi } from 'vitest';
import type { SimEvent, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { ENEMY_HIT_NUMBERED, FLAG, damageNumbersWord, hitNumbered, shakeNumbers } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

/** The limit of a test of this file, in milliseconds: it reads no pack and rides no loop (the lead's rule of Dec 4, 2026, 1:22 AM MT: a named number of its own). */
const TEST_MS = 60_000;

type Hit = Extract<SimEvent, { type: 'enemyHit' }>;
/** The words of the setting damage_numbers (game-plan/GAME-PLAN-settings.md l.38). */
const NUMBER_WORDS = ['off', 'big_hits', 'all'] as const;

/** The shake's numbers as the scene reads them from the data. */
const SHAKE_BY = shakeNumbers();

interface Seen { list: DrawItem[]; shakeL: number; /** The jolts the model asked of itself at the hit's tick, each its length in L. */ jolts: number[]; body: DrawItem; /** The knight's place and the struck body's, as the rules hold them at the hit. */ from: { x: number; y: number }; to: { x: number; y: number } }

/** One hit on a body of the demo scene, on a model of its own: the list of the picture of that tick and the shake's strength. */
function seenAfter(window: (typeof PHASE_1_WINDOWS)[number], form: 'regular' | 'boss', over: Partial<Hit>): Seen {
  const state: State = demoScene(aspectOf(window)).state;
  const body = state.enemies.find((e) => e.form === form && !e.gone && e.hp > 0)!;
  const model = new SceneModel();
  // A first tick with nothing in it: the model has seen the state, as a scene under way has.
  state.clock.tick++;
  model.tick(state, []);
  state.clock.tick++;
  const hit: Hit = { type: 'enemyHit', tick: state.clock.tick, id: body.id, weapon: state.meta.start.loadout.starter, amount: body.maxHp, crit: false, pos: { ...body.pos }, ...over };
  // The jolt is counted where the model asks it: the data's light hit is 0 L today (camera_shake_light_hit_min_L
  // and _max_L), so the shake's strength alone could not tell a jolt asked from one not asked.
  const asked = vi.spyOn(model as unknown as { jolt(amountL: number): void }, 'jolt');
  model.tick(state, [hit]);
  const jolts = asked.mock.calls.map(([amountL]) => amountL);
  asked.mockRestore();
  const list = copy(model.list(state, 0));
  // The shake is read at the picture that stands on the hit's own tick (tests/scenes/level/model.test.ts reads it so).
  model.list(state, 1);
  return { list, shakeL: model.shake.amplitudeL, jolts, body: list.find((i) => i.kind === 'enemy' && i.id === body.id)!, from: { ...state.rider.pos }, to: { ...body.pos } };
}
const kindsOf = (s: Seen, kind: string): DrawItem[] => s.list.filter((i) => i.kind === kind);

describe('a hit whose source is the enemy (R109)', () => {
  it('RED CONTROL: a weapon\'s hit lists a trace from the knight to the body, a spark at the body, the flash on the body, and jolts the screen, in every window of Phase 1', () => {
    for (const window of PHASE_1_WINDOWS) {
      const s = seenAfter(window, 'regular', {});
      const traces = kindsOf(s, 'trace');
      expect(traces.length, window).toBe(1);
      expect([traces[0]!.x, traces[0]!.y, traces[0]!.x2, traces[0]!.y2], window).toEqual([s.from.x, s.from.y, s.to.x, s.to.y]);
      expect(kindsOf(s, 'spark').length, window).toBe(1);
      expect(s.body.flags & FLAG.flash, window).toBe(FLAG.flash);
      // One jolt, a plain light hit's, and the shake it makes at the player's own share.
      expect(s.jolts, window).toEqual([SHAKE_BY.lightMinL]);
      expect(s.shakeL, window).toBeCloseTo(SHAKE_BY.lightMinL * SHAKE_BY.share);
      expect(seenAfter(window, 'regular', { crit: true }).jolts, window).toEqual([SHAKE_BY.lightMaxL]);
    }
  }, TEST_MS);

  it('lists no trace and jolts nothing; the spark, the flash and the hit\'s tick on the body stay as a weapon\'s hit has them, with `weapon` null or a weapon\'s id alike', () => {
    for (const window of PHASE_1_WINDOWS) {
      const byWeapon = seenAfter(window, 'regular', {});
      for (const over of [{ weapon: null, source: 'enemy' }, { source: 'enemy' }, { source: 'enemy', crit: true }] satisfies Partial<Hit>[]) {
        const s = seenAfter(window, 'regular', over);
        const says = `${window}, ${JSON.stringify(over)}`;
        expect(kindsOf(s, 'trace'), says).toEqual([]);
        expect(s.jolts, says).toEqual([]);
        expect(s.shakeL, says).toBe(0);
        const sparks = kindsOf(s, 'spark');
        const theirs = kindsOf(byWeapon, 'spark');
        expect(sparks.length, says).toBe(theirs.length);
        expect([sparks[0]!.x, sparks[0]!.y, sparks[0]!.look, sparks[0]!.size], says).toEqual([theirs[0]!.x, theirs[0]!.y, theirs[0]!.look, theirs[0]!.size]);
        expect(s.body.flags & FLAG.flash, says).toBe(FLAG.flash);
        expect(s.body.hitAt, says).toBe(byWeapon.body.hitAt);
        expect(s.body.hitAt, says).toBeDefined();
      }
    }
  }, TEST_MS);

  it('the spark of such a hit says no way of a blow from the knight: its angle is that of a spark with no way', () => {
    // A body right of the knight and a body left of him would carry two ways under the knight's blow; a
    // blast's spark carries one, whatever side the body stands on.
    const state: State = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state;
    const bodies = state.enemies.filter((e) => !e.gone && e.hp > 0);
    const right = bodies.find((e) => e.pos.x > state.rider.pos.x && e.pos.y !== state.rider.pos.y)!;
    const left = bodies.find((e) => e.pos.x < state.rider.pos.x && e.pos.y !== state.rider.pos.y)!;
    expect(right).toBeDefined();
    expect(left).toBeDefined();
    const angleOf = (id: number, over: Partial<Hit>): number => {
      const model = new SceneModel();
      const body = state.enemies.find((e) => e.id === id)!;
      model.tick(state, [{ type: 'enemyHit', tick: state.clock.tick, id, weapon: null, amount: body.maxHp, crit: false, pos: { ...body.pos }, ...over }]);
      return copy(model.list(state, 0)).find((i) => i.kind === 'spark')!.angle;
    };
    // RED CONTROL: a weapon's blow on the two bodies has two ways.
    const starter = state.meta.start.loadout.starter;
    expect(angleOf(right.id, { weapon: starter })).not.toBe(angleOf(left.id, { weapon: starter }));
    expect(angleOf(right.id, { source: 'enemy' })).toBe(angleOf(left.id, { source: 'enemy' }));
  }, TEST_MS);

  it('gives such a hit a number by ONE word of kinds.ts (ENEMY_HIT_NUMBERED), in every word of damage_numbers, on a plain body and a boss\'s, plain and crit', () => {
    // The rule, pure: a weapon's hit as the setting says; an enemy's hit as the one word says of the same.
    for (const word of NUMBER_WORDS) {
      const expected = { off: [false, false], big_hits: [false, true], all: [true, true] }[word];
      expect([hitNumbered(word, false, false), hitNumbered(word, true, false)], word).toEqual(expected);
      for (const big of [false, true]) expect(hitNumbered(word, big, true), `${word}, big ${big}`).toBe(ENEMY_HIT_NUMBERED && hitNumbered(word, big, false));
    }
    expect(() => hitNumbered('no word of the setting', true, false)).toThrow(/damage_numbers/);
    // The model, at the setting's own word: the numbers of a weapon's hit, and of an enemy's hit by the word.
    const word = damageNumbersWord();
    for (const form of ['regular', 'boss'] as const) {
      for (const crit of [false, true]) {
        const byWeapon = kindsOf(seenAfter(PHASE_1_WINDOWS[0], form, { crit }), 'number').length;
        const byEnemy = kindsOf(seenAfter(PHASE_1_WINDOWS[0], form, { crit, weapon: null, source: 'enemy' }), 'number').length;
        expect(byEnemy, `${word}, ${form}, crit ${crit}`).toBe(ENEMY_HIT_NUMBERED ? byWeapon : 0);
      }
    }
    // RED CONTROL: at this setting a weapon's hit of some kind is numbered, unless the setting is `off`.
    const some = kindsOf(seenAfter(PHASE_1_WINDOWS[0], 'boss', { crit: true }), 'number').length;
    expect(some > 0).toBe(word !== 'off');
  }, TEST_MS);
});
