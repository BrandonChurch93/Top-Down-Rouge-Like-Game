import './fit/limit-loop';
import { toolTold } from '../../src/sim/cards/told';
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
import { momentData, restData } from '../../src/app/hand-moment/data';
import { holds } from '../../src/app/hand-moment/index';
import { flagWords } from '../../src/ui/settings-rows';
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
  console.info('TITLE704', hit.id, down.type, up.type, JSON.stringify(point));
}

type Point = { x: number; y: number };
type Picture = { source: LayoutFile; page: Composed; frame: HandFrame | null; key: string; fitted: boolean; shown: string[] };
type Rest = { id: string; enabled: boolean; pointer: number; allow?: TabletLift };
const cross = { x: 180, y: 1380 }, blank = { x: 180, y: 840 };
const reroll = 'run.card.tool_reroll';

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
    current: () => last!, leave() { last = glass = null; } };
}

async function firstPick() {
  const saves = createSaves({ door: memoryDoor(new Map()) });
  expect(await saves.open()).toMatchObject({ status: 'saved', local: 'new' });
  expect(saves.account().first_ride).toEqual([]);
  expect(SEED).toBe(20261202);
  const c = createCore({ seed: SEED, window: { name: null, width: 1179, height: 2556,
    deviceScale: 3, touch: true, insets: { top: 0, right: 0, bottom: 0, left: 0 } }, handMoment: true, saves });
  const focus = new Focus();
  title(c, focus);
  const app = surface(c, focus);
  earn(c, 1);
  const first = app.refresh();
  expect(first.shown).toEqual([FIRST_CARD]);
  expect(first.frame).not.toBeNull();
  app.draw(first);
  const point = centre(first.page.controls.find(t => t.id === 'card:0')!.hit);
  expect(app.down('touch', point)).toBe('rest:card:0');
  expect(app.up('touch', point)).toBe('card:0');
  advance(c, () => !hand(c));
  expect(c.state()!.build.weapons.map(w => w.item)).toContain('knight_lance');
  expect((await saves.retry()).saved).toBe(true);
  expect(seen(c)).toEqual([FIRST_CARD]);
  app.leave();
  return { c, saves, app };
}

async function ride() {
  const { c, saves, app } = await firstPick();
  earn(c, 2, () => {
    const opening = app.refresh();
    expect(opening.fitted).toBe(false);
    app.draw(opening);
  });
  expect(hand(c)!.cards.map(card => card.item)).toEqual(['censer', 'iron_bulwark', 'longbow']);
  const entrance = app.glass()!, fitted = app.refresh();
  expect(fitted.fitted).toBe(true);
  expect(fitted.shown).toEqual([CARD_TOOLS]);
  expect(app.glass()).toBe(entrance);
  const tool = centre(fitted.page.controls.find(t => t.id === reroll)!.hit);
  expect([cross, blank, tool].map(p => at(fitted.page, p)?.id)).toEqual(['card:0', undefined, reroll]);
  const snapshot = () => JSON.stringify([hand(c), c.state()!.charges, c.replay()!.inputs, seen(c),
    saves.account().first_ride.filter(k => lessons.includes(k))]);
  expect(c.replay()!.inputs.filter(i => i.type === 'pick')).toEqual([{ type: 'pick', position: 0, tick: 640 }]);
  const before = snapshot();
  function unchanged(label: string, down: string | null, up: string | null) {
    c.step();
    const result = { down, up, intact: snapshot() === before, rest: app.owner()?.id ?? null };
    console.info('POINTER704', label, JSON.stringify({ ...result, charges: c.state()!.charges,
      inputs: c.replay()!.inputs.filter(i => i.type === 'pick' || i.type === 'reroll'), seen: seen(c) }));
    expect(result, 'Only the visible deal can accept a landing').toEqual({ down: null, up: null, intact: true, rest: null });
  }
  return { app, c, fitted, tool, entrance, unchanged, snapshot, before };
}

function ordinary(p: Picture, tool: Point) {
  expect(p.fitted).toBe(false);
  expect([cross, blank, tool].map(q => at(p.page, q)?.id)).toEqual(['card:1', 'card:0', reroll]);
  expect(p.shown).not.toContain(CARD_TOOLS);
  expect(p.frame).toBeNull();
}

const poses = (p: Picture) => p.page.controls.filter(t => !t.unseen).map(t => [t.id, t.enabled, t.hit, t.drawn]);

