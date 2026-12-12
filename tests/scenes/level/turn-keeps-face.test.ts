// A TURN OF THE SCENE'S OWN LEAVES THE CARD'S FRONT FACE AS THE ENGINE KEEPS IT (row O2716).
//
// MEASURED by the scene's builder on the built page, the software card, the wide window, the stored ride
// la1-1-all-seed-0, each draw of step 5770 timed alone (one pixel read back after each): with the warm layer
// laid before the ride's first step (warm-stencil.test.ts) four draws still stood 29 to 40 ms each where the
// same draws of step 5771 stood 1 to 9: one into the cap's texture under the dim's bit, one picture that
// adds, the two runs under the dim's test. By every word of the card read at those draws they were the draws
// of the warm layer but for ONE: the card's front face, clockwise there and counter-clockwise in the warm
// layer. Who turned it, read from the page (the call's own stack): the view's turnDimNow, by the engine's
// forceState. The engine keeps the front face as it is while nothing is culled and a target is bound
// (GlStateSystem, onRenderTargetChange: `_frontFaceDirty`); its forceState lays it to the bound target's. So
// after a turn in a cap's texture every draw up to the next turn on the canvas ran with the other face, and
// the software card makes its way of drawing anew for each face: the warm layer warmed one face only.
//
// What is asked here, of the scene's turns alone (no card stands in a test): where a turn of the dim or of the
// wash's gate tells the engine that the card was moved, it lays again what the turn moved (the stencil, by
// resetState; the depth's test and mask, as the engine believes them) and never the engine's whole state. No
// number of the game is typed here.

import { beforeAll, describe, expect, it, vi } from 'vitest';
import type { Container } from 'pixi.js';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { DIM_TURN } from '../../../src/scenes/level/dim';
import { WASH_TURN } from '../../../src/scenes/level/wash';
import { aspectOf, windowPx } from './run';

type ViewModule = typeof import('../../../src/scenes/level/view');
type Pixi = typeof import('pixi.js');
let viewModule: ViewModule;
let pixi: Pixi;

beforeAll(async () => {
  vi.stubGlobal('navigator', { userAgent: 'node', maxTouchPoints: 0 });
  pixi = await import('pixi.js');
  viewModule = await import('../../../src/scenes/level/view');
});

/** The turns of a tree that are drawn, in the order drawn. */
function turns(box: Container, into: Container[] = []): Container[] {
  if (!box.visible) return into;
  const label = String(box.label ?? '');
  if (label.startsWith(DIM_TURN) || label === WASH_TURN) into.push(box);
  for (const child of box.children as Container[]) turns(child, into);
  return into;
}

/** A card that does nothing: every name in capitals is a number, every other name a call that answers none. */
function card(): unknown {
  return new Proxy({}, { get: (_t, name) => (typeof name === 'string' && name === name.toUpperCase() ? 1 : () => 0) });
}

const WINDOW = 'wide';

describe('a turn of the dim or of the wash\'s gate lays again what it moved, never the engine\'s whole state', () => {
  it('asks the stencil forgotten and the depth\'s test and mask laid as the engine believes them; forceState is never asked', () => {
    const dev = demoScene(aspectOf(WINDOW));
    const px = windowPx(WINDOW);
    const scene = new viewModule.LevelView();
    scene.resize(px.width, px.height);
    scene.reset();
    scene.draw(dev.state, 0);
    const all = turns(scene.root);
    expect(all.some((t) => String(t.label).startsWith(DIM_TURN)), 'a turn of the dim is drawn').toBe(true);
    expect(all.some((t) => t.label === WASH_TURN), 'a turn of the gate is drawn').toBe(true);
    // What the engine believes: the depth's test on, its mask off (the other way round than the engine begins).
    const believed = new pixi.State();
    believed.depthTest = true;
    believed.depthMask = false;
    const asked = { forgot: 0, forced: 0, test: [] as boolean[], mask: [] as boolean[] };
    const renderer = {
      gl: card(),
      renderTarget: {
        renderTarget: {},
        ensureDepthStencil: () => undefined,
        getGpuRenderTarget: () => ({ stencilMode: pixi.STENCIL_MODES.DISABLED }),
      },
      stencil: { resetState: () => { asked.forgot++; } },
      state: {
        stateId: believed.data,
        forceState: () => { asked.forced++; },
        setDepthTest: (on: boolean) => { asked.test.push(on); },
        setDepthMask: (on: boolean) => { asked.mask.push(on); },
      },
    };
    for (const turn of all) (turn as unknown as { render: (r: unknown) => void }).render(renderer);
    expect(asked.forgot, 'the engine is told the card was moved').toBeGreaterThan(0);
    expect(asked.forced, 'the whole state laid again (it turns the card\'s front face to the bound target\'s)').toBe(0);
    expect(asked.test.length).toBe(asked.forgot);
    expect(asked.mask.length).toBe(asked.forgot);
    expect(asked.test.every((on) => on === believed.depthTest)).toBe(true);
    expect(asked.mask.every((on) => on === believed.depthMask)).toBe(true);
    scene.destroy();
  });
});
