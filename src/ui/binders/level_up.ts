// The binder of the Level up hand and of its Banish prompt. See src/ui/bind.ts for a binder's shape.
import { settingNumber } from '../../data/index';
import rules from '../../data/ui/rules.json';
import styles from '../../data/ui/styles.json';
import { views } from '../../data/views';
import { SKIP_FLOOR_XP } from '../../sim/cards/index';
import { cardTold, slotReady, toolTold } from '../../sim/cards/told';
import type { CardTold, ToolWord } from '../../sim/cards/told';
import { factsOf } from '../../sim/weapons/recipes';
import type { HandCard, State } from '../../sim/contract/index';
import { bindHud, byKey, each, isFinalForm, kids, laySlot, rankPlaces, setPips, setText, setVars } from '../bind';
import type { BindContext, Binder } from '../bind';
import { loadedLayout, type LayoutElement } from '../layouts';
import type { WindowSpec } from '../../core/window';
import { iconWidth } from '../beside';
import { iconPart } from '../compose';
import { COMMITTED, frameIn } from '../kit-register';
import { LiveLesson, type RunUiFacts } from '../run-moments';
import { needOf, wordWidth } from '../own-words';
import { sizeAt } from '../text-size';
import { capsOf } from '../strip-words';
import { blockRect, designBox, fullComputerBlock, layoutWindow, pinnedRect, referenceInsets, referenceSize, textScales,
  unitsPerPt, type Rect, type WindowLayout } from '../window-rule';
import handInputs from '../lay-hand.inputs.json';
import { layTabletBay } from '../lay-tablet-bay';
import { nameOf, words } from '../words';
import { layPointedRules } from '../pointed-rule';
import { bodyLines, partnerItems, partnerLine } from '../card-lines';
import { showItem, supplyOf } from '../item-art';
import type { Line } from '../card-lines';
import { LINES } from './stable';
import { ITEMS, itemOf, kindOf } from './store';
import { handDetail, handPane, handStrip, holdNotice } from './hand-detail';
import { handNames } from './g2/hand-names';
import { firstHandLesson, layFirstHandLesson, lowerHandForLesson, underLesson } from './first-hand-lesson';
import { CARD_TOOLS, FIRST_CARD, HAND_MOMENTS } from './teach_captions';
import { entranceTravel, handCards, handHeading, handParts, handWordsDrop, laysNew, type HandTravel } from './hand-parts';
import { HAND_DEPTHS, RANK_WORDS, type HandMomentNow } from '../hand-moment';
import { formMoment, HAND_STANDARD } from '../flow';

export const screens = ['level_up', 'banish_confirm'] as const;

/** A HUD lane has no heading to measure. A laid hand can own a separate
 * flight to a pinned target, in place of both the stock flight and ring. */
export type HandProjection = 'hud' | { steady: boolean; separateFlight?: boolean; travel?: HandTravel };

export function projectHandFrame(elements: LayoutElement[], frame: HandMomentNow, projection: HandProjection): LayoutElement[] {
  if (projection === 'hud') return handParts(elements, frame.parts, false, frame);
  const shares = projection.separateFlight ? { ...frame.parts, flight: null, slotLit: false } : frame.parts;
  return handParts(elements, shares, projection.steady, frame, capsOf, projection.travel);
}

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
    else if (RANK_WORDS.test(el.name)) out['rankWords'] = el;
    else if (/ rank$/.test(el.name)) { out['rank'] = el; pips = kids(el); }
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
 * The step of the fitting: the share a card's lines are set at lies less than this under a share at which they
 * do not hold (a hundredth of the lines' own size). Not a value of the game.
 */
export const FIT_STEP = 1 / 100;
/** The parts a search halves by. Not a value of the game. */
const HALVES = 2;
/**
 * What the fitting of a card's lines came to: the card's name as bound, the share of their size its lines are
 * set at, and whether the lines would hold in the card's room at another share. A door for the tests and the
 * measures (`handFits`); the page reads it nowhere.
 */
export interface CardFit { card: string; share: number; /** `risen`: with the foot rule come up as far as it may. */ holds(share: number, risen?: boolean): boolean }

/**
 * What the hand's file tells of a card's form, from any card of it that carries the thing: the height of one
 * stat line and of one line of a foot, the lines a description may take, the least room the cards leave between
 * their lowest line and their lower edge and between a body's end and the foot rule under it, the step from one
 * foot picture to the next, and the width of a tag by its words.
 */
/** The head of a card of the file as the file holds it: its name's box and how the name is set, its element's pill where it has one, its rank words' box. */
interface HeadSample { name: Box; align: string | undefined; pill: LayoutElement | undefined; rankWords: Box | undefined; /** The air the file leaves between the foot of the card's tags and its pill, where the card has both (`underTags`). */ air: number | undefined }

interface CardForm { heads: HeadSample[]; pillWidths: Record<string, number>; /** The room the file lays for the words of a rank's row beside its pips, by `rankRoomKey`, from any card of it. */ rankRooms: Record<string, number>; statHeight: number | undefined; descLines: number | undefined; footLine: number | undefined; pad: number; /** What the lowest words of a card keep over its foot by the rule: the band of its frame as drawn and a quarter of `S.pad_s` (`footRoom`). */ clear: number; ruleGap: number; picStep: number | undefined; tagWidths: Record<string, number>; /** The file's own tag of a word, from any card of it (the horseshoe of `Mutation` is its sample's). */ tags: Record<string, LayoutElement>; /** The file's own line of the mount's stage, from any card of it. */ mountFoot: LayoutElement | undefined; /** The room the file keeps between two feet of one card. */ footGap: number; /** The lines an element's own words take in its box and how high they stand, by the faces' own widths (src/ui/own-words.ts); null where they are not told. */ need(el: LayoutElement): { lines: number; height: number } | null; /** How wide an element's own words are on one line at the file's Text size, by the faces' own widths (src/ui/own-words.ts `wordWidth`); null where they are not told. */ told(el: LayoutElement): number | null; /** The size a line's words are drawn at in this file (the Text size), for the room they take. */ drawn(el: LayoutElement, size: number): number; /** What the ribbon's two ends take of a state tag's box, as a share of its height (`ribbonEnds`), where this file's shape lays the kit's ribbon (`RIBBON_SHAPES`); null where the tags stay the file's own. */ ribbon: number | null; /** The rows of tags this laying has made, card by card, for the hand's own check of them (`settleTags`). */ rows: TagRow[] }

/**
 * THE RANK'S ROW OF A CARD WHERE ITS PIPS STAND BESIDE ITS WORDS (the iPad at Text 150, the phones at Text 125 and
 * 150): the file lays the words' box as wide as its sample's words (`New`, `Rank 2 to 3`) and the pips after it.
 * Null where the pips stand under the words: there the words have the card's width.
 */
function rankRow(p: ReturnType<typeof cardParts>): { words: LayoutElement; pips: LayoutElement } | null {
  const words = p['rankWords'];
  const pips = p['rank'];
  const [w, r] = [boxOf(words), boxOf(pips)];
  if (words === undefined || pips === undefined || w === undefined || r === undefined) return null;
  return r[Y] < w[Y] + w[HEIGHT] && r[Y] + r[HEIGHT] > w[Y] && r[X] >= w[X] + w[WIDTH] ? { words, pips } : null;
}
/** The words of a rank's row by what they say and their size: the room the file lays for them is one for each (`CardForm.rankRooms`). */
const rankRoomKey = (words: LayoutElement): string => `${words.text_key} ${words.size}`;

/** The foot rule lies under the body (the upright forms), not beside it (the sideways phone's row). */
function footsUnderBody(p: ReturnType<typeof cardParts>): boolean {
  const body = boxOf(p.body[0]);
  const rule = boxOf(p['footRule']);
  return body !== undefined && rule !== undefined && rule[X] + rule[WIDTH] > body[X] && rule[X] <= body[X] + body[WIDTH];
}

/** LEAD-RULINGS.md l.640, LR481 (1): "the frame's band plus a quarter of `S.pad_s`" (src/ui/own-words.ts `reachHead`). */
const QUARTER = 1 / 4;
const SHAPES = rules as unknown as { label_inset_pt: number; shapes: Record<string, { scale: number } | undefined> };
/**
 * O571 (4), THE LOWEST WORDS OF A CARD AND THE BAND OF ITS FRAME (LEAD-RULINGS.md l.640, LR481 (1), LR487): what
 * the lowest words of a card keep over the card's foot, in the file's units: the band of the card's frame as it
 * is drawn (src/ui/kit-register.ts `frameIn`, at the card's own `slice_pt`) and a quarter of `S.pad_s` (the
 * rules' `label_inset_pt` times the shape's `scale`). The carried files keep less (their own `pad`).
 * PICK (the room is the composing's to give; until it does): `bindCard` brings a card's feet up to it by the
 * rise of the foot rule alone, into room the body leaves empty. No line is set smaller for it, no head is moved
 * and no file is changed; a card whose body leaves no room, or whose lowest words are its head's, stays as its
 * file lays it. TO UNDO: return 0 here.
 */
function footRoom(card: LayoutElement, file: BindContext['file']): number {
  const frame = card.part === undefined ? null : frameIn(COMMITTED, card.part, card.slice_pt);
  return frame === null ? 0 : frame.band + SHAPES.label_inset_pt * (SHAPES.shapes[file.shape]?.scale ?? 1) * QUARTER;
}

function formOf(cards: LayoutElement[], file: BindContext['file'], all: LayoutElement[] = cards): CardForm {
  // The heads and the pills' widths, from every card of the file (`all`), copied before a card is bound.
  const heads: HeadSample[] = [];
  const pillWidths: Record<string, number> = {};
  const rankRooms: Record<string, number> = {};
  const tags: Record<string, LayoutElement> = {};
  let mountFoot: LayoutElement | undefined;
  let footGap = Infinity;
  for (const card of all) {
    const p = cardParts(card);
    const name = boxOf(p['name']);
    const pill = p['kind'];
    const worn = p.badges.filter((tag) => tag.box !== undefined).map(endOf);
    const air = pill?.box === undefined || worn.length === 0 ? undefined : pill.box[Y]! - Math.max(...worn);
    if (name !== undefined) heads.push({ name: [...name], align: p['name']!.align, pill: pill === undefined ? undefined : structuredClone(pill), rankWords: p['rankWords']?.box === undefined ? undefined : [...p['rankWords'].box] as Box, air });
    if (pill?.text_key !== undefined && pill.box !== undefined) pillWidths[pill.text_key] ??= pill.box[WIDTH]!;
    const row = rankRow(p);
    if (row !== null && row.words.text_key !== undefined) rankRooms[rankRoomKey(row.words)] ??= row.words.box![WIDTH]!;
    for (const tag of p.badges) if (tag.text_key !== undefined && tag.box !== undefined) tags[tag.text_key] ??= structuredClone(tag);
    const feet = p.feet.filter((el) => el.box !== undefined).sort((a, b) => a.box![Y]! - b.box![Y]!);
    const own = feet.find((el) => el.text_key === MOUNT_LINE);
    if (own !== undefined) mountFoot ??= structuredClone(own);
    feet.forEach((foot, i) => { const over = feet[i - 1]; if (over !== undefined) footGap = Math.min(footGap, foot.box![Y]! - endOf(over)); });
  }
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
    heads, pillWidths, rankRooms,
    statHeight: parts.find((k) => / stat \d+$/.test(k.name))?.box?.[HEIGHT], descLines: parts.find((k) => / description$/.test(k.name))?.lines, footLine,
    pad: Number.isFinite(pad) ? Math.max(0, pad) : 0, clear: Math.max(0, ...cards.map((card) => footRoom(card, file))), ruleGap: Number.isFinite(ruleGap) ? Math.max(0, ruleGap) : 0, picStep, tagWidths, tags, mountFoot, footGap: Number.isFinite(footGap) ? Math.max(0, footGap) : 0,
    drawn: (el, size) => sizeAt(el, file, size),
    need: (el) => needOf(el, file),
    told: (el) => wordWidth(el, file),
    ribbon: RIBBON_SHAPES.includes(file.shape) ? ribbonEnds() : null,
    rows: [],
  };
}

/** A card's lower part as it would stand with its lines set at a share of their size: the body's lines, the foot rule, the foot's words and pictures. */
interface Lower { lines: LayoutElement[]; rule: number | undefined; foot: { box: Box; lines: number; size: number | undefined } | null; /** The mount's line over the partner's, as the file's own line of it is set. */ mount: { box: Box; lines: number; share: number; pattern: LayoutElement } | null; pictures: Box[]; from: number; end: number }

/**
 * The lower part of a card. The sample's lines are the pattern (where they stand, how they are set), the
 * card's own lines are the content, one under the other from where the sample's first line stands; each line
 * is as high as the lines its words take. The foot rule stands where the sample's stands, or under a body
 * that ends lower; the foot is its pictures, then its words, set as the sample sets them (from the left on
 * the phones, one centred group on the iPad and the computer: research/round7/compose/look/level_up/RULES.md
 * l.95, P2C-56 (b)), so the words never stand on a picture.
 * `rise` is how far the foot rule may come up from where the sample's stands, into the room the body leaves
 * empty: never higher than the body's own end and the file's own room between a body and its rule. With none
 * the rule stands where the sample's stands, or under a body that ends lower.
 */
function layLower(card: LayoutElement, p: ReturnType<typeof cardParts>, lines: Line[], partner: Line | null, mount: Line | null, form: CardForm, share: number, rise = 0, rowGap = 0): Lower {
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
      if (i > 0) y += rowGap;
      const isDesc = !line.key.startsWith('card.stat.') && Object.keys(line.vars).length === 0 || line.key.startsWith('run.card.fallback_');
      const pattern = slots.find((s) => isDesc === / description$/.test(s.name)) ?? slots[0]!;
      const copy = structuredClone(pattern);
      const size = (copy.size ?? 0) * share;
      const may = isDesc ? form.descLines ?? copy.lines ?? 1 : copy.lines ?? 1;
      // THE LINES A LINE'S WORDS TAKE (row O3316): as the face's own widths break them in the line's width
      // (src/ui/own-words.ts `needOf`, the breaking the fit's judge uses), wherever the table of widths has come:
      // a line is as high as the lines its words take, and the sample's count of lines is no cap on them (a
      // line laid with fewer was a word over its own box). Until the table has come, the stand-in as before.
      const told = form.need({ ...copy, box: [x, y, width, lineH], lines: may, size, text: undefined, text_key: line.key, vars: line.vars })?.lines;
      const takes = told ?? linesIn(wide(line, form.drawn(copy, size)), width, may);
      // A description that stands alone has the whole room of the sample's lines, and every line it may take.
      const alone = isDesc && lines.length === 1;
      // Risen, it gives up the room of the sample's lines its own words do not fill (as the face measures them
      // where its widths have come, else as the stand-in face tells), and no more of it than the rise. Where the
      // feet stand beside the body (the sideways phone's row) no rule rises, and it keeps the whole of it.
      const own = !alone || rise <= 0 || !footsUnderBody(p) ? 0 : Math.max(lineH * takes, form.need({ ...copy, box: [x, y, width, lineH * takes], lines: may, size, text: undefined, text_key: line.key, vars: line.vars })?.height ?? 0);
      const h = alone ? Math.max(lineH * takes, sampleEnd - top - (footsUnderBody(p) ? rise : 0), own) : lineH * takes;
      copy.box = [x, y, width, h];
      copy.lines = alone ? Math.max(may, takes) : takes;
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
  const out: Lower = { lines: made, rule: undefined, foot: null, mount: null, pictures: [], from, end: bodyEnd };
  const foot = p.feet.find((el) => el.text_key?.startsWith('run.card.partner_'));
  const footBox = boxOf(foot);
  if ((partner === null && mount === null) || foot === undefined || footBox === undefined) return out;
  const under = footsUnderBody(p);
  const rule = boxOf(p['footRule']);
  // The partner line takes the first foot's place where the sample's card held another line over it.
  const firstTop = Math.min(...p.feet.map((el) => el.box?.[Y] ?? Infinity));
  if (rule !== undefined) out.rule = under && made.length > 0 ? Math.max(rule[Y] - rise, bodyEnd + form.ruleGap) : rule[Y];
  const top = out.rule === undefined || rule === undefined ? Math.max(firstTop, under ? bodyEnd : firstTop) : out.rule + (firstTop - rule[Y]) * share;
  const [areaX, , areaW] = rule ?? footBox;
  // The mount's line stands first, as the file's card that holds both lines has them (the stage's line, then the
  // partner's, the file's own room between them): as wide as the feet's room, as high as the lines its own words
  // take beside its horseshoe (the faces' widths where they have come, else the stand-in face's share).
  let at = top;
  const stageLine = mount === null ? undefined : p.feet.find((el) => el.text_key === MOUNT_LINE) ?? form.mountFoot;
  if (mount !== null && stageLine !== undefined) {
    const lineSize = (stageLine.size ?? 0) * share;
    const horseshoe = stageLine.icon === undefined ? 0 : ((stageLine.icon_h ?? 0) + (stageLine.gap ?? 0)) * share;
    const one = (form.footLine ?? footBox[HEIGHT]) * share;
    const need = form.need({ ...stageLine, box: [areaX, at, areaW - horseshoe, one], size: lineSize, text_key: mount.key, vars: mount.vars });
    const lineTakes = need?.lines ?? linesIn(wide(mount, form.drawn(stageLine, lineSize)), areaW - horseshoe, stageLine.lines ?? 1);
    const stageH = Math.max(one * lineTakes, need?.height ?? 0);
    out.mount = { box: [areaX, at, areaW, stageH], lines: lineTakes, share, pattern: stageLine };
    at += stageH;
  }
  // A banished relic removes only the recipe row, not the mount gain.
  if (partner === null) {
    if (under || at > bodyEnd) { out.end = at; if (!under) out.from = out.rule ?? top; }
    return out;
  }
  if (out.mount) at += form.footGap * share;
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
  // The words as wide as the face draws them where its widths have come, else the stand-in face's share: the group
  // of the picture and the words stands in the middle by what the page draws (reader 6's table 27, C2: the line
  // stood 3.5 to 14.5 px right on the computer, the stand-in the narrower).
  const width = form.told({ ...foot, size, text: undefined, text_key: partner.key, vars: partner.vars }) ?? wide(partner, form.drawn(foot, size));
  const takes = linesIn(width, room, foot.lines ?? 1);
  const wordsH = (form.footLine ?? footBox[HEIGHT]) * share * takes;
  const rowH = Math.max(wordsH, picH);
  const left = fromLeft || takes > 1 ? areaX : areaX + (room - Math.min(width, room)) / 2;
  for (let i = 0; i < count; i++) out.pictures.push([left + i * (picW + gap), at + (rowH - picH) / 2, picW, picH]);
  out.foot = { box: [left + lead, at + (rowH - wordsH) / 2, areaX + areaW - left - lead, wordsH], lines: takes, size: foot.size === undefined ? undefined : size };
  // Beside the body (the sideways phone's row) the column that ends lower is the one to fit.
  if (under || at + rowH > bodyEnd) { out.end = at + rowH; if (!under) out.from = out.rule ?? top; }
  return out;
}

