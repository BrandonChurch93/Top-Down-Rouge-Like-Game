// 037:4–5. First earned hand; model pointer coordinates and a synchronous
// surface, not the browser, texture loading, or the painter.
import './fit/limit-loop';
import { beforeAll, expect, it } from 'vitest';
import { createCore, releaseHand, type Core } from '../../src/app/core';
import { TapWatch } from '../../src/app/inputs/tap';
import { playerStick } from '../../src/app/inputs/touch';
import { settingNumber } from '../../src/data/index';
import { cardTold, toolTold, type ToolTold } from '../../src/sim/cards/told';
import { iconWidth } from '../../src/ui/beside';
import { firstHandLesson, handRoom } from '../../src/ui/binders/first-hand-lesson';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { aisle } from '../../src/ui/binders/g2/hand-aisle';
import { REASON } from '../../src/ui/binders/hand-detail';
import { handCards } from '../../src/ui/binders/hand-parts';
import { CARD_TOOLS, FIRST_CARD, HAND_MOMENTS, platesOf } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { bodyLines, partnerLine } from '../../src/ui/card-lines';
import { compose, type Composed, type ComposeOptions } from '../../src/ui/compose';
import { COMMITTED, wellOf } from '../../src/ui/kit-register';
import inputs from '../../src/ui/lay-hand.inputs.json';
import { loadLayout, loadedLayout, type LayoutElement } from '../../src/ui/layouts';
import { needOf, saidBy, widths } from '../../src/ui/own-words';
import { blockRect, type Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, SEED, toHand, windowOf } from '../app/helpers';

beforeAll(async () => {
  await widths();
  for (const pct of [100, 125]) {
    await loadLayout('level_up', 'hand_standard', 'ipad', pct);
    await loadLayout('teach_captions', HAND_MOMENTS.first, 'ipad', pct);
  }
});

const keys = [FIRST_CARD, CARD_TOOLS];
const seen = (c: Core) => c.ui().lessonsSeen?.filter(k => keys.includes(k));
const instructions = (pct: number) => loadedLayout('teach_captions', HAND_MOMENTS.first, 'ipad', pct)!;
const long = () => settingNumber('level_up_long_press_s');
const clean = (s: string) => s.replace(/\s+/g, ' ').trim();
const lines = (page: Composed) => page.items.flatMap(i =>
  i.kind === 'text' && i.alpha > 0 && i.color.alpha > 0 ? [clean(i.text)] : []);
const separate = (a: Rect, b: Rect) => a.x + a.width <= b.x || b.x + b.width <= a.x
  || a.y + a.height <= b.y || b.y + b.height <= a.y;
const targets = (p: Composed) => p.controls.map(({ id, name, hit, drawn, enabled, unseen }) =>
  ({ id, name, hit, drawn, enabled, unseen }));

function until(c: Core, done: () => boolean) {
  for (let i = 0; !done() && i < handLimit(); i++) c.step();
  expect(done()).toBe(true);
}

function open(pct: number) {
  const c = createCore({ seed: SEED, window: windowOf('ipad'), handMoment: true });
  c.setTextSize(pct);
  c.setRideDevice('touch');
  toHand(c);
  until(c, () => c.ui().handMoment?.name === 'rest');
  expect(firstHandLesson(c.state()!, c.ui())?.keys).toEqual(keys);
  return c;
}

function fresh(c: Core) {
  const screen = c.screen(), state = c.state()!, ui = c.ui(), lay = c.layout();
  const textPct = c.store.textSizePct();
  const sibling = (moment: string) => loadedLayout(screen.id, moment, lay.family, textPct);
  const room = roomUnderBanner(screen.id, sibling(screen.moment!)!, screen.moment, c.banner(), sibling);
  const view = c.view(), flashing = c.flashing();
  const carried = bound(screen.id, room.file, state, ui, !c.fixed(), room.sibling, view, flashing);
  const options: ComposeOptions = { words, nameOf, overScene: true, deviceScale: c.window().deviceScale,
    scroll: {}, shut: c.shut, cut: p => COMMITTED.parts[p] !== undefined,
    well: (p, r) => wellOf(COMMITTED, p, r), iconWidth: (p, h) => iconWidth(COMMITTED, p, h) };
  return { c, screen, state, ui, textPct, lay, file: room.file, carried, options, view, flashing,
    sibling: room.sibling, by: 'finger' as const, clear: !c.fixed() && !c.holding() && !c.halted()
      && !c.asking() && c.refused() === null && c.formRefused() === null && c.banner() === null
      && c.fading() === null && screen.id === 'level_up' };
}

