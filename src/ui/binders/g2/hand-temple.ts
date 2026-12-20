// Private 037/038 fit, not a layout file or a route. Reserve only BEFORE
// showing the first resting frame. A game already showing the other layout
// must keep it. Nothing here opens the gate, owns focus or gives credit.
import type { CisternDraw } from '../../../app/hand-cistern';
import { settingNumber } from '../../../data/index';
import styles from '../../../data/ui/styles.json';
import { toolTold, type ToolTold } from '../../../sim/cards/told';
import { iconWidth } from '../../beside';
import { bound } from '../../bound';
import type { Line } from '../../card-lines';
import { pctOf } from '../../chest-extras';
import { compose, iconPart, type Composed } from '../../compose';
import { formMoment, HAND_STANDARD } from '../../flow';
import { HAND_DEPTHS } from '../../hand-moment';
import { itemOf, showItem } from '../../item-art';
import { COMMITTED, frameIn, wellOf } from '../../kit-register';
import inputs from '../../lay-hand.inputs.json';
import { loadedLayout, type LayoutElement as E, type LayoutFile } from '../../layouts';
import { linesTold } from '../../line-break';
import { LINE_HEIGHT, lineMeasure, saidBy } from '../../own-words';
import { kitInset } from '../../sheet-inset';
import { capsOf } from '../../strip-words';
import { sizeAt } from '../../text-size';
import { designBox, referenceSize, textScales } from '../../window-rule';
import { hasWords, nameOf, words } from '../../words';
import { firstHandLesson, handRoom, handRoomPct } from '../first-hand-lesson';
import { PANE, REASON } from '../hand-detail';
import { handCards, handHeading, handWhole } from '../hand-parts';
import { FIRST, FIRST_CARD, HAND_MOMENTS, platesOf, screens } from '../teach_captions';
import { captureHandFaces } from './hand-face';

type Offer = ReturnType<typeof captureHandFaces>[number];
type Draw = (ordinary: LayoutFile, now: CisternDraw) => LayoutFile;
const { rule, picks, floors } = inputs;
const { offset, gold_w, dark_w } = styles.focus_ring;
const clear = rule.rows_clear_pt, gap = picks.tag_gap_pt, space = offset + gold_w + dark_w + clear;
const family = 'ipad', safe = designBox(family), ref = referenceSize(family);
const scale = Math.max(...textScales()), size = pctOf(scale);
const centre = safe.x + safe.width / 2;
const w = (a: E) => a.box![2]!, h = (a: E) => a.box![3]!, foot = (a: E) => a.box![1]! + h(a);
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const plain = (s: string) => s.replace(/[\s\u2060]+/gu, ' ').trim();
const label = ({ key, vars }: Line): E => ({ name: key, text_key: key, vars: { ...vars } });
const key = (text_key: string): E => ({ name: text_key, text_key });
const total = (a: E[], air: number) => a.reduce((s, e) => s + w(e) + air, -air);
const parts = (e: E) => e.children ?? [];
const shown = (e: E) => !e.hidden && (e.opacity ?? 1) > 0;
function span(e: E, file: LayoutFile) {
  const text = saidBy(e), face = lineMeasure(e.style, undefined, e.tracking_em);
  if (!text || !face || (e.text_key && !hasWords(e.text_key))) return Infinity;
  return Math.ceil(face(text, sizeAt(e, file)));
}
function line(file: LayoutFile, source: E, pattern: E, room: number, icon = false) {
  const { style, size, scales, line_height } = pattern;
  const el: E = { ...source, style, size, scales, line_height, align: 'center', lines: 1 };
  const measure = lineMeasure(style), text = saidBy(el), px = sizeAt(el, file);
  const pitch = px * (line_height ?? LINE_HEIGHT);
  if (!measure || !text || !Number.isFinite(span(el, file)) || px < floors.text_pt) return null;
  let taken = 0;
  if (icon && pattern.icon && pattern.icon_h) {
    el.icon = pattern.icon; el.icon_h = pattern.icon_h; el.gap = pattern.gap ?? gap;
    taken = iconWidth(COMMITTED, { part: iconPart(el.icon), pt: 1 }, el.icon_h) + el.gap;
  }
  if (!(room > taken)) return null;
  el.box = [0, 0, room, pitch];
  if (measure(text, px) <= room - taken) return el;
  // The carrier's own breaker returns the full count. Extra balanced
  // lines are a trial, not approval to change the wide-card line limit.
  el.lines = 2;
  const rows = linesTold(el, file, text, taken);
  if (!rows?.length || plain(rows.join(' ')) !== plain(text) || rows.some(r => measure(r, px) > room - taken)) return null;
  el.lines = rows.length;
  el.box[3] = rows.length * pitch;
  return same(rows, linesTold(el, file, text, taken)) ? el : null;
}

