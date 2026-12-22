// A fresh opened save, stock title binding, touch ownership and visible app receipts.
// This exercises the register and synchronous surface, not a DOM, textures or GPU.
import '../ui/fit/limit-loop';
import { settingNumber } from '../../src/data/index';
import { SKIP_FLOOR_XP } from '../../src/sim/cards/index';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { Focus } from '../../src/app/inputs/intents';
import { playerStick, Thumbs } from '../../src/app/inputs/touch';
import { ThumbWire } from '../../src/app/thumb-wire';
import { stickRest } from '../../src/app/stick-look';
import { marginalia } from '../../src/app/hand-marginalia';
import { clerestoryRoute } from '../../src/app/hand-clerestory-route';
import { tabletRoute, tabletTouch, tabletThumbs, type TabletLift } from '../../src/app/hand-terrace';
import type { HandFrame } from '../../src/app/hand-submit';
import type { LayoutFile } from '../../src/ui/layouts';
import { beforeAll, expect, it } from 'vitest';
import { BACK, createCore, releaseHand, type Core } from '../../src/app/core';
import { TapWatch } from '../../src/app/inputs/tap';
import { underBanner } from '../../src/app/leave-banner';
import { overRide, withPaintings } from '../../src/app/title-art';
import { xpNeed } from '../../src/sim/cards/xp';
import { STEER_GRID } from '../../src/sim/contract/inputs';
import { iconWidth } from '../../src/ui/beside';
import { firstHandLesson } from '../../src/ui/binders/first-hand-lesson';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { restData } from '../../src/app/hand-moment/data';
import { platesOf } from '../../src/ui/binders/teach_captions';
import { CARD_TOOLS, FIRST_CARD, HAND_MOMENTS, screens } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { compose, type Composed, type Item } from '../../src/ui/compose';
import { formMoment, HAND_STANDARD } from '../../src/ui/flow';
import { COMMITTED, COMMITTED_FAULTS, rowOf, wellOf, lay as resolvePiece } from '../../src/ui/kit-register';
import { loadedLayout, loadLayout } from '../../src/ui/layouts';
import { captureHandFaces } from '../../src/ui/binders/g2/hand-face';
import { itemAddress } from '../../src/ui/item-art';
import inputs from '../../src/ui/lay-hand.inputs.json';
import { widths } from '../../src/ui/own-words';
import { blockRect, pinnedRect, type Rect } from '../../src/ui/window-rule';
import { handPointer } from '../../src/app/hand-pointer';
import { handPressKey } from '../../src/app/hand-baton';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, SEED } from './helpers';

const family = 'upright_phone', pct = 150, lessons = [FIRST_CARD, CARD_TOOLS];
const seen = (c: Core) => (c.ui().lessonsSeen ?? []).filter(k => lessons.includes(k));
const hand = (c: Core) => {
  const h = c.state()!.run.overlay;
  return h?.kind === 'hand' ? h : null;
};
const text = (i: Item): i is Extract<Item, { kind: 'text' }> =>
  i.kind === 'text' && i.alpha > 0 && i.color.alpha > 0 && i.sizePx > 0;
const clean = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/gu, ' ').trim();
const right = (r: Rect) => r.x + r.width;
const foot = (r: Rect) => r.y + r.height;
const inside = (a: Rect, b: Rect) => b.x <= a.x && b.y <= a.y && right(a) <= right(b) && foot(a) <= foot(b);
const near = (a: Rect, b: Rect, gap = 0) => a.x < right(b) + gap && b.x < right(a) + gap
  && a.y < foot(b) + gap && b.y < foot(a) + gap;
const at = (p: Composed, q: { x: number; y: number }) => [...p.controls].reverse().find(t =>
  t.enabled && !t.unseen && q.x >= t.hit.x && q.x < right(t.hit) && q.y >= t.hit.y && q.y < foot(t.hit)) ?? null;
const centre = (b: Rect) => ({ x: b.x + b.width / 2, y: b.y + b.height / 2 });
beforeAll(async () => {
  await widths();
  await loadLayout('title', 'first_ride', family, pct);
  await loadLayout('hud', 'hud_wave', family, pct);
  await loadLayout(HAND_STANDARD.id, HAND_STANDARD.moment, family, pct);
  for (const m of Object.values(HAND_MOMENTS)) await loadLayout(screens[0], m, family, pct);
});

function advance(c: Core, done: () => boolean, pursue = false) {
  const limit = handLimit();
  for (let i = 0; i < limit && !done() && !c.state()!.run.end; i++) {
    if (pursue) {
      const { rider, field } = c.state()!;
      let nearest = Infinity, x = 0, y = 0;
      for (const gem of field.gems) {
        const dx = gem.pos.x - rider.pos.x, dy = gem.pos.y - rider.pos.y, d = Math.hypot(dx, dy);
        if (d > 0 && d < nearest) { nearest = d; x = dx / d; y = dy / d; }
      }
      c.steer(Math.round(x * STEER_GRID), Math.round(y * STEER_GRID));
    }
    c.step();
  }
  if (pursue) c.steer(0, 0);
  expect(done()).toBe(true);
}

