// 037:4,8; 038:3; 057. Detached interior only. The standing layout owns the
// surrounding bands, press targets, tags and the three widths BEFORE down.
// No second jab, no second mount name. The New tag also says the rank word.
import { settingNumber } from '../../../data/index';
import styles from '../../../data/ui/styles.json';
import { itemCard, legalPicks } from '../../../sim/cards/hand';
import type { State } from '../../../sim/contract/types';
import { iconWidth } from '../../beside';
import { iconPart } from '../../compose';
import { HAND_STANDARD, runScreen } from '../../flow';
import { itemOf } from '../../item-art';
import { COMMITTED, frameIn } from '../../kit-register';
import standard from '../../laid/level_up/hand_standard_sideways_phone_t150.json';
import inputs from '../../lay-hand.inputs.json';
import type { LayoutElement as E, LayoutFile } from '../../layouts';
import { saidBy, wordWidth } from '../../own-words';
import type { RunUiFacts } from '../../run-moments';
import { referenceLayout } from '../../status-row-bar';
import { ascentOf, capsOf, hangOf, inkRow, lineBase, TAIL_CLEAR_PX } from '../../strip-words';
import { sizeAt } from '../../text-size';
import type { WindowLayout } from '../../window-rule';
import { hasWords, words } from '../../words';
import { FIRST_CARD } from '../teach_captions';
import { settledArchway } from './hand-archway';
import { bindGeneratedFace } from './hand-face';
import { bindGeneratedLesson } from './hand-lesson';
import type { HandToolInput } from './hand-quote';

type Face = ReturnType<typeof bindGeneratedFace>[number];
type Placed = E & { box: number[] };
const { picks: p, rule, floors } = inputs;
const pad = p.card_pad_pt, air = p.step_min_pt;
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const placed = (e: E): e is Placed => !!e && !e.hidden && (e.opacity ?? 1) === 1 &&
  e.box?.length === 4 && e.box.every(Number.isFinite) && e.box[2] > 0 && e.box[3] > 0;
const wide = (e: E, file: LayoutFile, text = saidBy(e)) =>
  !text || (e.text_key && !hasWords(e.text_key)) ? Infinity : wordWidth(e, file, text) ?? Infinity;

// Balance by minimising the longer line. A break spends one ordinary
// space, never an unbreakable space. A field requiring more room declines.
function lines(e: E, file: LayoutFile, room: number): E[] {
  const text = saidBy(e);
  if (wide(e, file) <= room) return [e];
  let best = Infinity, cut = -1;
  for (let i = 1; i < text.length - 1; i++) {
    if (text[i] !== ' ') continue;
    const w = Math.max(wide(e, file, text.slice(0, i)), wide(e, file, text.slice(i + 1)));
    if (w < best) { best = w; cut = i; }
  }
  if (best > room) return [];
  return [text.slice(0, cut), text.slice(cut + 1)].map((text, i) => ({
    name: e.name + ' ' + (i + 1), text, size: e.size, scales: e.scales, style: e.style,
  }));
}

// Measure both of the painter's vertical conventions in the reference
// window. Each line owns a full em. Never buy space with a smaller face or
// let a snapped descender reach the next line. A picture keeps its box.
function bounds(e: Placed, file: LayoutFile, origin: number, k: number) {
  const [, y, , h] = e.box, top = (origin + y) * k, height = h * k;
  if (!saidBy(e)) return [[top, top + height], [top, top + height]];
  const weight = (styles.styles as Record<string, { weight?: number }>)[e.style!]?.weight;
  if (!weight) return null;
  const sizePx = sizeAt(e, file) * k, rect = { x: 0, y: top, width: e.box[2] * k, height };
  const base = lineBase({ rect, sizePx, lineHeight: 1, unit: k }, 1);
  const caps = capsOf(sizePx, weight), rise = ascentOf(sizePx, weight);
  if (base === null || caps === null || rise === null) return null;
  const tail = hangOf(saidBy(e), sizePx, weight) ?? 0;
  return [base, inkRow(rect, caps, 0, 1)].map(b => [b - rise, b + tail]);
}

