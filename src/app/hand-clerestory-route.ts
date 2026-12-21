// Private upright caller. The app owns keying, pictures, submission and input.
// null continues its unchanged ordinary path; wait leaves the old picture stale.
import type { Core } from './core';
import type { HandFrame } from './hand-submit';
import type { CisternPress } from './hand-cistern';
import type { TabletLift } from './hand-terrace';
import type { TransitDraw, TransitPage } from '../ui/binders/g2/hand-transit';
import type { Composed } from '../ui/compose';
import type { LayoutFile } from '../ui/layouts';
import { HAND_STANDARD } from '../ui/flow';
import { clerestory } from '../ui/lay-clerestory';

type Hit = Composed['controls'][number];
type Live = {
  page: Composed | null; frame: HandFrame | null; stale: boolean; onHand: boolean;
  key: string; mixed: boolean; fingerLast: boolean; lastDevice: string;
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
  { kind: 'install'; laid: LayoutFile; key: string; next: Composed; receipt: HandFrame };
const targets = (p: Composed) => JSON.stringify(p.controls.map(t => [t.id, t.enabled, t.unseen, t.hit, t.drawn]));
const single = (s: Live) => s.lastDevice === 'pointer' && s.fingerLast && !s.mixed;

export function clerestoryRoute(core: Core, read: () => Live) {
  let owner: object | null = null, layout: object | null = null;
  let previous: TransitPage | null = null, opening: Composed | null = null;
  let ordinary = false;
  let visible: (() => boolean) | null = null;
  let grant: { allow: TabletLift; pointer: number; id: string } | null = null;
  const fitted = new WeakSet<Composed>();
  function matches(now: Live) {
    return !!previous && now.page === previous.page && now.frame === previous.frame;
  }
  function live() {
    const s = read();
    return !s.stale && single(s) && matches(s) && !!visible?.();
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
    if (target && (hits.length !== 1 || !event.isPrimary || event.pointerType !== 'touch'
        || !target.enabled || !clear())) return null;
    let checked = false;
    return (hit: Hit | null): TabletLift | null | undefined => {
      if (checked) return null;
      checked = true;
      const now = read();
      if (!target) return now.page && fitted.has(now.page) && hit &&
        (hit.id.startsWith('card:') || hit.id.startsWith('run.card.tool_')) ? null : undefined;
      if (!hit || hit !== target || now.page !== initial || now.frame !== s.frame || !initial || !clear()) return null;
      return permit(event.pointerId, hit, initial);
    };
  }
  function permit(pointer: number, hit: Hit, page: Composed) {
    const hand = owner, lay = layout, map = targets(page);
    const allow: TabletLift = (e, t) => {
      const now = read();
      return grant?.allow === allow && hand === owner && lay === layout && core.layout() === lay
        && e.pointerId === pointer && e.pointerType === 'touch' && e.isPrimary && live()
        && !!now.page && now.page.controls.includes(t) && targets(now.page) === map && t.id === hit.id;
    };
    grant = { allow, pointer, id: hit.id };
    return allow;
  }
  function plan(r: Request): Offer | null {
    const s = read(), lay = core.layout(), hand = r.state?.run.overlay;
    const source = r.room.file;
    if (hand?.kind !== 'hand' || hand.handNo !== 2 || hand.op !== 1 ||
        lay.family !== 'upright_phone' || ![100, 125].includes(core.store.textSizePct())) return null;
    if (owner !== hand || layout !== lay) {
      owner = hand; layout = lay; previous = null; visible = null; grant = null;
      opening = null; ordinary = false;
    }
    // An entrance is not an interactive deal. Remember the exact picture
    // it replaced; never treat a pre-existing, unknown hand as an entrance.
    const known = !s.onHand || !s.page || matches(s) || opening === s.page;
    if (!known) ordinary = true;
    const settled = r.facts.handMoment?.name === 'rest' && !!r.state && r.state.run.gateTick >= hand.inputFrom;
    function wait(): Offer {
      grant = null; visible = null;
      return { kind: 'wait' };
    }
    const held = !!s.rest || !!r.facts.handDetail;
    function fallback() {
      if (held && previous && matches(s)) return wait();
      if (settled) ordinary = true;
      previous = null; visible = null; grant = null;
      return null;
    }
    if (!settled || !r.ready || !single(s) || ordinary || (previous && !matches(s))
        || (s.rest && (!grant || s.rest.allow !== grant.allow || s.rest.pointer !== grant.pointer
          || s.rest.id !== grant.id))) return fallback();
    // game clears rest just before releaseHand's live hit refresh. Keep
    // the permit bound to that landing, never mint one during a refresh.
    const contact = s.rest ? { rest: s.rest, taps: s.taps, page: s.page, frame: s.frame } : null;
    const offer = clerestory(r.original, { core, state: r.state, room: r.room, facts: r.facts,
      view: r.view, flashing: r.flashing, previous, contact });
    if (!offer.standing || offer.laid === r.original || offer.laid === r.ordinary) return fallback();
    const laid = r.dress(offer.laid);
    if (!laid || laid === r.ordinary || laid === r.original) return fallback();
    const key = r.keyOf(laid);
    const seal = core.prepareHand(source, laid);
    if (!seal) return fallback();
    if (matches(s) && key === s.key && s.frame?.current(source, s.page)) return { kind: 'reuse' };
    if (r.lackingKey === key) return wait();
    const next = r.composePage(laid);
    if (!r.kitHolds(next, key)) return wait();
    const raw = seal(next);
    if (!raw) return fallback();
    const saved = JSON.stringify(next);
    const receipt: HandFrame = {
      current: (file, page) => raw.current(file, page) && saved === JSON.stringify(page),
      submit(page, surface) {
        const current = () => {
          const now = read();
          return now.frame === receipt && now.page === next && !now.stale && page === next
            && receipt.current(source, page) && surface.visible();
        };
        const active = read().frame === receipt, entering = grant;
        if (active) visible = null;
        let accepted = false;
        try {
          let valid = active && current(), drawn = false, confirmed = false;
          raw.submit(page, {
            visible() {
              valid = valid && current();
              confirmed = drawn && valid;
              return valid;
            },
            render(p) {
              const picture = surface.render(p);
              drawn = p === next && picture === next;
              return picture;
            },
          });
          if (confirmed && current() && grant === entering) {
            visible = current;
            accepted = true;
          }
        } finally {
          // A later good picture may admit a new down, never revive this one.
          if (active && !accepted && grant === entering) grant = null;
        }
      },
    };
    const standing = offer.standing(next, receipt);
    if (!standing) return fallback();
    previous = standing; visible = null; fitted.add(next);
    return { kind: 'install', key, laid, next, receipt };
  }
  // Only installed, unpressable entrance pictures qualify. Cached pictures
  // keep the provenance of the original install, never that of a rebind.
  function installed(page: Composed) {
    const state = core.state(), hand = state?.run.overlay;
    if (state && hand?.kind === 'hand' && hand === owner && core.layout() === layout && !ordinary
        && (core.ui().handMoment?.name !== 'rest' || state.run.gateTick < hand.inputFrom)
        && core.screen().id === HAND_STANDARD.id
        && !fitted.has(page)) opening = page;
  }
  return { plan, installed, down };
}
