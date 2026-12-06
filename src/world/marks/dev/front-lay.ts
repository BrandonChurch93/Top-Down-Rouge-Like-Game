// THE FRONT OF A KEPT MARK BY HAND, for the marks' dev page of a pack (dev/pack-state.ts, `lay: 'front'`): the
// sheet of the live front of `cone.front` and `ring.front` (the lead's ruling of Dec 5, 2026, 3:56 AM MT: "red
// first on a dev lay that hands the word by hand, a sheet each ... TO ME FIRST"; his order of Dec 6, 2026,
// 10:16 AM MT: "THE PART THAT HURTS NOW is the strongest thing in the mark").
//
// Four cards of the lords, one of each kind of front the contract names (src/sim/contract/types.ts,
// DANGER_MARK_KINDS: "a band that moves in or out, a wedge that crosses"), each the rules' own by the rules'
// own tools and the cards' own measures. Nothing of a card is written again but the few lines of its tell
// and its strike, mirrored here line for line (should those change, this page shows the old lay):
//   G1 Thorn Courtesy (src/sim/boss/lords/queen.ts, thornCourtesy): a fan from her front foot; an edge of
//      thorns runs OUT from the foot to the fan's reach, the fan's whole width across.          cone.front
//   A2 Iron Thurible (monarch.ts, ironThurible): a fan from his front foot; a wedge from the foot to the
//      reach CROSSES the fan from side to side, with the state's growing angle.                  cone.front
//   A3 Bellows Close (monarch.ts, bellowsClose): two whole rings about one middle; the outer ring's front
//      closes INWARD and is spent, then the inner ring's (in its tell until then).               ring.front
//   B2 Bog Gates (baron.ts, bogGates): a path round a middle with one wedge left out; a wall closes INWARD
//      from the outer radius to the inner.                                                       cone.front
// As the rules do, the hazard carries its PRINTED footprint, whole, with the word (Hazard.mark) from the
// tell's first tick, and in the strike its own shape is the front of that tick. It types no number of the
// game: every angle, radius, breadth and time is read from the card by name or by its place in the plan's
// words, as the card's own file reads it (through src/data). No lord's rules run here (ownerId -1) and no
// strength is written: the page hurts nobody.
//
// A dev tool: no file of the game reads it.
import { levels, settingNumber } from '../../../data/index';
import { addHazard, ticksAtRate } from '../../../sim/contract/index';
import type { DamageClass, Hazard, Shape, State, Vec } from '../../../sim/contract/index';
import { classOf, nameOf } from '../../../sim/boss/lords/cards';
import { TURN, fan, rad } from '../../../sim/boss/lords/geometry';
import { crossing } from '../../../sim/boss/lords/late';
import { PLACE, measure, named } from '../../../sim/boss/lords/numbers';

export type FrontWhich = 'G1' | 'A2' | 'A3' | 'B2';
export const FRONTS: readonly FrontWhich[] = ['G1', 'A2', 'A3', 'B2'];

/** One mark of a card at a tick of its strike: its printed footprint, and the front that hurts then (null: still in its tell; 'spent': gone). */
interface Laid { whole: Shape; word: 'cone.front' | 'ring.front'; front: (t: number, of: number, ticks: (s: number) => number) => Shape | null | 'spent' }

export interface FrontCard {
  code: FrontWhich;
  name: string;
  cls: DamageClass;
  tellS: number;
  strikeS: number;
  /** True: the marks lie about one middle and no lord's foot (A3, B2); else a fan from a foot (G1, A2). */
  round: boolean;
  /** The farthest the card reaches from its point or its middle, in L. */
  reach: number;
  /**
   * Of a card about a middle: how far from the middle the page's rider stands, in L, by the card's own answer
   * (A3, game-plan/ENEMIES-lords.md l.502: "Settle in the unfilled belt": the middle of that belt; B2, l.235:
   * "Use the long missing wedge": the middle of the path's breadth, in the gap). 0 of a fan.
   */
  stand: number;
  /** The card's marks about the point `at`; a fan aims along `aim`, a path's gap lies at `aim`. */
  marks: (at: Vec, aim: number) => Laid[];
}

