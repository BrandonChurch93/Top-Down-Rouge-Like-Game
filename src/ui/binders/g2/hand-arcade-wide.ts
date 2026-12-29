// Settled computer hand, native targets and native lessons. The central
// lesson divides the first reading in two. Reserve both sides for every
// choice before showing any; focus changes neither the stack nor its hits.
import styles from '../../../data/ui/styles.json';
import { toolTold } from '../../../sim/cards/told';
import type { State } from '../../../sim/contract/types';
import { bindHud } from '../../bind';
import type { Line } from '../../card-lines';
import { formMoment, HAND_STANDARD, runScreen } from '../../flow';
import { HAND_DEPTHS } from '../../hand-moment';
import { COMMITTED, clearOf, lay } from '../../kit-register';
import inputs from '../../lay-hand.inputs.json';
import { loadedLayout, type LayoutElement as El, type LayoutFile } from '../../layouts';
import { linesTold } from '../../line-break';
import { LINE_HEIGHT, saidBy, wordWidth } from '../../own-words';
import { LiveLesson, type RunUiFacts } from '../../run-moments';
import { capsOf, deepTail, hangOf, paintedClear, stemRows, tailRow, wordInk } from '../../strip-words';
import { sizeAt } from '../../text-size';
import { blockRect, fullComputerBlock, pinnedRect, referenceSize, unitsPerPt, type WindowLayout } from '../../window-rule';
import { firstHandLesson, handLessonPlan, handRoomFile, underLesson } from '../first-hand-lesson';
import { besideRow } from '../hand-detail';
import { handCards, handHeading, handWordsDrop, laysNew } from '../hand-parts';
import { fitOpeningRims, projectHandFrame } from '../level_up';
import { CARD_TOOLS, FIRST_CARD, HAND_MOMENTS, platesOf } from '../teach_captions';
import { captureHandFaces } from './hand-face';
import { arcadePickCue } from './hand-flight';
import { guildMotionLayer } from './hand-guild';
import { densePickBlock } from './hand-pick-block';
import type { WindowSpec } from '../../../core/window';

const { width, height } = referenceSize('computer'), pt = unitsPerPt('computer');
const { picks, rule, tools } = inputs;
const { gold_w, dark_w, offset, gold } = styles.focus_ring;
const ring = gold_w + dark_w + offset, gap = rule.rows_clear_pt * pt;
const pad = picks.plate_pad_pt[1] * pt, side = picks.plate_pad_pt[0] * pt;
const ground = { fill: picks.plate_fill, radius: picks.plate_radius_pt * pt };
const miss = Symbol();
function need(ok: unknown): asserts ok {
  if (!ok) throw miss;
}
type Box = El & { box: number[] };
function box(e?: El) {
  need(e?.box && e.box.length === 4 && e.box.every(Number.isFinite) && e.box[2] > 0 && e.box[3] > 0);
  return e as Box;
}
function one(list: El[]) {
  need(list.length === 1);
  return box(list[0]);
}
const lit = (e: El) => !e.hidden && (e.opacity ?? 1) > 0;
const right = (e: Box) => e.box[0] + e.box[2];
const foot = (e: Box) => e.box[1] + e.box[3];
const at = (e: El, x: number, y: number, w: number, h: number) => box({ ...e, box: [x, y, w, h] });
const move = (e: Box, x: number, y: number) => at(e, x, y, e.box[2], e.box[3]);
const slots = (e: El) => lit(e) && (e.part === 'slot.hud' || e.part === 'slot.hud.final');
function paint(e: Box) {
  need(e.part);
  const [x, y, width, height] = e.box;
  const rect = { x, y, width, height }, piece = { part: e.part, state: e.state, pt };
  const art = lay(COMMITTED, piece, rect);
  need(art.kind === 'whole' || art.kind === 'slices');
  const clear = clearOf(COMMITTED, piece, rect) ?? (art.kind === 'slices'
    ? { kind: 'plate' as const, left: art.cut.left * art.scale, right: art.cut.right * art.scale }
    : { kind: 'piece' as const });
  const trim = paintedClear(art, rect, clear)?.paint;
  need(trim);
  return { top: y + trim.top, end: foot(e) - trim.foot };
}
function measure(file: LayoutFile, e: El) {
  const w = wordWidth(e, file);
  need(w && Number.isFinite(w) && w > 0 && sizeAt(e, file) >= inputs.floors.text_pt * pt);
  return Math.ceil(w);
}

// Repeat identifying words, not a second New badge. Give the first hand's
// two wings the item and its partner/effect; the unbroken second rail has
// room for the earned advance. Never shorten the type or edit a face.
function readings(file: LayoutFile, state: State, rows: Box[], model: Box,
  from: number, to: number, split?: Box, focused?: number) {
  const { size, scales, line_height } = model;
  const font = { size, scales, line_height, style: 'small' };
  const line = (l: Line): El => ({ ...font, name: l.key, text_key: l.key, vars: { ...l.vars } });
  const high = sizeAt(model, file) * (line_height ?? LINE_HEIGHT);
  const left = one(file.elements.filter(e => e.name === 'experience bar')).box[0], end = width - left;
  const faces = captureHandFaces(state);
  need(faces.length === rows.length && high > 0 && to - from >= high);
  function panel(name: string, x: number, stop: number, labels: El[], owner?: Box) {
    const span = stop - x, tall = to - from;
    const widths = labels.map(e => measure(file, e) + 2 * gap);
    const space = (span - widths.reduce((a, b) => a + b, 0)) / (labels.length + 1);
    need(space >= ring && x >= 0 && stop <= width);
    let pen = space;
    const words = labels.map((e, i) => {
      const label = at(e, pen, (tall - high) / 2, widths[i], high);
      pen = right(label) + space;
      return label;
    });
    const edge = at({ name: 'reading edge', fill: gold }, 0, 0, gold_w, tall);
    // The second keyboard deal has no lesson in the middle. Keep its
    // existing gold tick beside the name, and put spare space outside
    // the reading, clamping the whole group under the chosen card.
    if (owner && file.text_scale === 1.25 && words[0]?.name_id) {
      const run = widths.reduce((a, b) => a + b, 0) + gap * (words.length - 1);
      const start = Math.max(gold_w + 2 * gap, Math.min(span - gap - run,
        owner.box[0] - x + (owner.box[2] - run) / 2));
      const em = sizeAt(model, file), weight = styles.styles.small.weight;
      const caps = capsOf(em, weight), stem = stemRows(em, weight), tail = deepTail(em, weight);
      if (caps && stem && tail && start + run + gap <= span && tall >= em) {
        // As in Portal, centre the capitals in a one-em box, allowing
        // for descenders without resizing the letters or the strip.
        const y = Math.max(0, (tall - em - tail) / 2);
        const base = Math.round(from + y + (em + caps) / 2);
        let next = start;
        const group = words.map(k => {
          const field = at(k, next, y, k.box[2], em);
          next = right(field) + gap;
          return field;
        });
        if (base - stem >= Math.ceil(from) && group.every(k => {
          const text = saidBy(k);
          return text && !text.startsWith('[') && linesTold(k, file, text)?.length === 1
            && tailRow(base, hangOf(text, em, weight) ?? 0) < Math.floor(to);
        })) return at({ ...ground, role: 'read', name,
          children: [move(edge, start - gap - gold_w, 0), ...group] }, x, from, span, tall);
      }
    }
    return at({ ...ground, role: 'read', name, children: [edge, ...words] }, x, from, span, tall);
  }
  return faces.map((face, i) => {
    if (focused !== undefined && i !== focused) return [];
    const { item } = face.card;
    need(item && rows[i].name === 'card ' + item);
    const name = { ...font, name: 'reading ' + item, name_id: item };
    const detail = line(face.partner ?? face.effect);
    if (split) return [panel('detail owner', left, split.box[0] - side, [name]),
      panel('detail strip', right(split) + side, end, [detail])];
    const m = face.mount;
    const words = m ? [line(m.stageWord), line(m.gains), line(m.benefit)]
      : [...(face.element ? [line(face.element)] : []), detail];
    return [panel('detail strip', left, end, [name, ...words], rows[i])];
  });
}

