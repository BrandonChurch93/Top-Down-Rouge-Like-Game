// THE THAW'S ITEM (kit/REQUESTS.md R211, ordered by the lead's mail sc58 of Dec 9, 2026, 8:59 PM MT: "A FAULT
// A PLAYER MEETS ... the scene lists no item status thawed, so the ice of a Freeze leaves a living body at
// once"; kit/addenda/025-the-thaw-and-two-rules-for-a-mark.md l.23, "The ice never leaves a living body in
// one frame: it breaks and falls away").
// THE ROW, word for word from the bodies' builder: "the scene lists one item `status`, `thawed` right after a
// living body, from the first tick `frozen` is gone from its Enemy.shown, for thawTimes().ticks ticks
// (src/world/bodies/plan.ts l.684); the form is written at src/world/bodies/ice.ts l.611 to 618": `id` the
// body's; `x`, `y` the body's shown place at the thaw's tick; `x2`, `y2` its shown place in this picture;
// `size` its radius; `facing` its; `t` the share of the thaw's life that is spent; `flags` the body's, and
// the bit `reduceMotion` while the option is on; none for a dead body, none for a body held anew. The lead
// adds: `stateSince` the thaw's tick and no `until`; listed only where a painter answers the look.
// The words and the ticks are read from the bodies' painter's files; no number of the game is typed.
import { afterEach, describe, expect, it } from 'vitest';
import type { Enemy, EnemyPose, SimEvent, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { FLAG, STATUS_FROZEN } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { THAWED_ITEM } from '../../../src/world/bodies/ice';
import { thawTimes } from '../../../src/world/bodies/plan';
import { ANY, register, unregister } from '../../../src/world/index';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

/** The limit of a test of this file, in milliseconds: it reads no pack and rides no loop (a named number of its own). */
const TEST_MS = 60_000;
/** The ticks a hold of the test lasts: a count of the test, no number of the game. */
const HOLD = PHASE_1_WINDOWS.length;
/** How far the body walks a tick once free, as a share of its radius, and the share of a tick a picture is asked at: the test's own. */
const WALK = 0.25;
const HALF = 0.5;
const LIFE = thawTimes().ticks;
const UNDER: EnemyPose = 'under';

let painted = false;
function paint(): void {
  register(THAWED_ITEM.kind, THAWED_ITEM.look, ANY, () => {});
  painted = true;
}
afterEach(() => {
  if (painted) unregister(THAWED_ITEM.kind, THAWED_ITEM.look, ANY);
  painted = false;
});

/** Lays a Freeze on the body as the weapons' rule does: stopped until `until`, shown as `frozen`. */
function freeze(e: Enemy, until: number): void {
  e.stunUntil = until;
  e.shown = [STATUS_FROZEN];
  e.prev = { ...e.pos };
}
/** The hold ends on this tick, and the body walks on it. */
function free(e: Enemy, state: State): void {
  e.stunUntil = state.clock.tick;
  delete e.shown;
  walk(e);
}
function walk(e: Enemy): void {
  e.prev = { ...e.pos };
  e.pos = { x: e.pos.x + e.radius * WALK, y: e.pos.y };
}
const thawsOf = (list: DrawItem[], id: number): DrawItem[] => list.filter((it) => it.kind === THAWED_ITEM.kind && it.look === THAWED_ITEM.look && it.id === id);
const bodyAt = (list: DrawItem[], id: number): number => list.findIndex((it) => it.kind === 'enemy' && it.id === id && it.deadAt === undefined && !it.windPart);

interface Bed { state: State; model: SceneModel; body: Enemy }
function bed(): Bed {
  const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]));
  const model = new SceneModel();
  model.tick(dev.state, dev.events);
  const body = dev.state.enemies.find((e) => e.form === 'regular' && !e.gone && e.hp > 0 && e.act === undefined);
  if (!body) throw new Error('the demo state holds no free regular');
  return { state: dev.state, model, body };
}
/** One tick on with what `at` does to the state at it, and the picture's list at the share `a` of the tick. */
function step(b: Bed, at: () => void = () => {}, a = 0, events: SimEvent[] = []): DrawItem[] {
  b.state.clock.tick++;
  at();
  b.model.tick(b.state, events);
  return copy(b.model.list(b.state, a));
}
/** A hold of HOLD ticks ridden to its last held tick; the tick it ends at. */
function held(b: Bed): number {
  const until = b.state.clock.tick + 1 + HOLD;
  for (let i = 0; i < HOLD; i++) expect(thawsOf(step(b, () => freeze(b.body, until)), b.body.id).length).toBe(0);
  return until;
}

