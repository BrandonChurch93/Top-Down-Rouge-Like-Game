// THE CONTRACT'S T49 WORDS OF A RAISED BARRIER, read by the scene (the lead's yes of Dec 5, 2026, 11:11 AM MT,
// on the scene's asks of 8:41 AM MT; src/sim/contract/types.ts, Barrier.what and Barrier.from, BARRIER_ENDS;
// events.ts, barrierEnded; src/contracts/world.ts, WorldItem.what):
//  - WHAT it is (Barrier.what) is handed on as the item's `what`: standing, its foot, and gone;
//  - the tick it was RAISED (Barrier.from) is the item's `since`, also where the scene never saw it come;
//  - HOW it ended (the event barrierEnded) stands over the scene's reading of two ticks: 'shattered' is
//    shattered whenever it went, 'spent' is spent whenever it went; 'lowered' is spent whenever it went
//    too (src/contracts/world.ts, WorldItem, R181: "told 'lowered' it says 'spent'"): the scene's switch
//    (gone-barriers.ts, LOWERED_IS_SPENT) is ON since the lords' rows say 'sunk' themselves (O3163);
//  - R181's two words (the lead's ruling ct84 of Dec 10, 2026; src/contracts/world.ts, WorldItem, (C) GONE:
//    "`state` is 'shattered' on `how` 'shattered', 'sunk' on `how` 'sunk' ... on `how` 'moved' NOTHING ENDED
//    and NO gone item is listed"; "a row told 'sunk' SINKS WHERE IT STOOD"; told 'shattered' a row lies
//    flat "as every other barrier"): 'sunk' says the state sunk and a row sinks; 'moved' lists nothing.
// The states are the scene's demo state with barriers laid by hand and the event made by the contract's own
// maker (barrierEnd); it is no ride. No number of the game is typed: every length is the knight's radius,
// every time the scene's own named length.
import { afterEach, describe, expect, it } from 'vitest';
import { BARRIER_ENDS, BARRIER_WHATS, barrierEnd } from '../../../src/sim/contract/index';
import type { Barrier, BarrierEndHow, SimEvent, State } from '../../../src/sim/contract/index';
import { lowerBarrier } from '../../../src/sim/field/barriers';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { BARRIER_END, BARRIER_GONE_TICKS, BARRIER_SINK_TICKS, LOWERED_IS_SPENT } from '../../../src/scenes/level/gone-barriers';
import { BARRIER, riderRadius } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { BARRIER_FOOT_FORM } from '../../../src/scenes/level/wall-foot';
import { register, unregister } from '../../../src/world/index';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

/** A test's own limit: a demo state and a list, nothing rides the loop. */
const TEST_MS = 60_000;
const R = riderRadius();
/** The ticks a made barrier lives, in shows of a gone one: longer than a show, so that an early end is early. */
const LIFE_SHOWS = 3;
// The words of an end this file holds a reading of: a new word of BARRIER_ENDS fails in a test of its own name.
const READ_WORDS: readonly BarrierEndHow[] = ['spent', 'lowered', 'shattered', 'sunk', 'moved'];
// The state a gone item says of a sinking (src/contracts/world.ts, R181: "`state` 'sunk'").
const SUNK_STATE = 'sunk';
// Each word is ended twice: before the barrier's time, and in the first tick at it.
const TIMES: readonly boolean[] = [true, false];

let painted: string[] = [];
function paint(form = ''): void {
  // Two painters that are not the same one: the foot's own is told from the look's (model.ts lists a foot only then).
  register('solid', BARRIER, form, form === '' ? () => {} : () => {});
  painted.push(form);
}
afterEach(() => {
  for (const form of painted) unregister('solid', BARRIER, form);
  painted = [];
});

