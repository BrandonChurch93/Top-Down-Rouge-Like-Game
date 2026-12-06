// A6 Hung Chain keeps its fan marked whole while the lance's head crosses it (T53; the lead's order of Dec 6,
// 2026, 10:42 AM MT: "hungChain writes the head's mark by those words as the card says, red first, on top of
// the contract builder's sha").
//
// THE FINDING (LORD 59, the measure of the scene's list): A6's fan carries no printed footprint, and its
// strike rewrites the hazard's own shape into the head, so from the head's first live tick the told fan is
// no longer listed: the floor ahead of the lance carries nothing.
//
// THE PLAN: "Put a radius 1.4 L disk at the rider and a 100-degree cone to 3.1 L on the opposite side of his
// facing" (game-plan/ENEMIES-lords.md l.530); "Tell: One Landing ring and one reverse Cone ... a separate
// crescent builds in the fan" (l.531); "At 0.85 s he swings the lance from the hip and its leading head, a 13
// degree wedge ..., enters the marked fan. At 1.35 s the opposite elbow catches the shaft at the far edge,
// ending damage" (l.533); "Marks that outlast the wind-up remain as an active outline until the last
// damaging frame" (l.31); "Marks never track after lock" (l.28).
//
// THE CONTRACT (src/sim/contract/types.ts, DANGER_MARK_KINDS, T53; marks.ts, frontStrays, markFrontOf): the
// word 'sweep.head' for a head that turns with the state's growing angle ('sweep.against.head' against it);
// mark.shape the WHOLE fan from the tell's first tick to the hazard's last, never moved; on a live tick
// Hazard.shape the head, a sector of the fan's own point and radii inside its two sides; no breadth.
// The head's turn is held by monarch-cards.test.ts (A6, "a wedge crosses the fan to its far edge": its middle
// grows from the fan's one side to the other), by the PICK monarch.ts names (l.533 names no side).
//
// No number of the game is typed here: the measures are the plan's own lines (plan-lords.ts).
import { describe, expect, it, vi } from 'vitest';
import { frontStrays, markFrontOf } from '../../../../src/sim/contract/index';
import type { Hazard, Shape } from '../../../../src/sim/contract/index';
import { enter, hazards, lordFixture, own, radians, tick, toPhase, until } from './helpers';
import type { LordFixture } from './helpers';
import { take } from './plan-lords';

/** The limit of one test of this file on the machine's own clock, named. Of the test alone. */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const A6 = 'A6. Hung Chain, The Ashen Monarch';
/** The Ashen Monarch's land (the sixth lord of the map; monarch-cards.test.ts). */
const LAND = 6;
/** The phase A6 opens (monarch-cards.test.ts: phase 2, slot 0). */
const PHASE = 2;
/** The word of a head that turns with the state's growing angle (the contract's T53). */
const WORD = 'sweep.head';

type Fan = Shape & { kind: 'sector' };

const [, full] = take(A6, 'When', 'Put a radius NUM L disk at the rider and a NUM-degree cone to NUM L');

const partOf = (f: LordFixture, name: string): Hazard | undefined => hazards(f).find((h) => h.own['part'] === name);

/** The Ashen Monarch at the first tick of A6's tell, and the hazard of his fan. */
function atA6(): { f: LordFixture; h: Hazard } {
  const f = lordFixture({ land: LAND });
  enter(f);
  toPhase(f, PHASE);
  expect(own(f)).toMatchObject({ step: 'tell', card: 'A6', fallback: false });
  expect(own(f).from).toBe(f.state.clock.tick);
  const h = partOf(f, 'sweep');
  expect(h).toBeDefined();
  return { f, h: h! };
}

/** Every tick of the step under way, the fan's hazard handed to `see`; gives the ticks seen. */
function through(f: LordFixture, step: 'tell' | 'strike', see: (h: Hazard, t: number) => void): number {
  until(f, () => own(f).step === step, `the ${step} of A6`);
  let seen = 0;
  while (own(f).step === step && own(f).card === 'A6') {
    const h = partOf(f, 'sweep');
    expect(h).toBeDefined();
    see(h!, seen);
    seen += 1;
    tick(f);
  }
  return seen;
}

