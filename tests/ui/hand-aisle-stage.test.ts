// 037:4–5. First earned hand; model pointer coordinates and a synchronous
// surface, not the browser, texture loading, or the painter.
import { beforeAll, expect, it } from 'vitest';
import { createCore, releaseHand, type Core } from '../../src/app/core';
import { TapWatch } from '../../src/app/inputs/tap';
import { playerStick } from '../../src/app/inputs/touch';
import { settingNumber } from '../../src/data/index';
import { cardTold, toolTold, type ToolTold } from '../../src/sim/cards/told';
import { iconWidth } from '../../src/ui/beside';
import { firstHandLesson, handRoom } from '../../src/ui/binders/first-hand-lesson';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { cove } from '../../src/ui/binders/g2/hand-cove';
import { REASON } from '../../src/ui/binders/hand-detail';
import { handCards } from '../../src/ui/binders/hand-parts';
import { CARD_TOOLS, FIRST_CARD, HAND_MOMENTS, platesOf } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { bodyLines, partnerLine } from '../../src/ui/card-lines';
import { compose, type Composed, type ComposeOptions } from '../../src/ui/compose';
import { COMMITTED, wellOf } from '../../src/ui/kit-register';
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
  const laid = cove(f, loadedLayout) ?? f.carried;
  expect(given() === before).toBe(true);
  const key = JSON.stringify([f.screen, false, f.lay, f.textPct, f.options.scroll, c.saveStands(), laid.elements]);
  const seal = c.prepareHand(f.file, laid);
  const page = compose(laid, f.lay, f.options);
  const receipt = ready && seal ? seal(page) : null;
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
