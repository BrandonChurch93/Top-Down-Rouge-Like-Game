// Screen 15: the app selects, submits and admits a press through one tablet route.
// The kit-ready boundary is synchronous here. No browser, renderer or save is asserted.
import './fit/limit-loop';
import { beforeAll, expect, it } from 'vitest';
import { createCore, releaseHand, type Core } from '../../src/app/core';
import { tablet, tabletRoute, tabletTouch } from '../../src/app/hand-terrace';
import { TapWatch } from '../../src/app/inputs/tap';
import { settingNumber } from '../../src/data/index';
import { iconWidth } from '../../src/ui/beside';
import { firstHandLesson } from '../../src/ui/binders/first-hand-lesson';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { CARD_TOOLS, FIRST_CARD, HAND_MOMENTS } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { compose, type Composed } from '../../src/ui/compose';
import { HAND_STANDARD } from '../../src/ui/flow';
import { COMMITTED, wellOf } from '../../src/ui/kit-register';
import { loadedLayout, loadLayout, type LayoutFile } from '../../src/ui/layouts';
import { widths } from '../../src/ui/own-words';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, SEED, toHand, windowOf } from '../app/helpers';

const due = [FIRST_CARD, CARD_TOOLS];
const seen = (c: Core) => c.ui().lessonsSeen?.filter(key => due.includes(key));
const event = (pointerId: number) => ({ pointerType: 'touch', isPrimary: true, pointerId });
type Draw = Parameters<typeof tablet>[1];
type Screen = Pick<Draw, 'page' | 'frame'>;
const clean = (s: string) => s.replace(/\s+/g, ' ').trim();
const captions = (page: Composed) => due.map(key => page.items.flatMap(item =>
  item.kind === 'text' && item.sizePx > 0 && item.alpha * item.color.alpha > 0
    && clean(item.text) === clean(words(key)) ? [item.rect] : []));
const bounds = (page: Composed) => page.controls.filter(c => c.id.startsWith('card:') || c.id.startsWith('run.card.tool_'))
  .map(c => [c.id, c.enabled, c.hit, c.drawn, c.over.map(v => v.rect)]);
const stock = (c: Core) => JSON.stringify([c.state()!.charges, c.state()!.run.overlay, c.replay()!.inputs]);

beforeAll(async () => {
  await widths();
  for (const size of [100, 125]) {
    await loadLayout(HAND_STANDARD.id, HAND_STANDARD.moment, 'ipad', size);
    await loadLayout('teach_captions', HAND_MOMENTS.first, 'ipad', size);
  }
});

function advance(c: Core, done: () => boolean) {
  for (let n = 0; n < handLimit() && !done(); n++) c.step();
  expect(done()).toBe(true);
}

