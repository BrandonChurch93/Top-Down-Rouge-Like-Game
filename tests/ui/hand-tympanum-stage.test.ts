// O2673 (1), (3), (4). A genuine first deal. The kit register below is
// a geometry input, not evidence of pixels submitted by a browser.
import { beforeAll, expect, it } from 'vitest';
import { createCore, type Core } from '../../src/app/core';
import { Focus } from '../../src/app/inputs/intents';
import { capCode, ownKeys } from '../../src/app/inputs/keyboard';
import { iconWidth } from '../../src/ui/beside';
import { firstHandLesson, handRoom, handRoomPct } from '../../src/ui/binders/first-hand-lesson';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { handBalcony } from '../../src/ui/binders/g2/hand-balcony';
import { captureHandFaces } from '../../src/ui/binders/g2/hand-face';
import { handCards } from '../../src/ui/binders/hand-parts';
import { CARD_TOOLS, FIRST, FIRST_CARD, HAND_MOMENTS, platesOf } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { compose, type ComposeOptions, type Item } from '../../src/ui/compose';
import { COMMITTED, clearOf, lay, wellOf } from '../../src/ui/kit-register';
import inputs from '../../src/ui/lay-hand.inputs.json';
import { loadedLayout, loadLayout, type LayoutFile } from '../../src/ui/layouts';
import { lineMeasure, widths } from '../../src/ui/own-words';
import { paintedClear, wordInk } from '../../src/ui/strip-words';
import { blockRect, unitsPerPt, type Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, SEED, toHand, windowOf } from '../app/helpers';

