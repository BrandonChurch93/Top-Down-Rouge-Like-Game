// Headless, ready forms and committed kit. The event facts are supplied at
// actual composed hits, not browser events; the synchronous surface records
// pages, not GPU pixels. No synthetic hand, lesson receipt or route result.
import './fit/limit-loop';
import { beforeAll, expect, it } from 'vitest';
import { BACK, createCore, releaseHand } from '../../src/app/core';
import { handPressKey } from '../../src/app/hand-baton';
import { clerestoryRoute } from '../../src/app/hand-clerestory-route';
import { filigree } from '../../src/app/hand-filigree';
import { handPointer } from '../../src/app/hand-pointer';
import type { HandFrame } from '../../src/app/hand-submit';
import { tabletRoute, tabletTouch } from '../../src/app/hand-terrace';
import { Focus } from '../../src/app/inputs/intents';
import { keyIntent } from '../../src/app/inputs/keyboard';
import { TapWatch } from '../../src/app/inputs/tap';
import { playerStick } from '../../src/app/inputs/touch';
import { LiftChoice } from '../../src/app/lift-choice';
import { underBanner } from '../../src/app/leave-banner';
import { overRide } from '../../src/app/title-art';
import { settingNumber } from '../../src/data/index';
import { cardTold, toolTold } from '../../src/sim/cards/told';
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

it('iPad 150: the first choice keeps Text 100 room under keyboard focus as well as on the touch Bay', () => {
  // Separate earned hands: a submitted touch page must not pay for the key reading.
  const touch = ride(SEED + 2), keys = ride(SEED + 2);
  expect(keys.core).not.toBe(touch.core);
  expect(keys.cards).toEqual(touch.cards);
  expect(keys.cards[0]).toMatchObject({ item: 'iron_bulwark', kind: 'weapon' });
  expect(cardTold(keys.state, keys.cards[0]!).mount).toBeNull();
  expect(keys.cards.slice(1).some(c => cardTold(keys.state, c).mount !== null)).toBe(true);

  function witness(r: ReturnType<typeof ride>, s: Shot, owner: string) {
    expect(s.frame?.current(r.source, s.page), owner).toBe(true);
    r.submit(s, true);
    const { page } = s, { items, controls } = page;
    const inside = (a: Rect, b: Rect) => a.width > 0 && a.height > 0 && a.x >= b.x && a.y >= b.y
      && a.x + a.width <= b.x + b.width && a.y + a.height <= b.y + b.height;
    const meets = (a: Rect, b: Rect) => a.x < b.x + b.width && b.x < a.x + a.width
      && a.y < b.y + b.height && b.y < a.y + a.height;
    const plates = items.filter(i => i.kind === 'rect' && i.piece?.part === 'plate.lesson' && i.alpha > 0);
    expect(plates, owner).toHaveLength(1);
    const plate = plates[0]!, box = plate.rect;
    expect(inside(box, r.lay.safe) && (!plate.clip || inside(box, plate.clip))).toBe(true);
    const captions = platesOf(s.file.elements).flatMap(p => p.lines);
    expect(captions.map(l => l.text_key)).toEqual(['run.teach.first_card']);
    const text = items.filter(ink), phrase = 'Choose a weapon or relic';
    expect(text.filter(t => clean(t.text) === 'Reroll, Banish and Hold use charges. Skip is free.')).toHaveLength(0);
    const first = text.filter(t => clean(t.text) === phrase);
    expect(first, owner).toHaveLength(1);
    const line = first[0]!;
    expect(clean(line.told?.join(' ') ?? '')).toBe(phrase);
    expect.soft(line.sizePx / r.lay.pxPerUnit, owner + ': native 150% size').toBe(30);
    expect.soft(line.fit ?? 1, owner + ': unshrunk').toBe(1);
    expect(inside(line.rect, box) && (!line.clip || inside(line.rect, line.clip))).toBe(true);
    expect(items.slice(items.indexOf(line) + 1).some(i => i.alpha > 0 && meets(i.rect, line.rect))).toBe(false);

    // Include the open pane and visible overhangs, not the larger hit areas.
    const cards = controls.filter(c => !c.unseen && c.id.startsWith('card:'));
    expect(cards.filter(c => c.name !== PANE).map(c => c.id)).toEqual(['card:0', 'card:1', 'card:2']);
    expect(cards.filter(c => c.name === PANE).map(c => c.id)).toEqual(['card:0']);
    const names = ['reroll', 'hold', 'banish', 'skip'] as const;
    const ready = toolTold(r.state, r.hand);
    const tools = controls.filter(c => !c.unseen && c.id.startsWith('run.card.tool_'));
    expect(tools.map(c => c.id)).toEqual(names.map(n => 'run.card.tool_' + n));
    for (const [i, name] of names.entries()) {
      const c = tools[i]!, enabled = ready[name] === 'ready';
      expect(c.enabled, name).toBe(enabled);
      expect(hit(page, centre(c.hit)), name).toBe(enabled ? c : null);
    }
    for (const c of cards) {
      expect(c.enabled, c.name).toBe(true);
      expect(hit(page, centre(c.hit)), c.name).toBe(c);
    }
    const bounds = (c: Composed['controls'][number]) => [c.drawn, ...c.over.filter(i => i.alpha > 0).map(i => i.rect)];
    for (const c of cards) {
      const tag = c.over.filter(i => i.alpha > 0 && i.rect.y < c.drawn.y && items.includes(i));
      expect(tag.some(i => i.kind !== 'text' && !!i.piece) && tag.some(ink), c.name).toBe(true);
    }
    expect(controls.flatMap(c => [c.hit, ...bounds(c)]).some(b => meets(b, box))).toBe(false);
    const top = Math.min(...cards.flatMap(bounds).map(b => b.y));
    const room = (top - box.y - box.height) / r.lay.pxPerUnit;
    // Independent iPad Text 100 reference: (300.5 - 12) - (209 + 36).
    expect.soft(room, owner + ': plate foot to highest card or tag').toBeGreaterThanOrEqual(43.5);
    expect([r.seen(), r.picks(), r.core.handSubmittedPair(), r.state.charges]).toEqual([[], [], false, r.charges]);
  }

  const bay = touch.refresh();
  expect(bay.fitted).toBe(true);
  touch.submit(bay, true);
  const fingerHold = touch.press(0);
  touch.core.step();
  touch.core.handRested(touch.long);
  expect(touch.core.ui().handDetail).toEqual({ card: 0 });
  const reading = touch.refresh();
  expect([fingerHold.owned, reading.fitted]).toEqual([true, true]);
  witness(touch, reading, 'held touch');
  expect(geometry(reading.page)).toEqual(geometry(bay.page));
  expect(fingerHold.lift(touch.long, 'cancel')).toBeNull();
  touch.submit(touch.refresh(), true);
  touch.close(0, true);
  expect(touch.seen()).toEqual(['run.teach.first_card']);

  // No prior hand refresh or submission on this ride. Only the title had a finger.
  const { core, input, state } = keys, code = 'Enter';
  const focus = new Focus(), lifts = new LiftChoice();
  const deal = () => handPressKey(core.screen(), state.run.overlay);
  // Use the shipped onHandCard at both edges. A hidden refresh or phone lookup must fail.
  const unexpected = (): never => { throw new Error('Unexpected route or refresh inside card guard'); };
  const upright = clerestoryRoute(core, unexpected);
  expect([upright.transeptDeal(), upright.largeDeal()]).toEqual([false, false]);
  const { onHandCard } = handPointer(core, false, HAND_STANDARD.id, upright, unexpected, unexpected,
    unexpected, BACK, { taken: null, composed: null, stale: false, busy: unexpected });
  const facts = () => [core.ui().lesson?.device, core.ui().handFocus ?? null, core.ui().handOpen,
    core.ui().handMoment?.name, keys.seen(), keys.picks(), state.charges];
  const neutral = ['keys', null, 0, 'rest', [], [], keys.charges];
  expect(facts()).toEqual(['touch', null, 0, 'rest', [], [], keys.charges]);
  expect(core.pressed()).toBe(true);
  input.lastDevice = 'keys';
  input.mixed = true;
  core.setRideDevice('keys');
  core.setAttached({ keyboard: true });
  expect(keyIntent(code, 'hand', false, core.bindings())?.kind).toBe('confirm');
  expect(facts()).toEqual(neutral);
  const landing = keys.refresh().page;
  const id = focus.peek(core.screen(), landing.controls);
  expect(facts()).toEqual(neutral);
  expect(id).toBe('card:0');
  const on = landing.controls.find(c => c.id === id && c.enabled && !c.unseen)!;
  expect(hit(landing, centre(on.hit))).toBe(on);
  expect(onHandCard(on)).toBe(true);
  expect(core.ui().handFocus).toEqual({ card: 0 });
  lifts.press(code, on.id, deal());
  expect(lifts.holds(code)).toBe(true);

  // One held frame: tellHandFocus uses the preceding controls, then draw and submit.
  const ring = focus.peek(core.screen(), landing.controls);
  const aimed = landing.controls.find(c => c.id === ring)!;
  expect(aimed).toBe(on);
  core.handFocus(aimed);
  core.step();
  const held = keys.refresh();
  expect(facts()).toEqual(['keys', { card: 0 }, 0, 'rest', [], [], keys.charges]);
  expect(geometry(held.page)).toEqual(geometry(landing));
  focus.sees(core.screen());
  expect(focus.on(core.screen(), held.page.controls)).toBe(on.id);
  witness(keys, held, 'keys');

  const up = keys.refresh();
  expect(geometry(up.page)).toEqual(geometry(held.page));
  const lifted = lifts.lift(code, deal());
  expect(lifted).toBe(on.id);
  expect(core.pressed()).toBe(true);
  const target = up.page.controls.find(c => c.id === lifted && c.enabled && !c.unseen)!;
  expect(target.name).toBe(on.name);
  expect(hit(up.page, centre(on.hit))).toBe(target);
  expect(onHandCard(target)).toBe(true);
  expect(facts()).toEqual(['keys', { card: 0 }, 0, 'rest', [], [], keys.charges]);
  lifts.clear();
  focus.press(core.screen(), target.id);
  expect(core.act(target.id)).toBe('input');
  for (let n = 0; n < handLimit() && state.run.overlay === keys.hand; n++) core.step();
  expect(state.run.overlay).not.toBe(keys.hand);
  expect([keys.picks(), keys.seen(), state.charges]).toEqual([[0], ['run.teach.first_card'], keys.charges]);
});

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

