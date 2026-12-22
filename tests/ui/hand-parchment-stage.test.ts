// Parchment: the 545 order on the actual earned deal. The 611 host event
// order and Solo's item/owner measurements meet at the production selector.
// Synchronous ready surface only; not a browser or raster result.
import './fit/limit-loop';
import { beforeAll, expect, it } from 'vitest';
import { createCore, releaseHand, type Core } from '../../src/app/core';
import { filigree } from '../../src/app/hand-filigree';
import { marginalia } from '../../src/app/hand-marginalia';
import type { HandFrame } from '../../src/app/hand-submit';
import { tabletRoute, tabletTouch, tabletThumbs, type TabletLift } from '../../src/app/hand-terrace';
import { handPressKey } from '../../src/app/hand-baton';
import { LiftChoice } from '../../src/app/lift-choice';
import { Focus, takeIntent } from '../../src/app/inputs/intents';
import { keyIntent, KeySteer } from '../../src/app/inputs/keyboard';
import { ringOn } from '../../src/app/focus-ring';
import { settingNumber } from '../../src/data/index';
import { TapWatch } from '../../src/app/inputs/tap';
import { playerStick, Thumbs } from '../../src/app/inputs/touch';
import { underBanner } from '../../src/app/leave-banner';
import { overRide, withPaintings } from '../../src/app/title-art';

import { iconWidth } from '../../src/ui/beside';
import { bindHud } from '../../src/ui/bind';
import { firstHandLesson } from '../../src/ui/binders/first-hand-lesson';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { xpNeed } from '../../src/sim/cards/xp';
import { STEER_GRID } from '../../src/sim/contract/inputs';
import { CARD_TOOLS, FIRST_CARD, HAND_MOMENTS } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { compose, type Composed, type ComposeOptions, type Item } from '../../src/ui/compose';
import { topFileOf } from '../../src/ui/hud-top';
import { COMMITTED, COMMITTED_FAULTS, wellOf, lay as resolvePiece } from '../../src/ui/kit-register';
import { loadedLayout, loadLayout, type LayoutFile } from '../../src/ui/layouts';
import { widths, wordWidth } from '../../src/ui/own-words';
import { SLOT_PART } from '../../src/ui/strip-words';
import { blockRect, type Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, SEED, windowOf } from '../app/helpers';

type Input = ReturnType<Parameters<typeof filigree>[1]['command']>;
type Point = { x: number; y: number };
type Shot = { file: LayoutFile; laid: LayoutFile; page: Composed; frame: HandFrame | null;
  key: string; host: string; serial: number };
const pair = [FIRST_CARD, CARD_TOOLS];
const banish = 'run.card.tool_banish', confirm = 'run.card.banish_confirm', cancel = 'run.card.cancel';
const reads = ['card:0', 'run.card.tool_reroll', 'card:1', 'card:2', 'run.card.tool_hold', banish, 'run.card.tool_skip'];
const text = (p: Composed) => p.items.flatMap(t => t.kind === 'text' && t.alpha > 0 && t.color.alpha > 0 &&
  t.sizePx > 0 && t.rect.width > 0 && t.rect.height > 0 ? [norm(t.text)] : []);
function lines(p: Composed) {
  const ink = text(p);
  return pair.flatMap(k => ink.filter(t => t === norm(words(k))).map(() => k));
}
const norm = (s: string) => s.replace(/[\s\u2060]+/gu, ' ').trim();
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const inside = (r: Rect, b: Rect) => r.width > 0 && r.height > 0 && r.x >= b.x && r.y >= b.y
  && r.x + r.width <= b.x + b.width && r.y + r.height <= b.y + b.height;
const overlap = (a: Rect, b: Rect) => a.x < b.x + b.width && b.x < a.x + a.width
  && a.y < b.y + b.height && b.y < a.y + a.height;
const isSlot = (v: Item) => v.kind !== 'text' && v.piece?.part === SLOT_PART;

function hit(p: Composed, at: Point, dim = false) {
  return [...p.controls].reverse().find(t => !t.unseen && (dim || t.enabled) && at.x >= t.hit.x &&
    at.x < t.hit.x + t.hit.width && at.y >= t.hit.y && at.y < t.hit.y + t.hit.height) ?? null;
}
function centre(p: Composed, id: string) {
  const r = p.controls.find(t => t.id === id && t.enabled && !t.unseen)!.hit;
  return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
}
beforeAll(async () => {
  await widths();
  for (const pct of [100, 125]) {
    for (const [id, m] of [['title', 'first_ride'], ['level_up', 'hand_standard'],
      ['teach_captions', HAND_MOMENTS.first], ['hud', 'hud_wave'], ['level_up', 'hand_pick_banish'], ['banish_confirm', 'banish_new']] as const)
      await loadLayout(id, m, 'ipad', pct);
  }
});

