// The Boreal Sweep's live beam is ground, no missile (T53, the red that needs no word).
//
// THE FINDING (the marks painter's mail of Dec 6, 2026, 7:25 AM MT, a code read; the lead's rulings of 8:41
// and 8:56 AM MT: "the red that needs no word (through tell and strike that hazard carries a mark, and its
// shape does not move through the strike), in tests/sim/boss/lords alone"): F1's tell lays its fan with no
// printed footprint, and its strike rewrites the hazard's own shape into the beam, a capsule. A live hazard
// spent by its first hit whose shape is a capsule and which prints nothing is read by the scene as a missile
// (the lead's ruling of Dec 3, 2026, 7:59 AM MT, point 2: "a live `once` capsule with a mark is ground, not a
// missile"), so the fan leaves the ground the tick the beam fires.
//
// THE PLAN: "Tell: 80-degree Cone to 6.5 L, 1.45 s. A 0.75 L bright preview stripe turns from the start edge
// to the stop edge inside the fan" (game-plan/ENEMIES-lords.md l.387); "Strike: ... A 0.75 L wide
// fixed-length beam sweeps the marked angle at steady pace; only the beam hurts" (l.389); "Rider answer: Leave
// the marked fan at the closest side before it sweeps" (l.392); "Every card marks its exact reachable danger"
// (l.31); "Marks never track after lock" (l.28).
//
// WHAT IS HELD: that the hazard prints a footprint, that its shape is the plan's whole fan from the tell's
// first tick, and that neither moves through the tell and the strike while Hazard.shape, the part that hurts,
// is the beam.
//
// THE WORD (T53; the lead's yes to R-SWEEP-3 of Dec 6, 2026, 10:16 AM MT: "when his sha stands, F1's 'cone'
// turns to sweep.beam, red first"; the contract's DANGER_MARK_KINDS, src/sim/contract/types.ts): the mark says
// 'sweep.beam', carries the beam's whole breadth (HazardMark.wide) from the lock, and its fan is the plan's
// own cone from his front foot, so that the contract's rule of a kept mark (frontStrays) is broken on no tick.
// The plan's own fan is that one: "80-degree Cone to 6.5 L" (l.387), "sweeps the marked angle" (l.389).
// In the tell Hazard.shape is not ruled by the contract and is not held here.
//
// WAY A (the lead's ruling of Dec 6, 2026, 11:54 AM MT; the contract's frontStrays): the live beam is the
// rules' lane from the fan's point (geometry.ts, lane), a capsule drawn in at both ends, so its first end
// stands half of mark.wide from the fan's point on the beam's own middle line and its round end begins AT
// the point ("nothing hurts past the card's rectangle", the lead's rule of Dec 3, 2026, 5:27 PM MT).
//
// THE PRINT (the lead's principle of Dec 6, 2026, 11:54 AM MT: "what a player sees printed in the tell
// covers every place the live beam hurts"; its form settled at 11:59 AM MT: mark.shape is the plan's cone,
// the print is that cone widened by half of mark.wide a side, held against the contract's inBeamPrint):
// every place the live beam hurts lies in inBeamPrint of its mark, on every live tick.
//
// No number of the game is typed here: the measures are the plan's own lines (plan-lords.ts).
import { describe, expect, it, vi } from 'vitest';
import { frontStrays, inBeamPrint, markFrontOf } from '../../../../src/sim/contract/index';
import type { Hazard, Shape } from '../../../../src/sim/contract/index';
import { NEAR, enter, hazards, inside, lordFixture, own, radians, tick, until } from './helpers';
import type { LordFixture } from './helpers';
import { take } from './plan-lords';

/** The limit of one test of this file on the machine's own clock, named. Of the test alone. */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const F1 = 'F1. Boreal Sweep, The Winter Sovereign';
/** The Winter Sovereign's land (the fifth lord of the map; sovereign-cards.test.ts). */
const LAND = 5;

type Fan = Shape & { kind: 'sector' };

/** The contract's word of a fan a beam turns across (src/sim/contract/types.ts, DANGER_MARK_KINDS). */
const WORD = 'sweep.beam';
/** The two sides of a beam's middle line: half its breadth lies on each. Of the test alone. */
const SIDES = ['left', 'right'].length;
/** How finely a beam is walked for the places it hurts: steps along it and across it. Of the test alone. */
const ALONG = 64;
const ACROSS = 16;

const [full, reach] = take(F1, 'Tell', '^NUM-degree Cone to NUM L, NUM s\\.');
const [broad] = take(F1, 'Strike', 'A NUM L wide fixed-length beam sweeps the marked angle');

