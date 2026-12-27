// Screen 15:899,907. Detached, after the live hand binding, before its
// content key. The ordinary source, controls, submit and close own the deal.
import { views } from '../data/views';
import { firstHandLesson, handRoomPct } from '../ui/binders/first-hand-lesson';
import type { Roomed } from '../ui/binders/g2/banner-room';
import { arcadeDeparture, firstArcadePick, wideArcade, wideMotion } from '../ui/binders/g2/hand-arcade-wide';
import { mixedCaption } from '../ui/binders/g2/hand-balcony';
import { demandHand } from '../ui/binders/g2/hand-demand';
import { guildReturnRest, padLegends } from '../ui/binders/g2/hand-guild';
import { densePickBlock, fullPickBlock } from '../ui/binders/g2/hand-pick-block';
import { mouseTympanum } from '../ui/binders/g2/hand-tympanum';
import { vaultHand } from '../ui/binders/g2/hand-vault';
import { handCards } from '../ui/binders/hand-parts';
import { fitOpeningRims } from '../ui/binders/level_up';
import { CARD_TOOLS, FIRST_CARD, HAND_MOMENTS, platesOf } from '../ui/binders/teach_captions';
import { compose, type Composed, type ComposeOptions } from '../ui/compose';
import { HAND_STANDARD, type ScreenNow } from '../ui/flow';
import inputs from '../ui/lay-hand.inputs.json';
import { RANK_WORDS } from '../ui/hand-moment';
import { loadedLayout, type LayoutFile } from '../ui/layouts';
import { needOf } from '../ui/own-words';
import { LiveLesson, type BayButtons } from '../ui/run-moments';
import { kitInset } from '../ui/sheet-inset';
import { referenceSize, unitsPerPt, type Rect } from '../ui/window-rule';
import { words } from '../ui/words';
import type { Core } from './core';
import { wideDeparture, wideKeyBlock, wideMouseBlock } from './hand-mouse-flight';
import { handPorch, leavingPorch, pcButtons } from './hand-porch';
import { ownButtons, PAD, padCap, padPlace } from './inputs/gamepad';
import { capCode, ownKeys, QUICKS, ROW } from './inputs/keyboard';
import type { Tap } from './inputs/tap';

interface Portico {
  core: Core;
  screen: ScreenNow;
  room: Roomed;
  carried: LayoutFile;
  state: ReturnType<Core['state']>;
  ui: ReturnType<Core['ui']>;
  layout: ReturnType<Core['layout']>;
  view: unknown;
  flashing: string;
  options: ComposeOptions;
  keyboard?: () => { lastDevice: 'keys' | 'pad' | 'pointer'; mixed: boolean };
  mouseEntrance?: () => boolean;
  xbox?: boolean;
  submittedXbox?: boolean;
  // False only on a rejected mixed-choice projection. Only an accepted
  // key lift can carry a keyboard departure across a change of reading.
  keyChoice?: boolean;
  padChoice?: boolean;
  // A mouse may continue an already submitted Guild return. It cannot
  // start one, issue a keyboard receipt or project a first-hand landing.
  densePointer?: boolean;
  compactMouseChoice?: boolean;
  nativeMouse?: boolean;
  ordinaryMouse?: (page: LayoutFile) => void;
  denseRest?: () => void;
  mouse?: () => {
    lastDevice: 'keys' | 'pad' | 'pointer'; fingerLast: boolean; clear: boolean;
    held: { id: string; page: Composed | null } | null;
  };
  contact: {
    rest: { pointer: number; id: string; enabled: boolean };
    tap: Tap | null;
    previous: Composed | null;
  } | null;
}

// Continue only a lesson which already stood on the landing. Reading help
// can change its bay; nothing about an outstanding tap may change.
function continues({ contact, screen }: Portico, page: Composed) {
  if (!contact) return true;
  const { previous, rest, tap } = contact;
  if (!previous || !tap || tap.id !== rest.id || tap.pointer !== rest.pointer
      || tap.screen !== screen.id + '/' + screen.moment
      || JSON.stringify(previous.controls) !== JSON.stringify(page.controls)) return false;
  const landing = page.controls.filter(c => !c.unseen && c.id === tap.id && c.enabled === rest.enabled
    && tap.x >= c.hit.x && tap.x < c.hit.x + c.hit.width && tap.y >= c.hit.y && tap.y < c.hit.y + c.hit.height);
  return landing.length === 1 && previous.depths?.some(({ name, from, to }) =>
    name.startsWith('carried hand lesson/') && name.endsWith('/' + CARD_TOOLS)
    && previous.items.slice(from, to).some(i => i.kind === 'text' && i.alpha > 0 && i.color.alpha > 0
      && i.text.replace(/\s+/g, ' ').trim() === words(CARD_TOOLS)));
}

