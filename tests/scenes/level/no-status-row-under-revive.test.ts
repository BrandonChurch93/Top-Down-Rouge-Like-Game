// NO ROW OF STATUS MARKS WHILE THE REVIVE PROMPT IS UP (the lead's ruling of Dec 8, 2026, 10:53 AM MT, on the
// marks' painter's stills of a real ride: "NO STATUS ROW IS LISTED FOR ANY BODY WHILE THE REVIVE PROMPT IS UP,
// plain foe or body with a health mark, by the word that hides the bars ... what stands by the fallen knight
// reads as his. Every row is listed again at the step the prompt closes, the row of a body with a health
// mark over its mark as before."). It stands in the place of the scene's pick of 9:42 AM MT (the row over the
// body's own top while the prompt hides the health marks), by which the row of a body with a health mark
// came down its mark's height in one step as the prompt opened and went up again as it closed.
// The prompt is the rules' overlay of the kind `revive` (src/sim/contract/types.ts, ReviveOverlay), laid here
// as no-bar-under-revive.test.ts lays it; the bed is that file's. Under a hand or a chest the rows stay.
// No number of the game is typed: the words are the rules' by name, every length is read from the list.
import { afterEach, describe, expect, it } from 'vitest';
import type { Enemy, Overlay, SimEvent, State } from '../../../src/sim/contract/index';
import { ROW_STATUSES } from '../../../src/sim/weapons/frame';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { FACING_MARK_LOOK, FORMS_WITH_HEALTH, barAtTopShows } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { ANY, register, unregister } from '../../../src/world/index';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

/** The limit of a test of this file, in milliseconds: it reads no pack and rides no loop. */
const TEST_MS = 60_000;
const NONE: SimEvent[] = [];
const REVIVE: Overlay['kind'] = 'revive';
/** What stands between two words of the row's look (status-row.test.ts, BETWEEN). */
const BETWEEN = ' ';
/** How many steps the prompt is held up: more than one, so that a step under it is neither its first nor its last. No measure of the game. */
const STEPS_UNDER = 3;

/** Every look of the row: every set of the rules' five but the empty one, in the row's order. */
const ROW_LOOKS: string[] = [];
for (let mask = 1; mask < 1 << ROW_STATUSES.length; mask++) ROW_LOOKS.push(ROW_STATUSES.filter((_, i) => (mask & (1 << i)) !== 0).join(BETWEEN));
const isRow = (it: DrawItem): boolean => it.kind === 'status' && ROW_LOOKS.includes(it.look);

/** A painter answers every look of the row (the marks' painter's piece, stood in for by one that lays nothing). */
function paint(): void {
  for (const look of ROW_LOOKS) register('status', look, ANY, () => {});
}
afterEach(() => {
  for (const look of ROW_LOOKS) unregister('status', look, ANY);
});

/** The body shows these words of the row beside what it showed. */
const show = (e: Enemy, words: readonly string[]): void => { e.shown = [...(e.shown ?? []).filter((w) => !(ROW_STATUSES as readonly string[]).includes(w)), ...words] as NonNullable<Enemy['shown']>; };
/** The prompt as the rider's rules lay it (src/sim/rider/index.ts, the step of a death with a charge left). */
const prompt = (state: State): Overlay => ({ kind: REVIVE, inputFrom: state.run.gateTick });

interface Bed { state: State; model: SceneModel; list(): DrawItem[]; plain: Enemy; marked: Enemy; step(): void }
/** The demo scene with no fight and no overlay, a plain foe and a body with a health mark each showing a word of the row, ticked once. */
function bed(win: (typeof PHASE_1_WINDOWS)[number]): Bed {
  const state = demoScene(aspectOf(win)).state;
  state.boss = null;
  state.run.overlay = null;
  const model = new SceneModel();
  model.tick(state, NONE);
  const first = model.list(state, 0);
  const inView = new Set(first.filter((it) => it.kind === 'enemy').map((it) => it.id));
  const barred = new Set(first.filter((it) => it.kind === 'health').map((it) => it.id));
  const living = state.enemies.filter((e) => !e.gone && inView.has(e.id));
  const plain = living.find((e) => !FORMS_WITH_HEALTH.includes(e.form) && !barred.has(e.id))!;
  const marked = living.find((e) => FORMS_WITH_HEALTH.includes(e.form) && barred.has(e.id) && !barAtTopShows(state, e.id))!;
  expect(plain, `${win}: a plain foe in view`).toBeDefined();
  expect(marked, `${win}: a body with a health mark in view`).toBeDefined();
  show(plain, [ROW_STATUSES[0]!]);
  show(marked, [ROW_STATUSES[0]!, ROW_STATUSES[ROW_STATUSES.length - 1]!]);
  return {
    state, model, plain, marked,
    list: () => copy(model.list(state, 0)),
    // The world stands under an overlay and the gate's ticks go on (Run.gateTick): the scene is ticked with the same world tick.
    step: () => {
      state.run.gateTick++;
      model.tick(state, NONE);
    },
  };
}
/** How far the row's foot stands over its body's own item in a list; undefined where the list holds no row of it. */
function footOf(list: readonly DrawItem[], e: Enemy): number | undefined {
  const row = list.find((it) => isRow(it) && it.id === e.id);
  const body = list.find((it) => it.kind === 'enemy' && it.id === e.id && !it.windPart);
  return row && body ? body.y - row.y : undefined;
}