function stack(bands: Placed[][], file: LayoutFile, row: Placed, top: number, k: number, clearance: number) {
  const result: Placed[] = [];
  const edge = (row.box[1] + top) * k;
  let last = [edge, edge], y = top;
  for (const band of bands) {
    const h = Math.max(...band.map(e => e.box[3]));
    for (;;) {
      if (y + h > row.box[3] - pad) return null;
      const across = band.map(e => ({ ...e, box: [e.box[0], y + e.box[1], e.box[2], e.box[3]] }));
      const spans = across.map(e => bounds(e, file, row.box[1], k));
      if (spans.some(v => !v)) return null;
      if (last.every((foot, i) => spans.every(s => s![i][0] >= foot + (result.length ? clearance : 0)))) {
        last = last.map((_, i) => Math.max(...spans.map(s => s![i][1])));
        result.push(...across);
        break;
      }
      // The painter snaps the baseline at the half pixel. Search the next
      // such interval, not a whole point of extra height on each wrap.
      y += 0.5 / k;
    }
    y += h;
  }
  const foot = Math.max(...last) / k - row.box[1];
  return foot + rule.rows_clear_pt <= row.box[3] - frameIn(COMMITTED, row.part!, row.slice_pt)!.band
    ? result : null;
}

// On the narrow card keep its title, main effect, pips and EVO intact.
// The left bank trades the illustration for the partner's full name;
// Jamb must independently reserve the two numerical lines above it.
function relic(f: Face, row: Placed, file: LayoutFile, k: number) {
  const kids = row.children!;
  const art = kids.find(e => e.name === f.art.name), well = kids.find(e => e.part === 'well.art');
  const kind = kids.find(e => e.name === f.kind.name);
  if (!art?.box || !well?.box || !kind?.box || !f.partner || f.partners.length !== 1 ||
      f.facts.card.kind !== 'relic' || !f.facts.card.isNew || f.facts.body.length !== 3 ||
      !f.facts.rankWord || !f.tags.some(e => saidBy(e) === words(f.facts.rankWord!.key, f.facts.rankWord!.vars))) return null;
  const field = { ...f.partner, size: floors.text_pt, scales: true, style: f.effect.style };
  const width = kind.box[0] - air - pad, size = sizeAt(field, file), pitch = size * p.line_height;
  const parts = lines(field, file, width);
  if (!parts.length || parts.length * pitch > well.box[3]) return null;
  const y = well.box[1] + (well.box[3] - parts.length * pitch) / 2;
  const bands: Placed[][] = parts.map(part => [{ ...part, align: 'center', lines: 1, line_height: 1,
    box: [pad, 0, width, size] }]);
  const clearancePx = Math.ceil(rule.rows_clear_pt * k);
  const text = stack(bands, file, row, y, k, clearancePx);
  if (!text || text.some(e => e.box[1] + e.box[3] > well.box![1] + well.box![3])) return null;
  const children: E[] = [];
  for (const e of kids) {
    if (e === well) children.push(...text);
    else if (e !== art) children.push(e);
  }
  return { children, clearancePx };
}

