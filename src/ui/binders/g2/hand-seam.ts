// 037:4,8; 038; 057. Only the resting rows. The keyed gain names the
// mutation before a pick; hand-read owns the stage, benefit and full list.
import { settingNumber } from '../../../data/index';
import { itemCard, legalPicks } from '../../../sim/cards/hand';
import type { State } from '../../../sim/contract/types';
import { HAND_STANDARD, runScreen } from '../../flow';
import { itemOf } from '../../item-art';
import { COMMITTED, frameIn } from '../../kit-register';
import inputs from '../../lay-hand.inputs.json';
import type { LayoutElement, LayoutFile } from '../../layouts';
import { linesTold } from '../../line-break';
import { saidBy, wordWidth } from '../../own-words';
import type { RunUiFacts } from '../../run-moments';
import { sizeAt } from '../../text-size';
import { designBox } from '../../window-rule';
import { hasWords } from '../../words';
import { firstHandLesson } from '../first-hand-lesson';
import { handCards } from '../hand-parts';
import { bindGeneratedFace } from './hand-face';
import { bindGeneratedLesson } from './hand-lesson';

type Face = ReturnType<typeof bindGeneratedFace>[number];
const p = inputs.picks, shape = inputs.families.sideways_phone;
const pad = p.card_pad_pt, gap = p.partner_gap_pt, rise = p.tag_rise_pt;
const clear = inputs.rule.rows_clear_pt;
const box = (b?: number[]) => b?.length === 4 && b.every(Number.isFinite) && b[2] > 0 && b[3] > 0;
const visible = (k: LayoutElement) => !k.hidden && (k.opacity ?? 1) === 1 && box(k.box);

type Lane = {
  children: Record<string, number[]>[];
  variants: { shade: number[]; lines: { text_key: string; box: number[] }[] }[];
};
function laneFits(file: LayoutFile, rows: LayoutElement[]) {
  const lane = (file as LayoutFile & { lessonLane?: Lane }).lessonLane;
  if (!lane || !Array.isArray(lane.children) || lane.children.length !== rows.length
    || !Array.isArray(lane.variants) || !lane.variants.length) return false;
  const keys = new Set<string>();
  return lane.children.every((delta, i) => delta && !Array.isArray(delta) && typeof delta === 'object'
    && Object.entries(delta).every(([k, b]) => /^(0|[1-9]\d*)$/.test(k)
      && rows[i].children![Number(k)] && Array.isArray(b) && box(b)))
    && lane.variants.every(v => v && Array.isArray(v.shade) && box(v.shade)
      && Array.isArray(v.lines) && v.lines.length && v.lines.every(line => {
        if (!line || !Array.isArray(line.box) || !box(line.box) || !hasWords(line.text_key)
          || keys.has(line.text_key)) return false;
        keys.add(line.text_key);
        return true;
      }));
}

// Lesson patches address original child indices. A missing or reordered
// specimen is not a licence to take a style or an art box from another row.
function specimen(row: LayoutElement) {
  const kids = row.children;
  if (!visible(row) || row.off || row.state || row.pin !== 'centre' || row.part !== 'card.frame.default'
    || !kids?.every(visible) || ![8, 9].includes(kids.length) || row.box![2] !== shape.card_pt[0]) return false;
  const [kind, well, art] = kids, [title, rank, effect, tag] = kids.slice(-4);
  const own = row.name.slice('card '.length);
  const ends = ['kind word', 'well', 'art', ...kids.slice(3, -4).map((_, i) => 'evo ' + (i + 1)), 'name', 'rank', 'line'];
  return ends.every((s, i) => kids[i].name === own + ' ' + s) && tag.name.startsWith('badge ')
    && kind.style === 'ink_tag' && kind.size === p.kind_pt && kind.line_height === 1
    && well.part === 'well.art' && well.box![2] === shape.icon_pt && well.box![3] === shape.icon_pt
    && !!art.picture && art.fit === 'contain' && itemOf(art.picture) === title.name_id
    && art.box![2] === shape.icon_pt - 2 * clear && art.box![3] === art.box![2]
    && title.style === 'ink_name' && title.size === shape.name_pt && title.line_height === 1
    && rank.children?.length === settingNumber('rank_cap') && effect.style === 'ink_text'
    && effect.size === shape.line_pt && effect.line_height === p.line_height;
}