/** The card as the data holds it. Throws where the data names no such card or no class for it. */
export function frontCardOf(which: FrontWhich): FrontCard {
  for (const row of levels) {
    const attack = row.lord?.attacks.find((a) => a.code === which);
    if (!attack) continue;
    const heading = `${attack.code}. ${attack.heading}`;
    const cls = classOf(heading);
    if (cls === null) throw new Error(`The card "${heading}" names no class of damage`);
    const tellS = named(heading, 'Tell', 'time_s');
    const more = { code: which, name: nameOf(heading), cls, tellS };
    if (which === 'G1') {
      // queen.ts, thornCourtesy: the same reads.
      const full = rad(named(heading, 'Tell', 'angle_deg'));
      const strikeS = named(heading, 'Strike', 'duration_s');
      const depth = named(heading, 'Strike', 'deep_L');
      const reach = measure(heading, 'Strike', 'L', PLACE.SECOND);
      return {
        ...more, strikeS, round: false, reach, stand: 0,
        marks: (at, aim) => [{
          whole: fan(at, aim, full / 2, reach), word: 'cone.front',
          front: (t, of) => {
            const lead = (reach * (t + 1)) / of;
            return { kind: 'sector', x: at.x, y: at.y, rInner: Math.max(0, lead - depth), rOuter: lead, dir: aim, halfAngle: full / 2 };
          },
        }],
      };
    }
    if (which === 'A2') {
      // monarch.ts, ironThurible: the same reads.
      const full = rad(measure(heading, 'Tell', 'degree', PLACE.FIRST));
      const reach = measure(heading, 'Tell', 'L', PLACE.FIRST);
      const strikeS = measure(heading, 'Strike', 's', PLACE.FIRST);
      const ball = measure(heading, 'Strike', 'L', PLACE.FIRST);
      return {
        ...more, strikeS, round: false, reach, stand: 0,
        marks: (at, aim) => [{
          whole: fan(at, aim, full / 2, reach), word: 'cone.front',
          front: (t, of) => crossing(at, aim, full, ball / reach, reach, of > 1 ? t / (of - 1) : 1, 1),
        }],
      };
    }
    if (which === 'A3') {
      // monarch.ts, bellowsClose: the same reads, and `close` line for line.
      const outerFrom = measure(heading, 'Tell', 'L', PLACE.FIRST);
      const outerTo = measure(heading, 'Tell', 'L', PLACE.SECOND);
      const innerFrom = measure(heading, 'Tell', 'L', PLACE.THIRD);
      const innerTo = measure(heading, 'Tell', 'L', PLACE.FOURTH);
      const strikeS = measure(heading, 'Strike', 's', PLACE.FIRST);
      const front = measure(heading, 'Strike', 'L', PLACE.FIRST);
      const outerOff = measure(heading, 'Strike', 's', PLACE.THIRD);
      const innerOn = measure(heading, 'Strike', 's', PLACE.FOURTH);
      const close = (at: Vec, t: number, on: number, off: number, from: number, to: number): Shape | null | 'spent' => {
        if (t >= off) return 'spent';
        if (t < on) return null;
        const lead = from - ((from - to) * (t - on + 1)) / (off - on);
        return { kind: 'ring', x: at.x, y: at.y, rInner: lead, rOuter: Math.min(from, lead + front) };
      };
      return {
        ...more, strikeS, round: true, reach: outerFrom, stand: (outerTo + innerFrom) / 2,
        marks: (at) => [
          { whole: { kind: 'ring', x: at.x, y: at.y, rInner: outerTo, rOuter: outerFrom }, word: 'ring.front', front: (t, _of, ticks) => close(at, t, 0, ticks(outerOff), outerFrom, outerTo) },
          { whole: { kind: 'ring', x: at.x, y: at.y, rInner: innerTo, rOuter: innerFrom }, word: 'ring.front', front: (t, of, ticks) => close(at, t, ticks(innerOn), of, innerFrom, innerTo) },
        ],
      };
    }
    // baron.ts, bogGates: the same reads, and `gapped` line for line.
    const outer = named(heading, 'Strike', 'radius_L');
    const inner = named(heading, 'Strike', 'to_L');
    const wide = named(heading, 'Strike', 'wide_L');
    const gap = rad(named(heading, 'Tell', 'angle_deg'));
    const strikeS = named(heading, 'Strike', 'duration_s');
    const gapped = (at: Vec, rInner: number, rOuter: number, gapDir: number): Shape => ({ kind: 'sector', x: at.x, y: at.y, rInner, rOuter, dir: gapDir + TURN / 2, halfAngle: TURN / 2 - gap / 2 });
    return {
      ...more, strikeS, round: true, reach: outer, stand: (inner + outer) / 2,
      marks: (at, aim) => [{
        whole: gapped(at, inner, outer, aim), word: 'cone.front',
        front: (t, of) => {
          const lead = outer - ((outer - inner) * (t + 1)) / of;
          return gapped(at, lead, Math.min(outer, lead + wide), aim);
        },
      }],
    };
  }
  throw new Error(`No lord of the levels has a card of the code ${which}`);
}

export interface FrontAsk {
  /** A fan's point (the lord's front foot), or the middle the rings and the path lie about. */
  at: Vec;
  /** A fan's locked aim, or the bearing of a path's gap, in radians. */
  aim: number;
  /** The tick of the still. */
  tick: number;
  /** In its strike, `spent` of the strike's time run; else in its tell, `share` of it run (0 to 1 each). */
  live: boolean;
  share: number;
  spent: number;
}

/** The rules' whole ticks of a length in seconds (src/sim/contract/ctx.ts, ticks: what a card's `c.ctx.ticks` is). */
const ticksOf = (s: number): number => ticksAtRate(s, settingNumber('sim_step_hz'));

/** The tick of a strike of `of` ticks at `spent` of its time run. */
export const tickOf = (of: number, spent: number): number => Math.min(of - 1, Math.round((of - 1) * (spent > 0 ? (spent < 1 ? spent : 1) : 0)));

/** Lay the card's marks into a state, in their tell at the share asked or in their strike; a mark that is spent then is not laid. */
export function layFront(state: State, card: FrontCard, ask: FrontAsk): Hazard[] {
  const run = Math.max(1, ticksOf(card.tellS));
  const of = Math.max(1, ticksOf(card.strikeS));
  const held = ask.share > 0 ? (ask.share < 1 ? ask.share : 1) : 0;
  const t = ask.live ? tickOf(of, ask.spent) : 0;
  const liveAt = ask.live ? ask.tick - t : ask.tick + run - Math.round(run * held);
  const out: Hazard[] = [];
  for (const m of card.marks(ask.at, ask.aim)) {
    const now = ask.live ? m.front(t, of, ticksOf) : null;
    if (now === 'spent') continue;
    out.push(addHazard(state, {
      ownerId: -1, owner: 'boss', attack: card.name, class: card.cls, phase: now ? 'live' : 'tell',
      shape: now ?? m.whole, tellAt: liveAt - run, liveAt, endAt: liveAt + of, once: true, own: { card: card.code },
      mark: { kind: m.word, shape: { ...m.whole }, from: liveAt - run },
    }));
  }
  return out;
}