// The open pane may be missing either foot. Take the patterns, including
// the picture and the horseshoe, from the unbound whole of this held form.
function column(file: LayoutFile, source: E[], row: E, offer: Offer, width: number, height: number) {
  const { card, mount, partners } = offer;
  const frame = row.part && frameIn(COMMITTED, row.part, row.slice_pt);
  const pad = Math.ceil(kitInset(row, file)), inner = width - pad * 2;
  const base = parts(row), well = base.find(e => e.part === 'well.art');
  const art = base.find(e => e.name.endsWith(' art')), rank = base.find(e => e.name.endsWith(' rank'));
  const name = source.find(e => e.name_id), body = source.find(e => e.name.endsWith(' stat 1'));
  const picture = source.find(e => e.picture && / picture \d+$/.test(e.name));
  const gain = source.find(e => e.text_key === 'run.card.mutation_line');
  const partner = source.find(e => e.text_key?.startsWith('run.card.partner_'));
  const badges = base.filter(e => e.name.startsWith('badge ') && shown(e));
  const [kind, ...tags] = badges;
  if (!frame || !name || !body || !gain || !partner || !picture?.box || !picture.picture || !card.item ||
      !well?.box || !art?.picture || !art.box || itemOf(art.picture) !== card.item || !rank?.box || w(rank) > inner ||
      partners.length !== 1 || !kind || kind.text_key !== offer.kindKey || !tags.length ||
      !same(tags.map(e => e.text_key), offer.badges) || total(tags, gap) > width - 2 * clear) return null;
  const rise = h(kind) / 2;
  const children: E[] = [];
  let x = (width - total(tags, gap)) / 2;
  for (const tag of tags) {
    children.push({ ...tag, box: [x, -rise, w(tag), h(tag)] });
    x += w(tag) + gap;
  }
  const side = inputs.well.min_pt, rim = art.box[0]! - well.box[0]!;
  const evo: E = { ...key('run.card.partner_evo'), style: 'ink_tag', size: partner.size, scales: partner.scales };
  const across = span(evo, file), edge = w(picture);
  const group = w(kind) + gap + side + gap + Math.max(across, edge);
  const marked = sizeAt(evo, file) + gap + edge;
  if (group > inner || h(kind) > side || marked > side || !(rim > 0 && side > rim * 2)) return null;
  x = (width - group) / 2;
  let y = rise + clear;
  children.push({ ...kind, box: [x, y + (side - h(kind)) / 2, w(kind), h(kind)] });
  x += w(kind) + gap;
  children.push({ ...well, box: [x, y, side, side] },
    { ...art, box: [x + rim, y + rim, side - rim * 2, side - rim * 2] });
  x += side + gap;
  const first = y + (side - marked) / 2;
  const mate: E = { ...picture, name: row.name + ' evo picture',
    box: [x + (across - edge) / 2, first + marked - edge, edge, edge] };
  showItem(mate, partners[0]!);
  if (itemOf(mate.picture!) !== partners[0]) return null;
  children.push({ ...evo, line_height: 1, box: [x, first, across, sizeAt(evo, file)] }, mate);
  y += side + clear;
  const title = line(file, { name: row.name + ' name', name_id: card.item }, name, inner);
  if (!title || title.lines! > 2) return null;
  title.box![0] = pad; title.box![1] = y;
  children.push(title);
  y = foot(title) + clear;
  const marks = parts(rank);
  if (marks.length !== settingNumber('rank_cap') || marks.some((p, i) =>
    p.part !== 'pips' || !p.state?.includes(i < card.rank ? 'filled' : 'empty'))) return null;
  const pips = structuredClone(rank);
  pips.box = [(width - w(rank)) / 2, y, w(rank), h(rank)];
  parts(pips)[card.rank - 1]!.state = 'star filled';
  children.push(pips);
  y = foot(pips) + clear;
  const lines = [line(file, label(offer.effect), body, inner)];
  if (mount) lines.push(line(file, label(mount.gains), gain, inner, true), line(file, label(mount.benefit), partner, inner));
  for (const block of lines) {
    if (!block) return null;
    block.box![0] = pad; block.box![1] = y;
    children.push(block);
    y = foot(block) + clear;
  }
  if (y - clear + pad > height) return null;
  return { ...row, children, box: [0, 0, width, height] };
}

