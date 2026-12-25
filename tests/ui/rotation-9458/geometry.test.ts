// The same portrait has opposite block-origin rounding at 1x and 2x.
// Exercise the real fitter independently of the submitted-page assertions.
import '../fit/limit-loop';
import { beforeAll, expect, it } from 'vitest';
import { createCore, type Core } from '../../../src/app/core';
import { formsOf } from '../../../src/app/forms';
import { clerestoryRoute } from '../../../src/app/hand-clerestory-route';
import { TapWatch } from '../../../src/app/inputs/tap';
import { roomUnderBanner } from '../../../src/ui/binders/g2/banner-room';
import { bound } from '../../../src/ui/bound';
import { HAND_STANDARD } from '../../../src/ui/flow';
import { uprightLarge, uprightLargeWindow } from '../../../src/ui/lay-upright-large';
import { loadedLayout } from '../../../src/ui/layouts';
import { pinnedRect, type Rect } from '../../../src/ui/window-rule';
import { handLimit, SEED } from '../../app/helpers';

const forms = formsOf(), pct = 150;
const screen = (deviceScale: number, turned: boolean) => ({
  name: null, touch: true, deviceScale, insets: { top: 0, left: 0, right: 0, bottom: 0 },
  width: (turned ? 768 : 1024) * deviceScale, height: (turned ? 1024 : 768) * deviceScale,
});
beforeAll(async () => {
  for (const family of ['ipad', 'upright_phone'] as const) {
    await forms.hold(family, pct);
    expect(forms.state(family, pct)).toBe('held');
  }
});

function earn(dpr: number, turn: boolean, inset = 0) {
  const core = createCore({ seed: SEED, window: screen(dpr, !turn), handMoment: true,
    forms: (family, size) => forms.state(family, size) });
  core.setTextSize(pct);
  core.setRideDevice('touch');
  expect(core.act('menu.title.ride')).toBe('screen');
  const state = core.state()!;
  function wait(ready: () => boolean) {
    const limit = handLimit();
    for (let i = 0; i < limit && !ready() && !state.run.end; i++) core.step();
    expect(ready()).toBe(true);
  }
  const settled = () => state.run.overlay?.kind === 'hand' && state.run.gateTick >= state.run.overlay.inputFrom
    && core.ui().handMoment?.name === 'rest';
  wait(settled);
  if (turn) {
    expect(core.layout().family).toBe('ipad');
    const portrait = screen(dpr, true);
    portrait.insets.bottom = inset;
    core.setWindow(portrait);
    wait(() => core.screen().id === 'pause');
    core.act('run.pause.resume');
    wait(() => core.screen().id === HAND_STANDARD.id);
    const h = state.run.overlay;
    if (h?.kind !== 'hand') throw new Error('Resume lost the deal');
    expect(h.inputFrom - state.run.gateTick).toBe(20);
    const guarded = draw(core);
    expect(uprightLarge(guarded.original, guarded).standing).toBeNull();
    wait(settled);
  }
  expect(core.screen()).toMatchObject(HAND_STANDARD);
  expect(core.layout().family).toBe('upright_phone');
  return core;
}

function draw(core: Core) {
  const { id, moment } = HAND_STANDARD;
  const sibling = (m: string) => loadedLayout(id, m, core.layout().family, pct);
  const room = roomUnderBanner(id, sibling(moment)!, moment, core.banner(), sibling);
  const state = core.state()!, facts = core.ui(), view = core.view(), flashing = core.flashing();
  const original = bound(id, room.file, state, facts, true, room.sibling, view, flashing);
  return { original, core, room, state, facts, view, flashing, previous: null, contact: null };
}

it('a fresh portrait start at tablet size cannot claim a renewed gate', () => {
  const core = earn(1, false);
  expect(core.turnsLaid()).toBe(0);
  expect(uprightLargeWindow(core)).toBe(false);
});

it('an inset hidden by the design margin is still not the zero-inset turn', () => {
  const core = earn(1, true, 1);
  expect(core.turnsLaid()).toBe(1);
  expect(uprightLargeWindow(core)).toBe(false);
});

it.each([1, 2])('turned %ix: pins own the edges even when the centred block rounds', dpr => {
  const core = earn(dpr, true), d = draw(core), lay = core.layout();
  expect(Math.sign(lay.block.y - lay.safe.y)).toBe(dpr === 1 ? 1 : -1);
  const fit = uprightLarge(d.original, d);
  expect(fit.reason).toBeUndefined();
  expect(fit.standing).not.toBeNull();
  const bounds = (box: number[]): Rect => ({ x: box[0], y: box[1], width: box[2], height: box[3] });
  const elements = fit.laid.elements.filter(e => !e.hidden);
  const bar = elements.find(e => e.part === 'bar.xp.track')!;
  const top = pinnedRect(lay, bounds(bar.box!), 'span_top').y;
  const tools = elements.filter(e => e.kind === 'tool').map(e => {
    expect(e.pin).toBe('bottom');
    return pinnedRect(lay, bounds(e.box!), 'bottom');
  });
  expect(tools).toHaveLength(4);
  const margin = lay.heightPx - Math.max(...tools.map(t => t.y + t.height));
  expect(top).toBe(lay.safe.y);
  expect(margin).toBeCloseTo(top, 8);
  expect(uprightLarge(d.original, { ...d, contact: 'mixed' }).standing).toBeNull();
});

it('a cold portrait observer after Resume cannot claim an unobserved gate', () => {
  const core = earn(1, true), d = draw(core), taps = new TapWatch();
  const route = clerestoryRoute(core, () => ({ page: null, frame: null, stale: false, onHand: false, key: '',
    mixed: false, fingerLast: true, lastDevice: 'pointer', rest: null, taps }));
  expect(route.largeDeal()).toBe(true);
  expect(route.plan({ ...d, ready: true, ordinary: d.original, lackingKey: null, dress: f => f,
    keyOf: () => '', kitHolds: () => true, composePage: () => { throw new Error('cold fit proposed'); } })).toBeNull();
});
