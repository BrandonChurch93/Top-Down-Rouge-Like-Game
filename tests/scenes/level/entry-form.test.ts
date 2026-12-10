// THE FORM OF A CALL'S ENTRY MARKS ON THE ITEM, entryForm (the mapper's row O2238; the marks' painter's ask of
// Dec 9, 2026, 6:30 PM MT; the contract's builder's word at e8842b39c2de7869da5f0c42f8ae70897e277d30, read by
// git show: src/contracts/world.ts, WorldItem.entryForm, "kind warning, the look `entry` ... alone: the form
// the land's card draws the call's marks in, as the rules say it (src/sim/contract/types.ts, EntryMarks.form)
// ... The same word on every mark of the call, on every picture of its tell and of its strike. A field of
// its own and not `form`, which holds the mark's phase"; "Absent: a call that names no form (the plain
// mark) ... and every other item").
// The word of the rules and the word of the item are not under this branch yet: the test lays the one by a
// cast and reads the other by its name. The ticks are the test's own (a life of the scene's), no number of
// the game.
import { describe, expect, it } from 'vitest';
import { ticksOf } from '../../../src/sim/contract/index';
import type { EntryMarks, State } from '../../../src/sim/contract/index';
import { PHASE_1_BODIES, demoScene } from '../../../src/scenes/level/dev/demo-state';
import { ENTRY_MARK_LOOK } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { LIFE_S } from '../../../src/scenes/level/standin-style';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

/** The limit of a test of this file, in milliseconds: a made-up call walked tick by tick (a named number of its own). */
const TEST_MS = 60_000;
/** The word of a form: the test's own, no land's. */
const FORM = 'a form of the test';
const SPAN = ticksOf(LIFE_S.number);
const said = (it: DrawItem): string | undefined => (it as unknown as { entryForm?: string }).entryForm;
const entries = (list: DrawItem[]): DrawItem[] => list.filter((it) => it.kind === 'warning' && it.look === ENTRY_MARK_LOOK);

/** A call of the test told on the demo state's fight: its points on the ring, its ticks from now, and the form where one is named. */
function call(state: State, form?: string): EntryMarks {
  const fight = state.boss!;
  const ring = fight.ring!;
  const n = PHASE_1_BODIES.length;
  const marks = Array.from({ length: n }, (_, k) => ({ x: ring.x + Math.cos((k * 2 * Math.PI) / n) * ring.r, y: ring.y + Math.sin((k * 2 * Math.PI) / n) * ring.r }));
  const from = state.clock.tick;
  const told = (form === undefined ? { marks, from, liveAt: from + SPAN, endAt: from + 2 * SPAN } : { marks, from, liveAt: from + SPAN, endAt: from + 2 * SPAN, form }) as EntryMarks;
  fight.entryMarks = told;
  return told;
}

describe('the form of a call\'s entry marks on the item (row O2238)', () => {
  it('every mark of a call that names a form says it, on every picture of its tell and of its strike; `form` stays the phase; no other item says one', () => {
    const state = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state;
    const model = new SceneModel();
    const told = call(state, FORM);
    let seen = 0;
    for (let tick = told.from; tick < told.endAt; tick++) {
      state.clock.tick = tick;
      model.tick(state, []);
      for (const alpha of [0, 0.5]) {
        const list = copy(model.list(state, alpha));
        const marks = entries(list);
        expect(marks.length, `tick ${tick}`).toBe(told.marks.length);
        for (const it of marks) {
          expect(said(it), `tick ${tick}`).toBe(FORM);
          expect(it.form).toBe(tick < told.liveAt ? 'tell' : 'live');
          seen++;
        }
        for (const it of list) if (!marks.includes(it)) expect(said(it), `${it.kind} ${it.look}`).toBeUndefined();
      }
    }
    expect(seen).toBe((told.endAt - told.from) * 2 * told.marks.length);
  }, TEST_MS);

  it('a call that names no form says none: the plain mark; and none is left on an item from the picture before', () => {
    const state = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state;
    const model = new SceneModel();
    call(state, FORM);
    model.tick(state, []);
    expect(entries(copy(model.list(state, 0))).map(said)).toEqual(PHASE_1_BODIES.map(() => FORM));
    // The next call names none: the same items of the scene's pool, and no word on any.
    state.clock.tick++;
    const plain = call(state);
    expect('form' in plain).toBe(false);
    model.tick(state, []);
    const list = copy(model.list(state, 0));
    expect(entries(list).length).toBe(PHASE_1_BODIES.length);
    for (const it of list) expect(said(it), `${it.kind} ${it.look}`).toBeUndefined();
  }, TEST_MS);
});
