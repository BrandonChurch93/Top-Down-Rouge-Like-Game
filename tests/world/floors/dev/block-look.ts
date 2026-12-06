// THE BATTLEMENT GARGOYLE'S FALLEN BLOCK OF LAND 1, A WORKING LOOK FOR ITS SHEETS (the twenty-ninth, and by the
// lead's word of 5:15 AM MT the thirty-first: one chunk that fell, whole and cracked). The lead's mail of Dec 5, 2026,
// 3:59 AM MT: "ITS PAINTED LOOK IS YOURS: a block of the keep's own stone, fallen from the battlement, in the
// family of your wall pieces; a sheet to me first on land 1's floor"). NOT IN THE GAME: no file of src/ names
// this one, it is in no register and in no pack the game loads; the dev page block.ts alone calls it, with a
// pack of its own under out/ (assets-src/walls-la1/block.py).
//
// THE PLAN (game-plan/boss-cards/LA1-borderland-keep.md): the gargoyle carries "a block of masonry ... with
// rubble falling from it" (l.104); Block Drop: "release, the block landing in the ring as the damage starts"
// (l.116); "a fallen block from Block Drop stays on the floor as a solid stone for `skylord.block_life_s`"
// and "the block's face shows a bright crack" where a Swoop's lane ends at it (l.121); "the block never
// moves" and "a shattered block's pieces do no harm" (l.124); "impact, the block bursting into chunks" (l.125).
// THE RULES: a barrier of the field, a circle (src/sim/boss/skylord.ts l.237 to l.245, `raiseBlock`; its
// radius l.184, `blockR`).
//
// HOW IT IS LAID: one picture over the plan's contact shadow, as every solid of the floors' painter
// (src/world/floors/solids.ts), with its ground pivot on the place the rules hold; the size in L and the
// anchor are the pack's (the cut makes the body as wide as the rules' solid). The heaps of the block
// shattered lie flat, their middle on the place, with no shadow.
// It reads what it is handed and changes nothing; it keeps nothing between two pictures.
import type { WorldSink } from '../../../../src/contracts/world';
import { frameInfo } from '../../../../src/world/index';
import { SOLID_SHADOW } from '../../../../src/world/floors/look';
import { shadowOf } from '../../../../src/world/floors/things';

export const BLOCK = {
  /** The part of the working pictures (assets-src/walls-la1/block.py writes it under out/). */
  part: 'block-la1',
  /** The blocks that stand, and the heaps of one shattered, as the cut names them. */
  blocks: ['block_whole', 'block_cracked'],
  heaps: ['heap_chunks', 'heap_stones', 'heap_grit'],
} as const;

export type BlockShow = (typeof BLOCK.blocks)[number] | (typeof BLOCK.heaps)[number];

const WHITE = 0xffffff;

/** A fallen block at the place (x, y), `r` its solid's radius of the rules, as the piece `show`. Gives how many pictures it laid. */
export function fallenBlock(sink: WorldSink, x: number, y: number, r: number, show: BlockShow, shadow = true): number {
  const name = `${BLOCK.part}/${show}`;
  const f = frameInfo(name);
  if (f === null) return 0;
  const stands = (BLOCK.blocks as readonly string[]).includes(show);
  if (stands && shadow) shadowOf(sink, x, y, r + r, SOLID_SHADOW.wide);
  sink.picture(name, x, y, f.wL, f.hL, 0, WHITE, 1, f.ax, f.ay);
  return stands && shadow ? 2 : 1;
}
