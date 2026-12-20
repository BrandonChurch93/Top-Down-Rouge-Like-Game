// The carried upright phone at its first Text size, not the generated rail.
// Use the real hand receipt with a synchronous model surface, not a browser.
import { beforeAll, expect, it } from 'vitest';
import { createCore, releaseHand, type Core } from '../../src/app/core';
import { restData } from '../../src/app/hand-moment/data';
import { TapWatch } from '../../src/app/inputs/tap';
import { underBanner } from '../../src/app/leave-banner';
import { overRide } from '../../src/app/title-art';
import { xpNeed } from '../../src/sim/cards/xp';
import type { SimEvent } from '../../src/sim/contract/events';
import { STEER_GRID } from '../../src/sim/contract/inputs';
import { iconWidth } from '../../src/ui/beside';
import { firstHandLesson, handRoomPct } from '../../src/ui/binders/first-hand-lesson';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { handCards } from '../../src/ui/binders/hand-parts';
import { CARD_TOOLS, FIRST, FIRST_CARD, HAND_MOMENTS, platesOf, screens } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { compose, type Composed, type Control, type Item } from '../../src/ui/compose';
import { HAND_STANDARD } from '../../src/ui/flow';
import { COMMITTED, COMMITTED_FAULTS, rowOf, wellOf } from '../../src/ui/kit-register';
import inputs from '../../src/ui/lay-hand.inputs.json';
import { loadedLayout, loadLayout } from '../../src/ui/layouts';
import { needOf, widths, wordWidth } from '../../src/ui/own-words';
import { sizeAt } from '../../src/ui/text-size';
import { blockRect, type Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, SEED, windowOf } from '../app/helpers';

const family = 'upright_phone';
const pct = handRoomPct();
const keys = [FIRST_CARD, CARD_TOOLS];
const seen = (c: Core) => c.ui().lessonsSeen?.filter(k => keys.includes(k)) ?? [];
const hand = (c: Core) => {
  const h = c.state()?.run.overlay;
  return h?.kind === 'hand' ? h : null;
};
const ink = (i: Item): i is Extract<Item, { kind: 'text' }> => i.kind === 'text' && i.alpha > 0 && i.color.alpha > 0;
const plain = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/g, ' ').trim();
const labels = (p: Composed, key: string) => p.items.filter(ink).filter(i => plain(i.text) === words(key));
const foot = (r: Rect) => r.y + r.height;
const right = (r: Rect) => r.x + r.width;
const near = (a: Rect, b: Rect, gap: number) => a.x < right(b) + gap && b.x < right(a) + gap
  && a.y < foot(b) + gap && b.y < foot(a) + gap;
const regions = (t: Control) => [t.hit, t.drawn, ...t.over.filter(i => i.alpha > 0).map(i => i.rect)];
const targets = (page: Composed) => page.controls.map(({ id, enabled, unseen, hit, drawn }) => ({ id, enabled, unseen, hit, drawn }));

beforeAll(async () => {
  await widths();
  await loadLayout(HAND_STANDARD.id, HAND_STANDARD.moment, family, pct);
  for (const m of Object.values(HAND_MOMENTS)) await loadLayout(screens[0], m, family, pct);
});

function until(c: Core, done: () => boolean, ride = false) {
  const limit = handLimit();
  for (let i = 0; !done() && i < limit && !c.state()!.run.end; i++) {
    if (ride) {
      const { field, rider } = c.state()!;
      let distance = Infinity, x = 0, y = 0;
      for (const gem of field.gems) {
        const dx = gem.pos.x - rider.pos.x, dy = gem.pos.y - rider.pos.y;
        const d = Math.hypot(dx, dy);
        if (d > 0 && d < distance) { distance = d; x = dx / d; y = dy / d; }
      }
      c.steer(Math.round(x * STEER_GRID), Math.round(y * STEER_GRID));
    }
    c.step();
  }
  if (ride) c.steer(0, 0);
  expect(done()).toBe(true);
}