// 037:4,5,10 and 038:7. The same earned H1, with an actual hand-ground
// PadReader. Connection affects mixed input, not who last used the hand.
import { PAD as pad150Buttons, PadReader as pad150Reader, fixedPlaces as pad150Fixed,
  ownButtons as pad150Defaults, padCap as pad150Cap, padPlace as pad150Place,
  padSource as pad150Source } from '../../src/app/inputs/gamepad';
import { takeIntent as pad150Intent } from '../../src/app/inputs/intents';
import { promptsOn as pad150Prompts, rowsOn as pad150Rows } from '../../src/ui/binders/remap_keys';

const pad150Art = (p: Composed) => parts150(p, /^cap\./);
const pad150Strips = (s: Shot) => s.file.elements.filter(e => e.name === 'detail strip' && !e.hidden);
function pad150Ride(id: string) {
  const r = ride(SEED + 2), { core, state, input } = r;
  const reader = new pad150Reader(), focus = new Focus(), lifts = new LiftChoice();
  const unexpected = (): never => { throw new Error('Unexpected phone path'); };
  const { onHandCard } = handPointer(core, false, HAND_STANDARD.id, clerestoryRoute(core, unexpected),
    unexpected, unexpected, unexpected, BACK, { taken: null, composed: null, stale: false, busy: unexpected });
  core.setAttached({ controller: true, pad: id });
  input.mixed = true;
  const bindings = core.bindings(), confirm = pad150Fixed(bindings.prompts).confirm;
  const deal = () => handPressKey(core.screen(), state.run.overlay);
  function read(down: number[] = [], aim = 0) {
    const buttons = Array.from({ length: pad150Buttons.right + 1 }, (_, n) => ({ pressed: down.includes(n) }));
    const got = reader.read({ connected: true, id, axes: [0, 0, aim, 0], buttons }, false, false, core.bindings());
    if (got.active) { input.lastDevice = 'pad'; core.setRideDevice('controller'); }
    return got;
  }
  function idle() {
    expect(state.run.overlay).toBe(r.hand);
    expect([r.hand.cards, state.charges, r.picks(), r.seen(), core.handSubmittedPair()])
      .toEqual([r.cards, r.charges, [], [], false]);
  }
  function aimAt(s: Shot, index: number) {
    const key = focus.peek(core.screen(), s.page.controls);
    expect(key).toBe('card:' + index);
    const on = s.page.controls.find(c => c.id === key && !c.unseen && c.enabled)!;
    expect(hit(s.page, centre(on.hit))).toBe(on);
    core.handFocus(on);
    core.step();
    const next = r.refresh(), ui = core.ui();
    focus.sees(core.screen());
    expect(focus.on(core.screen(), next.page.controls)).toBe(key);
    expect([input.lastDevice, ui.lesson?.device, ui.handFocus, ui.handOpen, ui.handMoment?.name])
      .toEqual(['pad', 'controller', { card: index }, index, 'rest']);
    idle();
    return next;
  }
  function move(button: number, index: number) {
    const got = read([button]);
    expect(got.intents).toEqual([{ kind: 'focus', step: index === 1 ? 1 : -1, across: true }]);
    expect(core.pressed()).toBe(true);
    const s = r.refresh();
    expect(pad150Intent(core, focus, s.page.controls, got.intents[0]!)).toBe('screen');
    return aimAt(s, index);
  }
  function hold(also: number[] = []) {
    const got = read([...also, confirm]);
    expect([got.intents, got.by]).toEqual([[{ kind: 'confirm' }], [confirm]]);
    expect(core.pressed()).toBe(true);
    const landing = r.refresh(), key = focus.peek(core.screen(), landing.page.controls);
    const on = landing.page.controls.find(c => c.id === key && c.enabled && !c.unseen)!;
    expect(onHandCard(on)).toBe(true);
    const source = pad150Source(got.by[0]!);
    lifts.press(source, on.id, deal());
    const held = aimAt(landing, 0);
    expect(geometry(held.page)).toEqual(geometry(landing.page));
    expect(held.frame?.current(r.source, held.page)).toBe(true);
    const repeat = read([confirm]);
    expect([repeat.intents, repeat.lifted]).toEqual([[], also]);
    for (const place of repeat.lifted) expect(lifts.holds(pad150Source(place))).toBe(false);
    expect(lifts.holds(source)).toBe(true);
    idle();
    function release(credited: boolean) {
      const up = read();
      expect([up.intents, up.lifted]).toEqual([[], [confirm]]);
      const page = r.refresh().page;
      expect(geometry(page)).toEqual(geometry(held.page));
      const lifted = lifts.lift(pad150Source(up.lifted[0]!), deal());
      expect(lifted).toBe(on.id);
      expect(lifts.holds(source)).toBe(false);
      expect(core.pressed()).toBe(true);
      const target = page.controls.find(c => c.id === lifted && c.enabled && !c.unseen)!;
      expect(hit(page, centre(on.hit))).toBe(target);
      expect(onHandCard(target)).toBe(true);
      idle();
      lifts.clear();
      focus.press(core.screen(), target.id);
      expect(core.act(target.id)).toBe('input');
      for (let i = 0; i < handLimit() && state.run.overlay === r.hand; i++) core.step();
      expect(state.run.overlay).not.toBe(r.hand);
      expect([r.picks(), r.seen(), state.charges]).toEqual([[0], credited ? [FIRST_CARD] : [], r.charges]);
    }
    return { held, release };
  }
  expect(read()).toMatchObject({ active: false, intents: [], lifted: [] });
  expect([input.lastDevice, core.ui().lesson?.device]).toEqual(['pointer', 'touch']);
  return { r, read, move, hold, idle, bindings };
}

