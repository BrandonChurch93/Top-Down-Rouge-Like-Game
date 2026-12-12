// The small changes of src/sim/enemies/glamour.ts, the land rule Fae Glamour of LA7, that no fast test of its
// caught, each caught here or named as one that changes nothing (the lead's order cm186 (2) of Dec 10, 2026,
// 3:28 PM MT; the sweep, its kinds of change, its PICKs and the words DEAD, LIVES, EQUAL and EQUAL IN PLAY
// are told at the head of ./small-changes.test.ts, and hold here).
//
// Fast tests (13 files): tests/sim/enemies/glamour.test.ts, glamour.weapon.test.ts, glamour.hounds.test.ts,
// glamour.hold.test.ts, glamour.giant.test.ts and glamour.giant.loop.test.ts, tests/sim/enemies/elites/
// glamour-pair.test.ts and glamour-step.test.ts, tests/sound/glamour.test.ts, tests/lands/la7/
// giant-loop.test.ts, giant-pounce.test.ts, giant-rings.test.ts and moth-loop.test.ts.
// MEASURED Dec 11, 2026, on main caf5e0f3: 489 changes, 381 dead by the fast tests, 108 living; of the 108,
// 87 die on the tests of this file and 21 are not caught, each named. One of the 381 (l.418, `&&` to `||`
// in the loop over a copy's kept ways) is dead by a run that does not end: three workers each held a whole
// core 881 s after its start and were stopped by hand; the loop never leaves where no way touches.
//   EQUAL (11): l.150, the two books of kept answers changed over (each form still asks one book of its
//     own); l.157, the answer not kept (it is found again at each asking: the book spares time alone);
//     l.239, the note's first `came`, 0 to 1 (the look that makes the note writes it before any reader);
//     l.336, the share along a ride of no length, 0 to 1 (both ends of it are one place); l.418, `i <
//     was.length` to `<=` (one turn past the list's end, where no id stands); l.422, `now.length > 0` to
//     `> 1` (the list holds three numbers a shape or none); l.480, `dy = 0` dropped (it is nought there: the
//     branch is entered on a way of no length); l.485, `CLOCKWISE * side` to `/`, and l.487, `* turn` to
//     `/ turn`, twice (a side and a turn are 1 or -1, each its own inverse); l.635, `point <= feet` to `<`
//     (a point as far as the feet is refused two lines on, where the nearest it comes is no nearer than it
//     stands).
//   EQUAL IN PLAY (10): l.239, the note's first `seen`, -1 to 0 (the loop moves the clock before any module
//     is asked, src/sim/loop/sim.ts l.344: no look falls on tick 0); l.267, `note.hz < 0` to `<= 0` and to
//     `< 1`, and l.598, the copy left out of its own crowd, -1 to 0 (the hazards' ids rise from 1,
//     src/sim/contract/state.ts l.349: none is 0); l.277, the middle of a copy that is no circle, 0 to 1 on
//     each axis (the rule lays circles alone, and `look` ends a copy of another kind before its middle is
//     asked); l.484, the side of a hand's body, `side < 0` to `<= 0` and to `< 1` (the module gives 1 or -1 at
//     birth, src/sim/enemies/index.ts l.2476, and nothing writes it after); l.575, the order of two bodies
//     that came on screen on one tick, `a.id - b.id` to `+` (the contract keeps state.enemies in id order,
//     types.ts l.764, and the sort keeps the order of what it finds equal); l.643, `reach >= point` to `>`
//     (where the point comes no nearer than it stands the hand is asked once more at that same point, where
//     it has said no on this tick; its askings change nothing).
// MEASURED Dec 11, 2026, 3:32 AM to 4:07 AM MT: the 21 named, each against the 28 other test files of the
// repo whose text names the rule and that ride no stored ride (6 of tests/data, 2 of tests/lands/la7, 3 of
// tests/sim/boss, 3 of tests/sim/contract, 12 of tests/sim/enemies, 2 of tests/sim/weapons; unchanged they
// pass, 2,390 tests and 1 todo): all 21 live.
// NOT MEASURED: any of the 108 against tests/lands/la7/fights-ride.test.ts, tests/sim/boss/
// land-rule-stored.test.ts or a file that does not name the rule.
//
// WHY THESE LIVED (read in the unit files): they stand the rider on the floor's middle with the view about
// it and each body on his row, so a way lies along one axis, the copy's offset along the other, and every
// sum with the rider's place or the view's middle is a sum with nought; they ask that a giant's copy
// stands, never on which side, nor of a giant with no seam, no health, or told no grace; none stands the
// rider still on a copy, rides him in by a short move, or sets a disk on an edge (the view's, the rider's
// body); none has more carriers than a lesson's cap born in another order than they came on screen; none
// wounds a body before its copy shows; and each asks `start` and `step` through the module on the tick
// the rule's own `tick` looked, so the look at the head of each, the word each gives the hand, and the
// body's speed (Enemy.vel) through the step are read by none.
//
// HOW THESE TESTS ASK: the rule by hand. The clock is moved by the test and the rule's three calls
// (glamour.tick, start, step) are asked one at a time through the module's own host with the words the rule
// asks doubled (`hostFor`), and a hand's `ready` doubled (`hand`); no body thinks and none moves but by the
// test or the rule.
// PICKs of this file: (1) a giant's side by its number is the rule's own pick (glamour.ts l.108): the tests
// say the even-numbered giant stands on the first side, as the file has it. (2) What the test's hand sets
// that no play makes is said where it is done: a view four radii wide, a body on the rider's own point or
// on its copy's point, a copy spent between the tick's look and the asking, a hound that is the boss's
// own helper and one of the form 'event', a health of the least number above nought, the module's seam
// taken off and put back, and `ticks` answering nought for the step.
//
// No number of the game is typed here: each is read from the data or the card by its name. The tests' own:
// SIDES, the shares of the view and of a body's radius the scenes are laid by, and the slant of a way.
import { describe, expect, it, vi } from 'vitest';
import { CLOCKWISE, addEnemy, sharedStatus, solidCircle } from '../../../src/sim/contract/index';
import type { BossFight, DataId, Enemy, Hazard, SimEvent, Vec, WeaponShape } from '../../../src/sim/contract/index';
import { bodyId, hostOf } from '../../../src/sim/enemies/index';
import type { Host, Laid } from '../../../src/sim/enemies/frame';
import { COPY, GLAMOUR_CARRIERS, GLAMOUR_FIGHT_HOUNDS, GLAMOUR_GIANTS, GLAMOUR_RULE, copyOf, copyOffset, formed, glamour, glamourMeasures, glamourStage, lessonCap } from '../../../src/sim/enemies/glamour';
import { keysOf } from '../../../src/sim/enemies/hand';
import { ruleCap } from '../../../src/sim/enemies/landrule';
import { giantWay } from '../../../src/sim/enemies/ruleland';
import { VIEW_OF_ONE, bodiesOf, makeBed } from '../../sim/enemies/driver';
import type { Bed } from '../../sim/enemies/driver';
import { LA7_READ_MS } from './limits';