it('A mouse cannot choose a different row before the first ordinary paint', async () => {
  const { app, fitted, tool, unchanged } = await ride();
  app.draw(fitted);
  const start = app.down('mouse', cross);
  expect(app.glass()).toBe(fitted);
  ordinary(app.current(), tool);
  console.info('POSE704', JSON.stringify({ fitted: poses(fitted), ordinary: poses(app.current()), cross, blank, tool }));
  const finish = app.up('mouse', cross);
  unchanged('mouse cross', start, finish);
});

it('A mouse cannot spend a same-position Reroll on down before ordinary paint', async () => {
  const { app, fitted, tool, unchanged } = await ride();
  app.draw(fitted);
  const start = app.down('mouse', tool);
  expect(app.glass()).toBe(fitted);
  ordinary(app.current(), tool);
  unchanged('same tool', start, app.up('mouse', tool));
});

it('A mixed touch on drawn blank space cannot acquire the incoming card', async () => {
  const { app, fitted, tool, unchanged } = await ride();
  app.draw(fitted);
  app.move(blank);
  const start = app.down('touch', blank);
  expect(app.glass()).toBe(fitted);
  ordinary(app.current(), tool);
  unchanged('mixed blank', start, app.up('touch', blank));
});

it('A hidden fallback draw cannot authorise a mouse click on the old blank', async () => {
  const { app, fitted, tool, unchanged } = await ride();
  app.draw(fitted);
  app.move(blank);
  const rows = app.refresh();
  ordinary(rows, tool);
  app.draw(rows, true);
  expect(app.glass()).toBe(fitted);
  unchanged('hidden ordinary', app.down('mouse', blank), app.up('mouse', blank));
});

it('Pen cannot displace the finger that owns the fitted card', async () => {
  const { app, fitted, unchanged } = await ride();
  app.draw(fitted);
  expect(app.down('touch', cross)).toBe('rest:card:0');
  const owner = app.owner(), tap = app.taps.waiting(2);
  expect(owner?.allow).toBeTypeOf('function');
  expect(tap?.id).toBe('card:0');
  const other = centre(fitted.page.controls.find(t => t.id === 'card:2')!.hit);
  const start = app.down('pen', other, 3);
  const kept = app.owner() === owner && app.taps.waiting(2) === tap;
  const finish = app.up('pen', other, 3);
  expect(app.up('touch', null)).toBeNull();
  unchanged('pen owner kept=' + kept, start, finish);
  expect(kept).toBe(true);
});

it('An unnamed pointer cannot choose a newly fitted card over the ordinary entrance', async () => {
  const { app, entrance, unchanged } = await ride();
  expect(app.glass()).toBe(entrance);
  unchanged('empty type', app.down('', cross), app.up('', cross));
});

it('An invisible fitted submit cannot give pen an early action', async () => {
  const { app, fitted, entrance, unchanged } = await ride();
  app.draw(fitted, true);
  expect(app.glass()).toBe(entrance);
  unchanged('hidden pen', app.down('pen', cross), app.up('pen', cross));
});

it('A fresh mouse press after a real fallback render may choose its own row', async () => {
  const { app, fitted, tool, c } = await ride();
  app.draw(fitted);
  app.move(cross);
  const rows = app.refresh();
  ordinary(rows, tool);
  app.draw(rows);
  expect(app.glass()).toBe(rows);
  expect(app.down('mouse', cross)).toBe('pick:card:1');
  expect(app.up('mouse', cross)).toBe('card:1');
  advance(c, () => !hand(c));
  expect(c.replay()!.inputs.filter(i => i.type === 'pick').map(i => i.position)).toEqual([0, 1]);
  expect(seen(c)).toEqual(lessons);
  console.info('ROW704', JSON.stringify({ tool, frame: !!rows.frame, picked: 1 }));
});

it('A displayed plate supports reading and cancellation and a fresh tap, never a premature credit', async () => {
  const { app, fitted, c, before, snapshot } = await ride();
  expect(app.down('touch', cross)).toBeNull();
  expect(app.up('touch', cross)).toBeNull();
  app.draw(fitted);
  expect(app.down('touch', cross)).toBe('rest:card:0');
  const delay = restData().longPressS;
  c.handRested(delay);
  expect(c.ui().handDetail).toMatchObject({ card: 0 });
  const read = app.refresh();
  expect(read.fitted).toBe(true);
  app.draw(read);
  expect(app.up('touch', cross, 2, delay)).toBeNull();
  expect(c.ui().handDetail).toBeNull();
  app.draw(app.refresh());
  expect(app.down('touch', cross)).toBe('rest:card:0');
  expect(app.up('touch', null)).toBeNull();
  expect(snapshot()).toBe(before);
  expect(app.down('touch', cross)).toBe('rest:card:0');
  expect(app.up('touch', cross)).toBe('card:0');
  advance(c, () => !hand(c));
  expect(c.replay()!.inputs.filter(i => i.type === 'pick').map(i => i.position)).toEqual([0, 0]);
  expect(seen(c)).toEqual(lessons);
  console.info('READ704', delay, JSON.stringify(fitted.shown));
});