// 037:2(c),4. The standard second deal has no pending plate here. Keep the
// New rim tag and five pips; never infer a badge from another card or a read.
function secondCaption({ core, state, ui, screen, carried, layout, options, contact }: Portico): LayoutFile {
  const h = state?.run.overlay, m = ui.handMoment;
  if (!state || h?.kind !== 'hand' || h.handNo !== 2 || h.op !== 1 || h.cards.length !== 3
      || h.banishAsk !== null || h.level !== state.xp.level || state.xp.handsShown !== h.handNo
      || state.run.end || state.run.pause || state.run.frozen || state.run.gateTick < h.inputFrom
      || screen.moment !== HAND_STANDARD.moment || core.review !== null || contact || ui.handDetail
      || ui.lesson?.device !== 'keys' || !ui.lessonsSeen?.includes(FIRST_CARD) || !ui.lessonsSeen.includes(CARD_TOOLS)
      || m?.name !== 'rest' || m.before || m.parts.swap || firstHandLesson(state, ui) !== null) return carried;
  const live = LiveLesson.geometry(ui.lesson, state, ui);
  if (!live || live.layout !== layout || live.window !== core.window() || live.textPct !== 125) return carried;
  const rows = handCards(carried.elements), text = words('run.card.badge_new');
  if (rows.length !== h.cards.length || !text.trim() || text !== words('run.card.rank_new')) return carried;
  const elements = carried.elements.slice();
  let page: Composed | undefined;
  for (const [i, row] of rows.entries()) {
    const card = h.cards[i], at = elements.indexOf(row), kids = row.children ?? [];
    if (at < 0 || row.name !== 'card ' + (card.item ?? card.kind)) return carried;
    if (!card.isNew || !card.item || card.held || card.item === state.meta.start.loan) continue;
    const tags = kids.filter(k => k.text_key === 'run.card.badge_new' && !k.hidden && k.part);
    const ranks = kids.filter(k => k.text_key === 'run.card.rank_new' && !k.hidden && RANK_WORDS.test(k.name));
    const rank = ranks[0];
    if (tags.length !== 1 || ranks.length !== 1 || rank.text !== undefined || rank.children || rank.icon
        || rank.part || rank.control) continue;
    // Compose owns the overhangs: only this row's children crossing its
    // edge are in over. The focus ring goes underneath those items.
    page ??= compose(carried, layout, options);
    const own = page.controls.find(c => c.id === 'card:' + i && c.name === row.name && !c.unseen);
    const ink = own?.over.filter(k => k.kind === 'text' && k.text === text && k.alpha > 0
      && k.color.alpha > 0 && k.sizePx > 0 && !k.clip && !k.fade && !k.ends);
    if (ink?.length !== 1) continue;
    const r = ink[0].rect, safe = layout.safe;
    if (r.x < safe.x || r.y < safe.y || r.x + r.width > safe.x + safe.width || r.y + r.height > safe.y + safe.height) continue;
    elements[at] = { ...row, children: kids.map(k => k === rank ? { ...k, hidden: true } : k) };
  }
  return elements.some((e, i) => e !== carried.elements[i]) ? { ...carried, elements } : carried;
}

// Face leaves the lesson's device at keys on a non-touch PC. The actual
// pointer chooses the reading, never the key ring or a synthetic landing.
function mouseReading(input: Portico): LayoutFile {
  const { core, layout, state, ui, room, carried, screen, view, flashing, mouse } = input;
  if (!mouse || !state || !ui.lesson || ui.lesson.device !== 'keys' || core.window().touch
      || core.review !== null || screen.moment !== HAND_STANDARD.moment || ui.handDetail) return carried;
  const live = LiveLesson.geometry(ui.lesson, state, ui);
  if (!live || live.layout !== layout || live.window !== core.window() || live.textPct !== 150) return carried;
  const held = mouse().held, hand = state.run.overlay, focus = ui.handFocus;
  const lesson = (m: string, size = live.textPct) => loadedLayout('teach_captions', m, layout.family, size);
  const first = lesson(HAND_MOMENTS.first), second = lesson(HAND_MOMENTS.second);
  const base = lesson(HAND_MOMENTS.first, handRoomPct());
  const current = () => {
    const now = mouse();
    return now.lastDevice === 'pointer' && now.fingerLast === false && now.clear === true
      && now.held?.id === held?.id && now.held?.page === held?.page
      && core.state() === state && core.ui() === ui && core.layout() === layout && core.window() === live.window
      && state.run.overlay === hand && ui.handFocus === focus && core.store.textSizePct() === 150;
  };
  if (!current()) return carried;
  const next = mouseTympanum({ screen, source: room.file, sibling: room.sibling, carried, state, ui,
    layout, first, second, base, view, flashing, bindings: core.bindings(), capCode, ownKeys,
    owner: 'pointer', ring: null, clear: true, pressed: !!held, current });
  if (!next) return carried;
  if (held) {
    // No switch from stock under a down. A moving hover can change the
    // reading, not one of the original targets or a badge above an edge.
    const previous = held.page;
    if (!previous || !held.id.startsWith('card:') || previous.controls.filter(c =>
      c.id === held.id && c.enabled && !c.unseen).length !== 1) return carried;
    const targets = (p: Composed) => JSON.stringify(p.controls.map(c =>
      [c.id, c.name, c.hit, c.drawn, c.enabled, c.unseen, c.over.map(k => k.rect)]));
    if (targets(previous) !== targets(compose(next, layout, input.options))) return carried;
  }
  return current() ? next : carried;
}

