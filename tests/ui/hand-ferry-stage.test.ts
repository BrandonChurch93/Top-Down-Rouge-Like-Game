import './fit/limit-loop';
import { beforeAll, expect, it } from 'vitest';
import { createCore, releaseHand, type Core } from '../../src/app/core';
import type { CisternDraw } from '../../src/app/hand-cistern';
import { TapWatch } from '../../src/app/inputs/tap';
import { settingNumber } from '../../src/data/index';
import styles from '../../src/data/ui/styles.json';
import { iconWidth } from '../../src/ui/beside';
import { handRoomPct } from '../../src/ui/binders/first-hand-lesson';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { captureCarriedFlight } from '../../src/ui/binders/g2/hand-flight';
import { reserveTemple } from '../../src/ui/binders/g2/hand-temple';
import { PANE } from '../../src/ui/binders/hand-detail';
import { handCards } from '../../src/ui/binders/hand-parts';
import { FIRST, HAND_MOMENTS, screens } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { pctOf } from '../../src/ui/chest-extras';
import { compose } from '../../src/ui/compose';
import { formMoment, HAND_STANDARD } from '../../src/ui/flow';
import { itemAddress } from '../../src/ui/item-art';
import { COMMITTED, COMMITTED_FAULTS, rowOf, wellOf } from '../../src/ui/kit-register';
import { loadedLayout, loadLayout, type LayoutFile } from '../../src/ui/layouts';
import { widths } from '../../src/ui/own-words';
import { pinnedRect, textScales } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, SEED, stepTo, windowOf } from '../app/helpers';

const family = 'ipad', pct = pctOf(Math.max(...textScales()));
beforeAll(async () => {
  await widths();
  for (const n of [handRoomPct(), pct]) await loadLayout(screens[0], HAND_MOMENTS.first, family, n);
  await loadLayout(HAND_STANDARD.id, HAND_STANDARD.moment, family, pct);
});

function open(calm: boolean) {
  const core = createCore({ window: windowOf(family), seed: SEED, handMoment: true, deviceReduceMotion: calm });
  core.setTextSize(pct);
  core.act('menu.title.ride');
  stepTo(core, HAND_STANDARD.id);
  const state = core.state()!, hand = state.run.overlay;
  if (hand?.kind !== 'hand') throw new Error('No earned hand');
  for (let n = 0; n < handLimit() && (core.ui().handMoment?.name !== 'rest' ||
    state.run.frozen || state.run.gateTick < hand.inputFrom); n++) core.step();
  expect(hand.handNo).toBe(FIRST);
  expect(core.ui().handMoment?.name).toBe('rest');
  expect(core.screen()).toMatchObject(HAND_STANDARD);
  return { core, state, hand };
}

function current(core: Core) {
  const screen = core.screen(), state = core.state()!, facts = core.ui();
  const sibling = (moment: string) => loadedLayout(screen.id, moment, core.layout().family, core.store.textSizePct());
  const source = sibling(formMoment(screen.id, screen.moment!, core.layout().family, core.store.textSizePct()))!;
  const room = roomUnderBanner(screen.id, source, screen.moment, core.banner(), sibling);
  const view = core.view(), flashing = core.flashing();
  const draw: CisternDraw = { core, state, facts, room, view, flashing, contact: null };
  const file = bound(screen.id, room.file, state, facts, !core.fixed(), room.sibling, view, flashing);
  return { file, draw };
}

function page(c: Core, file: LayoutFile) {
  return compose(file, c.layout(), { overScene: true, words, nameOf, deviceScale: c.window().deviceScale,
    scroll: {}, shut: c.shut, cut: p => COMMITTED.parts[p] !== undefined,
    well: (p, r) => wellOf(COMMITTED, p, r), iconWidth: (p, h) => iconWidth(COMMITTED, p, h) });
}

