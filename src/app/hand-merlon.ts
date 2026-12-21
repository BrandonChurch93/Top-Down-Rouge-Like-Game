// One tablet landing, not a mode switch. Arm at the accepted card down,
// before the rest opens, using the page already under the finger. Drop the
// reader with that rest. Ask it on fresh bindings before the content key;
// the caller alone owns prepareHand, kit readiness and submission.
import { bound } from '../ui/bound';
import type { Roomed } from '../ui/binders/g2/banner-room';
import { prepareDais } from '../ui/binders/g2/hand-dais';
import { PANE } from '../ui/binders/hand-detail';
import { handCards } from '../ui/binders/hand-parts';
import { FIRST, HAND_MOMENTS, screens } from '../ui/binders/teach_captions';
import { pctOf } from '../ui/chest-extras';
import { compose, type Composed, type ComposeOptions, type Control } from '../ui/compose';
import { HAND_STANDARD, type ScreenNow } from '../ui/flow';
import { loadedLayout, type LayoutFile } from '../ui/layouts';
import { textScales, type Rect } from '../ui/window-rule';
import type { Core } from './core';
import type { Tap } from './inputs/tap';
import { earnedSlide } from './hand-marginalia';
import { overRide } from './title-art';

interface Contact {
  rest: { pointer: number; id: string; enabled: boolean };
  tap: Tap | null;
  previous: Composed | null;
}
interface Frame {
  core: Core;
  screen: ScreenNow;
  layout: ReturnType<Core['layout']>;
  state: NonNullable<ReturnType<Core['state']>>;
  ui: ReturnType<Core['ui']>;
  room: Roomed;
  carried: LayoutFile;
  options: ComposeOptions;
  view: unknown;
  flashing: string;
  held: boolean;
  contact: Contact | null;
}
type Reader = (current: Frame) => LayoutFile;
const original: Reader = f => f.carried;
const stamp = JSON.stringify;
const scale = Math.max(...textScales());
const contains = (r: Rect, t: Tap) =>
  t.x >= r.x && t.x < r.x + r.width && t.y >= r.y && t.y < r.y + r.height;
// The open card and the large pane can share an id. Never use the id
// alone to infer a press on the selector. A badge is paint, not a hit.
function selector(page: Composed, tap: Tap) {
  const hits = page.controls.filter(t => !t.unseen && contains(t.hit, tap));
  const c = hits[0];
  return hits.length === 1 && c && c.enabled && c.id === tap.id && c.name !== PANE ? c : null;
}
function geometry(page: Composed) {
  return stamp(page.controls.map(t => [t.id, t.enabled, t.name, t.unseen, t.drawn, t.hit,
    t.name === PANE ? null : t.over.map(i => i.rect)]));
}
function overhang(c: Control) {
  return stamp(c.over.map(i => [i.kind, i.rect.x - c.drawn.x, i.rect.y - c.drawn.y,
    i.rect.width, i.rect.height, i.kind === 'text' ? i.text : i.kind === 'rect' ? i.piece?.part : null]));
}
function paneArt(page: Composed) {
  const pane = page.controls.find(c => c.name === PANE);
  return pane ? overhang(pane) : null;
}
const right = (r: Rect) => r.x + r.width, foot = (r: Rect) => r.y + r.height;
const meets = (a: Rect, b: Rect) => a.x < right(b) && b.x < right(a) && a.y < foot(b) && b.y < foot(a);
function reserved(f: Frame, file: LayoutFile, bay: Control) {
  const { layout, options } = f;
  const other = compose({ ...file, elements: file.elements.filter(e => e.name !== PANE) }, layout, options);
  const safe = layout.safe;
  return bay.over.every(({ rect: r, alpha }) => alpha > 0 && r.x >= Math.max(safe.x, bay.drawn.x)
    && right(r) <= Math.min(right(safe), right(bay.drawn)) && r.y >= safe.y
    && foot(r) <= Math.min(foot(safe), foot(bay.drawn))
    && !other.controls.some(t => meets(r, t.hit) || meets(r, t.drawn) || t.over.some(i => meets(r, i.rect)))
    && !other.items.some(i => i.alpha > 0 && meets(i.rect, r) && !(i.kind === 'rect' && !i.piece
      && i.rect.width === layout.widthPx && i.rect.height === layout.heightPx)));
}
function live(f: Frame) {
  const { core, state, ui, screen, layout, room, options, carried } = f;
  const h = state.run.overlay;
  if (!f.held || layout.family !== 'ipad' || core.layout() !== layout || core.state() !== state ||
      core.ui() !== ui || core.view() !== f.view || core.flashing() !== f.flashing ||
      core.store.textSizePct() !== pctOf(scale) || core.fixed() || core.holding() || core.halted() ||
      core.fading() || core.banner() || core.asking() || core.formRefused() !== null || core.refused() !== null ||
      screen.id !== HAND_STANDARD.id || screen.moment !== HAND_STANDARD.moment ||
      ui.handMode !== 'pick' || ui.handMoment?.name !== 'rest' || ui.handFocus != null || ui.controllerLost ||
      state.run.pause || state.run.end || state.run.frozen || h?.kind !== 'hand' || h.handNo !== FIRST + 1 ||
      h.banishAsk !== null || state.run.gateTick < h.inputFrom || !options.overScene ||
      !options.cut || !options.well || !options.iconWidth || !options.scroll || options.shut !== core.shut ||
      options.deviceScale !== core.window().deviceScale || room.file === carried || room.file.elements === carried.elements ||
      room.file !== loadedLayout(screen.id, HAND_STANDARD.moment, layout.family, pctOf(scale))) return false;
  const now = core.screen();
  if (now.id !== screen.id || now.moment !== screen.moment || room.sibling(HAND_STANDARD.moment) !== room.file) return false;
  // Do not accept an altered count, covered HUD, previous lesson depth
  // or a different sheet. Only the already-held standard pattern is lent.
  const rebound = overRide(bound(screen.id, room.file, state, ui, !core.fixed(),
    m => m === HAND_STANDARD.moment ? room.file : null, f.view, f.flashing));
  return stamp(rebound) === stamp(carried);
}

