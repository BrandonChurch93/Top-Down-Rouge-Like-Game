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
import { capsOf, lineBase, deepTail, wordInk, hangOf, inkRow, inkColumn } from '../../src/ui/strip-words';
import { linesTold, linesFallen } from '../../src/ui/line-break';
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

import { lineMeasure, saidBy, widths, wordWidth } from '../../src/ui/own-words';
import { sizeAt } from '../../src/ui/text-size';
import { blockRect, type Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, SEED } from '../app/helpers';

import { layoutWindow, pinnedRect } from '../../src/ui/window-rule';
import { itemAddress } from '../../src/ui/item-art';
import { kitInset } from '../../src/ui/sheet-inset';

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
        const opening = tap.id === 'card:2' && c.ui().handOpen === 0;
        expect(c.act(tap.id, tap.along)).toBe(opening ? 'screen' : 'input');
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
  console.info('TITLE125', hit.id, down.type, up.type, JSON.stringify(point));
}

function empty(look: unknown) {
  expect(typeof look).toBe('object');
  expect(Object.getPrototypeOf(look)).toBe(Object.prototype);
  expect(Reflect.ownKeys(look as object)).toEqual([]);
  expect(Object.getOwnPropertyDescriptors(look)).toStrictEqual({});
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
  expect(ink(words(FIRST_CARD))).toHaveLength(0);
  expect(ink(words(CARD_TOOLS))).toHaveLength(1);
  expect(ink(words('run.card.title'))).toHaveLength(1);
  expect(ink(words('run.card.hint_read_all'))).toHaveLength(0);
  expect(p.shown).toEqual([CARD_TOOLS]);
  expect(p.due?.keys).toEqual(p.shown);
  expect(seen(c)).toEqual([FIRST_CARD]);
  expect(p.offers.map(o => o.card.item)).toEqual(['censer', 'iron_bulwark', 'longbow']);
  expect(rows).toHaveLength(3);
  expect(geometry(p)).toEqual(stable);
  const groups = p.page.controls.filter(a => a.id.startsWith('card:') || a.id.startsWith('run.card.tool_'));
  expect(groups).toHaveLength(7);
  const lesson = platesOf(file.elements);
  expect(lesson).toHaveLength(1);
  const lessonBox = box(lesson[0].plate.box!);
  expect(lesson[0].lines[0].depth).toContain('carried hand lesson/');
  const label = ink(words(CARD_TOOLS), lessonBox);
  expect(label).toHaveLength(1);
  expect(label[0].sizePx).toBe(20 * k);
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
  expect(foot(lessonBox) - first - advance - deepTail(note.sizePx, note.weight)!).toBeGreaterThanOrEqual(inset);
  const measure = lineMeasure(lesson[0].lines[0].style, note.weight)!;
  for (const line of note.told!) expect(measure(line, 20) * k).toBeLessThanOrEqual(note.rect.width);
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

// The rail is a single painted surface. Its entry groups are not visible separators.
// Read back just the final page; use authored cells for type and wrap metrics, never for ownership order.
function association(c: Core, p: Picture, rail: Rect) {
  const k = c.layout().pxPerUnit, inset = kitInset({}, p.laid) * k, clear = inputs.rule.rows_clear_pt * k;
  const entries = p.laid.elements.filter(e => e.role === 'read' && e.name.startsWith('entry '));
  expect(entries).toHaveLength(3);
  const cells = p.page.items.filter(text).filter(i => near(i.rect, rail));
  expect(cells).toHaveLength(7);
  const floor = p.page.items.find(i => i.kind === 'rect' && i.piece?.part === 'floor.parchment'
    && i.alpha > 0 && inside(rail, i.rect) && inside(i.rect, rail))!;
  expect(floor.alpha).toBe(1);
  expect(floor.clip).toBeUndefined();
  const used = new Set<typeof cells[number]>();
  const read = (literal: string, style: 'ink_name' | 'ink_text') => {
    const hits = cells.filter(i => clean(i.text) === clean(literal));
    expect(hits, literal).toHaveLength(1);
    const t = hits[0], r = t.rect;
    expect(used.has(t)).toBe(false);
    used.add(t);
    const matches = entries.flatMap(e => e.children ?? []).filter(e => clean(saidBy(e)) === clean(literal));
    expect(matches).toHaveLength(1);
    const el = matches[0];
    expect(el.style).toBe(style);
    expect([t.sizePx, t.weight, t.treatment, t.alpha, t.color.alpha, t.color.color, t.fit ?? 1])
      .toEqual([17.5 * k, styles.styles[style].weight, 'ink', 1, 1, Number.parseInt(styles.treatments.ink.color.slice(1), 16), 1]);
    expect([t.clip, t.fade, t.ends, t.turn, t.icon].every(v => v === undefined)).toBe(true);
    expect(p.page.items.indexOf(t)).toBeGreaterThan(p.page.items.indexOf(floor));
    expect(p.page.items.slice(p.page.items.indexOf(t) + 1).some(i => i.alpha > 0 && near(i.rect, r))).toBe(false);
    expect(Math.min(r.x - rail.x, right(rail) - right(r), foot(rail) - foot(r))).toBeGreaterThanOrEqual(inset);
    expect(r.y - rail.y).toBeGreaterThanOrEqual(24 * k + clear);
    const lines = t.told ?? [t.text], pitch = t.sizePx * Math.max(1, t.lineHeight);
    expect(clean(lines.join(' '))).toBe(clean(literal));
    expect(lines).toEqual(linesTold(el, p.laid, literal) ?? [literal]);
    const fallen = linesFallen(el, p.laid, literal) ?? [literal];
    const measure = lineMeasure(style, t.weight)!;
    for (const wrap of [lines, fallen]) {
      expect(clean(wrap.join(' '))).toBe(clean(literal));
      expect(wrap.length).toBeLessThanOrEqual(t.lines);
      expect(wrap.length * pitch).toBeLessThanOrEqual(r.height);
      wrap.forEach((s, j) => {
        expect(wordWidth(el, p.laid, s)! * k).toBeLessThanOrEqual(r.width);
        expect(measure(s, t.sizePx / k, j + 1 < wrap.length) * k).toBeLessThanOrEqual(r.width);
      });
    }
    const cap = capsOf(t.sizePx, t.weight)!;
    const top = r.y + (r.height - lines.length * pitch) * (t.valign === 'top' ? 0 : t.valign === 'bottom' ? 1 : 0.5);
    const centred = lines.length === 1 && (t.caps || t.ink);
    const first = centred ? inkRow(r, cap, 0, 1) : lineBase({ ...t, rect: { ...r, y: top, height: pitch } }, 1)!;
    expect(Number.isFinite(first) && cap > 0).toBe(true);
    const rows = lines.map((s, j) => {
      const base = Math.round(first + pitch * j) - (t.lift ?? 0);
      const advance = wordWidth(el, p.laid, s)! * k, face = wordInk(s, t.sizePx, t.weight)!;
      const at = centred && t.align === 'center' ? inkColumn(r, face, advance, 1)
        : Math.round(r.x + (r.width - advance) * (t.align === 'left' ? 0 : t.align === 'right' ? 1 : 0.5));
      const tail = hangOf(s, t.sizePx, t.weight) ?? 0;
      const ink = { x: at + face.left, y: base - cap, width: advance - face.left - face.right, height: cap + tail };
      expect(inside(ink, rail)).toBe(true);
      expect(Math.min(ink.x - rail.x, right(rail) - right(ink), foot(rail) - foot(ink))).toBeGreaterThanOrEqual(inset);
      return { s, advance, base, ink };
    });
    return { literal, r, rows, fallen };
  };
  const groups = p.offers.map(o => ({
    owner: read(nameOf(o.card.item!), 'ink_name'),
    effect: read(words(o.effect.key, o.effect.vars), 'ink_text'),
    gain: o.mount ? read(words(o.mount.gains.key, o.mount.gains.vars), 'ink_text') : null,
  }));
  expect(used.size).toBe(cells.length);
  expect(groups.map(g => Boolean(g.gain))).toEqual([false, false, true]);
  const all = groups.flatMap(g => [g.owner, g.effect, ...(g.gain ? [g.gain] : [])]);
  const lines = all.flatMap(w => w.rows);
  for (const l of lines) expect(lines.some(o => o !== l && near(l.ink, o.ink))).toBe(false);
  const issues: string[] = [];
  let lastBox = rail.y, lastInk = rail.y;
  for (const { owner, effect, gain } of groups) {
    const a = owner.rows[0], b = effect.rows[0], pair = [...owner.rows, ...effect.rows];
    const check = (ok: boolean, why: string) => { if (!ok) issues.push(owner.literal + ': ' + why); };
    check(Math.min(owner.r.y, effect.r.y) >= lastBox + clear && Math.min(a.ink.y, b.ink.y) >= lastInk + clear,
      'not a distinct following band');
    check(Math.abs(a.base - b.base) <= 1 && right(owner.r) + clear <= effect.r.x
      && right(a.ink) + clear <= b.ink.x, 'name must lead its own effect on the same first line');
    check(Math.max(...owner.rows.map(l => right(l.ink))) + clear <= Math.min(...effect.rows.map(l => l.ink.x)),
      'owner and continuation columns cross');
    lastBox = Math.max(foot(owner.r), foot(effect.r));
    lastInk = Math.max(...pair.map(l => foot(l.ink)));
    if (gain) {
      check(gain.r.y >= lastBox + clear && gain.rows[0].ink.y > lastInk
        && gain.rows[0].base - effect.rows.at(-1)!.base <= effect.r.height,
        'gain must follow the attack as a contiguous final line');
      check(gain.r.x >= effect.r.x && right(gain.r) <= right(effect.r), 'gain belongs in the effect column');
      lastBox = foot(gain.r);
      lastInk = Math.max(...gain.rows.map(l => foot(l.ink)));
    }
  }
  return { rail, groups, issues };
}

it('125% earned hand: each name leads its own effect and the mount gain follows the Longbow attack', async () => {
  expect(SEED).toBe(20261202);
  const store = new Map<string, string>(), saves = createSaves({ door: memoryDoor(store) });
  expect(await saves.open()).toMatchObject({ status: 'saved', local: 'new' });
  expect(saves.rides()).toBe(0);
  expect(saves.account().first_ride).toEqual([]);
  empty(saves.account().look);
  const c = createCore({ seed: SEED, window: { name: null, width: 393 * 3, height: 852 * 3,
    deviceScale: 3, touch: true, insets: { top: 0, right: 0, bottom: 0, left: 0 } }, handMoment: true, saves });
  c.setTextSize(pct);
  const look = saves.account().look;
  empty(look);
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
    console.info('KEPT125', JSON.stringify({ keys, status: saves.status(), rides: saves.rides(), entries: store.size,
      firstRide: saves.account().first_ride, sameAccountLook: saves.account().look === look, sameRunLook: c.ui().look === look }));
  };
  await persist([]);
  const app = host(c, focus);
  earn(c, 1);
  const first = app.refresh();
  console.info('LANCE125', JSON.stringify({ open: c.ui().handOpen, shown: first.shown, due: first.due,
    plates: platesOf(first.laid.elements).map(x => x.plate.box) }));
  expect(c.ui().handOpen).toBe(0);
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
  const opening = app.refresh();
  console.info('GATE125', JSON.stringify({ window: c.window(), layout: c.layout(), gate: r.state.run.gateTick,
    pct: c.store.textSizePct(), due: opening.due, fitted: opening.fitted, open: c.ui().handOpen,
    firstRide: saves.account().first_ride, shown: opening.shown, charges: c.state()!.charges,
    controls: opening.page.controls.map(t => [t.id, t.hit, t.drawn, t.enabled, t.unseen]),
    plates: platesOf(opening.laid.elements).map(x => x.plate.box),
    ink: opening.visible.map(i => [i.told ?? i.text, i.rect, i.sizePx]),
    pieces: opening.page.items.flatMap(i => i.kind === 'rect' && i.piece && i.alpha > 0
      && /^(button.round|badge.count|card.frame|plate.lesson)/.test(i.piece.part) ? [[i.piece.part, i.rect]] : []) }));
  expect(opening.shown, 'visible charge lesson on the earned second deal').toEqual([CARD_TOOLS]);
  expect(opening.fitted).toBe(true);
  expect(c.ui().handOpen).toBe(0);
  const stable = geometry(opening);
  const initial = inspectDevice(c, opening, stable);
  console.info('LAY125', JSON.stringify(initial));
  const frames = [association(c, opening, initial.rail)];
  console.info('ASSOCIATION125', JSON.stringify(frames[0]));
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
    const layout = inspectDevice(c, read, stable);
    frames.push(association(c, read, layout.rail));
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
    console.info('READ125', id, JSON.stringify(labels));
    app.submit(read);
    expect(snapshot()).toBe(before);
    verify([FIRST_CARD]);
    expect(lift(delay)).toBeNull();
    expect(snapshot()).toBe(before);
    expect(c.ui().handDetail).toBeNull();
    v = app.refresh()!;
    frames.push(association(c, v, inspectDevice(c, v, stable).rail));
    app.submit(v);
    const other = v.page.controls.find(t => t.id === ids[(i + 1) % ids.length])!;
    expect(app.press(v, id)(0, centre(other.hit))).toBeNull();
    expect(snapshot()).toBe(before);
    expect(app.press(v, id)(0, null)).toBeNull();
    verify([FIRST_CARD]);
    expect(snapshot()).toBe(before);
    expect(seen(c)).toEqual([FIRST_CARD]);
  }
  expect(c.ui().handOpen).toBe(0);
  expect(app.press(v, 'card:2')(0)?.id).toBe('card:2');
  expect(c.ui().handOpen).toBe(2);
  expect(snapshot()).toBe(before);
  verify([FIRST_CARD]);
  v = app.refresh();
  expect(v.fitted).toBe(true);
  frames.push(association(c, v, inspectDevice(c, v, stable).rail));
  app.submit(v);
  expect(snapshot()).toBe(before);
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
  console.info('CLOSE125', JSON.stringify([seen(c), picks, reopened.account().first_ride]));
  expect(opening.frame!.current(opening.source, opening.page)).toBe(false);
  expect(frames).toHaveLength(2 + ids.length * 2);
  for (const f of frames) expect(f).toEqual(frames[0]);
  console.info('STATIONARY125', frames.length, JSON.stringify(frames[0].issues));
  expect(frames[0].issues, '125% visible name before own attack, then mount gain').toEqual([]);
});