it('A genuine turn retires the fitted receipt and the waiting release', async () => {
  const { app, fitted, c } = await ride();
  app.draw(fitted);
  expect(app.down('touch', cross)).toBe('rest:card:0');
  const charges = JSON.stringify(c.state()!.charges);
  c.setWindow(windowOf('phoneSideways'));
  expect(fitted.frame!.current(fitted.source, fitted.page)).toBe(false);
  advance(c, () => c.screen().id === 'pause');
  expect(c.layout().family).toBe('sideways_phone');
  expect(app.up('touch', cross)).toBeNull();
  expect(app.owner()).toBeNull();
  expect(app.taps.waits(2)).toBe(false);
  expect(c.replay()!.inputs.filter(i => i.type === 'pick')).toHaveLength(1);
  expect(JSON.stringify(c.state()!.charges)).toBe(charges);
  expect(seen(c)).toEqual([FIRST_CARD]);
  console.info('TURN704', c.screen().id, c.layout().family);
});

it('A failed ordinary render interrupts even a matching held tool through a repaint', async () => {
  const { app, fitted, tool, c, snapshot, before } = await ride();
  app.draw(fitted);
  app.move(tool);
  const rows = app.refresh();
  ordinary(rows, tool);
  app.draw(rows);
  expect(app.down('pen', tool)).toBe('rest:' + reroll);
  expect(() => app.draw(rows, false, 'throw')).toThrow('interrupted render');
  app.draw(rows);
  expect(app.up('pen', tool)).toBeNull();
  expect(snapshot()).toBe(before);
  expect(app.down('mouse', tool)).toBe('acted:' + reroll);
  expect(app.up('mouse', tool)).toBeNull();
  c.step();
  expect(c.state()!.charges.reroll).toBe(0);
  expect(c.replay()!.inputs.filter(i => i.type === 'reroll')).toEqual([{ type: 'reroll', tick: 848 }]);
});

it('A real ordinary hover redraw keeps the mouse owner and rejects a foreign touch', async () => {
  const { app, fitted, tool, c, snapshot, before } = await ride();
  app.draw(fitted);
  app.move(cross);
  const rows = app.refresh();
  ordinary(rows, tool);
  app.draw(rows);
  expect(app.down('mouse', cross)).toBe('pick:card:1');
  expect(c.ui().handFocus).toMatchObject({ card: 1 });
  expect(app.down('touch', blank, 3)).toBeNull();
  expect(app.up('touch', blank, 3)).toBeNull();
  const hover = app.refresh();
  expect(poses(hover)).toEqual(poses(rows));
  app.draw(hover);
  expect(snapshot()).toBe(before);
  expect(app.up('mouse', cross)).toBe('card:1');
  advance(c, () => !hand(c));
  expect(c.replay()!.inputs.filter(i => i.type === 'pick').map(i => i.position)).toEqual([0, 1]);
});

it('Wrong picture and hidden ordinary renders retire the press through the entire choice delay', async () => {
  const { app, fitted, tool, c, snapshot, before } = await ride();
  app.draw(fitted);
  app.move(cross);
  const rows = app.refresh();
  ordinary(rows, tool);
  app.draw(rows, false, fitted.page);
  expect(app.down('mouse', blank)).toBeNull();
  expect(app.up('mouse', blank)).toBeNull();
  app.draw(rows);
  expect(app.down('mouse', cross)).toBe('pick:card:1');
  app.draw(rows, true);
  app.draw(app.refresh());
  expect(app.up('mouse', cross)).toBeNull();
  for (let i = 0; i <= holds(momentData(), false).choice; i++) expect(c.step()).toBe(true);
  expect(c.ui().handMoment?.name).toBe('rest');
  expect(snapshot()).toBe(before);
  app.draw(app.refresh());
  expect(app.down('', cross)).toBe('rest:card:1');
  expect(app.up('', cross)).toBe('card:1');
});

