// THE HAND'S PARTS ON A FRAME OF THE LEVEL UP MOMENT (kit/addenda/037, rules 11 to 14; the lead's order of
// Dec 6, 2026, 10:15 AM MT: "THE CARDS' RISE, THE TOOLS' FADE, THE CHOICE'S PULSE AND FALL as ONE pure function
// in a file of your own ...: told the laid elements of the hand and the shares ..., it moves a card's or a
// tool's place, size and light by its share and reads NO setting").
//
// WHAT IT IS. `handParts(elements, shares, steady, stage)`: the hand as the hand's binder laid it
// (src/ui/binders/level_up.ts), and the shares of one frame as the moment's schedule says them
// (src/app/hand-moment/parts.ts, `Parts`: its `cards`, `tools` and `swap`; src/app/hand-moment/stage.ts,
// `Stage`: the words LEVEL UP and the strip's centre; the other parts of a frame are other drawers'). It gives
// the hand of that frame. It keeps nothing from a call to the next, reads no clock and no file of the app, and
// changes nothing it is given: what a share moves is a copy, everything else is the element it was. With every
// share whole it gives back the very list it was given, so the hand at rest is the binder's hand to the pixel.
// ONE setting is read, by its name, and no length: `level_up_heading_scales`, the sizes the words pass through
// (the lead's order of Dec 6, 2026, 12:16 PM MT: "THE DROP OF THE WORDS: in hand-parts.ts, by the share words
// and the settings of addendum 037 ..., read from the data, no number written in your file").
//
// THE SHARES are the schedule's, each from none to the whole, running evenly by the steps; the easing is laid
// over them here and stays inside those two:
//   a card's `light`   none: the card is not there; under the whole: it is drawn so much fainter.
//   a card's `rise`    none: it stands as far under its rest as the rise is long, and is not seen yet; the
//                      whole: at rest. It comes up fast and settles slowly, gaining its light as it comes.
//   a card's `pulse`   null: no pulse. From none toward the whole its frame stands out about its own middle and
//                      comes back, alike on every side; what stands on the card stays where it stood.
//   a card's `fall`    none: at rest; the whole: fallen away and not there. It goes slowly, then fast, losing
//                      its light as it goes.
//   `tools`            the light of every tool and of what stands by it (a helper line, a cap, a badge): none,
//                      they are not there; the whole, as laid. A tool keeps its place and its size.
//   `swap`             null outside a swap. Through a swap's first half the cards laid are the cards before
//                      it, going out; from its half on they are the new hand's, coming in at rest
//                      (`laysNew`): the one who lays the hand lays those cards on those frames.
//   the words' `fall`  none: they stand as far over their rest as the strip and crest allow (`roomOver`);
//                      the whole: at rest. They come down fast and settle (`wordsEased`).
//   the words' `scale` their size as a share of their size at rest; the schedule runs it evenly through the
//                      sizes of `level_up_heading_scales`, and the easing bends each leg (`wordsEased`): up to
//                      the most fast and settling, down to their own soft at both ends. They grow about
//                      their own middle, box and letters alike.
//   the words' `light` under the whole they are drawn so much fainter; no words (null), they are not there.
//   `centre`           the light of every piece pinned to the top's middle: none, it is not there.
//   `flight`           null: no flight. From none toward the whole the chosen card's picture, one picture more
//                      over the hand, goes from its place on the card to its slot (rule 6), its size going
//                      from the one to the other; soft at both ends.
//   `slotLit`          Reduce Motion's choice: the slot the chosen card fills stands in the kit's gold ring.
// WHO WAS CHOSEN. The frame tells it (`HandFrame`: the moment's `chosen` and `before`, as the app gives them on
// `RunFacts.handMoment`). Told the shares alone, a flight still finds its card where the cards laid are the
// cards before (the one card in its pulse, or the one that has not fallen); in a chain, where the new cards
// are laid from the swap's half, and for a lit slot, the frame must tell it, or nothing is drawn.
// A part that is not there is `hidden`: it is not drawn and takes no press.
// NO FRAME (null or absent: no hand, or no moment counted, as on a still's page): the hand given, unchanged.
//
// Under Reduce Motion the schedule itself says every rise whole, no pulse and no fall, so nothing here moves:
// the parts fade by their light (rule 14, the calm fade). Flashing reduced or off is no share (the schedule's
// PICK P15: "a steady highlight in their place is the drawer's"): who calls says `steady`, and the chosen card
// then stands out as far as a pulse's most for as long as its pulse is said, with no going and coming.
//
// THE PICKS, each the reading easiest to undo, each a working pick (037 names no length of a rise or of a fall
// and no size of a pulse; its point 13 leaves the look to the build):
//  H1. (rule 11: "the three cards rise one after another") a card begins its rise a quarter of its own height
//      under its rest, and is drawn as faint as its rise is short: the schedule says it whole in light from its
//      first step (its PICK P12), and a card laid whole a quarter under its place would start with a jump.
//  H2. (rule 12: "the other two fall away") a card falls a quarter of its own height and loses its light as it
//      falls, so that at the fall's end, where the schedule says its light none, nothing is left to vanish.
//  H3. (rule 12: "the chosen card pulses") at a pulse's most the frame stands out on every side by a
//      twenty-fifth of the card's shorter side. The frame grows and its content does not: the composer scales
//      no element, and a card whose words grew for a sixth of a second would be laid anew on every picture.
//  H4. (rule 13: "the new cards stand within `level_up_chain_swap_s`"; the schedule's PICK P16: "how the old
//      cards ... go, and how new cards come, is the drawer's by `swap`") a swap is the old cards out over its
//      first half and the new cards in over its second, by light alone, on every kind of swap; in a chain the
//      chosen card's pulse and the others' fall, as the schedule says them, play under the going out.
//  H5. (the lead: "a share of none, the part is not there") a card the schedule says nothing of is not there.
//  F1. (rule 6: "The chosen card's icon flies to its slot there: to the slot it fills, or to the item's slot
//      when it gains a rank. A fallback card (Heal, Gold) flies to the health bar or the gold figure") the slot
//      is the strip's slot that holds the item; where none does, the first empty slot of its side (a weapon's
//      left of the strip's rule, a relic's right). In a slot the picture lands where the slot's own picture
//      lies; on the bar and the figure, in a square as high as they are, about their middle. Where the file
//      lays no such place (a hand whose words grew lays no strip), nothing flies and nothing is lit.
//  F2. (rule 12: "its icon flies", and no line says how) the flight is a straight way, soft at both ends.
//  F3. (the same) what flies is a copy of the card's picture; the card keeps its own and goes out with its
//      light as the schedule says. A drawer of shares keeps nothing from frame to frame, and a picture taken
//      off the card for the flight would stand on it again on the frames after the flight's end.
//  F4. (rule 14: "the slot is lit") the lit slot is the kit's gold ring of a thing in focus
//      (src/data/ui/styles.json `focus_ring`), about the slot, the bar or the figure: steady, gold, small.
//  W1. (037, point 13: "The easing between the three scale steps" is left to the build) `wordsEased`: the fall
//      comes down fast and settles; each leg of the sizes but the last runs fast and settles on its size, and
//      the last leaves and lands softly, so the words rush up to their most, hang there and ease to their own.
//      It keeps the schedule's P7: a share from none to the whole, a size between the least and the most.
//  W2. (rule 11: "drop in at the top centre", and no line says from where; the schedule's P8) the fall is the
//      room between the words at the most of their sizes and the lowest piece of the strip that stays over
//      them (a pinned piece that is not of the centre), or the top of what the file lays where none does.
//      The largest capitals must also fit below the seal of the crest (W3). Count both in the file's units.
//  W3. (rule 11 names the words alone) only the element that says `run.card.title` drops; the plate, the
//      crest and the counter beside it stand as laid.
//  W4. (rule 7: "the centre of the top strip ... fades out under the heading"; the lead, Dec 6, 2026, 1:12 AM
//      MT: "at no step of the moment do the words stand over a piece of the top strip that is above a quarter
//      of its strength") the strip's centre is every piece pinned `top`; it is drawn by `centre` in the same
//      call, so that the words never fall across a clock that still stands.
import { settingNumbers, weapons } from '../../data/index';
import styles from '../../data/ui/styles.json';
import type { Binder } from '../bind';
import { supplyOf } from '../item-art';
import type { LayoutElement } from '../layouts';

