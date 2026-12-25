// A submitted pair belongs to this hand. It is not permission to reuse
// the old hit map, or to invent a second plate on an unsubmitted deal.
import './fit/limit-loop';
import { beforeAll, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import { filigree } from '../../src/app/hand-filigree';
import type { HandFrame } from '../../src/app/hand-submit';
import { tabletRoute, tabletTouch } from '../../src/app/hand-terrace';
import { TapWatch } from '../../src/app/inputs/tap';
import { overRide } from '../../src/app/title-art';
import { iconWidth } from '../../src/ui/beside';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { PANE } from '../../src/ui/binders/hand-detail';
import { CARD_TOOLS, FIRST_CARD, HAND_MOMENTS } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { compose, type Composed, type ComposeOptions } from '../../src/ui/compose';
import { formMoment, HAND_STANDARD } from '../../src/ui/flow';
import { COMMITTED, wellOf } from '../../src/ui/kit-register';
import { loadedLayout, loadLayout, type LayoutFile } from '../../src/ui/layouts';
import { widths } from '../../src/ui/own-words';
import { SLOT_PART } from '../../src/ui/strip-words';
import type { Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, SEED, toHand, windowOf } from '../app/helpers';

const { id, moment } = HAND_STANDARD;
const tablet = (width: number, height: number) => ({ ...windowOf('ipad'), name: null,
  width, height, deviceScale: 1, insets: { left: 0, top: 0, right: 0, bottom: 0 } });
const clean = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/g, ' ').trim();
const meets = (a: Rect, b: Rect) => a.x < b.x + b.width && b.x < a.x + a.width
  && a.y < b.y + b.height && b.y < a.y + a.height;

beforeAll(async () => {
  await widths();
  for (const pct of [100, 125, 150]) {
    for (const m of [moment, 'hand_pick_hold', 'hand_pick_banish'])
      await loadLayout(id, formMoment(id, m, 'ipad', pct), 'ipad', pct);
    await loadLayout('teach_captions', HAND_MOMENTS.first, 'ipad', pct);
  }
});

