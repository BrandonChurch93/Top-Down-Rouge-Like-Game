// THE UNBROKEN CHARGE TAKES THE WAY OF A THRUST ONCE: THE COUCHED THRUST, A THRUST WITH NO WAY KEPT, AND THE
// COUCHED LANE THAT WAITS.
// The rule: kit/addenda/051-at-a-let-go-his-picture-goes-back-whole-and-a-tell-is-the-firing.md l.29 (rule 5: "a
// weapon fires on the tick its tell is born. What that firing brings, the cut and every shape of it, falls where
// the tell lay and goes the way he had on the tell's tick") and l.31 (rule 7: "nothing is turned after its
// firing"), as the lead ordered for knight_lance.ts on Dec 12, 2026, 12:41 PM MT, wb101, row O1940 ("the lance takes the way once
// on the first tick of the tell and keeps it for the tell, the lane and the burst, as the greatsword does; its
// place still follows the knight (game-plan/BALANCE-weapons.md l.125)").
// THE FAULT (the contract builder's finding of Dec 12, 2026, 1:03 PM MT, tests/sim/integration/charge-roll-
// ride.test.ts): src/sim/weapons/unbroken_charge.ts l.32 took the way anew on every tick of the tell (`tell@`)
// and of the lane (`lane@`), so a way that turned after the tell was born turned both.
// The jab on a standing knight is held in tests/sim/weapons/facing_step.test.ts (the Charge's block). HERE: the
// thrust of a knight who RIDES (the couched thrust), whose way is turned by a told direction
// (game-plan/GAME-PLAN-systems.md l.93; the contract's wayForward: a told direction stands over the direction
// ridden) while he rides on as he rode; the PICK of unbroken_charge.ts for a thrust whose slot holds no kept
// way; and, AS BUILT, the couched lane that waits (`couched@`, phase `armed`), which is no firing and lies on the
// way of the tick (the contract builder, the same mail: "NOT ASKED by the file: the couched lane of phase
// 'armed' (it waits, no firing), which may follow his way as it does").
//
// THE BED: the knight rides straight along the way a run starts, a step's ride a step, by the test's hand; no
// body stands on the field, so no wave is called. Two rides of the same steps are laid side by side: one told
// nothing, one told the way about on one step. The beds stand on the view of 1 BY NAME (helper.ts,
// weaponFixture: BED_VIEW): no test here is about the view. Every loop is a count of ticks. No number of the
// game is typed: every time is read from the shapes the weapon lists, every length from the ride with no turn.
import { describe, expect, it, vi } from 'vitest';
import { stepSeconds } from '../../../src/sim/contract/index';
import type { AnyShape, Vec, WeaponShape } from '../../../src/sim/contract/index';
import { forward, fusionRow, ridden, rowSetting, run, weaponFixture } from './helper';
import type { CheckRow, WeaponFixture } from './helper';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37). The
// tests run the weapons' own step on a bed, not the real loop. No number of the game.
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

const ID = 'unbroken_charge';
const rows = [fusionRow(ID)];

/** The attacks a ride is watched for: the first, a jab (the couch is not yet full), a couched thrust, and the one after it. The test's own count. */
const ATTACKS = 3;
/** What the rounding may leave of a length in L: a bound of the arithmetic, no number of the game. */
const ROUND = 1e-9;
const near = (a: number, b: number): boolean => Math.abs(a - b) <= ROUND * Math.max(1, Math.abs(a), Math.abs(b));

interface Step {
  /** The Charge's shapes listed on this step. */
  shapes: WeaponShape[];
  /** The knight's place on this step. */
  at: Vec;
  /** The step the attack in hand began on, and whether it is a couched thrust. */
  startAt: number;
  couched: boolean;
}

/** The knight is told a direction (the contract's words rider.faceTold and rider.faceToldDir), and rides on as he rode. */
function told(fx: WeaponFixture, d: Vec): void {
  fx.state.rider.faceTold = Math.sign(d.x) as 1 | -1;
  fx.state.rider.faceToldDir = { x: d.x, y: d.y };
}

/**
 * A ride of ATTACKS attacks along the way a run starts, a step at a time. `before(step)` runs before the fire
 * of the step of that number. He moves along the way he had at the ride's start whatever he is told.
 */
