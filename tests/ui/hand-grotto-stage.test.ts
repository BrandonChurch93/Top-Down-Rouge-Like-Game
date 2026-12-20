// The tablet's carried first hand. Only the page surface is outside this test.
import './fit/limit-loop';
import { beforeAll, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import { settingNumber } from '../../src/data/index';
import { bound } from '../../src/ui/bound';
import { handRoom } from '../../src/ui/binders/first-hand-lesson';
import { preparePillarBay } from '../../src/ui/binders/g2/hand-pillarbay';
import { PANE } from '../../src/ui/binders/hand-detail';
import { FIRST, FIRST_CARD, HAND_MOMENTS, platesOf, screens } from '../../src/ui/binders/teach_captions';
import { pctOf } from '../../src/ui/chest-extras';
import { compose, type Composed } from '../../src/ui/compose';
import type { LayoutFile } from '../../src/ui/layouts';
import { widths } from '../../src/ui/own-words';
import { textScales, type Rect as PageRect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, layoutFile, SEED, stepTo, windowOf } from '../app/helpers';

beforeAll(widths);
const scale = Math.max(...textScales());
const family = 'ipad';
const long = () => settingNumber('level_up_long_press_s');
const foot = (r: PageRect) => r.y + r.height;
const edge = (r: PageRect) => r.x + r.width;
const meets = (a: PageRect, b: PageRect) => a.x < edge(b) && b.x < edge(a) && a.y < foot(b) && b.y < foot(a);
const targets = (page: Composed) => page.controls.map(({ id, name, drawn, hit }) => ({ id, name, drawn, hit }));
const selectors = (page: Composed) => page.controls.filter(t => t.id.startsWith('card:') && t.name !== PANE);
const base = () => layoutFile(screens[0], HAND_MOMENTS.first, family);

function start() {
  const c = createCore({ window: windowOf(family), seed: SEED, handMoment: true });
  c.setTextSize(pctOf(scale));
  c.act('menu.title.ride');
  stepTo(c, 'level_up');
  const state = c.state()!;
  for (let n = 0; n < handLimit() && (state.run.gateTick < state.run.overlay!.inputFrom || c.ui().handMoment?.name !== 'rest'); n++) c.step();
  const hand = state.run.overlay;
  if (hand?.kind !== 'hand') throw new Error('The ride did not deal a hand');
  expect(hand.handNo).toBe(FIRST);
  const screen = c.screen();
  const sibling = (moment: string) => layoutFile(screen.id, moment, family, scale);
  const source = sibling(screen.moment!);
  const bind = () => bound(screen.id, source, state, c.ui(), true, sibling, c.view());
  const paint = (file: LayoutFile) => compose(file, c.layout(), {
    overScene: true, words, nameOf, deviceScale: c.window().deviceScale, shut: c.shut,
  });
  return { c, state, hand, source, bind, paint };
}

function prepare(d: ReturnType<typeof start>, rest: LayoutFile) {
  return preparePillarBay(rest, d.state, d.c.ui());
}

it('keeps the first lesson clear by its full reference room through every tablet hold and release', () => {
  const d = start(), { c, state, hand, source, bind, paint } = d;
  const rest = bind(), before = paint(rest), rows = selectors(before);
  expect(rows).toHaveLength(3);
  const snap = () => JSON.stringify([source, rest, state, c.ui(), c.replay()!.inputs]);
  const saved = snap();
  const draw = prepare(d, rest)!;
  expect(snap()).toBe(saved);
  const owed = handRoom(base())!;
  expect(owed).toBeGreaterThan(0);
  const gaps: number[] = [];
  const part = platesOf(rest.elements)[0]!.plate.part;
  function sample() {
    const prior = snap();
    const frame = draw(rest, state, c.ui())!;
    expect(snap()).toBe(prior);
    const page = paint(frame);
    expect(targets(page)).toEqual(targets(before));
    const plates = page.items.flatMap(i => i.kind === 'rect' && i.alpha > 0 && i.piece?.part === part ? [i.rect] : []);
    expect(plates).toHaveLength(1);
    const plate = plates[0]!;
    const labels = page.items.filter(i => i.kind === 'text' && i.alpha > 0 && i.color.alpha > 0 &&
      i.text.replace(/\s+/g, ' ').trim() === words(FIRST_CARD));
    expect(labels).toHaveLength(1);
    expect(meets(labels[0]!.rect, plate)).toBe(true);
    const cards = page.controls.filter(t => t.id.startsWith('card:'));
    expect(cards).toHaveLength(rows.length + 1);
    const top = Math.min(...cards.flatMap(t => [t.drawn.y, t.hit.y, ...t.over.map(i => i.rect.y)]));
    gaps.push((top - foot(plate)) / c.layout().pxPerUnit);
    return page;
  }
  const record = () => structuredClone([hand, state.charges, c.replay()!.inputs, c.ui().lessonsSeen, c.ui().handOpen]);
  const initial = record();
  const first = sample();
  console.log('tablet', JSON.stringify({ unit: c.layout().pxPerUnit, controls: targets(first),
    slots: rest.elements.filter(e => !e.hidden).map(e => [e.name, e.box, e.opacity]),
    offers: hand.cards.map(k => k.item) }));
  for (const [at, target] of rows.entries()) {
    expect(c.handRest(target)).toBe(true);
    c.handRested(long() / 2);
    expect(c.ui().handDetail ?? null).toBeNull();
    expect(sample().items).toEqual(first.items);
    c.handRested(long());
    expect(c.ui().handDetail).toEqual({ card: at });
    const read = sample();
    const pane = read.controls.find(t => t.name === PANE)!.drawn;
    expect(read.items.some(i => i.kind === 'text' && i.alpha > 0 && meets(i.rect, pane) &&
      i.text.replace(/\u2060/g, '').replace(/\s+/g, ' ').trim() === nameOf(hand.cards[at]!.item!))).toBe(true);
    expect(c.handLift()).toBe('read');
    expect(sample().items).toEqual(first.items);
    expect(record()).toEqual(initial);
  }
  console.log('clearances', JSON.stringify({ gaps, owed }));
  expect(Math.min(...gaps), 'clearance from the lesson frame to the first badge or target').toBeGreaterThanOrEqual(owed);
});
