// STAND-INS 145–147. Give the rider the prerequisites and drop the elite's chest, but let the
// real weapons and chest modules decide the recipes, order and stage. No fabricated choice overlay.
import '../fit/limit-loop';
import { expect, it } from 'vitest';
import { fusions, settingNumber } from '../../../src/data/index';
import { ALWAYS_OPEN, partnerRelic } from '../../../src/sim/cards/pool';
import { buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import { chestOf } from '../../../src/ui/binders/chest';
import { bind, changeName, changeOf, screens, usesLine } from '../../../src/ui/binders/evolve_fuse_choice';
import type { Composed } from '../../../src/ui/compose';
import { freshRunUi, runScreen } from '../../../src/ui/flow';
import type { LayoutElement } from '../../../src/ui/layouts';
import { PLAIN_RULE, paintMiddle } from '../../../src/ui/plain-rule';
import { RULE_ARM, RULE_STAR } from '../../../src/ui/pointed-rule';
import { words } from '../../../src/ui/words';
import { pointedFaults } from './g3-rules';
import { WINDOWS, boundBy, everyFile, familyOf, fileOf, inWindow, said, showing } from './screens3_helpers';

const screen = screens[0];
const parents = Object.values(fusions).find(f => f.parents.every(id => ALWAYS_OPEN.includes(id)))!.parents;
const cap = settingNumber('rank_cap');
const moments = ['choice_one_evolution', 'choice_one_fusion', 'choice_two_changes', 'choice_many_scrolling'];

function open(moment: string) {
  const modules = buildModules();
  const bases = moment === 'choice_one_evolution' ? parents.slice(0, 1) : parents;
  const partners = moment === 'choice_one_fusion' ? [] : moment === 'choice_many_scrolling' ? parents : parents.slice(0, 1);
  modules.enemies = { ...modules.enemies, init() {}, move(state, ctx) {
    if (state.clock.tick !== 1) return;
    for (const base of bases) {
      const held = state.build.weapons.find(s => s.item === base)?.rank ?? 0;
      for (let rank = held; rank < cap; rank++) ctx.modules.cards.grant(state, ctx, base);
    }
    for (const base of partners) ctx.modules.cards.grant(state, ctx, partnerRelic(base));
    ctx.modules.chests.drop(state, ctx, { ...state.rider.pos }, 'elite');
  } };
  const sim = createSim(firstRideStart(), 1, 'computer', modules);
  sim.step([]);
  const wait = () => {
    const gate = sim.state.run.overlay!.inputFrom;
    while (sim.state.run.gateTick < gate) sim.step([]);
  };
  wait();
  if (chestOf(sim.state)?.stage === 'reveal') { sim.step([{ type: 'skip' }]); wait(); }
  expect(chestOf(sim.state)?.stage).toBe('choice');
  expect(runScreen(sim.state, freshRunUi())).toMatchObject({ id: screen, moment });
  return sim;
}

const bottom = (e: LayoutElement) => e.box![1]! + e.box![3]!;
const right = (e: LayoutElement) => e.box![0]! + e.box![2]!;
const apart = (a: LayoutElement, b: LayoutElement) => bottom(a) <= b.box![1]! || bottom(b) <= a.box![1]! ||
  right(a) <= b.box![0]! || right(b) <= a.box![0]!;
const large = (family: string) => family === 'computer' || family === 'ipad';
const titled = (family: string, moment: string) =>
  family === 'upright_phone' || (family === 'ipad' && moment !== 'choice_one_fusion');

it.each(moments)('%s: the title plate and each live card have exactly their own rules', moment => {
  const sim = open(moment);
  const choices = chestOf(sim.state)!.choices;
  const files = everyFile(screen).filter(f => f.moment === moment);
  expect(files).toHaveLength(12);
  for (const { family, size, file } of files) {
    const at = moment + ' ' + family + size;
    const live = [...showing(boundBy(bind, screen, file, sim.state))];
    const title = live.filter(e => e.name === 'title banner rule');
    expect(title, at).toHaveLength(Number(titled(family, moment)));
    for (const rule of title) {
      const plate = live.find(e => e.name === 'title banner plate')!;
      const word = live.find(e => e.name === 'title banner word')!;
      expect(pointedFaults(rule), at).toEqual([]);
      expect(rule.box![1]!).toBeGreaterThan(word.box![1]! + word.box![3]! / 2);
      expect(bottom(rule)).toBeLessThanOrEqual(bottom(plate));
      expect(rule.box![0]!).toBeGreaterThan(plate.box![0]!);
      expect(rule.box![0]! + rule.box![2]!).toBeLessThan(plate.box![0]! + plate.box![2]!);
    }
    const cards = live.filter(e => e.name.startsWith('card '));
    expect(new Set(cards.map(c => c.control)).size, at).toBe(choices.length);
    let stars = title.length;
    for (const card of cards) {
      const rows = card.children!.filter(e => !e.hidden);
      const row = (name: string) => rows.find(e => e.name === name);
      const name = row('new weapon'), uses = row('what it uses'), effect = row('what it does');
      const closing = row('what it closes or keeps');
      const expected = changeOf(choices[Number(card.control!.split(':')[1])]!)!;
      const content = rows.filter(r => r.picture || r.text || r.text_key || r.name_id);
      if (name) expect(said(name), at).toBe(changeName(expected));
      const under = rows.filter(e => e.name === 'change name divider');
      expect(under, at).toHaveLength(Number(large(family) && !!name));
      for (const rule of under) {
        expect(pointedFaults(rule), at).toEqual([]);
        expect(rule.box![0]! + rule.box![2]! / 2).toBeCloseTo(name!.box![0]! + name!.box![2]! / 2);
        expect(rule.box![1]!).toBeGreaterThan(bottom(name!));
        expect(bottom(rule)).toBeLessThan(uses?.box![1] ?? card.box![3]!);
        for (const el of content) expect(apart(el, rule), at + ': ' + el.name).toBe(true);
        stars++;
      }
      if (!uses) { expect(effect).toBeUndefined(); continue; }
      const cost = usesLine(expected);
      expect(said(uses)).toBe(words(cost.key, cost.vars));
      expect(said(effect!)).toBe(words(`card.${expected.kind === 'evolve' ? 'evolved' : 'fusion'}.${expected.into}.desc`));
      const lines = rows.filter(e => e.part === PLAIN_RULE && e.box![1]! > uses.box![1]!)
        .sort((a, b) => a.box![1]! - b.box![1]!);
      expect(lines, at + ': after uses and effect').toHaveLength(2);
      for (const [index, line] of lines.entries()) {
        const above = bottom(index === 0 ? uses : effect!);
        const below = index === 0 ? effect!.box![1]! : closing?.box![1] ?? card.box![3]!;
        expect(line.box![1]!).toBeGreaterThan(above);
        expect(bottom(line)).toBeLessThan(below);
        expect(line.box![1]! + line.box![3]! * paintMiddle(PLAIN_RULE)).toBeCloseTo((above + below) / 2);
        for (const el of content) expect(apart(el, line), at + ': ' + el.name).toBe(true);
        expect(line.box![2]!).toBeGreaterThan(0);
        expect(line.box![0]!).toBeGreaterThan(0);
        expect(line.box![0]! + line.box![2]!).toBeLessThan(card.box![2]!);
      }
    }
    expect(live.filter(e => e.part === RULE_STAR), at).toHaveLength(stars);
    expect(live.filter(e => e.part === RULE_ARM), at).toHaveLength(2 * stars);
  }
  sim.step([{ type: 'prompt', prompt: 'chestChoice', choice: choices[0]! }]);
  expect(chestOf(sim.state)!.places[0]?.item).toBe(choices[0]);
});

it('the two-choice page submits real plates, arms, stars, rays and new weapon pictures in every window', () => {
  const moment = 'choice_two_changes';
  const { state } = open(moment);
  const choices = chestOf(state)!.choices;
  expect(WINDOWS).toHaveLength(4);
  for (const window of WINDOWS) {
    const family = familyOf(window);
    const page = inWindow(bind, screen, moment, window, state)!;
    const count = (part: string) => page.items.filter(i => i.kind !== 'text' && i.piece?.part === part && i.alpha > 0).length;
    const stars = Number(titled(family, moment)) + (large(family) ? choices.length : 0);
    expect(count(RULE_STAR), window).toBe(stars);
    expect(count(RULE_ARM), window).toBe(2 * stars);
    expect(count(PLAIN_RULE), window).toBe(2 * choices.length);
    for (const choice of choices) {
      const index = page.items.findIndex(i => i.kind !== 'text' && i.art?.address.includes('/' + choice + '.'));
      expect(index, window + ': ' + choice).toBeGreaterThan(0);
      const previous = page.items[index - 1]!;
      expect(previous.kind !== 'text' && previous.wash !== undefined).toBe(true);
    }
  }
});

// LR360 requires a cut card as the scroll affordance. Also exercise the three-recipe
// growth of the two-card template used by change-pointed-rule, not a second live route.
it.each([
  { window: 'wide', moment: 'choice_two_changes', arm: 181.7, exposed: 163.5 },
  { window: 'ipad', moment: 'choice_many_scrolling', arm: 213.4, exposed: 200 },
])('$window $moment: the clipped arm is part of a complete reachable third card', ({ window, moment, arm, exposed }) => {
  const { state } = open('choice_many_scrolling');
  const last = chestOf(state)!.choices[2]!;
  const file = fileOf(screen, moment, familyOf(window));
  const live = [...showing(boundBy(bind, screen, file, state))];
  const card = live.find(el => el.control === 'card:2')!;
  const mark = card.children!.find(el => el.name === 'change name divider')!;
  expect(pointedFaults(mark)).toEqual([]);
  const rest = inWindow(bind, screen, moment, window, state)!;
  const third = (page: Composed) => page.controls.find(c => c.id === 'card:2' && c.enabled)!;
  const marks = (page: Composed) => {
    const box = third(page).drawn;
    return page.items.flatMap(i => i.kind !== 'text' && i.piece?.part.startsWith('divider.') &&
      i.rect.x >= box.x && i.rect.x + i.rect.width <= box.x + box.width &&
      i.rect.y >= box.y && i.rect.y + i.rect.height <= box.y + box.height ? [i] : []);
  };
  const edge = third(rest);
  expect(edge.list).toBeDefined();
  expect(edge.reach).toBeGreaterThan(0);
  const partial = marks(rest).filter(i => i.piece!.part !== PLAIN_RULE);
  expect(partial.map(i => i.piece!.part)).toEqual([RULE_ARM]);
  expect(partial[0]!.rect.width).toBeCloseTo(arm);
  expect(partial[0]!.clip!.width).toBeCloseTo(exposed);
  const scroll = rest.scrolls.find(s => s.name === edge.list)!;
  expect(partial[0]!.rect.x + exposed).toBeCloseTo(scroll.rect.x + scroll.rect.width);
  const moved = inWindow(bind, screen, moment, window, state, { [edge.list!]: edge.reach! })!;
  expect(third(moved).stop).toBeUndefined();
  expect(third(moved).unseen).toBeFalsy();
  const visible = marks(moved);
  expect(visible.filter(i => i.piece!.part === PLAIN_RULE)).toHaveLength(2);
  const parts = visible.filter(i => i.piece!.part !== PLAIN_RULE);
  expect(parts.map(i => i.piece!.part)).toEqual([RULE_ARM, RULE_STAR, RULE_ARM]);
  expect(parts[0]!.rect.width).toBeCloseTo(arm);
  expect(parts[2]!.rect.width).toBeCloseTo(arm);
  for (const item of visible) {
    expect(item.clip?.width ?? item.rect.width).toBeCloseTo(item.rect.width);
    expect(item.clip?.height ?? item.rect.height).toBeCloseTo(item.rect.height);
  }
  const box = third(moved).drawn;
  const text = moved.items.flatMap(i => i.kind === 'text' && i.rect.x >= box.x &&
    i.rect.x + i.rect.width <= box.x + box.width && i.rect.y >= box.y &&
    i.rect.y + i.rect.height <= box.y + box.height ? [i] : []);
  for (const item of text) {
    expect(item.clip?.width ?? item.rect.width).toBeCloseTo(item.rect.width);
    expect(item.clip?.height ?? item.rect.height).toBeCloseTo(item.rect.height);
  }
  const change = changeOf(last)!;
  const cost = usesLine(change);
  const normal = (s: string) => s.replaceAll('\u00a0', ' ');
  expect(text.map(i => normal(i.text))).toEqual(expect.arrayContaining([
    changeName(change), normal(words(cost.key, cost.vars)),
    normal(words(`card.${change.kind === 'evolve' ? 'evolved' : 'fusion'}.${change.into}.desc`)),
  ]));
});
