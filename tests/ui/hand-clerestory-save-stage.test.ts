// A fresh opened save, stock title binding, touch ownership and visible app receipts.
// This exercises the register and synchronous surface, not a DOM, textures or GPU.
import './fit/limit-loop';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { Focus } from '../../src/app/inputs/intents';
import { playerStick, Thumbs } from '../../src/app/inputs/touch';
import { ThumbWire } from '../../src/app/thumb-wire';
import { stickRest } from '../../src/app/stick-look';
import { marginalia } from '../../src/app/hand-marginalia';
import { clerestory } from '../../src/ui/lay-clerestory';
import { oneOpen } from '../../src/ui/binders/hand-detail';
import { pctOf } from '../../src/ui/chest-extras';
import { clerestoryRoute } from '../../src/app/hand-clerestory-route';
import { tabletRoute, tabletTouch, tabletThumbs, type TabletLift } from '../../src/app/hand-terrace';
import type { HandFrame } from '../../src/app/hand-submit';
import type { LayoutFile } from '../../src/ui/layouts';
import { beforeAll, expect, it } from 'vitest';
import { createCore, releaseHand, type Core } from '../../src/app/core';
import { TapWatch } from '../../src/app/inputs/tap';
import { underBanner } from '../../src/app/leave-banner';
import { overRide, withPaintings } from '../../src/app/title-art';
import { xpNeed } from '../../src/sim/cards/xp';
import { STEER_GRID } from '../../src/sim/contract/inputs';
import { iconWidth } from '../../src/ui/beside';
import { firstHandLesson } from '../../src/ui/binders/first-hand-lesson';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { captureHandFaces } from '../../src/ui/binders/g2/hand-face';
import { restData } from '../../src/app/hand-moment/data';
import { itemOf } from '../../src/ui/item-art';
import { capsOf, lineBase } from '../../src/ui/strip-words';
import { platesOf } from '../../src/ui/binders/teach_captions';
import styles from '../../src/data/ui/styles.json';
import inputs from '../../src/ui/lay-hand.inputs.json';
import { handCards } from '../../src/ui/binders/hand-parts';
import { CARD_TOOLS, FIRST_CARD, HAND_MOMENTS, screens } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { compose, type Composed, type Item } from '../../src/ui/compose';
import { formMoment, HAND_STANDARD } from '../../src/ui/flow';
import { COMMITTED, COMMITTED_FAULTS, rowOf, wellOf, lay as resolvePiece } from '../../src/ui/kit-register';
import { loadedLayout, loadLayout } from '../../src/ui/layouts';
import { linesFallen, linesTold } from '../../src/ui/line-break';
import { lineMeasure, needOf, saidBy, widths, wordWidth } from '../../src/ui/own-words';
import { sizeAt } from '../../src/ui/text-size';
import { blockRect, designBox, referenceSize, textScales, type Rect } from '../../src/ui/window-rule';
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

type Picture = {
  source: LayoutFile; key: string; page: Composed; frame: HandFrame | null;
  laid: LayoutFile; original: LayoutFile; shown: string[]; fitted: boolean;
  visible: Extract<Item, { kind: 'text' }>[]; offers: ReturnType<typeof captureHandFaces>;
  due: ReturnType<typeof firstHandLesson>;
};
type Rest = { id: string; enabled: boolean; pointer: number; allow?: TabletLift };
function host(c: Core, focus: Focus) {
  const taps = new TapWatch(), stick = playerStick(k => c.store.setting(k));
  stick.fit(c.layout().scale * c.window().deviceScale);
  let last: Picture | null = null, rest: Rest | null = null, pointerId = 1;
  let builds = 0, kits = 0, paints = 0, lastKey = '';
  const base = () => ({ page: last?.page ?? null, frame: last?.frame ?? null, stale: false });
  const command = () => ({ mixed: false, lastDevice: 'pointer' as const, fingerLast: true, rest, taps, touch: null });
  const route = clerestoryRoute(c, () => ({ ...base(), ...command(), key: last?.key ?? '', onHand: !!last }));
  const tablet = tabletRoute(c, () => ({ ...base(), input: command() }));
  function refresh(): Picture {
    const r = bind(c);
    const { room, state, facts, original, ordinary, keyOf } = r;
    const before = JSON.stringify([room.file, state, c.replay()!.inputs, ordinary]);
    const kitHolds = (next: Composed, key: string) => {
      kits++; lastKey = key;
      expect(COMMITTED_FAULTS).toEqual([]);
      let plates = 0;
      for (const i of next.items) if (i.kind === 'rect' && i.piece?.part.startsWith('plate.lesson')) {
        expect(rowOf(COMMITTED, i.piece)).not.toBeNull();
        expect(resolvePiece(COMMITTED, i.piece, i.rect).kind).not.toBe('stand_in');
        plates++;
      }
      if (platesOf(laidFor(next)).some(t => !t.plate.hidden && t.lines.some(l => !l.hidden))
          && !plates) throw new Error('No committed lesson plate');
      return true;
    };
    let composed: LayoutFile | null = null;
    function laidFor(page: Composed) {
      if (!composed || !page.items.length) throw new Error('No composed kit request');
      return composed.elements;
    }
    const composePage = (laid: LayoutFile) => {
      builds++;
      composed = laid;
      return r.composePage(laid);
    };
    const option = route.plan({ ...r, ready: true, composePage, kitHolds, lackingKey: null });
    expect(JSON.stringify([room.file, state, c.replay()!.inputs, ordinary]) === before).toBe(true);
    if (option?.kind === 'wait') throw new Error('Unexpected kit wait');
    if (option?.kind === 'reuse') return last!;
    let laid: LayoutFile, key: string, page: Composed, frame: HandFrame | null;
    if (option?.kind === 'install') {
      ({ laid, key, next: page, receipt: frame } = option);
      expect(laid).not.toBe(ordinary);
      expect(frame.current(room.file, page)).toBe(true);
    } else {
      laid = ordinary;
      key = keyOf(laid);
      const seal = c.prepareHand(room.file, laid);
      if (last && key === last.key && (seal ? last.frame?.current(room.file, last.page) : last.frame === null)) return last;
      page = composePage(laid);
      expect(kitHolds(page, key)).toBe(true);
      frame = seal?.(page) ?? null;
    }
    expect(key).not.toContain('carried hand lesson/');
    const visible = page.items.filter(text);
    const shown = lessons.filter(k => visible.some(i => clean((i.told ?? [i.text]).join(' ')) === clean(words(k))));
    last = { source: room.file, key, page, frame, laid, original, shown, fitted: option?.kind === 'install',
      visible, offers: captureHandFaces(state), due: firstHandLesson(state, facts) };
    route.installed(page);
    return last;
  }
  function submit(p: Picture) {
    const before = seen(c), count = paints;
    const visible = () => last === p && !c.halted() && !c.holding() && !c.fading()
      && c.screen().id === HAND_STANDARD.id;
    expect(visible() && p.frame?.current(p.source, p.page)).toBe(true);
    expect(p.frame).not.toBeNull();
    tablet.submit(p.frame!, p.page, { visible, render(page) {
      paints++; expect(page).toBe(p.page); return page;
    } });
    expect(paints).toBe(count + 1);
    expect(seen(c)).toEqual(before);
  }
  function landing(p: Picture, id: string) {
    const hit = p.page.controls.find(v => v.id === id)!;
    const point = centre(hit.hit), pointer = ++pointerId;
    const event = { pointerId: pointer, pointerType: 'touch', isPrimary: true };
    expect(at(p.page, point)).toBe(hit);
    expect(c.pressed(point)).toBe(true);
    expect(tablet.down(event, point)).toBeUndefined();
    const gate = route.down(event, point);
    c.setRideDevice('touch');
    return { hit, point, pointer, event, allow: gate === null ? null : gate(hit) };
  }
  function press(p: Picture, id: string) {
    const { hit, point, pointer, event, allow } = landing(p, id);
    if (p.fitted) expect(allow).toBeTypeOf('function');
    else expect(allow).toBeUndefined();
    expect(c.handRest(hit)).toBe(true);
    const held: Rest = { id, pointer, enabled: hit.enabled, allow: allow ?? undefined };
    rest = held;
    taps.begin({ id, pointer, screen: c.screen().id + '/' + c.screen().moment, ...point,
      along: (point.x - hit.drawn.x) / hit.drawn.width });
    return (seconds: number, end: typeof point | null = point) => {
      rest = null;
      if (end) taps.stays(pointer, end.x, end.y, (dx, dy) => stick.rests(dx, dy));
      const tap = releaseHand(c, taps, held, pointer, !!end, seconds, q => {
        if (c.layout().family === family && c.screen().id === HAND_STANDARD.id && !c.ui().handDetail) refresh();
        const t = last ? at(last.page, q) : null;
        return t && (!allow || allow(event, t)) ? t : null;
      }, end);
      if (tap) {
        focus.press(c.screen(), tap.id);
        expect(c.act(tap.id, tap.along)).toBe('input');
      }
      return tap;
    };
  }
  return { refresh, press, submit, leaveField() { last = null; },
    stats: () => ({ builds, kits, paints, lastKey }) };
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
  console.info('TITLE672', hit.id, down.type, up.type, JSON.stringify(point));
}