it('iPad 150 pad: neutral and aim leave touch in charge; only the Confirm lift picks, stale draws earn nothing', () => {
  const { r, read, move, hold } = pad150Ride('Xbox');
  expect(read([], 1)).toMatchObject({ active: false, aim: { x: 1, y: 0 }, intents: [] });
  expect(r.core.ui().lesson?.device).toBe('touch');
  const neutral = r.refresh();
  expect([...pad150Art(neutral.page), ...caps150(neutral.page), ...pad150Strips(neutral)]).toEqual([]);
  move(pad150Buttons.right, 1);
  expect(read([pad150Buttons.right]).intents).toEqual([]);
  expect(read().lifted).toEqual([pad150Buttons.right]);
  move(pad150Buttons.left, 0);
  const { held, release } = hold([pad150Buttons.left]);
  r.submit(held, false);
  r.setStale(true);
  r.submit(held, true);
  r.setStale(false);
  release(false);
});

it('iPad 150 pad: each family shows its playable tool art and focused demand on the sole credited H1 frame', async () => {
  for (const [id, prompts] of [['Xbox', 'xbox'], ['DualSense', 'playstation'], ['Nintendo', 'nintendo']] as const) {
    const { r, hold, bindings } = pad150Ride(id);
    expect(bindings.prompts).toBe(prompts);
    const list = await loadLayout('remap_keys', 'controller_caps' + (prompts === 'xbox' ? '' : '_' + prompts), family, pct);
    expect(pad150Prompts(list.elements)).toBe(prompts);
    const models = pad150Rows(list.elements), defaults = pad150Defaults(prompts);
    const { held, release } = hold(), { page } = held;
    r.submit(held, true);
    const art = pad150Art(page);
    expect.soft(art.length, prompts).toBe(inputs.tools.order.length);
    expect(caps150(page)).toHaveLength(0);
    for (const row of inputs.tools.order) {
      const model = models.find(m => m.action === row)!.slots[0]!.children![0]!;
      const label = (bindings.controller?.[row] ?? defaults[row]!)![0]!;
      expect(label).toBe(model.text);
      const physical = pad150Place(label, prompts)!;
      expect(pad150Cap(physical, prompts)).toBe(label);
      const buttons = Array.from({ length: pad150Buttons.right + 1 }, (_, n) => ({ pressed: n === physical }));
      const probe = new pad150Reader().read({ id, connected: true, axes: [0, 0, 0, 0], buttons }, false, false, bindings);
      expect(probe.intents.map(i => i.kind)).toContain(row);
      const tool = page.controls.find(c => !c.unseen && c.id === 'run.card.tool_' + row)!;
      const hits = art.filter(a => inBox(a.rect, tool.hit));
      expect.soft(hits.map(a => a.piece!.part), prompts + ':' + row).toEqual([model.part]);
      if (hits.length !== 1) continue;
      const cap = hits[0]!, rim = parts150(page, /^button\.round\./).find(a => inBox(a.rect, tool.drawn))!;
      expect(foot(cap.rect)).toBeGreaterThan(foot(rim.rect));
      expect(inBox(cap.rect, r.lay.safe) && (!cap.clip || inBox(cap.rect, cap.clip))).toBe(true);
      expect(rowOf(COMMITTED, cap.piece!)).not.toBeNull();
      const labels = visible150(page, cap.rect);
      expect(labels.map(t => clean(t.text))).toEqual([label]);
      expect(page.items.indexOf(labels[0]!)).toBeGreaterThan(page.items.indexOf(cap));
    }
    const strips = pad150Strips(held);
    expect.soft(strips.length, prompts + ': focused strip').toBe(1);
    if (strips.length === 1) {
      const [x, y, width, height] = strips[0]!.box!, band = blockRect(r.lay, { x, y, width, height });
      const face = captureHandFaces(r.state)[0]!;
      const want = [face.rankWord, face.element, ...face.body, face.partner].flatMap(l => l ? [clean(words(l.key, l.vars))] : []);
      expect(visible150(page, band).map(t => clean(t.text))).toEqual(want);
      expect(foot(band)).toBeLessThanOrEqual(Math.min(...rows(page).map(c => c.drawn.y)));
      expect(page.controls.some(c => !c.unseen && overlaps(c.hit, band))).toBe(false);
    }
    expect(page.items.filter(ink).some(t => clean(t.text) === clean(words('run.card.hint_read_all')))).toBe(false);
    release(true);
  }
});

