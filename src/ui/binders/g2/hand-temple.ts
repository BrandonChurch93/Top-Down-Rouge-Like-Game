// Private 037/038 fit, not a layout file or a route. Reserve only BEFORE
// showing the first resting frame. A game already showing the other layout
// must keep it. Nothing here opens the gate, owns focus or gives credit.
import type { CisternDraw, CisternPress } from '../../../app/hand-cistern';
import type { HandFrame } from '../../../app/hand-submit';
import { settingNumber } from '../../../data/index';
import styles from '../../../data/ui/styles.json';
import { toolTold, type ToolTold } from '../../../sim/cards/told';
import { iconWidth } from '../../beside';
import { bound } from '../../bound';
import type { Line } from '../../card-lines';
import { pctOf } from '../../chest-extras';
import { compose, iconPart, type Composed, type Item } from '../../compose';
import { formMoment, HAND_STANDARD } from '../../flow';
import { HAND_DEPTHS } from '../../hand-moment';
import { itemOf, showItem } from '../../item-art';
import { COMMITTED, frameIn, wellOf } from '../../kit-register';
import inputs from '../../lay-hand.inputs.json';
import { loadedLayout, type LayoutElement as E, type LayoutFile } from '../../layouts';
import { linesTold } from '../../line-break';
import { LINE_HEIGHT, lineMeasure, saidBy } from '../../own-words';
import { kitInset } from '../../sheet-inset';
import { capsOf, hangOf, lineBase, stemRows, tailRow } from '../../strip-words';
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

// capsOnPlates centres a multi-line effect by its ink but leaves the
// horseshoe group at the file's position. Measure after that pass. Reserve
// BOTH the whole text boxes and the outside rows of their painted ink.
function readingRoom(page: Composed, file: LayoutFile, cards: E[], offers: Offer[], k: number, adjust: boolean) {
  for (const [index, card] of cards.entries()) {
    const { mount, effect } = offers[index]!;
    if (!mount) continue;
    const owner = page.controls.find(t => t.name === card.name)?.drawn;
    if (!owner) return false;
    const bands = [effect, mount.gains, mount.benefit].map(({ key, vars }) => {
      const expected = plain(words(key, vars));
      const matches = page.items.filter((i): i is Extract<Item, { kind: 'text' }> => i.kind === 'text' &&
        i.alpha > 0 && i.color.alpha > 0 && plain(i.text) === expected);
      const word = matches[0];
      if (matches.length !== 1 || !word || word.clip || (word.fit ?? 1) < 1 || word.unit !== k) return null;
      const { rect, sizePx, weight, icon } = word, rows = word.told ?? [word.text];
      if (rows.length > word.lines || plain(rows.join(' ')) !== expected ||
          rect.x < owner.x || rect.x + rect.width > owner.x + owner.width) return null;
      const pitch = sizePx * Math.max(1, word.lineHeight);
      const baseline = lineBase({ ...word, rect: { ...rect, height: rect.height - (rows.length - 1) * pitch } }, 1);
      const caps = capsOf(sizePx, weight), stems = stemRows(sizePx, weight);
      if (baseline === null || caps === null || stems === null) return null;
      const middle = rect.y + rect.height / 2;
      const first = word.caps && rows.length === 1 ? Math.round(middle + caps / 2) - (word.lift ?? 0) : baseline;
      const last = Math.ceil(first + pitch * (rows.length - 1));
      // Beside an icon the painter rounds the canvas rather than a point
      // baseline. Reserve a whole point on both sides of that estimate.
      const rounding = icon ? k : 0, centre = middle - (word.iconRise ?? 0);
      const inkFoot = tailRow(last, hangOf(rows[rows.length - 1]!, sizePx, weight) ?? 0) + 1;
      return { top: Math.min(rect.y, first - stems - rounding, centre - (icon?.h ?? 0) / 2),
        bottom: Math.max(rect.y + rect.height, inkFoot + rounding, centre + (icon?.h ?? 0) / 2) };
    });
    const [body, gain, benefit] = bands;
    if (!body || !gain || !benefit || benefit.top < gain.bottom + clear * k) return false;
    const extra = Math.max(0, Math.ceil(body.bottom + clear * k - gain.top));
    if (benefit.bottom + extra > owner.y + owner.height - Math.ceil(kitInset(card, file)) * k) return false;
    if (extra === 0) continue;
    if (!adjust) return false;
    for (const line of [mount.gains, mount.benefit]) {
      const el = parts(card).find(e => e.text_key === line.key);
      if (!el?.box) return false;
      el.box[1] = el.box[1]! + extra / k;
    }
  }
  return true;
}

