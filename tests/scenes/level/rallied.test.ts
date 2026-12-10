// The pennant's item of a body the War Banner's rally stands on (kit/REQUESTS.md R131, ruled by the lead on
// Dec 4, 2026, 9:58 PM MT: "The scene lists an item of kind `status`, look `rallied`, for a living body whose
// `rallyUntil` is past now: last of its marks, `until` its `rallyUntil`, `stateSince` the refresh's tick ...
// listed only when `FX 34` stands"). The effects' painter reads it in src/world/effects/status.ts
// (rallyPennant: the body's id, drawn place, radius, facing and flags; `until`; `stateSince`).
// Nothing here is a number of the game.
import { afterEach, describe, expect, it } from 'vitest';
import type { Enemy, SimEvent, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { STATUS_FROZEN, STATUS_LOOKS, STATUS_RALLIED } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { casesOf } from '../../../src/scenes/level/table';
import { ANY, register, unregister } from '../../../src/world/index';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

/** The limit of a test of this file, in milliseconds: it reads no pack and rides no loop (the lead's rule of Dec 4, 2026, 1:22 AM MT). */
const TEST_MS = 60_000;
const NONE: SimEvent[] = [];
/** The word the effects' painter registers its pennant under (src/world/effects/status.ts, RALLIED_LOOK, on FX 34). */
const PAINTERS_WORD = 'rallied';
let painted = false;
function paint(): void {
  register('status', STATUS_RALLIED, ANY, () => {});
  painted = true;
}
afterEach(() => {
  if (painted) unregister('status', STATUS_RALLIED, ANY);
  painted = false;
});
function bed(): { state: State; model: SceneModel; body: Enemy; list(): DrawItem[]; marksOf(id: number): DrawItem[] } {
  const state = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state;
  const model = new SceneModel();
  model.tick(state, NONE);
  // A plain living body in view that carries no mark of its own.
  const shown = new Set(model.list(state, 0).filter((it) => it.kind === 'enemy').map((it) => it.id));
  const marked = new Set(model.list(state, 0).filter((it) => it.kind === 'status').map((it) => it.id));
  const body = state.enemies.find((e) => !e.gone && e.form === 'regular' && shown.has(e.id) && !marked.has(e.id))!;
  const list = (): DrawItem[] => copy(model.list(state, 0));
  return { state, model, body, list, marksOf: (id) => list().filter((it) => it.kind === 'status' && it.id === id) };
}

describe('R131: the item `rallied` of a body the rally stands on', () => {
  it('is the painter\'s own word, and no look of the scene\'s stand-ins: the stand-in table has no row for it', () => {
    expect(STATUS_RALLIED).toBe(PAINTERS_WORD);
    expect((STATUS_LOOKS as readonly string[]).includes(STATUS_RALLIED)).toBe(false);
    expect(casesOf('status').some(([look]) => look === STATUS_RALLIED)).toBe(false);
  }, TEST_MS);

  it('RED CONTROL: a body with no rally bears no such item, painted or not', () => {
    const b = bed();
    expect(b.body.rallyUntil).toBeUndefined();
    expect(b.marksOf(b.body.id)).toEqual([]);
    paint();
    expect(b.marksOf(b.body.id)).toEqual([]);
  }, TEST_MS);

  it('a living body whose rallyUntil is past now bears one: its id, drawn place, radius, facing and flags, `until` its rallyUntil, no `stateSince` with no refresh', () => {
    paint();
    const b = bed();
    b.body.rallyUntil = b.state.clock.tick + 1;
    const own = b.list().find((it) => it.kind === 'enemy' && it.id === b.body.id && !it.windPart)!;
    const marks = b.marksOf(b.body.id);
    expect(marks.map((m) => m.look)).toEqual([STATUS_RALLIED]);
    const m = marks[0]!;
    expect({ x: m.x, y: m.y, size: m.size, facing: m.facing, flags: m.flags }).toEqual({ x: own.x, y: own.y, size: b.body.radius, facing: own.facing, flags: own.flags });
    expect(m.until).toBe(b.body.rallyUntil);
    expect(m.stateSince).toBeUndefined();
  }, TEST_MS);

  it('`stateSince` is the tick the refresh last passed over the body (Enemy.rallyRefreshedAt)', () => {
    paint();
    const b = bed();
    b.body.rallyUntil = b.state.clock.tick + 10;
    b.body.rallyRefreshedAt = b.state.clock.tick - 1;
    expect(b.marksOf(b.body.id)[0]!.stateSince).toBe(b.body.rallyRefreshedAt);
  }, TEST_MS);

  it('none once rallyUntil is now or before it, and none for a body that is gone', () => {
    paint();
    const b = bed();
    b.body.rallyUntil = b.state.clock.tick;
    expect(b.marksOf(b.body.id)).toEqual([]);
    b.body.rallyUntil = b.state.clock.tick - 1;
    expect(b.marksOf(b.body.id)).toEqual([]);
    b.body.rallyUntil = b.state.clock.tick + 5;
    expect(b.marksOf(b.body.id).length).toBe(1);
    b.body.gone = true;
    expect(b.marksOf(b.body.id)).toEqual([]);
  }, TEST_MS);

  it('it is the last of the body\'s marks, after the slow\'s, the stun\'s, the gold\'s and the ice, and right before whatever follows the body', () => {
    paint();
    const b = bed();
    // A body of the demo scene that bears marks already, and a frozen one.
    const marked = b.state.enemies.filter((e) => !e.gone && b.marksOf(e.id).length > 0);
    expect(marked.length).toBeGreaterThan(0);
    for (const e of marked) e.rallyUntil = b.state.clock.tick + 5;
    b.body.shown = [STATUS_FROZEN];
    b.body.rallyUntil = b.state.clock.tick + 5;
    const list = b.list();
    for (const e of [...marked, b.body]) {
      const marks = list.filter((it) => it.kind === 'status' && it.id === e.id);
      expect(marks.length, String(e.id)).toBeGreaterThan(1);
      expect(marks[marks.length - 1]!.look, String(e.id)).toBe(STATUS_RALLIED);
      expect(marks.filter((m) => m.look === STATUS_RALLIED).length).toBe(1);
      // Its marks stand together right after its own item.
      const at = list.findIndex((it) => it.kind === 'enemy' && it.id === e.id && !it.windPart);
      const last = list.lastIndexOf(marks[marks.length - 1]!);
      for (let i = at + 1; i <= last; i++) expect(list[i]!.id, `${e.id} at ${i}`).toBe(e.id);
    }
    expect(b.marksOf(b.body.id).map((m) => m.look)).toEqual([STATUS_FROZEN, STATUS_RALLIED]);
  }, TEST_MS);

  it('listed only where a painter answers the look ("listed only when FX 34 stands"): with none the list is as it was, and no stand-in is asked for it', () => {
    const b = bed();
    const before = b.list();
    b.body.rallyUntil = b.state.clock.tick + 5;
    expect(b.list()).toEqual(before);
    paint();
    expect(b.list().length).toBe(before.length + 1);
  }, TEST_MS);

  it('takes nothing else from the list and moves nothing in it', () => {
    paint();
    const b = bed();
    const before = b.list();
    b.body.rallyUntil = b.state.clock.tick + 5;
    const after = b.list().filter((it) => !(it.kind === 'status' && it.look === STATUS_RALLIED));
    expect(after).toEqual(before);
  }, TEST_MS);
});
