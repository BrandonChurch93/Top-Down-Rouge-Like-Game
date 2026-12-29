// Private phone caller. The app owns keying, pictures, submission and input.
// null continues its unchanged ordinary path; wait leaves the old picture stale.
import type { Core } from './core';
import { spentTranseptEntrance, type HandFrame } from './hand-submit';
import type { CisternPress } from './hand-cistern';
import type { TabletLift } from './hand-terrace';
import type { TransitDraw, TransitPage } from '../ui/binders/g2/hand-transit';
import type { Composed } from '../ui/compose';
import type { LayoutFile } from '../ui/layouts';
import { HAND_STANDARD } from '../ui/flow';
import { clerestory } from '../ui/lay-clerestory';
import { captureTranseptKeys, fittedTransept, foundRefill, nativeFirst, targetTransept, transept, transeptWindow } from '../ui/lay-transept';
import { referenceEarn } from '../ui/transept-reference';
import { capCode, ownKeys } from './inputs/keyboard';
import { nave } from '../ui/lay-nave';
import { nave125 } from '../ui/lay-nave125';
import { handCards } from '../ui/binders/hand-parts';
import { uprightLarge, uprightLargeWindow } from '../ui/lay-upright-large';

type Hit = Composed['controls'][number];
type Live = {
  page: Composed | null; frame: HandFrame | null; stale: boolean; onHand: boolean;
  key: string; mixed: boolean; fingerLast: boolean; lastDevice: string;
  ride?: object | null;
  steer?: number | null;
  aim?: number | null;
  // The live loop knows about other hardware and interruptions beyond the touch gate.
  keyboard?: { surface: object | null; losses: number; blocked(): boolean; retire(): void };
  rest: (CisternPress['rest'] & { allow?: TabletLift }) | null; taps: CisternPress['taps'];
};
type Request = Pick<TransitDraw, 'room' | 'state' | 'facts' | 'view' | 'flashing'> & {
  ready: boolean; original: LayoutFile; ordinary: LayoutFile;
  dress(file: LayoutFile): LayoutFile | null;
  keyOf(file: LayoutFile): string;
  composePage(file: LayoutFile): Composed;
  lackingKey: string | null;
  kitHolds(page: Composed, key: string): boolean;
};
type Offer = { kind: 'wait' | 'reuse' } |
  { kind: 'install'; laid: LayoutFile; key: string; next: Composed; receipt: HandFrame | null };
const targets = (p: Composed) => JSON.stringify(p.controls.map(t => [t.id, t.enabled, t.unseen, t.hit, t.drawn]));
const single = (s: Live) => s.lastDevice === 'pointer' && s.fingerLast && !s.mixed;

// Either remaining stick can keep the landing map stable. Neither
// contact can choose a card; only a fresh tap may own a press.
export function ridingHand(steer: number | null, aim: number | null, allowRide: boolean, mixed: boolean) {
  return { steer, aim, mixed: mixed && !(allowRide && (steer !== null || aim !== null)) };
}

