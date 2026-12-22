// One carried PC hand. The surface below is synchronous, not a browser or a texture loader.
import './fit/limit-loop';
import { beforeAll, expect, it } from 'vitest';
import { BACK, createCore, SETTINGS, type Core } from '../../src/app/core';
import { ringOn } from '../../src/app/focus-ring';
import { LESSONS } from '../../src/app/hand-ahead-dress';
import { handSconce } from '../../src/app/hand-sconce';
import type { HandFrame } from '../../src/app/hand-submit';
import { PAD_SOURCES } from '../../src/app/inputs/gamepad';
import { Focus, takeIntent } from '../../src/app/inputs/intents';
import { capCode, keyIntent, ownKeys, QUICKS } from '../../src/app/inputs/keyboard';
import { underBanner } from '../../src/app/leave-banner';
import { LiftChoice } from '../../src/app/lift-choice';
import { SETTINGS_OPENS } from '../../src/app/roads';
import { overRide } from '../../src/app/title-art';
import { settingNumber } from '../../src/data/index';
import { iconWidth } from '../../src/ui/beside';
import { firstHandLesson, handRoom, handRoomPct } from '../../src/ui/binders/first-hand-lesson';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { captureHandFaces } from '../../src/ui/binders/g2/hand-face';
import { handCards } from '../../src/ui/binders/hand-parts';
import { slotControl } from '../../src/ui/binders/remap_keys';
import { CARD_TOOLS, FIRST_CARD, HAND_MOMENTS, platesOf } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { compose, type Composed, type ComposeOptions, type Item } from '../../src/ui/compose';
import { itemOf } from '../../src/ui/item-art';
import { COMMITTED, lay, wellOf } from '../../src/ui/kit-register';
import { loadedLayout, loadLayout, type LayoutFile } from '../../src/ui/layouts';
import { lineMeasure, widths } from '../../src/ui/own-words';
import type { Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, SEED, toHand, windowOf } from '../app/helpers';

const pair = [FIRST_CARD, CARD_TOOLS];
const key = 'Enter';
const seen = (c: Core) => c.ui().lessonsSeen?.filter(k => pair.includes(k));
const clean = (s: string) => s.replace(/\s+/g, ' ').trim();
const lit = (i: Item): i is Extract<Item, { kind: 'text' }> =>
  i.kind === 'text' && i.alpha > 0 && i.color.alpha > 0 && i.sizePx > 0;
const inside = (a: Rect, b: Rect) => a.x >= b.x && a.y >= b.y
  && a.x + a.width <= b.x + b.width && a.y + a.height <= b.y + b.height;
const targets = (page: Composed) => page.controls.map(({ id, name, drawn, hit, enabled, unseen }) =>
  ({ id, name, drawn, hit, enabled, unseen }));
const cost = (c: Core) => {
  const s = c.state()!;
  return JSON.stringify([s.run.overlay, s.build, s.charges, s.xp, c.replay()?.inputs, seen(c)]);
};

beforeAll(async () => {
  await widths();
  await loadLayout('level_up', 'hand_standard', 'computer', 150);
  await loadLayout('level_up', 'hand_pick_banish', 'computer', 150);
  for (const moment of Object.values(HAND_MOMENTS)) {
    await loadLayout(LESSONS, moment, 'computer', 150);
    await loadLayout(LESSONS, moment, 'computer', handRoomPct());
  }
});

function until(c: Core, ready: () => boolean) {
  for (let n = 0; n < handLimit() && !ready(); n++) c.step();
  expect(ready()).toBe(true);
}

type Table = {
  c: Core;
  focus: Focus;
  lifts: LiftChoice;
  page: Composed | null;
  frame: HandFrame | null;
  content: string;
  sconce: ReturnType<typeof handSconce>;
  mixed: boolean;
  stale: boolean;
};