function raise(state: State, shape: Barrier['shape'], more: Partial<Barrier> = {}, life = BARRIER_GONE_TICKS * LIFE_SHOWS): Barrier {
  const id = -1 - (state.field.barriers?.length ?? 0);
  const b: Barrier = { id, class: 'barrier', shape, until: state.clock.tick + life, owner: 'boss', ...more };
  state.field.barriers = [b, ...(state.field.barriers ?? [])];
  return b;
}
function step(model: SceneModel, state: State, events: SimEvent[] = []): void {
  state.clock.tick++;
  model.tick(state, events);
}
/** The barrier is taken off as the field does it, with the end's own word as the field sends it. */
function end(model: SceneModel, state: State, b: Barrier, how: BarrierEndHow): void {
  const told: SimEvent = { ...barrierEnd(b, how), tick: state.clock.tick + 1 };
  expect(lowerBarrier(state, b.id)).toBe(true);
  step(model, state, [told]);
}
const own = (list: readonly DrawItem[], id: number, form = ''): DrawItem | undefined => list.find((it) => it.kind === 'solid' && it.id === id && it.form === form);
const firstBody = (list: readonly DrawItem[]): number => list.findIndex((it) => it.kind === 'hazard' || it.kind === 'warning' || it.kind === 'enemy' || it.kind === 'rider');
const rowShape = (state: State): Barrier['shape'] => ({ kind: 'capsule', x: state.rider.pos.x, y: state.rider.pos.y + R * 2, hx: R * 6, hy: 0, r: R / 2 });
const roundShape = (state: State): Barrier['shape'] => ({ kind: 'circle', x: state.rider.pos.x + R * 4, y: state.rider.pos.y - R * 3, r: R });

