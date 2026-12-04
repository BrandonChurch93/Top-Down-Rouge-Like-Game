// The binder of the Level up hand and of its Banish prompt. See src/ui/bind.ts for a binder's shape.
import { settingNumber, weapons } from '../../data/index';
import { SKIP_FLOOR_XP } from '../../sim/cards/index';
import type { HandCard, State } from '../../sim/contract/index';
import { bindHud, byKey, each, kids, setPips, setText, setVars } from '../bind';
import type { BindContext, Binder } from '../bind';
import type { LayoutElement } from '../layouts';
import { sizeAt } from '../text-size';
import { nameOf, words } from '../words';
import { bodyLines, partnerItems, partnerLine } from '../card-lines';
import { showItem, shownItem } from '../item-art';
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
    else if (/ art$/.test(el.name) && el.picture !== undefined) out['art'] = el;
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

/** The places of a box's left, top, width and height among its four numbers. */
const X = 0;
const Y = 1;
const WIDTH = 2;
const HEIGHT = 3;
type Box = [number, number, number, number];
const boxOf = (el: LayoutElement | undefined): Box | undefined => el?.box as Box | undefined;
const endOf = (el: LayoutElement): number => (el.box?.[Y] ?? 0) + (el.box?.[HEIGHT] ?? 0);

/**
 * The share of its size a glyph of the stand-in face is wide, on average: only to tell how many lines a
 * text takes and how wide a foot's words are, so the lines stand clear of each other. Not a value of the game.
 */
const GLYPH_SHARE = 9 / 20;
/** How wide the words of a line are in the stand-in face, about. */
const wide = (line: Line, size: number): number => words(line.key, line.vars).length * size * GLYPH_SHARE;
/** The lines a text takes in a width, of the lines it may take. */
const linesIn = (width: number, room: number, may: number): number => Math.min(Math.max(1, may), Math.max(1, Math.ceil(width / Math.max(1, room))));
/** The passes of the fitting of a card's lines into its room: the lines' count changes as they are set smaller. Not a value of the game. */
const FIT_PASSES = 8;
/** Less than this of a layout's unit under the room is the rounding of the sums, not a line that left the card. */
const HAIR = 1 / 100;

/**
 * What the hand's file tells of a card's form, from any card of it that carries the thing: the height of one
 * stat line and of one line of a foot, the lines a description may take, the least room the cards leave between
 * their lowest line and their lower edge and between a body's end and the foot rule under it, the step from one
 * foot picture to the next, and the width of a tag by its words.
 */
interface CardForm { statHeight: number | undefined; descLines: number | undefined; footLine: number | undefined; pad: number; ruleGap: number; picStep: number | undefined; tagWidths: Record<string, number>; /** The size a line's words are drawn at in this file (the Text size), for the room they take. */ drawn(el: LayoutElement, size: number): number }

/** The foot rule lies under the body (the upright forms), not beside it (the sideways phone's row). */
function footsUnderBody(p: ReturnType<typeof cardParts>): boolean {
  const body = boxOf(p.body[0]);
  const rule = boxOf(p['footRule']);
  return body !== undefined && rule !== undefined && rule[X] + rule[WIDTH] > body[X] && rule[X] <= body[X] + body[WIDTH];
}

