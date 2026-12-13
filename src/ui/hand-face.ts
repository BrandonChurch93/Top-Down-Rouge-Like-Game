// THE FACE OF A LAID CARD OF THE LEVEL UP HAND, SAID BY THE PLAYER'S OWN HAND (the lead's sa145 to sa150 of Dec 12
// and 13, 2026: the hand is laid by a script, src/ui/lay-hand.mjs, into src/ui/laid/level_up/; kit/addenda/
// 037-level-up-is-a-moment.md l.65 to l.75, the plan's points 2 and 3, and rule 3, l.129).
//
// A card the script lays is told by its parts' names (`<own> kind word`, `<own> well`, `<own> art`, `<own> evo N`,
// `<own> name`, `<own> rank`, `<own> line`, `badge <word>`). A file as laid says the sample's hand; here each
// part is made to say the card of the hand the rules hold: its kind in one word, its picture and its partners'
// small pictures, its name, its rank in pips, ONE line, and the tags on its top edge. The tools' counts, what
// Skip gives and the pill under LEVEL UP are said here too.
//
// Every length is the file's own box or a figure of the script's inputs (src/ui/lay-hand.inputs.json); no form
// is drawn here that the script has not laid: a part the card lacks is a copy of the same part of another card
// of the same file, and where the file holds none it is not laid.
import inputs from './lay-hand.inputs.json';
import type { HandCard } from '../sim/contract/index';
import { kids, setPips } from './bind';
import { bodyLines, partnerItems } from './card-lines';
import { showItem, supplyOf } from './item-art';
import type { LayoutElement, LayoutFile } from './layouts';
import { wordWidth } from './own-words';
import { words } from './words';

const X = 0;
const Y = 1;
const WIDTH = 2;
const HEIGHT = 3;
const HALVES = 2;
/** The grain the script lays a box to: a tenth of a point (src/ui/lay-hand.mjs `r1`). */
const TENTHS = 10;
export const grain = (n: number): number => Math.round(n * TENTHS) / TENTHS;

const KIND = / kind word$/;
const WELL = / well$/;
const ART = / art$/;
const EVO = / evo \d+$/;
const NAME = / name$/;
const RANK = / rank$/;
const LINE = / line$/;
const TAG = /^badge /;
/** How the script names a tag: by its word (`badge Mutation`). */
const tagName = (key: string): string => `badge ${words(key)}`;
/** The state of the frame of a card the player holds, as the script's file of a held card lays it. */
const HELD = 'held';
/** The pill under LEVEL UP, the words over it and the level it says, by the script's names. */
const PILL = 'head pill';
const HEAD_WORD = 'head word';
const LEVEL_KEY = 'run.hud.level';
/** A line after a relic's first: its lines begin with its description (src/ui/card-lines.ts `bodyLines`). */
const AFTER_FIRST = 1;

const picks = inputs.picks;
type Kind = HandCard['kind'];
const isFallback = (kind: Kind): kind is 'heal' | 'gold' => kind === 'heal' || kind === 'gold';
const partOf = (card: LayoutElement, tail: RegExp): LayoutElement | undefined => kids(card).find((k) => tail.test(k.name));
const sum = (list: readonly number[]): number => list.reduce((a, b) => a + b, 0);

/** A card the script has laid: it holds the one line and the kind's word by the script's names. */
export const isFace = (card: LayoutElement): boolean => partOf(card, LINE) !== undefined && partOf(card, KIND) !== undefined;

/** What the laid cards of a file lend one another: the tags, a row of pips and a partner's small picture, as the script laid them. */
export interface FaceParts { tags: LayoutElement[]; rank: LayoutElement | null; evo: LayoutElement | null }

