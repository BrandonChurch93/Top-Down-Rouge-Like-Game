// The solid props of a level (src/sim/contract/types.ts, Solid; game-plan/BALANCE-feel.md l.316 to l.332):
// the scene lists every solid of the field's window that is near the view, under every danger's mark and
// every body, and draws each to the foot the rules stop a ground body at, and no larger. Every expected
// number is read from the data or from the state.
import { describe, expect, it } from 'vitest';
import { proseNumber, settingNumber } from '../../../src/data/index';
import { PROP_CLASSES, solidCapsule, solidCircle, solidGap, solidsOf } from '../../../src/sim/contract/index';
import type { Solid } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { SOLID_CLASSES, blankItem } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { COLOUR } from '../../../src/scenes/level/standin-style';
import { LOOKS, STATIC_SHAPES, rowOf } from '../../../src/scenes/level/table';
import { STAND_INS } from '../../../src/scenes/level/standins';
import { PHASE_1_WINDOWS, aspectOf, copy, recorder } from './run';
import type { Part } from './run';

function partsOf(it: DrawItem): Part[] {
  const rec = recorder();
  rowOf('solid').parts(it, rec.sink);
  return rec.parts;
}

/** How far a part reaches from a place, at the most: a disc by its radius, a box by its half diagonal. */
function reachFrom(p: Part, x: number, y: number): number {
  const own = p.shape === 'box' ? Math.hypot(p.sx, p.sy) / 2 : Math.max(Math.abs(p.sx), Math.abs(p.sy));
  return Math.hypot(p.x - x, p.y - y) + own;
}