function select(core: Core, rest: LayoutFile, source: LayoutFile, at: number) {
  const key = JSON.stringify([core.screen(), false, core.layout(), core.store.textSizePct(), {}, core.saveStands(), rest.elements]);
  const seal = core.prepareHand(source, rest);
  const composed = page(core, rest), controls = composed.controls;
  expect(COMMITTED_FAULTS).toEqual([]);
  const slots = composed.items.flatMap(i => i.kind !== 'text' && i.piece?.part === 'slot.hud' ? [i.piece] : []);
  expect(slots.length).toBeGreaterThan(0);
  for (const piece of slots) expect(rowOf(COMMITTED, piece)).not.toBeNull();
  // Submitted to the synchronous test surface, not a claim of resident textures.
  const frame = seal!(composed);
  expect(frame.current(source, composed)).toBe(true);
  expect(key).toContain(HAND_STANDARD.id);
  frame.submit(composed, { visible: () => true, render: p => p });
  const row = controls.find(t => t.id === 'card:' + at && t.name !== PANE)!;
  const point = { x: row.hit.x + row.hit.width / 2, y: row.hit.y + row.hit.height / 2 };
  const pointer = controls.indexOf(row), taps = new TapWatch();
  expect(core.pressed(point)).toBe(true);
  expect(core.handRest(row)).toBe(true);
  taps.begin({ pointer, id: row.id, screen: core.screen().id + '/' + core.screen().moment,
    ...point, along: (point.x - row.drawn.x) / row.drawn.width });
  const pick = releaseHand(core, taps, { pointer, id: row.id, enabled: row.enabled }, pointer, true,
    settingNumber('level_up_long_press_s') / 2, q => [...controls].reverse().find(t => t.enabled && !t.unseen &&
      q.x >= t.hit.x && q.y >= t.hit.y && q.x < t.hit.x + t.hit.width && q.y < t.hit.y + t.hit.height) ?? null, point);
  expect(pick?.id).toBe(row.id);
  expect(core.act(pick!.id, pick!.along)).toBe('input');
}

function journey(calm: boolean) {
  const { core, state, hand } = open(calm);
  const first = current(core);
  const temple = calm ? null : reserveTemple(first.file, first.draw, null);
  const rest = temple ? temple(first.file, first.draw) : first.file;
  if (!calm) expect(rest).not.toBe(first.file);
  const at = core.ui().handOpen!, card = hand.cards[at]!;
  const row = handCards(rest.elements)[at]!;
  const slots = card.kind === 'weapon' ? state.build.weapons : state.build.relics;
  expect(card.isNew).toBe(true);
  const destination = card.kind + ' slot ' + (slots.length + 1);
  const address = itemAddress(card.item!);
  const source = page(core, { ...rest, elements: [row] }).items.find(i => i.kind !== 'text' && i.art?.address === address)!.rect;
  const before = structuredClone(hand.cards);
  const receipt = () => JSON.stringify([rest, first.draw.room.file, state, first.draw.facts, core.layout()]);
  const untouched = receipt();
  const carry = captureCarriedFlight(rest, first.draw);
  expect(receipt() === untouched).toBe(true);
  expect(carry).not.toBeNull();
  select(core, rest, first.draw.room.file, at);
  let seen = 0;
  for (let n = 0; n < handLimit(); n++) {
    core.step();
    const frame = core.ui().handMoment;
    if (frame?.name !== 'choice') break;
    expect(frame.before).toEqual(before);
    expect(frame.chosen).toBe(at);
    const { file, draw } = current(core);
    const snapshot = () => JSON.stringify([first.draw.room.file, rest, file, state, draw.facts, core.layout(), core.replay()!.inputs]);
    const saved = snapshot();
    const result = carry!(file, draw, frame);
    expect(snapshot() === saved).toBe(true);
    const effects = result.elements.filter(e => / (in flight|slot lit)$/.test(e.name));
    const target = result.elements.filter(e => e.name === destination);
    expect(target).toHaveLength(1);
    expect(result.elements.some(e => e.name === 'build strip')).toBe(false);
    const t = frame.parts.flight;
    expect(frame.parts.slotLit).toBe(calm);
    if (t === null && !calm) {
      expect(effects).toHaveLength(0);
      continue;
    }
    const [x, y, width, height] = target[0]!.box!;
    const end = pinnedRect(core.layout(), { x, y, width, height }, 'top_left');
    if (seen++ === 0) console.log('carried selection', { calm, at, source, destination, end, step: frame.step });
    expect(effects, 'one scheduled selection at the actual slot').toHaveLength(1);
    expect(result.elements.length).toBe(file.elements.length + 1);
    expect(file.elements.every((el, i) => result.elements[i] === el)).toBe(true);
    expect(carry!(result, draw, frame)).toBe(result);
    expect(result.elements.filter(e => e.part === 'slot.hud')).toEqual(rest.elements.filter(e => e.part === 'slot.hud'));
    const effect = effects[0]!;
    const items = page(core, { ...result, elements: effects }).items;
    if (calm) {
      expect(t).toBeNull();
      expect(effect).toMatchObject({ name: expect.stringMatching(/ slot lit$/), pin: 'top_left',
        box: target[0]!.box, stroke: styles.focus_ring.gold, stroke_w: styles.focus_ring.gold_w });
      expect(effect.picture).toBeUndefined();
      expect(items.some(i => i.kind !== 'text' && i.art)).toBe(false);
      expect(items[0]!.rect).toEqual(end);
    } else {
      expect(effect.name).toMatch(/ in flight$/);
      const pictures = items.flatMap(i => i.kind !== 'text' && i.art ? [i] : []);
      expect(pictures).toHaveLength(1);
      expect(pictures[0]!.art!.address).toBe(address);
      const s = t! * t! * (3 - 2 * t!);
      for (const key of ['x', 'y', 'width', 'height'] as const)
        expect(pictures[0]!.rect[key]).toBeCloseTo(source[key] * (1 - s) + end[key] * s, 6);
    }
  }
  expect(seen).toBeGreaterThan(0);
  expect(core.replay()!.inputs.filter(i => i.type === 'pick')).toMatchObject([{ position: at }]);
  expect(slots.some(s => s.item === card.item) || (card.kind === 'weapon' ? state.build.weapons : state.build.relics)
    .some(s => s.item === card.item)).toBe(true);
}