/**
 * This file binds no screen. Every file of src/ui/binders/ is taken as a binder by being there (src/ui/bound.ts),
 * so it says so in a binder's own words: no screen, and nothing bound.
 */
export const screens = [] as const;
export const bind: Binder = () => {};

/**
 * A card's shares on a frame: the schedule's `CardPart` (src/app/hand-moment/parts.ts), which the apps builder
 * says again for src/ui as `HandCardPart` (src/ui/hand-moment.ts on his branch). Said here by its four names
 * until that file stands on this head: a `HandCardPart` is one of these, name for name.
 */
export interface CardShare { light: number; rise: number; pulse: number | null; fall: number }
/**
 * What of a frame's parts the hand's own parts are drawn by: the `cards`, `tools` and `swap` of the schedule's
 * `Parts` (src/ui/hand-moment.ts, `HandParts`). A `HandParts` is given as it is: where a name or a kind of
 * those three moves there, the call no longer compiles.
 */
export interface HandShares { cards: readonly CardShare[]; tools: number; swap: number | null; flight?: number | null; slotLit?: boolean }
/** The words LEVEL UP on a frame: the schedule's `Words` (src/ui/hand-moment.ts, `HandWords`), name for name. */
export interface WordsShare { light: number; fall: number; scale: number }
/** The words, or null where none stand, and the light of the top strip's centre: the schedule's `Stage` (`HandStage`). */
export interface StageShares { words: WordsShare | null; centre: number }

/** A card as the rules name it, as far as a flight asks: its kind and its item (src/sim/contract, `HandCard`). */
export interface CardNamed { kind: string; item: string | null }
/**
 * What of the moment a frame is drawn by beside its parts (src/ui/hand-moment.ts, `HandMomentNow`, which is
 * given as it is): the `stage`, the visible position of the card `chosen` (null for a Skip) and the cards
 * `before` the choice. Each may be absent: what it would draw then stands as laid, or is found by the shares.
 */