/** The parts the laid cards of a file hold, copied before a card is bound; null where the file holds no laid card. */
export function faceParts(cards: readonly LayoutElement[]): FaceParts | null {
  const faces = cards.filter(isFace);
  if (faces.length === 0) return null;
  const all = faces.flatMap(kids);
  return {
    tags: structuredClone(all.filter((k) => TAG.test(k.name))),
    rank: structuredClone(all.find((k) => RANK.test(k.name)) ?? null),
    evo: structuredClone(all.find((k) => EVO.test(k.name)) ?? null),
  };
}

/**
 * THE PARTS OVER THE LINE, STACKED AS THE SCRIPT STACKS THEM (src/ui/lay-hand.mjs, "THE CARDS in one row"): the
 * kind's word, the well, the name and, on an item's card, the row of pips, with one same step over each and
 * under the last, between the tags' rise and the line. The script lays a fallback, which has no rank, with four
 * steps and an item with five; a card bound to the other form than its file's sample is stacked anew here, by
 * the script's own sum. The line's top is the file's; the rise and the heights of the kind's word and of a pip
 * are the inputs' (the kind's word at the file's Text size); the well and the name keep the heights laid.
 * PICK (no line of 037 or 038 names a card whose form is not its sample's; the script's sum is the one rule
 * there is): the sum is said again here, to the script's grain. To undo: the call in `bindFace`, and the card
 * keeps the places of its file's sample.
 */
function layStack(card: LayoutElement, file: Pick<LayoutFile, 'text_scale'>, ranked: boolean): void {
  const [kind, well, name, rank, line] = [KIND, WELL, NAME, RANK, LINE].map((tail) => partOf(card, tail));
  if (kind?.box === undefined || well?.box === undefined || name?.box === undefined || line?.box === undefined) return;
  const rise = picks.tag_rise_pt * file.text_scale;
  const kindH = picks.kind_pt * file.text_scale;
  const [wellH, nameH] = [well.box[HEIGHT]!, name.box[HEIGHT]!];
  const rows = [kindH, wellH, nameH, ...(ranked ? [picks.pip_pt] : [])];
  const step = (line.box[Y]! - rise - sum(rows)) / (rows.length + 1);
  const toY = (el: LayoutElement, y: number): void => { el.box = el.box!.map((v, i) => (i === Y ? grain(y) : v)); };
  const kindY = rise + step;
  const wellY = kindY + kindH + step;
  // The picture in the well and the partners' pictures beside it keep their places by the well.
  const by = wellY - well.box[Y]!;
  for (const el of kids(card)) if ((ART.test(el.name) || EVO.test(el.name)) && el.box !== undefined) toY(el, el.box[Y]! + by);
  toY(kind, kindY);
  toY(well, wellY);
  // From the line up, so the name and the pips stand by the line as the script's do.
  const rankY = line.box[Y]! - step - picks.pip_pt;
  if (ranked && rank?.box !== undefined) toY(rank, rankY);
  toY(name, (ranked ? rankY : line.box[Y]!) - step - nameH);
}

/** The room an icon takes beside a tag's word. */
const iconRoom = (el: LayoutElement): number => (el.icon === undefined ? 0 : (el.icon_h ?? 0) + (el.gap ?? 0));

/**
 * A tag saying `key`: the file's own tag of that word where a card of it wears one, as wide as the script laid
 * it; else a copy of a tag of the file with no icon, its word changed and its width the word's own and the room
 * that tag keeps beside its word (the faces' widths, src/ui/own-words.ts `wordWidth`; where they have not come,
 * by the letters and the inputs' padding). Null where the file lays no tag at all.
 * PICK (037 l.66 names the tags and no width of one; the script lays only its sample's): a word the file lays
 * on no tag takes its own width and the room a tag of the file keeps beside its word, and wears no icon the
 * file does not lay on that word. To undo: `same` alone, and a card wears only the tags its file lays.
 */