// Use the held wave itself. Keep the ready pair in the input to bindHud;
// a visible ready cue is outside the unadvanced starter case, not disposable.
function waveGear(state: State, suppliesPanel?: El, earned = false) {
  const hud = loadedLayout('hud', 'hud_wave', 'computer', 100);
  if (!hud || hud.shape !== 'computer' || hud.text_scale !== 1) return null;
  const parts = structuredClone(hud.elements.filter(e => /^(weapon|relic) slot /.test(e.name)));
  bindHud(parts, state);
  const gear = parts.filter(lit);
  if (earned && (gear.filter(slots).length !== 12 || gear.some(e => !e.box || e.pin !== 'top_left'
      || e.clip || e.control || e.role || (!slots(e) && !/^weapon slot \d+ ready (frame|star)$/.test(e.name))))) return null;
  if (suppliesPanel) {
    // The full rack can have several ready frames and stars. Keep the
    // HUD's own marks and place the strip's matching key beside them.
    const key = suppliesPanel.children?.filter(e => lit(e) && e.name.startsWith('build strip ready key ')) ?? [];
    const plate = key.find(e => e.part === 'pill.dark.plain')?.box;
    if (!plate || !key.some(e => e.text_key === 'run.hud.ready') || key.some(e => !e.box || e.control)) return null;
    const x = Math.max(...gear.map(e => e.box![0] + e.box![2])) + gap;
    const top = Math.min(...gear.map(e => e.box![1])), bottom = Math.max(...gear.map(e => e.box![1] + e.box![3]));
    const y = (top + bottom - plate[3]) / 2;
    gear.push({ name: 'build strip ready key', box: [x, y, plate[2], plate[3]],
      children: key.map(e => ({ ...e, box: [e.box![0] - plate[0], e.box![1] - plate[1], ...e.box!.slice(2)] })) });
    return gear;
  }
  if (earned) return gear;
  return gear.length === 12 && new Set(gear.map(e => e.name)).size === gear.length
    && gear.every(e => e.pin === 'top_left' && e.part === 'slot.hud' && !e.clip && !e.role && !e.control)
    ? gear : null;
}

// LR515: the centred block may round away from the top-left pin by
// one device pixel. A real gutter, an inset or a density change isn't that.
function roundingGutter({ family, scale, pxPerUnit, safe, insetsPx }: WindowLayout) {
  // Compare before division: scaling back can put the limiting side just over its size.
  // A wide window leaves excess / height pixels; a tall one leaves -excess / width.
  const excess = safe.width * height - safe.height * width;
  return family === 'computer' && pxPerUnit === scale && scale >= 0.5 && scale < 1
    && Object.values(insetsPx).every(v => v === 0)
    && excess >= -width && excess <= height;
}

// Native slots are already pinned. Bound the offset of the centred hand,
// not the total spare space: at most one device pixel on either side.
// Compare before rounding so a larger discrepancy cannot round back in.
function nearNativeBlock({ family, scale, pxPerUnit, safe, block, widthPx, heightPx, insetsPx }: WindowLayout) {
  const excess = widthPx * height - heightPx * width;
  return family === 'computer' && pxPerUnit === scale && scale >= 0.5 && scale < 1
    && scale === Math.min(widthPx / width, heightPx / height)
    && insetsPx.left === 0 && insetsPx.right === 0 && insetsPx.top === 0 && insetsPx.bottom === 0
    && safe.x === 0 && safe.y === 0 && safe.width === widthPx && safe.height === heightPx
    && excess >= -2 * width && excess <= 2 * height
    && block.width === width * scale && block.height === height * scale
    && block.x === Math.round((widthPx - block.width) / 2) && block.y === Math.round((heightPx - block.height) / 2);
}

// Check the actual anchors before suppressing any line. The pulse shifts
// the child back inside the expanded frame; their absolute sum is stable.
// fitOpeningRims still proves the word, safe bounds and matching rank.
function nativeRimsClear(layout: WindowLayout, gear: El[], rows: El[]) {
  let bottom = 0;
  for (const slot of gear) {
    if (!slot.box || slot.box.length !== 4 || slot.role || slot.control) return false;
    const [x, y, width, height] = slot.box;
    const home = pinnedRect(layout, { x, y, width, height }, 'top_left');
    if (!(home.x >= 0 && home.y >= 0 && home.width > 0 && home.height > 0
        && home.x + home.width <= layout.safe.width && home.y + home.height <= layout.safe.height)) return false;
    bottom = Math.max(bottom, home.y + home.height);
  }
  return rows.every((row, i) => {
    if (row.control !== undefined && row.control !== 'card:' + i) return false;
    if (row.hidden) return true;
    const tag = row.children?.find(k => !k.hidden && k.text_key === 'run.card.badge_new');
    if (!row.box || !tag?.box || tag.control || tag.role || row.pin || tag.pin) return false;
    const [x, y, width, height] = tag.box;
    const rim = blockRect(layout, { x: row.box[0] + x, y: row.box[1] + y, width, height });
    return x >= 0 && x + width <= row.box[2] && y + height > 0 && rim.y > bottom;
  });
}

// drawn() spends the same amount on either side. Keep its vertical
// pulse and all absolute child anchors; borrow no more horizontal room
// than the nearest still-visible neighbour can spare.
function separatePulse(elements: El[], chosen: El, rows: El[], base?: El) {
  if (!chosen.box || !chosen.children || !lit(chosen)) return false;
  const [x, y, w, h] = chosen.box;
  let inset = 0;
  for (const row of rows) {
    if (row === chosen || !lit(row)) continue;
    if (!row.box) return false;
    const [left, , wide] = row.box;
    const air = left < x ? x - left - wide : left - x - w;
    inset = Math.max(inset, gap - air);
  }
  if (inset === 0) return true;
  const index = elements.indexOf(chosen);
  if (index < 0 || !base?.box || !(w - inset * 2 >= base.box[2])) return false;
  elements[index] = { ...chosen, box: [x + inset, y, w - inset * 2, h],
    children: chosen.children.map(k => k.box ? { ...k, box: [k.box[0] - inset, k.box[1], k.box[2], k.box[3]] } : k) };
  return true;
}

// Recover the design anchors of the present frame, not a previous
// reading. drawn() moves each row as a whole, except for the chosen
// frame's symmetric expansion. Undo that child shift before measuring.
function anchors(file: LayoutFile, source: LayoutFile, rows: El[]) {
  const original = handCards(source.elements), [title] = handHeading(source.elements);
  if (original.length !== rows.length || !title?.box) return null;
  const elements = file.elements.slice();
  const at = elements.findIndex(e => e.name === title.name);
  if (at < 0 || elements[at].text_key !== title.text_key) return null;
  elements[at] = { ...elements[at], box: title.box, size: title.size, hidden: false, opacity: 1 };
  for (const [i, row] of rows.entries()) {
    const base = original[i].box;
    if (!base || !row.box || !row.children || row.clip || row.pin) return null;
    const out = (row.box[2] - base[2]) / 2;
    if (!(out >= 0 && Math.abs(row.box[0] + out - base[0]) < 1e-7
        && Math.abs(row.box[3] - 2 * out - base[3]) < 1e-7)) return null;
    elements[elements.indexOf(row)] = { ...row, hidden: false, opacity: 1, box: base,
      children: row.children.map(k => !out || !k.box ? k
        : { ...k, box: [k.box[0] - out, k.box[1] - out, k.box[2], k.box[3]] }) };
  }
  for (const [i, e] of elements.entries()) if (e.kind === 'tool') elements[i] = { ...e, hidden: false, opacity: 1 };
  return { ...file, elements };
}