function inside(f: Face, row: Placed, file: LayoutFile, k: number, settled: boolean) {
  const { mount, title, facts, pips, kind, partners, evo, effect, partner } = f;
  if (settled && !mount) return relic(f, row, file, k);
  const { card, element, rankWord } = facts;
  if (!mount || !partner || !evo || !element || !rankWord || !card.isNew || card.kind !== 'weapon' ||
      facts.body.length !== 1 || facts.loan || partners.length !== 1 || !pips[card.rank - 1] ||
      !f.tags.some(e => saidBy(e) === words(rankWord.key, rankWord.vars)) ||
      !saidBy(mount.gains).includes(saidBy(mount.name))) return null;
  const tags = row.children!.filter(e => f.tags.some(t => e.name === t.name));
  const frame = frameIn(COMMITTED, row.part!, row.slice_pt);
  if (!frame || frame.band + rule.rows_clear_pt > pad || !tags.length || !tags.every(placed)) return null;
  const [, , width] = row.box, room = width - 2 * pad;
  const start = Math.max(...tags.map(e => e.box[1] + e.box[3])) + Math.max(air, rule.rows_clear_pt);
  if (start < pad) return null;
  const grade = { name: element.key, text_key: element.key, vars: element.vars,
    style: effect.style, size: floors.text_pt, scales: true };
  const evolution = { ...partner, size: floors.text_pt, scales: true, style: effect.style };
  const a = sizeAt(kind, file), b = sizeAt(title, file);
  const edge = p.partner_pt, step = p.pip_pt + p.pip_gap_pt;
  const stage = mount.stageWord;
  const label = wide(kind, file), mark = wide(evo, file), number = wide(stage, file);
  const name = wide(title, file), elementW = wide(grade, file), track = step * pips.length - p.pip_gap_pt;
  const gap = (room - label - mark - p.partner_gap_pt - edge - number) / 2;
  const join = (room - name - elementW - track) / 2;
  if (!(gap >= air && join >= air && a >= edge && a <= b && p.pip_pt <= b)) return null;
  const one = (e: E, x: number, w: number, h: number): Placed => {
    const size = sizeAt(e, file);
    return { ...e, align: 'center', lines: 1, line_height: 1, box: [x, (h - size) / 2, w, size] };
  };
  const ex = pad + label + gap;
  const bands: Placed[][] = [
    [one(kind, pad, label, a), one(evo, ex, mark, a),
      { ...partners[0], box: [ex + mark + p.partner_gap_pt, 0, edge, edge] },
      one(stage, width - pad - number, number, a)],
    [one(title, pad, name, b), one(grade, pad + name + join, elementW, b),
      ...pips.map((pip, i) => ({ ...pip, box: [width - pad - track + step * i, (b - p.pip_pt) / 2, p.pip_pt, p.pip_pt] }))],
  ];
  for (const field of [effect, mount.gains, mount.benefit, evolution]) {
    const parts = lines(field, file, room);
    if (!parts.length) return null;
    for (const part of parts) bands.push([one(part, pad, room, sizeAt(part, file))]);
  }
  // The two-point exterior guard is independent of inter-line leading.
  // Try that much ink separation first; never go below the kit tail floor.
  for (let px = Math.floor(rule.rows_clear_pt * k); px >= TAIL_CLEAR_PX; px--) {
    const children = stack(bands, file, row, start, k, px);
    if (children) return { children: [...tags, ...children], clearancePx: px };
  }
  return null;
}

// Admit only fresh, detached, already told standing faces. No sample title
// or pending pip can be mistaken for the actual owner's. The caller still
// owes the three-way at-rest fit and the single behindPip anchor.
function matches(row: E, f: Face, file: LayoutFile) {
  const { card } = f.facts;
  const kids = row.children;
  if (!placed(row) || row.role !== f.row.role || row.name !== 'card ' + card.item || row.off || row.control !== undefined ||
      row.part !== f.row.part || row.slice_pt !== f.row.slice_pt || row.pin !== f.row.pin ||
      !kids || !kids.every(placed) || kids.some(e => e.children || e.role || e.control)) return false;
  const expected = [...f.tags, f.kind, f.title, f.art, ...f.partners, ...f.pips, f.effect,
    ...f.evo ? [f.evo] : [], ...f.mount ? [f.mount.gains] : []];
  if (kids.length !== expected.length + 1 || kids.filter(e => e.part === 'well.art').length !== 1) return false;
  let previous = -Infinity;
  for (const e of expected) {
    const found = kids.filter(q => q.name === e.name), q = found[0];
    if (found.length !== 1 || saidBy(q) !== saidBy(e) || q.picture !== e.picture || q.part !== e.part ||
        q.state !== e.state || q.depth !== e.depth || q.at_depth !== e.at_depth || q.style !== e.style ||
        q.icon !== e.icon || sizeAt(q, file) !== sizeAt(e, file)) return false;
    if (f.tags.includes(e)) {
      const taken = e.icon ? iconWidth(COMMITTED, { part: iconPart(e.icon), pt: 1 }, e.icon_h!) + e.gap! : 0;
      const [x, y, w, h] = q.box;
      if (x < pad || x + w > row.box[2] - pad || x < previous + air || y >= 0 || y + h <= 0 || h < sizeAt(e, file) ||
          w < wide(e, file) + 2 * p.tag_pad_pt + taken || q.gap !== e.gap || q.icon_h !== e.icon_h) return false;
      previous = x + w;
    }
  }
  return itemOf(f.art.picture!) === card.item &&
    f.partners.every((e, i) => itemOf(e.picture!) === f.facts.partners[i]);
}

