// Stone on Stone: the signature of the Battlement Gargoyle, the Skylord of Borderland Keep (land 1).
// Its card: game-plan/boss-cards/LA1-borderland-keep.md l.120 to l.126.
//
//   Sees    (l.121) "When a Swoop lane is drawn through a fallen block, the lane mark ends at the block and
//                    the block's face shows a bright crack."
//   Happens (l.122) "the gargoyle's dive ends against the block. It crashes into it, the block shatters, and
//                    the gargoyle lies stunned on the ground for `gargoyle.block_crash_open_s` ..., open
//                    (`open_bonus_boss`). The perch is replaced by the crash."
//   Can do  (l.123) "stand so the fallen block is between you and the gargoyle when the next Swoop locks on
//                    you. The lane stops short of you, and the gargoyle lies open at the block."
//   Never   (l.124) "the block never moves, the shortened lane always shows where the dive stops, and a
//                    shattered block's pieces do no harm."
//   The stronger form (l.126): "A block can stop either dive of the cross."
//
// What it gives the role (skylord.ts, SkylordSeams): where a lane ends, and what takes the perch's place.
// It keeps no state of its own: the role's bag says which block a lane ends at (`stop`, `secondStop`: the
// block with the bright crack) and that a perch is a crash (`crashed`).
//
// Every number is read by its name from src/data/. No number of the game is typed here.
//
// ON CONTRACT 3: the fallen block is a solid (skylord.ts, `raiseBlock`: a barrier of the field while it
// lies). The blocks stand in the Skylord's bag too, and the lane ends at them.
import { sayMoment } from './beats';
import type { Signature } from './role';
import { skylordOwn } from './skylord';
import type { Block, SkylordSeams } from './skylord';

/** The key of fight.own this signature would keep its state under; it has none. */
export const STONE_ON_STONE_KEY = 'skylord.la1';

/** The moment of the crash, by its cue of the plan's sound list (beats.ts, sayMoment). */
const CRASH = 'B043';

/**
 * How far along a lane, from its start, the dive runs before it meets a block; null when it meets none.
 * PICK (l.121 "a Swoop lane is drawn through a fallen block" names no measure of through): the lane is as
 * wide as its mark and the dive as wide as its lane, so any part of the block inside the lane's width stops
 * it; the dive ends where the flat front of the lane first touches the block.
 */
function meets(lane: { x0: number; y0: number; x1: number; y1: number; length: number }, wide: number, block: Block): number | null {
  if (!(lane.length > 0)) return null;
  const ux = (lane.x1 - lane.x0) / lane.length;
  const uy = (lane.y1 - lane.y0) / lane.length;
  const along = (block.x - lane.x0) * ux + (block.y - lane.y0) * uy;
  const aside = Math.abs((block.x - lane.x0) * uy - (block.y - lane.y0) * ux);
  const half = wide / 2;
  if (aside >= half + block.r) return null;
  // The part of the block nearest the lane's start that lies within the lane's width.
  const over = Math.max(0, aside - half);
  const touch = along - Math.sqrt(Math.max(0, block.r * block.r - over * over));
  if (touch >= lane.length) return null;
  return Math.max(0, touch);
}

/** Stone on Stone, for the Skylord's role: `skylord(frame, [stoneOnStone()])`. */
export function stoneOnStone(): Signature<SkylordSeams> {
  return {
    land: 1,
    role: 'Skylord',
    name: 'Stone on Stone',
    key: STONE_ON_STONE_KEY,
    seams: {
      /** Sees (l.121): the lane ends at the first fallen block it is drawn through. */
      lane(_state, _ctx, fight, lane, wide) {
        let first: { length: number; block: number } | null = null;
        for (const block of skylordOwn(fight).blocks) {
          const length = meets(lane, wide, block);
          if (length !== null && (first === null || length < first.length)) first = { length, block: block.id };
        }
        return first;
      },

      /**
       * Happens (l.122): it lies stunned at the block, open, for gargoyle.block_crash_open_s.
       * PICK (l.122 "the gargoyle lies stunned on the ground" and l.123 "lies open at the block" name no
       * place): where its dive ended, the front of its body at the lane's end, against the block.
       */
      crashed(_state, ctx, _fight, body, lane) {
        // "It crashes into it, the block shatters" (l.122; game-plan/sound/cues.tsv, gargoyle_crash,
        // "signature or counter moment: Stone on Stone"): on the tick its dive ends against the block.
        sayMoment(ctx, body, CRASH);
        const back = lane.length > 0 ? Math.min(body.radius, lane.length) / lane.length : 0;
        return {
          at: { x: lane.x1 - (lane.x1 - lane.x0) * back + 0, y: lane.y1 - (lane.y1 - lane.y0) * back + 0 },
          openS: ctx.data.number('gargoyle.block_crash_open_s'),
        };
      },
    },
  };
}
