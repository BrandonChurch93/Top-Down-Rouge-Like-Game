// Two synchronous decisions on either side of the device change and hit refresh.
// These are the app's own closures. Never cache the page at construction or at down.
import type { Core } from './core';
import type { clerestoryRoute } from './hand-clerestory-route';
import type { Composed } from '../ui/compose';
import type { HandSurface } from './hand-submit';
import { secondEntrance } from '../ui/second-window';

type Route = ReturnType<typeof clerestoryRoute>;
type Hit = Composed['controls'][number];

export function handPointer(core: Core, driven: boolean, HAND_SCREEN: string, upright: Route,
  refresh: () => void, controlsNow: () => Composed['controls'], barStands: () => boolean,
  BACK: string, live: { readonly taken: object | null; readonly composed: Composed | null;
    readonly stale: boolean; busy(pointer: number): boolean; steer?(): number | null }) {
  // A fitted install or the ordinary second phone entrance starts this
  // obligation. Even a replacement without a HandFrame needs a paint.
  let visit: ReturnType<typeof secondEntrance> = null;
  let opening: Composed | null = null;
  let owner: object | null = null, fitted = false;
  let page: Composed | null = null, layout: object | null = null, map = '';
  let visible: (() => boolean) | null = null, epoch = {}, rendering = false;
  let shown: Composed | null = null, requesting = false;
  const presses = new WeakMap<object, { turn: object; type: string }>();
  // Only the old surface check, never a press, point or hit. A new
  // install, submit attempt or interruption ends even this evidence.
  let penGlass: (() => boolean) | null = null;
  function forgetPen() { penGlass = null; }
  function retirePoint() { forgetPen(); epoch = {}; visible = null; shown = null; }
  function interrupt() { retirePoint(); upright.interruptKeys(); }
  function ordinaryRequested(): boolean { return requesting && active(); }
  function reusableOrdinary(): boolean {
    return !owner || core.screen().id !== HAND_SCREEN || (!fitted && current());
  }
  function active() {
    return !!owner && core.state()?.run.overlay === owner && core.screen().id === HAND_SCREEN;
  }
  function targets(p: Composed) {
    const hand = core.state()?.run.overlay;
    return JSON.stringify([core.screen().moment, core.store.textSizePct(), core.ui().handMode,
      hand?.kind === 'hand' && [hand.handNo, hand.op, hand.cards, hand.banishAsk],
      p.controls.map(t => [t.id, t.name, t.enabled, t.unseen, t.hit, t.drawn])]);
  }
  function installed(next: Composed, portrait: boolean) {
    forgetPen();
    const hand = core.state()?.run.overlay;
    if (owner && hand !== owner) {
      visit?.retire(); visit = null; opening = null;
      interrupt(); owner = null; page = null;
    }
    if (!owner && !driven && !portrait && hand?.kind === 'hand' && hand.handNo === 2) {
      visit = secondEntrance(core);
      if (visit) owner = hand;
    }
    opening = visit?.opening() ? next : null;
    if (visit && !opening && core.ui().handMoment?.name === 'rest' && hand?.kind === 'hand'
        && (core.state()?.run.gateTick ?? -1) >= hand.inputFrom && !visit.accepts(next)) {
      visit.retire(); visit = null;
      interrupt();
    }
    if (portrait && hand?.kind === 'hand') owner = hand;
    if (!owner) return;
    const key = targets(next);
    // A hover, decoration or another frame of identical interactive geometry
    // is not an interruption. A switch of mode always is, even over a tool.
    if (!active() || fitted !== portrait || layout !== core.layout() || key !== map) retirePoint();
    page = next; layout = core.layout(); map = key; fitted = portrait;
  }
  function current() {
    return active() && page !== null && live.composed === page && !live.stale
      && core.layout() === layout && targets(page) === map;
  }
  function present(p: Composed, surface: HandSurface, submit: (s: HandSurface) => void) {
    forgetPen();
    if (!owner) { submit(surface); return; }
    if (rendering) { interrupt(); submit(surface); return; }
    const previous = visible;
    visible = null;
    rendering = true;
    try {
      if (previous && !previous()) interrupt();
      const turn = epoch;
      const valid = () => p === page && current() && surface.visible();
      const began = valid();
      let renders = 0, correct = false;
      submit({ visible: () => surface.visible(), render(q) {
        renders++;
        const drawn = surface.render(q);
        correct = q === p && drawn === p;
        return drawn;
      } });
      if (began && correct && renders === 1 && valid() && epoch === turn) {
        shown = p; visible = () => surface.visible();
        if (p === opening) visit?.painted(() => epoch === turn && shown === p && p === page &&
          live.composed === p && !live.stale && !!visible?.());
      }
    } finally {
      rendering = false;
      if (!visible) interrupt();
    }
  }
  function painted() {
    if (!rendering && shown === page && current() && visible?.()) return true;
    interrupt();
    return false;
  }
  function hold(press: object, e: Pick<PointerEvent, 'pointerType'>) {
    if (active()) presses.set(press, { turn: epoch, type: e.pointerType });
  }
  function release(press: object, e: Pick<PointerEvent, 'pointerType'>, p: { x: number; y: number }, hit: Hit | null) {
    const began = presses.get(press);
    if (!began) return !active();
    if (began.turn !== epoch || began.type !== e.pointerType || !hit || rendering
      || !current() || !shown || !visible?.() || targets(shown) !== map) return false;
    // The mouse's own focus may decorate the row during the UP lookup.
    // Check the actual, last submitted controls too. A new install alone
    // can neither authorise a landing nor change the release target.
    if (shown !== page && (fitted || e.pointerType !== 'mouse')) return false;
    const displayed = [...shown.controls].reverse().find(t => !t.unseen && (t.enabled || !hit.enabled)
      && p.x >= t.hit.x && p.y >= t.hit.y && p.x < t.hit.x + t.hit.width && p.y < t.hit.y + t.hit.height);
    return displayed?.id === hit.id && displayed.name === hit.name && displayed.enabled === hit.enabled;
  }
  /**
   * The control under a point. `dimmed`: one that takes no press counts too, for the finger that rests on a
   * dimmed tool of the open hand (kit/addenda/037, rule 5: "A tool with no charge left and a tool that cannot
   * act keep today's dimmed states, their reason on demand").
   */
  function controlAt(p: { x: number; y: number }, dimmed = false): Composed['controls'][number] | null {
    refresh();
    const list = controlsNow();
    // The inner control wins where two lie over each other: the later in the layout.
    for (let i = list.length - 1; i >= 0; i--) {
      const c = list[i]!;
      if ((c.enabled || dimmed) && !c.unseen && p.x >= c.hit.x && p.y >= c.hit.y && p.x < c.hit.x + c.hit.width && p.y < c.hit.y + c.hit.height) return c;
    }
    return null;
  }
  /** True where the point lies on the way back the marked screen shows while its land is asked for (`layTaken`). */
  function waitBackAt(p: { x: number; y: number }): boolean {
    refresh();
    if (live.taken === null || !core.asking() || live.composed === null) return false;
    return live.composed.controls.some((c) => c.id === BACK && c.enabled && !c.unseen && p.x >= c.hit.x && p.y >= c.hit.y && p.x < c.hit.x + c.hit.width && p.y < c.hit.y + c.hit.height);
  }
  /** True where the control is a card of a hand that takes a press, by the core's own fact of the focus (`Core.handFocus`). */
  const onHandCard = (control: { id: string; name: string }): boolean => {
    core.handFocus(control);
    const on = core.ui().handFocus ?? null;
    // Focus may move during the guard. A press cannot wait across it.
    const run = core.state()?.run, hand = run?.overlay;
    return on !== null && 'card' in on && !!run && hand?.kind === 'hand' && run.gateTick >= hand.inputFrom;
  };
  function phoneDown(e: Parameters<Route['retireCardPaint']>[0], p: Parameters<Route['down']>[1]) {
    const repeat = penGlass;
    forgetPen();
    const guarded = active();
    const busy = guarded && live.busy(e.pointerId);
    if (repeat && (!guarded || !fitted || busy || e.pointerType !== 'pen')) upright.interruptKeys();
    if (busy) return null;
    // No point inherits a keyboard lookup. Consume the switch itself and
    // require a fresh ordinary paint before any subsequent landing.
    if (guarded && fitted && page && upright.keyPicture(page)) {
      interrupt();
      requesting = true;
      try { refresh(); } finally { requesting = false; }
      return null;
    }
    if (guarded && visit) {
      // Steering can own the primary touch throughout Level Up. Only a
      // different finger can choose, and the same stick must still be held.
      const steering = live.steer?.() ?? null;
      if (steering === e.pointerId || (!e.isPrimary && steering === null) || e.pointerType !== 'touch'
          || !painted() || opening || !shown || !visit.accepts(shown)) {
        if (e.pointerType !== 'touch' || !visit.current()) { visit.retire(); interrupt(); refresh(); }
        return null;
      }
      const landed = shown, turn = epoch, deal = visit;
      const target = landed.controls.find(t => !t.unseen && t.enabled &&
        p.x >= t.hit.x && p.x < t.hit.x + t.hit.width && p.y >= t.hit.y && p.y < t.hit.y + t.hit.height);
      if (!target) return null;
      // A lookup can itself rebind. Require the same painted press owner on
      // both sides. A read can repaint but never convert to an activation.
      const valid = () => visit === deal && epoch === turn && (live.steer?.() ?? null) === steering
        && painted() && !!shown && deal.accepts(shown);
      let checked = false;
      return (hit: Hit | null) => {
        if (checked || hit !== target || landed !== page || !valid()) return null;
        checked = true;
        deal.grant(hit.id, hit.name);
        return (up: typeof e, end: Hit) => valid() && !!shown?.controls.includes(end) && up.pointerId === e.pointerId &&
          up.pointerType === e.pointerType && up.isPrimary === e.isPrimary && end.id === target.id && end.name === target.name;
      };
    }
    if (guarded && fitted && e.pointerType !== 'touch' && e.pointerType !== 'mouse') {
      // Still consume the pen, invalidate the old paint and mint no press.
      // A primary pen over exactly one proved card may preserve only the
      // picture. Check both paint witnesses before retiring this epoch.
      if (!driven && e.pointerType === 'pen'
          && (repeat ? !rendering && current() && repeat() : painted())
          && upright.retireCardPaint(e, p, !!repeat)) {
        const surface = repeat ?? visible;
        // The key page was excluded above. Keep only the original inactive
        // display handoff; no point, press or painted authority survives.
        retirePoint();
        penGlass = surface;
        return null;
      }
      interrupt();
      // No point classification or retained proof, even after cancellation.
      if (!driven && e.pointerType === 'pen' && !rendering && current() && upright.discardPenPaint()) return null;
      // Other unsupported contacts still request ordinary on this deal.
      requesting = true;
      try { refresh(); } finally { requesting = false; }
      return null;
    }
    const gate = !driven && e.pointerType === 'touch' && core.screen().id === HAND_SCREEN
      && ((core.layout().family === 'upright_phone' && [100, 125].includes(core.store.textSizePct()))
        || upright.transeptDeal() || upright.largeDeal()) ? upright.down(e, p) : undefined;
    if (gate === null) return null;
    // Mouse must still refresh (and may install ordinary). That is not a
    // paint. Reject even a null finger hit or a previously blank landing.
    const ready = guarded && painted() && (!fitted || e.pointerType === 'touch');
    const started = epoch;
    return (hit: Hit | null) => {
      if ((guarded || active()) && (!ready || started !== epoch || !painted())) return null;
      return gate?.(hit);
    };
  }
  // null consumes the press, undefined continues dispatch, a rest waits for lift.
  function landing(phoneGate: Exclude<ReturnType<typeof phoneDown>, null>, under: Hit | null) {
    const phoneAllow = phoneGate?.(under);
    if (phoneAllow === null) return null;
    if (under !== null && !barStands() && core.handRest({ id: under.id, name: under.name })) return { under, phoneAllow };
    return undefined;
  }
  return { controlAt, waitBackAt, onHandCard, phoneDown, landing, active, installed, present, interrupt, hold, release,
    ordinaryRequested, reusableOrdinary, forgetPen };
}