// The fourth target remains the real open-row control. Only the extra
// facts not already on all three faces and an explicit owner go in it.
function inspection(file: LayoutFile, offers: Offer[], source: E[], toolNames: string[]) {
  const small = source.find(e => e.text_key?.startsWith('run.card.partner_'))!;
  const stat = source.find(e => e.name.endsWith(' stat 1'))!;
  const air = kitInset({}, file);
  const strip = (group: E[], style: string, template = small) => {
    const children = group.map(e => {
      const word = { ...e, style, size: template.size, scales: template.scales, line_height: template.line_height };
      return { ...word, box: [0, 0, span(word, file), floors.finger_pt] };
    });
    const width = total(children, air);
    if (!(width + 2 * air <= safe.width)) return null;
    let x = (safe.width - width) / 2;
    for (const e of children) { e.box[0] = x; x += w(e) + air; }
    return children;
  };
  const cards = offers.map(o => {
    if (!o.rankWord || !o.partner) return null;
    const group: E[] = [{ name: 'reading name', name_id: o.card.item! }, label(o.rankWord)];
    if (o.element) group.push(label(o.element));
    if (o.mount) group.push(label(o.mount.stageWord), label(o.mount.name));
    group.push(...o.body.slice(1).map(label), label(o.partner));
    return strip(group, 'small');
  });
  const tools = toolNames.map(n => strip([key('run.card.help_' + n)], 'small', stat));
  if ([...cards, ...tools].some(a => !a)) return null;
  return { cards, tools };
}

