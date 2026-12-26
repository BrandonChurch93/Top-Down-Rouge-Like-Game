// A fresh opened save, stock title binding, touch ownership and visible app receipts.
// This exercises the register and synchronous surface, not a DOM, textures or GPU.
import '../ui/fit/limit-loop';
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
import { STEER_GRID } from '../../src/sim/contract/inputs';
import { iconWidth } from '../../src/ui/beside';
import { loadedLaid } from '../../src/ui/laid';
import { firstRideStart } from '../../src/sim/contract/index';
import { firstHandLesson, handRoom, handLessonPlan } from '../../src/ui/binders/first-hand-lesson';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { platesOf } from '../../src/ui/binders/teach_captions';
import { CARD_TOOLS, FIRST_CARD, HAND_MOMENTS, screens } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { compose, type Composed, type Item } from '../../src/ui/compose';
import { formMoment, HAND_STANDARD } from '../../src/ui/flow';
import { COMMITTED, COMMITTED_FAULTS, rowOf, wellOf, lay as resolvePiece } from '../../src/ui/kit-register';
import { loadedLayout, loadLayout } from '../../src/ui/layouts';
import { lineMeasure, widths } from '../../src/ui/own-words';
import { captureHandFaces } from '../../src/ui/binders/g2/hand-face';
import { restData } from '../../src/app/hand-moment/data';
import { settingNumber } from '../../src/data/index';
import { SKIP_FLOOR_XP } from '../../src/sim/cards/index';
import { itemAddress } from '../../src/ui/item-art';
import { bindHud, each, xpShare } from '../../src/ui/bind';
import { handRestStrip } from '../../src/ui/binders/hand-parts';
import { blockRect, pinnedRect, type Pin } from '../../src/ui/window-rule';
import { capsOf, deepTail, inkRow, lineBase, stemRows } from '../../src/ui/strip-words';
import { frameIn } from '../../src/ui/kit-register';
import type { Rect } from '../../src/ui/window-rule';
import { handPointer } from '../../src/app/hand-pointer';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, SEED } from './helpers';
import { formsOf } from '../../src/app/forms';
import { codeOf } from '../../src/ui/kit-register';

const family = 'sideways_phone', pct = 125, lessons = [FIRST_CARD, CARD_TOOLS];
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
  await forms.hold(family, pct, true);
  expect(forms.state(family, pct)).toBe('held');
  for (const m of Object.values(HAND_MOMENTS)) expect(loadedLayout(screens[0], m, family, pct)).not.toBeNull();
});
const forms = formsOf();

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
  console.info('TITLE125', hit.id, down.type, up.type, JSON.stringify(point));
}

type Point = { x: number; y: number };
const pane = 'card pane';
type Picture = { laid: LayoutFile; source: LayoutFile; panes: LayoutFile['elements']; page: Composed; frame: HandFrame | null; key: string; fitted: boolean; shown: string[]; owners: string[][] };
type Rest = { id: string; enabled: boolean; pointer: number; allow?: TabletLift };

// Only the unscrolled, uncovered live hand. No wait, controller loss, prompt,
// slider or list here. The real app decisions run both before and after refresh.
function surface(c: Core, focus: Focus) {
  const taps = new TapWatch(), stick = playerStick(k => c.store.setting(k));
  stick.fit(c.layout().scale * c.window().deviceScale);
  let last: Picture | null = null, glass: Picture | null = null, stale = false;
  let rest: Rest | null = null, fingerLast = true;
  const mouse: Point | null = null;
  let touch: ReturnType<typeof tabletTouch> = null;
  const base = () => ({ page: last?.page ?? null, frame: last?.frame ?? null, stale });
  const thumbs = new Thumbs(1, k => c.store.setting(k));
  const lastDevice = 'pointer' as const;
  const command = () => ({ mixed: tabletThumbs(thumbs) || mouse !== null, lastDevice, fingerLast, rest, taps, touch });
  function ordinaryContact(): boolean { return pointer.ordinaryRequested(); }
  const route = clerestoryRoute(c, () => ({ ...base(), ...command(), mixed: command().mixed || stick.pointer !== null || ordinaryContact(), key: last?.key ?? '', onHand: !!last }));
  const tablet = tabletRoute(c, () => ({ ...base(), input: command() }));
  const mount = {};
  const margin = marginalia(c, () => ({ ...base(), input: command(), keysThere: false, mouseAt: mouse,
    blocked: tabletThumbs(thumbs), surface: mount, losses: 0, pick: null }));
  const wire = new ThumbWire(thumbs, {
    pxPerPt: () => c.layout().scale * c.window().deviceScale,
    restAt: () => stickRest(c.window(), c.layout()), rest: () => c.steer(0, 0) });
  function turn() {
    if (!wire.turned(c.turnsLaid())) return;
    pointer.interrupt();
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
      for (const i of page.items) if (i.kind !== 'text' && i.piece && !COMMITTED.parts[i.piece.part])
        expect(codeOf(COMMITTED, i.piece)).not.toBeNull();
      let count = 0;
      for (const i of page.items) if (i.kind === 'rect' && i.piece?.part.startsWith('plate.lesson')) {
        expect(rowOf(COMMITTED, i.piece)).not.toBeNull();
        expect(resolvePiece(COMMITTED, i.piece, i.rect).kind).not.toBe('stand_in');
        count++;
      }
      if (platesOf(file!.elements).some(t => !t.plate.hidden && t.lines.some(l => !l.hidden))) expect(count).toBeGreaterThan(0);
      return true;
    }
    expect([c.fixed(), c.refused(), c.formRefused(), c.fading(), c.review, c.holding(), c.halted()])
      .toEqual([false, null, null, null, null, false, false]);
    const offer = route.transeptDeal() ? route.plan({ ...r, ready: forms.state(family, pct) === 'held',
      composePage, kitHolds, lackingKey: null }) : null;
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
    const owners = platesOf(file!.elements).filter(p => !p.plate.hidden)
      .map(p => p.lines.filter(l => !l.hidden).map(l => l.text_key!));
    const panes = file!.elements.filter(e => e.name === pane && !e.hidden);
    last = { laid: file!, page, frame, key, source: room.file, fitted: offer?.kind === 'install', shown, owners, panes };
    route.installed(page);
    pointer.installed(page, last.fitted);
    return last;
  }
  function draw(p: Picture) {
    expect(last).toBe(p);
    // The visible surface survives a purely decorative rebind. Page
    // identity is checked at both ends of submit, not guessed from glass.
    const visible = () => !stale && !c.halted() && !c.holding() && !c.fading()
      && c.screen().id === HAND_STANDARD.id;
    let renders = 0, submits = 0, during: boolean[] = [];
    function render(page: Composed) {
      expect(page).toBe(p.page);
      expect(last).toBe(p);
      renders++;
      during.push(c.handSubmittedPair());
      if (visible()) glass = p;
      return page;
    }
    // game.ts:1957. Missing receipt is evidence, not permission to issue one.
    if (p.frame || pointer.active()) pointer.present(p.page, { visible, render }, surface => {
      if (p.frame) {
        expect(p.frame.current(p.source, p.page)).toBe(true);
        submits++;
        tablet.submit(p.frame, p.page, surface);
      } else { surface.render(p.page); tablet.leave(); }
    });
    else { pointer.interrupt(); render(p.page); if (!stale) tablet.leave(); }
    expect(last).toBe(p);
    expect(glass).toBe(p);
    expect(renders).toBe(1);
    return { submits, during, after: c.handSubmittedPair() };
  }
  const controls = () => stale || !last || c.fading() !== null ? [] : last.page.controls;
  const pointer = handPointer(c, false, HAND_STANDARD.id, route, refresh, controls, () => false, BACK,
    { taken: null, get composed() { return last?.page ?? null; }, get stale() { return stale; },
      busy: id => rest !== null || taps.waits(id) || taps.other(id) });
  const act = (id: string, along: number | undefined) => {
    focus.press(c.screen(), id);
    const opens = hand(c)?.handNo === 2 && id === 'card:2' && c.ui().handOpen === 0;
    expect(c.act(id, along)).toBe(opens ? 'screen' : 'input');
    return id;
  };
  function down(p: Point, pointerId = 2, isPrimary = true) {
    const e = { pointerId, pointerType: 'touch', isPrimary, type: 'pointerdown', button: 0, buttons: 1 };
    margin.down(e, p);
    turn();
    expect(c.pressed(p)).toBe(true);
    expect(tablet.down(e, p)).toBeUndefined();
    const gate = pointer.phoneDown(e, p);
    if (gate === null) return null;
    const priorFinger = lastDevice === 'pointer' && fingerLast;
    c.setRideDevice('touch');
    touch = stale || rest !== null || !priorFinger ? null : tabletTouch(c, e, base().page, base().frame, p);
    fingerLast = true;
    expect(pointer.waitBackAt(p)).toBe(false);
    expect(last!.page.scrolls).toHaveLength(0);
    const hit = pointer.controlAt(p);
    const under = hit ?? pointer.controlAt(p, true);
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
    expect(hit).toBeNull();
    return null;
  }
  function up(end: Point | null, pointerId = 2, seconds = 0) {
    const e = { pointerId, pointerType: 'touch', isPrimary: true, type: end ? 'pointerup' : 'pointercancel', button: 0, buttons: 0 };
    margin.up(e, !!end);
    turn();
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
  return { refresh, draw, down, up, owner: () => rest, taps, glass: () => glass,
    leave() { last = glass = null; } };
}