/** The ticks of a step on which the fan's mark is not what it was at the lock, in words. */
function movedIn(step: 'tell' | 'strike', only: (h: Hazard) => boolean): { moved: string[]; seen: number } {
  const { f, h } = atA6();
  const whole = h.mark === undefined ? undefined : JSON.stringify(h.mark.shape);
  const from = h.mark?.from;
  const moved: string[] = [];
  let seen = 0;
  through(f, step, (now, t) => {
    if (!only(now)) return;
    seen += 1;
    if (now.mark === undefined) moved.push(`tick ${t} of the ${step}: no mark`);
    else if (JSON.stringify(now.mark.shape) !== whole || now.mark.from !== from) moved.push(`tick ${t} of the ${step}: the mark moved`);
  });
  return { moved, seen };
}

describe('A6 Hung Chain prints its fan under the word of a head that turns across it', () => {
  it('at the lock the fan\'s hazard carries the mark sweep.head', () => {
    const { h } = atA6();
    expect(h.mark?.kind).toBe(WORD);
  });

  it('the word\'s front is a head, by the contract\'s own function', () => {
    const { h } = atA6();
    expect(markFrontOf(h.mark?.kind ?? '')).toBe('head');
  });

  it('the mark\'s shape is the WHOLE fan as laid at the lock, the plan\'s cone, and no shape shared with the hazard\'s own', () => {
    const { h } = atA6();
    const fan = h.mark?.shape as Fan | undefined;
    expect(fan).toEqual(h.shape);
    expect(fan).not.toBe(h.shape);
    expect(fan!.kind).toBe('sector');
    expect(fan!.halfAngle).toBeCloseTo(radians(full!) / 2);
  });

  it('the mark is from the tell\'s first tick', () => {
    const { f, h } = atA6();
    expect(h.mark?.from).toBe(own(f).from);
  });

  it('the mark carries no breadth: that is a beam\'s alone', () => {
    const { h } = atA6();
    expect(h.mark).toBeDefined();
    expect(h.mark?.wide).toBeUndefined();
  });

  it('the disk carries no word of a head: the word stands on the fan alone', () => {
    const { f } = atA6();
    const disk = partOf(f, 'disk');
    expect(disk).toBeDefined();
    expect(markFrontOf(disk!.mark?.kind ?? '')).toBeNull();
  });
});

describe('A6 Hung Chain: the mark never tracks after the lock', () => {
  it('through the tell: mark.shape and mark.from are on every tick what they were at the lock', () => {
    const { moved, seen } = movedIn('tell', () => true);
    expect(seen).toBeGreaterThan(0);
    expect(moved).toEqual([]);
  });

  it('through the wait of the strike, before the head enters: the fan is still told, its mark what it was at the lock', () => {
    const { moved, seen } = movedIn('strike', (h) => h.phase === 'tell');
    expect(seen).toBeGreaterThan(0);
    expect(moved).toEqual([]);
  });

  it('through the head\'s crossing: on every live tick mark.shape and mark.from are what they were at the lock', () => {
    const { moved, seen } = movedIn('strike', (h) => h.phase === 'live');
    expect(seen).toBeGreaterThan(0);
    expect(moved).toEqual([]);
  });
});

describe('A6 Hung Chain: the part that hurts is the head, inside the kept fan', () => {
  it('on every live tick Hazard.shape is the head, a sector that is not the whole fan, and no two ticks hold the same head', () => {
    const { f, h } = atA6();
    const whole = JSON.stringify(h.shape);
    const heads: string[] = [];
    through(f, 'strike', (now) => {
      if (now.phase !== 'live') return;
      expect(now.shape.kind).toBe('sector');
      heads.push(JSON.stringify(now.shape));
    });
    expect(heads.length).toBeGreaterThan(0);
    expect(heads).not.toContain(whole);
    expect(new Set(heads).size).toBe(heads.length);
  });

  it('on every tick of the tell and of the strike the hazard breaks nothing of the contract\'s rule of a kept mark (frontStrays), and is asked by it', () => {
    const { f } = atA6();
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