function earn(remap?: string): Table {
  const c = createCore({ seed: SEED, window: windowOf('wide'), handMoment: true });
  c.setTextSize(150);
  c.setRideDevice('keys');
  if (remap) {
    c.setAttached({ keyboard: true });
    expect(c.act(SETTINGS)).toBe('screen');
    expect(c.act('menu.settings.group_controls')).toBe('screen');
    expect(c.act(Object.entries(SETTINGS_OPENS).find(([, id]) => id === 'remap_keys')![0])).toBe('screen');
    expect(c.act(slotControl(QUICKS[1], 1))).toBe('screen');
    expect(c.heard(remap)).toBe('screen');
    expect(c.bindings().keyboard?.[QUICKS[1]]?.[1]).toBe(remap);
    expect(c.act(BACK)).toBe('screen');
    expect(c.act(BACK)).toBe('screen');
    expect(c.screen().id).toBe('title');
  }
  toHand(c);
  until(c, () => c.ui().handMoment?.name === 'rest');
  expect(firstHandLesson(c.state()!, c.ui())?.keys).toEqual(pair);
  const t: Table = { c, focus: new Focus(), lifts: new LiftChoice(), page: null,
    frame: null, content: '', sconce: handSconce(), mixed: false, stale: false };
  // First bind without any previous page. Let the actual live controls establish focus.
  draw(t);
  tell(t);
  return t;
}

function tell(t: Table) {
  const list = t.page!.controls, id = t.focus.peek(t.c.screen(), list);
  t.c.handFocus(list.find(p => p.id === id) ?? null);
  return id;
}

function move(t: Table) {
  const intent = keyIntent('ArrowRight', 'hand', false, t.c.bindings())!;
  expect(intent.kind).toBe('focus');
  takeIntent(t.c, t.focus, t.page!.controls, intent);
  return tell(t);
}

function draw(t: Table) {
  const { c, focus, lifts } = t;
  const screen = c.screen(), state = c.state()!, ui = c.ui(), layout = c.layout();
  const pct = c.store.textSizePct(), view = c.view(), flashing = c.flashing();
  const borrow = (id: string, moment: string) => loadedLayout(id, moment, layout.family, pct);
  const sibling = (m: string) => borrow(screen.id, m);
  const room = roomUnderBanner(screen.id, sibling(screen.moment!)!, screen.moment, c.banner(), sibling);
  const source = room.file;
  const file = bound(screen.id, source, state, ui, !c.fixed(), room.sibling, view, flashing);
  const carried = overRide(underBanner(screen.id, c.saveStands(), file, borrow)!);
  const first = borrow(LESSONS, HAND_MOMENTS.first), second = borrow(LESSONS, HAND_MOMENTS.second);
  const base = loadedLayout(LESSONS, HAND_MOMENTS.first, layout.family, handRoomPct());
  const options: ComposeOptions = { overScene: true, words, nameOf, deviceScale: c.window().deviceScale,
    scroll: {}, shut: c.shut, cut: p => COMMITTED.parts[p] !== undefined,
    well: (p, r) => wellOf(COMMITTED, p, r), iconWidth: (p, h) => iconWidth(COMMITTED, p, h) };
  const ring = () => focus.peek(c.screen(), t.page?.controls ?? []);
  const clear = () => !c.fixed() && !c.halted() && !c.holding() && !c.asking() && c.formRefused() === null
    && c.refused() === null && c.banner() === null && c.fading() === null && !!t.page;
  const stamp = () => JSON.stringify([c.screen(), c.state(), c.ui(), c.layout(), c.view(), c.flashing(),
    c.bindings(), c.store.textSizePct(), c.saveStands(), clear(), ring(), lifts.holds(key),
    t.page, source, first, second, base, carried, c.replay()?.inputs]);
  const original = stamp(), pristine = JSON.stringify([source, first, second, base]);
  const keyOf = (host: LayoutFile) => JSON.stringify([screen, false, layout, pct, options.scroll, c.saveStands(), host.elements]);
  const start = performance.now();
  const proposal = t.sconce.propose(carried, { core: c, room, state, facts: ui, view, flashing, options,
    command: () => ({ lastDevice: 'keys', focus, lifts, mixed: t.mixed, clear: clear() && !t.stale,
      page: t.page, frame: t.frame, controls: !t.stale && t.page ? t.page.controls : [] }) }, keyOf);
  const laid = proposal?.laid ?? carried;
  const ms = performance.now() - start;
  expect(stamp() === original).toBe(true);
  const content = proposal?.key ?? keyOf(laid);
  const seal = proposal?.seal ?? c.prepareHand(source, laid);
  // The game's ordinary cache check happens before kit acceptance and seal.
  const same = content === t.content && (seal ? t.frame?.current(source, t.page) : t.frame === null);
  const page = same ? t.page! : compose(laid, layout, options);
  const kit = page.items.flatMap(i => {
    const part = i.kind === 'text' ? i.icon?.piece : i.piece;
    return part ? [[part.part, lay(COMMITTED, part, i.rect).kind]] : [];
  });
  expect(kit.length).toBeGreaterThan(0);
  const frame = same ? t.frame : seal?.(page) ?? null;
  expect(JSON.stringify([source, first, second, base]) === pristine).toBe(true);
  t.page = page;
  t.frame = frame;
  t.content = content;
  focus.sees(screen);
  const id = focus.on(screen, page.controls);
  const on = page.controls.find(p => p.id === id && p.enabled && !p.unseen);
  const ordinary = () => compose(structuredClone(carried), layout, options);
  return { laid, carried, source, frame, page, base, on, content, ms, kit, ordinary, ring: ringOn(on, layout.pxPerUnit) };
}

