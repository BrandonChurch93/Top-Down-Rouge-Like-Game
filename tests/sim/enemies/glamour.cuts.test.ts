// Fae Glamour, the land rule of LA7 (game-plan/ENEMIES-behaviours.md l.592 to l.601): the lines of
// src/sim/enemies/glamour.ts that a probe of cuts of Dec 10, 2026, 10:20 to 11:32 PM MT found held by no
// test of the 24 files of tests/ it ran every cut against (each cut laid in the working tree, the files
// run, the file put back; nothing of src committed; six heavier files that ride the rule were not run
// through, so a test of theirs may hold a line too). Each test here says the line of the plan it holds and the line
// of the module whose cut it turns red. No fault of the module was found: the tests hold what is.
// Every number is read from the data: the card's measures, the settings, the bodies' own cards. A share
// (a half, nine parts in ten) is the test's own and no number of the game.
import { describe, expect, it, vi } from 'vitest';
import { CLOCKWISE, addHazard } from '../../../src/sim/contract/index';
import type { Enemy, Hazard, SimEvent, Vec } from '../../../src/sim/contract/index';
import { bodyDef, bodyId, enemies, hostOf } from '../../../src/sim/enemies/index';
import { COPY, GLAMOUR_CARRIERS, GLAMOUR_RULE, copyOf, copyOffset, formed, glamour, glamourStage, lessonCap } from '../../../src/sim/enemies/glamour';
import { keysOf } from '../../../src/sim/enemies/hand';
import { ruleCap, ruleInPlay } from '../../../src/sim/enemies/landrule';
import { VIEW_OF_ONE, makeBed } from './driver';
import type { Bed } from './driver';

/**
 * The time limit of one test of this file, in the machine's milliseconds (the lead's rule of Dec 4, 2026,
 * 1:22 AM MT: "at least 240,000 for a test that rides the real loop ...; none stands on vitest's own
 * 5,000"). PICK (no line of the plan): the least the rule names. A limit of the clock only: no rule of the
 * game reads it and no expect is moved.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const LAND = 'LA7';
const CAP = 'LandRule.FaeGlamourCap';
const [HOUND] = GLAMOUR_CARRIERS as [string, string, string];

const idOf = (bed: Bed, name: string) => bodyId(bed.data, LAND, name);
const graceTicks = (bed: Bed): number => bed.ctx.ticks(bed.data.number('arrival_grace_s'));
const riderRadius = (bed: Bed): number => bed.data.number('rider_body_radius_L');
const at = (h: Hazard): Vec => (h.shape.kind === 'circle' ? { x: h.shape.x, y: h.shape.y } : { x: Number.NaN, y: Number.NaN });
const gap = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);
/** Every copy that lies in the state for a body, spent or not. */
const copies = (bed: Bed, e: Enemy): Hazard[] => bed.state.hazards.filter((h) => h.ownerId === e.id && h.own['hand'] === COPY);
const pops = (bed: Bed): SimEvent[] => bed.events.filter((ev) => ev.type === 'attackBeat' && ev.attack === GLAMOUR_RULE);

/** A bed on LA7 at the first level where the rule's own cap holds (l.523: levels 4 to 10), or at the first level. */
function bedAt(later = true): Bed {
  const bed = makeBed(undefined, VIEW_OF_ONE);
  const land = Number(LAND.replace(/\D/g, ''));
  bed.state.meta.level = { ...bed.state.meta.level, land, level: 1 };
  if (!later) return bed;
  const own = bed.data.number(CAP);
  for (let level = 1; ruleCap(bed.state, bed.ctx, CAP) !== own; level++) bed.state.meta.level = { ...bed.state.meta.level, level };
  return bed;
}

