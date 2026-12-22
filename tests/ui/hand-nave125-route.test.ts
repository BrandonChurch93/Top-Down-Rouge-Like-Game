// A fresh opened save, stock title binding, touch ownership and visible app receipts.
// This exercises the register and synchronous surface, not a DOM, textures or GPU.
import './fit/limit-loop';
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
import { healthVars } from '../../src/ui/bind';
import { itemOf, itemAddress } from '../../src/ui/item-art';
import { capsOf, lineBase, deepTail } from '../../src/ui/strip-words';
import styles from '../../src/data/ui/styles.json';
import inputs from '../../src/ui/lay-hand.inputs.json';
import { handCards } from '../../src/ui/binders/hand-parts';
import { lineMeasure, saidBy, widths, wordWidth } from '../../src/ui/own-words';
import { sizeAt } from '../../src/ui/text-size';
import { blockRect, pinnedRect, type Rect } from '../../src/ui/window-rule';
import { kitInset } from '../../src/ui/sheet-inset';
import { handPointer } from '../../src/app/hand-pointer';
import { handPressKey } from '../../src/app/hand-baton';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, SEED, windowOf } from '../app/helpers';

const family = 'upright_phone', pct = 125, lessons = [FIRST_CARD, CARD_TOOLS];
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

function earn(c: Core, n: number, opened?: () => void, expectedPct: number = pct) {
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
  expect([level, current, xpNeed(level), state.xp.current, state.run.gateTick, h.inputFrom])
    .toEqual(n === 1 ? [1, 0, 8, 0, 640, 639] : [2, 0, 18, 1, 848, 847]);
  expect([state.xp.level, h.handNo, h.op, h.cards.length]).toEqual([n + 1, n, 1, 3]);
  expect(c.screen()).toMatchObject(HAND_STANDARD);
  expect([c.window().width, c.window().height, c.window().deviceScale, c.layout().family,
    c.layout().pxPerUnit, c.store.textSizePct()]).toEqual([1179, 2556, 3, family, 3, expectedPct]);
}


function bind(c: Core) {
  const state = c.state()!, facts = c.ui(), screen = c.screen(), lay = c.layout();
  const pct = c.store.textSizePct();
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
  console.info('TITLE733', hit.id, down.type, up.type, JSON.stringify(point));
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
  c.setTextSize(pct);
  const focus = new Focus();
  title(c, focus);
  const app = surface(c, focus);
  const saved = () => saves.account().first_ride.filter(k => lessons.includes(k));
  const picks = () => c.replay()!.inputs.filter(i => i.type === 'pick');
  const snapshot = () => JSON.stringify([hand(c), c.state()!.charges, c.replay()!.inputs, seen(c), saved()]);
  const opened = () => {
    const entry = app.refresh();
    expect(entry.fitted).toBe(false);
    expect(c.ui().handMoment?.name).not.toBe('rest');
    app.draw(entry);
    expect(app.glass()).toBe(entry);
    console.info('OPEN733', JSON.stringify([hand(c)!.handNo, c.state()!.run.gateTick, c.ui().handMoment?.name]));
  };
  const persist = async (keys: string[]) => {
    expect((await saves.retry()).saved).toBe(true);
    expect([seen(c), saved()]).toEqual([keys, keys]);
    const reopened = createSaves({ door: memoryDoor(new Map(store)) });
    expect(await reopened.open()).toMatchObject({ status: 'saved', local: 'loaded' });
    expect(reopened.account().first_ride.filter(k => lessons.includes(k))).toEqual(keys);
  };
  return { c, app, snapshot, picks, saved, opened, persist };
}

function metrics(c: Core, p: Picture) {
  const ink = p.page.items.filter(text);
  const label = (s: string) => ink.filter(t => clean((t.told ?? [t.text]).join(' ')) === clean(words(s)));
  const tags = label('run.card.badge_new');
  const owners = ids.slice(0, 3).map(id => tags.filter(t => at(p.page, centre(t.rect)) === control(p, id)).length);
  const parts = p.page.items.filter(t => t.kind === 'rect' && t.alpha > 0);
  const slots = parts.filter(t => t.kind === 'rect' && t.piece?.part === 'slot.hud');
  const xp = parts.find(t => t.kind === 'rect' && t.piece?.part === 'bar.xp.track')!;
  const tools = ids.slice(3).map(id => control(p, id));
  const rims = parts.filter(t => t.kind === 'rect' && (t.piece?.part.startsWith('button.round.')
    || t.piece?.part === 'badge.count' || t.piece?.part === 'badge.count.wide'));
  const extent = [...rims.map(t => t.rect), ...tools.flatMap(t => [t.hit, t.drawn, ...t.over.filter(i => i.alpha > 0).map(i => i.rect)])];
  return { owners, tags: tags.length, slots: slots.length, hints: label('run.card.hint_read_all').length,
    margins: [xp?.rect.y / c.layout().pxPerUnit, (c.layout().heightPx - Math.max(...extent.map(foot))) / c.layout().pxPerUnit] };
}

