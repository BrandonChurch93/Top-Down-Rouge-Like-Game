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
import { tookToolRead, type Core } from './core';
import { idleFinger, rerollFinger } from './hand-marginalia';
import { slidFrom, type Tap } from './inputs/tap';
import { bayOwner, installBay } from './hand-bay-owner';
import { bayWitness } from './hand-bay-cue';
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
  deal(): boolean; present(surface: HandSurface): boolean };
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
  const cue = bayWitness(core, read);
  const proofs = new WeakMap<HandFrame, Proof>();
  let display: { frame: HandFrame; proof: Proof; visible(): boolean } | null = null;
  let grip: Grip | null = null;
  let epoch = {};
  let visit = {};
  // Observe a tool on a submitted Bay, never take its down or lend it a grip.
  const seats = (p: Composed) => snapshot(p.controls.map(c => [c.id, c.name, c.hit, c.drawn, c.enabled, c.unseen]));
  type Tool = { source: LayoutFile; targets: string; seats: string; held(): boolean; same(): boolean;
    lifted(): boolean; sheet?: () => boolean };
  let tool: Tool | null = null;
  // A hit refresh may replace the installed frame without painting it.
  // Only a visible submission of this same waiting press can renew it.
  type Press = { pointer: number; note: Tool; current(): boolean };
  let pendingCancel: Press | null = null;
  let waiting: { frame: HandFrame; press: Press } | null = null;
  let cancelled: { source: LayoutFile; targets: string; current(): boolean; quiet(): boolean } | null = null;
  let restored: { frame: HandFrame; quiet(): boolean } | null = null;
  const returned = new WeakSet<HandFrame>();
  let checking: object | null = null;
  function leave() {
    waiting = pendingCancel = cancelled = restored = null;
    tool = null;
    checking = null;
    display = null;
    grip = null;
    epoch = {};
    visit = {};
  }
  function present(frame: HandFrame, page: Composed, surface: HandSurface) {
    cancelled = null;
    if (waiting?.frame !== frame || waiting.press !== pendingCancel) waiting = pendingCancel = null;
    if (restored?.frame !== frame) restored = null;
    const proof = proofs.get(frame);
    if (!proof || proof.page !== page) {
      const note = !proof && tool;
      tool = null;
      if (display || grip || proof) leave();
      if (note && note.held() && note.seats === seats(page) && frame.current(note.source, page)) {
        // Ordinary credit and visibility stay with the ordinary submitter.
        // Only the exact sheet rendered between both checks can witness a lift.
        const turn = visit = {}, stamp = snapshot(page);
        const items = page.items.slice(), controls = page.controls.slice();
        const mounted = () => {
          const now = read();
          return !now.stale && now.frame === frame && now.page === page;
        };
        const same = () => visit === turn && mounted() && stamp === snapshot(page)
          && items.every((i, n) => page.items[n] === i) && controls.every((c, n) => page.controls[n] === c);
        let before = false, drawn = false, after = false;
        frame.submit(page, {
          visible() {
            const visible = mounted() && surface.visible();
            const ok = visible && same() && note.held() && frame.current(note.source, page);
            if (drawn) after = ok; else before = ok;
            return visible;
          },
          render(p) {
            const result = surface.render(p);
            drawn = p === page && result === page;
            return result;
          },
        });
        if (before && drawn && after && same() && note.held()) {
          if (core.ui().handDetail) note.sheet = () => same() && surface.visible();
          tool = note;
        }
        return true;
      }
      return !proof && cue.ordinary(frame, page, surface);
    }
    tool = null;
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
        if (accepted) {
          display = { frame, proof, visible: surface.visible };
          if (waiting?.frame === frame && waiting.press === pendingCancel) {
            const shown = display;
            tool = waiting.press.note;
            waiting.press.current = () => visit === turn && display === shown && shown.visible()
              && frame.pointer?.(proof.source, page) === true;
          }
          // The next breath of the pips invalidates raw.current. Only a
          // presented, still quiet return can prove another fresh binding;
          // pointer admits the rest animation, never a reused credit seal.
          if (restored?.frame === frame && restored.quiet()) {
            const shown = display, { source, targets } = proof;
            cancelled = { source, targets, quiet: restored.quiet, current() {
              const live = read();
              return display === shown && visit === turn && live.frame === frame && live.page === page
                && shown.visible() && frame.pointer?.(source, page) === true;
            } };
          }
          cue.accepted(frame, page, surface);
        } else leave();
      }
    }
    return true;
  }

  function down(event: Pointer, point: Point) {
    waiting = pendingCancel = cancelled = restored = null;
    tool = null;
    checking = null;
    const attempt = visit = {};
    const before = read(), { frame, page, input } = before;
    const proof = frame && proofs.get(frame);
    if (!proof && !display) return undefined;
    if (input.rest) return null;
    grip = null;
    if (!page) return null;
    const hits = under(page, point), row = hits[0];
    const reading = row?.id.startsWith('run.card.tool_');
    if (!row || (!reading && !row.id.startsWith('card:')) || row.name === PANE) return undefined;
    const landing = display;
    if (!landing || !frame || !proof || proof.page !== page || frame !== landing.frame ||
        hits.length !== 1 || !row.enabled || event.pointerType !== 'touch' || !event.isPrimary)
      return reading ? undefined : null;
    const { pointerId: pointer } = event, { x, y } = point, { source, targets } = proof;
    const { taps } = input;
    const ready = () => {
      const now = read(), c = now.input;
      return visit === attempt && display === landing && landing.visible() && now.page === page && now.frame === frame && !now.stale
        && byFinger(c) && c.touch === input.touch && !c.rest && c.taps === taps && !taps.other(Number.NaN)
        && !core.ui().handDetail && frame.current(source, page);
    };
    if (reading) {
      if (ready()) {
        const { id, name } = row;
        let held: Rest | null = null, tap: Tap | null = null, mark = '';
        const same = () => proof.deal() && read().input.taps === taps
          && (!held || mark === snapshot([held, tap]));
        tool = { source, targets, seats: seats(page), same, held() {
          const { input: c, stale } = read(), r = c.rest, t = taps.waiting(pointer);
          const detail = core.ui().handDetail;
          if (stale || !same() || !byFinger(c) || c.touch !== null || !r || r.pointer !== pointer || !r.enabled
              || r.id !== id || taps.other(pointer)) return false;
          // A move can retire the tap while the same rest is still drawn.
          // Continue only an observed Reroll; never start one from a slip.
          if (!t) return id === 'run.card.tool_reroll' && !detail && !this.sheet
            && held === r && !!tap && slidFrom(taps, tap);
          if (t.pointer !== pointer || t.id !== id || t.x !== x || t.y !== y
              || t.screen !== HAND_STANDARD.id + '/' + HAND_STANDARD.moment
              || (detail ? !('tool' in detail) || detail.tool !== name : this.sheet)) return false;
          if (!held) { held = r; tap = t; mark = snapshot([r, t]); }
          return held === r && tap === t;
        }, lifted: () => !!held && !!tap && tookToolRead(core, held, tap) };
        if (id === 'run.card.tool_reroll' && name === 'tool reroll' && !proof.rest) {
          pendingCancel = { pointer, note: tool, current: () =>
            visit === attempt && display === landing && landing.visible() && proof.intact() };
        }
      }
      return undefined;
    }
    if (!ready()) return null;
    if (returned.has(frame)) checking = attempt;
    let spent = false;
    return (e: Pointer, p: Point, hit: Control | null) => {
      if (spent) return null;
      spent = true;
      if (checking === attempt) checking = null;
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
    // A lookup can plan the return without submitting it. Keep the same
    // cancellation witness until presentation or a failed check.
    const decline = () => {
      cancelled = null;
      if (rest || facts.handDetail) grip = null;
      return null;
    };
    const back = cancelled;
    if (!state || h?.kind !== 'hand' || h.handNo !== FIRST || h.op !== FIRST || facts.handOpen == null
        || facts.lesson?.device !== 'touch' || !core.window().touch || !byFinger(input) || draw.caption || draw.field
        || draw.core !== core || installed.stale || installed.frame !== draw.frame || installed.page !== draw.page
        || (rest ? taps.other(rest.pointer) : taps.other(Number.NaN))) {
      pendingCancel = restored = null;
      tool = null;
      return decline();
    }
    const note = tool;
    const press = !touch && rest && !facts.handDetail ? pendingCancel : null;
    const pressing = () => {
      const now = read();
      return !!press && pendingCancel === press && !press.note.sheet && press.note.source === source
        && !facts.handDetail && press.note.held()
        && rerollFinger({ ...draw, frame: now.frame, page: now.page }, now.input);
    };
    if (back && (touch || rest || facts.handDetail || back.source !== source || !back.current() || !back.quiet()))
      return decline();
    const cached = !touch && draw.frame && returned.has(draw.frame) && display?.frame === draw.frame;
    if (press) {
      // Keep the entire submitted layout, never lend a tool a card grip.
      if (!pressing() || !press.current()) { pendingCancel = null; return decline(); }
    } else if (!touch) {
      if (rest) {
        if (!note?.held()) tool = null;
        return decline();
      }
      // Before handRest even a real tool down has no Tap. Never fit there.
      if (note && !note.sheet && display?.frame === draw.frame) return decline();
      tool = null;
      if (!back && cached) {
        if (!draw.frame?.current(source, draw.page) || !display?.visible()
            || (checking !== visit && !idleFinger(draw, input))) return decline();
      } else if (!back && (!note || note.source !== source || !note.same() || !note.sheet?.()
          || !idleFinger(draw, input) || !note.lifted())) return decline();
    } else tool = null;
    if (rest && !press) {
      const tap = taps.waiting(rest.pointer);
      const active = draw.frame && proofs.get(draw.frame);
      if (!touch || !owner || !owner.same() || touch !== owner.touch || taps !== owner.taps || touch.pointer !== rest.pointer
          || touch.on?.id !== rest.id || !rest.enabled || !prior || !prior.visible() || !prior.proof.intact()
          || prior.proof.targets !== touch.targets || prior.proof.source !== source ||
          !active || active.page !== draw.page || active.targets !== touch.targets || !active.intact() ||
          (prior.frame !== draw.frame && active.rest !== rest) ||
          (owner.rest && owner.rest !== rest) || (tap && (tap.id !== rest.id || tap.pointer !== rest.pointer ||
            !owner.landed(tap) || under(prior.proof.page, tap)[0]?.name !== touch.on.name))) return decline();
      owner.rest = rest;
    } else if (facts.handDetail) return decline();

    const contact = !press && rest && prior ? { rest, taps, page: prior.proof.page, frame: prior.frame } : null;
    const held = () => !!owner && owner.same() && owner.rest === rest && prior === display && !!prior?.visible()
      && prior.proof.intact() && command().touch === owner.touch && command().rest === rest;
    const laid = drawCistern(ordinary, { core, room, state, facts, view, flashing, contact }, held);
    if (laid === ordinary) return decline();
    const key = keyOf(laid), prepare = core.prepareHand(source, laid);
    if (!prepare) return decline();
    const expected = picture(core, laid);
    if (bindings(expected) !== bindings(picture(core, ordinary)) || !shownWord(core, laid, expected)
        || (rest && !press && geometry(expected) !== touch?.targets)
        || (!touch && geometry(expected) !== (press ? press.note.targets : back ? back.targets : cached ? display?.proof.targets : note?.targets))) return decline();
    const turn = epoch, layout = core.layout(), opened = facts.handOpen;
    const details = snapshot(facts.handDetail), host = snapshot(laid), wanted = snapshot(expected);
    const body = () => snapshot([source, layout, h, state.meta.level.land, state.meta.start.loan,
      state.build, state.charges, facts.handChain, facts.toolKeys,
      facts.lesson, facts.look, facts.lessonsSeen, core.saveStands()]);
    const initial = body();
    const cards = h.cards.slice();
    const deal = () => bayOwner(core) === plan && core.state() === state
      && cards.length === h.cards.length && cards.every((card, i) => h.cards[i] === card)
      && state.run.overlay === h && state.run.gateTick >= h.inputFrom && core.ui() === facts
      && core.layout() === layout && facts.handOpen === opened && facts.handFocus == null && facts.handMode === 'pick'
      && facts.handMoment?.name === 'rest' && !facts.controllerLost && core.view() === view && core.flashing() === flashing
      && core.review === null && core.store.textSizePct() === 150 && core.window().touch
      && source === loadedLayout(HAND_STANDARD.id, HAND_STANDARD.moment, 'ipad', 150)
      && initial === body() && host === snapshot(laid);
    const live = () => turn === epoch && deal();
    const fresh = () => {
      const c = command();
      return live() && byFinger(c) && c.touch === touch && c.rest === rest && c.taps === taps
        && (press ? pressing() : rest ? !!owner && owner.same() && owner.rest === rest && !taps.other(rest.pointer) : !taps.other(Number.NaN))
        && details === snapshot(facts.handDetail);
    };
    let sealed = false;
    return { laid, key, seal(page) {
      // A card's hit refresh may reuse its displayed frame, never seal another.
      if (press) {
        if (!press.current()) return decline();
      } else if (back) {
        if (!back.current() || !back.quiet()) return decline();
      } else if (!touch && (cached || !note?.same() || !note.sheet?.() || !idleFinger(draw, command()))) return decline();
      if (sealed || !fresh() || wanted !== snapshot(page) || (rest && !press && !held())) return decline();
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
      if (press) waiting = { frame, press };
      else if (!touch) returned.add(frame);
      if (back) restored = { frame, quiet: back.quiet };
      proofs.set(frame, { source, page, rest, targets: geometry(page), intact, deal, present(surface) {
        const first = !spent, eligible = frame.current(source, page)
          && (!!touch || !!press || (restored?.frame === frame ? restored.quiet() : idleFinger({ ...draw, frame, page }, command())));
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
        if (first && touch) raw.submit(page, { visible, render });
        else { visible(); render(page); visible(); }
        shown = before && drawn && after && current();
        return shown;
      } });
      return frame;
    } };
  };
  installBay(core, plan);
  return {
    present,
    cancelReroll(pointer: number, quiet: () => boolean) {
      const press = pendingCancel;
      waiting = pendingCancel = null;
      if (!press || press.pointer !== pointer || press.note.sheet || core.ui().handDetail
          || !press.current() || !press.note.held()) return;
      const { source, targets } = press.note;
      cancelled = { source, targets, current: press.current, quiet };
      tool = null;
    },
    down(event: Pointer, point: Point) { cue.down(event, point); return down(event, point); },
    leave() { cue.clear(); leave(); },
  };
}