it('iPad 150 pad: a finger after pad focus clears the strip and all caps without disconnecting', () => {
  const { r, move, read, idle } = pad150Ride('Nintendo');
  move(pad150Buttons.right, 1);
  read();
  const on = move(pad150Buttons.left, 0);
  read();
  r.submit(on, true);
  expect.soft(pad150Art(on.page).length).toBe(inputs.tools.order.length);
  expect.soft(pad150Strips(on).length).toBe(1);
  const title = on.page.items.filter(ink).find(t => clean(t.text) === clean(words('run.card.title')))!;
  const p = centre(title.rect);
  expect(hit(on.page, p)).toBeNull();
  expect(r.core.pressed(p)).toBe(true);
  expect(r.down(finger(9), p)).toBeUndefined();
  r.input.lastDevice = 'pointer';
  r.input.fingerLast = true;
  r.input.touch = null; // the previous input was not a finger; no borrowed touch receipt
  r.core.setRideDevice('touch');
  r.core.handFocus(null);
  r.core.step();
  const back = r.refresh();
  r.submit(back, true);
  expect([r.input.mixed, r.core.bindings().prompts, r.core.ui().lesson?.device, r.core.ui().handFocus ?? null])
    .toEqual([true, 'nintendo', 'touch', null]);
  expect([...pad150Art(back.page), ...caps150(back.page), ...pad150Strips(back)]).toEqual([]);
  idle();
});

// 038:7,3. Measure submitted pictures, never a second, hand-built binding.
import { capCode, ownKeys } from '../../src/app/inputs/keyboard';
import { captureHandFaces } from '../../src/ui/binders/g2/hand-face';
import inputs from '../../src/ui/lay-hand.inputs.json';
import { capsOf, inkRow, lineBase } from '../../src/ui/strip-words';
import { blockRect } from '../../src/ui/window-rule';

function focused150() {
  const r = ride(SEED + 2), { core, input, state } = r;
  const focus = new Focus(), lifts = new LiftChoice(), code = 'Enter';
  const unexpected = (): never => { throw new Error('Unexpected phone lookup or refresh'); };
  const upright = clerestoryRoute(core, unexpected);
  const { onHandCard } = handPointer(core, false, HAND_STANDARD.id, upright, unexpected, unexpected,
    unexpected, BACK, { taken: null, composed: null, stale: false, busy: unexpected });
  expect(core.pressed()).toBe(true);
  input.lastDevice = 'keys';
  input.mixed = true;
  core.setRideDevice('keys');
  core.setAttached({ keyboard: true });
  expect(keyIntent(code, 'hand', false, core.bindings())?.kind).toBe('confirm');
  const landing = r.refresh(), id = focus.peek(core.screen(), landing.page.controls);
  expect([id, core.ui().handFocus ?? null]).toEqual(['card:0', null]);
  const on = landing.page.controls.find(c => c.id === id && !c.unseen && c.enabled)!;
  expect(hit(landing.page, centre(on.hit))).toBe(on);
  expect(onHandCard(on)).toBe(true);
  lifts.press(code, on.id, handPressKey(core.screen(), state.run.overlay));
  expect(lifts.holds(code)).toBe(true);
  core.handFocus(on);
  core.step();
  const held = r.refresh(), ui = core.ui();
  expect([ui.lesson?.device, ui.handMoment?.name, ui.handFocus, ui.handOpen, ui.handDetail ?? null])
    .toEqual(['keys', 'rest', { card: 0 }, 0, null]);
  expect(geometry(held.page)).toEqual(geometry(landing.page));
  focus.sees(core.screen());
  expect(focus.on(core.screen(), held.page.controls)).toBe(on.id);
  expect(held.frame?.current(r.source, held.page)).toBe(true);
  r.submit(held, true);
  expect([r.picks(), r.seen(), state.charges]).toEqual([[], [], r.charges]);
  lifts.clear();
  return { ...held, r };
}

const foot = (b: Rect) => b.y + b.height;
const inBox = (a: Rect, b: Rect) => a.width > 0 && a.height > 0 && a.x >= b.x && a.y >= b.y &&
  a.x + a.width <= b.x + b.width && foot(a) <= foot(b);