function width(el: LayoutElement, file: LayoutFile) {
  if (!saidBy(el) || (el.text_key && !hasWords(el.text_key))) return Infinity;
  return wordWidth(el, file) ?? Infinity;
}

// Ask for all rows, not a truncated prefix. Reuse the same breaker as
// compose; a wide token, lost word or extra line declines the whole hand.
function block(el: LayoutElement, file: LayoutFile, x: number, y: number, w: number, limit: number) {
  const size = sizeAt(el, file), line = size * (el.line_height ?? 1);
  const lines = width(el, file) <= w ? 1 : limit;
  const h = Math.ceil(lines * line * 10 - 1e-6) / 10;
  const part = { ...el, box: [x, y, w, h], lines };
  const text = saidBy(el);
  const rows = lines === 1 ? [text] : linesTold(part, file, text);
  const plain = (s: string) => s.replace(/\u00a0/g, ' ').replace(/\u2060/g, '');
  if (!rows?.length || rows.length > limit || plain(rows.join(' ')) !== plain(text)
    || !Number.isFinite(width(el, file)) || rows.some(s => (wordWidth(el, file, s) ?? Infinity) > w)) return null;
  return part;
}

function lay(f: Face, file: LayoutFile): LayoutElement | null {
  const { row, title, kind, effect, pips, tags, partners, evo, art, mount } = f;
  const [, , w, h] = row.box!, room = w - 2 * pad;
  const frame = frameIn(COMMITTED, row.part!, row.slice_pt);
  if (!frame || !(frame.band > 0 && frame.band + clear <= pad) || !evo || !partners.length
    || itemOf(art.picture!) !== f.facts.card.item
    || partners.some((el, i) => itemOf(el.picture!) !== f.facts.partners[i])) return null;
  const children: LayoutElement[] = [];
  const widths = tags.map(k => width(k, file) + 2 * p.tag_pad_pt + (k.icon ? k.icon_h! + k.gap! : 0));
  const span = widths.reduce((a, b) => a + b, 0) + Math.max(0, tags.length - 1) * p.tag_gap_pt;
  if (!(span <= room)) return null;
  let tx = (w - span) / 2;
  for (const [i, tag] of tags.entries()) {
    children.push({ ...tag, box: [tx, -rise, widths[i], 2 * rise] });
    tx += widths[i] + p.tag_gap_pt;
  }
  const k = kind.box!, well = row.children![1].box!;
  if (width(kind, file) > room || k[1] < rise + clear || k[3] < sizeAt(kind, file)
    || well[1] < k[1] + k[3] + clear) return null;
  children.push({ ...kind, box: [pad, k[1], room, k[3]] });
  // One column for the original well; one for EVO, name and rank. Reserve
  // two lines even for a short title so the bottom of every pip row agrees.
  const top = well[1], side = well[2], left = pad + side + gap, right = room - side - gap;
  const edge = p.partner_pt, pip = p.pip_pt;
  const nameTop = top + edge + gap;
  const name = block(title, file, left, nameTop, right, 2);
  const py = nameTop + 2 * shape.name_pt + gap;
  const zone = Math.max(side, py + pip - top);
  const wy = top + (zone - side) / 2;
  if (!name || sizeAt(evo, file) > edge) return null;
  children.push({ name: f.facts.card.item + ' well', part: row.children![1].part, box: [pad, wy, side, side] },
    { ...art, box: [pad + clear, wy + clear, art.box![2], art.box![3]] });
  const label = Math.ceil(width(evo, file)), strip = label + partners.length * (edge + gap);
  const track = pips.length * (pip + p.pip_gap_pt) - p.pip_gap_pt;
  if (!(Math.max(strip, track) <= right)) return null;
  const start = left + (right - strip) / 2;
  children.push({ ...evo, box: [start, top, label, edge] });
  partners.forEach((el, i) => children.push({ ...el, box: [start + label + gap + i * (edge + gap), top, edge, edge] }));
  name.box[1] += (2 * shape.name_pt - name.box[3]) / 2;
  children.push(name);
  pips.forEach((el, i) => children.push({ ...el, box: [left + (right - track) / 2 + i * (pip + p.pip_gap_pt), py, pip, pip] }));
  // Restore the entire inner width below both columns. Allow the plate's
  // wrapped-ink centring inset between the description and the last line.
  const body = block(effect, file, pad, top + zone + gap, room, shape.line_lines);
  if (!body) return null;
  children.push(body);
  if (mount) {
    const gain = block(mount.gains, file, pad, body.box[1] + body.box[3] + p.tag_pad_pt, room, 1);
    if (!gain) return null;
    children.push(gain);
  }
  if (children.some(el => !visible(el) || el.box![1] + el.box![3] > h - pad)) return null;
  return { name: 'card ' + f.facts.card.item, role: row.role, part: row.part, slice_pt: row.slice_pt,
    pin: row.pin, box: [...row.box!], children };
}

