// 037:2(c),4. Measure the carried tablet, not a synthetic card or a new layout.
import './fit/limit-loop';
import { beforeAll, expect, it } from 'vitest';
import { createCore, releaseHand, type Core } from '../../src/app/core';
import { TapWatch } from '../../src/app/inputs/tap';
import { STEER_GRID } from '../../src/sim/contract/inputs';
import { cardTold } from '../../src/sim/cards/told';
import { iconWidth } from '../../src/ui/beside';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { bindHandCaption } from '../../src/ui/binders/g2/hand-caption';
import { handCards, handWhole } from '../../src/ui/binders/hand-parts';
import { HAND_MOMENTS } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { bodyLines, partnerLine } from '../../src/ui/card-lines';
import { compose, type Composed, type ComposeOptions } from '../../src/ui/compose';
import { RANK_WORDS } from '../../src/ui/hand-moment';
import { COMMITTED, wellOf } from '../../src/ui/kit-register';
import { loadLayout, loadedLayout, type LayoutFile } from '../../src/ui/layouts';
import { widths } from '../../src/ui/own-words';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, SEED, toHand, windowOf } from '../app/helpers';

beforeAll(async () => {
  await widths();
  await loadLayout('level_up', 'hand_held_card', 'ipad', 125);
  for (const pct of [100, 125, 150]) {
    await loadLayout('level_up', 'hand_standard', 'ipad', pct);
    for (const m of Object.values(HAND_MOMENTS)) await loadLayout('teach_captions', m, 'ipad', pct);
  }
});

const badge = 'run.card.badge_new', rank = 'run.card.rank_new';
const cards = (file: LayoutFile) => handCards(file.elements);
const targets = (p: Composed) => p.controls.map(t => [t.id, t.hit, t.drawn, t.enabled, t.unseen]);
const count = (p: Composed) => p.items.filter(i => i.kind === 'text' && i.text === words(badge)
  && i.alpha > 0 && i.color.alpha > 0 && i.sizePx > 0 && !i.clip).length;

function hand(c: Core) {
  const h = c.state()!.run.overlay;
  if (h?.kind !== 'hand') throw new Error('No earned choice');
  return h;
}

function advance(c: Core, done: () => boolean, gems = false) {
  for (let i = 0; !done() && !c.state()!.run.end && i < handLimit(); i++) {
    if (gems) {
      const { field, rider } = c.state()!;
      let best = Infinity, x = 0, y = 0;
      for (const gem of field.gems) {
        const dx = gem.pos.x - rider.pos.x, dy = gem.pos.y - rider.pos.y;
        const d = Math.hypot(dx, dy);
        if (d > 0 && d < best) { best = d; x = dx / d; y = dy / d; }
      }
      c.steer(Math.round(x * STEER_GRID), Math.round(y * STEER_GRID));
    }
    c.step();
  }
  if (gems) c.steer(0, 0);
  expect(done()).toBe(true);
}

function ready(c: Core) {
  advance(c, () => c.ui().handMoment?.name === 'rest' && c.state()!.run.gateTick >= hand(c).inputFrom);
}

function open(pct: number) {
  const c = createCore({ seed: SEED, window: windowOf('ipad'), handMoment: true });
  c.setTextSize(pct);
  c.setRideDevice('touch');
  toHand(c);
  ready(c);
  return c;
}

function replace(c: Core) {
  const h = hand(c), state = c.state()!;
  const charges = structuredClone(state.charges);
  expect(h.cards.map(k => k.item)).toEqual(['knight_lance', 'blight_curse', 'relic_trolls_heart']);
  expect(c.act('run.card.tool_banish')).toBe('screen');
  expect(c.act('card:1')).toBe('input');
  advance(c, () => c.screen().id === 'banish_confirm' && c.ui().handMoment?.name === 'rest' && state.run.gateTick >= h.inputFrom);
  expect(h.banishAsk).toBe(1);
  expect(state.charges).toEqual(charges);
  expect(c.act('run.card.banish_confirm')).toBe('input');
  c.step();
  expect(c.act('card:1')).toBe('none');
  ready(c);
  expect([h.handNo, h.op, h.banishAsk, h.cards[1]!.item]).toEqual([1, 2, null, 'censer']);
  expect(state.build.banished).toEqual(['blight_curse']);
  expect(state.charges).toEqual({ ...charges, banish: charges.banish - 1 });
}

