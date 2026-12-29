// 037:6,12–14 and 057: the generated sideways hand and a carried tablet pick. No screen selection,
// clock, or extra strip. This is a motion stage, NOT a face-fit decision.
import type { CisternDraw } from '../../../app/hand-cistern';
import { settingNumber } from '../../../data/index';
import styles from '../../../data/ui/styles.json';
import { views } from '../../../data/views';
import { ticksOf } from '../../../sim/contract/ticks';
import type { HandCard, HandOverlay, State } from '../../../sim/contract/types';
import { each } from '../../bind';
import { pctOf } from '../../chest-extras';
import { HAND_STANDARD, runScreen } from '../../flow';
import { itemOf, supplyOf } from '../../item-art';
import { loadedLayout, type LayoutElement, type LayoutFile } from '../../layouts';
import type { RunUiFacts } from '../../run-moments';
import { SLOT_PART } from '../../strip-words';
import { blockRect, pinnedRect, textScales, type Rect, type WindowLayout } from '../../window-rule';
import { handCards, laysNew } from '../hand-parts';
import { FIRST } from '../teach_captions';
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

type Origin = 'centre' | 'block';
function picture(row: LayoutElement, card: HandCard, origin: Origin) {
  const id = card.kind === 'heal' || card.kind === 'gold' ? supplyOf(card.kind) : card.item;
  const art = row.children?.filter(e => e.name.endsWith(' art'));
  if (!id || row.role !== 'row' || !row.name.startsWith('card ') || row.pin !== (origin === 'block' ? undefined : 'centre') ||
      !shown(row) || !box(row.box) || art?.length !== 1) return null;
  const [el] = art;
  if (origin === 'block' && (row.bleed || el.bleed || el.well || el.crop || el.part)) return null;
  if (!shown(el) || el.fit !== 'contain' || !el.picture || itemOf(el.picture) !== id ||
      !box(el.box) || el.pin !== undefined || el.children !== undefined) return null;
  const [x, y, w, h] = el.box;
  if (x < 0 || y < 0 || x + w > row.box[2] || y + h > row.box[3]) return null;
  return { el, from: { x: row.box[0] + x, y: row.box[1] + y, width: w, height: h } };
}

// The composer pins a child through its parent; the HUD and the card have
// DIFFERENT anchors. Work in device pixels, then express the result back
// in the card's coordinates. A rounded block origin need not match a centre pin.
function moving(layout: WindowLayout, from: Rect, target: GeneratedHudTarget, t: number, origin: Origin) {
  const a = origin === 'block' ? blockRect(layout, from) : pinnedRect(layout, from, origin);
  const b = pinnedRect(layout, rect(target.to), target.pin);
  // Same smoothstep as hand-parts (F2–3); no inferred duration, no last
  // synthetic frame when the schedule cuts a flight at the chain boundary.
  const k = t * t * (3 - 2 * t) / layout.pxPerUnit;
  return [from.x + (b.x - a.x) * k, from.y + (b.y - a.y) * k,
    from.width + (b.width - a.width) * k, from.height + (b.height - a.height) * k];
}

function departure(v: FlightFrame, hand: HandOverlay, origin: Origin = 'centre') {
  const { start, state, file, ui } = v;
  const f = ui.handMoment;
  if (!start || !f?.before || f.by !== 'pick' || f.chosen === null || !Number.isInteger(f.chosen) ||
      !f.before[f.chosen] || start.seed !== state.meta.seed || start.scale !== file.text_scale ||
      start.hand.banishAsk !== null || !same(start.hand.cards, f.before) || start.rows.length !== f.before.length ||
      !start.rows.every((row, i) => picture(row, f.before![i], origin))) return null;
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
  const art = picture(start.rows[f.chosen], card, origin);
  return art && { ...art, card };
}

function cue(layout: WindowLayout, start: NonNullable<ReturnType<typeof departure>>,
  target: GeneratedHudTarget, t: number | null, origin: Origin): LayoutElement {
  if (t === null) return {
    name: start.el.name + ' slot lit', box: target.about, pin: target.pin,
    stroke: styles.focus_ring.gold, stroke_w: styles.focus_ring.gold_w,
  };
  return {
    name: start.el.name + ' in flight', picture: start.el.picture, fit: start.el.fit,
    ...(origin === 'centre' ? { pin: origin } : {}), box: moving(layout, start.from, target, t, origin),
  };
}