function geometry(p: Picture) {
  return JSON.stringify(p.page.controls.map(t => [t.id, t.drawn, t.hit, t.enabled, t.unseen]));
}

function inspectDevice(c: Core, p: Picture, stable: string) {
  const lay = c.layout(), k = lay.pxPerUnit, file = p.laid, items = p.visible;
  const rows = handCards(file.elements);
  const cap = styles.focus_ring;
  const focus = cap.offset + cap.dark_w + cap.gold_w + inputs.rule.rows_clear_pt;
  const control = (id: string) => p.page.controls.find(t => t.id === id)!;
  const box = (v: number[]) => blockRect(lay, { x: v[0], y: v[1], width: v[2], height: v[3] });
  const root = (name: string) => file.elements.find(e => e.name === name)!;
  const ink = (s: string, r?: Rect) => items.filter(i => (!r || inside(i.rect, r))
    && clean((i.told ?? [i.text]).join(' ')) === clean(s));
  expect(ink(words(FIRST_CARD))).toHaveLength(1);
  expect(ink(words(CARD_TOOLS))).toHaveLength(0);
  expect(ink(words('run.card.title'))).toHaveLength(1);
  expect(ink(words('run.card.hint_read_all'))).toHaveLength(0);
  expect(p.shown).toEqual([FIRST_CARD]);
  expect(firstHandLesson(c.state()!, c.ui())?.keys).toEqual(lessons);
  expect(seen(c)).toEqual([]);
  expect(p.offers.map(o => o.card.item)).toEqual(['knight_lance', 'blight_curse', 'relic_trolls_heart']);
  expect(p.offers.map(o => o.mount ? words(o.mount.name.key) : null)).toEqual(['Halo', 'Blight Veins', null]);
  const life = words('run.hud.health', healthVars(c.state()!.rider));
  expect(clean(life)).toBe('45 / 100');
  const hp = ink(life);
  expect(hp).toHaveLength(1);
  expect(hp[0].fit ?? 1).toBe(1);
  expect(hp[0].clip ?? hp[0].ends ?? hp[0].fade).toBeUndefined();
  expect(inside(hp[0].rect, lay.safe)).toBe(true);
  expect(rows).toHaveLength(3);
  expect(geometry(p)).toEqual(stable);
  const groups = p.page.controls.filter(a => a.id.startsWith('card:') || a.id.startsWith('run.card.tool_'));
  expect(groups).toHaveLength(7);
  const lesson = platesOf(file.elements);
  expect(lesson).toHaveLength(1);
  const lessonBox = box(lesson[0].plate.box!);
  expect(lesson[0].lines[0].depth).toContain('carried hand lesson/');
  const label = ink(words(FIRST_CARD), lessonBox);
  expect(label).toHaveLength(1);
  expect(label[0].sizePx).toBe(20 * k);
  expect(label[0].told ?? [label[0].text]).toHaveLength(1);
  expect(label[0].fit ?? 1).toBe(1);
  expect(label[0].clip).toBeUndefined();
  expect(p.page.items.slice(p.page.items.indexOf(label[0]) + 1).some(i => i.alpha > 0 && near(i.rect, lessonBox))).toBe(false);
  for (const t of groups) {
    expect(t.enabled && !t.unseen).toBe(true);
    expect(Math.min(t.hit.width, t.hit.height)).toBeGreaterThanOrEqual(48 * k);
    expect(inside(t.hit, lay.safe)).toBe(true);
    expect(t.hit).toEqual(t.drawn);
    for (const rect of [t.hit, t.drawn]) expect(near(rect, lessonBox, focus * k)).toBe(false);
    for (const i of t.over.filter(i => i.alpha > 0)) {
      expect(inside(i.rect, lay.safe)).toBe(true);
      expect(near(i.rect, lessonBox, inputs.rule.rows_clear_pt * k)).toBe(false);
    }
    expect(groups.filter(u => u !== t && near(t.hit, u.hit))).toHaveLength(0);
  }
  const tools = groups.filter(t => t.id.startsWith('run.card.tool_'));
  const parts = (part: string) => p.page.items.filter(i => i.kind === 'rect' && i.piece?.part === part && i.alpha > 0);
  const slots = file.elements.filter(e => e.name.match(/^(weapon|relic) slot [1-6]$/));
  expect(slots).toHaveLength(12);
  expect(parts('slot.hud')).toHaveLength(12);
  const slotBoxes = slots.map(e => {
    const [x, y, width, height] = e.box!;
    expect(e.pin).toBe('top_left');
    const bounds = pinnedRect(lay, { x, y, width, height }, 'top_left');
    expect(inside(bounds, lay.safe)).toBe(true);
    expect(parts('slot.hud').filter(i => !i.clip).map(i => i.rect)).toContainEqual(bounds);
    const [kind, , n] = e.name.split(' ');
    const build = c.state()!.build;
    const held = (kind === 'weapon' ? build.weapons : build.relics)[Number(n) - 1];
    const art = p.page.items.filter(i => i.kind === 'rect' && i.art && i.alpha > 0 && inside(i.rect, bounds));
    expect(art.map(i => i.kind === 'rect' && i.art!.address)).toEqual(held ? [itemAddress(held.item)] : []);
    const pips = parts('pips').filter(i => inside(i.rect, bounds));
    expect(pips.filter(i => i.kind === 'rect' && i.piece?.state?.includes('filled'))).toHaveLength(held?.rank ?? 0);
    return bounds;
  });
  expect(new Set(slotBoxes.map(b => JSON.stringify(b))).size).toBe(12);
  const ceiling = Math.max(...slotBoxes.map(foot));
  expect(ceiling).toBe(372);
  const xp = parts('bar.xp.track');
  expect(xp).toHaveLength(1);
  expect(xp[0].clip).toBeUndefined();
  const hudTop = xp[0].rect.y;
  expect(hudTop).toBe(lay.safe.y);
  expect(hudTop).toBeGreaterThan(0);
  expect(inside(xp[0].rect, lay.safe)).toBe(true);
  const health = parts('bar.health.track');
  expect(health).toHaveLength(1);
  expect(health[0].clip).toBeUndefined();
  expect(inside(health[0].rect, lay.safe)).toBe(true);
  expect(inside(hp[0].rect, health[0].rect)).toBe(true);
  const counts = [...parts('badge.count'), ...parts('badge.count.wide')];
  expect(parts('badge.count')).toHaveLength(3);
  expect(parts('badge.count.wide')).toHaveLength(1);
  const rims = p.page.items.filter(i => i.kind === 'rect' && i.piece?.part.startsWith('button.round.') && i.alpha > 0);
  expect(rims).toHaveLength(4);
  const under = [...counts, ...rims];
  for (const i of under) {
    expect(i.clip).toBeUndefined();
    expect(inside(i.rect, lay.safe)).toBe(true);
    expect(near(i.rect, lessonBox, inputs.rule.rows_clear_pt * k)).toBe(false);
  }
  for (const t of tools) {
    const tool = root(t.name);
    expect(t.drawn).toEqual(box(tool.box!));
    const count = tool.children!.find(e => e.part?.startsWith('badge.count'))!;
    const [x,y,w,h] = count.box!;
    const b = { x: t.drawn.x + x*k, y: t.drawn.y + y*k, width: w*k, height: h*k };
    expect(counts.map(i => i.rect)).toContainEqual(b);
    expect(ink(saidBy(count), b)).toHaveLength(1);
    const rim = rims.filter(i => inside(i.rect, t.drawn));
    expect(rim).toHaveLength(1);
    const circle = rim[0].rect;
    expect(circle.width).toBe(circle.height);
    expect({ x: circle.x, y: b.y, width: circle.width, height: foot(circle) - b.y }).toEqual(t.hit);
    for (const part of [b, circle]) expect(at(p.page, centre(part))).toBe(t);
  }
  const title = ink(words('run.card.title'))[0];
  expect(title.sizePx).toBe(47 * k);
  expect(title.rect.width).toBeLessThanOrEqual(inputs.heading.plate_max_pt * k);
  expect(title.rect.y).toBeGreaterThanOrEqual(ceiling + 2 * k);
  expect(title.fit ?? 1).toBe(1);
  const note = label[0], advance = note.sizePx * note.lineHeight, inset = kitInset(lesson[0].plate, file) * k;
  expect(parts('plate.lesson').filter(i => !i.clip).map(i => i.rect)).toEqual([lessonBox]);
  expect(inside(lessonBox, lay.safe)).toBe(true);
  const first = lineBase({ ...note, rect: { ...note.rect, height: advance } }, 1)! - (note.lift ?? 0);
  const crown = first - capsOf(note.sizePx, note.weight)!;
  expect(crown - lessonBox.y).toBeGreaterThanOrEqual(inset);
  expect(foot(lessonBox) - first - deepTail(note.sizePx, note.weight)!).toBeGreaterThanOrEqual(inset);
  const measure = lineMeasure(lesson[0].lines[0].style, note.weight)!;
  for (const line of note.told ?? [note.text]) expect(measure(line, 20) * k).toBeLessThanOrEqual(note.rect.width);
  const extent = [...under.map(i => i.rect), ...tools.flatMap(t => [t.hit, t.drawn, ...t.over.filter(i => i.alpha > 0).map(i => i.rect)])];
  const outer = lay.heightPx - Math.max(...extent.map(foot));
  expect(outer).toBeGreaterThan(0);
  expect(outer).toBe(Math.max(hudTop, lay.insetsPx.bottom + inputs.rule.inset_plus_pt * k));
  const upper = (crown - foot(box(root('head pill').box!))) / k;
  const rail = box(root('reading rail').box!);
  const lower = (Math.min(...counts.map(t => t.rect.y)) - foot(rail)) / k;
  expect(Math.min(upper, lower)).toBeGreaterThanOrEqual(focus);
  expect(Math.abs(upper - lower)).toBeLessThanOrEqual(inputs.rule.within_pt);
  expect(outer).toBe(48);
  expect(root('reading rail').part).toBe('floor.parchment');
  expect(inside(rail, lay.safe)).toBe(true);
  expect(parts('floor.parchment').map(i => i.rect)).toContainEqual(rail);
  const frames = [...parts('card.frame.gold'), ...parts('card.frame.default')];
  expect(frames).toHaveLength(3);
  expect(parts('card.frame.gold')).toHaveLength(1);
  const entries: Rect[] = [];
  rows.forEach((row, i) => {
    const owner = control('card:' + i), offer = p.offers[i], id = offer.card.item!, kids = row.children!;
    expect(box(row.box!)).toEqual(owner.hit);
    const painted = frames.filter(f => inside(f.rect, owner.hit) && !f.clip);
    expect(painted).toHaveLength(1);
    const frame = painted[0], body = frame.rect;
    expect(frame.kind === 'rect' && frame.piece?.part).toBe(i === c.ui().handOpen ? 'card.frame.gold' : 'card.frame.default');
    expect([body.x, body.width, foot(body)]).toEqual([owner.hit.x, owner.hit.width, foot(owner.hit)]);
    expect(at(p.page, centre(body))).toBe(owner);
    expect(Math.min(...p.page.items.filter(a => a.alpha > 0 && inside(a.rect, owner.hit)).map(a => a.rect.y))).toBe(owner.hit.y);
    expect(foot(body)).toBeLessThanOrEqual(rail.y);
    if (i) expect(owner.hit.x - right(control('card:' + (i - 1)).hit)).toBeGreaterThanOrEqual(k * focus);
    const name = ink(nameOf(id), owner.hit);
    expect(name).toHaveLength(1);
    expect(ink(words('run.card.badge_new'), owner.hit)).toHaveLength(1);
    expect(ink(words(offer.kindKey), owner.hit)).toHaveLength(1);
    expect(ink(words('run.card.partner_evo'), owner.hit)).toHaveLength(1);
    if (offer.mount) expect(ink(words('run.card.badge_mutation'), owner.hit).some(t =>
      t.icon?.piece.part === 'icon.horseshoe' && t.icon.alpha > 0)).toBe(true);
    const authored = handCards(p.source.elements)[0].children!;
    const nameStyle = authored.find(e => e.style === 'ink_name')!;
    const statStyle = authored.find(e => e.style === 'ink_text' && e.name.endsWith(' stat 1'))!;
    expect([nameStyle.scales, statStyle.scales]).toEqual([true, true]);
    expect(name[0].sizePx).toBe(sizeAt(nameStyle, p.source) * k);
    expect(name[0].sizePx).toBe(75);
    expect(kids.map(e => e.text_key)).toEqual(expect.arrayContaining([offer.kindKey, ...offer.badges, 'run.card.partner_evo']));
    const pictures = kids.filter(e => e.picture);
    expect(pictures.map(e => itemOf(e.picture!))).toEqual([id, ...offer.partners]);
    expect(pictures[0].box!.slice(2)).toEqual([70, 70]);
    const art = p.page.items.filter(a => a.kind === 'rect' && a.art && a.alpha > 0 && !a.clip && inside(a.rect, body));
    expect(art.map(a => a.kind === 'rect' && a.art!.address)).toEqual([id, ...offer.partners].map(x => itemAddress(x)));
    const rank = parts('pips').filter(a => !a.clip && inside(a.rect, body));
    expect(rank).toHaveLength(5);
    expect(rank.filter(a => a.kind === 'rect' && a.piece?.state?.includes('filled'))).toHaveLength(offer.card.rank);
    for (const child of kids.filter(e => e.style)) {
      const cell = ink(saidBy(child), owner.hit);
      expect(cell, child.name).toHaveLength(1);
      expect(cell[0].sizePx).toBe(sizeAt(child, file) * k);
      expect(cell[0].fit ?? 1).toBe(1);
      expect(cell[0].clip).toBeUndefined();
      expect(at(p.page, centre(cell[0].rect))).toBe(owner);
    }
    const entry = file.elements.find(e => e.children?.some(a => a.text_key === offer.effect.key)
      && e.children.some(a => a.name_id === id))!;
    const extent = box(entry.box!);
    expect(inside(extent, rail)).toBe(true);
    expect(entries.some(e => near(e, extent))).toBe(false);
    entries.push(extent);
    expect(ink(nameOf(id), extent)).toHaveLength(1);
    const signature = ink(nameOf(id), extent)[0];
    expect(signature.fit ?? 1).toBe(1);
    expect(signature.clip ?? signature.ends ?? signature.fade).toBeUndefined();
    expect(signature.sizePx).toBeGreaterThanOrEqual(15 * k);
    for (const other of p.offers.filter(o => o.card.item !== id)) {
      expect(ink(nameOf(other.card.item!), extent)).toHaveLength(0);
      expect(ink(words(other.effect.key, other.effect.vars), extent)).toHaveLength(0);
    }
    const cells = items.filter(t => inside(t.rect, extent));
    for (const cell of cells) expect(cells.some(t => t !== cell && near(t.rect, cell.rect))).toBe(false);
    for (const word of [offer.effect, ...(offer.mount ? [offer.mount.gains] : [])]) {
      const literal = words(word.key, word.vars);
      const cells = ink(literal, extent);
      expect(cells).toHaveLength(1);
      const cell = cells[0], element = entry.children!.find(a => a.text_key === word.key)!;
      expect(cell.sizePx).toBe(sizeAt(statStyle, p.source) * k);
      expect(cell.sizePx).toBe(52.5);
      expect(cell.fit ?? 1).toBe(1);
      expect(cell.clip ?? cell.fade ?? cell.ends).toBeUndefined();
      const lines = cell.told ?? [cell.text];
      expect(lines.length).toBeLessThanOrEqual(3);
      expect(lines.length * cell.sizePx * cell.lineHeight).toBeLessThanOrEqual(cell.rect.height);
      for (const line of lines) expect(wordWidth(element, file, line)! * k).toBeLessThanOrEqual(cell.rect.width);
    }
  });
  return { rail, lessonBox, targets: groups.map(t => t.hit), upper, lower };
}