const overlaps = (a: Rect, b: Rect) => a.x < b.x + b.width && b.x < a.x + a.width && a.y < foot(b) && b.y < foot(a);
const parts150 = (p: Composed, re: RegExp) => p.items.flatMap(i =>
  i.kind === 'rect' && i.alpha > 0 && i.piece && re.test(i.piece.part) ? [i] : []);
const caps150 = (p: Composed) => parts150(p, /^key\.(square|wide)$/);
function visible150(p: Composed, box: Rect) {
  const lines = p.items.filter(ink).filter(t => inBox(t.rect, box));
  for (const t of lines) {
    expect(t.sizePx > 0 && (!t.clip || inBox(t.rect, t.clip)) && (t.fit ?? 1) === 1, t.text).toBe(true);
    expect(clean((t.told ?? [t.text]).join(' '))).toBe(clean(t.text));
    expect(p.items.slice(p.items.indexOf(t) + 1).some(i => i.alpha > 0 && overlaps(i.rect, t.rect)), t.text).toBe(false);
  }
  return lines;
}
// Same first-capital measure as hand-bay-continuity-stage, including a wrapped lesson.
function crown150(t: Extract<Item, { kind: 'text' }>) {
  const n = t.told?.length ?? 1, pitch = t.sizePx * Math.max(1, t.lineHeight);
  const caps = capsOf(t.sizePx, t.weight), { rect } = t;
  if (!caps || !n || n > t.lines || (t.fit ?? 1) !== 1) throw new Error('Incomplete ink: ' + t.text);
  const y = rect.y + (rect.height - n * pitch) * (t.valign === 'top' ? 0 : t.valign === 'bottom' ? 1 : 0.5);
  const base = n === 1 && (t.ink || t.caps) ? inkRow(rect, caps, 0, 1) : lineBase({ ...t, rect: { ...rect, y, height: pitch } }, 1);
  if (base === null) throw new Error('Missing baseline: ' + t.text);
  return base - caps - (t.lift ?? 0);
}

it('iPad 150 keys: every playable tool shows its physical key under its rim; lowest cap balances title ink', () => {
  const { r, file, page } = focused150(), bindings = r.core.bindings(), defaults = ownKeys();
  const controls = page.controls.filter(c => !c.unseen && c.id.startsWith('run.card.tool_'));
  expect(controls.map(c => c.id)).toEqual(inputs.tools.order.map(row => 'run.card.tool_' + row));
  const feet: number[] = [];
  for (const [i, row] of inputs.tools.order.entries()) {
    const c = controls[i]!, slots = bindings.keyboard?.[row] ?? defaults[row]!;
    const key = slots.find(k => k !== null);
    if (!key) throw new Error('No binding in fresh hand: ' + row);
    const code = capCode(key);
    expect(code && keyIntent(code, 'hand', false, bindings)?.kind, row).toBe(row);
    const hits = caps150(page).filter(a => inBox(a.rect, c.hit));
    expect.soft(hits, row + ': physical cap for ' + key).toHaveLength(1);
    if (hits.length !== 1) continue;
    const cap = hits[0]!, rim = parts150(page, /^button\.round\./).filter(a => inBox(a.rect, c.drawn));
    expect(rim, row).toHaveLength(1);
    expect(foot(cap.rect)).toBeGreaterThan(foot(rim[0]!.rect));
    expect(inBox(cap.rect, r.lay.safe) && (!cap.clip || inBox(cap.rect, cap.clip))).toBe(true);
    expect(rowOf(COMMITTED, cap.piece!)).not.toBeNull();
    const tool = file.elements.find(e => e.name === c.name && e.kind === 'tool' && !e.hidden)!;
    expect(tool.children?.filter(e => !e.hidden && e.part === cap.piece!.part).map(e => e.text)).toEqual([key]);
    const labels = visible150(page, cap.rect);
    expect(labels.map(t => clean(t.text)), row).toEqual([key]);
    expect(page.items.indexOf(labels[0]!)).toBeGreaterThan(page.items.indexOf(cap));
    feet.push(foot(cap.rect));
  }
  expect(feet).toHaveLength(inputs.tools.order.length);
  const title = page.items.filter(ink).filter(t => clean(t.text) === clean(words('run.card.title')));
  expect(title).toHaveLength(1);
  const bottom = r.lay.heightPx - Math.max(...feet);
  expect(Math.abs(crown150(title[0]!) - bottom)).toBeLessThanOrEqual(inputs.rule.within_pt * r.lay.pxPerUnit);
});

it('iPad 150 keys: the focused card speaks in the hint band itself, clear of lesson, HUD and card tags', () => {
  const { r, file, page } = focused150(), face = captureHandFaces(r.state)[0]!;
  expect(face.card.item).toBe('iron_bulwark');
  expect(face.mount).toBeNull();
  const strips = file.elements.filter(e => e.name === 'detail strip' && !e.hidden);
  expect(strips, 'handStrip top-level room').toHaveLength(1);
  const strip = strips[0]!, [x, y, width, height] = strip.box!;
  const band = blockRect(r.lay, { x, y, width, height });
  expect(inBox(band, r.lay.safe) && !strip.control && strip.part !== 'tooltip').toBe(true);
  const want = [face.rankWord, face.element, ...face.body, face.partner].flatMap(l => l ? [l] : []);
  expect(face.body.length).toBeGreaterThan(0);
  const children = (strip.children ?? []).filter(e => !e.hidden && (e.opacity ?? 1) > 0);
  expect(children.map(e => [e.text_key, e.vars])).toEqual(want.map(l => [l.key, l.vars]));
  const detail = visible150(page, band);
  expect(detail.map(t => clean(t.text))).toEqual(want.map(l => clean(words(l.key, l.vars))));
  for (const [i, child] of children.entries()) {
    const [dx, dy, w, h] = child.box!;
    const cell = blockRect(r.lay, { x: x + dx, y: y + dy, width: w, height: h });
    expect(child.text === undefined && !child.control && inBox(detail[i]!.rect, cell), child.name).toBe(true);
  }
  expect(page.controls.some(c => !c.unseen && overlaps(band, c.hit))).toBe(false);
  const says = (s: string) => page.items.filter(ink).filter(t => clean(t.text) === clean(s));
  expect(says(words('run.card.hint_read_all'))).toHaveLength(0);
  const level = words('run.hud.level', { run_level: r.state.xp.level });
  const pill = parts150(page, /^pill\.dark$/).filter(i => says(level).some(t => inBox(t.rect, i.rect)));
  expect(pill).toHaveLength(1);
  const start = foot(pill[0]!.rect), cards = page.controls.filter(c => !c.unseen && c.id.startsWith('card:'));
  const top = Math.min(...cards.flatMap(c => [c.drawn.y, ...c.over.filter(i => i.alpha > 0).map(i => i.rect.y)]));
  expect(band.y >= start && foot(band) <= top).toBe(true);
  expect(parts150(page, /^(plate\.lesson|slot\.hud.*|tooltip)$/).some(i => overlaps(i.rect, band))).toBe(false);
  const marks = parts150(page, /^badge\.count(\.wide)?$/), lesson = says(words(FIRST_CARD));
  expect([marks.length, lesson.length]).toEqual([inputs.tools.order.length, 1]);
  const upper = Math.min(...[...lesson, ...detail].map(crown150)) - start;
  const lower = Math.min(...marks.map(i => i.rect.y)) - Math.max(...cards.map(c => foot(c.drawn)));
  expect(Math.min(upper, lower)).toBeGreaterThan(0);
  expect(Math.abs(upper - lower)).toBeLessThanOrEqual(inputs.rule.within_pt * r.lay.pxPerUnit);
});

