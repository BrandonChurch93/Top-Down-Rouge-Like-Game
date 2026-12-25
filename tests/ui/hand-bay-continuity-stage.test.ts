// Headless, ready forms and committed kit. The event facts are supplied at
// actual composed hits, not browser events; the synchronous surface records
// pages, not GPU pixels. No synthetic hand, lesson receipt or route result.
import './fit/limit-loop';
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
import { iconWidth } from '../../src/ui/beside';
import rules from '../../src/data/ui/rules.json';
import { SKIP_FLOOR_XP } from '../../src/sim/cards/index';
import { cardTold, toolTold } from '../../src/sim/cards/told';
import { coins, count, healthVars, rankPlaces, xpShare } from '../../src/ui/bind';
import { itemOf, shownItem } from '../../src/ui/item-art';
import { handRoom, handRoomPct } from '../../src/ui/binders/first-hand-lesson';
import inputs from '../../src/ui/lay-hand.inputs.json';
import { capsOf, inkRow, lineBase } from '../../src/ui/strip-words';
import { pinnedRect } from '../../src/ui/window-rule';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { PANE } from '../../src/ui/binders/hand-detail';
import { CARD_TOOLS, FIRST, FIRST_CARD, HAND_MOMENTS, platesOf, screens } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { compose, type Composed, type ComposeOptions, type Item } from '../../src/ui/compose';
import { formMoment, HAND_STANDARD } from '../../src/ui/flow';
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
type Shot = { page: Composed; frame: HandFrame | null; file: LayoutFile; key: string; fitted: boolean;
  source: LayoutFile; path: 'sealed' | 'declined' | 'seal refused' };
beforeAll(async () => {
  await widths();
  for (const size of [handRoomPct(), pct]) await loadLayout(screens[0], HAND_MOMENTS.first, family, size);
  await loadLayout(HAND_STANDARD.id, HAND_STANDARD.moment, family, pct);
  await loadLayout(HAND_STANDARD.id, 'hand_pick_banish', family, pct);
  for (const moment of ['banish_new', 'banish_carried'])
    await loadLayout('banish_confirm', formMoment('banish_confirm', moment, family, pct), family, pct);
  expect(COMMITTED_FAULTS).toEqual([]);
});

function ride(seed: number, calm = false, window = windowOf(family)) {
  const core = createCore({ seed, window, handMoment: true, deviceReduceMotion: calm });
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
  const state = core.state()!, overlay = state.run.overlay;
  if (overlay?.kind !== 'hand') throw new Error('No earned hand');
  const hand = overlay;
  for (let i = 0; i < handLimit() && (state.run.frozen || state.run.gateTick < hand.inputFrom ||
    core.ui().handMoment?.name !== 'rest'); i++) core.step();
  expect(core.screen()).toMatchObject(HAND_STANDARD);
  expect([hand.handNo, hand.op, hand.cards.length, core.ui().handOpen]).toEqual([FIRST, FIRST, 3, 0]);
  expect([state.run.frozen, state.run.gateTick >= hand.inputFrom, core.ui().handMoment?.name,
    core.ui().lesson?.device, core.options().reduceMotion]).toEqual([false, true, 'rest', 'touch', calm]);
  const lay = core.layout();
  expect([lay.family, core.store.textSizePct()]).toEqual([family, pct]);
  const get = (id: string, m: string) => loadedLayout(id, m, family, pct);
  const options: ComposeOptions = { overScene: true, nameOf, words, deviceScale: core.window().deviceScale,
    scroll: {}, shut: core.shut, cut: id => !!COMMITTED.parts[id], well: (id, r) => wellOf(COMMITTED, id, r),
    iconWidth: (id, h) => iconWidth(COMMITTED, id, h) };
  const charges = structuredClone(state.charges), cards = structuredClone(hand.cards);
  const picks = () => core.replay()!.inputs.flatMap(i => i.type === 'pick' ? [i.position] : []);
  const seen = () => (core.ui().lessonsSeen ?? []).filter(k => k === FIRST_CARD || k === CARD_TOOLS);
  const stable = () => JSON.stringify([hand, state.build, state.charges, core.ui().handOpen, core.replay()!.inputs, seen()]);
  const command = () => ({ ...input });
  let current: Shot | undefined;
  let originalKey = '';
  let original: LayoutFile | undefined;
  const route = tabletRoute(core, () => ({ page: current?.page ?? null, frame: current?.frame ?? null,
    stale: false, input: command() }));
  const controls = (f: LayoutFile) => {
    const page = compose(f, lay, options);
    for (const el of page.items) if (el.kind !== 'text' && el.piece &&
      ['slot.hud', 'plate.lesson', 'badge.count'].includes(el.piece.part)) expect(rowOf(COMMITTED, el.piece)).not.toBeNull();
    return page;
  };
  function refresh(): Shot {
    const facts = core.ui(), view = core.view(), flashing = core.flashing();
    const screen = core.screen(), sibling = (m: string) => get(screen.id, m);
    const source = sibling(formMoment(screen.id, screen.moment!, family, pct))!;
    expect(source).toBeTruthy();
    expect([core.banner(), core.fading(), core.review, core.asking(), core.fixed()]).toEqual([null, null, null, false, false]);
    const room = roomUnderBanner(screen.id, source, screen.moment, core.banner(), sibling);
    const ordinary = overRide(underBanner(screen.id, core.saveStands(),
      bound(screen.id, room.file, state, facts, true, room.sibling, view, flashing), get)!);
    const keyOf = (f: LayoutFile) => JSON.stringify([screen, false, lay, pct, options.scroll, core.saveStands(), f.elements]);
    original = ordinary;
    originalKey = keyOf(ordinary);
    const stamp = () => JSON.stringify([source, ordinary, stable(), facts.handDetail, current?.page]);
    const before = stamp();
    const choice = screen.id !== HAND_STANDARD.id ? { ordinary, fitted: null } : filigree(ordinary, { core, state, facts, view, flashing, room,
      command, page: current?.page ?? null, frame: current?.frame ?? null }, keyOf, options);
    expect(stamp() === before).toBe(true);
    const plan = choice.fitted;
    let file = plan?.laid ?? choice.ordinary, key = plan?.key ?? keyOf(file);
    const seal = screen.id === HAND_STANDARD.id ? plan?.seal ?? core.prepareHand(room.file, file) : null;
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
    current = { file, key, frame, page, fitted: !!plan && plan.laid === file, source,
      path: !plan ? 'declined' : plan.laid === file && frame ? 'sealed' : 'seal refused' };
    return current;
  }
  function submit(s: Shot, visible: boolean, staysVisible = visible) {
    const log: Composed[] = [], checks: boolean[] = [];
    const surface = { visible() {
      const value = log.length ? staysVisible : visible;
      checks.push(value);
      return value;
    }, render(page: Composed) { log.push(page); return page; } };
    if (s.frame) route.submit(s.frame, s.page, surface);
    else { surface.render(s.page); route.leave(); }
    expect(log).toHaveLength(1);
    expect(log[0]).toBe(s.page);
    expect(seen()).toEqual([]);
    return { page: log[0]!, checks };
  }
  const long = settingNumber('level_up_long_press_s');
  const stick = playerStick(k => core.store.setting(k));
  stick.fit(lay.scale * core.window().deviceScale);
  function press(index: number | string) {
    const screen = core.screen();
    const page = current!.page, target = typeof index === 'number' ? rows(page)[index]! :
      page.controls.find(c => c.id === index && c.enabled && !c.unseen)!;
    const at = centre(target.hit), e = finger(7);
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
    const held = { pointer, id, enabled: under.enabled, allow: contact?.allow };
    input.rest = held;
    function lift(seconds: number, mode: 'up' | 'cancel' | 'slide' = 'up') {
      expect(input.rest).toBe(held);
      input.rest = null;
      const up = finger(pointer);
      const end = mode === 'cancel' ? null : mode === 'slide' ? { x: 0, y: 0 } : at;
      if (end) taps.stays(pointer, end.x, end.y, (x, y) => stick.rests(x, y));
      const tap = releaseHand(core, taps, held, pointer, !!end, seconds, q => {
        const on = hit(refresh().page, q);
        return on && held.allow && !held.allow(up, on) ? null : on;
      }, end);
      return tap ? core.act(tap.id, tap.along) : null;
    }
    return { owned: !!contact, lift, at, pointer, moveOff() {
      expect(taps.stays(pointer, 0, 0, (x, y) => stick.rests(x, y))).toBe(false);
      expect(taps.waits(pointer)).toBe(false);
    } };
  }
  function confirm() {
    const now = core.screen();
    expect(now.id).toBe('banish_confirm');
    const prompt = refresh();
    submit(prompt, true);
    const action = 'run.card.banish_confirm';
    const button = prompt.page.controls.find(c => c.id === action && c.enabled && !c.unseen)!;
    const at = centre(button.hit), e = finger(8);
    expect(hit(prompt.page, at)).toBe(button);
    expect(core.pressed(at)).toBe(true);
    expect(route.down(e, at)).toBeUndefined();
    core.setRideDevice('touch');
    input.touch = tabletTouch(core, e, prompt.page, prompt.frame, at);
    refresh();
    const under = hit(refresh().page, at)!;
    expect(under.id).toBe(action);
    expect(core.handRest(under)).toBe(false);
    const ask = hand.banishAsk, op = hand.op, pointer = e.pointerId;
    taps.begin({ pointer, id: under.id, ...at, screen: now.id + '/' + now.moment,
      along: (at.x - under.drawn.x) / under.drawn.width });
    expect(taps.stays(pointer, at.x, at.y, (x, y) => stick.rests(x, y))).toBe(true);
    const up = taps.lift(pointer)!;
    expect(state.run.overlay).toBe(hand);
    expect(core.layout()).toBe(lay);
    expect([hand.banishAsk, hand.op, up.id, hit(refresh().page, at)?.id]).toEqual([ask, op, action, action]);
    expect(core.pressed()).toBe(true);
    expect(core.act(up.id)).toBe('input');
  }
  return { core, state, hand, cards, charges, long, submit, press, refresh, stable, picks, seen, confirm,
    input, down: route.down, ordinary: () => ({ key: originalKey, file: original!, page: controls(original!) }) };
}