// The wider reading declined. Only decorate the untouched settled deal;
// a plate cannot own a target, move a launch point or issue its own credit.
function largeLesson(input: Portico, ordinary: LayoutFile, pad = false, pointer = false): LayoutFile {
  const { core, layout, screen, state, ui, options } = input;
  const keys = input.keyboard?.(), h = state?.run.overlay, m = ui.handMoment;
  if ((pointer ? !input.ordinaryMouse || !input.mouse || keys?.lastDevice !== 'pointer'
      : keys?.lastDevice !== (pad ? 'pad' : 'keys') || keys.mixed || input.mouse)
      || input.contact || core.review !== null
      || screen.moment !== HAND_STANDARD.moment || !ui.lesson || ui.handDetail
      || (ui.lesson.device !== (pad ? 'controller' : 'keys') && !(pointer && input.nativeMouse
        && (ui.lesson.device === 'mouse_point' || ui.lesson.device === 'mouse_hold')))
      || ui.handOpen != null || ui.handLessonBefore || (ui.handFocus && !('card' in ui.handFocus))
      || !state || h?.kind !== 'hand' || (h.handNo !== 1 && h.handNo !== 2) || h.op !== 1 || h.banishAsk !== null
      || h.level !== h.handNo + 1 || state.xp.level !== h.level || state.xp.handsShown !== h.handNo
      || state.xp.handQueue.length || state.run.end || state.run.pause || state.run.frozen || state.run.gateTick < h.inputFrom
      || ui.handChain?.from !== 1 || ui.handChain.to !== 1 || m?.name !== 'rest' || m.before || m.parts.swap
      || m.chosen !== null || m.parts.tools !== 1 || m.parts.cards.length !== 3
      || m.parts.cards.some(c => c.rise !== 1 || c.light !== 1 || c.fall !== 0 || c.pulse !== null)
      || h.cards.length !== 3 || h.cards.some(c => !c.item || c.held || (c.kind !== 'weapon' && c.kind !== 'relic')
        || (h.handNo === 1 && !c.isNew))
      || !h.cards.some(c => c.kind === 'weapon') || (!pad && !h.cards.some(c => c.kind === 'relic'))
      || ordinary.screen !== input.room.file.screen || ordinary.shape !== 'computer' || ordinary.text_scale !== 1.5
      || 'lessonLane' in ordinary || platesOf(ordinary.elements).length) return ordinary;
  const live = LiveLesson.geometry(ui.lesson, state, ui);
  if (!live || live.layout !== layout || live.window !== core.window() || live.textPct !== 150
      || live.window.touch) return ordinary;
  // Allow one device pixel per side of the centred deal. Test the
  // unrounded excess first: a larger offset can round back to one.
  const { widthPx: w, heightPx: hPx, scale, safe, block } = layout, ref = referenceSize('computer');
  const excess = w * ref.height - hPx * ref.width;
  if (!densePickBlock(layout, live.window) && (live.window.deviceScale !== 1
      || !Number.isInteger(w) || !Number.isInteger(hPx) || excess < -2 * ref.width || excess > 2 * ref.height
      || scale !== Math.min(w / ref.width, hPx / ref.height) || layout.pxPerUnit !== scale || scale < 0.5 || scale >= 1
      || Object.values(layout.insetsPx).some(v => v !== 0) || safe.x || safe.y || safe.width !== w || safe.height !== hPx
      || block.width !== ref.width * scale || block.height !== ref.height * scale
      || block.x !== Math.round((w - block.width) / 2) || block.y !== Math.round((hPx - block.height) / 2))) return ordinary;
  const first = h.handNo === 1, due = firstHandLesson(state, ui);
  if (!due || (first ? due.moment !== HAND_MOMENTS.first || due.keys.length !== 2
      || due.keys[0] !== FIRST_CARD || due.keys[1] !== CARD_TOOLS
    : due.moment !== HAND_MOMENTS.second || due.keys.length !== 1 || due.keys[0] !== CARD_TOOLS
      || !ui.lessonsSeen?.includes(FIRST_CARD))) return ordinary;
  const held = loadedLayout('teach_captions', due.moment, layout.family, 150);
  const base = loadedLayout('teach_captions', HAND_MOMENTS.first, layout.family, handRoomPct());
  const plate = held && base && mixedCaption(ordinary, held, base, first);
  if (!plate) return ordinary;
  const next = { ...ordinary, elements: [...ordinary.elements, plate] };
  const page = compose(next, layout, options);
  const area = page.items.find(i => i.kind === 'rect' && i.piece?.part === plate.part && i.alpha > 0)?.rect;
  if (!area || area.x < 0 || area.y < 0 || area.x + area.width > w || area.y + area.height > hPx) return ordinary;
  const gap = inputs.rule.rows_clear_pt * unitsPerPt(layout.family) * layout.pxPerUnit;
  const clear = (r: Rect) => area.x + area.width + gap <= r.x || r.x + r.width + gap <= area.x
    || area.y + area.height + gap <= r.y || r.y + r.height + gap <= area.y;
  if (!page.controls.every(c => clear(c.hit) && clear(c.drawn) && c.over.every(i => clear(i.rect)))) return ordinary;
  const labels = page.items.filter(i => i.kind === 'text' && i.text.replace(/\s+/g, ' ').trim() === words(due.keys[0]));
  const label = labels[0];
  if (labels.length !== 1 || label?.kind !== 'text' || !label.alpha || !label.color.alpha || label.clip
      || (label.fit ?? 1) !== 1 || (label.told?.length ?? 1) !== (first ? 1 : 2)
      || label.rect.x < area.x || label.rect.y < area.y || label.rect.x + label.rect.width > area.x + area.width
      || label.rect.y + label.rect.height > area.y + area.height) return ordinary;
  return next;
}

