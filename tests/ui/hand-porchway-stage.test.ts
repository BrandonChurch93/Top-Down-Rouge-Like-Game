// An earned generated hand and its actual display list. The synchronous
// surface models an ordinary visible submission, not a browser or GPU.
import './fit/limit-loop';
import { beforeAll, expect, it } from 'vitest';
import type { Core } from '../../src/app/core';
import { iconWidth } from '../../src/ui/beside';
import { bindGeneratedHud } from '../../src/ui/binders/g2/hand-hud';
import { bindQuotedTools } from '../../src/ui/binders/g2/hand-quote';
import { planHandSeam } from '../../src/ui/binders/g2/hand-seam';
import { bindGeneratedTitle } from '../../src/ui/binders/g2/hand-title';
import { handCards } from '../../src/ui/binders/hand-parts';
import { CARD_TOOLS, FIRST, FIRST_CARD } from '../../src/ui/binders/teach_captions';
import { compose, type Composed } from '../../src/ui/compose';
import { HAND_DEPTHS } from '../../src/ui/hand-moment';
import { COMMITTED, wellOf } from '../../src/ui/kit-register';
import { loadedLaid, loadLaid } from '../../src/ui/laid';
import { widths } from '../../src/ui/own-words';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, handPicture, makeCore, toHand, windowOf } from '../app/helpers';

const family = 'sideways_phone';
beforeAll(async () => {
  await widths();
  await loadLaid('level_up', 'hand_standard', family, 100);
});
function hand(c: Core) {
  const h = c.state()?.run.overlay;
  return h?.kind === 'hand' ? h : null;
}
function open() {
  const c = makeCore('phoneSideways');
  c.setRideDevice('touch');
  toHand(c);
  expect(hand(c)?.handNo).toBe(FIRST);
  const screen = c.screen();
  const source = loadedLaid(screen.id, screen.moment!, c.layout().family, c.store.textSizePct())!;
  expect(source).not.toBeNull();
  return { c, source };
}
const seen = (c: Core) => (c.ui().lessonsSeen ?? []).filter(k => k === FIRST_CARD || k === CARD_TOOLS);
function close(c: Core) {
  expect(seen(c)).toEqual([]);
  expect(c.act('card:0')).toBe('input');
  for (let n = 0; n < handLimit() && hand(c)?.handNo === FIRST; ++n) c.step();
  expect(hand(c)?.handNo).not.toBe(FIRST);
  expect(c.state()!.run.end).toBeNull();
  return seen(c);
}
function draw() {
  const { c, source } = open();
  const state = c.state()!, ui = c.ui(), lay = c.layout();
  const before = JSON.stringify([source, state, ui]);
  const laid = structuredClone(source);
  const key = JSON.stringify([c.screen(), false, lay, c.store.textSizePct(), {}, c.saveStands(), laid.elements]);
  const seal = c.prepareHand(source, laid);
  // Only use rows from the separate measurement pass. In particular no
  // hint or lesson reference from that pass may enter this picture.
  const plan = planHandSeam(structuredClone(source.elements), source, state, ui)!;
  const rows = handCards(laid.elements);
  expect(rows).toHaveLength(3);
  for (const [i, row] of rows.entries()) laid.elements[laid.elements.indexOf(row)] = plan.rows[i];
  bindGeneratedHud(laid.elements, source, state, ui, c.flashing());
  const tools = bindQuotedTools(laid.elements, source, state, ui, { lastDevice: 'pointer', fingerLast: true });
  expect(tools.status).toBe('bound');
  const title = bindGeneratedTitle(laid.elements, source, state, ui);
  if (!title.ok) throw new Error(title.reason);
  laid.elements = title.elements;
  const depth = HAND_DEPTHS.behindPip;
  laid.elements.splice(laid.elements.indexOf(plan.rows.at(-1)!) + 1, 0, { name: depth, depth });
  expect(JSON.stringify([source, state, ui])).toBe(before);
  const page = compose(laid, lay, { overScene: true, deviceScale: c.window().deviceScale, words, nameOf,
    scroll: {}, shut: c.shut, cut: part => COMMITTED.parts[part] !== undefined,
    well: (piece, box) => wellOf(COMMITTED, piece, box), iconWidth: (piece, h) => iconWidth(COMMITTED, piece, h) });
  const frame = seal?.(page);
  const shown: Composed[] = [];
  const surface = { visible: () => true, render(p: Composed) { shown.push(p); return shown.at(-1)!; } };
  return { c, source, laid, key, frame, page, shown, surface };
}