function draw(core: Core) {
  const state = core.state()!, facts = core.ui(), layout = core.layout(), moment = facts.handMoment;
  const pct = core.store.textSizePct(), screen = core.screen(), view = core.view(), flashing = core.flashing();
  const sibling = (m: string) => loadedLayout(screen.id, m, layout.family, pct);
  const room = roomUnderBanner(screen.id, sibling(screen.moment!)!, screen.moment, core.banner(), sibling);
  const original = bound(screen.id, room.file, state, facts, !core.fixed(), room.sibling, view, flashing);
  const options: ComposeOptions = { overScene: true, words, nameOf, deviceScale: core.window().deviceScale,
    scroll: {}, shut: core.shut, cut: p => COMMITTED.parts[p] !== undefined,
    well: (p, r) => wellOf(COMMITTED, p, r), iconWidth: (p, h) => iconWidth(COMMITTED, p, h) };
  const draw = { core, state, facts, layout, moment, room, view, flashing, options };
  const given = () => JSON.stringify([room.file, layout, moment, original, state, facts, core.replay()]);
  const before = given();
  const laid = bindHandCaption(original, draw);
  expect(given() === before).toBe(true);
  const stock = compose(original, layout, options);
  const key = JSON.stringify([screen, layout, pct, laid.elements]);
  // A seal can depth-tag the carried lesson. Keep the pre-key surface pristine.
  const carried = structuredClone(laid);
  const seal = core.prepareHand(room.file, carried);
  const page = compose(carried, layout, options);
  expect(targets(page)).toEqual(targets(stock));
  expect(JSON.stringify([screen, layout, pct, laid.elements]) === key).toBe(true);
  return { original, laid, draw, stock, page, frame: seal?.(page) };
}
type Picture = ReturnType<typeof draw>;

// Only a rank word with its own surviving, identical New badge can be
// suppressed. Every other property, including the grade, art, mount line,
// partners, pips, lesson hosts and original tag boxes must compare exactly.
function oneNew(p: Picture) {
  const expected = structuredClone(p.original);
  let pairs = 0;
  for (const card of cards(expected)) {
    const children = card.children!;
    const label = children.find(e => !e.hidden && RANK_WORDS.test(e.name) && e.text_key === rank);
    if (!label || !children.some(e => !e.hidden && e.name.startsWith('badge ') && e.text_key === badge)) continue;
    expect(words(rank)).toBe(words(badge));
    expect(children.find(e => e.name.endsWith(' rank'))!.children!.some(e => e.state?.includes('filled'))).toBe(true);
    label.hidden = true;
    pairs++;
  }
  const h = hand(p.draw.core);
  console.log('Caption', h.level, h.op, p.original.text_scale, h.cards.map(c => c.item), pairs, count(p.stock), count(p.page));
  expect(pairs).toBeGreaterThan(0);
  expect(count(p.page)).toBe(count(p.stock) - pairs);
  expect(p.laid).toEqual(expected);
  // All other ink is in place. Neither labels on other cards nor a new
  // sheet may substitute for a denied word on this one.
  const otherInk = (page: Composed) => page.items.filter(i => i.kind !== 'text' || i.text !== words(rank));
  expect(otherInk(p.page)).toEqual(otherInk(p.stock));
  expect(p.page.controls).toEqual(p.stock.controls);
  expect(bindHandCaption(p.laid, p.draw)).toBe(p.laid);
}

function press(c: Core, p: Picture) {
  const hit = p.page.controls.find(t => t.id === 'card:1' && t.enabled && !t.unseen)!;
  const { id, enabled } = hit, pointer = 7;
  const { x, y, width, height } = hit.hit;
  const point = { x: x + width / 2, y: y + height / 2 };
  const taps = new TapWatch();
  expect(c.handRest(hit)).toBe(true);
  taps.begin({ pointer, id, screen: c.screen().id + '/' + c.screen().moment, ...point, along: undefined });
  return (on: Picture, seconds?: number) => releaseHand(c, taps, { pointer, id, enabled }, pointer, true, seconds,
    at => on.page.controls.find(t => t.id === id && at.x >= t.hit.x && at.x < t.hit.x + t.hit.width
      && at.y >= t.hit.y && at.y < t.hit.y + t.hit.height) ?? null, point);
}

