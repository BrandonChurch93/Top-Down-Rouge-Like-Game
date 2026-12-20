// O2673: the room belongs to the lesson file, not to the CSS viewport.
// The ride, controls, binder, kit metrics and frame seal are real. The
// synchronous display models a fully held kit; there is no browser here.
import { beforeAll, expect, it } from 'vitest';
import { createCore, type Core } from '../../src/app/core';
import { Focus } from '../../src/app/inputs/intents';
import { keyIntent } from '../../src/app/inputs/keyboard';
import { LiftChoice } from '../../src/app/lift-choice';
import { iconWidth } from '../../src/ui/beside';
import { firstHandLesson, handRoom } from '../../src/ui/binders/first-hand-lesson';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { captureHandFaces } from '../../src/ui/binders/g2/hand-face';
import { handCards } from '../../src/ui/binders/hand-parts';
import { CARD_TOOLS, FIRST, FIRST_CARD, HAND_MOMENTS, platesOf, screens } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { compose, type Composed, type ComposeOptions, type Item } from '../../src/ui/compose';
import { COMMITTED, clearOf, lay, wellOf } from '../../src/ui/kit-register';
import { widths } from '../../src/ui/own-words';
import { paintedClear, wordInk } from '../../src/ui/strip-words';
import { blockRect, textScales, unitsPerPt, type Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, layoutFile, SEED, toHand, windowOf } from '../app/helpers';

beforeAll(async () => { await widths(); });
const hand = (c: Core) => {
  const h = c.state()?.run.overlay;
  return h?.kind === 'hand' ? h : null;
};
const seen = (c: Core) => (c.ui().lessonsSeen ?? []).filter(k => k === FIRST_CARD || k === CARD_TOOLS);
const foot = (r: Rect) => r.y + r.height;
const clean = (s: string) => s.replace(/\s+/g, ' ').trim();
const targets = (p: Composed) => p.controls.map(t => [t.id, t.enabled, t.unseen, t.hit, t.drawn]);
const handKey = (c: Core) => [c.screen().id, c.screen().moment, hand(c)?.handNo].join('/');

function paint(items: Item[]) {
  return items.flatMap(i => {
    if (i.kind === 'text' || !i.piece || !(i.alpha > 0)) return [];
    const drawing = lay(COMMITTED, i.piece, i.rect);
    const ink = paintedClear(drawing, i.rect, clearOf(COMMITTED, i.piece, i.rect) ??
      (drawing.kind === 'slices' ? { kind: 'plate', left: drawing.cut.left * drawing.scale,
        right: drawing.cut.right * drawing.scale } : { kind: 'piece' }))?.paint;
    return [[i.piece.part, i.rect, ink]];
  });
}

function present(c: Core) {
  const screen = c.screen(), layout = c.layout(), state = c.state()!, ui = c.ui();
  const pct = c.store.textSizePct(), scale = pct / 100;
  const sibling = (m: string) => layoutFile(screen.id, m, layout.family, scale);
  const room = roomUnderBanner(screen.id, sibling(screen.moment!), screen.moment, c.banner(), sibling);
  const snapshot = () => JSON.stringify([room.file, state.run.overlay, state.build, state.charges, state.xp,
    ui.handMoment, ui.handFocus, ui.lesson, ui.lessonsSeen, c.bindings(), layout, c.replay()?.inputs]);
  const before = snapshot();
  const carried = bound(screen.id, room.file, state, ui, !c.fixed(), room.sibling, c.view(), c.flashing());
  const options: ComposeOptions = { overScene: true, words, nameOf, shut: c.shut, scroll: {},
    deviceScale: c.window().deviceScale, cut: part => COMMITTED.parts[part] !== undefined,
    well: (piece, r) => wellOf(COMMITTED, piece, r), iconWidth: (piece, h) => iconWidth(COMMITTED, piece, h) };
  const file = carried;
  const key = JSON.stringify([screen, false, layout, pct, options.scroll, c.saveStands(), file.elements]);
  expect(key).not.toContain('carried hand lesson/');
  const seal = c.prepareHand(room.file, file);
  const page = compose(file, layout, options);
  const frame = seal?.(page);
  expect(frame?.current(room.file, page)).toBe(true);
  const submitted: Composed[] = [];
  frame!.submit(page, { visible: () => true, render(p) { submitted.push(p); return p; } });
  expect(submitted[0]).toBe(page);
  expect(snapshot() === before).toBe(true);
  return { page, file, layout, scale };
}

