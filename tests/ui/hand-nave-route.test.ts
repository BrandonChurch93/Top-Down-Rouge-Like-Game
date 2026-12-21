// A fresh opened save, stock title binding, touch ownership and visible app receipts.
// This exercises the register and synchronous surface, not a DOM, textures or GPU.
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
import { widths } from '../../src/ui/own-words';
import type { Rect } from '../../src/ui/window-rule';
import { handPointer } from '../../src/app/hand-pointer';
import { handPressKey } from '../../src/app/hand-baton';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, SEED, windowOf } from '../app/helpers';

const family = 'upright_phone', pct = 100, lessons = [FIRST_CARD, CARD_TOOLS];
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
  expect([level, current, xpNeed(level), state.xp.current, state.run.gateTick, h.inputFrom])
    .toEqual(n === 1 ? [1, 0, 8, 0, 640, 639] : [2, 0, 18, 1, 848, 847]);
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
  console.info('TITLE725', hit.id, down.type, up.type, JSON.stringify(point));
}

type Point = { x: number; y: number };
type Picture = { source: LayoutFile; page: Composed; frame: HandFrame | null; key: string; fitted: boolean; shown: string[] };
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
    last = { page, frame, key, source: room.file, fitted: offer?.kind === 'install', shown };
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
    expect(c.act(id, along)).toBe('input');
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
    console.info('OPEN725', JSON.stringify([hand(c)!.handNo, c.state()!.run.gateTick, c.ui().handMoment?.name]));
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
    margins: [xp.rect.y / c.layout().pxPerUnit, (c.layout().heightPx - Math.max(...extent.map(foot))) / c.layout().pxPerUnit] };
}

it('A cold first rest stays ordinary even after submission', async () => {
  const { c, app, picks, saved } = await fresh();
  earn(c, 1);
  const cold = app.refresh();
  expect(cold.fitted).toBe(false);
  expect(cold.shown).toEqual([FIRST_CARD]);
  app.draw(cold);
  expect(app.refresh().fitted).toBe(false);
  expect([picks(), saved(), seen(c)]).toEqual([[], [], []]);
  console.info('COLD725', JSON.stringify([cold.fitted, cold.shown, c.state()!.run.gateTick]));
});

it('A mixed first rest cannot promote a visible entrance', async () => {
  const { c, app, opened, picks, saved } = await fresh();
  earn(c, 1, opened);
  app.move({ x: 180, y: 840 });
  const mixed = app.refresh();
  expect(mixed.fitted).toBe(false);
  app.draw(mixed);
  expect(app.refresh().fitted).toBe(false);
  expect([picks(), saved(), seen(c)]).toEqual([[], [], []]);
  console.info('MIX725', JSON.stringify([mixed.fitted, mixed.shown, c.state()!.run.gateTick]));
});

it('An earned first install grants only visible contacts and hands off to the second receipt', async () => {
  const { c, app, opened, snapshot, saved, picks, persist } = await fresh();
  earn(c, 1, opened);
  expect(hand(c)!.cards.map(card => card.item)).toEqual(['knight_lance', 'blight_curse', 'relic_trolls_heart']);
  const before = snapshot(), entrance = app.glass(), first = app.refresh();
  expect(app.glass()).toBe(entrance);
  expect(first.shown).toEqual([FIRST_CARD]);
  const geometry = metrics(c, first), start = point(first);
  const early = app.down('touch', start);
  const earlyLift = app.up('touch', null);
  const visible = app.current();
  app.draw(visible);
  const down = app.down('touch', start), grant = typeof app.owner()?.allow;
  const cancel = app.up('touch', null);
  const result = { fitted: first.fitted, frame: !!first.frame, early, earlyLift, down, grant, cancel };
  console.info('ROUTE725', JSON.stringify({ ...result, geometry, gate: c.state()!.run.gateTick, shown: first.shown,
    saved: saved(), picks: picks(), unchanged: before === snapshot() }));
  expect(result, 'The installed first receipt must own visible touch').toEqual({
    fitted: true, frame: true, early: null, earlyLift: null, down: 'rest:card:0', grant: 'function', cancel: null });
  expect(geometry).toEqual({ owners: [1, 1, 1], tags: 3, slots: 12, hints: 0, margins: [16, 16] });
  expect(snapshot()).toBe(before);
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
    app.draw(read);
    expect(app.owner()).toBe(held);
    expect(app.up('touch', at, 2, delay)).toBeNull();
    expect(c.ui().handDetail ?? null).toBeNull();
    const back = app.refresh();
    expect(shape(back)).toEqual(shape(first));
    app.draw(back);
    expect(app.down('touch', at)).toBe('rest:' + id);
    expect(app.up('touch', point(back, ids[(i + 1) % ids.length]))).toBeNull();
    expect(app.down('touch', at)).toBe('rest:' + id);
    expect(app.up('touch', null)).toBeNull();
    expect(snapshot()).toBe(before);
    console.info('READ725', id, delay);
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
  app.draw(app.refresh());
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
  console.info('CLOSE725', JSON.stringify([picks(), saved()]));
});

it('Mixed input during a first grant retires the old release', async () => {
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

it('A turn while holding the first grant invalidates its frame and release', async () => {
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
