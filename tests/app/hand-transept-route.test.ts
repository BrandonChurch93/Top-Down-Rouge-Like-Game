// A fresh opened save, stock title binding, touch ownership and visible app receipts.
// This exercises the register and synchronous surface, not a DOM, textures or GPU.
import '../ui/fit/limit-loop';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { Focus } from '../../src/app/inputs/intents';
import { playerStick, Thumbs } from '../../src/app/inputs/touch';
import { ThumbWire } from '../../src/app/thumb-wire';
import { stickRest } from '../../src/app/stick-look';
import { marginalia } from '../../src/app/hand-marginalia';
import { clerestoryRoute, ridingHand } from '../../src/app/hand-clerestory-route';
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
import { firstHandLesson } from '../../src/ui/binders/first-hand-lesson';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { momentData, restData } from '../../src/app/hand-moment/data';
import { holds } from '../../src/app/hand-moment/index';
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
import { nameOf, words } from '../../src/ui/words';
import { handLimit, SEED } from './helpers';
import { formsOf } from '../../src/app/forms';
import { captureHandFaces } from '../../src/ui/binders/g2/hand-face';
import { blockRect } from '../../src/ui/window-rule';
import { codeOf } from '../../src/ui/kit-register';

const family = 'sideways_phone', pct = 100, lessons = [FIRST_CARD, CARD_TOOLS];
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
  console.info('TITLE727', hit.id, down.type, up.type, JSON.stringify(point));
}

type Point = { x: number; y: number };
type Picture = { source: LayoutFile; page: Composed; frame: HandFrame | null; key: string; fitted: boolean; shown: string[]; wing: Rect | null };
type Rest = { id: string; enabled: boolean; pointer: number; allow?: TabletLift };

// Only the unscrolled, uncovered live hand. No wait, controller loss, prompt,
// slider or list here. The real app decisions run both before and after refresh.
function surface(c: Core, focus: Focus) {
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
  let riding: ReturnType<typeof ridingHand> | undefined;
  const route = clerestoryRoute(c, () => ({ ...base(), ...command(), mixed: command().mixed || stick.pointer !== null || ordinaryContact(),
    ...riding, key: last?.key ?? '', onHand: !!last }));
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
    const box = file!.elements.find(e => e.name === 'inspection')?.box;
    const wing = box ? blockRect(c.layout(), { x: box[0]!, y: box[1]!, width: box[2]!, height: box[3]! }) : null;
    last = { page, frame, key, source: room.file, fitted: offer?.kind === 'install', shown, wing };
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
    expect(c.act(id, along)).toBe('input');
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
  function up(end: Point | null, pointerId = 2, seconds = 0, isPrimary = true) {
    const e = { pointerId, pointerType: 'touch', isPrimary, type: end ? 'pointerup' : 'pointercancel', button: 0, buttons: 0 };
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
    ride(steer: number | null, aim: number) { riding = ridingHand(steer, aim, true, true); },
    mixed(p: Point | null) { mouse = p; fingerLast = !p; },
    slide(p: Point, id = 2) { return taps.stays(id, p.x, p.y, (dx, dy) => stick.rests(dx, dy)); },
    leave() { last = glass = null; } };
}

const tools = ['reroll', 'hold', 'banish', 'skip'];
const ids = ['card:0', 'card:1', 'card:2', ...tools.map(t => 'run.card.tool_' + t)];
const pose = (p: Picture) => p.page.controls.map(t => [t.id, t.name, t.enabled, t.unseen, t.drawn, t.hit]);
const count = (p: Picture, name: string) =>
  p.page.items.filter(i => i.kind !== 'text' && i.alpha > 0 && i.piece?.part === name).length;
function target(p: Picture, id: string) {
  const rows = p.page.controls.filter(t => t.id === id && t.enabled && !t.unseen);
  expect(rows).toHaveLength(1);
  const hit = rows[0]!;
  expect(at(p.page, centre(hit.hit))).toBe(hit);
  return hit;
}