function held(pct: number) {
  const c = open(pct);
  replace(c);
  const state = c.state()!, offer = hand(c).cards[1]!;
  const before = structuredClone([hand(c), state.charges, state.build, c.ui().lessonsSeen]);
  const standing = draw(c), lift = press(c, standing);
  advance(c, () => c.ui().handDetail != null);
  expect(c.ui().handDetail).toEqual({ card: 1 });
  const reading = draw(c);
  expect(reading.laid).toBe(reading.original);
  expect(bindHandCaption(standing.original, standing.draw)).toBe(standing.original);
  expect(targets(reading.page)).toEqual(targets(standing.page));
  const sheet = (file: LayoutFile) => {
    const found = file.elements.filter(e => e.role === 'read' && !e.hidden && e.name.startsWith('detail card '));
    expect(found).toHaveLength(1);
    expect(found[0]!.name).toBe('detail ' + cards(file)[1]!.name);
    return found[0]!;
  };
  expect(sheet(reading.laid)).toEqual(sheet(reading.original));
  const lines = sheet(reading.laid).children!.filter(e => !e.hidden).map(e => e.text_key);
  const ink = reading.page.items.flatMap(i => i.kind === 'text' && i.alpha > 0 && i.color.alpha > 0 ? [i.text] : []);
  for (const e of sheet(reading.laid).children!) {
    if (e.text_key && !e.hidden) expect(ink).toContain(words(e.text_key, e.vars));
  }
  expect(lines).toContain(rank);
  for (const l of bodyLines(offer.kind, offer.item, offer.rank, state.meta.level.land)) expect(lines).toContain(l.key);
  const partner = partnerLine(offer.kind, offer.item);
  if (partner) expect(lines).toContain(partner.key);
  const { mount } = cardTold(state, offer);
  if (mount) {
    expect(lines).toContain('card.mutation.' + mount.id + '.line');
    expect(cards(standing.laid)[1].children!.some(e => !e.hidden && e.text_key === 'run.card.mutation_line')).toBe(true);
  }
  expect(lift(reading)).toBeNull();
  expect(c.ui().handDetail).toBeNull();
  expect([hand(c), state.charges, state.build, c.ui().lessonsSeen]).toEqual(before);
  const restored = draw(c);
  expect(targets(restored.page)).toEqual(targets(standing.page));
  oneNew(restored);
  oneNew(standing);
}

it('Shows New once after reading and releasing the replacement at normal tablet text', () => {
  held(100);
});

it('Shows New once after reading and releasing the replacement at larger tablet text', () => {
  held(125);
});

it('Shows New once on the next earned level after taking Censer with a fresh tap', () => {
  const c = open(100);
  replace(c);
  const p = draw(c);
  const tap = press(c, p)(p, 0);
  expect(tap?.id).toBe('card:1');
  expect(c.act(tap!.id, tap!.along)).toBe('input');
  advance(c, () => c.state()!.run.overlay?.kind !== 'hand');
  expect(c.state()!.build.weapons.some(w => w.item === 'censer')).toBe(true);
  advance(c, () => c.state()!.run.overlay?.kind === 'hand', true);
  ready(c);
  expect([hand(c).handNo, hand(c).level]).toEqual([2, 3]);
  oneNew(draw(c));
});

it('Retains the initial deal and the separate whole choice on the largest tablet', () => {
  const c = open(100);
  const first = draw(c);
  expect(first.laid).toBe(first.original);
  const largest = open(150);
  replace(largest);
  const large = draw(largest);
  expect(handWhole(large.original.elements)).not.toBeNull();
  expect(large.laid).toBe(large.original);
  expect(large.page.items).toEqual(large.stock.items);
});

it('Refuses a prior frame after a window change without crediting an invisible submission', () => {
  const c = open(125);
  replace(c);
  const p = draw(c);
  const before = structuredClone(c.ui().lessonsSeen);
  expect(p.frame?.current(p.draw.room.file, p.page)).toBe(true);
  p.frame!.submit(p.page, { visible: () => false, render: q => q });
  const win = c.window();
  c.setWindow({ ...win, name: null, width: win.width * 2, height: win.height * 2 });
  expect(p.frame!.current(p.draw.room.file, p.page)).toBe(false);
  c.step();
  expect(bindHandCaption(p.original, p.draw)).toBe(p.original);
  expect(c.ui().lessonsSeen).toEqual(before);
});

