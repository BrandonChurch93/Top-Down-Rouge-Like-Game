// The gold cue of an elite that comes on (kinds.ts, RING_COMING) STANDS CLEAR OF THE HUD'S PARTS OVER THE FIELD:
// the lead's order of Dec 9, 2026, 7:00 AM MT (S1, row O2289), on the marks' painter's measure of a made ride
// at 1920 by 1080, where the tray of slots lay over a cue held at the upper left from the left (237 of 1165
// px of its paint seen at zoom 1.00):
// "THE CURE: the hold of the cues place stands clear of every part of the HUD that lies over the field, by
// the rectangles the contracts hudOverGround hands (the rules underHud reads them ...) and the plans 0.30 L
// under them through the same number hudSafe takes, no figure copied; the result as the apps own marker of a
// chest, which stands under the tray (clearOfHud, src/ui/edge-marker.ts l.517 ...). A FAILING TEST FIRST: the
// computer, the HUD on, a cue from the left held high and a cue down from the top over the trays width."
// The state is the scene's demo state with the computer's own view as the app hands it to the rules
// (src/ui/hud-top.ts, windowView: the strip and the parts over the field), an elite put by hand. What is
// asked: no head the marks' painter lays lies over a rectangle of hudOverGround; the second place stands the
// plan's inset under the foot of every rectangle the cue would lie over (hudSafe's own inset under the
// strip, read off hudSafe); and a cue that meets no rectangle stands where it stood.
// Every length is a share of his radius, of the rectangles or of the view; no number of the game is typed.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { buildData, hudOverGround, setViewBase } from '../../../src/sim/contract/index';
import type { Enemy, HudRect, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { ELITE_FORMS, RING_COMING, asWorldItem } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel, comingHold } from '../../../src/scenes/level/model';
import { hudSafe } from '../../../src/ui/edge-marker';
import { windowView } from '../../../src/ui/hud-top';
import { layoutWindow, referenceWindow, textScales } from '../../../src/ui/window-rule';
import { coming as marksComing } from '../../../src/world/marks/paint';
import { aspectOf, copy, recorder, windowPx } from './run';
import type { Part } from './run';

/** The slack of a sum of floats, no number of the game. */
const SLACK = 1e-9;
const DATA = buildData();
const PER_CENT = 100;
const TEXT_PCT = textScales()[0]! * PER_CENT;
/** The computer's window and the upright phone's, by their names in config/showcase.json. */
const COMPUTER = 'wide';
const PHONE = 'phoneUpright';
/** Zooms to try: 1.00x, one closer and one farther, shares of the test's own. */
const ZOOMS = [1, 0.75, 1.5] as const;
/** Where across a rectangle's width an elite over the top stands, as shares of it. */
const ACROSS = [0.1, 0.5, 0.9] as const;

/** The window at 1.00x as the app hands it to the rules, at a zoom that stands. */
function stateOf(name: string, zoom: number): State {
  const state = demoScene(aspectOf(name)).state;
  const win = referenceWindow(name, windowPx(name));
  const size = windowView(win, layoutWindow(win), DATA, TEXT_PCT);
  state.view.zoom = zoom;
  setViewBase(state, size.w, size.h, size.hudTop ?? 0, size.hudOver, size.hudTray, size.hudRow);
  return state;
}
/** The foot of the top strip on the ground. */
const stripFoot = (state: State): number => state.view.y - state.view.h / 2 + state.view.base.hudTop * state.view.zoom;
/** The plan's inset under the strip, read off the other markers' rectangle (src/ui/edge-marker.ts, hudSafe). */
const underOf = (state: State): number => hudSafe(state.view).top - stripFoot(state);
/** The rectangles of the HUD that hang into the field: their foot lies under the strip's foot. */
const hanging = (state: State): HudRect[] => hudOverGround(state).filter((p) => p.y + p.h > stripFoot(state) + SLACK);

function put(e: Enemy, x: number, y: number): void {
  e.pos = { x, y };
  e.prev = { x, y };
  e.vel = { x: 0, y: 0 };
  e.onScreenTick = -1;
}
/** How far outside an edge the rules bring one on (src/sim/director/index.ts: the spawn margin and his radius). */
const outBy = (e: Enemy): number => settingNumber('spawn_ring_margin_L') + e.radius;

