import { settingNumber } from '../data/index';
import styles from '../data/ui/styles.json';
import { ticksOf } from '../sim/contract/ticks';
import { flightArtBox, settledPicture } from '../ui/binders/g2/hand-flight';
import { generatedHudTarget } from '../ui/binders/g2/hand-hud';
import { handCards } from '../ui/binders/hand-parts';
import { bound, boundHandFrame } from '../ui/bound';
import { topFileOf } from '../ui/hud-top';
import { itemOf } from '../ui/item-art';
import { bindHandCaption } from '../ui/binders/g2/hand-caption';
import { bayCue } from './hand-bay-cue';
import { grottoEntrance } from '../ui/binders/g2/hand-grotto';
import { LiveLesson } from '../ui/run-moments';
import { referenceSize } from '../ui/window-rule';
import inputs from '../ui/lay-hand.inputs.json';
import { denseRefit, fittedPick, fittedPress, rememberRefit } from './hand-fitted-pick';
import { cloisterField } from '../ui/binders/g2/hand-cloister';
import { xpNeed } from '../sim/cards/xp';
import { CARD_TOOLS, FIRST_CARD, HAND_MOMENTS, platesOf, screens } from '../ui/binders/teach_captions';
import { paidChoice, paidGuard, paidHand, reflowPair, traceryChoice, traceryEntrance } from '../ui/binders/g2/hand-tracery';
import { compose, type ComposeOptions } from '../ui/compose';
import { HAND_STANDARD } from '../ui/flow';
import { loadedLayout, type LayoutElement, type LayoutFile } from '../ui/layouts';
import { readingRims } from './hand-cistern';
import { earnedPress, idleFinger, pressedTool, secondDeal } from './hand-marginalia';
import { armMerlon } from './hand-merlon';
import { lectern } from './hand-lectern';
import { denseOpening, liftedOpening, tablet } from './hand-terrace';

// Follow the art bay up through the gap beside the centred rim, then
// cross below the HUD. One eased share for the entire trip, including
// the shrink to the vacant home's inset. No additional picture clock.
function crossing(from: number[], to: number[], floor: number, rim: number, t: number) {
  const [left, , width, height] = to;
  const y = (floor + rim - height) / 2;
  const path = [from, [from[0], y, width, height], [left, y, width, height], to];
  const lengths = path.slice(1).map((b, i) => Math.hypot(...b.map((v, j) => v - path[i][j])));
  let distance = t * t * (3 - 2 * t) * lengths.reduce((a, b) => a + b, 0);
  for (const [i, length] of lengths.entries()) {
    if (distance > length) { distance -= length; continue; }
    return path[i].map((v, j) => v + (path[i + 1][j] - v) * distance / length);
  }
  return to;
}

// When the bay is already under its home, carry the centre straight up
// past the rim instead of spending part of the lift travelling sideways.
function nearLift(row: LayoutElement, from: number[], to: number[], slotWidth: number, floor: number, t: number) {
  const [left, top, w, h] = from, [x, y, width, height] = to;
  const start = left + w / 2, home = x + width / 2;
  if (!row.box || Math.abs(start - home) >= width / 2) return null;
  const tags = (row.children ?? []).flatMap(e => e.box && e.box[1] < 0 ? [e.box] : []);
  if (!tags.length) return null;
  const gap = inputs.rule.rows_clear_pt;
  const edge = row.box[0] + Math.min(...tags.map(b => b[0]));
  const bottom = row.box[1] + Math.max(...tags.map(b => b[1] + b[3]));
  const rim = row.box[1] + Math.min(...tags.map(b => b[1]));
  const aisle = Math.min(start, edge - gap - slotWidth / 2);
  const entry = bottom + gap + height / 2, exit = rim - gap - height / 2;
  const dock = floor + gap + height / 2;
  const cy = top + h / 2, room = cy - entry, loss = (h - height) / 2;
  if (room <= loss || loss <= 0 || aisle < width / 2 || exit <= dock) return null;

  const ease = (u: number) => u * u * (3 - 2 * u);
  const rise = (cy - y - height / 2) * ease(t);
  // Half-height initially falls at the rate of ascent, then more slowly:
  // the top never dips, and shrink and drift both stop at the tag boundary.
  const remaining = Math.max(0, 1 - rise / room) ** (room / loss);
  const bw = width + (w - width) * remaining, bh = height + (h - height) * remaining;
  const centre = cy - rise;
  const turn = ease(Math.max(0, Math.min(1, (exit - centre) / (exit - dock))));
  const cx = aisle + (start - aisle) * remaining + (home - aisle) * turn;
  return [cx - bw / 2, centre - bh / 2, bw, bh];
}

