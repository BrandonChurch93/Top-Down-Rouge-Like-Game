// The sight of a card (the manager's BUILD-31, item 7c): "An attack's sight is cut only by what would clip that
// attack, never by a pillar or a prop; the same test is owed on the four cards whose When names a sightline
// (ENEMIES-elites.md l.140, l.338, l.404, l.483)", beside the two that had it (l.85, l.283). What clips an
// attack: "danger marks and projectiles clip strictly at solid boundary walls (plus LA4 Sand Ridges for
// floor-level shots), never at field pillars" (l.20); a pillar and a prop "stop no shot, mark or weapon" (LR71).
// Every place below is made of the card's own numbers, read by their keys; no size is typed.
import { describe, expect, it, vi } from 'vitest';
import { enemyCards } from '../../../../src/data/index';
import { GATE_PASSER } from '../../../../src/sim/contract/index';
import type { Barrier, Solid, SolidClass } from '../../../../src/sim/contract/index';
import { eliteCards, eliteHas, eliteNumber } from '../../../../src/sim/enemies/elites/index';
import { half, makeEliteBed, NEVER, runOut, start } from './bed';
import type { EliteBed } from './bed';

/**
 * The time limit of every test of this file that names none beside its own title, in the machine's
 * milliseconds: a named number of its own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT: none stands on
 * vitest's own; the keeper's row O3634). No test of this file rides the real loop. No number of the game.
 */
const FILE_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const probe = makeEliteBed('Houndmaster');
const all = eliteCards((s) => probe.ctx.ticks(s), probe.data.stepHz);

// The six cards whose When names a sight, each with its plan line.
const SIGHT: [string, number][] = [
  ['Chain-Collar Lash, Houndmaster', 85],
  ['Crossed Hex-Wands, Elder Briar Witch', 140],
  ['Sunburst Split-Orb, Sun-Priestess', 283],
  ['Crystal Hail Fan, Blizzard Caller', 338],
  ['Tri-Orb Barrage, Brimstone Warlock', 404],
  ['Armillary Ring-Volley, Armillary Countess', 483],
];
const headings = SIGHT.map((s) => s[0]);
const cardOf = (heading: string) => all.find((c) => c.heading === heading)!;
/** True for a card whose attack is a shot: a Sand Ridge clips it as a wall does (l.20). */
const isShot = (heading: string): boolean => cardOf(heading).acts[0]!.marks.some((m) => m.form === 'shot');

interface Lay { bed: EliteBed; at: number; d: number }

/** The card's elite at the middle of the ground, the rider straight ahead in the middle of the card's range, no solid on the field. */
function lay(heading: string): Lay {
  const card = cardOf(heading);
  const bed = makeEliteBed(card.elite);
  bed.state.field.solids = [];
  delete bed.state.field.barriers;
  const at = bed.cards.findIndex((c) => c.heading === heading);
  const bag = bed.bag();
  bag.cds = bag.cds.map((_, i) => (i === at ? 0 : NEVER));
  const from = eliteHas(heading, 'rangeFrom_L') ? eliteNumber(heading, 'rangeFrom_L') : 0;
  const d = half(from + eliteNumber(heading, 'range_L'));
  bed.rider(d, 0);
  return { bed, at, d };
}

/** The radius of the things set between the two: the rider's own hurt radius, a size the data names. */
const size = (bed: EliteBed): number => bed.data.number('rider_hurt_radius_L');
/** A solid of a class on the middle of the line from the body to the rider, `off` L to its side. */
const between = (l: Lay, cls: Exclude<SolidClass, 'barrier'>, off = 0): Solid => ({ id: 0, class: cls, shape: { kind: 'circle', x: half(l.d), y: off, r: size(l.bed) }, ...(cls === 'gate' ? { passableBy: GATE_PASSER } : {}) });
const ridge = (l: Lay, stopsShots: boolean): Barrier => ({ id: 0, class: 'barrier', shape: { kind: 'circle', x: half(l.d), y: 0, r: size(l.bed) }, until: NEVER, owner: 'field', ...(stopsShots ? { stopsShots } : {}) });

/** One tick: true when the card began on it. */
function begins(l: Lay): boolean {
  l.bed.step();
  return l.bed.bag().card === l.at;
}