function continuity(mode: 'cancel' | 'slide') {
  const r = ride(SEED + 2), { core, hand, state } = r, start = r.refresh(), before = r.stable();
  const index = mode === 'cancel' ? 0 : 1;
  expect(start.fitted).toBe(true);
  r.submit(start, true);
  const press = r.press(index);
  expect(press.owned).toBe(true);
  const hz = core.data.stepHz, threshold = Math.ceil(hz * r.long);
  let printed = 0, detail = 0;
  // No handRested override. The real restStep clock advances to the read.
  for (let tick = 1; tick <= threshold + 2; tick++) {
    if (tick === threshold + 1 && mode === 'slide') press.moveOff();
    core.step();
    const shot = r.refresh();
    expect(shot.fitted, mode + ' tick ' + tick).toBe(true);
    expect(geometry(shot.page)).toEqual(geometry(start.page));
    expect(shot.frame).not.toBeNull();
    r.submit(shot, true);
    printed++;
    const caption = shot.page.items.filter(ink).filter(i => clean(i.text) === clean(words(FIRST_CARD)));
    expect(caption).toHaveLength(1);
    expect(caption[0]!.told).toHaveLength(2);
    expect(platesOf(shot.file.elements).flatMap(p => p.lines.map(l => l.text_key))).toEqual([FIRST_CARD]);
    const pane = shot.file.elements.find(e => e.name === PANE)!;
    expect(pane.control).toBe('card:0');
    if (tick < threshold) {
      expect(core.ui().handDetail ?? null).toBeNull();
      expect(shot.key).toBe(start.key);
    } else {
      detail++;
      expect(core.ui().handDetail).toEqual({ card: index });
      expect(shot.page.items.filter(ink).some(t => clean(t.text) === clean(nameOf(r.cards[index]!.item!)) &&
        t.rect.x >= shot.page.controls.find(c => c.name === PANE)!.drawn.x)).toBe(true);
    }
    expect(r.stable()).toBe(before);
  }
  expect(press.lift(printed / hz, mode)).toBeNull();
  expect(core.ui().handDetail ?? null).toBeNull();
  expect(r.input.taps.waits(press.pointer)).toBe(false);
  // The previous sheet is still standing. No intervening refresh or submit.
  expect(core.pressed(press.at)).toBe(true);
  expect(r.down(finger(press.pointer), press.at)).toBeNull();
  expect(r.stable()).toBe(before);
  const fresh = r.refresh();
  expect(fresh.key).toBe(start.key);
  expect(fresh.fitted).toBe(true);
  r.submit(fresh, true);
  const accepted = r.press(index);
  expect([accepted.owned, accepted.pointer]).toEqual([true, press.pointer]);
  if (index === 1) {
    expect(accepted.lift(r.long / 2)).toBe('screen');
    expect(core.ui().handOpen).toBe(index);
    expect(r.picks()).toEqual([]);
    expect(r.seen()).toEqual([]);
    r.submit(r.refresh(), true);
    expect(r.press(index).lift(r.long / 2)).toBe('input');
  } else expect(accepted.lift(r.long / 2)).toBe('input');
  core.step();
  expect(core.ui().handMoment?.name).toBe('choice');
  for (let i = 0; i < handLimit() && state.run.overlay === hand; i++) core.step();
  expect(state.run.overlay).not.toBe(hand);
  expect(r.picks()).toEqual([index]);
  expect(state.charges).toEqual(r.charges);
  expect(r.seen()).toEqual([FIRST_CARD]);
  console.log('150 continuity', JSON.stringify({ mode, hz, threshold, printed, detail, index,
    premature: 'refused', picks: r.picks(), seen: r.seen(), charges: state.charges }));
}

function replace(tool: 'reroll' | 'banish') {
  const r = ride(SEED + 2), { core, hand, state } = r;
  const start = r.refresh();
  expect(start.fitted).toBe(true);
  r.submit(start, true);
  const press = r.press('run.card.tool_' + tool);
  expect(press.owned).toBe(false);
  expect(press.lift(r.long / 2)).toBe(tool === 'reroll' ? 'input' : 'screen');
  if (tool === 'banish') {
    expect(core.ui().handMode).toBe('banish');
    const pick = r.refresh();
    expect(pick.fitted).toBe(false);
    r.submit(pick, true);
    expect(r.press(0).lift(r.long / 2)).toBe('input');
    stepTo(core, 'banish_confirm');
    expect(hand.banishAsk).toBe(0);
    expect(state.charges).toEqual(r.charges);
    r.confirm();
  }
  core.step();
  expect(core.ui().handMoment).toMatchObject({ name: 'swap', by: tool === 'reroll' ? 'reroll' : 'confirm' });
  for (let i = 0; i < handLimit() && (core.ui().handMoment?.name !== 'rest' ||
    state.run.gateTick < hand.inputFrom); i++) core.step();
  expect([hand.handNo, hand.op, hand.banishAsk, core.ui().handMoment?.name]).toEqual([1, 2, null, 'rest']);
  expect(state.run.overlay).toBe(hand);
  expect(hand.cards).not.toEqual(r.cards);
  if (tool === 'banish') expect(state.build.banished).toEqual([r.cards[0]!.item]);
  const cost = { ...r.charges, [tool]: r.charges[tool] - 1 };
  expect(state.charges).toEqual(cost);
  const next = r.refresh(), ordinary = r.ordinary();
  expect(next.fitted).toBe(false);
  expect(next.file).toBe(ordinary.file);
  expect(next.key).toBe(ordinary.key);
  expect(next.page).toEqual(ordinary.page);
  r.submit(next, true);
  const after = r.stable(), ordinaryRead = r.press(0);
  expect(ordinaryRead.owned).toBe(false);
  core.step();
  const read = r.refresh();
  expect(read.fitted).toBe(false);
  r.submit(read, true);
  expect(ordinaryRead.lift(1 / core.data.stepHz, 'cancel')).toBeNull();
  expect(r.stable()).toBe(after);
  expect(r.picks()).toEqual([]);
  expect(r.seen()).toEqual([]);
  expect(state.charges).toEqual(cost);
  console.log('150 ordinary', JSON.stringify({ tool, op: hand.op, cards: hand.cards.map(c => c.item),
    charges: state.charges, picks: r.picks(), seen: r.seen(), owned: ordinaryRead.owned }));
}

it('A submitted tablet rest each step reaches its long read and cancellation retires the old landing', () => {
  continuity('cancel');
});

it('Sliding away from a continuously painted tablet read requires a new visible open and confirmation', () => {
  continuity('slide');
});

it('A real Reroll leaves the tablet replacement on its ordinary file and one charge is spent', () => {
  replace('reroll');
});

it('A real Banish confirmation refills on the ordinary tablet route without inheriting a selector', () => {
  replace('banish');
});