export function clerestoryRoute(core: Core, read: () => Live) {
  let owner: object | null = null, layout: object | null = null;
  let previous: TransitPage | null = null, opening: Composed | null = null;
  let paintedOpening: { riding: boolean; current(s: Live, file?: LayoutFile): boolean } | null = null;
  let field: ((s: Live) => boolean) | null = null;
  let second: ReturnType<typeof spentTranseptEntrance> = null;
  let ordinary = false;
  let visible: { current: () => boolean; key: string; source: LayoutFile; inkOnly?: true } | null = null;
  let grant: { allow: TabletLift; pointer: number; id: string; retired?: boolean } | null = null;
  const hold = 'run.card.tool_hold';
  let holdLift: TransitPage | null = null, holdStep: Composed | null = null;
  let toolBase: LayoutFile | null = null;
  function transeptDeal() {
    const h = core.state()?.run.overlay;
    if (h?.kind !== 'hand' || (h.op !== 1 && !foundRefill(core)) || !transeptWindow(core)) return false;
    // The 100% second deal already has its own bound carrier.
    return h.handNo === 1 || (h.handNo === 2 && core.store.textSizePct() !== 100);
  }
  const reroll = 'run.card.tool_reroll';
  // Only an untaught, already installed ordinary H2 can supply the old deal.
  let missed: { source: LayoutFile; before: readonly object[]; page: Composed | null } | null = null;
  let replacement: readonly object[] | null = null;
  function largeDeal() {
    const h = core.state()?.run.overlay;
    return h?.kind === 'hand' && (h.handNo === 1 || h.handNo === 2)
      && (h.op === 1 || (h.handNo === 2 && h.op === 2 && h === owner && layout === core.layout() && !!missed?.page))
      && uprightLargeWindow(core);
  }
  const fitted = new WeakSet<Composed>();
  const waitingForLift = new WeakSet<Composed>();
  // Evidence for paint only. A new landing cannot adopt an old entrance.
  const riders = new WeakMap<Composed, object>();
  function ridingRest(page: Composed | null, contact: object) {
    return !!page && opening === page && riders.get(page) === contact && !ordinary && !previous
      && core.ui().handMoment?.name === 'rest' && nativeFirst(core);
  }
  // The last rise can still be installed at unlock. Cancellation needs a
  // submitted inert rest, checked while the steering contact still owns it.
  function paintedRide(page: Composed | null, contact: object) {
    return ridingRest(page, contact) && !!paintedOpening?.riding && paintedOpening.current(read());
  }
  // A submitted touch picture may supply geometry, never its grant or credit.
  // After the first lookup, even an unpainted install replaces the old page.
  const keyPages = new WeakSet<Composed>();
  let bridge: {
    draw: NonNullable<ReturnType<typeof captureTranseptKeys>>;
    source: LayoutFile; key: string; intact(): boolean;
    origin: Live['keyboard']; taps: Live['taps']; step: number | null; chosen: number | null;
    active: boolean;
  } | null = null;
  function interruptKeys() {
    const prior = bridge;
    bridge = null;
    if (prior?.active) prior.origin?.retire();
  }
  function keyPicture(p: Composed) { return keyPages.has(p); }
  function keyboard(s: Live) {
    return s.lastDevice === 'keys' && s.mixed && s.fingerLast && s.onHand && !s.stale && !s.rest
      && !s.taps.other(Number.NaN) && !s.keyboard?.blocked() && core.ui().lesson?.device === 'keys';
  }
  function matches(now: Live) {
    return !!previous && now.page === previous.page && now.frame === previous.frame;
  }
  function live() { return !visible?.inkOnly && displayed(); }
  function displayed() {
    const s = read();
    return !s.stale && single(s) && matches(s) && !!visible?.current();
  }
  // Called on the actual landing, before handRest. No reconstructions from
  // detail. A later release must still see that deal and the same hit map.
  function down(event: Pick<PointerEvent, 'pointerType' | 'pointerId' | 'isPrimary'>, point: { x: number; y: number }) {
    const s = read();
    const initial = s.page && fitted.has(s.page) ? s.page : null;
    const hits = initial?.controls.filter(t => !t.unseen && point.x >= t.hit.x && point.y >= t.hit.y
      && point.x < t.hit.x + t.hit.width && point.y < t.hit.y + t.hit.height) ?? [];
    const target = hits.find(t => t.id.startsWith('card:') || t.id.startsWith('run.card.tool_'));
    const clear = () => !read().rest && live() && !s.taps.other(event.pointerId) && !s.taps.waits(event.pointerId);
    if (s.steer === event.pointerId || s.aim === event.pointerId) return null;
    const rider = s.steer ?? s.aim;
    if (target && (hits.length !== 1 || (!event.isPrimary && rider == null) || event.pointerType !== 'touch'
        || (!target.enabled && !(replacement && target.id === reroll && largeDeal())) || !clear())) return null;
    let checked = false;
    return (hit: Hit | null): TabletLift | null | undefined => {
      if (checked) return null;
      checked = true;
      const now = read();
      if (!target) return now.page && fitted.has(now.page) && hit &&
        (hit.id.startsWith('card:') || hit.id.startsWith('run.card.tool_')) ? null : undefined;
      if (!hit || hit !== target || now.page !== initial || now.frame !== s.frame || !initial || !clear()) return null;
      return permit(event.pointerId, hit, initial, rider);
    };
  }
  function permit(pointer: number, hit: Hit, page: Composed, rider: Live['steer']) {
    const hand = owner, lay = layout, map = targets(page);
    const allow: TabletLift = (e, t) => {
      const now = read();
      const valid = grant?.allow === allow && !grant.retired && hand === owner && lay === layout && core.layout() === lay
        && e.pointerId === pointer && e.pointerType === 'touch' && (now.steer ?? now.aim) === rider
        && (e.isPrimary || rider != null) && live()
        && !!now.page && now.page.controls.includes(t) && targets(now.page) === map && t.id === hit.id;
      // Only an accepted lift on the submitted touch deal can start this detour.
      holdLift = valid && !now.rest && ((hit.id === hold && core.store.textSizePct() === 150 && referenceEarn(core))
        || (toolBase && (hit.id === hold || hit.id === 'run.card.tool_banish'))) ? previous : null;
      return valid;
    };
    grant = { allow, pointer, id: hit.id };
    return allow;
  }
  // Require a new visible submission. No rebind, permit or saved hit.
  function retireCardPaint(event: Parameters<typeof down>[0] & Partial<Pick<PointerEvent, 'type' | 'button' | 'buttons'>>,
    point: Parameters<typeof down>[1], repeat = false): boolean {
    if (event.pointerType !== 'pen' || event.type !== 'pointerdown' || event.isPrimary !== true
        || event.button !== 0 || event.buttons !== 1 || !Number.isSafeInteger(event.pointerId)
        || event.pointerId <= 0 || ordinary || grant || !previous || !visible
        || repeat !== !!visible.inkOnly || !transeptDeal() || core.store.textSizePct() !== 100) return false;
    const s = read(), lay = core.layout(), hand = core.state()?.run.overlay, ui = core.ui();
    if (layout !== lay || hand !== owner || hand?.kind !== 'hand' || hand.handNo !== 1
        || !((core.state()?.run.gateTick ?? -1) >= hand.inputFrom)
        || ui.handMoment?.name !== 'rest' || ui.handDetail || ui.handFocus || ui.handMode !== 'pick'
        || s.fingerLast !== true || s.mixed !== false || s.lastDevice !== 'pointer'
        || !s.onHand || !s.page || !s.frame || !fitted.has(s.page) || !matches(s) || s.rest
        || s.taps.other(event.pointerId) || s.taps.waits(event.pointerId) || !displayed()
        || typeof s.key !== 'string' || !s.key.length || s.key !== visible.key
        || !previous.owns?.(previous, core, visible.source, lay.widthPx)
        || !(point.x >= 0 && point.y >= 0 && point.x < lay.widthPx && point.y < lay.heightPx)) return false;
    // This check neither dispatches a hit nor saves one for the lift.
    // Count even disabled/obscured controls when ruling out ambiguity.
    const inside = (b: Hit['hit']) => point.x >= b.x && point.y >= b.y
      && point.x < b.x + b.width && point.y < b.y + b.height;
    const hits = s.page.controls.filter(t => inside(t.hit) || inside(t.drawn));
    const row = hits[0];
    if (hits.length !== 1 || !row || !row.enabled || row.unseen || !inside(row.hit)
        || JSON.stringify(row.hit) !== JSON.stringify(row.drawn)
        || s.page.controls.filter(t => t.id === row.id).length !== 1
        || !hand.cards.some((card, i) => card.item && row.id === 'card:' + i && row.name === 'card ' + card.item))
      return false;
    // Idempotent until submission. A touch cannot use this proof.
    visible.inkOnly = true;
    return true;
  }
  // A rejected pen on this fitted deal is not a request for ordinary
  // geometry. Only a fresh submission can restore visibility.
  function discardPenPaint() {
    const s = read();
    if (!transeptDeal() || core.store.textSizePct() !== 100 || ordinary
        || core.state()?.run.overlay !== owner || core.layout() !== layout
        || !s.onHand || s.stale || s.rest || !single(s) || !matches(s)) return false;
    visible = null; grant = null;
    return true;
  }
  function plan(r: Request): Offer | null {
    const s = read(), lay = core.layout(), hand = r.state?.run.overlay;
    const source = r.room.file;
    const refill = r.state === core.state() && foundRefill(core);
    if (hand?.kind !== 'hand' || (hand.op !== 1 && !refill && !(r.state === core.state() && largeDeal()))) { interruptKeys(); return null; }
    const first = hand.handNo === 1, pct = core.store.textSizePct();
    const landscape = r.state === core.state() && transeptDeal();
    const large = r.state === core.state() && largeDeal();
    if (!landscape && !large && (lay.family !== 'upright_phone' || (!first && hand.handNo !== 2)
        || ![100, 125].includes(pct))) { interruptKeys(); return null; }
    if (owner !== hand || layout !== lay) {
      interruptKeys();
      owner = hand; layout = lay; previous = null; visible = null; grant = null;
      opening = null; second = null; ordinary = false; missed = null; replacement = null;
      paintedOpening = null;
      holdLift = null; holdStep = null; toolBase = null;
    }
    if (refill && landscape && r.ready && single(s) && r.facts.handMoment?.name === 'rest'
        && hand.banishAsk === null && r.state && r.state.run.gateTick >= hand.inputFrom) {
      // The redraw is a new hand map. Never transfer the old grant or
      // lesson receipt. handPointer requires a fresh paint before a tap.
      const file = transept(r.original, { core, state: r.state, room: r.room, facts: r.facts,
        view: r.view, flashing: r.flashing, contact: null }).laid;
      const laid = file !== r.original && r.dress(file);
      if (!laid) return null;
      const key = r.keyOf(laid);
      if (s.onHand && !s.stale && s.key === key) return { kind: 'reuse' };
      const next = r.composePage(laid);
      if (!r.kitHolds(next, key)) return { kind: 'wait' };
      return { kind: 'install', key, laid, next, receipt: null };
    }
    if (refill) return null;
    const redraw = hand.op === 2;
    if (redraw) {
      const m = r.facts.handMoment;
      const clean = missed && source === missed.source && r.facts === core.ui() && r.ready && single(s)
        && s.onHand && !s.stale && r.state?.charges.reroll === 0 && !r.state.build.banished.length;
      if (!replacement) {
        const before = missed?.before;
        if (!clean || !ordinary || previous || opening || grant || s.rest || s.frame || s.taps.other(Number.NaN)
            || !r.state || r.state.run.gateTick >= hand.inputFrom
            || !s.page || s.page !== missed?.page || m?.name !== 'swap' || m.by !== 'reroll'
            || !before || before.length !== m.before?.length || !before.every((v, i) => v === m.before![i])
            || !hand.cards.some((v, i) => v !== before[i])) {
          missed = null;
          return null;
        }
        replacement = hand.cards.slice();
        ordinary = false;
        return null; // Only installed() can establish the gated swap picture.
      }
      if (!clean || replacement.length !== hand.cards.length || !replacement.every((v, i) => v === hand.cards[i])
          || (!previous && (!opening || s.page !== opening || (m?.name !== 'rest' && !(m?.name === 'swap' && m.by === 'reroll')))))
        ordinary = true;
    }
    // An entrance is not an interactive deal. Remember the exact picture
    // it replaced; never treat a pre-existing, unknown hand as an entrance.
    // The targeting page is not an entrance or a source of credit. Retain
    // previous for fittedTransept's ownership and exact hit-map checks only.
    const mode = r.facts.handMode;
    if (first && landscape && pct === 100 && previous && toolBase && (mode === 'hold' || mode === 'banish')
        && (holdLift === previous || (holdStep && s.page === holdStep)) && !ordinary && single(s)
        && r.ready && !s.stale && !r.facts.handDetail && r.facts.handMoment?.name === 'rest'
        && r.facts === core.ui() && !hand.banishAsk && core.screen().moment === 'hand_pick_' + mode) {
      const target = targetTransept(toolBase, mode);
      const laid = target && r.dress(target);
      if (!laid) return null;
      const key = r.keyOf(laid);
      if (holdStep && s.page === holdStep && s.key === key) return { kind: 'reuse' };
      const next = r.composePage(laid);
      if (!r.kitHolds(next, key)) return { kind: 'wait' };
      return { kind: 'install', key, laid, next, receipt: null };
    }
    const cancelled = first && landscape && previous && holdStep && s.page === holdStep
      && s.onHand && !s.stale && !s.frame && !s.rest && !grant && !s.taps.other(Number.NaN)
      && !r.facts.handDetail && r.facts === core.ui() && mode === 'pick'
      && ((pct === 150 && referenceEarn(core)) || (pct === 100 && toolBase));
    const known = !s.onHand || !s.page || matches(s) || opening === s.page || cancelled;
    if (!known) ordinary = true;
    const settled = r.facts.handMoment?.name === 'rest' && !!r.state && r.state.run.gateTick >= hand.inputFrom;
    const spent = landscape && !first && pct === 125;
    if (spent && !settled && r.facts.handMoment?.name === 'entrance') {
      const clean = r.ready && single(s) && !s.stale && !s.rest && !ordinary && r.facts === core.ui()
        && !s.taps.other(Number.NaN);
      // At equality an installed opening may keep its original offer, never
      // start one. Only the fitted rest can still grant the next press.
      if (!clean) second = null;
      else if (r.state && r.state.run.gateTick < hand.inputFrom) second = spentTranseptEntrance(core, source);
      else if (!opening || !s.onHand || s.page !== opening || previous || !second?.atGate(source)) second = null;
    }
    function wait(): Offer {
      grant = null; visible = null;
      return { kind: 'wait' };
    }
    const held = !!s.rest || !!r.facts.handDetail;
    const fallbackHand = hand;
    function fallback() {
      if (held && previous && matches(s)) return wait();
      if (large && !first && !redraw && settled && !ordinary && !previous && !opening && !s.onHand
          && !s.frame && !s.stale && !held && !grant && r.ready && single(s) && !s.taps.other(Number.NaN)
          && r.facts === core.ui() && r.state?.charges.reroll === 1)
        missed = { source, before: fallbackHand.cards.slice(), page: null };
      if (settled) ordinary = true;
      previous = null; visible = null; grant = null;
      return null;
    }
    const draw = { core, state: r.state, room: r.room, facts: r.facts,
      view: r.view, flashing: r.flashing, contact: null };
    const unit = first && landscape && pct === 100 && !nativeFirst(core);
    // Only the installed battlefield may start a native opening. An ordinary
    // entrance keeps its existing route to rest, never a mid-rise conversion.
    const continuing = !!opening && fitted.has(opening);
    const native = first && landscape && !previous && nativeFirst(core)
      && (continuing || (!opening && !s.onHand && field?.(s) === true));
    // Keep the same steering contact in the opening lane until its clean
    // lift. A lifted contact can vouch for the last paint but cannot relax
    // single() on the first interactive rest.
    const rising = (unit || native) && r.facts.handMoment?.name === 'entrance';
    // Two ride thumbs have no single-pointer receipt. They can keep an
    // inert opening on screen, but can never authorize an interactive deal.
    const ridePreview = unit && !previous && s.mixed && (rising || (continuing && settled));
    const riding = (ridePreview && settled) || (native && continuing && settled && s.mixed && !!s.ride && ridingRest(s.page, s.ride));
    const passive = rising || riding;
    const rider = native && passive && s.page && (continuing || s.mixed) ? riders.get(s.page) : undefined;
    const paintOwner = (now: Live) => rider
      ? now.lastDevice === 'pointer' && now.fingerLast && now.ride === rider
      : ridePreview ? now.lastDevice === 'pointer' && now.fingerLast : single(now);
    const repeat = passive && opening && s.page === opening && s.onHand && fitted.has(opening)
      && s.frame?.current(source, opening);
    if ((unit || native || continuing) && !previous) {
      // An ordinary or merely installed page cannot start a fitted deal at
      // equality. A second lookup of this same pose can reuse its own seal.
      if (ordinary || !r.ready || !paintOwner(s) || s.stale || held || grant || s.taps.other(Number.NaN)
          || r.facts !== core.ui() || !r.state || (!passive && !settled)) return fallback();
      if (!repeat && (s.onHand || opening || s.frame || !passive || r.state.run.gateTick >= hand.inputFrom)) {
        if (!opening || !s.onHand || opening !== s.page || !paintedOpening?.current(s, source)) return fallback();
      }
    }
    const pass = bridge;
    if (pass && (pass.active || s.lastDevice === 'keys')) {
      function depart() { interruptKeys(); return fallback(); }
      const m = r.facts.handMoment;
      if (!first || !landscape || pct !== 100 || !r.ready || ordinary || !keyboard(s) || held || grant
          || !matches(s) || !s.page || s.key !== pass.key || source !== pass.source || !pass.intact()
          || s.taps !== pass.taps || s.keyboard?.surface !== pass.origin?.surface
          || s.keyboard?.losses !== pass.origin?.losses || r.facts !== core.ui() || !m) return depart();
      if (m.name === 'choice') {
        if (!pass.active || m.by !== 'pick' || m.chosen == null || !m.before || m.step == null
            || m.steps == null || m.step < 0 || m.step >= m.steps || (pass.step !== null
              && (m.step < pass.step || m.chosen !== pass.chosen))) return depart();
      } else if (!settled || pass.step !== null) return depart();
      const file = pass.draw(r.original, draw);
      if (!file || file === r.original || file === r.ordinary) return depart();
      const laid = r.dress(file);
      if (!laid || laid === r.original || laid === r.ordinary) return depart();
      const key = r.keyOf(laid);
      if (pass.active && key === s.key && s.frame?.current(source, s.page)) return { kind: 'reuse' };
      if (r.lackingKey === key) { interruptKeys(); return wait(); }
      const next = r.composePage(laid);
      if (!r.kitHolds(next, key)) { interruptKeys(); return wait(); }
      const active = next.controls.filter(t => t.enabled && !t.unseen);
      if (settled ? active.length !== 7 || s.page.controls.filter(t => t.enabled && !t.unseen).length !== 7
        || !active.every(t => JSON.stringify(t.hit) === JSON.stringify(t.drawn)
          && s.page!.controls.some(u => u.id === t.id && u.name === t.name && u.enabled && !u.unseen))
        || new Set(active.map(t => t.id)).size !== active.length : active.length !== 0) return depart();
      const saved = JSON.stringify(next);
      const stamp = () => JSON.stringify([source, hand.cards, r.facts.handMoment, r.facts.handFocus,
        r.facts.handDetail, r.facts.lessonsSeen, core.bindings(), core.screen(), core.saveStands()]);
      const epoch = stamp();
      // No prepareHand, lesson seal, pointer proof or saved lift on this frame.
      const receipt: HandFrame = {
        current(file, page) {
          const now = read();
          return bridge === pass && file === source && page === next && now.page === next
            && now.frame === receipt && now.key === key && keyboard(now) && now.taps === pass.taps
            && now.keyboard?.surface === pass.origin?.surface && now.keyboard?.losses === pass.origin?.losses
            && core.layout() === lay && core.state() === r.state && r.state?.run.overlay === hand
            && core.ui() === r.facts && epoch === stamp() && saved === JSON.stringify(next);
        },
        submit(page, surface) {
          const valid = () => receipt.current(source, page) && surface.visible();
          let ok = false;
          try {
            const began = valid();
            const drawn = surface.render(page);
            ok = began && drawn === next && valid();
          } finally {
            if (!ok && bridge === pass && read().frame === receipt) interruptKeys();
          }
        },
      };
      pass.active = true;
      pass.key = key;
      pass.intact = () => saved === JSON.stringify(next);
      pass.step = m.step;
      pass.chosen = m.chosen;
      visible = null; grant = null;
      previous = { page: next, frame: receipt };
      fitted.add(next); keyPages.add(next);
      return { kind: 'install', key, laid, next, receipt };
    }
    // A saved H1 starts at rest. Its first renewed boundary can lack an
    // entrance picture. Admit only a clean first bind, never an old hand page.
    const recovered = first && landscape && pct === 125 && settled && !previous && !opening
      && !s.onHand && !s.frame && !s.stale && !held && !grant && !s.taps.other(Number.NaN)
      && r.facts === core.ui() && core.restoredFirstGate?.() === true;
    if ((!settled && !passive) || !r.ready || !paintOwner(s) || ordinary || (previous && (!matches(s) || passive) && !cancelled)
        || ((first || large || landscape) && !previous && !passive && !recovered && (!opening || !s.onHand || s.page !== opening || s.stale))
        || (s.rest && (!grant || s.rest.allow !== grant.allow || s.rest.pointer !== grant.pointer
          || s.rest.id !== grant.id))) return fallback();
    // game clears rest just before releaseHand's live hit refresh. Keep
    // the permit bound to that landing, never mint one during a refresh.
    const contact = s.rest ? { rest: s.rest, taps: s.taps, page: s.page, frame: s.frame } : null;
    const fit = large ? (file: LayoutFile, d: TransitDraw) =>
      uprightLarge(file, d, redraw, redraw && grant?.id === reroll && !grant.retired)
      : landscape ? fittedTransept : !first ? clerestory : pct === 125 ? nave125 : nave;
    const offer = passive ? null : fit(r.original, { ...draw, previous, contact });
    const candidate = passive ? transept(r.original, draw).laid : offer?.laid;
    if ((!passive && !offer?.standing) || !candidate || candidate === r.original || candidate === r.ordinary) return fallback();
    if (riding) {
      // The native rest builder owns these new rows. Like the last rise,
      // make them inert before keying, composing and sealing. Never reuse
      // this picture for live hits or submit it for lesson credit.
      const cards = handCards(candidate.elements), tools = candidate.elements.filter(e => e.kind === 'tool');
      if (cards.length !== 3 || tools.length !== 4) return fallback();
      for (const e of [...cards, ...tools]) e.state = 'dimmed';
    }
    const laid = r.dress(candidate);
    if (!laid || laid === r.ordinary || laid === r.original) return fallback();
    const key = r.keyOf(laid);
    const seal = spent ? second?.(source, laid) : core.prepareHand(source, laid);
    if (!seal) return fallback();
    if (repeat) return key === s.key ? { kind: 'reuse' } : fallback();
    if (matches(s) && key === s.key && s.frame?.current(source, s.page)) return { kind: 'reuse' };
    if (r.lackingKey === key) return wait();
    const next = r.composePage(laid);
    if (!r.kitHolds(next, key)) return wait();
    const raw = seal(next);
    if (!raw) return fallback();
    const saved = JSON.stringify(next);
    const cards = passive ? hand.cards.slice() : [];
    const lesson = r.facts.lesson, gate = hand.inputFrom, tick = r.state?.run.gateTick;
    const stamp = () => JSON.stringify([source, hand.cards, lesson, r.facts.lessonsSeen, lay]);
    const epoch = passive ? stamp() : '';
    const sameSurface = (now: Live) => now.keyboard?.surface === s.keyboard?.surface
      && now.keyboard?.losses === s.keyboard?.losses && now.taps === s.taps;
    const sameOpening = (now: Live, file: LayoutFile): boolean => opening === next && file === source
      && now.frame === receipt && now.page === next && now.key === key && now.onHand && now.taps === s.taps
      && paintOwner(now) && !now.stale && !now.rest && !now.taps.other(Number.NaN) && !ordinary
      && core.state() === r.state && !!r.state && r.state.run.overlay === hand && core.layout() === lay
      && r.facts === core.ui() && lesson === r.facts.lesson && hand.inputFrom === gate
      && tick !== undefined && tick <= r.state.run.gateTick && cards.every((v, i) => v === hand.cards[i])
      && epoch === stamp() && saved === JSON.stringify(next) && transeptDeal()
      && (!native || (sameSurface(now) && nativeFirst(core)));
    let recorded = false;
    const receipt: HandFrame = {
      current: (file, page) => raw.current(file, page) && saved === JSON.stringify(page)
        && (!native || !passive || sameSurface(read()))
        && (!spent || ((!recorded || previous?.frame === receipt) && !ordinary && transeptDeal()
          && single(read()) && !read().stale)),
      submit(page, surface) {
        const current = () => {
          const now = read();
          return now.frame === receipt && now.page === next && !now.stale && page === next
            && receipt.current(source, page) && surface.visible();
        };
        const active = read().frame === receipt, entering = grant;
        if (active) { visible = null; paintedOpening = null; interruptKeys(); }
        let accepted = false;
        try {
          const present = () => current() && (!passive || sameOpening(read(), source));
          const painted = () => ({ riding, current: (now: Live, file = source) => sameOpening(now, file) && surface.visible() });
          // Prove the native pose on both sides of render without submitting
          // its lesson. The first touchable page owns its own credit and hits.
          if ((native || ridePreview) && passive) {
            const live = active && present();
            const picture = surface.render(page);
            if (live && picture === next && present() && grant === entering)
              paintedOpening = painted();
            return;
          }
          let valid = active && present(), drawn = false, confirmed = false;
          raw.submit(page, {
            visible() {
              valid = valid && present();
              confirmed = drawn && valid;
              return valid;
            },
            render(p) {
              const picture = surface.render(p);
              drawn = p === next && picture === next;
              return picture;
            },
          });
          if (confirmed && present() && grant === entering) {
            if (passive) {
              paintedOpening = painted();
              return;
            }
            visible = { current, key, source };
            accepted = true;
            const now = read();
            if (first && landscape && pct === 100 && !entering && !held && single(now) && !now.rest
                && !now.taps.other(Number.NaN) && previous && matches(now) && now.key === key
                && previous.owns?.(previous, core, source, lay.widthPx)) {
              const bind = captureTranseptKeys(draw, previous, { ownKeys, capCode });
              if (bind) bridge = { draw: bind, source, key, origin: now.keyboard, taps: now.taps,
                active: false, step: null, chosen: null,
                intact: () => surface.visible() && saved === JSON.stringify(next) };
            }
          }
        } finally {
          // A later good picture may admit a new down, never revive this one.
          if (active && !accepted && grant === entering) {
            // Keep only the captured geometry until lift, never the tap.
            if ((landscape || large) && grant && read().rest?.allow === grant.allow) grant.retired = true;
            else grant = null;
          }
        }
      },
    };
    if (passive) {
      if (next.controls.some(t => t.enabled && !t.unseen) || !receipt.current(source, next)) return fallback();
      if (rider) riders.set(next, rider);
      if (ridePreview && riding) waitingForLift.add(next);
      fitted.add(next);
      paintedOpening = null;
      return { kind: 'install', key, laid, next, receipt };
    }
    const standing = offer?.standing?.(next, receipt);
    if (!standing) return fallback();
    interruptKeys();
    previous = standing; visible = null; fitted.add(next);
    toolBase = first && landscape && pct === 100 && !r.facts.handDetail ? candidate : null;
    recorded = true;
    return { kind: 'install', key, laid, next, receipt };
  }
  // Only installed, unpressable entrance pictures qualify. Cached pictures
  // keep the provenance of the original install, never that of a rebind.
  function installed(page: Composed) {
    if (previous?.page !== page) interruptKeys();
    const state = core.state(), hand = state?.run.overlay;
    field = null;
    if (state && core.screen().id === 'hud' && core.layout().family === 'sideways_phone'
        && core.layout().pxPerUnit === 3 && core.store.textSizePct() === 100
        && page.controls.some(t => t.id === 'pause' && t.enabled && !t.unseen)) {
      const lay = core.layout(), win = core.window(), origin = read();
      if (origin.ride && origin.mixed) riders.set(page, origin.ride);
      field = now => now.page === page && !now.frame && core.state() === state && core.layout() === lay
        && core.window() === win && now.taps === origin.taps && now.keyboard?.surface === origin.keyboard?.surface
        && now.keyboard?.losses === origin.keyboard?.losses;
    }
    if (holdLift || holdStep) {
      const s = read(), ui = core.ui();
      const targeting = previous && (holdLift === previous || holdStep) && !ordinary
        && hand?.kind === 'hand' && hand === owner && hand.handNo === 1 && hand.op === 1
        && layout === core.layout() && core.screen().id === HAND_STANDARD.id
        && ((core.store.textSizePct() === 150 && ui.handMode === 'hold')
          || (toolBase && core.store.textSizePct() === 100 && (ui.handMode === 'hold' || ui.handMode === 'banish')))
        && ui.handMoment?.name === 'rest' && !ui.controllerLost
        && s.page === page && !s.frame && !s.stale && single(s) && !fitted.has(page)
        && page.controls.some(t => t.id === 'run.card.tool_' + ui.handMode && t.enabled && !t.unseen);
      holdLift = null;
      holdStep = targeting ? page : null;
      if (targeting) { visible = null; grant = null; }
    }
    if (missed && hand === owner && hand?.kind === 'hand' && hand.op === 1 && ordinary) {
      const now = read();
      if (now.page === page && !now.frame && core.layout() === layout && core.ui().handMoment?.name === 'rest'
          && !fitted.has(page) && page.controls.some(t => t.id === reroll && t.enabled && !t.unseen))
        missed.page = page;
      else missed = null;
    }
    if (state && hand?.kind === 'hand' && hand === owner && core.layout() === layout && !ordinary
        && (core.ui().handMoment?.name !== 'rest' || state.run.gateTick < hand.inputFrom || riders.has(page) || waitingForLift.has(page))
        && core.screen().id === HAND_STANDARD.id
        && (!fitted.has(page) || (hand.handNo === 1 && core.store.textSizePct() === 100
          && !previous && transeptDeal()))) opening = page;
  }
  return { plan, installed, down, transeptDeal, largeDeal, retireCardPaint, discardPenPaint, interruptKeys, keyPicture, ridingRest, paintedRide };
}
