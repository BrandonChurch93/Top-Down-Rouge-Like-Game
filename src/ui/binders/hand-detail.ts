// The detail on demand of the Level Up hand, its drawing (kit/addenda/037-level-up-is-a-moment.md, rule 4:
// "Everything else a card says today stands on demand and nowhere else: `New` or `Rank {from} to {to}`, every
// stat line, the element, the mount's line, the evolve line, a tool's dimmed reason. On demand is: the detail
// strip [...]; and the sheet over the card, wherever a finger rests on a card for `level_up_long_press_s`, on
// every shape. A long press never chooses, and lifting the finger closes the sheet"; point 13 of the planning's
// mail: how the sheet is drawn is the build's). The lead's order of Dec 6, 2026, 12:16 PM MT: "the sheet drawn
// from the fact ui.handDetail (the index of the card or the tool, or null), in your binder; he [the apps
// builder] keeps the rest of the finger and the fact."
//
// The file draws and works out no rule: what a pick tells comes by the rules' own door (src/sim/cards/told.ts,
// `cardTold`), a card's lines from the plan's (src/ui/card-lines.ts), every word by its key. It types no size:
// each line of a sheet is set as the bound card sets its own line of that kind (the card's own pieces are the
// patterns), and takes the room its words need by the face's own widths (src/ui/own-words.ts, `needOf`).
import { cardTold, toolTold } from '../../sim/cards/told';
import type { CardTold, ToolTold, ToolWord } from '../../sim/cards/told';
import type { HandCard, HandOverlay, State } from '../../sim/contract/index';
import { factsOf } from '../../sim/weapons/recipes';
import { kids } from '../bind';
import type { BindContext, Binder } from '../bind';
import { bodyLines, partnerLine } from '../card-lines';
import type { Line } from '../card-lines';
import type { LayoutElement } from '../layouts';
import { LINE_HEIGHT, needOf, widestPiece, wordWidth } from '../own-words';
import { inkAir, kitInset } from '../sheet-inset';
import { hasWords } from '../words';
import { unitsPerPt } from '../window-rule';

/**
 * The fact the app gives of a finger at rest (the apps builder's word of Dec 6, 2026, 12:47 PM MT): `card` is
 * the card's visible position, the same count as the moment's `chosen`; `tool` is the control's own id as the
 * layout names it; null where no finger rests long enough or none is down.
 */
export type HandDetail = { card: number } | { tool: string } | null;

const [X, Y, W, H] = [0, 1, 2, 3] as const;
type Box = [number, number, number, number];
const HALVES = 2;
/** The names a hand's file gives its cards and its tools (src/ui/binders/level_up.ts, `isCard`; the files' `kind`). */
const isCard = (el: LayoutElement): boolean => el.role === 'row' && el.name.startsWith('card ') && el.hidden !== true;
const isTool = (el: LayoutElement): boolean => el.kind === 'tool' && el.hidden !== true;
const TOOL = 'tool ';
/** The words of the stage card (game-plan/GAME-PLAN-text.md l.985 on) and of a card's rank and element. */
const STAGE_WORD = 'card.mutation.stage';
const stageName = (id: string): string => `card.mutation.${id}.name`;
const stageLine = (id: string): string => `card.mutation.${id}.line`;
const RANK_NEW = 'run.card.rank_new';
const RANK_CHANGE = 'run.card.rank_change';
const ELEMENT_KEY = 'card.element.';
/** What a tool does (game-plan/GAME-PLAN-text.md, the hand's tools). */
const helpOf = (tool: string): string => `run.card.help_${tool}`;
/**
 * WHY A TOOL STANDS DIM, IN THE PLAN'S WORDS. The reason is the rules' (src/sim/cards/told.ts, `toolTold`); the
 * line of each is the lead's mapping of Dec 6, 2026, 1:47 PM MT: "used to run.card.tool_dim_used; noItem to
 * run.card.tool_dim_hold, _banish or _skip by the tool; fixed to run.card.tool_dim_reroll; held to the words of
 * _used". A tool that is ready has no line.
 * PICK D23 (the mapping names no line of Reroll's on a hand of fallbacks alone; game-plan/GAME-PLAN-text.md gives
 * Reroll the one dim line run.card.tool_dim_reroll, and the door's own word of it, told.ts: "both words take the
 * same line of the screen"): Reroll's noItem takes the line of its own name, as the other three tools' does.
 */
const dimOf = (tool: string): string => `run.card.tool_dim_${tool}`;
const USED = 'run.card.tool_dim_used';
export const REASON: Record<ToolWord, (tool: string) => string | null> = {
  ready: () => null,
  used: () => USED,
  noItem: dimOf,
  fixed: () => dimOf('reroll'),
  held: () => USED,
};
/** The kit's plate of a caption on demand, set as the menus' own are (src/ui/layouts/main_menu, `tooltip words`: `small`, two lines). */
const CAPTION = { part: 'tooltip', style: 'small', lines: 2 } as const;
/** A sheet stands to be read: it is no control, so a long press "never chooses". */
const READ = 'read';

/** The pieces of a bound card a sheet's lines are set by (src/ui/binders/level_up.ts, `cardParts`: the same names). */
function patternsOf(card: LayoutElement): { name?: LayoutElement; rank?: LayoutElement; kind?: LayoutElement; stat?: LayoutElement; rule?: LayoutElement; pad: number } {
  const all = kids(card);
  const shown = all.filter((el) => el.hidden !== true);
  const insets = all.filter((el) => el.box !== undefined && el.box[X]! > 0 && !el.name.startsWith('badge ')).map((el) => el.box![X]!);
  return {
    name: all.find((el) => / name$/.test(el.name)),
    rank: all.find((el) => / rank words$/.test(el.name)),
    kind: shown.find((el) => / kind$/.test(el.name) && el.text_key?.startsWith(ELEMENT_KEY) === true),
    stat: shown.find((el) => / (stat \d+|description)$/.test(el.name)) ?? all.find((el) => / (stat \d+|description)$/.test(el.name)),
    rule: all.find((el) => / rule$/.test(el.name) && el.fill !== undefined && el.box !== undefined && el.box[W]! > el.box[H]!),
    // The card's own air: the least any piece of it stands in from its left edge.
    pad: insets.length === 0 ? 0 : Math.min(...insets),
  };
}

/** The box about every piece a file lays: the page. */
function pageOf(elements: readonly LayoutElement[]): Box {
  const boxes = elements.filter((el) => el.box !== undefined).map((el) => el.box as Box);
  const [left, top] = [Math.min(...boxes.map((b) => b[X])), Math.min(...boxes.map((b) => b[Y]))];
  return [left, top, Math.max(...boxes.map((b) => b[X] + b[W])) - left, Math.max(...boxes.map((b) => b[Y] + b[H])) - top];
}
/** A place kept inside a room: as near `at` as the room allows. */
const kept = (at: number, size: number, from: number, room: number): number => Math.max(from, Math.min(at, from + room - size));

/** Less than this of a unit is the same place (the files write three decimals at the most). */
const HAIR = 1e-3;
/** A thing of the hand a sheet may hide whole and may not cut: across, and from its top to its foot. */
interface Span { left: number; right: number; top: number; foot: number; line?: boolean; tool?: boolean }
const shown = (el: LayoutElement): boolean => el.hidden !== true && el.box !== undefined;
const says = (el: LayoutElement): boolean => (el.text ?? '') !== '' || el.text_key !== undefined || el.name_id !== undefined;
const holds = (outer: Box, inner: Box): boolean =>
  outer[X] <= inner[X] + HAIR && outer[Y] <= inner[Y] + HAIR && outer[X] + outer[W] >= inner[X] + inner[W] - HAIR && outer[Y] + outer[H] >= inner[Y] + inner[H] - HAIR;
