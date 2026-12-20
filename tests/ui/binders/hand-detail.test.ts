// The detail on demand of the Level Up hand, its drawing (kit/addenda/037, rule 4: "Everything else a card says
// today stands on demand and nowhere else: `New` or `Rank {from} to {to}`, every stat line, the element, the
// mount's line, the evolve line, a tool's dimmed reason. On demand is: [...] the sheet over the card, wherever a
// finger rests on a card for `level_up_long_press_s`, on every shape"; the lead's order of Dec 6, 2026,
// 12:16 PM MT: "the sheet drawn from the fact ui.handDetail (the index of the card or the tool, or null), in
// your binder"; his ruling of 12:19 PM MT: "on the detail on demand of a card whose pick would bring a new
// stage it is drawn whole (the stage word above the name, the name, the one line of that stage)";
// game-plan/GAME-PLAN-text.md l.981, "never a health number (LR56). The stage word sits above the name").
import '../fit/limit-loop';
import { beforeAll, describe, expect, it } from 'vitest';
import { toolTold } from '../../../src/sim/cards/told';
import type { CardTold, ToolTold, ToolWord } from '../../../src/sim/cards/told';
import type { HandCard, HandOverlay, State } from '../../../src/sim/contract/index';
import { factsOf } from '../../../src/sim/weapons/recipes';
import { each, kids } from '../../../src/ui/bind';
import { bodyLines, partnerLine } from '../../../src/ui/card-lines';
import type { RunUi } from '../../../src/ui/flow';
import { handDetail, PANE } from '../../../src/ui/binders/hand-detail';
import type { HandDetail } from '../../../src/ui/binders/hand-detail';
import { bind } from '../../../src/ui/binders/level_up';
import { LINES } from '../../../src/ui/binders/stable';
import type { LayoutElement } from '../../../src/ui/layouts';
import { sizeAt } from '../../../src/ui/text-size';
import { lineMeasure, LINE_HEIGHT, needOf, widths } from '../../../src/ui/own-words';
import { inkAir, kitInset } from '../../../src/ui/sheet-inset';
import { designBox } from '../../../src/ui/window-rule';
import { nameOf, words } from '../../../src/ui/words';
import { makeCore, toHand } from '../../app/helpers';
import { carried, FAMILIES, G2_READS_FILES_MS, importsOf, laps, said } from './g2-kit';
import type { Carried } from './g2-kit';

const HAND = 'level_up';
const MOMENT = 'hand_standard';
/** The file of the drawing, and what it may read: the rules' door, the plan's lines, the words, the measure. */
const FILE = 'src/ui/binders/hand-detail.ts';
const MAY_READ = ['../../sim/cards/told', '../../sim/weapons/recipes', '../bind', '../card-lines', '../own-words', '../sheet-inset', '../words'];
/** The page behind a hand: the layer that dims it lies over the whole of it. */
const PAGE = 'dim layer';
const NONE = 0;
const ONE = 1;
const DUST = 1 / 100;
const X = 0, Y = 1, W = 2, H = 3;
/** The words of the stage card (game-plan/GAME-PLAN-text.md l.985 on). */
const STAGE_WORD = 'card.mutation.stage';
const stageName = (id: string): string => `card.mutation.${id}.name`;
const stageLine = (id: string): string => `card.mutation.${id}.line`;
const MOUNT_LINE = 'run.card.mutation_line';
const USED = 'run.card.tool_dim_used';
/**
 * WHY A TOOL STANDS DIM, IN THE PLAN'S WORDS (the lead's mapping of Dec 6, 2026, 1:47 PM MT, of the rules' door
 * `toolTold` to game-plan/GAME-PLAN-text.md: "used to run.card.tool_dim_used; noItem to run.card.tool_dim_hold,
 * _banish or _skip by the tool; fixed to run.card.tool_dim_reroll; held to the words of _used"). The words of a
 * tool that is ready: none.
 */
const dimOf = (tool: string): string => `run.card.tool_dim_${tool}`;
const FIXED = dimOf('reroll');
const REASON: Record<ToolWord, (tool: string) => string | null> = { ready: () => null, used: () => USED, noItem: dimOf, fixed: () => FIXED, held: () => USED };
const TOLD = Object.keys(REASON) as ToolWord[];
const ALL_READY: ToolTold = { reroll: 'ready', hold: 'ready', banish: 'ready', skip: 'ready' };
const TOOLS = Object.keys(ALL_READY) as (keyof ToolTold)[];
/** The tools that spend a charge, by the name of their charge in the state. */
const CHARGED = ['reroll', 'hold', 'banish'] as const;
/** Every line the plan has for a dim tool. */
const DIM_LINES = [USED, ...TOOLS.map(dimOf)];
const toolOf = (tool: LayoutElement): keyof ToolTold => tool.name.split(' ').pop()! as keyof ToolTold;
const helpOf = (tool: LayoutElement): string => `run.card.help_${tool.name.split(' ').pop()!}`;
const DIGIT = /\d/;

// A whole choice laid a second time, beside its list, is no card of the hand: the hand names it as a pane (src/ui/binders/hand-detail.ts, `PANE`; the keeper's row O2768).
const isCard = (el: LayoutElement): boolean => el.role === 'row' && el.name.startsWith('card ') && el.name !== PANE;
const isTool = (el: LayoutElement): boolean => el.kind === 'tool';
const rect = (el: LayoutElement): { x: number; y: number; width: number; height: number } => ({ x: el.box![X]!, y: el.box![Y]!, width: el.box![W]!, height: el.box![H]! });
const within = (inner: LayoutElement, outer: readonly number[]): boolean =>
  inner.box![X]! >= outer[X]! - DUST && inner.box![Y]! >= outer[Y]! - DUST && inner.box![X]! + inner.box![W]! <= outer[X]! + outer[W]! + DUST && inner.box![Y]! + inner.box![H]! <= outer[Y]! + outer[H]! + DUST;
/** What a sheet says, from its top down. */
const saidIn = (sheet: LayoutElement): string[] => [...each(kids(sheet))].filter((el) => el.hidden !== true && said(el) !== '' || el.name_id !== undefined).sort((a, b) => a.box![Y]! - b.box![Y]!).map((el) => (el.name_id !== undefined ? nameOf(el.name_id) : said(el)));
const plain = (): CardTold => ({ mount: null, ready: false });

interface Laid { at: string; of: Carried; elements: LayoutElement[]; cards: LayoutElement[]; tools: LayoutElement[]; page: readonly number[] }

interface Span { name: string; x: number; right: number; top: number; foot: number }
const spanOf = (el: LayoutElement, x = NONE, y = NONE): Span => ({ name: el.name, x: x + el.box![X]!, right: x + el.box![X]! + el.box![W]!, top: y + el.box![Y]!, foot: y + el.box![Y]! + el.box![H]! });
const shownKids = (el: LayoutElement): LayoutElement[] => kids(el).filter((k) => k.hidden !== true && k.box !== undefined);
/**
 * What a thing shows that an edge may not cut. Its rows of words: as many as its words need in its width, set
 * in its box as the composer sets them, each as high as its letters (the leading between two rows is air, and
 * an edge may stand in it). A small picture (a pip, a picture beside a line: no taller than `tall`, a tool), whole.
 */
const rowsOf = (el: LayoutElement, x: number, y: number, file: Carried['file'], tall: number, wordsOnly = false): Span[] => {
  if (wordsOnly && el.opacity === NONE) return [];
  const own: Span[] = [];
  const whole = spanOf(el, x, y);
  if (said(el) !== '' || el.name_id !== undefined) {
    // Where the rows are not sure (words beside an icon, words that ask more than their box), the whole box stands for them.
    const need = el.icon === undefined ? needOf(el, file) : null;
    if (need === null || need.lines < ONE || need.height > whole.foot - whole.top + DUST) own.push(whole);
    else {
      const air = whole.foot - whole.top - need.height;
      const first = whole.top + (el.valign === 'top' ? NONE : el.valign === 'bottom' ? air : air / (ONE + ONE));
      const high = need.height / need.lines;
      const lead = Math.max(NONE, high - high / (el.line_height ?? LINE_HEIGHT)) / (ONE + ONE);
      for (let n = NONE; n < need.lines; n++) own.push({ ...whole, name: `${el.name} row ${n + ONE}`, top: first + n * high + lead, foot: first + (n + ONE) * high - lead });
    }
  } else if (!wordsOnly && shownKids(el).length === NONE && (el.picture !== undefined || el.part !== undefined) && whole.foot - whole.top <= tall + DUST) own.push(whole);
  return [...own, ...shownKids(el).flatMap((k) => rowsOf(k, x + el.box![X]!, y + el.box![Y]!, file, tall, wordsOnly))];
};