/** A Gloam Hound out of its card's range of the rider, on the bearing `dir` of him, `row` copies' breadths aside. */
function put(bed: Bed, row = 0, dir: Vec = { x: 1, y: 0 }): Enemy {
  const rider = bed.state.rider.pos;
  const probe = bed.put(idOf(bed, HOUND), 'regular', { x: rider.x, y: rider.y });
  const far = bodyDef(bed.data, probe.body, probe.form).cards[0]!.rangeL + bed.state.view.w / 6;
  const apart = copyOffset(probe) * 4;
  enemies.remove(bed.state, bed.ctx, probe.id, 'silent');
  return bed.put(idOf(bed, HOUND), 'regular', { x: rider.x + dir.x * far - dir.y * row * apart, y: rider.y + dir.y * far + dir.x * row * apart });
}

/** Before a tick of a body that stands where it is and is free: its zero speed. */
const still = (e: Enemy): void => void (e.slowMult = 0);

/**
 * A hound one tick before the end of its arrival grace, standing at its zero speed and free, and where its
 * copy would be laid on the coming tick: across its facing, on its side, at the offset (l.594).
 */
function atGraceEnd(dir?: Vec): { bed: Bed; e: Enemy; point: () => Vec } {
  const bed = bedAt();
  const e = put(bed, 0, dir);
  for (let i = 0; i < graceTicks(bed); i++) {
    still(e);
    bed.step(1);
  }
  still(e);
  const point = (): Vec => {
    const k = keysOf(e);
    const turn = CLOCKWISE * k.side * copyOffset(e);
    return { x: e.pos.x - k.fy * turn, y: e.pos.y + k.fx * turn };
  };
  return { bed, e, point };
}

/**
 * One tick of the rule alone, before any body thinks (glamour.ts, `tick`: "Once a tick, before any body
 * thinks"): the clock a tick on and the rule's own call, with the frame's host. No body moves, no card is
 * asked, and nothing is cleared, so what the rule laid on this tick lies in the state to be read.
 */
function ruleTick(bed: Bed): void {
  bed.state.clock.tick += 1;
  glamour.tick!(bed.state, bed.ctx, hostOf(bed.state, bed.ctx));
}

/** Set the rider down at a point, with no ride between. */
function setRider(bed: Bed, to: Vec): void {
  bed.state.rider.pos = { ...to };
  bed.state.rider.prev = { ...to };
}

/** A mark of danger over the whole view, never live: no copy is laid while it lies (l.594, "an existing danger edge"). */
function coverAll(bed: Bed): Hazard {
  const never = Number.MAX_SAFE_INTEGER;
  return addHazard(bed.state, {
    ownerId: -1, owner: 'enemies', attack: 'a mark', class: 'Hit', phase: 'tell',
    shape: { kind: 'circle', x: bed.state.view.x, y: bed.state.view.y, r: bed.state.view.w + bed.state.view.h }, liveAt: never, endAt: never, once: true, raw: 0, own: {},
  });
}

