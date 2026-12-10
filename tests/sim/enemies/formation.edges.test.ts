// Geometric Formation, the land rule of LA8: THE EDGES OF THE FILE'S MARCH, each held after a mutation sweep
// of src/sim/enemies/formation.ts (Dec 10, 2026; the lead's order ld8x: "the mutation sweep of your own
// files, tests alone"). game-plan/ENEMIES-behaviours.md l.605: "Marble Acolytes enter in files of up to three,
// 0.80 L apart along the grid bearing"; l.606: the bracket; l.608: "Column marches at Walk in straight file
// ... releases only when the rider comes within 3.00 L, any member is hit, or any member's footing is
// blocked"; game-plan/boss-cards/LA8-dawnreach-terrace.md l.117: the cue of a file a fight calls.
//
// The scenes of tests/sim/enemies/formation.test.ts march their files down one bearing of the floor's four,
// with the knight on the floor's own middle. A change of the rule that is wrong only on another bearing, or
// only with the knight elsewhere, passed them all. Held here:
//  1. a file marches on each of the four bearings: every body its stride a tick, straight, its speed the
//     stride's; it is let go when its first body comes level with the knight, and not before; the file's
//     number may be any, nought too;
//  2. the release is by the length between a body and the knight, wherever on the floor the two stand, and
//     a body exactly the release length away is within it (l.608, "within 3.00 L");
//  3. a body that is gone is no body of its file; of two files new on one tick the lower number is taken
//     first, whichever the list holds first; a bearing is the floor's axis whole, not one half of it;
//  4. a file a fight called stands under its cue whatever other body's grace is over;
//  5. the end of a bracket another hand spent names a body of the file, whatever body the list holds first;
//  6. a body whose march a solid stops short has the speed of the way it went, on either line of the floor;
//  7. a file whose first body stands level with the knight is let go: level is past.
//  8. a word that lacks a part is no word, and a file numbered nought is a file as any other.
// Every number is read from the data by its name; the places are the tests' own.
import { describe, expect, it, vi } from 'vitest';
import { landRuleAttackNumber } from '../../../src/data/index';
import { solidCircle } from '../../../src/sim/contract/index';
import type { Enemy, EnemyForm, SimEvent, Vec } from '../../../src/sim/contract/index';
import { BRACKET, FILE_KEY, FORMATION_CARRIERS, FORMATION_RULE, GRID_AXES, bracketOf, fileGait, fileMost, fileRelease, formationInPlay, marchingIn } from '../../../src/sim/enemies/formation';
import { bodyId, enemies, hostOf } from '../../../src/sim/enemies/index';
import { ruleCap } from '../../../src/sim/enemies/landrule';
import { makeBed } from './driver';
import type { Bed } from './driver';

/**
 * The time limit of one test of this file, in the machine's milliseconds (the lead's rule of Dec 4, 2026,
 * 1:22 AM MT: "at least 240,000 for a test that rides the real loop ...; none stands on vitest's own 5,000").
 * PICK (no line of the plan): the least the rule names, as tests/sim/enemies/formation.test.ts. A limit of
 * the clock only: no rule of the game reads it.
 */
const EDGE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: EDGE_LIMIT_MS });

const CARD = 'Geometric Formation, LA8 Swarmer, Skirmisher and Charger';
const LAND = 'LA8';
const CAP = 'LandRule.GeometricFormationCap';
const { file: ACOLYTE } = FORMATION_CARRIERS;
/** A body of another land, which the rule asks nothing of (tests/sim/enemies/formation.test.ts, "a body of another land"). */
const OTHER = { land: 'LA1', name: 'Brigand Crossbowman' } as const;
const WEST = GRID_AXES.find((a) => a.x < 0)!;

/** The card's spacing of a file's bodies, by the data's name. */
const gap = (): number => landRuleAttackNumber(CARD, 'fileGap_L');
/** A row of the floor a file can march down with the knight never within the release length of it. */
const clearRow = (): number => fileRelease() + gap();
type BeatEvent = Extract<SimEvent, { type: 'attackBeat' }>;
const words = (bed: Bed): BeatEvent[] => bed.events.filter((ev): ev is BeatEvent => ev.type === 'attackBeat' && ev.attack === FORMATION_RULE);
const graceTicks = (bed: Bed): number => bed.ctx.ticks(bed.data.number('arrival_grace_s'));

