// PC keyboard, first settled carried hand only. No loads, focus writes,
// gesture synthesis or second submission path. One rail per game instance.
import type { State } from '../sim/contract/types';
import { handRoomPct } from '../ui/binders/first-hand-lesson';
import type { Roomed } from '../ui/binders/g2/banner-room';
import { balconyRail, type handBalcony } from '../ui/binders/g2/hand-balcony';
import { handPortal } from '../ui/binders/g2/hand-portal';
import { tympanumRail } from '../ui/binders/g2/hand-tympanum';
import { CARD_TOOLS, FIRST_CARD, HAND_MOMENTS, platesOf } from '../ui/binders/teach_captions';
import type { Composed, ComposeOptions } from '../ui/compose';
import { HAND_STANDARD } from '../ui/flow';
import { loadedLayout, type LayoutFile } from '../ui/layouts';
import type { RunUiFacts } from '../ui/run-moments';
import type { Core } from './core';
import { LESSONS } from './hand-ahead-dress';
import type { HandFrame } from './hand-submit';
import { PAD_SOURCES } from './inputs/gamepad';
import type { Focus } from './inputs/intents';
import { capCode, keyIntent, ownKeys, QUICKS } from './inputs/keyboard';
import type { LiftChoice } from './lift-choice';

interface Command {
  lastDevice: 'keys' | 'pad' | 'pointer';
  focus: Focus;
  lifts: LiftChoice;
  // Actual sources given to lifts.press, including a key since remapped.
  codes?: ReadonlySet<string>;
  page: Composed | null;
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

// The frame's callbacks must not retain the earlier page, its receipt, or
// the request containing the bound, depth-tagged elements.
function observe({ core, state, facts: ui, command, view, flashing, options }: Draw, source: LayoutFile,
  first: LayoutFile, second: LayoutFile, base: LayoutFile, focus: Focus, lifts: LiftChoice, ring: string,
  pending: string[]) {
  const screen = core.screen(), layout = core.layout(), pct = core.store.textSizePct();
  const get = (id: string, m: string, size = pct) => loadedLayout(id, m, layout.family, size);
  const stamp = () => JSON.stringify([core.screen(), core.bindings(), core.saveStands(), state?.run.overlay,
    state?.run.gateTick, state?.build, state?.charges, state?.xp, ui.handMoment, ui.handFocus, ui.handDetail,
    ui.handMode, ui.handOpen, ui.handChain, ui.lesson, ui.lessonsSeen, layout, options.scroll]);
  const before = stamp();
  function fresh(now: Command) {
    return now.clear === true && now.mixed === false && now.lastDevice === 'keys' && now.focus === focus
      && now.lifts === lifts && !!now.page && now.controls === now.page.controls
      && focus.peek(screen, now.controls) === ring && !core.fixed() && !core.halted() && !core.holding()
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
    const i = keyIntent(code, 'hand', false, core.bindings());
    return i?.kind === 'quick' ? 'card:' + i.position : i?.kind === 'confirm' ? ring : null;
  }
  function live(picture: Composed, frame: HandFrame) {
    const now = command();
    return now.page === picture && now.frame === frame && fresh(now);
  }
  return { fresh, live, choice };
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
    if (!state || !page || screen.id !== HAND_STANDARD.id || screen.moment !== HAND_STANDARD.moment
      || layout.family !== 'computer' || (pct !== 150 && !(gallery && pct === 125)) || !options.overScene
      || options.deviceScale !== core.window().deviceScale || options.shut !== core.shut) return rail.clear();
    const get = (id: string, m: string, size = pct) => loadedLayout(id, m, layout.family, size);
    const first = get(LESSONS, HAND_MOMENTS.first), second = get(LESSONS, HAND_MOMENTS.second);
    const base = get(LESSONS, HAND_MOMENTS.first, handRoomPct());
    const bindings = core.bindings(), pending = waiting(core, lifts, input.codes), ring = focus.peek(screen, input.controls);
    if (!first || !second || !base || pending.length > 1 || !ring
      || !input.controls.some(c => c.id === ring && c.enabled && !c.unseen)) return rail.clear();
    const { fresh, live, choice } = observe(draw, source, first, second, base, focus, lifts, ring, pending);
    const controls = page.controls.slice(), saved = JSON.stringify(controls);
    if (!fresh(input)) return rail.clear();
    const request: Parameters<typeof handBalcony>[0] = {
      source, carried, screen, state, ui, layout, view, flashing, first, second, base,
      bindings, ownKeys, capCode, owner: input.lastDevice, pressed: pending.length !== 0, ring, clear: input.clear,
      sibling: room.sibling,
      current(r) {
        const now = command();
        return request === r && now.page === page && now.frame === input.frame && fresh(now)
          && saved === JSON.stringify(now.controls) && controls.every((c, i) => c === now.controls[i]);
      },
    };
    const demand = ui.handFocus;
    if (gallery && (!input.codes || !demand || ui.lesson?.device !== 'keys' || ui.handDetail
      || !input.controls.some(c => c.id === ring && ('card' in demand
        ? ring === 'card:' + demand.card : c.name === demand.tool)))) return rail.clear();
    const offer = rail.offer(request, { page, frame: input.frame, lifts, pending }, options,
      pct !== 125 ? undefined : down => handPortal({
        core, state, screen, ui, layout, room, options, carried, view, flashing, ownKeys, capCode,
        held: input.clear, contact: null, down,
      }, loadedLayout));
    if (!offer) return null;
    const { laid } = offer, key = keyOf(laid);
    if (!request.current(request)) return rail.clear();
    const prepare = core.prepareHand(source, laid);
    if (!prepare || !request.current(request)) return rail.clear();
    let sealed = false;
    return { laid, key, seal(picture: Composed) {
      if (sealed || !request.current(request)) return rail.clear();
      sealed = true;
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
      return offer.protect(picture, prepare(picture), live, choice);
    } };
  }
  return { propose, land: rail.land, clear: rail.clear };
}
