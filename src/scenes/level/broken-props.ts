// The props that broke (kit/REQUESTS.md R17, the floors' painter): a breakable prop that broke stays on the
// scene's list for a short named time with the tick it broke, as a dead body stays with the tick it died, so
// that a painter's break frames have an item to be drawn from.
//
// The rules drop a prop from state.field.props in the tick it breaks and send no event of it (the field's
// breakProp is today the one place a prop leaves that list). So the scene keeps the props of the tick before
// and reads a prop that is in the list no longer as broken: see the PICK below, and the need it stands for.
// Everything here moves in ticks of the rules: the same run gives the same list at any picture rate.
import type { State } from '../../sim/contract/index';
import { CLEARED_SHOW_TICKS } from './standin-style';

/**
 * How long a prop that broke stays on the scene's list, in ticks of the rules.
 * PICK (no line of the plan gives a break's length: game-plan/BALANCE-build.md l.130 to l.132 give what a
 * breakable holds and not how it breaks; the lead's mail of Dec 3, 2026, 3:26 AM MT: "a short named time"):
 * the one length the build has for a prop leaving the picture, the cleared solid's show.
 */
export const BROKEN_SHOW_TICKS = CLEARED_SHOW_TICKS;

/** A prop that broke, as it stood in the last tick the state held it. */
export interface BrokenProp {
  id: number;
  /** The tick it broke: the first tick the state's list held it no more. */
  at: number;
  x: number;
  y: number;
  radius: number;
  /** The prop's class word of the plan. */
  kind: string;
}

/**
 * The scene's memory of the breakable props: who stood at the tick before, who broke and is still listed.
 * PICK (src/sim/contract/types.ts, Field.props, and events.ts: a prop that broke is dropped from the list
 * and no event names it): a prop the list held at the tick before and holds no more broke in this tick. It
 * is read from two ticks that follow each other only; over a jump of the state nothing is taken as broken.
 * A need of the rules' contract: the break's own word (an event with the prop's id, class and place, or the
 * prop kept in the list with the tick it broke); with it this reading goes.
 */
export class BrokenProps {
  private readonly stood = new Map<number, BrokenProp>();
  private stoodAt = -1;
  /** The props that broke and are still listed, the oldest first. */
  readonly broken: BrokenProp[] = [];

  reset(): void {
    this.stood.clear();
    this.stoodAt = -1;
    this.broken.length = 0;
  }

  /** After each tick of the rules. */
  tick(state: State): void {
    const now = state.clock.tick;
    const props = state.field.props;
    // The ones whose time is spent leave the list.
    let kept = 0;
    for (const b of this.broken) if (now - b.at < BROKEN_SHOW_TICKS && now >= b.at) this.broken[kept++] = b;
    this.broken.length = kept;
    if (this.stoodAt === now - 1) {
      for (const [id, was] of this.stood) {
        let stands = false;
        for (const p of props) if (p.id === id) { stands = true; break; }
        if (!stands) this.broken.push({ ...was, at: now });
      }
    }
    this.stood.clear();
    for (const p of props) this.stood.set(p.id, { id: p.id, at: -1, x: p.pos.x, y: p.pos.y, radius: p.radius, kind: p.kind });
    this.stoodAt = now;
  }
}
