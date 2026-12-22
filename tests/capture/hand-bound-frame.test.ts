import { expect, it, vi } from 'vitest';
import { bound, boundHandFrame } from '../../src/ui/bound';
import { freshRunUi } from '../../src/ui/flow';
import type { HandMomentNow } from '../../src/ui/hand-moment';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';

// Capture folder floor for a test that does not ride the loop.
const FRAME_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: FRAME_LIMIT_MS, hookTimeout: FRAME_LIMIT_MS });

function choice(): HandMomentNow {
  return {
    name: 'choice', by: 'pick', chosen: 0, step: 1, steps: 4,
    before: [{ kind: 'gold', item: null, rank: 0, isNew: false, held: false, guaranteed: false }],
    stage: { words: null, centre: 0.5 },
    parts: {
      field: 1, ring: null, xpPulse: null, sparks: null, rays: null, roll: 1,
      cards: [{ rise: 1, fall: 0, light: 0.5, pulse: 0 }],
      tools: 0.5, swap: null, flight: 0.5, slotLit: false,
    },
  };
}

it('distinguishes an unposed fragment from a fixed screen and a live request without a ride', () => {
  const elements = [{ name: 'timer', pin: 'top' }];
  const file: LayoutFile = { screen: 'hand_standard', screen_id: 'level_up', shape: 'computer', text_scale: 1, elements };
  expect(boundHandFrame(elements, null, 'hud')).toBe(elements);
  expect(boundHandFrame(elements, undefined, { steady: false })).toBe(elements);
  expect(bound(file.screen_id, file, null, freshRunUi(), false).elements[0].hidden).toBe(true);
  expect(bound(file.screen_id, file, null, freshRunUi(), true).elements).toEqual(elements);
  expect(elements).toEqual([{ name: 'timer', pin: 'top' }]);
});

it('applies centre light once, leaving other pins and the source untouched', () => {
  const lane = [{ name: 'timer', pin: 'top', opacity: 0.5 }, { name: 'gold', pin: 'top_right' }];
  const on = boundHandFrame(lane, choice(), 'hud');
  expect(on[0].opacity).toBe(0.25);
  expect(on[1]).toBe(lane[1]);
  expect(lane[0].opacity).toBe(0.5);
});

it('keeps the chosen old card, pulse and light when a separate flight owns the icon or the lit slot', () => {
  const body: LayoutElement[] = [
    { name: 'card 1', role: 'row', box: [0, 0, 100, 100], opacity: 0.5,
      children: [{ name: 'card 1 art', picture: 'pickup_heal.png', box: [10, 10, 20, 20] }] },
    { name: 'gold', text_key: 'run.hud.gold', box: [200, 0, 40, 20] },
    { name: 'button', kind: 'tool', opacity: 0.5 },
  ];
  const original = structuredClone(body);
  for (const calm of [false, true]) {
    const frame = choice();
    if (calm) { frame.parts.flight = null; frame.parts.slotLit = true; }
    const before = structuredClone(frame);
    const stock = boundHandFrame(body, frame, { steady: calm });
    const separate = boundHandFrame(body, frame, { steady: calm, separateFlight: true });
    expect(stock).toHaveLength(body.length + 1);
    expect(stock.at(-1)!.name).toBe(calm ? 'card 1 art slot lit' : 'card 1 art in flight');
    if (calm) expect(stock.at(-1)!.box).toEqual(body[1].box);
    else expect(stock.at(-1)!.picture).toBe('pickup_gold.png');
    expect(separate).toEqual(stock.slice(0, body.length));
    expect([separate[0].opacity, separate[2].opacity]).toEqual([0.25, 0.25]);
    if (calm) expect(separate[0].box![2]).toBeGreaterThan(body[0].box![2]);
    else expect(separate[0].box).toEqual(body[0].box);
    expect(frame).toEqual(before);
    expect(body).toEqual(original);
  }
});