describe('Fae Glamour: "Do not create it on the rider" (l.594), asked of the rule alone', () => {
  // glamour.ts l.316, `clean`: the rider's disk against the copy's. The older test of this clause
  // (glamour.test.ts, "is not laid on the rider") rides a whole tick of the module: with the clause cut out
  // the copy is laid on the rider, the hound's own card then begins on the same tick and ends the copy,
  // and the tick's clean-up takes it away, so that test sees none either way (MEASURED: it stays green with
  // l.316 answered `false`). Here the rule's own tick is asked and nothing else of the tick.
  const DIRS: readonly Vec[] = [{ x: 1, y: 0 }, { x: -1, y: 0 }, { x: 0, y: 1 }, { x: 0, y: -1 }];

  it('control: with the rider where the bed set him, the rule\'s tick after the grace lays the copy at its point', () => {
    const { bed, e, point } = atGraceEnd();
    const c = point();
    expect(gap(c, bed.state.rider.pos)).toBeGreaterThan(e.radius + riderRadius(bed));
    ruleTick(bed);
    expect(copies(bed, e)).toHaveLength(1);
    expect(gap(at(copies(bed, e)[0]!), c)).toBeLessThan(e.radius / 1000);
    expect(glamourStage(e)).toBe('copy');
  });

  it('lays none with the rider on the point', () => {
    const { bed, e, point } = atGraceEnd();
    setRider(bed, point());
    ruleTick(bed);
    expect(copies(bed, e)).toHaveLength(0);
    expect(glamourStage(e)).toBe('none');
    expect(ruleInPlay(bed.state, GLAMOUR_RULE)).toBe(0);
  });

  it.each(DIRS)('lays none with the rider\'s disk over the copy\'s disk from the side %o, at a half and at nine parts in ten of the two radii', (dir) => {
    for (const share of [1 / 2, 9 / 10]) {
      const { bed, e, point } = atGraceEnd();
      const c = point();
      const d = (e.radius + riderRadius(bed)) * share;
      // Farther than the copy's radius less the rider's: a rule that took the one from the other would lay it.
      expect(d).toBeGreaterThan(Math.abs(e.radius - riderRadius(bed)));
      setRider(bed, { x: c.x + dir.x * d, y: c.y + dir.y * d });
      ruleTick(bed);
      expect(copies(bed, e), `share ${share}`).toHaveLength(0);
      expect(glamourStage(e), `share ${share}`).toBe('none');
    }
  });

  it.each(DIRS)('lays it with the rider\'s disk clear of the copy\'s disk on the side %o, at eleven parts in ten of the two radii, where no other clause stops it', (dir) => {
    const { bed, e, point } = atGraceEnd();
    const c = point();
    const d = ((e.radius + riderRadius(bed)) * 11) / 10;
    setRider(bed, { x: c.x + dir.x * d, y: c.y + dir.y * d });
    ruleTick(bed);
    expect(copies(bed, e)).toHaveLength(1);
    expect(gap(at(copies(bed, e)[0]!), c)).toBeLessThan(e.radius / 1000);
  });
});

describe('Fae Glamour: "First clean view wins, ties by arrival" (l.594)', () => {
  // glamour.ts l.575: the carriers are asked in the order they came on screen, then by their number. The
  // older tests of the cap lay their bodies in that order already, so the line cut out leaves them green.
  it('of two carriers free on one tick with one place, the one that came on screen first is shown the copy, though it stands later in the list', () => {
    const bed = bedAt(false);
    expect(ruleCap(bed.state, bed.ctx, CAP)).toBe(lessonCap());
    const late = put(bed, -1 / 2);
    const early = put(bed, 1 / 2);
    expect(bed.state.enemies.indexOf(late)).toBeLessThan(bed.state.enemies.indexOf(early));
    expect(late.id).toBeLessThan(early.id);
    // The later body is kept off the screen one tick: beyond the view, then back where it was put.
    const home = { ...late.pos };
    late.pos = { x: bed.state.view.x + bed.state.view.w * 2, y: home.y };
    late.prev = { ...late.pos };
    const mark = coverAll(bed);
    still(late);
    still(early);
    bed.step(1);
    late.pos = { ...home };
    late.prev = { ...home };
    for (let i = 0; i < graceTicks(bed) + 1; i++) {
      still(late);
      still(early);
      bed.step(1);
    }
    expect(early.onScreenTick).toBeGreaterThanOrEqual(0);
    expect(late.onScreenTick).toBeGreaterThan(early.onScreenTick);
    expect([glamourStage(late), glamourStage(early)]).toEqual(['none', 'none']);
    // Both graces are over; the ground is clean from here.
    mark.phase = 'spent';
    ruleTick(bed);
    expect([glamourStage(late), glamourStage(early)]).toEqual(['none', 'copy']);
    expect(copies(bed, early)).toHaveLength(1);
    expect(copies(bed, late)).toHaveLength(0);
  });

  it('of two carriers that came on screen on one tick, the one of the lower number is shown the copy, though it stands later in the list', () => {
    const bed = bedAt(false);
    const a = put(bed, -1 / 2);
    const b = put(bed, 1 / 2);
    expect(a.id).toBeLessThan(b.id);
    const mark = coverAll(bed);
    for (let i = 0; i < graceTicks(bed) + 1; i++) {
      still(a);
      still(b);
      bed.step(1);
    }
    expect(a.onScreenTick).toBe(b.onScreenTick);
    expect([glamourStage(a), glamourStage(b)]).toEqual(['none', 'none']);
    bed.state.enemies.reverse();
    expect(bed.state.enemies.indexOf(b)).toBeLessThan(bed.state.enemies.indexOf(a));
    mark.phase = 'spent';
    ruleTick(bed);
    expect([glamourStage(a), glamourStage(b)]).toEqual(['copy', 'none']);
  });
});

