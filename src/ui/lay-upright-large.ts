// The two earned one-open portrait deal. Its caller proves the entrance;
// the ordinary teaching plan, current rider and actual offers own the words.
// Card tops, single open rim, full comparison and stationary reads are
// measured separately. Nothing here chooses a card or awards a lesson.
import type { HandFrame } from '../app/hand-submit';
import styles from '../data/ui/styles.json';
import { settingNumber } from '../data/index';
import { toolTold, type ToolTold } from '../sim/cards/told';
import { bindHud, healthVars } from './bind';
import { bound } from './bound';
import { firstHandLesson, handLessonPlates } from './binders/first-hand-lesson';
import { captureHandFaces } from './binders/g2/hand-face';
import type { TransitDraw, TransitPage } from './binders/g2/hand-transit';
import { oneOpen, REASON } from './binders/hand-detail';
import { handCards, handRestStrip } from './binders/hand-parts';
import { clerestoryLook, MUTATION_TAG, uprightCarrier } from './binders/level_up';
import { CARD_TOOLS, FIRST_CARD, HAND_MOMENTS, platesOf, screens } from './binders/teach_captions';
import type { Line } from './card-lines';
import { pctOf } from './chest-extras';
import { compose, type Composed, type Item } from './compose';
import { iconWidth } from './beside';
import { HAND_STANDARD } from './flow';
import { itemOf, showItem } from './item-art';
import { COMMITTED, frameIn, wellOf } from './kit-register';
import q from './lay-clerestory.inputs.json';
import inputs from './lay-hand.inputs.json';
import { loadedLayout, type LayoutElement as E, type LayoutFile } from './layouts';
import { linesFallen, linesTold } from './line-break';
import { lineMeasure, needOf, saidBy, wordWidth } from './own-words';
import { kitInset } from './sheet-inset';
import { capsOf, deepTail, lineBase } from './strip-words';
import { sizeAt } from './text-size';
import { blockRect, designBox, layoutWindow, pinnedRect, textScales, type Rect } from './window-rule';
import { hasWords, nameOf, words } from './words';

const family = 'upright_phone', safe = designBox(family);
const { picks: p, rule, floors } = inputs;
const clear = rule.rows_clear_pt, focus = styles.focus_ring;
const guard = focus.offset + focus.dark_w + focus.gold_w + clear;
const pad = p.card_pad_pt, pitch = p.line_height;
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const norm = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/g, ' ').trim();
const foot = (e: E) => e.box![1] + e.box![3];
const key = (text_key: string): E => ({ name: text_key, text_key });
const word = (l: Line): E => ({ ...key(l.key), vars: { ...l.vars } });
const named = (name_id: string): E => ({ name: name_id + ' name', name_id });

const middle = safe.x + safe.width / 2;
type Face = ReturnType<typeof captureHandFaces>[number];
type Fit = { laid: LayoutFile; reason?: string; defer: boolean;
  standing: ((page: Composed, frame: HandFrame) => TransitPage | null) | null };

function requireFit(ok: unknown, reason: string): asserts ok {
  if (!ok) throw new Error(reason);
}
function width(e: E, style: string, size: number) {
  const measure = lineMeasure(style);
  requireFit(measure && saidBy(e) && (!e.text_key || hasWords(e.text_key)), 'unmeasured ' + e.name);
  return Math.ceil(measure(saidBy(e), size));
}
// A box gutter isn't necessarily a word space at grown type. Use the
// face itself, with the same fractional grid as the widths below.
function wordGap(style: string, size: number) {
  const measure = lineMeasure(style)!;
  const advance = Math.max(measure(' ', size), measure('A A', size) - measure('AA', size));
  return Math.max(clear, Math.ceil(advance * 16) / 16);
}

// Neither the compositor nor a browser is allowed to shrink a line.
// Ask both wrappers, including the pair before a hanging space.
function label(file: LayoutFile, e: E, style: string, size: number, box: number[], lines = 1, leading = pitch) {
  const out: E = { ...e, style, size, scales: false, align: 'center', line_height: leading, lines, box };
  const s = saidBy(out), measure = lineMeasure(style), demand = needOf(out, file);
  requireFit(s && (!e.text_key || hasWords(e.text_key)) && size >= floors.text_pt && measure && demand
    && demand.lines <= lines && demand.height <= box[3], 'height ' + e.name);
  for (const row of [linesFallen(out, file, s), linesTold(out, file, s)]) {
    const parts = row ?? [s];
    requireFit(parts.length <= lines && norm(parts.join(' ')) === norm(s)
      && parts.every((t, j) => Math.max(measure(t, size, j < parts.length - 1), wordWidth(out, file, t) ?? Infinity) <= box[2]),
    'width ' + e.name);
  }
  return out;
}


function detail(o: Face) {
  requireFit(o.card.item && o.partner && o.rankWord && o.body.length, 'detail facts');
  const title = named(o.card.item), rank = word(o.rankWord), partner = word(o.partner);
  const element = o.element ? [word(o.element)] : [];
  const stats = o.body.slice(1).map(word);
  if (o.mount) {
    requireFit(!stats.length, 'extra mount stats');
    return [[title, rank, word(o.mount.stageWord), word(o.mount.name)],
      [...element, partner], [word(o.mount.benefit)]];
  }
  if (!stats.length) return [[title, rank, ...element], [partner]];
  return [[title, rank, ...element], stats.slice(0, 1), [...stats.slice(1), partner]];
}

// Only the enlarged, height-limited portrait of an ordinary tablet deal.
// Rest is intentional: the route still needs an installed picture during
// the renewed guard, not a fresh entrance or a cold lookup at rest.
function turnedTablet(c: TransitDraw['core']) {
  const win = c.window(), lay = c.layout(), ui = c.ui(), meta = c.state()?.meta;
  return win.touch && win.name === null && lay.family === family && lay.scale > 1
    && meta?.capRow.name === 'ipad' && meta.start.firstRun && !meta.start.modelWay
    && !c.fixed() && !c.review && !ui.handFocus && ui.toolKeys === undefined
    && c.turnsLaid() > 0 && ui.lesson?.device === 'touch' && ui.handMoment?.name === 'rest'
    && ui.handMode === 'pick' && Object.values(win.insets).every(n => n === 0)
    && lay.block.height === lay.safe.height && lay.block.y === Math.round(lay.safe.y)
    && lay.block.x >= lay.safe.x && right(lay.block) <= right(lay.safe)
    && layoutWindow({ ...win, width: win.height, height: win.width }).family === 'ipad'
    && same(lay, layoutWindow(win));
}

export function uprightLargeWindow(c: TransitDraw['core']) {
  if (c.store.textSizePct() !== 150) return false;
  const win = c.window(), carrier = uprightCarrier(win, c.layout());
  if (carrier === 'zero') return true;
  const hand = c.state()?.run.overlay;
  return hand?.kind === 'hand' && hand.handNo === 1 && hand.op === 1
    && (carrier === 'reference' ? win.name === null || win.name === 'phoneUpright' : turnedTablet(c));
}

function rect(e: E): Rect {
  const [x, y, width, height] = e.box!;
  return { x, y, width, height };
}