type ChoiceArt = Pick<LayoutElement, 'name' | 'picture'>;
const flyEnd = () => ticksOf(settingNumber('level_up_choice_fly_from_s') + settingNumber('level_up_choice_fly_s'));

// The same vacant plate and native inset must own the moving and still
// pictures. Borrow geometry only, never the bound picture, pips or rank.
function nativeArtBox(m: Moment, state: State, roots: LayoutElement[], source: LayoutFile,
  art: ChoiceArt, target: GeneratedHudTarget): [number, number, number, number] | null {
  if (m.name !== 'choice' || m.by !== 'pick' || m.chosen === null || m.parts.swap !== null
      || m.parts.slotLit || m.step === null || !Number.isInteger(m.step)
      || m.steps !== ticksOf(settingNumber('level_up_choice_s')) || m.step >= m.steps) return null;
  const card = m.before?.[m.chosen];
  // A delivered reserve is a new item too. A Hold armed on this hand
  // is not a delivery and must not borrow the vacant slot.
  const hand = state.run.overlay;
  const delivered = hand?.kind === 'hand' && hand.landedAt === m.chosen && hand.cards[m.chosen] === card;
  if (!card?.item || !art.picture || itemOf(art.picture) !== card.item || state.xp.handQueue.length
      || !card.isNew || (card.held && !delivered) || card.rank !== FIRST || (card.kind !== 'weapon' && card.kind !== 'relic')
      || target.pin !== 'top_left' || !matching(target.about, target.to)) return null;
  const all = [...each(roots)], name = 'weapon slot ' + FIRST;
  if (all.some(e => / (settled|in flight|slot lit)$/.test(e.name))
      || roots.some(e => e.picture && itemOf(e.picture) === card.item)) return null;
  const row = card.kind === 'weapon' ? state.build.weapons : state.build.relics;
  if (row.some(s => s.item === card.item)) return null;
  const to = card.kind + ' slot ' + (row.length + FIRST);
  const vacant = all.filter(e => e.name === to || (e.part === SLOT_PART && matching(e.box, target.about)));
  const slot = vacant[0];
  if (vacant.length !== 1 || !roots.includes(slot) || slot.name !== to || !shown(slot)
      || slot.part !== SLOT_PART || slot.pin !== target.pin || slot.children || slot.picture
      || !matching(slot.box, target.about) || !matching(slot.box, source.elements.find(e => e.name === to)?.box)) return null;
  const forms = all.filter(e => e.name === name), form = forms[0];
  const native = source.elements.find(e => e.name === name);
  const [x, y, w, h] = target.about;
  if (forms.length !== 1 || !roots.includes(form) || !shown(form) || form.part !== SLOT_PART
      || form.pin !== target.pin || !native || native.pin !== form.pin || !box(form.box) || !matching(native.box, form.box)
      || form.box[2] !== w || form.box[3] !== h) return null;
  const pictures = form.children?.filter(e => e.picture);
  if (pictures?.length !== 1) return null;
  const child = pictures[0];
  if (!shown(child) || child.name !== name + ' art' || !child.picture || child.pin || child.fit !== 'contain'
      || child.bleed || child.crop || child.well || child.part || child.children
      || itemOf(child.picture) !== state.build.weapons[0]?.item || !box(child.box)
      || !matching(child.box, native.children?.find(e => e.name === child.name)?.box)) return null;
  const [dx, dy, width, height] = child.box;
  if (dx < 0 || dy < 0 || dx + width > w || dy + height > h) return null;
  return [x + dx, y + dy, width, height];
}

// Only the sealed Portal and Tracery picks. Keep the caller's flight share.
export function flightArtBox(m: Moment, state: State, roots: LayoutElement[], source: LayoutFile,
  art: ChoiceArt, target: GeneratedHudTarget) {
  const first = ticksOf(settingNumber('level_up_choice_fly_from_s')), end = flyEnd();
  if (m.step === null || m.step < first || m.step >= end || m.parts.flight !== (m.step - first) / (end - first)) return null;
  return nativeArtBox(m, state, roots, source, art, target);
}

