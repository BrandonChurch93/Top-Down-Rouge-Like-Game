// O2673: compare two real owners on the same earned iPad deals. Model the
// ready kit and synchronous display, not DOM events, pixels or GPU residency.
// The first hand is earned idle; the second by steering to actual gems.
import { beforeAll, expect, it } from 'vitest';
import { createCore, releaseHand } from '../../src/app/core';
import { formsOf } from '../../src/app/forms';
import { handPressKey } from '../../src/app/hand-baton';
import { filigree } from '../../src/app/hand-filigree';
import { marginalia } from '../../src/app/hand-marginalia';
import type { HandFrame } from '../../src/app/hand-submit';
import { tabletRoute, tabletTouch } from '../../src/app/hand-terrace';
import { Focus, takeIntent } from '../../src/app/inputs/intents';
import { keyIntent } from '../../src/app/inputs/keyboard';
import { TapWatch } from '../../src/app/inputs/tap';
import { playerStick } from '../../src/app/inputs/touch';
import { underBanner } from '../../src/app/leave-banner';
import { LiftChoice } from '../../src/app/lift-choice';
import { overRide, withPaintings } from '../../src/app/title-art';
import { settingNumber } from '../../src/data/index';
import { SKIP_FLOOR_XP } from '../../src/sim/cards/index';
import { toolTold } from '../../src/sim/cards/told';
import { captureHandFaces } from '../../src/ui/binders/g2/hand-face';
import type { Line } from '../../src/ui/card-lines';
import { itemAddress } from '../../src/ui/item-art';
import { pinnedRect } from '../../src/ui/window-rule';
import { xpNeed } from '../../src/sim/cards/xp';
import { STEER_GRID } from '../../src/sim/contract/inputs';
import { iconWidth } from '../../src/ui/beside';
import { firstHandLesson, handRoomPct } from '../../src/ui/binders/first-hand-lesson';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { CARD_TOOLS, FIRST_CARD, HAND_MOMENTS, platesOf } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { compose, type Composed, type ComposeOptions, type Item } from '../../src/ui/compose';
import { HAND_STANDARD } from '../../src/ui/flow';
import { COMMITTED, COMMITTED_FAULTS, wellOf } from '../../src/ui/kit-register';
import { loadedLayout, loadLayout, type LayoutFile } from '../../src/ui/layouts';
import type { Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, SEED, windowOf } from './helpers';

const family = 'ipad', pair = [FIRST_CARD, CARD_TOOLS], forms = formsOf();
const clean = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/g, ' ').trim();
const inside = (a: Rect, b: Rect) => a.width > 0 && a.height > 0 && a.x >= b.x && a.y >= b.y
  && a.x + a.width <= b.x + b.width && a.y + a.height <= b.y + b.height;
const overlaps = (a: Rect, b: Rect) => a.x < b.x + b.width && b.x < a.x + a.width
  && a.y < b.y + b.height && b.y < a.y + a.height;
type Input = ReturnType<Parameters<typeof filigree>[1]['command']>;
type Shot = { source: LayoutFile; laid: LayoutFile; page: Composed; frame: HandFrame | null;
  key: string; host: string };
type Point = { x: number; y: number };
const hit = (page: Composed, p: Point) => [...page.controls].reverse().find(t => t.enabled && !t.unseen
  && p.x >= t.hit.x && p.x < t.hit.x + t.hit.width && p.y >= t.hit.y && p.y < t.hit.y + t.hit.height) ?? null;
function centre(page: Composed, id: string) {
  const t = page.controls.find(v => v.id === id && v.enabled && !v.unseen)!;
  const p = { x: t.hit.x + t.hit.width / 2, y: t.hit.y + t.hit.height / 2 };
  expect(hit(page, p)).toBe(t);
  return p;
}

beforeAll(async () => {
  expect(COMMITTED_FAULTS).toEqual([]);
  for (const pct of [125, 100]) {
    await loadLayout('title', 'first_ride', family, pct);
    await forms.hold(family, pct);
    expect(forms.state(family, pct)).toBe('held');
    for (const size of [pct, handRoomPct()]) for (const m of Object.values(HAND_MOMENTS)) {
      const file = loadedLayout('teach_captions', m, family, size);
      expect(file).not.toBeNull();
      expect(forms.get('teach_captions', m, family, size)).toBe(file);
    }
  }
});

// Measure the submitted items, not only the plan or receipt. A later painted
// object can hide a correctly placed label. Ignore transparent layout boxes.
function covers(i: Item, r: Rect) {
  if (!(i.alpha > 0)) return false;
  if (i.kind === 'text') {
    if (!i.icon && !(i.color.alpha > 0 && i.sizePx > 0 && i.text.trim())) return false;
  } else if (!i.piece && !i.art && !i.wash && !i.glow && !(i.fill?.alpha || i.stroke?.alpha)) return false;
  const b = i.rect, c = i.clip ?? b;
  const right = Math.min(r.x + r.width, b.x + b.width, c.x + c.width);
  const bottom = Math.min(r.y + r.height, b.y + b.height, c.y + c.height);
  return right - Math.max(r.x, b.x, c.x) > Number.EPSILON * right
    && bottom - Math.max(r.y, b.y, c.y) > Number.EPSILON * bottom;
}
function inspect(s: Shot, safe: Rect) {
  const { items, controls } = s.page;
  const plates = items.flatMap(i => i.kind === 'rect' && i.piece?.part === 'plate.lesson'
    && i.alpha > 0 && inside(i.rect, safe) && (!i.clip || inside(i.rect, i.clip)) ? [i.rect] : []);
  const taken = controls.flatMap(c => [c.drawn, ...c.over.map(i => i.rect)]);
  const collisions = plates.filter((r, n) => taken.some(a => overlaps(a, r))
    || plates.slice(n + 1).some(a => overlaps(a, r)));
  const visible = pair.flatMap(key => items.flatMap((i, n) => i.kind === 'text' && i.alpha > 0
    && i.color.alpha > 0 && i.sizePx > 0 && clean(i.text) === clean(words(key))
    && inside(i.rect, safe) && (!i.clip || inside(i.rect, i.clip))
    && plates.filter(r => inside(i.rect, r)).length === 1
    && !items.slice(n + 1).some(v => covers(v, i.rect)) ? [key] : []));
  const named = platesOf(s.laid.elements).flatMap(p => p.lines.flatMap(l =>
    l.text_key && pair.includes(l.text_key) ? [l.text_key] : []));
  const printed = pair.flatMap(key => items.flatMap(i => i.kind === 'text' && i.alpha > 0
    && i.color.alpha > 0 && clean(i.text) === clean(words(key)) ? [key] : []));
  return { visible, named, printed, plates, collisions };
}