function earn(c: Core, n: number, opened?: () => void) {
  const state = c.state()!, { current, level } = state.xp;
  expect([hand(c), state.xp.handsShown, state.xp.handQueue]).toEqual([null, n - 1, []]);
  // Read the live XP progression without replacing any callback or submitting sim inputs.
  const before = state.run.gateTick;
  advance(c, () => !!hand(c), n === 2);
  opened?.();
  advance(c, () => c.ui().handMoment?.name === 'rest' && state.run.gateTick >= hand(c)!.inputFrom);
  const h = hand(c)!;
  const gained = xpNeed(level) + state.xp.current - current;
  console.info('EARN', JSON.stringify({ n, level, current, gained, need: xpNeed(level), left: state.xp.current,
    gate: [state.run.gateTick, h.inputFrom], cards: h.cards, seen: seen(c), due: firstHandLesson(state, c.ui()) }));
  expect(state.run.gateTick).toBeGreaterThan(before);
  expect(gained).toBeGreaterThanOrEqual(xpNeed(level) - current);
  expect(state.run.gateTick).toBeGreaterThanOrEqual(h.inputFrom);
  expect([state.xp.level, h.handNo, h.op, h.cards.length]).toEqual([n + 1, n, 1, 3]);
  expect(c.screen()).toMatchObject(HAND_STANDARD);
  expect([c.window().width, c.window().height, c.window().deviceScale, c.layout().family,
    c.layout().pxPerUnit, c.store.textSizePct()]).toEqual([1179, 2556, 3, family, 3, pct]);
}


function bind(c: Core) {
  const state = c.state()!, facts = c.ui(), screen = c.screen(), lay = c.layout();
  const held = (id: string, moment: string) => loadedLayout(id, moment, family, pct);
  const sibling = (m: string) => held(screen.id, m);
  const file = sibling(formMoment(screen.id, screen.moment!, family, pct))!;
  const room = roomUnderBanner(screen.id, file, screen.moment, c.banner(), sibling);
  expect(room.file).toBe(loadedLayout(HAND_STANDARD.id, HAND_STANDARD.moment, family, pct));
  const original = bound(screen.id, room.file, state, facts, !c.fixed(), room.sibling, c.view(), c.flashing());
  const dress = (host: LayoutFile) => overRide(underBanner(screen.id, c.saveStands(), host, held)!);
  const ordinary = dress(original);
  const keyOf = (host: LayoutFile) => JSON.stringify([screen, false, lay, pct, {}, c.saveStands(), host === file ? 0 : host.elements]);
  const composePage = (host: LayoutFile) => compose(host, lay, { overScene: true, words, nameOf, scroll: {}, shut: c.shut,
    deviceScale: c.window().deviceScale, cut: p => COMMITTED.parts[p] !== undefined,
    well: (p, b) => wellOf(COMMITTED, p, b), iconWidth: (p, h) => iconWidth(COMMITTED, p, h) });
  return { room, state, facts, view: c.view(), flashing: c.flashing(), original, ordinary, keyOf, dress, composePage };
}

function title(c: Core, focus: Focus) {
  const screen = c.screen(), lay = c.layout();
  expect(screen).toMatchObject({ id: 'title', moment: 'first_ride' });
  expect([c.state(), lay.family, c.store.textSizePct(), c.window().touch]).toEqual([null, family, pct, true]);
  const get = (id: string, m: string) => loadedLayout(id, m, family, pct);
  const sibling = (m: string) => get(screen.id, m);
  const file = sibling(screen.moment!)!, cut = (p: string) => !!COMMITTED.parts[p];
  function refresh() {
    const room = roomUnderBanner(screen.id, file, screen.moment, c.banner(), sibling);
    const original = bound(screen.id, room.file, c.state(), c.ui(), !c.fixed(), room.sibling, c.view(), c.flashing());
    const laid = withPaintings(underBanner(screen.id, c.saveStands(), original, get)!, cut);
    return compose(laid, lay, { overScene: false, words, nameOf, scroll: {}, shut: c.shut, cut,
      deviceScale: c.window().deviceScale, well: (p, r) => wellOf(COMMITTED, p, r),
      iconWidth: (p, h) => iconWidth(COMMITTED, p, h) });
  }
  const page = refresh(), surface = {}, taps = new TapWatch(), stick = playerStick(k => c.store.setting(k));
  const thumbs = new Thumbs(1, k => c.store.setting(k)), pxPerPt = () => lay.scale * c.window().deviceScale;
  stick.fit(pxPerPt()); thumbs.fit(pxPerPt());
  const wire = new ThumbWire(thumbs, { pxPerPt, restAt: () => stickRest(c.window(), lay), rest: () => c.steer(0, 0) });
  let fingerLast = false, touch: ReturnType<typeof tabletTouch> = null;
  const live = () => ({ page, frame: null, stale: false, surface, losses: 0, pick: null, mouseAt: null,
    keysThere: false, blocked: tabletThumbs(thumbs) || stick.pointer !== null,
    input: { lastDevice: 'pointer' as const, fingerLast, touch, rest: null, taps, mixed: tabletThumbs(thumbs) } });
  const margin = marginalia(c, live), tablet = tabletRoute(c, live);
  const down = { pointerId: 1, pointerType: 'touch', isPrimary: true, type: 'pointerdown', button: 0, buttons: 1 };
  const ride = page.controls.find(t => t.id === 'menu.title.ride' && t.enabled && !t.unseen)!;
  const point = centre(ride.hit);
  expect(at(page, point)).toBe(ride);
  margin.down(down, point);
  expect(c.pressed(point)).toBe(true);
  expect(tablet.down(down, point)).toBeUndefined();
  c.setRideDevice('touch');
  touch = tabletTouch(c, down, page, null, point);
  fingerLast = true;
  const hit = at(refresh(), point)!;
  expect(hit.id).toBe(ride.id);
  focus.press(c.screen(), hit.id);
  // Outside a list, game.ts acts on DOWN. UP retires the pointer, never a second Ride.
  expect(c.act(hit.id, (point.x - hit.drawn.x) / hit.drawn.width)).toBe('screen');
  const up = { ...down, type: 'pointerup', buttons: 0 };
  margin.up(up, up.type === 'pointerup');
  wire.lifted(up.pointerId); stick.lifted(up.pointerId);
  expect([stick.pointer, thumbs.rides(), thumbs.aims(), taps.waits(up.pointerId)]).toEqual([null, null, null, false]);
  console.info('TITLE735', hit.id, down.type, up.type, JSON.stringify(point));
}

