// THE BUILT FACING BLADE ON THE DEV PAGE (dev/pack.ts, the lay `aid` with `built`; dev/blade-still.mjs; the
// lead's row of Dec 5, 2026, 10:01 PM MT: "A sheet of the BUILT mark in the game (not by hand)"). Nothing is
// laid here: the scene lists its item and the marks' own painter lays the blade (../facing.ts, the row
// (warning, facing) of ../index.ts). This file only COUNTS what the scene handed that painter, so that the
// still's script can say the mark was the game's (once a picture, at the knight's shown place), and takes
// the row out of the register for the still without the mark, which the sheet reads the paint against (the
// scene lists the item only where a painter of its own look answers: its builder's mail of 10:07 PM MT).
import type { WorldItem, WorldPainter } from '../../../contracts/world';
import { ANY, register, unregister } from '../../index';
import { FACING, FACING_KIND } from '../facing';
import { MARK_ROWS } from '../index';

const game: WorldPainter | null = MARK_ROWS.find(([kind, look]) => kind === FACING_KIND && look === FACING.look)?.[2] ?? null;
let seen = 0;
let last: { x: number; y: number; angle: number; size: number; line: boolean } | null = null;

const counting: WorldPainter = (it: WorldItem, sink) => {
  seen++;
  last = { x: it.x, y: it.y, angle: it.angle, size: it.size, line: it.line === true };
  if (game !== null) game(it, sink);
};

/** `count`: the game's painter, counted. `off`: the row out of the register. `game`: the row as the marks registered it. */
export function bladeOver(how: 'count' | 'off' | 'game'): void {
  if (game === null) return;
  if (how === 'off') unregister(FACING_KIND, FACING.look, ANY);
  else register(FACING_KIND, FACING.look, ANY, how === 'count' ? counting : game);
}

/** How many times the scene handed the blade's painter an item since the page began, and the last item's place, way and size. */
export const bladeSeen = (): { seen: number; last: typeof last } => ({ seen, last: last === null ? null : { ...last } });
