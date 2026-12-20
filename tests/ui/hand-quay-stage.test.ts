// Earn the deal on the actual loop. Model only the held files and the display;
// binding or composing a control for a test never submits a picture.
import { beforeAll, expect, it } from 'vitest';
import { createCore, type Core } from '../../src/app/core';
import { iconWidth } from '../../src/ui/beside';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { CARD_TOOLS, FIRST, FIRST_CARD, platesOf } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { compose, type Composed, type ComposeOptions } from '../../src/ui/compose';
import { COMMITTED, wellOf } from '../../src/ui/kit-register';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { widths } from '../../src/ui/own-words';
import { blockRect, type Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { composed, handLimit, layoutFile, SEED, toHand, windowOf } from '../app/helpers';

beforeAll(async () => { await widths(); });

function hand(c: Core) {
  const h = c.state()?.run.overlay;
  return h?.kind === 'hand' ? h : null;
}
function until(c: Core, done: () => boolean) {
  for (let n = 0; n < handLimit() && !done(); n++) c.step();
  expect(done()).toBe(true);
}
function open() {
  const c = createCore({ window: windowOf('wide'), seed: SEED, handMoment: true });
  toHand(c);
  until(c, () => c.ui().handMoment?.name === 'rest');
  expect(hand(c)?.handNo).toBe(FIRST);
  expect(c.store.textSizePct()).toBe(100);
  expect(c.layout().family).toBe('computer');
  return c;
}
const seen = (c: Core) => (c.ui().lessonsSeen ?? []).filter(k => k === FIRST_CARD || k === CARD_TOOLS);
function close(c: Core) {
  expect(seen(c)).toEqual([]);
  expect(c.act('card:0')).toBe('input');
  until(c, () => hand(c)?.handNo !== FIRST);
  expect(c.state()!.run.end).toBeNull();
  return seen(c);
}
function bind(c: Core) {
  const screen = c.screen(), layout = c.layout(), state = c.state()!, ui = c.ui();
  const held = new Map<string, LayoutFile>();
  const sibling = (name: string) => {
    if (!held.has(name)) held.set(name, layoutFile(screen.id, name, layout.family, c.store.textSizePct() / 100));
    return held.get(name)!;
  };
  const room = roomUnderBanner(screen.id, sibling(screen.moment!), screen.moment, c.banner(), sibling);
  const view = c.view(), flashing = c.flashing();
  const carried = bound(screen.id, room.file, state, ui, !c.fixed(), room.sibling, view, flashing);
  const options: ComposeOptions = {
    overScene: c.state() !== null, words, nameOf, deviceScale: c.window().deviceScale, scroll: {},
    cut: part => COMMITTED.parts[part] !== undefined, well: (p, r) => wellOf(COMMITTED, p, r),
    iconWidth: (p, h) => iconWidth(COMMITTED, p, h), shut: c.shut,
  };
  return { core: c, screen, layout, room, state, ui, view, flashing, carried, options };
}
type Input = ReturnType<typeof bind>;
const select = (input: Input) => input.carried;
const panel = (e: LayoutElement) => e.part === 'tooltip' && e.name.startsWith('detail tool ');
function at(c: Core, e: LayoutElement) {
  const [x, y, width, height] = e.box!;
  return blockRect(c.layout(), { x: x!, y: y!, width: width!, height: height! });
}
const meets = (a: Rect, b: Rect) => a.x < b.x + b.width && b.x < a.x + a.width
  && a.y < b.y + b.height && b.y < a.y + a.height;
function picture(c: Core) {
  const input = bind(c);
  const { room, carried, options, layout, state, ui } = input;
  const before = () => JSON.stringify([room.file, carried, ui, layout, state.charges, state.build, state.run.overlay]);
  const previous = before();
  const original = compose(carried, layout, options);
  const laid = select(input);
  expect(before()).toBe(previous);
  expect(laid.elements.filter(e => !panel(e))).toEqual(carried.elements.filter(e => !panel(e)));
  const key = JSON.stringify(laid.elements);
  expect(key).not.toContain('carried hand lesson/');
  const seal = c.prepareHand(room.file, laid);
  const page = compose(laid, layout, options);
  expect(page.controls).toEqual(original.controls);
  const frame = seal?.(page);
  return { input, original, laid, page, frame };
}
function reading() {
  const c = open();
  c.handFocus(composed(c).controls.find(t => t.id === 'run.card.tool_reroll')!);
  const shot = picture(c);
  expect(shot.frame).toBeDefined();
  return { c, ...shot };
}
const surface = { visible: () => true, render: (p: Composed) => p };

it('Reroll help clears both complete first deal captions on the carried computer page', () => {
  const { c, page, laid, input } = reading();
  const panels = laid.elements.filter(panel);
  expect(panels).toHaveLength(1);
  expect(panels[0]!.name).toBe('detail tool reroll');
  const help = at(c, panels[0]!);
  const plates = platesOf(laid.elements).filter(p => !p.plate.hidden);
  expect(plates.flatMap(p => p.lines.filter(l => !l.hidden).map(l => l.text_key))).toEqual([FIRST_CARD, CARD_TOOLS]);
  for (const key of [FIRST_CARD, CARD_TOOLS]) {
    const line = page.items.filter(t => t.kind === 'text' && t.alpha > 0 && t.color.alpha > 0
      && t.text.replace(/\s+/g, ' ').trim() === words(key));
    expect(line).toHaveLength(1);
    const plate = at(c, plates.find(p => p.lines.some(l => l.text_key === key))!.plate);
    const carriedHelp = at(c, input.carried.elements.find(panel)!);
    expect(meets(help, plate) || meets(help, line[0]!.rect),
      'Tool clearance ' + JSON.stringify({ key, carriedHelp, help, plate, text: line[0]!.rect })).toBe(false);
  }
});

it('Only closing after the sole visible Reroll reading credits both lessons', () => {
  const { c, page, frame } = reading();
  frame!.submit(page, surface);
  expect(close(c), 'Visible lessons on close').toEqual([FIRST_CARD, CARD_TOOLS]);
});

it('An unseen Reroll reading earns neither lesson on close', () => {
  const { c, page, frame } = reading();
  frame!.submit(page, { ...surface, visible: () => false });
  expect(close(c)).toEqual([]);
});
