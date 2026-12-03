// The edge marker of a boss out of view (src/ui/edge-marker.ts; game-plan/BALANCE-feel.md l.405): on the
// HUD-safe border, from the composed marker's form. The boss is laid on the state by hand at a place read from
// the view; the insets are the data's views; nothing is typed.
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { proseNumber } from '../../src/data/index';
import { cos, hypot, sin, TAU } from '../../src/core/math';
import { addHazard } from '../../src/sim/contract/index';
import type { Enemy, Hazard, State } from '../../src/sim/contract/index';
import { stampedeLaneWidthL } from '../../src/sim/director/index';
import { STANDING_STAGES } from '../../src/ui/bind';
import type { LayoutElement } from '../../src/ui/layouts';
import { compose } from '../../src/ui/compose';
import { bossMarker, bossMarkerForm, bossSafe, CHEVRON, CHEVRON_SOURCE, entryChevrons, entryOf, eventMarks, hudSafe, markerSource, pinOnBorder, ringBearings } from '../../src/ui/edge-marker';
import { hudRowShare, hudTopShare } from '../../src/ui/hud-top';
import type { Side } from '../../src/ui/edge-marker';
import { textScales } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { layoutFile, makeCore, WINDOW_NAMES } from '../app/helpers';

const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const HALF = 2;
const PCT = 100; // per cent: a unit
const BASE = textScales()[0]! * PCT;
const NEAR = 6; // the digits a place in the window is held to: the arithmetic's, not the game's

/** A ride with a boss standing at a place: the fight laid on the state as the boss module lays it. */
function withBoss(window: string, place: (view: State['view']) => { x: number; y: number }) {
  const core = makeCore(window);
  core.act('menu.title.ride');
  core.step();
  const state = core.state()!;
  const id = state.enemies.reduce((most, e) => Math.max(most, e.id), 0) + state.enemies.length;
  const body = { ...(state.enemies[0] ?? {}), id, pos: place(state.view), gone: false } as unknown as Enemy;
  state.enemies.push(body);
  state.boss = { fight: 0, last: false, card: '', enemyId: id, stage: 'fight', warningUntil: state.run.gateTick, ring: null, open: false, openUntil: state.run.gateTick, own: {} };
  return { core, state, body };
}