function show(p: ReturnType<typeof draw>) {
  expect(p.frame?.current(p.source, p.page)).toBe(true);
  const drawn: Composed[] = [];
  p.frame!.submit(p.page, { visible: () => true, render(page) { drawn.push(page); return page; } });
  expect(drawn).toHaveLength(1);
  expect(drawn[0]).toBe(p.page);
}

it('The keyboard ring gives each choice and tool its own reading without moving the lessons or targets', () => {
  const t = earn(), { c } = t;
  const state = c.state()!, before = cost(c), faces = captureHandFaces(state);
  const first = draw(t), stops = first.page.controls.filter(p => p.enabled && p.id !== 'pause');
  const placements = targets(first.page), plates = platesOf(first.laid.elements).map(p => p.plate.box);
  const pages = new Set<string>();
  const ink = first.page.items.filter(lit);
  console.log('SCONCE rest', JSON.stringify({ layout: c.layout(), moment: c.ui().handMoment, faces,
    placements, plates, room: handRoom(first.laid), required: handRoom(first.base!), kit: first.kit,
    nodes: first.laid.elements.map(e => [e.name, e.box, e.part]),
    text: ink.map(i => [i.text, i.rect, i.sizePx, i.told, i.fit]) }));
  expect(stops).toHaveLength(7);
  expect(handRoom(first.laid)).toBeGreaterThanOrEqual(handRoom(first.base!)!);
  const cards = handCards(first.laid.elements);
  expect(cards).toHaveLength(3);
  for (const [i, face] of faces.entries()) {
    const row = cards[i], owner = stops[i];
    const lines = ink.filter(w => inside(w.rect, owner.drawn)).map(w => clean(w.text));
    expect(lines).toContain(nameOf(face.card.item!));
    expect(lines).toContain(words(face.kindKey));
    expect(lines).toContain(words('run.card.partner_evo'));
    for (const l of [face.effect, face.mount?.gains, face.mount?.benefit]) {
      if (l) expect(lines).toContain(clean(words(l.key, l.vars)));
    }
    for (const tag of face.badges) expect(row.children!.some(k => k.text_key === tag && !k.hidden)).toBe(true);
    expect(row.children!.flatMap(k => k.picture && !k.hidden ? [itemOf(k.picture)] : []))
      .toEqual([face.card.item, ...face.partners]);
    expect(row.children!.flatMap(k => k.children ?? []).filter(k => k.part === 'pips').map(k => k.state))
      .toEqual(Array.from({ length: settingNumber('rank_cap') }, (_, n) =>
        n + 1 === face.card.rank ? 'star filled' : n + 1 < face.card.rank ? 'diamond filled' : 'diamond empty'));
  }
  for (const [i, stop] of stops.entries()) {
    if (i) expect(move(t)).toBe(stop.id);
    const p = i ? draw(t) : first;
    expect(p.on?.id).toBe(stop.id);
    expect(p.ring).not.toBeNull();
    expect(targets(p.page)).toEqual(placements);
    const lessons = platesOf(p.laid.elements);
    expect(lessons.map(l => l.plate.box)).toEqual(plates);
    expect(lessons.flatMap(l => l.lines.map(k => k.text_key))).toEqual(pair);
    for (const k of pair) expect(p.page.items.filter(lit).filter(w => clean(w.text) === words(k))).toHaveLength(1);
    const strip = p.laid.elements.find(e => e.name === 'detail strip' && !e.hidden)!;
    expect(strip?.children?.[0].name).toBe('detail of ' + stop.name);
    const [x, y, width, height] = strip.box!;
    const reading = p.page.items.filter(lit).filter(w => inside(w.rect, { x, y, width, height }));
    const f = faces[i];
    const expected = f ? [f.rankWord, f.element, ...f.body.slice(1), f.mount?.stageWord, f.partner]
      .flatMap(l => l ? [clean(words(l.key, l.vars))] : []) : [words('run.card.help_' + stop.name.slice('tool '.length))];
    expect(reading.map(w => clean(w.text))).toEqual(expected);
    for (const w of reading) {
      expect(w.fit ?? 1).toBe(1);
      expect(w.clip).toBeUndefined();
      const measure = lineMeasure('ink_text', w.weight, w.tracking)!;
      for (const line of w.told ?? [w.text]) expect(measure(line, w.sizePx)).toBeLessThanOrEqual(w.rect.width + 0.01);
    }
    console.log('SCONCE focus', JSON.stringify([stop.id, p.ring, expected, p.ms]));
    show(p);
    expect(cost(c)).toBe(before);
    pages.add(p.content);
  }
  expect(pages.size).toBe(stops.length);
});