function empty(look: unknown) {
  expect(typeof look).toBe('object');
  expect(Object.getPrototypeOf(look)).toBe(Object.prototype);
  expect(Reflect.ownKeys(look as object)).toEqual([]);
  expect(Object.getOwnPropertyDescriptors(look)).toStrictEqual({});
}

function diagnostic(c: Core) {
  const r = bind(c), { original, state, facts: ui, view, flashing, room } = r;
  const draw = { core: c, state, facts: ui, view, flashing, room, previous: null, contact: null };
  expect(draw.contact).toBeNull();
  const safe = designBox(family), ref = referenceSize(family), rule = inputs.rule;
  const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
  // Every non-look condition of the settled gate is checked before asking the unmodified solver why.
  const file = room.file, screen = c.screen(), lay = c.layout(), pct = c.store.textSizePct();
  const h = state?.run.overlay, m = ui.handMoment;
  expect(state && state === c.state() && ui === c.ui() && view === c.view() && flashing === c.flashing()
    && h?.kind === 'hand' && h.handNo === 2 && h.op === 1 && h.level === 3 && state.xp.handsShown === h.handNo
    && ui.handOpen === null && !oneOpen(file.elements) && ui.handChain?.from === 1 && ui.handChain.to === 1
    && !state.xp.handQueue.length && !state.run.pause && !state.run.frozen && !state.run.end && !h.banishAsk
    && screen.id === HAND_STANDARD.id && screen.moment === HAND_STANDARD.moment
    && !c.fixed() && !c.halted() && !c.holding() && !c.asking() && !c.review && !c.refused() && !c.formRefused()
    && !c.banner() && !c.fading() && !ui.controllerLost && !ui.handFocus && !ui.handLessonBefore
    && ui.lesson?.device === 'touch' && ui.handMode === 'pick' && c.window().touch
    && state.run.gateTick >= h.inputFrom && m?.name === 'rest' && !m.before && m.chosen == null && !m.parts.swap
    && m.parts.tools === 1 && m.parts.cards.length === h.cards.length
    && m.parts.cards.every(a => a.light === 1 && a.rise === 1 && !a.fall && a.pulse == null), 'not settled').toBeTruthy();
  expect(lay.family === family && lay.pxPerUnit === ref.pxPerPt && lay.scale === 1
    && lay.widthPx === ref.width * ref.pxPerPt && lay.heightPx === ref.height * ref.pxPerPt
    && lay.block.x === safe.x * ref.pxPerPt && lay.block.y === safe.y * ref.pxPerPt
    && lay.block.width === safe.width * ref.pxPerPt && lay.block.height === safe.height * ref.pxPerPt
    && inside(lay.block, lay.safe) && c.window().deviceScale === ref.pxPerPt
    && lay.insetsPx.bottom / ref.pxPerPt + rule.inset_plus_pt <= safe.y
    && file.shape === family && file.text_scale === textScales()[0] && pctOf(file.text_scale) === pct
    && file === loadedLayout(screen.id, screen.moment!, family, pct) && file === room.sibling(screen.moment!)
    && same(original, bound(screen.id, file, state, ui, true, room.sibling, view, flashing)), 'wrong carrier').toBeTruthy();
  const due = firstHandLesson(state, ui);
  expect(due?.moment === HAND_MOMENTS.second && same(due.keys, [CARD_TOOLS])
    && ui.lessonsSeen?.includes(FIRST_CARD) && !ui.lessonsSeen.includes(CARD_TOOLS), 'wrong lesson').toBeTruthy();
  const lesson = loadedLayout(screens[0], due!.moment, family, pct), hud = loadedLayout('hud', 'hud_wave', family, pct);
  expect(lesson && hud, 'missing held file').toBeTruthy();
  const offer = clerestory(original, draw);
  if (!offer.standing) {
    expect(offer.reason).toBe('not settled');
    expect(offer.laid).toBe(original);
  }
  console.info('GATE672', JSON.stringify({ nonLook: true, own: Reflect.ownKeys(ui.look!), absent: !ui.look,
    reason: offer.reason ?? null, standing: !!offer.standing, gate: state.run.gateTick, due, seen: seen(c) }));
  return offer;
}