// Probe BEFORE contact. Supply current rows rebound from pristine generated
// elements at every call, just after the lesson and standing allocation.
// Keep only the geometry and deal signature. A null is not a partial read:
// keep the independent fallback, never promote a press already in flight.
export function planHandMantle(file: LayoutFile | null, state: State, ui: RunUiFacts,
  layout: WindowLayout, rows: readonly E[], input: HandToolInput | null, settled = false) {
  const hand = state.run.overlay;
  if (!file || hand?.kind !== 'hand' || hand.handNo !== 1 || ui.handDetail || !Array.isArray(rows) ||
      input?.lastDevice !== 'pointer' || !input.fingerLast || !same(file, standard) ||
      !same(layout, referenceLayout('sideways_phone'))) return null;
  const route = () => runScreen(state, ui);
  const active = () => state.run.overlay === hand && !state.run.frozen && state.run.pause === null &&
    state.run.end === null && state.run.gateTick >= hand.inputFrom && hand.banishAsk === null &&
    hand.handNo === state.xp.handsShown && ui.handMode === 'pick' &&
    (settled ? settledArchway(file, state, ui) : !ui.handMoment) && !ui.handFocus &&
    !ui.handLessonBefore && !ui.controllerLost && ui.look === undefined && ui.lesson?.device === 'touch' &&
    route().id === HAND_STANDARD.id && route().moment === HAND_STANDARD.moment;
  const cards = hand.cards.slice(), legal = legalPicks(state);
  if (!active() || cards.length !== settingNumber('hand_size') || cards.length !== rows.length ||
      new Set(cards.map(c => c.item)).size !== cards.length || cards.some(c => {
        if (!c.item || !legal.includes(c.item) || c.held) return true;
        const now = itemCard(state, c.item, c.held, c.guaranteed);
        return now.rank !== c.rank || now.isNew !== c.isNew || now.kind !== c.kind;
      })) return null;
  const fresh = (source: LayoutFile) => {
    const on = structuredClone(source.elements);
    const refs = bindGeneratedLesson(on, source, state, ui);
    if (refs.length !== 1 || refs[0].text_key !== FIRST_CARD) return [];
    return bindGeneratedFace(on, source, state, ui);
  };
  const first = fresh(file);
  if (first.length !== rows.length || !rows.every(placed)) return null;
  const { safe, pxPerUnit: k } = layout;
  for (const [i, row] of rows.entries()) {
    const [x, y, w, h] = row.box;
    if (!placed(row) || !matches(row, first[i], file) || x * k < safe.x || y * k < safe.y ||
        (x + w) * k > safe.x + safe.width || (y + h) * k > safe.y + safe.height ||
        (i && x < rows[i - 1].box![0] + rows[i - 1].box![2] + rule.rows_clear_pt)) return null;
  }
  const clearance = first.map((f, i) => inside(f, rows[i] as Placed, file, k, settled)?.clearancePx ?? null);
  if (settled ? clearance.some(v => v === null) : clearance.every(v => v === null)) return null;
  const stamp = (r: readonly E[]) => JSON.stringify([r, hand, state.build, state.xp, state.charges,
    state.meta.start.loan, state.meta.level.land, ui.handOpen, ui.handChain, ui.lessonsSeen]);
  const before = stamp(rows);
  return function read(source: LayoutFile | null, now: State, facts: RunUiFacts, window: WindowLayout,
    current: readonly E[], pointer: HandToolInput | null) {
    const detail = facts.handDetail;
    if (!source || source !== file || now !== state || facts !== ui || window !== layout ||
        !same(source, standard) || !same(window, referenceLayout('sideways_phone')) || !active() ||
        pointer?.lastDevice !== 'pointer' || !pointer.fingerLast || !detail || !('card' in detail) ||
        'tool' in detail || !Number.isInteger(detail.card) || !clearance[detail.card] ||
        cards.some((c, i) => hand.cards[i] !== c) || stamp(current) !== before) return null;
    const index = detail.card, row = current[index], face = fresh(source)[index];
    if (!face || !placed(row) || !matches(row, face, source)) return null;
    const stood = inside(face, row, source, k, settled);
    return stood && stood.clearancePx === clearance[index] ?
      { index, row: { ...row, children: stood.children }, clearancePx: stood.clearancePx } : null;
  };
}