const spanOf = (el: LayoutElement, x = 0, y = 0): Span => {
  const b = el.box as Box;
  return { left: x + b[X], right: x + b[X] + b[W], top: y + b[Y], foot: y + b[Y] + b[H] };
};
/** Every line of words a thing holds, where the page shows it. */
const wordsIn = (el: LayoutElement, x: number, y: number): Span[] => [
  ...(says(el) ? [spanOf(el, x, y)] : []),
  ...kids(el).filter(shown).flatMap((k) => wordsIn(k, x + el.box![X]!, y + el.box![Y]!)),
];

// Screen 15: the whole lesson stays until the hand closes. A side of the sheet can
// cut the plate even when its top and foot clear the words. Measure a tool as
// one piece with its count, payout and key cap, even outside the button box.
function envelope(el: LayoutElement, x = 0, y = 0): Span {
  const box = spanOf(el, x, y);
  const pieces = kids(el).filter(k => shown(k) && k.opacity !== 0).map(k => envelope(k, box.left, box.top));
  return pieces.reduce((a, b) => ({
    left: Math.min(a.left, b.left), right: Math.max(a.right, b.right),
    top: Math.min(a.top, b.top), foot: Math.max(a.foot, b.foot),
  }), box);
}

/**
 * What the hand lays where a sheet over `card` may come: every other card with its tags, every
 * group that is no ground of the card (the strip of the build), each whole; and every line of words of
 * anything else (`line`: the title, the figures of the ride), which is not of the choice and is never hidden.
 * What lies under the layer that dims the page (the last bare thing as large as the page) is not read: the
 * field and what stands on it.
 */
function thingsAbout(elements: readonly LayoutElement[], card: LayoutElement, page: Box): Span[] {
  let from = 0;
  elements.forEach((el, n) => { if (shown(el) && kids(el).length === 0 && !says(el) && holds(el.box as Box, page)) from = n + 1; });
  return elements.slice(from).filter((el) => el !== card && shown(el)).flatMap((el) => {
    if (isCard(el) || el.name === PANE) return [envelope(el)];
    if (el.part === 'plate.lesson' || el.name.startsWith('title banner ') || el.text_key === 'run.card.title') return [{ ...envelope(el), line: true }];
    if (isTool(el)) return [{ ...envelope(el), tool: true }];
    if (kids(el).some(shown) && !holds(el.box as Box, card.box as Box)) return [envelope(el)];
    return wordsIn(el, 0, 0).map((t) => ({ ...t, line: true }));
  });
}

/**
 * Where a sheet rests (the lead's fault (3) of Dec 6, 2026, 1:23 PM MT: "the sheet ends on a border of a card
 * or between two cards, never through a line of words"). It begins at `top` or higher, ends at `foot` or lower
 * (its card is whole under it), holds `need` of lines, stays on the page, and neither its top nor its foot
 * cuts a thing; it hides whole only what is of the choice (a card, a tool, the strip of the build), never a
 * `line` of anything else. Where the sheet as it is laid first (begun at its card, as tall as its lines) does
 * so, it stands. PICK D7 (the lead's words name both a border and a place between two cards, and no line says
 * which): else of every such rest the SHORTEST stands, so the least is hidden and the least of the sheet is
 * bare; of two as short, the one nearest its card's top.
 */
function rest(top: number, foot: number, need: number, page: Box, things: readonly Span[]): { y: number; tall: number } | null {
  const [pageTop, pageFoot] = [page[Y], page[Y] + page[H]];
  const cut = (edge: number): boolean => things.some((t) => t.top + HAIR < edge && edge < t.foot - HAIR);
  const hides = (from: number, to: number): boolean => things.some((t) => t.line === true && t.top < to - HAIR && from < t.foot - HAIR);
  const rests = (from: number, to: number): boolean => !cut(from) && !cut(to) && !hides(from, to);
  const tall = Math.max(need, foot - top);
  if (tall > page[H] + HAIR) return null;
  const first = kept(top, tall, pageTop, page[H]);
  if (rests(first, first + tall)) return { y: first, tall };
  const edges = [pageTop, pageFoot, ...things.flatMap((t) => [t.top, t.foot])];
  const tops = [top, ...edges].filter((t) => t <= top + HAIR);
  const feet = [foot, ...edges].filter((f) => f >= foot - HAIR);
  const pairs = [
    ...tops.map((t): [number, number] => [t, Math.max(foot, t + need)]),
    ...feet.map((f): [number, number] => [Math.min(top, f - need), f]),
    ...tops.flatMap((t) => feet.map((f): [number, number] => [t, f])),
  ].filter(([t, f]) => f - t >= need - HAIR && t >= pageTop - HAIR && f <= pageFoot + HAIR && rests(t, f));
  if (pairs.length === 0) return null;
  // After the first rest fails, prefer keeping all the controls visible.
  const clear = pairs.filter(([a, b]) => !things.some(t => t.tool && t.top < b - HAIR && a < t.foot - HAIR));
  const [y, end] = (clear.length ? clear : pairs).reduce((best, pair) => {
    const less = pair[1] - pair[0] - (best[1] - best[0]);
    return less < -HAIR || (less <= HAIR && pair[0] > best[0]) ? pair : best;
  });
  return { y, tall: end - y };
}

/**
 * What the hand lays where a tool's plate may come: every other tool, whole, and every row of words and every
 * small picture of anything else (a card's, the strip's, the title's, the ride's figures; `rowsIn`). Under the layer that dims the page
 * nothing is read, as for a sheet.
 */
function thingsUnderPlate(elements: readonly LayoutElement[], tool: LayoutElement, page: Box, file: BindContext['file']): Span[] {
  let from = 0;
  elements.forEach((el, n) => { if (shown(el) && kids(el).length === 0 && !says(el) && holds(el.box as Box, page)) from = n + 1; });
  return elements.slice(from).filter((el) => el !== tool && shown(el)).flatMap((el) => (isTool(el) ? [spanOf(el)] : rowsIn(el, 0, 0, file, tool.box![H]!)));
}
/**
 * What a thing shows that an edge may not cut, where the page shows it. Its rows of words: an element that says
 * something takes the rows its words need in its width (src/ui/own-words.ts, `needOf`), the rows together where
 * the composer sets them in its box (src/ui/compose.ts: at its top, at its foot, else in its middle), each as
 * high as its letters: the leading between two rows is air, and an edge may stand in it. Where the rows are not
 * sure, the element's whole box stands for its words: words beside an icon (the painter breaks them in the
 * room the icon leaves), words that ask more than their box (the painter sets them smaller), and every word
 * before the table of widths has come. A small picture (a pip, a picture beside a line), whole: one no taller
 * than `tall`, a tool's height.
 */
function rowsIn(el: LayoutElement, x: number, y: number, file: BindContext['file'], tall?: number): Span[] {
  if (tall === undefined && el.opacity === 0) return [];
  const own: Span[] = [];
  const whole = spanOf(el, x, y);
  if (says(el)) {
    const need = el.icon === undefined ? needOf(el, file) : null;
    if (need === null || need.lines < 1 || need.height > whole.foot - whole.top + HAIR) own.push(whole);
    else {
      const air = whole.foot - whole.top - need.height;
      const first = whole.top + (el.valign === 'top' ? 0 : el.valign === 'bottom' ? air : air / HALVES);
      const high = need.height / need.lines;
      const lead = Math.max(0, high - high / (el.line_height ?? LINE_HEIGHT)) / HALVES;
      for (let n = 0; n < need.lines; n++) own.push({ left: whole.left, right: whole.right, top: first + n * high + lead, foot: first + (n + 1) * high - lead });
    }
  } else if (tall !== undefined && kids(el).filter(shown).length === 0 && (el.picture !== undefined || el.part !== undefined) && whole.foot - whole.top <= tall + HAIR) own.push(whole);
  return [...own, ...kids(el).filter(shown).flatMap((k) => rowsIn(k, x + el.box![X]!, y + el.box![Y]!, file, tall))];
}