function allocate(original: LayoutFile, draw: CisternDraw, widths?: number[]) {
  const { core, state, room, facts, view, flashing, contact } = draw;
  const lay = core.layout(), screen = core.screen(), hand = state?.run.overlay, m = facts.handMoment;
  const ask = screen.id === 'banish_confirm', pick = !ask && facts.handMode === 'pick';
  const source = room.file;
  if (!state || state !== core.state() || facts !== core.ui() || view !== core.view() || flashing !== core.flashing() ||
      core.fixed() || core.halted() || core.holding() || core.asking() || core.refused() !== null || core.review !== null ||
      core.formRefused() !== null || core.banner() !== null || core.fading() !== null || state.run.pause !== null ||
      state.run.frozen || state.run.end !== null || hand?.kind !== 'hand' || hand.handNo !== FIRST ||
      facts.controllerLost || facts.handFocus != null || facts.lesson?.device !== 'touch' || contact === 'mixed' ||
      facts.handOpen == null || !hand.cards[facts.handOpen] || m?.name !== 'rest' || m.before != null ||
      m.parts.swap != null || m.chosen != null || m.parts.tools !== 1 || m.parts.cards.length !== hand.cards.length ||
      m.parts.cards.some(c => c.light !== 1 || c.rise !== 1 || c.fall !== 0 || c.pulse != null) ||
      state.xp.handQueue.length || (facts.handChain?.to ?? 1) !== 1 ||
      hand.cards.length !== settingNumber('hand_size') || new Set(hand.cards.map(c => c.item)).size !== hand.cards.length ||
      hand.cards.some(c => !c.item || !c.isNew || c.held || c.rank !== 1) || (hand.banishAsk !== null) !== ask ||
      (!ask && (screen.id !== HAND_STANDARD.id || screen.moment !== (pick ? HAND_STANDARD.moment : 'hand_pick_' + facts.handMode))) ||
      !screen.moment || source === original || source.shape !== family || source.text_scale !== scale ||
      lay.family !== family || lay.pxPerUnit !== ref.pxPerPt || lay.widthPx !== ref.width * lay.pxPerUnit ||
      lay.heightPx !== ref.height * lay.pxPerUnit || lay.block.x !== safe.x * lay.pxPerUnit || lay.block.y !== safe.y * lay.pxPerUnit ||
      core.store.textSizePct() !== size ||
      source !== loadedLayout(screen.id, formMoment(screen.id, screen.moment, family, size), family, size)) return null;
  const base = loadedLayout(screens[0], HAND_MOMENTS.first, family, handRoomPct());
  const lesson = loadedLayout(screens[0], HAND_MOMENTS.first, family, size);
  const standard = loadedLayout(HAND_STANDARD.id, HAND_STANDARD.moment, family, size);
  if (!base || !lesson || !standard || (pick && firstHandLesson(state, facts)?.keys[0] !== FIRST_CARD)) return null;
  let missing = false;
  const held = (moment: string) => {
    const file = loadedLayout(screen.id, moment, family, size);
    if (file && room.sibling(moment) === file) return file;
    missing = true;
    return null;
  };
  if (!same(original, bound(screen.id, source, state, facts, true, held, view, flashing)) || missing) return null;
  const roots = structuredClone(original.elements);
  const overlay = ask ? roots.splice(roots.findIndex(e => e.dim === 'panel')) : [];
  const template = handWhole(source.elements)?.whole;
  const pane = handWhole(roots)?.whole, rows = handCards(roots), offers = captureHandFaces(state);
  const toolNames = inputs.tools.order as (keyof ToolTold)[];
  const tools = roots.filter(e => e.kind === 'tool' && shown(e));
  const told = toolTold(state, hand);
  if (!template?.children || !pane || pane.name !== PANE || pane.control !== 'card:' + facts.handOpen ||
      rows.length !== offers.length || tools.length !== toolNames.length ||
      tools.some((e, i) => e.name !== 'tool ' + toolNames[i] || !parts(e).some(k => k.part?.startsWith('badge.count'))
        || parts(e).some(k => k.part?.startsWith('key.'))) ||
      toolNames.some(n => REASON[told[n]](n) !== null)) return null;
  const strips = inspection(source, offers, template.children, toolNames);
  if (!strips) return null;
  const detail = facts.handDetail;
  const selected = detail && 'tool' in detail ? strips.tools[tools.findIndex(e => e.name === detail.tool)]
    : strips.cards[detail && 'card' in detail ? detail.card : facts.handOpen];
  if (!selected || (detail && !contact)) return null;
  const owed = handRoom(base);
  const plates = platesOf(roots), given = platesOf(lesson.elements)[0];
  if (!given || given.lines.length !== 1 || given.lines[0]?.text_key !== FIRST_CARD || !owed ||
      plates.length !== (pick ? 1 : 0) || (pick && !same(plates[0]!.plate, given.plate))) return null;
  const plate = structuredClone(given.plate), line = given.lines[0]!;
  const title = pick ? handHeading(roots)[0] : structuredClone(handHeading(standard.elements)[0]);
  const xp = roots.find(e => e.part === 'bar.xp.track');
  const slots = roots.filter(e => /^(weapon|relic) slot /.test(e.name) && shown(e));
  if (!title?.box || !xp?.box || !slots.length || roots.some(e => e.pin === 'top' && shown(e)) ||
      span(title, source) > w(title) || span(line, source) > w(line)) return null;
  const caps = capsOf(sizeAt(title, source), styles.styles.title.weight);
  const ink = capsOf(sizeAt(line, source), styles.styles.small_bold.weight);
  if (!caps || !ink) return null;
  const y = foot(xp) + inputs.heading.clear_pt;
  title.box = [centre - w(title) / 2, y, w(title), h(title)];
  const margin = y + (h(title) - caps) / 2;
  const shade: E = { name: 'head plate', box: [...title.box], fill: picks.plate_fill, radius: picks.plate_radius_pt };
  const level: E = { name: 'head pill', part: 'pill.dark', style: 'number', size: picks.pill_letters_pt,
    scales: true, text_key: 'run.hud.level', vars: { run_level: state.xp.level } };
  const wide = span(level, source) + 2 * picks.pill_pad_pt * scale;
  if (wide > inputs.heading.plate_max_pt || margin < lay.insetsPx.bottom / lay.pxPerUnit + rule.inset_plus_pt) return null;
  level.box = [centre - wide / 2, foot(title) + clear, wide, sizeAt(level, source) + 2 * picks.shade_pad_pt[1]!];
  plate.box![1] = foot(level) + clear;
  const air = plate.box![1]! + line.box![1]! + (h(line) - ink) / 2 - foot(level);
  const top = Math.max(foot(plate) + owed, Math.max(...slots.map(foot)) + clear);
  const count = ref.height - margin - Math.max(...tools.map(h));
  if (air < space || tools.some(e => h(e) !== h(tools[0]!))) return null;
  for (const t of tools) t.box![1] = count;
  pane.box = [safe.x, count - air - floors.finger_pt, safe.width, floors.finger_pt];
  delete pane.part; delete pane.slice_pt;
  pane.fill = picks.shade_fill; pane.radius = picks.plate_radius_pt; pane.children = selected;
  const rise = h(parts(rows[0]!).find(e => e.name.startsWith('badge '))!) / 2;
  const height = pane.box[1]! - space - top - rise;
  if (height < floors.finger_pt) return null;
  const available = safe.width - (rows.length - 1) * space;
  let spent = 0;
  const cards: E[] = [];
  for (const [i, row] of rows.entries()) {
    const least = widths?.[i] ?? inputs.well.min_pt + 2 * Math.ceil(kitInset(row, source));
    const most = widths?.[i] ?? available - spent;
    for (let width = least; width <= most; width++) {
      const made = column(source, template.children, row, offers[i]!, width, height);
      if (!made) continue;
      made.box = [spent + i * space, top + rise, width, height];
      cards.push(made);
      spent += width;
      break;
    }
    if (cards.length !== i + 1) return null;
  }
  if (spent > available) return null;
  // The surplus stays as common outside air; widening a narrow fit can
  // itself change the sentence break. Keep the measured solution intact.
  for (const card of cards) card.box![0] = card.box![0]! + safe.x + (available - spent) / 2;
  const header: E[] = [];
  for (const e of roots) {
    if (rows.includes(e) || e === pane || tools.includes(e) || e === plates[0]?.plate ||
        e.name.startsWith('detail ') || e.name.startsWith('title banner ')) continue;
    if ((e.depth === HAND_DEPTHS.rest || e.depth === HAND_DEPTHS.strike) && e.box) {
      e.box[0] = title.box[0]!;
      e.box[1] = y + e.box[1]! - handHeading(original.elements)[0]!.box![1]!;
    }
    if (e.depth === HAND_DEPTHS.overWords || e.depth === HAND_DEPTHS.behindPip) continue;
    header.push(e);
  }
  const prompt = roots.find(e => e.text_key?.startsWith('run.card.pick_'));
  let hint = plate;
  if (!pick) {
    if (!prompt || span(prompt, source) > w(plate) - 2 * picks.plate_pad_pt[0]!) return null;
    hint = { ...prompt, box: [...plate.box!], fill: picks.shade_fill, radius: picks.plate_radius_pt };
  }
  const over = roots.filter(e => e.depth === HAND_DEPTHS.overWords);
  const pulse = roots.filter(e => e.depth === HAND_DEPTHS.behindPip);
  const file = { ...original, elements: [...header, shade, title, ...over, level, hint, ...cards, pane, ...pulse, ...tools, ...overlay] };
  const page = compose(file, lay, { overScene: true, words, nameOf, deviceScale: core.window().deviceScale, scroll: {},
    shut: core.shut, cut: p => COMMITTED.parts[p] !== undefined, well: (p, r) => wellOf(COMMITTED, p, r),
    iconWidth: (p, height) => iconWidth(COMMITTED, p, height) });
  const targets = (p: Composed) => p.controls.map(t => [t.name, t.drawn, t.hit]);
  if (!ask) {
    const boxes = page.controls.map(t => t.hit);
    const k = lay.pxPerUnit;
    if (boxes.some((a, at) => a.width < floors.finger_pt * k || a.height < floors.finger_pt * k ||
      boxes.slice(at + 1).some(b => a.x < b.x + b.width && b.x < a.x + a.width &&
        a.y < b.y + b.height && b.y < a.y + a.height))) return null;
    const body = page.controls.filter(e => e.id.startsWith('card:'));
    if (body.length !== cards.length + 1 || body.some(e => e.over.some(i => i.alpha > 0 &&
      i.kind === 'text' && (i.clip || (i.fit ?? 1) < 1 || (i.told?.length ?? 1) > i.lines)))) return null;
  }
  if (contact) {
    const { frame, page: previous, taps, rest } = contact;
    if (!previous || !rest.enabled || taps.other(rest.pointer) || !same(targets(page), targets(previous))
        || (pick && !frame?.current(source, previous))) return null;
    const tap = taps.waiting(rest.pointer);
    const target = previous.controls.find(t => t.id === rest.id && t.enabled && !t.unseen && (!tap ||
      (tap.id === rest.id && tap.screen === screen.id + '/' + screen.moment && tap.x >= t.hit.x && tap.y >= t.hit.y &&
      tap.x < t.hit.x + t.hit.width && tap.y < t.hit.y + t.hit.height)));
    if (!target || (detail && ('card' in detail ? rest.id !== 'card:' + detail.card : target.name !== detail.tool))) return null;
  }
  return { file, widths: cards.map(w), geometry: targets(page) };
}

// The caller owns the standing picture. A previous hand page or an
// existing press vetoes allocation, even before its long-read threshold.
export function reserveTemple(original: LayoutFile, draw: CisternDraw, standing: Composed | null): Draw | null {
  if (standing || draw.contact || draw.facts.handDetail || draw.facts.handMode !== 'pick') return null;
  try {
    const initial = allocate(original, draw);
    if (!initial) return null;
    const { widths, geometry } = initial;
    const { core, state, facts } = draw, lay = core.layout();
    const stamp = () => JSON.stringify([lay, state?.run.overlay?.kind === 'hand' && state.run.overlay.cards,
      state?.charges, facts.toolKeys, facts.look, facts.handChain]);
    const saved = stamp();
    return (ordinary, now) => {
      if (core !== now.core || state !== now.state || facts !== now.facts || core.layout() !== lay || stamp() !== saved) return ordinary;
      try {
        const made = allocate(ordinary, now, widths);
        return made && same(geometry, made.geometry.slice(0, geometry.length)) ? made.file : ordinary;
      } catch { return ordinary; }
    };
  } catch { return null; }
}
