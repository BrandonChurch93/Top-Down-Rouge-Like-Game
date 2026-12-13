// THE CHAIN OF SNAG THE CHAIN, ON THE SCENE'S LIST (the keeper's row O2857; the effects' painter's ask of
// Dec 10, 2026, 5:22 PM MT: "kind burst, look `keg_chain` ...; x, y = the censer's ground point (the same
// point your keg_roll item of the haul stands on ...); x2, y2 = his ground point (the chain's root) ...;
// listed from the bowl's burst at the lane's end until the haul ends or a snag clears it; laid on the ground
// under the bodies and over the lane's mark").
// THE PLAN: game-plan/boss-cards/LA8-dawnreach-terrace.md l.112, "after the Censer Bowl bursts at the lane's
// end, the chain lies along the lane's middle, a thin dark line from his hand to the censer, and the lane
// refills from its far end back toward him"; l.113, "the censer is hauled back along the lane at Run".
// WHAT IS HELD: while the haul-back's own hazard stands, told or live (haul-censer.test.ts has its form), ONE
// item of the look `keg_chain` under the hazard's number: at the censer's ground point of that picture (the
// far end while told, the band's leading edge while live, between two ticks as the censer's item), its
// second place his ground point: the body the hazard names where one lives, shown between two ticks as his
// own item is, else the lane's end toward him. Over every mark's fill, under everything that lies or stands
// on the ground. Only where a painter of the look answers; none for the Censer Bowl's own lane.
// THE HAZARD IS MADE BY THE TEST'S HAND in the scene as it stands; no rule runs. No number of the game is typed.
import { afterEach, describe, expect, it } from 'vitest';
import { bossSignature, kitCard, kitCardNumber, settingNumber } from '../../../src/data/index';
import { NO_MAKER, addHazard } from '../../../src/sim/contract/index';
import type { Hazard, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import * as kegs from '../../../src/scenes/level/kegs';
import { KEG_KIND, KEG_ROLL } from '../../../src/scenes/level/kegs';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { ANY, register, unregister } from '../../../src/world/index';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

/** The look of the chain: the effects' painter's name of it (his ask, above). */
const KEG_CHAIN = 'keg_chain';

/** How near two lengths or angles are one (a rounding of the sums, no number of the game). */
const NEAR = 1e-9;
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

const named = new Set<string>();
function namePainter(look: string): void {
  if (named.has(look)) return;
  register(KEG_KIND, look, ANY, () => {});
  named.add(look);
}
afterEach(() => {
  for (const look of named) unregister(KEG_KIND, look, ANY);
  named.clear();
});

const looksOf = (model: SceneModel, state: State, alpha: number, look: string): DrawItem[] => copy(model.list(state, alpha).filter((o) => o.kind === KEG_KIND && o.look === look));
const chains = (model: SceneModel, state: State, alpha: number): DrawItem[] => looksOf(model, state, alpha, KEG_CHAIN);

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
function lay(state: State, l: Lane, attack: string, ownerId = NO_MAKER): Hazard {
  const now = state.clock.tick;
  return addHazard(state, {
    ownerId, owner: 'boss', attack, class: 'Hit', phase: 'tell', shape: boxOn(l, 0, l.length), liveAt: now + TOLD, endAt: now + TOLD + LIVE, once: true, own: {},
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

/** The scene of one lane with a haul laid on it, the model ticked. */
function bed(n: number, attack: string, ownerId = NO_MAKER): { state: State; model: SceneModel; h: Hazard; l: Lane } {
  const state = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state;
  const l = lanes(state)[n]!;
  const model = new SceneModel();
  model.tick(state, []);
  state.clock.tick++;
  const h = lay(state, l, attack, ownerId);
  model.tick(state, []);
  return { state, model, h, l };
}
/** The lane's end toward him. */
const nearEnd = (l: Lane): [number, number] => [l.fx + l.ux * l.length, l.fy + l.uy * l.length];

describe('the chain of Snag the Chain', () => {
  it('has the effects\' painter\'s name in kegs.ts', () => {
    expect((kegs as unknown as { KEG_CHAIN?: string }).KEG_CHAIN).toBe(KEG_CHAIN);
  });

  it('told: one item from the lane\'s far end to its end toward him; live: from the band\'s leading edge, on every tick and between two; gone with the hazard; on each of four ways', () => {
    namePainter(KEG_CHAIN);
    const ways = lanes(demoScene(aspectOf(PHASE_1_WINDOWS[0])).state).length;
    for (let n = 0; n < ways; n++) {
      const { state, model, h, l } = bed(n, HAUL);
      const [nx, ny] = nearEnd(l);
      for (let i = 0; i < TOLD; i++) {
        for (const alpha of [0, 1]) {
          const got = chains(model, state, alpha);
          expect(got.length, `lane ${n}, told tick ${i}, alpha ${alpha}`).toBe(1);
          const g = got[0]!;
          expect(g.id).toBe(h.id);
          expect(Math.hypot(g.x - l.fx, g.y - l.fy), `lane ${n}: the far end`).toBeLessThan(NEAR);
          expect(Math.hypot(g.x2 - nx, g.y2 - ny), `lane ${n}: his end`).toBeLessThan(NEAR);
        }
        if (i < TOLD - 1) { step(state, h, l); model.tick(state, []); }
      }
      let before = 0;
      for (let k = 1; k <= LIVE; k++) {
        step(state, h, l);
        model.tick(state, []);
        expect(h.phase).toBe('live');
        const front = frontAt(l, k);
        for (const alpha of [0, 1]) {
          const got = chains(model, state, alpha);
          expect(got.length, `lane ${n}, live tick ${k}, alpha ${alpha}`).toBe(1);
          const g = got[0]!;
          const want = alpha === 1 ? front : before;
          expect(Math.hypot(g.x - (l.fx + l.ux * want), g.y - (l.fy + l.uy * want)), `lane ${n}, live tick ${k}, alpha ${alpha}: the censer`).toBeLessThan(NEAR);
          expect(Math.hypot(g.x2 - nx, g.y2 - ny), `lane ${n}, live tick ${k}: his end`).toBeLessThan(NEAR);
          expect(g.id).toBe(h.id);
        }
        before = front;
      }
      state.hazards.splice(state.hazards.indexOf(h), 1);
      state.clock.tick++;
      model.tick(state, []);
      expect(chains(model, state, 0)).toEqual([]);
    }
  });

  it('ends on the censer\'s own item in every picture, where both looks have a painter', () => {
    namePainter(KEG_CHAIN);
    namePainter(KEG_ROLL);
    const { state, model, h, l } = bed(0, HAUL);
    for (let i = 0; i < TOLD + LIVE; i++) {
      for (const alpha of [0, 1 / [h, l].length, 1]) {
        const chain = chains(model, state, alpha);
        const censer = looksOf(model, state, alpha, KEG_ROLL);
        expect([chain.length, censer.length], `tick ${i}, alpha ${alpha}`).toEqual([1, 1]);
        expect([chain[0]!.x, chain[0]!.y]).toEqual([censer[0]!.x, censer[0]!.y]);
      }
      step(state, h, l);
      model.tick(state, []);
    }
  });

  it('roots at the body the hazard names where he lives, shown between two ticks as he is; at the lane\'s end where he is gone', () => {
    namePainter(KEG_CHAIN);
    const probe = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state;
    expect(probe.enemies.length).toBeGreaterThan(0);
    const { state, model, h, l } = bed(0, HAUL, probe.enemies[0]!.id);
    const he = state.enemies.find((e) => e.id === h.ownerId)!;
    expect(he).toBeDefined();
    // He stands off the lane's line, and moved since the tick before: the two places are told apart.
    he.prev.x = l.fx; he.prev.y = l.fy + l.length;
    he.pos.x = l.fx + l.length; he.pos.y = l.fy + l.length;
    for (const alpha of [0, 1 / [h, l].length, 1]) {
      const got = chains(model, state, alpha);
      expect(got.length, `alpha ${alpha}`).toBe(1);
      const wx = he.prev.x + (he.pos.x - he.prev.x) * alpha;
      const wy = he.prev.y + (he.pos.y - he.prev.y) * alpha;
      expect(Math.hypot(got[0]!.x2 - wx, got[0]!.y2 - wy), `alpha ${alpha}: his body`).toBeLessThan(NEAR);
      expect(Math.hypot(got[0]!.x - l.fx, got[0]!.y - l.fy)).toBeLessThan(NEAR);
    }
    // He is gone from the state: the lane's end toward him.
    state.enemies.splice(state.enemies.indexOf(he), 1);
    const [nx, ny] = nearEnd(l);
    const got = chains(model, state, 0);
    expect(got.length).toBe(1);
    expect(Math.hypot(got[0]!.x2 - nx, got[0]!.y2 - ny)).toBeLessThan(NEAR);
  });

  it('lies over the lane\'s mark and under everything that lies or stands on the ground, the censer too', () => {
    namePainter(KEG_CHAIN);
    namePainter(KEG_ROLL);
    const { state, model, h } = bed(0, HAUL);
    const list = copy(model.list(state, 0));
    const at = list.findIndex((o) => o.kind === KEG_KIND && o.look === KEG_CHAIN);
    expect(at).toBeGreaterThanOrEqual(0);
    const mark = list.findIndex((o) => o.kind === 'hazard' && o.id === h.id);
    expect(mark).toBeGreaterThanOrEqual(0);
    expect(mark).toBeLessThan(at);
    const over: readonly DrawItem['kind'][] = ['gem', 'coin', 'pickup', 'chest', 'enemy', 'rider', 'shot', 'number'];
    for (const kind of over) {
      const first = list.findIndex((o) => o.kind === kind);
      if (first >= 0) expect(first, kind).toBeGreaterThan(at);
    }
    // The bed holds a body and the knight: the order is told of something.
    expect(list.some((o) => o.kind === 'enemy')).toBe(true);
    expect(list.some((o) => o.kind === 'rider')).toBe(true);
    expect(list.findIndex((o) => o.kind === KEG_KIND && o.look === KEG_ROLL)).toBeGreaterThan(at);
  });

  it('RED CONTROLS: none with no painter of the look, though the censer\'s has one; none for a hazard of another name; none for the Censer Bowl\'s own lane, told or live; none on a haul cancelled before it went live', () => {
    // No painter of the chain: none, told and live.
    namePainter(KEG_ROLL);
    const bare = bed(0, HAUL);
    expect(chains(bare.model, bare.state, 0)).toEqual([]);
    for (let i = 0; i < TOLD; i++) { step(bare.state, bare.h, bare.l); bare.model.tick(bare.state, []); }
    expect(bare.h.phase).toBe('live');
    expect(chains(bare.model, bare.state, 1)).toEqual([]);
    expect(looksOf(bare.model, bare.state, 1, KEG_ROLL).length).toBe(1);
    namePainter(KEG_CHAIN);
    // Another name: none.
    const other = bed(0, `${HAUL} ${BOWL}`);
    expect(chains(other.model, other.state, 0)).toEqual([]);
    // The Censer Bowl's own lane: none while told, none while it rolls (the censer is on its way out).
    const bowl = bed(0, BOWL);
    expect(chains(bowl.model, bowl.state, 0)).toEqual([]);
    for (let i = 0; i < TOLD; i++) { step(bowl.state, bowl.h, bowl.l); bowl.model.tick(bowl.state, []); }
    expect(bowl.h.phase).toBe('live');
    expect(chains(bowl.model, bowl.state, 1)).toEqual([]);
    // A snag: the rules clear the haul while it is told; nothing is listed from the next tick on.
    const snag = bed(0, HAUL);
    expect(chains(snag.model, snag.state, 0).length).toBe(1);
    snag.state.hazards.splice(snag.state.hazards.indexOf(snag.h), 1);
    snag.state.clock.tick++;
    snag.model.tick(snag.state, []);
    expect(chains(snag.model, snag.state, 0)).toEqual([]);
  });
});