export interface HandFrame {
  name?: string;
  retained?: readonly boolean[];
  stage?: StageShares | null;
  chosen?: number | null;
  before?: readonly CardNamed[] | null;
}

/** Shares: none, the whole and the half. Units, not numbers of the game. */
const NONE = 0;
const WHOLE = 1;
const HALF = WHOLE / 2;
/** Two halves make a whole: a unit. */
const HALVES = 2;
/** PICK H1, H2: how far under its rest a rise begins and a fall ends, as a share of the card's own height. */
const RISE_FROM = 1 / 4;
const FALL_TO = 1 / 4;
/** PICK H3: how far the frame stands out on every side at a pulse's most, as a share of the card's shorter side. */
const PULSE_GROWS = 1 / 25;
/** The easing's bend: a cube, fast at one end and slow at the other. */
const BEND = 3;
/** A box's four: left, top, width, height. */
const X = 0;
const Y = 1;
const WIDTH = 2;
const HEIGHT = 3;

/** The key of the words LEVEL UP (game-plan/GAME-PLAN-text.md, `run.card.title`). */
const TITLE = 'run.card.title';
/** PICK W4: the pin of a piece of the top strip's centre (src/ui/window-rule.ts `PINS`). */
const CENTRE_PIN = 'top';
/** The names the hand's files give the build's strip, its rule and its slots (src/ui/binders/level_up.ts `bindBuildStrip`). */
const STRIP = 'build strip';
const STRIP_RULE = 'build strip rule';
const STRIP_SLOT = /^build strip slot \d+/;
/** A card's own picture is named so in every file of the hand. */
const ART = ' art';
/** PICK F1: where a fallback card's picture lands: the health bar's track and the gold figure. */
const HEALTH = 'bar.health.track';
const GOLD = 'run.hud.gold';
const FALLBACKS = ['heal', 'gold'] as const;
/** The name of a picture's file without its folder and its ending: the id of the thing it shows (src/ui/item-art.ts). */
const STEM = /[^/]+(?=\.[^./]+$)/;
/** PICK F4: the kit's gold ring of a thing in focus. */
const RING = styles.focus_ring;
/** The sizes the words pass through, the last their own (kit/addenda/037, `level_up_heading_scales`). */
const wordSizes = (): readonly number[] => settingNumbers('level_up_heading_scales');

/** Fast, then settling. */
const settling = (share: number): number => WHOLE - (WHOLE - share) ** BEND;
/** H1: remaining distance below rest, even while a seat waits unlit. */
export const cardRiseShare = (progress: number): number => (WHOLE - settling(progress)) * RISE_FROM;
/** Slow, then fast. */
const gathering = (share: number): number => share ** BEND;
/** H2: distance per unit of card height, including for a post-bind trim. */
export const cardFallShare = (fall: number): number => gathering(fall) * FALL_TO;
/** Soft at both ends: slow, fast, slow. */
const soft = (share: number): number => share * share * (BEND - (BEND - WHOLE) * share);
/** Out and back: none at the start and at the end, the whole in the middle. */
const outAndBack = (share: number): number => Math.sin(Math.PI * share);

const kidsOf = (el: LayoutElement): LayoutElement[] => el.children ?? [];
function* all(elements: readonly LayoutElement[]): Generator<LayoutElement> {
  for (const el of elements) { yield el; yield* all(kidsOf(el)); }
}
function* lists(elements: readonly LayoutElement[]): Generator<readonly LayoutElement[]> {
  yield elements;
  for (const el of elements) if (el.children !== undefined) yield* lists(el.children);
}
/** A card of the hand, as the hand's binder knows one (src/ui/binders/level_up.ts, `isCard`). */
const isCard = (el: LayoutElement): boolean => el.role === 'row' && el.name.startsWith('card ');
const isTool = (el: LayoutElement): boolean => el.kind === 'tool';
const shown = (el: LayoutElement): boolean => el.hidden !== true;

// The lesson fit asks for the rows several times per animated frame. Walk
// the current tree once, retaining only cards, never a previous deal.
function collectCards(elements: readonly LayoutElement[], rows: LayoutElement[]): void {
  for (const el of elements) {
    if (isCard(el) && shown(el)) rows.push(el);
    if (el.children) collectCards(el.children, rows);
  }
}

/**
 * THE WHOLE CHOICE BESIDE THE LIST, AND THE ROW OF THE LIST IT SAYS AGAIN (the keeper's row O2768, Dec 10, 2026;
 * these lines lent to the sound's builder by the second screens helper, whose file this is, 1:20 PM MT). The rule,
 * research/round7/compose/look/level_up/RULES.md l.74: on the iPad at 150% "the three closed choices stacked at
 * the left ..., the choice in focus whole at the right". Such a file lays the choice in focus a second time, as
 * the last row of cards, under the rim of its row in the list. `whole` is the last row of cards shown, where it
 * wears the rim of a row shown before it, and `row` that row; null where the last wears no earlier one's rim.
 * Read by rim and place alone: no name of a row. NOT HELD: a hand of more cards than the list has rows.
 */
