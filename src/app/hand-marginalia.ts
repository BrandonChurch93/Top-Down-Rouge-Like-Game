import { maxStepsPerFrame, optionNumber, ticksOf } from '../sim/contract/index';
import { holds } from './hand-moment/index';
import { momentData } from './hand-moment/data';
import { aisle } from '../ui/binders/g2/hand-aisle';
import { arcadePickCue } from '../ui/binders/g2/hand-flight';
import { itemAddress, itemOf } from '../ui/item-art';
import { topFileOf } from '../ui/hud-top';
import { openingRows } from '../ui/binders/g2/hand-cloister';
import { laysNew } from '../ui/binders/hand-parts';
import { CARD_TOOLS, FIRST_CARD, platesOf } from '../ui/binders/teach_captions';
import { bound } from '../ui/bound';
import { bindHud, each } from '../ui/bind';
import { strip } from '../ui/binders/g2/hand-cloister-rows';
import { wordWidth } from '../ui/own-words';
import { blockRect, designBox, type Rect } from '../ui/window-rule';
import { words } from '../ui/words';
import type { Composed } from '../ui/compose';
import { HAND_STANDARD } from '../ui/flow';
import { loadedLayout, type LayoutFile } from '../ui/layouts';
import { tookToolRead, type Core } from './core';
import { handPressKey } from './hand-baton';
import { slidFrom, type Tap } from './inputs/tap';
import { KeySteer } from './inputs/keyboard';
import { PANE } from '../ui/binders/hand-detail';
import { lectern } from './hand-lectern';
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

// Presentation only. Claim once with a real waiting tap, not with a
// detail, pointer number or old slide. A new down has a new witness.
type Earned = { matches(page: Composed, input: Input, frame: Draw['frame']): boolean;
  tool?: true;
  slid(rest: Input['rest'], tap: Tap, page: Composed): boolean };
export function pressedTool(id: string) {
  return (['reroll', 'hold', 'banish', 'skip'] as const).find(tool => id === 'run.card.tool_' + tool);
}
const earned = new WeakMap<Core, Earned>();
export function earnedPress(draw: Draw, input: Input): object | null {
  const proof = earned.get(draw.core);
  if (proof && draw.page && proof.matches(draw.page, input, draw.frame)) return proof;
  earned.delete(draw.core);
  return null;
}
export function earnedSlide(core: Core, rest: Input['rest'], tap: Tap, page: Composed) {
  return earned.get(core)?.slid(rest, tap, page) === true;
}