function tagOf(key: string, file: Pick<LayoutFile, 'shape' | 'text_scale'>, from: FaceParts): LayoutElement | null {
  const same = from.tags.find((tag) => tag.text_key === key);
  if (same !== undefined) return structuredClone(same);
  const base = from.tags.find((tag) => tag.icon === undefined) ?? from.tags[0];
  if (base?.box === undefined) return null;
  const made = structuredClone(base);
  delete made.icon;
  delete made.icon_h;
  delete made.gap;
  delete made.text;
  delete made.vars;
  made.text_key = key;
  made.name = tagName(key);
  const plain = base.box[WIDTH]! - iconRoom(base);
  const [was, now] = [wordWidth({ ...base, icon: undefined }, file), wordWidth(made, file)];
  const pad = HALVES * picks.tag_pad_pt * file.text_scale;
  const letters = base.text_key === undefined ? 0 : words(base.text_key, base.vars).length;
  const takes = was !== null && now !== null ? now + plain - was : letters === 0 ? plain : (plain - pad) * words(key).length / letters + pad;
  made.box = base.box.map((v, i) => (i === WIDTH ? grain(takes) : v));
  return made;
}

/** The tags of a card in one row on its top edge, the row's middle on the card's, the inputs' gap between two. */
function layTags(card: LayoutElement, keys: readonly string[], file: Pick<LayoutFile, 'shape' | 'text_scale'>, from: FaceParts): void {
  card.children = kids(card).filter((k) => !TAG.test(k.name));
  const tags = keys.map((key) => tagOf(key, file, from)).filter((tag): tag is LayoutElement => tag?.box !== undefined);
  if (tags.length === 0 || card.box === undefined) return;
  const gap = picks.tag_gap_pt;
  // The row's beginning is laid to the grain ONCE, and every tag after it steps from there: two tags stand the
  // inputs' gap apart to the hair (each laid to the grain alone, a pair stood a grain more apart: tests/app/card-ribbon.test.ts).
  let x = grain((card.box[WIDTH]! - sum(tags.map((tag) => tag.box![WIDTH]!)) - (tags.length - 1) * gap) / HALVES);
  for (const tag of tags) {
    const at = x;
    tag.box = tag.box!.map((v, i) => (i === X ? grain(at) : v));
    delete tag.hidden;
    x += tag.box[WIDTH]! + gap;
    card.children.push(tag);
  }
}

/**
 * A LAID CARD SAYS A CARD OF THE HAND (037, the plan's point 2, l.65 to l.71): its kind in one word; its picture,
 * and its partners' small pictures beside the well; its name; its rank in pips, a fallback none; ONE line (l.71:
 * "Owned item: the first stat line of the next rank ... New item: its short description"); and `tags` on its top
 * edge, by their text keys, in their order. The frame of a card the player holds wears the held state, as the
 * script's file of a held card lays it, and no other card does.
 */
