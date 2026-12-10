// The pieces of the HUD thinned over a body, so that the body reads through them:
//  - the rows of slots over a big body (src/ui/hud-top.ts `partsUnderBody`, `UNDER_BODY_SHARE`; the lead's
//    ruling of Dec 5, 2026, 12:51 PM MT);
//  - the pieces of the top strip over an elite in his tell (the lead's ruling of Dec 6, 2026, 12:57 AM MT, on a
//    fault of a ride: "the Ironclad Captain winds his Heavy Cleave with his head behind the clock on the sideways
//    phone at 1:32 of level 1"; "a piece of the top strip goes see-through to UNDER_BODY_SHARE while the drawn
//    body of an ELITE IN HIS TELL lies under it ... eased over 6 steps, at once under Reduce motion, live play
//    only, never under a panel"; "The pick that a piece does not thin over a hurting MARK stands").
// In a file of its own: it reads the screens of live play of src/ui/flow.ts, which reads src/ui/hud-top.ts.
import { drawnHeightL } from '../scenes/level/bodies';
import type { EnemyForm, HudRect, State } from '../sim/contract/index';
import { LIVE_SCREENS } from './flow';
import { BLOCK_PIECES, blockPieceOf, blockUnderBody, HUD_OVER_PARTS, partsUnderBody, TOP_PINS } from './hud-top';
import type { LayoutElement, LayoutFile } from './layouts';
import { pinnedRect } from './window-rule';
import type { Pin, WindowLayout } from './window-rule';

const FULL = 1; // the whole of a share: a unit
const HALF_OF = 2; // a box as wide as high about its middle: half its side

/**
 * The pieces of the top strip, each by the word the names of its laid pieces begin with in the composed
 * layouts (as HUD_OVER_PARTS names the rows of slots). A piece is what reads as one thing: a plate goes with
 * its icon and its number, the clock with its two flourishes.
 * PICK (the ruling says "a piece of the top strip" and names the clock; game-plan/SCREENS-run.md, Run HUD,
 * lays the level's plate and seal over the health bar's left end): the level and the health are ONE piece,
 * since a whole plate over a thinned bar would read as a fault. To undo: two words in place of `vitals`.
 * PICK (the ruling of Dec 5 kept "the clock and Pause" whole over a big body, and the ruling of Dec 6 thins
 * "a piece of the top strip" with the clock as its case and names no piece left out): Pause is a piece: an
 * elite's head behind it is hidden as behind the clock, and a thinned Pause is pressed as before (the strength
 * of a piece is no part of its touch). To undo: take the line of `pause` away.
 * The boss's block and the markers of the border are no pieces: they keep their strength (the ruling of Dec 5).
 */
export const STRIP_PIECES = {
  experience: /^experience bar\b/,
  vitals: /^(level|health)\b/,
  clock: /^clock\b/,
  gold: /^gold\b/,
  kills: /^kills\b/,
  pause: /^Pause\b/,
} as const;
export type StripPiece = keyof typeof STRIP_PIECES;

/**
 * Every part a strength is kept for: the rows of slots, the pieces of the strip and the pieces of the boss's
 * block (src/ui/hud-top.ts `BLOCK_PIECES`; R48, the weapons helper's hand of Dec 9, 2026), in that order.
 */
export const THIN_PARTS: readonly string[] = [...Object.keys(HUD_OVER_PARTS), ...Object.keys(STRIP_PIECES), ...Object.keys(BLOCK_PIECES)];

/** The forms of an elite (src/sim/contract/types.ts, EnemyForm). */
const ELITE_FORMS: readonly EnemyForm[] = ['elite', 'namedElite'];

/** The piece of the strip a laid piece belongs to: one pinned to the window's top whose name a piece's word begins. */
function pieceOf(el: LayoutElement): StripPiece | undefined {
  if (el.pin === undefined || !TOP_PINS.includes(el.pin as Pin)) return undefined;
  return (Object.keys(STRIP_PIECES) as StripPiece[]).find((piece) => STRIP_PIECES[piece].test(el.name));
}

const told = new WeakMap<LayoutFile, WeakMap<WindowLayout, HudRect[]>>();

/**
 * The pieces of the strip as rectangles of the window, each side as its SHARE of the window (x and w of its
 * width, y and h of its height, from the upper left corner, y down): each the union of its laid pieces' boxes
 * in the layout handed in, as the window rule pins them. A layout that holds no piece of a name gives no
 * rectangle for it. The file is the caller's to choose (the HUD's own, at the Text size that stands); the
 * same answer is given for the same file and window without being reckoned again.
 */
