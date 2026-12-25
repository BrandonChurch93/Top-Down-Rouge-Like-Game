// The live tablet presenter with a synchronous, kit-ready surface. A resize
// retires the old touch receipt; the new picture must stand on its own.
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
import { FIRST_CARD, HAND_MOMENTS } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { compose, type Composed, type ComposeOptions } from '../../src/ui/compose';
import { HAND_STANDARD } from '../../src/ui/flow';
import { COMMITTED, wellOf } from '../../src/ui/kit-register';
import { loadLayout, loadedLayout, type LayoutFile } from '../../src/ui/layouts';
import { widths } from '../../src/ui/own-words';
import { SLOT_PART } from '../../src/ui/strip-words';
import type { Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, SEED, toHand, windowOf } from '../app/helpers';

const { id, moment } = HAND_STANDARD;
const tablet = (width: number, height: number) => ({ ...windowOf('ipad'), name: null, width, height,
  deviceScale: 1, insets: { top: 0, bottom: 0, left: 0, right: 0 } });
const overlaps = (a: Rect, b: Rect) => a.x < b.x + b.width && b.x < a.x + a.width
  && a.y < b.y + b.height && b.y < a.y + a.height;
const clean = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/g, ' ').trim();

beforeAll(async () => {
  await widths();
  for (const pct of [100, 125, 150]) {
    await loadLayout(id, moment, 'ipad', pct);
    await loadLayout('teach_captions', HAND_MOMENTS.first, 'ipad', pct);
  }
});

function journey(pct: number) {
  const core = createCore({ seed: SEED, window: tablet(1024, 768), handMoment: true });
  core.setTextSize(pct);
  core.setRideDevice('touch');
  const touch = tabletTouch(core, { pointerId: 1, isPrimary: true, pointerType: 'touch' }, null, null, core.layout().safe);
  const taps = new TapWatch();
  const command = () => ({ lastDevice: 'pointer' as const, fingerLast: true, taps, mixed: false, rest: null, touch });
  let page: Composed | null = null, frame: HandFrame | null = null;
  const route = tabletRoute(core, () => ({ page, frame, stale: false, input: command() }));
  toHand(core);
  const state = core.state()!, hand = state.run.overlay;
  if (hand?.kind !== 'hand') throw new Error('Missing earned hand');
  for (let i = 0; i < handLimit() && core.ui().handMoment?.name !== 'rest'; i++) core.step();
  expect([hand.handNo, hand.op, hand.cards.length, hand.cards.every(c => c.isNew && !c.held)]).toEqual([1, 1, 3, true]);
  const original = structuredClone(hand.cards);
  const sibling = (m: string) => loadedLayout(id, m, 'ipad', pct);
  const source = sibling(moment)!;
  const options: ComposeOptions = { overScene: true, scroll: {}, nameOf, words, deviceScale: 1, shut: core.shut,
    cut: part => !!COMMITTED.parts[part], well: (part, r) => wellOf(COMMITTED, part, r),
    iconWidth: (part, h) => iconWidth(COMMITTED, part, h) };

  function show() {
    const lay = core.layout(), facts = core.ui(), view = core.view(), flashing = core.flashing();
    expect([lay.family, facts.handMoment?.name, facts.handMode, state.run.frozen, state.run.pause])
      .toEqual(['ipad', 'rest', 'pick', false, null]);
    const room = roomUnderBanner(id, source, moment, core.banner(), sibling);
    const ordinary = overRide(bound(id, room.file, state, facts, true, room.sibling, view, flashing, 'presenter', true, () => {}));
    const keyOf = (f: LayoutFile) => JSON.stringify([core.screen(), false, lay, pct, {}, core.saveStands(), f.elements]);
    const choice = filigree(ordinary, { core, room, state, facts, view, flashing, command, page, frame }, keyOf, options);
    const laid = choice.fitted?.laid ?? choice.ordinary;
    const seal = choice.fitted?.seal ?? core.prepareHand(source, laid);
    page = compose(laid, lay, options);
    frame = seal?.(page) ?? null;
    if (choice.fitted && !frame) {
      page = compose(ordinary, lay, options);
      frame = core.prepareHand(source, ordinary)?.(page) ?? null;
    }
    if (frame) route.submit(frame, page, { visible: () => core.layout() === lay,
      render(p) { expect(p).toBe(page); return p; } });
    else route.leave();
    const ink = (key: string) => page!.items.filter(t => t.kind === 'text' && t.alpha * t.color.alpha > 0
      && t.sizePx > 0 && clean(t.text) === clean(words(key)));
    const news = ink('run.card.badge_new'), lesson = ink(FIRST_CARD);
    const gear = page.items.filter(t => t.kind === 'rect' && t.alpha > 0 && t.piece?.part === SLOT_PART);
    const active = page.controls.filter(c => !c.unseen && c.enabled);
    const cards = active.filter(c => c.id.startsWith('card:'));
    const tools = active.filter(c => c.id.startsWith('run.card.tool_'));
    const targets = [...cards, ...tools];
    const hits = targets.flatMap(t => [t.hit, t.drawn, ...t.over.map(i => i.rect)]);
    const safe = lay.safe;
    const within = (r: Rect) => r.x >= safe.x && r.y >= safe.y && r.width > 0 && r.height > 0
      && r.x + r.width <= safe.x + safe.width && r.y + r.height <= safe.y + safe.height;
    const clear = [...gear, ...lesson].every((item, i, all) => within(item.rect)
      && !hits.some(r => overlaps(r, item.rect)) && !all.slice(i + 1).some(other => overlaps(item.rect, other.rect)));
    const rims = cards.map(c => c.over.filter(t => t.kind === 'text' && t.alpha * t.color.alpha > 0
      && clean(t.text) === clean(words('run.card.badge_new')) && t.rect.y < c.drawn.y
      && within(t.rect) && !t.clip && (t.fit ?? 1) >= 1).length);
    const separate = targets.every((t, i) => t.hit.width >= 44 && t.hit.height >= 44
      && targets.slice(i + 1).every(u => !overlaps(t.hit, u.hit)));
    return { pct, size: [lay.widthPx, lay.heightPx], cards: cards.map(c => c.id), tools: tools.map(c => c.id),
      newWords: news.length, rims, slots: gear.length, first: lesson.length, clear, separate };
  }

  const results = [show()];
  const sizes = pct === 100 ? [[1000, 750], [999, 750], [1001, 750], [960, 720], [1023, 768]] : [[1000, 750]];
  for (const [w, h] of sizes) {
    core.setWindow(tablet(w, h));
    for (let i = 0; i < handLimit() && (core.layout().widthPx !== w || state.run.frozen); i++) core.step();
    expect(core.layout().widthPx).toBe(w);
    results.push(show());
  }
  expect(state.run.overlay).toMatchObject({ kind: 'hand', handNo: 1, op: 1, cards: original });
  expect(core.replay()!.inputs.some(i => i.type === 'pick')).toBe(false);
  return results;
}

it('keeps the earned tablet hand readable when the old touch frame expires on resize', () => {
  const results = [100, 125, 150].flatMap(journey);
  expect(results).toEqual(results.map(({ pct, size }) => {
    const cards = ['card:0', 'card:1', 'card:2'];
    if (pct === 150) cards.push('card:0');
    return { pct, size, cards, tools: ['reroll', 'hold', 'banish', 'skip'].map(k => 'run.card.tool_' + k),
      newWords: cards.length, rims: cards.map(() => 1), slots: 12, first: 1, clear: true, separate: true };
  }));
});
