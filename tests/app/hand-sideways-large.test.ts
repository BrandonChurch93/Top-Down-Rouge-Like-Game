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
import { handRoom, handRoomPct } from '../../src/ui/binders/first-hand-lesson';
import { capsOf, deepTail, inkRow } from '../../src/ui/strip-words';
import { frameIn } from '../../src/ui/kit-register';
import { handCards, handRestStrip } from '../../src/ui/binders/hand-parts';
import { bindHud, each } from '../../src/ui/bind';
import { itemAddress } from '../../src/ui/item-art';
import { pinnedRect, type Pin } from '../../src/ui/window-rule';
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
import { lineMeasure, widths } from '../../src/ui/own-words';
import { SKIP_FLOOR_XP } from '../../src/sim/cards/index';
import { settingNumber } from '../../src/data/index';
import type { Rect } from '../../src/ui/window-rule';
import { handPointer } from '../../src/app/hand-pointer';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, SEED } from './helpers';
import { formsOf } from '../../src/app/forms';
import { captureHandFaces } from '../../src/ui/binders/g2/hand-face';
import { codeOf } from '../../src/ui/kit-register';

const family = 'sideways_phone', pct = 150, lessons = [FIRST_CARD, CARD_TOOLS];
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

function bind(c: Core, pct = 150, expected = HAND_STANDARD) {
  const state = c.state()!, facts = c.ui(), screen = c.screen(), lay = c.layout();
  const held = (id: string, moment: string) => loadedLayout(id, moment, family, pct);
  const sibling = (m: string) => held(screen.id, m);
  const file = sibling(formMoment(screen.id, screen.moment!, family, pct))!;
  const room = roomUnderBanner(screen.id, file, screen.moment, c.banner(), sibling);
  expect(room.file).toBe(loadedLayout(expected.id, expected.moment, family, pct));
  const original = bound(screen.id, room.file, state, facts, !c.fixed(), room.sibling, c.view(), c.flashing());
  const dress = (host: LayoutFile) => overRide(underBanner(screen.id, c.saveStands(), host, held)!);
  const ordinary = dress(original);
  const keyOf = (host: LayoutFile) => JSON.stringify([screen, false, lay, pct, {}, c.saveStands(), host === file ? 0 : host.elements]);
  const composePage = (host: LayoutFile) => compose(host, lay, { overScene: true, words, nameOf, scroll: {}, shut: c.shut,
    deviceScale: c.window().deviceScale, cut: p => COMMITTED.parts[p] !== undefined,
    well: (p, b) => wellOf(COMMITTED, p, b), iconWidth: (p, h) => iconWidth(COMMITTED, p, h) });
  return { room, state, facts, view: c.view(), flashing: c.flashing(), original, ordinary, keyOf, dress, composePage };
}

function title(c: Core, focus: Focus, pct = 150) {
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
  console.info('TITLE742', hit.id, down.type, up.type, JSON.stringify(point));
}

type Point = { x: number; y: number };
type Picture = { source: LayoutFile; page: Composed; frame: HandFrame | null; key: string; fitted: boolean; shown: string[] };
type Rest = { id: string; enabled: boolean; pointer: number; allow?: TabletLift };

// Only the unscrolled, uncovered live hand. No wait, controller loss, prompt,
// slider or list here. The real app decisions run both before and after refresh.
function surface(c: Core, focus: Focus, pct = 150, expected = HAND_STANDARD) {
  const taps = new TapWatch(), stick = playerStick(k => c.store.setting(k));
  stick.fit(c.layout().scale * c.window().deviceScale);
  let last: Picture | null = null, glass: Picture | null = null, stale = false;
  let rest: Rest | null = null, fingerLast = true, mouse: Point | null = null;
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
    const r = bind(c, pct, expected), { room, ordinary } = r;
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
    const offer = route.plan({ ...r, ready: forms.state(family, pct) === 'held', composePage, kitHolds, lackingKey: null });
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
      busy: id => rest !== null || taps.waits(id) || taps.other(id) });
  const act = (id: string, along: number | undefined) => {
    focus.press(c.screen(), id);
    return c.act(id, along);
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
    mixed(p: Point | null) { mouse = p; fingerLast = !p; },
    slide(p: Point, id = 2) { return taps.stays(id, p.x, p.y, (dx, dy) => stick.rests(dx, dy)); },
    leave() { last = glass = null; } };
}

