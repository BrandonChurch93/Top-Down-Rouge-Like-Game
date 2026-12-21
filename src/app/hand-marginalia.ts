import { aisle } from '../ui/binders/g2/hand-aisle';
import { platesOf } from '../ui/binders/teach_captions';
import type { Composed } from '../ui/compose';
import { HAND_STANDARD } from '../ui/flow';
import { loadedLayout, type LayoutFile } from '../ui/layouts';
import type { Core } from './core';
import { handPressKey } from './hand-baton';
import type { HandFrame } from './hand-submit';
import type { tablet } from './hand-terrace';

type Draw = Parameters<typeof tablet>[1];
type Input = ReturnType<Draw['command']>;
type Point = { x: number; y: number };
type Pointer = Pick<PointerEvent, 'pointerType' | 'pointerId' | 'isPrimary'>
  & Partial<Pick<PointerEvent, 'button' | 'buttons' | 'type'>>;
type PickOwner = { pointer: number; id: string; deal: string; along: number | undefined };
type Live = Pick<Draw, 'frame' | 'page'> & {
  input: Input; stale: boolean; blocked: boolean; keysThere: boolean; mouseAt: Point | null;
  surface: object | null; losses: number; pick?: PickOwner | null;
};
const same = (a: Point | null, b: Point) => !!a && a.x === b.x && a.y === b.y;
const under = (page: Composed, p: Point) => page.controls.filter(t => !t.unseen
  && p.x >= t.hit.x && p.y >= t.hit.y && p.x < t.hit.x + t.hit.width && p.y < t.hit.y + t.hit.height);

