// Marginalia: visible lessons and input ownership are different contracts.
// Exercise real reader APIs with page-equivalent input facts; never manufacture a passive attachment.
import './fit/limit-loop';
import { beforeAll, expect, it } from 'vitest';
import { createCore, releaseHand } from '../../src/app/core';
import { handPressKey } from '../../src/app/hand-baton';
import { LiftChoice } from '../../src/app/lift-choice';
import { tablet, tabletRoute, tabletTouch, tabletThumbs, type TabletLift } from '../../src/app/hand-terrace';
import { marginalia } from '../../src/app/hand-marginalia';
import type { HandFrame } from '../../src/app/hand-submit';
import { Focus, takeIntent } from '../../src/app/inputs/intents';
import { keyIntent, KeySteer } from '../../src/app/inputs/keyboard';
import { ringOn } from '../../src/app/focus-ring';
import { TapWatch } from '../../src/app/inputs/tap';
import { playerStick, Thumbs } from '../../src/app/inputs/touch';
import { underBanner } from '../../src/app/leave-banner';
import { overRide, withPaintings } from '../../src/app/title-art';
import { settingNumber } from '../../src/data/index';
import { iconWidth } from '../../src/ui/beside';
import { firstHandLesson } from '../../src/ui/binders/first-hand-lesson';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { CARD_TOOLS, FIRST_CARD, HAND_MOMENTS } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { compose, type Composed, type ComposeOptions } from '../../src/ui/compose';
import { COMMITTED, COMMITTED_FAULTS, wellOf } from '../../src/ui/kit-register';
import { loadLayout, loadedLayout, type LayoutFile } from '../../src/ui/layouts';
import { clean, widths } from '../../src/ui/own-words';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, SEED, windowOf } from '../app/helpers';

type Point = { x: number; y: number };
type Input = ReturnType<Parameters<typeof tablet>[1]['command']>;
type Shot = { page: Composed; frame: HandFrame | null; key: string; host: string; serial: number };
const pair = [FIRST_CARD, CARD_TOOLS];
const banish = 'run.card.tool_banish', confirm = 'run.card.banish_confirm', cancel = 'run.card.cancel';
const reads = ['card:0', 'run.card.tool_reroll', 'card:1', 'card:2', 'run.card.tool_hold', banish, 'run.card.tool_skip'];
const text = (p: Composed) => p.items.flatMap(t => t.kind === 'text' && t.alpha > 0 && t.color.alpha > 0 &&
  t.sizePx > 0 && t.rect.width > 0 && t.rect.height > 0 ? [clean(t.text)] : []);
function lines(p: Composed) {
  const ink = text(p);
  return pair.flatMap(k => ink.filter(t => t === clean(words(k))).map(() => k));
}
function hit(p: Composed, at: Point, dim = false) {
  return [...p.controls].reverse().find(t => !t.unseen && (dim || t.enabled) && at.x >= t.hit.x &&
    at.x < t.hit.x + t.hit.width && at.y >= t.hit.y && at.y < t.hit.y + t.hit.height) ?? null;
}
function centre(p: Composed, id: string) {
  const r = p.controls.find(t => t.id === id && t.enabled && !t.unseen)!.hit;
  const pt = { x: r.x + r.width / 2, y: r.y + r.height / 2 };
  expect(hit(p, pt)?.id).toBe(id);
  return pt;
}
beforeAll(async () => {
  await widths();
  for (const [id, moment] of [['title', 'first_ride'], ['level_up', 'hand_standard'],
    ['level_up', 'hand_pick_banish'], ['banish_confirm', 'banish_new'], ['teach_captions', HAND_MOMENTS.first]]) {
    await loadLayout(id!, moment!, 'ipad', 100);
  }
});

type Source = 'touch' | 'arrow' | 'noIntent' | 'mouse' | 'hoverArrow' | 'drag' | 'both';
type Interruption = 'cancel' | 'missing' | 'displaced' | 'foreign' | 'chord' | 'key' | 'reset' | 'loss'
  | 'stale' | 'dim' | 'glide' | 'twoFree' | 'insideLift' | 'crossDim' | 'crossCard' | 'return';