// Only the actual frame supplies motion, the live HUD, and the cue.
function largeDeal(file: LayoutFile, source: LayoutFile, layout: WindowLayout, state: State, ui: RunUiFacts,
  gear: El[], hud: LayoutFile, faces: El[], calm: boolean) {
  const m = ui.handMoment, h = state.run.overlay, cut = file.elements.findIndex(e => e.name === 'title banner plate');
  if (h?.kind !== 'hand' || h.handNo !== 2 || cut <= 0 || !m || m.parts.slotLit !== (calm && m.name === 'choice')
      || gear.some(e => file.elements.indexOf(e) >= cut) || platesOf(file.elements).length) return null;
  // The stroke outlives the faces. Use their measured anchors even at
  // zero light, but never convert a travelling choice into a calm one.
  if (calm && (m.parts.flight !== null || m.parts.cards.some(c =>
    c.rise !== 1 || c.fall !== 0 || c.pulse !== null || c.light !== m.parts.cards[0].light))) return null;
  if (m.name === 'entrance') {
    if (m.by !== null || m.chosen !== null || m.before || m.parts.flight !== null || ui.handLessonBefore
        || m.parts.cards.some(c => c.fall !== 0 || c.pulse !== null)) return null;
  } else {
    const due = ui.handLessonBefore;
    if (m.name !== 'choice' || m.by !== 'pick' || m.chosen === null || !Number.isInteger(m.chosen)
        || !h.cards[m.chosen] || m.before?.length !== h.cards.length || m.before.some((c, i) => c !== h.cards[i])
        || due?.moment !== HAND_MOMENTS.second || due.keys.length !== 1 || due.keys[0] !== CARD_TOOLS) return null;
  }
  const base = anchors(file, source, faces);
  const layer = base && guildMotionLayer(source, base, state, ui, layout);
  if (!layer) return null;
  const hudNow = file.elements.slice(0, cut);
  const projected = projectHandFrame([...hudNow, ...layer], m, { steady: false, separateFlight: true });
  const light = m.stage.words?.light ?? 0;
  const body = projected.slice(cut).map(e => e.name === 'head plate' || e.name === 'head pill'
    ? { ...e, opacity: light, hidden: !light } : e);
  const rows = body.filter(e => e.role === 'row' && e.name.startsWith('card '));
  if (rows.length !== h.cards.length || rows.some((e, i) => e.name !== 'card ' + h.cards[i].item
        || !!e.hidden !== !!faces[i].hidden
        || (e.opacity ?? 1) !== (faces[i].opacity ?? 1))
      || !nativeRimsClear(layout, gear, rows)) return null;
  if (m.chosen !== null) {
    const chosen = rows[m.chosen];
    const cue = arcadePickCue(m, state, layout, gear, chosen, hud);
    if (!cue || (m.parts.cards[m.chosen].pulse !== null
        && !separatePulse(body, chosen, rows, handCards(layer)[m.chosen]))) return null;
    body.push(...cue);
  }
  return { ...file, elements: [...hudNow, ...body] };
}