type Point = { x: number; y: number };
type Picture = { laid: LayoutFile; offers: ReturnType<typeof captureHandFaces>; visible: Extract<Item, { kind: 'text' }>[];
  source: LayoutFile; page: Composed; frame: HandFrame | null; key: string; fitted: boolean; shown: string[] };
type Rest = { id: string; enabled: boolean; pointer: number; allow?: TabletLift };

// Only the unscrolled, uncovered live hand. No wait, controller loss, prompt,
// slider or list here. The real app decisions run both before and after refresh.
function surface(c: Core, focus: Focus) {
  const taps = new TapWatch(), stick = playerStick(k => c.store.setting(k));
  stick.fit(c.layout().scale * c.window().deviceScale);
  let last: Picture | null = null, glass: Picture | null = null, stale = false;
  let rest: Rest | null = null, fingerLast = true, mouse: Point | null = null;
  let pick: { pointer: number; deal: string; id: string; along: number } | null = null;
  let touch: ReturnType<typeof tabletTouch> = null;
  const base = () => ({ page: last?.page ?? null, frame: last?.frame ?? null, stale });
  const thumbs = new Thumbs(1, k => c.store.setting(k));
  let padThere = false, lastDevice: 'pointer' | 'pad' = 'pointer';
  function pad() {
    padThere = true;
    c.setAttached({ controller: padThere });
    lastDevice = 'pad';
    c.setRideDevice('controller');
    const id = focus.peek(c.screen(), controls());
    c.handFocus(controls().find(t => t.id === id) ?? null);
  }
  const command = () => ({ mixed: padThere || tabletThumbs(thumbs) || mouse !== null || pick !== null, lastDevice, fingerLast, rest, taps, touch });
  function ordinaryContact(): boolean { return pointer.ordinaryRequested(); }
  const route = clerestoryRoute(c, () => ({ ...base(), ...command(), mixed: command().mixed || stick.pointer !== null || ordinaryContact(), key: last?.key ?? '', onHand: !!last }));
  const tablet = tabletRoute(c, () => ({ ...base(), input: command() }));
  const mount = {};
  const margin = marginalia(c, () => ({ ...base(), input: command(), keysThere: false, mouseAt: mouse,
    blocked: tabletThumbs(thumbs), surface: mount, losses: 0, pick }));
  const wire = new ThumbWire(thumbs, {
    pxPerPt: () => c.layout().scale * c.window().deviceScale,
    restAt: () => stickRest(c.window(), c.layout()), rest: () => c.steer(0, 0) });
  function turn() {
    if (!wire.turned(c.turnsLaid())) return;
    pointer.interrupt();
    pick = null;
    taps.drop();
    if (rest) { rest = null; c.handCancel(); }
  }
  function refresh(): Picture {
    stale = false;
    const r = bind(c), { room, ordinary } = r;
    let file: LayoutFile | null = null;
    const composePage = (laid: LayoutFile) => { file = laid; return r.composePage(laid); };
    function kitHolds(page: Composed) {
      expect(COMMITTED_FAULTS).toEqual([]);
      let count = 0;
      for (const i of page.items) if (i.kind === 'rect' && i.piece?.part.startsWith('plate.lesson')) {
        expect(rowOf(COMMITTED, i.piece)).not.toBeNull();
        expect(resolvePiece(COMMITTED, i.piece, i.rect).kind).not.toBe('stand_in');
        count++;
      }
      if (platesOf(file!.elements).some(t => !t.plate.hidden && t.lines.some(l => !l.hidden))) expect(count).toBeGreaterThan(0);
      return true;
    }
    // Production selector itself declines this size today; no private fit.
    const offer = route.plan({ ...r, ready: true, composePage, kitHolds, lackingKey: null });
    if (offer?.kind === 'wait') { stale = true; pointer.interrupt(); return last!; }
    if (offer?.kind === 'reuse') return last!;
    let page: Composed, key: string, frame: HandFrame | null;
    if (offer?.kind === 'install') {
      ({ next: page, key, receipt: frame } = offer);
      expect(frame.current(room.file, page)).toBe(true);
    } else {
      key = r.keyOf(ordinary);
      const seal = c.prepareHand(room.file, ordinary);
      if (last && key === last.key && pointer.reusableOrdinary() && (seal ? last.frame?.current(room.file, last.page) : last.frame === null)) return last;
      page = composePage(ordinary);
      kitHolds(page);
      frame = seal?.(page) ?? null;
    }
    const visible = page.items.filter(text);
    const shown = lessons.filter(k => visible.some(i => clean((i.told ?? [i.text]).join(' ')) === clean(words(k))));
    last = { laid: file!, offers: captureHandFaces(r.state), visible, page, frame, key, source: room.file, fitted: offer?.kind === 'install', shown };
    route.installed(page);
    pointer.installed(page, last.fitted);
    return last;
  }
  function draw(p: Picture, hidden = false, fault?: 'throw' | Composed) {
    expect(last).toBe(p);
    // The visible surface survives a purely decorative rebind. Page
    // identity is checked at both ends of submit, not guessed from glass.
    const visible = () => !hidden && !stale && !c.halted() && !c.holding() && !c.fading()
      && c.screen().id === HAND_STANDARD.id;
    let renders = 0;
    function render(page: Composed) {
      expect(page).toBe(p.page);
      expect(last).toBe(p);
      renders++;
      if (fault === 'throw') throw new Error('interrupted render');
      if (visible() && !fault) glass = p;
      return fault ?? page;
    }
    pointer.present(p.page, { visible, render }, surface => {
      if (p.frame) {
        expect(p.frame.current(p.source, p.page)).toBe(true);
        tablet.submit(p.frame, p.page, surface);
      } else { surface.render(p.page); tablet.leave(); }
    });
    expect(last).toBe(p);
    expect(renders).toBe(1);
  }
  const controls = () => stale || !last || c.fading() !== null ? [] : last.page.controls;
  const pointer = handPointer(c, false, HAND_STANDARD.id, route, refresh, controls, () => false, BACK,
    { taken: null, get composed() { return last?.page ?? null; }, get stale() { return stale; },
      busy: id => rest !== null || pick !== null || taps.waits(id) || taps.other(id) });
  const deal = () => handPressKey(c.screen(), c.state()?.run.overlay ?? null);
  const act = (id: string, along: number | undefined) => {
    focus.press(c.screen(), id);
    const opening = id.startsWith('card:') && c.ui().handOpen != null && id !== 'card:' + c.ui().handOpen;
    expect(c.act(id, along)).toBe(opening ? 'screen' : 'input');
    return id;
  };
  const move = (p: Point) => { mouse = p; fingerLast = false; };
  function down(pointerType: string, p: Point, pointerId = 2, isPrimary = true) {
    const e = { pointerId, pointerType, isPrimary, type: 'pointerdown', button: 0, buttons: 1 };
    const observed = margin.down(e, p);
    turn();
    const byMouse = pointerType === 'mouse';
    expect(c.pressed(byMouse ? undefined : p)).toBe(true);
    expect(tablet.down(e, p)).toBeUndefined();
    const gate = pointer.phoneDown(e, p);
    if (gate === null) return null;
    const priorFinger = lastDevice === 'pointer' && fingerLast;
    lastDevice = 'pointer';
    c.setRideDevice('touch');
    touch = stale || rest !== null || !priorFinger ? null : tabletTouch(c, e, base().page, base().frame, p);
    fingerLast = !byMouse;
    if (byMouse) move(p);
    expect(pointer.waitBackAt(p)).toBe(false);
    expect(last!.page.scrolls).toHaveLength(0);
    const hit = pointer.controlAt(p);
    const under = byMouse ? null : hit ?? pointer.controlAt(p, true);
    const landed = pointer.landing(gate, under);
    if (landed === null) return null;
    const along = hit ? (p.x - hit.drawn.x) / hit.drawn.width : 0;
    if (landed) {
      const { under, phoneAllow } = landed;
      taps.begin({ pointer: pointerId, id: under.id, screen: c.screen().id + '/' + c.screen().moment, ...p, along });
      rest = { pointer: pointerId, id: under.id, enabled: under.enabled, allow: phoneAllow };
      pointer.hold(rest, e);
      return 'rest:' + under.id;
    }
    if (!hit) return null;
    expect(byMouse).toBe(true);
    if (pointer.onHandCard(hit)) {
      pick = { pointer: pointerId, id: hit.id, deal: deal(), along };
      pointer.hold(pick, e);
      observed?.(pick);
      return 'pick:' + hit.id;
    }
    return 'acted:' + act(hit.id, along);
  }
  function up(pointerType: string, end: Point | null, pointerId = 2, seconds = 0, isPrimary = true) {
    const e = { pointerId, pointerType, isPrimary, type: end ? 'pointerup' : 'pointercancel', button: 0, buttons: 0 };
    margin.up(e, !!end);
    turn();
    if (pick?.pointer === pointerId) {
      const held = pick;
      pick = null;
      if (end && c.pressed() && held.deal === deal()) {
        const hit = pointer.controlAt(end);
        if (hit && hit.id === held.id && pointer.release(held, e, end, hit)) return act(hit.id, held.along);
      }
      return null;
    }
    if (rest?.pointer !== pointerId) return null;
    const held = rest;
    rest = null;
    if (end) taps.stays(pointerId, end.x, end.y, (dx, dy) => stick.rests(dx, dy));
    const tap = releaseHand(c, taps, held, pointerId, !!end, seconds, q => {
      const hit = pointer.controlAt(q) ?? pointer.controlAt(q, true);
      if (!pointer.release(held, e, q, hit)) return null;
      return hit && held.allow && !held.allow(e, hit) ? null : hit;
    }, end);
    return tap ? act(tap.id, tap.along) : null;
  }
  return { wire, thumbs, refresh, draw, move, down, up, pad, owner: () => rest, taps, glass: () => glass,
    stale: () => stale, current: () => last!, leave() { last = glass = null; } };
}