function draw(c: Core, ready = true) {
  const f = fresh(c);
  const given = () => JSON.stringify([f.file, f.carried, f.state, f.ui, f.lay, f.view,
    instructions(f.textPct), instructions(100)]);
  const before = given();
  const pick = aisle(f, loadedLayout);
  const laid = pick?.laid ?? f.carried;
  expect(given() === before).toBe(true);
  const key = JSON.stringify([f.screen, false, f.lay, f.textPct, f.options.scroll, c.saveStands(), laid.elements]);
  const seal = c.prepareHand(f.file, laid);
  const page = compose(laid, f.lay, f.options);
  const accepted = ready && seal ? seal(page) : null;
  const receipt = accepted && pick ? pick.protect(page, accepted) : accepted;
  return { f, laid, key, page, receipt };
}

type Draw = ReturnType<typeof draw>;
type Point = Pick<Rect, 'x' | 'y'>;
function land(d: Draw, id: string) {
  const { c, screen, lay } = d.f;
  const hitAt = (page: Composed) => (p: Point) => {
    const list = [...page.controls].reverse().filter(t => !t.unseen && p.x >= t.hit.x && p.y >= t.hit.y
      && p.x < t.hit.x + t.hit.width && p.y < t.hit.y + t.hit.height);
    return list.find(t => t.enabled) ?? list[0] ?? null;
  };
  const box = d.page.controls.find(t => t.id === id)!.hit;
  const at = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  const target = hitAt(d.page)(at)!;
  expect(target.id).toBe(id);
  expect(c.handRest(target)).toBe(true);
  const taps = new TapWatch(), pointer = 1;
  taps.begin({ pointer, id, ...at, screen: screen.id + '/' + screen.moment, along: undefined });
  const held = { pointer, id, enabled: target.enabled };
  const stick = playerStick(k => c.store.setting(k));
  stick.fit(lay.scale * c.window().deviceScale);
  function finish(now: Draw, seconds: number, end: Point | null = at, who = pointer) {
    if (end) taps.stays(who, end.x, end.y, (x, y) => stick.rests(x, y));
    return releaseHand(c, taps, held, who, end !== null, seconds, hitAt(now.page), end);
  }
  return { at, finish, target };
}

function check(d: Draw, start: Draw) {
  const { laid, page, f } = d;
  const pair = platesOf(laid.elements).filter(p => !p.plate.hidden);
  expect(pair.map(p => p.lines[0]?.text_key)).toEqual(keys);
  expect(targets(page)).toEqual(targets(start.page));
  expect(targets(page)).toEqual(targets(compose(f.carried, f.lay, f.options)));
  const cards = handCards(laid.elements);
  expect(cards).toHaveLength(3);
  const blockers = (e: LayoutElement) => !e.hidden && e.opacity !== 0 && e.box;
  const top = Math.min(...cards.map(e => e.box![1]! + Math.min(0,
    ...e.children!.filter(blockers).map(k => k.box![1]!))));
  function area(e: LayoutElement) {
    const [x, y, width, height] = e.box!;
    return blockRect(f.lay, { x, y, width, height });
  }
  const details = laid.elements.filter(e => e.name.startsWith('detail ') && e.role === 'read' && blockers(e));
  for (const [i, p] of pair.entries()) {
    const key = keys[i]!;
    expect(lines(page).filter(t => t === clean(words(key)))).toEqual([clean(words(key))]);
    expect(needOf(p.lines[0]!, laid)?.lines).toBe(1);
    const box = p.plate.box!;
    expect(top - box[1]! - box[3]!).toBeGreaterThanOrEqual(handRoom(instructions(100))!);
    expect(box).toEqual(platesOf(start.laid.elements)[i]!.plate.box);
    for (const t of page.controls) {
      for (const r of [t.hit, t.drawn, ...t.over.map(k => k.rect)]) expect(separate(area(p.plate), r)).toBe(true);
    }
    for (const e of details) expect(separate(area(p.plate), area(e))).toBe(true);
  }
  const plain = (e: LayoutElement) => e.part !== 'plate.lesson' && !details.includes(e);
  expect(laid.elements.filter(plain)).toEqual(start.laid.elements.filter(plain));
  return { details, area };
}

