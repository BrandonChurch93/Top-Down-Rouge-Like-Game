// Screen 15: first earned deal, not a sample of the teaching file's cards.
// Only the pointer and the synchronous display are modeled, not a renderer.
import './fit/limit-loop';
import { beforeAll, expect, it } from 'vitest';
import { createCore, type Core } from '../../src/app/core';
import { bound } from '../../src/ui/bound';
import { firstHandLesson, handRoom } from '../../src/ui/binders/first-hand-lesson';
import { CARD_TOOLS, FIRST_CARD, HAND_MOMENTS, platesOf } from '../../src/ui/binders/teach_captions';
import { handCards } from '../../src/ui/binders/hand-parts';
import { compose } from '../../src/ui/compose';
import type { LayoutFile } from '../../src/ui/layouts';
import { needOf, widths } from '../../src/ui/own-words';
import { blockRect, designBox, type Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, layoutFile, SEED, toHand, windowOf } from '../app/helpers';
import { settingNumber } from '../../src/data/index';
import { cove } from '../../src/ui/binders/g2/hand-cove';
import { loadLayout, loadedLayout } from '../../src/ui/layouts';

beforeAll(async () => { await widths(); });
beforeAll(async () => {
  for (const pct of [100, 125]) {
    await loadLayout('level_up', 'hand_standard', 'ipad', pct);
    await loadLayout('teach_captions', HAND_MOMENTS.first, 'ipad', pct);
  }
});

const keys = [FIRST_CARD, CARD_TOOLS];
const seen = (core: Core) => core.ui().lessonsSeen?.filter(k => keys.includes(k));
const lesson = (scale: number) => layoutFile('teach_captions', HAND_MOMENTS.first, 'ipad', scale);
const plate = (file: LayoutFile) => platesOf(file.elements).filter(p => !p.plate.hidden);
const outside = (a: Rect, b: Rect) => a.x + a.width <= b.x || b.x + b.width <= a.x
  || a.y + a.height <= b.y || b.y + b.height <= a.y;
const withoutLessons = (file: LayoutFile) => file.elements.filter(e => e.part !== 'plate.lesson');

function until(core: Core, done: () => boolean) {
  for (let n = 0; !done() && n < handLimit(); n++) core.step();
  expect(done()).toBe(true);
}

function open(scale: number) {
  const core = createCore({ window: windowOf('ipad'), seed: SEED, handMoment: true });
  core.setTextSize(scale * 100);
  core.setRideDevice('touch');
  toHand(core);
  until(core, () => core.ui().handMoment?.name === 'rest');
  return core;
}

function frame(core: Core) {
  const scale = core.store.textSizePct() / 100;
  const file = layoutFile('level_up', core.screen().moment!, 'ipad', scale);
  const state = core.state()!, ui = core.ui(), lay = core.layout();
  const carried = bound('level_up', file, state, ui, true);
  const teacher = lesson(scale), baseline = lesson(1);
  const options = { overScene: true, deviceScale: core.window().deviceScale, nameOf, words };
  return { core, file, state, ui, lay, carried, teacher, baseline, options };
}

function input(f: ReturnType<typeof frame>): Parameters<typeof cove>[0] {
  const { core, file, carried, state, ui, lay } = f;
  return { file, carried, state, ui, lay, by: 'finger', textPct: core.store.textSizePct(),
    clear: !core.fixed() && !core.holding() && !core.halted() && !core.asking()
      && core.refused() === null && core.formRefused() === null && core.banner() === null
      && core.fading() === null && core.screen().id === 'level_up' };
}

function arrange(f: ReturnType<typeof frame>): LayoutFile {
  return cove(input(f), loadedLayout) ?? f.carried;
}