const tools = ['reroll', 'hold', 'banish', 'skip'] as const;
const ids = ['card:0', 'card:1', 'card:2', ...tools.map(t => 'run.card.tool_' + t)];
const pose = (p: Picture) => p.page.controls.map(t => [t.id, t.name, t.enabled, t.unseen, t.drawn, t.hit]);
async function first() {
  const db = new Map<string, string>();
  const saves = createSaves({ door: memoryDoor(db) });
  expect(await saves.open()).toMatchObject({ status: 'saved', local: 'new' });
  expect(saves.account().first_ride).toEqual([]);
  expect(SEED).toBe(20261202);
  const c = createCore({ seed: SEED, window: { name: null, width: 2556, height: 1179,
    deviceScale: 3, touch: true, insets: { top: 0, right: 0, bottom: 0, left: 0 } }, handMoment: true, saves });
  c.setTextSize(pct);
  expect(c.window().name).toBeNull();
  expect(saves.account().look).toStrictEqual({});
  expect(Reflect.ownKeys(saves.account().look)).toEqual([]);
  const focus = new Focus();
  let asked = 0;
  c.onLandAsk = () => { asked++; };
  title(c, focus);
  expect([asked, c.asking(), c.state()]).toEqual([1, true, null]);
  c.landAnswer(true);
  // runUi takes the start look once; keepLessons can copy the account
  // during the ride. Preserve the run's reference, not an account alias.
  const runLook = c.ui().look;
  function plain(look: unknown) {
    expect(look).toStrictEqual({});
    expect(Object.getPrototypeOf(look)).toBe(Object.prototype);
    expect(Reflect.ownKeys(look as object)).toEqual([]);
    expect(Object.getOwnPropertyDescriptors(look)).toStrictEqual({});
  }
  plain(runLook);
  plain(saves.account().look);
  const app = surface(c, focus);
  advance(c, () => !!hand(c));
  const state = c.state()!, h = hand(c)!;
  expect(c.ui().handMoment?.name).toBe('entrance');
  expect(state.run.gateTick).toBeLessThan(h.inputFrom);
  const entrance = app.refresh();
  expect(c.ui().look).toBe(runLook);
  plain(c.ui().look);
  plain(saves.account().look);
  expect(state.meta.capRow.name).toBe('phone');
  console.info('OPEN742', JSON.stringify([state.run.gateTick, h.inputFrom, c.ui().handMoment?.name,
    entrance.shown, pose(entrance)]));
  app.draw(entrance);
  expect(app.glass()).toBe(entrance);
  // An open pane can have an enabled secondary hit while its row is
  // rising. The actual landing decision, not its appearance, gates a press.
  for (const t of entrance.page.controls.filter(t => ids.includes(t.id) && !t.unseen))
    expect(c.handRest(t), t.name).toBe(false);
  expect(c.replay()!.inputs.filter(i => i.type === 'pick')).toEqual([]);
  advance(c, () => c.ui().handMoment?.name === 'rest' && state.run.gateTick >= h.inputFrom);
  expect(c.screen()).toMatchObject(HAND_STANDARD);
  expect([h.handNo, h.op, state.xp.level, state.xp.handsShown, state.run.gateTick, h.inputFrom,
    c.ui().lesson?.device, c.layout().family, c.layout().pxPerUnit, c.window().width, c.window().height,
    c.window().deviceScale, c.store.textSizePct()]).toEqual([1, 1, 2, 1, 563, 562, 'touch', family, 3, 2556, 1179, 3, pct]);
  expect(Object.values(c.layout().insetsPx).every(x => x === 0)).toBe(true);
  expect(firstHandLesson(state, c.ui())).toMatchObject({ moment: HAND_MOMENTS.first, keys: lessons });
  expect(h.cards.map(x => x.item)).toEqual(['knight_lance', 'blight_curse', 'relic_trolls_heart']);
  const rest = app.refresh();
  const picks = () => c.replay()!.inputs.filter(i => i.type === 'pick').map(i => i.position);
  const saved = () => saves.account().first_ride.filter(k => lessons.includes(k));
  const snapshot = () => JSON.stringify([hand(c), state.charges, state.xp, c.replay()!.inputs, seen(c), saved()]);
  expect([seen(c), saved(), picks(), c.ui().handOpen]).toEqual([[], [], [], 0]);
  expect(app.glass()).toBe(entrance);
  expect(app.owner()).toBeNull();
  console.info('REST742', JSON.stringify({ gate: state.run.gateTick, input: h.inputFrom, cards: h.cards,
    charges: state.charges, open: c.ui().handOpen, shown: rest.shown, current: rest.frame?.current(rest.source, rest.page),
    controls: pose(rest), slots: parts(rest, 'slot.hud'), plates: parts(rest, 'plate.lesson'), words: ink(rest).map(label) }));
  function show(p = app.refresh()) {
    app.draw(p);
    expect(app.glass()).toBe(p);
    return p;
  }
  return { c, app, rest, saves, db, picks, saved, snapshot, show };
}

const parts = (p: Picture, part: string) => p.page.items.flatMap(i =>
  i.kind !== 'text' && i.alpha > 0 && i.piece?.part === part ? [i.rect] : []);
const ink = (p: Picture) => p.page.items.filter(text);
const label = (i: ReturnType<typeof ink>[number]) => clean((i.told ?? [i.text]).join(' '));
const within = (r: Rect, b: Rect) => r.x >= b.x && r.y >= b.y && right(r) <= right(b) && foot(r) <= foot(b);
const gap = (a: Rect, b: Rect) => Math.max(a.x - right(b), b.x - right(a), a.y - foot(b), b.y - foot(a));
const fact = (l: { key: string; vars: Record<string, string | number> }) => words(l.key, l.vars);
function target(p: Picture, id: string) {
  // The whole open choice can be pressed too. It isn't a fourth choice.
  const rows = p.page.controls.filter(t => t.id === id && t.name !== 'card pane' && !t.unseen && t.enabled);
  expect(rows, id).toHaveLength(1);
  const row = rows[0]!;
  expect(at(p.page, centre(row.hit))).toBe(row);
  return row;
}
function literal(p: Picture, s: string, owner?: Rect) {
  return ink(p).filter(t => {
    if (label(t) !== clean(s) || clean(t.text) !== clean(s) || (owner && !within(t.rect, owner))
        || t.clip || t.fade || t.ends || (t.fit ?? 1) < 1 || t.sizePx < 33) return false;
    const lines = t.told ?? [t.text], width = lineMeasure('small', t.weight, t.tracking);
    const extra = t.icon ? iconWidth(COMMITTED, t.icon.piece, t.icon.h) + t.icon.gap : 0;
    return !!width && lines.length <= t.lines && lines.every((row, i) =>
      Math.max(width(row, t.sizePx), width(row, t.sizePx, i + 1 < lines.length)) + extra <= t.rect.width + .001);
  });
}

