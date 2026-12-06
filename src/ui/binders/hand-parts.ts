// THE HAND'S PARTS ON A FRAME OF THE LEVEL UP MOMENT (kit/addenda/037, rules 11 to 14; the lead's order of
// Dec 6, 2026, 10:15 AM MT: "THE CARDS' RISE, THE TOOLS' FADE, THE CHOICE'S PULSE AND FALL as ONE pure function
// in a file of your own ...: told the laid elements of the hand and the shares ..., it moves a card's or a
// tool's place, size and light by its share and reads NO setting").
//
// WHAT IT IS. `handParts(elements, shares)`: the hand as the hand's binder laid it (src/ui/binders/level_up.ts),
// and the shares of one frame as the moment's schedule says them (src/app/hand-moment/parts.ts, `Parts`: its
// `cards`, `tools` and `swap`; the other parts of a frame are other drawers'). It gives the hand of that frame.
// It keeps nothing from a call to the next, reads no clock, no file of the data and no file of the app, and
// changes nothing it is given: what a share moves is a copy, everything else is the element it was. With every
// share whole it gives back the very list it was given, so the hand at rest is the binder's hand to the pixel.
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
import type { Binder } from '../bind';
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
export interface HandShares { cards: readonly CardShare[]; tools: number; swap: number | null }

/** Shares: none, the whole and the half. Units, not numbers of the game. */
const NONE = 0;
const WHOLE = 1;
const HALF = WHOLE / 2;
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

/** Fast, then settling. */
const settling = (share: number): number => WHOLE - (WHOLE - share) ** BEND;
/** Slow, then fast. */
const gathering = (share: number): number => share ** BEND;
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

/** The cards a laid hand shows, in their order: the cards the schedule's `cards` are said of, one for one. */
export function handCards(elements: readonly LayoutElement[]): LayoutElement[] {
  return [...all(elements)].filter((el) => isCard(el) && shown(el));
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
function drawn(card: LayoutElement, said: CardShare, over: number, steady: boolean): LayoutElement {
  const up = settling(said.rise);
  const down = gathering(said.fall);
  const faint = lit(card, said.light * up * (WHOLE - down) * over);
  const rest = card.box;
  if (faint.hidden === true || rest === undefined) return faint;
  const [x, y, width, height] = [rest[X]!, rest[Y]!, rest[WIDTH]!, rest[HEIGHT]!];
  const lower = ((WHOLE - up) * RISE_FROM + down * FALL_TO) * height;
  const out = said.pulse === null ? NONE : (steady ? WHOLE : outAndBack(said.pulse)) * PULSE_GROWS * Math.min(width, height);
  if (lower === NONE && out === NONE) return faint;
  const moved: LayoutElement = { ...faint, box: [x - out, y + lower - out, width + out + out, height + out + out] };
  // What stands on the card keeps its place in the window while the frame stands out about it.
  if (out !== NONE) moved.children = kidsOf(card).map((kid) => (kid.box === undefined ? kid : { ...kid, box: [kid.box[X]! + out, kid.box[Y]! + out, kid.box[WIDTH]!, kid.box[HEIGHT]!] }));
  return moved;
}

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
 * The hand of a frame. `elements` is the hand as laid, never changed; `shares` the frame's shares; `steady`
 * is said by who calls where Flashing is reduced or off. Gives the list to draw: the list given where every
 * share is whole.
 */
export function handParts(elements: LayoutElement[], shares: HandShares | null | undefined, steady = false): LayoutElement[] {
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
  // PICK H4: the light a swap leaves the cards laid: going out to its half, coming in from it.
  const fresh = laysNew(shares);
  const over = shares.swap === null ? WHOLE : fresh ? (shares.swap - HALF) / HALF : WHOLE - shares.swap / HALF;
  const made = new Map<LayoutElement, LayoutElement>();
  handCards(elements).forEach((card, at) => {
    const said = fresh ? RESTING : shares.cards[at];
    // PICK H5: a card nothing is said of is not there.
    made.set(card, said === undefined ? lit(card, NONE) : drawn(card, said, over, steady));
  });
  for (const tool of handTools(elements)) made.set(tool, lit(tool, shares.tools));
  return remade(elements, made);
}
