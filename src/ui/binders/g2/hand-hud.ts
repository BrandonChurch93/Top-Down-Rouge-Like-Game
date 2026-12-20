// 037:6–7, 11, 14; 057:2, 5, 7. Only the strip folded into the generated
// sideways hand. No live screen selection, extra build strip or flight here.
import { settingNumber } from '../../../data/index';
import { views } from '../../../data/views';
import type { HandCard, State } from '../../../sim/contract/types';
import { bindHud, bossStands } from '../../bind';
import { runScreen } from '../../flow';
import { topFileOf } from '../../hud-top';
import type { LayoutElement, LayoutFile } from '../../layouts';
import type { RunUiFacts } from '../../run-moments';
import { referenceLayout } from '../../status-row-bar';
import { bind as bindBoss } from '../boss_bar';
import { handParts, handRestStrip } from '../hand-parts';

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
  const on = frame ? handParts(bound, frame.parts, false, frame) : handRestStrip(bound);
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