// The reference for BOTH exhaustive tool checks. Ask for lines at the actual face and Text size, then
// score the original over-tool rests at their own x. No coordinate or branch comes from the result.
type Placement = { x: number; y: number; width: number; height: number };
function expectedPlate(h: Laid, tool: LayoutElement, word: ToolWord) {
  const face = kids(h.cards[NONE]!);
  const body = face.filter((el) => / (stat \d+|description)$/.test(el.name));
  const sample = body.find((el) => !el.hidden) ?? body[NONE] ?? face.find((el) => el.name.endsWith(' rank words')) ?? face.find((el) => el.name.endsWith(' name'))!;
  const pads = face.filter((el) => !el.name.startsWith('badge ') && el.box !== undefined && el.box[X]! > NONE).map((el) => el.box![X]!);
  const pad = pads.length ? Math.min(...pads) : NONE;
  const why = REASON[word](toolOf(tool));
  const keys = why === null ? [helpOf(tool)] : [helpOf(tool), why];
  const fit = (width: number) => keys.map((key) => {
    const line: LayoutElement = { name: key, style: 'small', size: sample.size!, box: [NONE, NONE, width - 2 * pad, NONE] };
    if (sample.scales !== undefined) line.scales = sample.scales;
    return needOf(line, h.of.file, words(key))!;
  });
  const t = rect(tool);
  const max = h.page[W]!;
  let w = Math.min(t.width, max);
  while (w < max && pad > NONE && fit(w).some((m) => m.lines > 2)) w = Math.min(w + pad, max);
  const lines = fit(w);
  const ink = lines.reduce<number>((total, m) => total + m.height, NONE) + (lines.length - ONE) * pad / 2;
  const full = ink + 2 * pad;
  const x = Math.max(h.page[X]!, Math.min(t.x + (t.width - w) / 2, h.page[X]! + max - w));
  const pageAt = h.elements.findIndex((el) => el.name === PAGE);
  const over = h.elements.slice(pageAt + ONE).filter((el) => !el.hidden && el.box !== undefined);
  const spans = over.filter((el) => el !== tool && el.name !== tool.name)
    .flatMap((el) => isTool(el) ? [spanOf(el)] : rowsOf(el, NONE, NONE, h.of.file, t.height));
  const precision = ONE / 1000; // as close as two edges in the carried layouts can be
  const across = (p: Span): boolean => p.x < x + w - precision && x < p.right - precision;
  const under = spans.filter(across);
  const edges = [h.page[Y]!, ...under.flatMap((p) => [p.top, p.foot])];
  const cut = (edge: number): number => under.filter((p) => p.top + precision < edge && edge < p.foot - precision).length;
  const foot = t.y - pad / 2;
  const step = lines[NONE]!.height / lines[NONE]!.lines;
  const rests: { top: number; end: number; score: number; off: number }[] = [];
  for (const end of [foot, ...edges]) {
    if (end > foot + precision || end < foot - step - precision) continue;
    for (const top of [end - full, ...edges]) {
      if (top < h.page[Y]! - precision || top < end - full - ink - precision || top > end - full + pad / 2 + precision) continue;
      rests.push({ top, end, score: cut(top) + cut(end), off: Math.abs(top - (end - full)) });
    }
  }
  const best = rests.sort((a, b) => a.score - b.score || b.end - a.end || a.off - b.off || a.top - b.top)[NONE]!;
  const above = { x, y: best.top, width: w, height: best.end - best.top };
  const base = { above, lines, sample, pad, keys, full };
  const row = [...h.tools].sort((a, b) => rect(a).x - rect(b).x);
  const round = row.length === TOOLS.length && row.every((el) => shownKids(el).some((kid) => kid.part?.startsWith('button.round.')));
  if (!round || !['computer', 'ipad'].includes(h.of.family)) return { ...base, where: 'legacy', box: above };
  const card = (el: LayoutElement) => isCard(el) || el.name === PANE;
  const facts = over.filter(card).flatMap((el) => rowsOf(el, NONE, NONE, h.of.file, t.height, true)).filter(across);
  const free = rests.some(({ top, end }) => facts.every((p) => p.top >= end - precision || p.foot <= top + precision));
  if (free) return { ...base, where: 'above', box: above };

  // Work outwards from all four buttons. Include descendants escaping their parent, not the old rectangular
  // samples in the layout file. Check the candidate even against controls that precede the dim layer.
  const pieces: { of: LayoutElement; span: Span }[] = [];
  const visit = (root: LayoutElement, el: LayoutElement, left: number, top: number): void => {
    if (el.hidden || el.opacity === NONE || !el.box) return;
    const span = spanOf(el, left, top);
    pieces.push({ of: root, span });
    for (const kid of kids(el)) visit(root, kid, span.x, span.top);
  };
  h.elements.forEach((el, i) => { if (i > pageAt || (i < pageAt && el.role !== undefined)) visit(el, el, NONE, NONE); });
  const group = pieces.filter((p) => isTool(p.of)).map((p) => p.span);
  const gap = Math.min(...row.map((el) => rect(el).width)) / 2;
  const bottom = Math.max(...pieces.filter((p) => card(p.of)).map((p) => p.span.foot));
  const y = Math.max(bottom + gap / 2, Math.min(...group.map((p) => p.top)));
  const left = row.slice(NONE, row.length / 2).some((el) => el.name === tool.name);
  const side = left ? Math.min(...group.map((p) => p.x)) - gap - w : Math.max(...group.map((p) => p.right)) + gap;
  const height = Math.max(full, above.height);
  const clear = side >= Math.min(...h.cards.map((el) => spanOf(el).x)) && side + w <= Math.max(...h.cards.map((el) => spanOf(el).right))
    && y < t.y + t.height && y + height > t.y && y + height < h.page[Y]! + h.page[H]! - gap
    && pieces.every(({ span }) => span.x >= side + w || span.right <= side || span.top >= y + height || span.foot <= y);
  return clear ? { ...base, where: left ? 'left' : 'right', box: { x: side, y, width: w, height } } : { ...base, where: 'no room', box: above };
}