describe('the edge marker of a boss out of view', () => {
  it('the HUD-safe rectangle is the view less the plan\'s insets and the strip', () => {
    const { state } = withBoss('phoneUpright', (v) => ({ x: v.x, y: v.y }));
    const v = state.view;
    const safe = hudSafe(v);
    expect(v.base.hudTop).toBeGreaterThan(0);
    expect(safe.left - (v.x - v.w / HALF)).toBeCloseTo(proseNumber('edge_marker_inset_sides_bottom_L'), NEAR);
    expect(v.x + v.w / HALF - safe.right).toBeCloseTo(proseNumber('edge_marker_inset_sides_bottom_L'), NEAR);
    expect(v.y + v.h / HALF - safe.bottom).toBeCloseTo(proseNumber('edge_marker_inset_sides_bottom_L'), NEAR);
    expect(safe.top - (v.y - v.h / HALF)).toBeCloseTo(v.base.hudTop * v.zoom + proseNumber('edge_marker_inset_below_top_hud_L'), NEAR);
    expect(pinOnBorder(safe, { x: v.x, y: v.y })).toBeNull();
  });

  it('a lord out of view keeps his marker through his break and his death; none in the warning, none when he is dead (contract 3, B2)', () => {
    const { core, state } = withBoss(WINDOWS[0]!, (v) => ({ x: v.x - v.w, y: v.y }));
    const lay = core.layout();
    const source = markerSource(state)!;
    const form = bossMarkerForm(layoutFile(source.id, source.moment, lay.family))!;
    for (const stage of STANDING_STAGES) {
      state.boss!.stage = stage;
      expect(markerSource(state), stage).toEqual(source);
      expect(bossMarker(form, state, lay), stage).not.toBeNull();
    }
    for (const stage of ['warning', 'dead'] as const) {
      state.boss!.stage = stage;
      expect(markerSource(state), stage).toBeNull();
      expect(bossMarker(form, state, lay), stage).toBeNull();
    }
  });

  for (const window of WINDOWS) {
    it(`${window}: no marker for a boss inside the rectangle; one on the border, inside it, for a boss beyond each side`, () => {
      const inside = withBoss(window, (v) => ({ x: v.x, y: v.y }));
      const lay = inside.core.layout();
      const source = markerSource(inside.state)!;
      const form = bossMarkerForm(layoutFile(source.id, source.moment, lay.family))!;
      expect(form).not.toBeNull();
      expect(bossMarker(form, inside.state, lay)).toBeNull();
      const beyond: Record<Side, (v: State['view']) => { x: number; y: number }> = {
        left: (v) => ({ x: v.x - v.w, y: v.y }),
        right: (v) => ({ x: v.x + v.w, y: v.y }),
        top: (v) => ({ x: v.x, y: v.y - v.h }),
        bottom: (v) => ({ x: v.x, y: v.y + v.h }),
      };
      for (const side of Object.keys(beyond) as Side[]) {
        const { core, state, body } = withBoss(window, beyond[side]);
        const marker = bossMarker(form, state, lay)!;
        expect(marker.name).toBe(`boss edge marker, ${side}`);
        // The form is the composed one: the same parts, the same size.
        expect((marker.children ?? []).map((c) => c.name)).toEqual((form.children ?? []).map((c) => c.name));
        expect(marker.box!.slice(HALF)).toEqual(form.box!.slice(HALF));
        // Composed with the HUD, its backing stands in the window inside the HUD-safe rectangle, its outer side on the border.
        const file = layoutFile('boss_bar', 'bar_giant', lay.family);
        const done = compose({ ...file, elements: [marker] }, lay, { overScene: true, words, nameOf, deviceScale: core.window().deviceScale });
        const rects = done.items.flatMap((item) => ('rect' in item ? [item.rect] : []));
        expect(rects.length).toBeGreaterThan(0);
        const box = rects[0]!;
        const v = state.view;
        const safe = hudSafe(v);
        const toX = (x: number): number => ((x - (v.x - v.w / HALF)) / v.w) * lay.widthPx;
        const toY = (y: number): number => ((y - (v.y - v.h / HALF)) / v.h) * lay.heightPx;
        const pin = pinOnBorder(safe, body.pos)!;
        expect(pin.side).toBe(side);
        if (side === 'left') expect(box.x).toBeCloseTo(toX(safe.left), NEAR);
        if (side === 'right') expect(box.x + box.width).toBeCloseTo(toX(safe.right), NEAR);
        if (side === 'top') expect(box.y).toBeCloseTo(toY(safe.top), NEAR);
        if (side === 'bottom') expect(box.y + box.height).toBeCloseTo(toY(safe.bottom), NEAR);
        if (side === 'left' || side === 'right') expect(box.y + box.height / HALF).toBeCloseTo(toY(pin.y), NEAR);
        else expect(box.x + box.width / HALF).toBeCloseTo(toX(pin.x), NEAR);
      }
    });
  }
});

