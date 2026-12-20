// 037, 038, 057. Detached standard opening, the reference sideways phone
// only. No file selection, gesture, activation, lesson accounting or save.
import type { State } from '../../../sim/contract/types';
import { healthVars } from '../../bind';
import { compose, type ComposeOptions } from '../../compose';
import { HAND_STANDARD } from '../../flow';
import { HAND_DEPTHS } from '../../hand-moment';
import type { LayoutElement, LayoutFile } from '../../layouts';
import type { RunUiFacts } from '../../run-moments';
import { referenceLayout } from '../../status-row-bar';
import type { Rect, WindowLayout } from '../../window-rule';
import { handParts } from '../hand-parts';
import { FIRST_CARD } from '../teach_captions';
import { bindGeneratedCredit, type CreditStamp } from './hand-credit';
import { bindGeneratedFace } from './hand-face';
import { bindGeneratedHud } from './hand-hud';
import { bindQuotedTools, type HandToolInput } from './hand-quote';
import { handSaddle } from './hand-saddle';
import { planHandSeam } from './hand-seam';
import { bindGeneratedTitle } from './hand-title';

type Face = ReturnType<typeof bindGeneratedFace>[number];
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

// Depth is a binder's instruction, never a specimen field (layouts.ts).
// Reject even a hidden or nested owner: replacement must not erase evidence.
function pristine(list: LayoutElement[]): boolean {
  return Array.isArray(list) && list.every(e => e && typeof e.name === 'string'
    && e.depth === undefined && e.at_depth === undefined && !('interrupted' in e)
    && e.name !== HAND_DEPTHS.behindPip && e.name !== HAND_DEPTHS.pip
    && (e.children === undefined || pristine(e.children)));
}

function tree(list: LayoutElement[]): LayoutElement[] {
  return list.flatMap(e => [e, ...tree(e.children ?? [])]);
}
const cardRow = (e: LayoutElement) => e.role === 'row' && e.name.startsWith('card ');

// Keep only named measurements. In particular neither a credit depth nor
// the pip depths, the old lesson references or any hosts survive a frame.
function measure(elements: LayoutElement[], file: LayoutFile, state: State, ui: RunUiFacts) {
  if (!pristine(elements) || !pristine(file.elements)) return null;
  const cards = tree(elements).filter(cardRow);
  const start = elements.indexOf(cards[0]);
  if (start < 0 || cards.some((r, i) => elements[start + i] !== r || r.hidden)) return null;
  const plan = planHandSeam(elements, file, state, ui);
  if (!plan || cards.length !== plan.rows.length) return null;
  // Seam verifies the rank host and capacity. Also require its original
  // child order to agree with the freshly generated pips, not their values.
  for (const [i, row] of cards.entries()) {
    const sample = row.children!.at(-3)!.children!;
    const fields = plan.rows[i].children!;
    const first = fields.findIndex(k => k.name === sample[0].name);
    if (first < 0 || sample.some((p, j) => p.hidden || p.children || !p.part
        || p.name !== fields[first + j]?.name || p.part !== fields[first + j]?.part)) return null;
  }
  return plan.rows.map(row => ({
    name: row.name, box: row.box!.slice(),
    fields: row.children!.map(k => ({ name: k.name, box: k.box!.slice(), lines: k.lines })),
  }));
}

// The direct binder's layPaint marks the list holding the last card.
// Here Seam seats the pips directly under each row, already tagged by
// hand-face. Never retag them or let compose flush them after the help.
function pair(list: LayoutElement[], rows: LayoutElement[], faces: Face[]): LayoutElement[] | null {
  const all = tree(list), cards = all.filter(cardRow);
  const first = list.indexOf(rows[0]);
  if (first < 0 || cards.length !== rows.length || faces.length !== rows.length
      || all.some(e => e.depth === HAND_DEPTHS.behindPip || e.name === HAND_DEPTHS.behindPip)) return null;
  const pending = all.filter(e => e.at_depth !== undefined || e.depth === HAND_DEPTHS.pip);
  if (pending.length !== rows.length) return null;
  for (const [i, row] of rows.entries()) {
    const { pips, facts } = faces[i];
    const newest = pips[facts.card.rank - 1], pip = pending[i];
    if (cards[i] !== row || list[first + i] !== row || row.hidden || row.name !== 'card ' + facts.card.item
        || !newest || !newest.state || newest.depth !== HAND_DEPTHS.pip || newest.at_depth !== HAND_DEPTHS.behindPip
        || !row.children?.includes(pip) || pip.hidden || pip.children || !pip.box
        || !same(pip, { ...newest, box: pip.box })) return null;
  }
  const depth = HAND_DEPTHS.behindPip, after = first + rows.length;
  return [...list.slice(0, after), { name: depth, depth }, ...list.slice(after)];
}

// Seam's exact order, from freshly told faces and the just-patched anchors.
// Only the well is not told by hand-face. It belongs to the original host.
function seat(f: Face, slot: NonNullable<ReturnType<typeof measure>>[number]): LayoutElement | null {
  const { row, facts, tags, kind, art, evo, partners, title, pips, effect, mount } = f;
  const well = row.children?.[1];
  if (!well || !evo || slot.name !== 'card ' + facts.card.item || !same(row.box, slot.box)) return null;
  const parts: LayoutElement[] = [...tags, kind, { name: facts.card.item + ' well', part: well.part },
    art, evo, ...partners, title, ...pips, effect, ...mount ? [mount.gains] : []];
  if (parts.length !== slot.fields.length || parts.some((part, i) => part.name !== slot.fields[i].name)) return null;
  const children = parts.map((part, i) => {
    const { box, lines } = slot.fields[i];
    return { ...part, box: box.slice(), ...(lines === undefined ? {} : { lines }) };
  });
  return { name: slot.name, role: row.role, part: row.part, slice_pt: row.slice_pt,
    pin: row.pin, box: slot.box.slice(), children };
}

