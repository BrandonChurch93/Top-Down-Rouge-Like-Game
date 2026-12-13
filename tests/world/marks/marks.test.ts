// The marks on the ground (Q6): what the painters lay, read as true shapes (raster.ts).
import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { kitCardNumber, proseNumber, settingNumber, settingWord } from '../../../src/data/index';
import { ANY, lookFor, unregister } from '../../../src/world/index';
import { MARK_ROWS, STATUS_ROWS, cardOf, dangerPalette, fill, guarded, installMarks, painterFaults, paintDanger, paintNumbers, stroke, unknownLooks, wedgeBuild, widths, type Card, type Lay } from '../../../src/world/marks/index';
import { casesOf } from '../../../src/scenes/level/table';
import { comingHold, type ComingPart } from '../../../src/scenes/level/model';
import * as sceneKinds from '../../../src/scenes/level/kinds';
import { CUT_BEHIND, keptLane, laneOf } from '../../../src/scenes/level/footprint';
import type { ItemKind } from '../../../src/scenes/level/kinds';
import { ACCENT_TICKS, CHEVRON, COMING, FORK_TRAIL, GLOW_STEPS, GOING, GRAFT_SEAM, NEUTRAL, coneShare, diskShare, edgeLook, eliteRadiusL, flashes, paintLook, spawnMarginL } from '../../../src/world/marks/numbers';
import { COMING_LOOK, ENTRY_LOOK, GOING_LOOK, NEUTRAL_LOOK, SOLID_LOOK, arena, coming, comingTopL, going, hazard, strikesNow, warning } from '../../../src/world/marks/paint';
import { ELITE_CLASS, drawnLengthL, eliteRim } from '../../../src/world/bodies/plan';
import type { WorldItem, WorldPainter, WorldSink } from '../../../src/contracts/world';
import { FIELD_PART, FIELD_UNIT_SETTING, HEALTH_FRAMES, health, healthHalfWideL, number } from '../../../src/world/marks/field';
import { drop, hold, type FrameInfo, type PackJson } from '../../../src/world/sheets/pack';
import { count, grid, inPart, item, outside, recorder, type Part } from './raster';
import { READ_LIMIT_MS } from './limits';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: READ_LIMIT_MS });

const n = paintNumbers();
const o = n.outsetL;
// The shapes the first level lays (out/work/marks-paint/ticks.json of the replay), as shapes of a kind each;
// the sizes here are the test's own cases and reach no picture of the game.
const CARDS: Record<string, Card> = {
  cone: { kind: 'wedge', x: 1, y: -2, r: 0.75, hole: 0, dir: -3, half: 0.48 },
  wideCone: { kind: 'wedge', x: 0, y: 0, r: 2.5, hole: 0, dir: 1.2, half: 0.96 },
  rightAngle: { kind: 'wedge', x: 0, y: 0, r: 2, hole: 0, dir: 0.3, half: Math.PI / 2 },
  shockwave: { kind: 'wedge', x: 1, y: 2.5, r: 6, hole: 1, dir: -0.32, half: 2.531 },
  closing: { kind: 'wedge', x: 0, y: 0, r: 4, hole: 0, dir: 0.7, half: 2.6 },
  closed: { kind: 'wedge', x: 0, y: 0, r: 4, hole: 0, dir: 0.7, half: 3.1 },
  gapRing: { kind: 'wedge', x: 3, y: 1, r: 4.53, hole: 4.13, dir: 2, half: Math.PI - 0.35 },
  shot: { kind: 'lane', x: 6.6, y: -1.8, x2: 5.4, y2: -2.6, r: 0.26 },
  lane: { kind: 'lane', x: -5, y: 3.9, x2: 2.9, y2: 3, r: 0.8 },
  disc: { kind: 'round', x: -0.3, y: 3.3, r: 2, hole: 0 },
  small: { kind: 'round', x: 4, y: 5, r: 0.24, hole: 0 },
  ring: { kind: 'round', x: 3, y: 2, r: 4.53, hole: 4.13 },
  wideRing: { kind: 'round', x: 0, y: 0, r: 5, hole: 2.5 },
};
// What the distance is read from: a safe wedge that closes wholly is painted closed (GAME-PLAN-settings.md
// l.132, "nothing is drawn to mark the opening"), so its footprint is the round's.
const SHAPE: Record<string, Card> = { ...CARDS, closed: { kind: 'round', x: 0, y: 0, r: 4, hole: 0 } };
const EPS = 0.004;
const STEP = 0.043;

function laid(run: (lay: Lay) => void): Part[] {
  const { sink, parts } = recorder();
  run((shape, x, y, sx, sy, rot, p0, p1) => sink.add(shape, x, y, sx, sy, rot, 0xffffff, 1, p0, p1));
  return parts;
}

describe('the grown footprint', () => {
  for (const [name, card] of Object.entries(CARDS)) {
    it(`${name}: the fill is the card's shape grown by the outset, laid once on every place`, () => {
      const parts = laid((lay) => fill(lay, card, o));
      let inside = 0;
      for (const [x, y] of grid(card, o + 0.3, STEP)) {
        const d = outside(SHAPE[name]!, x, y);
        if (Math.abs(d - o) < EPS) continue;
        const c = count(parts, x, y);
        if (d < o) {
          inside++;
          // A hole or a safe wedge that the growth closes is painted closed: the distance says so too.
          expect(c, `at ${x.toFixed(3)}, ${y.toFixed(3)}, ${d.toFixed(3)} L from the card`).toBe(1);
        } else {
          expect(c, `at ${x.toFixed(3)}, ${y.toFixed(3)}, ${d.toFixed(3)} L from the card`).toBe(0);
        }
      }
      expect(inside).toBeGreaterThan(100);
    });

    it(`${name}: a line lies inward from the grown outline, as wide as it is asked, and nowhere else`, () => {
      const w = 0.06;
      const parts = laid((lay) => stroke(lay, card, o, w));
      for (const [x, y] of grid(card, o + 0.3, STEP)) {
        const d = outside(SHAPE[name]!, x, y);
        if (Math.abs(d - o) < EPS || Math.abs(d - (o - w)) < EPS) continue;
        const c = count(parts, x, y);
        if (d > o || d < o - w) expect(c, `at ${x.toFixed(3)}, ${y.toFixed(3)}, ${d.toFixed(3)} L from the card`).toBe(0);
        else expect(c, `at ${x.toFixed(3)}, ${y.toFixed(3)}, ${d.toFixed(3)} L from the card`).toBeGreaterThan(0);
      }
    });
  }

  it('names how each wedge is built', () => {
    expect(wedgeBuild(CARDS.cone as never, o)).toBe('pie');
    expect(wedgeBuild(CARDS.shockwave as never, o)).toBe('band');
    expect(wedgeBuild(CARDS.closing as never, o)).toBe('closing');
    expect(wedgeBuild(CARDS.closed as never, o)).toBe('round');
  });
});

// The look ruled by the approved picture (numbers.ts; kit/00-README.md l.46): a lane with square ends, a
// fill the ground shows through that brightens to its head; the outer edge is the plan's dark rim (ruled
// back: numbers.ts, EDGE_IN_USE), the approved crimson and the plan's whole look kept beside it.
describe('a lane as the approved picture shows it', () => {
  const lanes: Record<string, Extract<Card, { kind: 'lane' }>> = {
    lane: { kind: 'lane', x: -5, y: 3.9, x2: 2.9, y2: 3, r: 0.8, square: true },
    shot: { kind: 'lane', x: 6.6, y: -1.8, x2: 5.4, y2: -2.6, r: 0.26, square: true },
    // Shorter than it is wide, and of no size at all: the head runs through the round corners alone.
    stub: { kind: 'lane', x: 1, y: 1, x2: 1.2, y2: 1.3, r: 0.8, square: true },
    point: { kind: 'lane', x: -1, y: 2, x2: -1, y2: 2, r: 0, square: true },
  };
  // Where a place lies in the lane's own frame: along it from its first end, and across it.
  const frame = (c: Extract<Card, { kind: 'lane' }>, x: number, y: number): [number, number, number] => {
    const len = Math.hypot(c.x2 - c.x, c.y2 - c.y);
    // By the angle, as the painter reads it: a lane of no length lies along x.
    const turn = Math.atan2(c.y2 - c.y, c.x2 - c.x);
    const ux = Math.cos(turn);
    const uy = Math.sin(turn);
    return [(x - c.x) * ux + (y - c.y) * uy, Math.abs(-(x - c.x) * uy + (y - c.y) * ux), len];
  };
  for (const [name, card] of Object.entries(lanes)) {
    for (const t of [0, 0.37, 0.9, 1]) {
      it(`${name} at ${t}: the capsule's rectangle grown with round corners; one wash, one fill, the steps of the brightening behind the head`, () => {
        const { sink, parts } = recorder(1 / 32);
        paintDanger(card, t, false, sink);
        const w = widths(n, 1 / 32);
        const pal = n.palette;
        const wash = parts.filter((p) => p.colour === pal.fill);
        const core = parts.filter((p) => p.colour === pal.core);
        const glow = parts.filter((p) => p.colour === pal.bright && p.alpha < 1);
        const dark = parts.filter((p) => p.colour === n.edge);
        for (const p of core) expect(p.alpha).toBe(n.coreStrength);
        // A step is one strength; inside a grown end it is laid in pieces (the corners are round), so the
        // steps are counted by their strengths: no more than GLOW_STEPS, rising to the head, none laid back.
        const steps = [...new Set(glow.map((p) => p.alpha))];
        expect(steps.length).toBeLessThanOrEqual(GLOW_STEPS);
        for (const p of glow) expect(p.alpha).toBeLessThanOrEqual(n.glowMost);
        for (let i = 1; i < steps.length; i++) expect(steps[i]!).toBeGreaterThan(steps[i - 1]!);
        for (let i = 1; i < glow.length; i++) expect(glow[i]!.alpha).toBeGreaterThanOrEqual(glow[i - 1]!.alpha);
        const edge = w.dark + w.pale;
        let checked = 0;
        for (const [x, y] of grid(card, o + 0.3, STEP)) {
          const [along, across, len] = frame(card, x, y);
          // How deep inside the paint the place lies (negative: outside): the paint is the rectangle that
          // holds the capsule, grown by the outset as a true offset, so its four corners are round (BUILD-36).
          const a = Math.max(-card.r - along, along - len - card.r);
          const b = across - card.r;
          const deep = o - (a > 0 || b > 0 ? Math.hypot(Math.max(a, 0), Math.max(b, 0)) : Math.max(a, b));
          if (Math.abs(deep) < EPS || Math.abs(deep - edge) < EPS || Math.abs(deep - w.dark) < EPS) continue;
          if (deep < 0) {
            expect(count(parts, x, y), `outside at ${x.toFixed(3)}, ${y.toFixed(3)}`).toBe(0);
            // Nothing of the area that hurts, grown by the outset, lies outside the paint.
            expect(outside(card, x, y)).toBeGreaterThan(o - EPS);
            continue;
          }
          expect(count(wash, x, y)).toBeLessThanOrEqual(1);
          expect(count(core, x, y)).toBeLessThanOrEqual(1);
          expect(count(glow, x, y)).toBeLessThanOrEqual(1);
          if (deep > edge + EPS) expect(count(wash, x, y)).toBe(1);
          if (deep < w.dark - EPS) expect(count(dark, x, y)).toBeGreaterThan(0);
          // The fill and its brightening lie behind the head, never ahead of it.
          // The head runs inside the two edges: from the fill's back end to its far end.
          const under = card.r + o - w.dark - w.pale / 2;
          const head = -under + t * (len + under * 2);
          if (along > head + EPS) expect(count(core, x, y) + count(glow, x, y), `ahead of the head at ${x.toFixed(3)}, ${y.toFixed(3)}`).toBe(0);
          checked++;
        }
        // No case passes by reading nothing: places inside the paint were read.
        expect(checked).toBeGreaterThan(100);
      });
    }
  }

  it('the look in use is the approved one; the plan\'s stands beside it and is one word away', () => {
    expect(paintLook()).toBe('approved');
    const lane = item('hazard', { look: 'capsule.Heavy', size: 0.8, x2: 5, y2: 1 });
    const now = paintNumbers();
    expect(cardOf(lane)).toMatchObject({ kind: 'lane', square: true });
    expect(now.coreStrength).toBeLessThan(0.5);
    expect(now.glowMost).toBeGreaterThan(0);
    // The edge in use is the plan's dark rim (ruled Dec 3, 4:01 AM MT); the approved crimson is one word away.
    expect(edgeLook()).toBe('plan');
    expect(now.edge).toBe(now.palette.rim);
    try {
      edgeLook('approved');
      const crimson = paintNumbers();
      expect(crimson.edge).not.toBe(crimson.palette.rim);
      expect(crimson.coreStrength).toBe(now.coreStrength);
      expect(crimson.squareLanes).toBe(true);
      paintLook('plan');
      expect(paintNumbers().edge).toBe(crimson.palette.rim);
      paintLook('approved');
    } finally {
      edgeLook('plan');
    }
    try {
      paintLook('plan');
      const plan = paintNumbers();
      expect(cardOf(lane)).toMatchObject({ kind: 'lane', square: false });
      expect(plan.coreStrength).toBe(0.82);
      expect(plan.glowMost).toBe(0);
      expect(plan.edge).toBe(plan.palette.rim);
    } finally {
      paintLook('approved');
    }
    expect(paintNumbers().coreStrength).toBe(now.coreStrength);
  });
});