// 037:4,6,12,14. The keyboard presenter has already bound and animated
// the outgoing deal. Its lesson plates have retired, not its gear. Replace
// the exposed panel and its cue together, or leave the entire binding alone.
export function firstArcadePick(file: LayoutFile, layout: WindowLayout, state: State, ui: RunUiFacts, source: LayoutFile,
  pct = 100, largeMotion: 'full' | 'calm' | null = null, keyboard?: WindowSpec, committed: boolean | 'mouse' | 'native' = false) {
  const h = state.run.overlay, m = ui.handMoment;
  const native = pct === 125 || pct === 150;
  const second = pct === 100 && h?.kind === 'hand' && h.handNo === 2;
  const dense = keyboard && densePickBlock(layout, keyboard, pct);
  const first = dense && pct === 100 && h?.kind === 'hand' && h.handNo === 1;
  const switched = (ui.lesson?.device === 'mouse_point' || ui.lesson?.device === 'mouse_hold')
    && (committed === 'native' ? h?.kind === 'hand' && h.handNo === 1 && !dense && fullComputerBlock(layout)
      : committed === true && m?.name === 'choice' && m.by === 'pick'
        && (first || (dense && pct === 125 && keyboard.deviceScale === 1.5)));
  const large = largeMotion && pct === 150 && ((layout.scale === 0.5 && fullComputerBlock(layout)) || dense)
    && state.meta.start.loan == null && !ui.controllerLost && !ui.handFocus && !ui.handDetail;
  const returningLarge = large && h?.kind === 'hand' && h.handNo === 2;
  const entering = (first || second || returningLarge) && m?.name === 'entrance';
  if (h?.kind !== 'hand' || h.op !== 1 || h.banishAsk !== null || h.level !== state.xp.level
      || state.xp.handsShown !== h.handNo || state.xp.handQueue.length || (!entering && state.run.gateTick < h.inputFrom)
      || state.run.pause || state.run.frozen || state.run.end || ui.handOpen != null || ui.handMode !== 'pick'
      || ui.handChain?.from !== 1 || ui.handChain.to !== 1 || (!switched && ui.lesson?.device !== 'keys')
      || !m || m.parts.swap !== null || h.cards.length !== 3 || m.parts.cards.length !== h.cards.length
      || h.cards.some(c => !c.item || !c.isNew || c.held)
      || !(native ? nearNativeBlock(layout) || dense : first || roundingGutter(layout))
      || source !== loadedLayout(HAND_STANDARD.id, HAND_STANDARD.moment, 'computer', pct)
      || file.elements === source.elements || file.shape !== 'computer' || file.text_scale !== pct / 100) return null;
  // Only a single prior new-item grant can extend the starter rack.
  // PC100 and 125 have retired both lessons. PC150 instead requires
  // the real deferred tools reading, measured below on the whole deal.
  const { weapons, relics } = state.build;
  if (h.handNo === 1) {
    if (state.stats.cards || weapons.length !== 1 || weapons[0].rank !== 1 || relics.length) return null;
  } else {
    const worn = [...weapons, ...relics];
    if (returningLarge) {
      if (state.stats.cards !== 1 || weapons.length !== 2 || relics.length || weapons.some(c => c.rank !== 1)
          || h.cards.some(c => c.kind !== 'weapon' || c.rank !== 1)
          || new Set([...worn, ...h.cards].map(c => c.item)).size !== worn.length + h.cards.length) return null;
    } else if (second) {
      if (!fullComputerBlock(layout) || ui.controllerLost || firstHandLesson(state, ui)
          || h.cards.some(c => c.rank !== 1) || new Set([...worn, ...h.cards].map(c => c.item)).size !== worn.length + h.cards.length
          || (ui.handFocus && (m.name !== 'rest' || !('card' in ui.handFocus) || !h.cards[ui.handFocus.card]))) return null;
    } else if (pct !== 125 || h.handNo !== 2 || m.name !== 'choice' || ui.handFocus) return null;
    if (!returningLarge && (ui.handDetail || ui.handLessonBefore
        || !ui.lessonsSeen?.includes(FIRST_CARD) || !ui.lessonsSeen.includes(CARD_TOOLS)
        || state.stats.cards !== 1 || !weapons.length || worn.length !== 2 || worn.some(s => s.rank !== 1)
        || h.cards.some(c => c.item === state.meta.start.loan || worn.some(s => s.item === c.item)
          || (c.kind !== 'weapon' && c.kind !== 'relic')))) return null;
  }
  const list = file.elements, panel = list.find(e => e.name === 'build strip panel');
  const dim = list.findIndex(e => e.dim === 'play');
  const hud = loadedLayout('hud', 'hud_wave', 'computer', pct);
  if (!hud || dim < 0) return null;
  // LR493 (4): larger Text already carries its pinned wave. Authenticate
  // those slots in place, without borrowing the smaller Text panel.
  const gear = native ? list.filter(slots) : waveGear(state);
  if (!gear) return null;
  if (native) {
    if (panel || gear.length !== 12
        || new Set(gear.map(e => e.name)).size !== gear.length || h.cards.some(c => c.rank !== 1)
        || gear.some(e => list.indexOf(e) <= dim || e.pin !== 'top_left' || !e.box || e.clip || (e.opacity ?? 1) !== 1
          || !hud.elements.some(k => k.name === e.name && k.pin === e.pin && k.part === e.part
            && k.box?.length === 4 && k.box.every((v, i) => v === e.box![i])))
        || list.some(e => / (in flight|settled|slot lit)$/.test(e.name))) return null;
    const faces = list.filter(e => e.role === 'row' && e.name.startsWith('card '));
    if (faces.length !== h.cards.length || faces.some((e, i) => e.name !== 'card ' + h.cards[i].item)
        || !nativeRimsClear(layout, gear, faces)) return null;
    if (returningLarge) return largeDeal(file, source, layout, state, ui, gear, hud, faces, largeMotion === 'calm');
    if (m.name === 'rest') {
      if (m.by !== null || m.before || m.chosen !== null || m.parts.flight !== null || m.parts.slotLit
          || m.parts.cards.some(c => c.light !== 1 || c.rise !== 1 || c.fall !== 0 || c.pulse !== null)) return null;
      const elements = list.slice();
      return fitOpeningRims(elements, source, state, h.cards, layout) ? { ...file, elements } : null;
    }
  } else if (pct !== 100 || !panel || (!lit(panel) && !(first && panel.hidden && platesOf(list).length))
      || panel.part !== 'panel.frame' || panel.children?.length !== 1
      || panel.children[0].name !== 'build strip' || panel.children[0].children?.filter(slots).length !== 12
      || list.indexOf(panel) <= dim || list.some(slots)) return null;
  const rows = list.filter(e => e.role === 'row' && e.name.startsWith('card '));
  if (rows.length !== h.cards.length || rows.some((e, i) => e.name !== 'card ' + h.cards[i].item)) return null;
  if (first || second) {
    // On a full block the wave pins and the centred hand share design
    // coordinates. Check the actual occupied bay before retiring the strip.
    // H10 hides the first strip under a cold lesson. Keep the actual
    // plates; only the empty space at the native pins is available.
    if ((first ? ui.controllerLost || state.meta.start.loan != null || h.cards.some(c => c.rank !== 1)
          || (m.name === 'choice' && (!committed || m.parts.slotLit)) : platesOf(list).length)
        || !nativeRimsClear(layout, gear, rows)
        || list.slice(dim + 1).some(e => e !== panel && lit(e) && !/ (in flight|slot lit)$/.test(e.name)
          && underLesson([e], gear, e))) return null;
    if (entering || m.name === 'rest') {
      if (m.by !== null || m.before || m.chosen !== null || m.parts.flight !== null || m.parts.slotLit
          || m.parts.cards.some(c => c.fall !== 0 || c.pulse !== null || (!entering && (c.rise !== 1 || c.light !== 1)))
          || list.some(e => / (in flight|settled|slot lit)$/.test(e.name))) return null;
      const elements = list.flatMap(e => e === panel ? gear : [e]);
      // The ordinary full-block rest has already fitted its captions.
      // During rise require the same proof for each exposed row.
      if (entering || first ? !fitOpeningRims(elements, source, state, h.cards, layout, true)
          : rows.some(row => !lit(row) || row.children?.some(k => lit(k) && k.text_key === 'run.card.rank_new'))) return null;
      return { ...file, elements };
    }
  }
  return arcadeDeparture(file, source, state, ui, layout, gear, hud, rows, native, !!large, panel);
}

// The caller owns the input and the rack. Reuse only the outgoing
// picture proof, including the reverse offset of the pulsing frame.
export function arcadeDeparture(file: LayoutFile, source: LayoutFile, state: State, ui: RunUiFacts,
  layout: WindowLayout, gear: El[], hud: LayoutFile, rows: El[], native: boolean, large: boolean, panel?: El) {
  const list = file.elements, h = state.run.overlay, m = ui.handMoment;
  if (h?.kind !== 'hand' || m?.name !== 'choice' || m.by !== 'pick' || m.chosen === null || !Number.isInteger(m.chosen)
      || !h.cards[m.chosen] || m.before?.length !== h.cards.length || m.before.some((c, i) => c !== h.cards[i])
      || platesOf(list).length) return null;
  const old = list.filter(e => / (in flight|slot lit)$/.test(e.name));
  const cue = arcadePickCue(m, state, layout, gear, rows[m.chosen], hud);
  if (!cue || old.length !== Number(!native && (m.parts.slotLit || m.parts.flight !== null))) return null;
  const elements = list.flatMap(e => e === panel ? gear : old.includes(e) ? [] : [e]);
  // drawn() expands the frame equally on all sides and counter-shifts
  // its children. The badge stays on the content rim, not the outer
  // edge of that pulse. Measure in content coordinates: the same absolute
  // tag box still has to clear the safe area and fit its word.
  const chosen = rows[m.chosen], at = elements.indexOf(chosen);
  const pulsing = m.parts.cards[m.chosen].pulse !== null;
  if (pulsing) {
    const base = handCards(source.elements)[m.chosen]?.box;
    if (!base || !chosen.box || !chosen.children || at < 0) return null;
    const [x, y, w, h] = chosen.box, out = (w - base[2]) / 2;
    if (!(out >= 0 && h > 2 * out)) return null;
    elements[at] = { ...chosen, box: [x + out, y + out, base[2], h - 2 * out],
      children: chosen.children.map(k => k.box ? { ...k, box: [k.box[0] - out, k.box[1] - out, k.box[2], k.box[3]] } : k) };
  }
  // Use all three original positions, even after the other two faces vanish.
  if (!fitOpeningRims(elements, source, state, m.before, layout, true)) return null;
  if (pulsing) {
    // Carry only the fitted visibility back. Paint the exact animated
    // boxes, without a round trip through floating-point coordinates.
    const fitted = elements[at].children;
    if (!fitted || !chosen.children || fitted.length !== chosen.children.length) return null;
    elements[at] = { ...chosen, children: chosen.children.map((k, i) =>
      fitted[i].hidden === k.hidden ? k : { ...k, hidden: fitted[i].hidden }) };
    if (large && h.handNo === 1) {
      const active = elements[at];
      separatePulse(elements, active, rows.map(row => row === chosen ? active : row), handCards(source.elements)[m.chosen]);
    }
  }
  return { ...file, elements: [...elements, ...cue] };
}