export function bindFace(card: LayoutElement, c: HandCard, land: number, file: Pick<LayoutFile, 'shape' | 'text_scale'>, tags: readonly string[], from: FaceParts): void {
  const line = partOf(card, LINE);
  if (line === undefined) return;
  const own = line.name.replace(LINE, '');
  const fallback = isFallback(c.kind);
  card.name = `card ${c.item ?? c.kind}`;
  if (c.held) card.state = HELD; else if (card.state === HELD) delete card.state;

  const kind = partOf(card, KIND);
  if (kind !== undefined) {
    delete kind.text;
    delete kind.vars;
    delete kind.name_id;
    kind.text_key = fallback ? 'run.card.fallback_badge' : `run.card.badge_${c.kind}`;
  }
  const art = partOf(card, ART);
  if (art !== undefined) showItem(art, isFallback(c.kind) ? supplyOf(c.kind) : c.item ?? '');
  const name = partOf(card, NAME);
  if (name !== undefined) {
    delete name.text;
    delete name.vars;
    if (fallback) { delete name.name_id; name.text_key = `run.card.fallback_${c.kind}_name`; } else { delete name.text_key; name.name_id = c.item ?? ''; }
  }

  // The rank in pips. A fallback has no rank: its row is not drawn. An item on a card the file lays for a
  // fallback takes the row of pips of another card of the file.
  let rank = partOf(card, RANK);
  const laidRanked = rank !== undefined && rank.hidden !== true;
  if (fallback) {
    if (rank !== undefined) { rank.hidden = true; for (const pip of kids(rank)) pip.hidden = true; }
  } else {
    if (rank === undefined && from.rank !== null) {
      rank = { ...structuredClone(from.rank), name: `${own} rank` };
      card.children = [...kids(card)];
      card.children.splice(card.children.indexOf(line), 0, rank);
    }
    if (rank !== undefined) setPips(kids(rank), c.rank);
  }
  const ranked = !fallback && rank !== undefined;
  if (ranked !== laidRanked) layStack(card, file, ranked);

  // ONE line. A relic's lines begin with its description, so an owned relic's first stat line is the one after it.
  const lines = bodyLines(c.kind, c.item, c.rank, land);
  const said = !c.isNew && c.kind === 'relic' ? lines[AFTER_FIRST] ?? lines[0] : lines[0];
  if (said === undefined) line.hidden = true;
  else {
    delete line.text;
    delete line.name_id;
    line.text_key = said.key;
    line.vars = said.vars;
  }

  // The partners' small pictures, down the well's right side from its top, as the script lays them.
  const partners = partnerItems(c.kind, c.item);
  const evos = kids(card).filter((k) => EVO.test(k.name));
  evos.forEach((el, n) => { const partner = partners[n]; if (partner === undefined) el.hidden = true; else showItem(el, partner); });
  const well = partOf(card, WELL);
  const pattern = evos[0] ?? from.evo;
  if (pattern !== undefined && pattern !== null && well?.box !== undefined) {
    const [side, gap] = [picks.partner_pt, picks.partner_gap_pt];
    for (let n = evos.length; n < partners.length; n++) {
      const made: LayoutElement = { ...structuredClone(pattern), name: `${own} evo ${n + 1}`, box: [grain(well.box[X]! + well.box[WIDTH]! + gap), grain(well.box[Y]! + n * (side + gap)), side, side] };
      delete made.hidden;
      showItem(made, partners[n]!);
      card.children = [...kids(card), made];
    }
  }

  layTags(card, tags, file, from);
}

/**
 * A TOOL OF A LAID FILE (037, the plan's point 3, l.75: "four round icon buttons with a count badge each and no
 * caption"): the script lays the tool with no word of its own, and its count on a plate beside it, typed from
 * the sample. The count says the charges left, and the tool is off where the rules' door refuses it.
 */
export function laidTool(elements: readonly LayoutElement[], tool: string, left: number, off: boolean): void {
  const el = elements.find((it) => it.kind === 'tool' && it.name === `tool ${tool}`);
  if (el === undefined) return;
  if (off) el.off = true;
  const count = elements.find((it) => it.name === `${el.name} count`);
  if (count === undefined) return;
  delete count.text_key;
  delete count.vars;
  count.text = String(left);
}

/**
 * THE PILL HOLDS WHAT IT SAYS AND NO MORE (037 l.61: "a small pill: the new level ..., plus `1 of 3` only when
 * more level-ups wait"): the script lays the pill as wide as the sample's level and counter; here the words it
 * shows stand one after another with the pill's own padding (the first word's left, as laid) before, between
 * and after them, each as wide as its own words (the faces' widths; where they have not come, as laid), and the
 * pill's middle stands under the middle of LEVEL UP.
 * PICK (037 l.61 names what the pill says and no width of it; the script lays it for its sample's words): as
 * wide as what it says now. To undo: the call in src/ui/binders/level_up.ts `bindHand`, and the pill keeps the
 * sample's width, the hidden counter's room empty on its right.
 */
