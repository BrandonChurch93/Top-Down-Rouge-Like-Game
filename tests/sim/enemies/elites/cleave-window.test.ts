// The Heavy Cleave begins only while its whole fan is to be read (the mapper's row O879 b, bound by the lead's
// ruling of Dec 3, 2026, 10:09 PM MT, mailed 10:17 PM MT: "THE HEAVY CLEAVE IS BOUND (a hurt shape;
// ENEMIES-behaviours.md l.37: a tell starts only when the full hurt shape is readable)"; l.37 itself: "A tell
// starts only when the full hurt shape is readable along the rider's reachable escape route. ... Attack
// attempts blocked by walls, obscured by UI, or denied room do not enter wind-up").
// What the rules hold of the window: State.view, the rectangle shown, and the top strip's height in its base
// (work/CAMERA.md: base.hudTop at 1.00x, times the zoom on the ground; up is the lesser y).
// The fan is the fan as it is painted: "Every floor mark that can hurt the rider is painted as the card's
// shape grown outward by `mark_paint_outset_L` on every side, as a true offset (round corners)"
// (game-plan/BALANCE-feel.md l.189).
// Each case moves the window alone: the body, the rider and the card stay as they are. The fan is read off
// the hazard the card lays in the open; no number of the game is typed here.
import { describe, expect, it, vi } from 'vitest';
import { ZOOM_NONE } from '../../../../src/sim/contract/index';
import type { Shape, State, Vec } from '../../../../src/sim/contract/index';
import { settingNumber } from '../../../../src/data/index';
import { eliteNumber } from '../../../../src/sim/enemies/elites/index';
import { half, makeEliteBed, start } from './bed';
import type { EliteBed } from './bed';

/**
 * The time limit of every test of this file that names none beside its own title, in the machine's
 * milliseconds: a named number of its own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT: none stands on
 * vitest's own; the keeper's row O3634). No test of this file rides the real loop. No number of the game.
 */
const FILE_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const ELITE = 'Ironclad Captain';
const CLEAVE = 'Heavy Cleave, Ironclad Captain';
const n = (key: string): number => eliteNumber(CLEAVE, key);
/** How far the paint of a mark lies past the shape that hurts (BALANCE-feel.md l.189). */
const PAINT = settingNumber('mark_paint_outset_L');

type Sector = Extract<Shape, { kind: 'sector' }>;
interface Box { x0: number; y0: number; x1: number; y1: number }
type Side = keyof Box;
const SIDES: readonly Side[] = ['x0', 'y0', 'x1', 'y1'];
/** The four bearings of a window's sides, as the rider stands from the body: right, down, left, up. */
const BEARINGS: readonly Vec[] = [{ x: 1, y: 0 }, { x: 0, y: 1 }, { x: -1, y: 0 }, { x: 0, y: -1 }];

/** The box round a fan that hurts, by its apex and the points of its arc: the test's own measure, apart from the hand's. */
function hurtBox(s: Sector): Box {
  const points: Vec[] = [{ x: s.x, y: s.y }];
  // A count of the test, not of the game: the arc is walked in steps a body's radius never notices.
  const steps = 720;
  for (let i = 0; i <= steps; i++) {
    const a = s.dir - s.halfAngle + (2 * s.halfAngle * i) / steps;
    points.push({ x: s.x + s.rOuter * Math.cos(a), y: s.y + s.rOuter * Math.sin(a) });
  }
  return {
    x0: Math.min(...points.map((p) => p.x)), y0: Math.min(...points.map((p) => p.y)),
    x1: Math.max(...points.map((p) => p.x)), y1: Math.max(...points.map((p) => p.y)),
  };
}

/**
 * The window is laid so that the ground it shows clear of the top strip is this box; `strip` is the strip's
 * height on the ground. The view it stands on is the window itself BY NAME (the contract's ZOOM_NONE; the
 * lead's rule of Dec 5, 2026, 7:55 PM MT): the strip's height on the ground is then the base's own. The rule
 * at the closer views is held by tests/sim/enemies/elites/cards-window.test.ts, this card among the 32.
 */
function show(state: State, clear: Box, strip = 0): void {
  const v = state.view;
  v.zoom = ZOOM_NONE;
  v.w = clear.x1 - clear.x0;
  v.h = clear.y1 - clear.y0 + strip;
  v.x = half(clear.x0 + clear.x1);
  v.y = half(clear.y0 - strip + clear.y1);
  v.base = { w: v.w, h: v.h, hudTop: strip };
}

/** The Captain with the rider in front of him on a bearing, inside the card's range. */
function facing(to: Vec, veteran = false): EliteBed {
  const bed = makeEliteBed(ELITE, false, veteran);
  bed.rider(to.x * half(n('range_L')), to.y * half(n('range_L')));
  return bed;
}

/** The card is the one free to begin: one tick, and whether it began. */
function begins(bed: EliteBed): boolean {
  const at = bed.cards.findIndex((c) => c.heading === CLEAVE);
  const bag = bed.bag();
  bag.cds = bag.cds.map((_, i) => (i === at ? 0 : Number.MAX_SAFE_INTEGER));
  bed.step();
  return bag.card === at;
}

/** The fan the card lays on this bearing with the whole ground in sight. */
function fanOf(to: Vec, veteran = false): Sector {
  const bed = facing(to, veteran);
  start(bed, CLEAVE);
  const fans = bed.hazards().filter((h) => h.card === CLEAVE && h.own['harm'] === true);
  expect(fans.length, 'the card lays one fan').toBe(1);
  expect(fans[0]!.shape.kind).toBe('sector');
  return fans[0]!.shape as Sector;
}

