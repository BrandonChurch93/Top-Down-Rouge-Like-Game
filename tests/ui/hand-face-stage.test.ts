// 037:4,8; 038:3; 059. Test face CONTENT. A part that needs room is not a
// layout: compose only the existing name, picture and effect hosts in isolation.
// Check unmet text demand, not painting, runtime selection or detail layout.
import './fit/limit-loop';
import { readdirSync, readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { itemCard, place, withFallbacks } from '../../src/sim/cards/hand';
import { REVEAL_SCHEDULE, RELIC_IDS, WEAPON_IDS } from '../../src/sim/cards/pool';
import { cardTold } from '../../src/sim/cards/told';
import type { HandCard, State } from '../../src/sim/contract/types';
import { bindGeneratedFace, captureHandFaces } from '../../src/ui/binders/g2/hand-face';
import { widths } from '../../src/ui/own-words';
import { bindGeneratedLesson } from '../../src/ui/binders/g2/hand-lesson';
import { handCards, handParts } from '../../src/ui/binders/hand-parts';
import { bodyLines, partnerItems, relicTags } from '../../src/ui/card-lines';
import { compose } from '../../src/ui/compose';
import { freshRunUi } from '../../src/ui/flow';
import { HAND_DEPTHS } from '../../src/ui/hand-moment';
import { itemAddress, itemOf } from '../../src/ui/item-art';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import type { RunUiFacts } from '../../src/ui/run-moments';
import { layoutWindow, referenceSize, referenceWindow } from '../../src/ui/window-rule';
import { hasWords, nameOf, words } from '../../src/ui/words';
import { makeCore, stepTo } from '../app/helpers';

const folder = 'src/ui/laid/level_up/';
const files = readdirSync(folder).sort().map(n => ({
  n, file: JSON.parse(readFileSync(folder + n, 'utf8')) as LayoutFile,
}));
const standard = files.find(f => f.n === 'hand_standard_sideways_phone.json')!.file;
const family = 'sideways_phone';
const { width, height, pxPerPt } = referenceSize(family);
const lay = layoutWindow(referenceWindow(family, { width: width * pxPerPt, height: height * pxPerPt }));
const core = makeCore();
core.act('menu.title.ride');
stepTo(core, 'level_up');
const open = structuredClone(core.state()!);
function hand(s: State) {
  const h = s.run.overlay;
  if (h?.kind !== 'hand') throw new Error('Expected a real hand');
  return h;
}

// Additional adversarial builds, using the stock item, rank and fallback makers.
function build(...owned: [string, number][]) {
  const s = structuredClone(open);
  s.build.weapons = [];
  s.build.relics = [];
  s.build.mutation = {};
  s.meta.start.loan = null;
  for (const [id, rank] of owned) for (let n = 0; n < rank; n++) place(s, id);
  return s;
}
function deal(s: State, ids: string[], held = -1) {
  hand(s).cards = withFallbacks(ids.map((id, i) => itemCard(s, id, i === held, false)));
  return s;
}
const whet = 'relic_whetstone';
const sword = 'greatsword';
const loan = REVEAL_SCHEDULE[0]!.weapon;
const rankUp = () => deal(build([sword, 2], [whet, 1]), [whet, sword, 'frost_horn']);
const ready = () => deal(build([sword, 5]), [whet, 'knight_lance', 'frost_horn'], 0);

type Before = ReturnType<typeof captureHandFaces>;
function read(s: State, file = standard, ui: RunUiFacts = freshRunUi(), before?: Before) {
  const saved = JSON.stringify([file, s, ui, before]);
  const elements = structuredClone(file.elements);
  bindGeneratedLesson(elements, file, s, ui);
  const original = JSON.stringify(elements);
  const faces = bindGeneratedFace(elements, file, s, ui, before);
  expect(JSON.stringify([file, s, ui, before])).toEqual(saved);
  expect(JSON.stringify(elements)).toEqual(original); // detached until the layout decision
  const rows = handCards(elements);
  expect(faces).toHaveLength(rows.length);
  faces.forEach((face, i) => expect(face.row).toBe(rows[i]));
  return faces;
}
type Face = ReturnType<typeof read>[number];
const picture = (el: LayoutElement) => itemOf(el.picture!);
const badge = (suffix: string) => 'run.card.badge_' + suffix;
const keys = (face: Face) => face.tags.map(e => e.text_key);
const effect = (s: State, c: HandCard) => c.kind === 'relic' && !c.isNew
  ? relicTags(c.item!, c.rank)[0]! : bodyLines(c.kind, c.item, c.rank, s.meta.level.land)[0]!;
const mount = (f: Face) => f.mount && [f.mount.stage, f.mount.name.text_key, f.mount.benefit.text_key,
  f.mount.gains.text_key, f.mount.gains.vars?.stage];
function expectedMount(s: State, c: HandCard) {
  const m = cardTold(s, c).mount;
  if (!m) return null;
  const key = 'card.mutation.' + m.id;
  expect(hasWords(key + '.name') && hasWords(key + '.line')).toBe(true);
  return [m.stage, key + '.name', key + '.line', 'run.card.mutation_line', words(key + '.name')];
}

it('uses genuine offers, two different mutation stages and both routes to readiness', () => {
  expect(hand(open).cards).toHaveLength(3);
  expect(files).toHaveLength(24);
  const a = rankUp();
  expect(cardTold(a, hand(a).cards[1]).mount?.stage).toBe(2);
  const b = deal(build(), ['frost_horn']);
  expect(cardTold(b, hand(b).cards[0]).mount?.stage).toBe(1);
  const c = ready(), d = deal(build([sword, 4], [whet, 1]), [sword]);
  for (const s of [c, d]) expect(cardTold(s, hand(s).cards[0]).ready).toBe(true);
  expect(partnerItems('relic', whet)).toEqual([sword, 'spiked_flail']);
});

it('composes the opening deal, not the sample, in existing picture and word hosts', () => {
  const faces = read(open);
  // No new room: ask the stock composer for just these three parts per row.
  const rows = faces.map(f => ({ ...f.row, children: [f.art, f.title, f.effect] }));
  const page = compose({ ...standard, elements: handParts(rows, null) }, lay, { overScene: true, deviceScale: pxPerPt, words, nameOf });
  expect(page.controls.map(c => c.id)).toEqual(['card:0', 'card:1', 'card:2']);
  const facts = page.items.flatMap(i => i.kind === 'text' ? [i.text] : i.art ? [i.art.address] : []);
  expect(facts, 'opening deal').toEqual(hand(open).cards.flatMap(c => {
    const line = effect(open, c);
    return [itemAddress(c.item!), nameOf(c.item!), words(line.key, line.vars)];
  }));
});

it('binds ordered partners, keyed EVO and the exact mount name and benefit before picking', () => {
  const s = rankUp();
  const actual = read(s).map(f => [f.partners.map(picture), f.evo?.text_key, mount(f)]);
  expect(actual, 'partners and mutation').toEqual(hand(s).cards.map(c => [
    partnerItems(c.kind, c.item), 'run.card.partner_evo', expectedMount(s, c),
  ]));
});

it('distinguishes held, loan, carried loan, new, mutation and readiness on either kind', () => {
  const found = deal(build(), [loan, whet, sword]);
  found.meta.start.loan = loan;
  const carried = deal(build([loan, 1]), [loan, whet, sword]);
  carried.meta.start.loan = loan;
  const last = deal(build([sword, 4], [whet, 1]), [sword, whet, 'frost_horn']);
  const held = deal(build(), [whet, sword, loan], 0);
  const already = deal(build([sword, 5], [whet, 1]), [whet, loan, 'knight_lance']);
  const cases = [found, carried, held, last, ready(), already, deal(build(), [whet, sword, loan]),
    deal(build(), [sword, whet, loan], 0), deal(build([sword, 5]), [whet, loan, 'frost_horn'])];
  expect(cases.map(s => keys(read(s)[0])), 'state tags').toEqual([
    ['found', 'mutation'], [], ['held'], ['evolve_ready'], ['evolve_ready', 'held'], [], ['new'],
    ['mutation', 'held'], ['new', 'evolve_ready'],
  ].map(group => group.map(badge)));
});

it('marks exactly the added rank distinctly, with the motion role only on that pip', () => {
  const results = [1, 2, 3, 4, 5].map(rank => {
    const s = deal(build([sword, rank - 1]), [sword, whet, 'frost_horn']);
    return read(s)[0].pips.map(p => [p.part, p.state, p.depth, p.at_depth]);
  });
  expect(results, 'newest rank').toEqual([1, 2, 3, 4, 5].map(rank => [1, 2, 3, 4, 5].map(i =>
    i === rank ? ['pips', 'star filled', HAND_DEPTHS.pip, HAND_DEPTHS.behindPip]
      : ['pips', i < rank ? 'diamond filled' : 'diamond empty', undefined, undefined])));
});

it('keeps all 30 item descriptions and 120 upgrade first lines including relic stat fills', () => {
  const wrong: string[] = [];
  for (const id of [...WEAPON_IDS, ...RELIC_IDS]) for (let rank = 1; rank <= 5; rank++) {
    const s = deal(build([id, rank - 1]), [id]);
    const line = effect(s, hand(s).cards[0]);
    const file = files.find(f => f.n === 'hand_short_one_item_heal_gold_sideways_phone.json')!.file;
    const { effect: e } = read(s, file)[0];
    if (e.text_key !== line.key || e.text !== undefined || words(e.text_key, e.vars) !== words(line.key, line.vars)) {
      wrong.push(id + ':' + rank);
    }
  }
  expect([wrong.length, wrong.slice(0, 3)], 'item effects').toEqual([0, []]);
});

it('uses the right kind and supply facts in all 24 files including lessons and two-card hands', () => {
  let slots = 0;
  const wrong: string[] = [];
  for (const { n, file } of files) {
    const count = n.includes('fallback_only') ? 0 : n.includes('one_item') ? 1 : n.includes('two_items') ? 2 : 3;
    const s = deal(build(), [whet, 'frost_horn', sword].slice(0, count), n.includes('held_card') ? 0 : -1);
    s.meta.level.land = 7;
    const ui: RunUiFacts = { ...freshRunUi(), lesson: { device: 'touch', paletteDefault: true }, lessonsSeen: [] };
    if (n.includes('pick_')) ui.handMode = n.includes('banish') ? 'banish' : 'hold';
    const faces = read(s, file, ui);
    expect(faces).toHaveLength(hand(s).cards.length);
    for (const [i, c] of hand(s).cards.entries()) {
      slots++;
      const f = faces[i];
      if (c.item !== null) {
        if (f.kind.text_key !== badge(c.kind) || f.title.name_id !== c.item || f.title.text !== undefined ||
          f.title.text_key !== undefined || picture(f.art) !== c.item) wrong.push(n + ':item');
      } else {
        const line = effect(s, c);
        if (f.kind.text_key !== 'run.card.fallback_badge' || f.title.text_key !== 'run.card.fallback_' + c.kind + '_name'
          || f.title.name_id !== undefined || f.title.text !== undefined || f.pips.length || f.partners.length || f.evo || f.tags.length
          || f.mount || picture(f.art) !== 'pickup_' + c.kind || f.effect.text_key !== line.key ||
          words(line.key, f.effect.vars) !== words(line.key, line.vars)) wrong.push(n + ':' + c.kind);
      }
    }
  }
  // A three-place prompt can have supplies in places the sample gives to items.
  const prompt = files.find(f => f.n === 'hand_pick_hold_sideways_phone.json')!.file;
  const short = deal(build(), [whet]);
  const supplies = read(short, prompt, { ...freshRunUi(), handMode: 'hold' }).slice(1);
  expect([slots, wrong.length, wrong.slice(0, 3), supplies.map(f => [picture(f.art), f.pips.length, f.partners.length])],
    'item and supply hosts').toEqual([69, 0, [], [['pickup_heal', 0, 0], ['pickup_gold', 0, 0]]]);
});

it('keeps pre-pick facts after the build changes and switches at the exact swap midpoint', () => {
  const s = rankUp();
  const previous = structuredClone(hand(s).cards);
  const expected = expectedMount(s, previous[1]);
  const prior = captureHandFaces(s);
  expect(Object.isFrozen(prior[1].mount?.benefit.vars)).toBe(true);
  place(s, sword);
  expect(cardTold(s, previous[1]).mount).toBeNull();
  deal(s, ['frost_horn', whet, sword]);
  const actual = [null, 0.25, 0.5, 0.75].map(swap => {
    const ui: RunUiFacts = { ...freshRunUi(), handMoment: {
      name: swap === null ? 'choice' : 'swap', before: previous, by: 'pick', chosen: 1, step: 1, steps: 4,
      stage: { words: { light: 1, scale: 1, fall: 1 }, centre: 1 },
      parts: { cards: previous.map(() => ({ light: 1, rise: 1, pulse: null, fall: 0 })),
        field: 1, ring: null, xpPulse: null, sparks: null, rays: null, roll: 1,
        tools: 1, flight: null, slotLit: false, swap },
    } };
    if (swap === null) {
      expect(bindGeneratedFace(structuredClone(standard.elements), standard, s, ui)).toEqual([]);
      expect(bindGeneratedFace(structuredClone(standard.elements), standard, s, ui, captureHandFaces(s))).toEqual([]);
    }
    const f = read(s, standard, ui, prior)[1];
    return [picture(f.art), mount(f)];
  });
  expect(actual, 'before and after').toEqual([[sword, expected], [sword, expected], [whet, null], [whet, null]]);
});

it('reports unmet face room separately from complete inspect and partner facts', async () => {
  await widths();
  const variants = files.filter(f => f.n.startsWith('hand_standard_sideways_phone'));
  expect(variants).toHaveLength(3);
  for (const { file } of variants) {
    const s = rankUp();
    const [relic, weapon] = read(s, file);
    expect(relic.facts.partners).toEqual([sword, 'spiked_flail']);
    expect(relic.partner?.text_key).toBe('run.card.partner_evolves_two');
    expect(relic.facts.body).toEqual(bodyLines('relic', whet, 2, s.meta.level.land));
    expect(weapon.facts.rankWord?.vars).toEqual({ from: 2, to: 3 });
    expect(weapon.facts.element?.key).toMatch(/^card\.element\./);
    expect(weapon.mount?.stageWord).toMatchObject({ text_key: 'card.mutation.stage', vars: { n: 2 } });
    expect(weapon.mount?.gains.box).toBeUndefined();
    expect(weapon.demand.status).toBe('overflow');
    expect(weapon.demand.deficit).toBeGreaterThan(0);
    expect(weapon.demand.required).toBeCloseTo(weapon.demand.original!.height +
      weapon.demand.gains!.height + weapon.demand.benefit!.height);
    expect(weapon.demand.deficit).toBeCloseTo(weapon.demand.required! - weapon.demand.available);
    expect(weapon.effect.size).toBe(13);
    expect(weapon.effect.box).not.toBe(weapon.row.children!.find(k => k.name.endsWith(' line'))!.box);
    const originals: number[] = [], withMount: number[] = [];
    for (const id of [...WEAPON_IDS, ...RELIC_IDS]) {
      const [first] = read(deal(build(), [id]), file);
      originals.push(first.demand.original!.height);
      if (first.mount) withMount.push(first.demand.deficit!);
    }
    for (const id of WEAPON_IDS) {
      const [third] = read(deal(build([id, 2]), [id]), file);
      expect(third.mount?.stage).toBe(2);
      withMount.push(third.demand.deficit!);
    }
    expect(originals).toHaveLength(30);
    expect(withMount).toHaveLength(36);
    expect(withMount.every(n => n > 0)).toBe(true);
    const index = [1, 1.25, 1.5].indexOf(file.text_scale);
    expect(originals.filter(n => n > weapon.demand.available)).toHaveLength([3, 18, 23][index]);
    expect(Math.max(...originals)).toBe([44.9, 56.1, 89.7][index]);
    // The keyed gain and benefit are separate blocks; rounding each up to
    // the generator's grain costs at most one extra tenth over shared rounding.
    const least = [65.6, 97.8, 139.7][index];
    expect(Math.max(...withMount)).toBeGreaterThanOrEqual(least);
    expect(Math.max(...withMount)).toBeLessThanOrEqual((least * 10 + 1) / 10);
  }
});
