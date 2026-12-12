// Fae Glamour, the land rule of LA7 (game-plan/ENEMIES-behaviours.md l.592 to l.601): the lines of
// src/sim/enemies/glamour.ts that a probe of cuts of Dec 10, 2026, 10:20 to 11:32 PM MT found held by no
// test of the 24 files of tests/ it ran every cut against (each cut laid in the working tree, the files
// run, the file put back; nothing of src committed; six heavier files that ride the rule were not run
// through, so a test of theirs may hold a line too). Each test here says the line of the plan it holds and the line
// of the module whose cut it turns red. No fault of the module was found: the tests hold what is.
// The last group (Dec 11, 2026, 1:04 to 1:15 AM MT) is of the Giant Gloam Hound, stood off the floor's axes.
// Every number is read from the data: the card's measures, the settings, the bodies' own cards. A share
// (a half, nine parts in ten) is the test's own and no number of the game.
import { describe, expect, it, vi } from 'vitest';
import { proseNumber } from '../../../src/data/index';
import { CLOCKWISE, addEnemy, addHazard, sharedStatus, solidCircle } from '../../../src/sim/contract/index';
import type { Ctx, DataId, Enemy, Hazard, LaidShape, SimEvent, Vec } from '../../../src/sim/contract/index';
import { bodyDef, bodyId, enemies, hostOf } from '../../../src/sim/enemies/index';
import { COPY, GLAMOUR_CARRIERS, GLAMOUR_GIANTS, GLAMOUR_RULE, copyOf, copyOffset, formed, glamour, glamourMeasures, glamourStage, lessonCap } from '../../../src/sim/enemies/glamour';
import { keysOf } from '../../../src/sim/enemies/hand';
import { ruleCap, ruleInPlay } from '../../../src/sim/enemies/landrule';
import { VIEW_OF_ONE, makeBed } from './driver';
import type { Bed } from './driver';
import type { Host } from '../../../src/sim/enemies/frame';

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

/** A Gloam Hound on the bearing `dir` of the rider, `past` beyond its card's range of him. */
function putAt(bed: Bed, dir: Vec, past: number): Enemy {
  const rider = bed.state.rider.pos;
  const probe = bed.put(idOf(bed, HOUND), 'regular', { x: rider.x, y: rider.y });
  const far = bodyDef(bed.data, probe.body, probe.form).cards[0]!.rangeL + past;
  enemies.remove(bed.state, bed.ctx, probe.id, 'silent');
  return bed.put(idOf(bed, HOUND), 'regular', { x: rider.x + dir.x * far, y: rider.y + dir.y * far });
}

/** The offset of a hound's copy, read of a body put and taken away. */
function houndOffset(bed: Bed): number {
  const probe = bed.put(idOf(bed, HOUND), 'regular', { ...bed.state.rider.pos });
  const span = copyOffset(probe);
  enemies.remove(bed.state, bed.ctx, probe.id, 'silent');
  return span;
}

const placeOf = (e: Enemy): unknown => e.ai['place'];
const unit = (v: Vec): Vec => {
  const len = Math.hypot(v.x, v.y);
  return { x: v.x / len, y: v.y / len };
};

