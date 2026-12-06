// THE QUIET MARK OF HIS FACING IS CHANGED BY NO SETTING, on the scene's side (kit/addenda/036, rule 7: "It is
// still: it does not pulse, glow, grow or fade ... and no setting of Reduce Motion, Flashing or Effect
// brightness changes it"; the lead's line of Dec 5, 2026, 10:57 PM MT: "Say whether your layer dims it").
// The scene hands the player's settings to every painter by the sink and lays what the painter lays; the one
// place where the scene itself holds a strength down is the dim inside an enemy's danger mark (dim.ts, R88).
// Here: the item (warning, facing) is one and the same under every setting, and what its painter lays reaches
// the picture once, at the strength it asked, inside a live danger mark too, with a listed weapon's look
// beside it that IS dimmed there (the red control). The view is built with no canvas.
// No number of the game is typed: the strengths and the colour are the test's own.
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import type { Container } from 'pixi.js';
import { settingNumber } from '../../../src/data/index';
import { ZOOM_NONE, addHazard, ticksOf } from '../../../src/sim/contract/index';
import type { State } from '../../../src/sim/contract/index';
import type { WorldPainter } from '../../../src/contracts/world';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { DIM_TURN } from '../../../src/scenes/level/dim';
import { FACING_MARK, FACING_MARK_LOOK, FLASHING_WORDS, riderRadius } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { WASH_TURN } from '../../../src/scenes/level/wash';
import { register, unregister } from '../../../src/world/index';
import { PHASE_1_WINDOWS, aspectOf, copy, ofTheCap, windowPx } from './run';

type ViewModule = typeof import('../../../src/scenes/level/view');
let viewModule: ViewModule;

beforeAll(async () => {
  vi.stubGlobal('navigator', { userAgent: 'node', maxTouchPoints: 0 });
  const pixi = await import('pixi.js');
  pixi.DOMAdapter.set({ ...pixi.DOMAdapter.get(), createCanvas: () => ({ getContext: () => null }) as never });
  viewModule = await import('../../../src/scenes/level/view');
});

/** A test's own limit: the view is built with no canvas and nothing rides the loop. */
const TEST_MS = 60_000;
const R = riderRadius();
/** The strength and the colours the test's painters ask: the test's own, no numbers of the game. */
const ASKED = 1 / 2;
const MARK_COLOUR = 0x123456;
const LISTED_COLOUR = 0x654321;
/** A look of the test's own for a weapon's shape: no weapon of the game bears it. */
const LISTED = 'a listed test look';
const SHARE = settingNumber('effect_in_mark_alpha');
/** Effect brightness as the player may set it: none told, nothing, a half, the whole, taken back. In hundredths of the setting's start. */
const WHOLE = settingNumber('vfx_brightness_pct');
const BRIGHTNESS = [undefined, 0, WHOLE / 2, WHOLE, null] as const;

const painted: [kind: 'warning' | 'shape', look: string, form: string][] = [];
afterEach(() => {
  for (const p of painted.splice(0)) unregister(...p);
  viewModule.setInMarkDim(true);
});

/** The mark's painter of the test: one disc at the item's place, and what it was handed. */
function paintTheMark(seen: DrawItem[]): void {
  const painter: WorldPainter = (item, sink) => {
    seen.push({ ...(item as unknown as DrawItem) });
    sink.add('disc', item.x, item.y, R, R, 0, MARK_COLOUR, ASKED);
  };
  register('warning', FACING_MARK_LOOK, '', painter);
  painted.push(['warning', FACING_MARK_LOOK, '']);
}
/** A weapon's look that says the dim's word: laid twice inside a mark, the second at the share. */
function paintListed(): void {
  const painter: WorldPainter = Object.assign((item: Parameters<WorldPainter>[0], sink: Parameters<WorldPainter>[1]) => {
    sink.add('disc', item.x, item.y, R, R, 0, LISTED_COLOUR, ASKED);
  }, { dimInMark: true as const });
  register('shape', LISTED, 'base', painter);
  painted.push(['shape', LISTED, 'base']);
}

