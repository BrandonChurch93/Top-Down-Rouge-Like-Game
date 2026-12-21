// Headless, ready forms and committed kit. The event facts are supplied at
// actual composed hits, not browser events; the synchronous surface records
// pages, not GPU pixels. No synthetic hand, lesson receipt or route result.
import { beforeAll, expect, it } from 'vitest';
import { createCore, releaseHand } from '../../src/app/core';
import { filigree } from '../../src/app/hand-filigree';
import type { HandFrame } from '../../src/app/hand-submit';
import { tabletRoute, tabletTouch } from '../../src/app/hand-terrace';
import { TapWatch } from '../../src/app/inputs/tap';
import { playerStick } from '../../src/app/inputs/touch';
import { underBanner } from '../../src/app/leave-banner';
import { overRide } from '../../src/app/title-art';
import { settingNumber } from '../../src/data/index';
import { cardTold } from '../../src/sim/cards/told';
import { iconWidth } from '../../src/ui/beside';
import { handRoom, handRoomPct } from '../../src/ui/binders/first-hand-lesson';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { PANE } from '../../src/ui/binders/hand-detail';
import { CARD_TOOLS, FIRST, FIRST_CARD, HAND_MOMENTS, platesOf, screens } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { bodyLines, partnerItems, partnerLine } from '../../src/ui/card-lines';
import { compose, type Composed, type ComposeOptions, type Item } from '../../src/ui/compose';
import { formMoment, HAND_STANDARD } from '../../src/ui/flow';
import { itemOf } from '../../src/ui/item-art';
import { COMMITTED, COMMITTED_FAULTS, rowOf, wellOf } from '../../src/ui/kit-register';
import { loadedLayout, loadLayout, type LayoutFile } from '../../src/ui/layouts';
import { widths } from '../../src/ui/own-words';
import type { Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { composed, handLimit, SEED, stepTo, windowOf } from '../app/helpers';

const pct = 150, family = 'ipad';
const finger = (pointerId: number) => ({ pointerId, pointerType: 'touch', isPrimary: true });
const centre = (r: Rect) => ({ x: r.x + r.width / 2, y: r.y + r.height / 2 });
const clean = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/g, ' ').trim();
const ink = (i: Item): i is Extract<Item, { kind: 'text' }> => i.kind === 'text' && i.alpha > 0 && i.color.alpha > 0;
const geometry = (p: Composed) => p.controls.map(({ over: _art, ...c }) => c);
const rows = (p: Composed) => p.controls.filter(c => c.name !== PANE && c.id.startsWith('card:'));
const hit = (p: Composed, q: Pick<Rect, 'x' | 'y'>) => [...p.controls].reverse().find(c =>
  c.enabled && !c.unseen && q.x >= c.hit.x && q.y >= c.hit.y &&
  q.x < c.hit.x + c.hit.width && q.y < c.hit.y + c.hit.height) ?? null;
type Input = ReturnType<Parameters<typeof filigree>[1]['command']>;
type Shot = { page: Composed; frame: HandFrame | null; file: LayoutFile; key: string; fitted: boolean };
beforeAll(async () => {
  await widths();
  for (const size of [handRoomPct(), pct]) await loadLayout(screens[0], HAND_MOMENTS.first, family, size);
  await loadLayout(HAND_STANDARD.id, HAND_STANDARD.moment, family, pct);
  expect(COMMITTED_FAULTS).toEqual([]);
});