it('125% first: A cold first rest stays ordinary even after submission', async () => {
  const { c, app, picks, saved } = await fresh();
  earn(c, 1);
  const cold = app.refresh();
  expect(c.ui().handOpen).toBe(0);
  expect(cold.fitted).toBe(false);
  expect(cold.shown).toEqual([FIRST_CARD]);
  app.draw(cold);
  expect(app.refresh().fitted).toBe(false);
  expect([picks(), saved(), seen(c)]).toEqual([[], [], []]);
  console.info('COLD733', JSON.stringify([cold.fitted, cold.shown, c.state()!.run.gateTick]));
});

it('125% first: A mixed first rest cannot promote a visible entrance', async () => {
  const { c, app, opened, picks, saved } = await fresh();
  earn(c, 1, opened);
  app.move({ x: 180, y: 840 });
  const mixed = app.refresh();
  expect(mixed.fitted).toBe(false);
  app.draw(mixed);
  expect(app.refresh().fitted).toBe(false);
  expect([picks(), saved(), seen(c)]).toEqual([[], [], []]);
  console.info('MIX733', JSON.stringify([mixed.fitted, mixed.shown, c.state()!.run.gateTick]));
});

it('125% first: An earned first install grants only visible contacts and hands off to the second receipt', async () => {
  const { c, app, opened, snapshot, saved, picks, persist } = await fresh();
  earn(c, 1, opened);
  expect(hand(c)!.cards.map(card => card.item)).toEqual(['knight_lance', 'blight_curse', 'relic_trolls_heart']);
  const before = snapshot(), entrance = app.glass(), first = app.refresh();
  expect(app.glass()).toBe(entrance);
  expect(first.shown).toEqual([FIRST_CARD]);
  expect(c.ui().handOpen).toBe(0);
  const measured = metrics(c, first), start = point(first);
  console.info('INK733', JSON.stringify({ open: c.ui().handOpen, hp: healthVars(c.state()!.rider), shape: shape(first),
    ink: first.visible.map(t => [clean((t.told ?? [t.text]).join(' ')), t.rect, t.sizePx, t.fit, !!t.clip]) }));
  const early = app.down('touch', start);
  const earlyLift = app.up('touch', null);
  const visible = app.current();
  app.draw(visible);
  const down = app.down('touch', start), grant = typeof app.owner()?.allow;
  const cancel = app.up('touch', null);
  const result = { fitted: first.fitted, frame: !!first.frame, early, earlyLift, down, grant, cancel };
  console.info('ROUTE733', JSON.stringify({ ...result, measured, gate: c.state()!.run.gateTick, shown: first.shown,
    saved: saved(), picks: picks(), unchanged: before === snapshot() }));
  expect(result, 'The installed first receipt must own visible touch').toEqual({
    fitted: true, frame: true, early: null, earlyLift: null, down: 'rest:card:0', grant: 'function', cancel: null });
  expect(measured).toEqual({ owners: [1, 1, 1], tags: 3, slots: 12, hints: 0, margins: [16, 16] });
  expect(snapshot()).toBe(before);
  const stable = geometry(first);
  inspectDevice(c, first, stable);
  const delay = restData().longPressS;
  for (const [i, id] of ids.entries()) {
    const p = app.refresh(), target = control(p, id), at = centre(target.hit);
    expect(p.fitted).toBe(true);
    app.draw(p);
    expect(app.down('touch', at)).toBe('rest:' + id);
    const held = app.owner();
    expect(held?.allow).toBeTypeOf('function');
    c.handRested(delay / 2);
    expect(c.ui().handDetail ?? null).toBeNull();
    c.handRested(delay);
    expect(c.ui().handDetail).toEqual(i < 3 ? { card: i } : { tool: target.name });
    const read = app.refresh();
    expect(read.fitted).toBe(true);
    expect(read.shown).toEqual([FIRST_CARD]);
    expect(shape(read)).toEqual(shape(first));
    const layout = inspectDevice(c, read, stable);
    const owner = read.laid.elements.find(e => e.name === 'inspection')!;
    const [x, y, width, height] = owner.box!;
    const surface = blockRect(c.layout(), { x, y, width, height });
    expect(inside(surface, c.layout().safe)).toBe(true);
    for (const b of [layout.rail, layout.lessonBox, ...layout.targets]) expect(near(b, surface)).toBe(false);
    const cells = read.visible.filter(t => inside(t.rect, surface));
    expect(cells.length).toBe(owner.children!.length);
    for (const cell of cells) {
      const el = owner.children!.find(e => clean(saidBy(e)) === clean((cell.told ?? [cell.text]).join(' ')))!;
      expect(cell.sizePx).toBeGreaterThanOrEqual(15 * c.layout().pxPerUnit);
      expect(cell.sizePx).toBe(sizeAt(el, read.laid) * c.layout().pxPerUnit);
      expect(cell.clip ?? cell.fade ?? cell.ends).toBeUndefined();
      const lines = cell.told ?? [cell.text];
      for (const line of lines) expect(wordWidth(el, read.laid, line)! * c.layout().pxPerUnit).toBeLessThanOrEqual(cell.rect.width);
      expect(lines.length * cell.sizePx * cell.lineHeight).toBeLessThanOrEqual(cell.rect.height);
      expect(cells.some(t => t !== cell && near(t.rect, cell.rect))).toBe(false);
    }
    const labels = owner.children!.map(saidBy);
    for (const s of labels) expect(read.visible.some(t => inside(t.rect, surface)
      && clean((t.told ?? [t.text]).join(' ')) === clean(s) && !t.clip && (t.fit ?? 1) === 1)).toBe(true);
    if (i < read.offers.length) {
      const o = read.offers[i];
      expect(owner.children![0].name_id).toBe(o.card.item);
      for (const e of [o.rankWord!, ...(o.element ? [o.element] : []), ...o.body.slice(1), o.partner!, ...(o.mount ? [o.mount.name, o.mount.stageWord, o.mount.benefit] : [])])
        expect(labels).toContain(words(e.key, e.vars));
    } else expect(labels).toContain(words('run.card.help_' + inputs.tools.order[i - read.offers.length]));
    const required = [
      ["Knight's Lance", 'New', 'Holy', 'Stage 1 of 3', 'Halo', 'Evolves with Gilded Spurs', 'Each kill heals you a little.'],
      ['Blight Curse', 'New', 'Blight', 'Stage 1 of 3', 'Blight Veins', "Evolves with Gambler's Bones", 'Foes that touch your mount get Rot.'],
      ["Troll's Heart", 'New', 'Max health +10%', 'Heal 0.1 health a second', 'Evolves Censer'],
    ];
    if (i < 3) expect(labels.map(clean).sort()).toEqual([...required[i]].sort());
    for (const s of labels) expect(read.visible.filter(t => inside(t.rect, surface)
      && clean((t.told ?? [t.text]).join(' ')) === clean(s))).toHaveLength(1);
    console.info('DETAIL733', id, JSON.stringify(labels));
    app.draw(read);
    expect(app.owner()).toBe(held);
    expect(app.up('touch', at, 2, delay)).toBeNull();
    expect(c.ui().handDetail ?? null).toBeNull();
    const back = app.refresh();
    expect(shape(back)).toEqual(shape(first));
    expect(c.ui().handOpen).toBe(0);
    app.draw(back);
    expect(app.down('touch', at)).toBe('rest:' + id);
    expect(app.up('touch', point(back, ids[(i + 1) % ids.length]))).toBeNull();
    expect(app.down('touch', at)).toBe('rest:' + id);
    expect(app.up('touch', null)).toBeNull();
    expect(snapshot()).toBe(before);
    console.info('READ733', id, delay);
  }
  for (const hidden of [true, false]) {
    const shown = app.refresh();
    app.draw(shown);
    expect(app.down('touch', start)).toBe('rest:card:0');
    expect(app.owner()?.allow).toBeTypeOf('function');
    if (hidden) app.draw(shown, true);
    else expect(() => app.draw(shown, false, 'throw')).toThrow('interrupted render');
    app.draw(shown);
    expect(app.up('touch', start)).toBeNull();
    expect(snapshot()).toBe(before);
  }
  // A closed card changes the rim but neither buys nor credits it. The new
  // receipt must actually be seen before another contact can take that card.
  app.draw(app.refresh());
  for (const index of [1, 2, 0]) {
    const id = ids[index], q = point(first, id);
    expect(app.down('touch', q)).toBe('rest:' + id);
    expect(app.owner()?.allow).toBeTypeOf('function');
    expect(app.up('touch', q)).toBe(id);
    expect(c.ui().handOpen).toBe(index);
    expect(snapshot()).toBe(before);
    const changed = app.refresh();
    expect(changed.fitted).toBe(true);
    inspectDevice(c, changed, stable);
    expect(app.down('touch', q)).toBeNull();
    expect(app.up('touch', q)).toBeNull();
    expect(snapshot()).toBe(before);
    app.draw(changed);
    console.info('RIM733', index, JSON.stringify([picks(), saved()]));
  }
  expect(app.down('touch', start)).toBe('rest:card:0');
  expect(app.owner()?.allow).toBeTypeOf('function');
  expect(app.up('touch', start)).toBe('card:0');
  expect(saved()).toEqual([]);
  advance(c, () => !hand(c));
  expect(picks()).toEqual([{ type: 'pick', position: 0, tick: 640 }]);
  expect(c.state()!.build.weapons.map(w => w.item)).toContain('knight_lance');
  expect(first.frame!.current(first.source, first.page)).toBe(false);
  await persist([FIRST_CARD]);
  app.leave();
  earn(c, 2, opened);
  expect(hand(c)!.cards.map(card => card.item)).toEqual(['censer', 'iron_bulwark', 'longbow']);
  const second = app.refresh(), next = point(second);
  expect(second.fitted).toBe(true);
  expect(second.shown).toEqual([CARD_TOOLS]);
  expect(app.down('touch', next)).toBeNull();
  expect(app.up('touch', next)).toBeNull();
  app.draw(second);
  expect(app.down('touch', next)).toBe('rest:card:0');
  expect(app.owner()?.allow).toBeTypeOf('function');
  expect(app.up('touch', next)).toBe('card:0');
  expect(saved()).toEqual([FIRST_CARD]);
  advance(c, () => !hand(c));
  expect(picks()).toEqual([{ type: 'pick', position: 0, tick: 640 }, { type: 'pick', position: 0, tick: 848 }]);
  await persist(lessons);
  console.info('CLOSE733', JSON.stringify([picks(), saved()]));
});

