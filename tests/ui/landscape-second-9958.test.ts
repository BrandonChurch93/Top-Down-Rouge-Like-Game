// The second phone hand has a different authority from both the first and
// the larger type. A constructed "rest" cannot exercise this presentation.
import './fit/limit-loop';
import { beforeAll, expect, it } from 'vitest';
import { BACK, createCore, releaseHand, type Core } from '../../src/app/core';
import { formsOf } from '../../src/app/forms';
import { clerestoryRoute } from '../../src/app/hand-clerestory-route';
import { restData } from '../../src/app/hand-moment/data';
import { handPointer } from '../../src/app/hand-pointer';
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
import { compose, type Composed, type Item } from '../../src/ui/compose';
import { HAND_STANDARD } from '../../src/ui/flow';
import { itemAddress } from '../../src/ui/item-art';
import { COMMITTED, lay, wellOf } from '../../src/ui/kit-register';
import { loadLayout, loadedLayout, type LayoutFile } from '../../src/ui/layouts';
import { lineMeasure, widths } from '../../src/ui/own-words';
import { referenceInsets, referenceSize, type Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, SEED, stepTo } from '../app/helpers';

const family = 'sideways_phone', pct = 100, { id, moment } = HAND_STANDARD, forms = formsOf();
const held = (screen: string, m: string) => loadedLayout(screen, m, family, pct);
const norm = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/gu, ' ').trim();
const say = (l: Line) => norm(words(l.key, l.vars));
const end = (r: Rect) => r.y + r.height;
const inside = (r: Rect, b: Rect) => r.x >= b.x && r.x + r.width <= b.x + b.width && r.y >= b.y && end(r) <= end(b);
const targets = ['card:0', 'card:1', 'card:2', 'run.card.tool_hold'];
const shape = (page: Composed) => page.controls.filter(t => !t.unseen).map(t => [t.id, t.drawn, t.hit]);
const find = (p: Composed, which: string) => {
  const shown = p.controls.filter(t => t.id === which && t.enabled && !t.unseen && t.name !== 'card pane');
  expect(shown, which).toHaveLength(1);
  return shown[0]!;
};
type Ink = Extract<Item, { kind: 'text' }>;
const ink = (p: Composed, s: string) => p.items.filter((i): i is Ink =>
  i.kind === 'text' && i.alpha > 0 && i.color.alpha > 0 && norm(i.text) === norm(s));
const paint = (p: Composed) => p.items.filter((i): i is Exclude<Item, Ink> => i.kind === 'rect' && i.alpha > 0);
const boxes = (page: Composed, part: string) => paint(page).filter(i => i.piece?.part === part).map(i => i.rect);
type Glass = 'ordinary' | 'uncut' | 'inset';

beforeAll(async () => {
  await widths();
  await loadLayout('title', 'first_ride', family, pct);
  await forms.hold(family, pct, true);
  expect(forms.state(family, pct)).toBe('held');
});

