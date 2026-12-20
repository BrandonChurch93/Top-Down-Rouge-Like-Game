// Private 037/038 measure, not a change to the three-line approval limit.
// Only a credit-bearing, carried SECOND deal at rest. The extra lines are
// a proposal. Use AFTER the untouched binder and BEFORE key/prepareHand.
import { settingNumber } from '../../../data/index';
import styles from '../../../data/ui/styles.json';
import { itemCard } from '../../../sim/cards/hand';
import { toolTold, type ToolTold } from '../../../sim/cards/told';
import type { State } from '../../../sim/contract/types';
import { iconWidth } from '../../beside';
import { bindHud } from '../../bind';
import { bound } from '../../bound';
import type { Line } from '../../card-lines';
import { pctOf } from '../../chest-extras';
import { iconPart } from '../../compose';
import { HAND_STANDARD, runScreen } from '../../flow';
import { itemOf, showItem } from '../../item-art';
import { COMMITTED, frameIn } from '../../kit-register';
import inputs from '../../lay-hand.inputs.json';
import type { LayoutElement as E, LayoutFile, loadedLayout } from '../../layouts';
import { linesTold } from '../../line-break';
import { LINE_HEIGHT, lineMeasure, saidBy } from '../../own-words';
import type { RunUiFacts } from '../../run-moments';
import { kitInset } from '../../sheet-inset';
import { capsOf } from '../../strip-words';
import { sizeAt } from '../../text-size';
import { designBox, referenceSize, textScales, type WindowLayout } from '../../window-rule';
import { hasWords } from '../../words';
import { firstHandLesson, handRoom } from '../first-hand-lesson';
import { REASON } from '../hand-detail';
import { handCards, handHeading, handRestStrip } from '../hand-parts';
import { MUTATION_TAG } from '../level_up';
import { CARD_TOOLS, FIRST, FIRST_CARD, HAND_MOMENTS, platesOf } from '../teach_captions';
import { captureHandFaces } from './hand-face';

interface Frame {
  state: State; ui: RunUiFacts; lay: WindowLayout; file: LayoutFile; carrier: LayoutFile;
  lesson: LayoutFile; reference: LayoutFile; hud: LayoutFile;
}
type Choice = ReturnType<typeof captureHandFaces>[number];
type Read = { by: 'finger' | 'keys' | 'mouse' | 'pad'; clear: boolean; textPct: number };
const { picks: p, floors, rule } = inputs;
const clear = rule.rows_clear_pt, gap = p.tag_gap_pt, pad = p.card_pad_pt;
const { offset, gold_w, dark_w } = styles.focus_ring;
const space = offset + gold_w + dark_w + clear;
const family = 'upright_phone', safe = designBox(family);
const center = safe.x + safe.width / 2;
const foot = (e: E) => e.box![1]! + e.box![3]!;
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const plain = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/g, ' ').trim();
const named = (name: string): E => ({ name, name_id: name });
const key = (text_key: string, vars?: Line['vars']): E => ({ name: text_key, text_key, vars });
const word = (l: Line) => key(l.key, { ...l.vars });
const unit = (file: LayoutFile) => sizeAt({ size: floors.text_pt, scales: true }, file);

// Measure once at the requested size. Do not let a painter fit, ellipsize,
// substitute a missing string or silently change the final line count.
function block(file: LayoutFile, source: E, style: string, width: number, size: number, pitch: number) {
  const text = saidBy(source), measure = lineMeasure(style);
  if (!text || !measure || (source.text_key && !hasWords(source.text_key))
      || !(size >= unit(file) && width > 0 && pitch >= 1)) return null;
  const el: E = { ...source, style, size, scales: false, align: 'center', line_height: pitch, lines: 1,
    box: [0, 0, width, size * pitch] };
  if (measure(text, size) > width) {
    el.lines = 2;
    const rows = linesTold(el, file, text);
    if (!rows?.length || rows.some(s => !(measure(s, size) <= width)) || plain(rows.join(' ')) !== plain(text)) return null;
    el.lines = rows.length;
    el.box![3] = rows.length * size * pitch;
    if (!same(rows, linesTold(el, file, text))) return null;
  }
  return el;
}

