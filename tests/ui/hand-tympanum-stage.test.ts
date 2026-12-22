import './fit/limit-loop';
import { takeIntent } from '../../src/app/inputs/intents';
import { keyIntent } from '../../src/app/inputs/keyboard';
import { settingNumber } from '../../src/data/index';
import styles from '../../src/data/ui/styles.json';
import { SKIP_FLOOR_XP } from '../../src/sim/cards/index';
import { handTympanum } from '../../src/ui/binders/g2/hand-tympanum';
import { itemOf } from '../../src/ui/item-art';
// O2673 (1), (3), (4). A genuine first deal. The kit register below is
// a geometry input, not evidence of pixels submitted by a browser.
import { beforeAll, expect, it } from 'vitest';
import { createCore, type Core } from '../../src/app/core';
import { Focus } from '../../src/app/inputs/intents';
import { capCode, ownKeys } from '../../src/app/inputs/keyboard';
import { iconWidth } from '../../src/ui/beside';
import { firstHandLesson, handRoom, handRoomPct } from '../../src/ui/binders/first-hand-lesson';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { handBalcony } from '../../src/ui/binders/g2/hand-balcony';
import { captureHandFaces } from '../../src/ui/binders/g2/hand-face';
import { handCards } from '../../src/ui/binders/hand-parts';
import { CARD_TOOLS, FIRST, FIRST_CARD, HAND_MOMENTS, platesOf } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { compose, type ComposeOptions, type Item } from '../../src/ui/compose';
import { COMMITTED, clearOf, lay, wellOf } from '../../src/ui/kit-register';
import inputs from '../../src/ui/lay-hand.inputs.json';
import { loadedLayout, loadLayout, type LayoutFile } from '../../src/ui/layouts';
import { lineMeasure, widths } from '../../src/ui/own-words';
import { paintedClear, wordInk } from '../../src/ui/strip-words';
import { blockRect, unitsPerPt, type Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, SEED, toHand, windowOf } from '../app/helpers';

const family = 'computer', pct = 150;
const getLesson = (moment: string, size = pct) => loadedLayout('teach_captions', moment, family, size)!;
beforeAll(async () => {
  await widths();
  await loadLayout('level_up', 'hand_standard', family, pct);
  for (const moment of Object.values(HAND_MOMENTS)) {
    for (const size of [handRoomPct(), pct]) await loadLayout('teach_captions', moment, family, size);
  }
});
const clean = (s: string) => s.replace(/\s+/g, ' ').trim();
const foot = (r: Rect) => r.y + r.height;
const right = (r: Rect) => r.x + r.width;
const inside = (r: Rect, a: Rect) => r.x >= a.x && right(r) <= right(a) && r.y >= a.y && foot(r) <= foot(a);
const apart = (r: Rect, a: Rect) => r.x >= right(a) || right(r) <= a.x || r.y >= foot(a) || foot(r) <= a.y;
const visible = (i: Item): i is Extract<Item, { kind: 'text' }> => i.kind === 'text' && i.alpha > 0 && i.color.alpha > 0;
function edge(items: Item[], names: string[]) {
  return items.flatMap(i => {
    if (i.kind === 'text' || !i.piece || !names.includes(i.piece.part) || !(i.alpha > 0)) return [];
    const d = lay(COMMITTED, i.piece, i.rect);
    const p = paintedClear(d, i.rect, clearOf(COMMITTED, i.piece, i.rect) ?? (d.kind === 'slices'
      ? { kind: 'plate', left: d.cut.left * d.scale, right: d.cut.right * d.scale } : { kind: 'piece' }))?.paint;
    return p ? [{ top: i.rect.y + p.top, bottom: foot(i.rect) - p.foot }] : [];
  });
}
function bind(c: Core) {
  const screen = c.screen(), state = c.state()!, ui = c.ui(), layout = c.layout();
  const sibling = (m: string) => loadedLayout(screen.id, m, layout.family, c.store.textSizePct());
  const room = roomUnderBanner(screen.id, sibling(screen.moment!)!, screen.moment, c.banner(), sibling);
  const view = c.view(), flashing = c.flashing();
  const carried = bound(screen.id, room.file, state, ui, !c.fixed(), room.sibling, view, flashing);
  const options: ComposeOptions = { overScene: true, words, nameOf, scroll: {}, shut: c.shut,
    deviceScale: c.window().deviceScale, cut: p => COMMITTED.parts[p] !== undefined,
    well: (p, r) => wellOf(COMMITTED, p, r), iconWidth: (p, h) => iconWidth(COMMITTED, p, h) };
  return { screen, state, ui, layout, source: room.file, carried, options, sibling: room.sibling, view, flashing,
    first: getLesson(HAND_MOMENTS.first), second: getLesson(HAND_MOMENTS.second),
    base: getLesson(HAND_MOMENTS.first, handRoomPct()), bindings: c.bindings(), ownKeys, capCode };
}
function open() {
  const c = createCore({ seed: SEED, window: windowOf('wide'), handMoment: true });
  c.setTextSize(pct);
  c.setRideDevice('keys');
  toHand(c);
  for (let n = 0; n < handLimit() && c.ui().handMoment?.name !== 'rest'; n++) c.step();
  const f = bind(c), focus = new Focus();
  const controls = compose(f.carried, f.layout, f.options).controls;
  const ring = focus.on(f.screen, controls);
  c.handFocus(controls.find(t => t.id === ring) ?? null);
  return { c, focus };
}
type Input = ReturnType<typeof bind> & Parameters<typeof handBalcony>[0];
function choose(input: Input): LayoutFile {
  return handTympanum(input) ?? input.carried;
}
function draw(c: Core, focus: Focus) {
  const f = bind(c);
  const prior = compose(f.carried, f.layout, f.options);
  const clear = () => !c.fixed() && !c.holding() && !c.halted() && !c.asking() && !c.refused()
    && !c.formRefused() && !c.banner() && !c.fading();
  const stamp = () => JSON.stringify([c.screen(), c.state()?.run.overlay, c.ui(), c.bindings(), c.store.textSizePct(),
    c.saveStands(), clear(), focus.peek(c.screen(), prior.controls)]);
  const start = stamp();
  const input: Input = { ...f, ring: focus.peek(f.screen, prior.controls), owner: 'keys', pressed: false,
    clear: clear(), current: r => r.state === c.state() && r.ui === c.ui() && r.layout === c.layout()
      && r.source === f.source && r.first === f.first && r.second === f.second && r.base === f.base && start === stamp() };
  const capture = () => JSON.stringify([input, c.replay()]);
  const before = capture();
  const file = choose(input);
  expect(before === capture()).toBe(true);
  const key = JSON.stringify([f.screen, false, f.layout, c.store.textSizePct(), f.options.scroll, c.saveStands(), file.elements]);
  const seal = c.prepareHand(f.source, file);
  const page = compose(file, f.layout, f.options);
  return { input, prior, file, key, seal, page };
}

