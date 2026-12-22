// 037:6, 056. The normal live selector on an earned first hand, not an
// opt-in field. Model the synchronous full-kit submit, not a GPU readback.
import './fit/limit-loop';
import { beforeAll, expect, it } from 'vitest';
import { createCore, releaseHand } from '../../src/app/core';
import { filigree } from '../../src/app/hand-filigree';
import { marginalia } from '../../src/app/hand-marginalia';
import type { HandFrame } from '../../src/app/hand-submit';
import { tablet, tabletRoute, tabletTouch, tabletThumbs, terraceTouch, type TabletLift } from '../../src/app/hand-terrace';
import { Focus } from '../../src/app/inputs/intents';
import { TapWatch } from '../../src/app/inputs/tap';
import { playerStick, Thumbs } from '../../src/app/inputs/touch';
import { underBanner } from '../../src/app/leave-banner';
import { overRide, withPaintings } from '../../src/app/title-art';
import { settingNumber } from '../../src/data/index';
import { iconWidth } from '../../src/ui/beside';
import { bindHud } from '../../src/ui/bind';
import { firstHandLesson } from '../../src/ui/binders/first-hand-lesson';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { tracery } from '../../src/ui/binders/g2/hand-tracery';
import { CARD_TOOLS, FIRST_CARD, HAND_MOMENTS } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { compose, type Composed, type ComposeOptions, type Item } from '../../src/ui/compose';
import { topFileOf } from '../../src/ui/hud-top';
import { COMMITTED, COMMITTED_FAULTS, wellOf, lay as resolvePiece } from '../../src/ui/kit-register';
import { loadedLayout, loadLayout, type LayoutFile } from '../../src/ui/layouts';
import { widths } from '../../src/ui/own-words';
import { SLOT_PART } from '../../src/ui/strip-words';
import { pinnedRect, type Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, SEED, windowOf } from '../app/helpers';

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
const controls = (p: Composed) => p.controls.map(t => [t.id, t.name, t.enabled, t.unseen,
  t.hit, t.drawn, t.over.map(i => i.rect)]);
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
      ['teach_captions', HAND_MOMENTS.first], ['hud', 'hud_wave']] as const)
      await loadLayout(id, m, 'ipad', pct);
  }
});

