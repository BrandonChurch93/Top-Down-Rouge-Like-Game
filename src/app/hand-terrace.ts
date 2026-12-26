import type { State } from '../sim/contract/types';
import type { Roomed } from '../ui/binders/g2/banner-room';
import { aisle } from '../ui/binders/g2/hand-aisle';
import type { bindHandCaption } from '../ui/binders/g2/hand-caption';
import { handCards } from '../ui/binders/hand-parts';
import { blockRect, layoutWindow, referenceSize, type Rect } from '../ui/window-rule';
import { words, nameOf } from '../ui/words';
import { paidCardDown, paidHand, paidPicture, rerollDown, resumedPaid, tracery, traceryTouch } from '../ui/binders/g2/hand-tracery';
import { turnstile } from '../ui/binders/g2/hand-turnstile';
import { handRoomPct } from '../ui/binders/first-hand-lesson';
import { platesOf } from '../ui/binders/teach_captions';
import type { Composed } from '../ui/compose';
import { HAND_STANDARD } from '../ui/flow';
import { loadedLayout, type LayoutFile } from '../ui/layouts';
import type { RunUiFacts } from '../ui/run-moments';
import type { Core } from './core';
import type { HandFrame, HandSurface } from './hand-submit';
import type { Thumbs } from './inputs/touch';
import type { TapWatch } from './inputs/tap';
import { bayRoute, tabletBay } from './hand-bay-route';
import { fittedWitness } from './hand-fitted-pick';

type Rest = { pointer: number; id: string; enabled: boolean };
type Target = Pick<Composed['controls'][number], 'name' | 'id' | 'enabled'>;
type Touch = { pointer: number; on: Target | null; targets: string | null };
interface Command {
  lastDevice: 'pointer' | 'keys' | 'pad';
  fingerLast: boolean;
  touch: Touch | null;
  mixed: boolean;
  rest: Rest | null;
  taps: TapWatch;
}
interface Draw {
  caption?: { bind: typeof bindHandCaption; options: Parameters<typeof bindHandCaption>[1]['options'] };
  core: Core;
  room: Roomed;
  state: State | null;
  facts: RunUiFacts;
  view: unknown;
  flashing: string;
  command(): Command;
  page: Composed | null;
  frame: HandFrame | null;
  // Private opt-in, after exact carried selection but before keys or depths.
  field?(selected: LayoutFile, draw: Draw, ordinary: LayoutFile,
    displayed?: (same: (page: Composed) => boolean) => boolean): {
    elements: LayoutFile['elements']; accepts(page: Composed): boolean;
  } | null;
}

// No ownership of presses here. Remember which sealed pictures really reached
// the surface; a refresh from controlAt alone is not a landing surface.
const shown = new WeakSet<HandFrame>();
const continuity = new WeakMap<HandFrame, { core: Core; fits: HandFrame['current'];
  paid?: HandFrame['current']; opening?: HandFrame['current'] }>();
const spentReads = new WeakMap<Touch, () => boolean>();
const paidRests = new WeakMap<HandFrame, { draw: Draw; laid: LayoutFile; submitted?(): void }>();
const latestPaid = new WeakMap<Core, { frame: HandFrame; visible(): boolean }>();
const paidPresses = new WeakMap<Touch, () => boolean>();
// A confirmed refill has no incoming hand contact: the last down belonged
// to the prompt. Only a new down on the displayed pair can prove a Touch.
const refillPages = new WeakSet<HandFrame>();
const latestRefill = new WeakMap<Core, { frame: HandFrame; visible(): boolean }>();
const refillTouches = new WeakMap<Core, { touch: Touch; valid(): boolean }>();
const targets = (p: Composed) => JSON.stringify(p.controls.map(({ id, name, enabled, hit, drawn, unseen }) =>
  ({ id, name, enabled, hit, drawn, unseen })));

function under(page: Composed, p: { x: number; y: number }) {
  const rows = [...page.controls].reverse().filter(t => !t.unseen && p.x >= t.hit.x && p.y >= t.hit.y
    && p.x < t.hit.x + t.hit.width && p.y < t.hit.y + t.hit.height);
  return rows.find(t => t.enabled) ?? rows[0];
}

// The stock route can itself start a rest between paints. This note only
// carries caption geometry: never a Touch, a landing permit or a credit.
type Display = { key: object; geometry: string; matches(c: Command): boolean;
  caption(i: number, native: string): boolean;
  displayed(same: (page: Composed) => boolean): boolean };
type Presented = { frame: HandFrame; page: Composed; visible(): boolean };
type LivePage = Pick<Draw, 'page' | 'frame'> & { stale: boolean; input: Command };
const reads = new WeakMap<Core, Display>();
const displayFrames = new WeakMap<HandFrame, object>();
const painted = new WeakSet<HandFrame>();
const geometryOf = (page: Composed) => JSON.stringify([targets(page), page.controls.map(t => t.over.map(i => i.rect))]);

// A sheet can still be on the surface after its rest ended. The old finger
// is a disqualifier everywhere except this exact, consumed display history.
type Sheet = { touch: Touch | null; rest: Rest; taps: TapWatch; latest(): boolean };