function exercise(pct: 125 | 100, device: 'keys' | 'touch') {
  return timedExercise(pct, device);
}
type Pace = 'held' | 'cancel' | 'outside' | 'unsubmitted' | 'faces';
function timedExercise(pct: 125 | 100, device: 'keys' | 'touch', pace?: Pace) {
  const keys = device === 'keys', code = 'Enter';
  const core = createCore({ seed: SEED, window: windowOf(family), handMoment: true, resultsRise: true,
    forms(f, n, now) { if (now) void forms.hold(f, n, true); return forms.state(f, n); } });
  core.setTextSize(pct);
  const lay = core.layout(), focus = new Focus(), lifts = new LiftChoice(), taps = new TapWatch();
  const stick = playerStick(k => core.store.setting(k));
  stick.fit(lay.scale * core.window().deviceScale);
  let current: Shot | undefined, shown: Shot | undefined;
  let keysThere = false, fingerLast = false, pointer = 0;
  let rest: Input['rest'] = null, touch: Input['touch'] = null;
  const finger = () => ({ pointerId: ++pointer, pointerType: 'touch', isPrimary: true });
  // The extra cases start from the same keyboard ride. A mouse location
  // outlives its cancelled pick; returning to keys does not erase it.
  let byMouse = false, mouseAt: Point | null = null;
  let pending: { pointer: number; id: string; deal: string; along: number } | null = null;
  // No controller, mouse, answering prompt, dragging pointer or simultaneous thumbs.
  const command = (): Input => ({ lastDevice: keysThere ? 'keys' : 'pointer', fingerLast, touch, rest,
    ...(byMouse ? { lastDevice: 'pointer' as const } : {}),
    taps, mixed: keysThere });
  const live = () => ({ input: command(), page: current?.page ?? null, frame: current?.frame ?? null, stale: false });
  const route = tabletRoute(core, live), surface = {};
  const margin = marginalia(core, () => ({ ...live(), keysThere, surface, losses: 0, mouseAt: null,
    ...(mouseAt ? { mouseAt } : {}),
    blocked: stick.pointer !== null, pick: pending }));
  const cut = (id: string) => !!COMMITTED.parts[id];
  const options: Omit<ComposeOptions, 'overScene'> = { words, nameOf, scroll: {}, cut, shut: core.shut,
    deviceScale: core.window().deviceScale, well: (id, r) => wellOf(COMMITTED, id, r),
    iconWidth: (id, h) => iconWidth(COMMITTED, id, h) };
  const seen = () => (core.ui().lessonsSeen ?? []).filter(k => pair.includes(k));
  const picks = () => core.replay()!.inputs.flatMap(i => i.type === 'pick' ? [i.position] : []);
  const hand = () => {
    const h = core.state()?.run.overlay;
    return h?.kind === 'hand' ? h : null;
  };

  // game.refresh: an attached keyboard is mixed even with no pending lift.
  // Offer both selectors in order; a declined seal returns to the untouched file.
  function refresh(): Shot {
    const screen = core.screen(), state = core.state(), facts = core.ui(), view = core.view(), flashing = core.flashing();
    expect(core.layout()).toBe(lay);
    expect(forms.state(family, pct)).toBe('held');
    expect([core.fixed(), core.banner(), core.asking(), core.review, core.fading()]).toEqual([false, null, false, null, null]);
    const get = (id: string, m: string) => forms.get(id, m, family, pct);
    const sibling = (m: string) => get(screen.id, m);
    const file = sibling(screen.moment!);
    if (!file || file !== loadedLayout(screen.id, screen.moment!, family, pct)) throw new Error('No held ' + screen.id);
    const room = roomUnderBanner(screen.id, file, screen.moment, core.banner(), sibling);
    const normal = bound(screen.id, room.file, state, facts, !core.fixed(), room.sibling, view, flashing);
    const dressed = underBanner(screen.id, core.saveStands(), normal, get)!;
    const ordinary = state ? overRide(dressed) : withPaintings(dressed, cut);
    const keyOf = (host: LayoutFile) => JSON.stringify([screen, false, lay, pct, options.scroll, core.saveStands(),
      host === file ? 0 : host.elements]);
    const opts = { ...options, overScene: state !== null };
    const make = (f: LayoutFile) => compose(f, lay, opts);
    const draw = { core, room, state, facts, view, flashing, command, page: current?.page ?? null, frame: current?.frame ?? null };
    const onHand = screen.id === HAND_STANDARD.id;
    const choice = onHand ? filigree(ordinary, draw, keyOf, opts) : null;
    const mixed = !choice?.fitted && onHand && command().mixed ? margin.liveChoice(ordinary, draw, keyOf, make) : null;
    const plan = choice?.fitted ?? mixed?.plan ?? null;
    let host = choice?.fitted ? 'tablet' : plan ? 'margin' : 'ordinary';
    let laid = plan?.laid ?? mixed?.ordinary ?? choice?.ordinary ?? ordinary;
    let key = plan?.key ?? keyOf(laid);
    const seal = plan?.seal ?? (onHand ? core.prepareHand(room.file, laid) : null);
    if (current && current.key === key && (seal ? current.frame?.current(room.file, current.page) : !current.frame))
      return current;
    let page = make(laid), frame = seal?.(page) ?? null;
    if (plan && !frame) {
      laid = ordinary; key = keyOf(laid); host = 'seal fallback';
      const fallback = core.prepareHand(room.file, laid);
      page = make(laid); frame = fallback?.(page) ?? null;
    }
    current = { source: room.file, laid, key, frame, page, host };
    return current;
  }
  function present() {
    const s = refresh(), rendered: Composed[] = [];
    focus.sees(core.screen());
    if (keysThere) focus.on(core.screen(), s.page.controls);
    let before = false, after = false;
    // A hit refresh may replace current without presenting a different page.
    const moment = core.screen().moment;
    const available = () => (after ? shown === s && rendered[0] === s.page : current === s)
      && core.screen().moment === moment && core.layout() === lay && forms.state(family, pct) === 'held'
      && !core.halted() && !core.holding() && !core.asking() && !core.fading() && !core.fixed()
      && !core.banner() && !core.ui().controllerLost && core.screen().id === s.source.screen_id;
    const display = {
      visible() {
        const ok = available() && (!rendered.length || shown === s);
        if (rendered.length) after = ok; else before = ok;
        return ok;
      },
      render(page: Composed) { rendered.push(page); shown = s; return page; },
    };
    if (s.frame) {
      expect(s.frame.current(s.source, s.page)).toBe(true);
      route.submit(s.frame, s.page, display);
      expect([before, after]).toEqual([true, true]);
    } else {
      // A normal page without a receipt is still drawn, never credited by us.
      expect(available()).toBe(true);
      display.render(s.page);
      route.leave();
    }
    expect(available()).toBe(true);
    expect(rendered).toHaveLength(1);
    expect(rendered[0]).toBe(s.page);
    expect(shown).toBe(s);
    return s;
  }
  function keyDown(ground: 'page' | 'hand') {
    margin.keyDown(code);
    expect(core.pressed()).toBe(true);
    core.setRideDevice('keys');
    if (!keysThere) { keysThere = true; core.setAttached({ keyboard: true }); }
    const intent = keyIntent(code, ground, false, core.bindings());
    if (intent?.kind !== 'confirm') throw new Error('Enter not mapped to confirm');
    return intent;
  }
  const title = present(), ride = 'menu.title.ride';
  if (keys) {
    const intent = keyDown('page'), controls = refresh().page.controls;
    expect(focus.on(core.screen(), controls)).toBe(ride);
    expect(takeIntent(core, focus, controls, intent)).not.toBe('none');
    margin.keyUp(code);
  } else {
    const at = centre(title.page, ride), e = finger();
    margin.down(e, at);
    expect(core.pressed(at)).toBe(true);
    expect(route.down(e, at)).toBeUndefined();
    core.setRideDevice('touch');
    fingerLast = true;
    touch = tabletTouch(core, e, title.page, title.frame, at);
    expect(touch).not.toBeNull();
    expect(hit(refresh().page, at)?.id).toBe(ride);
    focus.press(core.screen(), ride);
    core.act(ride);
    margin.up(e, true);
  }
  const state = core.state()!;
  const limit = handLimit();
  function advance(done: () => boolean, collect = false) {
    for (let n = 0; n < limit && !done() && !state.run.end; n++) {
      if (collect && !state.run.overlay && !state.run.pause) {
        let best = Infinity, x = 0, y = 0;
        for (const gem of state.field.gems) {
          const dx = gem.pos.x - state.rider.pos.x, dy = gem.pos.y - state.rider.pos.y, d = Math.hypot(dx, dy);
          if (d && d < best) { best = d; x = dx / d; y = dy / d; }
        }
        core.steer(Math.round(x * STEER_GRID) + 0, Math.round(y * STEER_GRID) + 0);
      }
      if (!core.step()) break;
    }
    if (collect) core.steer(0, 0);
    expect(done(), 'bounded normal play from ' + device + ' at ' + pct + ', tick ' + state.clock.tick).toBe(true);
  }
  function settle(no: number) {
    advance(() => hand()?.handNo === no && !state.run.frozen && state.run.gateTick >= hand()!.inputFrom
      && core.ui().handMoment?.name === 'rest');
    expect(core.screen()).toMatchObject(HAND_STANDARD);
    expect([lay.family, core.store.textSizePct(), core.ui().lesson?.device, command().mixed, core.ui().handMode,
      hand()!.op, hand()!.cards.length, state.xp.handsShown, state.xp.level, state.xp.handQueue.length])
      .toEqual([family, pct, device, keys, 'pick', 1, 3, no, no + 1, 0]);
  }
  function focused() {
    const controls = refresh().page.controls, id = focus.peek(core.screen(), controls);
    const on = controls.find(c => c.id === id && !c.unseen && c.enabled)!;
    expect(on.id).toBe('card:0');
    core.handFocus(on);
    expect(core.ui().handFocus).toMatchObject({ card: 0 });
    expect(state.run.gateTick).toBeGreaterThanOrEqual(hand()!.inputFrom);
    return on.id;
  }
  function choose(s: Shot) {
    const before = picks(), id = 'card:0';
    if (keys) {
      const deal = () => handPressKey(core.screen(), state.run.overlay);
      keyDown('hand');
      lifts.press(code, focused(), deal());
      expect(lifts.holds(code)).toBe(true);
      expect(picks()).toEqual(before);
      margin.keyUp(code);
      refresh();
      expect(lifts.lift(code, deal())).toBe(id);
      expect(core.pressed()).toBe(true);
      expect(focused()).toBe(id);
      lifts.clear();
      focus.press(core.screen(), id);
      expect(core.act(id)).toBe('input');
    } else {
      const at = centre(s.page, id), e = finger(), p = e.pointerId;
      margin.down(e, at);
      expect(core.pressed(at)).toBe(true);
      const gate = route.down(e, at);
      if (gate === null) throw new Error('Rejected touch on card');
      core.setRideDevice('touch');
      if (!gate) touch = tabletTouch(core, e, s.page, s.frame, at);
      const row = hit(refresh().page, at)!;
      expect(row.id).toBe(id);
      const landing = gate?.(e, at, row);
      if (gate) expect(landing).toBeTruthy();
      expect(core.handRest(row)).toBe(true);
      if (landing) touch = landing.touch;
      const screen = core.screen();
      taps.begin({ pointer: p, id, screen: screen.id + '/' + screen.moment, ...at,
        along: (at.x - row.drawn.x) / row.drawn.width });
      const held = { pointer: p, id, enabled: row.enabled };
      rest = held;
      expect(picks()).toEqual(before);
      margin.up(e, true);
      expect(taps.stays(p, at.x, at.y, (x, y) => stick.rests(x, y))).toBe(true);
      rest = null;
      const up = releaseHand(core, taps, held, p, true, 0, q => {
        const on = hit(refresh().page, q);
        return on && landing && !landing.allow(e, on) ? null : on;
      }, at);
      expect(up?.id).toBe(id);
      focus.press(core.screen(), id);
      expect(core.act(id, up!.along)).toBe('input');
    }
    advance(() => !hand());
    expect(picks()).toEqual([...before, 0]);
  }
  function read(no: number, expected: string[]) {
    const before = seen(), charges = { ...state.charges }, prior = picks();
    if (keys) {
      // Establish the actual ring on the submitted page before the next
      // focus report; never assign a desired card to the focus object.
      present();
      focused();
    }
    const s = present(), ink = inspect(s, lay.safe);
    const due = firstHandLesson(state, core.ui());
    const evidence = { pct, device, mixed: command().mixed, host: s.host, tick: state.clock.tick,
      hand: hand()!.handNo, op: hand()!.op, cards: hand()!.cards.map(c => c.item), charges, due,
      frame: !!s.frame, pair: core.handSubmittedPair(), ...ink, seen: seen(), picks: picks() };
    console.log('Tablet earned', JSON.stringify(evidence));
    expect([seen(), picks(), state.charges]).toEqual([before, prior, charges]);
    expect(s.host).not.toBe('seal fallback');
    for (const id of ['card:0', 'card:1', 'card:2']) centre(s.page, id);
    expect(s.page.controls.filter(c => !c.unseen && c.id.startsWith('run.card.tool_'))).toHaveLength(4);
    expect(ink.collisions, 'plate vs controls, tags or another plate').toEqual([]);
    if (no === 1) {
      expect(due).toEqual({ moment: HAND_MOMENTS.first, keys: pair });
      expect(s.host).toBe(keys ? 'ordinary' : 'tablet');
      expect(s.frame).not.toBeNull();
      expect(core.handSubmittedPair()).toBe(!keys);
      expect([ink.named, ink.printed, ink.visible]).toEqual([expected, expected, expected]);
    } else {
      expect(due).toEqual(keys ? { moment: HAND_MOMENTS.second, keys: [CARD_TOOLS] } : null);
      // Independent failures distinguish absent geometry from failed
      // submission. Still close this very hand to check account credit.
      expect.soft(ink.visible, 'H2 complete unobscured instructions on their plates').toEqual(expected);
      expect.soft(ink.printed, 'H2 exact instruction count').toEqual(expected);
      if (keys) expect.soft(s.frame, 'H2 needs a real receipt while charges are due').not.toBeNull();
    }
    return s;
  }

  settle(1);
  expect([seen(), picks(), hand()!.cards[0]!.item]).toEqual([[], [], 'knight_lance']);
  const original = { ...state.charges }, first = keys ? [FIRST_CARD] : pair;
  choose(read(1, first));
  expect([seen(), state.charges, state.xp.handQueue, state.xp.level]).toEqual([first, original, [], 2]);
  expect(state.build.weapons.map(w => w.item)).toContain('knight_lance');
  route.leave();
  current = shown = undefined;
  const tick = state.clock.tick, xp = state.xp.current, need = xpNeed(state.xp.level);
  expect(xp).toBeLessThan(need);
  advance(() => !!hand(), true);
  settle(2);
  expect(state.clock.tick).toBeGreaterThan(tick);
  expect(core.replay()!.inputs.some(i => i.type === 'steer' && (i.x || i.y))).toBe(true);
  expect([hand()!.cost, hand()!.level, seen(), picks()]).toEqual([need, 3, first, [0]]);
  const next = { ...state.charges };
  if (pace === 'faces') {
    const offers = captureHandFaces(state), gear = structuredClone(state.build);
    expect(offers.map(o => o.card.item).sort()).toEqual(['censer', 'iron_bulwark', 'longbow']);
    const bow = offers.findIndex(o => o.card.item === 'longbow'), id = 'card:' + bow;
    const fresh = words('run.card.badge_new'), say = (l: Line) => words(l.key, l.vars);
    expect([fresh, words('run.card.rank_new')]).toEqual(['New', 'New']);
    expect(say(offers[bow]!.mount!.name)).toBe('Frost Breath');
    const tools = ['reroll', 'hold', 'banish', 'skip'] as const;
    const geometry = (s: Shot) => s.page.controls.filter(c => /^(card:|run\.card\.tool_)/.test(c.id))
      .map(c => [c.id, c.name, c.drawn, c.hit, c.enabled, c.unseen]);
    const start = read(2, []), targets = structuredClone(geometry(start));
    expect(targets).toHaveLength(7);

    function check(s: Shot, phase: string, reading = false) {
      const { items, controls } = s.page, safe = lay.safe, h = hand()!;
      expect(shown).toBe(s);
      expect(geometry(s)).toEqual(targets);
      expect([h.handNo, h.op, h.cards, state.build, state.charges, picks()]).toEqual([2, 1, offers.map(o => o.card), gear, original, [0]]);
      expect([core.ui().handDetail ?? null, firstHandLesson(state, core.ui()), seen(), core.handSubmittedPair()])
        .toEqual([reading ? { card: bow } : null, null, pair, false]);
      expect(inspect(s, safe)).toEqual({ named: [], printed: [], visible: [], plates: [], collisions: [] });
      const paint = items.filter((i): i is Exclude<Item, { kind: 'text' }> => i.kind !== 'text' && i.alpha > 0);
      const ink = items.filter((i): i is Extract<Item, { kind: 'text' }> =>
        i.kind === 'text' && i.alpha > 0 && i.sizePx > 0 && i.color.alpha > 0 && !!clean(i.text));
      const text = (t: typeof ink[number]) => clean((t.told ?? [t.text]).join(' '));
      const clear = (i: Item) => inside(i.rect, safe) && (!i.clip || inside(i.rect, i.clip)) && !i.fade && !i.ends;
      const visible = (t: typeof ink[number]) => clear(t) && text(t) === clean(t.text)
        && !items.slice(items.indexOf(t) + 1).some(i => covers(i, t.rect));
      const parts = (part: string) => paint.filter(i => i.piece?.part === part);
      const frames = paint.filter(i => /^card\.frame\.(default|gold)$/.test(i.piece?.part ?? ''));
      expect(frames).toHaveLength(reading ? 4 : 3);
      const sheet = reading ? frames[3]! : null, cut = sheet ? items.indexOf(sheet) : items.length;
      if (sheet) expect(clear(sheet) && sheet.alpha === 1).toBe(true);
      const accounted = new Set<Item>();
      const art = (r: Rect) => paint.flatMap(i => i.art && clear(i) && inside(i.rect, r) ? [i.art.address] : []).sort();
      const pips = (r: Rect) => parts('pips').filter(i => clear(i) && inside(i.rect, r));
      const filled = (r: Rect) => pips(r).filter(i => i.piece!.state?.includes('filled')).length;
      for (const [n, o] of offers.entries()) {
        const item = o.card.item!, key = 'card:' + n, row = controls.find(c => c.id === key)!;
        const r = row.drawn, detail = reading && bow === n, where = phase + ' ' + item;
        expect(o.card).toMatchObject({ kind: 'weapon', rank: 1, isNew: true, held: false });
        expect(row).toMatchObject({ name: 'card ' + item, enabled: true, unseen: false });
        centre(s.page, key);
        expect(inside(r, safe) && inside(row.hit, safe)).toBe(true);
        expect(frames.slice(0, 3).filter(clear).map(i => i.rect)).toContainEqual(r);
        const area = [r, ...row.over.filter(i => i.alpha > 0).map(i => i.rect)];
        if (sheet) expect(area.every(b => detail ? inside(b, sheet.rect) : !overlaps(b, sheet.rect)), where).toBe(true);
        // Count ink by owner, not page total. Only a proven later sheet
        // may hide the original row, including its overhanging ribbons.
        const base = ink.filter(t => items.indexOf(t) < cut && (inside(t.rect, r) || row.over.includes(t)));
        const face = detail ? ink.filter(t => items.indexOf(t) > cut && inside(t.rect, sheet!.rect)) : base;
        for (const t of new Set([...base, ...face])) if (text(t) === fresh) {
          expect(accounted.has(t)).toBe(false);
          accounted.add(t);
        }
        const labels = face.filter(t => text(t) === fresh);
        expect.soft(labels.length, where + ' New').toBe(1);
        expect.soft(face.every(visible), where + ' complete and uncovered').toBe(true);
        const m = o.mount;
        const restCopy = [nameOf(item), say(o.element!), ...o.body.map(say), say(o.partner!),
          ...(detail ? (m ? [say(m.stageWord), say(m.name), say(m.benefit)] : [])
            : [words(o.kindKey), ...o.badges.filter(k => k !== 'run.card.badge_new').map(k => words(k)), ...(m ? [say(m.gains)] : [])])];
        expect.soft(face.filter(t => text(t) !== fresh).map(text).sort(), where).toEqual(restCopy.map(clean).sort());
        if (!detail) {
          const host = s.laid.elements.find(e => e.name === row.name && !e.hidden)!;
          const badge = host.children!.filter(e => !e.hidden && e.text_key === 'run.card.badge_new' && e.part);
          expect(badge).toHaveLength(1);
          const [x, y, width, height] = badge[0]!.box!, k = lay.pxPerUnit;
          expect(labels.filter(t => row.over.includes(t) && t.rect.y < r.y).map(t => t.rect)).toEqual([
            { x: r.x + x * k, y: r.y + y * k, width: width * k, height: height * k }]);
          const tags = paint.filter(i => row.over.includes(i) && clear(i) &&
            (i.piece?.part === 'ribbon.card' || i.piece?.part === 'pill.dark.plain'));
          for (const k of [o.kindKey, ...o.badges]) expect(face.filter(t => text(t) === clean(words(k))
            && row.over.includes(t) && tags.some(b => items.indexOf(b) < items.indexOf(t) && inside(t.rect, b.rect))), where + k).toHaveLength(1);
          expect(art(r)).toEqual([item, ...o.partners].map(itemAddress).sort());
          expect([pips(r).length, filled(r)]).toEqual([5, 1]);
        }
      }
      expect(ink.filter(t => (text(t) === fresh || clean(t.text) === fresh) && !accounted.has(t))).toEqual([]);
      const slots = parts('slot.hud').filter(clear);
      expect(slots).toHaveLength(12);
      const places = s.source.elements.filter(e => /^(weapon|relic) slot \d+$/.test(e.name));
      expect(places).toHaveLength(12);
      for (const e of places) {
        const [x, y, width, height] = e.box!, r = pinnedRect(lay, { x, y, width, height }, 'top_left');
        const worn = (e.name.startsWith('weapon') ? gear.weapons : gear.relics)[Number(e.name.split(' ').pop()) - 1];
        expect(slots.map(i => i.rect)).toContainEqual(r);
        expect([art(r), filled(r)]).toEqual([worn ? [itemAddress(worn.item)] : [], worn?.rank ?? 0]);
        if (sheet) expect(overlaps(r, sheet.rect)).toBe(false);
      }
      const ready = toolTold(state, h);
      expect([parts('badge.count').length, parts('badge.count.wide').length]).toEqual([3, 1]);
      for (const tool of tools) {
        const c = controls.find(v => v.id === 'run.card.tool_' + tool)!;
        expect([c.enabled, c.unseen, inside(c.hit, safe), inside(c.drawn, safe)]).toEqual([ready[tool] === 'ready', false, true, true]);
        const marks = parts(tool === 'skip' ? 'badge.count.wide' : 'badge.count').filter(i => clear(i) && overlaps(c.drawn, i.rect));
        expect(marks).toHaveLength(1);
        const label = tool === 'skip' ? words('run.card.tool_skip_xp',
          { xp: Math.max(SKIP_FLOOR_XP, Math.floor(h.cost * settingNumber('skip_xp_share'))) }) : String(next[tool]);
        expect(ink.filter(t => inside(t.rect, marks[0]!.rect) && visible(t)).map(text)).toEqual([clean(label)]);
      }
    }

    check(start, 'neutral');
    const at = centre(start.page, id), e = finger(), p = e.pointerId;
    margin.down(e, at);
    expect(core.pressed(at)).toBe(true);
    const gate = route.down(e, at);
    if (gate === null) throw new Error('Rejected Longbow');
    core.setRideDevice('touch');
    if (!gate) touch = tabletTouch(core, e, start.page, start.frame, at);
    const row = hit(refresh().page, at)!;
    expect(row.id).toBe(id);
    const landing = gate?.(e, at, row);
    if (gate) expect(landing).toBeTruthy();
    expect(core.handRest(row)).toBe(true);
    if (landing) touch = landing.touch;
    const screen = core.screen(), delay = settingNumber('level_up_long_press_s');
    taps.begin({ pointer: p, id, screen: screen.id + '/' + screen.moment, ...at,
      along: (at.x - row.drawn.x) / row.drawn.width });
    const held = { pointer: p, id, enabled: row.enabled };
    rest = held;
    core.handRested(delay / 2);
    check(present(), 'down');
    core.handRested(delay);
    check(present(), 'held', true);
    margin.up(e, true);
    expect(taps.stays(p, at.x, at.y, (x, y) => stick.rests(x, y))).toBe(true);
    rest = null;
    expect(releaseHand(core, taps, held, p, true, delay, q => {
      const on = hit(refresh().page, q);
      return on && landing && !landing.allow(e, on) ? null : on;
    }, at)).toBeNull();
    expect(taps.waits(p)).toBe(false);
    const released = present();
    check(released, 'released');
    choose(released);
    expect(state.build.weapons.map(w => w.item)).toContain(offers[0]!.card.item);
    expect([seen(), state.charges, picks()]).toEqual([pair, next, [0, 0]]);
    return;
  }
  if (pace) {
    // No earlier H2 display. In particular, never use read(2) here:
    // it presents before and after focus and can mask a dropped frame.
    expect(keys).toBe(true);
    expect(shown).toBeUndefined();
    const deal = () => handPressKey(core.screen(), state.run.overlay);
    const start = deal(), cards = hand()!.cards.map(c => c.item);
    const due = { moment: HAND_MOMENTS.second, keys: [CARD_TOOLS] };
    const unchanged = () => {
      expect(deal()).toBe(start);
      expect(hand()!.cards.map(c => c.item)).toEqual(cards);
      expect([seen(), picks(), state.charges, firstHandLesson(state, core.ui()), core.handSubmittedPair()])
        .toEqual([[FIRST_CARD], [0], next, due, false]);
    };
    unchanged();
    const before = refresh(), id = 'card:0';
    const target = (s: Shot) => s.page.controls.map(c => [c.id, c.name, c.enabled, c.unseen, c.hit, c.drawn]);
    const originalTargets = target(before);
    // Same choice and coordinates across observer and focus refreshes.
    const check = (s: Shot) => {
      expect(target(s)).toEqual(originalTargets);
      expect(s.host).not.toBe('seal fallback');
      return centre(s.page, id);
    };
    const at = check(before);
    if (pace === 'cancel' || pace === 'outside') {
      const e = { pointerId: ++pointer, isPrimary: true, pointerType: 'mouse',
        type: 'pointerdown', button: 0, buttons: 1 };
      // The window capture listener observes a down outside the canvas
      // with null position. It never delivers that down to the game.
      const observed = margin.down(e, pace === 'outside' ? null : at);
      expect(margin.noOtherPointer()).toBe(false);
      if (pace === 'cancel') {
        expect(core.pressed()).toBe(true);
        expect(route.down(e, at)).toBeUndefined();
        byMouse = true;
        core.setRideDevice('touch');
        mouseAt = at;
        const page = refresh();
        check(page);
        const row = hit(page.page, at)!;
        expect(row.id).toBe(id);
        core.handFocus(row);
        expect(core.ui().handFocus).toMatchObject({ card: 0 });
        expect(state.run.gateTick).toBeGreaterThanOrEqual(hand()!.inputFrom);
        pending = { pointer: e.pointerId, id: row.id, deal: deal(), along: (at.x - row.drawn.x) / row.drawn.width };
        observed?.(pending);
      }
      // Window pointercancel retires the pick *after* the observer sees it.
      // Never call the pointerup-only miss witness, nor manufacture a lift.
      expect(margin.up({ ...e, type: 'pointercancel', button: -1, buttons: 0 }, false)).toBeUndefined();
      pending = null;
      expect(margin.noOtherPointer()).toBe(true);
      unchanged();
      // Isolate the cancelled observer from keys.size: a real key whose
      // intent is null, and its up, precede the sole display opportunity.
      const shift = 'ShiftLeft';
      margin.keyDown(shift);
      expect(core.pressed()).toBe(true);
      byMouse = false;
      core.setRideDevice('keys');
      expect(keyIntent(shift, 'hand', true, core.bindings())).toBeNull();
      margin.keyUp(shift);
      expect([command().lastDevice, core.ui().lesson?.device, command().mixed]).toEqual(['keys', 'keys', true]);
      expect(focused()).toBe(id);
    }
    const press = () => {
      keyDown('hand');
      lifts.press(code, focused(), deal());
      expect(lifts.holds(code)).toBe(true);
      unchanged();
    };
    if (pace === 'held') press();
    expect(shown).toBeUndefined();
    const s = pace === 'unsubmitted' ? refresh() : present();
    check(s);
    unchanged();
    if (pace === 'unsubmitted') {
      // Keying, sealing and all lift refreshes are not visible submissions.
      expect(shown).toBeUndefined();
      expect.soft(s.frame).not.toBeNull();
    } else {
      expect(shown).toBe(s);
      const evidence = inspect(s, lay.safe);
      console.log('Tablet sole display', JSON.stringify({ pace, pct, cards, host: s.host,
        held: lifts.holds(code), frame: !!s.frame, ...evidence }));
      expect(lifts.holds(code)).toBe(pace === 'held');
      expect.soft(evidence.collisions).toEqual([]);
      expect.soft([evidence.named, evidence.printed, evidence.visible])
        .toEqual([[CARD_TOOLS], [CARD_TOOLS], [CARD_TOOLS]]);
      expect.soft(s.frame).not.toBeNull();
    }
    if (pace !== 'held') press();
    margin.keyUp(code);
    const after = refresh();
    check(after);
    expect(lifts.lift(code, deal())).toBe(id);
    expect(core.pressed()).toBe(true);
    expect(focused()).toBe(id);
    unchanged();
    lifts.clear();
    focus.press(core.screen(), id);
    expect(core.act(id)).toBe('input');
    // Deliberately no present() at or after key-up.
    advance(() => !hand());
    expect([picks(), state.charges, seen()]).toEqual([[0, 0], next, pace === 'unsubmitted' ? [FIRST_CARD] : pair]);
    return;
  }
  choose(read(2, keys ? [CARD_TOOLS] : []));
  console.log('Tablet closed', JSON.stringify({ pct, device, seen: seen(), picks: picks(), charges: state.charges }));
  expect(state.charges).toEqual(next);
  expect(seen(), 'Both instructions exactly once after two earned choices').toEqual(pair);
}