const ids = ['card:0', 'card:1', 'card:2', 'run.card.tool_reroll', 'run.card.tool_hold', 'run.card.tool_banish', 'run.card.tool_skip'];
const control = (p: Picture, id: string) => p.page.controls.find(t => t.id === id && !t.unseen)!;
const point = (p: Picture, id = ids[0]) => centre(control(p, id).hit);
const shape = (p: Picture) => p.page.controls.map(t => [t.id, t.name, t.enabled, t.unseen, t.drawn, t.hit]);

async function fresh() {
  const store = new Map<string, string>(), saves = createSaves({ door: memoryDoor(store) });
  expect(await saves.open()).toMatchObject({ status: 'saved', local: 'new' });
  expect(saves.account().first_ride).toEqual([]);
  expect(SEED).toBe(20261202);
  const c = createCore({ seed: SEED, window: { name: null, width: 1179, height: 2556,
    deviceScale: 3, touch: true, insets: { top: 0, right: 0, bottom: 0, left: 0 } }, handMoment: true, saves });
  expect(saves.rides()).toBe(0);
  expect(c.window().name).toBeNull();
  expect(c.fixed()).toBe(false);
  expect(c.layout().safe).toEqual({ x: 48, y: 48, width: 1083, height: 2460 });
  empty(saves.account().look);
  c.setTextSize(pct);
  const focus = new Focus();
  title(c, focus);
  expect(c.ui().look).toBe(saves.account().look);
  empty(c.ui().look);
  const app = surface(c, focus);
  const saved = () => saves.account().first_ride.filter(k => lessons.includes(k));
  const picks = () => c.replay()!.inputs.filter(i => i.type === 'pick');
  const snapshot = () => JSON.stringify([hand(c), c.state()!.xp, c.state()!.build, c.state()!.charges, c.replay()!.inputs, seen(c), saved()]);
  const opened = () => {
    const entry = app.refresh();
    expect(entry.fitted).toBe(false);
    expect(c.ui().handMoment?.name).not.toBe('rest');
    app.draw(entry);
    expect(app.glass()).toBe(entry);
    console.info('OPEN735', JSON.stringify([hand(c)!.handNo, c.state()!.run.gateTick, c.ui().handMoment?.name]));
  };
  const persist = async (keys: string[]) => {
    expect((await saves.retry()).saved).toBe(true);
    expect([seen(c), saved()]).toEqual([keys, keys]);
    const reopened = createSaves({ door: memoryDoor(new Map(store)) });
    expect(await reopened.open()).toMatchObject({ status: 'saved', local: 'loaded' });
    empty(reopened.account().look);
    expect(reopened.account().first_ride.filter(k => lessons.includes(k))).toEqual(keys);
  };
  return { c, app, snapshot, picks, saved, opened, persist };
}