it('iPad 150 fresh touch: no keyboard tool caps or focused detail strip on the owned landing', () => {
  const r = ride(SEED + 2), shot = r.refresh();
  expect([r.core.ui().lesson?.device, r.core.ui().handFocus ?? null, shot.fitted]).toEqual(['touch', null, true]);
  r.submit(shot, true);
  expect(caps150(shot.page)).toHaveLength(0);
  expect(shot.file.elements.filter(e => e.name === 'detail strip' && !e.hidden)).toHaveLength(0);
  expect([r.picks(), r.seen(), r.state.charges]).toEqual([[], [], r.charges]);
});

// 037:4–5, 038:7. Walk the real ring; the open pane changes its action, not its place.
// No fake focus on a disabled button: Focus.move visits only enabled stops.
import { SETTINGS } from '../../src/app/core';
import { takeIntent } from '../../src/app/inputs/intents';
import { SETTINGS_OPENS } from '../../src/app/roads';
import { slotControl, type RemapView } from '../../src/ui/binders/remap_keys';
import { REASON } from '../../src/ui/binders/hand-detail';

type BayRide = ReturnType<typeof ride>;
const keyTools = ['reroll', 'hold', 'banish', 'skip'] as const;
const toolId = (row: string) => 'run.card.tool_' + row;
const targets150 = (page: Composed) => page.controls.map(c =>
  [c.name === PANE ? PANE : c.id, c.drawn, c.hit, c.enabled, c.unseen]);
const says150 = (page: Composed, key: string) =>
  page.items.filter(ink).filter(t => clean(t.text) === clean(words(key)));

function submittedKeys150(core: BayRide['core'], file: LayoutFile, page: Composed) {
  const safe = core.layout().safe, keys = core.bindings(), defaults = ownKeys();
  expect(core.ui().lesson?.device).toBe('keys');
  expect(platesOf(file.elements).flatMap(p => p.lines.map(l => l.text_key))).toEqual([FIRST_CARD]);
  const plates = parts150(page, /^plate\.lesson$/);
  expect(plates).toHaveLength(1);
  expect(visible150(page, plates[0]!.rect).map(t => clean(t.text))).toEqual([clean(words(FIRST_CARD))]);
  expect(says150(page, CARD_TOOLS)).toHaveLength(0);
  const caps = caps150(page);
  let count = 0;
  for (const row of keyTools) {
    const slots = keys.keyboard?.[row] ?? defaults[row]!;
    const key = slots.find(k => k !== null);
    const button = page.controls.filter(c => !c.unseen && c.id === toolId(row));
    expect(button, row).toHaveLength(1);
    const c = button[0]!, found = caps.filter(cap => inBox(cap.rect, c.hit));
    const tool = file.elements.find(e => !e.hidden && e.kind === 'tool' && e.name === c.name)!;
    const badges = (tool.children ?? []).filter(e => !e.hidden && /^key\.(square|wide)$/.test(e.part ?? ''));
    expect(badges.map(e => e.text), row).toEqual(key ? [key] : []);
    expect(found, row).toHaveLength(key ? 1 : 0);
    if (!key) continue;
    count++;
    const code = capCode(key), cap = found[0]!;
    expect(code && keyIntent(code, 'hand', false, keys)?.kind, key).toBe(row);
    expect(cap.piece!.part).toBe(key.length > 1 ? 'key.wide' : 'key.square');
    expect(rowOf(COMMITTED, cap.piece!)).not.toBeNull();
    expect(inBox(cap.rect, safe) && (!cap.clip || inBox(cap.rect, cap.clip))).toBe(true);
    const rim = parts150(page, /^button\.round\./).filter(i => inBox(i.rect, c.drawn));
    expect(rim).toHaveLength(1);
    expect(foot(cap.rect)).toBeGreaterThan(foot(rim[0]!.rect));
    const labels = visible150(page, cap.rect);
    expect(labels.map(t => clean(t.text))).toEqual([key]);
    expect(page.items.indexOf(labels[0]!)).toBeGreaterThan(page.items.indexOf(cap));
  }
  expect(caps).toHaveLength(count);
  const title = says150(page, 'run.card.title');
  expect(title).toHaveLength(1);
  const bottom = core.layout().heightPx - Math.max(...caps.map(c => foot(c.rect)));
  expect(Math.abs(crown150(title[0]!) - bottom)).toBeLessThanOrEqual(inputs.rule.within_pt * core.layout().pxPerUnit);
}