// BUILD-36 (the manager, Dec 3, 2026, 4:54 PM MT; the lead's mail of 5:01 PM MT): "the paint is the card's
// rectangle grown by 0.47 L as a true offset with round corners ... the paint's corners are round, not square
// (GAME-PLAN-settings.md l.132)", for the four families (lane, stampede, clamp, fissure). The card's rectangle
// is the rectangle that holds the handed capsule (src/scenes/level/footprint.ts, laneOf: a box is given as
// the capsule that lies in it end to end).
describe('a square-ended lane is the card\'s rectangle grown as a true offset with round corners (BUILD-36)', () => {
  type LaneCard = Extract<Card, { kind: 'lane' }>;
  const FAMILIES = ['lane', 'stampede', 'clamp', 'fissure'] as const;
  // The test's own cases: a long lane askew, a thin one, one shorter than it is wide, one of no length and
  // one of no size at all (the scene's row of a box with no length: both ends one place, size 0).
  const SIZES: Record<string, { x: number; y: number; x2: number; y2: number; size: number }> = {
    long: { x: -5, y: 3.9, x2: 2.9, y2: 3, size: 0.8 },
    thin: { x: 6.6, y: -1.8, x2: 5.4, y2: -2.6, size: 0.26 },
    short: { x: 1, y: 1, x2: 1.2, y2: 1.3, size: 0.8 },
    noLength: { x: 2, y: -1, x2: 2, y2: -1, size: 0.6 },
    noSize: { x: -1, y: 2, x2: -1, y2: 2, size: 0 },
  };
  const cardFor = (size: keyof typeof SIZES, mark?: string): LaneCard => {
    const it = item('hazard', { look: 'capsule.Hit', form: 'tell', t: 0.5, ...SIZES[size]! });
    const card = cardOf((mark === undefined ? it : { ...it, mark }) as WorldItem);
    expect(card).toMatchObject({ kind: 'lane', square: true });
    return card as LaneCard;
  };
  /**
   * How far a place lies from the card's rectangle, the rectangle that holds the capsule: above 0 outside
   * it, below 0 inside it (how deep). The true distance, by the rectangle's own geometry.
   */
  const fromRect = (c: LaneCard, x: number, y: number): number => {
    const turn = Math.atan2(c.y2 - c.y, c.x2 - c.x);
    const len = Math.hypot(c.x2 - c.x, c.y2 - c.y);
    const along = (x - c.x) * Math.cos(turn) + (y - c.y) * Math.sin(turn);
    const across = Math.abs(-(x - c.x) * Math.sin(turn) + (y - c.y) * Math.cos(turn));
    const a = Math.max(-c.r - along, along - len - c.r);
    const b = across - c.r;
    return a > 0 || b > 0 ? Math.hypot(Math.max(a, 0), Math.max(b, 0)) : Math.max(a, b);
  };

  for (const mark of [...FAMILIES, undefined]) {
    for (const size of Object.keys(SIZES)) {
      it(`${mark ?? 'no word'}, ${size}: the fill is the rectangle grown by the outset with round corners, laid once on every place`, () => {
        const card = cardFor(size, mark);
        const parts = laid((lay) => fill(lay, card, o));
        let inside = 0;
        let corner = 0;
        for (const [x, y] of grid(card, o + 0.3, STEP)) {
          const d = fromRect(card, x, y);
          if (Math.abs(d - o) < EPS) continue;
          const c = count(parts, x, y);
          if (d < o) {
            inside++;
            expect(c, `at ${x.toFixed(3)}, ${y.toFixed(3)}, ${d.toFixed(3)} L from the rectangle`).toBe(1);
          } else {
            // Beyond the round corner, inside the square one: where the paint lay before this order.
            const turn = Math.atan2(card.y2 - card.y, card.x2 - card.x);
            const len = Math.hypot(card.x2 - card.x, card.y2 - card.y);
            const along = (x - card.x) * Math.cos(turn) + (y - card.y) * Math.sin(turn);
            const across = Math.abs(-(x - card.x) * Math.sin(turn) + (y - card.y) * Math.cos(turn));
            if (across < card.r + o && along > -card.r - o && along < len + card.r + o) corner++;
            expect(c, `at ${x.toFixed(3)}, ${y.toFixed(3)}, ${d.toFixed(3)} L from the rectangle`).toBe(0);
          }
        }
        expect(inside).toBeGreaterThan(100);
        // The grid does reach the four corners the square lane filled.
        expect(corner).toBeGreaterThan(8);
      });
    }
  }

  for (const size of Object.keys(SIZES)) {
    it(`${size}: a line lies inward from the round-cornered outline, as wide as it is asked, and nowhere else`, () => {
      const card = cardFor(size, 'lane');
      // A line that stays outside the rectangle, and one wider than the growth, which reaches into it.
      for (const [g, w] of [[o, 0.06], [o - 0.05, 0.11], [0.1, 0.25]] as const) {
        const parts = laid((lay) => stroke(lay, card, g, w));
        for (const [x, y] of grid(card, o + 0.3, STEP)) {
          const d = fromRect(card, x, y);
          if (Math.abs(d - g) < EPS || Math.abs(d - (g - w)) < EPS) continue;
          const c = count(parts, x, y);
          const where = `growth ${g}, width ${w}, at ${x.toFixed(3)}, ${y.toFixed(3)}, ${d.toFixed(3)} L from the rectangle`;
          if (d > g || d < g - w) expect(c, where).toBe(0);
          else expect(c, where).toBeGreaterThan(0);
        }
      }
    });

    it(`${size}: all that hurts, grown by the outset, lies in the paint (the capsule as handed today, and the rectangle itself)`, () => {
      const card = cardFor(size, 'lane');
      const parts = laid((lay) => fill(lay, card, o));
      let held = 0;
      for (const [x, y] of grid(card, o + 0.3, STEP)) {
        // The capsule grown by the outset: the rules' shape of today (a capsule stands in for the rectangle).
        if (outside(card, x, y) < o - EPS) {
          held++;
          expect(count(parts, x, y), `the grown capsule at ${x.toFixed(3)}, ${y.toFixed(3)}`).toBe(1);
        }
        // The rectangle grown by the outset: the rules' shape once the card's rectangle is carried.
        if (fromRect(card, x, y) < o - EPS) expect(count(parts, x, y), `the grown rectangle at ${x.toFixed(3)}, ${y.toFixed(3)}`).toBe(1);
      }
      expect(held).toBeGreaterThan(100);
    });
  }

  it('a growth of nothing or less keeps the rectangle\'s own square corners: an inward offset of a rectangle is a rectangle', () => {
    const card = cardFor('long', 'lane');
    for (const g of [0, -0.1]) {
      const parts = laid((lay) => fill(lay, card, g));
      let inside = 0;
      for (const [x, y] of grid(card, 0.3, STEP)) {
        const d = fromRect(card, x, y);
        if (Math.abs(d - g) < EPS) continue;
        if (d < g) inside++;
        expect(count(parts, x, y), `growth ${g} at ${x.toFixed(3)}, ${y.toFixed(3)}`).toBe(d < g ? 1 : 0);
      }
      expect(inside).toBeGreaterThan(100);
    }
  });

  it('a rectangle of no size is painted as a disk of the outset\'s radius', () => {
    const card = cardFor('noSize', 'lane');
    const { sink, parts } = recorder(1 / 32);
    paintDanger(card, 0.5, false, sink);
    let inside = 0;
    for (const [x, y] of grid(card, o + 0.3, STEP)) {
      const d = Math.hypot(x - card.x, y - card.y);
      if (Math.abs(d - o) < EPS) continue;
      if (d > o) expect(count(parts, x, y), `outside at ${x.toFixed(3)}, ${y.toFixed(3)}`).toBe(0);
      else {
        inside++;
        expect(count(parts, x, y), `inside at ${x.toFixed(3)}, ${y.toFixed(3)}`).toBeGreaterThan(0);
      }
    }
    expect(inside).toBeGreaterThan(100);
  });

  it('the card\'s rectangle as a box of the contract is painted as long and as wide as the card, grown by the outset on every side', () => {
    // The Charge's length by its name; the width is the test's own case (the data names none).
    const long = settingNumber('breaker.charge.length_L');
    const halfWide = 0.8;
    const turn = 0.4;
    const lane = laneOf({ kind: 'box', x: 3, y: -2, hx: (Math.cos(turn) * long) / 2, hy: (Math.sin(turn) * long) / 2, w: halfWide });
    expect(lane).not.toBeNull();
    for (const mark of FAMILIES) {
      const it = { ...item('hazard', { look: 'capsule.Hit', form: 'tell', t: 0.5, x: lane!.x0, y: lane!.y0, x2: lane!.x1, y2: lane!.y1, size: lane!.r }), mark } as WorldItem;
      const rec = recorder(1 / 32);
      hazard(it, rec.sink);
      // The paint's farthest reach along the card and across it, read off the laid pieces on a fine grid.
      let along = 0;
      let across = 0;
      let squareCorner = 0;
      const far = long / 2 + o + 0.2;
      for (let a = -far; a <= far; a += 0.01) {
        for (const b of [0, halfWide * 0.5]) {
          if (count(rec.parts, 3 + Math.cos(turn) * a - Math.sin(turn) * b, -2 + Math.sin(turn) * a + Math.cos(turn) * b) > 0) along = Math.max(along, Math.abs(a));
        }
      }
      for (let b = -halfWide - o - 0.2; b <= halfWide + o + 0.2; b += 0.01) {
        for (const a of [0, long * 0.3]) {
          if (count(rec.parts, 3 + Math.cos(turn) * a - Math.sin(turn) * b, -2 + Math.sin(turn) * a + Math.cos(turn) * b) > 0) across = Math.max(across, Math.abs(b));
        }
      }
      expect(along * 2, mark).toBeGreaterThan(long + o * 2 - 0.03);
      expect(along * 2, mark).toBeLessThanOrEqual(long + o * 2 + 1e-9);
      expect(across * 2, mark).toBeGreaterThan(halfWide * 2 + o * 2 - 0.03);
      expect(across * 2, mark).toBeLessThanOrEqual(halfWide * 2 + o * 2 + 1e-9);
      // The four corners are round: no paint where the square corner of the grown rectangle would be.
      for (const sa of [-1, 1]) {
        for (const sb of [-1, 1]) {
          const a = sa * (long / 2 + o * 0.9);
          const b = sb * (halfWide + o * 0.9);
          squareCorner += count(rec.parts, 3 + Math.cos(turn) * a - Math.sin(turn) * b, -2 + Math.sin(turn) * a + Math.cos(turn) * b);
        }
      }
      expect(squareCorner, mark).toBe(0);
    }
  });
});

describe('a danger mark', () => {
  const pal = n.palette;
  for (const [name, card] of Object.entries(CARDS)) {
    for (const t of [0, 0.37, 1]) {
      it(`${name} at ${t}: wash, front, dark edge, pale edge; nothing outside the footprint; no translucent paint twice`, () => {
        const { sink, parts } = recorder(1 / 32);
        paintDanger(card, t, false, sink);
        const w = widths(n, 1 / 32);
        // The order of painting (GAME-PLAN-settings.md l.137).
        const rank = (p: Part): number => (p.colour === pal.fill ? 0 : p.colour === pal.core ? 1 : p.colour === n.edge && p.alpha === 1 ? 2 : 3);
        const kinds = parts.map((p) => (p.colour === pal.fill ? 'wash' : p.colour === pal.core ? 'core' : p.colour === n.edge ? 'dark' : p.colour === pal.bright ? 'pale' : 'other'));
        expect(kinds).not.toContain('other');
        expect(kinds[0]).toBe('wash');
        expect(kinds[kinds.length - 1]).toBe('pale');
        const firstCore = kinds.indexOf('core');
        if (firstCore >= 0) expect(kinds.lastIndexOf('wash')).toBeLessThan(firstCore);
        void rank;
        const wash = parts.filter((p) => p.colour === pal.fill);
        const core = parts.filter((p) => p.colour === pal.core);
        for (const p of wash) expect(p.alpha).toBeCloseTo(n.washFrom + n.washClimb * t, 10);
        for (const p of core) expect(p.alpha).toBe(n.coreStrength);
        // The brightening behind a front's head is the one translucent paint of `Bright interior motion`.
        const glow = parts.filter((p) => p.colour === pal.bright && p.alpha < 1);
        for (const p of parts) if (p.colour === n.edge) expect(p.alpha).toBe(1);
        for (const p of glow) expect(p.alpha).toBeLessThanOrEqual(n.glowMost);
        expect(glow.length).toBeLessThanOrEqual(GLOW_STEPS);
        const edge = w.dark + w.pale;
        for (const [x, y] of grid(card, o + 0.3, STEP)) {
          const d = outside(SHAPE[name]!, x, y);
          if (Math.abs(d - o) < EPS) continue;
          if (d > o) expect(count(parts, x, y), `outside at ${x.toFixed(3)}, ${y.toFixed(3)}`).toBe(0);
          else {
            expect(count(wash, x, y), `wash at ${x.toFixed(3)}, ${y.toFixed(3)}`).toBeLessThanOrEqual(1);
            expect(count(core, x, y), `core at ${x.toFixed(3)}, ${y.toFixed(3)}`).toBeLessThanOrEqual(1);
            expect(count(glow, x, y), `glow at ${x.toFixed(3)}, ${y.toFixed(3)}`).toBeLessThanOrEqual(1);
            // The brightening lies on the fill alone.
            if (count(glow, x, y) > 0) expect(count(core, x, y), `glow off the fill at ${x.toFixed(3)}, ${y.toFixed(3)}`).toBe(1);
            // Inside the two edges every place wears the wash.
            if (d < o - edge - EPS) expect(count(wash, x, y), `wash at ${x.toFixed(3)}, ${y.toFixed(3)}`).toBe(1);
            // The dark edge is whole all round.
            if (d > o - w.dark + EPS) expect(count(parts.filter((p) => p.colour === n.edge), x, y)).toBeGreaterThan(0);
          }
        }
      });
    }

    it(`${name}: the strike fills the footprint inside its edges`, () => {
      const { sink, parts } = recorder(1 / 32);
      paintDanger(card, 0.2, true, sink);
      const w = widths(n, 1 / 32);
      const core = parts.filter((p) => p.colour === pal.core);
      if (wedgeBuild(card.kind === 'wedge' ? card : { r: 1, hole: 0, half: Math.PI }, o) === 'pie') return;
      for (const [x, y] of grid(card, o, STEP)) {
        const d = outside(SHAPE[name]!, x, y);
        if (d < o - w.dark - w.pale - EPS) expect(count(core, x, y)).toBe(1);
      }
    });
  }

  it('fills by the tell: the front stands further on at every later share', () => {
    const lane = CARDS.lane!;
    const disc = CARDS.disc!;
    const reach = (card: Card, t: number): number => {
      const { sink, parts } = recorder(1 / 32);
      paintDanger(card, t, false, sink);
      let far = 0;
      for (const [x, y] of grid(card, o, STEP)) {
        if (count(parts.filter((p) => p.colour === pal.core), x, y) === 0) continue;
        far = Math.max(far, card.kind === 'lane' ? Math.hypot(x - card.x, y - card.y) : Math.hypot(x - card.x, y - card.y));
      }
      return far;
    };
    for (const card of [lane, disc, CARDS.shockwave!]) {
      let before = -1;
      for (const t of [0.1, 0.3, 0.5, 0.7, 0.9]) {
        const now = reach(card, t);
        expect(now).toBeGreaterThan(before);
        before = now;
      }
    }
  });

  it('holds the floors of its edges in points of the screen', () => {
    const near = widths(n, 0);
    expect(near.dark).toBe(n.darkL);
    const phone = widths(n, 1 / 20);
    expect(phone.dark).toBeCloseTo(settingNumber('danger_border_min_pt') / 20, 10);
    expect(phone.pale).toBeGreaterThanOrEqual(1 / 20);
    expect(phone.pale).toBeCloseTo(phone.dark / 2, 10);
  });

  it('reads its outset and its palette from the data', () => {
    expect(o).toBe(settingNumber('mark_paint_outset_L'));
    const p = dangerPalette(settingWord('danger_mark_palette'));
    expect(p).toEqual(n.palette);
    expect(new Set([p.rim, p.core, p.fill, p.bright]).size).toBe(4);
    for (const name of ['red_green', 'blue_yellow']) expect(new Set(Object.values(dangerPalette(name))).size).toBe(4);
    expect(() => dangerPalette('none')).toThrow();
  });
});