function earn(c: Core, number: number) {
  const { level, current } = c.state()!.xp;
  const events: SimEvent[] = [];
  expect([hand(c), c.state()!.xp.handsShown, c.state()!.xp.handQueue]).toEqual([null, number - 1, []]);
  c.onStep = (_state, batch) => { events.push(...batch); };
  until(c, () => !!hand(c), number > FIRST);
  until(c, () => c.ui().handMoment?.name === 'rest' && c.state()!.run.gateTick >= hand(c)!.inputFrom);
  const h = hand(c)!;
  const gained = events.reduce((total, e) => e.type === 'xpGained' ? total + e.amount : total, 0);
  expect(gained).toBeGreaterThan(0);
  expect(current + gained).toBeCloseTo(xpNeed(level) + c.state()!.xp.current);
  expect(h.handNo).toBe(number);
  expect(h.cards).toHaveLength(3);
  expect(events.filter(e => e.type === 'levelEarned' || e.type === 'handOpened')).toMatchObject([
    { type: 'levelEarned', level: level + 1 }, { type: 'handOpened', handNo: number, cards: h.cards },
  ]);
  expect(c.screen()).toMatchObject(HAND_STANDARD);
  console.log('ORIEL earned', JSON.stringify({ number, current, gained, cost: h.cost, cards: h.cards, seen: seen(c) }));
}

function picture(c: Core) {
  const state = c.state()!, ui = c.ui(), screen = c.screen(), lay = c.layout();
  const held = (id: string, m: string) => loadedLayout(id, m, lay.family, c.store.textSizePct());
  const sibling = (m: string) => held(screen.id, m);
  const room = roomUnderBanner(screen.id, sibling(screen.moment!)!, screen.moment, c.banner(), sibling);
  const due = firstHandLesson(state, ui)!;
  const lesson = held(screens[0], due.moment)!;
  const snapshot = () => JSON.stringify([state, ui, room.file, lesson, lay, c.replay()!.inputs]);
  const prior = snapshot();
  const original = bound(screen.id, room.file, state, ui, !c.fixed(), room.sibling, c.view(), c.flashing());
  const untouched = JSON.stringify(original);
  const offer = original;
  expect(JSON.stringify(original)).toBe(untouched);
  const laid = overRide(underBanner(screen.id, c.saveStands(), offer, held)!);
  const content = JSON.stringify([screen, false, lay, pct, {}, c.saveStands(), laid.elements]);
  const seal = c.prepareHand(room.file, laid);
  const page = compose(laid, lay, { overScene: true, words, nameOf, scroll: {}, shut: c.shut,
    deviceScale: c.window().deviceScale, cut: p => COMMITTED.parts[p] !== undefined,
    well: (p, r) => wellOf(COMMITTED, p, r), iconWidth: (p, h) => iconWidth(COMMITTED, p, h) });
  expect(COMMITTED_FAULTS).toEqual([]);
  for (const i of page.items) {
    if (i.kind !== 'text' && i.piece?.part.startsWith('plate.lesson')) expect(rowOf(COMMITTED, i.piece)).not.toBeNull();
  }
  const frame = seal?.(page) ?? null;
  expect(snapshot()).toBe(prior);
  return { page, content, frame, source: room.file, original, laid, lesson, due };
}
type Picture = ReturnType<typeof picture>;

function present(c: Core, p: Picture, key: string) {
  const prior = seen(c), shown: Composed[] = [];
  expect(labels(p.page, key)).toHaveLength(1);
  expect(p.frame?.current(p.source, p.page)).toBe(true);
  p.frame!.submit(p.page, {
    visible: () => !c.halted() && !c.holding() && !c.fading() && c.screen().id === HAND_STANDARD.id,
    render(page) { shown.push(page); return page; },
  });
  expect(shown[0]).toBe(p.page);
  expect(seen(c)).toEqual(prior);
}

function press(c: Core, page: Composed, id: string) {
  const target = page.controls.find(t => t.id === id && t.enabled && !t.unseen)!;
  const { x, y, width, height } = target.hit;
  const point = { x: x + width / 2, y: y + height / 2 };
  const pointer = page.controls.indexOf(target), taps = new TapWatch();
  expect(c.pressed(point) && c.handRest(target)).toBe(true);
  taps.begin({ pointer, id, screen: c.screen().id + '/' + c.screen().moment,
    ...point, along: (point.x - target.drawn.x) / target.drawn.width });
  return (next: Composed, seconds: number) => releaseHand(c, taps, { pointer, id, enabled: target.enabled },
    pointer, true, seconds, q => [...next.controls].reverse().find(t => t.enabled && !t.unseen
      && q.x >= t.hit.x && q.x < right(t.hit) && q.y >= t.hit.y && q.y < foot(t.hit)) ?? null, point);
}