function first(scale: number) {
  const core = open(scale);
  const f = frame(core);
  const { file, state, ui, lay, teacher, baseline, carried, options } = f;
  const given = () => JSON.stringify({ state, ui, file, carried, teacher, baseline, lay });
  const before = given();
  const laid = arrange(f);
  expect(given() === before).toBe(true);
  expect(firstHandLesson(state, ui)?.keys).toEqual(keys);
  const picture = compose(laid, lay, options);
  const text = picture.items.flatMap(i => i.kind === 'text' && i.alpha > 0 ? [i.text.replace(/\s+/g, ' ').trim()] : []);
  for (const key of keys) {
    expect(text.filter(t => t === words(key)), key).toEqual([words(key)]);
  }
  expect(withoutLessons(laid)).toEqual(withoutLessons(carried));
  expect(picture.controls).toEqual(compose(carried, lay, options).controls);
  const cards = handCards(laid.elements);
  expect(cards).toHaveLength(3);
  expect(laid.elements.filter(e => e.kind === 'tool' && !e.hidden)).toHaveLength(4);
  const pair = plate(laid);
  expect(pair.map(p => p.lines[0]?.text_key)).toEqual(keys);
  const [left, right] = pair.map(p => p.plate.box!);
  const safe = designBox(file.shape);
  expect(left![0]! - safe.x).toBe(safe.x + safe.width - right![0]! - right![2]!);
  expect(left![1]).toBe(right![1]);
  expect(left![0]! + left![2]!).toBeLessThan(right![0]!);
  const top = Math.min(...cards.map(c => c.box![1]! + Math.min(0,
    ...c.children!.filter(k => !k.hidden && k.box).map(k => k.box![1]!))));
  for (const [i, p] of pair.entries()) {
    const owner = plate(teacher)[i]!.plate;
    const [x, y, width, height] = p.plate.box! as [number, number, number, number];
    expect({ ...p.plate, box: owner.box }).toEqual(owner);
    expect([width, height]).toEqual(owner.box!.slice(2));
    expect(needOf(p.lines[0]!, file)?.lines).toBe(1);
    expect(top - y - height).toBeGreaterThanOrEqual(handRoom(baseline)!);
    const r = blockRect(lay, { x, y, width, height });
    for (const c of picture.controls) {
      expect(outside(r, c.hit) && outside(r, c.drawn)).toBe(true);
      for (const tag of c.over) expect(outside(r, tag.rect)).toBe(true);
    }
  }
  expect(seen(core)).toEqual([]);
  const seal = core.prepareHand(file, laid)!;
  const page = compose(laid, lay, options);
  const show = seal(page);
  show.submit(page, { visible: () => true, render: p => p });
  expect(seen(core)).toEqual([]);
  expect(core.act('card:0')).toBe('input');
  until(core, () => core.state()!.run.overlay?.kind !== 'hand');
  expect(seen(core)).toEqual(keys);
}

it('shows both full lessons on the first tablet deal at normal text', () => {
  first(1);
});

it('shows both full lessons on the first tablet deal at larger text', () => {
  first(1.25);
});

function control(f: ReturnType<typeof frame>, id: string) {
  return compose(f.carried, f.lay, f.options).controls.find(c => c.id === id)!;
}

it('keeps a long read separate and restores both lessons at lift without taking a card', () => {
  const core = open(1.25);
  const f = frame(core), card = control(f, 'card:0');
  const before = JSON.stringify(f.state.run.overlay);
  expect(core.handRest(card)).toBe(true);
  core.handRested(settingNumber('level_up_long_press_s'));
  expect(core.ui().handDetail).toEqual({ card: 0 });
  expect(cove(input(frame(core)), loadedLayout)).toBeNull();
  expect(core.handLift()).toBe('read');
  const after = frame(core);
  expect(plate(arrange(after))).toHaveLength(2);
  expect(control(after, card.id).hit).toEqual(card.hit);
  expect(JSON.stringify(after.state.run.overlay)).toBe(before);
  expect(seen(core)).toEqual([]);
});

it('defers real keyboard focus and tool help without borrowing finger geometry', () => {
  for (const scale of [1, 1.25]) {
    const core = open(scale);
    core.setRideDevice('keys');
    const f = frame(core);
    expect(cove({ ...input(f), by: 'keys' }, loadedLayout)).toBeNull();
    for (const id of ['card:1', 'run.card.tool_reroll']) {
      const target = control(f, id);
      core.handFocus(target);
      expect(core.ui().handFocus).toEqual(id === 'card:1' ? { card: 1 } : { tool: target.name });
      const focused = frame(core);
      const before = JSON.stringify(focused.carried);
      expect(cove({ ...input(focused), by: 'keys' }, loadedLayout)).toBeNull();
      expect(JSON.stringify(focused.carried)).toBe(before);
      expect(control(focused, id).drawn).toEqual(target.drawn);
    }
    core.handFocus(null);
    core.setRideDevice('touch');
    expect(plate(arrange(frame(core)))).toHaveLength(2);
    expect(seen(core)).toEqual([]);
  }
});

it('rejects the outgoing deal and takes the fresh effects and tool charge after a reroll', () => {
  const core = open(1);
  const f = frame(core), charges = f.state.charges.reroll;
  expect(core.act(control(f, 'run.card.tool_reroll').id)).toBe('input');
  core.step();
  expect(core.ui().handMoment?.name).toBe('swap');
  expect(cove(input(frame(core)), loadedLayout)).toBeNull();
  until(core, () => {
    const state = core.state()!, h = state.run.overlay;
    return core.ui().handMoment?.name === 'rest' && h?.kind === 'hand' && state.run.gateTick >= h.inputFrom;
  });
  const fresh = frame(core);
  expect(fresh.state.charges.reroll).toBe(charges - 1);
  expect(cove({ ...input(fresh), carried: f.carried }, loadedLayout)).toBeNull();
  const laid = arrange(fresh);
  expect(plate(laid)).toHaveLength(2);
  expect(withoutLessons(laid)).toEqual(withoutLessons(fresh.carried));
  expect(seen(core)).toEqual([]);
});