// 038: measure only the visible page accepted by the tablet owner. This is
// composed kit geometry and snapped face metrics, not a pixel or DOM test.
const foot = (r: Rect) => r.y + r.height;
const right = (r: Rect) => r.x + r.width;
const meets = (a: Rect, b: Rect) => a.x < right(b) && b.x < right(a) && a.y < foot(b) && b.y < foot(a);
const inside = (a: Rect, b: Rect) => a.x >= b.x && a.y >= b.y && right(a) <= right(b) && foot(a) <= foot(b);
function one<T>(items: T[], label: string): T {
  expect(items, label).toHaveLength(1);
  return items[0]!;
}
function crown(t: Extract<Item, { kind: 'text' }>) {
  const lines = t.told ?? [t.text], pitch = t.sizePx * Math.max(1, t.lineHeight);
  expect(clean(lines.join(' '))).toBe(clean(t.text));
  expect(t.fit ?? 1).toBe(1);
  expect(t.clip).toBeUndefined();
  const caps = capsOf(t.sizePx, t.weight);
  if (!caps || !lines.length || lines.length > t.lines) throw new Error('Incomplete ink: ' + t.text);
  const { rect } = t, air = rect.height - lines.length * pitch;
  const y = rect.y + air * (t.valign === 'top' ? 0 : t.valign === 'bottom' ? 1 : 0.5);
  const base = lines.length === 1 && (t.ink || t.caps) ? inkRow(rect, caps, 0, 1)
    : lineBase({ ...t, rect: { ...rect, y, height: pitch } }, 1);
  if (base === null) throw new Error('Missing baseline: ' + t.text);
  return base - caps - (t.lift ?? 0);
}

function measured(r: ReturnType<typeof ride>, s: Shot) {
  const { core, state, hand } = r, lay = core.layout(), k = lay.pxPerUnit, d = core.window().deviceScale;
  const { rule, floors } = inputs, clearance = rules.shapes.ipad.gap_min * d;
  const { page, checks } = r.submit(s, true);
  expect(s.path, 'unsupported: ordinary page (' + s.path + ') cannot establish Bay spacing').toBe('sealed');
  expect(checks).toEqual([true, true]);
  expect(s.frame?.current(s.source, page)).toBe(true);
  expect(s.frame?.pointer?.(s.source, page), 'rendered but no current presentation').toBe(true);
  const text = page.items.filter(ink);
  const pieces = (prefix: string) => page.items.flatMap(i =>
    i.kind === 'rect' && i.alpha > 0 && i.piece?.part.startsWith(prefix) ? [i] : []);
  const parts = (id: string) => pieces(id).filter(i => i.piece?.part === id).map(i => i.rect);
  const says = (s: string) => text.filter(t => clean(t.text) === clean(s));
  const title = one(says(words('run.card.title')), 'title');
  const hint = one(says(words(FIRST_CARD)), 'first word');
  const plate = one(parts('plate.lesson'), 'lesson');
  const line = one(platesOf(s.file.elements).flatMap(p => p.lines), 'bound lesson');
  expect(line.text_key).toBe(FIRST_CARD);
  expect(line.depth).toBeTruthy();
  const range = one(page.depths?.filter(p => p.name === line.depth) ?? [], 'sealed lesson');
  expect(one(page.items.slice(range.from, range.to).filter(ink), 'lesson ink')).toBe(hint);
  expect(inside(hint.rect, plate) && inside(plate, lay.safe)).toBe(true);
  expect(page.items.slice(range.to).some(i => i.alpha > 0 && meets(i.rect, hint.rect))).toBe(false);
  for (const key of [CARD_TOOLS, 'run.card.hint_read_all']) expect(says(words(key))).toHaveLength(0);

  const cards = page.controls.filter(c => c.id.startsWith('card:'));
  expect(rows(page).map(c => c.id)).toEqual(hand.cards.map((_, n) => 'card:' + n));
  const pane = one(cards.filter(c => c.name === PANE), 'open pane');
  expect(pane.id).toBe('card:' + core.ui().handOpen);
  expect(s.file.elements.filter(e => !e.hidden && e.name === 'detail strip')).toHaveLength(0);
  const demand = core.ui().handDetail;
  const showing = demand && 'card' in demand ? demand.card : core.ui().handOpen!;
  one(says(nameOf(hand.cards[showing]!.item!)).filter(t => inside(t.rect, pane.drawn)), 'pane reading');
  const regions = (c: typeof cards[number]) => [c.hit, c.drawn, ...c.over.filter(i => i.alpha > 0).map(i => i.rect)];
  expect(page.controls.flatMap(regions).some(a => meets(a, plate))).toBe(false);
  const tags = cards.flatMap(c => {
    const over = c.over.filter(i => i.alpha > 0 && i.rect.y < c.drawn.y);
    expect(over.some(i => i.kind !== 'text' && i.piece && page.items.includes(i)), c.name).toBe(true);
    expect(over.some(ink), c.name).toBe(true);
    return over.map(i => i.rect);
  });
  const native = loadedLayout(screens[0], HAND_MOMENTS.first, family, handRoomPct());
  const owed = native && handRoom(native);
  if (!owed) throw new Error('No native lesson clearance');
  const room = (Math.min(...cards.flatMap(regions).map(a => a.y)) - foot(plate)) / k;
  expect(room, 'submitted lesson to first hit, frame or tag').toBeGreaterThanOrEqual(owed);

  const slots = parts('slot.hud'), sourceSlots = s.source.elements.filter(e => /^(weapon|relic) slot \d+$/.test(e.name));
  expect(sourceSlots).toHaveLength(12);
  expect(slots).toHaveLength(sourceSlots.length);
  for (const e of sourceSlots) {
    const [x, y, width, height] = e.box!;
    expect(slots).toContainEqual(pinnedRect(lay, { x, y, width, height }, 'top_left'));
  }
  expect(Math.min(...tags.map(a => a.y)) - Math.max(...slots.map(foot))).toBeGreaterThanOrEqual(rule.rows_clear_pt * d);
  const track = one(parts('bar.xp.track'), 'XP');
  expect(track.y).toBe(lay.safe.y);
  expect(s.file.elements.find(e => e.part === 'bar.xp.track')?.children?.find(e => e.part === 'bar.fill.cyan')?.amount)
    .toBe(state.xp.handQueue.length ? 1 : xpShare(state));
  const level = words('run.hud.level', { run_level: state.xp.level });
  const source = (name: string) => one(s.source.elements.filter(e => e.name === name), name);
  const seal = source('level seal');
  expect(seal).toMatchObject({ part: 'seal', pin: 'top_left' });
  const [x, y, width, height] = seal.box! as [number, number, number, number];
  const pinned = pinnedRect(lay, { x, y, width, height }, 'top_left');
  const seals = parts('seal');
  const badge = one(seals.filter(a => inside(a, pinned) && inside(pinned, a)), 'HUD level seal');
  const hud = [track, ...slots, one(parts('button.iconbox.pause'), 'pause'), badge];
  const crest = one(source('title banner crest').children!.filter(e => e.part === 'seal'), 'source crest');
  expect(one(crest.children!, 'source star').part).toBe('seal.star.wax');
  const others = seals.filter(a => a !== badge), stars = parts('seal.star.wax');
  const visible = (name: string) => s.file.elements.filter(e => !e.hidden && e.name === name);
  if (visible('title banner crest').length) {
    one(visible('title banner crest'), 'bound crest');
    const other = one(others, 'banner seal');
    expect(inside(one(stars, 'crest star'), other) && !meets(other, badge)).toBe(true);
  } else {
    one(visible('head pill'), 'replacement heading');
    expect([...others, ...stars]).toHaveLength(0);
  }
  expect(source('title banner counter')).toMatchObject({ part: 'pill.dark', text_key: 'run.card.queue' });
  expect(state.xp.handQueue).toHaveLength(0);
  expect(visible('title banner counter')).toHaveLength(0);
  expect(says(words('run.card.queue', { from: 1, to: 1 }))).toHaveLength(0);
  const read = (part: string, label: string) => {
    const box = one(parts(part).filter(a => says(label).some(t => meets(t.rect, a))), label);
    hud.push(box);
    return box;
  };
  read('bar.health.track', words('run.hud.health', healthVars(state.rider)));
  const hudLevel = read('plate.level', level);
  read('pill.dark.plain', words('run.hud.gold', { gold: coins(state.gold.collected) }));
  read('pill.dark.plain', words('run.hud.kills', { kills: count(state.stats.kills) }));
  expect(hud.some(a => !inside(a, lay.safe) || meets(a, plate) || meets(a, title.rect))).toBe(false);

  const ids: ('reroll' | 'hold' | 'banish' | 'skip')[] = ['reroll', 'hold', 'banish', 'skip'];
  const tools = page.controls.filter(c => c.id.startsWith('run.card.tool_'));
  expect(tools.map(c => c.id)).toEqual(ids.map(id => 'run.card.tool_' + id));
  const rims = pieces('button.round.').map(i => i.rect).sort((a, b) => a.x - b.x);
  const marks = [...parts('badge.count'), one(parts('badge.count.wide'), 'payout')].sort((a, b) => a.x - b.x);
  expect([rims.length, marks.length, pieces('key.').length]).toEqual([ids.length, ids.length, 0]);
  const ready = toolTold(state, hand);
  for (const [n, id] of ids.entries()) {
    const mark = marks[n]!, rim = rims[n]!, tool = tools[n]!;
    expect(tool.enabled).toBe(ready[id] === 'ready');
    expect(inside(rim, tool.drawn) && meets(mark, rim) && inside(mark, lay.safe)).toBe(true);
    const label = id === 'skip' ? words('run.card.tool_skip_xp',
      { xp: Math.max(SKIP_FLOOR_XP, Math.floor(hand.cost * settingNumber('skip_xp_share'))) }) : String(state.charges[id]);
    const printed = one(text.filter(t => meets(t.rect, mark)), id).text;
    expect(printed.replace(/\u00a0/g, ' ')).toBe(label.replace(/\u00a0/g, ' '));
    if (n) expect(mark.x - right(marks[n - 1]!)).toBeGreaterThanOrEqual(clearance);
  }
  for (const [n, c] of [...cards, ...tools].entries()) {
    expect(c.unseen || !inside(c.hit, lay.safe)).toBe(false);
    expect(Math.min(c.hit.width, c.hit.height)).toBeGreaterThanOrEqual(floors.finger_pt * d);
    for (const b of [...cards, ...tools].slice(0, n)) {
      const a = c.hit, q = b.hit;
      expect(Math.max(a.x - right(q), q.x - right(a), a.y - foot(q), q.y - foot(a))).toBeGreaterThanOrEqual(clearance);
    }
  }
  const pill = one(parts('pill.dark').filter(a => says(level).some(t => meets(a, t.rect))), 'earned level pill, not HUD');
  expect(meets(pill, hudLevel)).toBe(false);
  const head = one(visible('head pill'), 'bound earned pill');
  expect(head.part).toBe('pill.dark');
  expect(one(head.children!, 'unaccompanied level')).toMatchObject({
    name: 'head level', text_key: 'run.hud.level', vars: { run_level: state.xp.level },
  });
  expect(says(level)).toHaveLength(2);
  one(says(level).filter(t => inside(t.rect, pill)), 'earned level ink');
  const top = crown(title) / d, bottom = (lay.heightPx - Math.max(...rims.map(foot))) / d;
  const upper = (crown(hint) - foot(pill)) / d;
  const lower = (Math.min(...marks.map(a => a.y)) - Math.max(...cards.map(c => foot(c.drawn)))) / d;
  expect(foot(pill)).toBeLessThanOrEqual(plate.y);
  expect(Math.min(top, bottom)).toBeGreaterThanOrEqual(lay.insetsPx.bottom / d + rule.inset_plus_pt);
  expect(Math.min(upper, lower)).toBeGreaterThanOrEqual(clearance / d);
  expect(Math.abs(top - bottom), JSON.stringify({ top, bottom })).toBeLessThanOrEqual(rule.within_pt);
  expect(Math.abs(upper - lower), JSON.stringify({ upper, lower })).toBeLessThanOrEqual(rule.within_pt);
  return { top, bottom, upper, lower, room, owed, plate };
}