it('An invisible or interrupted reading cannot pay either lesson when the hand closes', () => {
  const t = earn(), { c } = t;
  const p = draw(t), charges = structuredClone(c.state()!.charges);
  expect(p.frame?.current(p.source, p.page)).toBe(true);
  p.frame!.submit(p.page, { visible: () => false, render: page => page });
  p.frame!.submit(p.page, { visible: () => true, render(page) { c.setControllerLost(true); return page; } });
  expect(p.frame!.current(p.source, p.page)).toBe(false);
  expect(c.act('run.ctrl.lost_resume')).toBe('screen');
  expect(c.act('pause')).not.toBe('none');
  c.step();
  expect(c.state()!.run.pause).not.toBeNull();
  expect(c.act('run.pause.resume')).toBe('input');
  c.step();
  const resumed = c.state()!.run.gateTick;
  until(c, () => {
    const { run } = c.state()!, hand = run.overlay;
    return c.screen().id === 'level_up' && !run.frozen && c.ui().handMoment?.name === 'rest'
      && hand?.kind === 'hand' && run.gateTick >= hand.inputFrom;
  });
  console.log('SCONCE resume', JSON.stringify({ resumed, inputFrom: c.state()!.run.overlay!.inputFrom,
    ready: c.state()!.run.gateTick }));
  expect(c.state()!.charges).toEqual(charges);
  expect(c.act('card:0')).toBe('input');
  until(c, () => c.state()!.run.overlay?.kind !== 'hand');
  expect(seen(c)).toEqual([]);
});

it('A pending window change invalidates the submitted geometry even before a new page is available', () => {
  const t = earn(), p = draw(t), { c } = t, win = c.window();
  const charges = structuredClone(c.state()!.charges);
  expect(p.frame?.current(p.source, p.page)).toBe(true);
  c.setWindow({ ...win, name: null, width: win.width - 1 });
  console.log('SCONCE pending resize', win.width, win.width - 1);
  expect(p.frame!.current(p.source, p.page)).toBe(false);
  p.frame!.submit(p.page, { visible: () => true, render: page => page });
  expect(seen(c)).toEqual([]);
  expect(c.state()!.charges).toEqual(charges);
});

