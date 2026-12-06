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
import { paintBladeSoft } from './blade-soft';

const game: WorldPainter | null = MARK_ROWS.find(([kind, look]) => kind === FACING_KIND && look === FACING.look)?.[2] ?? null;
let seen = 0;
let last: { x: number; y: number; angle: number; size: number; line: boolean } | null = null;

const counting: WorldPainter = (it: WorldItem, sink) => {
  seen++;
  last = { x: it.x, y: it.y, angle: it.angle, size: it.size, line: it.line === true };
  if (game !== null) game(it, sink);
};

// BY HAND, for the sheet of the soft edge (dev/blade-soft.ts): the scene's item, the blade laid with its sides in `bands` tones.
let bands = 1;
const soft: WorldPainter = (it: WorldItem, sink) => {
  seen++;
  last = { x: it.x, y: it.y, angle: it.angle, size: it.size, line: it.line === true };
  if (!it.line) paintBladeSoft(sink, it.x, it.y, it.angle, bands);
};

/**
 * `count`: the game's painter, counted. `off`: the row out of the register. `game`: the row as the marks
 * registered it. `soft`: NOT the game's painter: the soft edge's trial by hand, in `softBands` tones.
 */
export function bladeOver(how: 'count' | 'off' | 'game' | 'soft', softBands = 1): void {
  if (game === null) return;
  bands = softBands;
  if (how === 'off') unregister(FACING_KIND, FACING.look, ANY);
  else register(FACING_KIND, FACING.look, ANY, how === 'count' ? counting : how === 'soft' ? soft : game);
}

/** How many times the scene handed the blade's painter an item since the page began, and the last item's place, way and size. */
export const bladeSeen = (): { seen: number; last: typeof last } => ({ seen, last: last === null ? null : { ...last } });
