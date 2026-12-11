// The box readers of the boss roles' files (BUILD-36; the lead's table of Dec 3, 2026, 5:27 PM MT, item 5,
// and the places typed Shape, opened): a role reads back a box it laid, and a box can be laid and checked as
// a mark of a beat, of a signature's ground, and beside the Marksman's lines and the Bombardier's rings.
// A lane of the roles is itself a box that hurts since the keeper's row O783 (role.ts, bandOn; held by
// role-band-box.test.ts): each box here is the test's own, told from the role's lane by its attack's name
// where both stand, and its lengths are stand-ins of the test, no number of the game.
import { describe, expect, it, vi } from 'vitest';
// THE TIME LIMIT of every test of this file that names none of its own, in milliseconds: a named number of
// the file's own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT, and his word of 3:17 AM MT: no test file
// stands on vitest's own 5,000). Its ground: such a test rides a fixture, well under a second alone, and a
// whole run on two cores has made a file many times slower. No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });
import type { AnyShape, BoxShape, Enemy } from '../../../src/sim/contract/index';
import { shapeBox } from '../../../src/sim/contract/index';
import type { Beat, BeatMark, BeatSeams, BeatsOwn, Ground } from '../../../src/sim/boss/beat';
import { bombardier } from '../../../src/sim/boss/bombardier';
import type { BombardierSeams } from '../../../src/sim/boss/bombardier';
import { marksman } from '../../../src/sim/boss/marksman';
import type { MarksmanSeams } from '../../../src/sim/boss/marksman';
import { ownOf, ownShape } from '../../../src/sim/boss/role';
import type { Frame, LoopOwn, Role, RoleName, Signature } from '../../../src/sim/boss/role';
import { runner } from '../../../src/sim/boss/runner';
import type { LandingMark, RunnerSeams } from '../../../src/sim/boss/runner';
import { skylord } from '../../../src/sim/boss/skylord';
import type { SkylordSeams } from '../../../src/sim/boss/skylord';
import { warlord } from '../../../src/sim/boss/warlord';
import { awayFrom, fightOf, inside, rawOfClass, rideTo, roleFixture, ticks, until, untilPhase, wayOutByTrying } from './role-helpers';
import type { RoleFixture } from './role-helpers';
import { kitCardNumber } from '../../../src/data/index';

type F = RoleFixture;

/** The test's own seconds and lengths: stand-ins, no number of the game. */
const T = { tell: 1 / 2, strike: 1 / 4, recovery: 1 / 4 };
const HALF = 3 / 8;

const sign = <S>(role: RoleName, seams: S): Signature<S> => ({ land: fightOf(role, false).land, role, name: 'a test', key: 'test', seams });
const bag = (f: F) => ownOf<LoopOwn & BeatsOwn>(f.fight, f.role.key);
const extra = (f: F) => f.data.number('boss_first_loop_extra_tell_s');
const isBox = (m: AnyShape): m is BoxShape => m.kind === 'box';

/** A lane's rectangle beside a body: turned (neither along x nor along y), longer than it is wide. */
function boxAt(body: Enemy): BoxShape {
  return shapeBox(body.pos.x - 1, body.pos.y - 1 / 2, body.pos.x + 1, body.pos.y + 1 / 2, HALF);
}

describe('a role reads back a box it laid (role.ts, ownShape)', () => {
  it('every shape of the contract is given back as it is, a box among them', () => {
    const shapes: AnyShape[] = [
      { kind: 'circle', x: 1, y: 2, r: 3 },
      { kind: 'ring', x: 1, y: 2, rInner: 3, rOuter: 4 },
      { kind: 'sector', x: 1, y: 2, dir: 0, halfAngle: 1, rInner: 0, rOuter: 4 },
      { kind: 'capsule', x0: 0, y0: 0, x1: 4, y1: 0, r: 1 },
      shapeBox(0, 0, 4, 3, HALF),
      shapeBox(1, 1, 1, 1, HALF),
    ];
    for (const shape of shapes) expect(ownShape(shape)).toBe(shape);
  });
});

interface Case {
  name: RoleName;
  first: string;
  make(seams: BeatSeams): (frame: Frame) => Role;
}

const CASES: Case[] = [
  { name: 'Skylord', first: 'drop', make: (seams) => (frame) => skylord(frame, [sign('Skylord', seams)]) },
  { name: 'Warlord', first: 'call', make: (seams) => (frame) => warlord(frame, [sign('Warlord', seams)]) },
  { name: 'Runner', first: 'caltrop', make: (seams) => (frame) => runner(frame, [sign('Runner', seams)]) },
];