// Rest misses the title's drop and each row's rise. Check submitted boxes, not glyph ink.
it('keeps the ordinary sideways 150% deal inside the safe design through every full-motion entrance step', async () => {
  const saves = createSaves({ door: memoryDoor(new Map()) });
  expect(await saves.open()).toMatchObject({ status: 'saved', local: 'new' });
  const c = createCore({ seed: SEED, window: { name: null, width: 852, height: 393, deviceScale: 1,
    touch: true, insets: { top: 0, right: 0, bottom: 0, left: 0 } }, handMoment: true, saves });
  c.setTextSize(pct);
  c.setReduceMotion('off');
  const focus = new Focus();
  c.onLandAsk = () => {};
  title(c, focus, pct);
  c.landAnswer(true);
  const app = surface(c, focus, pct);
  advance(c, () => !!hand(c));
  const items = ['knight_lance', 'blight_curse', 'relic_trolls_heart'];
  const faces = captureHandFaces(c.state()!);
  expect(faces.map(o => o.card.item)).toEqual(items);
  expect([c.layout().family, c.store.textSizePct(), c.store.reduceMotionWord(), c.ui().lesson?.device])
    .toEqual([family, 150, 'off', 'touch']);
  const { safe, block } = c.layout();
  const x = Math.max(safe.x, block.x), y = Math.max(safe.y, block.y);
  const room = { x, y, width: Math.min(right(safe), right(block)) - x, height: Math.min(foot(safe), foot(block)) - y };
  const outside: { step: number | null; part: string; box: Rect }[] = [];
  const counts = new Set<number>(), ticks = new Set<number>();
  let headings = 0, choices = 0, pips = 0;
  for (let n = 0; n <= 48; n++) {
    const m = c.ui().handMoment!, h = hand(c)!;
    expect([m.name, m.step, m.steps]).toEqual(n === 48 ? ['rest', null, null] : ['entrance', n, 48]);
    expect([h.handNo, h.op, h.banishAsk, h.cards.map(o => o.item)]).toEqual([1, 1, null, items]);
    ticks.add(c.state()!.run.gateTick);
    const p = app.refresh();
    app.draw(p);
    expect(app.glass()).toBe(p);
    expect(p.fitted).toBe(false);
    function check(part: string, box: Rect) {
      expect(box.width > 0 && box.height > 0, part).toBe(true);
      if (!within(box, room)) outside.push({ step: m.step, part, box });
    }
    const visible = ink(p);
    const titleWords = visible.filter(t => label(t) === words('run.card.title'));
    expect(titleWords).toHaveLength((m.stage.words?.light ?? 0) > 0 ? 1 : 0);
    for (const t of titleWords) {
      check('title', t.rect);
      if (n < 48) headings++;
    }
    const rows = p.page.controls.filter(t => !t.unseen && t.name !== 'card pane' && t.id.startsWith('card:'));
    const lit = m.parts.cards.flatMap((a, i) => a.light > 0 && a.rise > 0 ? [['card:' + i, 'card ' + items[i]]] : []);
    expect(rows.map(t => [t.id, t.name])).toEqual(lit);
    if (n < 48) counts.add(rows.length);
    else expect(rows).toHaveLength(3);
    const frames = [...parts(p, 'card.frame.default'), ...parts(p, 'card.frame.gold')];
    for (const { id, drawn } of rows) {
      const i = ids.indexOf(id), face = faces[i]!;
      const frame = frames.filter(b => within(b, drawn) && within(drawn, b));
      expect(frame, id).toHaveLength(1);
      check(id, frame[0]!);
      const names = visible.filter(t => within(t.rect, drawn) && label(t) === clean(nameOf(face.card.item!)));
      expect(names, id).toHaveLength(1);
      check(id + ' name', names[0]!.rect);
      const tags = parts(p, 'pill.dark.plain').filter(b =>
        b.x >= drawn.x && right(b) <= right(drawn) && b.y < drawn.y && foot(b) > drawn.y);
      const keys = [face.kindKey, ...face.badges];
      expect(keys).toContain('run.card.badge_new');
      expect(tags, id).toHaveLength(keys.length);
      for (const key of keys) {
        const wordsOnRim = visible.filter(t => label(t) === words(key) && tags.some(b => within(t.rect, b)));
        expect(wordsOnRim, id + ' ' + key).toHaveLength(1);
        const tag = tags.filter(b => within(wordsOnRim[0]!.rect, b));
        expect(tag).toHaveLength(1);
        check(id + ' ' + key, tag[0]!);
        check(id + ' ' + key + ' text', wordsOnRim[0]!.rect);
      }
      const dots = parts(p, 'pips').filter(b => within(b, drawn));
      expect(dots, id).toHaveLength(5);
      dots.forEach((b, j) => check(id + ' pip ' + j, b));
      if (n < 48) { choices++; pips += dots.length; }
    }
    if (n < 48) expect(c.step()).toBe(true);
  }
  expect([...counts]).toEqual([0, 1, 2, 3]);
  expect(headings > 0 && choices > 0 && pips === 5 * choices).toBe(true);
  expect(ticks.size > 1 && ticks.size < 49).toBe(true);
  expect(c.state()!.run.gateTick).toBeGreaterThanOrEqual(hand(c)!.inputFrom);
  expect(c.replay()!.inputs.filter(i => i.type === 'pick')).toEqual([]);
  const report = JSON.stringify({ safe, block, room, headings, choices, pips, outside });
  console.info('SIDEWAYS_ENTRANCE', report);
  expect(outside.length, report).toBe(0);
});