describe('the contract\'s words of a raised barrier, on its item', () => {
  it('WHAT and FROM: the item and its foot say the barrier\'s word and the tick of its raise, also where the scene never saw it come; one with neither says neither', () => {
    paint();
    paint(BARRIER_FOOT_FORM);
    for (const what of BARRIER_WHATS) {
      const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]));
      const state = dev.state;
      const model = new SceneModel();
      // Laid before the scene's first tick: it never saw either come.
      const from = state.clock.tick - BARRIER_GONE_TICKS;
      const said = raise(state, rowShape(state), { what, from });
      const plain = raise(state, roundShape(state));
      model.tick(state, dev.events);
      for (let k = 0; k < 2; k++) {
        const list = copy(model.list(state, k / 2));
        for (const form of ['', BARRIER_FOOT_FORM]) {
          expect(own(list, said.id, form), `${what}, form '${form}'`).toMatchObject({ what, since: from, until: said.until });
          const bare = own(list, plain.id, form)!;
          expect(bare.what).toBeUndefined();
          expect(bare.since).toBeUndefined();
        }
        step(model, state);
      }
    }
  }, TEST_MS);

  it('THE SWITCH IS ON (O3163): a lord\'s rows say their own word of the end, so a barrier told lowered is read as spent', () => {
    expect(LOWERED_IS_SPENT).toBe(true);
  });

  // One test a word of the list: a word the scene reads wrongly fails by its own name.
  for (const how of BARRIER_ENDS) {
    it(`HOW IT ENDED, told ${how}: the event's word stands over the scene's reading of two ticks, for a row and a round one, ended early and at their time; the word of what it is stays on the gone item`, () => {
      expect(READ_WORDS, 'a word of an end this file holds no reading of').toContain(how);
      paint();
      const what = BARRIER_WHATS[0];
      const seen: string[] = [];
      for (const early of TIMES) {
        const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]));
        const state = dev.state;
        const model = new SceneModel();
        model.tick(state, dev.events);
        const life = early ? BARRIER_GONE_TICKS * LIFE_SHOWS : 2;
        const long = raise(state, rowShape(state), { what }, life);
        const round = raise(state, roundShape(state), {}, life);
        step(model, state);
        const stood = state.clock.tick;
        expect(own(copy(model.list(state, 0)), long.id)).toMatchObject({ what, since: stood });
        // Both go in the same tick, by the same word: before their time, or in the first tick at it.
        const toldLong: SimEvent = { ...barrierEnd(long, how), tick: state.clock.tick + 1 };
        const toldRound: SimEvent = { ...barrierEnd(round, how), tick: state.clock.tick + 1 };
        expect(lowerBarrier(state, long.id)).toBe(true);
        expect(lowerBarrier(state, round.id)).toBe(true);
        step(model, state, [toldLong, toldRound]);
        const went = state.clock.tick;
        expect(went < long.until).toBe(early);
        // The word of the end: the event's own, WHENEVER it went, before its time or on the very tick of its
        // until (the lords' pike rows go on that tick at every plain end of a Pike Wall and say 'sunk' there
        // themselves: src/sim/boss/lords/frame.ts, SOLID_PROP_END).
        // R181: 'sunk' says the state sunk; told 'shattered' is shattered; told 'lowered' it says 'spent'
        // (O3163: the switch is on, this test reads it no more). A ROW SINKS where it is told 'sunk' alone;
        // told 'shattered' or 'lowered' it lies flat as every other barrier.
        const broke = how === 'sunk';
        const word: string = how === 'sunk' ? SUNK_STATE : how === 'shattered' ? BARRIER_END.shattered : BARRIER_END.spent;
        const list = copy(model.list(state, 1 / 2));
        if (how === 'moved') {
          // Nothing ended: no gone item, flat or among the bodies, in the tick it left the list or after.
          expect(own(list, long.id), `${how}, early ${early}: the row`).toBeUndefined();
          expect(own(list, round.id), `${how}, early ${early}: the round one`).toBeUndefined();
          step(model, state);
          const after = copy(model.list(state, 1 / 2));
          expect(own(after, long.id), `${how}, early ${early}: the row, a tick on`).toBeUndefined();
          expect(own(after, round.id), `${how}, early ${early}: the round one, a tick on`).toBeUndefined();
          seen.push(`${how} ${early ? 'early' : 'at its time'}: no gone item`);
          continue;
        }
        const row = own(list, long.id)!;
        const block = own(list, round.id)!;
        expect(row, `${how}, early ${early}: the row`).toMatchObject({ brokenAt: went, state: word, what });
        expect(block, `${how}, early ${early}: the round one`).toMatchObject({ brokenAt: went, state: word });
        expect(block.what).toBeUndefined();
        // A row that sinks stands where it stood, among the bodies, by the sinking's length; every other end lies flat by the show's.
        const k = list.indexOf(row);
        if (broke) {
          expect(k).toBeGreaterThan(firstBody(list));
          expect(row.t).toBeCloseTo(1 / 2 / BARRIER_SINK_TICKS, 12);
        } else {
          expect(k).toBeLessThan(firstBody(list));
          expect(row.t).toBeCloseTo(1 / 2 / BARRIER_GONE_TICKS, 12);
        }
        expect(list.indexOf(block)).toBeLessThan(firstBody(list));
        expect(block.t).toBeCloseTo(1 / 2 / BARRIER_GONE_TICKS, 12);
        seen.push(`${how} ${early ? 'early' : 'at its time'}: ${word}${broke ? ', the row sinks' : ''}`);
      }
      console.log(`barrier-end-word: ${seen.join('; ')}`);
      expect(seen.length).toBe(TIMES.length);
    }, TEST_MS);
  }

  it('WITH NO WORD OF THE END (a stream that holds none) the scene\'s reading of the two ticks stands: early is shattered, at its time spent', () => {
    paint();
    for (const early of [true, false]) {
      const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]));
      const state = dev.state;
      const model = new SceneModel();
      model.tick(state, dev.events);
      const b = raise(state, roundShape(state), {}, early ? BARRIER_GONE_TICKS * LIFE_SHOWS : 2);
      step(model, state);
      expect(lowerBarrier(state, b.id)).toBe(true);
      step(model, state);
      expect(own(copy(model.list(state, 0)), b.id)).toMatchObject({ state: early ? BARRIER_END.shattered : BARRIER_END.spent });
    }
    // `end` is the helper of the test above's one case, kept honest here: a told end of one barrier alone.
    const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]));
    const model = new SceneModel();
    model.tick(dev.state, dev.events);
    const b = raise(dev.state, roundShape(dev.state));
    step(model, dev.state);
    end(model, dev.state, b, 'spent');
    expect(own(copy(model.list(dev.state, 0)), b.id)).toMatchObject({ state: BARRIER_END.spent });
  }, TEST_MS);
});