// A second, independent contract for the large-type NO ROOM baseline. Work from the untouched
// bound hand, never the caption (or its name). The outer right edge on tablet is Pause's safe pin.
function namedRoom(h: Laid, tool: LayoutElement, word: ToolWord, plan: ReturnType<typeof expectedPlate>) {
  if (plan.where !== 'no room' || h.of.size === '' || (word !== 'ready' && word !== 'used')) return null;
  const tablet = h.of.family === 'ipad';
  const safe = designBox(h.of.file.shape);
  const gutter = tablet ? 2 : 2.8; // two points
  const page = h.elements.findIndex((el) => el.name === PAGE);
  const parts: { root: LayoutElement; span: Span }[] = [];
  function add(root: LayoutElement, el: LayoutElement, x: number, y: number) {
    if (el.hidden || el.opacity === NONE || !el.box) return;
    const span = spanOf(el, x, y);
    parts.push({ root, span });
    for (const kid of kids(el)) add(root, kid, span.x, span.top);
  }
  h.elements.forEach((el, i) => { if (i > page || (i < page && el.role !== undefined)) add(el, el, NONE, NONE); });
  const cards = parts.filter(({ root }) => isCard(root) || root.name === PANE).map(({ span }) => span);
  const tools = parts.filter(({ root }) => isTool(root)).map(({ span }) => span);
  const meets = (b: Placement, s: Span, space: number) => b.x < s.right + space - DUST && b.x + b.width > s.x - space + DUST
    && b.y < s.foot + space - DUST && b.y + b.height > s.top - space + DUST;
  if (!cards.some((s) => meets(plan.box, s, NONE))) return null;
  const t = rect(tool);
  const half = t.width / 2;
  const west = t.x + half < safe.x + safe.width / 2;
  let left = safe.x + gutter, right = safe.x + safe.width - gutter;
  let top = Math.max(...cards.map((s) => s.foot)) + gutter;
  let bottom = safe.y + safe.height - gutter;
  if (tablet) {
    const pause = parts.find(({ root }) => root.role === 'pause')!.span;
    top = pause.foot + gutter;
    bottom = Math.min(...cards.map((s) => s.top)) - gutter;
    left = Math.max(safe.x + safe.width / 2, ...parts.filter(({ span }) => span.foot + gutter > top && span.top - gutter < bottom).map(({ span }) => span.right + gutter));
  } else if (west) right = Math.min(t.x - half, ...tools.map((s) => s.x - gutter));
  else left = Math.max(t.x + t.width + half, ...tools.map((s) => s.right + gutter));
  const pad = plan.pad, gap = pad / 2, width = right - left, inner = width - 2 * pad;
  if (inner <= gap || bottom <= top) return null;
  const name = 'menu.remap.' + toolOf(tool);
  const keys = [...plan.keys, name];
  const measure = (key: string, w: number) => needOf({ name: key, size: plan.sample.size!, scales: plan.sample.scales!, style: 'small', box: [NONE, NONE, w, NONE] }, h.of.file, words(key))!;
  const reason = plan.keys[ONE];
  const side = reason ? Math.ceil(lineMeasure('small')!(words(reason), sizeAt(plan.sample, h.of.file))) + ONE : t.width * 2;
  const helpW = tablet ? inner : inner - side - gap;
  const nameW = tablet ? (reason ? inner - side - gap : inner) : side;
  if (Math.min(helpW, nameW) <= NONE) return null;
  const help = measure(keys[NONE]!, helpW), label = measure(name, nameW);
  const why = reason ? measure(reason, side) : null;
  const column = label.height + (why && !tablet ? gap + why.height : NONE);
  const high = tablet ? help.height + gap + column : Math.max(help.height, column);
  const height = high + 2 * pad;
  if (height > bottom - top || help.lines > (tablet ? 3 : 2) || label.lines !== ONE || (why && why.lines !== ONE)) return null;
  const box = { x: left, y: tablet ? bottom - height : (top + bottom - height) / 2, width, height };
  if (parts.some(({ span }) => meets(box, span, gutter)) || meets(box, spanOf(tool), half)) return null;
  const lineY = tablet ? pad + help.height + gap : (height - column) / 2;
  const boxes = [
    [pad, tablet ? pad : (height - help.height) / 2, helpW, help.height],
    ...(why ? [[width - pad - side, tablet ? lineY : lineY + label.height + gap, side, why.height]] : []),
    [tablet ? pad : width - pad - side, lineY, nameW, label.height],
  ];
  return { keys, name, box, boxes, safe };
}

function checkNamed(h: Laid, sheet: LayoutElement, plan: ReturnType<typeof expectedPlate>, due: NonNullable<ReturnType<typeof namedRoom>>, missing: string[]) {
  const at = h.at + ' ' + due.name + ' ' + plan.keys.join('/');
  const text = shownKids(sheet);
  if (!text.some((el) => el.text_key === due.name)) {
    missing.push('missing named identity ' + at);
    return;
  }
  const { box, safe } = due;
  expect([sheet.part, sheet.role, sheet.control, sheet.hidden === true, sheet.opacity === NONE], at).toEqual(['tooltip', 'read', undefined, false, false]);
  expect(within(sheet, [safe.x, safe.y, safe.width, safe.height]), at).toBe(true);
  const same = (el: LayoutElement, target: number[]) => expect(el.box!.every((n, i) => Math.abs(n - target[i]!) < DUST), at + ' ' + el.box + ' vs ' + target).toBe(true);
  same(sheet, [box.x, box.y, box.width, box.height]);
  expect(kids(sheet).length, at).toBe(due.keys.length);
  expect(text.map((el) => el.text_key), at).toEqual(due.keys);
  for (const [i, line] of text.entries()) {
    same(line, due.boxes[i]!);
    const need = needOf(line, h.of.file)!;
    expect([line.style, line.size, line.scales, line.align, line.lines, said(line), line.opacity === NONE, line.control, line.role, kids(line).length], at)
      .toEqual(['small', plan.sample.size, plan.sample.scales, 'center', need.lines, words(due.keys[i]!), false, undefined, undefined, NONE]);
    expect(within(line, [NONE, NONE, box.width, box.height]), at).toBe(true);
    expect(rect(line).height + DUST, at).toBeGreaterThanOrEqual(need.height);
    for (const part of said(line).split(' ')) expect(lineMeasure(line.style)!(part, sizeAt(line, h.of.file)), at).toBeLessThanOrEqual(rect(line).width + DUST);
    const a = spanOf(line);
    for (const prior of text.slice(NONE, i)) {
      const b = spanOf(prior);
      expect(a.right <= b.x || b.right <= a.x || a.foot <= b.top || b.foot <= a.top, at).toBe(true);
    }
  }
}

function exactPlate(h: Laid, tool: LayoutElement, word: ToolWord, sheet: LayoutElement, missing: string[]) {
  const plan = expectedPlate(h, tool, word);
  const named = namedRoom(h, tool, word, plan);
  if (named) {
    checkNamed(h, sheet, plan, named, missing);
    return { ...plan, named };
  }
  const at = [h.at, tool.name, word, plan.where].join(' ');
  const { x, y, width, height }: Placement = plan.box;
  const same = (el: LayoutElement, box: number[]) => expect(el.box!.map((v, i) => Math.abs(v - box[i]!) < DUST), at + ': got ' + el.box + ', expected ' + box).toEqual(box.map(() => true));
  same(sheet, [x, y, width, height]);
  expect(within(sheet, h.page), at).toBe(true);
  const text = shownKids(sheet);
  expect(text.map((el) => el.text_key), at).toEqual(plan.keys);
  let top = plan.pad + (height - plan.full) / 2;
  text.forEach((el, i) => {
    const need = plan.lines[i]!;
    expect([el.style, el.size, el.scales, el.align, el.lines], at).toEqual(['small', plan.sample.size, plan.sample.scales, 'center', need.lines]);
    same(el, [plan.pad, top, width - 2 * plan.pad, need.height]);
    top += need.height + plan.pad / 2;
  });
  if (plan.where === 'left' || plan.where === 'right') {
    const safe = designBox(h.of.file.shape);
    expect(within(sheet, [safe.x, safe.y, safe.width, safe.height]), at).toBe(true);
    expect([y < rect(tool).y + rect(tool).height, y + height > rect(tool).y, height >= plan.full], at).toEqual([true, true, true]);
  }
  return { ...plan, named };
}

