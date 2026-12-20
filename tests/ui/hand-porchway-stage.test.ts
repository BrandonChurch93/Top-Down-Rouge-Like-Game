// An earned generated hand and its actual display list. The synchronous
// surface models an ordinary visible submission, not a browser or GPU.
import { beforeAll, expect, it } from 'vitest';
import type { Core } from '../../src/app/core';
import { iconWidth } from '../../src/ui/beside';
import { bindGeneratedHud } from '../../src/ui/binders/g2/hand-hud';
import { bindQuotedTools } from '../../src/ui/binders/g2/hand-quote';
import { planHandSeam } from '../../src/ui/binders/g2/hand-seam';
import { bindGeneratedTitle } from '../../src/ui/binders/g2/hand-title';
import { handCards } from '../../src/ui/binders/hand-parts';
import { CARD_TOOLS, FIRST, FIRST_CARD } from '../../src/ui/binders/teach_captions';
import { compose, type Composed } from '../../src/ui/compose';
import { HAND_DEPTHS } from '../../src/ui/hand-moment';
import { COMMITTED, wellOf } from '../../src/ui/kit-register';
import { loadedLaid, loadLaid } from '../../src/ui/laid';
import { widths } from '../../src/ui/own-words';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, makeCore, toHand } from '../app/helpers';

const family = 'sideways_phone';
beforeAll(async () => {
  await widths();
  await loadLaid('level_up', 'hand_standard', family, 100);
});
function hand(c: Core) {
  const h = c.state()?.run.overlay;
  return h?.kind === 'hand' ? h : null;
}
function open() {
  const c = makeCore('phoneSideways');
  c.setRideDevice('touch');
  toHand(c);
  expect(hand(c)?.handNo).toBe(FIRST);
  const screen = c.screen();
  const source = loadedLaid(screen.id, screen.moment!, c.layout().family, c.store.textSizePct())!;
  expect(source).not.toBeNull();
  return { c, source };
}
const seen = (c: Core) => (c.ui().lessonsSeen ?? []).filter(k => k === FIRST_CARD || k === CARD_TOOLS);
function close(c: Core) {
  expect(seen(c)).toEqual([]);
  expect(c.act('card:0')).toBe('input');
  for (let n = 0; n < handLimit() && hand(c)?.handNo === FIRST; ++n) c.step();
  expect(hand(c)?.handNo).not.toBe(FIRST);
  expect(c.state()!.run.end).toBeNull();
  return seen(c);
}
function draw() {
  const { c, source } = open();
  const state = c.state()!, ui = c.ui(), lay = c.layout();
  const before = JSON.stringify([source, state, ui]);
  const laid = structuredClone(source);
  const key = JSON.stringify([c.screen(), false, lay, c.store.textSizePct(), {}, c.saveStands(), laid.elements]);
  const seal = c.prepareHand(source, laid);
  // Only use rows from the separate measurement pass. In particular no
  // hint or lesson reference from that pass may enter this picture.
  const plan = planHandSeam(structuredClone(source.elements), source, state, ui)!;
  const rows = handCards(laid.elements);
  expect(rows).toHaveLength(3);
  for (const [i, row] of rows.entries()) laid.elements[laid.elements.indexOf(row)] = plan.rows[i];
  bindGeneratedHud(laid.elements, source, state, ui, c.flashing());
  const tools = bindQuotedTools(laid.elements, source, state, ui, { lastDevice: 'pointer', fingerLast: true });
  expect(tools.status).toBe('bound');
  const title = bindGeneratedTitle(laid.elements, source, state, ui);
  if (!title.ok) throw new Error(title.reason);
  laid.elements = title.elements;
  const depth = HAND_DEPTHS.behindPip;
  laid.elements.splice(laid.elements.indexOf(plan.rows.at(-1)!) + 1, 0, { name: depth, depth });
  expect(JSON.stringify([source, state, ui])).toBe(before);
  const page = compose(laid, lay, { overScene: true, deviceScale: c.window().deviceScale, words, nameOf,
    scroll: {}, shut: c.shut, cut: part => COMMITTED.parts[part] !== undefined,
    well: (piece, box) => wellOf(COMMITTED, piece, box), iconWidth: (piece, h) => iconWidth(COMMITTED, piece, h) });
  const frame = seal?.(page);
  const shown: Composed[] = [];
  const surface = { visible: () => true, render(p: Composed) { shown.push(p); return shown.at(-1)!; } };
  return { c, source, laid, key, frame, page, shown, surface };
}

it('The earned first instruction is shown once and remembered only after closing the generated hand', () => {
  const { c, source, page, frame, surface, shown } = draw();
  const visible = page.items.flatMap(i => i.kind === 'text' && i.alpha > 0 && i.color.alpha > 0 ? [i.text] : []);
  expect(visible.filter(s => s === words(FIRST_CARD)), 'First instruction on the open hand: ' + JSON.stringify(visible))
    .toEqual([words(FIRST_CARD)]);
  expect(frame!.current(source, page)).toBe(true);
  expect(seen(c)).toEqual([]);
  frame!.submit(page, surface);
  frame!.submit(page, surface);
  expect(shown).toHaveLength(2);
  expect(shown.every(p => p === page)).toBe(true);
  expect(close(c)).toEqual([FIRST_CARD]);
});
