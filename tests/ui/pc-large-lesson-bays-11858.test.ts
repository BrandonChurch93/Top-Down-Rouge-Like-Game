// The submitted-game check sees the instruction and its receipt. Compare
// against the actual unplated presenter too: moving all three samples by
// the same amount would otherwise look like stable launch points.
import './fit/limit-loop';
import { beforeAll, expect, it } from 'vitest';
import { createCore, type Core } from '../../src/app/core';
import { handPortico } from '../../src/app/hand-portico';
import { underBanner } from '../../src/app/leave-banner';
import { overRide } from '../../src/app/title-art';
import { STEER_GRID } from '../../src/sim/contract/inputs';
import { iconWidth } from '../../src/ui/beside';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { CARD_TOOLS, FIRST_CARD, HAND_MOMENTS, platesOf } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { compose, type ComposeOptions } from '../../src/ui/compose';
import { HAND_STANDARD } from '../../src/ui/flow';
import { COMMITTED, wellOf } from '../../src/ui/kit-register';
import { loadLayout, loadedLayout } from '../../src/ui/layouts';
import { widths } from '../../src/ui/own-words';
import { sizeAt } from '../../src/ui/text-size';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, windowOf } from '../app/helpers';

const { id, moment } = HAND_STANDARD;
beforeAll(async () => {
  await widths();
  for (const pct of [100, 150]) {
    await loadLayout('hud', 'hud_wave', 'computer', pct);
    await loadLayout(id, moment, 'computer', pct);
    for (const m of Object.values(HAND_MOMENTS)) await loadLayout('teach_captions', m, 'computer', pct);
  }
});

function ride(width: number, height: number, left = 0, deviceScale = 1) {
  const wide = windowOf('wide');
  const window = { ...wide, name: null, width, height, deviceScale, touch: false,
    insets: { ...wide.insets, left } };
  const c = createCore({ window, seed: 20261215, handMoment: true });
  c.setTextSize(150);
  c.setAttached({ keyboard: true, controller: false });
  c.setRideDevice('keys');
  c.act('menu.title.ride');
  return c;
}

function earn(c: Core, no: number) {
  const s = c.state()!;
  for (let n = 0; n < handLimit() && !s.run.end; n++) {
    if (no === 2) {
      let x = 0, y = 0, nearest = Infinity;
      if (!s.run.overlay) for (const g of s.field.gems) {
        const dx = g.pos.x - s.rider.pos.x, dy = g.pos.y - s.rider.pos.y, d = Math.hypot(dx, dy);
        if (d && d < nearest) { x = dx; y = dy; nearest = d; }
      }
      const a = Math.abs(x) > Math.abs(y) / 2 ? Math.sign(x) : 0;
      const b = Math.abs(y) > Math.abs(x) / 2 ? Math.sign(y) : 0;
      const unit = STEER_GRID / (Math.hypot(a, b) || 1);
      c.steer(Math.round(a * unit), Math.round(b * unit));
    }
    c.step();
    const h = s.run.overlay;
    if (h?.kind === 'hand' && h.handNo === no && c.ui().handMoment?.name === 'rest' && s.run.gateTick >= h.inputFrom) {
      expect(c.screen()).toMatchObject(HAND_STANDARD);
      expect([c.ui().lesson?.device, h.op, h.cards.map(k => k.kind)]).toEqual(['keys', 1, ['weapon', 'weapon', 'relic']]);
      return;
    }
  }
  throw Error('Missing earned rest ' + no);
}

function read(c: Core, mixed = false) {
  const state = c.state()!, ui = c.ui(), layout = c.layout(), screen = c.screen();
  const get = (s: string, m: string) => loadedLayout(s, m, 'computer', 150);
  const source = get(id, moment)!;
  const room = roomUnderBanner(id, source, moment, c.banner(), m => get(id, m));
  const view = c.view(), flashing = c.flashing();
  const file = bound(id, room.file, state, ui, true, room.sibling, view, flashing, 'presenter', false);
  const carried = overRide(underBanner(id, c.saveStands(), file, get)!);
  const options: ComposeOptions = { words, nameOf, overScene: true, scroll: {}, shut: c.shut,
    deviceScale: c.window().deviceScale, cut: p => COMMITTED.parts[p] !== undefined,
    well: (p, r) => wellOf(COMMITTED, p, r), iconWidth: (p, h) => iconWidth(COMMITTED, p, h) };
  const before = compose(carried, layout, options);
  const laid = handPortico({ core: c, screen, room, carried, state, ui, layout, view, flashing, options,
    contact: null, keyboard: () => ({ lastDevice: 'keys', mixed }) }, () => null);
  const seal = c.prepareHand(source, laid);
  const page = compose(laid, layout, options);
  const shapes = (p: typeof page) => p.controls.map(k =>
    [k.id, k.enabled, k.unseen, k.hit, k.drawn, k.over.map(i => i.rect)]);
  expect(shapes(page)).toEqual(shapes(before));
  expect(platesOf(carried.elements)).toHaveLength(0);
  return { page, plates: platesOf(laid.elements), frame: seal?.(page) };
}

