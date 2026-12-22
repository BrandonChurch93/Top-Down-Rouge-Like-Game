// 037:7,11–14; 057:5,7. Two distinct inputs. Only the generated sideways
// row needs handParts here. The carried tablet already has the whole frame.
import type { CisternDraw } from '../../../app/hand-cistern';
import type { State } from '../../../sim/contract/types';
import { each } from '../../bind';
import { boundHandFrame } from '../../bound';
import { pctOf } from '../../chest-extras';
import { HAND_STANDARD } from '../../flow';
import { HAND_DEPTHS } from '../../hand-moment';
import inputs from '../../lay-hand.inputs.json';
import { loadedLayout, type LayoutElement, type LayoutFile } from '../../layouts';
import { wordWidth } from '../../own-words';
import type { RunUiFacts } from '../../run-moments';
import { capsOf } from '../../strip-words';
import { sizeAt } from '../../text-size';
import { designBox, referenceSize, textScales, type WindowLayout } from '../../window-rule';
import { handHeading, handRestStrip, handWordsDrop, wordsEased } from '../hand-parts';

type Frame =
  | { ok: true; elements: LayoutElement[] }
  | { ok: false; reason: 'closed' | 'layout' | 'figures' | 'widths' }
  | { ok: false; reason: 'space'; need: number; room: number };

const half = 1 / 2;
const tenth = (width: number) => Math.ceil(width * 10) / 10;
const count = (n: number) => Number.isSafeInteger(n) && n > 0;
const validBox = (box?: number[]): box is number[] =>
  box?.length === 4 && box.every(Number.isFinite) && box[2] > 0 && box[3] > 0;

function single(elements: LayoutElement[], name: string) {
  const found = elements.filter(el => el.name === name);
  return found.length === 1 ? found[0] : undefined;
}

function atLight(el: LayoutElement, light: number): LayoutElement {
  if (light === 0) return { ...el, hidden: true };
  return light === 1 ? el : { ...el, opacity: (el.opacity ?? 1) * light };
}

const mark = (depth: string, box?: number[]): LayoutElement =>
  box ? { name: depth, depth, box, pin: 'top' } : { name: depth, depth };

// One figure rolls up through the available leading. Reserve the final
// width from the first frame. Never add a second label for the old level.
function figure(level: LayoutElement, file: LayoutFile, earned: number, current: number, roll: number, leading: number,
  holdBoth = false) {
  const before = Math.max(1, earned - 1);
  const old = roll < half;
  const label = { ...level, vars: { run_level: old ? before : current } };
  const offset = (old ? -roll : 1 - roll) * leading;
  const finalWidth = wordWidth({ ...level, vars: { run_level: current } }, file);
  const shownWidth = wordWidth(holdBoth ? { ...level, vars: { run_level: before } } : label, file);
  if (finalWidth === null || shownWidth === null) return null;
  return { label, offset, width: tenth(Math.max(shownWidth, finalWidth)) };
}

/**
 * Use the carried route if the generated form cannot be laid; never draw a
 * sample counter or shrink the type to make an unbounded figure fit. The
 * measure requires widths() as for the other words of the hand. Neither the
 * successful frame nor an exception changes the given elements, file or facts.
 */