const grown = (b: Box, by: number): Box => ({ x0: b.x0 - by, y0: b.y0 - by, x1: b.x1 + by, y1: b.y1 + by });
/** The box round a fan as it is painted: the box of a true offset is the shape's own, wider by the outset on every side. */
const boxOf = (s: Sector): Box => grown(hurtBox(s), PAINT);
/** The box with one side moved inward by `by`: that side cuts the fan. */
const cut = (b: Box, side: Side, by: number): Box => ({ ...b, [side]: b[side] + (side === 'x0' || side === 'y0' ? by : -by) });

describe('Heavy Cleave begins only with its whole fan in the window and clear of the top strip (ENEMIES-behaviours.md l.37; O879 b)', () => {
  for (const to of BEARINGS) {
    const name = `the rider at (${to.x}, ${to.y}) of him`;
    it(`${name}: the window holds the whole fan, and the card begins`, () => {
      const fan = boxOf(fanOf(to));
      const bed = facing(to);
      // A hair wider than the fan's own box: a body's radius, a length of the data.
      show(bed.state, grown(fan, bed.e.radius));
      expect(begins(bed)).toBe(true);
      expect(bed.hazards().some((h) => h.card === CLEAVE)).toBe(true);
    });
    for (const side of SIDES) {
      it(`${name}: the window's side ${side} cuts the fan, and no tell begins`, () => {
        const fan = boxOf(fanOf(to));
        const bed = facing(to);
        const hair = bed.e.radius;
        show(bed.state, cut(grown(fan, hair), side, hair + hair));
        expect(begins(bed), 'the card does not begin').toBe(false);
        expect(bed.hazards(), 'no mark is laid').toEqual([]);
        expect(bed.keys().st, 'no wind-up').toBe('move');
        expect(bed.held, 'no place of the land\'s count is taken').toBe(false);
        // The window moves on (the rider rides off the edge), and the same body begins the card.
        show(bed.state, grown(fan, hair));
        expect(begins(bed), 'with the fan whole in sight it begins').toBe(true);
      });
    }
    for (const side of SIDES) {
      it(`${name}: the window holds the fan that hurts, but its side ${side} cuts the paint: no tell begins`, () => {
        const sector = fanOf(to);
        const bed = facing(to);
        // The side lies between the fan that hurts and the outline of its paint: half the outset past the fan.
        show(bed.state, { ...grown(boxOf(sector), bed.e.radius), [side]: grown(hurtBox(sector), half(PAINT))[side] });
        expect(begins(bed), 'the card does not begin').toBe(false);
        expect(bed.hazards()).toEqual([]);
      });
    }
    it(`${name}: the window is wide enough, but the top strip lies over a part of the fan: no tell begins`, () => {
      const fan = boxOf(fanOf(to));
      const bed = facing(to);
      const hair = bed.e.radius;
      // The strip is as high as the card reaches; its lower edge lies a hair inside the fan's top.
      const strip = n('reach_L');
      show(bed.state, cut(grown(fan, hair), 'y0', hair + hair), strip);
      // The window itself holds the whole fan: only the strip hides a part.
      expect(bed.state.view.y - half(bed.state.view.h)).toBeLessThan(fan.y0);
      expect(begins(bed), 'the card does not begin').toBe(false);
      expect(bed.hazards()).toEqual([]);
      // The strip's lower edge a hair above the fan: it begins.
      show(bed.state, grown(fan, hair), strip);
      expect(begins(bed)).toBe(true);
    });
  }

  /** The card under way is played to its end: the fans it laid, in order. */
  function played(bed: EliteBed, each?: () => void): Sector[] {
    const fans = new Map<number, Sector>();
    const note = (): void => {
      for (const h of bed.hazards()) if (h.own['harm'] === true) fans.set(h.id, h.shape as Sector);
    };
    note();
    // A bound of the test, not of the game: no card runs as long as the elite's two cooldowns together.
    const most = bed.cards.reduce((sum, c) => sum + c.cooldown, 0);
    for (let i = 0; i < most && bed.bag().card >= 0; i++) {
      each?.();
      bed.step(1, note);
    }
    expect(bed.bag().card, 'the card ends').toBeLessThan(0);
    return [...fans.values()];
  }

  it('a veteran\'s Backhand Follow-Through (l.60) is no fresh tell while its narrower fan is cut, and the card recovers', () => {
    const to = BEARINGS[0]!;
    const first = boxOf(fanOf(to, true));
    // The control: the whole ground in sight, and the veteran lays a fan for each act of the card.
    const open = facing(to, true);
    show(open.state, grown(first, open.e.radius));
    expect(begins(open)).toBe(true);
    const acts = open.cards.find((c) => c.heading === CLEAVE)!.acts.length;
    const both = played(open);
    expect(both.length, 'the cleave and the backhand').toBe(acts);
    expect(acts).toBeGreaterThan(1);
    const second = boxOf(both.at(-1)!);
    // The backhand's fan is the narrower and the shorter: it lies inside the first one's box.
    expect(second.x1).toBeLessThan(first.x1);

    // The same, but the window moves once the first tell is over: its far side now cuts the backhand's fan.
    const bed = facing(to, true);
    const hair = bed.e.radius;
    show(bed.state, grown(first, hair));
    expect(begins(bed)).toBe(true);
    const one = played(bed, () => {
      if (bed.keys().st !== 'tell') show(bed.state, cut(grown(second, hair), 'x1', hair + hair));
    });
    expect(one.length, 'the cleave alone: no second fan is laid').toBe(acts - 1);
  });
});