/**
 * THE STATE TAG IS THE KIT'S RIBBON ON THE iPAD AND THE COMPUTER (the look sample's line level_up.131;
 * research/round7/compose/STAND-INS.md l.312, "The state tag (`New`, `Found`, `Evolve Ready`, `Mutation`, `Held`):
 * a cream ribbon with a gold rim and notched ends | Every card with a state, iPad and computer";
 * research/round7/compose/look/level_up/RULES.md l.107, "the state on the ribbon `ribbon.card` on the iPad and the
 * computer and on `pill.dark` with gold letters on the two phones"). The carried files draw the stand-in (the plain
 * dark pill, the word in gold) and stay byte for byte; what a card is (`Weapon`, `Relic`, `Supplies`) stays on the
 * dark pill everywhere, and every tag of the two phones stays the file's own.
 * PICK (kit/REQUESTS.md R209, "by a rule of the composer or the binder", the owner's pick): the binder, since it is
 * the binder that makes a card's row of tags and sets each tag's width (`bindTags`); the composer's rules of a
 * word in a plate stay as they are.
 */
export const RIBBON_PART = 'ribbon.card';
const RIBBON_SHAPES: readonly string[] = ['computer', 'ipad'];
/**
 * PICK (the plan names no ink for a word on the cream ribbon; the gold of the dark pill, `badge_gold`, does not
 * read on cream): the dark ink `ink_text`, the same face and weight as the gold word, as the look sheet of the
 * ribbon's maker lays it (assets-src/ui-ribbon-card/look.json `ink`).
 */
const RIBBON_INK = 'ink_text';
/** The Mutation horseshoe is gold on a dark pill. On cream it takes the
 * same ink as the word, using the mount line's copy of the very same cut.
 * Only dress the copy that actually wears a ribbon: a row that falls back
 * to the file's dark pills must keep its gold. */
function dressRibbon(tag: LayoutElement): void {
  tag.part = RIBBON_PART;
  tag.style = RIBBON_INK;
  if (tag.text_key === MUTATION_TAG && tag.icon === 'icon.horseshoe') tag.icon = 'icon.horseshoe.ink';
  delete (tag as { note?: string }).note;
}
/** The sides of a register row's `face` this file reads, and the figure of its `face_inset` R209 lays at each end. */
const FACE_LEFT = 0;
const FACE_RIGHT = 2;
const INSET_END = 0;
/** The place of a picture's height in a register row's `size`. */
const HIGH = 1;
/**
 * WHAT THE RIBBON'S TWO ENDS TAKE OF A BOX, AS A SHARE OF ITS HEIGHT (kit/REQUESTS.md R209, the kit's builder: "its
 * flat face is the box's width less 0.90 of its height (face 48 and 49 px of 108), and the room for the word less
 * 1.32 of its height (the face's inset 23 px each end)"): the row's `face` at its left and its right and the first
 * figure of its `face_inset` once at each end, over the picture's height. Read of the committed register and typed
 * nowhere; null where the register holds no such row or the row no face (then the tags stay the file's own).
 */
function ribbonEnds(): number | null {
  const row = COMMITTED.parts[RIBBON_PART] as unknown as { size: [number, number]; face?: number[]; face_inset?: number[] } | undefined;
  const left = row?.face?.[FACE_LEFT];
  const right = row?.face?.[FACE_RIGHT];
  const air = row?.face_inset?.[INSET_END];
  if (row === undefined || left === undefined || right === undefined || air === undefined || !(row.size[HIGH] > 0)) return null;
  return (left + right + air + air) / row.size[HIGH];
}
/**
 * A FILE'S OWN STATE TAGS DRESSED AS A HAND LAYS THEM (row O2086, the hand's first picture): on a shape of the
 * ribbon every tag of a state the file draws (its stand-in: the dark pill, the word in gold) is given the
 * ribbon's part and ink in a copy, as `bindTags` gives them to the tags of a hand; the file given is not touched.
 * For what is laid AHEAD of a hand (src/app/hand-ahead-dress.ts): a word is taken as made by its letters, size,
 * weight and ink (src/ui/paint.ts `wordLabel`), and a state tag made ahead in gold was made anew in the ribbon's
 * ink in the picture the hand opened in (MEASURED Dec 11, 2026, the built page, the wide window: `New` and
 * `Mutation`, 2 textures of the 24 against the line of 20).
 * Each is made wider by what the ribbon's two ends take of its height (`ribbonEnds`), so its word keeps the size
 * the pill gave it room for; where it then stands in its row is not set right: what is laid ahead is never shown.
 * On the two phones, and where the register holds no ribbon, the file is given back as it is.
 */
export function ribbonTags<F extends { shape: string; elements: LayoutElement[] }>(file: F): F {
  const ribbon = RIBBON_SHAPES.includes(file.shape) ? ribbonEnds() : null;
  if (ribbon === null) return file;
  const copy = structuredClone(file);
  const walk = (list: LayoutElement[]): void => {
    for (const el of list) {
      if (el.text_key !== undefined && STATE_TAGS.includes(el.text_key) && el.box !== undefined) {
        dressRibbon(el);
        el.box[WIDTH] = Math.ceil(el.box[WIDTH]! + ribbon * el.box[HEIGHT]!);
      }
      if (el.children !== undefined) walk(el.children);
    }
  };
  walk(copy.elements);
  return copy;
}
/** What stands beside a tag's word, in the layout's units: its picture as wide as the register shapes it at the tag's `icon_h`, and the gap (the composer lays the two and the word as one group: src/ui/beside.ts). */
const besideWord = (tag: LayoutElement): number => (tag.icon === undefined || tag.icon_h === undefined ? 0 : iconWidth(COMMITTED, { part: iconPart(tag.icon), pt: 1 }, tag.icon_h) + (tag.gap ?? 0));

/**
 * The tags over a card: what it is, then what its pick tells, each as wide as the file draws that tag (`tagWidth`),
 * one centred row where the sample's row stands. A tag the file draws with a picture beside its word (the
 * horseshoe of `Mutation`) keeps it.
 * A STATE TAG ON THE RIBBON (`form.ribbon`) IS AS WIDE AS ITS WORD ASKS (kit/REQUESTS.md R209, word for word: "where
 * the ribbon is laid, the box as wide as the word plus 1.32 times the box's height, its height and its middle
 * kept"): the word as the faces' own widths tell it at the file's Text size, with the picture beside it and their
 * gap, and the ends' share of the height (`ribbonEnds`). The row keeps the middle and the gap the file gives it.
 * PICK (R209 names no rounding): up to the next whole unit, as every box of the carried files is whole or a half.
 * A row of ribbons wider than its card is not laid: the hand's own check (`settleTags`) gives every card of such a
 * hand the file's own tags.
 * Where the faces' widths have not come yet (`form.told` null) the ribbon keeps the file's width for that laying;
 * the page lays again when they come (src/ui/own-words.ts `widthsOwed`).
 */
function bindTags(card: LayoutElement, places: LayoutElement[], keys: string[], form: CardForm): void {
  const made = tagRow(places, keys, form, form.ribbon);
  if (made === null) return;
  card.children = [...kids(card).filter((k) => !places.includes(k)), ...made];
  form.rows.push({ card, places, keys, made });
}

/** A card's row of tags as a laying made it: the file's places it was made of, the tags' keys, and the tags made. */
interface TagRow { card: LayoutElement; places: LayoutElement[]; keys: string[]; made: LayoutElement[] }

/** The row of tags of `bindTags`, made and not yet laid in its card: with `ribbon` (the ends' share) its state tags are ribbons, with null every tag is the file's own. Null where the file gives the card no place for a tag. */
function tagRow(places: LayoutElement[], keys: string[], form: CardForm, ribbon: number | null): LayoutElement[] | null {
  const sorted = places.filter((el) => el.box !== undefined).sort((a, b) => a.box![X]! - b.box![X]!);
  const last = sorted[sorted.length - 1];
  if (last === undefined) return null;
  const [a, b] = sorted;
  const gap = b === undefined ? 0 : Math.max(0, b.box![X]! - a!.box![X]! - a!.box![WIDTH]!);
  const middle = (sorted[0]!.box![X]! + last.box![X]! + last.box![WIDTH]!) / 2;
  const made = keys.map((key, i) => {
    const copy = structuredClone(sorted[i] ?? last);
    copy.name = `badge ${key}`;
    copy.text_key = key;
    delete copy.text;
    delete copy.vars;
    // The picture beside a tag's word is its own tag's in the file, as high in this place's row as it is in its own.
    const own = form.tags[key];
    delete copy.icon;
    delete copy.icon_h;
    if (own?.icon !== undefined && own.box !== undefined) {
      copy.icon = own.icon;
      if (own.icon_h !== undefined) copy.icon_h = own.icon_h * copy.box![HEIGHT]! / own.box[HEIGHT]!;
      if (own.gap !== undefined) copy.gap = own.gap;
    }
    let width = tagWidth(key, sorted[i] ?? last, form);
    if (ribbon !== null && STATE_TAGS.includes(key)) {
      dressRibbon(copy);
      const word = form.told(copy);
      if (word !== null) width = Math.ceil(word + besideWord(copy) + ribbon * copy.box![HEIGHT]! - HAIR);
    }
    return { copy, width };
  });
  let x = middle - (made.reduce((sum, tag) => sum + tag.width, 0) + gap * (keys.length - 1)) / 2;
  for (const tag of made) {
    const from = x;
    tag.copy.box = tag.copy.box!.map((v, at) => (at === X ? from : at === WIDTH ? tag.width : v));
    x += tag.width + gap;
  }
  return made.map((tag) => tag.copy);
}

/**
 * A HAND WHOSE RIBBONS DO NOT FIT KEEPS THE FILE'S OWN TAGS, EVERY CARD OF IT. R209 widens a ribbon to its word
 * and says nothing of a row that is then wider than its card. MEASURED on the carried files (tests/app/
 * card-ribbon.test.ts holds it): on the computer at the largest Text size and on the iPad at the middle one a
 * row of three tags with two ribbons is wider than its card by more than two cards stand apart, so the points of
 * two cards' ribbons would lie over each other; the dark pills of the same rows fit.
 * LEAD RULING (026 (a), 037 §§4/8, Dec 28, 2026, 10:49 AM MT; level_up.131): on computer and iPad keep the
 * fitted cream ribbons unless a measured complete row exceeds its card. Only then use the dark kit pills for
 * the entire hand, including the cards that would fit. Keep every tag, icon, gap, type floor and equal side
 * margins; no smaller words, omissions or mixed treatment by card. Working pictures, not look approval.
 */
function settleTags(form: CardForm): void {
  if (form.ribbon === null) return;
  const wider = (row: TagRow): boolean => {
    const [first, last] = [row.made[0], row.made[row.made.length - 1]];
    if (first?.box === undefined || last?.box === undefined || row.card.box === undefined) return false;
    return last.box[X]! + last.box[WIDTH]! - first.box[X]! > row.card.box[WIDTH]! + HAIR;
  };
  if (!form.rows.some(wider)) return;
  for (const row of form.rows) {
    const plain = tagRow(row.places, row.keys, form, null);
    if (plain !== null) row.card.children = [...kids(row.card).filter((k) => !row.made.includes(k)), ...plain];
  }
}

/**
 * How wide a tag is: as the cards of this hand's file draw that tag; else as any card of the file draws it; else
 * the tag of a word the file draws nowhere (`Found`, and `Mutation`, `Evolve Ready` or `Supplies` on a hand's
 * file that composes none), which is as wide as the place's own tag until the faces' widths have come.
 */
function tagWidth(key: string, place: LayoutElement, form: CardForm): number {
  const drawn = form.tagWidths[key] ?? form.tags[key]?.box?.[WIDTH];
  if (drawn !== undefined) return drawn;
  // A WORD THE FILE DRAWS NOWHERE IS NOT LAID OVER ITS OWN BOX (row O3316: `Supplies` on a hand of the standard
  // file, which composes no fallback card): where the faces' widths have come the tag keeps the room the
  // place's own tag leaves beside its own word, and is never narrower than the place's. PICK (no line names a
  // rounding): up to the next whole unit, as a ribbon's width is. To undo: answer `own`.
  const own = place.box![WIDTH]!;
  const [was, now] = [form.told(place), form.told({ ...place, text_key: key, text: undefined, vars: undefined })];
  return was === null || now === null ? own : Math.max(own, Math.ceil(own - was + now - HAIR));
}

/** The key of the mount's line (game-plan/GAME-PLAN-text.md l.151, "Your mount gains {stage}."). */
const MOUNT_LINE = 'run.card.mutation_line';
/** The tags a pick's telling adds (game-plan/GAME-PLAN-text.md l.143, l.144). */
export const READY_TAG = 'run.card.badge_evolve_ready';
export const MUTATION_TAG = 'run.card.badge_mutation';
const NEW_TAG = 'run.card.badge_new';
const HELD_TAG = 'run.card.badge_held';
/**
 * The most tags a card bears (game-plan/GAME-PLAN-text.md l.145, "never more than three tags on a card";
 * research/round7/compose/look/level_up/RULES.md l.60, "three at most"). The plan's own count of a row of the
 * screen, written once here as `PARTNERS_TOLD` is in src/ui/card-lines.ts; no table of the data carries it.
 */
export const MOST_TAGS = 3;
/**
 * The tags of a card, never more than `MOST_TAGS`: what it is, `New` (or `Found`), `Mutation`, `Evolve Ready`,
 * `Held`, in the order the composed rows hold them (`Weapon`, `Mutation`; `Weapon`, `Evolve Ready`, `Held`).
 * On a held card `Held` stands in the place of `New`, always (game-plan/GAME-PLAN-text.md l.145, the row of
 * `run.card.badge_held`; the lead's ruling of Dec 5, 2026, 12:46 PM MT): a held card never wears `New`, whatever
 * room it has; the rank words under its name still read `New`.
 * PICK (game-plan/GAME-PLAN-text.md l.145 names `run.card.badge_new` alone; l.142, `Found`, says nothing of a
 * held card): the loan's `Found` is not `New` and stays beside `Held` where the card has room.
 * PICK (research/round7/compose/look/level_up/RULES.md l.160, the proposal the plan has not ruled): where a card
 * would bear more, `New` (or `Found`) yields first (the rank words under the name say it: `New`), then `Mutation`
 * (the mount's line at the card's foot says it). What the card is, `Evolve Ready` and `Held` are said nowhere
 * else on the card and never yield.
 */
export function tagsOf(kind: string, fresh: string | null, told: CardTold, held: boolean): string[] {
  const worn = held && fresh === NEW_TAG ? null : fresh;
  const keys = [kind, ...(worn === null ? [] : [worn]), ...(told.mount === null ? [] : [MUTATION_TAG]), ...(told.ready ? [READY_TAG] : []), ...(held ? [HELD_TAG] : [])];
  for (const yields of [worn, MUTATION_TAG]) if (keys.length > MOST_TAGS && yields !== null && keys.includes(yields)) keys.splice(keys.indexOf(yields), 1);
  return keys;
}

/** The head of an element's key (game-plan/GAME-PLAN-text.md l.761 to l.770, `card.element.steel` and its five fellows). */
const ELEMENT_KEY = 'card.element.';

/**
 * How wide the pill of an element's word is: as the file draws that word where a card of it does. The composed
 * files draw two of the six words (research/round7/compose/look/level_up/RULES.md l.107, "the element (`Steel`,
 * `Holy`) on `pill.pale`"), and no file of the plan tells the pill's width of the other four.
 * PICK (the app's builder's, Dec 10, 2026, 3:07 PM MT, on the keeper's row O2831: `Storm` at 39 px was 120.4 px
 * wide on a plate of 118 px on the computer at Text 150, and the painter drew it smaller): such a word is
 * measured by the faces' own widths (`form.told`, src/ui/own-words.ts `wordWidth`) and its pill is that width
 * and the room the file keeps beside its own drawn words, measured the same way in that file; of the file's
 * own rooms the least, since that one the file surely keeps. No number is typed.
 * PICK (the plan names no rounding): up to the next whole unit, as the files' own pills are whole.
 * A pill is never narrower than the narrowest of the file's own.
 * Where the faces' widths have not come yet (`form.told` null) the width is told by the letters, as it was: the
 * file's pill of the word nearest in length, a letter's share wider or narrower by each letter of difference;
 * the page lays again when the widths come (src/ui/own-words.ts `widthsOwed`).
 * To undo: give back the width by the letters alone (the lines under "By the letters").
 */
function pillWidth(key: string, pattern: LayoutElement, form: CardForm): number {
  const known = form.pillWidths[key];
  if (known !== undefined) return known;
  const own = Object.entries(form.pillWidths);
  // By the faces' widths: the word, and the room the file keeps beside each word it draws itself.
  const told = (word: string): number | null => form.told({ ...pattern, text: undefined, text_key: word });
  const asked = told(key);
  const rooms = own.map(([word, width]) => { const takes = told(word); return takes === null ? null : width - takes; });
  if (asked !== null && rooms.length > 0 && rooms.every((room): room is number => room !== null)) {
    return Math.max(Math.min(...own.map(([, width]) => width)), Math.ceil(asked + Math.min(...rooms)));
  }
  // By the letters.
  const letters = words(key).length;
  const [near] = [...own].sort((a, b) => Math.abs(words(a[0]).length - letters) - Math.abs(words(b[0]).length - letters) || a[0].localeCompare(b[0]));
  if (near === undefined) return pattern.box?.[WIDTH] ?? 0;
  return near[1] + (letters - words(near[0]).length) * form.drawn(pattern, pattern.size ?? 0) * GLYPH_SHARE;
}