/** A bed on LA8 at the first level where the rule's own cap holds, as formation.test.ts lays it. */
function bedAt(): Bed {
  const bed = makeBed();
  bed.state.meta.level = { ...bed.state.meta.level, land: Number(LAND.replace(/\D/g, '')), level: 1 };
  const own = bed.data.number(CAP);
  for (let level = 1; ruleCap(bed.state, bed.ctx, CAP) !== own; level++) bed.state.meta.level = { ...bed.state.meta.level, level };
  return bed;
}

/**
 * A file of `n` Acolytes, the first at a place of the floor and each next one the card's spacing behind it
 * against the bearing, with the file's word in each bag as the side that sends a file writes it at birth.
 */
function file(bed: Bed, id: number, n: number, head: Vec, bearing: Vec = WEST, form: EnemyForm = 'regular'): Enemy[] {
  const out: Enemy[] = [];
  for (let i = 0; i < n; i++) {
    const e = bed.put(bodyId(bed.data, LAND, ACOLYTE), form, { x: head.x - bearing.x * gap() * i, y: head.y - bearing.y * gap() * i });
    e.ai[FILE_KEY] = { id, x: bearing.x, y: bearing.y };
    out.push(e);
  }
  return out;
}

/** One move of the rules with no clean-up after it: what the rule did on a tick, before the list is swept. */
function moveOnly(bed: Bed): void {
  bed.state.clock.tick += 1;
  enemies.move(bed.state, bed.ctx);
}