it('reserves pick steps for the tool and never counts a covered submission', () => {
  const core = open(1), f = frame(core);
  const laid = arrange(f);
  const seal = core.prepareHand(f.file, laid)!;
  const page = compose(laid, f.lay, f.options);
  seal(page).submit(page, { visible: () => false, render: p => p });
  expect(core.act('card:0')).toBe('input');
  until(core, () => core.state()!.run.overlay?.kind !== 'hand');
  expect(seen(core)).toEqual([]);
  const other = open(1.25);
  other.act('run.card.tool_banish');
  expect(other.ui().handMode).toBe('banish');
  expect(cove(input(frame(other)), loadedLayout)).toBeNull();
  expect(seen(other)).toEqual([]);
});

it('waits through context loss and requires a fresh frame when the window returns', () => {
  const core = open(1);
  const f = frame(core), laid = arrange(f);
  const prepare = core.prepareHand(f.file, laid)!;
  const page = compose(laid, f.lay, f.options), receipt = prepare(page);
  core.contextLost();
  expect(core.holding()).toBe(true);
  expect(cove(input(f), loadedLayout)).toBeNull();
  receipt.submit(page, { visible: () => true, render: p => p });
  core.contextBack();
  expect(core.pressed()).toBe(true);
  if (core.screen().id === 'pause') core.act('run.pause.resume');
  until(core, () => {
    const state = core.state()!, h = state.run.overlay;
    return core.screen().id === 'level_up' && core.ui().handMoment?.name === 'rest'
      && h?.kind === 'hand' && state.run.gateTick >= h.inputFrom;
  });
  expect(plate(arrange(frame(core)))).toHaveLength(2);
  expect(seen(core)).toEqual([]);
});

it('keeps the pair inside a scaled safe area and leaves the largest tablet text untouched', () => {
  const core = open(1.25);
  const win = core.window(), scale = core.layout().scale;
  core.setWindow({ ...win, name: null, width: win.width * 2, height: win.height * 2 });
  // LR515(h): the epoch has changed, but the old layout stands until relay settles.
  const stale = frame(core);
  expect(stale.lay.scale).toBe(scale);
  expect(core.prepareHand(stale.file, arrange(stale))).toBeNull();
  until(core, () => core.window().width === win.width * 2 && core.window().height === win.height * 2);
  if (core.screen().id === 'pause') expect(core.act('run.pause.resume')).toBe('input');
  until(core, () => {
    const state = core.state()!, h = state.run.overlay;
    return core.screen().id === 'level_up' && !state.run.frozen && state.run.pause === null
      && core.ui().handMoment?.name === 'rest' && h?.kind === 'hand' && state.run.gateTick >= h.inputFrom;
  });
  expect(core.layout()).not.toBe(stale.lay);
  expect(core.layout().family).toBe('ipad');
  expect(seen(core)).toEqual([]);
  const f = frame(core);
  expect(f.lay.scale).toBeGreaterThan(scale);
  const laid = arrange(f);
  expect(plate(laid)).toHaveLength(2);
  const picture = compose(laid, f.lay, f.options);
  for (const p of plate(laid)) {
    const [x, y, width, height] = p.plate.box! as [number, number, number, number];
    const r = blockRect(f.lay, { x, y, width, height });
    expect(r.x).toBeGreaterThanOrEqual(f.lay.safe.x);
    expect(r.x + r.width).toBeLessThanOrEqual(f.lay.safe.x + f.lay.safe.width);
    for (const c of picture.controls) expect(outside(r, c.hit)).toBe(true);
  }
  const largest = frame(open(1.5));
  expect(arrange(largest)).toBe(largest.carried);
});

it('fails closed on partial ownership and stale or ambiguous frame data', () => {
  const f = frame(open(1.25)), current = input(f);
  const before = JSON.stringify(current);
  expect(cove(current, () => null)).toBeNull();
  expect(cove(current, (id, m, s, pct) => pct === 100 ? null : loadedLayout(id, m, s, pct))).toBeNull();
  expect(cove({ ...current, clear: false }, loadedLayout)).toBeNull();
  expect(cove({ ...current, lay: { ...f.lay, family: 'computer' } }, loadedLayout)).toBeNull();
  expect(cove({ ...current, textPct: 100 }, loadedLayout)).toBeNull();
  for (const key of keys) {
    const ui = { ...current.ui, lessonsSeen: [...current.ui.lessonsSeen!, key] };
    expect(cove({ ...current, ui }, loadedLayout)).toBeNull();
  }
  const duplicate = structuredClone(f.carried);
  duplicate.elements.push(plate(duplicate)[0]!.plate);
  expect(cove({ ...current, carried: duplicate }, loadedLayout)).toBeNull();
  const crowded = structuredClone(f.carried);
  handCards(crowded.elements)[0]!.box![1] = plate(crowded)[0]!.plate.box![1]!;
  expect(cove({ ...current, carried: crowded }, loadedLayout)).toBeNull();
  expect(JSON.stringify(current) === before).toBe(true);
});