/**
 * The element's pill of a card's head (the lead's order of Dec 5, 2026, 9:24 AM MT: a weapon's card shows the
 * element the rules hold for it, a relic's shows none; research/round7/compose/look/level_up/RULES.md l.87,
 * "its picture, name, kind pill, rank words, pips and badges", l.107, "the element (`Steel`, `Holy`) on
 * `pill.pale`"). `key` is the word's key, or null for a card with no element.
 *
 * A card stands in any place, so the head is laid by what the card is, not by what the place's sample was. The
 * composed files hold two heads, and the form of each is read from the file's own cards (`form.heads`):
 * UNDER THE NAME (the iPad, the computer): name, pill, rank words, pips, one under the other, the whole head
 * centred where the file centres it. A pill that comes takes the room the file's card with a pill gives it
 * (over it and under it) and one that goes leaves the room the file's card without one keeps between its name
 * and its rank words; the name goes up or down by half of the change and the lines under it the other way, so
 * the head's middle stays.
 * BESIDE THE NAME (the two phones): the pill at the end of the name's line; the name is as wide as the pill
 * and the gap before it leave. A pill that goes gives the name its width back.
 * Where the place's sample is of the card's own kind only the word and the pill's width change.
 * THE NAME'S LINES, where the pill stands under the name: the name's box is as high as the lines the card's own
 * name takes in it (the faces' widths, src/ui/own-words.ts `needOf`; the composed cards hold a name of two lines
 * so: RULES.md l.86, "a name that does not hold on one line takes two"), the head centred as before, so the pill
 * never lies on a name's second line. Where the widths are not told yet the box stands as the file has it, and
 * the page lays the screen again when they come (src/app/game.ts `widthsOwed`). Beside the name (the phones) the
 * name's box stands as the file has it: there a second line would ask the row itself to grow.
 */
function layElement(card: LayoutElement, p: ReturnType<typeof cardParts>, key: string | null, form: CardForm): void {
  const laid = layPill(card, p, key, form);
  if (!laid.under) return;
  const name = p['name'];
  const box = boxOf(name);
  const need = name === undefined ? null : form.need(name);
  if (name === undefined || box === undefined || need === null || Math.abs(need.height - box[HEIGHT]) <= HAIR) return;
  const more = need.height - box[HEIGHT];
  name.box = [box[X], box[Y] - more / 2, box[WIDTH], need.height];
  name.lines = Math.max(name.lines ?? 1, need.lines);
  for (const line of [laid.pill, p['rankWords'], p['rank']]) if (line?.box !== undefined) line.box = line.box.map((v, i) => (i === Y ? v + more / 2 : v));
}

/**
 * A PILL LAID BESIDE THE NAME STANDS UNDER THE CARD'S TAGS (the keeper's row O2853; RULES.md of level_up l.110,
 * "the words of two things crossing is a MISS"; l.60, "the tags of a card stand in one row on its rim"; l.70,
 * "Sideways phone: the air between badge and name to 2 pt"). The pill is laid from the name of its own card as the
 * file's card with a pill lays it from its name; in a place whose sample wears no pill the file's name may stand
 * nearer the tags than a pill can (the sideways phone at the largest Text size: the name begins where the tags
 * end, and the pill began over that line, under the `Mutation` tag).
 * PICK (the plan tells the air under the tags for a name, not for a pill laid in a place that had none): the pill
 * begins no nearer the foot of its card's tags than the nearest pill of the file stands to the tags of its own
 * card (`HeadSample.air`); it goes down by the difference and nothing else of the card moves. No number is typed.
 * TO UNDO: return `y` here.
 */
function underTags(y: number, badges: LayoutElement[], form: CardForm): number {
  const worn = badges.filter((tag) => tag.box !== undefined).map(endOf);
  const airs = form.heads.map((h) => h.air).filter((air): air is number => air !== undefined);
  if (worn.length === 0 || airs.length === 0) return y;
  return Math.max(y, Math.max(...worn) + Math.min(...airs));
}

/** The pill of `layElement`, laid or taken off: the pill that shows (if one does), and whether the head's lines stand one under the other. */
function layPill(card: LayoutElement, p: ReturnType<typeof cardParts>, key: string | null, form: CardForm): { pill: LayoutElement | undefined; under: boolean } {
  const name = p['name'];
  const nameBox = boxOf(name);
  const own = p['kind'];
  const ownBox = boxOf(own);
  const endOfName = nameBox === undefined ? 0 : nameBox[Y] + nameBox[HEIGHT];
  // The file's card of a kind that is of this card's form: its name set as this one's (a file holds rows and an
  // open choice's pane side by side on the iPad at 150%: the rows from the left, the pane's centred), and of
  // those the one whose name is as high as this one's (as many lines), else the first.
  const like = (heads: HeadSample[]): HeadSample | undefined => {
    const set = heads.filter((h) => h.align === name?.align);
    const of = set.length > 0 ? set : heads;
    return of.find((h) => nameBox !== undefined && Math.abs(h.name[HEIGHT] - nameBox[HEIGHT]) <= HAIR) ?? of[0];
  };
  // The lines under the name move by `down`, the name by as much the other way.
  const spread = (down: number): void => {
    if (name !== undefined && nameBox !== undefined) name.box = [nameBox[X], nameBox[Y] - down, nameBox[WIDTH], nameBox[HEIGHT]];
    for (const line of [p['rankWords'], p['rank']]) if (line?.box !== undefined) line.box = line.box.map((v, i) => (i === Y ? v + down : v));
  };
  const beside = (pill: Box, of: Box): boolean => pill[Y] < of[Y] + of[HEIGHT] - HAIR;
  if (key === null) {
    if (own === undefined) {
      // A card without a pill in a place without one: its form is the form of the file's card with a pill whose name is set as its own.
      const of = like(form.heads.filter((h) => h.pill?.box !== undefined));
      return { pill: undefined, under: of !== undefined && of.align === name?.align && !beside(of.pill!.box as Box, of.name) };
    }
    own.hidden = true;
    if (name === undefined || nameBox === undefined || ownBox === undefined) return { pill: undefined, under: false };
    if (beside(ownBox, nameBox)) { name.box = [nameBox[X], nameBox[Y], ownBox[X] + ownBox[WIDTH] - nameBox[X], nameBox[HEIGHT]]; return { pill: undefined, under: false }; }
    const rankWords = boxOf(p['rankWords']);
    if (rankWords === undefined) return { pill: undefined, under: true };
    const plain = like(form.heads.filter((h) => h.pill === undefined && h.rankWords !== undefined));
    const kept = plain === undefined ? ownBox[Y] - endOfName : plain.rankWords![Y] - (plain.name[Y] + plain.name[HEIGHT]);
    spread(-(rankWords[Y] - endOfName - kept) / 2);
    return { pill: undefined, under: true };
  }

  if (own !== undefined && ownBox !== undefined) {
    own.text_key = key;
    delete own.text;
    delete own.vars;
    const width = pillWidth(key, own, form);
    if (nameBox !== undefined && name !== undefined && beside(ownBox, nameBox)) {
      const gap = ownBox[X] - (nameBox[X] + nameBox[WIDTH]);
      const x = ownBox[X] + ownBox[WIDTH] - width;
      own.box = [x, ownBox[Y], width, ownBox[HEIGHT]];
      name.box = [nameBox[X], nameBox[Y], x - gap - nameBox[X], nameBox[HEIGHT]];
      return { pill: own, under: false };
    }
    own.box = [ownBox[X] + (ownBox[WIDTH] - width) / 2, ownBox[Y], width, ownBox[HEIGHT]];
    return { pill: own, under: nameBox !== undefined };
  }
  const from = like(form.heads.filter((h) => h.pill?.box !== undefined));
  if (from === undefined || name === undefined || nameBox === undefined) return { pill: undefined, under: false };
  const pill = structuredClone(from.pill!);
  const sample = pill.box as Box;
  pill.name = `${card.name.replace(/^card /, '')} kind`;
  pill.text_key = key;
  delete pill.text;
  delete pill.vars;
  delete pill.hidden;
  const width = pillWidth(key, pill, form);
  const under = !beside(sample, from.name);
  if (!under) {
    const gap = sample[X] - (from.name[X] + from.name[WIDTH]);
    const x = nameBox[X] + nameBox[WIDTH] - width;
    pill.box = [x, underTags(nameBox[Y] + sample[Y] - from.name[Y], p.badges, form), width, sample[HEIGHT]];
    name.box = [nameBox[X], nameBox[Y], x - gap - nameBox[X], nameBox[HEIGHT]];
  } else {
    const over = sample[Y] - (from.name[Y] + from.name[HEIGHT]);
    const below = from.rankWords === undefined ? over : from.rankWords[Y] - (sample[Y] + sample[HEIGHT]);
    const rankWords = boxOf(p['rankWords']);
    const now = rankWords === undefined ? 0 : rankWords[Y] - endOfName;
    const down = (over + sample[HEIGHT] + below - now) / 2;
    spread(down);
    // The pill's middle stands from the name's middle as the file's card with a pill has it.
    const middle = nameBox[X] + nameBox[WIDTH] / 2 + (sample[X] + sample[WIDTH] / 2) - (from.name[X] + from.name[WIDTH] / 2);
    pill.box = [middle - width / 2, endOfName - down + over, width, sample[HEIGHT]];
  }
  card.children = [...kids(card), pill];
  return { pill, under };
}

function bindCard(card: LayoutElement, c: HandCard, state: State, form: CardForm, found: boolean, told: CardTold, seen?: CardFit[], largeComputer = false): void {
  const p = cardParts(card);
  card.name = `card ${c.item ?? c.kind}`;
  const lines = bodyLines(c.kind, c.item, c.rank, state.meta.level.land, state.build.derived.goldMult, state.gold.collected);
  // The feet: the partner line where the plan gives one, and over it the mount's line ("Your mount gains {stage}.",
  // game-plan/GAME-PLAN-text.md l.151) where the rules' own door says the pick would show a new stage
  // (src/sim/cards/told.ts `cardTold`; the lead's ruling of Dec 5, 2026, 9:46 AM MT: "the binder works out NO
  // rule"). The stage's name is the mutations' table's own (src/ui/binders/stable.ts `LINES`), by its text key.
  const partner = partnerLine(c.kind, c.item, state.build);
  const stage = told.mount === null ? undefined : LINES[told.mount.element.toLowerCase()]?.[told.mount.stage - 1];
  const mount: Line | null = stage === undefined ? null : { key: MOUNT_LINE, vars: { stage: nameOf(stage) } };
  // PICK (research/round7/compose/look/level_up/RULES.md l.70, l.86: a hand gives way by its arrival, the
  // pictures, the padding, the strip, then one choice open, and "a stat line ... is never set smaller"; that
  // composing is not carried into the build, only its files are): where a card's lines end under the room its
  // file gives it, the card's lines are set smaller together until they hold, so nothing leaves the card.
  const room = (card.box?.[HEIGHT] ?? Infinity) - form.pad;
  /** The lines end under the room, and a smaller share could bring them into it. */
  const over = (laid: Lower): boolean => laid.end > room + HAIR && room > laid.from;
  // The card as the file holds it, kept for the door of the fitting before a line of it is changed.
  const asFiled = seen === undefined ? undefined : structuredClone(card);
  let share = 1;
  let lower = layLower(card, p, lines, partner, mount, form, share);
  // At the largest computer setting the composed multi-line description settles lower than its
  // slot. Give each stat the file's rule-to-foot spacing, but only out of spare room at full size.
  const description = lower.lines[0];
  if (largeComputer && c.kind === 'relic' && lower.lines.length > 1 && description && (form.need(description)?.lines ?? 0) > 1 &&
      lower.foot && !mount && footsUnderBody(p) && card.box) {
    const gap = Math.min(...p.feet.map(el => el.box?.[Y] ?? Infinity)) - p['footRule']!.box![Y]!;
    if (gap > 0 && Number.isFinite(gap)) {
      const spaced = layLower(card, p, lines, partner, mount, form, share, 0, gap);
      if (spaced.end <= card.box[HEIGHT]! - Math.max(form.pad, form.clear)) lower = spaced;
    }
  }
  // PICK (the lead's YES of Dec 5, 2026, 7:07 PM MT; game-plan/GAME-PLAN-text.md l.34, never smaller type;
  // research/round7/compose/look/level_up/RULES.md l.70, l.86, a hand gives way before a line is set smaller):
  // before any line is set smaller the foot rule RISES into the room the body leaves empty, only as far as the
  // feet need, never higher than the body's own end and the file's own room under it. Where that is not enough
  // the rule stands risen as far as it may, and the lines are set smaller under it. To undo: `rise` stays 0.
  let rise = 0;
  if (over(lower)) {
    rise = lower.end - room;
    lower = layLower(card, p, lines, partner, mount, form, share, rise);
    if (over(lower)) { rise = Infinity; lower = layLower(card, p, lines, partner, mount, form, share, rise); }
  }
  // O571 (4), `footRoom`: where the card holds as laid and its lowest line still ends inside the rule's room,
  // the foot rule rises by what is short; kept only where the card still holds and its end did come up.
  const short = lower.end - ((card.box?.[HEIGHT] ?? Infinity) - form.clear);
  if (rise === 0 && short > HAIR) {
    const risen = layLower(card, p, lines, partner, mount, form, share, short);
    if (!over(risen) && risen.end < lower.end - HAIR) [rise, lower] = [short, risen];
  }
  // The largest share that holds (the lead's order of Dec 5, 2026, 6:56 PM MT). The lines take fewer lines as
  // they are set smaller, and a picture, a rule and a word's least height are not set smaller with them: so the
  // room's own proportion lands far under the largest share that holds, or creeps and never comes to one. It
  // only FINDS a share that holds here (then halves, where it has crept); the share kept is searched between
  // the last share that failed and the first that held, to within `FIT_STEP`.
  let failed = share;
  for (let pass = 0; pass < FIT_PASSES && over(lower); pass++) {
    failed = share;
    share *= (room - lower.from) / (lower.end - lower.from);
    lower = layLower(card, p, lines, partner, mount, form, share, rise);
  }
  if (over(lower)) {
    // Crept: halves, as many times at the most. Where none holds, the share stays what the proportion came to.
    let half = share;
    for (let pass = 0; pass < FIT_PASSES; pass++) {
      const last = half;
      half /= HALVES;
      const tried = layLower(card, p, lines, partner, mount, form, half, rise);
      if (over(tried)) continue;
      [failed, share, lower] = [last, half, tried];
      break;
    }
  }
  while (!over(lower) && failed - share > FIT_STEP) {
    const between = (failed + share) / HALVES;
    const tried = layLower(card, p, lines, partner, mount, form, between, rise);
    if (over(tried)) failed = between; else [share, lower] = [between, tried];
  }
  if (seen !== undefined && asFiled !== undefined) {
    const parts = cardParts(asFiled);
    seen.push({ card: card.name, share, holds: (at, risen = false) => !over(layLower(asFiled, parts, lines, partner, mount, form, at, risen ? Infinity : 0)) });
  }
  card.children = [...kids(card).filter((k) => !p.body.includes(k) && !p.pictures.includes(k)), ...lower.lines];
  const foot = lower.foot === null ? undefined : p.feet.find((el) => el.text_key?.startsWith('run.card.partner_'));
  for (const el of p.feet) if (el !== foot) el.hidden = true;
  if (lower.mount !== null && mount !== null) {
    // The file's own line of the stage, in this card: its horseshoe, its setting, this pick's stage.
    const own = p.feet.find((el) => el.text_key === MOUNT_LINE);
    const line = own ?? { ...structuredClone(lower.mount.pattern), name: `${card.name} mount line` };
    if (own === undefined) card.children.push(line);
    delete line.hidden;
    delete line.text;
    line.text_key = mount.key;
    line.vars = mount.vars;
    line.box = lower.mount.box;
    line.lines = Math.max(line.lines ?? 1, lower.mount.lines);
    if (line.size !== undefined) line.size = lower.mount.pattern.size! * lower.mount.share;
    if (line.icon_h !== undefined) line.icon_h = lower.mount.pattern.icon_h! * lower.mount.share;
  }
  if (foot !== undefined && lower.foot !== null && partner !== null) {
    foot.text_key = partner.key;
    foot.vars = partner.vars;
    foot.box = lower.foot.box;
    foot.lines = lower.foot.lines;
    foot.align = 'left';
    if (lower.foot.size !== undefined) foot.size = lower.foot.size;
    const pattern = p.pictures.find((el) => el.name.startsWith(`${foot.name} `)) ?? p.pictures[0];
    // Each picture of the foot is a partner's own, in the line's order (the pattern's is its sample's).
    const partners = partnerItems(c.kind, c.item, state.build);
    if (pattern !== undefined) card.children.push(...lower.pictures.map((box, i) => { const made = { ...structuredClone(pattern), box, name: `${foot.name} picture ${i + 1}` }; if (partners[i] !== undefined) showItem(made, partners[i]); return made; }));
  }
  if (p['footRule']) { if (foot === undefined && !lower.mount) p['footRule'].hidden = true; else if (lower.rule !== undefined && p['footRule'].box !== undefined) p['footRule'].box = p['footRule'].box.map((v, i) => (i === Y ? lower.rule! : v)); }
  const fallback = c.kind === 'heal' || c.kind === 'gold';
  // The card's own picture: its item's; a fallback's is its own single picture (src/ui/item-art.ts, `supplyOf`:
  // the composed files' names), so a place whose sample is an item never shows that item on a Heal or a Gold card.
  if (p['art']) showItem(p['art'], c.kind === 'heal' || c.kind === 'gold' ? supplyOf(c.kind) : c.item ?? '');
  if (p['name']) setText(p['name'], fallback ? words(`run.card.fallback_${c.kind}_name`) : nameOf(c.item ?? ''));
  // The element: the one the rules read (src/sim/weapons/recipes.ts `factsOf`, the weapon table of the systems
  // file), so the card and the rules cannot differ; the word by its key (game-plan/GAME-PLAN-text.md l.761).
  const element = c.kind === 'weapon' && c.item !== null ? factsOf(c.item)?.element : undefined;
  layElement(card, p, element === undefined ? null : `${ELEMENT_KEY}${element.toLowerCase()}`, form);
  if (p['rankWords']) {
    if (fallback) p['rankWords'].hidden = true;
    else if (c.isNew) { p['rankWords'].text_key = 'run.card.rank_new'; delete p['rankWords'].vars; }
    else { p['rankWords'].text_key = 'run.card.rank_change'; p['rankWords'].vars = { from: c.rank - 1, to: c.rank }; }
    // THE WORDS TAKE THE ROOM THE FILE LAYS FOR THEM, AND THE PIPS FOLLOW (tests/app/hand-rank-row.test.ts): where
    // the pips stand beside the words, a place's box is as wide as its SAMPLE's words. `Rank 1 to 2` in a place
    // whose sample is `New` was told on two lines of a box one line tall, over the name and under the card's foot;
    // `New` in a place of a rise stood far from its pips. The room is the file's own for these words, from a card
    // of it that says them; the pips keep the gap the file lays. A file with no card that says them keeps its box.
    const row = fallback ? null : rankRow(p);
    const room = row === null ? undefined : form.rankRooms[rankRoomKey(row.words)];
    if (row !== null && room !== undefined) {
      const more = room - row.words.box![WIDTH]!;
      row.words.box = row.words.box!.map((v, i) => (i === WIDTH ? room : v));
      row.pips.box = row.pips.box!.map((v, i) => (i === X ? v + more : v));
    }
  }
  if (fallback) for (const pip of p.pips) pip.hidden = true; else setPips(p.pips, c.rank);
  // The tags: what the card is, then `New` or, on a held card, `Held` in its place; no tag of the sample's stays on a card it does not tell of.
  // The loan of a found weapon reads `Found` where a new item reads `New` (game-plan/SCREENS-run.md l.408, "with a
  // `Found` badge"; exact-rules l.69, E2; SEEN: the Round 6 picture UI58-1_m3, `Weapon` then `Found` on the light
  // plate of `New`, and no `New` in the row).
  // What the pick tells: `Mutation` where it would show a new stage of the mount, `Evolve Ready` where it leaves a
  // weapon ready to evolve that is not ready now, both as the rules' own door says them (`cardTold`).
  bindTags(card, p.badges, tagsOf(fallback ? 'run.card.fallback_badge' : `run.card.badge_${c.kind}`, c.isNew && !fallback ? found ? FOUND : NEW_TAG : null, told, c.held), form);
}

