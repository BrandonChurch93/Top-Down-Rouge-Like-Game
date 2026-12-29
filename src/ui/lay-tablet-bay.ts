// 038:3. One layout for the resting tablet selectors and their held reading.
// A later preview needs a stage foot, whether the opening weapon has one or not.
// Keep the carried pane and all three rows intact: only translate the group.
import rules from '../data/ui/rules.json';
import styles from '../data/ui/styles.json';
import { cardTold, toolTold } from '../sim/cards/told';
import { REASON } from './binders/hand-detail';
import type { State } from '../sim/contract/types';
import { factsOf } from '../sim/weapons/recipes';
import { bodyLines, partnerLine, type Line } from './card-lines';
import { firstHandLesson, handRoom, handRoomPct } from './binders/first-hand-lesson';
import { handCards, handWhole } from './binders/hand-parts';
import { FIRST, FIRST_CARD, HAND_MOMENTS, platesOf, screens } from './binders/teach_captions';
import { pctOf } from './chest-extras';
import { HAND_STANDARD } from './flow';
import { COMMITTED } from './kit-register';
import inputs from './lay-hand.inputs.json';
import { loadedLayout, type LayoutElement, type LayoutFile } from './layouts';
import { linesTold, twoLines } from './line-break';
import { wordWidth } from './own-words';
import { LiveLesson, type RunUiFacts } from './run-moments';
import { kitInset } from './sheet-inset';
import { capsOf, inkRow, wordInk } from './strip-words';
import { sizeAt } from './text-size';
import { designBox, referenceSize, textScales } from './window-rule';
import { words } from './words';

const { picks, tools, heading, rule } = inputs;
const foot = (box: number[]) => box[1] + box[3];

