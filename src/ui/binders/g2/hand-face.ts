// 037:4,8; 038:3–5; 059. Generated sideways hand only. Content and demand,
// NOT a layout: row is the caller's anchor; no sample child is rebound in place.
import { settingNumber } from '../../../data/index';
import { cardTold } from '../../../sim/cards/told';
import type { HandCard, State } from '../../../sim/contract/types';
import { factsOf } from '../../../sim/weapons/recipes';
import { bodyLines, partnerItems, partnerLine, relicTags } from '../../card-lines';
import type { Line } from '../../card-lines';
import { HAND_DEPTHS } from '../../hand-moment';
import { showItem, supplyOf } from '../../item-art';
import inputs from '../../lay-hand.inputs.json';
import type { LayoutElement, LayoutFile } from '../../layouts';
import { lineCount, saidBy } from '../../own-words';
import type { RunUiFacts } from '../../run-moments';
import { sizeAt } from '../../text-size';
import { words } from '../../words';
import { HAND_SCREEN } from '../first-hand-lesson';
import { handCards, laysNew } from '../hand-parts';
import { FOUND, MUTATION_TAG, tagsOf } from '../level_up';

const line = (key: string, vars: Line['vars'] = {}): Line => ({ key, vars });
const { picks, floors } = inputs;

function offer(state: State, card: HandCard) {
  const { kind, item, rank, isNew, held } = card;
  const told = cardTold(state, card);
  const land = state.meta.level.land;
  const loan = item !== null && item === state.meta.start.loan;
  const kindKey = item === null ? 'run.card.fallback_badge' : 'run.card.badge_' + kind;
  const fresh = !isNew || item === null ? null : loan ? FOUND : 'run.card.badge_new';
  // Keep the rail's tag precedence, but the kind has its own word on this face.
  const badges = tagsOf(kindKey, fresh, told, held).slice(1);
  const body = bodyLines(kind, item, rank, land, state.build.derived.goldMult, state.gold.collected);
  const effect = kind === 'relic' && item !== null && !isNew ? relicTags(item, rank)[0] : body[0];
  if (!effect) throw new Error('No effect for offered card');
  const element = kind === 'weapon' && item !== null ? factsOf(item)?.element : undefined;
  const m = told.mount;
  const prefix = 'card.mutation.' + m?.id;
  const mount = m && {
    ...m,
    stageWord: line('card.mutation.stage', { n: m.stage }),
    name: line(prefix + '.name'),
    benefit: line(prefix + '.line'),
    gains: line('run.card.mutation_line', { stage: words(prefix + '.name') }),
  };
  return {
    card: { ...card }, land, loan, told, badges, kindKey, effect, mount,
    partners: partnerItems(kind, item, state.build), partner: partnerLine(kind, item, state.build),
    rankWord: item === null ? null : isNew ? line('run.card.rank_new') : line('run.card.rank_change', { from: rank - 1, to: rank }),
    element: element === undefined ? null : line('card.element.' + element.toLowerCase()),
    body,
  };
}

function freeze<T>(value: T): T {
  if (value !== null && typeof value === 'object') {
    for (const child of Object.values(value)) freeze(child);
    Object.freeze(value);
  }
  return value;
}

/** Capture on the standing hand BEFORE the action. No state reference or save field.
 * A HandCard alone cannot recover the mount or readiness after place(). */
export function captureHandFaces(state: State) {
  const hand = state.run.overlay;
  return freeze(hand?.kind === 'hand' ? hand.cards.map(card => offer(state, card)) : []);
}

type Offer = ReturnType<typeof offer>;
type Before = readonly Offer[];

function matches(before: Before, cards: readonly HandCard[]) {
  return before.length === cards.length && before.every(({ card: a }, i) => {
    const b = cards[i];
    return a.kind === b.kind && a.item === b.item && a.rank === b.rank && a.isNew === b.isNew
      && a.held === b.held && a.guaranteed === b.guaranteed;
  });
}

function pipRow(card: HandCard): LayoutElement[] {
  if (card.item === null) return [];
  return Array.from({ length: settingNumber('rank_cap') }, (_, i) => {
    const rank = i + 1;
    const pip: LayoutElement = { name: 'pip ' + rank, part: 'pips', state: rank < card.rank ? 'diamond filled' : 'diamond empty' };
    if (rank === card.rank) {
      pip.state = 'star filled';
      pip.depth = HAND_DEPTHS.pip;
      pip.at_depth = HAND_DEPTHS.behindPip;
    }
    return pip;
  });
}

const keyed = (name: string, value: Line): LayoutElement =>
  ({ name, text_key: value.key, vars: { ...value.vars } });

