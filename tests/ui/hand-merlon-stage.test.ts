// A carried, earned second deal. Model the page's pointer and synchronous
// display callbacks; no DOM, renderer, saved account or second level fixture.
import { beforeAll, expect, it } from 'vitest';
import { createCore, releaseHand, type Core } from '../../src/app/core';
import { restData } from '../../src/app/hand-moment/data';
import { TapWatch } from '../../src/app/inputs/tap';
import { playerStick } from '../../src/app/inputs/touch';
import { overRide } from '../../src/app/title-art';
import { settingNumber } from '../../src/data/index';
import { SKIP_FLOOR_XP } from '../../src/sim/cards/index';
import { cardTold } from '../../src/sim/cards/told';
import { ticksOf } from '../../src/sim/contract/index';
import { STEER_GRID } from '../../src/sim/contract/inputs';
import type { HandCard } from '../../src/sim/contract/types';
import { iconWidth } from '../../src/ui/beside';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { PANE } from '../../src/ui/binders/hand-detail';
import { handCards } from '../../src/ui/binders/hand-parts';
import { CARD_TOOLS, FIRST, FIRST_CARD, HAND_MOMENTS, platesOf, screens } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { bodyLines, partnerItems, partnerLine } from '../../src/ui/card-lines';
import { pctOf } from '../../src/ui/chest-extras';
import { compose, type Composed, type ComposeOptions, type Control, type Item } from '../../src/ui/compose';
import { HAND_STANDARD } from '../../src/ui/flow';
import { itemOf } from '../../src/ui/item-art';
import { COMMITTED, wellOf } from '../../src/ui/kit-register';
import inputs from '../../src/ui/lay-hand.inputs.json';
import { loadLayout, loadedLayout, type LayoutFile } from '../../src/ui/layouts';
import { lineMeasure, widths } from '../../src/ui/own-words';
import { textScales, type Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, SEED, stepTo, windowOf } from '../app/helpers';

const family = 'ipad', scale = Math.max(...textScales()), pct = pctOf(scale);
const seen = (c: Core) => c.ui().lessonsSeen?.filter(k => k === FIRST_CARD || k === CARD_TOOLS) ?? [];
const picks = (c: Core) => c.replay()!.inputs.flatMap(i => i.type === 'pick' ? [i.position] : []);
const rows = (p: Composed) => p.controls.filter(t => t.id.startsWith('card:') && t.name !== PANE);
const pane = (p: Composed) => p.controls.find(t => t.name === PANE)!;
const ink = (i: Item): i is Extract<Item, { kind: 'text' }> => i.kind === 'text' && i.alpha > 0 && i.color.alpha > 0;
const clean = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/g, ' ').trim();
const right = (r: Rect) => r.x + r.width, foot = (r: Rect) => r.y + r.height;
const centre = (r: Rect) => ({ x: r.x + r.width / 2, y: r.y + r.height / 2 });
const meets = (a: Rect, b: Rect) => a.x < right(b) && b.x < right(a) && a.y < foot(b) && b.y < foot(a);
const inside = (p: Composed, r: Rect) => p.items.filter(ink).filter(i => meets(i.rect, r)).map(i => clean(i.text));
// The contact boxes do not change. The pane's projecting art is the
// held row's, not the open row's; check it piece for piece below.
const targets = (p: Composed) => p.controls.map(t => [t.id, t.name, t.enabled, t.unseen, t.hit, t.drawn,
  t.name === PANE ? null : t.over.map(i => i.rect)]);
beforeAll(async () => {
  await widths();
  for (const m of Object.values(HAND_MOMENTS)) for (const s of [textScales()[0]!, scale])
    await loadLayout(screens[0], m, family, pctOf(s));
  await loadLayout(HAND_STANDARD.id, HAND_STANDARD.moment, family, pct);
});