// Compare the actual ink and painted pills, not the carried rank and badge keys:
// both New keys say the same thing, and the pick steps have their own row positions.
function armedRows(c: Core, focus: Focus, size: number, app: ReturnType<typeof surface>, rest: Picture) {
  const faces = captureHandFaces(c.state()!);
  expect(faces.map(f => f.card.isNew)).toEqual([true, true, true]);
  const kept = () => [hand(c)!.handNo, hand(c)!.op, hand(c)!.cards, c.state()!.charges, c.state()!.build.banished];
  const before = structuredClone(kept()), inputs = c.replay()!.inputs;
  const check = (ask: number | null = null) => {
    expect(kept()).toEqual(before);
    expect(hand(c)!.banishAsk).toBe(ask);
    expect(c.replay()!.inputs).toEqual(inputs);
  };
  function rows(p: Picture, mode: 'pick' | 'hold' | 'banish', open: number) {
    check();
    const moment = mode === 'pick' ? HAND_STANDARD.moment : 'hand_pick_' + mode;
    expect(c.screen()).toMatchObject({ id: HAND_STANDARD.id, moment });
    expect([c.ui().handMode, c.ui().handOpen, p.fitted]).toEqual([mode, open, false]);
    const visible = ink(p), fresh = words('run.card.badge_new');
    const where = [size, moment, open].join('/');
    expect.soft(visible.filter(i => label(i) === fresh).length, where + ' visible New').toBe(3);
    return faces.map((face, i) => {
      const { id, drawn } = target(p, 'card:' + i);
      const own = visible.filter(t => t.rect.x >= drawn.x && right(t.rect) <= right(drawn)
        && foot(t.rect) > drawn.y && t.rect.y < foot(drawn));
      const pills = parts(p, 'pill.dark.plain').filter(b => b.x >= drawn.x && right(b) <= right(drawn)
        && b.y < drawn.y && foot(b) > drawn.y);
      const dots = parts(p, 'pips').filter(b => within(b, drawn));
      expect.soft(dots, where + id).toHaveLength(5);
      expect.soft(own.filter(t => label(t) === fresh && t.rect.y >= drawn.y), where + id).toHaveLength(0);
      const rim = [words(face.kindKey), fresh].map(word => {
        const tags = own.filter(t => label(t) === word && t.rect.y < drawn.y);
        expect.soft(tags, where + id + word).toHaveLength(1);
        const plates = pills.filter(b => tags.some(t => within(t.rect, b)));
        expect.soft(plates, where + id + word).toHaveLength(1);
        return { ink: tags.map(t => t.rect), plates };
      });
      expect.soft(new Set(rim.flatMap(r => r.plates)).size, where + id).toBe(2);
      return { drawn, dots, rim };
    });
  }
  function draw(view: typeof app) {
    const p = view.refresh();
    view.draw(p);
    expect(view.glass()).toBe(p);
    return p;
  }
  function tap(view: typeof app, p: Picture, id: string, result: 'screen' | 'input' = 'screen') {
    expect(view.glass()).toBe(p);
    const point = centre(target(p, id).hit);
    expect(view.down(point)).toBe('rest:' + id);
    expect(view.up(point)).toBe(result);
    expect(c.step()).toBe(true);
  }
  const initial = rows(rest, 'pick', 0);
  const hold = 'run.card.tool_hold', banish = 'run.card.tool_banish';
  tap(app, rest, hold);
  const holding = surface(c, focus, size, { id: HAND_STANDARD.id, moment: 'hand_pick_hold' });
  const held = draw(holding);
  rows(held, 'hold', 0);
  tap(holding, held, hold);
  app.leave();
  const back = draw(app);
  expect(rows(back, 'pick', 0)).toEqual(initial);

  tap(app, back, banish);
  const banning = surface(c, focus, size, { id: HAND_STANDARD.id, moment: 'hand_pick_banish' });
  const armed = draw(banning);
  rows(armed, 'banish', 0);
  tap(banning, armed, 'card:1');
  const opened = draw(banning);
  rows(opened, 'banish', 1);
  const tick = c.state()!.run.gateTick;
  tap(banning, opened, 'card:1', 'input');
  inputs.push({ type: 'banish', position: 1, tick });
  check(1);
  expect(c.screen()).toMatchObject({ id: 'banish_confirm', moment: 'banish_new' });
  const prompt = bind(c, size, { id: 'banish_confirm', moment: 'banish_new_not_approved' });
  const page = prompt.composePage(prompt.ordinary);
  expect(page.items.filter(text).map(label)).toContain(clean(words('run.card.banish_new', { item: nameOf(faces[1]!.card.item!) })));
  const cancel = page.controls.filter(t => t.enabled && !t.unseen && t.id === 'run.card.cancel');
  expect(cancel).toHaveLength(1);
  const hit = at(page, centre(cancel[0]!.hit));
  expect(hit).toBe(cancel[0]);
  expect(c.act(hit!.id)).toBe('input');
  inputs.push({ type: 'cancel', tick: c.state()!.run.gateTick });
  expect(c.step()).toBe(true);
  app.leave();
  const returned = draw(app);
  rows(returned, 'pick', 1);
  tap(app, returned, 'card:0');
  const restored = draw(app);
  expect(rows(restored, 'pick', 0)).toEqual(initial);
  return restored;
}

