// Counted game steps and submitted composed pictures. No browser, movie or texture load.
import './fit/limit-loop';
import { beforeAll, expect, it } from 'vitest';
import { createCore, releaseHand, SETTINGS, type Core } from '../../src/app/core';
import { restData } from '../../src/app/hand-moment/data';
import { secondFinger } from '../../src/app/inputs/lists';
import { Thumbs } from '../../src/app/inputs/touch';
import { TapWatch } from '../../src/app/inputs/tap';
import { underBanner } from '../../src/app/leave-banner';
import { overRide } from '../../src/app/title-art';
import { xpNeed } from '../../src/sim/cards/xp';
import { settingNumber } from '../../src/data/index';
import styles from '../../src/data/ui/styles.json';
import { iconWidth } from '../../src/ui/beside';
import { firstHandLesson, handRoom, handRoomPct } from '../../src/ui/binders/first-hand-lesson';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { captureHandFaces } from '../../src/ui/binders/g2/hand-face';
import { gable } from '../../src/ui/binders/g2/hand-gable';
import { handCards } from '../../src/ui/binders/hand-parts';
import type { TransitDraw, TransitPage } from '../../src/ui/binders/g2/hand-transit';
import { CARD_TOOLS, FIRST, FIRST_CARD, HAND_MOMENTS, platesOf, screens } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { compose, type Composed } from '../../src/ui/compose';
import { formMoment, HAND_STANDARD } from '../../src/ui/flow';
import { COMMITTED, COMMITTED_FAULTS, rowOf, wellOf } from '../../src/ui/kit-register';
import inputs from '../../src/ui/lay-hand.inputs.json';
import { loadedLayout, loadLayout, type LayoutElement as E, type LayoutFile } from '../../src/ui/layouts';
import { lineMeasure, needOf, saidBy, widths } from '../../src/ui/own-words';
import { linesTold } from '../../src/ui/line-break';
import { itemOf } from '../../src/ui/item-art';
import { capsOf } from '../../src/ui/strip-words';
import { sizeAt } from '../../src/ui/text-size';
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
function choose(original: LayoutFile, draw: TransitDraw) {
  return gable(original, draw);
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
  if (offer.refusal) console.log('GABLE refusal', JSON.stringify([offer.refusal, facts.handDetail,
    original.elements.slice(0, 3).map(e => [e.name, e.role, e.state, e.dim, e.box])]));
  expect(offer.refusal).toBeUndefined();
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
  const pauses = laid.elements.filter(e => e.role === 'pause'), shades = laid.elements.filter(e => e.dim === 'play');
  expect(pauses).toHaveLength(1);
  expect(shades).toHaveLength(1);
  expect([laid.elements[0], ...pauses, ...shades]).toEqual(original.elements.slice(0, 3));
  expect(laid.elements.indexOf(pauses[0]!)).toBe(1);
  expect(pauses[0]!.state).toBe('dimmed');
  expect(shades[0]!.bleed).toBe(true);
  expect(laid.elements.indexOf(shades[0]!)).toBeGreaterThan(1);
  expect(laid.elements.indexOf(shades[0]!)).toBeLessThan(laid.elements.indexOf(handCards(laid.elements)[0]!));
  const controls = page.controls.filter(t => t.id === 'pause');
  expect(controls).toHaveLength(1);
  const [x, y, width, height] = original.elements[1]!.box!;
  const pauseRect = blockRect(lay, { x, y, width, height });
  expect(page.controls[0]).toBe(controls[0]);
  expect(controls[0]).toMatchObject({ enabled: false, drawn: pauseRect, hit: pauseRect });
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

const bottom = (e: E) => e.box![1]! + e.box![3]!;
const shown = (page: Composed, text: string) => page.items.filter(i => i.kind === 'text' && i.alpha * i.color.alpha > 0
  && plain(i.text) === plain(text));
function geometry(v: View) {
  try { return inspectGeometry(v); }
  catch (error) {
    console.log('GABLE geometry failure', JSON.stringify([measure(v), v.laid.elements.map(e => [e.name, e.box]),
      v.page.items.filter(i => i.kind === 'text').map(i => [i.text, i.rect, i.sizePx, i.fit, i.lift])]));
    throw error;
  }
}
function inspectGeometry(v: View) {
  const { laid, page, draw, lesson } = v, lay = draw.core.layout(), k = lay.pxPerUnit;
  const units = platesOf(laid.elements), held = platesOf(lesson.elements);
  expect(v.visible).toEqual(keys);
  expect(v.standing.owns).toBeTypeOf('function');
  expect(units).toHaveLength(keys.length);
  const bodies = handCards(laid.elements), tools = laid.elements.filter(e => e.kind === 'tool');
  const { dark_w, gold_w, offset } = styles.focus_ring;
  const air = inputs.rule.rows_clear_pt, guard = dark_w + gold_w + offset + air;
  const plates = units.map(({ plate, lines }, i) => {
    const source = held[i]!.plate, clone = structuredClone(plate);
    expect(plate).not.toBe(source);
    expect(lines[0]!.depth).toContain('carried hand lesson/');
    clone.box![1] = source.box![1]!;
    for (const e of clone.children!) delete e.depth;
    expect(clone).toEqual(source);
    const [x, y, width, height] = plate.box!;
    const box = blockRect(lay, { x, y, width, height });
    for (const t of page.controls) {
      for (const r of [t.hit, t.drawn]) expect(Math.max(box.y - end(r), r.y - end(box)) / k)
        .toBeGreaterThanOrEqual(guard);
      for (const ink of t.over.filter(o => o.alpha > 0)) expect(Math.max(box.y - end(ink.rect), ink.rect.y - end(box)) / k)
        .toBeGreaterThanOrEqual(air);
    }
    const label = shown(page, words(keys[i]!));
    expect(label).toHaveLength(1);
    const a = label[0]!;
    if (a.kind !== 'text') throw new Error('Missing lesson ink');
    expect(a.clip).toBeUndefined();
    expect(a.fit ?? 1).toBeGreaterThanOrEqual(1);
    expect(a.sizePx).toBe(sizeAt(lines[0]!, lesson) * k);
    expect(plain((a.told ?? [a.text]).join(' '))).toBe(words(keys[i]!));
    expect(a.told?.length ?? 1).toBe(needOf(lines[0]!, lesson)!.lines);
    return { box, a };
  });
  const first = plates[0]!, second = plates[1]!;
  const pill = laid.elements.find(e => e.name === 'head pill')!;
  const title = laid.elements.find(e => e.text_key === 'run.card.title')!;
  const hud = laid.elements.find(e => e.part === 'bar.xp.track')!;
  const slots = laid.elements.filter(e => e.part === 'slot.hud');
  const band = laid.elements.find(e => e.name === 'inspection')!;
  const ceiling = Math.max(...slots.map(bottom));
  expect(title.box![1]! - ceiling).toBeGreaterThanOrEqual(air);
  expect(pill.box![1]! - bottom(title)).toBeGreaterThanOrEqual(air);
  expect(band.box![1]! - bottom(pill)).toBeGreaterThanOrEqual(air);
  expect(first.box.y / k - bottom(band)).toBeGreaterThanOrEqual(air);
  expect(shown(page, words('run.hud.level', { run_level: draw.state.xp.level })).length).toBeGreaterThan(0);
  const word = first.a, cap = capsOf(word.sizePx, word.weight)!;
  expect(word.caps || word.ink).toBe(true);
  const ink = (Math.round(word.rect.y + (word.rect.height + cap) / 2) - cap - (word.lift ?? 0)) / k;
  const count = Math.min(...tools.map(t => t.box![1]! + t.children!.find(e => e.part?.startsWith('badge.count'))!.box![1]!));
  const top = Math.min(...bodies.map(b => b.box![1]! + Math.min(...b.children!.map(a => a.box![1]!))));
  const foot = Math.max(...bodies.map(bottom)), up = ink - bottom(pill), down = count - foot;
  const margin = lay.heightPx / k - Math.max(...tools.map(bottom));
  expect(Math.abs(up - down)).toBeLessThanOrEqual(inputs.rule.within_pt);
  expect(Math.abs(hud.box![1]! - margin)).toBeLessThanOrEqual(inputs.rule.within_pt);
  expect(top - end(first.box) / k).toBeGreaterThanOrEqual(Math.max(handRoom(v.reference)!, guard));
  expect(second.box.y / k - foot).toBeGreaterThanOrEqual(guard);
  expect(count - end(second.box) / k).toBeGreaterThanOrEqual(guard);
  for (const t of page.controls.filter(t => t.enabled)) expect(Math.min(t.hit.width, t.hit.height) / k)
    .toBeGreaterThanOrEqual(inputs.floors.finger_pt);
  return { title: title.box, pill: pill.box, ceiling, hud: hud.box, margin, ink, up, down, band: band.box,
    plates: units.map(u => u.plate.box), actual: plates.map(({ a }) => [a.rect, a.lift, a.caps, a.told]),
    top, foot, count, bodies: bodies.map(b => b.box),
    counts: tools.map(t => t.children!.map(a => [a.part, a.box, saidBy(a)])) };
}

it('Balances the submitted hint ink against the raw card foot and keeps every face and owner legible', () => {
  const c = earn(), v = picture(c), offers = captureHandFaces(c.state()!), bodies = handCards(v.laid.elements);
  const metrics = geometry(v);
  console.log('GABLE ink', JSON.stringify(metrics));
  expect(bodies).toHaveLength(offers.length);
  const { dark_w, gold_w, offset } = styles.focus_ring;
  const guard = dark_w + gold_w + offset + inputs.rule.rows_clear_pt;
  let last = v;
  submit(last);
  for (const [i, o] of offers.entries()) {
    const b = bodies[i]!, kids = b.children!, prev = bodies[i - 1];
    if (prev) expect(b.box![0]! - prev.box![0]! - prev.box![2]!).toBeGreaterThanOrEqual(guard);
    expect(kids.filter(e => e.part === 'pips')).toHaveLength(settingNumber('rank_cap'));
    expect(kids.map(e => e.text_key)).toEqual(expect.arrayContaining([o.kindKey, ...o.badges, 'run.card.partner_evo', o.effect.key]));
    expect(kids.filter(e => e.picture).map(e => itemOf(e.picture!))).toEqual([o.card.item, ...o.partners]);
    expect(kids.find(e => e.part === 'well.art')!.box![2]).toBeGreaterThanOrEqual(inputs.well.min_pt);
    if (o.mount) {
      expect(kids.some(e => e.icon === 'icon.horseshoe')).toBe(true);
      expect(shown(v.page, words(o.mount.gains.key, o.mount.gains.vars))).toHaveLength(1);
    }
    for (const e of kids) {
      expect(e.box![0]! >= 0 && e.box![0]! + e.box![2]! <= b.box![2]! && bottom(e) <= b.box![3]!).toBe(true);
      if (!e.style) continue;
      const s = saidBy(e), lines = linesTold(e, v.laid, s) ?? [s], size = sizeAt(e, v.laid);
      expect(size).toBeGreaterThanOrEqual(inputs.floors.text_pt * v.laid.text_scale);
      expect(lines.every(a => lineMeasure(e.style)!(a, size) <= e.box![2]!)).toBe(true);
      expect(plain(lines.join(' '))).toBe(plain(s));
      expect(shown(v.page, s).length).toBeGreaterThan(0);
    }
    const down = press(c, last, 'card:' + i), seconds = restData().longPressS;
    c.handRested(seconds);
    const reading = picture(c, last.standing, down.contact);
    expect(geometry(reading)).toEqual(metrics);
    const owner = reading.laid.elements.find(a => a.name === 'inspection')!.children!;
    expect(owner[0]!.name_id).toBe(o.card.item);
    for (const l of [o.rankWord!, o.partner!, ...o.body.slice(1), ...(o.element ? [o.element] : []),
      ...(o.mount ? [o.mount.name, o.mount.stageWord, o.mount.benefit] : [])]) {
      expect(owner.some(e => e.text_key === l.key && saidBy(e) === words(l.key, l.vars))).toBe(true);
      expect(shown(reading.page, words(l.key, l.vars)).length).toBeGreaterThan(0);
    }
    console.log('GABLE face', JSON.stringify([o.card.item, kids.map(e => [saidBy(e), e.picture, e.lines, e.box]), owner.map(saidBy)]));
    submit(reading);
    expect(down.lift(reading.page, seconds)).toBeNull();
    last = picture(c, reading.standing);
    submit(last);
  }
  for (const tool of inputs.tools.order) {
    const down = press(c, last, 'run.card.tool_' + tool), seconds = restData().longPressS;
    c.handRested(seconds);
    const reading = picture(c, last.standing, down.contact);
    expect(geometry(reading)).toEqual(metrics);
    expect(shown(reading.page, words('run.card.help_' + tool))).toHaveLength(1);
    submit(reading);
    expect(down.lift(reading.page, seconds)).toBeNull();
    last = picture(c, reading.standing);
    submit(last);
  }
});

it('Rejects borrowed ownership and disarms a slide or second finger without changing the deal', () => {
  const c = earn(), v = picture(c), before = structuredClone([hand(c), c.state()!.charges, c.replay()!.inputs]);
  submit(v);
  const slide = press(c, v, 'card:0'), next = v.page.controls.find(t => t.id === 'card:1')!;
  const point = { x: next.hit.x + next.hit.width / 2, y: next.hit.y + next.hit.height / 2 };
  const { stick } = new Thumbs(c.layout().pxPerUnit, id => c.store.setting(id));
  stick.fit(c.layout().scale * c.window().deviceScale);
  const { taps, rest } = slide.contact;
  expect(taps.stays(rest.pointer, point.x, point.y, (x, y) => stick.rests(x, y))).toBe(false);
  const still = picture(c, v.standing, slide.contact);
  expect(targets(still.page)).toEqual(targets(v.page));
  submit(still);
  expect(slide.lift(still.page, 0, point)).toBeNull();
  const pressAgain = press(c, still, 'card:0'), other = still.page.controls.findIndex(t => t.id === 'card:1');
  expect(secondFinger(pressAgain.contact.rest, pressAgain.contact.taps, other, false)).toBe(true);
  const mixed = gable(still.original, { ...still.draw, previous: still.standing, contact: 'mixed' });
  expect(mixed.laid).toBe(still.original);
  expect(mixed.defer).toBe(true);
  expect(gable(still.original, { ...still.draw, previous: null, contact: pressAgain.contact }).laid).toBe(still.original);
  expect(gable(still.original, { ...still.draw, previous: v.standing, contact: pressAgain.contact }).laid).toBe(still.original);
  expect(pressAgain.lift(still.page, 0, null)).toBeNull();
  expect([hand(c), c.state()!.charges, c.replay()!.inputs]).toEqual(before);
  console.log('GABLE cancelled', JSON.stringify([targets(still.page), seen(c)]));
});

it('Earns neither word when only hidden replacement and interrupted pages reach the first close', () => {
  const c = earn(), v = picture(c), other = picture(c);
  expect(v.visible).toEqual(keys);
  v.frame!.submit(v.page, { visible: () => false, render: page => page });
  v.frame!.submit(v.page, { visible: () => true, render: () => other.page });
  v.frame!.submit(v.page, { visible: () => true, render(page) { c.setControllerLost(true); return page; } });
  expect(v.frame!.current(v.source, v.page)).toBe(false);
  expect(gable(v.original, v.draw).laid).toBe(v.original);
  expect(c.act('run.ctrl.lost_resume')).toBe('screen');
  until(c, () => !!hand(c) && c.state()!.run.gateTick >= hand(c)!.inputFrom && c.ui().handMoment?.name === 'rest');
  const fresh = picture(c);
  const tap = press(c, fresh, 'card:0').lift(fresh.page, 0)!;
  expect(c.act(tap.id, tap.along)).toBe('input');
  until(c, () => !hand(c));
  expect(seen(c)).toEqual([]);
  console.log('GABLE no credit', JSON.stringify(seen(c)));
});

it('Keeps Pause Banish and a real rotation on the carrier and invalidates stale receipts', () => {
  const c = earn(), v = picture(c), charges = structuredClone(c.state()!.charges);
  expect(v.visible).toEqual(keys);
  expect(c.act('pause')).not.toBe('none');
  c.step();
  expect(c.screen().id).toBe('pause');
  expect(gable(v.original, v.draw).laid).toBe(v.original);
  expect(c.act('run.pause.resume')).toBe('input');
  c.step();
  const ready = () => !!hand(c) && c.state()!.run.gateTick >= hand(c)!.inputFrom && c.ui().handMoment?.name === 'rest';
  until(c, ready);
  const resume = picture(c);
  const tap = press(c, resume, 'run.card.tool_banish').lift(resume.page, 0)!;
  expect(c.act(tap.id, tap.along)).toBe('screen');
  expect(c.ui().handMode).toBe('banish');
  expect(gable(resume.original, resume.draw).laid).toBe(resume.original);
  expect(c.act('card:0')).toBe('input');
  c.step();
  expect(c.screen().id).toBe('banish_confirm');
  expect(resume.frame!.current(resume.source, resume.page)).toBe(false);
  expect(c.act('run.card.cancel')).toBe('input');
  c.step();
  until(c, ready);
  expect(c.state()!.charges).toEqual(charges);
  const live = picture(c);
  expect(live.visible).toEqual(keys);
  live.frame!.submit(live.page, { visible: () => true, render(page) { c.setWindow(windowOf('phoneSideways')); return page; } });
  expect(live.frame!.current(live.source, live.page)).toBe(false);
  c.step();
  expect(c.state()!.run.frozen).toBe(true);
  expect(gable(live.original, live.draw).laid).toBe(live.original);
  until(c, () => c.layout().family !== family && !c.state()!.run.frozen);
  expect(gable(live.original, live.draw).laid).toBe(live.original);
  expect(seen(c)).toEqual([]);
  const inputs = c.replay()!.inputs.filter(i => ['banish', 'cancel', 'pick', 'skip', 'hold', 'reroll', 'confirm'].includes(i.type));
  expect(inputs.map(i => i.type)).toEqual(['banish', 'cancel']);
  console.log('GABLE rotation', JSON.stringify([c.layout().family, inputs, seen(c)]));
});