function empty(look: unknown) {
  expect(Object.getPrototypeOf(look)).toBe(Object.prototype);
  expect(Reflect.ownKeys(look as object)).toEqual([]);
  expect(Object.getOwnPropertyDescriptors(look)).toStrictEqual({});
}

type Label = Picture['visible'][number];
const label = (t: Label) => clean((t.told ?? [t.text]).join(' '));
const legible = (t: Label, safe: Rect) => !t.clip && !t.ends && !t.fade && (t.fit ?? 1) === 1 && inside(t.rect, safe);
const say = (w: Picture['offers'][number]['effect']) => clean(words(w.key, w.vars));
type Check = (ok: boolean, note: string) => void;

// LR497(3), GAME-PLAN-text 116–117. A request for both candidates is
// not evidence that two captions belong in this particular opening.
function inspect(c: Core, p: Picture, key: string, check: Check, read = -1) {
  const lay = c.layout(), k = lay.pxPerUnit, safe = lay.safe;
  const box = ([x, y, width, height]: number[]) => blockRect(lay, { x, y, width, height });
  const parts = (id: string) => p.page.items.filter(i => i.kind === 'rect' && i.alpha > 0 && i.piece?.part === id);
  const ink = (s: string, within = safe) => p.visible.filter(t => label(t) === clean(s) && inside(t.rect, within) && legible(t, safe));
  const targets = ids.map(id => control(p, id)), cards = targets.slice(0, 3), tools = targets.slice(3);
  const plates = platesOf(p.laid.elements).filter(a => !a.plate.hidden);
  const plate = plates[0]?.plate.box && box(plates[0].plate.box);
  const lesson = ink(words(key));
  const taught = !!plate && plates.length === 1 && plates[0].lines.filter(t => !t.hidden).map(t => t.text_key).join() === key
    && lesson.length === 1 && inside(lesson[0].rect, plate) && inside(plate, safe)
    && p.shown.join() === key && !!p.frame?.current(p.source, p.page);
  check(taught, 'one submitted-capable lesson: ' + key);
  check(!ink(words('run.card.hint_read_all')).length, 'redundant hint');
  for (const t of targets) {
    check(t.enabled && Math.min(t.hit.width, t.hit.height) >= k * 48 && inside(t.hit, safe) && inside(t.drawn, safe), 'target ' + t.id);
    check(!targets.some(o => o !== t && near(t.hit, o.hit, k * 2)), 'hit clearance ' + t.id);
    if (plate) check(!near(plate, t.drawn, k * 2) && !near(plate, t.hit, k * 2), 'caption clearance ' + t.id);
  }
  for (const t of p.visible) check(legible(t, safe), 'cut: ' + label(t));
  const gear = p.laid.elements.filter(e => !e.hidden && e.part === 'slot.hud');
  const slots = parts('slot.hud'), xp = parts('bar.xp.track');
  check(gear.length === 12 && new Set(slots.map(i => JSON.stringify(i.rect))).size === 12 && slots.length === 12, 'twelve live gear slots: ' + slots.length);
  const build = c.state()!.build;
  for (const kind of ['weapon', 'relic']) for (let i = 0; i < 6; i++) {
    const e = gear.find(t => t.name === kind + ' slot ' + (i + 1));
    if (!e?.box) { check(false, 'missing ' + kind + ' ' + (i + 1)); continue; }
    const [x, y, width, height] = e.box;
    const r = pinnedRect(lay, { x, y, width, height }, 'top_left');
    const held = (kind === 'weapon' ? build.weapons : build.relics)[i];
    const art = p.page.items.flatMap(v => v.kind === 'rect' && v.alpha > 0 && v.art && inside(v.rect, r) ? [v.art.address] : []);
    check(slots.some(s => JSON.stringify(s.rect) === JSON.stringify(r)) && inside(r, safe)
      && !targets.some(t => near(t.drawn, r, 2*k)) && (!plate || !near(plate, r, 2*k)), 'slot position ' + e.name);
    check(JSON.stringify(art) === JSON.stringify(held ? [itemAddress(held.item)] : [])
      && parts('pips').filter(t => inside(t.rect, r) && t.kind === 'rect' && t.piece?.state?.includes('filled')).length === (held?.rank ?? 0), 'slot content ' + e.name);
  }
  const counts = [...parts('badge.count'), ...parts('badge.count.wide')];
  const extent = [...counts.map(t => t.rect), ...tools.flatMap(t => [t.hit, t.drawn, ...t.over.filter(i => i.alpha > 0).map(i => i.rect)])];
  const above = xp[0]?.rect.y / k, below = (lay.heightPx - Math.max(...extent.map(foot))) / k;
  check(xp.length === 1 && above === 16 && Math.abs(above - below) <= 1, 'outside margins ' + above + '/' + below);
  check(counts.length === 4 && extent.every(r => inside(r, safe) && (!plate || !near(plate, r, 2*k))), 'four safe counts');
  for (const [i, t] of tools.entries()) {
    const id = inputs.tools.order[i];
    const payout = Math.max(SKIP_FLOOR_XP, Math.floor(hand(c)!.cost * settingNumber('skip_xp_share')));
    const s = id === 'skip' ? words('run.card.tool_skip_xp', { xp: payout }) : String(c.state()!.charges[id as 'hold' | 'reroll' | 'banish']);
    check(counts.filter(b => near(t.drawn, b.rect) && ink(s, b.rect).length === 1).length === 1, 'tool ' + id + ': ' + s);
  }
  const rank = ink(words('run.card.badge_new'));
  const reading = read >= 0 && read < 3;
  check(rank.length >= 3 && rank.length <= (reading ? 4 : 3), 'New total ' + rank.length);
  for (const [i, card] of cards.entries()) {
    const o = p.offers[i], id = o.card.item!, name = nameOf(id);
    const owns = (t: Label) => at(p.page, centre(t.rect)) === card;
    check(rank.filter(owns).length === 1, name + ': one New');
    for (const s of [name, words(o.kindKey), ...o.badges.map(b => words(b)), ...(o.partners.length ? [words('run.card.partner_evo')] : [])])
      check(ink(s).filter(owns).length === 1, name + ' face: ' + s);
    const art = p.page.items.flatMap(v => v.kind === 'rect' && v.alpha > 0 && v.art && !v.clip && inside(v.rect, card.drawn) ? [v.art.address] : []);
    for (const item of [id, ...o.partners]) check(art.filter(a => a === itemAddress(item)).length === 1, name + ' art: ' + item);
    const pips = parts('pips').filter(v => inside(v.rect, card.drawn));
    check(pips.length === 5 && pips.filter(v => v.kind === 'rect' && v.piece?.state?.includes('filled')).length === o.card.rank, name + ' rank');
    // A named reading band can explain an intact card, never its neighbour.
    const entry = p.laid.elements.find(e => !e.hidden && e.children?.some(t => !t.hidden && t.name_id === id)
      && !e.name.startsWith('detail ') && e.name !== 'inspection' && e.role === 'read');
    const band = entry?.box && box(entry.box);
    for (const w of [o.effect, ...(o.mount ? [o.mount.gains] : [])]) {
      const s = say(w);
      check(ink(s).some(owns) || (!!band && ink(name, band).length === 1 && ink(s, band).length === 1), name + ': ' + s);
    }
  }
  if (read >= 0) {
    const detail = p.laid.elements.find(t => !t.hidden && (t.name === 'inspection' || t.name.startsWith('detail ')) && t.box);
    const area = detail?.box && box(detail.box);
    const o = p.offers[read];
    const needed = !o ? [words('run.card.help_' + inputs.tools.order[read - 3])] :
      [nameOf(o.card.item!), ...[o.rankWord, o.element, ...o.body.slice(1), o.partner, o.mount?.stageWord, o.mount?.name, o.mount?.benefit]
        .flatMap(w => w ? [say(w)] : [])];
    check(!!area && inside(area, safe) && !targets.some(t => near(t.hit, area, 2*k)) && (!plate || !near(plate, area, 2*k)), 'read clearance ' + ids[read]);
    for (const s of needed) check(!!area && ink(s, area).length === 1, ids[read] + ' detail: ' + s);
    console.info('READ735', ids[read], JSON.stringify({ area, needed, actual: area && p.visible.filter(t => inside(t.rect, area)).map(label) }));
  }
  return taught;
}

