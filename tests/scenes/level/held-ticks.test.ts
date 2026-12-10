// THE TWO TICKS OF A HOLD ON A HELD LIVING BODY'S ITEM (kit/REQUESTS.md R212, word for word from the bodies'
// builder: "a held living body's item says `heldSince` and `heldUntil` (the scene's heldSinceOf,
// Enemy.stunUntil) and wears the bit reduceMotion while the option is on"; ordered by the lead's mail sc58 of
// Dec 9, 2026, 8:59 PM MT; the plan: kit/addenda/025-the-thaw-and-two-rules-for-a-mark.md l.30, "A long hold
// tells its end before it comes").
// THE CONTRACT'S WORDS, the contract builder's at 41350033a465b7e72be9bc1fe2a67f8893ccec7e, read by git show
// (src/contracts/world.ts, WorldItem.heldSince, heldUntil): "`heldSince`: the first tick of this hold on which
// the scene saw the body held; the picture's own tick where the scene saw none before it. `heldUntil`: the
// body's Enemy.stunUntil as the state holds it on the picture's tick ... A hold made longer while it runs
// moves `heldUntil` and never `heldSince`. Both or neither: an item that says one says the other, and wears
// the bit `stunned` of `flags`. On a body that shows 'frozen' they are the `stateSince` and `until` of its
// status item `frozen`, where the scene saw the Freeze begin the hold"; "Absent: a body that nothing holds, a
// dead body ... and every other item".
// The two words are not under this branch yet: the test reads them by their names. The ticks are the test's
// own counts; no number of the game is typed.
import { afterEach, describe, expect, it } from 'vitest';
import type { Enemy, SimEvent, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { FLAG, STATUS_FROZEN } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { ANY, register, unregister } from '../../../src/world/index';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

/** The limit of a test of this file, in milliseconds: it reads no pack and rides no loop (a named number of its own). */
const TEST_MS = 60_000;
/** The ticks a hold of the test lasts, and the ticks one is made longer by: counts of the test. */
const HOLD = PHASE_1_WINDOWS.length + 1;
const MORE = PHASE_1_WINDOWS.length;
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

interface Held { heldSince?: number; heldUntil?: number }
const held = (it: DrawItem): Held => it as unknown as Held;
const bodyOf = (list: DrawItem[], id: number): DrawItem => {
  const it = list.find((o) => o.kind === 'enemy' && o.id === id && o.deadAt === undefined && !o.windPart);
  if (!it) throw new Error(`the list holds no living body ${id}`);
  return it;
};
/** What holds of every item of a picture: one word means both and the bit `stunned`, on a living body's item alone. */
function sound(list: DrawItem[]): void {
  for (const it of list) {
    const h = held(it);
    if (h.heldSince === undefined && h.heldUntil === undefined) continue;
    const what = `${it.kind} ${it.look} ${it.id}`;
    expect(h.heldSince, what).not.toBeUndefined();
    expect(h.heldUntil, what).not.toBeUndefined();
    expect(it.kind, what).toBe('enemy');
    expect(it.deadAt, what).toBeUndefined();
    expect(it.flags & FLAG.stunned, what).toBe(FLAG.stunned);
  }
}

interface Bed { state: State; model: SceneModel; body: Enemy }
function bed(ticked = true): Bed {
  const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]));
  const model = new SceneModel();
  if (ticked) model.tick(dev.state, dev.events);
  const now = dev.state.clock.tick;
  const body = dev.state.enemies.find((e) => e.form === 'regular' && !e.gone && e.hp > 0 && e.act === undefined && e.stunUntil <= now);
  if (!body) throw new Error('the demo state holds no free regular that nothing holds');
  return { state: dev.state, model, body };
}
/** One tick on with what `at` does to the state at it, and the picture's list at the share `a` of the tick. */
function step(b: Bed, at: () => void = () => {}, a = 0, events: SimEvent[] = []): DrawItem[] {
  b.state.clock.tick++;
  at();
  b.model.tick(b.state, events);
  const list = copy(b.model.list(b.state, a));
  sound(list);
  return list;
}

