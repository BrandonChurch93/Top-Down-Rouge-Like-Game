// 037:6,12. A smaller, fully fitted tablet can start without a native
// Tracery landing, or reflow its lessons after a resize. Neither fact is a
// press. Observe only its live submission; leave taps, credit and the grant
// with their existing owners. No native, redraw, chain or calm replacement.
import { settingNumber } from '../data/index';
import { ticksOf } from '../sim/contract/ticks';
import { bindHud, each } from '../ui/bind';
import { centredTablet, generatedHudTarget, strip } from '../ui/binders/g2/hand-cloister-rows';
import { flightArtBox, settledPicture } from '../ui/binders/g2/hand-flight';
import type { Composed } from '../ui/compose';
import { HAND_STANDARD } from '../ui/flow';
import { topFileOf } from '../ui/hud-top';
import { composedPicture, itemAddress, itemOf } from '../ui/item-art';
import { loadedLayout, type LayoutElement as E, type LayoutFile as File } from '../ui/layouts';
import { SLOT_PART } from '../ui/strip-words';
import { designBox, layoutWindow, pinnedRect, referenceSize, type Rect } from '../ui/window-rule';
import { platesOf } from '../ui/binders/teach_captions';
import type { Core } from './core';
import type { HandFrame, HandSurface } from './hand-submit';
import type { terrace, terraceTouch } from './hand-terrace';

type Draw = Parameters<typeof terrace>[1];
type Input = ReturnType<Draw['command']>;
type Live = Pick<Draw, 'frame' | 'page'> & { stale: boolean; input: Input };
type Cross = (from: number[], to: number[], floor: number, rim: number, t: number) => number[];
type Pose = (file: File, d: Draw, rest: File) => E[] | null;
type Carry = (file: File, d: Draw, cross: Cross, pose: Pose) => File | null;
const carries = new WeakMap<Core, Carry>();
const presses = new WeakMap<Core, (draw: Draw) => File | null>();
const projected = new WeakMap<HandFrame, File>();
const slot = (e: E) => /^(weapon|relic) slot \d+$/.test(e.name);
const box = (r: Rect) => [r.x, r.y, r.width, r.height];
const rect = ([x, y, width, height]: number[]): Rect => ({ x, y, width, height });
const inside = (a: Rect, b: Rect) => a.width > 0 && a.height > 0 && a.x >= b.x && a.y >= b.y
  && a.x + a.width <= b.x + b.width && a.y + a.height <= b.y + b.height;
const finger = (i: Input) => !i.mixed && i.lastDevice === 'pointer' && i.fingerLast;
const stamp = JSON.stringify;

// Only the proved reflow of a native pair can use a denser window.
// Cold starts and other tablet selectors retain their existing bounds.
export function denseRefit(core: Core) {
  const layout = core.layout(), win = core.window();
  return win.touch && win.width > win.height && win.deviceScale === referenceSize('ipad').pxPerPt
    && layout.family === 'ipad' && layout.scale < 1 && !core.windowPending()
    && stamp(layout) === stamp(layoutWindow(win))
    && layout.block.width === layout.safe.width && layout.block.height === layout.safe.height;
}

export function rememberRefit(frame: HandFrame, laid: File) {
  projected.set(frame, laid);
}

export function fittedPress(d: Draw) {
  return presses.get(d.core)?.(d);
}

function opening(core: Core, refit: boolean) {
  const layout = core.layout(), win = core.window(), pct = core.store.textSizePct();
  if (layout.family !== 'ipad' || layout.scale >= 1 || ![100, 125, 150].includes(pct)
      || !(centredTablet({ layout, window: win }) || (refit && pct !== 150 && denseRefit(core)))
      || layout.block.width !== layout.safe.width
      || layout.block.height !== layout.safe.height || core.windowPending()) return null;
  const ui = core.ui(), state = core.state(), h = state?.run.overlay;
  if (!state || h?.kind !== 'hand' || h.level !== 2 || h.handNo !== 1 || h.op !== 1 || h.banishAsk !== null
      || state.xp.handsShown !== 1 || state.xp.level !== h.level || state.xp.handQueue.length || state.xp.held
      || state.build.banished.length || state.run.gateTick < h.inputFrom || state.run.frozen || state.run.pause
      || state.run.end || h.cards.length !== settingNumber('hand_size') || h.cards.some(c => !c.item || !c.isNew
        || c.rank !== 1 || c.held || (c.kind !== 'weapon' && c.kind !== 'relic'))
      || ui.controllerLost || ui.lesson?.device !== 'touch' || ui.handMode !== 'pick' || ui.handDetail || ui.handFocus
      || (ui.handOpen != null) !== (pct === 150) || core.options().reduceMotion || core.review || core.fixed()
      || core.halted() || core.asking() || core.holding() || core.banner() || core.fading() || core.refused()
      || core.formRefused() || core.screen().id !== HAND_STANDARD.id || core.screen().moment !== HAND_STANDARD.moment
      || state.charges.reroll !== settingNumber('starting_rerolls')
        + (state.meta.start.purchases.extraReroll ? settingNumber('extra_reroll_charges') : 0)) return null;
  const source = loadedLayout(HAND_STANDARD.id, HAND_STANDARD.moment, 'ipad', pct);
  return source && { layout, win, pct, ui, state, h, source };
}