vi.setConfig({ testTimeout: LA7_READ_MS });

const LAND = 'LA7';
const CAP = 'LandRule.FaeGlamourCap';
const [HOUND] = GLAMOUR_CARRIERS as [string];
const [GIANT] = GLAMOUR_GIANTS as [string];
/** The two sides a copy may stand on (glamour.ts, SIDES: the PICK of a giant's side by its number). */
const SIDES = ['one', 'other'].length;
/** The hand's answer where its card may begin: a list, of no shape here (the doubles of the place ask none). */
const LAID: readonly Laid[] = [];

/** The rule's note in a body's bag (glamour.ts, Note), read as it stands. */
interface Note { st: number; hz: number; ox: number; oy: number; hp: number; left: number; seen: number; far: number; came: number }
const noteOf = (e: Enemy): Note => e.ai[glamour.keep!] as unknown as Note;

const gap = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);
const at = (h: Hazard): Vec => (h.shape.kind === 'circle' ? { x: h.shape.x, y: h.shape.y } : { x: Number.NaN, y: Number.NaN });
const plus = (a: Vec, b: Vec, k = 1): Vec => ({ x: a.x + b.x * k, y: a.y + b.y * k });
const unit = (v: Vec): Vec => ({ x: v.x / Math.hypot(v.x, v.y), y: v.y / Math.hypot(v.x, v.y) });
/** A place of the view by its shares of the width and the height from the middle. */
const spot = (bed: Bed, sx: number, sy: number): Vec => ({ x: bed.state.view.x + bed.state.view.w * sx, y: bed.state.view.y + bed.state.view.h * sy });
/** A way turned a quarter to a hand, as long as the body's copy stands off (l.594, "beside it on the side assigned at spawn"). */
function quarter(e: Enemy, way: Vec, side: number): Vec {
  const u = unit(way);
  const far = copyOffset(e) * CLOCKWISE * side;
  return { x: -u.y * far, y: u.x * far };
}
/** The least distance of a point from the line between two others, its ends included. */
function fromLine(p: Vec, a: Vec, b: Vec): number {
  const ab = { x: b.x - a.x, y: b.y - a.y };
  const len2 = ab.x * ab.x + ab.y * ab.y;
  const t = len2 === 0 ? 0 : Math.min(Math.max(((p.x - a.x) * ab.x + (p.y - a.y) * ab.y) / len2, 0), 1);
  return gap(p, plus(a, ab, t));
}

/** A bed on LA7 at the first level where the rule's own cap holds (l.523), the rule asked by the test's hand. */
function bedOn(): Bed {
  const bed = makeBed(undefined, VIEW_OF_ONE);
  bed.state.meta.level = { ...bed.state.meta.level, land: Number(LAND.replace(/\D/g, '')), level: 1 };
  const own = bed.data.number(CAP);
  for (let level = 1; ruleCap(bed.state, bed.ctx, CAP) !== own; level++) bed.state.meta.level = { ...bed.state.meta.level, level };
  return bed;
}

/**
 * The module's own host with the words the rule asks doubled: every body may start, its grace is over, every
 * way is free, every place is its own, and a step goes the whole way; `over` says otherwise for a test.
 */
function hostFor(bed: Bed, over: Partial<Host> = {}): Host {
  return {
    ...hostOf(bed.state, bed.ctx),
    mayStart: () => true,
    graceOver: () => true,
    way: () => 1,
    place: () => true,
    room: () => true,
    step: (e: Enemy, dx: number, dy: number) => {
      e.pos = { x: e.pos.x + dx, y: e.pos.y + dy };
      return 1;
    },
    ...over,
  };
}

/** `n` ticks of the rule alone: the clock, then the rule's own tick (no body thinks, none moves). */
function beat(bed: Bed, host: Host, n = 1): void {
  for (let i = 0; i < n; i++) {
    bed.state.clock.tick += 1;
    glamour.tick!(bed.state, bed.ctx, host);
  }
}

/** A Gloam Hound set down at a place, its last move `way`. */
function hound(bed: Bed, pos: Vec, way: Vec): Enemy {
  const e = bed.put(bodyId(bed.data, LAND, HOUND), 'regular', pos);
  e.pos = { ...pos };
  e.prev = { x: pos.x - way.x, y: pos.y - way.y };
  return e;
}

/** The data id of the giant, as the boss finds it (the catalogue's row of its shown name on the land). */
function giantId(bed: Bed): DataId {
  const code = bed.data.tables.rosters.find((l) => l.code === LAND)!.code;
  for (const group of Object.values(bed.data.tables.catalogue)) {
    for (const id of group.order) if (group.items[id]!['Land']?.raw === code && group.items[id]!['Shown name']?.raw === GIANT) return id as DataId;
  }
  throw new Error(`no body "${GIANT}" of ${LAND}`);
}

/** A Giant Gloam Hound as the boss makes it (the contract's addEnemy: owner 'boss', form 'giant', an empty bag), told no facing. */
function giant(bed: Bed, pos: Vec): Enemy {
  const hp = bed.data.number('enemy_giant_body_radius_L') + bed.state.view.w;
  return addEnemy(bed.state, {
    body: giantId(bed), role: 'Pack Flanker', hpClass: 'Boss', form: 'giant', owner: 'boss', pos: { ...pos }, prev: { ...pos }, vel: { x: 0, y: 0 },
    radius: bed.data.number('enemy_giant_body_radius_L'), hurtRadius: bed.data.number('enemy_giant_hurt_radius_L'), hp, maxHp: hp,
    spawnTick: bed.state.clock.tick, onScreenTick: bed.state.clock.tick, targetable: true, contact: false, contactClass: 'Hit',
    slowMult: 1, stunUntil: 0, carriesGold: false, gone: false, status: {}, ai: {},
  });
}

