// THE CAPTAIN'S RALLY BEGUN UNDER THE TOP HUD STRIP, IN THE REAL MODULE: AS BUILT, IT BEGINS (the keeper's row
// O1035: "The Rally begun under the strip is not bound"; the manager's BUILD-44 of Dec 4, 2026, 3:30 AM MT, 1:
// "(a), THE RALLY UNDER THE STRIP: NOT BOUND"; "A support cast is no attack attempt. Nothing is built for it").
// No test of main played it on the real hand: tests/sim/enemies/strip-guard.test.ts holds at the Host alone
// that "a card that lays none (a support cast) ... [is] not bound". This file plays the Ironclad Captain.
//
// THE PLAN: game-plan/ENEMIES-behaviours.md l.37 ("A tell starts only when the full hurt shape is readable
// ... Attack attempts blocked by walls, obscured by UI, or denied room do not enter wind-up") binds an attack
// and a hurt shape; l.38 ("Non-damaging buffs count while announced, not while their links sit on screen").
// game-plan/ENEMIES-elites.md l.43 (the Rally's Tell: "No red danger mark. Broken warm bone-gold circle,
// radius 3.00 L"), l.45 (its Strike: "zero direct damage"; "bone-gold links snap to up to 6 targets";
// "linked regulars rise taller with a ragged bone-gold pennant above their shoulders").
//
// WHAT IS HELD, at the view of 1 and at each closer view the data names (the strip is of the view):
//   1. UNDER THE STRIP: the Captain's middle on the strip's lower line, a walking regular of his land inside
//      the Rally's reach, the rider inside his longest card's range. The Rally is laid and the regular is
//      linked, on ticks where a part of his box is under the strip; the Heavy Cleave, his card that hurts, is
//      never laid there: the guard of l.37 lives in this bed, so the Rally's start is no guard missing.
//   2. THE CONTROL, clear of the strip (its lower line his own radius above his box), all else the same: the
//      Rally and the Heavy Cleave are both laid.
//   3. WHAT OF THE TELL IS TO BE READ THERE: the ring is the neutral mark `aura` on a hazard that hurts
//      nobody, and it reaches below the strip's line by the Rally's whole reach (read off the hazard).
// PICK of the test's writer, for the lead to rule (D's word of 9:50 AM MT, Dec 10, 2026: "what the cure IS
// (a tell under the HUD) is felt outside my piece, so your pick with its plan line goes to the lead"): NOT
// BOUND stands as BUILD-44 said it, and nothing is built: l.37 binds an attack attempt and a hurt shape, and
// the Rally is neither (l.43, l.45); what it changes is read off the regulars (the links and the pennants of
// l.45), which stand where the regulars stand. To undo: a Rally that waits while a part of its body's box is
// under the strip, in ./play.ts where a card takes its place, with clause 1's first half turned about.
// NOT HELD: a Captain off the screen above the top, whose whole ring is hidden (no line of the plan names a
// support cast's source off screen: l.37 says it of "regular attack"); how often a ride meets the case
// (floor reader 7's count, 82 of 455 tells, STATED, is the enemies' builder's to land).
// The Captain and the regular are held where they are put (slowMult none): the test's hand, so that the
// case stands for the whole watch. No number of the game is typed: each is read by its name.
import { describe, expect, it, vi } from 'vitest';
import { setViewBase } from '../../../../src/sim/contract/index';
import type { Enemy, Hazard } from '../../../../src/sim/contract/index';
import { eliteCards, eliteHas, eliteNumber } from '../../../../src/sim/enemies/elites/index';
import { VIEW_OF_ONE, closerViews, hazardsOf, makeBed } from '../driver';
import type { Bed } from '../driver';
import { half, idByName } from './bed';
import { REAL_LOOP_MS } from './real-loop';

/**
 * The time limit of every test of this file that names none beside its own title: the real loop's, a named
 * number of its own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT: none stands on vitest's own; the keeper's
 * row O3634). No number of the game.
 */
vi.setConfig({ testTimeout: REAL_LOOP_MS });

const probe = makeBed(undefined, VIEW_OF_ONE);
const all = eliteCards((s) => probe.ctx.ticks(s), probe.data.stepHz);
const RALLY = all.find((c) => c.heading === 'Shield-Wall Rally, Ironclad Captain')!;
const HIS = all.filter((c) => c.elite === RALLY.elite);
const CLEAVE = HIS.find((c) => c.heading === 'Heavy Cleave, Ironclad Captain')!;
/** The longest range of his cards: the rider stands inside it. */
const FAR = Math.max(...HIS.filter((c) => eliteHas(c.heading, 'range_L')).map((c) => eliteNumber(c.heading, 'range_L')));
/** A walking regular of his land (ENEMIES-elites.md l.42; tests/sim/enemies/elites/rallies.test.ts holds its gait). */
const WALKER = 'Boar Raider';
/** The views: the view of 1, then each closer view the data names. */
const VIEWS = [VIEW_OF_ONE, ...closerViews(probe.data)];
/** Counts of the test: none of a thing, one of it. No number of the game. */
const NONE = 0;
const ONE = 1;
/** Where the strip's lower line stands by his radius: below the top of his box, and clear above it. */
const UNDER = ONE;
const CLEAR = -ONE;