it('The first computer deal teaches at the held lesson coordinates above all three complete choices', () => {
  const { c, focus } = open();
  const { input, file, page, prior } = draw(c, focus);
  const { layout, state, ui } = input, hand = state.run.overlay;
  expect([layout.family, c.store.textSizePct(), hand?.kind === 'hand' && hand.handNo, ui.handMoment?.name])
    .toEqual([family, pct, FIRST, 'rest']);
  expect(firstHandLesson(state, ui)?.keys).toEqual([FIRST_CARD, CARD_TOOLS]);
  const [x, y, width, height] = platesOf(input.first.elements)[0]!.plate.box!;
  const wanted = blockRect(layout, { x, y, width, height });
  const texts = page.items.filter(visible);
  const plates = page.items.filter(i => i.kind !== 'text' && i.alpha > 0 && i.piece?.part === 'plate.lesson');
  const observed = plates.find(p => texts.some(t => clean(t.text) === words(FIRST_CARD) && inside(t.rect, p.rect)));
  const cards = page.controls.filter(t => t.id.startsWith('card:'));
  const top = Math.min(...edge(cards.flatMap(t => t.over), ['pill.dark.plain']).map(i => i.top));
  const slots = edge(page.items, ['slot.hud', 'slot.hud.final']);
  const badge = edge(page.items, ['badge.count', 'badge.count.wide']);
  const caps = edge(page.items, ['key.square', 'key.wide']);
  const pill = edge(page.items, ['pill.dark']);
  const title = texts.find(t => clean(t.text).toUpperCase() === words('run.card.title').toUpperCase());
  const head = title && title.rect.y + (title.rect.height - wordInk(title.text, title.sizePx, title.weight)!.caps) / 2;
  const unit = layout.pxPerUnit * unitsPerPt(layout.family);
  const faces = captureHandFaces(state);
  const bands = file.elements.filter(e => e.name === 'detail strip' && !e.hidden);
  console.log('TYMPANUM', JSON.stringify({ wanted, unit, head, top, slots, pill, caps, badge,
    room: handRoom(input.base), original: prior.controls.map(t => [t.id, t.hit, t.over.map(i => i.rect)]),
    faces, focus: ui.handFocus, plates: plates.map(p => p.rect), cards: handCards(file.elements),
    tools: file.elements.filter(e => e.kind === 'tool'), bands,
    text: texts.map(t => [t.text, t.rect, t.told, t.sizePx, t.fit, (t.told ?? [t.text]).map(v =>
      lineMeasure('ink_text', t.weight, t.tracking)?.(v, t.sizePx))]) }));
  expect(observed?.rect, 'file position of the first card lesson').toEqual(wanted);
  expect(plates).toHaveLength(1);
  expect(texts.filter(t => clean(t.text) === words(FIRST_CARD))).toHaveLength(1);
  expect(texts.some(t => clean(t.text) === words(CARD_TOOLS))).toBe(false);
  expect(top - foot(wanted)).toBeGreaterThanOrEqual(handRoom(input.base)! * layout.pxPerUnit);
  expect(cards).toHaveLength(3);
  expect(bands).toHaveLength(1);
  expect(badge).toHaveLength(inputs.tools.order.length);
  expect(pill).toHaveLength(1);
  expect(slots.length).toBeGreaterThan(0);
  expect(top - Math.max(...slots.map(a => a.bottom))).toBeGreaterThanOrEqual(inputs.rule.rows_clear_pt * unit);
  const band = bands[0]!.box!;
  const upper = top - pill[0]!.bottom, lower = Math.min(...badge.map(a => a.top)) - band[1]! - band[3]!;
  expect(Math.min(upper, lower)).toBeGreaterThan(0);
  expect(Math.abs(upper - lower)).toBeLessThanOrEqual(inputs.rule.within_pt * unit);
  expect(Math.abs(head! - (layout.heightPx - Math.max(...caps.map(a => a.bottom))))).toBeLessThanOrEqual(inputs.rule.within_pt * unit);
  expect(page.controls.map(t => [t.id, t.enabled])).toEqual(prior.controls.map(t => [t.id, t.enabled]));
  for (const t of page.controls) for (const r of [t.drawn, t.hit, ...t.over.map(i => i.rect)]) expect(apart(r, wanted)).toBe(true);
  for (const [i, card] of cards.entries()) {
    const f = faces[i]!;
    const lines = texts.filter(t => inside(t.rect, card.drawn)).map(t => clean(t.text));
    expect(lines).toContain(nameOf(f.card.item!));
    expect(lines).toContain(words(f.kindKey));
    for (const l of [f.effect, f.mount?.gains, f.mount?.benefit]) if (l) expect(lines).toContain(clean(words(l.key, l.vars)));
  }
  for (const t of texts.filter(t => t.rect.y >= top || clean(t.text) === words(FIRST_CARD))) {
    expect(t.fit ?? 1).toBeGreaterThanOrEqual(1);
    expect(t.clip).toBeUndefined();
    const lines = t.told ?? [t.text];
    expect(clean(lines.join(' '))).toBe(clean(t.text));
    const measure = lineMeasure('ink_text', t.weight, t.tracking)!;
    for (const l of lines) expect(measure(l, t.sizePx)).toBeLessThanOrEqual(t.rect.width + 0.01);
  }
  expect(ui.lessonsSeen).not.toContain(FIRST_CARD);
});