function bind(core: Core) {
  const state = core.state()!, ui = core.ui(), screen = core.screen(), layout = core.layout();
  const sibling = (m: string) => loadedLayout(screen.id, m, layout.family, core.store.textSizePct());
  const room = roomUnderBanner(screen.id, sibling(screen.moment!)!, screen.moment, core.banner(), sibling);
  const view = core.view(), flashing = core.flashing();
  const carried = overRide(bound(screen.id, room.file, state, ui, !core.fixed(), room.sibling, view, flashing));
  const options: ComposeOptions = {
    overScene: true, deviceScale: core.window().deviceScale, scroll: {}, words, nameOf, shut: core.shut,
    cut: part => !!COMMITTED.parts[part], well: (p, r) => wellOf(COMMITTED, p, r),
    iconWidth: (p, h) => iconWidth(COMMITTED, p, h),
  };
  return { core, state, ui, screen, layout, room, view, flashing, carried, options, held: true };
}
type Frame = ReturnType<typeof bind>;
const stock = (f: Frame) => compose(f.carried, f.layout, f.options);
const visible = { visible: () => true, render: (p: Composed) => p };
function picture(f: Frame, file: LayoutFile, available = true) {
  const { core, layout, screen, options, room } = f;
  const key = JSON.stringify([screen, false, layout, core.store.textSizePct(), options.scroll, core.saveStands(), file.elements]);
  const seal = core.prepareHand(room.file, file);
  const page = compose(file, layout, options);
  const kitHolds = (p: Composed, content: string) => available && p === page && content === key;
  return { page, receipt: kitHolds(page, key) ? seal?.(page) ?? null : null };
}
function ready(c: Core, no: number) {
  const state = c.state()!;
  for (let step = 0; step < handLimit(); step++) {
    const hand = state.run.overlay;
    if (hand?.kind === 'hand' && hand.handNo === no && state.run.gateTick >= hand.inputFrom &&
        c.ui().handMoment?.name === 'rest' && !state.run.frozen) return hand;
    if (no > FIRST && !hand && state.run.pause === null) {
      // As in the Dais witness, actually ride to the nearest gem.
      const p = state.rider.pos;
      let best = Infinity, x = 0, y = 0;
      for (const { pos } of state.field.gems) {
        const dx = pos.x - p.x, dy = pos.y - p.y, d = Math.hypot(dx, dy);
        if (d <= 0 || d >= best) continue;
        best = d;
        x = Math.round(dx / d * STEER_GRID) + 0;
        y = Math.round(dy / d * STEER_GRID) + 0;
      }
      c.steer(x, y);
    }
    if (!c.step()) break;
  }
  throw new Error('No open earned hand ' + no);
}
function second() {
  const c = createCore({ window: windowOf(family), handMoment: true, seed: SEED });
  c.setTextSize(pct);
  c.act('menu.title.ride');
  stepTo(c, HAND_STANDARD.id);
  ready(c, FIRST);
  const first = bind(c), { page, receipt } = picture(first, first.carried);
  expect(page.items.filter(ink).filter(i => clean(i.text) === words(FIRST_CARD))).toHaveLength(1);
  receipt!.submit(page, visible);
  expect(seen(c)).toEqual([]);
  expect(c.act(rows(page)[0]!.id)).toBe('input');
  const hand = ready(c, FIRST + 1);
  c.steer(0, 0);
  expect(c.replay()!.inputs.some(i => i.type === 'steer' && (i.x !== 0 || i.y !== 0))).toBe(true);
  expect(seen(c)).toEqual([FIRST_CARD]);
  expect(hand.cards).toHaveLength(settingNumber('hand_size'));
  return { c, hand };
}

