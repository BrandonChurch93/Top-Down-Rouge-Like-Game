// 037:6, 056. The normal live selector on an earned first hand, not an
// opt-in field. Model the synchronous full-kit submit, not a GPU readback.
import './fit/limit-loop';
import { beforeAll, expect, it } from 'vitest';
import { createCore, releaseHand, type Core } from '../../src/app/core';
import { filigree } from '../../src/app/hand-filigree';
import { marginalia } from '../../src/app/hand-marginalia';
import type { HandFrame } from '../../src/app/hand-submit';
import { tabletRoute, tabletTouch, tabletThumbs, type TabletLift } from '../../src/app/hand-terrace';
import { Focus } from '../../src/app/inputs/intents';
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
import { handLimit, layoutFile, SEED, windowOf } from '../app/helpers';

type Input = ReturnType<Parameters<typeof filigree>[1]['command']>;
type Point = { x: number; y: number };
type Shot = { file: LayoutFile; laid: LayoutFile; page: Composed; frame: HandFrame | null;
  key: string; host: string; serial: number };
const pair = [FIRST_CARD, CARD_TOOLS];
const banish = 'run.card.tool_banish';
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
  const gaps: string[] = [];
  const issues: string[] = [];
  const tracked: string[] = [];
  let stock: Composed | null = null, stockLayout: LayoutFile | null = null;
  const carried = layoutFile('level_up', 'hand_standard', 'ipad', pct / 100);
  const c = createCore({ seed: SEED, window: windowOf('ipad'), handMoment: true });
  c.setTextSize(pct);
  const lay = c.layout(), taps = new TapWatch(), focus = new Focus();
  const stick = playerStick(k => c.store.setting(k)), thumbs = new Thumbs(1, k => c.store.setting(k));
  stick.fit(lay.scale * c.window().deviceScale);
  thumbs.fit(lay.scale * c.window().deviceScale);
  let current: Shot | undefined, shown: Shot | undefined, serial = 0, pointer = 1;
  let touch: Input['touch'] = null, fingerLast = false, mouseAt: Point | null = null;
  let rest: (NonNullable<Input['rest']> & { allow?: TabletLift }) | null = null;
  // No pad, mouse button, pending pick or drag.
  const losses = 0, keysThere = false;
  let answering = false;
  const command = (): Input => ({ lastDevice: 'pointer', fingerLast, rest, touch, taps,
    mixed: answering || keysThere || mouseAt !== null || tabletThumbs(thumbs) });
  const live = () => ({ input: command(), page: current?.page ?? null, frame: current?.frame ?? null, stale: false });
  const route = tabletRoute(c, live), surface = {};
  const margin = marginalia(c, () => ({ ...live(), surface, losses, pick: null,
    blocked: answering || tabletThumbs(thumbs) || stick.pointer !== null, keysThere, mouseAt }));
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
    const plan = choice?.fitted ?? mixed?.plan ?? null;
    expect(JSON.stringify([ordinary,room.file]) === before).toBe(true);
    stockLayout = hand ? structuredClone(ordinary) : null;
    stock = hand ? make(ordinary) : null;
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
  function step() {
    if (c.state()?.run.overlay?.kind === 'hand' && current)
      c.handFocus(mouseAt && !fingerLast ? hit(current.page, mouseAt, true) : null);
    c.step();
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
  const picks = () => c.replay()!.inputs.filter(i => i.type === 'pick').length;
  const ready = () => state.run.gateTick >= h.inputFrom && c.ui().handMoment?.name === 'rest';
  const screenKey = () => c.screen().id + '/' + c.screen().moment;
  const advance = (done: () => boolean) => {
    for (let i = 0; !done() && i < handLimit(); i++) step();
    expect(done()).toBe(true);
  };
  expect([state.clock.tick, h.handNo, h.op, cards[1]?.item, cost.banish]).toEqual([621, 1, 1, 'blight_curse', 1]);
  function paint(phase: string) {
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
    const text = (page: Composed) => page.items.flatMap(t => t.kind === 'text' && t.alpha * t.color.alpha > 0
      ? [norm(t.text)] : []);
    const stable = overlay?.kind === 'hand' && overlay.handNo === 1 && c.ui().handMode === 'pick'
      && c.ui().handMoment?.name === 'rest' && c.screen().moment === 'hand_standard';
    // firstTabletCaption already retires the interior word on the held
    // 100% and 125% opening deals. Bind the identical disk file separately: it has
    // no held identity and must still print BOTH labels. Neither this
    // reference nor a reconstruction of it goes to the selector or seal.
    const reference = (stable || phase === 'next') ? overRide(bound('level_up', carried, state, c.ui(), true,
      m => loadedLayout('level_up', m, 'ipad', pct), c.view(), c.flashing())) : null;
    const dual = reference && compose(reference, lay, { ...options, overScene: true });
    // Direct selection, prompt, transition and second hand are independent observations, not receipts.
    if (stable) {
      tracked.push(phase);
      const both = phase === 'initial' || overlay.op === 2;
      expect.soft(pair.filter(shownText)).toEqual(both ? pair : [FIRST_CARD]);
      expect.soft([firstHandLesson(state, c.ui())?.keys, c.handSubmittedPair(), seen(), picks(), state.charges.banish])
        .toEqual([pair, true, [], 0, overlay.op === 1 ? 1 : 0]);
      expect.soft(focusNow).toEqual(phase === 'hover' ? { card: 1 } : null);
      expect.soft(command().mixed).toBe(phase !== 'initial');
      if (phase !== 'initial') {
        expect.soft(s.page.controls).toEqual(stock!.controls);
        // Every stock label except a certified same-row interior duplicate.
        // The unchanged badge and every other child are checked below.
        const remaining = text(s.page);
        const ranks = s.laid.elements.flatMap(r => r.role === 'row' && r.name.startsWith('card ')
          ? (r.children ?? []).filter(k => k.hidden && k.text_key === 'run.card.rank_new') : []);
        for (const _ of ranks) remaining.push(norm(words('run.card.rank_new')));
        for (const label of text(dual!)) {
          const pos = remaining.indexOf(label);
          if (pos >= 0) remaining.splice(pos, 1);
          else expect.soft(label, 'Dropped ' + phase).toBeUndefined();
        }
        expect.soft(remaining).toEqual(overlay.op === 2 ? [norm(words(CARD_TOOLS))] : []);
      }
      if (!presented || !native || slots.some(t => t.alpha !== 1)) gaps.push(phase);
    }
    // Distinct semantic labels: a rim badge, and a word beside the rank pips.
    // Do not assign a sheet, intro, dimmed prompt or swap to an uncovered row.
    if (overlay?.kind === 'hand' && (stable || phase === 'next')) {
      const tag = 'run.card.badge_new', line = 'run.card.rank_new';
      const laidRows = s.laid.elements.filter(e => !e.hidden && e.role === 'row' && e.name.startsWith('card '));
      const matches = (r: Rect, b: Rect) => ['x','y','width','height'].every(k =>
        Math.abs(r[k as keyof Rect] - b[k as keyof Rect]) < 0.001);
      const caption = words(tag);
      expect.soft(caption).toBe(words(line));
      expect.soft(laidRows).toHaveLength(overlay.cards.length);
      expect(s.file).toBe(loadedLayout('level_up', 'hand_standard', 'ipad', pct));
      expect(s.file).not.toBe(carried);
      expect(s.file).toEqual(carried);
      expect(s.laid).not.toBe(s.file);
      const early = (pct === 100 || pct === 125) && overlay.handNo === 1 && overlay.op === 1;
      const host = phase === 'initial' ? 'tablet' : phase === 'next' || (pct === 125 && overlay.op === 1)
        ? 'ordinary' : 'margin';
      expect([s.host, presented, !!s.frame]).toEqual([host, phase !== 'next', phase !== 'next']);
      const baseline = structuredClone(reference!);
      const originals = baseline.elements.filter(e => !e.hidden && e.role === 'row' && e.name.startsWith('card '));
      expect(originals).toHaveLength(overlay.cards.length);
      const drop = new Set<Item>();
      for (const [i, row] of originals.entries()) {
        const card = overlay.cards[i]!;
        expect([row.name, card.isNew, !!card.held, card.item === state.meta.start.loan])
          .toEqual(['card ' + card.item, true, false, false]);
        const [x,y,w,h] = row.box!;
        const outer = blockRect(lay, { x, y, width: w, height: h });
        const boxes: Rect[] = [];
        for (const key of [line, tag]) {
          const cells = row.children!.filter(e => e.text_key === key);
          expect(cells).toHaveLength(1);
          const cell = cells[0]!;
          expect(cell.hidden).not.toBe(true);
          const [dx,dy,width,height] = cell.box!;
          const box = blockRect(lay, { x: x + dx, y: y + dy, width, height });
          expect(inside(box, lay.safe) && !boxes.some(b => overlap(box, b))).toBe(true);
          boxes.push(box);
          const print = dual!.items.filter(v => v.kind === 'text' && matches(v.rect, box) && v.text === caption
            && visible(v) && v.alpha === 1 && v.color.alpha > 0 && v.sizePx > 0 && !v.clip && !v.fade && !v.ends);
          expect(print).toHaveLength(1);
          if (key === line) {
            expect(inside(box, outer)).toBe(true);
            if (early) { cell.hidden = true; drop.add(print[0]!); }
          } else {
            expect(box.y).toBeLessThan(outer.y);
            expect(overlap(box, outer)).toBe(true);
          }
        }
      }
      expect(drop.size).toBe(early ? overlay.cards.length : 0);
      expect(stockLayout).toEqual(baseline);
      expect(stock!.controls).toEqual(dual!.controls);
      expect(stock!.items).toEqual(dual!.items.filter(v => !drop.has(v)));
      const all = items.flatMap((t,i) => t.kind === 'text' && t.text === caption && t.alpha*t.color.alpha > 0 ? [i] : []);
      const taken: number[] = [];
      const counts = laidRows.map((row, i) => {
        const card = overlay.cards[i]!;
        const owner = s.page.controls.filter(r => r.id === 'card:' + i && !r.unseen);
        const [x,y,w,h] = row.box!;
        const outer = blockRect(lay, { x: x!, y: y!, width: w!, height: h! });
        const exact = owner.length === 1 && matches(owner[0]!.drawn, outer) && owner[0]!.name === row.name;
        if (phase !== 'initial') {
          const source = reference!.elements.filter(e => !e.hidden && e.role === 'row' && e.name.startsWith('card '))[i]!;
          const expected = structuredClone(source);
          const ranks = expected.children!.filter(e => !e.hidden && e.text_key === line);
          const badges = expected.children!.filter(e => !e.hidden && e.text_key === tag);
          expect.soft([ranks.length,badges.length]).toEqual([1,1]);
          const removed = row.children!.filter(e => e.text_key === line && e.hidden);
          expect.soft(removed).toHaveLength(1);
          if (removed.length === 1 && ranks.length === 1 && badges.length === 1 && card.isNew
              && !!card.item && !card.held && card.item !== state.meta.start.loan) {
            const [dx,dy,dw,dh] = ranks[0]!.box!;
            const box = blockRect(lay, { x:x!+dx!, y:y!+dy!, width:dw!, height:dh! });
            const printed = dual!.items.filter(v => v.kind === 'text' && matches(v.rect,box) && v.text === caption);
            expect.soft(printed).toHaveLength(1);
            expect.soft(stock!.items.filter(v => v.kind === 'text' && matches(v.rect,box))).toHaveLength(early ? 0 : 1);
            expect.soft(items.filter(v => v.kind === 'text' && matches(v.rect,box))).toHaveLength(0);
            ranks[0]!.hidden = true;
          }
          expect.soft(row).toEqual(expected);
          expect.soft(s.page.controls).toEqual(stock!.controls);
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
        console.log('SOLO633',JSON.stringify({pct,phase,host:s.host,presented,direct:!s.frame,sent:sent===s.page,
          i,card:card.item,row:row.name,outer,exact,eligible,parts,separate,count}));
        if (eligible && (count !== 1 || parts[0]?.role !== 'badge' || !separate || !exact || parts.some(v => !v.clear)))
          issues.push(phase + '/' + i + ':' + count + (parts.some(v => !v.clear) ? '?' : ''));
        return count;
      });
      console.log('SOLOTOTAL633',JSON.stringify({pct,phase,counts,all,taken,receipt:presented,charge:state.charges.banish}));
      expect.soft(taken.sort((a,b) => a-b)).toEqual(all);
    }
    console.log('SOLOFLOW633', JSON.stringify({ pct, phase, focusNow, host: s.host, screen: screenKey(),
      mixed: command().mixed, staged: s.page.items.filter(isSlot).length, sent: slots.length, native,
      legacy: s.laid.elements.some(el => el.name === 'build strip panel' && !el.hidden && el.opacity !== 0),
      due: firstHandLesson(c.state()!, c.ui())?.keys ?? [],
      route: s.frame ? presented ? 'receipt' : 'unproved' : 'direct', lessons: pair.filter(shownText),
      submitted: c.handSubmittedPair(), seen: seen(), picks: picks(), charge: c.state()!.charges.banish,
      hand: overlay?.kind === 'hand' ? [overlay.handNo, overlay.op, overlay.banishAsk] : null,
      motion: c.ui().handMoment?.name, owner: rest?.id, mode: c.ui().handMode }));
    expect(sent).toBe(s.page);
    expect(COMMITTED_FAULTS).toEqual([]);
    return s.page;
  }
  const initial = paint('initial');
  expect(c.handSubmittedPair()).toBe(true);
  function move(at: Point, phase: string) {
    mouseAt = at;
    margin.move({ pointerType: 'mouse', pointerId: 1, isPrimary: true, buttons: 0 }, at);
    fingerLast = false;
    c.restOn(hit(current!.page, at)?.id ?? null, 'mouse');
    step();
    paint(phase);
    expect(command().mixed).toBe(true);
  }
  move(centre(initial, 'card:1'), 'hover');
  move({ x: 0, y: 0 }, 'off');
  function tap(id: string, phase: string, prompt = false) {
    const e = finger(), p = e.pointerId, at = centre(shown!.page, id);
    margin.down(e, at);
    expect(c.pressed(at)).toBe(true);
    const gate = route.down(e, at);
    expect(gate).not.toBeNull();
    c.setRideDevice('touch');
    if (!gate) touch = !fingerLast ? null : tabletTouch(c, e, current!.page, current!.frame, at);
    fingerLast = true;
    refresh();
    const row = hit(refresh().page, at)!;
    expect(row.id).toBe(id);
    const landing = gate?.(e, at, row);
    if (gate) expect(landing).toBeTruthy();
    expect(c.handRest(row)).toBe(!prompt);
    if (landing) touch = landing.touch;
    const key = screenKey(), deal = JSON.stringify(h);
    answering = prompt;
    taps.begin({ pointer: p, ...at, id, screen: key, along: (at.x - row.drawn.x) / row.drawn.width });
    if (!prompt) rest = { pointer: p, id, enabled: row.enabled, allow: landing?.allow };
    paint(phase + '-down');
    margin.up(e, true);
    answering = false;
    const held = rest; rest = null;
    expect(taps.stays(p, at.x, at.y, (x, y) => stick.rests(x, y))).toBe(true);
    const lifted = prompt ? taps.lift(p) : releaseHand(c, taps, held!, p, true, 0, point => {
      const r = hit(refresh().page, point);
      return r && held?.allow && !held.allow(e, r) ? null : r;
    }, at);
    if (prompt) {
      taps.drop();
      expect(c.pressed()).toBe(true);
      expect([key, JSON.stringify(h), state.run.overlay === h, hit(refresh().page, at)?.id]).toEqual([screenKey(), deal, true, id]);
    }
    expect(lifted?.id).toBe(id);
    focus.press(c.screen(), id);
    expect(c.act(id, lifted!.along)).toBe(id === banish ? 'screen' : 'input');
  }
  function ask(which: string) {
    tap(banish, which + '-tool');
    paint(which + '-select');
    tap('card:1', which + '-target');
    advance(() => c.screen().id === 'banish_confirm' && ready());
    expect([h.banishAsk, state.charges, seen(), picks()]).toEqual([1, cost, [], 0]);
    paint(which + '-prompt');
  }
  ask('first');
  tap('run.card.cancel', 'cancel', true);
  step();
  advance(() => h.banishAsk === null && ready());
  expect([h.cards, h.op, state.charges, seen(), picks()]).toEqual([cards, 1, cost, [], 0]);
  paint('cancel-rest');
  ask('fresh');
  tap('run.card.banish_confirm', 'confirm', true);
  step();
  expect(c.ui().handMoment).toMatchObject({ name: 'swap', by: 'confirm', chosen: 1 });
  paint('swap');
  advance(ready);
  expect([h.handNo, h.op, h.banishAsk, state.build.banished, state.charges, seen(), picks()])
    .toEqual([1, 2, null, ['blight_curse'], { ...cost, banish: 0 }, [], 0]);
  expect(h.cards[1]?.item).not.toBe('blight_curse');
  paint('refill');
  tap('card:0', 'pick');
  paint('queued');
  advance(() => state.run.overlay?.kind !== 'hand');
  expect([seen(), picks(), state.charges.banish]).toEqual([pair, 1, 0]);
  expect(state.build.weapons.map(w => w.item)).toContain('knight_lance');
  earnNext(c);
  paint('next');
  expect(tracked).toEqual(['initial', 'hover', 'off', 'first-tool-down', 'cancel-rest',
    'fresh-tool-down', 'refill', 'pick-down', 'queued']);
  expect([hand(c)?.handNo, hand(c)?.op, command().mixed]).toEqual([2, 1, true]);
  expect([seen(), picks(), state.charges.banish]).toEqual([pair, 1, 0]);
  expect(gaps, 'Stable first-hand submissions missing intact native equipment').toEqual([]);
  expect(issues, 'One clear New per eligible card; ? flags ambiguous ink').toEqual([]);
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
it('Opt-in mixed 100 shows one clear New per eligible card through the earned journey', () => flow(100));
it('Opt-in mixed 125 shows one clear New per eligible card through the earned journey', () => flow(125));
