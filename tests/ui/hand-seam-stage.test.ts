import './fit/limit-loop';
import { readFileSync } from 'node:fs';
import { beforeAll, expect, it } from 'vitest';
import { makeCore, toHand } from '../app/helpers';
import { settingNumber } from '../../src/data/index';
import { ticksOf } from '../../src/sim/contract/index';
import { bindGeneratedFace } from '../../src/ui/binders/g2/hand-face';
import { bindGeneratedLesson } from '../../src/ui/binders/g2/hand-lesson';
import { bindGeneratedRead } from '../../src/ui/binders/g2/hand-read';
import { planHandSeam } from '../../src/ui/binders/g2/hand-seam';
import { handCards, handParts } from '../../src/ui/binders/hand-parts';
import { CARD_TOOLS, FIRST_CARD } from '../../src/ui/binders/teach_captions';
import { compose } from '../../src/ui/compose';
import { itemAddress } from '../../src/ui/item-art';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { saidBy, widths, wordWidth } from '../../src/ui/own-words';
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
  const fresh = structuredClone(file.elements);
  const plan = planHandSeam(fresh, file, state, ui);
  expect(plan).not.toBeNull();
  const rows = plan!.rows;
  const draw = (list: LayoutElement[]) => compose({ ...file, elements: handParts(list, null) },
    c.layout(), { words, nameOf, deviceScale: c.window().deviceScale, overScene: true });
  const ink = (list: LayoutElement[]) => draw(list).items.flatMap(i =>
    i.kind === 'text' && i.alpha > 0 && i.color.alpha > 0 ? [i.text] : []);
  expect(ink([rows[0]!]), 'dealt title in first composed row').toContain(nameOf(hand.cards[0]!.item!));
  expect(rows).toHaveLength(3);
  const anchors = handCards(elements);
  const page = elements.map(el => rows[anchors.indexOf(el)] ?? el);
  expect(plan!.elements).toEqual(page);
  expect(fresh).toEqual(file.elements);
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
    for (const el of parts.filter(k => k.text_key || k.name_id)) {
      const text = items.find(i => i.kind === 'text' && i.text === saidBy(el))!;
      if (text.kind !== 'text') throw new Error('Expected composed text');
      const lines = text.told ?? [text.text];
      expect(lines.length).toBeLessThanOrEqual(text.lines);
      const room = el.box![2] - (el.icon ? el.icon_h! + el.gap! : 0);
      for (const line of lines) expect(wordWidth(el, file, line)).toBeLessThanOrEqual(room);
    }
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

it('the plain generated lane keeps the same real choices without a due plate', () => {
  const c = open(), file = fileOf();
  const ui = { ...c.ui(), lessonsSeen: [FIRST_CARD, CARD_TOOLS] };
  const plan = planHandSeam(structuredClone(file.elements), file, c.state()!, ui)!;
  expect(plan.rows.map(r => r.box)).toEqual(handCards(file.elements).map(r => r.box));
  expect(plan.elements.filter(e => e.name === 'hint')).toHaveLength(1);
  expect(plan.rows.flatMap(r => r.children!.filter(k => k.name_id).map(k => k.name_id)))
    .toEqual(['knight_lance', 'blight_curse', 'relic_trolls_heart']);
});

it('the rest planner declines stale offers and unsupported frames without patching any input', () => {
  const c = open(), file = fileOf(), ui = c.ui(), state = structuredClone(c.state()!);
  const hand = state.run.overlay;
  if (hand?.kind !== 'hand') throw new Error('Expected a dealt hand');
  const fresh = structuredClone(file.elements);
  const before = structuredClone(file);
  expect(planHandSeam(fresh, null, state, ui)).toBeNull();
  expect(planHandSeam(file.elements, file, state, ui)).toBeNull();
  for (const other of [{ ...ui, controllerLost: true }, { ...ui, handDetail: { card: 0 } },
    { ...ui, handFocus: { card: 1 } }, { ...ui, handMode: 'hold' as const }, { ...ui, lesson: undefined }]) {
    expect(planHandSeam(fresh, file, state, other)).toBeNull();
  }
  for (const bad of [fileOf('_t125'), fileOf('_t150'), { ...file, shape: 'ipad' as const }]) {
    expect(planHandSeam(structuredClone(bad.elements), bad, state, ui)).toBeNull();
  }
  const patched = structuredClone(fresh);
  bindGeneratedLesson(patched, file, state, ui);
  expect(planHandSeam(patched, file, state, ui)).toBeNull();
  const reordered = structuredClone(file);
  handCards(reordered.elements)[0]!.children!.reverse();
  expect(planHandSeam(structuredClone(reordered.elements), reordered, state, ui)).toBeNull();
  const broken = { ...file, lessonLane: { variants: [] } };
  expect(planHandSeam(fresh, broken, state, ui)).toBeNull();
  const gate = state.run.gateTick;
  state.run.gateTick = hand.inputFrom - 1;
  expect(planHandSeam(fresh, file, state, ui)).toBeNull();
  state.run.gateTick = gate;
  hand.cards[0]!.rank++;
  expect(planHandSeam(fresh, file, state, ui)).toBeNull();
  hand.cards[0] = { ...hand.cards[1]! };
  expect(planHandSeam(fresh, file, state, ui)).toBeNull();
  expect(file).toEqual(before);
  expect(fresh).toEqual(file.elements);
});