// A tabletTouch may still name the previous hand after lift. Ask the live
// observer instead: a down is already active before a tap or rest exists.
// No contact or page is retained here, and this never owns an input.
const quiet = new WeakMap<Core, (draw: Draw, input: Input) => boolean>();
const secondFinger = new WeakMap<Core, (draw: Draw, input: Input) => boolean>();
export function rerollFinger(draw: Draw, input: Input) {
  return input.rest?.id === 'run.card.tool_reroll' && secondFinger.get(draw.core)?.(draw, input) === true;
}
export function idleFinger(draw: Draw, input: Input) {
  try { return quiet.get(draw.core)?.(draw, input) === true; } catch { return false; }
}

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
  // Presentation only. A cancelled mouse never proves a release for touch.
  // Remember its interruption, not a page, position, pick or lesson receipt.
  let cancelledMouse: Owner | null = null;
  let accepted: number | null = null;
  let shown: { frame: HandFrame; page: Composed; visible(): boolean; nextInk?: Owner } | null = null;
  let contact: { pointer: number; matches(now: Live): boolean; geometry: string } | null = null;
  let generation = {};
  // An earlier keyboard visit is not a held key. Observe the subsequent
  // real finger separately: no synthetic Touch, fitted landing or receipt.
  let releasedBeforeHand = false;
  let arrival: Input['touch'] = null;
  // A steering key pressed on the HUD after touch is not a new landing.
  // Keep only its ride and surface proof, never a replacement touch token.
  let steering: Owner | null = null;
  type Departure = { pointer: number; id: string; point: Point; current: Owner;
    row?: LayoutFile['elements'][number]; replaced?: Owner; geometry: string; gate?: number;
    before?: object; step?: number; rest?: Input['rest']; tap?: Tap; focus?: object };
  let opening: ((live: Live, point: Point, pointer: number) => Departure | null) | null = null;
  let departure: Departure | null = null;
  // A cancelled press or a completed redraw can leave the same hand on
  // screen. Keep its identity only, never the tap or authority to choose.
  let continuing: Owner | null = null;
  let guarded: { current: Owner; unchanged: Owner } | null = null;
  // A separate presentation witness. Never feed this to the refill, the
  // pointer gate, the pick observer, or the account's lesson receipt.
  let rackAt: Point | null = null;
  let witnessed = false;
  let rack: { frame: HandFrame; page: Composed; file: LayoutFile; visible(): boolean } | null = null;
  let hold: { pointer: number; at: Point; name: string; geometry: string; tap: ReturnType<Input['taps']['waiting']>;
    rest: Input['rest'] } | null = null;
  // Only a real target tap may identify the inert row behind its answer.
  let target: ((row: Composed['controls'][number]) => boolean) | null = null;
  let crosses: ((next: Live) => boolean) | null = null;
  function retireRack() { rackAt = rack = hold = target = crosses = null; witnessed = false; }
  // Only the passive location and its original surface epoch can span a
  // tool flow. A contact, a displayed page and a lesson receipt cannot.
  function anchored(now: Live) {
    return !!rackAt && witnessed && mouse?.at === rackAt && now.mouseAt === rackAt
      && same(rackAt, mouse.point) && mouse.owns(now) && !keys.size && !now.keysThere
      && !needsRelease && !beforeTouch && !heldPick && !now.pick && !now.blocked && !now.stale
      && now.input.mixed && core.handSubmittedPair();
  }
  const supported = (pct: number) => pct === 100 || pct === 125;
  function interrupt() {
    steering = null;
    guarded = null;
    continuing = null;
    arrival = opening = departure = null;
    earned.delete(core);
    retireRack();
    generation = {};
    heldPick = null;
    shown = contact = null;
    accepted = null;
    touch = false;
  }
  function reset() {
    cancelledMouse = null;
    interrupt();
    for (const code of keys.keys()) keys.set(code, null);
    if (beforeTouch) needsRelease = true;
    keyboard = mouse = beforeTouch = null;
  }
  // I6: only the host's full let-go abandons contacts whose lifts may never
  // arrive. A refit or pointerleave still tracks holds. This is not a mouse
  // release and cannot satisfy needsRelease or grant a touch handoff.
  function letGo() {
    releasedBeforeHand = false;
    reset();
    keys.clear();
    pointers.clear();
  }
  // The same hand can advance to its replacement. Never carry an attachment
  // across a new hand, layout, surface or loss.
  function owner(now: Live, bay = false): Owner {
    const state = core.state(), hand = state?.run.overlay, lay = core.layout(), turns = core.turnsLaid();
    const pct = core.store.textSizePct();
    const { surface, losses } = now, taps = now.input.taps;
    return next => !!surface && surface === next.surface && losses === next.losses && taps === next.input.taps
      && !!state && state === core.state() && hand?.kind === 'hand' && hand === state.run.overlay
      && lay === core.layout() && turns === core.turnsLaid() && (supported(pct) || bay && pct === 150) && pct === core.store.textSizePct();
  }
  function keyDown(code: string) {
    const pct = core.store.textSizePct();
    const fromRide = touch && !keys.size && !pointers.size && core.layout().family === 'ipad'
      && (supported(pct) || pct === 150) && core.screen().id === 'hud';
    releasedBeforeHand = false;
    interrupt();
    keyboard = null;
    if (!keys.has(code)) keys.set(code, core.state()?.run.overlay?.kind === 'hand' ? owner(read()) : null);
    if (!fromRide || !new KeySteer().press(code, core.bindings())) return;
    const state = core.state(), win = core.window(), lay = core.layout(), turns = core.turnsLaid();
    const { surface, losses, input, stale, blocked, mouseAt } = read();
    const token = input.touch;
    if (!state || state.run.overlay || state.xp.handsShown || !surface || stale || blocked || mouseAt
        || input.lastDevice !== 'pointer' || !input.fingerLast || !token || token.on || token.targets
        || input.rest || input.taps.other(NaN)) return;
    steering = live => core.store.textSizePct() === pct && core.state() === state && core.layout() === lay && core.window() === win
      && core.turnsLaid() === turns && live.surface === surface && live.losses === losses
      && live.input.taps === input.taps && live.input.touch === token && !token.on && !token.targets
      && live.input.lastDevice === 'keys' && live.input.fingerLast && core.ui().lesson?.device === 'keys';
  }
  function keyUp(code: string) {
    const held = keys.get(code);
    keys.delete(code);
    releasedBeforeHand = held === null && !keys.size && !pointers.size && core.state()?.run.overlay?.kind !== 'hand';
    if (steering && (!releasedBeforeHand || core.screen().id !== 'hud' || !steering(read()))) steering = null;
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
    guarded = null;
    cancelledMouse = null;
    if (e.pointerType === 'touch' && e.isPrimary && pointers.has(e.pointerId) && !heldPick) {
      // The first move can precede the first draw after begin. Witness
      // the actual waiting tap before stays can retire it for good.
      if (departure?.replaced && !departure.rest && departure.pointer === e.pointerId
          && e.buttons === 1 && core.store.textSizePct() === 125) openingContact(departure, read());
      const proof = earned.get(core);
      if (proof?.tool) {
        const live = read();
        if (!live.page || !live.input.rest || !proof.matches(live.page, live.input, live.frame)) earned.delete(core);
      }
      return;
    }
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
      if (!now.keysThere && !keys.size && core.store.textSizePct() === 100 && core.handSubmittedPair()
          && !now.input.rest && !now.input.taps.other(Number.NaN)) rackAt = at;
    }
  }
  function passage(now: Live, at: Point, pointer: number) {
    const page = now.page, screen = core.screen(), state = core.state(), hand = state?.run.overlay;
    if (!page || !state || hand?.kind !== 'hand' || hand.handNo !== 1 || hand.op !== 1
      || core.ui().handMoment?.name !== 'rest' || state.run.gateTick < hand.inputFrom) return null;
    const stack = under(page, at), row = stack[0], face = stack[1];
    if (!row) return null;
    const key = screen.id + '/' + screen.moment, owns = owner(now);
    const tapOn = (next: Live, id: string) => {
      const tap = next.input.taps.waiting(pointer);
      return owns(next) && !next.stale && !!tap && tap.id === id && tap.screen === key
        && same(at, tap) && key === core.screen().id + '/' + core.screen().moment;
    };
    if (key === 'level_up/hand_pick_banish' && hand.banishAsk === null && stack.length === 1
        && row.enabled && row.role === 'row') {
      const index = hand.cards.findIndex((_, i) => row.id === 'card:' + i), card = hand.cards[index];
      if (!card || card.item === null || row.name !== 'card ' + card.item) return null;
      const box = JSON.stringify(row.drawn);
      return { lift: (next: Live) => tapOn(next, row.id) && next.input.rest?.id === row.id
          && next.input.rest.pointer === pointer && next.input.rest.enabled && hand.banishAsk === null,
        target: (back: Composed['controls'][number]) => hand.banishAsk === index && hand.cards[index] === card
          && back.id === row.id && back.name === row.name && back.role === 'row' && !back.enabled
          && JSON.stringify(back.hit) === box && JSON.stringify(back.drawn) === box };
    }
    // No general exception for disabled hits. The exact bound prompt must
    // come last, directly over the selected row on the same deal.
    const ask = hand.banishAsk, match = target;
    if (ask === null || !match || !match(row) || stack.length !== 2 || !face?.enabled
      || screen.id !== 'banish_confirm' || screen.moment !== (hand.cards[ask]?.isNew ? 'banish_new' : 'banish_carried')
      || (face.id !== 'run.card.cancel' && face.id !== 'run.card.banish_confirm')
      || page.controls.filter(t => t.id === face.id || t.id === row.id).length !== 2) return null;
    const button = loadedLayout(screen.id, screen.moment, 'ipad', 100)?.elements.find(el => el.text_key === face.id);
    if (!button || face.name !== button.name || face.role !== button.role
      || JSON.stringify(face.drawn) !== JSON.stringify(face.hit)) return null;
    const geometry = JSON.stringify(page.controls);
    return { lift: (next: Live) => tapOn(next, face.id) && hand.banishAsk === ask && match(row)
      && !next.input.rest && JSON.stringify(next.page?.controls) === geometry, target: null };
  }
  // Ordinary H2 can have no lesson frame. Observe only the live enabled
  // tool under the primary finger. A slide can continue, never start, a read.
  function observeTool(now: Live, point: Point, id: number) {
    const { page, frame, input } = now, ui = core.ui(), hand = core.state()?.run.overlay;
    if (!page || now.stale || now.blocked || now.pick || now.keysThere || now.mouseAt || keys.size
        || needsRelease || input.mixed || input.rest || input.taps.other(Number.NaN)
        || input.lastDevice !== 'pointer' || !input.fingerLast || core.layout().family !== 'ipad'
        || hand?.kind !== 'hand' || hand.handNo !== 2 || hand.op !== 1 || ui.handDetail || ui.handFocus
        || ui.handOpen != null || ui.handMode !== 'pick' || ui.handMoment?.name !== 'rest') return;
    const hits = under(page, point), row = hits[0];
    const tool = row && pressedTool(row.id);
    if (hits.length !== 1 || !row?.enabled || !tool || row.name !== 'tool ' + tool) return;
    const file = loadedLayout(HAND_STANDARD.id, HAND_STANDARD.moment, 'ipad', 125);
    if (!file || (frame && !frame.current(file, page))) return;
    const owns = owner(now), at = { ...point }, cards = hand.cards.slice(), taps = input.taps;
    const deal = handPressKey(core.screen(), hand);
    const targets = (p: Composed) => JSON.stringify(p.controls.map(({ id, name, enabled, hit, drawn, unseen }) =>
      ({ id, name, enabled, hit, drawn, unseen })));
    const before = targets(page);
    let held: Input['rest'] = null, landed: Tap | null = null, token: Input['touch'] = null;
    let slipped = false;
    earned.set(core, { tool: true, slid: () => false, matches(previous, c, receipt) {
      const live = read(), { rest, touch } = c;
      if (!owns(live) || live.stale || live.blocked || live.pick || live.mouseAt || live.keysThere || keys.size
          || accepted !== id || pointers.size !== 1 || !pointers.has(id) || live.page !== previous
          || live.frame !== receipt || live.input.rest !== rest || live.input.touch !== touch || live.input.mixed
          || !live.input.fingerLast || live.input.lastDevice !== 'pointer' || !c.fingerLast || c.lastDevice !== 'pointer'
          || c.mixed || c.taps !== taps || taps.other(id) || targets(previous) !== before
          || file !== loadedLayout(HAND_STANDARD.id, HAND_STANDARD.moment, 'ipad', 125)
          || core.ui() !== ui || deal !== handPressKey(core.screen(), hand) || cards.length !== hand.cards.length
          || cards.some((card, i) => card !== hand.cards[i])
          || (touch && (touch.pointer !== id || touch.on?.name !== row.name || touch.on.id !== row.id
            || !touch.on.enabled || touch.targets !== before))) return false;
      // Hit testing refreshes once before handRest and TapWatch.begin.
      const waiting = taps.waiting(id);
      if (!rest) return !held && !waiting && !ui.handDetail;
      if (!waiting) {
        if (!landed || !slidFrom(taps, landed)) return false;
        slipped = true;
      } else if (slipped) return false;
      const tap = waiting ?? landed;
      if (!rest.enabled || rest.pointer !== id || rest.id !== row.id || !tap || tap.id !== row.id
          || tap.pointer !== id || !same(at, tap) || tap.screen !== HAND_STANDARD.id + '/' + HAND_STANDARD.moment) return false;
      if (!held) { held = rest; landed = tap; token = touch; }
      return rest === held && tap === landed && touch === token;
    } });
  }
  function observeEarned(now: Live, point: Point, id: number) {
    const { page, frame, surface, losses, input } = now, taps = input.taps;
    const state = core.state(), hand = state?.run.overlay, lay = core.layout();
    if (hand?.kind !== 'hand' || hand.handNo !== 2 || hand.op !== 1 || lay.family !== 'ipad' ||
        core.store.textSizePct() !== 150 || !surface || !page || !frame || now.stale || now.blocked ||
        now.pick || keys.size || input.mixed || input.rest || taps.other(Number.NaN) || core.ui().handDetail) return;
    const source = loadedLayout(HAND_STANDARD.id, HAND_STANDARD.moment, lay.family, 150);
    const hits = under(page, point), row = hits[0];
    if (!source || !frame.current(source, page) || hits.length !== 1 || !row?.enabled ||
        row.name === PANE || !row.id.startsWith('card:')) return;
    const geometry = (p: Composed) => JSON.stringify(p.controls.map(({ over: _art, ...t }) => t));
    const targets = JSON.stringify(page.controls.map(({ id, name, enabled, hit, drawn, unseen }) =>
      ({ id, name, enabled, hit, drawn, unseen })));
    const before = geometry(page), at = { ...point }, turn = generation, turns = core.turnsLaid();
    let held: Input['rest'] = null, landed: Tap | null = null, token: Input['touch'] = null;
    const matches: Earned['matches'] = (previous, c, receipt) => {
      const live = read(), { rest, touch } = c;
      if (!rest || rest.pointer !== id || rest.id !== row.id || !rest.enabled || !receipt ||
          turn !== generation || accepted !== id || pointers.size !== 1 || !pointers.has(id) ||
          live.stale || live.blocked || live.keysThere || live.mouseAt || keys.size || live.pick ||
          live.page !== previous || live.frame !== receipt || live.surface !== surface || live.losses !== losses ||
          live.input.rest !== rest || live.input.touch !== touch || live.input.taps !== taps || live.input.mixed ||
          c.mixed || c.taps !== taps || taps.other(id) || state !== core.state() || state?.run.overlay !== hand ||
          lay !== core.layout() || turns !== core.turnsLaid() || geometry(previous) !== before ||
          (touch && (touch.pointer !== id || touch.on?.name !== row.name || touch.on.id !== row.id ||
            !touch.on.enabled || touch.targets !== targets))) return false;
      const tap = taps.waiting(id);
      if (!held) {
        if (!tap || !same(at, tap) || tap.id !== row.id || tap.pointer !== id ||
            tap.screen !== HAND_STANDARD.id + '/' + HAND_STANDARD.moment || core.ui().handDetail) return false;
        held = rest; landed = tap; token = touch;
      }
      return rest === held && token === touch && !!landed &&
        (tap === landed || (!tap && slidFrom(taps, landed)));
    };
    earned.set(core, { matches, slid(rest, tap, previous) {
      const live = read();
      return held === rest && tap === landed && slidFrom(taps, tap) && matches(previous, live.input, live.frame);
    } });
  }

  // A finger landing during the closed settle cannot become a press
  // when the cards open. Keep only the paid deal's identity for paint.
  function guardedCard(now: Live, point: Point, current: Owner) {
    const state = core.state(), h = state?.run.overlay;
    if (!state || h?.kind !== 'hand' || h.handNo !== 1 || h.op !== 2
        || state.run.gateTick >= h.inputFrom || core.ui().handMoment?.name !== 'settle' || !now.page) return null;
    const hits = under(now.page, point), hit = hits[0];
    if (hits.length !== 1 || !hit || !h.cards.some((card, i) =>
      hit.id === 'card:' + i && hit.name === 'card ' + card.item)) return null;
    const unchanged = (live: Live) => current(live) && openingDevice(live)
      && (core.ui().handMoment?.name === 'settle' || core.ui().handMoment?.name === 'rest')
      && !live.input.rest && !live.input.taps.other(NaN);
    return unchanged(now) ? { current, unchanged } : null;
  }

  function down(e: Pointer, point: Point | null) {
    cancelledMouse = null;
    const id = e.pointerId, now = read(), front = shown;
    const primary = point && e.isPrimary && e.pointerType === 'touch' && !pointers.size;
    const fromFinger = touch && !heldPick && !contact && !beforeTouch;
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
      // Check the actual current hover before interrupt retires its frame.
      const focus = core.ui().handFocus;
      const hovered = alone && point && focus && 'card' in focus && rack && rack.page === now.page
        && rack.frame === now.frame && rack.visible() && resting(now, point)
        && under(rack.page, point)[0]?.id === 'card:' + focus.card;
      pointers.add(id);
      interrupt();
      needsRelease = true;
      mouse = null;
      if (!alone || !point || !solo(e) || e.type !== 'pointerdown' || e.button !== 0 || e.buttons !== 1
        || now.pick !== null || !(hovered || resting(now, point))) return;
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
    // A real off-mouse submission must precede the tool DOWN. The normal
    // observer below still retires its own evidence exactly as before.
    const before = rack, off = rackAt;
    const through = primary && point && now.page && anchored(now) && core.ui().handMode === 'banish'
      && !now.input.rest && !now.input.taps.other(Number.NaN) ? passage(now, point, id) : null;
    const rowsAt = primary && point && off && before && !front && now.frame === before.frame
      && now.page === before.page && before.visible() && before.frame.current(before.file, before.page)
      ? under(before.page, point) : [];
    const departing = primary && point && (fromFinger || continuing?.(now) || steering?.(now)) && !front && e.type === 'pointerdown'
      && e.button === 0 && e.buttons === 1 ? opening?.(now, point, id) : null;
    const closed = primary && point && continuing && !front && !departing && e.type === 'pointerdown'
      && e.button === 0 && e.buttons === 1 ? guardedCard(now, point, continuing) : null;
    pointers.add(id);
    if (!primary || !fresh || !front || !point) {
      interrupt();
      if (primary) {
        accepted = id;
        guarded = closed;
        departure = departing ?? null;
        if (fromFinger && core.store.textSizePct() === 125) observeTool(now, point, id);
        else observeEarned(now, point, id);
      }
      const row = rowsAt[0];
      if (before && point && rowsAt.length === 1 && row?.enabled && row.id === 'run.card.tool_banish') {
        rackAt = off;
        hold = { pointer: id, at: { ...point }, name: row.name, geometry: JSON.stringify(before.page.controls),
          tap: null, rest: null };
      } else if (through) {
        rackAt = off;
        crosses = through.lift;
        target = through.target;
      }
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
  function up(e: Pointer, released: boolean, cancelReroll?: (pointer: number, quiet: () => boolean) => void) {
    earned.delete(core);
    cancelledMouse = null;
    if (e.pointerType === 'mouse') {
      const held = heldPick, only = solo(e);
      if (only && !released && e.type === 'pointercancel' && e.buttons === 0 && !keys.size) cancelledMouse = owner(read());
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
    const dropped = !released && e.type === 'pointercancel' && e.buttons === 0 && e.isPrimary
      && e.pointerType === 'touch' && accepted === e.pointerId && noOtherPointer(e.pointerId)
      && core.store.textSizePct() === 150 && core.layout().family === 'ipad';
    const overlay = core.state()?.run.overlay;
    // Observe the slip before releaseHand clears it. Carry only the
    // unchanged offer, never a release gate or authority to replace it.
    const slipped = departure && e.pointerId === departure.pointer && e.isPrimary && e.pointerType === 'touch'
      && e.buttons === 0 && (clean ? e.type === 'pointerup' && e.button === 0 : !released && e.type === 'pointercancel')
      && slippedReroll(departure, read()) ? departure.current : null;
    const cancelled = !released && e.type === 'pointercancel' && e.buttons === 0 && e.isPrimary
      && e.pointerType === 'touch' && (departure?.row || departure?.replaced) && departure.pointer === e.pointerId
      && openingContact(departure, read()) && departure.rest && departure.tap
      && core.ui().handMoment?.name === 'rest' && !core.ui().handDetail && offerFocus(departure)
      && openingPane() ? departure.current : null;
    const refill = overlay?.kind === 'hand' && overlay.op === 2;
    const ignored = clean && refill && e.type === 'pointerup' && e.button === 0 && e.buttons === 0
      && guarded?.unchanged(read()) ? guarded.current : null;
    guarded = null;
    const continued = contact?.pointer === e.pointerId && contact.matches(read());
    if (crosses) {
      if (!clean || !crosses(read())) retireRack();
      else { crosses = null; witnessed = true; }
    }
    if (hold) {
      if (!clean || !hold.rest || !heldOn(read())) retireRack();
      else hold = null;
    }
    let readBack: Owner | null = null;
    if (clean && e.type === 'pointerup' && e.button === 0 && e.buttons === 0 && releasedBeforeHand) {
      const now = read(), token = now.input.touch;
      if (overlay?.kind !== 'hand' && token?.pointer === e.pointerId && token.on === null
          && token.targets === null && !keys.size) arrival = token;
      if (departure) {
        const d = departure, { handFocus: focus, handDetail: detail, handMoment } = core.ui();
        departure = null;
        if (openingContact(d, now) && d.rest && d.tap && handMoment?.name === 'rest' && openingPane()) {
          if (!detail && offerFocus(d)) {
            d.gate = core.state()?.run.gateTick;
            departure = d;
          } else if (!focus && reading(d)) {
            // A read leaves only the offer, never a launch. releaseHand
            // records the tool receipt after this observer has returned.
            let receipt: boolean | undefined;
            const { rest, tap, current } = d;
            readBack = d.replaced ? live => current(live) && (receipt ??= tookToolRead(core, rest, tap)) : current;
          }
        }
      }
    } else departure = null;
    pointers.delete(e.pointerId);
    accepted = null;
    contact = null;
    if (!clean || (refill && !continued)) {
      const paidPick = clean && departure?.row && departure.gate !== undefined ? departure : null;
      interrupt();
      continuing = cancelled ?? ignored;
      departure = paidPick;
    } else touch = true;
    // A clean lift after a slide is not a browser cancellation, but it
    // also spends nothing. The Bay must prove the exact slipped tap now,
    // before releaseHand retires it. Only a quiet return can use its ink.
    const slidUp = clean && e.type === 'pointerup' && e.button === 0 && e.buttons === 0
      && core.store.textSizePct() === 150 && core.layout().family === 'ipad' && !read().input.taps.waits(e.pointerId);
    if ((dropped || slidUp) && cancelReroll) {
      const now = read(), turn = generation, owns = owner(now, true);
      if (!now.blocked && !now.stale && !now.input.mixed && now.input.rest?.id === 'run.card.tool_reroll')
        cancelReroll(e.pointerId, () => {
          const live = idle();
          return generation === turn && !!live && owns(live);
        });
    }
    if (slipped) continuing = slipped;
    if (readBack) continuing = readBack;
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
    return refill(original, draw, keyOf, compose, false);
  }
  function refill(original: LayoutFile, draw: Draw, keyOf: Parameters<typeof tablet>[2],
    compose: (host: LayoutFile) => Composed, live: boolean, soloInk = false) {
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
    const ordinary = compose(original);
    const at = start.mouseAt;
    if (at && (!Number.isFinite(at.x) || !Number.isFinite(at.y) || ordinary.controls.some(t => !t.unseen
      && at.x >= t.hit.x && at.x < t.hit.x + t.hit.width && at.y >= t.hit.y && at.y < t.hit.y + t.hit.height))) return null;
    const geometry = JSON.stringify(ordinary.controls);
    if (!ordinary.controls.length || (contact && geometry !== contact.geometry)) return null;
    // Keep Aisle's fresh object and protect closure together. Key and seal
    // the exact decorated elements, never the original or a cached page.
    // On the live touch refill, eligible already verifies both the released
    // key and the idle mouse on this deal. Only their presentation may pass
    // to the next hand, never a contact, a receipt or an input owner.
    const attached = soloInk && start.keysThere && !!at && !facts.controllerLost && !draw.field && !draw.caption;
    const rowsCurrent = (now: Live) => attached
      ? now.keysThere && now.mouseAt === at && !facts.controllerLost && eligible(now) : anchored(now);
    const rows = live && textPct === 100 && rowsCurrent(start)
      ? openingRows(original, draw, compose, laid) : null;
    if (rows) laid.elements = rows.elements;
    // Keep the exact Aisle host and protect closure, even when a word yields.
    if (soloInk && (rows || textPct === 125))
      laid.elements = oneNew(original, laid, draw, compose).elements;
    const turns = core.turnsLaid();
    const nextInk = (now: Live) => attached && generation === turn && core.state() === state
      && core.layout() === lay && core.turnsLaid() === turns && core.store.textSizePct() === textPct
      && start.surface === now.surface && start.losses === now.losses && start.input.taps === now.input.taps
      && !!at && mouse?.at === at && now.mouseAt === at && same(at, mouse.point)
      && now.keysThere && !keys.size && !pointers.size && touch && now.input.fingerLast && !now.input.touch;
    const key = 'margin:' + keyOf(laid);
    const prepare = core.prepareHand(room.file, laid);
    if (!prepare || !current()) return null;
    const exact = rows && JSON.stringify(compose(laid));
    return { laid, key, seal(page: Composed): HandFrame | null {
      // A held margin may only reuse the exact authenticated page.
      if (contact) return null;
      if (!current() || geometry !== JSON.stringify(page.controls)
          || (exact && (!rowsCurrent(read()) || exact !== JSON.stringify(page)))) return null;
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
            && (!rows || rowsCurrent(read()))
            && page.controls.every((c, i) => c === controls[i]) && geometry === JSON.stringify(page.controls);
        },
        submit(picture, surface) {
          const visible = () => surface.visible() && frame.current(room.file, picture);
          shown = null;
          if (!visible()) { interrupt(); return; }
          if (surface.render(picture) === page && visible()) shown = { frame, page, visible: surface.visible,
            ...(attached && (rows || textPct === 125) ? { nextInk } : {}) };
          else interrupt();
        },
      };
      return frame;
    } };
  }
  function heldOn(now: Live) {
    const { rest, taps } = now.input, detail = core.ui().handDetail;
    if (!hold) return !pointers.size && !rest && !detail && !taps.other(Number.NaN);
    const { pointer, at, name } = hold;
    if (pointers.size !== 1 || !pointers.has(pointer) || accepted !== pointer || !now.input.fingerLast
        || now.input.touch || !now.page || JSON.stringify(now.page.controls) !== hold.geometry) return false;
    if (!rest) return !hold.rest && !detail && !taps.other(Number.NaN);
    const tap = taps.waiting(pointer);
    if (!tap || rest.pointer !== pointer || !rest.enabled || rest.id !== 'run.card.tool_banish'
        || tap.id !== rest.id || !same(at, tap) || tap.screen !== HAND_STANDARD.id + '/' + HAND_STANDARD.moment
        || (detail && (!('tool' in detail) || detail.tool !== name))
        || (hold.rest && (hold.rest !== rest || hold.tap !== tap))) return false;
    hold.rest = rest;
    hold.tap = tap;
    return true;
  }

  function livePlan(...args: Parameters<typeof plan>) {
    return select(args, false);
  }
  function select(args: Parameters<typeof plan>, soloInk: boolean) {
    const [original, draw, keyOf, compose] = args;
    const state = core.state(), hand = state?.run.overlay;
    if (!state || hand?.kind !== 'hand' || hand.op !== 1 || hand.handNo !== 1 || core.store.textSizePct() !== 100)
      return refill(...args, true, soloInk);
    const start = read(), at = rackAt, turn = generation, held = hold, { file } = draw.room;
    if (!at || draw.core !== core || draw.page !== start.page || draw.frame !== start.frame
        || draw.state !== state || draw.facts !== core.ui() || draw.field || draw.caption) return null;
    const ui = draw.facts, layout = core.layout(), deal = handPressKey(core.screen(), hand);
    const stamp = () => JSON.stringify([state.charges, state.build, hand, ui.handFocus, ui.handDetail, ui.lesson, ui.lessonsSeen]);
    const initial = stamp();
    function current() {
      const now = read(), screen = core.screen();
      return rackAt === at && turn === generation && held === hold && mouse?.at === at
        && now.mouseAt === at && same(at, mouse.point) && mouse.owns(now) && !keys.size && !now.keysThere
        && !needsRelease && !beforeTouch && !heldPick && !now.pick && !now.blocked && !now.stale && !!now.surface
        && now.input.mixed && now.input.lastDevice === 'pointer' && now.input.taps === start.input.taps
        && core.state() === state && state!.run.overlay === hand && core.ui() === ui && core.layout() === layout
        && screen.id === HAND_STANDARD.id && screen.moment === HAND_STANDARD.moment
        && handPressKey(screen, hand!) === deal && initial === stamp() && core.handSubmittedPair()
        && core.window().touch && !core.review && !core.fixed() && !core.halted() && !core.holding()
        && !core.asking() && !core.banner() && !core.fading() && !core.refused() && !core.formRefused()
        && !ui.controllerLost && ui.handOpen == null && ui.lesson?.device === 'touch'
        && ui.handMode === 'pick' && ui.handMoment?.name === 'rest' && heldOn(now);
    }
    if (!current() || !(at.x >= 0 && at.y >= 0 && at.x < layout.widthPx && at.y < layout.heightPx)) return null;
    const stock = compose(original);
    const hits = under(stock, at), focus = ui.handFocus;
    if (!stock.controls.length || (held && JSON.stringify(stock.controls) !== held.geometry)) return null;
    if (focus || hits.length) {
      if (!focus || !('card' in focus) || held || start.input.fingerLast || hits.length !== 1
          || !hits[0]?.enabled || hits[0].id !== 'card:' + focus.card) return null;
    }
    const opening = openingRows(original, draw, compose);
    if (!opening) return null;
    const laid = soloInk ? oneNew(original, opening, draw, compose) : opening;
    const key = 'opening:' + keyOf(laid);
    const prepare = core.prepareHand(file, laid);
    if (!prepare || !current()) return null;
    const expected = compose(laid), snapshot = JSON.stringify(expected);
    if (JSON.stringify(expected.controls) !== JSON.stringify(stock.controls)) return null;
    return { laid, key, seal(page: Composed): HandFrame | null {
      if (!current() || JSON.stringify(page) !== snapshot) return null;
      const raw = prepare(page), items = page.items.slice(), controls = page.controls.slice();
      const frame: HandFrame = {
        current(source, picture) {
          return source === file && picture === page && current() && raw.current(file, page)
            && items.every((v, i) => page.items[i] === v) && controls.every((v, i) => page.controls[i] === v)
            && snapshot === JSON.stringify(page);
        },
        submit(picture, surface) {
          const visible = () => read().frame === frame && read().page === picture && surface.visible()
            && frame.current(file, picture);
          if (!visible() || surface.render(picture) !== page || !visible()) {
            if (turn === generation && rackAt === at) retireRack();
            return;
          }
          rack = { frame, page, file, visible: surface.visible };
          witnessed = true;
        },
      };
      return frame;
    } };
  }
  // Private caller only. Never rewrite the source, the fallback or a sealed
  // page. No new input owner or credit; exactly one prepare by the selector.
  function oneNew(original: LayoutFile, selected: LayoutFile, draw: Draw, make: Parameters<typeof plan>[3]) {
    try {
      const now = read(), { room, state, facts, view, flashing } = draw, { file } = room;
      const hand = state?.run.overlay, lay = core.layout(), pct = core.store.textSizePct();
      const screen = core.screen(), m = facts.handMoment;
      if (!state || state !== core.state() || draw.core !== core || facts !== core.ui()
        || view !== core.view() || flashing !== core.flashing() || draw.field || draw.caption
        || now.page !== draw.page || now.frame !== draw.frame || !now.surface || now.stale || now.blocked
        || !now.input.mixed || !draw.command().mixed || now.input.lastDevice !== 'pointer'
        || keys.size || !now.mouseAt || now.pick || heldPick || beforeTouch || needsRelease
        || hand?.kind !== 'hand' || hand.banishAsk !== null || hand.cards.length !== 3
        || state.run.gateTick < hand.inputFrom || state.run.end || state.run.pause || state.run.frozen
        || core.fixed() || core.halted() || core.holding() || core.asking() || core.review || core.fading()
        || core.banner() || core.refused() || core.formRefused() || !core.window().touch
        || facts.controllerLost || facts.lesson?.device !== 'touch' || facts.handMode !== 'pick'
        || facts.handOpen != null || facts.handDetail || m?.name !== 'rest' || m.before !== null
        || m.parts.swap !== null || m.parts.cards.length !== 3
        || m.parts.cards.some(c => c.light !== 1 || c.rise !== 1 || c.fall !== 0 || c.pulse !== null)
        || lay.family !== 'ipad' || !supported(pct) || screen.id !== HAND_STANDARD.id
        || screen.moment !== HAND_STANDARD.moment || 'lessonLane' in file || original === file
        || file !== room.sibling(HAND_STANDARD.moment) || file !== loadedLayout(screen.id, HAND_STANDARD.moment, lay.family, pct))
        return selected;
      const first = hand.handNo === 1 && core.handSubmittedPair();
      const next = hand.handNo === 2 && hand.op === 1 && !core.handSubmittedPair()
        && facts.lessonsSeen?.includes(FIRST_CARD) && facts.lessonsSeen.includes(CARD_TOOLS)
        && !facts.handFocus && !now.input.rest && !now.input.taps.other(Number.NaN)
        && !platesOf(selected.elements).length;
      const passive = (live: Live) => first && hand.op === 2 ? eligible(live)
        : next && shown?.nextInk?.(live) === true;
      if (now.keysThere && !passive(now)) return selected;
      if (state.build.banished.length !== (first && hand.op === 1 ? 0 : 1)
        || !(first && (hand.op === 1 || hand.op === 2) || next)) return selected;
      const equal = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
      const fresh = bound(screen.id, file, state, facts, true, room.sibling, view, flashing);
      if (original.elements === file.elements || !equal(fresh, original)) return selected;
      const rank = 'run.card.rank_new', badge = 'run.card.badge_new', word = words(badge);
      if (!word.trim() || word !== words(rank)) return selected;
      const copy = structuredClone(selected);
      const cards = (f: LayoutFile) => f.elements.filter(e => e.role === 'row' && e.name.startsWith('card ') && !e.hidden);
      const rows = cards(copy);
      if (rows.length !== hand.cards.length || !equal(rows, cards(fresh))) return selected;
      const page = make(selected), drop = new Set<number>();
      const overlap = (a: Rect, b: Rect) => a.x < b.x+b.width && b.x < a.x+a.width
        && a.y < b.y+b.height && b.y < a.y+a.height;
      for (const [i,row] of rows.entries()) {
        const card = hand.cards[i], owner = page.controls.filter(c => c.id === 'card:' + i);
        if (!card?.isNew || !card.item || card.held || card.item === state.meta.start.loan
          || row.name !== 'card ' + card.item || !row.box || row.pin || row.clip || owner.length !== 1
          || owner[0]!.name !== row.name || owner[0]!.unseen || !owner[0]!.enabled) return selected;
        const kids = row.children ?? [], labels = kids.filter(e => e.name.endsWith(' rank words'));
        const tags = kids.filter(e => e.text_key === badge), label = labels[0], tag = tags[0];
        if (labels.length !== 1 || tags.length !== 1 || !label || !tag || label.text_key !== rank
          || label.part || label.control || !tag.part || !tag.name.startsWith('badge ')) return selected;
        const [left,top] = row.box, boxes: Rect[] = [];
        for (const cell of [label,tag]) {
          if (cell.hidden || cell.text !== undefined || cell.icon || cell.children || cell.clip || cell.pin || !cell.box)
            return selected;
          const [x,y,width,height] = cell.box, span = wordWidth(cell,copy);
          if (!span || !(span > 0 && span <= width! && height! > 0)) return selected;
          const b = blockRect(lay,{ x:left!+x!, y:top!+y!, width:width!, height:height! });
          const safe = lay.safe;
          if (b.x < safe.x || b.y < safe.y || b.x+b.width > safe.x+safe.width || b.y+b.height > safe.y+safe.height
            || boxes.some(r => overlap(r,b))) return selected;
          boxes.push(b);
          const hits = page.items.flatMap((t,n) => t.kind === 'text' && t.text === word
            && t.rect.x === b.x && t.rect.y === b.y && t.rect.width === b.width && t.rect.height === b.height ? [n] : []);
          const n = hits[0], t = n === undefined ? null : page.items[n];
          if (hits.length !== 1 || n === undefined || t?.kind !== 'text' || t.clip || t.fade || t.ends || t.turn
            || t.alpha !== 1 || t.color.alpha !== 1 || !(t.sizePx > 0) || t.icon
            || page.items.slice(n+1).some(v => v.alpha > 0 && overlap(v.rect,b)
              && (v.kind === 'text' ? v.icon || v.color.alpha > 0 && v.text.trim()
                : v.piece || v.art || v.glow || v.wash || v.fill || v.stroke))) return selected;
          if (cell === label) drop.add(n);
        }
        label.hidden = true;
      }
      const after = make(copy);
      return (!now.keysThere || passive(read())) && drop.size === rows.length && equal(after.controls,page.controls)
        && equal(after.items,page.items.filter((_,i) => !drop.has(i))) ? copy : selected;
    } catch { return selected; }
  }
  function openingPane() {
    return core.store.textSizePct() === 150 ? core.ui().handOpen === 0 : core.ui().handOpen == null;
  }
  function openingDevice(now: Live, device: 'keys' | 'pointer' = 'pointer') {
    return releasedBeforeHand && now.keysThere && !keys.size && now.input.mixed && now.input.fingerLast
      && now.input.lastDevice === device && !now.mouseAt && !now.pick && !heldPick && !contact
      && !beforeTouch && !needsRelease && !now.stale && !now.blocked && !!now.surface;
  }
  // Both events can precede the next tellHandFocus. Only the exact
  // default still on the submitted keyboard offer may survive here.
  function offerFocus(d: Departure) {
    const focus = core.ui().handFocus;
    return !focus || (focus === d.focus && 'card' in focus && focus.card === 0);
  }
  function reading(d: Departure) {
    const detail = core.ui().handDetail;
    return !!detail && ('tool' in detail ? !!d.replaced && detail.tool === 'tool reroll'
      : !!d.row && d.id === 'card:' + detail.card);
  }
  function openingFinger(d: Departure, now: Live) {
    return openingDevice(now) && d.current(now) && d.pointer === accepted && d.gate === undefined
      && pointers.size === 1 && pointers.has(d.pointer) && !now.input.taps.other(d.pointer)
      && d.geometry === JSON.stringify(now.page?.controls);
  }
  // A drawn rest can outlive its tap, including on a zero-step picture.
  // Only the original Reroll landing can keep its ink after a drag.
  function slippedReroll(d: Departure, now: Live) {
    const { rest, taps } = now.input;
    return !!d.replaced && core.store.textSizePct() === 125 && rest?.enabled && rest === d.rest
      && !!d.tap && !taps.waiting(d.pointer) && slidFrom(taps, d.tap) && openingFinger(d, now)
      && core.ui().handMoment?.name === 'rest' && !core.ui().handDetail && offerFocus(d) && openingPane();
  }
  function openingContact(d: Departure, now: Live) {
    if (!openingFinger(d, now)) return false;
    const { rest, taps } = now.input, tap = taps.waiting(d.pointer);
    // Synchronous lookup precedes begin. After begin both identities must
    // survive through the observed up. Never turn a slide back into a tap.
    if (!rest) return !tap && !d.rest;
    if (!tap || !rest.enabled || rest.pointer !== d.pointer || rest.id !== d.id || tap.id !== d.id
        || !same(tap, d.point) || (d.rest && (d.rest !== rest || d.tap !== tap))) return false;
    d.rest = rest;
    d.tap = tap;
    return true;
  }

  // Keep the ordinary targets, lesson and credit path. A released keyboard
  // visit can only affect ink on the first native tablet offer.
  function openingInk([original, draw, keyOf, make]: Parameters<typeof plan>) {
    const start = read(), { room, facts, state, view, flashing } = draw, { file } = room;
    const win = core.window(), lay = core.layout(), screen = core.screen(), m = facts.handMoment;
    const h = state?.run.overlay, token = arrival;
    const steer = steering;
    const pct = core.store.textSizePct(), bay = pct === 150;
    const byKeys = !!steer && h?.kind === 'hand' && h.op === 1 && state?.xp.handsShown === 1
      && (m?.name === 'entrance' || m?.name === 'rest') && draw.command().lastDevice === 'keys';
    // The default focus comes from the host between pictures. Bind the
    // actual strip as-is; no moved focus or tool may stand for that rest.
    const focus = facts.handFocus;
    const device = (live: Live) => byKeys
      ? steering === steer && steer(live) && openingDevice(live, 'keys') && !live.input.rest
        && !pointers.size && !live.input.taps.other(NaN) && !facts.handDetail && openingPane()
        && (!focus || (m.name === 'rest' && 'card' in focus && focus.card === 0))
        && JSON.stringify(facts.handFocus) === JSON.stringify(focus)
      : openingDevice(live);
    function nativeSafe() {
      // The reference tablet keeps its design margins even without system insets.
      const { insetsPx, safe } = lay, projected = blockRect(lay, designBox('ipad'));
      return insetsPx.left === 0 && insetsPx.right === 0 && insetsPx.top === 0 && insetsPx.bottom === 0
        && projected.x === safe.x && projected.y === safe.y
        && projected.width === safe.width && projected.height === safe.height;
    }
    if (pct !== 125 && !byKeys && !departure && !continuing && !guarded) return null;
    if (!device(start) || !state || core.state() !== state || draw.core !== core || core.ui() !== facts
        || draw.page !== start.page || draw.frame !== start.frame || !draw.command().mixed || draw.field || draw.caption
        || !win.touch || win.deviceScale !== 1 || lay.family !== 'ipad' || lay.pxPerUnit !== 1
        || lay.widthPx !== 1024 || lay.heightPx !== 768 || !nativeSafe() || (!supported(pct) && !bay)
        || screen.id !== HAND_STANDARD.id || screen.moment !== HAND_STANDARD.moment || file === original
        || file !== loadedLayout(screen.id, HAND_STANDARD.moment, lay.family, pct) || 'lessonLane' in file
        || core.fixed() || core.review || core.halted() || core.holding() || core.asking() || core.banner()
        || core.refused() || core.formRefused() || core.fading() || core.options().reduceMotion
        || view !== core.view() || flashing !== core.flashing() || state.run.end || state.run.frozen || state.run.pause
        || facts.controllerLost || (!byKeys && facts.handFocus) || !openingPane()
        || (facts.handDetail && (m?.name !== 'rest' || !departure || !reading(departure)
          || !start.input.rest || !openingContact(departure, start)))
        || facts.lesson?.device !== (byKeys ? 'keys' : 'touch') || facts.handMode !== 'pick' || core.handSubmittedPair()
        || h?.kind !== 'hand' || h.handNo !== 1 || (h.op !== 1 && h.op !== 2) || h.level !== 2 || h.banishAsk !== null
        || state.xp.handQueue.length || state.build.banished.length || h.cards.length !== 3
        || h.cards.some(c => !c.item || c.held || !c.isNew || c.rank !== 1 || c.item === state.meta.start.loan)
        || !m || (m.parts.swap !== null) !== (m.name === 'swap') || m.parts.cards.length !== h.cards.length) return null;
    const quiet = (live: Live) => !pointers.size && !live.input.rest && !live.input.taps.other(NaN);
    // A due picture can show the lifted Reroll before any rules step.
    // Keep only the old ink there; swap still has to prove its own spend.
    // A later gate on the unchanged offer means the lift bought nothing.
    let lifted = false;
    if (h.op === 1 && m.name === 'rest' && m.before === null && touch && quiet(start)
        && departure?.replaced && departure.rest && departure.tap && departure.gate !== undefined
        && departure.geometry === JSON.stringify(start.page?.controls) && departure.current(start)) {
      if (state.run.gateTick > departure.gate) {
        continuing = departure.current;
        departure = null;
      } else lifted = state.run.gateTick === departure.gate;
    }
    // A release hit test can still see rest. Only a later gate at rest
    // proves the pick did not start: a real choice holds its release gate.
    if (h.op === 2 && m.name === 'rest' && m.before === null && quiet(start)
        && departure?.row && !departure.before && departure.gate !== undefined
        && departure.current(start)) {
      if (state.run.gateTick > departure.gate) {
        continuing = departure.current;
        departure = null;
      } else lifted = state.run.gateTick === departure.gate && !!departure.rest && !!departure.tap
        && departure.geometry === JSON.stringify(start.page?.controls);
    }
    const d = departure;
    const inert = accepted !== null && pointers.size === 1 && pointers.has(accepted) && guarded?.unchanged(start);
    const carried = continuing;
    const arrived = (live: Live) => quiet(live) && (carried ? carried === continuing && carried(live)
      : h.op === 1 && touch && !!token && token === arrival && token === live.input.touch
        && token.on === null && token.targets === null);
    // One picture can take a batch of steps. The press takes the first
    // (step zero); only the remaining steps can precede its first draw.
    const step = m.step;
    const first = d && !d.before && step !== null && Number.isInteger(step) && step >= 0
      && m.steps !== null && step < m.steps && step < maxStepsPerFrame()
      && d.geometry === JSON.stringify(start.page?.controls);
    let replacing = false;
    if (m.name === 'swap' && first && d?.replaced && d.gate !== undefined && d.rest && d.tap
        && touch && quiet(start) && d.replaced(start)) {
      // The spend opens the guard before the gate advances. Only steps
      // beyond the swap's hold can advance it again in this batch.
      const guard = optionNumber(state, core.data, 'cardInputDelayS'), data = momentData(guard);
      replacing = m.steps === ticksOf(data.chainSwapS) && h.inputFrom === d.gate + ticksOf(guard)
        && state.run.gateTick === d.gate + 1 + Math.max(0, step - holds(data, false).swap);
    }
    if (m.name === 'choice') {
      if (!d?.row || !d.current(start) || !quiet(start) || (h.op === 1 && !touch)
          || d.gate !== state.run.gateTick || !d.rest || !d.tap
          || m.by !== 'pick' || m.chosen === null || d.id !== 'card:' + m.chosen || m.parts.slotLit
          || !m.before || m.before.length !== h.cards.length || h.cards.some((c, i) => c !== m.before![i])
          || m.step === null || (d.before ? d.before !== m.before || m.step < d.step! : !first)) return null;
      d.before = m.before;
      d.step = m.step;
    } else if (m.name === 'swap' || m.name === 'settle') {
      if (h.op !== 2 || (!replacing && !inert && !arrived(start))) return null;
    } else if ((m.name !== 'entrance' && m.name !== 'rest') || m.before !== null
        || !(d ? m.name === 'rest' && (lifted || openingContact(d, start) || slippedReroll(d, start))
          : byKeys || inert || arrived(start))) return null;

    const copy = bound(screen.id, file, state, facts, true, room.sibling, view, flashing, 'presenter', false);
    if (copy.elements === file.elements || copy.elements === original.elements
        || JSON.stringify(copy) !== JSON.stringify(original)) return null;
    const rank = 'run.card.rank_new', badge = 'run.card.badge_new';
    if (!words(rank).trim() || words(rank) !== words(badge)) return null;
    const rows = copy.elements.filter(e => e.role === 'row' && e.name.startsWith('card ') && !e.hidden);
    if ((!rows.length && pct !== 100) || (m.name === 'rest' && (rows.length !== h.cards.length + Number(bay)
        || rows.filter(row => row.name === PANE).length !== Number(bay)))) return null;
    const visibleCards = m.name === 'swap' && !laysNew(m.parts) ? m.before : h.cards;
    if (!visibleCards) return null;
    for (const row of rows) {
      const cards = bay && row.name === PANE ? visibleCards.slice(0, 1) : visibleCards.filter(c => row.name === 'card ' + c.item);
      const labels = row.children?.filter(e => e.name.endsWith(' rank words') && e.text_key === rank);
      const tags = row.children?.filter(e => e.text_key === badge && !e.hidden);
      const label = labels?.[0], tag = tags?.[0];
      if (cards.length !== 1 || row.pin || row.clip || !row.box || labels?.length !== 1 || !label
          || label.part || label.control || label.children || label.icon || label.text !== undefined
          || tags?.length !== 1 || !tag?.part || !tag.box || tag.pin || tag.clip || tag.text !== undefined
          || (tag.opacity ?? 1) <= 0 || !(tag.box[1]! < 0 && tag.box[1]! + tag.box[3]! > 0)) return null;
      label.hidden = true;
    }
    const hud = topFileOf(lay, pct);
    if (pct === 100) {
      // The sample strip and its outgoing copy belong to one layout.
      // Replace them together, never append a second rack or flight.
      const panels = copy.elements.filter(strip), panel = panels[0];
      const cues = [...each(copy.elements)].filter(e => / (in flight|slot lit|settled)$/.test(e.name));
      const cue = cues[0];
      if (!hud || panels.length !== 1 || panel?.part !== 'panel.frame' || panel.children?.[0]?.name !== 'build strip'
          || copy.elements.some(e => e.part === 'slot.hud') || cues.length > 1
          || (cue && (m.name !== 'choice' || !copy.elements.includes(cue) || !cue.name.endsWith(' in flight')
            || !cue.picture || m.chosen == null || itemOf(cue.picture) !== h.cards[m.chosen]?.item))) return null;
      const slots = structuredClone(hud.elements.filter(e => /^(weapon|relic) slot \d+$/.test(e.name)));
      bindHud(slots, state);
      if (slots.length !== 12 || slots.some(e => e.hidden || e.part !== 'slot.hud' || e.pin !== 'top_left')) return null;
      copy.elements = copy.elements.flatMap(e => e === panel ? slots : e === cue ? [] : [e]);
    }
    if (m.name === 'choice' && d?.row) {
      const gear = copy.elements.filter(e => e.part === 'slot.hud');
      if (gear.length !== 12 || copy.elements.some(e => / (in flight|slot lit|settled)$/.test(e.name))) return null;
      const cue = hud && arcadePickCue(m, state, lay, gear, d.row, hud);
      if (!cue) return null;
      copy.elements.push(...cue);
    }
    const geometry = JSON.stringify(make(original).controls);
    if ((d && m.name === 'rest' && d.geometry !== geometry) || geometry !== JSON.stringify(make(copy).controls)) return null;
    if (!replacing && (d || inert || m.name !== 'rest' || state.run.gateTick < h.inputFrom)) return { plan: null, ordinary: copy };

    const cards = h.cards.slice(), owns = owner(start, bay), turn = generation;
    const stamp = () => JSON.stringify([h, state.build, state.xp, state.charges, file, lay, facts.lessonsSeen, facts.handChain]);
    const saved = stamp();
    const context = (live: Live) => owns(live) && core.window() === win && core.ui() === facts
      && loadedLayout(screen.id, HAND_STANDARD.moment, 'ipad', pct) === file
      && core.flashing() === flashing && !core.options().reduceMotion;
    const current = (live: Live) => context(live) && h.cards.length === cards.length && cards.every((c, i) => c === h.cards[i])
      && saved === stamp();
    if (replacing) {
      const outgoing = m.before;
      departure = null;
      continuing = live => current(live) && (facts.handMoment?.name !== 'swap'
        || (facts.handMoment.by === 'reroll' && facts.handMoment.before === outgoing));
      return { plan: null, ordinary: copy };
    }
    const ready = (live: Live) => generation === turn && current(live) && device(live) && (byKeys || arrived(live));
    const key = 'margin:' + keyOf(copy), prepare = core.prepareHand(file, copy);
    if (!prepare || !ready(read())) return null;
    const exact = JSON.stringify(make(copy));
    return { ordinary: original, plan: { laid: copy, key, seal(page: Composed): HandFrame | null {
      if (!ready(read()) || JSON.stringify(page) !== exact) return null;
      const raw = prepare(page);
      if (!raw || !raw.current(file, page)) return null;
      const controls = page.controls.slice(), items = page.items.slice();
      const frame: HandFrame = {
        ...raw,
        current(source, picture) {
          return source === file && picture === page && ready(read()) && raw.current(source, picture)
            && controls.every((c, i) => c === page.controls[i]) && items.every((v, i) => v === page.items[i])
            && JSON.stringify(page) === exact;
        },
        submit(picture, surface) {
          opening = null;
          const visible = () => surface.visible() && read().page === page && read().frame === frame
            && frame.current(file, picture);
          const live = visible();
          let submitted = false;
          raw.submit(picture, { visible: () => surface.visible(), render(p) {
            const drawn = surface.render(p);
            submitted = p === page && drawn === page;
            return drawn;
          } });
          if (!live || !submitted || !visible()) return;
          opening = (now, point, pointer) => {
            if (page !== now.page || frame !== now.frame || !visible()) return null;
            const hits = under(page, point), hit = hits[0];
            if (hits.length !== 1 || !hit?.enabled || page.controls.filter(c => c.id === hit.id && (!bay || c.name !== PANE)).length !== 1) return null;
            if (hit.id === 'run.card.tool_reroll' && hit.name === 'tool reroll' && h.op === 1 && state.charges.reroll > 0) {
              // Only the rules can replace this deal. A refill, a different
              // hand or a button press without the matching spend cannot.
              const spent = { ...state.charges, reroll: state.charges.reroll - 1 };
              const stable = () => JSON.stringify([state.build, state.xp, state.clock.tick, h.cost, facts.lessonsSeen]);
              const prior = stable();
              const replaced = (live: Live) => context(live) && h.op === 2 && facts.handMoment?.by === 'reroll'
                && facts.handMoment.before?.length === cards.length && cards.every((c, i) => c === facts.handMoment!.before![i])
                && JSON.stringify(state.charges) === JSON.stringify(spent) && stable() === prior;
              return { pointer, id: hit.id, point: { ...point }, current, replaced, geometry,
                focus: byKeys ? facts.handFocus ?? undefined : undefined };
            }
            // The first new finger after steering may carry only Reroll.
            // A card requires the existing independently submitted touch proof.
            if (byKeys) return null;
            const index = cards.findIndex((c, i) => hit.id === 'card:' + i && hit.name === 'card ' + c.item);
            const card = cards[index], row = rows[index], art = row?.children?.find(e => e.name.endsWith(' art'));
            if ((bay && index !== facts.handOpen) || !card?.item || row?.name !== hit.name || !row.box || !art?.box || !art.picture
                || itemOf(art.picture) !== card.item || art.hidden || art.pin || art.clip || art.fit !== 'contain') return null;
            const rect = blockRect(lay, { x: row.box[0]! + art.box[0]!, y: row.box[1]! + art.box[1]!,
              width: art.box[2]!, height: art.box[3]! });
            const address = itemAddress(card.item);
            const icons = page.items.filter(i => i.kind !== 'text' && i.art?.address === address && i.alpha > 0 && (!bay || same(i.rect, rect)));
            const icon = icons[0];
            if (icons.length !== 1 || !icon || icon.kind === 'text' || icon.alpha !== 1 || !icon.art
                || icon.art.darken || icon.art.fit !== 'contain' || !same(icon.rect, rect)
                || icon.rect.width !== rect.width || icon.rect.height !== rect.height) return null;
            return { pointer, id: hit.id, point: { ...point }, current, row: structuredClone(row), geometry };
          };
        },
      };
      return frame;
    } } };
  }
  function bayChoice(...args: Parameters<typeof plan>) {
    // No general mixed selection, fallback ink or observer retirement here.
    const h = args[1].state?.run.overlay;
    return releasedBeforeHand && (steering || departure || continuing || guarded)
      && h?.kind === 'hand' && h.handNo === 1 && core.store.textSizePct() === 150 ? openingInk(args) : null;
  }
  function liveChoice(...args: Parameters<typeof plan>) {
    const [original,draw,,make] = args, result = select(args,true);
    const h = draw.state?.run.overlay;
    if (!result && releasedBeforeHand && h?.kind === 'hand' && h.handNo === 1
        && (h.op === 1 || (h.op === 2 && (continuing || departure || guarded)))) {
      const ink = openingInk(args);
      if (ink) return ink;
    }
    // Release hit tests and zero-tick frames still see rest. Once motion
    // has been offered and rejected, a later redraw cannot claim the tap.
    if (departure?.gate !== undefined && draw.facts.handMoment?.name !== 'rest') departure = null;
    const direct = !result && h?.kind === 'hand' && h.op === 1
      && (h.handNo === 2 || h.handNo === 1 && core.store.textSizePct() === 125);
    const ordinary = direct ? oneNew(original,original,draw,make) : original;
    if (direct && h.handNo === 2 && ordinary === original && draw.core === core) {
      const now = read();
      // The host retains the last coordinate on cancel. Only a fresh key
      // cycle on this hand may disregard it for ordinary H2 ink.
      const command = draw.command();
      const keyboardView = now.keysThere && now.input.lastDevice === 'keys' && command.lastDevice === 'keys'
        && draw.facts.lesson?.device === 'keys' && !now.input.touch && !command.touch && !mouse;
      const backToKeys = keyboardView && !keys.size && needsRelease
        && cancelledMouse?.(now) === true && keyboard?.(now) === true;
      // Ordinary ink needs no key-up. One live keyboard owner can keep
      // the lesson visible, never grant a pick, release or receipt.
      const holdingKey = keyboardView && keys.size === 1 && keys.values().next().value?.(now) === true;
      if (now.input.mixed && draw.command().mixed && now.frame === draw.frame && now.page === draw.page
          && !now.stale && now.surface && !now.blocked && !now.pick
          && !pointers.size && !heldPick && !beforeTouch
          && ((!now.mouseAt && !needsRelease && (!keys.size || holdingKey)) || backToKeys))
        return { plan: result, ordinary: secondDeal(original, draw, make) };
    }
    return { plan: result, ordinary };
  }
  // Query BEFORE observing a new down or removing the lifting pointer.
  const noOtherPointer = (id?: number) => id === undefined ? !pointers.size : pointers.size === 1 && pointers.has(id);
  // The ordinary second hand has no fitted receipt. Observe its one
  // primary contact without taking the tap or retaining a page on lift.
  secondFinger.set(core, (draw, input) => {
    const now = read(), { rest, taps } = input;
    return !!rest && accepted === rest.pointer && noOtherPointer(rest.pointer)
      && !keys.size && !needsRelease && !beforeTouch && !heldPick && !contact
      && !now.keysThere && !now.mouseAt && !now.pick && !now.stale && !now.blocked && !!now.surface
      && now.frame === draw.frame && now.page === draw.page && !now.input.mixed
      && now.input.rest === rest && now.input.taps === taps && now.input.touch === input.touch;
  });
  function idle() {
    const now = read(), c = now.input;
    return noOtherPointer() && !keys.size && !needsRelease && !beforeTouch && !heldPick && !contact
      && !now.keysThere && !now.mouseAt && !now.pick && !now.stale && !now.blocked && !!now.surface
      && !c.mixed && c.lastDevice === 'pointer' && c.fingerLast && !c.rest && !c.taps.other(Number.NaN) ? now : null;
  }
  quiet.set(core, (draw, input) => {
    const now = idle();
    return touch && !!now && now.frame === draw.frame && now.page === draw.page
      && now.input.touch === input.touch && now.input.taps === input.taps;
  });
  return { keyDown, keyUp, down, up, move, interrupt, reset, letGo, plan, livePlan, liveChoice, bayChoice, noOtherPointer };
}

