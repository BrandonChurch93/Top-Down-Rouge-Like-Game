import './fit/limit-loop';
import { beforeAll, expect, it } from 'vitest';
import { createCore, releaseHand, type Core } from '../../src/app/core';
import { drawCistern, type CisternDraw } from '../../src/app/hand-cistern';
import { secondFinger } from '../../src/app/inputs/lists';
import { playerStick } from '../../src/app/inputs/touch';
import { coins, count, healthVars, named, rankPlaces } from '../../src/ui/bind';
import { TapWatch } from '../../src/app/inputs/tap';
import { settingNumber } from '../../src/data/index';
import { cardTold } from '../../src/sim/cards/told';
import type { HandCard } from '../../src/sim/contract/types';
import { factsOf } from '../../src/sim/weapons/recipes';
import { iconWidth } from '../../src/ui/beside';
import { handRoom, handRoomPct } from '../../src/ui/binders/first-hand-lesson';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { PANE } from '../../src/ui/binders/hand-detail';
import { handCards } from '../../src/ui/binders/hand-parts';
import { CARD_TOOLS, FIRST, FIRST_CARD, HAND_MOMENTS, platesOf, screens } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { bodyLines, partnerItems, partnerLine } from '../../src/ui/card-lines';
import { pctOf } from '../../src/ui/chest-extras';
import { compose, type Composed, type ComposeOptions, type Control, type Item } from '../../src/ui/compose';
import { formMoment, HAND_STANDARD } from '../../src/ui/flow';
import { itemAddress, itemOf } from '../../src/ui/item-art';
import { COMMITTED, COMMITTED_FAULTS, rowOf, wellOf } from '../../src/ui/kit-register';
import inputs from '../../src/ui/lay-hand.inputs.json';
import { loadedLayout, loadLayout, type LayoutFile } from '../../src/ui/layouts';
import { lineMeasure, widths } from '../../src/ui/own-words';
import { pinnedRect, textScales, type Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, SEED, stepTo, windowOf } from '../app/helpers';
const scale = Math.max(...textScales()), pct = pctOf(scale), family = 'ipad';
const long = () => settingNumber('level_up_long_press_s');
const seen = (c: Core) => (c.ui().lessonsSeen ?? []).filter(k => k === FIRST_CARD || k === CARD_TOOLS);
const picks = (c: Core) => c.replay()!.inputs.flatMap(i => i.type === 'pick' ? [i.position] : []);
const clean = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/g, ' ').trim();
const ink = (i: Item): i is Extract<Item, { kind: 'text' }> => i.kind === 'text' && i.alpha > 0 && i.color.alpha > 0;
const foot = (r: Rect) => r.y + r.height;
const edge = (r: Rect) => r.x + r.width;
const meets = (a: Rect, b: Rect) => a.x < edge(b) && b.x < edge(a) && a.y < foot(b) && b.y < foot(a);
const regions = (t: Control) => [t.drawn, t.hit, ...t.over.filter(i => i.alpha > 0).map(i => i.rect)];
const rows = (p: Composed) => p.controls.filter(t => t.id.startsWith('card:') && t.name !== PANE);
const targets = (p: Composed) => p.controls.map(({ over: _paint, ...t }) => t);
beforeAll(async () => {
  await widths();
  for (const m of Object.values(HAND_MOMENTS)) for (const n of [handRoomPct(), pct])
    await loadLayout(screens[0], m, family, n);
  await loadLayout(HAND_STANDARD.id, HAND_STANDARD.moment, family, pct);
  expect(COMMITTED_FAULTS).toEqual([]);
  expect(pct).toBe(150);
});
function bind(c: Core) {
  const screen = c.screen(), state = c.state()!, ui = c.ui(), lay = c.layout();
  expect([lay.family, c.store.textSizePct()]).toEqual([family, pct]);
  const sibling = (m: string) => loadedLayout(screen.id, m, lay.family, pct);
  const source = sibling(formMoment(screen.id, screen.moment!, lay.family, pct))!;
  const room = roomUnderBanner(screen.id, source, screen.moment, c.banner(), sibling);
  expect(room.file).toBe(source);
  const view = c.view(), flashing = c.flashing();
  const laid = bound(screen.id, source, state, ui, !c.fixed(), room.sibling, view, flashing);
  const options: ComposeOptions = { overScene: true, words, nameOf, scroll: {}, shut: c.shut,
    deviceScale: c.window().deviceScale, cut: p => COMMITTED.parts[p] !== undefined,
    well: (p, r) => wellOf(COMMITTED, p, r), iconWidth: (p, h) => iconWidth(COMMITTED, p, h) };
  const seal = () => JSON.stringify([source, laid, state, ui, lay, c.replay()!.inputs]);
  const paint = (file: LayoutFile) => compose(file, lay, options);
  const first = (contact: CisternDraw['contact']) => drawCistern(laid,
    { core: c, room, state, facts: ui, view, flashing, contact });
  return { c, source, laid, state, ui, lay, options, seal, paint, first };
}
type Bound = ReturnType<typeof bind>;

