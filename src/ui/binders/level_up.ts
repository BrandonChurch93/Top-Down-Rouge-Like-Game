// The binder of the Level up hand and of its Banish prompt. See src/ui/bind.ts for a binder's shape.
import { settingNumber, weapons } from '../../data/index';
import { SKIP_FLOOR_XP } from '../../sim/cards/index';
import type { HandCard } from '../../sim/contract/index';
import { bindHud, byKey, each, kids, setPips, setText, setVars } from '../bind';
import type { BindContext, Binder } from '../bind';
import type { LayoutElement } from '../layouts';
import { nameOf, words } from '../words';
import { bodyLines, partnerLine } from '../card-lines';
import type { Line } from '../card-lines';

export const screens = ['level_up', 'banish_confirm'] as const;

/** The elements of a card of the hand by what they are, whatever the sample item was called. */
function cardParts(card: LayoutElement): Record<string, LayoutElement | undefined> & { body: LayoutElement[]; feet: LayoutElement[]; pictures: LayoutElement[]; badges: LayoutElement[]; pips: LayoutElement[] } {
  const out: Record<string, LayoutElement | undefined> = {};
  const body: LayoutElement[] = [];
  const feet: LayoutElement[] = [];
  const pictures: LayoutElement[] = [];
  const badges: LayoutElement[] = [];
  let pips: LayoutElement[] = [];
  for (const el of kids(card)) {
    if (/ name$/.test(el.name)) out['name'] = el;
    else if (/ kind$/.test(el.name)) out['kind'] = el;
    else if (/ rank words$/.test(el.name)) out['rankWords'] = el;
    else if (/ rank$/.test(el.name)) pips = kids(el);
    else if (/^badge /.test(el.name)) badges.push(el);
    else if (/ (stat \d+|description)$/.test(el.name)) body.push(el);
    else if (/ foot \d+ picture \d+$/.test(el.name)) pictures.push(el);
    else if (/ foot \d+$/.test(el.name)) feet.push(el);
    else if (/ foot rule$/.test(el.name)) out['footRule'] = el;
  }
  return Object.assign(out, { body, feet, pictures, badges, pips });
}

/** The places of a box's left, top and width among its four numbers. */
const X = 0;
const Y = 1;
const WIDTH = 2;

/**
 * The share of its size a glyph of the stand-in face is wide, on average: only to tell how many lines a
 * description takes, so the lines under it stand clear of it. Not a value of the game.
 */
const GLYPH_SHARE = 9 / 20;

/** What the hand's file tells of a body: the height of one stat line and the lines a description may take, from any card that carries one. */
interface BodyForm { statHeight: number | undefined; descLines: number | undefined }

/**
 * The body of a card: the sample's lines are the pattern (where they stand, how they are set), the card's own
 * lines are the content, one under the other from where the sample's first line stands. Returns how far the
 * card's lines end under the sample's (0 where they do not).
 */
function bindBody(card: LayoutElement, body: LayoutElement[], lines: Line[], form: BodyForm): number {
  const slots = [...body].sort((a, b) => (a.box?.[1] ?? 0) - (b.box?.[1] ?? 0));
  const first = slots[0];
  if (first?.box === undefined) return 0;
  const [x, top, width] = first.box as [number, number, number, number];
  const lineH = form.statHeight ?? slots.find((s) => / stat \d+$/.test(s.name))?.box?.[3] ?? first.box[3]!;
  const sampleEnd = Math.max(...slots.map((s) => (s.box?.[1] ?? 0) + (s.box?.[3] ?? 0)));
  let y = top;
  const made = lines.map((line, i) => {
    const isDesc = !line.key.startsWith('card.stat.') && Object.keys(line.vars).length === 0 || line.key.startsWith('run.card.fallback_');
    const pattern = slots.find((s) => isDesc === / description$/.test(s.name)) ?? first;
    const copy = structuredClone(pattern);
    if (isDesc) copy.lines = form.descLines ?? copy.lines ?? 1;
    const takes = isDesc ? Math.min(copy.lines ?? 1, Math.max(1, Math.ceil(words(line.key, line.vars).length * (copy.size ?? 0) * GLYPH_SHARE / width))) : 1;
    // A description that stands alone has the whole room of the sample's lines.
    const h = isDesc && lines.length === 1 ? Math.max(lineH * takes, sampleEnd - top) : lineH * takes;
    copy.box = [x, y, width, h];
    copy.name = `${card.name} line ${i + 1}`;
    copy.text_key = line.key;
    copy.vars = line.vars;
    delete copy.text;
    y += h;
    return copy;
  });
  card.children = [...kids(card).filter((k) => !slots.includes(k)), ...made];
  return Math.max(0, y - sampleEnd);
}