function detached(row: LayoutElement, facts: Offer, file: LayoutFile) {
  const { card, mount: m } = facts;
  const { item, kind } = card;
  const id = kind === 'heal' || kind === 'gold' ? supplyOf(kind) : item;
  if (!id) throw new Error('Offered item has no picture id');
  // Use only the generated host properties. In particular, never keep a sample
  // literal, key, variable, name id, pip, badge or partner on another card.
  function host(end: string): LayoutElement {
    const el = row.children?.find(k => k.name.endsWith(' ' + end));
    if (!el?.box) throw new Error('Missing generated face host: ' + end);
    const { style, size, scales, line_height, align, lines } = el;
    return { name: id + ' ' + end, box: [...el.box], style, size, scales, line_height, align, lines };
  }
  const art = structuredClone(row.children?.find(k => k.name.endsWith(' art')));
  if (!art?.picture) throw new Error('Missing generated face picture');
  art.name = id + ' art';
  showItem(art, id);
  const title = host('name');
  if (item === null) title.text_key = 'run.card.fallback_' + kind + '_name';
  else title.name_id = item;
  const effect = { ...host('line'), ...keyed(id + ' line', facts.effect) };
  const partners = facts.partners.map((partner, i) => {
    const el: LayoutElement = { name: id + ' evo ' + (i + 1), picture: art.picture, fit: art.fit };
    showItem(el, partner);
    return el;
  });
  const label = (key: string): LayoutElement => ({
    name: key, text_key: key, style: 'badge_gold', size: floors.text_pt, scales: true,
  });
  const tags = facts.badges.map(key => {
    const el = label(key);
    el.name = 'badge ' + words(key);
    el.part = 'pill.dark.plain';
    if (key === MUTATION_TAG) {
      el.icon = 'icon.horseshoe';
      el.icon_h = sizeAt(el, file);
      el.gap = picks.tag_gap_pt;
    }
    return el;
  });
  const note = (part: string, value: Line): LayoutElement => ({
    ...keyed(id + ' ' + part, value), style: effect.style, size: floors.text_pt,
    scales: true, line_height: picks.line_height,
  });
  const mount = m && {
    id: m.id, element: m.element, stage: m.stage,
    stageWord: note('mount stage', m.stageWord), name: note('mount name', m.name),
    gains: note('mount gains', m.gains), benefit: note('mount benefit', m.benefit),
  };
  return {
    row, facts, title, art, effect, kind: { ...host('kind word'), text_key: facts.kindKey },
    pips: pipRow(card), tags, partners, evo: partners.length ? label('run.card.partner_evo') : null, mount,
    partner: facts.partner && keyed(id + ' partner', facts.partner),
  };
}

/** Text demand ONLY, not clearance. Keep the original effect, then the gain
 * (includes the name) and the actual benefit on the face. Stage word, name,
 * element, rank, ALL body lines and partner words remain available for inspect.
 * Measure at the generator's tenth-point precision; null means widths pending,
 * never permission to use the sample's two lines. No gaps included here. */
function demand(file: LayoutFile, effect: LayoutElement, mount: ReturnType<typeof detached>['mount']) {
  const width = effect.box![2], available = effect.box![3];
  const measure = (part: LayoutElement) => {
    const size = sizeAt(part, file);
    const lines = lineCount(saidBy(part), part.style, size, width);
    return lines === null ? null : { lines, height: Math.ceil(lines * size * picks.line_height * 10 - 1e-6) / 10 };
  };
  const original = measure(effect);
  const gains = mount ? measure(mount.gains) : null;
  const benefit = mount ? measure(mount.benefit) : null;
  const required = original && (!mount || (gains && benefit))
    ? (Math.round((original.height + (gains?.height ?? 0) + (benefit?.height ?? 0)) * 10) / 10) : null;
  const deficit = required === null ? null : Math.max(0, Math.round((required - available) * 10) / 10);
  const status = deficit === null ? 'unmeasured' : deficit > 0 ? 'overflow' : 'within-text-height';
  return { status, width, available, original, gains, benefit, required, deficit };
}

/** After bindGeneratedLesson, before handParts. A composer MUST decline absent
 * rows or unproved fit: even sufficient text height does not certify the name,
 * pips, one-row badges, keyed EVO + portraits, lesson/strip or finger clearance.
 * Never install the sample children or apply the two-line cap to overflow. */
export function bindGeneratedFace(
  elements: LayoutElement[], file: LayoutFile, state: State, ui: RunUiFacts, before?: Before,
) {
  if (file.screen_id !== HAND_SCREEN || file.shape !== 'sideways_phone') return [];
  const frame = ui.handMoment;
  const outgoing = frame?.before != null && !laysNew(frame.parts);
  if (outgoing && (!before || !matches(before, frame.before!))) return [];
  const offers = outgoing ? before! : captureHandFaces(state);
  const rows = handCards(elements);
  if (rows.length !== offers.length) return [];
  return rows.map((row, i) => {
    const face = detached(row, offers[i], file);
    return { ...face, demand: demand(file, face.effect, face.mount) };
  });
}