describe('the boss\'s marker under the boss\'s bar', () => {
  for (const window of WINDOWS) {
    it(`${window}: at the top border it stands below the bar, lower than the row's border; the other sides are the same`, () => {
      const { core, state, body } = withBoss(window, (v) => ({ x: v.x, y: v.y - v.h }));
      const lay = core.layout();
      const share = hudTopShare(lay, BASE);
      const rowL = hudRowShare(lay, BASE) * state.view.base.h;
      const v = state.view;
      // The view's own strip is the boss's block, deeper than the row alone.
      expect(v.base.hudTop).toBeCloseTo(share * v.base.h, NEAR);
      expect(v.base.hudTop).toBeGreaterThan(rowL);
      const safe = bossSafe(v);
      const row = hudSafe(v, rowL);
      expect(safe.top - row.top).toBeCloseTo((v.base.hudTop - rowL) * v.zoom, NEAR);
      expect({ ...safe, top: row.top }).toEqual(row);
      const source = markerSource(state)!;
      const form = bossMarkerForm(layoutFile(source.id, source.moment, lay.family))!;
      const marker = bossMarker(form, state, lay)!;
      const file = layoutFile('boss_bar', 'bar_giant', lay.family);
      const done = compose({ ...file, elements: [marker] }, lay, { overScene: true, words, nameOf, deviceScale: core.window().deviceScale });
      const box = done.items.flatMap((item) => ('rect' in item ? [item.rect] : []))[0]!;
      expect(pinOnBorder(safe, body.pos)!.side).toBe('top');
      expect(box.y).toBeCloseTo(((safe.top - (v.y - v.h / HALF)) / v.h) * lay.heightPx, NEAR);
      // Below the whole bar as it is laid in the window.
      expect(box.y).toBeGreaterThan(share * lay.heightPx);
    });
  }
});