describe('the detail on demand of the hand: the sheet over a card or a tool, from the fact ui.handDetail', () => {
  let state: State;
  let ui: RunUi;
  let hand: readonly HandCard[];
  let hands: Laid[];
  const sheetOf = (h: Laid, detail: HandDetail | undefined, tell: (state: State, card: HandCard) => CardTold = plain, tools?: (state: State, hand: HandOverlay) => ToolTold, of: State = state): { all: LayoutElement[]; sheet: LayoutElement | null } => {
    const all = structuredClone(h.elements);
    const sheet = tools === undefined ? handDetail(all, { state: of, file: h.of.file }, detail, tell) : handDetail(all, { state: of, file: h.of.file }, detail, tell, tools);
    return { all, sheet };
  };
  beforeAll(async () => {
    await widths();
    const core = makeCore();
    toHand(core);
    state = core.state()!;
    ui = core.ui();
    const overlay = state.run.overlay!;
    if (overlay.kind !== 'hand') throw new Error('no hand is open');
    hand = overlay.cards;
    hands = carried(HAND).filter((of) => of.moment === MOMENT).map((of) => {
      const elements = structuredClone(of.file.elements);
      bind(elements, { screen: HAND, state, ui, file: of.file });
      const page = elements.find((el) => el.name === PAGE)!.box!;
      return { at: of.name, of, elements, page, cards: elements.filter((el) => isCard(el) && el.hidden !== true), tools: elements.filter((el) => isTool(el) && el.hidden !== true) };
    });
  }, G2_READS_FILES_MS);

  it('stands on a hand of the four shapes whose every file lays its cards and its tools on a page', () => {
    for (const family of FAMILIES) expect([family, hands.some((h) => h.of.family === family)]).toEqual([family, true]);
    for (const h of hands) expect([h.at, h.cards.length, h.tools.length > NONE]).toEqual([h.at, hand.length, true]);
  }, G2_READS_FILES_MS);

  it('NO DETAIL (null or not said), a card that is not laid, a tool the file does not name: nothing is drawn and the hand stands as it was', () => {
    for (const h of hands) {
      for (const detail of [null, undefined, { card: hand.length }, { card: -ONE }, { tool: PAGE }] as const) {
        const { all, sheet } = sheetOf(h, detail);
        expect([h.at, detail, sheet, all]).toEqual([h.at, detail, null, h.elements]);
      }
    }
  }, G2_READS_FILES_MS);

  it('A CARD: one sheet more, drawn last (over the hand), over its card and on the page, the hand under it as it was; it says the name, New or the rank, the element, every stat line and the evolve line, each whole inside it and none over another', () => {
    for (const h of hands) {
      hand.forEach((card, i) => {
        const { all, sheet } = sheetOf(h, { card: i });
        const at = `${h.at} card ${i}`;
        expect([at, sheet !== null && all[all.length - ONE] === sheet, all.length]).toEqual([at, true, h.elements.length + ONE]);
        expect([at, all.slice(NONE, -ONE)]).toEqual([at, h.elements]);
        expect([at, laps(rect(sheet!), rect(h.cards[i]!)), within(sheet!, h.page)]).toEqual([at, true, true]);
        // The sheet hides its card whole: no line of the card shows beside it or under it.
        expect([at, within(h.cards[i]!, sheet!.box!)]).toEqual([at, true]);
        const told = saidIn(sheet!);
        const owed = [
          nameOf(card.item!),
          card.isNew ? words('run.card.rank_new') : words('run.card.rank_change', { from: card.rank - ONE, to: card.rank }),
          ...(card.kind === 'weapon' ? [words(`card.element.${factsOf(card.item!)!.element.toLowerCase()}`)] : []),
          ...bodyLines(card.kind, card.item, card.rank, state.meta.level.land).map((l) => words(l.key, l.vars)),
          ...[partnerLine(card.kind, card.item)].flatMap((l) => (l === null ? [] : [words(l.key, l.vars)])),
        ];
        expect([at, owed.filter((line) => !told.includes(line))]).toEqual([at, []]);
        // No stage of the mount comes of this pick: no word of the stage card.
        expect([at, told.includes(words(MOUNT_LINE, { stage: '' })), [...each(kids(sheet!))].some((el) => el.text_key?.startsWith('card.mutation.') === true)]).toEqual([at, false, false]);
        // Every word inside the sheet, top to bottom, none over another.
        const lines = kids(sheet!).filter((el) => el.hidden !== true);
        const inner = [NONE, NONE, sheet!.box![W]!, sheet!.box![H]!];
        expect([at, lines.filter((el) => !within(el, inner)).map((el) => el.name)]).toEqual([at, []]);
        const texts = lines.filter((el) => said(el) !== '' || el.name_id !== undefined).sort((a, b) => a.box![Y]! - b.box![Y]!);
        expect([at, texts.filter((el, n) => n > NONE && el.box![Y]! < texts[n - ONE]!.box![Y]! + texts[n - ONE]!.box![H]! - DUST).map((el) => el.name)]).toEqual([at, []]);
      });
    }
  }, G2_READS_FILES_MS);

  it('THE STAGE CARD, WHOLE, on the sheet of a card whose pick would bring a new stage of the mount: the stage word above the name, the name, the one line of that stage, and no figure in its name or its line', () => {
    for (const [element, stages] of Object.entries(LINES)) {
      stages.forEach((id, n) => {
        const stage = n + ONE;
        for (const h of hands) {
          const { sheet } = sheetOf(h, { card: NONE }, () => ({ mount: { element, stage, id }, ready: false }));
          const at = `${h.at} ${id}`;
          const told = saidIn(sheet!);
          const [word, name, line] = [words(STAGE_WORD, { n: stage }), words(stageName(id)), words(stageLine(id))];
          const places = [word, name, line].map((w) => told.indexOf(w));
          expect([at, places.every((p) => p >= NONE), places[1]! - places[0]!, places[2]! - places[1]!]).toEqual([at, true, ONE, ONE]);
          // LR56: the stage card names no health number: its name and its line hold no figure, its word the stage's own.
          expect([at, DIGIT.test(name), DIGIT.test(line), word.includes(String(stage))]).toEqual([at, false, false, true]);
        }
      });
    }
  }, G2_READS_FILES_MS);

  it('THE STAGE CARD IS THE ONE THE DOOR NAMES: the sheet reads the id the door tells with the stage, and works out none of its own from the element and the stage', () => {
    // The door gives the stage's id (src/sim/cards/told.ts, `MountTold`: "the id its card's text keys hold"). A
    // door of this test's own that names, with an element and a stage, the id of ANOTHER stage: the sheet says
    // the name and the line of the id it was told, and not those the element and the stage would give.
    const all = Object.entries(LINES).flatMap(([element, stages]) => stages.map((id, n) => ({ element, stage: n + ONE, id })));
    all.forEach((own, n) => {
      const other = all[(n + ONE) % all.length]!;
      for (const h of hands) {
        const { sheet } = sheetOf(h, { card: NONE }, () => ({ mount: { element: own.element, stage: own.stage, id: other.id }, ready: false }));
        const at = `${h.at} ${own.id} told ${other.id}`;
        const told = saidIn(sheet!);
        expect([at, told.includes(words(stageName(other.id))), told.includes(words(stageLine(other.id))), told.includes(words(stageName(own.id))), told.includes(words(stageLine(own.id)))]).toEqual([at, true, true, false, false]);
        expect([at, told.includes(words(STAGE_WORD, { n: own.stage }))]).toEqual([at, true]);
      }
    });
    expect(all.length).toBeGreaterThan(ONE);
  }, G2_READS_FILES_MS);

  it('A SHEET ENDS ON A BORDER: its top and its foot cut through no card, no tool, no strip and no line of words of the hand under it; it hides no line of words but a card\'s, a tool\'s or the strip\'s; and where the sheet begun at its card and as tall as its lines cuts nothing, it stands so', () => {
    // The lead's fault (3) of Dec 6, 2026, 1:23 PM MT: "on the upright phone the sheet over the first card ends
    // through the name of the second card [...]: the sheet ends on a border of a card or between two cards,
    // never through a line of words."
    interface Span { name: string; x: number; right: number; top: number; foot: number; line?: boolean }
    const tells: [string, (state: State, card: HandCard) => CardTold][] = [['plain', plain], ...Object.entries(LINES).flatMap(([element, stages]) => stages.map((id, n): [string, () => CardTold] => [id, () => ({ mount: { element, stage: n + ONE, id }, ready: false })]))];
    const spanOf = (el: LayoutElement, x = NONE, y = NONE, up = NONE): Span => ({ name: el.name, x: x + el.box![X]!, right: x + el.box![X]! + el.box![W]!, top: y + el.box![Y]! + up, foot: y + el.box![Y]! + el.box![H]! });
    const shownKids = (el: LayoutElement): LayoutElement[] => kids(el).filter((k) => k.hidden !== true && k.box !== undefined);
    /** A card with its tags. */
    const cardSpan = (card: LayoutElement): Span => spanOf(card, NONE, NONE, Math.min(NONE, ...shownKids(card).map((k) => k.box![Y]!)));
    const wordsOf = (el: LayoutElement, x: number, y: number): Span[] => [
      ...(said(el) !== '' || el.name_id !== undefined ? [spanOf(el, x, y)] : []),
      ...shownKids(el).flatMap((k) => wordsOf(k, x + el.box![X]!, y + el.box![Y]!)),
    ];
    let moved = NONE;
    let stood = NONE;
    for (const h of hands) {
      const over = h.elements.slice(h.elements.findIndex((el) => el.name === PAGE) + ONE).filter((el) => el.hidden !== true && el.box !== undefined);
      h.cards.forEach((card, i) => {
        const own = cardSpan(card);
        // What the hand lays under a sheet: every other card with its tags, every tool, every group that is no
        // ground of the cards (the build's strip), each whole; and every line of words anywhere else.
        const things: Span[] = over.filter((el) => el !== card).flatMap((el) => {
          if (isCard(el)) return [cardSpan(el)];
          const ground = within(card, el.box!);
          if (isTool(el) || (shownKids(el).length > NONE && !ground)) return [spanOf(el)];
          return wordsOf(el, NONE, NONE).map((t) => ({ ...t, line: true }));
        });
        for (const [told, tell] of tells) {
          const { sheet } = sheetOf(h, { card: i }, tell);
          const at = `${h.at} card ${i} ${told}`;
          const [left, right, top, foot] = [sheet!.box![X]!, sheet!.box![X]! + sheet!.box![W]!, sheet!.box![Y]!, sheet!.box![Y]! + sheet!.box![H]!];
          const under = things.filter((t) => t.x < right - DUST && left < t.right - DUST);
          const cuts = (edge: number): string[] => under.filter((t) => t.top + DUST < edge && edge < t.foot - DUST).map((t) => t.name);
          expect([at, cuts(top), cuts(foot)]).toEqual([at, [], []]);
          // It hides whole only what is of the choice (a card, a tool, the strip): no other line of words (the
          // title, the figures of the ride) lies under it.
          const hides = (a: number, b: number): string[] => under.filter((t) => t.line === true && t.top < b - DUST && a < t.foot - DUST).map((t) => t.name);
          expect([at, hides(top, foot)]).toEqual([at, []]);
          // As tall as its words ask: the first capitals and the last baseline at the inset of the kit (the lead's
          // ruling of Dec 7, 2026, 3:22 AM MT on the sixth reader's table 28, row 3g; changed by G3 with G2's yes).
          const lines = shownKids(sheet!).sort((a, b) => a.box![Y]! - b.box![Y]!);
          const inked = lines[lines.length - ONE]!.box![Y]! + lines[lines.length - ONE]!.box![H]! - inkAir(lines[lines.length - ONE]!, h.of.file).under - (lines[NONE]!.box![Y]! + inkAir(lines[NONE]!, h.of.file).over);
          const need = Math.ceil((inked + kitInset(sheet!, h.of.file) * (ONE + ONE)) * (ONE + ONE) - DUST) / (ONE + ONE);
          const tall = Math.max(need, own.foot - own.top);
          const from = Math.max(h.page[Y]!, Math.min(own.top, h.page[Y]! + h.page[H]! - tall));
          if (cuts(from).length === NONE && cuts(from + tall).length === NONE && hides(from, from + tall).length === NONE) {
            stood += ONE;
            expect([at, Math.abs(top - from) < DUST, Math.abs(foot - from - tall) < DUST]).toEqual([at, true, true]);
          } else moved += ONE;
        }
      });
    }
    // The test meets both: sheets that stand as they were laid, and sheets that had to give.
    expect([stood > NONE, moved > NONE]).toEqual([true, true]);
  }, G2_READS_FILES_MS);

  it('A TOOL: one plate more, drawn last, over the top edge of its tool and on the page; it says what the tool does and, for every word the rules\' door can tell of it, the plan\'s line of that reason and no other', () => {
    const counts = new Map<string, number>();
    const missing: string[] = [];
    for (const h of hands) {
      for (const tool of h.tools) {
        const name = toolOf(tool);
        expect([h.at, tool.name, TOOLS.includes(name)]).toEqual([h.at, tool.name, true]);
        for (const word of TOLD) {
          // The dim of the tool is not what the plate reads: the door is. Both ways of the tool's own dim are tried.
          for (const off of [false, true]) {
            const dimmed: Laid = { ...h, elements: structuredClone(h.elements) };
            const mine = dimmed.elements.find((el) => el.name === tool.name)!;
            if (off) mine.off = true; else delete mine.off;
            const { all, sheet } = sheetOf(dimmed, { tool: tool.name }, plain, () => ({ ...ALL_READY, [name]: word }));
            const at = `${h.at} ${tool.name} ${word} ${off ? 'off' : 'on'}`;
            expect([at, sheet !== null && all[all.length - ONE] === sheet, all.slice(NONE, -ONE)]).toEqual([at, true, dimmed.elements]);
            // Old rests keep the old rule; only the independent proof can call for a side.
            const plan = exactPlate(h, tool, word, sheet!, missing);
            counts.set(plan.where, (counts.get(plan.where) ?? NONE) + ONE);
            const [b, t] = [sheet!.box!, tool.box!];
            if (!plan.named && plan.where !== 'left' && plan.where !== 'right') expect([at, b[Y]! + b[H]! <= t[Y]! + DUST, b[X]! < t[X]! + t[W]! && t[X]! < b[X]! + b[W]!, within(sheet!, h.page)]).toEqual([at, true, true, true]);
            const told = [said(sheet!), ...saidIn(sheet!)].filter((line) => line !== '');
            const owed = REASON[word](name);
            expect([at, told.includes(words(helpOf(tool))), DIM_LINES.filter((key) => told.includes(words(key)))]).toEqual([at, true, owed === null ? [] : [owed]]);
            // Every word inside the plate, none over another.
            const lines = kids(sheet!).filter((el) => el.hidden !== true);
            expect([at, lines.filter((el) => !within(el, [NONE, NONE, b[W]!, b[H]!])).map((el) => el.name)]).toEqual([at, []]);
            const texts = lines.filter((el) => said(el) !== '').sort((p, q) => p.box![Y]! - q.box![Y]!);
            if (!plan.named) expect([at, texts.filter((el, n) => n > NONE && el.box![Y]! < texts[n - ONE]!.box![Y]! + texts[n - ONE]!.box![H]! - DUST).map((el) => el.name)]).toEqual([at, []]);
          }
        }
      }
    }
    expect([...counts.values()].reduce((a, n) => a + n, NONE)).toBe(hands.length * TOOLS.length * TOLD.length * 2);
    console.info('[hand-detail] whole door matrix ' + JSON.stringify(Object.fromEntries(counts)));
    expect(missing).toEqual([]);
  }, G2_READS_FILES_MS);

  it('A TOOL, BY THE RULES\' OWN DOOR: with no door handed in the plate says what toolTold says of this hand: as it stands, with every charge spent, with fallbacks alone, with a reserve going out', () => {
    const overlay = (of: State): HandOverlay => { const o = of.run.overlay!; if (o.kind !== 'hand') throw new Error('no hand is open'); return o; };
    const spent = structuredClone(state);
    for (const tool of CHARGED) spent.charges[tool] = NONE;
    const bare = structuredClone(state);
    for (const card of overlay(bare).cards) card.item = null;
    // A reserve going out with Hold's charge unspent: a state the plan's one charge never reaches (the door's own
    // test says so); set by this test's hand so that the door tells held and the line of it is read.
    const going = structuredClone(state);
    going.xp.held = hand.find((card) => card.item !== null)!.item;
    const met = new Set<ToolWord>();
    for (const [way, of] of [['as it stands', state], ['spent', spent], ['fallbacks alone', bare], ['a reserve going out', going]] as const) {
      const door = toolTold(of, overlay(of));
      for (const h of hands) {
        for (const tool of h.tools) {
          const name = toolOf(tool);
          const { sheet } = sheetOf(h, { tool: tool.name }, plain, undefined, of);
          const told = [said(sheet!), ...saidIn(sheet!)].filter((line) => line !== '');
          const owed = REASON[door[name]](name);
          met.add(door[name]);
          expect([`${h.at} ${tool.name} ${way} ${door[name]}`, DIM_LINES.filter((key) => told.includes(words(key)))]).toEqual([`${h.at} ${tool.name} ${way} ${door[name]}`, owed === null ? [] : [owed]]);
        }
      }
    }
    // The door told, of these four hands, a tool that is ready, one that is spent and one with no item to work on.
    expect((['ready', 'used', 'noItem'] as const).filter((word) => !met.has(word))).toEqual([]);
    console.info(`[hand-detail] the door told of four hands on ${hands.length} files: ${[...met].sort().join(', ')}`);
  }, G2_READS_FILES_MS);

  it('A TOOL\'S PLATE RESTS AS THE SHEET DOES, as far as it may give (its foot up by a line of its words, its top up by their height or down by half the air of a side): its top and its foot cut through no row of letters, no small picture and no other tool of the hand under it where such a rest lies within that, and through the fewest where none does; its foot rests as near over its tool as that lets it, then its top as near its lines; its words stand together in its middle', () => {
    // The lead's ruling of Dec 6, 2026, 2:16 PM MT on the fault "the tool's caption lies over the last line of
    // the card above it": "it rests as the sheet does, its top on a border of a line of the card above; red first".
    const faults: string[] = [];
    const missing: string[] = [];
    let moved = NONE;
    let stood = NONE;
    let clear = NONE;
    let cutting = NONE;
    let beside = NONE;
    const door = toolTold(state, state.run.overlay as HandOverlay);
    for (const h of hands) {
      const over = h.elements.slice(h.elements.findIndex((el) => el.name === PAGE) + ONE).filter((el) => el.hidden !== true && el.box !== undefined);
      for (const tool of h.tools) {
        // What the hand lays under a tool's plate: every other tool, whole, every row of words and every small picture.
        const things: Span[] = over.filter((el) => el.name !== tool.name).flatMap((el) => (isTool(el) ? [spanOf(el)] : rowsOf(el, NONE, NONE, h.of.file, tool.box![H]!)));
        for (const off of [false, true]) {
          const dimmed: Laid = { ...h, elements: structuredClone(h.elements) };
          const mine = dimmed.elements.find((el) => el.name === tool.name)!;
          if (off) mine.off = true; else delete mine.off;
          const { sheet } = sheetOf(dimmed, { tool: tool.name });
          const at = `${h.at} ${tool.name} ${off ? 'off' : 'on'}`;
          const plan = exactPlate(h, tool, door[toolOf(tool)], sheet!, missing);
          // Score the old winner at its original x even on a superseded rest. Only real above placements
          // count toward the original coverage thresholds below.
          const side = plan.where === 'left' || plan.where === 'right';
          const old = side || plan.named ? plan.above : rect(sheet!);
          const [left, right, top, foot] = [old.x, old.x + old.width, old.y, old.y + old.height];
          const under = things.filter((t) => t.x < right - DUST && left < t.right - DUST);
          const cuts = (edge: number): string[] => under.filter((t) => t.top + DUST < edge && edge < t.foot - DUST).map((t) => t.name);
          // Its words together in its middle: the air over the first line is the air under the last.
          const lines = shownKids(sheet!);
          const [first, last] = [Math.min(...lines.map((el) => el.box![Y]!)), Math.max(...lines.map((el) => el.box![Y]! + el.box![H]!))];
          if (Math.abs(first - (sheet!.box![H]! - last)) > DUST) faults.push(`${at}: the air over its words is ${first}, under them ${sheet!.box![H]! - last}`);
          // As tall as its lines with the air of its sides about them, it was laid with its foot half that
          // air over its tool: from `laidTop` to `laidFoot`. A line of its own words is `line` high.
          const air = plan.named ? plan.pad : Math.min(...lines.map((el) => el.box![X]!));
          const need = plan.named ? plan.full : last - first + air * (ONE + ONE);
          const line = plan.named ? plan.lines[NONE]!.height / plan.lines[NONE]!.lines : lines[NONE]!.box![H]! / (lines[NONE]!.lines ?? ONE);
          const laidFoot = tool.box![Y]! - air / (ONE + ONE);
          const laidTop = laidFoot - need;
          // Every place it may take: its foot up to a line over where it was laid; its top up to the height of
          // its words over what its lines ask, or under that by half the air of a side (the plate a little
          // tighter about its words); each where it was laid or on a border of a thing under it; on the page.
          const edges = [h.page[Y]!, ...under.flatMap((t) => [t.top, t.foot])];
          const places = [laidFoot, ...edges].filter((f) => f <= laidFoot + DUST && f >= laidFoot - line - DUST)
            .flatMap((f) => [f - need, ...edges].filter((t) => t <= f - need + air / (ONE + ONE) + DUST && t >= f - need - (plan.named ? plan.full - 2 * air : last - first) - DUST && t >= h.page[Y]! - DUST).map((t): [number, number] => [t, f]));
          const cutBy = (t: number, f: number): number => cuts(t).length + cuts(f).length;
          const mine2 = cutBy(top, foot);
          if (!places.some(([t, f]) => Math.abs(t - top) < DUST && Math.abs(f - foot) < DUST)) { faults.push(`${at}: it stands from ${top} to ${foot}, which is none of its places (laid from ${laidTop} to ${laidFoot}, a line is ${line}, its words ${last - first})`); continue; }
          const least = Math.min(...places.map(([t, f]) => cutBy(t, f)));
          if (mine2 > least) faults.push(`${at}: it cuts ${[...cuts(top), ...cuts(foot)].join(', ')}; a place within a line cuts ${least}`);
          // Of the places that cut as little: the foot nearest its tool, then the top nearest where its lines ask it.
          const off2 = ([t, f]: [number, number]): number => Math.abs(t - (f - need));
          const best = places.filter(([t, f]) => cutBy(t, f) === least).sort((a, b) => b[ONE] - a[ONE] || off2(a) - off2(b) || a[NONE] - b[NONE])[NONE]!;
          if (mine2 === least && (Math.abs(best[NONE] - top) > DUST || Math.abs(best[ONE] - foot) > DUST)) faults.push(`${at}: it stands from ${top} to ${foot}; from ${best[NONE]} to ${best[ONE]} cuts as little and is nearer`);
          if (side) beside += ONE;
          else {
            if (Math.abs(top - laidTop) < DUST && Math.abs(foot - laidFoot) < DUST) stood += ONE; else moved += ONE;
            if (mine2 === NONE) clear += ONE; else cutting += ONE;
          }
        }
      }
    }
    expect(faults).toEqual([]);
    // The test meets both: plates that stand as they were laid, and plates that had to give; and more plates
    // cut nothing than cut something.
    expect(stood + moved + beside).toBe(hands.length * TOOLS.length * 2);
    console.info('[hand-detail] original above ' + JSON.stringify({ stood, moved, clear, cutting, beside }));
    expect([stood > NONE, moved > NONE, clear > cutting]).toEqual([true, true, true]);
    expect(missing).toEqual([]);
  }, G2_READS_FILES_MS);

  it('reads the rules by their own door and the plan by its lines: no rule is worked out in the drawing', () => {
    expect(importsOf(FILE).filter((from) => !MAY_READ.includes(from))).toEqual([]);
  });
});