function bindCard(card: LayoutElement, c: HandCard, land: number, form: BodyForm): void {
  const p = cardParts(card);
  card.name = `card ${c.item ?? c.kind}`;
  const under = bindBody(card, p.body, bodyLines(c.kind, c.item, c.rank, land), form);
  // Where the feet stand under the body (not beside it) and the card's lines end lower than the sample's, the rule and the feet go down with them.
  const bodyX = p.body[0]?.box?.[0];
  const below = under > 0 && bodyX !== undefined && p['footRule']?.box !== undefined && p['footRule'].box[0]! + p['footRule'].box[2]! > bodyX && p['footRule'].box[0]! <= bodyX + (p.body[0]!.box![2] ?? 0);
  if (below) for (const el of [p['footRule']!, ...p.feet, ...p.pictures]) if (el.box !== undefined) el.box = el.box.map((v, i) => (i === Y ? v + under : v));
  // The feet: the partner line where the plan gives one. The mount's line ("Your mount gains {stage}") is not
  // told by the rules' state for a card not yet picked: it is taken off, not shown as the sample's.
  const partner = partnerLine(c.kind, c.item);
  const foot = p.feet.find((el) => el.text_key?.startsWith('run.card.partner_'));
  for (const el of p.feet) if (el !== foot || partner === null) el.hidden = true;
  if (foot !== undefined && partner !== null) { foot.text_key = partner.key; foot.vars = partner.vars; }
  // The partner line takes the first foot's place where the sample's card held another line over it.
  const firstTop = Math.min(...p.feet.map((el) => el.box?.[1] ?? Infinity));
  const lift = foot?.box === undefined || partner === null || !Number.isFinite(firstTop) ? 0 : foot.box[1]! - firstTop;
  const marks = partner === null || foot === undefined ? 0 : Object.keys(partner.vars).length;
  const own = p.pictures.filter((el) => foot !== undefined && el.name.startsWith(foot.name));
  for (const el of p.pictures) if (!own.includes(el) || own.indexOf(el) >= marks) el.hidden = true;
  // A line set from the left that names fewer partners than the sample's begins where the first picture not shown stood.
  const spare = own[marks];
  if (marks > 0 && foot?.box !== undefined && foot.align === 'left' && spare?.box !== undefined && spare.box[X]! < foot.box[X]!) {
    const gained = foot.box[X]! - spare.box[X]!;
    foot.box = foot.box.map((v, i) => (i === X ? v - gained : i === WIDTH ? v + gained : v));
  }
  if (lift > 0) for (const el of [foot!, ...own]) if (el.box !== undefined) el.box = el.box.map((v, i) => (i === Y ? v - lift : v));
  if (p['footRule'] && (partner === null || foot === undefined)) p['footRule'].hidden = true;
  const fallback = c.kind === 'heal' || c.kind === 'gold';
  if (p['name']) setText(p['name'], fallback ? words(`run.card.fallback_${c.kind}_name`) : nameOf(c.item ?? ''));
  const element = c.kind === 'weapon' && c.item !== null ? (weapons[c.item] as unknown as { element?: string } | undefined)?.element : undefined;
  if (p['kind']) { if (element !== undefined) p['kind'].text_key = `card.element.${element.toLowerCase()}`; else p['kind'].hidden = true; }
  if (p['rankWords']) {
    if (fallback) p['rankWords'].hidden = true;
    else if (c.isNew) { p['rankWords'].text_key = 'run.card.rank_new'; delete p['rankWords'].vars; }
    else { p['rankWords'].text_key = 'run.card.rank_change'; p['rankWords'].vars = { from: c.rank - 1, to: c.rank }; }
  }
  if (fallback) for (const pip of p.pips) pip.hidden = true; else setPips(p.pips, c.rank);
  const [what, note] = p.badges;
  if (what) { what.text_key = fallback ? 'run.card.fallback_badge' : `run.card.badge_${c.kind}`; delete what.icon; }
  if (note) {
    const key = c.held ? 'run.card.badge_held' : c.isNew && !fallback ? 'run.card.badge_new' : null;
    if (key === null) note.hidden = true; else { note.text_key = key; delete note.icon; }
  }
}

