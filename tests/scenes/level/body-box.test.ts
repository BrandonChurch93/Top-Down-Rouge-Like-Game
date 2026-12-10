// THE BOX OF A BODY AS IT IS LAID, FROM THE RULES' STATE ALONE (src/scenes/level/body-box.ts, laidBodyBoxOf;
// the screens' app builder's ask of Dec 9, 2026, 11:49 PM MT: "for one enemy of the rules' state at this step,
// the box on the ground in L (left, right, top, low; y down) of the pictures the scene lays of him now: his
// own item by his painter at the key of his act, the contact shadow left out, and the ice of a Freeze on him
// where the rules show it; null where his pictures are not held").
// The painters are the test's own, named in the register for the demo fight's body and for the ice; every
// length is the test's own, in the knight's radii, and no number of the game is typed.
import { afterEach, describe, expect, it } from 'vitest';
import { ZOOM_NONE } from '../../../src/sim/contract/index';
import type { Enemy, State } from '../../../src/sim/contract/index';
import type { WorldPainter } from '../../../src/contracts/world';
import { laidBodyBoxOf } from '../../../src/scenes/level/body-box';
import type { BodyBox } from '../../../src/scenes/level/body-box';
import { POSE_UNDER } from '../../../src/scenes/level/bodies';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { STATUS_FROZEN, bodyLook, riderRadius } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { layItem } from '../../../src/scenes/level/table';
import { SHADOW_FRAME } from '../../../src/world/bodies/regular';
import { ANY, register, unregister } from '../../../src/world/index';
import { PHASE_1_WINDOWS, aspectOf, copy, recorder } from './run';
import type { Pic } from './run';

/** The limit of a test of this file, in milliseconds: it reads no pack and rides no loop. */
const TEST_MS = 60_000;

const R = riderRadius();
/** The test's body: so wide and so high at rest, higher in a strike, leaning in a tell; its anchor off the middle, at its feet. */
const WIDE = R * 3;
const HIGH = R * 5;
const HIGH_IN_STRIKE = R * 7;
const LEAN_IN_TELL = 0.3;
const AX = 0.25;
const AY = 1;
/** The shadow under it: wider than the body, and reaching lower than its feet. */
const SHADOW_WIDE = R * 9;
const SHADOW_HIGH = R * 2;
/** The ice about it: wider and higher than the body in every state. */
const ICE_WIDE = R * 11;
const ICE_HIGH = R * 13;
const BODY_FRAME = 'a-test/body';
const ICE_FRAME = 'a-test/ice';

interface Asked { times: number; now: (number | undefined)[] }
const asked: Asked = { times: 0, now: [] };
const body: WorldPainter = (item, sink) => {
  asked.times++;
  asked.now.push(sink.now);
  sink.picture(SHADOW_FRAME, item.x, item.y, SHADOW_WIDE, SHADOW_HIGH, 0, 0xffffff, 1);
  const high = item.state === 'strike' ? HIGH_IN_STRIKE : HIGH;
  const lean = item.state === 'tell' ? LEAN_IN_TELL * item.facing : 0;
  sink.picture(BODY_FRAME, item.x, item.y, WIDE * item.facing, high, lean, 0xffffff, 1, AX, AY);
};
const shadowAlone: WorldPainter = (item, sink) => {
  sink.picture(SHADOW_FRAME, item.x, item.y, SHADOW_WIDE, SHADOW_HIGH, 0, 0xffffff, 1);
};
const ice: WorldPainter = (item, sink) => {
  sink.picture(ICE_FRAME, item.x, item.y, ICE_WIDE, ICE_HIGH, 0, 0xffffff, 1);
};

let named: { kind: 'enemy' | 'status'; look: string; form: string }[] = [];
function name(kind: 'enemy' | 'status', look: string, form: string, painter: WorldPainter): void {
  register(kind, look, form, painter);
  named.push({ kind, look, form });
}
afterEach(() => {
  for (const n of named) unregister(n.kind, n.look, n.form);
  named = [];
  asked.times = 0;
  asked.now = [];
});

interface Bed { state: State; boss: Enemy }
/** The demo fight's body alone, over the rider, standing, told no way to face. */
function bed(): Bed {
  const state = demoScene(aspectOf(PHASE_1_WINDOWS[0]), undefined, ZOOM_NONE).state;
  const boss = state.enemies.find((e) => e.id === state.boss!.enemyId)!;
  boss.pos = { x: state.view.x + R * 4, y: state.view.y - state.view.h / 4 };
  boss.prev = { ...boss.pos };
  boss.vel = { x: 0, y: 0 };
  delete boss.facing;
  delete boss.act;
  delete boss.shown;
  boss.stunUntil = 0;
  state.enemies = [boss];
  state.field.solids = [];
  return { state, boss };
}
const paintBody = (b: Bed, painter: WorldPainter = body): void => name('enemy', bodyLook(b.boss.body).id, b.boss.form, painter);
const blank = (): BodyBox => ({ left: 0, right: 0, top: 0, low: 0 });

