// After roomUnderBanner and a fresh bound, before the content key. The page
// being read is the last one actually shown, not a new picture made to ask
// where focus would land. No press, focus write or lesson credit here.
import { each } from '../ui/bind';
import { handNave } from '../ui/binders/g2/hand-nave';
import { takesPress, type Composed } from '../ui/compose';
import { HAND_STANDARD } from '../ui/flow';
import type { LayoutFile } from '../ui/layouts';
import { textScales } from '../ui/window-rule';
import type { Core } from './core';
import { ringOn } from './focus-ring';
import { PAD_SOURCES } from './inputs/gamepad';
import type { Focus } from './inputs/intents';
import { capCode, ownKeys, QUICKS } from './inputs/keyboard';
import type { LiftChoice } from './lift-choice';

interface Input {
  core: Core;
  source: LayoutFile | null;
  file: LayoutFile;
  focus: Focus;
  lastDevice: 'pointer' | 'keys' | 'pad';
  controls: Composed['controls']; // controlsNow(), empty while stale
  lifts: LiftChoice;
  contact: { id: string } | null; // rest ?? pick, even after a device change
  previous: LanternPage | null;
}

function waiting(lifts: LiftChoice, core: Core) {
  if (lifts.holds('Enter') || lifts.holds('NumpadEnter') || lifts.holds('Space') || PAD_SOURCES.some(s => lifts.holds(s))) return true;
  const keys = core.bindings().keyboard ?? ownKeys();
  return QUICKS.some(row => (keys[row] ?? ownKeys()[row] ?? []).some(cap => {
    const code = cap && capCode(cap);
    return !!code && lifts.holds(code);
  }));
}

// Keep the deal by identity AND value: a reroll can keep the hand number,
// a slot, an item name and even every pixel of a target. Never retain bound
// hosts; prepareHand may write depths into them after this call.
function deal(core: Core, source: LayoutFile | null) {
  const state = core.state(), ui = core.ui(), layout = core.layout();
  const hand = state?.run.overlay, screen = core.screen();
  if (!state || !source || hand?.kind !== 'hand' || hand.banishAsk !== null || ui.handMode !== 'pick'
      || state.run.pause || state.run.end || state.run.frozen || state.run.gateTick < hand.inputFrom
      || ui.controllerLost || ui.handDetail || ui.handMoment?.name !== 'rest' || !ui.lesson
      || core.fixed() || core.review || core.holding() || core.halted() || core.asking() || core.fading()
      || core.refused() !== null || core.formRefused() !== null || core.banner() !== null
      || screen.id !== HAND_STANDARD.id || screen.moment !== HAND_STANDARD.moment
      || layout.family !== 'computer' || source.shape !== layout.family || source.screen_id !== screen.id
      || source.text_scale !== textScales().at(-1) || source.text_scale * 100 !== core.store.textSizePct()
      || 'lessonLane' in source) return null;
  const value = JSON.stringify([hand.handNo, hand.op, hand.inputFrom, hand.cards, state.charges,
    layout, core.saveStands(), ui.lessonsSeen]);
  return { state, source, layout, hand, cards: [...hand.cards], value };
}

type Deal = NonNullable<ReturnType<typeof deal>>;
function same(a: Deal, b: Deal | null) {
  return b !== null && a.state === b.state && a.source === b.source && a.layout === b.layout &&
    a.hand === b.hand && a.value === b.value && a.cards.every((card, i) => card === b.cards[i]);
}

// A consumer may keep the receipt, not edit its test or reach back through
// it into the simulation, original layout or submitted controls.
const matches = Symbol('presented hand');
export interface LanternPage {
  [matches](now: Deal, hosts: string, controls: Composed['controls']): boolean;
}

// Seal only a fresh kitHolds success, alongside (not instead of) the ordinary
// HandFrame. Pass back the exact same normal, visible submission, or null for
// a cover, stale picture or loss. Discard the receipt on those paths too.
function receipt(core: Core, first: Deal, hosts: string) {
  return (page: Composed) => {
    const controls = page.controls, positions = JSON.stringify(controls);
    const proof: LanternPage = Object.freeze({
      [matches](now: Deal, next: string, list: Composed['controls']) {
        return controls === list && hosts === next && same(first, now) && positions === JSON.stringify(list);
      },
    });
    return (submitted: Composed | null): LanternPage | null =>
      page === submitted && controls === page.controls && positions === JSON.stringify(controls)
        && same(first, deal(core, first.source)) ? proof : null;
  };
}

export function handLantern({ core, source, file, focus, lastDevice, controls, lifts, contact, previous }: Input) {
  const now = deal(core, source);
  if (!now || !source || file === source || file.elements === source.elements ||
      file.shape !== source.shape || file.screen !== source.screen || file.screen_id !== source.screen_id ||
      file.text_scale !== source.text_scale || 'lessonLane' in file) {
    return { laid: file, seal: null };
  }
  // Compare the unexpanded press hosts. A tool caption can have come and
  // gone; the cards and tools under it still have to be the same ones.
  const hosts = JSON.stringify([...each(file.elements)].filter(takesPress));
  const seal = receipt(core, now, hosts);
  if (lastDevice === 'pointer' || !previous?.[matches](now, hosts, controls)) return { laid: file, seal };
  const ring = focus.peek(core.screen(), controls);
  const target = controls.find(c => c.id === ring && c.enabled);
  if (!ringOn(target, now.layout.pxPerUnit)) return { laid: file, seal };
  const expanded = handNave({ state: now.state, ui: core.ui(), layout: now.layout, source, file,
    page: { controls }, owner: lastDevice, ring, pressed: contact !== null || waiting(lifts, core) });
  // Nave detaches only the choice. Isolate the remaining hosts as well so
  // the recipient's depth writes cannot leak into the independent fallback.
  return { laid: expanded ? structuredClone(expanded) : file, seal };
}