it('The earned first instruction is shown once and remembered only after closing the generated hand', () => {
  const { c, source, page, frame, surface, shown } = draw();
  const visible = page.items.flatMap(i => i.kind === 'text' && i.alpha > 0 && i.color.alpha > 0 ? [i.text] : []);
  expect(visible.filter(s => s === words(FIRST_CARD)), 'First instruction on the open hand: ' + JSON.stringify(visible))
    .toEqual([words(FIRST_CARD)]);
  expect(frame!.current(source, page)).toBe(true);
  expect(seen(c)).toEqual([]);
  frame!.submit(page, surface);
  frame!.submit(page, surface);
  expect(shown).toHaveLength(2);
  expect(shown.every(p => p === page)).toBe(true);
  expect(close(c)).toEqual([FIRST_CARD]);
});

it('A stale twin or an already bound row cannot supply or modify the shared lesson', () => {
  const { c, source } = open();
  const saved = structuredClone(source);
  expect(c.prepareHand(source, source)).toBeNull();
  expect(c.prepareHand(structuredClone(source), structuredClone(source))).toBeNull();
  const shared = structuredClone(source);
  handCards(shared.elements)[0].children = handCards(source.elements)[0].children;
  expect(c.prepareHand(source, shared)).toBeNull();
  const reordered = structuredClone(source);
  handCards(reordered.elements)[0].children!.reverse();
  expect(c.prepareHand(source, reordered)).toBeNull();
  const laid = structuredClone(source);
  expect(c.prepareHand(source, laid)).not.toBeNull();
  expect(c.prepareHand(source, laid)).toBeNull();
  expect(source).toEqual(saved);
  expect(close(c)).toEqual([]);
});

it('A copied picture or a surface hidden on either side of rendering earns nothing', () => {
  const { c, frame, page, surface, source } = draw();
  const copy = structuredClone(page);
  expect(frame!.current(source, copy)).toBe(false);
  expect(frame!.current(structuredClone(source), page)).toBe(false);
  frame!.submit(copy, surface);
  frame!.submit(page, { ...surface, render: () => copy });
  frame!.submit(page, { ...surface, visible: () => false });
  let visible = true;
  frame!.submit(page, { visible: () => visible, render(p) { visible = false; return p; } });
  expect(() => frame!.submit(page, { ...surface, render() { throw new Error('surface lost'); } })).toThrow('surface lost');
  expect(close(c)).toEqual([]);
});

it('A hidden source word or a depth copied onto its replacement is not the submitted reference', () => {
  const { c, frame, page, laid, surface } = draw();
  const line = laid.elements.find(e => e.text_key === FIRST_CARD)!;
  expect(line.depth).toBeTruthy();
  expect(page.depths!.filter(d => d.name === line.depth)).toHaveLength(1);
  line.hidden = true;
  frame!.submit(page, surface);
  delete line.hidden;
  laid.elements[laid.elements.indexOf(line)] = structuredClone(line);
  frame!.submit(page, surface);
  expect(close(c)).toEqual([]);
});

it('An opaque cover added during rendering disqualifies the still lit first line', () => {
  const { c, frame, page, surface } = draw();
  const item = page.items.find(i => i.kind === 'text' && i.text === words(FIRST_CARD));
  if (item?.kind !== 'text') throw new Error('Expected the composed first line');
  frame!.submit(page, { ...surface, render(p) {
    p.items.push({ kind: 'rect', rect: { ...item.rect }, fill: { ...item.color, alpha: 1 },
      stroke: null, strokeW: 0, radius: 0, alpha: 1 });
    return p;
  } });
  expect(close(c)).toEqual([]);
});