// Only the paid opening at reference size. Keep the live field and
// returning clock. The submitted rows already have their single tags,
// portraits and marked pips; the lesson plates and receipts end at lift.
function openingChoice(file: LayoutFile, d: Parameters<typeof tablet>[1]): LayoutFile {
  const { core, facts, state, view, flashing } = d;
  const h = state?.run.overlay, m = facts.handMoment, screen = core.screen();
  if (!state || state !== core.state() || facts !== core.ui() || h?.kind !== 'hand' || h.banishAsk !== null
      || h.level !== 2 || h.cost !== xpNeed(h.level - 1) || state.xp.level !== h.level || state.xp.handsShown !== 1
      || state.run.gateTick < h.inputFrom || state.xp.handQueue.length || state.build.banished.length
      || state.run.end || state.run.pause || state.run.frozen || core.review || core.fixed() || core.halted()
      || core.holding() || core.asking() || core.banner() || core.fading() || core.refused() || core.formRefused()
      || facts.controllerLost || facts.handMode !== 'pick' || facts.handDetail || facts.handFocus || facts.handOpen != null
      || facts.lesson?.device !== 'touch' || d.field || d.caption || !core.window().touch
      || screen.id !== HAND_STANDARD.id || screen.moment !== HAND_STANDARD.moment
      || m?.name !== 'choice' || m.chosen === null || m.step === null || m.parts.swap !== null
      || m.parts.slotLit !== core.options().reduceMotion || view !== core.view() || flashing !== core.flashing()) return file;
  const rest = liftedOpening(d), hud = topFileOf(core.layout(), 100);
  const pose = rest && poseOpening(file, d, rest);
  if (!pose || !hud) return file;
  const { elements, row, art } = pose;
  const slots = elements.filter(e => e.part === 'slot.hud');
  const target = generatedHudTarget(slots, state, h.cards[m.chosen]);
  if (!target || !art.box || !row.box) return file;
  const t = m.parts.flight;
  if (m.parts.slotLit) {
    elements.push({ name: art.name + ' slot lit', pin: target.pin, box: target.about,
      stroke: styles.focus_ring.gold, stroke_w: styles.focus_ring.gold_w });
  } else if (t !== null) {
    const to = flightArtBox(m, state, elements, hud, art, target);
    if (!to) return file;
    const [x, y, w, height] = art.box;
    const from = [row.box[0] + x, row.box[1] + y, w, height];
    const floor = Math.max(...slots.map(e => e.box![1] + e.box![3]));
    const rim = row.box[1] + Math.min(...(row.children ?? []).map(e => e.box?.[1] ?? 0));
    const lift = denseOpening(core) ? nearLift(row, from, to, target.about[2], floor, t) : null;
    elements.push({ name: art.name + ' in flight', picture: art.picture, fit: 'contain',
      box: lift ?? crossing(from, to, floor, rim, t) });
  } else if (m.step >= ticksOf(settingNumber('level_up_choice_fly_from_s') + settingNumber('level_up_choice_fly_s'))) {
    const settled = settledPicture(m, state, elements, hud, art, target);
    if (!settled) return file;
    elements.push(settled);
  }
  return { ...file, elements };
}