function observeRest(core: Core, event: Pointer, point: Point, before: LivePage, prior: Presented, sheet?: Sheet) {
  const { input, frame, page } = before;
  if (event.pointerType !== 'touch' || !event.isPrimary || before.stale || !page || !frame
    || !(refillPages.has(frame) || (sheet && painted.has(frame))) || !refillInput(core, input)) return;
  if (sheet) {
    // A lift or cancellation retires the action. It need not erase the
    // still visible card boxes. A new gesture may reuse the pointer number.
    if (frame !== prior.frame || page !== prior.page || input.touch !== sheet.touch
      || input.taps !== sheet.taps || input.rest || input.taps.other(Number.NaN)
      || core.ui().handDetail !== null) return;
  } else if (input.touch) return;
  const file = loadedLayout(HAND_STANDARD.id, HAND_STANDARD.moment, core.layout().family, core.store.textSizePct());
  if (!file || (frame === prior.frame ? page !== prior.page || frame.current(file, page)
    : shown.has(frame) || !frame.current(file, page)) || !prior.visible()) return;
  const row = under(prior.page, point);
  if (!row || prior.page.controls.filter(t => !t.unseen && t.id === row.id).length !== 1) return;
  if (sheet && (!sheet.latest() || !row.enabled || !row.id.startsWith('card:')
    || !continuity.get(frame)?.fits(file, page))) return;
  const geometry = geometryOf(prior.page), pointer = event.pointerId, { x, y } = point;
  const fits = (f: HandFrame, p: Composed) => {
    const link = continuity.get(f);
    return link?.core === core && link.fits(file, p) && geometryOf(p) === geometry;
  };
  const hand = core.state()?.run.overlay;
  let held: Rest | null = null;
  reads.set(core, { key: {}, geometry,
    caption: (i, native) => captions.get(prior.frame)?.[i] === native && captions.get(frame)?.[i] === native,
    displayed: same => same(prior.page) && (page === prior.page || same(page)),
    matches(c) {
    const { rest, taps } = c, detail = core.ui().handDetail;
    const tap = taps.waiting(pointer);
    if (c.touch || c.mixed || !c.fingerLast || c.lastDevice !== 'pointer' || taps !== input.taps
      || (sheet && rest === sheet.rest)
      || !rest || (held && rest !== held) || rest.pointer !== pointer || rest.id !== row.id || rest.enabled !== row.enabled
      || !tap || tap.screen !== HAND_STANDARD.id + '/' + HAND_STANDARD.moment || tap.id !== row.id || tap.x !== x || tap.y !== y
      || (detail && ('card' in detail ? row.id !== 'card:' + detail.card : row.name !== detail.tool))
      || core.state()?.run.overlay !== hand || !prior.visible() || !fits(prior.frame, prior.page) || !fits(frame, page)
      || (sheet && reads.get(core)?.matches !== this.matches)) return false;
    held = rest;
    return true;
  } });
}

function displayRead(draw: Draw, input: Command) {
  const { core, frame, page, room } = draw;
  const note = reads.get(core);
  if (!note || !frame || !page || !note.matches(input) || geometryOf(page) !== note.geometry) return null;
  const previous = continuity.get(frame);
  return previous?.core === core && previous.fits(room.file, page)
    && (refillPages.has(frame) || displayFrames.get(frame) === note.key) ? note : null;
}

// Keep only a key, never the previous rest's matches closure or a chain
// of older pictures. This frame can renew geometry, not contact or credit.
function displayFrame(core: Core, key: object, page: Composed, source: LayoutFile,
  raw: HandFrame, once: HandFrame, command: Draw['command']): HandFrame {
  const snapshot = JSON.stringify(page);
  const frame: HandFrame = {
    current(file, p) {
      const note = reads.get(core);
      return note?.key === key && note.matches(command()) && once.current(file, p);
    },
    submit(p, surface) {
      painted.delete(frame);
      const visible = () => surface.visible() && frame.current(source, p);
      const before = visible();
      let accepted = false;
      try {
        accepted = surface.render(p) === page && before && visible();
        if (accepted) painted.add(frame);
      } finally {
        if (!accepted && reads.get(core)?.key === key) reads.delete(core);
      }
    },
  };
  displayFrames.set(frame, key);
  continuity.set(frame, { core, fits: (file, p) => p === page && raw.pointer?.(file, page) === true
    && JSON.stringify(page) === snapshot });
  return frame;
}

/** Observe before the pointer can refresh the hit list.
 * A switch from the stock hand stays stock through this press and release. */