describe('the rows', () => {
  const pal = n.palette;
  const danger = new Set([n.edge, pal.core, pal.fill, pal.bright]);

  it('paints a hazard of each shape as its card grown', () => {
    for (const [look, more] of [
      ['circle.Heavy', { size: 2 }], ['capsule.Heavy', { size: 0.8, x2: 5, y2: 1 }], ['sector.Hit', { size: 6, size2: 1, angle: 1, arc: 2.5 }], ['ring.Hit', { size: 2.5, size2: 0 }],
    ] as const) {
      const it0 = item('hazard', { look, form: 'tell', t: 0.5, ...more });
      const a = recorder(1 / 32);
      hazard(it0, a.sink);
      const b = recorder(1 / 32);
      paintDanger(cardOf(it0), 0.5, false, b.sink);
      expect(a.parts).toEqual(b.parts);
      expect(a.parts.length).toBeGreaterThan(3);
    }
    expect(() => cardOf(item('hazard', { look: 'square.Hit' }))).toThrow(/square/);
  });

  it('paints the same parts for the same item, whatever the moment of the picture', () => {
    const it0 = item('hazard', { look: 'capsule.Heavy', form: 'tell', t: 0.4, size: 0.8, x2: 5, y2: 1 });
    const a = recorder(1 / 32, 10);
    const b = recorder(1 / 32, 99999);
    hazard(it0, a.sink);
    hazard(it0, b.sink);
    expect(a.parts).toEqual(b.parts);
  });

  it('an event\'s warning is a danger tell; an entry mark of a call is a neutral cue that never closes', () => {
    const lane = recorder(1 / 32);
    warning(item('warning', { look: 'capsule', form: 'tell', t: 0.3, size: 1, x2: 20, y2: 5 }), lane.sink);
    expect(lane.parts.some((p) => p.colour === pal.fill)).toBe(true);
    const gap = recorder(1 / 32);
    warning(item('warning', { look: 'ring', form: 'tell', t: 0.3, size: 4.53, size2: 4.13, angle: 1, arc: 0.4 }), gap.sink);
    // The gap stays open: nothing is laid on its middle line.
    for (const r of [4.2, 4.33, 4.5]) expect(count(gap.parts, Math.cos(1) * r, Math.sin(1) * r)).toBe(0);
    expect(count(gap.parts, Math.cos(1 + Math.PI) * 4.33, Math.sin(1 + Math.PI) * 4.33)).toBeGreaterThan(0);

    const entry = recorder(1 / 32);
    const r = settingNumber('rider_body_radius_L');
    warning(item('warning', { look: ENTRY_LOOK, form: 'tell', t: 0.3, size: r }), entry.sink);
    expect(entry.parts.length).toBeGreaterThan(0);
    for (const p of entry.parts) expect(danger.has(p.colour)).toBe(false);
    // Open between its arcs, and nothing in its middle.
    let open = 0;
    for (let k = 0; k < 360; k++) if (count(entry.parts, Math.cos((k * Math.PI) / 180) * (r + 0.05), Math.sin((k * Math.PI) / 180) * (r + 0.05)) === 0) open++;
    expect(open).toBeGreaterThan(90);
    expect(count(entry.parts, 0, 0)).toBe(0);
  });

  it('the boss\'s ring: a band outside the wall, faint in the warning, nothing inside the ring, no danger colour', () => {
    const band = settingNumber('rider_body_radius_L') > 0 ? n.arenaBandL : 0;
    const strengthOf = (form: string, flags: number, t: number): number => {
      const rec = recorder(1 / 32);
      arena(item('arena', { size: 6, form, flags, t }), rec.sink);
      for (const p of rec.parts) {
        expect(danger.has(p.colour)).toBe(false);
        expect([NEUTRAL.outer, NEUTRAL.inner, NEUTRAL.band, NEUTRAL.bandWarning]).toContain(p.colour);
      }
      for (let k = 0; k < 360; k += 7) {
        const a = (k * Math.PI) / 180;
        expect(count(rec.parts, Math.cos(a) * 5.99, Math.sin(a) * 5.99)).toBe(0);
        expect(count(rec.parts, Math.cos(a) * (6 + band + 0.01), Math.sin(a) * (6 + band + 0.01))).toBe(0);
        expect(count(rec.parts, Math.cos(a) * (6 + band / 2), Math.sin(a) * (6 + band / 2))).toBeGreaterThan(0);
      }
      return Math.max(...rec.parts.map((p) => p.alpha));
    };
    expect(strengthOf('warning', 0, 0)).toBeCloseTo(n.arenaWarningShare, 10);
    expect(strengthOf('fight', 128, 0)).toBeCloseTo(n.arenaWarningShare, 10);
    expect(strengthOf('fight', 128, 1)).toBe(1);
    expect(strengthOf('dead', 128, 0.5)).toBeCloseTo(0.5, 10);
    const gone = recorder();
    arena(item('arena', { size: 6, form: 'dead', flags: 128, t: 1 }), gone.sink);
    expect(gone.parts).toEqual([]);
  });

  it('registers its rows through the seam, and a second call changes nothing', () => {
    const seen: string[] = [];
    expect(installMarks((kind, look, form) => { seen.push(`${kind}|${look}|${form}`); })).toBe(MARK_ROWS.length);
    // The facing blade's row (facing.ts; the scene's item of kind warning with the look facing) comes last of
    // the rows of the dangers; after them the rows of the status marks over a foe (MARKS 165, status-item.test.ts).
    const dangers = MARK_ROWS.length - STATUS_ROWS.length;
    expect(STATUS_ROWS.length).toBeGreaterThan(0);
    expect(seen.slice(dangers).every((row) => row.startsWith('status|') && row.endsWith(`|${ANY}`))).toBe(true);
    // After the facing blade the Sand-Khan's entry trails (MARKS 209; fork-trail.ts): a fight's neutral ground, a look of its own of the kind warning.
    // After them the seam of Crossed Graft (O1835; graft-seam.ts): the second neutral ground of a fight.
    expect(seen.slice(0, dangers)).toEqual(['hazard|*|*', 'warning|*|*', 'arena|*|*', 'ring|going|*', 'ring|coming|*', 'warning|facing|*', 'warning|forkTrail|*', `warning|${GRAFT_SEAM.look}|*`]);
    // The ring of a hit on the rider is no row of this part since MARKS 13 (index.ts, MARK_ROWS).
    expect(seen.join(' ')).not.toContain('riderHit');
    try {
      installMarks();
      installMarks();
      for (const [kind, look, painter] of MARK_ROWS) expect(lookFor(kind, look === ANY ? 'circle.Heavy' : look, 'tell')).toBe(painter);
      expect(lookFor('ring', 'heal', 'tell')).toBeNull();
      expect(lookFor('enemy', 'x', 'y')).toBeNull();
    } finally {
      for (const [kind, look] of MARK_ROWS) unregister(kind, look, ANY);
    }
    expect(lookFor('hazard', 'circle.Heavy', 'tell')).toBeNull();
  });
});

