// 037:6,12–14 and 057: the generated sideways hand. No screen selection,
// clock, or extra strip. This is a motion stage, NOT a face-fit decision.
import styles from '../../../data/ui/styles.json';
import { views } from '../../../data/views';
import type { HandCard, HandOverlay, State } from '../../../sim/contract/types';
import { runScreen } from '../../flow';
import { itemOf, supplyOf } from '../../item-art';
import type { LayoutElement, LayoutFile } from '../../layouts';
import type { RunUiFacts } from '../../run-moments';
import { pinnedRect, textScales, type Rect, type WindowLayout } from '../../window-rule';
import { handCards, laysNew } from '../hand-parts';
import { bindGeneratedHud, generatedHudTarget, type GeneratedHudTarget } from './hand-hud';
import { bindGeneratedTitle } from './hand-title';

/** Snapshot the pre-press overlay and its laid rows together (after the
 * lesson delta and real art, before animation). Keep for this pick only;
 * a chain can replace even the number of cards while a flight is running. */
export interface FlightStart {
  hand: HandOverlay;
  rows: LayoutElement[];
  seed: number;
  scale: number;
}

export interface FlightFrame {
  elements: LayoutElement[];
  file: LayoutFile;
  state: State;
  ui: RunUiFacts;
  layout: WindowLayout;
  flashing: string;
  start?: FlightStart;
}

const box = (b?: number[]): b is number[] =>
  b?.length === 4 && b.every(Number.isFinite) && b[2] > 0 && b[3] > 0;
const shown = (e: LayoutElement) => !e.hidden && (e.opacity ?? 1) === 1;
const matching = (a?: number[], b?: number[]) => box(a) && box(b) && a.every((v, i) => v === b[i]);
const rect = ([x, y, width, height]: number[]): Rect => ({ x, y, width, height });
const same = (a: readonly HandCard[], b: readonly HandCard[]) =>
  a.length === b.length && a.every((card, i) => card.kind === b[i]?.kind && card.item === b[i].item &&
    card.rank === b[i].rank && card.isNew === b[i].isNew && card.held === b[i].held && card.guaranteed === b[i].guaranteed);

function picture(row: LayoutElement, card: HandCard) {
  const id = card.kind === 'heal' || card.kind === 'gold' ? supplyOf(card.kind) : card.item;
  const art = row.children?.filter(e => e.name.endsWith(' art'));
  if (!id || row.role !== 'row' || !row.name.startsWith('card ') || row.pin !== 'centre' ||
      !shown(row) || !box(row.box) || art?.length !== 1) return null;
  const [el] = art;
  if (!shown(el) || el.fit !== 'contain' || !el.picture || itemOf(el.picture) !== id ||
      !box(el.box) || el.pin !== undefined || el.children !== undefined) return null;
  const [x, y, w, h] = el.box;
  if (x < 0 || y < 0 || x + w > row.box[2] || y + h > row.box[3]) return null;
  return { el, from: { x: row.box[0] + x, y: row.box[1] + y, width: w, height: h } };
}

// The composer pins a child through its parent; the HUD and the card have
// DIFFERENT anchors. Work in device pixels, then express the result back
// under the card's centre pin. Even a rounded block origin need not match it.
function moving(layout: WindowLayout, from: Rect, target: GeneratedHudTarget, t: number) {
  const a = pinnedRect(layout, from, 'centre');
  const b = pinnedRect(layout, rect(target.to), target.pin);
  // Same smoothstep as hand-parts (F2–3); no inferred duration, no last
  // synthetic frame when the schedule cuts a flight at the chain boundary.
  const k = t * t * (3 - 2 * t) / layout.pxPerUnit;
  return [from.x + (b.x - a.x) * k, from.y + (b.y - a.y) * k,
    from.width + (b.width - a.width) * k, from.height + (b.height - a.height) * k];
}

function departure(v: FlightFrame, hand: HandOverlay) {
  const { start, state, file, ui } = v;
  const f = ui.handMoment;
  if (!start || !f?.before || f.by !== 'pick' || f.chosen === null || !Number.isInteger(f.chosen) ||
      !f.before[f.chosen] || start.seed !== state.meta.seed || start.scale !== file.text_scale ||
      start.hand.banishAsk !== null || !same(start.hand.cards, f.before) || start.rows.length !== f.before.length ||
      !start.rows.every((row, i) => picture(row, f.before![i]))) return null;
  const chain = f.name === 'swap';
  if (chain ? hand.handNo !== start.hand.handNo + 1 || f.parts.swap === null :
      f.name !== 'choice' || hand.handNo !== start.hand.handNo || f.parts.swap !== null ||
      hand.op !== start.hand.op || hand.cost !== start.hand.cost || hand.level !== start.hand.level ||
      !same(hand.cards, f.before)) return null;
  const card = f.before[f.chosen];
  if (card.kind === 'weapon' || card.kind === 'relic') {
    const slots = card.kind === 'weapon' ? state.build.weapons : state.build.relics;
    const held = slots.filter(s => s.item === card.item);
    if (held.length > 1 || (held[0]?.rank ?? 0) !== card.rank - (chain ? 0 : 1) ||
        card.isNew !== (card.rank === 1)) return null;
  }
  const art = picture(start.rows[f.chosen], card);
  return art && { ...art, card };
}

/** On the fresh generated hosts after lesson, face and tool layout. Never
 * pass HUD/title output back into this stage. The caller owns fit, history
 * and availability; a miss must not publish the sample as a fallback. */