export function bindGeneratedTitle(
  elements: LayoutElement[], file: LayoutFile, state: State, ui: RunUiFacts, steady = false,
): Frame {
  const overlay = state.run.overlay;
  if (overlay?.kind !== 'hand') return { ok: false, reason: 'closed' };
  if (file.shape !== 'sideways_phone' || file.screen_id !== 'level_up') return { ok: false, reason: 'layout' };

  const plate = single(elements, 'head plate');
  const word = single(elements, 'head word');
  const pill = single(elements, 'head pill');
  const heading = handHeading(elements);
  if (!plate || !word || !pill || heading.length !== 1 || heading[0] !== word ||
      [plate, word, pill].some(el => el.pin !== 'top' || el.hidden || el.depth !== undefined) ||
      !validBox(plate.box) || !validBox(word.box) || !validBox(pill.box) ||
      word.text !== undefined || pill.part !== 'pill.dark') return { ok: false, reason: 'layout' };

  // The generator reserves the pick steps for the prompt, not a counter.
  const pick = /, hand_pick_(hold|banish)$/.test(file.screen);
  const [level, counter] = pill.children ?? [];
  if (pill.children?.length !== (pick ? 1 : 2) || level?.text_key !== 'run.hud.level' ||
      !validBox(level.box) || level.text !== undefined || level.hidden ||
      (!pick && (counter?.text_key !== 'run.card.queue' || !validBox(counter.box) || counter.text !== undefined))) {
    return { ok: false, reason: 'layout' };
  }

  // Same growing chain as bindHand. The facts follow the hand the rules
  // hold, even through a swap; a final "3 of 3" is still in its chain.
  const from = ui.handChain?.from ?? 1;
  const to = Math.max(ui.handChain?.to ?? 0, from + state.xp.handQueue.length);
  const frame = ui.handMoment;
  const roll = frame?.parts.roll ?? 1;
  const current = state.xp.level;
  if (![from, to, current].every(count) || !(roll >= 0 && roll <= 1)) return { ok: false, reason: 'figures' };

  // PICK: one word rolls upward within its own leading. Change figures at
  // halfway, never draw two levels in the pill. Reserve the final width even
  // at a digit crossing so the pill, its centre and its counter stay still.
  // 057: the HUD figure is separate; nothing here rebinds run.hud.level there.
  const made = figure(level, file, overlay.level, current, roll, level.box[3] - sizeAt(level, file));
  if (!made) return { ok: false, reason: 'widths' };
  const { label, offset, width } = made;
  const pad = level.box[0];
  const children: LayoutElement[] = [{ ...label, box: [pad, level.box[1] + offset, width, level.box[3]] }];
  let need = pad + width + pad;
  if (counter && to > 1) {
    const queue = { ...counter, hidden: false, vars: { from, to } };
    const measure = wordWidth(queue, file);
    if (measure === null) return { ok: false, reason: 'widths' };
    const wide = tenth(measure);
    children.push({ ...queue, box: [need, counter.box![1], wide, counter.box![3]] });
    need += wide + pad;
  }

  const middle = word.box[0] + word.box[2] * half;
  const slots = file.elements.filter(el => /^(weapon|relic) slot \d+$/.test(el.name));
  if (!slots.length || slots.some(el => !validBox(el.box))) return { ok: false, reason: 'layout' };
  const right = Math.max(...slots.map(el => el.box![0] + el.box![2]));
  const room = (middle - right - inputs.rule.rows_clear_pt) / half;
  if (need > room) return { ok: false, reason: 'space', need, room };

  // In the generated form 'top' places BOTH the heading and the clock.
  // Temporarily omit it on fresh copies of the three heading pieces only.
  // The stock strip sees the real clock and boss, the stock drop sees the
  // real heading. remade preserves root order; a flight is appended only.
  const light = frame == null ? 1 : frame.stage.words?.light ?? 0;
  const work = elements.slice();
  const title = work.indexOf(word);
  work[work.indexOf(plate)] = atLight({ ...plate, pin: undefined }, light);
  work[title] = { ...word, pin: undefined, depth: HAND_DEPTHS.words };
  work[work.indexOf(pill)] = atLight({
    ...pill, pin: undefined, children, box: [middle - need * half, pill.box[1], need, pill.box[3]],
  }, light);

  const rest = word.box;
  const drop = handWordsDrop(elements, word, capsOf);
  const laid = frame == null ? handRestStrip(work) : boundHandFrame(work, frame, { steady });
  const result = laid.slice();
  for (const part of [plate, word, pill]) {
    const i = elements.indexOf(part);
    result[i] = { ...laid[i], pin: part.pin };
  }
  // Same word depths as layPaint, but rest and strike are pinned like the
  // generated word. Add marks AFTER the strip so it never hides an anchor.
  result.splice(title, 1,
    mark(HAND_DEPTHS.rest, [...rest]),
    mark(HAND_DEPTHS.strike, rest.map((v, i) => i === 1 ? v - drop : v)),
    mark(HAND_DEPTHS.behindWords), result[title], mark(HAND_DEPTHS.overWords));
  return { ok: true, elements: result };
}

type Tablet = CisternDraw & { layout: WindowLayout; moment: RunUiFacts['handMoment'] };
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/**
 * Ordinary hand_standard only. Capture layout and moment alongside the
 * facts used for bound (the facts object itself lives across steps). Apply
 * once before keying and prepareHand. Not a reservation or a Temple upgrade.
 * Keep the host and input owner unchanged, including on refusal.
 */
export function bindCarriedTitle(original: LayoutFile, draw: Tablet): LayoutFile {
  try { return carried(original, draw) ?? original; } catch { return original; }
}

