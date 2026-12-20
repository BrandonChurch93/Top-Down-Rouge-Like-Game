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

import { loadLayout, loadedLayout } from '../../src/ui/layouts';
import { focusLeaf } from '../../src/ui/binders/g2/hand-leaf';
import { restData } from '../../src/app/hand-moment/data';

const sibling = (pct: number) => (moment: string) => loadedLayout('level_up', moment, 'upright_phone', pct);
beforeAll(async () => {
  await widths();
  for (const pct of [100, 125, 150]) await loadLayout('level_up', 'hand_standard', 'upright_phone', pct);
});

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
    const result = focusLeaf(state, ui, lay, 100, device, card, sibling(100));
    expect(result.status).toBe('shown');
    if (result.status !== 'shown') throw new Error(JSON.stringify(result));
    const laid = result.file;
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

it('keeps every mounted one-open choice in its own slot and declines a missing lesson or a short stack', () => {
  for (const seed of [111, SEED]) for (const scale of [1, 1.25, 1.5]) {
    const { focus, state, lay, core } = ride(seed, scale, 'controller');
    const pct = scale * 100;
    const held = sibling(pct)('hand_standard')!;
    for (const index of [0, 1, 2]) {
      const { ui, card, mount, detail, base, partner, body } = focus(index);
      const before = structuredClone({ state, held });
      const result = focusLeaf(state, ui, lay, pct, 'controller', card, sibling(pct));
      console.info('leaf result', JSON.stringify([seed, pct, index, card.item, result.status,
        result.status === 'nonfit' ? result.shortBy : null]));
      expect({ state, held }).toEqual(before);
      if (!mount) { expect(result.status).toBe('no-mount'); continue; }
      if (pct === 150) { expect(result.status).toBe('lesson-missing'); continue; }
      if (pct === 100 && index !== 0) {
        expect(result.status).toBe('nonfit');
        if (result.status === 'nonfit') expect(result.shortBy).toBeGreaterThan(0);
        continue;
      }
      expect(result.status).toBe('shown');
      if (result.status !== 'shown') throw new Error(JSON.stringify(result));
      const file = result.file;
      const row = rows(file)[index]!;
      const original = rows(base)[index]!;
      expect({ ...row, children: [] }).toEqual({ ...original, children: [] });
      expect(file.elements.filter(e => e !== row)).toEqual(base.elements.filter(e => e !== original));
      const page = compose(file, lay, { overScene: true, nameOf, words, deviceScale: core.window().deviceScale });
      const [x, y, width, height] = row.box!;
      const area = blockRect(lay, { x, y, width, height });
      const lines = page.items.flatMap(i => i.kind === 'text' && i.alpha > 0 &&
        i.rect.x >= area.x && i.rect.y >= area.y && i.rect.x + i.rect.width <= area.x + area.width &&
        i.rect.y + i.rect.height <= area.y + area.height ? [i.text] : []);
      for (const text of [...detail, words(partner!.key, partner!.vars), nameOf(card.item!),
        words('run.card.mutation_line', { stage: detail[1]! }), ...body.map(l => words(l.key, l.vars))]) {
        expect(lines).toContain(text);
        const line = row.children!.find(e => visible(e) && saidBy(e) === text)!;
        const need = needOf(line, file)!;
        expect(need.height).toBeLessThanOrEqual(line.box![3]!);
        expect(need.lines).toBeLessThanOrEqual(line.lines ?? 1);
      }
      const originalKids = original.children!.filter(visible);
      const kept = row.children!.filter(visible).slice(0, originalKids.length);
      expect(kept.map(e => [e.name, saidBy(e), e.size, e.picture, e.part, e.children])).toEqual(
        originalKids.map(e => [e.name, saidBy(e), e.size, e.picture, e.part, e.children]));
      const added = row.children!.slice(-3);
      expect(added.map(saidBy)).toEqual(detail);
      expect(added[0]!.box![1]! + added[0]!.box![3]!).toBeLessThanOrEqual(added[1]!.box![1]!);
      for (const line of added) {
        const [l, t, w, h] = line.box!;
        for (const other of row.children!.filter(e => visible(e) && e !== line && e.box)) {
          const [a, b, c, d] = other.box!;
          expect(l + w <= a || a + c <= l || t + h <= b || b + d <= t).toBe(true);
        }
      }
    }
  }
});

it('leaves the real long press and lift alone and refuses stale or interrupted inspection', () => {
  const { focus, state, lay, core } = ride(111, 1, 'keys');
  const { ui, card } = focus(0);
  const read = sibling(100);
  expect(focusLeaf(state, ui, lay, 100, 'touch', card, read).status).toBe('inactive');
  expect(focusLeaf(state, ui, lay, 100, 'keys', structuredClone(card), read).status).toBe('unavailable');
  expect(focusLeaf(state, ui, { ...lay, family: 'ipad' }, 100, 'keys', card, read).status).toBe('unavailable');
  expect(focusLeaf(state, ui, lay, 125, 'keys', card, read).status).toBe('unavailable');
  expect(focusLeaf(null, ui, lay, 100, 'keys', card, read).status).toBe('inactive');
  for (const handMode of ['hold', 'banish'] as const) {
    expect(focusLeaf(state, { ...ui, handMode }, lay, 100, 'keys', card, read).status).toBe('inactive');
  }
  expect(focusLeaf(state, { ...ui, controllerLost: true }, lay, 100, 'keys', card, read).status).toBe('inactive');
  const asking = structuredClone(state);
  if (asking.run.overlay?.kind !== 'hand') throw new Error('No copied hand');
  asking.run.overlay.banishAsk = 0;
  expect(focusLeaf(asking, ui, lay, 100, 'keys', asking.run.overlay.cards[0]!, read).status).toBe('unavailable');
  core.setRideDevice('touch');
  const target = composed(core).controls.find(c => c.id === 'card:0')!;
  expect(core.handRest(target)).toBe(true);
  core.handRested(restData().longPressS);
  expect(core.ui().handDetail).toEqual({ card: 0 });
  const before = composed(core);
  expect(focusLeaf(state, core.ui(), lay, 100, 'keys', card, read).status).toBe('inactive');
  expect(composed(core).items).toEqual(before.items);
  expect(core.handLift()).toBe('read');
  expect(core.ui().handDetail ?? null).toBeNull();
  expect(core.screen().id).toBe('level_up');
});
