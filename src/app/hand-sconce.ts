// PC keyboard or PC150 Xbox, first settled carried hand only. No loads, focus writes,
// gesture synthesis or second submission path. One rail per game instance.
import type { State } from '../sim/contract/types';
import { handRoomPct } from '../ui/binders/first-hand-lesson';
import type { Roomed } from '../ui/binders/g2/banner-room';
import { balconyRail, type handBalcony } from '../ui/binders/g2/hand-balcony';
import { tympanumRail } from '../ui/binders/g2/hand-tympanum';
import { CARD_TOOLS, FIRST_CARD, HAND_MOMENTS, platesOf } from '../ui/binders/teach_captions';
import { compose, type Composed, type ComposeOptions } from '../ui/compose';
import { HAND_STANDARD, LIVE_SCREENS } from '../ui/flow';
import { loadedLayout, type LayoutFile } from '../ui/layouts';
import type { RunUiFacts } from '../ui/run-moments';
import type { Core } from './core';
import { LESSONS } from './hand-ahead-dress';
import { handPressKey } from './hand-baton';
import { handPorch, pcButtons, releasePorch } from './hand-porch';
import type { HandFrame } from './hand-submit';
import { fixedPlaces, PAD_SOURCES, padSource } from './inputs/gamepad';
import type { Focus } from './inputs/intents';
import { capCode, keyIntent, ownKeys, QUICKS } from './inputs/keyboard';
import { observeLift, type LiftChoice } from './lift-choice';

interface Command {
  lastDevice: 'keys' | 'pad' | 'pointer';
  focus: Focus;
  lifts: LiftChoice;
  // Actual sources given to lifts.press, including a key since remapped.
  codes?: ReadonlySet<string>;
  page: Composed | null;
  // Identity of the actual installed page, never the screen being built.
  priorScreen?: string | null;
  openingClear?: boolean;
  frame: HandFrame | null;
  controls: Composed['controls'];
  mixed: boolean; // any competing contact, even if the last event was a key
  clear: boolean; // held forms and widths, current fit, normal live unobstructed route
}
interface Draw {
  core: Core;
  room: Roomed;
  state: State | null;
  facts: RunUiFacts;
  view: unknown;
  flashing: string;
  options: ComposeOptions;
  command(): Command;
}

function waiting(core: Core, lifts: LiftChoice, actual?: ReadonlySet<string>) {
  const codes = new Set(['Enter', 'NumpadEnter', 'Space', ...PAD_SOURCES, ...(actual ?? [])]);
  const keys = core.bindings().keyboard, defaults = ownKeys();
  for (const row of QUICKS) for (const cap of [...defaults[row], ...keys?.[row] ?? []]) {
    const code = cap && capCode(cap);
    if (code) codes.add(code);
  }
  return [...codes].filter(code => lifts.holds(code));
}

// Only a missing page or an identified live ride can lack a hand
// predecessor. An empty, disabled or stale hand is not a cold opening.
function beforeHand(now: Command, pad: boolean) {
  if (now.frame !== null || now.openingClear === false || now.codes?.size !== 0
    || now.lifts.sources().size !== 0 || !now.clear || now.mixed
    || (pad ? now.lastDevice !== 'pad' || now.openingClear !== true : now.lastDevice !== 'keys')) return false;
  if (now.page === null) return now.priorScreen == null && now.controls.length === 0;
  return !!now.priorScreen && LIVE_SCREENS.includes(now.priorScreen) && now.controls === now.page.controls
    && !now.controls.some(c => c.id.startsWith('card:') || c.id.startsWith('run.card.tool_'));
}

function singleCard(controls: Composed['controls'], ring: string) {
  const matches = controls.filter(c => c.id === ring);
  return ring.startsWith('card:') && matches.length === 1 && matches[0].enabled && !matches[0].unseen;
}