it('125% first: Mixed input during a first grant retires the old release', async () => {
  const { c, app, opened, picks, saved } = await fresh();
  earn(c, 1, opened);
  const first = app.refresh(), q = point(first);
  expect(first.fitted).toBe(true);
  app.draw(first);
  expect(app.down('touch', q)).toBe('rest:card:0');
  expect(app.owner()?.allow).toBeTypeOf('function');
  app.move(q);
  expect(app.refresh()).toBe(first);
  expect(app.stale()).toBe(true);
  expect(app.up('touch', q)).toBeNull();
  c.step();
  expect([picks(), saved(), seen(c)]).toEqual([[], [], []]);
});

it('125% first: A turn while holding the first grant invalidates its frame and release', async () => {
  const { c, app, opened, picks, saved } = await fresh();
  earn(c, 1, opened);
  const first = app.refresh(), q = point(first);
  expect(first.fitted).toBe(true);
  app.draw(first);
  expect(app.down('touch', q)).toBe('rest:card:0');
  expect(app.owner()?.allow).toBeTypeOf('function');
  c.setWindow(windowOf('phoneSideways'));
  expect(first.frame!.current(first.source, first.page)).toBe(false);
  advance(c, () => c.screen().id === 'pause');
  expect(app.up('touch', q)).toBeNull();
  expect(app.owner()).toBeNull();
  expect(app.taps.waits(2)).toBe(false);
  expect([picks(), saved(), seen(c)]).toEqual([[], [], []]);
});