/** The tag of a found weapon's loan (game-plan/GAME-PLAN-text.md l.142). */
export const FOUND = 'run.card.badge_found';
/** The tags that tell a card's state (game-plan/GAME-PLAN-text.md l.141 to l.145; research/round7/compose/STAND-INS.md l.312 names the five): the ones the ribbon carries where it is laid. */
const STATE_TAGS: readonly string[] = [NEW_TAG, FOUND, HELD_TAG, READY_TAG, MUTATION_TAG];
/**
 * The card is the ride's loan of a found weapon (the contract's meta.start.loan; exact-rules l.69, E2: "a
 * guaranteed legal new-weapon choice, with FOUND"; l.71, E3: "use FOUND to mark the trial"), not yet carried.
 */
const isLoan = (state: State, c: HandCard): boolean => c.item !== null && c.isNew && c.item === state.meta.start.loan;

const isCard = (el: LayoutElement): boolean => el.role === 'row' && el.name.startsWith('card ');

/** A place of the build strip: a slot's piece, by its number and the thing the file shows in it (`build strip slot 3, Spiked Flail`). */
const STRIP_PLACE = /^(build strip slot \d+), /;
/** How the pieces that tell a place ready begin, by the place's number (`build strip slot 3 ready frame`, `... ready star`). */
const stripReady = (number: string): string => `${number} ready `;
/** A box is its left and its top, then its width and its height: where the size begins among its numbers. */
const BOX_SIZE_AT = 2;

/**
 * The build strip over the cards: the run's weapons left of its rule, its relics right of it; the sample's filled
 * and empty slots are the patterns.
 *
 * A PLACE IS A SLOT'S PIECE ALONE, AND ITS READY PIECES TELL WHAT THE RULES SAY (the screens and app builder's yes
 * of Dec 9, 2026, 3:35 PM MT, to the weapons helper's find: the binder took the pieces "build strip slot N ready
 * frame" and "... ready star" for places and the first of them for the pattern of an empty slot, so that on the
 * files that draw ready pieces every empty place was drawn as the gold READY frame). The pieces that tell a place
 * ready show where the rules' own door says the weapon held there ready to evolve (src/sim/cards/told.ts
 * `slotReady`, as the HUD's slots: the binder works out no rule), never on a final form (LR492 (10)), and are
 * hidden everywhere else; a ready place the file drew no pieces on takes the file's own pieces of another place,
 * moved by as much as the two places stand apart (every slot of a file has one size), as the HUD's do. A slot
 * wears the file's state of a ready slot there and the file's state of a filled slot elsewhere. Every piece
 * stays where the file lays it among the strip's pieces; a place keeps its box.
 * PICK (no file of two of the hand's moments draws an empty place: every slot of their sample is filled): an
 * empty place is there the empty slot of the standard hand's file of the same family and Text size
 * (BindContext.sibling), in the place's own box, so that an empty slot is dimmed alike on every hand. Where no
 * such file is at hand (a file bound by hand, the hand under the Banish prompt, the page before the file has
 * come) it is the pattern of a filled one without its parts and its state, not dimmed: the strength an empty
 * slot is dimmed by is a figure the files' pieces hold and no number of this binder.
 * The legend of the ready mark ("build strip ready key") is no piece of the strip and stays as the file lays it.
 *
 * A PLACE IS LAID AS THE HUD LAYS A SLOT (the look sample's line level_up.132, research/round7/compose/
 * STAND-INS.md: "It ends when the strip takes `slot.hud`, and `slot.hud.final` for a final form, through one slot
 * drawing for the HUD, the strip and the Pause's Build rows"; the screens and app builder's rule of Dec 9, 2026,
 * 3:22 PM MT): by src/ui/bind.ts `laySlot`, the one function the HUD's binder lays its slots with, so a base
 * thing stands in the kit's slot of the HUD with the file's rank places and a final form in the gold-rimmed one
 * with its own picture and none. The Pause's Build rows are that function's third caller, owed by their owner.
 * PICK: a place keeps what the file says of a slot beside its part: the state of a held one (the styles' own,
 * which the painter draws on any part) and the dimming of an empty one. A WORKING PICTURE: the kit's two rows
 * are not judged.
 */
/** The build strip of a list as a hand's file names it, wherever it lies in it; undefined where the file lays none. */
const stripOf = (list: LayoutElement[]): LayoutElement | undefined => [...each(list)].find((el) => el.name === 'build strip');
function bindBuildStrip(elements: LayoutElement[], state: NonNullable<BindContext['state']>, sibling?: BindContext['sibling']): void {
  const placesOf = (el: LayoutElement): LayoutElement[] => kids(el).filter((k) => STRIP_PLACE.test(k.name));
  const strip = stripOf(elements);
  if (strip === undefined) return;
  const places = placesOf(strip);
  const rule = kids(strip).find((el) => el.name === 'build strip rule');
  const numberOf = (place: LayoutElement): string => place.name.match(STRIP_PLACE)?.[1] ?? place.name;
  const toldOf = (place: LayoutElement): LayoutElement[] => kids(strip).filter((el) => el.name.startsWith(stripReady(numberOf(place))));
  // The file's patterns: a filled slot with its rank places that nothing tells ready, a slot the file tells
  // ready, an empty slot.
  const held = places.filter((el) => kids(el).length > 0);
  const ranked = held.filter((el) => rankPlaces(el).length > 0);
  const calm = held.filter((el) => toldOf(el).length === 0);
  const filled = ranked.find((el) => calm.includes(el)) ?? ranked[0] ?? held[0];
  const readied = held.find((el) => toldOf(el).length > 0);
  const bare = (list: LayoutElement[]): LayoutElement | undefined => list.find((el) => kids(el).length === 0);
  const standard = (): LayoutElement | undefined => { const other = stripOf(sibling?.(HAND_STANDARD.moment)?.elements ?? []); return other === undefined ? undefined : bare(placesOf(other)); };
  const empty = bare(places) ?? standard();
  if (filled === undefined || rule?.box === undefined) return;
  const calmState = (calm[0] ?? filled).state;
  const ruleX = rule.box[0]!;
  let w = 0;
  let r = 0;
  const made = new Map<LayoutElement, LayoutElement>();
  const added: { after: LayoutElement; piece: LayoutElement }[] = [];
  for (const place of places) {
    const left = (place.box?.[0] ?? 0) < ruleX;
    const slot = left ? state.build.weapons[w++] : state.build.relics[r++];
    const copy = structuredClone(slot === undefined ? empty ?? filled : filled);
    if (place.box !== undefined) copy.box = [...place.box];
    copy.name = slot === undefined ? place.name.replace(/,.*$/, ', empty') : place.name.replace(/,.*$/, `, ${slot.item}`);
    made.set(place, copy);
    const ready = left && slot !== undefined && !isFinalForm(slot) && slotReady(state, slot.item);
    const told = toldOf(place);
    for (const piece of told) { if (ready) delete piece.hidden; else piece.hidden = true; }
    // The part, the picture and the rank places are the one slot drawing's (src/ui/bind.ts `laySlot`).
    laySlot(copy, slot);
    if (slot === undefined) { if (empty === undefined) delete copy.state; continue; }
    const wears = ready && readied !== undefined ? readied.state : calmState;
    if (wears === undefined) delete copy.state; else copy.state = wears;
    if (!ready || told.length > 0 || readied?.box === undefined || place.box === undefined) continue;
    // A ready place the file drew no pieces on: the file's own pieces of the slot it tells ready, moved here.
    const from = readied.box;
    const to = place.box;
    for (const piece of toldOf(readied)) {
      if (piece.box === undefined) continue;
      const moved = structuredClone(piece);
      moved.name = piece.name.replace(numberOf(readied), numberOf(place));
      moved.box = piece.box.map((v, at) => (at < BOX_SIZE_AT ? v + (to[at] ?? 0) - (from[at] ?? 0) : v));
      delete moved.hidden;
      added.push({ after: place, piece: moved });
    }
  }
  // Every piece where the file lays it: a place is its own slot, and the pieces made for a place follow it.
  strip.children = kids(strip).flatMap((el) => [made.get(el) ?? el, ...added.filter((a) => a.after === el).map((a) => a.piece)]);
}

/** The word the rules' door tells of a tool that takes its press (src/sim/cards/told.ts `ToolWord`). */
const TOOL_READY: ToolWord = 'ready';
/**
 * THE LINE BESIDE A TOOL (row O3226): what lies in the tool's own list and is named by its name, as
 * ./hand-parts.ts `handTools` reads it ("whatever lies beside a tool and is named by its name (its helper
 * line)"), where it says words. Each with its tool. A file that lays no such line gives none (the two phones,
 * and the larger Text sizes that draw no caption: game-plan/LEAD-RULINGS.md LR493).
 */
function toolLines(list: readonly LayoutElement[], found: { tool: LayoutElement; line: LayoutElement }[] = []): { tool: LayoutElement; line: LayoutElement }[] {
  const tools = list.filter((el) => el.kind === 'tool');
  for (const el of list) {
    const tool = tools.find((t) => t !== el && el.name.startsWith(`${t.name} `));
    if (tool !== undefined && el.text_key !== undefined) found.push({ tool, line: el });
    toolLines(kids(el), found);
  }
  return found;
}

/** The counter of the hands still owed and the words of the hand, by their keys (game-plan/GAME-PLAN-text.md). */
const QUEUE_KEY = 'run.card.queue';
const TITLE_KEY = 'run.card.title';
/** The list of a tree that holds the element saying the key, and the element; null where none says it. */
function listSaying(elements: LayoutElement[], key: string): { list: LayoutElement[]; el: LayoutElement } | null {
  const el = elements.find((it) => it.text_key === key);
  if (el !== undefined) return { list: elements, el };
  for (const it of elements) { const found = listSaying(kids(it), key); if (found !== null) return found; }
  return null;
}
const rightOf = (box: number[]): number => box[X]! + box[WIDTH]!;
const footOf = (box: number[]): number => box[Y]! + box[HEIGHT]!;
const holdsBox = (a: number[], b: number[]): boolean => a[X]! <= b[X]! && a[Y]! <= b[Y]! && rightOf(a) >= rightOf(b) && footOf(a) >= footOf(b);
const lapsBox = (a: number[], b: number[]): boolean => a[X]! < rightOf(b) && b[X]! < rightOf(a) && a[Y]! < footOf(b) && b[Y]! < footOf(a);
/**
 * THE WORDS OF THE HAND STAND IN THE MIDDLE WHERE THEIR COUNTER IS NOT SHOWN (the lead's row (5) of Dec 6,
 * 2026, 9:55 PM MT, on reader 6's table 27: "LEVEL UP 43.8 px left of the middle on the phone, its plate 79.5
 * px left on the computer"). A file lays the words (on the computer and the iPad on their plate, with its
 * crest) and the counter side by side, the two together in the middle of their room; with the counter hidden
 * the banner (the words, the piece they stand on, all that lies on it) is laid in the middle of what the two
 * held together. Every length is the file's own box; where the file lays the counter under the words (the
 * phone held sideways) nothing moves.
 * WHERE THE WORDS STAND ON NO PLATE (the upright phone) THE BANNER IS THE WORDS ALONE: nothing lies on them, and
 * what only laps their own box stays where its file lays it. Before, the rule under the head, which the file
 * lays in the panel's middle, lapped the words' box by its top and was carried with them, right of the middle
 * by what they moved (the weapons helper's find of Dec 9, 2026, 3:18 PM MT; the screens and app builder's yes
 * of 3:19 PM: "a thing that only laps the words where they stand on no plate is not carried, the words alone
 * move there"; tests/ui/level-title-middle.test.ts holds it).
 * PICK (game-plan/SCREENS-run.md l.14, "`1 of 3` queue counter", and game-plan/GAME-PLAN-text.md l.138 name the
 * counter and no place of the words without it): the middle of the two together. Easiest to undo: this call.
 */
function bannerToMiddle(elements: LayoutElement[]): void {
  const at = listSaying(elements, QUEUE_KEY);
  const counter = at?.el.box;
  const words = at?.list.find((el) => el.text_key === TITLE_KEY);
  if (at === null || counter === undefined || words?.box === undefined) return;
  // Beside the words, not under them.
  if (!(words.box[Y]! < footOf(counter) && counter[Y]! < footOf(words.box))) return;
  const boxed = at.list.filter((el) => el.box !== undefined && el !== at.el && !holdsBox(el.box, counter));
  const plates = boxed.filter((el) => el !== words && el.part !== undefined && holdsBox(el.box!, words.box!)).sort((a, b) => a.box![WIDTH]! * a.box![HEIGHT]! - b.box![WIDTH]! * b.box![HEIGHT]!);
  const plate = plates[0];
  const base = (plate ?? words).box!;
  const by = (Math.min(base[X]!, counter[X]!) + Math.max(rightOf(base), rightOf(counter))) / HALVES - (base[X]! + base[WIDTH]! / HALVES);
  for (const el of boxed.filter((it) => it === words || (plate !== undefined && lapsBox(it.box!, base)))) el.box = el.box!.map((v, i) => (i === X ? v + by : v));
}
/**
 * ONE OPEN, THE CHOICE THE APP TELLS OPEN (row O2925; research/round7/compose/look/level_up/RULES.md l.87,
 * ruling 10: "Every choice stays on the screen with its picture, name, kind pill, rank words, pips and badges;
 * the choice in focus also shows its stat lines and foot lines"; l.88, ruling 11: "A choice that opens covers
 * the place where its closed form stood"; the lead's ld8ak (2) of Dec 10, 2026, 8:04 PM MT: "the hand laid
 * with the choice that was opened open and the others closed"). `open` is the app's fact (the core math
 * builder's `handOpen`: the place, among the cards laid, of the open choice; null or absent: as the file lays
 * it, the first).
 * A FILE IS ONE OPEN BY ITS OWN COUNT: its first card holds lines under its head (stat lines, a description,
 * foot lines) and no later card holds one (the upright phone at the two larger Text sizes). On such a file,
 * told a place past the first, the file's open form is laid in that place and its closed forms in the other
 * places in the file's order, stacked from the first row's top with the file's own gaps: the hand is as high
 * as the file lays it, the open choice ends on the foot where its closed form ended, and nothing else of the
 * file moves. The cards change places in the list they lie in and in `cards` too, so the card of a place is
 * the row of that place in both (the composing numbers the rows' presses by the list's order, src/ui/compose.ts
 * `card:N`; the binder binds the card of a place to `cards` of that place).
 * On any other file, told the first place, nothing, or a place the file has no row for: nothing is changed.
 * PICK (research/round7/compose/look/level_up/RULES.md l.85, ruling 8 (b), "the cards hug their words"; l.88
 * tells where the open form stands, not how high a closed one is in a place the file laid open): a closed
 * choice is as high as the file's closed form it is laid in, the file's closed forms taken in their order; none
 * is hugged anew to the card's own words. TO UNDO: the call line in `bindHand`.
 */