function cardRows(elements: readonly LayoutElement[]) {
  const rows: LayoutElement[] = [];
  collectCards(elements, rows);
  const whole = rows.at(-1);
  if (whole?.state !== undefined) {
    const row = rows.find((el, i) => i < rows.length - 1 && el.state === whole.state);
    if (row) return { cards: rows.filter(el => el !== whole), again: { whole, row } };
  }
  return { cards: rows, again: null };
}
export function handWhole(elements: readonly LayoutElement[]): { whole: LayoutElement; row: LayoutElement } | null {
  return cardRows(elements).again;
}
/**
 * The cards a laid hand shows, in their order: the cards the schedule's `cards` are said of, one for one.
 * The whole choice beside the list is none of them: it says again a card that is counted in its row.
 */
export function handCards(elements: readonly LayoutElement[]): LayoutElement[] {
  return cardRows(elements).cards;
}
/** The tools a laid hand shows and what stands by each: whatever lies beside a tool and is named by its name (its helper line). */
export function handTools(elements: readonly LayoutElement[]): LayoutElement[] {
  const found: LayoutElement[] = [];
  for (const list of lists(elements)) {
    const tools = list.filter((el) => isTool(el) && shown(el));
    for (const el of list) if (shown(el) && (tools.includes(el) || tools.some((tool) => el.name.startsWith(`${tool.name} `)))) found.push(el);
  }
  return found;
}
/** The words LEVEL UP a laid hand shows: the elements that say the title. */
export function handHeading(elements: readonly LayoutElement[]): LayoutElement[] {
  return [...all(elements)].filter((el) => el.text_key === TITLE && shown(el));
}
/**
 * PICK W1, THE EASING OF THE WORDS: the schedule's even words, bent. `sizes` are the sizes the words pass
 * through (the data's, where none are given). The fall comes down fast and settles; each leg of the sizes
 * settles on its size, and the last is soft at both ends. At the fall's end the words are the schedule's own.
 */
export function wordsEased(words: WordsShare, sizes: readonly number[] = wordSizes()): WordsShare {
  if (words.fall >= WHOLE) return words;
  const fall = Math.max(NONE, words.fall);
  const legs = sizes.length - WHOLE;
  if (legs <= NONE) return { ...words, fall: settling(fall) };
  const leg = Math.min(Math.floor(fall * legs), legs - WHOLE);
  const along = fall * legs - leg;
  const from = sizes[leg]!, to = sizes[leg + WHOLE]!;
  const bent = leg > NONE && leg === legs - WHOLE ? soft(along) : settling(along);
  return { light: words.light, fall: settling(fall), scale: from + (to - from) * bent };
}

/** PICK H4: whether a frame of a swap lays the hand's new cards; before it, the cards before the swap. */
export function laysNew(shares: HandShares | null | undefined): boolean {
  return shares !== null && shares !== undefined && shares.swap !== null && shares.swap >= HALF;
}

/** A share must be a share: a fault says it by its name. */
function held(name: string, share: number | null, may: 'null' | 'number'): void {
  if (share === null && may === 'null') return;
  if (share === null || !(share >= NONE && share <= WHOLE)) throw new Error(`The hand's share ${name} is no share: ${share}`);
}

/** An element at a light: the whole, the element itself; none, not there. */
function lit(el: LayoutElement, light: number): LayoutElement {
  if (light >= WHOLE) return el;
  if (light <= NONE) return { ...el, hidden: true };
  return { ...el, opacity: (el.opacity ?? WHOLE) * light };
}

/** A card on a frame: its place by its rise and its fall, its size by its pulse, its light by all it is said. */
function drawn(card: LayoutElement, said: CardShare, over: number, steady: boolean, rise = RISE_FROM): LayoutElement {
  const up = settling(said.rise);
  const down = gathering(said.fall);
  const faint = lit(card, said.light * up * (WHOLE - down) * over);
  const rest = card.box;
  if (faint.hidden === true || rest === undefined) return faint;
  const [x, y, width, height] = [rest[X]!, rest[Y]!, rest[WIDTH]!, rest[HEIGHT]!];
  const lower = ((WHOLE - up) * rise + cardFallShare(said.fall)) * height;
  const out = said.pulse === null ? NONE : (steady ? WHOLE : outAndBack(said.pulse)) * PULSE_GROWS * Math.min(width, height);
  if (lower === NONE && out === NONE) return faint;
  const moved: LayoutElement = { ...faint, box: [x - out, y + lower - out, width + out + out, height + out + out] };
  // What stands on the card keeps its place in the window while the frame stands out about it.
  if (out !== NONE) moved.children = kidsOf(card).map((kid) => (kid.box === undefined ? kid : { ...kid, box: [kid.box[X]! + out, kid.box[Y]! + out, kid.box[WIDTH]!, kid.box[HEIGHT]!] }));
  return moved;
}

/** Where an element stands in the file: its own box in the place of every element it lies in; null where it has no box or is not there. */
function placeOf(elements: readonly LayoutElement[], el: LayoutElement, left = NONE, top = NONE): number[] | null {
  for (const other of elements) {
    const box = other.box;
    if (other === el) return box === undefined ? null : [left + box[X]!, top + box[Y]!, box[WIDTH]!, box[HEIGHT]!];
    const found = placeOf(kidsOf(other), el, left + (box?.[X] ?? NONE), top + (box?.[Y] ?? NONE));
    if (found !== null) return found;
  }
  return null;
}