for (const [w, h] of [[992, 558], [992, 559], [992, 560], [994, 558]] as const)
it('keeps both studs and full held type beside the title then the tools without displacing either deal'
  + (w === 992 && h === 558 ? '' : ' at ' + w + 'x' + h), () => {
  const c = ride(w, h);
  for (const no of [1, 2]) {
    earn(c, no);
    const first = no === 1, key = first ? FIRST_CARD : CARD_TOOLS;
    const { page, plates, frame } = read(c);
    const teach = loadedLayout('teach_captions', first ? HAND_MOMENTS.first : HAND_MOMENTS.second, 'computer', 150)!;
    const original = platesOf(teach.elements)[0].lines[0];
    expect(plates).toHaveLength(1);
    expect(plates[0].lines.map(k => k.text_key)).toEqual([key]);
    const p = page.items.find(i => i.kind === 'rect' && i.piece?.part === 'plate.lesson')!.rect;
    const studs = page.items.filter(i => i.kind === 'rect' && i.piece?.part === 'plate.lesson.stud' && i.alpha > 0);
    expect(studs).toHaveLength(2);
    const label = page.items.find(i => i.kind === 'text' && i.text === words(key));
    if (label?.kind !== 'text') throw Error('Missing direct instruction');
    expect(label.sizePx).toBeCloseTo(sizeAt(original, teach) * c.layout().pxPerUnit);
    expect(label.fit ?? 1).toBe(1);
    expect(label.told?.length ?? 1).toBe(first ? 1 : 2);
    expect(studs[0].rect.x + studs[0].rect.width).toBeLessThan(label.rect.x);
    expect(studs[1].rect.x).toBeGreaterThan(label.rect.x + label.rect.width);
    const anchor = first ? page.items.find(i => i.kind === 'rect' && i.piece?.part === 'header.plate')!.rect
      : page.controls.find(k => k.id === 'run.card.tool_reroll')!.drawn;
    console.log(JSON.stringify({ no, p, anchor, size: label.sizePx, lines: label.told, studs: studs.map(i => i.rect) }));
    expect(first ? p.x > anchor.x + anchor.width : p.x + p.width < anchor.x).toBe(true);
    expect(p.y < anchor.y + anchor.height && anchor.y < p.y + p.height).toBe(true);
    expect(frame).toBeTruthy();
    frame!.submit(page, { visible: () => true, render: drawn => drawn });
    expect(c.ui().lessonsSeen?.includes(key)).not.toBe(true);
    expect(c.act('card:1')).toBe('input');
    for (let n = 0; n < handLimit() && c.state()!.run.overlay; n++) c.step();
    expect(c.state()!.run.overlay).toBeNull();
    expect(c.ui().lessonsSeen).toContain(key);
  }
});

for (const [w, h, left, dpr, contact] of [
  [992, 561, 0, 1, 0], [964, 541, 0, 1, 0], [995, 558, 0, 1, 0],
  [992, 558, 1, 1, 0], [1984, 1116, 0, 2, 0], [992, 558, 0, 1, 1],
]) it('keeps the ordinary deferral outside the exact bay ' + [w, h, left, dpr, contact].join('/'), () => {
  const c = ride(w, h, left, dpr);
  earn(c, 1);
  const { plates, frame } = read(c, !!contact);
  expect(plates).toHaveLength(0);
  expect(frame).toBeUndefined();
  expect(c.act('card:1')).toBe('input');
  for (let n = 0; n < handLimit() && c.state()!.run.overlay; n++) c.step();
  expect(c.state()!.run.overlay).toBeNull();
  expect(c.ui().lessonsSeen?.filter(k => k === FIRST_CARD || k === CARD_TOOLS) ?? []).toEqual([]);
});