/** The side of a giant by its number (glamour.ts, the PICK: one of two, the even numbers the first). */
const giantSide = (e: Enemy): number => (e.id % SIDES === 0 ? 1 : -1);

/** The rider set down at a place, with no ride to it. */
function rider(bed: Bed, to: Vec): void {
  bed.state.rider.pos = { ...to };
  bed.state.rider.prev = { ...to };
}

/** The rule's ticks until the body's copy stands whole; the copy. */
function whole(bed: Bed, host: Host, e: Enemy): Hazard {
  beat(bed, host, 1 + bed.ctx.ticks(glamourMeasures().appear));
  const h = copyOf(bed.state, e);
  if (!h || !formed(bed.state, h)) throw new Error('no whole copy');
  return h;
}

/** A hand's double: its card may begin wherever the feet stand no farther than `hi` from the rider; every asking's feet kept. */
function hand(bed: Bed, e: Enemy, hi: number): { asked: Vec[]; ready: () => readonly Laid[] | null } {
  const asked: Vec[] = [];
  return { asked, ready: () => {
    asked.push({ ...e.pos });
    return gap(e.pos, bed.state.rider.pos) > hi ? null : LAID;
  } };
}

/** The pops told so far: the rule's strike beats (glamour.ts, `pop`). */
const pops = (bed: Bed): SimEvent[] => {
  bed.events.push(...bed.ctx.takeEvents());
  return bed.events.filter((ev) => ev.type === 'attackBeat' && ev.attack === GLAMOUR_RULE && ev.beat === 'strike');
};

describe('Fae Glamour, small changes: where the copy stands', () => {
  it('beside a body whose way lies along neither axis the copy stands a quarter turn off the way, hurts nothing ever, and rides with the body at that same offset (l.594, l.595)', () => {
    const bed = bedOn();
    const way = { x: bed.state.view.w / 60, y: bed.state.view.h / 45 };
    const e = hound(bed, spot(bed, 1 / 5, 1 / 7), way);
    const host = hostFor(bed);
    beat(bed, host);
    const h = copyOf(bed.state, e)!;
    const off = quarter(e, way, keysOf(e).side);
    expect(Math.abs(off.x)).toBeGreaterThan(0);
    expect(Math.abs(off.y)).toBeGreaterThan(0);
    expect(at(h).x).toBeCloseTo(e.pos.x + off.x, 9);
    expect(at(h).y).toBeCloseTo(e.pos.y + off.y, 9);
    expect(h.once).toBe(false);
    expect(h.liveAt).toBe(Number.MAX_SAFE_INTEGER);
    // The body goes on another way: the copy keeps its offset of the showing, on both axes.
    e.prev = { ...e.pos };
    e.pos = { x: e.pos.x - way.y, y: e.pos.y + way.x / SIDES };
    beat(bed, host);
    expect(copyOf(bed.state, e)).toBe(h);
    expect(at(h).x).toBeCloseTo(e.pos.x + off.x, 9);
    expect(at(h).y).toBeCloseTo(e.pos.y + off.y, 9);
  });

  it('a body that never moved and faces nowhere is given the first axis for its way (glamour.ts, `beside`: the last of its three askings)', () => {
    const bed = bedOn();
    const e = hound(bed, spot(bed, 1 / 5, 1 / 7), { x: 0, y: 0 });
    keysOf(e).fx = 0;
    keysOf(e).fy = 0;
    beat(bed, hostFor(bed));
    const h = copyOf(bed.state, e)!;
    expect(h).toBeDefined();
    expect(at(h).x).toBe(e.pos.x);
    expect(at(h).y).toBe(e.pos.y + copyOffset(e) * CLOCKWISE * keysOf(e).side);
  });

  it('a giant told no facing takes the rider\'s bearing for its way, the even-numbered on one side and the odd on the other (glamour.ts, GLAMOUR_GIANTS: THE SIDE, the PICK)', () => {
    const bed = bedOn();
    rider(bed, spot(bed, 1 / 9, -1 / 11));
    const two = [giant(bed, spot(bed, -1 / 4, 1 / 5)), giant(bed, spot(bed, 1 / 4, 1 / 6))];
    expect(new Set(two.map(giantSide)).size).toBe(SIDES);
    beat(bed, hostFor(bed));
    for (const e of two) {
      const h = copyOf(bed.state, e)!;
      expect(h, `giant ${e.id}`).toBeDefined();
      const off = quarter(e, { x: bed.state.rider.pos.x - e.pos.x, y: bed.state.rider.pos.y - e.pos.y }, giantSide(e));
      expect(at(h).x, `giant ${e.id}`).toBeCloseTo(e.pos.x + off.x, 9);
      expect(at(h).y, `giant ${e.id}`).toBeCloseTo(e.pos.y + off.y, 9);
    }
  });
});