describe('the attack-entry chevrons of an event\'s warning', () => {
  /** A ride with an event's mark laid on the state as the director lays it (src/sim/director/index.ts, markEvent). */
  function withMark(window: string, mark: (state: State, data: ReturnType<typeof makeCore>['data']) => Pick<Hazard, 'attack' | 'shape' | 'own'>) {
    const core = makeCore(window);
    core.act('menu.title.ride');
    core.step();
    const state = core.state()!;
    const at = state.run.gateTick + Math.ceil(core.data.number('ev_ring_warn_s') * core.data.stepHz);
    const hazard = addHazard(state, { ownerId: -1, owner: 'enemies', class: 'Graze', phase: 'tell', liveAt: at, endAt: at, once: false, raw: 0, ...mark(state, core.data) });
    const lay = core.layout();
    const form = bossMarkerForm(layoutFile(CHEVRON_SOURCE.id, CHEVRON_SOURCE.moment, lay.family))!;
    const rects = (elements: LayoutElement[]) => {
      const file = layoutFile('hud', 'hud_wave', lay.family);
      const done = compose({ ...file, elements }, lay, { overScene: true, words, nameOf, deviceScale: core.window().deviceScale });
      return done.items.flatMap((item) => ('rect' in item ? [item.rect] : []));
    };
    return { core, state, hazard, lay, form, rects };
  }
  const SIDES: Side[] = ['right', 'bottom', 'left', 'top'];
  const FROM: Record<Side, Side> = { right: 'left', bottom: 'top', left: 'right', top: 'bottom' };
  const arrowOf = (el: LayoutElement): LayoutElement => (el.children ?? []).find((c) => c.icon !== undefined)!;
  const TURN = 360; // degrees in a whole turn: a unit

  for (const window of WINDOWS) {
    it(`${window}: a stampede's lane has one chevron where it enters the HUD-safe border, pointing the way it runs`, () => {
      SIDES.forEach((toward, quarter) => {
        // The lane runs toward a side through the middle of the view, from beyond the view to beyond it.
        const dir = (TAU * quarter) / SIDES.length;
        const { state, lay, form, rects } = withMark(window, (st) => {
          const v = st.view;
          const reach = v.w + v.h;
          return { attack: 'Stampede lane', shape: { kind: 'capsule', x0: v.x - cos(dir) * reach, y0: v.y - sin(dir) * reach, x1: v.x + cos(dir) * reach, y1: v.y + sin(dir) * reach, r: stampedeLaneWidthL() / HALF }, own: { event: 'stampede', dir } };
        });
        expect(eventMarks(state)).toBe(true);
        const chevrons = entryChevrons(form, state, lay);
        expect(chevrons.map((c) => c.name)).toEqual([`${CHEVRON}, ${FROM[toward]}`]);
        const chevron = chevrons[0]!;
        // The composed marker's backing and arrow, without the boss's mark: no new form.
        const kept = (chevron.children ?? []).map((c) => c.name);
        expect(kept.length).toBeGreaterThan(1);
        expect((form.children ?? []).map((c) => c.name)).toEqual(expect.arrayContaining(kept));
        expect(kept.some((n) => /mark$/.test(n))).toBe(false);
        expect(chevron.box!.slice(HALF)).toEqual(form.box!.slice(HALF));
        // The composed arrow points right: the lane that runs right keeps it, each quarter on turns it a quarter.
        expect(arrowOf(chevron).rotate).toBe(((arrowOf(form).rotate ?? 0) + (quarter * TURN) / SIDES.length) % TURN);
        // In the window it stands inside the rectangle, its outer side on the border the lane comes through.
        const v = state.view;
        const safe = hudSafe(v);
        const toX = (x: number): number => ((x - (v.x - v.w / HALF)) / v.w) * lay.widthPx;
        const toY = (y: number): number => ((y - (v.y - v.h / HALF)) / v.h) * lay.heightPx;
        const box = rects(chevrons)[0]!;
        const side = FROM[toward];
        if (side === 'left') expect(box.x).toBeCloseTo(toX(safe.left), NEAR);
        if (side === 'right') expect(box.x + box.width).toBeCloseTo(toX(safe.right), NEAR);
        if (side === 'top') expect(box.y).toBeCloseTo(toY(safe.top), NEAR);
        if (side === 'bottom') expect(box.y + box.height).toBeCloseTo(toY(safe.bottom), NEAR);
        if (side === 'left' || side === 'right') expect(box.y + box.height / HALF).toBeCloseTo(toY(v.y), NEAR);
        else expect(box.x + box.width / HALF).toBeCloseTo(toX(v.x), NEAR);
      });
    });

    it(`${window}: a ring's mark has chevrons round the border along the bearings it comes from, and none over the gap`, () => {
      SIDES.forEach((toward, quarter) => {
        const gapDir = (TAU * quarter) / SIDES.length;
        let landR = 0;
        let gapL = 0;
        const { state, lay, form, rects } = withMark(window, (st, data) => {
          const v = st.view;
          landR = hypot(v.w, v.h) / HALF;
          gapL = data.number('ev_ring_gap_L');
          const r = gapL / HALF;
          return { attack: 'Ring', shape: { kind: 'ring', x: v.x, y: v.y, rInner: Math.min(v.w, v.h) / HALF - r, rOuter: Math.min(v.w, v.h) / HALF }, own: { event: 'ring', gapDir, gapL, landR } };
        });
        const bearings = ringBearings(gapDir, gapL, landR);
        const step = gapL / landR;
        expect(bearings.length).toBe(Math.floor(TAU / step) - 1);
        // No bearing lies in the gap: each is at least half the gap's own angle from the gap's bearing, both ways round.
        for (const b of bearings) {
          const off = (((b - gapDir) % TAU) + TAU) % TAU;
          expect(Math.min(off, TAU - off)).toBeGreaterThanOrEqual(step / HALF);
        }
        const chevrons = entryChevrons(form, state, lay);
        // The bearings whose place on the border lies in the open lane are left out; the others each have one.
        expect(chevrons.length).toBeGreaterThan(0);
        expect(chevrons.length).toBeLessThan(bearings.length + 1);
        // Every side carries some, and the place the gap's bearing meets the border is bare.
        for (const side of SIDES) expect(chevrons.some((c) => c.name === `${CHEVRON}, ${side}`)).toBe(true);
        const v = state.view;
        const safe = hudSafe(v);
        const gapX = ((Math.min(safe.right, Math.max(safe.left, v.x + cos(gapDir) * landR)) - (v.x - v.w / HALF)) / v.w) * lay.widthPx;
        const gapY = ((Math.min(safe.bottom, Math.max(safe.top, v.y + sin(gapDir) * landR)) - (v.y - v.h / HALF)) / v.h) * lay.heightPx;
        const onGapSide = chevrons.filter((c) => c.name === `${CHEVRON}, ${toward}`);
        const boxes = rects(onGapSide);
        expect(boxes.length).toBeGreaterThan(0);
        for (const box of boxes) {
          const mid = toward === 'left' || toward === 'right' ? box.y + box.height / HALF - gapY : box.x + box.width / HALF - gapX;
          // The open lane is gapL wide about the gap's bearing: no chevron's middle stands in it.
          const half = toward === 'left' || toward === 'right' ? ((gapL / HALF) / v.h) * lay.heightPx : ((gapL / HALF) / v.w) * lay.widthPx;
          expect(Math.abs(mid) + 1 / 10 ** NEAR).toBeGreaterThanOrEqual(half);
        }
        // Each chevron points in, the way the ring comes: against its side.
        for (const c of chevrons) {
          const side = c.name.slice(CHEVRON.length + HALF) as Side;
          const turns = (SIDES.indexOf(FROM[side]) * TURN) / SIDES.length;
          expect(arrowOf(c).rotate).toBe(((arrowOf(form).rotate ?? 0) + turns) % TURN);
        }
      });
    });
  }

  it('no mark, a mark that is not in its tell, or another event\'s mark: no chevron', () => {
    const { state, hazard, lay, form } = withMark(WINDOWS[0]!, (st) => ({ attack: 'Ambush', shape: { kind: 'ring', x: st.view.x, y: st.view.y, rInner: 0, rOuter: st.view.h }, own: { event: 'ambush' } }));
    expect(eventMarks(state)).toBe(false);
    expect(entryChevrons(form, state, lay)).toEqual([]);
    hazard.own = { event: 'ring', gapDir: 0, gapL: state.view.h / SIDES.length, landR: state.view.h };
    expect(entryChevrons(form, state, lay).length).toBeGreaterThan(0);
    hazard.phase = 'spent';
    expect(eventMarks(state)).toBe(false);
    expect(entryChevrons(form, state, lay)).toEqual([]);
    state.hazards.length = 0;
    expect(entryChevrons(form, state, lay)).toEqual([]);
  });

  it('a way that begins inside the rectangle, or passes it by, has no entry', () => {
    const { state } = withMark(WINDOWS[0]!, (st) => ({ attack: 'Ambush', shape: { kind: 'ring', x: st.view.x, y: st.view.y, rInner: 0, rOuter: st.view.h }, own: { event: 'ambush' } }));
    const v = state.view;
    const safe = hudSafe(v);
    expect(entryOf(safe, { x: v.x, y: v.y }, { x: v.x + v.w, y: v.y })).toBeNull();
    expect(entryOf(safe, { x: v.x - v.w, y: v.y - v.h }, { x: v.x + v.w, y: v.y - v.h })).toBeNull();
    expect(entryOf(safe, { x: v.x - v.w, y: v.y }, { x: v.x + v.w, y: v.y })).toEqual({ x: safe.left, y: v.y, side: 'left' });
  });
});

