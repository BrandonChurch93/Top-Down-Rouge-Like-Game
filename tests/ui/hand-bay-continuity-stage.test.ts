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
import { iconWidth } from '../../src/ui/beside';
import { handRoomPct } from '../../src/ui/binders/first-hand-lesson';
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
type Shot = { page: Composed; frame: HandFrame | null; file: LayoutFile; key: string; fitted: boolean };
beforeAll(async () => {
  await widths();
  for (const size of [handRoomPct(), pct]) await loadLayout(screens[0], HAND_MOMENTS.first, family, size);
  await loadLayout(HAND_STANDARD.id, HAND_STANDARD.moment, family, pct);
  await loadLayout(HAND_STANDARD.id, 'hand_pick_banish', family, pct);
  for (const moment of ['banish_new', 'banish_carried'])
    await loadLayout('banish_confirm', formMoment('banish_confirm', moment, family, pct), family, pct);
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
    current = { file, key, frame, page, fitted: !!plan && plan.laid === file };
    return current;
  }
  function submit(s: Shot, visible: boolean) {
    const log: Composed[] = [];
    const surface = { visible: () => visible, render(page: Composed) { log.push(page); return page; } };
    if (s.frame) route.submit(s.frame, s.page, surface);
    else { surface.render(s.page); route.leave(); }
    expect(log).toHaveLength(1);
    expect(log[0]).toBe(s.page);
    expect(seen()).toEqual([]);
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