// A horizontal edge can clear every row while the ends of those same rows disappear behind the sides.
// Bind a first hand, not the sample text in its file. Keep the real doors, lessons, round badges and HUD.
// The side rectangle below is only a witness of empty space, not a new rule about where the tool must read.
it('604: a tool caption leaves the visible card facts whole where its full plate has clear side air', async () => {
  await widths();
  const core = makeCore('ipad');
  toHand(core);
  const first = structuredClone(core.state()!);
  const hand = first.run.overlay;
  if (hand?.kind !== 'hand') throw new Error('no first hand');
  const items = ['knight_lance', 'blight_curse', 'relic_trolls_heart'];
  hand.cards = items.map((item): HandCard => ({
    kind: item.startsWith('relic_') ? 'relic' : 'weapon', item, rank: ONE, isNew: true, held: false, guaranteed: false,
  }));
  // The numbers and choices in picture 604, on a copy of the ride alone.
  first.xp.level = 2;
  first.rider.hp = 45;
  first.rider.maxHp = 100;
  first.gold.collected = NONE;
  first.stats.kills = 18;
  for (const key of CHARGED) first.charges[key] = ONE;
  expect(toolTold(first, hand)).toEqual(ALL_READY);
  const spent = structuredClone(first);
  for (const key of CHARGED) spent.charges[key] = NONE;

  type Area = ReturnType<typeof rect>;
  const right = (r: Area): number => r.x + r.width;
  const foot = (r: Area): number => r.y + r.height;
  const across = (a: Area, b: Area): number => Math.min(right(a), right(b)) - Math.max(a.x, b.x);
  const down = (a: Area, b: Area): number => Math.min(foot(a), foot(b)) - Math.max(a.y, b.y);
  const meets = (a: Area, b: Area): boolean => across(a, b) > DUST && down(a, b) > DUST;
  const bounds = (r: Area): number[] => [r.x, r.y, right(r), foot(r)];
  type Part = { root: LayoutElement; el: LayoutElement; area: Area };
  // Include parts standing outside their parent's box (ribbons and the wide Skip count), but nothing
  // under a hidden parent. An entire fact box is protected, not just the baselines it might contain.
  const visible = (root: LayoutElement, el = root, x = NONE, y = NONE): Part[] => {
    if (el.hidden || el.opacity === NONE || !el.box) return [];
    const area = rect(el);
    area.x += x;
    area.y += y;
    return [{ root, el, area }, ...kids(el).flatMap((kid) => visible(root, kid, area.x, area.y))];
  };
  const diagnostics: string[] = [];
  const cuts: string[] = [];
  const identities: string[] = [];
  const namedCases: string[] = [];
  const witnesses: string[] = [];
  const files = carried(HAND).filter((of) => of.moment === MOMENT);
  for (const family of FAMILIES) expect(files.filter((of) => of.family === family).map((of) => of.size).sort()).toEqual(['', '_t125', '_t150']);
  for (const of of files) {
    const picture = of.family === 'ipad' && of.size === '';
    const draw = (state: State, handDetail: HandDetail, handFocus: HandDetail): LayoutElement[] => {
      const file = structuredClone(of.file);
      const ui = { ...core.ui(), handMoment: null, handDetail, handFocus };
      bind(file.elements, { screen: HAND, state, ui, file, carried: of.file });
      return file.elements;
    };
    const readings: string[] = [];
    for (const state of [first, spent]) {
      const rest = draw(state, null, null);
      const page = rest.find((el) => el.name === PAGE)!;
      const all = rest.filter((el, i) => i > rest.indexOf(page) || (el !== page && el.role !== undefined)).flatMap((el) => visible(el));
      const cards = rest.filter((el) => isCard(el) && !el.hidden);
      const tools = rest.filter((el) => isTool(el) && !el.hidden);
      expect(tools.map(toolOf).sort()).toEqual([...TOOLS].sort());
      expect(cards.map((card) => card.name)).toEqual(items.map((item) => 'card ' + item));
      const cardParts = all.filter(({ root }) => isCard(root) || root.name === PANE);
      const facts = cardParts.filter(({ el }) => el.name_id !== undefined || said(el) !== '');
      const feet = facts.filter(({ el }) => el.text_key === MOUNT_LINE || el.text_key?.startsWith('run.card.partner_'));
      expect(facts.length).toBeGreaterThan(NONE);
      if (picture && state === first) {
        expect(bounds(rect(page))).toEqual([NONE, NONE, 1024, 768]);
        const hud = (word: string) => all.find(({ el }) => el.text_key === 'run.hud.' + word)!.el.vars;
        expect(hud('health')).toMatchObject({ hp: '45', max_hp: '100' });
        expect(hud('level')).toMatchObject({ run_level: 2 });
        expect(hud('gold')).toMatchObject({ gold: '0' });
        expect(hud('kills')).toMatchObject({ kills: '18' });
        expect(all.filter(({ el }) => el.text_key?.startsWith('run.teach.')).map(({ el }) => el.text_key)).toEqual(['run.teach.first_card']);
        expect(all.filter(({ el, root }) => el.part === 'badge.count' && isTool(root)).map(({ el }) => said(el))).toEqual(['1', '1', '1']);
        expect(all.find(({ el }) => el.text_key === 'run.card.tool_skip_xp')!.el.vars).toMatchObject({ xp: ONE });
        for (const [i, card] of cards.entries()) {
          const parts = facts.filter(({ root }) => root === card).map(({ el }) => el);
          expect(parts.map((el) => said(el))).toContain(nameOf(items[i]!));
          expect(parts.some((el) => el.text_key === 'run.card.badge_new')).toBe(true);
          expect(parts.some((el) => el.text_key === 'run.card.badge_mutation')).toBe(i < 2);
          const pips = kids(kids(card).find((el) => el.name.endsWith(' rank'))!);
          expect([pips.filter((pip) => !pip.hidden).length, pips.filter((pip) => !pip.hidden && pip.state?.includes('filled')).length]).toEqual([5, ONE]);
          const shown = feet.filter(({ root }) => root === card).map(({ el }) => said(el)).join(' ');
          for (const clue of [['Halo', 'Gilded Spurs'], ['Blight Veins', 'Bones'], ['Censer']][i]!) expect(shown).toContain(clue);
        }
        expect(feet.length).toBe(5);
        const heart = facts.filter(({ root }) => root === cards[2]).map(({ el }) => said(el)).join(' ');
        expect(heart).toContain('10%');
        expect(heart).toContain('0.1');
      }
      const row = all.filter(({ root }) => isTool(root)).map(({ area }) => area);
      const gap = Math.min(...tools.map((t) => rect(t).width)) / 2;
      const top = Math.min(...row.map((r) => r.y));
      const left = Math.min(...row.map((r) => r.x)) - gap;
      const end = Math.max(...row.map(right)) + gap;
      const floor = Math.max(...cardParts.map(({ area }) => foot(area)));
      const screen = rect(page);
      const overlay = state.run.overlay;
      if (overlay?.kind !== 'hand') throw new Error('no hand');
      const door = toolTold(state, overlay);
      for (const tool of tools) {
        const key = toolOf(tool);
        if (state === spent && key === 'skip') continue; // Skip never spends a charge.
        const detail = { tool: tool.name };
        const held = draw(state, detail, null);
        const focus = draw(state, null, detail);
        const plate = held[held.length - ONE]!;
        expect(plate.name).toBe('detail ' + tool.name);
        expect(focus).toEqual(held);
        expect(held.slice(NONE, -ONE)).toEqual(rest);
        expect(within(plate, page.box!)).toBe(true);
        const reason = REASON[door[key]](key);
        const fixture = { at: of.name, of, elements: rest, cards, tools, page: page.box! };
        const base = expectedPlate(fixture, tool, door[key]);
        const named = namedRoom(fixture, tool, door[key], base);
        if (named) {
          namedCases.push(of.family);
          checkNamed(fixture, plate, base, named, identities);
        }
        const original = named ? { ...plate, children: kids(plate).filter((el) => el.text_key !== named.name) } : plate;
        expect(saidIn(original)).toEqual([words(helpOf(tool)), ...(reason === null ? [] : [words(reason)])]);
        const b = rect(plate);
        if (picture) {
          const fixed = all.filter(({ root }) => isTool(root) || root.role === 'pause' || root.part === 'plate.lesson'
            || root.text_key?.startsWith('run.hud.'));
          expect(fixed.filter(({ area }) => meets(b, area)).map(({ el }) => el.name)).toEqual([]);
        }
        const hits = facts.filter(({ area }) => meets(b, area));
        // Try the unchanged plate beside the entire group; keep half a button clear even beyond badges.
        // Stay below the cards and inside their outer margins. Reject any intersection, including HUD,
        // lesson, strip, other controls and their descendants. No candidate here is not proof of impossibility.
        const sides = [left - b.width, end].map((x) => ({ ...b, x, y: Math.max(top, floor + gap / 2) }));
        const free = sides.filter((r) => r.x >= Math.max(screen.x, Math.min(...cards.map((c) => rect(c).x)))
          && right(r) <= Math.min(right(screen), Math.max(...cards.map((c) => right(rect(c)))))
          && r.y >= screen.y && foot(r) <= foot(screen) - gap && !all.some(({ area }) => meets(r, area)));
        if ((of.family === 'ipad' || of.family === 'computer') && of.size !== '') {
          const at = of.family + of.size + ' ' + key + ' ' + door[key];
          const safe = designBox(of.file.shape);
          const plan = expectedPlate({ at, of, elements: rest, cards, tools, page: page.box! }, tool, door[key]);
          const text = shownKids(original);
          expect(door[key], at).toBe(state === first ? 'ready' : 'used');
          expect(text.map((line) => line.text_key), at).toEqual(plan.keys);
          expect(plate.part, at).toBe('tooltip');
          for (const line of text) {
            const need = needOf(line, of.file, said(line))!;
            expect([line.style, line.size, line.scales, line.lines], at).toEqual(['small', plan.sample.size, plan.sample.scales, need.lines]);
            expect(line.opacity, at).not.toBe(NONE);
            expect(within(line, [NONE, NONE, b.width, b.height]), at).toBe(true);
            expect(rect(line).height + DUST, at).toBeGreaterThanOrEqual(need.height);
          }
          if (text.length > ONE) expect(meets(rect(text[NONE]!), rect(text[ONE]!)), at).toBe(false);
          // Independent space witness: subtract every occupied interval in every horizontal band.
          // Restrict the whole panel to the selected half; reserve half a target around the finger.
          const t = rect(tool);
          const mid = safe.x + safe.width / 2;
          const west = t.x + t.width / 2 < mid;
          const lo = west ? safe.x : mid;
          const hi = west ? mid : right(safe);
          const obstacles = [...all.map(({ area }) => area), { x: t.x - gap, y: t.y - gap, width: t.width + 2 * gap, height: t.height + 2 * gap }];
          const edges = [...new Set([safe.y, foot(safe), ...obstacles.flatMap((r) => [r.y, foot(r)])])]
            .filter((y) => y >= safe.y && y <= foot(safe)).sort((a, z) => a - z);
          const rooms: Area[] = [];
          for (const y of edges) for (const bottom of edges) {
            if (bottom - y < Math.min(...text.map((line) => rect(line).height)) + 2 * plan.pad) continue;
            let cursor = lo;
            for (const r of obstacles.filter((a) => a.y < bottom && foot(a) > y && right(a) > lo && a.x < hi).sort((a, z) => a.x - z.x)) {
              if (r.x > cursor) rooms.push({ x: cursor, y, width: r.x - cursor, height: bottom - y });
              cursor = Math.max(cursor, right(r));
            }
            if (cursor < hi) rooms.push({ x: cursor, y, width: hi - cursor, height: bottom - y });
          }
          const distance = (r: Area) => Math.hypot(Math.max(NONE, -across(t, r)), Math.max(NONE, -down(t, r)));
          const order = (a: Area, z: Area) => distance(a) - distance(z) || z.width * z.height - a.width * a.height;
          rooms.sort(order);
          const plainRoom = rooms.find((r) => r.width >= b.width && r.height >= b.height);
          const pad = plan.pad;
          const minima = text.map((line) => Math.ceil(Math.max(...said(line).split(' ').map((word) =>
            lineMeasure(line.style)!(word, sizeAt(line, of.file))))));
          text.forEach((line, i) => expect(rect(line).width + ONE, at).toBeGreaterThanOrEqual(minima[i]!));
          let fallback = '';
          for (const r of rooms) {
            const inside = r.width - 2 * pad;
            if (inside < Math.max(...minima)) continue;
            const measure = (i: number, w: number) => {
              const line = text[i]!;
              return needOf({ ...line, box: [NONE, NONE, w, NONE] }, of.file, said(line))!;
            };
            const stack = text.map((_, i) => measure(i, inside));
            const high = stack.reduce((sum, m) => sum + m.height, 2 * pad + (stack.length - ONE) * pad / 2);
            if (high <= r.height) fallback = 'stack ' + stack.map((m) => m.lines) + ' h' + high;
            else if (text.length > ONE) {
              for (let w = minima[NONE]!; w <= inside - pad / 2 - minima[ONE]!; w += ONE) {
                const a = measure(NONE, w);
                const z = measure(ONE, inside - pad / 2 - w);
                if (Math.max(a.height, z.height) + 2 * pad <= r.height) {
                  fallback = 'columns ' + [w, inside - pad / 2 - w, a.lines, z.lines];
                  break;
                }
              }
            }
            if (fallback) {
              fallback += ' in ' + bounds(r) + ' d' + distance(r).toFixed(1);
              break;
            }
          }
          const collisions = all.filter(({ area }) => meets(b, area)).map(({ el }) => el.name);
          if (!within(plate, [safe.x, safe.y, safe.width, safe.height])) collisions.push('outside safe');
          diagnostics.push(at + ' box ' + bounds(b) + ' tool ' + bounds(t) + ' same '
            + (plainRoom ? bounds(plainRoom) + ' d' + distance(plainRoom).toFixed(1) : 'none') + ' fit ' + (fallback || 'none')
            + ' hits ' + collisions.join('|'));
          if (collisions.length) cuts.push(at + ': ' + collisions.join('|'));
        }
        readings.push(key[0]! + (reason ? '-' : '+') + hits.length + '/' + free.length);
        if (!picture) continue;
        const witness = free[0];
        if (witness === undefined) continue;
        if (key === 'reroll' && state === first) witnesses.push('plate ' + bounds(b) + ' clear ' + bounds(witness)
          + ' group ' + [left + gap, end - gap, top] + ' gap ' + gap + ' card foot ' + floor + ' facts ' + facts.length);
        for (const { root, el, area } of hits) {
          const side = across(b, area) < area.width - DUST ? 'partial X' : 'whole X';
          cuts.push([key, door[key], root.name, said(el), bounds(area), side, across(b, area), down(b, area)].join(' '));
        }
      }
    }
    expect(readings).toHaveLength(TOOLS.length + CHARGED.length);
    diagnostics.push(of.family + (of.size || '_t100') + ' ' + readings.join(' '));
  }
  expect(witnesses).toHaveLength(ONE);
  expect([namedCases.filter((f) => f === 'ipad').length, namedCases.filter((f) => f === 'computer').length]).toEqual([14, 10]);
  expect(identities.concat(cuts), ['604 side witness', ...witnesses, 'hits/free sides (+ready -spent)', ...diagnostics, ...identities, ...cuts].join('\n')).toEqual([]);
}, G2_READS_FILES_MS);