function ride(r: CheckRow, before: (step: number, fx: WeaponFixture, way: Vec) => void = () => undefined): { fx: WeaponFixture; way: Vec; steps: Step[] } {
  const fx = weaponFixture(ID, r.rank, r.form);
  const way = { ...forward(fx) };
  const far = fx.state.build.derived.mountSpeed * stepSeconds();
  const period = fx.ctx.ticks(rowSetting('f_unbroken_cooldown_s', r));
  const steps: Step[] = [];
  for (let step = 0; step < period * ATTACKS; step++) {
    const p = fx.state.rider;
    p.prev = { ...p.pos };
    p.pos.x += way.x * far;
    p.pos.y += way.y * far;
    fx.state.view.x += way.x * far;
    fx.state.view.y += way.y * far;
    before(step, fx, way);
    run(fx, 1);
    steps.push({
      shapes: structuredClone(fx.state.shapes.filter((s) => s.weapon === ID)), at: { ...p.pos },
      startAt: fx.slot.own['startAt'] as number, couched: fx.slot.own['couched'] === true,
    });
  }
  return { fx, way, steps };
}

/** The first couched thrust of a ride: the step it began on, and the steps its tell and its lane are listed on. */
function couchedThrust(steps: Step[]): { start: number; tell: number[]; lane: number[] } {
  const start = steps.find((s) => s.couched)!.startAt;
  const of = (phase: WeaponShape['phase']): number[] => steps.flatMap((s, i) => (s.startAt === start && s.shapes.some((w) => w.phase === phase && w.shape.kind === 'capsule') ? [i] : []));
  return { start, tell: of('tell'), lane: of('live') };
}

/** The one capsule of a phase a step lists. */
function capsule(s: Step, phase: WeaponShape['phase']): Extract<AnyShape, { kind: 'capsule' }> {
  const found = s.shapes.filter((w) => w.phase === phase && w.shape.kind === 'capsule');
  const shape = found[0]?.shape;
  if (found.length !== 1 || shape === undefined || shape.kind !== 'capsule') throw new Error(`a step lists ${found.length} capsules of the phase ${phase}`);
  return shape;
}

/** The way a lane runs from its start, of its own length. */
const runs = (c: { x0: number; y0: number; x1: number; y1: number }): Vec => ({ x: c.x1 - c.x0, y: c.y1 - c.y0 });
const same = (a: Vec, b: Vec): boolean => near(a.x, b.x) && near(a.y, b.y);
const about = (a: Vec, b: Vec): boolean => near(a.x, -b.x) && near(a.y, -b.y);
/** `a` runs the way against `b`: the way is asked, not the far end. */
const against = (a: Vec, b: Vec): boolean => near(a.x * b.y - a.y * b.x, 0) && a.x * b.x + a.y * b.y < 0;

describe('unbroken_charge.ts: a couched thrust keeps the way it had on the first tick of its tell (the lead\'s wb102, Dec 12, 2026, 2:23 PM MT, his row O1940; kit/addenda/051, rules 5 and 7; the contract builder\'s finding of Dec 12, 2026, 1:03 PM MT)', () => {
  for (const r of rows) {
    it(`${r.label}: the bed: the ride's second attack is a couched thrust with a tell from its first step and a lane after it`, () => {
      const p = ride(r);
      const c = couchedThrust(p.steps);
      expect(p.steps[0]!.couched).toBe(false);
      expect(c.start).toBeGreaterThan(0);
      expect(c.tell[0]).toBe(c.start);
      expect(c.lane.length).toBeGreaterThan(1);
      expect(c.lane[0]).toBe(c.tell.at(-1)! + 1);
      // The lane runs along the way he rides.
      const lane = runs(capsule(p.steps[c.lane[0]!]!, 'live'));
      expect(near(lane.x * p.way.y - lane.y * p.way.x, 0)).toBe(true);
      expect(lane.x * p.way.x + lane.y * p.way.y).toBeGreaterThan(0);
    });

    it(`${r.label}: told the way about on any step after the first of the tell, to the last of the lane: the tell and the lane run on as in the ride told nothing, from his place`, () => {
      const p = ride(r);
      const c = couchedThrust(p.steps);
      const last = c.lane.at(-1)!;
      for (let on = c.start + 1; on <= last; on++) {
        const t = ride(r, (step, fx, way) => { if (step === on) told(fx, { x: -way.x, y: -way.y }); });
        for (const s of [...c.tell, ...c.lane]) {
          const phase = c.tell.includes(s) ? 'tell' : 'live';
          const was = capsule(p.steps[s]!, phase);
          const now = capsule(t.steps[s]!, phase);
          expect(same(runs(now), runs(was)), `told on step ${on}, step ${s}`).toBe(true);
          expect([now.x0, now.y0], `told on step ${on}, step ${s}`).toEqual([t.steps[s]!.at.x, t.steps[s]!.at.y]);
        }
      }
    });

    it(`${r.label}: told the way about on the first step of the tell: the whole thrust runs the told way, its tell and its lane`, () => {
      const p = ride(r);
      const c = couchedThrust(p.steps);
      const t = ride(r, (step, fx, way) => { if (step === c.start) told(fx, { x: -way.x, y: -way.y }); });
      // Told on a step, he is told from then on: the thrust's every step lies about.
      for (const s of c.tell) expect(against(runs(capsule(t.steps[s]!, 'tell')), runs(capsule(p.steps[s]!, 'tell'))), `step ${s}`).toBe(true);
      for (const s of c.lane) expect(against(runs(capsule(t.steps[s]!, 'live')), runs(capsule(p.steps[s]!, 'live'))), `step ${s}`).toBe(true);
    });

    it(`${r.label}: the thrust after it takes the way anew: told about inside the couched thrust, the next attack's tell runs the told way`, () => {
      const p = ride(r);
      const c = couchedThrust(p.steps);
      const t = ride(r, (step, fx, way) => { if (step === c.start + 1) told(fx, { x: -way.x, y: -way.y }); });
      const next = p.steps.findIndex((s) => s.startAt > c.start);
      expect(next).toBeGreaterThan(c.lane.at(-1)!);
      expect(t.steps[next]!.startAt).toBe(p.steps[next]!.startAt);
      expect(against(runs(capsule(t.steps[next]!, 'tell')), runs(capsule(p.steps[next]!, 'tell')))).toBe(true);
    });
  }
});