it('Upright 150%: fresh Ride teaches the first choice and then the tools on earned, readable hands', async () => {
  const { c, app, opened, saved, picks, snapshot, persist } = await fresh();
  expect(lessons).toEqual(['run.teach.first_card', 'run.teach.first_card_tools']);
  expect(lessons.map(k => words(k))).toEqual(['Choose a weapon or relic', 'Reroll, Banish and Hold use charges. Skip is free.']);
  const failures = new Set<string>(), earned: string[] = [];
  const delay = restData().longPressS;
  for (const n of [1, 2]) {
    const key = lessons[n - 1], check: Check = (ok, note) => { if (!ok) failures.add(n + ': ' + note); };
    earn(c, n, opened);
    expect(hand(c)!.cards.map(t => t.item)).toEqual(n === 1 ? ['knight_lance', 'blight_curse', 'relic_trolls_heart'] : ['censer', 'iron_bulwark', 'longbow']);
    expect(c.ui().handOpen).toBe(0);
    const before = snapshot(), start = app.refresh();
    const shown = inspect(c, start, key, check);
    console.info('OPENING735', JSON.stringify({ n, shown: start.shown, frame: !!start.frame, targets: shape(start),
      ink: start.visible.map(t => [label(t), t.rect, t.sizePx]), saved: saved() }));
    const benefits = start.offers.flatMap(o => o.mount ? [say(o.mount.benefit)] : []);
    expect(benefits).toContain(n === 1 ? 'Each kill heals you a little.' : 'Now and then your mount breathes a short cold cone that Chills.');
    if (n === 1) expect(benefits).toContain('Foes that touch your mount get Rot.');
    const prior = app.glass();
    app.draw(start, true);
    expect(app.glass()).toBe(prior);
    expect(snapshot()).toBe(before);
    app.draw(start);
    expect(app.glass()).toBe(start);
    expect([saved(), seen(c)]).toEqual([earned, earned]);
    for (const [i, id] of ids.entries()) {
      const current = app.refresh(), q = point(current, id), target = control(current, id);
      app.draw(current);
      expect(app.down('touch', q)).toBe('rest:' + id);
      const owner = app.owner();
      c.handRested(delay / 2);
      expect(c.ui().handDetail ?? null).toBeNull();
      c.handRested(delay);
      expect(c.ui().handDetail).toEqual(i < 3 ? { card: i } : { tool: target.name });
      const read = app.refresh();
      inspect(c, read, key, check, i);
      expect(shape(read)).toEqual(shape(current));
      app.draw(read);
      expect(app.owner()).toBe(owner);
      expect(app.up('touch', q, 2, delay)).toBeNull();
      expect(c.ui().handDetail ?? null).toBeNull();
      const back = app.refresh();
      expect(shape(back)).toEqual(shape(current));
      expect(back.visible.map(label)).toEqual(current.visible.map(label));
      app.draw(back);
      expect(app.down('touch', q)).toBe('rest:' + id);
      expect(app.up('touch', point(back, ids[(i + 1) % ids.length]))).toBeNull();
      expect(app.down('touch', q)).toBe('rest:' + id);
      expect(app.up('touch', null)).toBeNull();
      expect(c.ui().handOpen).toBe(0);
      expect(snapshot()).toBe(before);
    }
    // Closed rows disclose only; re-hit the latest geometry after each lift.
    for (const i of [1, 2, 0]) {
      const p = app.refresh(), q = point(p, ids[i]);
      app.draw(p);
      expect(app.down('touch', q)).toBe('rest:' + ids[i]);
      expect(app.up('touch', q)).toBe(ids[i]);
      expect(c.ui().handOpen).toBe(i);
      expect(snapshot()).toBe(before);
      const changed = app.refresh();
      inspect(c, changed, key, check);
      app.draw(changed);
    }
    const ready = app.refresh(), q = point(ready), tick = c.state()!.run.gateTick;
    app.draw(ready);
    expect(snapshot()).toBe(before);
    expect(app.down('touch', q)).toBe('rest:card:0');
    expect(app.up('touch', q)).toBe('card:0');
    expect([saved(), seen(c)]).toEqual([earned, earned]);
    advance(c, () => !hand(c));
    expect(picks()).toHaveLength(n);
    expect(picks()[n - 1]).toEqual({ type: 'pick', position: 0, tick });
    expect(c.state()!.build.weapons.map(w => w.item)).toContain(n === 1 ? 'knight_lance' : 'censer');
    if (ready.frame) expect(ready.frame.current(ready.source, ready.page)).toBe(false);
    if (shown) earned.push(key);
    await persist(earned);
    check(saved().join() === lessons.slice(0, n).join(), 'missing earned teaching credit ' + key);
    console.info('CLOSED735', JSON.stringify({ n, picks: picks(), credit: saved(), defects: [...failures] }));
    app.leave();
  }
  expect([...failures]).toEqual([]);
});