describe('Fae Glamour, small changes: who is shown one', () => {
  it('a giant is asked its own four things and never the hand\'s `mayStart`; a regular is asked `mayStart` (glamour.ts, GLAMOUR_GIANTS)', () => {
    const bed = bedOn();
    const g = giant(bed, spot(bed, -1 / 4, 1 / 5));
    const e = hound(bed, spot(bed, 1 / 4, 1 / 6), { x: -bed.state.view.w / 60, y: 0 });
    beat(bed, hostFor(bed, { mayStart: () => false }));
    expect(copyOf(bed.state, g)).toBeDefined();
    expect(copyOf(bed.state, e)).toBeUndefined();
  });

  it('a giant is shown none where the module answers no seam, though it lives (glamour.ts l.120, the PICK)', () => {
    const bed = bedOn();
    const g = giant(bed, spot(bed, -1 / 4, 1 / 5));
    const mod = bed.ctx.modules.enemies as { landRuleStart?: unknown };
    const kept = mod.landRuleStart;
    expect(kept).toBeDefined();
    delete mod.landRuleStart;
    try {
      beat(bed, hostFor(bed));
      expect(copyOf(bed.state, g)).toBeUndefined();
    } finally {
      mod.landRuleStart = kept;
    }
    beat(bed, hostFor(bed));
    expect(copyOf(bed.state, g)).toBeDefined();
  });

  it('a giant with no health left is shown none, and one with the least health a number holds is shown one (l.598, "source death")', () => {
    const bed = bedOn();
    const g = giant(bed, spot(bed, -1 / 4, 1 / 5));
    g.hp = 0;
    beat(bed, hostFor(bed));
    expect(copyOf(bed.state, g)).toBeUndefined();
    g.hp = Number.MIN_VALUE;
    beat(bed, hostFor(bed));
    expect(copyOf(bed.state, g)).toBeDefined();
  });

  it('a host that says nothing of the grace lets a giant be shown one (frame.ts, Host.graceOver is optional)', () => {
    const bed = bedOn();
    const g = giant(bed, spot(bed, -1 / 4, 1 / 5));
    const host = hostFor(bed);
    delete host.graceOver;
    beat(bed, host);
    expect(copyOf(bed.state, g)).toBeDefined();
  });

  it('in the Horse-Thief\'s fight a hound that is the boss\'s own helper, one of the enemies\' that is no helper, and a body of the first Ride are shown none; the enemies\' helper is (l.199; glamour.ts, GLAMOUR_FIGHT_HOUNDS)', () => {
    const bed = bedOn();
    const f: BossFight = { fight: 0, last: false, card: GLAMOUR_FIGHT_HOUNDS.fight, enemyId: -1, stage: 'fight', warningUntil: 0, ring: null, open: false, openUntil: 0, own: {} };
    bed.state.boss = f;
    const way = { x: -bed.state.view.w / 60, y: 0 };
    const id = bodyId(bed.data, LAND, GLAMOUR_FIGHT_HOUNDS.body);
    const put = (form: Enemy['form'], pos: Vec, body = id): Enemy => {
      const e = bed.put(body, form, pos);
      e.prev = { x: pos.x - way.x, y: pos.y - way.y };
      return e;
    };
    const helper = put('helper', spot(bed, 1 / 4, 1 / 5));
    const bossOwn = put('helper', spot(bed, 1 / 4, -1 / 5));
    bossOwn.owner = 'boss';
    const event = put('event', spot(bed, -1 / 4, 1 / 5));
    const first = put('regular', spot(bed, -1 / 4, -1 / 5), bodiesOf(makeBed(undefined, VIEW_OF_ONE))[0]!.body);
    beat(bed, hostFor(bed));
    expect(copyOf(bed.state, helper)).toBeDefined();
    expect(copyOf(bed.state, bossOwn)).toBeUndefined();
    expect(copyOf(bed.state, event)).toBeUndefined();
    expect(copyOf(bed.state, first)).toBeUndefined();
    expect(bed.state.hazards.filter((h) => h.own['hand'] === COPY)).toHaveLength(1);
  });

  it('under a lesson\'s cap the copies go to the bodies first on screen, not the first born (l.532; glamour.ts, the sort of `tick`)', () => {
    const bed = bedOn();
    bed.state.director.own['lessonUntil'] = Number.MAX_SAFE_INTEGER;
    const way = { x: -bed.state.view.w / 60, y: 0 };
    const all: Enemy[] = [];
    for (let i = 0; i <= lessonCap(); i++) all.push(hound(bed, spot(bed, 1 / 4, (i - lessonCap() / SIDES) / 5), way));
    // The first born came on screen last; every other one a tick before the one born before it.
    all.forEach((e, i) => void (e.onScreenTick = bed.state.clock.tick + all.length - i));
    beat(bed, hostFor(bed));
    expect(all.map((e) => copyOf(bed.state, e) !== undefined)).toEqual(all.map((_, i) => i > 0));
  });

  it('the note of a body shown no copy yet is at rest: no hazard, no offset, no step left (glamour.ts, Note; the note rides in the body\'s bag, in the state)', () => {
    const bed = bedOn();
    const e = hound(bed, spot(bed, 1 / 5, 1 / 7), { x: bed.state.view.w / 60, y: bed.state.view.h / 45 });
    beat(bed, hostFor(bed, { mayStart: () => false }));
    expect(glamourStage(e)).toBe('none');
    const note = noteOf(e);
    expect(note.hz).toBeLessThan(0);
    expect([note.ox, note.oy, note.left]).toEqual([0, 0, 0]);
    expect(note.seen).toBe(bed.state.clock.tick);
    expect(copyOf(bed.state, e)).toBeUndefined();
  });

  it('a body wounded before its copy shows keeps the copy: the health the rule remembers is the last it looked at (glamour.ts l.495, the PICK)', () => {
    const bed = bedOn();
    const e = hound(bed, spot(bed, 1 / 5, 1 / 7), { x: -bed.state.view.w / 60, y: 0 });
    beat(bed, hostFor(bed, { mayStart: () => false }));
    expect(glamourStage(e)).toBe('none');
    e.hp -= e.hp / 4;
    beat(bed, hostFor(bed, { mayStart: () => false }));
    const host = hostFor(bed);
    beat(bed, host);
    const h = copyOf(bed.state, e)!;
    expect(h).toBeDefined();
    beat(bed, host);
    expect(copyOf(bed.state, e)).toBe(h);
    expect(pops(bed)).toHaveLength(0);
  });
});