function land(c: Core, at: number, choose: (page: Composed) => Control = p => rows(p)[at]!) {
  const initial = bind(c), previous = stock(initial), target = choose(previous);
  const taps = new TapWatch(), p = centre(target.hit);
  const rest = { pointer: 1, id: target.id, enabled: target.enabled };
  expect(c.handRest(target)).toBe(true);
  taps.begin({ ...p, id: target.id, pointer: rest.pointer, screen: c.screen().id + '/' + c.screen().moment, along: undefined });
  const contact = () => ({ previous, rest, tap: taps.waiting(rest.pointer) });
  const stick = playerStick(name => c.store.setting(name));
  stick.fit(c.layout().scale * c.window().deviceScale);
  function slide(end: typeof p) {
    return taps.stays(rest.pointer, end.x, end.y, (dx, dy) => stick.rests(dx, dy));
  }
  function lift(page: Composed, seconds: number, end: typeof p | null = p) {
    if (end) slide(end);
    return releaseHand(c, taps, rest, rest.pointer, end !== null, seconds, point =>
      [...page.controls].reverse().find(t => !t.unseen && point.x >= t.hit.x && point.x < right(t.hit)
        && point.y >= t.hit.y && point.y < foot(t.hit)) ?? null, end);
  }
  return { initial, previous, contact, slide, lift, target };
}
type Landing = ReturnType<typeof land>;
function start(_landing: Landing) {
  return (f: Frame) => f.carried;
}
function dwell(c: Core) {
  for (let i = 0; i < ticksOf(restData().longPressS); i++) expect(c.step()).toBe(true);
  c.handRested(restData().longPressS);
}
function finish(c: Core) {
  const old = c.state()!.run.overlay, before = picks(c), at = c.ui().handOpen!;
  const fresh = land(c, at);
  const tap = fresh.lift(fresh.previous, 0);
  expect(tap?.id).toBe(fresh.target.id);
  expect(c.act(tap!.id)).toBe('input');
  for (let i = 0; i < handLimit() && c.state()!.run.overlay === old; i++) if (!c.step()) break;
  expect(picks(c)).toEqual([...before, at]);
  return seen(c);
}
function checkBadges(f: Frame, file: LayoutFile, p: Composed, at: number) {
  const bay = pane(p), row = rows(p)[at]!, safe = f.layout.safe;
  const expected = handCards(f.carried.elements)[at]!.children!.filter(e => !e.hidden && e.name.startsWith('badge '));
  const badges = file.elements.find(e => e.name === PANE)!.children!.filter(e => e.name.startsWith('badge '));
  expect(badges).toEqual(expected);
  expect(new Set(badges.map(e => e.text_key)).size).toBe(badges.length);
  const keys = badges.map(e => clean(words(e.text_key!)));
  const art = bay.over.filter(i => i.alpha > 0);
  expect(art.filter(ink).map(i => clean(i.text))).toEqual(keys);
  expect(art.filter(i => i.kind === 'rect')).toHaveLength(keys.length);
  expect(art).toHaveLength(keys.length * 2);
  const local = (t: Control) => t.over.map(({ kind, rect }) => [kind, rect.x - t.drawn.x,
    rect.y - t.drawn.y, rect.width, rect.height]);
  expect(local(bay)).toEqual(local(row));
  const notPane = compose({ ...file, elements: file.elements.filter(e => e.name !== PANE) }, f.layout, f.options);
  const occupied = notPane.items.filter(i => i.alpha > 0 && !(i.kind === 'rect' && !i.piece &&
    i.rect.width === f.layout.widthPx && i.rect.height === f.layout.heightPx));
  for (const { rect } of art) {
    expect(rect.x).toBeGreaterThanOrEqual(Math.max(safe.x, bay.drawn.x));
    expect(right(rect)).toBeLessThanOrEqual(Math.min(right(safe), right(bay.drawn)));
    expect(rect.y).toBeGreaterThanOrEqual(safe.y);
    expect(foot(rect)).toBeLessThanOrEqual(Math.min(foot(safe), foot(bay.drawn)));
    expect(occupied.some(i => meets(i.rect, rect))).toBe(false);
    for (const other of p.controls.filter(t => t !== bay))
      expect([other.hit, other.drawn, ...other.over.map(i => i.rect)].some(r => meets(rect, r))).toBe(false);
  }
  for (const [i, badge] of art.filter(ink).entries()) {
    expect(badge.clip).toBeUndefined();
    expect(inside(p, badge.rect)).toEqual([keys[i]]);
    expect(art.filter(o => o.kind === 'rect' && meets(o.rect, badge.rect))).toHaveLength(1);
  }
}
function checkOffer(f: Frame, file: LayoutFile, p: Composed, card: HandCard, at: number) {
  const bay = pane(p).drawn, labels = inside(p, bay);
  const { item, kind, rank, isNew } = card;
  const facts = [nameOf(item!), isNew ? words('run.card.rank_new') : words('run.card.rank_change', { from: rank - 1, to: rank })];
  for (const line of bodyLines(kind, item, rank, f.state.meta.level.land)) facts.push(words(line.key, line.vars));
  const mount = cardTold(f.state, card).mount;
  if (mount) facts.push(words('card.mutation.stage', { n: mount.stage }), words('card.mutation.' + mount.id + '.name'),
    words('card.mutation.' + mount.id + '.line'));
  const partner = partnerLine(kind, item);
  if (partner) facts.push(words('run.card.partner_evo'), words(partner.key, partner.vars));
  for (const fact of facts) expect(labels).toContain(clean(fact));
  const parts = file.elements.find(e => e.name === PANE)!.children!;
  expect(parts.flatMap(e => e.picture ? [itemOf(e.picture)] : []).sort()).toEqual([item, ...partnerItems(kind, item)].sort());
  expect(parts.filter(e => e.name.startsWith('badge '))).toEqual(handCards(file.elements)[at]!.children!
    .filter(e => !e.hidden && e.name.startsWith('badge ')));
  expect(parts.flatMap(e => e.children ?? []).filter(e => e.part === 'pips' && e.state?.includes('filled'))).toHaveLength(rank);
  const text = p.items.filter(ink).filter(i => meets(i.rect, bay) && i.rect.y >= bay.y);
  for (const [i, word] of text.entries()) {
    expect(word.clip).toBeUndefined();
    expect(word.fit ?? 1).toBeGreaterThanOrEqual(1);
    expect(word.sizePx).toBeGreaterThanOrEqual(inputs.floors.text_pt * scale * f.layout.pxPerUnit);
    expect(clean((word.told ?? [word.text]).join(' '))).toBe(clean(word.text));
    const measure = lineMeasure('ink_text', word.weight, word.tracking)!;
    for (const row of word.told ?? [word.text]) expect(measure(row, word.sizePx)).toBeLessThanOrEqual(word.rect.width + 0.02);
    expect(right(word.rect)).toBeLessThanOrEqual(right(bay));
    expect(foot(word.rect)).toBeLessThanOrEqual(foot(bay));
    expect(text.slice(i + 1).some(other => meets(other.rect, word.rect))).toBe(false);
    expect(word.rect.x - right(rows(p)[at]!.hit)).toBeGreaterThanOrEqual(inputs.floors.finger_pt * f.layout.pxPerUnit / 2);
  }
}