function focusedStrip150(r: BayRide, shot: Shot, face: ReturnType<typeof captureHandFaces>[number]) {
  const { file, page } = shot, m = face.mount;
  const want = [face.rankWord, face.element, ...face.body, ...(m ? [m.stageWord, m.name, m.benefit] : []),
    face.partner].flatMap(line => line ? [line] : []);
  const strips = file.elements.filter(e => e.name === 'detail strip' && !e.hidden);
  expect(strips, String(face.card.item)).toHaveLength(1);
  const strip = strips[0]!, [x, y, width, height] = strip.box!;
  const band = blockRect(r.lay, { x, y, width, height });
  expect(!strip.control && strip.part !== 'tooltip' && inBox(band, r.lay.safe)).toBe(true);
  expect(page.controls.some(c => !c.unseen && overlaps(c.hit, band))).toBe(false);
  expect(parts150(page, /^(plate\.lesson|slot\.hud.*|tooltip)$/).some(i => overlaps(i.rect, band))).toBe(false);
  expect(says150(page, 'run.card.hint_read_all')).toHaveLength(0);
  const children = (strip.children ?? []).filter(e => !e.hidden && (e.opacity ?? 1) > 0);
  expect(children.map(e => [e.text_key, e.vars])).toEqual(want.map(l => [l.key, l.vars]));
  const actual = visible150(page, band);
  expect(actual.map(t => clean(t.text))).toEqual(want.map(l => clean(words(l.key, l.vars))));
  for (const [i, child] of children.entries()) {
    const [dx, dy, w, h] = child.box!;
    const cell = blockRect(r.lay, { x: x + dx, y: y + dy, width: w, height: h });
    expect(!child.control && child.text === undefined && inBox(actual[i]!.rect, cell), child.name).toBe(true);
  }
  const level = clean(words('run.hud.level', { run_level: r.state.xp.level }));
  const pills = parts150(page, /^pill\.dark$/).filter(p =>
    page.items.filter(ink).some(t => clean(t.text) === level && inBox(t.rect, p.rect)));
  expect(pills).toHaveLength(1);
  const start = foot(pills[0]!.rect), cards = page.controls.filter(c => !c.unseen && c.id.startsWith('card:'));
  const top = Math.min(...cards.flatMap(c => [c.drawn.y, ...c.over.filter(i => i.alpha > 0).map(i => i.rect.y)]));
  expect(band.y >= start && foot(band) <= top).toBe(true);
  const marks = parts150(page, /^badge\.count(\.wide)?$/);
  expect(marks).toHaveLength(keyTools.length);
  const upper = Math.min(...[...says150(page, FIRST_CARD), ...actual].map(crown150)) - start;
  const lower = Math.min(...marks.map(i => i.rect.y)) - Math.max(...cards.map(c => foot(c.drawn)));
  expect(Math.min(upper, lower)).toBeGreaterThan(0);
  expect(Math.abs(upper - lower)).toBeLessThanOrEqual(inputs.rule.within_pt * r.lay.pxPerUnit);
}

it('iPad 150 keys: arrows and Tab read every card, mount and reachable tool without moving targets or choosing', () => {
  const r = ride(SEED + 2), { core, input, state } = r, focus = new Focus();
  const faces = captureHandFaces(state), status = toolTold(state, r.hand);
  expect(faces).toHaveLength(3);
  expect(faces[0]!.card.item).toBe('iron_bulwark');
  expect(faces.slice(1).some(f => f.mount !== null)).toBe(true);
  const tools = keyTools.filter(row => status[row] === 'ready');
  expect(tools.length).toBeGreaterThan(0);
  const before = structuredClone([state.build, core.replay()!.inputs]);
  expect(core.pressed()).toBe(true);
  input.lastDevice = 'keys';
  input.mixed = true;
  core.setRideDevice('keys');
  core.setAttached({ keyboard: true });
  let shot = r.refresh();
  const baseline = structuredClone(targets150(shot.page));
  expect(focus.peek(core.screen(), shot.page.controls)).toBe('card:0');
  const walk = (code: string, id: string, shift = false) => {
    expect(core.pressed()).toBe(true);
    const intent = keyIntent(code, 'hand', shift, core.bindings());
    if (intent?.kind !== 'focus') throw new Error('Not navigation: ' + code);
    expect(takeIntent(core, focus, shot.page.controls, intent), id).toBe('screen');
    const ring = focus.peek(core.screen(), shot.page.controls);
    expect(ring, code).toBe(id);
    const on = shot.page.controls.find(c => c.id === ring)!;
    expect(on.enabled && !on.unseen).toBe(true);
    core.handFocus(on);
    core.step();
    shot = r.refresh();
    const { page, file, frame } = shot;
    expect(frame?.current(r.source, page), id).toBe(true);
    r.submit(shot, true);
    focus.sees(core.screen());
    expect(focus.on(core.screen(), page.controls)).toBe(id);
    expect(targets150(page), id).toEqual(baseline);
    expect([state.build, core.replay()!.inputs]).toEqual(before);
    expect([r.picks(), r.seen(), state.charges, r.hand.cards, core.handSubmittedPair()])
      .toEqual([[], [], r.charges, r.cards, false]);
    expect(core.ui().handDetail ?? null).toBeNull();
    submittedKeys150(core, file, page);
    const row = keyTools.find(t => id === toolId(t));
    for (const name of keyTools) expect(says150(page, 'run.card.help_' + name)).toHaveLength(name === row ? 1 : 0);
    if (row) {
      expect(core.ui().handFocus).toEqual({ tool: on.name });
      const why = REASON[status[row]](row);
      for (const key of ['run.card.help_' + row, ...(why ? [why] : [])]) {
        const text = says150(page, key);
        expect(text, key).toHaveLength(1);
        expect(inBox(text[0]!.rect, r.lay.safe)).toBe(true);
        expect(visible150(page, text[0]!.rect)).toContain(text[0]);
      }
      for (const key of ['run.card.tool_dim_used', ...keyTools.map(t => 'run.card.tool_dim_' + t)])
        if (key !== why) expect(says150(page, key)).toHaveLength(0);
    } else {
      const at = faces.findIndex((_, i) => id === 'card:' + i);
      expect([core.ui().handFocus, core.ui().handOpen]).toEqual([{ card: at }, at]);
      expect(page.controls.filter(c => !c.unseen && c.name === PANE).map(c => c.id)).toEqual([id]);
      focusedStrip150(r, shot, faces[at]!);
    }
  };
  walk('ArrowRight', 'card:1');
  walk('ArrowLeft', 'card:0');
  walk('Tab', 'card:1');
  walk('ArrowRight', 'card:2');
  for (const row of tools) walk('Tab', toolId(row));
  for (const row of tools.slice(0, -1).reverse()) walk('Tab', toolId(row), true);
  walk('Tab', 'card:2', true);
  walk('Tab', 'card:1', true);
  walk('Tab', 'card:0', true);
});

