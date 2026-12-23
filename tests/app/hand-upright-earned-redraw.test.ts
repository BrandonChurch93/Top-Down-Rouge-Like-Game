// A fresh opened save, stock title binding, touch ownership and visible app receipts.
// This exercises the register and synchronous surface, not a DOM, textures or GPU.
import { toolTold } from '../../src/sim/cards/told';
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
import { platesOf } from '../../src/ui/binders/teach_captions';
import { CARD_TOOLS, FIRST_CARD, HAND_MOMENTS, screens } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { compose, type Composed, type Item } from '../../src/ui/compose';
import { formMoment, HAND_STANDARD } from '../../src/ui/flow';
import { COMMITTED, COMMITTED_FAULTS, rowOf, wellOf, lay as resolvePiece } from '../../src/ui/kit-register';
import { loadedLayout, loadLayout } from '../../src/ui/layouts';
import { captureHandFaces } from '../../src/ui/binders/g2/hand-face';
import { widths } from '../../src/ui/own-words';
import { capsOf, lineBase } from '../../src/ui/strip-words';
import type { Rect } from '../../src/ui/window-rule';
import { handPointer } from '../../src/app/hand-pointer';
import { handPressKey } from '../../src/app/hand-baton';
import { nameOf, words } from '../../src/ui/words';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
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
  if (opened) opened();
  else {
    expect(c.ui().handMoment?.name).toBe('entrance');
    expect(state.run.gateTick).toBeLessThan(hand(c)!.inputFrom);
  }
  advance(c, () => c.ui().handMoment?.name === 'rest' && state.run.gateTick >= hand(c)!.inputFrom);
  const h = hand(c)!;
  const gained = xpNeed(level) + state.xp.current - current;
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
  const lastDevice = 'pointer' as const;
  const command = () => ({ mixed: tabletThumbs(thumbs) || mouse !== null || pick !== null, lastDevice, fingerLast, rest, taps, touch });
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
  return { wire, thumbs, refresh, draw, move, down, up, owner: () => rest, taps, glass: () => glass,
    stale: () => stale, current: () => last!, leave() { last = glass = null; } };
}

const ids = ['card:0', 'card:1', 'card:2', 'run.card.tool_reroll', 'run.card.tool_hold', 'run.card.tool_banish', 'run.card.tool_skip'];
const control = (p: Picture, id: string) => p.page.controls.find(t => t.id === id && !t.unseen)!;
const point = (p: Picture, id = ids[0]) => centre(control(p, id).hit);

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