export function terraceTouch(core: Core, event: Pick<PointerEvent, 'pointerType' | 'pointerId' | 'isPrimary'>,
  picture: Composed | null, frame: HandFrame | null, point: { x: number; y: number }): Touch | null {
  if (event.pointerType !== 'touch' || !event.isPrimary || !core.window().touch) return null;
  const pointer = event.pointerId;
  if (core.state()?.run.overlay?.kind !== 'hand') return { pointer, on: null, targets: null };
  if (!picture || !frame || !shown.has(frame) || continuity.get(frame)?.core !== core) return null;
  const source = loadedLayout(HAND_STANDARD.id, HAND_STANDARD.moment, core.layout().family, core.store.textSizePct());
  if (!source || !frame.current(source, picture)) return null;
  const row = under(picture, point);
  if (!row) return null;
  const { name, id, enabled } = row;
  const touch = { pointer, on: { name, id, enabled }, targets: targets(picture) };
  const paid = continuity.get(frame)?.paid;
  if (!paid && enabled && id === 'run.card.tool_reroll') {
    const first = paidRests.get(frame), last = latestPaid.get(core);
    if (first && last?.frame === frame && last.visible() && latestPaid.get(core) === last
        && rerollDown(first.draw, first.laid, picture, touch, point) && core.store.textSizePct() === handRoomPct()
        // Quiet needs the submitted pair, not continuity across moving rays.
        && !core.options().reduceMotion) {
      const stamp = JSON.stringify(touch), geometry = continuity.get(frame)!.opening;
      if (geometry) paidPresses.set(touch, () => shown.has(frame) && stamp === JSON.stringify(touch) && geometry(source, picture));
    }
  }
  if (paid && enabled && id.startsWith('card:')) {
    const rest = paidRests.get(frame), last = latestPaid.get(core), stamp = JSON.stringify(touch);
    const valid = () => shown.has(frame) && stamp === JSON.stringify(touch) && paid(source, picture);
    if (rest && last?.frame === frame && last.visible() && latestPaid.get(core) === last
        && paidCardDown(rest.draw, rest.laid, picture, touch, point, valid)) paidPresses.set(touch, valid);
  }
  if (paid && !enabled && id === 'run.card.tool_reroll') {
    const stamp = JSON.stringify(touch);
    spentReads.set(touch, () => shown.has(frame) && stamp === JSON.stringify(touch) && paid(source, picture));
  }
  if (refillPages.has(frame)) {
    // A live submission is required at DOWN. A later passive rebind
    // must not take the geometry away from an already established hold.
    const displayed = latestRefill.get(core);
    if (displayed?.frame !== frame || !displayed.visible() || latestRefill.get(core) !== displayed) return null;
    const stamp = JSON.stringify(touch), geometry = continuity.get(frame)!.fits;
    refillTouches.set(core, { touch, valid: () => stamp === JSON.stringify(touch) && geometry(source, picture) });
  }
  return touch;
}

function finger(c: Command) {
  return c.lastDevice === 'pointer' && c.fingerLast && c.touch !== null && !c.mixed
    && !c.taps.other(c.touch.pointer) && (!!c.rest || !c.taps.waits(c.touch.pointer));
}

function refillInput(core: Core, c: Command) {
  if (c.touch) {
    const proof = refillTouches.get(core);
    return finger(c) && proof?.touch === c.touch && proof.valid();
  }
  // TapWatch.other uses strict inequality: every waiting pointer differs
  // from NaN. No guessed pointer id, synthetic touch or waiting tap.
  return c.lastDevice === 'pointer' && c.fingerLast && !c.mixed && !c.rest
    && !core.ui().handDetail && !c.taps.other(Number.NaN);
}

function continuous(draw: Draw, c: Command) {
  const { page, frame, room, facts } = draw;
  const { rest, taps, touch } = c;
  const detail = facts.handDetail;
  if (!rest && !detail) return true;
  const on = touch?.on;
  const previous = frame && continuity.get(frame);
  if (!touch || !on || !page || !previous || previous.core !== draw.core
    || !previous.fits(room.file, page) || touch.targets !== targets(page)) return false;
  const rows = page.controls.filter(t => !t.unseen && t.id === on.id);
  const row = rows[0];
  if (rows.length !== 1 || !row || row.name !== on.name || row.enabled !== on.enabled) return false;
  if (detail && ('card' in detail ? row.id !== 'card:' + detail.card : row.name !== detail.tool)) return false;
  // A dim tool may leave its reason up after a short tap. No other
  // unaccompanied demand is a finger read.
  if (!rest) return !!detail && 'tool' in detail && !row.enabled;
  if (rest.pointer !== touch.pointer || rest.id !== row.id || rest.enabled !== row.enabled || taps.other(rest.pointer)) return false;
  const tap = taps.waiting(rest.pointer);
  // Sliding off drops the tap, not the original rest or the sheet.
  return !tap || (tap.id === rest.id && tap.screen === HAND_STANDARD.id + '/' + HAND_STANDARD.moment
    && under(page, tap) === row);
}

/** One protected attempt at lesson credit, but always draw, even on a
 * repeated submit. Reuse of a successful picture is not another attempt. */