const family = 'computer', pct = 150;
const getLesson = (moment: string, size = pct) => loadedLayout('teach_captions', moment, family, size)!;
beforeAll(async () => {
  await widths();
  await loadLayout('level_up', 'hand_standard', family, pct);
  for (const moment of Object.values(HAND_MOMENTS)) {
    for (const size of [handRoomPct(), pct]) await loadLayout('teach_captions', moment, family, size);
  }
});
const clean = (s: string) => s.replace(/\s+/g, ' ').trim();
const foot = (r: Rect) => r.y + r.height;
const right = (r: Rect) => r.x + r.width;
const inside = (r: Rect, a: Rect) => r.x >= a.x && right(r) <= right(a) && r.y >= a.y && foot(r) <= foot(a);
const apart = (r: Rect, a: Rect) => r.x >= right(a) || right(r) <= a.x || r.y >= foot(a) || foot(r) <= a.y;
const visible = (i: Item): i is Extract<Item, { kind: 'text' }> => i.kind === 'text' && i.alpha > 0 && i.color.alpha > 0;
function edge(items: Item[], names: string[]) {
  return items.flatMap(i => {
    if (i.kind === 'text' || !i.piece || !names.includes(i.piece.part) || !(i.alpha > 0)) return [];
    const d = lay(COMMITTED, i.piece, i.rect);
    const p = paintedClear(d, i.rect, clearOf(COMMITTED, i.piece, i.rect) ?? (d.kind === 'slices'
      ? { kind: 'plate', left: d.cut.left * d.scale, right: d.cut.right * d.scale } : { kind: 'piece' }))?.paint;
    return p ? [{ top: i.rect.y + p.top, bottom: foot(i.rect) - p.foot }] : [];
  });
}
function bind(c: Core) {
  const screen = c.screen(), state = c.state()!, ui = c.ui(), layout = c.layout();
  const sibling = (m: string) => loadedLayout(screen.id, m, layout.family, c.store.textSizePct());
  const room = roomUnderBanner(screen.id, sibling(screen.moment!)!, screen.moment, c.banner(), sibling);
  const view = c.view(), flashing = c.flashing();
  const carried = bound(screen.id, room.file, state, ui, !c.fixed(), room.sibling, view, flashing);
  const options: ComposeOptions = { overScene: true, words, nameOf, scroll: {}, shut: c.shut,
    deviceScale: c.window().deviceScale, cut: p => COMMITTED.parts[p] !== undefined,
    well: (p, r) => wellOf(COMMITTED, p, r), iconWidth: (p, h) => iconWidth(COMMITTED, p, h) };
  return { screen, state, ui, layout, source: room.file, carried, options, sibling: room.sibling, view, flashing,
    first: getLesson(HAND_MOMENTS.first), second: getLesson(HAND_MOMENTS.second),
    base: getLesson(HAND_MOMENTS.first, handRoomPct()), bindings: c.bindings(), ownKeys, capCode };
}
function open() {
  const c = createCore({ seed: SEED, window: windowOf('wide'), handMoment: true });
  c.setTextSize(pct);
  c.setRideDevice('keys');
  toHand(c);
  for (let n = 0; n < handLimit() && c.ui().handMoment?.name !== 'rest'; n++) c.step();
  const f = bind(c), focus = new Focus();
  const controls = compose(f.carried, f.layout, f.options).controls;
  const ring = focus.on(f.screen, controls);
  c.handFocus(controls.find(t => t.id === ring) ?? null);
  return { c, focus };
}
type Input = ReturnType<typeof bind> & Parameters<typeof handBalcony>[0];
function choose(input: Input): LayoutFile {
  return handBalcony(input) ?? input.carried;
}
function draw(c: Core, focus: Focus) {
  const f = bind(c);
  const prior = compose(f.carried, f.layout, f.options);
  const clear = () => !c.fixed() && !c.holding() && !c.halted() && !c.asking() && !c.refused()
    && !c.formRefused() && !c.banner() && !c.fading();
  const stamp = () => JSON.stringify([c.screen(), c.state()?.run.overlay, c.ui(), c.bindings(), c.store.textSizePct(),
    c.saveStands(), clear(), focus.peek(c.screen(), prior.controls)]);
  const start = stamp();
  const input: Input = { ...f, ring: focus.peek(f.screen, prior.controls), owner: 'keys', pressed: false,
    clear: clear(), current: r => r.state === c.state() && r.ui === c.ui() && r.layout === c.layout()
      && r.source === f.source && r.first === f.first && r.second === f.second && r.base === f.base && start === stamp() };
  const capture = () => JSON.stringify([input, c.replay()]);
  const before = capture();
  const file = choose(input);
  expect(before === capture()).toBe(true);
  const key = JSON.stringify([f.screen, false, f.layout, c.store.textSizePct(), f.options.scroll, c.saveStands(), file.elements]);
  const seal = c.prepareHand(f.source, file);
  const page = compose(file, f.layout, f.options);
  return { input, prior, file, key, seal, page };
}

