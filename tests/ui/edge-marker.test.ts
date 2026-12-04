// The edge marker of a boss out of view (src/ui/edge-marker.ts; game-plan/BALANCE-feel.md l.405): on the
// HUD-safe border, from the composed marker's form. The boss is laid on the state by hand at a place read from
// the view; the insets are the data's views; nothing is typed.
import './fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { proseNumber } from '../../src/data/index';
import { cos, hypot, sin, TAU } from '../../src/core/math';
import { addHazard } from '../../src/sim/contract/index';
import type { Enemy, Hazard, State } from '../../src/sim/contract/index';
import { stampedeLaneWidthL } from '../../src/sim/director/index';
import { crowSweep } from '../../src/sim/enemies/crow';
import { keysOf } from '../../src/sim/enemies/hand';
import { STANDING_STAGES } from '../../src/ui/bind';
import type { LayoutElement } from '../../src/ui/layouts';
import { compose } from '../../src/ui/compose';
import { bossMarker, bossMarkerForm, bossSafe, CHEVRON, CHEVRON_SOURCE, entryChevrons, entryOf, eventMarks, hudSafe, markerSource, pinOnBorder, ringSides } from '../../src/ui/edge-marker';
import { hudRowShare, hudTopShare } from '../../src/ui/hud-top';
import type { Side } from '../../src/ui/edge-marker';
import { textScales } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { layoutFile, makeCore, WINDOW_NAMES } from '../app/helpers';
import { makeHandBed } from '../sim/enemies/handbed';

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
  function withMark(window: string, mark: (state: State, data: ReturnType<typeof makeCore>['data']) => Pick<Hazard, 'attack' | 'shape' | 'own'> & Partial<Pick<Hazard, 'owner' | 'ownerId' | 'mark'>>) {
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
    // A lane may be laid as a box (contract 3B: Hazard.shape is an AnyShape; the lead's order of Dec 3, 2026,
    // 5:27 PM MT, "each owner reads its own lines and makes each take a box"): the same lane as a box, its
    // half vector given either way round, has the same one chevron as the capsule's, by the mark's own `dir`.
    it(`${window}: a stampede's lane laid as a box has the chevron of the same lane laid as a capsule, whichever way its half vector is given`, () => {
      SIDES.forEach((_toward, quarter) => {
        const dir = (TAU * quarter) / SIDES.length;
        const chevronsOf = (shapeOf: (v: { x: number; y: number; w: number; h: number }, reach: number) => unknown) => {
          const { state, lay, form, rects } = withMark(window, (st) => {
            const v = st.view;
            return { attack: 'Stampede lane', shape: shapeOf(v, v.w + v.h) as never, own: { event: 'stampede', dir } };
          });
          const chevrons = entryChevrons(form, state, lay);
          return { names: chevrons.map((c) => c.name), rects: rects(chevrons), turns: chevrons.map((c) => arrowOf(c).rotate) };
        };
        const r = stampedeLaneWidthL() / HALF;
        const capsule = chevronsOf((v, reach) => ({ kind: 'capsule', x0: v.x - cos(dir) * reach, y0: v.y - sin(dir) * reach, x1: v.x + cos(dir) * reach, y1: v.y + sin(dir) * reach, r }));
        expect(capsule.names.length).toBe(1);
        for (const way of [1, -1]) {
          const box = chevronsOf((v, reach) => ({ kind: 'box', x: v.x, y: v.y, hx: way * cos(dir) * reach, hy: way * sin(dir) * reach, w: r }));
          expect(box, `the half vector ${way > 0 ? 'along' : 'against'} the run`).toEqual(capsule);
        }
      });
    });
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

    it(`${window}: a ring's mark has one chevron at the middle of each side it comes over, and none on the side the gap's bearing leaves by`, () => {
      SIDES.forEach((toward, quarter) => {
        // The gap's bearing a little off the side's own, both ways: it leaves by that side still.
        for (const lean of [0, 1, -1]) {
          const gapDir = (TAU * quarter) / SIDES.length + (lean * TAU) / (SIDES.length * SIDES.length * SIDES.length);
          const { state, lay, form, rects } = withMark(window, (st, data) => {
            const v = st.view;
            const gapL = data.number('ev_ring_gap_L');
            // The ring lands beyond every corner of the view.
            return { attack: 'Ring', shape: { kind: 'ring', x: v.x, y: v.y, rInner: Math.min(v.w, v.h) / HALF - gapL, rOuter: Math.min(v.w, v.h) / HALF }, own: { event: 'ring', gapDir, gapL, landR: hypot(v.w, v.h) / HALF } };
          });
          const v = state.view;
          const safe = hudSafe(v);
          const others = SIDES.filter((side) => side !== toward);
          expect(ringSides(safe, { x: v.x, y: v.y }, gapDir, hypot(v.w, v.h) / HALF).sort()).toEqual([...others].sort());
          const chevrons = entryChevrons(form, state, lay);
          // One a side, and the side the gap's bearing leaves by is bare.
          expect(chevrons.map((c) => c.name).sort()).toEqual(others.map((side) => `${CHEVRON}, ${side}`).sort());
          const toX = (x: number): number => ((x - (v.x - v.w / HALF)) / v.w) * lay.widthPx;
          const toY = (y: number): number => ((y - (v.y - v.h / HALF)) / v.h) * lay.heightPx;
          const boxes = rects(chevrons);
          chevrons.forEach((c) => {
            const side = c.name.slice(CHEVRON.length + HALF) as Side;
            // The composed marker's backing and arrow at the composed size: no new form.
            expect(c.box!.slice(HALF)).toEqual(form.box!.slice(HALF));
            // It points in, the way the ring comes: against its side.
            const turns = (SIDES.indexOf(FROM[side]) * TURN) / SIDES.length;
            expect(arrowOf(c).rotate).toBe(((arrowOf(form).rotate ?? 0) + turns) % TURN);
            // In the window: its outer side on the border, its middle at the middle of that side.
            const [, , w, h] = c.box as [number, number, number, number];
            const box = boxes.find((r) => Math.abs(r.width - w * lay.pxPerUnit) < 1 / 10 ** NEAR && Math.abs(r.height - h * lay.pxPerUnit) < 1 / 10 ** NEAR && (
              side === 'left' ? Math.abs(r.x - toX(safe.left)) : side === 'right' ? Math.abs(r.x + r.width - toX(safe.right)) : side === 'top' ? Math.abs(r.y - toY(safe.top)) : Math.abs(r.y + r.height - toY(safe.bottom))) < 1 / 10 ** NEAR);
            expect(box, `${side} of ${toward}`).toBeDefined();
            if (side === 'left' || side === 'right') expect(box!.y + box!.height / HALF).toBeCloseTo(toY((safe.top + safe.bottom) / HALF), NEAR);
            else expect(box!.x + box!.width / HALF).toBeCloseTo(toX((safe.left + safe.right) / HALF), NEAR);
          });
        }
      });
    });

    it(`${window}: a side the ring does not come over carries no chevron`, () => {
      const { state, hazard, lay, form } = withMark(window, (st, data) => {
        const v = st.view;
        const gapL = data.number('ev_ring_gap_L');
        return { attack: 'Ring', shape: { kind: 'ring', x: v.x, y: v.y, rInner: 0, rOuter: gapL }, own: { event: 'ring', gapDir: 0, gapL, landR: gapL } };
      });
      const v = state.view;
      const safe = hudSafe(v);
      // How far each side of the border is from the ring's centre.
      const far: Record<Side, number> = { left: v.x - safe.left, right: safe.right - v.x, top: v.y - safe.top, bottom: safe.bottom - v.y };
      const reaches = Object.values(far).sort((a, b) => a - b);
      // The gap's bearing leaves by the right side (bearing zero): the three others are asked.
      const asked = SIDES.filter((side) => side !== 'right');
      // Landing short of the nearest side: none. Between two reaches: the sides nearer than it. Beyond the farthest: all three.
      const lands = [reaches[0]! / HALF, ...reaches.slice(1).map((r, i) => (r + reaches[i]!) / HALF), reaches.at(-1)! + reaches[0]!];
      const counts = new Set<number>();
      for (const landR of lands) {
        hazard.own = { ...hazard.own, landR };
        const want = asked.filter((side) => far[side] < landR);
        expect(entryChevrons(form, state, lay).map((c) => c.name).sort(), String(landR)).toEqual(want.map((side) => `${CHEVRON}, ${side}`).sort());
        counts.add(want.length);
      }
      expect(counts.has(0)).toBe(true);
      expect(counts.has(asked.length)).toBe(true);
    });
  }

  // The lead's order of Dec 3, 2026, 8:49 PM MT (BALANCE-feel.md l.105, l.127; ENEMIES-bosses.md l.127): a boss's
  // or a lord's lane in its tell whose origin lies off the screen has the one chevron where its middle line comes
  // into the HUD-safe rectangle. The field read is the contract's Hazard.owner ('boss': the module that moves a
  // boss and a lord alike, src/sim/boss/, src/sim/boss/lords/frame.ts).
  for (const window of WINDOWS) {
    it(`${window}: a boss's or a lord's lane in its tell from off the screen has the one chevron a stampede's lane of the same line has`, () => {
      SIDES.forEach((toward, quarter) => {
        const dir = (TAU * quarter) / SIDES.length;
        const laneOf = (v: State['view']): Hazard['shape'] => {
          const reach = v.w + v.h;
          return { kind: 'capsule', x0: v.x - cos(dir) * reach, y0: v.y - sin(dir) * reach, x1: v.x + cos(dir) * reach, y1: v.y + sin(dir) * reach, r: stampedeLaneWidthL() / HALF };
        };
        const told = (own: Hazard['own'], owner: Hazard['owner']) => {
          const { state, lay, form, rects, hazard } = withMark(window, (st) => ({ attack: 'A lane', shape: laneOf(st.view), own, owner, ownerId: owner === 'boss' ? 0 : -1 }));
          const chevrons = entryChevrons(form, state, lay);
          return { state, lay, form, hazard, marks: eventMarks(state), seen: { names: chevrons.map((c) => c.name), rects: rects(chevrons), turns: chevrons.map((c) => arrowOf(c).rotate) } };
        };
        const stampede = told({ event: 'stampede', dir }, 'enemies');
        expect(stampede.seen.names).toEqual([`${CHEVRON}, ${FROM[toward]}`]);
        const boss = told({}, 'boss');
        expect(boss.marks, toward).toBe(true);
        expect(boss.seen, toward).toEqual(stampede.seen);
        // For the whole tell, and no longer.
        boss.hazard.phase = 'live';
        expect(entryChevrons(boss.form, boss.state, boss.lay), toward).toEqual([]);
        // An enemy's lane that is no event's has none (BALANCE-feel.md l.105: a regular enemy starts no tell off screen).
        const enemy = told({}, 'enemies');
        expect(enemy.marks, toward).toBe(false);
        expect(enemy.seen.names, toward).toEqual([]);
      });
    });
    it(`${window}: a boss's lane whose origin is on the screen has no chevron: wholly inside, leaving the screen, or begun under the HUD`, () => {
      SIDES.forEach((_toward, quarter) => {
        const dir = (TAU * quarter) / SIDES.length;
        const none = (ends: (v: State['view']) => { x0: number; y0: number; x1: number; y1: number }, why: string): void => {
          const { state, lay, form } = withMark(window, (st) => ({ attack: 'A lane', shape: { kind: 'capsule', ...ends(st.view), r: stampedeLaneWidthL() / HALF }, own: {}, owner: 'boss', ownerId: 0 }));
          expect(entryChevrons(form, state, lay), `${why}, quarter ${quarter}`).toEqual([]);
        };
        const short = (v: State['view']): number => Math.min(v.w, v.h) / (HALF * SIDES.length);
        none((v) => ({ x0: v.x, y0: v.y, x1: v.x + cos(dir) * short(v), y1: v.y + sin(dir) * short(v) }), 'wholly inside');
        none((v) => ({ x0: v.x, y0: v.y, x1: v.x + cos(dir) * (v.w + v.h), y1: v.y + sin(dir) * (v.w + v.h) }), 'from the middle out of the screen');
      });
      // Begun on the screen between its edge and the HUD-safe border (half way across the inset), run to the middle.
      const side = proseNumber('edge_marker_inset_sides_bottom_L');
      const { state, lay, form } = withMark(window, (st) => {
        const v = st.view;
        return { attack: 'A lane', shape: { kind: 'capsule', x0: v.x - v.w / HALF + side / HALF, y0: v.y, x1: v.x, y1: v.y, r: stampedeLaneWidthL() / HALF }, own: {}, owner: 'boss', ownerId: 0 };
      });
      expect(entryChevrons(form, state, lay)).toEqual([]);
    });
  }

  // The lead's ruling of Dec 3, 2026, 9:56 PM MT: the Crow Sweep's band says it is a cross-screen lane by the
  // contract's own field, `mark.kind` 'stampede' (src/sim/enemies/crow.ts, lockSweep; DANGER_MARK_KINDS), whatever
  // its owner: the reader lays the one chevron for it, for the whole tell; one, not two, when that hazard is also a
  // boss's or the director's. The band is laid by the real hand (crowSweep on the enemies' own bed, in this
  // window's view), not by this file: a flock outside an edge of the view, heading in through its middle.
  const CROWS = { land: 'LA1', body: 'Carrion Crow-Swarm', band: 'crow.band' };
  function crowBand(view: State['view'], dir: number, back: (v: State['view'], out: number) => number): Hazard {
    const bed = makeHandBed([crowSweep]);
    bed.state.view = structuredClone(view);
    const d = { x: cos(dir), y: sin(dir) };
    const out = back(view, bed.data.number('spawn_ring_margin_L'));
    for (const rank of [0, 1]) {
      for (const file of [-1, 0, 1]) {
        const crow = bed.put(CROWS.land, CROWS.body, 'event', { x: 0, y: 0 });
        const along = -out - rank * crow.radius * HALF;
        const across = file * crow.radius * HALF;
        crow.pos = { x: view.x + d.x * along - d.y * across, y: view.y + d.y * along + d.x * across };
        crow.prev = { ...crow.pos };
        keysOf(crow).fx = d.x;
        keysOf(crow).fy = d.y;
      }
    }
    bed.rider({ x: view.x - d.y * (view.w + view.h), y: view.y + d.x * (view.w + view.h) });
    bed.step();
    const band = bed.state.hazards.find((h) => h.own['hand'] === CROWS.band);
    expect(band, 'the hand laid its band').toBeDefined();
    expect(band!.phase).toBe('tell');
    expect(band!.mark?.kind).toBe('stampede');
    return band!;
  }
  /** How far back from the view's middle a flock stands that is beyond the view's edge by the spawn ring's margin, on a heading. */
  const beyond = (dir: number) => (v: State['view'], out: number): number => (Math.abs(cos(dir)) * v.w + Math.abs(sin(dir)) * v.h) / HALF + out;
  for (const window of WINDOWS) {
    it(`${window}: the Crow Sweep's band, as the hand lays it from off the screen, has the one chevron a stampede's lane of the same line has, for its tell`, () => {
      SIDES.forEach((toward, quarter) => {
        const dir = (TAU * quarter) / SIDES.length;
        const told = (mark: (st: State) => Pick<Hazard, 'attack' | 'shape' | 'own'> & Partial<Pick<Hazard, 'owner' | 'ownerId' | 'mark'>>) => {
          const { state, lay, form, rects, hazard } = withMark(window, mark);
          const chevrons = entryChevrons(form, state, lay);
          return { state, lay, form, hazard, marks: eventMarks(state), names: chevrons.map((c) => c.name), rects: rects(chevrons), turns: chevrons.map((c) => arrowOf(c).rotate) };
        };
        const stampede = told((st) => {
          const v = st.view;
          const reach = v.w + v.h;
          return { attack: 'Stampede lane', shape: { kind: 'capsule', x0: v.x - cos(dir) * reach, y0: v.y - sin(dir) * reach, x1: v.x + cos(dir) * reach, y1: v.y + sin(dir) * reach, r: stampedeLaneWidthL() / HALF }, own: { event: 'stampede', dir } };
        });
        expect(stampede.names).toEqual([`${CHEVRON}, ${FROM[toward]}`]);
        const band = (st: State): Hazard => crowBand(st.view, dir, beyond(dir));
        const crows = told((st) => { const b = band(st); return { attack: b.attack, shape: b.shape, own: b.own, owner: b.owner, ownerId: b.ownerId, mark: b.mark! }; });
        expect(crows.hazard.owner).toBe('enemies');
        expect(crows.hazard.own['event'], 'the band names no event of the director').toBeUndefined();
        expect(crows.marks, toward).toBe(true);
        expect(crows.names, toward).toEqual(stampede.names);
        expect(crows.turns, toward).toEqual(stampede.turns);
        expect(crows.rects.length, toward).toBe(stampede.rects.length);
        crows.rects.forEach((rect, i) => {
          for (const key of ['x', 'y', 'width', 'height'] as const) expect(rect[key], `${toward}, rect ${i}, ${key}`).toBeCloseTo(stampede.rects[i]![key], NEAR);
        });
        // For the whole tell, and no longer.
        crows.hazard.phase = 'live';
        expect(entryChevrons(crows.form, crows.state, crows.lay), toward).toEqual([]);
        // One, not two, where the same hazard is also the director's or a boss's.
        // (The lane of each is laid from beyond the view, as the director and a boss lay theirs; the mark is the band's.)
        const through = (v: State['view']): Hazard['shape'] => {
          const reach = v.w + v.h;
          return { kind: 'capsule', x0: v.x - cos(dir) * reach, y0: v.y - sin(dir) * reach, x1: v.x + cos(dir) * reach, y1: v.y + sin(dir) * reach, r: stampedeLaneWidthL() / HALF };
        };
        const directors = told((st) => ({ attack: 'Stampede lane', shape: through(st.view), own: { event: 'stampede', dir }, mark: band(st).mark! }));
        expect(directors.names, `${toward}: the director's too`).toEqual(stampede.names);
        const boss = told((st) => ({ attack: 'A lane', shape: through(st.view), own: {}, owner: 'boss', ownerId: 0, mark: band(st).mark! }));
        expect(boss.names, `${toward}: a boss's too`).toEqual(stampede.names);
      });
    });
    it(`${window}: a band whose flock is already in the middle of the screen has no chevron`, () => {
      SIDES.forEach((toward, quarter) => {
        const dir = (TAU * quarter) / SIDES.length;
        const { state, lay, form } = withMark(window, (st) => { const b = crowBand(st.view, dir, () => 0); return { attack: b.attack, shape: b.shape, own: b.own, owner: b.owner, ownerId: b.ownerId, mark: b.mark! }; });
        expect(entryChevrons(form, state, lay), toward).toEqual([]);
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