// At 100% the ordinary choice brings back the sample strip. Remove that
// precise panel and its one matching outgoing copy together, or neither.
function rowsOf(file: File, slots: E[], legacy: boolean, item: string): E[] | null {
  const roots = file.elements, panels = roots.filter(strip);
  const cues = [...each(roots)].filter(e => / (settled|in flight|slot lit)$/.test(e.name));
  if (!legacy) return !panels.length && !cues.length && stamp(roots.filter(slot)) === stamp(slots) ? roots : null;
  const panel = panels[0], cue = cues[0];
  if (panels.length !== 1 || panel.part !== 'panel.frame' || panel.children?.[0]?.name !== 'build strip'
      || roots.some(slot) || cues.length > 1 || (cue && (!roots.includes(cue) || !cue.name.endsWith(' in flight')
        || !cue.picture || itemOf(cue.picture) !== item))) return null;
  return roots.flatMap(e => e === panel ? structuredClone(slots) : e === cue ? [] : [e]);
}

function launch(live: NonNullable<ReturnType<typeof opening>>, core: Core, page: Composed, rest: File | undefined,
    point: Parameters<typeof terraceTouch>[4], input: Input) {
  const { layout, win, pct, ui, state, h, source } = live;
  const hits = page.controls.filter(({ hit: b, unseen }) => !unseen && point.x >= b.x && point.x < b.x + b.width
    && point.y >= b.y && point.y < b.y + b.height);
  const row = hits[0];
  if (hits.length !== 1 || !row.enabled || !row.id.startsWith('card:') || !inside(row.drawn, layout.safe)) return;
  const chosen = h.cards.findIndex((_, i) => row.id === 'card:' + i), card = h.cards[chosen];
  if (!card?.item || row.name !== 'card ' + card.item || (pct === 150 && ui.handOpen !== chosen)) return;
  const item = card.item, address = itemAddress(item);
  const faces = page.items.filter(i => i.kind !== 'text' && i.art?.address === address && i.art.fit === 'contain'
    && !i.art.darken && i.alpha === 1 && inside(i.rect, row.drawn) && (!i.clip || inside(i.rect, i.clip)));
  const hud = pct === 100 ? topFileOf(layout, pct) : source;
  if (faces.length !== 1 || !hud || hud.text_scale !== source.text_scale || hud.shape !== source.shape) return;
  const slots = structuredClone(hud.elements.filter(slot));
  bindHud(slots, state);
  const target = generatedHudTarget(slots, state, card);
  const shown = page.items.filter(i => i.kind !== 'text' && i.piece?.part === SLOT_PART && i.alpha > 0);
  if (!target || target.pin !== 'top_left' || slots.length !== 12 || shown.length !== slots.length
      || slots.some((s, i) => !s.box || s.pin !== 'top_left' || s.hidden || s.part !== SLOT_PART
        || shown[i].alpha !== 1 || !inside(shown[i].rect, layout.safe)
        || stamp(box(pinnedRect(layout, rect(s.box), 'top_left'))) !== stamp(box(shown[i].rect)))) return;
  const host = slots.findIndex(s => stamp(s.box) === stamp(target.about));
  if (host < 0 || slots[host].children || slots[host].picture || page.items.some(i => i.kind !== 'text'
      && i.alpha > 0 && (i.art || i.piece?.part === 'pips') && inside(i.rect, shown[host].rect))) return;
  // Invert the HUD's pin, NOT the rounded block origin. Moving and settled
  // copies now use the same anchor even when the hand is a fraction off.
  const origin = designBox(layout.family), k = layout.pxPerUnit, b = faces[0].rect;
  const from = [origin.x + (b.x - layout.safe.x) / k, origin.y + (b.y - layout.safe.y) / k,
    b.width / k, b.height / k];
  const rim = origin.y + (row.drawn.y - layout.safe.y) / k;
  const floor = Math.max(...slots.map(s => s.box![1] + s.box![3]));
  const art = { name: row.name + ' art', picture: composedPicture(item) };
  const cards = h.cards.slice(), turns = core.turnsLaid();
  const key = () => stamp([h, state.build, state.charges, state.xp, layout, win, ui.handOpen, ui.handChain,
    ui.lessonsSeen, core.flashing()]);
  const saved = key();
  let last = -1, gate: number | undefined, before: object | undefined;
  const current = (d: Draw) => opening(core, !!rest)?.source === source && core.window() === win && core.layout() === layout
    && turns === core.turnsLaid() && core.state() === state && core.ui() === ui && state.run.overlay === h && saved === key()
    && d.facts === ui && d.state === state && d.room.file === source && !d.field && !d.caption
    && d.view === core.view() && d.flashing === core.flashing() && (!rest || core.handSubmittedPair())
    && cards.every((c, i) => h.cards[i] === c);
  const carry: Carry = (file, d, cross, pose) => {
    const m = ui.handMoment, now = d.command();
    if (!current(d) || file === source || file.elements === source.elements
        || file.screen_id !== source.screen_id || file.shape !== source.shape || file.text_scale !== source.text_scale
        || !finger(now) || now.rest || now.taps !== input.taps || now.taps.other(NaN)
        || m?.name !== 'choice' || m.by !== 'pick' || m.chosen !== chosen || m.parts.slotLit || m.parts.swap !== null
        || !m.before || (before && before !== m.before) || m.before.length !== cards.length
        || cards.some((c, i) => m.before![i] !== c) || m.parts.cards.length !== cards.length
        || m.step === null || !Number.isInteger(m.step) || m.step < 0 || m.step < last
        || m.steps !== ticksOf(settingNumber('level_up_choice_s')) || m.step >= m.steps
        || (gate !== undefined && gate !== state.run.gateTick)) return null;
    const roots = rest ? pose(file, d, rest) : rowsOf(file, slots, pct === 100, item);
    if (!roots || [...each(roots)].filter(e => e.part === SLOT_PART).length !== slots.length
        || (rest && stamp(roots.filter(slot)) !== stamp(slots))) return null;
    before = m.before;
    last = m.step;
    gate = state.run.gateTick;
    const t = m.parts.flight;
    if (m.step < ticksOf(settingNumber('level_up_choice_fly_from_s'))) return { ...file, elements: roots };
    if (t === null) {
      const settled = settledPicture(m, state, roots, hud, art, target);
      return settled && { ...file, elements: [...roots, settled] };
    }
    const to = flightArtBox(m, state, roots, hud, art, target);
    if (!to) return null;
    const s = t * t * (3 - 2 * t);
    const path = pct === 100 ? cross(from, to, floor, rim, t) : from.map((v, i) => v + (to[i] - v) * s);
    return { ...file, elements: [...roots, { name: art.name + ' in flight', picture: art.picture,
      fit: 'contain', box: path, pin: target.pin }] };
  };
  return { carry, current, id: row.id };
}