function carried(original: LayoutFile, draw: Tablet): LayoutFile | null {
  const { core, state, facts, room, view, flashing, contact, layout, moment } = draw;
  const hand = state?.run.overlay, screen = core.screen(), source = room.file;
  const scale = Math.max(...textScales()), pct = pctOf(scale);
  const family = 'ipad', safe = designBox(family), ref = referenceSize(family);
  if (!state || hand?.kind !== 'hand' || hand.banishAsk !== null || !moment || moment !== facts.handMoment ||
      state !== core.state() || facts !== core.ui() || view !== core.view() || flashing !== core.flashing() ||
      core.fixed() || core.halted() || core.holding() || core.asking() || core.review !== null ||
      core.refused() !== null || core.formRefused() !== null || core.banner() !== null || core.fading() !== null ||
      facts.controllerLost || state.run.pause !== null || state.run.frozen || state.run.end !== null ||
      facts.handMode !== 'pick' || contact === 'mixed' || (facts.handDetail && !contact) ||
      screen.id !== HAND_STANDARD.id || screen.moment !== HAND_STANDARD.moment || core.store.textSizePct() !== pct ||
      layout !== core.layout() || layout.family !== family || layout.pxPerUnit !== ref.pxPerPt ||
      layout.widthPx !== ref.width * ref.pxPerPt || layout.heightPx !== ref.height * ref.pxPerPt ||
      layout.block.x !== safe.x * ref.pxPerPt || layout.block.y !== safe.y * ref.pxPerPt ||
      source !== loadedLayout(screen.id, HAND_STANDARD.moment, family, pct) || source === original ||
      source.elements === original.elements || source.shape !== family || source.text_scale !== scale ||
      original.screen_id !== screen.id || original.screen !== source.screen || original.shape !== family ||
      original.text_scale !== scale || 'lessonLane' in original) return null;

  const roots = original.elements, all = [...each(roots)];
  const plate = single(roots, 'title banner plate'), crest = single(roots, 'title banner crest');
  const counter = single(roots, 'title banner counter'), word = single(roots, 'title banner word');
  const sample = single(source.elements, 'title banner word');
  const base = single(source.elements, 'title banner plate'), badge = single(source.elements, 'title banner counter');
  const { rest, strike, behindWords, words, overWords } = HAND_DEPTHS;
  const anchor = single(roots, rest), start = single(roots, strike);
  const at = roots.indexOf(word!);
  if (!plate || !crest || !counter || !word || !sample || !anchor || !start || !base || !badge ||
      !validBox(plate.box) || !validBox(crest.box) || !validBox(counter.box) || !validBox(sample.box) ||
      !validBox(anchor.box) || !validBox(start.box) || !validBox(word.box) ||
      !validBox(base.box) || !same(plate.box.slice(1), base.box.slice(1)) || !same(counter.box, badge.box) ||
      plate.part !== 'header.plate' || counter.part !== 'pill.dark' || counter.text_key !== 'run.card.queue' ||
      counter.style !== badge.style || counter.scales !== badge.scales || counter.children || word.children ||
      plate.hidden || crest.hidden || anchor.hidden || start.hidden || word.role || plate.role !== base.role ||
      counter.role !== badge.role || roots[at - 3] !== anchor || roots[at - 2] !== start ||
      word.text_key !== 'run.card.title' || !sample.size || word.style !== sample.style ||
      [plate, crest, counter, word].some(e => e.control || e.pin || e.text !== undefined || e.at_depth) ||
      [rest, strike, behindWords, words, overWords].some((d, i) =>
        roots[at - 3 + i]?.depth !== d || all.filter(e => e.depth === d).length !== 1) ||
      all.some(e => e.depth?.startsWith('carried hand lesson/') || e.name === 'head pill' ||
        (e.text_key === word.text_key && e !== word) || (e.text_key === counter.text_key && e !== counter))) return null;

  // bindHand already resolved the growing chain (including the last hand).
  // Check the counter against the same step; never copy its sample figures.
  const current = state.xp.level, from = facts.handChain?.from ?? 1;
  const to = Math.max(facts.handChain?.to ?? 0, from + state.xp.handQueue.length);
  const roll = moment.parts.roll, said = moment.stage.words, light = said?.light ?? 0;
  const hud = all.filter(e => e.text_key === 'run.hud.level');
  if (![hand.level, current, from, to].every(count) || current < hand.level ||
      (facts.handChain && (!count(facts.handChain.to) || facts.handChain.to < from)) ||
      (said && (!(said.fall >= 0 && said.fall <= 1) || !(said.scale > 0) || !light)) ||
      !Number.isFinite(roll) || roll < 0 || roll > 1 || !(light >= 0 && light <= 1) ||
      hud.length !== 1 || hud[0].vars?.run_level !== current || hud[0].hidden ||
      counter.vars?.from !== from || counter.vars.to !== to || !!counter.hidden !== (to === 1) ||
      !!word.hidden !== !said || (said && (word.opacity ?? 1) !== light)) return null;

  const [x, y, width, height] = anchor.box;
  const drop = handWordsDrop(source.elements, sample, capsOf);
  const eased = said && wordsEased(said), zoom = eased?.scale ?? 1;
  const dx = x + width * half, dy = y + height * half;
  if (drop < 0 || !same(start.box, [x, y - drop, width, height]) ||
      !same(anchor.box.slice(1), sample.box.slice(1)) || dx !== plate.box[0] + plate.box[2] * half ||
      word.size !== sample.size * zoom ||
      !same(word.box, [dx - width * zoom * half, dy - height * zoom * half - drop * (1 - (eased?.fall ?? 1)),
        width * zoom, height * zoom])) return null;

  // Use the existing banner's vertical budget. Move the whole coordinate
  // system once; never ease, scale or drop the title a second time.
  const middle = safe.x + safe.width * half, top = plate.box[1];
  const translate = (e: LayoutElement) => ({ ...e, box: e.box!.map((n, i) =>
    i === 0 ? n + (middle - dx) : i === 1 ? n + (top - y) : n) });
  const { picks, heading } = inputs;
  const pad = picks.pill_pad_pt * scale, air = picks.shade_pad_pt[1]!;
  // Each room is one line tall. Use its own top: centring a lone line
  // on the stationary pill's face would undo the roll after composition.
  const type = { style: counter.style, scales: counter.scales, size: picks.pill_letters_pt, line_height: 1, valign: 'top' };
  const level = { ...type, name: 'head level', text_key: 'run.hud.level' };
  const h = sizeAt(level, source);
  const made = figure(level, source, hand.level, current, roll, air * 2, true);
  if (!made || !(made.width > 0)) return null;
  const children: LayoutElement[] = [{ ...made.label, box: [pad, air + made.offset, made.width, h] }];
  let wide = pad + made.width + pad;
  if (to > 1) {
    const queue = { ...type, name: 'head counter', text_key: counter.text_key, vars: { from, to } };
    const measured = wordWidth(queue, source);
    if (!measured || measured < 0) return null;
    children.push({ ...queue, box: [wide, air, tenth(measured), h] });
    wide += tenth(measured) + pad;
  }
  const pillY = top + height + heading.clear_pt, foot = pillY + h + 2 * air;
  const xp = single(roots, 'experience bar');
  const moving = translate(word);
  if (!xp || !validBox(xp.box) || moving.box[1] < xp.box[1] + xp.box[3] + heading.clear_pt ||
      Math.max(wide, width * zoom) > heading.plate_max_pt || foot > top + plate.box[3] ||
      roots.some(e => e.part === 'plate.lesson' && (!validBox(e.box) || foot >= e.box[1]))) return null;

  // A finger already down cannot acquire a different heading. The actual
  // previous submission must have used this rest anchor, not the old crest.
  if (contact) {
    const { page, frame, rest: held, taps } = contact;
    const old = page?.depths?.find(d => d.name === rest);
    const tap = taps.waiting(held.pointer);
    if (!page || !old || !frame?.current(source, page) || !held.enabled || taps.other(held.pointer) ||
        (tap && (tap.id !== held.id || tap.screen !== screen.id + '/' + screen.moment)) ||
        old.rect.y !== top * layout.pxPerUnit || !page.controls.some(t => t.id === held.id && t.enabled && !t.unseen)) return null;
  }
  // The compositor centres a lone word on its shade. Follow the actual
  // word centre without scaling the shade or disturbing either anchor.
  const shadeBox = translate(anchor).box;
  shadeBox[1] = moving.box[1] + moving.box[3] * half - shadeBox[3] * half;
  const shade = atLight({ name: 'head plate', box: shadeBox,
    fill: picks.plate_fill, radius: picks.plate_radius_pt }, light);
  const pill = atLight({ name: 'head pill', role: counter.role, part: counter.part,
    box: [middle - wide * half, pillY, wide, h + 2 * air], children }, light);
  // The lesson seal can tag nested references later. Keep the input pristine.
  const elements = roots.filter(e => e !== crest).map(e => e === plate ? shade : e === counter ? pill :
    e === word ? moving : e === anchor || e === start ? translate(e) : e);
  return { ...original, elements: structuredClone(elements) };
}
