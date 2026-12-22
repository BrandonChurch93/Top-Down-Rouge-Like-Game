// Earn the hand, then compare the page's own XP well with its entrance share.
import './fit/limit-loop';
import { beforeAll, expect, it } from 'vitest';
import { createCore, type Core } from '../../src/app/core';
import type { CisternDraw } from '../../src/app/hand-cistern';
import { views } from '../../src/data/views';
import { iconWidth } from '../../src/ui/beside';
import { xpShare } from '../../src/ui/bind';
import { handRoomPct } from '../../src/ui/binders/first-hand-lesson';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { bindCarriedXp, bindGeneratedHud } from '../../src/ui/binders/g2/hand-hud';
import { reserveTemple } from '../../src/ui/binders/g2/hand-temple';
import { FIRST, HAND_MOMENTS, screens } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { pctOf } from '../../src/ui/chest-extras';
import { compose, type Composed } from '../../src/ui/compose';
import { formMoment, HAND_STANDARD } from '../../src/ui/flow';
import { codeOf, COMMITTED, COMMITTED_FAULTS, lay, rampBands, rowOf, wellOf } from '../../src/ui/kit-register';
import { loadLaid } from '../../src/ui/laid';
import { loadedLayout, loadLayout, type LayoutFile } from '../../src/ui/layouts';
import { widths } from '../../src/ui/own-words';
import { textScales } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, SEED, stepTo, windowOf } from '../app/helpers';

const pct = pctOf(Math.max(...textScales()));
const [on, reduced, off] = views.hitFlashMostPerS.order;
let side: LayoutFile;

beforeAll(async () => {
  await widths();
  for (const p of [handRoomPct(), pct]) await loadLayout(screens[0], HAND_MOMENTS.first, 'ipad', p);
  await loadLayout(HAND_STANDARD.id, HAND_STANDARD.moment, 'ipad', pct);
  side = (await loadLaid(HAND_STANDARD.id, HAND_STANDARD.moment, 'sideways_phone', pct))!;
  expect(COMMITTED_FAULTS).toEqual([]);
});

function earn(mode: string, calm = false, window = 'ipad') {
  const core = createCore({ window: windowOf(window), seed: SEED, handMoment: true });
  core.setTextSize(pct);
  core.setReduceMotion(calm ? 'on' : 'off');
  core.store.setSetting('flashing', mode);
  core.act('menu.title.ride');
  stepTo(core, HAND_STANDARD.id);
  expect(core.screen()).toMatchObject(HAND_STANDARD);
  expect(core.state()!.run.overlay).toMatchObject({ kind: 'hand', handNo: FIRST });
  expect(core.ui().handMoment?.name).toBe('entrance');
  expect(core.flashing()).toBe(calm && mode === on ? reduced : mode);
  return core;
}

function fresh(core: Core) {
  const screen = core.screen(), state = core.state()!, facts = core.ui(), family = core.layout().family;
  const sibling = (moment: string) => loadedLayout(screen.id, moment, family, core.store.textSizePct());
  const source = sibling(formMoment(screen.id, screen.moment!, family, core.store.textSizePct()))!;
  const room = roomUnderBanner(screen.id, source, screen.moment, core.banner(), sibling);
  const view = core.view(), flashing = core.flashing();
  const original = bound(screen.id, room.file, state, facts, !core.fixed(), room.sibling, view, flashing);
  const draw: CisternDraw = { core, room, state, facts, view, flashing, contact: null };
  return { draw, original, state };
}

function picture(core: Core, file: LayoutFile) {
  return compose(file, core.layout(), { overScene: true, words, nameOf, deviceScale: core.window().deviceScale,
    scroll: {}, shut: core.shut, cut: p => COMMITTED.parts[p] !== undefined,
    well: (p, r) => wellOf(COMMITTED, p, r), iconWidth: (p, h) => iconWidth(COMMITTED, p, h) });
}