const tools = ['reroll', 'hold', 'banish', 'skip'];
const ids = ['card:0', 'card:1', 'card:2', ...tools.map(t => 'run.card.tool_' + t)];
const pose = (p: Picture) => p.page.controls.map(t => [t.id, t.name, t.enabled, t.unseen, t.drawn, t.hit]);
const count = (p: Picture, name: string) =>
  p.page.items.filter(i => i.kind !== 'text' && i.alpha > 0 && i.piece?.part === name).length;
function target(p: Picture, id: string) {
  const rows = p.page.controls.filter(t => t.name !== pane && t.id === id && t.enabled && !t.unseen);
  expect(rows).toHaveLength(1);
  const hit = rows[0]!;
  expect(at(p.page, centre(hit.hit))).toBe(hit);
  return hit;
}

it('Sideways stock 125: the first earned hand submits the due pair together and retires it once at close', async () => {
  const store = new Map<string, string>(), saves = createSaves({ door: memoryDoor(store) });
  expect(await saves.open()).toMatchObject({ status: 'saved', local: 'new' });
  expect([saves.account().first_ride, saves.account().look, SEED]).toEqual([[], {}, 20261202]);
  const win = { name: null, width: 2556, height: 1179, deviceScale: 3, touch: true,
    insets: { top: 0, right: 0, bottom: 0, left: 0 } };
  const c = createCore({ seed: SEED, window: win, handMoment: true, saves,
    forms: (f, n) => forms.state(f, n) });
  c.setTextSize(pct);
  const focus = new Focus();
  let asked = 0;
  c.onLandAsk = () => { asked++; };
  title(c, focus);
  expect([asked, c.asking(), c.state()]).toEqual([1, true, null]);
  c.landAnswer(true);
  const app = surface(c, focus), state = c.state()!;
  const saved = () => saves.account().first_ride.filter(k => lessons.includes(k));
  const picks = () => c.replay()!.inputs.filter(i => i.type === 'pick').map(i => i.position);
  const unearned = () => expect([seen(c), saved(), picks()]).toEqual([[], [], []]);
  const initial = firstRideStart(c.data);
  expect(state.meta.start).toMatchObject({ level: initial.level, loadout: initial.loadout, firstRun: true, modelWay: false });
  expect([state.meta.seed, state.meta.capRow.name, state.xp.level, state.xp.handsShown, hand(c)]).toEqual([SEED, 'phone', 1, 0, null]);
  const teach = loadedLayout(screens[0], HAND_MOMENTS.first, family, pct)!;
  const base = loadedLayout(screens[0], HAND_MOMENTS.first, family, 100)!;
  const later = loadedLayout(screens[0], HAND_MOMENTS.second, family, pct)!;
  const keys = (f: LayoutFile) => platesOf(f.elements).map(p => p.lines.map(l => l.text_key));
  const file = loadedLayout(HAND_STANDARD.id, HAND_STANDARD.moment, family, pct)!;
  expect([keys(teach), keys(base), keys(later), handRoom(base)]).toEqual([[lessons], [[FIRST_CARD]], [], 15.5]);
  expect([file.shape, file.text_scale, teach.text_scale, 'lessonLane' in file,
    loadedLaid(HAND_STANDARD.id, HAND_STANDARD.moment, family, pct)]).toEqual([family, 1.25, 1.25, false, null]);
  const pristine = JSON.stringify([file, teach, base, later]);
  advance(c, () => !!hand(c));
  const h = hand(c)!;
  const openingGate = state.run.gateTick;
  expect(c.ui().handMoment?.name).toBe('entrance');
  expect(openingGate).toBeLessThan(h.inputFrom);
  const entrance = app.refresh();
  expect(entrance.fitted).toBe(false);
  const opening = app.draw(entrance);
  expect(app.glass()).toBe(entrance);
  expect(c.handRest({ id: 'card:0', name: file.elements.find(e => e.role === 'row' && e.name.startsWith('card '))!.name })).toBe(false);
  expect(c.handSubmittedPair()).toBe(false);
  unearned();
  advance(c, () => c.ui().handMoment?.name === 'rest' && state.run.gateTick >= h.inputFrom);
  expect(c.screen()).toMatchObject(HAND_STANDARD);
  expect(c.window()).toEqual({ name: null, width: 2556, height: 1179, deviceScale: 3, touch: true,
    insets: { top: 0, right: 0, bottom: 0, left: 0 } });
  expect(Object.values(c.layout().insetsPx).every(v => v === 0)).toBe(true);
  expect([c.layout().family, c.layout().pxPerUnit, c.store.textSizePct(), c.ui().look, c.ui().toolKeys,
    c.ui().lesson?.device, c.ui().handMode, c.ui().handOpen, c.ui().handFocus ?? null])
    .toEqual([family, 3, 125, {}, undefined, 'touch', 'pick', 0, null]);
  expect(hand(c)).toBe(h);
  const timing = [h.handNo, h.op, state.xp.level, state.xp.handsShown, state.run.gateTick, h.inputFrom];
  console.info('EARN125', JSON.stringify({ timing, openingGate, opening, hand: h, run: state.meta.start }));
  expect(timing.slice(0, 4)).toEqual([1, 1, 2, 1]);
  expect(h.cards.map(x => x.item)).toEqual(['knight_lance', 'blight_curse', 'relic_trolls_heart']);
  expect(h.cards.every(x => x.isNew && !x.held && x.rank === 1)).toBe(true);
  const due = firstHandLesson(state, c.ui());
  expect(due).toMatchObject({ moment: HAND_MOMENTS.first, keys: lessons });
  const baseline = handLessonPlan(due, file, teach, base);
  const rest = app.refresh();
  expect(app.glass()).toBe(entrance);
  expect(rest.source).toBe(file);
  const enabled = rest.page.controls.filter(t => t.name !== pane && t.enabled && !t.unseen).map(t => t.id).sort();
  console.info('BIND125', JSON.stringify({ due, ordinary: [baseline.by, baseline.plates.length], controls: pose(rest),
    fitted: rest.fitted, frame: !!rest.frame, owners: rest.owners, shown: rest.shown, xp: count(rest, 'bar.xp.track'),
    slots: count(rest, 'slot.hud'), text: rest.page.items.filter(text).map(t => t.told ?? t.text) }));
  expect(enabled).toEqual([...ids].sort());
  // handPane inserts one transparent press over the whole choice, with its row's id.
  const whole = rest.panes.filter(e => e.part !== undefined);
  const aliases = rest.panes.filter(e => e.part === undefined);
  const hits = rest.page.controls.filter(t => t.name === pane);
  if (!rest.fitted) expect(whole).toHaveLength(1);
  expect(whole.length).toBeLessThanOrEqual(1);
  expect(aliases).toHaveLength(whole.length);
  expect(hits).toHaveLength(whole.length);
  for (const hit of hits) {
    const open = 'card:' + c.ui().handOpen;
    expect([aliases[0]!.box, aliases[0]!.control, hit.role, hit.id, hit.enabled, hit.unseen])
      .toEqual([whole[0]!.box, open, 'secondary', open, true, false]);
    expect(target(rest, open).name).toBe('card ' + h.cards[c.ui().handOpen!]!.item);
    expect(hit.drawn.width > 0 && hit.drawn.height > 0 && hit.hit.width > 0 && hit.hit.height > 0).toBe(true);
    expect(at(rest.page, centre(hit.hit))).toBe(hit);
    expect(at(rest.page, centre(hit.drawn))).toBe(hit);
  }
  for (const id of ids) {
    const t = target(rest, id);
    expect(t.drawn.width > 0 && t.drawn.height > 0 && t.hit.width > 0 && t.hit.height > 0).toBe(true);
  }
  const point = centre(target(rest, 'card:0').hit);
  unearned();
  expect(c.handSubmittedPair()).toBe(false);
  const live = rest.frame?.current(file, rest.page) ?? false;
  const first = app.draw(rest);
  unearned();
  const repeated = app.draw(rest);
  unearned();
  const copies = lessons.map(k => rest.page.items.filter(text).filter(t =>
    clean((t.told ?? [t.text]).join(' ')) === clean(words(k))).length);
  const down = app.down(point);
  expect(down).toBe('rest:card:0');
  const permit = typeof app.owner()?.allow === 'function';
  unearned();
  const release = app.up(point);
  expect([release, app.up(point), saved(), seen(c)]).toEqual(['card:0', null, [], []]);
  console.info('PAINT125', JSON.stringify({ live, first, repeated, copies, down, permit, release }));
  advance(c, () => !hand(c));
  expect(picks()).toEqual([0]);
  expect(c.state()!.build.weapons.map(w => w.item)).toContain('knight_lance');
  const closed = [seen(c), saved()];
  expect((await saves.retry()).saved).toBe(true);
  const reopened = createSaves({ door: memoryDoor(new Map(store)) });
  expect(await reopened.open()).toMatchObject({ status: 'saved', local: 'loaded' });
  const persisted = reopened.account().first_ride.filter(k => lessons.includes(k));
  app.leave();
  advance(c, () => !!hand(c), true);
  const next = hand(c)!;
  expect([next.handNo, next.op, c.ui().handMoment?.name]).toEqual([2, 1, 'entrance']);
  app.draw(app.refresh());
  advance(c, () => c.ui().handMoment?.name === 'rest' && state.run.gateTick >= next.inputFrom);
  const second = app.refresh();
  app.draw(second);
  expect(picks()).toEqual([0]);
  expect(JSON.stringify([file, teach, base, later])).toBe(pristine);
  expect(loadedLaid(HAND_STANDARD.id, HAND_STANDARD.moment, family, pct)).toBeNull();
  const nextDue = firstHandLesson(state, c.ui());
  const evidence = { live, copies, shown: rest.shown, first, repeated, closed, persisted,
    nextDue, repeatedText: second.shown, nextSubmitted: c.handSubmittedPair(), after: [seen(c), saved()] };
  console.info('CLOSE125', JSON.stringify({ evidence, timing: [state.run.gateTick, next.inputFrom], cards: next.cards }));
  expect(evidence).toEqual({ live: true, copies: [1, 1], shown: lessons,
    first: { submits: 1, during: [false], after: true }, repeated: { submits: 1, during: [true], after: true },
    closed: [lessons, lessons], persisted: lessons, nextDue: null, repeatedText: [], nextSubmitted: false,
    after: [lessons, lessons] });
  // Continue the same ride, without manufacturing lessons or an entrance.
  expect([next.level, state.xp.level, state.xp.handsShown, c.ui().handOpen]).toEqual([3, 3, 2, 0]);
  expect(next.cards.map(v => v.item)).toEqual(['censer', 'iron_bulwark', 'longbow']);
  expect(second.panes).toEqual([]);
  expect(second.fitted).toBe(true);
  const k = 3, safe = c.layout().safe, wave = loadedLayout('hud', 'hud_wave', family, pct)!;
  const pins = structuredClone(wave.elements.filter(e => !!e.pin));
  bindHud(pins, state);
  const hud = handRestStrip(pins), faces = captureHandFaces(state), poseAtRest = pose(second);
  const frozen = () => JSON.stringify([next, state.build, state.charges, state.xp, c.replay()!.inputs,
    c.ui().lessonsSeen, saves.account().first_ride, wave]);
  const before = frozen();
  const gap = (a: Rect, b: Rect) => Math.max(a.x - right(b), b.x - right(a), a.y - foot(b), b.y - foot(a));
  const inBox = (r: Rect, b: Rect) => r.x >= b.x && r.y >= b.y && right(r) <= right(b) && foot(r) <= foot(b);
  const say = (f: { key: string; vars: Record<string, string | number> }) => words(f.key, f.vars);
  const delay = restData().longPressS;
  function audit(v: Picture, reading = -1) {
    expect([v.fitted, v.shown, v.owners, v.panes, c.handSubmittedPair()]).toEqual([true, [], [], [], false]);
    expect(v.source).toBe(file);
    expect(v.frame?.current(file, v.page)).toBe(true);
    expect(pose(v)).toEqual(poseAtRest);
    expect(v.page.controls.filter(t => t.enabled && !t.unseen).map(t => t.id).sort()).toEqual([...ids].sort());
    const hits = ids.map(id => target(v, id));
    const ink = v.page.items.filter(text);
    const paint = v.page.items.filter((i): i is Exclude<Item, { kind: 'text' }> => i.kind === 'rect' && i.alpha > 0);
    const pieces = (name: string) => paint.filter(i => i.piece?.part === name && !i.clip).map(i => i.rect);
    const kit = /^(card\.frame\.(default|gold)|slot\.hud|bar\.(xp|health)\.track|button\.iconbox\.pause|pill\.dark(\.plain)?|well\.art|pips|badge\.count(\.wide)?|button\.round\.(gold|iron)|icon\.tool\..+)$/;
    for (const i of paint) if (i.piece && kit.test(i.piece.part)) {
      const part = resolvePiece(COMMITTED, i.piece, i.rect);
      if (part.kind !== 'whole' && part.kind !== 'slices') throw Error('missing kit ' + i.piece.part);
      const scale = part.kind === 'whole' ? 1 : part.scale;
      const r = { x: part.x, y: part.y, width: part.width * scale, height: part.height * scale };
      expect(!i.clip && inBox(i.rect, safe) && r.x >= i.rect.x - .001 && r.y >= i.rect.y - .001
        && right(r) <= right(i.rect) + .001 && foot(r) <= foot(i.rect) + .001).toBe(true);
    }
    function literal(s: string, b: Rect, size: number) {
      const found = ink.filter(i => clean(i.text) === clean(s) && inBox(i.rect, b));
      expect(found, s).toHaveLength(1);
      const a = found[0]!, rows = a.told ?? [a.text], measure = lineMeasure('small', a.weight, a.tracking)!;
      expect([a.fit ?? 1, a.clip, a.fade, a.ends]).toEqual([1, undefined, undefined, undefined]);
      expect(a.sizePx).toBeGreaterThanOrEqual(size * k);
      expect(clean(rows.join(' '))).toBe(clean(s));
      expect(rows.length).toBeLessThanOrEqual(a.lines);
      const icon = a.icon ? iconWidth(COMMITTED, a.icon.piece, a.icon.h) + a.icon.gap : 0;
      for (const [j, row] of rows.entries())
        expect(Math.max(measure(row, a.sizePx), measure(row, a.sizePx, j + 1 < rows.length)) + icon).toBeLessThanOrEqual(a.rect.width + .001);
      return a;
    }
    expect(pieces('plate.lesson')).toEqual([]);
    expect(ink.some(i => clean(i.text) === clean(words('run.card.hint_read_all')))).toBe(false);
    expect(pieces('slot.hud')).toHaveLength(12);
    expect(pieces('bar.xp.track')).toHaveLength(1);
    expect(v.laid.elements.find(e => e.part === 'bar.xp.track')?.children?.[0]?.amount).toBe(xpShare(state));
    const regions = v.laid.elements.filter(e => e.role === 'read' && e.name === 'inspection').map(e => {
      const [x, y, width, height] = e.box!;
      return blockRect(c.layout(), { x: x!, y: y!, width: width!, height: height! });
    });
    expect(regions.length).toBe(Number(reading >= 0));
    const backs: Rect[] = [];
    for (const e of hud) {
      if (!e.pin || !e.box || !(e.part === 'slot.hud' || ['experience bar', 'health bar', 'gold plate', 'kills plate', 'Pause'].includes(e.name))) continue;
      const [x, y, width, height] = e.box;
      const r = pinnedRect(c.layout(), { x: x!, y: y!, width: width!, height: height! }, e.pin as Pin);
      const actual = pieces(e.part!).find(b => b.x === r.x && b.width === r.width && b.height === r.height && (e.name === 'Pause' || b.y === r.y))!;
      expect(inBox(actual, safe) && regions.every(a => gap(a, actual) >= 2 * k)).toBe(true);
      if (e.name === 'gold plate' || e.name === 'kills plate') {
        expect(e.part).toBe('pill.dark.plain');
        backs.push(r);
      }
      if (e.part !== 'slot.hud') continue;
      const held = (e.name.startsWith('weapon') ? state.build.weapons : state.build.relics)[Number(e.name.split(' ').pop()) - 1];
      expect(paint.flatMap(i => i.art && inBox(i.rect, r) ? [i.art.address] : [])).toEqual(held ? [itemAddress(held.item)] : []);
      expect(paint.filter(i => i.piece?.part === 'pips' && i.piece.state?.includes('filled') && inBox(i.rect, r))).toHaveLength(held?.rank ?? 0);
    }
    for (const e of each(hud)) if (!e.hidden && e.text_key && /^run\.hud\.(gold|kills|health|level)$/.test(e.text_key))
      expect(ink.some(i => !i.clip && clean(i.text) === clean(words(e.text_key!, e.vars)))).toBe(true);
    const badges = [...pieces('badge.count'), ...pieces('badge.count.wide')];
    const rims = [...pieces('button.round.gold'), ...pieces('button.round.iron')];
    // The HUD counters reuse the badge artwork. Account for each visible
    // piece exactly once, including those in the rightmost card's column.
    const plain = pieces('pill.dark.plain');
    const same = (a: Rect, b: Rect) => a.x === b.x && a.y === b.y && a.width === b.width && a.height === b.height;
    const onRim = (r: Rect, b: Rect) => r.x >= b.x && right(r) <= right(b) && r.y < b.y && foot(r) > b.y;
    expect(backs).toHaveLength(2);
    for (const b of backs) expect(plain.filter(r => same(r, b))).toHaveLength(1);
    const tags: Rect[] = [];
    for (const r of plain) {
      const pinned = backs.filter(b => same(r, b)).length;
      const cards = hits.slice(0, 3).filter(t => onRim(r, t.drawn)).length;
      expect(pinned + cards).toBe(1);
      if (cards === 1) tags.push(r);
    }
    expect(tags).toHaveLength(faces.flatMap(o => o.badges).length);
    expect(plain.length).toBe(backs.length + tags.length);
    const pill = pieces('pill.dark').find(r => Math.abs(centre(r).x - c.layout().widthPx / 2) < k)!;
    expect([badges.length, rims.length]).toEqual([4, 4]);
    literal(words('run.hud.level', { run_level: 3 }), pill, 13.75);
    const title = literal(words('run.card.title'), { x: 0, y: 0, width: 2556, height: 1179 }, 44);
    const caps = capsOf(title.sizePx, title.weight)!;
    expect(Math.abs(inkRow(title.rect, caps, 0, 1) - Math.round(caps) - (title.lift ?? 0)
      - (1179 - Math.max(...rims.map(foot))))).toBeLessThanOrEqual(k);
    const upper = Math.min(...tags.map(r => r.y)) - foot(pill);
    expect(upper).toBeGreaterThanOrEqual(9 * k);
    if (reading < 0) {
      expect(pieces('card.frame.gold')).toEqual([hits[c.ui().handOpen!]!.drawn]);
      expect(pieces('card.frame.default')).toHaveLength(2);
    } else {
      const boxes = hits.slice(0, 3).map(t => t.drawn);
      expect(pieces('card.frame.gold')).toEqual(boxes.filter((_, i) => i === reading));
      expect(pieces('card.frame.default')).toEqual(boxes.filter((_, i) => i !== reading));
    }
    for (const [j, t] of hits.entries()) {
      const b = t.drawn;
      expect(t.hit).toEqual(b);
      expect(inBox(b, safe) && Math.min(b.width, b.height) >= 48 * k).toBe(true);
      for (const u of hits) if (u !== t) expect(gap(b, u.hit)).toBeGreaterThanOrEqual(9 * k);
      for (const a of regions) expect(gap(a, b)).toBeGreaterThanOrEqual(9 * k);
      if (j >= 3) {
        const tool = (['reroll', 'hold', 'banish', 'skip'] as const)[j - 3]!;
        const mark = badges.find(r => inBox({ ...centre(r), width: 0, height: 0 }, b))!;
        expect(inBox(mark, safe)).toBe(true);
        const value = tool === 'skip' ? words('run.card.tool_skip_xp',
          { xp: Math.max(SKIP_FLOOR_XP, Math.floor(next.cost * settingNumber('skip_xp_share'))) }) : String(state.charges[tool]);
        literal(value, mark, 11);
        for (const u of hits) if (u !== t) expect(gap(mark, u.hit)).toBeGreaterThanOrEqual(9 * k);
        for (const r of badges) if (r !== mark) expect(gap(mark, r)).toBeGreaterThanOrEqual(2 * k);
        const icon = pieces('icon.tool.' + tool + (tool === 'skip' ? '.light' : ''))[0]!;
        expect(rims.some(r => inBox(icon, r) && inBox(r, b)) && gap(icon, mark) >= 2 * k).toBe(true);
        continue;
      }
      const o = faces[j]!;
      expect(b.width).toBe(196 * k);
      expect(Math.abs(upper - (Math.min(...badges.map(r => r.y)) - foot(b)))).toBeLessThanOrEqual(k);
      const kind = literal(words(o.kindKey), b, 13.75), name = literal(nameOf(o.card.item!), b, 19);
      const effect = literal(say(o.effect), b, 16.25);
      expect(foot(kind.rect) < name.rect.y && foot(name.rect) < effect.rect.y).toBe(true);
      const inspecting = reading === j;
      const last = inspecting && o.mount ? literal(say(o.mount.gains), b, 13.75) : effect;
      if (inspecting && o.mount) {
        expect(last.text).toContain(say(o.mount.name));
        expect(last.rect.y).toBeGreaterThan(foot(effect.rect));
      }
      if (!inspecting && o.mount)
        expect(ink.filter(i => inBox(i.rect, b) && clean(i.text) === clean(say(o.mount!.gains)))).toHaveLength(0);
      const host = v.laid.elements.find(e => e.name === t.name)!;
      const interiors = host.children!.filter(e => e.picture || e.part === 'pips' || (e.style && e.part !== 'pill.dark.plain'))
        .map(e => {
          const [x, y, w, h] = e.box!;
          return { x: b.x + k * x!, y: b.y + k * y!, width: w! * k, height: h! * k };
        });
      for (const [index, r] of interiors.entries()) {
        expect(inBox(r, b)).toBe(true);
        for (const other of interiors.slice(0, index)) expect(gap(r, other)).toBeGreaterThanOrEqual(2 * k - .001);
      }
      const band = Math.max(...['card.frame.default', 'card.frame.gold'].map(p => frameIn(COMMITTED, p, host.slice_pt)!.band));
      const depth = ((last.told?.length ?? 1) - 1) * last.lineHeight * last.sizePx;
      const low = centre(last.rect).y + (depth + Math.round(capsOf(last.sizePx, last.weight)!) + 1 + k) / 2 + deepTail(last.sizePx, last.weight)!;
      expect(foot(b) - low).toBeGreaterThanOrEqual((band + 1) * k);
      if (o.element) {
        if (inspecting) literal(say(o.element), b, 13.75);
        else expect(ink.filter(i => inBox(i.rect, b) && clean(i.text) === clean(say(o.element!)))).toHaveLength(0);
      }
      literal(words('run.card.partner_evo'), b, 13.75);
      expect(paint.flatMap(i => i.art && inBox(i.rect, b) ? [i.art.address] : [])).toEqual([o.card.item!, ...o.partners].map(x => itemAddress(x)));
      expect(paint.filter(i => i.piece?.part === 'pips' && inBox(i.rect, b)).map(i => i.piece!.state)).toEqual(['star filled', ...Array(4).fill('diamond empty')]);
      const owned = tags.filter(r => onRim(r, b));
      expect(owned).toHaveLength(o.badges.length);
      for (const [i, tag] of owned.entries()) {
        literal(words(o.badges[i]!), tag, 13.75);
        expect(inBox(tag, safe) && pieces('slot.hud').every(r => gap(r, tag) >= 2 * k)).toBe(true);
      }
    }
    expect(ink.filter(i => clean(i.text) === clean(words('run.card.badge_new')))).toHaveLength(3);
    for (const a of regions) {
      const o = faces[reading];
      const fields = o ? [nameOf(o.card.item!), ...o.body.slice(1).map(say),
        ...(o.mount ? [say(o.mount.stageWord), say(o.mount.benefit)] : []), say(o.partner!)]
        : [words('menu.remap.' + tools[reading - 3]), words('run.card.help_' + tools[reading - 3])];
      expect(inBox(a, safe) && gap(a, pieces('button.iconbox.pause')[0]!) >= 9 * k).toBe(true);
      const rows = fields.map(s => literal(s, a, 13.75));
      expect(ink.filter(i => inBox(i.rect, a))).toEqual(rows);
      let last = a.y;
      for (const [index, i] of rows.entries()) {
        if (index) expect(i.rect.y - foot(rows[index - 1]!.rect)).toBeGreaterThanOrEqual(2 * k);
        expect(gap(i.rect, hits[reading]!.hit)).toBeGreaterThanOrEqual(24 * k);
        const n = i.told?.length ?? 1, depth = (n - 1) * i.lineHeight * i.sizePx;
        const rect = { ...i.rect, height: i.rect.height - depth };
        const row = n === 1 && (i.caps || i.ink) ? inkRow(rect, capsOf(i.sizePx, i.weight)!, 0, 1) : lineBase({ ...i, rect }, 1)!;
        const base = row - (i.lift ?? 0);
        expect(base - stemRows(i.sizePx, i.weight)! - last).toBeGreaterThanOrEqual(2 * k);
        last = base + Math.ceil(depth) + Math.ceil(deepTail(i.sizePx, i.weight)!);
      }
      expect(foot(a) - last).toBeGreaterThanOrEqual(2 * k);
    }
    expect(frozen()).toBe(before);
    expect(JSON.stringify([file, teach, base, later])).toBe(pristine);
  }
  audit(second);
  const priorFocus = focus.peek(c.screen(), second.page.controls);
  function unchangedFocus(v: Picture) {
    expect([c.ui().handOpen, c.ui().handFocus ?? null, focus.peek(c.screen(), v.page.controls)])
      .toEqual([0, null, priorFocus]);
  }
  function repaint(reading = -1) {
    const v = app.refresh();
    expect(app.draw(v)).toEqual({ submits: 1, during: [false], after: false });
    audit(v, reading);
    return v;
  }
  for (const [j, id] of ids.entries()) {
    const p = centre(target(second, id).hit);
    for (const end of [p, null, { x: 0, y: 0 }]) {
      expect(app.down(p)).toBe('rest:' + id);
      c.handRested(delay / 2);
      expect(c.ui().handDetail == null).toBe(true);
      unchangedFocus(repaint());
      c.handRested(delay);
      expect(c.ui().handDetail).toEqual(j < 3 ? { card: j } : { tool: target(second, id).name });
      expect(app.owner()).toMatchObject({ id, enabled: true, pointer: 2 });
      unchangedFocus(repaint(j));
      expect(app.up(end, 2, delay)).toBeNull();
      expect(c.ui().handDetail).toBeNull();
      expect([app.owner(), app.taps.waits(2)]).toEqual([null, false]);
      unchangedFocus(repaint());
    }
  }
  const bow = centre(target(second, 'card:2').hit);
  expect(app.down(bow)).toBe('rest:card:2');
  expect(app.up(bow)).toBe('card:2');
  expect([c.ui().handOpen, picks()]).toEqual([2, [0]]);
  repaint();
  expect(app.down(bow)).toBe('rest:card:2');
  expect(app.up(bow)).toBe('card:2');
  advance(c, () => !hand(c));
  expect(picks()).toEqual([0, 2]);
  expect(state.build.weapons.map(w => w.item)).toContain('longbow');
  expect([seen(c), saved(), c.handSubmittedPair()]).toEqual([lessons, lessons, false]);
});