describe.each(CASES)('a box as a mark of a beat of the $name', (c) => {
  /** Run until a thing holds; the rider chases the Runner, so that its cards' When hold (as beat.test.ts). */
  function run(f: F, holds: () => boolean, what: string): void {
    const trail: { x: number; y: number }[] = [];
    const nearest = Math.min(...(['R1', 'R2', 'R3', 'R4'] as const).map((k) => kitCardNumber(k, 'When', 'within_L')));
    const pace = f.data.number('speed_run') * f.data.number('knight_ride_speed_L_s');
    const lag = Math.max(1, Math.round((nearest / 2 / pace) * f.data.stepHz));
    until(f, () => {
      if (holds()) return true;
      if (c.name !== 'Runner' || bag(f).phase === 'beat') return false;
      trail.push({ ...f.body.pos });
      if (trail.length > lag) rideTo(f, trail[trail.length - 1 - lag]!);
      return false;
    }, what);
  }

  function beatOf(body: Enemy, marks: BeatMark[], over: Partial<Beat> = {}): Beat {
    return { name: 'B', marks, clearOf: null, tellS: T.tell, strikeS: T.strike, recoveryS: T.recovery, openS: 0, instead: true, by: body.id, face: null, helpers: null, ...over };
  }

  it('a danger mark that is a box: the way-out check is asked of the box, it is laid as a hazard whose shape is the box, live at the tell\'s end and spent at the strike\'s; a neutral box stands in the bag', () => {
    let danger: BoxShape | undefined;
    const neutral = shapeBox(0, 0, 1, 2, HALF / 2);
    const f = roleFixture(c.make({
      beat(_s, _c, _f, body, joint) {
        if (joint.next !== c.first || joint.last === 'B') return null;
        danger = boxAt(body);
        return beatOf(body, [{ shape: danger, class: 'Hit' }, { shape: neutral, class: null }]);
      },
    }), c.name);
    f.answer = () => true;
    run(f, () => bag(f).phase === 'beat', 'the beat');
    const asked = f.calls.wayOut[f.calls.wayOut.length - 1]!;
    expect(asked.marks).toEqual([danger]);
    expect(asked.tellS).toBe(T.tell + extra(f));
    const laid = f.state.hazards.filter((h) => h.attack === 'B');
    expect(laid).toHaveLength(1);
    expect(laid[0]).toMatchObject({ owner: 'boss', ownerId: f.body.id, class: 'Hit', phase: 'tell', raw: rawOfClass(f, 'Hit') });
    expect(laid[0]!.shape).toEqual(danger);
    expect(bag(f).inter!.neutral).toEqual([neutral]);
    ticks(f, f.ctx.ticks(T.tell + extra(f)));
    expect(laid[0]!.phase).toBe('live');
    expect(laid[0]!.shape).toEqual(danger);
    ticks(f, f.ctx.ticks(T.strike));
    expect(laid[0]!.phase).toBe('spent');
  });

  it('with no way out of the box the beat is not laid; with clearOf a box the check runs on that box instead', () => {
    const f = roleFixture(c.make({ beat: (_s, _c, _f, body, joint) => (joint.next === c.first ? beatOf(body, [{ shape: boxAt(body), class: 'Hit' }]) : null) }), c.name);
    f.answer = (marks) => !marks.some(isBox);
    run(f, () => bag(f).phase === 'tell', 'the first attack');
    expect(f.state.hazards.filter((h) => h.attack === 'B')).toHaveLength(0);
    expect(f.calls.wayOut.some((w) => w.marks.some(isBox) && w.answer === false)).toBe(true);

    const rim = shapeBox(0, 0, 3, 0, HALF * 2);
    const g = roleFixture(c.make({
      beat: (_s, _c, _f, body, joint) => (joint.next === c.first && joint.last !== 'B' ? beatOf(body, [{ shape: boxAt(body), class: 'Hit' }], { clearOf: [rim] }) : null),
    }), c.name);
    g.answer = () => true;
    run(g, () => bag(g).phase === 'beat', 'the beat');
    expect(g.calls.wayOut[g.calls.wayOut.length - 1]!.marks).toEqual([rim]);
  });

  it('a mark with a time of its own that is a box locks that long after the beat\'s first tick, as the box', () => {
    let later: BoxShape | undefined;
    const f = roleFixture(c.make({
      beat(_s, _c, _f, body, joint) {
        if (joint.next !== c.first || joint.last === 'B') return null;
        later = boxAt(body);
        return beatOf(body, [{ shape: later, class: 'Hit', afterS: T.tell / 2 }]);
      },
    }), c.name);
    f.answer = () => true;
    run(f, () => bag(f).phase === 'beat', 'the beat');
    expect(f.state.hazards.filter((h) => h.attack === 'B')).toHaveLength(0);
    ticks(f, f.ctx.ticks(T.tell / 2));
    const laid = f.state.hazards.filter((h) => h.attack === 'B');
    expect(laid).toHaveLength(1);
    expect(laid[0]!.shape).toEqual(later);
    expect(laid[0]!.phase).toBe('tell');
  });
});