describe('Fae Glamour: the wait for the copy\'s point (l.595; the lead\'s ruling O1029), with the rider off the origin and the walk off the axes', () => {
  // glamour.ts l.522 (`look`: whether the body came nearer the rider) and l.633 to l.645 (`reaches`): every
  // older test of the wait stands the rider at about the origin and walks the body along an axis, where a
  // rule that added the rider's place for taking it, or read one axis for the other, answers the same.
  // The ruling: "A carrier whose point is still too far goes on approaching with its copy though its boots
  // are in range ..., then steps"; "The copy ends and the plain attack is tried from the boots ... where
  // approaching does not bring it into range". The PICK of the module tells that last case: the card may
  // begin "from the same bearing of the rider at a distance the point comes to on the body's straight walk
  // to him (the feet's own distance, or the nearest the point comes with the body pressed to the knight,
  // whichever is farther)".
  const SLACK = 1 / 100;
  /** The quarters the hound comes from; its walk to the rider is a turn off each, on neither axis. */
  const QUARTERS: readonly Vec[] = [{ x: 3 / 5, y: 4 / 5 }, { x: -3 / 5, y: 4 / 5 }, { x: -3 / 5, y: -4 / 5 }, { x: 3 / 5, y: -4 / 5 }];
  const TURN = { cos: 12 / 13, sin: 5 / 13 };

  /**
   * A hound held from its own hand with a whole copy, the rider set down away from the origin on both axes
   * before it came. `walkTo(d)`: the body set on its line to the rider (a turn off the bearing it came
   * from, toward its copy, so that the copy's point lies farther along that line than the feet and aside of
   * it), a stride beyond `d`, and then walked that stride at him by the host's step, a tick after each.
   * `band(lo, hi)`: a hand's answer for a card that may begin with the feet from `lo` to `hi` of the rider
   * and on the bearing of the copy's point from him, or as near that bearing as the feet stood when asked.
   */
  function held(dir0: Vec) {
    const bed = bedAt();
    const span = houndOffset(bed);
    const home = { x: bed.state.view.x + span * 6, y: bed.state.view.y + span * 5 };
    expect(Math.min(Math.abs(home.x), Math.abs(home.y))).toBeGreaterThan(span * 4);
    setRider(bed, home);
    const e = putAt(bed, dir0, span);
    for (let i = 0; i <= graceTicks(bed) + bed.ctx.data.stepHz && !(copyOf(bed.state, e) && formed(bed.state, copyOf(bed.state, e)!)); i++) {
      still(e);
      bed.step(1);
    }
    const h = copyOf(bed.state, e)!;
    expect(h && formed(bed.state, h)).toBe(true);
    e.slowMult = 1;
    e.stunUntil = Number.MAX_SAFE_INTEGER;
    const off = { x: at(h).x - e.pos.x, y: at(h).y - e.pos.y };
    expect(gap(off, { x: 0, y: 0 })).toBeCloseTo(span, 9);
    const aside = unit(off);
    const out = { x: dir0.x * TURN.cos + aside.x * TURN.sin, y: dir0.y * TURN.cos + aside.y * TURN.sin };
    expect(Math.hypot(out.x, out.y)).toBeCloseTo(1, 9);
    expect(Math.min(Math.abs(out.x), Math.abs(out.y))).toBeGreaterThan(SLACK);
    /** How far of the rider the copy's point stands with the feet `t` from him on the line. */
    const pointAt = (t: number): number => Math.hypot(out.x * t + off.x, out.y * t + off.y);
    const pressed = e.radius + riderRadius(bed);
    const set = (d: number): void => {
      e.pos = { x: home.x + out.x * d, y: home.y + out.y * d };
      e.prev = { ...e.pos };
      bed.step(1);
    };
    const host = hostOf(bed.state, bed.ctx);
    const walkTo = (d: number): void => {
      const stride = e.radius / 2;
      set(gap(e.pos, home));
      set(d + stride);
      expect(host.step(e, -out.x * stride, -out.y * stride)).toBe(1);
      bed.step(1);
      expect(gap(e.pos, home)).toBeCloseTo(d, 9);
      expect(gap(at(h), home)).toBeCloseTo(pointAt(d), 9);
      expect([glamourStage(e), formed(bed.state, h), h.phase]).toEqual(['copy', true, 'tell']);
    };
    const band = (lo: number, hi: number) => {
      const aim = unit({ x: at(h).x - home.x, y: at(h).y - home.y });
      const least = out.x * aim.x + out.y * aim.y;
      const cone = least - (1 - least) * SLACK;
      const ready = (): [] | null => {
        const from = gap(e.pos, home);
        if (from < lo || from > hi) return null;
        return ((e.pos.x - home.x) * aim.x + (e.pos.y - home.y) * aim.y) / from >= cone ? [] : null;
      };
      return { ready, ask: (): boolean => glamour.start!(bed.state, bed.ctx, host, e, ready) };
    };
    return { bed, e, h, home, pressed, pointAt, walkTo, band };
  }

  it.each(QUARTERS)('from the quarter %o: the feet in range and the point beyond it, the feet\'s own distance in range on the point\'s bearing: the rule waits, the copy stands and no place is taken', (dir0) => {
    const { e, h, pressed, pointAt, walkTo, band } = held(dir0);
    const d = pressed + copyOffset(e) * 2;
    // The nearest the point comes on the walk is nearer than the feet stand: the feet's own distance is asked.
    expect(pointAt(pressed)).toBeLessThan(d);
    expect(pointAt(d)).toBeGreaterThan(d);
    walkTo(d);
    const { ready, ask } = band(d * (1 - SLACK), (d + pointAt(d)) / 2);
    expect(ready()).not.toBeNull();
    expect(ask()).toBe(true);
    expect([glamourStage(e), placeOf(e), h.phase]).toEqual(['copy', undefined, 'tell']);
  });

  it.each(QUARTERS)('from the quarter %o: the feet nearer than the point ever comes: the rule waits where the card\'s range holds the nearest the point comes with the body pressed to the knight, by a hundredth', (dir0) => {
    const { e, h, pressed, pointAt, walkTo, band } = held(dir0);
    const nearest = pointAt(pressed);
    expect(nearest).toBeGreaterThan(pressed);
    const d = (pressed + nearest) / 2;
    const point = pointAt(d);
    expect(point).toBeGreaterThan(nearest);
    walkTo(d);
    const { ready, ask } = band(pressed, nearest + (point - nearest) * SLACK);
    expect(ready()).not.toBeNull();
    expect(ask()).toBe(true);
    expect([glamourStage(e), placeOf(e), h.phase]).toEqual(['copy', undefined, 'tell']);
  });

  it.each(QUARTERS)('from the quarter %o: the feet nearer than the point ever comes: the copy ends where the card\'s range falls short of that nearest by a hundredth, and the card is the feet\'s', (dir0) => {
    const { e, h, pressed, pointAt, walkTo, band } = held(dir0);
    const nearest = pointAt(pressed);
    const d = (pressed + nearest) / 2;
    walkTo(d);
    const { ready, ask } = band(pressed, nearest - (nearest - d) * SLACK);
    expect(ready()).not.toBeNull();
    expect(ask()).toBe(false);
    expect([glamourStage(e), placeOf(e), h.phase, h.own['out']]).toEqual(['over', undefined, 'spent', 'end']);
  });
});