// Private synchronous glass: the only cadence difference is whether we bind
// and present the last unpressable entrance exactly at the input gate.
for (const cadence of ['omit-one', 'every'] as const) {
  it('Sideways 125: spent H2 gate, seven reads and Longbow disclosure: ' + cadence, async () => {
    const store = new Map<string, string>(), saves = createSaves({ door: memoryDoor(store) });
    expect(await saves.open()).toMatchObject({ status: 'saved', local: 'new' });
    expect([saves.rides(), saves.hasRun(), saves.account().first_ride]).toEqual([0, false, []]);
    const c = createCore({ saves, seed: SEED, handMoment: true, forms: (f, n) => forms.state(f, n),
      window: { width: 2556, height: 1179, name: null, deviceScale: 3, touch: true,
        insets: { top: 0, bottom: 0, left: 0, right: 0 } } });
    c.setTextSize(pct);
    const look = saves.account().look;
    const focus = new Focus();
    let asks = 0;
    c.onLandAsk = () => { asks++; };
    title(c, focus);
    expect([asks, c.asking(), c.state()]).toEqual([1, true, null]);
    c.landAnswer(true);
    const state = c.state()!, app = surface(c, focus);
    const picks = () => c.replay()!.inputs.filter(i => i.type === 'pick').map(i => i.position);
    const saved = () => saves.account().first_ride.filter(k => lessons.includes(k));
    function credit(closed: boolean) {
      expect(c.ui().look).toBe(look);
      for (const v of [look, saves.account().look]) expect(Reflect.ownKeys(v)).toEqual([]);
      expect([saves.status(), saves.rides(), saves.hasRun()]).toEqual(['saved', 1, true]);
      const due = closed ? lessons : [];
      expect([seen(c), saved()]).toEqual([due, due]);
      if (closed) expect(c.handSubmittedPair()).toBe(false);
    }
    async function persisted() {
      expect((await saves.retry()).saved).toBe(true);
      credit(true);
      const other = createSaves({ door: memoryDoor(new Map(store)) });
      expect(await other.open()).toMatchObject({ status: 'saved', local: 'loaded' });
      expect(other.account().first_ride.filter(k => lessons.includes(k))).toEqual(lessons);
    }
    advance(c, () => !!hand(c));
    const first = hand(c)!;
    expect([first.handNo, first.cards[0]!.item, c.ui().handMoment?.name]).toEqual([1, 'knight_lance', 'entrance']);
    app.draw(app.refresh());
    advance(c, () => c.ui().handMoment?.name === 'rest' && state.run.gateTick >= first.inputFrom);
    const one = app.refresh();
    expect([one.fitted, one.shown, one.owners, c.ui().handOpen]).toEqual([true, lessons, [lessons], 0]);
    expect(firstHandLesson(state, c.ui())?.keys).toEqual(lessons);
    expect(app.draw(one)).toEqual({ submits: 1, during: [false], after: true });
    credit(false);
    const lance = centre(target(one, 'card:0').hit);
    expect(app.down(lance)).toBe('rest:card:0');
    expect(app.up(lance)).toBe('card:0');
    credit(false);
    advance(c, () => !hand(c));
    app.leave();
    expect(picks()).toEqual([0]);
    await persisted();
    advance(c, () => !!hand(c), true);
    const h = hand(c)!;
    expect([h.handNo, h.op, h.level, state.xp.level, state.xp.handsShown, h.cards.map(o => o.item),
      c.ui().lesson?.device, state.xp.handQueue.length, c.ui().handMoment?.name, state.run.gateTick < h.inputFrom])
      .toEqual([2, 1, 3, 3, 2, ['censer', 'iron_bulwark', 'longbow'], 'touch', 0, 'entrance', true]);
    expect(firstHandLesson(state, c.ui())).toBeNull();
    const file = loadedLayout(HAND_STANDARD.id, HAND_STANDARD.moment, family, pct)!;
    const wave = loadedLayout('hud', 'hud_wave', family, pct)!;
    const pins = structuredClone(wave.elements.filter(e => !!e.pin));
    bindHud(pins, state);
    const hud = handRestStrip(pins), faces = captureHandFaces(state);
    const backs = hud.filter(e => e.name === 'gold plate' || e.name === 'kills plate').map(e => {
      expect(e.part).toBe('pill.dark.plain');
      const [x, y, width, height] = e.box!;
      return pinnedRect(c.layout(), { x: x!, y: y!, width: width!, height: height! }, e.pin as Pin);
    });
    expect(backs).toHaveLength(2);
    const inkOf = (v: Picture) => v.page.items.filter(text);
    const said = (i: ReturnType<typeof inkOf>[number]) => clean((i.told ?? [i.text]).join(' '));
    const pieces = (v: Picture, part: string) => v.page.items.flatMap(i =>
      i.kind === 'rect' && i.alpha > 0 && i.piece?.part === part && !i.clip ? [i.rect] : []);
    function present() {
      const v = app.refresh(), draw = app.draw(v);
      credit(true);
      expect([draw.during, draw.after, v.shown, v.owners, firstHandLesson(state, c.ui())])
        .toEqual([[false], false, [], [], null]);
      expect(v.source).toBe(file);
      const ink = inkOf(v).map(said);
      const copies = (s: string) => ink.filter(t => t === clean(s)).length;
      const shape = [copies(words('run.card.badge_new')), pieces(v, 'slot.hud').length,
        pieces(v, 'bar.xp.track').length, copies(words(CARD_TOOLS)), copies(words(FIRST_CARD)),
        ...h.cards.map(o => copies(nameOf(o.item!)))];
      const hits = v.page.controls.filter(t => t.enabled && !t.unseen)
        .map(t => ({ id: t.id, name: t.name, hit: { ...t.hit }, drawn: { ...t.drawn } }));
      const status = [v.fitted, v.panes.length, draw.submits, !!v.frame?.current(file, v.page), c.ui().handOpen];
      return { v, summary: { shape, hits, status } };
    }
    const trace: unknown[] = [];
    const stamp = () => [state.run.gateTick - h.inputFrom, c.ui().handMoment?.name, c.ui().handMoment?.step];
    let last = present(), before = last.summary;
    trace.push([...stamp(), 'opening', before.shape]);
    let fuel = handLimit(), gateFrames = 0, skipped = 0;
    while (fuel-- > 0) {
      c.step();
      expect(hand(c)).toBe(h);
      credit(true);
      const rest = c.ui().handMoment?.name === 'rest';
      if (state.run.gateTick === h.inputFrom && !rest) {
        expect(c.ui().handMoment?.name).toBe('entrance');
        gateFrames++;
        if (cadence === 'omit-one' && !skipped) {
          skipped++;
          trace.push([...stamp(), 'no bind or paint']);
          continue;
        }
      }
      const ready = rest && state.run.gateTick >= h.inputFrom;
      if (ready) before = last.summary;
      const next = present();
      trace.push([...stamp(), next.v.page === last.v.page ? 'reuse' : 'installed', next.summary.shape, next.summary.status]);
      last = next;
      if (ready) break;
    }
    expect(fuel).toBeGreaterThanOrEqual(0);
    const atRest = last.summary;
    c.step();
    expect(hand(c)).toBe(h);
    expect(c.ui().handMoment?.name).toBe('rest');
    const { v: base, summary: settled } = present();
    console.info('H2 gate125', JSON.stringify({ cadence, inputFrom: h.inputFrom, trace, before, atRest, settled }));
    expect(gateFrames).toBeGreaterThan(0);
    expect(skipped).toBe(cadence === 'every' ? 0 : 1);
    expect(settled.hits).toEqual(atRest.hits);
    expect(picks()).toEqual([0]);

    const frozen = () => JSON.stringify([h, state.build, state.charges, state.xp, c.replay()!.inputs,
      c.ui().lessonsSeen, saves.account().first_ride, wave, file]);
    const initial = frozen(), map = pose(base), delay = restData().longPressS;
    const pictures: [Picture, number][] = [[last.v, -1], [base, -1]];
    function show(read = -1) {
      const { v } = present();
      expect(frozen()).toBe(initial);
      pictures.push([v, read]);
      return v;
    }
    for (const [j, id] of ids.entries()) {
      const p = centre(target(base, id).hit);
      for (const end of [p, null, { x: 0, y: 0 }]) {
        expect(app.down(p)).toBe('rest:' + id);
        c.handRested(delay / 2);
        expect(c.ui().handDetail == null).toBe(true);
        show();
        c.handRested(delay);
        expect(c.ui().handDetail).toEqual(j < 3 ? { card: j } : { tool: target(base, id).name });
        show(j);
        expect(app.up(end, 2, delay)).toBeNull();
        expect(c.ui().handDetail).toBeNull();
        show();
        expect(c.ui().handOpen).toBe(0);
      }
    }
    const bow = centre(target(base, 'card:2').hit);
    expect(app.down(bow)).toBe('rest:card:2');
    expect(app.up(bow)).toBe('card:2');
    expect([c.ui().handOpen, picks()]).toEqual([2, [0]]);
    const opened = show();
    const fresh = centre(target(opened, 'card:2').hit);
    expect(app.down(fresh)).toBe('rest:card:2');
    expect(app.up(fresh)).toBe('card:2');
    advance(c, () => !hand(c));
    app.leave();
    expect(picks()).toEqual([0, 2]);
    expect(state.build.weapons.map(w => w.item)).toContain('longbow');
    await persisted();

    // Judge the saved pictures, not a newly bound hand or stale receipt.
    const expected = [3, 12, 1, 0, 0, 1, 1, 1];
    expect([atRest.shape, settled.shape], cadence).toEqual([expected, expected]);
    for (const shot of [atRest, settled]) {
      expect(shot.status).toEqual([true, 0, 1, true, 0]);
      expect(shot.hits.map(t => t.id).sort()).toEqual([...ids].sort());
    }
    const same = (a: Rect, b: Rect) => a.x === b.x && a.y === b.y && a.width === b.width && a.height === b.height;
    const onRim = (r: Rect, b: Rect) => r.x >= b.x && right(r) <= right(b) && r.y < b.y && foot(r) > b.y;
    const inside = (r: Rect, b: Rect) => r.x >= b.x && right(r) <= right(b) && r.y >= b.y && foot(r) <= foot(b);
    const say = (f: { key: string; vars: Record<string, string | number> }) => words(f.key, f.vars);
    for (const [v, read] of pictures) {
      expect(pose(v)).toEqual(map);
      expect([v.fitted, v.panes.length, !!v.frame]).toEqual([true, 0, true]);
      const plain = pieces(v, 'pill.dark.plain'), rows = ids.slice(0, 3).map(id => target(v, id).drawn);
      for (const b of backs) expect(plain.filter(r => same(r, b))).toHaveLength(1);
      for (const r of plain)
        expect(backs.filter(b => same(r, b)).length + rows.filter(b => onRim(r, b)).length).toBe(1);
      expect(plain).toHaveLength(backs.length + faces.flatMap(o => o.badges).length);
      const labels = (b: Rect) => inkOf(v).filter(i => inside(i.rect, b)).map(said);
      for (const [i, b] of rows.entries()) {
        const tags = plain.filter(r => onRim(r, b));
        expect(tags.map(labels)).toEqual(faces[i]!.badges.map(key => [clean(words(key))]));
      }
      const sheets = v.laid.elements.filter(e => e.name === 'inspection' && e.role === 'read' && !e.hidden);
      expect(sheets).toHaveLength(Number(read >= 0));
      if (read < 0) continue;
      const [x, y, width, height] = sheets[0]!.box!;
      const area = blockRect(c.layout(), { x: x!, y: y!, width: width!, height: height! });
      const o = faces[read];
      const fields = o ? [nameOf(o.card.item!), ...o.body.slice(1).map(say),
        ...(o.mount ? [say(o.mount.stageWord), say(o.mount.benefit)] : []), say(o.partner!)]
        : [words('menu.remap.' + tools[read - 3]), words('run.card.help_' + tools[read - 3])];
      expect(labels(area)).toEqual(fields.map(clean));
    }
  });
}