// PC125 has no held PC150 button receipt. Read the current hand bindings
// without borrowing an attachment, a lesson credit or a departure from it.
function denseLegends(core: Core, file: LayoutFile): LayoutFile | null {
  const { prompts, controller } = core.bindings();
  if (prompts !== 'xbox') return null;
  const defaults = ownButtons(prompts), buttons: BayButtons = {};
  const slots = (id: string) => controller?.[id] ?? defaults[id];
  for (const id of QUICKS) {
    const quick = slots(id);
    if (quick?.length !== 1 || quick[0] !== null) return null;
    buttons[id] = null;
  }
  const reserved = new Set(slots(ROW.pause)?.map(t => t === null ? null : padPlace(t, prompts)));
  for (const id of inputs.tools.order) {
    const tool = slots(id), text = tool?.[0];
    if (tool?.length !== 1 || !text) return null;
    const at = padPlace(text, prompts);
    if (at === null || reserved.has(at) || padCap(at, prompts) !== text) return null;
    const part = at === PAD.x || at === PAD.y ? 'cap.round'
      : at === PAD.lb || at === PAD.rb ? 'cap.bumper' : null;
    if (!part) return null;
    reserved.add(at);
    buttons[id] = { text, part };
  }
  return padLegends(file, buttons);
}

// The half-size Xbox hand uses the ordinary card wells, not the larger
// rail's translated targets. Keep the physical legends on those same
// hosts from rise to lift. Only the native receipt can credit a lesson.
function padReading(input: Portico): LayoutFile {
  const { core, screen, layout, state, ui, room, carried } = input;
  const h = state?.run.overlay, m = ui.handMoment, owner = input.keyboard?.();
  const tail = input.submittedXbox && m?.name === 'choice' && owner?.lastDevice === 'pointer' && !!input.mouse;
  if ((!tail && (!input.xbox || owner?.lastDevice !== 'pad' || owner.mixed || input.mouse)) || input.contact || core.review !== null
      || screen.moment !== HAND_STANDARD.moment || ui.lesson?.device !== 'controller' || ui.handDetail || ui.handOpen != null
      || !state || state.meta.start.loan != null || h?.kind !== 'hand' || ![1, 2].includes(h.handNo)
      || h.op !== 1 || h.banishAsk !== null || state.run.pause || state.run.frozen || state.run.end
      || h.level !== h.handNo + 1 || state.xp.level !== h.level || state.xp.handsShown !== h.handNo
      || state.xp.handQueue.length || state.stats.cards !== h.handNo - 1 || ui.handChain?.from !== 1 || ui.handChain.to !== 1
      || h.cards.length !== 3 || h.cards.some(c => !c.item || c.held || !c.isNew || c.rank !== 1
        || (c.kind !== 'weapon' && c.kind !== 'relic'))
      || !m || m.parts.swap !== null || m.parts.cards.length !== h.cards.length
      || (m.name !== 'entrance' && m.name !== 'rest' && m.name !== 'choice')
      || (m.name !== 'entrance' && state.run.gateTick < h.inputFrom)
      || (m.name === 'choice' && (ui.handFocus || m.parts.slotLit !== core.options().reduceMotion))) return carried;
  const live = LiveLesson.geometry(ui.lesson, state, ui);
  if (!live?.bayButtons || live.layout !== layout || live.window !== core.window() || live.textPct !== 150
      || live.window.deviceScale !== 1 || !fullPickBlock(layout, live.window) || (h.handNo === 2 && !live.heldXbox)
      || carried.shape !== 'computer' || carried.text_scale !== 1.5 || 'lessonLane' in carried
      || platesOf(carried.elements).length || carried.elements.some(e => / (in flight|settled|slot lit)$/.test(e.name))) return carried;
  const page = padLegends(carried, live.bayButtons);
  if (!page) return carried;
  const rows = page.elements.filter(e => e.role === 'row' && e.name.startsWith('card '));
  if (rows.length !== h.cards.length || rows.some((r, i) => r.name !== 'card ' + h.cards[i].item)) return carried;
  if (m.name !== 'choice') {
    fitOpeningRims(page.elements, room.file, state, h.cards, layout, true);
    return m.name === 'rest' ? largeLesson(input, page, true) : page;
  }
  return padDeparture(input, page, 150) ?? carried;
}

