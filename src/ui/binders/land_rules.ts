// The binder of the land's rule, told once (game-plan/SCREENS-run.md, Screen 19, l.1004 to l.1027): the notice
// with the words of the rule of the land the run is on, over the run's own HUD. See src/ui/bind.ts for a
// binder's shape. Which land has a rule is the data's: a land has one when the text holds its line
// (GAME-PLAN-text.md, run.hud.land_rule_la<land>) and the screen its moment (land_rule_la<land>).
// The notice is shown "once on the player's first meeting with that land's rule" (l.1026). The meeting is the
// contract's event `landRuleMet { land }` (CONTRACT 3, src/sim/contract/events.ts); an event is gone after its
// step, so its tick is kept by the app (RunFacts.landRuleMetAt, read by `ruleMetAt` of src/ui/run-moments.ts),
// and with none the notice does not show.
import { settingNumber } from '../../data/index';
import type { State } from '../../sim/contract/index';
import { ticksOf } from '../../sim/contract/ticks';
import { bindHud, each, kids } from '../bind';
import type { Binder } from '../bind';
import type { LayoutElement } from '../layouts';
import { fadeShare, fadeTo, plainHud } from '../run-moments';
import type { RunUiFacts } from '../run-moments';
import { hasWords } from '../words';

export const screens = ['land_rules'] as const;

/** The setting of the seconds the notice stands, its fade within them (l.1026, LR497). */
export const STAYS = 'land_rule_caption_s';
/** The setting of the seconds of its fade, the last of its stay (l.1026, "it fades over its last 0.4 s"; DV17, the data agent, Dec 3, 2026). */
export const FADES = 'land_rule_caption_fade_s';
/** How much of the notice shows at a tick, met at `met`: whole, then less over the last of its stay (`fadeShare`). */
export const shareAt = (tick: number, met: number): number => fadeShare(tick, met + stayTicks(), ticksOf(settingNumber(FADES)));
/** The ticks of the notice's stay. */
export const stayTicks = (): number => ticksOf(settingNumber(STAYS));
/** Whether the notice's stay has run out at a tick, met at `met`. */
export const stayOver = (tick: number, met: number): boolean => tick >= met + stayTicks();
const KEYS = 'run.hud.land_rule_la';
const MOMENTS = 'land_rule_la';

/** The text key of a land's rule: the lesson's name in the save, as the keys of teach_captions are. */
export const ruleKey = (land: number): string => `${KEYS}${land}`;
/** The moment of a land's rule in the screen's own list. */
export const ruleMoment = (land: number): string => `${MOMENTS}${land}`;
/** Whether a land has a rule to tell: the text holds its line. */
export const hasRule = (land: number): boolean => hasWords(ruleKey(land));

/**
 * The moment that shows now, or null. The notice stands over the plain HUD from the first meeting with the
 * rule for land_rule_caption_s of world ticks, once: never on a save that has seen it (RunFacts.lessonsSeen),
 * never with no meeting known (RunFacts.landRuleMetAt), never on a land with no rule.
 */
export function momentOf(state: State, ui: RunUiFacts): string | null {
  const { land } = state.meta.level;
  if (!plainHud(state, ui) || !hasRule(land)) return null;
  const met = ui.landRuleMetAt ?? null;
  if (met === null || (ui.lessonsSeen ?? []).includes(ruleKey(land))) return null;
  const { tick } = state.clock;
  return tick >= met && !stayOver(tick, met) ? ruleMoment(land) : null;
}

/** The notices of a file: each plate that holds the words of a land's rule. */
function notices(elements: LayoutElement[]): { plate: LayoutElement; words: LayoutElement }[] {
  const out: { plate: LayoutElement; words: LayoutElement }[] = [];
  for (const plate of each(elements)) {
    const words = kids(plate).find((k) => k.text_key?.startsWith(KEYS) === true);
    if (words !== undefined) out.push({ plate, words });
  }
  return out;
}

/**
 * A loose piece of a file's top: one that may leave the design box (`bleed`), is pinned to no edge and is no dim.
 * In the notice's files these are the composing's own picture of a field under the notice (ground shadows, the
 * rider's shadow, a mount health bar, the land's ground marks), laid loose where the HUD's files hold theirs in
 * the field's one group.
 */
export const looseOfField = (el: LayoutElement): boolean => el.bleed === true && el.pin === undefined && (el.dim === undefined || el.dim === false);

export const bind: Binder = (elements, { state, ui }) => {
  if (state === null) return;
  bindHud(elements, state);
  // PICK (O1280, fault 8; the lead's ruling of Dec 5, 2026, 4:22 AM MT; SCREENS-run.md l.1004 to l.1027, Screen
  // 19 is "the notice ... over the run's own HUD", and research/round7/compose/SCHEMA.md l.34: over the live
  // field every piece of a file's top but the backdrop and the dim carries a `pin`): with a ride on, the
  // field is the world's own, so no loose piece of the file's stand-in field is drawn. The composer leaves
  // out only those with children or a picture; the rest (shadows, the bar, the ground marks) stood on the
  // true field at fixed spots of the window while the notice was up. With no ride on they stand as carried.
  for (const el of elements) if (looseOfField(el)) el.hidden = true;
  const met = (ui as RunUiFacts).landRuleMetAt ?? null;
  // A file holds the notice of one land, composed for that land's words: it is shown on that land's runs and
  // taken off on any other (the moment of the run's land is the file to open, ruleMoment).
  const own = ruleKey(state.meta.level.land);
  for (const { plate, words } of notices(elements)) {
    if (words.text_key !== own) plate.hidden = true;
    else if (met !== null) fadeTo(plate, shareAt(state.clock.tick, met));
  }
};
