import type { State } from '../sim/contract/types';
import { iconWidth } from '../ui/beside';
import type { Roomed } from '../ui/binders/g2/banner-room';
import { prepareGrotto } from '../ui/binders/g2/hand-grotto';
import { PANE } from '../ui/binders/hand-detail';
import { handCards, handWhole } from '../ui/binders/hand-parts';
import { platesOf } from '../ui/binders/teach_captions';
import { bound } from '../ui/bound';
import { pctOf } from '../ui/chest-extras';
import { compose, type Composed } from '../ui/compose';
import { HAND_STANDARD } from '../ui/flow';
import { COMMITTED, wellOf } from '../ui/kit-register';
import { loadedLayout, type LayoutFile } from '../ui/layouts';
import type { RunUiFacts } from '../ui/run-moments';
import { textScales } from '../ui/window-rule';
import { nameOf, words } from '../ui/words';
import type { Core } from './core';
import type { HandFrame } from './hand-submit';
import type { TapWatch } from './inputs/tap';

// Supply the actual contact and the picture still standing, never an inferred
// contact from handDetail. Unknown or mixed ownership is not a single press.
export interface CisternPress {
  rest: { pointer: number; id: string; enabled: boolean };
  taps: TapWatch;
  page: Composed | null;
  frame: HandFrame | null;
}
export interface CisternDraw {
  core: Core;
  room: Roomed;
  state: State | null;
  facts: RunUiFacts;
  view: unknown;
  flashing: string;
  contact: CisternPress | 'mixed' | null;
}

const bindings = (p: Composed) => JSON.stringify(p.controls.map(({ over: _ink, ...control }) => control));

// The pane repeats the open row's id. Resolve a landing by its actual target,
// not just the id. After a slide the tap is gone but the app keeps the rest
// until release. Never promote a press that started on the ordinary layout.
function continuous(contact: CisternPress, source: LayoutFile, next: Composed, part: string,
  grip?: (frame: HandFrame, page: Composed) => boolean) {
  const { rest, taps, page, frame } = contact;
  // A stepping ray or pip invalidates credit. Only the event owner may
  // carry geometry from its already accepted grip across that boundary.
  if (!page || !frame || !(frame.current(source, page) ||
      (grip?.(frame, page) && frame.pointer?.(source, page))) || !rest.enabled || taps.other(rest.pointer) ||
      bindings(page) !== bindings(next)) return false;
  const boxes = (p: Composed) => p.items.filter(i => i.kind === 'rect' && i.alpha > 0 && i.piece?.part === part);
  const old = boxes(page), made = boxes(next);
  if (old.length !== 1 || made.length !== 1 || JSON.stringify(old[0]!.rect) !== JSON.stringify(made[0]!.rect)) return false;
  const rows = page.controls.filter(c => c.id === rest.id && c.name !== PANE && c.id.startsWith('card:'));
  const row = rows[0];
  if (rows.length !== 1 || !row?.enabled || row.unseen) return false;
  const tap = taps.waiting(rest.pointer);
  if (!tap) return true;
  if (tap.id !== rest.id || tap.screen !== HAND_STANDARD.id + '/' + HAND_STANDARD.moment) return false;
  return [...page.controls].reverse().find(c => c.enabled && !c.unseen &&
    tap.x >= c.hit.x && tap.x < c.hit.x + c.hit.width && tap.y >= c.hit.y && tap.y < c.hit.y + c.hit.height) === row;
}

/**
 * Immediately after the live bound, before keying or tagging. The host owns
 * all readiness, visibility and submit checks. Nothing here takes input,
 * retains a host, asks for a missing form or acknowledges a caption.
 */
