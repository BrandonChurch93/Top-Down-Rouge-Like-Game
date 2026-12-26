// 9959 follows inspections at rest. Compare the pictures actually installed
// before that rest with the first touchable one, including gate equality.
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
import { clockText } from '../../src/ui/bind';
import { widths } from '../../src/ui/own-words';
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
  const app = presenter(c), steps = c.ui().handMoment!.steps!, frames = [], before = frozen();
  const tools = (p: Composed) => p.controls.filter(t => !t.unseen && t.id.startsWith('run.card.tool_'));
  const pose = (p: Composed) => [...rows(p), ...tools(p)].map(t => [t.id, t.drawn, t.hit]);
  const leaks = (p: Composed) => facts.filter(value => ink(p, value).length);
  const outline = (p: Composed) => [rows(p).map(t => [t.name, t.drawn.x, t.drawn.y]), leaks(p),
    boxes(p, 'slot.hud').length, boxes(p, 'bar.xp.track').length];
  for (let i = 0; i < steps; i++) {
    const m = c.ui().handMoment!;
    expect(m).toMatchObject({ name: 'entrance', step: i, steps });
    const page = app.draw();
    for (const t of [...rows(page), ...tools(page)]) expect(c.handRest(t)).toBe(false);
    expect(c.ui().handDetail ?? null).toBeNull();
    frames.push({ m, page, tick: s.run.gateTick });
    expect(c.step()).toBe(true);
  }
  expect(c.ui().handMoment?.name).toBe('rest');
  expect(s.run.gateTick).toBeGreaterThanOrEqual(hand.inputFrom);
  const ready = app.draw(), last = frames.at(-1)!;
  expect(frozen()).toBe(before);
  const timing = { glass, calm, flash, steps, first: frames[0]!.tick, last: last.tick,
    gate: hand.inputFrom, rest: s.run.gateTick, ready: outline(ready) };
  if (glass === 'ordinary') {
    // DPR1 has no fitted rest. Observe it without requiring the pane.
    console.info('ordinary125', JSON.stringify({ ...timing, trace: frames.map(f => [f.tick, outline(f.page)]) }));
    return;
  }
  const final = rows(ready), slots = boxes(ready, 'slot.hud'), track = boxes(ready, 'bar.xp.track');
  expect(final.map(t => t.id)).toEqual(['card:0', 'card:1', 'card:2']);
  expect(tools(ready)).toHaveLength(4);
  expect([...final, ...tools(ready)].every(t => t.enabled && inside(t.drawn, c.layout().safe))).toBe(true);
  expect(final.every((t, j) => t.drawn.y === final[0]!.drawn.y && (!j ||
    t.drawn.x > final[j - 1]!.drawn.x + final[j - 1]!.drawn.width))).toBe(true);
  expect(slots).toHaveLength(12);
  expect(track).toHaveLength(1);
  const lanceArt = (p: Composed) => p.items.flatMap(t => t.kind === 'rect' && t.alpha === 1 &&
    t.art?.address === itemAddress('knight_lance') && slots.some(r => inside(t.rect, r)) ? [t.rect] : []);
  expect(lanceArt(ready)).toHaveLength(1);
  expect(leaks(ready)).toEqual([]);
  const clock = words('run.hud.clock', { clock: clockText(s.clock.wave) });
  const faults = new Map<string, number[]>(), pulses: number[] = [], rises = new Set<number>();
  const equal = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
  const bad = (why: string, i: number) => faults.set(why, [...(faults.get(why) ?? []), i]);
  for (const [i, { page, m }] of frames.entries()) {
    const { parts, stage } = m, cards = rows(page);
    const alpha = (label: string) => ink(page, label).map(t => t.alpha);
    if (leaks(page).length || cards.some(t => t.name === 'card pane')) bad('passive disclosure', i);
    if ([...cards, ...tools(page)].some(t => t.enabled)) bad('live target', i);
    if (alpha(words(FIRST_CARD)).length || alpha(words(CARD_TOOLS)).length) bad('spent lesson', i);
    if (!equal(slots, boxes(page, 'slot.hud')) || !equal(lanceArt(ready), lanceArt(page))
        || !equal(track, boxes(page, 'bar.xp.track'))) bad('equipment or XP', i);
    if (!equal(alpha(clock), stage.centre ? [stage.centre] : [])) bad('clock', i);
    const heading = stage.words?.light ?? 0;
    if (!equal(alpha(words('run.card.title')), heading ? [heading] : [])) bad('title', i);
    const level = words('run.hud.level', { run_level: parts.roll < .5 ? hand.level - 1 : hand.level });
    if (heading && !ink(page, level).some(t => t.rect.x > c.layout().widthPx / 3 && t.alpha === heading))
      bad('level', i);
    const gold = page.items.flatMap(t => t.kind === 'rect' && t.alpha > 0 && t.piece?.part === 'bar.fill.gold'
      && t.well?.piece.part === 'bar.xp.track' ? [t.alpha] : []);
    const pulse = parts.xpPulse === null ? 0 : c.flashing() === 'on' ? Math.sin(Math.PI * parts.xpPulse) : 1;
    if (!equal(gold, pulse ? [pulse] : [])) bad('pulse', i);
    if (gold.length) pulses.push(i);
    const amounts = page.items.flatMap(t => t.kind === 'rect' && t.alpha > 0 &&
      (t.piece?.part === 'badge.count' || t.piece?.part === 'badge.count.wide') ? [t.alpha] : []);
    if (!equal(amounts, parts.tools ? Array(4).fill(parts.tools) : [])) bad('counts', i);
    const visible = parts.cards.flatMap((a, j) => a.light && a.rise ? [final[j]!.id] : []);
    if (!equal(cards.map(t => t.id), visible)) bad('sequence', i);
    for (const [j, face] of faces.entries()) {
      const t = cards.find(row => row.id === final[j]!.id), box = final[j]!.drawn;
      const share = parts.cards[j]!, light = share.light * (1 - (1 - share.rise) ** 3);
      for (const label of [nameOf(face.card.item!), say(face.effect)]) {
        if (!equal(alpha(label), light ? [light] : []) || ink(page, label).some(a => !t ||
          !inside(a.rect, t.drawn) || (a.fit ?? 1) !== 1)) bad(label, i);
      }
      if (!t) continue;
      const b = t.drawn;
      if (b.x !== box.x || b.width !== box.width || b.height !== box.height || b.y < box.y
        || !inside(b, c.layout().safe) || (share.rise === 1 && b.y !== box.y)) bad('lane ' + j, i);
      if (b.y > box.y) rises.add(j);
      if (boxes(page, 'pips').filter(p => inside(p, b)).length !== 5) bad('pips', i);
      for (const tag of [...face.badges, 'run.card.partner_evo']) {
        const labels = ink(page, words(tag)).filter(a => a.rect.x >= b.x && a.rect.x + a.rect.width <= b.x + b.width);
        if (!equal(labels.map(a => a.alpha), [light])) bad(tag, i);
      }
    }
  }
  if (!equal(pose(last.page), pose(ready))) bad('unlock jump', steps - 1);
  // No demand is carried through unlock. A real read is still needed.
  const delay = restData().longPressS;
  for (const [j, t] of [...final, tools(ready).find(t => t.id === 'run.card.tool_hold')!].entries()) {
    const lift = app.down(app.draw().controls.find(a => a.id === t.id && !a.unseen)!);
    c.handRested(delay);
    const held = app.draw();
    expect(pose(held)).toEqual(pose(ready));
    for (const value of facts) expect(ink(held, value)).toHaveLength(Number(privateLines[j]?.includes(value) ?? false));
    expect(ink(held, words('run.card.help_hold'))).toHaveLength(Number(j === final.length));
    expect(lift(delay)).toBeNull();
    expect(leaks(app.draw())).toEqual([]);
    expect(frozen()).toBe(before);
  }
  const spans = [...faults].map(([issue, at]) => [issue, at[0], at.at(-1), at.length]);
  console.info('trio125', JSON.stringify({ ...timing, opening: outline(frames[0]!.page), boundary: outline(last.page),
    pulses, rises: [...rises], spans }));
  expect(spans, 'locked trio differs from earned lanes').toEqual([]);
  expect([...rises]).toEqual(calm ? [] : [0, 1, 2]);
  expect(pulses.length).toBeGreaterThan(0);
}

it('observes the ordinary second entrance', async () => { await arrive('ordinary', false, 'on'); });
it('observes the calm ordinary second entrance', async () => { await arrive('ordinary', true, 'off'); });
it('raises three private choices on the uncut phone', async () => { await arrive('uncut', false, 'on'); });
it('fades the uncut choices in their earned lanes', async () => { await arrive('uncut', true, 'off'); });
it('raises three private choices with reference insets', async () => { await arrive('inset', false, 'reduced'); });
it('fades the inset choices in their earned lanes', async () => { await arrive('inset', true, 'on'); });
