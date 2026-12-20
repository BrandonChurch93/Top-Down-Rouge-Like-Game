// Counted game steps and submitted composed pictures. No browser, movie or texture load.
import { beforeAll, expect, it } from 'vitest';
import { createCore, releaseHand, SETTINGS, type Core } from '../../src/app/core';
import { restData } from '../../src/app/hand-moment/data';
import { TapWatch } from '../../src/app/inputs/tap';
import { underBanner } from '../../src/app/leave-banner';
import { overRide } from '../../src/app/title-art';
import { xpNeed } from '../../src/sim/cards/xp';
import { iconWidth } from '../../src/ui/beside';
import { firstHandLesson, handRoom, handRoomPct } from '../../src/ui/binders/first-hand-lesson';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { captureHandFaces } from '../../src/ui/binders/g2/hand-face';
import type { TransitDraw, TransitPage } from '../../src/ui/binders/g2/hand-transit';
import { CARD_TOOLS, FIRST, FIRST_CARD, HAND_MOMENTS, platesOf, screens } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { compose, type Composed } from '../../src/ui/compose';
import { formMoment, HAND_STANDARD } from '../../src/ui/flow';
import { COMMITTED, COMMITTED_FAULTS, rowOf, wellOf } from '../../src/ui/kit-register';
import inputs from '../../src/ui/lay-hand.inputs.json';
import { loadedLayout, loadLayout, type LayoutFile } from '../../src/ui/layouts';
import { needOf, widths } from '../../src/ui/own-words';
import { inkAir } from '../../src/ui/sheet-inset';
import { blockRect, type Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, SEED, windowOf } from '../app/helpers';

const pct = 125, family = 'upright_phone';
const keys = [FIRST_CARD, CARD_TOOLS];
const seen = (c: Core) => c.ui().lessonsSeen?.filter(k => keys.includes(k)) ?? [];
const plain = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/g, ' ').trim();
const right = (r: Rect) => r.x + r.width, end = (r: Rect) => r.y + r.height;
const hit = (p: Composed, q: { x: number; y: number }) => [...p.controls].reverse().find(t =>
  !t.unseen && t.hit.x <= q.x && q.x < right(t.hit) && t.hit.y <= q.y && q.y < end(t.hit)) ?? null;