export function armMerlon(first: Frame): Reader {
  const { contact, ui, state, core, layout, options, room, carried } = first;
  if (!contact?.tap || !contact.previous || ui.handDetail != null || !live(first)) return original;
  const { rest, tap } = contact;
  if (tap.pointer !== rest.pointer || tap.id !== rest.id || !rest.enabled ||
      tap.screen !== first.screen.id + '/' + first.screen.moment) return original;
  const landed = selector(contact.previous, tap);
  const at = handCards(carried.elements).findIndex(row => row.name === landed?.name);
  const hand = state.run.overlay;
  if (!landed || at < 0 || hand?.kind !== 'hand' ||
      tap.id !== 'card:' + at || !prepareDais({ source: room.file, laid: carried, state, ui, lay: layout, options })) return original;
  const targets = geometry(contact.previous);
  const start = compose(carried, layout, options), initialArt = paneArt(start);
  if (geometry(start) !== targets || !initialArt || paneArt(contact.previous) !== initialArt) return original;
  const source = room.file, preRead = ui.handDetail, cards = [...hand.cards];
  const lesson = () => loadedLayout(screens[0], HAND_MOMENTS.second, layout.family, pctOf(scale));
  const stable = (now: Frame) => stamp([rest, tap, source, lesson(), layout, hand, state.charges, state.build, ui.handOpen,
    ui.lesson, ui.lessonsSeen, ui.handChain, ui.look, ui.toolKeys, now.options.scroll, now.flashing, core.saveStands()]);
  const before = stable(first);
  let dropped = false, opened = false, lastArt = initialArt;
  return now => {
    const stock = now.carried;
    const stop = () => { dropped = true; return stock; };
    if (dropped || now.core !== core || now.state !== state || now.ui !== ui || now.layout !== layout ||
        now.room.file !== source || state.run.overlay !== hand || cards.some((c, i) => hand.cards[i] !== c) ||
        now.contact?.rest !== rest || !now.contact.previous ||
        (now.contact.tap !== tap && (now.contact.tap !== null || !earnedSlide(core, rest, tap, now.contact.previous))) ||
        now.options.words !== options.words || now.options.nameOf !== options.nameOf ||
        stable(now) !== before || !live(now) || geometry(now.contact.previous) !== targets ||
        !selector(now.contact.previous, tap)) return stop();
    const prior = paneArt(now.contact.previous);
    if (prior !== initialArt && prior !== lastArt) return stop();
    const demand = ui.handDetail;
    if (!demand && !opened) return stock;
    if (!demand || !('card' in demand) || demand.card !== at) return stop();
    opened = true;

    // Dais compares the entire moment. Its landing-time reader cannot
    // cross a step of the rays or the pip. Re-stage only the two actual
    // states of this press on THIS frame, not yesterday's bound hosts.
    // No change to live focus, opening, device, lesson or motion shares.
    const facts = { ...ui, handDetail: preRead } as Frame['ui'];
    const bare = { ...stock, elements: stock.elements.slice(0, -1) };
    const frame = { source, state, ui: facts, lay: layout, options: now.options };
    const draw = prepareDais({ ...frame, laid: bare });
    if (!draw) return stop();
    facts.handDetail = demand;
    const result = draw({ ...frame, laid: stock });
    if (!result) return stop();
    const page = compose(result, layout, now.options);
    const row = selector(page, tap), bay = page.controls.find(t => t.name === PANE);
    if (!row || !bay || geometry(page) !== targets || overhang(row) !== overhang(bay) ||
        !reserved(now, result, bay)) return stop();
    lastArt = overhang(bay);
    return result;
  };
}
