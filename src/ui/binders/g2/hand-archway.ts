// 037:4,8; 038:3; 057. First earned, generated sideways hand at the
// largest Text size. A detached row only. No selection, credit or rail.
import { settingNumber } from '../../../data/index';
import rules from '../../../data/ui/rules.json';
import styles from '../../../data/ui/styles.json';
import { itemCard, legalPicks } from '../../../sim/cards/hand';
import type { State } from '../../../sim/contract/types';
import { iconWidth } from '../../beside';
import { iconPart } from '../../compose';
import ink from '../../face-ink.json';
import { HAND_STANDARD, runScreen } from '../../flow';
import { HAND_DEPTHS } from '../../hand-moment';
import { COMMITTED, frameIn } from '../../kit-register';
import { loadedLaid } from '../../laid';
import standard from '../../laid/level_up/hand_standard_sideways_phone_t150.json';
import inputs from '../../lay-hand.inputs.json';
import type { LayoutElement, LayoutFile } from '../../layouts';
import { linesTold } from '../../line-break';
import { saidBy, wordWidth } from '../../own-words';
import type { RunUiFacts } from '../../run-moments';
import { referenceLayout } from '../../status-row-bar';
import { sizeAt } from '../../text-size';
import { designBox, type Rect, type WindowLayout } from '../../window-rule';
import { hasWords } from '../../words';
import { handCards } from '../hand-parts';
import { FIRST_CARD } from '../teach_captions';
import { bindGeneratedFace } from './hand-face';
import { bindGeneratedLesson } from './hand-lesson';
import type { HandToolInput } from './hand-quote';

type Face = ReturnType<typeof bindGeneratedFace>[number];
const family = 'sideways_phone';
const { picks: p, rule, families: { sideways_phone: phone } } = inputs;
const ring = styles.focus_ring, focus = ring.offset + ring.gold_w + ring.dark_w;
const gap = rules.shapes[family].gap_min;
const pad = p.card_pad_pt, air = p.step_min_pt, space = p.partner_gap_pt;
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const originalForm = JSON.stringify(standard);

// Opt in only for the settled, held touch form. The ray turn and breathing
// pip may advance between pictures; neither changes a seat or a touch box.
export function settledArchway(file: LayoutFile, state: State, ui: RunUiFacts) {
  const h = state.run.overlay, f = ui.handMoment;
  if (!f || f.name !== 'rest' || f.step !== null || f.steps !== null || f.before !== null ||
      f.chosen !== null || f.by !== null || h?.kind !== 'hand' || h.handNo !== 1 || h.op !== 1 ||
      ui.handFocus != null || ui.handOpen == null || !Number.isInteger(ui.handOpen) || !h.cards[ui.handOpen] ||
      ui.handLessonBefore != null || ui.lesson?.device !== 'touch' || ui.controllerLost ||
      loadedLaid(HAND_STANDARD.id, HAND_STANDARD.moment, family, file.text_scale * 100) !== file ||
      JSON.stringify(file) !== originalForm) return false;
  const { parts, stage } = f;
  return stage.centre === 0 && stage.words?.light === 1 && stage.words.scale === 1 && stage.words.fall === 1 &&
    parts.roll === 1 && parts.tools === 1 && parts.flight === null && !parts.slotLit && parts.swap === null &&
    parts.ring === null && parts.sparks === null && parts.xpPulse === null && parts.cards.length === h.cards.length &&
    parts.cards.every(c => c.light === 1 && c.rise === 1 && c.fall === 0 && c.pulse === null);
}
// Same tenth-point grain as lay-hand. Round requirements UP, not the room.
const up = (n: number) => Math.ceil(n * 10 - 1e-6) / 10;
const wide = (e: LayoutElement, file: LayoutFile, text = saidBy(e)) =>
  text && (!e.text_key || hasWords(e.text_key)) ? wordWidth(e, file, text) ?? Infinity : Infinity;