/** The box that holds a picture as it was laid: the whole frame turned about its anchor. */
function boxOf(pics: readonly Pic[]): BodyBox | null {
  let box: BodyBox | null = null;
  for (const p of pics) {
    const ax = p.ax ?? 0.5;
    const ay = p.ay ?? 0.5;
    const c = Math.cos(p.rot);
    const s = Math.sin(p.rot);
    for (const lx of [-ax * p.sx, (1 - ax) * p.sx]) {
      for (const ly of [-ay * p.sy, (1 - ay) * p.sy]) {
        const x = p.x + lx * c - ly * s;
        const y = p.y + lx * s + ly * c;
        if (!box) box = { left: x, right: x, top: y, low: y };
        box.left = Math.min(box.left, x);
        box.right = Math.max(box.right, x);
        box.top = Math.min(box.top, y);
        box.low = Math.max(box.low, y);
      }
    }
  }
  return box;
}

/** What a model that has seen the state once lists of the body and lays of it, the shadow left out. */
function laidByTheScene(b: Bed): BodyBox | null {
  const model = new SceneModel();
  model.tick(b.state, []);
  const rec = recorder();
  for (const item of copy(model.list(b.state, 0))) {
    if (item.id !== b.boss.id) continue;
    if (item.kind === 'enemy' || (item.kind === 'status' && item.look === STATUS_FROZEN)) layItem(item, rec.sink);
  }
  return boxOf(rec.pictures.filter((p) => p.frame !== SHADOW_FRAME));
}

function near(got: BodyBox | null, want: BodyBox | null): void {
  expect(got === null).toBe(want === null);
  if (!got || !want) return;
  for (const side of ['left', 'right', 'top', 'low'] as const) expect(got[side], side).toBeCloseTo(want[side], 9);
}

describe('the box of a body as it is laid, from the state alone', () => {
  it('is the body\'s own picture about its anchor, the shadow left out', () => {
    const b = bed();
    paintBody(b);
    // He stands right of the rider and is told no way: he faces the rider, so his picture is mirrored.
    const { x, y } = b.boss.pos;
    const got = laidBodyBoxOf(b.state, b.boss, blank());
    near(got, { left: x - (1 - AX) * WIDE, right: x + AX * WIDE, top: y - HIGH, low: y });
    // The shadow alone would reach wider and lower.
    expect(SHADOW_WIDE / 2).toBeGreaterThan((1 - AX) * WIDE);
    expect(got!.low).toBeLessThan(y + SHADOW_HIGH / 2);
  }, TEST_MS);

  it('gives back the box it was handed, written', () => {
    const b = bed();
    paintBody(b);
    const into = blank();
    expect(laidBodyBoxOf(b.state, b.boss, into)).toBe(into);
    expect(into.right).toBeGreaterThan(into.left);
  }, TEST_MS);

  it('is what the scene lays of him: at rest, the other way round, in a tell, in a strike, held', () => {
    const b = bed();
    paintBody(b);
    const tick = b.state.clock.tick;
    const states: { word: string; set: () => void }[] = [
      { word: 'at rest', set: () => undefined },
      { word: 'riding to the right', set: () => { b.boss.vel = { x: R, y: 0 }; } },
      { word: 'told to face left', set: () => { b.boss.vel = { x: 0, y: 0 }; b.boss.facing = { x: -1, y: 0 }; } },
      { word: 'in a tell', set: () => { b.boss.act = { state: 'tell', since: tick, until: tick + 1, card: 'a test', dir: { x: 0, y: 1 } }; } },
      { word: 'in a strike', set: () => { b.boss.act = { state: 'strike', since: tick, until: tick + 1, card: 'a test', dir: { x: 1, y: 0 } }; } },
      { word: 'held', set: () => { b.boss.stunUntil = tick + 2; } },
    ];
    const seen = new Set<string>();
    for (const s of states) {
      s.set();
      const want = laidByTheScene(b);
      const got = laidBodyBoxOf(b.state, b.boss, blank());
      expect(want, s.word).not.toBeNull();
      near(got, want);
      seen.add(JSON.stringify(want));
    }
    // The states are not one box said six times: the turn, the lean and the strike each move it.
    expect(seen.size).toBeGreaterThan(3);
  }, TEST_MS);

  it('joins the ice where the rules show him frozen, and not where he is under ground', () => {
    const b = bed();
    paintBody(b);
    name('status', STATUS_FROZEN, ANY, ice);
    const bare = { ...laidBodyBoxOf(b.state, b.boss, blank())! };
    b.boss.shown = [STATUS_FROZEN];
    b.boss.stunUntil = b.state.clock.tick + 2;
    const { x, y } = b.boss.pos;
    const frozen = laidBodyBoxOf(b.state, b.boss, blank());
    near(frozen, { left: x - ICE_WIDE / 2, right: x + ICE_WIDE / 2, top: y - ICE_HIGH / 2, low: y + ICE_HIGH / 2 });
    near(frozen, laidByTheScene(b));
    b.boss.pose = POSE_UNDER;
    near(laidBodyBoxOf(b.state, b.boss, blank()), bare);
  }, TEST_MS);

  it('is null where no painter answers his look, and where his painter lays no picture of him', () => {
    const b = bed();
    expect(laidBodyBoxOf(b.state, b.boss, blank())).toBeNull();
    paintBody(b, shadowAlone);
    expect(laidBodyBoxOf(b.state, b.boss, blank())).toBeNull();
  }, TEST_MS);

  it('asks his painter once, at the state\'s tick, and changes nothing of the state', () => {
    const b = bed();
    paintBody(b);
    const before = JSON.stringify(b.state);
    laidBodyBoxOf(b.state, b.boss, blank());
    expect(asked.times).toBe(1);
    expect(asked.now).toEqual([b.state.clock.tick]);
    expect(JSON.stringify(b.state)).toBe(before);
  }, TEST_MS);
});