// U951: same synchronous binding, touch and save harness as hand-upright-large.
// An animation step does not imply a render. The second deal reaches the
// input gate between paints. No synthetic hand, lesson facts or cold token.
it('Earned upright 150 H2: only the fresh Reroll replacement can teach charges after a missed opening', async () => {
  const { c, app, opened, picks, saved, snapshot, persist } = await fresh();
  const reroll = 'run.card.tool_reroll';
  const rolls = () => c.replay()!.inputs.filter(i => i.type === 'reroll');
  function tap(p: Picture, id: string) {
    expect(app.glass()).toBe(p);
    const q = point(p, id);
    expect(at(p.page, q)).toBe(control(p, id));
    expect(app.down('touch', q)).toBe('rest:' + id);
    expect(app.up('touch', q)).toBe(id);
    expect(app.owner()).toBeNull();
  }
  function uncredited() {
    expect([seen(c), saved()]).toEqual([[FIRST_CARD], [FIRST_CARD]]);
    expect(firstHandLesson(c.state()!, c.ui())).toEqual({ moment: HAND_MOMENTS.second, keys: [CARD_TOOLS] });
  }
  earn(c, 1, opened);
  const first = app.refresh();
  expect([first.fitted, first.shown]).toEqual([true, [FIRST_CARD]]);
  expect(first.frame?.current(first.source, first.page)).toBe(true);
  app.draw(first);
  tap(first, 'card:0');
  advance(c, () => !hand(c));
  expect(picks().map(i => i.position)).toEqual([0]);
  expect(c.state()!.build.weapons.map(w => w.item)).toContain('knight_lance');
  await persist([FIRST_CARD]);
  expect(first.frame!.current(first.source, first.page)).toBe(false);
  app.leave();

  earn(c, 2);
  const state = c.state()!, opening = hand(c)!;
  const prior = structuredClone(opening.cards), funds = { ...state.charges };
  expect(prior.map(t => t.item)).toEqual(['censer', 'iron_bulwark', 'longbow']);
  expect([funds.reroll, toolTold(state, opening).reroll, rolls()]).toEqual([1, 'ready', []]);
  expect(app.glass()).toBeNull();
  const old = app.refresh(), plain = bind(c);
  expect(old.key).toBe(plain.keyOf(plain.ordinary));
  expect([old.fitted, old.frame, old.shown, platesOf(old.laid.elements)],
    'Precondition: the missed entrance left an ordinary, untaught op1 with no receipt').toEqual([false, null, [], []]);
  expect(control(old, reroll).enabled).toBe(true);
  app.draw(old);
  uncredited();
  const oldDeal = handPressKey(c.screen(), opening), tick = state.run.gateTick;
  tap(old, reroll);
  c.step();
  expect(c.ui().handMoment).toMatchObject({ name: 'swap', by: 'reroll', before: prior });
  expect(hand(c)).toMatchObject({ handNo: 2, op: 2 });
  expect(handPressKey(c.screen(), hand(c))).not.toBe(oldDeal);
  expect(rolls()).toEqual([{ type: 'reroll', tick }]);
  expect(state.charges).toEqual({ ...funds, reroll: 0 });
  const swap = app.refresh();
  expect(swap.page).not.toBe(old.page);
  expect(swap.shown).toEqual([]);
  app.draw(swap);
  expect(app.glass()).toBe(swap);
  advance(c, () => c.ui().handMoment?.name === 'rest' && state.run.gateTick >= hand(c)!.inputFrom);
  expect(hand(c)).toMatchObject({ handNo: 2, op: 2, level: 3 });
  expect(hand(c)!.cards).not.toEqual(prior);
  const redrawCards = structuredClone(hand(c)!.cards);
  expect(toolTold(state, hand(c)!).reroll).toBe('used');
  if (swap.frame) expect(swap.frame.current(swap.source, swap.page)).toBe(false);
  uncredited();

  const before = snapshot(), next = app.refresh();
  expect(next.key).not.toBe(old.key);
  expect(next.page).not.toBe(swap.page);
  expect(next.offers.map(o => o.card)).toEqual(hand(c)!.cards);
  expect(next.source).toBe(old.source);
  const spent = control(next, reroll);
  expect(spent.enabled).toBe(false);
  const badge = next.page.items.filter(i => i.kind === 'rect' && i.alpha > 0 &&
    i.piece?.part === 'badge.count' && near(spent.drawn, i.rect));
  expect(badge).toHaveLength(1);
  expect(next.visible.filter(t => label(t) === '0' && inside(t.rect, badge[0].rect))).toHaveLength(1);
  const plates = next.page.items.filter(i => i.kind === 'rect' && i.alpha > 0 && i.piece?.part === 'plate.lesson');
  const wordsOnPlate = next.visible.filter(t => label(t) === clean(words(CARD_TOOLS)) &&
    legible(t, c.layout().safe) && plates.length === 1 && inside(t.rect, plates[0].rect) &&
    inside(plates[0].rect, c.layout().safe) && ids.every(id => {
      const target = control(next, id);
      return !near(plates[0].rect, target.hit) && !near(plates[0].rect, target.drawn);
    }));
  const receipt = next.frame;
  if (receipt) {
    expect(receipt.current(next.source, old.page)).toBe(false);
    expect(receipt.current(next.source, next.page)).toBe(true);
  }
  app.draw(next, true);
  expect(app.glass()).toBe(swap);
  expect(snapshot()).toBe(before);
  app.draw(next);
  expect(app.glass()).toBe(next);
  expect(snapshot()).toBe(before);
  // C1 and 037:5: the charge is still readable at zero; only the action is spent.
  const hold = control(next, 'run.card.tool_hold');
  expect(hold.enabled).toBe(true);
  const liveBadge = next.page.items.filter(i => i.kind === 'rect' && i.alpha > 0 &&
    i.piece?.part === 'badge.count' && near(hold.drawn, i.rect));
  expect(liveBadge).toHaveLength(1);
  const liveCount = next.visible.filter(t => label(t) === String(state.charges.hold) && inside(t.rect, liveBadge[0].rect));
  expect(liveCount).toHaveLength(1);
  const zero = next.visible.find(t => label(t) === '0' && inside(t.rect, badge[0].rect))!;
  expect(badge[0].alpha, 'Spent Reroll: keep the count backing as solid as Hold').toBe(liveBadge[0].alpha);
  expect(zero.alpha).toBe(liveCount[0].alpha);
  expect(zero.color.alpha).toBe(liveCount[0].color.alpha);
  expect(zero.treatment).toBe('disabled');
  expect(zero.color.color).not.toBe(liveCount[0].color.color);
  expect(legible(zero, c.layout().safe)).toBe(true);
  for (const part of ['button.round.iron', 'icon.tool.reroll.light']) {
    const dim = next.page.items.filter(i => i.kind === 'rect' && i.alpha > 0 &&
      i.piece?.part === part && near(spent.drawn, i.rect));
    expect(dim, part).toHaveLength(1);
    expect(dim[0].alpha, part).toBeLessThan(badge[0].alpha);
  }
  expect(at(next.page, centre(spent.hit))).toBeNull();
  uncredited();
  expect(c.ui().handOpen).toBe(0);
  tap(next, 'card:0');
  advance(c, () => !hand(c));
  expect(rolls()).toEqual([{ type: 'reroll', tick }]);
  expect(picks().map(i => i.position)).toEqual([0, 0]);
  expect(state.charges.reroll).toBe(0);
  if (receipt) expect(receipt.current(next.source, next.page)).toBe(false);
  // Keep the close observable even on a build that lacks the redraw.
  const observed = seen(c);
  await persist(observed);
  expect({ shown: next.shown, readable: wordsOnPlate.length, receipt: !!receipt, credited: observed },
    'Earned H2 op2 after one Reroll: replacement lesson, visible receipt and credit on close' + ' ' + JSON.stringify(redrawCards))
    .toEqual({ shown: [CARD_TOOLS], readable: 1, receipt: true, credited: lessons });
}, RIDES_LOOP_MS);