// On earned deals a rank upgrade and a New badge can share the same
// hand. Each face earns its own caption fit; the rack is independent.
export function earnedGear(source: LayoutFile, file: LayoutFile, state: State, ui: RunUiFacts): LayoutFile | null {
  const hand = state.run.overlay, frame = ui.handMoment;
  if (!ui.lesson || hand?.kind !== 'hand' || hand.handNo <= 1 || hand.banishAsk !== null || ui.handOpen != null
      || source.screen_id !== HAND_STANDARD.id || state.run.pause || state.run.frozen || state.run.end
      || (frame && frame.name !== 'entrance' && frame.name !== 'rest')) return null;
  const room = LiveLesson.geometry(ui.lesson, state, ui);
  if (!room || room.window.touch || room.textPct !== 100) return null;
  const { layout } = room, elements = file.elements.slice();
  const supplies = toolTold(state, hand).skip === 'noItem';
  if (supplies) {
    // No Skip credit exists when only supplies remain. Keep its target
    // and key in place, but don't advertise the ordinary hand's payout.
    const skip = elements.findIndex(e => e.kind === 'tool' && e.name === 'tool skip');
    if (skip >= 0) elements[skip] = { ...elements[skip], off: true,
      children: elements[skip].children?.filter(k => k.text_key !== 'run.card.tool_skip_xp') };
  }
  // fitOpeningRims returns true only for an all-New deal. Keep each
  // independently proven replacement, including during a stagger.
  fitOpeningRims(elements, source, state, hand.cards, layout, true);
  const panel = elements.find(e => e.name === 'build strip panel');
  const dim = elements.findIndex(e => e.dim === 'play');
  if (panel && dim >= 0 && elements.indexOf(panel) > dim && !elements.some(slots)
      && panel.children?.[0]?.children?.filter(slots).length === 12
      && (fullComputerBlock(layout) || roundingGutter(layout)
        || (!supplies && layout.family === 'computer' && layout.pxPerUnit === layout.scale
          && layout.scale >= 0.5 && layout.scale <= 1
          && layout.safe.width >= width * layout.scale && layout.safe.height >= height * layout.scale))) {
    const gear = waveGear(state, supplies ? panel : undefined, true);
    if (gear && gear.every(({ box: b }) => b && b[0] >= 0 && b[1] >= 0 && b[2] > 0 && b[3] > 0
        && b[0] + b[2] <= width && b[1] + b[3] <= height)) {
      // Compare the pinned rack in the centred hand's coordinates. Extra
      // room above or beside the cards moves the rack away, not into them.
      const dx = (layout.safe.x - layout.block.x) / layout.pxPerUnit;
      const dy = (layout.safe.y - layout.block.y) / layout.pxPerUnit;
      const clear = gear.map(e => {
        const [x, y, w, h] = e.box!;
        return { name: e.name, box: [x + dx - gap, y + dy - gap, w + 2 * gap, h + 2 * gap] };
      });
      // The HUD's own top-left pins travel together, so their native
      // spacing is exact even beside a ready frame. Check actual bounds.
      if (!elements.slice(dim + 1).some(e => e !== panel && lit(e)
          && underLesson([e], e.pin === 'top_left' ? gear : clear, e)))
        elements.splice(elements.indexOf(panel), 1, ...gear);
    }
  }
  const focus = ui.handFocus;
  if (frame?.name === 'rest' && focus && 'card' in focus && !ui.handDetail && ui.handMode === 'pick'
      && !elements.some(e => e.name === 'detail strip') && !platesOf(elements).length) {
    // The stock computer form has no detail host. Measure the actual free
    // rail, independently of the opening lessons and the other cards' text.
    try {
      const rows = handCards(elements).map(box);
      need(rows[focus.card]);
      const body = one((box(handCards(source.elements)[0]).children ?? []).filter(e => e.name.endsWith(' stat 1')));
      const from = Math.max(...rows.map(foot)) + ring;
      const to = Math.min(...elements.filter(e => lit(e) && e.kind === 'tool').map(e => box(e).box[1])) - gap;
      need(to <= height && from >= 0);
      const strip = readings(file, state, rows, body, from, to, undefined, focus.card)[focus.card];
      if (strip && !elements.slice(dim + 1).some(e => lit(e) && underLesson([e], strip, e))) elements.push(...strip);
    } catch (error) {
      if (error !== miss) throw error;
    }
  }
  return elements.length !== file.elements.length || elements.some((e, i) => e !== file.elements[i]) ? { ...file, elements } : null;
}

// A compact first deal can show the name on the card but lose the effect
// under the two lessons. Use only empty space below the tools, never their hits.
function mountReading(file: LayoutFile, elements: El[], state: State, index: number) {
  if (elements.some(e => lit(e) && e.name === 'detail strip')) return;
  const face = captureHandFaces(state)[index], row = handCards(elements)[index];
  if (!face?.mount || !row || !lit(row) || row.name !== 'card ' + face.card.item) return;
  const size = row.children?.find(e => e.text_key === 'run.card.badge_new' && lit(e))?.size;
  if (!size) return;
  const label = ({ key, vars }: Line, style = 'small'): El => ({
    name: key, text_key: key, vars: { ...vars }, style, size, align: 'center', lines: 1, line_height: picks.line_height,
  });
  const stage = label(face.mount.stageWord, 'small_gold'), gain = label(face.mount.gains, 'small_gold');
  const effect = label(face.mount.benefit);
  const span = (e: El) => Math.ceil(wordWidth(e, file) ?? Infinity) + 2 * gap;
  const a = span(stage), b = span(gain), heading = a + side + b;
  const w = Math.max(heading, span(effect)) + 2 * side;
  const line = Math.ceil(sizeAt(effect, file) * picks.line_height);
  const h = 2 * line + 2 * pad, y = height - pad - h, x = (w - heading) / 2;
  if (!(w <= width - 2 * side && y > 0 && line > 0)) return;
  const strip = at({ ...ground, name: 'detail strip', role: 'read', children: [
    at(stage, x, pad, a, line), at(gain, x + a + side, pad, b, line),
    at(effect, side, pad + line, w - 2 * side, line),
  ] }, (width - w) / 2, y, w, h);
  const afterDim = elements.slice(elements.findIndex(e => e.dim === 'play') + 1);
  if (!afterDim.some(e => lit(e) && underLesson([e], [strip], e))) elements.push(strip);
}