it('One reading belongs to each real focus with the same seven targets and all three offers intact', () => {
  const { c, focus } = open();
  const first = draw(c, focus), state = c.state()!;
  const offers = captureHandFaces(state);
  const money = () => JSON.stringify([state.charges, state.run.overlay, state.xp, state.build, c.replay()?.inputs, c.ui().lessonsSeen]);
  const start = money();
  const targets = first.page.controls.filter(t => t.id !== 'pause' && t.enabled);
  expect(targets).toHaveLength(offers.length + inputs.tools.order.length);
  const shell = (f: LayoutFile) => f.elements.filter(e => e.name !== 'detail strip');
  const seen = new Set<string>();
  for (const [i, t] of targets.entries()) {
    if (i) {
      const key = keyIntent('ArrowRight', 'hand', false, c.bindings())!;
      expect(key.kind).toBe('focus');
      takeIntent(c, focus, first.page.controls, key);
      const now = focus.peek(c.screen(), first.page.controls);
      c.handFocus(targets.find(x => x.id === now) ?? null);
    }
    const frame = draw(c, focus);
    expect(frame.input.ring).toBe(t.id);
    expect(frame.file).not.toBe(frame.input.carried);
    expect(shell(frame.file)).toEqual(shell(first.file));
    expect(frame.page.controls.map(a => [a.id, a.hit, a.drawn, a.enabled]))
      .toEqual(first.page.controls.map(a => [a.id, a.hit, a.drawn, a.enabled]));
    const strips = frame.file.elements.filter(e => e.name === 'detail strip');
    expect(strips).toHaveLength(1);
    const [x, y, width, height] = strips[0].box!;
    const [bar] = strips[0].children!;
    expect(bar.name).toBe('detail of ' + t.name);
    expect(x + bar.box![0]).toBeCloseTo(t.drawn.x);
    expect(bar.box![2]).toBeCloseTo(t.drawn.width);
    const detail = frame.page.items.filter(visible).filter(v => inside(v.rect, { x, y, width, height }));
    const f = offers[i];
    const answer = f ? [f.rankWord, f.element, ...f.body.slice(1), f.mount?.stageWord, f.partner]
      .flatMap(l => l ? [clean(words(l.key, l.vars))] : []) : [clean(words('run.card.help_' + t.name.slice('tool '.length)))];
    expect(detail.map(v => clean(v.text))).toEqual(answer);
    expect(detail.every(v => !v.clip && (v.fit ?? 1) === 1)).toBe(true);
    expect(platesOf(frame.file.elements).flatMap(p => p.lines.map(l => l.text_key))).toEqual([FIRST_CARD]);
    expect(money()).toBe(start);
    seen.add(frame.key);
    console.log('READ', JSON.stringify([t.id, t.drawn, bar.box, answer]));
  }
  expect(seen.size).toBe(targets.length);
});