it('Two live ride thumbs never count as an ordinary hand press owner', async () => {
  const { app, c } = await firstPick();
  expect(c.store.setting('touch_second_thumb_facing')).toBe(flagWords()[0]);
  const h = c.window().height;
  app.wire.landed(7, 160, h - 300, h);
  app.wire.landed(8, 970, h - 300, h);
  app.wire.read();
  const owners = () => [app.thumbs.rides(), app.thumbs.aims()];
  expect(owners()).toEqual([7, 8]);
  earn(c, 2, () => app.draw(app.refresh()));
  const rows = app.refresh();
  expect(rows.fitted).toBe(false);
  app.draw(rows);
  const point = centre(rows.page.controls.find(t => t.id === 'card:0')!.hit);
  expect(app.down('touch', point, 9, false)).toBe('rest:card:0');
  expect(app.up('touch', point, 9, 0, false)).toBe('card:0');
  expect(owners()).toEqual([7, 8]);
  app.wire.letGo();
  expect(owners()).toEqual([null, null]);
});

function noLateChoice(c: Core) {
  for (let i = 0; i <= holds(momentData(), false).choice; i++) expect(c.step()).toBe(true);
  expect(c.ui().handMoment?.name).toBe('rest');
  expect(c.replay()!.inputs.filter(i => i.type === 'pick').map(i => i.position)).toEqual([0]);
  expect(c.state()!.charges.reroll).toBe(1);
  expect(seen(c)).toEqual([FIRST_CARD]);
}
function choseRow(c: Core, position: number) {
  advance(c, () => !hand(c));
  expect(c.replay()!.inputs.filter(i => i.type === 'pick').map(i => i.position)).toEqual([0, position]);
}

it('Painting the ordinary row between mouse down and up cannot finish the first click', async () => {
  const { app, c, fitted, tool } = await ride();
  app.draw(fitted);
  expect(app.down('mouse', cross)).toBeNull();
  const rows = app.current();
  ordinary(rows, tool);
  app.draw(rows);
  expect(app.up('mouse', cross)).toBeNull();
  noLateChoice(c);
  app.draw(app.refresh());
  expect(app.down('mouse', cross)).toBe('pick:card:1');
  expect(app.up('mouse', cross)).toBe('card:1');
  choseRow(c, 1);
});

it('Controller input can return to ordinary, but a mouse needs the visible replacement', async () => {
  const { app, c, fitted, tool } = await ride();
  function inspect(label: string, picture: Picture) {
    const state = c.state()!, told = toolTold(state, hand(c)!);
    const all = picture.page.controls;
    const info = all.map(t => ({ id: t.id, enabled: t.enabled, unseen: !!t.unseen,
      hit: t.hit, drawn: t.drawn, centre: centre(t.hit), at: at(picture.page, centre(t.hit))?.id ?? null }));
    console.info('VIEW715', JSON.stringify({ label, visible: app.glass() === picture, device: c.ui().lesson?.device,
      fitted: picture.fitted, frame: !!picture.frame, focus: c.ui().handFocus, charges: state.charges, told, info }));
    const row = all.filter(t => t.id.startsWith('run.card.tool_'));
    const names = ['reroll', 'hold', 'banish', 'skip'] as const;
    expect(row.map(t => t.id)).toEqual(names.map(name => 'run.card.tool_' + name));
    expect(state.charges).toMatchObject({ reroll: 1, hold: 1, banish: 1 });
    names.forEach((name, index) => {
      const control = row[index]!;
      expect(control.unseen).not.toBe(true);
      expect(told[name]).toBe('ready');
      expect(control.enabled).toBe(name === 'skip' || (state.charges[name] > 0 && told[name] === 'ready'));
      expect(at(picture.page, centre(control.hit))).toBe(control);
    });
    const cards = all.filter(t => t.id.startsWith('card:'));
    expect(cards.map(t => t.id)).toEqual(['card:0', 'card:1', 'card:2']);
    for (const card of cards) expect(at(picture.page, centre(card.hit))).toBe(card);
    return row;
  }
  app.draw(fitted);
  const low = inspect('fitted', fitted);
  app.pad();
  const rows = app.refresh();
  const high = rows.page.controls.filter(t => t.id.startsWith('run.card.tool_'));
  expect(high).toHaveLength(4);
  ordinary(rows, centre(high[0]!.hit));
  high.forEach((t, i) => {
    expect(foot(t.hit)).toBeLessThanOrEqual(low[i]!.hit.y);
    expect(at(rows.page, centre(low[i]!.hit))).toBeNull();
    expect(at(fitted.page, centre(t.hit))).toBeNull();
  });
  expect(app.glass()).toBe(fitted);
  expect(app.down('mouse', blank)).toBeNull();
  app.draw(app.refresh());
  expect(app.up('mouse', blank)).toBeNull();
  noLateChoice(c);
  // This time actually submit the controller row. A mouse over its blank
  // space must not spend the incoming Reroll when the device changes.
  app.pad();
  const controller = app.refresh();
  ordinary(controller, centre(high[0]!.hit));
  expect(poses(controller)).toEqual(poses(rows));
  app.draw(controller);
  expect(app.glass()).toBe(controller);
  inspect('controller', controller);
  expect(at(controller.page, tool)).toBeNull();
  expect(app.down('mouse', tool)).toBeNull();
  const incoming = app.current();
  expect(app.glass()).toBe(controller);
  ordinary(incoming, tool);
  const moved = inspect('installed', incoming);
  moved.forEach((t, i) => {
    expect(foot(high[i]!.hit)).toBeLessThanOrEqual(t.hit.y);
    expect(at(incoming.page, centre(high[i]!.hit))).toBeNull();
    expect(at(controller.page, centre(t.hit))).toBeNull();
  });
  app.draw(incoming);
  expect(app.glass()).toBe(incoming);
  inspect('painted', incoming);
  expect(app.up('mouse', tool)).toBeNull();
  noLateChoice(c);
  app.draw(app.refresh());
  expect(app.down('mouse', blank)).toBe('pick:card:0');
  expect(app.up('mouse', blank)).toBe('card:0');
  choseRow(c, 0);
});