function formOf(cards: LayoutElement[], file: BindContext['file']): CardForm {
  const parts = cards.flatMap((el) => kids(el));
  let pad = Infinity;
  let ruleGap = Infinity;
  let picStep: number | undefined;
  let footLine: number | undefined;
  const tagWidths: Record<string, number> = {};
  for (const card of cards) {
    const p = cardParts(card);
    const height = card.box?.[HEIGHT];
    const low = [...p.body, ...p.feet, ...p.pictures].filter((el) => el.box !== undefined).map(endOf);
    if (height !== undefined && low.length > 0) pad = Math.min(pad, height - Math.max(...low));
    const rule = boxOf(p['footRule']);
    if (rule !== undefined && p.body.length > 0 && footsUnderBody(p)) ruleGap = Math.min(ruleGap, rule[Y] - Math.max(...p.body.map(endOf)));
    for (const foot of p.feet) {
      if (foot.box !== undefined) footLine = Math.min(footLine ?? Infinity, foot.box[HEIGHT]!);
      const [one, two] = p.pictures.filter((el) => el.name.startsWith(`${foot.name} `)).map((el) => el.box?.[X]).filter((x): x is number => x !== undefined).sort((a, b) => a - b);
      if (one !== undefined && two !== undefined) picStep = two - one;
    }
    for (const tag of p.badges) if (tag.text_key !== undefined && tag.box !== undefined) tagWidths[tag.text_key] ??= tag.box[WIDTH]!;
  }
  return {
    statHeight: parts.find((k) => / stat \d+$/.test(k.name))?.box?.[HEIGHT], descLines: parts.find((k) => / description$/.test(k.name))?.lines, footLine,
    pad: Number.isFinite(pad) ? Math.max(0, pad) : 0, ruleGap: Number.isFinite(ruleGap) ? Math.max(0, ruleGap) : 0, picStep, tagWidths,
    drawn: (el, size) => sizeAt(el, file, size),
  };
}

/** A card's lower part as it would stand with its lines set at a share of their size: the body's lines, the foot rule, the foot's words and pictures. */
interface Lower { lines: LayoutElement[]; rule: number | undefined; foot: { box: Box; lines: number; size: number | undefined } | null; pictures: Box[]; from: number; end: number }

/**
 * The lower part of a card. The sample's lines are the pattern (where they stand, how they are set), the
 * card's own lines are the content, one under the other from where the sample's first line stands; each line
 * is as high as the lines its words take. The foot rule stands where the sample's stands, or under a body
 * that ends lower; the foot is its pictures, then its words, set as the sample sets them (from the left on
 * the phones, one centred group on the iPad and the computer: research/round7/compose/look/level_up/RULES.md
 * l.95, P2C-56 (b)), so the words never stand on a picture.
 */