// A reflow and a native opening share the pulse, not the flight proof.
// Keep the live prefix (including the 125% HUD) and retire both lessons.
function poseOpening(file: LayoutFile, d: Parameters<typeof tablet>[1], rest: LayoutFile) {
  const { facts, state, room, view, flashing } = d, m = facts.handMoment, h = state?.run.overlay;
  const cut = file.elements.findIndex(e => e.name === 'title banner plate');
  const head = rest.elements.findIndex(e => e.name === 'head plate');
  const plates = platesOf(rest.elements).map(p => p.plate);
  if (!state || h?.kind !== 'hand' || m?.name !== 'choice' || m.chosen === null
      || head < 0 || cut < 0 || plates.length !== 2 || JSON.stringify(file) !== JSON.stringify(
        bound(HAND_STANDARD.id, room.file, state, facts, true, room.sibling, view, flashing, 'presenter'))) return null;
  const body = structuredClone(rest.elements.slice(head).filter(e => !plates.includes(e)));
  const rows = handCards(body), row = rows[m.chosen], card = h.cards[m.chosen];
  const art = row?.children?.find(e => e.name.endsWith(' art'));
  if (!card || !row?.box || !art?.picture || !art.box || itemOf(art.picture) !== card.item
      || rows.length !== h.cards.length || rows.some((r, i) => r.name !== 'card ' + h.cards[i].item
        || r.children?.filter(e => e.text_key === 'run.card.badge_new').length !== 1)) return null;
  rows.forEach((r, i) => { r.control = 'card:' + i; });
  const posed = boundHandFrame(body, m, { steady: flashing !== 'on', separateFlight: true });
  for (const e of posed) if (e.name === 'head plate' || e.name === 'head pill') e.opacity = m.stage.words?.light ?? 0;
  // The pulse expands the frame, leaving its contents fixed. Only the
  // rim tags follow its top edge so their words keep straddling it.
  const chosen = posed[body.indexOf(row)];
  if (chosen?.box && chosen.box[1] < row.box[1]) {
    for (const [i, tag] of (chosen.children ?? []).entries()) {
      const restBox = row.children?.[i]?.box;
      if (tag.box && restBox && restBox[1] < 0 && tag.name.startsWith('badge ')) tag.box[1] = restBox[1];
    }
  }
  return { elements: [...file.elements.slice(0, cut), ...posed], row, art };
}

// A rest is unique to one accepted down. Never arm from an open sheet,
// or let a declined reader start over on the same contact.
const readers = new WeakMap<object, ReturnType<typeof armMerlon> | null>();

// Presentation only: account flags alone cannot prove this ride showed both.
const openingPair = new WeakSet<object>();