it('Enter keeps the original visible targets through refresh and chooses its landing exactly once at lift', () => {
  const t = earn(), { c, focus, lifts } = t;
  const open = c.state()!.run.overlay!;
  if (open.kind !== 'hand') throw new Error('No earned choice');
  const handKey = () => {
    const s = c.screen(), h = c.state()!.run.overlay;
    return s.id + '/' + s.moment + '/' + (h?.kind === 'hand' ? h.handNo : '');
  };
  const faces = captureHandFaces(c.state()!);
  const slot = Math.max(0, faces.findIndex(face => !!face.mount));
  const chosen = faces[slot], charges = structuredClone(c.state()!.charges);
  let hot = draw(t);
  show(hot);
  for (let i = 0; i < slot; i++) { move(t); hot = draw(t); show(hot); }
  expect(keyIntent(key, 'hand', false, c.bindings())?.kind).toBe('confirm');
  const before = cost(c);
  const landing = draw(t);
  expect(targets(landing.page)).toEqual(targets(hot.page));
  expect(landing.on?.id).toBe('card:' + slot);
  c.handFocus(landing.on!);
  expect(c.ui().handFocus).toEqual({ card: slot });
  expect(landing.page).toBe(hot.page);
  expect(t.sconce.land(key, landing.on!.id, t.page, t.frame)).toBe(landing.on!.id);
  lifts.press(key, landing.on!.id, handKey());
  const down = draw(t);
  show(down);
  expect(lifts.holds(key)).toBe(true);
  expect(move(t)).not.toBe(landing.on!.id);
  c.step();
  tell(t);
  const release = draw(t);
  expect(release.page).not.toBe(down.page);
  expect(release.on?.id).not.toBe(landing.on!.id);
  show(release);
  expect(cost(c)).toBe(before);
  expect(lifts.holds(key)).toBe(true);
  const id = lifts.lift(key, handKey());
  t.sconce.clear();
  expect(id).toBe(landing.on!.id);
  expect(c.pressed()).toBe(true);
  const target = release.page.controls.find(p => p.id === id && p.enabled && !p.unseen)!;
  c.handFocus(target);
  expect(c.ui().handFocus).toEqual({ card: slot });
  lifts.clear();
  focus.press(c.screen(), target.id);
  expect(c.act(target.id)).toBe('input');
  expect(lifts.lift(key, handKey())).toBeNull();
  until(c, () => c.state()!.run.overlay !== open);
  const picks = c.replay()!.inputs.filter(i => i.type === 'pick');
  console.log('SCONCE confirm', JSON.stringify({ slot, chosen, picks, lessons: seen(c),
    before: targets(hot.page), down: targets(down.page), release: targets(release.page),
    ordinary: down.laid === down.carried, current: hot.frame?.current(hot.source, hot.page) }));
  expect(picks).toHaveLength(1);
  expect(picks[0]).toMatchObject({ position: slot });
  expect(c.state()!.charges).toEqual(charges);
  if (chosen.mount) expect(c.state()!.build.mutation[chosen.mount.element]).toBe(chosen.mount.stage);
  expect(seen(c)).toEqual(pair);
  const stationary = [down, release].map(p => targets(p.page));
  expect(stationary, 'Keep all visible choices and tool landings fixed until Enter lifts')
    .toEqual([targets(hot.page), targets(hot.page)]);
  for (const p of [down, release]) expect(platesOf(p.laid.elements).flatMap(l => l.lines.map(k => k.text_key))).toEqual(pair);
});

function opening(c: Core) {
  const s = c.screen(), h = c.state()!.run.overlay;
  return s.id + '/' + s.moment + '/' + (h?.kind === 'hand' ? h.handNo : '');
}

function stock(t: Table) {
  const p = draw(t);
  expect(p.laid).toBe(p.carried);
  const independent = p.ordinary();
  expect(p.page.controls).toEqual(independent.controls);
  expect(p.page.items).toEqual(independent.items);
  console.log('SCONCE stock', p.page.controls.map(c => c.id).join(','));
}

it('A secondary quick binding keeps the real ring but releases its numbered card', () => {
  const cap = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].find(k => !Object.values(ownKeys()).flat().includes(k))!;
  const t = earn(cap), { c, lifts, focus } = t, code = capCode(cap)!;
  const p = draw(t), charge = structuredClone(c.state()!.charges);
  show(p);
  const intent = keyIntent(code, 'hand', false, c.bindings());
  expect(intent).toMatchObject({ kind: 'quick', position: 1 });
  const row = p.page.controls.find(k => k.id === 'card:1' && k.enabled && !k.unseen)!;
  expect(row.id).not.toBe(p.on?.id);
  c.handFocus(row);
  expect(c.ui().handFocus).toEqual({ card: 1 });
  expect(tell(t)).toBe(p.on?.id);
  expect(t.sconce.land(code, row.id, t.page, t.frame)).toBe(row.id);
  lifts.press(code, row.id, opening(c));
  c.step();
  tell(t);
  const held = draw(t);
  expect(targets(held.page)).toEqual(targets(p.page));
  expect(held.ring).toEqual(p.ring);
  show(held);
  const chosen = lifts.lift(code, opening(c));
  console.log('SCONCE quick', code, chosen, held.on?.id, held.ms);
  t.sconce.clear();
  expect(chosen).toBe(row.id);
  expect(c.pressed()).toBe(true);
  const on = held.page.controls.find(k => k.id === chosen && k.enabled && !k.unseen)!;
  c.handFocus(on);
  focus.press(c.screen(), on.id);
  expect(c.act(on.id)).toBe('input');
  until(c, () => c.state()!.run.overlay?.kind !== 'hand');
  expect(c.replay()!.inputs.filter(i => i.type === 'pick').map(i => i.position)).toEqual([1]);
  expect(c.state()!.charges).toEqual(charge);
  expect(seen(c)).toEqual(pair);
});