it('The first computer deal teaches at the held lesson coordinates above all three complete choices', () => {
  const { c, focus } = open();
  const { input, file, page, prior } = draw(c, focus);
  const { layout, state, ui } = input, hand = state.run.overlay;
  expect([layout.family, c.store.textSizePct(), hand?.kind === 'hand' && hand.handNo, ui.handMoment?.name])
    .toEqual([family, pct, FIRST, 'rest']);
  expect(firstHandLesson(state, ui)?.keys).toEqual([FIRST_CARD, CARD_TOOLS]);
  const [x, y, width, height] = platesOf(input.first.elements)[0]!.plate.box!;
  const wanted = blockRect(layout, { x, y, width, height });
  const texts = page.items.filter(visible);
  const plates = page.items.filter(i => i.kind !== 'text' && i.alpha > 0 && i.piece?.part === 'plate.lesson');
  const observed = plates.find(p => texts.some(t => clean(t.text) === words(FIRST_CARD) && inside(t.rect, p.rect)));
  const cards = page.controls.filter(t => t.id.startsWith('card:'));
  const top = Math.min(...edge(cards.flatMap(t => t.over), ['pill.dark.plain']).map(i => i.top));
  const slots = edge(page.items, ['slot.hud', 'slot.hud.final']);
  const badge = edge(page.items, ['badge.count', 'badge.count.wide']);
  const caps = edge(page.items, ['key.square', 'key.wide']);
  const pill = edge(page.items, ['pill.dark']);
  const title = texts.find(t => clean(t.text).toUpperCase() === words('run.card.title').toUpperCase());
  const head = title && title.rect.y + (title.rect.height - wordInk(title.text, title.sizePx, title.weight)!.caps) / 2;
  const unit = layout.pxPerUnit * unitsPerPt(layout.family);
  const faces = captureHandFaces(state);
  const bands = file.elements.filter(e => e.name === 'detail strip' && !e.hidden);
  console.log('TYMPANUM', JSON.stringify({ wanted, unit, head, top, slots, pill, caps, badge,
    room: handRoom(input.base), original: prior.controls.map(t => [t.id, t.hit, t.over.map(i => i.rect)]),
    faces, focus: ui.handFocus, plates: plates.map(p => p.rect), cards: handCards(file.elements),
    tools: file.elements.filter(e => e.kind === 'tool'), bands,
    text: texts.map(t => [t.text, t.rect, t.told, t.sizePx, t.fit, (t.told ?? [t.text]).map(v =>
      lineMeasure('ink_text', t.weight, t.tracking)?.(v, t.sizePx))]) }));
  expect(observed?.rect, 'file position of the first card lesson').toEqual(wanted);
  expect(plates).toHaveLength(1);
  expect(texts.filter(t => clean(t.text) === words(FIRST_CARD))).toHaveLength(1);
  expect(texts.some(t => clean(t.text) === words(CARD_TOOLS))).toBe(false);
  expect(top - foot(wanted)).toBeGreaterThanOrEqual(handRoom(input.base)! * layout.pxPerUnit);
  expect(cards).toHaveLength(3);
  expect(bands).toHaveLength(1);
  expect(badge).toHaveLength(inputs.tools.order.length);
  expect(pill).toHaveLength(1);
  expect(slots.length).toBeGreaterThan(0);
  expect(top - Math.max(...slots.map(a => a.bottom))).toBeGreaterThanOrEqual(inputs.rule.rows_clear_pt * unit);
  const band = bands[0]!.box!;
  const upper = top - pill[0]!.bottom, lower = Math.min(...badge.map(a => a.top)) - band[1]! - band[3]!;
  expect(Math.min(upper, lower)).toBeGreaterThan(0);
  expect(Math.abs(upper - lower)).toBeLessThanOrEqual(inputs.rule.within_pt * unit);
  expect(Math.abs(head! - (layout.heightPx - Math.max(...caps.map(a => a.bottom))))).toBeLessThanOrEqual(inputs.rule.within_pt * unit);
  expect(page.controls.map(t => [t.id, t.enabled])).toEqual(prior.controls.map(t => [t.id, t.enabled]));
  for (const t of page.controls) for (const r of [t.drawn, t.hit, ...t.over.map(i => i.rect)]) expect(apart(r, wanted)).toBe(true);
  for (const [i, card] of cards.entries()) {
    const f = faces[i]!;
    const lines = texts.filter(t => inside(t.rect, card.drawn)).map(t => clean(t.text));
    expect(lines).toContain(nameOf(f.card.item!));
    expect(lines).toContain(words(f.kindKey));
    for (const l of [f.effect, f.mount?.gains, f.mount?.benefit]) if (l) expect(lines).toContain(clean(words(l.key, l.vars)));
  }
  for (const t of texts.filter(t => t.rect.y >= top || clean(t.text) === words(FIRST_CARD))) {
    expect(t.fit ?? 1).toBeGreaterThanOrEqual(1);
    expect(t.clip).toBeUndefined();
    const lines = t.told ?? [t.text];
    expect(clean(lines.join(' '))).toBe(clean(t.text));
    const measure = lineMeasure('ink_text', t.weight, t.tracking)!;
    for (const l of lines) expect(measure(l, t.sizePx)).toBeLessThanOrEqual(t.rect.width + 0.01);
  }
  expect(ui.lessonsSeen).not.toContain(FIRST_CARD);
});