function cycle(pct: number) {
  const c = open(pct), start = draw(c);
  check(start, start);
  const standing = () => JSON.stringify([c.state()!.run.overlay, c.state()!.charges, c.ui().handMode]);
  const before = standing();
  const h = c.state()!.run.overlay!;
  if (h.kind !== 'hand') throw new Error('not a live hand');
  const readings = [];
  for (const id of ['card:0', 'card:1', 'card:2', 'run.card.tool_reroll', 'run.card.tool_hold',
    'run.card.tool_banish', 'run.card.tool_skip']) {
    const contact = land(draw(c), id);
    c.handRested(long());
    const demand = c.ui().handDetail!;
    const d = draw(c);
    readings.push({ d, id, demand });
    expect(contact.finish(d, long(), contact.at, 2)).toBeNull();
    expect(c.ui().handDetail).toEqual(demand);
    expect(contact.finish(d, long())).toBeNull();
    expect(c.ui().handDetail).toBeNull();
    expect(standing()).toBe(before);
    check(draw(c), start);
  }
  const geometry = readings.map(({ d, id }) => [id, d.laid.elements.find(e =>
    e.name.startsWith('detail ') && e.role === 'read' && !e.hidden)?.box]);
  const missing = readings.filter(({ d }) => !lines(d.page).includes(clean(words(CARD_TOOLS))));
  expect(missing.map(r => r.id), CARD_TOOLS + ' absent while reading ' + JSON.stringify(geometry)).toEqual([]);
  for (const { d, id, demand } of readings) {
    const { details, area } = check(d, start);
    expect(details).toHaveLength(1);
    const sheet = details[0]!, text = sheet.children!.filter(k => !k.hidden).map(saidBy).map(clean).filter(Boolean);
    for (const s of text) expect(lines(d.page)).toContain(s);
    for (const t of d.page.controls.filter(t => t.id !== id || !('card' in demand))) {
      for (const r of [t.hit, t.drawn, ...t.over.map(k => k.rect)]) expect(separate(area(sheet), r)).toBe(true);
    }
    if ('card' in demand) {
      expect(id).toBe('card:' + demand.card);
      const card = h.cards[demand.card]!;
      if (card.item) expect(text).toContain(clean(nameOf(card.item)));
      const partner = partnerLine(card.kind, card.item);
      for (const line of [...bodyLines(card.kind, card.item, card.rank, c.state()!.meta.level.land), ...(partner ? [partner] : [])]) {
        expect(text).toContain(clean(words(line.key, line.vars)));
      }
      const m = cardTold(c.state()!, card).mount;
      if (m) for (const k of ['name', 'line']) expect(text).toContain(clean(words('card.mutation.' + m.id + '.' + k)));
    } else {
      const tool = demand.tool.slice('tool '.length) as keyof ToolTold;
      expect(id).toBe('run.card.tool_' + tool);
      expect(text).toContain(clean(words('run.card.help_' + tool)));
      const why = REASON[toolTold(c.state()!, h)[tool]](tool);
      if (why) expect(text).toContain(clean(words(why)));
    }
  }
  for (const end of [null, { x: start.f.lay.safe.x, y: start.f.lay.safe.y }]) {
    const contact = land(draw(c), 'card:1');
    c.handRested(long());
    const held = draw(c);
    check(held, start);
    expect(contact.finish(held, long(), end)).toBeNull();
    expect(standing()).toBe(before);
    check(draw(c), start);
  }
  const last = land(draw(c), 'card:2');
  c.handRested(long());
  const now = draw(c);
  check(now, start);
  expect(now.key).not.toBe(start.key);
  now.receipt!.submit(now.page, { visible: () => true, render: p => p });
  expect(last.finish(now, long())).toBeNull();
  expect(seen(c)).toEqual([]);
  expect(standing()).toBe(before);
  const restored = draw(c);
  check(restored, start);
  const again = land(restored, last.target.id);
  expect(again.at).toEqual(last.at);
  const tap = again.finish(draw(c), 0)!;
  expect(tap.id).toBe(last.target.id);
  expect(c.act(tap.id, tap.along)).toBe('input');
  until(c, () => c.state()!.run.overlay?.kind !== 'hand');
  expect(seen(c)).toEqual(keys);
}

it('Keeps both tablet lessons through every normal text read and the next tap', () => {
  cycle(100);
});

it('Keeps both tablet lessons through every larger text read and the next tap', () => {
  cycle(125);
});

function close(c: Core) {
  expect(seen(c)).toEqual([]);
  expect(c.act('card:0')).toBe('input');
  until(c, () => c.state()!.run.overlay?.kind !== 'hand');
  return seen(c);
}