const geometry = (p: Picture) => p.page.controls.map(t => [t.id, t.enabled, t.unseen, t.hit, t.drawn]);
function inspect(c: Core, p: Picture, opening?: Picture) {
  const lay = c.layout(), k = lay.pxPerUnit, file = p.laid, items = p.visible;
  const rows = handCards(file.elements);
  const cap = styles.focus_ring;
  const focus = cap.offset + cap.dark_w + cap.gold_w + inputs.rule.rows_clear_pt;
  const control = (id: string) => p.page.controls.find(t => t.id === id)!;
  const box = (v: number[]) => blockRect(lay, { x: v[0], y: v[1], width: v[2], height: v[3] });
  const root = (name: string) => file.elements.find(e => e.name === name)!;
  const ink = (s: string, r?: Rect) => items.filter(i => (!r || inside(i.rect, r))
    && clean((i.told ?? [i.text]).join(' ')) === clean(s));
  expect(ink(words(FIRST_CARD))).toHaveLength(0);
  expect(ink(words(CARD_TOOLS))).toHaveLength(1);
  expect(ink(words('run.card.title'))).toHaveLength(1);
  expect(ink(words('run.card.hint_read_all'))).toHaveLength(0);
  expect(p.shown).toEqual([CARD_TOOLS]);
  expect(p.due?.keys).toEqual(p.shown);
  expect(seen(c)).toEqual([FIRST_CARD]);
  expect(p.offers.map(o => o.card.item)).toEqual(['censer', 'iron_bulwark', 'longbow']);
  expect(rows).toHaveLength(3);
  if (opening) expect(geometry(p)).toEqual(geometry(opening));
  const groups = p.page.controls.filter(a => a.id.startsWith('card:') || a.id.startsWith('run.card.tool_'));
  expect(groups).toHaveLength(7);
  const lesson = platesOf(file.elements);
  expect(lesson).toHaveLength(1);
  const lessonBox = box(lesson[0].plate.box!);
  expect(lesson[0].lines[0].depth).toContain('carried hand lesson/');
  const label = ink(words(CARD_TOOLS), lessonBox);
  expect(label).toHaveLength(1);
  expect(label[0].sizePx).toBe(16 * k);
  expect(label[0].told).toHaveLength(2);
  expect(label[0].fit ?? 1).toBe(1);
  expect(label[0].clip).toBeUndefined();
  expect(p.page.items.slice(p.page.items.indexOf(label[0]) + 1).some(i => i.alpha > 0 && near(i.rect, lessonBox))).toBe(false);
  for (const t of groups) {
    expect(t.enabled && !t.unseen).toBe(true);
    expect(Math.min(t.hit.width, t.hit.height)).toBeGreaterThanOrEqual(48 * k);
    expect(inside(t.hit, lay.safe)).toBe(true);
    expect(near(t.hit, lessonBox, focus * k)).toBe(false);
    expect(groups.filter(u => u !== t && near(t.hit, u.hit))).toHaveLength(0);
  }
  const tools = groups.filter(t => t.id.startsWith('run.card.tool_'));
  expect(file.elements.filter(e => e.kind === 'tool')).toEqual(p.original.elements.filter(e => e.kind === 'tool'));
  const ceiling = Math.max(...file.elements.filter(e => e.part === 'slot.hud').map(e => foot(box(e.box!))));
  const hudTop = file.elements.find(e => e.part === 'bar.xp.track')!.box![1];
  const title = ink(words('run.card.title'))[0];
  expect(title.sizePx).toBe(47 * k);
  expect(title.rect.width).toBeLessThanOrEqual(inputs.heading.plate_max_pt * k);
  expect(title.rect.y).toBeGreaterThanOrEqual(ceiling + 2 * k);
  expect(title.fit ?? 1).toBe(1);
  expect(file.elements.some(e => e.name === 'hint shade')).toBe(false);
  const teaching = label[0], caps = capsOf(teaching.sizePx, teaching.weight)!;
  expect(teaching.valign).toBe('middle');
  const pitch = teaching.sizePx * Math.max(1, teaching.lineHeight);
  const first = { ...teaching.rect, y: teaching.rect.y + (teaching.rect.height - teaching.told!.length * pitch) / 2,
    height: pitch };
  const base = lineBase({ ...teaching, rect: first }, 1)!;
  expect(base).not.toBeNull();
  expect(caps).toBeGreaterThan(0);
  expect(foot(lessonBox) + focus * k).toBeLessThanOrEqual(Math.min(...groups.map(t => t.drawn.y)));
  const outer = (lay.heightPx - Math.max(...tools.map(t => foot(t.drawn)))) / k;
  const upper = (base - caps - (teaching.lift ?? 0) - foot(box(root('head pill').box!))) / k;
  const rail = box(root('reading rail').box!);
  const badges = (part: string) => p.page.items.filter(i => i.kind === 'rect' && i.alpha > 0 && i.piece?.part === part);
  const counts = [...badges('badge.count'), ...badges('badge.count.wide')];
  expect(badges('badge.count')).toHaveLength(3);
  expect(badges('badge.count.wide')).toHaveLength(1);
  const lower = (Math.min(...counts.map(i => i.rect.y)) - foot(rail)) / k;
  expect(lower).toBe((Math.min(...tools.map(t => t.drawn.y)) - foot(rail)) / k);
  expect(Math.min(upper, lower)).toBeGreaterThan(0);
  expect(Math.abs(upper - lower)).toBeLessThanOrEqual(1);
  expect(Math.abs(hudTop - outer)).toBeLessThanOrEqual(1);
  expect(root('reading rail').part).toBe('floor.parchment');
  const measured = rows.map((r, i) => {
    const owner = control('card:' + i), o = p.offers[i], kids = r.children!;
    expect(box(r.box!)).toEqual(owner.drawn);
    expect(owner.hit).toEqual(owner.drawn);
    expect(owner.hit.y).toBe(control('card:0').hit.y);
    if (i) expect(owner.hit.x - right(control('card:' + (i - 1)).hit)).toBeGreaterThanOrEqual(focus * k);
    expect(foot(owner.hit)).toBe(foot(rail));
    const frame = kids.find(e => e.name === 'face')!;
    expect(frame.part).toBe('card.frame.default');
    expect(frame.box![1] + frame.box![3] + r.box![1]).toBe(rail.y / k);
    const keys = kids.map(e => e.text_key);
    expect(keys).toEqual(expect.arrayContaining([o.kindKey, ...o.badges, 'run.card.partner_evo', o.effect.key]));
    expect(kids.filter(e => e.part === 'pips')).toHaveLength(5);
    expect(kids.filter(e => e.part === 'pips').map(e => e.state)).toEqual(['star filled', ...Array(4).fill('diamond empty')]);
    const art = kids.filter(e => e.picture);
    expect(art.map(e => itemOf(e.picture!))).toEqual([o.card.item, ...o.partners]);
    expect(art[0].box!.slice(2)).toEqual([70, 70]);
    expect(kids.find(e => e.name_id === o.card.item)!.size).toBe(15.5);
    const cap = kids.find(e => e.box![1] === 0)!;
    expect(cap.box![1] + r.box![1]).toBeGreaterThanOrEqual(ceiling / k + 2);
    for (const e of kids.filter(e => e !== frame && e !== cap && e.box![1] < frame.box![1] + frame.box![3])) {
      const [x, y, w, h] = e.box!;
      expect(Math.min(x, r.box![2] - x - w, y - frame.box![1], frame.box![1] + frame.box![3] - y - h)).toBeGreaterThanOrEqual(12);
    }
    for (const e of kids.filter(e => e.style)) {
      const item = ink(saidBy(e), owner.drawn);
      expect(item, e.name).toHaveLength(1);
      expect(item[0].sizePx).toBe(sizeAt(e, file) * k);
      expect(item[0].fit ?? 1).toBe(1);
      expect(item[0].clip).toBeUndefined();
      expect(at(p.page, centre(item[0].rect))).toBe(owner);
    }
    const effect = kids.find(e => e.text_key === o.effect.key)!;
    const s = words(o.effect.key, o.effect.vars), item = ink(s, owner.drawn)[0];
    const actual = item.told ?? [item.text], measure = lineMeasure(effect.style, item.weight)!;
    expect(actual).toEqual(linesTold(effect, file, s));
    expect(item.sizePx).toBe(12 * k);
    expect(actual.length * item.sizePx * item.lineHeight).toBeLessThanOrEqual(item.rect.height);
    expect(actual.length).toBeLessThanOrEqual(3);
    expect(linesFallen(effect, file, s)!.length).toBeLessThanOrEqual(3);
    expect(needOf(effect, file)!.height).toBeLessThanOrEqual(effect.box![3]);
    const spans = actual.map((a, j) => Math.max(wordWidth(effect, file, a)!, measure(a, 12, j < actual.length - 1)));
    expect(Math.max(...spans)).toBeLessThanOrEqual(item.rect.width / k);
    expect(inside(item.rect, rail)).toBe(true);
    expect(Math.min(item.rect.x - rail.x, right(rail) - right(item.rect), item.rect.y - rail.y)).toBeGreaterThanOrEqual(8 * k);
    if (o.mount) {
      expect(cap.icon).toBe('icon.horseshoe');
      const gain = ink(words(o.mount.gains.key, o.mount.gains.vars), owner.hit);
      expect(gain).toHaveLength(1);
      expect(gain[0].sizePx).toBe(12 * k);
      expect(gain[0].rect.y - foot(item.rect)).toBeGreaterThanOrEqual(2 * k);
      expect(foot(rail) - foot(gain[0].rect)).toBeGreaterThanOrEqual(8 * k);
    }
    return [r.box, effect.box, actual, spans, linesFallen(effect, file, s), needOf(effect, file)];
  });
  if (!opening) console.info('FITTED', JSON.stringify({ measured, upper, lower, outer, hudTop, title: title.rect,
    lessonBox, rail, tools: tools.map(t => t.hit) }));
}