// The frame's callbacks must not retain the earlier page, its receipt, or
// the request containing the bound, depth-tagged elements.
function observe({ core, state, facts: ui, command, view, flashing, options }: Draw, source: LayoutFile,
  first: LayoutFile, second: LayoutFile, base: LayoutFile, focus: Focus, lifts: LiftChoice, ring: string,
  pending: string[], pad: boolean) {
  const screen = core.screen(), layout = core.layout(), pct = core.store.textSizePct();
  const lesson = ui.lesson, win = core.window();
  const buttons = pad && pcButtons(core);
  const confirm = pad ? padSource(fixedPlaces(core.bindings().prompts).confirm) : null;
  const get = (id: string, m: string, size = pct) => loadedLayout(id, m, layout.family, size);
  const stamp = () => JSON.stringify([core.screen(), core.bindings(), core.saveStands(), state?.run.overlay,
    state?.run.gateTick, state?.build, state?.charges, state?.xp, ui.handMoment, ui.handFocus, ui.handDetail,
    ui.handMode, ui.handOpen, ui.handChain, ui.lesson, ui.lessonsSeen, layout, options.scroll]);
  const before = stamp();
  function fresh(now: Command, measurement?: Composed['controls']) {
    const controls = measurement ?? now.controls;
    if (pad && (!buttons || now.lastDevice !== 'pad' || !now.codes || now.codes.size !== pending.length
      || lifts.sources().size !== pending.length || (pending.length && pending[0] !== confirm)
      || (!measurement && now.priorScreen !== screen.id) || ui.lesson !== lesson || core.window() !== win
      || pcButtons(core) !== buttons)) return false;
    return now.clear === true && now.mixed === false && now.lastDevice === (pad ? 'pad' : 'keys') && now.focus === focus
      && now.lifts === lifts && (measurement ? beforeHand(now, pad) : !!now.page && now.controls === now.page.controls)
      && focus.peek(screen, controls) === ring && !core.fixed() && !core.halted() && !core.holding()
      && !core.asking() && core.review === null && core.fading() === null && core.banner() === null
      && core.refused() === null && core.formRefused() === null && core.layout() === layout
      && core.state() === state && core.ui() === ui && !ui.controllerLost && core.store.textSizePct() === pct
      && core.view() === view && core.flashing() === flashing && before === stamp()
      && source === get(screen.id, HAND_STANDARD.moment) && first === get(LESSONS, HAND_MOMENTS.first)
      && second === get(LESSONS, HAND_MOMENTS.second) && base === get(LESSONS, HAND_MOMENTS.first, handRoomPct())
      && (!pending.length || !now.codes || now.codes.has(pending[0]))
      && JSON.stringify(waiting(core, lifts, now.codes)) === JSON.stringify(pending);
  }
  function choice(code: string) {
    if (pad) return code === confirm ? ring : null;
    const i = keyIntent(code, 'hand', false, core.bindings());
    return i?.kind === 'quick' ? 'card:' + i.position : i?.kind === 'confirm' ? ring : null;
  }
  function live(picture: Composed, frame: HandFrame) {
    const now = command();
    return now.page === picture && now.frame === frame && fresh(now);
  }
  return { fresh, live, choice };
}

// Do not retain a seal, page or frame in the outgoing body.
function ownsInput(command: Draw['command'], lifts: LiftChoice, focus: Focus, pad: boolean) {
  return () => {
    const now = command();
    return now.lifts === lifts && now.focus === focus && now.clear && !now.mixed
      && now.lastDevice === (pad ? 'pad' : 'keys') && now.codes?.size === 0
      && (!pad || (now.priorScreen === HAND_STANDARD.id && lifts.sources().size === 0
        && !!now.page && now.controls === now.page.controls));
  };
}

function watch(core: Core, source: LayoutFile, shape: LayoutFile, picture: Composed, frame: HandFrame,
  command: Draw['command'], lifts: LiftChoice, focus: Focus, code: string, target: string,
  returned: ((page: Composed, frame: HandFrame) => boolean) | null) {
  const opening = handPressKey(core.screen(), core.state()?.run.overlay ?? null);
  observeLift(lifts, code, (card, hand) => {
    if (card === target && hand === opening && frame.current(source, picture) && (!returned || returned(picture, frame)))
      releasePorch(core, source, shape, card, ownsInput(command, lifts, focus, !!returned));
  });
}

/** Opt in to Portal / Tympanum only with actual press-code history.
 * Call land on the current submitted frame just before lifts.press, with
 * the actual key code and liftCard result. Clear on loss, interrupted or
 * bypassed route, release and cancellation. A refusal never consumes input. */