function layLower(card: LayoutElement, p: ReturnType<typeof cardParts>, lines: Line[], partner: Line | null, form: CardForm, share: number): Lower {
  const slots = [...p.body].sort((a, b) => (a.box?.[Y] ?? 0) - (b.box?.[Y] ?? 0));
  const first = boxOf(slots[0]);
  const made: LayoutElement[] = [];
  let from = 0;
  let bodyEnd = 0;
  if (first !== undefined) {
    const [x, top, width] = first;
    const lineH = (form.statHeight ?? slots.find((s) => / stat \d+$/.test(s.name))?.box?.[HEIGHT] ?? first[HEIGHT]) * share;
    const sampleEnd = Math.max(...slots.map(endOf));
    let y = top;
    lines.forEach((line, i) => {
      const isDesc = !line.key.startsWith('card.stat.') && Object.keys(line.vars).length === 0 || line.key.startsWith('run.card.fallback_');
      const pattern = slots.find((s) => isDesc === / description$/.test(s.name)) ?? slots[0]!;
      const copy = structuredClone(pattern);
      const size = (copy.size ?? 0) * share;
      const may = isDesc ? form.descLines ?? copy.lines ?? 1 : copy.lines ?? 1;
      const takes = linesIn(wide(line, form.drawn(copy, size)), width, may);
      // A description that stands alone has the whole room of the sample's lines, and every line it may take.
      const alone = isDesc && lines.length === 1;
      const h = alone ? Math.max(lineH * takes, sampleEnd - top) : lineH * takes;
      copy.box = [x, y, width, h];
      copy.lines = alone ? may : takes;
      if (copy.size !== undefined) copy.size = size;
      copy.name = `${card.name} line ${i + 1}`;
      copy.text_key = line.key;
      copy.vars = line.vars;
      delete copy.text;
      y += h;
      made.push(copy);
    });
    from = top;
    bodyEnd = y;
  }
  const out: Lower = { lines: made, rule: undefined, foot: null, pictures: [], from, end: bodyEnd };
  const foot = p.feet.find((el) => el.text_key?.startsWith('run.card.partner_'));
  const footBox = boxOf(foot);
  if (partner === null || foot === undefined || footBox === undefined) return out;
  const under = footsUnderBody(p);
  const rule = boxOf(p['footRule']);
  // The partner line takes the first foot's place where the sample's card held another line over it.
  const firstTop = Math.min(...p.feet.map((el) => el.box?.[Y] ?? Infinity));
  if (rule !== undefined) out.rule = under && made.length > 0 ? Math.max(rule[Y], bodyEnd + form.ruleGap) : rule[Y];
  const top = out.rule === undefined || rule === undefined ? Math.max(firstTop, under ? bodyEnd : firstTop) : out.rule + (firstTop - rule[Y]) * share;
  const [areaX, , areaW] = rule ?? footBox;
  const own = p.pictures.filter((el) => el.name.startsWith(`${foot.name} `));
  const picture = boxOf(own[0] ?? p.pictures[0]);
  const count = picture === undefined ? 0 : Object.keys(partner.vars).length;
  const size = (foot.size ?? 0) * share;
  const [picW, picH] = picture === undefined ? [0, 0] : [picture[WIDTH], picture[HEIGHT]];
  const fromLeft = foot.align === 'left';
  const sampleGap = picture !== undefined && footBox[X] > picture[X] + picW ? footBox[X] - picture[X] - picW : undefined;
  const gap = form.picStep !== undefined && form.picStep > picW ? form.picStep - picW : sampleGap ?? size * GLYPH_SHARE;
  const lead = count === 0 ? 0 : count * picW + count * gap;
  const room = areaW - lead;
  const width = wide(partner, form.drawn(foot, size));
  const takes = linesIn(width, room, foot.lines ?? 1);
  const wordsH = (form.footLine ?? footBox[HEIGHT]) * share * takes;
  const rowH = Math.max(wordsH, picH);
  const left = fromLeft || takes > 1 ? areaX : areaX + (room - Math.min(width, room)) / 2;
  for (let i = 0; i < count; i++) out.pictures.push([left + i * (picW + gap), top + (rowH - picH) / 2, picW, picH]);
  out.foot = { box: [left + lead, top + (rowH - wordsH) / 2, areaX + areaW - left - lead, wordsH], lines: takes, size: foot.size === undefined ? undefined : size };
  // Beside the body (the sideways phone's row) the column that ends lower is the one to fit.
  if (under || top + rowH > bodyEnd) { out.end = top + rowH; if (!under) out.from = out.rule ?? top; }
  return out;
}

/** The tags over a card: what it is, `New`, `Held`, each as wide as the file draws that tag, one centred row where the sample's row stands. */
function bindTags(card: LayoutElement, places: LayoutElement[], keys: string[], form: CardForm): void {
  const sorted = places.filter((el) => el.box !== undefined).sort((a, b) => a.box![X]! - b.box![X]!);
  const last = sorted[sorted.length - 1];
  if (last === undefined) return;
  const [a, b] = sorted;
  const gap = b === undefined ? 0 : Math.max(0, b.box![X]! - a!.box![X]! - a!.box![WIDTH]!);
  const middle = (sorted[0]!.box![X]! + last.box![X]! + last.box![WIDTH]!) / 2;
  const widths = keys.map((key, i) => form.tagWidths[key] ?? (sorted[i] ?? last).box![WIDTH]!);
  let x = middle - (widths.reduce((sum, w) => sum + w, 0) + gap * (keys.length - 1)) / 2;
  const made = keys.map((key, i) => {
    const copy = structuredClone(sorted[i] ?? last);
    copy.box = copy.box!.map((v, at) => (at === X ? x : at === WIDTH ? widths[i]! : v));
    copy.name = `badge ${key}`;
    copy.text_key = key;
    delete copy.text;
    delete copy.vars;
    delete copy.icon;
    x += widths[i]! + gap;
    return copy;
  });
  card.children = [...kids(card).filter((k) => !places.includes(k)), ...made];
}

