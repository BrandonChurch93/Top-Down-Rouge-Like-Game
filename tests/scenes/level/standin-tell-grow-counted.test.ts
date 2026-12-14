// THE STAND-IN'S SECOND FILL OF A TELL, THE ONE THAT GROWS, IS NOT COUNTED AND STACKS (the keeper's row O407,
// "SCENE 22, NOT DONE"; its owner's yes of Dec 10, 2026, 9:49 AM MT for a failing test alone). No file of src
// is touched by this file; STAND_INS_THIN (src/scenes/level/view.ts l.188) is not named in its code.
//
// WHAT COUNTS A WASH. src/scenes/level/view.ts l.441, the view's sink:
//   wash: (...) => this.part(shape, x, y, sx, sy, rot, colour, alpha, p0, p1, this.washMark()),
// against l.440, `add: (...) => this.part(..., 0)`: a part that comes through `add` carries the mark 0 and is
// laid on every pixel, whatever lies there. washMark() (view.ts l.1282) gives every wash part of one thing
// one number; src/scenes/level/wash.ts l.1 to l.11 holds the count on the graphics card.
//
// WHAT IT RESTS ON. game-plan/GAME-PLAN-settings.md l.167: "The wash stacks once. Floor under two marks
// carries the wash twice. Floor under three or more also carries it twice, never more. In painting order, a
// mark's wash is not laid on a pixel where two washes already lie", and its why: "one wash weighs 0.30, two
// 0.51, three 0.657 and four 0.76, and a solid front weighs 0.82. The solid front is the sign that an attack
// is about to land, so a pile of attacks that have only just begun must never look like one." kit/REQUESTS.md
// l.44, R28: "The scene lays the hazards in `mark_draw_order` and holds the wash's cap of two; a painter sees
// one item and can hold neither."
//
// WHAT MAIN DOES (57b00891, read Dec 10, 2026). src/scenes/level/table.ts, hazard(): the faint fill of a tell
// goes through lay(s, washed, ...) and so through the sink's `wash`; the fill that grows as the tell runs
// goes through `s.add`, at ALPHA.tellGrow: l.691 (a circle), l.698 (a box, squareLane(s, false, ...)), l.702
// (a capsule, with no `washed`), l.714 (a sector), l.727 (a ring), l.750 (a round mark cut at a wall). The
// comment of l.676 to l.681 says it as a PICK: "The fill that grows as the tell runs is the stand-in's front
// of the tell and is not counted either: where tells lie over each other it stacks."
//
// WHAT THIS FILE HOLDS. (1) Of the tell of every shape, at a place the growing fill has reached and no line
// lies on, nothing is laid but through the sink's `wash`. (2) What follows for the eye, by the plan's own why:
// a pile of one tell more than the cap, each only just begun, weighs at its middle less than one strike of
// the same stand-in. Two controls stand green on main: the faint fill is counted for every shape, and where
// the growing fills have not reached a pile of one more than the cap weighs what a pile of the cap weighs.
//
// PICKS OF THE TEST. (a) The sign "that an attack is about to land" is read, for the stand-in, as its own
// strike (the item of the same hazard with the form `live`): no weight is typed. To undo: weigh against
// another part. (b) The count is the test's own small copy of the rule (a wash part is laid on a place where
// fewer than markWashCap() washes lie and the last wash there is of another thing); it is not the graphics
// card's. (c) A cut mark's pieces are the test's own, set on the item by hand.
//
// FOR THE ONE WHO CURES IT. Parts of ONE thing's wash that lie over each other "lay and count once" (wash.ts
// l.8 to l.11). A growing fill sent through `wash` as it stands would therefore not show over its own faint
// fill: (1) would turn green and the tell would lose its growth. The cure wants its own thought (a number of
// its own for the growing fill, or one wash that climbs, as the painted marks have); this file names none.
// The stand-in of a tell is laid for no player while the marks' painters are named
// (tests/scenes/level/fallbacks.test.ts l.74).
import { describe, expect, it } from 'vitest';
import { addHazard, shapeBox, ticksOf } from '../../../src/sim/contract/index';
import type { Hazard, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { markWashCap, riderRadius } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { LIFE_S, LINE_SHARE } from '../../../src/scenes/level/standin-style';
import type { PictureSink } from '../../../src/scenes/level/table';
import { modelLessEdges } from './less-edges';
import { PHASE_1_WINDOWS, aspectOf, copy, layRow } from './run';
import type { Part } from './run';

const R = riderRadius();
/** The length of the test's tell, in ticks: a time of the stand-in's own, no number of the game typed. */
const SPAN = ticksOf(LIFE_S.number);
/** The slack of a sum of floats, no number of the game. */
const SLACK = 1e-9;

type Made = Hazard['shape'];
interface Place { x: number; y: number }
interface Case {
  name: string;
  /** The shape of the rules, about the knight's place. */
  shape: (x: number, y: number) => Made;
  /** A place inside the mark that its growing fill has reached at half of the tell, and that no line lies on. */
  grown: (it: DrawItem) => Place;
  /** Whether the item is cut at a wall by the test's own hand (PICK (c)). */
  cut?: boolean;
}

const along = (it: DrawItem, d: number): Place => ({ x: it.x + Math.cos(it.angle) * d, y: it.y + Math.sin(it.angle) * d });

const CASES: Case[] = [
  { name: 'a circle', shape: (x, y) => ({ kind: 'circle', x, y, r: R * 4 }), grown: (it) => ({ x: it.x + it.size / 4, y: it.y }) },
  { name: 'a capsule', shape: (x, y) => ({ kind: 'capsule', x0: x - R * 4, y0: y, x1: x + R * 4, y1: y, r: R }), grown: (it) => ({ x: it.x + (it.x2 - it.x) / 4, y: it.y + (it.y2 - it.y) / 4 }) },
  { name: 'a box', shape: (x, y) => shapeBox(x, y, R * 4, 0, R), grown: (it) => ({ x: (it.x + it.x2) / 2 - Math.cos(it.angle) * it.size2 / 2, y: (it.y + it.y2) / 2 - Math.sin(it.angle) * it.size2 / 2 }) },
  { name: 'a sector', shape: (x, y) => ({ kind: 'sector', x, y, rInner: R, rOuter: R * 6, dir: 0, halfAngle: Math.PI / 4 }), grown: (it) => along(it, it.size2 + (it.size - it.size2) / 4) },
  { name: 'a ring', shape: (x, y) => ({ kind: 'ring', x, y, rInner: R * 2, rOuter: R * 5 }), grown: (it) => ({ x: it.x + it.size2 + (it.size - it.size2) / 4, y: it.y }) },
  { name: 'a circle cut at a wall', shape: (x, y) => ({ kind: 'circle', x, y, r: R * 4 }), grown: (it) => ({ x: it.x + it.size / 4, y: it.y }), cut: true },
];

/** A turn brought into (-PI, PI]. */
const wrap = (a: number): number => Math.atan2(Math.sin(a), Math.cos(a));

/** True where a part of the stand-in covers a place (src/scenes/level/shapes.ts: each shape as it is drawn). */
function covers(p: Part, x: number, y: number): boolean {
  const dx = x - p.x;
  const dy = y - p.y;
  const fore = dx * Math.cos(p.rot) + dy * Math.sin(p.rot);
  const side = -dx * Math.sin(p.rot) + dy * Math.cos(p.rot);
  const d = Math.hypot(dx, dy);
  switch (p.shape) {
    case 'box': return Math.abs(fore) <= p.sx / 2 && Math.abs(side) <= p.sy / 2;
    case 'disc':
    case 'discBig': return d <= p.sx;
    case 'half': return d <= p.sx && fore >= 0;
    case 'edgeThin': return d <= p.sx && d >= p.sx * (1 - LINE_SHARE.edgeThin);
    case 'annulus': return d <= p.sx && d >= p.sx * p.p0;
    case 'sector': return d <= p.sx && d >= p.sx * p.p1 && Math.abs(wrap(Math.atan2(dy, dx) - p.rot)) <= p.p0;
    default: throw new Error(`The test has no reading of the part "${p.shape}"`);
  }
}

/** What a stand-in laid: the parts that came through `add` (uncounted) and those that came through `wash`. */
interface Laid { added: Part[]; washed: Part[] }
function layOf(it: DrawItem): Laid {
  const added: Part[] = [];
  const washed: Part[] = [];
  const sink: PictureSink = {
    add: (shape, x, y, sx, sy, rot, colour, alpha, p0 = 0, p1 = 0) => { added.push({ shape, x, y, sx, sy, rot, colour, alpha, p0, p1 }); },
    wash: (shape, x, y, sx, sy, rot, colour, alpha, p0 = 0, p1 = 0) => { washed.push({ shape, x, y, sx, sy, rot, colour, alpha, p0, p1 }); },
    picture: () => { throw new Error('The stand-in of a hazard lays no picture'); },
  };
  layRow(it, sink);
  return { added, washed };
}

/**
 * The turns of the wash's gate one stand-in costs the one who draws (the row's fourth clause, its cost, counted
 * and not timed: a turn of the gate ends a batch of the card). src/scenes/level/view.ts, `gateAt`: "A turn
 * stands before the shape only where the gate turns there"; a part through `wash` carries its thing's number
 * and a part through `add` the mark 0, so along the parts of one thing, in the order laid, the gate turns
 * where the road changes from `add` to `wash` or back, and once more after a last wash part. A part the view
 * draws nothing of (no breadth, no height or no strength: view.ts, `part`, its first line) turns no gate.
 */
function turnsOf(it: DrawItem): number {
  let turns = 0;
  let washing = false;
  const through = (wash: boolean): PictureSink['add'] => (_shape, _x, _y, sx, sy, _rot, _colour, alpha) => {
    if (sx === 0 || sy === 0 || alpha <= 0) return;
    if (wash !== washing) turns++;
    washing = wash;
  };
  const sink: PictureSink = {
    add: through(false),
    wash: through(true),
    picture: () => { throw new Error('The stand-in of a hazard lays no picture'); },
  };
  layRow(it, sink);
  return washing ? turns + 1 : turns;
}

/**
 * The first item of one hazard of the test (its mark; the second is its line alone), as the scene lists it:
 * in its tell with the share `run` of the tell gone by, or live. The pieces of a cut mark are the test's own:
 * the mark's whole half about the way the knight faces the place from.
 */
function itemOf(c: Case, run: number, live = false): DrawItem {
  const state: State = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state;
  const model = modelLessEdges();
  const tick = state.clock.tick;
  const h = addHazard(state, { ownerId: -1, owner: 'boss', attack: 'a test', class: 'Hit', phase: 'tell', shape: c.shape(state.rider.pos.x, state.rider.pos.y), liveAt: tick + SPAN, endAt: tick + SPAN * 2, once: false, own: {} });
  model.tick(state, []);
  state.clock.tick = tick + Math.round(SPAN * run);
  if (live) {
    state.clock.tick = h.liveAt;
    h.phase = 'live';
  }
  model.tick(state, []);
  const got = copy(model.list(state, 0)).filter((it) => it.id === h.id && it.kind === 'hazard' && it.line !== true);
  if (got.length !== 1) throw new Error(`The test asked one mark of ${c.name} and the scene listed ${got.length}`);
  const item = got[0]!;
  if (c.cut) item.cut = [{ from: -Math.PI / 2, to: Math.PI / 2, r: item.size }];
  return item;
}

/** The weight of what lies on a place: one less the share of the floor that still shows through the parts. */
const weight = (alphas: readonly number[]): number => 1 - alphas.reduce((through, a) => through * (1 - a), 1);

/**
 * The parts of a pile of things that are laid on a place, in the order they are laid, the washes counted as
 * the view counts them (PICK (b); view.ts l.441 and l.1282, wash.ts l.8 to l.11): every thing has one number,
 * a wash part is laid where fewer than the cap lie and the last wash there is of another thing.
 */
function pileAt(pile: readonly DrawItem[], at: Place): number[] {
  const cap = markWashCap();
  const alphas: number[] = [];
  let count = 0;
  pile.forEach((it) => {
    const laid = layOf(it);
    let mine = false;
    for (const p of laid.washed) {
      if (!covers(p, at.x, at.y) || mine || count >= cap) continue;
      mine = true;
      count++;
      alphas.push(p.alpha);
    }
    for (const p of laid.added) if (covers(p, at.x, at.y)) alphas.push(p.alpha);
  });
  return alphas;
}

describe('the stand-in of a tell: its fills are the mark\'s wash, counted by the one who draws (O407)', () => {
  it('lays the faint fill of every shape through the sink\'s wash (a control: green on main)', () => {
    for (const c of CASES) {
      const item = itemOf(c, 0.5);
      expect(item.form, c.name).toBe('tell');
      expect(item.t, c.name).toBeGreaterThan(0);
      expect(item.t, c.name).toBeLessThan(1);
      const at = c.grown(item);
      // One part on main; two since the cure (table.ts, hazard: the grown part first, the faint fill after it
      // under the same number, so the one who draws lays one of them there). Turned by the scene's builder.
      expect(layOf(item).washed.filter((p) => covers(p, at.x, at.y)).length, c.name).toBeGreaterThan(0);
    }
  });

  it.each(CASES)('lays nothing uncounted on the grown part of the tell of $name', (c) => {
    const item = itemOf(c, 0.5);
    const at = c.grown(item);
    const uncounted = layOf(item).added.filter((p) => covers(p, at.x, at.y)).map((p) => `${p.shape} at ${p.alpha}`);
    expect(uncounted, `${c.name}: laid through add, and so with the mark 0 (view.ts l.440), on a place inside the tell`).toEqual([]);
  });

  it('holds the cap where the growing fills have not reached: one tell more than the cap weighs there what the cap weighs (a control: green on main)', () => {
    const c = CASES[0]!;
    const one = itemOf(c, 0.25);
    // A place of the circle past its growing fill and inside its line.
    const at: Place = { x: one.x + one.size * (1 - LINE_SHARE.edgeThin * 2), y: one.y };
    expect(one.size * one.t).toBeLessThan(at.x - one.x);
    const cap = markWashCap();
    const under = weight(pileAt(Array.from({ length: cap }, () => one), at));
    const over = weight(pileAt(Array.from({ length: cap + 1 }, () => one), at));
    expect(under).toBeGreaterThan(0);
    expect(Math.abs(over - under)).toBeLessThanOrEqual(SLACK);
  });

  it('never lets a pile of tells that have only just begun weigh what one strike weighs (settings l.167): one tell more than the cap, at the middle of the pile', () => {
    const c = CASES[0]!;
    const begun = itemOf(c, 0.25);
    const strike = itemOf(c, 0, true);
    expect(begun.form).toBe('tell');
    expect(strike.form).toBe('live');
    // The middle of the circle: the growing fill lies on it from the first moment of the tell.
    const at: Place = { x: begun.x, y: begun.y };
    const one = weight(pileAt([strike], at));
    expect(one).toBeGreaterThan(0);
    const pile = weight(pileAt(Array.from({ length: markWashCap() + 1 }, () => begun), at));
    expect(pile, `a pile of ${markWashCap() + 1} tells weighs ${pile.toFixed(3)} at its middle and one strike ${one.toFixed(3)}`).toBeLessThan(one);
  });

  // The cost of the cure of Dec 10, 2026 (the grown part laid through `wash`), added Dec 12, 2026 by the
  // scene's builder on floor reader 7's reading of the row: the tell at its half, its growing fill laid and
  // counted, turns the gate as often as the same tell at its first tick, where nothing has grown.
  it.each(CASES)('turns the wash\'s gate no more often for the growing fill of the tell of $name', (c) => {
    const first = itemOf(c, 0);
    const half = itemOf(c, 0.5);
    expect(first.form, c.name).toBe('tell');
    expect(half.t, c.name).toBeGreaterThan(first.t);
    expect(turnsOf(first), c.name).toBeGreaterThan(0);
    expect(turnsOf(half), `${c.name}: a part through add lies between two wash parts of the one tell`).toBe(turnsOf(first));
  });
});
