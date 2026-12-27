// PC Face uses the keys lesson, but a keys lesson is not a mouse press.
// Retain only a submitted origin; the ordinary hit path still owns the lift.
import { views } from '../data/views';
import { bindHud } from '../ui/bind';
import { arcadeDeparture, firstArcadePick, wideMotion } from '../ui/binders/g2/hand-arcade-wide';
import { demandHand } from '../ui/binders/g2/hand-demand';
import { arcadePickCue } from '../ui/binders/g2/hand-flight';
import { densePickBlock } from '../ui/binders/g2/hand-pick-block';
import { CARD_TOOLS, FIRST_CARD } from '../ui/binders/teach_captions';
import type { Composed } from '../ui/compose';
import { HAND_STANDARD } from '../ui/flow';
import { itemAddress, itemOf } from '../ui/item-art';
import { loadedLayout, type LayoutElement, type LayoutFile } from '../ui/layouts';
import { blockRect, fullComputerBlock, type Rect } from '../ui/window-rule';
import type { Core } from './core';
import { MOUSE_LEFT, MOUSE_MODE } from './inputs/mouse';

const inside = (a: Rect, b: Rect) => a.x >= b.x && a.y >= b.y
  && a.x + a.width <= b.x + b.width && a.y + a.height <= b.y + b.height;
const same = (a: Rect, b: Rect) => (['x', 'y', 'width', 'height'] as const)
  .every(k => Math.abs(a[k] - b[k]) < 1e-7);

// Geometry is shared. Only Reduce Motion forcing the default flash word
// borrows the steady cue; Reduced by itself is not a calm departure.
export function wideKeyBlock(core: Core) {
  const layout = core.layout(), win = core.window(), hand = core.state()?.run.overlay;
  const calm = core.options().reduceMotion, flash = views.hitFlashMostPerS;
  return hand?.kind === 'hand' && hand.handNo === 1 && hand.op === 1 && core.ui().lesson?.device === 'keys'
    && layout.scale === 1 && fullComputerBlock(layout) && win.deviceScale === 1 && !win.touch
    && core.store.textSizePct() === 100 && core.store.setting(MOUSE_MODE) === 'face'
    && (!calm || core.store.setting(flash.ofSetting) === flash.order[0])
    && core.flashing() === flash.order[calm ? 1 : 0];
}

export function wideMouseBlock(core: Core) {
  return !core.options().reduceMotion && wideKeyBlock(core);
}

// The shortcut starts on the portrait, and the kind sits directly
// across its path. Share the title column with the element pill rather
// than moving the well, cutting the flyer or covering either word.
function clearWell(row: LayoutElement): LayoutElement | null {
  const kids = row.children;
  const title = kids?.find(k => k.name.endsWith(' name'))?.box;
  const key = kids?.find(k => k.part === 'key.square' || k.part === 'key.wide');
  const kind = kids?.find(k => k.part === 'pill.dark.plain' && k.name.startsWith('badge '));
  const element = kids?.find(k => k.part === 'pill.pale');
  if (!kids || !title || !key?.box || !kind?.box || !element?.box) return null;
  const marks = [key, kind, element];
  const space = (title[2] - marks.reduce((w, k) => w + k.box![2], 0)) / (marks.length + 1);
  if (space <= 0 || marks.some(k => k.hidden || k.pin || k.clip || k.box![3] > element.box![3])) return null;
  const children = kids.slice();
  let x = title[0] + space;
  for (const k of marks) {
    const [, , w, h] = k.box!;
    children[kids.indexOf(k)] = { ...k, box: [x, element.box[1] + (element.box[3] - h) / 2, w, h] };
    x += w + space;
  }
  return { ...row, children };
}

export function wideDeparture(core: Core, file: LayoutFile, source: LayoutFile, chosen: number) {
  const state = core.state(), ui = core.ui(), hand = state?.run.overlay;
  const hud = loadedLayout('hud', 'hud_wave', 'computer', 100);
  const panel = file.elements.find(e => e.name === 'build strip panel');
  const rows = file.elements.filter(e => e.role === 'row' && e.name.startsWith('card '));
  if (!state || hand?.kind !== 'hand' || !hud || !panel || panel.hidden || panel.part !== 'panel.frame'
      || panel.children?.length !== 1 || panel.children[0].name !== 'build strip'
      || file.elements.some(e => e.part === 'slot.hud' || e.part === 'slot.hud.final')
      || rows.length !== hand.cards.length || rows.some((r, i) => r.name !== 'card ' + hand.cards[i].item)) return null;
  // Bind the actual wave, not the sample centres from the hand strip.
  const gear = structuredClone(hud.elements.filter(e => /^(weapon|relic) slot /.test(e.name)));
  bindHud(gear, state);
  const slots = gear.filter(e => !e.hidden && (e.opacity ?? 1) === 1);
  if (slots.length !== 12 || new Set(slots.map(e => e.name)).size !== slots.length
      || slots.some(e => e.pin !== 'top_left' || e.part !== 'slot.hud' || e.clip || e.role || e.control)) return null;
  const next = arcadeDeparture(file, source, state, ui, core.layout(), slots, hud, rows, false, false, panel);
  if (!next) return null;
  // 037 §14: the receiving stroke needs no flight corridor.
  if (core.options().reduceMotion) {
    if (!ui.handMoment?.parts.slotLit || ui.handMoment.parts.flight !== null) return null;
  } else {
    const at = next.elements.findIndex(k => k.name === rows[chosen].name);
    const clear = at >= 0 && clearWell(next.elements[at]);
    if (!clear) return null;
    next.elements[at] = clear;
  }
  return wideMotion(source, next, state, ui) ?? next;
}