/** The crest and the words are siblings, inside the panel on the upright phone. */
function headingRow(elements: readonly LayoutElement[], word: LayoutElement): readonly LayoutElement[] | undefined {
  if (elements.includes(word)) return elements;
  for (const el of elements) {
    if (!shown(el) || !el.children) continue;
    const row = headingRow(el.children, word);
    if (row) return row;
  }
}

// Title owners supply the same face measure for the strike mark and the moving word.
// Strip-only projections need no font metrics.
type MeasureCaps = (sizePx: number, weight: number) => number | null;

/** PICK W2: the strip clears the whole line; the seal need only clear the centred capitals. */
function roomOver(elements: readonly LayoutElement[], word: LayoutElement, measureCaps?: MeasureCaps): number {
  const rest = placeOf(elements, word);
  if (rest === null) return NONE;
  const most = Math.max(...wordSizes());
  const left = rest[X]! + rest[WIDTH]! / HALVES - (rest[WIDTH]! * most) / HALVES;
  const right = left + rest[WIDTH]! * most;
  const top = rest[Y]! + rest[HEIGHT]! / HALVES - (rest[HEIGHT]! * most) / HALVES;
  const laid = elements.filter((el) => shown(el) && el.box !== undefined);
  let ceiling = Math.min(top, ...laid.map((el) => el.box![Y]!));
  for (const el of laid) {
    if (el.pin === undefined || el.pin === CENTRE_PIN) continue;
    const box = el.box!;
    const bottom = box[Y]! + box[HEIGHT]!;
    if (box[X]! < right && left < box[X]! + box[WIDTH]! && bottom <= top && bottom > ceiling) ceiling = bottom;
  }
  let room = top - ceiling;
  const caps = measureCaps && typeof word.size === 'number' ? measureCaps(word.size * most, styles.styles.title.weight) : null;
  if (caps !== null) {
    const capTop = rest[Y]! + (rest[HEIGHT]! - caps) / HALVES;
    for (const group of headingRow(elements, word) ?? []) {
      if (!shown(group)) continue;
      const seal = kidsOf(group).find((el) => shown(el) && el.part === 'seal' && kidsOf(el).some((kid) => shown(kid) && kid.part === 'seal.star.wax'));
      if (!seal) continue;
      const box = placeOf(elements, seal);
      if (box && box[X]! < right && left < box[X]! + box[WIDTH]!) room = Math.min(room, capTop - (box[Y]! + box[HEIGHT]!));
    }
  }
  return Math.max(NONE, room);
}

/**
 * How far over their rest the words begin their fall, in the file's units, the hand AS LAID before `handParts`
 * (the apps builder's ask of Dec 6, 2026, 2:19 PM MT, for the frame of the effects painter's paint: the sparks
 * are struck from where the words stood at the strike). The very measure the drop uses (PICK W2, `roomOver`);
 * it reads the elements and changes none.
 */
export function handWordsDrop(elements: readonly LayoutElement[], word: LayoutElement, measureCaps?: MeasureCaps): number {
  return roomOver(elements, word, measureCaps);
}

/** The words on a frame: their light as said, their size and their box grown about their middle, lifted by the fall still to go. */
export interface HandTravel {
  drop: number;
  rises: readonly number[];
  peak: number[];
  offset: (scale: number) => readonly [number, number];
}

// As the title grows past rest, spend only the excess over the margin. For
// ordinary margins this is r²(2-r). Its shortfall from r is at most (1-r)/4.
// For a narrower margin the denominator bounds it by (1-r)/bend instead.
function expansion(growth: number, margin: number, reserve: number) {
  const shift = Math.max(NONE, growth - margin + reserve);
  const spare = margin - reserve;
  const bend = shift > spare * HALVES ? HALVES * shift / spare : NONE;
  return {
    shift,
    slope: bend ? WHOLE + WHOLE / bend : WHOLE + WHOLE / (HALVES * HALVES),
    move: (r: number) => shift * (r - r * (WHOLE - r) ** HALVES / (WHOLE + bend * r)),
  };
}

