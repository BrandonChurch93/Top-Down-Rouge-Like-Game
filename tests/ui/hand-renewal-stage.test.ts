// A first hand can end with its ride, before the two visible lessons are kept.
// Exercise the private binder directly, not the tablet route in game.ts.
import './fit/limit-loop';
import { beforeAll, expect, it } from 'vitest';
import { createCore, releaseHand, type Core } from '../../src/app/core';
import { TapWatch } from '../../src/app/inputs/tap';
import { iconWidth } from '../../src/ui/beside';
import { firstHandLesson } from '../../src/ui/binders/first-hand-lesson';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { tracery, traceryTouch } from '../../src/ui/binders/g2/hand-tracery';
import { handCards, handTools } from '../../src/ui/binders/hand-parts';
import { CARD_TOOLS, FIRST_CARD, HAND_MOMENTS, platesOf } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { compose, type Composed } from '../../src/ui/compose';
import { HAND_STANDARD } from '../../src/ui/flow';
import { COMMITTED, wellOf } from '../../src/ui/kit-register';
import { loadedLayout, loadLayout, type LayoutFile } from '../../src/ui/layouts';
import { widths } from '../../src/ui/own-words';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, SEED, toHand, windowOf } from '../app/helpers';

const pair = [FIRST_CARD, CARD_TOOLS];
const finger = { pointerId: 1, pointerType: 'touch', isPrimary: true };
const seen = (core: Core) => core.ui().lessonsSeen?.filter(k => pair.includes(k));
const lesson = (pct: number) => loadedLayout('teach_captions', HAND_MOMENTS.first, 'ipad', pct)!;
const clean = (s: string) => s.replace(/\s+/g, ' ').trim();
const shown = (page: Composed) => pair.filter(key => page.items.some(i => i.kind === 'text'
  && i.sizePx > 0 && i.alpha * i.color.alpha > 0 && clean(i.text) === clean(words(key))));
type Draw = Parameters<typeof tracery>[1];
type Prior = Pick<Draw, 'page' | 'frame'>;

beforeAll(async () => {
  await widths();
  for (const pct of [100, 125]) {
    await loadLayout(HAND_STANDARD.id, HAND_STANDARD.moment, 'ipad', pct);
    await loadLayout('teach_captions', HAND_MOMENTS.first, 'ipad', pct);
  }
});

function until(core: Core, done: () => boolean) {
  for (let i = 0; !done() && i < handLimit(); ++i) core.step();
  expect(done()).toBe(true);
}

function tablet(pct: number) {
  const core = createCore({ seed: SEED, window: windowOf('ipad'), handMoment: true });
  core.setTextSize(pct);
  core.setRideDevice('touch');
  const contact = () => traceryTouch(core, finger, null, null, core.layout().safe);
  const input: ReturnType<Draw['command']> = {
    lastDevice: 'pointer', fingerLast: true, mixed: false, taps: new TapWatch(), rest: null, touch: contact(),
  };
  expect(input.touch).not.toBeNull();
  toHand(core);
  until(core, () => core.ui().handMoment?.name === 'rest');
  function draw(prior: Prior = { page: null, frame: null }, ready = true) {
    const state = core.state()!, facts = core.ui(), screen = core.screen(), lay = core.layout();
    const view = core.view(), flashing = core.flashing();
    const sibling = (name: string) => loadedLayout(screen.id, name, lay.family, pct);
    const room = roomUnderBanner(screen.id, sibling(screen.moment!)!, screen.moment, core.banner(), sibling);
    const carried = bound(screen.id, room.file, state, facts, !core.fixed(), room.sibling, view, flashing);
    const stamp = () => JSON.stringify([state, facts, room.file, carried, lesson(100), lesson(pct), prior.page, input]);
    const before = stamp();
    const keyOf = (f: LayoutFile) => JSON.stringify([screen, false, lay, pct, {}, core.saveStands(), f.elements]);
    const choice = tracery(carried, { core, room, state, facts, view, flashing, command: () => input,
      page: prior.page, frame: prior.frame }, keyOf);
    expect(stamp() === before).toBe(true);
    const laid = choice?.laid ?? carried;
    const key = choice?.key ?? keyOf(laid);
    const seal = choice?.seal ?? core.prepareHand(room.file, laid);
    const page = compose(laid, lay, { overScene: true, words, nameOf, deviceScale: core.window().deviceScale,
      scroll: {}, shut: core.shut, cut: id => !!COMMITTED.parts[id],
      iconWidth: (id, h) => iconWidth(COMMITTED, id, h), well: (id, r) => wellOf(COMMITTED, id, r) });
    // Synchronous ready boundary only; no claim to have loaded a browser kit.
    const frame = ready && seal ? seal(page) : null;
    return { file: room.file, carried, laid, key, page, frame };
  }
  return { core, input, contact, draw };
}
type Picture = ReturnType<ReturnType<typeof tablet>['draw']>;
function submit(p: Picture, visible = true) {
  expect(p.frame).not.toBeNull();
  let rendered: Composed | null = null;
  p.frame!.submit(p.page, { visible: () => visible, render(page) { rendered = page; return page; } });
  expect(rendered === p.page).toBe(true);
}
function card(p: Picture) {
  const node = p.page.controls.find(c => c.id === 'card:0')!;
  const { x, y, width, height } = node.hit;
  return { node, at: { x: x + width / 2, y: y + height / 2 } };
}
function landed(core: Core, p: Picture) {
  expect(shown(p.page)).toEqual(pair);
  expect(p.laid === p.carried).toBe(false);
  submit(p);
  expect(p.frame!.current(p.file, p.page)).toBe(true);
  expect(seen(core)).toEqual([]);
}

