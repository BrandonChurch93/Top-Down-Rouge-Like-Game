// The one-open, carried tablet hand. A hit refresh seals a page; it does
// not present it. Only the route that presented it can admit a selector.
import { iconWidth } from '../ui/beside';
import { PANE } from '../ui/binders/hand-detail';
import { FIRST, FIRST_CARD, HAND_MOMENTS, platesOf, screens } from '../ui/binders/teach_captions';
import { handRoom, handRoomPct } from '../ui/binders/first-hand-lesson';
import { compose, type Composed, type Control } from '../ui/compose';
import { HAND_STANDARD } from '../ui/flow';
import { COMMITTED, wellOf } from '../ui/kit-register';
import { loadedLayout, type LayoutFile } from '../ui/layouts';
import { words, nameOf } from '../ui/words';
import type { Core } from './core';
import { bayOwner, installBay } from './hand-bay-owner';
import { drawCistern } from './hand-cistern';
import type { HandFrame, HandSurface } from './hand-submit';
import type { terrace, terraceTouch, TabletLift } from './hand-terrace';

type Draw = Parameters<typeof terrace>[1];
type Input = ReturnType<Draw['command']>;
type Rest = NonNullable<Input['rest']>;
type Touch = NonNullable<Input['touch']>;
type Live = Pick<Draw, 'page' | 'frame'> & { stale: boolean; input: Input };
type Pointer = Parameters<typeof terraceTouch>[1];
type Point = Parameters<typeof terraceTouch>[4];
type Grip = { touch: Touch; taps: Input['taps']; rest?: Rest; same(): boolean; landed(p: Point): boolean };
type Proof = { page: Composed; source: LayoutFile; targets: string; rest: Rest | null; intact(): boolean;
  present(surface: HandSurface): boolean };
const snapshot = JSON.stringify;
const byFinger = (c: Input) => !c.mixed && c.lastDevice === 'pointer' && c.fingerLast;
const bindings = (page: Composed) => snapshot(page.controls.map(({ over: _art, ...row }) => row));
const plates = (page: Composed) => page.items.filter(i => i.kind === 'rect' && i.alpha > 0 && i.piece?.part === 'plate.lesson');
const geometry = (page: Composed) => snapshot([bindings(page), plates(page).map(p => p.rect)]);
const under = (page: Composed, p: Point) => page.controls.filter(c => !c.unseen &&
  p.x >= c.hit.x && p.x < c.hit.x + c.hit.width && p.y >= c.hit.y && p.y < c.hit.y + c.hit.height);

function picture(core: Core, file: LayoutFile) {
  return compose(file, core.layout(), { overScene: true, nameOf, words, deviceScale: core.window().deviceScale,
    scroll: {}, shut: core.shut, cut: k => !!COMMITTED.parts[k], well: (p, r) => wellOf(COMMITTED, p, r),
    iconWidth: (p, h) => iconWidth(COMMITTED, p, h) });
}

function shownWord(core: Core, file: LayoutFile, page: Composed) {
  const lesson = loadedLayout(screens[0], HAND_MOMENTS.first, 'ipad', handRoomPct());
  const owed = lesson && handRoom(lesson), boxes = plates(page);
  const lines = platesOf(file.elements).flatMap(p => p.lines), line = lines[0];
  if (!owed || boxes.length !== 1 || lines.length !== 1 || line?.text_key !== FIRST_CARD || !line.depth) return false;
  const ranges = page.depths?.filter(d => d.name === line.depth);
  if (ranges?.length !== 1) return false;
  const { from, to } = ranges[0]!, ink = page.items.slice(from, to).filter(i => i.kind === 'text');
  const word = ink[0], box = boxes[0]!.rect;
  const top = Math.min(...page.controls.filter(c => c.id.startsWith('card:'))
    .flatMap(c => [c.hit.y, c.drawn.y, ...c.over.map(i => i.rect.y)]));
  return top - box.y - box.height >= owed * core.layout().pxPerUnit && ink.length === 1
    && word?.kind === 'text' && word.alpha > 0 && word.color.alpha > 0 && !word.clip && (word.fit ?? 1) >= 1
    && word.told?.length === 2 && word.told.join(' ').replace(/\s+/g, ' ').trim() === words(FIRST_CARD);
}

export const tabletBay: typeof terrace = (ordinary, draw, keyOf) =>
  bayOwner(draw.core)?.(ordinary, draw, keyOf) ?? null;