// Only the asymmetric details. The stat/description, gain, New and pips
// stay in the three faces, visible even during another card's read.
function band(file: LayoutFile, rows: E[][], leading: number) {
  const inset = kitInset({}, file), width = safe.width - 2 * inset;
  const children: E[] = [];
  let y = inset;
  for (const [i, row] of rows.entries()) {
    const pitch = row.length === 1 ? leading : 1;
    let x = 0;
    const parts: E[] = [];
    for (const source of row) {
      const style = i === 0 ? 'small_gold' : 'small';
      const size = unit(file);
      const w = row.length === 1 ? width : Math.ceil(lineMeasure(style)!(saidBy(source), size));
      const part = block(file, source, style, w, size, pitch);
      if (!part || (row.length > 1 && part.lines !== 1)) return null;
      part.box![0] = x; part.box![1] = y;
      parts.push(part);
      x += w + inset;
    }
    const left = (width - (x - inset)) / 2;
    if (left < 0) return null;
    for (const part of parts) part.box![0] = part.box![0]! + left + inset;
    children.push(...parts);
    y = Math.max(...parts.map(foot)) + clear;
  }
  return { name: 'inspection', role: 'read', box: [safe.x, 0, safe.width, y - clear + inset],
    fill: p.shade_fill, radius: p.plate_radius_pt, children } as E;
}

// Try a physical column at its actual width. Full marked partner group
// alongside the well if possible; a separate row otherwise.
function column(file: LayoutFile, offer: Choice, host: E, width: number, body: number, leading: number): E | null {
  const { card, mount, partners } = offer;
  const frame = host.part && frameIn(COMMITTED, host.part, host.slice_pt);
  const well = host.children?.find(e => e.part === 'well.art');
  const art = host.children?.find(e => e.name.endsWith(' art'));
  if (!card.item || !frame || !(frame.band + clear <= pad) || !well?.box || !art?.picture || !art.box
      || partners.length !== 1 || !offer.badges.length) return null;
  const children: E[] = [], inner = width - 2 * pad, size = unit(file);
  const rise = p.tag_rise_pt * file.text_scale;
  let y = -rise;
  for (const text of [...offer.badges].reverse()) {
    const tag = { ...key(text), name: 'badge ' + text, part: 'pill.dark.plain',
      style: 'badge_gold', size: floors.text_pt, scales: true } as E;
    let taken = 0;
    if (text === MUTATION_TAG) {
      tag.icon = 'icon.horseshoe'; tag.icon_h = size; tag.gap = gap;
      taken = iconWidth(COMMITTED, { part: iconPart(tag.icon), pt: 1 }, size) + gap;
    }
    const span = Math.ceil(lineMeasure(tag.style)!(saidBy(tag), size) + taken + 2 * p.tag_pad_pt * file.text_scale);
    if (!(span <= (y < 0 ? width : inner)) || !hasWords(text) || rise * 2 < size) return null;
    tag.box = [(width - span) / 2, y, span, rise * 2];
    children.push(tag);
    y = foot(tag) + gap;
  }
  y += clear - gap;
  const kind = block(file, key(offer.kindKey), 'ink_tag', inner, size, 1);
  if (!kind || kind.lines !== 1) return null;
  kind.box![0] = pad; kind.box![1] = y; children.push(kind);
  y = foot(kind) + clear;
  const side = inputs.well.min_pt, rim = art.box[0]! - well.box[0]!;
  const evo = key('run.card.partner_evo'), edge = p.partner_pt;
  const mark = Math.ceil(lineMeasure('badge_gold')!(saidBy(evo), size));
  const beside = side + p.partner_gap_pt + mark <= inner;
  if (!(rim > 0 && 2 * rim < side && side <= inner && mark + edge + gap <= inner)) return null;
  const left = beside ? pad : (width - side) / 2;
  const image: E = { name: card.item + ' art', box: [left + rim, y + rim, side - 2 * rim, side - 2 * rim],
    picture: art.picture, fit: art.fit };
  showItem(image, card.item);
  const partner: E = { name: card.item + ' evo', picture: art.picture, fit: art.fit };
  showItem(partner, partners[0]!);
  if (itemOf(image.picture!) !== card.item || itemOf(partner.picture!) !== partners[0]) return null;
  children.push({ name: card.item + ' well', part: well.part, box: [left, y, side, side] }, image);
  const x = beside ? left + side + p.partner_gap_pt : (width - mark - edge - gap) / 2;
  const base = beside ? y + (side - size - gap - edge) / 2 : y + side + clear;
  if (base < y || !hasWords(evo.text_key!)) return null;
  const ground = { name: 'evolution', box: [x, base, mark, size], fill: p.shade_fill };
  children.push(ground, { ...evo, style: 'badge_gold', size, scales: false, line_height: 1, box: [...ground.box] });
  partner.box = beside ? [x + (mark - edge) / 2, base + size + gap, edge, edge] : [x + mark + gap, base, edge, edge];
  children.push(partner);
  y = Math.max(y + side, foot(partner), base + size) + clear;
  const title = block(file, named(card.item), 'ink_name', inner, body, 1);
  if (!title) return null;
  title.name += ' name'; title.box![0] = pad; title.box![1] = y; children.push(title);
  y = foot(title) + (title.lines === 1 ? clear : gap);
  const n = settingNumber('rank_cap'), stride = p.pip_pt + p.pip_gap_pt;
  const span = n * stride - p.pip_gap_pt;
  if (span > inner || card.rank !== 1) return null;
  for (let i = 0; i < n; i++) children.push({ name: 'pip ' + (i + 1), part: 'pips',
    state: i === 0 ? 'star filled' : 'diamond empty', box: [(width - span) / 2 + i * stride, y, p.pip_pt, p.pip_pt] });
  y += p.pip_pt + clear;
  const effect = block(file, word(offer.effect), 'ink_text', inner, body, leading);
  if (!effect) return null;
  effect.box![0] = pad; effect.box![1] = y; children.push(effect);
  y = foot(effect);
  if (mount) {
    const gain = block(file, word(mount.gains), 'ink_text', inner, size, leading);
    if (!gain) return null;
    gain.box![0] = pad; gain.box![1] = y + gap; children.push(gain);
    y = foot(gain);
  }
  return { name: 'card ' + card.item, part: host.part, slice_pt: host.slice_pt, role: 'row',
    children, box: [0, 0, width, y + Math.ceil(frame.band) + clear] };
}