describe('Fae Glamour: the step (l.596), walked off the axes', () => {
  // glamour.ts l.758 and l.809: the body's speed on the tick the step begins and on each tick of its walk.
  // The older tests walk the hound along one axis and read its place alone.
  /** Eight bearings off the axes, two to a quarter. */
  const BEARINGS: readonly Vec[] = [{ x: 3 / 5, y: 4 / 5 }, { x: 4 / 5, y: 3 / 5 }, { x: -3 / 5, y: 4 / 5 }, { x: -4 / 5, y: 3 / 5 }, { x: -3 / 5, y: -4 / 5 }, { x: -4 / 5, y: -3 / 5 }, { x: 3 / 5, y: -4 / 5 }, { x: 4 / 5, y: -3 / 5 }];

  it('a hound "plants the real leading foot" on the tick its step begins (it stands, at no speed), then walks to the copy\'s locked point, its speed each tick the tick\'s own travel on both axes', () => {
    let stepped = 0;
    for (const dir of BEARINGS) {
      const name = `bearing ${dir.x}, ${dir.y}`;
      const bed = bedAt();
      const e = put(bed, 0, dir);
      const hz = bed.ctx.data.stepHz;
      let h: Hazard | undefined;
      for (let i = 0; i < hz * 8 && (glamourStage(e) === 'none' || glamourStage(e) === 'copy'); i++) {
        bed.step(1);
        h = copyOf(bed.state, e) ?? h;
      }
      expect(h, name).toBeDefined();
      if (glamourStage(e) !== 'step') {
        // The hound's own hand walks round the rider (a flanker): from some bearings its card is ready
        // from the feet first and the copy ends with no step (l.595), or its copy crosses the standing
        // rider and pops (l.597). Not this test's matter.
        expect(glamourStage(e), name).toBe('over');
        expect(['end', 'pop'], name).toContain(h!.own['out']);
        continue;
      }
      stepped += 1;
      // P1: the tick the step began.
      expect(gap(e.pos, e.prev), name).toBe(0);
      expect(e.vel, name).toEqual({ x: 0, y: 0 });
      const point = at(h!);
      const from = { ...e.pos };
      expect(Math.min(Math.abs(point.x - from.x), Math.abs(point.y - from.y)), name).toBeGreaterThan(e.radius / 100);
      let walked = 0;
      for (let i = 0; i < hz && glamourStage(e) === 'step'; i++) {
        bed.step(1);
        if (glamourStage(e) !== 'step') break;
        walked += 1;
        // The copy stands locked and the body goes straight at it.
        expect(gap(at(h!), point), `${name}, tick ${i}`).toBe(0);
        expect(e.vel.x, `${name}, tick ${i}`).toBeCloseTo((e.pos.x - e.prev.x) * hz, 9);
        expect(e.vel.y, `${name}, tick ${i}`).toBeCloseTo((e.pos.y - e.prev.y) * hz, 9);
        expect(Math.abs(e.vel.x), `${name}, tick ${i}`).toBeGreaterThan(0);
        expect(Math.abs(e.vel.y), `${name}, tick ${i}`).toBeGreaterThan(0);
      }
      expect(walked, name).toBeGreaterThan(0);
      expect(h!.own['out'], name).toBe('used');
      expect(gap(e.pos, point), name).toBeCloseTo(0, 9);
    }
    // The step is walked from half the bearings at the least.
    expect(stepped).toBeGreaterThanOrEqual(BEARINGS.length / 2);
  });
});