type Screen = { width: number; height: number } | null;
const pointLOf = (state: State, screen: Screen): number => (screen === null ? 0 : 1 / Math.max(screen.width / state.view.w, screen.height / state.view.h));
function cueOf(state: State, screen: Screen): DrawItem {
  const model = new SceneModel();
  if (screen !== null) model.setScreen(screen.width, screen.height);
  model.tick(state, []);
  const got = copy(model.list(state, 0).filter((o) => o.kind === 'ring' && o.look === RING_COMING));
  expect(got.length).toBe(1);
  return got[0]!;
}
const painted = (it: DrawItem, pointL: number): Part[] => { const rec = recorder(); marksComing(asWorldItem(it), { ...rec.sink, pointL }); return rec.parts; };
/** How far a laid box turned by `rot` reaches to each side of its middle, level and upright. */
const reachX = (p: Part): number => (Math.abs(Math.cos(p.rot)) * p.sx + Math.abs(Math.sin(p.rot)) * p.sy) / 2;
const reachY = (p: Part): number => (Math.abs(Math.sin(p.rot)) * p.sx + Math.abs(Math.cos(p.rot)) * p.sy) / 2;
/** A laid box lies over a rectangle (one that only touches it does not). */
const over = (p: Part, r: HudRect): boolean => p.x + reachX(p) > r.x + SLACK && p.x - reachX(p) < r.x + r.w - SLACK && p.y + reachY(p) > r.y + SLACK && p.y - reachY(p) < r.y + r.h - SLACK;

/** Every case of a window: a zoom, a screen or none, an elite form. */
function each(name: string, run: (said: string, fresh: () => State, form: string, screen: Screen) => void): void {
  for (const zoom of ZOOMS) {
    for (const screen of [null, windowPx(name)]) {
      for (const form of ELITE_FORMS) run(`${name} x${zoom}, ${screen === null ? 'no screen' : 'its screen'}, ${form}`, () => stateOf(name, zoom), form, screen);
    }
  }
}
const eliteOf = (state: State, form: string): Enemy => state.enemies.find((o) => o.form === form)!;