function layOneOpen(elements: LayoutElement[], cards: LayoutElement[], open: number | null | undefined): void {
  const holdsLines = (card: LayoutElement): boolean => { const p = cardParts(card); return p.body.length + p.feet.length > 0; };
  const [first, ...closed] = cards;
  const list = first === undefined ? null : listOf(elements, first);
  if (first === undefined || list === null || open === null || open === undefined || !Number.isInteger(open) || open <= 0 || open >= cards.length) return;
  if (!holdsLines(first) || closed.some(holdsLines) || cards.some((card) => card.box === undefined || !list.includes(card))) return;
  const tops = cards.map((card) => card.box![Y]!);
  const gaps = tops.map((top, i) => (i === 0 ? 0 : top - endOf(cards[i - 1]!)));
  const places = cards.map((card) => list.indexOf(card));
  const rows = [...closed.slice(0, open), first, ...closed.slice(open)];
  let y = tops[0]!;
  rows.forEach((row, i) => {
    y += gaps[i]!;
    row.box = row.box!.map((v, at) => (at === Y ? y : v));
    y += row.box[HEIGHT]!;
    list[places[i]!] = row;
  });
  cards.splice(0, cards.length, ...rows);
}
function bindHand(elements: LayoutElement[], { state, file, carried, ui, flashing, sibling, tabletPresenter }: BindContext & { state: NonNullable<BindContext['state']> }, tell: (state: State, card: HandCard) => CardTold = cardTold, seen?: CardFit[]): void {
  bindHud(elements, state);
  const overlay = state.run.overlay;
  if (overlay === null || overlay.kind !== 'hand') return;
  // THE MOMENT'S FRAME (kit/addenda/037 rule 9; RunFacts.handMoment): null or absent where the app counts none.
  const moment = (ui as RunUiFacts).handMoment ?? null;
  // The cards laid on this frame: in a choice and through a swap's first half the hand BEFORE it, as the app
  // says it (in a chain the rules hold the next hand already); from the swap's half on, and on every other
  // frame, the open hand's (src/ui/binders/hand-parts.ts `laysNew`, the second screens helper's PICK H4).
  const laid = moment !== null && moment.before !== null && !laysNew(moment.parts) ? moment.before : overlay.cards;
  // THE HAND UNDER A LESSON STARTS LOWER (row O2673; KNOWN-ITEMS l.89; the floor reader's
  // src/ui/binders/first-hand-lesson.ts `handLessonPlan`): the cards are moved as one, their size kept, before
  // one is bound, on every frame of a hand whose lesson is due; the plate neither moves nor shrinks.
  const ordinaryTablet = tabletPresenter && (overlay.op === 1 || (overlay.op === 2 && toolTold(state, overlay).reroll === 'used'));
  const lessonShift = lowerHandForLesson(elements, file, state, ui, ordinaryTablet);
  const cards = [...each(elements)].filter(isCard);
  layOneOpen(elements, cards, (ui as RunUiFacts).handOpen);
  // The form of a card on this shape, from the cards of the file as it stands.
  const form = formOf(cards, file);
  const largeComputer = file.shape === 'computer' && file.text_scale === Math.max(...rules.text_scales);
  // B3: supplies stay on the hand, but only items can be Held or Banished.
  const bindChoice = (el: LayoutElement, c: HandCard, shape: CardForm, fits?: CardFit[], large = false) => {
    bindCard(el, c, state, shape, isLoan(state, c), tell(state, c), fits, large);
    if (c.item !== null || (ui.handMode !== 'hold' && ui.handMode !== 'banish')) return;
    el.off = true;
    for (const part of kids(el)) {
      if (part.name === 'hold mark' || part.name === 'banish mark' || part.name.startsWith('key cap ')) part.hidden = true;
    }
  };
  cards.forEach((el, i) => { const c = laid[i]; if (c === undefined) el.hidden = true; else bindChoice(el, c, form, seen, largeComputer); });
  // THE PANE BESIDE THE ROWS SAYS THE PLAYER'S OWN CARD (row O2755; the sideways phone at Text 125 and 150;
  // the second screens helper's src/ui/binders/hand-detail.ts `handPane`, built by the sound's builder on his
  // lend): the pane is bound as a card of the row that wears the pane's own state, with the pane's own air.
  // PICK (the sound builder's P2): the pad is the pane's, not the sample's of `formOf`. To undo: `pad` out.
  // A PRESS ON THE WHOLE CHOICE TAKES IT (row O2804; research/round7/compose/look/level_up/RULES.md l.87, "a tap
  // on the open one takes it"): where the file lays the whole choice as a card is laid (the role of the hand's
  // cards: the iPad at the largest Text), it is pressed by the id of the row it says again, so the app takes
  // the press as that row's. A pane of another role (the phones') takes no press and is given no id.
  handPane(elements, laid, (pane, c, pad) => {
    bindChoice(pane, c, { ...formOf([pane], file, []), pad });
    if (pane.role !== undefined && pane.role === cards[0]?.role) pane.control = `card:${laid.indexOf(c)}`;
  }, (ui as RunUiFacts).handOpen);
  // THE NAMES OF THE HAND STEP DOWN ONE LIST OF SIZES TOGETHER where one is told on more lines than its room
  // holds (row O2754 (d); the second screens helper's src/ui/binders/g2/hand-names.ts; the call lent by the app's builder).
  handNames(elements, file);
  settleTags(form);
  // O2673: an upward shift puts the frame flush against the tools lesson.
  // Reserve the entire ring and a clear foot before the stagger, even on
  // an unfocused hand. Seat the tags one stroke deeper on the rim so the
  // upper lesson keeps its room. Neither the faces nor their hits shrink.
  if (lessonShift < 0 && file.shape === 'computer' && file.text_scale === textScales()[0]) {
    const { offset, gold_w, dark_w } = styles.focus_ring;
    const stroke = gold_w + dark_w;
    const lift = offset + stroke + Math.ceil(handInputs.foot.clear_pt * unitsPerPt(file.shape));
    for (const card of cards) {
      if (!card.box) continue;
      card.box[Y] -= lift;
      for (const tag of cardParts(card).badges) if (tag.box) tag.box[Y] += stroke;
    }
  }
  // THE HAND'S COUNTER, "{from} of {to}" (row O3228; the lead's ruling sa107 of Dec 11, 2026; game-plan/
  // GAME-PLAN-text.md l.138, "Hand number in a chain and chain length."): the hand's number in its chain and
  // the chain's length, the app's fact (`RunFacts.handChain`): 1 of 3, 2 of 3, 3 of 3. The pick that stood here
  // (the hand on show is the first of those still owed) is undone; it is kept only where no chain is told (a
  // bind with no app behind it). A hand alone shows no counter, as built.
  // The length is never told shorter than the hand's number and the hands the rules still owe after it.
  const inChain = (ui as RunUiFacts).handChain ?? null;
  const from = inChain?.from ?? 1;
  const chain = { from, to: Math.max(inChain?.to ?? 0, from + state.xp.handQueue.length) };
  setVars(elements, QUEUE_KEY, chain);
  if (chain.to === 1) { for (const el of byKey(elements, QUEUE_KEY)) el.hidden = true; bannerToMiddle(elements); }
  const c = state.charges;
  // A TOOL IS OFF WHERE THE RULES' DOOR TELLS ANY WORD BUT READY (the lead's yes of Dec 6, 2026, 6:38 PM MT;
  // src/sim/cards/told.ts `toolTold`: used, noItem, fixed, held): no charge is asked here and no rule worked
  // out. Skip is never dimmed (the same yes), so it is not asked.
  const tools = toolTold(state, overlay);
  for (const [tool, left] of [['reroll', c.reroll], ['hold', c.hold], ['banish', c.banish]] as const) {
    for (const el of byKey(elements, `run.card.tool_${tool}`)) { el.vars = { charges: left }; if (tools[tool] !== TOOL_READY) el.off = true; }
  }
  // NO CAPTION STANDS UNDER A TOOL AT REST (row O3507; kit/addenda/037-level-up-is-a-moment.md l.128, rule 2 (e):
  // "Screen 4's and C6's captions of the four tools, visible: no caption at rest; a tool's caption opens on
  // demand (rule 5)"; l.131, rule 5: "A tool with no charge left and a tool that cannot act keep today's dimmed
  // states, their reason on demand"): the line a file lays beside a tool, what the tool does or a reason typed
  // there for one hand, is not drawn. Both stand in the caption on demand (./hand-detail.ts, the plate over
  // the tool: by the finger's rest, and by the focus at the foot of this binder). It ends row O3226's reading
  // (LR350, "A dimmed tool shows its reason in the helper's place"), which rule 2 (e) changes for this screen.
  // To undo: this line out, and the files' lines stand again.
  for (const { line } of toolLines(elements)) line.hidden = true;
  // Exact-rules C5, LR234, as the cards module pays it: the hand's cost times skip_xp_share, rounded down, never under its floor.
  setVars(elements, 'run.card.tool_skip_xp', { xp: Math.max(SKIP_FLOOR_XP, Math.floor(overlay.cost * settingNumber('skip_xp_share'))) });
  bindBuildStrip(elements, state, sibling);
  const facts = ui as RunUiFacts;
  const pad = facts.handPad;
  bindToolKeys(elements, pad?.buttons ?? facts.toolKeys);
  // The pad confirms only the focused card. Other cards have no shortcut unless bound.
  if (pad) cards.forEach((card, i) => {
    const cap = kids(card).find(k => k.name.startsWith('key cap '));
    if (!cap) return;
    const focused = facts.handFocus && 'card' in facts.handFocus && facts.handFocus.card === i;
    const text = focused ? pad.confirm : pad.buttons['quick_pick_' + (i + 1)]?.[0];
    if (text) cap.text = text;
    else cap.hidden = true;
  });
  const tabletLegends = carried?.shape === 'ipad' &&
    (facts.lesson?.device === 'keys' || facts.lesson?.device === 'controller');
  if (!tabletLegends) roundTools(elements, file, c);
  const layout = carried?.shape === 'ipad'
    ? layTabletBay(elements, carried, state, facts, row => roundTools(row, file, c)) : null;
  if (tabletLegends && !layout) roundTools(elements, file, c);
  const bay = layout?.lesson;
  if (file.shape === 'upright_phone' && overlay.handNo === 2 && overlay.op === 1)
    anchorRoundTools(elements, carried, state, ui as RunUiFacts);
  // THE HAND OF THIS FRAME: the cards' rise, the tools' fade, the choice's pulse and fall, drawn by the second
  // screens helper's one function from the shares the app says (the lead's order of Dec 6, 2026, 10:15 AM MT:
  // "you call it in ONE line of level_up.ts when the wiring gives ui.handMoment"). Steady where Flashing is
  // not the plan's first word (reduced or off: a steady highlight in the pulse's place, rule 14). No frame,
  // the list as laid: a still's page and a test's core draw the hand at rest. The fourth is THE MOMENT ITSELF
  // (his word of 12:53 PM MT: the words' drop and the strip's centre by its `stage`; the flight in a chain and
  // Reduce Motion's lit slot by who was `chosen` of the cards `before`).
  // THE DEPTHS OF THE MOMENT'S PAINT, named on the hand as laid, before the frame moves it (`layPaint`).
  const travel = firstSidewaysTravel(elements, carried, state, facts);
  layPaint(elements, travel);
  // A reserve that survives a redraw in the same seat never leaves the hand.
  // Compare both deals so a released or replaced reserve still fades out.
  const frame = moment?.name === 'swap' && (moment.by === 'reroll' || moment.by === 'confirm')
    ? { ...moment, retained: overlay.cards.map((card, i) => {
        const old = moment.before?.[i];
        return card.held && card.item !== null && old?.held === true && old.item === card.item;
      }) }
    : moment;
  elements.splice(0, elements.length, ...handParts(elements, moment?.parts, flashing !== undefined && flashing !== views.hitFlashMostPerS.order[0], frame, capsOf, travel));
  // THE FIRST HAND'S LESSONS (game-plan/SCREENS-run.md, Screen 15 (2), l.889, l.907; row O1054; the floor
  // reader's src/ui/binders/first-hand-lesson.ts): the plates of the lesson due on this hand, each a copy of
  // the lessons' own element at its file's own place, laid where it meets no card and no button of this file
  // as carried and nowhere else (PICK H1); under the detail, which is laid last. Only on a frame that lays
  // the open hand's own cards: through a choice the hand BEFORE it is drawn, and its lesson went with it.
  // THE PLATES ARE THE CARRIED FILE'S ANSWER, THE SAME ON EVERY STEP OF A HAND (rows O2673 and O2747; l.907: a
  // lesson stays "until that first hand ... closes", and a hand that does not hold a plate "is drawn without
  // it"): `file` here is the copy being bound, whose list by now holds the frame's parts (a card the entrance
  // has not lit takes no press, a card that rises stands elsewhere), so asked of it a plate came for a part of
  // an entrance on a hand that does not hold it at rest and that the app, which asks the carried file
  // (`handLessonLaid`), never marks. To undo: `file` in the place of `carried ?? file`.
  const plates = laid === overlay.cards ? layFirstHandLesson(elements, carried ?? file, state, ui, ordinaryTablet)
    : outgoingTabletLesson(elements, carried, state, facts, tools.reroll, laid);
  if (bay?.box && plates.length === 1 && plates[0]?.box) {
    if (tabletLegends) {
      // Keep the due plate and its place in the draw list. The solved
      // copy has the same direct lesson key, native type and both studs.
      plates[0].box = bay.box;
      plates[0].children = bay.children;
    } else plates[0].box[1] = bay.box[1]!;
  }
  // THE BUILD STRIP UNDER A LESSON'S PLATE IS NOT DRAWN (row O2750; PICK H10 of first-hand-lesson.ts, the screens
  // and app builder's of Dec 10, 2026, 12:00 PM MT: "THE PLATE DOES NOT MOVE ...; on a hand where a lesson's
  // plate is laid and would meet the build strip, THE STRIP IS NOT DRAWN on that hand, as the lessons' own files
  // hold none; it stands again on the next hand that lays no plate over it"): the strip, with the frame the
  // file lays it in, where a plate laid on this frame meets it. To undo: these two lines.
  const under = underLesson(elements, plates, stripOf(elements));
  if (under !== null) under.hidden = true;
  if (carried?.shape === 'sideways_phone' && carried.text_scale === 1)
    sidewaysEquipment(elements, state, facts);
  // THE DETAIL ON DEMAND (rule 4; the second screens helper's src/ui/binders/hand-detail.ts, his word of
  // 1:16 PM MT): the sheet over the card or the caption over the tool the finger has rested on, laid last.
  // Null or absent: nothing changes.
  const rested = handDetail(elements, { state, file }, (ui as RunUiFacts).handDetail);
  // THE DETAIL STRIP (rule 4: "wherever a card or a tool has the focus of a mouse, keys or a controller, on
  // every shape"; the second screens helper's `handStrip`, his word of 6:47 PM MT; the lead's of 6:48 PM: "the
  // call line in level_up.ts is yours"): the room a file names for it, drawn from the fact of the focus. A
  // file that names no room draws no strip.
  const focus = (ui as RunUiFacts).handFocus;
  const strip = layout?.detail ?? handStrip(elements, { state, file }, focus);
  if (layout?.detail) elements.push(layout.detail);
  // A TOOL'S CAPTION BY THE FOCUS, ON A FILE THAT NAMES NO ROOM FOR THE STRIP (row O3507; rule 4: "wherever a
  // card or a tool has the focus of a mouse, keys or a controller, on every shape"; rule 2 (e): "a tool's
  // caption opens on demand"): the plate over the tool, as a finger at rest lays it and as `handStrip` lays it
  // where a room is named. One caption at a time: none beside what a finger's rest has laid.
  if (strip === null && rested === null && focus !== null && focus !== undefined && 'tool' in focus) handDetail(elements, { state, file }, focus);
  if (carried?.shape === 'computer')
    firstComputerCaption(elements, carried, state, facts, tools.reroll, laid);
  else if (carried?.shape === 'ipad')
    firstTabletCaption(elements, carried, state, facts, ordinaryTablet, tools.reroll, laid);
  else if (carried?.shape === 'sideways_phone' || carried?.shape === 'upright_phone')
    phoneCaption(elements, carried, state, facts);
  if (facts.holdReturn?.handNo === overlay.handNo && facts.handMode === 'pick' && overlay.banishAsk === null &&
      rested === null && !(focus && 'tool' in focus)) {
    holdNotice(elements, file, tools, nameOf(facts.holdReturn.item));
  }
}

// An ordinary sideways rest can lose its build strip to the lesson.
// The health-to-tool gap still fits the equipped HUD slots at full size.
function sidewaysEquipment(elements: LayoutElement[], state: State, ui: RunUiFacts) {
  if (ui.lesson?.device !== 'touch' || ui.handMoment?.name !== 'rest' || ui.handOpen != null
      || state.run.overlay?.kind !== 'hand' || state.run.overlay.banishAsk !== null
      || state.run.pause || state.run.end || ui.controllerLost) return;
  const live = LiveLesson.geometry(ui.lesson, state, ui);
  if (live?.layout.family !== 'sideways_phone' || live.textPct !== 100) return;
  const strip = stripOf(elements);
  if (strip && !strip.hidden) return;
  const health = elements.find(e => e.name === 'health bar' && !e.hidden)?.box;
  const tool = elements.find(e => e.kind === 'tool' && !e.hidden)?.box;
  const hud = loadedLayout('hud', 'hud_wave', 'sideways_phone', live.textPct);
  if (!health || !tool || !hud) return;
  const row = structuredClone(hud.elements.filter(e => /^(weapon|relic) slot /.test(e.name)));
  bindHud(row, state);
  const gear = row.filter(e => !e.hidden && e.box && / slot \d+$/.test(e.name) && e.children?.length);
  if (!gear.length || gear.length !== state.build.weapons.length + state.build.relics.length) return;
  const gap = 4, top = health[Y]! + health[HEIGHT]!, space = tool[Y]! - top;
  const width = gear.reduce((n, e) => n + e.box![WIDTH]! + gap, -gap);
  if (width > tool[WIDTH]! || gear.some(e => e.box![HEIGHT]! + gap > space)) return;
  let x = tool[X]! + (tool[WIDTH]! - width) / 2;
  for (const slot of gear) {
    const [left, y, w, h] = slot.box!;
    const dy = top + (space - h) / 2 - y;
    for (const e of row) {
      if (e.hidden || !e.box || (e !== slot && !e.name.startsWith(slot.name + ' ready '))) continue;
      delete e.pin;
      e.box[X] += x - left;
      e.box[Y] += dy;
      elements.push(e);
    }
    x += w + gap;
  }
}