async function first(mixed = false) {
  const saves = createSaves({ door: memoryDoor(new Map()) });
  expect(await saves.open()).toMatchObject({ status: 'saved', local: 'new' });
  expect(saves.account().first_ride).toEqual([]);
  expect(SEED).toBe(20261202);
  const c = createCore({ seed: SEED, window: { name: null, width: 2556, height: 1179,
    deviceScale: 3, touch: true, insets: { top: 0, right: 0, bottom: 0, left: 0 } }, handMoment: true, saves });
  const focus = new Focus();
  let asked = 0;
  c.onLandAsk = () => { asked++; };
  title(c, focus);
  expect([asked, c.asking(), c.state()]).toEqual([1, true, null]);
  c.landAnswer(true);
  const app = surface(c, focus);
  advance(c, () => !!hand(c));
  const state = c.state()!, h = hand(c)!;
  expect(c.ui().handMoment?.name).toBe('entrance');
  expect(state.run.gateTick).toBeLessThan(h.inputFrom);
  const entrance = app.refresh();
  expect(entrance.fitted).toBe(false);
  app.draw(entrance);
  expect(app.glass()).toBe(entrance);
  advance(c, () => c.ui().handMoment?.name === 'rest' && state.run.gateTick >= h.inputFrom);
  expect(c.screen()).toMatchObject(HAND_STANDARD);
  expect([h.handNo, h.op, state.xp.level, state.xp.handsShown, state.run.gateTick, h.inputFrom,
    c.ui().lesson?.device, c.layout().family, c.layout().pxPerUnit, c.window().width, c.window().height,
    c.window().deviceScale, c.store.textSizePct()]).toEqual([1, 1, 2, 1, 563, 562, 'touch', family, 3, 2556, 1179, 3, 100]);
  expect(Object.values(c.layout().insetsPx).every(x => x === 0)).toBe(true);
  expect(firstHandLesson(state, c.ui())).toMatchObject({ moment: HAND_MOMENTS.first, keys: lessons });
  expect(h.cards.map(x => x.item)).toEqual(['knight_lance', 'blight_curse', 'relic_trolls_heart']);
  if (mixed) app.mixed({ x: 0, y: 0 });
  const rest = app.refresh();
  expect(app.glass()).toBe(entrance);
  const point = centre(target(rest, ids[0]!).hit);
  const snapshot = () => JSON.stringify([hand(c), state.charges, state.xp, c.replay()!.inputs,
    c.handSubmittedPair(), seen(c), saves.account().first_ride.filter(k => lessons.includes(k))]);
  const before = snapshot();
  expect([seen(c), c.handSubmittedPair()]).toEqual([[], false]);
  console.info('REST727', JSON.stringify({ mixed, gate: state.run.gateTick, input: h.inputFrom, deal: h.cards,
    visibleEntrance: app.glass() === entrance, fitted: rest.fitted, shown: rest.shown,
    frame: rest.frame?.current(rest.source, rest.page), xp: count(rest, 'bar.xp.track'), slots: count(rest, 'slot.hud'),
    enabled: rest.page.controls.filter(t => t.enabled && !t.unseen).map(t => t.id) }));
  function intact(fresh = mixed) {
    expect(snapshot()).toBe(before);
    expect(state.run.overlay).toBe(h);
    expect([app.owner(), app.taps.other(NaN), c.ui().handDetail]).toEqual([null, false, fresh ? undefined : null]);
  }
  return { c, saves, app, entrance, rest, point, intact };
}

function required(p: Picture) {
  expect(p.fitted, 'No fitted landscape route at first actionable rest').toBe(true);
  expect([p.shown, count(p, 'bar.xp.track'), count(p, 'slot.hud')]).toEqual([[FIRST_CARD], 1, 12]);
  expect(p.frame?.current(p.source, p.page)).toBe(true);
  expect(p.page.controls.filter(t => t.enabled && !t.unseen).map(t => t.id).sort()).toEqual([...ids].sort());
  expect(p.page.controls.filter(t => t.id === 'pause').map(t => t.enabled)).toEqual([false]);
  for (const id of ids) {
    const t = target(p, id);
    expect(t.hit).toEqual(t.drawn);
  }
}