function protect(core: Core, source: LayoutFile, page: Composed, raw: HandFrame, once: HandFrame,
  command: Draw['command'], facts: RunUiFacts, input: Command, refill: boolean, paid: boolean, opening: boolean): HandFrame {
  const { rest, touch, taps } = input;
  const items = page.items.slice(), picture = JSON.stringify(page);
  const intact = () => items.every((item, i) => page.items[i] === item) && picture === JSON.stringify(page);
  const fits: HandFrame['current'] = (file, p) => raw.current(file, p) && intact();
  const stamp = () => JSON.stringify([facts.handDetail, facts.handFocus, facts.handMode, facts.lesson]);
  const initial = stamp();
  const live = () => {
    const now = command();
    const eligible = refill || (paid && !touch)
      ? now.touch === touch && now.taps === taps && refillInput(core, now) : finger(now);
    return eligible && now.rest === rest && fits(source, page) && initial === stamp();
  };
  let spent = false;
  const frame: HandFrame = {
    current: (file, p) => file === source && p === page && live()
      && (spent ? shown.has(frame) : once.current(file, p)),
    submit(p, surface) {
      const fresh = !spent;
      const eligible = frame.current(source, p);
      shown.delete(frame);
      spent = true;
      let before = false, after = false, drew = false;
      const visible = () => {
        const yes = eligible && surface.visible() && live();
        if (drew) after = yes; else before = yes;
        return yes;
      };
      const render = (picture: Composed) => {
        const result = surface.render(picture);
        drew = result === page && picture === page;
        return result;
      };
      if (fresh) once.submit(p, { visible, render });
      else { visible(); render(p); visible(); }
      if (before && drew && after && live()) {
        shown.add(frame);
        if (refill) latestRefill.set(core, { frame, visible: () => surface.visible() });
      }
    },
  };
  // A resting ray or pip may advance during the press. This is geometry
  // for continuity only; down, cache reuse and credit still require current.
  if (refill) refillPages.add(frame);
  const geometry: HandFrame['current'] = (file, p) => p === page && raw.pointer?.(file, page) === true && intact();
  // A spent Reroll reads without acting. Only carry its submitted geometry
  // across the two cycling paint shares; continuous still checks the live
  // touch, target list and tap, and Aisle must seal the new sheet itself.
  const reading: HandFrame['current'] = (file, p) => {
    if (fits(file, p)) return true;
    const now = command(), held = now.rest, on = now.touch?.on;
    // The original card down is already owned. Only its matching held
    // geometry may survive a pip/ray advance, not a new down or credit.
    if (held?.enabled && now.touch && on?.enabled && on.id === held.id && held.pointer === now.touch.pointer
        && now.taps === taps && (!rest || (held === rest && now.touch === touch))
        && paidPresses.get(now.touch)?.()) return geometry(file, p);
    // A passive hit query can rebind the held page before its first
    // paint. That page may continue the original submitted read only;
    // a failed submit, different contact or stale source cannot do so.
    const rebound = !spent && rest && held === rest && touch && now.touch === touch && spentReads.get(touch)?.();
    return (shown.has(frame) || !!rebound) && !!held && !held.enabled && held.id === 'run.card.tool_reroll'
      && on?.id === held.id && !on.enabled && now.taps === taps
      && (!rest || (held === rest && now.touch === touch)) && geometry(file, p);
  };
  continuity.set(frame, { core, fits: refill ? geometry : paid || opening ? reading : fits,
    paid: paid ? geometry : undefined, opening: opening ? geometry : undefined });
  return frame;
}

// Only the last visibly submitted, protected pair can renew an identical
// row during a finger read. No retained elements, sheet, or chain of frames.
type CaptionRow = { rect: Rect; text: string };
const captions = new WeakMap<HandFrame, readonly (string | null)[]>();
// The hit refresh changes read().frame, not the picture on the surface.
// Only the route's successful presentation can supply this narrower check.
const captionSurface = new WeakMap<HandFrame, (file: LayoutFile, page: Composed) => boolean>();