function bindCard(card: LayoutElement, c: HandCard, land: number, form: CardForm, found = false): void {
  const p = cardParts(card);
  card.name = `card ${c.item ?? c.kind}`;
  const lines = bodyLines(c.kind, c.item, c.rank, land);
  // The feet: the partner line where the plan gives one. The mount's line ("Your mount gains {stage}") is not
  // told by the rules' state for a card not yet picked: it is taken off, not shown as the sample's.
  const partner = partnerLine(c.kind, c.item);
  // PICK (research/round7/compose/look/level_up/RULES.md l.70, l.86: a hand gives way by its arrival, the
  // pictures, the padding, the strip, then one choice open, and "a stat line ... is never set smaller"; that
  // composing is not carried into the build, only its files are): where a card's lines end under the room its
  // file gives it, the card's lines are set smaller together until they hold, so nothing leaves the card.
  const room = (card.box?.[HEIGHT] ?? Infinity) - form.pad;
  let share = 1;
  let lower = layLower(card, p, lines, partner, form, share);
  for (let pass = 0; pass < FIT_PASSES && lower.end > room + HAIR && room > lower.from; pass++) {
    share *= (room - lower.from) / (lower.end - lower.from);
    lower = layLower(card, p, lines, partner, form, share);
  }
  card.children = [...kids(card).filter((k) => !p.body.includes(k) && !p.pictures.includes(k)), ...lower.lines];
  const foot = lower.foot === null ? undefined : p.feet.find((el) => el.text_key?.startsWith('run.card.partner_'));
  for (const el of p.feet) if (el !== foot) el.hidden = true;
  if (foot !== undefined && lower.foot !== null && partner !== null) {
    foot.text_key = partner.key;
    foot.vars = partner.vars;
    foot.box = lower.foot.box;
    foot.lines = lower.foot.lines;
    foot.align = 'left';
    if (lower.foot.size !== undefined) foot.size = lower.foot.size;
    const pattern = p.pictures.find((el) => el.name.startsWith(`${foot.name} `)) ?? p.pictures[0];
    // Each picture of the foot is a partner's own, in the line's order (the pattern's is its sample's).
    const partners = partnerItems(c.kind, c.item);
    if (pattern !== undefined) card.children.push(...lower.pictures.map((box, i) => { const made = { ...structuredClone(pattern), box, name: `${foot.name} picture ${i + 1}` }; if (partners[i] !== undefined) showItem(made, partners[i]); return made; }));
  }
  if (p['footRule']) { if (foot === undefined) p['footRule'].hidden = true; else if (lower.rule !== undefined && p['footRule'].box !== undefined) p['footRule'].box = p['footRule'].box.map((v, i) => (i === Y ? lower.rule! : v)); }
  const fallback = c.kind === 'heal' || c.kind === 'gold';
  // The card's own picture: its item's. PICK (the composed files name a fallback's picture `art/cache/pickup_heal`
  // and `pickup_gold`, SEEN in src/ui/layouts/level_up; no file of the plan names them): a fallback's picture
  // is named by that pattern, so a place whose sample is an item never shows that item on a Heal or a Gold card.
  if (p['art']) showItem(p['art'], fallback ? `${FALLBACK_ART}${c.kind}` : c.item ?? '');
  if (p['name']) setText(p['name'], fallback ? words(`run.card.fallback_${c.kind}_name`) : nameOf(c.item ?? ''));
  const element = c.kind === 'weapon' && c.item !== null ? (weapons[c.item] as unknown as { element?: string } | undefined)?.element : undefined;
  if (p['kind']) { if (element !== undefined) p['kind'].text_key = `card.element.${element.toLowerCase()}`; else p['kind'].hidden = true; }
  if (p['rankWords']) {
    if (fallback) p['rankWords'].hidden = true;
    else if (c.isNew) { p['rankWords'].text_key = 'run.card.rank_new'; delete p['rankWords'].vars; }
    else { p['rankWords'].text_key = 'run.card.rank_change'; p['rankWords'].vars = { from: c.rank - 1, to: c.rank }; }
  }
  if (fallback) for (const pip of p.pips) pip.hidden = true; else setPips(p.pips, c.rank);
  // The tags: what the card is, then `New` and `Held` where they hold; no tag of the sample's stays on a card it does not tell of.
  // The loan of a found weapon reads `Found` where a new item reads `New` (game-plan/SCREENS-run.md l.408, "with a
  // `Found` badge"; exact-rules l.69, E2; SEEN: the Round 6 picture UI58-1_m3, `Weapon` then `Found` on the light
  // plate of `New`, and no `New` in the row).
  bindTags(card, p.badges, [fallback ? 'run.card.fallback_badge' : `run.card.badge_${c.kind}`, ...(c.isNew && !fallback ? [found ? FOUND : 'run.card.badge_new'] : []), ...(c.held ? ['run.card.badge_held'] : [])], form);
}