it('038 measures the owned earned tablet first word and its held reading on visible submissions', () => {
  for (const calm of [false, true]) {
    const r = ride(SEED + 2, calm), start = r.refresh(), saved = r.stable();
    const initial = measured(r, start), press = r.press(1);
    expect(press.owned).toBe(true);
    const ticks = Math.ceil(r.long * r.core.data.stepHz) + 1;
    for (let n = 1; n <= ticks; n++) {
      r.core.step();
      const shot = r.refresh();
      if (n === ticks) {
        expect(r.core.ui().handDetail).toEqual({ card: 1 });
        expect(measured(r, shot)).toEqual(initial);
        expect(geometry(shot.page)).toEqual(geometry(start.page));
      } else r.submit(shot, true);
    }
    expect(press.lift(ticks / r.core.data.stepHz, 'cancel')).toBeNull();
    expect(measured(r, r.refresh())).toEqual(initial);
    expect(r.stable()).toBe(saved);
    expect(r.picks()).toEqual([]);
    expect(r.input.taps.waits(press.pointer)).toBe(false);
    expect(r.core.ui().handDetail ?? null).toBeNull();
  }
});

it('038 excludes a lost presentation and a missing touch witness, even if a page rendered', () => {
  for (const absent of [false, true]) {
    const r = ride(SEED + 2), saved = r.stable();
    if (absent) r.input.touch = null;
    const s = r.refresh(), { page, checks } = r.submit(s, true, absent);
    const at = centre(rows(page)[0]!.hit);
    if (absent) {
      expect(s.path).toBe('declined');
      expect(s.file).toBe(r.ordinary().file);
      expect(page).toEqual(r.ordinary().page);
      expect(r.down(finger(7), at)).toBeUndefined();
    } else {
      expect(s.path).toBe('sealed');
      expect(checks).toEqual([true, false]);
      expect(s.frame?.pointer?.(s.source, page)).toBe(false);
      expect(r.down(finger(7), at)).toBeNull();
    }
    expect(r.stable()).toBe(saved);
    expect(r.input.rest).toBeNull();
    expect(r.picks()).toEqual([]);
  }
});

it('038 keeps the mounted first tablet deal clear through a slide, a fresh open and one confirmed pick', () => {
  const r = ride(SEED), { core, hand, state } = r;
  // Establish the real deal before testing a page. Never substitute an offer.
  expect(hand.cards.map(c => [c.item, c.isNew, cardTold(state, c).mount?.id ?? null])).toEqual([
    ['knight_lance', true, 'mutation_holy_halo'],
    ['blight_curse', true, 'mutation_blight_blight_veins'],
    ['relic_trolls_heart', true, null],
  ]);
  const start = r.refresh(), before = r.stable(), gear = structuredClone(state.build);
  const boxes = (page: Composed) => page.controls.map(({ hit, drawn }) => ({ hit, drawn }));
  const initial = structuredClone(boxes(start.page));
  function check(s: Shot) {
    // Includes the submitted page's hit floors and gaps, first lesson, earned
    // pill, both balances, XP and all twelve pinned slot locations.
    const reading = measured(r, s);
    expect(s.source).toBe(start.source);
    expect(state.run.overlay).toBe(hand);
    expect(state.build).toEqual(gear);
    expect(hand.cards).toEqual(r.cards);
    expect(state.charges).toEqual(r.charges);
    expect(r.picks()).toEqual([]);
    expect(r.seen()).toEqual([]);
    // The pane changes its alias when a row opens, not its landing.
    expect(boxes(s.page)).toEqual(initial);
    for (const [i, row] of rows(s.page).entries()) {
      const title = nameOf(hand.cards[i]!.item!);
      one(s.page.items.filter(ink).filter(t => inside(t.rect, row.drawn) && clean(t.text) === clean(title)), title);
    }
    for (const [kind, items] of [['weapon', gear.weapons], ['relic', gear.relics]] as const) {
      for (const [i, worn] of items.entries()) {
        const name = kind + ' slot ' + (i + 1);
        const slot = one(s.file.elements.filter(e => !e.hidden && e.name === name), name);
        const [x, y, width, height] = slot.box!;
        const rect = pinnedRect(core.layout(), { x, y, width, height }, 'top_left');
        const icons = slot.children?.flatMap(e => !e.hidden && e.picture ? [itemOf(e.picture)] : []) ?? [];
        expect(icons).toEqual([shownItem(worn)]);
        const pips = rankPlaces(slot);
        expect(pips.filter(p => p.state?.includes('filled'))).toHaveLength(worn.rank);
        const visible = s.page.items.flatMap(i => i.kind !== 'text' && i.alpha > 0 && i.piece?.part === 'pips' &&
          meets(i.rect, rect) ? [i.piece.state] : []);
        expect(visible).toEqual(pips.map(p => p.state));
      }
    }
    return reading;
  }
  const first = check(start), hold = r.press(1);
  expect(hold.owned).toBe(true);
  const hz = core.data.stepHz, threshold = Math.ceil(hz * r.long);
  for (let n = 1; n <= threshold + 1; n++) {
    if (n > threshold) hold.moveOff();
    core.step();
    const shot = r.refresh();
    if (n < threshold) r.submit(shot, true);
    else {
      expect(core.ui().handDetail).toEqual({ card: 1 });
      expect(check(shot)).toEqual(first);
    }
    expect(r.stable()).toBe(before);
  }
  expect(hold.lift((threshold + 1) / hz, 'slide')).toBeNull();
  expect(core.ui().handDetail ?? null).toBeNull();
  expect(r.input.taps.waits(hold.pointer)).toBe(false);
  expect(r.down(finger(hold.pointer), hold.at)).toBeNull();
  expect(r.stable()).toBe(before);
  const fresh = r.refresh();
  expect(fresh.key).toBe(start.key);
  expect(check(fresh)).toEqual(first);
  const open = r.press(1);
  expect(open.owned).toBe(true);
  expect(open.lift(r.long / 2)).toBe('screen');
  expect(core.ui().handOpen).toBe(1);
  expect(check(r.refresh())).toEqual(first);
  const confirm = r.press(1);
  expect(confirm.owned).toBe(true);
  expect(confirm.lift(r.long / 2)).toBe('input');
  core.step();
  expect(core.ui().handMoment?.name).toBe('choice');
  for (let n = 0; n < handLimit() && state.run.overlay === hand; n++) core.step();
  expect(state.run.overlay).not.toBe(hand);
  expect(r.picks()).toEqual([1]);
  expect(state.charges).toEqual(r.charges);
  expect(r.seen()).toEqual([FIRST_CARD]);
});