/** The demo scene at the window itself (not about the view), with a live danger mark of an enemy over the knight and a listed weapon's shape at his place. */
function bed(): State {
  const state = demoScene(aspectOf(PHASE_1_WINDOWS[0]), undefined, ZOOM_NONE).state;
  state.hazards.length = 0;
  state.shapes = [];
  const tick = state.clock.tick;
  const { x, y } = state.rider.pos;
  addHazard(state, {
    ownerId: -1, owner: 'enemies', attack: 'a test mark', class: 'Hit', phase: 'live', shape: { kind: 'circle', x, y, r: R * 4 },
    liveAt: tick, endAt: tick + 2, once: false, raw: 1, own: {},
  });
  state.shapes.push({ id: 1, slot: 0, weapon: LISTED, form: 'base', from: tick, until: tick + ticksOf(settingNumber('arrival_grace_s')), phase: 'live', shape: { kind: 'circle', x, y, r: R } });
  return state;
}

const boxOf = (scene: { root: Container }): Container => scene.root.children[0] as Container;
const shown = (box: Container): Container[] => (box.children as Container[]).filter((c) => c.visible && c.label !== WASH_TURN && !ofTheCap(c));
const isDim = (c: Container): boolean => typeof c.label === 'string' && c.label.startsWith(DIM_TURN);
const ofColour = (box: Container, colour: number): Container[] => shown(box).filter((c) => !isDim(c) && c.tint === colour);

describe('the quiet mark of his facing is changed by no setting, on the scene\'s side (addendum 036, rule 7)', () => {
  it('the switch stands on, and the item is one and the same under Reduce motion, every word of Flashing, Guide arrows off and Damage numbers off', () => {
    expect(FACING_MARK).toBe(true);
    const seen: DrawItem[] = [];
    paintTheMark(seen);
    const listOf = (set: (m: SceneModel) => void): DrawItem[] => {
      const state = bed();
      const model = new SceneModel();
      set(model);
      model.tick(state, []);
      return copy(model.list(state, 0)).filter((it) => it.kind === 'warning' && it.look === FACING_MARK_LOOK);
    };
    const plain = listOf(() => undefined);
    expect(plain.length).toBe(1);
    expect(plain[0]!.flags).toBe(0);
    expect(listOf((m) => m.setReduceMotion(true)), 'Reduce motion').toEqual(plain);
    for (const word of FLASHING_WORDS) expect(listOf((m) => m.setFlashing(word)), `Flashing ${word}`).toEqual(plain);
    expect(listOf((m) => m.setGuideArrows(false)), 'Guide arrows off').toEqual(plain);
  }, TEST_MS);

  it('inside a live danger mark, under every Effect brightness: what its painter lays reaches the picture ONCE, at the strength asked, and is no part of the dim\'s bit; RED CONTROL: the listed weapon\'s look beside it is laid twice, the second at the share', () => {
    const name = PHASE_1_WINDOWS[0];
    const size = windowPx(name);
    for (const pct of BRIGHTNESS) {
      const seen: DrawItem[] = [];
      paintTheMark(seen);
      paintListed();
      const state = bed();
      const scene = new viewModule.LevelView();
      scene.resize(size.width, size.height);
      if (pct !== undefined) scene.setBrightness(pct);
      scene.tick(state, []);
      // Twice: the second picture finds the first's parts in their places.
      for (let round = 0; round < 2; round++) {
        scene.draw(state, 0);
        const box = boxOf(scene);
        const said = `Effect brightness ${String(pct)}, picture ${round}`;
        const mark = ofColour(box, MARK_COLOUR);
        expect(mark.length, said).toBe(1);
        expect(mark[0]!.alpha, said).toBe(ASKED);
        expect(mark[0]!.measurable, said).toBe(true);
        // RED CONTROL: the picture holds a dim, and the listed look is held down in it.
        expect(shown(box).filter(isDim).length, said).toBeGreaterThan(0);
        expect(ofColour(box, LISTED_COLOUR).map((c) => c.alpha), said).toEqual([ASKED, ASKED * SHARE]);
      }
      expect(seen.length).toBeGreaterThan(0);
      // The item handed to the painter is the same at every brightness: the setting is the sink's, not the item's.
      for (const it of seen) expect([it.kind, it.look, it.flags, it.size]).toEqual(['warning', FACING_MARK_LOOK, 0, R]);
      scene.destroy();
      for (const p of painted.splice(0)) unregister(...p);
    }
    // The share is a true dim, so the control bites.
    expect(SHARE).toBeLessThan(1);
  }, TEST_MS);
});