interface Seen {
  /** The first tick a hazard of the Rally stood, and the hazard as it stood then; null for none in the watch. */
  rally: { tick: number; ring: Hazard } | null;
  /** The first tick a hazard of the Heavy Cleave stood; null for none in the watch. */
  cleave: number | null;
  /** The first tick the regular was linked; null for none in the watch. */
  linked: number | null;
  /** Whether a part of the Captain's box was under the strip on every tick of the watch. */
  under: boolean;
  /** The strip's lower line on the ground. */
  line: number;
  e: Enemy;
}

/**
 * The Captain above a rider who stands, inside his longest range; the strip's lower line `over` of his radius
 * below the top of his box (under nought: clear above it); a walker beside and behind him, half the Rally's
 * reach away. Watched for the sum of his cards' cooldowns, as rallies.test.ts watches.
 */
function watched(view: number, over: number): Seen {
  const bed: Bed = makeBed(undefined, view);
  const rider = bed.state.rider.pos;
  const e = bed.put(idByName(RALLY.elite).id, 'namedElite', { x: rider.x, y: rider.y - half(FAR) });
  e.slowMult = NONE;
  const v = bed.state.view;
  const line = e.pos.y - e.radius + over * e.radius;
  const hudTop = (line - (v.y - half(v.h))) / v.zoom;
  expect(hudTop, 'the strip has a height').toBeGreaterThan(NONE);
  expect(hudTop, 'the strip ends above the rider').toBeLessThan(half(v.base.h));
  setViewBase(bed.state, v.base.w, v.base.h, hudTop);
  const side = half(RALLY.rally!.reach);
  const walker = bed.put(idByName(WALKER).id, 'regular', { x: e.pos.x + side, y: e.pos.y - half(side) });
  walker.slowMult = NONE;
  const seen: Seen = { rally: null, cleave: null, linked: null, under: true, line, e };
  bed.step(HIS.reduce((sum, c) => sum + c.cooldown, NONE), () => {
    const tick = bed.state.clock.tick;
    // The test's own measure of "a part of his box under the strip": up is the lesser y.
    if (!(e.pos.y - e.radius < line)) seen.under = false;
    for (const h of hazardsOf(bed, e)) {
      if (h.card === RALLY.heading && seen.rally === null) seen.rally = { tick, ring: structuredClone(h) };
      if (h.card === CLEAVE.heading && seen.cleave === null) seen.cleave = tick;
    }
    const until = walker.ai['rallyUntil'];
    if (seen.linked === null && typeof until === 'number' && until > tick) seen.linked = tick;
  });
  return seen;
}

describe('the Captain\'s Rally begun under the top HUD strip, in the real module (ENEMIES-behaviours.md l.37, l.38; ENEMIES-elites.md l.43, l.45; the keeper\'s row O1035; BUILD-44, 1 (a): NOT BOUND)', () => {
  it('the data names a closer view, and the Captain has the Rally and a card that hurts with a range', () => {
    expect(VIEWS.length).toBeGreaterThan(ONE);
    expect(RALLY.rally).toBeDefined();
    expect(CLEAVE).toBeDefined();
    expect(FAR).toBeGreaterThan(NONE);
  });

  for (const view of VIEWS) {
    it(`view ${view}: under the strip the Rally is laid and the walker linked, and the Heavy Cleave is never laid there`, { timeout: REAL_LOOP_MS }, () => {
      const seen = watched(view, UNDER);
      expect(seen.under, 'a part of his box is under the strip on every tick of the watch').toBe(true);
      expect(seen.rally, 'the Rally is laid').not.toBeNull();
      expect(seen.linked, 'the walker is linked').not.toBeNull();
      expect(seen.linked!).toBeGreaterThan(seen.rally!.tick);
      expect(seen.cleave, 'the Heavy Cleave is not laid under the strip').toBeNull();
    });

    it(`view ${view}: the control, clear of the strip: the Rally and the Heavy Cleave are both laid`, { timeout: REAL_LOOP_MS }, () => {
      const seen = watched(view, CLEAR);
      expect(seen.under).toBe(false);
      expect(seen.rally, 'the Rally is laid').not.toBeNull();
      expect(seen.linked, 'the walker is linked').not.toBeNull();
      expect(seen.cleave, 'the Heavy Cleave is laid').not.toBeNull();
    });

    it(`view ${view}: the ring of a Rally begun under the strip hurts nobody, prints the neutral aura, and reaches below the strip's line by the Rally's reach`, { timeout: REAL_LOOP_MS }, () => {
      const seen = watched(view, UNDER);
      const ring = seen.rally!.ring;
      expect(ring).toMatchObject({ phase: 'tell', effect: 'none', raw: NONE });
      expect(ring.mark?.kind).toBe('aura');
      expect(ring.shape).toEqual({ kind: 'circle', x: seen.e.pos.x, y: seen.e.pos.y, r: RALLY.rally!.reach });
      const circle = ring.shape as { y: number; r: number };
      // His middle stands on the line: the ring's lowest point is its whole reach below it.
      expect(circle.y + circle.r - seen.line).toBeCloseTo(RALLY.rally!.reach);
      expect(RALLY.rally!.reach).toBeGreaterThan(seen.e.radius);
    });
  }
});