export function bayRoute(core: Core, read: () => Live) {
  const proofs = new WeakMap<HandFrame, Proof>();
  let display: { frame: HandFrame; proof: Proof; visible(): boolean } | null = null;
  let grip: Grip | null = null;
  let epoch = {};
  let visit = {};
  function leave() {
    display = null;
    grip = null;
    epoch = {};
    visit = {};
  }
  function present(frame: HandFrame, page: Composed, surface: HandSurface) {
    const proof = proofs.get(frame);
    if (!proof || proof.page !== page) {
      if (display || grip || proof) leave();
      return false;
    }
    const turn = visit = {};
    let accepted = false;
    try {
      accepted = proof.present({
        visible() {
          const live = read();
          return turn === visit && !live.stale && live.frame === frame && live.page === page && surface.visible();
        },
        render: p => surface.render(p),
      });
    } finally {
      if (turn === visit) {
        if (accepted) display = { frame, proof, visible: surface.visible };
        else leave();
      }
    }
    return true;
  }

  function down(event: Pointer, point: Point) {
    const attempt = visit = {};
    const before = read(), { frame, page, input } = before;
    const proof = frame && proofs.get(frame);
    if (!proof && !display) return undefined;
    if (input.rest) return null;
    grip = null;
    if (!page) return null;
    const hits = under(page, point), row = hits[0];
    if (!row || !row.id.startsWith('card:') || row.name === PANE) return undefined;
    const landing = display;
    if (!landing || !frame || !proof || proof.page !== page || frame !== landing.frame ||
        hits.length !== 1 || !row.enabled || event.pointerType !== 'touch' || !event.isPrimary) return null;
    const { pointerId: pointer } = event, { x, y } = point, { source, targets } = proof;
    const { taps } = input;
    const ready = () => {
      const now = read(), c = now.input;
      return visit === attempt && display === landing && landing.visible() && now.page === page && now.frame === frame && !now.stale
        && byFinger(c) && c.touch === input.touch && !c.rest && c.taps === taps && !taps.other(Number.NaN)
        && !core.ui().handDetail && frame.current(source, page);
    };
    if (!ready()) return null;
    let spent = false;
    return (e: Pointer, p: Point, hit: Control | null) => {
      if (spent) return null;
      spent = true;
      if (e !== event || e.pointerId !== pointer || p.x !== x || p.y !== y || hit !== row || !ready()) return null;
      const { id, name, enabled } = row;
      const touch: Touch = { pointer, on: { id, name, enabled }, targets };
      const stamp = snapshot(touch);
      const owner: Grip = { touch, taps, landed: q => q.x === x && q.y === y,
        same: () => grip === owner && proof.intact() && snapshot(touch) === stamp };
      grip = owner;
      // releaseHand checks both ends after clearing rest and lifting the tap.
      let checks = 2;
      const allow: TabletLift = (up, control) => {
        const now = read(), c = now.input, current = now.frame && proofs.get(now.frame);
        const ok = checks-- > 0 && up.isPrimary && up.pointerType === 'touch' && up.pointerId === pointer && owner.same()
          && !now.stale && byFinger(c) && !c.rest && c.touch === touch && c.taps === taps && !taps.other(Number.NaN)
          && !!display && display.visible() && display.proof.targets === targets && display.proof.intact()
          && !!current && current.targets === targets && current.page === now.page && !!now.frame?.current(source, now.page)
          && now.page.controls.includes(control) && control.name === name && control.id === id && control.enabled === enabled;
        if (!ok && grip === owner) grip = null;
        return ok;
      };
      return { touch, allow };
    };
  }

  const plan: typeof terrace = (ordinary, draw, keyOf) => {
    const { state, facts, room, command, view, flashing } = draw, source = room.file;
    const h = state?.run.overlay, input = command(), { rest, touch, taps } = input;
    let prior = rest ? display : null;
    const owner = rest ? grip : null, installed = read();
    const decline = () => { if (rest || facts.handDetail) grip = null; return null; };
    if (!state || h?.kind !== 'hand' || h.handNo !== FIRST || h.op !== FIRST || facts.handOpen == null
        || facts.lesson?.device !== 'touch' || !core.window().touch || !byFinger(input) || draw.caption || draw.field
        || draw.core !== core || installed.stale || installed.frame !== draw.frame || installed.page !== draw.page
        || !touch || (rest ? taps.other(rest.pointer) : taps.other(Number.NaN)))
      return decline();
    if (rest) {
      const tap = taps.waiting(rest.pointer);
      const active = draw.frame && proofs.get(draw.frame);
      if (!owner || !owner.same() || touch !== owner.touch || taps !== owner.taps || touch.pointer !== rest.pointer
          || touch.on?.id !== rest.id || !rest.enabled || !prior || !prior.visible() || !prior.proof.intact()
          || prior.proof.targets !== touch.targets || prior.proof.source !== source ||
          !active || active.page !== draw.page || active.targets !== touch.targets || !active.intact() ||
          (prior.frame !== draw.frame && active.rest !== rest) ||
          (owner.rest && owner.rest !== rest) || (tap && (tap.id !== rest.id || tap.pointer !== rest.pointer ||
            !owner.landed(tap) || under(prior.proof.page, tap)[0]?.name !== touch.on.name))) return decline();
      owner.rest = rest;
    } else if (facts.handDetail) return decline();

    const contact = rest && prior ? { rest, taps, page: prior.proof.page, frame: prior.frame } : null;
    const held = () => !!owner && owner.same() && owner.rest === rest && prior === display && !!prior?.visible()
      && prior.proof.intact() && command().touch === owner.touch && command().rest === rest;
    const laid = drawCistern(ordinary, { core, room, state, facts, view, flashing, contact }, held);
    if (laid === ordinary) return decline();
    const key = keyOf(laid), prepare = core.prepareHand(source, laid);
    if (!prepare) return decline();
    const expected = picture(core, laid);
    if (bindings(expected) !== bindings(picture(core, ordinary)) || !shownWord(core, laid, expected)
        || (rest && geometry(expected) !== touch.targets)) return decline();
    const turn = epoch, layout = core.layout(), opened = facts.handOpen;
    const details = snapshot(facts.handDetail), host = snapshot(laid), wanted = snapshot(expected);
    const body = () => snapshot([source, layout, h, state.meta.level.land, state.meta.start.loan,
      state.build, state.charges, facts.handChain, facts.toolKeys,
      facts.lesson, facts.look, facts.lessonsSeen, core.saveStands()]);
    const initial = body();
    const live = () => bayOwner(core) === plan && turn === epoch && core.state() === state
      && state.run.overlay === h && state.run.gateTick >= h.inputFrom && core.ui() === facts
      && core.layout() === layout && facts.handOpen === opened && facts.handFocus == null && facts.handMode === 'pick'
      && facts.handMoment?.name === 'rest' && !facts.controllerLost && core.view() === view && core.flashing() === flashing
      && core.review === null && core.store.textSizePct() === 150 && core.window().touch
      && source === loadedLayout(HAND_STANDARD.id, HAND_STANDARD.moment, 'ipad', 150)
      && initial === body() && host === snapshot(laid);
    const fresh = () => {
      const c = command();
      return live() && byFinger(c) && c.touch === touch && c.rest === rest && c.taps === taps
        && (rest ? !!owner && owner.same() && owner.rest === rest && !taps.other(rest.pointer) : !taps.other(Number.NaN))
        && details === snapshot(facts.handDetail);
    };
    let sealed = false;
    return { laid, key, seal(page) {
      if (sealed || !fresh() || wanted !== snapshot(page) || (rest && !held())) return decline();
      sealed = true;
      prior = null;
      const raw = prepare(page), items = page.items.slice(), controls = page.controls.slice();
      let spent = false, shown = false;
      const intact = () => live() && wanted === snapshot(page) && items.every((i, n) => page.items[n] === i)
        && controls.every((c, n) => page.controls[n] === c);
      const current = () => fresh() && raw.current(source, page) && intact();
      if (!current()) return decline();
      const frame: HandFrame = {
        current: (file, p) => file === source && p === page && (!spent || shown) && current(),
        pointer: (file, p) => file === source && p === page && display?.frame === frame && shown
          && intact() && (raw.current(file, page) || raw.pointer?.(file, page) === true),
        // Outside the owning route a render cannot become a presentation.
        submit(p, surface) { surface.render(p); },
      };
      proofs.set(frame, { source, page, rest, targets: geometry(page), intact, present(surface) {
        const first = !spent, eligible = frame.current(source, page);
        spent = true;
        shown = false;
        let before = false, drawn = false, after = false;
        const visible = () => {
          const ok = eligible && surface.visible() && current();
          if (drawn) after = ok; else before = ok;
          return ok;
        };
        const render = (p: Composed) => {
          const result = surface.render(p);
          drawn = p === page && result === page;
          return result;
        };
        if (first) raw.submit(page, { visible, render });
        else { visible(); render(page); visible(); }
        shown = before && drawn && after && current();
        return shown;
      } });
      return frame;
    } };
  };
  installBay(core, plan);
  return { present, down, leave };
}