// What the scene's seam carries by kit/REQUESTS.md R27 to R30. R28's `wash` is not in the contract of main
// yet (src/world/marks/seam.ts): it is read where it is there, and nothing changes where it is not.
describe('the scene\'s words of a mark', () => {
  const pal = n.palette;
  const lane = { look: 'capsule.Heavy', size: 0.8, x2: 5, y2: 1 } as const;
  const withTicks = (more: Partial<WorldItem>, liveAt: number, endAt: number): WorldItem => ({ ...item('hazard', more), liveAt, endAt }) as WorldItem;

  it('R28: the wash goes through the sink\'s `wash` where there is one, and the fronts and the lines never', () => {
    for (const [name, card] of Object.entries(CARDS)) {
      for (const [t, live] of [[0.37, false], [1, true]] as const) {
        const plain = recorder(1 / 32);
        paintDanger(card, t, live, plain.sink);
        const counted = recorder(1 / 32);
        const washes: Part[] = [];
        const wash: WorldSink['wash'] = (shape, x, y, sx, sy, rot, colour, alpha, p0 = 0, p1 = 0) => { washes.push({ shape, x, y, sx, sy, rot, colour, alpha, p0, p1 }); };
        const sink = { ...counted.sink, wash } as WorldSink;
        paintDanger(card, t, live, sink);
        const washOf = plain.parts.filter((p) => p.colour === pal.fill);
        expect(washes, name).toEqual(washOf);
        expect(washes.length, name).toBeGreaterThan(0);
        // The wash is the first thing laid, so the two lists in order are the one list of a sink that counts nothing.
        expect([...washes, ...counted.parts], name).toEqual(plain.parts);
        expect(counted.parts.some((p) => p.colour === pal.fill), name).toBe(false);
      }
    }
  });

  it('R28: a neutral cue, a solid\'s bracket and the boss\'s ring lay no wash', () => {
    const rec = recorder(1 / 32);
    const sink = { ...rec.sink, wash() { throw new Error('a mark that hurts nobody has no wash'); } } as WorldSink;
    warning(item('warning', { look: ENTRY_LOOK, form: 'tell', t: 0.3, size: 0.5 }), sink);
    arena(item('arena', { size: 6, form: 'fight', flags: 128, t: 1 }), sink);
    warning(item('warning', { look: SOLID_LOOK, shape: 'capsule', form: 'tell', t: 0.3, x: 0, y: 0, x2: 1, y2: 0, size: 0.3 }), sink);
    expect(rec.parts.length).toBeGreaterThan(3);
  });

  it('R27: a warning of the look `entry` is a neutral cue at any size; the same circle of another look is a danger tell', () => {
    const danger = new Set([n.edge, pal.core, pal.fill, pal.bright]);
    for (const size of [0.3, 1.7]) {
      const entry = recorder(1 / 32);
      warning(item('warning', { look: ENTRY_LOOK, form: 'tell', t: 0.3, size }), entry.sink);
      expect(entry.parts.length).toBeGreaterThan(0);
      for (const p of entry.parts) expect(danger.has(p.colour)).toBe(false);
      expect(count(entry.parts, 0, 0)).toBe(0);
    }
    const tell = recorder(1 / 32);
    warning(item('warning', { look: 'circle', form: 'tell', t: 0.3, size: 1.7 }), tell.sink);
    expect(tell.parts.some((p) => p.colour === pal.fill)).toBe(true);
  });

  it('R29: the strike\'s first tick lays the dark outer edge pale, once, and changes nothing else', () => {
    expect(settingWord('flashing')).toBe('on');
    expect(flashes()).toBe(true);
    expect(flashes('on')).toBe(true);
    const live = withTicks({ ...lane, form: 'live', t: 1 }, 500, 540);
    const steady = recorder(1 / 32, 500 + ACCENT_TICKS + 1 / 64);
    hazard(live, steady.sink);
    expect(strikesNow(live, steady.sink)).toBe(false);
    // The first live state, drawn at any share between two ticks: a running game's 0 up to 1, a still's 1 whole.
    for (const now of [500, 500 + ACCENT_TICKS / 2, 500 + ACCENT_TICKS]) {
      const first = recorder(1 / 32, now);
      hazard(live, first.sink);
      expect(strikesNow(live, first.sink)).toBe(true);
      expect(first.parts.length).toBe(steady.parts.length);
      let changed = 0;
      first.parts.forEach((p, i) => {
        const q = steady.parts[i]!;
        expect({ ...p, colour: 0 }).toEqual({ ...q, colour: 0 });
        if (p.colour !== q.colour) {
          changed++;
          expect([q.colour, q.alpha, p.colour]).toEqual([n.edge, 1, pal.bright]);
        }
      });
      expect(changed).toBe(steady.parts.filter((p) => p.colour === n.edge).length);
      expect(changed).toBeGreaterThan(0);
    }
    // The player's word of `flashing` on the sink (GAME-PLAN-settings.md l.36): at `reduced` and at `off` the
    // first live tick is the steady outline, part for part; at `on` it wears the accent.
    for (const word of ['reduced', 'off']) {
      expect(flashes(word)).toBe(false);
      const calm = recorder(1 / 32, 500);
      hazard(live, { ...calm.sink, flashing: word } as WorldSink);
      expect(calm.parts).toEqual(steady.parts);
    }
    const lit = recorder(1 / 32, 500);
    hazard(live, { ...lit.sink, flashing: 'on' } as WorldSink);
    expect(lit.parts.some((p) => p.colour === pal.bright && p.alpha === 1)).toBe(true);
    // Not before it is live, not in the tell however near its end, not in a later tick, not with no tick on the item.
    const before = recorder(1 / 32, 499.5);
    expect(strikesNow(live, before.sink)).toBe(false);
    const tell = withTicks({ ...lane, form: 'tell', t: 0.999 }, 500, 540);
    expect(strikesNow(tell, recorder(1 / 32, 500).sink)).toBe(false);
    expect(strikesNow(live, recorder(1 / 32, 539).sink)).toBe(false);
    // The state after the first live one, as a still draws it: no second accent.
    expect(strikesNow(live, recorder(1 / 32, 500 + ACCENT_TICKS + 1).sink)).toBe(false);
    expect(strikesNow(item('hazard', { ...lane, form: 'live', t: 1 }), recorder(1 / 32, 500).sink)).toBe(false);
    const noMoment = recorder(1 / 32);
    delete (noMoment.sink as { now?: number }).now;
    expect(strikesNow(live, noMoment.sink)).toBe(false);
    // An event's warning that has gone live strikes the same way.
    const event = { ...item('warning', { look: 'capsule', form: 'live', t: 1, size: 1, x2: 20, y2: 5 }), liveAt: 500 } as WorldItem;
    const a = recorder(1 / 32, 500.25);
    warning(event, a.sink);
    expect(a.parts.some((p) => p.colour === n.edge)).toBe(false);
    const b = recorder(1 / 32, 520);
    warning(event, b.sink);
    expect(b.parts.some((p) => p.colour === n.edge)).toBe(true);
  });

  it('R30: the sink\'s two settings paint the picture; absent, the settings\' own starts do', () => {
    // (An earlier test turned the look and back, which makes the numbers again: the same numbers, a new object.)
    expect(paintNumbers()).toEqual(n);
    expect(paintNumbers()).toBe(paintNumbers());
    expect(paintNumbers(n.highlight, settingWord('danger_mark_palette'))).toBe(paintNumbers());
    const high = paintNumbers(true);
    expect(high).toBe(paintNumbers(true));
    expect(high.highlight).toBe(true);
    expect(high.palette).toEqual(n.palette);
    const point = 1 / 32;
    expect(widths(high, point).dark).toBeCloseTo(widths(n, point).dark + high.highlightDarkPt * point, 10);
    // The switch widens a danger mark's rim: a neutral cue's and the boss's ring's stay as they were.
    expect(widths(high, point, false)).toEqual(widths(n, point, false));
    expect(widths(n, point, false)).toEqual(widths(n, point));

    const card = CARDS.lane!;
    const plain = recorder(point);
    paintDanger(card, 0.37, false, plain.sink);
    const lit = recorder(point);
    paintDanger(card, 0.37, false, { ...lit.sink, highlightAttacks: true } as WorldSink);
    const washOf = (parts: Part[]): number => parts.find((p) => p.colour === pal.fill)!.alpha;
    expect(washOf(lit.parts)).toBeCloseTo(washOf(plain.parts) + (high.washFrom - n.washFrom), 10);
    expect(high.washFrom).toBeGreaterThan(n.washFrom);
    const off = recorder(point);
    paintDanger(card, 0.37, false, { ...off.sink, highlightAttacks: false } as WorldSink);
    expect(off.parts).toEqual(plain.parts);

    const words = ['default', 'red_green', 'blue_yellow'];
    expect(words).toContain(settingWord('danger_mark_palette'));
    expect(new Set(words.map((word) => dangerPalette(word).core)).size).toBe(words.length);
    for (const word of words) {
      const rec = recorder(point);
      paintDanger(card, 0.37, false, { ...rec.sink, markPalette: word } as WorldSink);
      const want = dangerPalette(word);
      expect(rec.parts[0]!.colour, word).toBe(want.fill);
      expect(rec.parts.some((p) => p.colour === want.core), word).toBe(true);
      expect(rec.parts[rec.parts.length - 1]!.colour, word).toBe(want.bright);
    }
    const cue = recorder(point);
    arena(item('arena', { size: 6, form: 'fight', flags: 128, t: 1 }), cue.sink);
    const cueLit = recorder(point);
    arena(item('arena', { size: 6, form: 'fight', flags: 128, t: 1 }), { ...cueLit.sink, highlightAttacks: true } as WorldSink);
    expect(cueLit.parts).toEqual(cue.parts);
  });

  // THE FALLING BLOCK'S SHADOW IS NOT THE MARKS' (game-plan/ENEMIES-bosses.md l.442: "the block's shadow grows
  // inside it as the fill closes"). The lead's pick of Dec 9, 2026, 12:24 PM MT on the strip of MARKS 187:
  // "MY PICK: THE GAME TODAY ... The flat shadow of the floors does that already; it is the contact shadow of
  // the lying block itself, so the block lands exactly into it; and it is ONE shadow." It is drawn by the
  // floors' painter (src/world/floors/raised.ts, by FALLEN_BLOCK.fall of look.ts). Written BEFORE the going
  // (red first): the painter laid a round shade for the word `block`, which no builder ever wrote.
  it('the word `block` on the Block Drop\'s whole round mark lays no shadow of the marks: the mark is painted as it is with no word, part for part, through the tell and in the strike, and no part wears the contact shadow\'s colour', () => {
    const point = 1 / 80;
    const shadow = parseInt(settingWord('contact_shadow_rgb').slice(1), 16);
    const ring = { x: -2.3, y: 1.9, size: kitCardNumber('S2', 'Tell', 'radius_L'), look: 'circle.Heavy' };
    const moments = [...[0, 0.1, 0.25, 0.5, 0.75, 0.9, 1].map((t) => ({ form: 'tell', t })), { form: 'live', t: 0 }];
    for (const m of moments) {
      const worded = recorder(point);
      hazard(item('hazard', { ...ring, ...m, mark: 'block' as WorldItem['mark'] }), worded.sink);
      const plain = recorder(point);
      hazard(item('hazard', { ...ring, ...m }), plain.sink);
      expect(plain.parts.length, JSON.stringify(m)).toBeGreaterThan(0);
      expect(worded.parts, JSON.stringify(m)).toEqual(plain.parts);
      expect(worded.parts.filter((q) => q.colour === shadow).length, JSON.stringify(m)).toBe(0);
    }
  });
});

// The plan's numbers of the paint, by the names the data gives them (DV18; kit/REQUESTS.md R31).
describe('the numbers by their names', () => {
  it('the wash and what the switch adds are the plan\'s per cent, as shares', () => {
    const from = proseNumber('mark_fill_from_pct');
    const release = proseNumber('mark_fill_release_pct');
    expect(n.washFrom).toBeCloseTo(from / 100, 12);
    expect(n.washFrom + n.washClimb).toBeCloseTo(release / 100, 12);
    expect(release).toBeGreaterThan(from);
    const high = paintNumbers(true);
    expect(high.washFrom).toBeCloseTo((from + proseNumber('highlight_mark_fill_add_pct')) / 100, 12);
    expect(high.washFrom + high.washClimb).toBeCloseTo((release + proseNumber('highlight_mark_fill_add_pct')) / 100, 12);
    expect(high.highlightDarkPt).toBe(proseNumber('highlight_dark_rim_add_pt'));
  });

  it('the edges: the dark edge in L, the pale edge its share and its floor in points, the surround\'s floor in device pixels', () => {
    expect(n.darkL).toBe(proseNumber('danger_border_L'));
    expect(n.paleShare).toBe(proseNumber('pale_edge_dark_share'));
    expect(n.palePt).toBe(proseNumber('pale_edge_min_pt'));
    expect(n.surroundPx).toBe(proseNumber('front_surround_min_px'));
    expect(n.surroundL).toBe(settingNumber('front_surround_L'));
    // No screen: the width in L. A screen whose pixel is long in L: the floor in pixels holds.
    expect(widths(n, 1 / 32).surround).toBe(n.surroundL);
    expect(widths(n, 1 / 32, true, 0).surround).toBe(n.surroundL);
    const fine = n.surroundL / n.surroundPx / 4;
    expect(widths(n, 1 / 32, true, fine).surround).toBe(n.surroundL);
    const coarse = (n.surroundL / n.surroundPx) * 3;
    expect(widths(n, 1 / 32, true, coarse).surround).toBeCloseTo(n.surroundPx * coarse, 12);
    expect(widths(n, 1 / 32, false, coarse).surround).toBeCloseTo(n.surroundPx * coarse, 12);
    // The painter hands the sink's pixel on: a front on a coarse screen is laid with the wider surround.
    const card = CARDS.lane!;
    const plain = recorder(1 / 32);
    paintDanger(card, 0.4, false, plain.sink);
    const wide = recorder(1 / 32);
    paintDanger(card, 0.4, false, { ...wide.sink, pixelL: coarse } as WorldSink);
    expect(wide.parts).not.toEqual(plain.parts);
    const same = recorder(1 / 32);
    paintDanger(card, 0.4, false, { ...same.sink, pixelL: fine } as WorldSink);
    expect(same.parts).toEqual(plain.parts);
  });

  it('the fronts: the Disk\'s and the Cone\'s laws, the Cone\'s side, the plan\'s strength of the core', () => {
    const d = { from: proseNumber('disk_front_from'), run: proseNumber('disk_front_run'), of: proseNumber('disk_front_of') };
    const c = { from: proseNumber('cone_front_from'), run: proseNumber('cone_front_run'), of: proseNumber('cone_front_of') };
    for (const t of [0, 0.25, 0.5, 1]) {
      expect(diskShare(t)).toBeCloseTo((d.from + d.run * t) / d.of, 12);
      expect(coneShare(t)).toBeCloseTo((c.from + c.run * t) / c.of, 12);
    }
    expect(diskShare(-1)).toBe(diskShare(0));
    expect(coneShare(2)).toBe(coneShare(1));
    expect(coneShare(1)).toBeCloseTo(1, 12);
    expect(n.coneSideRad).toBeCloseTo((proseNumber('cone_arc_side_deg') * Math.PI) / 180, 12);
    try {
      expect(paintLook('plan')).toBe('plan');
      expect(paintNumbers().coreStrength).toBe(proseNumber('core_stroke_strength'));
    } finally {
      paintLook('approved');
    }
  });

  it('the neutral cue\'s two colours are the settings\'', () => {
    expect(NEUTRAL.outer).toBe(parseInt(settingWord('neutral_cue_outer_rgb').slice(1), 16));
    expect(NEUTRAL.inner).toBe(parseInt(settingWord('neutral_cue_inner_rgb').slice(1), 16));
    expect(NEUTRAL.outer).not.toBe(NEUTRAL.inner);
  });
});

describe('the source', () => {
  it('reads no wall clock and no chance, and types no colour of danger', () => {
    const dir = new URL('../../../src/world/marks/', import.meta.url);
    const files = readdirSync(dir).filter((f) => f.endsWith('.ts'));
    expect(files.length).toBeGreaterThan(3);
    for (const f of files) {
      const text = readFileSync(new URL(f, dir), 'utf8');
      expect(text, f).not.toMatch(/Math\.random|Date\.now|new Date|performance\.now|setTimeout|setInterval|requestAnimationFrame/);
      // The danger colours are the plan's table's: none is typed here.
      for (const c of Object.values(n.palette)) expect(text.toLowerCase(), f).not.toContain(c.toString(16).padStart(6, '0'));
    }
  });
});

