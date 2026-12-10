// NO CHARGING WHILE TURNING A BLIND CORNER (row O34, the Charger's clause; game-plan/ENEMIES-behaviours.md
// l.201, the Telegraphed Charger: "Follow the rider and align on its last visible straight route; no charging
// while turning a blind corner"; l.205, the Ram's When: "with a straight passable lane").
//
// WHAT STOOD BEFORE (src/sim/enemies/charger.ts l.3, its own words): the clause was named NOT BUILT, "the
// state holds no sight line". The state holds the field's solids now (State.field.solids, the contract's
// firstHit), and the Ram asks its whole lane passable from the body's feet at the rider (charger.ts, think:
// host.way over the lane's length), so a solid that cuts the straight line from the feet to the rider cuts
// the lane too. This file holds the clause on the real module with a real solid of the field: it was green
// before a line of src moved (MEASURED), so no red first is possible; what moves in src is the comment.
// The test is not about the view: its bed lies at a view of one by name. No number of the game is typed.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { firstHit, solidCircle, solidsOf } from '../../../src/sim/contract/index';
import type { Enemy, Hazard, Solid } from '../../../src/sim/contract/index';
import { bodyId } from '../../../src/sim/enemies/index';
import { num } from '../../../src/sim/enemies/reads';
import { VIEW_OF_ONE, hazardsOf, makeBed } from './driver';
import type { Bed } from './driver';

/** The time limit of a test of this file, in the machine's milliseconds: it reads the pack and steps a bed; no number of the game. */
const LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: LIMIT_MS });

const RAM = 'Ram, Telegraphed Charger';
const LAND = 'LA1';
const BODY = 'Battering Rammer';
/** Counts of the tests, no number of the game. */
const NONE = 0;
const TWICE = 2;

const nameOf = (heading: string): string => heading.split(',')[NONE]!.trim();
/** The middle of the Ram's band, where its When holds. */
const mid = (): number => (num(RAM, 'rangeFrom_L') + num(RAM, 'range_L')) / TWICE;
/** The Ram's lanes of a body that are not spent. */
const rams = (bed: Bed, e: Enemy): Hazard[] => hazardsOf(bed, e).filter((h) => h.attack === nameOf(RAM) && h.phase !== 'spent');
/** Whether a solid of the field cuts the straight line from the body's feet to the rider. */
const cut = (bed: Bed, e: Enemy): boolean => firstHit(solidsOf(bed.state), e.pos.x, e.pos.y, bed.state.rider.pos.x, bed.state.rider.pos.y) !== null;
/** The ticks in which a ready Charger in its band begins a Ram: the grace of its arrival, its cooldown and its tell, by their names. */
const bound = (bed: Bed): number => bed.ctx.ticks(settingNumber('arrival_grace_s')) + bed.ctx.ticks(num(RAM, 'cooldown_s')) + bed.ctx.ticks(num(RAM, 'tell_s'));

/**
 * A Charger in the middle of its band beside the rider, and a pillar twice as wide as the body on the line
 * between them when asked: wider than the body, so that the two feelers at the body's sides meet it
 * (src/sim/enemies/index.ts, wayRound; BALANCE-feel.md l.331) and the body turns round it.
 */
function corner(pillar: boolean, held: boolean): { bed: Bed; e: Enemy } {
  const bed = makeBed(undefined, VIEW_OF_ONE);
  const rider = bed.state.rider.pos;
  const e = bed.put(bodyId(bed.data, LAND, BODY), 'regular', { x: rider.x + mid(), y: rider.y });
  if (held) e.slowMult = NONE;
  const solid: Solid = { id: NONE, class: 'small', shape: solidCircle((e.pos.x + rider.x) / TWICE, rider.y, e.radius * TWICE) };
  bed.state.field.solids = pillar ? [solid] : [];
  return { bed, e };
}

describe('the Telegraphed Charger: no charging while turning a blind corner (ENEMIES-behaviours.md l.201, l.205)', () => {
  it('a Charger in its band with nothing between it and the rider begins its Ram', () => {
    const { bed, e } = corner(false, true);
    let began = false;
    bed.step(bound(bed), () => { began = began || rams(bed, e).length > NONE; });
    expect(began).toBe(true);
  });

  it('a Charger held where a pillar cuts its straight line to the rider begins no Ram, however long it is ready', () => {
    const { bed, e } = corner(true, true);
    expect(cut(bed, e)).toBe(true);
    let most = NONE;
    bed.step(bound(bed) * TWICE, () => { most = Math.max(most, rams(bed, e).length); });
    expect(cut(bed, e)).toBe(true);
    expect(most).toBe(NONE);
  });

  it('a Charger that walks round the pillar begins its Ram only on a tick the pillar no longer cuts its line to the rider', () => {
    const { bed, e } = corner(true, false);
    expect(cut(bed, e)).toBe(true);
    const blind: number[] = [];
    let began = NONE;
    let seen = false;
    // The walk round the pillar, then the Ram: a bound of the test, by the card's own names.
    bed.step(bound(bed) * TWICE * TWICE, () => {
      const now = rams(bed, e).length > NONE;
      if (now && !seen) {
        began += 1;
        if (cut(bed, e)) blind.push(bed.state.clock.tick);
      }
      seen = now;
    });
    expect(began).toBeGreaterThan(NONE);
    expect(blind).toEqual([]);
  });
});