// Submit the installed page on each beat, including the last locked beat.
// A lookup can rebind. It must not itself count as a submission.
function presenter(c: Core) {
  const taps = new TapWatch();
  let page: Composed | null = null, frame: HandFrame | null = null, key = '';
  let rest: { pointer: number; id: string; enabled: boolean; allow?: TabletLift } | null = null;
  const route = clerestoryRoute(c, () => ({ page, frame, key, rest, taps, stale: false,
    onHand: !!page, mixed: false, fingerLast: true, lastDevice: 'pointer' }));
  const pointer = handPointer(c, false, id, route, refresh, () => page?.controls ?? [], () => false, BACK,
    { taken: null, stale: false, get composed() { return page; }, busy: n => !!rest || taps.waits(n) || taps.other(n) });
  function refresh(): void {
    const state = c.state()!, facts = c.ui(), view = c.view(), flashing = c.flashing();
    const room = roomUnderBanner(id, held(id, moment)!, moment, c.banner(), m => held(id, m));
    const original = bound(id, room.file, state, facts, !c.fixed(), room.sibling, view, flashing, 'presenter');
    const dress = (f: LayoutFile) => overRide(underBanner(id, c.saveStands(), f, held)!);
    const ordinary = dress(original);
    const keyOf = (f: LayoutFile) => JSON.stringify([c.screen(), c.layout(), c.saveStands(), f.elements]);
    const composePage = (f: LayoutFile) => compose(f, c.layout(), { words, nameOf, scroll: {}, shut: c.shut,
      overScene: true, deviceScale: c.window().deviceScale, cut: p => !!COMMITTED.parts[p],
      well: (p, r) => wellOf(COMMITTED, p, r), iconWidth: (p, h) => iconWidth(COMMITTED, p, h) });
    const plan = route.transeptDeal() ? route.plan({ room, state, facts, view, flashing, original, ordinary,
      dress, keyOf, composePage, lackingKey: null, ready: forms.state(family, pct) === 'held',
      kitHolds: p => p.items.every(i => i.kind === 'text' || !i.piece?.part.startsWith('plate.lesson')
        || lay(COMMITTED, i.piece, i.rect).kind !== 'stand_in') }) : null;
    if (plan?.kind === 'wait') throw Error('Unexpected wait with held forms');
    if (plan?.kind === 'reuse') return;
    if (plan?.kind === 'install') ({ next: page, receipt: frame, key } = plan);
    else {
      const next = keyOf(ordinary), seal = c.prepareHand(room.file, ordinary);
      if (page && key === next && pointer.reusableOrdinary() &&
          (seal ? frame?.current(room.file, page) : !frame)) return;
      key = next;
      page = composePage(ordinary);
      frame = seal?.(page) ?? null;
    }
    route.installed(page);
    pointer.installed(page, plan?.kind === 'install');
  }
  function draw(): Composed {
    refresh();
    const shown = page!;
    let renders = 0;
    pointer.present(shown, { visible: () => !c.halted() && !c.holding() && !c.fading() && c.screen().id === id,
      render(p) { expect(p).toBe(shown); renders++; return p; } }, surface => {
      if (frame) frame.submit(shown, surface);
      else surface.render(shown);
    });
    expect(renders).toBe(1);
    return shown;
  }
  function down(which: string) {
    const t = find(page!, which), { x, y, width, height } = t.hit;
    const pt = { x: x + width / 2, y: y + height / 2 };
    const event = { pointerId: 1, isPrimary: true, pointerType: 'touch' };
    expect(c.pressed(pt)).toBe(true);
    const gate = pointer.phoneDown(event, pt);
    if (!gate) throw Error('Refused painted press: ' + which);
    c.setRideDevice('touch');
    const hit = pointer.controlAt(pt)!;
    expect(hit.id).toBe(which);
    const landing = pointer.landing(gate, hit);
    if (!landing) throw Error('Refused landing: ' + which);
    taps.begin({ pointer: 1, screen: id + '/' + moment, id: which, ...pt, along: .5 });
    rest = { pointer: 1, id: which, enabled: hit.enabled, allow: landing.phoneAllow };
    pointer.hold(rest, event);
    return (seconds: number) => {
      const contact = rest!;
      rest = null;
      return releaseHand(c, taps, contact, 1, true, seconds, q => {
        const at = pointer.controlAt(q);
        if (!pointer.release(contact, event, q, at) || (at && contact.allow && !contact.allow(event, at))) return null;
        return at;
      }, pt);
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

async function inspect(glass: Glass, calm: boolean) {
  const saves = createSaves({ door: memoryDoor(new Map()) });
  expect(await saves.open()).toMatchObject({ status: 'saved', local: 'new' });
  const ref = referenceSize(family), k = glass === 'ordinary' ? 1 : ref.pxPerPt;
  const c = createCore({ saves, seed: SEED, handMoment: true, window: { touch: true, name: null,
    width: ref.width * k, height: ref.height * k, deviceScale: k,
    insets: glass === 'inset' ? referenceInsets(family) : { top: 0, bottom: 0, left: 0, right: 0 } } });
  c.setReduceMotion(calm ? 'on' : 'off');
  c.onLandAsk = () => {};
  c.setRideDevice('touch');
  c.act('menu.title.ride');
  c.landAnswer(true);
  stepTo(c, id);
  const s = c.state()!, first = presenter(c);
  expect([c.layout().family, c.store.textSizePct()]).toEqual([family, pct]);
  first.draw();
  advance(c, () => c.ui().handMoment?.name === 'rest' && s.run.overlay?.kind === 'hand' &&
    s.run.gateTick >= s.run.overlay.inputFrom);
  expect(ink(first.draw(), words(FIRST_CARD))).toHaveLength(1);
  const tap = first.down('card:0')(0)!;
  expect(c.act(tap.id, tap.along)).toBe('input');
  advance(c, () => s.run.overlay?.kind !== 'hand');
  expect((await saves.retry()).saved).toBe(true);
  expect(s.build.weapons.map(w => w.item)).toContain('knight_lance');
  advance(c, () => s.run.overlay?.kind === 'hand', true);
  const h = s.run.overlay;
  if (h?.kind !== 'hand') throw Error('Missing earned hand');
  expect(h).toMatchObject({ handNo: 2, op: 1, level: 3 });
  expect(c.ui().lessonsSeen).toContain(FIRST_CARD);
  expect(c.ui().lessonsSeen).not.toContain(CARD_TOOLS);
  const faces = captureHandFaces(s);
  expect(faces.map(o => o.card.item)).toEqual(['censer', 'iron_bulwark', 'longbow']);
  const details = faces.map(o => [o.element!, o.partner!, ...o.body.slice(1),
    ...(o.mount ? [o.mount.stageWord, o.mount.name, o.mount.benefit, o.mount.gains] : [])].map(say));
  const all = [...new Set(details.flat())], help = words('run.card.help_hold');
  const facts = (p: Composed) => all.flatMap(v => ink(p, v).map(t => [v, t.rect]));
  const picks = () => c.replay()!.inputs.filter(i => i.type === 'pick').map(i => i.position);
  const frozen = () => JSON.stringify([s.build, s.xp, s.charges, h.cards, picks(), c.ui().lessonsSeen, saves.account().first_ride]);
  const before = frozen(), app = presenter(c), steps = c.ui().handMoment!.steps!;
  const trace = (p: Composed) => ({
    tick: s.run.gateTick, cards: p.controls.filter(t => !t.unseen && t.id.startsWith('card:')).map(t => t.drawn),
    facts: facts(p), lesson: ink(p, words(CARD_TOOLS)).map(t => t.rect), slots: boxes(p, 'slot.hud').length,
    xp: boxes(p, 'bar.xp.track'), gold: paint(p).flatMap(t =>
      t.piece?.part === 'bar.fill.gold' && t.well?.piece.part === 'bar.xp.track' ? [t.alpha] : []),
    marks: ink(p, words('run.card.partner_evo')).length, help: ink(p, help).length,
  });
  // Entrance and DPR1 use the ordinary binder, not this deal's fitted
  // receipt. Keep their actual ink and pulse beside the scheduled beats.
  const locked = [];
  for (let i = 0; i < steps; i++) {
    const m = c.ui().handMoment!;
    expect([m.name, m.step]).toEqual(['entrance', i]);
    const page = app.draw();
    locked.push({ step: i, pulse: m.parts.xpPulse, ...trace(page) });
    for (const t of page.controls) if (!t.unseen && targets.includes(t.id)) expect(c.handRest(t)).toBe(false);
    expect(c.step()).toBe(true);
  }
  expect(c.ui().handMoment?.name).toBe('rest');
  expect(s.run.gateTick).toBeGreaterThanOrEqual(h.inputFrom);
  const base = app.draw();
  console.info('Charges gate', JSON.stringify({ glass, calm, input: h.inputFrom, locked, first: trace(base) }));
  expect(frozen()).toBe(before);
  expect(picks()).toEqual([0]);
  expect(c.ui().handOpen).toBeNull();
  expect(c.handRest({ id: 'unrelated', name: 'card' })).toBe(false);
  const leaks = new Set<string>();
  const audit = (p: Composed, when: string, owner = -1) => {
    expect(frozen()).toBe(before);
    expect(ink(p, words(CARD_TOOLS))).toHaveLength(1);
    expect(ink(p, words(FIRST_CARD))).toHaveLength(0);
    expect(shape(p)).toEqual(shape(base));
    if (glass === 'ordinary') {
      console.info('Ordinary Charges', JSON.stringify({ calm, when, ...trace(p) }));
      return;
    }
    expect(ink(p, words('run.card.partner_evo'))).toHaveLength(3);
    expect(boxes(p, 'slot.hud')).toHaveLength(12);
    expect(boxes(p, 'bar.xp.track')).toHaveLength(1);
    for (const part of ['slot.hud', 'bar.xp.track', 'pips', 'plate.lesson', 'badge.count', 'badge.count.wide'])
      expect(boxes(p, part)).toEqual(boxes(base, part));
    expect(ink(p, help)).toHaveLength(owner === 3 ? 1 : 0);
    const expected = details[owner] ?? [];
    for (const v of all) {
      const found = ink(p, v);
      if (!expected.includes(v)) {
        if (found.length) leaks.add(when + ': ' + v);
        continue;
      }
      expect(found, v).toHaveLength(1);
      const t = found[0]!, lines = t.told ?? [t.text];
      expect(norm(lines.join(' '))).toBe(v);
      expect(lines.length).toBeLessThanOrEqual(t.lines);
      expect(!t.clip && !t.fade && !t.ends && (t.fit ?? 1) === 1 && inside(t.rect, c.layout().safe)).toBe(true);
      for (const row of lines) expect(lineMeasure('small', t.weight, t.tracking)!(row, t.sizePx)).toBeLessThanOrEqual(t.rect.width + .01);
    }
    for (const [i, o] of faces.entries()) {
      const t = find(p, 'card:' + i), b = t.drawn;
      expect(inside(t.hit, c.layout().safe) && inside(b, c.layout().safe)).toBe(true);
      const onCard = (value: string) => ink(p, value).filter(a => inside(a.rect, b));
      for (const label of [nameOf(o.card.item!), words(o.kindKey), words('run.card.partner_evo'), say(o.effect)])
        expect(onCard(label), label).toHaveLength(1);
      expect(boxes(p, 'pips').filter(r => inside(r, b))).toHaveLength(5);
      for (const item of [o.card.item!, ...o.partners]) expect(paint(p).some(a =>
        a.art?.address === itemAddress(item) && !a.clip && inside(a.rect, b))).toBe(true);
      const attack = onCard(say(o.effect))[0]!;
      expect(attack.rect).toEqual(ink(base, say(o.effect)).find(a => inside(a.rect, b))!.rect);
      expect(end(attack.rect)).toBeLessThan(end(b));
      if (!o.mount) continue;
      const gains = onCard(say(o.mount.gains));
      if (owner !== i) {
        if (gains.length) leaks.add(when + ' on ' + t.id + ': ' + say(o.mount.gains));
        continue;
      }
      expect(gains).toHaveLength(1);
      expect(gains[0]!.sizePx).toBe(11 * k);
      expect(gains[0]!.rect.y).toBeGreaterThan(end(attack.rect));
      expect(end(gains[0]!.rect)).toBeLessThan(end(b));
    }
  };
  audit(base, 'first');
  c.step();
  audit(app.draw(), 'settled');
  const delay = restData().longPressS;
  for (const [i, which] of targets.entries()) {
    const lift = app.down(which);
    c.handRested(delay / 2);
    expect(c.ui().handDetail ?? null).toBeNull();
    audit(app.draw(), which + ' early');
    c.handRested(delay);
    expect(c.ui().handDetail).toEqual(i < 3 ? { card: i } : { tool: find(base, which).name });
    const read = app.draw();
    console.info('Charges read', JSON.stringify({ glass, calm, which, ...trace(read) }));
    audit(read, which + ' held', i);
    expect(lift(delay)).toBeNull();
    expect(c.ui().handDetail).toBeNull();
    audit(app.draw(), which + ' lifted');
  }
  if (calm) {
    for (const device of ['mouse_point', 'keys', 'controller'] as const) {
      c.setRideDevice(device);
      c.handFocus(find(base, 'card:2'));
      expect(c.ui().handFocus).toEqual({ card: 2 });
      console.info('Charges focus', JSON.stringify({ glass, device, ...trace(app.draw()) }));
      c.handFocus(null);
      expect(frozen()).toBe(before);
    }
  } else {
    const up = app.down('card:2');
    audit(app.draw(), 'short press');
    const pick = up(0)!;
    expect(pick.id).toBe('card:2');
    expect(c.ui().handDetail ?? null).toBeNull();
    expect(c.act(pick.id, pick.along)).toBe('input');
    advance(c, () => s.run.overlay?.kind !== 'hand');
    expect(picks()).toEqual([0, 2]);
    expect(s.build.weapons.map(w => w.item)).toContain('longbow');
  }
  expect([...leaks]).toEqual([]);
}

it('keeps the uncut Charges deal private through owner changes and a short tap', async () => { await inspect('uncut', false); });
it('keeps the calm uncut deal private until each inspection', async () => { await inspect('uncut', true); });
it('keeps the inset Charges deal private through owner changes and a short tap', async () => { await inspect('inset', false); });
it('keeps the calm inset deal private until each inspection', async () => { await inspect('inset', true); });
it('preserves ordinary phone input and records every full-motion Charges beat', async () => { await inspect('ordinary', false); });
it('preserves ordinary calm input and records the hand on either side of unlock', async () => { await inspect('ordinary', true); });