export function stripShares(file: LayoutFile, lay: WindowLayout): HudRect[] {
  let ofFile = told.get(file);
  if (ofFile === undefined) told.set(file, (ofFile = new WeakMap()));
  const known = ofFile.get(lay);
  if (known !== undefined) return known;
  const out: HudRect[] = [];
  for (const piece of Object.keys(STRIP_PIECES) as StripPiece[]) {
    let left = Infinity, top = Infinity, right = -Infinity, bottom = -Infinity;
    for (const el of file.elements) {
      if (el.box === undefined || pieceOf(el) !== piece) continue;
      const [x, y, width, height] = el.box as [number, number, number, number];
      const rect = pinnedRect(lay, { x, y, width, height }, el.pin as Pin);
      left = Math.min(left, rect.x);
      top = Math.min(top, rect.y);
      right = Math.max(right, rect.x + rect.width);
      bottom = Math.max(bottom, rect.y + rect.height);
    }
    if (right > left && bottom > top) out.push({ part: piece, x: left / lay.widthPx, y: top / lay.heightPx, w: (right - left) / lay.widthPx, h: (bottom - top) / lay.heightPx });
  }
  ofFile.set(lay, out);
  return out;
}

/**
 * The pieces of the strip (stripShares) that the drawn body of an elite in his tell lies under now, in the
 * order of their names. The body is an elite's (form `elite` or `namedElite`), none that is gone, while its
 * attack card reads `tell` (src/sim/contract/types.ts, EnemyAct: "absent = 'move'"). Its box is the scene's
 * own, as partsUnderBody reads a big body's: as high as its class is drawn, as wide as high, its feet at its
 * place. The pieces are laid on the ground the view shows now, each share of the window a share of the view.
 * A mark on the ground thins nothing: only a body is asked (the pick that stands).
 */
export function piecesUnderTell(state: State, strip: readonly HudRect[]): string[] {
  if (strip.length === 0) return [];
  const v = state.view;
  const viewLeft = v.x - v.w / HALF_OF, viewTop = v.y - v.h / HALF_OF;
  const met = new Set<string>();
  for (const e of state.enemies) {
    if (e.gone || !ELITE_FORMS.includes(e.form) || e.act?.state !== 'tell') continue;
    const high = drawnHeightL(e.radius);
    const left = e.pos.x - high / HALF_OF, right = e.pos.x + high / HALF_OF, up = e.pos.y - high, down = e.pos.y;
    for (const p of strip) {
      const x = viewLeft + p.x * v.w, y = viewTop + p.y * v.h;
      if (left < x + p.w * v.w && right > x && up < y + p.h * v.h && down > y) met.add(p.part);
    }
  }
  return [...met].sort();
}

/**
 * Every part a body stands under now: the rows of slots under a big body (partsUnderBody), the pieces of the
 * strip under an elite in his tell (piecesUnderTell) and the pieces of the boss's block under a big body
 * (src/ui/hud-top.ts `blockUnderBody`; R48), for the one memory of strengths the app keeps
 * (src/app/slots-under.ts). With no strip handed in, the rows alone, as before; with no block, no piece of it.
 */
export function partsUnder(state: State, strip: readonly HudRect[] = [], block: readonly HudRect[] = []): string[] {
  return [...partsUnderBody(state), ...piecesUnderTell(state, strip), ...blockUnderBody(state, block)];
}

/** The part a laid piece is thinned with: a row of slots by its word; a piece of the strip, or of the boss's block, by its word and its pin. */
function thinPartOf(el: LayoutElement): string | undefined {
  return (Object.keys(HUD_OVER_PARTS) as (keyof typeof HUD_OVER_PARTS)[]).find((p) => HUD_OVER_PARTS[p].test(el.name)) ?? pieceOf(el) ?? blockPieceOf(el);
}

/**
 * The laid pieces with the parts under a body thinned: each piece of a part whose strength is less than the
 * whole stands at that share of its own strength (its children with it, src/ui/compose.ts), every other piece
 * the very one. Only on a screen of live play: "never under a panel" (the rulings). The boss's own marker and
 * the boss's block are no pieces of a part and keep their strength. With every part whole, the very list, so
 * that nothing is composed again for it.
 */
export function thinUnder(elements: LayoutElement[], strengths: Readonly<Record<string, number>>, screenId: string): LayoutElement[] {
  if (!LIVE_SCREENS.includes(screenId)) return elements;
  if (!THIN_PARTS.some((part) => (strengths[part] ?? FULL) < FULL)) return elements;
  return elements.map((el) => {
    const part = thinPartOf(el);
    const strength = part === undefined ? FULL : strengths[part] ?? FULL;
    return strength < FULL ? { ...el, opacity: (el.opacity ?? FULL) * strength } : el;
  });
}