function exercise(source: Source, trial?: Interruption) {
  const index = 1, observer = source !== 'touch';
  const history = source === 'hoverArrow' || source === 'drag' || source === 'both';
  const keyboard = source === 'arrow' || source === 'noIntent' || source === 'hoverArrow' || source === 'both';
  const off = { x: 0, y: 0 };
  const inputs: unknown[] = [];
  let ring: ReturnType<typeof ringOn> = null;
  let ringId: string | null = null;
  let submissions = 0;
  const credited: string[][] = [];
  const c = createCore({ seed: SEED, window: windowOf('ipad'), handMoment: true });
  const pct = c.store.textSizePct(), lay = c.layout(), taps = new TapWatch(), focus = new Focus();
  expect([c.screen().id, c.state(), pct, lay.family, lay.widthPx, lay.heightPx]).toEqual(['title', null, 100, 'ipad', 2048, 1536]);
  const stick = playerStick(k => c.store.setting(k)), thumbs = new Thumbs(1, k => c.store.setting(k));
  stick.fit(lay.scale * c.window().deviceScale);
  thumbs.fit(lay.scale * c.window().deviceScale);
  let current: Shot | undefined, shown: Shot | undefined, serial = 0, pointer = 1;
  let lastDevice: Input['lastDevice'] = 'pointer', fingerLast = false, touch: Input['touch'] = null;
  let rest: (NonNullable<Input['rest']> & { allow?: TabletLift }) | null = null;
  let keysThere = false, mouseAt: Point | null = null, answering = false;
  let pick: { pointer: number; id: string; deal: string; along: number } | null = null;
  const lifts = new LiftChoice();
  const isPicking = () => pick !== null;
  const command = (): Input => ({ lastDevice, fingerLast, rest, touch, taps,
    mixed: keysThere || mouseAt !== null || isPicking() || answering || tabletThumbs(thumbs) });
  const route = tabletRoute(c, () => ({ input: command(), stale: false,
    page: current?.page ?? null, frame: current?.frame ?? null }));
  const surface = {};
  let losses = 0;
  const overlap = new KeySteer();
  const margin = marginalia(c, () => ({ page: current?.page ?? null, frame: current?.frame ?? null,
    input: command(), stale: false, keysThere, mouseAt, surface, losses, pick,
    blocked: answering || tabletThumbs(thumbs) || stick.pointer !== null }));
  const cut = (part: string) => !!COMMITTED.parts[part];
  const options: Omit<ComposeOptions, 'overScene'> = { nameOf, words, shut: c.shut, scroll: {}, cut,
    deviceScale: c.window().deviceScale, well: (p, r) => wellOf(COMMITTED, p, r), iconWidth: (p, n) => iconWidth(COMMITTED, p, n) };
  let baseline: Composed | null = null;
  let offered = false, reused = false;
  function refresh(): Shot {
    const screen = c.screen(), state = c.state(), facts = c.ui(), view = c.view(), flashing = c.flashing();
    expect(c.layout()).toBe(lay);
    expect([c.fading(), c.asking(), c.banner(), c.fixed(), c.review]).toEqual([null, false, null, false, null]);
    const get = (id: string, m: string) => loadedLayout(id, m, lay.family, pct);
    const sibling = (m: string) => get(screen.id, m);
    const file = sibling(screen.moment!);
    if (!file) throw new Error('Missing held file ' + JSON.stringify(screen));
    const room = roomUnderBanner(screen.id, file, screen.moment, c.banner(), sibling);
    const original = bound(screen.id, room.file, state, facts, !c.fixed(), room.sibling, view, flashing);
    const bannered = underBanner(screen.id, c.saveStands(), original, get)!;
    const ordinary = state ? overRide(bannered) : withPaintings(bannered, cut);
    const keyOf = (f: LayoutFile) => JSON.stringify([screen, false, lay, pct, options.scroll, c.saveStands(), f === file ? 0 : f.elements]);
    const handScreen = screen.id === 'level_up';
    const make = (f: LayoutFile) => compose(f, lay, { ...options, overScene: state !== null });
    const draw = { core: c, state, facts, view, flashing, command, room,
      page: current?.page ?? null, frame: current?.frame ?? null };
    const fitted = handScreen ? tablet(ordinary, draw, keyOf) : null;
    offered = !!fitted;
    const plan = fitted ?? (handScreen && command().mixed ? margin.plan(ordinary, draw, keyOf, make) : null);
    baseline = observer && handScreen && !fitted
      ? compose(ordinary, lay, { ...options, overScene: state !== null }) : null;
    const laid = plan?.laid ?? ordinary;
    let key = plan?.key ?? keyOf(laid), host = fitted ? 'tablet' : plan ? 'margin' : 'ordinary';
    const seal = plan?.seal ?? (handScreen ? c.prepareHand(file, laid) : null);
    reused = false;
    if (current && key === current.key && (seal ? current.frame?.current(file, current.page) : !current.frame)) {
      reused = true;
      return current;
    }
    let page = make(laid), frame = seal?.(page) ?? null;
    if (plan && !frame) {
      key = keyOf(ordinary);
      host = 'seal-fallback';
      const fallback = c.prepareHand(file, ordinary);
      page = make(ordinary);
      frame = fallback?.(page) ?? null;
    }
    expect(COMMITTED_FAULTS).toEqual([]);
    current = { key, host, page, frame, serial: ++serial };
    return current;
  }
  function paint() {
    const s = refresh();
    const id = lastDevice === 'pointer' ? null : focus.on(c.screen(), s.page.controls);
    const on = s.page.controls.find(t => t.id === id && t.enabled);
    ring = ringOn(on, lay.pxPerUnit);
    ringId = on?.id ?? null;
    if (lastDevice === 'pointer') expect([ringId, ring]).toEqual([null, null]);
    focus.sees(c.screen());
    if (!s.frame) { route.leave(); shown = s; }
    else {
      let renders = 0;
      route.submit(s.frame, s.page, { visible: () => !c.halted() && !c.holding() && !c.asking() && !c.fading()
        && c.screen().id === 'level_up', render(p) { expect(p).toBe(s.page); renders++; shown = s; return p; } });
      expect(renders).toBe(1);
      submissions++;
    }
    return s.page;
  }
  function step() {
    if (c.state()?.run.overlay?.kind === 'hand' && current) {
      const page = current.page;
      c.handFocus(lastDevice !== 'pointer' ? page.controls.find(t => t.id === focus.peek(c.screen(), page.controls)) ?? null
        : mouseAt && !fingerLast ? hit(page, mouseAt, true) : null);
    }
    const previous = history ? c.ui().lessonsSeen?.filter(k => pair.includes(k)) ?? [] : [];
    c.step();
    if (history) {
      const next = c.ui().lessonsSeen?.filter(k => pair.includes(k)) ?? [];
      if (JSON.stringify(next) !== JSON.stringify(previous)) {
        expect(c.state()?.run.overlay?.kind).not.toBe('hand');
        credited.push(next);
      }
    }
  }
  function advance(done: () => boolean) {
    for (let i = 0; !done() && i < handLimit(); i++) step();
    expect(done()).toBe(true);
  }
  const ride = 'menu.title.ride', title = paint(), start = centre(title, ride);
  expect(start).toEqual({ x: 504, y: 652 });
  expect(c.pressed(start)).toBe(true);
  const finger = () => ({ pointerId: ++pointer, pointerType: 'touch', isPrimary: true });
  const initial = finger();
  margin.down(initial, start);
  expect(route.down(initial, start)).toBeUndefined();
  c.setRideDevice('touch');
  touch = tabletTouch(c, initial, title, current!.frame, start);
  fingerLast = true;
  expect(hit(refresh().page, start)?.id).toBe(ride);
  focus.press(c.screen(), ride);
  c.act(ride);
  margin.up(initial, true);
  advance(() => c.screen().id === 'level_up');
  const state = c.state()!, hand = state.run.overlay;
  if (hand?.kind !== 'hand') throw new Error('Unreached hand');
  const h = hand;
  const ready = () => state.run.gateTick >= h.inputFrom && c.ui().handMoment?.name === 'rest';
  advance(ready);
  const cards = structuredClone(h.cards), cost = { ...state.charges };
  const seen = () => c.ui().lessonsSeen?.filter(k => pair.includes(k));
  const picks = () => c.replay()!.inputs.flatMap(i => i.type === 'pick' ? [i.position] : []);
  expect(c.handSubmittedPair()).toBe(false);
  const before = paint();
  expect(c.handSubmittedPair()).toBe(true);
  console.log('ISOLATE_DEAL', JSON.stringify({ index, source, tick: state.clock.tick, cards, cost, ink: text(before) }));
  expect([state.clock.tick, h.handNo, h.op, h.banishAsk, c.ui().handMode, c.ui().lesson?.device, seen()]).toEqual([621, 1, 1, null, 'pick', 'touch', []]);
  expect(cards.map(t => t.item)).toEqual(['knight_lance', 'blight_curse', 'relic_trolls_heart']);
  expect(cost).toEqual({ banish: 1, reroll: 1, hold: 1, redraw: 0 });
  expect(text(before).map(t => t.replace(/\s+/g, ' '))).toContain('45 / 100');
  expect(lines(before)).toEqual(pair);
  expect(shown!.host).toBe('tablet');
  for (const id of reads) centre(before, id);
  const plate = { x: 1024, y: 1172 };
  expect(hit(before, plate)).toBeNull();
  const plateFinger = finger();
  expect(c.pressed(plate)).toBe(true);
  margin.down(plateFinger, plate);
  expect(route.down(plateFinger, plate)).toBeNull();
  margin.up(plateFinger, true);
  expect(taps.waits(plateFinger.pointerId)).toBe(false);
  expect(rest).toBeNull();
  expect(lines(paint())).toEqual(pair);
  const seconds = settingNumber('level_up_long_press_s');
  const stays = (p: number, pt: Point) => taps.stays(p, pt.x, pt.y, (x, y) => stick.rests(x, y));
  const screenKey = () => c.screen().id + '/' + c.screen().moment;
  const samples: unknown[] = [];
  const passive: string[][] = [];
  const rideUi = c.ui();
  const file = loadedLayout('level_up', 'hand_standard', 'ipad', pct)!;
  const readings: string[][][] = [];
  const hosts: string[][] = [];
  const stages: string[] = [];
  function owners(page: Composed) {
    const expected = lines(page);
    const result = (page.depths ?? []).filter(d => d.name?.startsWith('carried hand lesson/'));
    expect(result).toHaveLength(expected.length);
    return expected.map((key, i) => {
      const matches = result.filter(d => d.name === 'carried hand lesson/' + i + '/' + key);
      expect(matches).toHaveLength(1);
      const { from, to } = matches[0]!;
      const items = page.items.slice(from, to).filter(t => t.kind === 'text');
      expect(items).toHaveLength(1);
      const item = items[0]!;
      if (item.kind !== 'text') throw new Error('Missing caption ' + key);
      expect(clean(item.text)).toBe(clean(words(key)));
      expect(item.alpha * item.color.alpha * item.sizePx).toBeGreaterThan(0);
      const r = item.rect;
      expect(r.width > 0 && r.height > 0 && r.x >= 0 && r.y >= 0 &&
        r.x + r.width <= lay.widthPx && r.y + r.height <= lay.heightPx).toBe(true);
      if (item.clip) expect(r.x >= item.clip.x && r.y >= item.clip.y &&
        r.x + r.width <= item.clip.x + item.clip.width && r.y + r.height <= item.clip.y + item.clip.height).toBe(true);
      return { key, rect: r, size: item.sizePx };
    });
  }
  const target = (page: Composed) => page.controls.map(t => [t.id, t.name, t.enabled, t.unseen, t.hit, t.drawn]);
  let geometry = '';
  function record(stage: string, held: boolean, painted: boolean) {
    const cmd = command(), s = current!, front = shown!;
    const visibleWords = text(front.page), activeWords = text(s.page);
    const visible = lines(front.page), active = lines(s.page);
    const waiting = taps.other(Number.NaN);
    const live = s.frame?.current(file, s.page) ?? false;
    const on = s.page.controls.find(t => t.id === 'card:0' && t.enabled && !t.unseen);
    samples.push({ stage, source, visibleWords, activeWords, visible, active,
      shown: front.serial, activeSerial: s.serial, host: s.host, shownHost: front.host, live,
      offered, reused, submissions, mixed: cmd.mixed, keysThere, mouseAt, device: cmd.lastDevice,
      ring, ringId, handFocus: c.ui().handFocus, fingerLast, touch: cmd.touch?.on?.id ?? null,
      resting: cmd.rest?.id ?? null, waiting, seen: seen(), hit: on?.hit, drawn: on?.drawn });
    expect([cmd.mixed, keysThere, mouseAt, cmd.lastDevice, fingerLast]).toEqual(
      [observer, keyboard, source === 'mouse' || history ? off : null, 'pointer', true]);
    expect([ring, ringId, c.ui().handFocus ?? null, c.ui().handDetail ?? null]).toEqual([null, null, null, null]);
    stages.push(stage);
    readings.push([visible, active]);
    hosts.push([s.host, front.host]);
    expect(cmd.taps).toBe(taps);
    expect(c.handSubmittedPair()).toBe(true);
    // A real ordinary fallback has its own carried receipt. Record what
    // it actually showed, then require the intended pair and host after
    // the purchase. Never short-circuit on implementation metadata.
    if (history) {
      expect([isPicking(), lifts.holds('ArrowRight'), answering]).toEqual([false, false, false]);
      expect(hit(s.page, off, true)).toBeNull();
      expect(state.run.gateTick).toBeGreaterThanOrEqual(h.inputFrom);
      expect([state.build.banished, c.ui().handMode, c.ui().lesson?.device]).toEqual([[cards[index]!.item], 'pick', 'touch']);
      expect(roll()).toBe(originalDealAfterRefill);
    }
    if (observer && (!history || s.host === 'margin')) {
      expect(s.frame?.pointer).toBeUndefined();
      expect(s.frame?.current(file, s.page)).toBe(true);
      expect(s.key.startsWith('margin:')).toBe(true);
    }
    if (observer) {
      expect(baseline).not.toBeNull();
      expect(s.page.controls).toStrictEqual(baseline!.controls);
      expect(front.page.controls).toStrictEqual(baseline!.controls);
      expect(cmd.touch).toBeNull();
    }
    expect(owners(front.page)).toEqual(owners(s.page));
    expect(visibleWords).toEqual(activeWords);
    expect(visibleWords).toContain(clean(nameOf(cards[0]!.item!)));
    expect(offered).toBe(!observer);
    expect([waiting, cmd.rest?.id ?? null, cmd.touch?.on?.id ?? null]).toEqual(
      [held, held ? 'card:0' : null, !observer && stage !== 'rest' && stage !== 'down' ? 'card:0' : null]);
    if (held) {
      expect(taps.waits(cmd.rest!.pointer)).toBe(true);
      if (!observer) expect(cmd.touch!.pointer).toBe(cmd.rest!.pointer);
    }
    expect(c.state()).toBe(state);
    expect(c.ui()).toBe(rideUi);
    expect(state.run.overlay).toBe(h);
    expect([h.handNo, h.op, h.banishAsk, h.cards, state.charges, seen(), picks()]).toEqual(
      [1, 2, null, refill, { ...cost, banish: 0 }, [], []]);
    expect(firstHandLesson(state, c.ui())?.keys).toEqual(pair);
    expect(on).toBeDefined();
    expect(JSON.stringify(target(s.page))).toBe(geometry);
    expect(JSON.stringify(target(front.page))).toBe(geometry);
    if (painted) {
      expect(front).toBe(s);
      expect(live).toBe(true);
      expect(s.frame!.current(file, before)).toBe(false);
    }
  }
  function contact(id: string, kind: 'read' | 'slide' | 'tap' | 'pick') {
    const e = finger(), p = e.pointerId, at = centre(shown!.page, id);
    const final = kind === 'pick';
    if (final) record('rest', false, true);
    if (history) margin.down(e, at);
    expect(c.pressed(at)).toBe(true);
    if (final) record('down', false, true);
    if (!history) margin.down(e, at);
    const gate = route.down(e, at);
    expect(gate).not.toBeNull();
    const prior = lastDevice === 'pointer' && fingerLast;
    lastDevice = 'pointer';
    c.setRideDevice('touch');
    if (!gate) touch = rest || !prior ? null : tabletTouch(c, e, current!.page, current!.frame, at);
    fingerLast = true;
    refresh();
    const row = hit(refresh().page, at)!;
    expect(row.id).toBe(id);
    const landing = gate?.(e, at, row);
    if (gate) expect(landing).toBeTruthy();
    expect(c.handRest(row)).toBe(true);
    if (landing) touch = landing.touch;
    taps.begin({ pointer: p, ...at, id, screen: screenKey(), along: (at.x - row.drawn.x) / row.drawn.width });
    rest = { pointer: p, id, enabled: row.enabled, allow: landing?.allow };
    if (history) {
      expect(hit(shown!.page, at, true)?.id).toBe(id);
      expect(taps.waiting(p)).toMatchObject({ pointer: p, id, ...at, screen: screenKey() });
      expect([isPicking(), lifts.holds('ArrowRight'), state.run.gateTick >= h.inputFrom]).toEqual([false, false, true]);
    }
    if (final) {
      record('after-down', true, false);
      const n = submissions;
      paint();
      expect(submissions).toBe(n + 1);
      record('held-paint', true, true);
    }
    const long = kind === 'read';
    if (long) {
      c.handRested(seconds);
      expect(c.ui().handDetail).toEqual(id.startsWith('card:') ? { card: Number(id.slice(5)) } : { tool: row.name });
      expect(lines(paint())).toEqual(pair);
    }
    let end = at;
    if (kind === 'slide' || (long && id === 'card:1')) {
      end = long ? centre(before, 'card:0') : { x: at.x + row.hit.width, y: at.y };
      if (history) margin.move({ ...e, buttons: 1 }, mouseAt);
      expect(stays(p, end)).toBe(false);
      if (long) expect(c.ui().handDetail).toEqual({ card: 1 });
    }
    if (final) record('up', true, true);
    let landings = 0;
    margin.up(e, true);
    const held = rest;
    rest = null;
    stays(p, end);
    const tap = releaseHand(c, taps, held, p, true, long ? seconds : 0, point => {
      const r = hit(refresh().page, point);
      if (final) {
        expect(r?.id).toBe(id);
        record(++landings === 1 ? 'lift-start' : 'lift-end', false, false);
      }
      return r && held.allow && !held.allow(e, r) ? null : r;
    }, end);
    expect(c.ui().handDetail).toBeNull();
    if (long || kind === 'slide') {
      expect(tap).toBeNull();
      expect(lines(paint())).toEqual(pair);
      expect([h.cards, state.charges, seen(), picks()]).toEqual([cards, cost, [], []]);
      return;
    }
    expect(tap?.id).toBe(id);
    focus.press(c.screen(), id);
    expect(c.act(id, tap!.along)).toBe(id === banish ? 'screen' : 'input');
    if (final) {
      expect(landings).toBe(2);
      const n = submissions;
      paint(); // after act queues pick, before any simulation step
      expect(submissions).toBe(n + 1);
      record('released-paint', false, true);
    }
  }
  for (const id of reads) {
    contact(id, 'read');
    if (id === 'card:0') contact(id, 'slide');
  }

  // game.ts:744–764, 2442–2458, 2819–2837. Real distinct canvas positions;
  // neither an injected mixed bit nor a mouse press. Keep the last off-control point.
  if (source === 'mouse') {
    function move(pt: Point, card: number | null) {
      expect(pt).not.toEqual(mouseAt);
      mouseAt = pt;
      margin.move({ pointerType: 'mouse', pointerId: 1, isPrimary: true, buttons: 0 }, mouseAt);
      fingerLast = false;
      const on = hit(current!.page, pt);
      c.restOn(on?.id ?? null, 'mouse');
      step();
      paint();
      expect([keysThere, command().mixed, offered, shown!.host, ring, c.ui().handFocus ?? null])
        .toEqual([false, true, false, 'ordinary', null, card === null ? null : { card }]);
      inputs.push({ point: pt, owner: on?.id ?? null, focus: c.ui().handFocus, ring, host: shown!.host });
    }
    move(centre(shown!.page, 'card:1'), 1);
    move(off, null);
  }
  // game.ts:2504–2538. Even an unbound key changes lastDevice; it is NOT a passive keyboard.
  if (keyboard && !history) {
    const code = source === 'arrow' ? 'ArrowRight' : 'F13';
    const keys = new KeySteer();
    expect(c.pressed()).toBe(true);
    lastDevice = 'keys';
    c.setRideDevice('keys');
    keysThere = true;
    c.setAttached({ keyboard: true });
    margin.keyDown(code);
    keys.press(code, c.bindings());
    const intent = keyIntent(code, 'hand', false, c.bindings());
    if (source === 'arrow') {
      expect(intent?.kind).toBe('focus');
      takeIntent(c, focus, refresh().page.controls, intent!);
    } else expect(intent).toBeNull();
    keys.release(code);
    margin.keyUp(code);
    expect(keys.steer()).toEqual({ x: 0, y: 0 });
    const card = source === 'arrow' ? 1 : 0;
    step();
    for (let i = 0; i < 2; i++) {
      paint();
      const row = shown!.page.controls.find(t => t.id === 'card:' + card && t.enabled && !t.unseen)!;
      expect(row).toBeDefined();
      expect([mouseAt, command().mixed, offered, shown!.host, c.ui().handFocus, ringId])
        .toEqual([null, true, false, 'ordinary', { card }, row.id]);
      expect(ring).not.toBeNull();
      expect(ring).toEqual(ringOn(row, lay.pxPerUnit));
      inputs.push({ code, intent, owner: row.id, focus: c.ui().handFocus, ring, host: shown!.host });
    }
  }
  const roll = () => handPressKey(c.screen(), state.run.overlay);
  if (history) {
    // A Core + host event-order harness, not browser dispatch. Coordinates
    // are the first clear eighth-grid point and actual card centre from
    // the same page, as in the 545 read. Keep the point after release.
    const page = refresh().page, on = centre(page, 'card:1');
    const grid = Array.from({ length: 49 }, (_, i) => ({
      x: lay.widthPx * (1 + Math.floor(i / 7)) / 8, y: lay.heightPx * (1 + i % 7) / 8,
    }));
    const free = grid.find(pt => !hit(page, pt, true))!;
    expect(free).toBeDefined();
    Object.assign(off, free);
    const mouse = { pointerId: 1, pointerType: 'mouse', isPrimary: true };
    const originalDeal = roll(), turns = c.turnsLaid();
    const intact = () => {
      expect(state.run.overlay).toBe(h);
      expect([roll(), c.turnsLaid(), h.cards, h.banishAsk, h.op, state.charges, seen(), picks(), ready()])
        .toEqual([originalDeal, turns, cards, null, 1, cost, [], [], true]);
      expect(c.handSubmittedPair()).toBe(true);
    };
    function motion(at: Point, buttons: number) {
      mouseAt = at;
      fingerLast = false;
      const row = hit(current!.page, at);
      c.restOn(row?.id ?? null, 'mouse');
      margin.move({ ...mouse, buttons }, mouseAt);
      inputs.push({ phase: 'move', buttons, at, owner: row?.id ?? null, keysThere, pick });
    }
    function pictures(count: number) {
      for (let i = 0; i < count; i++) { step(); paint(); intact(); }
    }
    motion(on, 0);
    pictures(1);
    expect([c.ui().handFocus, shown!.host, ring]).toEqual([{ card: 1 }, 'ordinary', null]);
    if (keyboard) {
      motion(off, 0);
      pictures(1);
      expect([c.ui().handFocus ?? null, hit(shown!.page, off, true)]).toEqual([null, null]);
      const code = 'ArrowRight', keys = new KeySteer();
      margin.keyDown(code);
      expect(c.pressed()).toBe(true);
      lastDevice = 'keys';
      c.setRideDevice('keys');
      keysThere = true;
      c.setAttached({ keyboard: true });
      keys.press(code, c.bindings());
      const intent = keyIntent(code, 'hand', false, c.bindings());
      expect(intent?.kind).toBe('focus');
      takeIntent(c, focus, refresh().page.controls, intent!);
      keys.release(code);
      margin.keyUp(code);
      expect([keys.steer(), lifts.holds(code)]).toEqual([{ x: 0, y: 0 }, false]);
      pictures(1);
      expect([ringId, c.ui().handFocus, mouseAt, offered, shown!.host]).toEqual(['card:1', { card: 1 }, off, false, 'ordinary']);
      expect(ring).not.toBeNull();
      inputs.push({ code, intent, ring, ringId, mouseAt, keysThere });
    }
    if (source !== 'hoverArrow') {
      if (keyboard) motion(on, 0);
      const down = { ...mouse, type: 'pointerdown', button: 0, buttons: 1 };
      const observed = margin.down(down, on);
      expect(c.turnsLaid()).toBe(turns);
      expect(c.pressed()).toBe(true);
      expect(route.down(down, on)).toBeUndefined();
      const priorFinger = lastDevice === 'pointer' && fingerLast;
      lastDevice = 'pointer';
      c.setRideDevice('touch');
      touch = !priorFinger || rest ? null : tabletTouch(c, down, current!.page, current!.frame, on);
      fingerLast = false;
      mouseAt = { ...on };
      const row = hit(refresh().page, on)!;
      expect([down.button, row.id, ready()]).toEqual([0, 'card:1', true]);
      c.handFocus(row);
      expect(c.ui().handFocus).toEqual({ card: 1 });
      pick = { pointer: down.pointerId, id: row.id, deal: roll(), along: (on.x - row.drawn.x) / row.drawn.width };
      observed?.(pick);
      const held = pick;
      pictures(4);
      expect([isPicking(), taps.other(Number.NaN), ring, hit(shown!.page, on)?.id]).toEqual([true, false, null, held.id]);
      if (trial) {
        expect(observed).toBeTypeOf('function');
        const other = grid.find(pt => pt !== free && !hit(shown!.page, pt, true))!;
        expect(other).toBeDefined();
        const lift = { ...mouse, type: 'pointerup', button: 0, buttons: 0 };
        let end = off;
        if (trial === 'dim') {
          const dim = shown!.page.controls.find(t => !t.enabled && !t.unseen)!;
          expect(dim).toBeDefined();
          end = { x: dim.hit.x + dim.hit.width / 2, y: dim.hit.y + dim.hit.height / 2 };
          expect(hit(shown!.page, end, true)).toBe(dim);
          expect(hit(shown!.page, end)).toBeNull();
        }
        if (trial === 'glide' || trial === 'insideLift' || trial === 'crossDim'
          || trial === 'crossCard' || trial === 'return') {
          for (const dx of [1, 2]) {
            const p = { x: on.x - dx, y: on.y };
            expect(hit(shown!.page, p)?.id).toBe(held.id);
            motion(p, 1);
          }
          if (trial === 'crossDim') {
            const dim = shown!.page.controls.find(t => !t.unseen && !t.enabled)!;
            const p = { x: dim.hit.x + dim.hit.width / 2, y: dim.hit.y + dim.hit.height / 2 };
            expect(hit(shown!.page, p, true)).toBe(dim);
            expect(hit(shown!.page, p)).toBeNull();
            motion(p, 1);
          }
          if (trial === 'crossCard') {
            const p = centre(shown!.page, 'card:0');
            expect(hit(shown!.page, p)?.id).not.toBe(held.id);
            motion(p, 1);
          }
          if (trial === 'return') {
            motion(other, 1);
            motion({ ...on }, 1);
          }
          intact();
        }
        if (trial === 'twoFree') motion(other, 1);
        if (trial === 'chord') motion(other, 3);
        if (trial === 'cancel') lift.type = 'pointercancel';
        if (trial !== 'missing' && trial !== 'insideLift') {
          motion(trial === 'displaced' || trial === 'cancel' ? other : end, 1);
        }
        if (trial === 'foreign') {
          const stray = { ...lift, pointerId: mouse.pointerId + 1 };
          expect(margin.up(stray, true)).toBeUndefined();
          expect(stray.pointerId).not.toBe(held.pointer);
          expect(pick).toBe(held);
          intact();
        }
        if (trial === 'stale') {
          const previous = shown!;
          expect(previous.frame!.current(file, previous.page)).toBe(true);
          step(); // a real rest tick without a replacement paint
          expect(previous.frame!.current(file, previous.page)).toBe(false);
          intact();
        }
        const retired = margin.up(lift, lift.type === 'pointerup');
        expect(held.pointer).toBe(lift.pointerId);
        const was = pick;
        pick = null;
        if (lift.type === 'pointerup' && lift.button === 0 && c.pressed() && was.deal === roll()) {
          const atLift = refresh().page, released = hit(atLift, end);
          if (released && released.id === was.id) {
            focus.press(c.screen(), released.id);
            c.act(released.id, was.along);
          }
          if (released === null) retired?.(was, end);
          expect(released).toBeNull();
          expect(!!hit(atLift, end, true)).toBe(trial === 'dim');
        } else expect(trial).toBe('cancel');
        inputs.push({ phase: 'release', lift, end, mouseAt, retirement: !!retired });
        intact();
        if (trial === 'reset') margin.reset();
        if (trial === 'loss') losses++; // surface counter only, no claim of a browser loss
        if (trial === 'missing' || trial === 'insideLift' || trial === 'displaced' || trial === 'cancel' || trial === 'dim') {
          expect(mouseAt).not.toEqual(off);
          motion(off, 0); // a new, unpressed hover must not repair a rejected release
        }
        pictures(4);
        expect([c.ui().handFocus ?? null, ring, mouseAt, shown!.host]).toEqual([null, null, off, 'ordinary']);
        if (trial === 'key') {
          margin.keyDown('F13');
          expect(c.pressed()).toBe(true);
          lastDevice = 'keys';
          c.setRideDevice('keys');
          expect(keysThere).toBe(true);
          overlap.press('F13', c.bindings());
          expect(keyIntent('F13', 'hand', false, c.bindings())).toBeNull();
        }
      } else {
      motion(off, 1);
      const up = { ...mouse, type: 'pointerup', button: 0, buttons: 0 };
      const retired = margin.up(up, up.type === 'pointerup');
      expect([c.turnsLaid(), held.pointer, up.button, up.buttons, mouseAt, ready()]).toEqual([turns, up.pointerId, 0, 0, off, true]);
      const was = pick;
      pick = null;
      expect(c.pressed()).toBe(true);
      expect(was.deal).toBe(roll());
      const atLift = refresh().page, released = hit(atLift, off);
      if (released && released.id === was.id) {
        focus.press(c.screen(), released.id);
        c.act(released.id, was.along);
      }
      if (released === null) retired?.(was, off);
      expect([released, hit(atLift, off, true), isPicking()]).toEqual([null, null, false]);
      inputs.push({ phase: 'retired', up, was, keysThere, mouseAt, focus: c.ui().handFocus });
      pictures(4);
      expect([c.ui().handFocus ?? null, ring, mouseAt, shown!.host]).toEqual([null, null, off, 'ordinary']);
      }
    }
    intact();
    expect([keysThere, mouseAt, command().mixed, isPicking(), lifts.holds('ArrowRight')]).toEqual([keyboard, off, true, false, false]);
    expect(hit(refresh().page, off, true)).toBeNull();
    inputs.push({ phase: 'before-touch', mouseAt, keysThere, gate: state.run.gateTick, from: h.inputFrom });
  }
  expect([picks(), h.cards, state.charges, seen()]).toEqual([[], cards, cost, []]);
  function ask() {
    contact(banish, 'tap');
    paint();
    contact('card:' + index, 'tap');
    advance(() => c.screen().id === 'banish_confirm' && ready());
    expect(h.banishAsk).toBe(index);
    paint();
  }
  function answer(id: string, slide: boolean) {
    const e = finger(), p = e.pointerId, at = centre(shown!.page, id);
    if (history) margin.down(e, at);
    expect(c.pressed(at)).toBe(true);
    if (!history) margin.down(e, at);
    expect(route.down(e, at)).toBeUndefined();
    c.setRideDevice('touch');
    touch = tabletTouch(c, e, current!.page, current!.frame, at);
    const row = hit(refresh().page, at)!;
    expect(c.handRest(row)).toBe(false);
    const prompt = screenKey(), deal = JSON.stringify(h);
    answering = true;
    taps.begin({ pointer: p, id: row.id, screen: prompt, ...at, along: (at.x - row.drawn.x) / row.drawn.width });
    paint();
    expect([h.banishAsk, h.cards, state.charges, seen(), picks()]).toEqual([index, cards, cost, [], []]);
    const end = slide ? { x: at.x + 2 * row.hit.width, y: at.y } : at;
    if (history && slide) margin.move({ ...e, buttons: 1 }, mouseAt);
    if (slide) expect(stays(p, end)).toBe(false);
    margin.up(e, true);
    answering = false;
    if (!taps.waits(p)) { expect(slide).toBe(true); return; }
    stays(p, end);
    const lifted = taps.lift(p)!;
    taps.drop();
    expect(c.pressed()).toBe(true);
    expect([screenKey(), JSON.stringify(h), state.run.overlay === h, hit(refresh().page, end)?.id, lifted.id])
      .toEqual([prompt, deal, true, id, id]);
    focus.press(c.screen(), id);
    expect(c.act(id, lifted.along)).toBe('input');
    step();
  }
  ask();
  answer(cancel, false);
  advance(() => h.banishAsk === null && ready());
  expect([state.charges, h.cards, h.op, seen()]).toEqual([cost, cards, 1, []]);
  paint();
  ask();
  answer(confirm, true);
  expect([h.banishAsk, state.charges, h.cards]).toEqual([index, cost, cards]);
  answer(confirm, false);
  expect(c.ui().handMoment).toMatchObject({ name: 'swap', by: 'confirm', chosen: index });
  paint();
  advance(ready);
  expect([h.handNo, h.op, h.banishAsk, state.build.banished, state.charges]).toEqual([1, 2, null,
    [cards[index]!.item], { ...cost, banish: 0 }]);
  expect(h.cards.filter((_, i) => i !== index)).toEqual(cards.filter((_, i) => i !== index));
  expect(h.cards[index]!.item).not.toBe(cards[index]!.item);
  expect(firstHandLesson(state, c.ui())?.keys).toEqual(pair);
  expect([seen(), picks()]).toEqual([[], []]);
  paint();
  const refill = structuredClone(h.cards), picked = refill[0]!.item;
  const originalDealAfterRefill = roll();
  const trace: string[] = [];
  if (history) {
    const atRest = target(shown!.page);
    for (let i = 0; i < 5; i++) {
      if (i) { step(); paint(); }
      expect([ready(), seen(), picks(), c.handSubmittedPair(), state.charges, h.cards]).toEqual(
        [true, [], [], true, { ...cost, banish: 0 }, refill]);
      expect([mouseAt, keysThere, offered, command().touch, command().rest, taps.other(Number.NaN)])
        .toEqual([off, keyboard, false, null, null, false]);
      expect(target(shown!.page)).toStrictEqual(atRest);
      expect(shown!.page.controls).toStrictEqual(baseline!.controls);
      passive.push(lines(shown!.page));
      if (trial) {
        expect(shown).toBe(current);
        expect(shown!.frame?.current(file, shown!.page)).toBe(true);
        owners(shown!.page);
        trace.push(shown!.host);
      }
    }
  }
  expect(picked).toBe('knight_lance');
  if (trial) {
    const replay = c.replay()!.inputs;
    const confirms = replay.filter(t => t.type === 'confirm').length;
    const cancels = replay.filter(t => t.type === 'cancel').length;
    console.log('INTERRUPTION', JSON.stringify({ trial, inputs, trace, passive, losses, confirms, cancels,
      credited, seen: seen(), picks: picks(), charges: state.charges, banished: state.build.banished }));
    expect([confirms, cancels, credited, seen(), picks(), isPicking(), state.charges, state.build.banished])
      .toEqual([1, 1, [], [], [], false, { ...cost, banish: 0 }, [cards[index]!.item]]);
    if (trial !== 'glide') {
      const supported = trial === 'twoFree';
      expect(trace).toEqual(Array(5).fill(supported ? 'margin' : 'ordinary'));
      expect(passive).toEqual(Array(5).fill(supported ? pair : [FIRST_CARD]));
      if (trial === 'key') { overlap.release('F13'); margin.keyUp('F13'); }
      return;
    }
    // A slow departure from the pressed card is also a positive. Complete
    // the purchase before checking all five readings and eight transitions.
    expect(trace).toEqual(Array(5).fill(trace[0]));
  }
  geometry = JSON.stringify(target(shown!.page));
  console.log('ISOLATE_INPUT', JSON.stringify({ source, inputs, geometry: target(shown!.page) }));
  try {
    contact('card:0', 'pick');
    expect(seen()).toEqual([]);
    advance(() => state.run.overlay?.kind !== 'hand');
    expect(picks()).toEqual([0]);
    expect([...state.build.weapons, ...state.build.relics].filter(s => s.item === picked)).toHaveLength(1);
    expect(c.replay()!.inputs.filter(t => t.type === 'confirm')).toHaveLength(1);
    expect(state.charges).toEqual({ ...cost, banish: 0 });
    expect(state.build.banished).toEqual([cards[index]!.item]);
    expect(seen()).toEqual(pair);
    expect(c.handSubmittedPair()).toBe(false);
    expect(samples).toHaveLength(8);
    expect(stages).toEqual(['rest', 'down', 'after-down', 'held-paint', 'up', 'lift-start', 'lift-end', 'released-paint']);
    expect(c.replay()!.inputs.filter(t => t.type === 'cancel')).toHaveLength(1);
    if (history) {
      step();
      expect(credited).toEqual([pair]);
      expect([seen(), picks(), state.charges]).toEqual([pair, [0], { ...cost, banish: 0 }]);
      console.log('PASSIVE_PAIR', JSON.stringify({ source, passive, credited, readings, stages, hosts }));
      expect([...passive, ...readings.flat()], 'Both lessons through passive rest and every short pick transition')
        .toEqual(Array.from({ length: 21 }, () => pair));
      if (trial === 'glide') expect(trace).toEqual(Array(5).fill('margin'));
    }
    // Finish the real purchase before diagnosing which captions disappeared.
    expect(readings, 'Both lessons on the shown and active pages').toEqual(stages.map(() => [pair, pair]));
    const host = observer ? 'margin' : 'tablet';
    expect(hosts).toEqual(stages.map(() => [host, host]));
  } finally {
    console.log('ISOLATE_ROUTE', JSON.stringify({ source, observer, index, refill, picked, samples, picks: picks(),
      seen: seen(), charges: state.charges, banished: state.build.banished }));
  }
}

