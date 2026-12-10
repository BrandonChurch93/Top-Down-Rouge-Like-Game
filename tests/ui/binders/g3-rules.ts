// What a test of G3's screens asks of a pointed rule (src/ui/pointed-rule.ts, G2's: the kit's rows `divider.arm`
// and `divider.star`, laid arm, star, arm mirrored in the rule's own box): how the carried files hold its
// stand-in, and what the three parts must be. No number of the game: the star's shape is the register's own.
import { each, kids } from '../../../src/ui/bind';
import { layLights } from '../../../src/ui/change-light';
import { COMMITTED } from '../../../src/ui/kit-register';
import type { LayoutElement } from '../../../src/ui/layouts';
import { layOwnPointedRules } from '../../../src/ui/own-rules';
import { layPlainRule } from '../../../src/ui/plain-rule';
import { RULE_ARM, RULE_STAR, pointedParts } from '../../../src/ui/pointed-rule';

/** The kit's first divider, whose row says `fault`. */
const FIRST_DIVIDER = 'divider';
/** The kit's piece of the diamond a rule by code holds, and the word of its state. */
const PIPS = 'pips';
const DIAMOND = /diamond/;
/** A part mirrored left to right (src/ui/layouts.ts `flip`). */
const MIRRORED = 'h';
const ONE = 1;
const HALF = 2;
/** Less than this of a unit of the layout is the arithmetic's own. */
const NEAR = 1e-3;
const [X, Y, W, H] = [0, 1, 2, 3] as const;

const isLine = (el: LayoutElement): boolean => el.fill !== undefined && el.part === undefined && kids(el).length === 0 && el.text === undefined && el.text_key === undefined;
/** A holder of two hair lines by code and one diamond of `pips`, and nothing else: the pointed rule as the files carry it. */
export function isByCode(el: LayoutElement): boolean {
  const all = kids(el);
  const diamonds = all.filter((k) => k.part === PIPS && DIAMOND.test(k.state ?? ''));
  const rest = all.filter((k) => !diamonds.includes(k));
  return diamonds.length === ONE && rest.length === ONE + ONE && rest.every(isLine);
}
export const isPointed = (el: LayoutElement): boolean => kids(el).some((k) => k.part === RULE_ARM || k.part === RULE_STAR);
/** An element of the kit's first `divider` (its row says `fault`): the pointed rule's other stand-in in the carried files. */
export const isFirst = (el: LayoutElement): boolean => el.part === FIRST_DIVIDER && kids(el).length === 0;
/** Every stand-in of the pointed rule in a tree, of both forms, in the file's order. */
export const standIns = (elements: LayoutElement[]): LayoutElement[] => [...each(elements)].filter((el) => isByCode(el) || isFirst(el));
/** Whether a rule's box is wide enough for its star and two arms: a narrower one stays as the file lays it (src/ui/pointed-rule.ts). */
export const fits = (el: LayoutElement): boolean => el.box !== undefined && pointedParts(el.name, el.box[W]!, el.box[H]!) !== null;
/** Every rule by code of a tree, in the file's order. */
export const byCode = (elements: LayoutElement[]): LayoutElement[] => [...each(elements)].filter(isByCode);
/** Every pointed rule of the kit in a tree, in the file's order. */
export const pointed = (elements: LayoutElement[]): LayoutElement[] => [...each(elements)].filter(isPointed);

/** What is wrong with a pointed rule, a word a fault: none where it is the kit's three parts in its own box. */
export function pointedFaults(rule: LayoutElement): string[] {
  const out: string[] = [];
  const [starW, starH] = COMMITTED.parts[RULE_STAR]!.size;
  const parts = kids(rule);
  if (rule.box === undefined) return ['the rule has no box'];
  if (rule.part !== undefined || rule.fill !== undefined) out.push('the holder is drawn itself');
  if (parts.length !== ONE + ONE + ONE || parts.some((p) => p.box === undefined)) return [...out, `holds ${parts.length} parts`];
  const [w, h] = [rule.box[W]!, rule.box[H]!];
  const [left, star, right] = parts as [LayoutElement, LayoutElement, LayoutElement];
  const [l, s, r] = [left.box!, star.box!, right.box!];
  if (left.part !== RULE_ARM || star.part !== RULE_STAR || right.part !== RULE_ARM) out.push(`is ${parts.map((p) => p.part).join(', ')}`);
  if (left.flip !== undefined || star.flip !== undefined || right.flip !== MIRRORED) out.push('the right arm alone is not the mirrored one');
  if ([l, s, r].some((box) => Math.abs(box[Y]!) > NEAR || Math.abs(box[H]! - h) > NEAR)) out.push('a part is not of the box\'s height');
  if (Math.abs(s[W]! / s[H]! - starW / starH) > NEAR) out.push('the star is not of its picture\'s shape');
  if (Math.abs(s[X]! + s[W]! / HALF - w / HALF) > NEAR) out.push('the star is not in the middle');
  if (Math.abs(l[X]!) > NEAR || Math.abs(l[X]! + l[W]! - s[X]!) > NEAR) out.push('the left arm does not run from the box\'s end to the star');
  if (Math.abs(r[X]! - s[X]! - s[W]!) > NEAR || Math.abs(r[X]! + r[W]! - w) > NEAR) out.push('the right arm does not run from the star to the box\'s end');
  if (!(l[W]! > 0)) out.push('an arm has no length');
  return out;
}
/** A tree as carried, every rule by code of its own laid as the kit's pointed rule, a rule copied from another owner's screen left (src/ui/own-rules.ts): what a binder that changes nothing else leaves of a file. */
export function ruled(elements: LayoutElement[]): LayoutElement[] {
  const copy = structuredClone(elements);
  layOwnPointedRules(copy);
  return copy;
}
/** A tree as carried, every hair line `rule` of a card of it laid as the kit's plain rule (src/ui/plain-rule.ts): what the binder of the choice of a change leaves of a card it tells nothing. */
export function plainRuled(elements: LayoutElement[]): LayoutElement[] {
  const copy = structuredClone(elements);
  for (const card of [...each(copy)].filter((el) => el.name.startsWith('card '))) for (const el of each([card])) if (el.name === 'rule') layPlainRule(el);
  return copy;
}
/**
 * A tree as carried, every sample card of it drawn as a ride draws a card: the cut taken off every picture but
 * the mount's cue, and a light behind each such picture (src/ui/binders/evolve_fuse_choice.ts `dressSample`):
 * what the binder of the choice of a change leaves of a card it tells nothing.
 */
export function sampleDressed(elements: LayoutElement[]): LayoutElement[] {
  const copy = structuredClone(elements);
  const isCue = (el: LayoutElement): boolean => el.name.startsWith('mount cue');
  for (const card of [...each(copy)].filter((el) => el.name.startsWith('card '))) {
    for (const el of each([card])) if (el.picture !== undefined && !isCue(el)) delete el.crop;
    layLights(card, (picture) => !isCue(picture));
  }
  return copy;
}