function build(original: LayoutFile, draw: TransitDraw, redraw: boolean) {
  const { core: c, state, facts: ui, room, view, flashing } = draw;
  const file = room.file, screen = c.screen(), lay = c.layout(), pct = c.store.textSizePct();
  const h = state?.run.overlay, m = ui.handMoment;
  requireFit(state && state === c.state() && ui === c.ui() && view === c.view() && flashing === c.flashing()
    && h?.kind === 'hand' && (h.handNo === 1 || h.handNo === 2) && (redraw ? h.handNo === 2 && h.op === 2 : h.op === 1)
    && h.level === h.handNo + 1 && state.xp.level === h.level && state.xp.handsShown === h.handNo
    && uprightLargeWindow(c) && oneOpen(file.elements) && ui.handOpen != null && !!h.cards[ui.handOpen]
    && ui.handChain?.from === 1 && ui.handChain.to === 1
    && !state.xp.handQueue.length && !state.run.pause && !state.run.frozen && !state.run.end && !h.banishAsk
    && screen.id === HAND_STANDARD.id && screen.moment === HAND_STANDARD.moment
    && !c.fixed() && !c.halted() && !c.holding() && !c.asking() && !c.review && !c.refused() && !c.formRefused()
    && !c.banner() && !c.fading() && !ui.controllerLost && !ui.handFocus && !ui.handLessonBefore && clerestoryLook(ui)
    && ui.lesson?.device === 'touch' && ui.handMode === 'pick' && c.window().touch && draw.contact !== 'mixed'
    && state.run.gateTick >= h.inputFrom && m?.name === 'rest' && !m.before && m.chosen == null && !m.parts.swap
    && m.parts.tools === 1 && m.parts.cards.length === h.cards.length
    && m.parts.cards.every(a => a.light === 1 && a.rise === 1 && !a.fall && a.pulse == null), 'not settled');
  // LR515 rounds the block origin, not the safe box or block height. For
  // a height-limited tablet the computed block can therefore straddle one
  // edge. Measure the paint and hits against the unrounded safe box below.
  const turned = turnedTablet(c);
  requireFit(within(turned ? pinnedRect(lay, safe, 'top') : lay.block, lay.safe)
    && file.shape === family && file.text_scale === textScales()[2] && pctOf(file.text_scale) === pct
    && file === loadedLayout(screen.id, screen.moment, family, pct) && file === room.sibling(screen.moment)
    && same(original, bound(screen.id, file, state, ui, true, room.sibling, view, flashing)), 'wrong carrier');
  const due = firstHandLesson(state, ui);
  const first = h.handNo === 1, teaching = first ? FIRST_CARD : CARD_TOOLS;
  requireFit(due && due.moment === (first ? HAND_MOMENTS.first : HAND_MOMENTS.second)
    && same(due.keys, first ? [FIRST_CARD, CARD_TOOLS] : [CARD_TOOLS])
    && !!ui.lessonsSeen?.includes(FIRST_CARD) === !first && !ui.lessonsSeen?.includes(CARD_TOOLS), 'wrong lesson');
  const lesson = loadedLayout(screens[0], due.moment, family, pct), hud = loadedLayout('hud', 'hud_wave', family, pct);
  requireFit(lesson && hud, 'missing held file');
  const units = platesOf(lesson.elements).filter(u => !u.plate.hidden);
  requireFit(units.length === 1 && units[0].lines.length === 1, 'single lesson only');
  const { plate, lines: [lessonWord] } = structuredClone(units[0]);
  const need = needOf(lessonWord, lesson);
  requireFit(plate.children?.includes(lessonWord) && plate.part === 'plate.lesson'
    && !lessonWord.hidden && !lessonWord.depth && lessonWord.text_key === teaching
    && need?.lines === (first ? 1 : 2) && need.height <= lessonWord.box![3]
    && (linesTold(lessonWord, lesson, saidBy(lessonWord)) ?? [saidBy(lessonWord)])
      .every(t => (wordWidth(lessonWord, lesson, t) ?? Infinity) <= lessonWord.box![2]), 'lesson text');
  const faces = captureHandFaces(state), hosts = handCards(file.elements);
  // Only the earned replacement may mix a first upgrade with fresh offers.
  // Verify the rank against the live build, not the card's position or art.
  const upgrades = faces.filter(o => !o.card.isNew);
  if (upgrades.length) {
    const { card, mount } = upgrades[0];
    const { weapons, relics } = state.build;
    const owned = [...weapons, ...relics];
    requireFit(redraw && upgrades.length === 1 && card.isNew === false && card.kind === 'weapon'
      && card.rank === 2 && !mount && weapons.some(s => s.item === card.item && s.form === 'base' && s.rank === card.rank - 1)
      && new Set(faces.map(o => o.card.item)).size === faces.length
      && faces.every(o => owned.filter(s => s.item === o.card.item).length === (o.card.isNew ? 0 : 1)), 'outside upgrade');
  }
  requireFit(faces.length === settingNumber('hand_size') && hosts.length === faces.length
    && faces.every(o => !!o.card.item && (o.card.kind === 'weapon' || o.card.kind === 'relic')
      && (!o.card.isNew || o.card.rank === 1) && !o.card.held && !o.loan && !o.told.ready
      && o.partners.length === 1 && !!o.partner && !!o.rankWord && o.body.length > 0
      && same(o.badges, [...(o.card.isNew ? ['run.card.badge_new'] : []), ...(o.mount ? [MUTATION_TAG] : [])])), 'outside offer');
  const strip = structuredClone(hud.elements.filter(e => e.role !== 'pause' && (e.pin || e.role || e.style)));
  bindHud(strip, state);
  const on = handRestStrip(strip), slots = on.filter(e => /^(weapon|relic) slot /.test(e.name));
  const bar = on.find(e => e.part === 'bar.xp.track');
  const roots = structuredClone(original.elements), [field, dim] = roots;
  const pause = structuredClone(hud.elements.find(e => e.role === 'pause')!);
  pause.state = 'dimmed';
  const tools = roots.filter(e => e.kind === 'tool' && !e.hidden), order = inputs.tools.order as (keyof ToolTold)[];
  requireFit(field.bleed && pause.role === 'pause' && pause.state === 'dimmed' && dim.dim === 'play'
    && slots.filter(e => !e.hidden && e.part === 'slot.hud').length === 12
    && slots.every(e => e.hidden || (e.box && e.pin === 'top_left'))
    && bar?.box && bar.pin === 'span_top' && tools.length === order.length
    && tools.every((t, i) => t.name === 'tool ' + order[i]
      && t.children?.some(a => a.part?.startsWith('badge.count') && a.box?.[1] === 0)), 'carrier parts');
  const k = lay.pxPerUnit, origin = blockRect(lay, { x: 0, y: 0, width: 0, height: 0 }).y;
  const anchored = turned || uprightCarrier(c.window(), lay) === 'reference';
  const hudTop = pinnedRect(lay, rect(bar), 'span_top').y;
  const floor = lay.insetsPx.bottom + rule.inset_plus_pt * k;
  const ready = toolTold(state, h);
  const shift = (lay.heightPx - Math.max(hudTop, floor) - Math.max(...tools.map(e => end(blockRect(lay, rect(e)))))) / k;
  if (redraw) {
    const spent = tools[order.indexOf('reroll')];
    requireFit(state.charges.reroll === 0 && spent.off
      && spent.children?.some(e => e.part === 'button.round.iron')
      && spent.children.some(e => e.part === 'badge.count' && e.text === '0'), 'spent reroll');
  }
  requireFit(order.every(id => ready[id] === (redraw && id === 'reroll' ? 'used' : 'ready'))
    && tools.every(e => !e.pin) && (anchored ? first && !redraw && (turned || shift === 0) : shift > 0), 'unavailable tool row');
  // Pin the whole target to the true bottom. Keep the badge full size;
  // its centred word needs room inside it for fractional cap placement.
  for (const t of tools) {
    if (!turned) { t.box![1] += shift; continue; }
    t.pin = 'bottom';
    t.box![1] = safe.y + safe.height - t.box![3];
    const parts = t.children!, badge = parts.find(e => e.part?.startsWith('badge.count'))!;
    const [x, y, w, h] = badge.box!;
    requireFit(badge.style && !badge.hidden && sizeAt(badge, file) <= h - 2 * clear, 'badge room');
    parts.splice(parts.indexOf(badge), 1,
      { name: badge.name + ' ground', part: badge.part, box: badge.box },
      { ...badge, part: undefined, box: [x, y + clear, w, h - 2 * clear] });
  }
  const placed = tools.map(e => turned ? pinnedRect(lay, rect(e), 'bottom') : blockRect(lay, rect(e)));
  const counts = turned ? (Math.min(...placed.map(t => t.y)) - origin) / k : Math.min(...tools.map(t => t.box![1]));
  const outer = lay.heightPx - Math.max(...placed.map(end));
  requireFit(hudTop === lay.safe.y && hudTop > 0 && outer >= floor
    && Math.abs(outer - Math.max(hudTop, floor)) <= rule.within_pt * k, 'outer margins');
  const heading = key('run.card.title'), plateWidth = width(heading, 'title', q.title_pt) + 2 * p.plate_pad_pt[0];
  const slotFoot = Math.max(...slots.filter(e => !e.hidden).map(e => end(pinnedRect(lay, rect(e), 'top_left'))));
  const ceiling = (slotFoot - origin) / k;
  requireFit(plateWidth <= inputs.heading.plate_max_pt, 'heading width');
  const title = label(file, heading, 'title', q.title_pt,
    [middle - plateWidth / 2, ceiling + clear, plateWidth, q.title_pt], 1, 1);
  const level = { ...key('run.hud.level'), vars: { run_level: state.xp.level } };
  const pillWidth = width(level, 'number', p.pill_letters_pt) + 2 * p.pill_pad_pt;
  const pill = { ...label(file, level, 'number', p.pill_letters_pt,
    [middle - pillWidth / 2, foot(title) + clear, pillWidth, q.pill_height_pt]), part: 'pill.dark', name: 'head pill' };

  const tags = hosts.flatMap(e => e.children ?? []).filter(e => e.part === 'pill.dark.plain' && e.style === 'badge_gold');
  const fresh = tags.find(e => e.text_key === 'run.card.badge_new')!, mutation = tags.find(e => e.text_key === MUTATION_TAG)!;
  requireFit(fresh.box && mutation.box && mutation.icon === 'icon.horseshoe' && fresh.box[3] === mutation.box[3], 'tags');
  const rise = -fresh.box[1];
  requireFit(rise === fresh.box[3] / 2 && !frameIn(COMMITTED, 'floor.parchment')
    && COMMITTED.parts['floor.parchment']?.kind === 'piece', 'rail ground');
  return compare(draw, file, faces, hosts, tools, [
    field, pause, ...on.filter(e => !slots.includes(e)), dim, ...slots,
    { name: 'head plate', fill: p.plate_fill, radius: p.plate_radius_pt, box: [...title.box!] }, title, pill,
  ], pill, plate, lessonWord, fresh, mutation, counts, redraw, anchored);
}