// One ordinary binding, one final composition before the kit and seal.
// A later draw cannot borrow the permission, even with identical geometry.
const secondInk = new WeakMap<Draw, (file: LayoutFile, page: Composed) => Composed>();
export function secondPaint(draw: Draw, file: LayoutFile, page: Composed): Composed {
  const order = secondInk.get(draw);
  if (!order) return page;
  secondInk.delete(draw);
  try { return order(file, page); } catch { return page; }
}

// The lesson's own layout wins. After a spent redraw, the ordinary second
// deal can still show both copies of New during the rise or at touch rest.
export function secondDeal(original: LayoutFile, draw: Draw, make: (file: LayoutFile) => Composed) {
  const selected = lectern(original, draw, make);
  if (selected !== original) return selected;
  try {
    const { core, room, state, facts, view, flashing } = draw, { file } = room;
    const h = state?.run.overlay, m = facts.handMoment, input = draw.command();
    const lay = core.layout(), screen = core.screen(), safe = lay.safe;
    if (!state || h?.kind !== 'hand' || h.handNo !== 2 || h.op !== 1 || h.level !== 3
        || h.level !== state.xp.level || state.xp.handsShown !== h.handNo || state.xp.handQueue.length
        || state.charges.reroll !== 0 || state.build.banished.length || h.banishAsk !== null
        || h.cards.length !== 3 || h.cards.some(c => c.held) || state.run.end || state.run.pause || state.run.frozen
        || state !== core.state() || facts !== core.ui() || view !== core.view() || flashing !== core.flashing()
        || core.fixed() || core.halted() || core.holding() || core.asking() || core.review || core.banner()
        || core.fading() || core.refused() || core.formRefused() || draw.field || draw.caption || facts.controllerLost
        || facts.lesson?.device !== 'touch' || !facts.lessonsSeen?.includes(FIRST_CARD) || facts.handMode !== 'pick'
        || facts.handOpen != null || facts.handDetail || facts.handFocus || !input.fingerLast
        || input.lastDevice !== 'pointer' || !m || m.parts.swap !== null
        || !core.window().touch || core.window().deviceScale !== 1 || core.store.textSizePct() !== 125
        || lay.family !== 'ipad' || lay.scale !== 1 || lay.pxPerUnit !== 1 || screen.id !== HAND_STANDARD.id
        || screen.moment !== HAND_STANDARD.moment || file !== loadedLayout(screen.id, screen.moment, lay.family, 125)
        || file !== room.sibling(screen.moment) || file === original || file.elements === original.elements) return original;
    const { rest, taps } = input, choosing = m.name === 'choice';
    if ((rest || choosing) && (input.mixed || !facts.lessonsSeen.includes(CARD_TOOLS)
        || state.run.gateTick < h.inputFrom || core.options().reduceMotion || m.parts.slotLit
        || state.build.weapons.length !== 2 || state.build.relics.length !== 0
        || state.build.weapons.some(w => w.rank !== 1 || w.form !== 'base'))) return original;
    if (choosing) {
      // At lift only the real pending pick can supply the outgoing deal.
      if (rest || taps.other(Number.NaN) || !idleFinger(draw, input) || m.by !== 'pick'
          || m.chosen === null || !m.before || m.before.length !== h.cards.length
          || h.cards.some((card, i) => m.before![i] !== card)) return original;
    } else {
      if ((m.name !== 'entrance' && m.name !== 'rest') || m.before !== null) return original;
      if (rest) {
        const tap = taps.waiting(rest.pointer);
        if (m.name !== 'rest' || !rest.enabled || !tap || tap.id !== rest.id || !draw.page
            || tap.screen !== screen.id + '/' + screen.moment || !secondFinger.get(core)?.(draw, input)) return original;
        const hits = under(draw.page, tap), hit = hits[0];
        if (hits.length !== 1 || !hit?.enabled || hit.id !== rest.id
            || !h.cards.some((card, i) => hit.id === 'card:' + i && hit.name === 'card ' + card.item)) return original;
      } else if (taps.other(Number.NaN)) return original;
    }
    const rank = 'run.card.rank_new', badge = 'run.card.badge_new', word = words(badge);
    const equal = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
    if (!word.trim() || word !== words(rank) || !equal(safe, blockRect(lay, designBox(lay.family)))) return original;
    // Keep unlit rows in deal order. Only edit a fresh, exact binding;
    // a neighbouring card or a previous frame cannot supply the badge.
    const copy = bound(screen.id, file, state, facts, true, room.sibling, view, flashing, 'presenter', false);
    const rows = copy.elements.filter(e => e.role === 'row' && e.name.startsWith('card '));
    if (rows.length !== h.cards.length || !equal(copy, original)) return original;
    const page = make(original), drop = new Set<number>();
    let chosenInk = -1;
    for (const [i, row] of rows.entries()) {
      const card = h.cards[i], kids = row.children ?? [];
      if (!card?.isNew || !card.item || card.item === state.meta.start.loan || row.hidden || row.clip || row.pin
          || !row.box || !((row.opacity ?? 1) > 0)) continue;
      const ranks = kids.filter(e => e.name.endsWith(' rank words')), tags = kids.filter(e => e.text_key === badge);
      const label = ranks[0], tag = tags[0];
      if (ranks.length !== 1 || tags.length !== 1 || !label || !tag || label.text_key !== rank || label.part
          || !tag.name.startsWith('badge ') || !tag.part) continue;
      const [left, top, w, hgt] = row.box;
      const printed = (cell: typeof label) => {
        if (!cell || cell.hidden || cell.pin || cell.clip || cell.icon || cell.children || cell.control
            || cell.text !== undefined || !cell.box) return -1;
        const [x, y, width, height] = cell.box, span = wordWidth(cell, copy);
        if (!(span && span > 0 && width! >= span && height! > 0 && x! >= 0 && x! + width! <= w!
            && (cell === tag ? y! < 0 && y! + height! > 0 : y! > 0 && y! + height! <= hgt!))) return -1;
        const b = blockRect(lay, { x: left! + x!, y: top! + y!, width: width!, height: height! });
        if (!(b.x >= safe.x && b.y >= safe.y && b.x + b.width <= safe.x + safe.width
            && b.y + b.height <= safe.y + safe.height)) return -1;
        const hits = page.items.filter(t => t.kind === 'text' && t.text === word && equal(t.rect, b));
        const t = hits[0];
        if (hits.length !== 1 || t?.kind !== 'text' || t.icon || t.clip || t.fade || t.ends || t.turn
            || t.alpha !== (row.opacity ?? 1) || t.color.alpha !== 1 || !(t.sizePx > 0 && t.sizePx <= b.height)
            || (t.fit ?? 1) !== 1 || !equal(t.told ?? [word], [word])) return -1;
        const n = page.items.indexOf(t);
        return page.items.slice(n + 1).some(v => v.alpha > 0 && v.rect.x < b.x + b.width
          && b.x < v.rect.x + v.rect.width && v.rect.y < b.y + b.height && b.y < v.rect.y + v.rect.height
          && (v.kind === 'text' ? v.icon || v.color.alpha > 0 && v.text.trim()
            : v.piece || v.art || v.glow || v.wash || v.fill || v.stroke)) ? -1 : n;
      };
      const body = printed(label);
      if (body < 0) continue;
      const ink = printed(tag);
      if (ink < 0) continue;
      if (choosing && i === m.chosen) chosenInk = ink;
      label.hidden = true;
      drop.add(body);
    }
    if (!drop.size) return original;
    const after = make(copy);
    if (!equal(after.controls, page.controls) || !equal(after.items, page.items.filter((_, i) => !drop.has(i))))
      return original;
    if (!choosing || m.chosen === null) return copy;

    // 037:6,12. The pulse moves the frame but not its picture. Read the
    // source from this very row, the inset from the actual native HUD.
    const card = h.cards[m.chosen], row = rows[m.chosen], hud = topFileOf(lay, 125);
    if (!card?.isNew || card.kind !== 'weapon' || !card.item || card.rank !== 1 || !hud
        || !row?.box || row.hidden || row.clip || row.pin || row.name !== 'card ' + card.item
        || state.build.weapons.some(w => w.item === card.item)
        || copy.elements.some(e => / (in flight|slot lit|settled)$/.test(e.name))) return copy;
    const gear = copy.elements.filter(e => e.part === 'slot.hud');
    if (gear.length !== 12) return copy;
    const cue = arcadePickCue(m, state, lay, gear, row, hud);
    if (cue?.length !== 1) return copy;
    const moving = { ...copy, elements: [...copy.elements, ...cue] };
    const painted = make(moving), icon = painted.items.at(-1);
    if (!equal(painted.controls, after.controls) || !equal(painted.items.slice(0, -1), after.items)
        || !icon || icon.kind === 'text' || icon.alpha !== 1 || icon.clip || icon.art?.fit !== 'contain'
        || icon.art.darken || icon.art.address !== itemAddress(card.item)) return copy;

    // 037:4,6. The last picture alone can now cover the verified rim.
    // Count only removals before its word, never the plate underneath it.
    const ink = page.items[chosenInk];
    if (!ink || ink.kind !== 'text' || drop.has(chosenInk)) return moving;
    const a = ink.rect, b = icon.rect;
    if (a.x >= b.x + b.width || b.x >= a.x + a.width || a.y >= b.y + b.height || b.y >= a.y + a.height)
      return moving;
    const index = chosenInk - [...drop].filter(n => n < chosenInk).length;
    const last = painted.items.length - 1, step = m.step;
    if (index < 0 || index >= last || !equal(painted.items[index], ink) || painted.scrolls.length) return moving;
    secondInk.set(draw, (host, next) => {
      if (host !== moving || room.file !== file || core.layout() !== lay || core.state() !== state
          || core.ui() !== facts || state.run.overlay !== h || facts.handMoment !== m || m.step !== step
          || !idleFinger(draw, draw.command()) || !equal(next, painted)) return next;
      const word = next.items[index];
      if (!word || word.kind !== 'text' || word.clip || !equal(word, ink)) return next;
      // A depth owns [from,to); never extract a member. Keep each guest
      // and each range on the very same objects past the removed word.
      if (next.depths?.some(d => d.at <= index && d.to > index)) return next;
      const depths = next.depths?.map(d => d.at <= index ? d :
        { ...d, at: d.at - 1, from: d.from - 1, to: d.to - 1 });
      const items = next.items.slice();
      items.splice(index, 1);
      items.push(word);
      return { ...next, items, ...(depths ? { depths } : {}) };
    });
    return moving;
  } catch { return original; }
}
