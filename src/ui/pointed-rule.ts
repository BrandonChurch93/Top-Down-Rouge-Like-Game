// THE POINTED RULE, LAID FROM THE KIT (G2, Dec 9, 2026; the look sample's lines chest 281 and defeat 98 of
// research/round7/compose/STAND-INS.md Part 2, order 2.11 `divider`).
//
// The kit holds the pointed divider as two rows, `divider.arm` (a plate) and `divider.star` (a piece), KIT 24,
// a WORKING LOOK, NOT APPROVED. How it is laid is the lead's, kept in those rows' `bound` (Dec 4, 2026, 7:47 AM
// MT: "offer the whole divider as three parts in one box, the star at the box's height, each arm laid ALONG to
// the box's end at the thickness the box's height gives it, so the rule fills its box's width and never stands
// taller than it"; 7:57 AM MT: "the arm a plate, the star a piece, the whole laid arm, star, arm mirrored in
// the rule's box"), and as the kit builder said it to G2 (Dec 9, 2026, 2:13 PM MT): three boxes in the rule's
// box, all of the box's height; the star in the middle of its picture's own shape; an arm from the box's left
// end to the star; the same arm mirrored (`flip`) from the star to the right end; the boxes abut.
//
// The carried files hold the pointed rule's STAND-IN in two forms, and `layPointedRules` turns both into those
// three parts, in the rule's own box, which it does not move:
//   1. an element of the kit's first `divider`, whose row says `fault` ("The centre diamond interrupts the
//      plain run."): it becomes the holder of the three;
//   2. a holder of two hairlines by code with one diamond of `pips` between them (the composing library's
//      `w.rule_diamond`): its three are replaced by the kit's three.
// A plain hairline with no diamond (the library's `w.rule`) is NOT touched by `layPointedRules`. The kit holds
// a painted rule without a star since KIT 121 (`divider.plain`), and `layPlainRule` lays it where a binder
// names the hairline and its holder (the look sample's lines defeat 98 and victory 103: the rule over the gold
// block); every other hairline stays by code.
// A rule narrower than its star, and a tree whose kit holds either row not, stays as the file lays it.
// Pure: no canvas, no state. Any binder may call it once, after it has laid its tree.
import { COMMITTED } from './kit-register';
import type { KitPart, KitRegister } from './kit-register';
import type { LayoutElement } from './layouts';

/** The kit's names: the pointed rule's arm and star, the first divider it stands for, and the diamond's piece. */
export const RULE_ARM = 'divider.arm';
export const RULE_STAR = 'divider.star';
const FIRST_DIVIDER = 'divider';
/**
 * THE PLAIN RULE WITH NO STAR (the look sample's lines defeat 98 and victory 103 of STAND-INS.md Part 2: "over
 * the gold block a plain hairline (`w.rule`)", "by code"; the kit's row of KIT 121, a WORKING PICTURE, NOT
 * APPROVED, the lead's order of Dec 9, 2026, 2:26 PM MT: "a plain rule with no star from divider.arm"; the row's
 * own words: "A SPINDLE, thickest in its middle and thinning to both tips, laid stretched along; ... it reads as
 * a rule from 2 pt of height, and the boxes of today are 1 pt high: the box is the laying rev's").
 * The name is written WHOLE: the kit's watches read the code for whole names.
 */
export const RULE_PLAIN = 'divider.plain';
const PIPS = 'pips';
const DIAMOND = /diamond/;
/** A part mirrored left to right (src/ui/layouts.ts `flip`). */
const MIRRORED = 'h';
/** Two halves make a whole, one diamond stands between two lines: counts of what stands on the page. */
const HALVES = 2;
const ONE = 1;

const kidsOf = (el: LayoutElement): LayoutElement[] => el.children ?? [];
const isLine = (el: LayoutElement): boolean => el.fill !== undefined && el.part === undefined && kidsOf(el).length === 0 && el.text === undefined && el.text_key === undefined;
/** A holder of two hairlines by code and one diamond of `pips`, and nothing else. */
function isByCode(el: LayoutElement): boolean {
  const all = kidsOf(el);
  const diamonds = all.filter((k) => k.part === PIPS && DIAMOND.test(k.state ?? ''));
  return diamonds.length === ONE && all.length === ONE + HALVES && all.every((k) => diamonds.includes(k) || isLine(k));
}