it('Source widths and art, rank, badges, count, payment, key rims and HUD all survive the fit', () => {
  const { c, focus } = open();
  const { page, file, input, prior } = draw(c, focus);
  const state = input.state, offers = captureHandFaces(state);
  const teaching = platesOf(file.elements)[0].plate;
  const original = platesOf(input.first.elements)[0].plate;
  const studs = (p: typeof original) => p.children!.filter(k => k.part === 'plate.lesson.stud');
  expect(studs(teaching)).toEqual(studs(original));
  expect(handRoom(file)).toBeGreaterThanOrEqual(handRoom(input.base)!);
  const [x, y, width, height] = teaching.box!;
  const plate = { x, y, width, height };
  const hud = (items: Item[]) => items.filter(t => t.kind !== 'text' && t.piece &&
    ['slot.hud', 'slot.hud.final', 'bar.health.track', 'bar.xp.track', 'icon.coin', 'icon.boss_skull'].includes(t.piece.part));
  expect(hud(page.items)).toEqual(hud(prior.items));
  for (const p of hud(page.items)) expect(apart(p.rect, plate)).toBe(true);
  const { offset, dark_w, gold_w } = styles.focus_ring;
  const r = offset + dark_w + gold_w;
  const strokes: Rect[] = [];
  for (const t of page.controls.filter(a => a.id !== 'pause')) {
    const a = t.drawn;
    const stroke = { x: a.x - r, y: a.y - r, width: a.width + 2 * r, height: a.height + 2 * r };
    expect(inside(stroke, input.layout.safe)).toBe(true);
    expect(apart(stroke, plate)).toBe(true);
    for (const other of strokes) expect(apart(stroke, other)).toBe(true);
    strokes.push(stroke);
  }
  for (const [i, row] of handCards(file.elements).entries()) {
    const model = handCards(input.source.elements)[i], f = offers[i];
    expect(row.box![2]).toBe(model.box![2]);
    const kids = row.children!.filter(k => !k.hidden);
    expect(kids.flatMap(k => k.picture ? [itemOf(k.picture)] : [])).toEqual([f.card.item, ...f.partners]);
    expect(kids.flatMap(k => k.children ?? []).filter(p => p.part === 'pips').map(p => p.state))
      .toEqual(Array.from({ length: settingNumber('rank_cap') }, (_, n) => n ? 'diamond empty' : 'star filled'));
    const host = page.controls.find(a => a.id === 'card:' + i)!;
    const read = page.items.filter(visible).filter(t => inside(t.rect, host.drawn));
    expect(read.map(v => clean(v.text))).toContain(words('run.card.partner_evo'));
    for (const key of f.badges) expect(kids.some(k => k.text_key === key)).toBe(true);
    const modelBody = model.children!.find(k => k.name.endsWith(' stat 1'))!;
    const effect = kids.find(k => k.text_key === f.effect.key)!;
    expect([effect.size, effect.scales]).toEqual([modelBody.size, true]);
    if (f.mount) {
      const [a, b] = [f.mount.gains, f.mount.benefit].map(l => read.find(v => clean(v.text) === clean(words(l.key, l.vars)))!);
      expect(apart(a.rect, b.rect)).toBe(true);
      expect(a.sizePx).toBe(b.sizePx);
    }
  }
  for (const t of file.elements.filter(e => e.kind === 'tool')) {
    const id = t.name.slice('tool '.length) as 'reroll' | 'hold' | 'banish' | 'skip';
    const control = page.controls.find(a => a.name === t.name)!;
    expect(control.hit).toEqual(control.drawn);
    const text = page.items.filter(visible).filter(v => inside(v.rect, control.drawn));
    const overlay = state.run.overlay;
    const price = id === 'skip' && overlay?.kind === 'hand' ? words('run.card.tool_skip_xp',
      { xp: Math.max(SKIP_FLOOR_XP, Math.floor(overlay.cost * settingNumber('skip_xp_share'))) }) : String(state.charges[id as 'hold']);
    const key = (input.bindings.keyboard?.[id] ?? ownKeys()[id]).find(Boolean);
    expect(text.map(v => v.text)).toEqual([price, key]);
  }
  console.log('TARGETS', JSON.stringify({ strokes, room: handRoom(file), controls: page.controls.map(a => [a.id, a.hit, a.drawn]) }));
});