// Keep the submitted first deal's seats through reversible tools. A
// redraw changes the deal, but a reserved item stays in its own seat.
const toolSeats = new WeakMap<LayoutFile, { hand: object; source: LayoutFile; rest: LayoutFile }>();
export function seatedTools(core: Parameters<typeof tablet>[1]['core'], prior: LayoutFile, current: LayoutFile) {
  const ui = core.ui(), hand = core.state()?.run.overlay;
  const mode = ui.handMode, moment = ui.handMoment;
  if (hand?.kind !== 'hand' || hand.handNo !== 1 || !moment || hand.cards.some(c => !c.item)
      || ui.lesson?.device !== 'touch' || ui.handDetail || ui.handFocus
      || current.text_scale !== 1 || prior.text_scale !== 1 || prior.shape !== 'ipad'
      || core.window().deviceScale !== 1 || core.layout().scale !== 1 || ui.controllerLost) return current;
  const ref = referenceSize('ipad'), win = core.window();
  if (win.width !== ref.width || win.height !== ref.height || !win.touch) return current;
  const saved = toolSeats.get(prior);
  // Project the normal pulse, fall and flight from the submitted seats,
  // not from the stock held-card template that replaces them at pick time.
  if (saved?.hand === hand && hand.op === 2 && moment.name === 'choice' && moment.by === 'pick'
      && moment.chosen !== null && moment.before?.[moment.chosen]?.held) {
    const rows = handCards(saved.rest.elements);
    const strip = current.elements.find(e => e.name === 'build strip panel');
    if (!strip || rows.length !== 3 || rows.some((r, i) => r.name !== 'card ' + moment.before?.[i]?.item)) return current;
    const body = [...rows, ...saved.rest.elements.filter(e => e.kind === 'tool'), strip];
    const end = ticksOf(settingNumber('level_up_choice_fly_from_s') + settingNumber('level_up_choice_fly_s'));
    const landed = !moment.parts.slotLit && moment.step !== null && moment.step >= end && !core.options().reduceMotion;
    const pose = landed ? { ...moment, parts: { ...moment.parts, flight: 1 } } : moment;
    const painted = boundHandFrame(body, pose, { steady: core.flashing() !== 'on' });
    const elements = current.elements.filter(e => !e.name.endsWith(' in flight') && !e.name.endsWith(' slot lit'))
      .map(e => painted.find(p => p.name === e.name && p.name !== strip.name) ?? e);
    elements.push(...painted.slice(body.length));
    const result = { ...current, elements };
    toolSeats.set(result, saved);
    return result;
  }
  const redraw = hand.op === 2 && mode === 'pick' && hand.cards.some(c => c.held)
    && (moment.name === 'rest' || moment.name === 'settle' || (moment.name === 'swap' && moment.by === 'reroll'));
  if (!redraw && (hand.op !== 1 || moment.name !== 'rest')) return current;
  if (saved) {
    if (saved.hand !== hand) return current;
  } else if ((mode !== 'banish' && mode !== 'hold') || prior.screen_id !== HAND_STANDARD.id
      || !prior.elements.some(e => e.name === 'head pill') || platesOf(prior.elements).length !== 2) return current;
  const source = saved?.source ?? prior;
  const seats = handCards(source.elements), rows = handCards(current.elements);
  if (rows.length !== 3 || seats.length !== rows.length) return current;
  const changes = new Map<LayoutElement, LayoutElement>();
  for (const [i, row] of rows.entries()) {
    const seat = seats[i]!;
    const card = hand.cards[i];
    // Incoming alternatives own their new faces and the swap's opacity.
    if (redraw && !card?.held && row.name !== seat.name) continue;
    if (!card || seat.name !== row.name || (!redraw && row.name !== 'card ' + card.item) || !seat.children || !seat.box) return current;
    const children = [...seat.children];
    if (card.held) {
      const index = children.findIndex(e => e.text_key === 'run.card.badge_new');
      const badge = row.children?.find(e => e.text_key === 'run.card.badge_held');
      const box = children[index]?.box;
      if (!badge?.box || !box) return current;
      children[index] = { ...badge, box: [box[0]! + (box[2]! - badge.box[2]!) / 2, box[1]!, badge.box[2]!, box[3]!] };
    }
    if (mode === 'banish' || mode === 'hold') {
      const mark = row.children?.find(e => e.name === mode + ' mark');
      const well = children.find(e => e.part === 'well.art')?.box;
      if (!mark?.box || !well) return current;
      const w = mark.box[2]!, h = mark.box[3]!;
      children.push({ ...mark, box: [well[0]! + well[2]! - w, well[1]! + well[3]! - h, w, h] });
    }
    changes.set(row, { ...row, box: seat.box, children });
  }
  for (const tool of current.elements.filter(e => e.kind === 'tool')) {
    const box = source.elements.find(e => e.name === tool.name && e.kind === 'tool')?.box;
    if (!box || !tool.box || box[2] !== tool.box[2] || box[3] !== tool.box[3]) return current;
    changes.set(tool, { ...tool, box });
  }
  const result = { ...current, elements: current.elements.map(e => changes.get(e) ?? e) };
  toolSeats.set(result, { hand, source, rest: result });
  return result;
}