it('Upright 150%: missed and replaced entrances stay ordinary; an inset invalidates each unshown deal', async () => {
  // Each negative close has its own save. For the second, first earn the
  // actual first caption, so a missing prerequisite cannot mask a promotion.
  for (const n of [1, 2]) {
    const { c, app, opened, picks, persist, snapshot, saved } = await fresh();
    if (n === 2) {
      earn(c, 1, opened);
      const first = app.refresh(), q = point(first);
      expect([first.fitted, first.shown]).toEqual([true, [FIRST_CARD]]);
      app.draw(first);
      expect(app.down('touch', q)).toBe('rest:card:0');
      expect(app.up('touch', q)).toBe('card:0');
      advance(c, () => !hand(c));
      await persist([FIRST_CARD]);
      app.leave();
    }
    // A second observer sees the genuine installed opening but misses its
    // replacement. Use the actual live surface, not a copy of its geometry.
    const taps = new TapWatch();
    const observer = clerestoryRoute(c, () => {
      const p = app.current();
      return { page: p?.page ?? null, frame: p?.frame ?? null, stale: app.stale(), onHand: !!p,
        key: p?.key ?? '', mixed: false, fingerLast: true, lastDevice: 'pointer', rest: app.owner(), taps };
    });
    const reject = () => expect(observer.plan({ ...bind(c), ready: true, lackingKey: null,
      kitHolds() { throw new Error('An unknown picture reached fitted kit admission'); } })).toBeNull();
    earn(c, n, () => {
      expect(observer.largeDeal()).toBe(true);
      reject();
      opened();
      const original = app.current();
      observer.installed(original.page);
      app.leave();
      opened();
      expect(app.current().page).not.toBe(original.page);
      expect(shape(app.current())).toEqual(shape(original));
    });
    reject();
    reject();
    const prior = lessons.slice(0, n - 1), before = snapshot();
    expect([saved(), seen(c)]).toEqual([prior, prior]);
    const cold = surface(c, new Focus());
    function ordinary(p: Picture) {
      const bound = bind(c);
      expect(p.fitted).toBe(false);
      expect(p.key).toBe(bound.keyOf(bound.ordinary));
      expect([p.frame, p.shown]).toEqual([null, []]);
      expect(control(p, ids[0]).enabled).toBe(true);
    }
    const missed = cold.refresh();
    ordinary(missed);
    cold.draw(missed);
    ordinary(cold.refresh());
    cold.leave();
    // The route that DID observe the replacement qualifies on this same
    // hand. Installing or attempting a hidden draw gives no credit.
    const fitted = app.refresh();
    expect([fitted.fitted, fitted.shown]).toEqual([true, [lessons[n - 1]]]);
    expect(fitted.frame!.current(fitted.source, fitted.page)).toBe(true);
    app.draw(fitted, true);
    expect(app.glass()).not.toBe(fitted);
    expect(snapshot()).toBe(before);
    const lay = c.layout(), win = c.window();
    c.setWindow({ ...win, insets: { ...win.insets, bottom: 1 } });
    expect(fitted.frame!.current(fitted.source, fitted.page)).toBe(false);
    advance(c, () => c.layout() !== lay && !c.state()!.run.frozen);
    expect([c.layout().family, c.layout().insetsPx.bottom, c.state()!.run.pause]).toEqual([family, 3, null]);
    expect(observer.largeDeal()).toBe(false);
    expect(fitted.frame!.current(fitted.source, fitted.page)).toBe(false);
    const replacement = app.refresh(), q = point(replacement), untouched = snapshot();
    ordinary(replacement);
    expect(app.down('touch', q)).toBeNull();
    expect(app.up('touch', q)).toBeNull();
    expect(snapshot()).toBe(untouched);
    const shown = app.refresh();
    ordinary(shown);
    expect(shape(shown)).toEqual(shape(replacement));
    app.draw(shown);
    expect(app.glass()).toBe(shown);
    expect(app.down('touch', q)).toBe('rest:card:0');
    expect(app.up('touch', q)).toBe('card:0');
    advance(c, () => !hand(c));
    expect(picks().map(p => p.position)).toEqual(Array(n).fill(0));
    await persist(prior);
    console.info('COLD150', JSON.stringify({ n, missed: missed.fitted, replaced: replacement.fitted,
      bottom: c.layout().insetsPx.bottom, picks: picks(), saved: saved() }));
  }
});