// Both native racks use the wave's own pins. Prove them in place before
// adding a cue; never substitute the other text size's slot geometry.
function padDeparture(input: Portico, page: LayoutFile, pct: 125 | 150) {
  const { room, state, ui, layout } = input;
  const h = state?.run.overlay;
  if (!state || h?.kind !== 'hand') return null;
  const rows = page.elements.filter(e => e.role === 'row' && e.name.startsWith('card '));
  if (rows.length !== h.cards.length || rows.some((r, i) => r.name !== 'card ' + h.cards[i].item)) return null;
  const hud = loadedLayout('hud', 'hud_wave', 'computer', pct);
  const gear = page.elements.filter(e => e.part === 'slot.hud' || e.part === 'slot.hud.final');
  const index = page.elements.findIndex(e => e.dim === 'play');
  if (!hud || index < 0 || gear.length !== 12 || new Set(gear.map(e => e.name)).size !== gear.length
      || gear.some(e => page.elements.indexOf(e) <= index || e.hidden || e.clip || (e.opacity ?? 1) !== 1
        || e.pin !== 'top_left' || !e.box || !hud.elements.some(k => k.name === e.name && k.part === e.part
          && k.pin === e.pin && k.box?.length === 4 && k.box.every((v, i) => v === e.box![i])))) return null;
  return arcadeDeparture(page, room.file, state, ui, layout, gear, hud, rows, true, false);
}

/** Supply the normal unplated, undriven, non-fading held frame only.
 * Never ask for forms here, retain a bound host, or issue a receipt. */