// The fault of main 7fcf9876 (the lead's mail of Dec 3, 2026, 7:50 AM MT): the scene laid a warning of the
// look `entry` and the painter on main had no case for it, so the picture threw. The looks below are the
// scene's own list (src/scenes/level/table.ts, casesOf: "every look and form a kind's row can be asked to
// draw, as the model writes them"); none is typed here.
describe('every look the scene can lay on a mark has a case and draws', () => {
  /** The looks of the grounds of a fight this part paints (numbers.ts, FORK_TRAIL, GRAFT_SEAM). */
  const GROUND_LOOKS: readonly string[] = [FORK_TRAIL.look, GRAFT_SEAM.look];
  const geometry = { x: 3, y: 4, x2: 6, y2: 5, size: 2, size2: 1, angle: 0.3, arc: 0.6, t: 0.5, value: 1 };
  for (const [kind, look, painter] of MARK_ROWS) {
    const listed = casesOf(kind as ItemKind);
    const isList = listed.every(([l, f]) => !l.includes('\u0000') && !f.includes('\u0000'));
    // A kind whose looks are no list of the scene (`ring`: its looks are words of the contract) is asked for
    // the one look this part registers, read from its own row.
    // The gold cue of an elite coming back is SCENE 29's (its word RING_COMING): a base whose scene lists the
    // row's looks and has not that word yet (main from T32 to T33: SCENE 28 alone) lists no `coming`, and the
    // marks' row is then ahead of the scene's list and asked for its own look. Where the scene has the word,
    // its list must hold the look, and a look the list holds not is 0 cases and red.
    // The facing blade is an item of the scene's own, as the roar's gust (facing.ts; the scene builder's mail
    // of Dec 5, 2026, 10:32 PM MT: "the look is NOT in my WARNING_LOOKS / casesOf('warning') ...: an item of
    // the scene's own ... So marks.test.ts should go on asking the row by its own look"; looks.test.ts holds
    // the scene's list equal to the cases with a card, and this look has none). The row is asked for its own
    // look wherever the scene's list holds it not, with the scene's switch FACING_MARK or without.
    const aheadFacing = isList && look === 'facing' && !listed.some(([l]) => l === look);
    // The row of a body's status marks (MARKS 165) is an item of the scene's own with no stand-in: the scene's
    // table of stand-ins names no such look, and the row is asked for its own (status-item.test.ts holds the rest).
    const aheadStatus = isList && kind === 'status' && !listed.some(([l]) => l === look);
    // A fight's neutral ground (MARKS 209, the Sand-Khan's entry trails; src/scenes/level/model.ts, fightGrounds) is
    // an item of the scene's own too, listed by the ground's word and by no table of looks: asked for its own look
    // (fork-trail.test.ts and graft-seam.test.ts hold the rest, the scene's listing with it).
    const aheadGround = isList && kind === 'warning' && GROUND_LOOKS.includes(look) && !listed.some(([l]) => l === look);
    const ahead = aheadFacing || aheadStatus || aheadGround || (isList && look === COMING_LOOK && !('RING_COMING' in sceneKinds) && !listed.some(([l]) => l === look));
    const cases: [string, string][] = isList && !ahead ? listed.filter(([l]) => look === ANY || l === look) : look === ANY ? [] : [[look, '']];
    it(`the row ${kind}${look === ANY ? '' : ` ${look}`}: the scene names its looks, ${cases.length} cases`, () => {
      expect(cases.length).toBeGreaterThan(0);
      const caught = painterFaults().length;
      for (const [l, form] of cases) {
        // A solid's mark and a neutral's say their geometry in `shape` (the scene's model.ts): asked here as the ridge's, a lane.
        const it0 = item(kind, { ...geometry, look: l, form, ...(l === SOLID_LOOK || l === NEUTRAL_LOOK ? { shape: 'capsule' } : {}) });
        const rec = recorder(1 / 32);
        expect(() => painter(it0, rec.sink), `${kind} look "${l}" form "${form}"`).not.toThrow();
        expect(rec.parts.length, `${kind} look "${l}" form "${form}" lays something`).toBeGreaterThan(0);
        expect(unknownLooks(), `${kind} look "${l}" has a case`).not.toContain(`${kind} ${l}`);
        // The row's painter is guarded: a throw caught there would hide here, so none may have been caught.
        expect(painterFaults().slice(caught), `${kind} look "${l}" form "${form}" threw nothing`).toEqual([]);
        // The facing blade is no danger mark and has no card (facing.ts).
        // Nor has a fight's neutral ground (fork-trail.ts, graft-seam.ts).
        if ((kind === 'hazard' || kind === 'warning') && l !== ENTRY_LOOK && l !== 'facing' && !GROUND_LOOKS.includes(l)) expect(() => cardOf(it0), `cardOf, ${kind} look "${l}"`).not.toThrow();
      }
    });
  }

  it('a look nobody knows never throws the picture away: its plain circle is drawn and the look is said once', () => {
    const said = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      const strange = item('hazard', { ...geometry, look: 'spiral.Heavy', form: 'tell' });
      expect(() => cardOf(strange)).toThrow(/no shape "spiral\.Heavy"/);
      const first = recorder(1 / 32);
      expect(() => hazard(strange, first.sink)).not.toThrow();
      const again = recorder(1 / 32);
      warning(item('warning', { ...geometry, look: 'spiral', form: 'tell' }), again.sink);
      hazard(strange, again.sink);
      // a circle of the mark's size at its place, as a danger mark: its wash lies on the middle and on no place beyond it
      const round = recorder(1 / 32);
      hazard(item('hazard', { ...geometry, look: 'circle.Heavy', form: 'tell' }), round.sink);
      expect(first.parts).toEqual(round.parts);
      expect(count(first.parts, geometry.x, geometry.y)).toBeGreaterThan(0);
      expect(count(first.parts, geometry.x + geometry.size * 2, geometry.y)).toBe(0);
      expect(said).toHaveBeenCalledTimes(2);
      expect(String(said.mock.calls[0]![0])).toContain('spiral.Heavy');
      expect(unknownLooks()).toEqual(['hazard spiral.Heavy', 'warning spiral']);
    } finally {
      said.mockRestore();
    }
  });

  it('a palette word of the sink that the plan\'s table does not hold paints the setting\'s own and is said once', () => {
    const said = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      const own = paintNumbers(undefined, settingWord('danger_mark_palette'));
      expect(paintNumbers(undefined, 'no such palette').palette).toEqual(own.palette);
      expect(paintNumbers(undefined, 'no such palette').palette).toEqual(own.palette);
      expect(said).toHaveBeenCalledTimes(1);
      const sink = { ...recorder(1 / 32).sink, markPalette: 'no such palette' } as WorldSink;
      expect(() => hazard(item('hazard', { ...geometry, look: 'circle.Heavy', form: 'tell' }), sink)).not.toThrow();
    } finally {
      said.mockRestore();
    }
  });
});

// The lead's mail of Dec 3, 2026, 7:55 AM MT (BUILD-28 2d): a swept shot's line is "as wide as the disk, round
// at both ends, half a disk past the length and half a disk behind the origin"; the charge's lane of the
// approved FX6-3 stays square. The item tells the two apart by the kind of its printed footprint (seam.ts).
describe('the ends of a lane by the kind of its printed footprint', () => {
  const lane = item('hazard', { look: 'capsule.Hit', form: 'tell', t: 0.5, x: 0, y: 0, x2: 4, y2: 0, size: 0.5 });
  const marked = (mark: string): WorldItem => ({ ...lane, mark }) as WorldItem;

  it('no word, `none`, `lane`, `stampede`, `clamp` and `fissure` are square; `boltLine` is the capsule, round at both ends', () => {
    expect(cardOf(lane)).toMatchObject({ kind: 'lane', square: true });
    for (const mark of ['lane', 'stampede', 'none', 'clamp', 'fissure', 'a word nobody knows']) expect(cardOf(marked(mark)), mark).toMatchObject({ square: true });
    expect(cardOf(marked('boltLine'))).toMatchObject({ square: false });
  });

  it('a round line is as wide as the disk and reaches half a disk past each end, and no corner of the square is painted', () => {
    const n = paintNumbers();
    const grow = n.outsetL;
    const r = lane.size + grow;
    const round = recorder(1 / 32);
    hazard(marked('boltLine'), round.sink);
    const square = recorder(1 / 32);
    hazard(lane, square.sink);
    // on the axis, just inside half a disk past the far end and behind the origin: painted
    expect(count(round.parts, 4 + r * 0.9, 0)).toBeGreaterThan(0);
    expect(count(round.parts, -r * 0.9, 0)).toBeGreaterThan(0);
    // beside the axis at the line's own half width: painted along the length
    expect(count(round.parts, 2, r * 0.9)).toBeGreaterThan(0);
    // beside the rectangle's corner, within the outset of it and beyond the round end: painted on the square
    // lane, not on the round line
    const near = grow * 0.6;
    expect(count(square.parts, 4 + lane.size + near, lane.size + near)).toBeGreaterThan(0);
    expect(count(round.parts, 4 + lane.size + near, lane.size + near)).toBe(0);
    // the square corner of the grown rectangle: painted on neither, the square lane's corners are round
    // (BUILD-36: "the paint's corners are round, not square")
    expect(count(square.parts, 4 + r * 0.9, r * 0.9)).toBe(0);
    expect(count(round.parts, 4 + r * 0.9, r * 0.9)).toBe(0);
    expect(count(round.parts, -r * 0.9, -r * 0.9)).toBe(0);
  });
});

// game-plan/ENEMIES-animation.md l.113: "A travelling body keeps its speed ... the lane behind it is cleared".
// The scene hands a live lane of a run from the back of its leading body to its far end
// (src/scenes/level/footprint.ts, keptLane, CUT_BEHIND; kit/REQUESTS.md R29 and R53): the painter lays the
// lane it is handed, so the floor behind the body carries no paint of the mark and the floor ahead all of it.
describe('a live lane of a run is cleared behind the body that runs it', () => {
  const whole = { x0: -3, y0: 2, x1: 9, y1: 7, r: 0.8 };
  const len = Math.hypot(whole.x1 - whole.x0, whole.y1 - whole.y0);
  const ux = (whole.x1 - whole.x0) / len;
  const uy = (whole.y1 - whole.y0) / len;
  /** A place of the floor by how far along the lane it is from its first end and how far beside its axis. */
  const at = (along: number, beside = 0): [number, number] => [whole.x0 + ux * along - uy * beside, whole.y0 + uy * along + ux * beside];
  /** The run at a place along the lane: the short shape that hurts about the body, and the body's circle. */
  const run = (along: number) => {
    const [bx, by] = at(along);
    const hurt = { kind: 'capsule', x0: bx - ux * 0.25, y0: by - uy * 0.25, x1: bx + ux * 0.25, y1: by + uy * 0.25, r: 0.4 } as const;
    const body = { x: bx, y: by, r: 0.6 };
    const kept = keptLane(whole, hurt, body);
    // The farther back of the two: the back of what hurts and the back of the body's circle.
    return { kept, back: Math.min(along - 0.25 - hurt.r, along - body.r) };
  };
  const live = (l: { x0: number; y0: number; x1: number; y1: number; r: number }, mark: string): WorldItem =>
    ({ ...item('hazard', { look: 'capsule.Hit', form: 'live', t: 1, x: l.x0, y: l.y0, x2: l.x1, y2: l.y1, size: l.r }), mark, liveAt: 500, endAt: 560 }) as WorldItem;
  const painted = (it: WorldItem): Part[] => {
    const rec = recorder(1 / 32, 520);
    hazard(it, rec.sink);
    return rec.parts;
  };
  const grow = paintNumbers().outsetL;

  // THE WORDS OF A LANE THAT IS CUT: the scene's list, READ and not typed (the scene builder's mail of Dec 5,
  // 2026, 9:27 PM MT: the list takes `chevrons` beside lane and stampede in round T50, a Charge lane in way A's
  // dress), and with it the marks' own dress word of a lane (numbers.ts, CHEVRON.word), so that the word is
  // held here before the scene lists it and after.
  const CUT_WORDS: readonly string[] = [...new Set<string>([...CUT_BEHIND, CHEVRON.word])];

  it('the scene\'s words of a lane that is cut are the marks\' square lanes, the two plain ones among them, and so is the lane in way A\'s dress', () => {
    expect([...CUT_BEHIND]).toEqual(expect.arrayContaining(['lane', 'stampede']));
    expect(CUT_WORDS).toContain('chevrons');
    for (const mark of CUT_WORDS) expect(cardOf(live(whole, mark)), mark).toMatchObject({ kind: 'lane', square: true });
  });

  for (const mark of CUT_WORDS) {
    it(`${mark}: no paint behind the body's back at any place of its run, all of the mark ahead of it`, () => {
      let last = -Infinity;
      for (const along of [0.3, 2, 4.5, 7, 9.5, 11.5]) {
        const { kept, back } = run(along);
        const parts = painted(live(kept, mark));
        expect(parts.length, `${along}`).toBeGreaterThan(0);
        // Behind: from just beyond the mark's own outset back to the lane's first end and past it, across its width.
        for (let d = back - grow - 0.02; d > -whole.r - grow - 0.5; d -= 0.11) {
          for (const beside of [0, whole.r * 0.6, -whole.r * 0.95]) expect(count(parts, ...at(d, beside)), `${along} behind ${d} ${beside}`).toBe(0);
        }
        // Ahead: the body's own ground and all the ground still to be struck, to the far end.
        for (let d = Math.max(back, -whole.r) + 0.02; d < len + whole.r; d += 0.11) {
          for (const beside of [0, whole.r * 0.6, -whole.r * 0.95]) expect(count(parts, ...at(d, beside)), `${along} ahead ${d} ${beside}`).toBeGreaterThan(0);
        }
        // The paint's hindmost corner is the body's back, grown by the mark's outset, and it never moves back.
        let hindmost = Infinity;
        for (const q of parts) {
          if (q.shape !== 'box') continue;
          for (const [a, b] of [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]] as const) {
            const cx = q.x + Math.cos(q.rot) * a * q.sx - Math.sin(q.rot) * b * q.sy;
            const cy = q.y + Math.sin(q.rot) * a * q.sx + Math.cos(q.rot) * b * q.sy;
            hindmost = Math.min(hindmost, (cx - whole.x0) * ux + (cy - whole.y0) * uy);
          }
        }
        expect(hindmost, `${along}`).toBeCloseTo(Math.max(back, -whole.r) - grow, 6);
        expect(hindmost, `${along}`).toBeGreaterThanOrEqual(last);
        last = hindmost;
      }
    });
  }

  it('RED CONTROL: the lane handed whole (as before the scene cut it) is painted behind the body at the same places', () => {
    const { back } = run(7);
    const parts = painted(live(whole, 'lane'));
    for (const d of [back - grow - 0.02, back - 2, 0.5]) expect(count(parts, ...at(d)), `${d}`).toBeGreaterThan(0);
  });

  it('in its tell the lane is whole: nothing is cut before the strike', () => {
    const tell = { ...live(whole, 'lane'), form: 'tell', t: 0.5 } as WorldItem;
    const parts = painted(tell);
    expect(count(parts, ...at(-whole.r * 0.5))).toBeGreaterThan(0);
    expect(count(parts, ...at(len + whole.r * 0.5))).toBeGreaterThan(0);
  });
});