const isCard = (el: LayoutElement): boolean => el.role === 'row' && el.name.startsWith('card ');

/** The build strip over the cards: the run's weapons left of its rule, its relics right of it; the sample's filled and empty slots are the patterns. */
function bindBuildStrip(elements: LayoutElement[], state: NonNullable<BindContext['state']>): void {
  const strip = [...each(elements)].find((el) => el.name === 'build strip');
  if (strip === undefined) return;
  const slots = kids(strip).filter((el) => /^build strip slot \d+/.test(el.name));
  const rule = kids(strip).find((el) => el.name === 'build strip rule');
  const filled = slots.find((el) => kids(el).length > 0);
  const empty = slots.find((el) => kids(el).length === 0);
  if (filled === undefined || empty === undefined || rule?.box === undefined) return;
  const ruleX = rule.box[0]!;
  let w = 0;
  let r = 0;
  const made = slots.map((place) => {
    const left = (place.box?.[0] ?? 0) < ruleX;
    const slot = left ? state.build.weapons[w++] : state.build.relics[r++];
    const copy = structuredClone(slot === undefined ? empty : filled);
    if (place.box !== undefined) copy.box = [...place.box];
    copy.name = slot === undefined ? place.name.replace(/,.*$/, ', empty') : place.name.replace(/,.*$/, `, ${slot.item}`);
    if (slot !== undefined) setPips(kids(copy).filter((k) => / rank pip /.test(k.name)), slot.rank);
    return copy;
  });
  strip.children = [...kids(strip).filter((el) => !slots.includes(el)), ...made];
}

function bindHand(elements: LayoutElement[], { state }: BindContext & { state: NonNullable<BindContext['state']> }): void {
  bindHud(elements, state);
  const overlay = state.run.overlay;
  if (overlay === null || overlay.kind !== 'hand') return;
  const cards = [...each(elements)].filter(isCard);
  // The form of a body on this shape, from any card of the file that carries it.
  const parts = cards.flatMap((el) => kids(el));
  const form: BodyForm = { statHeight: parts.find((k) => / stat \d+$/.test(k.name))?.box?.[3], descLines: parts.find((k) => / description$/.test(k.name))?.lines };
  cards.forEach((el, i) => { const c = overlay.cards[i]; if (c === undefined) el.hidden = true; else bindCard(el, c, state.meta.level.land, form); });
  // PICK (game-plan/SCREENS-run.md, the hand's counter "{from} of {to}"): the hand on show is the first of those still owed.
  setVars(elements, 'run.card.queue', { from: 1, to: 1 + state.xp.handQueue.length });
  if (state.xp.handQueue.length === 0) for (const el of byKey(elements, 'run.card.queue')) el.hidden = true;
  const c = state.charges;
  for (const [tool, left] of [['reroll', c.reroll], ['hold', c.hold], ['banish', c.banish]] as const) {
    for (const el of byKey(elements, `run.card.tool_${tool}`)) { el.vars = { charges: left }; if (left <= 0) el.off = true; }
  }
  // Exact-rules C5, LR234, as the cards module pays it: the hand's cost times skip_xp_share, rounded down, never under its floor.
  setVars(elements, 'run.card.tool_skip_xp', { xp: Math.max(SKIP_FLOOR_XP, Math.floor(overlay.cost * settingNumber('skip_xp_share'))) });
  bindBuildStrip(elements, state);
}

function bindBanish(elements: LayoutElement[], { state }: BindContext & { state: NonNullable<BindContext['state']> }): void {
  bindHud(elements, state);
  const overlay = state.run.overlay;
  if (overlay === null || overlay.kind !== 'hand' || overlay.banishAsk === null) return;
  const c = overlay.cards[overlay.banishAsk];
  if (c === undefined) return;
  const name = c.item === null ? '' : nameOf(c.item);
  for (const key of ['run.card.banish_title', 'run.card.banish_carried', 'run.card.banish_new']) setVars(elements, key, { item: name, name, weapon: name });
  const card = [...each(elements)].find(isCard);
  if (card) bindCard(card, c, state.meta.level.land, { statHeight: kids(card).find((k) => / stat \d+$/.test(k.name))?.box?.[3], descLines: kids(card).find((k) => / description$/.test(k.name))?.lines });
}
export const bind: Binder = (elements, ctx) => {
  const { state } = ctx;
  if (state === null) return;
  if (ctx.screen === 'banish_confirm') bindBanish(elements, { ...ctx, state }); else bindHand(elements, { ...ctx, state });
};