it('iPad 150 keys: real Remap keys leaves Reroll empty and Banish on slot two PageDown, with no stale cap', () => {
  // A separate fresh title so ride() and its original eight witnesses remain untouched.
  const core = createCore({ seed: SEED + 2, window: windowOf(family), handMoment: true });
  core.setTextSize(pct);
  core.setAttached({ keyboard: true });
  const remap = Object.entries(SETTINGS_OPENS).find(([, id]) => id === 'remap_keys')![0];
  for (const id of [SETTINGS, 'menu.settings.group_controls', remap]) expect(core.act(id), id).toBe('screen');
  expect(core.screen().id).toBe('remap_keys');
  const press = (code: string, ground: 'listen' | 'page') => {
    const intent = keyIntent(code, ground, false, core.bindings());
    if (!intent) throw new Error('Unheard ' + code);
    expect(takeIntent(core, new Focus(), composed(core).controls, intent), code).toBe('screen');
  };
  for (const [action, code] of [['hold', 'KeyR'], ['skip', 'KeyB'], ['banish', 'PageDown']] as const) {
    expect(core.act(slotControl(action, 1))).toBe('screen');
    expect((core.view() as RemapView).listening).toEqual({ action, slot: 1 });
    press(code, 'listen');
    expect((core.view() as RemapView).listening).toBeNull();
  }
  expect(core.bindings().keyboard).toMatchObject({
    hold: ['H', 'R'], reroll: [null, null], skip: ['S', 'B'], banish: [null, 'PageDown'],
  });
  press('Escape', 'page');
  press('Escape', 'page');
  expect(core.screen().id).toBe('title');
  const title = composed(core), start = title.controls.find(c => c.id === 'menu.title.ride')!;
  const p = centre(start.hit);
  expect(hit(title, p)).toBe(start);
  expect(core.pressed(p)).toBe(true);
  core.setRideDevice('touch');
  const touch = tabletTouch(core, finger(1), title, null, p);
  expect(touch).not.toBeNull();
  core.act(start.id);
  stepTo(core, HAND_STANDARD.id);
  const state = core.state()!, hand = state.run.overlay;
  if (hand?.kind !== 'hand') throw new Error('No earned hand');
  for (let i = 0; i < handLimit() && (state.run.frozen || state.run.gateTick < hand.inputFrom ||
    core.ui().handMoment?.name !== 'rest'); i++) core.step();
  expect([hand.handNo, hand.op, hand.cards[0]?.item, core.ui().handOpen, core.ui().handMoment?.name])
    .toEqual([FIRST, FIRST, 'iron_bulwark', 0, 'rest']);
  const before = structuredClone([state.charges, state.build, hand.cards, core.replay()!.inputs]);
  expect(core.pressed()).toBe(true);
  core.setRideDevice('keys');
  const keys = core.bindings();
  expect(['KeyR', 'KeyH', 'KeyB', 'KeyS', 'PageDown'].map(code => keyIntent(code, 'hand', false, keys)?.kind))
    .toEqual(['hold', 'hold', 'skip', 'skip', 'banish']);
  const screen = core.screen(), lay = core.layout();
  const get = (id: string, moment: string) => loadedLayout(id, moment, family, pct);
  const sibling = (m: string) => get(screen.id, m);
  const source = sibling(formMoment(screen.id, screen.moment!, family, pct))!;
  const room = roomUnderBanner(screen.id, source, screen.moment, core.banner(), sibling);
  const input: Input = { lastDevice: 'keys', mixed: true, fingerLast: true, touch, rest: null, taps: new TapWatch() };
  const command = () => ({ ...input });
  let current: Shot | undefined;
  const route = tabletRoute(core, () => ({ frame: current?.frame ?? null, page: current?.page ?? null,
    stale: false, input: command() }));
  const facts = core.ui(), view = core.view(), flashing = core.flashing();
  const ordinary = overRide(underBanner(screen.id, core.saveStands(),
    bound(screen.id, room.file, state, facts, true, room.sibling, view, flashing), get)!);
  const options: ComposeOptions = { overScene: true, nameOf, words, deviceScale: core.window().deviceScale,
    scroll: {}, shut: core.shut, cut: id => !!COMMITTED.parts[id], well: (id, rect) => wellOf(COMMITTED, id, rect),
    iconWidth: (id, h) => iconWidth(COMMITTED, id, h) };
  const keyOf = (f: LayoutFile) => JSON.stringify([screen, false, lay, pct, options.scroll, core.saveStands(), f.elements]);
  const choice = filigree(ordinary, { core, state, facts, view, flashing, room, command, page: null, frame: null },
    keyOf, options);
  const file = choice.fitted?.laid ?? choice.ordinary;
  const seal = choice.fitted?.seal ?? core.prepareHand(room.file, file);
  const page = compose(file, lay, options), frame = seal?.(page);
  if (!frame || !frame.current(source, page)) throw new Error('Missing current remapped hand');
  current = { file, frame, page, fitted: !!choice.fitted, key: choice.fitted?.key ?? keyOf(file) };
  const log: Composed[] = [];
  route.submit(frame, page, { visible: () => true, render(picture) { log.push(picture); return picture; } });
  expect(log).toHaveLength(1);
  expect(log[0]).toBe(page);
  submittedKeys150(core, file, page);
  expect(caps150(page)).toHaveLength(3);
  expect(page.items.filter(ink).some(t => clean(t.text) === 'R')).toBe(false);
  expect([state.charges, state.build, hand.cards, core.replay()!.inputs]).toEqual(before);
  expect([core.handSubmittedPair(), (core.ui().lessonsSeen ?? []).filter(k => k === FIRST_CARD || k === CARD_TOOLS)])
    .toEqual([false, []]);
});