export function bindGeneratedFlight(v: FlightFrame) {
  const { file, layout, elements, state, ui, flashing } = v;
  const hand = state.run.overlay;
  const fail = { ok: false, reason: 'flight' } as const;
  if (hand?.kind !== 'hand' || ui.handMode !== 'pick' || runScreen(state, ui).id !== 'level_up' ||
      file.shape !== 'sideways_phone' || layout?.family !== file.shape || file.screen_id !== 'level_up' ||
      !textScales().includes(file.text_scale) || !('lessonLane' in file) ||
      !/^Level-up cards, hand_(standard|held_card|tools_used_up|fallback_only|short_one_item_heal_gold|short_two_items_heal)$/.test(file.screen) ||
      !Number.isFinite(layout.pxPerUnit) || !(layout.pxPerUnit > 0) ||
      !layout.safe || !box([layout.safe.x, layout.safe.y, layout.safe.width, layout.safe.height]) ||
      !views.hitFlashMostPerS.order.some(word => word === flashing)) return fail;

  const frame = ui.handMoment;
  const cards = frame?.before && !laysNew(frame.parts) ? frame.before : hand.cards;
  const rows = handCards(elements);
  if ((frame && frame.parts.cards.length !== (frame.before ?? hand.cards).length) ||
      rows.length !== cards.length || !rows.length || !rows.every((r, i) => picture(r, cards[i])) ||
      handCards(file.elements).length !== rows.length ||
      elements.some(e => e.name === 'build strip' || / (in flight|slot lit)$/.test(e.name))) return fail;
  const pick = frame?.by === 'pick';
  const start = pick ? departure(v, hand) : null;
  const t = frame?.parts.flight ?? null;
  const lit = frame?.parts.slotLit === true;
  if ((pick && !start) || ((lit || t !== null) && !start) || (t !== null && (lit || !(t >= 0 && t < 1)))) return fail;

  const xp = elements.findIndex(e => e.part === 'bar.xp.track');
  const dim = elements.findIndex(e => e.dim === 'play');
  const slot = /^(weapon|relic) slot \d+$/;
  const slots = file.elements.filter(e => slot.test(e.name));
  const actual = elements.filter(e => slot.test(e.name));
  const header = elements.slice(xp, dim);
  const health = header.filter(e => e.part === 'bar.health.track');
  const gold = header.filter(e => e.text_key === 'run.hud.gold');
  if (xp < 0 || dim <= xp || !slots.length || slots.length !== actual.length ||
      new Set(slots.map(s => s.name)).size !== slots.length || actual[0] !== elements[dim + 1] ||
      elements.filter(e => e.dim === 'play').length !== 1 || elements.filter(e => e.part === 'bar.xp.track').length !== 1 ||
      !slots.every((s, i) => s.name === actual[i].name && shown(actual[i]) && actual[i].pin === 'top_left' &&
        matching(s.box, actual[i].box)) ||
      health.length !== 1 || gold.length !== 1 || !shown(health[0]) || !shown(gold[0]) ||
      health[0].pin !== 'top_left' || gold[0].pin !== 'top_right' ||
      header.filter(e => e.name === 'clock' && e.pin === 'top' && shown(e)).length !== 1 ||
      elements.filter(e => e.part === 'bar.health.track').length !== 1 ||
      elements.filter(e => e.text_key === 'run.hud.gold').length !== 1) return fail;

  // bindGeneratedHud owns the strip's centre (including a replacement
  // boss). Do not pass those animated roots through handParts a second
  // time. Leave the side pins for handWordsDrop's clearance calculation.
  const end = elements.indexOf(actual[actual.length - 1]) + 1;
  if (elements.slice(dim + 1, end).some(e => !/^(weapon|relic) slot \d+(?: ready .+)?$/.test(e.name))) return fail;
  // Only the HUD slice is mutable. Do not clone the field or the face trees.
  let cut = end;
  while (cut < elements.length && /^(weapon|relic) slot \d+ ready .+$/.test(elements[cut].name)) cut++;
  const work = [...elements.slice(0, xp), ...structuredClone(elements.slice(xp, cut)), ...elements.slice(cut)];
  bindGeneratedHud(work, file, state, ui, flashing);
  const boundary = work.findIndex(e => e.dim === 'play');
  const prefix = work.slice(0, boundary);
  const sides = prefix.filter(e => e.pin !== 'top');
  const target = start && generatedHudTarget(work, state, start.card);
  if (start && (!target || !box(target.about) || !box(target.to) ||
      target.pin !== (start.card.kind === 'gold' ? 'top_right' : 'top_left'))) return fail;

  // The carried fallback path in handParts would append an unpinned
  // picture. Consume these two shares here only, never on both roads.
  const titleUi = frame && (lit || t !== null) ? {
    ...ui, handMoment: { ...frame, parts: { ...frame.parts, flight: null, slotLit: false } },
  } : ui;
  const title = bindGeneratedTitle([...sides, ...work.slice(boundary)], file, state, titleUi,
    flashing !== views.hitFlashMostPerS.order[0]);
  if (!title.ok) return title;
  const result = [...prefix, ...title.elements.slice(sides.length)];
  if (start && target) {
    if (lit) result.push({
      name: start.el.name + ' slot lit', box: target.about, pin: target.pin,
      stroke: styles.focus_ring.gold, stroke_w: styles.focus_ring.gold_w,
    });
    if (t !== null) result.push({
      name: start.el.name + ' in flight', picture: start.el.picture, fit: start.el.fit,
      pin: 'centre', box: moving(layout, start.from, target, t),
    });
  }
  return { ok: true, elements: result } as const;
}