function picture(f: Bound, file: LayoutFile) {
  const { c, lay, source, paint } = f;
  const key = JSON.stringify([c.screen(), false, lay, pct, f.options.scroll, c.saveStands(), file.elements]);
  const seal = c.prepareHand(source, file);
  const page = paint(file);
  for (const i of page.items) if (i.kind !== 'text' && i.piece &&
      ['plate.lesson', 'badge.count', 'slot.hud'].includes(i.piece.part)) expect(rowOf(COMMITTED, i.piece)).not.toBeNull();
  const frame = seal?.(page) ?? null;
  if (!frame) throw new Error('The admitted hand must have a current receipt');
  expect(frame.current(source, page)).toBe(true);
  return { key, page, frame, file, source };
}
type Shot = ReturnType<typeof picture>;

function press(c: Core, v: Shot, at: number) {
  const row = rows(v.page)[at]!, taps = new TapWatch();
  const { id, enabled, hit } = row, pointer = v.page.controls.indexOf(row);
  const p = { x: hit.x + hit.width / 2, y: hit.y + hit.height / 2 };
  const find = (page: Composed, q: typeof p) => [...page.controls].reverse().find(t => t.enabled && !t.unseen &&
    q.x >= t.hit.x && q.x < edge(t.hit) && q.y >= t.hit.y && q.y < foot(t.hit)) ?? null;
  expect(id).toBe('card:' + at);
  expect(find(v.page, p)).toBe(row);
  expect(c.pressed(p)).toBe(true);
  expect(c.handRest(row)).toBe(true);
  taps.begin({ id, pointer, screen: c.screen().id + '/' + c.screen().moment, ...p,
    along: (p.x - row.drawn.x) / row.drawn.width });
  const rest = { pointer, id, enabled };
  const up = (page: Composed, time: number) => releaseHand(c, taps, rest, pointer, true, time, q => find(page, q), p);
  const cancel = () => releaseHand(c, taps, rest, pointer, false, long(), q => find(v.page, q), null);
  const slide = (page: Composed) => {
    const stick = playerStick(name => c.store.setting(name));
    stick.fit(c.layout().scale * c.window().deviceScale);
    const end = { x: 0, y: 0 };
    expect(taps.stays(pointer, end.x, end.y, (x, y) => stick.rests(x, y))).toBe(false);
    return releaseHand(c, taps, rest, pointer, true, long(), q => find(page, q), end);
  };
  return { up, cancel, slide, contact: { rest, taps, page: v.page, frame: v.frame } };
}
function inspect(f: Bound, v: Shot, baseline: Shot, card: HandCard, at: number) {
  const { page, file } = v, { lay, state } = f, unit = lay.pxPerUnit;
  const key = FIRST_CARD;
  const labels = page.items.filter(ink);
  expect(targets(page)).toEqual(targets(baseline.page));
  expect(rows(page)).toEqual(rows(baseline.page));
  expect(file.elements.some(e => !e.hidden && e.name.startsWith('detail '))).toBe(false);
  expect(platesOf(file.elements).flatMap(p => p.lines.map(l => l.text_key))).toEqual([key]);
  const plates = page.items.filter(i => i.kind === 'rect' && i.alpha > 0 && i.piece?.part === 'plate.lesson');
  expect(plates).toHaveLength(1);
  const plate = plates[0]!.rect;
  const caption = labels.filter(i => clean(i.text) === clean(words(key)));
  expect(caption).toHaveLength(1);
  expect(meets(caption[0]!.rect, plate)).toBe(true);
  expect(page.controls.flatMap(regions).some(r => meets(r, plate))).toBe(false);
  const other = f.paint({ ...file, elements: file.elements.filter(e => e.part !== 'plate.lesson') });
  expect(other.items.some(i => i.alpha > 0 && meets(i.rect, plate) &&
    !(i.kind === 'rect' && !i.piece && i.rect.width === lay.widthPx && i.rect.height === lay.heightPx))).toBe(false);
  const cards = page.controls.filter(t => t.id.startsWith('card:')).flatMap(regions);
  const gap = (Math.min(...cards.map(r => r.y)) - foot(plate)) / unit;
  expect(gap).toBeGreaterThanOrEqual(handRoom(loadedLayout(screens[0], HAND_MOMENTS.first, family, handRoomPct())!)!);
  const tools = page.controls.filter(t => t.name.startsWith('tool '));
  expect(tools).toHaveLength(4);
  expect(tools.flatMap(regions).some(r => cards.some(k => meets(k, r)))).toBe(false);
  const pane = page.controls.find(t => t.name === PANE)!;
  expect(pane.id).toBe('card:' + f.ui.handOpen);
  expect(rows(page).flatMap(regions).some(r => regions(pane).some(k => meets(k, r)))).toBe(false);
  const box = pane.drawn;
  const inside = labels.filter(i => meets(i.rect, box) && i.rect.y >= box.y);
  const { kind, item, rank, isNew } = card;
  const actual = inside.map(i => clean(i.text));
  const expected = [nameOf(item!), isNew ? words('run.card.rank_new') : words('run.card.rank_change', { from: rank - 1, to: rank })];
  if (kind === 'weapon') expected.push(words('card.element.' + factsOf(item!)!.element.toLowerCase()));
  for (const line of bodyLines(kind, item, rank, state.meta.level.land)) expected.push(words(line.key, line.vars));
  const mount = cardTold(state, card).mount;
  if (mount) expected.push(words('card.mutation.stage', { n: mount.stage }), words('card.mutation.' + mount.id + '.name'),
    words('card.mutation.' + mount.id + '.line'));
  const partner = partnerLine(kind, item);
  if (partner) expected.push(words('run.card.partner_evo'), words(partner.key, partner.vars));
  expect([...actual].sort()).toEqual(expected.map(clean).sort());
  const children = file.elements.find(e => e.name === PANE)!.children!.filter(e => !e.hidden && (e.opacity ?? 1) > 0);
  const tags = handCards(file.elements)[at]!.children!.filter(e => !e.hidden && e.name.startsWith('badge '));
  expect(children.filter(e => e.name.startsWith('badge '))).toEqual(tags);
  expect(children.filter(e => e.text_key === 'card.mutation.stage' && e.icon)).toHaveLength(mount ? 1 : 0);
  const rankMarks = children.flatMap(e => e.children ?? []).filter(e => e.part === 'pips' && !e.hidden);
  expect(rankMarks).toHaveLength(settingNumber('rank_cap'));
  expect(rankMarks.filter(p => p.state?.includes('filled'))).toHaveLength(rank);
  expect(rankMarks[rank - 1]!.state).toBe('star filled');
  expect(children.some(e => e.text_key === 'run.card.mutation_line')).toBe(false);
  const ids = [item!, ...partnerItems(kind, item)];
  expect(children.flatMap(e => e.picture ? [itemOf(e.picture)] : []).sort()).toEqual([...ids].sort());
  const pictures = page.items.flatMap(i => i.kind !== 'text' && i.art && i.alpha > 0 && meets(i.rect, box) ? [i] : []);
  expect(pictures.map(i => i.art!.address).sort()).toEqual(ids.map(id => itemAddress(id)).sort());
  for (const i of [...inside, ...caption]) {
    expect(i.clip).toBeUndefined();
    expect(i.fit ?? 1).toBeGreaterThanOrEqual(1);
    const lines = i.told ?? [i.text];
    expect(lines.length).toBeLessThanOrEqual(i.lines);
    expect(clean(lines.join(' '))).toBe(clean(i.text));
    const measure = lineMeasure('ink_text', i.weight, i.tracking)!;
    for (const line of lines) expect(measure(line, i.sizePx)).toBeLessThanOrEqual(i.rect.width + 0.02);
  }
  const obstacles = [...inside, ...pictures];
  for (const [i, part] of obstacles.entries()) {
    const r = part.rect;
    expect(r.x >= box.x && r.y >= box.y && edge(r) <= edge(box) && foot(r) <= foot(box)).toBe(true);
    expect(obstacles.slice(i + 1).some(k => meets(r, k.rect))).toBe(false);
    if (part.kind === 'text') expect(part.sizePx / unit).toBeGreaterThanOrEqual(inputs.floors.text_pt * scale);
  }
  return { gap, text: inside.map(i => [clean(i.text), (i.told ?? [i.text]).length, i.sizePx / unit]),
    bottom: (foot(box) - Math.max(...obstacles.map(i => foot(i.rect)))) / unit };
}

