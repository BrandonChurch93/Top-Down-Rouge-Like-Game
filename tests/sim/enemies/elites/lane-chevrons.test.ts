// The Houndmaster's Chain-Collar lane says how it is told: travelling chevrons, the plan's way A
// (game-plan/ENEMIES-elites.md l.86: "Charge lane FX6-2, 0.85 s, 3.20 L long by 0.55 L wide anchored at his
// boots; travelling chevrons race down the narrow lane"; l.87: "locked lane chevrons reach far tip";
// ENEMIES-behaviours.md l.48: "A: travelling chevrons, FX6-2/4").
//
// WHY THIS FILE (the lead's row of Dec 5, 2026, 8:05 PM MT: "the contract builder cuts a new word chevrons at
// the end of DANGER_MARK_KINDS ... Your maker prints it, red first, as Hazard.mark.kind on the elites Charge
// lane of ENEMIES-elites.md l.86 (travelling chevrons, way A)"; the contract's T50, src/sim/contract/types.ts,
// DANGER_MARK_KINDS: "Its maker writes it in place of 'lane', on the lanes the plan gives way A alone").
// RED FIRST: written before the maker printed the word; the lane said 'lane' then.
//
// What is held:
//  - the lash's lane prints the word 'chevrons', on the same rectangle of the card as before (the card's
//    length by its width from his boots, the contract's box) and from the tick its tell began;
//  - PICK (l.92, the veteran's Cross-Snap: "he locks a second 3.20 L by 0.55 L lane angled 30 degrees toward
//    the rider's side on a fresh 0.78 s tell"; the line names the lane and not its way): the second lane is
//    the same chain down the same lane of the same card, so it is told the same way and prints the same word.
//    To undo: `printedOf` of src/sim/enemies/elites/play.ts asks the mark whether it is the trim's;
//  - no other card of the hand prints the word, plain or veteran: the lead's row names l.86 alone. The plan
//    gives way A (FX6-2) to three lanes more of this hand (l.109, the Alpha's three lunges; l.115, the
//    veteran's fourth; l.440, the Huntsman's long lane): they keep 'lane' until the lead says, and this
//    test is the one line to move with them.
//
// Beds of the hand, not the real loop. No number of the game is typed: each is the card's own, read by its key.
import { describe, expect, it } from 'vitest';
import { eliteTrimNumber } from '../../../../src/data/index';
import { DANGER_MARK_KINDS, shapeBox } from '../../../../src/sim/contract/index';
import type { DangerMarkKind, Hazard } from '../../../../src/sim/contract/index';
import { eliteHas, eliteNumber } from '../../../../src/sim/enemies/elites/index';
import { half, makeEliteBed, PLAYS, polar, runOut, start } from './bed';
import type { Play } from './bed';

/** The clock's limit of each test (beds, not the real loop). No rule reads it. */
const LIMIT_MS = 60_000;

const CARD = 'Chain-Collar Lash, Houndmaster';
/** The contract's word of T50, and the word a lane said before it. */
const CHEVRONS: DangerMarkKind = 'chevrons';
const LANE: DangerMarkKind = 'lane';

const eliteOf = (heading: string): string => heading.slice(heading.indexOf(',') + 1).trim();
const playOf = (heading: string): Play => {
  const p = PLAYS.find((x) => x.heading === heading);
  if (!p) throw new Error(`No play of ${heading}`);
  return p;
};

/** A hazard as it was on the tick it was first seen. */
interface First { form: string; mark: Hazard['mark'] | null; tellAt: number | null; stood: { x: number; y: number } }

/**
 * Play a card once on an open floor; every hazard it laid, in the order laid, as first seen. `then`: where the
 * rider goes once a mark of the card is live (the veteran's trim asks where he is after the strike).
 */