// The gold cue of an elite going off at a boss's warning (the row `ring`, the look `going`; kit/REQUESTS.md
// R36; game-plan/ENEMIES-elites.md l.19 "a gold departure cue (LR70)", l.18 "never danger crimson").
describe('the gold cue of an elite going off', () => {
  const rim = eliteRim();
  const cue = (over: Partial<WorldItem> = {}): WorldItem => item('ring', { look: GOING_LOOK, form: 'elite', x: 3, y: 4, size: 0.5, angle: 0.7, facing: 1, t: 0.2, ...over });
  const laid = (it: WorldItem, now?: number) => {
    const rec = recorder(1 / 32, now);
    going(it, rec.sink);
    return rec.parts;
  };

  it('is the painter of the row for both of the elites\' forms, and of no other look of the row', () => {
    try {
      installMarks();
      for (const form of ['elite', 'namedElite']) expect(lookFor('ring', GOING_LOOK, form)).toBe(guarded('ring', going));
      expect(lookFor('ring', 'heal', 'elite')).toBeNull();
    } finally {
      for (const [kind, look] of MARK_ROWS) unregister(kind, look, ANY);
    }
  });

  it('is the elite rim\'s gold with its dark outside, whole strength, and no colour of a danger', () => {
    const parts = laid(cue());
    expect(parts.length).toBe(GOING.heads * 2 * 2);
    expect(new Set(parts.map((p) => p.colour))).toEqual(new Set([rim.darkRgb, rim.goldRgb]));
    for (const p of parts) expect([p.shape, p.alpha]).toEqual(['box', 1]);
    for (const palette of ['default', 'red_green', 'blue_yellow']) {
      for (const c of Object.values(dangerPalette(palette))) expect([rim.goldRgb, rim.darkRgb]).not.toContain(c);
    }
    // Every dark line is laid before the first gold one; a gold line is thinner and shorter than its dark.
    const firstGold = parts.findIndex((p) => p.colour === rim.goldRgb);
    expect(parts.slice(0, firstGold).every((p) => p.colour === rim.darkRgb)).toBe(true);
    expect(parts.slice(firstGold).every((p) => p.colour === rim.goldRgb)).toBe(true);
    for (let i = 0; i < firstGold; i++) {
      const d = parts[i]!;
      const g = parts[firstGold + i]!;
      expect(g.rot).toBe(d.rot);
      expect(g.sy).toBeLessThan(d.sy);
      expect(g.sx).toBeLessThan(d.sx);
      expect(g.sy).toBeGreaterThan(0);
    }
  });

  it('points the way he goes, ahead of his painted body and clear of it, whatever the way', () => {
    for (const angle of [0, 0.7, Math.PI / 2, Math.PI, -Math.PI / 2, -2.1]) {
      const it0 = cue({ angle });
      const parts = laid(it0);
      const ux = Math.cos(angle);
      const uy = Math.sin(angle);
      // His painted body stands on his point: its half length, and its middle.
      const half = (drawnLengthL(ELITE_CLASS) / eliteRadiusL()) * it0.size / 2;
      const mx = it0.x;
      const my = it0.y - half;
      let across = 0;
      let furthest = 0;
      for (const p of parts) {
        // The four corners of every line lie beyond his body's half length, and ahead of it along his way.
        for (const [a, b] of [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]] as const) {
          const cx = p.x + Math.cos(p.rot) * a * p.sx - Math.sin(p.rot) * b * p.sy;
          const cy = p.y + Math.sin(p.rot) * a * p.sx + Math.cos(p.rot) * b * p.sy;
          expect(Math.hypot(cx - mx, cy - my)).toBeGreaterThan(half);
          const along = (cx - mx) * ux + (cy - my) * uy;
          expect(along).toBeGreaterThan(half);
          furthest = Math.max(furthest, along);
        }
        across += (p.x - mx) * -uy + (p.y - my) * ux;
      }
      // The two arms of a head lie evenly to the two sides of his way.
      expect(Math.abs(across)).toBeLessThan(1e-9);
      // A head points his way: the furthest paint along his way lies on the line of his way, and none beyond.
      const px = mx + ux * (furthest - 1e-6);
      const py = my + uy * (furthest - 1e-6);
      expect(parts.some((p) => inPart(p, px, py))).toBe(true);
      expect(parts.some((p) => inPart(p, mx + ux * (furthest + 1e-3), my + uy * (furthest + 1e-3)))).toBe(false);
      // No head is far from him: the last lies within two of his body's lengths of its middle.
      expect(furthest).toBeLessThan(half * 4);
    }
  });

  it('is steady: the same at every share of his going and at every moment; nothing for no radius', () => {
    const base = laid(cue({ t: 0 }), 100);
    expect(laid(cue({ t: 0.5 }), 100.5)).toEqual(base);
    expect(laid(cue({ t: 1 }), 731)).toEqual(base);
    expect(laid(cue({ form: 'namedElite' }))).toEqual(base);
    expect(laid(cue({ size: 0 }))).toEqual([]);
  });

  it('grows with his radius and keeps the line\'s width', () => {
    const small = laid(cue({ size: 0.4 }));
    const big = laid(cue({ size: 0.8 }));
    small.forEach((p, i) => {
      expect(big[i]!.sy).toBe(p.sy);
      expect(big[i]!.sx).toBeGreaterThan(p.sx);
    });
  });
});