// H10 still retires the colliding strip. On a full computer block the HUD
// and the hand share a coordinate system; test the whole bay before lending
// any gear. Never bind a second set of bars, depths, choices or lessons.
export function ordinaryFirstGear(source: LayoutFile, file: LayoutFile, state: State, ui: RunUiFacts, presenter: boolean,
  underlay?: 'guild') {
  const h = state.run.overlay, m = ui.handMoment, focus = ui.handFocus;
  const mode = ui.handMode, armed = mode === 'hold' || mode === 'banish';
  const question = source.screen_id === 'banish_confirm';
  const steering = (ui.lesson?.device === 'mouse_hold' || ui.lesson?.device === 'mouse_point')
    && !question && !!m && (m.name === 'rest' || m.name === 'entrance' || m.name === 'swap' || m.name === 'settle');
  // Alcove rebinds without a presenter to verify every non-tooltip element.
  if ((!presenter && !(m && focus && 'tool' in focus)) || ui.handDetail || ui.handOpen != null
      || ui.controllerLost || (!armed && mode !== 'pick')
      || (!question && source.screen_id !== HAND_STANDARD.id) || source.shape !== 'computer' || source.text_scale !== 1
      || source.elements === file.elements || 'lessonLane' in source || 'lessonLane' in file
      || h?.kind !== 'hand' || h.handNo !== 1 || h.level !== state.xp.level
      || state.xp.handsShown !== h.handNo || state.xp.handQueue.length || state.stats.cards !== 0
      || state.run.pause || state.run.frozen || state.run.end
      || (ui.handChain && (ui.handChain.from !== 1 || ui.handChain.to !== 1))
      || h.cards.length !== 3 || !h.cards.every(c => c.item && c.isNew && (!c.held || (steering && c.item === state.xp.held)))) return null;
  if (question) {
    const ask = h.banishAsk;
    if (!presenter || mode !== 'banish' || !ui.handChain || focus || h.level !== h.handNo + 1
        || ask === null || !Number.isInteger(ask) || !h.cards[ask] || ui.promptCaps?.by !== 'keys') return null;
  } else if (h.banishAsk !== null) return null;
  if (armed && ((!steering && ui.lesson?.device !== 'keys') || h.op !== 1 || state.run.gateTick < h.inputFrom
      || ui.handLessonBefore || (m && m.name !== 'rest')
      || !file.elements.some(e => lit(e) && e.kind === 'tool' && e.name === 'tool ' + mode
        && e.text_key === 'run.card.tool_cancel' && !e.off && e.state !== 'disabled'))) return null;
  if (!ui.lesson) return null;
  // Pad navigation changes the lesson device, not the gear. The prompt's
  // underlay keeps the same resting deal even after it clears card focus.
  if (!steering && ui.lesson.device !== 'keys' && (ui.lesson.device !== 'controller' || !presenter
      || h.op !== 1 || state.run.gateTick < h.inputFrom || ui.handLessonBefore || (m && m.name !== 'rest')
      || (focus && (!('card' in focus) || !Number.isInteger(focus.card) || !h.cards[focus.card])))) return null;
  if ((h.op !== 1 && !(h.op === 2 && toolTold(state, h).reroll === 'used'))
      || state.build.relics.length || state.build.weapons.length !== 1 || state.build.weapons[0]?.rank !== 1) return null;
  // The live HUD is already present when the first deal arrives. The
  // input gate and the stagger govern choices, not these pinned homes.
  const entering = m?.name === 'entrance';
  // Outgoing cards have no plates. Retire their native panel only in
  // the candidate that passes the same clearance checks as the new deal.
  const paid = presenter && !focus && h.op === 2;
  const exchange = paid && m?.name === 'swap' && m.by === 'reroll' && m.before?.length === h.cards.length;
  const outgoing = exchange && m.parts.swap !== null && m.parts.swap >= 0 && !laysNew(m.parts)
    && m.before?.every(c => c.item && c.isNew && (!c.held || (steering && c.item === state.xp.held))) === true;
  const swapping = outgoing || (exchange && laysNew(m.parts));
  const returning = swapping || (paid && m?.name === 'settle' && m.by === null && !ui.handLessonBefore);
  // Without a moment the mouse may still be reading the now disabled Reroll.
  const reading = !m && focus && 'tool' in focus ? focus.tool : null;
  const spentFocus = h.op === 2 && reading === 'tool reroll'
    && file.elements.some(e => lit(e) && e.kind === 'tool' && e.name === reading && e.off === true);
  if (!returning && (entering || state.run.gateTick < h.inputFrom)
      && (!presenter || (focus && !spentFocus) || ui.handLessonBefore || (m && h.op !== 1))) return null;
  if (m && ((!swapping && (m.before || m.parts.swap !== null)) || m.chosen !== null || m.parts.flight !== null
      || m.parts.slotLit || m.parts.cards.length !== h.cards.length
      || !m.parts.cards.every(c => !c.fall && c.pulse === null))) return null;
  if (m && !entering && ((!returning && m.name !== 'rest') || m.parts.roll !== 1 || m.parts.tools !== 1
      || m.stage.centre !== 0 || m.stage.words?.light !== 1
      || !m.parts.cards.every(c => c.light === 1 && c.rise === 1))) return null;
  const live = LiveLesson.geometry(ui.lesson, state, ui), screen = runScreen(state, ui);
  if (!live || live.window.touch || live.textPct !== 100 || screen.id !== source.screen_id) return null;
  if (question) {
    // A driven wide page has no moment. Neither an unnamed still nor
    // a planning copy can stand in for the actual held question.
    if (screen.moment !== 'banish_new' || live.window.deviceScale !== 1
        || (live.window.name !== 'wide' && (live.window.name !== null || !m))) return null;
    const built = formMoment(screen.id, screen.moment, 'computer', live.textPct);
    if (built === screen.moment || source !== loadedLayout(screen.id, built, 'computer', live.textPct)) return null;
  } else if (screen.moment !== (armed ? 'hand_pick_' + mode : h.cards.some(c => c.held) ? 'hand_held_card' : HAND_STANDARD.moment)
      || source !== loadedLayout(screen.id, screen.moment, 'computer', live.textPct)) return null;
  const { layout } = live;
  const rounded = !fullComputerBlock(layout);
  if (rounded && (mode !== 'pick' || question || m?.by !== null || !roundingGutter(layout))) return null;
  // The first deal can show its homes before it can take input.
  const opening = layout.scale < 1 && entering && m.by === null && mode === 'pick' && !question;
  // The exchange above owns the outgoing lesson and the input lock.
  // On smaller screens measure the same homes while the faces swap.
  if (layout.scale < 1 && (!presenter || (question && underlay !== 'guild') || live.window.deviceScale !== 1
      || (!steering && ui.lesson?.device !== 'keys') || (ui.handLessonBefore && !swapping)
      || (!opening && !returning && (m?.name !== 'rest' || state.run.gateTick < h.inputFrom)))) return null;
  const due = firstHandLesson(state, ui), teachers = platesOf(file.elements);
  let list = file.elements;
  const keys = [FIRST_CARD, CARD_TOOLS];
  if (due?.keys.length !== keys.length || !keys.every((key, i) => due.keys[i] === key)) return null;
  if (armed) {
    // H13 omits both due plates from the list. H10 still retires the rack below.
    if (teachers.length) return null;
  } else if (outgoing) {
    const prior = ui.handLessonBefore;
    if (teachers.length || !prior || prior.moment !== due.moment || prior.keys.length !== keys.length
        || !keys.every((key, i) => prior.keys[i] === key)) return null;
  } else if (teachers.length !== keys.length || !keys.every((key, i) => teachers[i].lines.length === 1
      && teachers[i].lines[0].text_key === key && list.includes(teachers[i].plate) && lit(teachers[i].plate))) return null;
  const dim = list.findIndex(e => lit(e) && e.dim === 'play');
  const rack = list.findIndex(e => e.name === 'build strip panel');
  const panel = list[rack], strip = panel?.children?.[0];
  // The question binds a hand prefix without H10. Retire the visible
  // rack in the candidate only. Leave both shades and the answer intact.
  const shade = question ? list.find(e => lit(e) && e.dim === 'panel') : undefined;
  if (question && (!shade || list.indexOf(shade) <= rack || shade.children?.length
      || list.filter(e => lit(e) && e.dim === 'panel').length !== 1)) return null;
  if (outgoing || question) {
    if (!panel || !lit(panel) || panel.part !== 'panel.frame' || panel.children?.length !== 1
        || !strip || !lit(strip) || list.filter(e => e.name === panel.name).length !== 1) return null;
    list = list.slice();
    list[rack] = { ...panel, hidden: true };
  }
  if (dim < 0 || rack <= dim || !list[rack].hidden || list.some(slots)
      || strip?.name !== 'build strip' || strip.children?.filter(slots).length !== 12) return null;
  const gear = waveGear(state);
  if (!gear) return null;
  try {
    const clear = gear.map(e => {
      const b = box(e);
      need(b.box[0] >= 0 && b.box[1] >= 0 && right(b) <= width && foot(b) <= height);
      const [x, y, w, h] = b.box;
      if (!rounded) return at(e, x - gap, y - gap, w + 2 * gap, h + 2 * gap);
      need(/^(weapon|relic) slot [1-6]$/.test(e.name));
      const rect = { x, y, width: w, height: h }, home = pinnedRect(layout, rect, 'top_left');
      const centred = blockRect(layout, rect), { safe, pxPerUnit } = layout;
      need(home.x >= safe.x && home.y >= safe.y && home.x + home.width <= safe.x + safe.width
        && home.y + home.height <= safe.y + safe.height);
      // underLesson walks design boxes, including children. Reserve the
      // union of the slot against near pins, the block and far pins.
      const dx = Math.max(centred.x - home.x, safe.width - layout.block.width) / pxPerUnit;
      const dy = Math.max(centred.y - home.y, safe.height - layout.block.height) / pxPerUnit;
      return at(e, x - gap - dx, y - gap - dy, w + 2 * gap + dx, h + 2 * gap + dy);
    });
    if (gear.some((e, i) => underLesson([e], gear.slice(i + 1), e))
        // Only the question's dim may cross the rows, not the panel itself.
        || list.slice(dim + 1).some(e => e !== shade && lit(e) && underLesson([e], clear, e))) return null;
    const elements = [...list.slice(0, rack), ...gear, ...list.slice(rack)];
    if ((rounded || opening) && !fitOpeningRims(elements, source, state, h.cards, layout, opening)) return null;
    // Held replaces the rim's New tag; only its neighbours can lose a
    // duplicate. During the exchange measure the cards actually on screen.
    if (steering && !rounded && !opening)
      fitOpeningRims(elements, source, state, outgoing ? m.before! : h.cards, layout, entering);
    if (presenter && !armed && !question && m?.name === 'rest' && focus && 'card' in focus
        && live.window.deviceScale === 1 && (layout.scale < 1 || h.op === 2) && state.run.gateTick >= h.inputFrom)
      mountReading(file, elements, state, focus.card);
    // Toggling the tool off restores the charges lesson under the same pointer.
    // Use the final occupied row; move only the caption, never the targets.
    if (!armed && h.op === 1 && (reading === 'tool hold' || reading === 'tool banish')) {
      const tool = elements.find(e => e.name === reading);
      const tip = underLesson(elements, [teachers[1]!.plate], elements.find(e => e.name === 'detail ' + reading));
      if (tool && tip?.box) {
        const [x, , w, tall] = tip.box;
        const spot = besideRow(elements.filter(e => e !== tip), file, tool, x!, w!, tall!);
        if (Array.isArray(spot)) elements[elements.indexOf(tip)] = { ...tip, box: spot };
      }
    }
    return { ...file, elements };
  } catch (error) {
    if (error !== miss) throw error;
    return null;
  }
}