/**
 * Where a tool's plate rests (the lead's ruling of Dec 6, 2026, 2:16 PM MT: "it rests as the sheet does, its
 * top on a border of a line of the card above"). Laid, it ends at `foot` (over its tool's top edge) and holds
 * `need`: its words, `words` high, and the air about them, `air` on a side; a line of them is `line` high. It
 * may give: its foot stands where it was laid or on a border of a thing up to a line over that; its top where
 * its lines ask, or on a border up to its words' height over that or half the air of a side under it; never off
 * the page. Of those places it takes the one whose top and foot cut the fewest things (none, where one cuts
 * none); of places that cut as little, the foot nearest its tool, then the top nearest where its lines ask it.
 * PICK D8 (the ruling names the top; the foot cuts a row too where the plate is wider than its tool and lies
 * over what stands beside it): the foot rests too, and only upward: under it the finger rests on the tool.
 * PICK D9 (a sheet hides no line but the choice's; over the first tool of a column stand the title and the
 * ride's figures): a plate may hide a whole row of anything.
 * PICK D10 (the ruling names no bound; a plate over two cards, whose rows stand at different heights, or over
 * a column of tools, finds its nearest rest that cuts nothing far off: measured, more than twice its height, or
 * more than two tools from its own): its foot gives by a line of its words at the most, so it stays by its
 * tool; its top by the height of its words at the most, so its air is never more than its words; within that
 * it cuts as little as it may.
 * PICK D11 (the same ruling; a plate that would cut a thing by a hair grew over whole rows to clear it): the
 * plate may stand tighter about its words by half the air of a side, never more.
 */
function restOver(foot: number, need: number, line: number, words: number, air: number, page: Box, things: readonly Span[]): { y: number; tall: number; places: { t: number; f: number }[] } {
  const pageTop = page[Y];
  const cuts = (edge: number): number => things.filter((t) => t.top + HAIR < edge && edge < t.foot - HAIR).length;
  const edges = [pageTop, ...things.flatMap((t) => [t.top, t.foot])];
  const places = [foot, ...edges].filter((f) => f <= foot + HAIR && f >= foot - line - HAIR)
    .flatMap((f) => [f - need, ...edges].filter((t) => t <= f - need + air / HALVES + HAIR && t >= f - need - words - HAIR && t >= pageTop - HAIR).map((t) => ({ t, f, cut: cuts(t) + cuts(f), off: Math.abs(t - (f - need)) })));
  if (places.length === 0) return { y: Math.max(pageTop, foot - need), tall: need, places };
  const better = (a: typeof places[number], b: typeof places[number]): boolean => {
    if (b.cut !== a.cut) return b.cut < a.cut;
    if (Math.abs(b.f - a.f) > HAIR) return b.f > a.f;
    if (Math.abs(b.off - a.off) > HAIR) return b.off < a.off;
    return b.t < a.t - HAIR;
  };
  const best = places.reduce((a, b) => (better(a, b) ? b : a));
  return { y: best.t, tall: best.f - best.t, places };
}

/** One line of a sheet: a pattern's copy with its own words, laid at the sheet's left. */
function lineOf(pattern: LayoutElement, name: string, line: Line | null): LayoutElement {
  const made = structuredClone(pattern);
  made.name = name;
  delete made.hidden;
  delete made.children;
  if (line !== null) { delete made.text; delete made.name_id; made.text_key = line.key; made.vars = line.vars; }
  return made;
}

/**
 * Stack lines in a sheet `wide` across with `pad` of air about them: each takes the lines its words need in
 * that width, groups stand half the air apart (`gap`, where it is told: a sheet whose `pad` is the kit's inset
 * keeps its card's own air between its groups). Returns the sheet's height, and whether a line took more lines
 * than its pattern is set for. `as` (the sheet over a card): every line is set so, and a plate about a word
 * stands so in the room; where it is not told a line set in the middle is set from the left, as before.
 */
function stack(groups: LayoutElement[][], wide: number, pad: number, file: BindContext['file'], gap: number = pad / HALVES, as?: 'left' | 'center'): { height: number; over: boolean } {
  const inner = wide - pad * HALVES;
  let y = pad;
  let over = false;
  groups.filter((group) => group.length > 0).forEach((group, n) => {
    if (n > 0) y += gap;
    for (const el of group) {
      const own = el.box as Box;
      // A piece that says nothing (a rule) and a plate about its word (the element's) keep their own height; a plate its width too.
      const wordless = el.text === undefined && el.text_key === undefined && el.name_id === undefined;
      const plated = el.part !== undefined;
      el.box = [pad, y, plated ? Math.min(own[W], inner) : inner, own[H]];
      if (plated && as === 'center') el.box[X] = pad + (inner - el.box[W]) / HALVES;
      if (!wordless && !plated) {
        const may = el.lines ?? 1;
        const need = needOf(el, file);
        // PICK D4 (src/ui/own-words.ts, `widthsOwed`: "what was laid then stands as composed, and is laid again
        // when this ends"): before the table of widths has come a line stands in the lines its pattern is set for.
        const lines = need?.lines ?? may;
        if (lines > may) over = true;
        el.lines = lines;
        el.box[H] = need?.height ?? own[H] * lines;
        if (as !== undefined) el.align = as;
        else if (el.align === undefined || el.align === 'center') el.align = 'left';
      }
      y += el.box[H];
    }
  });
  return { height: y + pad, over };
}

/** The pieces of a bound card a detail's lines are set by. */
type Patterns = ReturnType<typeof patternsOf>;

/**
 * What a card says on demand, in groups, each line a copy of `text` or of the card's own piece of that kind:
 * what it is; every stat line; the stage card; the evolve line. `name` begins every line's name.
 * `whole` (the sheet, which hides its card): the card's name stands first, the stage card under a rule of the
 * card's own, and a line whose kind the card lays no piece for is not said (as the sheet stood before the strip).
 * Not `whole` (the strip, beside its card): the card's name is not said again, no rule is laid, and `New` or
 * the rank and the element are set as `text` where the card lays no piece of theirs (rule 4 of 037 has them on
 * demand, and the card's face of 037 holds neither).
 */
function saysOf(p: Patterns, text: LayoutElement, name: string, c: HandCard, told: CardTold, state: State, whole: boolean): LayoutElement[][] {
  const fallback = c.kind === 'heal' || c.kind === 'gold';
  const element = c.kind === 'weapon' && c.item !== null ? factsOf(c.item)?.element : undefined;
  // The stage's id is the door's to tell (`MountTold.id`, "the id its card's text keys hold"): none is worked out here.
  const stage = told.mount === null || !hasWords(stageName(told.mount.id)) ? undefined : told.mount.id;
  const partner = partnerLine(c.kind, c.item, state.build);
  const rank = p.rank ?? (whole ? undefined : text);
  const kind = p.kind ?? (whole ? undefined : text);
  return [
    // What it is: its name as the card shows it, `New` or its rank, its element.
    [
      ...(p.name === undefined || !whole ? [] : [lineOf(p.name, `${name} name`, null)]),
      ...(rank === undefined || fallback ? [] : [lineOf(rank, `${name} rank`, c.isNew ? { key: RANK_NEW, vars: {} } : { key: RANK_CHANGE, vars: { from: c.rank - 1, to: c.rank } })]),
      ...(kind === undefined || element === undefined ? [] : [lineOf(kind, `${name} element`, { key: `${ELEMENT_KEY}${element.toLowerCase()}`, vars: {} })]),
    ],
    // Every stat line of the pick (src/ui/card-lines.ts: the plan's own lines of this rank).
    bodyLines(c.kind, c.item, c.rank, state.meta.level.land, state.build.derived.goldMult, state.gold.collected).map((line, i) => lineOf(text, `${name} line ${i + 1}`, line)),
    // THE STAGE CARD, WHOLE (the lead's ruling of Dec 6, 2026, 12:19 PM MT; game-plan/GAME-PLAN-text.md l.981:
    // "the stage name and one line [...], never a health number (LR56). The stage word sits above the name"):
    // under a rule of the card's own, the stage word, the stage's name, its one line.
    // PICK D3 (the same ruling: "on the face of the card the gold band of the mount keeps run.card.mutation_line"):
    // the detail does not say `Your mount gains {stage}.` again: the stage card names the stage.
    stage === undefined || told.mount === null ? [] : [
      ...(p.rule === undefined || !whole ? [] : [lineOf(p.rule, `${name} stage rule`, null)]),
      lineOf(text, `${name} stage word`, { key: STAGE_WORD, vars: { n: told.mount.stage } }),
      lineOf(p.name === undefined ? text : { ...text, style: p.name.style }, `${name} stage name`, { key: stageName(stage), vars: {} }),
      lineOf(text, `${name} stage line`, { key: stageLine(stage), vars: {} }),
    ],
    // The evolve line, where the plan gives the item one.
    partner === null ? [] : [lineOf(text, `${name} evolve line`, partner)],
  ];
}