describe('the gold cue of an elite coming on stands clear of the HUD\'s parts that lie over the field', () => {
  it('RED CONTROL: on the computer a part of the HUD hangs into the field under the strip, a member of hudOverGround; on the upright phone none does', () => {
    for (const zoom of ZOOMS) {
      const computer = stateOf(COMPUTER, zoom);
      expect(computer.view.base.hudTop, `x${zoom}`).toBeGreaterThan(0);
      expect(hanging(computer).length, `x${zoom}`).toBeGreaterThan(0);
      // It stands at the upper left: its left side nearer the view's left edge than its own width.
      for (const p of hanging(computer)) expect(p.x - (computer.view.x - computer.view.w / 2), `x${zoom} ${p.part}`).toBeLessThan(p.w);
      const phone = stateOf(PHONE, zoom);
      expect(hudOverGround(phone).length, `x${zoom}`).toBeGreaterThan(0);
      expect(hanging(phone), `x${zoom}`).toEqual([]);
    }
  });

  it('the computer, a cue from the left held high: no head lies over a part, and the second place stands the plan\'s inset under the part\'s foot', () => {
    let asked = 0;
    each(COMPUTER, (said, fresh, form, screen) => {
      const parts = hanging(fresh());
      const foot = Math.max(...parts.map((p) => p.y + p.h));
      // Outside the left edge: beside the strip (less far over its foot than he is outside the edge, so that
      // the left is the edge he is nearest to coming through), on its foot, and beside the part at shares
      // of its hang.
      const first = fresh();
      const strip = stripFoot(first);
      for (const y of [strip - outBy(eliteOf(first, form)) / 2, strip, strip + (foot - strip) * 0.25, strip + (foot - strip) * 0.75, foot]) {
        const state = fresh();
        const e = eliteOf(state, form);
        put(e, state.view.x - state.view.w / 2 - outBy(e), y);
        const cue = cueOf(state, screen);
        const at = `${said}, his place ${y - strip} under the strip's foot`;
        // From the left: the cue points into the view along the level.
        expect(Math.cos(cue.angle), at).toBeCloseTo(1, 12);
        expect(cue.x2, at).toBe(hudSafe(state.view).left);
        const laid = painted(cue, pointLOf(state, screen));
        expect(laid.length, at).toBeGreaterThan(0);
        for (const p of laid) for (const r of hudOverGround(state)) expect(over(p, r), `${at}: a head at ${p.x}, ${p.y} over the part ${r.part}`).toBe(false);
        expect(cue.y2, at).toBeGreaterThanOrEqual(foot + underOf(state) - SLACK);
        asked++;
      }
    });
    expect(asked).toBeGreaterThan(0);
  });

  it('the computer, a cue down from the top over a part\'s width: no head lies over the part, and the second place stands the plan\'s inset under its foot', () => {
    let asked = 0;
    each(COMPUTER, (said, fresh, form, screen) => {
      for (const part of hanging(fresh())) {
        for (const share of ACROSS) {
          const state = fresh();
          const e = eliteOf(state, form);
          put(e, part.x + part.w * share, state.view.y - state.view.h / 2 - outBy(e));
          const cue = cueOf(state, screen);
          const at = `${said}, over ${part.part} at ${share} of its width`;
          expect(Math.sin(cue.angle), at).toBeCloseTo(1, 12);
          expect(cue.x2, at).toBe(e.pos.x);
          const laid = painted(cue, pointLOf(state, screen));
          expect(laid.length, at).toBeGreaterThan(0);
          for (const p of laid) for (const r of hudOverGround(state)) expect(over(p, r), `${at}: a head at ${p.x}, ${p.y} over the part ${r.part}`).toBe(false);
          // Along his way the place lies on the border, and the border here is under the part.
          expect(cue.y2, at).toBeGreaterThanOrEqual(part.y + part.h + underOf(state) - SLACK);
          asked++;
        }
      }
    });
    expect(asked).toBeGreaterThan(0);
  });

  it('a cue that would lie over no part stands where the plan\'s border alone holds it: down from the top beside the parts, from the right, and on the upright phone', () => {
    let asked = 0;
    each(COMPUTER, (said, fresh, form, screen) => {
      // Down from the top, as far to the right of every part as the view is wide less his radius twice.
      const state = fresh();
      const e = eliteOf(state, form);
      put(e, state.view.x + state.view.w / 2 - e.radius * 2, state.view.y - state.view.h / 2 - outBy(e));
      for (const r of hudOverGround(state)) expect(r.x + r.w, said).toBeLessThan(e.pos.x - e.radius * 2);
      const cue = cueOf(state, screen);
      expect([cue.x2, cue.y2], `${said}, down from the top beside the parts`).toEqual([e.pos.x, hudSafe(state.view).top]);
      // From the right, beside the strip.
      const other = fresh();
      const o = eliteOf(other, form);
      put(o, other.view.x + other.view.w / 2 + outBy(o), stripFoot(other) - outBy(o) / 2);
      const right = cueOf(other, screen);
      expect(Math.cos(right.angle), said).toBeCloseTo(-1, 12);
      expect(right.x2, `${said}, from the right`).toBe(hudSafe(other.view).right);
      const laid = painted(right, pointLOf(other, screen));
      for (const p of laid) {
        for (const r of hudOverGround(other)) expect(over(p, r), `${said}, from the right`).toBe(false);
        // Whole under the strip's foot, and its highest paint on it or the place on the border: not lower.
        expect(p.y - reachY(p), `${said}, from the right`).toBeGreaterThanOrEqual(stripFoot(other) - SLACK);
      }
      const highest = Math.min(...laid.map((p) => p.y - reachY(p)));
      expect(Math.min(highest - stripFoot(other), right.y2 - hudSafe(other.view).top), `${said}, from the right: held no lower than the strip asks`).toBeLessThan(SLACK);
      asked++;
    });
    each(PHONE, (said, fresh, form, screen) => {
      for (const part of hudOverGround(fresh())) {
        const state = fresh();
        const e = eliteOf(state, form);
        put(e, part.x + part.w / 2, state.view.y - state.view.h / 2 - outBy(e));
        const cue = cueOf(state, screen);
        expect([cue.x2, cue.y2], `${said}, down from the top over ${part.part}`).toEqual([e.pos.x, hudSafe(state.view).top]);
        asked++;
      }
    });
    expect(asked).toBeGreaterThan(0);
  });

  it('the exported hold asked with the contract\'s rectangles, his way and his health mark\'s top gives the place the list lists; asked with no rectangle, the place over the part', () => {
    let asked = 0;
    each(COMPUTER, (said, fresh, form, screen) => {
      const state = fresh();
      const e = eliteOf(state, form);
      put(e, state.view.x - state.view.w / 2 - outBy(e), stripFoot(state));
      const cue = cueOf(state, screen);
      const v = state.view;
      const ask = { x: cue.x, y: cue.y, upright: false, radius: e.radius, field: { left: v.x - v.w / 2, right: v.x + v.w / 2, top: stripFoot(state), bottom: v.y + v.h / 2 }, pointL: pointLOf(state, screen) };
      const want = comingHold({ ...ask, over: hudOverGround(state), angle: cue.angle, size2: cue.size2 });
      expect([cue.x2, cue.y2], said).toEqual([want.x, want.y]);
      // RED CONTROL: the rectangles are what moved it.
      const bare = comingHold(ask);
      expect(bare.x, said).toBe(want.x);
      expect(bare.y, said).toBeLessThan(want.y);
      expect(comingHold({ ...ask, over: [] }), said).toEqual(bare);
      asked++;
    });
    expect(asked).toBeGreaterThan(0);
  });
});