it('shows New once in the submitted Lance pane through a long read and lift at CSS density', () => {
  const r = ride(SEED, false, { name: null, width: 1024, height: 768, deviceScale: 1, touch: true,
    insets: { top: 0, right: 0, bottom: 0, left: 0 } });
  const { core, hand, state } = r;
  expect(hand.cards[0]).toMatchObject({ item: 'knight_lance', isNew: true, rank: 1 });
  expect(hand.cards.every(c => c.isNew && !c.held)).toBe(true);
  const saved = r.stable(), level = state.xp.level;
  function visible() {
    const shot = r.refresh();
    expect(shot.path).toBe('sealed');
    expect(r.submit(shot, true).checks).toEqual([true, true]);
    expect(shot.frame?.pointer?.(shot.source, shot.page)).toBe(true);
    return shot;
  }
  const start = visible(), grip = r.press(0);
  expect(grip.owned).toBe(true);
  const hz = core.data.stepHz, ticks = Math.ceil(r.long * hz);
  for (let n = 1; n <= ticks; n++) {
    core.step();
    if (n < ticks) r.submit(r.refresh(), true);
  }
  expect(core.ui().handDetail).toEqual({ card: 0 });
  const held = visible();
  expect(r.stable()).toBe(saved);
  expect(state.xp.level).toBe(level);
  expect(grip.lift(ticks / hz, 'up')).toBeNull();
  expect(core.ui().handDetail).toBeNull();
  const lifted = visible();
  expect(r.stable()).toBe(saved);
  expect([state.xp.level, core.ui().handOpen, r.picks()]).toEqual([level, 0, []]);

  const read = [start, held, lifted].map(s => {
    expect(geometry(s.page)).toEqual(geometry(start.page));
    expect(platesOf(s.file.elements).flatMap(p => p.lines.map(l => l.text_key))).toEqual([FIRST_CARD]);
    expect(s.file.elements.some(e => !e.hidden && e.name.startsWith('detail card '))).toBe(false);
    const pane = one(s.page.controls.filter(c => c.name === PANE), 'open Lance pane');
    expect(pane.id).toBe('card:0');
    const text = s.page.items.filter(ink);
    const labels = text.filter(t => clean(t.text) === clean(words('run.card.badge_new')));
    const faces = [...rows(s.page), pane];
    expect(faces).toHaveLength(4);
    const ranks = faces.flatMap(face => {
      const host = one(s.file.elements.filter(e => !e.hidden && e.name === face.name), face.name);
      const shown = host.children!.filter(k => !k.hidden && (k.opacity ?? 1) > 0);
      one(shown.filter(k => k.part && k.text_key === 'run.card.badge_new'), face.name + ' badge');
      const badge = one(labels.filter(t => face.over.includes(t)), face.name + ' rim ink');
      expect(badge.rect.y).toBeLessThan(face.drawn.y);
      expect(badge.clip).toBeUndefined();
      expect(badge.fit ?? 1).toBeGreaterThanOrEqual(1);
      if (face === pane && s === held) {
        // The installed reader replaces the pane interior, not a sheet above the selector.
        one(shown.filter(k => k.name === 'bay body 0'), 'held body');
        const pips = one(shown.filter(k => k.name.endsWith(' rank')), 'held pips');
        expect(pips.children?.[0]?.state).toBe('star filled');
        for (const caption of [nameOf('knight_lance'), words('card.element.holy')])
          one(text.filter(t => inside(t.rect, pane.drawn) && clean(t.text) === clean(caption)), caption);
      }
      return shown.filter(k => k.text_key === 'run.card.rank_new').map(k => [face.name, k.name]);
    });
    return { total: labels.length, insidePane: labels.filter(t => inside(t.rect, pane.drawn)).length, ranks };
  });
  const once = { total: 4, insidePane: 0, ranks: [] };
  expect(read).toEqual([once, once, once]);
});

it('038 shows New once per tablet face and reads the held Blight stage and effect', () => {
  const r = ride(SEED), { hand, core, state } = r;
  expect(hand.cards.map(c => c.item)).toEqual(['knight_lance', 'blight_curse', 'relic_trolls_heart']);
  expect(hand.cards.every(c => c.isNew)).toBe(true);
  const card = hand.cards[1]!, mount = cardTold(state, card).mount;
  expect(mount?.id).toBe('mutation_blight_blight_veins');
  if (!mount) throw new Error('No stage on the held weapon');
  function visible() {
    const s = r.refresh();
    expect(s.path).toBe('sealed');
    const { page, checks } = r.submit(s, true);
    expect(checks).toEqual([true, true]);
    expect(s.frame?.pointer?.(s.source, page)).toBe(true);
    return s;
  }
  const start = visible(), saved = r.stable(), grip = r.press(1);
  expect(grip.owned).toBe(true);
  const hz = core.data.stepHz, ticks = Math.ceil(r.long * hz);
  for (let n = 1; n <= ticks; n++) {
    core.step();
    if (n < ticks) r.submit(r.refresh(), true);
  }
  expect(core.ui().handDetail).toEqual({ card: 1 });
  const held = visible(), pane = one(held.page.controls.filter(c => c.name === PANE), 'held pane');
  expect(geometry(held.page)).toEqual(geometry(start.page));
  const prefix = 'card.mutation.' + mount.id;
  for (const label of [nameOf(card.item!), words('card.mutation.stage', { n: mount.stage }),
    words(prefix + '.name'), words(prefix + '.line')]) {
    const item = one(held.page.items.filter(ink).filter(t =>
      inside(t.rect, pane.drawn) && clean(t.text) === clean(label)), label);
    expect(clean((item.told ?? [item.text]).join(' '))).toBe(clean(label));
    expect(item.fit ?? 1).toBeGreaterThanOrEqual(1);
    expect(item.clip).toBeUndefined();
  }
  expect(grip.lift(ticks / hz, 'cancel')).toBeNull();
  expect(r.stable()).toBe(saved);
  const rested = visible(), tap = r.press(1);
  expect(tap.owned).toBe(true);
  expect(tap.lift(r.long / 2)).toBe('screen');
  expect(core.ui().handOpen).toBe(1);
  const opened = visible();
  expect(r.picks()).toEqual([]);
  expect(r.seen()).toEqual([]);
  expect(state.charges).toEqual(r.charges);

  const key = 'run.card.badge_new', fresh = clean(words(key));
  for (const [phase, s] of [['rest', start], ['held', held], ['released', rested], ['opened', opened]] as const) {
    const faces = [...rows(s.page), one(s.page.controls.filter(c => c.name === PANE), phase)];
    expect(faces).toHaveLength(hand.cards.length + 1);
    const labels = s.page.items.filter(ink).filter(t => clean(t.text) === fresh);
    expect(labels, phase + ': one New per selector plus one in the pane').toHaveLength(faces.length);
    for (const face of faces) {
      const host = one(s.file.elements.filter(e => !e.hidden && e.name === face.name), face.name);
      const shown = host.children?.filter(e => !e.hidden && (e.opacity ?? 1) > 0) ?? [];
      one(shown.filter(e => e.text_key === key && e.part), face.name + ' New badge');
      expect(shown.some(e => e.text_key === 'run.card.rank_new')).toBe(false);
      const mark = one(labels.filter(t => face.over.includes(t)), face.name + ' New ink');
      expect(mark.rect.y).toBeLessThan(face.drawn.y);
      expect(clean((mark.told ?? [mark.text]).join(' '))).toBe(fresh);
    }
  }
});