// Check complete words at the very height and line count we will compose.
// A break at a sentence boundary is not permission to lose punctuation.
function block(e: LayoutElement, file: LayoutFile, w: number, limit: number) {
  const text = saidBy(e), size = sizeAt(e, file), pitch = size * (e.line_height ?? 1);
  if (!(w > 0 && size >= inputs.floors.text_pt && Number.isFinite(wide(e, file)))) return null;
  for (let lines = 1; lines <= limit; ++lines) {
    const part = { ...e, box: [0, 0, w, up(lines * pitch)], lines };
    const told = linesTold(part, file, text) ?? [text];
    const plain = (s: string) => s.replace(/\u00a0/g, ' ').replace(/\u2060/g, '');
    if (told.length === lines && plain(told.join(' ')) === plain(text)
        && told.every(t => wide(e, file, t) <= w)) return part;
  }
  return null;
}

// At a tight break the limiting line is some contiguous run of words.
// Ask the real breaker at those thresholds, not a split from a specimen.
function need(e: LayoutElement, file: LayoutFile, limit: number) {
  const tokens = saidBy(e).split(' '), widths = new Set<number>();
  for (let i = 0; i < tokens.length; ++i) {
    for (let j = i + 1; j <= tokens.length; ++j) widths.add(up(wide(e, file, tokens.slice(i, j).join(' '))));
  }
  return [...widths].sort((a, b) => a - b).find(w => block(e, file, w, limit)) ?? Infinity;
}

function measure(f: Face, source: LayoutElement, file: LayoutFile) {
  const { title, kind, pips, tags, evo, partners, effect, mount } = f;
  const well = source.children!.find(e => e.part === 'well.art')!;
  const art = source.children!.find(e => e.name.endsWith(' art'))!;
  const tag = source.children!.find(e => e.name.startsWith('badge '))!.box!;
  const rise = -tag[1], high = tag[3], side = well.box![2], rim = art.box![0] - well.box![0];
  const frame = frameIn(COMMITTED, source.part!, source.slice_pt);
  const narrow = f.facts.card.kind === 'relic';
  if (!frame || frame.band + air > pad || rise < focus || !tags.length || !evo || !partners.length ||
      !pips[f.facts.card.rank - 1] || !f.facts.card.isNew || narrow === !!mount ||
      side < inputs.well.min_pt || rim <= 0 || art.box![2] < f.art.box![2]) return null;
  const tagWidths = tags.map(e => {
    const icon = e.icon ? iconWidth(COMMITTED, { part: iconPart(e.icon), pt: 1 }, e.icon_h!) + e.gap! : 0;
    return up(wide(e, file) + icon + 2 * p.tag_pad_pt * file.text_scale);
  });
  const span = tagWidths.reduce((a, b) => a + b, 0) + (tags.length - 1) * p.tag_gap_pt;
  const pitch = p.pip_pt + p.pip_gap_pt, track = pips.length * pitch - p.pip_gap_pt;
  const badge = up(wide(evo, file)), strip = badge + partners.length * (p.partner_pt + space);
  const label = up(wide(kind, file)), topH = Math.max(sizeAt(evo, file), p.partner_pt);
  const left = narrow ? Math.max(track, side, span) : side;
  const across = narrow ? air : space;
  const right = Math.max(need(title, file, narrow ? 2 : 1),
    narrow ? Math.max(label, strip) : Math.max(track, label + space + strip));
  const count = phone.line_lines + (narrow ? 1 : 0);
  const minimum = up(2 * pad + Math.max(left + across + right, span, need(effect, file, count),
    mount ? wide(mount.gains, file) : 0));
  if (!Number.isFinite(minimum)) return null;

  function seat(x: number, width: number, area: Rect, px: number) {
    const room = width - 2 * pad, start = pad + left + across, bank = up(room - left - across);
    const name = block(title, file, bank, narrow ? 2 : 1), body = block(effect, file, room, count);
    const gain = mount ? block(mount.gains, file, room, 1) : null;
    if (!name || !body || (mount && !gain) || bank < right || bank > room - left - across + 1e-6) return null;
    // Only the relic's left bank carries its badge. The kind beside it
    // can start at the frame inset without standing under the badge.
    let tx = pad + ((narrow ? left : room) - span) / 2;
    for (const [i, e] of tags.entries()) {
      e.box = [tx, -rise, tagWidths[i], high];
      tx += tagWidths[i] + p.tag_gap_pt;
    }
    const top = up(Math.max(frame!.band, high - rise) + air);
    const wy = top, wx = pad + (left - side) / 2;
    const backing = { ...well, name: f.art.name + ' well', box: [wx, wy, side, side] };
    f.art.box = [wx + rim, wy + rim, art.box![2], art.box![3]];
    const ky = narrow ? up(frame!.band + air) : top;
    const kw = narrow ? bank : bank - space - strip;
    kind.box = [start, ky, kw, sizeAt(kind, file)];
    const ex = narrow ? start + (bank - strip) / 2 : start + bank - strip;
    const ey = narrow ? ky + kind.box[3] + air : top;
    evo!.box = [ex, ey, badge, topH];
    partners.forEach((e, i) => {
      e.box = [ex + badge + space + i * (space + p.partner_pt), ey, p.partner_pt, p.partner_pt];
    });
    const ny = ey + topH + (narrow ? air : space);
    name.box[0] = start;
    name.box[1] = ny;
    const py = narrow ? wy + side + air : ny + name.box[3] + space;
    const pipX = narrow ? pad + (left - track) / 2 : start + (bank - track) / 2;
    pips.forEach((e, i) => { e.box = [pipX + pitch * i, py, p.pip_pt, p.pip_pt]; });
    body.box[0] = pad;
    body.box[1] = Math.max(wy + side, ny + name.box[3], py + p.pip_pt) + space;
    if (gain) {
      gain.box[0] = pad;
      gain.box[1] = body.box[1] + body.box[3] + p.tag_pad_pt;
    }
    // lay-hand's deepest-tail guard, including baseline rounding. Reserve
    // at least the card pad even when a particular last line has no tail.
    const last = gain ?? body, size = sizeAt(last, file);
    const face = ink.weights[String(styles.styles.ink_text.weight) as keyof typeof ink.weights];
    const caps = (Math.round(face.caps * size * px) + 1) / px;
    const under = last.box[3] / 2 - ((caps + (last.lines - 1) * size * last.line_height!) / 2
      + 1 / 2 + Math.max(...Object.values(face.tails)) * size);
    const foot = Math.max(pad, frame!.band + inputs.foot.clear_pt - under + 1 / 10);
    const height = up(rise + last.box[1] + last.box[3] + foot);
    const children = [...tags, kind, backing, f.art, evo!, ...partners, name, ...pips, body, ...gain ? [gain] : []];
    if (!(height <= area.height) || !children.every(e => e.box?.every(Number.isFinite))) return null;
    const row = { ...f.row, name: 'card ' + f.facts.card.item, children,
      box: [x, area.y + rise, width, area.height - rise] };
    return { row, height };
  }
  return { minimum, seat };
}

