// Armed tools leave the projected PC hand. Check the actual carried faces,
// not just the badges above their controls or the separate focus reading.
import './fit/limit-loop';
import { beforeAll, expect, it } from 'vitest';
import { createCore, type Core } from '../../src/app/core';
import { iconWidth } from '../../src/ui/beside';
import { handCards } from '../../src/ui/binders/hand-parts';
import { HAND_MOMENTS } from '../../src/ui/binders/teach_captions';
import { BINDERS, bound } from '../../src/ui/bound';
import { compose, type ComposeOptions, type Item } from '../../src/ui/compose';
import { COMMITTED, wellOf } from '../../src/ui/kit-register';
import { loadLayout, loadedLayout, type LayoutFile } from '../../src/ui/layouts';
import { widths } from '../../src/ui/own-words';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, SEED, toHand, windowOf } from '../app/helpers';

const badge = 'run.card.badge_new', rank = 'run.card.rank_new';
const scales = [100, 125, 150];
beforeAll(async () => {
  await widths();
  for (const pct of scales) {
    for (const moment of ['hand_standard', 'hand_pick_hold', 'hand_pick_banish', 'hand_held_card'])
      await loadLayout('level_up', moment, 'computer', pct);
    for (const moment of Object.values(HAND_MOMENTS)) await loadLayout('teach_captions', moment, 'computer', pct);
  }
});

function deal(c: Core) {
  const h = c.state()!.run.overlay;
  if (h?.kind !== 'hand') throw new Error('Expected an earned hand');
  return h;
}

function open(pct: number, seed = SEED) {
  const window = { ...windowOf('wide'), name: null, width: 960, height: 540, deviceScale: 1 };
  const c = createCore({ window, seed, handMoment: true });
  c.setTextSize(pct);
  c.setRideDevice('keys');
  toHand(c);
  for (let n = 0; n < handLimit() && c.ui().handMoment?.name !== 'rest'; n++) c.step();
  expect(c.layout()).toMatchObject({ family: 'computer', widthPx: 960, heightPx: 540 });
  expect(deal(c)).toMatchObject({ handNo: 1, op: 1, level: 2 });
  expect(c.ui().handMoment?.name).toBe('rest');
  return c;
}

const isNew = (i: Item) => i.kind === 'text' && i.text === words(rank)
  && i.alpha > 0 && i.color.alpha > 0 && i.sizePx > 0;
function draw(c: Core) {
  const { id, moment } = c.screen(), state = c.state()!, ui = c.ui(), layout = c.layout();
  const sibling = (m: string) => loadedLayout(id, m, 'computer', c.store.textSizePct());
  const source = sibling(moment!)!, view = c.view(), flashing = c.flashing();
  const options: ComposeOptions = { words, nameOf, scroll: {}, shut: c.shut, overScene: true, deviceScale: 1,
    cut: p => COMMITTED.parts[p] !== undefined, well: (p, r) => wellOf(COMMITTED, p, r),
    iconWidth: (p, h) => iconWidth(COMMITTED, p, h) };
  // Independent stock bind: retain every HUD slot, lesson, tool, help,
  // focus target and non-New line, including all their original boxes.
  const stock: LayoutFile = { ...source, elements: structuredClone(source.elements) };
  BINDERS[id]!(stock.elements, { screen: id, file: stock, carried: source, state, ui, sibling, view, flashing });
  const file = bound(id, source, state, ui, true, sibling, view, flashing, 'presenter');
  const original = compose(stock, layout, options), page = compose(file, layout, options);
  expect(page.controls).toEqual(original.controls);
  expect(page.items.filter(i => !isNew(i))).toEqual(original.items.filter(i => !isNew(i)));
  const rows = handCards(file.elements);
  expect(rows).toHaveLength(3);
  return { page, rows, file, stock };
}