it('Equal-size settled window replacement needs a new ordinary install and a new press', async () => {
  const { app, c, fitted, tool } = await ride();
  app.draw(fitted);
  app.move(cross);
  app.draw(app.refresh());
  expect(app.down('mouse', cross)).toBe('pick:card:1');
  const old = app.refresh(), layout = c.layout();
  ordinary(old, tool);
  app.draw(old);
  c.setWindow({ ...c.window() });
  advance(c, () => c.layout() !== layout && !c.state()!.run.frozen);
  expect(c.layout()).toEqual(layout);
  expect(c.turnsLaid()).toBe(0);
  const next = app.refresh();
  ordinary(next, tool);
  expect(next.key).toBe(old.key);
  expect(next.page).not.toBe(old.page);
  expect(app.glass()).toBe(old);
  app.draw(next);
  expect(app.up('mouse', cross)).toBeNull();
  noLateChoice(c);
  const again = c.layout();
  c.setWindow({ ...c.window() });
  advance(c, () => c.layout() !== again && !c.state()!.run.frozen);
  expect(app.down('mouse', cross)).toBeNull();
  expect(app.up('mouse', cross)).toBeNull();
  app.draw(app.refresh());
  expect(app.down('mouse', cross)).toBe('pick:card:1');
  expect(app.up('mouse', cross)).toBe('card:1');
  choseRow(c, 1);
});

it('A second nonprimary touch and a pen do not cancel or redirect the original tap', async () => {
  const { app, c, fitted } = await ride();
  app.draw(fitted);
  expect(app.down('touch', cross)).toBe('rest:card:0');
  const owner = app.owner(), tap = app.taps.waiting(2);
  for (const kind of ['touch', 'pen']) {
    expect(app.down(kind, blank, 3, kind === 'pen')).toBeNull();
    expect(app.up(kind, blank, 3, 0, kind === 'pen')).toBeNull();
    expect(app.owner()).toBe(owner);
    expect(app.taps.waiting(2)).toBe(tap);
    expect(app.current()).toBe(fitted);
  }
  expect(app.up('touch', cross)).toBe('card:0');
  choseRow(c, 0);
});

async function idleContact(kind: 'pen' | '') {
  const { app, c, fitted, tool } = await ride();
  app.draw(fitted);
  expect(app.down(kind, cross)).toBeNull();
  const rows = app.current();
  ordinary(rows, tool);
  expect(app.glass()).toBe(fitted);
  app.draw(rows, true);
  expect(app.up(kind, cross)).toBeNull();
  expect(app.down(kind, cross)).toBeNull();
  app.draw(app.refresh());
  expect(app.up(kind, cross)).toBeNull();
  noLateChoice(c);
  app.draw(app.refresh());
  expect(app.down(kind, cross)).toBe('rest:card:1');
  expect(app.up(kind, cross)).toBe('card:1');
  choseRow(c, 1);
}
it('Idle pen can reach ordinary only with a fresh contact after visible paint', () => idleContact('pen'));
it('Idle unnamed pointer can reach ordinary only after visible paint', () => idleContact(''));