it('672 saves: earns both upright hands, reads seven targets safely and banks only the two visible lessons', async () => {
  expect(SEED).toBe(20261202);
  const store = new Map<string, string>(), saves = createSaves({ door: memoryDoor(store) });
  expect(await saves.open()).toMatchObject({ status: 'saved', local: 'new' });
  expect(saves.rides()).toBe(0);
  expect(saves.account().first_ride).toEqual([]);
  const look = saves.account().look;
  empty(look);
  const c = createCore({ seed: SEED, window: windowOf('phoneUpright'), handMoment: true, saves });
  const focus = new Focus();
  expect(saves.account().look).toBe(look);
  title(c, focus);
  expect(c.ui().look).toBe(saves.account().look);
  const verify = (keys: string[]) => {
    expect(c.ui().look).toBe(look);
    empty(look); empty(saves.account().look);
    expect(saves.status()).toBe('saved');
    expect(saves.rides()).toBe(1);
    expect(seen(c)).toEqual(keys);
    expect(saves.account().first_ride.filter(k => lessons.includes(k))).toEqual(keys);
  };
  const persist = async (keys: string[]) => {
    expect((await saves.retry()).saved).toBe(true);
    verify(keys);
    expect(store.size).toBeGreaterThan(0);
    // beginRun shallow-copies the profile. keepLessons uses changeAccount's JSON copy.
    if (keys.length) expect(saves.account().look).not.toBe(look);
    console.info('KEPT672', JSON.stringify({ keys, status: saves.status(), rides: saves.rides(), entries: store.size,
      firstRide: saves.account().first_ride, sameAccountLook: saves.account().look === look, sameRunLook: c.ui().look === look }));
  };
  await persist([]);
  const app = host(c, focus);
  earn(c, 1);
  const first = app.refresh();
  expect(first.fitted).toBe(false);
  expect(first.shown).toEqual([FIRST_CARD]);
  expect(first.due?.keys).toEqual(lessons);
  expect(first.offers[0].card.item).toBe('knight_lance');
  expect(first.visible.filter(i => clean((i.told ?? [i.text]).join(' ')) === clean(words(FIRST_CARD)))).toHaveLength(1);
  verify([]);
  app.submit(first);
  verify([]);
  const firstUp = app.press(first, 'card:0');
  verify([]);
  expect(firstUp(0)?.id).toBe('card:0');
  verify([]);
  advance(c, () => !hand(c));
  expect(c.state()!.build.weapons.map(w => w.item)).toContain('knight_lance');
  expect(c.replay()!.inputs.filter(e => e.type === 'pick')).toEqual([{ type: 'pick', position: 0, tick: 640 }]);
  await persist([FIRST_CARD]);
  app.leaveField();
  earn(c, 2, () => {
    const core = c, h = app;
    expect(core.ui().handMoment?.name).not.toBe('rest');
    const early = h.refresh()!;
    expect(early.fitted).toBe(false);
    expect(core.handRest(early.page.controls.find(t => t.id === 'card:0')!)).toBe(false);
    expect(seen(core)).toEqual([FIRST_CARD]);
  });
  verify([FIRST_CARD]);
  expect(hand(c)!.cards.map(x => x.item)).toEqual(['censer', 'iron_bulwark', 'longbow']);
  const offer = diagnostic(c);
  const opening = app.refresh();
  verify([FIRST_CARD]);
  if (!opening.fitted) {
    expect(opening.shown).toEqual([]);
    expect(platesOf(opening.laid.elements)).toHaveLength(0);
    expect(offer.reason).toBe('not settled');
    expect(offer.standing).toBeNull();
  }
  expect(opening.fitted, '672 stock saved second deal must install the proven layout').toBe(true);
  expect(offer.reason).toBeUndefined();
  expect(offer.standing).toBeTypeOf('function');
  inspect(c, opening);
  app.submit(opening);
  const cached = app.stats();
  expect(app.refresh()).toBe(opening);
  expect(app.stats()).toEqual(cached);
  let v = opening;
  const snapshot = () => JSON.stringify([hand(c), c.state()!.charges, c.replay()!.inputs]);
  const before = snapshot();
  const ids = [...v.offers.map((_, i) => 'card:' + i), ...inputs.tools.order.map(id => 'run.card.tool_' + id)];
  expect(ids).toHaveLength(7);
  expect(new Set(ids).size).toBe(7);
  const delay = restData().longPressS;
  for (const [i, id] of ids.entries()) {
    const lift = app.press(v, id);
    c.handRested(delay);
    expect(c.ui().handDetail).not.toBeNull();
    const read = app.refresh()!;
    expect(read.fitted).toBe(true);
    inspect(c, read, opening);
    const owner = read.laid.elements.find(e => e.name === 'inspection')!;
    const [x, y, width, height] = owner.box!;
    const surface = blockRect(c.layout(), { x, y, width, height });
    const labels = owner.children!.map(saidBy);
    for (const s of labels) expect(read.visible.some(t => inside(t.rect, surface)
      && clean((t.told ?? [t.text]).join(' ')) === clean(s) && !t.clip && (t.fit ?? 1) === 1)).toBe(true);
    if (i < v.offers.length) {
      const o = v.offers[i];
      expect(owner.children![0].name_id).toBe(o.card.item);
      for (const e of [o.rankWord!, o.element!, o.partner!, ...(o.mount ? [o.mount.name, o.mount.stageWord, o.mount.benefit] : [])])
        expect(labels).toContain(words(e.key, e.vars));
    } else expect(labels).toContain(words('run.card.help_' + inputs.tools.order[i - v.offers.length]));
    if (id === 'card:2') expect(labels.map(clean)).toEqual(['Longbow', 'New', 'Frost', 'Stage 1 of 3',
      'Frost Breath', 'Evolves with Fletching', 'Now and then your mount breathes a short cold cone that Chills.']);
    for (const s of labels) expect(read.visible.filter(t => inside(t.rect, surface)
      && clean((t.told ?? [t.text]).join(' ')) === clean(s))).toHaveLength(1);
    console.info('READ672', id, JSON.stringify(labels));
    app.submit(read);
    expect(snapshot()).toBe(before);
    verify([FIRST_CARD]);
    expect(lift(delay)).toBeNull();
    expect(snapshot()).toBe(before);
    expect(c.ui().handDetail).toBeNull();
    v = app.refresh()!;
    inspect(c, v, opening);
    app.submit(v);
    const other = v.page.controls.find(t => t.id === ids[(i + 1) % ids.length])!;
    expect(app.press(v, id)(0, centre(other.hit))).toBeNull();
    expect(snapshot()).toBe(before);
    expect(app.press(v, id)(0, null)).toBeNull();
    verify([FIRST_CARD]);
    expect(snapshot()).toBe(before);
    expect(seen(c)).toEqual([FIRST_CARD]);
  }
  const up = app.press(v, 'card:2')(0)!;
  expect(up.id).toBe('card:2');
  verify([FIRST_CARD]);
  advance(c, () => !hand(c));
  expect(seen(c)).toEqual(lessons);
  expect(c.state()!.build.weapons.map(w => w.item)).toContain('longbow');
  const picks = c.replay()!.inputs.filter(e => e.type === 'pick');
  expect(picks).toMatchObject([{ position: 0 }, { position: 2 }]);
  expect(picks.map(p => p.tick)).toEqual([640, 848]);
  await persist(lessons);
  const reopened = createSaves({ door: memoryDoor(new Map(store)) });
  expect(await reopened.open()).toMatchObject({ status: 'saved', local: 'loaded' });
  expect(reopened.account().first_ride.filter(k => lessons.includes(k))).toEqual(lessons);
  empty(reopened.account().look);
  console.info('CLOSE672', JSON.stringify([seen(c), picks, reopened.account().first_ride]));
  expect(opening.frame!.current(opening.source, opening.page)).toBe(false);
});