// Only the interval after flight and before the rules take this pick.
export function settledPicture(m: Moment, state: State, roots: LayoutElement[], source: LayoutFile,
  art: ChoiceArt, target: GeneratedHudTarget): LayoutElement | null {
  if (m.parts.flight !== null || m.step === null || m.step < flyEnd()) return null;
  const box = nativeArtBox(m, state, roots, source, art, target);
  return box && { name: art.name + ' settled', picture: art.picture, fit: 'contain', pin: target.pin, box };
}

// PC100's outgoing card is already animated. Its pulse grows the frame
// around stationary ink; the row and child offsets cancel. Even a hidden
// calm row names its award. No new clock or second copy of the source.
export function arcadePickCue(m: Moment, state: State, layout: WindowLayout, gear: LayoutElement[],
  row: LayoutElement, hud: LayoutFile): LayoutElement[] | null {
  const card = m.chosen === null ? null : m.before?.[m.chosen];
  if (!card?.item || card.rank !== FIRST || (card.kind !== 'weapon' && card.kind !== 'relic')
      || m.step === null || !Number.isInteger(m.step) || m.step < 0 || m.steps !== ticksOf(settingNumber('level_up_choice_s'))
      || m.step >= m.steps || row.pin || !box(row.box)) return null;
  const pictures = row.children?.filter(e => e.name.endsWith(' art') && e.picture);
  const el = pictures?.[0], target = generatedHudTarget(gear, state, card);
  if (!el?.picture || pictures?.length !== 1 || !box(el.box) || el.pin || itemOf(el.picture) !== card.item
      || !target || target.pin !== 'top_left' || !matching(target.about, target.to)) return null;
  const [x, y, width, height] = el.box;
  const start = { card, el, from: { x: row.box[0] + x, y: row.box[1] + y, width, height } };
  const t = m.parts.flight;
  if (m.parts.slotLit) return t === null ? [cue(layout, start, target, null, 'block')] : null;
  if (m.step < ticksOf(settingNumber('level_up_choice_fly_from_s'))) return t === null ? [] : null;
  if (t === null) {
    const settled = settledPicture(m, state, gear, hud, el, target);
    return settled && [settled];
  }
  const to = flightArtBox(m, state, gear, hud, el, target);
  return to && [cue(layout, start, { ...target, to }, t, 'block')];
}

// 037:6,12,14. Only the sealed first PC Portal pick. The carried HUD
// stays in place; its bound, still vacant slot is the destination.
export function portalCue(v: FlightFrame, held: LayoutElement[], body: LayoutElement[], calm: boolean) {
  const { state, ui, layout, file, elements, start } = v;
  const hand = state.run.overlay, m = ui.handMoment;
  if (!start || hand?.kind !== 'hand' || hand.handNo !== FIRST || hand.op !== FIRST || state.xp.handQueue.length ||
      file.shape !== 'computer' || file.text_scale !== 1.25 || layout.family !== file.shape ||
      !Number.isFinite(layout.pxPerUnit) || layout.pxPerUnit <= 0 || m?.name !== 'choice' ||
      m.step === null || m.steps === null || !Number.isInteger(m.step) || !Number.isInteger(m.steps) ||
      m.step < 0 || m.step >= m.steps || m.parts.slotLit !== calm) return null;
  const t = m.parts.flight;
  if (t !== null && (calm || !Number.isFinite(t) || t < 0 || t >= 1)) return null;
  const old = departure(v, hand, 'block');
  if (!old || !start.rows.every((row, i) => row.name === 'card ' + hand.cards[i].item)) return null;
  const { card } = old;
  if (!card.item || !card.isNew || card.held || card.rank !== FIRST ||
      (card.kind !== 'weapon' && card.kind !== 'relic')) return null;
  const slots = card.kind === 'weapon' ? state.build.weapons : state.build.relics;
  if (slots.some(s => s.item === card.item)) return null;
  const name = card.kind + ' slot ' + (slots.length + 1);
  const target = generatedHudTarget(elements, state, card);
  if (!target || target.pin !== 'top_left' || !matching(target.about, target.to)) return null;
  const vacant = (roots: LayoutElement[]) => {
    const found = [...each(roots)].filter(k => k.name === name || (k.part === SLOT_PART && matching(k.box, target.about)));
    const slot = found[0];
    return found.length === 1 && roots.includes(slot) && slot.name === name && slot.part === SLOT_PART &&
      shown(slot) && slot.pin === target.pin && matching(slot.box, target.about) && !slot.picture && !slot.children;
  };
  if (!vacant(held) || !vacant(elements) || [...each([...elements, ...body])].some(k =>
      k.name === 'build strip' || / (in flight|slot lit)$/.test(k.name))) return null;
  const inside = ({ x, y, width, height }: Rect) => x >= layout.safe.x && y >= layout.safe.y &&
    x + width <= layout.safe.x + layout.safe.width && y + height <= layout.safe.y + layout.safe.height;
  if (!inside(blockRect(layout, old.from)) || !inside(pinnedRect(layout, rect(target.about), target.pin))) return null;
  if (calm) return cue(layout, old, target, t, 'block');
  const roots = [...elements, ...body];
  if (t === null) return settledPicture(m, state, roots, file, old.el, target);
  const to = flightArtBox(m, state, roots, file, old.el, target);
  return to && cue(layout, old, { ...target, to }, t, 'block');
}