export function mouseLaunch(core: Core, page: Composed, e: PointerEvent, point: { x: number; y: number },
  fromKeys: boolean, native = false) {
  const state = core.state(), h = state?.run.overlay, ui = core.ui(), layout = core.layout(), win = core.window();
  const pct = core.store.textSizePct();
  const calm = core.options().reduceMotion;
  const mode = core.store.setting(MOUSE_MODE);
  const dense = (pct === 125 || ((pct === 150 || pct === 100) && !calm && h?.kind === 'hand' && h.handNo === 1
    && h.op === 1 && e.pointerType === 'mouse' && e.button === MOUSE_LEFT)) && densePickBlock(layout, win, pct);
  const plain = dense && pct === 100;
  const wide = wideMouseBlock(core)
    && page.items.some(k => k.kind !== 'text' && k.alpha === 1 && k.piece?.part === 'pill.dark');
  const returning = plain && !!ui.lessonsSeen?.includes(FIRST_CARD);
  if (!state || h?.kind !== 'hand' || (h.handNo !== 1 && h.handNo !== 2) || h.op !== 1
      || h.level !== h.handNo + 1 || state.stats.cards !== h.handNo - 1 || state.xp.handsShown !== h.handNo
      || state.xp.level !== h.level || state.xp.handQueue.length || state.run.gateTick < h.inputFrom
      || state.meta.start.loan != null || state.build.weapons.length !== h.handNo || state.build.relics.length
      || state.build.weapons.some(w => w.rank !== 1) || h.cards.length !== 3
      || h.cards.some(c => !c.item || !c.isNew || c.rank !== 1 || c.held || (c.kind !== 'weapon' && c.kind !== 'relic'))
      || ui.handMoment?.name !== 'rest' || !!ui.lessonsSeen?.includes(CARD_TOOLS) !== (returning || (dense && h.handNo === 2))
      || !!ui.lessonsSeen?.includes(FIRST_CARD) !== (returning || h.handNo === 2)
      || (!dense && !wide && (layout.scale !== 0.5 || !fullComputerBlock(layout) || win.touch || win.deviceScale !== 1))
      || !e.isPrimary || e.buttons !== 1 || !Number.isSafeInteger(e.pointerId) || e.pointerId <= 0) return null;
  // From the native keyboard hover, use the same strip and cue exchange
  // as a key lift. Only the dense default needs the compact pass below.
  const nativeDefault = !dense && pct === 100 && (fromKeys || wide) && h.handNo === 1
    && (!calm || native) && e.pointerType === 'mouse' && e.button === MOUSE_LEFT;
  if (!dense && !nativeDefault && pct !== 150 && !(pct === 125 && fromKeys && h.handNo === 1)) return null;
  const porch = !dense && !wide && h.handNo === 1 && !fromKeys;
  const pointer = e.pointerId, turns = core.turnsLaid(), cards = h.cards.slice();
  const hits = page.controls.filter(({ unseen, hit: r }) => !unseen && point.x >= r.x && point.y >= r.y
    && point.x < r.x + r.width && point.y < r.y + r.height);
  const row = hits[0];
  if (hits.length !== 1 || !row.enabled || ((dense || nativeDefault) && !same(row.drawn, row.hit))) return null;
  const chosen = cards.findIndex((c, i) => row.id === 'card:' + i && row.name === 'card ' + c.item);
  const card = cards[chosen];
  if (!card?.item || (!dense && card.kind !== 'weapon') || state.build.weapons.some(w => w.item === card.item)) return null;
  const address = itemAddress(card.item);
  const portrait = (items: Composed['items']) => items.filter(k => k.kind !== 'text' && k.art?.address === address
    && k.alpha === 1 && k.art.fit === 'contain' && !k.art.darken && !k.turn && !k.fade && !k.ends
    && inside(k.rect, row.drawn) && (!k.clip || inside(k.rect, k.clip)));
  const launch = portrait(page.items);
  if (launch.length !== 1) return null;
  const origin = { ...launch[0].rect };
  const stamp = () => JSON.stringify([h, state.xp, state.build, state.charges, ui.handChain, ui.lessonsSeen, core.bindings()]);
  const initial = stamp();
  const live = () => core.state() === state && state.run.overlay === h && core.ui() === ui
    && core.window() === win && core.layout() === layout && turns === core.turnsLaid()
    && core.screen().id === HAND_STANDARD.id && core.screen().moment === HAND_STANDARD.moment
    && core.store.textSizePct() === pct && core.store.setting(MOUSE_MODE) === mode && (native || mode === 'face')
    && core.options().reduceMotion === calm && (!calm || dense || native)
    && core.flashing() === views.hitFlashMostPerS.order[calm ? 1 : 0]
    && !core.fixed() && !core.holding() && !core.halted() && !core.asking() && !core.banner() && !core.fading()
    && core.review === null && !core.refused() && !core.formRefused() && !state.run.pause && !state.run.end
    && !state.run.frozen && !h.banishAsk && (ui.lesson?.device === 'keys' || (native && mode === 'steer'
      && (ui.lesson?.device === 'mouse_point' || ui.lesson?.device === 'mouse_hold')))
    && !ui.controllerLost && !ui.handDetail
    && ui.handMode === 'pick' && ui.handOpen == null && cards.every((c, i) => c === h.cards[i]) && stamp() === initial;
  if (!live()) return null;

  return (up: PointerEvent, id: string, items: Composed['items'], fitted: boolean) => {
    if (id !== row.id || porch !== fitted || up.pointerType !== 'mouse' || !up.isPrimary || up.buttons !== 0
        || ((native || pct === 100) && up.button !== MOUSE_LEFT) || up.pointerId !== pointer || !live() || ui.handMoment?.name !== 'rest') return null;
    const held = portrait(items);
    if (held.length !== 1 || !same(origin, held[0].rect)) return null;
    const gate = state.run.gateTick;
    let last = -1;
    const project = (file: LayoutFile, source: LayoutFile, departing: boolean) => {
      const m = ui.handMoment;
      if (!live() || (porch || (dense && !plain)) !== departing || ui.handFocus || state.run.gateTick !== gate
          || source !== loadedLayout(HAND_STANDARD.id, HAND_STANDARD.moment, 'computer', pct)
          || m?.name !== 'choice' || m.by !== 'pick' || m.chosen !== chosen || m.parts.slotLit !== calm || m.parts.swap
          || m.step === null || m.step < last || m.before?.length !== cards.length
          || cards.some((c, i) => c !== m.before![i])) return null;
      // Default Text still has its strip and legacy cue. Replace those
      // together only here, after the matching lift, not in the rest fit.
      // The larger dense projection already carries compact rows and caption,
      // just as the fitted mouse opening already has its own rows.
      // The ordinary opening and Guild return use their native projection,
      // and must still match the submitted picture at the accepted lift.
      const next = wide ? wideDeparture(core, file, source, chosen)
        : plain ? firstArcadePick(file, layout, state, ui, source, pct, null, win, 'mouse')
        : porch || dense ? file : firstArcadePick(file, layout, state, ui, source, pct,
          pct === 150 ? (calm ? 'calm' : 'full') : null, undefined, native ? 'native' : false);
      if (!next) return null;
      const rows = next.elements.filter(k => k.role === 'row' && k.name === row.name);
      const face = rows[0], pictures = face?.children?.filter(k => k.picture && itemOf(k.picture) === card.item);
      if (rows.length !== 1 || !face.box || face.pin || pictures?.length !== 1 || !pictures[0].box || pictures[0].pin) return null;
      const [dx, dy, width, height] = pictures[0].box;
      if (!same(origin, blockRect(layout, { x: face.box[0] + dx, y: face.box[1] + dy, width, height }))) return null;
      last = m.step;
      if (plain) {
        const compact = demandHand(next, state, ui, 100);
        return compact === next ? null : compact;
      }
      if (!porch && !dense) return next;
      const hud = loadedLayout('hud', 'hud_wave', 'computer', pct);
      const gear = file.elements.filter(k => k.part === 'slot.hud' || k.part === 'slot.hud.final');
      if (!hud || gear.length !== 12 || file.elements.some(k => / (in flight|settled|slot lit)$/.test(k.name))) return null;
      const cue = arcadePickCue(m, state, layout, gear, face, hud);
      return cue && { ...file, elements: [...file.elements, ...cue] };
    };
    // A late key cannot supply the native large calm stroke. Keep its
    // verified mouse projection, without treating the hand as dense.
    return { dense, project, keepsOnKey: dense || (native && pct === 150 && calm) };
  };
}