function renew(pct: number) {
  const { core, input, contact, draw } = tablet(pct);
  const previous = core.state()!, oldUi = core.ui(), preRide = input.touch;
  const first = draw();
  landed(core, first);
  const refresh = draw(first);
  expect(refresh.laid === refresh.carried).toBe(false);
  const retained = traceryTouch(core, finger, first.page, first.frame, card(first).at);
  expect(retained?.on?.id).toBe('card:0');

  // The real start and seed make an identical roll, not an injected overlay.
  // A matching serialisation must not let a former press sign this ride.
  const { start, seed, capRow } = previous.meta;
  core.startRun(structuredClone(start), seed, capRow.name);
  expect(core.state() === previous || core.ui() === oldUi).toBe(false);
  const fresh = contact();
  expect(fresh).not.toBeNull();
  input.touch = fresh;
  until(core, () => core.state()!.run.overlay?.kind === 'hand');
  let entrance: Picture | undefined;
  until(core, () => {
    if (core.ui().handMoment?.name === 'rest') return true;
    const screen = core.screen();
    if (screen.id === HAND_STANDARD.id && screen.moment === HAND_STANDARD.moment) {
      entrance = draw(entrance);
      expect(entrance.laid === entrance.carried).toBe(true);
    }
    return false;
  });
  const last = entrance!;
  expect(last.page.controls.some(c => c.id.startsWith('card:'))).toBe(true);
  expect(firstHandLesson(core.state()!, core.ui())?.keys).toEqual(pair);
  expect(seen(core)).toEqual([]);
  const untouched = () => JSON.stringify([core.replay()!.inputs, core.state()!.charges, core.state()!.run.overlay]);
  const before = untouched();
  expect(traceryTouch(core, finger, last.page, last.frame, card(last).at)).toBeNull();
  const next = draw(last);
  expect(shown(next.page), 'Both due captions must be readable after the ordinary tablet entrance').toEqual(pair);
  expect(next.key).toBe(first.key);
  expect(handCards(next.laid.elements)).toHaveLength(3);
  expect(handTools(next.laid.elements)).toHaveLength(4);
  expect(platesOf(next.laid.elements).map(v => v.plate.box)).toEqual(platesOf(lesson(pct).elements).map(v => v.plate.box));
  expect(next.page.controls.map(c => [c.id, c.hit, c.drawn])).toEqual(first.page.controls.map(c => [c.id, c.hit, c.drawn]));
  for (const prior of [first, refresh]) {
    expect(prior.frame!.current(prior.file, prior.page)).toBe(false);
    expect(traceryTouch(core, finger, prior.page, prior.frame, card(prior).at)).toBeNull();
    const rejected = draw(prior);
    expect(rejected.laid === rejected.carried).toBe(true);
  }
  submit(refresh);
  for (const touch of [preRide, retained]) {
    input.touch = touch;
    const stale = draw();
    expect(stale.laid === stale.carried).toBe(true);
    expect(next.frame!.current(next.file, next.page)).toBe(false);
  }
  input.touch = fresh;
  const { node, at } = card(next);
  expect(traceryTouch(core, finger, next.page, next.frame, at)).toBeNull();
  landed(core, next);
  input.touch = traceryTouch(core, finger, next.page, next.frame, at);
  expect(input.touch?.on?.id).toBe(node.id);
  const rest = { pointer: finger.pointerId, id: node.id, enabled: node.enabled };
  expect(core.handRest(node)).toBe(true);
  input.rest = rest;
  input.taps.begin({ ...at, ...rest, along: undefined, screen: core.screen().id + '/' + core.screen().moment });
  const pressed = draw(next);
  expect(shown(pressed.page)).toEqual(pair);
  expect(card(pressed).node.hit).toEqual(node.hit);
  submit(pressed);
  input.rest = null;
  const action = releaseHand(core, input.taps, rest, rest.pointer, true, 0, () => node, at);
  expect(action?.id).toBe(node.id);
  expect(untouched() === before).toBe(true);
  expect(seen(core)).toEqual([]);
  expect(core.act(action!.id, action!.along)).toBe('input');
  until(core, () => core.state()!.run.overlay?.kind !== 'hand');
  expect(seen(core)).toEqual(pair);
}