/** Start before contact, with an untouched list and its trusted generated
 * file. The resulting binder is local to this deal and window. Supply the
 * actual current state, window, facts, input, stamp and compose options each
 * time. A null at either stage leaves the independent carried path alone.
 * A candidate is not authorization to switch an active press to this path.
 * Compute the key and compose the final list anew; base is a clearance probe
 * only. The generated seal must not be used as a carried receipt. */
export function measureHandKeel(elements: LayoutElement[], file: LayoutFile | null, state: State,
  ui: RunUiFacts, lay: WindowLayout) {
  if (!file || file.shape !== 'sideways_phone' || file.text_scale !== 1 || ui.lesson?.device !== 'touch'
      || !same(lay, referenceLayout(file.shape)) || !Array.isArray(elements) || elements === file.elements
      || !same(elements, file.elements) || elements.some(e => !e || typeof e.name !== 'string')) return null;
  const slots = measure(elements, file, state, ui);
  const first = state.run.overlay;
  if (!slots || first?.kind !== 'hand') return null;
  const cards = first.cards.slice();
  const source = JSON.stringify(file);
  const deal = () => JSON.stringify([first, state.build, state.xp, state.charges, state.meta.start.loan,
    state.meta.level.land, ui.handChain, ui.handOpen, ui.lessonsSeen]);
  const original = deal();
  const originalFile = file;
  return function bind(current: State, facts: RunUiFacts, window: WindowLayout, stamp: CreditStamp,
    input: HandToolInput | null, options: ComposeOptions, sweep?: Rect) {
    const detail = facts.handDetail;
    if (current !== state || facts !== ui || window !== lay || stamp.source !== originalFile
        || !same(window, referenceLayout('sideways_phone')) || JSON.stringify(originalFile) !== source
        || stamp.ride !== state || stamp.window !== lay || stamp.scale !== originalFile.text_scale
        || stamp.screen !== HAND_STANDARD.id || stamp.moment !== HAND_STANDARD.moment
        || stamp.before !== null || stamp.by !== null || stamp.chosen !== null || stamp.swap !== null
        || stamp.frame !== null || stamp.steps !== null || stamp.step !== null
        || state.run.overlay !== first || stamp.handNo !== first.handNo || stamp.op !== first.op
        || stamp.cards.length !== cards.length || cards.some((c, i) => c !== stamp.cards[i] || c !== first.cards[i])
        || !(state.run.gateTick >= first.inputFrom) || deal() !== original || state.run.frozen
        || state.run.end !== null || state.run.pause !== null || first.banishAsk !== null
        || facts.handMode !== 'pick' || facts.handFocus || facts.handMoment || facts.handLessonBefore
        || facts.look !== undefined || facts.lesson?.device !== 'touch' || facts.controllerLost
        || input?.lastDevice !== 'pointer' || input.fingerLast !== true
        || (detail && (!('tool' in detail) || 'card' in detail || detail.tool !== 'tool reroll'))
        || !options.overScene || options.deviceScale !== lay.pxPerUnit
        || !options.cut || !options.well || !options.iconWidth || !options.shut) return null;
    const onFile = structuredClone(originalFile.elements);
    const credit = bindGeneratedCredit(onFile, originalFile, state, facts, stamp, lay);
    if (credit.refs.length !== 1 || credit.refs[0].text_key !== FIRST_CARD || !credit.refs[0].depth) return null;
    const faces = bindGeneratedFace(onFile, originalFile, state, facts);
    if (faces.length !== slots.length) return null;
    const rows: LayoutElement[] = [];
    for (const [i, face] of faces.entries()) {
      const row = seat(face, slots[i]), at = onFile.indexOf(face.row);
      if (!row || at < 0) return null;
      onFile[at] = row;
      rows.push(row);
    }
    bindGeneratedHud(onFile, originalFile, state, facts);
    const quote = bindQuotedTools(onFile, originalFile, state, facts, input);
    if (quote.status !== 'bound' || quote.told.reroll !== 'ready') return null;
    const title = bindGeneratedTitle(onFile, originalFile, state, facts);
    if (!title.ok) return null;
    // No scheduled frame on this route. Title owns the resting strip.
    const on = pair(handParts(title.elements, null, false, facts.handMoment), rows, faces);
    if (!on) return null;
    const health = on.filter(e => e.text_key === 'run.hud.health' && !e.hidden);
    if (health.length !== 1 || !same(health[0].vars, healthVars(state.rider)) || !on.includes(credit.refs[0])) return null;
    const base = compose({ ...originalFile, elements: on }, lay, options);
    if (!base.controls.some(b => b.id === 'run.card.tool_reroll' && b.enabled && !b.unseen)) return null;
    if (detail) {
      const plate = handSaddle(on, originalFile, state, facts, input, lay, base, sweep);
      if (!plate) return null;
      return { on: [...on, plate], credit, base, faces };
    }
    return { on, credit, base, faces };
  };
}