// An observer, never the owner of a tap. Neither keysThere nor fingerLast
// distinguishes a released key from a hold, or a pen from a finger.
export function marginalia(core: Core, read: () => Live) {
  type Owner = (now: Live) => boolean;
  const keys = new Map<string, Owner | null>();
  const pointers = new Set<number>();
  let keyboard: Owner | null = null, touch = false;
  let mouse: { at: Point; point: Point; owns: Owner } | null = null;
  let heldPick: { pick: PickOwner; owns: Owner; free: Point | null; end: Point | null } | null = null;
  let needsRelease = false, beforeTouch: Owner | null = null;
  let accepted: number | null = null;
  let shown: { frame: HandFrame; page: Composed; visible(): boolean } | null = null;
  let contact: { pointer: number; matches(now: Live): boolean; geometry: string } | null = null;
  let generation = {};
  const supported = (pct: number) => pct === 100 || pct === 125;
  function interrupt() {
    generation = {};
    heldPick = null;
    shown = contact = null;
    accepted = null;
    touch = false;
  }
  function reset() {
    interrupt();
    for (const code of keys.keys()) keys.set(code, null);
    if (beforeTouch) needsRelease = true;
    keyboard = mouse = beforeTouch = null;
  }
  // The same hand can advance to its replacement. Never carry an attachment
  // across a new hand, layout, surface or loss.
  function owner(now: Live): Owner {
    const state = core.state(), hand = state?.run.overlay, lay = core.layout(), turns = core.turnsLaid();
    const pct = core.store.textSizePct();
    const { surface, losses } = now, taps = now.input.taps;
    return next => !!surface && surface === next.surface && losses === next.losses && taps === next.input.taps
      && !!state && state === core.state() && hand?.kind === 'hand' && hand === state.run.overlay
      && lay === core.layout() && turns === core.turnsLaid() && supported(pct) && pct === core.store.textSizePct();
  }
  function keyDown(code: string) {
    interrupt();
    keyboard = null;
    if (!keys.has(code)) keys.set(code, core.state()?.run.overlay?.kind === 'hand' ? owner(read()) : null);
  }
  function keyUp(code: string) {
    const held = keys.get(code);
    keys.delete(code);
    keyboard = held && !keys.size && held(read()) ? held : null;
  }
  // Re-read the actual ordinary page at each boundary. A rest animation
  // can replace both the picture and the frame while the pick stays put.
  function resting(now: Live, point: Point) {
    const state = core.state(), h = state?.run.overlay;
    if (!state || h?.kind !== 'hand' || h.handNo !== 1 || h.op !== 1 || h.banishAsk !== null) return false;
    const ui = core.ui(), lay = core.layout();
    const pct = core.store.textSizePct();
    if (!supported(pct)) return false;
    const file = loadedLayout(HAND_STANDARD.id, HAND_STANDARD.moment, 'ipad', pct);
    return state.run.gateTick >= h.inputFrom && ui.handMode === 'pick' && ui.handMoment?.name === 'rest'
      && ui.handOpen == null && ui.handDetail == null && core.handSubmittedPair()
      && lay.family === 'ipad' && core.window().touch && !core.review
      && !now.stale && !now.blocked && !now.input.rest && !now.input.taps.other(Number.NaN)
      && !keys.size && (!now.keysThere || keyboard?.(now) === true)
      && !!file && !!now.page?.controls.length && !!now.frame?.current(file, now.page)
      && point.x >= 0 && point.x < lay.widthPx && point.y >= 0 && point.y < lay.heightPx;
  }
  function solo(e: Pointer) {
    return e.pointerType === 'mouse' && e.isPrimary && pointers.size === 1 && pointers.has(e.pointerId);
  }
  function move(e: Pointer & { buttons: number }, at: Point | null) {
    if (e.pointerType === 'touch' && e.isPrimary && pointers.has(e.pointerId) && !heldPick) return;
    const held = heldPick;
    interrupt();
    if (beforeTouch) needsRelease = true;
    mouse = beforeTouch = null;
    if (!at || e.pointerType !== 'mouse' || !e.isPrimary || core.state()?.run.overlay?.kind !== 'hand') return;
    const now = read();
    if (now.mouseAt !== at || now.stale || now.blocked) return;
    if (held && solo(e) && held.pick.pointer === e.pointerId && now.pick === held.pick
      && e.buttons === 1 && held.owns(now) && resting(now, at)) {
      const rows = under(now.page!, at);
      if (!rows.length) heldPick = { ...held, free: at, end: { ...at } };
      // An initial drift inside the pressed card proves no exit. Once off,
      // even a return to that very card ends the observation.
      else if (!held.free && rows.length === 1 && rows[0]?.enabled && rows[0].id === held.pick.id) heldPick = held;
    } else if (!needsRelease && !pointers.size && !now.pick && e.buttons === 0) {
      mouse = { at, point: { ...at }, owns: owner(now) };
    }
  }
  function down(e: Pointer, point: Point | null) {
    const id = e.pointerId, now = read(), front = shown;
    const primary = point && e.isPrimary && e.pointerType === 'touch' && !pointers.size;
    if (beforeTouch) {
      if (!primary || !beforeTouch(now) || now.pick !== null || !mouse || mouse.at !== now.mouseAt
        || !same(mouse.at, mouse.point) || !resting(now, mouse.at) || under(now.page!, mouse.at).length) {
        mouse = null;
        needsRelease = true;
      }
      beforeTouch = null;
    }
    if (e.pointerType === 'mouse') {
      const alone = !pointers.size;
      pointers.add(id);
      interrupt();
      needsRelease = true;
      mouse = null;
      if (!alone || !point || !solo(e) || e.type !== 'pointerdown' || e.button !== 0 || e.buttons !== 1
        || now.pick !== null || !resting(now, point)) return;
      const on = under(now.page!, point), card = on[0];
      if (on.length !== 1 || !card?.enabled || !card.id.startsWith('card:')) return;
      const hand = core.state()?.run.overlay;
      if (hand?.kind !== 'hand') return;
      const turn = generation, owns = owner(now), deal = handPressKey(core.screen(), hand);
      const original = hand.cards.slice(), from = hand.inputFrom;
      const seat = (page: Composed) => JSON.stringify(page.controls.filter(row => row.id === card.id)
        .map(row => [row.id, row.name, row.enabled, row.unseen, row.hit, row.drawn]));
      const landing = seat(now.page!);
      if (now.page!.controls.filter(row => row.id === card.id).length !== 1) return;
      const current = (next: Live) => owns(next) && hand.inputFrom === from
        && !!next.page && seat(next.page) === landing
        && deal === handPressKey(core.screen(), hand) && original.length === hand.cards.length
        && original.every((c, i) => hand.cards[i] === c);
      // Only the host's natural onHandCard branch supplies this exact object.
      return (pick: PickOwner) => {
        const live = read();
        if (turn !== generation || !solo(e) || pick !== live.pick || pick.pointer !== id || pick.deal !== deal
          || pick.id !== card.id || !same(live.mouseAt, point) || !current(live) || !resting(live, point)) return;
        const rows = under(live.page!, point);
        if (rows.length === 1 && rows[0]?.enabled && rows[0].id === pick.id) {
          const { along } = pick;
          heldPick = { pick, free: null, end: null, owns: next => current(next)
            && pick.deal === deal && pick.id === card.id && pick.pointer === id && pick.along === along };
        }
      };
    }
    const file = front && loadedLayout(HAND_STANDARD.id, HAND_STANDARD.moment, 'ipad', core.store.textSizePct());
    const fresh = primary && front && file && now.page === front.page && now.frame === front.frame
      && front.visible() && front.frame.current(file, front.page);
    pointers.add(id);
    if (!primary || !fresh || !front || !point) {
      interrupt();
      if (primary) accepted = id;
      return;
    }
    accepted = id;
    const { x, y } = point;
    const rows = under(front.page, point);
    const row = rows[0];
    if (!row?.enabled || rows.length !== 1 || !row.id.startsWith('card:')) { interrupt(); return; }
    const geometry = JSON.stringify(front.page.controls);
    const taps = now.input.taps;
    let held: Input['rest'] = null;
    let landed: ReturnType<typeof taps.waiting> = null;
    contact = { pointer: id, geometry, matches(next) {
      const { rest } = next.input;
      if (next.input.taps !== taps || next.frame !== front.frame || next.page !== front.page
          || !front.visible() || JSON.stringify(front.page.controls) !== geometry) return false;
      if (!rest) return !held && !taps.other(Number.NaN);
      const tap = taps.waiting(id);
      if (!tap || tap.x !== x || tap.y !== y || tap.id !== row.id || tap.pointer !== id
        || tap.screen !== HAND_STANDARD.id + '/' + HAND_STANDARD.moment || rest.pointer !== id
        || rest.id !== row.id || !rest.enabled || (held && (rest !== held || tap !== landed))) return false;
      held = rest;
      landed = tap;
      return true;
    } };
  }
  function up(e: Pointer, released: boolean) {
    if (e.pointerType === 'mouse') {
      const held = heldPick, only = solo(e);
      pointers.delete(e.pointerId);
      interrupt();
      mouse = beforeTouch = null;
      needsRelease = true;
      if (!only || !released || e.type !== 'pointerup' || e.button !== 0 || e.buttons !== 0
        || !held?.free || !held.end || held.pick.pointer !== e.pointerId) return;
      const { free, end, pick, owns } = held, turn = generation, now = read();
      const off = (live: Live) => live.mouseAt === free && same(free, end) && owns(live)
        && resting(live, free) && !under(live.page!, free).length;
      if (now.pick !== pick || !off(now)) return;
      // turnSeen can discard a pick. Only the real retirement, after the
      // ordinary pressed/deal checks and fresh miss, can close this proof.
      return (was: PickOwner, at: Point) => {
        const live = read();
        if (turn !== generation || !needsRelease || pointers.size || was !== pick || live.pick !== null
          || !same(at, end) || !off(live)) return;
        needsRelease = false;
        beforeTouch = owns;
        mouse = { at: free, point: end, owns: owner(live) };
      };
    }
    const clean = released && accepted === e.pointerId && e.pointerType === 'touch' && e.isPrimary
      && pointers.size === 1 && pointers.has(e.pointerId);
    const overlay = core.state()?.run.overlay;
    const refill = overlay?.kind === 'hand' && overlay.op === 2;
    const continued = contact?.pointer === e.pointerId && contact.matches(read());
    pointers.delete(e.pointerId);
    accepted = null;
    contact = null;
    if (!clean || (refill && !continued)) interrupt();
    else touch = true;
  }
  function eligible(now: Live) {
    const c = now.input;
    const passive = (now.keysThere || !!now.mouseAt) && (!now.keysThere || keyboard?.(now) === true)
      && (!now.mouseAt || (mouse?.at === now.mouseAt && same(mouse.at, mouse.point) && mouse.owns(now)))
      && !needsRelease && !beforeTouch && !now.pick;
    if (!passive || keys.size || !touch || !c.mixed || c.touch || !c.fingerLast || c.lastDevice !== 'pointer'
      || now.stale || !now.surface || now.blocked || !core.window().touch || core.review || core.fixed()
      || core.halted() || core.holding() || core.asking() || core.banner() || core.fading()
      || core.formRefused() !== null || core.refused() !== null || !core.handSubmittedPair()) return false;
    const state = core.state(), h = state?.run.overlay, ui = core.ui();
    const screen = core.screen();
    if (!state || h?.kind !== 'hand' || h.handNo !== 1 || h.op !== 2 || h.banishAsk !== null
      || state.build.banished.length !== 1 || state.run.gateTick < h.inputFrom
      || screen.id !== HAND_STANDARD.id || screen.moment !== HAND_STANDARD.moment
      || !supported(core.store.textSizePct()) || core.layout().family !== 'ipad'
      || ui.lesson?.device !== 'touch' || ui.handFocus != null || ui.handDetail != null
      || ui.handOpen != null || ui.handMode !== 'pick' || ui.handMoment?.name !== 'rest') return false;
    return contact ? pointers.size === 1 && pointers.has(contact.pointer) && contact.matches(now)
      : !pointers.size && !c.rest && !c.taps.other(Number.NaN);
  }

  // Called only after tablet declined, never after a fitted seal failed.
  function plan(original: LayoutFile, draw: Draw, keyOf: Parameters<typeof tablet>[2],
    compose: (host: LayoutFile) => Composed) {
    const start = read();
    const { room, state, facts, view, flashing } = draw;
    if (draw.core !== core || !state || state !== core.state() || facts !== core.ui()
      || draw.frame !== start.frame || draw.page !== start.page || !eligible(start)) return null;
    const lay = core.layout(), hand = state.run.overlay, turn = generation;
    const textPct = core.store.textSizePct();
    const current = () => {
      const now = read();
      return generation === turn && state === core.state() && hand === state.run.overlay && lay === core.layout()
        && facts === core.ui() && view === core.view() && flashing === core.flashing()
        && start.surface === now.surface && start.losses === now.losses && start.input.taps === now.input.taps
        && textPct === core.store.textSizePct()
        && room.file === loadedLayout(HAND_STANDARD.id, HAND_STANDARD.moment, 'ipad', textPct) && eligible(now);
    };
    if (!current() || (contact && !draw.frame?.current(room.file, draw.page))) return null;
    let absent = false;
    const sibling = (moment: string) => {
      const file = loadedLayout(HAND_STANDARD.id, moment, 'ipad', textPct);
      if (file && room.sibling(moment) === file) return file;
      absent = true;
      return null;
    };
    const pick = aisle({ file: room.file, carried: original, state, ui: facts, lay, textPct,
      by: 'finger', clear: true, sibling, view, flashing }, loadedLayout);
    if (!pick || absent || !current()) return null;
    const laid = pick.laid;
    const key = 'margin:' + keyOf(laid);
    const ordinary = compose(original);
    const at = start.mouseAt;
    if (at && (!Number.isFinite(at.x) || !Number.isFinite(at.y) || ordinary.controls.some(t => !t.unseen
      && at.x >= t.hit.x && at.x < t.hit.x + t.hit.width && at.y >= t.hit.y && at.y < t.hit.y + t.hit.height))) return null;
    const geometry = JSON.stringify(ordinary.controls);
    if (!ordinary.controls.length || (contact && geometry !== contact.geometry)) return null;
    const prepare = core.prepareHand(room.file, laid);
    if (!prepare || !current()) return null;
    return { laid, key, seal(page: Composed): HandFrame | null {
      // A held margin may only reuse the exact authenticated page.
      if (contact) return null;
      if (!current() || geometry !== JSON.stringify(page.controls)) return null;
      for (const plate of platesOf(laid.elements)) for (const line of plate.lines) {
        const depth = page.depths?.find(d => d.name === line.depth);
        if (!depth || !page.items.slice(depth.from, depth.to).some(i => i.kind === 'text'
          && i.sizePx > 0 && Number.isFinite(i.alpha * i.color.alpha * i.sizePx))) return null;
      }
      // Use both protectors solely for currency. Neither submit is reachable.
      const once = pick.protect(page, prepare(page));
      if (!once || !once.current(room.file, page) || !current()) return null;
      const controls = page.controls.slice();
      const frame: HandFrame = {
        current(file, picture) {
          return picture === page && file === room.file && current() && once.current(file, picture)
            && page.controls.every((c, i) => c === controls[i]) && geometry === JSON.stringify(page.controls);
        },
        submit(picture, surface) {
          const visible = () => surface.visible() && frame.current(room.file, picture);
          shown = null;
          if (!visible()) { interrupt(); return; }
          if (surface.render(picture) === page && visible()) shown = { frame, page, visible: surface.visible };
          else interrupt();
        },
      };
      return frame;
    } };
  }
  return { keyDown, keyUp, down, up, move, interrupt, reset, plan };
}