/** The Winter Sovereign at the first tick of F1's tell: his first card as the ring locks. */
function atF1(): { f: LordFixture; h: Hazard } {
  const f = lordFixture({ land: LAND });
  enter(f);
  expect(own(f)).toMatchObject({ step: 'tell', card: 'F1', fallback: false });
  expect(own(f).from).toBe(f.state.clock.tick);
  const marks = hazards(f);
  expect(marks).toHaveLength(1);
  return { f, h: marks[0]! };
}

/** Every tick of the step under way, the hazard handed to `see`; gives the ticks seen. */
function through(f: LordFixture, step: 'tell' | 'strike', see: (h: Hazard, t: number) => void): number {
  until(f, () => own(f).step === step, `the ${step} of F1`);
  let seen = 0;
  while (own(f).step === step && own(f).card === 'F1') {
    const marks = hazards(f);
    expect(marks).toHaveLength(1);
    see(marks[0]!, seen);
    seen += 1;
    tick(f);
  }
  return seen;
}

describe('F1 Boreal Sweep prints its fan under the word of a beam that turns across it', () => {
  it('at the lock the hazard carries the mark sweep.beam', () => {
    const { h } = atF1();
    expect(h.mark?.kind).toBe(WORD);
  });

  it('the word\'s front is a beam, by the contract\'s own function', () => {
    const { h } = atF1();
    expect(markFrontOf(h.mark?.kind ?? '')).toBe('beam');
  });

  it('the mark carries the beam\'s whole breadth from the lock, the plan\'s own', () => {
    const { h } = atF1();
    expect(h.mark?.wide).toBe(broad);
  });

  it('the mark\'s shape is the plan\'s WHOLE fan, its angle and its reach, and no shape shared with the hazard\'s own', () => {
    const { h } = atF1();
    const fan = h.mark?.shape as Fan | undefined;
    expect(fan).toBeDefined();
    expect(fan).not.toBe(h.shape);
    expect(fan!.kind).toBe('sector');
    expect(fan!.halfAngle).toBeCloseTo(radians(full!) / 2);
    expect(fan!.rInner).toBe(0);
    expect(fan!.rOuter).toBe(reach);
  });

  it('on every live tick the beam is the lane from the fan\'s point: its first end half the mark\'s breadth from the point, on its own middle line', () => {
    const { f, h } = atF1();
    const fan = h.mark?.shape as Fan | undefined;
    const half = (h.mark?.wide ?? Number.NaN) / SIDES;
    const off: string[] = [];
    const seen = through(f, 'strike', (now, t) => {
      const b = now.shape;
      if (b.kind !== 'capsule' || fan === undefined) {
        off.push(`tick ${t} of the strike: no beam or no fan`);
        return;
      }
      // From the fan's point to the beam's first end, and the beam's own way.
      const sx = b.x0 - fan.x;
      const sy = b.y0 - fan.y;
      const dx = b.x1 - b.x0;
      const dy = b.y1 - b.y0;
      const long = Math.hypot(dx, dy);
      const start = Math.hypot(sx, sy);
      if (!(Math.abs(start - half) <= NEAR * half)) off.push(`tick ${t} of the strike: the beam's first end stands ${start} from the fan's point, not ${half}`);
      // The point lies on the beam's middle line, behind its first end.
      if (!(Math.abs(sx * dy - sy * dx) <= NEAR * start * long) || !(sx * dx + sy * dy > 0)) off.push(`tick ${t} of the strike: the beam's middle line passes the fan's point by`);
    });
    expect(seen).toBeGreaterThan(0);
    expect(off).toEqual([]);
  });

  it('the mark is from the tell\'s first tick', () => {
    const { f, h } = atF1();
    expect(h.mark?.from).toBe(own(f).from);
  });
});