export function filigree(ordinary: LayoutFile, draw: Parameters<typeof tablet>[1],
  keyOf: Parameters<typeof tablet>[2], options: ComposeOptions): {
    fitted: ReturnType<typeof tablet>;
    ordinary: LayoutFile;
    idleTouch?: ReturnType<typeof draw.command>['touch'];
  } {
  const unchanged = () => {
    const fitted = tablet(ordinary, draw, keyOf);
    if (!fitted && pct === 125 && core.layout().family === 'ipad' && h?.kind === 'hand'
        && h.handNo === 1 && h.op === 1 && facts.handMoment?.name === 'choice')
      return { fitted, ordinary: traceryChoice(ordinary, draw) };
    if (!fitted && pct === 125 && core.layout().family === 'ipad' && h?.kind === 'hand'
        && h.handNo === 1 && h.op === 2 && facts.handMoment?.name === 'choice'
        && options.overScene && options.deviceScale === core.window().deviceScale)
      return { fitted, ordinary: paidChoice(ordinary, draw) };
    if (!fitted && pct === 150 && core.layout().family === 'ipad' && facts.handMoment?.name === 'choice'
        && options.overScene && options.deviceScale === core.window().deviceScale)
      return { fitted, ordinary: bayCue(ordinary, draw) };
    // Mixed input has another selector. Its decline owns its ordinary copy.
    if (fitted || h?.kind !== 'hand' || h.handNo !== 2 || h.op !== 1) return { fitted, ordinary };
    const input = draw.command();
    if (pct === 150 && input.rest) {
      const { rest, taps } = input, { frame, page } = draw;
      const owner = earnedPress(draw, input);
      if (!owner) return { fitted, ordinary };
      const tap = taps.waiting(rest.pointer), prior = readers.get(owner);
      readers.set(owner, null);
      const layout = core.layout(), screen = core.screen();
      if (!state || !page || !frame || prior === null || input.mixed ||
          input.lastDevice !== 'pointer' || !input.fingerLast || !core.window().touch ||
          layout.family !== 'ipad' || facts.lesson?.device !== 'touch' || core.review !== null ||
          draw.field || draw.caption || !rest.enabled || (!tap && !prior) || (tap && tap.id !== rest.id) ||
          !h.cards.some((_, i) => rest.id === 'card:' + i) || facts.handOpen == null ||
          h.level !== 3 || h.level !== state.xp.level || h.cost !== xpNeed(h.level - 1) ||
          state.xp.handsShown !== h.handNo || state.xp.handQueue.length || state.build.banished.length ||
          facts.handChain?.from !== 1 || facts.handChain.to !== 1 || h.cards.some(c => c.held) ||
          state.charges.reroll !== settingNumber('starting_rerolls')
            + (state.meta.start.purchases.extraReroll ? settingNumber('extra_reroll_charges') : 0) ||
          (!frame.current(room.file, page) && !frame.pointer?.(room.file, page))) return { fitted, ordinary };
      // The previous frame proves geometry only. Merlon checks the actual
      // selector, fresh binding, lesson, sheet and all control targets.
      const held = room.file === loadedLayout(HAND_STANDARD.id, HAND_STANDARD.moment, layout.family, pct)
        && !!loadedLayout(screens[0], HAND_MOMENTS.second, layout.family, pct);
      const now = { core, room, state, screen, layout, ui: facts, view, flashing, options, held,
        carried: ordinary, contact: { rest, tap, previous: page } };
      const read = prior ?? armMerlon(now);
      const result = read(now);
      if (result === ordinary && facts.handDetail) return { fitted, ordinary };
      const laid = result === ordinary ? ordinary : readingRims(result, facts);
      if (!laid) return { fitted, ordinary };
      readers.set(owner, read);
      return { fitted, ordinary: laid };
    }
    if (input.mixed
        || !options.overScene || options.deviceScale !== core.window().deviceScale) return { fitted, ordinary };

    // An ordinary second earn after the opening pair. Op resets on a
    // new hand, so also exclude a redraw spent on the first one.
    const moment = facts.handMoment;
    if (state && !draw.field && !draw.caption && !state.build.banished.length && h.banishAsk === null
      && state.xp.handsShown === h.handNo && h.level === state.xp.level && !state.xp.handQueue.length
      && facts.handChain?.from === 1 && facts.handChain.to === 1 && h.cards.length === 3
      && !h.cards.some(c => c.held) && h.cards.some(c => c.isNew && c.item && c.item !== state.meta.start.loan)
      && (pct === 100 || pct === 125) && core.layout().family === 'ipad' && core.window().touch
      && core.screen().moment === HAND_STANDARD.moment && input.lastDevice === 'pointer' && input.fingerLast
      && facts.lesson?.device === 'touch' && facts.handMode === 'pick' && facts.handOpen == null && !facts.handFocus
      && moment?.name === 'rest' && moment.before === null && moment.parts.swap === null
      && facts.lessonsSeen?.includes(FIRST_CARD) && facts.lessonsSeen.includes(CARD_TOOLS)
      && !platesOf(ordinary.elements).length && state.charges.reroll === settingNumber('starting_rerolls')
        + (state.meta.start.purchases.extraReroll ? settingNumber('extra_reroll_charges') : 0)) {
      // Only an observed tool rest can outlive its cancelled tap.
      // Card reads still require a waiting tap throughout.
      const { rest, taps } = input, detail = facts.handDetail;
      const tap = rest && taps.waiting(rest.pointer);
      const tool = pct === 125 && rest && openingPair.has(state) ? pressedTool(rest.id) : undefined;
      const witnessed = !!tool && !!earnedPress(draw, input);
      const slipped = witnessed && tap === null;
      const active = slipped || (rest ? rest.enabled && tap?.id === rest.id
        && tap.screen === HAND_STANDARD.id + '/' + HAND_STANDARD.moment
        && (witnessed || tool === 'reroll' || (h.cards.some((_, i) => rest.id === 'card:' + i)
          && (!detail || ('card' in detail && rest.id === 'card:' + detail.card))))
        : !detail && !taps.other(Number.NaN));
      if (active) {
        const caption = bindHandCaption(ordinary, {
          core, state, facts, room, layout: core.layout(), moment, view, flashing, options,
          earned: tool ?? true,
        });
        // Keep the successful ordinary caption as the fallback, including
        // during a press. The caller still keys and prepares only once.
        if (caption === ordinary || h.level !== h.handNo + 1 || h.cost !== xpNeed(h.level - 1)
            || !openingPair.has(state)) return { fitted, ordinary: caption };
        const pressing = witnessed || (pct === 125 && !rest && !!earnedPress(draw, input));
        return { fitted, ordinary: pressing || (!rest && !detail && idleFinger(draw, input))
          ? lectern(ordinary, draw, host => compose(host, core.layout(), options), caption, pressing) : caption };
      }
    }
    return { fitted, ordinary: secondDeal(ordinary, draw, host => compose(host, core.layout(), options)) };
  };
  const { core, room, state, facts, view, flashing } = draw;
  const h = state?.run.overlay, pct = core.store.textSizePct();
  if (core.layout().family === 'ipad' && core.layout().scale < 1 && h?.kind === 'hand'
      && h.handNo === 1 && h.op === 1 && facts.handMoment?.name === 'choice'
      && options.overScene && options.deviceScale === core.window().deviceScale) {
    const carried = fittedPick(ordinary, draw, crossing, (file, d, rest) => poseOpening(file, d, rest)?.elements ?? null);
    if (carried) return { fitted: null, ordinary: carried };
  }
  const native = pct === 100 && core.window().deviceScale === 1;
  const animated = native && !core.options().reduceMotion;
  if (core.layout().family === 'ipad' && h?.kind === 'hand' && h.handNo === 1 && h.op === 1
      && facts.handMoment?.name === 'choice' && options.overScene && options.deviceScale === core.window().deviceScale
      && (native || denseOpening(core)))
    return { fitted: null, ordinary: openingChoice(ordinary, draw) };
  if (animated && core.layout().family === 'ipad' && h?.kind === 'hand' && h.handNo === 1 && h.op === 2
      && facts.handMoment?.name === 'choice' && options.overScene && options.deviceScale === core.window().deviceScale)
    return { fitted: null, ordinary: paidChoice(ordinary, draw) };
  // A locked picture uses the ordinary receipt, never a tablet landing.
  if ((native || pct === 125) && core.layout().family === 'ipad' && h?.kind === 'hand' && h.handNo === 1 && h.op === 2
      && options.overScene && options.deviceScale === core.window().deviceScale) {
    const moment = facts.handMoment?.name;
    if (moment === 'swap' || moment === 'settle') {
      const paid = paidHand(ordinary, draw);
      if (paid) return { fitted: null, ordinary: paid };
    } else if ((animated || pct === 125) && moment === 'rest' && state && state.run.gateTick < h.inputFrom) {
      const laid = paidGuard(ordinary, draw);
      if (laid) {
        // Quiet frames can be identical across unlock. Never reuse the
        // locked ordinary receipt instead of sealing the live Terrace rest.
        const key = 'paid-guard:' + keyOf(laid);
        const seal = core.prepareHand(room.file, laid);
        if (seal) return { fitted: { laid, key, seal }, ordinary };
      }
    }
  }
  // The Bay reader belongs to rest. Borrow just its measured lesson
  // placement for the locked offer; never arm a landing or a read here.
  if (pct === 150 && core.layout().family === 'ipad' && facts.handMoment?.name === 'entrance'
      && state && h?.kind === 'hand' && h.handNo === 1 && h.op === 1 && h.banishAsk === null
      && !state.run.pause && !state.run.frozen && !state.run.end && !state.xp.handQueue.length
      && !draw.field && !draw.caption && facts.handOpen === 0 && facts.handMode === 'pick'
      && !facts.handFocus && !facts.handDetail && !facts.controllerLost && !facts.handLessonBefore
      && facts.lesson?.device === 'touch' && options.overScene && options.deviceScale === 1
      && state === core.state() && facts === core.ui() && view === core.view() && flashing === core.flashing()
      && !core.review && !core.fixed() && !core.halted() && !core.holding() && !core.asking()
      && !core.banner() && !core.fading() && !core.refused() && !core.formRefused()) {
    const live = LiveLesson.geometry(facts.lesson, state, facts), input = draw.command();
    const ref = referenceSize('ipad'), win = core.window(), lay = core.layout();
    const held = (moment: string) => loadedLayout(HAND_STANDARD.id, moment, 'ipad', pct);
    if (live?.bayPresenter && live.layout === lay && live.window === win && live.textPct === pct
        && win.touch && win.deviceScale === 1 && lay.scale === 1 && win.width === ref.width && win.height === ref.height
        && !input.mixed && input.lastDevice === 'pointer' && input.fingerLast && input.touch?.on === null
        && !input.rest && !input.taps.other(Number.NaN) && room.file === held(HAND_STANDARD.moment)) {
      const still = { ...facts, handMoment: null };
      const measure = bound(HAND_STANDARD.id, room.file, state, still, true, held, view, flashing);
      ordinary = grottoEntrance(ordinary, measure, lay, win.deviceScale);
    }
  }
  if (core.layout().family === 'ipad' && facts.handMoment?.name === 'entrance'
      && h?.kind === 'hand' && h.handNo === 1 && h.op === 1 && options.overScene
      && options.deviceScale === core.window().deviceScale
      && (animated || pct === 125 || denseOpening(core))) {
    const entry = traceryEntrance(ordinary, draw);
    if (entry) return { fitted: null, ordinary: entry.ordinary, idleTouch: entry.idleTouch };
  }
  if (state && h?.kind === 'hand' && h.handNo === 1 && h.op === 1 && (pct === 100 || pct === 125)
      && core.layout().family === 'ipad' && facts.lesson?.device === 'touch' && facts.lessonsSeen
      && !facts.lessonsSeen.includes(FIRST_CARD) && !facts.lessonsSeen.includes(CARD_TOOLS)
      && state === core.state() && facts === core.ui() && core.handSubmittedPair()) {
    openingPair.add(state);
    if (facts.handMode === 'pick' && facts.handMoment?.name === 'rest'
        && options.overScene && options.deviceScale === core.window().deviceScale) {
      const press = fittedPress(draw);
      if (press) return { fitted: null, ordinary: press };
      const fitted = (core.window().deviceScale === 1 || denseRefit(core)) && reflowPair(ordinary, draw, keyOf);
      if (fitted) return { fitted: { ...fitted, seal(page: ReturnType<typeof compose>) {
        const frame = fitted.seal(page);
        if (frame) rememberRefit(frame, fitted.laid);
        return frame;
      } }, ordinary };
    }
  }
  // Only the opening touch fit can trade its covered strip for the live
  // HUD rows. Tracery proves the contact and fits the lessons first; the
  // field must survive its key, prepare and seal. Keep ordinary independent.
  if (state && h?.kind === 'hand' && h.handNo === 1 && h.op === 1 && h.cards.length === 3
    && !state.build.banished.length && h.banishAsk === null && !draw.field && !draw.caption
    && pct === 100 && core.layout().family === 'ipad' && core.window().touch
    && core.screen().moment === HAND_STANDARD.moment && facts.lesson?.device === 'touch'
    && facts.handMode === 'pick' && facts.handMoment?.name === 'rest') {
    const input = draw.command();
    if (!input.mixed && input.lastDevice === 'pointer' && input.fingerLast && input.touch)
      return { fitted: tablet(ordinary, { ...draw, field: cloisterField }, keyOf), ordinary };
  }
  if (!state || h?.kind !== 'hand' || state.build.banished.length !== 1 || h.banishAsk !== null
    || state.run.gateTick < h.inputFrom || draw.caption || draw.field || (pct !== 100 && pct !== 125)
    || core.layout().family !== 'ipad' || !core.window().touch || core.screen().moment !== HAND_STANDARD.moment
    || facts.lesson?.device !== 'touch' || facts.handMode !== 'pick' || facts.handMoment?.name !== 'rest'
    || facts.handDetail || facts.handFocus || facts.handOpen != null) return unchanged();
  const input = draw.command();
  if (input.mixed || input.lastDevice !== 'pointer' || !input.fingerLast || input.rest
    || input.taps.other(Number.NaN)) return unchanged();

  // Only Aisle can accept this option and check the ink on its sealed page.
  // Keep the untouched ordinary fallback even when the fit or its seal fails.
  if (h.handNo === 1 && h.op === 2) {
    const caption = { bind: bindHandCaption, options };
    return { fitted: tablet(ordinary, { ...draw, caption }, keyOf), ordinary };
  }
  const fitted = tablet(ordinary, draw, keyOf);
  // No fitted owner and no pending pair: rebind before the caller keys and
  // prepares the ordinary page. The binder returns its input on any doubt.
  if (!fitted && h.handNo === 2 && h.op === 1 && facts.lessonsSeen?.includes(FIRST_CARD)
    && facts.lessonsSeen.includes(CARD_TOOLS) && !platesOf(ordinary.elements).length) {
    ordinary = bindHandCaption(ordinary, { core, state, facts, room, layout: core.layout(),
      moment: facts.handMoment, view, flashing, options });
  } else if (!fitted && h.handNo === 2 && h.op === 1 && options.overScene && options.deviceScale === core.window().deviceScale) {
    ordinary = lectern(ordinary, draw, host => compose(host, core.layout(), options));
  }
  return { fitted, ordinary };
}
