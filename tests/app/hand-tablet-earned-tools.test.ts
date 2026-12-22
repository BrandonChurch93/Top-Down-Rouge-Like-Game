// O2673: compare two real owners on the same earned iPad deals. Model the
// ready kit and synchronous display, not DOM events, pixels or GPU residency.
// The first hand is earned idle; the second by steering to actual gems.
import '../ui/fit/limit-loop';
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
import touchFirst150 from '../../src/ui/laid/teach_captions/teach_first_hand_touch_ipad_t150.json';
const generatedFirst = structuredClone(touchFirst150) as unknown as LayoutFile;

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

// O2673: measure both returned pages, not the selector's plan. Same touch
// path as tablet150, but neither spend nor redraw before either measurement.
type TabletRead = { read: 'reroll' | 'hold' | 'banish' | 'skip' };
async function y1324Tablet(pct: 100 | 125 | 150, probe?: 'again' | 'reroll' | 100 | 125 | TabletRead) {
  const device = 'touch', keys = false;
  await widths();
  await loadLayout('title', 'first_ride', family, pct);
  await forms.hold(family, pct);
  expect(forms.state(family, pct)).toBe('held');
  expect(handRoomPct()).toBe(100);
  const { first, second } = HAND_MOMENTS;
  function native(m: string, size: number) {
    const f = loadedLayout('teach_captions', m, family, size)!;
    expect(f).not.toBeNull();
    expect(forms.get('teach_captions', m, family, size)).toBe(f);
    return structuredClone(f);
  }
  const a = native(first, pct), b = native(second, pct), base = native(first, 100);
  const list = (f: LayoutFile) => platesOf(f.elements).flatMap(p => p.lines.map(l => l.text_key!));
  const one = pct === 150 ? [FIRST_CARD] : pair, two = pct === 150 ? [CARD_TOOLS] : [];
  expect([list(a), list(b)]).toEqual([one, two]);
  // Choose the native reference by the test case, never by a successful
  // fit or the geometry of any returned page. A missing file must fail.
  const opening = pct === 150 ? generatedFirst : a;
  if (pct === 150) {
    expect(opening).toMatchObject({ screen_id: 'teach_captions', shape: family, text_scale: 1.5,
      device, moment: first, handNo: 1, op: 1 });
    expect(opening.elements).toHaveLength(1);
    expect(list(opening)).toEqual(one);
    const plate = opening.elements[0]!, standard = platesOf(a.elements)[0]!;
    expect(standard.lines[0]!.lines ?? 1).toBe(1);
    expect(plate.box).not.toEqual(standard.plate.box);
    expect(plate).toMatchObject({ part: 'plate.lesson', children: [
      { part: 'plate.lesson.stud' }, { part: 'plate.lesson.stud' },
      { text_key: FIRST_CARD, lines: 2, line_height: 1, style: 'small_bold', scales: true,
        size: standard.lines[0]!.size },
    ] });
    expect(plate.children![2]!.text).toBeUndefined();
    for (const e of [plate, ...plate.children!]) {
      expect(e.box).toHaveLength(4);
      expect(e.box!.every(Number.isFinite) && e.box![2]! > 0 && e.box![3]! > 0 && !e.hidden).toBe(true);
    }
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
  let stale = false;
  const live = () => ({ input: command(), page: current?.page ?? null, frame: current?.frame ?? null, stale });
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
   const plan = choice?.fitted;
   let host = plan ? 'tablet' : 'ordinary';
   let laid = plan?.laid ?? choice?.ordinary ?? ordinary;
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
   const prior = seen(), s = refresh(), rendered: Composed[] = [];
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
    render(page: Composed) { expect(seen()).toEqual(prior); rendered.push(page); shown = s; return page; },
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
  let state = core.state()!;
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

  const replay150 = pct === 150 && probe === undefined;
  // Ride supplies H1 arrival. Only the subsequent card:0 landing carries into H2.
  let arrival: Input['touch'] = touch;
  function press(s: Shot, id: string, seconds = 0,
    during?: (name: string, contact: () => void, slip: () => void) => void) {
    let slipped = false;
    const prior = seen(), before = picks();
    const target = s.page.controls.find(t => t.id === id && t.name !== PANE && !t.unseen && t.enabled)!;
    const at = { x: target.hit.x + target.hit.width / 2, y: target.hit.y + target.hit.height / 2 }, e = finger(), p = e.pointerId;
    margin.down(e, at);
    expect(core.pressed(at)).toBe(true);
    expect(hit(s.page, at)).toBe(target);
    const gate = route.down(e, at);
    if (gate === null) throw new Error('Rejected touch on card');
    core.setRideDevice('touch');
    if (!gate) touch = tabletTouch(core, e, s.page, s.frame, at);
    const second150 = replay150 && hand()!.handNo === 2;
    if (second150) {
      expect(gate).toBeUndefined();
      expect(command().touch).toBeNull();
      expect([margin.noOtherPointer(), rest, taps.other(Number.NaN)]).toEqual([false, null, false]);
    }
    const down = refresh(), row = hit(down.page, at)!;
    if (probe === 'again' && hand()!.handNo === 2) {
      // The pointer is already down, before handRest and TapWatch.begin.
      expect([margin.noOtherPointer(), rest, taps.other(Number.NaN)]).toEqual([false, null, false]);
      hintCount(down, 0);
      expect(targets(down)).toEqual(targets(s));
    }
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
    expect(seen()).toEqual(prior);
    if (pct === 150 && hand()!.handNo === 1 && id.startsWith('card:')) expect(landing).toBeTruthy();
    // A live rest is not the route's touch witness: the latter is
    // assigned on down, not on up.
    const witness = touch;
    if (replay150) {
      expect(command().rest).toBe(held);
      expect(taps.waiting(p)).toMatchObject({ pointer: p, id, ...at, screen: screen.id + '/' + screen.moment });
      if (second150) {
        expect(landing).toBeUndefined();
        expect(witness).toBeNull();
      } else if (id === 'card:0') {
        expect(witness).toBe(landing!.touch);
        expect(witness).toMatchObject({ pointer: p, on: { id, name: target.name, enabled: true } });
        arrival = witness;
      }
    }
    if (during) {
      const pending = taps.waiting(p);
      expect(pending).toMatchObject({ pointer: p, id, ...at, screen: screen.id + '/' + screen.moment });
      if (hand()!.handNo === 1 && id === 'run.card.tool_reroll') {
        expect(gate).toBeUndefined();
        expect(witness).toBeNull();
      }
      if (landing) expect(witness).toBe(landing.touch);
      if (witness) expect(witness.pointer).toBe(p);
      const contact = () => {
        const c = command();
        expect(c.rest).toBe(held);
        expect(c.taps.waiting(p)).toBe(slipped ? null : pending);
        expect(c.touch).toBe(witness);
        expect([c.fingerLast, c.mixed, core.ui().lesson?.device]).toEqual([true, false, device]);
      };
      // game.onPointerMove: touch leaves mouse.at null. The same finger
      // returns to the exact landing without a new rest or a new tap.
      const slip = () => {
        contact();
        expect(taps.waits(p)).toBe(true);
        const away = centre(s.page, 'card:2');
        expect(stick.rests(away.x - at.x, away.y - at.y)).toBe(false);
        for (const point of [away, at]) {
          margin.move({ ...e, buttons: 1 }, null);
          expect(rest?.pointer).toBe(e.pointerId);
          expect(taps.stays(e.pointerId, point.x, point.y, (dx, dy) => stick.rests(dx, dy))).toBe(false);
          slipped = true;
          expect(taps.waits(p)).toBe(false);
          contact();
        }
      };
      contact();
      during(row.name, contact, slip);
      contact();
    }
    margin.up(e, true);
    rest = null;
    expect(taps.stays(p, at.x, at.y, (x, y) => stick.rests(x, y))).toBe(!slipped);
    const tap = releaseHand(core, taps, held, p, true, seconds, q => {
     const on = hit(refresh().page, q);
     if (replay150 && !during) expect(on).toMatchObject({ id, name: target.name, enabled: true });
     return on && landing && !landing.allow(e, on) ? null : on;
    }, at);
    expect(taps.waits(p)).toBe(false);
    if (during) {
      expect(command().touch).toBe(witness);
      expect([command().rest, taps.other(Number.NaN), core.ui().handDetail ?? null]).toEqual([null, false, null]);
    }
    if (replay150) {
      expect(command().touch).toBe(witness);
      expect([margin.noOtherPointer(), command().rest, taps.other(Number.NaN), core.ui().handDetail ?? null])
        .toEqual([true, null, false, null]);
      if (!during) expect(tap).toMatchObject({ pointer: p, id, ...at });
    }
    expect([seen(), picks()]).toEqual([prior, before]);
    return tap;
  }
  function choose(s: Shot) {
   const prior = seen(), id = 'card:0', tap = press(s, id);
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

  const k = lay.pxPerUnit;
  expect(Number.isFinite(k) && k > 0 && core.window().touch).toBe(true);
  // Text 100, first hand: use the native rows and their visible children,
  // never today's bound hand as its own reference. No H2 plate at 100.
  type Els = LayoutFile['elements'];
  const all = (es: Els): Els => es.flatMap(e => [e, ...all(e.children ?? [])]);
  const rows = all(base.elements).filter(e => !e.hidden && e.role === 'row' && e.name.startsWith('card '));
  const last = rows[rows.length - 1];
  if (last?.state !== undefined && rows.slice(0, -1).some(r => r.state === last.state)) rows.pop();
  expect(rows.length).toBeGreaterThan(0);
  const start = Math.min(...rows.map(r => r.box![1]! + Math.min(0,
    ...(r.children ?? []).flatMap(c => !c.hidden && c.box ? [c.box[1]!] : []))));
  const feet = platesOf(base.elements).map(p => p.plate.box!).filter(r => r[1]! < start);
  const minimum = start - Math.max(...feet.map(r => r[1]! + r[3]!));
  expect(Number.isFinite(minimum) && minimum > 0).toBe(true);
  expect(list(native(second, 100))).toEqual([]);

  type Y1324Phase = 'held card' | 'lifted card' | 'lifted tool';
  function read(no: number, file: LayoutFile, due: string[], prior: string[], phase?: Y1324Phase) {
    const why = 'ipad ' + pct + ' H' + no, history = picks();
    expect(seen()).toEqual(prior);
    expect(firstHandLesson(state, core.ui())).toEqual(due.length ? { moment: no === 1 ? first : second, keys: no === 1 ? pair : due } : null);
    const s = present(), { controls, items } = s.page, ink = inspect(s, lay.safe);
    expect([seen(), picks(), core.ui().handMoment?.name]).toEqual([prior, history, 'rest']);
    expect(s.host).not.toBe('seal fallback');
    if (pct === 150) {
      // A fresh H2 press replaces the carried token; its Tap and rest own the read.
      const tokenExpected = no === 1 ? phase !== 'lifted tool' : phase === undefined;
      expect([!!s.frame, hand()!.handNo, hand()!.op, core.ui().lesson?.device, command().mixed,
        command().fingerLast, !!command().touch], why + ' ' + (phase ?? 'arrival'))
        .toEqual([true, no, 1, device, false, true, tokenExpected]);
      if (!tokenExpected) expect(command().touch).toBeNull();
      if (replay150 && phase === undefined) {
        expect(arrival).not.toBeNull();
        expect(command().touch).toBe(arrival);
      }
      if (no === 2) expect(s.host).toBe('ordinary');
      if (phase !== 'held card')
        expect([command().rest, taps.other(Number.NaN), core.ui().handDetail ?? null]).toEqual([null, false, null]);
      if (no === 1) {
        expect(s.host).toBe('tablet');
        expect(platesOf(s.laid.elements).map(p => p.plate)).toMatchObject(opening.elements);
        const printed = items.flatMap(i => i.kind === 'text' && i.alpha > 0 && i.color.alpha > 0
          && clean(i.text) === clean(words(FIRST_CARD)) ? [i] : []);
        expect(printed).toHaveLength(1);
        expect(printed[0]!.told).toHaveLength(2);
        expect(printed[0]!.clip).toBeUndefined();
        expect(printed[0]!.fit ?? 1).toBe(1);
      }
    }
    if (due.length) expect.soft(!!s.frame, why + ' receipt').toBe(true);
    expect.soft(core.handSubmittedPair(), why).toBe(due.length === 2);
    expect.soft([ink.named, ink.printed, ink.visible, ink.collisions], why).toEqual([due, due, due, []]);
    const plates = platesOf(file.elements);
    expect.soft(ink.plates, why).toHaveLength(plates.length);
    expect.soft(items.filter(i => i.kind === 'rect' && i.piece?.part === 'plate.lesson' && i.alpha > 0), why)
      .toHaveLength(plates.length);
    const cards = controls.filter(c => !c.unseen && c.id.startsWith('card:'));
    expect(new Set(cards.map(c => c.id))).toEqual(new Set(['card:0', 'card:1', 'card:2']));
    expect(controls.filter(c => !c.unseen && c.id.startsWith('run.card.tool_'))).toHaveLength(4);
    const top = Math.min(...cards.flatMap(c => [c.drawn.y, ...c.over.map(i => i.rect.y)]));
    expect(Number.isFinite(top)).toBe(true);
    // 038: hint instead of lessons. Box clearance, not measured cap ink.
    const hint = clean(words('run.card.hint_read_all'));
    const hints = items.filter(i => i.kind === 'text' && i.alpha > 0 && clean(i.text) === hint);
    expect.soft(hints, why).toHaveLength(due.length ? 0 : 1);
    for (const i of hints) if (i.kind === 'text')
      expect.soft(i.sizePx > 0 && i.color.alpha > 0 && !i.fade && !i.ends && inside(i.rect, lay.safe)
        && (!i.clip || inside(i.rect, i.clip)) && clean((i.told ?? [i.text]).join(' ')) === hint
        && (i.told?.length ?? 1) <= i.lines && i.rect.y + i.rect.height <= top
        && !items.slice(items.indexOf(i) + 1).some(v => covers(v, i.rect)), why + ' hint').toBe(true);
    for (const { plate, lines } of plates) {
      const [x, y, width, height] = plate.box!;
      const want = pinnedRect(lay, { x, y, width, height }, 'top_left');
      want.x += lay.block.x - lay.safe.x;
      want.y += lay.block.y - lay.safe.y;
      for (const l of lines) {
        const key = l.text_key!, value = clean(words(key));
        const found = items.flatMap((i, n) => i.kind === 'text' && i.alpha > 0 && i.color.alpha > 0
          && clean(i.text) === value && clean((i.told ?? [i.text]).join(' ')) === value
          && (i.told?.length ?? 1) <= i.lines && !i.fade && !i.ends
          ? ink.plates.filter(r => inside(i.rect, r) && items.slice(0, n).some(j => j.rect === r)) : []);
        expect.soft(found, why + ' complete ' + key).toHaveLength(1);
        for (const r of found) {
          const off = Math.max(...(['x','y','width','height'] as const).map(d => Math.abs(r[d] - want[d]))) / k;
          expect.soft(off, why + ' native box ' + key).toBeLessThan(0.5);
          expect.soft(controls.some(c => overlaps(c.hit, r)), why + ' hit ' + key).toBe(false);
          if (no === 1 && (r.y < top || key === FIRST_CARD))
            expect.soft((top - r.y - r.height) / k, why + ' tag gap ' + key).toBeGreaterThanOrEqual(minimum - 1e-7);
        }
      }
    }
    return s;
  }
  function measured(no: number, file: LayoutFile, due: string[], prior: string[]) {
    let page = read(no, file, due, prior);
    if (pct !== 150) return page;
    const active = hand()!, delay = settingNumber('level_up_long_press_s');
    const stamp = () => JSON.stringify([hand(), state.build, state.xp, state.charges, core.replay()!.inputs,
      core.ui().handOpen, core.ui().lessonsSeen, core.handSubmittedPair()]);
    const targets = (s: Shot) => s.page.controls.map(t => [t.id, t.name, t.hit, t.drawn, t.enabled, t.unseen]);
    const fixed = structuredClone(targets(page)), frozen = stamp();
    const unchanged = () => {
      expect(hand()).toBe(active);
      expect(stamp()).toBe(frozen);
      expect(seen()).toEqual(prior);
    };
    const reread = (phase: Y1324Phase) => {
      const result = read(no, file, due, prior, phase);
      expect(targets(result)).toEqual(fixed);
      unchanged();
      return result;
    };
    expect(core.ui().handOpen).toBe(0);
    for (const id of ['run.card.tool_reroll', 'card:2']) {
      const card = id === 'card:2';
      const lift = press(page, id, delay, (name, contact) => {
        unchanged();
        core.handRested(delay / 2);
        expect(core.ui().handDetail ?? null).toBeNull();
        // Arm the real reader on its contact frame. A tool rest belongs
        // to the ordinary caption route, not the card-only Bay grip.
        const show = () => {
          contact();
          if (card) reread('held card');
          else {
            const tool = present();
            expect(tool.host).not.toBe('seal fallback');
            expect(targets(tool)).toEqual(fixed);
            unchanged();
          }
          contact();
        };
        show();
        core.handRested(delay);
        const detail = card ? { card: 2 } : { tool: name };
        expect(core.ui().handDetail).toEqual(detail);
        unchanged();
        show();
        expect(core.ui().handDetail).toEqual(detail);
      });
      expect(lift).toBeNull();
      expect(core.ui().handDetail ?? null).toBeNull();
      unchanged();
      page = reread(card ? 'lifted card' : 'lifted tool');
    }
    return page;
  }
  function targets(s: Shot) {
    return s.page.controls.map(c => [c.id, c.name, c.hit, c.drawn, c.enabled, c.unseen]);
  }
  function hintCount(s: Shot, count: number) {
    const hint = clean(words('run.card.hint_read_all'));
    expect(s.page.items.filter(i => i.kind === 'text' && clean(i.text) === hint)).toHaveLength(count);
    expect(s.host).not.toBe('seal fallback');
  }
  const stamp = () => JSON.stringify([core.stateHash(), core.replay()!.inputs, state.charges,
    core.ui().lessonsSeen, core.handSubmittedPair(), core.saveStands(), core.saveChanged()]);
  const charges = { ...state.charges };
  settle(1);
  expect(picks()).toEqual([]);
  if (probe === 'again') {
    const before = stamp(), ready = refresh();
    expect(ready.frame).not.toBeNull();
    expect(inspect(ready, lay.safe).printed).toEqual(pair);
    expect([core.handSubmittedPair(), stamp()]).toEqual([false, before]);
  }
  choose(measured(1, opening, one, []));
  expect(state.charges).toEqual(charges);
  expect([seen(), picks(), state.xp.handQueue]).toEqual([one, [0], []]);
  expect(state.build.weapons.map(w => w.item)).toContain('knight_lance');
  route.leave();
  current = shown = undefined;
  if (typeof probe === 'number') {
    // A submitted 150 opening earned only FIRST_CARD. Change the real
    // setting between hands, not the lessons or the deal.
    expect([pct, seen()]).toEqual([150, [FIRST_CARD]]);
    pct = probe;
    margin.reset();
    core.setTextSize(pct);
  }
  const tick = state.clock.tick, need = xpNeed(state.xp.level);
  expect(state.xp.current).toBeLessThan(need);
  advance(() => !!hand(), true);
  settle(2);
  expect(state.clock.tick).toBeGreaterThan(tick);
  expect(core.replay()!.inputs.some(i => i.type === 'steer' && (i.x || i.y))).toBe(true);
  expect(hand()!.cost).toBe(need);
  if (typeof probe === 'number') {
    const due = { moment: second, keys: [CARD_TOOLS] };
    expect(firstHandLesson(state, core.ui())).toEqual(due);
    const frozen = stamp();
    hintCount(refresh(), 0);
    expect(shown).toBeUndefined();
    // A fresh finger on empty glass supersedes any old 150 card token.
    const at = { x: lay.safe.x + 1, y: lay.safe.y + 1 }, e = finger(), s = refresh();
    expect(hit(s.page, at)).toBeNull();
    margin.down(e, at);
    expect(core.pressed(at)).toBe(true);
    expect(route.down(e, at)).toBeUndefined();
    core.setRideDevice('touch');
    touch = tabletTouch(core, e, s.page, s.frame, at);
    expect(hit(refresh().page, at)).toBeNull();
    margin.up(e, true);
    const page = present(), ink = inspect(page, lay.safe);
    hintCount(page, 0);
    expect(page.frame).not.toBeNull();
    expect([ink.named, ink.printed, ink.visible, ink.collisions]).toEqual([due.keys, due.keys, due.keys, []]);
    expect(firstHandLesson(state, core.ui())).toEqual(due);
    expect(stamp()).toBe(frozen);
    choose(page);
    expect([seen(), picks(), state.charges]).toEqual([pair, [0, 0], charges]);
    return;
  }
  if (probe === 'reroll' || typeof probe === 'object') {
    // A tool caption does not replace a card face. Follow the same three
    // offers and their own overhanging tags on every submitted picture.
    const action = probe === 'reroll' ? probe : probe.read;
    const id = 'run.card.tool_' + action, delay = settingNumber('level_up_long_press_s');
    const offers = captureHandFaces(state), xp = structuredClone(state.xp), gear = structuredClone(state.build);
    const say = (l: Line) => words(l.key, l.vars);
    const cards = structuredClone(hand()!.cards), before = structuredClone(core.replay()!.inputs);
    expect(cards).toHaveLength(3);
    expect(cards.map(c => c.item)).toEqual(['censer', 'iron_bulwark', 'longbow']);
    expect(cards.every(c => c.item && c.isNew && !c.held && c.item !== state.meta.start.loan)).toBe(true);
    expect(toolTold(state, hand()!)[action]).toBe('ready');
    expect(offers.map(o => o.card)).toEqual(cards);
    const start = present();
    const tools = ['reroll', 'hold', 'banish', 'skip'] as const;
    const ids = ['card:0', 'card:1', 'card:2', ...tools.map(k => 'run.card.tool_' + k)];
    const controlsOf = (s: Shot) => ids.map(key => {
      const matches = s.page.controls.filter(c => c.id === key && !c.unseen);
      expect(matches, key).toHaveLength(1);
      const { name, enabled, drawn, hit } = matches[0]!;
      return { key, name, enabled, drawn, hit };
    });
    const fixed = structuredClone(controlsOf(start));
    const at = centre(start.page, id);
    const fresh = clean(words('run.card.badge_new'));
    expect(fresh).toBe(clean(words('run.card.rank_new')));

    // Freeze only the standing paint above the first tag. Not the help,
    // the idle hint and its shade, or transient effects and press feedback.
    const crown = Math.min(...start.page.controls.filter(c => c.id.startsWith('card:') && !c.unseen)
      .flatMap(c => [c.drawn.y, ...c.over.filter(i => i.alpha > 0).map(i => i.rect.y)]));
    const middle = (r: Rect) => r.x + r.width / 2;
    const foot = (r: Rect) => r.y + r.height;
    const heading = clean(words('run.card.title'));
    const level = clean(words('run.hud.level', { run_level: state.xp.level }));
    const hint = clean(words('run.card.hint_read_all'));
    function standing(page: Composed) {
      const top = page.items.filter(i => i.alpha > 0 && foot(i.rect) <= crown
        && inside(i.rect, lay.safe) && (!i.clip || inside(i.rect, i.clip)));
      const pieces = top.filter((i): i is Exclude<Item, { kind: 'text' }> => i.kind === 'rect');
      const boxes = (part: string) => pieces.flatMap(i => i.piece?.part === part ? [i.rect] : []);
      const text = top.flatMap(i => i.kind === 'text' && i.color.alpha > 0 && i.sizePx > 0
        && clean(i.text) && clean(i.text) !== hint ? [{ copy: clean(i.text), rect: i.rect, size: i.sizePx }] : []);
      const title = text.filter(t => t.copy === heading).map(t => t.rect);
      const levels = text.filter(t => t.copy === level).map(t => t.rect);
      const shade = pieces.flatMap(i => i.fill?.alpha && !i.piece && title.some(r => overlaps(r, i.rect))
        ? [i.rect] : []);
      const pill = boxes('pill.dark').filter(r => levels.some(t => inside(t, r)));
      const hud = pieces.flatMap(i => i.piece || i.art ? [[i.piece?.part, i.art?.address, i.rect]] : []);
      return { title, shade, xp: boxes('bar.xp.track'), levels, pill, seals: boxes('seal'),
        slots: boxes('slot.hud'), health: boxes('bar.health.track'), pause: boxes('button.iconbox.pause'), hud, text };
    }
    // Equality alone would accept the old banner on all four submissions.
    const idle = structuredClone(standing(start.page));
    for (const group of [idle.title, idle.shade, idle.xp, idle.levels, idle.pill, idle.seals, idle.health, idle.pause])
      expect(group, 'idle header singleton').toHaveLength(1);
    const [head, back, track, pill] = [idle.title[0]!, idle.shade[0]!, idle.xp[0]!, idle.pill[0]!];
    for (const box of [head, back, track, pill, idle.levels[0]!]) expect(middle(box)).toBe(lay.widthPx / 2);
    expect(track.width).toBe(back.width);
    expect(foot(back)).toBeLessThan(track.y);
    expect(foot(track)).toBeLessThan(pill.y);
    expect(idle.slots).toHaveLength(12);
    expect(middle(idle.seals[0]!)).toBeLessThan(idle.health[0]!.x);
    expect(idle.health[0]!.x + idle.health[0]!.width).toBeLessThan(back.x);
    expect(back.x + back.width).toBeLessThan(idle.pause[0]!.x);

    function check(s: Shot, phase: 'idle' | 'down' | 'help' | 'lift') {
      const { items, controls } = s.page, help = phase === 'help';
      expect(shown).toBe(s);
      expect(controlsOf(s), phase).toEqual(fixed);
      expect([state.xp, state.build, hand()!.cost, hand()!.banishAsk], phase).toEqual([xp, gear, need, null]);
      expect(controls.filter(c => !c.unseen && /^(card:|run\.card\.tool_)/.test(c.id))).toHaveLength(7);
      for (const key of ids) centre(s.page, key);
      const tool = hit(s.page, at)!;
      expect(tool.id).toBe(id);
      expect(core.ui().handDetail ?? null, phase).toEqual(help ? { tool: tool.name } : null);
      expect([hand()!.handNo, hand()!.op, hand()!.cards, core.ui().handMode, core.ui().handMoment?.name],
        phase).toEqual([2, 1, cards, 'pick', 'rest']);
      expect([state.charges, picks(), core.replay()!.inputs], phase).toEqual([charges, [0], before]);
      expect([seen(), firstHandLesson(state, core.ui()), core.handSubmittedPair()], phase).toEqual([pair, null, false]);
      expect(inspect(s, lay.safe), phase).toEqual({ named: [], printed: [], visible: [], plates: [], collisions: [] });

      const ink = items.filter((t): t is Extract<Item, { kind: 'text' }> =>
        t.kind === 'text' && t.alpha > 0 && t.color.alpha > 0 && t.sizePx > 0);
      const said = (t: typeof ink[number]) => clean((t.told ?? [t.text]).join(' '));
      const visible = (t: typeof ink[number]) => !t.fade && !t.ends && said(t) === clean(t.text)
        && inside(t.rect, lay.safe) && (!t.clip || inside(t.rect, t.clip))
        && !items.slice(items.indexOf(t) + 1).some(v => covers(v, t.rect));
      function caption(key: string, expected: boolean) {
        const copy = clean(words(key)), labels = ink.filter(t => clean(t.text) === copy || said(t) === copy);
        expect.soft(labels.length, phase + ' ' + key).toBe(expected ? 1 : 0);
        if (expected) expect.soft(labels.every(visible), phase + ' readable ' + key).toBe(true);
      }
      expect(tool.name).toBe('tool ' + action);
      for (const k of tools) {
        caption('run.card.help_' + k, help && k === action);
        caption('run.card.tool_dim_' + k, false);
      }
      caption('run.card.tool_dim_used', false);
      caption('run.card.hint_read_all', phase === 'idle' || phase === 'lift');
      caption('run.card.title', true);
      expect.soft(ink.filter(t => clean(t.text) === level || said(t) === level).filter(visible).map(t => t.rect),
        phase + ' readable level').toEqual(idle.levels);
      expect.soft(standing(s.page), phase + ' centered heading, XP, level, seal and HUD').toEqual(idle);
      const countPart = action === 'skip' ? 'badge.count.wide' : 'badge.count';
      const counts = items.filter(t => t.kind !== 'text' && t.alpha > 0 && t.piece?.part === countPart
        && overlaps(t.rect, tool.drawn));
      expect(counts).toHaveLength(1);
      const count = action === 'skip' ? clean(words('run.card.tool_skip_xp',
        { xp: Math.max(SKIP_FLOOR_XP, Math.floor(need * settingNumber('skip_xp_share'))) })) : String(charges[action]);
      expect.soft(ink.filter(t => inside(t.rect, counts[0]!.rect) && visible(t)).map(said),
        phase + ' ' + action + ' charge or XP').toEqual([count]);

      const labels = ink.filter(t => clean(t.text) === fresh || said(t) === fresh);
      for (const [i, card] of cards.entries()) {
        const row = controls.find(c => c.id === 'card:' + i && !c.unseen)!;
        expect(row.name).toBe('card ' + card.item);
        const face = labels.filter(t => inside(t.rect, row.drawn) || row.over.includes(t));
        const where = phase + ' ' + card.item;
        expect.soft(face.length, where + ' New copies').toBe(1);
        const badge = face.filter(t => row.over.includes(t) && visible(t) && row.over.some(b =>
          b.kind !== 'text' && b.alpha > 0 && (b.piece?.part === 'ribbon.card' || b.piece?.part === 'pill.dark.plain')
          && items.indexOf(b) < items.indexOf(t) && inside(t.rect, b.rect)));
        expect.soft(badge.length, where + ' New badge').toBe(1);
        if (probe !== 'reroll') {
          const o = offers[i]!, required = [nameOf(card.item!), words(o.kindKey), say(o.element!),
            ...o.body.map(say), say(o.partner!), ...o.badges.filter(k => k !== 'run.card.badge_new').map(k => words(k)),
            ...(o.mount ? [say(o.mount.gains)] : [])].map(clean).sort();
          const copy = ink.filter(t => clean(t.text) && clean(t.text) !== fresh
            && (inside(t.rect, row.drawn) || row.over.includes(t)));
          expect.soft(copy.map(said).sort(), where + ' face copy').toEqual(required);
          expect.soft(copy.filter(t => !visible(t) || (t.told?.length ?? 1) > t.lines).map(said),
            where + ' obscured face lines').toEqual([]);
        }
      }
      expect.soft(labels.length, phase + ' New across the page').toBe(cards.length);
      if (probe !== 'reroll') {
        // The panel can straddle a frame without clipping a single word.
        // Check its paint even when the help text itself is wrong or missing.
        const tips = items.filter(i => i.kind === 'rect' && i.alpha > 0 && i.piece?.part === 'tooltip');
        expect.soft(tips, phase + ' help panels').toHaveLength(help ? 1 : 0);
        const frames = items.filter(i => i.kind === 'rect' && i.alpha > 0
          && (i.piece?.part === 'card.frame.default' || i.piece?.part === 'card.frame.gold'));
        expect.soft(frames, phase + ' painted card frames').toHaveLength(3);
        for (const c of fixed.slice(0, 3)) expect.soft(frames.map(i => i.rect), c.key).toContainEqual(c.drawn);
        const helpText = clean(words('run.card.help_' + action)), title = clean(words('menu.remap.' + action));
        for (const t of ink.filter(i => clean(i.text) === helpText || said(i) === helpText)) {
          expect.soft(frames.filter(f => overlaps(t.rect, f.rect)), action + ' help text across frame').toHaveLength(0);
          expect.soft(tips.some(b => items.indexOf(b) < items.indexOf(t) && inside(t.rect, b.rect)),
            action + ' help on its own backing').toBe(true);
        }
        for (const b of tips) {
          expect.soft(b.alpha === 1 && inside(b.rect, lay.safe) && (!b.clip || inside(b.rect, b.clip)),
            action + ' complete help backing').toBe(true);
          expect.soft(frames.filter(f => overlaps(b.rect, f.rect)).map(f => f.rect),
            action + ' backing across frame').toEqual([]);
          expect.soft(fixed.filter(c => overlaps(b.rect, c.drawn) || overlaps(b.rect, c.hit)).map(c => c.key),
            action + ' backing across targets').toEqual([]);
          const lines = ink.filter(t => items.indexOf(t) > items.indexOf(b) && inside(t.rect, b.rect) && clean(t.text));
          const copy = lines.map(said).sort();
          expect.soft(copy, action + ' popup copy').toEqual(copy.includes(title) ? [helpText, title].sort() : [helpText]);
          expect.soft(lines.every(t => visible(t) && (t.told?.length ?? 1) <= t.lines && (t.fit ?? 1) === 1),
            action + ' full popup ink').toBe(true);
        }
      }
    }

    check(start, 'idle');
    const lift = press(start, id, delay, (_, contact) => {
      core.handRested(delay / 2);
      check(present(), 'down');
      contact();
      core.handRested(delay);
      check(present(), 'help');
    });
    expect(lift).toBeNull();
    check(present(), 'lift');
    if (probe !== 'reroll') return;

    // Fresh fingers on the same unspent offer. A move can beat the
    // first post-begin draw or follow a submitted, still-waiting press.
    for (const timing of ['early', 'late', 'short'] as const) {
      const page = present(), seconds = timing === 'short' ? delay / 2 : delay * 1.25;
      check(page, 'idle');
      const released = press(page, id, seconds, (_, contact, slip) => {
        if (timing === 'late') {
          core.handRested(delay / 4);
          check(present(), 'down');
          contact();
        }
        slip();
        core.handRested(delay / 2);
        check(present(), 'down');
        contact();
        if (timing !== 'short') {
          core.handRested(seconds);
          check(present(), 'help');
        }
      });
      expect(released, timing + ' slip must not tap').toBeNull();
      check(present(), 'lift');
    }
    return;
  }
  const deal = probe === 'again' ? structuredClone(hand()!.cards) : null;
  if (probe === 'again') {
    const frozen = stamp(), delay = settingNumber('level_up_long_press_s');
    stale = true;
    const old = refresh(), fixed = structuredClone(targets(old));
    hintCount(old, 0);
    stale = false;
    const check = (s: Shot, n: number) => {
      hintCount(s, n);
      expect(targets(s)).toEqual(fixed);
      expect(stamp()).toBe(frozen);
      return s;
    };
    check(refresh(), 1);
    expect(shown).toBeUndefined();
    const page = check(present(), 1);
    check(refresh(), 1);
    expect(press(page, 'card:2', delay, (_, contact) => {
      core.handRested(delay / 2);
      check(present(), 0);
      contact();
      core.handRested(delay);
      check(present(), 0);
      expect(core.ui().handDetail).toEqual({ card: 2 });
      contact();
    })).toBeNull();
    check(present(), 1);
  }
  choose(measured(2, b, two, one));
  expect(state.charges).toEqual(charges);
  expect(native(first, pct)).toEqual(a);
  expect(native(second, pct)).toEqual(b);
  expect(native(first, 100)).toEqual(base);
  expect(touchFirst150).toEqual(generatedFirst);
  expect([seen(), picks()]).toEqual([pair, [0, 0]]);
  if (probe === 'again') {
    // Same core, seed and page flags, but no submitted pair on this ride.
    const prior = state, flags = structuredClone(core.ui().lessonsSeen);
    route.leave();
    current = shown = undefined;
    core.startRun(structuredClone(prior.meta.start), SEED, core.capRow());
    state = core.state()!;
    expect(state).not.toBe(prior);
    expect([core.ui().lessonsSeen, picks()]).toEqual([flags, []]);
    settle(1);
    expect(firstHandLesson(state, core.ui())).toBeNull();
    const start = present();
    expect([core.handSubmittedPair(), inspect(start, lay.safe).printed]).toEqual([false, []]);
    choose(start);
    route.leave();
    current = shown = undefined;
    advance(() => !!hand(), true);
    settle(2);
    expect(hand()!.cards).toEqual(deal);
    expect([seen(), picks(), hand()!.cost, firstHandLesson(state, core.ui())]).toEqual([pair, [0], need, null]);
    const frozen = stamp(), page = present();
    hintCount(page, 0);
    hintCount(refresh(), 0);
    expect(inspect(page, lay.safe).printed).toEqual([]);
    expect(stamp()).toBe(frozen);
    choose(page);
    expect([seen(), picks(), state.charges]).toEqual([pair, [0, 0], charges]);
  }
}
it('Y1324 O2673 ipad 100 touch: two earned pages, native lesson boxes and room', () => y1324Tablet(100));
it('Y1324 O2673 ipad 125 touch: two earned pages, native lesson boxes and room', () => y1324Tablet(125));
it('Y1324 O2673 ipad 150 touch: two earned pages, native lesson boxes and room', () => y1324Tablet(150));
it('iPad 100: idle hint, not during a read or on the next ride', () => y1324Tablet(100, 'again'));
it('iPad 125: idle hint, not during a read or on the next ride', () => y1324Tablet(125, 'again'));
it('iPad 150 to 100: still owes Tools, never a hint', () => y1324Tablet(150, 100));
it('iPad 150 to 125: still owes Tools, never a hint', () => y1324Tablet(150, 125));
it('iPad 125 touch: earned H2 keeps one New per face through Reroll help and lift without spending',
  () => y1324Tablet(125, 'reroll'));
it('iPad 125 touch: earned H2 stationary Hold help clears all faces and lifts without spending',
  () => y1324Tablet(125, { read: 'hold' }));
it('iPad 125 touch: earned H2 stationary Banish help clears all faces and lifts without spending',
  () => y1324Tablet(125, { read: 'banish' }));
it('iPad 125 touch: earned H2 stationary Skip help clears all faces and lifts without spending',
  () => y1324Tablet(125, { read: 'skip' }));
it('iPad 125 touch: earned H2 stationary Reroll help backing clears all three painted card frames',
  () => y1324Tablet(125, { read: 'reroll' }));

// Independent 150 replay. In particular, do not reuse an arrival token as
// evidence of the next contact. Check the submitted page and the next pick.
async function tablet19(pct: 100 | 125 | 150) {
  const device = 'touch', keys = false;
  await widths();
  await loadLayout('title', 'first_ride', family, pct);
  await forms.hold(family, pct);
  expect(forms.state(family, pct)).toBe('held');
  expect(handRoomPct()).toBe(100);
  const { first, second } = HAND_MOMENTS;
  function native(m: string, size: number) {
    const f = loadedLayout('teach_captions', m, family, size)!;
    expect(f).not.toBeNull();
    expect(forms.get('teach_captions', m, family, size)).toBe(f);
    return structuredClone(f);
  }
  const a = native(first, pct), b = native(second, pct), base = native(first, 100);
  const list = (f: LayoutFile) => platesOf(f.elements).flatMap(p => p.lines.map(l => l.text_key!));
  const one = pct === 150 ? [FIRST_CARD] : pair, two = pct === 150 ? [CARD_TOOLS] : [];
  expect([list(a), list(b)]).toEqual([one, two]);
  // Choose the native reference by the test case, never by a successful
  // fit or the geometry of any returned page. A missing file must fail.
  const opening = pct === 150 ? generatedFirst : a;
  if (pct === 150) {
    expect(opening).toMatchObject({ screen_id: 'teach_captions', shape: family, text_scale: 1.5,
      device, moment: first, handNo: 1, op: 1 });
    expect(opening.elements).toHaveLength(1);
    expect(list(opening)).toEqual(one);
    const plate = opening.elements[0]!, standard = platesOf(a.elements)[0]!;
    expect(standard.lines[0]!.lines ?? 1).toBe(1);
    expect(plate.box).not.toEqual(standard.plate.box);
    expect(plate).toMatchObject({ part: 'plate.lesson', children: [
      { part: 'plate.lesson.stud' }, { part: 'plate.lesson.stud' },
      { text_key: FIRST_CARD, lines: 2, line_height: 1, style: 'small_bold', scales: true,
        size: standard.lines[0]!.size },
    ] });
    expect(plate.children![2]!.text).toBeUndefined();
    for (const e of [plate, ...plate.children!]) {
      expect(e.box).toHaveLength(4);
      expect(e.box!.every(Number.isFinite) && e.box![2]! > 0 && e.box![3]! > 0 && !e.hidden).toBe(true);
    }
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
  let stale = false;
  const live = () => ({ input: command(), page: current?.page ?? null, frame: current?.frame ?? null, stale });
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
   const plan = choice?.fitted;
   let host = plan ? 'tablet' : 'ordinary';
   let laid = plan?.laid ?? choice?.ordinary ?? ordinary;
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
   const prior = seen(), s = refresh(), rendered: Composed[] = [];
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
    render(page: Composed) { expect(seen()).toEqual(prior); rendered.push(page); shown = s; return page; },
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
  let state = core.state()!;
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

  let carried: Input['touch'] = null;
  function press(s: Shot, id: string, seconds = 0, during?: (name: string, contact: () => void) => void) {
    const prior = seen(), before = picks();
    const target = s.page.controls.find(t => t.id === id && t.name !== PANE && !t.unseen && t.enabled)!;
    const at = { x: target.hit.x + target.hit.width / 2, y: target.hit.y + target.hit.height / 2 }, e = finger(), p = e.pointerId;
    margin.down(e, at);
    expect(core.pressed(at)).toBe(true);
    expect(hit(s.page, at)).toBe(target);
    const gate = route.down(e, at);
    if (gate === null) throw new Error('Rejected touch on card');
    core.setRideDevice('touch');
    if (!gate) touch = tabletTouch(core, e, s.page, s.frame, at);
    const secondHand = hand()!.handNo === 2;
    if (secondHand) {
      expect(gate).toBeUndefined();
      expect(command().touch).toBeNull();
      expect([margin.noOtherPointer(), rest, taps.other(Number.NaN)]).toEqual([false, null, false]);
    }
    const down = refresh(), row = hit(down.page, at)!;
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
    expect(seen()).toEqual(prior);
    if (pct === 150 && hand()!.handNo === 1 && id.startsWith('card:')) expect(landing).toBeTruthy();
    // Only long reads supply during. A live rest is not the
    // route's touch witness: the latter is assigned on down, not on up.
    const witness = touch;
    if (secondHand) {
      expect(landing).toBeUndefined();
      expect(witness).toBeNull();
      expect(taps.waiting(p)).toMatchObject({ pointer: p, id, ...at, screen: screen.id + '/' + screen.moment });
    } else if (id === 'card:0') {
      expect(witness).toBe(landing!.touch);
      expect(witness).toMatchObject({ pointer: p, on: { id, enabled: true } });
      carried = witness;
    }
    if (during) {
      const pending = taps.waiting(p);
      expect(pending).toMatchObject({ pointer: p, id, ...at, screen: screen.id + '/' + screen.moment });
      if (hand()!.handNo === 1 && id === 'run.card.tool_reroll') {
        expect(gate).toBeUndefined();
        expect(witness).toBeNull();
      }
      if (landing) expect(witness).toBe(landing.touch);
      if (witness) expect(witness.pointer).toBe(p);
      const contact = () => {
        const c = command();
        expect(c.rest).toBe(held);
        expect(c.taps.waiting(p)).toBe(pending);
        expect(c.touch).toBe(witness);
        expect([c.fingerLast, c.mixed, core.ui().lesson?.device]).toEqual([true, false, device]);
      };
      contact();
      during(row.name, contact);
      contact();
    }
    margin.up(e, true);
    rest = null;
    expect(taps.stays(p, at.x, at.y, (x, y) => stick.rests(x, y))).toBe(true);
    const tap = releaseHand(core, taps, held, p, true, seconds, q => {
     const on = hit(refresh().page, q);
     return on && landing && !landing.allow(e, on) ? null : on;
    }, at);
    expect(taps.waits(p)).toBe(false);
    if (during) {
      expect(command().touch).toBe(witness);
      expect([command().rest, taps.other(Number.NaN), core.ui().handDetail ?? null]).toEqual([null, false, null]);
    }
    if (secondHand) {
      expect(command().touch).toBeNull();
      expect([margin.noOtherPointer(), command().rest, taps.other(Number.NaN), core.ui().handDetail ?? null])
        .toEqual([true, null, false, null]);
    }
    expect([seen(), picks()]).toEqual([prior, before]);
    return tap;
  }
  function choose(s: Shot) {
   const prior = seen(), id = 'card:0', tap = press(s, id);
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

  const k = lay.pxPerUnit;
  expect(Number.isFinite(k) && k > 0 && core.window().touch).toBe(true);
  // Text 100, first hand: use the native rows and their visible children,
  // never today's bound hand as its own reference. No H2 plate at 100.
  type Els = LayoutFile['elements'];
  const all = (es: Els): Els => es.flatMap(e => [e, ...all(e.children ?? [])]);
  const rows = all(base.elements).filter(e => !e.hidden && e.role === 'row' && e.name.startsWith('card '));
  const last = rows[rows.length - 1];
  if (last?.state !== undefined && rows.slice(0, -1).some(r => r.state === last.state)) rows.pop();
  expect(rows.length).toBeGreaterThan(0);
  const start = Math.min(...rows.map(r => r.box![1]! + Math.min(0,
    ...(r.children ?? []).flatMap(c => !c.hidden && c.box ? [c.box[1]!] : []))));
  const feet = platesOf(base.elements).map(p => p.plate.box!).filter(r => r[1]! < start);
  const minimum = start - Math.max(...feet.map(r => r[1]! + r[3]!));
  expect(Number.isFinite(minimum) && minimum > 0).toBe(true);
  expect(list(native(second, 100))).toEqual([]);

  let sheetDue = false;
  type Y1324Phase = 'held card' | 'lifted card' | 'lifted tool';
  function read(no: number, file: LayoutFile, due: string[], prior: string[], phase?: Y1324Phase) {
    const why = 'ipad ' + pct + ' H' + no, history = picks();
    expect(seen()).toEqual(prior);
    expect(firstHandLesson(state, core.ui())).toEqual(due.length ? { moment: no === 1 ? first : second, keys: no === 1 ? pair : due } : null);
    const s = present(), { controls, items } = s.page, ink = inspect(s, lay.safe);
    expect([seen(), picks(), core.ui().handMoment?.name]).toEqual([prior, history, 'rest']);
    expect(s.host).not.toBe('seal fallback');
    if (pct === 150) {
      const tokenExpected = no === 1 ? phase !== 'lifted tool' : phase === undefined;
      expect([!!s.frame, hand()!.handNo, hand()!.op, core.ui().lesson?.device, command().mixed,
        command().fingerLast, !!command().touch], why + ' ' + (phase ?? 'arrival'))
        .toEqual([true, no, 1, device, false, true, tokenExpected]);
      if (!tokenExpected) expect(command().touch).toBeNull();
      if (no === 2) {
        expect(s.host).toBe('ordinary');
        if (phase === undefined) {
          expect(carried).not.toBeNull();
          expect(command().touch).toBe(carried);
        }
      }
      if (phase !== 'held card')
        expect([command().rest, taps.other(Number.NaN), core.ui().handDetail ?? null]).toEqual([null, false, null]);
      if (no === 1) {
        expect(s.host).toBe('tablet');
        expect(platesOf(s.laid.elements).map(p => p.plate)).toMatchObject(opening.elements);
        const printed = items.flatMap(i => i.kind === 'text' && i.alpha > 0 && i.color.alpha > 0
          && clean(i.text) === clean(words(FIRST_CARD)) ? [i] : []);
        expect(printed).toHaveLength(1);
        expect(printed[0]!.told).toHaveLength(2);
        expect(printed[0]!.clip).toBeUndefined();
        expect(printed[0]!.fit ?? 1).toBe(1);
      }
    }
    if (due.length) expect.soft(!!s.frame, why + ' receipt').toBe(true);
    expect.soft(core.handSubmittedPair(), why).toBe(due.length === 2);
    expect.soft([ink.named, ink.printed, ink.visible, ink.collisions], why).toEqual([due, due, due, []]);
    const plates = platesOf(file.elements);
    expect.soft(ink.plates, why).toHaveLength(plates.length);
    expect.soft(items.filter(i => i.kind === 'rect' && i.piece?.part === 'plate.lesson' && i.alpha > 0), why)
      .toHaveLength(plates.length);
    const cards = controls.filter(c => !c.unseen && c.id.startsWith('card:'));
    expect(new Set(cards.map(c => c.id))).toEqual(new Set(['card:0', 'card:1', 'card:2']));
    expect(controls.filter(c => !c.unseen && c.id.startsWith('run.card.tool_'))).toHaveLength(4);
    const top = Math.min(...cards.flatMap(c => [c.drawn.y, ...c.over.map(i => i.rect.y)]));
    expect(Number.isFinite(top)).toBe(true);
    // 038: hint instead of lessons. Box clearance, not measured cap ink.
    const hint = clean(words('run.card.hint_read_all'));
    const hints = items.filter(i => i.kind === 'text' && i.alpha > 0 && clean(i.text) === hint);
    expect.soft(hints, why).toHaveLength(due.length ? 0 : 1);
    for (const i of hints) if (i.kind === 'text')
      expect.soft(i.sizePx > 0 && i.color.alpha > 0 && !i.fade && !i.ends && inside(i.rect, lay.safe)
        && (!i.clip || inside(i.rect, i.clip)) && clean((i.told ?? [i.text]).join(' ')) === hint
        && (i.told?.length ?? 1) <= i.lines && i.rect.y + i.rect.height <= top
        && !items.slice(items.indexOf(i) + 1).some(v => covers(v, i.rect)), why + ' hint').toBe(true);
    for (const { plate, lines } of plates) {
      const [x, y, width, height] = plate.box!;
      const want = pinnedRect(lay, { x, y, width, height }, 'top_left');
      want.x += lay.block.x - lay.safe.x;
      want.y += lay.block.y - lay.safe.y;
      for (const l of lines) {
        const key = l.text_key!, value = clean(words(key));
        const found = items.flatMap((i, n) => i.kind === 'text' && i.alpha > 0 && i.color.alpha > 0
          && clean(i.text) === value && clean((i.told ?? [i.text]).join(' ')) === value
          && (i.told?.length ?? 1) <= i.lines && !i.fade && !i.ends
          ? ink.plates.filter(r => inside(i.rect, r) && items.slice(0, n).some(j => j.rect === r)) : []);
        expect.soft(found, why + ' complete ' + key).toHaveLength(1);
        for (const r of found) {
          const off = Math.max(...(['x','y','width','height'] as const).map(d => Math.abs(r[d] - want[d]))) / k;
          expect.soft(off, why + ' native box ' + key).toBeLessThan(0.5);
          expect.soft(controls.some(c => overlaps(c.hit, r)), why + ' hit ' + key).toBe(false);
          if (no === 1 && (r.y < top || key === FIRST_CARD))
            expect.soft((top - r.y - r.height) / k, why + ' tag gap ' + key).toBeGreaterThanOrEqual(minimum - 1e-7);
        }
      }
    }
    if (no === 2) {
      const h = hand()!, faces = captureHandFaces(state);
      const read = phase === 'held card' && sheetDue;
      expect(faces.map(o => o.card.item)).toEqual(['censer', 'iron_bulwark', 'longbow']);
      expect(core.ui().handOpen).toBe(0);
    const has = (value: string, area = lay.safe) => items.filter((i, n) => i.kind === 'text' && i.alpha > 0
     && i.color.alpha > 0 && i.sizePx > 0 && clean(i.text) === clean(value)
     && clean((i.told ?? [i.text]).join(' ')) === clean(value) && (i.told?.length ?? 1) <= i.lines
     && inside(i.rect, area) && inside(i.rect, lay.safe) && (!i.clip || inside(i.rect, i.clip))
     && !i.fade && !i.ends && !items.slice(n + 1).some(v => covers(v, i.rect)));
    expect.soft(has(words(CARD_TOOLS)), why + ' complete wording').toHaveLength(1);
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
    }
    return s;
  }
  function measured(no: number, file: LayoutFile, due: string[], prior: string[]) {
    let page = read(no, file, due, prior);
    if (pct !== 150) return page;
    const active = hand()!, delay = settingNumber('level_up_long_press_s');
    const stamp = () => JSON.stringify([hand(), state.build, state.xp, state.charges, core.replay()!.inputs,
      core.ui().handOpen, core.ui().lessonsSeen, core.handSubmittedPair()]);
    const targets = (s: Shot) => s.page.controls.map(t => [t.id, t.name, t.hit, t.drawn, t.enabled, t.unseen]);
    const fixed = structuredClone(targets(page)), frozen = stamp();
    const unchanged = () => {
      expect(hand()).toBe(active);
      expect(stamp()).toBe(frozen);
      expect(seen()).toEqual(prior);
    };
    const reread = (phase: Y1324Phase) => {
      const result = read(no, file, due, prior, phase);
      expect(targets(result)).toEqual(fixed);
      unchanged();
      return result;
    };
    expect(core.ui().handOpen).toBe(0);
    for (const id of ['run.card.tool_reroll', 'card:2']) {
      const card = id === 'card:2';
      const lift = press(page, id, delay, (name, contact) => {
        unchanged();
        core.handRested(delay / 2);
        expect(core.ui().handDetail ?? null).toBeNull();
        // Arm the real reader on its contact frame. A tool rest belongs
        // to the ordinary caption route, not the card-only Bay grip.
        const show = () => {
          contact();
          if (card) reread('held card');
          else {
            const tool = present();
            expect(tool.host).not.toBe('seal fallback');
            expect(targets(tool)).toEqual(fixed);
            unchanged();
          }
          contact();
        };
        show();
        core.handRested(delay);
        const detail = card ? { card: 2 } : { tool: name };
        expect(core.ui().handDetail).toEqual(detail);
        unchanged();
        sheetDue = true;
        show();
        expect(core.ui().handDetail).toEqual(detail);
        sheetDue = false;
      });
      expect(lift).toBeNull();
      expect(core.ui().handDetail ?? null).toBeNull();
      unchanged();
      page = reread(card ? 'lifted card' : 'lifted tool');
    }
    return page;
  }
  const charges = { ...state.charges };
  settle(1);
  expect(picks()).toEqual([]);
  choose(measured(1, opening, one, []));
  expect(state.charges).toEqual(charges);
  expect([seen(), picks(), state.xp.handQueue]).toEqual([one, [0], []]);
  expect(state.build.weapons.map(w => w.item)).toContain('knight_lance');
  route.leave();
  current = shown = undefined;
  const tick = state.clock.tick, need = xpNeed(state.xp.level);
  expect(state.xp.current).toBeLessThan(need);
  advance(() => !!hand(), true);
  settle(2);
  expect(state.clock.tick).toBeGreaterThan(tick);
  expect(core.replay()!.inputs.some(i => i.type === 'steer' && (i.x || i.y))).toBe(true);
  expect(hand()!.cost).toBe(need);
  expect(state.build.weapons.map(w => w.item)).not.toContain('censer');
  choose(measured(2, b, two, one));
  expect(state.charges).toEqual(charges);
  expect(native(first, pct)).toEqual(a);
  expect(native(second, pct)).toEqual(b);
  expect(native(first, 100)).toEqual(base);
  expect(touchFirst150).toEqual(generatedFirst);
  expect([seen(), picks()]).toEqual([pair, [0, 0]]);
  expect(state.build.weapons.map(w => w.item)).toContain('censer');
}
it('iPad 150: Reroll read on both hands, native Tools, Longbow and restored Censer pick', () => tablet19(150));

import { parsePaint } from '../../src/ui/compose';
import styles from '../../src/data/ui/styles.json';
import { ticksOf } from '../../src/sim/contract/index';

// The launch rectangle belongs to the submitted Tracery page, not to a
// fresh ordinary rebind. No test-only invocation of a flight decorator.
function tabletWeaponTap(calm: boolean, interrupt?: 'cancel' | 'cross') {
  const pct = 125;
  const core = createCore({ seed: SEED, window: windowOf(family), handMoment: true, resultsRise: true, deviceReduceMotion: calm,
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
  let stale = false;
  const live = () => ({ input: command(), page: current?.page ?? null, frame: current?.frame ?? null, stale });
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
   const normal = bound(screen.id, room.file, state, facts, !core.fixed(), room.sibling, view, flashing, 'presenter');
   const dressed = underBanner(screen.id, core.saveStands(), normal, get)!;
   const ordinary = state ? overRide(dressed) : withPaintings(dressed, cut);
   const keyOf = (host: LayoutFile) => JSON.stringify([screen, false, lay, pct, options.scroll, core.saveStands(),
    host === file ? 0 : host.elements]);
   const opts = { ...options, overScene: state !== null };
   const make = (f: LayoutFile) => compose(f, lay, opts);
   const draw = { core, room, state, facts, view, flashing, command, page: current?.page ?? null, frame: current?.frame ?? null };
   const onHand = screen.id === HAND_STANDARD.id;
   const choice = onHand ? filigree(ordinary, draw, keyOf, opts) : null;
   const plan = choice?.fitted;
   let host = plan ? 'tablet' : 'ordinary';
   let laid = plan?.laid ?? choice?.ordinary ?? ordinary;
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
   const prior = seen(), s = refresh(), rendered: Composed[] = [];
   focus.sees(core.screen());
   let before = false, after = false;
   const { id: routeId, moment } = core.screen();
   // The held wave file calls itself UI56; the live router calls it hud.
   const sourceId = routeId === 'hud' && moment === 'hud_wave'
    && s.source === loadedLayout(routeId, moment, family, pct) ? 'UI56' : routeId;
   const available = () => (after ? shown === s && rendered[0] === s.page : current === s)
    && core.screen().moment === moment && core.layout() === lay && forms.state(family, pct) === 'held'
    && !core.halted() && !core.holding() && !core.asking() && !core.fading() && !core.fixed()
    && !core.banner() && !core.ui().controllerLost && core.screen().id === routeId && sourceId === s.source.screen_id;
   const display = {
    visible() {
     const ok = available() && (!rendered.length || shown === s);
     if (rendered.length) after = ok; else before = ok;
     return ok;
    },
    render(page: Composed) { expect(seen()).toEqual(prior); rendered.push(page); shown = s; return page; },
   };
   if (s.frame) {
    // Choice can still have a seal, but is never a fresh lesson receipt.
    const opening = core.ui().handMoment?.name === 'rest';
    if (opening) expect(s.frame.current(s.source, s.page)).toBe(true);
    route.submit(s.frame, s.page, display);
    if (opening) expect([before, after]).toEqual([true, true]);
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
  const ready = () => hand()?.handNo === 1 && !state.run.frozen && state.run.gateTick >= hand()!.inputFrom
    && core.ui().handMoment?.name === 'rest';
  for (let n = 0; n < limit && !ready(); n++) if (!core.step()) break;
  expect(ready()).toBe(true);
  expect(core.screen()).toMatchObject(HAND_STANDARD);
  const h = hand()!, chosen = 1, id = 'card:' + chosen, item = 'blight_curse';
  const cards = structuredClone(h.cards), charges = structuredClone(state.charges);
  const weapons = structuredClone(state.build.weapons), place = weapons.length;
  const dealt = h.cards.slice(), relics = structuredClone(state.build.relics), spent = state.stats.cards;
  expect([h.op, state.xp.handQueue, core.ui().lesson?.device, core.ui().handMode, core.handSubmittedPair()])
    .toEqual([1, [], 'touch', 'pick', false]);
  expect(cards.map(c => c.item)).toEqual(['knight_lance', item, 'relic_trolls_heart']);
  expect(cards[chosen]).toMatchObject({ kind: 'weapon', rank: 1, isNew: true, held: false });
  expect(weapons.some(w => w.item === item)).toBe(false);
  function unchanged() {
    expect([seen(), picks(), state.charges, state.build.weapons]).toEqual([[], [], charges, weapons]);
    expect(hand()).toBe(h);
    expect([state.stats.cards, state.build.relics, h.cards]).toEqual([spent, relics, cards]);
    expect(core.ui().handDetail ?? null).toBeNull();
  }
  unchanged();
  const opening = present(), row = opening.page.controls.find(t => t.id === id)!;
  expect([opening.host, !!opening.frame, core.handSubmittedPair(), inspect(opening, lay.safe).visible])
    .toEqual(['tablet', true, true, pair]);
  expect(row).toMatchObject({ name: 'card ' + item, enabled: true, unseen: false });
  const address = itemAddress(item);
  const portraits = (page: Composed) => page.items.flatMap(i =>
    i.kind !== 'text' && i.art?.address === address && i.alpha > 0 ? [i] : []);
  const originals = portraits(opening.page);
  expect(originals).toHaveLength(1);
  const from = structuredClone(originals[0]!.rect);
  expect(inside(from, row.drawn)).toBe(true);
  const slot = opening.source.elements.find(e => e.name === 'weapon slot ' + (place + 1))!;
  expect(slot).toMatchObject({ pin: 'top_left', part: 'slot.hud' });
  const [x, y, width, height] = slot.box!;
  const to = pinnedRect(lay, { x, y, width, height }, 'top_left');
  const slots = (page: Composed) => page.items.flatMap(i =>
    i.kind !== 'text' && i.piece?.part === 'slot.hud' && i.alpha > 0 ? [i.rect] : []);
  const gear = structuredClone(slots(opening.page));
  expect(gear).toHaveLength(12);
  expect(gear).toContainEqual(to);
  expect([place, slot.name, gear[place], slot.box]).toEqual([1, 'weapon slot 2', to, [58, 104, 44, 44]]);
  // Light the full plate, but fly to the inset confirmed by the first live field below.
  const inset = pinnedRect(lay, { x: x + 4, y: y + 4, width: 36, height: 36 }, 'top_left');
  const visible = (i: Item) => i.alpha === 1 && inside(i.rect, lay.safe) && (!i.clip || inside(i.rect, i.clip));
  function native(page: Composed) {
    const plate = page.items.findIndex(i => i.kind !== 'text' && i.piece?.part === 'slot.hud'
      && visible(i) && JSON.stringify(i.rect) === JSON.stringify(to));
    return portraits(page).filter(i => plate >= 0 && page.items.indexOf(i) > plate && visible(i)
      && i.art?.fit === 'contain' && i.art.darken === 0 && inside(i.rect, to) && JSON.stringify(i.rect) === JSON.stringify(inset));
  }
  const gearInk = (page: Composed, extra?: Item) => gear.map(r => page.items.flatMap(i =>
    i.kind !== 'text' && i !== extra && i.alpha > 0 && inside(i.rect, r) && (i.art || i.piece?.part === 'pips')
      ? [[i.rect, i.art, i.piece?.state, i.alpha, visible(i)]] : []));
  const originalInk = structuredClone(gearInk(opening.page));
  expect(originalInk[place]).toEqual([]);
  const cues = (s: Shot) => s.laid.elements.filter(k => / (in flight|slot lit)$/.test(k.name))
    .map(k => k.name.endsWith(' in flight') ? 'flight' : 'lit');
  const gold = parsePaint(styles.focus_ring.gold)!.color;
  const rings = (page: Composed) => page.items.flatMap(i =>
    i.kind !== 'text' && !i.piece && !i.fill && i.stroke?.color === gold && i.stroke.alpha > 0
      && i.alpha > 0 && i.strokeW > 0 ? [i] : []);
  expect(rings(opening.page)).toEqual([]);
  unchanged();

  function press(base: Shot, target: string) {
    const at = centre(base.page, target), e = finger(), pointerId = e.pointerId;
    margin.down(e, at);
    expect(core.pressed(at)).toBe(true);
    const gate = route.down(e, at);
    if (!gate) throw new Error('No fitted tablet press');
    core.setRideDevice('touch');
    const down = hit(refresh().page, at)!;
    expect(down).toBe(base.page.controls.find(c => c.id === target));
    const landing = gate(e, at, down);
    if (!landing) throw new Error('No live landing');
    expect(core.handRest(down)).toBe(true);
    touch = landing.touch;
    const screen = core.screen();
    taps.begin({ pointer: pointerId, id: target, screen: screen.id + '/' + screen.moment, ...at,
      along: (at.x - down.drawn.x) / down.drawn.width });
    const held = { pointer: pointerId, id: target, enabled: down.enabled };
    rest = held;
    unchanged();
    return { at, e, pointerId, landing, held };
  }
  let base = opening;
  if (interrupt) {
    const checkRest = (s: Shot) => {
      unchanged();
      expect(hand()).toBe(h);
      expect([h.op, h.cards, core.ui().handMoment?.name, core.handSubmittedPair()]).toEqual([1, cards, 'rest', true]);
      expect([s.host, inspect(s, lay.safe).visible, slots(s.page)]).toEqual(['tablet', pair, gear]);
      expect(gearInk(s.page)).toEqual(originalInk);
      expect(s.laid.elements.filter(k => / (in flight|slot lit)$/.test(k.name))).toEqual([]);
      expect(rings(s.page)).toEqual([]);
      expect(portraits(s.page).map(i => i.rect)).toEqual([from]);
    };
    const crossed = interrupt === 'cross';
    const first = press(opening, crossed ? 'card:0' : id);
    expect(core.step()).toBe(true);
    const redraw = present();
    expect(redraw.page).not.toBe(opening.page);
    checkRest(redraw);
    expect(taps.waits(first.pointerId)).toBe(true);
    // UP can be the first event away from the landing. CANCEL has no endpoint.
    const end = crossed ? centre(redraw.page, id) : null;
    margin.up(first.e, crossed);
    rest = null;
    if (end) expect(taps.stays(first.pointerId, end.x, end.y, (a, b) => stick.rests(a, b))).toBe(false);
    const rejected = releaseHand(core, taps, first.held, first.pointerId, crossed, 0, point => {
      const on = hit(refresh().page, point);
      return on && first.landing.allow(first.e, on) ? on : null;
    }, end);
    expect(rejected).toBeNull();
    expect(taps.other(Number.NaN)).toBe(false);
    unchanged();
    expect(core.step()).toBe(true);
    base = present();
    checkRest(base);
  }
  const { at, e, pointerId, landing, held } = press(base, id);
  margin.up(e, true);
  rest = null;
  expect(taps.stays(pointerId, at.x, at.y, (a, b) => stick.rests(a, b))).toBe(true);
  const tap = releaseHand(core, taps, held, pointerId, true, 0, point => {
    const on = hit(refresh().page, point);
    return on && landing.allow(e, on) ? on : null;
  }, at);
  expect(tap).toMatchObject({ pointer: pointerId, id, ...at });
  unchanged();
  focus.press(core.screen(), id);
  expect(core.act(id, tap!.along)).toBe('input');

  const wait = settingNumber('level_up_choice_fly_from_s');
  const start = ticksOf(wait), end = ticksOf(wait + settingNumber('level_up_choice_fly_s'));
  const steps = ticksOf(settingNumber('level_up_choice_s'));
  expect(start > 0 && start + 1 < end && end < steps && steps < limit).toBe(true);
  expect([start, end, steps]).toEqual([8, 23, 24]);
  const arrivals: Rect[] = [];
  let lastFlight: Rect | undefined;
  const faults: string[] = [];
  for (let step = 0; step < steps; step++) {
    expect(core.step()).toBe(true);
    const m = core.ui().handMoment!;
    expect(m).toMatchObject({ name: 'choice', by: 'pick', chosen, step, steps, before: cards });
    const fly = !calm && step >= start && step < end;
    const t = fly ? (step - start) / (end - start) : null;
    expect([m.parts.flight, m.parts.slotLit]).toEqual([t, calm]);
    expect(m.before!.every((card, i) => card === dealt[i])).toBe(true);
    const shot = present(), { page } = shot;
    expect([shot.host, shot.source === opening.source]).toEqual(['ordinary', true]);
    unchanged();
    const why = (calm ? 'reduced ' : 'normal ') + step + '/' + steps;
    const art = portraits(page), lights = rings(page);
    const arrive = !calm && step === end;
    expect(cues(shot), why).toEqual(calm ? ['lit'] : fly ? ['flight'] : []);
    const free = page.items.flatMap(i => i.kind !== 'text' && i.art && i.fill?.alpha === 0 && i.alpha > 0 ? [i] : []);
    const restArt = native(page);
    if (restArt.length !== Number(arrive)) faults.push(why + ' native arrivals=' + restArt.length);
    if (arrive) arrivals.push(...restArt.map(i => structuredClone(i.rect)));
    const extra = fly ? free[0] : arrive ? restArt[0] : undefined;
    if (free.length > 1 || free.some(i => i !== extra)) faults.push(why + ' unexpected free art');
    expect(gearInk(page, extra), why).toEqual(originalInk);
    if (JSON.stringify(slots(page)) !== JSON.stringify(gear)) faults.push(why + ' HUD moved');
    if (lights.length !== Number(calm) || lights.some(i => !visible(i) || JSON.stringify(i.rect) !== JSON.stringify(to)))
      faults.push(why + ' wrong slot light');
    // The original stays on the fading face. A matching row, even when
    // it is the only one left on the screen, is not a second picture.
    const face = Number(m.parts.cards[chosen]!.light > 0);
    if (art.length !== face + Number(fly) + Number(arrive)) faults.push(why + ' Blight copies=' + art.length);
    const light = 1 - (calm ? Math.min(step / 9, 1) : Math.max(0, step - 12) / 12);
    expect(m.parts.cards[chosen]!.light, why).toBeCloseTo(light, 10);
    const rowArt = art.filter(i => i !== extra);
    // A hidden preceding card no longer takes a control number. Follow the named face.
    if (rowArt.length !== face || rowArt.some(i => Math.abs(i.alpha - light) > 1e-5
      || !page.controls.some(c => c.name === row.name && inside(i.rect, c.drawn)))) faults.push(why + ' wrong fading face');
    if (t !== null) {
      const s = t * t * (3 - 2 * t);
      const match = art.filter(i => visible(i) && (['x', 'y', 'width', 'height'] as const).every(k =>
        Math.abs(i.rect[k] - (from[k] * (1 - s) + inset[k] * s)) < 1e-5));
      if (!match.length || (t > 0 && match.length !== 1)) faults.push(why + ' missing or duplicate flight');
      if (free.length !== 1 || !match.includes(free[0]!) || free[0]!.art?.fit !== 'contain')
        faults.push(why + ' flight not distinct from face');
      if (free.length === 1) {
        const r = free[0]!.rect;
        if (step === end - 1) lastFlight = structuredClone(r);
        for (const [axis, size] of [['x', 'width'], ['y', 'height']] as const) {
          const centre = (box: Rect) => box[axis] + box[size] / 2;
          if (Math.abs(centre(r) - (centre(from) * (1 - s) + centre(to) * s)) > 1e-5)
            faults.push(why + ' wrong flight centre ' + axis);
        }
      }
    }
  }
  expect(core.step()).toBe(true);
  expect(hand()).toBeNull();
  expect([picks(), seen(), state.charges]).toEqual([[chosen], pair, charges]);
  expect(state.build.weapons).toHaveLength(place + 1);
  expect(state.build.weapons[place]).toMatchObject({ item, rank: 1 });
  // No intervening step or hand-made bind: this must be the very first live field picture.
  expect(core.screen()).toMatchObject({ id: 'hud', moment: 'hud_wave' });
  const field = present(), hud = field.page;
  expect(field.source).toBe(loadedLayout('hud', 'hud_wave', family, pct));
  expect([field.host, field.frame, core.ui().handMoment, state.run.overlay]).toEqual(['ordinary', null, null, null]);
  expect(hud.controls.some(c => /^(card:|run\.card\.tool_)/.test(c.id))).toBe(false);
  expect([slots(hud), cues(field), rings(hud)]).toEqual([gear, [], []]);
  const boundArt = native(hud);
  expect([portraits(hud).length, boundArt.length]).toEqual([1, 1]);
  if (!calm && JSON.stringify(arrivals) !== JSON.stringify(boundArt.map(i => i.rect)))
    faults.push('normal 23: arrival differs from first field art');
  if (!calm) {
    // One of 15 intervals remains: 1 - smoothstep(14/15) = 43/3375.
    const intervals = end - start;
    const remaining = (3 * intervals - 2) / (intervals ** 3);
    for (const size of ['width', 'height'] as const) {
      const bound = Math.abs(from[size] - boundArt[0]!.rect[size]) * remaining + 1e-5;
      if (!lastFlight || arrivals.length !== 1 || !(Math.abs(lastFlight[size] - arrivals[0]![size]) <= bound))
        faults.push('normal 22→23: missing handoff or excessive change in ' + size);
    }
  }
  const ink = gearInk(hud);
  expect(ink.filter((_, i) => i !== place)).toEqual(originalInk.filter((_, i) => i !== place));
  const pips = hud.items.flatMap(i => i.kind !== 'text' && i.piece?.part === 'pips' && i.alpha > 0
    && inside(i.rect, to) ? [i] : []);
  expect(ink[place]).toHaveLength(6);
  expect(pips.map(i => visible(i) && i.piece?.state)).toEqual(['diamond filled', ...Array(4).fill('diamond empty')]);
  const worn = (row: typeof weapons) => row.map(w => [w.item, w.rank, w.form, w.since]);
  expect(worn(state.build.weapons.slice(0, place))).toEqual(worn(weapons));
  expect(worn(state.build.relics)).toEqual(worn(relics));
  expect([picks(), seen(), state.charges, state.stats.cards]).toEqual([[chosen], pair, charges, spent + 1]);
  expect.soft(faults, calm ? 'reduced' : 'normal').toEqual([]);
}
it('iPad 125 touch: earned H1 Blight tap flies to its weapon slot or lights only that slot through close', async () => {
  await widths();
  tabletWeaponTap(false);
  tabletWeaponTap(true);
});
it('iPad 125 touch: cancelling held Blight leaves both tips and no cue until a fresh tap flies once', async () => {
  await widths();
  tabletWeaponTap(false, 'cancel');
});
it('iPad 125 touch: lifting Lance over Blight spends nothing and only a fresh Blight tap lights the slot', async () => {
  await widths();
  tabletWeaponTap(true, 'cross');
});
