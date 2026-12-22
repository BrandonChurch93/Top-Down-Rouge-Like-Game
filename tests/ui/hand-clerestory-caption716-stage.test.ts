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
import { capsOf, lineBase } from '../../src/ui/strip-words';
import { platesOf } from '../../src/ui/binders/teach_captions';
import styles from '../../src/data/ui/styles.json';
import inputs from '../../src/ui/lay-hand.inputs.json';
import { CARD_TOOLS, FIRST_CARD, HAND_MOMENTS, screens } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { compose, type Composed, type Item } from '../../src/ui/compose';
import { formMoment, HAND_STANDARD } from '../../src/ui/flow';
import { COMMITTED, COMMITTED_FAULTS, rowOf, wellOf, lay as resolvePiece } from '../../src/ui/kit-register';
import { loadedLayout, loadLayout } from '../../src/ui/layouts';
import { saidBy, widths } from '../../src/ui/own-words';
import { blockRect, type Rect } from '../../src/ui/window-rule';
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
  console.info('TITLE716', hit.id, down.type, up.type, JSON.stringify(point));
}

function empty(look: unknown) {
  expect(typeof look).toBe('object');
  expect(Object.getPrototypeOf(look)).toBe(Object.prototype);
  expect(Reflect.ownKeys(look as object)).toEqual([]);
  expect(Object.getOwnPropertyDescriptors(look)).toStrictEqual({});
}

const geometry = (p: Picture) => p.page.controls.map(t => [t.id, t.enabled, t.unseen, t.hit, t.drawn]);

// The optical anchor is the first baseline of the whole two-line block. In
// particular, neither the surrounding brass nor the block centre is that line.
function witness(c: Core, p: Picture, opening?: Picture) {
  expect(p.fitted).toBe(true);
  expect(p.due?.keys).toEqual([CARD_TOOLS]);
  expect(p.shown).toEqual([CARD_TOOLS]);
  expect(seen(c)).toEqual([FIRST_CARD]);
  const lay = c.layout(), k = lay.pxPerUnit;
  const parts = (part: string) => p.page.items.filter(i => i.kind === 'rect' && i.alpha > 0 && i.piece?.part === part);
  const find = (s: string) => p.visible.filter(i => clean((i.told ?? [i.text]).join(' ')) === clean(s));
  const box = (v: number[]) => blockRect(lay, { x: v[0], y: v[1], width: v[2], height: v[3] });
  const root = (name: string) => p.laid.elements.find(e => e.name === name)!;
  const pill = box(root('head pill').box!), rail = box(root('reading rail').box!);
  expect(parts('pill.dark').map(i => i.rect)).toContainEqual(pill);
  expect(parts('floor.parchment').map(i => i.rect)).toContainEqual(rail);
  expect(find(words('run.card.title'))).toHaveLength(1);
  expect(find(words('run.hud.level', { run_level: c.state()!.xp.level })).filter(i => inside(i.rect, pill))).toHaveLength(1);
  expect(parts('slot.hud')).toHaveLength(12);
  expect(parts('bar.xp.track')).toHaveLength(1);
  expect(parts('bar.xp.track')[0].rect.y).toBe(lay.safe.y);
  expect(parts('badge.count')).toHaveLength(3);
  expect(parts('badge.count.wide')).toHaveLength(1);
  const counts = [...parts('badge.count'), ...parts('badge.count.wide')];
  const highest = Math.min(...counts.map(i => i.rect.y));
  const plates = platesOf(p.laid.elements);
  expect(plates).toHaveLength(1);
  const plate = box(plates[0].plate.box!);
  expect(parts('plate.lesson').map(i => i.rect)).toEqual([plate]);
  expect(plates[0].plate.children!.filter(e => e.part === 'plate.lesson.stud')).toHaveLength(2);
  expect(parts('plate.lesson.stud').filter(i => inside(i.rect, plate))).toHaveLength(2);
  expect([plate.x, plate.width, plate.height]).toEqual([35 * k, 323 * k, 50.5 * k]);
  const labels = find(words(CARD_TOOLS));
  expect(labels).toHaveLength(1);
  const word = labels[0];
  expect(word.told).toHaveLength(2);
  expect([word.sizePx, word.weight, word.valign, word.fit ?? 1]).toEqual([16 * k, 700, 'middle', 1]);
  expect(word.clip).toBeUndefined();
  expect(inside(word.rect, plate)).toBe(true);
  const pitch = word.sizePx * Math.max(1, word.lineHeight);
  const firstLine = { ...word.rect, y: word.rect.y + (word.rect.height - pitch * word.told!.length) / 2, height: pitch };
  const baseline = lineBase({ ...word, rect: firstLine }, 1)!;
  const firstInk = baseline - capsOf(word.sizePx, word.weight)! - (word.lift ?? 0);
  const upper = (firstInk - foot(pill)) / k, lower = (highest - foot(rail)) / k;
  const groups = p.page.controls.filter(t => t.id.startsWith('card:') || t.id.startsWith('run.card.tool_'));
  const cards = groups.filter(t => t.id.startsWith('card:'));
  expect(groups).toHaveLength(7);
  expect(cards).toHaveLength(3);
  const tag = Math.min(...cards.map(t => t.drawn.y));
  const ring = styles.focus_ring;
  const guard = ring.offset + ring.dark_w + ring.gold_w + inputs.rule.rows_clear_pt;
  for (const t of groups) {
    expect(t.enabled && !t.unseen).toBe(true);
    expect(t.hit).toEqual(t.drawn);
    expect(near(t.hit, plate, guard * k)).toBe(false);
    for (const item of t.over.filter(i => i.alpha > 0))
      expect(near(item.rect, plate, inputs.rule.rows_clear_pt * k)).toBe(false);
  }
  const hint = find(words('run.card.hint_read_all')), shade = p.laid.elements.filter(e => e.name === 'hint shade');
  if (!opening) console.info('OPTICAL716', JSON.stringify({ carrier: c.window().name, hint: hint.map(i => i.rect),
    shade: shade.length, pill, plate, firstInk, tag, rail, highest, upper, lower, geometry: geometry(p) }));
  expect({ generic: hint.length, shade: shade.length, above: foot(plate) + guard * k <= tag,
    balanced: Math.min(upper, lower) > 0 && Math.abs(upper - lower) <= inputs.rule.within_pt },
  'single teaching anchor').toEqual({ generic: 0, shade: 0, above: true, balanced: true });
  expect(plate.y - foot(pill)).toBeGreaterThanOrEqual(inputs.rule.rows_clear_pt * k);
  for (const t of cards) expect(foot(t.drawn)).toBe(foot(rail));
  const sheet = root('inspection');
  if (sheet) {
    const r = box(sheet.box!);
    expect(r.y - foot(pill)).toBeGreaterThanOrEqual(inputs.rule.rows_clear_pt * k);
    expect(plate.y - foot(r)).toBeGreaterThanOrEqual(inputs.rule.rows_clear_pt * k);
  }
  if (opening) {
    expect(geometry(p)).toEqual(geometry(opening));
    const fixed = (v: Picture) => v.laid.elements.filter(e => e.name !== 'inspection').map(e => [e.name, e.box]);
    expect(fixed(p)).toEqual(fixed(opening));
    const still = (v: Picture) => v.visible.filter(i => i.rect.y >= plate.y)
      .map(i => [i.text, i.told, i.rect, i.sizePx, i.lift]);
    expect(still(p)).toEqual(still(opening));
  }
}