// Count every visible word on the ordinary rows, not just type large
// enough for the fitted DPR 3 deal. Focus can return that deal to rows.
for (const [size, width, height, deviceScale, motion] of [
  [150, 852, 393, 1, 'on'], [150, 852, 393, 1, 'off'], [100, 852, 393, 1, 'on'],
  [125, 852, 393, 1, 'on'], [150, 844, 390, 1, 'on'], [150, 852, 393, 2, 'on'], [150, 852, 393, 3, 'on'],
] as const) it('ordinary sideways: one rim New ' + [size, width, height, deviceScale, motion].join('/'), async () => {
  await loadLayout('title', 'first_ride', family, size);
  await forms.hold(family, size, true);
  const saves = createSaves({ door: memoryDoor(new Map()) });
  expect(await saves.open()).toMatchObject({ status: 'saved', local: 'new' });
  const c = createCore({ seed: SEED, window: { name: null, width: width * deviceScale, height: height * deviceScale,
    deviceScale, touch: true, insets: { top: 0, right: 0, bottom: 0, left: 0 } }, handMoment: true, saves });
  c.setTextSize(size);
  c.setReduceMotion(motion);
  const focus = new Focus();
  c.onLandAsk = () => {};
  title(c, focus, size);
  c.landAnswer(true);
  const app = surface(c, focus, size);
  advance(c, () => !!hand(c));
  app.draw(app.refresh());
  const state = c.state()!, h = hand(c)!;
  advance(c, () => c.ui().handMoment?.name === 'rest' && state.run.gateTick >= h.inputFrom);
  expect(c.screen()).toMatchObject(HAND_STANDARD);
  expect([h.handNo, h.op, state.xp.level, c.ui().lesson?.device, c.ui().handOpen, c.ui().handFocus ?? null,
    c.layout().family, c.layout().pxPerUnit, c.store.reduceMotionWord()]).toEqual([
    1, 1, 2, 'touch', size === 100 ? null : 0, null, family, deviceScale * Math.min(1, height / 393), motion]);
  expect(h.cards.map(x => x.item)).toEqual(['knight_lance', 'blight_curse', 'relic_trolls_heart']);
  const fresh = (p: Picture) => ink(p).filter(i => label(i) === words('run.card.badge_new'));
  if (deviceScale === 3) {
    const fitted = app.refresh();
    app.draw(fitted);
    expect(fitted.fitted).toBe(true);
    expect(fresh(fitted)).toHaveLength(3);
    c.handFocus(target(fitted, 'card:0'));
    const focused = app.refresh();
    app.draw(focused);
    expect(focused.fitted).toBe(false);
    expect.soft(fresh(focused).length).toBe(3);
    c.handFocus(null);
  }
  const rest = app.refresh();
  app.draw(rest);
  // Only this uncut 100% first deal submitted its unit-scale entrance before the gate.
  const unitRow = size === 100 && width === 852 && height === 393 && deviceScale === 1 && motion === 'on';
  expect(rest.fitted).toBe(unitRow);
  const rows = ids.slice(0, 3).map(id => target(rest, id));
  if (unitRow) {
    const left = rows[0]!.drawn, middle = rows[1]!.drawn, last = rows[2]!.drawn;
    expect(left.x).toBeGreaterThan(0);
    expect(left.x).toBe(width - right(last));
    expect(centre(middle).x).toBe(width / 2);
    expect(middle.x - right(left)).toBeGreaterThan(0);
    expect(middle.x - right(left)).toBe(last.x - right(middle));
    for (const { drawn, hit } of rows) {
      expect(drawn).toEqual(hit);
      expect(within(drawn, c.layout().safe)).toBe(true);
      expect(Math.min(drawn.width, drawn.height)).toBeGreaterThanOrEqual(48);
      expect([drawn.y, drawn.width, drawn.height]).toEqual([left.y, left.width, left.height]);
    }
    expect(c.ui().handDetail ?? null).toBeNull();
    const visible = ink(rest).map(label);
    const details = captureHandFaces(state).flatMap(o => [...(o.element ? [o.element] : []),
      o.partner!, ...o.body.slice(1), ...(o.mount ? [o.mount.stageWord, o.mount.name, o.mount.benefit] : [])]);
    for (const line of details) expect(visible).not.toContain(clean(fact(line)));
    for (const tool of tools) expect(visible).not.toContain(clean(words('run.card.help_' + tool)));
  }
  expect.soft(fresh(rest).length).toBe(3);
  for (const { drawn, id } of rows) {
    const own = fresh(rest).filter(i => i.rect.x >= drawn.x && right(i.rect) <= right(drawn)
      && foot(i.rect) > drawn.y && i.rect.y < foot(drawn));
    expect.soft(own.map(i => i.rect.y < drawn.y), id).toEqual([true]);
    expect.soft(parts(rest, 'pips').filter(r => within(r, drawn)), id).toHaveLength(5);
  }
  const q = centre(rows[0]!.hit), seconds = restData().longPressS;
  expect(app.down(q)).toBe('rest:card:0');
  c.handRested(seconds);
  expect(c.ui().handDetail).toEqual({ card: 0 });
  const read = app.refresh();
  app.draw(read);
  expect(ink(read).map(label)).toEqual(expect.arrayContaining(ink(rest).map(label)));
  expect(ink(read).map(label).filter(s => s === words('run.card.rank_new'))).toHaveLength(4);
  expect(pose(read)).toEqual(pose(rest));
  expect(app.up(q, 2, seconds)).toBeNull();
  const back = app.refresh();
  app.draw(back);
  expect(pose(back)).toEqual(pose(rest));
  expect(fresh(back).map(i => i.rect)).toEqual(fresh(rest).map(i => i.rect));
  const tool = centre(target(back, 'run.card.tool_reroll').hit);
  expect(app.down(tool)).toBe('rest:run.card.tool_reroll');
  c.handRested(seconds);
  const tip = app.refresh();
  app.draw(tip);
  expect(ink(tip).map(label)).toContain(words('run.card.help_reroll'));
  expect(pose(tip)).toEqual(pose(rest));
  expect(app.up(tool, 2, seconds)).toBeNull();
  let current = app.refresh();
  app.draw(current);
  expect(pose(current)).toEqual(pose(rest));
  expect(c.replay()!.inputs.filter(i => i.type === 'pick')).toEqual([]);
  if (width === 852 && height === 393 && deviceScale === 1 && motion === 'on' && (size === 125 || size === 150))
    current = armedRows(c, focus, size, app, current);
  const tap = centre(target(current, 'card:0').hit);
  expect(app.down(tap)).toBe('rest:card:0');
  expect(app.up(tap)).toBe('input');
  advance(c, () => !hand(c));
  expect(c.replay()!.inputs.filter(i => i.type === 'pick').map(i => i.position)).toEqual([0]);
  expect(c.state()!.build.weapons.map(w => w.item)).toContain('knight_lance');
});

it('shows Choose alone, the full build, one New per choice and all four tool amounts at the first touchable deal', async () => {
  const { c, rest, show, saved } = await first();
  show(rest);
  const k = c.layout().pxPerUnit, safe = c.layout().safe;
  const slots = parts(rest, 'slot.hud'), plate = parts(rest, 'plate.lesson');
  const state = c.state()!, h = hand(c)!, faces = captureHandFaces(state);
  const choices = ids.slice(0, 3).map(id => target(rest, id));
  const buttons = ids.slice(3).map(id => target(rest, id));
  const badges = [...parts(rest, 'badge.count'), ...parts(rest, 'badge.count.wide')];
  const amounts = tools.map(t => t === 'skip' ? words('run.card.tool_skip_xp', {
    xp: Math.max(SKIP_FLOOR_XP, Math.floor(h.cost * settingNumber('skip_xp_share'))) }) : String(state.charges[t]));
  const tags = literal(rest, words('run.card.badge_new'));
  console.info('LAY742', JSON.stringify({ badges, amounts, tags: tags.map(t => t.rect),
    expected: faces.map(o => [nameOf(o.card.item!), fact(o.effect), o.badges]), k, safe }));
  expect.soft(rest.shown, 'first instruction on glass').toEqual([FIRST_CARD]);
  expect.soft(plate).toHaveLength(1);
  expect.soft(literal(rest, words(FIRST_CARD)).filter(t => t.sizePx >= 24 * k && plate.some(b => within(t.rect, b)))).toHaveLength(1);
  expect.soft(ink(rest).map(label)).not.toContain(clean(words('run.card.hint_read_all')));
  expect.soft(slots.filter(r => within(r, safe))).toHaveLength(12);
  expect.soft(new Set(slots.map(r => r.y)).size).toBe(2);
  expect.soft(parts(rest, 'bar.xp.track')).toHaveLength(1);
  expect.soft(tags).toHaveLength(3);
  expect.soft(new Set(choices.map(t => t.drawn.y)).size).toBe(1);
  for (const [i, o] of faces.entries()) {
    const t = choices[i]!;
    expect.soft(tags.filter(w => at(rest.page, centre(w.rect)) === t), t.id).toHaveLength(1);
    for (const s of [nameOf(o.card.item!), words(o.kindKey), fact(o.effect), words('run.card.partner_evo')])
      expect.soft(literal(rest, s, t.drawn), t.id + ': ' + s).toHaveLength(1);
    expect.soft(parts(rest, 'pips').filter(r => within(r, t.drawn)), t.id).toHaveLength(5);
  }
  expect.soft(badges).toHaveLength(4);
  for (const [i, t] of buttons.entries()) {
    const own = badges.filter(b => at(rest.page, centre(b)) === t);
    expect.soft(own.flatMap(b => literal(rest, amounts[i]!, b)), t.id + ' ' + amounts[i]).toHaveLength(1);
    expect.soft(ink(rest).map(label)).not.toContain(clean(words('run.card.help_' + tools[i])));
  }
  for (const t of [...choices, ...buttons]) {
    expect.soft(within(t.hit, safe) && Math.min(t.hit.width, t.hit.height) >= 48 * k, t.id).toBe(true);
    for (const b of plate) expect.soft(gap(t.hit, b), t.id).toBeGreaterThanOrEqual(2 * k);
  }
  for (const b of plate) for (const r of [...slots, ...badges, ...tags.map(t => t.rect)])
    expect.soft(gap(b, r)).toBeGreaterThanOrEqual(2 * k);
  expect([seen(c), saved()]).toEqual([[], []]);
});