import { stateLook } from '../../src/ui/state-look';
import { PAINTED_DEAD } from '../../src/ui/compose';
import { lay as layRim } from '../../src/ui/kit-register';

it('038 lights only the submitted row being read across Reroll without opening or spending it', () => {
  const r = ride(SEED), { core, state, hand, input } = r;
  expect(hand.cards.map(c => c.item)).toEqual(['knight_lance', 'blight_curse', 'relic_trolls_heart']);
  const maybeMount = cardTold(state, hand.cards[1]!).mount;
  if (maybeMount?.id !== 'mutation_blight_blight_veins') throw new Error('Missing Blight Veins');
  const mount = maybeMount;
  const prefix = 'card.mutation.' + mount.id;
  const blight = [words('card.mutation.stage', { n: mount.stage }), words(prefix + '.name'), words(prefix + '.line')];
  const start = r.refresh(), before = r.stable(), replay = structuredClone(core.replay()!.inputs);
  const targets = (p: Composed) => p.controls.filter(c => c.name !== PANE)
    .map(({ id, hit, drawn, enabled, unseen }) => ({ id, hit, drawn, enabled, unseen }));
  const landings = structuredClone(targets(start.page));
  // Follow paint.ts look() on the committed frame. Both states really brighten
  // neutral RGB, not merely the gold shadow behind the picture.
  const soft = stateLook('selected');
  if (!soft?.matrix) throw new Error('Missing selected filter');
  const m = soft.matrix;
  for (const i of [0, 5, 10]) expect(m[i]! + m[i + 1]! + m[i + 2]!).toBeCloseTo(1.08, 6);
  expect(soft.glows).toHaveLength(3);
  expect(soft.glows.every(g => g.alpha > 0)).toBe(true);
  expect(stateLook('held')).toEqual(soft);
  expect(stateLook(undefined)).toBeNull();
  expect(stateLook('hover')).toBeNull();
  const rims: Record<string, string[]> = {};
  function check(s: Shot, phase: string, open: 0 | 1, reading: boolean) {
    measured(r, s); // Submits this very page and checks owner, exact first lesson, pane alias, tools and amounts.
    const p = s.page, choices = rows(p), pane = one(p.controls.filter(c => c.name === PANE), phase);
    expect(targets(p)).toEqual(landings);
    expect(core.ui().handOpen).toBe(open);
    expect(core.ui().handDetail ?? null).toEqual(reading ? { card: 1 } : null);
    expect(choices.filter(c => c.picked).map(c => c.id)).toEqual(['card:' + open]);
    expect(state.run.overlay).toBe(hand);
    expect(hand.cards).toEqual(r.cards);
    expect(state.charges).toEqual(r.charges);
    expect(core.replay()!.inputs).toEqual(replay);
    expect(r.seen()).toEqual([]);
    if (open === 0) {
      expect(geometry(p)).toEqual(geometry(start.page));
      expect(r.stable()).toBe(before);
    }
    const shown = reading ? 1 : open;
    // A tap opens the short mount line. Only a hold shows stage, name and benefit separately.
    const facts = reading ? blight : shown === 1
      ? [words('run.card.mutation_line', { stage: nameOf(mount.id) })] : [];
    for (const label of [nameOf(hand.cards[shown]!.item!), ...facts]) {
      const line = one(p.items.filter(ink).filter(t => inside(t.rect, pane.drawn) && clean(t.text) === clean(label)), label);
      expect(clean((line.told ?? [line.text]).join(' '))).toBe(clean(label));
    }
    // Match the rendered frame at each actual row, not the pane with a duplicate id.
    rims[phase] = choices.flatMap((c, i) => {
      expect(hit(p, centre(c.hit))).toBe(c);
      const title = nameOf(hand.cards[i]!.item!);
      one(p.items.filter(ink).filter(t => inside(t.rect, c.drawn) && clean(t.text) === clean(title)), title);
      const frame = one(p.items.flatMap(a => a.kind === 'rect' && a.alpha > 0 &&
        a.piece?.part.startsWith('card.frame.') && a.rect.x === c.drawn.x && a.rect.y === c.drawn.y &&
        a.rect.width === c.drawn.width && a.rect.height === c.drawn.height ? [a.piece] : []), phase + ' ' + c.id);
      const row = rowOf(COMMITTED, frame), laid = layRim(COMMITTED, frame, c.drawn);
      // Never accept a stand-in (including an unregistered hover), an alternate
      // picture, tiles, or a pre-painted state as evidence of a style filter.
      if (!row || row.name !== frame.part || laid.kind !== 'slices' || laid.part !== frame.part ||
          PAINTED_DEAD.includes(frame.part)) throw new Error('No live frame: ' + c.id + '/' + frame.state);
      const look = stateLook(frame.state);
      if (frame.state === undefined) {
        expect(look).toBeNull();
        return [];
      }
      expect(row.row.painted_as).not.toBe(frame.state);
      expect(look, phase + ' ' + c.id + '/' + frame.state).toEqual(soft);
      return [c.id];
    });
  }
  check(start, 'rest', 0, false);
  const grip = r.press(1), hz = core.data.stepHz, ticks = Math.ceil(r.long * hz);
  expect(grip.owned).toBe(true);
  for (let n = 1; n < ticks; n++) {
    core.step();
    r.submit(r.refresh(), true);
    expect(r.stable()).toBe(before);
  }
  core.step();
  const held = r.refresh();
  check(held, 'held', 0, true);
  const reroll = one(held.page.controls.filter(c => c.id === 'run.card.tool_reroll'), 'Reroll');
  const end = centre(reroll.hit), stick = playerStick(k => core.store.setting(k));
  expect(hit(held.page, end)).toBe(reroll);
  stick.fit(core.layout().scale * core.window().deviceScale);
  const { pointer } = grip, { taps, rest } = input;
  expect(rest).toMatchObject({ pointer, id: 'card:1', enabled: true });
  expect(taps.waiting(pointer)?.id).toBe('card:1');
  expect(taps.stays(pointer, end.x, end.y, (x, y) => stick.rests(x, y))).toBe(false);
  core.step();
  const moved = r.refresh();
  check(moved, 'overReroll', 0, true);
  expect(hit(moved.page, end)?.id).toBe(reroll.id);
  expect(input.rest).toBe(rest);
  expect(taps.waits(pointer)).toBe(false);
  input.rest = null;
  expect(releaseHand(core, taps, rest, pointer, true, (ticks + 1) / hz, q => hit(moved.page, q), end)).toBeNull();
  expect(r.down(finger(pointer), grip.at)).toBeNull();
  check(r.refresh(), 'released', 0, false);
  const open = r.press(1);
  expect(open.owned).toBe(true);
  expect(open.lift(r.long / 2)).toBe('screen');
  check(r.refresh(), 'opened', 1, false);
  const confirm = r.press(1);
  expect(confirm.owned).toBe(true);
  expect(confirm.lift(r.long / 2)).toBe('input');
  core.step();
  expect(core.ui().handMoment?.name).toBe('choice');
  for (let n = 0; n < handLimit() && state.run.overlay === hand; n++) core.step();
  expect(state.run.overlay).not.toBe(hand);
  expect(r.picks()).toEqual([1]);
  expect(state.charges).toEqual(r.charges);
  expect(r.seen()).toEqual([FIRST_CARD]);
  expect(rims, 'only the row shown in the pane wears the visible rim').toEqual({
    rest: ['card:0'], held: ['card:1'], overReroll: ['card:1'], released: ['card:0'], opened: ['card:1'],
  });
});

import { handCards, handWhole } from '../../src/ui/binders/hand-parts';

