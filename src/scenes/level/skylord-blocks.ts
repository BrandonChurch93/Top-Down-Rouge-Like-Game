// THE SKYLORD'S BLOCK, AS ITS BAG SAYS IT (the lead's rulings of Dec 5, 2026, 9:29 AM MT, (5): "solid item,
// look barrier, state falling, over the bodies until it lands", and 11:22 AM MT: "read them in T49
// (fight.own.skylord hazard, blocks, gone), each reading listed by name"; the floors' builder's ask of 11:20
// AM MT, on the lead's yes of 11:19 AM MT: the item of a fallen block carries `lanedAt`; the roles' builder's
// words of 9:28 AM MT on what the bag holds).
//
// THE READINGS OF fight.own, each by name, under the role's own key (src/sim/boss/skylord.ts, SKYLORD_KEY,
// SkylordOwn). No rule reads what the scene makes of them, and the scene writes nothing:
//  - `attack`, `phase`, `hazard`: the Block Drop in its strike, and the id of its hazard; on that hazard
//    `liveAt` is the tick the strike begins and `endAt` the tick the block lands, its shape the landing ring
//    and its bag's `footprint` the ground a long block will cover.
//  - `blocks[n]`: `id` its number in the fight, `solid` the field's id of the barrier that makes it a solid,
//    `lanedAt` the first tick a lane ended at it.
//  - `gone[n]`: `id` the same number, `lanedAt`, and `ended`, how it went off the floor.
// A bag of another form says nothing and stops nothing: no block falls in the picture, no item carries a word.
// A need of the contract stands for each (the report): the falling block as a thing of the state, and the
// barrier's own `lanedAt`.
import { kitNumber } from '../../data/index';
import { SKYLORD_KEY } from '../../sim/boss/skylord';
import type { BlockEnd, SkylordAttack, SkylordPhase } from '../../sim/boss/skylord';
import type { BossFight, Hazard, Json, State } from '../../sim/contract/index';
import { BARRIER_END } from './gone-barriers';
import type { BarrierEnd } from './gone-barriers';

/**
 * DrawItem.state, and DrawItem.form, of the block of a Block Drop while it falls: from the strike's first
 * tick to the tick it lands. The word stands in both: `state` by the lead's ruling, and `form` so that the
 * item is laid by a painter of its own and by nothing else, as a raised solid's foot is (wall-foot.ts,
 * BARRIER_FOOT_FORM; kit/REQUESTS.md R116's habit).
 * PICK (the ruling says "state falling" and names no form): the form too, since a painter named for every
 * form of the look (the floors', src/world/floors/raised.ts) would draw a falling block as one that stands,
 * whole with its shadow, until it reads the word. With no painter of the form the list holds no falling
 * block and nothing of the picture moves. To undo: the form '' and the one test of the painter in model.ts.
 */
export const BARRIER_FALLING = 'falling';

/** What the Skylord's bag says while the block of its Block Drop falls (skylord.ts, SkylordOwn: `attack`, `phase`). */
export const BLOCK_DROP: { readonly attack: SkylordAttack; readonly phase: SkylordPhase } = { attack: 'drop', phase: 'strike' };

/** The word of a block's end a dive or a weapon made (skylord.ts, BlockEnd); every other end is drawn as one whose time ran out. */
const SHATTERED: BlockEnd = 'shattered';

/**
 * The radius of a round block while it falls, in L.
 * PICK (src/sim/boss/skylord.ts l.939: the hazard's bag holds the `footprint` of a LONG block alone, and
 * the bag says no size of a round one before it lies; game-plan/ENEMIES-bosses.md l.444, card S2, Strike:
 * "a solid obstacle 1 L across"): half the card's own number, read from the data as the role reads it
 * (skylord.ts l.212), and typed nowhere. A need of the roles: the round block's footprint in the hazard's
 * bag as the long one's; with it this goes. To undo: this one function.
 */
export function roundBlockRadius(): number {
  return kitNumber('S2', 'Strike', 'across_L') / 2;
}

/** A block that falls: where it will lie, its radius, its half spine (0, 0: round), the tick its fall began and the tick it lands. */
export interface FallingBlock { id: number; x: number; y: number; r: number; hx: number; hy: number; from: number; lands: number }

type Bag = { readonly [key: string]: Json };

const bagOf = (value: Json | undefined): Bag | null => (value !== undefined && value !== null && typeof value === 'object' && !Array.isArray(value) ? value : null);
const num = (value: Json | undefined): number | undefined => (typeof value === 'number' ? value : undefined);

/** The Skylord's bag of a fight, or null: no fight, no such role. */
function skylordBag(fight: BossFight | null): Bag | null {
  return fight === null ? null : bagOf(fight.own[SKYLORD_KEY]);
}

/**
 * The block of the Block Drop that falls at this tick, or null: the bag's `attack` 'drop' in its `phase`
 * 'strike', and the hazard of its `hazard` in the state (a drop whose mark is gone lays no block).
 * Where it will lie: the landing ring's middle (the hazard's shape), or the long block's footprint.
 */
