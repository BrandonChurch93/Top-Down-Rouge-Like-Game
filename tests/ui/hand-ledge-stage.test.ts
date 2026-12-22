// 037:4, 038:3. Generated standing hand only. The first deal comes from
// the core. The second is an explicit adversarial build, not another draw.
import './fit/limit-loop';
import { readFileSync } from 'node:fs';
import { beforeAll, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import { itemCard, place } from '../../src/sim/cards/hand';
import { cardTold } from '../../src/sim/cards/told';
import type { State } from '../../src/sim/contract/types';
import { bindGeneratedFace } from '../../src/ui/binders/g2/hand-face';
import { bindGeneratedLesson } from '../../src/ui/binders/g2/hand-lesson';
import { standingLedge } from '../../src/ui/binders/g2/hand-ledge';
import { handCards, handParts } from '../../src/ui/binders/hand-parts';
import { FIRST_CARD } from '../../src/ui/binders/teach_captions';
import { bodyLines, partnerItems } from '../../src/ui/card-lines';
import { compose } from '../../src/ui/compose';
import type { Item } from '../../src/ui/compose';
import { itemAddress } from '../../src/ui/item-art';
import inputs from '../../src/ui/lay-hand.inputs.json';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { lineMeasure, widths } from '../../src/ui/own-words';
import type { Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, SEED, toHand, windowOf } from '../app/helpers';

const file: LayoutFile = JSON.parse(readFileSync('src/ui/laid/level_up/hand_standard_sideways_phone.json', 'utf8'));
const open = () => {
  const c = createCore({ window: windowOf('phoneSideways'), seed: SEED, handMoment: true });
  c.setRideDevice('touch');
  toHand(c);
  for (let n = 0; n < handLimit() && c.ui().handMoment?.name !== 'rest'; n++) c.step();
  expect(c.ui().handMoment?.name).toBe('rest');
  return c;
};
function hand(s: State) {
  const h = s.run.overlay;
  if (h?.kind !== 'hand') throw new Error('Missing earned hand');
  return h;
}
type Core = ReturnType<typeof open>;
type Text = Extract<Item, { kind: 'text' }>;
const visible = (i: Item): i is Text => i.kind === 'text' && i.alpha > 0 && i.color.alpha > 0;
const inside = (r: Rect, b: Rect) => r.x >= b.x - 0.01 && r.x + r.width <= b.x + b.width + 0.01 &&
  r.y >= b.y - 0.01 && r.y + r.height <= b.y + b.height + 0.01;
const crosses = (a: Rect, b: Rect) => a.x < b.x + b.width - 0.01 && a.x + a.width > b.x + 0.01 &&
  a.y < b.y + b.height - 0.01 && a.y + a.height > b.y + 0.01;
const clean = (t: string) => t.replace(/\s/g, '');

function check(c: Core, state: State) {
  const ui = c.ui(), layout = c.layout();
  const pristine = JSON.stringify([file, state, ui, layout, c.replay()]);
  const source = structuredClone(file.elements);
  expect(bindGeneratedLesson(source, file, state, ui).map(l => l.text_key)).toContain(FIRST_CARD);
  const before = structuredClone(source);
  const frame = ui.handMoment!;
  const draw = (elements: LayoutElement[]) => compose({ ...file, elements: handParts(elements, frame.parts, false, frame) },
    layout, { words, nameOf, deviceScale: c.window().deviceScale, overScene: true, shut: c.shut });
  const base = draw(source);
  const facts = bindGeneratedFace(source, file, state, ui);
  expect(facts.map(f => f.facts.card)).toEqual(hand(state).cards);
  const laid = standingLedge(source, file, state, ui)!;
  expect(laid).not.toBeNull();
  const page = draw(laid);
  const rows = handCards(laid);
  const shown = page.items.filter(visible);
  const controls = (p: typeof page) => p.controls.map(({ id, enabled, unseen, hit, drawn }) => ({ id, enabled, unseen, hit, drawn }));
  expect(controls(page)).toEqual(controls(base));
  expect(shown.filter(t => t.text === words(FIRST_CARD))).toHaveLength(1);
  expect(source).toEqual(before);
  expect(JSON.stringify([file, state, ui, layout, c.replay()])).toBe(pristine);
  const offers = hand(state).cards.map(card => {
    const { item, rank, kind } = card;
    const line = bodyLines(kind, item, rank, state.meta.level.land)[0]!;
    const m = cardTold(state, card).mount;
    const gain = m ? [words('run.card.mutation_line', { stage: words('card.mutation.' + m.id + '.name') }),
      words('card.mutation.' + m.id + '.line')] : [];
    return [nameOf(item!), words(line.key, line.vars), ...gain];
  });
  const hosts = offers.map((_, i) => page.controls.find(k => k.id === 'card:' + i)!.drawn);
  const readings = hosts.map(b => shown.filter(t => inside(t.rect, b)));
  expect(readings.map((list, i) => list.filter(t => offers[i].includes(t.text)).map(t => t.text)),
    'standing offer names effects and mount benefits').toEqual(offers);
  for (const [i, card] of hand(state).cards.entries()) {
    const b = hosts[i], kids = rows[i].children!, want = facts[i];
    const scale = layout.pxPerUnit;
    expect([b.width / scale, b.height / scale]).toEqual(inputs.families.sideways_phone.card_pt);
    const area = { ...b, y: b.y - inputs.picks.tag_rise_pt * scale, height: b.height + inputs.picks.tag_rise_pt * scale };
    const text = shown.filter(t => inside(t.rect, area));
    expect(text.map(t => t.text).sort()).toEqual([...want.facts.badges.map(k => words(k)),
      words(want.facts.kindKey), words('run.card.partner_evo'), ...offers[i]].sort());
    const pictures = page.items.filter(a => a.alpha > 0 && inside(a.rect, b)).flatMap(a => a.kind !== 'text' && a.art ? [a] : []);
    expect(pictures.map(a => a.art!.address)).toEqual([card.item!, ...partnerItems(card.kind, card.item)].map(k => itemAddress(k)));
    const pips = kids.flatMap(k => k.children ?? []).filter(p => p.part === 'pips');
    expect(pips.map(p => p.state)).toEqual(want.pips.map(p => p.state));
    expect(pips[card.rank - 1].state).toBe('star filled');
    const title = text.find(t => t.text === nameOf(card.item!))!;
    expect(pictures[0].rect.y).toBeLessThan(title.rect.y);
    expect(pictures[1].rect.y).toBeLessThan(title.rect.y);
    expect(title.sizePx / scale).toBe(inputs.families.sideways_phone.name_pt);
    const order = [words(want.facts.kindKey), words('run.card.partner_evo'), ...offers[i]];
    const tops = order.map(s => text.find(t => t.text === s)!.rect.y);
    expect(tops.every((y, j) => !j || y > tops[j - 1])).toBe(true);
    for (const [j, t] of text.entries()) {
      expect(t.clip).toBeUndefined();
      expect(t.fit ?? 1).toBeGreaterThanOrEqual(1);
      expect(t.sizePx / scale).toBeGreaterThanOrEqual(inputs.floors.text_pt);
      const lines = t.told ?? [t.text];
      expect(clean(lines.join(' '))).toBe(clean(t.text));
      expect(lines.length).toBeLessThanOrEqual(Math.min(2, t.lines));
      const measure = lineMeasure('ink_text', t.weight, t.tracking)!;
      for (const line of lines) expect(measure(line, t.sizePx)).toBeLessThanOrEqual(t.rect.width + 0.02);
      expect(text.slice(j + 1).some(other => crosses(t.rect, other.rect))).toBe(false);
      expect(pictures.some(other => crosses(t.rect, other.rect))).toBe(false);
    }
    console.log('standing', card.item, card.rank, text.map(t => [t.text, t.told, t.sizePx / scale,
      (t.rect.x - b.x) / scale, (t.rect.y - b.y) / scale, t.rect.width / scale, t.rect.height / scale]));
  }
}
beforeAll(async () => { await widths(); });

it('shows all three earned offers with their own partners and benefits', () => {
  const c = open();
  check(c, c.state()!);
});

it('keeps the added third Lance rank and the full wing sweep before a pick', () => {
  const c = open(), s = structuredClone(c.state()!);
  s.build.weapons = [];
  s.build.mutation = {};
  const item = 'knight_lance';
  place(s, item);
  place(s, item);
  hand(s).cards[0] = itemCard(s, item, false, false);
  expect(cardTold(s, hand(s).cards[0]).mount?.stage).toBe(2);
  check(c, s);
});

it('refuses a missing lesson delta or altered host without repairing it in place', () => {
  const c = open(), s = c.state()!, ui = c.ui();
  const source = structuredClone(file.elements);
  expect(standingLedge(source, file, s, ui)).toBeNull();
  bindGeneratedLesson(source, file, s, ui);
  expect(standingLedge(source, { ...file, shape: 'upright_phone' }, s, ui)).toBeNull();
  expect(standingLedge(source, { ...file, text_scale: 1.25 }, s, ui)).toBeNull();
  handCards(source)[1].box![2] -= inputs.picks.step_min_pt;
  const changed = structuredClone(source);
  expect(standingLedge(source, file, s, ui)).toBeNull();
  expect(source).toEqual(changed);
});

it('declines stale ranks and inactive hands without changing the grant', () => {
  const c = open(), s = structuredClone(c.state()!), ui = c.ui();
  const source = structuredClone(file.elements);
  bindGeneratedLesson(source, file, s, ui);
  expect(standingLedge(source, file, s, { ...ui, handMode: 'hold' })).toBeNull();
  expect(standingLedge(source, file, s, { ...ui, controllerLost: true })).toBeNull();
  expect(standingLedge(source, file, s, { ...ui, handMoment: null })).toBeNull();
  hand(s).cards[0].rank++;
  const changed = structuredClone(s);
  expect(standingLedge(source, file, s, ui)).toBeNull();
  expect(s).toEqual(changed);
  s.run.overlay = null;
  expect(standingLedge(source, file, s, ui)).toBeNull();
});
