// The binder of the Level up hand and of its Banish prompt. See src/ui/bind.ts for a binder's shape.
import { settingNumber, weapons } from '../../data/index';
import { SKIP_FLOOR_XP } from '../../sim/cards/index';
import type { HandCard } from '../../sim/contract/index';
import { bindHud, byKey, each, kids, setPips, setText, setVars } from '../bind';
import type { BindContext, Binder } from '../bind';
import type { LayoutElement } from '../layouts';
import { nameOf, words } from '../words';

export const screens = ['level_up', 'banish_confirm'] as const;

/** The elements of a card of the hand by what they are, whatever the sample item was called. */
function cardParts(card: LayoutElement): Record<string, LayoutElement | undefined> & { rest: LayoutElement[]; badges: LayoutElement[]; pips: LayoutElement[] } {
  const out: Record<string, LayoutElement | undefined> = {};
  const rest: LayoutElement[] = [];
  const badges: LayoutElement[] = [];
  let pips: LayoutElement[] = [];
  for (const el of kids(card)) {
    if (/ name$/.test(el.name)) out['name'] = el;
    else if (/ kind$/.test(el.name)) out['kind'] = el;
    else if (/ rank words$/.test(el.name)) out['rankWords'] = el;
    else if (/ rank$/.test(el.name)) pips = kids(el);
    else if (/^badge /.test(el.name)) badges.push(el);
    else if (/ (stat \d+|description|foot \d+( picture \d+)?|foot rule)$/.test(el.name)) rest.push(el);
  }
  return Object.assign(out, { rest, badges, pips });
}

function bindCard(card: LayoutElement, c: HandCard): void {
  const p = cardParts(card);
  // STAND-IN (ui.card-lines): the lines of a card (what the rank changes, its partner, its mutation) are the
  // cards module's to tell; the stub tells none, so the sample's lines are taken off, not shown as the run's.
  for (const el of p.rest) el.hidden = true;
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
  card.name = `card ${c.item ?? c.kind}`;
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
  cards.forEach((el, i) => { const c = overlay.cards[i]; if (c === undefined) el.hidden = true; else bindCard(el, c); });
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
  if (card) bindCard(card, c);
}
export const bind: Binder = (elements, ctx) => {
  const { state } = ctx;
  if (state === null) return;
  if (ctx.screen === 'banish_confirm') bindBanish(elements, { ...ctx, state }); else bindHand(elements, { ...ctx, state });
};