describe('Fae Glamour: "the visible boundary" (l.594), at the side edges of the view', () => {
  // glamour.ts l.281, `wholeInView`: the half of the view's width. A rule that read the width twice over
  // lays a copy that lies across the side edge.
  it.each<Vec>([{ x: 0, y: 1 }, { x: 0, y: -1 }])('a hound that faces along the edge from the bearing %o is shown its copy a hundredth of its radius inside the side edge, and none a hundredth across it', (dir) => {
    const sides: number[] = [];
    for (const across of [false, true]) {
      const { bed, e, point } = atGraceEnd(dir);
      const c = point();
      const view = bed.state.view;
      const side = Math.sign(c.x - e.pos.x);
      expect(Math.abs(c.x - e.pos.x)).toBeCloseTo(copyOffset(e), 9);
      sides.push(side);
      const edge = view.x + (side * view.w) / 2;
      const to = edge - side * e.radius * (across ? 1 - 1 / 100 : 1 + 1 / 100);
      e.pos = { x: e.pos.x + to - c.x, y: e.pos.y };
      e.prev = { ...e.pos };
      expect(point().x).toBeCloseTo(to, 9);
      ruleTick(bed);
      expect(copies(bed, e), across ? 'across the edge' : 'inside the edge').toHaveLength(across ? 0 : 1);
    }
    expect(sides[0]).toBe(sides[1]);
  });
});

describe('Fae Glamour: "If moving direction is zero, use the last facing" (l.594): a body with neither', () => {
  // glamour.ts l.478 to l.481, `beside`: the PICK of the module for a body that has not moved and whose
  // hand holds no facing; no line of the plan names the case. Held here: it is shown its copy all the
  // same, at the offset.
  it('a standing hound whose hand holds no facing is shown its copy at the offset of its feet', () => {
    const { bed, e } = atGraceEnd();
    const k = keysOf(e);
    k.fx = 0;
    k.fy = 0;
    ruleTick(bed);
    expect(copies(bed, e)).toHaveLength(1);
    expect(gap(at(copies(bed, e)[0]!), e.pos)).toBeCloseTo(copyOffset(e), 9);
  });
});