function ride(p: Play, veteran: boolean, then?: { x: number; y: number }): First[] {
  const bed = makeEliteBed(eliteOf(p.heading), false, veteran);
  bed.state.field.solids = [];
  delete bed.state.field.barriers;
  const n = (k: string): number => (eliteHas(p.heading, k) ? eliteNumber(p.heading, k) : 0);
  p.setup?.(bed, n);
  const at = p.rider(n);
  bed.rider(at.x, at.y);
  const seen = new Map<number, First>();
  let moved = false;
  const note = (): void => {
    for (const h of bed.hazards()) {
      if (!seen.has(h.id)) seen.set(h.id, { form: String(h.own['form']), mark: h.mark ? { ...h.mark, shape: { ...h.mark.shape } } : null, tellAt: h.tellAt ?? null, stood: { ...bed.e.pos } });
    }
    if (then && !moved && bed.hazards().some((h) => h.phase === 'live')) {
      moved = true;
      bed.rider(then.x, then.y);
    }
  };
  const index = start(bed, p.heading);
  note();
  runOut(bed, index, note);
  return [...seen.values()];
}

describe('the Chain-Collar lane is told by travelling chevrons (ENEMIES-elites.md l.86)', () => {
  const n = (k: string): number => eliteNumber(CARD, k);
  const t = (k: string): number => eliteTrimNumber(eliteOf(CARD), k);

  it('the word is the contract\'s, the last of its list of danger marks', { timeout: LIMIT_MS }, () => {
    expect(DANGER_MARK_KINDS[DANGER_MARK_KINDS.length - 1]).toBe(CHEVRONS);
  });

  it('below the veteran\'s level: the one lane prints chevrons, on the card\'s rectangle from his boots, from the tick its tell began', { timeout: LIMIT_MS }, () => {
    const lanes = ride(playOf(CARD), false).filter((h) => h.form === 'lash');
    expect(lanes.length).toBe(1);
    const lane = lanes[0]!;
    expect(lane.mark?.kind).toBe(CHEVRONS);
    // The rider stands on the first axis from the Houndmaster, so the lane runs along it from where he stood.
    expect(lane.mark?.shape).toEqual(shapeBox(lane.stood.x, lane.stood.y, lane.stood.x + n('reach_L'), lane.stood.y, half(n('laneWidth_L'))));
    expect(lane.tellAt).not.toBeNull();
    expect(lane.mark?.from).toBe(lane.tellAt);
  });

  it('a veteran: the lane and the Cross-Snap\'s second lane (l.92) each print chevrons', { timeout: LIMIT_MS }, () => {
    // He steps to one side of the first lane, still inside the trim's reach (as tests/sim/enemies/elites/trims.test.ts).
    const lanes = ride(playOf(CARD), true, polar(half(t('trimWithin_L')), t('trimAngle_deg'))).filter((h) => h.form === 'lash');
    // One lane more than the card lays below the veteran's level: the trim's.
    expect(lanes.length).toBeGreaterThan(ride(playOf(CARD), false).filter((h) => h.form === 'lash').length);
    for (const lane of lanes) {
      expect(lane.mark?.kind).toBe(CHEVRONS);
      expect(lane.mark?.shape.kind).toBe('box');
      expect(lane.mark?.from).toBe(lane.tellAt);
    }
  });

  for (const veteran of [false, true]) {
    it(`no other card of the hand prints the word, ${veteran ? 'as a veteran' : 'below the veteran\'s level'}: a rush keeps the word lane`, { timeout: LIMIT_MS }, () => {
      let rushes = 0;
      for (const p of PLAYS) {
        if (p.heading === CARD) continue;
        for (const h of ride(p, veteran)) {
          expect(h.mark?.kind, `${p.heading}: a ${h.form}`).not.toBe(CHEVRONS);
          if (h.form !== 'rush' || !h.mark) continue;
          rushes += 1;
          expect(h.mark.kind, `${p.heading}: a rush`).toBe(LANE);
        }
      }
      expect(rushes).toBeGreaterThan(0);
    });
  }
});