import { clerestoryLook } from '../../src/ui/lay-clerestory';

it('672 exclusions: never admit cosmetics, hidden keys, inherited looks or unreadable records', () => {
  let reads = 0;
  const getter = () => { reads++; throw new Error('A look accessor ran'); };
  const worn = { 'Card Frames': 'card_frame_antler_bone' };
  const hidden = Object.defineProperty({}, 'Card Frames', { value: 'card_frame_default' });
  const inherited = Object.create(Object.defineProperty({}, 'Card Frames', { get: getter }));
  const revoked = Proxy.revocable({}, {});
  revoked.revoke();
  for (const look of [
    worn, { 'Card Frames': 'card_frame_default' }, { unknown: '' }, { extra: undefined },
    { [Symbol('cosmetic')]: false }, hidden, Object.defineProperty({}, 'other', { get: getter }),
    Object.create(null), Object.create({}), inherited, new (class {})(), new Map(), new Date(0),
    [], null, false, 0, '', 'unknown', true, () => ({}), revoked.proxy,
    new Proxy({}, { ownKeys() { throw new Error('Unavailable keys'); } }),
    new Proxy({}, { getPrototypeOf() { throw new Error('Unavailable prototype'); } }),
  ]) expect(clerestoryLook({ look })).toBe(false);
  expect(clerestoryLook(Object.create({ look: {} }))).toBe(false);
  expect(clerestoryLook(Object.defineProperty({}, 'look', { get: getter }))).toBe(false);
  expect(clerestoryLook(Object.create(Object.defineProperty({}, 'look', { get: getter })))).toBe(false);
  expect(clerestoryLook(new Proxy({}, { getOwnPropertyDescriptor() { throw new Error('Unavailable slot'); } }))).toBe(false);
  expect(reads).toBe(0);
});

import { layoutWindow, pinnedRect } from '../../src/ui/window-rule';
import { itemAddress } from '../../src/ui/item-art';