describe('no row of status marks while the Revive prompt is up (the lead\'s ruling of Dec 8, 2026, 10:53 AM MT)', () => {
  it('RED CONTROL: with no overlay the plain foe and the body with a health mark each bear their row, the second over its mark, in every window of the plan', () => {
    paint();
    for (const win of PHASE_1_WINDOWS) {
      const b = bed(win);
      const list = b.list();
      expect(footOf(list, b.plain), `${win}: the plain foe's row`).toBeDefined();
      expect(footOf(list, b.marked), `${win}: the marked body's row`).toBeDefined();
      const mark = list.find((it) => it.kind === 'health' && it.id === b.marked.id)!;
      const row = list.find((it) => isRow(it) && it.id === b.marked.id)!;
      expect(mark, `${win}: its health mark`).toBeDefined();
      // Up the screen is the lesser y: the row's foot stands over the mark's middle.
      expect(row.y, `${win}: the row over its mark`).toBeLessThan(mark.y);
    }
  }, TEST_MS);

  it('a body that shows a status the step before the prompt opens lists no row at any step under it; at the step it closes its row is listed with the foot it had the step before the prompt, measured from its body', () => {
    paint();
    for (const win of PHASE_1_WINDOWS) {
      const b = bed(win);
      // The step before the prompt.
      b.step();
      const before = b.list();
      const feet = [b.plain, b.marked].map((e) => footOf(before, e));
      for (const foot of feet) expect(foot, `${win}: a row the step before`).toBeDefined();
      const rowsBefore = before.filter(isRow).map((it) => `${it.id} ${it.look} ${it.x} ${it.y} ${it.value}`);
      // The step the prompt opens: none, on its first picture, with no tick of the scene between.
      b.state.run.overlay = prompt(b.state);
      expect(b.list().filter(isRow).map((it) => it.id), `${win}: no row on the prompt's first picture`).toEqual([]);
      for (let n = 0; n < STEPS_UNDER; n++) {
        b.step();
        expect(b.list().filter(isRow).map((it) => it.id), `${win}: no row at step ${n} under the prompt`).toEqual([]);
      }
      // The step it closes: every row again, each with the foot it had.
      b.state.run.overlay = null;
      b.step();
      const after = b.list();
      expect([b.plain, b.marked].map((e) => footOf(after, e)), `${win}: each row's foot over its body, as the step before the prompt`).toEqual(feet);
      expect(after.filter(isRow).map((it) => `${it.id} ${it.look} ${it.x} ${it.y} ${it.value}`), `${win}: every row as it stood`).toEqual(rowsBefore);
      const mark = after.find((it) => it.kind === 'health' && it.id === b.marked.id)!;
      const row = after.find((it) => isRow(it) && it.id === b.marked.id)!;
      expect(row.y, `${win}: the marked body's row over its mark again`).toBeLessThan(mark.y);
    }
  }, TEST_MS);

  it('takes nothing else from the list: every item that is no bar and no row stands as it stands under another overlay, where the rows stay', () => {
    paint();
    const b = bed(PHASE_1_WINDOWS[0]);
    // The quiet mark of his facing goes with the bar under his mount (no-bar-under-revive.test.ts): no part of this holding.
    const strip = (): string[] => b.list().filter((o) => o.kind !== 'health' && !isRow(o) && !(o.kind === 'warning' && o.look === FACING_MARK_LOOK)).map((o) => `${o.kind} ${o.id} ${o.look} ${o.form} ${o.x} ${o.y} ${o.size} ${o.value} ${o.flags}`);
    b.state.run.overlay = { kind: 'hand', inputFrom: b.state.run.gateTick } as unknown as Overlay;
    const underHand = strip();
    const rowsUnderHand = b.list().filter(isRow).length;
    expect(rowsUnderHand, 'the rows stay under a hand').toBeGreaterThan(1);
    b.state.run.overlay = prompt(b.state);
    expect(strip()).toEqual(underHand);
    expect(b.list().filter(isRow).length, 'no row under the prompt').toBe(0);
  }, TEST_MS);

  it('under a Level up hand and under a chest the rows stay, each where it stood: the ruling names the Revive prompt alone', () => {
    paint();
    for (const kind of ['hand', 'chest'] as const) {
      const b = bed(PHASE_1_WINDOWS[0]);
      const feet = [b.plain, b.marked].map((e) => footOf(b.list(), e));
      // Only the overlay's kind is read by the scene's list here; the rest of it is the rules' own.
      b.state.run.overlay = { kind, inputFrom: b.state.run.gateTick } as unknown as Overlay;
      b.step();
      expect([b.plain, b.marked].map((e) => footOf(b.list(), e)), kind).toEqual(feet);
      for (const foot of feet) expect(foot, kind).toBeDefined();
    }
  }, TEST_MS);
});
