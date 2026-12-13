// THE CENSER HAULED BACK ALONG THE LANE OF SNAG THE CHAIN, ON THE SCENE'S LIST (Land 8's builder's ask of
// Dec 10, 2026, 4:08 PM MT, by the lead's ld8ae as he quotes it: "the censer's own picture travels back along
// it over the leading band (a stand-in until Land 8's pictures come)").
// THE PLAN: game-plan/boss-cards/LA8-dawnreach-terrace.md l.112, "after the Censer Bowl bursts at the lane's
// end, the chain lies along the lane's middle, a thin dark line from his hand to the censer, and the lane
// refills from its far end back toward him"; l.113, "If nobody snags it, the censer is hauled back along the
// lane at Run and its leading edge hurts (Hit)".
// WHAT IS HELD: the haul-back's own hazard (the signature's name, read from the data; its printed mark the
// lane's box said from its far end toward him; told, its shape the whole lane; live, the leading band, cut at
// the far end on its first ticks: the form of tests/sim/boss/bombardier-la8.test.ts at Land 8's builder's
// f6ac300dbbda9c3092c9112135fbb4a942895dea, MEASURED by him on its 132 live ticks, his mail of 4:11 PM MT)
// gives ONE item of the Fuse Roll's rolling keg (kegs.ts, KEG_ROLL: the censer's own picture is the picture
// of what bowled down the lane): told, lying at the lane's far end; live, at the band's leading edge, headed
// toward him, among the bodies by its place. Only where a painter of the look answers, as the rolling keg.
// THE HAZARD IS MADE BY THE TEST'S HAND in the scene as it stands; no rule runs. No number of the game is typed.
import { afterEach, describe, expect, it } from 'vitest';
import { bossSignature, kitCard, kitCardNumber, settingNumber } from '../../../src/data/index';
import { addHazard } from '../../../src/sim/contract/index';
import type { Hazard, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { KEG_KIND, KEG_ROLL } from '../../../src/scenes/level/kegs';
import { FLAG } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { ANY, register, unregister } from '../../../src/world/index';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

/** How near two lengths or angles are one (a rounding of the sums, no number of the game). */
const NEAR = 1e-9;
const TURN = Math.PI * 2;
/** The ticks of the test's own haul, and of its tell: lengths of the test, no numbers of the game. */
const LIVE = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k', 'l'].length;
const TOLD = ['a', 'b', 'c'].length;
/** The Bestiary's id of the Smoke-Chain Bearer (game-plan/ENEMIES-bosses.md l.815), whose signature the haul is. */
const BEARER = 'enemy_la8_smoke_chain_bearer';
const HAUL = bossSignature(BEARER).name;
const BOWL = kitCard('Bo2').name;
/** The lane's half width (card Bo2's) and the depth of a travelling body's leading edge (ENEMIES-bosses.md l.155). */
const HALF_WIDE = kitCardNumber('Bo2', 'Tell', 'wide_L') / [BOWL, BOWL].length;
const DEEP = settingNumber('boss_leading_edge_L');

let named = false;
function namePainter(): void {
  register(KEG_KIND, KEG_ROLL, ANY, () => {});
  named = true;
}
afterEach(() => {
  if (named) unregister(KEG_KIND, KEG_ROLL, ANY);
  named = false;
});

const censers = (model: SceneModel, state: State, alpha: number): DrawItem[] => copy(model.list(state, alpha).filter((o) => o.kind === KEG_KIND && o.look === KEG_ROLL));
/** The least turn between two angles. */
const turned = (p: number, q: number): number => Math.abs(((p - q) % TURN + TURN + Math.PI) % TURN - Math.PI);

/** A lane in the view: its far end, the unit of its way toward him, its length. */
interface Lane { fx: number; fy: number; ux: number; uy: number; length: number }
/** Four lanes about the view's middle, a quarter of the view's width long: toward him rightward, leftward, downward, upward. */
function lanes(state: State): Lane[] {
  const v = state.view;
  const length = v.w / [v, v, v, v].length;
  return [{ ux: 1, uy: 0 }, { ux: -1, uy: 0 }, { ux: 0, uy: 1 }, { ux: 0, uy: -1 }].map((u) => ({ ...u, fx: v.x - (u.ux * length) / 2, fy: v.y - (u.uy * length) / 2, length }));
}
/** A box along a lane from `from` L to `to` L past its far end, said toward him. */
const boxOn = (l: Lane, from: number, to: number) => {
  const mid = (from + to) / 2;
  const half = (to - from) / 2;
  return { kind: 'box' as const, x: l.fx + l.ux * mid, y: l.fy + l.uy * mid, hx: l.ux * half, hy: l.uy * half, w: HALF_WIDE };
};
/** The haul-back's hazard as it is laid: told, its shape the whole lane, its mark the lane's box from its far end toward him. */
function lay(state: State, l: Lane, attack: string): Hazard {
  const now = state.clock.tick;
  return addHazard(state, {
    ownerId: -1, owner: 'boss', attack, class: 'Hit', phase: 'tell', shape: boxOn(l, 0, l.length), liveAt: now + TOLD, endAt: now + TOLD + LIVE, once: true, own: {},
    mark: { kind: 'lane', shape: boxOn(l, 0, l.length), from: now },
  });
}
/** How far the leading edge is from the far end on live tick `k` (the first is 1), as the rules run it: the lane's length times k over the life. */
const frontAt = (l: Lane, k: number): number => (l.length * k) / LIVE;
/** One tick of the rules on the haul: the tick, and its shape: the whole lane while told, then the leading band, cut at the far end. */
function step(state: State, h: Hazard, l: Lane): void {
  state.clock.tick++;
  const k = state.clock.tick - h.liveAt + 1;
  if (k < 1) return;
  h.phase = 'live';
  const front = frontAt(l, k);
  h.shape = boxOn(l, Math.max(0, front - DEEP), front);
}

describe('the censer hauled back along the lane of Snag the Chain', () => {
  it('reads the signature\'s name from the data, and it is not the Censer Bowl\'s', () => {
    expect(HAUL.length).toBeGreaterThan(0);
    expect(HAUL).not.toBe(BOWL);
    // The band is cut on the haul's first ticks in this test: the leading edge, not the band's middle, is read.
    expect(DEEP).toBeGreaterThan(0);
  });

  it('told: one item lying at the lane\'s far end, headed toward him, not yet hauled; live: at the band\'s leading edge on every tick, between two ticks from the edge of the tick before; on each of four ways', () => {
    namePainter();
    const fresh = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state;
    for (const [n] of lanes(fresh).entries()) {
      const state = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state;
      const l = lanes(state)[n]!;
      const model = new SceneModel();
      model.tick(state, []);
      state.clock.tick++;
      const h = lay(state, l, HAUL);
      model.tick(state, []);
      const way = Math.atan2(l.uy, l.ux);
      // Told: at the far end, still.
      for (let i = 0; i < TOLD; i++) {
        for (const alpha of [0, 1]) {
          const got = censers(model, state, alpha);
          expect(got.length, `lane ${n}, told tick ${i}, alpha ${alpha}`).toBe(1);
          const g = got[0]!;
          expect(g.id).toBe(h.id);
          expect(Math.hypot(g.x - l.fx, g.y - l.fy), `lane ${n}: the far end`).toBeLessThan(NEAR);
          expect(turned(g.angle, way), `lane ${n}: toward him`).toBeLessThan(NEAR);
          expect(g.flown, `lane ${n}: not hauled yet`).toBe(0);
          expect(g.t).toBe(0);
          expect([g.stateSince, g.until]).toEqual([h.liveAt, h.endAt]);
          expect(g.size).toBe(HALF_WIDE);
        }
        if (i < TOLD - 1) { step(state, h, l); model.tick(state, []); }
      }
      // Live: the leading edge.
      let before = 0;
      for (let k = 1; k <= LIVE; k++) {
        step(state, h, l);
        model.tick(state, []);
        expect(h.phase).toBe('live');
        const front = frontAt(l, k);
        for (const alpha of [0, 1]) {
          const got = censers(model, state, alpha);
          expect(got.length, `lane ${n}, live tick ${k}, alpha ${alpha}`).toBe(1);
          const g = got[0]!;
          const want = alpha === 1 ? front : before;
          expect(Math.abs((g.flown ?? -1) - want), `lane ${n}, live tick ${k}, alpha ${alpha}: the L it is hauled`).toBeLessThan(NEAR);
          expect(Math.hypot(g.x - (l.fx + l.ux * want), g.y - (l.fy + l.uy * want)), `lane ${n}, live tick ${k}, alpha ${alpha}: the leading edge`).toBeLessThan(NEAR);
          expect(turned(g.angle, way)).toBeLessThan(NEAR);
          expect([g.id, g.stateSince, g.until]).toEqual([h.id, h.liveAt, h.endAt]);
          expect(g.flags & FLAG.reduceMotion).toBe(0);
        }
        before = front;
      }
      // At his end on the last tick; then the rules hold the hazard no more, and nothing is listed.
      expect(Math.abs(before - l.length)).toBeLessThan(NEAR);
      state.hazards.splice(state.hazards.indexOf(h), 1);
      state.clock.tick++;
      model.tick(state, []);
      expect(censers(model, state, 0)).toEqual([]);
    }
  });

  it('lies on the ground among the bodies by its place, under the knight\'s item', () => {
    namePainter();
    const state = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state;
    const l = lanes(state)[0]!;
    const model = new SceneModel();
    model.tick(state, []);
    state.clock.tick++;
    lay(state, l, HAUL);
    model.tick(state, []);
    const list = copy(model.list(state, 0));
    const at = list.findIndex((o) => o.kind === KEG_KIND && o.look === KEG_ROLL);
    expect(at).toBeGreaterThanOrEqual(0);
    expect(list.findIndex((o) => o.kind === 'rider')).toBeGreaterThan(at);
    expect(list.findIndex((o) => o.kind === 'ground')).toBeLessThan(at);
    expect(list.findIndex((o) => o.kind === 'hazard')).toBeLessThan(at);
  });

  it('RED CONTROLS: none with no painter of the look; none for a hazard of another name in the same form; the Censer Bowl\'s own lane has none while told, as before; none on a haul cancelled before it went live', () => {
    const laid = (attack: string, painted: boolean): { state: State; model: SceneModel; h: Hazard; l: Lane } => {
      if (painted && !named) namePainter();
      const state = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state;
      const l = lanes(state)[0]!;
      const model = new SceneModel();
      model.tick(state, []);
      state.clock.tick++;
      const h = lay(state, l, attack);
      model.tick(state, []);
      return { state, model, h, l };
    };
    // No painter: none, told and live.
    const bare = laid(HAUL, false);
    expect(censers(bare.model, bare.state, 0)).toEqual([]);
    for (let i = 0; i < TOLD; i++) { step(bare.state, bare.h, bare.l); bare.model.tick(bare.state, []); }
    expect(bare.h.phase).toBe('live');
    expect(censers(bare.model, bare.state, 1)).toEqual([]);
    // Another name: none, told and live.
    const other = laid(`${HAUL} ${BOWL}`, true);
    expect(censers(other.model, other.state, 0)).toEqual([]);
    for (let i = 0; i < TOLD; i++) { step(other.state, other.h, other.l); other.model.tick(other.state, []); }
    expect(other.h.phase).toBe('live');
    expect(censers(other.model, other.state, 1)).toEqual([]);
    // The Censer Bowl's own lane: none while told (the censer is in his hand), one when it rolls.
    const bowl = laid(BOWL, true);
    expect(censers(bowl.model, bowl.state, 0)).toEqual([]);
    for (let i = 0; i < TOLD; i++) { step(bowl.state, bowl.h, bowl.l); bowl.model.tick(bowl.state, []); }
    expect(bowl.h.phase).toBe('live');
    expect(censers(bowl.model, bowl.state, 1).length).toBe(1);
    // A snag: the rules clear the haul while it is told; nothing is listed from the next tick on.
    const snag = laid(HAUL, true);
    expect(censers(snag.model, snag.state, 0).length).toBe(1);
    snag.state.hazards.splice(snag.state.hazards.indexOf(snag.h), 1);
    snag.state.clock.tick++;
    snag.model.tick(snag.state, []);
    expect(censers(snag.model, snag.state, 0)).toEqual([]);
  });
});