export function fallingBlock(state: State): FallingBlock | null {
  const bag = skylordBag(state.boss);
  if (bag === null || bag['phase'] !== BLOCK_DROP.phase) return null;
  const drop = droppedBlock(state);
  return drop === null ? null : drop.block;
}

/** The block of a Block Drop, told or falling, and the mark it is read from. */
export interface DroppedBlock { block: FallingBlock; hazard: Hazard }

/**
 * The block of the Block Drop whose mark is in the state at this tick, through its tell and its strike alike,
 * or null (the lead's row of Dec 5, 2026, 4:11 PM MT, the floors' sheet 37: the drop's shadow is "listed
 * from the tells first tick"): the bag's `attack` 'drop' and the hazard of its `hazard` in the state, not
 * spent. No word of the bag is read that fallingBlock did not read (`attack`, `hazard`); the phase is the
 * mark's own (Hazard.phase), and the tick its tell began is the mark's too (Hazard.tellAt, H6; model.ts takes
 * the first tick it saw the mark where no maker wrote it).
 */
export function droppedBlock(state: State): DroppedBlock | null {
  const bag = skylordBag(state.boss);
  if (bag === null || bag['attack'] !== BLOCK_DROP.attack) return null;
  const id = num(bag['hazard']);
  if (id === undefined || id < 0) return null;
  let hazard: Hazard | null = null;
  for (const h of state.hazards) if (h.id === id && h.phase !== 'spent') hazard = h;
  if (hazard === null) return null;
  const foot = bagOf(hazard.own['footprint']);
  if (foot !== null && foot['kind'] === 'capsule') {
    const x0 = num(foot['x0']), y0 = num(foot['y0']), x1 = num(foot['x1']), y1 = num(foot['y1']), r = num(foot['r']);
    if (x0 !== undefined && y0 !== undefined && x1 !== undefined && y1 !== undefined && r !== undefined) {
      return { block: { id, x: (x0 + x1) / 2, y: (y0 + y1) / 2, r, hx: (x1 - x0) / 2, hy: (y1 - y0) / 2, from: hazard.liveAt, lands: hazard.endAt }, hazard };
    }
  }
  const sh = hazard.shape;
  if (sh.kind !== 'circle') return null;
  return { block: { id, x: sh.x, y: sh.y, r: roundBlockRadius(), hx: 0, hy: 0, from: hazard.liveAt, lands: hazard.endAt }, hazard };
}

/** What the bag says of a block that lies or went: the first tick a lane ended at it, and how it went. */
export interface BlockWords { lanedAt: number | undefined; ended: BarrierEnd | undefined }

/**
 * The scene's memory of which barrier is which block of the Skylord (`blocks[n].solid`, the field's id of
 * the barrier; `blocks[n].id`, the block's number in the fight), kept past the block's end so that the
 * barrier's last listing finds its entry of `gone`. Everything moves in ticks of the rules.
 */
export class SkylordBlocks {
  /** The block's number in the fight, by the id of its barrier. */
  private readonly numberOf = new Map<number, number>();

  reset(): void {
    this.numberOf.clear();
  }

  /** After each tick of the rules. `kept(id)`: whether the scene still lists the barrier `id`, standing or gone. */
  tick(state: State, kept: (id: number) => boolean): void {
    if (this.numberOf.size > 0) for (const id of this.numberOf.keys()) if (!kept(id)) this.numberOf.delete(id);
    const bag = skylordBag(state.boss);
    const blocks = bag === null ? undefined : bag['blocks'];
    if (!Array.isArray(blocks)) return;
    for (const entry of blocks) {
      const block = bagOf(entry);
      if (block === null) continue;
      const solid = num(block['solid']);
      const number = num(block['id']);
      if (solid !== undefined && number !== undefined) this.numberOf.set(solid, number);
    }
  }

  /**
   * The bag's words of the barrier `id`, or null: no block of the Skylord. While it lies, `lanedAt` of its
   * entry of `blocks`; once it is off the floor, `lanedAt` and the end of its entry of `gone` (`shattered`
   * where the bag says so; `spent` for every other end, a block its signature took among them: the floors'
   * note, as the contract builder's mail of Dec 5, 2026, 11:27 AM MT carries it).
   */
  wordsOf(fight: BossFight | null, id: number): BlockWords | null {
    const number = this.numberOf.get(id);
    if (number === undefined) return null;
    const bag = skylordBag(fight);
    if (bag === null) return null;
    const blocks = bag['blocks'];
    if (Array.isArray(blocks)) {
      for (const entry of blocks) {
        const block = bagOf(entry);
        if (block !== null && block['id'] === number) return { lanedAt: num(block['lanedAt']), ended: undefined };
      }
    }
    const gone = bag['gone'];
    if (Array.isArray(gone)) {
      for (const entry of gone) {
        const block = bagOf(entry);
        if (block !== null && block['id'] === number) return { lanedAt: num(block['lanedAt']), ended: block['ended'] === SHATTERED ? BARRIER_END.shattered : BARRIER_END.spent };
      }
    }
    return null;
  }
}