function check(pct: number, mouseHistory: boolean, probe?: 'refusal' | 'cold' | 'lost' | 'key' | 'hidden') {
  const c = createCore({ seed: SEED, window: windowOf('ipad'), handMoment: true });
  c.setTextSize(pct);
  const lay = c.layout(), taps = new TapWatch(), focus = new Focus();
  const stick = playerStick(k => c.store.setting(k)), thumbs = new Thumbs(1, k => c.store.setting(k));
  stick.fit(lay.scale * c.window().deviceScale);
  thumbs.fit(lay.scale * c.window().deviceScale);
  let current: Shot | undefined, shown: Shot | undefined, serial = 0, pointer = 1;
  let touch: Input['touch'] = null, fingerLast = false, mouseAt: Point | null = null;
  let rest: (NonNullable<Input['rest']> & { allow?: TabletLift }) | null = null;
  // No pad, mouse button, pending pick, prompt or drag.
  let losses = 0, keysThere = false;
  const command = (): Input => ({ lastDevice: 'pointer', fingerLast, rest, touch, taps,
    mixed: keysThere || mouseAt !== null || tabletThumbs(thumbs) });
  const live = () => ({ input: command(), page: current?.page ?? null, frame: current?.frame ?? null, stale: false });
  const route = tabletRoute(c, live), surface = {};
  const margin = marginalia(c, () => ({ ...live(), surface, losses, pick: null,
    blocked: tabletThumbs(thumbs) || stick.pointer !== null, keysThere, mouseAt }));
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
    if (hand && probe === 'refusal') {
      expect(tracery(ordinary, draw, keyOf)).toBeNull();
      const baseline = tablet(ordinary, draw, keyOf);
      expect(!!choice?.fitted).toBe(!!baseline);
      const stock = make(baseline?.laid ?? ordinary), picked = make(choice?.fitted?.laid ?? ordinary);
      expect(picked.controls).toEqual(stock.controls);
      expect(picked.items.filter(isSlot).length).toBe(baseline && !same(picked.items, stock.items) ? 12 : 0);
      console.log('REFUSAL633', JSON.stringify({ cove: !!baseline, slots: picked.items.filter(isSlot).length }));
    }
    const plan = choice?.fitted ?? (hand && command().mixed ? margin.livePlan(ordinary, draw, keyOf, make) : null);
    if (hand && command().mixed) {
      const fresh = make(ordinary), chosen = make(plan?.laid ?? ordinary);
      expect.soft(chosen.controls).toEqual(fresh.controls);
      const first = chosen.items.findIndex(isSlot);
      if (first >= 0 && pct === 100) {
        const wave = topFileOf(lay, pct)!, boundRows = structuredClone(wave.elements);
        bindHud(boundRows, state!);
        const rows = make({ ...wave, elements: boundRows.filter(r => /^(weapon|relic) slot \d+$/.test(r.name)) });
        expect.soft([...chosen.items.slice(0, first), ...chosen.items.slice(first + rows.items.length)]).toEqual(fresh.items);
      }
    }
    let host = choice?.fitted ? 'tablet' : plan ? 'margin' : 'ordinary';
    let laid = plan?.laid ?? choice?.ordinary ?? ordinary;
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
    if (!s.frame) { route.leave(); shown = s; }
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
  // The adverse probe supplies a real Terrace observation, not Tracery's
  // Ride proof. No prior hand frame may be used to turn this into a press.
  touch = (probe === 'refusal' ? terraceTouch : tabletTouch)(c, first, title.page, title.frame, start);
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
  if (probe === 'refusal') {
    const shot = refresh(), at = centre(shot.page, banish);
    expect(tabletTouch(c, finger(), shot.page, shot.frame, at)).toBeNull();
    expect(c.handSubmittedPair()).toBe(false);
    if (shot.frame) route.submit(shot.frame, shot.page, { visible: () => false, render: v => v });
    expect(tabletTouch(c, finger(), shot.page, shot.frame, at)).toBeNull();
    expect([c.handSubmittedPair(), taps.other(Number.NaN), state.charges.banish, open.op]).toEqual([false, false, 1, 1]);
    return;
  }
  if (probe === 'cold') {
    mouseAt = { x: 0, y: 0 };
    fingerLast = false;
    margin.move({ pointerType: 'mouse', pointerId: 1, isPrimary: true, buttons: 0 }, mouseAt);
    c.restOn(null, 'mouse');
    step();
  }
  const hand = open, tick = state.clock.tick, initial = submit(), history: unknown[] = [];
  const deal = () => JSON.stringify([state.run.overlay, state.charges, state.build, c.replay()!.inputs]);
  const original = deal();
  function move(at: Point) {
    mouseAt = at;
    margin.move({ pointerType: 'mouse', pointerId: 1, isPrimary: true, buttons: 0 }, at);
    fingerLast = false;
    c.restOn(hit(current!.page, at)?.id ?? null, 'mouse');
    step();
    const { s, presented } = submit();
    history.push({ at, mixed: command().mixed, focus: c.ui().handFocus, host: s.host, presented });
  }
  if (mouseHistory) { move(centre(initial.s.page, 'card:1')); move({ x: 0, y: 0 }); }
  else for (let i = 0; i < 2; i++) { step(); submit(); }
  if (probe) {
    if (probe === 'lost') losses++;
    if (probe === 'key') { keysThere = true; margin.keyDown('F13'); }
    if (probe === 'hidden') {
      const shot = refresh();
      route.submit(shot.frame!, shot.page, { visible: () => false, render: v => v });
      if (shot.host === 'margin') expect(shot.frame!.current(shot.file, shot.page)).toBe(false);
    }
    const next = refresh();
    expect(next.host).toBe('ordinary');
    expect(next.page.items.filter(isSlot)).toHaveLength(0);
    expect([c.handSubmittedPair(), original === deal(), taps.other(Number.NaN)]).toEqual([probe !== 'cold', true, false]);
    return;
  }
  const hud = topFileOf(lay, pct)!;
  const wave = structuredClone(hud.elements);
  bindHud(wave, state);
  const rows = wave.filter(e => /^(weapon|relic) slot \d+$/.test(e.name));
  const native = compose({ ...hud, elements: rows }, lay, { ...options, overScene: true }).items;
  const boxes = rows.map(e => {
    if (e.pin !== 'top_left' || e.hidden || e.part !== SLOT_PART) throw new Error('Bad HUD reference');
    const [x, y, width, height] = e.box!;
    return pinnedRect(lay, { x, y, width, height }, e.pin!);
  });
  const stable = controls(shown!.page);
  function measure(phase: string) {
    const { s, before, presented, sent } = submit();
    const items = sent?.items ?? [], start = items.findIndex(isSlot);
    const block = start < 0 ? [] : items.slice(start, start + native.length);
    const visible = (i: Item) => i.alpha > 0 && inside(i.rect, lay.safe) && (!i.clip || inside(i.rect, i.clip));
    const slots = items.filter(isSlot);
    const requests = block.flatMap(t => {
      if (t.kind === 'text') return [];
      if (t.art) return [t.art.address];
      const piece = resolvePiece(COMMITTED, t.piece, t.rect);
      return piece.kind === 'stand_in' ? [] : [piece.address];
    });
    const intact = slots.length === 12 && same(block, native) && block.every(visible)
      && requests.length === block.length && requests.every(Boolean)
      && slots.every((t, i) => t.alpha === 1 && same(t.rect, boxes[i]))
      && !items.slice(start + block.length).some(t => t.alpha > 0 && boxes.some(b => overlap(t.rect, b)));
    const label = (key: string) => items.filter(v => v.kind === 'text' && visible(v)
      && v.color.alpha * v.sizePx > 0 && norm(v.text) === norm(words(key))).length;
    const lessons = pair.filter((key, i) => {
      const marks = sent?.depths?.filter(d => d.name === 'carried hand lesson/' + i + '/' + key);
      if (marks?.length !== 1 || label(key) !== 1) return false;
      const { from, to } = marks[0]!;
      return items.slice(from, to).some(v => v.kind === 'text' && visible(v) && norm(v.text) === norm(words(key))
        && !items.slice(to).some(t => t.alpha > 0 && overlap(v.rect, t.rect)));
    });
    const panel = s.laid.elements.find(e => e.name === 'build strip panel');
    return { phase, before, selected: s.serial, shown: shown?.serial, host: s.host, presented,
      mixed: command().mixed, fingerLast, contact: command().touch?.on?.id, waiting: taps.other(Number.NaN),
      hiddenPanel: panel?.hidden, selectedSlots: s.page.items.filter(isSlot).length, sentSlots: slots.length,
      whole: !!presented && intact, requests: requests.length, nativeItems: native.length,
      matches: same(block, native), lessons, due: firstHandLesson(state, c.ui())?.keys,
      picks: c.replay()!.inputs.filter(i => i.type === 'pick').length, owner: taps.waiting(pointer)?.id ?? null,
      caption: label('run.card.help_banish'), detail: c.ui().handDetail ?? null,
      target: s.page.controls.find(t => t.id === banish)?.hit, stable: same(stable, controls(s.page)),
      handNo: hand.handNo, op: hand.op, charge: state.charges.banish, prompt: hand.banishAsk,
      mode: c.ui().handMode, unchanged: state.run.overlay === hand && original === deal(),
      seen: c.ui().lessonsSeen?.filter(k => pair.includes(k)) };
  }
  const phases = [measure('rest')];
  const at = centre(shown!.page, banish), e = finger(), p = e.pointerId;
  margin.down(e, at);
  if (!c.pressed(at)) throw new Error('Banish DOWN refused');
  const gate = route.down(e, at), prior = fingerLast;
  if (gate === null) throw new Error('Stale Banish DOWN');
  c.setRideDevice('touch');
  if (!gate) touch = !prior ? null : tabletTouch(c, e, current!.page, current!.frame, at);
  fingerLast = true;
  refresh();
  const row = hit(refresh().page, at);
  const landing = gate?.(e, at, row);
  if (!row || row.id !== banish || (gate && !landing) || !c.handRest(row)) throw new Error('Banish owner changed');
  if (landing) touch = landing.touch;
  taps.begin({ pointer: p, id: row.id, screen: c.screen().id + '/' + c.screen().moment, ...at,
    along: (at.x - row.drawn.x) / row.drawn.width });
  rest = { pointer: p, id: row.id, enabled: row.enabled, allow: landing?.allow };
  const seconds = settingNumber('level_up_long_press_s');
  c.handRested(seconds);
  phases.push(measure('read'));
  margin.up(e, true);
  const held = rest; rest = null;
  const stayed = taps.stays(p, at.x, at.y, (x, y) => stick.rests(x, y));
  const tap = releaseHand(c, taps, held, p, true, seconds, point => {
    const h = hit(refresh().page, point, true);
    return h && held.allow && !held.allow(e, h) ? null : h;
  }, at);
  phases.push(measure('release'));
  step();
  phases.push(measure('rebind'));
  const summary = { pct, mouseHistory, seed: SEED, tick, cards: hand.cards.map(t => t.item),
    initial: initial.s.host, history, seconds, stayed, tap, gate: !!gate, phases };
  console.log('RACK633 ' + JSON.stringify(summary));
  expect.soft(COMMITTED_FAULTS).toEqual([]);
  expect.soft([tick, summary.cards]).toEqual([621, ['knight_lance', 'blight_curse', 'relic_trolls_heart']]);
  expect.soft(phases.map(o => o.owner)).toEqual([null, banish, null, null]);
  expect.soft(phases.map(o => o.picks)).toEqual([0, 0, 0, 0]);
  expect.soft([stayed, tap, !!gate]).toEqual([true, null, !mouseHistory]);
  expect.soft([rows.length, native.filter(isSlot).length]).toEqual([12, 12]);
  expect.soft(phases.map(o => o.mixed)).toEqual(phases.map(() => mouseHistory));
  expect.soft(phases.map(o => o.waiting)).toEqual([false, true, false, false]);
  expect.soft(phases.map(o => o.caption)).toEqual([0, 1, 0, 0]);
  expect.soft(phases.map(o => o.detail)).toEqual([null, { tool: row.name }, null, null]);
  for (const o of phases) {
    expect.soft([o.presented, o.stable, o.unchanged, o.mode, o.prompt, o.charge, o.handNo, o.op, o.seen])
      .toEqual([true, true, true, 'pick', null, 1, 1, 1, []]);
    expect.soft(o.due).toEqual(pair);
    // The ordinary plan can defer Tools; the visible earlier pair still counts.
    if (o.mixed) expect.soft(o.lessons).toEqual([FIRST_CARD]);
    expect.soft(o.lessons).toEqual(phases[0]!.lessons);
    expect.soft(o.lessons).toContain(FIRST_CARD);
    if (!o.mixed) expect.soft(o.lessons).toEqual(pair);
  }
  expect.soft(c.handSubmittedPair()).toBe(true);
  if (mouseHistory) {
    const fresh = finger(), q = fresh.pointerId, point = centre(shown!.page, 'card:0');
    margin.down(fresh, point);
    expect(c.pressed(point)).toBe(true);
    expect(route.down(fresh, point)).toBeUndefined();
    c.setRideDevice('touch');
    touch = tabletTouch(c, fresh, current!.page, current!.frame, point);
    expect(touch).toBeNull();
    refresh();
    const pick = hit(refresh().page, point)!;
    expect(pick.id).toBe('card:0');
    expect(c.handRest(pick)).toBe(true);
    taps.begin({ pointer: q, id: pick.id, screen: c.screen().id + '/' + c.screen().moment, ...point,
      along: (point.x - pick.drawn.x) / pick.drawn.width });
    rest = { pointer: q, id: pick.id, enabled: pick.enabled };
    const pending = rest;
    margin.up(fresh, true); rest = null;
    const result = releaseHand(c, taps, pending, q, true, 0, t => hit(refresh().page, t, true), point);
    expect(result?.id).toBe(pick.id);
    expect(c.act(result!.id, result!.along)).toBe('input');
    for (let i = 0; i < handLimit() && state.run.overlay?.kind === 'hand'; i++) step();
    expect.soft(c.replay()!.inputs.filter(i => i.type === 'pick')).toHaveLength(1);
    expect.soft(c.ui().lessonsSeen?.filter(k => pair.includes(k))).toEqual(pair);
    expect.soft(state.charges.banish).toBe(1);
  }
  expect(phases.map(o => o.whole), 'Submitted native equipment ink: rest/read/release/rebind')
    .toEqual([true, true, true, true]);
}

it('touch 100 keeps the earned rack through a Banish read', () => check(100, false));
it('touch 125 keeps the earned rack through a Banish read', () => check(125, false));
it('mouse then touch 100 keeps the earned rack through a Banish read', () => check(100, true));
it('mouse then touch 125 keeps the earned rack through a Banish read', () => check(125, true));
it('no prior landing after Tracery declines a Terrace-only observation', () => check(100, false, 'refusal'));
it('mixed before the first submitted pair remains ordinary', () => check(100, true, 'cold'));
it('a changed surface loss count invalidates the mixed offer', () => check(100, true, 'lost'));
it('a held key invalidates the mixed offer', () => check(100, true, 'key'));
it('a hidden submission cannot authorize an opening margin', () => check(100, true, 'hidden'));