// Use the same keyed facts as the sheet. Keep the child order even where
// the evolution line shares a row with the rank beside a mount reading.
function bayStrip(source: LayoutFile, state: State, ui: RunUiFacts, x: number, y: number,
  right: number, lessonFoot: number, bottom: number): LayoutElement | null {
  const hand = state.run.overlay, focus = ui.handFocus;
  if (hand?.kind !== 'hand' || ui.handOpen == null) return null;
  const card = hand.cards[ui.handOpen];
  if (!card || (focus && 'card' in focus && focus.card !== ui.handOpen)) return null;
  const key = (key: string): Line => ({ key, vars: {} });
  const [pad, air] = picks.shade_pad_pt, gap = picks.tag_gap_pt;
  const children: LayoutElement[] = [];
  const strip = (height: number): LayoutElement | null => y + height > bottom ? null :
    { name: 'detail strip', fill: picks.shade_fill, children, box: [x, y, right - x, height] };
  // A centred wrapped label is moved by capsOnPlates. These are top-set
  // column cells, not individual plates. Check the final wrap at actual size.
  function fits(el: LayoutElement): boolean {
    const said = words(el.text_key!, el.vars);
    const rows = linesTold(el, source, said);
    return !!rows?.length && rows.length === el.lines &&
      rows.join(' ').replace(/\s+/g, ' ') === said.replace(/\s+/g, ' ') &&
      rows.every(s => (wordWidth(el, source, s) ?? Infinity) <= el.box![2]);
  }
  const head: Line[] = [], body: Line[] = [];
  if (focus && 'tool' in focus) {
    const id = tools.order.find(t => focus.tool === 'tool ' + t);
    if (!id) return null;
    const told = toolTold(state, hand), reason = REASON[told[id as keyof typeof told]](id);
    body.push(key('run.card.help_' + id));
    if (reason) body.push(key(reason));
  } else {
    const { kind, item, rank, isNew } = card;
    if (kind === 'relic' || kind === 'weapon') head.push(isNew ? key('run.card.rank_new')
      : { key: 'run.card.rank_change', vars: { from: rank - 1, to: rank } });
    const element = kind === 'weapon' && item !== null ? factsOf(item)?.element : undefined;
    if (element !== undefined) head.push(key('card.element.' + element.toLowerCase()));
    body.push(...bodyLines(kind, item, rank, state.meta.level.land, state.build.derived.goldMult, state.gold.collected));
    if (!body.length) return null;
    const partner = partnerLine(kind, item, state.build), mount = cardTold(state, card).mount;
    if (mount) {
      // Two rows between lesson and tags, starting beyond the last HUD
      // slot. The stage word stands directly above its name. Give all
      // remaining width to the benefit, never shorten it or shrink type.
      const slots = source.elements.filter(e => e.part?.startsWith('slot.hud') && e.box);
      if (!slots.length) return null;
      x = Math.max(...slots.map(e => e.box![0] + e.box![2])) + rule.rows_clear_pt;
      const type = { style: 'text', size: inputs.floors.text_pt, scales: true, line_height: 1.05 };
      const pitch = Math.ceil(sizeAt(type, source) * type.line_height * 2) / 2;
      const height = 2 * (pitch + air);
      y = lessonFoot + Math.floor(bottom - lessonFoot - height) / 2;
      if (y <= lessonFoot) return null;
      const cell = ({ key, vars }: Line, row: number): LayoutElement => {
        const el: LayoutElement = { ...type, name: 'detail ' + key, text_key: key, vars,
          lines: 1, align: 'left', valign: 'top' };
        el.box = [pad, air + row * pitch, Math.ceil(wordWidth(el, source) ?? Infinity), pitch];
        return el;
      };
      const upper = head.map(l => cell(l, 0)), lower = body.map(l => cell(l, 1));
      const evolve = partner && cell(partner, 0);
      const lane = (fields: LayoutElement[]) => {
        let at = pad;
        for (const e of fields) { e.box![0] = at; at += e.box![2] + gap; }
        return at;
      };
      const at = Math.max(lane(evolve ? [...upper, evolve] : upper), lane(lower));
      const prefix = 'card.mutation.' + mount.id;
      const stage = cell({ key: 'card.mutation.stage', vars: { n: mount.stage } }, 0);
      // The breaker returns ordinary spaces for NBSP; their kerning can be wider.
      const plainStage = words(stage.text_key!, stage.vars).replace(/\u00a0/g, ' ');
      stage.box![2] = Math.max(stage.box![2], Math.ceil(wordWidth(stage, source, plainStage) ?? Infinity));
      const name = cell(key(prefix + '.name'), 1);
      stage.box![0] = name.box![0] = at;
      const next = at + Math.max(stage.box![2], name.box![2]) + gap;
      const benefit = cell(key(prefix + '.line'), 0);
      if (next + pad >= right - x) return null;
      benefit.box = [next, air, right - x - next - pad, 2 * pitch];
      benefit.lines = linesTold(benefit, source, words(prefix + '.line'))?.length;
      if (!benefit.lines || benefit.lines > 2) return null;
      children.push(...upper, ...lower, stage, name, benefit);
      if (evolve) children.push(evolve);
      return children.every(fits) ? strip(height) : null;
    }
    if (partner) body.push(partner);
  }
  const inner = right - x - 2 * pad;
  let top = air;
  for (const group of [head, ...body.map(l => [l])]) {
    if (!group.length) continue;
    const span = (inner - (group.length - 1) * pad) / group.length;
    let height = 0;
    for (const [i, { key, vars }] of group.entries()) {
      const el: LayoutElement = { name: 'detail ' + key, text_key: key, vars, style: 'small_bold',
        size: inputs.floors.text_pt, scales: true, line_height: 1.1, align: 'left', valign: 'top',
        box: [pad + i * (span + pad), top, span, bottom - y - top] };
      const lines = linesTold(el, source, words(key, vars));
      if (!lines?.length) return null;
      el.lines = lines.length;
      // A solitary tool caption needs real spare height to keep its top.
      el.box![3] = Math.ceil(sizeAt(el, source) * el.line_height! * el.lines * 2) / 2 +
        (!head.length && body.length === 1 ? 1 : 0);
      if (!fits(el)) return null;
      height = Math.max(height, el.box![3]);
      children.push(el);
    }
    top += height;
  }
  return strip(top + air);
}

// Derive the translation from the immutable forms, never the current pane's
// contents. PillarBay checks the hidden stage pattern against this same origin.
export function bayPlan(source: LayoutFile, state: State, ui: RunUiFacts) {
  return solveBay(source, state, ui, 'touch');
}