it('First refill holds both lessons with touch alone', () => { exercise('touch'); });
it('First refill holds both lessons with a released ArrowRight', () => { exercise('arrow'); });
it('First refill holds both lessons with a released unbound F13', () => { exercise('noIntent'); });
it('First refill holds both lessons with prior mouse motion', () => { exercise('mouse'); });
it('First refill keeps both lessons after mouse hover away and a released arrow', () => { exercise('hoverArrow'); });
it('First refill keeps both lessons after a mouse card drag released off all controls', () => { exercise('drag'); });
it('First refill keeps both lessons after hover arrow and a mouse card drag released away', () => { exercise('both'); });

// Independent negative hosts: real Core actions, not page integration. Do
// not reuse the normal four exercises, their contacts or their submissions.
function adverse(trial: 'unsubmitted' | 'hidden' | 'held' | 'replaced') {
  const c = createCore({ seed: SEED, window: windowOf('ipad'), handMoment: true });
  const lay = c.layout(), taps = new TapWatch(), surface = {};
  const cut = (part: string) => !!COMMITTED.parts[part];
  let page: Composed | null = null, frame: HandFrame | null = null;
  let blocked = false, stale = false, losses = 0, fingerLast = false, pointer = 3;
  let touch: Input['touch'] = null, mouseAt: Point | null = null, rest: Input['rest'] = null;
  const input = (): Input => ({ lastDevice: 'pointer', fingerLast, touch, rest, taps, mixed: mouseAt !== null });
  const live = () => ({ page, frame, input: input(), mouseAt, keysThere: false, stale, blocked, losses, surface });
  const margin = marginalia(c, live);
  const route = tabletRoute(c, live);
  const key = (file: LayoutFile) => JSON.stringify(file.elements);
  const finger = () => ({ pointerType: 'touch', pointerId: ++pointer, isPrimary: true });
  const make = (file: LayoutFile) => compose(file, lay, { nameOf, words, shut: c.shut, scroll: {}, cut,
    overScene: c.state() !== null, deviceScale: c.window().deviceScale,
    well: (p, r) => wellOf(COMMITTED, p, r), iconWidth: (p, n) => iconWidth(COMMITTED, p, n) });
  function bind() {
    const screen = c.screen(), state = c.state(), facts = c.ui(), view = c.view(), flashing = c.flashing();
    const get = (id: string, m: string) => loadedLayout(id, m, lay.family, c.store.textSizePct());
    const sibling = (moment: string) => get(screen.id, moment);
    const file = sibling(screen.moment!)!;
    const room = roomUnderBanner(screen.id, file, screen.moment, c.banner(), sibling);
    const original = bound(screen.id, room.file, state, facts, true, room.sibling, view, flashing);
    const bannered = underBanner(screen.id, c.saveStands(), original, get)!;
    const ordinary = state ? overRide(bannered) : withPaintings(bannered, cut);
    return { file, ordinary, draw: { core: c, state, facts, view, flashing, room, page, frame, command: input } };
  }
  function until(done: () => boolean) {
    for (let n = 0; n < handLimit() && !done(); n++) c.step();
    expect(done()).toBe(true);
  }
  page = make(bind().ordinary);
  const ride = 'menu.title.ride', point = centre(page, ride), initial = finger();
  expect(c.pressed(point)).toBe(true);
  margin.down(initial, point);
  c.setRideDevice('touch');
  touch = tabletTouch(c, initial, page, frame, point);
  fingerLast = true;
  expect(c.act(ride)).toBe('screen');
  margin.up(initial, true);
  until(() => c.screen().id === 'level_up');
  const state = c.state()!, h = state.run.overlay;
  if (h?.kind !== 'hand') throw new Error('Missing first hand');
  const ready = () => state.run.gateTick >= h.inputFrom && c.ui().handMoment?.name === 'rest';
  until(ready);
  const start = bind();
  const fit = tablet(start.ordinary, start.draw, key)!;
  page = make(fit.laid);
  frame = fit.seal(page);
  expect(lines(page)).toEqual(pair);
  expect(frame?.current(start.file, page)).toBe(true);
  // Readiness is not a receipt: leave one real pair entirely unsubmitted.
  const earned = trial !== 'unsubmitted';
  if (earned) route.submit(frame!, page, { visible: () => true, render: p => p });
  expect(c.handSubmittedPair()).toBe(earned);
  mouseAt = { x: 0, y: 0 };
  margin.move({ pointerType: 'mouse', pointerId: 1, isPrimary: true, buttons: 0 }, mouseAt);
  fingerLast = false;
  c.restOn(hit(page, mouseAt)?.id ?? null, 'mouse');
  c.handFocus(hit(page, mouseAt, true));
  c.step();
  // Direct Core commands earn the prompt. The final answering touch is
  // observed against the real confirm button, with its own tap and lift.
  expect(c.act(banish)).toBe('screen');
  expect(c.act('card:1')).toBe('input');
  until(() => c.screen().id === 'banish_confirm' && ready());
  expect(h.banishAsk).toBe(1);
  route.leave();
  frame = null;
  page = make(bind().ordinary);
  const e = finger(), at = centre(page, confirm);
  expect(c.pressed(at)).toBe(true);
  margin.down(e, at);
  c.setRideDevice('touch');
  touch = tabletTouch(c, e, page, frame, at);
  fingerLast = true;
  taps.begin({ pointer: e.pointerId, id: confirm, screen: c.screen().id + '/' + c.screen().moment, ...at, along: undefined });
  margin.up(e, true);
  expect(taps.lift(e.pointerId)?.id).toBe(hit(page, at)?.id);
  expect(c.act(confirm)).toBe('input');
  c.step();
  until(ready);
  expect([h.op, h.banishAsk, state.charges.banish, state.build.banished]).toEqual([2, null, 0, ['blight_curse']]);
  expect(c.handSubmittedPair()).toBe(earned);
  expect(firstHandLesson(state, c.ui())?.keys).toEqual(pair);
  console.log('MARGIN_CHECK', JSON.stringify({ trial, op: h.op, submitted: c.handSubmittedPair(), banish: state.charges.banish }));
  function plan() {
    const { ordinary, draw } = bind();
    expect(tablet(ordinary, draw, key)).toBeNull();
    return margin.plan(ordinary, draw, key, make);
  }
  const { file, ordinary } = bind();
  expect(lines(make(ordinary))).toEqual([FIRST_CARD]);
  if (!earned) {
    expect(plan()).toBeNull();
    expect(c.handSubmittedPair()).toBe(false);
    return;
  }
  // Mismatched ordinary geometry, missing depth and clipped words must
  // reject the candidate without touching the loaded data or the hand.
  for (const fault of ['hit', 'drawn', 'ink', 'clip']) {
    const candidate = plan()!, bad = make(candidate.laid);
    if (fault === 'hit' || fault === 'drawn') bad.controls[0]![fault].x++;
    else {
      const item = bad.items.find(i => i.kind === 'text' && clean(i.text) === clean(words(CARD_TOOLS)))!;
      if (fault === 'ink') item.alpha = 0;
      else item.clip = { x: 0, y: 0, width: 1, height: 1 };
    }
    expect(candidate.seal(bad)).toBeNull();
  }
  const candidate = plan()!;
  page = make(candidate.laid);
  frame = candidate.seal(page)!;
  expect(frame.current(file, page)).toBe(true);
  stale = true;
  expect(frame.current(file, page)).toBe(false);
  expect(plan()).toBeNull();
  stale = false;
  blocked = true;
  expect(plan()).toBeNull();
  blocked = false;
  const now = page, submitted = frame;
  let renders = 0;
  route.submit(frame, page, { visible: () => !blocked, render(p) {
    expect(p).toBe(now);
    renders++;
    if (trial === 'hidden') blocked = true;
    return p;
  } });
  expect(renders).toBe(1);
  if (trial === 'hidden') {
    blocked = false;
    expect(submitted.current(file, now)).toBe(false);
    expect(plan()).toBeNull();
  } else {
    const press = finger(), pt = centre(page, 'card:0'), card = hit(page, pt)!;
    expect(c.pressed(pt)).toBe(true);
    margin.down(press, pt);
    expect(route.down(press, pt)).toBeUndefined();
    expect(tabletTouch(c, press, page, frame, pt)).toBeNull();
    expect(c.handRest(card)).toBe(true);
    taps.begin({ pointer: press.pointerId, id: card.id, screen: c.screen().id + '/' + c.screen().moment,
      ...pt, along: (pt.x - card.drawn.x) / card.drawn.width });
    rest = { pointer: press.pointerId, id: card.id, enabled: true };
    expect(frame.current(file, page)).toBe(true);
    if (trial === 'held') {
      const keys = new KeySteer();
      margin.keyDown('F13');
      keys.press('F13', c.bindings());
      expect(keyIntent('F13', 'hand', false, c.bindings())).toBeNull();
      expect(frame.current(file, page)).toBe(false);
      expect(plan()).toBeNull();
      keys.release('F13');
      margin.keyUp('F13');
    } else {
      const held = taps.waiting(press.pointerId)!;
      taps.begin({ ...held });
      expect(frame.current(file, page)).toBe(false);
      expect(plan()).toBeNull();
      losses++;
      expect(frame.current(file, page)).toBe(false);
    }
    expect(taps.waits(press.pointerId)).toBe(true);
    expect(c.replay()!.inputs.filter(i => i.type === 'pick')).toHaveLength(0);
  }
  expect(c.handSubmittedPair()).toBe(true);
  expect(c.ui().lessonsSeen?.filter(k => pair.includes(k))).toEqual([]);
}