describe('a box as a mark beside a role\'s own', () => {
  it('the Skylord\'s landed: a signature\'s ground whose mark is a box is checked as the box and laid as the box; with no way out none is laid', () => {
    const box = shapeBox(0, 0, 1, 1 / 2, HALF);
    const lines: Ground = { name: 'L', class: 'Hit', tellS: T.tell, lifeS: T.strike, once: true, marks: [box] };
    const make = (seams: SkylordSeams): F => {
      const f = roleFixture((frame) => skylord(frame, [sign('Skylord', seams)]), 'Skylord');
      f.answer = () => true;
      return f;
    };
    const f = make({ landed: () => ({ lifeS: 0, lines }) });
    untilPhase(f, 'flight');
    const laid = f.state.hazards.filter((h) => h.attack === 'L');
    expect(laid).toHaveLength(1);
    expect(laid[0]!.shape).toEqual(box);
    expect(f.calls.wayOut[f.calls.wayOut.length - 1]!.marks).toEqual([box]);
    ticks(f, f.ctx.ticks(T.tell + extra(f)));
    expect(laid[0]!.phase).toBe('live');

    const g = make({ landed: () => ({ lifeS: 0, lines }) });
    g.answer = (marks) => !marks.some(isBox);
    untilPhase(g, 'flight');
    expect(g.state.hazards.filter((h) => h.attack === 'L')).toHaveLength(0);
  });

  it('the Marksman\'s lines: a box laid `also` is checked with the volley\'s lines as one mark and laid as the box; a neutral box stands in the bag', () => {
    const danger = shapeBox(0, 0, 2, 1, HALF);
    const neutral = shapeBox(1, 1, 1, 3, HALF / 2);
    const seams: MarksmanSeams = { lines: (_s, _c, _f, _b, _attack, _nth, lines) => ({ lines, also: [{ shape: danger, class: 'Hit' }, { shape: neutral, class: null }] }) };
    const f = roleFixture((frame) => marksman(frame, [sign('Marksman', seams)]), 'Marksman');
    f.answer = () => true;
    until(f, () => f.state.hazards.some((h) => h.shape.kind === 'box'), 'the box laid');
    const laid = f.state.hazards.filter((h) => h.shape.kind === 'box');
    expect(laid).toHaveLength(1);
    expect(laid[0]!.shape).toEqual(danger);
    expect(laid[0]).toMatchObject({ owner: 'boss', class: 'Hit', phase: 'tell' });
    const asked = f.calls.wayOut.find((w) => w.marks.some(isBox))!;
    expect(asked.marks.filter(isBox)).toEqual([danger]);
    expect(asked.marks.length).toBeGreaterThan(1);
    expect(ownOf<LoopOwn & { neutral: AnyShape[] }>(f.fight, f.role.key).neutral).toContainEqual(neutral);
  });

  it('the Bombardier\'s rings: a box laid `also` is checked with the kegs\' rings as one mark and laid as the box; a neutral box stands in the bag', () => {
    const danger = shapeBox(0, 0, 2, 1, HALF);
    const neutral = shapeBox(1, 1, 1, 3, HALF / 2);
    const seams: BombardierSeams = { rings: (_s, _c, _f, _b, _attack, _nth, rings) => ({ rings, also: [{ shape: danger, class: 'Hit' }, { shape: neutral, class: null }] }) };
    const f = roleFixture((frame) => bombardier(frame, [sign('Bombardier', seams)]), 'Bombardier');
    f.answer = () => true;
    until(f, () => f.state.hazards.some((h) => h.shape.kind === 'box'), 'the box laid');
    const laid = f.state.hazards.filter((h) => h.shape.kind === 'box');
    expect(laid).toHaveLength(1);
    expect(laid[0]!.shape).toEqual(danger);
    const asked = f.calls.wayOut.find((w) => w.marks.some(isBox))!;
    expect(asked.marks.filter(isBox)).toEqual([danger]);
    expect(asked.marks.length).toBeGreaterThan(1);
    expect(ownOf<LoopOwn & { neutral: AnyShape[] }>(f.fight, f.role.key).neutral).toContainEqual(neutral);
  });
});

