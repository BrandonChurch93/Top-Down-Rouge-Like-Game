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
import { iconWidth } from '../../src/ui/beside';
import { firstHandLesson } from '../../src/ui/binders/first-hand-lesson';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { captureHandFaces } from '../../src/ui/binders/g2/hand-face';
import { restData } from '../../src/app/hand-moment/data';
import { platesOf } from '../../src/ui/binders/teach_captions';
import inputs from '../../src/ui/lay-hand.inputs.json';
import { handCards } from '../../src/ui/binders/hand-parts';
import { CARD_TOOLS, FIRST_CARD, HAND_MOMENTS, screens } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { compose, type Composed, type Item } from '../../src/ui/compose';
import { formMoment, HAND_STANDARD } from '../../src/ui/flow';
import { COMMITTED, COMMITTED_FAULTS, rowOf, wellOf, lay as resolvePiece } from '../../src/ui/kit-register';
import { loadedLayout, loadLayout } from '../../src/ui/layouts';
import { saidBy, widths, lineMeasure } from '../../src/ui/own-words';
import { blockRect, type Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, SEED } from '../app/helpers';
import { layoutWindow, pinnedRect } from '../../src/ui/window-rule';
import { itemAddress } from '../../src/ui/item-art';
import { nave } from '../../src/ui/lay-nave';
import type { TransitPage } from '../../src/ui/binders/g2/hand-transit';
import { capsOf, lineBase } from '../../src/ui/strip-words';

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

function advance(c: Core, done: () => boolean) {
  const limit = handLimit();
  for (let i = 0; i < limit && !done() && !c.state()!.run.end; i++) {
    c.step();
  }
  expect(done()).toBe(true);
}

function earn(c: Core, opened: () => void) {
  const n = 1, state = c.state()!, { current, level } = state.xp;
  expect([hand(c), state.xp.handsShown, state.xp.handQueue]).toEqual([null, n - 1, []]);
  // Read the live XP progression without replacing any callback or submitting sim inputs.
  const before = state.run.gateTick;
  advance(c, () => !!hand(c));
  opened?.();
  advance(c, () => c.ui().handMoment?.name === 'rest' && state.run.gateTick >= hand(c)!.inputFrom);
  const h = hand(c)!;
  const gained = xpNeed(level) + state.xp.current - current;
  console.info('EARN', JSON.stringify({ n, level, current, gained, need: xpNeed(level), left: state.xp.current,
    gate: [state.run.gateTick, h.inputFrom], cards: h.cards, seen: seen(c), due: firstHandLesson(state, c.ui()) }));
  expect(state.run.gateTick).toBeGreaterThan(before);
  expect([level, current, xpNeed(level), state.xp.current, state.run.gateTick, h.inputFrom])
    .toEqual([1, 0, 8, 0, 640, 639]);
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
  laid: LayoutFile; original: LayoutFile; shown: string[];
  visible: Extract<Item, { kind: 'text' }>[]; offers: ReturnType<typeof captureHandFaces>;
  due: ReturnType<typeof firstHandLesson>;
};
type Rest = { id: string; enabled: boolean; pointer: number; allow?: TabletLift };
function host(c: Core, focus: Focus) {
  const taps = new TapWatch(), stick = playerStick(k => c.store.setting(k));
  stick.fit(c.layout().scale * c.window().deviceScale);
  let last: Picture | null = null, rest: Rest | null = null, pointerId = 1;
  let standing: TransitPage | null = null;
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
      expect(frame.current(room.file, page)).toBe(true);
    } else {
      // Proof-only integration at the ordinary hand join. Nothing in the
      // app calls this branch. The receipt comes from the actual held file.
      const contact = rest ? { rest, taps, page: last?.page ?? null, frame: last?.frame ?? null } : null;
      if (contact && standing && facts.handDetail && 'card' in facts.handDetail && facts.handDetail.card === 0) {
        const refused = nave(original, { ...r, core: c, contact, previous: null });
        expect(refused.laid).toBe(original);
        expect(refused.standing).toBeNull();
        const conflict = nave(original, { ...r, core: c, contact: 'mixed', previous: standing });
        expect(conflict.laid).toBe(original);
        expect(conflict.defer).toBe(true);
      }
      const fit = nave(original, { ...r, core: c, contact, previous: standing });
      expect(JSON.stringify([room.file, state, c.replay()!.inputs, ordinary]) === before).toBe(true);
      if (facts.handMoment?.name !== 'rest') {
        expect(fit.laid).toBe(original);
        expect(fit.standing).toBeNull();
      }
      if (!fit.standing) console.info('NAVE DECLINED', fit.reason);
      if (fit.defer) throw new Error('Cannot replace a held picture: ' + fit.reason);
      laid = fit.standing ? r.dress(fit.laid) : ordinary;
      key = keyOf(laid);
      const seal = c.prepareHand(room.file, laid);
      if (last && key === last.key && (seal ? last.frame?.current(room.file, last.page) : last.frame === null)) return last;
      page = composePage(laid);
      expect(kitHolds(page, key)).toBe(true);
      frame = seal?.(page) ?? null;
      if (fit.standing) {
        expect(frame?.current(room.file, page)).toBe(true);
        standing = fit.standing(page, frame!);
        if (!standing) throw new Error('Receipt rejected the measured page');
      } else standing = null;
    }
    const visible = page.items.filter(text);
    const shown = lessons.filter(k => visible.some(i => clean((i.told ?? [i.text]).join(' ')) === clean(words(k))));
    last = { source: room.file, key, page, frame, laid, original, shown,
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
  console.info('TITLE-NAVE', hit.id, down.type, up.type, JSON.stringify(point));
}