it('iPad 125 keys: a first-only receipt leaves charges due on earned hand two', () => exercise(125, 'keys'));
it('iPad 100 keys: a first-only receipt leaves charges due on earned hand two', () => exercise(100, 'keys'));
it('iPad 125 touch: the submitted pair is not taught again on earned hand two', () => exercise(125, 'touch'));
it('iPad 100 touch: the submitted pair is not taught again on earned hand two', () => exercise(100, 'touch'));

it('iPad 125: sole H2 display while Enter owns the choice earns TOOLS before lift',
  () => timedExercise(125, 'keys', 'held'));
it('iPad 100: cancelled mouse card press then keyboard still displays H2 TOOLS',
  () => timedExercise(100, 'keys', 'cancel'));
it('iPad 100: outside mouse cancellation without a canvas position cannot suppress H2 TOOLS',
  () => timedExercise(100, 'keys', 'outside'));
it('iPad 125: H2 hit refresh and a full key choice without display earn no TOOLS',
  () => timedExercise(125, 'keys', 'unsubmitted'));

it('iPad 125 touch: one New per exposed earned H2 face through Longbow rest and release',
  () => timedExercise(125, 'touch', 'faces'));

import { PANE } from '../../src/ui/binders/hand-detail';
import { widths } from '../../src/ui/own-words';

