// THE KNIGHT'S LANCE TAKES THE WAY ONCE: THE COUCHED THRUST, THE SUNDERLANCE'S BURST, AND A THRUST WITH NO WAY KEPT.
// The rule (the lead's wb101 of Dec 12, 2026, 12:41 PM MT, his row O1940, the keeper's row O3378): "the lance takes the way once
// on the first tick of the tell and keeps it for the tell, the lane and the burst, as the greatsword does; its
// place still follows the knight (game-plan/BALANCE-weapons.md l.125)". Its ground: kit/addenda/051, rule 5 ("a
// weapon fires on the tick its tell is born. What that firing brings, the cut and every shape of it, falls where
// the tell lay and goes the way he had on the tell's tick") and rule 7 ("nothing is turned after its firing").
// THE FAULT (the contract builder's finding of Dec 12, 2026, tests/sim/integration/lance-roll-ride.test.ts):
// src/sim/weapons/knight_lance.ts l.82 took the way anew on every tick of the tell and of the lane, so a way that
// turned after the tell was born turned the tell, the lane and the Sunderlance's burst with it.
// The jab on a standing knight is held in tests/sim/weapons/facing_step.test.ts (the Lance's block). HERE: the
// thrust of a knight who RIDES (the couched thrust and, evolved, the burst at its line's end), whose way is
// turned by a told direction (game-plan/GAME-PLAN-systems.md l.93; the contract's wayForward: a told direction
// stands over the direction ridden) while he rides on as he rode; and the PICK of knight_lance.ts for a thrust
// whose slot holds no kept way.
//
// THE BED: the knight rides straight along the way a run starts, a step's ride a step, by the test's hand; no
// body stands on the field. Two rides of the same steps are laid side by side: one told nothing, one told the
// way about on one step. The beds stand on the view of 1 BY NAME (helper.ts, weaponFixture: BED_VIEW): no test
// here is about the view. Every loop is a count of ticks. No number of the game is typed: every time is read
// from the shapes the weapon lists, every length from the data or from the ride with no turn.
import { describe, expect, it, vi } from 'vitest';
import { stepSeconds } from '../../../src/sim/contract/index';
import type { AnyShape, Vec, WeaponShape } from '../../../src/sim/contract/index';
import { checkRows, forward, ridden, rowSetting, run, still, weaponFixture } from './helper';
import type { CheckRow, WeaponFixture } from './helper';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37). The
// tests run the weapons' own step on a bed, not the real loop. No number of the game.
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

const ID = 'knight_lance';
const rows = checkRows(ID);
const evolved = rows.find((r) => r.form === 'evolved')!;

/** The attacks a ride is watched for: the first, a jab (the couch is not yet full), a couched thrust, and the one after it. The test's own count. */
const ATTACKS = 3;
/** What the rounding may leave of a length in L: a bound of the arithmetic, no number of the game. */
const ROUND = 1e-9;
const near = (a: number, b: number): boolean => Math.abs(a - b) <= ROUND * Math.max(1, Math.abs(a), Math.abs(b));

interface Step {
  /** The Lance's shapes listed on this step. */
  shapes: WeaponShape[];
  /** Where the beat `burst` was said on this step. */
  bursts: Vec[];
  /** The knight's place on this step. */
  at: Vec;
  /** The step the attack in hand began on, and whether it is a couched thrust. */
  startAt: number;
  couched: boolean;
  /** The bodies hit on this step, in the order they were hit. */
  hits: number[];
}

/** The knight is told a direction (the contract's words rider.faceTold and rider.faceToldDir), and rides on as he rode. */
function told(fx: WeaponFixture, d: Vec): void {
  fx.state.rider.faceTold = Math.sign(d.x) as 1 | -1;
  fx.state.rider.faceToldDir = { x: d.x, y: d.y };
}

/**
 * A ride of ATTACKS attacks along the way a run starts, a step at a time. `before(step)` runs before the fire
 * of the step of that number. He moves along the way he had at the ride's start whatever he is told. `lay`
 * lays the ride's bodies before its first step; no body rides with him.
 */