function allocate(original: LayoutFile, draw: CisternDraw, widths?: number[], witnessed?: (press: CisternPress) => boolean) {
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
  // Opt-in only. Keep the strip's owner and its control. Identify the
  // reading with the same held art as its face instead of a second title.
  if (witnessed && !(detail && 'tool' in detail)) {
    const index = detail && 'card' in detail ? detail.card : facts.handOpen;
    const group: E[] = selected;
    const owner = group[0], art = parts(rows[index]!).find(e => e.name.endsWith(' art'));
    if (!owner?.box || !art?.picture || itemOf(art.picture) !== owner.name_id ||
        owner.name_id !== offers[index]?.card.item) return null;
    const edge = h(owner) - 2 * clear;
    if (edge <= 0 || edge > w(owner)) return null;
    group[0] = { name: art.name, picture: art.picture, fit: art.fit,
      box: [owner.box[0]! + w(owner) - edge, clear, edge, edge] };
  }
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
  const picture = () => compose(file, lay, { overScene: true, words, nameOf, deviceScale: core.window().deviceScale, scroll: {},
    shut: core.shut, cut: p => COMMITTED.parts[p] !== undefined, well: (p, r) => wellOf(COMMITTED, p, r),
    iconWidth: (p, height) => iconWidth(COMMITTED, p, height) });
  if (witnessed && !readingRoom(picture(), file, cards, offers, lay.pxPerUnit, true)) return null;
  const page = picture();
  if (witnessed && !readingRoom(page, file, cards, offers, lay.pxPerUnit, false)) return null;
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
        || (pick && !(witnessed ? witnessed(contact) : frame?.current(source, previous)))) return null;
    const tap = taps.waiting(rest.pointer);
    const target = previous.controls.find(t => t.id === rest.id && t.enabled && !t.unseen && (!tap ||
      (tap.id === rest.id && tap.screen === screen.id + '/' + screen.moment && tap.x >= t.hit.x && tap.y >= t.hit.y &&
      tap.x < t.hit.x + t.hit.width && tap.y < t.hit.y + t.hit.height)));
    if (!target || (detail && ('card' in detail ? rest.id !== 'card:' + detail.card : target.name !== detail.tool))) return null;
  }
  return { file, widths: cards.map(w), geometry: targets(page), page };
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

