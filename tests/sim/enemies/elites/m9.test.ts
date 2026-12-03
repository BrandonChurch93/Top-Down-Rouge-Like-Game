// M9 (the gate's seam; tools/GATE-2.md, row M9): a card whose plan line names a ground mark lays it before the
// hit, and a card the plan sets to none lays none. Every card of the 16 named elites is played once in the
// hand's bed and what it lays is held against the data's list card by card (pipeline/GROUND-MARKS.tsv, read
// as `attackCardLaysMark('elites', heading)` of src/data).
// A GROUND MARK is a hazard of the card first seen in its tell that is no neutral cue. A neutral cue (a rally's
// outline, a birth circle) is the contract's `Hazard.effect: 'none'` ("it is no danger mark").
// The one line the gate reads is printed by the last test; its two counts are the cards played here.
import { describe, expect, it } from 'vitest';
import { attackCardLaysMark, attackCardsOf } from '../../../../src/data/index';
import { eliteNumber } from '../../../../src/sim/enemies/elites/index';
import { half, makeEliteBed, runOut, start } from './bed';
import type { EliteBed } from './bed';

type N = (key: string) => number;
interface Play { heading: string; rider: (n: N) => { x: number; y: number }; setup?: (bed: EliteBed, n: N) => void }

const mid = (n: N): { x: number; y: number } => ({ x: half(n('rangeFrom_L') + n('range_L')), y: 0 });
const far = (n: N): { x: number; y: number } => ({ x: n('range_L'), y: 0 });
const near = (n: N): { x: number; y: number } => ({ x: half(n('range_L')), y: 0 });
const reach = (n: N): { x: number; y: number } => ({ x: n('reach_L'), y: 0 });
/** A rally needs a body to link: a walker of the caster's land inside its reach. */
const ally = (bed: EliteBed, n: N): void => void bed.regular(half(n('reach_L')), 0);

/** The 32 cards in the plan's order, each with the rider where its "When" has him (as in the card's own test). */
const PLAYS: Play[] = [
  { heading: 'Shield-Wall Rally, Ironclad Captain', rider: reach, setup: ally },
  { heading: 'Heavy Cleave, Ironclad Captain', rider: near },
  { heading: 'Kennel Call, Houndmaster', rider: mid },
  { heading: 'Chain-Collar Lash, Houndmaster', rider: mid },
  { heading: 'Triple Briar Lunge, Alpha Dire Wolf', rider: mid },
  { heading: 'Pack Snarl, Alpha Dire Wolf', rider: reach, setup: ally },
  { heading: 'Crossed Hex-Wands, Elder Briar Witch', rider: mid },
  { heading: 'Briar Ring Call, Elder Briar Witch', rider: far },
  { heading: 'Acid Stampede, Bile-Belly Troll', rider: mid },
  { heading: 'Belly Belch, Bile-Belly Troll', rider: (n) => ({ x: half(n('near_L')), y: 0 }) },
  { heading: 'Drowned Toll, Coven Mire-Witch', rider: far, setup: ally },
  { heading: 'Mire Grasp, Coven Mire-Witch', rider: mid },
  { heading: 'Obsidian Lance-Charge, Obsidian Scarab-Guard', rider: mid },
  { heading: 'Horn-Toss Fissure, Obsidian Scarab-Guard', rider: mid },
  { heading: 'Solar Standard, Sun-Priestess', rider: reach, setup: ally },
  { heading: 'Sunburst Split-Orb, Sun-Priestess', rider: far },
  { heading: 'Glacial Cleave, Frost Giant Jarl', rider: near },
  { heading: 'Frost-Wake Drag, Frost Giant Jarl', rider: mid },
  { heading: 'Crystal Hail Fan, Blizzard Caller', rider: mid },
  { heading: 'Drift Summon, Blizzard Caller', rider: far },
  { heading: 'Twin-Blade Rush, Dread Champion', rider: far },
  { heading: 'X-Cleave Finish, Dread Champion', rider: far },
  { heading: 'Tri-Orb Barrage, Brimstone Warlock', rider: mid },
  { heading: 'Cinder Muster, Brimstone Warlock', rider: far },
  { heading: 'Glamour Spear-Vault, Huntsman of the Glade', rider: mid },
  { heading: 'Chain-Snare Orbit, Huntsman of the Glade', rider: near },
  { heading: 'Fairy Ring Snare, Armillary Countess', rider: mid },
  { heading: 'Armillary Ring-Volley, Armillary Countess', rider: mid },
  { heading: 'Cardinal Bastion March, Judicator of the Gate', rider: (n) => ({ x: half(n('rangeFrom_L') + n('range_L')), y: half(n('axis_L')) }) },
  { heading: 'Judgement Halberd-Cross, Judicator of the Gate', rider: (n) => ({ x: half(n('range_L')), y: half(n('range_L')) }) },
  { heading: 'Resonant Chime-Staff, Chime Caller', rider: mid },
  { heading: 'Harmonic Cadence, Chime Caller', rider: reach, setup: ally },
];