function ride(seed: number, calm = false) {
  const core = createCore({ seed, window: windowOf(family), handMoment: true, deviceReduceMotion: calm });
  core.setTextSize(pct);
  const title = composed(core), ride = title.controls.find(c => c.id === 'menu.title.ride')!;
  const p = centre(ride.hit);
  expect(hit(title, p)).toBe(ride);
  expect(core.pressed(p)).toBe(true);
  core.setRideDevice('touch');
  const taps = new TapWatch();
  const input: Input = { lastDevice: 'pointer', fingerLast: true, mixed: false, rest: null, taps,
    touch: tabletTouch(core, finger(1), title, null, p) };
  expect(input.touch).not.toBeNull();
  core.act(ride.id);
  stepTo(core, HAND_STANDARD.id);
  const state = core.state()!, hand = state.run.overlay;
  if (hand?.kind !== 'hand') throw new Error('No earned hand');
  for (let i = 0; i < handLimit() && (state.run.frozen || state.run.gateTick < hand.inputFrom ||
    core.ui().handMoment?.name !== 'rest'); i++) core.step();
  expect(core.screen()).toMatchObject(HAND_STANDARD);
  expect([hand.handNo, hand.op, hand.cards.length, core.ui().handOpen]).toEqual([FIRST, FIRST, 3, 0]);
  expect([state.run.frozen, state.run.gateTick >= hand.inputFrom, core.ui().handMoment?.name,
    core.ui().lesson?.device, core.options().reduceMotion]).toEqual([false, true, 'rest', 'touch', calm]);
  const lay = core.layout(), screen = core.screen();
  expect([lay.family, core.store.textSizePct()]).toEqual([family, pct]);
  const get = (id: string, m: string) => loadedLayout(id, m, family, pct);
  const sibling = (m: string) => get(screen.id, m);
  const source = sibling(formMoment(screen.id, screen.moment!, family, pct))!;
  const options: ComposeOptions = { overScene: true, nameOf, words, deviceScale: core.window().deviceScale,
    scroll: {}, shut: core.shut, cut: id => !!COMMITTED.parts[id], well: (id, r) => wellOf(COMMITTED, id, r),
    iconWidth: (id, h) => iconWidth(COMMITTED, id, h) };
  const charges = structuredClone(state.charges), cards = structuredClone(hand.cards);
  const picks = () => core.replay()!.inputs.flatMap(i => i.type === 'pick' ? [i.position] : []);
  const seen = () => (core.ui().lessonsSeen ?? []).filter(k => k === FIRST_CARD || k === CARD_TOOLS);
  const stable = () => JSON.stringify([hand, state.build, state.charges, core.ui().handOpen, core.replay()!.inputs, seen()]);
  const command = () => ({ ...input });
  let current: Shot | undefined;
  let stale = false, originalKey = '';
  let original: LayoutFile | undefined;
  const route = tabletRoute(core, () => ({ page: current?.page ?? null, frame: current?.frame ?? null,
    stale, input: command() }));
  const controls = (f: LayoutFile) => {
    const page = compose(f, lay, options);
    for (const el of page.items) if (el.kind !== 'text' && el.piece &&
      ['slot.hud', 'plate.lesson', 'badge.count'].includes(el.piece.part)) expect(rowOf(COMMITTED, el.piece)).not.toBeNull();
    return page;
  };
  function refresh(): Shot {
    const facts = core.ui(), view = core.view(), flashing = core.flashing();
    expect(core.screen()).toEqual(screen);
    expect([core.banner(), core.fading(), core.review, core.asking(), core.fixed()]).toEqual([null, null, null, false, false]);
    const room = roomUnderBanner(screen.id, source, screen.moment, core.banner(), sibling);
    const ordinary = overRide(underBanner(screen.id, core.saveStands(),
      bound(screen.id, room.file, state, facts, true, room.sibling, view, flashing), get)!);
    const keyOf = (f: LayoutFile) => JSON.stringify([screen, false, lay, pct, options.scroll, core.saveStands(), f.elements]);
    original = ordinary;
    originalKey = keyOf(ordinary);
    const stamp = () => JSON.stringify([source, ordinary, stable(), facts.handDetail, current?.page]);
    const before = stamp();
    const choice = filigree(ordinary, { core, state, facts, view, flashing, room,
      command, page: current?.page ?? null, frame: current?.frame ?? null }, keyOf, options);
    expect(stamp() === before).toBe(true);
    const plan = choice.fitted;
    let file = plan?.laid ?? choice.ordinary, key = plan?.key ?? keyOf(file);
    const seal = plan?.seal ?? core.prepareHand(room.file, file);
    if (current?.key === key && (seal ? current.frame?.current(source, current.page) : current.frame === null)) return current;
    let page = controls(file), frame = seal?.(page) ?? null;
    if (plan && !frame) {
      file = ordinary;
      key = keyOf(file);
      const fallback = core.prepareHand(room.file, file);
      page = controls(file);
      frame = fallback?.(page) ?? null;
    }
    expect(geometry(page)).toEqual(geometry(compose(ordinary, lay, options)));
    if (frame) expect(frame.current(source, page)).toBe(true);
    current = { file, key, frame, page, fitted: !!plan && plan.laid === file };
    return current;
  }
  function submit(s: Shot, visible: boolean) {
    if (!s.frame) throw new Error('Missing hand frame');
    const log: Composed[] = [];
    route.submit(s.frame, s.page, { visible: () => visible, render(page) { log.push(page); return page; } });
    expect(log).toHaveLength(1);
    expect(log[0]).toBe(s.page);
    expect(seen()).toEqual([]);
  }
  const long = settingNumber('level_up_long_press_s');
  const stick = playerStick(k => core.store.setting(k));
  stick.fit(lay.scale * core.window().deviceScale);
  function press(index: number) {
    const page = current!.page, target = rows(page)[index]!, at = centre(target.hit), e = finger(7);
    expect(hit(page, at)).toBe(target);
    expect(core.pressed(at)).toBe(true);
    const gate = route.down(e, at);
    if (gate === null) throw new Error('Rejected primary selector');
    core.setRideDevice('touch');
    if (!gate) input.touch = tabletTouch(core, e, page, current!.frame, at);
    refresh();
    const under = hit(refresh().page, at)!;
    expect([under.id, under.name]).toEqual([target.id, target.name]);
    const contact = gate?.(e, at, under);
    if (gate && !contact) throw new Error('Lost selector on refresh');
    expect(core.handRest(under)).toBe(true);
    if (contact) input.touch = contact.touch;
    const pointer = e.pointerId, id = under.id;
    taps.begin({ pointer, id, screen: screen.id + '/' + screen.moment, ...at, along: (at.x - under.drawn.x) / under.drawn.width });
    const held = input.rest = { pointer, id, enabled: under.enabled };
    function lift(seconds: number, mode: 'up' | 'cancel' | 'slide' = 'up') {
      input.rest = null;
      const end = mode === 'cancel' ? null : mode === 'slide' ? { x: 0, y: 0 } : at;
      if (end) taps.stays(pointer, end.x, end.y, (x, y) => stick.rests(x, y));
      const tap = releaseHand(core, taps, held, pointer, !!end, seconds, q => {
        const on = hit(refresh().page, q);
        return on && contact && !contact.allow(finger(pointer), on) ? null : on;
      }, end);
      return tap ? core.act(tap.id, tap.along) : null;
    }
    return { owned: !!contact, lift };
  }
  function close(at: number, credited: boolean) {
    expect(picks()).toEqual([]);
    expect(seen()).toEqual([]);
    expect(core.ui().handOpen).toBe(at);
    expect(press(at).lift(long / 2)).toBe('input');
    core.step();
    expect(core.ui().handMoment?.name).toBe('choice');
    for (let i = 0; i < handLimit() && state.run.overlay === hand; i++) core.step();
    expect(state.run.overlay).not.toBe(hand);
    expect(picks()).toEqual([at]);
    expect(seen()).toEqual(credited ? [FIRST_CARD] : []);
    expect(state.charges).toEqual(charges);
    const card = cards[at]!;
    expect([...state.build.weapons, ...state.build.relics].some(o => o.item === card.item && o.rank === card.rank)).toBe(true);
  }
  return { core, state, hand, cards, charges, lay, source, long, submit, press, refresh, stable, picks, seen, close,
    input, down: route.down, setStale(value: boolean) { stale = value; },
    ordinary: () => ({ key: originalKey, file: original!, page: controls(original!) }) };
}