const targets = (p: Composed) => p.controls.map(t => [t.id, t.enabled, t.unseen, t.hit, t.drawn]);
const hand = (c: Core) => {
  const h = c.state()?.run.overlay;
  return h?.kind === 'hand' ? h : null;
};
const lessonAt = (size: number) => loadedLayout(screens[0], HAND_MOMENTS.first, family, size)!;
beforeAll(async () => {
  await widths();
  await loadLayout(HAND_STANDARD.id, HAND_STANDARD.moment, family, pct);
  await loadLayout('hud', 'hud_wave', family, pct);
  for (const size of [handRoomPct(), pct]) await loadLayout(screens[0], HAND_MOMENTS.first, family, size);
});
function until(c: Core, done: () => boolean) {
  for (let i = 0; !done() && i < handLimit(); i++) c.step();
  expect(done()).toBe(true);
}
function earn() {
  const c = createCore({ seed: SEED, window: windowOf('phoneUpright'), handMoment: true });
  let gained = 0;
  c.onStep = (_, batch) => { for (const e of batch) if (e.type === 'xpGained') gained += e.amount; };
  for (const id of [SETTINGS, 'menu.settings.group_display', 'setting:text_size_pct:more', 'back']) c.act(id);
  c.setRideDevice('touch');
  c.act('menu.title.ride');
  const level = c.state()!.xp.level;
  expect(c.state()!.xp).toMatchObject({ handsShown: 0, current: 0, handQueue: [] });
  until(c, () => !!hand(c) && c.ui().handMoment?.name === 'rest' && c.state()!.run.gateTick >= hand(c)!.inputFrom);
  expect(gained).toBeCloseTo(xpNeed(level) + c.state()!.xp.current);
  expect([c.store.textSizePct(), c.layout().family, hand(c)?.handNo, hand(c)?.cards.length,
    hand(c)?.cost, seen(c)]).toEqual([pct, family, FIRST, 3, xpNeed(level), []]);
  expect(firstHandLesson(c.state()!, c.ui())?.keys).toEqual(keys);
  return c;
}
function choose(original: LayoutFile, _draw: TransitDraw) {
  return { laid: original, standing: null as ((page: Composed, frame: NonNullable<TransitPage['frame']>) => TransitPage | null) | null };
}
function picture(c: Core, previous: TransitPage | null = null, contact: TransitDraw['contact'] = null) {
  const state = c.state()!, facts = c.ui(), screen = c.screen(), lay = c.layout();
  const held = (id: string, moment: string) => loadedLayout(id, moment, lay.family, c.store.textSizePct());
  const sibling = (m: string) => held(screen.id, m);
  const source = sibling(formMoment(screen.id, screen.moment!, lay.family, c.store.textSizePct()))!;
  const room = roomUnderBanner(screen.id, source, screen.moment, c.banner(), sibling);
  const draw = { core: c, state, facts, room, previous, contact, view: c.view(), flashing: c.flashing() };
  const lesson = lessonAt(pct), reference = lessonAt(handRoomPct());
  const snapshot = () => JSON.stringify([source, lesson, reference, held('hud', 'hud_wave'), state, facts,
    lay, draw.view, c.replay()!.inputs, previous?.page]);
  const before = snapshot();
  const original = bound(screen.id, room.file, state, facts, !c.fixed(), room.sibling, draw.view, draw.flashing);
  const prior = JSON.stringify(original);
  const offer = choose(original, draw);
  expect(JSON.stringify(original) === prior).toBe(true);
  const laid = overRide(underBanner(screen.id, c.saveStands(), offer.laid, held)!);
  const key = JSON.stringify([screen, lay, c.store.textSizePct(), {}, c.saveStands(), laid.elements]);
  expect(key).not.toContain('carried hand lesson/');
  const seal = c.prepareHand(room.file, laid);
  const page = compose(laid, lay, { overScene: true, words, nameOf, deviceScale: c.window().deviceScale,
    scroll: {}, shut: c.shut, cut: part => COMMITTED.parts[part] !== undefined,
    well: (p, r) => wellOf(COMMITTED, p, r), iconWidth: (p, h) => iconWidth(COMMITTED, p, h) });
  expect(COMMITTED_FAULTS).toEqual([]);
  for (const item of page.items) if (item.kind === 'rect' && item.piece?.part.startsWith('plate.lesson'))
    expect(rowOf(COMMITTED, item.piece)).not.toBeNull();
  const frame = seal?.(page) ?? null;
  expect(snapshot() === before).toBe(true);
  const visible = keys.filter(k => page.items.some(i => i.kind === 'text' && i.alpha * i.color.alpha > 0
    && plain(i.text) === words(k)));
  const standing = frame && offer.standing?.(page, frame) || { page, frame };
  return { page, frame, visible, standing, draw, key, original, laid, source, lesson, reference };
}
type View = ReturnType<typeof picture>;
function submit(v: View) {
  const submitted: Composed[] = [];
  const render = (p: Composed) => { submitted.push(p); return p; };
  if (v.frame) v.frame.submit(v.page, { visible: () => true, render });
  else render(v.page);
  expect(submitted[0]).toBe(v.page);
}
function press(c: Core, v: View, id: string) {
  const t = v.page.controls.find(x => !x.unseen && x.id === id)!;
  const point = { x: t.hit.x + t.hit.width / 2, y: t.hit.y + t.hit.height / 2 };
  const pointer = v.page.controls.indexOf(t), rest = { pointer, id, enabled: t.enabled }, taps = new TapWatch();
  expect(hit(v.page, point)).toBe(t);
  expect(c.pressed(point) && c.handRest(t)).toBe(true);
  taps.begin({ ...point, id, pointer, along: (point.x - t.drawn.x) / t.drawn.width,
    screen: c.screen().id + '/' + c.screen().moment });
  const lift = (p: Composed, seconds: number, at: typeof point | null = point) =>
    releaseHand(c, taps, rest, pointer, !!at, seconds, q => hit(p, q), at);
  return { point, lift, contact: { rest, taps, page: v.page, frame: v.frame } };
}
function measure(v: View) {
  const c = v.draw.core, layout = c.layout(), k = layout.pxPerUnit;
  const cards = v.page.controls.filter(t => t.id.startsWith('card:')).flatMap(t =>
    [t.drawn, t.hit, ...t.over.filter(o => o.alpha > 0).map(o => o.rect)]);
  const unit = (r: Rect) => [r.x, r.y, r.width, r.height].map(n => n / k);
  const requested = platesOf(v.lesson.elements).map(({ plate, lines }) => {
    const [x, y, width, height] = plate.box!;
    return { box: unit(blockRect(layout, { x, y, width, height })), need: needOf(lines[0]!, v.lesson),
      ink: inkAir(lines[0]!, v.lesson) };
  });
  return { visible: v.visible, requested, room: handRoom(v.reference),
    top: Math.min(...cards.map(r => r.y)) / k, foot: Math.max(...cards.map(end)) / k,
    tools: v.laid.elements.filter(e => e.kind === 'tool').map(e => [e.name, e.box, e.children?.map(a => a.box)]),
    controls: v.page.controls.map(t => [t.id, unit(t.hit), t.enabled]), seal: !!v.frame };
}
it('Shows both teaching plates through every first hand read and credits both on the fresh pick', () => {
  const c = earn(), first = picture(c), saved = structuredClone([hand(c), c.state()!.charges, c.replay()!.inputs]);
  const offers = captureHandFaces(c.state()!);
  console.log('GABLE baseline', JSON.stringify({ seed: SEED, offers, geometry: measure(first), layout: c.layout() }));
  submit(first);
  let v = first;
  const reads: View[] = [];
  for (const id of [...offers.map((_, i) => 'card:' + i), ...inputs.tools.order.map(t => 'run.card.tool_' + t)]) {
    const down = press(c, v, id), delay = restData().longPressS;
    c.handRested(delay);
    const read = picture(c, v.standing, down.contact);
    submit(read);
    reads.push(read);
    console.log('GABLE read', JSON.stringify([id, c.ui().handDetail, read.visible,
      read.laid.elements.filter(e => e.name.startsWith('detail ')).map(e => e.box)]));
    expect(down.lift(read.page, delay)).toBeNull();
    expect(c.ui().handDetail).toBeNull();
    v = picture(c, read.standing);
    submit(v);
  }
  expect([hand(c), c.state()!.charges, c.replay()!.inputs]).toEqual(saved);
  expect(seen(c)).toEqual([]);
  const tap = press(c, v, 'card:0').lift(v.page, 0)!;
  expect(c.act(tap.id, tap.along)).toBe('input');
  until(c, () => !hand(c));
  expect(c.replay()!.inputs.filter(i => i.type === 'pick')).toHaveLength(1);
  console.log('GABLE close', JSON.stringify(seen(c)));
  expect(first.visible, 'Visible instructions on the first earned upright hand').toEqual(keys);
  expect(reads).toHaveLength(7);
  for (const r of [first, ...reads, v]) {
    expect(r.visible).toEqual(keys);
    expect(targets(r.page)).toEqual(targets(first.page));
    expect(r.frame).not.toBeNull();
    expect(r.frame!.current(r.source, r.page)).toBe(false);
  }
  expect(seen(c)).toEqual(keys);
});
