// 037:6, 056. The normal live selector on an earned first hand, not an
// opt-in field. Model the synchronous full-kit submit, not a GPU readback.
import './fit/limit-loop';
import { beforeAll, expect, it } from 'vitest';
import { createCore, releaseHand, type Core } from '../../src/app/core';
import { filigree } from '../../src/app/hand-filigree';
import { marginalia } from '../../src/app/hand-marginalia';
import type { HandFrame } from '../../src/app/hand-submit';
import { tabletRoute, tabletTouch, tabletThumbs, type TabletLift } from '../../src/app/hand-terrace';
import { Focus } from '../../src/app/inputs/intents';
import { TapWatch } from '../../src/app/inputs/tap';
import { playerStick, Thumbs } from '../../src/app/inputs/touch';
import { underBanner } from '../../src/app/leave-banner';
import { overRide, withPaintings } from '../../src/app/title-art';

import { iconWidth } from '../../src/ui/beside';
import { bindHud } from '../../src/ui/bind';
import { firstHandLesson } from '../../src/ui/binders/first-hand-lesson';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { xpNeed } from '../../src/sim/cards/xp';
import { STEER_GRID } from '../../src/sim/contract/inputs';
import { CARD_TOOLS, FIRST_CARD, HAND_MOMENTS } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { compose, type Composed, type ComposeOptions, type Item } from '../../src/ui/compose';
import { topFileOf } from '../../src/ui/hud-top';
import { COMMITTED, COMMITTED_FAULTS, wellOf, lay as resolvePiece } from '../../src/ui/kit-register';
import { loadedLayout, loadLayout, type LayoutFile } from '../../src/ui/layouts';
import { widths } from '../../src/ui/own-words';
import { SLOT_PART } from '../../src/ui/strip-words';
import type { Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, SEED, windowOf } from '../app/helpers';

type Input = ReturnType<Parameters<typeof filigree>[1]['command']>;
type Point = { x: number; y: number };
type Shot = { file: LayoutFile; laid: LayoutFile; page: Composed; frame: HandFrame | null;
  key: string; host: string; serial: number };
const pair = [FIRST_CARD, CARD_TOOLS];
const banish = 'run.card.tool_banish';
const norm = (s: string) => s.replace(/[\s\u2060]+/gu, ' ').trim();
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const inside = (r: Rect, b: Rect) => r.width > 0 && r.height > 0 && r.x >= b.x && r.y >= b.y
  && r.x + r.width <= b.x + b.width && r.y + r.height <= b.y + b.height;
const overlap = (a: Rect, b: Rect) => a.x < b.x + b.width && b.x < a.x + a.width
  && a.y < b.y + b.height && b.y < a.y + a.height;
const isSlot = (v: Item) => v.kind !== 'text' && v.piece?.part === SLOT_PART;

function hit(p: Composed, at: Point, dim = false) {
  return [...p.controls].reverse().find(t => !t.unseen && (dim || t.enabled) && at.x >= t.hit.x &&
    at.x < t.hit.x + t.hit.width && at.y >= t.hit.y && at.y < t.hit.y + t.hit.height) ?? null;
}
function centre(p: Composed, id: string) {
  const r = p.controls.find(t => t.id === id && t.enabled && !t.unseen)!.hit;
  return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
}
beforeAll(async () => {
  await widths();
  for (const pct of [100, 125]) {
    for (const [id, m] of [['title', 'first_ride'], ['level_up', 'hand_standard'],
      ['teach_captions', HAND_MOMENTS.first], ['hud', 'hud_wave'], ['level_up', 'hand_pick_banish'], ['banish_confirm', 'banish_new']] as const)
      await loadLayout(id, m, 'ipad', pct);
  }
});