it('038 submitted tablet pane follows each read while every open selector keeps its own fresh confirmation', () => {
  const maybeSource = loadedLayout(HAND_STANDARD.id, HAND_STANDARD.moment, family, pct);
  if (!maybeSource) throw new Error('No carried tablet source');
  const source = maybeSource;
  const saved = JSON.stringify(source);
  const unchanged = () => {
    expect(loadedLayout(HAND_STANDARD.id, HAND_STANDARD.moment, family, pct)).toBe(source);
    expect(JSON.stringify(source) === saved, 'carried source changed').toBe(true);
  };
  const boxes = (p: Composed) => p.controls.map(({ hit, drawn, enabled, unseen }) => ({ hit, drawn, enabled, unseen }));
  const freezeShot = (s: Shot) => {
    const stamp = () => JSON.stringify([s.file, s.page]);
    const before = stamp();
    return () => expect(stamp() === before, 'previous layout or page changed').toBe(true);
  };
  const soft = stateLook('selected');
  if (!soft?.matrix || !soft.glows.length) throw new Error('No selected filter');
  expect(stateLook('held')).toEqual(soft);
  for (const open of [0, 1, 2]) {
    const r = ride(SEED), { core, hand, state } = r;
    const start = r.refresh(), landings = structuredClone(boxes(start.page)), first = freezeShot(start);
    const replay = structuredClone(core.replay()!.inputs);
    expect(start.path).toBe('sealed');
    expect(r.submit(start, true).checks).toEqual([true, true]);
    if (open !== 0) {
      const tap = r.press(open);
      expect(tap.owned).toBe(true);
      expect(tap.lift(r.long / 2)).toBe('screen');
    }
    const rest = r.refresh(), baseline = structuredClone(geometry(rest.page)), original = freezeShot(rest);
    const stable = r.stable(), id = 'card:' + open;
    function check(read: number | null, phase: string) {
      const shown = read ?? open, rim = shown === open ? 'selected' : 'held';
      const tag = phase + ' open=' + open + ' read=' + read;
      const s = r.refresh();
      expect(s.source).toBe(source);
      expect(s.path, tag).toBe('sealed');
      const { page, checks } = r.submit(s, true);
      expect(checks, tag).toEqual([true, true]);
      expect(s.frame?.current(source, page)).toBe(true);
      expect(s.frame?.pointer?.(source, page)).toBe(true);
      expect(core.ui().handOpen).toBe(open);
      expect(core.ui().handDetail ?? null).toEqual(read === null ? null : { card: read });
      expect(core.ui().handFocus ?? null).toBeNull();
      expect(state.run.overlay).toBe(hand);
      expect(hand.cards).toEqual(r.cards);
      expect(state.charges).toEqual(r.charges);
      expect(core.replay()!.inputs).toEqual(replay);
      expect(r.stable()).toBe(stable);
      expect(r.seen()).toEqual([]);
      expect(r.picks()).toEqual([]);
      expect(boxes(page), tag).toEqual(landings);
      expect(geometry(page), tag).toEqual(baseline);
      const choices = rows(page), pane = one(page.controls.filter(c => c.name === PANE), tag);
      expect(choices.map(c => c.id)).toEqual(['card:0', 'card:1', 'card:2']);
      expect(choices.filter(c => c.picked).map(c => c.id)).toEqual([id]);
      expect([pane.id, pane.picked]).toEqual([id, true]);
      const pair = handWhole(s.file.elements), cards = handCards(s.file.elements);
      if (!pair) throw new Error('Unpaired pane: ' + tag);
      expect(cards).toHaveLength(3);
      expect(pair.row, tag).toBe(cards[shown]);
      expect([pair.whole.name, pair.whole.control, pair.whole.state]).toEqual([PANE, id, rim]);
      expect(cards.map(c => c.state), tag).toEqual(cards.map((_, i) => i === shown ? rim : undefined));
      // Match by drawn rectangle even for the two controls carrying the open id.
      for (const [i, c] of [...choices, pane].entries()) {
        const at = c === pane ? shown : i, expected = at === shown ? rim : undefined;
        expect(hit(page, centre(c.hit)), tag).toBe(c);
        const title = nameOf(hand.cards[at]!.item!);
        const line = one(page.items.filter(ink).filter(t =>
          inside(t.rect, c.drawn) && clean(t.text) === clean(title)), tag + ' ' + title);
        expect(clean((line.told ?? [line.text]).join(' '))).toBe(clean(title));
        const frame = one(page.items.flatMap(a => a.kind === 'rect' && a.alpha > 0 &&
          a.piece?.part.startsWith('card.frame.') && a.rect.x === c.drawn.x && a.rect.y === c.drawn.y &&
          a.rect.width === c.drawn.width && a.rect.height === c.drawn.height ? [a.piece] : []), tag + ' ' + c.name);
        const row = rowOf(COMMITTED, frame), laid = layRim(COMMITTED, frame, c.drawn);
        if (!row || row.name !== frame.part || laid.kind !== 'slices' || laid.part !== frame.part ||
            PAINTED_DEAD.includes(frame.part)) throw new Error('No live frame: ' + tag + ' ' + c.name);
        expect(frame.state, tag + ' ' + c.name).toBe(expected);
        if (expected) expect(row.row.painted_as).not.toBe(expected);
        expect(stateLook(frame.state)).toEqual(expected ? soft : null);
      }
      first();
      original();
      unchanged();
      return s;
    }
    check(null, 'open');
    for (const offset of [0, 1, 2]) {
      const read = (open + offset) % 3, grip = r.press(read);
      expect(grip.owned).toBe(true);
      core.step();
      core.handRested(r.long); // Page-clock path after the real selector landing.
      const held = freezeShot(check(read, 'held'));
      if (offset === 2) {
        grip.moveOff();
        core.step();
        check(read, 'moved');
        held();
      }
      expect(grip.lift(r.long, offset === 2 ? 'slide' : offset === 1 ? 'cancel' : 'up')).toBeNull();
      expect(core.ui().handDetail ?? null).toBeNull();
      expect(r.input.taps.waits(grip.pointer)).toBe(false);
      expect(core.pressed(grip.at)).toBe(true);
      expect(r.down(finger(grip.pointer), grip.at)).toBeNull();
      check(null, 'released');
      held();
    }
    const confirm = r.press(open);
    expect(confirm.owned).toBe(true);
    expect(confirm.lift(r.long / 2)).toBe('input');
    core.step();
    expect(core.ui().handMoment?.name).toBe('choice');
    for (let n = 0; n < handLimit() && state.run.overlay === hand; n++) core.step();
    expect(state.run.overlay).not.toBe(hand);
    expect(r.picks()).toEqual([open]);
    expect(state.charges).toEqual(r.charges);
    expect(r.seen()).toEqual([FIRST_CARD]);
    first();
    original();
    unchanged();
  }
});

import { Thumbs, stickZoneTop } from '../../src/app/inputs/touch';
import { ThumbWire } from '../../src/app/thumb-wire';
import { stickRest } from '../../src/app/stick-look';
import { STEER_GRID } from '../../src/sim/contract/inputs';
import { xpNeed } from '../../src/sim/cards/xp';
import { firstHandLesson } from '../../src/ui/binders/first-hand-lesson';