describe('Fae Glamour, small changes: where a copy may be laid (l.594)', () => {
  it('the view is asked about its own middle: a point well inside a view whose middle is not the floor\'s is taken', () => {
    const bed = bedOn();
    bed.state.view = { ...bed.state.view, x: bed.state.view.w / 3, y: -bed.state.view.h / 3 };
    rider(bed, spot(bed, -1 / 4, 1 / 4));
    const e = hound(bed, spot(bed, 1 / 4, -1 / 4), { x: -bed.state.view.w / 60, y: 0 });
    beat(bed, hostFor(bed));
    expect(copyOf(bed.state, e)).toBeDefined();
  });

  it('a point whose disk hangs over the view\'s edge is not taken, on either axis', () => {
    for (const axis of ['x', 'y'] as const) {
      const bed = bedOn();
      const way = axis === 'x' ? { x: 0, y: bed.state.view.h / 60 } : { x: bed.state.view.w / 60, y: 0 };
      const e = hound(bed, spot(bed, 0, 0), way);
      const off = quarter(e, way, keysOf(e).side);
      // The point half a body past the edge its offset points to; the body itself is whole in view.
      const edge = axis === 'x' ? bed.state.view.w / 2 : bed.state.view.h / 2;
      const to = Math.sign(off[axis]) * (edge - e.radius / 2);
      e.pos = { ...e.pos, [axis]: to - off[axis] };
      e.prev = { x: e.pos.x - way.x, y: e.pos.y - way.y };
      rider(bed, spot(bed, -1 / 4, -1 / 4));
      beat(bed, hostFor(bed));
      expect(Math.abs(e.pos[axis]) + e.radius, axis).toBeLessThan(edge);
      expect(copyOf(bed.state, e), axis).toBeUndefined();
    }
  });

  it('a point whose disk only touches the view\'s edge from inside is taken', () => {
    const bed = bedOn();
    const e = hound(bed, spot(bed, 0, 0), { x: 0, y: 0 });
    // The body faces along the first axis: its copy's point lies on the second, and the body is set so that
    // the point is the floor's own middle, where every sum below is whole.
    keysOf(e).fx = 1;
    keysOf(e).fy = 0;
    const far = copyOffset(e) * CLOCKWISE * keysOf(e).side;
    e.pos = { x: 0, y: -far };
    e.prev = { ...e.pos };
    rider(bed, { x: 0, y: -far - far });
    const r = e.radius;
    // The view drawn in until the point's disk touches its edge on the first axis from inside.
    bed.state.view = { ...bed.state.view, x: r, y: 0, w: r + r + r + r };
    expect(Math.abs(0 - bed.state.view.x) - bed.state.view.w / 2 + r).toBe(0);
    beat(bed, hostFor(bed));
    const h = copyOf(bed.state, e)!;
    expect(h).toBeDefined();
    expect(at(h)).toEqual({ x: 0, y: 0 });
  });

  it('a point on the rider is not taken, wherever on the floor the rider stands (l.594, "Do not create it on the rider")', () => {
    const bed = bedOn();
    const way = { x: bed.state.view.w / 60, y: bed.state.view.h / 45 };
    const e = hound(bed, spot(bed, 1 / 5, 1 / 7), way);
    const off = quarter(e, way, keysOf(e).side);
    const host = hostFor(bed);
    // The rider's middle a hair inside the reach of the two bodies from the point, then on the point itself.
    const reach = e.radius + bed.data.number('rider_body_radius_L');
    for (const share of [1 - 1 / 16, 0]) {
      rider(bed, plus(plus(e.pos, off), unit(way), reach * share));
      beat(bed, host);
      expect(copyOf(bed.state, e), `share ${share}`).toBeUndefined();
    }
    rider(bed, plus(plus(e.pos, off), unit(way), reach * (1 + 1 / 16)));
    beat(bed, host);
    expect(copyOf(bed.state, e)).toBeDefined();
  });

  it('a point whose disk only touches the rider\'s body is taken, and the touch pops it at the next look (l.594; l.597, "a rider ... touch pops it")', () => {
    const bed = bedOn();
    const e = hound(bed, spot(bed, 0, 0), { x: 0, y: 0 });
    keysOf(e).fx = 1;
    keysOf(e).fy = 0;
    const far = copyOffset(e) * CLOCKWISE * keysOf(e).side;
    e.pos = { x: 0, y: -far };
    e.prev = { ...e.pos };
    const reach = e.radius + bed.data.number('rider_body_radius_L');
    rider(bed, { x: reach, y: 0 });
    const host = hostFor(bed);
    beat(bed, host);
    const h = copyOf(bed.state, e)!;
    expect(h).toBeDefined();
    expect(at(h)).toEqual({ x: 0, y: 0 });
    expect(pops(bed)).toHaveLength(0);
    beat(bed, host);
    expect(h.own['out']).toBe('pop');
    expect(pops(bed)).toHaveLength(1);
  });
});

describe('Fae Glamour, small changes: what ends a copy', () => {
  /** A hound standing with a whole copy, the rider far off. */
  function standing(): { bed: Bed; host: Host; e: Enemy; h: Hazard } {
    const bed = bedOn();
    rider(bed, spot(bed, -1 / 3, -1 / 3));
    const e = hound(bed, spot(bed, 1 / 5, 1 / 7), { x: bed.state.view.w / 60, y: bed.state.view.h / 45 });
    const host = hostFor(bed);
    return { bed, host, e, h: whole(bed, host, e) };
  }

  it('a rider set down on a standing copy, neither moving, pops it (l.597)', () => {
    const { bed, host, e, h } = standing();
    rider(bed, at(h));
    beat(bed, host);
    expect(h.own['out']).toBe('pop');
    expect(glamourStage(e)).toBe('over');
    expect(pops(bed)).toHaveLength(1);
  });

  it('a short ride that ends inside the copy pops it on that tick, not the tick after (l.597, "swept")', () => {
    const { bed, host, e, h } = standing();
    const reach = e.radius + bed.data.number('rider_body_radius_L');
    const out = { x: 1, y: 0 };
    bed.state.rider.prev = plus(at(h), out, reach + reach / 8);
    bed.state.rider.pos = plus(at(h), out, reach - reach / 8);
    expect(gap(bed.state.rider.prev, bed.state.rider.pos)).toBeLessThan(e.radius);
    beat(bed, host);
    expect(h.own['out']).toBe('pop');
  });

  it('with no weapon\'s shape on the floor a copy keeps no list of ways, and a copy that ends gives up the list it kept (glamour.ts l.398, the PICK)', () => {
    const { bed, host, e, h } = standing();
    expect('ways' in h.own).toBe(false);
    const tick = bed.state.clock.tick;
    const ball: WeaponShape = {
      id: 1, slot: 0, weapon: bed.state.meta.start.loadout.starter, form: 'base', from: tick, until: Number.MAX_SAFE_INTEGER, phase: 'live',
      shape: { kind: 'circle', x: at(h).x + e.radius * 8, y: at(h).y, r: e.radius },
    };
    bed.state.shapes = [ball];
    beat(bed, host);
    expect(copyOf(bed.state, e)).toBe(h);
    expect(h.own['ways']).toEqual([ball.id, ball.shape.kind === 'circle' ? ball.shape.x : Number.NaN, ball.shape.kind === 'circle' ? ball.shape.y : Number.NaN]);
    // The body's own card begins (the hand's stage): the copy ends (l.598), and its list with it.
    keysOf(e).st = 'tell';
    beat(bed, host);
    expect(h.own['out']).toBe('end');
    expect(h.phase).toBe('spent');
    expect('ways' in h.own).toBe(false);
  });

  it('a giant\'s copy ends without a pop when the giant\'s health is gone, and pops when a blow leaves it the least health a number holds (l.598; glamour.ts l.533)', () => {
    for (const left of [0, Number.MIN_VALUE]) {
      const bed = bedOn();
      const g = giant(bed, spot(bed, -1 / 4, 1 / 5));
      const host = hostFor(bed);
      const h = whole(bed, host, g);
      g.hp = left;
      beat(bed, host);
      expect(h.phase, `health ${left}`).toBe('spent');
      expect(h.own['out'], `health ${left}`).toBe(left === 0 ? 'end' : 'pop');
      expect(pops(bed), `health ${left}`).toHaveLength(left === 0 ? 0 : 1);
    }
  });

  it('a giant taken off the floor leaves a copy that says it ended (l.598, "source death or exit")', () => {
    const bed = bedOn();
    const g = giant(bed, spot(bed, -1 / 4, 1 / 5));
    const host = hostFor(bed);
    const h = whole(bed, host, g);
    g.gone = true;
    beat(bed, host);
    expect(h.phase).toBe('spent');
    expect(h.own['out']).toBe('end');
    expect(pops(bed)).toHaveLength(0);
  });
});