type Moment = NonNullable<RunUiFacts['handMoment']>;
type Carry = (current: LayoutFile, draw: CisternDraw, moment: Moment) => LayoutFile;

// Only the carried standard tablet, with the same held form. No lookup can
// load a form. The layout object also changes on a same-family resize.
function tablet(file: LayoutFile, draw: CisternDraw) {
  const { core, state, room, facts } = draw, layout = core.layout();
  const hand = state?.run.overlay, source = room.file, screen = core.screen();
  if (!state || state !== core.state() || facts !== core.ui() || draw.contact !== null || facts.controllerLost ||
      draw.view !== core.view() || draw.flashing !== core.flashing() || core.review !== null ||
      facts.handFocus != null || (facts.handChain?.to ?? FIRST) !== FIRST ||
      facts.handMode !== 'pick' || facts.handDetail || core.fixed() || core.halted() || core.holding() ||
      core.asking() || core.banner() || core.fading() || core.refused() || core.formRefused() ||
      state.run.frozen || state.run.pause || state.run.end || hand?.kind !== 'hand' || hand.banishAsk !== null ||
      screen.id !== HAND_STANDARD.id || screen.moment !== HAND_STANDARD.moment ||
      layout.family !== 'ipad' || source.shape !== layout.family || source.text_scale !== Math.max(...textScales()) ||
      source !== loadedLayout(screen.id, screen.moment, layout.family, core.store.textSizePct()) ||
      core.store.textSizePct() !== pctOf(source.text_scale) || file === source || file.elements === source.elements ||
      file.screen !== source.screen || file.screen_id !== screen.id ||
      file.shape !== source.shape || file.text_scale !== source.text_scale ||
      !Number.isFinite(layout.pxPerUnit) || layout.pxPerUnit <= 0) return null;
  const { safe } = layout;
  if (!safe || !box([safe.x, safe.y, safe.width, safe.height]) || safe.x < 0 || safe.y < 0 ||
      !(safe.x + safe.width <= layout.widthPx && safe.y + safe.height <= layout.heightPx)) return null;
  const all = [...each(file.elements)];
  if (all.some(e => e.name === 'build strip' || / (in flight|slot lit)$/.test(e.name))) return null;
  const slot = (e: LayoutElement) => /^(weapon|relic) slot \d+$/.test(e.name);
  const base = source.elements.filter(slot), slots = all.filter(slot);
  if (!base.length || base.length !== slots.length || new Set(slots.map(e => e.name)).size !== slots.length ||
      all.filter(e => e.part === SLOT_PART).length !== slots.length ||
      !slots.every((e, i) => e.part === SLOT_PART && file.elements.includes(e) && e.name === base[i].name && shown(e) &&
        e.pin === 'top_left' && e.pin === base[i].pin && matching(e.box, base[i].box))) return null;
  return { hand, state, layout, source, slots };
}

/** At a current resting presentation, before a short tap, remember only the
 * dealt pictures and their actual card boxes (ordinary or reserved). Discard
 * on cancellation or interruption. Supply a fresh bound page and the very
 * moment used to bind it. handParts already ran; never animate the rows again.
 * This first-hand proof does not adopt a queued hand or its replacement. */
