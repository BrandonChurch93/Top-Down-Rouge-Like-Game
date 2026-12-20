// 037:5, C5, LR234. Use immediately after the lesson on a fresh generated
// hand. Never accept a cached payout or infer a device from a lesson/window.
import { settingNumber } from '../../../data/index';
import { SKIP_FLOOR_XP } from '../../../sim/cards/index';
import type { State } from '../../../sim/contract/types';
import { runScreen } from '../../flow';
import type { LayoutElement, LayoutFile } from '../../layouts';
import type { RunUiFacts } from '../../run-moments';
import { laysNew } from '../hand-parts';
import type { Bindings, Keys } from '../remap_keys';
import { bindGeneratedTools } from './hand-tools';

// The page supplies the last witnessed device, this frame's core.bindings()
// and its own input readers. No UI dependency on the app or saved key map.
// A pointer without evidence of a finger is not a finger (nor a keyboard).
export type HandToolInput =
  | { lastDevice: 'pointer'; fingerLast: boolean }
  | { lastDevice: 'keys'; bindings: Bindings; ownKeys: () => Keys; capCode: (cap: string) => string | null }
  | { lastDevice: 'pad'; bindings: Bindings; ownButtons: (family: string) => Keys;
      promptsFamily: (setting: string) => string;
      padPlace: (cap: string, family: string) => number | null;
      padCap: (place: number, family: string) => string | null };

type Caps = Parameters<typeof bindGeneratedTools>[4]['caps'];
const tools = ['reroll', 'hold', 'banish', 'skip'] as const;

function capsFor(input: HandToolInput | null, ui: RunUiFacts): Caps | null {
  if (!input) return null;
  if (input.lastDevice === 'pointer') return input.fingerLast === true ? { by: 'finger' } : null;
  const binding = input.bindings;
  if (!binding) return null;
  let caps: Exclude<Caps, { by: 'finger' }>;
  let reads: (cap: string) => string | number | null;
  if (input.lastDevice === 'keys') {
    if (binding.keyboard !== ui.toolKeys || !input.ownKeys || !input.capCode) return null;
    caps = { by: 'keys', defaults: input.ownKeys() };
    reads = input.capCode;
  } else if (input.lastDevice === 'pad') {
    const family = binding.prompts;
    if (!family || !input.promptsFamily || input.promptsFamily(family) !== family ||
        !input.ownButtons || !input.padPlace || !input.padCap) return null;
    caps = { by: 'pad', defaults: input.ownButtons(family), controller: binding.controller };
    reads = cap => {
      const at = input.padPlace(cap, family);
      return at !== null && input.padCap(at, family) === cap ? at : null;
    };
  } else return null;

  // An absent row inherits its own map. A row of nulls means unbound,
  // not missing. Reject malformed/sparse slots before the binder calls find.
  const overrides = caps.by === 'keys' ? ui.toolKeys : caps.controller;
  const used = new Set<string | number>();
  for (const tool of tools) {
    const slots = overrides?.[tool] === undefined ? caps.defaults?.[tool] : overrides[tool];
    if (!Array.isArray(slots) || !slots.length) return null;
    for (const cap of slots) {
      if (cap === null) continue;
      if (typeof cap !== 'string' || !cap.trim()) return null;
      const code = reads(cap);
      if (code === null || used.has(code)) return null;
      used.add(code);
    }
  }
  return caps;
}

/** Quote and bind in one synchronous pass. An unresolved row must not be
 * composed. On a supplies-only deal the binder keeps Skip off (no payment).
 * The outgoing frame has no prior cost or charges; never price it as incoming. */
export function bindQuotedTools(
  elements: LayoutElement[], file: LayoutFile | null, state: State, ui: RunUiFacts, input: HandToolInput | null,
): ReturnType<typeof bindGeneratedTools> {
  const hand = state.run.overlay;
  if (hand?.kind !== 'hand' || state.run.end !== null || state.run.pause !== null || state.run.frozen
      || ui.controllerLost || hand.banishAsk !== null || hand.handNo !== state.xp.handsShown) {
    return { status: 'unresolved', reason: 'hand' };
  }
  const frame = ui.handMoment;
  if (frame?.name === 'choice' || ((frame?.name === 'swap' || frame?.before != null) && !laysNew(frame.parts))) {
    return { status: 'unresolved', reason: 'before' };
  }
  const screen = runScreen(state, ui);
  if (!file || file.shape !== 'sideways_phone' || file.screen_id !== 'level_up' || screen.id !== file.screen_id
      || file.screen !== 'Level-up cards, ' + screen.moment || !Array.isArray(file.elements)
      || elements === file.elements || elements.filter(e => e.role === 'row' && e.name.startsWith('card ')).length !== hand.cards.length) {
    return { status: 'unresolved', reason: 'layout' };
  }
  if (!Number.isSafeInteger(hand.cost) || hand.cost <= 0) return { status: 'unresolved', reason: 'quote' };
  const caps = capsFor(input, ui);
  if (!caps) return { status: 'unresolved', reason: 'bindings' };
  // Same inputs as sim/cards.skip, including the cost stored on this
  // queued hand rather than the player's level or the next XP threshold.
  const skipXp = Math.max(SKIP_FLOOR_XP, Math.floor(hand.cost * settingNumber('skip_xp_share')));
  return bindGeneratedTools(elements, file, state, ui, { skipXp, caps });
}