it('A rotation during render invalidates even a return to the original window', () => {
  const { c, source, frame, page, surface, shown } = draw();
  const initial = c.layout();
  const turns = c.turnsLaid();
  const deal = () => {
    const { handNo, op, cards } = hand(c)!;
    return structuredClone({ handNo, op, cards, charges: c.state()!.charges });
  };
  const first = deal();
  function paused(count: number) {
    expect(c.turnsLaid()).toBe(turns + count);
    expect(c.screen().id).toBe('pause');
    expect(c.state()!.run.pause?.stage).toBe('menu');
    expect(c.state()!.run.frozen).toBe(false);
    expect(deal()).toEqual(first);
    expect(frame!.current(source, page)).toBe(false);
    expect(seen(c)).toEqual([]);
  }
  frame!.submit(page, { ...surface, render(p) { c.setWindow(windowOf('phoneUpright')); return p; } });
  expect(frame!.current(source, page)).toBe(false);
  function settle() {
    for (let n = 0; n < handLimit(); ++n) {
      c.step();
      const run = c.state()!.run;
      if (!run.frozen && hand(c) && run.gateTick >= hand(c)!.inputFrom) return;
    }
    throw new Error('The rotated hand did not reopen');
  }
  settle();
  expect(c.layout().family).not.toBe(initial.family);
  expect(c.layout().family).toBe('upright_phone');
  paused(1);
  c.setWindow(windowOf('phoneSideways'));
  settle();
  expect(c.layout().family).toBe(initial.family);
  expect(c.layout()).not.toBe(initial);
  paused(2);
  expect(frame!.current(source, page)).toBe(false);
  frame!.submit(page, surface);
  expect(shown).toHaveLength(1);
  expect(shown[0]).toBe(page);
  expect(seen(c)).toEqual([]);

  // One auto Pause survives both relays. The first picture counts
  // nothing; outlast its touch guard on the real picture clock.
  const half = c.data.number('card_input_delay_s') / 2;
  for (let n = 0; n < 4; ++n) c.frame(half);
  paused(2);
  function land(id: string) {
    const controls = handPicture(c).page.controls.filter(b => b.enabled && !b.unseen);
    const target = controls.find(b => b.id === id)!;
    const r = target.hit;
    const at = { x: r.x + r.width / 2, y: r.y + r.height / 2 };
    expect(c.pressed(at)).toBe(true);
    const top = controls.filter(({ hit: b }) => at.x >= b.x && at.x < b.x + b.width
      && at.y >= b.y && at.y < b.y + b.height).at(-1);
    expect(top).toBe(target);
    return target.id;
  }
  const from = c.state()!.run.gateTick;
  expect(c.act(land('run.pause.resume'))).toBe('input');
  c.step();
  expect(c.state()!.run.pause).toBeNull();
  const gate = hand(c)!.inputFrom;
  expect(gate).toBe(from + Math.ceil(c.options().cardInputDelayS * c.data.stepHz));
  expect(c.state()!.run.gateTick).toBeLessThan(gate);
  for (let n = 0; n < handLimit() && c.state()!.run.gateTick < gate; ++n) c.step();
  expect(c.state()!.run.gateTick).toBe(gate);
  expect(c.state()!.run.pause).toBeNull();
  expect(c.state()!.run.frozen).toBe(false);
  expect(c.ui().controllerLost).not.toBe(true);
  expect(c.screen().id).toBe('level_up');
  expect(c.ui().handMode).toBe('pick');
  expect(hand(c)!.banishAsk).toBeNull();
  expect(deal()).toEqual(first);
  expect(frame!.current(source, page)).toBe(false);
  frame!.submit(page, surface);
  expect(shown).toHaveLength(2);
  expect(shown[1]).toBe(page);
  expect(seen(c)).toEqual([]);
  expect(land('card:0')).toBe('card:0');
  expect(close(c)).toEqual([]);
});

it('Changing the text size and restoring it does not revive the old hand frame', () => {
  const { c, source, frame, page, surface } = draw();
  c.setTextSize(150);
  expect(c.prepareHand(source, structuredClone(source))).toBeNull();
  expect(loadedLaid('level_up', 'hand_standard', family, 150)).toBeNull();
  c.setTextSize(100);
  expect(frame!.current(source, page)).toBe(false);
  frame!.submit(page, surface);
  expect(close(c)).toEqual([]);
});

it('Controller loss during presentation cannot turn a covered page into a lesson', () => {
  const { c, frame, page, surface, source } = draw();
  frame!.submit(page, { ...surface, render(p) { c.setControllerLost(true); return p; } });
  expect(frame!.current(source, page)).toBe(false);
  expect(c.act('run.ctrl.lost_resume')).toBe('screen');
  expect(c.ui().controllerLost).toBe(false);
  expect(frame!.current(source, page)).toBe(false);
  frame!.submit(page, surface);
  expect(close(c)).toEqual([]);
});

it('A pause entered during presentation denies the lesson through the resumed decision', () => {
  const { c, frame, page, surface, source } = draw();
  frame!.submit(page, { ...surface, render(p) {
    expect(c.act('pause')).not.toBe('none');
    c.step();
    expect(c.state()!.run.pause).not.toBeNull();
    return p;
  } });
  expect(frame!.current(source, page)).toBe(false);
  expect(c.prepareHand(source, structuredClone(source))).toBeNull();
  expect(c.act('run.pause.resume')).toBe('input');
  c.step();
  expect(c.state()!.run.pause).toBeNull();
  for (let n = 0; n < handLimit() && c.state()!.run.gateTick < hand(c)!.inputFrom; ++n) c.step();
  expect(close(c)).toEqual([]);
});

it('The carried first lesson still submits independently and never requests a cold generated size', () => {
  const { c } = open();
  const { frame, page } = handPicture(c);
  expect(frame).not.toBeNull();
  frame!.submit(page, { visible: () => true, render: p => p });
  expect(close(c)).toEqual([FIRST_CARD]);
  const cold = makeCore('phoneSideways');
  cold.setRideDevice('touch');
  cold.setTextSize(150);
  toHand(cold);
  const lookup = () => loadedLaid(cold.screen().id, cold.screen().moment!, family, cold.store.textSizePct());
  expect(lookup()).toBeNull();
  const carried = handPicture(cold);
  expect(carried.page.controls.some(b => b.id === 'card:0')).toBe(true);
  expect(lookup()).toBeNull();
  expect(close(cold)).toEqual([]);
});