// Measure the surround from resting faces, never the rising or pulsing rim.
function surround(file: LayoutFile, state: State, rows: Box[], above?: Box, below?: Box) {
  const list = file.elements;
  const tag = Math.min(...rows.map(row => {
    const tags = (row.children ?? []).filter(k => lit(k) && (k.part === 'pill.dark.plain' || k.part === 'ribbon.card')
      && box(k).box[1] < 0);
    need(tags.length);
    return row.box[1] + Math.min(...tags.map(k => paint(box(k)).top));
  }));
  const named = (name: string) => one(list.filter(e => e.name === name));
  const bank = tools.order.map(id => {
    const host = named('tool ' + id);
    need(lit(host) && host.kind === 'tool' && host.children);
    const cap = one(host.children.filter(k => lit(k) && (k.part === 'key.square' || k.part === 'key.wide')));
    const count = one(host.children.filter(k => lit(k) && (k.part === 'badge.count' || k.part === 'badge.count.wide')));
    return { base: host.box[1] + paint(cap).end, top: host.box[1] + paint(count).top, y: host.box[1] };
  });
  const margin = height - Math.max(...bank.map(t => t.base));
  const title = one(handHeading(list)), ink = wordInk(saidBy(title), sizeAt(title, file), styles.styles.title.weight);
  need(ink && title.depth === HAND_DEPTHS.words && measure(file, title) <= title.box[2]);
  const heading = move(title, (width - title.box[2]) / 2, margin - (title.box[3] - ink.caps) / 2);
  const shade = at({ ...ground, name: 'head plate' }, heading.box[0] - side, heading.box[1] - pad,
    heading.box[2] + 2 * side, heading.box[3] + 2 * pad);
  need(shade.box[1] >= foot(named('experience bar')) + gap && right(named('health bar')) + gap <= shade.box[0]
    && right(shade) + gap <= named('gold plate').box[0]);

  // Leave the same clear foot beyond the focus stroke under both wings
  // as under the charges lesson. The unbroken second rail has no lesson.
  const floor = Math.max(...rows.map(foot)), start = floor + ring + (below ? Math.ceil(inputs.foot.clear_pt * pt) : 0);
  const stop = Math.min(...bank.map(t => t.y)) - (below ? 2 * gap : gap);
  const lower = Math.min(...bank.map(t => t.top)) - stop;
  need(lower > 0 && (!below || (below.box[1] >= start && foot(below) <= stop)));
  const counter = named('title banner counter'), level = named('level');
  need(counter.hidden && counter.part === 'pill.dark' && level.text_key === 'run.hud.level'
    && level.vars?.run_level === state.xp.level);
  const value = { name: 'head level', text_key: level.text_key, vars: { run_level: state.xp.level },
    size: level.size, scales: level.scales, style: level.style };
  const h = counter.box[3], w = Math.max(counter.box[2], measure(file, value) + 2 * h);
  const minimum = foot(above ?? shade) + gap;
  const seat = (height: number) => {
    const model = at({ name: 'head pill', part: counter.part, children: [at(value, h / 2, 0, w - h, height)] },
      (width - w) / 2, 0, w, height);
    return move(model, model.box[0], tag - lower - paint(model).end);
  };
  // If the raised tags leave too little room for the queue's backing,
  // use the level's own height, retaining its type and the full width.
  let pill = seat(h);
  if (above && pill.box[1] < minimum && level.box[3] < h) {
    need(level.box[3] >= sizeAt(value, file) * LINE_HEIGHT);
    pill = seat(level.box[3]);
  }
  const upper = tag - paint(pill).end;
  need(pill.box[1] >= minimum && foot(pill) < tag && upper > 0 && Math.abs(upper - lower) <= rule.within_pt * pt);

  return { title, heading, shade, pill, counter, named, tag, start, stop };
}

// Measure the strike against the pinned HUD alone. The retired crest
// must not limit the fall at rest or on either side of it.
const headRoom = (list: El[], heading: Box) => [...list.filter(e => e.pin), heading];