describe('Fae Glamour, small changes: the asking before a card (`start`, l.595)', () => {
  /**
   * A hound that came one move nearer a rider who stands off the floor's middle, its copy whole beside it and
   * looked at on this tick: its feet `feet` from the rider, its way slanted off the rider's bearing, so that
   * the copy's offset has a share along the line to the rider and a share across it.
   */
  function come(feetOf: (bed: Bed, e: Enemy) => number): { bed: Bed; host: Host; e: Enemy; h: Hazard; point: Vec } {
    const bed = bedOn();
    const R = spot(bed, 1 / 5, -1 / 7);
    rider(bed, R);
    // The body's side of the rider: it walks toward him up the first axis and down the second.
    const u = unit({ x: -3, y: 4 });
    const slant = { x: -u.x - u.y / 3, y: -u.y + u.x / 3 };
    const probe = hound(bed, plus(R, u, bed.state.view.w / 4), slant);
    const feet = feetOf(bed, probe);
    const move = { x: slant.x * probe.radius / 2, y: slant.y * probe.radius / 2 };
    const end = plus(R, u, feet);
    probe.pos = { x: end.x - move.x, y: end.y - move.y };
    probe.prev = { x: probe.pos.x - move.x, y: probe.pos.y - move.y };
    const host = hostFor(bed);
    const h = whole(bed, host, probe);
    probe.prev = { ...probe.pos };
    probe.pos = { ...end };
    beat(bed, host);
    expect(copyOf(bed.state, probe)).toBe(h);
    expect(noteOf(probe).came).toBe(1);
    return { bed, host, e: probe, h, point: at(h) };
  }
  /** The body pressed to the knight: as near as two bodies come. */
  const pressed = (bed: Bed, e: Enemy): number => e.radius + bed.data.number('rider_body_radius_L');
  /** The nearest the copy's point comes to the rider on the body's straight walk to him, from where it stands to body against body. */
  function nearestOnWalk(bed: Bed, e: Enemy, point: Vec): number {
    const R = bed.state.rider.pos;
    const feet = gap(e.pos, R);
    const u = unit({ x: e.pos.x - R.x, y: e.pos.y - R.y });
    return fromLine(R, point, plus(point, u, pressed(bed, e) - feet));
  }

  it('where the card may begin from the feet and the walk brings the point in, the rule waits: the hand is asked at the point, at the feet, then where the point comes nearest, and the feet are put back (the ruling O1029; glamour.ts, `reaches`)', () => {
    const { bed, host, e, h, point } = come((b, p) => pressed(b, p) * (1 + 1 / 8));
    const R = bed.state.rider.pos;
    const feet = { ...e.pos };
    const nearest = nearestOnWalk(bed, e, point);
    // The scene: the point comes nearer than it stands, and no nearer than the feet stand now.
    expect(nearest).toBeGreaterThan(gap(feet, R));
    expect(nearest).toBeLessThan(gap(point, R));
    const hi = (nearest + gap(point, R)) / 2;
    const { asked, ready } = hand(bed, e, hi);
    expect(glamour.start!(bed.state, bed.ctx, host, e, ready)).toBe(true);
    expect(glamourStage(e)).toBe('copy');
    expect(copyOf(bed.state, e)).toBe(h);
    expect(e.pos).toEqual(feet);
    expect(asked).toHaveLength(3);
    expect(asked[0]).toEqual(point);
    expect(asked[1]).toEqual(feet);
    const k = nearest / gap(point, R);
    expect(asked[2]!.x).toBeCloseTo(R.x + (point.x - R.x) * k, 9);
    expect(asked[2]!.y).toBeCloseTo(R.y + (point.y - R.y) * k, 9);
  });

  it('where the card\'s range ends short of the nearest the point comes, the copy ends and the card is the feet\'s (the ruling: "where approaching does not bring it into range")', () => {
    const { bed, host, e, h, point } = come((b, p) => pressed(b, p) * (1 + 1 / 8));
    const R = bed.state.rider.pos;
    const hi = (gap(e.pos, R) + nearestOnWalk(bed, e, point)) / 2;
    const { ready } = hand(bed, e, hi);
    expect(glamour.start!(bed.state, bed.ctx, host, e, ready)).toBe(false);
    expect(h.own['out']).toBe('end');
    expect(glamourStage(e)).toBe('over');
    expect(pops(bed)).toHaveLength(0);
  });

  it('a body pressed to the knight never waits: no walk brings its point nearer (glamour.ts, the PICK\'s first asking)', () => {
    const bed = bedOn();
    const probe = hound(bed, spot(bed, 1 / 4, 0), { x: -1, y: 0 });
    const near = pressed(bed, probe);
    const move = probe.radius / 2;
    // The rider on the floor's middle, the body on the first axis: every share below is whole.
    probe.pos = { x: near + move, y: 0 };
    probe.prev = { x: near + move + move, y: 0 };
    const host = hostFor(bed);
    const h = whole(bed, host, probe);
    probe.prev = { ...probe.pos };
    probe.pos = { x: near, y: 0 };
    beat(bed, host);
    expect(copyOf(bed.state, probe)).toBe(h);
    expect(noteOf(probe).came).toBe(1);
    const point = at(h);
    expect(point.x).toBe(near);
    const hi = (near + gap(point, bed.state.rider.pos)) / 2;
    const { ready } = hand(bed, probe, hi);
    expect(glamour.start!(bed.state, bed.ctx, host, probe, ready)).toBe(false);
    expect(h.own['out']).toBe('end');
  });

  it('a body on the rider\'s own point never waits, whatever the hand would say of feet that stand nowhere', () => {
    const bed = bedOn();
    rider(bed, spot(bed, 1 / 5, -1 / 7));
    const R = bed.state.rider.pos;
    const move = { x: bed.state.view.w / 60, y: 0 };
    const e = hound(bed, { x: R.x - move.x, y: R.y }, move);
    expect(copyOffset(e)).toBeGreaterThan(e.radius + bed.data.number('rider_body_radius_L'));
    const host = hostFor(bed);
    const h = whole(bed, host, e);
    e.prev = { ...e.pos };
    e.pos = { ...R };
    beat(bed, host);
    expect(copyOf(bed.state, e)).toBe(h);
    expect(noteOf(e).came).toBe(1);
    // The hand's double says yes to every feet it cannot measure as too far, those of no place among them.
    const { ready } = hand(bed, e, copyOffset(e) / 2);
    expect(glamour.start!(bed.state, bed.ctx, host, e, ready)).toBe(false);
    expect(h.own['out']).toBe('end');
  });

  /** A hound standing with a whole copy looked at on this tick, the rider far off, and a hand whose card may begin anywhere. */
  function ripe(): { bed: Bed; host: Host; e: Enemy; h: Hazard; ready: () => readonly Laid[] | null } {
    const bed = bedOn();
    rider(bed, spot(bed, -1 / 3, -1 / 3));
    const e = hound(bed, spot(bed, 1 / 5, 1 / 7), { x: bed.state.view.w / 60, y: bed.state.view.h / 45 });
    const host = hostFor(bed);
    const h = whole(bed, host, e);
    return { bed, host, e, h, ready: () => LAID };
  }

  it('the copy is looked at before the asking: a body struck since the last look loses its copy to the pop and takes no step (l.597, "pop wins")', () => {
    const { bed, host, e, h, ready } = ripe();
    bed.state.clock.tick += 1;
    e.hp -= e.hp / 4;
    expect(glamour.start!(bed.state, bed.ctx, host, e, ready)).toBe(false);
    expect(h.own['out']).toBe('pop');
    expect(glamourStage(e)).toBe('over');
    expect(pops(bed)).toHaveLength(1);
  });

  it('a copy that went between the tick\'s look and the asking leaves the hand its plain start', () => {
    const { bed, host, e, h, ready } = ripe();
    h.phase = 'spent';
    expect(glamourStage(e)).toBe('copy');
    expect(glamour.start!(bed.state, bed.ctx, host, e, ready)).toBe(false);
  });

  it('the step begins with the body standing, turned to the copy (l.596, P1)', () => {
    const { bed, host, e, h, ready } = ripe();
    e.vel = { x: e.radius, y: -e.radius };
    expect(glamour.start!(bed.state, bed.ctx, host, e, ready)).toBe(true);
    expect(glamourStage(e)).toBe('step');
    expect(e.vel).toEqual({ x: 0, y: 0 });
    const to = unit({ x: at(h).x - e.pos.x, y: at(h).y - e.pos.y });
    expect(keysOf(e).fx).toBeCloseTo(to.x, 9);
    expect(keysOf(e).fy).toBeCloseTo(to.y, 9);
  });

  it('a body pushed onto its copy\'s own point keeps the facing it had: there is no bearing to turn to', () => {
    const { bed, host, e, h, ready } = ripe();
    const was = { fx: keysOf(e).fx, fy: keysOf(e).fy };
    e.pos = { ...at(h) };
    expect(glamour.start!(bed.state, bed.ctx, host, e, ready)).toBe(true);
    expect(glamourStage(e)).toBe('step');
    expect({ fx: keysOf(e).fx, fy: keysOf(e).fy }).toEqual(was);
  });

  it('a `GlamourStep` of less than one tick is one tick: the body arrives on it (glamour.ts l.748)', () => {
    const { bed, host, e, h, ready } = ripe();
    const real = bed.ctx.ticks.bind(bed.ctx);
    const step = glamourMeasures().step;
    (bed.ctx as { ticks: (s: number) => number }).ticks = (s) => (s === step ? 0 : real(s));
    expect(bed.ctx.ticks(step)).toBe(0);
    const point = at(h);
    expect(glamour.start!(bed.state, bed.ctx, host, e, ready)).toBe(true);
    bed.state.clock.tick += 1;
    expect(glamour.step!(bed.state, bed.ctx, host, e)).toBe(false);
    expect(h.own['out']).toBe('used');
    expect(e.pos.x).toBeCloseTo(point.x, 9);
    expect(e.pos.y).toBeCloseTo(point.y, 9);
  });
});