// The host, not the latest input device or focus, owns this path. A change
// of input during the deal must not move an already flying spark.
function firstSidewaysTravel(elements: LayoutElement[], source: BindContext['carried'], state: State, ui: RunUiFacts): HandTravel | undefined {
  const h = state.run.overlay, frame = ui.handMoment;
  if (source?.shape !== 'sideways_phone' || !ui.lesson || h?.kind !== 'hand' || h.handNo !== 1 || h.op !== 1
      || h.cards.length !== 3 || h.banishAsk !== null || state.xp.handsShown !== h.handNo || state.xp.level !== h.level
      || state.xp.handQueue.length || state.run.end || ui.handLessonBefore
      || (ui.handChain && (ui.handChain.from !== 1 || ui.handChain.to !== 1))
      || frame?.name !== 'entrance' || frame.before || frame.chosen !== null || frame.by !== null
      || frame.parts.rays !== 'turning' || frame.parts.swap !== null || frame.parts.flight !== null || frame.parts.slotLit
      || frame.parts.cards.length !== h.cards.length) return;
  const live = LiveLesson.geometry(ui.lesson, state, ui);
  if (!live?.window.touch || live.textPct !== 150 || live.layout.family !== source.shape
      || source !== loadedLayout(HAND_STANDARD.id, HAND_STANDARD.moment, source.shape, live.textPct)) return;
  const headings = handHeading(elements), title = headings[0], rows = handCards(elements);
  if (headings.length !== 1 || !title?.box || title.pin || !elements.includes(title)
      || rows.length !== h.cards.length || rows.some(row => !row.box || row.pin || row.name === 'card pane' || !elements.includes(row))) return;
  const { safe, block, pxPerUnit } = live.layout, design = designBox(live.layout.family);
  const top = design.y + Math.max(0, safe.y - block.y) / pxPerUnit;
  const right = design.x + Math.min(block.width, safe.x + safe.width - block.x) / pxPerUnit;
  const bottom = design.y + Math.min(block.height, safe.y + safe.height - block.y) / pxPerUnit;
  return entranceTravel(elements, title, rows, top, right, bottom, capsOf);
}

// The deal is common; which operations and frames may show it is not.
function singleCaptionHand(state: State, ui: RunUiFacts) {
  const h = state.run.overlay, mode = ui.handMode, chain = ui.handChain;
  if (h?.kind !== 'hand' || !(h.handNo >= 1)
      || state.xp.handsShown !== h.handNo || state.xp.level !== h.level || state.xp.handQueue.length
      || state.run.end || state.run.pause || state.run.frozen || ui.controllerLost
      || (mode !== 'pick' && mode !== 'hold' && mode !== 'banish')
      || (chain && (chain.from !== 1 || chain.to !== 1))) return;
  return h;
}

function firstCaptionHand(state: State, ui: RunUiFacts) {
  const h = singleCaptionHand(state, ui);
  return h?.handNo === 1 ? h : undefined;
}

// Each pick step carries its own rows. Under the prompt bindBanish
// supplies only the hand, but its file is still the prompt's own form.
function carriesCaptionForm(source: NonNullable<BindContext['carried']>, mode: RunUiFacts['handMode'],
  ask: number | null, { textPct }: NonNullable<ReturnType<typeof LiveLesson.geometry>>, heldPick = false): boolean {
  const family = source.shape, id = ask === null ? HAND_STANDARD.id : 'banish_confirm';
  const pick = heldPick ? 'hand_held_card' : HAND_STANDARD.moment;
  const moment = ask !== null ? 'banish_new' : mode === 'pick' ? pick : 'hand_pick_' + mode;
  return source === loadedLayout(id, formMoment(id, moment, family, textPct), family, textPct);
}

// 037:4. The ordinary phone rows (not the fitted three-column deal)
// still need the rank pattern until the long-press sheet has read it.
function phoneCaption(elements: LayoutElement[], source: NonNullable<BindContext['carried']>,
  state: State, ui: RunUiFacts): void {
  const h = singleCaptionHand(state, ui), frame = ui.handMoment, mode = ui.handMode;
  if (!h || h.op !== 1 || h.cards.length !== 3 || ui.lesson?.device !== 'touch'
      || (mode !== 'pick' && frame && frame.name !== 'rest')
      || (ui.handLessonBefore && frame?.name !== 'choice')) return;
  const ask = h.banishAsk;
  // An ordinary upright entrance already owns the incoming faces. Check
  // each lit rim as at rest; the input gate controls taps, not the ink.
  if (h.handNo > 1) {
    // Hold and Banish replace the tool with Cancel, not the offers. Let
    // each sideways row's measured rim speak for New in those forms too.
    const targeting = source.shape === 'sideways_phone' && frame?.name === 'rest'
      && ui.handOpen == null && (mode === 'hold' || mode === 'banish');
    if ((!targeting && mode !== 'pick') || ask !== null || ui.handDetail || ui.handFocus || !frame) return;
    // A normal upright pick still owns those rows until the grant. Check
    // the outgoing deal below, including the positions that have fallen.
    if (frame.name === 'choice') {
      if (source.shape !== 'upright_phone' || ui.handOpen != null || frame.parts.slotLit
          || state.run.gateTick < h.inputFrom || h.cards.some(c => c.held || !c.item)) return;
    } else if (frame.by !== null) return;
    else if (frame.name === 'entrance') {
      if (source.shape !== 'upright_phone' || frame.parts.cards.length !== h.cards.length
          || h.cards.some(c => c.held || !c.item)) return;
    } else if (frame.name !== 'rest' || state.run.gateTick < h.inputFrom) return;
  }
  if (ask !== null && (mode !== 'banish' || !Number.isInteger(ask) || !h.cards[ask]?.isNew || !h.cards[ask]?.item)) return;
  let laid: readonly HandCard[] = h.cards;
  if (frame?.name === 'choice') {
    // A moving pick keeps the outgoing deal's slots even as siblings disappear.
    const { before, chosen, parts } = frame;
    if (frame.by !== 'pick' || !before || before.length !== h.cards.length || chosen === null
        || !Number.isInteger(chosen) || !before[chosen] || ui.handDetail || ui.handFocus
        || parts.swap !== null || parts.cards.length !== before.length) return;
    if (parts.slotLit === true) {
      const light = parts.cards[0]?.light;
      if (parts.flight !== null || light === undefined || !(light > 0 && light <= 1) || !parts.cards.every(c =>
        c.light === light && c.rise === 1 && c.fall === 0 && c.pulse === null)) return;
    } else if (parts.slotLit !== false || before.some((card, i) => card !== h.cards[i])
        || !parts.cards.every(c => c.rise === 1)) return;
    laid = before;
  } else if (frame && ((frame.name !== 'entrance' && frame.name !== 'rest') || frame.before || frame.chosen !== null
      || frame.parts.swap !== null || frame.parts.flight != null || frame.parts.slotLit)) return;
  const live = LiveLesson.geometry(ui.lesson, state, ui), family = source.shape;
  if (!live?.window.touch || live.layout.family !== family) return;
  if (frame?.name === 'choice' && !(family === 'sideways_phone' && live.textPct === 150)
      && !(h.handNo > 1 && family === 'upright_phone' && live.textPct === 100)) return;
  // A carried card changes the whole deal's form, including its fresh neighbours.
  // Keep the held rank itself: Held replaces New only on that card's rim.
  const heldPick = h.handNo > 1 && h.cards.some(c => c.held);
  if (!carriesCaptionForm(source, mode, ask, live, heldPick)) return;
  const { width, height } = referenceSize(family);
  fittedNewCaptions(elements, source, state, laid, frame?.name === 'entrance' || frame?.name === 'choice',
    width, height, live.layout);
}

// A paid swap on the first one-open tablet deal changes the offers, not
// the hand. Keep its single plate while the old rows are still drawn.
function outgoingTabletLesson(elements: LayoutElement[], source: BindContext['carried'], state: State,
  ui: RunUiFacts, reroll: ToolWord, laid: readonly HandCard[]): LayoutElement[] {
  const frame = ui.handMoment, open = ui.handOpen;
  if (source?.shape !== 'ipad' || frame?.name !== 'swap' || frame.by !== 'reroll' || reroll !== 'used'
      || frame.before !== laid || frame.chosen !== null || frame.parts.slotLit || frame.parts.flight !== null
      || frame.parts.swap === null || !(frame.parts.swap >= 0) || laysNew(frame.parts)
      || ui.lesson?.device !== 'touch' || ui.handMode !== 'pick' || ui.handFocus || ui.handDetail
      || open == null || !Number.isInteger(open) || !laid[open]) return [];
  const h = firstCaptionHand(state, ui);
  if (!h || h.op !== 2 || h.banishAsk !== null || state.build.banished.length || h.cards.length !== 3
      || laid.length !== h.cards.length || frame.parts.cards.length !== laid.length
      || laid.some(c => c.held || !c.item) || h.cards.some(c => c.held || !c.item)) return [];
  const room = LiveLesson.geometry(ui.lesson, state, ui), { width, height } = referenceSize('ipad');
  if (room?.textPct !== 150 || !room.window.touch || room.window.deviceScale !== 1
      || room.window.width !== width || room.window.height !== height || room.layout.family !== 'ipad'
      || room.layout.scale !== 1 || room.layout.pxPerUnit !== 1
      || room.layout.widthPx !== width || room.layout.heightPx !== height
      || Object.values(room.layout.insetsPx).some(v => v !== 0) || !carriesCaptionForm(source, 'pick', null, room)) return [];
  const prior = ui.handLessonBefore, due = firstHandLesson(state, ui);
  if (prior?.moment !== HAND_MOMENTS.first || prior.keys[0] !== FIRST_CARD || due?.moment !== prior.moment
      || due.keys.length !== prior.keys.length || due.keys.some((key, i) => prior.keys[i] !== key)) return [];

  // Never apply incoming card or relic adjustments to outgoing rows.
  // Ask the carried layout for what it actually draws, not all due keys.
  const drawn: LayoutElement[] = [];
  layFirstHandLesson(drawn, source, state, ui);
  const lines = drawn[0]?.children?.filter(k => !k.hidden && k.text_key);
  if (drawn.length !== 1 || lines?.length !== 1 || lines[0]?.text_key !== FIRST_CARD) return [];
  elements.push(...drawn);
  return drawn;
}

// Keep the ordinary tablet deal consistent through the stagger, a long
// read and lift, and Back from Hold on an attached keyboard. The input
// gate does not own the caption; the detail has already read its rank.
function firstTabletCaption(elements: LayoutElement[], source: NonNullable<BindContext['carried']>,
  state: State, ui: RunUiFacts, ordinaryTablet: boolean | undefined, reroll: ToolWord, laid: readonly HandCard[]): void {
  const h = firstCaptionHand(state, ui), frame = ui.handMoment;
  const mode = ui.handMode, open = ui.handOpen;
  // At one pixel per point the full design is neither a centred resize
  // nor the two-pixel reference below. Inspect only this live touch deal,
  // after the detail has read its rank. Never infer a reroll from op alone.
  if (h && frame && mode === 'pick' && ui.lesson?.device === 'touch' && !ui.handFocus
      && h.banishAsk === null && !state.build.banished.length && h.cards.length === 3
      && !h.cards.some(c => c.held || !c.item) && frame.parts.cards.length === h.cards.length
      && (frame.name === 'choice' || (frame.chosen === null && !frame.parts.slotLit && frame.parts.flight === null))) {
    const room = LiveLesson.geometry(ui.lesson, state, ui);
    const { width, height } = referenceSize('ipad');
    const paid = h.op === 2 && reroll === 'used';
    const opening = h.op === 1 && !ui.handLessonBefore;
    // The 150% opener already fits at rest. A choice carries the prior
    // lesson and rebinds the deal, including the selected card's pane.
    const openingChoice = h.op === 1 && frame.name === 'choice' && room?.textPct === 150;
    if (room?.window.touch && room.window.deviceScale === 1 && room.layout.family === 'ipad'
        && room.window.width === width && room.window.height === height
        && room.layout.scale === 1 && room.layout.pxPerUnit === 1
        && room.layout.widthPx === width && room.layout.heightPx === height
        && Object.values(room.layout.insetsPx).every(v => v === 0)
        && ((room.textPct === 100 && open == null && (opening || paid))
          || (room.textPct === 150 && (paid || openingChoice) && open != null && Number.isInteger(open) && !!laid[open]))
        && carriesCaptionForm(source, mode, null, room)) {
      const { before, parts, by, name, chosen } = frame;
      if (name === 'choice') {
        // A pick holds this deal until the grant. Keep all three
        // positions even when only the pulsing card is still drawn.
        if ((!paid && !openingChoice) || by !== 'pick' || ui.handDetail || state.run.gateTick < h.inputFrom
            || before !== laid || laid.length !== h.cards.length || laid.some((card, i) => card !== h.cards[i])
            || chosen === null || !Number.isInteger(chosen) || !laid[chosen] || (open != null && open !== chosen)
            || parts.swap !== null || parts.cards.some(c => c.rise !== 1)) return;
        if (parts.slotLit && (parts.flight !== null || parts.cards.some(c =>
          c.light !== parts.cards[0]?.light || c.fall !== 0 || c.pulse !== null))) return;
      } else if (name === 'swap') {
        // The first half still shows the outgoing deal selected by laysNew.
        if (!paid || by !== 'reroll' || ui.handDetail || !before || before.length !== h.cards.length
            || before.some(c => c.held || !c.item) || parts.swap === null || !(parts.swap >= 0 && parts.swap < 1)) return;
      } else if (before !== null || by !== null || parts.swap !== null
          || (name !== 'rest' && (ui.handDetail || name !== (paid ? 'settle' : 'entrance')))) return;
      fittedNewCaptions(elements, source, state, laid, name === 'entrance' || name === 'choice', width, height, room.layout, open);
      return;
    }
  }
  if (!h || (!ordinaryTablet && h.op !== 1)
      || h.cards.length !== 3 || h.cards.some(c => c.held || !c.item) || ui.handLessonBefore) return;
  const ask = h.banishAsk;
  if (ask !== null && (mode !== 'banish' || !Number.isInteger(ask) || !h.cards[ask]?.isNew)) return;
  const entering = frame?.name === 'entrance';
  if (entering && mode !== 'pick') return;
  if (ui.lesson?.device !== 'touch' && (ui.lesson?.device !== 'keys' || entering || ui.handDetail)) return;
  if (frame && ((!entering && frame.name !== 'rest') || (entering && (ui.handFocus || ui.handDetail))
      || frame.before !== null || frame.by !== null || frame.chosen !== null || frame.parts.swap !== null
      || frame.parts.flight != null || frame.parts.slotLit || frame.parts.cards.length !== h.cards.length)) return;
  const live = LiveLesson.geometry(ui.lesson, state, ui);
  const { width, height, pxPerPt } = referenceSize('ipad');
  if (!live?.window.touch || live.layout.family !== 'ipad') return;
  // Keep attached keys and the paid redraw confined to the ordinary deal.
  if ((live.textPct !== 100 || mode !== 'pick') && (h.op !== 1 || ui.lesson?.device !== 'touch')) return;
  if (live.textPct === 150 ? open == null || !Number.isInteger(open) || !h.cards[open] : open != null) return;
  if (!carriesCaptionForm(source, mode, ask, live)) return;
  const { window: win, layout } = live;
  const same = (a: Rect, b: Rect) => a.x === b.x && a.y === b.y && a.width === b.width && a.height === b.height;
  if (win.deviceScale === pxPerPt && win.width === width * pxPerPt && win.height === height * pxPerPt) {
    if (layout.scale !== 1 || layout.pxPerUnit !== pxPerPt || !same(blockRect(layout, designBox('ipad')), layout.safe)) return;
  } else {
    // A centred touch deal can have three faces or a fourth open pane.
    // Keep the reference selector independent and reject a retained family
    // on rotation; fittedNewCaptions checks each rim in the real safe box.
    // The question uses the same three faces under its dim layer. Keep
    // the fitted New ribbon instead of restoring a second rank caption.
    const armed = (mode === 'hold' || mode === 'banish') && (ask === null || live.textPct === 100) && frame?.name === 'rest'
      && win.deviceScale === 1 && win.width > win.height && !state.build.banished.length;
    if (!armed && mode !== 'pick') return;
    if (!armed && open == null && (h.op !== 1 || ui.lesson?.device !== 'touch'
        || frame?.name !== 'rest' || (layout.scale === 1 && win.width === width * win.deviceScale
          && win.height === height * win.deviceScale))) return;
    const rule = layoutWindow(win);
    if (rule.family !== 'ipad' || layout.widthPx !== win.width || layout.heightPx !== win.height
        || rule.scale !== layout.scale || rule.pxPerUnit !== layout.pxPerUnit
        || !same(rule.block, layout.block) || !same(rule.safe, layout.safe)) return;
    // The Banish forms centre their row a point above the hand Cancel
    // returns to. Match that row only when the three boxes otherwise agree.
    if (armed && mode === 'banish' && live.textPct === 100 && layout.scale === 1) {
      const normal = loadedLayout(HAND_STANDARD.id, HAND_STANDARD.moment, 'ipad', live.textPct);
      const rows = handCards(elements), seats = normal && handCards(normal.elements);
      if (seats && rows.length === h.cards.length && rows.every((row, i) => {
        const a = row.box, b = seats[i]?.box;
        return a && b && a[X] === b[X] && a[WIDTH] === b[WIDTH] && a[HEIGHT] === b[HEIGHT] && a[Y]! + 1 === b[Y];
      })) rows.forEach((row, i) => { row.box = [...seats[i]!.box!]; });
    }
  }
  fittedNewCaptions(elements, source, state, h.cards, entering, width, height, live.layout, open);
}

