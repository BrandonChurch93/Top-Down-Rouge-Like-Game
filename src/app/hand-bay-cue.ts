// 037:6,12,14. A split tablet offers two pictures of one card. Only the
// submitted selector under this finger can supply the extra outgoing icon.
// Never use the detail pane or a pulsing choice as the launch rectangle.
import { settingNumber } from '../data/index';
import styles from '../data/ui/styles.json';
import { ticksOf } from '../sim/contract/ticks';
import { bindHud, each } from '../ui/bind';
import { generatedHudTarget } from '../ui/binders/g2/hand-hud';
import { flightArtBox, settledPicture } from '../ui/binders/g2/hand-flight';
import type { Composed } from '../ui/compose';
import { HAND_STANDARD } from '../ui/flow';
import { composedPicture, itemAddress, itemOf } from '../ui/item-art';
import { loadedLayout, type LayoutElement, type LayoutFile } from '../ui/layouts';
import { SLOT_PART } from '../ui/strip-words';
import { designBox, referenceSize, type Rect } from '../ui/window-rule';
import type { Core } from './core';
import type { Tap } from './inputs/tap';
import type { HandFrame, HandSurface } from './hand-submit';
import type { terrace, terraceTouch } from './hand-terrace';

type Draw = Parameters<typeof terrace>[1];
type Live = Pick<Draw, 'page' | 'frame'> & { stale: boolean; input: ReturnType<Draw['command']> };
type Pointer = Parameters<typeof terraceTouch>[1];
type Point = Parameters<typeof terraceTouch>[4];
const stamp = JSON.stringify;
const box = (r: Rect) => [r.x, r.y, r.width, r.height];
const inside = (a: Rect, b: Rect) => a.width > 0 && a.height > 0 && a.x >= b.x && a.y >= b.y
  && a.x + a.width <= b.x + b.width && a.y + a.height <= b.y + b.height;
const slot = (e: LayoutElement) => /^(weapon|relic) slot \d+$/.test(e.name);
const sourceOf = () => loadedLayout(HAND_STANDARD.id, HAND_STANDARD.moment, 'ipad', 150);
const finger = (c: Live['input']) => !c.mixed && c.lastDevice === 'pointer' && c.fingerLast;

function eligible(core: Core) {
  const state = core.state(), h = state?.run.overlay, ui = core.ui(), layout = core.layout();
  if (core.store.textSizePct() !== 150 || layout.family !== 'ipad' || !core.window().touch ||
      !state || h?.kind !== 'hand' || h.handNo !== 1 || (h.op !== 1 && h.op !== 2) || h.banishAsk !== null ||
      state.run.gateTick < h.inputFrom || state.run.pause || state.run.frozen || state.run.end ||
      state.xp.handQueue.length || state.xp.handsShown !== h.handNo || state.xp.level !== h.level ||
      state.build.banished.length || state.xp.held || h.cards.some(c => c.held) ||
      h.cards.length !== settingNumber('hand_size') || ui.handOpen == null || ui.handFocus || ui.handDetail ||
      ui.handMode !== 'pick' || ui.lesson?.device !== 'touch' || ui.controllerLost ||
      core.review || core.fixed() || core.halted() || core.asking() || core.holding() || core.banner() ||
      core.refused() || core.formRefused() || core.fading() ||
      core.screen().id !== HAND_STANDARD.id || core.screen().moment !== HAND_STANDARD.moment) return null;
  // Native only: block, device and top-left pin coordinates coincide.
  const ref = referenceSize('ipad'), native = designBox('ipad');
  if (layout.widthPx !== ref.width || layout.heightPx !== ref.height || layout.pxPerUnit !== 1 ||
      core.window().deviceScale !== 1 || ![layout.block, layout.safe].every(r => stamp(box(r)) === stamp(box(native)))) return null;
  const charges = settingNumber('starting_rerolls')
    + (state.meta.start.purchases.extraReroll ? settingNumber('extra_reroll_charges') : 0);
  if (state.charges.reroll !== charges - (h.op - 1)) return null;
  return { state, h, ui, layout };
}

type Carry = (file: LayoutFile, d: Draw) => LayoutFile | null;
const carries = new WeakMap<Core, NonNullable<ReturnType<typeof capture>>>();
// Down identifies a submitted selector. Only releaseHand's accepted tap
// can bridge a later quiet render to the choice at that very gate.
export function bayTapped(core: Core, tap: Tap) {
  const press = carries.get(core);
  if (press && !press.lift(tap)) carries.delete(core);
}
export function bayCue(file: LayoutFile, draw: Draw): LayoutFile {
  const carried = carries.get(draw.core)?.carry(file, draw);
  if (!carried) carries.delete(draw.core);
  return carried ?? file;
}

