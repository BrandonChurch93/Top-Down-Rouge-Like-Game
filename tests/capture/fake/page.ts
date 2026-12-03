// The FAKE page of tools/playproof.mjs --fake: the fake Game of ./game.ts on a 2D canvas, with the frame
// interface of src/capture/game-interface.ts laid on window.showcase as the app's page will lay it.
// It stands where the built site stands until the app (src/app/, agent G) is merged, and nothing ships it.
import config from '../../../config/showcase.json';
import plan from '../../../src/scenes/test/plan-values.json';
import { installGameInterface } from '../../../src/capture/game-interface';
import { createFakeGame } from './game';
import type { FakeWindow } from './game';

const sizes = config.windows as unknown as Record<string, { width?: number; height?: number }>;
const shapes = plan.windows as unknown as Record<string, { touch: boolean; deviceScale: number }>;
const windows: Record<string, FakeWindow> = {};
for (const [name, size] of Object.entries(sizes)) {
  const shape = shapes[name];
  if (typeof size.width !== 'number' || typeof size.height !== 'number' || !shape) continue;
  windows[name] = { width: size.width, height: size.height, touch: shape.touch, deviceScale: shape.deviceScale };
}

const asked = new URLSearchParams(location.search).get('window');
const canvas = document.getElementById('stage') as HTMLCanvasElement;
const game = createFakeGame({
  windows,
  window: asked ?? { width: innerWidth, height: innerHeight, touch: navigator.maxTouchPoints > 0 },
  dom: { canvas, gamepads: () => navigator.getGamepads() },
});
// Where Phase 0's object stands in the app's page: two of its calls, to show none is taken away.
const base = { ready: Promise.resolve(), info: (): Record<string, unknown> => ({ mode: 'capture', fake: true }) };
installGameInterface(game, { canvas, base });