it('shows both due captions again after an interrupted tablet ride at normal text', () => {
  renew(100);
});

it('shows both due captions again after an interrupted tablet ride at larger text', () => {
  renew(125);
});

it('discards the unfinished lesson receipt on a confirmed Restart from Pause', () => {
  const { core, draw } = tablet(100);
  const first = draw(), state = core.state()!, facts = core.ui();
  landed(core, first);
  for (const id of ['pause', 'run.pause.restart', 'run.pause.restart_btn']) {
    expect(core.act(id)).toBe('input');
    core.step();
    expect(first.frame!.current(first.file, first.page)).toBe(false);
  }
  expect(core.ui() === facts || core.state() === state).toBe(false);
  expect(core.state()!.meta.start.firstRun).toBe(false);
  expect(seen(core)).toEqual([]);
  expect(traceryTouch(core, finger, first.page, first.frame, card(first).at)?.on).toBeNull();
});

it('refuses a lost or hidden refresh and gives no lesson credit on closing', () => {
  const { core, input, draw } = tablet(125);
  const missing = draw(undefined, false);
  expect(missing.frame).toBeNull();
  input.mixed = true;
  const mixed = draw();
  expect(mixed.laid === mixed.carried).toBe(true);
  input.mixed = false;
  const pending = draw();
  core.setControllerLost(true);
  expect(core.act('run.ctrl.lost_resume')).toBe('screen');
  submit(pending);
  expect(pending.frame!.current(pending.file, pending.page)).toBe(false);
  const hidden = draw();
  submit(hidden, false);
  expect(traceryTouch(core, finger, hidden.page, hidden.frame, card(hidden).at)).toBeNull();
  expect(core.act('card:0')).toBe('input');
  until(core, () => core.state()!.run.overlay?.kind !== 'hand');
  expect(seen(core)).toEqual([]);
});

it('keeps a refresh local to its own ride even without a submitted predecessor', () => {
  const { core, draw, input, contact } = tablet(100);
  const initial = draw(), refresh = draw(initial);
  expect(shown(refresh.page)).toEqual(pair);
  const { start, seed, capRow } = core.state()!.meta;
  core.startRun(structuredClone(start), seed, capRow.name);
  const fresh = contact();
  until(core, () => core.ui().handMoment?.name === 'rest');
  const stale = draw();
  expect(stale.laid === stale.carried).toBe(true);
  input.touch = fresh;
  for (const prior of [refresh, { page: refresh.page, frame: null }, { page: null, frame: refresh.frame }]) {
    const refused = draw(prior);
    expect(refused.laid === refused.carried).toBe(true);
  }
  submit(refresh);
  const next = draw();
  expect(shown(next.page)).toEqual(pair);
  expect(traceryTouch(core, finger, next.page, next.frame, card(next).at)).toBeNull();
  // A render interrupted by loss cannot count, even after the screen returns.
  next.frame!.submit(next.page, { visible: () => true, render(page) {
    core.setControllerLost(true);
    expect(core.act('run.ctrl.lost_resume')).toBe('screen');
    return page;
  } });
  expect(next.frame!.current(next.file, next.page)).toBe(false);
  expect(core.act('card:0')).toBe('input');
  until(core, () => core.state()!.run.overlay?.kind !== 'hand');
  expect(seen(core)).toEqual([]);
});

it('does not turn the last landing into a new entrance after resizing or opening Banish', () => {
  const { core, draw } = tablet(125);
  const first = draw();
  landed(core, first);
  const before = structuredClone(core.state()!.charges);
  expect(core.act('run.card.tool_banish')).toBe('screen');
  expect(first.frame!.current(first.file, first.page)).toBe(false);
  expect(traceryTouch(core, finger, first.page, first.frame, card(first).at)).toBeNull();
  expect(core.act('run.card.tool_banish')).toBe('screen');
  expect(core.state()!.charges).toEqual(before);
  const win = core.window();
  core.setWindow({ ...win, name: null, width: win.width * 2, height: win.height * 2 });
  expect(first.frame!.current(first.file, first.page)).toBe(false);
  expect(traceryTouch(core, finger, first.page, first.frame, card(first).at)).toBeNull();
  expect(seen(core)).toEqual([]);
});