// Keep the same surface and route through the H2 size change. The 100%
// picture must really be installed, not just bound in a side calculation.
async function earnedSecondAt100() {
  await loadLayout('hud', 'hud_wave', family, 100);
  await loadLayout(HAND_STANDARD.id, HAND_STANDARD.moment, family, 100);
  for (const m of Object.values(HAND_MOMENTS)) await loadLayout(screens[0], m, family, 100);
  const ride = await fresh();
  const { c, app, opened, picks, saved, persist } = ride;
  earn(c, 1, opened);
  const first = app.refresh(), q = point(first);
  expect([first.fitted, first.shown]).toEqual([true, [FIRST_CARD]]);
  app.draw(first);
  expect(app.down('touch', q)).toBe('rest:card:0');
  expect(app.up('touch', q)).toBe('card:0');
  advance(c, () => !hand(c));
  expect(picks()).toEqual([{ type: 'pick', position: 0, tick: 640 }]);
  await persist([FIRST_CARD]);
  app.leave();
  c.setTextSize(100);
  earn(c, 2, opened, 100);
  const deal = hand(c)!;
  expect(deal.cards.map(card => card.item)).toEqual(['censer', 'iron_bulwark', 'longbow']);
  const old = app.refresh();
  expect(old.source).toBe(loadedLayout(HAND_STANDARD.id, HAND_STANDARD.moment, family, 100));
  expect([old.fitted, old.shown, c.ui().handOpen]).toEqual([true, [CARD_TOOLS], null]);
  expect(old.frame!.current(old.source, old.page)).toBe(true);
  expect(app.glass()).not.toBe(old);
  const ledger = () => JSON.stringify([deal, c.state()!.charges, picks(), seen(c), saved()]);
  const before = ledger();
  function unchanged() {
    expect(hand(c)).toBe(deal);
    expect(ledger()).toBe(before);
    expect(firstHandLesson(c.state()!, c.ui())).toEqual({ moment: HAND_MOMENTS.second, keys: [CARD_TOOLS] });
    expect([seen(c), saved()]).toEqual([[FIRST_CARD], [FIRST_CARD]]);
  }
  function switchSize() {
    c.setTextSize(pct);
    expect(old.frame!.current(old.source, old.page)).toBe(false);
    c.step(); // handOpens follows the live text size on the rules step.
    expect([c.store.textSizePct(), c.ui().handMoment?.name, c.ui().handOpen]).toEqual([125, 'rest', 0]);
    unchanged();
  }
  return { ...ride, old, unchanged, switchSize };
}