// Headless, one reading per HUD step. Nearest live gem, first in field order on ties.
// The replay records what got through the stick, not pointer events or page timing.
it('Y1211: a single riding thumb after the first Lance earns the iPad 150 charge lesson without spending a tool', async () => {
  const r = ride(SEED), { core, state, hand, charges } = r;
  const win = core.window(), lay = core.layout(), limit = handLimit();
  const xp = () => [state.clock.tick, state.run.gateTick, state.xp.level, state.xp.current, xpNeed(state.xp.level)];
  const overlay = () => state.run.overlay;
  const gear = () => state.build.weapons.map(w => [w.item, w.rank]);
  expect([state.meta.seed, state.meta.start.firstRun, win.width, win.height, win.deviceScale, win.touch,
    state.meta.capRow.name, lay.family, core.store.textSizePct(), r.input.mixed])
    .toEqual([20261202, true, 2048, 1536, 2, true, 'ipad', 'ipad', 150, false]);
  expect(charges).toEqual({ reroll: 1, hold: 1, banish: 1, redraw: 0 });
  expect(xp()).toEqual([621, 642, 2, 0, 18]);
  expect(hand.cards.map(c => c.item)).toEqual(['knight_lance', 'blight_curse', 'relic_trolls_heart']);
  const first = r.refresh();
  expect(first.path).toBe('sealed');
  expect(r.submit(first, true).checks).toEqual([true, true]);
  expect(rows(first.page)[0]?.id).toBe('card:0');
  const press = r.press(0);
  expect(press.owned).toBe(true);
  expect(press.lift(r.long / 2)).toBe('input');
  for (let i = 0; i < limit && overlay() === hand; i++) if (!core.step()) break;
  expect(xp()).toEqual([622, 643, 2, 0, 18]);
  expect([overlay(), state.stats.firstSteerTick, r.seen(), r.picks(), state.charges])
    .toEqual([null, -1, [FIRST_CARD], [0], charges]);
  expect(core.replay()!.inputs.filter(i => i.type !== 'view' && i.type !== 'options')
    .map(i => [i.type, i.tick])).toEqual([['pick', 642]]);
  expect(gear()).toEqual([['greatsword', 1], ['knight_lance', 1]]);
  const equipped = () => [gear(), state.build.relics.map(v => [v.item, v.rank])];
  const initialGear = equipped();
  for (const size of [handRoomPct(), pct]) await loadLayout(screens[0], HAND_MOMENTS.second, family, size);

  expect(core.screen()).toMatchObject({ id: 'hud', moment: 'hud_wave' });
  const hud = composed(core), origin = stickRest(win, lay), pointer = 8;
  const thumbs = new Thumbs(1, k => core.store.setting(k)), stick = thumbs.stick;
  const scale = () => lay.scale * win.deviceScale;
  const wire = new ThumbWire(thumbs, { pxPerPt: scale, restAt: () => origin, rest: () => core.steer(0, 0) });
  expect(origin.y).toBeGreaterThanOrEqual(stickZoneTop(win.height));
  expect(hit(hud, origin)).toBeNull();
  expect(hud.scrolls.some(({ rect }) => origin.x >= rect.x && origin.x < right(rect)
    && origin.y >= rect.y && origin.y < foot(rect))).toBe(false);
  expect(core.pressed(origin)).toBe(true);
  core.setRideDevice('touch');
  r.input.touch = tabletTouch(core, finger(pointer), hud, null, origin);
  wire.landed(pointer, origin.x, origin.y, win.height);
  const radius = stick.reach();
  expect(radius).toBeGreaterThan(0);
  expect(radius).toBeLessThan(Math.min(origin.x, origin.y, win.width - origin.x, win.height - origin.y));
  let steps = 0;
  while (steps < limit && !overlay() && !state.run.end) {
    const screen = core.screen();
    if (screen.id !== 'hud' || screen.moment !== 'hud_wave' || state.run.pause || state.run.frozen
      || state.run.phase !== 'live' || core.steerWaits() || core.state() !== state) break;
    let best = Infinity, x = 0, y = 0;
    for (const gem of state.field.gems) {
      const dx = gem.pos.x - state.rider.pos.x, dy = gem.pos.y - state.rider.pos.y;
      const d = Math.hypot(dx, dy);
      if (d && d < best) { best = d; x = dx / d; y = dy / d; }
    }
    wire.moved(pointer, origin.x + radius * x, origin.y + radius * y);
    wire.read();
    if (stick.turns(true)) { stick.fit(scale()); stick.anew(origin); }
    if (thumbs.rides() !== pointer || thumbs.aim() !== null) throw new Error('Lost single riding thumb');
    const lean = thumbs.steer();
    core.steer(lean.x, lean.y);
    if (!core.step()) break;
    steps++;
  }
  wire.lifted(pointer);
  expect(thumbs.rides()).toBeNull();
  const h = overlay(), opened = xp();
  const steer = core.replay()!.inputs.flatMap(i => i.type === 'steer' ? [[i.tick, i.x, i.y]] : []);
  console.log(JSON.stringify({ Y1211: 'HUD exit', origin, radius, grid: STEER_GRID, steps, opened,
    phase: state.run.phase, end: state.run.end?.route, overlay: h?.kind, first: state.stats.firstSteerTick,
    count: steer.length, truncated: steer.length > 128, steer: steer.slice(0, 128) }));
  expect(state.stats.firstSteerTick).toBeGreaterThan(622);
  expect(steer.some(([, x, y]) => x || y)).toBe(true);
  if (h?.kind !== 'hand') throw new Error('No earned second hand at HUD exit');
  expect(h).toMatchObject({ handNo: 2, op: 1, level: 3, cost: xpNeed(2) });
  expect(h.cards).toHaveLength(3);
  for (let i = 0; i < limit && (state.run.frozen || state.run.gateTick < h.inputFrom ||
    core.ui().handMoment?.name !== 'rest'); i++) if (!core.step()) break;
  expect(core.state()).toBe(state);
  expect(overlay()).toBe(h);
  expect(core.screen()).toMatchObject(HAND_STANDARD);
  expect([state.clock.tick, state.xp.level, state.xp.current, state.run.end, state.run.pause, state.run.frozen,
    state.run.gateTick >= h.inputFrom, core.ui().handMoment?.name, core.ui().handOpen, core.ui().lesson?.device])
    .toEqual([opened[0], 3, opened[3], null, null, false, true, 'rest', 0, 'touch']);
  expect(firstHandLesson(state, core.ui())).toEqual({ moment: HAND_MOMENTS.second, keys: [CARD_TOOLS] });
  expect(r.seen()).toEqual([FIRST_CARD]);
  const snapshot = () => JSON.stringify([core.state(), core.replay()!.inputs,
    core.ui().handOpen, r.seen()]);
  const before = snapshot(), shot = r.refresh(), { page, frame } = shot;
  const route = tabletRoute(core, () => ({ page, frame, stale: false, input: { ...r.input } }));
  const painted: Composed[] = [];
  const surface = { visible: () => true, render(p: Composed) { painted.push(p); return p; } };
  if (frame) route.submit(frame, page, surface);
  else { surface.render(page); route.leave(); }
  expect(one(painted, 'H2 submitted page')).toBe(page);
  expect(snapshot()).toBe(before);
  expect([state.charges, equipped(), r.picks(), r.seen()]).toEqual([charges, initialGear, [0], [FIRST_CARD]]);

  const { items, controls } = page;
  function covers(i: Item, r: Rect) {
    if (!(i.alpha > 0)) return false;
    if (i.kind === 'text') {
      if (!i.icon && !(i.color.alpha > 0 && i.sizePx > 0 && i.text.trim())) return false;
    } else if (!i.piece && !i.art && !i.wash && !i.glow && !(i.fill?.alpha || i.stroke?.alpha)) return false;
    const b = i.rect, c = i.clip ?? b;
    const x = Math.min(right(r), right(b), right(c)), y = Math.min(foot(r), foot(b), foot(c));
    return x - Math.max(r.x, b.x, c.x) > Number.EPSILON * x && y - Math.max(r.y, b.y, c.y) > Number.EPSILON * y;
  }
  const fits = (i: Item) => i.rect.width > 0 && i.rect.height > 0 && inside(i.rect, lay.safe)
    && (!i.clip || inside(i.rect, i.clip));
  const has = (value: string, area: Rect) => items.filter((i, n) => ink(i) && i.sizePx > 0
    && clean(i.text) === clean(value) && clean((i.told ?? [i.text]).join(' ')) === clean(value)
    && (i.told?.length ?? 1) <= i.lines && !i.fade && !i.ends && fits(i) && inside(i.rect, area)
    && !items.slice(n + 1).some(v => covers(v, i.rect)));
  const plates = items.filter(i => i.kind === 'rect' && i.piece?.part === 'plate.lesson' && i.alpha > 0 && fits(i));
  const pair = [FIRST_CARD, CARD_TOOLS];
  expect.soft(!!frame, 'H2 submission frame').toBe(true);
  expect.soft(platesOf(shot.file.elements).flatMap(p => p.lines.flatMap(l =>
    l.text_key && pair.includes(l.text_key) ? [l.text_key] : [])), 'H2 plan').toEqual([CARD_TOOLS]);
  expect.soft(pair.flatMap(k => items.flatMap(i => ink(i) && clean(i.text) === clean(words(k)) ? [k] : [])),
    'H2 print').toEqual([CARD_TOOLS]);
  expect.soft(plates.flatMap(p => has(words(CARD_TOOLS), p.rect)), 'complete unobscured charge lesson').toHaveLength(1);
  expect.soft(plates.some(p => controls.some(c => [c.hit, c.drawn, ...c.over.map(i => i.rect)]
    .some(b => meets(p.rect, b)))), 'lesson clear of controls').toBe(false);
  for (const k of ['reroll', 'hold', 'banish', 'skip'] as const) {
    const tool = one(controls.filter(c => c.id === 'run.card.tool_' + k && !c.unseen), k);
    const value = k === 'skip' ? words('run.card.tool_skip_xp', { xp: Math.max(SKIP_FLOOR_XP,
      Math.floor(h.cost * settingNumber('skip_xp_share'))) }) : String(charges[k]);
    const marks = items.filter(i => i.kind !== 'text' && i.alpha > 0 && fits(i) && meets(tool.drawn, i.rect)
      && i.piece?.part === (k === 'skip' ? 'badge.count.wide' : 'badge.count'));
    expect.soft(marks.flatMap(i => has(value, i.rect)), k + ' visible value').toHaveLength(1);
  }
});