describe('Fae Glamour, small changes: the step (l.596, l.597)', () => {
  /** A hound whose step began on this tick: its feet, its copy's locked point, and the ticks the step takes. */
  function stepping(over: Partial<Host> = {}): { bed: Bed; host: Host; e: Enemy; h: Hazard; feet: Vec; point: Vec; ticks: number } {
    const bed = bedOn();
    rider(bed, spot(bed, -1 / 3, -1 / 3));
    const e = hound(bed, spot(bed, 1 / 5, 1 / 7), { x: bed.state.view.w / 60, y: bed.state.view.h / 45 });
    const host = hostFor(bed, over);
    const h = whole(bed, host, e);
    expect(glamour.start!(bed.state, bed.ctx, host, e, () => LAID)).toBe(true);
    const ticks = noteOf(e).left;
    expect(ticks).toBe(Math.max(1, bed.ctx.ticks(glamourMeasures().step)));
    expect(ticks).toBeGreaterThan(SIDES);
    return { bed, host, e, h, feet: { ...e.pos }, point: at(h), ticks };
  }
  const next = (s: ReturnType<typeof stepping>): boolean => {
    s.bed.state.clock.tick += 1;
    return glamour.step!(s.bed.state, s.bed.ctx, s.host, s.e);
  };

  it('each tick of the step the body goes an even share of the way at the speed that says so, and it stands still on the point at the end (l.596)', () => {
    const s = stepping();
    const share = { x: (s.point.x - s.feet.x) / s.ticks, y: (s.point.y - s.feet.y) / s.ticks };
    for (let i = 1; i < s.ticks; i++) {
      expect(next(s), `tick ${i}`).toBe(true);
      expect(s.e.pos.x, `tick ${i}`).toBeCloseTo(s.feet.x + share.x * i, 9);
      expect(s.e.pos.y, `tick ${i}`).toBeCloseTo(s.feet.y + share.y * i, 9);
      expect(s.e.vel.x, `tick ${i}`).toBeCloseTo(share.x * s.bed.data.stepHz, 9);
      expect(s.e.vel.y, `tick ${i}`).toBeCloseTo(share.y * s.bed.data.stepHz, 9);
    }
    expect(next(s)).toBe(false);
    expect(s.h.own['out']).toBe('used');
    expect(s.e.vel).toEqual({ x: 0, y: 0 });
    expect(s.e.pos.x).toBeCloseTo(s.point.x, 9);
    expect(s.e.pos.y).toBeCloseTo(s.point.y, 9);
  });

  it('the copy is looked at before the body moves: a body struck in its step loses the copy to the pop and stays where it stood (l.597, "pop wins")', () => {
    const s = stepping();
    expect(next(s)).toBe(true);
    const stood = { ...s.e.pos };
    s.e.hp -= s.e.hp / 4;
    expect(next(s)).toBe(false);
    expect(s.h.own['out']).toBe('pop');
    expect(s.e.pos).toEqual(stood);
    expect(pops(s.bed)).toHaveLength(1);
  });

  it('a step the solids cut short ends at the last legal foot point, the body still, the hand\'s to think on that tick, and the note at rest (l.597)', () => {
    let cut = false;
    const s = stepping({
      step: (e: Enemy, dx: number, dy: number) => {
        const share = cut ? 1 / SIDES : 1;
        e.pos = { x: e.pos.x + dx * share, y: e.pos.y + dy * share };
        return share;
      },
    });
    expect(next(s)).toBe(true);
    expect(Math.hypot(s.e.vel.x, s.e.vel.y)).toBeGreaterThan(0);
    cut = true;
    expect(next(s)).toBe(false);
    expect(s.h.own['out']).toBe('end');
    expect(glamourStage(s.e)).toBe('over');
    expect(s.e.vel).toEqual({ x: 0, y: 0 });
    expect(noteOf(s.e).left).toBe(0);
  });

  it('a Root ends the step and the hand thinks on that tick (l.597, "Root stops the carrier\'s travel")', () => {
    const s = stepping();
    expect(next(s)).toBe(true);
    const stood = { ...s.e.pos };
    sharedStatus(s.e).rootUntil = Number.MAX_SAFE_INTEGER;
    expect(next(s)).toBe(false);
    expect(s.h.own['out']).toBe('end');
    expect(s.e.pos).toEqual(stood);
    expect(noteOf(s.e).left).toBe(0);
  });

  it('a giant strides its own share of the way on both axes, and a solid in its way stops it at the share the contract\'s clip allows (glamour.ts, `stride`; l.596, "Do not ... phase through solids")', () => {
    const bed = bedOn();
    rider(bed, spot(bed, 1 / 3, -1 / 4));
    const g = giant(bed, spot(bed, -1 / 5, 1 / 6));
    const host = hostFor(bed);
    const h = whole(bed, host, g);
    const point = at(h);
    expect(glamour.start!(bed.state, bed.ctx, host, g, () => LAID)).toBe(true);
    expect(glamourStage(g)).toBe('step');
    const ticks = noteOf(g).left;
    const feet = { ...g.pos };
    const share = { x: (point.x - feet.x) / ticks, y: (point.y - feet.y) / ticks };
    expect(Math.abs(share.x)).toBeGreaterThan(0);
    expect(Math.abs(share.y)).toBeGreaterThan(0);
    bed.state.clock.tick += 1;
    expect(glamour.step!(bed.state, bed.ctx, host, g)).toBe(true);
    expect(g.pos.x).toBeCloseTo(feet.x + share.x, 9);
    expect(g.pos.y).toBeCloseTo(feet.y + share.y, 9);
    // A small solid half a stride ahead of the body's rim on its way.
    const stood = { ...g.pos };
    const to = unit(share);
    const stride = Math.hypot(share.x, share.y);
    const small = g.radius / 4;
    const mid = plus(stood, to, g.radius + stride / SIDES + small);
    bed.state.field.solids = [{ id: 0, class: 'small', shape: solidCircle(mid.x, mid.y, small) }];
    const d = { x: (point.x - stood.x) / noteOf(g).left, y: (point.y - stood.y) / noteOf(g).left };
    const may = giantWay(bed.state, g, d.x, d.y);
    expect(may).toBeGreaterThan(0);
    expect(may).toBeLessThan(1);
    bed.state.clock.tick += 1;
    expect(glamour.step!(bed.state, bed.ctx, host, g)).toBe(false);
    expect(h.own['out']).toBe('end');
    expect(g.pos.x).toBeCloseTo(stood.x + d.x * may, 9);
    expect(g.pos.y).toBeCloseTo(stood.y + d.y * may, 9);
  });
});