function ride(pct: number, submit: boolean) {
  const core = createCore({ seed: SEED, window: tablet(1024, 768), handMoment: true });
  core.setTextSize(pct);
  core.setRideDevice('touch');
  const touch = tabletTouch(core, { pointerId: 1, isPrimary: true, pointerType: 'touch' }, null, null, core.layout().safe);
  const taps = new TapWatch();
  const input = { lastDevice: 'pointer' as const, fingerLast: true, touch, taps, rest: null, mixed: false };
  let page: Composed | null = null, frame: HandFrame | null = null;
  const route = tabletRoute(core, () => ({ page, frame, stale: false, input }));
  toHand(core);
  const state = core.state()!, hand = state.run.overlay;
  if (hand?.kind !== 'hand') throw new Error('No earned hand');
  for (let i = 0; i < handLimit() && core.ui().handMoment?.name !== 'rest'; i++) core.step();
  const cards = structuredClone(hand.cards), charges = { ...state.charges };
  const options: ComposeOptions = { nameOf, words, deviceScale: 1, overScene: true, scroll: {}, shut: core.shut,
    cut: key => !!COMMITTED.parts[key], well: (key, r) => wellOf(COMMITTED, key, r),
    iconWidth: (part, h) => iconWidth(COMMITTED, part, h) };
  const sibling = (m: string) => loadedLayout(id, formMoment(id, m, 'ipad', pct), 'ipad', pct);

  function show(stage: string, send = true) {
    const lay = core.layout(), facts = core.ui(), view = core.view(), flashing = core.flashing();
    const screen = core.screen(), source = sibling(screen.moment!)!;
    const room = roomUnderBanner(id, source, screen.moment, core.banner(), sibling);
    const ordinary = overRide(bound(id, room.file, state, facts, true, room.sibling, view, flashing, 'presenter', true, () => {}));
    const draw = { core, room, state, facts, view, flashing, page, frame, command: () => input };
    const key = (f: LayoutFile) => JSON.stringify([screen, false, lay, pct, {}, core.saveStands(), f.elements]);
    const choice = filigree(ordinary, draw, key, options);
    const file = choice.fitted?.laid ?? choice.ordinary;
    const seal = choice.fitted?.seal ?? core.prepareHand(source, file);
    page = compose(file, lay, options);
    frame = seal?.(page) ?? null;
    if (choice.fitted) expect(frame).not.toBeNull();
    if (send && frame) route.submit(frame, page, { visible: () => lay === core.layout(),
      render(p) { expect(p).toBe(page); return p; } });
    const ink = (k: string) => page!.items.filter(v => v.kind === 'text' && v.sizePx > 0
      && v.alpha * v.color.alpha > 0 && clean(v.text) === clean(words(k)));
    const slots = page.items.filter(v => v.kind === 'rect' && v.alpha > 0 && v.piece?.part === SLOT_PART);
    const controls = page.controls.filter(c => !c.unseen && /^(card:|run\.card\.tool_)/.test(c.id));
    const targets = controls.flatMap(c => [c.hit, c.drawn, ...c.over.map(v => v.rect)]);
    const safe = lay.safe;
    const clear = [...slots, ...ink(FIRST_CARD), ...ink(CARD_TOOLS)].every(({ rect: r }, i, all) =>
      r.y >= safe.y && r.x >= safe.x && r.x + r.width <= safe.x + safe.width && r.y + r.height <= safe.y + safe.height
      && !targets.some(t => meets(t, r)) && !all.slice(i + 1).some(v => meets(v.rect, r)));
    const shape = controls.map(c => [c.id, ...[c.drawn.x - lay.block.x, c.drawn.y - lay.block.y,
      c.drawn.width, c.drawn.height].map(n => Math.round(n / lay.pxPerUnit))]);
    const text = page.items.flatMap(v => v.kind === 'text' && v.alpha * v.color.alpha > 0 ? [clean(v.text)] : []);
    const faces = controls.filter(c => c.id.startsWith('card:'));
    if (!submit && stage === 'unsubmitted' && pct === 150) {
      // A fresh idle Bay can open without a previous landing. It still
      // has just the first instruction, wrapped beside the open selector.
      expect(choice.fitted?.laid).toBe(file);
      expect(frame?.current(source, page)).toBe(true);
      expect([facts.handOpen, faces.find(c => c.name === PANE)?.id]).toEqual([0, 'card:0']);
      const first = ink(FIRST_CARD)[0];
      expect(first?.kind === 'text' && !first.clip && (first.fit ?? 1) >= 1 && first.told?.length === 2).toBe(true);
      expect([faces.length, ink('run.card.badge_new').length, slots.length, clear]).toEqual([4, 4, 12, true]);
    }
    return { stage, shape, text, pair: core.handSubmittedPair(), slots: slots.length, clear,
      faces: faces.length, fresh: ink('run.card.badge_new').length,
      tips: [ink(FIRST_CARD).length, ink(CARD_TOOLS).length], ordinary: file === ordinary };
  }

  const first = show('start', submit);
  const pair = submit && pct !== 150;
  expect(first.pair).toBe(pair);
  function resize(w: number, h: number) {
    const before = { page, frame };
    core.setWindow(tablet(w, h));
    for (let i = 0; i < handLimit() && (core.layout().widthPx !== w || state.run.frozen); i++) core.step();
    expect([core.layout().widthPx, state.run.frozen, state.run.pause, core.ui().handMoment?.name]).toEqual([w, false, null, 'rest']);
    if (before.page && before.frame) expect(before.frame.current(sibling(moment)!, before.page)).toBe(false);
  }
  resize(1000, 750);
  if (!submit) {
    const declined = show('unsubmitted');
    expect([declined.ordinary, declined.pair, declined.tips]).toEqual([pct !== 150, false, [1, 0]]);
    return;
  }
  if (pair) {
    taps.begin({ pointer: 1, id: 'card:0', screen: id + '/' + moment, x: 0, y: 0, along: undefined });
    const stale = show('stale tap', false);
    expect([stale.ordinary, stale.tips, taps.waits(1)]).toEqual([true, [1, 0], true]);
    taps.drop();
  }
  const observations = [first, show('smaller')];
  for (const tool of ['hold', 'banish']) {
    const action = 'run.card.tool_' + tool;
    expect(core.act(action)).toBe('screen');
    observations.push(show(tool));
    expect(core.act(action)).toBe('screen');
    observations.push(show('cancel ' + tool));
  }
  resize(1024, 768);
  observations.push(show('return'));
  expect(state.run.overlay).toMatchObject({ kind: 'hand', handNo: 1, op: 1, cards, banishAsk: null });
  expect(state.charges).toEqual(charges);
  expect(core.replay()!.inputs.some(e => e.type === 'pick')).toBe(false);
  const issues = observations.flatMap(({ stage, shape, text, ...actual }) => {
    const armed = stage === 'hold' || stage === 'banish';
    const count = pct === 150 ? 4 : 3;
    const checks = { ...actual, geometry: armed || !pair || JSON.stringify(shape) === JSON.stringify(first.shape),
      copy: armed || !pair || JSON.stringify(text) === JSON.stringify(first.text) };
    const wanted = { pair, slots: 12, clear: true, faces: count, fresh: count,
      tips: armed ? [0, 0] : [1, Number(pair)], geometry: true, copy: true };
    return Object.entries(wanted).flatMap(([k, v]) => {
      const found = checks[k as keyof typeof checks];
      return JSON.stringify(found) === JSON.stringify(v) ? [] : [{ pct, stage, k, found, expected: v }];
    });
  });
  expect(issues).toEqual([]);
}

for (const pct of [100, 125, 150]) {
  it('carries the submitted tablet lessons through resize, tools and return at ' + pct, () => ride(pct, true));
  it('does not promote a never-submitted tablet picture at ' + pct, () => ride(pct, false));
}
