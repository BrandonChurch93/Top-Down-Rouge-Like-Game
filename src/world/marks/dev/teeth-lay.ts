// Castellan Vane's V3 Pike Wall, for the marks' dev page of a pack (dev/pack-state.ts, `lay: 'teeth'`): the
// sheet of a lane's teeth (the mapper's row O1474; the lead's ruling of Dec 5, 2026, 3:56 AM MT: "red first on
// a dev lay that hands the word by hand, a sheet each ... TO ME FIRST").
//
// The two rows are the rules' own, by the rules' own tools and the card's own measures: nothing of the lay
// is written again but the few lines of src/sim/boss/lords/vane.ts (pikeWall: `rows`, each from half the gap
// out to the ring's rim, across the gate line) and of frame.ts (layLane: the card's rectangle, the rules'
// box, hurts and rides in the hazard's mark for the paint, one rectangle; the keeper's row O2709), mirrored
// here line for line. Should those change,
// this page shows the old lay. It types no number of the game: the gap, the breadth and the times are read
// from the card by name (game-plan/ENEMIES-lords.md l.85 to l.90, through src/data), the ring's radius from
// the lords' shared numbers. No lord made them (ownerId -1) and no strength is written: the page runs no
// rules and hurts nobody. No ring stands on this page: the rows end where the ring's rim would be.
//
// A dev tool: no file of the game reads it.
import { levels, settingNumber } from '../../../data/index';
import { addHazard } from '../../../sim/contract/index';
import type { DamageClass, Hazard, HazardMark, SimData, State, Vec } from '../../../sim/contract/index';
import { classOf, nameOf, timesOf } from '../../../sim/boss/lords/cards';
import { along, gateAngle, laneBox } from '../../../sim/boss/lords/geometry';
import { PLACE, lordKit, measure, named } from '../../../sim/boss/lords/numbers';

const CODE = 'V3';
const TURN = Math.PI * 2;

export interface TeethCard {
  name: string;
  cls: DamageClass;
  /** The gap at the middle and a row's breadth, in L; the tell's and the strike's seconds, and the second of the strike its rows hurt at. */
  gap: number;
  wide: number;
  tellS: number;
  strikeS: number;
  stampS: number;
}

/** The card as the data holds it. Throws where the data names no such card or no class for it. */
export function teethCardOf(): TeethCard {
  for (const row of levels) {
    const attack = row.lord?.attacks.find((a) => a.code === CODE);
    if (!attack) continue;
    const heading = `${attack.code}. ${attack.heading}`;
    const cls = classOf(heading);
    if (cls === null) throw new Error(`The card "${heading}" names no class of damage`);
    return {
      name: nameOf(heading), cls,
      // vane.ts, pikeWall: the same reads of the card.
      gap: measure(heading, 'When', 'L', PLACE.FIRST),
      wide: named(heading, 'Strike', 'wide_L'),
      tellS: timesOf(heading).tellS,
      strikeS: named(heading, 'Strike', 'duration_s'),
      stampS: named(heading, 'Keys', 'time_s'),
    };
  }
  throw new Error(`No lord of the levels has a card of the code ${CODE}`);
}

export interface TeethAsked {
  /** The ring's middle: the gap's. */
  middle: Vec;
  /** The tick of the still. */
  tick: number;
  /** On the tick its rows hurt; else in its tell, `share` of it run (0 to 1). */
  live: boolean;
  share: number;
}

/**
 * Lay the card's two rows into a state, in their tell at the share asked or on the tick they hurt. Says the
 * rows and each one's far end. `word`: the kind their mark says. The maker's on this tree is `stampede`
 * (vane.ts l.54); from round T52 he writes the contract's `teeth` in its place (the lead's ruling of Dec 6,
 * 2026, 5:23 AM MT), and a page or a test that asks the state to carry that word hands it here.
 */
export function layTeeth(state: State, data: SimData, land: number, card: TeethCard, ask: TeethAsked, word: HazardMark['kind'] = 'stampede'): { rows: Hazard[]; ends: Vec[]; length: number } {
  const hz = settingNumber('sim_step_hz');
  const run = Math.max(1, Math.round(card.tellS * hz));
  const of = Math.max(1, Math.round(card.strikeS * hz));
  const share = ask.share > 0 ? (ask.share < 1 ? ask.share : 1) : 0;
  // The rows stay in their tell, whole, to the tick they hurt (vane.ts, pikeWall, strike: l.46).
  const stamp = Math.round(card.stampS * hz);
  const liveAt = ask.live ? ask.tick - stamp : ask.tick + run - Math.round(run * share);
  const length = lordKit(data, land).ringR - card.gap / 2;
  const rows: Hazard[] = [];
  const ends: Vec[] = [];
  // vane.ts, pikeWall, `rows`.
  for (const side of [-1, 1]) {
    const dir = gateAngle() + (side * TURN) / 4;
    const from = along(ask.middle, dir, card.gap / 2);
    rows.push(addHazard(state, {
      ownerId: -1, owner: 'boss', attack: card.name, class: card.cls, phase: ask.live ? 'live' : 'tell',
      shape: laneBox(from, dir, length, card.wide), tellAt: liveAt - run, liveAt, endAt: liveAt + of, once: true, own: { card: CODE },
      // frame.ts, layLane and printLane: the same rectangle.
      mark: { kind: word, shape: laneBox(from, dir, length, card.wide), from: liveAt - run },
    }));
    ends.push(along(from, dir, length));
  }
  return { rows, ends, length };
}