async function tablet150(display: boolean) {
  const pct = 150, device = 'touch', keys = false;
  await widths();
  await loadLayout('title', 'first_ride', family, pct);
  await forms.hold(family, pct);
  expect(forms.state(family, pct)).toBe('held');
  for (const size of [pct, handRoomPct()]) for (const m of Object.values(HAND_MOMENTS)) {
   const f = loadedLayout('teach_captions', m, family, size);
   expect(f).not.toBeNull();
   expect(forms.get('teach_captions', m, family, size)).toBe(f);
  }
  const core = createCore({ seed: SEED, window: windowOf(family), handMoment: true, resultsRise: true,
   forms(f, n, now) { if (now) void forms.hold(f, n, true); return forms.state(f, n); } });
  core.setTextSize(pct);
  const lay = core.layout(), focus = new Focus(), taps = new TapWatch();
  const stick = playerStick(k => core.store.setting(k));
  stick.fit(lay.scale * core.window().deviceScale);
  let current: Shot | undefined, shown: Shot | undefined;
  let keysThere = false, fingerLast = false, pointer = 0;
  let rest: Input['rest'] = null, touch: Input['touch'] = null;
  const finger = () => ({ pointerId: ++pointer, pointerType: 'touch', isPrimary: true });
  const command = (): Input => ({ lastDevice: 'pointer', fingerLast, touch, rest, taps, mixed: keysThere });
  const live = () => ({ input: command(), page: current?.page ?? null, frame: current?.frame ?? null, stale: false });
  const route = tabletRoute(core, live), surface = {};
  const margin = marginalia(core, () => ({ ...live(), keysThere, surface, losses: 0, mouseAt: null,
   blocked: stick.pointer !== null, pick: null }));
  const cut = (id: string) => !!COMMITTED.parts[id];
  const options: Omit<ComposeOptions, 'overScene'> = { words, nameOf, scroll: {}, cut, shut: core.shut,
   deviceScale: core.window().deviceScale, well: (id, r) => wellOf(COMMITTED, id, r),
   iconWidth: (id, h) => iconWidth(COMMITTED, id, h) };
  const seen = () => (core.ui().lessonsSeen ?? []).filter(k => pair.includes(k));
  const picks = () => core.replay()!.inputs.flatMap(i => i.type === 'pick' ? [i.position] : []);
  const hand = () => {
   const h = core.state()?.run.overlay;
   return h?.kind === 'hand' ? h : null;
  };

  function refresh(): Shot {
   const screen = core.screen(), state = core.state(), facts = core.ui(), view = core.view(), flashing = core.flashing();
   expect(core.layout()).toBe(lay);
   expect(forms.state(family, pct)).toBe('held');
   expect([core.fixed(), core.banner(), core.asking(), core.review, core.fading()]).toEqual([false, null, false, null, null]);
   const get = (id: string, m: string) => forms.get(id, m, family, pct);
   const sibling = (m: string) => get(screen.id, m);
   const file = sibling(screen.moment!);
   if (!file || file !== loadedLayout(screen.id, screen.moment!, family, pct)) throw new Error('No held ' + screen.id);
   const room = roomUnderBanner(screen.id, file, screen.moment, core.banner(), sibling);
   const normal = bound(screen.id, room.file, state, facts, !core.fixed(), room.sibling, view, flashing);
   const dressed = underBanner(screen.id, core.saveStands(), normal, get)!;
   const ordinary = state ? overRide(dressed) : withPaintings(dressed, cut);
   const keyOf = (host: LayoutFile) => JSON.stringify([screen, false, lay, pct, options.scroll, core.saveStands(),
    host === file ? 0 : host.elements]);
   const opts = { ...options, overScene: state !== null };
   const make = (f: LayoutFile) => compose(f, lay, opts);
   const draw = { core, room, state, facts, view, flashing, command, page: current?.page ?? null, frame: current?.frame ?? null };
   const onHand = screen.id === HAND_STANDARD.id;
   const choice = onHand ? filigree(ordinary, draw, keyOf, opts) : null;
   const mixed = !choice?.fitted && onHand && command().mixed ? margin.liveChoice(ordinary, draw, keyOf, make) : null;
   const plan = choice?.fitted ?? mixed?.plan ?? null;
   let host = choice?.fitted ? 'tablet' : plan ? 'margin' : 'ordinary';
   let laid = plan?.laid ?? mixed?.ordinary ?? choice?.ordinary ?? ordinary;
   let key = plan?.key ?? keyOf(laid);
   const seal = plan?.seal ?? (onHand ? core.prepareHand(room.file, laid) : null);
   if (current && current.key === key && (seal ? current.frame?.current(room.file, current.page) : !current.frame))
    return current;
   let page = make(laid), frame = seal?.(page) ?? null;
   if (plan && !frame) {
    laid = ordinary; key = keyOf(laid); host = 'seal fallback';
    const fallback = core.prepareHand(room.file, laid);
    page = make(laid); frame = fallback?.(page) ?? null;
   }
   current = { source: room.file, laid, key, frame, page, host };
   return current;
  }
  function present() {
   const s = refresh(), rendered: Composed[] = [];
   focus.sees(core.screen());
   let before = false, after = false;
   const moment = core.screen().moment;
   const available = () => (after ? shown === s && rendered[0] === s.page : current === s)
    && core.screen().moment === moment && core.layout() === lay && forms.state(family, pct) === 'held'
    && !core.halted() && !core.holding() && !core.asking() && !core.fading() && !core.fixed()
    && !core.banner() && !core.ui().controllerLost && core.screen().id === s.source.screen_id;
   const display = {
    visible() {
     const ok = available() && (!rendered.length || shown === s);
     if (rendered.length) after = ok; else before = ok;
     return ok;
    },
    render(page: Composed) { rendered.push(page); shown = s; return page; },
   };
   if (s.frame) {
    expect(s.frame.current(s.source, s.page)).toBe(true);
    route.submit(s.frame, s.page, display);
    expect([before, after]).toEqual([true, true]);
   } else {
    expect(available()).toBe(true);
    display.render(s.page);
    route.leave();
   }
   expect(available()).toBe(true);
   expect(rendered).toHaveLength(1);
   expect(rendered[0]).toBe(s.page);
   expect(shown).toBe(s);
   return s;
  }
  const title = present(), ride = 'menu.title.ride';
  {
   const at = centre(title.page, ride), e = finger();
   margin.down(e, at);
   expect(core.pressed(at)).toBe(true);
   expect(route.down(e, at)).toBeUndefined();
   core.setRideDevice('touch');
   fingerLast = true;
   touch = tabletTouch(core, e, title.page, title.frame, at);
   expect(touch).not.toBeNull();
   expect(hit(refresh().page, at)?.id).toBe(ride);
   focus.press(core.screen(), ride);
   core.act(ride);
   margin.up(e, true);
  }
  const state = core.state()!;
  const limit = handLimit();
  function advance(done: () => boolean, collect = false) {
   for (let n = 0; n < limit && !done() && !state.run.end; n++) {
    if (collect && !state.run.overlay && !state.run.pause) {
     let best = Infinity, x = 0, y = 0;
     for (const gem of state.field.gems) {
      const dx = gem.pos.x - state.rider.pos.x, dy = gem.pos.y - state.rider.pos.y, d = Math.hypot(dx, dy);
      if (d && d < best) { best = d; x = dx / d; y = dy / d; }
     }
     core.steer(Math.round(x * STEER_GRID) + 0, Math.round(y * STEER_GRID) + 0);
    }
    if (!core.step()) break;
   }
   if (collect) core.steer(0, 0);
   expect(done(), 'bounded normal play from ' + device + ' at ' + pct + ', tick ' + state.clock.tick).toBe(true);
  }
  function settle(no: number) {
   advance(() => hand()?.handNo === no && !state.run.frozen && state.run.gateTick >= hand()!.inputFrom
    && core.ui().handMoment?.name === 'rest');
   expect(core.screen()).toMatchObject(HAND_STANDARD);
   expect([lay.family, core.store.textSizePct(), core.ui().lesson?.device, command().mixed, core.ui().handMode,
    hand()!.op, hand()!.cards.length, state.xp.handsShown, state.xp.level, state.xp.handQueue.length])
    .toEqual([family, pct, device, keys, 'pick', 1, 3, no, no + 1, 0]);
  }

  function down(s: Shot, id: string) {
   const before = picks();
    const target = s.page.controls.find(t => t.id === id && t.name !== PANE && !t.unseen && t.enabled)!;
    const at = { x: target.hit.x + target.hit.width / 2, y: target.hit.y + target.hit.height / 2 }, e = finger(), p = e.pointerId;
    margin.down(e, at);
    expect(core.pressed(at)).toBe(true);
    expect(hit(s.page, at)).toBe(target);
    const gate = route.down(e, at);
    if (gate === null) throw new Error('Rejected touch on card');
    core.setRideDevice('touch');
    if (!gate) touch = tabletTouch(core, e, s.page, s.frame, at);
    const row = hit(refresh().page, at)!;
    expect([row.id, row.name]).toEqual([id, target.name]);
    const landing = gate?.(e, at, row);
    if (gate) expect(landing).toBeTruthy();
    expect(core.handRest(row)).toBe(true);
    if (landing) touch = landing.touch;
    const screen = core.screen();
    taps.begin({ pointer: p, id, screen: screen.id + '/' + screen.moment, ...at,
     along: (at.x - row.drawn.x) / row.drawn.width });
    const held = { pointer: p, id, enabled: row.enabled };
    rest = held;
    expect(picks()).toEqual(before);

   const move = (q: Point) => taps.stays(p, q.x, q.y, (x, y) => stick.rests(x, y));
   return { at, move, lift(seconds: number, end = at) {
    margin.up(e, true);
    rest = null;
    move(end);
    const tap = releaseHand(core, taps, held, p, true, seconds, q => {
     const on = hit(refresh().page, q);
     return on && landing && !landing.allow(e, on) ? null : on;
    }, end);
    expect(taps.waits(p)).toBe(false);
    return tap;
   } };
  }
  function choose(s: Shot) {
   const prior = seen(), id = 'card:0', tap = down(s, id).lift(0);
   expect(tap?.id, 'lift of original open row').toBe(id);
   focus.press(core.screen(), id);
   expect(core.act(id, tap!.along)).toBe('input');
   expect(seen()).toEqual(prior);
   advance(() => {
    if (!hand()) return true;
    expect(seen()).toEqual(prior);
    return false;
   });
  }
  settle(1);
  const original = { ...state.charges }, first = [FIRST_CARD];
  expect([seen(), picks(), core.ui().handOpen, hand()!.cards[0]!.item]).toEqual([[], [], 0, 'knight_lance']);
  const a = present(), one = inspect(a, lay.safe);
  expect([one.named, one.visible, one.printed, one.collisions, !!a.frame, seen(), core.handSubmittedPair()],
   'setup: sole submitted FIRST').toEqual([first, first, first, [], true, [], false]);
  choose(a);
  expect([seen(), picks(), state.charges, state.xp.handQueue, state.xp.level]).toEqual([first, [0], original, [], 2]);
  expect(state.build.weapons.map(w => w.item)).toContain('knight_lance');
  route.leave();
  current = shown = undefined;
  const tick = state.clock.tick, need = xpNeed(state.xp.level);
  expect(state.xp.current).toBeLessThan(need);
  advance(() => !!hand(), true);
  settle(2);
  expect(state.clock.tick).toBeGreaterThan(tick);
  expect(core.replay()!.inputs.some(i => i.type === 'steer' && (i.x || i.y))).toBe(true);
  const h = hand()!, faces = captureHandFaces(state);
  expect(faces.map(o => o.card.item)).toEqual(['censer', 'iron_bulwark', 'longbow']);
  expect([h.cost, h.level, core.ui().handOpen, seen(), picks()]).toEqual([need, 3, 0, first, [0]]);
  expect(firstHandLesson(state, core.ui())).toEqual({ moment: HAND_MOMENTS.second, keys: [CARD_TOOLS] });
  const snapshot = () => JSON.stringify([hand(), state.build, state.xp, state.charges, core.replay()!.inputs, seen(), core.ui().handOpen]);
  const frozen = snapshot();
  const prepared = refresh();
  expect(shown).toBeUndefined();
  expect(snapshot()).toBe(frozen);
  let last = prepared;
  if (display) {
   const targets = (s: Shot) => s.page.controls.map(t => [t.id, t.name, t.hit, t.drawn, t.enabled, t.unseen]);
   const fixed = structuredClone(targets(prepared));
   const check = (phase: string, read = false) => {
    const s = present(), { items, controls } = s.page;
    const report = inspect(s, lay.safe), tools = [CARD_TOOLS];
    const why = phase + ' ' + s.host + ' frame=' + !!s.frame;
    expect.soft(report.visible, why + ' unobscured charge lesson').toEqual(tools);
    expect.soft([report.printed, report.named, report.collisions, !!s.frame], why).toEqual([tools, tools, [], true]);
    const has = (value: string, area = lay.safe) => items.filter((i, n) => i.kind === 'text' && i.alpha > 0
     && i.color.alpha > 0 && i.sizePx > 0 && clean(i.text) === clean(value)
     && clean((i.told ?? [i.text]).join(' ')) === clean(value) && (i.told?.length ?? 1) <= i.lines
     && inside(i.rect, area) && inside(i.rect, lay.safe) && (!i.clip || inside(i.rect, i.clip))
     && !i.fade && !i.ends && !items.slice(n + 1).some(v => covers(v, i.rect)));
    expect.soft(has(words(CARD_TOOLS)), why + ' complete wording').toHaveLength(1);
    expect.soft(report.plates.some(b => controls.some(t => overlaps(t.hit, b))), why + ' hit').toBe(false);
    expect(targets(s), phase).toEqual(fixed);
    expect(snapshot(), phase).toBe(frozen);
    expect(core.ui().handDetail ?? null).toEqual(read ? { card: 2 } : null);
    const panes = controls.filter(t => t.name === PANE && !t.unseen);
    expect(panes.map(t => t.id)).toEqual(['card:0']);
    const b = panes[0]!.drawn, o = faces[read ? 2 : 0]!;
    expect.soft(has(nameOf(o.card.item!), b), why + ' right pane').toHaveLength(1);
    const art = items.flatMap(i => i.kind !== 'text' && i.art && i.alpha > 0 && inside(i.rect, b)
     && (!i.clip || inside(i.rect, i.clip)) ? [i.art.address] : []);
    expect.soft(art.sort(), why + ' pane art').toEqual([o.card.item!, ...o.partners].map(itemAddress).sort());
    if (read) {
     const m = o.mount!;
     expect.soft(has(nameOf(h.cards[0]!.item!), b), why + ' stale name').toHaveLength(0);
     for (const l of [...o.body, o.partner!, m.stageWord, m.name, m.benefit])
      expect.soft(has(words(l.key, l.vars), b), why + ' ' + l.key).toHaveLength(1);
    }
    for (const k of ['reroll','hold','banish','skip'] as const) {
     const r = controls.find(t => t.id === 'run.card.tool_' + k)!.drawn;
     const v = k === 'skip' ? words('run.card.tool_skip_xp', { xp: Math.max(SKIP_FLOOR_XP,
      Math.floor(h.cost * settingNumber('skip_xp_share'))) }) : String(state.charges[k]);
     const mark = items.filter(i => i.kind !== 'text' && i.alpha > 0 && overlaps(r, i.rect)
      && i.piece?.part === (k === 'skip' ? 'badge.count.wide' : 'badge.count'));
     expect.soft(mark.flatMap(i => has(v, i.rect)), why + k).toHaveLength(1);
    }
    return s;
   };
   last = check('rest');
   const delay = settingNumber('level_up_long_press_s');
   for (const slide of [false, true]) {
    const press = down(last, 'card:2');
    core.handRested(delay / 2);
    check('before threshold');
    core.handRested(delay);
    const held = check('held', true);
    const end = slide ? centre(held.page, 'run.card.tool_reroll') : press.at;
    if (slide) {
     const contact = command().rest;
     expect(contact?.id).toBe('card:2');
     expect(press.move(end)).toBe(false);
     check('moved', true);
     expect(command().rest).toBe(contact);
     expect(taps.waits(contact!.pointer)).toBe(false);
    }
    expect(press.lift(delay, end)).toBeNull();
    expect(snapshot()).toBe(frozen);
    last = check('lift');
   }
  }
  expect(snapshot()).toBe(frozen);
  choose(last);
  expect([picks(), state.charges]).toEqual([[0, 0], original]);
  expect(state.build.weapons.map(w => w.item)).toContain(h.cards[0]!.item);
  expect(seen(), 'credit only on close after submission').toEqual(display ? pair : first);
}
it('iPad 150 touch: earned H2 Tools, Longbow read across Reroll and restored open on lift', () => tablet150(true));
it('iPad 150 touch: an earned H2 hit refresh alone cannot credit Tools on close', () => tablet150(false));
