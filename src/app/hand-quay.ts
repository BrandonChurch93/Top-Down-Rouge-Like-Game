// 037:4–5. The bay moves only help, never a target. Keep the live binding
// (including HUD and lesson references); take no other part of the rebind.
import { handAlcove } from '../ui/binders/g2/hand-alcove';
import type { Roomed } from '../ui/binders/g2/banner-room';
import { compose, type Composed, type ComposeOptions } from '../ui/compose';
import { HAND_STANDARD, type ScreenNow } from '../ui/flow';
import type { LayoutElement, LayoutFile } from '../ui/layouts';
import type { Core } from './core';
import type { Tap } from './inputs/tap';

interface Contact {
  rest: { pointer: number; id: string; enabled: boolean };
  tap: Tap | null;
  previous: Composed | null;
}

interface Reading {
  core: Core;
  screen: ScreenNow;
  room: Roomed;
  carried: LayoutFile;
  state: ReturnType<Core['state']>;
  ui: ReturnType<Core['ui']>;
  view: unknown;
  flashing: string;
  layout: ReturnType<Core['layout']>;
  options: ComposeOptions;
  held: boolean;
  contact: Contact | null;
}

// A finger still down must already be reading this very control. Compare the
// previous landing with the current unmodified page. Do not call pressed()
// or take a tap here: those belong exclusively to the input route.
function readingHere(input: Reading, name: string, { rest, tap, previous }: Contact) {
  const { screen, ui, carried, layout, options } = input;
  if (!ui.handDetail || !tap || !previous || tap.id !== rest.id || rest.pointer !== tap.pointer
    || tap.screen !== screen.id + '/' + screen.moment) return false;
  const now = compose(carried, layout, options).controls;
  const matches = now.filter(c => c.id === rest.id && c.enabled === rest.enabled && !c.unseen
    && c.name === name && tap.x >= c.hit.x && tap.x < c.hit.x + c.hit.width
    && tap.y >= c.hit.y && tap.y < c.hit.y + c.hit.height);
  if (matches.length !== 1) return false;
  const targets = (controls: Composed['controls']) => controls.map(c =>
    [c.id, c.name, c.enabled, c.unseen, c.drawn, c.hit, c.over.map(o => o.rect)]);
  return JSON.stringify(targets(previous.controls)) === JSON.stringify(targets(now));
}

// Ignore only the placement and line breaks the bay is allowed to change.
function content(e: LayoutElement) {
  return { ...e, box: undefined, children: e.children?.map(line =>
    ({ ...line, box: undefined, lines: undefined, line_height: undefined })) };
}

export function handQuay(input: Reading): LayoutFile {
  const { core, state, screen, layout, room, ui, options, view, flashing, carried, contact } = input;
  const demand = ui.handDetail ?? ui.handFocus;
  if (!demand || !('tool' in demand) || !input.held || layout.family !== 'computer'
    || screen.id !== HAND_STANDARD.id || !screen.moment || !state || ui.handMode !== 'pick'
    || ui.handMoment?.name !== 'rest' || ui.controllerLost || state.run.frozen || state.run.pause || state.run.end
    || state.run.overlay?.kind !== 'hand' || state.run.overlay.banishAsk !== null
    || state.run.gateTick < state.run.overlay.inputFrom || core.state() !== state || ui !== core.ui()
    || layout !== core.layout() || core.store.textSizePct() !== 100 || core.view() !== view || core.flashing() !== flashing
    || core.fixed() || core.fading() || core.banner() || core.holding() || core.halted() || core.asking()
    || core.refused() !== null || core.formRefused() !== null) return carried;
  const current = core.screen();
  if (screen.id !== current.id || current.moment !== screen.moment || !options.overScene
    || !options.cut || !options.well || !options.iconWidth || !options.scroll || options.shut !== core.shut
    || options.deviceScale !== core.window().deviceScale || !Number.isFinite(options.deviceScale)
    || room.file === carried || room.file.elements === carried.elements || room.file.text_scale !== 1
    || room.file.shape !== layout.family || room.file.screen_id !== screen.id || 'lessonLane' in room.file
    || (contact && !readingHere(input, demand.tool, contact))) return carried;
  const at = carried.elements.findIndex(e => e.part === 'tooltip');
  const old = carried.elements[at];
  if (!old || old.name !== 'detail ' + demand.tool || !old.box || old.hidden
    || carried.elements.some((e, i) => i !== at && e.part === 'tooltip')) return carried;

  // The page has already held all ride forms and widths. Only lend the
  // current source and the standard build-strip pattern the binder uses.
  if (room.sibling(screen.moment) !== room.file) return carried;
  let missing = false;
  const sibling = (moment: string) => {
    if (moment === screen.moment) return room.file;
    const pattern = moment === HAND_STANDARD.moment ? room.sibling(moment) : null;
    if (!pattern) missing = true;
    return pattern;
  };
  const offer = handAlcove({ state, ui, layout, options, sibling, view, flashing });
  const placed = offer?.elements[at];
  if (missing || !offer || !placed || placed.part !== 'tooltip'
    || JSON.stringify(content(old)) !== JSON.stringify(content(placed))) return carried;
  const replace = (file: LayoutFile, panel: LayoutElement) =>
    ({ ...file, elements: file.elements.map((el, i) => i === at ? panel : el) });
  if (JSON.stringify(replace(offer, old)) !== JSON.stringify(carried)) return carried;
  return replace(carried, placed);
}