it('Keeps a named tool explanation clear of the crest and accepts only its live read', () => {
  const c = open(125);
  const rest = draw(c);
  const hold = land(rest, 'run.card.tool_reroll');
  c.handRested(long());
  const read = draw(c);
  const { details, area } = check(read, rest);
  const sheet = details[0]!;
  expect(sheet.children!.some(k => k.text_key === 'menu.remap.reroll')).toBe(true);
  const box = area(sheet);
  const gap = read.f.lay.pxPerUnit * inputs.rule.rows_clear_pt;
  const pause = read.page.controls.find(t => t.role === 'pause' || t.id === 'pause')!;
  expect(box.y).toBeGreaterThanOrEqual(pause.drawn.y + pause.drawn.height + gap);
  for (const e of read.laid.elements.filter(k => !k.hidden && k.name.startsWith('title banner '))) {
    expect(box.x).toBeGreaterThanOrEqual(area(e).x + area(e).width + gap);
  }
  for (const p of platesOf(read.laid.elements)) expect(box.y + box.height + gap).toBeLessThanOrEqual(area(p.plate).y);
  expect(read.receipt!.current(read.f.file, read.page)).toBe(true);
  read.receipt!.submit(read.page, { visible: () => true, render: p => p });
  expect(hold.finish(read, long())).toBeNull();
  expect(close(c)).toEqual(keys);
});

it('Rejects a hidden or replaced page and never retries a failed submission', () => {
  const c = open(100);
  expect(draw(c, false).receipt).toBeNull();
  let draws = 0;
  const ok = { visible: () => true, render: (p: Composed) => { draws++; return p; } };
  const lost = draw(c);
  expect(() => lost.receipt!.submit(lost.page, { ...ok, render() {
    draws++;
    throw new Error('display interrupted');
  } })).toThrow('display interrupted');
  lost.receipt!.submit(lost.page, ok);
  const hidden = draw(c);
  hidden.receipt!.submit(hidden.page, { ...ok, visible: () => false });
  hidden.receipt!.submit(hidden.page, ok);
  const replaced = draw(c);
  replaced.receipt!.submit(replaced.page, { ...ok, render: p => structuredClone(ok.render(p)) });
  replaced.receipt!.submit(replaced.page, ok);
  expect(draws).toBe(3);
  expect(close(c)).toEqual([]);
});

it('Withholds the entire pair when one lesson is covered on the way to the display', () => {
  const c = open(125);
  for (const key of keys) {
    const d = draw(c);
    const line = d.page.items.find(i => i.kind === 'text' && clean(i.text) === clean(words(key)))!;
    if (line.kind !== 'text') throw new Error('missing lesson');
    d.receipt!.submit(d.page, { visible: () => true, render(p) {
      p.items.push({ kind: 'rect', rect: { ...line.rect }, fill: { ...line.color, alpha: 1 },
        stroke: null, strokeW: 0, radius: 0, alpha: 1 });
      return p;
    } });
    d.page.items.pop();
    d.receipt!.submit(d.page, { visible: () => true, render: p => p });
  }
  expect(close(c)).toEqual([]);
});

it('A released sheet and a relaid tablet cannot submit an earlier frame', () => {
  const c = open(125);
  const hold = land(draw(c), 'card:1');
  c.handRested(long());
  const sheet = draw(c);
  expect(hold.finish(sheet, long())).toBeNull();
  expect(sheet.receipt!.current(sheet.f.file, sheet.page)).toBe(false);
  const surface = { visible: () => true, render: (p: Composed) => p };
  sheet.receipt!.submit(sheet.page, surface);
  const stale = draw(c);
  const win = c.window();
  c.setWindow({ ...win, name: null, width: win.width * 2, height: win.height * 2 });
  expect(stale.receipt!.current(stale.f.file, stale.page)).toBe(false);
  stale.receipt!.submit(stale.page, surface);
  until(c, () => c.window().width === win.width * 2);
  if (c.screen().id === 'pause') c.act('run.pause.resume');
  until(c, () => {
    const state = c.state()!, h = state.run.overlay;
    return h?.kind === 'hand' && state.run.gateTick >= h.inputFrom && !state.run.frozen
      && state.run.pause === null && c.ui().handMoment?.name === 'rest' && c.screen().id === 'level_up';
  });
  const freshPage = draw(c);
  expect(freshPage.f.lay).not.toBe(stale.f.lay);
  check(freshPage, freshPage);
  expect(close(c)).toEqual([]);
});