function capture(core: Core, source: LayoutFile, page: Composed, point: Point, pointer: number, input: Live['input']) {
  const live = eligible(core);
  if (!live || !finger(input) || input.rest || input.taps.other(NaN)) return;
  const { state, h, ui, layout } = live, chosen = ui.handOpen!;
  const card = h.cards[chosen], id = 'card:' + chosen;
  const hits = page.controls.filter(({ hit: b, unseen }) => !unseen && point.x >= b.x && point.x < b.x + b.width
    && point.y >= b.y && point.y < b.y + b.height);
  const row = hits[0];
  if (!card?.item || (card.kind !== 'weapon' && card.kind !== 'relic') || hits.length !== 1 ||
      !row.enabled || row.id !== id || row.name !== 'card ' + card.item || !inside(row.drawn, layout.safe)) return;
  const item = card.item, address = itemAddress(item);
  const portraits = page.items.filter(i => i.kind !== 'text' && i.art?.address === address && i.art.fit === 'contain'
    && i.alpha === 1 && inside(i.rect, row.drawn) && (!i.clip || inside(i.rect, i.clip)));
  if (portraits.length !== 1) return;
  const from = box(portraits[0].rect), art = { name: row.name + ' art', picture: composedPicture(item) };
  const held = (card.kind === 'weapon' ? state.build.weapons : state.build.relics).filter(s => s.item === item);
  if (held.length !== Number(!card.isNew) || card.rank !== (held[0]?.rank ?? 0) + 1 || card.isNew !== (card.rank === 1)) return;

  // Rebind just the native patterns, never use the sample equipment as
  // the build. Prove that the same slots, art and rank actually submitted.
  const slots = structuredClone(source.elements.filter(slot));
  bindHud(slots, state);
  const target = generatedHudTarget(slots, state, card);
  const shown = page.items.filter(i => i.kind !== 'text' && i.piece?.part === SLOT_PART && i.alpha === 1);
  if (!target || target.pin !== 'top_left' || slots.length !== shown.length ||
      slots.some((s, i) => s.pin !== target.pin || s.part !== SLOT_PART || s.hidden || !inside(shown[i].rect, layout.safe)
        || stamp(s.box) !== stamp(box(shown[i].rect)))) return;
  const [host, ...more] = slots.filter(s => stamp(s.box) === stamp(target.about));
  if (!host || more.length) return;
  const area = shown[slots.indexOf(host)].rect;
  const content = page.items.filter(i => i.kind !== 'text' && i.alpha > 0 && inside(i.rect, area));
  const icons = content.filter(i => i.kind !== 'text' && i.art);
  const ranks = content.flatMap(i => i.kind !== 'text' && i.piece?.part === 'pips' ? [i.piece.state] : []);
  if (card.isNew ? host.children || host.picture || icons.length || ranks.length :
      icons.length !== 1 || icons[0].kind === 'text' || icons[0].art?.address !== address || icons[0].alpha !== 1 ||
      stamp(box(icons[0].rect)) !== stamp(target.to) || ranks.filter(s => s === 'diamond filled').length !== card.rank - 1 ||
      stamp(ranks) !== stamp(host.children?.filter(e => e.part === 'pips').map(e => e.state))) return;

  const cards = h.cards.slice(), win = core.window(), turns = core.turnsLaid();
  const key = () => stamp([h, state.build, state.charges, state.xp, layout, ui.handChain, ui.lessonsSeen,
    core.flashing(), core.options().reduceMotion]);
  const initial = key(), gear = stamp(slots), geometry = stamp(page.controls);
  const same = () => eligible(core) && core.ui() === ui && core.state() === state && state.run.overlay === h
    && core.layout() === layout && core.window() === win && core.turnsLaid() === turns && initial === key()
    && ui.handOpen === chosen && cards.every((card, i) => card === h.cards[i]);
  let last = -1, gate: number | undefined;
  const carry: Carry = (file, d) => {
    const m = ui.handMoment, c = d.command();
    if (!same() ||
        d.facts !== ui || d.state !== state || d.room.file !== source || source !== sourceOf() ||
        d.view !== core.view() || d.flashing !== core.flashing() || d.field || d.caption ||
        file === source || file.elements === source.elements || file.screen_id !== source.screen_id ||
        file.shape !== source.shape || file.text_scale !== source.text_scale || !finger(c) || c.rest ||
        c.taps !== input.taps || c.taps.other(NaN) ||
        m?.name !== 'choice' || m.by !== 'pick' || m.chosen !== chosen || m.parts.swap !== null ||
        !m.before || m.before.length !== cards.length || m.parts.cards.length !== cards.length ||
        cards.some((k, i) => k !== m.before![i]) ||
        m.step === null || !Number.isInteger(m.step) || m.step < 0 || m.step < last ||
        m.steps !== ticksOf(settingNumber('level_up_choice_s')) || m.step >= m.steps ||
        state.run.gateTick !== gate) return null;
    const all = [...each(file.elements)];
    if (all.some(e => e.name === 'build strip' || / (settled|in flight|slot lit)$/.test(e.name)) ||
        stamp(file.elements.filter(slot)) !== gear || all.filter(e => e.part === SLOT_PART).length !== slots.length) return null;
    const rows = file.elements.filter(e => e.name === row.name && e.role === 'row');
    const pictures = rows[0]?.children?.filter(e => e.name.endsWith(' art'));
    if (rows.length !== 1 || pictures?.length !== 1 || !pictures[0].picture || itemOf(pictures[0].picture) !== item) return null;
    const first = ticksOf(settingNumber('level_up_choice_fly_from_s'));
    const end = ticksOf(settingNumber('level_up_choice_fly_from_s') + settingNumber('level_up_choice_fly_s'));
    const { slotLit, flight: t } = m.parts;
    if (slotLit !== core.options().reduceMotion ||
        t !== (slotLit || m.step < first || m.step >= end ? null : (m.step - first) / (end - first))) return null;
    last = m.step;
    const append = (cue: LayoutElement) => ({ ...file, elements: [...file.elements, cue] });
    if (slotLit) return append({ name: art.name + ' slot lit', pin: target.pin, box: target.about,
      stroke: styles.focus_ring.gold, stroke_w: styles.focus_ring.gold_w });
    if (m.step < first) return file;
    if (t === null) {
      const settled = card.isNew ? settledPicture(m, state, file.elements, source, art, target)
        : { ...art, name: art.name + ' settled', pin: target.pin, fit: 'contain' as const, box: target.to };
      return settled && append(settled);
    }
    const to = card.isNew ? flightArtBox(m, state, file.elements, source, art, target) : target.to;
    const s = t * t * (3 - 2 * t);
    return to && append({ ...art, name: art.name + ' in flight', fit: 'contain',
      box: from.map((v, i) => v + (to[i] - v) * s) });
  };
  return { carry, lift(tap: Tap) {
    if (gate !== undefined || ui.handMoment?.name !== 'rest' || !same() || tap.pointer !== pointer
        || tap.id !== id || tap.x !== point.x || tap.y !== point.y) return false;
    gate = state.run.gateTick;
    return true;
  }, pending(now: Live['input'], file: LayoutFile, submitted: Composed) {
    return last < 0 && gate === state.run.gateTick && ui.handMoment?.name === 'rest' && same()
      && finger(now) && now.taps === input.taps && !now.taps.other(NaN)
      && source === file && geometry === stamp(submitted.controls);
  }, held(now: Live['input']) {
    const r = now.rest, tap = now.taps.waiting(pointer);
    return finger(now) && r?.enabled && r.pointer === pointer && r.id === id && now.taps === input.taps &&
      tap?.id === id && tap.x === point.x && tap.y === point.y && key() === initial;
  } };
}