function close(c: Core, p: Picture, credit: string[]) {
  const n = hand(c)!.handNo;
  const up = press(c, p.page, 'card:0')(p.page, 0)!;
  expect(up.id).toBe('card:0');
  expect(c.act(up.id, up.along)).toBe('input');
  until(c, () => !hand(c));
  expect(c.replay()!.inputs.filter(i => i.type === 'pick')).toHaveLength(n);
  expect(seen(c)).toEqual(credit);
}

function second() {
  const c = createCore({ seed: SEED, window: windowOf('phoneUpright'), handMoment: true });
  c.setRideDevice('touch');
  c.act('menu.title.ride');
  expect(c.store.textSizePct()).toBe(pct);
  expect(seen(c)).toEqual([]);
  earn(c, FIRST);
  const first = picture(c);
  present(c, first, FIRST_CARD);
  close(c, first, [FIRST_CARD]);
  earn(c, FIRST + 1);
  expect(seen(c)).toEqual([FIRST_CARD]);
  return c;
}

function inspect(c: Core, p: Picture) {
  const { page, lesson, laid } = p;
  const { plate, lines } = platesOf(lesson.elements)[0]!;
  const [x, y, width, height] = plate.box!;
  const box = blockRect(c.layout(), { x, y, width, height });
  const line = lines[0]!;
  const clear = inputs.rule.rows_clear_pt * c.layout().pxPerUnit;
  expect(p.due).toEqual({ moment: HAND_MOMENTS.second, keys: [CARD_TOOLS] });
  expect(labels(page, CARD_TOOLS).map(i => plain(i.text)), 'Earned second hand: full tools instruction').toEqual([words(CARD_TOOLS)]);
  const word = labels(page, CARD_TOOLS)[0]!;
  expect(plain((word.told ?? [word.text]).join(' '))).toBe(words(CARD_TOOLS));
  expect(word.sizePx).toBe(sizeAt(line, lesson) * c.layout().pxPerUnit);
  expect(word.fit ?? 1).toBeGreaterThanOrEqual(1);
  expect(word.clip).toBeUndefined();
  expect(word.rect.y).toBeGreaterThanOrEqual(box.y);
  expect(foot(word.rect)).toBeLessThanOrEqual(foot(box));
  expect(page.items.filter(i => i.kind === 'rect' && i.piece?.part === plate.part && i.alpha > 0).map(i => i.rect)).toEqual([box]);
  expect(page.items.slice(page.items.indexOf(word) + 1).filter(i => i.alpha > 0 && near(i.rect, box, 0))).toEqual([]);
  expect(page.controls.flatMap(regions).filter(r => near(r, box, clear))).toEqual([]);
  expect(platesOf(laid.elements).map(p => p.plate.box)).toEqual([plate.box]);
  expect(handCards(laid.elements)).toHaveLength(3);
}

it('Shows the complete tools instruction at its own place on the earned second upright hand and credits only on close', () => {
  const c = second(), open = picture(c);
  const line = platesOf(open.lesson.elements)[0]!.lines[0]!;
  console.log('ORIEL layout', JSON.stringify({ controls: targets(open.page), cards: handCards(open.laid.elements),
    words: open.page.items.filter(ink).map(i => [i.text, i.told, i.rect, i.sizePx, i.fit]), lesson: line,
    need: needOf(line, open.lesson), width: wordWidth(line, open.lesson), frame: !!open.frame, lay: c.layout() }));
  inspect(c, open);
  present(c, open, CARD_TOOLS);
  close(c, open, keys);
});

it('Keeps all three earned choices stationary and unspent during a long read and release', () => {
  const c = second(), open = picture(c);
  const stock = () => JSON.stringify([hand(c)!.cards, c.state()!.charges, c.replay()!.inputs]);
  const before = stock();
  for (const [index, card] of hand(c)!.cards.entries()) {
    const lift = press(c, open.page, 'card:' + index);
    expect(targets(picture(c).page)).toEqual(targets(open.page));
    c.handRested(restData().longPressS);
    const detail = picture(c);
    console.log('ORIEL detail', JSON.stringify([card, detail.laid.elements.at(-1)]));
    expect(targets(detail.page)).toEqual(targets(open.page));
    expect(detail.laid.elements.at(-1)!.name).toBe('detail card ' + card.item);
    expect(lift(detail.page, restData().longPressS)).toBeNull();
    expect(targets(picture(c).page)).toEqual(targets(open.page));
    expect(stock()).toBe(before);
  }
  expect(seen(c)).toEqual([FIRST_CARD]);
});