function arm(c: Core, tool: 'hold' | 'banish') {
  const id = 'run.card.tool_' + tool;
  const target = draw(c).page.controls.find(t => t.id === id && t.enabled)!;
  c.handFocus(target);
  expect(c.act(target.id)).toBe('screen');
  expect(c.screen().moment).toBe('hand_pick_' + tool);
  const active = draw(c).page.controls.find(t => t.id === id)!;
  c.handFocus(active);
  expect(c.ui().handFocus).toEqual({ tool: 'tool ' + tool });
  return draw(c);
}

function onePerFace(tool: 'hold' | 'banish') {
  const c = open(150);
  expect(deal(c).cards.map(k => k.item)).toEqual(['knight_lance', 'blight_curse', 'relic_trolls_heart']);
  const { page, rows, stock, file } = arm(c, tool);
  const ink = page.items.filter(isNew);
  const counts = rows.map((row, index) => {
    const face = page.controls.find(t => t.id === 'card:' + index)!.drawn;
    expect(row.children!.filter(k => !k.hidden && k.text_key === badge)).toHaveLength(1);
    return ink.filter(i => i.rect.x + i.rect.width / 2 >= face.x
      && i.rect.x + i.rect.width / 2 < face.x + face.width).length;
  });
  console.log('PC armed', tool, counts, rows.map(row => row.children!.filter(k => !k.hidden
    && (k.text_key === badge || k.text_key === rank)).map(k => k.text_key)));
  expect(counts, 'one visible New per armed face').toEqual([1, 1, 1]);
  for (const row of handCards(stock.elements)) for (const k of row.children!)
    if (k.text_key === rank && k.name.endsWith(' rank words')) k.hidden = true;
  expect(file).toEqual(stock);
}

it('Hold help shows one New per card on the half-size PC at 150%', () => onePerFace('hold'));
it('Banish help shows one New per card on the half-size PC at 150%', () => onePerFace('banish'));

it('Mouse focus, tool help and cancellation preserve the deal, detail and charges at all PC text sizes', () => {
  for (const pct of scales) {
    const c = open(pct);
    const before = structuredClone([deal(c), c.state()!.charges, c.ui().lessonsSeen]);
    for (const tool of ['hold', 'banish'] as const) {
      const { page } = arm(c, tool);
      expect(page.items.some(i => i.kind === 'text' && i.text.replace(/\s+/g, ' ').trim()
        === words('run.card.help_' + tool).replace(/\s+/g, ' ').trim())).toBe(true);
      expect(c.act('run.card.tool_' + tool)).toBe('screen');
      expect(c.ui().handMode).toBe('pick');
      c.handFocus(draw(c).page.controls.find(t => t.id === 'card:0')!);
      const ordinary = draw(c);
      expect(c.ui().handFocus).toEqual({ card: 0 });
      expect(ordinary.file).toEqual(ordinary.stock);
      c.handFocus(null);
      expect([deal(c), c.state()!.charges, c.ui().lessonsSeen]).toEqual(before);
    }
  }
});

it('A real Greatsword upgrade and a paid Hold keep their own rank lines', () => {
  const upgrade = open(150, SEED + 4);
  expect(deal(upgrade).cards[2]).toMatchObject({ item: 'greatsword', rank: 2, isNew: false });
  const changed = arm(upgrade, 'banish').rows[2]!;
  expect(changed.children!.find(k => !k.hidden && k.text_key === 'run.card.rank_change')?.vars)
    .toEqual({ from: 1, to: 2 });
  const c = open(150);
  arm(c, 'hold');
  const left = c.state()!.charges.hold;
  c.handFocus(null);
  expect(c.act('card:1')).toBe('input');
  for (let n = 0; n < handLimit() && (!deal(c).cards[1]!.held || c.ui().handMoment?.name !== 'rest'); n++) c.step();
  expect(c.state()!.charges.hold).toBe(left - 1);
  const held = draw(c).rows[1]!.children!.filter(k => !k.hidden).map(k => k.text_key);
  expect(held).toContain('run.card.badge_held');
  expect(held).not.toContain(badge);
  expect(held).toContain(rank);
});