function empty(look: unknown) {
  expect(typeof look).toBe('object');
  expect(Object.getPrototypeOf(look)).toBe(Object.prototype);
  expect(Reflect.ownKeys(look as object)).toEqual([]);
  expect(Object.getOwnPropertyDescriptors(look)).toStrictEqual({});
}

const label = (t: Picture['visible'][number]) => clean((t.told ?? [t.text]).join(' '));
const controls = (p: Picture) => p.page.controls.filter(t => /^(card:|run\.card\.tool_)/.test(t.id));
const shape = (p: Picture) => controls(p).map(t => [t.id, t.enabled, t.unseen, t.drawn, t.hit]);
const ids = ['card:0', 'card:1', 'card:2', ...inputs.tools.order.map(t => 'run.card.tool_' + t)];

function survey(c: Core, p: Picture, opening: Picture, failures: Set<string>, pressed = -1) {
  const lay = c.layout(), k = lay.pxPerUnit, targets = controls(p);
  const check = (ok: boolean, why: string) => { if (!ok) failures.add(why); };
  const ink = (s: string, box?: Rect) => p.visible.filter(t => label(t) === clean(s) && (!box || inside(t.rect, box)));
  const parts = (s: string) => p.page.items.filter(t => t.kind === 'rect' && t.piece?.part === s && t.alpha > 0);
  const get = (id: string) => targets.find(t => t.id === id)!;
  const cards = ids.slice(0, 3).map(get), tools = ids.slice(3).map(get);
  const counts = [...parts('badge.count'), ...parts('badge.count.wide')];
  const rims = p.page.items.filter(t => t.kind === 'rect' && t.piece?.part.startsWith('button.round.') && t.alpha > 0);
  const extent = [...counts.map(t => t.rect), ...rims.map(t => t.rect),
    ...tools.flatMap(t => [t.hit, t.drawn, ...t.over.filter(i => i.alpha > 0).map(i => i.rect)])];
  const xp = parts('bar.xp.track'), slots = parts('slot.hud');
  const top = xp[0]?.rect.y / k, bottom = (lay.heightPx - Math.max(...extent.map(foot))) / k;
  const hints = ink(words('run.card.hint_read_all')).length;
  const lesson = ink(words(FIRST_CARD)), plates = platesOf(p.laid.elements).filter(l => !l.plate.hidden);
  const box = (v: number[]) => blockRect(lay, { x: v[0], y: v[1], width: v[2], height: v[3] });
  const lessonBox = plates[0]?.plate.box && box(plates[0].plate.box);
  const allNew = ink(words('run.card.badge_new'));
  const owns = (v: Picture['visible'][number], t: typeof cards[number]) => at(p.page, centre(v.rect)) === t;
  const fresh = cards.map(t => allNew.filter(v => owns(v, t)).length);
  const reading = pressed >= 0 && pressed < cards.length;
  check(allNew.length === (reading ? 4 : 3), 'global New ' + pressed + ': ' + allNew.length);
  const detached = allNew.filter(v => !cards.some(t => owns(v, t)));
  check(detached.length === (reading ? 1 : 0), 'detached rank ' + pressed + ': ' + detached.length);
  if (p === opening) console.info('NAVE', JSON.stringify({ top, bottom, hints, fresh, lessonBox,
    plates: plates.length, slots: slots.length, counts: counts.map(i => [i.rect, p.visible.filter(t => inside(t.rect, i.rect)).map(label)]),
    targets: shape(p), surfaces: p.visible.map(t => [label(t), t.rect, t.sizePx, t.fit, !!t.clip]) }));
  expect(shape(p)).toEqual(shape(opening));
  expect(targets.map(t => t.id).sort()).toEqual([...ids].sort());
  check(lesson.length === 1 && !ink(words(CARD_TOOLS)).length && plates.length === 1, 'lesson count');
  check(hints === 0, 'generic hint with FIRST_CARD');
  check(ink(words('run.card.title')).length === 1, 'title');
  check(xp.length === 1 && top === 16 && bottom === top, 'outer margins: ' + top + '/' + bottom);
  check(slots.length === 12 && new Set(slots.map(s => JSON.stringify(s.rect))).size === 12, 'gear');
  const pill = p.laid.elements.find(t => t.name === 'head pill')?.box;
  const rail = p.laid.elements.find(t => t.name === 'reading rail')?.box;
  if (pill && rail && lesson.length && counts.length) {
    const t = lesson[0], caps = capsOf(t.sizePx, t.weight)!;
    const baseline = t.caps || t.ink ? Math.round(t.rect.y + (t.rect.height + caps) / 2) : lineBase(t, 1)!;
    const above = (baseline - caps - (t.lift ?? 0) - foot(box(pill))) / k;
    const below = (Math.min(...counts.map(z => z.rect.y)) - foot(box(rail))) / k;
    check(Math.min(above, below) > 0 && Math.abs(above - below) <= inputs.rule.within_pt, 'unbalanced lesson');
    if (p === opening) console.info('BALANCE', JSON.stringify({ above, below, top, bottom }));
  }
  const gear = p.laid.elements.filter(e => !e.hidden && e.part === 'slot.hud');
  check(gear.length === 12, 'both HUD rows');
  for (const e of gear) {
    const [x, y, width, height] = e.box!;
    const r = pinnedRect(lay, { x, y, width, height }, 'top_left');
    const [kind, , number] = e.name.split(' '), build = c.state()!.build;
    const held = (kind === 'weapon' ? build.weapons : build.relics)[Number(number) - 1];
    expect(slots.map(v => v.rect)).toContainEqual(r);
    const art = p.page.items.flatMap(v => v.kind === 'rect' && v.alpha > 0 && v.art && inside(v.rect, r) ? [v.art.address] : []);
    expect(art).toEqual(held ? [itemAddress(held.item)] : []);
    expect(parts('pips').filter(v => inside(v.rect, r) && v.kind === 'rect'
      && v.piece?.state?.includes('filled'))).toHaveLength(held?.rank ?? 0);
  }
  check(parts('badge.count').length === 3 && parts('badge.count.wide').length === 1 && rims.length === 4, 'tool surfaces');
  for (const t of [...counts, ...rims, ...xp, ...slots]) check(!t.clip && inside(t.rect, lay.safe), 'clipped decoration');
  for (const t of targets) {
    check(t.enabled && !t.unseen && Math.min(t.hit.width, t.hit.height) >= 48*k, 'target ' + t.id);
    check(inside(t.hit, lay.safe) && inside(t.drawn, lay.safe), 'unsafe ' + t.id);
    check(!targets.some(o => o !== t && near(t.hit, o.hit, 2*k)), 'hit clearance ' + t.id);
    check(!!lessonBox && !near(t.drawn, lessonBox, 2*k), 'lesson clearance ' + t.id);
  }
  const charges = c.state()!.charges;
  for (const [i, t] of tools.entries()) {
    const tool = inputs.tools.order[i], s = tool === 'skip' ? words('run.card.tool_skip_xp', { xp: 1 })
      : String(charges[tool as 'banish' | 'reroll' | 'hold']);
    const badges = counts.filter(b => near(t.drawn, b.rect) && ink(s, b.rect).length === 1);
    check(badges.length === 1, 'missing count ' + tool + ' ' + s);
  }
  for (const row of [slots.slice(0, 6), slots.slice(6)]) for (const slot of row) {
    check(!cards.some(t => near(slot.rect, t.drawn, 2*k)) && (!lessonBox || !near(slot.rect, lessonBox, 2*k)), 'gear clearance');
    check(!p.visible.some(t => near(slot.rect, t.rect, 2*k)), 'gear ink clearance');
  }
  for (const [i, t] of cards.entries()) {
    const o = p.offers[i], r = t.drawn;
    check(fresh[i] === 1, 'New ' + i + ': ' + fresh[i]);
    check(!extent.some(b => near(b, r, 2*k)), 'tool clearance ' + i);
    const required = [nameOf(o.card.item!), words(o.kindKey), words(o.effect.key, o.effect.vars),
      ...o.badges.map(b => words(b)), words('run.card.partner_evo')];
    if (o.mount) required.push(words(o.mount.gains.key, o.mount.gains.vars));
    for (const s of required) check(ink(s).filter(v => owns(v, t)).length === 1, i + ' face: ' + s);
    const art = p.page.items.flatMap(v => v.kind === 'rect' && v.alpha > 0 && v.art && inside(v.rect, r) && !v.clip ? [v.art.address] : []);
    for (const id of [o.card.item!, ...o.partners]) check(art.filter(a => a === itemAddress(id)).length === 1, 'art ' + id);
    const icons = p.page.items.filter(v => v.kind === 'rect' && v.alpha > 0 && v.art && inside(v.rect, r));
    check(icons.length === 2 && icons.some(v => v.rect.width === 70*k && v.rect.height === 70*k)
      && icons.some(v => v.rect.width === 16*k && v.rect.height === 16*k), 'art dimensions ' + i);
    if (o.mount) check(ink(words('run.card.badge_mutation'), r).some(v =>
      v.icon?.piece.part === 'icon.horseshoe' && v.icon.alpha > 0), 'mount icon ' + i);
    const pips = parts('pips').filter(v => inside(v.rect, r));
    check(pips.map(v => v.kind === 'rect' && v.piece?.state).join('/') ===
      ['star filled', ...Array(4).fill('diamond empty')].join('/'), 'all pips ' + i);
    check(pips.length === 5 && pips.filter(v => v.kind === 'rect' && v.piece?.state === 'star filled').length === 1, 'rank ' + i);
    for (const e of handCards(p.laid.elements)[i]?.children ?? []) {
      if (e.hidden || !e.style || !e.box) continue;
      const s = saidBy(e);
      for (const v of ink(s).filter(v => owns(v, t))) {
        const lines = v.told ?? [v.text], measure = lineMeasure(e.style, v.weight);
        check(!!measure && lines.every((l, j) => measure(l, v.sizePx / k, j < lines.length - 1)*k <= v.rect.width + 0.01),
          'width ' + s);
        check(at(p.page, centre(v.rect)) === t, 'wrong owner ' + s);
      }
    }
  }
  for (const t of p.visible) {
    check(!t.clip && (t.fit ?? 1) === 1 && !t.fade && !t.ends && inside(t.rect, lay.safe), 'cut ' + label(t));
    check(!p.visible.some(o => o !== t && near(o.rect, t.rect, 2*k)), 'ink clearance ' + label(t));
  }
  if (pressed < 0) return;
  const o = p.offers[pressed], m = o?.mount;
  const facts = o ? [nameOf(o.card.item!), ...[o.rankWord!, o.element, ...o.body.slice(1), o.partner,
    ...(m ? [m.stageWord, m.name, m.benefit] : [])].flatMap(e => e ? [words(e.key, e.vars)] : [])]
    : [words('run.card.help_' + inputs.tools.order[pressed - 3])];
  const added = p.visible.filter(t => !opening.visible.some(v => label(t) === label(v)
    && JSON.stringify(t.rect) === JSON.stringify(v.rect)));
  if (reading) check(detached.length === 1 && added.includes(detached[0])
    && label(detached[0]) === clean(words(o.rankWord!.key, o.rankWord!.vars)), 'held rank ' + pressed);
  console.info('CONTACT', ids[pressed], JSON.stringify({ facts, added: added.map(v => [label(v), v.rect]) }));
  for (const s of facts) check(added.filter(v => label(v) === clean(s)).length === 1, 'detail ' + pressed + ': ' + s);
  for (const v of added) check(![...cards.map(t => t.drawn), ...extent, ...slots.map(t => t.rect)]
    .some(r => near(v.rect, r, 2*k)), 'detail covered choice or gear: ' + label(v));
  for (const v of opening.page.items.filter(t => t.alpha > 0 && (t.kind === 'text' || t.kind === 'rect' && t.art))) {
    check(p.page.items.some(t => t.alpha > 0 && JSON.stringify(t) === JSON.stringify(v)), 'changed standing ink ' + v.rect.x + '/' + v.rect.y);
  }
}