// The ordinary binder has already projected the HUD, faces and tools.
// Recover only the layout inputs for the header. The outgoing hand no
// longer draws the lessons, but its tags still occupy their lesson seats.
export function wideMotion(source: LayoutFile, file: LayoutFile, state: State, ui: RunUiFacts) {
  try {
    const m = ui.handMoment, h = state.run.overlay;
    need(h?.kind === 'hand' && h.handNo === 1 && h.op === 1 && h.cards.length === 3
      && source.shape === 'computer' && source.text_scale === 1 && file.text_scale === 1
      && (m?.name === 'entrance' || (m?.name === 'choice' && m.by === 'pick')));
    const due = m.name === 'choice' ? ui.handLessonBefore : firstHandLesson(state, ui);
    need(due && due.keys.length === 2 && due.keys[0] === FIRST_CARD && due.keys[1] === CARD_TOOLS);
    const lesson = handRoomFile(due.moment, 'computer');
    const { by, plates } = handLessonPlan(due, source, lesson, lesson);
    need(by < 0 && plates.length === 2);
    const list = file.elements, homes = list.filter(slots);
    need(homes.length === 12 && JSON.stringify(homes) === JSON.stringify(waveGear(state)));
    const frames = list.filter(e => e.role === 'row' && e.name.startsWith('card '));
    const base = anchors(file, source, frames);
    need(base && frames.length === h.cards.length);
    // Mirror bindHand's clear foot on a raised first lesson. anchors()
    // restored the frame origin; its bound children retain the tag inset.
    const shift = by - ring - Math.ceil(inputs.foot.clear_pt * pt);
    const rows = handCards(base.elements).map(box).map(row => move(row, row.box[0], row.box[1] + shift));
    const { heading, shade, pill, counter } = surround(base, state, rows, box(plates[0].plate), box(plates[1].plate));
    const title = one(list.filter(e => e.name === heading.name));
    const plate = one(list.filter(e => e.name === 'title banner plate'));
    const crest = one(list.filter(e => e.name === 'title banner crest'));
    const layout = headRoom(list, heading);
    const drop = handWordsDrop(layout, heading, capsOf);
    const word = projectHandFrame(layout, m, { steady: false, separateFlight: true }).at(-1)!;
    const opacity = m.stage.words?.light ?? 0;
    const elements = list.flatMap((e): El[] => {
      if (e === title) return [word];
      if (e === crest) return [];
      if (e === plate || e === counter) return [{ ...(e === plate ? shade : pill), opacity, hidden: !opacity }];
      if (e.depth === HAND_DEPTHS.rest) return [{ ...e, box: [...heading.box] }];
      if (e.depth === HAND_DEPTHS.strike) return [{ ...e, box: move(heading, heading.box[0], heading.box[1] - drop).box }];
      return [e];
    });
    return { ...file, elements };
  } catch (error) {
    if (error !== miss) throw error;
    return null;
  }
}

function fit(source: LayoutFile, file: LayoutFile, layout: WindowLayout, state: State, ui: RunUiFacts, keepHomes: boolean) {
  const hand = state.run.overlay, frame = ui.handMoment;
  need(hand?.kind === 'hand' && hand.op === 1 && hand.cards.length === 3 && !hand.banishAsk
    && state.xp.handsShown === hand.handNo && state.xp.level === hand.level && !state.xp.handQueue.length
    && state.run.gateTick >= hand.inputFrom && !state.run.end && !state.run.pause && !state.run.frozen
    && ui.handOpen == null && (!ui.handChain || (ui.handChain.from === 1 && ui.handChain.to === 1))
    && frame?.name === 'rest' && !frame.before && frame.chosen === null && frame.parts.swap === null
    && frame.stage.centre === 0 && frame.stage.words?.light === 1 && frame.parts.tools === 1 && frame.parts.roll === 1
    && frame.parts.cards.length === hand.cards.length && frame.parts.cards.every(c => c.light === 1 && c.rise === 1 && !c.fall && c.pulse === null)
    && layout.family === 'computer' && layout.pxPerUnit === 1 && layout.scale === 1
    && layout.widthPx === width && layout.heightPx === height && Object.values(layout.insetsPx).every(v => !v)
    && [layout.block, layout.safe].every(b => !b.x && !b.y && b.width === width && b.height === height)
    && source.text_scale === file.text_scale && [source, file].every(f => f.shape === 'computer' && !('lessonLane' in f)));
  const first = hand.handNo === 1, base = file.text_scale === 1;
  const list = file.elements, due = firstHandLesson(state, ui), teachers = platesOf(list);
  const keys = [FIRST_CARD, CARD_TOOLS];
  if (first) {
    need(base && due && due.keys.length === keys.length && teachers.length === keys.length
      && keys.every((key, i) => due.keys[i] === key && teachers[i].lines.length === 1
        && teachers[i].lines[0].text_key === key && list.includes(teachers[i].plate) && lit(teachers[i].plate)));
  } else {
    need(hand.handNo === 2 && (base || file.text_scale === 1.25) && !due && !teachers.length
      && keys.every(key => ui.lessonsSeen?.includes(key)));
  }
  const above = first ? box(teachers[0].plate) : undefined, below = first ? box(teachers[1].plate) : undefined;
  const rows = handCards(list).map(box);
  need(rows.length === hand.cards.length && rows.every(e => list.includes(e) && lit(e)));
  const { title, heading, shade, pill, counter, named, tag, start, stop } = surround(file, state, rows, above, below);
  const body = one((box(handCards(source.elements)[0]).children ?? []).filter(e => e.name.endsWith(' stat 1')));
  const panels = readings(file, state, rows, body, start, stop, below);
  const focus = ui.handFocus;
  need(!focus || ('card' in focus && Number.isInteger(focus.card) && panels[focus.card]));
  const detail = focus && 'card' in focus ? panels[focus.card] : [];

  // The first lesson hid the build's frame, not its bound gear. The
  // native wide opening keeps those homes. Other fits still lift their
  // complete strip, and only replace an exact presenter projection.
  const homes = first && base ? list.filter(slots) : [];
  if (homes.length) need(JSON.stringify(homes) === JSON.stringify(waveGear(state)));
  const build: El[] = [];
  if (keepHomes) {
    need(first && base && homes.length === 12 && named('build strip panel').hidden);
  } else if (base) {
    const frame = named('build strip panel');
    need(frame.children?.length === 1 && frame.children[0].name === 'build strip');
    const strip = box(frame.children[0]);
    need(lit(strip) && strip.children?.filter(slots).length === 12);
    const ceiling = foot(shade) + gap, limit = (above ?? pill).box[1] - gap;
    const tall = strip.box[3] + 2 * pad, span = strip.box[2] + 2 * side;
    need(tall <= limit - ceiling && span <= width);
    build.push(at({ ...ground, name: frame.name, children: [move(strip, side, pad)] },
      (width - span) / 2, (ceiling + limit - tall) / 2, span, tall));
  } else {
    const gear = list.filter(slots).map(box);
    need(gear.length === 12 && gear.every(e => paint(e).end + gap <= tag && right(e) + gap <= pill.box[0]));
  }
  const room = keepHomes ? headRoom(list, heading) : list.map(e => e === title ? heading : e);
  const drop = handWordsDrop(room, heading, capsOf);
  // Keep the draw order and object identities of controls, lesson plates,
  // and every other depth. Append nothing over the native teacher.
  const elements = list.flatMap((e): El[] => {
    if (e === title) return [heading];
    if (e.name === 'title banner plate') return [shade];
    if (e.name === 'title banner crest') return [];
    if (e === counter) return [pill];
    if (!keepHomes && homes.includes(e)) return [];
    if (e.name === 'build strip panel') return build;
    if (e.depth === HAND_DEPTHS.rest) return [{ ...e, box: [...heading.box] }];
    if (e.depth === HAND_DEPTHS.strike) return [{ ...e, box: move(heading, heading.box[0], heading.box[1] - drop).box }];
    if (e === above || (!above && e === rows[0])) return [...detail, e];
    return [e];
  });
  return { ...file, elements };
}

export function wideArcade(source: LayoutFile, file: LayoutFile, layout: WindowLayout, state: State, ui: RunUiFacts,
  keepHomes = false) {
  try { return fit(source, file, layout, state, ui, keepHomes); }
  catch (error) {
    if (error !== miss) throw error;
    return null;
  }
}
