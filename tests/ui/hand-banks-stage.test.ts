// Diagnostic only, on the shipped carried route. Live presses, stock seeded
// deals on an opening state, and constructed legal-pick builds are separate.
import './fit/limit-loop';
import { beforeAll, expect, it } from 'vitest';
import { layoutFile, makeCore, SEED, toHand } from '../app/helpers';
import { Stream } from '../../src/core/rng';
import { settingNumber, settingNumbers } from '../../src/data/index';
import { dealHand, itemCard, legalPicks, place, withFallbacks } from '../../src/sim/cards/hand';
import { partnerRelic, RELIC_IDS, WEAPON_IDS } from '../../src/sim/cards/pool';
import { cardTold } from '../../src/sim/cards/told';
import { planDrawName } from '../../src/sim/contract/streams';
import type { State, HandCard } from '../../src/sim/contract/types';
import { factsOf } from '../../src/sim/weapons/recipes';
import { PANE } from '../../src/ui/binders/hand-detail';
import { CARD_TOOLS, FIRST_CARD } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { bodyLines, partnerLine } from '../../src/ui/card-lines';
import { compose } from '../../src/ui/compose';
import { formMoment, runScreen } from '../../src/ui/flow';
import type { LayoutElement as E, LayoutFile } from '../../src/ui/layouts';
import { needOf, widths, widestPiece } from '../../src/ui/own-words';
import type { RunUiFacts } from '../../src/ui/run-moments';
import { blockRect, type Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';

beforeAll(async () => { await widths(); });
type Core = ReturnType<typeof makeCore>;
const hand = (s: State) => {
  const h = s.run.overlay;
  if (h?.kind !== 'hand') throw new Error('Expected an open hand');
  return h;
};
function opening(window: string, scale: number, seed: number) {
  const c = makeCore(window, seed);
  c.setTextSize(scale * 100);
  toHand(c);
  const s = c.state()!;
  expect(hand(s).handNo).toBe(1);
  expect(hand(s).cards).toHaveLength(3);
  expect(c.screen().moment).toBe('hand_standard');
  const f = layoutFile('level_up', 'hand_standard', c.layout().family, scale);
  return { c, s, f };
}
const shown = (e: E) => !e.hidden && e.opacity !== 0 && !!e.box;
function box(e: E, x = 0, y = 0): Rect {
  const b = e.box!;
  return { x: b[0]! + x, y: b[1]! + y, width: b[2]!, height: b[3]! };
}
const right = (r: Rect) => r.x + r.width;
const foot = (r: Rect) => r.y + r.height;
const eps = 0.001;
const inside = (a: Rect, b: Rect) => a.x <= b.x + eps && a.y <= b.y + eps && right(a) + eps >= right(b) && foot(a) + eps >= foot(b);
const meets = (a: Rect, b: Rect) => a.x + eps < right(b) && b.x + eps < right(a) && a.y + eps < foot(b) && b.y + eps < foot(a);
function pieces(el: E, x = 0, y = 0): Rect[] {
  const b = box(el, x, y);
  return [b, ...(el.children ?? []).filter(shown).flatMap(k => pieces(k, b.x, b.y))];
}
function owed(s: State, card: HandCard) {
  const { kind, item, rank } = card;
  const lines = [item === null ? words('run.card.fallback_' + kind + '_name') : nameOf(item)];
  if (item !== null) lines.push(card.isNew ? words('run.card.rank_new') : words('run.card.rank_change', { from: rank - 1, to: rank }));
  if (kind === 'weapon') lines.push(words('card.element.' + factsOf(item!)!.element.toLowerCase()));
  for (const l of bodyLines(kind, item, rank, s.meta.level.land)) lines.push(words(l.key, l.vars));
  const { mount } = cardTold(s, card);
  if (mount) lines.push(words('card.mutation.stage', { n: mount.stage }),
    words('card.mutation.' + mount.id + '.name'), words('card.mutation.' + mount.id + '.line'));
  const partner = partnerLine(kind, item);
  if (partner) lines.push(words(partner.key, partner.vars));
  return lines;
}
const sheetOf = (f: LayoutFile) => f.elements.find(e => shown(e) && e.name.startsWith('detail card '));
const render = (c: Core, file: LayoutFile) => compose(file, c.layout(), {
  overScene: true, deviceScale: c.window().deviceScale, nameOf, words,
});
const txt = (e: E) => e.text_key ? words(e.text_key, e.vars) : e.name_id ? nameOf(e.name_id) : e.text ?? '';
type Lane = 'live' | 'draw' | 'weapons' | 'relics' | 'special';
function sweep(window: string, scale: number, lane: Lane) {
  const base = opening(window, scale, SEED);
  const saved = JSON.stringify([base.s, base.f]);
  const counts: Record<string, number> = {};
  const errors: Record<string, number> = {};
  const first: Record<string, unknown> = {};
  const losses: string[] = [];
  const inc = (name: string) => { counts[name] = (counts[name] ?? 0) + 1; };
  function inspect(c: Core, s: State, file: LayoutFile, facts: RunUiFacts, i: number, source: string) {
    const h = hand(s), card = h.cards[i]!;
    const state = JSON.stringify([h, s.build]);
    const result = bound('level_up', file, s, facts, true);
    if (state !== JSON.stringify([hand(s), s.build])) throw new Error('Binding mutated a hand or build');
    const sheet = sheetOf(result);
    const list = result.elements.filter(shown);
    const rows = list.filter(e => e.role === 'row' && e.name.startsWith('card ') && e.name !== PANE);
    const row = rows[i];
    if (!row || row.name !== 'card ' + (card.item ?? card.kind)) throw new Error('No matching dealt row: ' + JSON.stringify([i, card, rows.map(e => e.name)]));
    const lessons = list.filter(e => e.part === 'plate.lesson');
    const tools = list.filter(e => e.kind === 'tool');
    const expected = owed(s, card);
    const told = cardTold(s, card);
    inc('checked'); inc('at' + i); inc(card.kind); inc('rank' + card.rank);
    if (told.mount) inc('mutation' + told.mount.stage);
    if (told.ready) inc('ready');
    if (card.held) inc('held');
    if (lessons.length) inc('lesson');
    const issue = (key: string, detail: unknown) => {
      errors[key] = (errors[key] ?? 0) + 1;
      if (!(key in first)) first[key] = { source, i, card, detail, sheet: sheet?.box };
    };
    if (!sheet) {
      const key = 'lost';
      issue(key, { expected, told, cards: h.cards.map(k => k.item ?? k.kind), rows: rows.map(e => [e.box, Math.min(...pieces(e).map(b => b.y))]),
        tools: tools.map(e => e.box), lessons: lessons.map(e => e.box), page: list.find(e => e.name === 'dim layer')?.box,
        title: list.filter(e => e.name.startsWith('title banner ')).map(e => e.box),
        templates: row.children?.filter(k => / (name|rank words|description|stat \d+)$/.test(k.name)).map(k => [k.name, k.box, k.size]) });
      losses.push([source, i, card.item ?? card.kind, card.rank].join(':'));
      return false;
    }
    inc('present');
    const area = box(sheet);
    const page = list.find(e => e.name === 'dim layer')!;
    if (!inside(box(page), area)) issue('offPage', page.box);
    if (!pieces(row).every(b => inside(area, b))) issue('ownRow', row.box);
    if (area.width > box(row).width + eps) inc('wider');
    for (const e of list) {
      const group = pieces(e);
      if (!group.some(r => meets(area, r))) continue;
      if (lessons.includes(e) || e.name.startsWith('title banner ') || e.text_key === 'run.card.title') issue('protected', [e.name, e.box]);
      if (tools.includes(e) || rows.includes(e) || e.name === PANE || e.name.startsWith('build strip')) {
        if (!group.every(b => inside(area, b))) issue(e.kind === 'tool' ? 'toolCut' : 'groupCut', [e.name, group]);
        else if (tools.includes(e)) inc('wholeTool');
      }
    }
    const all = (sheet.children ?? []).filter(shown);
    const lines = all.map(txt).filter(Boolean);
    if (JSON.stringify(lines) !== JSON.stringify(expected)) issue('words', { lines, expected });
    for (const [j, el] of all.entries()) {
      const r = box(el, area.x, area.y);
      if (!inside(area, r)) issue('clip', [el.name, r]);
      if (all.slice(0, j).some(k => meets(r, box(k, area.x, area.y)))) issue('stack', el.name);
      if (txt(el)) {
        const need = needOf(el, file);
        if (need && (need.height > r.height + eps || need.lines > (el.lines ?? 1))) issue('demand', [el.name, r, need]);
        const widest = widestPiece(el, file);
        if (widest !== null && widest > r.width + 0.02) issue('width', [el.name, r, widest]);
      }
    }
    // Compose the laid sheet alone as well: a duplicate on a card underneath
    // must not discharge any of the sheet's words.
    const isolated = render(c, { ...result, elements: [sheet] });
    const painted = isolated.items.flatMap(k => k.kind === 'text' && k.alpha > 0 && k.color.alpha > 0 ? [k] : []);
    const got = painted.map(k => k.text);
    if (JSON.stringify(got) !== JSON.stringify(expected)) issue('composedWords', { got, expected });
    const placed = blockRect(c.layout(), area);
    for (const k of painted) {
      if (!inside(placed, k.rect)) issue('paintClip', [k.text, k.rect]);
      if (k.clip && !inside(k.clip, k.rect)) issue('mask', [k.text, k.clip, k.rect]);
      if (k.told && k.told.join('').replace(/\s/g, '') !== k.text.replace(/\s/g, '')) issue('shortened', [k.text, k.told]);
      if ((k.fit ?? 1) < 1 - eps) inc('fittedText');
    }
    if (source.startsWith('core')) {
      const full = render(c, result);
      for (const el of lessons) {
        const b = blockRect(c.layout(), box(el));
        if (meets(b, placed)) issue('paintLesson', b);
      }
      for (const k of painted) {
        if (!full.items.some(it => it.kind === 'text' && it.alpha > 0 && it.text === k.text && inside(it.rect, k.rect) && inside(k.rect, it.rect))) issue('notOnPage', k.text);
      }
    }
    return true;
  }
  function live(seed: number) {
    const { c, f, s } = seed === SEED ? base : opening(window, scale, seed);
    const snapshot = JSON.stringify([s, f]);
    const rest = bound('level_up', f, s, c.ui(), true);
    expect(sheetOf(rest)).toBeUndefined();
    const controls = render(c, rest).controls;
    const duration = settingNumber('level_up_long_press_s');
    for (const [i] of hand(s).cards.entries()) {
      const button = controls.find(k => k.id === 'card:' + i && k.name !== PANE);
      if (!button || !button.enabled) throw new Error('Missing enabled card ' + i + ' ' + JSON.stringify(controls.map(k => [k.id, k.name, k.enabled])));
      expect(c.handRest(button)).toBe(true);
      c.handRested(duration / 2);
      expect(c.ui().handDetail ?? null).toBeNull();
      c.handRested(duration);
      expect(c.ui().handDetail).toEqual({ card: i });
      inspect(c, s, f, c.ui(), i, 'core:' + seed);
      expect(c.handLift()).toBe('read');
      expect(c.ui().handDetail ?? null).toBeNull();
      expect(sheetOf(bound('level_up', f, s, c.ui(), true))).toBeUndefined();
    }
    const pane = controls.find(k => k.name === PANE && k.enabled && k.id.startsWith('card:'));
    if (pane) {
      expect(c.handRest(pane)).toBe(true);
      c.handRested(duration);
      expect(c.ui().handDetail ?? null).toBeNull();
      expect(c.handLift()).toBe('read');
      inc('barePane');
    }
    expect(JSON.stringify([s, f]) === snapshot).toBe(true);
  }
  function project(s: State, i: number, source: string, lessons: boolean) {
    const ui: RunUiFacts = { ...base.c.ui(), handFocus: null, handDetail: { card: i } };
    if (!lessons) ui.lessonsSeen = [...(ui.lessonsSeen ?? []), FIRST_CARD, CARD_TOOLS];
    // Follow the projected hand through the same moment and file selection as
    // the page. Never borrow the opening frame for a held or bare supply deal.
    const screen = runScreen(s, ui);
    const expected = source.startsWith('held:') ? 'hand_held_card'
      : source.startsWith('supplies:') && source.endsWith(':0') ? 'hand_fallback_only' : 'hand_standard';
    expect(screen.id).toBe('level_up');
    expect(screen.moment).toBe(expected);
    const family = base.c.layout().family;
    const moment = formMoment(screen.id, screen.moment ?? screen.id, family, scale * 100);
    expect(moment).toBe(expected);
    const file = moment === 'hand_standard' ? base.f : layoutFile(screen.id, moment, family, scale);
    expect([file.screen_id, file.shape, file.text_scale]).toEqual([screen.id, family, scale]);
    inc(moment);
    return inspect(base.c, s, file, ui, i, source);
  }
  function deal(s: State, seed: number) {
    const h = hand(s);
    const d = dealHand(s, new Stream(seed, planDrawName('levelUp', h.handNo, 0)), h.handNo);
    const legal = legalPicks(s);
    if (d.items.some(item => !legal.includes(item))) throw new Error('Illegal draw');
    h.cards = withFallbacks(d.items.map((id, i) => itemCard(s, id, id === d.arrived, d.guaranteed[i] === true)));
    h.landedAt = d.arrived === null ? null : h.cards.findIndex(k => k.held);
    if (d.arrived !== null) s.xp.held = null;
  }
  function build() {
    const s = structuredClone(base.s);
    s.meta.start.loan = null;
    s.meta.start.poolUnlocks = [...WEAPON_IDS];
    s.build.weapons = []; s.build.relics = []; s.build.mutation = {};
    s.build.closed = []; s.build.banished = [];
    hand(s).handNo = 8;
    return s;
  }
  const cap = settingNumber('rank_cap');
  if (lane === 'live') live(SEED);
  if (lane === 'draw') {
    const same = structuredClone(base.s);
    deal(same, same.meta.seed);
    expect(hand(same).cards).toEqual(hand(base.s).cards);
    let witness = false;
    for (let seed = 1; seed <= 32; seed++) {
      const s = structuredClone(base.s);
      deal(s, seed);
      for (const [i] of hand(s).cards.entries()) {
        if (!project(s, i, 'draw:' + seed, true) && !witness) {
          witness = true;
          live(seed);
        }
      }
    }
  }
  if (lane === 'weapons' || lane === 'relics') {
    // A stock legal item projection in every slot, not a claim that this exact
    // ordering was RNG-dealt or that every build has been reached in play.
    for (const id of lane === 'weapons' ? WEAPON_IDS : RELIC_IDS) {
      const s = build();
      for (let rank = 1; rank <= cap; rank++) {
        const pool = legalPicks(s);
        if (!pool.includes(id)) throw new Error('Projection not legal: ' + id);
        for (let i = 0; i < 3; i++) {
          const ids = pool.filter(k => k !== id).slice(0, 2);
          ids.splice(i, 0, id);
          hand(s).cards = ids.map(k => itemCard(s, k, false, false));
          if (hand(s).cards[i]!.rank !== rank) throw new Error('Unexpected rank');
          project(s, i, 'build:' + id + ':' + rank, false);
        }
        place(s, id);
      }
    }
  }
  if (lane === 'special') {
    for (const id of WEAPON_IDS) {
      for (const ready of [true, false]) {
        const s = build();
        const partner = partnerRelic(id);
        for (let r = 0; r < cap - (ready ? 0 : 1); r++) place(s, id);
        if (!ready) place(s, partner);
        s.xp.held = ready ? partner : id;
        deal(s, SEED);
        expect(hand(s).cards[0]!.held).toBe(true);
        for (const [i] of hand(s).cards.entries()) project(s, i, 'held:' + id + ':' + ready, false);
      }
    }
    for (const land of [1, 2, 3]) for (const remaining of [0, 1]) {
      const s = build();
      s.meta.level.land = land;
      const slots = settingNumbers('slot_counts');
      for (const [kind, ids] of [WEAPON_IDS, RELIC_IDS].entries()) {
        for (const [j, id] of ids.slice(0, slots[kind]!).entries()) {
          for (let n = 0; n < cap - (kind === 1 && j === 0 ? remaining : 0); n++) place(s, id);
        }
      }
      expect(legalPicks(s)).toHaveLength(remaining);
      deal(s, SEED);
      expect(hand(s).cards.map(k => k.kind).slice(-2)).toEqual(['heal', 'gold']);
      for (const [i] of hand(s).cards.entries()) project(s, i, 'supplies:' + land + ':' + remaining, false);
    }
  }
  expect(JSON.stringify([base.s, base.f]) === saved).toBe(true);
  console.log('BANKS ' + JSON.stringify({ window, scale, lane, seed: SEED, counts, errors, first, losses }));
  expect(counts.checked).toBeGreaterThan(0);
  expect(errors, 'Lost or incomplete held detail: ' + lane + ' ' + window + ' ' + scale).toEqual({});
}

it('reads all actual opening holds on the computer at 100 percent', () => { sweep('wide', 1, 'live'); });
it('reads all actual opening holds on the computer at 125 percent', () => { sweep('wide', 1.25, 'live'); });
it('reads all actual opening holds on the computer at 150 percent', () => { sweep('wide', 1.5, 'live'); });
it('reads all actual opening holds on the tablet at 100 percent', () => { sweep('ipad', 1, 'live'); });
it('reads all actual opening holds on the tablet at 125 percent', () => { sweep('ipad', 1.25, 'live'); });
it('reads all actual opening holds on the tablet at 150 percent', () => { sweep('ipad', 1.5, 'live'); });
it('reads all actual opening holds on the upright phone at 100 percent', () => { sweep('phoneUpright', 1, 'live'); });
it('reads all actual opening holds on the upright phone at 125 percent', () => { sweep('phoneUpright', 1.25, 'live'); });
it('reads all actual opening holds on the upright phone at 150 percent', () => { sweep('phoneUpright', 1.5, 'live'); });
it('reads all actual opening holds on the sideways phone at 100 percent', () => { sweep('phoneSideways', 1, 'live'); });
it('reads all actual opening holds on the sideways phone at 125 percent', () => { sweep('phoneSideways', 1.25, 'live'); });
it('reads all actual opening holds on the sideways phone at 150 percent', () => { sweep('phoneSideways', 1.5, 'live'); });
it('retains the seeded legal deals on the computer at 100 percent', () => { sweep('wide', 1, 'draw'); });
it('retains the seeded legal deals on the computer at 125 percent', () => { sweep('wide', 1.25, 'draw'); });
it('retains the seeded legal deals on the computer at 150 percent', () => { sweep('wide', 1.5, 'draw'); });
it('retains the seeded legal deals on the tablet at 100 percent', () => { sweep('ipad', 1, 'draw'); });
it('retains the seeded legal deals on the tablet at 125 percent', () => { sweep('ipad', 1.25, 'draw'); });
it('retains the seeded legal deals on the tablet at 150 percent', () => { sweep('ipad', 1.5, 'draw'); });
it('retains the seeded legal deals on the upright phone at 100 percent', () => { sweep('phoneUpright', 1, 'draw'); });
it('retains the seeded legal deals on the upright phone at 125 percent', () => { sweep('phoneUpright', 1.25, 'draw'); });
it('retains the seeded legal deals on the upright phone at 150 percent', () => { sweep('phoneUpright', 1.5, 'draw'); });
it('retains the seeded legal deals on the sideways phone at 100 percent', () => { sweep('phoneSideways', 1, 'draw'); });
it('retains the seeded legal deals on the sideways phone at 125 percent', () => { sweep('phoneSideways', 1.25, 'draw'); });
it('retains the seeded legal deals on the sideways phone at 150 percent', () => { sweep('phoneSideways', 1.5, 'draw'); });
it('reads each projected legal weapon rank on the computer at 100 percent', () => { sweep('wide', 1, 'weapons'); });
it('reads each projected legal weapon rank on the computer at 125 percent', () => { sweep('wide', 1.25, 'weapons'); });
it('reads each projected legal weapon rank on the computer at 150 percent', () => { sweep('wide', 1.5, 'weapons'); });
it('reads each projected legal weapon rank on the tablet at 100 percent', () => { sweep('ipad', 1, 'weapons'); });
it('reads each projected legal weapon rank on the tablet at 125 percent', () => { sweep('ipad', 1.25, 'weapons'); });
it('reads each projected legal weapon rank on the tablet at 150 percent', () => { sweep('ipad', 1.5, 'weapons'); });
it('reads each projected legal weapon rank on the upright phone at 100 percent', () => { sweep('phoneUpright', 1, 'weapons'); });
it('reads each projected legal weapon rank on the upright phone at 125 percent', () => { sweep('phoneUpright', 1.25, 'weapons'); });
it('reads each projected legal weapon rank on the upright phone at 150 percent', () => { sweep('phoneUpright', 1.5, 'weapons'); });
it('reads each projected legal weapon rank on the sideways phone at 100 percent', () => { sweep('phoneSideways', 1, 'weapons'); });
it('reads each projected legal weapon rank on the sideways phone at 125 percent', () => { sweep('phoneSideways', 1.25, 'weapons'); });
it('reads each projected legal weapon rank on the sideways phone at 150 percent', () => { sweep('phoneSideways', 1.5, 'weapons'); });
it('reads each projected legal relic rank on the computer at 100 percent', () => { sweep('wide', 1, 'relics'); });
it('reads each projected legal relic rank on the computer at 125 percent', () => { sweep('wide', 1.25, 'relics'); });
it('reads each projected legal relic rank on the computer at 150 percent', () => { sweep('wide', 1.5, 'relics'); });
it('reads each projected legal relic rank on the tablet at 100 percent', () => { sweep('ipad', 1, 'relics'); });
it('reads each projected legal relic rank on the tablet at 125 percent', () => { sweep('ipad', 1.25, 'relics'); });
it('reads each projected legal relic rank on the tablet at 150 percent', () => { sweep('ipad', 1.5, 'relics'); });
it('reads each projected legal relic rank on the upright phone at 100 percent', () => { sweep('phoneUpright', 1, 'relics'); });
it('reads each projected legal relic rank on the upright phone at 125 percent', () => { sweep('phoneUpright', 1.25, 'relics'); });
it('reads each projected legal relic rank on the upright phone at 150 percent', () => { sweep('phoneUpright', 1.5, 'relics'); });
it('reads each projected legal relic rank on the sideways phone at 100 percent', () => { sweep('phoneSideways', 1, 'relics'); });
it('reads each projected legal relic rank on the sideways phone at 125 percent', () => { sweep('phoneSideways', 1.25, 'relics'); });
it('reads each projected legal relic rank on the sideways phone at 150 percent', () => { sweep('phoneSideways', 1.5, 'relics'); });
it('reads held and ready deals and supplies on the computer at 100 percent', () => { sweep('wide', 1, 'special'); });
it('reads held and ready deals and supplies on the computer at 125 percent', () => { sweep('wide', 1.25, 'special'); });
it('reads held and ready deals and supplies on the computer at 150 percent', () => { sweep('wide', 1.5, 'special'); });
it('reads held and ready deals and supplies on the tablet at 100 percent', () => { sweep('ipad', 1, 'special'); });
it('reads held and ready deals and supplies on the tablet at 125 percent', () => { sweep('ipad', 1.25, 'special'); });
it('reads held and ready deals and supplies on the tablet at 150 percent', () => { sweep('ipad', 1.5, 'special'); });
it('reads held and ready deals and supplies on the upright phone at 100 percent', () => { sweep('phoneUpright', 1, 'special'); });
it('reads held and ready deals and supplies on the upright phone at 125 percent', () => { sweep('phoneUpright', 1.25, 'special'); });
it('reads held and ready deals and supplies on the upright phone at 150 percent', () => { sweep('phoneUpright', 1.5, 'special'); });
it('reads held and ready deals and supplies on the sideways phone at 100 percent', () => { sweep('phoneSideways', 1, 'special'); });
it('reads held and ready deals and supplies on the sideways phone at 125 percent', () => { sweep('phoneSideways', 1.25, 'special'); });
it('reads held and ready deals and supplies on the sideways phone at 150 percent', () => { sweep('phoneSideways', 1.5, 'special'); });