// Both branches earn and close the displayed pair on the first hand.
async function boundary125(cold: boolean) {
  const store = new Map<string, string>(), saves = createSaves({ door: memoryDoor(store) });
  expect(await saves.open()).toMatchObject({ status: 'saved', local: 'new' });
  expect([saves.rides(), saves.hasRun(), saves.account().first_ride]).toEqual([0, false, []]);
  const c = createCore({ saves, seed: SEED, handMoment: true, forms: (f, n) => forms.state(f, n),
    window: { width: 2556, height: 1179, name: null, deviceScale: 3, touch: true,
      insets: { top: 0, bottom: 0, left: 0, right: 0 } } });
  c.setTextSize(pct);
  const look = saves.account().look;
  const focus = new Focus();
  let asks = 0;
  c.onLandAsk = () => { asks++; };
  title(c, focus);
  expect([asks, c.asking(), c.state()]).toEqual([1, true, null]);
  c.landAnswer(true);
  const state = c.state()!, app = surface(c, focus);
  const picks = () => c.replay()!.inputs.filter(i => i.type === 'pick').map(i => i.position);
  const saved = () => saves.account().first_ride.filter(k => lessons.includes(k));
  function credit(closed: boolean) {
    expect(c.ui().look).toBe(look);
    for (const v of [look, saves.account().look]) expect(Reflect.ownKeys(v)).toEqual([]);
    expect([saves.status(), saves.rides(), saves.hasRun()]).toEqual(['saved', 1, true]);
    const due = closed ? lessons : [];
    expect([seen(c), saved()]).toEqual([due, due]);
    if (closed) expect(c.handSubmittedPair()).toBe(false);
  }
  async function persisted() {
    expect((await saves.retry()).saved).toBe(true);
    credit(true);
    const other = createSaves({ door: memoryDoor(new Map(store)) });
    expect(await other.open()).toMatchObject({ status: 'saved', local: 'loaded' });
    expect(other.account().first_ride.filter(k => lessons.includes(k))).toEqual(lessons);
  }
  advance(c, () => !!hand(c));
  const first = hand(c)!;
  expect([first.handNo, first.cards[0]!.item, c.ui().handMoment?.name]).toEqual([1, 'knight_lance', 'entrance']);
  app.draw(app.refresh());
  advance(c, () => c.ui().handMoment?.name === 'rest' && state.run.gateTick >= first.inputFrom);
  const one = app.refresh();
  expect([one.fitted, one.shown, one.owners, c.ui().handOpen]).toEqual([true, lessons, [lessons], 0]);
  expect(firstHandLesson(state, c.ui())?.keys).toEqual(lessons);
  expect(app.draw(one)).toEqual({ submits: 1, during: [false], after: true });
  credit(false);
  const lance = centre(target(one, 'card:0').hit);
  expect(app.down(lance)).toBe('rest:card:0');
  expect(app.up(lance)).toBe('card:0');
  credit(false);
  advance(c, () => !hand(c));
  app.leave();
  expect(picks()).toEqual([0]);
  await persisted();
  advance(c, () => !!hand(c), true);
  const h = hand(c)!;
  expect([h.handNo, h.op, h.level, state.xp.level, state.xp.handsShown, h.cards.map(o => o.item),
    c.ui().lesson?.device, state.xp.handQueue.length, c.ui().handMoment?.name, state.run.gateTick < h.inputFrom])
    .toEqual([2, 1, 3, 3, 2, ['censer', 'iron_bulwark', 'longbow'], 'touch', 0, 'entrance', true]);
  expect(firstHandLesson(state, c.ui())).toBeNull();

  const intact = () => {
    expect(hand(c)).toBe(h);
    expect([app.owner(), app.taps.waits(2), c.ui().handDetail ?? null, c.ui().handOpen, picks()])
      .toEqual([null, false, null, 0, [0]]);
    credit(true);
  };
  const money = () => JSON.stringify([state.charges, state.build, state.xp, h.cards, h.op]);
  const before = money();
  const visible = (v: Picture) => v.page.items.filter(text)
    .map(i => clean((i.told ?? [i.text]).join(' ')));
  const name = clean(nameOf(h.cards[0]!.item!));
  if (!cold) app.draw(app.refresh());
  advance(c, () => state.run.gateTick >= h.inputFrom);
  expect([state.run.gateTick, c.ui().handMoment?.name]).toEqual([h.inputFrom, 'entrance']);
  if (cold) {
    expect(app.glass()).toBeNull();
    const gate = app.refresh();
    expect(gate.fitted).toBe(false);
    app.draw(gate);
    expect(app.glass()).toBe(gate);
    expect(visible(gate)).toContain(name);
    // surface.down assumes no enabled hit outside rest. For an ordinary
    // enabled row, game.ts tries Core.act after the rest is refused.
    const row = gate.page.controls.find(t => t.id === 'card:0' && !t.unseen && t.name !== pane);
    expect(row).toBeDefined();
    const point = centre(row!.hit);
    expect(c.pressed(point)).toBe(true);
    expect(c.handRest(row!)).toBe(false);
    const hit = at(gate.page, point);
    if (hit) {
      expect(hit.id).toBe('card:0');
      focus.press(c.screen(), hit.id);
      expect(c.act(hit.id, (point.x - hit.drawn.x) / hit.drawn.width)).toBe('none');
    }
    intact();
  }
  // Warm path skips the equality bind, keeping the known opening.
  const opening = app.glass()!;
  advance(c, () => c.ui().handMoment?.name === 'rest');
  expect(money()).toBe(before);
  const v = app.refresh();
  expect(app.glass()).toBe(opening);
  expect(v.page).not.toBe(opening.page);
  expect([v.fitted, v.shown, v.owners]).toEqual([!cold, [], []]);
  const point = centre(target(v, 'card:0').hit);
  if (cold) {
    const r = bind(c);
    expect(v.key).toBe(r.keyOf(r.ordinary));
  } else {
    expect(v.frame?.current(v.source, v.page)).toBe(true);
    expect(app.down(point)).toBeNull();
    expect(app.glass()).toBe(opening);
    intact();
  }
  const draw = app.draw(v);
  expect(app.glass()).toBe(v);
  expect(visible(v)).toContain(name);
  if (!cold) {
    expect(draw).toEqual({ submits: 1, during: [false], after: false });
    expect(app.up(point)).toBeNull();
  }
  intact();
  expect(money()).toBe(before);
  expect(app.down(point)).toBe('rest:card:0');
  expect(app.up(point)).toBe('card:0');
  advance(c, () => !hand(c));
  expect(picks()).toEqual([0, 0]);
  expect(state.build.weapons.map(w => w.item)).toContain('censer');
  await persisted();
}

it('Sideways 125: first H2 bind at equality stays ordinary until Censer pick', async () => { await boundary125(true); });
it('Sideways 125: unsubmitted fitted H2 cannot inherit a touch on first paint', async () => { await boundary125(false); });
