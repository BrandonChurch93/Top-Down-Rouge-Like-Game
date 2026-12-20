// Screen 15, lines 899 and 907. The first picture is deliberately the
// carried one: a player may already have seen only the first instruction.
import { beforeAll, expect, it } from 'vitest';
import { createCore, type Core } from '../../src/app/core';
import { firstHandLesson } from '../../src/ui/binders/first-hand-lesson';
import { CARD_TOOLS, FIRST, FIRST_CARD, HAND_MOMENTS, platesOf } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { compose, type Composed } from '../../src/ui/compose';
import { needOf, widths } from '../../src/ui/own-words';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, layoutFile, presentHand, SEED, toHand, windowOf } from '../app/helpers';
import { oweHand } from '../app/next-hand';

beforeAll(async () => { await widths(); });

const seen = (c: Core) => c.ui().lessonsSeen?.filter(k => k === FIRST_CARD || k === CARD_TOOLS);
const shown = (p: Composed, key: string) => p.items.filter(i => i.kind === 'text'
  && i.alpha > 0 && i.text.replace(/\s+/g, ' ').trim() === words(key));
function number(c: Core) {
  const h = c.state()?.run.overlay;
  return h?.kind === 'hand' ? h.handNo : null;
}
function until(c: Core, done: () => boolean) {
  for (let i = 0; i < handLimit() && !done(); i++) c.step();
  expect(done()).toBe(true);
}
function open(device: 'keys' | 'controller') {
  const c = createCore({ window: windowOf('wide'), seed: SEED, handMoment: true });
  c.setTextSize(125);
  c.setAttached({ keyboard: true, controller: device === 'controller' });
  c.setRideDevice(device);
  toHand(c);
  until(c, () => c.ui().handMoment?.name === 'rest');
  expect(number(c)).toBe(FIRST);
  return c;
}
function close(c: Core) {
  const n = number(c);
  expect(c.act('card:0')).toBe('input');
  until(c, () => number(c) !== n);
}
function next(device: 'keys' | 'controller') {
  const c = open(device);
  const first = presentHand(c);
  expect(shown(first, FIRST_CARD)).toHaveLength(1);
  expect(seen(c)).toEqual([]);
  close(c);
  expect(seen(c)).toEqual([FIRST_CARD]);
  // Same queue fixture as first-hand-lesson-windows; no credit is injected.
  oweHand(c);
  until(c, () => number(c) === FIRST + 1 && c.ui().handMoment?.name === 'rest');
  expect(firstHandLesson(c.state()!, c.ui())?.keys).toEqual([CARD_TOOLS]);
  return c;
}
function draw(c: Core) {
  const state = c.state()!, ui = c.ui(), screen = c.screen(), lay = c.layout();
  const file = layoutFile(screen.id, screen.moment!, lay.family, 1.25);
  const first = layoutFile('teach_captions', HAND_MOMENTS.first, lay.family, file.text_scale);
  const second = layoutFile('teach_captions', HAND_MOMENTS.second, lay.family, file.text_scale);
  const snap = structuredClone({ state, file, first, second });
  const facts = JSON.stringify(ui);
  const laid = bound(screen.id, file, state, ui, true);
  const before = structuredClone(laid.elements);
  const make = () => compose(laid, lay, { overScene: true, words, nameOf, deviceScale: c.window().deviceScale, shut: c.shut });
  const controls = make().controls;
  // The trial stage belongs here: after the actual row and help, before credit.
  expect(laid.elements.slice(0, before.length)).toEqual(before);
  expect({ state, file, first, second }).toEqual(snap);
  expect(JSON.stringify(ui)).toBe(facts);
  const seal = c.prepareHand(file, laid);
  const page = make();
  expect(page.controls.map(k => [k.id, k.drawn])).toEqual(controls.map(k => [k.id, k.drawn]));
  return { page, frame: seal?.(page), laid, first, second };
}
function owed(device: 'keys' | 'controller') {
  const c = next(device);
  expect(c.ui().lesson?.device).toBe(device);
  const { page, frame, laid, first } = draw(c);
  expect(shown(page, CARD_TOOLS), 'The second hand owes one complete tools instruction').toHaveLength(1);
  expect(shown(page, FIRST_CARD)).toHaveLength(0);
  const [unit] = platesOf(laid.elements);
  const line = unit!.lines[0]!;
  const model = platesOf(first.elements).find(p => p.lines[0]?.text_key === CARD_TOOLS)!;
  expect(line.text_key).toBe(CARD_TOOLS);
  expect([line.style, line.size, line.scales]).toEqual([model.lines[0]!.style, model.lines[0]!.size, model.lines[0]!.scales]);
  const need = needOf(line, laid)!;
  expect(line.box![3]).toBeGreaterThanOrEqual(need.height);
  expect(line.lines ?? 1).toBe(need.lines);
  expect(unit!.plate.children?.map(e => e.part)).toEqual(model.plate.children?.map(e => e.part));
  const area = page.items.find(i => i.kind === 'rect' && i.piece?.part === unit!.plate.part)!.rect;
  for (const k of page.controls) for (const r of [k.drawn, ...k.over.map(i => i.rect)]) {
    expect(area.x + area.width <= r.x || r.x + r.width <= area.x
      || area.y + area.height <= r.y || r.y + r.height <= area.y).toBe(true);
  }
  expect(frame).toBeDefined();
  frame!.submit(page, { visible: () => true, render: picture => picture });
  expect(seen(c)).toEqual([FIRST_CARD]);
  close(c);
  expect(seen(c)).toEqual([FIRST_CARD, CARD_TOOLS]);
}

it('shows the deferred tools instruction on the second computer hand with keys', () => {
  owed('keys');
});
it('shows the deferred tools instruction on the second computer hand with a controller', () => {
  owed('controller');
});