it('Preserves a cancelled press through controller loss and pause without credit or cost', () => {
  const c = open(100);
  const charges = structuredClone(c.state()!.charges);
  const contact = land(draw(c), 'run.card.tool_banish');
  c.handRested(long());
  const held = draw(c);
  held.receipt!.submit(held.page, { visible: () => true, render(p) { c.setControllerLost(true); return p; } });
  expect(c.ui().controllerLost).toBe(true);
  expect(contact.finish(held, long(), null)).toBeNull();
  expect(c.act('run.ctrl.lost_resume')).toBe('screen');
  expect(c.act('pause')).not.toBe('none');
  c.step();
  expect(c.state()!.run.pause).not.toBeNull();
  expect(c.handRest(contact.target)).toBe(false);
  expect(c.act('run.pause.resume')).toBe('input');
  c.step();
  until(c, () => {
    const state = c.state()!, h = state.run.overlay;
    return h?.kind === 'hand' && state.run.gateTick >= h.inputFrom && c.ui().handMoment?.name === 'rest'
      && c.ui().handMode === 'pick' && state.run.pause === null && !state.run.frozen;
  });
  expect(c.state()!.charges).toEqual(charges);
  expect(close(c)).toEqual([]);
});

it('Leaves focus and Banish to the existing hand without promoting either input', () => {
  const c = open(100);
  const charges = structuredClone(c.state()!.charges);
  const held = draw(c);
  const card = held.page.controls.find(t => t.id === 'card:1')!;
  for (const mode of ['keys', 'controller'] as const) {
    c.setRideDevice(mode);
    c.handFocus(card);
    const f = fresh(c);
    const before = JSON.stringify([f.ui, f.carried]);
    expect(aisle({ ...f, by: mode === 'keys' ? 'keys' : 'pad' }, loadedLayout)).toBeNull();
    expect(aisle(f, loadedLayout)).toBeNull();
    expect(JSON.stringify([f.ui, f.carried])).toBe(before);
    c.handFocus(null);
  }
  c.setRideDevice('touch');
  expect(c.act('run.card.tool_banish')).toBe('screen');
  expect(c.ui().handMode).toBe('banish');
  expect(aisle(held.f, loadedLayout)).toBeNull();
  expect(c.state()!.charges).toEqual(charges);
  expect(seen(c)).toEqual([]);
});

it('Requires all held sources and refuses stale reordered or ambiguous hand content', () => {
  const c = open(125);
  const f = fresh(c);
  const before = JSON.stringify([f.state, f.ui, f.file, f.carried]);
  const fallback = (input: typeof f, held: typeof loadedLayout) => aisle(input, held)?.laid ?? input.carried;
  expect(fallback(f, () => null)).toBe(f.carried);
  expect(fallback(f, (id, m, family, pct) => pct === 100 ? null : loadedLayout(id, m, family, pct))).toBe(f.carried);
  expect(fallback({ ...f, clear: false }, loadedLayout)).toBe(f.carried);
  expect(fallback({ ...f, textPct: 150 }, loadedLayout)).toBe(f.carried);
  expect(fallback({ ...f, lay: { ...f.lay, family: 'computer' } }, loadedLayout)).toBe(f.carried);
  const carried = structuredClone(f.carried);
  carried.elements.reverse();
  expect(fallback({ ...f, carried }, loadedLayout)).toBe(carried);
  const duplicate = structuredClone(f.carried);
  duplicate.elements.push(platesOf(duplicate.elements)[0]!.plate);
  expect(fallback({ ...f, carried: duplicate }, loadedLayout)).toBe(duplicate);
  expect(JSON.stringify([f.state, f.ui, f.file, f.carried])).toBe(before);
  const down = land(draw(c), 'card:1');
  c.handRested(long());
  expect(fallback(f, loadedLayout)).toBe(f.carried);
  expect(down.finish(draw(c), long())).toBeNull();
  const old = draw(c);
  expect(c.act('run.card.tool_reroll')).toBe('input');
  c.step();
  expect(c.ui().handMoment?.name).toBe('swap');
  expect(aisle(f, loadedLayout)).toBeNull();
  old.receipt!.submit(old.page, { visible: () => true, render: p => p });
  until(c, () => {
    const state = c.state()!, h = state.run.overlay;
    return h?.kind === 'hand' && state.run.gateTick >= h.inputFrom && c.ui().handMoment?.name === 'rest';
  });
  expect(fallback(f, loadedLayout)).toBe(f.carried);
  expect(close(c)).toEqual([]);
});