function inspectDevice(c: Core, p: Picture, opening?: Picture) {
  const lay = c.layout(), k = lay.pxPerUnit, file = p.laid, items = p.visible;
  const rows = handCards(file.elements);
  const cap = styles.focus_ring;
  const focus = cap.offset + cap.dark_w + cap.gold_w + inputs.rule.rows_clear_pt;
  const control = (id: string) => p.page.controls.find(t => t.id === id)!;
  const box = (v: number[]) => blockRect(lay, { x: v[0], y: v[1], width: v[2], height: v[3] });
  const root = (name: string) => file.elements.find(e => e.name === name)!;
  const ink = (s: string, r?: Rect) => items.filter(i => (!r || inside(i.rect, r))
    && clean((i.told ?? [i.text]).join(' ')) === clean(s));
  expect(ink(words(FIRST_CARD))).toHaveLength(0);
  expect(ink(words(CARD_TOOLS))).toHaveLength(1);
  expect(ink(words('run.card.title'))).toHaveLength(1);
  expect(ink(words('run.card.hint_read_all'))).toHaveLength(0);
  expect(p.shown).toEqual([CARD_TOOLS]);
  expect(p.due?.keys).toEqual(p.shown);
  expect(seen(c)).toEqual([FIRST_CARD]);
  expect(p.offers.map(o => o.card.item)).toEqual(['censer', 'iron_bulwark', 'longbow']);
  expect(rows).toHaveLength(3);
  if (opening) expect(geometry(p)).toEqual(geometry(opening));
  const groups = p.page.controls.filter(a => a.id.startsWith('card:') || a.id.startsWith('run.card.tool_'));
  expect(groups).toHaveLength(7);
  const lesson = platesOf(file.elements);
  expect(lesson).toHaveLength(1);
  const lessonBox = box(lesson[0].plate.box!);
  expect(lesson[0].lines[0].depth).toContain('carried hand lesson/');
  const label = ink(words(CARD_TOOLS), lessonBox);
  expect(label).toHaveLength(1);
  expect(label[0].sizePx).toBe(16 * k);
  expect(label[0].told).toHaveLength(2);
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
  expect(file.elements.filter(e => e.kind === 'tool')).toEqual(p.original.elements.filter(e => e.kind === 'tool'));
  const parts = (part: string) => p.page.items.filter(i => i.kind === 'rect' && i.piece?.part === part && i.alpha > 0);
  const slots = file.elements.filter(e => /^(weapon|relic) slot [1-6]$/.test(e.name));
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
  }
  const title = ink(words('run.card.title'))[0];
  expect(title.sizePx).toBe(47 * k);
  expect(title.rect.width).toBeLessThanOrEqual(inputs.heading.plate_max_pt * k);
  expect(title.rect.y).toBeGreaterThanOrEqual(ceiling + 2 * k);
  expect(title.fit ?? 1).toBe(1);
  expect(file.elements.some(e => e.name === 'hint shade')).toBe(false);
  const teaching = label[0], caps = capsOf(teaching.sizePx, teaching.weight)!;
  expect(teaching.valign).toBe('middle');
  const pitch = teaching.sizePx * Math.max(1, teaching.lineHeight);
  const first = { ...teaching.rect, y: teaching.rect.y + (teaching.rect.height - teaching.told!.length * pitch) / 2,
    height: pitch };
  const base = lineBase({ ...teaching, rect: first }, 1)!;
  expect(base).not.toBeNull();
  expect(caps).toBeGreaterThan(0);
  expect(foot(lessonBox) + focus * k).toBeLessThanOrEqual(Math.min(...groups.map(t => t.drawn.y)));
  const extent = [...under.map(i => i.rect), ...tools.flatMap(t => [t.hit, t.drawn, ...t.over.filter(i => i.alpha > 0).map(i => i.rect)])];
  const outer = lay.heightPx - Math.max(...extent.map(foot));
  expect(outer).toBeGreaterThan(0);
  expect(outer).toBe(Math.max(hudTop, lay.insetsPx.bottom + inputs.rule.inset_plus_pt * k));
  const upper = (base - caps - (teaching.lift ?? 0) - foot(box(root('head pill').box!))) / k;
  const rail = box(root('reading rail').box!);
  const lower = (Math.min(...counts.map(t => t.rect.y)) - foot(rail)) / k;
  expect(Math.min(upper, lower)).toBeGreaterThan(0);
  expect(Math.abs(upper - lower)).toBeLessThanOrEqual(inputs.rule.within_pt);
  expect(outer).toBe(48);
  expect(root('reading rail').part).toBe('floor.parchment');
  const measured = rows.map((r, i) => {
    const owner = control('card:' + i), o = p.offers[i], kids = r.children!;
    expect(box(r.box!)).toEqual(owner.drawn);
    expect(owner.hit).toEqual(owner.drawn);
    expect(owner.hit.y).toBe(control('card:0').hit.y);
    if (i) expect(owner.hit.x - right(control('card:' + (i - 1)).hit)).toBeGreaterThanOrEqual(focus * k);
    expect(foot(owner.hit)).toBe(foot(rail));
    const frame = kids.find(e => e.name === 'face')!;
    expect(frame.part).toBe('card.frame.default');
    expect(owner.drawn.y + (frame.box![1] + frame.box![3]) * k).toBe(rail.y);
    const keys = kids.map(e => e.text_key);
    expect(keys).toEqual(expect.arrayContaining([o.kindKey, ...o.badges, 'run.card.partner_evo', o.effect.key]));
    expect(kids.filter(e => e.part === 'pips')).toHaveLength(5);
    expect(kids.filter(e => e.part === 'pips').map(e => e.state)).toEqual(['star filled', ...Array(4).fill('diamond empty')]);
    const art = kids.filter(e => e.picture);
    expect(art.map(e => itemOf(e.picture!))).toEqual([o.card.item, ...o.partners]);
    expect(art[0].box!.slice(2)).toEqual([70, 70]);
    expect(kids.find(e => e.name_id === o.card.item)!.size).toBe(15.5);
    const cap = kids.find(e => e.box![1] === 0)!;
    expect(owner.drawn.y + cap.box![1] * k).toBeGreaterThanOrEqual(ceiling + 2 * k);
    for (const e of kids.filter(e => e !== frame && e !== cap && e.box![1] < frame.box![1] + frame.box![3])) {
      const [x, y, w, h] = e.box!;
      expect(Math.min(x, r.box![2] - x - w, y - frame.box![1], frame.box![1] + frame.box![3] - y - h)).toBeGreaterThanOrEqual(12);
    }
    for (const e of kids.filter(e => e.style)) {
      const item = ink(saidBy(e), owner.drawn);
      expect(item, e.name).toHaveLength(1);
      expect(item[0].sizePx).toBe(sizeAt(e, file) * k);
      expect(item[0].fit ?? 1).toBe(1);
      expect(item[0].clip).toBeUndefined();
      expect(at(p.page, centre(item[0].rect))).toBe(owner);
    }
    const effect = kids.find(e => e.text_key === o.effect.key)!;
    const s = words(o.effect.key, o.effect.vars), item = ink(s, owner.drawn)[0];
    const actual = item.told ?? [item.text], measure = lineMeasure(effect.style, item.weight)!;
    expect(clean(actual.join(' '))).toBe(clean(s));
    expect(item.fade ?? item.ends).toBeUndefined();
    expect(actual).toEqual(linesTold(effect, file, s));
    expect(item.sizePx).toBe(12 * k);
    expect(actual.length * item.sizePx * item.lineHeight).toBeLessThanOrEqual(item.rect.height);
    expect(actual.length).toBeLessThanOrEqual(3);
    expect(linesFallen(effect, file, s)!.length).toBeLessThanOrEqual(3);
    expect(needOf(effect, file)!.height).toBeLessThanOrEqual(effect.box![3]);
    const spans = actual.map((a, j) => Math.max(wordWidth(effect, file, a)!, measure(a, 12, j < actual.length - 1)));
    expect(Math.max(...spans)).toBeLessThanOrEqual(item.rect.width / k);
    expect(inside(item.rect, rail)).toBe(true);
    expect(Math.min(item.rect.x - rail.x, right(rail) - right(item.rect), item.rect.y - rail.y)).toBeGreaterThanOrEqual(8 * k);
    if (o.mount) {
      expect(cap.icon).toBe('icon.horseshoe');
      const gain = ink(words(o.mount.gains.key, o.mount.gains.vars), owner.hit);
      expect(gain).toHaveLength(1);
      expect(gain[0].sizePx).toBe(12 * k);
      expect(gain[0].rect.y - foot(item.rect)).toBeGreaterThanOrEqual(2 * k);
      expect(foot(rail) - foot(gain[0].rect)).toBeGreaterThanOrEqual(8 * k);
    }
    return [r.box, effect.box, actual, spans, linesFallen(effect, file, s), needOf(effect, file)];
  });
  if (!opening) console.info('DEVICE692', JSON.stringify({ measured, upper, lower, outer, hudTop, title: title.rect,
    lessonBox, rail, tools: tools.map(t => t.hit) }));
}