// Recheck the real HUD receipts as well as the unchanged control geometry.
// A body line occupying a slot, label or lesson is not a successful fit.
function hud(f: Bound, v: Shot) {
  const { file, page } = v, { state, lay } = f;
  const readings = [
    ['health', healthVars(state.rider)], ['level', { run_level: state.xp.level }],
    ['gold', { gold: coins(state.gold.collected) }], ['kills', { kills: count(state.stats.kills) }],
  ] as const;
  const labels = readings.map(([key, vars]) => {
    const label = named(file.elements, key)!;
    expect(label.vars).toEqual(vars);
    const text = words('run.hud.' + key, vars);
    const matches = page.items.filter(ink).filter(i => i.text === text);
    expect(matches.length).toBeGreaterThan(0);
    return matches.map(i => [i.text, i.rect, i.sizePx]);
  });
  expect(named(file.elements, 'health bar fill')!.amount).toBeCloseTo(state.rider.hp / state.rider.maxHp);
  const slots = file.elements.filter(e => /^(weapon|relic) slot \d+$/.test(e.name));
  expect(slots).toHaveLength(12);
  const held = slots.map(slot => {
    const [kind, , place] = slot.name.split(' ');
    const owner = (kind === 'weapon' ? state.build.weapons : state.build.relics)[Number(place) - 1];
    const [x, y, width, height] = slot.box as [number, number, number, number];
    const box = pinnedRect(lay, { x, y, width, height }, 'top_left');
    const shown = page.items.filter(i => i.kind !== 'text' && i.alpha > 0 && meets(i.rect, box));
    expect(shown.flatMap(i => i.kind !== 'text' && i.piece?.part === 'slot.hud' ? [i.rect] : [])).toEqual([box]);
    const pips = rankPlaces(slot);
    expect(pips.filter(p => p.state?.includes('filled'))).toHaveLength(owner?.rank ?? 0);
    expect(shown.flatMap(i => i.kind !== 'text' && i.piece?.part === 'pips' ? [i.piece.state] : []))
      .toEqual(pips.map(p => p.state));
    const icons = shown.flatMap(i => i.kind !== 'text' && i.art ? [i.art.address] : []);
    expect(icons).toEqual(owner ? [itemAddress(owner.item)] : []);
    return [slot.name, box, icons, pips.map(p => p.state)];
  });
  return { labels, held };
}

