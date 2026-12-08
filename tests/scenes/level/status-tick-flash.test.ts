// A TICK OF A STATUS TAKES NO FLASH OF A BLOW (the lead's row of Dec 6, 2026, 9:57 PM MT, from the lords'
// builder's ride of Castellan Vane's V1 with the Greatsword: "the cap on a body's flashes let a Bleed's tick
// of 0.09 flash the lord on steps 3 and 4 and then held back the flash of the sword's blow of 9 at step 9").
// The contract's word (src/sim/contract/events.ts, the event enemyHit; the manager's BUILD-55, point 5, and
// BUILD-57, point 3): "a tick of a status (EnemyHit.kind 'status') is no blow ... A reader that gives a cue
// for a blow gives none where the key stands"; the flash is the plan's cue of a hit
// (game-plan/GAME-PLAN-settings.md l.97: "enemies play 0.05 s `HitFlash` and recoil"). So a tick begins no
// flash and takes no start of the cap (kinds.ts, hitFlashMostPerS): the blow after it flashes as if the
// tick had not been. Its trace from the knight, its spark and the body's recoil go with the flash, cues of a
// blow all three; THE NUMBER STAYS, it is the damage (the lead's ruling of 10:03 PM MT).
// No number of the game is typed: the steps are the cap's own rest and the flash's own length.
import { describe, expect, it } from 'vitest';
import { ticksOf } from '../../../src/sim/contract/index';
import type { SimEvent, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { DAMAGE_NUMBERS, FLAG, FLASHING, hitFlashMostPerS, hitFlashS } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

/** A test's own limit: a demo state and its lists, nothing rides the loop. */
const TEST_MS = 60_000;
/** The rest between two starts of a body's flash, as the model shares a second out (model.ts, flashEveryOn). */
const REST = Math.ceil(ticksOf(1) / hitFlashMostPerS(FLASHING.on));
const FLASH = ticksOf(hitFlashS());

type Body = State['enemies'][number];
const lord = (state: State): Body => state.enemies.find((e) => e.form === 'boss')!;
const regular = (state: State): Body => state.enemies.find((e) => e.form === 'regular' && !e.gone && e.hp > 0)!;

/**
 * A body through `steps` ticks: a tick of a status at each step of `ticks`, a blow at each of `blows` (steps
 * counted from 0). Whether it carries the flash at each step.
 */
function run(pick: (state: State) => Body, steps: number, ticks: readonly number[], blows: readonly number[]): boolean[] {
  const model = new SceneModel();
  model.setFlashing(FLASHING.on);
  const state = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state;
  const body = pick(state);
  const weapon = state.meta.start.loadout.starter;
  const out: boolean[] = [];
  for (let n = 0; n < steps; n++) {
    state.clock.tick++;
    const events: SimEvent[] = [];
    const hit = { type: 'enemyHit', tick: state.clock.tick, id: body.id, weapon, amount: 1, crit: false, pos: { ...body.pos } } as const;
    if (ticks.includes(n)) events.push({ ...hit, kind: 'status' });
    if (blows.includes(n)) events.push({ ...hit });
    model.tick(state, events);
    out.push((copy(model.list(state, 0)).find((it) => it.kind === 'enemy' && it.id === body.id)!.flags & FLAG.flash) !== 0);
  }
  return out;
}
const none = (seen: boolean[]): boolean => seen.every((on) => !on);

describe('a tick of a status takes no flash of a blow', () => {
  it('the bed: a blow flashes the body at its step, for the flash\'s length, and a second blow inside the rest does not (RED CONTROL)', () => {
    expect(REST).toBeGreaterThan(FLASH);
    for (const pick of [lord, regular]) {
      const blow = run(pick, REST, [], [0]);
      expect(blow.slice(0, FLASH).every((on) => on)).toBe(true);
      expect(none(blow.slice(FLASH))).toBe(true);
      // Two blows nearer than the rest: the second is held back, as the cap has it.
      const two = run(pick, REST, [], [0, REST - 1]);
      expect(two[REST - 1]).toBe(false);
    }
  }, TEST_MS);

  it('ticks of a status, alone, flash a body at no step', () => {
    for (const pick of [lord, regular]) {
      const every = Array.from({ length: REST * 2 }, (_, i) => i);
      expect(none(run(pick, REST * 2, every, []))).toBe(true);
    }
  }, TEST_MS);

  it('a blow inside the rest after a tick flashes as if the tick had not been, at every step of the rest', () => {
    for (const pick of [lord, regular]) {
      // The ride's own order: ticks first, the blow some steps on, inside the rest a flash would have asked.
      for (let at = 1; at < REST; at++) {
        const seen = run(pick, at + FLASH, [0, 1], [at]);
        const alone = run(pick, at + FLASH, [], [at]);
        expect(seen, `the blow at step ${at}`).toEqual(alone);
        expect(seen[at], `the blow at step ${at} flashes`).toBe(true);
      }
      // A tick and a blow on one step: the blow's flash.
      expect(run(pick, FLASH, [0], [0])).toEqual(run(pick, FLASH, [], [0]));
    }
  }, TEST_MS);

  it('a tick lists no trace from the knight and no spark and does not throw the body; its number stays (RED CONTROL: a blow lists all three and throws it)', () => {
    /** One hit on a body, a tick of a status or a blow: the kinds listed for it at its step, and whether the body says a hit. */
    const after = (pick: (state: State) => Body, status: boolean): { kinds: string[]; thrown: boolean } => {
      const model = new SceneModel();
      model.setDamageNumbers(DAMAGE_NUMBERS.all);
      const state = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state;
      const body = pick(state);
      model.tick(state, []);
      const kindsBefore = copy(model.list(state, 0)).map((it) => it.kind);
      state.clock.tick++;
      const hit = { type: 'enemyHit', tick: state.clock.tick, id: body.id, weapon: state.meta.start.loadout.starter, amount: 1, crit: false, pos: { ...body.pos } } as const;
      model.tick(state, [status ? { ...hit, kind: 'status' } : hit]);
      const list = copy(model.list(state, 0));
      const count = (kind: string, of: readonly string[]): number => of.filter((k) => k === kind).length;
      const kinds = ['trace', 'spark', 'number'].filter((k) => count(k, list.map((it) => it.kind)) > count(k, kindsBefore));
      return { kinds, thrown: list.find((it) => it.kind === 'enemy' && it.id === body.id)!.hitAt !== undefined };
    };
    for (const pick of [lord, regular]) {
      expect(after(pick, false)).toEqual({ kinds: ['trace', 'spark', 'number'], thrown: true });
      expect(after(pick, true)).toEqual({ kinds: ['number'], thrown: false });
    }
  }, TEST_MS);
});
