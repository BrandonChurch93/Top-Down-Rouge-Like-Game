// THE HEAD OF THE HAND AS DRAWN, for the tests of row O1634 (tests/app/hand-title-seal.test.ts and
// tests/app/hand-title-seal-owed.test.ts): a hand of a ride from the Title on a window at a Text size, a hand
// more owed or none, the words `run.card.title` and the seal over them as the composed screen draws them, and
// where the carried file of the hand lays the two. No length is typed here: every place is read.
import showcase from '../../config/showcase.json';
import type { Core } from '../../src/app/core';
import type { State } from '../../src/sim/contract/index';
import { pctOf } from '../../src/ui/chest-extras';
import type { Composed, Item } from '../../src/ui/compose';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { textScales } from '../../src/ui/window-rule';
import { words } from '../../src/ui/words';
import { WINDOW_NAMES, layoutFile, makeCore, toHand } from './helpers';

/** Each test here rides the real loop from the Title to a hand: its own limit, in ms. */
export const RIDES_REAL_LOOP_MS = 240_000;
/** The windows of the showcase: the rows that hold a size (the file also holds a note). */
export const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const TITLE = 'run.card.title';
/** The kit's names of the seal and of the star on it (the crest of a head; src/ui/kit-register.ts). */
const SEAL = 'seal';
const STAR = 'seal.star.wax';
export const HALVES = 2;
/** The rounding of a place on the screen, in pixels. */
export const HAIR = 1 / 100;
const [X, , WIDTH] = [0, 1, 2] as const;

export type Rect = Item['rect'];
export const middle = (r: Rect): number => r.x + r.width / HALVES;
export const foot = (r: Rect): number => r.y + r.height;
const holdsPoint = (r: Rect, x: number, y: number): boolean => x >= r.x && x <= r.x + r.width && y >= r.y && y <= foot(r);
export const partOf = (item: Item): string | undefined => (item.kind === 'text' ? undefined : item.piece?.part);

/** A hand of a ride from the Title on a window, at a Text size. */
export function openHand(window: string, scale: number): { core: Core; state: State } {
  const core = makeCore(window);
  core.setTextSize(pctOf(scale));
  toHand(core);
  return { core, state: core.state()! };
}
/** No hand more is owed, or one: the level after this one, at its own cost as the state says the last (tests/ui/level-title-middle.test.ts). */
export function owe(state: State, more: boolean): void {
  state.xp.handQueue = more ? [{ level: state.xp.level + 1, cost: state.xp.current }] : [];
}
/** The words of the hand and the seal over them, as drawn: the seal is the one whose star stands in it. */
export function headOf(screen: Composed): { title: Rect[]; seal: Rect[] } {
  const said = words(TITLE);
  const title = screen.items.filter((item) => item.kind === 'text' && item.text === said).map((item) => item.rect);
  const stars = screen.items.filter((item) => partOf(item) === STAR).map((item) => item.rect);
  const seal = screen.items.filter((item) => partOf(item) === SEAL && stars.some((star) => holdsPoint(item.rect, middle(star), star.y + star.height / HALVES))).map((item) => item.rect);
  return { title, seal };
}
/** Where the file of the hand showing lays the middles of its words and of its seal, in its own units from its left edge; null where it lays none. */
export function laidOf(core: Core): { title: number | null; seal: number | null } {
  const screen = core.screen();
  const file: LayoutFile = layoutFile(screen.id, screen.moment ?? screen.id, core.layout().family, textScales().find((s) => pctOf(s) === core.store.textSizePct()) ?? textScales()[0]!);
  const out: { title: number | null; seal: number | null } = { title: null, seal: null };
  const walk = (list: LayoutElement[], left: number): void => {
    for (const el of list) {
      const at = left + (el.box?.[X] ?? 0);
      const mid = at + (el.box?.[WIDTH] ?? 0) / HALVES;
      if (el.text_key === TITLE) out.title = mid;
      if (el.part === SEAL && (el.children ?? []).some((kid) => kid.part === STAR)) out.seal ??= mid;
      walk(el.children ?? [], at);
    }
  };
  walk(file.elements, 0);
  return out;
}