function captionRows(original: LayoutFile, laid: LayoutFile, draw: Draw, input: Command, display: Display | null) {
  const { core, state, facts, room, page, frame, caption } = draw;
  const h = state?.run.overlay, layout = core.layout(), detail = facts.handDetail;
  if (!caption || !state || h?.kind !== 'hand') return null;
  const { options, bind } = caption;
  const text = words('run.card.badge_new');
  if (!text.trim() || text !== words('run.card.rank_new') || options.words !== words || options.nameOf !== nameOf
    || !options.overScene || options.deviceScale !== core.window().deviceScale) return null;
  const rows = handCards(laid.elements);
  if (rows.length !== h.cards.length || JSON.stringify(rows) !== JSON.stringify(handCards(original.elements))) return null;
  let previous: ((i: number, native: string) => boolean) | undefined;
  let fresh: typeof rows | undefined;
  if (input.rest || detail) {
    if (!frame || !page || !continuity.get(frame)?.fits(room.file, page)) return null;
    const bound = captions.get(frame);
    if (!bound) return null;
    if (display) {
      if (displayRead(draw, draw.command()) !== display) return null;
      previous = (i, native) => bound[i] === native && display.caption(i, native);
    } else {
      const last = latestRefill.get(core);
      if (!last || !shown.has(last.frame)) return null;
      if (last.frame === frame) {
        if (!last.visible()) return null;
      } else if (shown.has(frame) || !refillPages.has(frame) || !input.touch || !input.rest
          || !captionSurface.get(last.frame)?.(room.file, page)) return null;
      if (latestRefill.get(core) !== last) return null;
      const submitted = captions.get(last.frame);
      previous = (i, native) => bound[i] === native && submitted?.[i] === native;
    }
  } else {
    const result = bind(original, { core, state, facts, room, layout, moment: facts.handMoment,
      view: draw.view, flashing: draw.flashing, options });
    if (result === original) return null;
    fresh = handCards(result.elements);
  }
  // Aisle owns the sole final sheet. Leave even the row beneath it alone.
  // Carry just the one flag on a byte-identical card, never a prior host.
  const signatures = rows.map((): string | null => null);
  const proof = rows.map((row, i): CaptionRow | null => {
    const card = h.cards[i], kids = row.children ?? [];
    const labels = kids.filter(k => k.text_key === 'run.card.rank_new');
    const tags = kids.filter(k => k.text_key === 'run.card.badge_new');
    const rank = labels[0], tag = tags[0];
    if (!card.isNew || !card.item || card.held || card.item === state.meta.start.loan
      || !row.box || labels.length !== 1 || rank.hidden || tags.length !== 1 || tag.hidden || !tag.box) return null;
    const [left, top, w, hgt] = row.box, [x, y, width, height] = tag.box;
    const origin = blockRect(layout, { x: left, y: top, width: w, height: hgt });
    const k = layout.pxPerUnit;
    const rect = { x: origin.x + x * k, y: origin.y + y * k, width: width * k, height: height * k };
    const native = JSON.stringify([i, card, row, rect, text]);
    if (fresh) {
      const expected = { ...row, children: kids.map(child => child === rank ? { ...rank, hidden: true } : child) };
      if (JSON.stringify(fresh[i]) !== JSON.stringify(expected)) return null;
    } else if (!previous?.(i, native)) return null;
    // A covered card retains only its previously established identity. No
    // edit or claim of ink beneath the sheet; reopening must pass ink anew.
    signatures[i] = native;
    if (detail && 'card' in detail && detail.card === i) return null;
    rank.hidden = true;
    return { rect, text };
  });
  return proof.some(Boolean) ? { proof, signatures } : null;
}

// Check this picture, not a second composition. A badge in another column
// or underneath a later piece cannot stand in for the removed words.
function captionInk(page: Composed, row: CaptionRow | null) {
  if (!row) return true;
  const { rect: r, text } = row;
  const hits = page.items.filter(i => i.kind === 'text' && i.text === text && i.alpha > 0
    && i.sizePx > 0 && i.color.alpha > 0 && !i.clip && !i.fade && !i.ends
    && i.rect.x === r.x && i.rect.y === r.y && i.rect.width === r.width && i.rect.height === r.height);
  return hits.length === 1 && !page.items.slice(page.items.indexOf(hits[0]) + 1).some(i => {
    if (!(i.alpha > 0) || (i.kind === 'text' ? !i.icon && !(i.color.alpha > 0 && i.text.trim())
      : !i.piece && !i.art && !i.glow && !i.wash && !i.fill && !i.stroke)) return false;
    const b = i.rect;
    return b.x < r.x + r.width && r.x < b.x + b.width && b.y < r.y + r.height && r.y < b.y + b.height;
  });
}

/** No form requests. A null answer leaves the entire original route,
 * including its own key and seal, to the caller. */
export function terrace(original: LayoutFile, draw: Draw, keyOf: (file: LayoutFile) => string) {
  return place(original, draw, keyOf, false);
}

