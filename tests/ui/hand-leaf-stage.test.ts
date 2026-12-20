import './fit/limit-loop';
import { beforeAll, expect, it } from 'vitest';
import { composed, layoutFile, makeCore, SEED, toHand } from '../app/helpers';
import { cardTold } from '../../src/sim/cards/told';
import { bound } from '../../src/ui/bound';
import { FIRST_CARD } from '../../src/ui/binders/teach_captions';
import { bodyLines, partnerLine } from '../../src/ui/card-lines';
import { compose } from '../../src/ui/compose';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { needOf, saidBy, widths } from '../../src/ui/own-words';
import { sizeAt } from '../../src/ui/text-size';
import { blockRect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';

beforeAll(async () => { await widths(); });

const rows = (file: LayoutFile) => file.elements.filter(e => e.role === 'row' && !e.hidden);
const visible = (e: LayoutElement) => !e.hidden && e.opacity !== 0;
function ride(seed: number, scale: number, device: 'keys' | 'controller') {
  const core = makeCore('phoneUpright', seed);
  core.setTextSize(scale * 100);
  toHand(core);
  core.setRideDevice(device);
  const lay = core.layout();
  const file = layoutFile('level_up', 'hand_standard', lay.family, scale);
  const state = core.state()!;
  const hand = state.run.overlay!;
  if (hand.kind !== 'hand') throw new Error('Expected an open hand');
  expect(hand.handNo).toBe(1);
  expect(hand.cards).toHaveLength(3);
  function focus(index: number) {
    const control = composed(core).controls.find(c => c.id === 'card:' + index)!;
    core.handFocus(control);
    const ui = core.ui();
    expect(ui.handFocus).toEqual({ card: index });
    const base = bound('level_up', file, state, ui, true);
    const card = hand!.kind === 'hand' ? hand.cards[index]! : neverHand();
    const mount = cardTold(state, card).mount;
    const body = bodyLines(card.kind, card.item, card.rank, state.meta.level.land);
    const partner = partnerLine(card.kind, card.item);
    const detail = mount ? [
      words('card.mutation.stage', { n: mount.stage }),
      words('card.mutation.' + mount.id + '.name'),
      words('card.mutation.' + mount.id + '.line'),
    ] : [];
    return { ui, base, card, mount, body, partner, detail };
  }
  return { focus, core, file, state, lay };
}
function neverHand(): never { throw new Error('Lost hand'); }

it('measures each real open row and the space for its mount at every upright text size', () => {
  for (const seed of [111, SEED]) for (const scale of [1, 1.25, 1.5]) {
    const { focus, file } = ride(seed, scale, 'keys');
    const sample = rows(file)[0]!.children!.find(k => k.text_key === 'run.card.mutation_line')!;
    for (const index of [0, 1, 2]) {
      const { base, detail, card, ui } = focus(index);
      const row = rows(base)[index]!;
      if (scale !== 1) expect(ui.handOpen).toBe(index);
      const children = row.children!.filter(visible);
      const lines = children.filter(k => k.text_key || k.text || k.name_id);
      const measure = detail.map(t => needOf(sample, file, t));
      expect(measure.every(m => m && m.height > 0)).toBe(true);
      console.info('leaf room', JSON.stringify({ seed, scale, index, item: card.item, box: row.box,
        lesson: base.elements.find(e => e.children?.some(k => k.text_key === FIRST_CARD))?.box,
        width: sample.box![2], size: sizeAt(sample, file), detail, measure,
        lines: lines.map(e => [saidBy(e), sizeAt(e, file), e.box, needOf(e, file)]) }));
    }
  }
});

it('reads the actual first mount and partner inside the focused upright choice before taking it', () => {
  const missing: string[] = [];
  for (const [seed, device] of [[111, 'keys'], [SEED, 'controller']] as const) {
    const { focus, core, file, state, lay } = ride(seed, 1, device);
    const { base, ui, card, mount, detail, body, partner } = focus(0);
    if (seed === SEED) expect(card.item).toBe('knight_lance');
    expect(mount).not.toBeNull();
    expect(partner).not.toBeNull();
    const before = structuredClone({ state, file, base });
    const facts = JSON.stringify(ui);
    const laid = bound('level_up', file, state, ui, true);
    expect({ state, file, base }).toEqual(before);
    expect(JSON.stringify(ui)).toEqual(facts);
    const draw = (host: LayoutFile) => compose(host, lay, { overScene: true, deviceScale: core.window().deviceScale, nameOf, words });
    const page = draw(laid);
    expect(page.controls.map(c => [c.id, c.name, c.hit, c.drawn, c.enabled])).toEqual(
      draw(base).controls.map(c => [c.id, c.name, c.hit, c.drawn, c.enabled]));
    const first = rows(laid)[0]!;
    const original = rows(base)[0]!;
    expect(first.box).toEqual(original.box);
    expect(laid.elements.filter(e => e !== first)).toEqual(base.elements.filter(e => e !== original));
    const [x, y, width, height] = first.box!;
    const rect = blockRect(lay, { x, y, width, height });
    const texts = page.items.flatMap(i => i.kind === 'text' && i.alpha > 0 ? [i] : []);
    expect(texts.some(i => i.text === words(FIRST_CARD))).toBe(true);
    const read = texts.filter(({ rect: b }) => b.x >= rect.x && b.y >= rect.y &&
      b.x + b.width <= rect.x + rect.width && b.y + b.height <= rect.y + rect.height).map(i => i.text);
    const expected = [nameOf(card.item!), ...body.map(l => words(l.key, l.vars)),
      words(partner!.key, partner!.vars), words('run.card.mutation_line', { stage: detail[1]! }), ...detail];
    const kids = first.children!.filter(visible);
    for (const text of expected) {
      const line = kids.find(e => (e.text_key || e.text || e.name_id) && saidBy(e) === text);
      if (!line || !read.includes(text)) { missing.push(card.item + ': ' + text); continue; }
      const need = needOf(line, file)!;
      expect(need.lines).toBeLessThanOrEqual(line.lines ?? 1);
      expect(need.height).toBeLessThanOrEqual(line.box![3]!);
    }
  }
  expect(missing, 'Unprinted details in focused card').toEqual([]);
});
