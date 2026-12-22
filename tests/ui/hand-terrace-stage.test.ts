// Live core and carried forms. Model pointer landings and a synchronous surface;
// no DOM, painter, texture fetch or substitute lesson state.
import './fit/limit-loop';
import { beforeAll, expect, it } from 'vitest';
import { createCore, releaseHand, type Core } from '../../src/app/core';
import type { HandFrame } from '../../src/app/hand-submit';
import { terrace, terraceTouch } from '../../src/app/hand-terrace';
import { TapWatch } from '../../src/app/inputs/tap';
import { playerStick } from '../../src/app/inputs/touch';
import { settingNumber } from '../../src/data/index';
import { cardTold, toolTold, type ToolTold } from '../../src/sim/cards/told';
import { iconWidth } from '../../src/ui/beside';
import { firstHandLesson, handRoom } from '../../src/ui/binders/first-hand-lesson';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { REASON } from '../../src/ui/binders/hand-detail';
import { handCards } from '../../src/ui/binders/hand-parts';
import { FIRST_CARD, CARD_TOOLS, HAND_MOMENTS, platesOf } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { bodyLines, partnerLine } from '../../src/ui/card-lines';
import { compose, type Composed, type ComposeOptions } from '../../src/ui/compose';
import { COMMITTED, wellOf } from '../../src/ui/kit-register';
import { loadedLayout, loadLayout, type LayoutElement } from '../../src/ui/layouts';
import { needOf, saidBy, widths } from '../../src/ui/own-words';
import { blockRect, type Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { SEED, handLimit, toHand, windowOf } from '../app/helpers';

const pair = [FIRST_CARD, CARD_TOOLS];
const lesson = (pct: number) => loadedLayout('teach_captions', HAND_MOMENTS.first, 'ipad', pct)!;
const long = () => settingNumber('level_up_long_press_s');
const clean = (s: string) => s.replace(/\s+/g, ' ').trim();
const ink = (p: Composed) => p.items.flatMap(i =>
  i.kind === 'text' && i.alpha > 0 && i.color.alpha > 0 && i.sizePx > 0 ? [clean(i.text)] : []);
const targets = (p: Composed) => p.controls.map(({ id, name, enabled, drawn, hit, unseen }) =>
  ({ id, name, enabled, drawn, hit, unseen }));
const seen = (c: Core) => c.ui().lessonsSeen?.filter(k => pair.includes(k));

beforeAll(async () => {
  await widths();
  for (const pct of [100, 125]) {
    await loadLayout('level_up', 'hand_standard', 'ipad', pct);
    await loadLayout('teach_captions', HAND_MOMENTS.first, 'ipad', pct);
  }
});

function until(c: Core, stop: () => boolean) {
  for (let i = 0; !stop() && i < handLimit(); i++) c.step();
  expect(stop()).toBe(true);
}

type Command = ReturnType<Parameters<typeof terrace>[1]['command']>;
const primary = { pointerType: 'touch', pointerId: 1, isPrimary: true };
const commands = new WeakMap<Core, Command>();
function earn(pct: number) {
  const c = createCore({ seed: SEED, window: windowOf('ipad'), handMoment: true });
  c.setTextSize(pct);
  c.setRideDevice('touch');
  const touch = terraceTouch(c, primary, null, null, c.layout().safe);
  commands.set(c, { lastDevice: 'pointer', fingerLast: true, mixed: false, rest: null, taps: new TapWatch(), touch });
  toHand(c);
  until(c, () => c.ui().handMoment?.name === 'rest');
  expect(firstHandLesson(c.state()!, c.ui())?.keys).toEqual(pair);
  return c;
}

function carry(core: Core) {
  const state = core.state()!, facts = core.ui(), screen = core.screen(), lay = core.layout();
  const pct = core.store.textSizePct(), view = core.view(), flashing = core.flashing();
  const sibling = (m: string) => loadedLayout(screen.id, m, lay.family, pct);
  const room = roomUnderBanner(screen.id, sibling(screen.moment!)!, screen.moment, core.banner(), sibling);
  const original = bound(screen.id, room.file, state, facts, !core.fixed(), room.sibling, view, flashing);
  const options: ComposeOptions = { overScene: true, nameOf, words, deviceScale: core.window().deviceScale,
    scroll: {}, cut: p => COMMITTED.parts[p] !== undefined, well: (p, r) => wellOf(COMMITTED, p, r),
    iconWidth: (p, h) => iconWidth(COMMITTED, p, h), shut: core.shut };
  return { core, state, facts, screen, lay, pct, view, flashing, room, original, options };
}

interface Contact {
  rest: { pointer: number; id: string; enabled: boolean };
  taps: TapWatch;
}
interface Previous { page: Composed; receipt: HandFrame | null }

function draw(c: Core, contact: Contact | null = null, previous?: Previous, ready = true) {
  const f = carry(c);
  const given = () => JSON.stringify([f.state, f.facts, f.lay, f.room.file, f.original, f.view,
    lesson(100), lesson(f.pct), contact, previous?.page]);
  const before = given();
  const keyOf = (host: typeof f.original) => JSON.stringify([f.screen, false, f.lay, f.pct, f.options.scroll, c.saveStands(), host.elements]);
  const command = () => commands.get(c)!;
  if (contact) expect(command().rest).toBe(contact.rest);
  const tablet = terrace(f.original, { ...f, command, page: previous?.page ?? null, frame: previous?.receipt ?? null }, keyOf);
  const laid = tablet?.laid ?? f.original;
  expect(given() === before).toBe(true);
  const key = tablet?.key ?? keyOf(laid);
  const seal = tablet?.seal ?? c.prepareHand(f.room.file, laid);
  const page = compose(laid, f.lay, f.options);
  const receipt = ready && seal ? seal(page) : null;
  return { f, laid, page, key, receipt };
}
type Draw = ReturnType<typeof draw>;
type Point = Pick<Rect, 'x' | 'y'>;

function down(d: Draw, id: string) {
  const { core, screen, lay } = d.f;
  const find = (page: Composed) => (p: Point) => {
    const under = [...page.controls].reverse().filter(t => !t.unseen && p.x >= t.hit.x && p.y >= t.hit.y
      && p.x < t.hit.x + t.hit.width && p.y < t.hit.y + t.hit.height);
    return under.find(t => t.enabled) ?? under[0] ?? null;
  };
  const box = d.page.controls.find(t => t.id === id)!.hit;
  const at = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  const on = find(d.page)(at)!;
  expect(on.id).toBe(id);
  d.receipt?.submit(d.page, { visible: () => true, render: page => page });
  const command = commands.get(core)!;
  command.touch = terraceTouch(core, primary, d.page, d.receipt, at);
  expect(core.handRest(on)).toBe(true);
  const taps = new TapWatch(), pointer = 1, rest = { pointer, id, enabled: on.enabled };
  command.rest = rest;
  command.taps = taps;
  taps.begin({ pointer, id, ...at, screen: screen.id + '/' + screen.moment, along: undefined });
  const stick = playerStick(k => core.store.setting(k));
  stick.fit(lay.scale * core.window().deviceScale);
  const move = (p: Point) => taps.stays(pointer, p.x, p.y, (x, y) => stick.rests(x, y));
  function lift(now: Draw, seconds: number, end: Point | null = at) {
    command.rest = null;
    if (end) move(end);
    return releaseHand(core, taps, rest, pointer, end !== null, seconds, find(now.page), end);
  }
  return { rest, taps, move, lift, at };
}

const separate = (a: Rect, b: Rect) => a.x + a.width <= b.x || b.x + b.width <= a.x
  || a.y + a.height <= b.y || b.y + b.height <= a.y;

function check(d: Draw, first: Draw, id?: string) {
  const { f, page, laid } = d;
  const visible = ink(page), owed = pair.map(k => clean(words(k)));
  expect(visible.filter(t => owed.includes(t)), 'owed visible words at ' + f.pct).toEqual(owed);
  const plates = platesOf(laid.elements).filter(p => !p.plate.hidden);
  expect(plates.map(p => p.lines[0]!.text_key)).toEqual(pair);
  const cards = handCards(laid.elements);
  expect(cards).toHaveLength(3);
  expect(targets(page)).toEqual(targets(first.page));
  expect(targets(page)).toEqual(targets(compose(f.original, f.lay, f.options)));
  const active = (e: LayoutElement) => !e.hidden && e.opacity !== 0 && !!e.box;
  const details = laid.elements.filter(e => active(e) && e.role === 'read' && e.name.startsWith('detail '));
  expect(details).toHaveLength(id ? 1 : 0);
  const area = (e: LayoutElement) => {
    const [x, y, width, height] = e.box!;
    return blockRect(f.lay, { x, y, width, height });
  };
  const top = Math.min(...cards.map(card => card.box![1]! + Math.min(0,
    ...card.children!.filter(active).map(k => k.box![1]!))));
  for (const [i, p] of plates.entries()) {
    const b = p.plate.box!;
    expect(b).toEqual(platesOf(first.laid.elements)[i]!.plate.box);
    expect(needOf(p.lines[0]!, laid)?.lines).toBe(1);
    expect(top - b[1]! - b[3]!).toBeGreaterThanOrEqual(handRoom(lesson(100))!);
    for (const t of page.controls) for (const r of [t.drawn, t.hit, ...t.over.map(k => k.rect)]) {
      expect(separate(area(p.plate), r)).toBe(true);
    }
    for (const sheet of details) expect(separate(area(p.plate), area(sheet))).toBe(true);
  }
  const base = (e: LayoutElement) => e.part !== 'plate.lesson' && !details.includes(e);
  expect(laid.elements.filter(base)).toEqual(first.laid.elements.filter(base));
  if (!id) return;
  const sheet = details[0]!;
  const text = sheet.children!.filter(k => !k.hidden).map(saidBy).map(clean).filter(Boolean);
  for (const line of text) expect(visible).toContain(line);
  const h = f.state.run.overlay!, reading = f.facts.handDetail!;
  if (h.kind !== 'hand') throw new Error('hand closed while reading');
  for (const t of page.controls.filter(t => t.id !== id || !('card' in reading))) {
    for (const r of [t.drawn, t.hit, ...t.over.map(k => k.rect)]) expect(separate(area(sheet), r)).toBe(true);
  }
  if ('card' in reading) {
    expect(id).toBe('card:' + reading.card);
    const card = h.cards[reading.card]!;
    if (card.item) expect(text).toContain(clean(nameOf(card.item)));
    const lines = bodyLines(card.kind, card.item, card.rank, f.state.meta.level.land);
    const partner = partnerLine(card.kind, card.item);
    for (const l of [...lines, ...(partner ? [partner] : [])]) expect(text).toContain(clean(words(l.key, l.vars)));
    const mount = cardTold(f.state, card).mount;
    if (mount) for (const key of ['name', 'line']) expect(text).toContain(clean(words('card.mutation.' + mount.id + '.' + key)));
  } else {
    const tool = reading.tool.slice('tool '.length) as keyof ToolTold;
    expect(id).toBe('run.card.tool_' + tool);
    expect(text).toContain(clean(words('run.card.help_' + tool)));
    const why = REASON[toolTold(f.state, h)[tool]](tool);
    if (why) expect(text).toContain(clean(words(why)));
  }
}

function cycle(pct: number) {
  const c = earn(pct), first = draw(c);
  check(first, first);
  const still = () => JSON.stringify([c.state()!.run.overlay, c.state()!.charges, c.ui().handMode]);
  const before = still();
  const edge = { x: first.f.lay.safe.x, y: first.f.lay.safe.y };
  for (const id of ['card:0', 'card:1', 'card:2', 'run.card.tool_reroll', 'run.card.tool_hold',
    'run.card.tool_banish', 'run.card.tool_skip']) {
    const landing = draw(c), finger = down(landing, id);
    const pressed = draw(c, finger, landing);
    check(pressed, first);
    c.handRested(long());
    const held = draw(c, finger, pressed);
    check(held, first, id);
    expect(held.key).not.toBe(pressed.key);
    expect(finger.lift(held, long())).toBeNull();
    expect(c.ui().handDetail).toBeNull();
    expect(still()).toBe(before);
    check(draw(c), first);
  }
  for (const end of [null, edge]) {
    const landing = draw(c), finger = down(landing, 'card:1');
    c.handRested(long());
    const held = draw(c, finger, landing);
    if (end) expect(finger.move(end)).toBe(false);
    const next = draw(c, finger, held);
    check(next, first, 'card:1');
    expect(finger.lift(next, long(), end)).toBeNull();
    expect(still()).toBe(before);
    check(draw(c), first);
  }
  const landing = draw(c), finger = down(landing, 'card:2');
  c.handRested(long());
  const held = draw(c, finger, landing);
  check(held, first, 'card:2');
  let renders = 0;
  held.receipt!.submit(held.page, { visible: () => true, render(p) { renders++; return p; } });
  expect(renders).toBe(1);
  expect(finger.lift(held, long())).toBeNull();
  expect(still()).toBe(before);
  expect(seen(c)).toEqual([]);
  const restored = draw(c);
  check(restored, first);
  const again = down(restored, 'card:2');
  expect(again.at).toEqual(finger.at);
  const tap = again.lift(draw(c, again, restored), 0)!;
  expect(tap.id).toBe('card:2');
  expect(c.act(tap.id, tap.along)).toBe('input');
  until(c, () => c.state()!.run.overlay?.kind !== 'hand');
  expect(seen(c)).toEqual(pair);
}

it('shows the two complete lessons through a tablet read at normal text', () => {
  cycle(100);
});

it('shows the two complete lessons through a tablet read at larger text', () => {
  cycle(125);
});

function close(c: Core) {
  expect(seen(c)).toEqual([]);
  expect(c.act('card:0')).toBe('input');
  until(c, () => c.state()!.run.overlay?.kind !== 'hand');
  return seen(c);
}

it('keeps the full benefit and name of both alternatives beside each open sheet', () => {
  for (const pct of [100, 125]) {
    const core = earn(pct);
    const hand = core.state()!.run.overlay!;
    if (hand.kind !== 'hand') throw new Error('not a hand');
    for (const [i] of hand.cards.entries()) {
      const start = draw(core), held = down(start, 'card:' + i);
      core.handRested(long());
      const read = draw(core, held, start);
      const alternatives = hand.cards.flatMap((card, j) => j === i ? [] : [{ j, card }]);
      expect(alternatives).toHaveLength(2);
      for (const { j, card } of alternatives) {
        const owner = read.page.controls.find(t => t.id === 'card:' + j)!;
        const text = read.page.items.flatMap(item => item.kind === 'text' && item.alpha > 0 && item.color.alpha > 0
          && !separate(item.rect, owner.drawn) ? [clean(item.text)] : []);
        if (card.item) expect(text).toContain(clean(nameOf(card.item)));
        const partner = partnerLine(card.kind, card.item);
        for (const line of [...bodyLines(card.kind, card.item, card.rank, core.state()!.meta.level.land),
          ...(partner ? [partner] : [])]) expect(text).toContain(clean(words(line.key, line.vars)));
      }
      expect(held.lift(read, long())).toBeNull();
      expect(read.receipt!.current(read.f.room.file, read.page)).toBe(false);
    }
  }
});

it('refuses a stock landing even when the lesson still says touch', () => {
  const core = earn(100), command = commands.get(core)!;
  const charges = structuredClone(core.state()!.charges);
  expect(core.ui().lesson?.device).toBe('touch');
  const paired = draw(core);
  const at = paired.page.controls.find(t => t.id === 'card:0')!.hit;
  expect(terraceTouch(core, primary, paired.page, paired.receipt, at)).toBeNull();
  paired.receipt!.submit(paired.page, { visible: () => true, render: p => p });
  expect(terraceTouch(core, { ...primary, isPrimary: false }, paired.page, paired.receipt, at)).toBeNull();
  expect(terraceTouch(core, { ...primary, pointerType: 'mouse' }, paired.page, paired.receipt, at)).toBeNull();
  for (const lastDevice of ['keys', 'pad'] as const) {
    command.lastDevice = lastDevice;
    const stock = draw(core);
    expect(stock.laid).toBe(stock.f.original);
  }
  command.lastDevice = 'pointer';
  command.mixed = true;
  const mixed = draw(core);
  expect(mixed.laid).toBe(mixed.f.original);
  command.mixed = false;
  command.fingerLast = false;
  const mouse = draw(core);
  expect(mouse.laid).toBe(mouse.f.original);
  const press = down(mouse, 'card:0');
  command.fingerLast = true;
  expect(command.touch).toBeNull();
  core.handRested(long());
  const during = draw(core, press, mouse);
  expect(during.laid).toBe(during.f.original);
  expect(targets(during.page)).toEqual(targets(mouse.page));
  expect(press.lift(during, long())).toBeNull();
  const after = draw(core);
  expect(after.laid).toBe(after.f.original);
  expect(targets(after.page)).toEqual(targets(mouse.page));
  expect(core.state()!.charges).toEqual(charges);
});

it('keeps the original host for wrong room facts focus or competing contact', () => {
  const core = earn(125), command = commands.get(core)!;
  const f = carry(core);
  const active = { ...f, command: () => command, page: null, frame: null };
  const refuse = (input: Parameters<typeof terrace>[1], host = f.original) => {
    const snapshot = JSON.stringify([input.state, input.facts, host, input.room.file, command]);
    expect(terrace(host, input, () => 'not drawn')).toBeNull();
    expect(JSON.stringify([input.state, input.facts, host, input.room.file, command])).toBe(snapshot);
  };
  refuse({ ...active, facts: { ...f.facts } });
  refuse({ ...active, state: null });
  refuse({ ...active, room: { ...f.room, file: structuredClone(f.room.file) } });
  refuse({ ...active, room: { ...f.room, sibling: () => null } });
  const duplicate = structuredClone(f.original);
  duplicate.elements.push(platesOf(duplicate.elements)[0]!.plate);
  refuse(active, duplicate);
  const other = structuredClone(f.original);
  other.elements.reverse();
  refuse(active, other);
  const page = draw(core), press = down(page, 'card:0');
  const contact = { ...active, page: page.page, frame: page.receipt };
  const own = press.taps.waiting(press.rest.pointer)!;
  press.taps.begin({ ...own, pointer: own.pointer + 1 });
  refuse(contact);
  press.taps.begin(own);
  refuse({ ...contact, page: structuredClone(page.page) });
  expect(press.lift(page, long(), null)).toBeNull();
  core.handFocus(page.page.controls.find(t => t.id === 'card:1')!);
  refuse(active);
  core.handFocus(null);
  const charges = structuredClone(core.state()!.charges);
  expect(core.act('run.card.tool_banish')).toBe('screen');
  expect(core.ui().handMode).toBe('banish');
  refuse(active);
  expect(core.state()!.charges).toEqual(charges);
});

it('renders every submit but credits neither word on hidden interrupted or replaced pictures', () => {
  const c = earn(125);
  expect(draw(c, null, undefined, false).receipt).toBeNull();
  let count = 0;
  const render = (p: Composed) => { count++; return p; };
  const visible = () => true;
  const interrupted = draw(c);
  expect(() => interrupted.receipt!.submit(interrupted.page, { visible, render() {
    count++; throw new Error('display interrupted');
  } })).toThrow('display interrupted');
  interrupted.receipt!.submit(interrupted.page, { visible, render });
  expect(count).toBe(2);
  for (const before of [true, false]) {
    const d = draw(c);
    let displayed = before;
    d.receipt!.submit(d.page, { visible: () => displayed, render(p) { displayed = !before; return render(p); } });
    d.receipt!.submit(d.page, { visible, render });
    expect(d.receipt!.current(d.f.room.file, d.page)).toBe(false);
  }
  const different = draw(c);
  different.receipt!.submit(different.page, { visible, render: p => structuredClone(render(p)) });
  different.receipt!.submit(different.page, { visible, render });
  expect(count).toBe(8);
  for (const key of pair) {
    const d = draw(c);
    const line = d.page.items.find(i => i.kind === 'text' && clean(i.text) === clean(words(key)))!;
    d.receipt!.submit(d.page, { visible, render(p) { line.alpha = 0; return render(p); } });
    expect(d.receipt!.current(d.f.room.file, d.page)).toBe(false);
  }
  const mixed = draw(c);
  mixed.receipt!.submit(mixed.page, { visible, render(p) { commands.get(c)!.mixed = true; return render(p); } });
  commands.get(c)!.mixed = false;
  expect(close(c)).toEqual([]);
});

it('accepts the same visible picture only after the kit gate and defers the pair to closure', () => {
  const c = earn(100), d = draw(c);
  let renders = 0;
  const checks: number[] = [];
  const surface = { visible: () => { checks.push(renders); return true; }, render: (p: Composed) => { renders++; return p; } };
  expect(d.receipt!.current(d.f.room.file, d.page)).toBe(true);
  d.receipt!.submit(d.page, surface);
  expect(checks).toEqual([0, 1]);
  expect(d.receipt!.current(d.f.room.file, d.page)).toBe(true);
  d.receipt!.submit(d.page, surface);
  expect(renders).toBe(2);
  expect(close(c)).toEqual(pair);
});

it('refuses stale frames during a resize and a controller interruption without charging', () => {
  const c = earn(125), old = draw(c);
  const win = c.window(), charges = structuredClone(c.state()!.charges);
  c.setWindow({ ...win, name: null, width: win.width * 2, height: win.height * 2 });
  expect(old.receipt!.current(old.f.room.file, old.page)).toBe(false);
  old.receipt!.submit(old.page, { visible: () => true, render: p => p });
  const pending = draw(c);
  expect(pending.laid).toBe(pending.f.original);
  expect(pending.receipt).toBeNull();
  until(c, () => c.window().width === win.width * 2);
  if (c.screen().id === 'pause') c.act('run.pause.resume');
  const calm = () => {
    const s = c.state()!, h = s.run.overlay;
    return h?.kind === 'hand' && s.run.gateTick >= h.inputFrom && !s.run.frozen && s.run.pause === null
      && c.ui().handMoment?.name === 'rest' && c.screen().id === 'level_up';
  };
  until(c, calm);
  const fresh = draw(c);
  check(fresh, fresh);
  fresh.receipt!.submit(fresh.page, { visible: () => true, render(p) { c.setControllerLost(true); return p; } });
  expect(c.ui().controllerLost).toBe(true);
  expect(c.act('run.ctrl.lost_resume')).toBe('screen');
  expect(c.act('pause')).not.toBe('none');
  c.step();
  expect(c.state()!.run.pause).not.toBeNull();
  expect(c.handRest(fresh.page.controls.find(t => t.id === 'card:1')!)).toBe(false);
  expect(c.act('run.pause.resume')).toBe('input');
  c.step();
  until(c, calm);
  expect(c.state()!.charges).toEqual(charges);
  expect(close(c)).toEqual([]);
});