describe('unbroken_charge.ts: a thrust whose slot holds no kept way takes the way of the tick (the PICK of unbroken_charge.ts: a state made before the way was kept)', () => {
  for (const r of rows) {
    it(`${r.label}: the kept way taken out of the slot on a step of the tell, and he turned about: the tell lies about on that step, as a thrust did before the way was kept`, () => {
      const stand = (before: (step: number, fx: WeaponFixture) => void): AnyShape[] => {
        const fx = weaponFixture(ID, r.rank, r.form);
        const out: AnyShape[] = [];
        // The knight stands: the first attack is a jab; its tell stands from the first step.
        for (let step = 0; step <= 1; step++) {
          before(step, fx);
          run(fx, 1);
          const tells = fx.state.shapes.filter((s) => s.weapon === ID && s.phase === 'tell');
          expect(tells.length).toBe(1);
          out.push(structuredClone(tells[0]!.shape));
        }
        return out;
      };
      const plain = stand(() => undefined);
      const turned = stand((step, fx) => {
        if (step !== 1) return;
        const way = forward(fx);
        ridden(fx, -way.x, -way.y);
        delete fx.slot.own['way'];
      });
      const [a, b] = [plain[1]!, turned[1]!];
      if (a.kind !== 'capsule' || b.kind !== 'capsule') throw new Error('the Charge lists a tell that is no capsule');
      expect(turned[0]).toEqual(plain[0]);
      expect(about(runs(b), runs(a))).toBe(true);
    });
  }
});

describe('unbroken_charge.ts, AS BUILT: the couched lane that waits (`couched@`, phase `armed`) is no firing and lies on the way of the tick', () => {
  for (const r of rows) {
    it(`${r.label}: told the way about on a step the couched lane waits on, the lane lies about from that step on, from his place`, () => {
      const p = ride(r);
      const armed = (s: Step): boolean => s.shapes.some((w) => w.phase === 'armed' && w.shape.kind === 'capsule');
      const waits = p.steps.flatMap((s, i) => (armed(s) ? [i] : []));
      // The bed: it waits on more than one step of the ride, and the step asked is not its first.
      expect(waits.length).toBeGreaterThan(1);
      const on = waits[1]!;
      const t = ride(r, (step, fx, way) => { if (step === on) told(fx, { x: -way.x, y: -way.y }); });
      for (const s of waits) {
        expect(armed(t.steps[s]!), `step ${s}`).toBe(true);
        const was = capsule(p.steps[s]!, 'armed');
        const now = capsule(t.steps[s]!, 'armed');
        expect([now.x0, now.y0], `step ${s}`).toEqual([t.steps[s]!.at.x, t.steps[s]!.at.y]);
        if (s < on) expect(same(runs(now), runs(was)), `step ${s}`).toBe(true);
        else expect(about(runs(now), runs(was)), `step ${s}`).toBe(true);
      }
    });
  }
});
