// The Gloaming Queen's fight as a whole (game-plan/ENEMIES-lords.md l.550 to l.560): the tests every lord is
// put to (lord-suite.ts), with a rider who answers her cards by riding, at his plain speed, to the nearest
// place the plan counts as safe.
import { vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { wholeOf } from '../../../../src/sim/contract/index';
import type { AnyShape, Enemy, Vec } from '../../../../src/sim/contract/index';
import type { LordOwn } from '../../../../src/sim/boss/lords/index';
import { along, inShape, toWall } from '../../../../src/sim/boss/lords/geometry';
import { hazards, kit, lordBody, rideTo } from './helpers';
import type { LordFixture } from './helpers';
import { held, lordSuite } from './lord-suite';
import { LORDS_FILE, NUM, ROOT } from './plan-lords';

/**
 * The time limit of one test of this file that names none of its own, in the machine's milliseconds (the
 * lead's rule of Dec 4, 2026, 1:22 AM MT: "at least 240,000 for a test that rides the real loop ...; none
 * stands on vitest's own 5,000").
 * PICK (no line of the plan): the least the rule names. MEASURED Dec 4, 2026, 2:15 to 2:39 AM MT, in a whole
 * npm test: this file's longest test took 251 ms. A limit of the clock only: no rule of the game reads it
 * and no expect is moved.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

/** The fineness of the rider's search for a place: a fineness of the test, no number of the game. */
const SPOKES = 48;
const RINGS = 64;
/** The fineness of the search for a bearing, and the rider's step off her edge (lord-suite's own): of the test. */
const BEARINGS = 720;
const STEP = 1;

/**
 * The line the table of the fight tempo times G2 on (l.765 "Full-length travel is assumed for capped attacks,
 * except G2 uses an 8 L reference line"), in L: her strike lasts the marked length divided by the ribbon's
 * pace (l.578), so the table's loop is the loop of a line of this length and of no other.
 */
function referenceLine(): number {
  const text = readFileSync(join(ROOT, LORDS_FILE), 'utf8');
  const m = new RegExp(`except G2 uses an ${NUM} L reference line`).exec(text);
  if (!m) throw new Error(`${LORDS_FILE}: the fight tempo names no reference line of G2`);
  return Number(m[1]);
}

/**
 * Where the rider stands through the loop the table times: a step from her edge, on the bearing whose line
 * from her front foot to the rim is the nearest to the table's reference line.
 */
function onTheReferenceLine(): (f: LordFixture) => void {
  const reference = referenceLine();
  return (f) => {
    const ring = f.state.boss!.ring!;
    const body = lordBody(f);
    let best = 0;
    let off = Infinity;
    for (let i = 0; i < BEARINGS; i++) {
      const a = (Math.PI * 2 * i) / BEARINGS;
      const d = Math.abs(toWall(ring, along(body.pos, a, body.hurtRadius), a) - reference);
      if (d < off) { off = d; best = a; }
    }
    rideTo(f, held(f, along(body.pos, best, body.hurtRadius + STEP)));
  };
}

/**
 * A rider who reads the marks when a tell starts and rides, at knight_ride_speed_L_s and no faster, to the
 * nearest place boss_safe_gap_L / 2 clear of every mark of the card (what l.30 counts as safe), clear of the
 * lord's body and inside the wall; he holds it through the strike.
 */
function answering(): (f: LordFixture, o: LordOwn, body: Enemy) => Vec | null {
  let key = '';
  let goal: Vec | null = null;
  return (f, o, body) => {
    const k = kit(f);
    const ring = f.state.boss!.ring!;
    const rider = f.state.rider.pos;
    const now = `${o.phase}/${o.loop}/${o.slot}/${o.card}/${o.fallback}`;
    if (now !== key && o.step === 'tell') {
      key = now;
      // Her copies are no marks (l.578 "A copy has no collision and no damage"): he reads the marks alone.
      // PICK (CONTRACT 3C, wholeOf): he takes a hole for no shelter, which is wrong toward danger only; no lord lays one.
      const marks: AnyShape[] = hazards(f).map((h) => wholeOf(h.shape));
      const safe = (p: Vec): boolean =>
        Math.hypot(p.x - ring.x, p.y - ring.y) <= ring.r - k.wayOutClearL / 2
        && Math.hypot(p.x - body.pos.x, p.y - body.pos.y) >= body.radius + k.wayOutClearL / 2
        && marks.every((s) => !inShape(s, p, k.safeGapL / 2));
      goal = null;
      if (safe(rider)) goal = { ...rider };
      for (let i = 1; i <= RINGS && goal === null; i++) {
        for (let j = 0; j < SPOKES && goal === null; j++) {
          const a = (Math.PI * 2 * j) / SPOKES;
          const p = { x: rider.x + (Math.cos(a) * ring.r * i) / RINGS, y: rider.y + (Math.sin(a) * ring.r * i) / RINGS };
          if (safe(p)) goal = p;
        }
      }
      if (goal === null) throw new Error(`${o.card} left the rider no place the plan counts as safe`);
    }
    if (goal === null) return null;
    const away = Math.hypot(goal.x - rider.x, goal.y - rider.y);
    const stride = k.rideLs / f.data.stepHz;
    if (away <= stride) return goal;
    return { x: rider.x + ((goal.x - rider.x) / away) * stride, y: rider.y + ((goal.y - rider.y) / away) * stride };
  };
}

lordSuite({ land: 7, section: 'Gloaming Glade: The Gloaming Queen', name: 'The Gloaming Queen', answer: answering(), stand: onTheReferenceLine() });
