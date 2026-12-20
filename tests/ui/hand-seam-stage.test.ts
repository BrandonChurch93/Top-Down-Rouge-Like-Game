import { readFileSync } from 'node:fs';
import { beforeAll, expect, it } from 'vitest';
import { makeCore, toHand } from '../app/helpers';
import { settingNumber } from '../../src/data/index';
import { ticksOf } from '../../src/sim/contract/index';
import { bindGeneratedFace } from '../../src/ui/binders/g2/hand-face';
import { bindGeneratedLesson } from '../../src/ui/binders/g2/hand-lesson';
import { bindGeneratedRead } from '../../src/ui/binders/g2/hand-read';
import { handCards, handParts } from '../../src/ui/binders/hand-parts';
import { FIRST_CARD } from '../../src/ui/binders/teach_captions';
import { compose } from '../../src/ui/compose';
import { itemAddress } from '../../src/ui/item-art';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { saidBy, widths } from '../../src/ui/own-words';
import { nameOf, words } from '../../src/ui/words';

const fileOf = (tail = ''): LayoutFile => JSON.parse(readFileSync(
  'src/ui/laid/level_up/hand_standard_sideways_phone' + tail + '.json', 'utf8'));
const open = () => {
  const core = makeCore('phoneSideways');
  toHand(core);
  return core;
};
beforeAll(async () => { await widths(); });

it('the first sideways hand shows all three dealt faces with gains before the long read', () => {
  const c = open(), file = fileOf(), state = c.state()!, ui = c.ui();
  const hand = state.run.overlay;
  if (hand?.kind !== 'hand') throw new Error('Expected a dealt hand');
  expect(hand.cards.map(k => k.item)).toEqual(['knight_lance', 'blight_curse', 'relic_trolls_heart']);
  const before = structuredClone({ state, file });
  const elements = structuredClone(file.elements);
  expect(bindGeneratedLesson(elements, file, state, ui).map(k => k.text_key)).toContain(FIRST_CARD);
  const original = structuredClone(elements);
  const faces = bindGeneratedFace(elements, file, state, ui);
  const rows = faces.map(f => f.row);
  const draw = (list: LayoutElement[]) => compose({ ...file, elements: handParts(list, null) },
    c.layout(), { words, nameOf, deviceScale: c.window().deviceScale, overScene: true });
  const ink = (list: LayoutElement[]) => draw(list).items.flatMap(i =>
    i.kind === 'text' && i.alpha > 0 && i.color.alpha > 0 ? [i.text] : []);
  expect(ink([rows[0]!]), 'dealt title in first composed row').toContain(nameOf(hand.cards[0]!.item!));
  expect(rows).toHaveLength(3);
  const anchors = handCards(elements);
  const page = elements.map(el => rows[anchors.indexOf(el)] ?? el);
  expect(ink(page)).toContain(words(FIRST_CARD));
  expect(draw(page).controls.map(k => [k.id, k.hit, k.enabled])).toEqual(
    draw(elements).controls.map(k => [k.id, k.hit, k.enabled]));
  expect(faces.some(f => f.mount)).toBe(true);
  for (const [index, f] of faces.entries()) {
    const row = rows[index]!, parts = row.children!;
    expect(row.box).toEqual(anchors[index]!.box);
    const expected = [f.title, f.kind, f.effect, ...f.tags, ...f.evo ? [f.evo] : [],
      ...f.mount ? [f.mount.gains] : []].map(el => saidBy(el));
    expect(ink([row]).sort()).toEqual(expected.sort());
    const items = draw([row]).items;
    expect(items.flatMap(i => i.kind !== 'text' && i.art ? [i.art.address] : []).sort()).toEqual(
      [f.facts.card.item!, ...f.facts.partners].map(itemAddress).sort());
    expect(parts.filter(k => k.part === 'pips').map(k => k.state)).toEqual(f.pips.map(k => k.state));
    expect(parts.find(k => k.picture === f.art.picture)!.box!.slice(2)).toEqual([62, 62]);
    for (const i of items) if (i.kind === 'text') {
      expect(i.fit ?? 1).toBeGreaterThanOrEqual(1);
      expect(i.clip).toBeUndefined();
      expect((i.told ?? [i.text]).join(' ').replace(/\s/g, '')).toBe(i.text.replace(/\s/g, ''));
    }
    const fields = parts.filter(k => k.part !== 'well.art');
    for (const [i, a] of fields.entries()) {
      const [x, y, w, h] = a.box!;
      expect(x >= 0 && x + w <= row.box![2] && y + h <= row.box![3] - 9).toBe(true);
      for (const b of fields.slice(i + 1)) {
        const [u, v, l, t] = b.box!;
        expect(Math.max(u - x - w, x - u - l, v - y - h, y - v - t),
          a.name + ' beside ' + b.name).toBeGreaterThanOrEqual(1.999);
      }
    }
  }
  expect(elements).toEqual(original);
  expect({ state, file }).toEqual(before);
  for (const [index, f] of faces.entries()) {
    const control = draw(page).controls.find(k => k.id === 'card:' + index)!;
    expect(c.handRest(control)).toBe(true);
    for (let i = 0; i < ticksOf(settingNumber('level_up_long_press_s')); ++i) c.step();
    expect(c.ui().handDetail).toEqual({ card: index });
    const held = structuredClone(page);
    bindGeneratedRead(held, file, state, c.ui());
    const added = ink(held);
    for (const s of ink(page)) {
      const at = added.indexOf(s);
      if (at >= 0) added.splice(at, 1);
    }
    const m = f.facts.mount;
    const extra = [f.facts.rankWord, f.facts.element, ...f.facts.body,
      ...m ? [m.stageWord, m.name, m.benefit] : [], f.facts.partner];
    expect(added.sort()).toEqual([saidBy(f.title), ...extra.flatMap(l => l ? [words(l.key, l.vars)] : [])].sort());
    expect(c.handLift()).toBe('read');
    expect(hand.cards).toEqual((before.state.run.overlay as typeof hand)!.cards);
    expect(state.charges).toEqual(before.state.charges);
  }
});