// With a common height, the narrowest full fit for each offer is an
// independent lower bound. Spend any remainder as symmetric outer air.
function row(file: LayoutFile, offers: Choice[], top: number, end: number, body: number, leading: number) {
  const hosts = handCards(file.elements);
  const available = safe.width - (offers.length - 1) * space;
  const rise = p.tag_rise_pt * file.text_scale;
  const height = end - top - rise;
  if (!(height >= floors.finger_pt && available > 0)) return null;
  const minimum = 2 * pad + inputs.well.min_pt;
  const cards: E[] = [];
  let spent = 0;
  for (const [i, offer] of offers.entries()) {
    const ceiling = available - spent - (offers.length - 1 - i) * minimum;
    for (let w = minimum; w <= ceiling; w++) {
      const card = column(file, offer, hosts[i]!, w, body, leading);
      if (!card || foot(card) > height) continue;
      card.box = [spent + i * space, top + rise, w, height];
      cards.push(card);
      spent += w;
      break;
    }
    if (cards.length !== i + 1) return null;
  }
  for (const card of cards) card.box![0] = card.box![0]! + safe.x + (available - spent) / 2;
  return cards;
}

function solve(f: Frame, input: Read, held: typeof loadedLayout): LayoutFile | null {
  const { state, ui, file, carrier, hud, reference, lesson, lay } = f;
  const h = state.run.overlay, m = ui.handMoment, active = ui.handOpen;
  if (!input.clear || input.by !== 'finger' || ui.lesson?.device !== 'touch' || ui.handFocus != null
      || ui.controllerLost || state.run.pause || state.run.frozen || state.run.end || ui.handMode !== 'pick'
      || h?.kind !== 'hand' || h.handNo !== FIRST + 1 || h.banishAsk !== null || !(state.run.gateTick >= h.inputFrom)
      || active == null || !h.cards[active] || m?.name !== 'rest' || m.before != null || m.parts.swap != null
      || m.chosen != null || m.parts.tools !== 1 || m.parts.cards.length !== h.cards.length
      || m.parts.cards.some(c => c.light !== 1 || c.rise !== 1 || c.fall !== 0 || c.pulse != null)
      || !ui.lessonsSeen?.includes(FIRST_CARD) || ui.lessonsSeen.includes(CARD_TOOLS)
      || ui.handChain?.from !== 1 || ui.handChain.to !== 1 || state.xp.handQueue.length
      || h.cards.length !== settingNumber('hand_size') || handCards(file.elements).length !== h.cards.length
      || new Set(h.cards.map(c => c.item)).size !== h.cards.length
      || h.cards.some(c => !c.item || c.kind !== 'weapon' || !c.isNew || c.held || !itemCard(state, c.item, c.held, c.guaranteed).isNew)) return null;
  const due = firstHandLesson(state, ui), screen = runScreen(state, ui);
  const ref = referenceSize(family), k = lay.pxPerUnit;
  if (lay.family !== family || k !== ref.pxPerPt || lay.widthPx !== ref.width * k || lay.heightPx !== ref.height * k
      || lay.block.x !== safe.x * k || lay.block.y !== safe.y * k || lay.block.width !== safe.width * k
      || lay.block.height !== safe.height * k || lay.insetsPx.bottom / k + rule.inset_plus_pt > safe.y
      || screen.id !== HAND_STANDARD.id || screen.moment !== HAND_STANDARD.moment || !screen.moment
      || due?.moment !== HAND_MOMENTS.second || !same(due.keys, [CARD_TOOLS])
      || file.shape !== family || file.text_scale !== textScales().at(-1) || input.textPct !== pctOf(file.text_scale)
      || !same(file, held(screen.id, screen.moment, family, input.textPct))
      || !same(lesson, held('teach_captions', due.moment, family, input.textPct))
      || !same(reference, held('teach_captions', HAND_MOMENTS.first, family, pctOf(textScales()[0]!)))
      || !same(hud, held('hud', 'hud_wave', family, input.textPct))
      || !same(carrier, bound(screen.id, file, state, ui, true)) || platesOf(carrier.elements).length) return null;
  const room = handRoom(reference);
  const units = platesOf(lesson.elements), line = units[0]?.lines[0];
  if (room === null || room <= 0 || units.length !== 1 || units[0]!.lines.length !== 1 || !line?.box
      || line.text_key !== CARD_TOOLS || line.style !== 'small_bold' || !line.lines || line.hidden || line.text !== undefined) return null;
  const text = saidBy(line), size = sizeAt(line, file), pitch = size * (line.line_height ?? LINE_HEIGHT);
  const caps = capsOf(size, styles.styles.small_bold.weight);
  const rows = linesTold(line, file, text);
  if (!caps || rows?.length !== line.lines || rows.some(s => lineMeasure(line.style)!(s, size) > line.box![2]!)
      || plain(rows.join(' ')) !== plain(text) || rows.length * pitch > line.box[3]!) return null;
  const plate = structuredClone(units[0]!.plate);
  const ink = line.box[1]! + (line.box[3]! - (rows.length - 1) * pitch - caps) / 2;
  // layPaint inserts depth markers after the dim and beside the title. Follow
  // identity through the verified current tree, never a fixed panel index.
  const roots = structuredClone(carrier.elements);
  const [field, dim] = roots;
  const titles = handHeading(roots), template = handHeading(file.elements);
  const heading = titles[0], original = template[0];
  const solid = (e: E) => !e.hidden && (e.opacity ?? 1) === 1 && !e.clip && e.box?.length === 4
    && e.box.every(Number.isFinite) && e.box[2]! > 0 && e.box[3]! > 0;
  const full = (e: E | undefined) => !!e && solid(e) && e.bleed && same(e.box, [0, 0, ref.width, ref.height]);
  if (!full(field) || !full(dim) || field?.name !== file.elements[0]?.name || dim?.name !== file.elements[1]?.name
      || roots.filter(e => e.dim === 'play').length !== 1 || titles.length !== 1 || template.length !== 1
      || !heading || !original || !solid(heading) || heading.text_key !== 'run.card.title'
      || heading.text !== undefined || heading.style !== 'title' || heading.style !== original.style
      || !heading.size || !Number.isFinite(heading.size) || heading.size <= 0 || heading.size !== original.size
      || heading.scales !== original.scales || sizeAt(heading, file) !== heading.size
      || !hasWords(heading.text_key) || saidBy(heading) !== saidBy(original) || !saidBy(heading)) return null;
  const routes: E[][] = [];
  function visit(list: E[], parents: E[]) {
    for (const e of list) {
      if (e.text_key === 'run.card.title') routes.push([...parents, e]);
      if (e.children) visit(e.children, [...parents, e]);
    }
  }
  visit(roots, []);
  const path = routes[0];
  if (routes.length !== 1 || !path || path.at(-1) !== heading || path[0]?.part !== 'panel.frame'
      || path[0].name !== 'panel' || roots.indexOf(path[0]) <= roots.indexOf(dim!)
      || !path.every(solid)) return null;
  let parentX = 0, parentY = 0, right = ref.width, bottomEdge = ref.height;
  for (const ancestor of path) {
    const [dx, dy, w0, h0] = ancestor.box! as [number, number, number, number];
    if (dx < 0 || dy < 0 || parentX + dx + w0 > right || parentY + dy + h0 > bottomEdge) return null;
    parentX += dx; parentY += dy; right = parentX + w0; bottomEdge = parentY + h0;
  }
  const tools = roots.filter(e => e.kind === 'tool' && !e.hidden);
  if (tools.some(e => !solid(e) || e.box![0]! < safe.x || e.box![1]! < safe.y
      || e.box![0]! + e.box![2]! > safe.x + safe.width || foot(e) > safe.y + safe.height)) return null;
  const order = inputs.tools.order as (keyof ToolTold)[];
  if (!field?.bleed || dim?.dim !== 'play' || !heading?.size || !heading.box || tools.length !== order.length
      || tools.some((e, i) => e.name !== 'tool ' + order[i] || !e.children?.some(k => k.part?.startsWith('badge.count')))) return null;
  const strip = structuredClone(hud.elements.filter(e => e.pin || e.role || e.style));
  bindHud(strip, state);
  const on = handRestStrip(strip);
  const slots = on.filter(e => /^(weapon|relic) slot /.test(e.name));
  const bar = on.find(e => e.part === 'bar.xp.track')!;
  const ceiling = Math.max(...slots.map(foot));
  const counts = Math.min(...tools.map(t => t.box![1]!));
  const bottom = Math.max(...tools.map(foot));
  if (!Number.isFinite(ceiling) || Math.abs(ref.height - bottom - bar.box![1]!) > rule.within_pt) return null;
  const y = ceiling + clear;
  const wide = Math.ceil(lineMeasure(heading.style)!(saidBy(heading), heading.size)) + 2 * p.plate_pad_pt[0]!;
  if (wide > inputs.heading.plate_max_pt) return null;
  heading.box = [center - wide / 2, y, wide, heading.size];
  const shade = { name: 'head plate', fill: p.plate_fill, radius: p.plate_radius_pt, box: [...heading.box] };
  const level = key('run.hud.level', { run_level: state.xp.level });
  const w = Math.ceil(lineMeasure('number')!(saidBy(level), unit(file))) + 2 * p.pill_pad_pt * file.text_scale;
  if (!(w < safe.width)) return null;
  const pill: E = { ...level, name: 'head pill', part: 'pill.dark', style: 'number', size: p.pill_letters_pt, scales: true,
    box: [center - w / 2, foot(heading) + clear, w, unit(file) + 2 * p.shade_pad_pt[1]!] };
  plate.box![1] = foot(pill) + clear;
  const top = foot(plate) + Math.max(room, space);
  const end = counts - ink - clear;
  if (counts - end < space) return null;
  const pattern = handCards(file.elements)[0]?.children?.find(e => e.text_key === 'run.card.partner_evolve');
  if (!pattern?.line_height || !pattern.size || !pattern.scales) return null;
  const leading = pattern.line_height, body = sizeAt(pattern, file);
  const offers = captureHandFaces(state);
  const bands = offers.map(o => {
    if (!o.partner || !o.element || !o.rankWord || o.body.length !== 1 || o.told.ready || o.loan) return null;
    const first = [named(o.card.item!), word(o.rankWord), word(o.element)];
    const second = [word(o.partner)];
    const groups = [first, second];
    if (o.mount) {
      first.push(word(o.mount.stageWord));
      second.unshift(word(o.mount.name));
      groups.push([word(o.mount.benefit)]);
    }
    return band(file, groups, leading);
  });
  const told = toolTold(state, h);
  const helpers = order.map(id => {
    const reason = REASON[told[id]](id);
    return band(file, [[key('run.card.help_' + id)], ...(reason ? [[key(reason)]] : [])], leading);
  });
  const all = [...bands, ...helpers];
  if (all.some(e => !e)) return null;
  const tall = Math.max(...all.map(e => foot(e!)));
  const cards = row(file, offers, top, end - tall - space, body, leading);
  if (!cards) return null;
  const hold = ui.handDetail;
  const selected = hold && 'tool' in hold ? helpers[tools.findIndex(t => t.name === hold.tool)]
    : bands[hold && 'card' in hold ? hold.card : active];
  if (!selected) return null;
  const delta = (tall - foot(selected)) / 2;
  for (const child of selected.children!) child.box![1] = child.box![1]! + delta;
  selected.box = [safe.x, end - tall, safe.width, tall];
  dim.light = settingNumber('level_up_field_light');
  return { ...file, elements: [field, ...on.filter(e => !slots.includes(e)), dim, ...slots,
    shade, heading, pill, ...cards, selected, ...tools, plate] };
}

/** Synchronous: held is the route's current, already loaded originals,
 * not a fetch or a cache of a prior proposal. On null retain the carrier. */
export function cairn(frame: Frame, input: Read, held: typeof loadedLayout): LayoutFile | null {
  try { return solve(frame, input, held); }
  catch { return null; }
}