function place(original: LayoutFile, draw: Draw, keyOf: (file: LayoutFile) => string, refill: boolean) {
  const { core, state, facts, room, view, flashing, command } = draw;
  const input = command();
  const display = refill && input.rest && !input.touch ? displayRead(draw, input) : null;
  const renewal = !refill && !input.touch ? resumedPaid(original, draw) : null;
  if (!(display || renewal || (refill ? refillInput(core, input) : finger(input))) || !state || state !== core.state() || !core.window().touch || facts !== core.ui()
    || core.fixed() || core.halted() || core.holding() || core.asking() || core.refused() !== null
    || core.formRefused() !== null || core.banner() !== null || core.fading() !== null || core.review !== null
    || view !== core.view() || flashing !== core.flashing() || facts.lesson?.device !== 'touch') return null;
  const screen = core.screen(), lay = core.layout(), textPct = core.store.textSizePct();
  if (screen.id !== HAND_STANDARD.id || screen.moment !== HAND_STANDARD.moment || lay.family !== 'ipad'
    || room.file !== loadedLayout(screen.id, screen.moment, lay.family, textPct) || (!display && !continuous(draw, input))) return null;
  let absent = false;
  const sibling = (moment: string) => {
    const file = loadedLayout(screen.id, moment, lay.family, textPct);
    if (file && room.sibling(moment) === file) return file;
    absent = true;
    return null;
  };
  const pick = aisle({ file: room.file, carried: original, state, ui: facts, lay, textPct, by: 'finger',
    clear: true, sibling, view, flashing }, loadedLayout);
  if (!pick || absent) return null;
  const laid = pick.laid;
  // Aisle has accepted the native pair and every demanded sheet. Change
  // only its detached hosts, before keying, depth assignment and sealing.
  const paid = renewal?.file ?? (!refill && paidHand(original, draw, laid));
  if (paid) laid.elements = paid.elements;
  // Quiet native gear is visual only. Keep Aisle's existing touch checks.
  const paidContact = !!paid && (textPct !== handRoomPct() || !core.options().reduceMotion);
  const caption = refill && draw.caption ? captionRows(original, laid, draw, input, display) : null;
  // Evidence only for this final pass. Never turn a display read into a Touch.
  const field = draw.field && textPct === handRoomPct() ? draw.field(laid, draw, original,
    display ? same => displayRead(draw, command()) === display && display.displayed(same) : undefined) : null;
  // Only this detached Aisle copy is marked. Keep the captured sheet and
  // paired owner intact for protect(), including its whole-page snapshot.
  if (field) laid.elements = field.elements;
  const key = keyOf(laid); // prepareHand tags only this fresh copy, never the carried fallback
  const prepare = core.prepareHand(room.file, laid);
  if (!prepare) return null;
  const held = input.rest && draw.page ? targets(draw.page) : null;
  return { laid, key, seal(page: Composed) {
    if (paid && !paidPicture(draw, laid, page)) return null;
    if (field && !field.accepts(page)) return null;
    if (held !== null && held !== targets(page)) return null;
    // Reject the pair together if either depth lacks positive measured ink.
    // Aisle additionally checks words, clipping, occlusion and item identity.
    for (const { lines } of platesOf(laid.elements)) for (const line of lines) {
      const depth = page.depths?.find(d => d.name === line.depth);
      if (!depth || !page.items.slice(depth.from, depth.to).some(i => i.kind === 'text'
        && i.sizePx > 0 && Number.isFinite(i.alpha * i.color.alpha * i.sizePx))) return null;
    }
    if (caption && !caption.proof.every(row => captionInk(page, row))) return null;
    const raw = prepare(page);
    const once = pick.protect(page, raw);
    if (display) {
      if (!once || !once.current(room.file, page) || geometryOf(page) !== display.geometry) return null;
      const frame = displayFrame(core, display.key, page, room.file, raw, once, command);
      if (caption) captions.set(frame, caption.signatures);
      return frame;
    }
    const hand = state.run.overlay;
    const opening = textPct === handRoomPct() && !!field && hand?.kind === 'hand' && hand.handNo === 1 && hand.op === 1;
    const frame = once ? protect(core, room.file, page, raw, once, command, facts, input, refill, paidContact, opening) : null;
    const outgoing = opening || (textPct === 125 && hand?.kind === 'hand' && hand.handNo === 1 && hand.op === 1);
    if (frame && (paidContact || outgoing) && !input.rest && !facts.handDetail)
      paidRests.set(frame, { draw: { ...draw, page: null, frame: null }, laid, submitted: renewal?.submitted });
    if (frame && caption) captions.set(frame, caption.signatures);
    return frame;
  } };
}

// Keep the choice and down observer paired. A sealed refresh belongs to
// Tracery too, but only Tracery knows if it was submitted and is still live.
const fitted = new WeakMap<HandFrame, LayoutFile>();
const nativeRests = new WeakMap<HandFrame, LayoutFile>();
type Departure = (draw: Draw) => LayoutFile | null;
const lifted = new WeakMap<Touch, Departure>();
const moving = new WeakMap<object, Departure>();

// The dense browser can use the same point-space painting at the exact
// tablet size. This checks live geometry, not proof of a submitted rest.
export function denseOpening(core: Core) {
  const win = core.window(), ref = referenceSize('ipad'), lay = core.layout();
  const { top, right, bottom, left } = win.insets;
  return win.touch && win.deviceScale === ref.pxPerPt && core.store.textSizePct() === 100
    && win.width === ref.width * ref.pxPerPt && win.height === ref.height * ref.pxPerPt
    && top === 0 && right === 0 && bottom === 0 && left === 0 && !core.windowPending()
    && lay.family === 'ipad' && lay.scale === 1 && lay.pxPerUnit === ref.pxPerPt
    && JSON.stringify(lay) === JSON.stringify(layoutWindow(win));
}

