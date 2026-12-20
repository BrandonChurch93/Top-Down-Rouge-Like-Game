// Carried portrait. The display is a synchronous receipt, not a GPU.
import { beforeAll, expect, it } from 'vitest';
import { createCore, releaseHand, type Core } from '../../src/app/core';
import { TapWatch } from '../../src/app/inputs/tap';
import { TouchStick } from '../../src/app/inputs/touch';
import { settingNumber } from '../../src/data/index';
import { iconWidth } from '../../src/ui/beside';
import { firstHandLesson } from '../../src/ui/binders/first-hand-lesson';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { captureHandFaces } from '../../src/ui/binders/g2/hand-face';
import { CARD_TOOLS, FIRST, FIRST_CARD, HAND_MOMENTS, platesOf } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { compose, type Composed } from '../../src/ui/compose';
import { COMMITTED, wellOf } from '../../src/ui/kit-register';
import { lineMeasure, widths } from '../../src/ui/own-words';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, handPicture, layoutFile, SEED, toHand, windowOf } from '../app/helpers';
import { oweHand } from '../app/next-hand';

beforeAll(async () => { await widths(); });
const seen = (c: Core) => (c.ui().lessonsSeen ?? []).filter(k => k === FIRST_CARD || k === CARD_TOOLS);
const norm = (s: string) => s.replace(/[\s\u2060]+/gu, ' ').trim();
const shown = (p: Composed, s: string) => p.items.filter(i => i.kind === 'text' && i.alpha > 0 && norm(i.text) === norm(s));
const surface = { visible: () => true, render: (page: Composed) => page };
function hand(c: Core) {
  const h = c.state()?.run.overlay;
  return h?.kind === 'hand' ? h : null;
}
function until(c: Core, done: () => boolean) {
  for (let n = 0; !done() && n < handLimit(); n++) c.step();
  expect(done()).toBe(true);
}
function ready(c: Core, no: number) {
  until(c, () => hand(c)?.handNo === no && c.ui().handMoment?.name === 'rest'
    && c.state()!.run.gateTick >= hand(c)!.inputFrom);
}
function second() {
  const c = createCore({ window: windowOf('phoneUpright'), seed: SEED, handMoment: true });
  c.setTextSize(100);
  toHand(c);
  ready(c, FIRST);
  const { page, frame } = handPicture(c);
  expect(shown(page, words(FIRST_CARD))).toHaveLength(1);
  expect(shown(page, words(CARD_TOOLS))).toHaveLength(0);
  frame!.submit(page, surface);
  expect(seen(c)).toEqual([]);
  expect(c.act('card:0')).toBe('input');
  until(c, () => hand(c)?.handNo !== FIRST);
  expect(seen(c)).toEqual([FIRST_CARD]);
  // O3780: queue the costed next level between chains. Not combat XP.
  c.setTextSize(150);
  expect(oweHand(c)).toBe(true);
  ready(c, FIRST + 1);
  expect(firstHandLesson(c.state()!, c.ui())?.keys).toEqual([CARD_TOOLS]);
  return c;
}
function draw(c: Core) {
  const state = c.state()!, ui = c.ui(), lay = c.layout(), screen = c.screen();
  expect(c.store.textSizePct()).toBe(150);
  const sibling = (m: string) => layoutFile(screen.id, m, lay.family, 1.5);
  const room = roomUnderBanner(screen.id, sibling(screen.moment!), screen.moment, c.banner(), sibling);
  const file = room.file;
  const carrier = bound(screen.id, file, state, ui, true, room.sibling, c.view());
  const lesson = layoutFile('teach_captions', HAND_MOMENTS.second, lay.family, file.text_scale);
  const reference = layoutFile('teach_captions', HAND_MOMENTS.first, lay.family);
  const hud = layoutFile('hud', 'hud_wave', lay.family, file.text_scale);
  const inputs = { state, ui, lay, file, carrier, lesson, reference, hud };
  const snap = JSON.stringify(inputs);
  const laid = carrier;
  expect(JSON.stringify(inputs) === snap).toBe(true);
  const seal = c.prepareHand(file, laid);
  const page = compose(laid, lay, { overScene: true, words, nameOf, deviceScale: c.window().deviceScale, shut: c.shut,
    cut: part => COMMITTED.parts[part] !== undefined, well: (p, r) => wellOf(COMMITTED, p, r),
    iconWidth: (p, h) => iconWidth(COMMITTED, p, h) });
  return { page, frame: seal?.(page), laid, inputs };
}
type View = ReturnType<typeof draw>;
const targets = ({ page }: View) => page.controls.map(({ id, enabled, drawn, hit }) => ({ id, enabled, drawn, hit }));
function down(c: Core, v: View, n: number) {
  const id = 'card:' + n, pointer = 1, taps = new TapWatch(), stick = new TouchStick(0);
  stick.fit(c.layout().scale * c.window().deviceScale);
  const at = (page: Composed, p: { x: number; y: number }) => [...page.controls].reverse().find(k =>
    !k.unseen && k.enabled && p.x >= k.hit.x && p.y >= k.hit.y
    && p.x < k.hit.x + k.hit.width && p.y < k.hit.y + k.hit.height) ?? null;
  const r = v.page.controls.find(k => k.id === id)!.drawn;
  const start = { x: r.x + r.width / 2, y: r.y + r.height / 2 };
  const hit = at(v.page, start)!;
  expect(hit.id).toBe(id);
  expect(c.handRest(hit)).toBe(true);
  taps.begin({ pointer, id, ...start, screen: c.screen().id + '/' + c.screen().moment, along: (start.x - r.x) / r.width });
  return (next: View, seconds: number, end: typeof start | null = start) => {
    if (end) taps.stays(pointer, end.x, end.y, (dx, dy) => stick.rests(dx, dy));
    const tap = releaseHand(c, taps, { pointer, id, enabled: hit.enabled }, pointer, !!end, seconds, p => at(next.page, p), end);
    if (!tap) return null;
    expect(tap.id).toBe(id);
    return c.act(tap.id, tap.along);
  };
}
function evidence(c: Core, v: View, reads: View[]) {
  const offers = captureHandFaces(c.state()!);
  const f = lineMeasure('small_bold')!;
  const sizes = offers.map(o => [nameOf(o.card.item!), words(o.effect.key, o.effect.vars), ...o.badges.map(k => words(k))].map(s =>
    [s, s.split(' ').map(t => f(t, 1)), f(s, 1)]));
  return JSON.stringify({ offers, sizes, gate: c.state()!.run.gateTick, hand: hand(c), tools: platesOf(v.inputs.lesson.elements),
    views: [v, ...reads].map(({ page }) => ({ targets: page.controls.map(k => [k.id, k.drawn]),
      text: page.items.flatMap(i => i.kind === 'text' && i.alpha > 0 ? [[i.text, i.rect, i.sizePx]] : []) })) });
}
function whole(c: Core, v: View) {
  expect(shown(v.page, words(FIRST_CARD))).toHaveLength(0);
  expect(shown(v.page, words(CARD_TOOLS))).toHaveLength(1);
  expect(platesOf(v.laid.elements).flatMap(p => p.lines.map(l => l.text_key))).toEqual([CARD_TOOLS]);
  const plate = v.page.items.find(i => i.kind === 'rect' && i.piece?.part === platesOf(v.laid.elements)[0]!.plate.part)!.rect;
  for (const k of v.page.controls) for (const b of [k.drawn, ...k.over.map(i => i.rect)]) {
    expect(plate.y + plate.height <= b.y || b.y + b.height <= plate.y
      || plate.x + plate.width <= b.x || b.x + b.width <= plate.x).toBe(true);
  }
  for (const o of captureHandFaces(c.state()!)) {
    expect(shown(v.page, nameOf(o.card.item!)).length).toBeGreaterThan(0);
    expect(shown(v.page, words(o.effect.key, o.effect.vars)).length).toBeGreaterThan(0);
  }
}
it('A resized second deal teaches charges through every read and credits once on close', () => {
  const c = second(), first = draw(c), h = hand(c)!;
  const saved = structuredClone({ cards: h.cards, op: h.op, charges: c.state()!.charges });
  const delay = settingNumber('level_up_long_press_s');
  const reads = h.cards.map((_, i) => {
    const lift = down(c, draw(c), i);
    c.handRested(delay);
    expect(c.ui().handDetail).toEqual({ card: i });
    const read = draw(c);
    expect(lift(read, delay)).toBeNull();
    expect(c.ui().handDetail).toBeNull();
    return read;
  });
  expect(shown(first.page, words(CARD_TOOLS)), 'Missing deferred instruction: ' + evidence(c, first, reads)).toHaveLength(1);
  for (const v of [first, ...reads, draw(c)]) {
    whole(c, v);
    expect(targets(v)).toEqual(targets(first));
  }
  const cancel = down(c, draw(c), 1);
  expect(cancel(draw(c), 0, null)).toBeNull();
  const slide = down(c, draw(c), 1);
  expect(slide(draw(c), 0, { x: 0, y: 0 })).toBeNull();
  expect(c.ui().handOpen).toBe(0);
  const open = down(c, draw(c), 1);
  expect(open(draw(c), 0)).toBe('screen');
  expect(c.ui().handOpen).toBe(1);
  const again = draw(c);
  whole(c, again);
  expect(targets(again)).toEqual(targets(first));
  expect({ cards: hand(c)!.cards, op: hand(c)!.op, charges: c.state()!.charges }).toEqual(saved);
  again.frame!.submit(again.page, surface);
  again.frame!.submit(again.page, surface);
  expect(seen(c)).toEqual([FIRST_CARD]);
  const pick = down(c, again, 1);
  expect(pick(draw(c), 0)).toBe('input');
  until(c, () => hand(c)?.handNo !== FIRST + 1);
  expect(seen(c)).toEqual([FIRST_CARD, CARD_TOOLS]);
});

it('A hidden or interrupted second frame grants no charges lesson on close', () => {
  const c = second(), v = draw(c);
  const lost = (p: Composed) => { c.setControllerLost(true); return p; };
  if (v.frame) {
    v.frame.submit(v.page, { ...surface, visible: () => false });
    v.frame.submit(v.page, { ...surface, render: lost });
  } else {
    surface.render(v.page);
    lost(v.page);
  }
  expect(c.ui().controllerLost).toBe(true);
  expect(c.act('run.ctrl.lost_resume')).toBe('screen');
  ready(c, FIRST + 1);
  expect(c.act('card:0')).toBe('input');
  until(c, () => hand(c)?.handNo !== FIRST + 1);
  expect(seen(c)).toEqual([FIRST_CARD]);
});
