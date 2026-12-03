// A row of M9 (m9.test.ts): one card of the plan, played once. The land rules that live in files of their
// own bring their rows in files of their own (<rule>.m9.ts beside this one), read by m9.test.ts, so that the
// gate's one line counts them and no two builders write one file.
import type { Enemy, EnemyForm } from '../../../src/sim/contract/index';
import { hazardsOf } from './driver';
import type { Bed } from './driver';
import type { HandBed } from './handbed';

/** What a played card laid: its danger marks first seen in a tell, whether each stood before it could hurt, the hazards that could hurt, the neutral cues. */
export interface M9Laid { marks: number; before: boolean; hits: number; neutral: number }

export interface M9Row {
  /** The card's whole heading, as the data holds it. */
  heading: string;
  form: EnemyForm;
  /** Lay the scene in the hands' bed: the rider, the body that plays the card, whatever the card needs beside it. */
  lay: (bed: HandBed, heading: string) => Enemy | null;
  /** True for a card played by a death: the body is killed on the first tick. */
  onDeath?: boolean;
  /** A card of the module's own code: the body that plays it, in the real module. */
  own?: { land: string; name: string };
  /**
   * A land rule's card (ENEMIES-behaviours.md l.505): it has no tell of a body's; the body plays the card
   * of its own that the rule rides on (a card of the module's own code: a Hook, a Cut-in, a Shield Shove),
   * and what the rule lays on the ground is what is counted.
   */
  rides?: string;
  /**
   * A row that plays itself in the real module (a rule that rides a hand's card, or needs a scene of its
   * own): it makes its bed (driver.ts, makeBed), plays its card and answers with watch()'s count.
   */
  play?: () => M9Laid;
}

/** The module's own cards and the land rules lay nothing through the hands' bed. */
export const none = (): null => null;

/**
 * Watch a body's hazards of one attack in the real module, tick by tick: `note` is called once now and may
 * be called after each tick (bed.step(n, note)); `count` gives what was laid. A hazard with `effect` set
 * (a patch that hurts nothing, a cue) is no danger mark: it is counted with the neutral cues.
 */
export function watch(bed: Bed, e: Enemy, attack: string): { note: () => void; count: () => M9Laid } {
  const first = new Map<number, { phase: string; tick: number; liveAt: number; raw: number; patch: boolean }>();
  const note = (): void => {
    for (const h of hazardsOf(bed, e)) {
      if (h.attack === attack && !first.has(h.id)) first.set(h.id, { phase: h.phase, tick: bed.state.clock.tick, liveAt: h.liveAt, raw: h.raw ?? 0, patch: h.effect !== undefined });
    }
  };
  const count = (): M9Laid => {
    const seen = [...first.values()];
    const marks = seen.filter((s) => s.phase === 'tell' && !s.patch);
    return { marks: marks.length, before: marks.every((s) => s.liveAt > s.tick), hits: seen.filter((s) => s.raw > 0).length, neutral: seen.filter((s) => s.patch).length };
  };
  note();
  return { note, count };
}