it('Cold first landing cannot inherit the entrance or a hidden or wrong paint', async () => {
  const { app, rest, entrance, point, intact } = await first();
  for (const mode of ['cold', 'hidden', 'wrong'] as const) {
    if (mode === 'hidden') app.draw(rest, true);
    if (mode === 'wrong') app.draw(rest, false, entrance.page);
    expect(app.glass()).toBe(entrance);
    const down = app.down(point), owner = app.owner()?.id ?? null;
    const cancelled = app.up(null);
    console.info('COLD727', mode, JSON.stringify({ down, owner, cancelled }));
    expect([down, owner, cancelled], 'Unpainted landing: ' + mode).toEqual([null, null, null]);
    intact(true);
  }
  required(rest);
  app.draw(rest);
  expect(app.down(point, 2, false)).toBeNull();
  expect(app.up(point)).toBeNull();
  intact(true);
});

it('Mixed first rest keeps its ordinary layout after touch resumes', async () => {
  const { app, rest, intact } = await first(true);
  expect(rest.fitted).toBe(false);
  expect([rest.shown, count(rest, 'bar.xp.track'), count(rest, 'slot.hud')]).toEqual([[FIRST_CARD], 0, 0]);
  app.draw(rest);
  app.mixed(null);
  const next = app.refresh();
  expect(next.fitted).toBe(false);
  expect(pose(next)).toEqual(pose(rest));
  app.draw(next);
  intact();
  console.info('MIXED727', next.fitted, next.shown);
});

it('lifting steer leaves the first card in place for a fresh non-primary tap while aim stays down', async () => {
  const { c, app, rest, point } = await first();
  app.ride(3, 4);
  app.draw(rest);
  app.ride(null, 4);
  const next = app.refresh();
  expect(pose(next)).toEqual(pose(rest));
  app.draw(next);
  expect(app.down(point, 4, false)).toBeNull();
  expect(app.down(point, 5, false)).toBe('rest:card:0');
  expect(app.up(null, 5, 0, false)).toBeNull();
  expect(c.pickOwed()).toBe(false);
  expect(app.down(point, 6, false)).toBe('rest:card:0');
  expect(app.up(point, 6, 0, false)).toBe('card:0');
  expect(c.pickOwed()).toBe(true);
});