/** The sheet over a card: everything the card says, set as the card sets it. */
function cardSheet(elements: LayoutElement[], card: LayoutElement, c: HandCard, told: CardTold, state: State, file: BindContext['file']): LayoutElement | null {
  if (card.box === undefined) return null;
  const p = patternsOf(card);
  const text = p.stat ?? p.rank ?? p.name;
  if (text === undefined) return null;
  const name = `detail ${card.name}`;
  const groups = (): LayoutElement[][] => saysOf(p, text, name, c, told, state, true);
  // PICK D2 (rule 4, "the sheet over the card"; point 17 of the planning's mail, "the full text opens over it"):
  // the sheet is as wide as its card and each line takes the lines its words need in it; it begins where the
  // card does with its tags (so no half of a tag shows over it) and is as tall as its lines, never shorter than
  // the card (so no line of the card shows under it); it stays on the page, its top and its foot on borders
  // of what the hand lays (`rest`).
  // THE SHEET IS SET AS THE CARD IT EXPLAINS (the lead's ruling of Dec 7, 2026, 3:22 AM MT on the sixth reader's
  // table 28, row 3g: "its lines in the middle side to side, the inset of the kit on all four sides, and the face
  // hugs its words top to bottom (where the face is fixed, the block stands in the middle top to bottom). If you
  // hold that a sheet set from the left reads better on the phone, say why in one line and build that: then the
  // inset of the kit stands on the left and the top alike").
  // PICK D8 (the same ruling): "as the card" is read off the card's own name. Where the card sets its name in
  // the middle (the computer, the iPad) every line of the sheet stands in the middle; where the card sets it
  // from the left (the phones, the iPad's rows at the largest Text size: the card's words stand right of its
  // picture and begin on one edge) the sheet's lines begin on one edge too: a stat line broken over two lines
  // reads down one edge, and the sheet stands over a card whose words the eye has just read from that edge.
  const inset = kitInset(card, file);
  const page = pageOf(elements);
  // The row of tags can overhang BOTH sides as well as the top of the card.
  const own = envelope(card);
  const around = thingsAbout(elements, card, page);
  const measure = (x: number, wide: number) => {
    if (x > own.left + HAIR || x + wide < own.right - HAIR) return null;
    if (x < page[X] || x + wide > page[X] + page[W] + HAIR || own.top < page[Y] || own.foot > page[Y] + page[H] + HAIR) return null;
    const lines = groups();
    const laid = stack(lines, wide, inset, file, p.pad / HALVES, p.name?.align === 'left' ? 'left' : 'center');
    // By ink: air over the first capitals and under the last baseline is not part of the height.
    const flat = lines.flat();
    const air = flat.length === 0 ? { over: 0, under: 0 } : { over: inkAir(flat[0]!, file).over, under: inkAir(flat[flat.length - 1]!, file).under };
    const need = Math.ceil((laid.height - air.over - air.under) * HALVES - HAIR) / HALVES;
    // A group wider than the covered part of it cannot be hidden whole. Treat
    // it like a line at this width, including on a remeasured bank of columns.
    const about = around.filter(t => t.left < x + wide - HAIR && x < t.right - HAIR)
      .map(t => t.left < x - HAIR || t.right > x + wide + HAIR ? { ...t, line: true } : t);
    const place = rest(own.top, own.foot, need, page, about);
    return place && { x, wide, ...place, flat, laid, air };
  };
  const narrow = own.right - own.left;
  let fit = measure(own.left, narrow);
  if (!fit) {
    // A stack can have only one card column. Its open pane is another whole
    // column even when its control is secondary, not a row. Give those banks
    // first refusal. Then try the remaining air up to a tool, line or page
    // edge. Recheck both axes after wrapping: a shorter stack may clear a
    // group whose side it could not cross at the previous height.
    const columns = elements.filter(el => shown(el) && (isCard(el) || el.name === PANE)).map(el => envelope(el));
    const lefts = new Set(columns.map(c => c.left).filter(x => x <= own.left));
    const rights = new Set(columns.map(c => c.right).filter(x => x >= own.right));
    const tried = new Set<string>();
    const tryBanks = () => {
      const banks = [...lefts].flatMap(x => [...rights].map(r => ({ x, r })))
        .filter(({ x, r }) => r - x > narrow + HAIR && !tried.has(`${x}:${r}`))
        .sort((a, b) => (a.r - a.x) - (b.r - b.x));
      for (const { x, r } of banks) {
        tried.add(`${x}:${r}`);
        const placed = measure(x, r - x);
        if (placed) return placed;
      }
      return null;
    };
    fit = tryBanks();
    if (!fit) {
      lefts.add(page[X]);
      rights.add(page[X] + page[W]);
      for (const t of around) {
        if (t.right <= own.left) lefts.add(t.right);
        if (t.left >= own.right) rights.add(t.left);
      }
      fit = tryBanks();
    }
  }
  if (!fit) return null;
  const { x, wide, y, tall, laid, air, flat } = fit;
  // Where the face is fixed taller than its words ask (never shorter than its card; at rest on a border), the
  // block stands in the middle top to bottom: as much face over the first capitals as under the last baseline.
  const down = (tall - laid.height + air.under - air.over) / HALVES;
  for (const el of flat) el.box![Y]! += down;
  const sheet: LayoutElement = { name, box: [x, y, wide, tall], role: READ, children: flat };
  if (card.part !== undefined) sheet.part = card.part;
  if (card.slice_pt !== undefined) sheet.slice_pt = card.slice_pt;
  return sheet;
}

// In the larger round hands the old winner can cross whole rows without cutting their edges.
// Only when neither old rest is clear: one named, read-only caption in the remaining air.
// Keep the full wording and the card's padding. On tablet the name shares the last line with
// the reason; on computer they form one column next to the explanation.
function namedCaption(name: string, file: BindContext['file'], room: Box, tablet: boolean, button: number, pad: number,
  help: LayoutElement, label: LayoutElement, reason?: LayoutElement): LayoutElement | null {
  const width = room[W];
  const inner = width - HALVES * pad;
  const gap = pad / HALVES;
  const side = reason ? Math.ceil(wordWidth(reason, file) ?? Infinity) + 1 : HALVES * button;
  const labelWidth = tablet ? (reason ? inner - side - gap : inner) : side;
  const helpWidth = tablet ? inner : inner - side - gap;
  const measure = (el: LayoutElement, w: number, limit: number): number | null => {
    if (w <= 0 || (widestPiece(el, file) ?? Infinity) > w) return null;
    el.box = [0, 0, w, 0];
    const need = needOf(el, file);
    if (!need || need.lines > limit) return null;
    el.align = 'center';
    el.lines = need.lines;
    el.box[H] = need.height;
    return need.height;
  };
  const body = measure(help, helpWidth, tablet ? 3 : CAPTION.lines);
  const head = measure(label, labelWidth, 1);
  const why = reason ? measure(reason, side, 1) : 0;
  if (body === null || head === null || why === null) return null;
  const column = head + (reason && !tablet ? gap + why : 0);
  const height = HALVES * pad + (tablet ? body + gap + head : Math.max(body, column));
  if (height > room[H]) return null;
  const spare = room[H] - height;
  const box: Box = [room[X], room[Y] + (tablet ? spare : spare / HALVES), width, height];
  const columnX = width - pad - side;
  const labelY = tablet ? pad + body + gap : (height - column) / HALVES;
  help.box = [pad, tablet ? pad : (height - body) / HALVES, helpWidth, body];
  label.box = [tablet ? pad : columnX, labelY, labelWidth, head];
  if (reason) reason.box = [columnX, tablet ? labelY : labelY + head + gap, side, why];
  return { name, box, part: CAPTION.part, role: READ,
    children: reason ? [help, reason, label] : [help, label] };
}