// The turnstile has proved the actual displayed down. Keep its painting,
// not a controlAt refresh. Neither the drawing nor the lift grants a pick.
function nativeDeparture(core: Core, frame: HandFrame, source: LayoutFile, touch: Touch): Departure | null {
  const laid = nativeRests.get(frame), state = core.state(), ui = core.ui(), hand = state?.run.overlay;
  if (!laid || !state || hand?.kind !== 'hand' || !touch.on?.enabled || !touch.on.id.startsWith('card:')
      || (core.window().deviceScale !== 1 && !denseOpening(core))
      || hand.handNo !== 1 || hand.op !== 1 || hand.cards.length !== 3 || !core.handSubmittedPair()
      || hand.cards.some(c => c.held || !c.item || !c.isNew || c.rank !== 1)
      || hand.cards[0]?.kind !== 'weapon' || hand.cards[1]?.kind !== 'weapon' || hand.cards[2]?.kind !== 'relic') return null;
  const cards = hand.cards.slice(), layout = core.layout(), win = core.window(), turns = core.turnsLaid();
  const stamp = () => JSON.stringify([hand, state.build, state.charges, state.xp, source, layout, win,
    core.options().reduceMotion, core.flashing(), ui.handChain, ui.lessonsSeen, touch]);
  const original = stamp(), shape = structuredClone(laid);
  let before: readonly (typeof cards)[number][] | null = null, last = -1, gate = -1;
  return d => {
    const m = d.facts.handMoment;
    if (core !== d.core || ui !== d.facts || state !== d.state || hand !== state.run.overlay
        || source !== d.room.file || layout !== core.layout() || win !== core.window()
        || turns !== core.turnsLaid() || stamp() !== original || !core.handSubmittedPair()
        || m?.name !== 'choice' || m.by !== 'pick' || m.chosen === null || m.step === null || m.step < last
        || !m.before || m.before.length !== cards.length || m.parts.cards.length !== cards.length
        || cards.some((c, i) => c !== m.before![i] || c !== hand.cards[i])
        || touch.on?.id !== 'card:' + m.chosen || touch.on.name !== 'card ' + cards[m.chosen]?.item
        || (before && (before !== m.before || gate !== state.run.gateTick))) return null;
    before = m.before;
    gate = state.run.gateTick;
    last = m.step;
    return shape;
  };
}

export function liftedOpening(d: Draw) {
  const input = d.command(), before = d.facts.handMoment?.before;
  if (!before || input.rest || input.mixed || input.lastDevice !== 'pointer' || !input.fingerLast
      || input.taps.other(Number.NaN)) return null;
  const start = moving.get(before) ?? (input.touch && lifted.get(input.touch));
  if (!start) return null;
  const shape = start(d);
  if (shape) moving.set(before, start);
  return shape;
}

export const tabletTouch: typeof terraceTouch = (core, event, page, frame, point) => {
  const observe = core.state()?.run.overlay?.kind !== 'hand' || (frame && fitted.has(frame))
    ? traceryTouch : terraceTouch;
  return observe(core, event, page, frame, point);
};

export const tablet: typeof terrace = (ordinary, draw, keyOf) => {
  if (draw.core.store.textSizePct() === 150 && draw.core.layout().family === 'ipad')
    return tabletBay(ordinary, draw, keyOf);
  const pick = tracery(ordinary, draw, keyOf);
  if (!pick) {
    // Do not reinterpret an unproved contact on a different set of targets.
    if (draw.frame && fitted.has(draw.frame)) return null;
    // Reroll also advances op. Only confirmation spends Banish and
    // records a banished item. Aisle checks the ready gate, both due
    // words, held templates, exact bind, and every reading position.
    const h = draw.state?.run.overlay;
    if (h?.kind === 'hand' && h.handNo === 1 && h.op === 2 && draw.state?.build.banished.length === 1) {
      return place(ordinary, draw, keyOf, true);
    }
    return terrace(ordinary, draw, keyOf);
  }
  return { ...pick, seal(page: Composed) {
    const frame = pick.seal(page);
    if (frame) fitted.set(frame, draw.room.file);
    const hand = draw.state?.run.overlay;
    if (frame && draw.field && draw.core.store.textSizePct() === 100
        && (draw.core.window().deviceScale === 1 || (hand?.kind === 'hand' && hand.handNo === 1
          && hand.op === 1 && denseOpening(draw.core)))
        && !draw.facts.handDetail && pick.laid.elements.some(e => e.name === 'weapon slot 1'))
      nativeRests.set(frame, pick.laid);
    return frame;
  } };
};

type Pointer = Parameters<typeof tabletTouch>[1];
type Point = Parameters<typeof tabletTouch>[4];
type Hit = Composed['controls'][number];
export type TabletLift = (event: Pointer, hit: Hit) => boolean;

export function tabletThumbs(thumbs: Pick<Thumbs, 'rides' | 'aims'>) {
  return thumbs.rides() !== null || thumbs.aims() !== null;
}