function well(page: Composed) {
  const tracks = page.items.filter(i => i.kind === 'rect' && i.piece?.part === 'bar.xp.track');
  expect(tracks).toHaveLength(1);
  return page.items.flatMap(i => {
    if (i.kind !== 'rect' || i.piece?.part !== 'bar.fill.gold' || i.well?.piece.part !== 'bar.xp.track') return [];
    expect(rowOf(COMMITTED, i.piece)).toBeNull();
    expect(lay(COMMITTED, i.well.piece, i.well.rect)).toMatchObject({ kind: 'slices', part: 'bar.xp.track' });
    const code = codeOf(COMMITTED, i.piece);
    expect(code).toMatchObject({ name: 'bar.fill.gold', row: { kind: 'ramp' } });
    const bands = code?.row.kind === 'ramp' ? rampBands(code.row, i.rect) : [];
    expect(new Set(bands.map(b => b.color)).size).toBeGreaterThan(1);
    let y = i.rect.y;
    for (const { rect, color } of bands) {
      expect([rect.x, rect.width]).toEqual([i.rect.x, i.rect.width]);
      expect(rect.height).toBeGreaterThan(0);
      expect(rect.y).toBeCloseTo(y);
      expect(color >> 16).toBeGreaterThan((color >> 8) & 255);
      expect((color >> 8) & 255).toBeGreaterThan(color & 255);
      y += rect.height;
    }
    expect(y).toBeCloseTo(i.rect.y + i.rect.height);
    expect(i.well.rect).toEqual(tracks[0]!.rect);
    expect(i.rect).toEqual(wellOf(COMMITTED, i.well.piece, i.well.rect));
    return [i.alpha];
  });
}

function entrance(mode: string, calm = false) {
  const core = earn(mode, calm);
  const seen: number[][] = [], wanted: number[][] = [];
  for (let n = 0; n < handLimit() && core.ui().handMoment?.name === 'entrance'; n++) {
    const { original, draw, state } = fresh(core);
    const { facts, room, flashing } = draw;
    const { xpPulse, field } = facts.handMoment!.parts;
    const snapshot = () => JSON.stringify([original, room.file, state, facts, core.replay()!.inputs]);
    const before = snapshot();
    const laid = bindCarriedXp(original, room.file, state, facts, flashing);
    expect(snapshot() === before).toBe(true);
    const track = laid.elements.find(e => e.part === 'bar.xp.track')!;
    const source = room.file.elements.find(e => e.part === 'bar.xp.track')!;
    expect([track.box, track.pin]).toEqual([source.box, source.pin]);
    expect(track.children!.filter(e => e.part === 'bar.fill.cyan').map(e => e.amount))
      .toEqual([state.xp.handQueue.length ? 1 : xpShare(state)]);
    expect(laid.elements.filter(e => e.dim === 'play').map(e => e.light)).toEqual([field]);
    expect(laid.elements.filter(e => e !== track)).toEqual(original.elements.filter(e => e.part !== 'bar.xp.track'));
    const page = picture(core, laid);
    expect(page.controls).toEqual(picture(core, original).controls);
    seen.push(well(page));
    const alpha = xpPulse === null ? 0 : flashing === on ? Math.sin(Math.PI * xpPulse) : 1;
    wanted.push(alpha > 0 ? [alpha] : []);
    if (xpPulse === null) break;
    expect(core.step()).toBe(true);
  }
  expect(wanted.flat().length).toBeGreaterThan(1);
  expect(wanted.at(-1)).toEqual([]);
  expect(seen, 'Gold in the carried experience well by entrance frame').toEqual(wanted);
}

it('The earned tablet entrance lights its existing experience well once', () => {
  entrance(on!);
});

it('Reduced flashing keeps the tablet highlight steady until the pulse ends', () => {
  entrance(reduced!);
});

it('Flashing off shows a steady tablet highlight without a sweep', () => {
  entrance(off!);
});

it('Reduce Motion uses the effective flashing word from the running game', () => {
  entrance(on!, true);
});