it('reads the held second offer once beside all three choices for the full touch dwell', () => {
  const { c, hand } = second();
  const economics = () => JSON.stringify([hand.cards, c.state()!.charges, picks(c), c.ui().handOpen, seen(c)]);
  const before = economics();
  for (const at of [1, 2, 0]) {
    const landing = land(c, at), read = start(landing);
    dwell(c);
    expect(c.ui().handDetail).toEqual({ card: at });
    const f = bind(c), card = hand.cards[at]!;
    const snapshot = () => JSON.stringify([f.state, f.ui, f.layout, f.room.file, f.carried, landing.contact()]);
    const unchanged = snapshot(), file = read(f);
    expect(snapshot()).toBe(unchanged);
    const { page, receipt } = picture(f, file);
    const labels = inside(page, pane(page).drawn);
    console.log('Merlon', JSON.stringify({ tick: f.state.clock.tick, seed: SEED, at, cards: hand.cards.map(i =>
      [i.item, i.rank, cardTold(f.state, i).mount]), labels, controls: targets(page),
      lesson: platesOf(file.elements).map(p => p.plate.box), detail: file.elements.filter(e => e.name.startsWith('detail ')).map(e => e.box) }));
    expect(labels.filter(t => t === clean(nameOf(card.item!))), 'The side pane must identify the held choice once').toHaveLength(1);
    expect(targets(page)).toEqual(targets(landing.previous));
    checkBadges(f, file, page, at);
    if (at === 2) expect(pane(page).over.filter(ink)).toHaveLength(3);
    expect(file.elements.some(e => !e.hidden && e.name.startsWith('detail '))).toBe(false);
    expect(file.elements.filter(e => e.name === PANE)).toHaveLength(1);
    expect(rows(page)).toHaveLength(hand.cards.length);
    for (const [i, row] of rows(page).entries())
      expect(inside(page, row.drawn).filter(t => t === clean(nameOf(hand.cards[i]!.item!)))).toHaveLength(1);
    checkOffer(f, file, page, card, at);
    const plate = page.items.find(i => i.kind === 'rect' && i.piece?.part === 'plate.lesson')!.rect;
    expect(inside(page, plate)).toContain(words(CARD_TOOLS));
    for (const t of page.controls) for (const r of [t.hit, t.drawn, ...t.over.map(i => i.rect)]) expect(meets(r, plate)).toBe(false);
    const xp = Math.max(SKIP_FLOOR_XP, Math.floor(hand.cost * settingNumber('skip_xp_share')));
    for (const id of ['reroll', 'hold', 'banish', 'skip'] as const) {
      const tool = page.controls.find(t => t.name === 'tool ' + id)!;
      expect(inside(page, tool.drawn)).toContain(id === 'skip' ? words('run.card.tool_skip_xp', { xp }) : String(f.state.charges[id]));
    }
    expect(receipt!.current(f.room.file, page)).toBe(true);
    receipt!.submit(page, visible);
    expect(landing.lift(page, restData().longPressS)).toBeNull();
    expect(c.ui().handDetail).toBeNull();
    expect(economics()).toBe(before);
  }
  expect(finish(c)).toEqual([FIRST_CARD, CARD_TOOLS]);
});