it('No promotion on contact, absent forms, interference, stale binding or resized frame', () => {
  const { c, focus } = open();
  const { input } = draw(c, focus);
  const before = JSON.stringify(input);
  for (const delta of [{ first: null }, { second: null }, { base: null }, { ring: null }, { current: () => false },
    { owner: 'pad' as const }, { owner: 'pointer' as const }, { pressed: true }, { clear: false },
    { bindings: { keyboard: { hold: ['PageDown', null] as [string, null] } } }]) {
    expect(handTympanum({ ...input, ...delta })).toBeNull();
  }
  const stale = structuredClone(input.carried);
  const price = stale.elements.find(e => e.name === 'tool skip')!.children!.find(k => k.text_key === 'run.card.tool_skip_xp')!;
  price.vars!.xp = Number(price.vars!.xp) + 1;
  expect(choose({ ...input, carried: stale })).toBe(stale);
  expect(JSON.stringify(input)).toBe(before);
  const wide = windowOf('wide');
  c.setWindow({ ...wide, width: wide.width + 2 * wide.deviceScale });
  for (let n = 0; n < handLimit() && (c.layout() === input.layout || c.state()!.run.frozen); n++) c.step();
  expect(c.layout()).not.toBe(input.layout);
  expect(choose(input)).toBe(input.carried);
  const next = draw(c, focus);
  expect(next.file).toBe(next.input.carried);
  expect(c.ui().lessonsSeen).not.toContain(FIRST_CARD);
});

it('Hold, slide off and cancellation never spend or adopt and a fresh tap is a separate decision', () => {
  const { c, focus } = open();
  const { input, page } = draw(c, focus);
  const card = page.controls.find(t => t.id === 'card:0')!;
  const long = settingNumber('level_up_long_press_s');
  const value = () => JSON.stringify([c.state()!.run.overlay, c.state()!.charges, c.ui().lessonsSeen, c.replay()?.inputs]);
  const untouched = value();
  const contact = { ...input, pressed: true };
  expect(c.handRest(card)).toBe(true);
  expect(choose(contact)).toBe(input.carried);
  c.handRested(long);
  expect(c.ui().handDetail).toEqual({ card: 0 });
  expect(choose(input)).toBe(input.carried);
  expect(c.handLift(long)).toBe('read');
  expect(c.handLift()).toBe('none');
  expect(c.handRest(card)).toBe(true);
  expect(c.handLift(long / 2, () => false)).toBe('none');
  expect(c.handRest(card)).toBe(true);
  c.handCancel();
  expect(c.handLift()).toBe('none');
  expect(c.handRest(card)).toBe(true);
  expect(c.handLift(long / 2, () => true)).toBe('tap');
  expect(value()).toBe(untouched);
  expect(c.ui().lessonsSeen).not.toContain(FIRST_CARD);
  expect(c.ui().lessonsSeen).not.toContain(CARD_TOOLS);
});

it('Banish mode invalidates an old choice without charging for cancellation or claiming a lesson', () => {
  const { c, focus } = open();
  const { input, page } = draw(c, focus);
  const banish = page.controls.find(t => t.id === 'run.card.tool_banish')!;
  const snapshot = () => JSON.stringify([c.state()!.run.overlay, c.state()!.charges, c.ui().lessonsSeen]);
  const before = snapshot();
  expect(c.act(banish.id)).toBe('screen');
  expect(c.ui().handMode).toBe('banish');
  expect(choose(input)).toBe(input.carried);
  expect(c.act(banish.id)).toBe('screen');
  expect(c.ui().handMode).toBe('pick');
  expect(snapshot()).toBe(before);
});