it('A fresh bind or a copy of a picture cannot stand in for the submitted landing', () => {
  const t = earn(), before = cost(t.c);
  const p = draw(t), id = p.on!.id;
  expect(t.sconce.land(key, id, t.page, t.frame)).toBeNull();
  const q = draw(t);
  show(q);
  expect(t.sconce.land(key, id, structuredClone(q.page), t.frame)).toBeNull();
  const r = draw(t);
  r.frame!.submit(r.page, { visible: () => true, render: page => structuredClone(page) });
  expect(t.sconce.land(key, id, t.page, t.frame)).toBeNull();
  t.lifts.press(key, id, opening(t.c));
  stock(t);
  expect(cost(t.c)).toBe(before);
});

it('A changed hit box or unseen control revokes the landing instead of carrying a stale choice', () => {
  const t = earn(), before = cost(t.c);
  const p = draw(t);
  show(p);
  p.on!.unseen = true;
  expect(t.sconce.land(key, p.on!.id, t.page, t.frame)).toBeNull();
  t.page = null;
  t.frame = null;
  t.content = '';
  draw(t);
  tell(t);
  const q = draw(t);
  show(q);
  expect(t.sconce.land(key, q.on!.id, t.page, t.frame)).toBe(q.on!.id);
  t.lifts.press(key, q.on!.id, opening(t.c));
  q.on!.hit.x += 1;
  stock(t);
  expect(cost(t.c)).toBe(before);
});

it('Simultaneous keys and controller buttons cannot promote a pending stock page', () => {
  const t = earn(), before = cost(t.c);
  for (const other of ['Space', PAD_SOURCES[0]]) {
    const p = draw(t);
    show(p);
    expect(t.sconce.land(key, p.on!.id, t.page, t.frame)).toBe(p.on!.id);
    t.lifts.press(key, p.on!.id, opening(t.c));
    t.lifts.press(other, p.on!.id, opening(t.c));
    stock(t);
    t.lifts.drop(other);
    stock(t);
    t.lifts.clear();
    t.sconce.clear();
    expect(cost(t.c)).toBe(before);
  }
});

it('Contact conflict and a stale page require a new visible keyboard landing', () => {
  const t = earn(), before = cost(t.c);
  for (const flag of ['mixed', 'stale'] as const) {
    const p = draw(t);
    show(p);
    expect(t.sconce.land(key, p.on!.id, t.page, t.frame)).toBe(p.on!.id);
    t.lifts.press(key, p.on!.id, opening(t.c));
    t[flag] = true;
    stock(t);
    t[flag] = false;
    stock(t);
    t.lifts.clear();
    t.sconce.clear();
  }
  const q = draw(t);
  show(q);
  t.sconce.clear();
  expect(t.sconce.land(key, q.on!.id, t.page, t.frame)).toBeNull();
  expect(cost(t.c)).toBe(before);
});

it('Banish keeps its ordinary pick page and cancellation cannot resurrect the old landing', () => {
  const t = earn(), { c } = t, before = cost(c);
  const p = draw(t);
  show(p);
  expect(c.act('run.card.tool_banish')).toBe('screen');
  expect(c.ui().handMode).toBe('banish');
  const b = draw(t);
  console.log('SCONCE banish', c.screen().moment);
  expect(b.laid).toBe(b.carried);
  expect(c.act(BACK)).toBe('screen');
  expect(c.ui().handMode).toBe('pick');
  expect(t.sconce.land(key, p.on!.id, p.page, p.frame)).toBeNull();
  expect(cost(c)).toBe(before);
});