it('Upright 150%: a good repaint cannot revive an interrupted press on either earned deal', async () => {
  const { c, app, opened, snapshot, picks, saved, persist } = await fresh();
  for (const n of [1, 2]) {
    earn(c, n, opened);
    const entrance = app.glass()!, shown = app.refresh(), before = snapshot();
    expect([entrance.fitted, shown.fitted, shown.shown]).toEqual([false, true, [lessons[n - 1]]]);
    expect(shown.frame!.current(shown.source, shown.page)).toBe(true);
    function intact() {
      expect(snapshot()).toBe(before);
      expect([app.owner(), app.taps.waits(2), c.ui().handDetail ?? null, c.ui().handOpen])
        .toEqual([null, false, null, 0]);
      expect(saved()).toEqual(lessons.slice(0, n - 1));
    }
    const q = point(shown);
    for (const mode of ['installed', 'hidden', 'wrong']) {
      if (mode === 'hidden') app.draw(shown, true);
      if (mode === 'wrong') app.draw(shown, false, entrance.page);
      expect(app.glass()).toBe(entrance);
      expect(app.down('touch', q)).toBeNull();
      expect(app.up('touch', q)).toBeNull();
      intact();
    }
    // Exercise the route permit separately from the pointer's epoch.
    // The lift still goes through the ordinary releaseHand live re-hit.
    for (const [mode, id] of [['hidden', ids[0]], ['wrong', ids[1]], ['throw', ids[3]]] as const) {
      const page = app.refresh(), where = point(page, id);
      expect(page.fitted).toBe(true);
      app.draw(page);
      expect(app.down('touch', where)).toBe('rest:' + id);
      const held = app.owner()!, permit = held.allow!;
      const event = { pointerId: held.pointer, isPrimary: true, pointerType: 'touch', type: 'pointerup', button: 0, buttons: 0 };
      expect(permit(event, control(page, id))).toBe(true);
      if (mode === 'hidden') app.draw(page, true);
      else if (mode === 'wrong') app.draw(page, false, entrance.page);
      else expect(() => app.draw(page, false, 'throw')).toThrow('interrupted render');
      expect(permit(event, control(page, id))).toBe(false);
      const again = app.refresh();
      expect(again.fitted).toBe(true);
      expect(shape(again)).toEqual(shape(page));
      app.draw(again);
      expect(app.glass()).toBe(again);
      expect(app.owner()).toBe(held);
      expect(permit(event, control(again, id))).toBe(false);
      expect(app.up('touch', where)).toBeNull();
      intact();
      console.info('RETIRED150', n, mode, id);
    }
    const current = app.refresh();
    expect(current.fitted).toBe(true);
    app.draw(current);
    expect(app.down('touch', point(current))).toBe('rest:card:0');
    expect(app.up('touch', point(current))).toBe('card:0');
    expect(saved()).toEqual(lessons.slice(0, n - 1));
    advance(c, () => !hand(c));
    expect(picks().map(p => p.position)).toEqual(Array(n).fill(0));
    await persist(lessons.slice(0, n));
    console.info('FRESH150', n, JSON.stringify({ picks: picks(), credit: saved() }));
    app.leave();
  }
});