describe('a box as the ring a signature lays at the end of the Runner\'s lane (runner.ts, RunnerSeams.landing)', () => {
  it('the box is checked with the lane as one mark, laid as the box, and read back by the role on its own clock; a neutral box stands in the bag', () => {
    const laid: { ring: BoxShape; neutral: BoxShape }[] = [];
    const seams: RunnerSeams = {
      landing: (_s, _c, _f, _b, lane): LandingMark => {
        const ring = shapeBox(lane.x1 - HALF, lane.y1 - HALF / 2, lane.x1 + HALF, lane.y1 + HALF / 2, HALF);
        const neutral = shapeBox(lane.x1, lane.y1, lane.x1, lane.y1 + HALF, HALF / 2);
        laid.push({ ring, neutral });
        return { name: 'A Landing', class: 'Hit', ring, lifeS: T.strike, neutral: [neutral] };
      },
    };
    const f = roleFixture((frame) => runner(frame, [sign('Runner', seams)]), 'Runner');
    f.answer = () => true;
    // The rider keeps behind it, within the range of its cards, until the charge is told.
    const near = kitCardNumber('R3', 'When', 'within_L') / 2;
    until(f, () => {
      if (f.state.hazards.some((h) => h.attack === 'A Landing' && h.shape.kind === 'box')) return true;
      rideTo(f, { x: f.body.pos.x - (f.body.pos.x - f.body.prev.x >= 0 ? near : -near), y: f.body.pos.y });
      return false;
    }, 'the box laid at the lane\'s end');
    const own = ownOf<LoopOwn & { landing: { id: number; liveAt: number; endAt: number; neutral: AnyShape[] } | null }>(f.fight, f.role.key);
    const asked = laid[laid.length - 1]!;
    const ring = f.state.hazards.find((h) => h.attack === 'A Landing' && h.shape.kind === 'box')!;
    expect(ring.shape).toEqual(asked.ring);
    expect(ring).toMatchObject({ owner: 'boss', attack: 'A Landing', class: 'Hit', phase: 'tell', once: true, raw: rawOfClass(f, 'Hit') });
    // Lane and box as one mark of the way-out check.
    const check = f.calls.wayOut[f.calls.wayOut.length - 1]!;
    expect(check.marks).toHaveLength(2);
    expect(check.marks[1]).toEqual(asked.ring);
    expect(own.landing).toEqual({ id: ring.id, liveAt: ring.liveAt, endAt: ring.endAt, neutral: [asked.neutral] });
    expect(JSON.parse(JSON.stringify(own.landing))).toEqual(own.landing);
    // On its own clock: live from the charge's arrival, spent when its time has run.
    until(f, () => ring.phase === 'live', 'the box live');
    expect(f.state.clock.tick).toBe(ring.liveAt);
    until(f, () => ring.phase === 'spent', 'the box spent');
    expect(f.state.clock.tick).toBe(ring.endAt);
  });
});

describe('the tests\' own way-out check, by trying, takes a box (role-helpers.ts, wayOutByTrying)', () => {
  it('a narrow box across the rider leaves him a way out; a box that covers the whole ring leaves none; its corners are square', () => {
    const f = roleFixture((frame) => skylord(frame, []), 'Skylord');
    const ring = f.fight.ring!;
    const rider = { x: ring.x, y: ring.y };
    const narrow = shapeBox(ring.x - ring.r, ring.y, ring.x + ring.r, ring.y, HALF);
    expect(wayOutByTrying(f, f.fight, rider, T.tell * 4, [narrow])).toBe(true);
    const whole = shapeBox(ring.x - ring.r, ring.y, ring.x + ring.r, ring.y, ring.r);
    expect(wayOutByTrying(f, f.fight, rider, T.tell * 4, [whole])).toBe(false);
    // The corner of a box is in it, where a capsule's round end is not.
    const box = shapeBox(0, 0, 2, 0, HALF);
    const corner = { x: 2 - HALF / 8, y: HALF - HALF / 8 };
    expect(inside(box, corner)).toBe(true);
    expect(awayFrom(box, corner)).toBeLessThan(0);
    expect(inside({ kind: 'capsule', x0: HALF, y0: 0, x1: 2 - HALF, y1: 0, r: HALF }, corner)).toBe(false);
  });
});