export function drawCistern(original: LayoutFile, draw: CisternDraw,
  grip?: (frame: HandFrame, page: Composed) => boolean): LayoutFile {
  const { core, room, state, facts, view, flashing, contact } = draw;
  const screen = core.screen(), lay = core.layout(), size = core.store.textSizePct();
  if (!state || state !== core.state() || screen.id !== HAND_STANDARD.id || screen.moment !== HAND_STANDARD.moment ||
      core.fixed() || core.halted() || core.holding() || core.asking() || core.refused() !== null ||
      core.formRefused() !== null || core.banner() !== null || core.fading() !== null || core.review !== null ||
      state.run.pause !== null || state.run.frozen || state.run.end !== null || state.run.overlay?.kind !== 'hand' ||
      facts !== core.ui() || facts.controllerLost || facts.handFocus != null || facts.handMode !== 'pick' ||
      facts.handMoment?.name !== 'rest' || view !== core.view() || flashing !== core.flashing() ||
      lay.family !== 'ipad' || size !== pctOf(Math.max(...textScales())) || contact === 'mixed') return original;
  const detail = facts.handDetail;
  if (detail && (!('card' in detail) || !contact || contact.rest.id !== 'card:' + detail.card)) return original;
  const held = (moment: string) => loadedLayout(screen.id, moment, lay.family, size);
  const source = held(HAND_STANDARD.moment);
  if (!source || source !== room.file || source === original || source.elements === original.elements ||
      source.shape !== lay.family || pctOf(source.text_scale) !== size) return original;

  // room.sibling can initiate a borrow in the app. Only consult it for a
  // form already in hand, and require that exact form if the binder uses it.
  let missing = false;
  const sibling = (moment: string) => {
    const file = held(moment);
    if (file && room.sibling(moment) === file) return file;
    missing = true;
    return null;
  };
  const bind = (ui: RunUiFacts) => bound(screen.id, source, state, ui, true, sibling, view, flashing);
  const live = bind(facts);
  if (missing || JSON.stringify(live) !== JSON.stringify(original)) return original;
  // Grotto requires the same facts object at prepare and draw. Only this
  // frame-local copy changes, and only its detail. Preserve focus and open.
  const local: RunUiFacts = { ...facts, handDetail: null };
  const rest = detail ? bind(local) : live;
  if (missing) return original;
  const deviceScale = core.window().deviceScale;
  const prepared = prepareGrotto(rest, state, local, lay, deviceScale);
  if (!prepared) return original;
  local.handDetail = detail;
  const pageFile = prepared(rest, state, local, lay);
  if (!pageFile) return original;
  const laid = readingRims(pageFile, facts);
  if (!laid) return original;
  if (contact) {
    const part = platesOf(laid.elements)[0]?.plate.part;
    const page = compose(laid, lay, { overScene: true, words, nameOf, deviceScale, scroll: {}, shut: core.shut,
      cut: p => COMMITTED.parts[p] !== undefined, well: (p, r) => wellOf(COMMITTED, p, r),
      iconWidth: (p, h) => iconWidth(COMMITTED, p, h) });
    if (!part || !continuous(contact, source, page, part, grip)) return original;
  }
  return laid;
}

// Shared only after the respective lesson has proved its pane contents.
export function readingRims(pageFile: LayoutFile, facts: RunUiFacts): LayoutFile | null {
  const detail = facts.handDetail;
  // Isolate the visible rims and the depth written later by prepareHand.
  const laid = structuredClone(pageFile);
  if (detail && 'card' in detail && detail.card !== facts.handOpen) {
    const pair = handWhole(laid.elements), rows = handCards(laid.elements);
    const reading = rows[detail.card];
    if (!pair || facts.handOpen == null || pair.row !== rows[facts.handOpen] ||
        pair.whole.name !== PANE || pair.whole.control !== 'card:' + facts.handOpen ||
        pair.whole.state !== 'selected' || !reading || reading.state !== undefined ||
        [pair.whole, ...rows].some(e => e.off || e.part !== 'card.frame.default')) return null;
    // The open row and pane keep their picks. Only the pane and the row
    // it describes share the held glow, even after the tap slides away.
    delete pair.row.state;
    pair.row.picked = true;
    pair.whole.picked = true;
    pair.whole.state = 'held';
    reading.state = 'held';
  }
  return laid;
}