// Exercise a separate caller on this same earned, still-unspent offer.
// A carried picture never becomes fitted; a fitted press cannot migrate to fallback.
function continuity(c: Core, opening: Picture) {
  const toolMap = (page: Composed) => page.controls.filter(t => t.id.startsWith('run.card.tool_'))
    .map(t => [t.id, t.enabled, t.unseen, t.hit, t.drawn]);
  const expected = toolMap(opening.page);
  const taps = new TapWatch();
  const state: ReturnType<Parameters<typeof clerestoryRoute>[1]> = {
    page: null, frame: null, stale: false, onHand: false, key: '', mixed: false, fingerLast: true,
    lastDevice: 'pointer', rest: null, taps
  };
  const route = clerestoryRoute(c, () => state);
  const plan = () => {
    const r = bind(c);
    const option = route.plan({ ...r, ready: true, lackingKey: null, kitHolds(page) {
      expect(COMMITTED_FAULTS).toEqual([]);
      return page.items.every(i => i.kind !== 'rect' || !i.piece?.part.startsWith('plate.lesson') ||
        (!!rowOf(COMMITTED, i.piece) && resolvePiece(COMMITTED, i.piece, i.rect).kind !== 'stand_in'));
    } });
    if (option?.kind === 'wait') { state.stale = true; return 'wait'; }
    if (option?.kind === 'reuse') return 'reuse';
    const install = option?.kind === 'install' ? option : null;
    const laid = install?.laid ?? r.ordinary;
    const key = install?.key ?? r.keyOf(laid);
    const seal = install ? null : c.prepareHand(r.room.file, laid);
    const page = install?.next ?? r.composePage(laid);
    const frame = install?.receipt ?? seal?.(page) ?? null;
    Object.assign(state, { key, page, frame, stale: false, onHand: true });
    route.installed(page);
    expect(toolMap(page)).toEqual(expected);
    return option ? 'fit' : 'ordinary';
  };
  expect(plan()).toBe('fit');
  const page = state.page!, frame = state.frame!;
  frame.submit(page, { visible: () => !state.stale && state.page === page, render: p => p });
  const hit = page.controls.find(t => t.id === expected[0][0])!;
  const point = centre(hit.hit), pointer = 31;
  const event = { pointerId: pointer, pointerType: 'touch', isPrimary: true };
  const allow = route.down(event, point)?.(hit);
  expect(allow).toBeTypeOf('function');
  expect(c.handRest(hit)).toBe(true);
  const held = { id: hit.id, enabled: hit.enabled, pointer, allow: allow! };
  state.rest = held;
  taps.begin({ pointer, id: hit.id, screen: c.screen().id + '/' + c.screen().moment, ...point, along: 0.5 });
  state.mixed = true;
  expect(plan()).toBe('wait');
  expect(state.page).toBe(page);
  expect(toolMap(page)).toEqual(expected);
  state.rest = null;
  expect(allow!(event, hit)).toBe(false);
  expect(releaseHand(c, taps, held, pointer, true, 0, () => allow!(event, hit) ? hit : null, point)).toBeNull();
  expect(plan()).toBe('ordinary');
  state.mixed = false;
  expect(plan()).toBe('ordinary');
  const carried = state.page!;
  const target = carried.controls.find(t => t.id === hit.id)!;
  expect(route.down(event, point)?.(target)).toBeUndefined();
  expect(c.handRest(target)).toBe(true);
  state.rest = { id: target.id, enabled: target.enabled, pointer };
  taps.begin({ pointer, id: target.id, screen: c.screen().id + '/' + c.screen().moment, ...point, along: 0.5 });
  expect(plan()).toBe('ordinary');
  const pending = state.rest;
  state.rest = null;
  expect(releaseHand(c, taps, pending, pointer, false, 0, () => null, null)).toBeNull();
  expect(plan()).toBe('ordinary');
}

