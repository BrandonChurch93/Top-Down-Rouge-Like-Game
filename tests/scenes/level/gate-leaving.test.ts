// The Plunderer's leaving through a gate is shown (the lead's order of Dec 5, 2026, 3:53 AM MT, O1082: "he is
// drawn until he has crossed the threshold, thinning under the gate over his last steps, on the escape beat
// the rules send"). The rules: game-plan/ENEMIES-behaviours.md l.488 ("only crossing an authored gate on a
// walled field ... finishes the escape"), the beat `escape` of the event enemyBeat on the tick his middle is
// past the bound's line (src/sim/enemies/plunderer.ts, escapes), and his body out of the list on that tick.
// Every expected number is read from the data or worked out here from the made state; none is typed.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { stepSeconds } from '../../../src/sim/contract/index';
import type { Bounds, Enemy, SimEvent, Solid, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { GateLeavers } from '../../../src/scenes/level/gate-leaving';
import { FLAG, MAP_GATE } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { layItem } from '../../../src/scenes/level/table';
import { ANY, register, unregister } from '../../../src/world/index';
import { PHASE_1_WINDOWS, aspectOf, recorder } from './run';

/** The limit of a test of this file, in milliseconds: it reads no pack and rides no loop (a named number of its own). */
const TEST_MS = 60_000;
/** The slack of a sum of floats, no number of the game. */
const SLACK = 1e-9;
/** Shares of the way between two ticks a picture is asked at: no number of the game. */
const SHARES = [0, 0.25, 0.5, 0.75] as const;
/** How far inside the bound's line his middle stands on the tick before the beat, as a share of his radius: no number of the game. */
const NEAR_SHARE = 0.25;
/** More ticks than any leaving of this file lasts, counted from the made state (a body's width at his speed), doubled. */
const ticksMost = (e: Enemy, speed: number): number => 2 * Math.ceil((2 * e.radius) / (speed * stepSeconds())) + 2;

const WIDTH = settingNumber('escape_gate_width_L');
/** Half the depth of a wall and of a gate as the field lays them (src/sim/field/solids.ts, WALL_DEPTH). */
const R = settingNumber('camera_wall_overscan_L') / 2;
const COURT = settingNumber('courtyard_size_L') / 2;
/** The Run class, which the Plunderer flees at (ENEMIES-behaviours.md l.488, "Light, Run"). */
const RUN = settingNumber('speed_run') * settingNumber('knight_ride_speed_L_s');
const courtyard = (): Bounds => ({ x0: -COURT, y0: -COURT, x1: COURT, y1: COURT });

const SIDES = [
  { name: 'x0', alongX: false, out: -1 }, { name: 'x1', alongX: false, out: 1 },
  { name: 'y0', alongX: true, out: -1 }, { name: 'y1', alongX: true, out: 1 },
] as const;
type Side = (typeof SIDES)[number];

/** The id of the one gate of a made state: a name, no number of the game. */
const GATE_ID = 1;

/** A gate as the field lays it (src/sim/contract/types.ts, FieldGate): a capsule whose flat inner face lies on the bound's line. */
function gateAt(side: Side): Solid {
  const off = side.out * (COURT + R);
  const half = WIDTH / 2 + R;
  return { id: GATE_ID, class: MAP_GATE, shape: side.alongX ? { kind: 'capsule', x: 0, y: off, hx: half, hy: 0, r: R } : { kind: 'capsule', x: off, y: 0, hx: 0, hy: half, r: R } };
}

interface Made { state: State; model: SceneModel; e: Enemy; other: Enemy; at: { x: number; y: number }; inside: number; side: Side; speed: number }

/**
 * A walled state with one gate, a body in its opening that runs out, and a living body beside it; the scene
 * ticked with him standing there. `walled` false: the same on an open field.
 */
function made(side: Side, window: string = PHASE_1_WINDOWS[0], walled = true, speed = RUN): Made {
  const dev = demoScene(aspectOf(window));
  const state = dev.state;
  if (walled) state.field.bounds = courtyard();
  else delete state.field.bounds;
  state.field.solids = walled ? [gateAt(side)] : [];
  const e = state.enemies[0]!;
  const other = state.enemies[1]!;
  state.enemies = [e, other];
  const inside = e.radius * NEAR_SHARE;
  const line = side.out * (COURT - inside);
  const at = side.alongX ? { x: 0, y: line } : { x: line, y: 0 };
  e.pos = { ...at };
  e.prev = { ...at };
  e.vel = side.alongX ? { x: 0, y: side.out * speed } : { x: side.out * speed, y: 0 };
  // The living one: farther in, on the same line, so that the two pictures touch.
  const back = side.alongX ? { x: 0, y: line - side.out * e.radius } : { x: line - side.out * e.radius, y: 0 };
  other.pos = { ...back };
  other.prev = { ...back };
  other.vel = { x: 0, y: 0 };
  state.rider.pos = { x: 0, y: 0 };
  state.rider.prev = { x: 0, y: 0 };
  state.view.x = at.x;
  state.view.y = at.y;
  const model = new SceneModel();
  model.tick(state, []);
  return { state, model, e, other, at, inside, side, speed };
}

/** The rules end his escape: the beat, and the body out of the list (plunderer.ts, escapes; the host's `silent` removal). */
function escape(m: Made): void {
  m.state.clock.tick++;
  m.state.enemies = m.state.enemies.filter((o) => o.id !== m.e.id);
  const beat: SimEvent = { type: 'enemyBeat', tick: m.state.clock.tick, id: m.e.id, body: m.e.body, beat: 'escape' };
  m.model.tick(m.state, [beat]);
}

function shown(m: Made, alpha = 0): DrawItem | undefined {
  const it = m.model.list(m.state, alpha).find((o) => o.kind === 'enemy' && o.id === m.e.id);
  return it ? { ...it } : undefined;
}

/** How far a place lies past the bound's line of the side, along the way out. */
function past(m: Made, x: number, y: number): number {
  return (m.side.alongX ? y : x) * m.side.out - COURT;
}

describe('the Plunderer\'s leaving through a gate (O1082)', () => {
  it('is listed on from the tick of the escape beat, from where he stood, straight out through the gate, until the whole of him has crossed the line, in every window of Phase 1 and by every side', () => {
    for (const n of PHASE_1_WINDOWS) {
      for (const side of SIDES) {
        const m = made(side, n);
        const before = shown(m)!;
        expect(before, `the living body is listed in ${n}`).toBeDefined();
        expect(before.flags & FLAG.leaving).toBe(0);
        escape(m);
        // The picture at the tick's start: where he stood at the tick before, as every body is.
        const first = shown(m)!;
        expect(first, `he is listed on the tick of the beat, ${side.name} in ${n}`).toBeDefined();
        expect(first.x).toBeCloseTo(m.at.x, 12);
        expect(first.y).toBeCloseTo(m.at.y, 12);
        expect(first).toMatchObject({ size: m.e.radius, look: before.look, form: before.form, t: 0 });
        expect(first.flags & FLAG.leaving).toBe(FLAG.leaving);
        expect(Math.cos(first.angle)).toBeCloseTo(side.alongX ? 0 : side.out, 12);
        expect(Math.sin(first.angle)).toBeCloseTo(side.alongX ? side.out : 0, 12);
        expect(first.speed).toBeCloseTo(m.speed, 12);
        // The whole way: from where he stood to his whole circle past the line.
        const far = m.inside + m.e.radius;
        const stride = m.speed * stepSeconds();
        let last = -Infinity;
        let lastT = 0;
        let ticks = 0;
        let pictures = 0;
        for (; ticks < ticksMost(m.e, m.speed); ticks++) {
          let listed = 0;
          for (const a of SHARES) {
            const it = shown(m, a);
            if (!it) continue;
            listed++;
            pictures++;
            const out = past(m, it.x, it.y);
            // Straight out: no step along the wall, never back, never farther than the whole of him past the line.
            expect(side.alongX ? it.x : it.y).toBeCloseTo(side.alongX ? m.at.x : m.at.y, 12);
            expect(out).toBeGreaterThanOrEqual(last - SLACK);
            expect(out).toBeLessThanOrEqual(m.e.radius + SLACK);
            // So far as his own speed brings him tick by tick, from where he stood, and between two ticks
            // between his place of the tick before and his place of this one, as every body is.
            const from = Math.min(far, ticks * stride);
            const to = Math.min(far, (ticks + 1) * stride);
            expect(out + m.inside).toBeCloseTo(from + (to - from) * a, 9);
            // The share of his leaving that is spent: the share of the way.
            expect(it.t).toBeCloseTo((out + m.inside) / far, 9);
            expect(it.t).toBeGreaterThanOrEqual(lastT - SLACK);
            last = out;
            lastT = it.t;
          }
          if (listed === 0) break;
          m.state.clock.tick++;
          m.model.tick(m.state, []);
        }
        // He was listed to the end of his way and not past it: the ticks his speed takes for it.
        expect(pictures).toBeGreaterThan(SHARES.length);
        expect(ticks).toBe(Math.ceil(far / stride - SLACK));
        expect(lastT).toBeGreaterThan(0);
        expect(shown(m), 'no more once he has crossed').toBeUndefined();
        // And never again.
        m.state.clock.tick++;
        m.model.tick(m.state, []);
        expect(shown(m)).toBeUndefined();
      }
    }
  }, TEST_MS);

  it('thins him over those steps: every part of his picture is laid at the share of his leaving that is left, a stand-in and a painter\'s alike', () => {
    const m = made(SIDES[2]);
    escape(m);
    m.state.clock.tick++;
    m.model.tick(m.state, []);
    const it = shown(m, SHARES[2])!;
    expect(it.t).toBeGreaterThan(0);
    expect(it.t).toBeLessThan(1);
    // The stand-in: beside the same item with no leaving in it.
    const whole = recorder();
    layItem({ ...it, thins: undefined, t: 0 } as DrawItem, whole.sink);
    const thin = recorder();
    layItem(it, thin.sink);
    expect(thin.parts.length).toBe(whole.parts.length);
    expect(thin.parts.length).toBeGreaterThan(0);
    for (let k = 0; k < thin.parts.length; k++) {
      expect(thin.parts[k]!.alpha).toBeCloseTo(whole.parts[k]!.alpha * (1 - it.t), 12);
      expect({ ...thin.parts[k]!, alpha: 0 }).toEqual({ ...whole.parts[k]!, alpha: 0 });
    }
    // A painter: it is handed the item and draws him whole; the scene thins what it lays.
    const FRAME = 'a frame of the test';
    register('enemy', it.look, ANY, (w, s) => {
      s.picture(FRAME, w.x, w.y, 1, 1, 0, 0xffffff, 1);
      s.add('disc', w.x, w.y, w.size, w.size, 0, 0xffffff, 1);
    });
    try {
      const painted = recorder();
      expect(layItem(it, painted.sink)).toBe(true);
      expect(painted.pictures.map((p) => p.frame)).toEqual([FRAME]);
      expect(painted.pictures[0]!.alpha).toBeCloseTo(1 - it.t, 12);
      expect(painted.parts.length).toBe(1);
      expect(painted.parts[0]!.alpha).toBeCloseTo(1 - it.t, 12);
    } finally {
      unregister('enemy', it.look, ANY);
    }
  }, TEST_MS);

  it('lies over the gate he goes through and under every living body, and carries no mark of health', () => {
    for (const side of SIDES) {
      const m = made(side);
      escape(m);
      const list = m.model.list(m.state, SHARES[1]);
      const gate = list.findIndex((o) => o.kind === 'solid' && o.id === GATE_ID);
      const he = list.findIndex((o) => o.kind === 'enemy' && o.id === m.e.id);
      const living = list.findIndex((o) => o.kind === 'enemy' && o.id === m.other.id);
      expect(gate).toBeGreaterThanOrEqual(0);
      expect(he).toBeGreaterThan(gate);
      expect(living).toBeGreaterThan(he);
      expect(list.some((o) => o.id === m.e.id && (o.kind === 'health' || o.kind === 'status'))).toBe(false);
    }
  }, TEST_MS);

  it('shows nothing of a body that escapes on an open field, of a beat that is no escape, and of a body the scene never saw at the tick before', () => {
    const open = made(SIDES[0], PHASE_1_WINDOWS[0], false);
    escape(open);
    expect(shown(open)).toBeUndefined();
    // Another beat of a body that stays: he is listed as the living body he is.
    const stays = made(SIDES[0]);
    stays.state.clock.tick++;
    stays.model.tick(stays.state, [{ type: 'enemyBeat', tick: stays.state.clock.tick, id: stays.e.id, body: stays.e.body, beat: 'dig' }]);
    expect(shown(stays)!.flags & FLAG.leaving).toBe(0);
    // A scene made on the tick of the beat itself holds no place of his.
    const late = made(SIDES[0]);
    late.state.clock.tick++;
    late.state.enemies = late.state.enemies.filter((o) => o.id !== late.e.id);
    const fresh = new SceneModel();
    fresh.tick(late.state, [{ type: 'enemyBeat', tick: late.state.clock.tick, id: late.e.id, body: late.e.body, beat: 'escape' }]);
    expect(fresh.list(late.state, 0).some((o) => o.id === late.e.id && o.kind === 'enemy')).toBe(false);
  }, TEST_MS);

  it('goes at the Run class where the rules had him standing on his last tick', () => {
    const m = made(SIDES[3], PHASE_1_WINDOWS[0], true, 0);
    escape(m);
    const first = shown(m)!;
    expect(first.speed).toBe(RUN);
    m.state.clock.tick++;
    m.model.tick(m.state, []);
    const next = shown(m)!;
    expect(past(m, next.x, next.y) + m.inside).toBeCloseTo(Math.min(m.inside + m.e.radius, RUN * stepSeconds()), 9);
  }, TEST_MS);
});

// THE BOSS'S RUNNER OUT OF HIS RING (gate-leaving.ts, startBoss; the real loop's proof is
// gate-leaving-game.test.ts). Here the keeper of places alone, on a fight said by hand: only the fields it
// reads (the fight's body, its ring, its pose).
describe('a fight\'s own body that got away: where the scene draws him on from, and when it does not', () => {
  /** A ring about the field's middle, of twice the courtyard's half, with the first body as the fight's own. */
  const RING_R = 2 * COURT;
  function fightOf(insideL: number, speed: number): { state: State; e: Enemy; keeper: GateLeavers } {
    const state = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state;
    const e = state.enemies[0]!;
    const far = RING_R - insideL;
    // Up and to the right of the ring's middle, by a 3-4-5 corner.
    e.pos.x = far * 0.6;
    e.pos.y = far * 0.8;
    e.vel.x = speed * 0.6;
    e.vel.y = speed * 0.8;
    state.boss = { fight: 1, card: 'card', enemyId: e.id, ring: { x: 0, y: 0, r: RING_R }, pose: 'gate' } as unknown as State['boss'];
    return { state, e, keeper: new GateLeavers() };
  }
  const side = (): 1 => 1;

  it('seen with his rim on the line at the tick before: he goes on straight out of the ring, at his own speed, for his distance inside the line and one radius more, in the pose the fight said', () => {
    const { state, e, keeper } = fightOf(0, RUN);
    const inside = e.radius;
    e.pos.x -= inside * 0.6;
    e.pos.y -= inside * 0.8;
    keeper.tick(state, side);
    const seenAt = { x: e.pos.x, y: e.pos.y };
    // The rules' last step of his, a share of his radius farther out, and the event's place there.
    const stepOut = e.radius * NEAR_SHARE;
    const pos = { x: seenAt.x + stepOut * 0.6, y: seenAt.y + stepOut * 0.8 };
    state.clock.tick++;
    keeper.startBoss(state.clock.tick, pos, RUN / 2);
    expect(keeper.leaving.length).toBe(1);
    const g = keeper.leaving[0]!;
    expect(g.id).toBe(e.id);
    // From the event's place; the tick before, where the scene saw him.
    expect(g.x).toBe(pos.x);
    expect(g.y).toBe(pos.y);
    expect(g.px).toBe(seenAt.x);
    expect(g.py).toBe(seenAt.y);
    expect(g.dx).toBeCloseTo(0.6, 9);
    expect(g.dy).toBeCloseTo(0.8, 9);
    expect(g.speed).toBeCloseTo(RUN, 9);
    expect(g.far).toBeCloseTo(inside - stepOut + e.radius, 9);
    expect(g.state).toBe('gate');
    expect(g.body).toBe(e.body);
    expect(g.form).toBe(e.form);
    // Once only: a second word of the same tick starts no second one.
    keeper.startBoss(state.clock.tick, pos, RUN / 2);
    expect(keeper.leaving.length).toBe(1);
    // The tick he starts in steps him no farther: the event's place is his place of that tick.
    state.boss = null;
    keeper.tick(state, side);
    expect(g.x).toBe(pos.x);
    expect(g.y).toBe(pos.y);
    expect(g.px).toBe(seenAt.x);
    expect(g.py).toBe(seenAt.y);
    expect(g.gone).toBe(0);
    // The next one: one step of his, straight out.
    state.clock.tick++;
    keeper.tick(state, side);
    const stride = Math.min(g.far, RUN * stepSeconds());
    expect(g.px).toBe(pos.x);
    expect(g.py).toBe(pos.y);
    expect(g.x).toBeCloseTo(pos.x + stride * 0.6, 9);
    expect(g.y).toBeCloseTo(pos.y + stride * 0.8, 9);
    expect(g.gone).toBeCloseTo(stride, 9);
  }, TEST_MS);

  it('standing still, he goes at the speed handed in', () => {
    const { state, e, keeper } = fightOf(0, 0);
    // His rim a share of his radius past the line: with no step of his own, the line itself is the bound.
    e.pos.x -= e.radius * NEAR_SHARE * 0.6;
    e.pos.y -= e.radius * NEAR_SHARE * 0.8;
    keeper.tick(state, side);
    state.clock.tick++;
    keeper.startBoss(state.clock.tick, e.pos, RUN / 2);
    expect(keeper.leaving[0]!.speed).toBeCloseTo(RUN / 2, 9);
  }, TEST_MS);

  it('not seen at the tick before, or with his rim farther from the line than one step of his: nothing is drawn on', () => {
    const late = fightOf(0, RUN);
    late.e.pos.x -= late.e.radius * 0.6;
    late.e.pos.y -= late.e.radius * 0.8;
    late.keeper.tick(late.state, side);
    late.state.clock.tick += 2;
    late.keeper.startBoss(late.state.clock.tick, late.e.pos, RUN);
    expect(late.keeper.leaving.length).toBe(0);

    const deep = fightOf(0, RUN);
    const inside = deep.e.radius + 2 * RUN * stepSeconds();
    deep.e.pos.x -= inside * 0.6;
    deep.e.pos.y -= inside * 0.8;
    deep.keeper.tick(deep.state, side);
    deep.state.clock.tick++;
    deep.keeper.startBoss(deep.state.clock.tick, deep.e.pos, RUN);
    expect(deep.keeper.leaving.length).toBe(0);

    const none = fightOf(0, RUN);
    none.state.boss = null;
    none.keeper.tick(none.state, side);
    none.state.clock.tick++;
    none.keeper.startBoss(none.state.clock.tick, none.e.pos, RUN);
    expect(none.keeper.leaving.length).toBe(0);

    const cleared = fightOf(0, RUN);
    cleared.e.pos.x -= cleared.e.radius * 0.6;
    cleared.e.pos.y -= cleared.e.radius * 0.8;
    cleared.keeper.tick(cleared.state, side);
    cleared.keeper.reset();
    cleared.state.clock.tick++;
    cleared.keeper.startBoss(cleared.state.clock.tick, cleared.e.pos, RUN);
    expect(cleared.keeper.leaving.length).toBe(0);
  }, TEST_MS);
});