describe('the sight of a card: cut by what would clip its attack, never by a pillar or a prop (BUILD-31, 7c)', () => {
  it('the six cards are the ones whose When line in the data names a sight, and no other card of the hand asks one', () => {
    const named = enemyCards.filter((c) => all.some((a) => a.heading === c.heading) && /sight/.test(c.fields['When']?.raw ?? '')).map((c) => c.heading);
    expect(named.sort()).toEqual([...headings].sort());
    expect(all.filter((c) => c.sight).map((c) => c.heading).sort()).toEqual([...headings].sort());
    for (const [heading, line] of SIGHT) expect(cardOf(heading).line, heading).toBeLessThan(line);
  });

  it('five of the six are shots and one is a lash', () => {
    expect(headings.filter(isShot).length).toBe(headings.length - 1);
    expect(cardOf(headings.find((h) => !isShot(h))!).form).toBe('lash');
  });

  describe.each(SIGHT)('%s (l.%i)', (heading) => {
    it('begins with nothing between the body and the rider', () => {
      expect(begins(lay(heading))).toBe(true);
    });

    // A gate is as the wall (./walls.test.ts, its head: ENEMIES-elites.md l.20, BALANCE-feel.md l.307, the
    // contract's table): what would end the attack cuts its sight.
    it.each(['wall', 'gate'] as const)('a %s between the two: it does not begin and lays nothing; it gone, it begins', (cls) => {
      const l = lay(heading);
      l.bed.state.field.solids = [between(l, cls)];
      expect(begins(l)).toBe(false);
      expect(l.bed.hazards().length).toBe(0);
      l.bed.state.field.solids = [];
      expect(begins(l)).toBe(true);
    });

    it.each(['pillar', 'small', 'medium', 'long'] as const)('a %s between the two cuts no sight: it begins', (cls) => {
      const l = lay(heading);
      l.bed.state.field.solids = [between(l, cls)];
      expect(begins(l)).toBe(true);
    });

    it('the body\'s own way to the rider shut and no wall between: it begins (the sight is the attack\'s, not the body\'s)', () => {
      const l = lay(heading);
      l.bed.wall = half(l.d);
      expect(l.bed.host.way(l.bed.e, l.d, 0)).toBeLessThan(1);
      expect(begins(l)).toBe(true);
    });

    it('a wall beside the centre line, clear of it: it begins', () => {
      const l = lay(heading);
      l.bed.state.field.solids = [between(l, 'wall', size(l.bed) + size(l.bed))];
      expect(begins(l)).toBe(true);
    });

    it('a thing laid for a time that stops shots (a Sand Ridge) cuts the sight of a shot and not of a lash; one that stops none cuts no sight', () => {
      const shut = lay(heading);
      shut.bed.state.field.barriers = [ridge(shut, true)];
      expect(begins(shut)).toBe(!isShot(heading));
      const open = lay(heading);
      open.bed.state.field.barriers = [ridge(open, false)];
      expect(begins(open)).toBe(true);
    });
  });
});

// "before Orb 2 and Orb 3 lock, re-check sightline, range and `EscapeGap` 2.1 L (abort remaining orbs if blocked
// or if Warlock dies ...)" (l.404).
describe('Tri-Orb Barrage, Brimstone Warlock (l.404): the sightline is asked again before Orb 2 and Orb 3 lock', () => {
  const heading = 'Tri-Orb Barrage, Brimstone Warlock';
  /** The shots laid on a ride on which `cls` rises between the two once `after` orbs are laid. */
  const ride = (cls: Exclude<SolidClass, 'barrier'> | null, after: number): { shots: number; end: number; last: number } => {
    const l = lay(heading);
    const at = start(l.bed, heading);
    const seen = runOut(l.bed, at, () => {
      const shots = l.bed.state.hazards.filter((h) => h.own['form'] === 'shot').length;
      if (cls !== null && l.bed.bag().act === after - 1 && shots > 0 && l.bed.state.field.solids!.length === 0) l.bed.state.field.solids = [between(l, cls)];
    });
    const shots = seen.laid.filter((s) => s.form === 'shot');
    return { shots: shots.length, end: seen.end, last: shots[shots.length - 1]!.liveAt };
  };
  const orbs = cardOf(heading).acts.length;

  it('with nothing between, every orb is laid', () => {
    expect(ride(null, 1).shots).toBe(orbs);
  });

  it.each([['wall', 1], ['wall', 2], ['gate', 1], ['gate', 2]] as const)('a %s that rises between the two after orb %i: no further orb is laid, and the recovery follows', (cls, after) => {
    const cut = ride(cls, after);
    expect(cut.shots).toBe(after);
    expect(cut.end).toBeGreaterThan(cut.last);
    expect(cut.end).toBeLessThan(ride(null, 1).end);
  });

  it.each([1, 2])('a pillar that rises between the two after orb %i aborts nothing: every orb is laid', (after) => {
    const whole = ride(null, 1);
    const pillar = ride('pillar', after);
    expect(pillar.shots).toBe(orbs);
    expect(pillar.end).toBe(whole.end);
  });
});