// area is in design points, AFTER reserving side and bottom focus;
// includes the tags and both inter-card gaps. Caller intersects the
// remaining space of its final header and tools before offering it.
function fit(original: LayoutElement[], file: LayoutFile, state: State, ui: RunUiFacts,
  window: WindowLayout, area: Rect, input: HandToolInput | null, settled: boolean) {
  const h = state.run.overlay, safe = designBox(family), { x, y, width, height } = area;
  if (h?.kind !== 'hand' || h.handNo !== 1 || h.op !== 1 || h.handNo !== state.xp.handsShown ||
      h.banishAsk !== null || !(state.run.gateTick >= h.inputFrom) || state.run.end !== null ||
      state.run.pause !== null || state.run.frozen || ui.handMode !== 'pick' ||
      (settled ? !settledArchway(file, state, ui) : ui.handMoment) ||
      ui.handLessonBefore || ui.controllerLost || ui.look !== undefined || ui.lesson?.device !== 'touch' ||
      input?.lastDevice !== 'pointer' || !input.fingerLast || !same(window, referenceLayout(family)) ||
      original === file.elements || !same(file, standard) || ![x, y, width, height].every(Number.isFinite) ||
      x < safe.x + focus || x + width > safe.x + safe.width - focus || y < safe.y ||
      y + height > safe.y + safe.height - focus || h.cards.length !== settingNumber('hand_size')) return null;
  const screen = runScreen(state, ui);
  if (screen.id !== HAND_STANDARD.id || screen.moment !== HAND_STANDARD.moment) return null;
  const legal = legalPicks(state);
  if (new Set(h.cards.map(c => c.item)).size !== h.cards.length || h.cards.some(c => {
    if (!c.item || !legal.includes(c.item) || c.held !== false || typeof c.guaranteed !== 'boolean') return true;
    const current = itemCard(state, c.item, c.held, c.guaranteed);
    return current.kind !== c.kind || current.rank !== c.rank || current.isNew !== c.isNew;
  })) return null;
  for (const what of [ui.handFocus, ui.handDetail]) {
    if (settled && what && 'tool' in what && !('card' in what) &&
        inputs.tools.order.some(tool => what.tool === 'tool ' + tool)) continue;
    if (what && (!('card' in what) || 'tool' in what || !Number.isInteger(what.card) || !h.cards[what.card])) return null;
  }
  // Core.handFocus can legitimately move the carried hand's open index.
  // It never changes the three simultaneous targets in this row.
  if (ui.handOpen != null && (!Number.isInteger(ui.handOpen) || !h.cards[ui.handOpen])) return null;
  const elements = structuredClone(file.elements);
  const lesson = bindGeneratedLesson(elements, file, state, ui);
  if (lesson.length !== 1 || lesson[0].text_key !== FIRST_CARD || !same(original, elements)) return null;
  const above = elements.filter(e => /^(weapon slot |relic slot |head |hint)/.test(e.name) || lesson.includes(e));
  const below = elements.filter(e => e.name.startsWith('tool '));
  if (y < Math.max(...above.map(e => e.box![1] + e.box![3])) + rule.rows_clear_pt ||
      y + height + focus + gap > Math.min(...below.map(e => e.box![1]))) return null;
  const faces = bindGeneratedFace(elements, file, state, ui), anchors = handCards(file.elements);
  if (faces.length !== h.cards.length) return null;
  const plans = faces.map((f, i) => measure(f, anchors[i], file));
  const minimum = up(plans.reduce((sum, plan) => sum + (plan?.minimum ?? Infinity), 0)
    + (plans.length - 1) * phone.card_gap_pt);
  if (!(minimum <= width)) return null;
  const extra = Math.floor((width - minimum) * 10 / plans.length) / 10;
  let at = x + (width - minimum - plans.length * extra) / 2;
  const rows: LayoutElement[] = [];
  const heights: number[] = [];
  const first = elements.indexOf(faces[0].row);
  for (const [i, plan] of plans.entries()) {
    if (!plan || first < 0 || elements[first + i] !== faces[i].row) return null;
    const w = up(plan.minimum + extra);
    const made = plan.seat(at, w, area, window.pxPerUnit);
    if (!made) return null;
    rows.push(made.row);
    heights.push(made.height);
    elements[first + i] = made.row;
    at += w + phone.card_gap_pt;
  }
  const depth = HAND_DEPTHS.behindPip;
  elements.splice(first + rows.length, 0, { name: depth, depth });
  return { elements, rows, heights, minimum, offers: faces.map(f => f.facts) };
}