/**
 * Dec 20, 2:35 MT (604). The sides of a plate can split two cards' words even when neither horizontal
 * edge cuts a line. Keep D6–11 unless EVERY allowed rest above would cover card words. Only a complete
 * bound round row can use its side air. Test the whole group (including the count, payout and key caps)
 * and the whole plate; the card and the button under the finger never give up any room.
 */
export function besideRow(elements: LayoutElement[], file: BindContext['file'], tool: LayoutElement, x: number, wide: number, tall: number, above?: ReturnType<typeof restOver>,
  fallback?: (room: Box, tablet: boolean) => LayoutElement | null): Box | LayoutElement | null {
  if ((file.shape !== 'ipad' && file.shape !== 'computer') || above?.places.length === 0) return null;
  const visible = (el: LayoutElement): boolean => shown(el) && el.opacity !== 0;
  const group = elements.filter((el) => isTool(el) && visible(el)).sort((a, b) => a.box![X]! - b.box![X]!);
  const at = group.indexOf(tool);
  if (at < 0 || group.length !== 4 || !group.every((el) => kids(el).some((k) => visible(k) && k.part?.startsWith('button.round.')))) return null;
  const dim = elements.findIndex((el) => el.dim === 'play' && visible(el));
  const cards = elements.filter((el) => isCard(el) && el.name !== PANE && visible(el));
  if (dim < 0 || !cards.length) return null;
  const pieces = (el: LayoutElement, left = 0, top = 0): Span[] => {
    const b = spanOf(el, left, top);
    return [b, ...kids(el).filter(visible).flatMap((k) => pieces(k, b.left, b.top))];
  };
  const row = group.flatMap((el) => pieces(el));
  const gap = Math.min(...group.map((el) => el.box![W]!)) / HALVES;
  const left = at < group.length / HALVES ? Math.min(...row.map((r) => r.left)) - gap - wide : Math.max(...row.map((r) => r.right)) + gap;
  const bottom = Math.max(...elements.filter((el) => (isCard(el) || el.name === PANE) && visible(el)).flatMap((el) => pieces(el).map((p) => p.foot)));
  const top = Math.max(Math.min(...row.map((r) => r.top)), bottom + gap / HALVES);
  const side: Box = [left, top, wide, tall];
  // The outer edges of the cards are inside the design sides on both shapes. Half a button kept at the
  // bottom is stricter than either bottom inset. Count the page itself, not a picture bleeding beyond it.
  const page = elements[dim]!.box as Box;
  const own = spanOf(tool);
  const hits = (b: Span): boolean => b.left < left + wide && left < b.right && b.top < top + tall && top < b.foot;
  const occupied = () => elements.flatMap((el, i) =>
    (i > dim || (i < dim && el.role !== undefined)) && visible(el) ? pieces(el) : []);
  const fits = holds(page, side) && top + tall < page[Y] + page[H] - gap && top < own.foot && top + tall > own.top
    && left >= Math.min(...cards.map((el) => spanOf(el).left)) && left + wide <= Math.max(...cards.map((el) => spanOf(el).right));
  // A lesson laid after the caption has already ruled out the rest above.
  if (!above) return fits && !occupied().some(hits) ? side : null;
  if (!fits && !fallback) return null;
  // On the two-lesson tablet a rest can clear every card word yet hide
  // the charges advice. Protect the whole plate, not just its baseline.
  const choices = elements.filter((el) => (isCard(el) || el.name === PANE) && visible(el));
  const facts = choices.flatMap((el) => rowsIn(el, 0, 0, file)).filter((b) => b.left < x + wide - HAIR && x < b.right - HAIR);
  // An armed caption can clear the last line and still cover the frame.
  if (file.screen_id === 'level_up' && file.shape === 'computer' && file.text_scale === 1
      && tool.text_key === 'run.card.tool_cancel' && ((tool.name === 'tool hold' && tool.state === 'selected')
        || (tool.name === 'tool banish' && tool.state === 'armed'))) {
    for (const card of cards) {
      const b = spanOf(card);
      if (b.left < x + wide - HAIR && x < b.right - HAIR) facts.push(b);
    }
  }
  if (file.shape === 'ipad' && file.text_scale === 1) {
    const plates = elements.filter(el => el.part === 'plate.lesson' && visible(el));
    if (plates.length === 2) for (const plate of plates) {
      const b = envelope(plate);
      if (b.left < x + wide && x < b.right) facts.push(b);
    }
  }
  if (above.places.some(({ t, f }) => !facts.some((b) => b.top < f - HAIR && t < b.foot - HAIR))) return null;
  const all = occupied();
  if (fits && !all.some(hits)) return side;
  if (!fallback) return null;

  const faces = choices.flatMap((el) => pieces(el));
  if (!faces.some((b) => b.left < x + wide && b.right > x && b.top < above.y + above.tall && b.foot > above.y)) return null;
  const tablet = file.shape === 'ipad';
  // Two points from the content (the computer file is in pixels). Keep half a button
  // clear around the selected target, including when a neighbouring badge pokes out.
  const air = tablet ? 2 : 2.8;
  const half = tool.box![W]! / HALVES;
  let l = page[X] + air, r = page[X] + page[W] - air;
  let t = bottom + air, f = page[Y] + page[H] - air;
  if (tablet) {
    const pause = elements.find((el) => el.role === 'pause' && visible(el));
    if (!pause) return null;
    // Pause is pinned to the safe right edge. Stay below it and above the highest
    // ribbon; the lesson and the whole title (including its counter) keep their room.
    const pin = spanOf(pause);
    t = pin.foot + air;
    f = Math.min(...faces.map((b) => b.top)) - air;
    r = pin.right - air;
    l = page[X] + page[W] / HALVES;
    for (const b of all) if (b.top < f + air && b.foot > t - air) l = Math.max(l, b.right + air);
  } else if (at < group.length / HALVES) {
    r = Math.min(own.left - half, ...row.map((b) => b.left - air));
  } else {
    l = Math.max(own.right + half, ...row.map((b) => b.right + air));
  }
  if (l >= r || t >= f) return null;
  const sheet = fallback([l, t, r - l, f - t], tablet);
  if (!sheet) return null;
  const panel = spanOf(sheet);
  const near = (b: Span, space: number) => panel.left < b.right + space - HAIR && panel.right > b.left - space + HAIR
    && panel.top < b.foot + space - HAIR && panel.foot > b.top - space + HAIR;
  return near(own, half) || all.some((b) => near(b, air)) ? null : sheet;
}

