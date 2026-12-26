// Text 125 teaches the pair on deal one. Follow that credit into the spent
// second hand through the same presenter and submitted route as 9940.
import './fit/limit-loop';
import { beforeAll, expect, it } from 'vitest';
import { createCore, releaseHand, type Core } from '../../src/app/core';
import { formsOf } from '../../src/app/forms';
import { clerestoryRoute } from '../../src/app/hand-clerestory-route';
import { restData } from '../../src/app/hand-moment/data';
import type { HandFrame } from '../../src/app/hand-submit';
import type { TabletLift } from '../../src/app/hand-terrace';
import { TapWatch } from '../../src/app/inputs/tap';
import { underBanner } from '../../src/app/leave-banner';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { overRide } from '../../src/app/title-art';
import { STEER_GRID } from '../../src/sim/contract/inputs';
import { iconWidth } from '../../src/ui/beside';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { captureHandFaces } from '../../src/ui/binders/g2/hand-face';
import { CARD_TOOLS, FIRST_CARD } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import type { Line } from '../../src/ui/card-lines';
import { compose, type Composed, type Control, type Item } from '../../src/ui/compose';
import { HAND_STANDARD } from '../../src/ui/flow';
import { itemAddress } from '../../src/ui/item-art';
import { COMMITTED, lay, wellOf } from '../../src/ui/kit-register';
import { loadLayout, loadedLayout, type LayoutFile } from '../../src/ui/layouts';
import { lineMeasure, widths } from '../../src/ui/own-words';
import { referenceInsets, referenceSize, type Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, SEED, stepTo } from '../app/helpers';

const family = 'sideways_phone', pct = 125, { id, moment } = HAND_STANDARD, forms = formsOf();
const held = (screen: string, m: string) => loadedLayout(screen, m, family, pct);
const normalize = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/g, ' ').trim();
const say = (l: Line) => words(l.key, l.vars);
const inside = (r: Rect, box: Rect) => r.x >= box.x && r.y >= box.y &&
  r.x + r.width <= box.x + box.width && r.y + r.height <= box.y + box.height;
const ink = (page: Composed, s: string) => page.items.filter((t): t is Extract<Item, { kind: 'text' }> =>
  t.kind === 'text' && t.alpha > 0 && t.color.alpha > 0 && normalize(t.text) === normalize(s));
const rows = (page: Composed) => page.controls.filter(t => !t.unseen && t.id.startsWith('card:'));
const boxes = (page: Composed, part: string) => page.items.flatMap(t =>
  t.kind === 'rect' && t.piece?.part === part && t.alpha > 0 ? [t.rect] : []);

beforeAll(async () => {
  await widths();
  await loadLayout('title', 'first_ride', family, pct);
  await forms.hold(family, pct, true);
  expect(forms.state(family, pct)).toBe('held');
});

