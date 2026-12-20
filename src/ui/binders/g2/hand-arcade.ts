// Isolated first-rest candidate, not a screen selector. Keep the carried
// route independently bound. Never start this reservation on a late load,
// a press, or a deal already presented with another set of live targets.
import type { Core } from '../../../app/core';
import type { HandFrame } from '../../../app/hand-submit';
import type { TapWatch } from '../../../app/inputs/tap';
import { compose, type ComposeOptions, type Composed } from '../../compose';
import { HAND_STANDARD } from '../../flow';
import { HAND_DEPTHS } from '../../hand-moment';
import type { LayoutFile } from '../../layouts';
import { nameOf, words } from '../../words';
import { FIRST_CARD } from '../teach_captions';
import { measureHandArchway, settledArchway } from './hand-archway';
import { reserveHandJamb } from './hand-jamb';
import { bindGeneratedLesson } from './hand-lesson';
import { planHandMantle } from './hand-mantle';

type Rest = { pointer: number; id: string; enabled: boolean };
interface Command {
  lastDevice: 'pointer' | 'keys' | 'pad';
  fingerLast: boolean;
  mixed: boolean;
  stale: boolean;
  rest: Rest | null;
  taps: TapWatch;
  page: Composed | null;
}
const targets = (p: Composed) => JSON.stringify(p.controls.map(({ id, name, enabled, hit, drawn, unseen }) =>
  [id, name, enabled, hit, drawn, unseen]));

/** One reservation per deal. The page supplies its live command reader,
 * calls landed on the actual down after handRest and taps.begin, and keeps
 * ownership of lift/cancel. A miss while pressed must defer, never switch
 * hit lists. No saved facts, credit, mutable hosts or pictures in a plan. */