// Observe the existing synchronous renderer. Leave both submission owners
// and their visibility/credit checks in place; a hit refresh is not a draw.
export function bayWitness(core: Core, read: () => Live) {
  let shown: (() => { source: LayoutFile; page: Composed } | null) | undefined;
  let press: ReturnType<typeof capture>;
  function clear() {
    shown = press = undefined;
    if (core.ui().handMoment?.name !== 'choice') carries.delete(core);
  }
  function down(event: Pointer, point: Point) {
    const prior = shown?.();
    clear();
    if (!prior || !event.isPrimary || event.pointerType !== 'touch') return;
    press = capture(core, prior.source, prior.page, point, event.pointerId, read().input);
    if (press) carries.set(core, press);
  }
  function accepted(frame: HandFrame, page: Composed, surface: HandSurface) {
    const source = sourceOf();
    // Both owners just checked visibility around this exact render. A later
    // down must check the surface again, even if the same page is mounted.
    const mounted = () => {
      const now = read();
      return !now.stale && now.page === page && now.frame === frame;
    };
    if (!source || !frame.current(source, page) || !mounted() || !eligible(core)) return clear();
    if (read().input.rest) {
      if (!press?.held(read().input)) clear();
    } else {
      if (!press?.pending(read().input, source, page)) clear();
      const proof = stamp(page);
      shown = () => mounted() && surface.visible() && frame.current(source, page) && proof === stamp(page)
        ? { source, page } : null;
    }
  }
  // Fitted frames call accepted directly, with the original surface.
  // Ordinary hands use exactly the mounted test of tabletRoute.submit.
  function ordinary(frame: HandFrame, page: Composed, surface: HandSurface) {
    if (core.store.textSizePct() !== 150 || core.layout().family !== 'ipad') return false;
    if (core.ui().handMoment?.name !== 'rest' || !eligible(core)) {
      clear();
      return false;
    }
    let before = false, drawn = false, after = false;
    frame.submit(page, {
      visible() {
        const now = read();
        const ok = now.frame === frame && now.page === page && !now.stale && surface.visible();
        if (drawn) after = ok; else before = ok;
        return ok;
      },
      render(p) {
        const result = surface.render(p);
        drawn = p === page && result === page;
        return result;
      },
    });
    if (before && drawn && after) accepted(frame, page, surface);
    else clear();
    return true;
  }
  return { clear, down, accepted, ordinary };
}