it('The selected tablet picture travels once from the reserved card to its own slot', () => {
  journey(false);
});

it('Reduced motion lights only the selected tablet slot throughout the choice', () => {
  journey(true);
});

it('A stale offer or chain cannot borrow the empty slot from an ordinary tablet choice', () => {
  const { core, hand, state } = open(false);
  const { file: rest, draw: first } = current(core);
  const at = first.facts.handOpen!, card = hand.cards[at]!;
  const row = handCards(rest.elements)[at]!;
  const art = row.children!.find(e => e.name.endsWith(' art'))!;
  const corrupt = (change: Partial<typeof row>) => ({ ...rest, elements: rest.elements.map(e => e === row ? { ...e, ...change } : e) });
  for (const bad of [first.room.file, corrupt({ pin: 'centre' }), corrupt({ hidden: true }),
    corrupt({ children: [...row.children!, art] }), corrupt({ box: [0, 0, NaN, 0] })])
    expect(captureCarriedFlight(bad, first)).toBeNull();
  const carry = captureCarriedFlight(rest, first)!;
  const source = page(core, { ...rest, elements: [row] }).items.find(i => i.kind !== 'text' && i.art?.address === itemAddress(card.item!))!.rect;
  const slots = card.kind === 'weapon' ? state.build.weapons : state.build.relics;
  const name = card.kind + ' slot ' + (slots.length + 1);
  select(core, rest, first.room.file, at);
  for (let n = 0; n < handLimit(); n++) {
    core.step();
    const frame = core.ui().handMoment;
    if (frame?.name !== 'choice') break;
    if (frame.parts.flight === null) continue;
    const { file, draw } = current(core);
    const slot = file.elements.find(e => e.name === name)!;
    expect(captureCarriedFlight(file, draw)).toBeNull();
    const carried = carry(file, draw, frame);
    const effect = carried.elements.filter(e => e.name.endsWith(' in flight'));
    expect(effect).toHaveLength(1);
    expect(frame.parts.flight).toBe(0);
    expect(page(core, { ...carried, elements: effect }).items.find(i => i.kind !== 'text' && i.art)?.rect).toEqual(source);
    const without = file.elements.filter(e => e !== slot);
    const replace = (change: Partial<typeof slot>) => file.elements.map(e => e === slot ? { ...e, ...change } : e);
    for (const elements of [without, [...file.elements, slot], replace({ hidden: true }), replace({ pin: 'top_right' }),
      replace({ box: [-1, -1, ...slot.box!.slice(2)] }), replace({ part: undefined }), replace({ children: [art] }),
      replace({ children: [effect[0]!] })]) {
      const bad = { ...file, elements };
      expect(carry(bad, draw, frame)).toBe(bad);
    }
    expect(carry(rest, draw, frame)).toBe(rest);
    expect(carry(file, { ...draw, contact: 'mixed' }, frame)).toBe(file);
    expect(carry(file, { ...draw, facts: { ...draw.facts } }, frame)).toBe(file);
    expect(carry(file, { ...draw, room: { ...draw.room, file: rest } }, frame)).toBe(file);
    // Counterexamples only: never put a synthetic swap or replacement into the live core.
    expect(carry(file, draw, { ...frame, name: 'swap', parts: { ...frame.parts, swap: 0 } })).toBe(file);
    expect(carry(file, draw, { ...frame, before: [...frame.before!].reverse() })).toBe(file);
    core.step();
    expect(carry(file, draw, frame)).toBe(file);
    const old = core.layout(), win = core.window();
    core.setWindow({ ...win, name: null, width: win.width + win.deviceScale });
    for (let i = 0; i < handLimit() && core.layout() === old; i++) {
      core.step();
      const held = core.ui().handMoment;
      if (held?.name === 'choice' && state.run.frozen) expect(carry(file, draw, held)).toBe(file);
    }
    expect(core.layout()).not.toBe(old);
    expect(core.layout().family).toBe(family);
    expect(carry(file, draw, frame)).toBe(file);
    return;
  }
  throw new Error('No scheduled flight on the ordinary earned pick');
});