const geometry = (page: Composed) => page.controls.map(t => [t.id, t.enabled, t.unseen, t.hit, t.drawn]);
const right = (r: Rect) => r.x + r.width;
const end = (r: Rect) => r.y + r.height;
const within = (r: Rect, b: Rect) => r.x >= b.x && r.y >= b.y && right(r) <= right(b) && end(r) <= end(b);
const equal = (r: Rect, b: Rect) => within(r, b) && within(b, r);
const visible = (e: Item): e is Extract<Item, {kind: 'text'}> => e.kind === 'text' && e.alpha > 0 && e.color.alpha > 0;

// A separate fit for one-open portrait type. The card still owns the
// entire tap. The named reading rows have no action and never take focus.
function compare(draw: TransitDraw, file: LayoutFile, faces: Face[], hosts: E[], tools: E[],
  head: E[], pill: E, plate: E, note: E, fresh: E, mutation: E, counts: number, redraw: boolean, anchored: boolean) {
  const { core, facts } = draw, layout = core.layout(), k = layout.pxPerUnit;
  const source = hosts[0].children!, inset = kitInset({}, file), halo = floors.finger_pt / 2 + clear;
  const name = source.find(e => e.style === 'ink_name')!;
  const stat = source.find(e => e.style === 'ink_text' && e.name.endsWith(' stat 1'))!;
  const headSize = sizeAt(name, file), text = sizeAt(stat, file), small = sizeAt(fresh, file);
  requireFit(name.scales && stat.scales && fresh.scales && headSize > text && text > small, 'missing grown type');
  function cell(e: E, style: string, sample: E, box: number[], lines = 1, lead = 1): E {
    const size = sizeAt(sample, file);
    const word = label(file, e, style, size, box, lines, lead);
    word.size = sample.size;
    word.scales = true;
    if (lines > 1) word.valign = 'top';
    requireFit(sizeAt(word, file) === size, 'type growth');
    return word;
  }
  // Keep the actual caption and its studs together; no restatement in
  // the comparison. Both the first cap and the last tail must clear brass.
  const line = sizeAt(note, file), air = kitInset(plate, file);
  note.lines ??= 1;
  note.line_height = 1;
  note.box![3] = line * note.lines;
  plate.box![1] = foot(pill) + clear;
  plate.box![3] = Math.max(plate.box![3], note.box![3] + 2 * (air + clear + inputs.foot.clear_pt));
  for (const child of plate.children!) child.box![1] = (plate.box![3] - child.box![3]) / 2;
  // No sheet frame surrounds the inspection. Keep the normal wrap for
  // prose; contiguous labels can borrow the plain side gutters up to
  // one edge stroke plus its ink clearance on each side.
  const prose = safe.width - 2 * inset, stroke = inputs.foot.clear_pt;
  const edgePad = Math.max(clear, 2 * stroke), lineRoom = safe.width - 2 * edgePad;
  // Keep fractional advances here: rounding every cell to a whole point
  // can add a spurious line to the contiguous heading.
  function readLine(group: E[], n: number) {
    const style = anchored ? (n ? 'ink_text' : 'ink_name') : n ? 'small' : 'small_gold';
    const measure = lineMeasure(style)!;
    // Nonbreaking source spaces and the breaker's spaces can kern differently.
    const spans = group.map(e => {
      const s = saidBy(e);
      return Math.ceil(Math.max(measure(s, small), measure(norm(s), small)) * 16) / 16;
    });
    const gap = wordGap(style, small), joins = group.length - 1;
    return { style, measure, spans, gap, width: spans.reduce((a, b) => a + b) + joins * gap };
  }
  function inspector(groups: E[][]) {
    const children: E[] = [];
    // The reference read is part of the comparison parchment, not a
    // second framed sheet. Its neighbours supply the vertical clearance.
    const edge = anchored ? 0 : inset;
    let y = edge;
    for (const [n, group] of groups.entries()) {
      const { style, measure, spans, gap, width } = readLine(group, n);
      const full = group.length === 1;
      let x = full ? inset : (safe.width - width) / 2;
      requireFit(x >= edgePad, 'inspector width ' + group[0].name + ' ' + width + '/' + lineRoom);
      let lines = 1;
      for (const [i, entry] of group.entries()) {
        if (full && spans[i] > prose) lines = 2;
        const w = full ? prose : spans[i];
        const label = cell(entry, style, fresh, [x, y, w, small * lines], lines);
        const s = saidBy(label), drawn = linesTold(label, file, s) ?? [s];
        requireFit(drawn.length <= lines && norm(drawn.join(' ')) === norm(s)
          && drawn.every((line, j) => Math.max(measure(line, small),
            measure(line, small, j + 1 < drawn.length)) <= w), 'grown inspection width');
        children.push(label);
        x += w + gap;
      }
      y += small * lines + clear;
    }
    return { children, height: y - clear + edge };
  }
  const reads = faces.map(o => {
    const groups = detail(o);
    // On a long mutation heading, keep stage + name intact. The rank
    // can lead the existing element / evolution row at the same size.
    if (o.mount && readLine(groups[0], 0).width > lineRoom) {
      const [owner, rank, ...stage] = groups[0];
      return inspector([[owner, ...stage], [rank, ...groups[1]], groups[2]]);
    }
    return inspector(groups);
  });
  const help = inputs.tools.order.map((id, i) => {
    const groups = [[key('run.card.help_' + id)]];
    if (id === 'reroll' && tools[i].off) groups.push([key(REASON.used(id)!)]);
    return inspector(groups);
  });
  const read = facts.handDetail;
  const selected = !read ? null : 'card' in read ? reads[read.card] : help[tools.findIndex(t => t.name === read.tool)];
  requireFit(!read || selected, 'unknown inspector');
  const top = foot(plate) + guard, badge = mutation.box![3];
  const well = anchored ? inputs.well.min_pt : q.icon_pt + 2 * clear, rank = settingNumber('rank_cap');
  const stride = p.pip_pt + p.pip_gap_pt, band = well + clear + p.pip_pt;
  const run = rank * stride - p.pip_gap_pt;
  const spine = anchored ? Math.max(run, well) : well;
  requireFit(run <= spine, 'rank height');
  // Keep a full well. If the rank would make its column too wide,
  // turn that whole rank under the art instead. Neither it nor the tag
  // is permitted to project into another target. The name has its own
  // unframed parchment, independent of the inset of the lower frame.
  const widths = faces.map(o => Math.max(q.icon_pt + 2 * clear + 2 * pad, o.mount ? mutation.box![2] : 0,
    ...nameOf(o.card.item!).split(' ').map(t => Math.ceil(lineMeasure('ink_name')!(t, headSize)) + inputs.foot.clear_pt)));
  let spare = safe.width - guard * (faces.length - 1) - widths.reduce((a, b) => a + b);
  requireFit(spare >= 0, 'name width deficit ' + -spare);
  while (spare > 0) {
    const i = widths.indexOf(Math.min(...widths));
    widths[i] += Math.min(spare, 1);
    spare -= Math.min(spare, 1);
  }
  const tagW = width(key('run.card.badge_new'), 'badge_gold', small);
  const evo = key('run.card.partner_evo'), ew = width(evo, 'badge_gold', small);
  // In a wide enough frame the two upper pips flank the partner.
  // The remaining row reads left to right immediately below it.
  const bank = Math.max(ew, p.partner_pt + 2 * (clear + p.pip_pt), (rank - 2) * stride - p.pip_gap_pt);
  const bankHeight = small + p.partner_gap_pt + p.partner_pt + p.pip_gap_pt + p.pip_pt;
  const boxes = faces.map((o, i) => {
    const w = widths[i], side = w >= band + 2 * pad;
    const beside = anchored && w >= 2 * pad + well + clear + bank
      && rank > 2 && bankHeight <= well && p.partner_pt >= p.pip_pt;
    requireFit(!anchored || side, 'narrow rank');
    const kind = key(o.kindKey), kindW = width(kind, 'small_bold', small);
    const stack = o.card.isNew && kindW + clear + tagW > w;
    const n = width(named(o.card.item!), 'ink_name', headSize) > w - inputs.foot.clear_pt ? 2 : 1;
    const tags = (stack ? 2 : 1) * (small + clear) + (o.mount ? badge + clear : 0);
    const frameH = 2 * pad + (beside ? well : spine + clear + small + (side ? 0 : p.pip_pt + clear));
    return { w, side, kind, stack, n, tags, frameH, beside };
  });
  const height = Math.max(...boxes.map(b => b.tags + b.n * headSize + clear + b.frameH));
  const bottom = top + height;
  let left = safe.x;
  const cards = faces.map((o, i): E => {
    const host = hosts[i], id = o.card.item!, { w, side, kind, stack, n, tags, frameH, beside } = boxes[i];
    const part = i === facts.handOpen ? 'card.frame.gold' : host.part!;
    const frame = frameIn(COMMITTED, part, host.slice_pt);
    requireFit(frame && frame.band + clear <= pad && w >= floors.finger_pt, 'frame width');
    const frameY = height - frameH, artY = frameY + pad + (beside ? 0 : (spine - well) / 2);
    const evoY = beside ? artY + (well - bankHeight) / 2 : height - pad - small;
    const tag = stack ? w : tagW + (w - tagW - clear - width(kind, 'small_bold', small)) / 2;
    const parts: E[] = [
      { name: 'name ground', part: 'floor.parchment', box: [0, 0, w, frameY] },
      { name: 'face', part, slice_pt: host.slice_pt, box: [0, frameY, w, frameH] },
      { name: 'badge ground', fill: p.shade_fill, box: [0, 0, w, stack ? 2 * small + clear : small] },
      ...(o.card.isNew ? [
        cell(key('run.card.badge_new'), 'badge_gold', fresh, [0, 0, tag, small]),
        cell(kind, 'small_bold', fresh, [stack ? 0 : tag + clear, stack ? small + clear : 0,
          stack ? w : w - tag - clear, small]),
      ] : [cell(kind, 'small_bold', fresh, [0, 0, w, small])]),
    ];
    if (o.mount) {
      const cap = structuredClone(mutation);
      cap.box = [(w - cap.box![2]) / 2, tags - badge - clear, cap.box![2], badge];
      parts.push(cap);
    }
    const edge = inputs.foot.clear_pt / 2;
    parts.push(cell(named(id), 'ink_name', name,
      [edge, tags + (frameY - clear - tags - n * headSize) / 2, w - 2 * edge, n * headSize], n));
    const pattern = host.children!.find(e => e.name.endsWith(' art'))!;
    function picture(item: string, box: number[]): E {
      const e = { name: item + ' art', picture: pattern.picture, fit: pattern.fit, box };
      showItem(e, item);
      requireFit(e.picture && itemOf(e.picture) === item, 'art ' + item);
      return e;
    }
    const wellX = (w - (beside ? well + clear + bank : side ? band : well)) / 2;
    const axis = wellX + well + clear + bank / 2;
    const start = beside ? axis - ew / 2 : (w - ew - p.partner_gap_pt - p.partner_pt) / 2;
    requireFit(start >= pad, 'evolution width');
    const plateBox = [start, evoY, ew, small];
    const partnerX = beside ? axis - p.partner_pt / 2 : start + ew + p.partner_gap_pt;
    const partnerY = beside ? evoY + small + p.partner_gap_pt : evoY + (small - p.partner_pt) / 2;
    const icon = well - 2 * clear;
    parts.push({ name: 'well', part: 'well.art', box: [wellX, artY, well, well] },
      picture(id, [wellX + clear, artY + clear, icon, icon]),
      { name: 'evolution', fill: p.shade_fill, box: [...plateBox] },
      cell(evo, 'badge_gold', fresh, plateBox),
      picture(o.partners[0], [partnerX, partnerY, p.partner_pt, p.partner_pt]));
    const pipsAt = (j: number) => {
      if (!beside) return [side ? wellX + well + clear : (w - run) / 2 + j * stride,
        side ? artY + (well - run) / 2 + j * stride : artY + well + clear];
      if (j < 2) return [j ? partnerX + p.partner_pt + clear : partnerX - clear - p.pip_pt,
        partnerY + (p.partner_pt - p.pip_pt) / 2];
      return [axis - (run - 2 * stride) / 2 + (j - 2) * stride, partnerY + p.partner_pt + p.pip_gap_pt];
    };
    for (let j = 0; j < rank; j++) parts.push({ name: 'pip ' + (j + 1), part: 'pips',
      state: j + 1 < o.card.rank ? 'diamond filled' : j + 1 === o.card.rank ? 'star filled' : 'diamond empty',
      box: [...pipsAt(j), p.pip_pt, p.pip_pt] });
    const row = { name: 'card ' + id, role: 'row', box: [left, top, w, height], children: parts };
    left += w + guard;
    return row;
  });
  // The full descriptions and mount gains stay readable even on a
  // long press. Only empty leading between complete entries yields to
  // the inspector. Measure the worst read before admitting any page.
  // Fund the larger of the two faces' word spaces equally from the
  // margins. The effect retains exactly its original wrapping width.
  const ownerGap = Math.max(2 * clear, wordGap('ink_name', small), wordGap('ink_text', text));
  const margin = inset - (ownerGap - 2 * clear) / 2, room = safe.width - 2 * margin;
  // Pay for real breathing room at fractional scale instead of relying
  // on a gain ending exactly at its parent's last device coordinate.
  const padEntry = tools[0].pin === 'bottom' ? stroke : 0;
  requireFit(margin >= edgePad, 'owner gutter');
  const entries = faces.map((o): E => {
    const owner = named(o.card.item!), effect = word(o.effect), children: E[] = [];
    const a = Math.max(...saidBy(owner).split(' ').map(s => Math.ceil(lineMeasure('ink_name')!(s, small))));
    const span = a + ownerGap;
    const lines = needOf({ ...effect, style: 'ink_text', size: text, scales: false,
      box: [0, 0, room - span, 0] }, file)?.lines;
    requireFit(lines && lines <= q.lines, 'description lines');
    const n = width(owner, 'ink_name', small) > a ? 2 : 1;
    const h = Math.max(n * small, lines * text);
    children.push(cell(owner, 'ink_name', fresh, [0, (h - n * small) / 2, a, n * small], n),
      cell(effect, 'ink_text', stat, [span, 0, room - span, h], lines));
    if (o.mount) children.push(cell(word(o.mount.gains), 'ink_text', fresh, [0, h + clear + padEntry, room, small]));
    const size = h + (o.mount ? clear + padEntry + small : 0) + padEntry;
    return { name: 'entry ' + o.card.item, role: 'read', box: [safe.x + margin, 0, room, size], children };
  });
  const rail: E = { name: 'reading rail', part: 'floor.parchment', box: [safe.x, bottom, safe.width, counts - bottom] };
  const elements = [...head, rail, ...cards, ...tools];
  const due = firstHandLesson(draw.state!, facts);
  requireFit(handLessonPlates(due, { elements }, { elements: [plate] }).length === 1, 'occupied caption');
  const proof = composeProof({ ...file, elements: [...elements, plate] }, draw);
  const shown = proof.items.filter(visible).find(t => norm(t.text) === norm(saidBy(note)))!;
  // Keep the rail and its subdivisions on a binary grid. The final
  // composition still measures the unrounded ink against the real badges.
  const gap = Math.round(2 * (crownOf(shown) - end(blockRect(layout, rect(pill)))) / k) / 2;
  rail.box![3] -= gap;
  const total = entries.reduce((a, e) => a + e.box![3], 0) + (entries.length - 1) * clear;
  let free = foot(rail) - bottom - halo - total;
  const above = redraw || anchored;
  // 038: the reference and replacement cards themselves face the badges.
  // Exchange the two intact bands. Keep the finger clearance on the card
  // side of the rail, independent of which inspector (if any) is open.
  if (above) {
    rail.box![1] = top;
    for (const card of cards) card.box![1] += rail.box![3];
    requireFit(handLessonPlates(due, { elements }, { elements: [plate] }).length === 1, 'redraw caption');
  }
  const tail = above ? halo : 0;
  const cost = (r: typeof selected) => r ? clear + r.height
    + (!anchored && help.includes(r) ? Math.max(0, halo - gap) : 0) : inset;
  const worst = Math.max(...[null, ...reads, ...help].map(cost));
  // A short gain and a neighbouring heading can share one baseline.
  // A stepped rule separates their owners; the short description then
  // takes the whole next line. Measure the join once for ALL contacts.
  let join: { after: E; next: E; axis: number } | null = null;
  // Keep both mount gains in deal order. The last heading can straddle
  // the previous gain and effect, but never their ink. Reserve the same
  // three measured lines of clearance even on the longest held read.
  const stepped = anchored && note.text_key === FIRST_CARD && worst > free;
  const lip = edgePad + stroke, span = safe.width - 2 * lip;
  const channel = Math.max(clear + stroke, 3 * stroke);
  if (stepped) {
    const [a, b, c] = entries;
    requireFit(entries.length === 3 && a.children?.length === 3 && b.children?.length === 3
      && c.children?.length === 2 && a.children[2].text_key === 'run.card.mutation_line'
      && b.children[2].text_key === 'run.card.mutation_line', 'ordered gains');
    const first = a.children[1], second = b.children[1];
    const [lastName, lastEffect] = c.children;
    requireFit(first.box![1] === 0 && second.box![1] === 0 && lastName.lines === 2
      && width(lastEffect, 'ink_text', text) <= span, 'ordered continuation');
    // Two headings share the preceding gain bands. The final effect
    // wraps independently over the full width, at the original size.
    const used = first.box![3] + small + second.box![3] + clear + small + text + 3 * channel;
    free += total - used;
  } else if (anchored && worst > free) {
    // Prefer an intact deal-order rail; only consider a non-neighbour
    // if no adjacent pair can carry the worst read.
    const pairs = faces.flatMap((face, i) => faces.map((other, j) => ({ face, i, other, j })));
    for (const adjacent of [true, false]) {
      for (const { face, i, other, j } of pairs) {
        if (!face.mount || other.mount || (j === i + 1) !== adjacent) continue;
        const gain = word(face.mount.gains), leftWidth = width(gain, 'ink_text', small) + clear;
        const owner = named(other.card.item!), effect = word(other.effect);
        const start = room - width(owner, 'ink_name', small) - clear;
        if (start - leftWidth < 2 * inset + clear || width(effect, 'ink_text', text) > room) continue;
        const after = entries[i], next = entries[j], tall = small + clear + stroke + text;
        if (free + next.box![3] + clear + small - tall - stroke < worst) continue;
        after.box![3] += stroke;
        after.children![2] = cell(gain, 'ink_text', fresh, [0, after.box![3] - small, leftWidth, small]);
        next.children = [cell(owner, 'ink_name', fresh, [start, 0, room - start, small]),
          cell(effect, 'ink_text', stat, [0, small + clear + stroke, room, text])];
        free += next.box![3] + clear + small - tall - stroke;
        next.box![3] = tall;
        join = { after, next, axis: (leftWidth + start) / 2 };
        entries.splice(j, 1);
        entries.splice(entries.indexOf(after) + 1, 0, next);
        break;
      }
      if (join) break;
    }
  }
  requireFit(gap >= guard && worst <= free, 'continuation deficit');
  const space = (free - cost(selected)) / (entries.length + 1);
  let y = (above ? top : bottom + halo) + space;
  function boundary(at: number, air: number) {
    if (anchored && air >= 3 * stroke) elements.push({
      name: 'rule between ' + at, fill: p.shade_fill,
      box: [safe.x + (stepped ? lip : margin), at - (air + stroke) / 2, stepped ? span : room, stroke],
    });
  }
  let straight: (() => LayoutFile) | undefined;
  if (stepped) {
    const [a, b, c] = entries, left = safe.x + lip;
    const [owner, first, gain] = a.children!, [title, second, more] = b.children!;
    const [lastName, lastEffect] = c.children!;
    const firstWidth = first.box![2], secondWidth = second.box![2];
    const firstHeight = first.box![3], secondHeight = second.box![3];
    const leftEnd = width(gain, 'ink_text', small), rightStart = span - width(title, 'ink_name', small);
    const lastStart = span - lastName.box![2], head = lastName.box![3];
    const gutter = 2 * ownerGap + stroke;
    requireFit(span - firstWidth - owner.box![2] >= gutter && rightStart - leftEnd >= gutter
      && lastStart - secondWidth >= gutter && width(more, 'ink_text', small) <= secondWidth
      && head > small && head <= secondHeight + clear + small - channel, 'ordered word space');
    // Admit the original worst-case page first. Where this inspection leaves
    // room, keep the three intact owner/effect rows instead of interleaving
    // the next owner with a gain. Pay for a full rule channel at every break.
    const limit = foot(rail) - tail - cost(selected);
    const slack = limit - top - total - (entries.length - 1) * (channel - clear);
    if (slack >= 0) {
      const rows = structuredClone(entries), base = elements.slice();
      straight = () => {
        const axis = Math.max(...rows.map(row => row.children![0].box![2])) + gutter;
        const air = slack / (rows.length + 1);
        let at = top + air;
        const bar = (id: string, box: number[]) => base.push({ name: 'rule ' + id, fill: p.shade_fill, box });
        for (const [i, row] of rows.entries()) {
          const [name, effect, benefit] = row.children!;
          const h = effect.box![3], n = effect.lines!;
          // Give back only this row's spare name width if a common column
          // would cost a line. Both wrappers still have to clear cell().
          const need = needOf({ ...effect, box: [0, 0, span - axis, h] }, file);
          const x = need && need.lines <= n && (!benefit || width(benefit, 'ink_text', small) <= span - axis)
            ? axis : span - effect.box![2];
          const w = span - x;
          requireFit(x >= name.box![2] + gutter && (!benefit || width(benefit, 'ink_text', small) <= w),
            'straight column');
          row.box = [left, at, span, row.box![3]];
          row.children = [
            cell(name, 'ink_name', fresh, [0, 0, x - gutter, name.box![3]], name.lines),
            { ...cell(effect, 'ink_text', stat, [x, 0, w, h], n), align: 'left' },
          ];
          if (benefit) row.children.push({
            ...cell(benefit, 'ink_text', fresh, [x, h + clear, w, small]), align: 'left',
          });
          if (i) bar('between ' + at, [left, at - (channel + air + stroke) / 2, span, stroke]);
          bar('column ' + i, [left + x - (gutter + stroke) / 2, at, stroke, h]);
          at = foot(row) + channel + air;
        }
        const end = foot(rows[rows.length - 1]);
        requireFit(end + air === limit, 'straight reserve');
        if (selected && air + clear >= channel)
          bar('between ' + end, [left, end + (air + clear - stroke) / 2, span, stroke]);
        const held = elements.filter(e => e.name === 'inspection' || e.name.startsWith('read marker '));
        return { ...file, elements: [...base, ...rows, ...held, plate] };
      };
    }
    // Spend only spare leading. The card hits, halo and inspector are fixed.
    const lead = channel + space / 2;
    const next = y + firstHeight + lead;
    const lower = next + small + lead + secondHeight + clear + space / 2;
    const last = lower + small - head;
    a.box = [left, y, span, next + small - y];
    first.box![0] = span - firstWidth;
    a.children![2] = cell(gain, 'ink_text', fresh, [0, next - y, leftEnd, small]);
    b.box = [left, next, span, lower + small - next];
    b.children = [cell(title, 'ink_name', fresh, [rightStart, 0, span - rightStart, small]),
      cell(second, 'ink_text', stat, [0, small + lead, secondWidth, secondHeight], second.lines),
      cell(more, 'ink_text', fresh, [0, lower - next, secondWidth, small])];
    c.box = [left, last, span, head + lead + text];
    lastName.box![0] = lastStart;
    lastName.box![1] = 0;
    c.children![1] = cell(lastEffect, 'ink_text', stat, [0, head + lead, span, text]);
    requireFit(foot(c) + space === foot(rail) - tail - cost(selected), 'ordered reserve');
    const ruleAt = (name: string, x: number, at: number, w: number, h: number) =>
      elements.push({ name: 'rule ' + name, fill: p.shade_fill, box: [left + x, at, w, h] });
    function step(i: number, cut: number, at: number, height: number) {
      const start = at - (lead + stroke) / 2, finish = at + height + (lead - stroke) / 2;
      // Butt the two returns against the upright. No overpaint at either joint.
      const west = cut - stroke / 2, east = cut + stroke / 2;
      ruleAt('above ' + i, east, start, span - east, stroke);
      ruleAt('below ' + i, 0, finish, west, stroke);
      ruleAt('step ' + i, west, start, stroke, finish + stroke - start);
    }
    // The adjacent effect can be taller than the name, including its ink.
    ruleAt('owner', (owner.box![2] + first.box![0] - stroke) / 2, y, stroke, firstHeight);
    step(1, (leftEnd + rightStart) / 2, next, small);
    step(2, (secondWidth + lastStart) / 2, last, head);
    elements.push(...entries);
  } else for (const [i, entry] of entries.entries()) {
    entry.box![1] = y;
    if (i && entry !== join?.next) boundary(y, clear + space);
    // Split the two-column entries in their existing gutter. The owner
    // is a label, not the first two words of the adjacent sentence.
    if (anchored && entry !== join?.next) {
      const owner = rect(entry.children![0]), effect = rect(entry.children![1]);
      const gutter = effect.x - right(owner);
      if (gutter >= 3 * stroke) elements.push({ name: 'rule after ' + entry.name, fill: p.shade_fill,
        box: [entry.box![0] + right(owner) + (gutter - stroke) / 2, y + owner.y, stroke, owner.height] });
    }
    y += entry.box![3] + (entry === join?.after ? -small : clear + space);
    elements.push(entry);
  }
  if (join) {
    const [x, at] = join.next.box!, cut = join.axis;
    const over = at - clear / 2, under = at + small + clear / 2;
    elements.push(
      { name: 'legend divider', fill: p.shade_fill, box: [x + cut - clear / 2, over - stroke, clear, under - over + 2 * stroke] },
      { name: 'rule above heading', fill: p.shade_fill, box: [x + cut, over - stroke, room - cut, stroke] },
      { name: 'rule below gain', fill: p.shade_fill, box: [x, under, cut, stroke] });
  }
  if (selected) {
    const start = foot(rail) - tail - cost(selected) + clear;
    boundary(start, start - foot(entries[entries.length - 1]));
    // Bracket the open read in the existing side gutters. No separate
    // dark plate, and no overpainting the lettering or adjacent entries.
    if (anchored) for (const x of [safe.x, safe.x + safe.width - stroke])
      elements.push({ name: 'read marker ' + x, fill: p.shade_fill, box: [x, start, stroke, selected.height] });
    elements.push({ name: 'inspection', role: 'read', ...(anchored ? {} : { fill: p.shade_fill }),
      box: [safe.x, start, safe.width, selected.height], children: selected.children });
  }
  return { laid: { ...file, elements: [...elements, plate] }, straight };
}
function crownOf(t: Extract<Item, { kind: 'text' }>) {
  const first = lineBase({ ...t, rect: { ...t.rect, height: t.sizePx * t.lineHeight } }, 1)!;
  return first - (t.lift ?? 0) - capsOf(t.sizePx, t.weight)!;
}