describe('R211: the item `thawed` of a living body whose ice is gone', () => {
  it('is one item right after the body and its marks, from the first tick `frozen` is gone, with the row\'s fields; it stays where the body stood while the body walks on', () => {
    paint();
    const b = bed();
    const e = b.body;
    expect(LIFE).toBeGreaterThan(1);
    held(b);
    const stood = { ...e.pos };
    const list = step(b, () => free(e, b.state));
    const thawAt = b.state.clock.tick;
    const got = thawsOf(list, e.id);
    expect(got.length).toBe(1);
    const th = got[0]!;
    const at = bodyAt(list, e.id);
    const body = list[at]!;
    expect(at).toBeGreaterThan(-1);
    expect(list.indexOf(th)).toBeGreaterThan(at);
    for (let i = at + 1; i < list.indexOf(th); i++) expect([list[i]!.kind, list[i]!.id]).toEqual(['status', e.id]);
    // No ice beside it: the hold is over.
    expect(list.some((it) => it.kind === 'status' && it.look === STATUS_FROZEN && it.id === e.id)).toBe(false);
    expect([th.x, th.y]).toEqual([stood.x, stood.y]);
    expect([th.x2, th.y2]).toEqual([body.x, body.y]);
    expect(th.size).toBe(e.radius);
    expect(th.facing).toBe(body.facing);
    expect(th.flags).toBe(body.flags);
    expect(th.form).toBe(THAWED_ITEM.form);
    expect(th.t).toBe(0);
    expect(th.stateSince).toBe(thawAt);
    expect(th.until).toBeUndefined();
    expect(th.state).toBeUndefined();
    expect(th.card).toBeUndefined();
    // The same tick, half a tick on: the body is shown on its way, the ice where it stood.
    const mid = copy(b.model.list(b.state, HALF));
    const thMid = thawsOf(mid, e.id)[0]!;
    const bodyMid = mid[bodyAt(mid, e.id)]!;
    expect([thMid.x, thMid.y]).toEqual([stood.x, stood.y]);
    expect([thMid.x2, thMid.y2]).toEqual([bodyMid.x, bodyMid.y]);
    expect(bodyMid.x).not.toBe(stood.x);
    expect(thMid.t).toBeCloseTo(HALF / LIFE, 12);
  }, TEST_MS);

  it('is listed for thawTimes().ticks ticks and no tick more; `t` is the share of that life spent', () => {
    paint();
    const b = bed();
    const e = b.body;
    held(b);
    const stood = { ...e.pos };
    let listed = 0;
    let last = -1;
    for (let k = 0; k < LIFE; k++) {
      const list = step(b, () => (k === 0 ? free(e, b.state) : walk(e)), k % 2 === 0 ? 0 : HALF);
      const got = thawsOf(list, e.id);
      expect(got.length, `tick ${k} of the thaw`).toBe(1);
      listed++;
      const th = got[0]!;
      expect(th.t, `tick ${k}`).toBeCloseTo((k + (k % 2 === 0 ? 0 : HALF)) / LIFE, 12);
      expect(th.t).toBeGreaterThan(last);
      expect(th.t).toBeLessThan(1);
      last = th.t;
      expect([th.x, th.y], `tick ${k}`).toEqual([stood.x, stood.y]);
      const body = list[bodyAt(list, e.id)]!;
      expect([th.x2, th.y2], `tick ${k}`).toEqual([body.x, body.y]);
    }
    expect(listed).toBe(LIFE);
    expect(thawsOf(step(b, () => walk(e)), e.id).length).toBe(0);
    expect(thawsOf(step(b, () => walk(e)), e.id).length).toBe(0);
  }, TEST_MS);

  it('wears the bit `reduceMotion` while the option is on, beside the body\'s flags', () => {
    paint();
    const b = bed();
    const e = b.body;
    held(b);
    b.model.setReduceMotion(true);
    const on = step(b, () => free(e, b.state));
    const th = thawsOf(on, e.id)[0];
    expect(th).toBeDefined();
    expect(th!.flags).toBe(on[bodyAt(on, e.id)]!.flags | FLAG.reduceMotion);
    b.model.setReduceMotion(false);
    const off = step(b, () => walk(e));
    const thOff = thawsOf(off, e.id)[0];
    expect(thOff).toBeDefined();
    expect(thOff!.flags & FLAG.reduceMotion).toBe(0);
    expect(thOff!.flags).toBe(off[bodyAt(off, e.id)]!.flags);
  }, TEST_MS);

  it('NONE for a body never held, none for a body held anew (its new hold\'s end has a thaw of its own), none for a dead body', () => {
    paint();
    const b = bed();
    const e = b.body;
    // Never held: none at any tick.
    for (let i = 0; i < HOLD; i++) expect(thawsOf(step(b, () => walk(e)), e.id).length).toBe(0);
    held(b);
    expect(thawsOf(step(b, () => free(e, b.state)), e.id).length).toBe(1);
    // Held anew inside the thaw: the ice is back, the thaw is gone, at every tick of the new hold.
    const until = b.state.clock.tick + 1 + HOLD;
    for (let i = 0; i < HOLD; i++) {
      const list = step(b, () => freeze(e, until));
      expect(thawsOf(list, e.id).length).toBe(0);
      expect(list.some((it) => it.kind === 'status' && it.look === STATUS_FROZEN && it.id === e.id)).toBe(true);
    }
    // The new hold's end: a thaw of its own tick, at the place the body stood in the new hold.
    const stood = { ...e.pos };
    const again = thawsOf(step(b, () => free(e, b.state)), e.id);
    expect(again.length).toBe(1);
    expect(again[0]!.stateSince).toBe(b.state.clock.tick);
    expect(again[0]!.t).toBe(0);
    expect([again[0]!.x, again[0]!.y]).toEqual([stood.x, stood.y]);
    // Dead inside the thaw: none from that tick on.
    const killed = (): SimEvent => ({ type: 'enemyKilled', tick: b.state.clock.tick, id: e.id, body: e.body, form: e.form, weapon: b.state.meta.start.loadout.starter, credit: true, pos: { ...e.pos } });
    b.state.clock.tick++;
    b.state.enemies = b.state.enemies.filter((o) => o.id !== e.id);
    b.model.tick(b.state, [killed()]);
    expect(thawsOf(copy(b.model.list(b.state, 0)), e.id).length).toBe(0);
    expect(thawsOf(step(b), e.id).length).toBe(0);
  }, TEST_MS);

  it('NONE where no painter answers the look: the list is as it was', () => {
    const b = bed();
    const e = b.body;
    held(b);
    for (let k = 0; k < LIFE; k++) expect(thawsOf(step(b, () => (k === 0 ? free(e, b.state) : walk(e))), e.id).length).toBe(0);
  }, TEST_MS);

  it('NONE under ground (row O1217, no ice where no body shows): a hold that ends under ground has no thaw, and a thaw is not listed while the body is under', () => {
    paint();
    const b = bed();
    const e = b.body;
    held(b);
    e.pose = UNDER;
    expect(thawsOf(step(b, () => free(e, b.state)), e.id).length).toBe(0);
    delete e.pose;
    // Up again inside the thaw's ticks: no ice fell where none was shown.
    expect(thawsOf(step(b, () => walk(e)), e.id).length).toBe(0);
    // A thaw above ground, then under: not listed while under.
    held(b);
    expect(thawsOf(step(b, () => free(e, b.state)), e.id).length).toBe(1);
    e.pose = UNDER;
    expect(thawsOf(step(b, () => walk(e)), e.id).length).toBe(0);
  }, TEST_MS);
});