it('A displayed tablet hand gives all three real reads while Iron Bulwark stays open until a fresh pick', () => {
  const r = ride(SEED + 2), { core, state, cards, long } = r;
  expect(cards[0]).toMatchObject({ item: 'iron_bulwark', kind: 'weapon' });
  expect(cardTold(state, cards[0]!).mount).toBeNull();
  expect(cards.slice(1).some(k => !!cardTold(state, k).mount)).toBe(true);
  const untouched = r.stable();
  const owed = handRoom(loadedLayout(screens[0], HAND_MOMENTS.first, family, handRoomPct())!)!;
  expect(owed).toBeGreaterThan(0);
  for (const [i, card] of cards.entries()) {
    const start = r.refresh();
    r.submit(start, true);
    const press = r.press(i);
    core.step();
    core.handRested(long);
    expect(core.ui().handDetail).toEqual({ card: i });
    expect(core.ui().handOpen).toBe(0);
    const read = r.refresh();
    r.submit(read, true);
    expect(geometry(read.page)).toEqual(geometry(start.page));
    expect(rows(read.page)).toEqual(rows(start.page));
    expect(r.stable()).toBe(untouched);
    const pane = read.file.elements.find(e => e.name === PANE)!;
    const shown = pane.children!.filter(e => !e.hidden && (e.opacity ?? 1) > 0);
    const art = shown.flatMap(e => e.picture ? [itemOf(e.picture)] : []).sort();
    const labels = read.page.items.filter(ink);
    const lesson = labels.filter(t => clean(t.text) === clean(words(FIRST_CARD)));
    const plate = read.page.items.filter(t => t.kind === 'rect' && t.alpha > 0 && t.piece?.part === 'plate.lesson');
    const top = Math.min(...read.page.controls.filter(t => t.id.startsWith('card:'))
      .flatMap(t => [t.drawn.y, t.hit.y, ...t.over.map(a => a.rect.y)]));
    const gap = plate.length === 1 ? (top - plate[0]!.rect.y - plate[0]!.rect.height) / r.lay.pxPerUnit : null;
    const trace = { seed: SEED + 2, cards: cards.map(k => k.item), device: core.ui().lesson?.device,
      owned: press.owned, open: core.ui().handOpen, held: i, fitted: [start.fitted, read.fitted],
      art, lines: lesson.map(t => t.told?.length), gap, owed, charges: state.charges, seen: r.seen(), picks: r.picks() };
    console.log('tablet hand', JSON.stringify(trace));
    expect([start.fitted, press.owned, read.fitted], JSON.stringify(trace)).toEqual([true, true, true]);
    expect(platesOf(read.file.elements).flatMap(p => p.lines.map(l => l.text_key))).toEqual([FIRST_CARD]);
    expect(lesson).toHaveLength(1);
    expect(lesson[0]!.told).toHaveLength(2);
    expect(lesson[0]!.clip).toBeUndefined();
    expect(gap).toBeGreaterThanOrEqual(owed);
    expect(pane.control).toBe('card:0');
    expect(art).toEqual([card.item, ...partnerItems(card.kind, card.item)].sort());
    const box = read.page.controls.find(c => c.name === PANE)!.drawn;
    const inside = labels.filter(t => t.rect.x >= box.x && t.rect.y >= box.y &&
      t.rect.x + t.rect.width <= box.x + box.width && t.rect.y + t.rect.height <= box.y + box.height);
    const lines = [nameOf(card.item!), ...bodyLines(card.kind, card.item, card.rank, state.meta.level.land).map(l => words(l.key, l.vars))];
    const mount = cardTold(state, card).mount, partner = partnerLine(card.kind, card.item);
    if (mount) lines.push(words('card.mutation.stage', { n: mount.stage }), words('card.mutation.' + mount.id + '.name'),
      words('card.mutation.' + mount.id + '.line'));
    if (partner) lines.push(words('run.card.partner_evo'), words(partner.key, partner.vars));
    for (const line of lines) expect(inside.map(t => clean(t.text))).toContain(clean(line));
    expect(press.lift(long, i === 0 ? 'cancel' : i === 1 ? 'slide' : 'up')).toBeNull();
    expect(core.ui().handDetail ?? null).toBeNull();
    expect(r.stable()).toBe(untouched);
    expect(r.refresh().key).toBe(start.key);
  }
  r.submit(r.refresh(), true);
  r.close(0, true);
});