// Geometry only: no submission, no depth marks, no claim about loaded textures.
function composeProof(file: LayoutFile, draw: TransitDraw) {
  const c = draw.core, layout = c.layout();
  return compose(structuredClone(file), layout, { overScene: true, words, nameOf, scroll: {},
    deviceScale: c.window().deviceScale, shut: c.shut, cut: part => COMMITTED.parts[part] !== undefined,
    well: (part, r) => wellOf(COMMITTED, part, r), iconWidth: (part, h) => iconWidth(COMMITTED, part, h) });
}
function preflight(file: LayoutFile, draw: TransitDraw, redraw: boolean) {
  const c = draw.core, layout = c.layout(), k = layout.pxPerUnit;
  const anchored = turnedTablet(c) || uprightCarrier(c.window(), layout) === 'reference';
  const above = redraw || anchored;
  const page = composeProof(file, draw);
  const rows = handCards(file.elements), ink = page.items.filter(visible);
  const targets = page.controls.filter(t => t.id.startsWith('card:') || t.id.startsWith('run.card.tool_'));
  const size = floors.finger_pt * k;
  requireFit(targets.length === rows.length + inputs.tools.order.length && targets.every((t, i) =>
    !t.unseen && equal(t.hit, t.drawn) && Math.min(t.hit.width, t.hit.height) >= size && within(t.hit, layout.safe)
    && targets.slice(i + 1).every(u => right(t.hit) <= u.hit.x || right(u.hit) <= t.hit.x
      || end(t.hit) <= u.hit.y || end(u.hit) <= t.hit.y)), 'touch geometry');
  const rail = file.elements.find(e => e.name === 'reading rail')!;
  const lesson = platesOf(file.elements)[0];
  const expected = lesson.lines[0].text_key!;
  const a = ink.filter(i => norm(i.text) === norm(words(expected)));
  requireFit(rows.length === settingNumber('hand_size') && a.length === 1
    && (a[0].told ?? [a[0].text]).length === lesson.lines[0].lines
    && !ink.some(t => norm(t.text) === norm(words(expected === FIRST_CARD ? CARD_TOOLS : FIRST_CARD)))
    && page.items.slice(page.items.indexOf(a[0]) + 1).every(i => !i.alpha || end(i.rect) <= a[0].rect.y
      || i.rect.y >= end(a[0].rect) || right(i.rect) <= a[0].rect.x || i.rect.x >= right(a[0].rect)), 'lesson coverage');
  requireFit(a.length === 1 && !a[0].clip && (a[0].fit ?? 1) === 1
    && a[0].sizePx === sizeAt(lesson.lines[0], file) * k
    && norm((a[0].told ?? [a[0].text]).join(' ')) === norm(words(expected)), 'lesson ink');
  const [lx, ly, lw, lh] = lesson.plate.box!;
  const lessonBounds = blockRect(layout, { x: lx, y: ly, width: lw, height: lh });
  requireFit(within(a[0].rect, lessonBounds) && page.items.some(i => i.kind === 'rect'
    && i.piece?.part === 'plate.lesson' && i.alpha > 0 && !i.clip && equal(i.rect, lessonBounds)), 'lesson bounds');
  for (const t of targets) {
    const room = (r: Rect) => Math.max(lessonBounds.y - end(r), r.y - end(lessonBounds));
    requireFit(room(t.hit) >= guard * k && room(t.drawn) >= guard * k
      && t.over.every(i => !i.alpha || (within(i.rect, layout.safe) && room(i.rect) >= clear * k)), 'lesson focus');
  }
  requireFit(!ink.some(i => norm(i.text) === norm(words('run.card.hint_read_all')))
    && !file.elements.some(e => e.name === 'hint shade'), 'duplicate teaching');
  const sheet = file.elements.find(e => e.name === 'inspection');
  const wordsOnRail: Rect[] = [];
  function separate(r: Rect) {
    requireFit(wordsOnRail.every(s => end(r) + clear * k <= s.y || end(s) + clear * k <= r.y
      || right(r) + clear * k <= s.x || right(s) + clear * k <= r.x), 'crowded read');
    wordsOnRail.push(r);
  }
  let preceding: Rect | undefined;
  for (const e of sheet?.children ?? []) {
    const [x, y, width, height] = sheet!.box!;
    const r = blockRect(layout, { x, y, width, height });
    const found = ink.filter(v => within(v.rect, r) && norm(v.text) === norm(saidBy(e)));
    requireFit(found.length === 1 && !found[0].clip && (found[0].fit ?? 1) === 1
      && found[0].sizePx === k * sizeAt(e, file)
      && found[0].lines === e.lines && norm((found[0].told ?? [found[0].text]).join(' ')) === norm(saidBy(e)), 'held ink ' + e.name);
    const placed = found[0].rect;
    if (preceding && preceding.y === placed.y) {
      requireFit(right(preceding) + wordGap(e.style!, sizeAt(e, file)) * k <= placed.x, 'held word space');
    }
    preceding = placed;
    if (anchored) {
      requireFit(!found[0].ends && !found[0].fade, 'short read');
      separate(found[0].rect);
    }
  }
  const teaching = a[0], cap = capsOf(teaching.sizePx, teaching.weight);
  requireFit(cap && !teaching.ends && !teaching.fade, 'teaching ink');
  const bounds = (e: E) => blockRect(layout, rect(e));
  const railBounds = bounds(rail), pill = bounds(file.elements.find(e => e.name === 'head pill')!);

  const crown = crownOf(teaching), air = kitInset(lesson.plate, file) * k;
  const upper = crown - end(pill);
  const last = crown + cap + (teaching.lines - 1) * teaching.sizePx * teaching.lineHeight + deepTail(teaching.sizePx, teaching.weight)!;
  requireFit(crown >= lessonBounds.y + air && last <= end(lessonBounds) - air && within(lessonBounds, layout.safe)
    && upper >= guard * k && !ink.some(t => norm(t.text) === norm(words('run.card.hint_read_all'))), 'caption ink');
  const entries = file.elements.filter(e => e.name.startsWith('entry '));
  requireFit(entries.length === rows.length && within(railBounds, layout.safe), 'legend owner');
  const room = (floors.finger_pt / 2 + clear) * k;
  const cards = targets.filter(t => t.id.startsWith('card:'));
  const clearOfCards = (r: Rect) => cards.every(t => above
    ? end(r) + room <= t.hit.y : end(t.hit) + room <= r.y);
  if (above) requireFit(railBounds.y >= end(lessonBounds) + guard * k
    && (!sheet || within(bounds(sheet), railBounds)), 'redraw rail');
  if (sheet) requireFit(within(bounds(sheet), layout.safe) && bounds(sheet).y >= end(lessonBounds) + clear * k
    && clearOfCards(bounds(sheet))
    && targets.filter(t => !cards.includes(t)).every(t => end(bounds(sheet)) +
      (draw.facts.handDetail && 'tool' in draw.facts.handDetail ? room : guard * k) <= t.hit.y), 'finger over sheet');
  const divider = file.elements.find(e => e.name === 'legend divider');
  const steps = file.elements.filter(e => e.name.startsWith('rule step '));
  const columns = file.elements.filter(e => e.name.startsWith('rule column '));
  if (steps.length || columns.length) requireFit(anchored && expected === FIRST_CARD && !divider
    && (steps.length ? !columns.length && steps.length === entries.length - 1 : columns.length === entries.length)
    && entries.every((e, i) => e.name === 'entry ' + e.children?.[0].name_id
      && rows[i].name === 'card ' + e.children?.[0].name_id), 'ordered owners');
  for (const [i, entry] of entries.entries()) {
    const area = bounds(entry);
    requireFit(within(area, railBounds) && clearOfCards(area)
      && (!sheet || end(area) + clear * k <= bounds(sheet).y), 'legend bounds');
    if (i && steps.length) {
      const before = entries[i - 1], gain = before.children?.[2], title = entry.children?.[0];
      const bar = bounds(steps[i - 1]), previous = bounds(before);
      requireFit(gain?.text_key === 'run.card.mutation_line' && title?.name_id && title.box![1] === 0
        && previous.x === area.x && right(previous) === right(area)
        && end(previous) === area.y + title.box![3] * k && foot(gain) === before.box![3]
        && bar.y < area.y && end(bar) > end(previous) && within(bar, railBounds)
        && right(bar) + clear * k <= area.x + title.box![0] * k
        && before.children!.every(w => previous.y + foot(w) * k + clear * k <= area.y
          || previous.x + right(rect(w)) * k + clear * k <= bar.x)
        && entry.children!.slice(1).every(w => area.y + w.box![1] * k >= end(previous) + clear * k),
      'unseparated stepped owners');
    } else if (i && end(bounds(entries[i - 1])) + clear * k > area.y) {
      const before = entries[i - 1], gain = before.children?.[2], title = entry.children?.[0];
      requireFit(anchored && divider && gain?.text_key === 'run.card.mutation_line' && title?.name_id
        && end(bounds(before)) === area.y + gain.box![3] * k && title.box![3] === gain.box![3]
        && right(bounds(before)) === right(area) && within(bounds(divider), railBounds)
        && area.x + (gain.box![2] + clear) * k <= bounds(divider).x
        && right(bounds(divider)) + clear * k <= area.x + title.box![0] * k, 'unseparated owners');
    }
    for (const word of entry.children!) {
      const cells = ink.filter(t => within(t.rect, area) && norm(t.text) === norm(saidBy(word)));
      const cell = cells[0];
      requireFit(cells.length === 1 && (cell.fit ?? 1) === 1 && !cell.clip && !cell.ends && !cell.fade
        && cell.sizePx === sizeAt(word, file) * k
        && norm((cell.told ?? [cell.text]).join(' ')) === norm(saidBy(word)), 'legend ink ' + word.name);
      if (steps.length || columns.length) {
        const b = rect(word);
        requireFit(within(cell.rect, { x: area.x + b.x * k, y: area.y + b.y * k,
          width: b.width * k, height: b.height * k }), 'ordered cell');
      }
      if (anchored) separate(cell.rect);
    }
  }
  const lit = page.items.filter(i => i.alpha > 0);
  if (anchored) {
    const rules = file.elements.filter(e => e === divider || e.name.startsWith('rule ') || e.name.startsWith('read marker '));
    for (const rule of rules) {
      const r = bounds(rule), air = inputs.foot.clear_pt * k;
      requireFit(within(r, railBounds) && clearOfCards(r)
        && lit.some(t => t.kind === 'rect' && !t.clip && equal(t.rect, r))
        && wordsOnRail.every(s => end(r) + air <= s.y || end(s) + air <= r.y
          || right(r) + air <= s.x || right(s) + air <= r.x), 'read edging');
    }
  }
  const parts = (part: string) => lit.filter(i => i.kind === 'rect' && i.piece?.part === part);
  const xp = parts('bar.xp.track'), slots = parts('slot.hud');
  const title = ink.find(i => norm(i.text) === norm(words('run.card.title')))!;
  requireFit(xp.length === 1 && !xp[0].clip && within(xp[0].rect, layout.safe)
    && xp[0].rect.y === layout.safe.y && slots.length === 12
    && slots.every(i => !i.clip && within(i.rect, layout.safe) && end(i.rect) + clear * k <= title.rect.y)
    && !title.clip && within(title.rect, layout.safe) && end(title.rect) + clear * k <= pill.y, 'HUD edges');
  const life = norm(words('run.hud.health', healthVars(draw.state!.rider)));
  const hp = ink.filter(i => norm(i.text) === life), track = parts('bar.health.track');
  requireFit(track.length === 1 && !track[0].clip && within(track[0].rect, layout.safe)
    && hp.length === 1 && !hp[0].clip && !hp[0].ends && !hp[0].fade && (hp[0].fit ?? 1) === 1
    && within(hp[0].rect, track[0].rect), 'live health');
  const tools = targets.filter(t => t.id.startsWith('run.card.tool_'));
  const counts = [...parts('badge.count'), ...parts('badge.count.wide')];
  const rims = lit.filter(i => i.kind === 'rect' && i.piece?.part.startsWith('button.round.'));
  requireFit(tools.length === inputs.tools.order.length && counts.length === tools.length && rims.length === tools.length
    && counts.concat(rims).every(i => !i.clip && within(i.rect, layout.safe) && i.rect.y >= end(lessonBounds) + clear * k),
  'tool paint');
  const feet = [...counts, ...rims].map(i => end(i.rect));
  for (const t of tools) {
    const tool = file.elements.find(e => e.name === t.name && e.kind === 'tool')!;
    requireFit(equal(t.drawn, tool.pin === 'bottom' ? pinnedRect(layout, rect(tool), 'bottom') : bounds(tool))
      && t.drawn.y >= end(lessonBounds) + guard * k, 'tool box');
    feet.push(end(t.hit), end(t.drawn), ...t.over.filter(i => i.alpha).map(i => end(i.rect)));
    for (const child of tool.children ?? []) {
      if (child.hidden) continue;
      const b = rect(child);
      const placed = { x: t.drawn.x + b.x * k, y: t.drawn.y + b.y * k, width: b.width * k, height: b.height * k };
      requireFit(within(placed, layout.safe) && placed.y >= end(lessonBounds) + clear * k, 'tool child');
      feet.push(end(placed));
      if (!child.style) continue;
      const match = ink.filter(i => within(i.rect, placed) && norm(i.text) === norm(saidBy(child)));
      requireFit(match.length === 1 && !match[0].clip && !match[0].ends && !match[0].fade
        && (match[0].fit ?? 1) === 1 && match[0].sizePx === k * sizeAt(child, file), 'tool caption ' + child.name);
    }
  }
  const margin = layout.heightPx - Math.max(...feet), top = xp[0].rect.y;
  const inset = layout.insetsPx.bottom + rule.inset_plus_pt * k;
  requireFit(top > 0 && margin > 0 && margin >= inset
    && Math.abs(margin - Math.max(top, inset)) <= rule.within_pt * k, 'composed margins');
  const frames = [...parts('card.frame.gold'), ...parts('card.frame.default')];
  const lower = above ? Math.max(...frames.map(i => end(i.rect))) : end(railBounds);
  const gap = Math.min(...counts.map(i => i.rect.y)) - lower;
  if (above) requireFit(tools.every(t => lower + guard * k <= t.hit.y), 'redraw tool gap');
  requireFit(cap && !teaching.clip && (teaching.fit ?? 1) === 1 && upper > 0 && gap > 0
    && Math.abs(upper - gap) <= rule.within_pt * k, 'ink balance ' + upper / k + '/' + gap / k);

  requireFit(frames.length === rows.length && parts('card.frame.gold').length === 1, 'open frame');
  for (const target of targets) {
    const b = target.hit;
    requireFit(target.enabled === !(redraw && target.id === 'run.card.tool_reroll') && (target.id.startsWith('card:')
      ? frames.some(f => !f.clip && f.rect.x === b.x && f.rect.width === b.width && end(f.rect) === end(b)
        && within(f.rect, b)) && (above ? end(railBounds) <= b.y : end(b) <= railBounds.y)
      : rims.some(f => f.rect.x === b.x && f.rect.width === b.width && f.rect.height === b.width && end(f.rect) === end(b))
        && counts.some(f => f.rect.y === b.y && f.rect.x + f.rect.width / 2 >= b.x && f.rect.x + f.rect.width / 2 < right(b))),
    'paint mismatch ' + target.id);
  }
  for (const [i, row] of rows.entries()) {
    const t = targets.find(v => v.id === 'card:' + i)!;
    const [x, y, w, h] = row.box!;
    requireFit(t.enabled && equal(t.drawn, t.hit) && equal(t.hit, blockRect(layout, { x, y, width: w, height: h }))
      && (!i || x - rows[i - 1].box![0] - rows[i - 1].box![2] >= guard), 'changed card');
    for (const e of row.children!.filter(part => part.style)) {
      const found = ink.filter(v => within(v.rect, t.drawn) && norm(v.text) === norm(saidBy(e)));
      requireFit(found.length === 1 && !found[0].clip && !found[0].fade && !found[0].ends
        && found[0].sizePx === sizeAt(e, file) * k && (found[0].fit ?? 1) === 1
        && norm((found[0].told ?? [found[0].text]).join(' ')) === norm(saidBy(e)), 'missing ink ' + e.name);
    }
  }
  return page;
}
export function uprightLarge(original: LayoutFile, draw: TransitDraw, redraw = false, tipped = false): Fit {
  const { core, previous, contact, state, room, facts } = draw;
  try {
    const plan = build(original, draw, redraw), hand = state?.run.overlay;
    let laid = plan.laid;
    requireFit(state && hand?.kind === 'hand', 'hand gone');
    let proof = preflight(laid, draw, redraw);
    if (plan.straight) {
      try {
        const candidate = plan.straight(), checked = preflight(candidate, draw, redraw);
        requireFit(same(geometry(proof), geometry(checked)), 'straight targets');
        laid = candidate;
        proof = checked;
      } catch {
        // Retain the already-proved continuation on any wrap or ink failure.
      }
    }
    const rows = handCards(laid.elements), edge = foot(rows[0]), source = room.file, lay = core.layout();
    const cards = hand.cards.slice();
    requireFit(!previous || previous.owns?.(previous, core, source, edge), 'unowned page');
    if (contact) {
      requireFit(previous && contact !== 'mixed' && contact.page === previous.page && contact.frame === previous.frame
        && !contact.taps.other(contact.rest.pointer), 'foreign contact');
      const t = previous.page.controls.find(a => a.id === contact.rest.id), d = facts.handDetail;
      const tap = contact.taps.waiting(contact.rest.pointer);
      requireFit(t && !t.unseen && t.enabled === contact.rest.enabled && (!d || ('card' in d ? t.id === 'card:' + d.card : d.tool === t.name))
        && (!tap || (tap.id === t.id && tap.screen === HAND_STANDARD.id + '/' + HAND_STANDARD.moment
          && tap.x >= t.hit.x && tap.x < t.hit.x + t.hit.width && tap.y >= t.hit.y && tap.y < t.hit.y + t.hit.height)), 'changed target');
    } else requireFit(!facts.handDetail || (redraw && previous && tipped && 'tool' in facts.handDetail
      && facts.handDetail.tool === 'tool reroll'), 'unowned detail');
    const op = hand.op;
    const fresh = () => core.layout() === lay && core.state() === state && state.run.overlay === hand
      && hand.op === op && cards.length === hand.cards.length && cards.every((card, i) => card === hand.cards[i]);
    return { laid, defer: false, standing(page, frame) {
      if (!fresh() || !frame.current(source, page) || !same(geometry(proof), geometry(page)) || !same(page.items, proof.items)
        || (previous && !same(geometry(previous.page), geometry(page)))) return null;
      for (const [i, row] of rows.entries()) {
        const [x, y, width, height] = row.box!;
        const t = page.controls.find(a => a.id === 'card:' + i);
        if (!t?.enabled || t.unseen || !equal(t.hit, t.drawn) || !equal(t.drawn, blockRect(lay, { x, y, width, height }))) return null;
      }
      const saved = JSON.stringify(page);
      return { page, frame, owns: (shown, now, file, y) => fresh() && shown.page === page && shown.frame === frame
        && now === core && file === source && edge === y && saved === JSON.stringify(page) };
    } };
  } catch (e) {
    return { laid: original, reason: e instanceof Error ? e.message : 'unknown drawing',
      defer: !!previous?.owns && (!!contact || !!facts.handDetail), standing: null };
  }
}