it('125% earned H2: replace an undrawn 100% tools receipt before granting a new touch', async () => {
  const { c, app, old, unchanged, switchSize, picks, persist } = await earnedSecondAt100();
  switchSize();
  const second = app.refresh();
  expect(second.source).toBe(loadedLayout(HAND_STANDARD.id, HAND_STANDARD.moment, family, pct));
  expect(second.page).not.toBe(old.page);
  expect([second.fitted, second.shown], 'clean H2 rebind must not drop the still-due tools lesson')
    .toEqual([true, [CARD_TOOLS]]);
  const stable = geometry(second);
  function check(p: Picture) {
    expect(p.fitted).toBe(true);
    expect(p.frame!.current(p.source, p.page)).toBe(true);
    expect(p.shown).toEqual([CARD_TOOLS]);
    expect(geometry(p)).toBe(stable);
    expect(p.page.controls.filter(t => t.enabled && !t.unseen).map(t => t.id).sort()).toEqual([...ids].sort());
    for (const id of ids) {
      const t = control(p, id);
      expect(t.hit).toEqual(t.drawn);
      expect(at(p.page, point(p, id))).toBe(t);
    }
    const ink = p.visible.filter(i => clean((i.told ?? [i.text]).join(' ')) === clean(words(CARD_TOOLS)));
    expect(ink).toHaveLength(1);
    const label = ink[0]!;
    expect(!label.clip && !label.ends && !label.fade && (label.fit ?? 1) === 1 && inside(label.rect, c.layout().safe)).toBe(true);
    expect(p.page.controls.some(t => !t.unseen && (near(t.hit, label.rect) || near(t.drawn, label.rect)))).toBe(false);
    unchanged();
  }
  check(second);
  const q = point(second);
  expect(app.down('touch', q)).toBeNull();
  expect(app.up('touch', q)).toBeNull();
  app.draw(second);
  for (const index of [1, 2, 0]) {
    const id = ids[index]!, where = point(second, id);
    expect(app.down('touch', where)).toBe('rest:' + id);
    expect(app.owner()?.allow).toBeTypeOf('function');
    expect(app.up('touch', where)).toBe(id);
    expect(c.ui().handOpen).toBe(index);
    const next = app.refresh();
    check(next);
    expect(app.down('touch', where)).toBeNull();
    expect(app.up('touch', where)).toBeNull();
    app.draw(next);
    unchanged();
  }
  const tick = c.state()!.run.gateTick;
  expect(app.down('touch', q)).toBe('rest:card:0');
  expect(app.up('touch', q)).toBe('card:0');
  expect(seen(c)).toEqual([FIRST_CARD]);
  advance(c, () => !hand(c));
  expect(picks()).toEqual([{ type: 'pick', position: 0, tick: 640 }, { type: 'pick', position: 0, tick }]);
  await persist(lessons);
});