function standing(c: Core) {
  const f = bind(c), saved = f.seal(), file = f.first(null);
  expect(saved === f.seal()).toBe(true);
  expect(file !== f.laid, 'All three earned first-hand reads must be admitted before any press').toBe(true);
  const v = picture(f, file);
  expect(targets(v.page)).toEqual(targets(f.paint(f.laid)));
  return { ...v, hud: hud(f, v) };
}

function submit(v: Shot, visible: boolean) {
  const returns: Composed[] = [];
  v.frame.submit(v.page, { visible: () => visible, render(page) { returns.push(page); return page; } });
  expect(returns).toHaveLength(1);
  expect(returns[0]).toBe(v.page);
}

function ride() {
  const seed = SEED + 2;
  expect(seed).toBe(20261204);
  const c = createCore({ window: windowOf(family), seed, handMoment: true });
  c.setTextSize(pct);
  c.act('menu.title.ride');
  stepTo(c, HAND_STANDARD.id);
  const state = c.state()!, hand = state.run.overlay;
  if (hand?.kind !== 'hand') throw new Error('No earned deal');
  for (let i = 0; i < handLimit() && (state.run.gateTick < hand.inputFrom ||
    state.run.frozen || c.ui().handMoment?.name !== 'rest'); i++) c.step();
  expect(c.screen()).toMatchObject(HAND_STANDARD);
  expect(c.ui().handMoment?.name).toBe('rest');
  expect(state.run.frozen).toBe(false);
  expect(state.run.gateTick).toBeGreaterThanOrEqual(hand.inputFrom);
  expect(hand.handNo).toBe(FIRST);
  expect(hand.cards).toHaveLength(3);
  expect(c.ui().handOpen).toBe(0);
  expect(hand.cards[0]).toMatchObject({ kind: 'weapon', item: 'iron_bulwark' });
  const offers = hand.cards.map(card => ({ item: card.item, rank: card.rank, mount: cardTold(state, card).mount }));
  expect(offers[0]!.mount).toBeNull();
  expect(offers.slice(1).some(o => o.mount !== null)).toBe(true);
  const f = bind(c), host = f.laid.elements.find(e => e.name === PANE)!;
  expect(host.control).toBe('card:0');
  const feet = host.children!.filter(e => e.text_key === 'run.card.mutation_line');
  expect(feet).toHaveLength(1);
  expect(feet[0]!.hidden).toBe(true);
  expect(seen(c)).toEqual([]);
  expect(picks(c)).toEqual([]);
  const before = f.seal();
  expect(f.first('mixed')).toBe(f.laid);
  expect(f.seal() === before).toBe(true);
  console.log('earned before admission', JSON.stringify({ seed, pct, opened: c.ui().handOpen, offers, hidden: feet[0]!.hidden }));
  const charges = structuredClone(state.charges);
  const stable = () => JSON.stringify([hand, state.build, state.charges, state.rider.hp,
    c.replay()!.inputs, c.ui().handOpen, seen(c)]);
  return { c, state, hand, charges, stable };
}

