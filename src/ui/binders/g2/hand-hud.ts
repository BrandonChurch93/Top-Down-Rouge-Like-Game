// 037:6–7, 11, 14; 057:2, 5, 7. The generated sideways strip and the
// carried tablet's XP well. No live screen selection, extra strip or flight.
import { settingNumber } from '../../../data/index';
import { views } from '../../../data/views';
import type { HandCard, State } from '../../../sim/contract/types';
import { bindHud, bossStands, each, xpShare } from '../../bind';
import { boundHandFrame } from '../../bound';
import { HAND_STANDARD, runScreen } from '../../flow';
import { topFileOf } from '../../hud-top';
import { loadedLayout, type LayoutElement, type LayoutFile } from '../../layouts';
import type { RunUiFacts } from '../../run-moments';
import { referenceLayout } from '../../status-row-bar';
import { textScales } from '../../window-rule';
import { bind as bindBoss } from '../boss_bar';
import { handRestStrip } from '../hand-parts';

const ROW = /^(weapon|relic) slot \d+(?: ready .+)?$/;
const centre = (el: LayoutElement) => el.pin === 'top';
const PER_CENT = 100;

// Ask the normal flow which boss moment is behind the hand. Use only its
// centre, including its own clock. topFileOf uses the same pre-held bars in
// play and the stock eager files in tests; never load a file while drawing.
function bossCentre(lane: LayoutElement[], file: LayoutFile, state: State, ui: RunUiFacts): LayoutElement[] {
  if (!bossStands(state) || !ui.handMoment?.stage.centre) return lane;
  const route = runScreen({ ...state, run: { ...state.run, overlay: null } }, ui);
  if (route.id !== 'boss_bar' || !route.moment) return lane;
  const bar = topFileOf(referenceLayout(file.shape), Math.round(file.text_scale * PER_CENT), route.id, route.moment);
  if (!bar) return lane;
  const middle = structuredClone(bar.elements.filter(centre));
  bindBoss(middle, { screen: route.id, file: bar, state, ui });
  const first = lane.findIndex(centre);
  return lane.flatMap((el, i) => i === first ? middle : centre(el) ? [] : [el]);
}

// 057: the cyan reading survives even a gain that resets it to zero. Gold
// washes the track's own well, not a second track or a second XP reading.
function lightXp(track: LayoutElement, pulse: number | null, flashing?: string): void {
  if (pulse === null || !track.children) return;
  const steady = flashing !== undefined && flashing !== views.hitFlashMostPerS.order[0];
  const opacity = steady ? 1 : Math.sin(Math.PI * pulse);
  if (opacity > 0) track.children.push({ name: 'experience bar pulse', part: 'bar.fill.gold', well: true, opacity });
}

/**
 * After bound, before the content key and prepareHand. The carried HUD is
 * already bound and animated. Its track follows (not precedes) the dim;
 * leave every other host and the real cyan reading exactly as supplied.
 * A missing held source or a stale or ambiguous well keeps the ordinary page.
 */
export function bindCarriedXp(
  laid: LayoutFile, source: LayoutFile, state: State | null, ui: RunUiFacts, flashing: string,
): LayoutFile {
  const frame = ui.handMoment;
  if (frame?.name !== 'entrance' || !state || source.shape !== 'ipad' ||
      source.screen_id !== HAND_STANDARD.id || source.text_scale !== Math.max(...textScales()) ||
      laid === source || laid.elements === source.elements || laid.shape !== source.shape ||
      laid.screen_id !== source.screen_id || laid.screen !== source.screen || laid.text_scale !== source.text_scale ||
      source !== loadedLayout(HAND_STANDARD.id, HAND_STANDARD.moment, source.shape, Math.round(source.text_scale * PER_CENT))) return laid;
  const hand = state.run.overlay, pulse = frame.parts?.xpPulse;
  if (hand?.kind !== 'hand' || hand.banishAsk !== null || state.run.frozen || state.run.pause !== null ||
      state.run.end !== null || ui.controllerLost || ui.handMode !== 'pick' || frame.before !== null ||
      frame.by !== null || frame.chosen !== null || frame.step === null || frame.steps === null ||
      !Number.isInteger(frame.step) || !Number.isInteger(frame.steps) || frame.step < 0 || frame.step >= frame.steps ||
      pulse == null || !Number.isFinite(pulse) || pulse < 0 || pulse >= 1 || (pulse === 0) !== (frame.step === 0) ||
      frame.parts.cards?.length !== hand.cards.length || hand.cards.length !== settingNumber('hand_size') ||
      !views.hitFlashMostPerS.order.some(word => word === flashing) || runScreen(state, ui).moment !== HAND_STANDARD.moment) return laid;

  const original = source.elements.find(e => e.part === 'bar.xp.track');
  const cyan = original?.children?.[0];
  if (!original || original.pin !== 'span_top' || !original.box || original.children?.length !== 1 ||
      cyan?.part !== 'bar.fill.cyan' || !cyan.well) return laid;
  let track: LayoutElement | undefined, dim: LayoutElement | undefined;
  for (const e of each(laid.elements)) {
    if (e.part === original.part || e.name === original.name) {
      if (track) return laid;
      track = e;
    }
    if (e.dim === 'play') {
      if (dim) return laid;
      dim = e;
    }
    if (e.name === 'experience bar pulse' || e.part === 'bar.fill.gold') return laid;
    if ((e.name === cyan.name || e.part === cyan.part) && e !== track?.children?.[0]) return laid;
  }
  if (!track || !dim || dim.light !== frame.parts.field || !laid.elements.includes(dim) ||
      laid.elements.indexOf(track) <= laid.elements.indexOf(dim)) return laid;
  const amount = state.xp.handQueue.length ? 1 : xpShare(state);
  const expected = { ...original, children: [{ ...cyan, amount }] };
  if (!Number.isFinite(amount) || JSON.stringify(track) !== JSON.stringify(expected)) return laid;
  const lit = { ...track, children: [...track.children!] };
  lightXp(lit, pulse, flashing);
  if (lit.children.length === track.children!.length) return laid;
  return { ...laid, elements: laid.elements.map(e => e === track ? lit : e) };
}