it('Earned upright 150 H2 op2: 038 literal frame gap, reading rail diagnostic, outer margins and gear', async () => {
  const { c, app, opened, persist, snapshot } = await fresh();
  function press(p: Picture, id: string) {
    expect(app.glass()).toBe(p);
    const q = point(p, id);
    expect(app.down('touch', q)).toBe('rest:' + id);
    expect(app.up('touch', q)).toBe(id);
  }
  earn(c, 1, opened);
  const first = app.refresh();
  expect(first.offers[0].card).toMatchObject({ item: 'knight_lance', isNew: true, rank: 1 });
  app.draw(first);
  press(first, 'card:0');
  advance(c, () => !hand(c));
  expect(c.state()!.build.weapons.find(w => w.item === 'knight_lance')?.rank).toBe(1);
  await persist([FIRST_CARD]);
  app.leave();
  earn(c, 2);
  const old = app.refresh();
  expect([old.fitted, old.shown, old.frame]).toEqual([false, [], null]);
  app.draw(old);
  press(old, 'run.card.tool_reroll');
  c.step();
  expect(c.ui().handMoment).toMatchObject({ name: 'swap', by: 'reroll' });
  const swap = app.refresh();
  app.draw(swap);
  advance(c, () => c.ui().handMoment?.name === 'rest' && c.state()!.run.gateTick >= hand(c)!.inputFrom);
  expect(hand(c)).toMatchObject({ handNo: 2, op: 2 });
  expect(c.state()!.charges.reroll).toBe(0);
  const ledger = snapshot(), earned = structuredClone(hand(c)!.cards);
  expect(earned.map(({ item, isNew, rank }) => [item, isNew, rank])).toEqual([
    ['blight_curse', true, 1], ['relic_gilded_spurs', true, 1], ['knight_lance', false, 2],
  ]);
  const next = app.refresh();
  expect(snapshot()).toBe(ledger);
  app.draw(next);
  const p = app.glass()!;
  expect(p).toBe(next);
  expect(snapshot()).toBe(ledger);
  expect(p.offers.map(o => o.card)).toEqual(earned);
  expect(p.frame?.current(p.source, p.page)).toBe(true);
  expect(p.shown).toEqual([CARD_TOOLS]);

  const { pxPerUnit: k, heightPx, safe, insetsPx } = c.layout();
  const parts = (...names: string[]) => p.page.items.filter(i =>
    i.kind === 'rect' && i.alpha > 0 && !!i.piece && names.includes(i.piece.part));
  const xp = parts('bar.xp.track'), gear = parts('slot.hud');
  const badges = parts('badge.count', 'badge.count.wide');
  const rims = p.page.items.filter(i => i.kind === 'rect' && i.alpha > 0 && i.piece?.part.startsWith('button.round.'));
  const frames = parts('card.frame.gold', 'card.frame.default');
  expect([xp.length, gear.length, badges.length, rims.length, frames.length]).toEqual([1, 12, 4, 4, 3]);
  expect([...xp, ...gear, ...badges, ...rims, ...frames].every(i => !i.clip && inside(i.rect, safe))).toBe(true);
  const tools = ids.slice(3).map(id => control(p, id));
  const hard = [...badges, ...rims].map(i => i.rect).concat(tools.flatMap(t =>
    [t.drawn, t.hit, ...t.over.filter(i => i.alpha > 0).map(i => i.rect)]));
  const outer = (heightPx - Math.max(...hard.map(foot))) / k;
  const floor = insetsPx.bottom / k + 4;
  expect(outer).toBeGreaterThanOrEqual(floor);
  expect(Math.abs(outer - Math.max(xp[0].rect.y / k, floor)), '038 outer hard edges').toBeLessThanOrEqual(1);
  const tags = p.visible.filter(t => label(t) === clean(words('run.card.badge_new')));
  expect(tags).toHaveLength(2);
  for (const [i, id] of ids.slice(0, 3).entries()) {
    const target = control(p, id), card = target.drawn, offer = earned[i];
    expect(target.enabled).toBe(true);
    expect(target.hit).toEqual(card);
    expect(p.visible.filter(t => label(t) === clean(nameOf(offer.item!)) && legible(t, safe) && inside(t.rect, card))).toHaveLength(1);
    expect(tags.filter(t => legible(t, safe) && inside(t.rect, card) && at(p.page, centre(t.rect)) === target))
      .toHaveLength(offer.isNew ? 1 : 0);
    // Read by position, not paint order: the added pip alone is highlighted (037 §4).
    const pips = parts('pips').filter(v => inside(v.rect, card))
      .sort((a, b) => a.rect.y - b.rect.y || a.rect.x - b.rect.x);
    expect(pips.every((v, j) => !v.clip && v.rect.width > 0 && v.rect.height > 0
      && pips.slice(j + 1).every(u => !near(v.rect, u.rect)))).toBe(true);
    expect(pips.map(v => v.kind === 'rect' && v.piece?.state), id + ' pips').toEqual(
      Array.from({ length: 5 }, (_, j) => j + 1 === offer.rank ? 'star filled' : j + 1 < offer.rank ? 'diamond filled' : 'diamond empty'));
    expect(frames.filter(i => inside(i.rect, card) && foot(i.rect) === foot(card))).toHaveLength(1);
    expect(gear.every(g => !near(g.rect, card, 2 * k)), '038 equipment to tagged card').toBe(true);
  }
  for (const tag of tags) expect(gear.every(g => !near(g.rect, tag.rect, 2 * k))).toBe(true);

  const pill = parts('pill.dark'), plate = parts('plate.lesson');
  expect([pill.length, plate.length]).toEqual([1, 1]);
  expect([...pill, ...plate].every(i => !i.clip && inside(i.rect, safe))).toBe(true);
  const captions = p.visible.filter(t => label(t) === clean(words(CARD_TOOLS))
    && legible(t, safe) && inside(t.rect, plate[0].rect));
  expect(captions).toHaveLength(1);
  const t = captions[0];
  const base = lineBase({ ...t, rect: { ...t.rect, height: t.sizePx * t.lineHeight } }, 1);
  const cap = capsOf(t.sizePx, t.weight);
  expect(base).not.toBeNull();
  expect(cap).toBeGreaterThan(0);
  const upperPt = (base! - (t.lift ?? 0) - cap! - foot(pill[0].rect)) / k;
  const top = Math.min(...badges.map(i => i.rect.y));
  const bottom = Math.max(...frames.map(i => foot(i.rect)));
  const literalFramePt = (top - bottom) / k;
  // Diagnostic only: do not let the comparison band's foot substitute for a card frame.
  const rails = parts('floor.parchment').filter(i => !i.clip && i.rect.y >= bottom && foot(i.rect) <= top);
  const readingRailPt = rails.length ? (top - Math.max(...rails.map(i => foot(i.rect)))) / k : null;
  const detail = '038 gaps in pt: ' + JSON.stringify({ upperPt, literalFramePt, readingRailPt });
  expect(upperPt, detail).toBeGreaterThan(0);
  expect(literalFramePt, detail).toBeGreaterThan(0);
  expect(Math.abs(literalFramePt - upperPt), detail).toBeLessThanOrEqual(1);
}, RIDES_LOOP_MS);