// Decide before the first contact. Rebuild from a fresh lesson-bound
// clone on every frame, including a hold. Keep geometry and identity,
// never painted hosts. No partial result or promotion on a stale press.
// The caller still owns the inspect sheet (benefit, stage and evolution).
export function measureHandArchway(original: LayoutElement[], file: LayoutFile, state: State, ui: RunUiFacts,
  window: WindowLayout, area: Rect, input: HandToolInput | null, settled = false) {
  try {
    if (ui.handFocus || ui.handDetail) return null;
    const initial = fit(original, file, state, ui, window, area, input, settled);
    const h = state.run.overlay;
    if (!initial || h?.kind !== 'hand') return null;
    const cards = h.cards.slice();
    const seal = (room: Rect) => JSON.stringify([window, room, h, state.build, state.charges, state.xp,
      state.meta.start.loan, state.meta.level.land, ui.handChain, ui.lessonsSeen]);
    const before = seal(area), slots = JSON.stringify(initial.rows);
    return function bind(on: LayoutElement[], source: LayoutFile, live: State, facts: RunUiFacts,
      layout: WindowLayout, room: Rect, device: HandToolInput | null) {
      try {
        if (source !== file || live !== state || facts !== ui || layout !== window || live.run.overlay !== h ||
            cards.some((card, i) => card !== h.cards[i]) || seal(room) !== before) return null;
        const next = fit(on, source, live, facts, layout, room, device, settled);
        return next && JSON.stringify(next.rows) === slots ? next : null;
      } catch { return null; }
    };
  } catch { return null; }
}
