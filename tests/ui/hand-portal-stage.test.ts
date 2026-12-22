// O2673: the room belongs to the lesson file, not to the CSS viewport.
// The ride, controls, binder, kit metrics and frame seal are real. The
// synchronous display models a fully held kit; there is no browser here.
import './fit/limit-loop';
import { beforeAll, expect, it } from 'vitest';
import { createCore, releaseHand, SETTINGS, type Core } from '../../src/app/core';
import { restData } from '../../src/app/hand-moment/data';
import { Focus, takeIntent } from '../../src/app/inputs/intents';
import { capCode, keyIntent, ownKeys } from '../../src/app/inputs/keyboard';
import { TapWatch } from '../../src/app/inputs/tap';
import { playerStick } from '../../src/app/inputs/touch';
import { SETTINGS_OPENS } from '../../src/app/roads';
import { settingNumber } from '../../src/data/index';
import styles from '../../src/data/ui/styles.json';
import { SKIP_FLOOR_XP } from '../../src/sim/cards/index';
import { slotControl, CONTROL, type RemapView } from '../../src/ui/binders/remap_keys';
import { LiftChoice } from '../../src/app/lift-choice';
import { iconWidth } from '../../src/ui/beside';
import { firstHandLesson, handRoom } from '../../src/ui/binders/first-hand-lesson';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { captureHandFaces } from '../../src/ui/binders/g2/hand-face';
import { handPortal } from '../../src/ui/binders/g2/hand-portal';
import { handCards } from '../../src/ui/binders/hand-parts';
import { CARD_TOOLS, FIRST, FIRST_CARD, HAND_MOMENTS, platesOf, screens } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { compose, type Composed, type ComposeOptions, type Item } from '../../src/ui/compose';
import { COMMITTED, clearOf, lay, wellOf } from '../../src/ui/kit-register';
import { itemOf } from '../../src/ui/item-art';
import type { LayoutFile, loadedLayout } from '../../src/ui/layouts';
import inputs from '../../src/ui/lay-hand.inputs.json';
import { lineMeasure, widths } from '../../src/ui/own-words';
import { paintedClear, wordInk } from '../../src/ui/strip-words';
import { blockRect, textScales, unitsPerPt, type Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { composed, handLimit, layoutFile, SEED, toHand, windowOf } from '../app/helpers';

beforeAll(async () => { await widths(); });
const hand = (c: Core) => {
  const h = c.state()?.run.overlay;
  return h?.kind === 'hand' ? h : null;
};
const seen = (c: Core) => (c.ui().lessonsSeen ?? []).filter(k => k === FIRST_CARD || k === CARD_TOOLS);
const foot = (r: Rect) => r.y + r.height;
const clean = (s: string) => s.replace(/\s+/g, ' ').trim();
const targets = (p: Composed) => p.controls.map(t => [t.id, t.enabled, t.unseen, t.hit, t.drawn]);
const handKey = (c: Core) => [c.screen().id, c.screen().moment, hand(c)?.handNo].join('/');

function paint(items: Item[]) {
  return items.flatMap(i => {
    if (i.kind === 'text' || !i.piece || !(i.alpha > 0)) return [];
    const drawing = lay(COMMITTED, i.piece, i.rect);
    const ink = paintedClear(drawing, i.rect, clearOf(COMMITTED, i.piece, i.rect) ??
      (drawing.kind === 'slices' ? { kind: 'plate', left: drawing.cut.left * drawing.scale,
        right: drawing.cut.right * drawing.scale } : { kind: 'piece' }))?.paint;
    return [[i.piece.part, i.rect, ink]];
  });
}

type Request = Parameters<typeof handPortal>[0];
function bind(c: Core, contact: Request['contact'] = null, down: Request['down'] = null) {
  const screen = c.screen(), layout = c.layout(), state = c.state()!, ui = c.ui();
  const pct = c.store.textSizePct(), scale = pct / 100;
  const held = new Map<string, LayoutFile>();
  const read: typeof loadedLayout = (id, m, family, n) => held.get([id, m, family, n].join('/')) ?? null;
  const keep = (id: string, m: string, s: number) =>
    held.set([id, m, layout.family, s * 100].join('/'), layoutFile(id, m, layout.family, s));
  keep(screen.id, screen.moment!, scale);
  for (const m of Object.values(HAND_MOMENTS)) for (const s of [scale, textScales()[0]!]) keep(screens[0], m, s);
  const sibling = (m: string) => read(screen.id, m, layout.family, pct);
  const currentFile = sibling(screen.moment!);
  if (currentFile === null) throw new Error('Missing required portal layout');
  const room = roomUnderBanner(screen.id, currentFile, screen.moment, c.banner(), sibling);
  const snapshot = () => JSON.stringify([room.file, state.run.overlay, state.build, state.charges, state.xp,
    ui.handMoment, ui.handFocus, ui.lesson, ui.lessonsSeen, c.bindings(), layout, c.replay()?.inputs]);
  const before = snapshot();
  const carried = bound(screen.id, room.file, state, ui, !c.fixed(), room.sibling, c.view(), c.flashing());
  const options: ComposeOptions = { overScene: true, words, nameOf, shut: c.shut, scroll: {},
    deviceScale: c.window().deviceScale, cut: part => COMMITTED.parts[part] !== undefined,
    well: (piece, r) => wellOf(COMMITTED, piece, r), iconWidth: (piece, h) => iconWidth(COMMITTED, piece, h) };
  const request: Request = { core: c, state, ui, screen, room, carried, layout, options, contact, down,
    held: true, ownKeys, capCode, view: c.view(), flashing: c.flashing() };
  return { request, read, held, before, snapshot, scale, pct };
}

function present(c: Core, contact: Request['contact'] = null, down: Request['down'] = null, visible = true) {
  const { request, read, held, before, snapshot, scale, pct } = bind(c, contact, down);
  const { room, layout, screen, options, carried } = request;
  const pinned = () => JSON.stringify([carried, [...held], request.ui, contact, down, c.replay()]);
  const original = pinned();
  const file = handPortal(request, read) ?? carried;
  expect(pinned() === original).toBe(true);
  expect(file).not.toBe(carried);
  const key = JSON.stringify([screen, false, layout, pct, options.scroll, c.saveStands(), file.elements]);
  expect(key).not.toContain('carried hand lesson/');
  const seal = c.prepareHand(room.file, file);
  const page = compose(file, layout, options);
  const frame = seal?.(page);
  expect(frame?.current(room.file, page)).toBe(true);
  const submitted: Composed[] = [];
  frame!.submit(page, { visible: () => visible, render(p) { submitted.push(p); return p; } });
  expect(submitted[0]).toBe(page);
  expect(snapshot() === before).toBe(true);
  expect(pinned() === original).toBe(true);
  return { page, file, layout, scale, key, frame: frame!, request, read };
}

it('The first wide deal at larger text keeps the original badge clearance through a keyboard choice', () => {
  const c = createCore({ window: windowOf('wide'), seed: SEED, handMoment: true });
  c.setTextSize(125);
  c.setRideDevice('keys');
  toHand(c);
  for (let n = 0; n < handLimit() && c.ui().handMoment?.name !== 'rest'; n++) c.step();
  expect([hand(c)?.handNo, hand(c)?.cards.length, c.layout().family, c.store.textSizePct(),
    c.ui().handMoment?.name, seen(c)]).toEqual([FIRST, 3, 'computer', 125, 'rest', []]);
  expect(firstHandLesson(c.state()!, c.ui())?.keys).toEqual([FIRST_CARD, CARD_TOOLS]);
  const focus = new Focus(), lifts = new LiftChoice();
  const start = present(c).page;
  const ring = focus.on(c.screen(), start.controls);
  const active = start.controls.find(t => t.id === ring && t.enabled && !t.unseen)!;
  expect(active.id).toMatch(/^card:/);
  c.handFocus(active);
  const { file, page, layout, scale } = present(c);
  const cards = page.controls.filter(t => t.id.startsWith('card:') && !t.unseen && t.enabled);
  expect(cards).toHaveLength(3);
  const lesson = (m: string, s: number) => layoutFile(screens[0], m, layout.family, s);
  const base = lesson(HAND_MOMENTS.first, textScales()[0]!);
  const first = lesson(HAND_MOMENTS.first, scale), second = lesson(HAND_MOMENTS.second, scale);
  const authored = platesOf(first.elements).find(p => p.lines.some(l => l.text_key === FIRST_CARD))!.plate;
  const [x, y, width, height] = authored.box!;
  const box = blockRect(layout, { x, y, width, height });
  const plate = page.items.find(i => i.kind === 'rect' && i.piece?.part === authored.part && i.alpha > 0
    && i.rect.x === box.x && i.rect.y === box.y);
  expect(plate?.rect).toEqual(box);
  const text = page.items.flatMap(i => i.kind === 'text' && i.alpha > 0 && i.color.alpha > 0
    ? [{ text: clean(i.text), rect: i.rect, size: i.sizePx, fit: i.fit, caps: wordInk(i.text, i.sizePx, i.weight)?.caps }] : []);
  expect(text.some(t => t.text === words(FIRST_CARD) && t.rect.y >= box.y && foot(t.rect) <= foot(box))).toBe(true);
  const top = Math.min(...cards.flatMap(t => [t.drawn.y, ...t.over.map(i => i.rect.y)]));
  const room = (top - foot(box)) / layout.pxPerUnit;
  const minimum = handRoom(base)!;
  const faces = captureHandFaces(c.state()!);
  console.log('PORTAL', JSON.stringify({ layout, units: unitsPerPt(layout.family), room, minimum, faces,
    tools: [first, second].map(f => platesOf(f.elements).filter(p => p.lines.some(l => l.text_key === CARD_TOOLS))
      .map(p => p.plate.box)), controls: targets(page), paint: paint(page.items), text, rows: handCards(file.elements),
    charges: c.state()!.charges, xp: c.state()!.xp, focus: c.ui().handFocus }));
  expect(c.pressed()).toBe(true);
  expect(keyIntent('Enter', 'hand', false, c.bindings())?.kind).toBe('confirm');
  const id = focus.peek(c.screen(), page.controls)!;
  expect(id).toBe(active.id);
  lifts.press('Enter', id, handKey(c));
  expect(seen(c)).toEqual([]);
  const held = present(c, null, { previous: page, id }).page;
  expect(targets(held)).toEqual(targets(page));
  const choice = lifts.lift('Enter', handKey(c));
  expect(choice).toBe(id);
  expect(c.pressed()).toBe(true);
  const target = held.controls.find(t => t.id === choice && t.enabled && !t.unseen)!;
  c.handFocus(target);
  lifts.clear();
  focus.press(c.screen(), target.id);
  expect(c.act(target.id)).toBe('input');
  for (let n = 0; n < handLimit() && hand(c)?.handNo === FIRST; n++) c.step();
  expect(seen(c)).toContain(FIRST_CARD);
  expect(seen(c)).toContain(CARD_TOOLS);
  expect(room, 'Space from the fixed first lesson to the highest drawn badge in family units').toBeGreaterThanOrEqual(minimum);
});

const wide = () => createCore({ window: windowOf('wide'), seed: SEED, handMoment: true });
function open(c = wide()) {
  c.setTextSize(125);
  c.setRideDevice('keys');
  toHand(c);
  for (let n = 0; n < handLimit() && c.ui().handMoment?.name !== 'rest'; n++) c.step();
  expect(seen(c)).toEqual([]);
  return c;
}
const costs = (c: Core) => JSON.stringify([hand(c), c.state()!.charges, c.state()!.build, c.state()!.xp, c.replay()?.inputs, seen(c)]);
const right = (r: Rect) => r.x + r.width;
const inside = (a: Rect, b: Rect) => a.x >= b.x && a.y >= b.y && right(a) <= right(b) && foot(a) <= foot(b);
const apart = (a: Rect, b: Rect) => right(a) <= b.x || right(b) <= a.x || foot(a) <= b.y || foot(b) <= a.y;
const area = ([x, y, width, height]: number[]): Rect => ({ x: x!, y: y!, width: width!, height: height! });
const ink = (page: Composed) => page.items.filter((i): i is Extract<Item, { kind: 'text' }> =>
  i.kind === 'text' && i.alpha > 0 && i.color.alpha > 0);
const written = (page: Composed, r: Rect) => ink(page).filter(t => inside(t.rect, r)).map(t => clean(t.text));
const strip = (file: LayoutFile) => file.elements.find(e => e.name === 'detail strip')!;
function edges(items: Item[], names: string[]) {
  return items.flatMap(i => {
    if (i.kind === 'text' || !i.piece || !names.includes(i.piece.part) || !(i.alpha > 0)) return [];
    const d = lay(COMMITTED, i.piece, i.rect);
    const p = paintedClear(d, i.rect, clearOf(COMMITTED, i.piece, i.rect) ?? (d.kind === 'slices'
      ? { kind: 'plate', left: d.cut.left * d.scale, right: d.cut.right * d.scale } : { kind: 'piece' }))?.paint;
    return p ? [{ top: i.rect.y + p.top, bottom: foot(i.rect) - p.foot }] : [];
  });
}

it('Both file plates and their words fit between equal painted gaps without taking any target', () => {
  const c = open(), { file, page, request, scale, layout } = present(c);
  const unit = unitsPerPt(layout.family), gap = inputs.rule.rows_clear_pt * unit;
  const tolerance = inputs.rule.within_pt * unit, shown = ink(page);
  const title = shown.find(t => t.text === words('run.card.title'))!;
  const top = title.rect.y + (title.rect.height - wordInk(title.text, title.sizePx, title.weight)!.caps) / 2;
  const bottom = layout.heightPx - Math.max(...edges(page.items, ['key.square', 'key.wide']).map(t => t.bottom));
  const cards = page.controls.filter(t => t.id.startsWith('card:'));
  const tag = Math.min(...edges(cards.flatMap(t => t.over), ['ribbon.card']).map(t => t.top));
  const counter = edges(page.items, ['pill.dark']);
  const badges = edges(page.items, ['badge.count', 'badge.count.wide']);
  const slots = edges(page.items, ['slot.hud', 'slot.hud.final']);
  expect(counter).toHaveLength(1);
  expect(badges).toHaveLength(4);
  expect(slots.length).toBeGreaterThan(0);
  const upper = tag - counter[0]!.bottom;
  const lower = Math.min(...badges.map(k => k.top)) - foot(area(strip(file).box!));
  console.log('PORTAL-BALANCE', { top, bottom, tag, upper, lower, badges, unit });
  expect(Math.abs(top - bottom)).toBeLessThanOrEqual(tolerance);
  expect(Math.min(upper, lower)).toBeGreaterThan(0);
  expect(Math.abs(upper - lower)).toBeLessThanOrEqual(tolerance);
  expect(tag - Math.max(...slots.map(k => k.bottom))).toBeGreaterThanOrEqual(gap);
  const base = layoutFile(screens[0], HAND_MOMENTS.first, layout.family, textScales()[0]!);
  expect(cards.map(t => t.drawn.width)).toEqual(handCards(base.elements).map(k => k.box![2]));
  const plates = platesOf(file.elements);
  const authored = layoutFile(screens[0], HAND_MOMENTS.first, layout.family, scale);
  expect(plates.map(p => p.plate.box)).toEqual(platesOf(authored.elements).map(p => p.plate.box));
  expect(plates.flatMap(p => p.lines.map(l => l.text_key))).toEqual([FIRST_CARD, CARD_TOOLS]);
  const { offset, gold_w, dark_w } = styles.focus_ring;
  const r = offset + gold_w + dark_w;
  const targetsHere = page.controls.filter(t => t.id !== 'pause');
  expect(targetsHere).toHaveLength(7);
  const strokes = targetsHere.map(t => {
    expect(t.enabled && !t.unseen).toBe(true);
    expect(t.hit).toEqual(t.drawn);
    const { x, y, width, height } = t.hit;
    const stroke = { x: x - r, y: y - r, width: width + 2 * r, height: height + 2 * r };
    expect(inside(stroke, layout.safe)).toBe(true);
    return stroke;
  });
  for (const [i, a] of strokes.entries()) for (const b of strokes.slice(i + 1)) expect(apart(a, b)).toBe(true);
  for (const { plate, lines } of plates) {
    const rect = area(plate.box!);
    const quote = shown.filter(t => clean(t.text) === words(lines[0]!.text_key!));
    expect(quote).toHaveLength(1);
    expect(inside(quote[0]!.rect, rect)).toBe(true);
    for (const k of [...strokes, ...targetsHere.flatMap(t => t.over.map(i => i.rect)), area(strip(file).box!)])
      expect(apart(rect, k)).toBe(true);
  }
  const hud = (p: Composed) => p.items.filter(i => i.kind !== 'text' && i.piece &&
    ['slot.hud', 'slot.hud.final', 'bar.health.track', 'bar.xp.track', 'icon.coin', 'icon.boss_skull'].includes(i.piece.part));
  expect(hud(page)).toEqual(hud(compose(request.carried, layout, request.options)));
  for (const t of shown.filter(k => k.rect.y >= plates[0]!.plate.box![1]!)) {
    expect(t.fit ?? 1).toBeGreaterThanOrEqual(1);
    expect(t.clip).toBeUndefined();
    const measure = lineMeasure('ink_text', t.weight, t.tracking)!;
    for (const s of t.told ?? [t.text]) expect(measure(s, t.sizePx)).toBeLessThanOrEqual(t.rect.width + .01);
    expect(clean((t.told ?? [t.text]).join(' '))).toBe(clean(t.text));
  }
});

it('The three offers and every round tool keep their context during a real focus walk', () => {
  const c = open(), focus = new Focus(), start = present(c);
  const order = start.page.controls.filter(t => t.enabled && t.id !== 'pause');
  const state = c.state()!, faces = captureHandFaces(state);
  const untouched = costs(c), keys = new Set<string>();
  focus.on(c.screen(), start.page.controls);
  const shell = (file: LayoutFile) => file.elements.filter(e => e.name !== 'detail strip');
  for (const [i, target] of order.entries()) {
    if (i) takeIntent(c, focus, start.page.controls, keyIntent('ArrowRight', 'hand', false, c.bindings())!);
    const ring = focus.peek(c.screen(), start.page.controls);
    expect(ring).toBe(target.id);
    c.handFocus(start.page.controls.find(t => t.id === ring)!);
    const { page, file, key } = present(c);
    keys.add(key);
    expect(targets(page)).toEqual(targets(start.page));
    expect(shell(file)).toEqual(shell(start.file));
    const detail = strip(file), bar = detail.children![0]!;
    expect(bar.name).toBe('detail of ' + target.name);
    expect(bar.box![0]! + detail.box![0]!).toBeCloseTo(target.drawn.x);
    expect(bar.box![2]).toBeCloseTo(target.drawn.width);
    const f = faces[i];
    const wanted = f ? [f.rankWord, f.element, ...f.body.slice(1), f.mount?.stageWord, f.mount?.benefit]
      .flatMap(l => l ? [clean(words(l.key, l.vars))] : []) : [words('run.card.help_' + target.name.slice('tool '.length))];
    expect(written(page, area(detail.box!))).toEqual(wanted);
    for (const [index, row] of handCards(file.elements).entries()) {
      const data = faces[index]!, cell = area(row.box!), shown = written(page, cell);
      expect(shown).toContain(nameOf(data.card.item!));
      expect(shown).toContain(words(data.kindKey));
      expect(shown).toContain(words('run.card.partner_evo'));
      expect(shown).toContain(clean(words(data.effect.key, data.effect.vars)));
      expect(row.children!.flatMap(k => k.picture ? [itemOf(k.picture)] : [])).toEqual([data.card.item, ...data.partners]);
      expect(row.children!.flatMap(k => k.children ?? []).filter(k => k.part === 'pips').map(k => k.state))
        .toEqual(Array.from({ length: settingNumber('rank_cap') }, (_, j) => j ? 'diamond empty' : 'star filled'));
      for (const badge of data.badges) expect(row.children!.some(k => k.text_key === badge && !k.hidden)).toBe(true);
      for (const l of [data.mount?.gains, data.partner]) if (l) {
        const line = ink(page).find(t => clean(t.text) === clean(words(l.key, l.vars)))!;
        expect(line.rect.x + line.rect.width / 2).toBeCloseTo(cell.x + cell.width / 2);
        expect(line.rect.y).toBeGreaterThan(foot(cell));
      }
    }
    for (const t of order.slice(faces.length)) {
      const id = t.name.slice('tool '.length) as 'reroll' | 'banish' | 'hold' | 'skip';
      const text = ink(page).filter(item => inside(item.rect, t.drawn)).map(item => item.text);
      const value = id === 'skip' ? words('run.card.tool_skip_xp',
        { xp: Math.max(SKIP_FLOOR_XP, Math.floor(hand(c)!.cost * settingNumber('skip_xp_share'))) }) : String(state.charges[id]);
      const cap = (c.bindings().keyboard?.[id] ?? ownKeys()[id])!.find(Boolean);
      expect(text).toEqual([value, cap]);
    }
    expect(costs(c)).toBe(untouched);
  }
  expect(keys.size).toBe(7);
});

it('A read cancels on lift and a slide off cannot confirm the next press', () => {
  const c = open(), start = present(c), before = costs(c), taps = new TapWatch();
  const controls = start.page.controls, owner = controls.find(t => t.id === 'card:1')!;
  const middle = (r: Rect) => ({ x: r.x + r.width / 2, y: r.y + r.height / 2 });
  const p = middle(owner.hit), next = middle(controls.find(t => t.id === 'card:2')!.hit);
  const rest = { pointer: 1, id: owner.id, enabled: owner.enabled };
  const begin = () => {
    expect(c.pressed(p)).toBe(true);
    expect(c.handRest(owner)).toBe(true);
    taps.begin({ ...p, pointer: rest.pointer, id: owner.id, screen: c.screen().id + '/' + c.screen().moment,
      along: (p.x - owner.drawn.x) / owner.drawn.width });
    return { rest, tap: taps.waiting(rest.pointer), previous: start.page };
  };
  function lift(page: Composed, seconds: number, end: typeof p | null) {
    const stick = playerStick(name => c.store.setting(name));
    stick.fit(c.layout().scale * c.window().deviceScale);
    if (end) taps.stays(rest.pointer, end.x, end.y, (x, y) => stick.rests(x, y));
    return releaseHand(c, taps, rest, rest.pointer, !!end, seconds, point => [...page.controls].reverse().find(t =>
      !t.unseen && point.x >= t.hit.x && point.x < right(t.hit) && point.y >= t.hit.y && point.y < foot(t.hit)) ?? null, end);
  }
  const contact = begin();
  expect(targets(present(c, contact).page)).toEqual(targets(start.page));
  c.handRested(restData().longPressS);
  expect(c.ui().handDetail).toEqual({ card: 1 });
  c.handFocus(controls.find(t => t.id === 'card:2')!);
  const mixed = present(c, contact);
  expect(strip(mixed.file).children![0]!.name).toBe('detail of ' + owner.name);
  expect(targets(mixed.page)).toEqual(targets(start.page));
  c.handFocus(null);
  const reading = present(c, contact);
  const b = captureHandFaces(c.state()!)[1]!.mount!.benefit;
  expect(written(reading.page, area(strip(reading.file).box!))).toContain(clean(words(b.key, b.vars)));
  expect(targets(reading.page)).toEqual(targets(start.page));
  const old = bind(c, { ...contact, tap: null });
  expect(handPortal(old.request, old.read)).toBeNull();
  expect(lift(reading.page, restData().longPressS, p)).toBeNull();
  expect(c.ui().handDetail).toBeNull();
  expect(targets(present(c).page)).toEqual(targets(start.page));
  expect(lift(present(c, begin()).page, 0, next)).toBeNull();
  expect(lift(present(c, begin()).page, 0, null)).toBeNull();
  expect(costs(c)).toBe(before);
  const fresh = present(c, begin());
  const tap = lift(fresh.page, 0, p);
  expect(tap?.id).toBe(owner.id);
  expect(c.act(tap!.id)).toBe('input');
});

it('Missing receipts and interference cannot promote a different landing or grant the hand', () => {
  const c = open(), before = costs(c);
  const { request, read } = bind(c);
  expect(handPortal({ ...request, held: false }, read)).toBeNull();
  for (const [moment, scale] of [[HAND_MOMENTS.first, 100], [HAND_MOMENTS.first, 125], [HAND_MOMENTS.second, 125]] as const)
    expect(handPortal(request, (id, m, f, n) => m === moment && n === scale ? null : read(id, m, f, n))).toBeNull();
  const altered = structuredClone(request.carried);
  altered.elements.find(k => k.name === 'tool skip')!.children!.find(k => k.text_key === 'run.card.tool_skip_xp')!.vars!.xp = 0;
  expect(handPortal({ ...request, carried: altered }, read)).toBeNull();
  const previous = compose(request.carried, request.layout, request.options);
  const target = previous.controls.find(t => t.id === 'card:0')!;
  c.handFocus(target);
  const crossed = bind(c, null, { id: target.id, previous });
  expect(handPortal(crossed.request, crossed.read)).toBeNull();
  const old = present(c, null, null, false);
  const banish = old.page.controls.find(t => t.id === 'run.card.tool_banish')!;
  expect(c.act(banish.id)).toBe('screen');
  expect(c.ui().handMode).toBe('banish');
  expect(old.frame.current(old.request.room.file, old.page)).toBe(false);
  expect(handPortal(old.request, old.read)).toBeNull();
  expect(c.act(banish.id)).toBe('screen');
  expect(c.ui().handMode).toBe('pick');
  expect(costs(c)).toBe(before);
  const fresh = present(c, null, null, false);
  const win = windowOf('wide');
  c.setWindow({ ...win, width: win.width + 2 * win.deviceScale });
  for (let n = 0; n < handLimit() && (c.layout() === fresh.layout || c.state()!.run.frozen); n++) c.step();
  expect(c.layout()).not.toBe(fresh.layout);
  expect(fresh.frame.current(fresh.request.room.file, fresh.page)).toBe(false);
  expect(handPortal(fresh.request, fresh.read)).toBeNull();
  const changed = bind(c);
  expect(handPortal(changed.request, changed.read)).toBeNull();
  expect(seen(c)).toEqual([]);
});

it('An interruption invalidates the old seal and pause preserves every choice and charge', () => {
  const c = open(), old = present(c, null, null, false);
  const keep = () => structuredClone([hand(c), c.state()!.charges, c.state()!.xp, seen(c)]);
  const before = keep();
  c.setControllerLost(true);
  expect(c.ui().controllerLost).toBe(true);
  expect(handPortal(old.request, old.read)).toBeNull();
  expect(old.frame.current(old.request.room.file, old.page)).toBe(false);
  expect(c.act('run.ctrl.lost_resume')).toBe('screen');
  expect(old.frame.current(old.request.room.file, old.page)).toBe(false);
  expect(c.act('pause')).not.toBe('none');
  c.step();
  expect(c.state()!.run.pause).not.toBeNull();
  expect(handPortal({ ...old.request, state: c.state(), ui: c.ui() }, old.read)).toBeNull();
  expect(keep()).toEqual(before);
});

it('A real wide remap remains legible and an invisible submission earns nothing at close', () => {
  const c = wide();
  c.setTextSize(125);
  c.setAttached({ keyboard: true, controller: true });
  const action = Object.entries(SETTINGS_OPENS).find(([, id]) => id === 'remap_keys')![0];
  for (const id of [SETTINGS, 'menu.settings.group_controls', action]) expect(c.act(id)).toBe('screen');
  if ((c.view() as RemapView).device !== 'keyboard') expect(c.act(CONTROL.tab.keyboard)).toBe('screen');
  expect(c.act(slotControl('reroll', 0))).toBe('screen');
  const menu = new Focus();
  const heard = keyIntent('PageDown', 'listen', false, c.bindings())!;
  expect(heard.kind).toBe('heard');
  expect(takeIntent(c, menu, composed(c).controls, heard)).toBe('screen');
  for (const id of ['settings', 'title']) {
    expect(takeIntent(c, menu, composed(c).controls, keyIntent('Escape', 'page', false, c.bindings())!)).toBe('screen');
    expect(c.screen().id).toBe(id);
  }
  open(c);
  const { page } = present(c, null, null, false);
  const tool = page.controls.find(t => t.name === 'tool reroll')!;
  const cap = ink(page).find(t => t.text === 'PageDown')!;
  expect(inside(cap.rect, tool.drawn)).toBe(true);
  expect(cap.fit ?? 1).toBe(1);
  expect(tool.hit).toEqual(tool.drawn);
  expect(page.controls.filter(t => t.id !== tool.id).every(t => apart(t.hit, tool.hit))).toBe(true);
  const take = page.controls.find(t => t.id === 'card:0' && t.enabled && !t.unseen)!;
  expect(c.pressed()).toBe(true);
  expect(c.act(take.id)).toBe('input');
  for (let n = 0; n < handLimit() && hand(c)?.handNo === FIRST; n++) c.step();
  expect(hand(c)?.handNo).not.toBe(FIRST);
  expect(seen(c)).toEqual([]);
});