export function layHeadPill(elements: readonly LayoutElement[], file: Pick<LayoutFile, 'shape' | 'text_scale'>): void {
  const pill = elements.find((el) => el.name === PILL);
  const word = elements.find((el) => el.name === HEAD_WORD);
  const first = pill === undefined ? undefined : kids(pill).find((el) => el.box !== undefined);
  if (pill?.box === undefined || word?.box === undefined || first?.box === undefined) return;
  if (!kids(pill).some((el) => el.text_key === LEVEL_KEY)) return;
  const pad = first.box[X]!;
  let x = pad;
  for (const el of kids(pill)) {
    if (el.hidden === true || el.box === undefined) continue;
    const [at, takes] = [x, wordWidth(el, file) ?? el.box[WIDTH]!];
    el.box = el.box.map((v, i) => (i === X ? grain(at) : i === WIDTH ? grain(takes) : v));
    x += takes + pad;
  }
  if (x === pad) return;
  const [wide, middle] = [x, word.box[X]! + word.box[WIDTH]! / HALVES];
  pill.box = pill.box.map((v, i) => (i === X ? grain(middle - wide / HALVES) : i === WIDTH ? grain(wide) : v));
}

/** The hint of a laid hand and the shade under it, by the script's names (src/ui/lay-hand.mjs), and the hint's own words. */
const HINT = 'hint';
const HINT_SHADE = 'hint shade';
const HINT_KEY = 'run.card.hint_read_all';

/** A lesson that stands in the hint's place of a laid hand: its words' key, the hint, where it begins and how wide it is with its shade. */
export interface HintLesson { key: string; hint: LayoutElement; x: number; width: number }

/**
 * THE LESSON OF A LAID HAND STANDS IN THE HINT'S PLACE (the lead's sa153 of Dec 13, 2026, 6:26 AM MT, (1) to (4);
 * the keeper's row O3640; kit/addenda/037-level-up-is-a-moment.md l.141, rule 15: "The hint and the first hand's
 * teaching caption share one place and never stand together: the lesson, when one is due, stands there").
 * `key` is the ONE lesson due on the hand, `elements` the hand's list, `file` its family and Text size. The
 * answer: the lesson said by the hint itself, in the hint's style and size, about the hint's own middle. Null
 * where no lesson is due, where the list lays no hint that says the hint's own words (in a pick step the step's
 * words stand there, src/ui/lay-hand.mjs), where the widths are not on hand, or where the lesson does not fit.
 * IT FITS where its words on one line are no wider than the box the script laid for the hint: the place the
 * script made clear of everything else, which the lesson never leaves (sa153: "a lesson that does not fit there
 * is not laid").
 * PICK (the hint's look, sa153; no line of the plan says how wide the shade stands under other words than the
 * hint's): THE SHADE HUGS A SHORTER LESSON: as wide as the lesson's words and the padding the script gave the
 * hint's own words, never wider than the script's box. To undo: `width` is `hint.box[WIDTH]`.
 * Nothing is changed here.
 */
export function lessonInHint(key: string | undefined, elements: readonly LayoutElement[], file: Pick<LayoutFile, 'shape' | 'text_scale'>): HintLesson | null {
  const hint = elements.find((el) => el.name === HINT && el.text_key === HINT_KEY);
  if (key === undefined || hint?.box === undefined) return null;
  const [own, said] = [wordWidth(hint, file), wordWidth(hint, file, words(key))];
  if (own === null || said === null || said > hint.box[WIDTH]!) return null;
  const width = Math.min(hint.box[WIDTH]!, grain(said + hint.box[WIDTH]! - own));
  return { key, hint, x: grain(hint.box[X]! + (hint.box[WIDTH]! - width) / HALVES), width };
}

/** Say a lesson in the hint's place of the list being bound (`lessonInHint` of that list): the hint says it, and the hint and its shade take its width. */
export function sayInHint(elements: readonly LayoutElement[], lesson: HintLesson): void {
  for (const el of elements) {
    if (el.box === undefined || (el !== lesson.hint && el.name !== HINT_SHADE)) continue;
    el.box = el.box.map((v, i) => (i === X ? lesson.x : i === WIDTH ? lesson.width : v));
  }
  lesson.hint.text_key = lesson.key;
}