function flow(pct: number) {
  const index = 1;
  const details = new Set<string>();
  const audit: { phase: string; admitted: boolean; independent: boolean }[] = [];
  const readings: { phase: string; slots: number; counts: number[] }[] = [];
  const off = { x: 0, y: 0 };
  const inputs: unknown[] = [];
  let ring: ReturnType<typeof ringOn> = null;
  let ringId: string | null = null;
  const credited: string[][] = [];
  let stock: Composed | null = null, stockLayout: LayoutFile | null = null;
  const c = createCore({ seed: SEED, window: windowOf('ipad'), handMoment: true });
  c.setTextSize(pct);
  const lay = c.layout(), taps = new TapWatch(), focus = new Focus();
  const stick = playerStick(k => c.store.setting(k)), thumbs = new Thumbs(1, k => c.store.setting(k));
  stick.fit(lay.scale * c.window().deviceScale);
  thumbs.fit(lay.scale * c.window().deviceScale);
  let current: Shot | undefined, shown: Shot | undefined, serial = 0, pointer = 1;
  let lastDevice: Input['lastDevice'] = 'pointer', fingerLast = false, touch: Input['touch'] = null;
  const currentDevice = (): Input['lastDevice'] => lastDevice;
  let rest: (NonNullable<Input['rest']> & { allow?: TabletLift }) | null = null;
  let keysThere = false, mouseAt: Point | null = null, answering = false;
  let pick: { pointer: number; id: string; deal: string; along: number } | null = null;
  const lifts = new LiftChoice();
  const isPicking = () => pick !== null;
  const command = (): Input => ({ lastDevice, fingerLast, rest, touch, taps,
    mixed: keysThere || mouseAt !== null || isPicking() || answering || tabletThumbs(thumbs) });
  const route = tabletRoute(c, () => ({ input: command(), stale: false,
    page: current?.page ?? null, frame: current?.frame ?? null }));
  const surface = {};
  let losses = 0;
  const live = () => ({ page: current?.page ?? null, frame: current?.frame ?? null,
    input: command(), stale: false, keysThere, mouseAt, surface, losses, pick,
    blocked: answering || tabletThumbs(thumbs) || stick.pointer !== null });
  const margin = marginalia(c, live);
  const cold = marginalia(c, live);
  let compareCold = false;
  const cut = (part: string) => !!COMMITTED.parts[part];
  const options: Omit<ComposeOptions, 'overScene'> = { words, nameOf, scroll: {}, cut, shut: c.shut, deviceScale: c.window().deviceScale,
    well: (id, r) => wellOf(COMMITTED, id, r), iconWidth: (id, height) => iconWidth(COMMITTED, id, height) };
  function refresh() {
    const screen = c.screen(), state = c.state(), facts = c.ui(), view = c.view(), flashing = c.flashing();
    const get = (id: string, m: string) => loadedLayout(id, m, lay.family, pct);
    const sibling = (m: string) => get(screen.id, m);
    const file = sibling(screen.moment!);
    if (!file) throw new Error('Required held source unavailable: ' + screen.moment);
    const room = roomUnderBanner(screen.id, file, screen.moment, c.banner(), sibling);
    const normal = bound(screen.id, room.file, state, facts, !c.fixed(), room.sibling, view, flashing);
    const bannered = underBanner(screen.id, c.saveStands(), normal, get)!;
    const ordinary = state ? overRide(bannered) : withPaintings(bannered, cut);
    const keyOf = (host: LayoutFile) => JSON.stringify([screen, false, lay, pct, options.scroll, c.saveStands(),
      host === file ? 0 : host.elements]);
    const opts = { ...options, overScene: state !== null };
    const make = (host: LayoutFile) => compose(host, lay, opts);
    const draw = { core: c, room, state, facts, view, flashing, page: current?.page ?? null,
      frame: current?.frame ?? null, command };
    const hand = screen.id === 'level_up';
    const choice = hand ? filigree(ordinary, draw, keyOf, opts) : null;
    const before = JSON.stringify([ordinary,room.file]);
    const mixed = !choice?.fitted && hand && (pct === 100 || pct === 125) && command().mixed
      ? margin.liveChoice(ordinary, draw, keyOf, make) : null;
    // Identical read-only host facts, but an observer which never received
    // these events must have neither a fitted offer nor an altered ordinary.
    if (compareCold) {
      const absent = cold.liveChoice(ordinary, draw, keyOf, make);
      expect(absent.plan).toBeNull();
      expect(absent.ordinary).toBe(ordinary);
    }
    const plan = choice?.fitted ?? mixed?.plan ?? null;
    expect(JSON.stringify([ordinary,room.file]) === before).toBe(true);
    stockLayout = mixed ? structuredClone(ordinary) : null;
    stock = hand && command().mixed ? make(ordinary) : null;
    let host = choice?.fitted ? 'tablet' : plan ? 'margin' : 'ordinary';
    let laid = plan?.laid ?? mixed?.ordinary ?? choice?.ordinary ?? ordinary;
    let key = plan?.key ?? keyOf(laid);
    const seal = plan?.seal ?? (hand ? c.prepareHand(room.file, laid) : null);
    if (current && current.key === key && (seal ? current.frame?.current(room.file, current.page) : !current.frame))
      return current;
    let page = make(laid), frame = seal?.(page) ?? null;
    if (plan && !frame) {
      host = 'seal-fallback'; laid = ordinary; key = keyOf(laid);
      const fallback = c.prepareHand(room.file, laid);
      page = make(laid); frame = fallback?.(page) ?? null;
    }
    current = { file: room.file, laid, page, frame, key, host, serial: ++serial };
    return current;
  }
  function submit() {
    const s = refresh(), before = shown?.serial;
    const id = lastDevice === 'pointer' ? null : focus.on(c.screen(), s.page.controls);
    const on = s.page.controls.find(t => t.id === id && t.enabled);
    ring = ringOn(on, lay.pxPerUnit);
    ringId = on?.id ?? null;
    if (lastDevice === 'pointer') expect([ringId, ring]).toEqual([null, null]);
    focus.sees(c.screen());
    const rendered: Composed[] = [];
    let prior = false, after = false;
    const visible = () => current === s && c.layout() === lay && c.screen().id === 'level_up'
      && !c.halted() && !c.holding() && !c.asking() && !c.fading() && !c.fixed() && !c.review
      && !c.banner() && !c.ui().controllerLost && (!rendered.length || shown === s);
    if (!s.frame) { rendered.push(s.page); route.leave(); shown = s; }
    else route.submit(s.frame, s.page, {
      visible() {
        const ok = visible();
        if (rendered.length) after = ok; else prior = ok;
        return ok;
      },
      render(p) { rendered.push(p); shown = s; return p; },
    });
    const presented = prior && after && rendered.length === 1 && rendered[0] === s.page
      && shown === s && visible() && s.frame?.current(s.file, s.page) === true;
    return { s, before, presented, sent: rendered[0] };
  }
  function paint() {
    const { s, sent } = submit();
    expect(sent).toBe(s.page);
    expect(COMMITTED_FAULTS).toEqual([]);
    return s.page;
  }
  function step() {
    if (c.state()?.run.overlay?.kind === 'hand' && current) {
      const page = current.page;
      c.handFocus(lastDevice !== 'pointer' ? page.controls.find(t => t.id === focus.peek(c.screen(), page.controls)) ?? null
        : mouseAt && !fingerLast ? hit(page, mouseAt, true) : null);
    }
    const previous = c.ui().lessonsSeen?.filter(k => pair.includes(k)) ?? [];
    c.step();
    {
      const next = c.ui().lessonsSeen?.filter(k => pair.includes(k)) ?? [];
      if (JSON.stringify(next) !== JSON.stringify(previous)) {
        expect(c.state()?.run.overlay?.kind).not.toBe('hand');
        credited.push(next);
      }
    }
  }
  const finger = () => ({ pointerType: 'touch', isPrimary: true, pointerId: ++pointer });
  const title = submit().s, ride = 'menu.title.ride', start = centre(title.page, ride), first = finger();
  margin.down(first, start);
  if (!c.pressed(start) || route.down(first, start) !== undefined) throw new Error('Ride did not receive DOWN');
  c.setRideDevice('touch');
  touch = tabletTouch(c, first, title.page, title.frame, start);
  fingerLast = true;
  if (hit(refresh().page, start)?.id !== ride) throw new Error('Ride target moved');
  focus.press(c.screen(), ride); c.act(ride); margin.up(first, true);
  for (let i = 0; i < handLimit(); i++) {
    const state = c.state(), h = state?.run.overlay;
    if (state && h?.kind === 'hand' && state.run.gateTick >= h.inputFrom && c.ui().handMoment?.name === 'rest') break;
    step();
  }
  const state = c.state()!, open = state.run.overlay;
  if (open?.kind !== 'hand') throw new Error('First hand not earned');
  const h = open;
  const cards = structuredClone(h.cards), cost = { ...state.charges };
  const seen = () => c.ui().lessonsSeen?.filter(k => pair.includes(k));
  const picks = () => c.replay()!.inputs.flatMap(i => i.type === 'pick' ? [i.position] : []);
  const ready = () => state.run.gateTick >= h.inputFrom && c.ui().handMoment?.name === 'rest';
  const screenKey = () => c.screen().id + '/' + c.screen().moment;
  const advance = (done: () => boolean) => {
    for (let i = 0; !done() && i < handLimit(); i++) step();
    expect(done()).toBe(true);
  };
  expect([state.clock.tick, h.handNo, h.op, cards[1]?.item, cost.banish]).toEqual([621, 1, 1, 'blight_curse', 1]);
  const seconds = settingNumber('level_up_long_press_s');
  const stays = (p: number, pt: Point) => taps.stays(p, pt.x, pt.y, (x, y) => stick.rests(x, y));
  function owners(page: Composed) {
    const expected = lines(page);
    const result = (page.depths ?? []).filter(d => d.name?.startsWith('carried hand lesson/'));
    expect(result).toHaveLength(expected.length);
    return expected.map((key, i) => {
      const matches = result.filter(d => d.name === 'carried hand lesson/' + i + '/' + key);
      expect(matches).toHaveLength(1);
      const { from, to } = matches[0]!;
      const items = page.items.slice(from, to).filter(t => t.kind === 'text');
      expect(items).toHaveLength(1);
      const item = items[0]!;
      if (item.kind !== 'text') throw new Error('Missing caption ' + key);
      expect(norm(item.text)).toBe(norm(words(key)));
      expect(item.alpha * item.color.alpha * item.sizePx).toBeGreaterThan(0);
      const r = item.rect;
      expect(r.width > 0 && r.height > 0 && r.x >= 0 && r.y >= 0 &&
        r.x + r.width <= lay.widthPx && r.y + r.height <= lay.heightPx).toBe(true);
      if (item.clip) expect(r.x >= item.clip.x && r.y >= item.clip.y &&
        r.x + r.width <= item.clip.x + item.clip.width && r.y + r.height <= item.clip.y + item.clip.height).toBe(true);
      return { key, rect: r, size: item.sizePx };
    });
  }
  function measure(phase: 'initial' | 'refill' | 'next') {
    compareCold = phase !== 'initial';
    const { s, sent, presented } = submit(), items = sent?.items ?? [];
    const overlay = c.state()!.run.overlay;
    const slots = items.filter(isSlot);
    const visible = (i: Item) => i.alpha > 0 && inside(i.rect, lay.safe) && (!i.clip || inside(i.rect, i.clip));
    const shownText = (key: string) => items.some((i, j) => i.kind === 'text' && visible(i)
      && i.sizePx * i.color.alpha > 0 && norm(i.text) === norm(words(key))
      && !items.slice(j + 1).some(v => v.alpha > 0 && overlap(i.rect, v.rect)));
    const wave = topFileOf(lay, pct)!;
    const roots = structuredClone(wave.elements);
    bindHud(roots, c.state()!);
    const rows = compose({ ...wave, elements: roots.filter(r => /^(weapon|relic) slot \d+$/.test(r.name)) },
      lay, { ...options, overScene: true }).items;
    const index = items.findIndex(isSlot), block = items.slice(index, index + rows.length);
    const native = index >= 0 && slots.length === 12 && same(block, rows) && block.every(i => visible(i)
      && i.kind !== 'text' && (i.art ? !!i.art.address : resolvePiece(COMMITTED, i.piece, i.rect).kind !== 'stand_in'))
      && !items.slice(index + rows.length).some(v => v.alpha > 0 && slots.some(t => overlap(v.rect, t.rect)));
    const focusNow = c.ui().handFocus ?? null;
    compareCold = false;
    expect(sent).toBe(s.page);
    expect(COMMITTED_FAULTS).toEqual([]);
    if (overlay?.kind !== 'hand') throw new Error('No live hand');
    const onFirst = phase !== 'next';
    expect([s.host, presented, c.handSubmittedPair(), focusNow]).toEqual([
      phase === 'initial' ? 'tablet' : onFirst ? 'margin' : 'ordinary', onFirst, onFirst, null]);
    expect(pair.filter(shownText)).toEqual(onFirst ? pair : []);
    expect(lines(s.page)).toEqual(onFirst ? pair : []);
    if (onFirst) expect(owners(s.page).map(t => t.key)).toEqual(pair);
    expect([seen(), picks(), state.charges.banish]).toEqual([onFirst ? [] : pair,
      onFirst ? [] : [0], phase === 'initial' ? 1 : 0]);
    if (phase === 'initial') expect(native).toBe(true);
    if (phase !== 'initial') {
      expect([command().mixed, keysThere, mouseAt, lastDevice, fingerLast, rest, pick])
        .toEqual([true, true, off, 'pointer', true, null, null]);
      expect(taps.other(Number.NaN)).toBe(false);
      expect(s.page.controls).toEqual(stock!.controls);
      const remaining = text(s.page);
      for (const row of s.laid.elements.filter(r => r.role === 'row' && r.name.startsWith('card ')))
        for (const child of row.children ?? [])
          if (child.hidden && child.text_key === 'run.card.rank_new') remaining.push(norm(words(child.text_key)));
      for (const label of text(stock!)) {
        const at = remaining.indexOf(label);
        expect(at, label).toBeGreaterThanOrEqual(0);
        remaining.splice(at, 1);
      }
      expect(remaining).toEqual(onFirst ? [norm(words(CARD_TOOLS))] : []);
      if (!onFirst) expect(items.filter(isSlot)).toEqual(stock!.items.filter(isSlot));
    }
    // A native rack and the bound legacy strip have different empty-slot
    // treatments. Match the live occupied indices to the authored patterns,
    // not the sample inventory or a generic all-opaque predicate.
    const admission = { moment: c.ui().handMoment?.name, gate: state.run.gateTick,
      input: overlay.inputFrom, settled: settled(c), current: shown === s && current === s && sent === s.page };
    const legacy = pct === 100 && phase === 'next';
    const standard = loadedLayout('level_up', 'hand_standard', lay.family, pct)!;
    const strip = (layout: LayoutFile) => {
      const panel = layout.elements.find(e => e.name === 'build strip panel');
      const line = panel?.children?.find(e => e.name === 'build strip');
      const places = line?.children?.filter(e => /^build strip slot \d+, /.test(e.name)) ?? [];
      return { panel, line, places, hidden: [panel, line].map(e => e ? !!e.hidden : null),
        opacity: [panel, line].map(e => e ? e.opacity ?? 1 : null) };
    };
    const template = strip(standard), liveStrip = strip(s.laid);
    const held = template.places.find(e => e.children?.length);
    const bare = template.places.find(e => !e.children?.length);
    const labels = roots.filter(e => /^(weapon|relic) slot \d+$/.test(e.name));
    const occupancy = labels.map(e => {
      const [kind,,number] = e.name.split(' ');
      return (kind === 'weapon' ? state.build.weapons : state.build.relics)[Number(number)-1];
    });
    const rack = slots.map((item, n) => {
      const at = items.indexOf(item), slot = occupancy[n];
      const rule = legacy ? slot ? held : bare : wave.elements.find(e => e.name === labels[n]?.name);
      const expectedAlpha = rule && !rule.hidden ? rule.opacity ?? 1 : null;
      const owner = legacy ? liveStrip.places[n] : labels[n];
      const ownership = legacy ? 'build strip slot ' + (n+1) + ', ' + (slot?.item ?? 'empty') : labels[n]?.name;
      const geometry = legacy ? template.places[n]?.box : rule?.box;
      const { panel, line } = liveStrip;
      const source = legacy && panel && line && owner ? { ...s.laid,
        elements: [{ ...panel, children: [{ ...line, children: [owner] }] }] }
        : !legacy && owner ? { ...wave, elements: [owner] } : null;
      // A contiguous, independently composed subtree may cover its own slot
      // with its art and pips. No later painter gets that exemption.
      const isolated = source ? compose(source, lay, { ...options, overScene: true }).items : [];
      const start = isolated.findIndex(isSlot);
      const own = start >= 0 ? isolated.slice(start) : [];
      const exact = own.length > 0 && own.filter(isSlot).length === 1
        && same(own, items.slice(at, at + own.length));
      const above = items.flatMap((v,j) => j >= at + own.length && v.alpha > 0
        && overlap(v.rect,item.rect) && (!v.clip || overlap(v.clip,item.rect)) ? [j] : []);
      const art = own.flatMap(t => t.kind !== 'text' && t.art ? [t.art.address] : []);
      const resolved = own.every(t => visible(t) && t.kind !== 'text'
        && (t.art ? !!t.art.address : resolvePiece(COMMITTED, t.piece, t.rect).kind !== 'stand_in'));
      const matches = !!owner && !owner.hidden && owner.name === ownership && owner.part === SLOT_PART
        && !!geometry && same(owner.box,geometry) && (owner.opacity ?? 1) === expectedAlpha
        && (slot ? same(art,['assets/items/' + slot.item + '.webp']) : own.length === 1 && !art.length);
      const clear = visible(item) && !item.fade && !item.ends && item.alpha === expectedAlpha
        && exact && !above.length && resolved && matches;
      return { n, at, owner: owner?.name, occupancy: slot?.item ?? null, art, rect:item.rect, clip:item.clip ?? null,
        alpha:item.alpha, expectedAlpha, own:own.length, exact, above, resolved, matches, clear };
    });
    const disjoint = slots.every((v,i) => slots.slice(i+1).every(t => !overlap(t.rect,v.rect)));
    const parents = legacy ? liveStrip.hidden.every(v => v === false) && liveStrip.opacity.every(v => v === 1)
      && same(template.panel?.box,liveStrip.panel?.box) && same(template.line?.box,liveStrip.line?.box)
      && liveStrip.places.length === labels.length && !native : slots.length === 0 || native;
    const independent = parents && disjoint && labels.length === 12 && new Set(labels.map(e => e.name)).size === 12
      && rack.every(v => v.clear) && (slots.length === 0 || slots.length === labels.length);
    audit.push({ phase, admitted: admission.current && admission.settled, independent });
    if (onFirst && slots.length) expect(native).toBe(true);
    {
      const tag = 'run.card.badge_new', line = 'run.card.rank_new';
      const laidRows = s.laid.elements.filter(e => !e.hidden && e.role === 'row' && e.name.startsWith('card '));
      const matches = (r: Rect, b: Rect) => ['x','y','width','height'].every(k =>
        Math.abs(r[k as keyof Rect] - b[k as keyof Rect]) < 0.001);
      const caption = words(tag);
      expect(caption).toBe(words(line));
      expect(laidRows).toHaveLength(overlay.cards.length);
      const all = items.flatMap((t,i) => t.kind === 'text' && t.text === caption && t.alpha*t.color.alpha > 0 ? [i] : []);
      const taken: number[] = [];
      const counts = laidRows.map((row, i) => {
        const card = overlay.cards[i]!;
        const owner = s.page.controls.filter(r => r.id === 'card:' + i && !r.unseen);
        const contactAt = owner.length === 1 && owner[0]!.enabled ? centre(s.page, 'card:' + i) : null;
        const target = contactAt && hit(s.page, contactAt);
        const [x,y,w,h] = row.box!;
        const outer = blockRect(lay, { x: x!, y: y!, width: w!, height: h! });
        const exact = owner.length === 1 && matches(owner[0]!.drawn, outer) && owner[0]!.name === row.name;
        if (phase !== 'initial') {
          const source = stockLayout!.elements.filter(e => !e.hidden && e.role === 'row' && e.name.startsWith('card '))[i]!;
          const expected = structuredClone(source);
          const ranks = expected.children!.filter(e => !e.hidden && e.text_key === line);
          const badges = expected.children!.filter(e => !e.hidden && e.text_key === tag);
          expect([ranks.length,badges.length]).toEqual([1,1]);
          const removed = row.children!.filter(e => e.text_key === line && e.hidden);
          if (removed.length === 1 && ranks.length === 1 && badges.length === 1 && card.isNew
              && !!card.item && !card.held && card.item !== state.meta.start.loan) {
            const [dx,dy,dw,dh] = ranks[0]!.box!;
            const box = blockRect(lay, { x:x!+dx!, y:y!+dy!, width:dw!, height:dh! });
            const printed = stock!.items.filter(v => v.kind === 'text' && matches(v.rect,box) && v.text === caption);
            expect(printed).toHaveLength(1);
            expect(items.filter(v => v.kind === 'text' && matches(v.rect,box))).toHaveLength(0);
            ranks[0]!.hidden = true;
          }
          expect(row).toEqual(expected);
          expect(s.page.controls).toEqual(stock!.controls);
        }
        const cells = (row.children ?? []).filter(e => !e.hidden && (e.text_key === tag || e.text_key === line));
        const parts = cells.map(e => {
          const [dx,dy,dw,dh] = e.box!;
          const box = blockRect(lay, { x: x!+dx!, y: y!+dy!, width: dw!, height: dh! });
          const span = wordWidth(e,s.laid);
          const ix = all.filter(n => matches(items[n]!.rect,box));
          taken.push(...ix);
          const at = ix[0] ?? -1, t = items[at];
          const above = at < 0 ? [] : items.flatMap((v,j) => {
            if (j <= at || !(v.alpha > 0) || !overlap(box,v.rect) || (v.clip && !overlap(box,v.clip))) return [];
            if (v.kind === 'text' ? !v.icon && !(v.color.alpha > 0 && v.text.trim()) :
              !v.art && !v.piece && !v.wash && !v.glow && !v.fill && !v.stroke) return [];
            return [{j, kind:v.kind === 'text' ? v.text : v.piece?.part ?? v.kind, box:v.rect,
              covers:inside(box,v.rect), alpha:v.alpha}];
          });
          const fit = span !== null && span > 0 && span <= dw!;
          const solid = t?.kind === 'text' && t.alpha === 1 && t.color.alpha > 0 && t.sizePx > 0
            && visible(t) && !t.fade && !t.ends && !t.clip && !t.turn;
          const clear = exact && ix.length === 1 && fit && solid && above.length === 0;
          return { role:e.text_key === tag ? 'badge' : 'rank', box, span, fit, ix, solid, clear, above,
            alpha:t?.kind === 'text' ? [t.alpha,t.color.alpha,t.sizePx] : null, clip: t?.clip ?? null };
        });
        const count = parts.filter(v => v.clear).length;
        const separate = parts.every((u,k) => parts.slice(k+1).every(v => !overlap(u.box,v.box)));
        const eligible = card.isNew && !!card.item && !card.held && card.item !== state.meta.start.loan;
        console.log('PARCHMENT654',JSON.stringify({pct,phase,host:s.host,presented,direct:!s.frame,sent:sent===s.page,
          i,card:card.item,row:row.name,outer,exact,eligible,parts,separate,count,
          hit:owner[0]?.hit,contactAt,target:target?.id}));
        expect(target).toBe(owner[0]);
        expect([eligible, exact, separate, parts.every(v => v.clear), parts.filter(v => v.role === 'badge').length])
          .toEqual([true, true, true, true, 1]);
        return count;
      });
      expect(taken.sort((a,b) => a-b)).toEqual(all);
      if (phase === 'initial') expect(counts).toEqual([1,1,1]);
      else readings.push({ phase, slots: slots.length, counts });
      console.log('PAGE654', JSON.stringify({ pct, phase, counts, native, slots: slots.length,
        admission, legacy, parents, disjoint, independent, hidden:liveStrip.hidden, opacity:liveStrip.opacity,
        build: occupancy.map(slot => slot?.item ?? null), rack,
        stockSlots: stock?.items.filter(isSlot).length, credit: seen(), charge: state.charges.banish,
        mixed: command().mixed, keysThere, mouseAt, host: s.host, presented, lessons: lines(s.page) }));
    }
    return s.page;
  }
  const before = measure('initial');
  const geometry = (p: Composed) => p.controls.map(t => [t.id,t.name,t.enabled,t.unseen,t.hit,t.drawn]);
  function contact(id: string, kind: 'read' | 'slide' | 'tap' | 'pick') {
    const e = finger(), p = e.pointerId, at = centre(shown!.page, id);
    const final = kind === 'pick';
    margin.down(e, at);
    expect(c.pressed(at)).toBe(true);
    const gate = route.down(e, at);
    expect(gate).not.toBeNull();
    const prior = lastDevice === 'pointer' && fingerLast;
    lastDevice = 'pointer';
    c.setRideDevice('touch');
    if (!gate) touch = rest || !prior ? null : tabletTouch(c, e, current!.page, current!.frame, at);
    fingerLast = true;
    refresh();
    const row = hit(refresh().page, at)!;
    expect(row.id).toBe(id);
    const landing = gate?.(e, at, row);
    if (gate) expect(landing).toBeTruthy();
    expect(c.handRest(row)).toBe(true);
    if (landing) touch = landing.touch;
    taps.begin({ pointer: p, ...at, id, screen: screenKey(), along: (at.x - row.drawn.x) / row.drawn.width });
    rest = { pointer: p, id, enabled: row.enabled, allow: landing?.allow };
    expect(hit(shown!.page, at, true)?.id).toBe(id);
    expect(taps.waiting(p)).toMatchObject({ pointer: p, id, ...at, screen: screenKey() });
    expect([isPicking(), lifts.holds('ArrowRight'), state.run.gateTick >= h.inputFrom]).toEqual([false, false, true]);
    if (final) {
      const held = paint();
      expect(lines(held)).toEqual(pair);
      expect(geometry(held)).toEqual(geometry(replacement));
      expect([state.charges.banish, seen(), picks()]).toEqual([0, [], []]);
    }
    const long = kind === 'read';
    if (long) {
      c.handRested(seconds);
      expect(c.ui().handDetail).toEqual(id.startsWith('card:') ? { card: Number(id.slice(5)) } : { tool: row.name });
      const sheet = paint();
      expect(lines(sheet)).toEqual(pair);
      expect(geometry(sheet)).toEqual(geometry(before));
      details.add(JSON.stringify(sheet.items));
    }
    let end = at;
    if (kind === 'slide' || (long && id === 'card:1')) {
      end = long ? centre(before, 'card:0') : { x: at.x + row.hit.width, y: at.y };
      margin.move({ ...e, buttons: 1 }, mouseAt);
      expect(stays(p, end)).toBe(false);
      if (long) expect(c.ui().handDetail).toEqual({ card: 1 });
      if (long) {
        step();
        expect(lines(paint())).toEqual(pair);
        expect(c.ui().handDetail).toEqual({ card: 1 });
      }
    }
    let landings = 0;
    margin.up(e, true);
    const held = rest;
    rest = null;
    stays(p, end);
    const tap = releaseHand(c, taps, held, p, true, long ? seconds : 0, point => {
      const r = hit(refresh().page, point);
      if (final) {
        expect(r?.id).toBe(id);
        landings++;
      }
      return r && held.allow && !held.allow(e, r) ? null : r;
    }, end);
    expect(c.ui().handDetail).toBeNull();
    if (long || kind === 'slide') {
      expect(tap).toBeNull();
      expect(lines(paint())).toEqual(pair);
      expect([h.cards, state.charges, seen(), picks()]).toEqual([cards, cost, [], []]);
      return;
    }
    expect(tap?.id).toBe(id);
    focus.press(c.screen(), id);
    expect(c.act(id, tap!.along)).toBe(id === banish ? 'screen' : 'input');
    if (final) {
      expect(landings).toBe(2);
      expect(lines(paint())).toEqual(pair);
    }
  }
  for (const id of reads) {
    contact(id, 'read');
    if (id === 'card:0') contact(id, 'slide');
  }
  expect(details.size).toBe(7);
  const roll = () => handPressKey(c.screen(), state.run.overlay);
  {
    // A Core + host event-order harness, not browser dispatch. Coordinates
    // are the first clear eighth-grid point and actual card centre from
    // the same page, as in the 545 read. Keep the point after release.
    const page = refresh().page, on = centre(page, 'card:1');
    const grid = Array.from({ length: 49 }, (_, i) => ({
      x: lay.widthPx * (1 + Math.floor(i / 7)) / 8, y: lay.heightPx * (1 + i % 7) / 8,
    }));
    const free = grid.find(pt => !hit(page, pt, true))!;
    expect(free).toBeDefined();
    Object.assign(off, free);
    const mouse = { pointerId: 1, pointerType: 'mouse', isPrimary: true };
    const originalDeal = roll(), turns = c.turnsLaid();
    const intact = () => {
      expect(state.run.overlay).toBe(h);
      expect([roll(), c.turnsLaid(), h.cards, h.banishAsk, h.op, state.charges, seen(), picks(), ready()])
        .toEqual([originalDeal, turns, cards, null, 1, cost, [], [], true]);
      expect(c.handSubmittedPair()).toBe(true);
    };
    function motion(at: Point, buttons: number) {
      mouseAt = at;
      fingerLast = false;
      const row = hit(current!.page, at);
      c.restOn(row?.id ?? null, 'mouse');
      margin.move({ ...mouse, buttons }, mouseAt);
      inputs.push({ phase: 'move', buttons, at, owner: row?.id ?? null, keysThere, pick });
    }
    function pictures(count: number) {
      for (let i = 0; i < count; i++) { step(); paint(); intact(); }
    }
    motion(on, 0);
    pictures(1);
    expect([c.ui().handFocus, ring]).toEqual([{ card: 1 }, null]);
    {
      motion(off, 0);
      pictures(1);
      expect([c.ui().handFocus ?? null, hit(shown!.page, off, true)]).toEqual([null, null]);
      const code = 'ArrowRight', keys = new KeySteer();
      margin.keyDown(code);
      expect(c.pressed()).toBe(true);
      lastDevice = 'keys';
      c.setRideDevice('keys');
      keysThere = true;
      c.setAttached({ keyboard: true });
      keys.press(code, c.bindings());
      const intent = keyIntent(code, 'hand', false, c.bindings());
      expect(intent?.kind).toBe('focus');
      takeIntent(c, focus, refresh().page.controls, intent!);
      keys.release(code);
      margin.keyUp(code);
      expect([keys.steer(), lifts.holds(code)]).toEqual([{ x: 0, y: 0 }, false]);
      pictures(1);
      expect([ringId, c.ui().handFocus, mouseAt]).toEqual(['card:1', { card: 1 }, off]);
      expect(ring).not.toBeNull();
      inputs.push({ code, intent, ring, ringId, mouseAt, keysThere });
    }
    {
      motion(on, 0);
      const down = { ...mouse, type: 'pointerdown', button: 0, buttons: 1 };
      const observed = margin.down(down, on);
      expect(c.turnsLaid()).toBe(turns);
      expect(c.pressed()).toBe(true);
      expect(route.down(down, on)).toBeUndefined();
      const priorFinger = currentDevice() === 'pointer' && fingerLast;
      lastDevice = 'pointer';
      c.setRideDevice('touch');
      touch = !priorFinger || rest ? null : tabletTouch(c, down, current!.page, current!.frame, on);
      fingerLast = false;
      mouseAt = { ...on };
      const row = hit(refresh().page, on)!;
      expect([down.button, row.id, ready()]).toEqual([0, 'card:1', true]);
      c.handFocus(row);
      expect(c.ui().handFocus).toEqual({ card: 1 });
      pick = { pointer: down.pointerId, id: row.id, deal: roll(), along: (on.x - row.drawn.x) / row.drawn.width };
      observed?.(pick);
      const held = pick;
      pictures(4);
      expect([isPicking(), taps.other(Number.NaN), ring, hit(shown!.page, on)?.id]).toEqual([true, false, null, held.id]);
      motion(off, 1);
      const up = { ...mouse, type: 'pointerup', button: 0, buttons: 0 };
      const retired = margin.up(up, up.type === 'pointerup');
      expect([c.turnsLaid(), held.pointer, up.button, up.buttons, mouseAt, ready()]).toEqual([turns, up.pointerId, 0, 0, off, true]);
      const was = pick;
      pick = null;
      expect(c.pressed()).toBe(true);
      expect(was.deal).toBe(roll());
      const atLift = refresh().page, released = hit(atLift, off);
      if (released && released.id === was.id) {
        focus.press(c.screen(), released.id);
        c.act(released.id, was.along);
      }
      if (released === null) retired?.(was, off);
      expect([released, hit(atLift, off, true), isPicking()]).toEqual([null, null, false]);
      inputs.push({ phase: 'retired', up, was, keysThere, mouseAt, focus: c.ui().handFocus });
      pictures(4);
      expect([c.ui().handFocus ?? null, ring, mouseAt]).toEqual([null, null, off]);
    }
    intact();
    expect([keysThere, mouseAt, command().mixed, isPicking(), lifts.holds('ArrowRight')]).toEqual([true, off, true, false, false]);
    expect(hit(refresh().page, off, true)).toBeNull();
    inputs.push({ phase: 'before-touch', mouseAt, keysThere, gate: state.run.gateTick, from: h.inputFrom });
  }
  expect([picks(), h.cards, state.charges, seen()]).toEqual([[], cards, cost, []]);
  function ask() {
    contact(banish, 'tap');
    paint();
    contact('card:' + index, 'tap');
    advance(() => c.screen().id === 'banish_confirm' && ready());
    expect(h.banishAsk).toBe(index);
    paint();
  }
  function answer(id: string, kind: 'tap' | 'slide' | 'outside') {
    const slide = kind === 'slide';
    const e = finger(), p = e.pointerId, at = centre(shown!.page, id);
    margin.down(e, at);
    expect(c.pressed(at)).toBe(true);

    expect(route.down(e, at)).toBeUndefined();
    c.setRideDevice('touch');
    touch = tabletTouch(c, e, current!.page, current!.frame, at);
    const row = hit(refresh().page, at)!;
    expect(c.handRest(row)).toBe(false);
    const prompt = screenKey(), deal = JSON.stringify(h);
    answering = true;
    taps.begin({ pointer: p, id: row.id, screen: prompt, ...at, along: (at.x - row.drawn.x) / row.drawn.width });
    if (kind !== 'outside' && (slide || id === cancel)) {
      step();
      paint();
    }
    expect([h.banishAsk, h.cards, state.charges, seen(), picks()]).toEqual([index, cards, cost, [], []]);
    const buttons = shown!.page.controls.filter(b => b.id === confirm || b.id === cancel);
    expect(buttons).toHaveLength(2);
    const outside = Array.from({ length: 81 }, (_, n) => ({
      x: Math.round(lay.widthPx * (1 + Math.floor(n / 9)) / 20) * 2,
      y: Math.round(lay.heightPx * (1 + n % 9) / 20) * 2,
    })).map(point => ({ point, distance: Math.min(...buttons.map(({ hit: b }) => Math.hypot(
      Math.max(b.x-point.x, 0, point.x-b.x-b.width), Math.max(b.y-point.y, 0, point.y-b.y-b.height)))) }))
      .filter(v => v.distance >= 24 * c.window().deviceScale && !hit(shown!.page, v.point))
      .sort((a,b) => b.distance - a.distance)[0];
    const end = kind === 'outside' ? outside!.point : slide ? { x: at.x + 2 * row.hit.width, y: at.y } : at;
    if (slide) margin.move({ ...e, buttons: 1 }, mouseAt);
    if (slide) expect(stays(p, end)).toBe(false);
    margin.up(e, true);
    answering = false;
    if (!taps.waits(p)) { expect(slide).toBe(true); return; }
    const staysHere = stays(p, end);
    const lifted = taps.lift(p);
    taps.drop();
    if (kind === 'outside') {
      expect([staysHere, lifted, hit(shown!.page,end), JSON.stringify(h)]).toEqual([false, null, null, deal]);
      inputs.push({ phase: 'outside-up', at, end, clearance: outside!.distance });
      return;
    }
    if (!lifted || !staysHere) throw new Error('Fresh prompt tap did not survive');
    expect(c.pressed()).toBe(true);
    expect([screenKey(), JSON.stringify(h), state.run.overlay === h, hit(refresh().page, end)?.id, lifted.id])
      .toEqual([prompt, deal, true, id, id]);
    focus.press(c.screen(), id);
    expect(c.act(id, lifted.along)).toBe('input');
    step();
  }
  ask();
  answer(cancel, 'tap');
  advance(() => h.banishAsk === null && ready());
  expect([state.charges, h.cards, h.op, seen()]).toEqual([cost, cards, 1, []]);
  paint();
  ask();
  answer(confirm, 'slide');
  expect([h.banishAsk, state.charges, h.cards]).toEqual([index, cost, cards]);
  const buttons = geometry(paint());
  answer(confirm, 'outside');
  for (let i = 0; i < 4; i++) {
    step();
    expect(geometry(paint())).toEqual(buttons);
    expect([h.banishAsk, state.charges, h.cards, seen(), picks()]).toEqual([index, cost, cards, [], []]);
  }
  answer(confirm, 'tap');
  expect(c.ui().handMoment).toMatchObject({ name: 'swap', by: 'confirm', chosen: index });
  paint();
  advance(ready);
  expect([h.handNo, h.op, h.banishAsk, state.build.banished, state.charges]).toEqual([1, 2, null,
    [cards[index]!.item], { ...cost, banish: 0 }]);
  expect(h.cards.filter((_, i) => i !== index)).toEqual(cards.filter((_, i) => i !== index));
  expect(h.cards[index]!.item).not.toBe(cards[index]!.item);
  expect(firstHandLesson(state, c.ui())?.keys).toEqual(pair);
  expect([seen(), picks()]).toEqual([[], []]);
  const replacement = measure('refill');
  const proof = shown!;
  expect(proof.frame?.current(proof.file, replacement)).toBe(true);
  contact('card:0', 'pick');
  advance(() => state.run.overlay?.kind !== 'hand');
  expect(proof.frame?.current(proof.file, replacement)).toBe(false);
  expect([credited, seen(), picks(), state.charges]).toEqual([[pair], pair, [0], { ...cost, banish: 0 }]);
  expect(state.build.weapons.map(w => w.item)).toContain('knight_lance');
  earnNext(c);
  measure('next');
  expect([hand(c)?.handNo, hand(c)?.op, command().mixed]).toEqual([2,1,true]);
  // Negative controls on the earned hand. No cached replacement or old
  // release may outlive a loss, a reset or a held key.
  function ordinary() {
    const p = refresh();
    expect(p.host).toBe('ordinary');
    expect(p.page.items).toEqual(stock!.items);
    expect(p.page.controls).toEqual(stock!.controls);
    expect([credited, seen(), picks(), state.charges.banish]).toEqual([[pair], pair, [0], 0]);
  }
  if (pct === 100) {
    losses++;
    ordinary();
  } else {
    margin.keyDown('ArrowRight');
    ordinary();
    margin.keyUp('ArrowRight');
    ordinary();
  }
  margin.reset();
  ordinary();
  console.log('JOURNEY654', JSON.stringify({ pct, readings, inputs, credits: credited, picks: picks(),
    charge: state.charges.banish, keysThere, details: details.size,
    negatives: pct === 100 ? ['cold','loss','reset'] : ['cold','held','released','reset'] }));
  expect(audit).toEqual(['initial','refill','next'].map(phase => ({ phase, admitted:true, independent:true })));
  expect(readings, 'Parchment visible equipment and one clear New per eligible row').toEqual([
    { phase: 'refill', slots: 12, counts: [1,1,1] },
    { phase: 'next', slots: 12, counts: [1,1,1] },
  ]);
}
function hand(c: Core) {
  const h = c.state()!.run.overlay;
  return h?.kind === 'hand' ? h : null;
}
function until(c: Core, done: () => boolean) {
  for (let n = 0; !done() && n < handLimit() && !c.state()!.run.end; n++) c.step();
  expect(done()).toBe(true);
}
const settled = (c: Core) => !!hand(c) && c.ui().handMoment?.name === 'rest' && c.state()!.run.gateTick >= hand(c)!.inputFrom;
// The second hand is earned by pursuing gems. No queue, charge, build,
// seed outcome, lesson or time is written by the test.
function earnNext(c: Core) {
  const s = c.state()!, { level, current } = s.xp;
  let gained = 0;
  c.onStep = (_, events) => { for (const e of events) if (e.type === 'xpGained') gained += e.amount; };
  until(c, () => {
    if (hand(c)) return true;
    let least = Infinity, x = 0, y = 0;
    for (const gem of s.field.gems) {
      const dx = gem.pos.x - s.rider.pos.x, dy = gem.pos.y - s.rider.pos.y, d = Math.hypot(dx, dy);
      if (d && d < least) { least = d; x = dx / d; y = dy / d; }
    }
    c.steer(Math.round(x * STEER_GRID), Math.round(y * STEER_GRID));
    return false;
  });
  c.steer(0, 0);
  until(c, () => settled(c));
  expect(gained).toBeGreaterThan(0);
  expect(current + gained).toBeCloseTo(xpNeed(level) + s.xp.current);
  expect([s.xp.level, hand(c)!.handNo]).toEqual([3, 2]);
}
it('Parchment ownership 100 audits admitted rack and face ink on both mixed deals', () => flow(100));
it('Parchment ownership 125 audits admitted rack and face ink on both mixed deals', () => flow(125));