function presenter(c: Core) {
  const taps = new TapWatch();
  let page: Composed | null = null, frame: HandFrame | null = null, key = '';
  let rest: { pointer: number; id: string; enabled: boolean; allow?: TabletLift } | null = null;
  const route = clerestoryRoute(c, () => ({ page, frame, key, rest, taps, stale: false,
    onHand: !!page, mixed: false, fingerLast: true, lastDevice: 'pointer' }));
  function draw(): Composed {
    const state = c.state()!, facts = c.ui(), view = c.view(), flashing = c.flashing();
    const room = roomUnderBanner(id, held(id, moment)!, moment, c.banner(), m => held(id, m));
    let stock: LayoutFile | undefined;
    const live = bound(id, room.file, state, facts, !c.fixed(), room.sibling, view, flashing,
      'presenter', false, original => { stock = original; });
    const dress = (f: LayoutFile) => overRide(underBanner(id, c.saveStands(), f, held)!);
    const ordinary = dress(live);
    const keyOf = (f: LayoutFile) => JSON.stringify([c.screen(), c.layout(), c.saveStands(), f.elements]);
    const composePage = (f: LayoutFile) => compose(f, c.layout(), { words, nameOf, scroll: {}, shut: c.shut,
      overScene: true, deviceScale: c.window().deviceScale, cut: p => !!COMMITTED.parts[p],
      well: (p, r) => wellOf(COMMITTED, p, r), iconWidth: (p, h) => iconWidth(COMMITTED, p, h) });
    const offer = route.transeptDeal() ? route.plan({ room, state, facts, view, flashing,
      original: stock ?? live, ordinary, dress, keyOf, composePage, lackingKey: null,
      ready: forms.state(family, pct) === 'held',
      kitHolds: p => p.items.every(i => i.kind === 'text' || !i.piece?.part.startsWith('plate.lesson')
        || lay(COMMITTED, i.piece, i.rect).kind !== 'stand_in') }) : null;
    if (offer?.kind === 'wait') throw Error('no picture for the current contact');
    if (offer?.kind === 'reuse') {
      frame!.submit(page!, { visible: () => true, render: p => p });
      return page!;
    }
    if (offer?.kind === 'install') ({ next: page, receipt: frame, key } = offer);
    else {
      const seal = c.prepareHand(room.file, ordinary);
      key = keyOf(ordinary);
      page = composePage(ordinary);
      frame = seal?.(page) ?? null;
    }
    route.installed(page);
    frame?.submit(page, { visible: () => true, render: p => p });
    return page;
  }

  function down(t: Control) {
    const pointer = 1, x = t.hit.x + t.hit.width / 2, y = t.hit.y + t.hit.height / 2;
    const event = { pointerId: pointer, pointerType: 'touch', isPrimary: true };
    expect(c.pressed({ x, y })).toBe(true);
    const allow = route.down(event, { x, y })?.(t);
    if (route.transeptDeal()) expect(typeof allow).toBe('function');
    expect(c.handRest(t)).toBe(true);
    taps.begin({ pointer, screen: id + '/' + moment, id: t.id, x, y, along: .5 });
    rest = { pointer, id: t.id, enabled: t.enabled, allow: allow ?? undefined };
    return (seconds: number) => {
      const held = rest;
      rest = null;
      const up = { ...event, type: 'pointerup', button: 0, buttons: 0 };
      return releaseHand(c, taps, held, pointer, true, seconds, p => {
        const row = page!.controls.find(a => a.id === t.id && a.name === t.name && !a.unseen
          && p.x >= a.hit.x && p.y >= a.hit.y && p.x < a.hit.x + a.hit.width && p.y < a.hit.y + a.hit.height);
        return row && allow && !allow(up, row) ? null : row ?? null;
      }, { x, y });
    };
  }
  return { draw, down };
}

function advance(c: Core, until: () => boolean, chase = false) {
  const state = c.state()!;
  for (let fuel = handLimit(); !until() && fuel > 0 && !state.run.end; fuel--) {
    if (chase) {
      let x = 0, y = 0, nearest = Infinity;
      for (const gem of state.field.gems) {
        const dx = gem.pos.x - state.rider.pos.x, dy = gem.pos.y - state.rider.pos.y;
        const distance = Math.hypot(dx, dy);
        if (distance && distance < nearest) { nearest = distance; x = dx / distance; y = dy / distance; }
      }
      c.steer(Math.round(x * STEER_GRID), Math.round(y * STEER_GRID));
    }
    c.step();
  }
  if (chase) c.steer(0, 0);
  expect(until()).toBe(true);
}