/** The head of the name of a fallback card's picture in the composed files (`pickup_heal`, `pickup_gold`). */
const FALLBACK_ART = 'pickup_';

/** The tag of a found weapon's loan (game-plan/GAME-PLAN-text.md l.142). */
export const FOUND = 'run.card.badge_found';
/**
 * The card is the ride's loan of a found weapon (the contract's meta.start.loan; exact-rules l.69, E2: "a
 * guaranteed legal new-weapon choice, with FOUND"; l.71, E3: "use FOUND to mark the trial"), not yet carried.
 */
const isLoan = (state: State, c: HandCard): boolean => c.item !== null && c.isNew && c.item === state.meta.start.loan;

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
    // The slot's picture is the held thing's own (the pattern slot's is its sample's).
    if (slot !== undefined) for (const k of each([copy])) showItem(k, shownItem(slot));
    if (slot !== undefined) setPips(kids(copy).filter((k) => / rank pip /.test(k.name)), slot.rank);
    return copy;
  });
  strip.children = [...kids(strip).filter((el) => !slots.includes(el)), ...made];
}

function bindHand(elements: LayoutElement[], { state, file }: BindContext & { state: NonNullable<BindContext['state']> }): void {
  bindHud(elements, state);
  const overlay = state.run.overlay;
  if (overlay === null || overlay.kind !== 'hand') return;
  const cards = [...each(elements)].filter(isCard);
  // The form of a card on this shape, from the cards of the file as it stands.
  const form = formOf(cards, file);
  cards.forEach((el, i) => { const c = overlay.cards[i]; if (c === undefined) el.hidden = true; else bindCard(el, c, state.meta.level.land, form, isLoan(state, c)); });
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

function bindBanish(elements: LayoutElement[], { state, file }: BindContext & { state: NonNullable<BindContext['state']> }): void {
  bindHud(elements, state);
  const overlay = state.run.overlay;
  if (overlay === null || overlay.kind !== 'hand' || overlay.banishAsk === null) return;
  const c = overlay.cards[overlay.banishAsk];
  if (c === undefined) return;
  const name = c.item === null ? '' : nameOf(c.item);
  for (const key of ['run.card.banish_title', 'run.card.banish_carried', 'run.card.banish_new']) setVars(elements, key, { item: name, name, weapon: name });
  const card = [...each(elements)].find(isCard);
  if (card) bindCard(card, c, state.meta.level.land, formOf([card], file), isLoan(state, c));
}
export const bind: Binder = (elements, ctx) => {
  const { state } = ctx;
  if (state === null) return;
  if (ctx.screen === 'banish_confirm') bindBanish(elements, { ...ctx, state }); else bindHand(elements, { ...ctx, state });
};
