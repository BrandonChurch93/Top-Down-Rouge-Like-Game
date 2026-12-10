// The crowd about a place (the lead's order of Dec 5, 2026, 1:06 PM MT, (3); rule 3 of its addendum 031 as
// it said it there): `crowdInBase(state, x, y)` counts every body of state.enemies that is not gone and whose
// middle lies in the window at 1.00x (view.base, the top strip not taken off) about (x, y). The rider's
// field zoom reads it; it reads the base and never the rectangle shown, so the count does not feed on the
// zoom it drives. The lengths are the fixture's own window; the bodies are counts.
import { describe, expect, it } from 'vitest';
import { ZOOM_NONE, addEnemy, crowdInBase, makeFixture, setViewBase, viewOf } from '../../../src/sim/contract/index';
import type { Enemy, State } from '../../../src/sim/contract/index';
import { CHOICES, atViewOfOne, withFieldZoom } from './field-zoom-data';
import { readLimit } from '../integration/limits';

readLimit();

const body = (x: number, y: number): Omit<Enemy, 'id'> => ({
  body: 'a', role: '', hpClass: '', form: 'regular', owner: 'enemies', pos: { x, y }, prev: { x, y }, vel: { x: 0, y: 0 },
  radius: 0, hurtRadius: 0, hp: 1, maxHp: 1, spawnTick: 0, onScreenTick: -1, targetable: true, contact: false, contactClass: 'Graze',
  slowMult: 1, stunUntil: 0, carriesGold: false, gone: false, status: {}, ai: {},
});

const fresh = (): State => makeFixture({ init: false }).state;
const half = (state: State): { w: number; h: number } => ({ w: state.view.base.w / 2, h: state.view.base.h / 2 });

describe('crowdInBase: the bodies in the window at 1.00x about a place', () => {
  it('counts none on an empty field and every body whose middle lies in the rectangle', () => {
    const state = fresh();
    expect(crowdInBase(state, 0, 0)).toBe(0);
    const { w, h } = half(state);
    const inside = [[0, 0], [w / 2, 0], [-w / 2, h / 2], [0, -h / 2]] as const;
    for (const [x, y] of inside) addEnemy(state, body(x, y));
    expect(crowdInBase(state, 0, 0)).toBe(inside.length);
  });

  it('counts a body on the rectangle\'s edge and none past it, on each of the four sides', () => {
    const state = fresh();
    const { w, h } = half(state);
    const edge = [[w, 0], [-w, 0], [0, h], [0, -h], [w, h]] as const;
    for (const [x, y] of edge) addEnemy(state, body(x, y));
    expect(crowdInBase(state, 0, 0)).toBe(edge.length);
    const past = [[w + w, 0], [-w - w, 0], [0, h + h], [0, -h - h]] as const;
    for (const [x, y] of past) addEnemy(state, body(x, y));
    expect(crowdInBase(state, 0, 0)).toBe(edge.length);
  });

  it('counts about the place asked of, not about the view\'s own middle', () => {
    const state = fresh();
    const { w, h } = half(state);
    addEnemy(state, body(0, 0));
    const far = { x: w + w + w, y: h + h + h };
    addEnemy(state, body(far.x, far.y));
    addEnemy(state, body(far.x + w / 2, far.y - h / 2));
    expect(crowdInBase(state, 0, 0)).toBe(1);
    expect(crowdInBase(state, far.x, far.y)).toBe(2);
    expect({ x: state.view.x, y: state.view.y }).toEqual({ x: 0, y: 0 });
  });

  it('counts no body that is gone, though it stands in the list until the clean-up', () => {
    const state = fresh();
    const a = addEnemy(state, body(0, 0));
    addEnemy(state, body(0, 0));
    expect(crowdInBase(state, 0, 0)).toBe(2);
    a.gone = true;
    expect(state.enemies).toHaveLength(2);
    expect(crowdInBase(state, 0, 0)).toBe(1);
  });

  it('counts every form and either owner alike: a helper, an event\'s body, an elite, a boss', () => {
    const state = fresh();
    const forms: Enemy['form'][] = ['regular', 'elite', 'namedElite', 'giant', 'boss', 'helper', 'event'];
    for (const form of forms) addEnemy(state, { ...body(0, 0), form, owner: form === 'boss' || form === 'giant' ? 'boss' : 'enemies' });
    expect(crowdInBase(state, 0, 0)).toBe(forms.length);
  });

  it('does not feed on the zoom: the same bodies give the same count at the window itself and at every closer row of the list', () => {
    // The wide bed is laid at a view of 1 by name: the data's own start value may be a closer row.
    const wide = makeFixture({ init: false, data: atViewOfOne() }).state;
    expect(wide.view.zoom).toBe(ZOOM_NONE);
    const { w, h } = half(wide);
    const closer = CHOICES.filter((row) => row < ZOOM_NONE);
    expect(closer.length).toBeGreaterThan(0);
    for (const row of closer) {
      const close = makeFixture({ init: false, data: withFieldZoom({ start: row }) }).state;
      expect([row, close.view.w < wide.view.w]).toEqual([row, true]);
      expect(close.view.base).toEqual(wide.view.base);
      // One body inside the close rectangle, one between the close one and the base, one outside the base.
      const places = [[0, 0], [w * (row + ZOOM_NONE) / 2, h * (row + ZOOM_NONE) / 2], [w + w, 0]] as const;
      const plain = makeFixture({ init: false, data: atViewOfOne() }).state;
      for (const state of [plain, close]) for (const [x, y] of places) addEnemy(state, body(x, y));
      expect([row, crowdInBase(close, 0, 0)]).toEqual([row, crowdInBase(plain, 0, 0)]);
      expect([row, crowdInBase(close, 0, 0)]).toEqual([row, 2]);
    }
  });

  it('takes the top strip off nothing: a body in the strip\'s ground counts', () => {
    const state = fresh();
    const view = viewOf(1);
    const strip = view.h / 2 / 2;
    setViewBase(state, view.w, view.h, strip);
    expect(state.view.base.hudTop).toBe(strip);
    addEnemy(state, body(0, -view.h / 2 + strip / 2));
    expect(crowdInBase(state, 0, 0)).toBe(1);
  });
});