interface Laid { marks: number; before: boolean; hurt: number; neutral: number; did: number }

/** Play one card to its end: its danger marks, whether each lay before it was live, what hurt, its neutral cues, and what it did beside (links, births). */
function play(p: Play): Laid {
  const n: N = (key) => eliteNumber(p.heading, key);
  const bed = makeEliteBed(p.heading.slice(p.heading.indexOf(',') + 1).trim());
  const spot = p.rider(n);
  bed.rider(spot.x, spot.y);
  p.setup?.(bed, n);
  const name = bed.cards.find((c) => c.heading === p.heading)!.name;
  const first = new Map<number, { phase: string; tick: number; liveAt: number; neutral: boolean }>();
  const live = new Set<number>();
  const note = (): void => {
    for (const h of bed.hazards()) {
      if (h.attack !== name) continue;
      if (!first.has(h.id)) first.set(h.id, { phase: h.phase, tick: bed.state.clock.tick, liveAt: h.liveAt, neutral: h.effect === 'none' });
      if (h.phase === 'live' && h.effect !== 'none') live.add(h.id);
    }
  };
  const at = start(bed, p.heading);
  note();
  runOut(bed, at, note);
  const seen = [...first.values()];
  const marks = seen.filter((s) => s.phase === 'tell' && !s.neutral);
  return { marks: marks.length, before: marks.every((s) => s.liveAt > s.tick), hurt: live.size, neutral: seen.filter((s) => s.neutral).length, did: bed.links.length + bed.children.length };
}

describe('M9: a named elite\'s card lays the ground mark its plan line names before the hit, and none where it says none', () => {
  const laid = new Map<string, Laid>();
  for (const p of PLAYS) {
    const plan = attackCardLaysMark('elites', p.heading);
    it(`M9: ${p.heading}: ${plan ? 'a mark before the hit' : 'no mark'}`, () => {
      const got = play(p);
      laid.set(p.heading, got);
      if (plan) {
        expect(got.marks).toBeGreaterThan(0);
        expect(got.before, 'every mark lies before it is live').toBe(true);
        expect(got.hurt, 'what hurts was warned: nothing live that was not first seen in its tell').toBeLessThanOrEqual(got.marks);
      } else {
        // The card was played (a link, a birth or a neutral cue), no danger mark lay and nothing of it hurt.
        expect(got.did + got.neutral).toBeGreaterThan(0);
        expect(got.marks).toBe(0);
        expect(got.hurt).toBe(0);
      }
    });
  }

  it('M9: the count of the elites\' cards with a ground mark and without, each beside the plan\'s', () => {
    // The cards played are the data's cards of the set, each once.
    expect(PLAYS.map((p) => p.heading)).toEqual(attackCardsOf('elites').map((c) => c.card));
    const withMark = PLAYS.filter((p) => (laid.get(p.heading)?.marks ?? 0) > 0).length;
    const without = PLAYS.filter((p) => laid.get(p.heading)?.marks === 0).length;
    const planWith = PLAYS.filter((p) => attackCardLaysMark('elites', p.heading)).length;
    const planWithout = PLAYS.length - planWith;
    console.log(`M9: the named elites' hand: with a ground mark ${withMark} (the plan's ${planWith}), without ${without} (the plan's ${planWithout}); ${PLAYS.length} cards played, the set elites of pipeline/GROUND-MARKS.tsv, each in the hand's bed`);
    expect([withMark, without]).toEqual([planWith, planWithout]);
  });
});