export function captureCarriedFlight(rest: LayoutFile, draw: CisternDraw): Carry | null {
  const initial = tablet(rest, draw);
  if (!initial) return null;
  const { hand, state, layout, source } = initial, { core, facts } = draw;
  const m = facts.handMoment, cards = hand.cards.slice(), rows = handCards(rest.elements);
  if (m?.name !== 'rest' || m.before || m.chosen !== null || m.parts.swap !== null ||
      m.parts.cards.length !== cards.length || m.parts.tools !== 1 ||
      m.parts.cards.some(c => c.light !== 1 || c.rise !== 1 || c.fall !== 0 || c.pulse !== null) ||
      hand.handNo !== FIRST || state.run.gateTick < hand.inputFrom || state.xp.handQueue.length ||
      cards.length !== settingNumber('hand_size') || rows.length !== cards.length ||
      new Set(cards.map(c => c.item)).size !== cards.length ||
      !cards.every((c, i) => c.item && (c.kind === 'weapon' || c.kind === 'relic') && c.isNew && c.rank === 1 && !c.held &&
        rest.elements.includes(rows[i]) && rows[i].name === 'card ' + c.item && picture(rows[i], c, 'block'))) return null;
  const start: FlightStart = {
    seed: state.meta.seed, scale: rest.text_scale, hand: structuredClone(hand),
    rows: rows.map(({ name, role, box, children }) => structuredClone({
      name, role, box, children: children!.filter(e => e.name.endsWith(' art')),
    })),
  };
  const geometry = JSON.stringify(layout);
  const strip = JSON.stringify(initial.slots);
  const resting = new WeakSet<object>([rest, rest.elements]);
  return (current, now, moment) => {
    const f = now.facts.handMoment;
    if (!f || f !== moment || f.name !== 'choice' || f.by !== 'pick' ||
        !f.before || f.before.some((card, i) => card !== cards[i]) || f.parts.cards.length !== cards.length ||
        f.step === null || f.steps === null || !Number.isInteger(f.step) || !Number.isInteger(f.steps) ||
        f.step < 0 || f.step >= f.steps || now.core !== core || now.state !== state || now.facts !== facts ||
        now.room.file !== source || core.layout() !== layout || geometry !== JSON.stringify(layout) ||
        state.xp.handQueue.length || resting.has(current) || resting.has(current.elements)) return current;
    const { flight: t, slotLit } = f.parts;
    if (slotLit !== core.options().reduceMotion || (slotLit ? t !== null : t === null || !Number.isFinite(t) || t < 0 || t >= 1)) return current;
    const live = tablet(current, now);
    if (live?.hand !== hand || strip !== JSON.stringify(live.slots)) return current;
    const elements = current.elements;
    // Fallen cards can be hidden, but the bound hand still names each old
    // offer. Do not take a new launch point from a pulsing or falling row.
    if (!start.rows.every(r => elements.filter(e => e.role === r.role && e.name === r.name).length === 1)) return current;
    const old = departure({ file: current, elements, ui: facts, state, layout, flashing: now.flashing, start }, hand, 'block');
    if (!old) return current;
    const target = generatedHudTarget(elements, state, old.card);
    if (!target || target.pin !== 'top_left' || !matching(target.about, target.to)) return current;
    const empty = live.slots.filter(e => matching(e.box, target.about));
    if (empty.length !== 1 || empty[0].children || empty[0].picture) return current;
    const inside = ({ x, y, width, height }: Rect) => x >= layout.safe.x && y >= layout.safe.y &&
      x + width <= layout.safe.x + layout.safe.width && y + height <= layout.safe.y + layout.safe.height;
    if (!inside(blockRect(layout, old.from)) || !inside(pinnedRect(layout, rect(target.about), target.pin))) return current;
    return { ...current, elements: [...elements, cue(layout, old, target, t, 'block')] };
  };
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
      rows.length !== cards.length || !rows.length || !rows.every((r, i) => picture(r, cards[i], 'centre')) ||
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
  if (start && target && (lit || t !== null)) result.push(cue(layout, start, target, t, 'centre'));
  return { ok: true, elements: result } as const;
}