/** Travel of the ordinary horizontal rows, measured once on the unposed hand, before the depth marks. */
export function entranceTravel(elements: LayoutElement[], word: LayoutElement, rows: LayoutElement[],
  top: number, right: number, bottom: number, measureCaps: MeasureCaps): HandTravel | undefined {
  const sizes = wordSizes(), [start, peak, end] = sizes;
  if (sizes.length !== 3 || start === undefined || peak === undefined || end !== WHOLE
      || start >= WHOLE || peak <= WHOLE || !word.box) return;
  const [x, y, w, h] = word.box as [number, number, number, number];
  const above = y - top, beside = right - x - w;
  if (!(above > NONE && beside > NONE)) return;
  const guard = Math.min(1e-7, above / 8, beside / 8);
  const grow = peak - WHOLE, height = h * grow / HALVES;
  const across = expansion(w * grow / HALVES, beside, guard);
  // Device-pixel centring can put even the *undropped* peak over the safe
  // edge. In that case make just enough room for a small, real arrival.
  const down = expansion(height, above, height >= above ? Math.min(0.01, above / 4) : NONE);
  const offset = (scale: number): [number, number] => {
    const r = Math.max(NONE, scale - WHOLE) / grow;
    return [-across.move(r), down.move(r)];
  };
  // On the first leg v=1-2t. Remaining lift is D(1+v)³/8; clearance
  // before lift is at least C+Kv³, accounting for the bias easing out.
  // Minimise their ratio at v=sqrt(C/K) or the endpoint. After the
  // peak clearance only grows and lift never exceeds D/8.
  const c = above - height + down.shift;
  const k = (height - down.slope * down.shift) * (peak - start) / grow;
  const v = Math.min(WHOLE, Math.sqrt(c / k));
  const limit = 8 * (c + k * v ** BEND) / (WHOLE + v) ** BEND;
  const drop = Math.min(roomOver(elements, word, measureCaps), limit * (WHOLE - guard));
  const rises = rows.map((row, i) => {
    const box = row.box!, next = rows[i + WHOLE];
    // The next badge can only move down from its resting position.
    let edge = bottom;
    if (next) {
      const y = next.box![Y]!;
      edge = Math.min(edge, y);
      for (const tag of kidsOf(next)) if (shown(tag) && tag.box && tag.name.startsWith('badge '))
        edge = Math.min(edge, y + tag.box[Y]!);
    }
    return Math.min(RISE_FROM, Math.max(NONE, edge - box[Y]! - box[HEIGHT]! - guard) / box[HEIGHT]!);
  });
  const strike = dropped(word, { light: WHOLE, fall: HALF, scale: peak }, drop, offset);
  return { drop, rises, peak: strike.box!, offset };
}

function dropped(word: LayoutElement, said: WordsShare, room: number, offset?: HandTravel['offset']): LayoutElement {
  const faint = lit(word, said.light);
  const rest = word.box;
  if (faint.hidden === true || rest === undefined) return faint;
  const eased = wordsEased(said);
  const lift = (WHOLE - eased.fall) * room;
  if (lift === NONE && eased.scale === WHOLE) return faint;
  const [x, y, width, height] = [rest[X]!, rest[Y]!, rest[WIDTH]!, rest[HEIGHT]!];
  const moved: LayoutElement = { ...faint, box: [x + width / HALVES - (width * eased.scale) / HALVES, y + height / HALVES - (height * eased.scale) / HALVES - lift, width * eased.scale, height * eased.scale] };
  if (offset) {
    const [dx, dy] = offset(eased.scale);
    moved.box![X]! += dx;
    moved.box![Y]! += dy;
  }
  if (word.size !== undefined) moved.size = word.size * eased.scale;
  return moved;
}

/** The card chosen on a frame, by its visible position: as the frame tells it, else as the shares show it; null where none is known. */
function chosenOf(shares: HandShares, frame: HandFrame | null | undefined): number | null {
  if (frame?.chosen !== undefined) return frame.chosen;
  // The shares are said of the cards before; from a swap's half the cards laid are the new ones.
  if (laysNew(shares)) return null;
  const pulsing = shares.cards.flatMap((card, at) => (card.pulse === null ? [] : [at]));
  if (pulsing.length === WHOLE) return pulsing[NONE]!;
  const standing = shares.cards.flatMap((card, at) => (card.fall === NONE ? [at] : []));
  const falling = shares.cards.length - standing.length;
  return pulsing.length === NONE && standing.length === WHOLE && (falling > NONE || shares.cards.length === WHOLE) ? standing[NONE]! : null;
}

/** What a flight is drawn by: the picture that flies, where it leaves, where it lands, and what the lit ring stands about. */
interface Way { picture: LayoutElement; from: number[]; to: number[]; about: number[]; alignBy?: number }