// One local reservation per game. Arm on the last ordinary entrance AFTER
// kitHolds and seal, before submitting that very frame. Drop on interruption,
// lost kit or any other route. No mutable host, clock or credit lives here.
export function watchTemple(draw: CisternDraw, entering: Composed, raw: HandFrame | null) {
  const { core, state, facts, room: { file: source } } = draw;
  const hand = state?.run.overlay, moment = facts.handMoment;
  const lay = core.layout(), win = core.window();
  if (!state || hand?.kind !== 'hand' || hand.handNo !== FIRST || draw.contact ||
      facts.handDetail || facts.handFocus || facts.handMode !== 'pick' || core.options().reduceMotion ||
      moment?.name !== 'entrance' || moment.step == null || moment.steps !== moment.step + 1 ||
      state.run.gateTick !== hand.inputFrom || lay.family !== family || source.text_scale !== scale ||
      source !== loadedLayout(HAND_STANDARD.id, HAND_STANDARD.moment, family, size) ||
      draw.view !== core.view() || draw.flashing !== core.flashing() || !raw?.current(source, entering)) return null;
  const cards = hand.cards.slice(), run = state.run;
  const forms = () => [handRoomPct(), size].map(p => loadedLayout(screens[0], HAND_MOMENTS.first, family, p));
  const held = forms();
  if (held.some(f => !f)) return null;
  const stamp = () => JSON.stringify([source, lay, win, core.screen(), core.store.textSizePct(),
    hand, state.charges, facts.look, facts.toolKeys, facts.handChain, facts.lesson, facts.lessonsSeen, held]);
  const original = stamp();
  const live = () => state === core.state() && facts === core.ui() && lay === core.layout() &&
    win === core.window() && run === state.run && hand === run.overlay && !core.options().reduceMotion &&
    !facts.controllerLost && !facts.handFocus && facts.handMode === 'pick' && !run.pause && !run.frozen &&
    forms().every((f, i) => f === held[i]) && cards.every((c, i) => c === hand.cards[i]) && stamp() === original;
  type Receipt = { page: Composed; frame: HandFrame; tick: number; intact: () => boolean; fresh: () => boolean };
  let last: Receipt | null = null, active = true, pending: HandFrame | null = null;
  let widths: number[] | undefined, geometry: string | undefined;
  let finger: ((press: CisternPress) => boolean) | null = null;
  const interrupt = () => { active = false; pending = last = finger = null; return null; };
  const paint = (p: Composed) => JSON.stringify([p.items, p.controls, p.scrolls]);
  // current is NEVER extended. Only the completed normal render can witness
  // geometry for the next step, even when the rays have turned since.
  function observe(page: Composed, sealed: HandFrame): HandFrame {
    const bytes = JSON.stringify(page), tick = run.gateTick;
    const intact = () => bytes === JSON.stringify(page);
    const demand = () => JSON.stringify([facts.handOpen, facts.handDetail]);
    const owner = demand();
    const frame: HandFrame = {
      current(file, p) {
        return active && pending === frame && tick === run.gateTick && owner === demand() &&
          sealed.current(file, p) && live() && intact();
      },
      submit(p, surface) {
        last = null;
        let rendered = false, visible = false;
        sealed.submit(p, {
          visible() { return visible = frame.current(source, p) && surface.visible(); },
          render(q) {
            const result = surface.render(q);
            rendered = result === page && q === page && visible;
            return result;
          },
        });
        if (rendered && visible && frame.current(source, p))
          last = { page, frame, tick, intact, fresh: () => sealed.current(source, page) };
        else interrupt();
      },
    };
    pending = frame;
    return frame;
  }
  // Call immediately after the real handRest and taps.begin. The pane can
  // share an id with a row, so remember the hit, not just the action.
  function land(press: CisternPress) {
    const { taps, rest, page, frame } = press, { pointer, id } = rest;
    const tap = taps.waiting(pointer);
    if (!last || !page || !frame || page === entering || last.page !== page || last.frame !== frame ||
        !frame.current(source, page) || !rest.enabled || !tap || tap.id !== id ||
        tap.screen !== core.screen().id + '/' + core.screen().moment) return interrupt();
    const target = [...page.controls].reverse().find(t => t.enabled && !t.unseen &&
      tap.x >= t.hit.x && tap.x < t.hit.x + t.hit.width && tap.y >= t.hit.y && tap.y < t.hit.y + t.hit.height);
    if (!target || target.id !== id) return interrupt();
    const seen = JSON.stringify(tap), open = facts.handOpen;
    finger = p => {
      const now = p.taps.waiting(pointer);
      return open === facts.handOpen && p.taps === taps && p.rest === rest && rest.pointer === pointer && rest.id === id &&
        (!now || (now === tap && JSON.stringify(now) === seen)) &&
        (!facts.handDetail || target.name !== PANE);
    };
    return true;
  }
  function bind(ordinary: LayoutFile, now: CisternDraw, standing: Composed | null, frame: HandFrame | null) {
    try {
      const prior = last;
      if (!active || !prior || prior.page !== standing || prior.frame !== frame || frame !== pending ||
          !prior.intact() || !live() || now.core !== core || now.room.file !== source ||
          facts.handMoment?.name !== 'rest' || now.contact === 'mixed') return interrupt();
      const elapsed = run.gateTick - prior.tick;
      if (elapsed < 0 || elapsed > 1 || (!elapsed && !prior.fresh()) ||
          (standing === entering && (elapsed !== 1 || now.contact))) return interrupt();
      if (!now.contact) finger = null;
      const made = allocate(ordinary, now, widths, p =>
        p.page === standing && p.frame === frame && !!finger?.(p));
      if (!made || (geometry && geometry !== JSON.stringify(made.geometry))) return interrupt();
      widths = made.widths;
      geometry = JSON.stringify(made.geometry);
      const expected = paint(made.page), tick = run.gateTick;
      return {
        laid: made.file,
        // Key, prepareHand, compose and kitHolds in that order before this.
        protect(page: Composed, sealed: HandFrame | null) {
          if (!active || last !== prior || tick !== run.gateTick || !live() || !prior.intact() ||
              !sealed?.current(source, page) || paint(page) !== expected) return interrupt();
          last = null;
          return observe(page, sealed);
        },
      };
    } catch { return interrupt(); }
  }
  return live() ? { frame: observe(entering, raw), bind, land, interrupt } : null;
}