/**
 * Once on a fresh copy, after lesson geometry. Bind just the HUD through its
 * two rows (including any ready pieces inserted by bindHud). Its level is
 * immediate. The pill shares the level key but is outside this slice; apply
 * the rest of the hand animation separately, not twice to this centre.
 */
export function bindGeneratedHud(
  elements: LayoutElement[], file: LayoutFile, state: State, ui: RunUiFacts, flashing?: string,
): void {
  if (file.screen_id !== 'level_up' || file.shape !== 'sideways_phone') return;
  const start = elements.findIndex(e => e.part === 'bar.xp.track');
  const dim = elements.findIndex(e => e.dim === 'play');
  if (start < 0 || dim <= start || !elements.some(e => e.name === 'head pill')) return;
  let end = dim + 1;
  while (end < elements.length && ROW.test(elements[end]!.name)) end++;
  if (end === dim + 1) return;

  const lane = elements.slice(start, end);
  bindHud(lane, state);
  const frame = ui.handMoment;
  elements[dim]!.light = frame?.parts.field ?? settingNumber('level_up_field_light');
  lightXp(elements[start]!, frame?.parts.xpPulse ?? null, flashing);
  const bound = bossCentre(lane, file, state, ui);
  const on = frame ? boundHandFrame(bound, frame, 'hud') : handRestStrip(bound);
  elements.splice(start, end - start, ...on);
}

export interface GeneratedHudTarget {
  /** Ring around the whole slot or readout, and destination of the picture. */
  about: number[];
  to: number[];
  pin: 'top_left' | 'top_right';
}

const visible = (e: LayoutElement) => !e.hidden && (e.opacity ?? 1) > 0;

/**
 * A non-drawing lookup for the chosen card (frame.before in a chain). The
 * caller maps both boxes by their pin before interpolating from the card.
 * A chain may already hold the item; prefer its real place to a new hole.
 */
export function generatedHudTarget(
  elements: readonly LayoutElement[], state: State, card: HandCard,
): GeneratedHudTarget | null {
  const supply = card.kind === 'heal' || card.kind === 'gold';
  let target: LayoutElement | undefined;
  if (supply) {
    target = elements.find(e => visible(e) && (card.kind === 'heal' ? e.part === 'bar.health.track' : e.text_key === 'run.hud.gold'));
  } else {
    if (card.item === null) return null;
    const slots = card.kind === 'weapon' ? state.build.weapons : state.build.relics;
    const held = slots.findIndex(s => s.item === card.item);
    if (held < 0 && !card.isNew) return null;
    const place = (held < 0 ? slots.length : held) + 1;
    target = elements.find(e => visible(e) && e.name === card.kind + ' slot ' + place);
  }
  if (!target?.box || (target.pin !== 'top_left' && target.pin !== 'top_right')) return null;
  const about = [...target.box];
  const [x, y, width, height] = about;
  if (supply) return { about, to: [x + (width - height) / 2, y, height, height], pin: target.pin };
  const art = target.children?.find(e => visible(e) && e.picture !== undefined)?.box;
  const to = art ? [x + art[0]!, y + art[1]!, art[2]!, art[3]!] : [...about];
  return { about, to, pin: target.pin };
}