function flow(pct: number, fault = '') {
  const gaps: string[] = [];
  const tracked: string[] = [];
  let stock: Composed | null = null;
  const c = createCore({ seed: SEED, window: windowOf('ipad'), handMoment: true });
  c.setTextSize(pct);
  const lay = c.layout(), taps = new TapWatch(), focus = new Focus();
  const stick = playerStick(k => c.store.setting(k)), thumbs = new Thumbs(1, k => c.store.setting(k));
  stick.fit(lay.scale * c.window().deviceScale);
  thumbs.fit(lay.scale * c.window().deviceScale);
  let current: Shot | undefined, shown: Shot | undefined, serial = 0, pointer = 1;
  let touch: Input['touch'] = null, fingerLast = false, mouseAt: Point | null = null;
  let rest: (NonNullable<Input['rest']> & { allow?: TabletLift }) | null = null;
  // No pad, mouse button, pending pick or drag.
  const losses = 0, keysThere = false;
  let answering = false;
  const command = (): Input => ({ lastDevice: 'pointer', fingerLast, rest, touch, taps,
    mixed: answering || keysThere || mouseAt !== null || tabletThumbs(thumbs) });
  const live = () => ({ input: command(), page: current?.page ?? null, frame: current?.frame ?? null, stale: false });
  const route = tabletRoute(c, live), surface = {};
  let project: Composed | null = null, stale = false, epoch = 0;
  const margin = marginalia(c, () => ({ ...live(), page: project ?? current?.page ?? null, stale,
    surface, losses: losses + epoch, pick: null,
    blocked: answering || tabletThumbs(thumbs) || stick.pointer !== null, keysThere, mouseAt }));
  const cut = (part: string) => !!COMMITTED.parts[part];
  const options: Omit<ComposeOptions, 'overScene'> = { words, nameOf, scroll: {}, cut, shut: c.shut, deviceScale: c.window().deviceScale,
    well: (id, r) => wellOf(COMMITTED, id, r), iconWidth: (id, height) => iconWidth(COMMITTED, id, height) };
  function refresh() {
    const screen = c.screen(), state = c.state(), facts = c.ui(), view = c.view(), flashing = c.flashing();
    const get = (id: string, m: string) => loadedLayout(id, m, lay.family, pct);
    const sibling = (m: string) => get(screen.id, m);
    const file = sibling(screen.moment!);
    if (!file) throw new Error('Required held source unavailable: ' + screen.moment);
    const room = roomUnderBanner(screen.id, file, screen.moment, c.banner(), sibling);
    const normal = bound(screen.id, room.file, state, facts, !c.fixed(), room.sibling, view, flashing);
    const bannered = underBanner(screen.id, c.saveStands(), normal, get)!;
    const ordinary = state ? overRide(bannered) : withPaintings(bannered, cut);
    const keyOf = (host: LayoutFile) => JSON.stringify([screen, false, lay, pct, options.scroll, c.saveStands(),
      host === file ? 0 : host.elements]);
    const opts = { ...options, overScene: state !== null };
    const make = (host: LayoutFile) => compose(host, lay, opts);
    const draw = { core: c, room, state, facts, view, flashing, page: current?.page ?? null,
      frame: current?.frame ?? null, command };
    const hand = screen.id === 'level_up';
    const choice = hand ? filigree(ordinary, draw, keyOf, opts) : null;
    const plan = choice?.fitted ?? (hand && command().mixed ? margin.livePlan(ordinary, draw, keyOf, make) : null);
    stock = hand && command().mixed ? make(ordinary) : null;
    let host = choice?.fitted ? 'tablet' : plan ? 'margin' : 'ordinary';
    let laid = plan?.laid ?? choice?.ordinary ?? ordinary;
    let key = plan?.key ?? keyOf(laid);
    const seal = plan?.seal ?? (hand ? c.prepareHand(room.file, laid) : null);
    if (current && current.key === key && (seal ? current.frame?.current(room.file, current.page) : !current.frame))
      return current;
    let page = make(laid), frame = seal?.(page) ?? null;
    if (plan && !frame) {
      host = 'seal-fallback'; laid = ordinary; key = keyOf(laid);
      const fallback = c.prepareHand(room.file, laid);
      page = make(laid); frame = fallback?.(page) ?? null;
    }
    current = { file: room.file, laid, page, frame, key, host, serial: ++serial };
    return current;
  }
  function submit() {
    const s = refresh(), before = shown?.serial;
    focus.sees(c.screen());
    const rendered: Composed[] = [];
    let prior = false, after = false;
    const visible = () => current === s && c.layout() === lay && c.screen().id === 'level_up'
      && !c.halted() && !c.holding() && !c.asking() && !c.fading() && !c.fixed() && !c.review
      && !c.banner() && !c.ui().controllerLost && (!rendered.length || shown === s);
    if (!s.frame) { rendered.push(s.page); route.leave(); shown = s; }
    else route.submit(s.frame, s.page, {
      visible() {
        const ok = visible();
        if (rendered.length) after = ok; else prior = ok;
        return ok;
      },
      render(p) { rendered.push(p); shown = s; return p; },
    });
    const presented = prior && after && rendered.length === 1 && rendered[0] === s.page
      && shown === s && visible() && s.frame?.current(s.file, s.page) === true;
    return { s, before, presented, sent: rendered[0] };
  }
  function step() {
    if (c.state()?.run.overlay?.kind === 'hand' && current)
      c.handFocus(mouseAt && !fingerLast ? hit(current.page, mouseAt, true) : null);
    c.step();
  }
  const finger = () => ({ pointerType: 'touch', isPrimary: true, pointerId: ++pointer });
  const title = submit().s, ride = 'menu.title.ride', start = centre(title.page, ride), first = finger();
  margin.down(first, start);
  if (!c.pressed(start) || route.down(first, start) !== undefined) throw new Error('Ride did not receive DOWN');
  c.setRideDevice('touch');
  touch = tabletTouch(c, first, title.page, title.frame, start);
  fingerLast = true;
  if (hit(refresh().page, start)?.id !== ride) throw new Error('Ride target moved');
  focus.press(c.screen(), ride); c.act(ride); margin.up(first, true);
  for (let i = 0; i < handLimit(); i++) {
    const state = c.state(), h = state?.run.overlay;
    if (state && h?.kind === 'hand' && state.run.gateTick >= h.inputFrom && c.ui().handMoment?.name === 'rest') break;
    step();
  }
  const state = c.state()!, open = state.run.overlay;
  if (open?.kind !== 'hand') throw new Error('First hand not earned');
  const h = open;
  const cards = structuredClone(h.cards), cost = { ...state.charges };
  const seen = () => c.ui().lessonsSeen?.filter(k => pair.includes(k));
  const picks = () => c.replay()!.inputs.filter(i => i.type === 'pick').length;
  const ready = () => state.run.gateTick >= h.inputFrom && c.ui().handMoment?.name === 'rest';
  const screenKey = () => c.screen().id + '/' + c.screen().moment;
  const advance = (done: () => boolean) => {
    for (let i = 0; !done() && i < handLimit(); i++) step();
    expect(done()).toBe(true);
  };
  expect([state.clock.tick, h.handNo, h.op, cards[1]?.item, cost.banish]).toEqual([621, 1, 1, 'blight_curse', 1]);
  function paint(phase: string) {
    const { s, sent, presented } = submit(), items = sent?.items ?? [];
    const overlay = c.state()!.run.overlay;
    const slots = items.filter(isSlot);
    const visible = (i: Item) => i.alpha > 0 && inside(i.rect, lay.safe) && (!i.clip || inside(i.rect, i.clip));
    const shownText = (key: string) => items.some((i, j) => i.kind === 'text' && visible(i)
      && i.sizePx * i.color.alpha > 0 && norm(i.text) === norm(words(key))
      && !items.slice(j + 1).some(v => v.alpha > 0 && overlap(i.rect, v.rect)));
    const wave = topFileOf(lay, pct)!;
    const roots = structuredClone(wave.elements);
    bindHud(roots, c.state()!);
    const rows = compose({ ...wave, elements: roots.filter(r => /^(weapon|relic) slot \d+$/.test(r.name)) },
      lay, { ...options, overScene: true }).items;
    const index = items.findIndex(isSlot), block = items.slice(index, index + rows.length);
    const native = index >= 0 && slots.length === 12 && same(block, rows) && block.every(i => visible(i)
      && i.kind !== 'text' && (i.art ? !!i.art.address : resolvePiece(COMMITTED, i.piece, i.rect).kind !== 'stand_in'))
      && !items.slice(index + rows.length).some(v => v.alpha > 0 && slots.some(t => overlap(v.rect, t.rect)));
    const focusNow = c.ui().handFocus ?? null;
    const text = (page: Composed) => page.items.flatMap(t => t.kind === 'text' && t.alpha * t.color.alpha > 0
      ? [norm(t.text)] : []);
    const stable = overlay?.kind === 'hand' && overlay.handNo === 1 && c.ui().handMode === 'pick'
      && c.ui().handMoment?.name === 'rest' && c.screen().moment === 'hand_standard';
    // Direct selection, prompt, transition and second hand are independent observations, not receipts.
    if (stable) {
      tracked.push(phase);
      const both = phase === 'initial' || overlay.op === 2;
      expect.soft(pair.filter(shownText)).toEqual(both ? pair : [FIRST_CARD]);
      expect.soft([firstHandLesson(state, c.ui())?.keys, c.handSubmittedPair(), seen(), picks(), state.charges.banish])
        .toEqual([pair, true, [], 0, overlay.op === 1 ? 1 : 0]);
      expect.soft(focusNow).toEqual(phase === 'hover' ? { card: 1 } : null);
      expect.soft(command().mixed).toBe(phase !== 'initial');
      if (phase !== 'initial') {
        expect.soft(s.page.controls).toEqual(stock!.controls);
        const remaining = text(s.page);
        for (const label of text(stock!)) {
          const pos = remaining.indexOf(label);
          if (pos >= 0) remaining.splice(pos, 1);
          else expect.soft(label, 'Dropped ' + phase).toBeUndefined();
        }
        expect.soft(remaining).toEqual(overlay.op === 2 ? [norm(words(CARD_TOOLS))] : []);
      }
      if (!presented || !native || slots.some(t => t.alpha !== 1)) gaps.push(phase);
    }
    console.log('MODAL633', JSON.stringify({ fault, pct, phase, focusNow, host: s.host, screen: screenKey(),
      mixed: command().mixed, staged: s.page.items.filter(isSlot).length, sent: slots.length, native,
      legacy: s.laid.elements.some(el => el.name === 'build strip panel' && !el.hidden && el.opacity !== 0),
      due: firstHandLesson(c.state()!, c.ui())?.keys ?? [],
      route: s.frame ? presented ? 'receipt' : 'unproved' : 'direct', lessons: pair.filter(shownText),
      submitted: c.handSubmittedPair(), seen: seen(), picks: picks(), charge: c.state()!.charges.banish,
      hand: overlay?.kind === 'hand' ? [overlay.handNo, overlay.op, overlay.banishAsk] : null,
      motion: c.ui().handMoment?.name, owner: rest?.id, mode: c.ui().handMode }));
    expect(sent).toBe(s.page);
    expect(COMMITTED_FAULTS).toEqual([]);
    return s.page;
  }
  const initial = paint('initial');
  expect(c.handSubmittedPair()).toBe(true);
  function move(at: Point, phase: string) {
    mouseAt = at;
    margin.move({ pointerType: 'mouse', pointerId: 1, isPrimary: true, buttons: 0 }, at);
    fingerLast = false;
    c.restOn(hit(current!.page, at)?.id ?? null, 'mouse');
    step();
    paint(phase);
    expect(command().mixed).toBe(true);
  }
  move(centre(initial, 'card:1'), 'hover');
  move({ x: 0, y: 0 }, 'off');
  function tap(id: string, phase: string, prompt = false) {
    const e = finger(), p = e.pointerId, at = centre(shown!.page, id);
    const page = shown!.page;
    expect(current?.page === page).toBe(true);
    const stack = page.controls.filter(t => !t.unseen && at.x >= t.hit.x && at.x < t.hit.x + t.hit.width
      && at.y >= t.hit.y && at.y < t.hit.y + t.hit.height);
    const top = hit(page, at);
    const compact = stack.map(({ id, name, hit, drawn, role, enabled }) => ({ id, name, hit, drawn, role, enabled }));
    console.log('BOUND633', JSON.stringify({ pct, fault, phase, screen: screenKey(), at, compact, top: top?.id,
      ask: h.banishAsk, owner: rest?.id, touch: !!touch, blocked: answering, mixed: command().mixed, epoch }));
    expect(top?.id).toBe(id);
    if (prompt) {
      expect([screenKey(), h.banishAsk, c.ui().handMode, h.cards[1]?.item, h.op, ready()])
        .toEqual(['banish_confirm/banish_new', 1, 'banish', 'blight_curse', 1, true]);
      expect.soft(stack.map(t => [t.id, t.enabled, t.name, t.role])).toEqual([
        ['card:1', false, 'card blight_curse', 'row'],
        [id, true, phase === 'cancel' ? 'CANCEL' : 'BANISH', phase === 'cancel' ? 'secondary' : 'primary']]);
      expect.soft(stack[0]?.hit).toEqual(stack[0]?.drawn);
      expect.soft(stack.at(-1) === top).toBe(true);
    } else if (phase.endsWith('-target')) {
      expect.soft(stack.map(t => [t.id, t.enabled])).toEqual([['card:1', true]]);
    }
    // Corrupt only the passive observer's projection, never the app's page,
    // simulated state, tap or command. Keep the real targets and costs.
    if (fault && phase === 'cancel') {
      const back = stack[0]!, face = top!;
      const controls = page.controls.map(r => {
        if (r === back && fault === 'competing') return { ...r, enabled: true };
        if (r === back && fault === 'wrong-card') return { ...r, id: 'card:0' };
        if (r === face && fault === 'disabled') return { ...r, enabled: false };
        if (r === face && fault === 'wrong-face') return { ...r, name: 'BANISH' };
        return r;
      });
      if (fault === 'extra') controls.push({ ...back, id: 'other' });
      if (fault === 'stale') stale = true;
      if (fault === 'epoch') epoch++;
      project = { ...page, controls };
    }
    margin.down(e, fault === 'wrong-ask' && phase === 'first-target' ? centre(page, 'card:0') : at);
    project = null; stale = false; epoch = 0;
    expect(c.pressed(at)).toBe(true);
    const gate = route.down(e, at);
    expect(gate).not.toBeNull();
    c.setRideDevice('touch');
    if (!gate) touch = !fingerLast ? null : tabletTouch(c, e, current!.page, current!.frame, at);
    fingerLast = true;
    refresh();
    const row = hit(refresh().page, at)!;
    expect(row.id).toBe(id);
    const landing = gate?.(e, at, row);
    if (gate) expect(landing).toBeTruthy();
    expect(c.handRest(row)).toBe(!prompt);
    if (landing) touch = landing.touch;
    const key = screenKey(), deal = JSON.stringify(h);
    answering = prompt;
    taps.begin({ pointer: p, ...at, id, screen: key, along: (at.x - row.drawn.x) / row.drawn.width });
    if (!prompt) rest = { pointer: p, id, enabled: row.enabled, allow: landing?.allow };
    paint(phase + '-down');
    margin.up(e, true);
    answering = false;
    const held = rest; rest = null;
    expect(taps.stays(p, at.x, at.y, (x, y) => stick.rests(x, y))).toBe(true);
    const lifted = prompt ? taps.lift(p) : releaseHand(c, taps, held!, p, true, 0, point => {
      const r = hit(refresh().page, point);
      return r && held?.allow && !held.allow(e, r) ? null : r;
    }, at);
    if (prompt) {
      taps.drop();
      expect(c.pressed()).toBe(true);
      expect([key, JSON.stringify(h), state.run.overlay === h, hit(refresh().page, at)?.id]).toEqual([screenKey(), deal, true, id]);
    }
    expect(lifted?.id).toBe(id);
    focus.press(c.screen(), id);
    expect(c.act(id, lifted!.along)).toBe(id === banish ? 'screen' : 'input');
    console.log('LIFT633', JSON.stringify({ pct, phase, fault, epoch, current: state.run.overlay === h,
      layout: c.layout() === lay, ask: h.banishAsk, screen: screenKey(), waiting: !!taps.waiting(p),
      charge: state.charges.banish, pair: c.handSubmittedPair(), seen: seen(), picks: picks() }));
    expect([state.run.overlay === h, c.layout() === lay, !!taps.waiting(p), epoch, c.handSubmittedPair()])
      .toEqual([true, true, false, 0, true]);
  }
  function ask(which: string) {
    tap(banish, which + '-tool');
    paint(which + '-select');
    tap('card:1', which + '-target');
    advance(() => c.screen().id === 'banish_confirm' && ready());
    expect([h.banishAsk, state.charges, seen(), picks()]).toEqual([1, cost, [], 0]);
    paint(which + '-prompt');
  }
  ask('first');
  tap('run.card.cancel', 'cancel', true);
  step();
  advance(() => h.banishAsk === null && ready());
  expect([h.cards, h.op, state.charges, seen(), picks()]).toEqual([cards, 1, cost, [], 0]);
  const afterCancel = paint('cancel-rest');
  if (fault) {
    expect(afterCancel.items.filter(isSlot)).toHaveLength(0);
    expect(gaps).toEqual(['cancel-rest']);
    return;
  }
  ask('fresh');
  tap('run.card.banish_confirm', 'confirm', true);
  step();
  expect(c.ui().handMoment).toMatchObject({ name: 'swap', by: 'confirm', chosen: 1 });
  paint('swap');
  advance(ready);
  expect([h.handNo, h.op, h.banishAsk, state.build.banished, state.charges, seen(), picks()])
    .toEqual([1, 2, null, ['blight_curse'], { ...cost, banish: 0 }, [], 0]);
  expect(h.cards[1]?.item).not.toBe('blight_curse');
  paint('refill');
  tap('card:0', 'pick');
  paint('queued');
  advance(() => state.run.overlay?.kind !== 'hand');
  expect([seen(), picks(), state.charges.banish]).toEqual([pair, 1, 0]);
  expect(state.build.weapons.map(w => w.item)).toContain('knight_lance');
  earnNext(c);
  paint('next');
  expect(tracked).toEqual(['initial', 'hover', 'off', 'first-tool-down', 'cancel-rest',
    'fresh-tool-down', 'refill', 'pick-down', 'queued']);
  expect([hand(c)?.handNo, hand(c)?.op, command().mixed]).toEqual([2, 1, true]);
  expect([seen(), picks(), state.charges.banish]).toEqual([pair, 1, 0]);
  expect(gaps, 'Stable first-hand submissions missing intact native equipment').toEqual([]);
}
function hand(c: Core) {
  const h = c.state()!.run.overlay;
  return h?.kind === 'hand' ? h : null;
}
function until(c: Core, done: () => boolean) {
  for (let n = 0; !done() && n < handLimit() && !c.state()!.run.end; n++) c.step();
  expect(done()).toBe(true);
}
const settled = (c: Core) => !!hand(c) && c.ui().handMoment?.name === 'rest' && c.state()!.run.gateTick >= hand(c)!.inputFrom;
// The second hand is earned by pursuing gems. No queue, charge, build,
// seed outcome, lesson or time is written by the test.
function earnNext(c: Core) {
  const s = c.state()!, { level, current } = s.xp;
  let gained = 0;
  c.onStep = (_, events) => { for (const e of events) if (e.type === 'xpGained') gained += e.amount; };
  until(c, () => {
    if (hand(c)) return true;
    let least = Infinity, x = 0, y = 0;
    for (const gem of s.field.gems) {
      const dx = gem.pos.x - s.rider.pos.x, dy = gem.pos.y - s.rider.pos.y, d = Math.hypot(dx, dy);
      if (d && d < least) { least = d; x = dx / d; y = dy / d; }
    }
    c.steer(Math.round(x * STEER_GRID), Math.round(y * STEER_GRID));
    return false;
  });
  c.steer(0, 0);
  until(c, () => settled(c));
  expect(gained).toBeGreaterThan(0);
  expect(current + gained).toBeCloseTo(xpNeed(level) + s.xp.current);
  expect([s.xp.level, hand(c)!.handNo]).toEqual([3, 2]);
}
it('Modal continuity at mixed 100 after two real prompt lifts', () => flow(100));
it('Modal continuity at mixed 125 after two real prompt lifts', () => flow(125));
it('Modal refuses competing witness', () => flow(100, 'competing'));
it('Modal refuses wrong-card witness', () => flow(100, 'wrong-card'));
it('Modal refuses disabled witness', () => flow(100, 'disabled'));
it('Modal refuses wrong-face witness', () => flow(100, 'wrong-face'));
it('Modal refuses extra witness', () => flow(100, 'extra'));
it('Modal refuses stale witness', () => flow(100, 'stale'));
it('Modal refuses epoch witness', () => flow(100, 'epoch'));
it('Modal refuses wrong-ask witness', () => flow(100, 'wrong-ask'));