export function handPortico(input: Portico,
  project?: (reading: Portico, ordinary: LayoutFile) => LayoutFile | null): LayoutFile {
  const { core, layout, state, ui, room, carried, screen, options } = input;
  const pct = core.store.textSizePct();
  const nativeMouse = input.nativeMouse && !!input.ordinaryMouse && !!input.mouse && ui.handMoment?.name === 'rest'
    && (ui.lesson?.device === 'keys' || ui.lesson?.device === 'mouse_point' || ui.lesson?.device === 'mouse_hold');
  const committed = input.keyChoice === true && ui.handMoment?.name === 'choice' && ui.handMoment.by === 'pick'
    && (ui.lesson?.device === 'keys' || ui.lesson?.device === 'mouse_hold' || ui.lesson?.device === 'mouse_point');
  const gallery = pct === 150 && (project || input.mouse) && !input.contact
    && state?.run.overlay?.kind === 'hand' && state.run.overlay.handNo === 1 && state.run.overlay.op === 1
    && (nativeMouse || committed || ui.lesson?.device === 'keys' || (screen.moment === HAND_STANDARD.moment && !!pcButtons(core)));
  const later = pct === 150 && project && !input.mouse && !input.contact && (committed || ui.lesson?.device === 'keys')
    && state?.run.overlay?.kind === 'hand' && state.run.overlay.handNo === 2;
  const moving = later && (ui.handMoment?.name === 'entrance' || ui.handMoment?.name === 'choice');
  const reading = project && state?.run.overlay?.kind === 'hand'
    && (state.run.overlay.handNo === 1 || moving || (pct !== 150 && state.run.overlay.handNo === 2))
    && !input.contact && !ui.handDetail && (nativeMouse || committed || ui.lesson?.device === 'keys')
    && (!ui.handFocus || 'card' in ui.handFocus) && screen.moment === HAND_STANDARD.moment && core.review === null;
  const pad = pct === 150 && (input.xbox || input.submittedXbox)
    && core.window().deviceScale === 1 && fullPickBlock(layout, core.window());
  if ((pct !== 125 && !pad && !gallery && !moving && !(later && ui.handMoment?.name === 'rest') && !(pct === 100 && reading))
      || layout.family !== 'computer' || screen.id !== HAND_STANDARD.id || !screen.moment
      || !state || state !== core.state() || ui !== core.ui() || layout !== core.layout()
      || input.view !== core.view() || input.flashing !== core.flashing()
      || core.fixed() || core.holding() || core.halted() || core.asking() || core.banner() || core.fading()
      || core.refused() !== null || core.formRefused() !== null || ui.handMode !== 'pick'
      || ui.controllerLost || !options.overScene || !options.scroll
      || !options.cut || !options.well || !options.iconWidth || options.shut !== core.shut
      || options.deviceScale !== core.window().deviceScale || !(layout.pxPerUnit > 0)) return carried;
  const live = core.screen();
  const { file } = room;
  if (live.id !== screen.id || live.moment !== screen.moment || file.elements === carried.elements
      || file !== loadedLayout(screen.id, screen.moment, layout.family, pct)
      || room.sibling(screen.moment) !== file) return carried;
  if (pad) return padReading(input);
  // A pointer preview retains keys; a real mouse press does not.
  const h = state.run.overlay;
  const firstDeal = reading && (pct === 100 || pct === 150)
    && h?.kind === 'hand' && h.handNo === 1 && h.op === 1 && !state.stats.cards
    && !state.xp.handQueue.length && state.meta.start.loan == null;
  const firstReading = firstDeal && !core.options().reduceMotion && input.flashing === views.hitFlashMostPerS.order[0];
  const denseOpening = firstReading && densePickBlock(layout, core.window(), pct);
  const denseFirst = denseOpening && !input.mouse;
  // The first mouse down from a keys hover has no fitted mouse receipt.
  // Keep its native rims and lesson, without shortening the card targets.
  if (pct === 150 && ui.handMoment?.name === 'rest' && input.mouse && input.ordinaryMouse
      && ((firstReading && ui.lesson?.device === 'keys' && !input.mouse().clear) || (nativeMouse && reading))
      && core.window().deviceScale === 1 && fullPickBlock(layout, core.window())) {
    const faces = firstArcadePick(carried, layout, state, ui, file, pct, null, undefined, nativeMouse ? 'native' : false);
    if (faces) {
      const ordinary = largeLesson(input, faces, false, true);
      input.ordinaryMouse(ordinary);
      return ordinary;
    }
  }
  const wideRest = firstReading && input.mouse && input.ordinaryMouse && ui.handMoment?.name === 'rest'
    && wideMouseBlock(core);
  if ((denseOpening || wideRest) && ui.lesson?.device === 'keys') {
    const live = LiveLesson.geometry(ui.lesson, state, ui);
    if (live?.layout === layout && live.window === core.window() && live.textPct === pct) {
      // Keep the same HUD homes and side readings as the full-size hover.
      if (wideRest) {
        const page = wideArcade(file, carried, layout, state, ui, true);
        if (page) input.ordinaryMouse!(page);
        return page ?? carried;
      }
      // Keep the same short targets through down, hold, miss and lift.
      // Register the page as ordinary, never as a fitted mouse receipt.
      if (input.mouse && input.ordinaryMouse && ui.handMoment?.name === 'rest') {
        const faces = firstArcadePick(carried, layout, state, ui, file, pct, null, live.window);
        if (faces) {
          const page = demandHand(faces, state, ui, pct);
          if (page !== faces) {
            const ordinary = pct === 150 ? largeLesson(input, page, false, true) : page;
            input.ordinaryMouse(ordinary);
            return ordinary;
          }
        }
      }
      // Only mouseLaunch can prove the submitted portrait and accepted
      // release. Leave the actual cue to its separate projection.
      if (pct === 150 && input.compactMouseChoice && ui.handMoment?.name === 'choice' && ui.handMoment.by === 'pick')
        return demandHand(carried, state, ui, pct);
    }
  }
  // No new rail, contact or receipt owner. This is only a decoration of
  // the ordinary, already bound hand before its content key.
  const decorate = (ordinary: LayoutFile) => {
    const opening = denseFirst || (pct !== 100 && h?.kind === 'hand' && h.handNo === 1);
    // The second PC125 hand already carries the native rack. Offer only
    // its outgoing frame to the same proof; leave rest with its own rail.
    const picking = (pct === 100 || opening || pct === 125 || moving) && ui.handMoment?.name === 'choice';
    // The compact mouse appends its own cue after demandHand. A late
    // device switch must not append a second cue from the keys lesson.
    if (picking && (input.compactMouseChoice || (pct === 100 && denseFirst && !committed))) return ordinary;
    // The default second deal still has a sample strip, even before
    // its cards rise. Keep its replacement independent of the input gate.
    const returning = moving || (pct === 100 && state.run.overlay?.kind === 'hand' && state.run.overlay.handNo === 2);
    const wide = firstDeal && wideKeyBlock(core);
    if (!reading || !ui.lesson || (!picking && ui.handMoment?.name !== 'rest'
        && !((returning || denseFirst || wide) && ui.handMoment?.name === 'entrance'))) return ordinary;
    const keys = input.keyboard?.();
    if (!committed && !(moving && input.densePointer && keys?.lastDevice === 'pointer')) {
      // Full-motion PC150 already has a native mouse flight. A late key
      // must not add a calm ring or a fractional keyboard flight.
      if (input.keyChoice === false && (pct === 125 || core.options().reduceMotion)) return ordinary;
      if (keys?.lastDevice !== 'keys' || keys.mixed !== false) return ordinary;
    }
    const live = LiveLesson.geometry(ui.lesson, state, ui);
    if (live?.layout !== layout || live.window !== core.window() || live.textPct !== pct) return ordinary;
    if (wide && ui.handMoment?.name === 'entrance') return wideMotion(file, ordinary, state, ui) ?? ordinary;
    // Share the native wave projection, not pointer input or its receipt.
    // The fractional arcade fit deliberately excludes this full-size block.
    if (wide && committed && keys?.lastDevice === 'keys' && !keys.mixed
        && ui.handMoment?.chosen != null && !ui.handFocus && ui.handOpen == null)
      return wideDeparture(core, ordinary, file, ui.handMoment.chosen) ?? ordinary;
    if (picking || opening || returning) {
      // 037:14. The calm stroke needs the same verified slot as a flight,
      // even after all three faces have faded away.
      const dense = pct === 100 ? denseFirst : !input.mouse && densePickBlock(layout, live.window, pct);
      if ((!live.window.touch && live.window.deviceScale === 1) || dense) {
        const calm = core.options().reduceMotion;
        // Reduce Motion presents the default flash setting as reduced.
        // Distinguish that from a player who selected reduced separately.
        const flash = views.hitFlashMostPerS;
        const largeMotion = pct === 150 && !input.mouse && (!calm || moving)
          && (!calm || core.store.setting(flash.ofSetting) === flash.order[0])
          && input.flashing === flash.order[calm ? 1 : 0] && fullPickBlock(layout, live.window);
        if (moving && !largeMotion) return ordinary;
        const fitted = firstArcadePick(ordinary, layout, state, ui, file, pct,
          largeMotion ? (calm ? 'calm' : 'full') : null, dense ? live.window : undefined, committed);
        if (fitted) return pct === 100 && denseFirst ? demandHand(fitted, state, ui, pct) : fitted;
      }
      if (picking || opening || ui.handMoment?.name !== 'rest') return ordinary;
    }
    return wideArcade(file, ordinary, layout, state, ui, wide) ?? ordinary;
  };
  if (pct === 100) return decorate(carried);
  if (moving) return decorate(carried);
  // Keep the existing lesson, tool caption and outgoing flight owners.
  // A dense deal has no held porch receipt or pointer landing.
  let native = nativeHand(input, pct, later, decorate, project);
  if (pct === 150 && denseFirst && ui.lesson?.device === 'keys'
      && (ui.handMoment?.name !== 'choice' || (native !== carried && ui.handMoment.by === 'pick'))) {
    const owner = input.keyboard?.(), live = LiveLesson.geometry(ui.lesson, state, ui);
    if (owner?.lastDevice === 'keys' && !owner.mixed && live?.layout === layout
        && live.window === core.window() && live.textPct === pct)
      return demandHand(native, state, ui, pct);
  }
  if (pct !== 125 || !project || ui.handDetail || core.review !== null
      || screen.moment !== HAND_STANDARD.moment
      || !densePickBlock(layout, core.window(), pct)) return native;
  // A mouse down changes device before the hit is read. Keep the same
  // compact rows through press, release and departure, even if another
  // contact arrives. Only real focus at rest owns a detail strip; the
  // flight above still needs its own accepted lift.
  const frame = ui.handMoment, device = ui.lesson?.device;
  // Legends follow the current reading. Only the accepted confirm owns
  // the weapon cue, even if the player returns to keys during the fade.
  if (input.padChoice && !input.compactMouseChoice && frame?.name === 'choice' && frame.by === 'pick'
      && frame.chosen !== null && frame.parts.slotLit === core.options().reduceMotion
      && !ui.handFocus && ui.handOpen == null && ui.lesson) {
    const live = LiveLesson.geometry(ui.lesson, state, ui), h = state.run.overlay;
    if (live?.layout === layout && live.window === core.window() && live.textPct === pct
        && h?.kind === 'hand' && h.op === 1 && (h.handNo === 1 || h.handNo === 2)
        && h.cards[frame.chosen]?.kind === 'weapon' && h.cards.length === 3 && !h.banishAsk
        && h.cards.every(c => c.item && c.isNew && !c.held && c.rank === 1 && c.item !== state.meta.start.loan)
        && state.stats.cards === h.handNo - 1 && state.build.weapons.length === h.handNo && !state.build.relics.length
        && !state.run.pause && !state.run.frozen && !state.run.end && !state.xp.handQueue.length
        && ui.handChain?.from === 1 && ui.handChain.to === 1 && state.run.gateTick >= h.inputFrom
        && !native.elements.some(e => / (in flight|settled|slot lit)$/.test(e.name)))
      native = padDeparture(input, native, pct) ?? native;
  }
  if (ui.lesson?.device === 'controller' && !input.contact && !input.mouse
      && (frame?.name === 'entrance' || frame?.name === 'rest' || (frame?.name === 'choice' && frame.by === 'pick'))) {
    const owner = input.keyboard?.(), live = LiveLesson.geometry(ui.lesson, state, ui);
    if (owner?.lastDevice !== 'pad' || owner.mixed || live?.layout !== layout
        || live.window !== core.window() || live.textPct !== pct) return native;
    const compact = demandHand(native, state, ui);
    return compact === native ? native : denseLegends(core, compact) ?? native;
  }
  if ((frame?.name === 'rest' || (frame?.name === 'choice' && frame.by === 'pick'))
      && (device === 'keys' || device === 'mouse_point' || device === 'mouse_hold'))
    return demandHand(native, state, ui);
  if (input.contact || ui.lesson?.device !== 'keys') return native;
  const keys = input.keyboard?.();
  if (!keys || keys.mixed) return native;
  // The second deal can retain the keys lesson after a mouse lift.
  // Keep its passive faces through the rise without granting focus or a lift.
  const returningMouse = keys.lastDevice === 'pointer' && frame?.name === 'entrance'
    && state.run.overlay?.kind === 'hand' && state.run.overlay.handNo === 2 && input.mouseEntrance?.();
  return keys.lastDevice === 'keys' || returningMouse ? demandHand(native, state, ui) : native;
}