it('Visible first deal admits seven stationary reads but only a fresh pick closes once', async () => {
  const { c, saves, app, rest, point, intact } = await first();
  required(rest);
  app.draw(rest);
  const seconds = restData().longPressS, off = { x: 0, y: 0 };
  const fact = (l: { key: string; vars: Record<string, string | number> }) => words(l.key, l.vars);
  const fields = captureHandFaces(c.state()!).map(o => [nameOf(o.card.item!), ...(o.element ? [fact(o.element)] : []),
    ...o.body.map(fact), ...(o.mount ? [fact(o.mount.stageWord), fact(o.mount.name), fact(o.mount.benefit)] : []),
    fact(o.partner!)]).concat(tools.map(t => [words('run.card.help_' + t)]));
  function present(i = -1) {
    const p = app.refresh();
    required(p);
    expect(pose(p)).toEqual(pose(rest));
    app.draw(p);
    expect(app.glass()).toBe(p);
    if (i < 0) expect(p.wing).toBeNull();
    else {
      const wing = p.wing!;
      expect(wing).not.toBeNull();
      const ink = p.page.items.filter(text).filter(t => {
        const q = centre(t.rect);
        return q.x >= wing.x && q.x < right(wing) && q.y >= wing.y && q.y < foot(wing);
      });
      expect(ink.map(t => clean((t.told ?? [t.text]).join(' ')))).toEqual(fields[i]!.map(clean));
      for (const t of ink) expect([t.fit ?? 1, t.clip, t.ends, t.fade]).toEqual([1, undefined, undefined, undefined]);
    }
  }
  expect(rest.wing).toBeNull();
  for (const [i, id] of ids.entries()) {
    const t = target(rest, id), q = centre(t.hit);
    for (const mode of ['read', 'slide-before', 'slide-after', 'cancel', 'early-off'] as const) {
      const start = mode === 'early-off' ? { ...q, x: t.hit.x + 0.25 } : q;
      expect(app.down(start)).toBe('rest:' + id);
      expect(app.owner()?.allow).toBeTypeOf('function');
      expect(app.taps.waiting(2)?.id).toBe(id);
      if (mode === 'early-off') {
        expect(app.up({ ...start, x: start.x - 0.5 })).toBeNull();
      } else {
        if (mode === 'slide-before') expect(app.slide(off)).toBe(false);
        c.handRested(seconds / 2);
        expect(c.ui().handDetail).toBe(i === 0 && mode === 'read' ? undefined : null);
        present();
        c.handRested(seconds);
        expect(c.ui().handDetail).toEqual(i < 3 ? { card: i } : { tool: t.name });
        present(i);
        if (mode === 'slide-after') { expect(app.slide(off)).toBe(false); present(i); }
        expect(app.taps.waits(2)).toBe(!mode.startsWith('slide'));
        expect(app.up(mode === 'cancel' ? null : q, 2, seconds)).toBeNull();
      }
      present();
      intact();
    }
    console.info('READ727', id, fields[i], 'stationary, slide-before/after, cancel, early-off');
  }
  // An interrupted surface cannot resurrect an old permission by repainting.
  expect(app.down(point)).toBe('rest:card:0');
  app.draw(app.refresh(), true);
  present();
  expect(app.up(point)).toBeNull();
  intact();
  const old = app.glass()!;
  for (let i = 0; i <= holds(momentData(), false).choice; i++) expect(c.step()).toBe(true);
  expect(c.ui().handMoment?.name).toBe('rest');
  expect(old.frame!.current(old.source, old.page)).toBe(false);
  expect(app.down(point)).toBeNull();
  expect(app.up(point)).toBeNull();
  intact();
  present();
  expect(app.down(point)).toBe('rest:card:0');
  expect(app.owner()?.allow).toBeTypeOf('function');
  expect(app.up(point)).toBe('card:0');
  expect(app.up(point)).toBeNull();
  advance(c, () => !hand(c));
  expect((await saves.retry()).saved).toBe(true);
  expect(seen(c)).toEqual([FIRST_CARD]);
  expect(saves.account().first_ride.filter(k => lessons.includes(k))).toEqual([FIRST_CARD]);
  expect(c.state()!.build.weapons.map(w => w.item)).toContain('knight_lance');
  app.leave();
  advance(c, () => !!hand(c), true);
  expect(hand(c)!.handNo).toBe(2);
  const opening = app.refresh();
  expect(opening.fitted).toBe(false);
  app.draw(opening);
  advance(c, () => c.ui().handMoment?.name === 'rest' && c.state()!.run.gateTick >= hand(c)!.inputFrom);
  const second = app.refresh();
  expect(second.fitted).toBe(false);
  expect(firstHandLesson(c.state()!, c.ui())?.keys).toEqual([CARD_TOOLS]);
  const ordinary = bind(c);
  expect(second.key).toBe(ordinary.keyOf(ordinary.ordinary));
  app.draw(second);
  expect(c.replay()!.inputs.filter(i => i.type === 'pick').map(i => i.position)).toEqual([0]);
  console.info('CLOSE727', seen(c), second.fitted, second.shown);
});

it('A turn retires the landscape receipt and its waiting touch', async () => {
  const { c, app, rest, point } = await first();
  required(rest);
  app.draw(rest);
  expect(app.down(point)).toBe('rest:card:0');
  expect(app.owner()?.allow).toBeTypeOf('function');
  const charges = JSON.stringify(c.state()!.charges);
  c.setWindow({ ...c.window(), width: 1179, height: 2556 });
  expect(rest.frame!.current(rest.source, rest.page)).toBe(false);
  advance(c, () => c.screen().id === 'pause');
  expect(c.layout().family).toBe('upright_phone');
  expect(app.up(point)).toBeNull();
  expect([app.owner(), app.taps.waits(2), c.ui().handDetail]).toEqual([null, false, null]);
  expect(c.replay()!.inputs.filter(i => i.type === 'pick')).toEqual([]);
  expect(JSON.stringify(c.state()!.charges)).toBe(charges);
  expect(seen(c)).toEqual([]);
  console.info('TURN727', c.screen().id, c.layout().family);
});