// The gold edge cue of an elite that comes back after a middle boss (the row `ring`, the look `coming`;
// game-plan/ENEMIES-bosses.md l.71 "each through the screen edge nearest where it left with an edge cue";
// ENEMIES-elites.md l.19 "with a gold edge cue"; the scene's mail of Dec 3, 2026, 10:21 AM MT).
describe('the gold edge cue of an elite coming back', () => {
  const rim = eliteRim();
  const view = { w: 24, h: 13.5 };
  const r = 0.5;
  const half = (drawnLengthL(ELITE_CLASS) / eliteRadiusL()) * r / 2;
  // THE PLAN'S BORDER (the lead's ruling of Dec 9, 2026, 4:55 AM MT, on the sheet of the built page of 7aad03e7,
  // where the outer head of the cue met the edge he came through with no pixel to spare: "the second place is
  // held inside the plan's rectangle at every edge AND inside what my rulings of 2:52 and 3:31 AM hold; at each
  // edge the inner of the two"; game-plan/BALANCE-feel.md l.405, the HUD-safe edge-marker boundary: "an inner
  // rectangle inset 0.50 L from left, right, and bottom edges and 0.30 L below the bottom of the top HUD
  // strip"). The cure is the scene's (its 2cf75d12, src/scenes/level/model.ts): no line of the painter changed
  // for it. The scene gives the border's two insets as a function (kinds.ts, edgeMarkerInsetsL): asked here,
  // no figure copied. Its hold of the second place was no function there (it stood in the model's list of
  // the cue), so the helper below said it over: UNTIL THAT LINE the helpers held the place to the view's own
  // edge (and across his way by his radius alone), which the scene no longer lists.
  // THE HOLD IS THE SCENE'S OWN FUNCTION NOW (the lead's order of Dec 9, 2026, 5:57 AM MT, row O2262: "the hold
  // as ONE exported function of the scene", then "one small sha of yours, tests alone, in which your helper
  // asks his function"; src/scenes/level/model.ts, comingHold, the scene's 291224cb, and with the HUD's parts
  // over the field its 5bf1c992): the helper below asks it and says no line of the hold over. The asserts of
  // these tests are as they were, the one of MARKS 183 too (the lead's word of 7:00 AM MT). ONE THING the
  // helper's own lines answered otherwise, READ and laid by no test here: a field narrower than its two holds
  // (the helper gave the far hold, the scene gives the field's middle).
  const border = sceneKinds.edgeMarkerInsetsL();
  /** The point of the recorder these tests lay on, in L (`laid` below). */
  const POINT_L = 1 / 32;
  const between = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));
  /**
   * His place as the scene holds it for the cue's second place: inside the plan's rectangle at every edge and
   * inside the holds of 2:52 AM (across his way, his radius) and of 3:31 AM (on a level way, comingTopL under
   * the top), at each edge the inner of the two. `angle`: his way (upright through the top or the bottom
   * edge, level through a side edge); `strip`: the foot of the app's top strip in the view (none: its top);
   * `parts`: the HUD's parts that lie over the field (none: the field alone holds the place).
   */
  const held = (x: number, y: number, angle = 0, strip = 0, size = r, parts: readonly ComingPart[] = []): [number, number] => {
    const upright = Math.abs(Math.sin(angle)) > Math.abs(Math.cos(angle));
    const at = comingHold({ x, y, upright, radius: size, field: { left: 0, right: view.w, top: strip, bottom: view.h }, pointL: POINT_L, over: parts, angle });
    return [at.x, at.y];
  };
  /** The cue of an elite at a place, coming the way `angle`, as the scene lists it: the second place is his place held so. */
  const cue = (x: number, y: number, angle: number, over: Partial<WorldItem> = {}): WorldItem => {
    const [x2, y2] = held(x, y, angle);
    return item('ring', { look: COMING_LOOK, form: 'elite', x, y, x2, y2, size: r, angle, facing: 1, t: 0, ...over });
  };
  const laid = (it: WorldItem, by: WorldPainter = coming, now?: number) => {
    const rec = recorder(POINT_L, now);
    by(it, rec.sink);
    return rec.parts;
  };
  const corners = (p: Part): [number, number][] => ([[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]] as const).map(([a, b]) => [
    p.x + Math.cos(p.rot) * a * p.sx - Math.sin(p.rot) * b * p.sy,
    p.y + Math.sin(p.rot) * a * p.sx + Math.cos(p.rot) * b * p.sy,
  ]);
  // The four edges: where the rules set him down beyond it (the margin and his radius), and the way in.
  const out = spawnMarginL() + r;
  const edges: [string, number, number, number][] = [
    ['left', -out, 6, 0],
    ['right', view.w + out, 6, Math.PI],
    ['top', 9, -out, Math.PI / 2],
    ['bottom', 9, view.h + out, -Math.PI / 2],
  ];

  it('is the painter of the row for both of the elites\' forms, beside the going\'s', () => {
    try {
      installMarks();
      for (const form of ['elite', 'namedElite']) {
        expect(lookFor('ring', COMING_LOOK, form)).toBe(guarded('ring', coming));
        expect(lookFor('ring', GOING_LOOK, form)).toBe(guarded('ring', going));
      }
    } finally {
      for (const [kind, look] of MARK_ROWS) unregister(kind, look, ANY);
    }
  });

  it('is the going\'s heads once he is inside the view: the same gold, the same dark, ahead of his body', () => {
    for (const angle of [0, 0.7, Math.PI / 2, Math.PI, -Math.PI / 2, -2.1]) {
      const it0 = cue(9, 6, angle);
      const parts = laid(it0);
      expect(parts).toEqual(laid(it0, going));
      expect(parts.length).toBe(GOING.heads * 2 * 2);
      expect(new Set(parts.map((p) => p.colour))).toEqual(new Set([rim.darkRgb, rim.goldRgb]));
    }
  });

  it('lies wholly inside the edge he comes through while he is outside, the first head against it', () => {
    for (const [name, x, y, angle] of edges) {
      const it0 = cue(x, y, angle);
      const parts = laid(it0);
      expect(parts.length, name).toBe(GOING.heads * 2 * 2);
      const ux = Math.cos(angle);
      const uy = Math.sin(angle);
      const [ex, ey] = held(x, y, angle);
      let hindmost = Infinity;
      let furthest = -Infinity;
      for (const p of parts) {
        for (const [cx, cy] of corners(p)) {
          expect(cx, name).toBeGreaterThan(-1e-9);
          expect(cx, name).toBeLessThan(view.w + 1e-9);
          expect(cy, name).toBeGreaterThan(-1e-9);
          expect(cy, name).toBeLessThan(view.h + 1e-9);
          const inward = (cx - ex) * ux + (cy - ey) * uy;
          hindmost = Math.min(hindmost, inward);
          furthest = Math.max(furthest, inward);
        }
      }
      // The first head's hindmost paint is on the line of the held place (the plan's border), or ahead of his
      // body where that lies further in (through the bottom edge his painted body, which stands on his
      // point, reaches into the view first).
      const body = half - ((ex - x) * ux + (ey - (y - half)) * uy);
      if (body > 0) {
        expect(name).toBe('bottom');
        expect(hindmost, name).toBeGreaterThan(body);
        expect(hindmost, name).toBeLessThan(body + half / 4);
      } else {
        expect(hindmost, name).toBeCloseTo(0, 9);
      }
      // And no head is far from the edge: the last lies within two of his body's lengths of it.
      expect(furthest, name).toBeLessThan(half * 4);
      // THE OUTER HEAD ON THE PLAN'S BORDER (the lead's order of Dec 9, 2026, 5:07 AM MT: "one new assert holds
      // the outer head that far inside each edge of the view"): all of the cue's paint lies inside the plan's
      // rectangle, and the outer head's hindmost paint stands on its border at the edge he comes through
      // (or ahead of his body where that lies further in, as above).
      const xs = parts.flatMap((p) => corners(p).map(([cx]) => cx));
      const ys = parts.flatMap((p) => corners(p).map(([, cy]) => cy));
      expect(Math.min(...xs), name).toBeGreaterThan(border.sides - 1e-9);
      expect(view.w - Math.max(...xs), name).toBeGreaterThan(border.sides - 1e-9);
      expect(Math.min(...ys), name).toBeGreaterThan(border.underStrip - 1e-9);
      expect(view.h - Math.max(...ys), name).toBeGreaterThan(border.sides - 1e-9);
      const within = name === 'left' ? Math.min(...xs) : name === 'right' ? view.w - Math.max(...xs) : name === 'top' ? Math.min(...ys) : view.h - Math.max(...ys);
      if (!(body > 0)) expect(within, name).toBeCloseTo(name === 'top' ? border.underStrip : border.sides, 9);
      // The going's heads at the same place would lie outside the view, in part at least, through the top and the left.
      if (name === 'top' || name === 'left') {
        expect(laid(it0, going).some((p) => corners(p).some(([cx, cy]) => cx < 0 || cy < 0)), name).toBe(true);
      }
    }
  });

  it('moves without a jump as he comes in, and is steady in the share and in the moment', () => {
    for (const [name, x, y, angle] of edges) {
      const ux = Math.cos(angle);
      const uy = Math.sin(angle);
      let last: Part[] | null = null;
      const step = out / 64;
      for (let d = 0; d <= out * 2; d += step) {
        const parts = laid(cue(x + ux * d, y + uy * d, angle));
        if (last) parts.forEach((p, i) => expect(Math.hypot(p.x - last![i]!.x, p.y - last![i]!.y), name).toBeLessThan(step + 1e-9));
        last = parts;
      }
      const base = laid(cue(x, y, angle, { t: 0 }), coming, 100);
      expect(laid(cue(x, y, angle, { t: 0.6 }), coming, 100.5), name).toEqual(base);
      expect(laid(cue(x, y, angle, { t: 1, form: 'namedElite' }), coming, 731), name).toEqual(base);
    }
    expect(laid(cue(9, 6, 0, { size: 0 }))).toEqual([]);
  });

  it('takes a list that hands no second place for none: the heads then lie ahead of his body', () => {
    // A blank item's second place (0, 0), of an elite anywhere.
    for (const [x, y] of [[9, 6], [0.3, 0.2], [-40, 55]] as const) {
      const none = item('ring', { look: COMING_LOOK, form: 'elite', x, y, size: r, angle: Math.PI, facing: 1, t: 0 });
      expect([none.x2, none.y2]).toEqual([0, 0]);
      expect(laid(none)).toEqual(laid(none, going));
    }
  });

  it('lies under the top strip of the app while he is behind it, however tall the strip: the second place is the scene\'s', () => {
    // The scene holds his place under the strip (its rev 8: never above the view's top and hudTop x zoom),
    // and since the lead's ruling of Dec 9, 2026, 4:55 AM MT on the plan's border under the strip's foot.
    // RED CONTROL: until MARKS 16 a second place farther than twice the margin and his radius was taken
    // for none, and under a strip the cue lay behind the app's bar: each strip here is past that reach.
    const down = Math.PI / 2;
    for (const strip of [out * 1.5, 2.59375, out * 4, 9]) {
      expect(out + strip).toBeGreaterThan(out * 2);
      let last: Part[] | null = null;
      const step = out / 64;
      for (let d = 0; d <= out + strip + half * 4; d += step) {
        const y = -out + d;
        const [, y2] = held(9, y, down, strip);
        expect(y2).toBeCloseTo(Math.max(y, strip + border.underStrip), 12);
        const parts = laid(cue(9, y, down, { y2 }));
        const least = Math.min(...parts.flatMap((p) => corners(p).map(([, cy]) => cy)));
        // No paint behind the strip nor nearer its foot than the plan's border, and while his body is behind
        // that line the first head's hindmost paint is on it.
        expect(least, `${strip} ${d}`).toBeGreaterThan(strip + border.underStrip - 1e-9);
        if (y + half < strip + border.underStrip) expect(least, `${strip} ${d}`).toBeCloseTo(strip + border.underStrip, 9);
        if (last) parts.forEach((p, i) => expect(Math.hypot(p.x - last![i]!.x, p.y - last![i]!.y), `${strip}`).toBeLessThan(step + 1e-9));
        last = parts;
      }
      // Once he is under the strip the heads are the going's, ahead of his body.
      const inside = cue(9, strip + half * 4, down, { y2: strip + half * 4 });
      expect(laid(inside)).toEqual(laid(inside, going));
    }
  });

  // THE SECOND PLACE ACROSS HIS WAY (the lead's ruling of Dec 9, 2026, 2:52 AM MT: "the place of the cue across
  // the line he comes on is held to the view as its place along that line is, so that the whole cue stands
  // inside the side edge"; his order of 3:31 AM MT: "the heads laid from the held place (x2, y2) across his
  // way"). The scene's c541b9ec holds the second place inside each side edge by his radius across his way
  // (src/scenes/level/model.ts, heldBetween); until this line the heads took their place across his way from
  // his own place and read the second place only for how far along the first head lies, so at a corner they
  // stood half out through the side edge (the scene's still of the built page of 8467a8e9, step 5500).
  // The place is the scene's hold (`held` above): across his way his radius, or the plan's inset where greater.
  const mean = (parts: Part[]): [number, number] => [parts.reduce((a, p) => a + p.x, 0) / parts.length, parts.reduce((a, p) => a + p.y, 0) / parts.length];

  it('at a corner stands whole inside the side edge: the heads are laid from the second place across his way', () => {
    // Through the top and the bottom edge, and inside the view beside a side edge (the still's elite stood
    // 0.03 L inside the left edge): his own place across his way is out of the view or nearer the side edge
    // than the heads reach to a side.
    const down = Math.PI / 2;
    for (const x of [-0.4, -0.1, 0.03, 0.25, view.w - 0.25, view.w - 0.03, view.w + 0.4]) {
      for (const [y, angle] of [[-out, down], [3, down], [view.h + out, -down], [view.h - 3, -down]] as const) {
        const [x2, y2] = held(x, y, angle);
        expect(x2).toBeCloseTo(between(x, Math.max(r, border.sides), view.w - Math.max(r, border.sides)), 12);
        const parts = laid(cue(x, y, angle, { x2, y2 }));
        expect(parts.length).toBe(GOING.heads * 2 * 2);
        for (const p of parts) for (const [cx] of corners(p)) {
          expect(cx, `${x} ${y}`).toBeGreaterThan(-1e-9);
          expect(cx, `${x} ${y}`).toBeLessThan(view.w + 1e-9);
        }
        // The heads' line is the second place's: the two arms of a head lie evenly about it.
        expect(mean(parts)[0], `${x} ${y}`).toBeCloseTo(x2, 9);
      }
    }
    // Through a side edge beside the bottom: whole over the bottom edge; and at either corner the heads' line
    // is the second place's less the lift (half his painted body), as it is his own place's less the lift.
    for (const y of [-0.4, 0.03, 0.25, view.h - 0.25, view.h - 0.03, view.h + 0.4]) {
      for (const [x, angle] of [[-out, 0], [3, 0], [view.w + out, Math.PI], [view.w - 3, Math.PI]] as const) {
        const [x2, y2] = held(x, y, angle);
        const parts = laid(cue(x, y, angle, { x2, y2 }));
        // Whole over the bottom edge, and whole under the top (the hold of 3:31 AM: comingTopL under it).
        for (const p of parts) for (const [, cy] of corners(p)) {
          expect(cy, `${x} ${y}`).toBeLessThan(view.h + 1e-9);
          expect(cy, `${x} ${y}`).toBeGreaterThan(-1e-9);
        }
        expect(mean(parts)[1], `${x} ${y}`).toBeCloseTo(y2 - half, 9);
      }
    }
  });

  // UNDER A PART OF THE HUD THAT LIES OVER THE FIELD (the lead's order of Dec 9, 2026, 7:00 AM MT, S1, row O2289,
  // on a made ride at 1920 by 1080, where the tray of slots hangs under the strip's foot at the upper left and
  // lay over a cue held there: "the hold of the cues place stands clear of every part of the HUD that lies
  // over the field"; the scene's 5bf1c992, comingHold with `over`). UNTIL THE HELPER ASKED THE SCENE'S OWN
  // FUNCTION (the lead's order of 5:57 AM MT, row O2262: "one small sha of yours, tests alone, in which your
  // helper asks his function") it said the hold's lines over and knew of no part, so these tests laid a cue
  // where the scene lists none: under the tray's width the cue's paint lay over the tray (the red of this test).
  // HAND-SET, the test's own: a part at the upper left of the view, about the tray's place and size in L at
  // 1920 by 1080 (the scene builder's mail of 9:06 AM MT: x 20 to 482 px, rows 115 to 279; 80 px an L); no
  // figure of the contract is asked here, the scene's own tests ask the contract (tests/scenes/level/coming-tray.test.ts).
  it('under a part of the HUD that lies over the field stands clear of it, as the scene lists it; beside it and under it nothing moves', () => {
    const tray = { x: 0.25, y: 0, w: 5.775, h: 2.05 };
    const foot = tray.y + tray.h;
    const down = Math.PI / 2;
    /** The box of all the cue lays. */
    const boxOf = (parts: Part[]) => {
      const all = parts.flatMap((p) => corners(p));
      return { x0: Math.min(...all.map(([cx]) => cx)), x1: Math.max(...all.map(([cx]) => cx)), y0: Math.min(...all.map(([, cy]) => cy)), y1: Math.max(...all.map(([, cy]) => cy)) };
    };
    const over = (b: { x0: number; x1: number; y0: number; y1: number }): boolean => b.x0 < tray.x + tray.w && b.x1 > tray.x && b.y0 < foot && b.y1 > tray.y;
    let lowered = 0;
    // Down through the top over the tray's width, in through the left edge at the tray's rows, and inside
    // the view at the tray's own place: every step of his way in.
    for (const [x0, y0, angle] of [[1.2, -out, down], [3, -out, down], [5.4, -out, down], [-out, 0.6, 0], [-out, 1.5, 0], [-out, foot - 0.1, 0]] as const) {
      for (let d = 0; d <= out + foot + 1; d += out / 32) {
        const x = x0 + Math.cos(angle) * d;
        const y = y0 + Math.sin(angle) * d;
        const [x2, y2] = held(x, y, angle, 0, r, [tray]);
        const [px, py] = held(x, y, angle);
        const box = boxOf(laid(cue(x, y, angle, { x2, y2 })));
        expect(over(box), `${x0} ${y0} ${d}`).toBe(false);
        // Nothing moves sideways, and the place is never higher than the field alone holds it.
        expect(x2, `${x0} ${y0} ${d}`).toBe(px);
        expect(y2, `${x0} ${y0} ${d}`).toBeGreaterThanOrEqual(py);
        if (y2 > py) lowered += 1;
      }
    }
    // The test is no empty one: the tray lowered a place.
    expect(lowered).toBeGreaterThan(0);
    // Beside the tray (down through the top right of it, in through the right edge) and under it (in through
    // the left edge below its foot by more than the cue stands up): the place the field alone holds.
    for (const [x, y, angle] of [[tray.x + tray.w + 2, -out, down], [12, -0.2, down], [view.w + out, 1, Math.PI], [-out, foot + 3, 0], [2, foot + 3, 0]] as const) {
      expect(held(x, y, angle, 0, r, [tray]), `${x} ${y}`).toEqual(held(x, y, angle));
    }
  });

  it('on any way every head stands on the line through the second place less the lift; along that line nothing moves', () => {
    let moved = 0;
    for (const angle of [0, 0.4, 1.1, Math.PI / 2, 2.3, Math.PI, -0.6, -Math.PI / 2, -2.5]) {
      const ux = Math.cos(angle);
      const uy = Math.sin(angle);
      for (const [x, y, x2, y2] of [[-1.2, 6, 0, 6.4], [0.1, -1.3, 0.5, 0], [0.2, 0.1, 0.5, 0.5], [25, 14, 23.5, 13], [9, 6, 9.3, 5.6], [9, 6, 8.5, 6]] as const) {
        const it0 = cue(x, y, angle, { x2, y2 });
        const parts = laid(it0);
        // How far the second place lies to a side of the line he comes on.
        const across = (y2 - y) * ux - (x2 - x) * uy;
        if (Math.abs(across) > 0.1) moved += 1;
        const [mx, my] = mean(parts);
        expect((my - (y2 - half)) * ux - (mx - x2) * uy, `${angle} ${x} ${y}`).toBeCloseTo(0, 9);
        // The same heads as for the second place's foot on the line he comes on, moved to a side and no way else.
        const foot = laid(cue(x, y, angle, { x2: x2 + uy * across, y2: y2 - ux * across }));
        expect(parts.length).toBe(foot.length);
        parts.forEach((p, i) => {
          expect(p.x, `${angle} ${x} ${y}`).toBeCloseTo(foot[i]!.x - uy * across, 9);
          expect(p.y, `${angle} ${x} ${y}`).toBeCloseTo(foot[i]!.y + ux * across, 9);
          expect({ ...p, x: 0, y: 0 }).toEqual({ ...foot[i]!, x: 0, y: 0 });
        });
      }
    }
    // Most of these second places lie to a side of the line he comes on (one lies on it on a level way).
    expect(moved).toBeGreaterThan(40);
    // The going's heads read no second place: nothing of this moves them.
    const gone = cue(0.03, 3, Math.PI / 2, { look: GOING_LOOK });
    expect(laid({ ...gone, x2: 0.5, y2: 3 }, going)).toEqual(laid({ ...gone, x2: 0, y2: 0 }, going));
  });

  it('says how far over the second place its highest paint stands (comingTopL): the lift and a head\'s upper arm, met on a level way', () => {
    // The scene holds the second place of one who comes through a side edge under the strip's edge by this
    // number (the lead's order of Dec 9, 2026, 3:31 AM MT, (4): "THAT REACH IS YOUR NUMBER: state it ... as
    // ONE read of your own"); here it is held to what the painter lays, at the point of each window (the
    // computer's, the upright phone's, a small screen's and no screen), so that the two cannot part.
    const topOf = (it0: WorldItem, pointL: number, more: Partial<WorldSink> = {}): number => {
      const rec = recorder(pointL);
      Object.assign(rec.sink, more);
      coming(it0, rec.sink);
      return it0.y2 - Math.min(...rec.parts.flatMap((p) => corners(p).map(([, cy]) => cy)));
    };
    for (const pointL of [0, 1 / 106.66666666666667, 3 / 128.5889229720473, 1 / 32, 1 / 12]) {
      for (const size of [0.3, 0.43, r, 0.9]) {
        const top = comingTopL(size, pointL);
        const lift = (drawnLengthL(ELITE_CLASS) / eliteRadiusL()) * size / 2;
        expect(top).toBeGreaterThan(lift);
        // The second place: his own (inside), beside a side edge, and on the edge he comes through.
        // (the plan's border: kinds.ts, edgeMarkerInsetsL, as `held` above lays it).
        for (const [x, y, x2, y2] of [[9, 6, 9, 6], [0.1, 6, border.sides, 6 + size], [-1.5, 6, border.sides, 6.2], [25.5, 6, view.w - border.sides, 5.9]] as const) {
          // A level way, either side: met to the hair, whatever the two settings of the sink.
          for (const angle of [0, Math.PI]) {
            const it0 = cue(x, y, angle, { x2, y2, size });
            expect(topOf(it0, pointL), `${pointL} ${size} ${x}`).toBeCloseTo(top, 9);
            expect(topOf(it0, pointL, { highlightAttacks: true, markPalette: 'deuteranopia' }), `${pointL} ${size} ${x}`).toBeCloseTo(top, 9);
          }
          // A way pointing down the screen at any slant: never higher.
          for (let angle = 0; angle <= Math.PI + 1e-9; angle += Math.PI / 48) {
            expect(topOf(cue(x, y, angle, { x2, y2, size }), pointL), `${pointL} ${size} ${x} ${angle}`).toBeLessThan(top + 1e-9);
          }
        }
        // NOT HELD for a way pointing up the screen: the heads then climb his way (the scene's cue has four
        // ways and asks this number on the two level ones alone: the scene builder's mail of 3:34 AM MT).
        expect(topOf(cue(9, 6, -Math.PI / 2, { x2: 9, y2: 6, size }), pointL)).toBeGreaterThan(top);
      }
    }
    // A wider line on a smaller screen stands higher; no radius, nothing.
    expect(comingTopL(r, 1 / 12)).toBeGreaterThan(comingTopL(r, 1 / 106.66666666666667));
    expect(comingTopL(0, 1 / 32)).toBe(0);
    expect(comingTopL(-1, 1 / 32)).toBe(0);
  });

  // The heads clear of his health mark (numbers.ts, COMING.clearInLines; the scene's rev 8: `size2` of the
  // cue's item is how far over his place the top of his health mark is).
  describe('no head lies on his health mark', () => {
    const WAYS = 48;
    const ways = Array.from({ length: WAYS }, (_, i) => -Math.PI + (i * 2 * Math.PI) / WAYS);
    // A mark over his painted body, as the scene measures it: its top a way over the body's top.
    const top = half * 2 + r * 0.6;
    const at: [number, number] = [9, 6];
    const wide = (parts: Part[]): number => Math.max(...parts.filter((p) => p.colour === rim.darkRgb).map((p) => p.sy));
    /** The least of the cue's paint along his way, from the middle of his painted body. */
    const hindmost = (parts: Part[], angle: number): number => {
      let least = Infinity;
      for (const p of parts) for (const [cx, cy] of corners(p)) least = Math.min(least, (cx - at[0]) * Math.cos(angle) + (cy - (at[1] - half)) * Math.sin(angle));
      return least;
    };
    /** The most of the mark's top edge along his way, from the middle of his painted body. */
    const markAlong = (reach: number, angle: number): number => reach * Math.abs(Math.cos(angle)) - (top - half) * Math.sin(angle);
    /** Whether any corner of the cue's paint lies in the band of the mark: as wide as `reach`, from his body's top to the mark's top. */
    const onMark = (parts: Part[], reach: number): boolean => parts.some((p) => corners(p).some(([cx, cy]) => Math.abs(cx - at[0]) < reach && cy > at[1] - top && cy < at[1] - half * 2));

    const whatever = (reach: number, name: string) => {
      for (const angle of ways) {
        for (const by of [coming, going]) {
          const parts = laid(cue(at[0], at[1], angle, { size2: top }), by);
          expect(parts.length, name).toBe(GOING.heads * 2 * 2);
          // All of the cue lies beyond the mark's top edge along his way, by a line of its own or more.
          expect(hindmost(parts, angle), `${name} ${angle}`).toBeGreaterThan(markAlong(reach, angle) + wide(parts) * COMING.clearInLines - 1e-9);
          expect(onMark(parts, reach), `${name} ${angle}`).toBe(false);
        }
      }
      // Straight up the first head's lowest paint is a line of the cue over the mark's top, and no farther.
      const up = laid(cue(at[0], at[1], -Math.PI / 2, { size2: top }));
      const lowest = Math.max(...up.flatMap((p) => corners(p).map(([, cy]) => cy)));
      expect(lowest, name).toBeCloseTo(at[1] - top - wide(up) * COMING.clearInLines, 9);
    };

    it('with no picture of the mark held: taken as wide as his painted body is long, whatever the way he comes or goes', () => {
      expect(healthHalfWideL(r)).toBe(0);
      whatever(half, 'stand-in');
    });

    it('with the mark\'s pictures held: as wide as the track is painted', () => {
      const unitL = settingNumber(FIELD_UNIT_SETTING);
      const frame = (w: number, h: number): FrameInfo => ({ sheet: 0, x: 0, y: 0, w, h, wL: (w / 50) * unitL, hL: (h / 50) * unitL, ax: 0.5, ay: 0.5 });
      const pack: PackJson = {
        pack: 'test-coming', packer: 1, format: 'png', pxPerL: 50 / unitL, sheets: [],
        parts: { [FIELD_PART]: { sizeL: unitL, unitL, setting: FIELD_UNIT_SETTING, pxPerL: 50 / unitL } },
        frames: { [HEALTH_FRAMES.track]: frame(200, 30), [HEALTH_FRAMES.fill]: frame(180, 16), [HEALTH_FRAMES.rim]: frame(200, 30) },
        looks: [], sources: {}, originals: {}, memoryBytes: 0,
      };
      try {
        hold(pack);
        // Half the track's width at this radius: the frame's width in L is for a body of the part's unit.
        expect(healthHalfWideL(r)).toBeCloseTo(((200 / 50) * r) / 2, 9);
        expect(healthHalfWideL(r)).toBeGreaterThan(half);
        expect(healthHalfWideL(0)).toBe(0);
        whatever(healthHalfWideL(r), 'painted');
      } finally {
        drop(pack);
      }
      expect(healthHalfWideL(r)).toBe(0);
    });

    it('RED CONTROL: with no top handed the heads of an elite coming up lie on that mark; a top no higher than his body\'s middle changes nothing', () => {
      const up = -Math.PI / 2;
      const none = laid(cue(at[0], at[1], up));
      expect(onMark(none, half)).toBe(true);
      expect(hindmost(none, up)).toBeLessThan(markAlong(half, up));
      for (const angle of ways) {
        const bare = laid(cue(at[0], at[1], angle));
        expect(laid(cue(at[0], at[1], angle, { size2: half })), `${angle}`).toEqual(bare);
        expect(laid(cue(at[0], at[1], angle, { size2: half * 0.3 })), `${angle}`).toEqual(bare);
      }
    });

    it('coming down nothing moves, level to a side less than a line of the cue; the heads keep their step and move without a jump as his way turns', () => {
      for (const angle of [Math.PI / 2, 0.9, 2.3]) expect(laid(cue(at[0], at[1], angle, { size2: top })), `${angle}`).toEqual(laid(cue(at[0], at[1], angle)));
      // Level, a mark as wide as his body is long ends where his body's half length ends: the line kept
      // clear of it moves the cue by less than its own width.
      for (const angle of [0, Math.PI]) {
        const bare = laid(cue(at[0], at[1], angle));
        const parts = laid(cue(at[0], at[1], angle, { size2: top }));
        parts.forEach((p, i) => {
          expect(p.y, `${angle}`).toBeCloseTo(bare[i]!.y, 9);
          expect(Math.abs(p.x - bare[i]!.x), `${angle}`).toBeLessThan(wide(parts) * COMING.clearInLines);
        });
      }
      // The farthest the cue is ever pushed: straight up. Round one turn in small steps no part moves by
      // more than the turn of its own place and the change of the push allow.
      const turnStep = (2 * Math.PI) / 2048;
      let last: Part[] | null = null;
      for (let a = -Math.PI; a <= Math.PI; a += turnStep) {
        const parts = laid(cue(at[0], at[1], a, { size2: top }));
        if (last) parts.forEach((p, i) => expect(Math.hypot(p.x - last![i]!.x, p.y - last![i]!.y), `${a}`).toBeLessThan(turnStep * (top + half * 4)));
        last = parts;
        // The second head is one step beyond the first, as ever.
        const dark = parts.filter((p) => p.colour === rim.darkRgb);
        expect(Math.hypot(dark[2]!.x - dark[0]!.x, dark[2]!.y - dark[0]!.y), `${a}`).toBeCloseTo(r * GOING.stepR, 9);
      }
    });

    it('through the bottom edge the heads stay wholly inside the view and clear of the mark as he comes in', () => {
      const up = -Math.PI / 2;
      let last: Part[] | null = null;
      const step = out / 64;
      for (let d = 0; d <= out * 3; d += step) {
        const y = view.h + out - d;
        const parts = laid(cue(9, y, up, { size2: top }));
        for (const p of parts) for (const [, cy] of corners(p)) {
          expect(cy).toBeLessThan(view.h + 1e-9);
          expect(cy).toBeLessThan(y - top - wide(parts) * COMING.clearInLines + 1e-9);
        }
        if (last) parts.forEach((p, i) => expect(Math.hypot(p.x - last![i]!.x, p.y - last![i]!.y)).toBeLessThan(step + 1e-9));
        last = parts;
      }
    });
  });
});

