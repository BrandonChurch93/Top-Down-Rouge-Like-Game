// Screen 15, lines 899 and 907. The first picture is deliberately the
// carried one: a player may already have seen only the first instruction.
import './fit/limit-loop';
import { beforeAll, expect, it } from 'vitest';
import { createCore, type Core } from '../../src/app/core';
import { firstHandLesson, handRoom } from '../../src/ui/binders/first-hand-lesson';
import { handCards } from '../../src/ui/binders/hand-parts';
import { vaultHand } from '../../src/ui/binders/g2/hand-vault';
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
  const base = layoutFile('teach_captions', HAND_MOMENTS.first, lay.family);
  const snap = structuredClone({ state, file, first, second, base });
  const facts = JSON.stringify(ui);
  let laid = bound(screen.id, file, state, ui, true);
  const before = structuredClone(laid.elements);
  const make = () => compose(laid, lay, { overScene: true, words, nameOf, deviceScale: c.window().deviceScale, shut: c.shut });
  const controls = make().controls;
  // The trial stage belongs here: after the actual row and help, before credit.
  const trial = vaultHand(file, state, ui, first, second, base);
  if (trial) laid = trial;
  if (trial) {
    const plate = platesOf(trial.elements).find(p => p.lines.some(line => line.text_key === CARD_TOOLS))!.plate;
    const cards = handCards(trial.elements);
    const bottom = Math.max(...cards.map(e => e.box![1]! + e.box![3]!));
    expect(plate.box![1]!).toBeGreaterThanOrEqual(bottom + handRoom(base)!);
    expect(plate.children!.find(k => k.text_key === CARD_TOOLS)!.lines).toBe(2);
  }
  expect(laid.elements.slice(0, before.length)).toEqual(before);
  expect({ state, file, first, second, base }).toEqual(snap);
  expect(JSON.stringify(ui)).toBe(facts);
  const seal = c.prepareHand(file, laid);
  const page = make();
  expect(page.controls.map(k => [k.id, k.drawn])).toEqual(controls.map(k => [k.id, k.drawn]));
  return { page, frame: seal?.(page), laid, first, second, base, file, trial };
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

function both(device: 'keys' | 'controller') {
  const c = open(device);
  const { page, frame, trial } = draw(c);
  expect(shown(page, FIRST_CARD)).toHaveLength(1);
  expect(shown(page, CARD_TOOLS)).toHaveLength(1);
  expect(platesOf(trial!.elements)).toHaveLength(2);
  frame!.submit(page, { visible: () => true, render: picture => picture });
  expect(seen(c)).toEqual([]);
  close(c);
  expect(seen(c)).toEqual([FIRST_CARD, CARD_TOOLS]);
}

it('keeps both instructions on the opening computer hand with keys until it closes', () => {
  both('keys');
});
it('keeps both instructions on the opening computer hand with a controller until it closes', () => {
  both('controller');
});

function helper(c: Core, key: string) {
  const { page, trial } = draw(c);
  expect(shown(page, CARD_TOOLS)).toHaveLength(1);
  expect(shown(page, 'run.card.help_' + key)).toHaveLength(1);
  const sheet = trial!.elements.find(el => el.name === 'detail tool ' + key)!.box!;
  const plate = platesOf(trial!.elements)[0]!.plate.box!;
  expect(plate[0]! + plate[2]! <= sheet[0]! || sheet[0]! + sheet[2]! <= plate[0]!
    || plate[1]! + plate[3]! <= sheet[1]! || sheet[1]! + sheet[3]! <= plate[1]!).toBe(true);
  return page;
}

function move(device: 'keys' | 'controller') {
  const c = next(device);
  const { page, file, first, second, base } = draw(c);
  const tool = (key: string) => page.controls.find(k => k.id === 'run.card.tool_' + key)!;
  c.handFocus(tool('reroll'));
  helper(c, 'reroll');
  c.handFocus(tool('skip'));
  expect(shown(helper(c, 'skip'), 'run.card.help_reroll')).toHaveLength(0);
  c.handFocus(null);
  const charges = structuredClone(c.state()!.charges);
  expect(c.handRest(tool('hold'))).toBe(true);
  until(c, () => c.ui().handDetail != null);
  helper(c, 'hold');
  expect(c.handLift()).toBe('read');
  expect(c.state()!.charges).toEqual(charges);
  expect(c.act('run.card.tool_hold')).toBe('screen');
  c.step();
  const attempt = () => vaultHand(file, c.state()!, c.ui(), first, second, base);
  expect(attempt()).toBeNull();
  expect(c.act('card:1')).toBe('input');
  c.step();
  expect(c.state()!.charges.hold).toBe(charges.hold - 1);
  expect(attempt()).toBeNull();
  expect(c.screen().moment).toBe('hand_held_card');
  const held = draw(c).page.controls.find(k => k.id === 'run.card.tool_hold')!;
  c.handFocus(held);
  expect(shown(helper(c, 'hold'), 'run.card.tool_dim_used')).toHaveLength(1);
  expect(seen(c)).toEqual([FIRST_CARD]);
}

it('keeps the deferred instruction clear through key focus changes, long reads and a spent Hold', () => {
  move('keys');
});
it('keeps the deferred instruction clear through controller focus changes, long reads and a spent Hold', () => {
  move('controller');
});
it('refuses missing clearance, duplicate units, a wrong donor and a previously bound host', () => {
  const c = next('keys');
  const { first, second, base, file, laid } = draw(c);
  const s = c.state()!, ui = c.ui();
  expect(vaultHand(file, s, ui, first, second, null)).toBeNull();
  expect(vaultHand(file, s, ui, second, second, base)).toBeNull();
  expect(vaultHand(laid, s, ui, first, second, base)).toBeNull();
  const donor = structuredClone(first);
  donor.elements.push(structuredClone(platesOf(first.elements).find(p => p.lines[0]?.text_key === CARD_TOOLS)!.plate));
  expect(vaultHand(file, s, ui, donor, second, base)).toBeNull();
  // Static obstruction only: a full-width foreground box occupying both bays.
  const blocked = structuredClone(file);
  const page = blocked.elements.find(e => e.dim === 'play')!.box!;
  const row = blocked.elements.find(e => e.kind === 'tool')!.box!;
  blocked.elements.push({ name: 'occupied footer', role: 'read',
    box: [page[0]!, row[1]!, page[2]!, page[3]! - row[1]!] });
  expect(vaultHand(blocked, s, ui, first, second, base)).toBeNull();
  expect(seen(c)).toEqual([FIRST_CARD]);
});
