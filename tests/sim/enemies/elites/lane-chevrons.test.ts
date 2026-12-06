// The Houndmaster's Chain-Collar lane, and the three rushes the plan gives the same code, say how they are
// told: travelling chevrons, the plan's way A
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
//  - THE THREE RUSHES (the lead's order of Dec 6, 2026, 3:04 AM MT: "where the plan's line gives the card FX6-2
//    it prints 'chevrons' as the Houndmaster's lash does. ORDERED: red first by the line of
//    tests/sim/enemies/elites/lane-chevrons.test.ts that moves with them, the three cards"): the Alpha Dire
//    Wolf's three lunges (l.109: "Three separate Charge lanes FX6-2"), his veteran's fourth (l.115: "a fourth
//    2.40 L by 0.65 L FX6-2 lunge") and the Huntsman's long lane (l.440: "Single long crimson Charge lane
//    FX6-2") print 'chevrons'. RED FIRST again: this part was written while the three said 'lane';
//  - no other card of the hand prints the word, plain or veteran: every other rush keeps 'lane' (its line
//    gives it FX6-3, the plan's way B, or no code), the veteran's Turnback Lance among them (l.247: "a fresh
//    0.90 s FX6-3 lane");
//  - the cards of way A are the ones whose Tell names a code of the plan's way A row (ENEMIES-behaviours.md
//    l.48, "A: travelling chevrons, FX6-2/4"), read from the data, and they are the three headings this file
//    names: a plan that one day gives another card the code turns this file red.
//
// Beds of the hand, not the real loop. No number of the game is typed: each is the card's own, read by its key.
import { describe, expect, it } from 'vitest';
import { attackCard, enemyCards, eliteTrimNumber, planTable } from '../../../../src/data/index';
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

/** The two rush cards whose Tell gives the lane FX6-2 (l.109 with the veteran's l.115; l.440). */
const WOLF = 'Triple Briar Lunge, Alpha Dire Wolf';
const HUNTSMAN = 'Glamour Spear-Vault, Huntsman of the Glade';
/** The cards of the plan's way A in this hand. */
const WAY_A: readonly string[] = [CARD, WOLF, HUNTSMAN];
/** The header of the plan's table of the two FX6 ways and the words of way A in it (ENEMIES-behaviours.md l.46, l.48). */
const WAY_HEADER = 'FX6 way';
const WAY_WORDS = 'travelling chevrons';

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
    it(`no other card of the hand prints the word, ${veteran ? 'as a veteran' : 'below the veteran\'s level'}: every other rush keeps the word lane`, { timeout: LIMIT_MS }, () => {
      let rushes = 0;
      for (const p of PLAYS) {
        if (WAY_A.includes(p.heading)) continue;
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

describe('the three rushes the plan gives FX6-2 are told by travelling chevrons (ENEMIES-elites.md l.109, l.115, l.440)', () => {
  /** The rushes of one play of a card, in the order laid. */
  const rushesOf = (heading: string, veteran: boolean, then?: { x: number; y: number }): First[] => ride(playOf(heading), veteran, then).filter((h) => h.form === 'rush');
  /**
   * How many Charge lanes the card's Tell names, by the data's view of its mark: the count the plan writes
   * before the term ("Three separate Charge lanes", l.109), or one lane for each it names with no count
   * ("Single long crimson Charge lane", l.440).
   */
  const lanesTold = (heading: string): number => {
    const told = attackCard('elites', heading).groundMark.marks.filter((m) => m.shape === 'lane');
    if (told.length === 0) throw new Error(`The card "${heading}" names no lane`);
    return told[0]!.count ?? told.length;
  };
  const sameLane = (lane: First): void => {
    expect(lane.mark?.shape.kind).toBe('box');
    expect(lane.tellAt).not.toBeNull();
    expect(lane.mark?.from).toBe(lane.tellAt);
  };

  it('the cards of way A, by the code their Tell names, are the lash and the two rush cards this file names', { timeout: LIMIT_MS }, () => {
    // The row of the plan's table of the two ways that names the travelling chevrons, and its codes
    // ("FX6-2/4": FX6-2 and FX6-4), as the enemies' module reads them for a regular's lane (src/sim/enemies/bodies.ts).
    const table = planTable('ENEMIES-behaviours').tables.find((x) => x.header.includes(WAY_HEADER));
    const col = table ? table.header.indexOf(WAY_HEADER) : -1;
    const cell = table?.rows.find((r) => r[col]?.includes(WAY_WORDS))?.[col] ?? '';
    const found = /(FX\d+)-(\d+(?:\/\d+)*)/.exec(cell);
    expect(found).not.toBeNull();
    const codes = found![2]!.split('/').map((d) => `${found![1]}-${d}`);
    const named = PLAYS.map((p) => p.heading).filter((heading) => {
      const tell = enemyCards.find((c) => c.heading === heading)?.fields['Tell']?.raw ?? '';
      return codes.some((code) => tell.split(/[^A-Za-z0-9-]+/).includes(code));
    });
    expect([...named].sort()).toEqual([...WAY_A].sort());
  });

  it('the Alpha Dire Wolf below the veteran\'s level: each lunge the Tell counts prints chevrons, on a box, from the tick its tell began (l.109)', { timeout: LIMIT_MS }, () => {
    const lanes = rushesOf(WOLF, false);
    expect(lanes.length).toBe(lanesTold(WOLF));
    for (const lane of lanes) {
      expect(lane.mark?.kind).toBe(CHEVRONS);
      sameLane(lane);
    }
  });

  it('the Alpha Dire Wolf as a veteran: the Fourth Snapping Lunge prints chevrons as the three do (l.115)', { timeout: LIMIT_MS }, () => {
    const lanes = rushesOf(WOLF, true);
    // One lane more than the Tell counts: the trim's (he stays where the three lunges leave him in reach, as
    // tests/sim/enemies/elites/trims.test.ts plays it).
    expect(lanes.length).toBeGreaterThan(lanesTold(WOLF));
    for (const lane of lanes) {
      expect(lane.mark?.kind).toBe(CHEVRONS);
      sameLane(lane);
    }
  });

  for (const veteran of [false, true]) {
    it(`the Huntsman of the Glade, ${veteran ? 'as a veteran' : 'below the veteran\'s level'}: his one long lane prints chevrons, on the card's rectangle from his boots (l.440)`, { timeout: LIMIT_MS }, () => {
      const n = (k: string): number => eliteNumber(HUNTSMAN, k);
      const lanes = rushesOf(HUNTSMAN, veteran);
      expect(lanes.length).toBe(lanesTold(HUNTSMAN));
      const lane = lanes[0]!;
      expect(lane.mark?.kind).toBe(CHEVRONS);
      expect(lane.mark?.shape).toEqual(shapeBox(lane.stood.x, lane.stood.y, lane.stood.x + n('reach_L'), lane.stood.y, half(n('laneWidth_L'))));
      sameLane(lane);
    });
  }
});