// Same 604 deal across actual files. Here even an above/no-room result must be the exact winner. A
// blocked near side cannot borrow the other pair's side. These checks supplement the full 2-D RED above.
it('the named round tool keeps its nearest clear side or its exact original rest, by focus and by touch', async () => {
  await widths();
  const core = makeCore('ipad');
  toHand(core);
  const state = structuredClone(core.state()!);
  const hand = state.run.overlay;
  if (hand?.kind !== 'hand') throw new Error('no hand');
  hand.cards = ['knight_lance', 'blight_curse', 'relic_trolls_heart'].map((item): HandCard => ({
    kind: item.startsWith('relic_') ? 'relic' : 'weapon', item, rank: ONE, isNew: true, held: false, guaranteed: false,
  }));
  const missing: string[] = [];
  let named = NONE;
  const counts = new Map<string, number>();
  const record: string[] = [];
  const files = carried(HAND).filter((of) => of.moment === MOMENT);
  const both = [...TOOLS, ...CHARGED];
  let blocked = NONE;
  for (const of of files) {
    const draw = (handDetail: HandDetail, handFocus: HandDetail) => {
      const file = structuredClone(of.file);
      const ui = { ...core.ui(), handMoment: null, handDetail, handFocus };
      bind(file.elements, { screen: HAND, state, ui, file, carried: of.file });
      return file.elements;
    };
    const results: string[] = [];
    for (const [i, key] of both.entries()) {
      const ready = i < TOOLS.length;
      for (const charged of CHARGED) state.charges[charged] = ready ? ONE : NONE;
      const elements = draw(null, null);
      const tools = elements.filter((el) => isTool(el) && !el.hidden);
      const tool = tools.find((el) => toolOf(el) === key)!;
      const cards = elements.filter((el) => isCard(el) && !el.hidden);
      const h = { at: of.name, of, elements, cards, tools, page: elements.find((el) => el.name === PAGE)!.box! };
      const word = toolTold(state, hand)[key];
      expect(word).toBe(ready ? 'ready' : 'used');
      const detail = { tool: tool.name };
      const hold = draw(detail, null);
      const focused = draw(null, detail);
      expect(hold).toEqual(focused);
      expect(hold.slice(NONE, -ONE)).toEqual(elements);
      const sheet = hold[hold.length - ONE]!;
      const plan = exactPlate(h, tool, word, sheet, missing);
      if (plan.named) named += ONE;
      if (of.family === 'computer' && of.size === '_t125' && ready) expect(plan.named).toBeNull();
      counts.set(plan.where, (counts.get(plan.where) ?? NONE) + ONE);
      results.push(key + (ready ? '+' : '-') + ':' + plan.where);
      if (of.family === 'ipad' && of.size === '') {
        expect(plan.where).toBe(['reroll', 'hold'].includes(key) ? 'left' : 'right');
        // A visible child just inside that rectangle, even under a small parent outside it, vetoes the move.
        const { x, y } = plan.box;
        const guard: LayoutElement = { name: 'lesson', part: 'plate.lesson', box: [x, y - ONE, ONE, ONE],
          children: [{ name: 'lesson edge', box: [NONE, ONE, ONE, ONE], part: 'plate.lesson.stud' }] };
        const obstructed = [...elements, guard];
        const original = handDetail(obstructed, { state, file: of.file }, detail)!;
        const check = exactPlate({ ...h, elements: [...elements, guard] }, tool, word, original, missing);
        expect(check.where).toBe('no room');
        expect(rect(original)).toEqual(plan.above);
        blocked += ONE;
      }
    }
    expect(results.length).toBe(both.length);
    record.push(of.family + (of.size || '_t100') + ' ' + results.join(' '));
  }
  expect(blocked).toBe(both.length);
  expect([...counts.values()].reduce((a, n) => a + n, NONE)).toBe(FAMILIES.length * 3 * both.length);
  for (const kind of ['legacy', 'above', 'left', 'right', 'no room']) expect(counts.get(kind) ?? NONE, kind).toBeGreaterThan(NONE);
  console.info('[hand-detail] +ready -used ' + JSON.stringify(Object.fromEntries(counts)) + ' blocked=' + blocked + '\n' + record.join('\n'));
  expect(named).toBe(24);
  expect(missing).toEqual([]);
}, G2_READS_FILES_MS);