// The hit list can refresh between presentations. Its newest seal is not
// necessarily what the finger saw. Only the live renderer advances this pair.
export function tabletRoute(core: Core, read: () => LivePage) {
  const bay = bayRoute(core, read);
  const witness = fittedWitness(core, read);
  let shown: Presented | null = null;
  let prior: Presented | null = null;
  let sheet: Sheet | undefined;
  let visit = {};
  let sequence = {};
  function leaveFitted() {
    if (shown) { shown = null; sequence = {}; }
  }
  function leave() {
    witness.clear();
    bay.leave();
    visit = {};
    sheet = undefined;
    prior = null;
    reads.delete(core);
    latestRefill.delete(core);
    latestPaid.delete(core);
    leaveFitted();
  }
  function submit(frame: HandFrame, page: Composed, surface: HandSurface) {
    const observation = witness.watch(frame, page, surface);
    const submittedSurface = observation?.observed ?? surface;
    const turn = visit = {};
    sheet = undefined;
    prior = null;
    const display = displayFrames.get(frame);
    if (!display || display !== reads.get(core)?.key) reads.delete(core);
    latestRefill.delete(core);
    latestPaid.delete(core);
    const current = () => {
      const now = read();
      return now.frame === frame && now.page === page && !now.stale && surface.visible();
    };
    if (!bay.present(frame, page, submittedSurface)) frame.submit(page, {
      visible: observation ? () => {
        const now = read();
        return now.frame === frame && now.page === page && !now.stale && submittedSurface.visible();
      } : current,
      render: p => submittedSurface.render(p),
    });
    observation?.finish();
    const paid = paidRests.get(frame);
    if (visit === turn && paid && current() && frame.current(paid.draw.room.file, page)) {
      paid.submitted?.();
      latestPaid.set(core, { frame, visible: current });
    }
    const submitted = latestRefill.get(core);
    const renewed = display && display === reads.get(core)?.key && painted.has(frame);
    if ((submitted?.frame === frame || renewed) && visit === turn) {
      const { rest, touch, taps } = read().input, detail = core.ui().handDetail;
      const state = core.state(), run = state?.run, hand = run?.overlay;
      const facts = () => JSON.stringify([state?.charges, state?.build.banished, hand, core.ui().lesson, core.ui().handFocus]);
      const initial = facts();
      const picture = { frame, page, visible: () => !read().stale && surface.visible() && core.state() === state
        && state?.run === run && run?.overlay === hand && core.review === null && facts() === initial };
      if (!renewed && submitted?.frame === frame && captions.has(frame) && !rest && !detail) {
        captionSurface.set(frame, (file, bound) => latestRefill.get(core) === submitted && picture.visible()
          && continuity.get(frame)?.fits(file, page) === true && geometryOf(page) === geometryOf(bound));
      }
      if (!renewed && !rest && !detail) prior = picture;
      else if (rest?.enabled && detail && 'card' in detail && rest.id === 'card:' + detail.card
        && (renewed ? !touch : touch && touch.pointer === rest.pointer && touch.on?.id === rest.id)
        && taps.waits(rest.pointer)) {
        const stamp = JSON.stringify(rest);
        prior = picture;
        sheet = { touch, rest, taps, latest: () => visit === turn && latestRefill.get(core) === submitted
          && (!renewed || painted.has(frame))
          && JSON.stringify(rest) === stamp && read().frame === frame && read().page === page && !read().stale };
      }
    }
    if (!fitted.has(frame)) { leaveFitted(); return; }
    if (!current() || !frame.current(fitted.get(frame)!, page)) sequence = {};
    shown = { frame, page, visible: surface.visible };
  }
  function down(event: Pointer, point: Point) {
    witness.down(event, point);
    const ended = sheet;
    sheet = undefined;
    if (!ended) visit = {};
    reads.delete(core);
    const screen = core.screen();
    if (screen.id !== HAND_STANDARD.id || screen.moment !== HAND_STANDARD.moment) return undefined;
    const before = read();
    if (core.store.textSizePct() === 150 && core.layout().family === 'ipad')
      return bay.down(event, point);
    const file = before.frame && fitted.get(before.frame);
    if (!file && !shown) {
      const picture = prior;
      if (ended) prior = null;
      if (picture) observeRest(core, event, point, before, picture, ended);
      return undefined;
    }
    const displayed = shown;
    if (!file || !displayed || displayed.frame !== before.frame || displayed.page !== before.page
        || !displayed.visible()) return null;
    const check = turnstile({ ...before, core, file }, event, point);
    if (!check) return check;
    const run = core.state(), hand = run?.run.overlay;
    if (hand?.kind !== 'hand') return null;
    const { handNo, op } = hand;
    const passage = sequence, geometry = targets(displayed.page);
    return (e: Pointer, at: Point, under: Hit | null) => {
      const touch = check({ ...read(), core, file }, e, at, under);
      if (!touch || !under || displayed !== shown || !displayed.visible()) return null;
      const start = nativeDeparture(core, displayed.frame, file, touch);
      let endpoints = 0;
      // releaseHand resolves both ends after dropping the tap. The new
      // binding may advance its decorative phase, never its operation,
      // owner or hit boxes. An intervening ordinary render retires it.
      const allow: TabletLift = (up, hit) => {
        const { input, page, frame, stale } = read();
        const valid = up.pointerType === 'touch' && up.isPrimary && up.pointerId === touch.pointer
          && passage === sequence && !!shown && shown.visible() && targets(shown.page) === geometry
          && !stale && !input.mixed && input.lastDevice === 'pointer' && input.fingerLast
          && input.touch === touch && input.taps === before.input.taps && !input.rest
          && core.state() === run && run?.run.overlay === hand && hand.handNo === handNo && hand.op === op
          && !!frame && !!page && fitted.get(frame) === file && frame.current(file, page)
          && targets(page) === geometry && page.controls.includes(hit) && hit.id === under.id
          && hit.name === under.name && hit.enabled === under.enabled;
        if (valid && start && ++endpoints === 2) lifted.set(touch, start);
        return valid;
      };
      return { touch, allow };
    };
  }
  return { submit, leave, down, cancelReroll: bay.cancelReroll };
}