function session(size: number) {
  const c = createCore({ seed: SEED, window: windowOf('ipad'), handMoment: true });
  c.setTextSize(size);
  c.setRideDevice('touch');
  const input: ReturnType<Draw['command']> = {
    lastDevice: 'pointer', fingerLast: true, mixed: false, taps: new TapWatch(), rest: null,
    touch: tabletTouch(c, event(1), null, null, c.layout().safe),
  };
  let screen: Screen = { page: null, frame: null };
  const route = tabletRoute(c, () => ({ ...screen, stale: false, input }));
  toHand(c);
  advance(c, () => c.ui().handMoment?.name === 'rest');
  const bind = () => {
    const info = c.screen(), state = c.state()!, facts = c.ui(), lay = c.layout();
    const sibling = (m: string) => loadedLayout(info.id, m, lay.family, size);
    const room = roomUnderBanner(info.id, sibling(info.moment!)!, info.moment, c.banner(), sibling);
    const view = c.view(), flashing = c.flashing();
    const ordinary = bound(info.id, room.file, state, facts, !c.fixed(), room.sibling, view, flashing);
    const saved = () => JSON.stringify([state, facts, view, lay, room.file, screen.page, input,
      loadedLayout('teach_captions', HAND_MOMENTS.first, 'ipad', size)]);
    const start = saved();
    const keyOf = (host: LayoutFile) => JSON.stringify([info, false, lay, size, {}, c.saveStands(), host.elements]);
    const choice = tablet(ordinary, { core: c, ...screen, room, state, facts, view, flashing, command: () => input }, keyOf);
    const host = choice?.laid ?? ordinary;
    const key = choice?.key ?? keyOf(host);
    const seal = choice?.seal ?? c.prepareHand(room.file, host);
    const page = compose(host, lay, { overScene: true, words, nameOf, deviceScale: c.window().deviceScale,
      scroll: {}, shut: c.shut, cut: id => !!COMMITTED.parts[id],
      iconWidth: (id, h) => iconWidth(COMMITTED, id, h), well: (id, r) => wellOf(COMMITTED, id, r) });
    const frame = seal?.(page) ?? null;
    if (choice) expect(frame !== null).toBe(true);
    expect(start === saved()).toBe(true);
    screen = { page, frame };
    return { page, frame, file: room.file, key };
  };
  function paint(p: ReturnType<typeof bind>) {
    const rendered: Composed[] = [];
    const surface = { visible: () => true, render(page: Composed) { rendered.push(page); return page; } };
    if (p.frame) route.submit(p.frame, p.page, surface);
    else { surface.render(p.page); route.leave(); }
    expect(rendered.length === 1 && rendered[0] === p.page).toBe(true);
    if (p.frame || c.ui().handMoment?.name === 'rest') expect(p.frame!.current(p.file, p.page)).toBe(true);
  }
  function restart() {
    const state = c.state()!, ui = c.ui();
    const { start, seed, capRow } = state.meta;
    c.startRun(structuredClone(start), seed, capRow.name);
    expect(c.ui() !== ui && c.state() !== state).toBe(true);
    expect(c.state()!.meta.seed).toBe(seed);
    expect(seen(c)).toEqual([]);
    route.leave();
    screen = { page: null, frame: null };
  }
  return { c, input, route, bind, paint, restart };
}
type Session = ReturnType<typeof session>;
type Page = ReturnType<Session['bind']>;
function middle(p: Page) {
  const hit = p.page.controls.find(t => t.id === 'card:1')!;
  const { x, y, width, height } = hit.hit;
  return { hit, point: { x: x + width / 2, y: y + height / 2 } };
}
function press(s: Session, p: Page, pointer: number) {
  const { c, route, input } = s;
  const { hit, point } = middle(p), e = event(pointer);
  const admit = route.down(e, point);
  const contact = admit?.(e, point, hit);
  expect(contact?.touch.on?.id).toBe(hit.id);
  expect(c.handRest(hit)).toBe(true);
  input.touch = contact!.touch;
  const held = { pointer, id: hit.id, enabled: hit.enabled };
  input.taps.begin({ pointer, id: hit.id, ...point, along: (point.x - hit.drawn.x) / hit.drawn.width,
    screen: c.screen().id + '/' + c.screen().moment });
  input.rest = held;
  return { held, point, allow: contact!.allow };
}
function first(s: Session) {
  expect(firstHandLesson(s.c.state()!, s.c.ui())?.keys).toEqual(due);
  const p = s.bind();
  expect(s.route.down(event(2), middle(p).point)).toBeNull();
  s.paint(p);
  expect(captions(p.page).map(r => r.length)).toEqual([1, 1]);
  expect(bounds(p.page)).toHaveLength(7);
  expect(seen(s.c)).toEqual([]);
  return p;
}

function holdAndChoose(s: Session, p: Page) {
  const { c, input } = s, before = stock(c);
  const read = press(s, p, 3);
  const pressed = s.bind();
  s.paint(pressed);
  const phase = c.ui().handMoment!.parts.raysTurn;
  c.step();
  expect(c.ui().handMoment!.parts.raysTurn).not.toBe(phase);
  const delay = settingNumber('level_up_long_press_s');
  c.handRested(delay);
  expect(c.ui().handDetail).toMatchObject({ card: 1 });
  const detail = s.bind();
  s.paint(detail);
  expect(detail.key === p.key).toBe(false);
  expect(bounds(detail.page)).toEqual(bounds(p.page));
  expect(captions(detail.page)).toEqual(captions(p.page));
  input.rest = null;
  expect(releaseHand(c, input.taps, read.held, 3, true, delay, () => middle(detail).hit, read.point)).toBeNull();
  expect(c.ui().handDetail).toBeNull();
  expect(stock(c) === before).toBe(true);
  expect(seen(c)).toEqual([]);
  const back = s.bind();
  s.paint(back);
  expect(bounds(back.page)).toEqual(bounds(p.page));
  const tap = press(s, back, 4);
  input.rest = null;
  const rebound = () => {
    const hit = middle(s.bind()).hit;
    return tap.allow(event(4), hit) ? hit : null;
  };
  const action = releaseHand(c, input.taps, tap.held, 4, true, 0, rebound, tap.point);
  expect(action?.id).toBe(tap.held.id);
  expect(c.act(action!.id, action!.along)).toBe('input');
  advance(c, () => c.state()!.run.overlay?.kind !== 'hand');
  expect(seen(c)).toEqual(due);
}