function nativeHand(input: Portico, pct: number, later: boolean | undefined,
  decorate: (ordinary: LayoutFile) => LayoutFile, project: Parameters<typeof handPortico>[1]): LayoutFile {
  const { core, layout, state, ui, room, carried, screen, options } = input;
  if (!state || !screen.moment) return carried;
  const { file } = room;
  if (ui.handMoment?.name !== 'rest') {
    const departure = leavingPorch(input);
    return departure === carried ? decorate(carried) : departure;
  }
  // Keep the native first plate. Mouse uses ordinary preparation and
  // submission, never the keyboard/controller rail or Vault's 125 pair.
  if (pct === 150 && input.mouse) return mouseReading(input);
  // The ordinary DPR1 return already went through Guild in the binder.
  // Price the same return here only on an uncontested keyboard frame.
  const returningKeys = later && densePickBlock(layout, core.window()) ? input.keyboard?.() : null;
  const pointer = returningKeys?.lastDevice === 'pointer' && input.densePointer;
  if ((pointer || (returningKeys?.lastDevice === 'keys' && !returningKeys.mixed)) && core.review === null
      && !ui.handDetail && (pointer || !ui.handFocus || 'card' in ui.handFocus)) {
    const rest = guildReturnRest(file, carried, state, ui, layout);
    if (rest) { input.denseRest?.(); return rest; }
  }
  if (pct === 150) return (later ? null : project?.(input, carried)) ?? largeLesson(input, decorate(carried));
  const lesson = (moment: string, size = pct) => loadedLayout('teach_captions', moment, layout.family, size);
  const trial = vaultHand(file, state, ui, lesson(HAND_MOMENTS.first),
    lesson(HAND_MOMENTS.second), lesson(HAND_MOMENTS.first, handRoomPct()));
  if (project && !trial) return decorate(secondCaption(input));
  // Vault measures from pristine source. Its default sibling/flash may
  // differ from this page; require identical actual hosts, not just cards.
  const plate = trial?.elements.at(-1);
  if (!trial || plate?.part !== 'plate.lesson' || !plate.box
      || JSON.stringify({ ...trial, elements: trial.elements.slice(0, -1) }) !== JSON.stringify(carried)) return carried;

  // Only Vault's new clone is ours. Its frame includes the kit's two
  // insets. Reserve them around the full run of lines, not inside its
  // text box: capsOnPlates shifts the whole box to centre the ink.
  const line = plate.children?.find(e => e.text_key === CARD_TOOLS);
  if (!line?.box) return carried;
  const need = needOf(line, file);
  if (!need || need.lines !== line.lines || plate.box[3]! < need.height + 2 * kitInset(plate, file)) return carried;
  line.box[1] = (plate.box[3]! - need.height) / 2;
  line.box[3] = need.height;

  // Vault clears the complete design-space tree. Check the window's safe
  // bounds and the actual expanded control hits in composed pixels as well.
  const next = { ...carried, elements: [...carried.elements, plate] };
  const page = compose(next, layout, options);
  const area = page.items.filter(i => i.kind === 'rect' && i.piece?.part === plate.part).at(-1)?.rect;
  const safe = layout.safe;
  if (!area || !(area.x >= safe.x && area.y >= safe.y && area.x + area.width <= safe.x + safe.width
      && area.y + area.height <= safe.y + safe.height) || !continues(input, page)) return carried;
  const labels = page.items.filter(i => i.kind === 'text' && i.text.replace(/\s+/g, ' ').trim() === words(CARD_TOOLS));
  const label = labels[0];
  if (labels.length !== 1 || label?.kind !== 'text' || !(label.alpha > 0 && label.color.alpha > 0)
      || (label.fit ?? 1) !== 1 || (label.told?.length ?? 1) !== need.lines
      || !(label.rect.x >= area.x && label.rect.y >= area.y && label.rect.x + label.rect.width <= area.x + area.width
        && label.rect.y + label.rect.height <= area.y + area.height)) return carried;
  const gap = inputs.rule.rows_clear_pt * unitsPerPt(layout.family) * layout.pxPerUnit;
  const clear = (r: Rect) => area.x + area.width + gap <= r.x || r.x + r.width + gap <= area.x
    || area.y + area.height + gap <= r.y || r.y + r.height + gap <= area.y;
  if (!page.controls.every(c => clear(c.hit) && clear(c.drawn) && c.over.every(i => clear(i.rect)))) return carried;
  const projected = project ? project(input, next) : handPorch(input);
  return projected ?? (state.run.overlay?.kind === 'hand' && state.run.overlay.handNo === 1 ? decorate(next) : next);
}