/** PICK F1: the way of the chosen card's picture; null where the card, its picture or its landing is not laid. */
function wayOf(elements: readonly LayoutElement[], shares: HandShares, frame: HandFrame | null | undefined): Way | null {
  const chosen = chosenOf(shares, frame);
  if (chosen === null) return null;
  const card = [...all(elements)].filter(isCard)[chosen];
  const art = card === undefined ? undefined : kidsOf(card).find((kid) => kid.picture !== undefined && kid.name.endsWith(ART));
  if (art?.picture === undefined) return null;
  const from = placeOf(elements, art);
  // What the picture shows: the card's that was chosen, as the frame names it; told no card, the laid card's own.
  const named = frame?.before?.[chosen];
  const fallback = FALLBACKS.find((kind) => (named === undefined ? STEM.exec(art.picture!)?.[NONE] === supplyOf(kind) : named.kind === kind));
  const id = fallback !== undefined ? supplyOf(fallback) : named === undefined ? STEM.exec(art.picture)?.[NONE] : named.item ?? undefined;
  if (from === null || id === undefined || (named === undefined && laysNew(shares))) return null;
  const picture: LayoutElement = { ...art, picture: art.picture.replace(STEM, id) };
  const laid = [...all(elements)].filter(shown);
  if (fallback !== undefined) {
    const at = laid.find((el) => (fallback === FALLBACKS[NONE] ? el.part === HEALTH : el.text_key === GOLD));
    const about = at === undefined ? null : placeOf(elements, at);
    if (about === null) return null;
    const side = about[HEIGHT]!;
    return { picture, from, to: [about[X]! + about[WIDTH]! / HALVES - side / HALVES, about[Y]!, side, side], about };
  }
  const strip = laid.find((el) => el.name === STRIP);
  if (strip === undefined) return null;
  const slots = kidsOf(strip).filter((el) => STRIP_SLOT.test(el.name) && el.box !== undefined);
  const rule = kidsOf(strip).find((el) => el.name === STRIP_RULE)?.box?.[X];
  const left = weapons[id] !== undefined;
  const slot = slots.find((el) => el.name.endsWith(`, ${id}`) || kidsOf(el).some((kid) => kid.picture !== undefined && STEM.exec(kid.picture)?.[NONE] === id))
    ?? slots.find((el) => kidsOf(el).length === NONE && rule !== undefined && (el.box![X]! < rule) === left);
  const about = slot === undefined ? null : placeOf(elements, slot);
  if (slot === undefined || about === null) return null;
  const to = placeOf(elements, kidsOf(slot).find((kid) => kid.picture !== undefined) ?? slot) ?? about;
  // A low, left-hand card can fly through an equipped weapon on its way
  // to the next empty slot. Line up before entering that row, not through it.
  if (left && !kidsOf(slot).length && from[Y]! > about[Y]! + about[HEIGHT]! && from[X]! < about[X]!) {
    const entry = WHOLE - about[HEIGHT]! / (from[Y]! - about[Y]!);
    const edge = from[X]! + (about[X]! - from[X]!) * entry;
    const previous = slots[slots.indexOf(slot) - WHOLE];
    if (previous?.box && previous.box[Y] === slot.box![Y] && kidsOf(previous).some(k => k.picture)
        && edge < about[X]! + previous.box[X]! + previous.box[WIDTH]! - slot.box![X]!) {
      return { picture, from, to, about, alignBy: entry };
    }
  }
  return { picture, from, to, about };
}

/** PICK F2, F3: the picture in flight, one element more over the hand: from its place on the card to its landing, soft at both ends. */
function flown(way: Way, share: number): LayoutElement {
  const gone = soft(share);
  const { children: _none, ...picture } = way.picture;
  const aligned = way.alignBy === undefined ? gone : soft(Math.min(WHOLE, gone / way.alignBy));
  return { ...picture, name: `${way.picture.name} in flight`, box: way.from.map((at, i) => at + (way.to[i]! - at) * (i === Y ? gone : aligned)) };
}

/** PICK F4: the lit slot: the kit's gold ring about it. */
const ring = (way: Way): LayoutElement => ({ name: `${way.picture.name} slot lit`, box: [...way.about], stroke: RING.gold, stroke_w: RING.gold_w });

/** The list with each element that changed in its place; the very list where none did. */
function remade(list: LayoutElement[], made: Map<LayoutElement, LayoutElement>): LayoutElement[] {
  let changed = false;
  const next = list.map((el) => {
    const now = made.get(el);
    if (now !== undefined) { changed ||= now !== el; return now; }
    if (el.children === undefined) return el;
    const kids = remade(el.children, made);
    if (kids === el.children) return el;
    changed = true;
    return { ...el, children: kids };
  });
  return changed ? next : list;
}

const RESTING: CardShare = { light: WHOLE, rise: WHOLE, pulse: null, fall: NONE };

/**
 * A HAND AT REST SHOWS NO PIECE OF THE STRIP'S CENTRE, ON EVERY ROAD (row O3401; the lead's ruling cap97 of
 * Dec 12, 2026, 8:46 PM MT: "ONE RULE ON EVERY ROAD: a Level Up hand at rest shows no piece pinned to the centre
 * of the top strip. ... A hand at rest is a hand open. So the driven page, the tool that walks the screens, a
 * core of a test and a hand opened from outside show what the live hand shows at rest: no timer";
 * kit/addenda/037, rule 7). LINES LENT to the capture builder by that ruling ("ONE small function beside ...
 * PICK W4 ..., called ... where no shares are given and the hand is returned as laid, and at src/ui/bound.ts
 * ... for the hands screens opened from outside at a fixed moment. The live road keeps [PICK W4] as it is").
 * The live road takes the centre away by its frame's light (PICK W4 in `handParts`). Where no frame is said the
 * hand stands at rest, and this gives its list with every piece pinned to the centre not there, laid as that
 * light's none lays it (`lit`). The list given is never changed: a new list where a piece goes, the list
 * itself where none does.
 * `handParts` below is not touched by it: with no frame it gives the very elements given, as its tests hold;
 * the one place that calls this is src/ui/bound.ts, for a hand's screen on which no frame is said.
 * TO UNDO: this function, and in src/ui/bound.ts `hand`, `handAtRest`, their two uses and the three imports they read.
 */
export function handRestStrip(elements: LayoutElement[]): LayoutElement[] {
  const made = new Map<LayoutElement, LayoutElement>();
  for (const el of elements) if (el.pin === CENTRE_PIN && shown(el)) made.set(el, lit(el, NONE));
  return remade(elements, made);
}