function repeated(size: number) {
  const s = session(size), { c, input } = s;
  const old = first(s), retained = press(s, old, 2);
  const pending = s.bind();
  const oldHand = structuredClone(c.state()!.run.overlay);
  s.restart();
  input.rest = null;
  expect(releaseHand(c, input.taps, retained.held, 2, true, 0, () => middle(old).hit, retained.point)).toBeNull();
  input.touch = tabletTouch(c, event(5), null, null, c.layout().safe);
  expect(input.touch?.on).toBeNull();
  advance(c, () => c.screen().id === HAND_STANDARD.id && c.screen().moment === HAND_STANDARD.moment);
  expect(c.ui().handMoment?.name).not.toBe('rest');
  let visible = false;
  for (let n = 0; n < handLimit() && c.ui().handMoment?.name !== 'rest'; n++) {
    const entrance = s.bind();
    s.paint(entrance);
    visible = entrance.page.controls.some(v => v.id.startsWith('card:') && !v.unseen
      && v.drawn.width > 0 && v.drawn.height > 0);
    c.step();
  }
  expect(c.ui().handMoment?.name).toBe('rest');
  expect(visible, 'The final submitted entrance must show a card').toBe(true);
  expect(c.state()!.run.overlay).toEqual(oldHand);
  expect(firstHandLesson(c.state()!, c.ui())?.keys).toEqual(due);
  const before = stock(c);
  for (const retired of [old, pending]) {
    expect(retired.frame!.current(retired.file, retired.page)).toBe(false);
    expect(tabletTouch(c, event(2), retired.page, retired.frame, middle(retired).point)).toBeNull();
  }
  const fresh = s.bind();
  s.paint(fresh);
  expect(retained.allow(event(2), middle(fresh).hit)).toBe(false);
  expect(seen(c)).toEqual([]);
  expect(stock(c) === before).toBe(true);
  expect(captions(fresh.page), 'Same first deal must keep both submitted captions in place').toEqual(captions(old.page));
  expect(bounds(fresh.page)).toEqual(bounds(old.page));
  holdAndChoose(s, fresh);
}

it('holds a tablet card across the turning rays and accepts only a fresh tap at normal text', () => {
  const s = session(100);
  holdAndChoose(s, first(s));
});
it('holds a tablet card across the turning rays and accepts only a fresh tap at larger text', () => {
  const s = session(125);
  holdAndChoose(s, first(s));
});
it('keeps the normal tablet lesson positions after an interrupted press and an earned identical deal', () => {
  repeated(100);
});
it('keeps the larger tablet lesson positions after an interrupted press and an earned identical deal', () => {
  repeated(125);
});
it('rejects a prior display down and held lift but admits a new contact on the newly shown hand', () => {
  const s = session(100), { c, input } = s;
  const old = first(s), earlier = event(2), original = middle(old);
  const deferred = s.route.down(earlier, original.point);
  expect(typeof deferred).toBe('function');
  const retained = press(s, old, 2);
  s.restart();
  // No intervening pointer down or hand picture. Let the old UP arrive on
  // the new hand, then ask which contact can actually sign the next read.
  advance(c, () => c.ui().handMoment?.name === 'rest');
  const before = stock(c);
  input.rest = null;
  expect(releaseHand(c, input.taps, retained.held, 2, true, 0, () => middle(old).hit, retained.point)).toBeNull();
  const next = s.bind();
  s.paint(next);
  const e = event(6), { point, hit } = middle(next);
  const accepted = deferred!(earlier, original.point, original.hit);
  expect(accepted?.touch.on?.id ?? null, 'Retired contact must not authorize a card landing').toBeNull();
  expect(accepted).toBeNull();
  expect(retained.allow(earlier, hit)).toBe(false);
  const gate = s.route.down(e, point);
  const fresh = gate === undefined ? tabletTouch(c, e, next.page, next.frame, point) : gate?.(e, point, hit)?.touch;
  expect(fresh?.on?.id).toBe(hit.id);
  expect(fresh?.pointer).toBe(e.pointerId);
  expect(seen(c)).toEqual([]);
  expect(stock(c) === before).toBe(true);
});