describe('Fae Glamour: "A landed rider-weapon hit on the real carrier also pops its copy" (l.597): a hit before the copy stood pops nothing', () => {
  // glamour.ts l.517, `look`: the body's health is noted at every look, a copy standing or not. With the
  // line cut out the health of the body's first look is kept, and a copy shown after a hit pops at the
  // next look for a hit that landed before it was there.
  it('a hound hit inside its arrival grace is shown its copy after it, and the copy stands whole with no pop', () => {
    const bed = bedAt();
    const e = put(bed);
    still(e);
    bed.step(1);
    const out = enemies.damage(bed.state, bed.ctx, { enemyId: e.id, amount: e.hp / 2, weapon: bed.state.meta.start.loadout.starter, crit: false });
    expect(out.dealt).toBeGreaterThan(0);
    expect(out.killed).toBe(false);
    for (let i = 0; i < graceTicks(bed); i++) {
      still(e);
      bed.step(1);
    }
    const h = copyOf(bed.state, e);
    expect(h).toBeDefined();
    // The body walks on; the copy threads in and stands, until the body's own card ends it or uses it.
    let whole = false;
    for (let i = 0; i < bed.ctx.data.stepHz && glamourStage(e) === 'copy'; i++) {
      bed.step(1);
      if (glamourStage(e) === 'copy' && formed(bed.state, h!)) whole = true;
    }
    expect(whole).toBe(true);
    expect(pops(bed)).toEqual([]);
    expect(h!.own['out']).not.toBe('pop');
  });
});

describe('Fae Glamour: "translate the copy by the carrier\'s actual movement with that same fixed offset" (l.594), on both axes', () => {
  // glamour.ts l.608 and l.609: the offset kept at the copy's birth. The older test of this clause walks a
  // hound along the x axis, where the offset's x share is next to nothing, so l.608 cut out leaves it green.
  it.each<Vec>([{ x: 0, y: 1 }, { x: 0, y: -1 }, { x: 1, y: 0 }, { x: -1, y: 0 }])('a hound that walks at the rider from the bearing %o keeps its copy at the offset of its birth, each share of it', (dir) => {
    const bed = bedAt();
    const e = put(bed, 0, dir);
    for (let i = 0; i < graceTicks(bed) + 1 && !copyOf(bed.state, e); i++) bed.step(1);
    const h = copyOf(bed.state, e)!;
    expect(h).toBeDefined();
    // The rule looks before the body moves: after a tick the copy stands at the offset of where the body
    // stood when the tick began.
    const off = { x: at(h).x - e.prev.x, y: at(h).y - e.prev.y };
    expect(gap(off, { x: 0, y: 0 })).toBeCloseTo(copyOffset(e), 9);
    // The offset stands across the walk: its greater share lies on the axis the walk does not.
    expect(Math.abs(off.x * dir.y + off.y * dir.x)).toBeGreaterThan(copyOffset(e) / 2);
    let moved = 0;
    let looks = 0;
    for (let i = 0; i < bed.ctx.data.stepHz && glamourStage(e) === 'copy'; i++) {
      bed.step(1);
      if (glamourStage(e) !== 'copy') break;
      moved += gap(e.pos, e.prev);
      looks += 1;
      expect(at(h).x - e.prev.x, `tick ${i}`).toBeCloseTo(off.x, 9);
      expect(at(h).y - e.prev.y, `tick ${i}`).toBeCloseTo(off.y, 9);
    }
    expect(looks).toBeGreaterThan(0);
    expect(moved).toBeGreaterThan(0);
  });
});