it('Controller loss retires a covered frame without choosing, charging or acknowledging the lesson', () => {
  const r = ride(SEED + 2), v = r.refresh();
  r.submit(v, false);
  r.core.setControllerLost(true);
  expect(r.core.screen().id).toBe('controller_lost');
  expect(v.frame!.current(r.source, v.page)).toBe(false);
  r.submit(v, true);
  expect(r.hand.cards).toEqual(r.cards);
  expect(r.picks()).toEqual([]);
  expect(r.state.charges).toEqual(r.charges);
});

it('A closed relic opens without a pick and a fresh tap alone buys it at reduced motion', () => {
  const r = ride(SEED, true), at = r.cards.findIndex(k => k.kind === 'relic');
  expect(at).toBeGreaterThan(0);
  r.submit(r.refresh(), true);
  expect(r.press(at).lift(r.long / 2)).toBe('screen');
  expect(r.core.ui().handOpen).toBe(at);
  expect(r.hand.cards).toEqual(r.cards);
  expect(r.state.charges).toEqual(r.charges);
  r.submit(r.refresh(), true);
  r.close(at, true);
});

it('Unsent, replaced, changed-pointer and stale tablet reads cannot borrow an old landing', () => {
  for (const fault of ['unsent', 'late', 'pointer', 'stale'] as const) {
    const r = ride(SEED + 2), start = r.refresh(), before = r.stable();
    expect(start.fitted).toBe(true);
    const row = rows(start.page)[1]!, at = centre(row.hit), event = finger(7);
    const down = (page: Composed) => {
      expect(hit(page, at)?.name).toBe(row.name);
      expect(r.core.pressed(at)).toBe(true);
      return r.down(event, at);
    };
    const boundary = () => {
      r.core.step();
      expect(start.frame!.current(r.source, start.page)).toBe(false);
    };
    if (fault === 'unsent') {
      expect(down(start.page)).toBeNull();
      boundary();
      expect(start.frame!.pointer?.(r.source, start.page)).toBe(false);
      const replacement = r.refresh();
      expect(replacement.fitted).toBe(true);
      expect(replacement.frame).not.toBe(start.frame);
      expect(down(replacement.page)).toBeNull();
      r.submit(replacement, false);
      expect(down(replacement.page)).toBeNull();
    } else if (fault === 'late') {
      r.submit(start, true);
      const gate = down(start.page);
      if (!gate) throw new Error('Missing visible gate');
      r.core.setRideDevice('touch');
      boundary();
      expect(start.frame!.pointer?.(r.source, start.page)).toBe(true);
      const replacement = r.refresh(), next = hit(replacement.page, at)!;
      expect(replacement.fitted).toBe(true);
      expect(replacement.frame).not.toBe(start.frame);
      expect(next.name).toBe(row.name);
      expect(gate(event, at, next)).toBeNull();
      expect(gate(event, at, row)).toBeNull();
      expect(down(replacement.page)).toBeNull();
    } else {
      r.submit(start, true);
      const held = r.press(1);
      expect(held.owned).toBe(true);
      boundary();
      r.core.handRested(r.long);
      expect(r.core.ui().handDetail).toEqual({ card: 1 });
      expect(start.frame!.pointer?.(r.source, start.page)).toBe(true);
      // Corrupt the observed command only, not the actual tap, deal or overlay.
      const touch = r.input.touch!, pointer = touch.pointer;
      if (fault === 'pointer') touch.pointer = pointer + 1;
      else r.setStale(true);
      const fallback = r.refresh(), ordinary = r.ordinary();
      expect(fallback.fitted).toBe(false);
      expect(fallback.key).toBe(ordinary.key);
      expect(fallback.file).toBe(ordinary.file);
      expect(fallback.page).toEqual(ordinary.page);
      const lesson = fallback.page.items.filter(ink).filter(i => clean(i.text) === clean(words(FIRST_CARD)));
      expect(lesson).toHaveLength(1);
      expect(lesson[0]!.told).toHaveLength(1);
      touch.pointer = pointer;
      r.setStale(false);
      expect(r.refresh().fitted).toBe(false);
      expect(held.lift(r.long, 'cancel')).toBeNull();
      expect(r.core.ui().handDetail ?? null).toBeNull();
    }
    expect(r.stable()).toBe(before);
    const fresh = r.refresh();
    expect(fresh.fitted).toBe(true);
    expect(down(fresh.page)).toBeNull();
    expect(r.stable()).toBe(before);
    r.submit(fresh, true);
    const recovery = r.press(1);
    expect(recovery.owned).toBe(true);
    expect(recovery.lift(0, 'cancel')).toBeNull();
    expect(r.stable()).toBe(before);
    expect(r.state.charges).toEqual(r.charges);
    expect(r.picks()).toEqual([]);
    expect(r.seen()).toEqual([]);
    console.log('tablet boundary', JSON.stringify({ fault, fresh: fresh.fitted, recovered: recovery.owned }));
  }
});