describe('F1 Boreal Sweep: the mark never tracks after the lock', () => {
  it('through the tell: mark.shape and mark.from are on every tick what they were at the lock', () => {
    const { f, h } = atF1();
    const whole = h.mark === undefined ? undefined : { ...(h.mark.shape as Fan) };
    const from = h.mark?.from;
    const moved: string[] = [];
    const seen = through(f, 'tell', (now, t) => {
      if (now.mark === undefined) moved.push(`tick ${t} of the tell: no mark`);
      else if (JSON.stringify(now.mark.shape) !== JSON.stringify(whole) || now.mark.from !== from) moved.push(`tick ${t} of the tell: the mark moved`);
    });
    expect(seen).toBeGreaterThan(0);
    expect(moved).toEqual([]);
  });

  it('through the strike: mark.shape and mark.from are on every live tick what they were at the lock', () => {
    const { f, h } = atF1();
    const whole = h.mark === undefined ? undefined : { ...(h.mark.shape as Fan) };
    const from = h.mark?.from;
    const moved: string[] = [];
    const seen = through(f, 'strike', (now, t) => {
      if (now.mark === undefined) moved.push(`tick ${t} of the strike: no mark`);
      else if (JSON.stringify(now.mark.shape) !== JSON.stringify(whole) || now.mark.from !== from) moved.push(`tick ${t} of the strike: the mark moved`);
    });
    expect(seen).toBeGreaterThan(0);
    expect(moved).toEqual([]);
  });
});

describe('F1 Boreal Sweep: the part that hurts is the beam, and the beam is ground', () => {
  it('on every live tick Hazard.shape is the beam (a capsule), rewritten tick by tick, while the fan stays in the mark', () => {
    const { f, h } = atF1();
    const fan = { ...(h.shape as Fan) };
    const beams: string[] = [];
    through(f, 'strike', (now) => {
      expect(now.phase).toBe('live');
      expect(now.shape.kind).toBe('capsule');
      beams.push(JSON.stringify(now.shape));
    });
    // The beam turns: no two ticks of the strike hold the same beam.
    expect(new Set(beams).size).toBe(beams.length);
    expect(fan.kind).toBe('sector');
  });

  it('on no live tick is the hazard a capsule spent by its first hit that prints no footprint (the scene\'s missile)', () => {
    const { f } = atF1();
    const missile: string[] = [];
    const seen = through(f, 'strike', (now, t) => {
      const prints = now.mark !== undefined && now.mark.kind !== 'none';
      if (now.phase === 'live' && now.once && now.shape.kind === 'capsule' && !prints) missile.push(`tick ${t} of the strike`);
    });
    expect(seen).toBeGreaterThan(0);
    expect(missile).toEqual([]);
  });
});

describe('F1 Boreal Sweep keeps the contract\'s rule of a mark kept whole while a front hurts inside it', () => {
  it('on every tick of the tell and of the strike the hazard breaks nothing of the rule (frontStrays), and is asked by it', () => {
    const { f } = atF1();
    const faults: string[] = [];
    let asked = 0;
    for (const step of ['tell', 'strike'] as const) {
      through(f, step, (now, t) => {
        if (markFrontOf(now.mark?.kind ?? '') !== null) asked += 1;
        for (const fault of frontStrays(now)) faults.push(`tick ${t} of the ${step}: ${fault}`);
      });
    }
    expect(asked).toBeGreaterThan(0);
    expect(faults).toEqual([]);
  });
});

describe('F1 Boreal Sweep: what the tell prints covers every place the live beam hurts', () => {
  it('on every live tick every place the beam hurts lies in the print of its mark (the contract\'s inBeamPrint), and some lie outside the plain cone: the widening is needed', () => {
    const { f } = atF1();
    const bare: string[] = [];
    let asked = 0;
    let pastCone = 0;
    const seen = through(f, 'strike', (now, t) => {
      const b = now.shape;
      const mark = now.mark;
      if (b.kind !== 'capsule' || mark === undefined) {
        bare.push(`tick ${t} of the strike: no beam or no mark`);
        return;
      }
      const dx = b.x1 - b.x0;
      const dy = b.y1 - b.y0;
      const long = Math.hypot(dx, dy);
      const ux = dx / long;
      const uy = dy / long;
      // A grid over the beam's whole box, round ends and all; only the places the rules' own shape holds are asked.
      for (let i = 0; i <= ALONG; i++) {
        const a = -b.r + ((long + b.r + b.r) * i) / ALONG;
        for (let j = 0; j <= ACROSS; j++) {
          const c = -b.r + ((b.r + b.r) * j) / ACROSS;
          const p = { x: b.x0 + ux * a - uy * c, y: b.y0 + uy * a + ux * c };
          if (!inside(b, p)) continue;
          asked += 1;
          if (!inside(mark.shape, p)) pastCone += 1;
          if (!inBeamPrint(mark, p.x, p.y)) bare.push(`tick ${t} of the strike: (${p.x}, ${p.y}) hurts and is not printed`);
        }
      }
    });
    expect(seen).toBeGreaterThan(0);
    expect(asked).toBeGreaterThan(0);
    expect(pastCone).toBeGreaterThan(0);
    expect(bare).toEqual([]);
  });
});