describe('the solid props of a level\'s scene', () => {
  it('has a row for every class of the contract, and the demo state holds one of each at the plan\'s sizes', () => {
    expect([...LOOKS.solids]).toEqual([...SOLID_CLASSES]);
    const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]));
    const solids = solidsOf(dev.state);
    expect(solids.map((s) => s.class).sort()).toEqual([...SOLID_CLASSES].sort());
    const by = (c: string): Solid => solids.find((s) => s.class === c)!;
    expect(by('small').shape).toMatchObject({ kind: 'circle', r: settingNumber('prop_small_radius_L') });
    expect(by('medium').shape).toMatchObject({ kind: 'circle', r: settingNumber('prop_medium_radius_L') });
    const long = by('long').shape;
    expect(long.kind).toBe('capsule');
    if (long.kind !== 'capsule') return;
    expect(long.r + long.r).toBeCloseTo(proseNumber('prop_long_depth_L'), 12);
    const half = Math.hypot(long.hx, long.hy);
    expect(half + half + long.r + long.r).toBeCloseTo(proseNumber('prop_long_length_L'), 12);
  });

  it('lists every solid near the view once, where the rules hold it, over every mark of a danger on the ground and under the knight, in each window of Phase 1', () => {
    for (const n of PHASE_1_WINDOWS) {
      const dev = demoScene(aspectOf(n));
      const state = dev.state;
      const v = state.view;
      // One of each class well inside the view, whatever the window's shape.
      state.field.solids = [
        { id: 1, class: 'small', shape: solidCircle(v.x - v.w / 4, v.y, settingNumber('prop_small_radius_L')) },
        { id: 2, class: 'medium', shape: solidCircle(v.x + v.w / 4, v.y, settingNumber('prop_medium_radius_L')) },
        { id: 3, class: 'long', shape: solidCapsule(v.x, v.y + v.h / 4, proseNumber('prop_long_length_L'), proseNumber('prop_long_depth_L'), Math.PI / 4) },
      ];
      const model = new SceneModel();
      model.tick(state, dev.events);
      for (const alpha of [0, 0.5, 1]) {
        const list = copy(model.list(state, alpha));
        const solids = list.filter((it) => it.kind === 'solid');
        expect(solids.map((it) => it.id)).toEqual(solidsOf(state).map((s) => s.id));
        for (const so of solidsOf(state)) {
          const it = solids.find((x) => x.id === so.id)!;
          // A solid does not move: the same place at every alpha.
          expect(it).toMatchObject({ x: so.shape.x, y: so.shape.y, size: so.shape.r, look: so.class });
          if (so.shape.kind === 'capsule') expect(it).toMatchObject({ x2: so.shape.hx, y2: so.shape.hy });
          else expect(it).toMatchObject({ x2: 0, y2: 0 });
        }
        // A solid that stands lies among the bodies by its ground anchor (R93; solid-anchor.test.ts holds the
        // order among them): after every mark of a danger that lies on the ground, before the knight.
        const first = list.findIndex((it) => it.kind === 'solid');
        const lastSolid = list.length - 1 - [...list].reverse().findIndex((it) => it.kind === 'solid');
        for (const kind of ['warning', 'hazard'] as const) {
          const last = list.length - 1 - [...list].reverse().findIndex((it) => it.kind === kind && it.line !== true);
          expect(last, kind).toBeLessThan(list.length);
          expect(last, kind).toBeLessThan(first);
        }
        expect(list.findIndex((it) => it.kind === 'rider')).toBeGreaterThan(lastSolid);
      }
    }
  });

  it('lists none where the field has filled no list, leaves out a solid far outside the view and keeps a long one whose end reaches in', () => {
    const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]));
    const state = dev.state;
    const v = state.view;
    const model = new SceneModel();
    const solids = (): DrawItem[] => copy(model.list(state, 0)).filter((it) => it.kind === 'solid');
    delete state.field.solids;
    model.tick(state, []);
    expect(solids()).toEqual([]);
    const length = proseNumber('prop_long_length_L');
    const depth = proseNumber('prop_long_depth_L');
    state.field.solids = [
      // Its middle lies outside the right edge by less than its half length: an end reaches into the view.
      { id: 1, class: 'long', shape: solidCapsule(v.x + v.w / 2 + length / 4, v.y, length, depth, 0) },
      // Far outside: many view widths away.
      { id: 2, class: 'medium', shape: solidCircle(v.x + v.w * v.w, v.y, settingNumber('prop_medium_radius_L')) },
    ];
    expect(solidGap(state.field.solids[0]!.shape, v.x + v.w / 2, v.y)).toBeLessThan(0);
    expect(solids().map((it) => it.id)).toEqual([state.field.solids[0]!.id]);
  });

  it('draws each solid to the foot the rules stop a body at and no larger: no part but the shadow reaches past it', () => {
    const cases: Solid[] = [
      { id: 1, class: 'small', shape: solidCircle(0, 0, settingNumber('prop_small_radius_L')) },
      { id: 2, class: 'medium', shape: solidCircle(0, 0, settingNumber('prop_medium_radius_L')) },
      ...[0, Math.PI / 6, Math.PI / 2, -Math.PI / 3].map((angle, i): Solid => ({ id: 3 + i, class: 'long', shape: solidCapsule(0, 0, proseNumber('prop_long_length_L'), proseNumber('prop_long_depth_L'), angle) })),
    ];
    for (const so of cases) {
      const sh = so.shape;
      const it: DrawItem = { ...blankItem(), kind: 'solid', id: so.id, x: sh.x, y: sh.y, size: sh.r, look: so.class };
      if (sh.kind === 'capsule') { it.x2 = sh.hx; it.y2 = sh.hy; }
      const parts = partsOf(it);
      expect(parts.length).toBeGreaterThan(0);
      for (const p of parts) expect(STATIC_SHAPES as readonly string[]).toContain(p.shape);
      const body = parts.filter((p) => p.colour !== COLOUR.shadow);
      // The foot itself, in the rim's colour and whole: a disc of the radius at the centre, or a box along
      // the spine to the depth with a half disc of the radius at each end, turned outwards, so that no part
      // of the foot lies over another (a foot that thins is then one even shape).
      const rim = body.filter((p) => p.colour === COLOUR.solidRim && p.alpha === 1 && p.shape !== 'edge');
      if (sh.kind === 'circle') {
        expect(rim).toEqual([expect.objectContaining({ shape: 'disc', x: sh.x, y: sh.y, sx: sh.r, sy: sh.r })]);
      } else {
        const half = Math.hypot(sh.hx, sh.hy);
        const box = rim.find((p) => p.shape === 'box')!;
        expect(box).toMatchObject({ x: sh.x, y: sh.y });
        expect(box.sx).toBeCloseTo(half + half, 12);
        expect(box.sy).toBeCloseTo(sh.r + sh.r, 12);
        expect(Math.cos(box.rot) * half).toBeCloseTo(sh.hx, 12);
        expect(Math.sin(box.rot) * half).toBeCloseTo(sh.hy, 12);
        expect(rim.filter((p) => p.shape === 'disc')).toEqual([]);
        const ends = rim.filter((p) => p.shape === 'half');
        expect(ends.map((p) => [p.x, p.y, p.sx, p.sy])).toEqual([[sh.x + sh.hx, sh.y + sh.hy, sh.r, sh.r], [sh.x - sh.hx, sh.y - sh.hy, sh.r, sh.r]]);
        // Each end's round side looks away from the middle: along the spine at the far end, against it at the near one.
        ends.forEach((p, i) => {
          const way = i === 0 ? 1 : -1;
          expect(Math.cos(p.rot) * half).toBeCloseTo(way * sh.hx, 12);
          expect(Math.sin(p.rot) * half).toBeCloseTo(way * sh.hy, 12);
        });
      }
      // Every disc of the body lies within the foot: its far side is no farther out than the rules' edge.
      for (const p of body) {
        if (p.shape !== 'disc' && p.shape !== 'half' && p.shape !== 'edge') continue;
        expect(solidGap(sh, p.x, p.y, Math.max(Math.abs(p.sx), Math.abs(p.sy))), `a ${p.shape} of the ${so.class} solid`).toBeLessThanOrEqual(1e-9);
      }
      // And nothing of the body, a box's corner included, reaches farther from the middle than the foot's far end.
      const far = sh.kind === 'capsule' ? Math.hypot(Math.hypot(sh.hx, sh.hy), sh.r) + sh.r : sh.r;
      for (const p of body) expect(reachFrom(p, sh.x, sh.y)).toBeLessThanOrEqual(far + 1e-9);
    }
  });

  it('throws by name on a class it has no row for, and names its three stand-ins', () => {
    const it: DrawItem = { ...blankItem(), kind: 'solid', id: 7, size: 1, look: 'no_such_class' };
    expect(() => partsOf(it)).toThrow(/no_such_class/);
    const ids = STAND_INS.map((s) => s.id);
    // Each class of a prop has a stand-in of its own; a pillar is drawn as a Small solid and shares its stand-in.
    for (const c of PROP_CLASSES) expect(ids).toContain(`level.solid.${c}`);
    expect(rowOf('solid').standIns).toEqual(PROP_CLASSES.map((c) => `level.solid.${c}`));
    expect(SOLID_CLASSES.filter((c) => !(PROP_CLASSES as readonly string[]).includes(c))).toEqual(['pillar']);
  });

  it('draws a Walled Courtyard\'s pillar as a Small solid: the same parts at the same place and size', () => {
    const r = settingNumber('prop_small_radius_L');
    const at = (look: string): DrawItem => ({ ...blankItem(), kind: 'solid', id: 7, x: 3, y: -2, size: r, look });
    const pillar = partsOf(at('pillar'));
    expect(pillar.length).toBeGreaterThan(0);
    expect(pillar).toEqual(partsOf(at('small')));
  });
});