type Glass = 'ordinary' | 'inset' | 'uncut';
async function arrive(glass: Glass, calm: boolean, flash: 'on' | 'reduced' | 'off') {
  const saves = createSaves({ door: memoryDoor(new Map()) });
  expect(await saves.open()).toMatchObject({ status: 'saved', local: 'new' });
  const ref = referenceSize(family), k = glass === 'ordinary' ? 1 : ref.pxPerPt;
  const c = createCore({ saves, seed: SEED, handMoment: true, forms: (f, n) => forms.state(f, n), window: { touch: true, name: null,
    width: ref.width * k, height: ref.height * k, deviceScale: k,
    insets: glass === 'inset' ? referenceInsets(family) : { top: 0, bottom: 0, left: 0, right: 0 } } });
  c.setTextSize(pct);
  c.store.setSetting('flashing', flash);
  c.setReduceMotion(calm ? 'on' : 'off');
  c.onLandAsk = () => {};
  c.setRideDevice('touch');
  c.act('menu.title.ride');
  c.landAnswer(true);
  stepTo(c, id);
  expect(c.flashing()).toBe(calm && flash === 'on' ? 'reduced' : flash);
  const s = c.state()!, one = presenter(c);
  one.draw();
  advance(c, () => c.ui().handMoment?.name === 'rest');
  const first = one.draw();
  expect(ink(first, words(FIRST_CARD))).toHaveLength(1);
  expect(ink(first, words(CARD_TOOLS))).toHaveLength(1);
  const lance = rows(first).find(t => t.id === 'card:0' && t.name !== 'card pane')!;
  expect(c.handRest(lance)).toBe(true);
  expect(c.handLift(0)).toBe('tap');
  expect(c.act(lance.id)).toBe('input');
  advance(c, () => s.run.overlay?.kind !== 'hand');
  expect((await saves.retry()).saved).toBe(true);
  advance(c, () => s.run.overlay?.kind === 'hand', true);
  const hand = s.run.overlay;
  if (hand?.kind !== 'hand') throw Error('missing earned hand');
  expect(hand).toMatchObject({ handNo: 2, op: 1, level: 3 });
  expect(c.ui().lessonsSeen).toEqual(expect.arrayContaining([FIRST_CARD, CARD_TOOLS]));
  expect(s.build.weapons.map(w => w.item)).toContain('knight_lance');
  const faces = captureHandFaces(s);
  expect(faces.map(o => o.card.item)).toEqual(['censer', 'iron_bulwark', 'longbow']);

  const privateLines = faces.map(o => [...(o.element ? [o.element] : []), o.partner!, ...o.body.slice(1),
    ...(o.mount ? [o.mount.stageWord, o.mount.benefit, o.mount.gains] : [])].map(say));
  const facts = [...new Set([...privateLines.flat(), ...faces.flatMap(o => o.mount ? [say(o.mount.name)] : [])])];
  const picks = () => c.replay()!.inputs.filter(t => t.type === 'pick').map(t => t.position);
  expect(picks()).toEqual([0]);
  const frozen = () => JSON.stringify([s.build, s.charges, hand.cards, s.xp, picks(), c.ui().lessonsSeen, saves.account().first_ride]);
  const app = presenter(c), steps = c.ui().handMoment!.steps!, trace = [];
  const summary = (page: Composed) => ({
    cards: rows(page).map(t => [t.id, t.name, t.drawn]),
    extras: facts.filter(value => ink(page, value).length),
    lessons: [FIRST_CARD, CARD_TOOLS].map(key => ink(page, words(key)).length),
    slots: boxes(page, 'slot.hud').length, track: boxes(page, 'bar.xp.track').length,
    evo: ink(page, words('run.card.partner_evo')).length,
    effects: faces.map(o => ink(page, say(o.effect)).length),
    help: ink(page, words('run.card.help_hold')).length,
    gold: page.items.flatMap(t => t.kind === 'rect' && t.alpha > 0 && t.piece?.part === 'bar.fill.gold'
      && t.well?.piece.part === 'bar.xp.track' ? [t.alpha] : []),
  });
  // The ordinary entrance is outside the fitted rest. Retain the whole
  // sequence, including gate equality, without blessing its incidental ink.
  for (let i = 0; i < steps; i++) {
    const m = c.ui().handMoment!;
    expect(m).toMatchObject({ name: 'entrance', step: i });
    const page = app.draw();
    trace.push([i, s.run.gateTick - hand.inputFrom, m.parts.xpPulse, summary(page)]);
    for (const t of rows(page)) expect(c.handRest(t)).toBe(false);
    expect(c.step()).toBe(true);
  }
  expect(c.ui().handMoment?.name).toBe('rest');
  expect(s.run.gateTick).toBeGreaterThanOrEqual(hand.inputFrom);
  const ready = app.draw();
  console.info('9959 entrance', JSON.stringify({ glass, calm, trace, ready: summary(ready) }));
  c.step();
  const base = app.draw(), before = frozen(), delay = restData().longPressS;
  const target = (page: Composed, key: string) => {
    const hits = page.controls.filter(t => t.id === key && t.enabled && !t.unseen && t.name !== 'card pane');
    expect(hits, key).toHaveLength(1);
    return hits[0]!;
  };
  const pose = (page: Composed) => page.controls.map(t => [t.id, t.name, t.hit, t.drawn]);
  expect(pose(base)).toEqual(pose(ready));
  const leaks: string[] = [];
  function check(page: Composed, when: string, owner = -1) {
    expect(frozen()).toBe(before);
    expect(c.ui().handDetail ?? null).toEqual(owner < 0 ? null : owner < faces.length
      ? { card: owner } : { tool: target(base, 'run.card.tool_hold').name });
    // The one-pixel ordinary list is not a submitted three-card table.
    // Observe each real read there too, but don't codify a pane as a fix.
    if (glass === 'ordinary') {
      console.info('9959 ordinary', when, JSON.stringify(summary(page)));
      return;
    }
    expect(pose(page)).toEqual(pose(base));
    expect(summary(page).lessons).toEqual([0, 0]);
    expect(boxes(page, 'slot.hud')).toHaveLength(12);
    expect(boxes(page, 'bar.xp.track')).toHaveLength(1);
    expect(ink(page, words('run.card.partner_evo'))).toHaveLength(faces.length);
    expect(boxes(page, 'pips')).toEqual(boxes(base, 'pips'));
    for (const [i, face] of faces.entries()) {
      const card = target(page, 'card:' + i).drawn;
      expect(inside(card, c.layout().safe)).toBe(true);
      expect(boxes(page, 'pips').filter(r => inside(r, card))).toHaveLength(5);
      expect(page.items.flatMap(t => t.kind === 'rect' && t.art && t.alpha > 0 && inside(t.rect, card)
        ? [t.art.address] : [])).toEqual([face.card.item!, ...face.partners].map(itemAddress));
      expect(ink(page, nameOf(face.card.item!)).filter(t => inside(t.rect, card))).toHaveLength(1);
      const effect = ink(page, say(face.effect));
      expect(effect).toHaveLength(1);
      expect(inside(effect[0]!.rect, card)).toBe(true);
      expect(effect[0]!.rect).toEqual(ink(base, say(face.effect))[0]!.rect);
    }
    const wanted = privateLines[owner] ?? [];
    for (const value of facts) {
      const hits = ink(page, value);
      if (!wanted.includes(value)) {
        if (hits.length) leaks.push(when + ': ' + value);
        continue;
      }
      expect(hits, value).toHaveLength(1);
      const t = hits[0]!, lines = t.told ?? [t.text];
      expect(normalize(lines.join(' '))).toBe(normalize(value));
      expect(!t.clip && !t.fade && !t.ends && (t.fit ?? 1) === 1 && inside(t.rect, c.layout().safe)).toBe(true);
      expect(lines.length).toBeLessThanOrEqual(t.lines);
      for (const line of lines) expect(lineMeasure('small', t.weight, t.tracking)!(line, t.sizePx)).toBeLessThanOrEqual(t.rect.width + .001);
    }
    const o = faces[owner];
    if (o) {
      const b = target(page, 'card:' + owner).drawn;
      if (o.element) expect(inside(ink(page, say(o.element))[0]!.rect, b)).toBe(true);
      if (o.mount) {
        const gain = ink(page, say(o.mount.gains))[0]!, effect = ink(page, say(o.effect))[0]!;
        expect(normalize(gain.text)).toContain(normalize(say(o.mount.name)));
        expect(inside(gain.rect, b)).toBe(true);
        expect(gain.rect.y).toBeGreaterThan(effect.rect.y + effect.rect.height);
      }
    }
    expect(ink(page, words('run.card.help_hold'))).toHaveLength(Number(owner === faces.length));
  }
  check(ready, 'unlock');
  check(base, 'settled');
  for (const [i, key] of ['card:0', 'card:1', 'card:2', 'run.card.tool_hold'].entries()) {
    const lift = app.down(target(app.draw(), key));
    c.handRested(delay / 2);
    check(app.draw(), key + ' early');
    c.handRested(delay);
    check(app.draw(), key + ' held', i);
    expect(lift(delay)).toBeNull();
    check(app.draw(), key + ' released');
  }
  const last = target(app.draw(), 'card:2');
  const tap = app.down(last)(0);
  expect(tap?.id).toBe(last.id);
  expect(c.act(last.id)).toBe('screen');
  expect(c.ui().handOpen).toBe(2);
  const opened = app.draw();
  check(opened, 'tap');
  c.handFocus(target(opened, last.id));
  expect(c.ui().handFocus).toEqual({ card: 2 });
  const focused = app.draw();
  console.info('9959 focus', glass, JSON.stringify(summary(focused)));
  c.handFocus(null);
  expect(frozen()).toBe(before);
  expect(leaks).toEqual([]);
}

it('traces the ordinary second hand and all touch owners', async () => { await arrive('ordinary', false, 'on'); });
it('traces the calm ordinary hand after the paired lesson', async () => { await arrive('ordinary', true, 'off'); });
it('keeps uncut extra facts private until the owning press', async () => { await arrive('uncut', false, 'on'); });
it('keeps calm uncut offers private on release and tap', async () => { await arrive('uncut', true, 'off'); });
it('keeps inset facts with the held card alone', async () => { await arrive('inset', false, 'reduced'); });
it('keeps calm inset gains and elements off adjacent cards', async () => { await arrive('inset', true, 'on'); });