// A throw in a painter must never stop the picture (the lead's order, Dec 3, 2026, 9:51 AM MT): every row
// this part registers is guarded (index.ts, `guarded`). Each case below is red without the guard.
describe('a throw inside a painter of the marks never stops the picture', () => {
  /** An item every reading of which throws: the worst a painter can be handed. */
  const poisoned = (): WorldItem => new Proxy({} as WorldItem, { get: () => { throw new Error('a poisoned item'); } });

  it('every row registered, of the marks and of the field, takes an item it cannot read and does not throw', () => {
    const rows: [string, WorldPainter][] = [];
    installMarks((kind, look, _form, painter) => { rows.push([`${kind} ${look}`, painter]); });
    // The field's rows as they are registered, whether the pack's pictures are held or not.
    rows.push(['number *', guarded('number', number)], ['health *', guarded('health', health)]);
    expect(rows.length).toBe(MARK_ROWS.length + 2);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      for (const [name, painter] of rows) {
        const rec = recorder(1 / 32, 100);
        expect(() => painter(poisoned(), rec.sink), name).not.toThrow();
        expect(rec.parts, name).toEqual([]);
      }
      // The bare painters do throw on it: the guard is what holds the picture.
      for (const bare of [hazard, warning, arena, going, coming, number, health]) expect(() => bare(poisoned(), recorder(1 / 32).sink)).toThrow();
    } finally {
      warn.mockRestore();
    }
  });

  it('says a throw once, keeps it, and lays the plainest mark where the player must see the thing', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      const before = painterFaults().length;
      const breaks: WorldPainter = (it0, sink) => {
        sink.add('disc', it0.x, it0.y, 1, 1, 0, 0x123456, 1);
        throw new Error('a number of the plan is missing');
      };
      const at = { x: 3, y: 4, size: 2, look: 'circle.Heavy', form: 'tell', t: 0.5 };
      for (const kind of ['hazard', 'warning', 'arena'] as const) {
        const safe = guarded(kind, (it0, sink) => breaks(it0, sink));
        expect(guarded(kind, breaks)).toBe(guarded(kind, breaks));
        const rec = recorder(1 / 32, 100);
        expect(() => { safe(item(kind, at), rec.sink); safe(item(kind, at), rec.sink); }).not.toThrow();
        // What was laid before the throw stays; after it one line round the item's place at its size, each time.
        expect(rec.parts.map((p) => p.shape)).toEqual(['disc', 'edge', 'disc', 'edge']);
        expect(rec.parts[1]).toMatchObject({ shape: 'edge', x: 3, y: 4, sx: 2, sy: 2, colour: NEUTRAL.outer, alpha: 1 });
        // No size, no line.
        const none = recorder(1 / 32, 100);
        safe(item(kind, { ...at, size: 0 }), none.sink);
        expect(none.parts.map((p) => p.shape)).toEqual(['disc']);
      }
      // A thing the player need not see to be safe lays nothing in its place.
      for (const kind of ['ring', 'number', 'health'] as const) {
        const rec = recorder(1 / 32, 100);
        guarded(kind, (it0, sink) => breaks(it0, sink))(item(kind, at), rec.sink);
        expect(rec.parts.map((p) => p.shape)).toEqual(['disc']);
      }
      // Said once a row and a message, however often it is met.
      const said = painterFaults().slice(before);
      expect(said).toEqual(['hazard', 'warning', 'arena', 'ring', 'number', 'health'].map((k) => `${k}: a number of the plan is missing`));
      expect(warn.mock.calls.length).toBe(said.length);
      // A sink that throws too: still no throw.
      const dead = { ...recorder(1 / 32).sink, add: () => { throw new Error('the sink is gone'); } } as WorldSink;
      expect(() => guarded('hazard', hazard)(item('hazard', at), dead)).not.toThrow();
    } finally {
      warn.mockRestore();
    }
  });
});