function close(r: ReturnType<typeof ride>, credited: boolean) {
  const { c, state, charges, hand } = r;
  expect(seen(c)).toEqual([]);
  expect(picks(c)).toEqual([]);
  const v = standing(c), tap = press(c, v, 0).up(v.page, long() / 2)!;
  expect(tap.id).toBe('card:0');
  expect(c.act(tap.id, tap.along)).toBe('input');
  c.step();
  expect(c.ui().handMoment?.name).toBe('choice');
  expect(v.frame.current(v.source, v.page)).toBe(false);
  submit(v, true);
  for (let i = 0; i < handLimit() && state.run.overlay === hand; i++) c.step();
  expect(state.run.overlay).not.toBe(hand);
  expect(picks(c)).toEqual([0]);
  expect(state.charges).toEqual(charges);
  expect(state.build.weapons.find(w => w.item === hand.cards[0]!.item)?.rank).toBe(hand.cards[0]!.rank);
  expect(seen(c)).toEqual(credited ? [FIRST_CARD] : []);
  console.log('fresh pick', JSON.stringify({ credited, seen: seen(c), picks: picks(c) }));
}

it('Iron Bulwark stays open while each earned tablet offer tells its own full benefit before a fresh choice', () => {
  const r = ride(), { c, hand, stable } = r, untouched = stable();
  for (const [at, card] of hand.cards.entries()) {
    const base = standing(c), down = press(c, base, at);
    c.handRested(long());
    expect(c.ui().handDetail).toEqual({ card: at });
    expect(c.ui().handOpen).toBe(0);
    const f = bind(c), before = f.seal(), file = f.first(down.contact);
    expect(f.seal() === before).toBe(true);
    expect(file !== f.laid).toBe(true);
    const held = picture(f, file);
    const measured = inspect(f, held, base, card, at);
    expect(hud(f, held)).toEqual(base.hud);
    expect(held.page.controls.filter(t => t.name !== PANE)).toEqual(base.page.controls.filter(t => t.name !== PANE));
    console.log('earned detail', JSON.stringify({ at, ...measured }));
    submit(held, true);
    expect(down.up(held.page, long())).toBeNull();
    expect(c.ui().handDetail ?? null).toBeNull();
    expect(stable() === untouched).toBe(true);
    expect(standing(c).key === base.key).toBe(true);
  }
  close(r, true);

  const covered = ride(), other = covered.c, prior = covered.stable();
  const base = standing(other), down = press(other, base, 1);
  other.handRested(long());
  const f = bind(other), held = f.first(down.contact);
  expect(held !== f.laid).toBe(true);
  const read = picture(f, held);
  submit(read, false);
  expect(down.slide(read.page)).toBeNull();
  expect(other.ui().handDetail ?? null).toBeNull();
  const restored = standing(other);
  expect(restored.key === base.key).toBe(true);
  const cancelled = press(other, restored, 2);
  other.handRested(long());
  expect(secondFinger(cancelled.contact.rest, cancelled.contact.taps,
    restored.page.controls.indexOf(rows(restored.page)[1]!), false)).toBe(true);
  const mixed = bind(other);
  expect(mixed.first('mixed')).toBe(mixed.laid);
  expect(cancelled.cancel()).toBeNull();
  expect(covered.stable() === prior).toBe(true);
  close(covered, false);

  const last = ride(), stale = standing(last.c);
  last.c.setWindow(windowOf('wide'));
  expect(stale.frame.current(stale.source, stale.page)).toBe(false);
  submit(stale, true);
  expect(seen(last.c)).toEqual([]);
  expect(picks(last.c)).toEqual([]);
  expect(last.state.charges).toEqual(last.charges);
});