it('first upright deal: one New, seven stationary contacts and only visible lesson credit', async () => {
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
    console.info('KEPT-NAVE', JSON.stringify({ keys, status: saves.status(), rides: saves.rides(), entries: store.size,
      firstRide: saves.account().first_ride, sameAccountLook: saves.account().look === look, sameRunLook: c.ui().look === look }));
  };
  await persist([]);
  const app = host(c, focus);
  earn(c, () => {
    const entry = app.refresh();
    expect(c.ui().handMoment?.name).not.toBe('rest');
    expect(c.handRest(controls(entry).find(t => t.id === 'card:0')!)).toBe(false);
    verify([]);
  });
  const first = app.refresh();
  expect(first.shown).toEqual([FIRST_CARD]);
  expect(first.due?.keys).toEqual(lessons);
  expect(first.offers.map(o => o.card.item)).toEqual(['knight_lance', 'blight_curse', 'relic_trolls_heart']);
  expect(first.offers.map(o => o.mount ? words(o.mount.name.key) : null)).toEqual(['Halo', 'Blight Veins', null]);
  expect(first.offers.every(o => o.card.isNew)).toBe(true);
  const faults = new Set<string>();
  survey(c, first, first, faults);
  verify([]);
  app.submit(first);
  verify([]);
  const snapshot = () => JSON.stringify([hand(c), c.state()!.charges, c.replay()!.inputs]);
  const before = snapshot(), delay = restData().longPressS;
  let v = first;
  for (const [i, id] of ids.entries()) {
    const target = controls(v).find(t => t.id === id)!;
    const lift = app.press(v, id);
    c.handRested(delay / 2);
    expect(c.ui().handDetail ?? null).toBeNull();
    c.handRested(delay);
    expect(c.ui().handDetail).toEqual(i < 3 ? { card: i } : { tool: target.name });
    const read = app.refresh();
    survey(c, read, first, faults, i);
    app.submit(read);
    expect(snapshot()).toBe(before);
    verify([]);
    expect(lift(delay)).toBeNull();
    expect(c.ui().handDetail ?? null).toBeNull();
    v = app.refresh();
    expect(shape(v)).toEqual(shape(first));
    expect(v.visible).toEqual(first.visible);
    expect(v.frame!.current(v.source, v.page)).toBe(true);
    app.submit(v);
    const other = controls(v).find(t => t.id === ids[(i + 1) % ids.length])!;
    expect(app.press(v, id)(0, centre(other.hit))).toBeNull();
    expect(app.press(v, id)(0, null)).toBeNull();
    c.handRested(delay);
    expect(c.ui().handDetail ?? null).toBeNull();
    expect(snapshot()).toBe(before);
    verify([]);
  }
  const up = app.press(v, 'card:0');
  verify([]);
  expect(up(0)?.id).toBe('card:0');
  verify([]);
  advance(c, () => !hand(c));
  expect(first.frame!.current(first.source, first.page)).toBe(false);
  expect(c.state()!.build.weapons.map(w => w.item)).toContain('knight_lance');
  expect(c.replay()!.inputs.filter(e => e.type === 'pick')).toEqual([{ type: 'pick', position: 0, tick: 640 }]);
  await persist([FIRST_CARD]);
  const reopened = createSaves({ door: memoryDoor(new Map(store)) });
  expect(await reopened.open()).toMatchObject({ status: 'saved', local: 'loaded' });
  expect(reopened.account().first_ride.filter(k => lessons.includes(k))).toEqual([FIRST_CARD]);
  empty(reopened.account().look);
  expect([...faults]).toEqual([]);
});