// 037:4. Bind the rank normally (including pip placement and any separate
// reading). On the ordinary deal, let a matching, fitted rim tag
// speak for the face. No inference from the sample or a neighbouring card.
function firstComputerCaption(elements: LayoutElement[], source: NonNullable<BindContext['carried']>,
  state: State, ui: RunUiFacts, reroll: ToolWord, laid: readonly HandCard[]): void {
  const h = singleCaptionHand(state, ui), frame = ui.handMoment, mode = ui.handMode;
  if (!h || (h.handNo !== 1 && h.handNo !== 2) || h.cards.length !== 3
      || !(h.op === 1 || (h.op === 2 && reroll === 'used' && mode === 'pick' && source.text_scale === textScales()[0]))
      || ui.handOpen != null || (mode !== 'pick' && frame && frame.name !== 'rest')) return;
  const entering = h.op === 1 && frame?.name === 'entrance' && !ui.handFocus && !ui.handDetail;
  const ask = h.banishAsk;
  if (ask !== null && (mode !== 'banish' || !Number.isInteger(ask) || !h.cards[ask]?.isNew || !h.cards[ask]?.item)) return;
  // Moving pad focus changes the lesson device, not the resting first deal.
  // As in bindOne, an absent moment is rest. Keep transitions and redraws keys-only.
  if (ui.lesson?.device !== 'keys' && (ui.lesson?.device !== 'controller' || h.op !== 1
      || ui.handDetail || (frame && frame.name !== 'rest'))) return;
  // A paid redraw fades one whole deal at a time. Use the very cards bound
  // above, including the outgoing ones; the input gate does not own their ink.
  if (frame && h.op === 2 && (frame.name !== 'rest' || state.run.gateTick < h.inputFrom)) {
    const { before, parts } = frame;
    if (ui.handDetail || frame.chosen !== null || parts.flight !== null || parts.slotLit
        || parts.cards.length !== h.cards.length || h.cards.some(c => c.held)
        || !parts.cards.every(c => c.light === 1 && c.rise === 1 && c.fall === 0 && c.pulse === null)) return;
    if (frame.name === 'swap') {
      if (frame.by !== 'reroll' || before?.length !== h.cards.length || before.some(c => c.held)
          || parts.swap === null || !(parts.swap >= 0 && parts.swap < 1)) return;
    } else if ((frame.name !== 'settle' && frame.name !== 'rest') || frame.by !== null
        || before !== null || parts.swap !== null) return;
  } else if (frame && ((!entering && frame.name !== 'rest') || frame.before || frame.parts.swap !== null || frame.chosen !== null)) return;
  const room = LiveLesson.geometry(ui.lesson, state, ui);
  if (!room || room.window.touch || room.window.deviceScale !== 1 || source.text_scale !== room.textPct / 100) return;
  if (!carriesCaptionForm(source, mode, ask, room)) return;
  const { width, height } = referenceSize('computer'), lay = room.layout;
  // A smaller full block keeps the same design boxes. Check each rim in
  // its actual safe rectangle too. Leave the largest setting to its fitted
  // reading and tool projection, and the question to its own underlay.
  if (lay.scale < 1 && fullComputerBlock(lay)) {
    // A validated Reroll can still be showing the previous three faces.
    // Fit the ribbons on that deal, not the one behind the input lock.
    if (h.op === 2) {
      fittedNewCaptions(elements, source, state, laid, false, width, height, lay);
      return;
    }
    if (source.text_scale === Math.max(...textScales()) || ui.lesson.device !== 'keys'
        || ask !== null || laid !== h.cards || (h.handNo === 2 && mode !== 'pick')
        || ui.handDetail || ui.handLessonBefore || state.run.gateTick < h.inputFrom
        || frame?.name !== 'rest' || frame.by !== null || frame.parts.flight != null || frame.parts.slotLit
        || frame.parts.cards.length !== laid.length || !frame.parts.cards.every(c =>
          c.light === 1 && c.rise === 1 && c.fall === 0 && c.pulse === null)) return;
    fittedNewCaptions(elements, source, state, laid, false, width, height, lay);
    return;
  }
  if (h.handNo !== 1 || lay.family !== 'computer' || lay.scale !== 1 || lay.pxPerUnit !== 1
      || lay.widthPx !== width || lay.heightPx !== height || Object.values(lay.insetsPx).some(v => v !== 0)
      || [lay.block, lay.safe].some(b => b.x !== 0 || b.y !== 0 || b.width !== width || b.height !== height)) return;
  fittedNewCaptions(elements, source, state, laid, entering, width, height);
}

// Only the ordinary presenter knows whether it can lend the pinned rows
// across a rounding gutter or through the rise. Require every visible rim:
// fittedNewCaptions replaces a row only after proving the tag fits.
export function fitOpeningRims(elements: LayoutElement[], source: NonNullable<BindContext['carried']>,
  state: State, cards: readonly HandCard[], layout: WindowLayout, entering = false): boolean {
  const rows = entering ? elements.filter(isCard) : handCards(elements);
  const { width, height } = referenceSize('computer');
  fittedNewCaptions(elements, source, state, cards, entering, width, height, layout);
  return rows.length === cards.length && rows.every(row => (entering && row.hidden) || !elements.includes(row));
}

function fittedNewCaptions(elements: LayoutElement[], source: NonNullable<BindContext['carried']>,
  state: State, laid: readonly HandCard[], entering: boolean, width: number, height: number, layout?: WindowLayout,
  open?: number | null): void {
  // handCards omits unlit siblings. Keep their places during the stagger;
  // handParts has already applied the rise to each row's box and opacity.
  const label = 'run.card.rank_new', cards = entering ? elements.filter(isCard) : handCards(elements);
  // The tablet pane repeats a control, not a face. Check its own ink
  // against the open offer without shifting the three dealt positions.
  const rows = open == null ? cards : cards.filter(row => row.name !== 'card pane');
  if (rows.length !== laid.length || !words(NEW_TAG).trim() || words(NEW_TAG) !== words(label)) return;
  const pane = open == null ? undefined : elements.find(e => isCard(e) && e.name === 'card pane' && e.control === `card:${open}`);
  for (const [i, row] of (pane ? [...rows, pane] : rows).entries()) {
    const card = laid[row === pane && open != null ? open : i], at = elements.indexOf(row), face = boxOf(row);
    if (!((row.opacity ?? 1) > 0)) continue;
    if (!card?.item || !card.isNew || card.held || isLoan(state, card) || (row !== pane && row.name !== 'card ' + card.item)
        || at < 0 || !face || row.hidden || row.pin || row.clip || !row.children) continue;
    const badges = row.children.filter(k => k.text_key === NEW_TAG && !k.hidden);
    const ranks = row.children.filter(k => k.text_key === label && !k.hidden && RANK_WORDS.test(k.name));
    const tag = badges[0], rank = ranks[0], box = boxOf(tag);
    if (badges.length !== 1 || !tag || !box || (tag.part !== 'pill.dark.plain' && tag.part !== RIBBON_PART)
        || tag.text !== undefined || tag.clip || tag.pin || (tag.opacity ?? 1) <= 0
        || ranks.length !== 1 || !rank || rank.text !== undefined || rank.children || rank.icon
        || rank.part || rank.control) continue;
    const [x, y, w, tall] = box, span = wordWidth(tag, source);
    if (!(y < 0 && tall > 0 && face[X] + x >= 0 && face[Y] + y >= 0
        && face[X] + x + w <= width && face[Y] + y + tall <= height
        && span !== null && span > 0 && span + besideWord(tag) <= w)) continue;
    if (source.shape === 'ipad') {
      const ends = tag.part === RIBBON_PART ? ribbonEnds() : 0;
      if (ends === null || span + besideWord(tag) + ends * tall > w + HAIR
          || y + tall <= 0 || x + w <= 0 || x >= face[WIDTH]) continue;
    }
    // A row follows the centred block. Check the actual rim in
    // device pixels, even when the window isn't the reference shape.
    if (layout) {
      const b = blockRect(layout, { x: face[X] + x, y: face[Y] + y, width: w, height: tall }), safe = layout.safe;
      if (!(b.width > 0 && b.height > 0 && b.x >= safe.x && b.y >= safe.y
          && b.x + b.width <= safe.x + safe.width && b.y + b.height <= safe.y + safe.height)) continue;
    }
    elements[at] = { ...row, children: row.children.map(k => k === rank ? { ...k, hidden: true } : k) };
  }
}

/** The list an element lies in: the file's own, or the children of the element that holds it; null where it is in none. */
function listOf(elements: LayoutElement[], el: LayoutElement): LayoutElement[] | null {
  if (elements.includes(el)) return elements;
  for (const other of elements) {
    const found = other.children === undefined ? null : listOf(other.children, el);
    if (found !== null) return found;
  }
  return null;
}
/** A mark: an element that lays nothing and names a depth (src/ui/layouts.ts `depth`); with a box, the depth's place is that box. */
const mark = (depth: string, box?: number[]): LayoutElement => ({ name: depth, depth, ...(box !== undefined ? { box } : {}) });
/** A box of the file's four numbers, and its second: how far down it lies. */
const DOWN = 1;

/**
 * WHERE THE MOMENT'S PAINT LIES IN THE HAND (kit/addenda/037, rule 11; kit/addenda/044, rule 5: "the ring over
 * the field ..., the rays and the sparks behind the words, the sweep on the words, the halo behind the newest
 * pip"). The paint is the effects painter's and is drawn by the app (src/app/level-up-show.ts); this names
 * its depths on the hand as laid (`HAND_DEPTHS`), and the composer tells each one's place (compose.ts `Depth`):
 *  - the ring: straight over the hand's dim layer, under everything the hand lays over the field;
 *  - behind the words and over them: before and after the words LEVEL UP, in the words' own list;
 *  - the words themselves, their box at rest and their box where the fall begins (`handWordsDrop`, the
 *    second screens helper's measure: the drop is his, not worked out here);
 *  - behind the newest pip: after the cards, with each card's newest pip (the last one filled) laid over it.
 * A mark lays nothing; a hand with no words, no dim layer or no filled pip has no mark for it. No rule is
 * worked out here: a name is laid on an element the file has, or beside one.
 */
export function layPaint(elements: LayoutElement[], travel?: HandTravel, pipsOf = (card: LayoutElement) => cardParts(card).pips): void {
  const dim = elements.findIndex((el) => el.dim === PLAY_DIM);
  if (dim >= 0) elements.splice(dim + 1, 0, mark(HAND_DEPTHS.ring));
  const heading = handHeading(elements)[0];
  const list = heading === undefined ? null : listOf(elements, heading);
  if (heading !== undefined && list !== null) {
    const rest = heading.box;
    // The drop is measured on the hand as laid, before a mark stands in it.
    const drop = travel?.drop ?? handWordsDrop(elements, heading, capsOf);
    heading.depth = HAND_DEPTHS.words;
    const at = list.indexOf(heading);
    list.splice(at + 1, 0, mark(HAND_DEPTHS.overWords));
    list.splice(at, 0, ...(rest === undefined ? [] : [mark(HAND_DEPTHS.rest, [...rest]), mark(HAND_DEPTHS.strike, rest.map((n, i) => (i === DOWN ? n - drop : n)))]), mark(HAND_DEPTHS.behindWords, travel?.peak));
  }
  layPipPaint(elements, pipsOf);
}

// A fitted touch rest is rebuilt after the rise. Its departure carries
// these same rows. Only those rows opt into following the ink's opacity.
export const SIDEWAYS_PIP_INK = 'level up paint: sideways pip ink';
export function laySidewaysPips(elements: LayoutElement[]): void {
  layPipPaint(elements, row => row.children!.filter(e => e.part === 'pips'), true);
}

function layPipPaint(elements: LayoutElement[], pipsOf: (card: LayoutElement) => LayoutElement[], followInk = false): void {
  const cards = handCards(elements);
  // PICK K3 (kit/addenda/037-level-up-is-a-moment.md l.70, "Five rank pips, the newest one pulsing", and
  // kit/addenda/044-the-level-up-paint-keeps-time.md l.16, "the newest pip": neither says of which card, nor
  // which pip is the newest): THE NEWEST PIP IS THE LAST FILLED PIP OF EACH CARD SHOWN, as the file's states
  // stand (src/ui/bind.ts `setPips`); a card with no filled pip has none. To undo: this one filter.
  const newest = cards.flatMap((card) => {
    const pip = pipsOf(card).filter((p) => p.hidden !== true && p.state?.includes(FILLED) === true).pop();
    return pip === undefined ? [] : [pip];
  });
  const last = cards[cards.length - 1];
  const held = last === undefined ? null : listOf(elements, last);
  if (newest.length === 0 || last === undefined || held === null) return;
  for (const pip of newest) { pip.depth = HAND_DEPTHS.pip; pip.at_depth = HAND_DEPTHS.behindPip; }
  held.splice(held.indexOf(last) + 1, 0, mark(HAND_DEPTHS.behindPip), ...(followInk ? [mark(SIDEWAYS_PIP_INK)] : []));
}
/** The word of a filled pip's state in the hand's files (src/ui/bind.ts `setPips`). */
const FILLED = 'filled';

/** The devices whose caps a button of the prompt holds, as the build's files name them: `<button> cap keys`, `<button> cap pad` (pipeline/compose/moments/banish_confirm.py). */
const CAP_DEVICES = ['keys', 'pad'] as const;
const capName = (button: LayoutElement, by: (typeof CAP_DEVICES)[number]): string => `${button.name} cap ${by}`;
/** The button Back acts as, by its words' key (game-plan/SCREENS-run.md l.1051: "Back (`Escape`, controller `B`, Android Back ...) activates `Cancel`"). */
const BACK_BUTTON = 'run.card.cancel';
/**
 * THE CAPS OF THE PROMPT'S TWO BUTTONS (the lead's order of Dec 7, 2026, 9:45 PM MT: "the Banish panels caps
 * binder over the landed pieces, as ruled before (Esc on CANCEL and Enter on BANISH with keys; with a
 * controller the buttons the game binds for Back and for confirm)"; his ruling of Dec 6, 10:23 PM MT: "CANCEL
 * the cap of Back always, BANISH the cap of the confirm key only in focus"; "by the finger no cap is drawn").
 * The pieces are the second screens helper's, laid in the build's files of the prompt (his rev 85adbeb7): each
 * button holds a cap of the keyboard and a cap of the controller, of which this shows one or none and works out
 * nothing else: by the fact the app says (`RunFacts.promptCaps`), the cap of the device that leads on Back's
 * button, and on any other button only while the ring stands on it. A button on which no cap stands gives up
 * the room its file kept for one (`pad`), and its word stands in the middle of the whole plate, as the
 * composer lays a button whose sample shows none; beside a cap shown, the word's room ends at the cap by the
 * composing's own rule (src/ui/strip-words.ts `capRooms`), with the file's room or without. A file that holds
 * no caps (the two phones) is left as it is.
 * PICK (game-plan/GAME-PLAN-settings.md l.309: "controller `A` Confirm and `B` Back stay fixed in menus"; l.303,
 * the keys that can be remapped, name neither Back nor the confirm): the letters on the caps are the file's
 * own (Esc, Enter, B, A), and none is set here. The app tells no make of controller apart (the Remap view
 * shows one set of caps): a controller's caps are the file's A and B whatever is attached.
 */
function bindCaps(panel: LayoutElement[], caps: RunUiFacts['promptCaps']): void {
  for (const button of each(panel)) {
    const held = (button.children ?? []).filter((kid) => CAP_DEVICES.some((by) => kid.name === capName(button, by)));
    if (held.length === 0) continue;
    const led = caps === null || caps === undefined || (button.text_key !== BACK_BUTTON && button.text_key !== caps.on) ? null : capName(button, caps.by);
    for (const cap of held) { if (cap.name === led) delete cap.hidden; else cap.hidden = true; }
    if (!held.some((cap) => cap.name === led)) delete button.pad;
  }
}

/** The beginning of the key of words of a tool's button on the hand; what follows it is the tool's row in the keyboard's list (src/app/inputs/keyboard.ts `ROW`). */
const TOOL_KEY = 'run.card.tool_';
/**
 * THE KEY CAP OF A TOOL OF THE HAND READS THE KEY SET FOR ITS ROW (row O3081, floor reader 5's find, floor
 * reader 3's test tests/app/hand-cap-bound-key.test.ts; game-plan/GAME-PLAN-settings.md l.303, the actions of
 * the keyboard that can be set anew, Reroll, Banish, Hold and Skip among them; l.308: "Every on-screen prompt,
 * tooltip and teaching caption updates immediately to show the bound key."). The hand's file of the computer
 * bears on each tool's button a cap named `<button> cap <letter>`, the letter the row's own key; the files of
 * the other shapes bear none and are left as they are. By the fact the app says (`RunFacts.toolKeys`), the
 * cap's word is the key of the row its button plays. Where the fact is absent, or names no such row, the
 * file's letter stands: a bind with no app behind it is as it was.
 * PICK (a) (the plan gives a row two slots and the file gives a button one cap): the cap reads the first slot
 * that holds a key. UNDO: take another of `slots` for `shown`.
 * PICK (b) (a row neither of whose slots holds a key): the cap is hidden and the button gives up the room
 * its file kept for it (`pad`), as `bindCaps` does for a button on which no cap stands. UNDO: drop the
 * `else` and the file's letter stands again.
 * The round row gives a longer word a wide cap after the binding is known.
 */
function bindToolKeys(elements: LayoutElement[], keys: RunUiFacts['toolKeys']): void {
  if (keys === undefined) return;
  for (const button of each(elements)) {
    // The row: the tail of the key of words the button bears, itself or on a piece of its own (Skip's word).
    // Cancel still plays the tool's row, not a separate "cancel" binding.
    const row = button.kind === 'tool' && button.text_key === 'run.card.tool_cancel'
      ? button.name.slice('tool '.length)
      : [button, ...kids(button)].map((el) => (el.text_key?.startsWith(TOOL_KEY) === true ? el.text_key.slice(TOOL_KEY.length) : null)).find((tail) => tail !== null && keys[tail] !== undefined);
    const slots = row === undefined || row === null ? undefined : keys[row];
    if (slots === undefined) continue;
    const shown = slots.find((key) => key !== null) ?? null;
    for (const cap of (button.children ?? []).filter((kid) => kid.name.startsWith(`${button.name} cap `))) {
      if (shown !== null) cap.text = shown; else { cap.hidden = true; delete button.pad; }
    }
  }
}