it('The first wide deal at larger text keeps the original badge clearance through a keyboard choice', () => {
  const c = createCore({ window: windowOf('wide'), seed: SEED, handMoment: true });
  c.setTextSize(125);
  c.setRideDevice('keys');
  toHand(c);
  for (let n = 0; n < handLimit() && c.ui().handMoment?.name !== 'rest'; n++) c.step();
  expect([hand(c)?.handNo, hand(c)?.cards.length, c.layout().family, c.store.textSizePct(),
    c.ui().handMoment?.name, seen(c)]).toEqual([FIRST, 3, 'computer', 125, 'rest', []]);
  expect(firstHandLesson(c.state()!, c.ui())?.keys).toEqual([FIRST_CARD, CARD_TOOLS]);
  const focus = new Focus(), lifts = new LiftChoice();
  const start = present(c).page;
  const ring = focus.on(c.screen(), start.controls);
  const active = start.controls.find(t => t.id === ring && t.enabled && !t.unseen)!;
  expect(active.id).toMatch(/^card:/);
  c.handFocus(active);
  const { file, page, layout, scale } = present(c);
  const cards = page.controls.filter(t => t.id.startsWith('card:') && !t.unseen && t.enabled);
  expect(cards).toHaveLength(3);
  const lesson = (m: string, s: number) => layoutFile(screens[0], m, layout.family, s);
  const base = lesson(HAND_MOMENTS.first, textScales()[0]!);
  const first = lesson(HAND_MOMENTS.first, scale), second = lesson(HAND_MOMENTS.second, scale);
  const authored = platesOf(first.elements).find(p => p.lines.some(l => l.text_key === FIRST_CARD))!.plate;
  const [x, y, width, height] = authored.box!;
  const box = blockRect(layout, { x, y, width, height });
  const plate = page.items.find(i => i.kind === 'rect' && i.piece?.part === authored.part && i.alpha > 0
    && i.rect.x === box.x && i.rect.y === box.y);
  expect(plate?.rect).toEqual(box);
  const text = page.items.flatMap(i => i.kind === 'text' && i.alpha > 0 && i.color.alpha > 0
    ? [{ text: clean(i.text), rect: i.rect, size: i.sizePx, fit: i.fit, caps: wordInk(i.text, i.sizePx, i.weight)?.caps }] : []);
  expect(text.some(t => t.text === words(FIRST_CARD) && t.rect.y >= box.y && foot(t.rect) <= foot(box))).toBe(true);
  const top = Math.min(...cards.flatMap(t => [t.drawn.y, ...t.over.map(i => i.rect.y)]));
  const room = (top - foot(box)) / layout.pxPerUnit;
  const minimum = handRoom(base)!;
  const faces = captureHandFaces(c.state()!);
  console.log('PORTAL', JSON.stringify({ layout, units: unitsPerPt(layout.family), room, minimum, faces,
    tools: [first, second].map(f => platesOf(f.elements).filter(p => p.lines.some(l => l.text_key === CARD_TOOLS))
      .map(p => p.plate.box)), controls: targets(page), paint: paint(page.items), text, rows: handCards(file.elements),
    charges: c.state()!.charges, xp: c.state()!.xp, focus: c.ui().handFocus }));
  expect(c.pressed()).toBe(true);
  expect(keyIntent('Enter', 'hand', false, c.bindings())?.kind).toBe('confirm');
  const id = focus.peek(c.screen(), page.controls)!;
  expect(id).toBe(active.id);
  lifts.press('Enter', id, handKey(c));
  expect(seen(c)).toEqual([]);
  const held = present(c).page;
  expect(targets(held)).toEqual(targets(page));
  const choice = lifts.lift('Enter', handKey(c));
  expect(choice).toBe(id);
  expect(c.pressed()).toBe(true);
  const target = held.controls.find(t => t.id === choice && t.enabled && !t.unseen)!;
  c.handFocus(target);
  lifts.clear();
  focus.press(c.screen(), target.id);
  expect(c.act(target.id)).toBe('input');
  for (let n = 0; n < handLimit() && hand(c)?.handNo === FIRST; n++) c.step();
  expect(seen(c)).toContain(FIRST_CARD);
  expect(room, 'Space from the fixed first lesson to the highest drawn badge in family units').toBeGreaterThanOrEqual(minimum);
});
