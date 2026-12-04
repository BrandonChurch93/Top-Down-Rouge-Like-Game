// The ice of a held body's Freeze on the list: where it lies and what it says.
//  - WHERE (the manager's BUILD-57, 10 (e), by the lead's mail of Dec 4, 2026, 12:17 PM MT: "A BODY'S ICE LIES
//    ON THAT BODY AND IS SORTED WITH IT; a nearer body lies over a farther body's ice"): the ice is listed
//    right after its own body, so the body lower on the screen, listed later, lies over it. As built since
//    R78; this is its test.
//  - WHAT (kit/REQUESTS.md R104; the manager's BUILD-56, point 1, "a long hold tells its end"): the ice says
//    `stateSince`, the first tick of the hold as the scene saw it, and `until`, the hold's end as the rules
//    hold it (Enemy.stunUntil). The lead's mail of 11:09 AM MT: Enemy.shown 'frozen' while held, never
//    status.frozenUntil.
// Every expected tick is read from the state; no number of the game is typed.
import { describe, expect, it } from 'vitest';
import type { Enemy, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { STATUS_FROZEN } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

/** The limit of a test of this file, in milliseconds: it reads no pack and rides no loop (the lead's rule of Dec 4, 2026, 1:22 AM MT). */
const TEST_MS = 60_000;
/** The ticks a hold of the test lasts, and the ticks ridden inside it: counts of the test, no number of the game. */
const HOLD = PHASE_1_WINDOWS.length * 2;

/** Lays a Freeze on the body as the weapons' rule does: stopped until `until`, shown as `frozen`. */
function freeze(e: Enemy, until: number): void {
  e.stunUntil = until;
  e.shown = [STATUS_FROZEN];
}
function thaw(e: Enemy, state: State): void {
  e.stunUntil = state.clock.tick;
  delete e.shown;
}
const iceOf = (list: DrawItem[], id: number): DrawItem | undefined => list.find((it) => it.kind === 'status' && it.look === STATUS_FROZEN && it.id === id);
const bodyAt = (list: DrawItem[], id: number): number => list.findIndex((it) => it.kind === 'enemy' && it.id === id && it.deadAt === undefined && !it.windPart);
/** The regulars of the demo scene that stand free, no two at one height, the farthest up the screen first. */
function regulars(state: State): Enemy[] {
  const all = state.enemies.filter((e) => e.form === 'regular' && !e.gone && e.hp > 0 && e.act === undefined);
  return all.filter((e, i) => all.findIndex((o) => o.pos.y === e.pos.y) === i).sort((p, q) => p.pos.y - q.pos.y);
}

describe('the ice of a held body on the list', () => {
  it('lies right after its own body and its marks, among the bodies: a nearer body, and that body\'s ice, lie over a farther body\'s ice (RED CONTROL: free, neither has any)', () => {
    for (const name of PHASE_1_WINDOWS) {
      const dev = demoScene(aspectOf(name));
      const state = dev.state;
      const model = new SceneModel();
      const [far, near] = regulars(state);
      expect(far, name).toBeDefined();
      expect(near, name).toBeDefined();
      expect(far!.pos.y, name).toBeLessThan(near!.pos.y);
      model.tick(state, dev.events);
      const free = copy(model.list(state, 0));
      expect(iceOf(free, far!.id), name).toBeUndefined();
      expect(iceOf(free, near!.id), name).toBeUndefined();
      state.clock.tick++;
      freeze(far!, state.clock.tick + HOLD);
      freeze(near!, state.clock.tick + HOLD);
      model.tick(state, []);
      const list = copy(model.list(state, 0));
      const farIce = list.indexOf(iceOf(list, far!.id)!);
      const nearIce = list.indexOf(iceOf(list, near!.id)!);
      const farBody = bodyAt(list, far!.id);
      const nearBody = bodyAt(list, near!.id);
      expect(Math.min(farIce, nearIce, farBody, nearBody), name).toBeGreaterThan(-1);
      // The farther body, its ice, the nearer body, its ice.
      expect([farBody, farIce, nearBody, nearIce], name).toEqual([farBody, farIce, nearBody, nearIce].slice().sort((p, q) => p - q));
      // Between a body and its ice lie its own marks alone: nothing of another body.
      for (const [body, ice, id] of [[farBody, farIce, far!.id], [nearBody, nearIce, near!.id]] as const) {
        for (let i = body + 1; i < ice; i++) expect([list[i]!.kind, list[i]!.id], name).toEqual(['status', id]);
      }
      // No body of the pack is listed between the last body and the ice: the ice is no layer of its own.
      const lastBody = Math.max(...list.map((it, i) => (it.kind === 'enemy' ? i : -1)));
      expect(farIce, name).toBeLessThan(lastBody);
    }
  }, TEST_MS);

  it('says the first tick of the hold and its end as the rules hold it, at every tick of the hold; a hold laid anew after a thaw says its own first tick', () => {
    const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]));
    const state = dev.state;
    const model = new SceneModel();
    const one = regulars(state)[0]!;
    model.tick(state, dev.events);
    for (let round = 0; round < 2; round++) {
      state.clock.tick++;
      const since = state.clock.tick;
      const until = since + HOLD;
      freeze(one, until);
      for (let n = 0; n < HOLD - 1; n++) {
        if (n > 0) state.clock.tick++;
        model.tick(state, []);
        const ice = iceOf(copy(model.list(state, 0)), one.id);
        expect(ice, `round ${round}, tick ${n}`).toBeDefined();
        expect(ice!.stateSince, `round ${round}, tick ${n}`).toBe(since);
        expect(ice!.until, `round ${round}, tick ${n}`).toBe(one.stunUntil);
        expect(ice!.until).toBe(until);
      }
      // The thaw: the ice is gone on the first tick `frozen` is gone.
      state.clock.tick++;
      thaw(one, state);
      model.tick(state, []);
      expect(iceOf(copy(model.list(state, 0)), one.id), `round ${round}`).toBeUndefined();
    }
  }, TEST_MS);

  it('a mark of his that is no ice says neither (RED CONTROL of the two ticks: they are the ice\'s alone)', () => {
    const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]));
    const state = dev.state;
    const model = new SceneModel();
    const one = regulars(state)[0]!;
    state.clock.tick++;
    // A plain stun: held, and not shown as frozen.
    one.stunUntil = state.clock.tick + HOLD;
    model.tick(state, dev.events);
    const marks = copy(model.list(state, 0)).filter((it) => it.kind === 'status' && it.id === one.id);
    expect(marks.length).toBeGreaterThan(0);
    for (const m of marks) {
      expect(m.look).not.toBe(STATUS_FROZEN);
      expect(m.stateSince).toBeUndefined();
      expect(m.until).toBeUndefined();
    }
  }, TEST_MS);
});