describe('the composed marker of the top side', () => {
  for (const window of WINDOWS) {
    it(`${window}: the right side's marker, turned to the top, stands as hud/hud_guide_arrows_off composes it`, () => {
      const { core, state } = withBoss(window, (v) => ({ x: v.x, y: v.y - v.h }));
      const lay = core.layout();
      const source = markerSource(state)!;
      const form = bossMarkerForm(layoutFile(source.id, source.moment, lay.family))!;
      const top = bossMarkerForm(layoutFile('hud', 'hud_guide_arrows_off', lay.family))!;
      expect(top.name).toBe('boss edge marker, top');
      const marker = bossMarker(form, state, lay)!;
      expect(marker.name).toBe(top.name);
      expect(marker.box!.slice(HALF)).toEqual(top.box!.slice(HALF));
      const UNIT = 1; // a design unit: the composer's own rounding of a part's place
      (top.children ?? []).forEach((want, i) => {
        const got = marker.children![i]!;
        expect(got.name).toBe(want.name);
        expect(got.part).toBe(want.part);
        expect(got.icon).toBe(want.icon);
        expect(got.rotate ?? 0).toBe(want.rotate ?? 0);
        got.box!.forEach((n, k) => expect(Math.abs(n - want.box![k]!)).toBeLessThan(UNIT));
      });
    });
  }
});