// Only the ordinary binder may request legends. Neither device grants
// the touch reader a contact, a presentation or a receipt.
function solveBay(source: LayoutFile, state: State, ui: RunUiFacts, device: 'touch' | 'keys' | 'controller') {
  const guided = device !== 'touch';
  const hand = state.run.overlay, family = 'ipad', scale = Math.max(...textScales()), pct = pctOf(scale);
  if (source.shape !== family || source.text_scale !== scale ||
      source !== loadedLayout(HAND_STANDARD.id, HAND_STANDARD.moment, family, pct) ||
      hand?.kind !== 'hand' || hand.handNo !== FIRST || hand.op !== FIRST || hand.banishAsk !== null ||
      state.run.frozen || state.run.pause || state.run.end || state.xp.handQueue.length ||
      ui.handMoment?.name !== 'rest' || ui.handMode !== 'pick' || ui.handOpen == null || (!guided && ui.handFocus != null) ||
      ui.controllerLost || !ui.lesson || ui.lesson.device !== device ||
      firstHandLesson(state, ui)?.keys[0] !== FIRST_CARD ||
      hand.cards[0]?.kind !== 'weapon' || !hand.cards.slice(1).some(c => cardTold(state, c).mount)) return null;
  const room = LiveLesson.geometry(ui.lesson, state), safe = designBox(family), ref = referenceSize(family);
  const lay = room?.layout, k = ref.pxPerPt;
  if (!room?.window.touch || room.textPct !== pct || lay?.family !== family || lay.pxPerUnit !== k ||
      lay.scale !== 1 || lay.widthPx !== ref.width * k || lay.heightPx !== ref.height * k ||
      lay.block.x !== safe.x * k || lay.block.y !== safe.y * k || lay.safe.y !== lay.block.y) return null;
  // The landing has no focus yet. Keep this same map when focus gives
  // the open selector its ring, through the last picture before lift.
  if (guided && (!room.bayPresenter || ui.handDetail != null || !Number.isInteger(ui.handOpen) ||
      state.run.gateTick < hand.inputFrom || ui.handMoment.before !== null || ui.handMoment.parts.swap !== null ||
      cardTold(state, hand.cards[0]).mount !== null)) return null;
  // Direct carried readers own their original stage layout. On a mounted
  // opening only the installed Bay shares this control map with its fallback.
  if (!room.bayPresenter && cardTold(state, hand.cards[0]).mount) return null;
  const lesson = (n: number) => loadedLayout(screens[0], HAND_MOMENTS.first, family, n);
  const base = lesson(handRoomPct()), native = lesson(pct), owed = base && handRoom(base);
  const original = native && platesOf(native.elements)[0]?.plate;
  const pane = handWhole(source.elements)?.whole, rows = handCards(source.elements);
  const xp = source.elements.find(e => e.part === 'bar.xp.track');
  const title = source.elements.find(e => e.text_key === 'run.card.title');
  if (!owed || !original?.box || !pane?.box || !xp?.box || !title?.box || !title.size ||
      rows.length !== hand.cards.length || !rows.every(e => e.box && !e.pin)) return null;

  // Keep the lesson's actual type, studs and end padding. Pack the two
  // line boxes at their natural em, clear of both the frame and its corners.
  const plate = structuredClone(original), [left, right, line] = plate.children ?? [];
  const corner = COMMITTED.parts[original.part!]?.slice_pt;
  if (!corner || !left?.box || !right?.box || !line?.box || line.text_key !== FIRST_CARD) return null;
  const inset = Math.ceil(Math.max(corner, kitInset(plate, source))), pad = line.box[0];
  const sentence = words(FIRST_CARD);
  const split = guided ? { lines: [sentence], width: wordWidth(line, source, sentence) ?? Infinity }
    : twoLines(sentence, s => wordWidth(line, source, s) ?? Infinity);
  if (!split || !Number.isFinite(split.width)) return null;
  const span = guided ? line.box[2] : Math.ceil(split.width) + kitInset({}, source), width = span + 2 * pad;
  if (guided) {
    const ink = wordInk(sentence, sizeAt(line, source), styles.styles.small_bold.weight);
    if (!ink || split.width + 2 * Math.max(0, -ink.left, -ink.right) > span) return null;
  }
  const high = sizeAt(line, source) * split.lines.length, tall = high + 2 * inset;
  if (width > original.box[2] || pad < inset) return null;
  right.box[0] += width - original.box[2];
  for (const stud of [left, right]) stud.box![1] = (tall - stud.box![3]) / 2;
  line.box = [pad, inset, span, high];
  line.lines = split.lines.length;
  line.line_height = 1;
  if (linesTold(line, source, sentence)?.length !== line.lines) return null;

  const middle = ref.width / 2, clear = heading.clear_pt;
  const titleY = foot(xp.box) + clear, titleH = title.box[3];
  const caps = capsOf(title.size * k, styles.styles.title.weight);
  if (!caps) return null;
  const titleRect = { x: (middle - title.box[2] / 2) * k, y: titleY * k, width: title.box[2] * k, height: titleH * k };
  const margin = (inkRow(titleRect, caps, 0, 1) - caps) / k;
  if (margin < lay.insetsPx.bottom / k + rule.inset_plus_pt) return null;
  const labels: (LayoutElement | null)[] = [];
  if (device === 'controller') for (const id of tools.order) {
    const button = room.bayButtons?.[id];
    if (button === undefined) return null;
    if (!button) { labels.push(null); continue; }
    const { text, part } = button;
    const cap = { name: 'tool ' + id + ' cap pad', text, part, style: 'small_bold', size: tools.figure_pt, scales: false };
    const advance = wordWidth(cap, source), ink = wordInk(text, cap.size, styles.styles.small_bold.weight);
    if (!COMMITTED.parts[part] || !ink || !advance || !Number.isFinite(advance)) return null;
    const h = tools.cap_overlap_pt + tools.cap_drop_pt, d = tools.rows.ipad.tool_pt;
    const w = part === 'cap.round' || part === 'cap.small' ? h : Math.max(h, advance + 2 * tools.cap_overlap_pt);
    if (w > d + tools.rows.ipad.tool_gap_pt || advance + 2 * Math.max(0, -ink.left, -ink.right) > w) return null;
    labels.push({ ...cap, box: [(d - w) / 2, tools.count_rise_pt + d - tools.cap_overlap_pt, w, h] });
  }
  if (device === 'keys') for (const id of tools.order) {
    const slots = ui.toolKeys?.[id] ?? room.bayKeyDefaults?.[id];
    if (!slots) return null;
    const text = slots.find(s => s !== null);
    if (text == null) { labels.push(null); continue; }
    const cap = { name: 'tool ' + id + ' cap keys', text, style: 'small_bold', size: tools.figure_pt, scales: false };
    const advance = wordWidth(cap, source), ink = wordInk(text, cap.size, styles.styles.small_bold.weight);
    const row = tools.rows.ipad, long = text.length > 1;
    const span = long ? row.tool_pt + row.tool_gap_pt - 2 * tools.cap_overlap_pt : tools.cap_overlap_pt + tools.cap_drop_pt;
    if (!ink || !advance || advance + 2 * Math.max(0, -ink.left, -ink.right) > span) return null;
    labels.push(cap);
  }
  const drop = labels.some(Boolean) ? tools.cap_drop_pt : 0;
  const toolY = ref.height - margin - tools.rows.ipad.tool_pt - tools.count_rise_pt - drop;
  const level: LayoutElement = { name: 'head level', text_key: 'run.hud.level', vars: { run_level: state.xp.level },
    size: picks.pill_letters_pt, scales: true, style: 'number', line_height: 1 };
  const measure = wordWidth(level, source);
  if (!measure) return null;
  const air = picks.shade_pad_pt[1], side = picks.pill_pad_pt * scale;
  const h = sizeAt(level, source), w = Math.ceil(measure), pillY = titleY + titleH + clear;
  level.box = [side, air, w, h];
  const pill = { name: 'head pill', role: 'read', part: 'pill.dark', children: [level],
    box: [middle - w / 2 - side, pillY, w + side * 2, h + air * 2] };

  // Solve the gaps to ink, not to the lesson frame. Reserve the native
  // clearance above the highest tag before dividing the remaining air.
  const rise = Math.max(0, ...[...rows, pane].flatMap(e => (e.children ?? []).map(c => -(c.box?.[1] ?? 0))));
  // capsOnPlates centres the first capitals through the last baseline,
  // not the two line boxes. Keep the lesson on the painter's point grid.
  const pitch = sizeAt(line, source) * line.line_height;
  const letters = capsOf(pitch, styles.styles.small_bold.weight);
  if (!letters || line.style !== 'small_bold') return null;
  const over = (tall - pitch * (line.lines - 1) - letters) / 2;
  const gap = (toolY - foot(pill.box) - (tall - over) - owed - rise - pane.box[3]) / 2;
  const y = Math.round(foot(pill.box) + gap - over);
  const by = y + tall + owed + rise - pane.box[1];
  if (toolY - foot(pane.box) - by < rules.shapes.ipad.gap_min || y < foot(pill.box) || toolY + tools.rows.ipad.tool_pt +
      tools.count_rise_pt + drop > safe.y + safe.height) return null;
  plate.box = [middle - width / 2, y, width, tall];
  // Both lessons end at the same clearance. Only the owned page wraps.
  const ordinary = { ...original, box: [...original.box] };
  ordinary.box[1] = foot(plate.box) - original.box[3];
  if (ordinary.box[1] < foot(pill.box)) return null;
  // Measure on landing too: adding focus must not change a single target.
  const x = plate.box[0] + width + rules.shapes.ipad.gap_min;
  const detail = guided ? bayStrip(source, state, ui, x, Math.floor(y + over) - air,
    safe.x + safe.width, foot(plate.box), foot(plate.box) + owed) : null;
  if (guided && !detail) return null;
  return { by, ordinary, plate, pill, toolY, labels, drop, detail: ui.handFocus ? detail : null,
    presenter: room.bayPresenter, titleBox: [middle - title.box[2] / 2, titleY, title.box[2], titleH] };
}