describe('Geometric Formation: the edges of the file\'s march (ENEMIES-behaviours.md l.605, l.606, l.608)', () => {
  it('a file marches on each of the four bearings of the floor: every body its stride a tick, straight, at the stride\'s speed, until its first body comes level with the knight, and not before', () => {
    for (const [k, axis] of GRID_AXES.entries()) {
      const what = `the bearing ${axis.x}, ${axis.y}`;
      const bed = bedAt();
      // The knight off the floor's middle, both ways: no place of this scene is nought.
      bed.state.rider.pos = { x: fileRelease(), y: -fileRelease() };
      const rider = bed.state.rider.pos;
      const across = { x: -axis.y, y: axis.x };
      const back = bed.state.view.w / 4;
      const head = { x: rider.x - axis.x * back + across.x * clearRow(), y: rider.y - axis.y * back + across.y * clearRow() };
      // The file's number: the bearing's place among the four, so that one file is the file nought.
      const all = file(bed, k, fileMost(), head, axis);
      const from = all.map((e) => ({ ...e.pos }));
      const stride = hostOf(bed.state, bed.ctx).stride(all[0]!, fileGait());
      expect(stride, what).toBeGreaterThan(0);
      const hz = bed.ctx.data.stepHz;
      // Short of the knight's row by a tick or more: the file marches every tick of it.
      const before = Math.floor(back / stride) - 1;
      expect(before, what).toBeGreaterThan(1);
      bed.step(before, () => {
        for (const e of all) {
          expect(marchingIn(e), what).toBe(k);
          expect(e.vel.x, what).toBeCloseTo(axis.x * stride * hz);
          expect(e.vel.y, what).toBeCloseTo(axis.y * stride * hz);
        }
      });
      all.forEach((e, i) => {
        expect(e.pos.x, `${what}, body ${i}`).toBeCloseTo(from[i]!.x + axis.x * stride * before);
        expect(e.pos.y, `${what}, body ${i}`).toBeCloseTo(from[i]!.y + axis.y * stride * before);
      });
      // Level with the knight: the file is let go, within the ticks of the last stride and one more.
      const last = ['the stride that reaches the row', 'the tick that sees it', 'one more'].length;
      for (let t = 0; t < last && marchingIn(all[0]!) === k; t++) bed.step(1);
      for (const e of all) expect(marchingIn(e), `${what}, level with the knight`).toBe(-1);
    }
  });

  it('the release is by the length between a body and the knight wherever on the floor they stand, and a body exactly the release length away is within it (l.608, "within 3.00 L")', () => {
    // The knight off the floor's middle; a body nearer than the release length, and one farther, both east of his column.
    const places: [string, number, number][] = [['nearer than the release length', fileRelease() - gap(), -1], ['farther than it', fileRelease() + gap(), 1]];
    for (const [what, down, marched] of places) {
      const bed = bedAt();
      bed.state.rider.pos = { x: fileRelease() + fileRelease(), y: -fileRelease() };
      const rider = bed.state.rider.pos;
      const [e] = file(bed, 1, 1, { x: rider.x + gap(), y: rider.y + down });
      expect(Math.hypot(e!.pos.x - rider.x, e!.pos.y - rider.y) < fileRelease(), what).toBe(marched < 0);
      bed.step(1);
      expect(marchingIn(e!), what).toBe(marched < 0 ? -1 : 1);
    }
    // Exactly the release length: the knight on the floor's middle and the body that length east of him, to the last bit.
    const bed = bedAt();
    bed.state.rider.pos = { x: 0, y: 0 };
    const [e] = file(bed, 1, 1, { x: fileRelease(), y: 0 });
    expect(Math.hypot(e!.pos.x, e!.pos.y)).toBe(fileRelease());
    moveOnly(bed);
    expect(marchingIn(e!)).toBe(-1);
  });

  it('a body that is gone is no body of its file: a file of the card\'s count marches, though one more of its word lies gone in the list', () => {
    const bed = bedAt();
    const rider = bed.state.rider.pos;
    const all = file(bed, 1, fileMost() + 1, { x: rider.x + bed.state.view.w / 4, y: rider.y + clearRow() });
    const gone = all[all.length - 1]!;
    gone.gone = true;
    moveOnly(bed);
    for (const e of all.slice(0, fileMost())) expect(marchingIn(e)).toBe(1);
    expect(marchingIn(gone)).toBe(-1);
  });

  it('of two files new on one tick, where one alone may march, the lower number is taken, whichever the list holds first (l.605, a lesson\'s single file)', () => {
    for (const lowFirst of [true, false]) {
      const bed = bedAt();
      bed.state.director.own['lessonUntil'] = Number.MAX_SAFE_INTEGER;
      const rider = bed.state.rider.pos;
      const east = rider.x + bed.state.view.w / 4;
      const numbers = lowFirst ? [1, 2] : [2, 1];
      const laid = numbers.map((id) => ({ id, bodies: file(bed, id, fileMost(), { x: east, y: rider.y + (id === 1 ? clearRow() : -clearRow()) }) }));
      bed.step(1);
      for (const f of laid) for (const e of f.bodies) expect(marchingIn(e), `file ${f.id}, the lower first in the list: ${lowFirst}`).toBe(f.id === 1 ? 1 : -1);
    }
  });

  it('a bearing is an axis of the floor whole: a word that is an axis in one half only marches no file, and a body of such a word joins none', () => {
    const half = { x: WEST.x, y: WEST.x };
    expect(GRID_AXES.some((a) => a.x === half.x && a.y === half.y)).toBe(false);
    expect(GRID_AXES.some((a) => a.x === half.x)).toBe(true);
    const bed = bedAt();
    const rider = bed.state.rider.pos;
    const east = rider.x + bed.state.view.w / 4;
    const skew = file(bed, 1, 1, { x: east, y: rider.y + clearRow() }, half);
    // A file one short of the card's count, marching; then a body of its number whose word is the half axis.
    const marching = file(bed, 2, fileMost() - 1, { x: east, y: rider.y - clearRow() });
    bed.step(1);
    for (const e of skew) expect(marchingIn(e)).toBe(-1);
    for (const e of marching) expect(marchingIn(e)).toBe(2);
    const tail = marching[marching.length - 1]!;
    const joiner = bed.put(bodyId(bed.data, LAND, ACOLYTE), 'regular', { x: tail.pos.x - WEST.x * gap(), y: tail.pos.y });
    joiner.ai[FILE_KEY] = { id: 2, x: half.x, y: half.y };
    bed.step(1);
    expect(marchingIn(joiner)).toBe(-1);
    for (const e of marching) expect(marchingIn(e)).toBe(2);
  });

  it('a file a fight called stands under its cue though the grace of another body in view is long over (LA8-dawnreach-terrace.md l.117)', () => {
    const bed = bedAt();
    const rider = bed.state.rider.pos;
    const other = bed.put(bodyId(bed.data, OTHER.land, OTHER.name), 'regular', { x: rider.x - bed.state.view.w / 4, y: rider.y - clearRow() });
    bed.step(graceTicks(bed) + graceTicks(bed));
    expect(hostOf(bed.state, bed.ctx).graceOver?.(other)).toBe(true);
    const called = file(bed, 1, fileMost(), { x: rider.x + bed.state.view.w / 4, y: rider.y + clearRow() }, WEST, 'helper');
    const from = called.map((e) => ({ ...e.pos }));
    // Every tick of the cue but its last: the file is taken, and no body of it has moved.
    const cue = graceTicks(bed) - 1;
    expect(cue).toBeGreaterThan(0);
    bed.step(cue, () => {
      called.forEach((e, i) => {
        expect(marchingIn(e)).toBe(1);
        expect(e.pos).toEqual(from[i]);
        expect(e.vel).toEqual({ x: 0, y: 0 });
      });
    });
  });

  it('the end of a bracket another hand spent names a body of the file, whatever body the list holds first (LandRule.spent)', () => {
    // The bracket's own body in the list: the word is of it.
    const bed = bedAt();
    const rider = bed.state.rider.pos;
    const other = bed.put(bodyId(bed.data, OTHER.land, OTHER.name), 'regular', { x: rider.x - bed.state.view.w / 4, y: rider.y - clearRow() });
    const all = file(bed, 1, fileMost(), { x: rider.x + bed.state.view.w / 4, y: rider.y + clearRow() });
    expect(bed.state.enemies.indexOf(other)).toBeLessThan(bed.state.enemies.indexOf(all[0]!));
    expect(other.body).not.toBe(all[0]!.body);
    bed.step(2);
    const h = bracketOf(bed.state, 1)!;
    expect(h.ownerId).toBe(all[0]!.id);
    h.phase = 'spent';
    enemies.cleanUp(bed.state, bed.ctx);
    expect(h.own['out']).toBe('gone');
    bed.step(1);
    const said = words(bed).filter((ev) => ev.hazard === h.id);
    expect(said.map((ev) => [ev.beat, ev.id, ev.body])).toEqual([['tell', all[0]!.id, all[0]!.body], ['end', all[0]!.id, all[0]!.body]]);
  });

  it('the guards of that end, in states no hand of the game makes: with the bracket\'s own body out of the list the word is of another body of the file; with no body of the file in the list nothing is said and nothing is thrown', () => {
    for (const left of [fileMost() - 1, 0]) {
      const bed = bedAt();
      const rider = bed.state.rider.pos;
      bed.put(bodyId(bed.data, OTHER.land, OTHER.name), 'regular', { x: rider.x - bed.state.view.w / 4, y: rider.y - clearRow() });
      const all = file(bed, 1, fileMost(), { x: rider.x + bed.state.view.w / 4, y: rider.y + clearRow() });
      bed.step(2);
      const h = bracketOf(bed.state, 1)!;
      expect(h.ownerId).toBe(all[0]!.id);
      // Taken out of the list by the test's own hand, the first body first: no call of the module does this.
      const out = all.slice(0, all.length - left);
      bed.state.enemies = bed.state.enemies.filter((e) => !out.includes(e));
      h.phase = 'spent';
      expect(() => enemies.cleanUp(bed.state, bed.ctx), `${left} left`).not.toThrow();
      bed.events.push(...bed.ctx.takeEvents());
      const ends = words(bed).filter((ev) => ev.hazard === h.id && ev.beat === 'end');
      if (left === 0) {
        expect(ends, 'none left').toHaveLength(0);
        expect(h.own['out'], 'none left').toBeUndefined();
      } else {
        expect(ends.map((ev) => ev.body), `${left} left`).toEqual([all[0]!.body]);
        expect(h.own['out'], `${left} left`).toBe('gone');
      }
    }
  });

  it('a body whose march a solid stops short has the speed of the way it went on that tick, and its file is let go, down the floor\'s x and down its y (l.608)', () => {
    for (const axis of [WEST, GRID_AXES.find((a) => a.y > 0)!]) {
      const what = `the bearing ${axis.x}, ${axis.y}`;
      const bed = bedAt();
      const rider = bed.state.rider.pos;
      const across = { x: -axis.y, y: axis.x };
      const back = (axis.x === 0 ? bed.state.view.h : bed.state.view.w) / 4;
      const all = file(bed, 1, fileMost(), { x: rider.x - axis.x * back + across.x * clearRow(), y: rider.y - axis.y * back + across.y * clearRow() }, axis);
      const first = all[0]!;
      bed.step(2);
      expect(marchingIn(first), what).toBe(1);
      const h = bracketOf(bed.state, 1)!;
      expect(h, what).toBeDefined();
      const reach = first.radius + first.radius;
      bed.state.field.solids = [{ id: 0, class: 'small', shape: solidCircle(first.pos.x + axis.x * reach, first.pos.y + axis.y * reach, first.radius / 2) }];
      const hz = bed.ctx.data.stepHz;
      let was = { ...first.pos };
      for (let i = 0; i < hz && marchingIn(first) === 1; i++) {
        was = { ...first.pos };
        moveOnly(bed);
      }
      expect(marchingIn(first), what).toBe(-1);
      expect(h.own['out'], what).toBe('blocked');
      expect(h.own['hand'], what).toBe(BRACKET);
      // The stride was cut: the body went less than its stride, and its speed is of what it went.
      const stride = hostOf(bed.state, bed.ctx).stride(first, fileGait());
      expect(Math.hypot(first.pos.x - was.x, first.pos.y - was.y), what).toBeLessThan(stride);
      expect(first.vel.x, what).toBeCloseTo((first.pos.x - was.x) * hz);
      expect(first.vel.y, what).toBeCloseTo((first.pos.y - was.y) * hz);
    }
  });

  it('a file whose first body stands level with the knight is let go on that tick: level is past (the PICK of `tick` at l.608)', () => {
    const bed = bedAt();
    bed.state.rider.pos = { x: 0, y: 0 };
    // On the knight's own column, a clear row from him: neither before him nor behind him on the bearing.
    const all = file(bed, 1, fileMost(), { x: 0, y: clearRow() });
    moveOnly(bed);
    for (const e of all) expect(marchingIn(e)).toBe(-1);
    // The control: the same file one spacing short of his column marches.
    const other = bedAt();
    other.state.rider.pos = { x: 0, y: 0 };
    const short = file(other, 1, fileMost(), { x: gap(), y: clearRow() });
    moveOnly(other);
    for (const e of short) expect(marchingIn(e)).toBe(1);
  });

  it('a word that lacks any one of its three parts is no word: its body is no body of the file whose number it bears, and a word that is nothing stumbles no tick (l.605)', () => {
    const whole = { id: 1, x: WEST.x, y: WEST.y };
    const cuts: [string, unknown][] = [
      ['no bearing down the floor\'s y', { id: whole.id, x: whole.x }],
      ['no bearing down the floor\'s x', { id: whole.id, y: whole.y }],
      ['no number', { x: whole.x, y: whole.y }],
      ['nothing', null],
    ];
    for (const [what, word] of cuts) {
      const bed = bedAt();
      const rider = bed.state.rider.pos;
      const all = file(bed, whole.id, fileMost() + 1, { x: rider.x + bed.state.view.w / 4, y: rider.y + clearRow() });
      const odd = all[all.length - 1]!;
      (odd.ai as Record<string, unknown>)[FILE_KEY] = word;
      moveOnly(bed);
      // The bodies of the whole word are the card's count and march; the odd one is none of them.
      for (const e of all.slice(0, fileMost())) expect(marchingIn(e), what).toBe(whole.id);
      expect(marchingIn(odd), what).toBe(-1);
      expect(formationInPlay(bed.state), what).toBe(1);
    }
  });

  it('a file numbered nought is a file as any other: it takes its place of the rule\'s count, and in a lesson no second file marches beside it (l.605)', () => {
    const bed = bedAt();
    bed.state.director.own['lessonUntil'] = Number.MAX_SAFE_INTEGER;
    const rider = bed.state.rider.pos;
    const east = rider.x + bed.state.view.w / 4;
    const first = file(bed, 0, fileMost(), { x: east, y: rider.y + clearRow() });
    moveOnly(bed);
    for (const e of first) expect(marchingIn(e)).toBe(0);
    expect(formationInPlay(bed.state)).toBe(1);
    const second = file(bed, 1, fileMost(), { x: east, y: rider.y - clearRow() });
    moveOnly(bed);
    for (const e of second) expect(marchingIn(e)).toBe(-1);
    for (const e of first) expect(marchingIn(e)).toBe(0);
  });
});