it('Keeps the rank word on damaged and ambiguous copies without repairing or mutating them', () => {
  const c = open(100);
  replace(c);
  const p = draw(c);
  expect(p.laid).not.toBe(p.original);
  for (const fault of ['gone', 'hidden', 'clip', 'flat', 'muted', 'repeated', 'found', 'held', 'different', 'rank']) {
    const copy = structuredClone(p.original);
    const row = cards(copy)[1]!, parts = row.children!;
    const tag = parts.find(e => e.text_key === badge)!;
    const line = parts.find(e => e.text_key === rank)!;
    if (fault === 'gone') parts.splice(parts.indexOf(tag), 1);
    if (fault === 'hidden') tag.hidden = true;
    if (fault === 'clip') row.clip = true;
    if (fault === 'flat') tag.box![2] = 0;
    if (fault === 'muted') tag.opacity = 0;
    if (fault === 'repeated') parts.push(structuredClone(tag));
    if (fault === 'found' || fault === 'held') tag.text_key = 'run.card.badge_' + fault;
    if (fault === 'different') tag.text = nameOf(hand(c).cards[1]!.item!);
    if (fault === 'rank') line.text_key = 'run.card.rank_change';
    const before = structuredClone(copy);
    expect(bindHandCaption(copy, p.draw), fault).toBe(copy);
    expect(copy).toEqual(before);
    expect(line.hidden).not.toBe(true);
  }
  expect(bindHandCaption(p.original, { ...p.draw, facts: { ...c.ui() } })).toBe(p.original);
  expect(bindHandCaption(p.original, { ...p.draw, state: structuredClone(c.state()!) })).toBe(p.original);
  expect(bindHandCaption(p.original, { ...p.draw, layout: { ...c.layout() } })).toBe(p.original);
  expect(bindHandCaption(p.original, { ...p.draw, moment: null })).toBe(p.original);
  expect(bindHandCaption(p.original, { ...p.draw, room: { ...p.draw.room, sibling: () => null } })).toBe(p.original);
  expect(bindHandCaption(p.original, { ...p.draw, room: { ...p.draw.room, file: structuredClone(p.draw.room.file) } })).toBe(p.original);
});

it('Preserves the only New line when a real Hold takes the badge place', () => {
  const c = open(125);
  replace(c);
  const p = draw(c);
  const charges = structuredClone(c.state()!.charges);
  expect(c.act('run.card.tool_hold')).toBe('screen');
  expect(bindHandCaption(p.original, p.draw)).toBe(p.original);
  expect(c.act('card:1')).toBe('input');
  advance(c, () => hand(c).cards[1]!.held);
  ready(c);
  expect(c.state()!.charges).toEqual({ ...charges, hold: charges.hold - 1 });
  expect(c.screen()).toEqual({ id: 'level_up', moment: 'hand_held_card' });
  const now = draw(c);
  expect(now.draw.room.file).toBe(loadedLayout('level_up', 'hand_held_card', 'ipad', 125));
  const parts = cards(now.laid)[1]!.children!.filter(e => !e.hidden);
  expect(parts.some(e => e.text_key === 'run.card.badge_held')).toBe(true);
  expect(parts.some(e => e.text_key === badge)).toBe(false);
  expect(parts.some(e => e.text_key === rank)).toBe(true);
  expect(bindHandCaption(p.original, p.draw)).toBe(p.original);
  oneNew(now);
});

it('Rejects slide and cancellation before a new clean contact on the larger tablet', () => {
  const c = open(125);
  replace(c);
  const p = draw(c);
  const before = structuredClone([hand(c), c.state()!.charges, c.state()!.build, c.ui().lessonsSeen]);
  const on = p.page.controls.find(t => t.id === 'card:1')!;
  const off = p.page.controls.find(t => t.id === 'card:2')!;
  const center = (r: typeof on.hit) => ({ x: r.x + r.width / 2, y: r.y + r.height / 2 });
  for (const up of [true, false]) {
    const taps = new TapWatch(), pointer = 7;
    expect(c.handRest(on)).toBe(true);
    taps.begin({ pointer, id: on.id, screen: c.screen().id + '/' + c.screen().moment, ...center(on.hit), along: undefined });
    const held = draw(c);
    expect(targets(held.page)).toEqual(targets(p.page));
    expect(releaseHand(c, taps, { pointer, id: on.id, enabled: on.enabled }, pointer, up, 0, pt =>
      held.page.controls.find(t => pt.x >= t.hit.x && pt.x < t.hit.x + t.hit.width &&
        pt.y >= t.hit.y && pt.y < t.hit.y + t.hit.height) ?? null, center(off.hit))).toBeNull();
    expect([hand(c), c.state()!.charges, c.state()!.build, c.ui().lessonsSeen]).toEqual(before);
  }
  const fresh = draw(c);
  const tap = press(c, fresh)(fresh, 0);
  expect(tap?.id).toBe('card:1');
  expect(c.act(tap!.id, tap!.along)).toBe('input');
  advance(c, () => c.state()!.run.overlay?.kind !== 'hand');
  expect(c.state()!.build.weapons.some(w => w.item === 'censer')).toBe(true);
  advance(c, () => c.state()!.run.overlay?.kind === 'hand', true);
  ready(c);
  expect([hand(c).handNo, hand(c).level]).toEqual([2, 3]);
  oneNew(draw(c));
});