const TOOL_ICONS = {
  reroll: { dark: 'icon.tool.reroll', light: 'icon.tool.reroll.light' },
  hold: { dark: 'icon.tool.hold', light: 'icon.tool.hold.light' },
  banish: { dark: 'icon.tool.banish', light: 'icon.tool.banish.light' },
  skip: { dark: 'icon.tool.skip', light: 'icon.tool.skip.light' },
};

export type ToolCharges = Readonly<Pick<State['charges'], 'reroll' | 'hold' | 'banish'>>;

/** Dress only the three counts on the ahead copy; no Skip payout is known yet. */
export function dressRoundToolCountsAhead(file: BindContext['file'], charges: ToolCharges): void {
  roundTools(file.elements, file, charges, true);
}

/**
 * 037:5. The carried control owns its action, state and fade. Its hit box includes the cap and
 * the top of the badge; the round face has its own square. Read the tool by name even on the
 * Cancel step, and keep the Skip payout already bound from this hand's cost.
 */
function roundTools(elements: LayoutElement[], file: BindContext['file'], charges: ToolCharges, ahead = false): void {
  // 057:4: the old sideways rail is not a place to ship the new row.
  if (file.shape === 'sideways_phone') return;
  const t = handInputs.tools;
  const row = t.rows[file.shape];
  const tools = t.order.flatMap((id) => {
    const el = elements.find((item) => item.kind === 'tool' && item.name === `tool ${id}`);
    if (!el?.box || !Object.hasOwn(TOOL_ICONS, id)) return [];
    const cap = kids(el).find((kid) => kid.name.startsWith(`${el.name} cap `));
    return [{ el, id: id as keyof typeof TOOL_ICONS, cap }];
  });
  if (!tools.length) return;
  const unit = unitsPerPt(file.shape);
  const d = row.tool_pt * unit, r = d / HALVES, step = d + row.tool_gap_pt * unit;
  const badge = t.count_pt * unit, rise = t.count_rise_pt * unit;
  const overlap = t.cap_overlap_pt * unit, drop = t.cap_drop_pt * unit;
  const capped = tools.some(({ cap }) => cap !== undefined && !cap.hidden);
  const tall = rise + d + (capped ? drop : 0);
  const { width, height } = referenceSize(file.shape);
  // 038:3: measure to the cap's foot where present, otherwise to the rim. The upright
  // reference uses the HUD's top. Do not push into a carried card or its lesson to make
  // the old title's much larger inset fit: its replacement and equal gaps need the full layout.
  const heading = handHeading(elements)[0];
  const caps = heading?.size === undefined ? null : capsOf(sizeAt(heading, file), styles.styles.title.weight);
  const first = Math.min(...tools.map(({ el }) => el.box![Y]!));
  const margin = file.shape === 'upright_phone' ? designBox(file.shape).y
    : heading?.box && caps !== null ? heading.box[Y]! + (heading.box[HEIGHT]! - caps) / HALVES : height - first - tall;
  const top = Math.max(first, height - margin - tall);
  const left = (width - d - step * (tools.length - 1)) / HALVES;
  const figure = { size: t.figure_pt * unit, scales: false };
  // The count's centre lies on the upper right rim. Clear the whole badge (including
  // Skip's wide one) and the cap with the same icon placement for all four tools.
  const across = Math.sqrt(r ** 2 - (r + rise - badge / HALVES) ** 2);
  const side = d * t.icon_share;
  const iconTop = (badge + rise + d - overlap - side) / HALVES;
  const count = (el: LayoutElement, id: keyof ToolCharges): LayoutElement => ({
    name: `${el.name} count`, box: [r + across - badge / HALVES, 0, badge, badge],
    part: 'badge.count', style: 'number', text: String(charges[id]), ...figure,
  });
  tools.forEach(({ el, id, cap }, i) => {
    if (ahead) {
      if (id !== 'skip') {
        delete el.size;
        el.children = [...kids(el), count(el, id)];
      }
      return;
    }
    const lit = el.state === 'selected' || el.state === 'armed';
    const iron = id === 'skip' || el.off === true || el.state === 'disabled';
    const part = iron ? 'button.round.iron' : lit ? 'button.round.lit' : 'button.round.gold';
    const icon = iron ? TOOL_ICONS[id].light : TOOL_ICONS[id].dark;
    const rim: LayoutElement = { name: `${el.name} rim`, box: [0, rise, d, d], part };
    // The composer already dims every child of a control switched off by the binder.
    if (!el.off && el.state === 'disabled') rim.state = el.state;
    const pieces: LayoutElement[] = [rim, { name: `${el.name} icon`, box: [r - side / HALVES, iconTop, side, side], icon, icon_h: side }];
    if (id === 'skip') {
      const payout = kids(el).find((kid) => kid.text_key === 'run.card.tool_skip_xp')!;
      el.text_key = 'run.card.tool_skip';
      pieces.push({ ...payout, ...figure, box: [r - step / HALVES, 0, step, badge], part: 'badge.count.wide' });
    } else {
      // The numeral and its backing form one label. Keep the disabled ink,
      // but do not halve the badge against the field along with the rim and icon.
      const label = count(el, id);
      if (el.off === true) label.as_label = true;
      pieces.push(label);
    }
    if (cap) {
      const h = overlap + drop;
      const long = (cap.text?.length ?? 0) > 1;
      const w = long ? Math.min(step, (wordWidth({ ...cap, ...figure }, file) ?? d) + overlap * HALVES) : h;
      pieces.push({ ...cap, ...figure, part: long ? 'key.wide' : 'key.square', box: [r - w / HALVES, rise + d - overlap, w, h] });
    }
    el.box = [left + i * step, top, d, tall];
    el.children = pieces;
    delete el.part;
    delete el.icon;
    delete el.icon_h;
    delete el.pad;
    delete el.size;
  });
}

// The no-save core omits look. A fresh profile supplies a plain, empty data
// record instead. Inspect the shape only: no cosmetic or accessor is read.
export function clerestoryLook(ui: { readonly look?: unknown }): boolean {
  try {
    const slot = Object.getOwnPropertyDescriptor(ui, 'look');
    if (!slot) return !('look' in ui);
    if (!Object.hasOwn(slot, 'value') || !slot.enumerable) return false;
    const look: unknown = slot.value;
    return look === undefined || (look !== null && typeof look === 'object' && !Array.isArray(look)
      && Object.getPrototypeOf(look) === Object.prototype && Reflect.ownKeys(look).length === 0);
  } catch {
    return false;
  }
}

// Share the existing clerestory offer boundary with its carried tools. This
// only qualifies their placement; which picture can stand belongs to the route.
export function clerestoryCards(cards: readonly HandCard[]): boolean {
  const items = ['censer', 'iron_bulwark', 'longbow'];
  return cards.length === items.length && cards.every((card, i) => card.item === items[i]
    && card.kind === 'weapon' && card.isNew && !card.held && card.rank === 1);
}

/** Accept only the reference or the same native phone with no reported insets.
 * Compare the whole result of the window rule, including its two distinct origins. */
export function uprightCarrier(win: WindowSpec, lay: WindowLayout) {
  const family = 'upright_phone', ref = referenceSize(family);
  if (!win.touch || win.deviceScale !== ref.pxPerPt || win.width !== ref.width * ref.pxPerPt
      || win.height !== ref.height * ref.pxPerPt || lay.family !== family || lay.scale !== 1
      || lay.pxPerUnit !== ref.pxPerPt || lay.widthPx !== win.width || lay.heightPx !== win.height) return null;
  const edges = ['top', 'right', 'bottom', 'left'] as const;
  const inset = referenceInsets(family);
  const zero = win.name === null && edges.every(side => win.insets[side] === 0);
  if (!zero && !edges.every(side => win.insets[side] === inset[side])) return null;
  const rule = layoutWindow(win);
  const equal = (a: Rect, b: Rect) => a.x === b.x && a.y === b.y && a.width === b.width && a.height === b.height;
  if (rule.family !== family || rule.scale !== lay.scale || rule.pxPerUnit !== lay.pxPerUnit
      || !equal(rule.block, lay.block) || !equal(rule.safe, lay.safe)
      || !edges.every(side => rule.insetsPx[side] === lay.insetsPx[side])) return null;
  return zero ? 'zero' : 'reference';
}

// 038:3,5. The XP span is pinned to the safe box, not the block. Move the
// complete row once on each fresh binding, before animation and tool detail.
// A held read and a fallback use this same placement, never a fitted-page
// correction. No change to the reference row, ahead counts or prompt.
function anchorRoundTools(elements: LayoutElement[], source: BindContext['carried'], state: State, ui: RunUiFacts) {
  const hand = state.run.overlay, family = 'upright_phone';
  if (hand?.kind !== 'hand' || hand.level !== 3 || state.xp.handsShown !== hand.handNo
      || !source || source.screen_id !== HAND_STANDARD.id || source.shape !== family
      || source.text_scale !== textScales()[0] || !ui.handMoment || ui.handOpen !== null
      || ui.handChain?.from !== 1 || ui.handChain.to !== 1 || state.xp.handQueue.length
      || state.run.end || state.run.pause || state.run.frozen || hand.banishAsk !== null
      || ui.controllerLost || ui.handMode !== 'pick' || ui.lesson?.device !== 'touch'
      || !ui.lessonsSeen?.includes(FIRST_CARD) || ui.lessonsSeen.includes(CARD_TOOLS)
      || !clerestoryLook(ui) || !clerestoryCards(hand.cards)) return;
  const room = LiveLesson.geometry(ui.lesson, state);
  if (!room || room.textPct !== 100 || uprightCarrier(room.window, room.layout) !== 'zero'
      || loadedLayout(HAND_STANDARD.id, HAND_STANDARD.moment, family, room.textPct) !== source
      || firstHandLesson(state, ui)?.moment !== HAND_MOMENTS.second) return;
  const lay = room.layout, k = lay.pxPerUnit;
  const xp = elements.find(e => e.part === 'bar.xp.track' && !e.hidden && e.pin === 'span_top');
  const tools = elements.filter(e => e.kind === 'tool' && !e.hidden);
  if (!xp?.box || tools.length !== handInputs.tools.order.length
      || !tools.every((e, i) => e.name === 'tool ' + handInputs.tools.order[i] && e.box && !e.pin
        && e.children?.some(p => p.part?.startsWith('button.round.')))) return;
  const [x, y, width, height] = xp.box;
  const top = pinnedRect(lay, { x, y, width, height }, 'span_top').y;
  const margin = Math.max(top, lay.insetsPx.bottom + handInputs.rule.inset_plus_pt * k);
  const bottom = Math.max(...tools.map(endOf));
  if (top !== lay.safe.y || Math.abs(referenceSize(family).height - bottom - y) > handInputs.rule.within_pt) return;
  const foot = blockRect(lay, { x, y: bottom, width, height: 0 }).y;
  const shift = (lay.heightPx - margin - foot) / k;
  if (shift > 0) for (const tool of tools) tool.box![Y] += shift;
}

/** The layer a file of the Banish prompt lays between its hand and its panel, by its word in a layout file (src/data/ui/styles.json `dim_layer_panel`). */
const PANEL_DIM = 'panel';
/**
 * THE BANISH PROMPT STANDS OVER THE HAND THE PLAYER HOLDS (the lead's row of Dec 6, 2026, 6:48 PM MT, reader
 * 6's table 26, RULED A FAULT: "with the BANISH? panel up the hand behind it is the sample of the file, not
 * the hand of the player ...; the panel stands over the hand the player holds"). A file of the prompt lays a
 * hand, then the prompt's own layer and its panel over it: all that is laid under that layer is bound as the
 * hand's own binder binds it (`bindHand`: the cards dealt, the tools, the build, the frame of the moment),
 * and the panel says the item asked for, by its name and by its picture. Before, the first card of the file
 * was made the card asked for and the rest stayed the file's sample.
 */
function bindBanish(elements: LayoutElement[], ctx: BindContext & { state: NonNullable<BindContext['state']> }): void {
  const { state } = ctx;
  const overlay = state.run.overlay;
  const c = overlay === null || overlay.kind !== 'hand' || overlay.banishAsk === null ? undefined : overlay.cards[overlay.banishAsk];
  const under = elements.map((el) => el.dim).lastIndexOf(PANEL_DIM);
  if (c === undefined || under < 0) { bindHud(elements, state); return; }
  const hand = elements.slice(0, under);
  bindHand(hand, ctx);
  elements.splice(0, under, ...hand);
  const name = c.item === null ? '' : nameOf(c.item);
  for (const key of ['run.card.banish_title', 'run.card.banish_carried', 'run.card.banish_new']) setVars(elements, key, { item: name, name, weapon: name });
  // The panel's own picture is the item's (src/ui/item-art.ts `showItem`; the rules ask for no fallback, exact-rules C4).
  if (c.item !== null) for (const el of each(elements.slice(hand.length))) showItem(el, c.item);
  bindCaps(elements.slice(hand.length), (ctx.ui as RunUiFacts).promptCaps);
}
/**
 * The hand bound as `bind` binds it, and what the fitting of each card shown came to, in the cards' order. `tell`
 * is what a pick tells (the rules' door, unless a test hands another to lay a line the build on hand does not
 * give). A door for the tests and the measures; the page binds by `bind`.
 */
export function handFits(elements: LayoutElement[], ctx: BindContext, tell: (state: State, card: HandCard) => CardTold = cardTold): CardFit[] {
  const seen: CardFit[] = [];
  if (ctx.state !== null) bindHand(elements, { ...ctx, state: ctx.state }, tell, seen);
  return seen;
}
/** The dim layer over live play, by its word in a layout file (src/data/ui/styles.json `dim_layer_play`). */
const PLAY_DIM = 'play';
/**
 * THE FIELD'S LIGHT UNDER THE HAND (kit/addenda/037 rule 11, "the field dims to 40%"; the ruling mailed by the
 * cards and chests builder, Dec 6, 2026, 10:22 AM MT: "UNDER LEVEL UP THE FIELD KEEPS level_up_field_light ...
 * OF ITS LIGHT ... styles.json dim_layer_play ... STAYS for every other overlay"). The hand's dim layer is told
 * the light of this picture: the moment's own share where the app counts one (`RunFacts.handMoment`, its
 * `parts.field`: whole on the hand's first step, coming down through the entrance, returning in the choice),
 * and the setting itself where none is counted (a driven page, a still, a tool), so that the hand at rest is
 * one picture on every page. No rule is worked out here: a share is laid, or a setting read by its name.
 * The Banish prompt stands over the same hand and keeps the hand's layer as it is under the prompt's own.
 */
function dimHand(elements: LayoutElement[], ui: BindContext['ui']): void {
  const light = (ui as RunUiFacts).handMoment?.parts.field ?? settingNumber('level_up_field_light');
  for (const el of elements) if (el.dim === PLAY_DIM) el.light = light;
}
/**
 * THE RULE UNDER THE PANEL'S HEAD IS THE KIT'S POINTED RULE (the look sample's line level_up.134,
 * research/round7/compose/STAND-INS.md: "The divider under the head | Upright phone, every moment | The library's
 * rule with a diamond"; the piece as the screens and app builder named it, Dec 9, 2026, 3:11 PM MT: "that rule is
 * laid by the kit's pointed rule: `divider.arm`, `divider.star`, the arm mirrored"). A WORKING PICTURE: the kit's
 * two rows are not approved. The helper is the second screens helper's (src/ui/pointed-rule.ts), told the whole
 * tree once after it is laid, as his binders tell it (the lead's ruling of Dec 9, 3:17 PM MT): it finds a
 * stand-in by its shape (two hairlines by code and a diamond of `pips`), lays the kit's three parts in the
 * rule's own box and moves no box; a rule laid already is left. With a state and with none: the rule is no
 * content of a ride. In the files of the hand that shape is "panel head rule" of the upright phone alone
 * (tests/ui/level-up-head-rule.test.ts holds it and that every other family's files stay as they are); in a file
 * of the Banish prompt it is that rule of the hand under the prompt, and the prompt's own rules under `BANISH?`
 * with it (the list's line banish_confirm 78), by the same call.
 */
/**
 * THE CARD FRAME THE SAVE WEARS, NAMED ON THE HAND'S CARDS (row O3262; game-plan/GAME-PLAN-exact-rules.md l.29,
 * B5: "Use the equipped cosmetic Card Frame even in a mixed hand"; game-plan/SCREENS-run.md l.81: "the card
 * border is the player's equipped Card Frame cosmetic and never carries gameplay meaning (`LR8`). All cards
 * wear the same frame style"). THE NAME AND NO PICTURE (the keeper's lot of Dec 12, 2026, 6:07 AM MT: "build
 * ONLY the carry of the equipped frame's name to the hand's cards, no picture"): every element of the hand
 * that is drawn by the part its cards are drawn by is told the frame's data id (`LayoutElement.wears`), and
 * the part, its state and its picture stay as they were. The frame every save owns from its start names
 * nothing: its cards are the file's own. No look told (a test's core without a save, a still's page): nothing.
 * PICK: the Card Frames' tab is found by its things' ids, as the Stable finds the cloths' (./stable `CLOTH_TAB`).
 * To undo: the call in `bind`.
 */
const FRAME_TAB = ITEMS.find((i) => i.id.startsWith('card_frame'))?.tab;
function wearFrame(elements: LayoutElement[], look: RunUiFacts['look']): void {
  const worn = itemOf(look?.[kindOf(FRAME_TAB ?? '') ?? ''] ?? '');
  const part = [...each(elements)].find(isCard)?.part;
  if (worn === undefined || worn.tab !== FRAME_TAB || worn.lock.kind === 'start' || part === undefined) return;
  for (const el of each(elements)) if (el.part === part) el.wears = worn.id;
}

export const bind: Binder = (elements, ctx) => {
  const { state } = ctx;
  dimHand(elements, ctx.ui);
  if (state !== null) { if (ctx.screen === 'banish_confirm') bindBanish(elements, { ...ctx, state }); else bindHand(elements, { ...ctx, state }); }
  layPointedRules(elements);
  wearFrame(elements, (ctx.ui as RunUiFacts).look);
};