export function reserveHandArcade(core: Core, source: LayoutFile | null, command: () => Command) {
  const state = core.state(), ui = core.ui(), lay = core.layout(), win = core.window();
  const hand = state?.run.overlay, start = command();
  if (!source || !state || hand?.kind !== 'hand' || start.page || start.rest || ui.handDetail ||
      !win.touch || !settledArchway(source, state, ui)) return null;
  const list = hand.cards, cards = list.slice(), open = ui.handOpen, size = core.store.textSizePct();
  const watch = start.taps, view = core.view();
  const values = () => JSON.stringify([hand, state.build, state.charges, state.xp, ui.lesson, ui.lessonsSeen,
    ui.handChain, lay, win, core.saveStands(), core.flashing()]);
  const original = values();
  const active = (c: Command) => {
    const screen = core.screen();
    return !c.stale && !c.mixed && c.lastDevice === 'pointer' && c.fingerLast && c.taps === watch &&
      core.view() === view && hand.cards === list &&
      core.state() === state && core.ui() === ui && core.window() === win && core.layout() === lay &&
      state.run.overlay === hand && cards.every((card, i) => hand.cards[i] === card) &&
      !state.run.frozen && state.run.pause === null && state.run.end === null && hand.banishAsk === null &&
      state.run.gateTick >= hand.inputFrom && ui.handOpen === open && ui.handMode === 'pick' &&
      screen.id === HAND_STANDARD.id && screen.moment === HAND_STANDARD.moment &&
      size === core.store.textSizePct() && size === source.text_scale * 100 &&
      !core.fixed() && !core.holding() && !core.halted() && !core.asking() && core.review === null &&
      core.refused() === null && core.formRefused() === null && core.banner() === null && core.fading() === null &&
      settledArchway(source, state, ui) && values() === original;
  };
  if (!active(start)) return null;
  const pointer = (c: Command) => c.lastDevice === 'pointer' && c.fingerLast
    ? { lastDevice: c.lastDevice, fingerLast: c.fingerLast } as const : null;
  const jamb = (c: Command) => reserveHandJamb(source, state, ui, pointer(c), lay,
    { settled: true, flashing: core.flashing() });
  const fresh = () => {
    const hosts = structuredClone(source.elements);
    bindGeneratedLesson(hosts, source, state, ui);
    return hosts;
  };
  const initial = jamb(start);
  if (!initial) return null;
  const arch = measureHandArchway(fresh(), source, state, ui, lay, initial.offer, pointer(start), true);
  const fit = arch?.(fresh(), source, state, ui, lay, initial.offer, pointer(start));
  if (!arch || !fit) return null;
  const mantle = planHandMantle(source, state, ui, lay, fit.rows, pointer(start), true);
  if (!mantle) return null;
  const fixed = (j: NonNullable<typeof initial>) => JSON.stringify([j.offer, j.head, j.tools]);
  const bands = fixed(initial);
  let shown: { page: Composed; frame: HandFrame; intact(): boolean; accepts(): boolean } | null = null;
  let held: { rest: Rest; taps: TapWatch; name: string; owner: string; token: object; landing: string } | null = null;
  let generation = 0;

  // Bind the finger to the unique, just-submitted owner, not a recomposed
  // hit test. A slide drops the tap but not Core's original read owner.
  function landed(event: Pick<PointerEvent, 'pointerId' | 'isPrimary' | 'pointerType'>) {
    const c = command(), { rest, taps } = c;
    if (held || !shown || c.page !== shown.page || !shown.intact() || !shown.accepts() ||
        !active(c) || !rest?.enabled || ui.handDetail || event.pointerType !== 'touch' ||
        !event.isPrimary || rest.pointer !== event.pointerId) return false;
    const tap = taps.waiting(rest.pointer);
    if (!tap || tap.id !== rest.id || tap.screen !== HAND_STANDARD.id + '/' + HAND_STANDARD.moment) return false;
    const hits = c.page.controls.filter(t => !t.unseen && t.enabled && tap.x >= t.hit.x && tap.y >= t.hit.y &&
      tap.x < t.hit.x + t.hit.width && tap.y < t.hit.y + t.hit.height);
    if (hits.length !== 1 || hits[0].id !== rest.id ||
        !(rest.id.startsWith('card:') || hits[0].name.startsWith('tool '))) return false;
    held = { rest, taps, name: hits[0].name, owner: JSON.stringify(rest), token: tap, landing: JSON.stringify(tap) };
    return true;
  }
  function follows(c: Command) {
    const d = ui.handDetail, { rest, taps } = c;
    if (!rest) return !d && (!held || (!held.taps.waits(held.rest.pointer) && !held.taps.other(held.rest.pointer)));
    if (!held || rest !== held.rest || JSON.stringify(rest) !== held.owner ||
        taps !== held.taps || taps.other(rest.pointer)) return false;
    const tap = taps.waiting(rest.pointer);
    return (!tap || (tap === held.token && JSON.stringify(tap) === held.landing)) &&
      (!d || ('card' in d ? rest.id === 'card:' + d.card : held.name === d.tool));
  }

  function draw(options: ComposeOptions, kitHolds: (page: Composed, key: string) => boolean) {
    const c = command(), prior = shown, detail = ui.handDetail, pressed = c.rest, previous = c.page;
    const moment = ui.handMoment, scroll = JSON.stringify(options.scroll);
    if (!active(c) || !follows(c) || (prior ? c.page !== prior.page || !prior.intact() : c.page !== null) ||
        !options.overScene || options.shut !== core.shut || options.deviceScale !== win.deviceScale ||
        options.words !== words || options.nameOf !== nameOf || !options.cut || !options.iconWidth || !options.well) return null;
    if (!c.rest) held = null;
    const outer = jamb(c);
    if (!outer || fixed(outer) !== bands) return null;
    const current = arch!(fresh(), source!, state!, ui, lay, outer.offer, pointer(c));
    if (!current) return null;
    if (detail && 'card' in detail) {
      const read = mantle!(source, state!, ui, lay, current.rows, pointer(c));
      if (!read || read.index !== detail.card) return null;
      current.rows[read.index] = read.row;
    }
    const depth = HAND_DEPTHS.behindPip;
    const elements = [...outer.head, ...current.rows, { name: depth, depth }, ...outer.tools];
    if (outer.read) elements.push(outer.read);
    const key = JSON.stringify([core.screen(), false, lay, size, options.scroll, core.saveStands(), elements]);
    // The untagged preview must never be used as lesson evidence. Prepare
    // on original indices and carry only placement onto the new exact word.
    const laid = structuredClone(source!);
    const seal = core.prepareHand(source!, laid);
    const refs = laid.elements.filter(e => e.text_key === FIRST_CARD);
    const index = elements.indexOf(outer.lessons[0]);
    if (!seal || refs.length !== 1 || !refs[0].depth || index < 0) return null;
    refs[0].box = [...outer.lessons[0].box!];
    elements[index] = refs[0];
    laid.elements = elements;
    const page = compose(laid, lay, options), picture = JSON.stringify(page);
    const items = page.items.slice(), controls = page.controls.slice();
    const intact = () => picture === JSON.stringify(page) && items.every((item, i) => page.items[i] === item) &&
      controls.every((b, i) => page.controls[i] === b);
    const owners = [...current.rows, ...outer.tools];
    const lesson = page.items.filter(i => i.kind === 'text' && i.text === words(FIRST_CARD) &&
      i.alpha > 0 && i.color.alpha > 0 && i.sizePx > 0 && !i.clip && (i.fit ?? 1) === 1);
    if (owners.some(e => controls.filter(b => b.name === e.name && b.enabled && !b.unseen).length !== 1) ||
        lesson.length !== 1 || (prior && targets(prior.page) !== targets(page)) ||
        !kitHolds(page, key) || !intact()) return null;
    const receipt = seal(page), turn = ++generation;
    const live = () => {
      const now = command();
      return generation === turn && (now.page === previous || now.page === page) &&
        now.rest === pressed && ui.handDetail === detail && ui.handMoment === moment &&
        JSON.stringify(options.scroll) === scroll && active(now) &&
        follows(now) && intact() && receipt.current(source!, page);
    };
    if (!live()) return null;
    let spent = false;
    const frame: HandFrame = {
      current(file, p) { return file === source && p === page && live() && (!spent || shown?.frame === frame); },
      submit(p, surface) {
        if (spent || p !== page || !live()) return;
        spent = true;
        let submitted = false, before = false, after = false;
        receipt.submit(p, {
          visible() {
            const valid = surface.visible() && live();
            if (submitted) after = valid; else before = valid;
            return valid;
          },
          render(next) {
            const result = surface.render(next);
            submitted = result === page;
            return result;
          },
        });
        if (submitted && before && after && live()) shown = { page, frame, intact,
          accepts: () => !pressed && generation === turn && receipt.current(source!, page) };
      },
    };
    return { page, key, frame };
  }
  return { landed, draw };
}
