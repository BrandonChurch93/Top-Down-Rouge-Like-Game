// THE TICKS A BODY HAS STOOD HELD SINCE ITS `since` (row O3617 of work/OWED.md; the lead's ruling pr293 of
// Dec 13, 2026, 5:23 AM MT, (2): "a NEW optional word on the enemy item in src/contracts/world.ts, a count of
// the ticks the body has stood held since its since, absent is 0, raised by the scene for each held tick and
// never lowered while the body lives; a reader of an arrival takes it off now less since. NOT a moved since";
// (3): "It is given from what the rules show: no rule and no ride hash moves").
// The word is `heldTicks` (WorldItem.heldTicks; kinds.ts, DrawItem.heldTicks). A held tick is a tick the scene
// was ticked with, after the tick of `since` (Enemy.onScreenTick), on which the rules hold the body
// (Enemy.stunUntil past the tick, as `heldSince` reads it).
// SETTLED OTHERWISE than "never lowered while the body lives", as pr293 (2) leaves to the giants' painter and
// the scene builder: the count is of the `since` that stands. Where the rules give a living body a new one
// (an elite brought back, src/sim/enemies/index.ts; a burrower come up, src/sim/enemies/burrower.ts) it
// begins anew at 0 (T7). While the same `since` stands it is never lowered (T2, T3).
// ONCE A TICK OF THE STATE (row O4319): a scene ticked again over a state whose tick has not moved counts
// nothing; a held tick is counted once, however often the scene is ticked at it (T9).
// NOT HELD HERE: a reader's use of the word (src/world/bodies/clip.ts, the bodies' builder's, and the giants'
// painter's, each in its own head).
import fs from 'node:fs';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import type { Enemy, SimEvent, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { ANY, register, unregister } from '../../../src/world/index';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

const TEST_MS = 60_000;
/** The ticks a hold of the test lasts, the ticks between two holds, and the ticks looked at after: counts of the test. */
const HOLD = PHASE_1_WINDOWS.length + 1;
const FREE = 3;
const AFTER = 4;
const ONE = 1;
const HALF = 0.5;

/** The dead are listed for a painter alone (model.ts, the bodies that died): one of the test stands in. */
let painted = false;
function paint(): void {
  register('enemy', ANY, ANY, () => {});
  painted = true;
}
afterEach(() => {
  if (painted) unregister('enemy', ANY, ANY);
  painted = false;
});

interface Counted { heldTicks?: number }
const counted = (it: DrawItem): number | undefined => (it as unknown as Counted).heldTicks;
const bodyOf = (list: DrawItem[], id: number): DrawItem => {
  const it = list.find((o) => o.kind === 'enemy' && o.id === id && o.deadAt === undefined && !o.windPart);
  if (!it) throw new Error(`the list holds no living body ${id}`);
  return it;
};
/** The items of a picture that say the word, each by its kind, look and id. */
const saying = (list: DrawItem[]): string[] => list.filter((o) => counted(o) !== undefined).map((o) => `${o.kind} ${o.look} ${o.id}`);

interface Bed { state: State; model: SceneModel; body: Enemy }
function bed(ticked = true): Bed {
  const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]));
  const model = new SceneModel();
  if (ticked) model.tick(dev.state, dev.events);
  const now = dev.state.clock.tick;
  const body = dev.state.enemies.find((e) => e.form === 'regular' && !e.gone && e.hp > 0 && e.act === undefined && e.stunUntil <= now && e.onScreenTick >= 0 && e.onScreenTick <= now);
  if (!body) throw new Error('the demo state holds no free regular on screen that nothing holds');
  return { state: dev.state, model, body };
}
/** One tick on with what `at` does to the state at it, and the picture's list. */
function step(b: Bed, at: () => void = () => {}, events: SimEvent[] = []): DrawItem[] {
  b.state.clock.tick++;
  at();
  b.model.tick(b.state, events);
  return copy(b.model.list(b.state, 0));
}
/** What a reader of an arrival counts on a picture: now less `since` less the word. */
const age = (b: Bed, item: DrawItem): number => b.state.clock.tick - (item.since ?? NaN) - (counted(item) ?? 0);