// Close by a direct core action, not a fake release on unseen glass. These
// controls isolate the old receipt: neither submits a visible 125% page.
for (const held of [false, true]) {
  it(held ? '125% earned H2: retire the held 100% lift but keep its visible lesson'
    : '125% earned H2: hidden and stale 100% submissions earn nothing on switch', async () => {
    const { c, app, old, unchanged, switchSize, picks, persist } = await earnedSecondAt100();
    const q = point(old);
    if (held) {
      app.draw(old);
      expect(app.down('touch', q)).toBe('rest:card:0');
      expect(app.owner()?.allow).toBeTypeOf('function');
    } else {
      app.draw(old, true);
      expect(app.glass()).not.toBe(old);
    }
    switchSize();
    if (held) {
      app.refresh();
      expect(app.up('touch', q)).toBeNull();
      expect(app.owner()).toBeNull();
      expect(app.taps.waits(2)).toBe(false);
      c.step();
    } else {
      old.frame!.submit(old.page, { visible: () => true, render: page => page });
      const next = app.refresh();
      expect(next.source).toBe(loadedLayout(HAND_STANDARD.id, HAND_STANDARD.moment, family, pct));
      app.draw(next, true);
    }
    unchanged();
    const tick = c.state()!.run.gateTick;
    expect(c.act('card:0')).toBe('input');
    advance(c, () => !hand(c));
    expect(picks()).toEqual([{ type: 'pick', position: 0, tick: 640 }, { type: 'pick', position: 0, tick }]);
    await persist(held ? lessons : [FIRST_CARD]);
  });
}