it('692 zero insets: earns both upright hands, reads seven targets safely and banks only the two visible lessons', async () => {
  expect(SEED).toBe(20261202);
  const store = new Map<string, string>(), saves = createSaves({ door: memoryDoor(store) });
  expect(await saves.open()).toMatchObject({ status: 'saved', local: 'new' });
  expect(saves.rides()).toBe(0);
  expect(saves.account().first_ride).toEqual([]);
  const look = saves.account().look;
  empty(look);
  const c = createCore({ seed: SEED, window: { name: null, width: 393 * 3, height: 852 * 3,
    deviceScale: 3, touch: true, insets: { top: 0, right: 0, bottom: 0, left: 0 } }, handMoment: true, saves });
  expect(c.window().name).toBeNull();
  expect(c.layout()).toEqual(layoutWindow(c.window()));
  expect(c.layout().safe).toEqual({ x: 48, y: 48, width: 1083, height: 2460 });
  expect(c.layout().block).toEqual({ x: 48, y: 141, width: 1083, height: 2274 });
  const focus = new Focus();
  expect(saves.account().look).toBe(look);
  title(c, focus);
  expect(c.ui().look).toBe(saves.account().look);
  const verify = (keys: string[]) => {
    expect(c.ui().look).toBe(look);
    empty(look); empty(saves.account().look);
    expect(saves.status()).toBe('saved');
    expect(saves.rides()).toBe(1);
    expect(seen(c)).toEqual(keys);
    expect(saves.account().first_ride.filter(k => lessons.includes(k))).toEqual(keys);
  };
  const persist = async (keys: string[]) => {
    expect((await saves.retry()).saved).toBe(true);
    verify(keys);
    expect(store.size).toBeGreaterThan(0);
    // beginRun shallow-copies the profile. keepLessons uses changeAccount's JSON copy.
    if (keys.length) expect(saves.account().look).not.toBe(look);
    console.info('KEPT692', JSON.stringify({ keys, status: saves.status(), rides: saves.rides(), entries: store.size,
      firstRide: saves.account().first_ride, sameAccountLook: saves.account().look === look, sameRunLook: c.ui().look === look }));
  };
  await persist([]);
  const app = host(c, focus);
  earn(c, 1);
  const first = app.refresh();
  expect(first.fitted).toBe(false);
  expect(first.shown).toEqual([FIRST_CARD]);
  expect(first.due?.keys).toEqual(lessons);
  expect(first.offers[0].card.item).toBe('knight_lance');
  expect(first.visible.filter(i => clean((i.told ?? [i.text]).join(' ')) === clean(words(FIRST_CARD)))).toHaveLength(1);
  verify([]);
  app.submit(first);
  verify([]);
  const firstUp = app.press(first, 'card:0');
  verify([]);
  expect(firstUp(0)?.id).toBe('card:0');
  verify([]);
  advance(c, () => !hand(c));
  expect(c.state()!.build.weapons.map(w => w.item)).toContain('knight_lance');
  expect(c.replay()!.inputs.filter(e => e.type === 'pick')).toEqual([{ type: 'pick', position: 0, tick: 640 }]);
  await persist([FIRST_CARD]);
  app.leaveField();
  earn(c, 2, () => {
    const core = c, h = app;
    expect(core.ui().handMoment?.name).not.toBe('rest');
    const early = h.refresh()!;
    expect(early.fitted).toBe(false);
    expect(core.handRest(early.page.controls.find(t => t.id === 'card:0')!)).toBe(false);
    expect(seen(core)).toEqual([FIRST_CARD]);
  });
  verify([FIRST_CARD]);
  expect(hand(c)!.cards.map(x => x.item)).toEqual(['censer', 'iron_bulwark', 'longbow']);
  const r = bind(c);
  expect(firstHandLesson(r.state, r.facts)?.keys).toEqual([CARD_TOOLS]);
  const diagnosticOnly = clerestory(r.original, { ...r, core: c, previous: null, contact: null });
  const opening = app.refresh();
  verify([FIRST_CARD]);
  console.info('GATE692', JSON.stringify({ window: c.window(), layout: c.layout(), gate: r.state.run.gateTick,
    reason: diagnosticOnly.reason ?? null, standing: !!diagnosticOnly.standing, fitted: opening.fitted, shown: opening.shown }));
  expect(opening.fitted, '692 real zero-inset second deal must install the proven layout').toBe(true);
  inspectDevice(c, opening);
  const untouched = JSON.stringify([hand(c), c.state()!.charges, c.replay()!.inputs]);
  continuity(c, opening);
  expect(JSON.stringify([hand(c), c.state()!.charges, c.replay()!.inputs])).toBe(untouched);
  verify([FIRST_CARD]);
  app.submit(opening);
  const cached = app.stats();
  expect(app.refresh()).toBe(opening);
  expect(app.stats()).toEqual(cached);
  let v = opening;
  const snapshot = () => JSON.stringify([hand(c), c.state()!.charges, c.replay()!.inputs]);
  const before = snapshot();
  const ids = [...v.offers.map((_, i) => 'card:' + i), ...inputs.tools.order.map(id => 'run.card.tool_' + id)];
  expect(ids).toHaveLength(7);
  expect(new Set(ids).size).toBe(7);
  const delay = restData().longPressS;
  for (const [i, id] of ids.entries()) {
    const lift = app.press(v, id);
    c.handRested(delay);
    expect(c.ui().handDetail).not.toBeNull();
    const read = app.refresh()!;
    expect(read.fitted).toBe(true);
    inspectDevice(c, read, opening);
    const owner = read.laid.elements.find(e => e.name === 'inspection')!;
    const [x, y, width, height] = owner.box!;
    const surface = blockRect(c.layout(), { x, y, width, height });
    const labels = owner.children!.map(saidBy);
    for (const s of labels) expect(read.visible.some(t => inside(t.rect, surface)
      && clean((t.told ?? [t.text]).join(' ')) === clean(s) && !t.clip && (t.fit ?? 1) === 1)).toBe(true);
    if (i < v.offers.length) {
      const o = v.offers[i];
      expect(owner.children![0].name_id).toBe(o.card.item);
      for (const e of [o.rankWord!, o.element!, o.partner!, ...(o.mount ? [o.mount.name, o.mount.stageWord, o.mount.benefit] : [])])
        expect(labels).toContain(words(e.key, e.vars));
    } else expect(labels).toContain(words('run.card.help_' + inputs.tools.order[i - v.offers.length]));
    if (id === 'card:2') expect(labels.map(clean)).toEqual(['Longbow', 'New', 'Frost', 'Stage 1 of 3',
      'Frost Breath', 'Evolves with Fletching', 'Now and then your mount breathes a short cold cone that Chills.']);
    for (const s of labels) expect(read.visible.filter(t => inside(t.rect, surface)
      && clean((t.told ?? [t.text]).join(' ')) === clean(s))).toHaveLength(1);
    console.info('READ692', id, JSON.stringify(labels));
    app.submit(read);
    expect(snapshot()).toBe(before);
    verify([FIRST_CARD]);
    expect(lift(delay)).toBeNull();
    expect(snapshot()).toBe(before);
    expect(c.ui().handDetail).toBeNull();
    v = app.refresh()!;
    inspectDevice(c, v, opening);
    app.submit(v);
    const other = v.page.controls.find(t => t.id === ids[(i + 1) % ids.length])!;
    expect(app.press(v, id)(0, centre(other.hit))).toBeNull();
    expect(snapshot()).toBe(before);
    expect(app.press(v, id)(0, null)).toBeNull();
    verify([FIRST_CARD]);
    expect(snapshot()).toBe(before);
    expect(seen(c)).toEqual([FIRST_CARD]);
  }
  const up = app.press(v, 'card:2')(0)!;
  expect(up.id).toBe('card:2');
  verify([FIRST_CARD]);
  c.step();
  expect(opening.frame!.current(opening.source, opening.page)).toBe(false);
  if (hand(c) && c.screen().id === HAND_STANDARD.id) {
    expect(c.ui().handMoment?.name).not.toBe('rest');
    expect(c.handRest(v.page.controls.find(t => t.id === up.id)!)).toBe(false);
  }
  advance(c, () => !hand(c));
  expect(seen(c)).toEqual(lessons);
  expect(c.state()!.build.weapons.map(w => w.item)).toContain('longbow');
  const picks = c.replay()!.inputs.filter(e => e.type === 'pick');
  expect(picks).toMatchObject([{ position: 0 }, { position: 2 }]);
  expect(picks.map(p => p.tick)).toEqual([640, 848]);
  await persist(lessons);
  const reopened = createSaves({ door: memoryDoor(new Map(store)) });
  expect(await reopened.open()).toMatchObject({ status: 'saved', local: 'loaded' });
  expect(reopened.account().first_ride.filter(k => lessons.includes(k))).toEqual(lessons);
  empty(reopened.account().look);
  console.info('CLOSE692', JSON.stringify([seen(c), picks, reopened.account().first_ride]));
  expect(opening.frame!.current(opening.source, opening.page)).toBe(false);
});