/**
 * The hand of a frame. `elements` is the hand as laid, never changed; `shares` the frame's shares; `steady`
 * is said by who calls where Flashing is reduced or off; `frame` what else of the moment the frame is drawn
 * by (`HandFrame`: the words and the light of the strip's centre, who was chosen; null or absent: the words
 * and the centre stand as laid). Gives the list to draw: the list given where every share is whole.
 */
export function handParts(elements: LayoutElement[], shares: HandShares | null | undefined, steady = false, frame?: HandFrame | null, measureCaps?: MeasureCaps, travel?: HandTravel): LayoutElement[] {
  // No frame: no moment is counted (a still's page, a core of a test), and an open hand is drawn at rest as laid.
  if (shares === null || shares === undefined) return elements;
  shares.cards.forEach((card, at) => {
    held(`cards[${at}].light`, card.light, 'number');
    held(`cards[${at}].rise`, card.rise, 'number');
    held(`cards[${at}].pulse`, card.pulse, 'null');
    held(`cards[${at}].fall`, card.fall, 'number');
  });
  held('tools', shares.tools, 'number');
  held('swap', shares.swap, 'null');
  held('flight', shares.flight ?? null, 'null');
  const stage = frame?.stage;
  // PICK H4: the light a swap leaves the cards laid: going out to its half, coming in from it.
  const fresh = laysNew(shares);
  const over = shares.swap === null ? WHOLE : fresh ? (shares.swap - HALF) / HALF : WHOLE - shares.swap / HALF;
  const made = new Map<LayoutElement, LayoutElement>();
  const { cards, again } = cardRows(elements);
  cards.forEach((card, at) => {
    const said = fresh ? RESTING : shares.cards[at];
    const fade = frame?.retained?.[at] ? WHOLE : over;
    // PICK H5: a card nothing is said of is not there.
    made.set(card, said === undefined ? lit(card, NONE) : drawn(card, said, fade, steady, travel?.rises[at]));
    // The whole choice beside the list takes exactly what is said of the row whose rim it wears (O2768).
    if (again !== null && again.row === card) made.set(again.whole, said === undefined ? lit(again.whole, NONE) : drawn(again.whole, said, fade, steady));
  });
  for (const tool of handTools(elements)) made.set(tool, lit(tool, shares.tools));
  if (stage !== null && stage !== undefined) {
    const words = stage.words;
    if (words !== null) {
      held('words.light', words.light, 'number');
      held('words.fall', words.fall, 'number');
      if (!(Number.isFinite(words.scale) && words.scale > NONE)) throw new Error(`The hand's share words.scale is no size: ${words.scale}`);
    }
    held('centre', stage.centre, 'number');
    // PICK W3: the words alone drop. No words: they are not there.
    for (const word of handHeading(elements)) {
      made.set(word, words === null ? lit(word, NONE)
        : dropped(word, words, travel?.drop ?? roomOver(elements, word, measureCaps), travel?.offset));
      // W3: only the letters drop. On entrance the banner shares their
      // light, not their motion. The panel still retires only on choice.
      // Keep the roots for layout. The crest passes its light to both sprigs
      // and the seal; generated headings already supply their own fade.
      if (frame?.name !== 'choice' && !(frame?.name === 'entrance' && word.name === 'title banner word')) continue;
      const light = words?.light ?? NONE;
      if (light === WHOLE) continue;
      if (word.name === 'panel head word') {
        const panel = elements.find(el => el.name === 'panel' && el.part === 'panel.frame' && el.children?.includes(word));
        if (!panel?.box || !panel.children) continue;
        for (const part of panel.children) {
          if (part.name === 'panel head crest' || part.name === 'panel head rule')
            made.set(part, lit(part, light));
        }
        // On the upright phone the centre returns as the play dim lifts.
        // Opacity cascades: keep the panel's place and depth marks, but
        // give only its painted frame the remaining share of that dim.
        if (stage.centre > NONE) {
          const { children, box, ...face } = panel;
          const skin = { ...face, name: 'panel face', box: [NONE, NONE, box[WIDTH]!, box[HEIGHT]!] };
          made.set(panel, { name: panel.name, box, children: [lit(skin, WHOLE - stage.centre), ...remade(children, made)] });
        }
        continue;
      }
      if (word.name !== 'title banner word') continue;
      for (const part of headingRow(elements, word) ?? []) {
        if (part.name === 'title banner plate' || part.name === 'title banner crest')
          made.set(part, { ...part, opacity: (part.opacity ?? WHOLE) * light });
      }
    }
    // PICK W4: the strip's centre, by its light.
    for (const el of elements) if (el.pin === CENTRE_PIN && shown(el)) made.set(el, lit(el, stage.centre));
  }
  const hand = remade(elements, made);
  // The flight and the lit slot: one element more over the hand, found on the hand as laid.
  const flight = shares.flight ?? null;
  if (flight === null && shares.slotLit !== true) return hand;
  const way = wayOf(elements, shares, frame);
  if (way === null) return hand;
  return [...hand, ...(shares.slotLit === true ? [ring(way)] : []), ...(flight === null ? [] : [flown(way, flight)])];
}