/** On fresh original elements only. Returns a detached lesson-bound list
 * and its three replacement rows. No selector, animation, cosmetic carry or
 * other scale. Null means do not show this sample. The caller still owns
 * the other bands and must run hand-read on the held frame, not here. */
export function planHandSeam(elements: LayoutElement[], file: LayoutFile | null, state: State,
  ui: RunUiFacts): { elements: LayoutElement[]; rows: LayoutElement[] } | null {
  const hand = state.run.overlay;
  if (!file || file.screen_id !== HAND_STANDARD.id || file.screen !== 'Level-up cards, ' + HAND_STANDARD.moment
    || file.shape !== 'sideways_phone' || file.text_scale !== 1 || !Array.isArray(file.elements)
    || !Array.isArray(elements) || elements === file.elements || !Object.hasOwn(file, 'lessonLane')
    || ui.handMode !== 'pick' || ui.handMoment || ui.handFocus || ui.handDetail || ui.handLessonBefore
    || ui.look !== undefined || ui.lesson === undefined || ui.controllerLost || state.run.frozen
    || hand?.kind !== 'hand' || !(state.run.gateTick >= hand.inputFrom)
    || hand.cards.length !== settingNumber('hand_size')) return null;
  const route = runScreen(state, ui);
  if (route.id !== HAND_STANDARD.id || route.moment !== HAND_STANDARD.moment) return null;
  const legal = legalPicks(state);
  if (new Set(hand.cards.map(c => c.item)).size !== hand.cards.length || hand.cards.some(c => {
    if (!c.item || !legal.includes(c.item) || c.held !== false || typeof c.guaranteed !== 'boolean') return true;
    const current = itemCard(state, c.item, c.held, c.guaranteed);
    return c.rank !== current.rank || c.kind !== current.kind || c.isNew !== current.isNew;
  })) return null;

  // Only the generated file is trusted as the source for the lesson deltas.
  // Never patch a caller's list, and never retry on a partly rebound row.
  if (JSON.stringify(elements) !== JSON.stringify(file.elements)) return null;
  const on = structuredClone(elements);
  const rows = handCards(on);
  if (rows.length !== hand.cards.length || new Set(rows.map(r => r.name)).size !== rows.length
    || rows.some(r => !on.includes(r) || !specimen(r)) || !laneFits(file, rows)) return null;
  const due = firstHandLesson(state, ui);
  const lesson = bindGeneratedLesson(on, file, state, ui);
  if (due && (!lesson.length || lesson[0].text_key !== due.keys[0])) return null;
  const above = on.filter(k => /^(relic slot |weapon slot |head |hint)/.test(k.name) || lesson.includes(k));
  const below = on.filter(k => k.kind === 'tool' || k.name.startsWith('tool '));
  if (!above.length || !below.length || ![...above, ...below].every(k => box(k.box))) return null;
  const y = Math.max(...above.map(k => k.box![1] + k.box![3])) + clear + rise;
  const end = Math.min(...below.map(k => k.box![1])) - clear;
  const safe = designBox(file.shape);
  let left = safe.x + clear;
  for (const row of rows) {
    if (!specimen(row)) return null;
    const [x, top, w, h] = row.box!;
    if (x < left || top < y || top + h > end || x + w > safe.x + safe.width - clear) return null;
    left = x + w + shape.card_gap_pt;
  }
  const faces = bindGeneratedFace(on, file, state, ui);
  if (faces.length !== rows.length) return null;
  const made: LayoutElement[] = [];
  for (const face of faces) {
    const row = lay(face, file);
    if (!row) return null;
    made.push(row);
    on[on.indexOf(face.row)] = row;
  }
  return { elements: on, rows: made };
}