it('A prepared but unsubmitted first pair cannot authorize the refill', () => { adverse('unsubmitted'); });
it('A margin hidden during render cannot authorize another picture', () => { adverse('hidden'); });
it('An active unbound key retires the margin without taking its tap', () => { adverse('held'); });
it('An equal replacement tap is not the observed contact', () => { adverse('replaced'); });

it('A cancelled pick cannot be repaired by a new hover', () => { exercise('drag', 'cancel'); });
it('An off lift without a drag cannot be repaired by a new hover', () => { exercise('drag', 'missing'); });
it('An off lift at a different free point cannot be repaired by a hover', () => { exercise('drag', 'displaced'); });
it('A foreign lift breaks the observed pick before the true lift', () => { exercise('both', 'foreign'); });
it('A button chord during a drag disqualifies the later clean move', () => { exercise('both', 'chord'); });
it('A new unbound key held across the refill blocks the passive pair', () => { exercise('both', 'key'); });
it('A reset between release and touch drops the mouse proof', () => { exercise('drag', 'reset'); });
it('A changed surface loss count before touch drops the mouse proof', () => { exercise('drag', 'loss'); });
it('An expired rest frame at lift cannot be repaired by hit refresh', () => { exercise('drag', 'stale'); });
it('A visible dim control is not free space even after a new hover', () => { exercise('drag', 'dim'); });
it('Small held movements inside the card leave the refill stable and unspent until confirmed', () => { exercise('both', 'glide'); });
it('Two held moves over free space retain both lessons after the matching lift', () => { exercise('both', 'twoFree'); });
it('Moves inside the card followed by an off lift without a free move do not count', () => { exercise('both', 'insideLift'); });
it('Crossing a dim control on the way off breaks continuity', () => { exercise('both', 'crossDim'); });
it('Crossing another enabled card on the way off breaks continuity', () => { exercise('both', 'crossCard'); });
it('Returning to the original card after free space cannot renew the pick', () => { exercise('both', 'return'); });