export function fittedPick(file: File, d: Draw, cross: Cross, pose: Pose) {
  const result = carries.get(d.core)?.(file, d, cross, pose);
  if (!result) carries.delete(d.core);
  return result;
}

// Wrap the existing submission, not a fresh controlAt composition. Observe
// the very same return value; a failed observation never changes a hit.
export function fittedWitness(core: Core, read: () => Live) {
  let shown: (() => { page: Composed; rest?: File } | null) | undefined;
  let held: ((input: Input) => boolean) | undefined;
  function clear() {
    shown = held = undefined;
    presses.delete(core);
    if (core.ui().handMoment?.name !== 'choice') carries.delete(core);
  }
  function watch(frame: HandFrame, page: Composed, surface: HandSurface) {
    shown = undefined;
    const rest = projected.get(frame);
    const live = opening(core, !!rest || presses.has(core));
    if (!live || live.ui.handMoment?.name !== 'rest') { clear(); return; }
    const current = () => {
      const now = read();
      return !now.stale && now.frame === frame && now.page === page && frame.current(live.source, page);
    };
    let drawn = false, before = false, after = false;
    const observed: HandSurface = {
      visible() {
        const visible = surface.visible();
        if (drawn) after = visible; else before = visible;
        return visible;
      },
      render(p) {
        const result = surface.render(p);
        drawn = p === page && result === page;
        return result;
      },
    };
    return { observed, finish() {
      if (!before || !drawn || !after || !current() || !surface.visible()) return clear();
      const input = read().input;
      if (input.rest) {
        if (!held?.(input)) clear();
      } else {
        clear();
        const proof = stamp(page);
        shown = () => current() && surface.visible() && stamp(page) === proof ? { page, rest } : null;
      }
    } };
  }
  function down(event: Parameters<typeof terraceTouch>[1], point: Parameters<typeof terraceTouch>[4]) {
    const picture = shown?.();
    clear();
    const { input } = read();
    if (!picture || !event.isPrimary || event.pointerType !== 'touch' || !finger(input) || input.rest || input.taps.other(NaN)) return;
    const { page, rest } = picture;
    const live = opening(core, !!rest);
    if (!live || live.ui.handMoment?.name !== 'rest') return;
    const start = launch(live, core, page, rest, point, input);
    if (!start) return;
    const pointer = event.pointerId;
    held = now => {
      const tap = now.taps.waiting(pointer);
      return finger(now) && now.taps === input.taps && now.rest?.pointer === pointer && now.rest.enabled
        && now.rest.id === start.id && tap?.id === start.id && tap.x === point.x && tap.y === point.y;
    };
    // Keep the submitted pose for this contact only. A fresh ordinary
    // receipt owns any lesson depths; never copy the idle frame's proof.
    if (rest) presses.set(core, d => {
      const now = d.command();
      if (!held?.(now) || now.taps.other(pointer) || !start.current(d) || d.facts.handMoment?.name !== 'rest') return null;
      const laid = structuredClone(rest);
      for (const { lines } of platesOf(laid.elements)) for (const line of lines) delete line.depth;
      return laid;
    });
    carries.set(core, start.carry);
  }
  return { clear, down, watch };
}