function ride(
  r: CheckRow, before: (step: number, fx: WeaponFixture, way: Vec) => void = () => undefined, lay: (fx: WeaponFixture) => void = () => undefined,
): { fx: WeaponFixture; way: Vec; steps: Step[] } {
  const fx = weaponFixture(ID, r.rank, r.form);
  const way = { ...forward(fx) };
  lay(fx);
  let seen = fx.hits.length;
  const far = fx.state.build.derived.mountSpeed * stepSeconds();
  const period = fx.ctx.ticks(rowSetting('w_lance_cooldown_s', r));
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
    const bursts: Vec[] = [];
    for (const e of fx.ctx.takeEvents()) if (e.type === 'weaponFired' && e.weapon === ID && e.beat === 'burst') bursts.push({ ...e.pos });
    steps.push({
      shapes: structuredClone(fx.state.shapes.filter((s) => s.weapon === ID)), bursts, at: { ...p.pos },
      startAt: fx.slot.own['startAt'] as number, couched: fx.slot.own['couched'] === true,
      hits: fx.hits.slice(seen).map((h) => h.enemyId),
    });
    seen = fx.hits.length;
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
/** `a` runs the way against `b`, of whatever length (the Sunderlance's line ends at the view's edge: the way is asked, not the far end). */
const against = (a: Vec, b: Vec): boolean => near(a.x * b.y - a.y * b.x, 0) && a.x * b.x + a.y * b.y < 0;

describe('knight_lance.ts: a couched thrust keeps the way it had on the first tick of its tell (the lead\'s wb101, Dec 12, 2026, 12:41 PM MT, his row O1940, the keeper\'s row O3378; kit/addenda/051, rules 5 and 7)', () => {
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

describe('knight_lance.ts: the Sunderlance\'s burst lies at the end of the line the thrust kept (BALANCE-weapons.md l.210, l.219; addendum 051, rule 5: "the cut and every shape of it")', () => {
  const r = evolved;

  it('the bed: the evolved row\'s couched thrust shows one burst, a circle, and says the beat `burst` once, on the first step of its lane', () => {
    const p = ride(r);
    const c = couchedThrust(p.steps);
    const shown = p.steps.flatMap((s, i) => (s.startAt === c.start && s.shapes.some((w) => w.shape.kind === 'circle') ? [i] : []));
    const said = p.steps.flatMap((s, i) => (s.startAt === c.start && s.bursts.length > 0 ? [i] : []));
    expect(shown).toEqual([c.lane[0]]);
    expect(said).toEqual([c.lane[0]]);
    expect(p.steps[c.lane[0]!]!.bursts.length).toBe(1);
  });

  it('told the way about on any step after the first of the tell, to the lane\'s first: the burst\'s circle and its beat lie where they lie in the ride told nothing', () => {
    const p = ride(r);
    const c = couchedThrust(p.steps);
    const at = c.lane[0]!;
    const circleOf = (s: Step): AnyShape => s.shapes.find((w) => w.shape.kind === 'circle')!.shape;
    const was = circleOf(p.steps[at]!);
    for (let on = c.start + 1; on <= at; on++) {
      const t = ride(r, (step, fx, way) => { if (step === on) told(fx, { x: -way.x, y: -way.y }); });
      expect(t.steps[at]!.at).toEqual(p.steps[at]!.at);
      expect(circleOf(t.steps[at]!), `told on step ${on}`).toEqual(was);
      expect(t.steps[at]!.bursts, `told on step ${on}`).toEqual(p.steps[at]!.bursts);
    }
  });

  it('a body at the burst\'s middle in the ride told nothing: told the way about on any step after the first of the tell, to the lane\'s first, it is hit on the lane\'s first step as often as in the ride told nothing, by the line and by the burst', () => {
    const p = ride(r);
    const c = couchedThrust(p.steps);
    const at = c.lane[0]!;
    const circle = p.steps[at]!.shapes.find((w) => w.shape.kind === 'circle')!.shape;
    if (circle.kind !== 'circle') throw new Error('the Lance shows no circle');
    let body = -1;
    const lay = (fx: WeaponFixture): void => {
      const from = fx.state.rider.pos;
      body = still(fx, circle.x - from.x, circle.y - from.y).id;
    };
    const count = (s: Step): number => s.hits.filter((id) => id === body).length;
    const plain = count(ride(r, undefined, lay).steps[at]!);
    // The line's end is the burst's middle: the body is hit by the couched thrust and by the burst.
    expect(plain).toBe(1 + 1);
    for (let on = c.start + 1; on <= at; on++) {
      const t = ride(r, (step, fx, way) => { if (step === on) told(fx, { x: -way.x, y: -way.y }); }, lay);
      expect(count(t.steps[at]!), `told on step ${on}`).toBe(plain);
    }
  });
});

describe('knight_lance.ts: a thrust whose slot holds no kept way takes the way of the tick (the PICK of knight_lance.ts: a state made before the way was kept)', () => {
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
      if (a.kind !== 'capsule' || b.kind !== 'capsule') throw new Error('the Lance lists a tell that is no capsule');
      expect(turned[0]).toEqual(plain[0]);
      expect(about(runs(b), runs(a))).toBe(true);
    });
  }
});