async function checkCarrier(zero: boolean) {
  expect(SEED).toBe(20261202);
  const store = new Map<string, string>(), saves = createSaves({ door: memoryDoor(store) });
  expect(await saves.open()).toMatchObject({ status: 'saved', local: 'new' });
  expect(saves.rides()).toBe(0);
  expect(saves.account().first_ride).toEqual([]);
  const look = saves.account().look;
  empty(look);
  const window = zero ? { name: null, width: 1179, height: 2556, deviceScale: 3,
    touch: true, insets: { top: 0, right: 0, bottom: 0, left: 0 } } : windowOf('phoneUpright');
  const c = createCore({ seed: SEED, window, handMoment: true, saves });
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
    console.info('KEPT716', JSON.stringify({ keys, status: saves.status(), rides: saves.rides(), entries: store.size,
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
  const opening = app.refresh();
  witness(c, opening);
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
    witness(c, app.refresh(), opening);
    c.handRested(delay);
    expect(c.ui().handDetail).not.toBeNull();
    const read = app.refresh()!;
    expect(read.fitted).toBe(true);
    witness(c, read, opening);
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
    console.info('READ716', id, JSON.stringify(labels));
    app.submit(read);
    expect(snapshot()).toBe(before);
    verify([FIRST_CARD]);
    expect(lift(delay)).toBeNull();
    expect(snapshot()).toBe(before);
    expect(c.ui().handDetail).toBeNull();
    v = app.refresh()!;
    witness(c, v, opening);
    app.submit(v);
    const other = v.page.controls.find(t => t.id === ids[(i + 1) % ids.length])!;
    expect(app.press(v, id)(0, centre(other.hit))).toBeNull();
    expect(snapshot()).toBe(before);
    witness(c, app.refresh(), opening);
    expect(app.press(v, id)(0, null)).toBeNull();
    verify([FIRST_CARD]);
    witness(c, app.refresh(), opening);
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
  console.info('CLOSE716', JSON.stringify([seen(c), picks, reopened.account().first_ride]));
  expect(opening.frame!.current(opening.source, opening.page)).toBe(false);
}

it('716 named: charges replace the hint above all choices without shifting a read', () => checkCarrier(false));
it('716 zero: charges replace the hint above all choices without shifting a read', () => checkCarrier(true));