/** The three parts of a pointed rule in a box `wide` by `high`, named after their rule; null where the box is narrower than its star. */
export function pointedParts(name: string, wide: number, high: number, register: KitRegister = COMMITTED): LayoutElement[] | null {
  const star = register.parts[RULE_STAR];
  if (star === undefined || register.parts[RULE_ARM] === undefined) return null;
  const [starW, starH] = star.size;
  const across = (high * starW) / starH;
  const arm = (wide - across) / HALVES;
  if (!(arm > 0) || !(high > 0)) return null;
  return [
    { name: `${name} arm`, box: [0, 0, arm, high], part: RULE_ARM },
    { name: `${name} star`, box: [arm, 0, across, high], part: RULE_STAR },
    { name: `${name} arm mirrored`, box: [arm + across, 0, arm, high], part: RULE_ARM, flip: MIRRORED },
  ] as LayoutElement[];
}

/** Every stand-in of the pointed rule in a tree is laid as the kit's three parts. Tells how many it laid. */
export function layPointedRules(elements: readonly LayoutElement[], register: KitRegister = COMMITTED): number {
  let laid = 0;
  for (const el of elements) {
    const first = el.part === FIRST_DIVIDER && kidsOf(el).length === 0;
    if ((first || isByCode(el)) && el.box !== undefined) {
      const parts = pointedParts(el.name, el.box[HALVES]!, el.box[HALVES + ONE]!, register);
      if (parts !== null) {
        if (first) { delete el.part; delete (el as { note?: string }).note; delete el.state; }
        el.children = parts;
        laid++;
        continue;
      }
    }
    laid += layPointedRules(kidsOf(el), register);
  }
  return laid;
}

const [X, Y, W, H] = [0, 1, 2, 3] as const;
/** A row's size as its picture was made, before the kit made it smaller for the windows (the row's `trimmed.from`). */
const madeSize = (row: KitPart): [number, number] => row.trimmed?.from ?? row.size;

/**
 * THE BOX OF A PLAIN RULE, for the hairline by code `rule` in its `holder`; null where the kit holds the plain
 * rule or the arm not, or the file gives the rule no band.
 * PICK (rule 24; the row: "the box is the laying rev's"): the plain rule is the pointed rule's arm with no star
 * (made by script of the arm's own rows), so it is laid AS THICK AS THE ARM'S OWN BODY WOULD BE IN THE BAND THE
 * FILE GIVES THE RULE. The band reaches from the holder's top to the top of the first thing under the hairline
 * (the composed files lay the hairline in its middle); an arm laid in it is as high as the band (`pointedParts`:
 * "all of the box's height"); and of the arm's height as made the plain rule's picture is the share the register
 * tells (the two rows' sizes as made). Its middle is the hairline's own middle, its ends the hairline's ends.
 * No figure is typed: the band is the file's, the share the kit's.
 */
export function plainRuleBox(holder: LayoutElement, rule: LayoutElement, register: KitRegister = COMMITTED): [number, number, number, number] | null {
  const [plain, arm] = [register.parts[RULE_PLAIN], register.parts[RULE_ARM]];
  if (plain === undefined || arm === undefined || rule.box === undefined) return null;
  const under = kidsOf(holder).filter((k) => k !== rule && k.hidden !== true && k.box !== undefined && k.box[Y]! >= rule.box![Y]!).map((k) => k.box![Y]!);
  const band = Math.min(...under);
  const high = (band * madeSize(plain)[ONE]) / madeSize(arm)[ONE];
  if (!Number.isFinite(band) || !(high > 0)) return null;
  return [rule.box[X]!, rule.box[Y]! + (rule.box[H]! - high) / HALVES, rule.box[W]!, high];
}

/**
 * A hairline by code is laid as the kit's plain rule in the box `plainRuleBox` gives it: the element names the
 * part and its colour by code goes; nothing else of the tree is read or moved. Where no box is given, and for
 * anything that is no hairline by code, the file's stands. Tells whether it laid it.
 */
export function layPlainRule(holder: LayoutElement, rule: LayoutElement, register: KitRegister = COMMITTED): boolean {
  if (!isLine(rule)) return false;
  const box = plainRuleBox(holder, rule, register);
  if (box === null) return false;
  rule.part = RULE_PLAIN;
  rule.box = box;
  delete rule.fill;
  delete rule.stroke;
  delete rule.stroke_w;
  return true;
}
