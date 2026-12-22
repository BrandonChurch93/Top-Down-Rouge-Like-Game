// Screen 15, 899 and 907: the first instruction lasts until the hand closes,
// including while the detail of a choice (037, rule 4) is held over its row.
import './fit/limit-loop';
import { beforeAll, expect, it } from 'vitest';
import { layoutFile, makeCore, toHand } from '../app/helpers';
import { cardTold } from '../../src/sim/cards/told';
import { bound } from '../../src/ui/bound';
import { FIRST_CARD } from '../../src/ui/binders/teach_captions';
import { bodyLines, partnerLine } from '../../src/ui/card-lines';
import { compose } from '../../src/ui/compose';
import type { LayoutElement } from '../../src/ui/layouts';
import { widths } from '../../src/ui/own-words';
import { blockRect, type Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';

beforeAll(async () => { await widths(); });

const right = (b: Rect) => b.x + b.width;
const foot = (b: Rect) => b.y + b.height;
const overlap = (a: Rect, b: Rect) =>
  Math.max(0, Math.min(right(a), right(b)) - Math.max(a.x, b.x))
  * Math.max(0, Math.min(foot(a), foot(b)) - Math.max(a.y, b.y));

function held(scale: number, index: number) {
  const core = makeCore('ipad');
  core.setTextSize(scale * 100);
  toHand(core);
  const state = core.state()!;
  const hand = state.run.overlay!;
  if (hand.kind !== 'hand') throw new Error('No hand on the opening ride');
  const card = hand.cards[index]!;
  const lay = core.layout();
  const file = layoutFile('level_up', 'hand_standard', lay.family, scale);
  const ui = { ...core.ui(), handFocus: null, handDetail: { card: index } };
  const before = structuredClone({ state, file });
  const laid = bound('level_up', file, state, ui, true);
  const page = compose(laid, lay, { overScene: true, deviceScale: core.window().deviceScale, nameOf, words });
  const placed = (el: LayoutElement) => {
    const [x, y, width, height] = el.box!;
    return blockRect(lay, { x: x!, y: y!, width: width!, height: height! });
  };
  const sheet = laid.elements.find(e => e.name.startsWith('detail card ') && !e.hidden)!;
  const plate = laid.elements.find(e => e.children?.some(k => k.text_key === FIRST_CARD) && !e.hidden)!;
  const area = placed(sheet);
  const lesson = placed(plate);
  const visible = page.items.filter(i => i.alpha > 0);
  const text = visible.flatMap(i => i.kind === 'text' ? [i.text] : []);
  const report = JSON.stringify({ scale, index, cards: hand.cards.map(c => c.item), sheet: sheet.box, plate: plate.box,
    area, lesson, cut: overlap(area, lesson), text });
  expect(overlap(area, lesson), report).toBe(0);
  expect(hand.handNo).toBe(1);
  expect(hand.cards.map(c => c.item)).toEqual(['knight_lance', 'blight_curse', 'relic_trolls_heart']);
  for (const [el, rect] of [[sheet, area], [plate, lesson]] as const) {
    expect(visible.some(i => i.kind === 'rect' && i.piece?.part === el.part
      && i.rect.x === rect.x && i.rect.y === rect.y && i.rect.width === rect.width && i.rect.height === rect.height), report).toBe(true);
  }
  expect(text).toContain(words(FIRST_CARD));
  const detail = visible.flatMap(i => i.kind === 'text' && overlap(area, i.rect) > 0 ? [i.text] : []);
  const lines = bodyLines(card.kind, card.item, card.rank, state.meta.level.land);
  const partner = partnerLine(card.kind, card.item);
  if (partner) lines.push(partner);
  for (const line of lines) expect(detail, report).toContain(words(line.key, line.vars));
  const { mount } = cardTold(state, card);
  if (mount) {
    expect(detail).toContain(words('card.mutation.stage', { n: mount.stage }));
    expect(detail).toContain(words('card.mutation.' + mount.id + '.name'));
    expect(detail).toContain(words('card.mutation.' + mount.id + '.line'));
  }
  expect({ state, file }).toEqual(before);
  return { sheet, plate, detail, report, laid, area, placed };
}

it('keeps the entire first lesson beside the held Lance and its mutation on the largest tablet hand', () => {
  const { detail, report } = held(1.5, 0);
  expect(detail, report).toContain('Each kill heals you a little.');
  expect(detail.some(line => line.includes('Gilded Spurs')), report).toBe(true);
});

import { inkAir, kitInset } from '../../src/ui/sheet-inset';

it('keeps the dealt detail inside whole rows and clear of the tablet heading and counts across text sizes', () => {
  const visible = (e: LayoutElement) => !e.hidden && e.opacity !== 0 && !!e.box;
  const parts = (e: LayoutElement, r: Rect): Rect[] => [
    r, ...(e.children ?? []).filter(visible).flatMap(k => {
      const [x, y, width, height] = k.box!;
      return parts(k, { x: r.x + x!, y: r.y + y!, width: width!, height: height! });
    }),
  ];
  const box = (e: LayoutElement): Rect => {
    const [x, y, width, height] = e.box!;
    return { x: x!, y: y!, width: width!, height: height! };
  };
  const contains = (r: Rect, b: Rect) => r.x <= b.x && r.y <= b.y && right(r) >= right(b) && foot(r) >= foot(b);
  for (const [scale, index] of [[1, 0], [1.25, 1], [1.5, 0], [1.5, 2]] as const) {
    const { sheet, laid, report } = held(scale, index);
    const panel = box(sheet);
    const shown = laid.elements.filter(visible);
    const tools = shown.filter(e => e.kind === 'tool');
    expect(tools).toHaveLength(4);
    const fixed = shown.filter(e => tools.includes(e) || e.part === 'plate.lesson' || e.name.startsWith('title banner '));
    const last = scale === 1.5 && index === 2;
    const covered: string[] = [];
    for (const el of fixed) {
      const group = parts(el, box(el));
      if (last && tools.includes(el) && group.some(r => overlap(panel, r) > 0)) {
        for (const r of group) expect(contains(panel, r), report).toBe(true);
        covered.push(el.name);
      } else {
        for (const r of group) expect(overlap(panel, r), report).toBe(0);
      }
    }
    const rows = shown.filter(e => e.role === 'row' && e.name.startsWith('card ') && e.name !== 'card pane');
    expect(rows).toHaveLength(3);
    expect(contains(panel, box(rows[index]!)), report).toBe(true);
    if (last) {
      // Independently reconstruct the first rest from its ink, not the height
      // of the frame returned by the binder. A hold may hide only whole tools.
      const row = rows[index]!;
      const own = box(row);
      const top = Math.min(...parts(row, own).map(r => r.y));
      const lines = (sheet.children ?? []).filter(visible).sort((a, b) => box(a).y - box(b).y);
      const head = lines[0]!, tail = lines[lines.length - 1]!;
      const ink = foot(box(tail)) - inkAir(tail, laid).under - (box(head).y + inkAir(head, laid).over);
      const need = Math.ceil((ink + 2 * kitInset(sheet, laid)) * 2 - 0.01) / 2;
      const height = Math.max(need, foot(own) - top);
      const page = box(shown.find(e => e.name === 'dim layer')!);
      const y = Math.max(page.y, Math.min(top, foot(page) - height));
      expect(panel, report).toEqual({ x: own.x, y, width: own.width, height });
      expect(covered, report).toEqual(['tool reroll', 'tool hold']);
      for (const other of rows.slice(0, index)) {
        for (const r of parts(other, box(other))) expect(overlap(panel, r), report).toBe(0);
      }
      console.log('[hand-plate] first rest', JSON.stringify({ top, need, panel, covered, tools: tools.map(box) }));
    }
    for (const row of rows) {
      const r = box(row);
      if (overlap(panel, r)) expect(contains(panel, r), report).toBe(true);
    }
    for (const r of parts(sheet, panel)) expect(contains(panel, r), report).toBe(true);
    if (scale === 1.5 && index === 0) {
      // No extra blank height: exactly the three stacked rows with their top tags.
      expect(panel.y).toBe(Math.min(...parts(rows[0]!, box(rows[0]!)).map(r => r.y)));
      expect(foot(panel)).toBe(foot(box(rows[2]!)));
      expect(right(panel)).toBe(right(box(rows[0]!)));
      expect(overlap(panel, box(shown.find(e => e.name === 'card pane')!))).toBe(0);
    }
  }
});
