// Earn the refill. Model synchronous, kit-ready surfaces and pointer events;
// no DOM, texture loading, or substitute lesson state.
import './fit/limit-loop';
import { beforeAll, expect, it } from 'vitest';
import { createCore, releaseHand, type Core } from '../../src/app/core';
import type { HandFrame } from '../../src/app/hand-submit';
import { tablet, tabletRoute, tabletTouch } from '../../src/app/hand-terrace';
import { TapWatch } from '../../src/app/inputs/tap';
import { iconWidth } from '../../src/ui/beside';
import { firstHandLesson } from '../../src/ui/binders/first-hand-lesson';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { playerStick } from '../../src/app/inputs/touch';
import { FIRST_CARD, CARD_TOOLS, HAND_MOMENTS } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { compose, type ComposeOptions, type Composed } from '../../src/ui/compose';
import { COMMITTED, wellOf } from '../../src/ui/kit-register';
import { loadedLayout, loadLayout, type LayoutFile } from '../../src/ui/layouts';
import { widths } from '../../src/ui/own-words';
import type { Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { composed, handLimit, SEED, toHand, windowOf } from '../app/helpers';

const pair = [FIRST_CARD, CARD_TOOLS];
const teacher = (pct: number) => loadedLayout('teach_captions', HAND_MOMENTS.first, 'ipad', pct)!;
const seen = (c: Core) => c.ui().lessonsSeen?.filter(k => pair.includes(k));
const touch = { pointerId: 7, isPrimary: true, pointerType: 'touch' };
const banish = 'run.card.tool_banish', confirm = 'run.card.banish_confirm';
type Command = ReturnType<Parameters<typeof tablet>[1]['command']>;
const center = (r: Rect) => ({ x: r.x + r.width / 2, y: r.y + r.height / 2 });
const normalize = (s: string) => s.replace(/\s+/g, ' ').trim();
const owed = () => pair.map(k => normalize(words(k)));
const ink = (p: Composed) => p.items.flatMap(i => i.kind === 'text' && i.alpha > 0
  && i.color.alpha > 0 && i.sizePx > 0 ? [normalize(i.text)] : []);

beforeAll(async () => {
  await widths();
  for (const pct of [100, 125]) {
    await loadLayout('level_up', 'hand_standard', 'ipad', pct);
    await loadLayout('teach_captions', HAND_MOMENTS.first, 'ipad', pct);
  }
});

function until(c: Core, done: () => boolean) {
  for (let n = 0; !done() && n < handLimit(); n++) c.step();
  expect(done()).toBe(true);
}

function ready(c: Core) {
  const run = c.state()!.run, h = run.overlay;
  return h?.kind === 'hand' && run.gateTick >= h.inputFrom && c.ui().handMoment?.name === 'rest';
}

function earn(pct: number) {
  const c = createCore({ window: windowOf('ipad'), seed: SEED, handMoment: true });
  c.setTextSize(pct);
  c.setRideDevice('touch');
  toHand(c);
  until(c, () => ready(c));
  const state = c.state()!, hand = state.run.overlay;
  if (hand?.kind !== 'hand') throw new Error('No earned hand');
  const first = hand.cards[0]!.item, charges = structuredClone(state.charges);
  expect([hand.handNo, hand.op, charges.banish]).toEqual([1, 1, 1]);
  expect(c.act(banish)).toBe('screen');
  expect(c.act('card:0')).toBe('input');
  until(c, () => c.screen().id === 'banish_confirm' && ready(c));
  expect(hand.banishAsk).toBe(0);
  expect(state.charges).toEqual(charges);
  const prompt = composed(c);
  const on = prompt.controls.find(t => t.id === confirm && t.enabled && !t.unseen)!;
  const prior = tabletTouch(c, touch, prompt, null, center(on.hit));
  expect(prior).toBeNull();
  expect(c.act(confirm)).toBe('input');
  c.step();
  expect([hand.handNo, hand.op, hand.banishAsk]).toEqual([1, 2, null]);
  expect(state.build.banished).toEqual([first]);
  expect(hand.cards[0]!.item).not.toBe(first);
  expect(state.charges).toEqual({ ...charges, banish: 0 });
  expect(ready(c)).toBe(false);
  expect(c.act('card:0')).toBe('none');
  until(c, () => ready(c));
  expect(firstHandLesson(state, c.ui())?.keys).toEqual(pair);
  return scene(c, prior);
}

function scene(core: Core, prior: Command['touch']) {
  const input: Command = { lastDevice: 'pointer', fingerLast: true, mixed: false,
    touch: prior, taps: new TapWatch(), rest: null };
  let page: Composed | null = null, frame: HandFrame | null = null;
  const route = tabletRoute(core, () => ({ page, frame, input, stale: false }));
  function draw() {
    const state = core.state()!, screen = core.screen(), lay = core.layout(), facts = core.ui();
    const pct = core.store.textSizePct(), view = core.view(), flashing = core.flashing();
    const sibling = (m: string) => loadedLayout(screen.id, m, lay.family, pct);
    const room = roomUnderBanner(screen.id, sibling(screen.moment!)!, screen.moment, core.banner(), sibling);
    const original = bound(screen.id, room.file, state, facts, !core.fixed(), room.sibling, view, flashing);
    const options: ComposeOptions = { overScene: true, nameOf, words, deviceScale: core.window().deviceScale,
      scroll: {}, shut: core.shut, cut: p => COMMITTED.parts[p] !== undefined,
      well: (p, r) => wellOf(COMMITTED, p, r), iconWidth: (p, h) => iconWidth(COMMITTED, p, h) };
    const given = () => JSON.stringify([state, facts, room.file, original, lay, teacher(100), teacher(pct), input, page]);
    const before = given();
    const keyOf = (file: LayoutFile) => JSON.stringify([screen, false, lay, pct, options.scroll, core.saveStands(), file.elements]);
    const proposal = tablet(original, { core, room, state, facts, view, flashing, command: () => input, page, frame }, keyOf);
    expect(given() === before).toBe(true);
    const stock = compose(original, lay, options);
    let laid = proposal?.laid ?? original;
    let key = proposal?.key ?? keyOf(laid);
    const seal = proposal?.seal ?? core.prepareHand(room.file, laid);
    page = compose(laid, lay, options);
    frame = seal?.(page) ?? null;
    if (proposal && !frame) {
      laid = original;
      key = keyOf(laid);
      const fallback = core.prepareHand(room.file, laid);
      page = compose(laid, lay, options);
      frame = fallback?.(page) ?? null;
    }
    expect(page.controls).toEqual(stock.controls);
    expect(key.length).toBeGreaterThan(0);
    expect(ink(page).filter(s => owed().includes(s))).toEqual(owed());
    if (!frame) throw new Error('Expected a sealed refill');
    const on = page.controls.find(t => t.id === 'card:0' && t.enabled && !t.unseen)!;
    return { page, frame, room, lay, on, point: center(on.hit) };
  }
  return { core, draw, route, input };
}
type Shot = ReturnType<ReturnType<typeof scene>['draw']>;

function presented(pct: number) {
  const kit = earn(pct);
  const { core, draw, route } = kit;
  let visible = true;
  const surface = { visible: () => visible, render: (p: Composed) => p };
  function show(d: Shot) {
    route.submit(d.frame, d.page, surface);
    expect(d.frame.current(d.room.file, d.page)).toBe(true);
  }
  const down = (d: Shot) => tabletTouch(core, touch, d.page, d.frame, d.point);
  const first = draw();
  expect(down(first)).toBeNull();
  show(first);
  expect(seen(core)).toEqual([]);
  return { ...kit, first, down, show, hide() { visible = false; } };
}

it('Retires a visible refill after the renderer leaves the hand', () => {
  const { first, route, down } = presented(100);
  route.leave();
  expect(down(first)?.on?.id ?? null, 'Nonframe departure').toBeNull();
});

it('Rejects a new refill press when its submitted surface turns hidden', () => {
  const { first, hide, down } = presented(125);
  hide();
  expect(down(first)?.on?.id ?? null, 'Hidden surface').toBeNull();
});

it('Rejects old geometry after a replacement and accepts a fresh landing', () => {
  const { first, draw, down, show, core } = presented(100);
  const second = draw();
  expect(second.page).not.toBe(first.page);
  expect(second.page.controls).toEqual(first.page.controls);
  show(second);
  expect(down(first)).toBeNull();
  expect(down(second)?.on?.id).toBe(second.on.id);
  const win = core.window();
  core.setWindow({ ...win, name: null, width: win.width * 2, height: win.height * 2 });
  expect(down(second)).toBeNull();
});

it('Keeps a clean refill hold through movement and passive redraw', () => {
  const { first, core, draw, down, show, input } = presented(125);
  const { point, on } = first, { id, enabled } = on;
  const pointer = touch.pointerId;
  const state = core.state()!, before = structuredClone([state.run.overlay, state.charges]);
  input.touch = down(first);
  expect(input.touch?.on?.id).toBe(id);
  expect(core.handRest(on)).toBe(true);
  const rest = { pointer, id, enabled };
  input.rest = rest;
  input.taps.begin({ pointer, id, ...point, screen: core.screen().id + '/' + core.screen().moment, along: undefined });
  const stick = playerStick(k => core.store.setting(k));
  stick.fit(first.lay.scale * core.window().deviceScale);
  expect(input.taps.stays(pointer, point.x + 1, point.y, (x, y) => stick.rests(x, y))).toBe(true);
  core.step();
  const moving = draw();
  expect(moving.page.controls).toEqual(first.page.controls);
  show(moving);
  until(core, () => core.ui().handDetail != null);
  const reading = draw();
  expect(core.ui().handDetail).toEqual({ card: 0 });
  expect(reading.on.hit).toEqual(on.hit);
  show(reading);
  input.rest = null;
  expect(releaseHand(core, input.taps, rest, pointer, true, undefined, () => reading.on, point)).toBeNull();
  expect(core.ui().handDetail).toBeNull();
  expect([state.run.overlay, state.charges]).toEqual(before);
  expect(seen(core)).toEqual([]);
  const restored = draw();
  expect(restored.page.controls).toEqual(first.page.controls);
  show(restored);
  expect(core.act(id)).toBe('input');
  until(core, () => state.run.overlay?.kind !== 'hand');
  expect(seen(core)).toEqual(pair);
});