/** The plate over a tool: what the tool does and, where the rules' door tells a reason, why it stands dim. */
function toolPlate(elements: LayoutElement[], tool: LayoutElement, file: BindContext['file'], told: ToolTold, returned?: string): LayoutElement | null {
  if (tool.box === undefined) return null;
  const word = tool.name.startsWith(TOOL) ? tool.name.slice(TOOL.length) : tool.name;
  if (!hasWords(helpOf(word))) return null;
  // The words are set as a card's own lines are (their size, and whether they grow with the Text size), in the kit's caption.
  const card = elements.find(isCard);
  const p = card === undefined ? undefined : patternsOf(card);
  const text = p?.stat ?? p?.rank ?? p?.name;
  if (p === undefined || text?.box === undefined) return null;
  const name = `detail ${tool.name}`;
  const line = (at: string, key: string): LayoutElement => {
    const made: LayoutElement = { name: `${name} ${at}`, box: [...text.box!] as Box, style: CAPTION.style, lines: CAPTION.lines, text_key: key };
    // The two-supply hand can lend only a large item heading. The refund
    // is a notice, not a card detail; keep the caption's own small type.
    if (returned) made.size = 11 * unitsPerPt(file.shape); // run.card.hold_released, addendum 053
    else if (text.size !== undefined) made.size = text.size;
    if (text.scales !== undefined) made.scales = text.scales;
    return made;
  };
  // Rule 5 of 037: "A tool with no charge left and a tool that cannot act keep today's dimmed states, their
  // reason on demand". The reason is read, not worked out: what the door tells of this tool, in the plan's line
  // of it (`REASON`). A name the door does not know has no reason. (PICK D5, the spent charge's reason read off
  // the tool's own dim, ends here: the door says it.)
  const why: ToolWord | undefined = Object.hasOwn(told, word) ? told[word as keyof ToolTold] : undefined;
  const reason = why === undefined ? null : REASON[why](word);
  const groups = (): LayoutElement[][] => returned
    ? [[{ ...line('refund', 'run.card.hold_released'), vars: { item: returned } }]]
    : [[line('help', helpOf(word))], reason === null || !hasWords(reason) ? [] : [line('reason', reason)]];
  // PICK D6 (point 20 of the planning's mail, "Phone: a long press shows the caption"): the caption stands over
  // the tool's top edge, clear of the finger, about the tool's middle; as wide as the tool where its words hold
  // in a caption's two lines, else wider by the card's air at a time, never wider than the page.
  const page = pageOf(elements);
  let wide = Math.min(tool.box[W]!, page[W]);
  let lines = groups();
  let laid = stack(lines, wide, p.pad, file);
  while (laid.over && wide < page[W] && p.pad > 0) { wide = Math.min(page[W], wide + p.pad); lines = groups(); laid = stack(lines, wide, p.pad, file); }
  for (const el of lines.flat()) el.align = 'center';
  const x = kept(tool.box[X]! + (tool.box[W]! - wide) / HALVES, wide, page[X], page[W]);
  // At rest on borders of what lies under it (`restOver`); where it grew for that, its words stand together in its middle.
  const about = thingsUnderPlate(elements, tool, page, file).filter((t) => t.left < x + wide - HAIR && x < t.right - HAIR);
  const first = lines.flat()[0]!;
  const above = restOver(tool.box[Y]! - p.pad / HALVES, laid.height, first.box![H]! / (first.lines ?? 1), laid.height - p.pad * HALVES, p.pad, page, about);
  const label = 'menu.remap.' + word;
  const large = file.text_scale === 1.25 || file.text_scale === 1.5;
  const named = !returned && large && (why === 'ready' || why === 'used') && hasWords(label) && (!reason || hasWords(reason))
    ? (room: Box, tablet: boolean) => namedCaption(name, file, room, tablet, tool.box![W]!, p.pad,
      line('help', helpOf(word)), line('name', label), reason ? line('reason', reason) : undefined)
    : undefined;
  const rest = besideRow(elements, file, tool, x, wide, Math.max(laid.height, above.tall), above, named);
  if (rest && !Array.isArray(rest)) return rest;
  const box: Box = rest ?? [x, above.y, wide, above.tall];
  for (const el of lines.flat()) el.box![Y] = el.box![Y]! + (box[H] - laid.height) / HALVES;
  return { name, box, part: CAPTION.part, role: READ, children: lines.flat() };
}

/** Reuse the read-only Hold caption without taking focus or opening a tool. */
export function holdNotice(elements: LayoutElement[], file: BindContext['file'], tools: ToolTold, item: string): void {
  const hold = elements.find(el => isTool(el) && el.name === TOOL + 'hold');
  const notice = hold && toolPlate(elements, hold, file, tools, item);
  if (notice) elements.push(notice);
}

/**
 * Draw the detail on demand on a bound hand: the sheet over the card, or the plate over the tool, the fact
 * names; laid last, over everything the hand holds. Returns what was laid, or null where the fact is null or
 * not said, no hand is open, or the file lays no such card or tool: then nothing is changed.
 * One line calls it from the hand's binder, after the hand is bound: `handDetail(elements, ctx, ui.handDetail)`.
 */
export function handDetail(elements: LayoutElement[], ctx: Pick<BindContext, 'state' | 'file'>, detail: HandDetail | undefined, tell: (state: State, card: HandCard) => CardTold = cardTold, tools: (state: State, hand: HandOverlay) => ToolTold = toolTold): LayoutElement | null {
  const { state, file } = ctx;
  const overlay = state?.run.overlay ?? null;
  if (detail === null || detail === undefined || state === null || overlay === null || overlay.kind !== 'hand') return null;
  let made: LayoutElement | null = null;
  if ('card' in detail) {
    const card = elements.filter(isCard)[detail.card];
    const c = overlay.cards[detail.card];
    if (card !== undefined && c !== undefined) made = cardSheet(elements, card, c, tell(state, c), state, file);
  } else {
    const tool = elements.filter(isTool).find((el) => el.name === detail.tool || el.name === `${TOOL}${detail.tool}` || el.control === detail.tool);
    if (tool !== undefined) made = toolPlate(elements, tool, file, tools(state, overlay));
  }
  if (made !== null) elements.push(made);
  return made;
}

/** The name a hand's file gives the room of the detail strip, as it names its `build strip` (the apps builder's word of Dec 6, 2026, 6:40 PM MT: "build on `detail strip`"). */
const STRIP = 'detail strip';

/**
 * The strip of a card: what the card says on demand (`saysOf`), in the file's room.
 * PICK D27 (rule 4 names what stands on demand and not how the strip lays it; addendum 038 l.35 gives the room,
 * "detail strip 640 by 42", wide and low): the groups stand side by side as columns of one width, the card's
 * own air about each: what it is; every stat line; the stage card and the evolve line. The name is not said
 * again: the card stands beside its strip.
 * PICK D28 (no line says what a strip does whose lines ask more than its room): it keeps the room's top, its
 * left and its width, and is as high as its tallest column asks, never lower than the room.
 * A line is set as the file sets a line of the strip where its room holds one, else as the card sets its own.
 */
function cardStrip(room: LayoutElement, card: LayoutElement, c: HandCard, told: CardTold, state: State, file: BindContext['file']): boolean {
  if (room.box === undefined) return false;
  const p = patternsOf(card);
  const text = kids(room).find((el) => says(el) && el.box !== undefined) ?? p.stat ?? p.rank ?? p.name;
  if (text?.box === undefined) return false;
  const columns = ((groups: LayoutElement[][]): LayoutElement[][] => [groups[0]!, groups[1]!, [...groups[2]!, ...groups[3]!]])(saysOf(p, text, STRIP, c, told, state, false)).filter((column) => column.length > 0);
  if (columns.length === 0) return false;
  const wide = (room.box[W]! - p.pad * (columns.length + 1)) / columns.length;
  let tall = room.box[H]!;
  columns.forEach((column, n) => {
    tall = Math.max(tall, stack([column], wide + p.pad * HALVES, p.pad, file).height);
    for (const el of column) el.box![X]! += n * (wide + p.pad);
  });
  room.box = [room.box[X]!, room.box[Y]!, room.box[W]!, tall];
  room.children = columns.flat();
  return true;
}