describe('R212: the two ticks of a hold on a held living body\'s item', () => {
  it('a body nothing holds says neither; held, its item says the first tick the scene saw the hold and the rules\' end of it, at every picture of the hold; a hold made longer moves the end alone; neither once it is over', () => {
    const b = bed();
    const e = b.body;
    const free = bodyOf(step(b), e.id);
    expect(held(free).heldSince).toBeUndefined();
    expect(held(free).heldUntil).toBeUndefined();
    expect(free.flags & FLAG.stunned).toBe(0);
    // A stun: stopped, and no 'frozen' shown.
    const since = b.state.clock.tick + 1;
    let until = since + HOLD;
    let longer = false;
    for (let i = 0; b.state.clock.tick + 1 < until; i++) {
      // Half way the hold is made longer: the end moves, the first tick stands.
      if (!longer && i === Math.floor(HOLD / 2)) { until += MORE; longer = true; }
      for (const a of [0, HALF]) {
        const list = a === 0 ? step(b, () => { e.stunUntil = until; }) : copy(b.model.list(b.state, a));
        const it = bodyOf(list, e.id);
        expect(held(it).heldSince, `tick ${b.state.clock.tick}`).toBe(since);
        expect(held(it).heldUntil, `tick ${b.state.clock.tick}`).toBe(until);
        expect(it.flags & FLAG.stunned).toBe(FLAG.stunned);
      }
    }
    expect(longer).toBe(true);
    expect(b.state.clock.tick).toBe(until - 1);
    // The tick the hold ends: nothing holds him, and neither word is left from the picture before.
    const over = bodyOf(step(b), e.id);
    expect(held(over).heldSince).toBeUndefined();
    expect(held(over).heldUntil).toBeUndefined();
    expect(over.flags & FLAG.stunned).toBe(0);
    // Held anew: a first tick of its own.
    const anew = b.state.clock.tick + 1;
    const again = bodyOf(step(b, () => { e.stunUntil = anew + HOLD; }), e.id);
    expect(held(again).heldSince).toBe(anew);
    expect(held(again).heldUntil).toBe(anew + HOLD);
  }, TEST_MS);

  it('on a body that shows `frozen` they are the `stateSince` and `until` of its status item `frozen`', () => {
    const b = bed();
    const e = b.body;
    const since = b.state.clock.tick + 1;
    const until = since + HOLD;
    let seen = 0;
    while (b.state.clock.tick + 1 < until) {
      const list = step(b, () => { e.stunUntil = until; e.shown = [STATUS_FROZEN]; });
      const it = bodyOf(list, e.id);
      const ice = list.filter((o) => o.kind === 'status' && o.look === STATUS_FROZEN && o.id === e.id);
      expect(ice.length).toBe(1);
      expect(held(it).heldSince).toBe(since);
      expect(held(it).heldSince).toBe(ice[0]!.stateSince);
      expect(held(it).heldUntil).toBe(ice[0]!.until);
      // The ice says them by its own words, not by the body's two.
      expect(held(ice[0]!).heldSince).toBeUndefined();
      seen++;
    }
    expect(seen).toBe(HOLD);
  }, TEST_MS);

  it('a state the scene was not ticked with: the first tick is the picture\'s own', () => {
    const b = bed(false);
    const e = b.body;
    const now = b.state.clock.tick;
    e.stunUntil = now + HOLD;
    const list = copy(b.model.list(b.state, 0));
    sound(list);
    const it = bodyOf(list, e.id);
    expect(held(it).heldSince).toBe(now);
    expect(held(it).heldUntil).toBe(now + HOLD);
  }, TEST_MS);

  it('a held body\'s item wears the bit reduceMotion while the option is on, and not while it is off; a body nothing holds wears none', () => {
    const b = bed();
    const e = b.body;
    const other = b.state.enemies.find((o) => o !== e && o.form === 'regular' && !o.gone && o.hp > 0 && o.stunUntil <= b.state.clock.tick + HOLD);
    if (!other) throw new Error('the demo state holds no second regular that nothing holds');
    const until = b.state.clock.tick + 1 + HOLD;
    const off = step(b, () => { e.stunUntil = until; });
    expect(bodyOf(off, e.id).flags & FLAG.reduceMotion).toBe(0);
    b.model.setReduceMotion(true);
    const on = step(b);
    expect(bodyOf(on, e.id).flags & FLAG.reduceMotion).toBe(FLAG.reduceMotion);
    expect(bodyOf(on, e.id).flags & FLAG.stunned).toBe(FLAG.stunned);
    expect(held(bodyOf(on, e.id)).heldUntil).toBe(until);
    expect(bodyOf(on, other.id).flags & FLAG.reduceMotion).toBe(0);
    b.model.setReduceMotion(false);
    expect(bodyOf(step(b), e.id).flags & FLAG.reduceMotion).toBe(0);
    // The hold over with the option on: the bit goes with the hold.
    b.model.setReduceMotion(true);
    while (b.state.clock.tick + 1 < until) step(b);
    expect(bodyOf(step(b), e.id).flags & FLAG.reduceMotion).toBe(0);
  }, TEST_MS);

  it('a dead body\'s item says neither, though he died held', () => {
    paint();
    const b = bed();
    const e = b.body;
    const until = b.state.clock.tick + 1 + HOLD;
    expect(held(bodyOf(step(b, () => { e.stunUntil = until; e.shown = [STATUS_FROZEN]; }), e.id)).heldUntil).toBe(until);
    const killed = (): SimEvent => ({ type: 'enemyKilled', tick: b.state.clock.tick, id: e.id, body: e.body, form: e.form, weapon: b.state.meta.start.loadout.starter, credit: true, pos: { ...e.pos } });
    b.state.clock.tick++;
    b.state.enemies = b.state.enemies.filter((o) => o.id !== e.id);
    b.model.tick(b.state, [killed()]);
    const list = copy(b.model.list(b.state, 0));
    sound(list);
    const dead = list.filter((o) => o.id === e.id && o.deadAt !== undefined);
    expect(dead.length).toBeGreaterThan(0);
    for (const it of dead) {
      expect(held(it).heldSince).toBeUndefined();
      expect(held(it).heldUntil).toBeUndefined();
    }
  }, TEST_MS);
});