it('The settled Temple hand keeps the carried track without a second light', () => {
  const core = earn(on!);
  for (let n = 0; n < handLimit(); n++) {
    const state = core.state()!, hand = state.run.overlay;
    if (hand?.kind === 'hand' && core.ui().handMoment?.name === 'rest' &&
        !state.run.frozen && state.run.gateTick >= hand.inputFrom) break;
    core.step();
  }
  const { original, draw } = fresh(core);
  expect(draw.facts.handMoment?.name).toBe('rest');
  const reserve = reserveTemple(original, draw, null);
  expect(reserve).not.toBeNull();
  const temple = reserve!(original, draw);
  expect(temple).not.toBe(original);
  const laid = bindCarriedXp(temple, draw.room.file, draw.state, draw.facts, draw.flashing);
  expect(laid).toBe(temple);
  const key = JSON.stringify([core.screen(), false, core.layout(), pct, {}, core.saveStands(), laid.elements]);
  const seal = core.prepareHand(draw.room.file, laid);
  const page = picture(core, laid);
  expect(well(page)).toEqual([]);
  expect(page.controls.filter(t => t.id.startsWith('card:'))).toHaveLength(4);
  expect(seal?.(page).current(draw.room.file, page)).toBe(true);
  expect(key).toContain('bar.xp.track');
});

it('The generated sideways strip retains its own pulse and steady modes', () => {
  const core = earn(on!, false, 'phoneSideways');
  expect(core.step()).toBe(true);
  const state = core.state()!, facts = core.ui(), pulse = facts.handMoment!.parts.xpPulse!;
  expect(pulse).toBeGreaterThan(0);
  const before = JSON.stringify([side, state, facts]);
  for (const mode of [on, reduced, off]) {
    const elements = structuredClone(side.elements);
    bindGeneratedHud(elements, side, state, facts, mode);
    const page = picture(core, { ...side, elements });
    expect(well(page)).toEqual([mode === on ? Math.sin(Math.PI * pulse) : 1]);
    expect(elements.filter(e => e.dim === 'play')).toHaveLength(1);
    expect(elements.filter(e => /^(weapon|relic) slot \d+$/.test(e.name))).toHaveLength(12);
  }
  expect(JSON.stringify([side, state, facts]) === before).toBe(true);
});

it('Ambiguous wells and stale or interrupted frames keep their original page', () => {
  const core = earn(on!);
  const previous = fresh(core);
  expect(core.step()).toBe(true);
  const { original, draw, state } = fresh(core);
  const { room, facts, flashing } = draw;
  const light = (file: LayoutFile) => bindCarriedXp(file, room.file, state, facts, flashing);
  const track = original.elements.find(e => e.part === 'bar.xp.track')!;
  const replace = (part: typeof track) => ({ ...original, elements: original.elements.map(e => e === track ? part : e) });
  const lit = light(original);
  expect(lit).not.toBe(original);
  for (const file of [lit, room.file, side, previous.original,
    { ...original, shape: side.shape }, { ...original, text_scale: side.text_scale / 2 },
    { ...original, elements: original.elements.filter(e => e !== track) },
    { ...original, elements: [...original.elements, structuredClone(track)] },
    { ...original, elements: [...original.elements, { name: 'duplicate', children: [track] }] },
    { ...original, elements: [...original.elements, original.elements.find(e => e.dim === 'play')!] },
    replace({ ...track, hidden: true }), replace({ ...track, box: [] }), replace({ ...track, children: [] }),
    replace({ ...track, children: [...track.children!, ...track.children!] }),
    replace({ ...track, children: [{ ...track.children![0]!, amount: Number.NaN }] })]) {
    const before = JSON.stringify(file);
    expect(light(file) === file).toBe(true);
    expect(JSON.stringify(file) === before).toBe(true);
  }
  expect(bindCarriedXp(original, room.file, null, facts, flashing)).toBe(original);
  expect(bindCarriedXp(original, structuredClone(room.file), state, facts, flashing)).toBe(original);
  expect(bindCarriedXp(original, room.file, state, { ...facts, controllerLost: true }, flashing)).toBe(original);
  expect(bindCarriedXp(original, room.file, state, { ...facts, handMoment: null }, flashing)).toBe(original);
  expect(bindCarriedXp(original, room.file, state, facts, '')).toBe(original);
});