it('reads real benefits before committing; holds, slides and cancellations do not choose, move targets or spend', async () => {
  const { c, rest, show, app, snapshot } = await first();
  show(rest);
  const before = snapshot(), seconds = restData().longPressS;
  const fields = captureHandFaces(c.state()!).map(o => [nameOf(o.card.item!), ...(o.element ? [fact(o.element)] : []),
    ...o.body.map(fact), ...(o.mount ? [fact(o.mount.stageWord), fact(o.mount.name), fact(o.mount.benefit)] : []),
    fact(o.partner!)]).concat(tools.map(t => [words('run.card.help_' + t)]));
  for (const [i, id] of ids.entries()) {
    const t = target(rest, id), q = centre(t.hit);
    expect(app.down(q)).toBe('rest:' + id);
    expect(app.up(null)).toBeNull();
    expect(app.down(q)).toBe('rest:' + id);
    expect(app.slide({ x: 0, y: 0 })).toBe(false);
    expect(app.up(q)).toBeNull();
    expect(app.down(q)).toBe('rest:' + id);
    c.handRested(seconds);
    expect(c.ui().handDetail).toEqual(i < 3 ? { card: i } : { tool: t.name });
    const read = show();
    const absent = fields[i]!.filter(s => !literal(read, s).length);
    console.info('READ742', JSON.stringify([id, read.shown, fields[i], absent, ink(read).map(label)]));
    expect.soft(absent, id).toEqual([]);
    expect.soft(pose(read), id).toEqual(pose(rest));
    expect.soft(read.shown).toEqual([FIRST_CARD]);
    expect(app.up(q, 2, seconds)).toBeNull();
    expect(c.ui().handDetail).toBeNull();
    expect(pose(show())).toEqual(pose(rest));
    expect(snapshot()).toBe(before);
    expect([app.owner(), app.taps.waits(2)]).toEqual([null, false]);
  }
});

it('opens by touch without a pick, takes the open choice once and carries only visible closed-hand credit to the next earned hand', async () => {
  const { c, app, rest, show, saved, snapshot, picks, saves, db } = await first();
  let view = show(rest);
  const before = snapshot();
  for (const i of [1, 2, 0]) {
    const id = ids[i]!, q = centre(target(view, id).hit);
    expect(app.down(q)).toBe('rest:' + id);
    expect(app.up(q)).toBe('screen');
    expect(c.ui().handOpen).toBe(i);
    expect(snapshot()).toBe(before);
    view = show();
    const o = captureHandFaces(c.state()!)[i]!;
    const pane = view.page.controls.find(t => !t.unseen && t.enabled && t.name === 'card pane');
    if (pane) {
      expect(pane.id).toBe(id);
      expect(at(view.page, centre(pane.hit))).toBe(pane);
    }
    const owner = pane?.drawn ?? target(view, id).drawn;
    console.info('TAP742', JSON.stringify([i, pane?.id, view.shown, ink(view).filter(t => within(t.rect, owner)).map(label)]));
    expect.soft(literal(view, nameOf(o.card.item!), owner)).toHaveLength(1);
    expect.soft(literal(view, fact(o.effect), owner).length).toBeGreaterThan(0);
    expect.soft(view.shown).toEqual([FIRST_CARD]);
  }
  const q = centre(target(view, ids[0]!).hit);
  expect(app.down(q)).toBe('rest:card:0');
  expect(app.up(q)).toBe('input');
  expect(app.up(q)).toBeNull();
  expect([seen(c), saved()]).toEqual([[], []]);
  advance(c, () => !hand(c));
  expect((await saves.retry()).saved).toBe(true);
  expect(picks()).toEqual([0]);
  expect(c.state()!.build.weapons.map(w => w.item)).toContain('knight_lance');
  const reopened = createSaves({ door: memoryDoor(new Map(db)) });
  expect(await reopened.open()).toMatchObject({ status: 'saved', local: 'loaded' });
  const persisted = reopened.account().first_ride.filter(k => lessons.includes(k));
  expect([seen(c), saved(), persisted]).toEqual([view.shown, view.shown, view.shown]);
  expect.soft(persisted).toEqual([FIRST_CARD]);
  app.leave();
  advance(c, () => !!hand(c), true);
  const next = hand(c)!;
  expect(next.handNo).toBe(2);
  expect(c.ui().handMoment?.name).toBe('entrance');
  show();
  advance(c, () => c.ui().handMoment?.name === 'rest' && c.state()!.run.gateTick >= next.inputFrom);
  const second = show(), due = firstHandLesson(c.state()!, c.ui())?.keys;
  console.info('NEXT742', JSON.stringify({ picks: picks(), persisted, due, shown: second.shown,
    plates: parts(second, 'plate.lesson'), hand: next.handNo, gate: c.state()!.run.gateTick, input: next.inputFrom }));
  expect.soft(due).toEqual([CARD_TOOLS]);
  expect.soft(second.shown).not.toContain(FIRST_CARD);
  expect([seen(c), saved(), picks()]).toEqual([persisted, persisted, [0]]);
  if (second.shown.includes(CARD_TOOLS)) expect(literal(second, words(CARD_TOOLS))).toHaveLength(1);
});