describe('Fae Glamour on the Giant Gloam Hound, off the floor\'s axes (ENEMIES-bosses.md l.612; glamour.ts, GLAMOUR_GIANTS)', () => {
  // The older tests of the giant (glamour.giant.test.ts) stand it on the knight's own row, where a line of
  // the rule that was wrong on one axis answered the same, and read a copy's end by its phase alone.
  const [GIANT] = GLAMOUR_GIANTS as [string];
  const appearTicks = (bed: Bed): number => bed.ctx.ticks(glamourMeasures().appear);
  const stepTicks = (bed: Bed): number => Math.max(1, bed.ctx.ticks(glamourMeasures().step));
  /** The far end of the Giant Cut-in's range, by the data's name of it (addendum 010: at giant size it has no near end). */
  const reach = (): number => proseNumber('giant_cut_in_to_L');

  /** The data id of the giant's body by its shown name, as the boss finds it (the catalogue's row). */
  function giantId(bed: Bed): DataId {
    for (const group of Object.values(bed.data.tables.catalogue)) {
      for (const id of group.order) if (group.items[id]!['Land']?.raw === LAND && group.items[id]!['Shown name']?.raw === GIANT) return id as DataId;
    }
    throw new Error(`no body "${GIANT}" of ${LAND}`);
  }

  /** The giant as the boss makes it (src/sim/boss/index.ts, the body of a fight), `off` from the knight, with `hp` of health. */
  function giant(bed: Bed, off: Vec, hp = bed.state.view.w): Enemy {
    const rider = bed.state.rider.pos;
    const pos = { x: rider.x + off.x, y: rider.y + off.y };
    return addEnemy(bed.state, {
      body: giantId(bed), role: 'Pack Flanker', hpClass: 'Boss', form: 'giant', owner: 'boss', pos, prev: { ...pos }, vel: { x: 0, y: 0 },
      radius: bed.data.number('enemy_giant_body_radius_L'), hurtRadius: bed.data.number('enemy_giant_hurt_radius_L'), hp, maxHp: bed.state.view.w,
      spawnTick: bed.state.clock.tick, onScreenTick: bed.state.clock.tick, targetable: true, contact: false, contactClass: 'Hit',
      slowMult: 1, stunUntil: 0, carriesGold: false, gone: false, status: {}, ai: {},
    });
  }

  /** `n` ticks of the bed with the giant standing where it is (the boss keeps its `prev`). */
  function stand(bed: Bed, e: Enemy, n: number): void {
    for (let i = 0; i < n; i++) {
      e.prev = { ...e.pos };
      bed.step(1);
    }
  }

  const standing = (bed: Bed, e: Enemy): Hazard | undefined => copies(bed, e).find((h) => h.phase !== 'spent');
  /** A place off both axes of the floor from the knight: a share of the view on x, the half of that on y. */
  const aslant = (bed: Bed, share: number): Vec => ({ x: bed.state.view.w * share, y: (bed.state.view.w * share) / 2 });

  it.each<Vec>([{ x: 1, y: 1 }, { x: -1, y: 1 }, { x: -1, y: -1 }, { x: 1, y: -1 }])('from the quarter %o: a giant that stands and is told no facing is shown its copy at the very point of one told to face the knight (l.594, "If moving direction is zero, use the last facing")', (q) => {
    // glamour.ts l.474 and l.475, `beside`: the bearing to the knight on each axis. The older test asks
    // that the copy stand square beside the line, which either side of it does.
    const off = (bed: Bed): Vec => ({ x: aslant(bed, 1 / 6).x * q.x, y: aslant(bed, 1 / 6).y * q.y });
    const untold = bedAt();
    const a = giant(untold, off(untold));
    expect(a.facing).toBeUndefined();
    stand(untold, a, graceTicks(untold));
    const told = bedAt();
    const b = giant(told, off(told));
    const len = gap(b.pos, told.state.rider.pos);
    b.facing = { x: (told.state.rider.pos.x - b.pos.x) / len, y: (told.state.rider.pos.y - b.pos.y) / len };
    stand(told, b, graceTicks(told));
    expect(a.id).toBe(b.id);
    const mine = standing(untold, a);
    const theirs = standing(told, b);
    expect(mine).toBeDefined();
    expect(theirs).toBeDefined();
    expect(at(mine!).x).toBeCloseTo(at(theirs!).x, 9);
    expect(at(mine!).y).toBeCloseTo(at(theirs!).y, 9);
    expect(gap(at(mine!), a.pos)).toBeCloseTo(copyOffset(a), 9);
  });

  it('a giant with no health left drops its copy as an end and no pop: no word for the sound is sent (l.598, "source death"; l.597, the pop is a touch\'s or a landed hit\'s)', () => {
    // glamour.ts l.534, `look`: the giant's death is read before the loss of health is read as a hit.
    const bed = bedAt();
    const e = giant(bed, aslant(bed, 1 / 6));
    stand(bed, e, graceTicks(bed) + appearTicks(bed) + 1);
    const copy = standing(bed, e);
    expect(copy).toBeDefined();
    bed.events.length = 0;
    e.hp = 0;
    stand(bed, e, 1);
    expect(copy!.phase).toBe('spent');
    expect(copy!.own['out']).toBe('end');
    expect(pops(bed)).toHaveLength(0);
    expect(glamourStage(e)).toBe('over');
  });

  it('a giant that stands in the list with no health left is shown no copy at all (l.598; "a giant is its fight\'s to end, and may stand in the list with no health left")', () => {
    // glamour.ts l.593, `tick`: `e.hp <= 0`. With the bound moved a copy was laid and dropped a tick later.
    const bed = bedAt();
    const e = giant(bed, aslant(bed, 1 / 6), 0);
    expect(e.hp).toBe(0);
    // Asked on every tick: a copy laid and dropped a tick later leaves the list as it goes.
    for (let i = 0; i < graceTicks(bed) + appearTicks(bed) + 1; i++) {
      stand(bed, e, 1);
      expect(copies(bed, e), `the tick ${bed.state.clock.tick}`).toHaveLength(0);
      expect(ruleInPlay(bed.state, GLAMOUR_RULE)).toBe(0);
    }
    // Its one chance is not spent: the rule never showed it a copy.
    expect(glamourStage(e)).toBe('none');
  });

  it('a giant is shown no copy where the module answers no seam, and is shown it on the same tick where it does ("A giant is offered a copy only where the module answers the seam")', () => {
    // glamour.ts l.593, `!seam`. The module answers the seam now, so the older test of this line
    // (glamour.giant.test.ts, "no copy shows where the module answers no seam") returns before it asks.
    const bed = bedAt();
    const e = giant(bed, aslant(bed, 1 / 6));
    stand(bed, e, graceTicks(bed) - 1);
    expect(copies(bed, e)).toHaveLength(0);
    expect(bed.ctx.modules.enemies.landRuleStart).toBeDefined();
    const mod = { ...bed.ctx.modules.enemies };
    delete mod.landRuleStart;
    // The bed's own context but for its list of modules: every other word of it is the bed's.
    const seamless = Object.create(bed.ctx) as Ctx;
    Object.defineProperty(seamless, 'modules', { value: { ...bed.ctx.modules, enemies: mod } });
    expect(seamless.modules.enemies.landRuleStart).toBeUndefined();
    expect(seamless.ticks(glamourMeasures().appear)).toBe(appearTicks(bed));
    e.prev = { ...e.pos };
    bed.state.clock.tick += 1;
    glamour.tick!(bed.state, seamless, hostOf(bed.state, seamless));
    expect(copies(bed, e)).toHaveLength(0);
    glamour.tick!(bed.state, bed.ctx, hostOf(bed.state, bed.ctx));
    expect(copies(bed, e)).toHaveLength(1);
  });

  it('a giant inside its grace is shown no copy under the module\'s host, and is shown it at the rule\'s tick under a host that hands no word of a body\'s grace (frame.ts, Host.graceOver: "optional as the frame\'s later words are, for a bed\'s stand-in host")', () => {
    // glamour.ts l.593, the `?? true`: such a host has no grace to speak of, and every giant's reads as over
    // there. Held as it stands; the module's own host always hands the word.
    const bed = bedAt();
    const e = giant(bed, aslant(bed, 1 / 4));
    stand(bed, e, ['the tick it is seen', 'the tick the rule sees it'].length);
    const host = hostOf(bed.state, bed.ctx);
    expect(host.graceOver?.(e)).toBe(false);
    expect(copies(bed, e)).toHaveLength(0);
    glamour.tick!(bed.state, bed.ctx, host);
    expect(copies(bed, e)).toHaveLength(0);
    const bare: Host = { ...host };
    delete bare.graceOver;
    glamour.tick!(bed.state, bed.ctx, bare);
    expect(copies(bed, e)).toHaveLength(1);
    expect(glamourStage(e)).toBe('copy');
  });

  /** The card's own When from where the body stands, as the boss hands it: the knight in its range, and the lane it would lay. */
  function readyOf(bed: Bed, e: Enemy): readonly LaidShape[] | null {
    const rider = bed.state.rider.pos;
    const d = gap(e.pos, rider);
    if (d > reach() || d === 0) return null;
    const tick = bed.state.clock.tick;
    return [{ shape: { kind: 'capsule', x0: e.pos.x, y0: e.pos.y, x1: rider.x, y1: rider.y, r: e.radius }, from: tick + 1, to: tick + 2 }];
  }

  /** A giant off both axes of the knight whose step has begun on this tick: its copy whole, its feet planted, the copy's point off both axes of them. */
  function stepping(): { bed: Bed; e: Enemy; copy: Hazard; point: Vec; feet: Vec; carry: () => boolean } {
    const bed = bedAt();
    const far = reach() / 2;
    const e = giant(bed, { x: far * Math.SQRT1_2, y: far * Math.SQRT1_2 });
    stand(bed, e, graceTicks(bed) + appearTicks(bed) + 1);
    const copy = standing(bed, e);
    expect(copy).toBeDefined();
    expect(formed(bed.state, copy!)).toBe(true);
    const point = at(copy!);
    const feet = { ...e.pos };
    expect(Math.abs(point.x - feet.x)).toBeGreaterThan(e.radius / 100);
    expect(Math.abs(point.y - feet.y)).toBeGreaterThan(e.radius / 100);
    expect(gap(point, bed.state.rider.pos)).toBeLessThan(reach());
    const mod = bed.ctx.modules.enemies;
    expect(mod.landRuleStart!(bed.state, bed.ctx, e, () => readyOf(bed, e))).toBe('step');
    expect(e.pos).toEqual(feet);
    expect(stepTicks(bed)).toBeGreaterThan(['the tick it walks', 'the tick it is stopped', 'a tick left'].length);
    return { bed, e, copy: copy!, point, feet, carry: () => mod.landRuleCarry!(bed.state, bed.ctx, e) };
  }

  it('the giant\'s step walks the straight way to the copy\'s locked point off both axes, the same share of it on each tick of `GlamourStep`, at that tick\'s own speed, and stands at no speed on the tick it lands (l.596, "Do not teleport")', () => {
    // glamour.ts l.766, `stride`: the giant's feet on each axis; l.812: its speed on the tick it lands. The
    // older test of the walk stands the giant on the knight's row, where the copy is square off it and the
    // walk has no travel on x, and reads no speed.
    const { bed, e, copy, point, feet, carry } = stepping();
    const n = stepTicks(bed);
    const hz = bed.ctx.data.stepHz;
    for (let i = 1; i <= n; i++) {
      stand(bed, e, 1);
      expect(carry(), `the tick ${i} of ${n}`).toBe(i < n);
      expect(e.pos.x, `x on the tick ${i}`).toBeCloseTo(feet.x + ((point.x - feet.x) * i) / n, 9);
      expect(e.pos.y, `y on the tick ${i}`).toBeCloseTo(feet.y + ((point.y - feet.y) * i) / n, 9);
      if (i < n) {
        expect(e.vel.x, `speed on x on the tick ${i}`).toBeCloseTo((e.pos.x - e.prev.x) * hz, 9);
        expect(e.vel.y, `speed on y on the tick ${i}`).toBeCloseTo((e.pos.y - e.prev.y) * hz, 9);
        expect(Math.min(Math.abs(e.vel.x), Math.abs(e.vel.y)), `speed on the tick ${i}`).toBeGreaterThan(0);
      }
    }
    expect(e.vel).toEqual({ x: 0, y: 0 });
    expect(copy.own['out']).toBe('used');
  });

  it('a root on the giant while its step runs ends the step where it stands, and the card is the boss\'s to try on that same tick: the carry answers false (l.597, "Root stops the carrier\'s travel ... end the step at the last legal foot point. Try the plain attack from there")', () => {
    // glamour.ts l.797: the answer on the tick the root is met. The older tests root a regular, whose own
    // hand thinks next; none asks the giant's seam what it answers.
    const { bed, e, copy, carry } = stepping();
    stand(bed, e, 1);
    expect(carry()).toBe(true);
    const feet = { ...e.pos };
    sharedStatus(e).rootUntil = bed.state.clock.tick + stepTicks(bed);
    stand(bed, e, 1);
    expect(carry()).toBe(false);
    expect(copy.own['out']).toBe('end');
    expect(glamourStage(e)).toBe('over');
    expect(e.pos).toEqual(feet);
  });

  it('a solid that rises in the way of the giant\'s step stops it on the straight way, its disk at the solid\'s, at no speed, and the card is the boss\'s to try on that same tick (l.597, "a new obstruction ... end the step at the last legal foot point"; l.596, "Do not ... phase through solids")', () => {
    // glamour.ts l.766 (the feet on each axis at a share of the tick's travel), l.803 (the speed) and l.805
    // (the answer). The older test of the solid reads that the copy ended and the giant is short of the point.
    const { bed, e, copy, point, feet, carry } = stepping();
    const whole = gap(feet, point);
    const way = { x: (point.x - feet.x) / whole, y: (point.y - feet.y) / whole };
    // A small round solid beside the middle of the way, nine parts in ten of the two radii off it: clear of
    // the giant's disk where it stands and of the copy's where it is, and in the path of the giant's disk.
    const r = e.radius / 10;
    const reachOf = e.radius + r;
    const aside = (reachOf * 9) / 10;
    const mid = { x: feet.x + (way.x * whole) / 2 - way.y * aside, y: feet.y + (way.y * whole) / 2 + way.x * aside };
    expect(gap(mid, feet)).toBeGreaterThan(reachOf);
    expect(gap(mid, point)).toBeGreaterThan(reachOf);
    bed.state.field.solids = [{ id: 0, class: 'small', shape: solidCircle(mid.x, mid.y, r) }];
    let walked = 0;
    let before = { ...e.pos };
    for (let i = 0; i < stepTicks(bed); i++) {
      before = { ...e.pos };
      stand(bed, e, 1);
      if (!carry()) break;
      walked += 1;
      expect(Math.hypot(e.vel.x, e.vel.y), `the tick ${i}`).toBeGreaterThan(0);
    }
    expect(walked).toBeGreaterThan(0);
    expect(walked).toBeLessThan(stepTicks(bed) - 1);
    expect(copy.own['out']).toBe('end');
    expect(glamourStage(e)).toBe('over');
    expect(e.vel).toEqual({ x: 0, y: 0 });
    // The last legal feet: gone on this very tick, on the straight way, the two disks touching, short of the point.
    const gone = gap(e.pos, before);
    expect(gone).toBeGreaterThan(0);
    expect(gone).toBeLessThan(whole / stepTicks(bed));
    expect((e.pos.x - feet.x) * way.y - (e.pos.y - feet.y) * way.x).toBeCloseTo(0, 6);
    expect((e.pos.x - feet.x) * way.x + (e.pos.y - feet.y) * way.y).toBeLessThan(whole / 2);
    expect(gap(e.pos, mid)).toBeCloseTo(reachOf, 6);
  });
});