/**
 * Draw the detail strip on a bound hand, from the fact of what has the focus of a mouse, keys or a controller
 * (rule 4 of 037: "the detail strip, wherever a card or a tool has the focus"; the app's fact `ui.handFocus`,
 * in the kinds of `handDetail`). The lead's ruling of Dec 6, 2026, 6:38 PM MT: "the place of the strip is read
 * from an element the file names for it; where a file names none, no strip is drawn; for a tool the focus
 * draws the plate over the top edge of the tool."
 * - A file that names no room (`detail strip`, at its top): nothing is drawn and nothing changed; null.
 * - A card in focus: the room is drawn with the card's lines (`cardStrip`) and returned.
 *   PICK D29 (rule 8 of 037: "With keys or a controller on a phone, the detail strip stands where the hint line
 *   stands"; addendum 038, rule 7, the same of the iPad): where the strip is drawn, a bare line of words the
 *   file lays inside its room is hidden; with no focus that line stays and the room is not drawn.
 * - A tool in focus: the room is not drawn; the plate over the tool is laid last, as a finger at rest lays it
 *   (`handDetail`), and returned.
 * - No focus, no hand open, a card or a tool the file does not lay: the room is not drawn; null.
 * One line calls it from the hand's binder, after the hand is bound: `handStrip(elements, ctx, ui.handFocus)`.
 */
export function handStrip(elements: LayoutElement[], ctx: Pick<BindContext, 'state' | 'file'>, focus: HandDetail | undefined, tell: (state: State, card: HandCard) => CardTold = cardTold, tools: (state: State, hand: HandOverlay) => ToolTold = toolTold): LayoutElement | null {
  const room = elements.find((el) => el.name === STRIP);
  if (room === undefined) return null;
  room.hidden = true;
  const { state, file } = ctx;
  const overlay = state?.run.overlay ?? null;
  if (focus === null || focus === undefined || state === null || overlay === null || overlay.kind !== 'hand') return null;
  if (!('card' in focus)) return handDetail(elements, ctx, focus, tell, tools);
  const card = elements.filter(isCard)[focus.card];
  const c = overlay.cards[focus.card];
  const laid = room.box === undefined ? undefined : [...room.box] as Box;
  if (card === undefined || c === undefined || laid === undefined || !cardStrip(room, card, c, tell(state, c), state, file)) return null;
  delete room.hidden;
  for (const el of elements) if (el !== room && shown(el) && !isTool(el) && says(el) && el.part === undefined && el.control === undefined && holds(laid, el.box as Box)) el.hidden = true;
  return room;
}

/** The air a row keeps under the lowest thing it holds; null where it holds none. */
function footAir(row: LayoutElement): number | null {
  const height = row.box?.[H];
  const ends = kids(row).filter((k) => k.box !== undefined).map((k) => k.box![Y]! + k.box![H]!);
  return height === undefined || ends.length === 0 ? null : height - Math.max(...ends);
}

/** The name a hand's file gives the element that lays its open choice beside its rows (the sideways phone at Text 125 and 150: research/round7/compose/look/level_up/RULES.md l.72, l.74). */
export const PANE = 'card pane';
/**
 * The role of the clear thing that takes a press on a pane by name (`handPane`, PICK P5). PICK (no file and no
 * line names a role for it; the roles that take a press are the kinds of control the plan sizes, src/ui/
 * compose.ts `takesPress`): the iron button's. game-plan/SOUND.md l.2203, U010, sounds "Iron button, small
 * button, icon box or tapped row pressed" as one, so a press on the pane is heard as a press on its row is; it
 * is no icon box (the header's own, never where the focus lands) and no gold button. Nothing of the role is
 * drawn: the thing has no part. Easiest to undo: this one word.
 */
const PANE_PRESSED_AS = 'secondary';
/** How a card's control is pressed, before its place (src/ui/compose.ts `controlId`: "a card by its place"). */
const PLACE = 'card:';

/**
 * THE PANE BESIDE THE ROWS SAYS THE PLAYER'S OWN CARD (the keeper's row O2755, Dec 10, 2026; lent by the second
 * screens helper for it: on the sideways phone at Text 125 and 150 no binder bound the pane, so it showed the
 * file's sample, a Greatsword, beside three other cards dealt). The rule (RULES.md l.72, the sideways phone at
 * 125%): "a list of closed rows at the left ... and one pane ... with the stat lines and foot lines of the
 * choice in focus; the row in focus and the pane wear the same gold rim"; l.23, rule 10: "the pane's first line
 * is the open choice's name, in the name's role, over the stat lines".
 *
 * A file lays the pane as it lays a card's own lower part, by the same names (`pane name`, `pane stat 1`,
 * `pane foot rule`, `pane foot 1`): so the pane is handed to `lay`, the hand's own way of laying a card (src/
 * ui/binders/level_up.ts, `bindCard`: one reader of a card's words, the rows' and the pane's), with the card
 * of the row that wears the pane's rim. This function finds the two and keeps the pane the file's own element:
 * - a file that names no pane: nothing is changed; null;
 * - `cards` are the cards the rows were bound to, in the rows' order (the hand's `laid`); the row of the rim is
 *   the first shown row whose `state` is the pane's own. Which row wears it is not moved here and no focus is
 *   read: where the app moves the rim, the pane follows it by this same read;
 * - the pane keeps its name (`lay` names a card by its item), so the next read finds it;
 * - PICK P1 (RULES.md l.72 names the pane of "the choice in focus", and no line says what a pane shows where no
 *   row wears its rim, or the row that does holds no card of the hand): the pane is hidden then, so it never
 *   says a card that is not dealt. Easiest to undo: the one line that hides it;
 * - PICK P2 (RULES.md l.70: "Type is never set smaller"; l.72 gives the pane's size, 228 by 306.5 pt, and no
 *   line gives the room its lines may take): `lay` is told the air the pane keeps under its lowest line, and
 *   that air is the air the file lays over the pane's first line (its name's top). The file's sample ends far
 *   over the pane's foot, so by the sample's own end a card of more words would be set smaller with the pane
 *   half empty. Easiest to undo: `pad` is not handed on.
 *
 * THE WHOLE CHOICE BESIDE THE LIST (the keeper's row O2768, Dec 10, 2026; lent again by the second screens
 * helper, 12:50 PM MT). RULES.md l.74, the iPad at 150%: "two halves, the three closed choices stacked at the
 * left ..., the choice in focus whole at the right". Such a file names no pane: it lays the choice in focus a
 * second time as one more row of cards, the last, under the rim of its row in the list. The hand's binder
 * gives each row the card of its place and hides a row it has no card for, so a hand of three hid the whole
 * choice. Where a file names no pane, the same read finds it:
 * - the whole choice is the row left without a card (`cards` holds none for its place) that wears the rim of
 *   a shown row. A row left without a card that wears no shown row's rim is a short hand's empty
 *   place and stays as it is; so does every file that lays each card once;
 * - it is shown and handed to `lay` with the card of the row that wears its rim, as a pane is; where that row
 *   holds no card of the hand it stays hidden (PICK P1 again);
 * - once laid it is named as a pane is, `PANE`: RULES.md l.23 calls it one ("Where one choice is open in a
 *   pane (the sideways phone at 125% and 150%, the iPad at 150%)"). `lay` names it by its card as it names
 *   every row, and under that name it stood as one more card of the hand to every reader that counts a hand's
 *   cards by their rows; a hand may hold one card in two places, so only a name of its own tells it from them.
 *   A reader of the cards leaves out the row named `PANE` (the hand's parts know it by its rim and its place,
 *   ./hand-parts.ts `handWhole`, which reads no name). A page's elements are bound once, a copy of the file's
 *   (src/ui/bound.ts l.28): this read knows the whole choice by its rim before it names it;
 * - PICK P3 (RULES.md l.70 names "the padding" as one size of a hand, and no line gives the air a whole choice
 *   keeps at its foot): `lay` is told the least air any row of the file keeps under the lowest thing it
 *   holds, the file's own padding. By the whole choice's own sample (10 pt on ten files, 36.5 and 137 pt on the
 *   two whose sample is short) a card of more words would be set smaller with the card half empty. Easiest to
 *   undo: `pad` is the whole choice's own `footAir`;
 * - NOT HELD here: a hand of more cards than the list has rows is given the whole choice's place by the
 *   binder's own walk, as before.
 *
 * THE OPEN CHOICE IS THE APP'S, AND THE RIM GOES TO IT (the lead's cm192 of Dec 10, 2026, 7:34 PM MT, on RULES.md
 * l.87, ruling 10: "The first choice is open when the hand arrives. A tap on a closed choice opens it; a tap on
 * the open one takes it (in a pick step: picks it); with a controller or keys, moving the focus opens and
 * confirm takes"; ruled: "the open one is the whole choice at the right AND the row that wears its rim: a tap
 * on either takes the choice it shows"; lent a third time by the second screens helper, 7:47 PM MT). Until then
 * the rim stood where the file's sample has it, on the first row, whatever the player did.
 * - `open` is the visible place of the open choice, the app's own fact (src/ui/run-moments.ts `handOpen`, kept
 *   by src/app/core.ts). Where it names a shown row that holds a card of the hand, that row takes the rim of
 *   the pane (or of the whole choice) and every other row that wore it wears none, before the pane is read: so
 *   the pane says that row's card by the read above. Null, absent, or a place with no card: nothing is moved,
 *   and the rim stands where the file lays it;
 * - PICK P4 (no line says what a row that closes wears): a row that loses the rim wears no state, as every
 *   closed row of every carried file does but the held one, whose state is its own and is not touched. A row
 *   that is held and opens wears the rim while it is open (the file is read anew at each laying, so it is held
 *   again when it closes). Easiest to undo: `rimTo`;
 * - THE PANE TAKES A PRESS: the two halves lay the whole choice as a row, so it is a control already, pressed
 *   by the id of the row it says again (src/ui/binders/level_up.ts, row O2804). A pane by name has no role in
 *   its file and no finger reached it. PICK P5
 *   (no file says how a pane is pressed): the pane itself is left as the file lays it, no role given it (a
 *   role would draw its plate another way, and every reader that counts a hand's cards by their rows would
 *   count it); one thing is laid after it in the page's elements, in the pane's own place, with no part, no
 *   picture and no words, pressed as the whole choice is: by the id of the row that wears the pane's rim
 *   (src/ui/compose.ts `controlId`: "a card by its place"). THE PANE IS NO STOP OF ITS OWN (the lead's cm202
 *   of Dec 11, 2026, 12:06 AM MT: "a stop of the focus on which a Confirm does nothing may not stand. Either
 *   the pane takes no stop for keys and controller, or a Confirm on it does what a finger does there"): until
 *   then it was pressed as the place after the last row shown, a control of its own, and the focus of the keys
 *   and a controller walked a stop past the hand's choices (MEASURED Dec 11, 12:23 AM MT: four stops for
 *   three choices on the sideways phone at Text 125 and 150). One control with its row, it is one stop with
 *   it, at the row (src/app/inputs/intents.ts `oneEach`); a finger presses either place. It bears the pane's own
 *   name, `PANE`: it is the pane under a finger, so every reader that leaves the pane out of the hand's count
 *   leaves it out, and a finger resting on it is a finger on the pane (src/app/core.ts `handRest`: no sheet
 *   over a pane). It is in a role that takes a press and is NOT the rows' (`PANE_PRESSED_AS`): the file gives
 *   the pane no role, so it is no row of cards, and every reader of the hand's cards by their rows (the role
 *   and the name `card ...`: this file's `isCard`, the binder's, the parts' `handCards`) goes on finding the
 *   file's rows alone. MEASURED Dec 10, 2026, 9:37 PM MT with the press in the rows' role: such readers counted
 *   one card too many on the sideways phone at Text 125 and 150 (tests/app, 7 cells of 4 files). The pane is
 *   the first thing of the name, its press the one after it. Easiest to undo: the one line that lays it.
 * Returns the pane, or the whole choice, where it says a card, else null.
 * One line calls it from the hand's binder, after the rows are bound.
 */
