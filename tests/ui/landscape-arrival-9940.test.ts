// An unlocked screenshot cannot catch the pane left on the preceding beat.
// Install the actual ordinary opening before letting the touch route fit it.
import './fit/limit-loop';
import { beforeAll, expect, it } from 'vitest';
import { createCore, type Core } from '../../src/app/core';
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
import { widths } from '../../src/ui/own-words';
import { referenceInsets, referenceSize, type Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, SEED, stepTo } from '../app/helpers';

const family = 'sideways_phone', pct = 150, { id, moment } = HAND_STANDARD, forms = formsOf();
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
    if (offer && offer.kind !== 'install') throw Error('expected a fresh picture, got ' + offer.kind);
    if (offer) ({ next: page, receipt: frame, key } = offer);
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
  function press(t: Control) {
    const pointer = 1, x = t.hit.x + t.hit.width / 2, y = t.hit.y + t.hit.height / 2;
    const allow = route.down({ pointerId: pointer, pointerType: 'touch', isPrimary: true }, { x, y })?.(t);
    if (route.transeptDeal()) expect(typeof allow).toBe('function');
    expect(c.handRest(t)).toBe(true);
    taps.begin({ pointer, screen: id + '/' + moment, id: t.id, x, y, along: .5 });
    rest = { pointer, id: t.id, enabled: t.enabled, allow: allow ?? undefined };
    c.handRested(restData().longPressS);
    expect(c.ui().handDetail).toEqual({ card: 2 });
    const read = draw();
    taps.lift(pointer);
    rest = null;
    expect(c.handLift()).toBe('read');
    return read;
  }
  return { draw, press };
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
  const c = createCore({ saves, seed: SEED, handMoment: true, window: { touch: true, name: null,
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
  const lance = rows(first)[0]!;
  expect(c.handRest(lance)).toBe(true);
  expect(c.handLift(0)).toBe('tap');
  expect(c.act(lance.id)).toBe('input');
  advance(c, () => s.run.overlay?.kind !== 'hand');
  expect((await saves.retry()).saved).toBe(true);
  advance(c, () => s.run.overlay?.kind === 'hand', true);
  const hand = s.run.overlay;
  if (hand?.kind !== 'hand') throw Error('missing earned hand');
  expect(hand).toMatchObject({ handNo: 2, op: 1, level: 3 });
  expect(c.ui().lessonsSeen).toContain(FIRST_CARD);
  const faces = captureHandFaces(s);
  expect(faces.map(o => o.card.item)).toEqual(['censer', 'iron_bulwark', 'longbow']);
  const detail = faces.flatMap(o => [o.element!, o.partner!, ...o.body.slice(1),
    ...(o.mount ? [o.mount.stageWord, o.mount.benefit, o.mount.gains, o.mount.name] : [])].map(say));
  const leaks = (page: Composed) => detail.filter(value => ink(page, value).length);
  const picks = () => c.replay()!.inputs.filter(t => t.type === 'pick').map(t => t.position);
  expect(picks()).toEqual([0]);
  const frozen = () => JSON.stringify([s.build, s.charges, hand.cards, picks(), c.ui().lessonsSeen]);
  const before = frozen(), app = presenter(c), frames = [], steps = c.ui().handMoment!.steps!;
  for (let i = 0; i < steps; i++) {
    const m = structuredClone(c.ui().handMoment!);
    expect(m).toMatchObject({ name: 'entrance', step: i });
    const page = app.draw();
    frames.push({ m, page, tick: s.run.gateTick });
    for (const t of page.controls) if (!t.unseen && (t.id.startsWith('card:') || t.id.startsWith('run.card.tool_')))
      expect(c.handRest(t)).toBe(false);
    expect(c.step()).toBe(true);
  }
  expect(c.ui().handMoment?.name).toBe('rest');
  expect(s.run.gateTick).toBeGreaterThanOrEqual(hand.inputFrom);
  const ready = app.draw(), final = rows(ready), last = frames.at(-1)!;
  expect(final.map(t => t.id)).toEqual(['card:0', 'card:1', 'card:2']);
  expect(final.every(t => t.enabled && inside(t.drawn, c.layout().safe))).toBe(true);
  expect(final.map(t => t.drawn.y)).toEqual(Array(3).fill(final[0]!.drawn.y));
  for (const [a, b] of [[0, 1], [1, 2]]) {
    const left = final[a]!.drawn;
    expect(left.x + left.width).toBeLessThan(final[b]!.drawn.x);
  }
  expect(leaks(ready)).toEqual([]);
  const slots = boxes(ready, 'slot.hud'), track = boxes(ready, 'bar.xp.track');
  expect(slots).toHaveLength(12);
  expect(track).toHaveLength(1);
  const lanceArt = (page: Composed) => page.items.flatMap(t => t.kind === 'rect' && t.alpha === 1
    && t.art?.address === itemAddress('knight_lance') && slots.some(r => inside(t.rect, r)) ? [t.rect] : []);
  expect(lanceArt(ready)).toHaveLength(1);
  const gained = app.press(final[2]!);
  for (const l of [faces[2]!.partner!, faces[2]!.element!, faces[2]!.mount!.gains]) expect(ink(gained, say(l))).toHaveLength(1);
  expect(c.ui().handDetail).toBeNull();
  expect(leaks(app.draw())).toEqual([]);
  c.handFocus(final[0]!);
  expect(c.ui().handFocus).toEqual({ card: 0 });
  expect(ink(app.draw(), say(faces[0]!.partner!)).length).toBeGreaterThan(0);
  c.handFocus(null);
  expect(frozen()).toBe(before);

  // Finish the entire diagnostic even when the very first picture has a pane.
  const faults = new Map<string, number[]>(), rising = new Set<number>(), pulses: number[] = [];
  const bad = (what: string, step: number) => faults.set(what, [...(faults.get(what) ?? []), step]);
  const equal = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
  const lesson = (p: Composed) => ink(p, words(CARD_TOOLS)).map(t => t.rect);
  expect(lesson(ready)).toHaveLength(1);
  for (const [i, { m, page }] of frames.entries()) {
    const controls = rows(page), parts = m.parts;
    for (const text of leaks(page)) bad(text, i);
    if (!equal(slots, boxes(page, 'slot.hud')) || !equal(lanceArt(page), lanceArt(ready))
      || !equal(track, boxes(page, 'bar.xp.track'))) bad('HUD', i);
    if (!equal(lesson(page), lesson(ready))) bad('Charges', i);
    const badges = page.items.flatMap(t => t.kind === 'rect' && t.alpha > 0
      && (t.piece?.part === 'badge.count' || t.piece?.part === 'badge.count.wide') ? [t.alpha] : []);
    if (!equal(badges, parts.tools ? Array(4).fill(parts.tools) : [])) bad('tool fade', i);
    const gold = page.items.flatMap(t => t.kind === 'rect' && t.alpha > 0 && t.piece?.part === 'bar.fill.gold'
      && t.well?.piece.part === 'bar.xp.track' ? [t.alpha] : []);
    const pulse = parts.xpPulse === null ? 0 : c.flashing() === 'on' ? Math.sin(Math.PI * parts.xpPulse) : 1;
    if (!equal(gold, pulse ? [pulse] : [])) bad('XP', i);
    if (gold.length) pulses.push(i);
    const visible = parts.cards.flatMap((a, j) => a.rise && a.light ? [final[j]!.id] : []);
    if (!equal(controls.map(t => t.id), visible)) bad('order or pane', i);
    if (ink(page, words('run.card.partner_evo')).length !== visible.length) bad('EVO', i);
    for (const [j, face] of faces.entries()) {
      const t = controls.find(row => row.id === final[j]!.id), box = final[j]!.drawn;
      const share = parts.cards[j]!, alpha = share.light * (1 - (1 - share.rise) ** 3);
      const labels = [nameOf(face.card.item!), say(face.effect)];
      for (const text of labels) {
        const hits = ink(page, text);
        if (!equal(hits.map(h => h.alpha), alpha ? [alpha] : []) ||
          hits.some(h => !t || !inside(h.rect, t.drawn) || (h.fit ?? 1) !== 1)) bad(text, i);
      }
      if (!t) continue;
      if (t.drawn.x !== box.x || t.drawn.width !== box.width || t.drawn.height !== box.height
        || t.drawn.y < box.y || !inside(t.drawn, c.layout().safe)
        || (share.rise === 1 && t.drawn.y !== box.y)) bad('lane ' + j, i);
      if (t.drawn.y > box.y) rising.add(j);
    }
  }
  const shape = (p: Composed) => rows(p).map(t => [t.id, t.drawn, t.hit]);
  if (!equal(shape(last.page), shape(ready))) bad('jump at unlock', steps - 1);
  const spans = [...faults].map(([issue, at]) => [issue, at[0], at.at(-1), at.length]);
  console.info('arrival', JSON.stringify({ glass, calm, flash, steps, last: last.tick, gate: hand.inputFrom,
    unlocked: s.run.gateTick, pulses, rising: [...rising], lanes: final.map(t => t.drawn), spans }));
  expect(spans).toEqual([]);
  expect([...rising]).toEqual(calm ? [] : [0, 1, 2]);
  expect(pulses.length).toBeGreaterThan(0);
  expect(pulses.at(-1)! - pulses[0]! + 1).toBe(pulses.length);
}

it('raises the ordinary second deal into its live lanes', async () => { await arrive('ordinary', false, 'on'); });
it('fades the ordinary second deal in place', async () => { await arrive('ordinary', true, 'off'); });
it('raises the uncut second deal with reduced flashing', async () => { await arrive('uncut', false, 'reduced'); });
it('fades the uncut second deal without a jump', async () => { await arrive('uncut', true, 'on'); });
it('raises the inset second deal with flashing off', async () => { await arrive('inset', false, 'off'); });
it('fades the inset second deal under Charges', async () => { await arrive('inset', true, 'reduced'); });