describe('O3617: the ticks a body has stood held since its `since`', () => {
  it('T1 a body nothing holds says no count, tick after tick, and its `since` is the rules\' own', () => {
    const b = bed();
    const e = b.body;
    for (let i = 0; i < HOLD; i++) {
      const item = bodyOf(step(b), e.id);
      expect(counted(item), `tick ${i}`).toBeUndefined();
      expect(item.since, `tick ${i}`).toBe(e.onScreenTick);
    }
  }, TEST_MS);

  it('T2 held, the count is one more on each tick of the hold; it is the same in every picture of a tick; it stands when the hold is over; `since` never moves', () => {
    const b = bed();
    const e = b.body;
    const until = b.state.clock.tick + 1 + HOLD;
    for (let i = 1; i <= HOLD; i++) {
      const item = bodyOf(step(b, () => { e.stunUntil = until; }), e.id);
      expect(counted(item), `tick ${i} of the hold`).toBe(i);
      expect(item.since, `tick ${i} of the hold`).toBe(e.onScreenTick);
      expect(counted(bodyOf(copy(b.model.list(b.state, HALF)), e.id)), `tick ${i} of the hold, half way to the next`).toBe(i);
    }
    expect(b.state.clock.tick + 1).toBe(until);
    for (let i = 1; i <= AFTER; i++) {
      const item = bodyOf(step(b), e.id);
      expect(counted(item), `tick ${i} after the hold`).toBe(HOLD);
      expect(item.since, `tick ${i} after the hold`).toBe(e.onScreenTick);
    }
  }, TEST_MS);

  it('T3 a second hold counts on from the first; a hold made longer counts each tick once', () => {
    const b = bed();
    const e = b.body;
    let until = b.state.clock.tick + 1 + HOLD;
    for (let i = 1; i <= HOLD; i++) step(b, () => { e.stunUntil = until; });
    for (let i = 1; i <= FREE; i++) expect(counted(bodyOf(step(b), e.id)), `free tick ${i}`).toBe(HOLD);
    until = b.state.clock.tick + 1 + HOLD;
    let n = HOLD;
    for (let i = 1; b.state.clock.tick + 1 < until; i++) {
      // Half way the hold is made longer: the count goes on by one a tick, no more.
      if (i === Math.floor(HOLD / 2)) until += FREE;
      const item = bodyOf(step(b, () => { e.stunUntil = until; }), e.id);
      n++;
      expect(counted(item), `tick ${i} of the second hold`).toBe(n);
    }
    expect(n).toBe(HOLD + HOLD + FREE);
  }, TEST_MS);

  it('T4 a body with no `since` (not yet on screen) is not counted while held; on the tick of its `since` neither; each held tick after it is, and a reader\'s age stands at 0 through that hold and goes on after', () => {
    const b = bed();
    const e = b.body;
    const until = b.state.clock.tick + 1 + HOLD + HOLD;
    e.onScreenTick = -1;
    for (let i = 1; i <= HOLD; i++) {
      const item = bodyOf(step(b, () => { e.stunUntil = until; }), e.id);
      expect(item.since, `tick ${i} off screen`).toBeUndefined();
      expect(counted(item), `tick ${i} off screen`).toBeUndefined();
    }
    const on = b.state.clock.tick + 1;
    const first = bodyOf(step(b, () => { e.onScreenTick = on; }), e.id);
    expect(first.since).toBe(on);
    expect(counted(first)).toBeUndefined();
    for (let i = 1; b.state.clock.tick + 1 < until; i++) {
      const item = bodyOf(step(b), e.id);
      expect(counted(item), `tick ${i} after its since`).toBe(i);
      expect(age(b, item), `tick ${i} after its since`).toBe(0);
    }
    for (let i = 1; i <= AFTER; i++) expect(age(b, bodyOf(step(b), e.id)), `tick ${i} after the hold`).toBe(i);
  }, TEST_MS);

  it('T5 the word is the living body\'s alone: with every body held and then dead in one tick, no item of the picture says it, though the items are used again for the dead', () => {
    paint();
    const b = bed();
    const e = b.body;
    const until = b.state.clock.tick + 1 + HOLD + AFTER;
    for (let i = 1; i <= HOLD; i++) {
      const list = step(b, () => { for (const o of b.state.enemies) o.stunUntil = until; });
      expect(counted(bodyOf(list, e.id)), `tick ${i}`).toBe(i);
    }
    // They die held, as the rules say a death: the event of the tick, and the body out of the state's list.
    const tick = b.state.clock.tick + 1;
    const killed: SimEvent[] = b.state.enemies.filter((o) => !o.gone).map((o) => ({ type: 'enemyKilled', tick, id: o.id, body: o.body, form: o.form, weapon: b.state.meta.start.loadout.starter, credit: true, pos: { ...o.pos } }));
    const gone = step(b, () => { b.state.enemies = []; }, killed);
    expect(gone.filter((o) => o.id === e.id && o.deadAt !== undefined).length).toBeGreaterThan(0);
    expect(saying(gone)).toEqual([]);
  }, TEST_MS);

  it('T6 a state the scene was not ticked with: no count, held or not', () => {
    const b = bed(false);
    const e = b.body;
    e.stunUntil = b.state.clock.tick + HOLD;
    const list = copy(b.model.list(b.state, 0));
    expect(bodyOf(list, e.id).since).toBe(e.onScreenTick);
    expect(saying(list)).toEqual([]);
  }, TEST_MS);

  it('T7 a new `since` of the rules begins the count anew: at once (a burrower come up), and after a while with none (an elite brought back)', () => {
    const b = bed();
    const e = b.body;
    let until = b.state.clock.tick + 1 + HOLD;
    for (let i = 1; i <= HOLD; i++) expect(counted(bodyOf(step(b, () => { e.stunUntil = until; }), e.id)), `tick ${i} of the first hold`).toBe(i);
    // At once: the rules write a new tick over the old.
    const up = b.state.clock.tick + 1;
    const come = bodyOf(step(b, () => { e.onScreenTick = up; }), e.id);
    expect(come.since).toBe(up);
    expect(counted(come)).toBeUndefined();
    until = b.state.clock.tick + 1 + HOLD;
    for (let i = 1; i <= HOLD; i++) expect(counted(bodyOf(step(b, () => { e.stunUntil = until; }), e.id)), `tick ${i} of the second hold`).toBe(i);
    // After a while with none: the count is gone with the `since`, and is not back with the next.
    for (let i = 1; i <= FREE; i++) {
      const item = bodyOf(step(b, () => { e.onScreenTick = -1; }), e.id);
      expect(item.since, `tick ${i} with none`).toBeUndefined();
      expect(counted(item), `tick ${i} with none`).toBeUndefined();
    }
    const back = b.state.clock.tick + 1;
    for (let i = 0; i < FREE; i++) {
      const item = bodyOf(step(b, () => { e.onScreenTick = back; }), e.id);
      expect(item.since, `tick ${i} back`).toBe(back);
      expect(counted(item), `tick ${i} back`).toBeUndefined();
    }
  }, TEST_MS);

  it('T8 the contract says the word once, under a sentence that names the ruling and its undo', () => {
    const lines = fs.readFileSync(path.resolve(__dirname, '../../../src/contracts/world.ts'), 'utf8').split('\n');
    const word = '  readonly heldTicks?: number | undefined;';
    const at = lines.flatMap((l, i) => (l === word ? [i] : []));
    expect(at.length).toBe(ONE);
    const open = lines.lastIndexOf('  /**', at[0]!);
    const close = lines.lastIndexOf('   */', at[0]!);
    expect(close).toBe(at[0]! - ONE);
    const sentence = lines.slice(open, close).join('\n');
    expect(sentence).toContain('pr293');
    expect(sentence).toContain('To undo:');
  }, TEST_MS);

  it('T9 the scene ticked again over a state whose tick has not moved leaves the count where it stood: a held tick is counted once, however often the scene is ticked at it (row O4319)', () => {
    const b = bed();
    const e = b.body;
    const until = b.state.clock.tick + 1 + HOLD;
    for (let i = 1; i <= HOLD; i++) {
      const first = bodyOf(step(b, () => { e.stunUntil = until; }), e.id);
      expect(counted(first), `tick ${i} of the hold`).toBe(i);
      b.model.tick(b.state, []);
      const again = bodyOf(copy(b.model.list(b.state, 0)), e.id);
      expect(counted(again), `tick ${i} of the hold, the scene ticked again at it`).toBe(i);
    }
  }, TEST_MS);
});
