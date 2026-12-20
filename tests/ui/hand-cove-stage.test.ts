// Screen 15: first earned deal, not a sample of the teaching file's cards.
// Only the pointer and the synchronous display are modeled, not a renderer.
import { beforeAll, expect, it } from 'vitest';
import { createCore, type Core } from '../../src/app/core';
import { bound } from '../../src/ui/bound';
import { firstHandLesson, handRoom } from '../../src/ui/binders/first-hand-lesson';
import { CARD_TOOLS, FIRST_CARD, HAND_MOMENTS, platesOf } from '../../src/ui/binders/teach_captions';
import { handCards } from '../../src/ui/binders/hand-parts';
import { compose } from '../../src/ui/compose';
import type { LayoutFile } from '../../src/ui/layouts';
import { needOf, widths } from '../../src/ui/own-words';
import { blockRect, designBox, type Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, layoutFile, SEED, toHand, windowOf } from '../app/helpers';

beforeAll(async () => { await widths(); });

const keys = [FIRST_CARD, CARD_TOOLS];
const seen = (core: Core) => core.ui().lessonsSeen?.filter(k => keys.includes(k));
const lesson = (scale: number) => layoutFile('teach_captions', HAND_MOMENTS.first, 'ipad', scale);
const plate = (file: LayoutFile) => platesOf(file.elements).filter(p => !p.plate.hidden);
const outside = (a: Rect, b: Rect) => a.x + a.width <= b.x || b.x + b.width <= a.x
  || a.y + a.height <= b.y || b.y + b.height <= a.y;
const withoutLessons = (file: LayoutFile) => file.elements.filter(e => e.part !== 'plate.lesson');

function until(core: Core, done: () => boolean) {
  for (let n = 0; !done() && n < handLimit(); n++) core.step();
  expect(done()).toBe(true);
}

function open(scale: number) {
  const core = createCore({ window: windowOf('ipad'), seed: SEED, handMoment: true });
  core.setTextSize(scale * 100);
  core.setRideDevice('touch');
  toHand(core);
  until(core, () => core.ui().handMoment?.name === 'rest');
  return core;
}

function frame(core: Core) {
  const scale = core.store.textSizePct() / 100;
  const file = layoutFile('level_up', core.screen().moment!, 'ipad', scale);
  const state = core.state()!, ui = core.ui(), lay = core.layout();
  const carried = bound('level_up', file, state, ui, true);
  const teacher = lesson(scale), baseline = lesson(1);
  const options = { overScene: true, deviceScale: core.window().deviceScale, nameOf, words };
  return { core, file, state, ui, lay, carried, teacher, baseline, options };
}

function arrange(f: ReturnType<typeof frame>): LayoutFile {
  return f.carried;
}

function first(scale: number) {
  const core = open(scale);
  const f = frame(core);
  const { file, state, ui, lay, teacher, baseline, carried, options } = f;
  const given = () => JSON.stringify({ state, ui, file, carried, teacher, baseline, lay });
  const before = given();
  const laid = arrange(f);
  expect(given() === before).toBe(true);
  expect(firstHandLesson(state, ui)?.keys).toEqual(keys);
  const picture = compose(laid, lay, options);
  const text = picture.items.flatMap(i => i.kind === 'text' && i.alpha > 0 ? [i.text.replace(/\s+/g, ' ').trim()] : []);
  for (const key of keys) {
    expect(text.filter(t => t === words(key)), key).toEqual([words(key)]);
  }
  expect(withoutLessons(laid)).toEqual(withoutLessons(carried));
  expect(picture.controls).toEqual(compose(carried, lay, options).controls);
  const cards = handCards(laid.elements);
  expect(cards).toHaveLength(3);
  expect(laid.elements.filter(e => e.kind === 'tool' && !e.hidden)).toHaveLength(4);
  const pair = plate(laid);
  expect(pair.map(p => p.lines[0]?.text_key)).toEqual(keys);
  const [left, right] = pair.map(p => p.plate.box!);
  const safe = designBox(file.shape);
  expect(left![0]! - safe.x).toBe(safe.x + safe.width - right![0]! - right![2]!);
  expect(left![1]).toBe(right![1]);
  expect(left![0]! + left![2]!).toBeLessThan(right![0]!);
  const top = Math.min(...cards.map(c => c.box![1]! + Math.min(0,
    ...c.children!.filter(k => !k.hidden && k.box).map(k => k.box![1]!))));
  for (const [i, p] of pair.entries()) {
    const owner = plate(teacher)[i]!.plate;
    const [x, y, width, height] = p.plate.box! as [number, number, number, number];
    expect({ ...p.plate, box: owner.box }).toEqual(owner);
    expect([width, height]).toEqual(owner.box!.slice(2));
    expect(needOf(p.lines[0]!, file)?.lines).toBe(1);
    expect(top - y - height).toBeGreaterThanOrEqual(handRoom(baseline)!);
    const r = blockRect(lay, { x, y, width, height });
    for (const c of picture.controls) {
      expect(outside(r, c.hit) && outside(r, c.drawn)).toBe(true);
      for (const tag of c.over) expect(outside(r, tag.rect)).toBe(true);
    }
  }
  expect(seen(core)).toEqual([]);
  const seal = core.prepareHand(file, laid)!;
  const page = compose(laid, lay, options);
  const show = seal(page);
  show.submit(page, { visible: () => true, render: p => p });
  expect(seen(core)).toEqual([]);
  expect(core.act('card:0')).toBe('input');
  until(core, () => core.state()!.run.overlay?.kind !== 'hand');
  expect(seen(core)).toEqual(keys);
}

it('shows both full lessons on the first tablet deal at normal text', () => {
  first(1);
});

it('shows both full lessons on the first tablet deal at larger text', () => {
  first(1.25);
});