it('earns Level 3 at 150%, reads Charges and every attack before its gain, then takes only a fresh tap', async () => {
  const { c, app, rest, saves, picks, saved, snapshot, show } = await first();
  const lance = centre(target(show(rest), 'card:0').hit);
  expect(rest.shown).toEqual([FIRST_CARD]);
  expect(app.down(lance)).toBe('rest:card:0');
  expect(app.up(lance)).toBe('input');
  advance(c, () => !hand(c));
  expect((await saves.retry()).saved).toBe(true);
  expect([seen(c), saved(), picks()]).toEqual([[FIRST_CARD], [FIRST_CARD], [0]]);
  app.leave();
  advance(c, () => !!hand(c), true);
  const h = hand(c)!, state = c.state()!, k = c.layout().pxPerUnit;
  expect([h.handNo, h.op, state.xp.level, state.xp.handsShown, c.ui().handMoment?.name]).toEqual([2, 1, 3, 2, 'entrance']);
  expect(state.run.gateTick).toBeLessThan(h.inputFrom);
  const opening = show();
  for (const t of opening.page.controls.filter(t => ids.includes(t.id) && !t.unseen)) expect(c.handRest(t)).toBe(false);
  advance(c, () => c.ui().handMoment?.name === 'rest' && state.run.gateTick >= h.inputFrom);
  expect(firstHandLesson(state, c.ui())).toMatchObject({ moment: HAND_MOMENTS.second, keys: [CARD_TOOLS] });
  const base = show(), before = snapshot(), faces = captureHandFaces(state);
  expect(base.shown).toEqual([CARD_TOOLS]);
  expect(faces.map(o => o.card.item)).toEqual(['censer', 'iron_bulwark', 'longbow']);
  expect(faces[2]!.mount && fact(faces[2]!.mount!.name)).toBe('Frost Breath');
  const air = handRoom(loadedLayout(screens[0], HAND_MOMENTS.second, family, handRoomPct())!)!;
  expect(air).toBeGreaterThanOrEqual(15.5);
  const wave = structuredClone(loadedLayout('hud', 'hud_wave', family, pct)!.elements.filter(e => !!e.pin));
  bindHud(wave, state);
  const strip = handRestStrip(wave);
  function audit(p: Picture, owner = -1) {
    expect(p.fitted).toBe(true);
    expect(p.frame?.current(p.source, p.page)).toBe(true);
    expect([p.shown, seen(c), saved(), picks()]).toEqual([[CARD_TOOLS], [FIRST_CARD], [FIRST_CARD], [0]]);
    expect(pose(p)).toEqual(pose(base));
    expect(p.page.controls.filter(t => t.enabled && !t.unseen)).toHaveLength(7);
    expect(ink(p).map(label)).not.toContain(clean(words(FIRST_CARD)));
    expect(parts(p, 'plate.lesson')).toHaveLength(1);
    const plate = parts(p, 'plate.lesson')[0]!, pill = parts(p, 'pill.dark')[0]!;
    const slots = parts(p, 'slot.hud'), marks = [...parts(p, 'badge.count'), ...parts(p, 'badge.count.wide')];
    expect([slots.length, new Set(slots.map(r => r.y)).size, marks.length, parts(p, 'bar.xp.track').length]).toEqual([12, 2, 4, 1]);
    const artIn = (box: Rect) => p.page.items.flatMap(i =>
      i.kind === 'rect' && i.alpha > 0 && !i.clip && i.art && within(i.rect, box) ? [i.art.address] : []);
    for (const e of strip.filter(e => !e.hidden && e.part === 'slot.hud')) {
      const [x, y, width, height] = e.box!;
      const box = pinnedRect(c.layout(), { x: x!, y: y!, width: width!, height: height! }, e.pin as Pin);
      expect(slots).toContainEqual(box);
      const held = (e.name.startsWith('weapon') ? state.build.weapons : state.build.relics)[Number(e.name.split(' ').pop()) - 1];
      expect(artIn(box)).toEqual(held ? [itemAddress(held.item)] : []);
      expect(p.page.items.filter(i => i.kind === 'rect' && i.alpha > 0 && i.piece?.part === 'pips'
        && i.piece.state?.includes('filled') && within(i.rect, box))).toHaveLength(held?.rank ?? 0);
    }
    for (const e of each(strip)) if (!e.hidden && e.text_key && /^run\.hud\.(gold|kills|health|level)$/.test(e.text_key)) {
      expect(literal(p, words(e.text_key, e.vars)).length).toBeGreaterThan(0);
    }
    function read(s: string, size: number, r: Rect) {
      const found = literal(p, s, r);
      expect(found, s).toHaveLength(1);
      const t = found[0]!;
      expect([t.fit ?? 1, t.sizePx]).toEqual([1, size * k]);
      return t;
    }
    function top(t: ReturnType<typeof read>) {
      const caps = capsOf(t.sizePx, t.weight)!;
      return inkRow(t.rect, caps, 0, 1) - (t.lift ?? 0) - Math.round(caps);
    }
    const caption = read(words(CARD_TOOLS), 24, plate);
    const upper = top(caption) - foot(pill), highest = Math.min(...marks.map(r => r.y));
    const buttons = [...parts(p, 'button.round.gold'), ...parts(p, 'button.round.iron')];
    expect(buttons).toHaveLength(4);
    const outer = c.layout().heightPx - Math.max(...buttons.map(foot));
    expect(Math.abs(outer - top(literal(p, words('run.card.title'))[0]!))).toBeLessThanOrEqual(k);
    for (const b of [...slots, ...marks]) expect(gap(plate, b)).toBeGreaterThanOrEqual(2 * k);
    const targets = ids.map(id => target(p, id));
    for (const t of targets) {
      expect(t.hit).toEqual(t.drawn);
      expect(within(t.hit, c.layout().safe)).toBe(true);
      expect(Math.min(t.hit.width, t.hit.height)).toBeGreaterThanOrEqual(48 * k);
      for (const u of targets) if (t !== u) expect(gap(t.hit, u.hit)).toBeGreaterThanOrEqual(9 * k);
      for (const b of marks) if (at(p.page, centre(b)) !== t) expect(gap(t.hit, b)).toBeGreaterThanOrEqual(9 * k);
    }
    for (const [i, tool] of (['reroll', 'hold', 'banish', 'skip'] as const).entries()) {
      const mark = marks.filter(r => at(p.page, centre(r)) === targets[i + 3]);
      expect(mark).toHaveLength(1);
      const amount = tool === 'skip' ? words('run.card.tool_skip_xp', {
        xp: Math.max(SKIP_FLOOR_XP, Math.floor(h.cost * settingNumber('skip_xp_share'))) }) : String(state.charges[tool]);
      expect(literal(p, amount, mark[0]!)).toHaveLength(1);
    }
    const rows = handCards(p.source.elements);
    for (const [i, o] of faces.entries()) {
      const b = targets[i]!.hit;
      expect(Math.abs(upper - (highest - foot(b)))).toBeLessThanOrEqual(k);
      const name = read(nameOf(o.card.item!), 19, b), effect = read(fact(o.effect), 19.5, b);
      expect(foot(read(words(o.kindKey), 16.5, b).rect)).toBeLessThan(name.rect.y);
      expect(foot(name.rect)).toBeLessThan(effect.rect.y);
      read(words('run.card.partner_evo'), 16.5, b);
      for (const item of [o.card.item!, ...o.partners]) expect(artIn(b)).toContain(itemAddress(item));
      expect(parts(p, 'pips').filter(r => within(r, b))).toHaveLength(5);
      const tags = parts(p, 'pill.dark.plain').filter(r => r.x >= b.x && right(r) <= right(b) && r.y < b.y && foot(r) > b.y);
      expect(tags).toHaveLength(o.badges.length);
      expect(o.badges.filter(key => key === 'run.card.badge_new')).toHaveLength(1);
      for (const [j, tag] of tags.entries()) {
        read(words(o.badges[j]!), 16.5, tag);
        expect(tag.y - foot(plate)).toBeGreaterThanOrEqual(air * k);
      }
      // Only the held card owns these lines. Check all ink for leaks,
      // including a clipped or undersized duplicate outside its frame.
      const inspecting = owner === i;
      for (const l of [o.element, o.mount?.gains, o.partner]) if (l) {
        const wanted = clean(fact(l));
        const visible = ink(p).filter(t => label(t) === wanted || clean(t.text) === wanted);
        expect.soft(visible.length, ids[owner] + ' / ' + wanted).toBe(Number(inspecting));
      }
      if (inspecting && o.element) read(fact(o.element), 16.5, b);
      const last = inspecting && o.mount ? read(fact(o.mount.gains), 16.5, b) : effect;
      if (inspecting && o.mount) expect(foot(effect.rect)).toBeLessThan(last.rect.y);
      const band = Math.max(...['card.frame.default', 'card.frame.gold'].map(part => frameIn(COMMITTED, part, rows[i]!.slice_pt)!.band));
      const depth = ((last.told ?? [last.text]).length - 1) * last.lineHeight * last.sizePx;
      const low = centre(last.rect).y + (depth + Math.round(capsOf(last.sizePx, last.weight)!) + 1 + k) / 2
        + deepTail(last.sizePx, last.weight)!;
      expect((foot(b) - low) / k - band).toBeGreaterThanOrEqual(1);
    }
    expect(snapshot()).toBe(before);
  }
  audit(base);
  const delay = restData().longPressS;
  for (const [i, id] of ids.entries()) {
    const q = centre(target(base, id).hit), o = faces[i];
    for (const mode of ['lift', 'slide', 'cancel']) {
      expect(app.down(q)).toBe('rest:' + id);
      c.handRested(delay);
      expect(c.ui().handDetail).toEqual(o ? { card: i } : { tool: target(base, id).name });
      const read = show();
      audit(read, i);
      const fields = o ? [nameOf(o.card.item!), ...(o.element ? [fact(o.element)] : []), ...o.body.map(fact),
        ...(o.mount ? [fact(o.mount.stageWord), fact(o.mount.name), fact(o.mount.benefit)] : []), fact(o.partner!)]
        : [words('run.card.help_' + tools[i - 3])];
      for (const s of fields) expect(literal(read, s).length, s).toBeGreaterThan(0);
      const out = { x: 0, y: 0 };
      if (mode === 'slide') expect(app.slide(out)).toBe(false);
      expect(app.up(mode === 'cancel' ? null : mode === 'slide' ? out : q, 2, delay)).toBeNull();
      expect(c.ui().handDetail).toBeNull();
      audit(show());
    }
  }
  const q = centre(target(base, 'card:2').hit);
  expect(app.down(q)).toBe('rest:card:2');
  expect(app.up(q)).toBe('screen');
  expect(c.ui().handOpen).toBe(2);
  audit(show());
  expect(app.down(q)).toBe('rest:card:2');
  expect(app.up(q)).toBe('input');
  expect(app.up(q)).toBeNull();
  expect([seen(c), saved()]).toEqual([[FIRST_CARD], [FIRST_CARD]]);
  advance(c, () => !hand(c));
  expect((await saves.retry()).saved).toBe(true);
  expect([seen(c), saved(), picks()]).toEqual([lessons, lessons, [0, 2]]);
  expect(state.build.weapons.map(w => w.item)).toContain('longbow');
});

it('a turn into pause retires a held card without accepting the old picture, spending, or crediting it early', async () => {
  const { c, rest, app, show, saved, picks } = await first();
  show(rest);
  const q = centre(target(rest, ids[0]!).hit), charges = JSON.stringify(c.state()!.charges);
  expect(app.down(q)).toBe('rest:card:0');
  c.setWindow({ ...c.window(), width: 1179, height: 2556 });
  if (rest.frame) expect(rest.frame.current(rest.source, rest.page)).toBe(false);
  advance(c, () => c.screen().id === 'pause');
  expect(app.up(q)).toBeNull();
  expect([app.owner(), app.taps.waits(2), picks(), seen(c), saved()]).toEqual([null, false, [], [], []]);
  expect(JSON.stringify(c.state()!.charges)).toBe(charges);
  console.info('TURN742', c.screen().id, c.layout().family, picks());
});