export function handPane(elements: LayoutElement[], cards: readonly (HandCard | undefined)[], lay: (pane: LayoutElement, card: HandCard, pad: number) => void, open?: number | null): LayoutElement | null {
  // Every row of the hand in the file's order, a hidden one too: a card's place among them is its place in the hand.
  const rows = elements.filter((el) => el.role === 'row' && el.name.startsWith('card '));
  /** The place of the first shown row that wears the holder's rim; -1 where none does. */
  const rimOf = (holder: LayoutElement): number => (holder.state === undefined ? -1 : rows.findIndex((row) => row.hidden !== true && row.state === holder.state));
  /** The rim of the holder goes to the row of the open choice, where that row is shown and holds a card of the hand (PICK P4). */
  const rimTo = (holder: LayoutElement): void => {
    const to = open === null || open === undefined ? undefined : rows[open];
    if (holder.state === undefined || to === undefined || to === holder || to.hidden === true || cards[open!] === undefined) return;
    for (const row of rows) {
      if (row === holder) continue;
      if (row === to) row.state = holder.state; else if (row.state === holder.state) delete row.state;
    }
  };
  const pane = elements.find((el) => el.name === PANE);
  if (pane === undefined) {
    const whole = rows.find((row, i) => cards[i] === undefined && rimOf(row) >= 0);
    if (whole !== undefined) rimTo(whole);
    const card = whole === undefined ? undefined : cards[rimOf(whole)];
    if (whole === undefined || card === undefined) return null;
    const airs = rows.map(footAir).filter((air): air is number => air !== null);
    delete whole.hidden;
    lay(whole, card, airs.length === 0 ? 0 : Math.min(...airs));
    whole.name = PANE;
    return whole;
  }
  rimTo(pane);
  const at = rimOf(pane);
  const card = at < 0 ? undefined : cards[at];
  if (card === undefined) { pane.hidden = true; return null; }
  // The pane takes a press (PICK P5): one clear thing over it, after it in the file, pressed as the row it says again.
  if (pane.box !== undefined) elements.splice(elements.indexOf(pane) + 1, 0, { name: PANE, role: PANE_PRESSED_AS, box: [...pane.box], control: `${PLACE}${at}` });
  const tops = kids(pane).filter((k) => k.box !== undefined).map((k) => k.box![Y]!);
  lay(pane, card, tops.length === 0 ? 0 : Math.max(0, Math.min(...tops)));
  pane.name = PANE;
  return pane;
}

/** A line of a choice's body, by the composing's own names (`<name> stat <n>`, `<name> description`): what a choice laid closed leaves out. */
const BODY = / (stat \d+|description)$/;

/**
 * WHETHER A HAND'S FILE IS ONE OPEN (RULES.md l.87, ruling 10: "the hand is shown one open. Every choice stays
 * on the screen with its picture, name, kind pill, rank words, pips and badges; the choice in focus also shows
 * its stat lines and foot lines"; l.88, ruling 11: "one open on both phones at 125% and 150% and on the iPad at
 * 150%; on the computer never; never at 100% on any shape. The upright form, the two halves of the iPad and
 * the sideways list and pane"; the lead's cm192 and cm194: one rule of the tap for every form that is one
 * open). Read off the file as it is carried, with no hand: it lays a choice CLOSED, a row of a card with no
 * line of its body (no stat line and no description: a card laid whole holds one or the other, the supplies'
 * cards their description). All three forms do: the sideways list's rows and the iPad's stacked choices, whose
 * bodies stand in the pane and the whole choice, and the upright phone's choices after its first.
 * MEASURED on the carried files (Dec 10, 2026, 8:16 PM MT, every file of level_up and of banish_confirm, 144):
 * true on every file of the two phones at the second and third Text size and of the iPad at the third, 60, and
 * on no other, 84; so each file of a shape at a size says the same, and one of them answers for the shape
 * (src/app/hand-open.ts). A pane by name is no choice of the list and is not asked.
 */
export function oneOpen(elements: readonly LayoutElement[]): boolean {
  return elements.some((el) => el.role === 'row' && el.name.startsWith('card ') && el.name !== PANE && !kids(el).some((kid) => BODY.test(kid.name)));
}

/**
 * This file binds no screen. Every file of src/ui/binders/ is taken as a binder by being there (src/ui/bound.ts),
 * so it says so in a binder's own words: no screen, and nothing bound.
 */
export const screens = [] as const;
export const bind: Binder = () => {};