export function handSconce(gallery = false) {
  const rail = gallery ? tympanumRail() : balconyRail();
  function propose(carried: LayoutFile, draw: Draw, keyOf: (file: LayoutFile) => string) {
    const { core, room, state, facts: ui, command, view, flashing, options } = draw;
    const { file: source } = room;
    const screen = core.screen(), layout = core.layout(), pct = core.store.textSizePct();
    const input = command(), { focus, lifts, page } = input;
    const pad = gallery && pct === 150 && input.lastDevice === 'pad';
    const device = pad ? 'controller' : 'keys';
    // Portal can price its whole keyboard hand before the first focus report.
    // Borrow only an enabled card ring, never a pending key or a reading.
    const opening = gallery && pct === 125 && !ui.handFocus && input.lastDevice === 'keys';
    const cold = gallery && (pct === 150 || opening) && (page === null
      || (input.priorScreen !== undefined && input.priorScreen !== HAND_STANDARD.id));
    if (!state || (!page && !cold) || screen.id !== HAND_STANDARD.id || screen.moment !== HAND_STANDARD.moment
      || layout.family !== 'computer' || (pct !== 150 && !(gallery && pct === 125)) || !options.overScene
      || options.deviceScale !== core.window().deviceScale || options.shut !== core.shut) return rail.clear();
    const get = (id: string, m: string, size = pct) => loadedLayout(id, m, layout.family, size);
    const first = get(LESSONS, HAND_MOMENTS.first), second = get(LESSONS, HAND_MOMENTS.second);
    const base = get(LESSONS, HAND_MOMENTS.first, handRoomPct());
    const bindings = core.bindings(), pending = waiting(core, lifts, input.codes);
    if (!first || !second || !base || pending.length > 1) return rail.clear();
    const hand = state.run.overlay;
    if (cold && (!beforeHand(input, pad) || pending.length || ui.handFocus || ui.handDetail || ui.handOpen != null
      || ui.lesson?.device !== device || ui.handMode !== 'pick' || ui.handMoment?.name !== 'rest'
      || ui.controllerLost || state !== core.state() || ui !== core.ui() || state.run.pause
      || state.run.end || state.run.frozen || hand?.kind !== 'hand' || hand.handNo !== 1 || hand.op !== 1
      || hand.banishAsk !== null || state.run.gateTick < hand.inputFrom)) return rail.clear();
    // Read only the already bound body. Never install, prepare, present or
    // land on this measure. Its controls die with the synchronous proposal.
    const measurement = cold ? compose(carried, layout, options).controls : undefined;
    const reading = measurement ?? input.controls;
    const ring = focus.peek(screen, reading);
    if (opening && (input.codes?.size !== 0 || lifts.sources().size !== 0
      || (!cold && input.priorScreen !== screen.id))) return rail.clear();
    if (!ring || (cold || opening ? !singleCard(reading, ring)
      : !reading.some(c => c.id === ring && c.enabled && !c.unseen))) return rail.clear();
    // An ordinary hand can lend its enabled ring, never a press or a receipt.
    if (pad && (reading.filter(c => c.id === ring).length !== 1
      || (!ui.handFocus && !singleCard(reading, ring)) || (pending.length && !input.frame))) return rail.clear();
    const { fresh, live, choice } = observe(draw, source, first, second, base, focus, lifts, ring, pending, pad);
    const controls = input.controls.slice(), saved = JSON.stringify(controls);
    if (!fresh(input, measurement)) return rail.clear();
    const request: Parameters<typeof handBalcony>[0] = {
      source, carried, screen, state, ui, layout, view, flashing, first, second, base,
      bindings, ownKeys, capCode, owner: input.lastDevice, pressed: pending.length !== 0, ring, clear: input.clear,
      sibling: room.sibling,
      current(r) {
        const now = command();
        return request === r && now.page === page && now.frame === input.frame
          && (!cold || now.priorScreen === input.priorScreen) && fresh(now, measurement)
          && saved === JSON.stringify(now.controls) && controls.every((c, i) => c === now.controls[i]);
      },
    };
    const demand = ui.handFocus;
    if (gallery && (!input.codes || ui.lesson?.device !== device || ui.handDetail
      || (demand ? !input.controls.some(c => c.id === ring && ('card' in demand
        ? ring === 'card:' + demand.card : c.name === demand.tool)) : pct !== 150 && !opening))) return rail.clear();
    const offer = rail.offer(request, { page, frame: input.frame, lifts, pending }, options,
      pct !== 125 ? undefined : down => {
        return handPorch({
          core, state, screen, ui, layout, room, options, carried, view, flashing, contact: null,
        }, { held: input.clear, down });
      });
    if (!offer) return null;
    const { laid } = offer, key = keyOf(laid);
    if (!request.current(request)) return rail.clear();
    const prepare = core.prepareHand(source, laid);
    if (!prepare || !request.current(request)) return rail.clear();
    let sealed = false;
    return { laid, key, seal(picture: Composed) {
      if (sealed || !request.current(request)) return rail.clear();
      sealed = true;
      if ((cold || opening || pad) && (focus.peek(screen, picture.controls) !== ring
        || (cold || opening ? !singleCard(picture.controls, ring)
          : picture.controls.filter(c => c.id === ring && c.enabled && !c.unseen).length !== 1)))
        return rail.clear();
      const lines = platesOf(laid.elements).flatMap(p => p.lines);
      const expected = gallery && pct === 150 ? [FIRST_CARD] : [FIRST_CARD, CARD_TOOLS];
      if (lines.length !== expected.length || !lines.every((line, i) => {
        if (line.text_key !== expected[i]) return false;
        const ranges = picture.depths?.filter(d => d.name === line.depth);
        if (!line.depth || ranges?.length !== 1) return false;
        const { from, to } = ranges[0];
        return picture.items.slice(from, to).some(i => i.kind === 'text' && i.alpha > 0 && i.color.alpha > 0
          && i.sizePx > 0 && i.text.replace(/\s+/g, ' ').trim() === options.words(line.text_key!));
      })) return rail.clear();
      const frame = offer.protect(picture, prepare(picture), live, choice);
      // Only a held offer has a target, verified by the rail on land
      // and rechecked against this deal, owners, geometry and key.
      const target = gallery && offer.target;
      if (frame && target && pending.length === 1)
        watch(core, source, structuredClone(laid), picture, frame, command, lifts, focus, pending[0]!, target,
          pad ? rail.returned : null);
      return frame;
    } };
  }
  return { propose, land: rail.land, clear: rail.clear };
}