// Before the moment's depth marks: the ordinary, sealed and held hosts
// must have identical targets. Never patch a page after a finger lands.
export function layTabletBay(elements: LayoutElement[], source: LayoutFile, state: State, ui: RunUiFacts,
  round: (row: LayoutElement[]) => void) {
  const device = ui.lesson?.device;
  if (device !== 'touch' && device !== 'keys' && device !== 'controller') return null;
  const guided = device !== 'touch';
  const plan = solveBay(source, state, ui, device);
  if (!plan) return null;
  const find = (name: string) => elements.find(e => e.name === 'title banner ' + name);
  const title = find('word'), crest = find('crest'), plate = find('plate'), counter = find('counter');
  const pane = handWhole(elements)?.whole, sample = handWhole(source.elements)?.whole;
  const carried = elements.filter(e => e.kind === 'tool' && !e.hidden);
  const row = guided ? structuredClone(carried) : carried;
  if (!title || !crest || !plate || !counter?.hidden || !pane?.box || !sample?.box ||
      row.length !== tools.order.length || !row.every((e, i) => e.name === 'tool ' + tools.order[i] && e.box && !e.pin)) return null;
  if (guided) {
    for (const [i, cap] of plan.labels.entries()) if (cap) (row[i].children ??= []).push(cap);
    round(row);
    // Round reserves the common drop. Restore each measured pad piece
    // on the detached row before widening any hits or moving the pane.
    if (device === 'controller') for (const [i, tool] of row.entries()) {
      const cap = plan.labels[i];
      const caps = tool.children?.filter(c => c.name.startsWith(tool.name + ' cap ')) ?? [];
      if (caps.length !== (cap ? 1 : 0)) return null;
      if (cap) {
        if (caps[0].name !== cap.name || caps[0].hidden) return null;
        Object.assign(caps[0], cap);
      }
    }
    // A long binding may be wider than the rim. Give it the extra hit
    // width equally on both sides without moving a single painted child.
    for (const e of row) {
      const cap = e.children?.find(c => c.part === 'key.wide');
      if (!cap?.box || cap.box[0] >= 0) continue;
      const extra = -cap.box[0];
      e.box![0] -= extra;
      e.box![2] += 2 * extra;
      for (const child of e.children!) child.box![0] += extra;
    }
  }
  if (row.some(e => e.box![3] !== tools.count_rise_pt + tools.rows.ipad.tool_pt + plan.drop)) return null;
  const move = plan.by + sample.box[1] - pane.box[1];
  for (const e of [...handCards(elements), pane]) e.box![1] += move;
  for (const [i, e] of row.entries()) {
    e.box![1] = plan.toolY;
    if (guided) elements[elements.indexOf(carried[i])] = e;
  }
  title.box = plan.titleBox;
  elements[elements.indexOf(plate)] = { name: 'head plate', box: [...title.box],
    fill: picks.plate_fill, radius: picks.plate_radius_pt };
  crest.hidden = true;
  elements[elements.indexOf(counter)] = plan.pill;
  // A finger still needs its separately validated replacement. Keys and pad
  // use this solved plate directly, before the carried word is sealed.
  return { lesson: guided ? plan.plate : plan.ordinary, detail: plan.detail };
}
