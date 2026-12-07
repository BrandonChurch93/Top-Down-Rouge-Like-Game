// The bed's ring watch and the ring as drawn (tests/sim/integration/ring.ts, watchRing and shownSpot;
// kit/addenda/007-a-ring-and-the-solids.md, rule 6): the watch's own reckoning, no rule. The fight, the view
// and the places here are the test's own, laid by the settings in a state no run is ridden on.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { buildModules, createSim, ticksOf } from '../../../src/sim/index';
import type { State } from '../../../src/sim/index';
import { BED_SEEDS, data, start } from './bed';
import { RING_BAND_L, dueTicks, glideLength, heldSide, newRingFacts, newRingWatch, shownSpot, slideMost, watchRing } from './ring';
import type { RingFacts } from './ring';
import { rideLimit } from './limits';

rideLimit();

const R = data.number('boss_arena_radius_L');
const OUTER = R + RING_BAND_L;
const EASE = ticksOf(settingNumber('boss_camera_ease_s'));
/** A length the test's places stand apart by: more than nothing, less than the view's spare room. */
const APART = OUTER / 2;

type Spot = { x: number; y: number };
interface Laid { locked: boolean; ring: Spot; own?: Spot; field?: Spot; view: Spot }

/** A fresh state with a fight whose ring stands at `ring`, and a view with the outer ring's width to spare on every side, its middle at `view`. */
function laid(at: Laid): State {
  const state = createSim(start, BED_SEEDS[0], 'computer', buildModules()).state;
  const fight = {
    fight: 0,
    stage: at.locked ? 'fight' : 'warning',
    ring: { x: at.ring.x, y: at.ring.y, r: R, locked: at.locked },
    own: at.own === undefined ? {} : { ringShown: at.own },
    ...(at.field === undefined ? {} : { ringShown: at.field }),
  };
  state.boss = fight as unknown as State['boss'];
  const side = 2 * (OUTER + APART);
  state.view = { ...state.view, x: at.view.x, y: at.view.y, w: side, h: side, zoom: 1, base: { ...state.view.base, hudTop: 0 } };
  return state;
}

/** The watch over `ticks` world ticks past the ease on one state that does not move. */
function watched(state: State, ticks = 1, before?: State): RingFacts {
  const facts = newRingFacts();
  const watch = newRingWatch();
  for (let n = 0; n < EASE; n += 1) watchRing(facts, watch, before ?? state, true);
  for (let n = 0; n < ticks; n += 1) watchRing(facts, watch, state, true);
  return facts;
}

/** The watch over a ride of made states: the ease's ticks on the first of them, then a world tick on each in turn. */
function ridden(states: State[]): RingFacts {
  const facts = newRingFacts();
  const watch = newRingWatch();
  for (let n = 0; n < EASE; n += 1) watchRing(facts, watch, states[0]!, true);
  for (const state of states) watchRing(facts, watch, state, true);
  return facts;
}

/** The same made state, `times` world ticks of it. */
const held = (state: State, times: number): State[] => Array.from({ length: times }, () => state);

const HERE: Spot = { x: 0, y: 0 };
const east = (far: number): Spot => ({ x: far, y: 0 });

describe('the bed\'s ring watch and the ring as drawn', () => {
  it('reads no shown spot where the fight carries none, and the fight\'s own field before its bag', () => {
    expect(shownSpot(laid({ locked: true, ring: HERE, view: HERE }))).toBe(null);
    expect(shownSpot(laid({ locked: true, ring: HERE, own: east(APART), view: HERE }))).toEqual(east(APART));
    expect(shownSpot(laid({ locked: true, ring: HERE, own: east(APART), field: east(-APART), view: HERE }))).toEqual(east(-APART));
    const none = laid({ locked: true, ring: HERE, view: HERE });
    none.boss = null;
    expect(shownSpot(none)).toBe(null);
  });

  it('with no shown spot it measures the wall after the lock and the knight\'s ring before it, as it did', () => {
    const on = watched(laid({ locked: true, ring: HERE, view: HERE }));
    expect([on.watched, on.cutTicks, on.wallCutTicks, on.shownTicks, on.glideTicks]).toEqual([1, 0, 0, 0, 0]);
    expect(on.slackLeast).toBeCloseTo(APART);

    // The view stands more than its spare room off the wall: the wall is cut, and it is the ring measured.
    const off = watched(laid({ locked: true, ring: HERE, view: east(2 * APART) }));
    expect([off.cutTicks, off.wallCutTicks, off.wallCutAtRest, off.shownTicks]).toEqual([1, 1, 1, 0]);
    expect(off.wallCutMost).toBeCloseTo(APART);

    // Before the lock the ring is the knight's: the view on him cuts nothing wherever the state's ring stands.
    const warned = laid({ locked: false, ring: east(2 * APART), view: HERE });
    warned.rider.pos = { x: HERE.x, y: HERE.y };
    const faint = watched(warned);
    expect([faint.watched, faint.cutTicks, faint.wallCutTicks, faint.locks]).toEqual([1, 0, 0, 0]);
  });

  it('with a shown spot the ring measured is the drawn one, and the wall is counted apart', () => {
    // The drawn ring glides: it stands off the locked wall, the view on it. The wall is cut, the drawn ring is not.
    const glide = watched(laid({ locked: true, ring: HERE, own: east(2 * APART), view: east(2 * APART) }), 3);
    expect([glide.watched, glide.shownTicks, glide.cutTicks]).toEqual([3, 3, 0]);
    expect([glide.glideTicks, glide.glideLongest, glide.wallCutTicks, glide.wallCutAtRest]).toEqual([3, 3, 3, 0]);
    expect(glide.wallCutMost).toBeCloseTo(APART);
    expect(glide.firstWallCut).not.toBe('');
    expect([glide.wallCutPastGap, glide.wallCutPastGapMost, glide.gapGrewTicks]).toEqual([0, 0, 0]);

    // The view left on the wall while the drawn ring stands off it: the drawn ring is cut, and that is the count the bed's tests hold at nothing.
    const left = watched(laid({ locked: true, ring: HERE, own: east(2 * APART), view: HERE }));
    expect([left.cutTicks, left.wallCutTicks, left.glideTicks]).toEqual([1, 0, 1]);
    expect(left.firstCut).not.toBe('');

    // The view farther off than the drawn ring stands from the wall: the wall is cut by more than the gap left.
    const past = watched(laid({ locked: true, ring: HERE, own: east(APART), view: east(3 * APART) }));
    expect([past.cutTicks, past.wallCutTicks, past.wallCutAtRest, past.wallCutPastGap]).toEqual([1, 1, 0, 1]);
    expect(past.wallCutPastGapMost).toBeCloseTo(APART);

    // At rest on the wall the two are one ring.
    const rest = watched(laid({ locked: true, ring: HERE, own: HERE, view: east(2 * APART) }));
    expect([rest.cutTicks, rest.wallCutTicks, rest.wallCutAtRest, rest.glideTicks]).toEqual([1, 1, 1, 0]);

    // Through the warning the drawn ring is the shown spot, not the knight's place.
    const warned = laid({ locked: false, ring: east(APART), own: east(APART), view: east(APART) });
    warned.rider.pos = { x: -2 * APART, y: 0 };
    const faint = watched(warned);
    expect([faint.watched, faint.shownTicks, faint.cutTicks, faint.glideTicks, faint.wallCutTicks]).toEqual([1, 1, 0, 0, 0]);
  });

  it('counts a lock once and keeps the largest gap, on the lock\'s own tick, between the drawn ring and the wall', () => {
    const before = laid({ locked: false, ring: HERE, own: east(APART), view: east(APART) });
    const after = laid({ locked: true, ring: HERE, own: east(APART), view: east(APART) });
    const facts = watched(after, 2, before);
    expect(facts.locks).toBe(1);
    expect(facts.gapAtLock).toBeCloseTo(APART);
    expect(facts.glideLongest).toBe(2);

    expect([facts.wallCutPastGap, facts.gapGrewTicks]).toEqual([0, 0]);

    // The drawn ring a step farther from the wall than on the tick before: the gap grew, once.
    const farther = laid({ locked: true, ring: HERE, own: east(2 * APART), view: east(2 * APART) });
    const grew = watched(farther, 2, after);
    expect(grew.gapGrewTicks).toBe(1);
    expect(grew.firstGapGrew).not.toBe('');
    // A step nearer: it did not.
    expect(watched(after, 2, farther).gapGrewTicks).toBe(0);
    // A new lock starts its own count: the gap of the warning's last tick is not held against it.
    expect(watched(farther, 1, before).gapGrewTicks).toBe(0);

    // A lock inside the ease is counted too, though no tick of it is watched yet.
    const early = newRingFacts();
    watchRing(early, newRingWatch(), after, true);
    expect([early.locks, early.watched]).toEqual([1, 0]);
    expect(early.gapAtLock).toBeCloseTo(APART);
  });
});

// kit/addenda/048-the-camera-keeps-the-knight-through-a-warning.md, rules 1 and 3: the watch's own reckoning
// of the camera on its way to a ring and at rest on it, on made views; no rule of the game is held here.
describe('the bed\'s ring watch and the camera\'s aim (addendum 048)', () => {
  /** No tick, and one tick, of a count. */
  const NONE = 0;
  const ONCE = 1;
  /** The lock's own tick, which still shows the warning's aim. */
  const LOCK_TICK = 1;
  /** The glide's length a tick for the ring laid here, and how many of them the made ways are long. */
  const GLIDE = glideLength(R);
  const STEPS = 3;
  /** A warning with the knight at HERE, the faint ring off him at `ring`, the view's middle at `view`. */
  const warning = (ring: Spot, view: Spot): State => {
    const state = laid({ locked: false, ring, own: ring, view });
    state.rider.pos = { x: HERE.x, y: HERE.y };
    return state;
  };
  /** A locked ring at HERE with the view's middle at `view` and the knight at `knight`. */
  const locked = (view: Spot, knight: Spot = HERE): State => {
    const state = laid({ locked: true, ring: HERE, own: HERE, view });
    state.rider.pos = { x: knight.x, y: knight.y };
    return state;
  };
  /** A gap of the made ways: STEPS glides less half of one, so that its ticks are STEPS whichever way the last bit rounds. */
  const GAP = STEPS * GLIDE - GLIDE / 2;

  it('through a warning it measures the view against the knight: a view on him counts nothing, the old clause\'s view on the faint ring is counted off him', () => {
    const kept = watched(warning(east(APART), HERE)).coming;
    expect([kept.warnTicks, kept.walledTicks, kept.knightOffTicks, kept.knightOutTicks]).toEqual([ONCE, NONE, NONE, NONE]);
    expect([kept.firstKnightOff, kept.firstKnightOut]).toEqual(['', '']);

    // The red control: the camera aimed at the would-be spot, as rule 6 of addendum 007 had it.
    const old = watched(warning(east(APART), east(APART))).coming;
    expect([old.warnTicks, old.knightOffTicks, old.knightOutTicks]).toEqual([ONCE, ONCE, NONE]);
    expect(old.knightOffMost).toBeCloseTo(APART);
    expect(old.firstKnightOff).not.toBe('');
  });

  it('through a warning it counts a knight outside the HUD-clear rectangle', () => {
    // The view's half is OUTER + APART: its middle twice that to the east leaves the knight west of its edge.
    const out = watched(warning(east(APART), east((OUTER + APART) + (OUTER + APART)))).coming;
    expect([out.warnTicks, out.knightOutTicks]).toEqual([ONCE, ONCE]);
    expect(out.firstKnightOut).not.toBe('');
  });

  // BALANCE-feel.md l.175, the hold at a map's edge, as the watch reckons it side to side (heldSide). The
  // made view's half is OUTER + APART; the west wall is laid so that the view may stand no farther west than
  // APART east of HERE, and the east wall far off.
  const HALF = OUTER + APART;
  const OVER = settingNumber('camera_wall_overscan_L');
  const WEST = APART - HALF + OVER;
  const WALLS = { x0: WEST, y0: null, x1: WEST + HALF + HALF + HALF + HALF, y1: null };
  /** What the watch says more, taken by name so that the file runs where it does not say it yet. */
  type Said = { firstHeld: string };
  type Moved = { moveMost: number; moveFastTicks: number; firstMoveFast: string; moveUnjudged: number; aimStepMost: number; aimFastTicks: number };

  it('the hold at a map\'s edge, the watch\'s own sum: no wall and no hold, a place inside is kept, one past a wall stands the overscan past it, a window wider than the map and both overscans stands on its middle', () => {
    const w = HALF + HALF;
    expect(heldSide(undefined, w, WEST)).toBe(WEST);
    expect(heldSide({ x0: null, y0: WEST, x1: null, y1: -WEST }, w, WEST)).toBe(WEST);
    expect(heldSide(WALLS, w, APART + APART)).toBe(APART + APART);
    expect(heldSide(WALLS, w, HERE.x)).toBeCloseTo(APART);
    expect(heldSide(WALLS, w, WALLS.x1)).toBeCloseTo(WALLS.x1 + OVER - HALF);
    // A map narrower than the window less both overscans: the middle line, the rider's logged pick.
    const narrow = { x0: -APART, y0: null, x1: APART, y1: null };
    expect(w).toBeGreaterThan(APART + APART + OVER + OVER);
    expect(heldSide(narrow, w, APART)).toBe(HERE.x);
  });

  it('on a walled map it measures the view against the knight held at the map\'s edge: the held middle counts nothing, the knight\'s own place past the hold is counted off', () => {
    const kept = warning(HERE, east(APART));
    kept.field.bounds = WALLS;
    const coming = watched(kept).coming;
    expect([coming.warnTicks, coming.walledTicks, coming.knightOffTicks, coming.knightOutTicks]).toEqual([ONCE, ONCE, NONE, NONE]);
    expect(coming.heldTicks).toBe(ONCE);

    // The red control: the view on the knight's own place, which the hold does not let it take.
    const past = warning(HERE, HERE);
    past.field.bounds = WALLS;
    const off = watched(past).coming;
    expect([off.warnTicks, off.walledTicks, off.knightOffTicks]).toEqual([ONCE, ONCE, ONCE]);
    expect(off.knightOffMost).toBeCloseTo(APART);
    expect(off.firstKnightOff).not.toBe('');

    // Inside the walls, where the hold moves nothing, the view on the knight counts nothing and no held tick.
    const inside = warning(HERE, HERE);
    inside.field.bounds = { x0: -(HALF + HALF), y0: null, x1: HALF + HALF, y1: null };
    const free = watched(inside).coming;
    expect([free.warnTicks, free.walledTicks, free.knightOffTicks]).toEqual([ONCE, ONCE, NONE]);
    expect(free.heldTicks).toBe(NONE);
    expect((free as unknown as Said).firstHeld).toBe('');
    // The first tick the hold is met on is said, with the knight's place and the stretch.
    expect((coming as unknown as Said).firstHeld).not.toBe('');

    // The red control of a tick the hold does not meet: there the stretch is the knight's own place, and a
    // view off him is counted off as on a map with no wall.
    const loose = warning(HERE, east(APART));
    loose.field.bounds = { x0: -(HALF + HALF), y0: null, x1: HALF + HALF, y1: null };
    const strayed = watched(loose).coming;
    expect([strayed.warnTicks, strayed.walledTicks, strayed.heldTicks, strayed.knightOffTicks]).toEqual([ONCE, ONCE, NONE, ONCE]);
    expect(strayed.knightOffMost).toBeCloseTo(APART);
  });

  it('at rest on a walled map it measures the view against the locked centre held at the map\'s edge: the held middle is no fault, the centre\'s own place past the hold is', () => {
    const kept = locked(east(APART));
    kept.field.bounds = WALLS;
    const rest = watched(kept).rest;
    expect([rest.ticks, rest.sideOffTicks, rest.cutTicks]).toEqual([ONCE, NONE, NONE]);
    expect(rest.heldTicks).toBe(ONCE);
    expect(rest.heldMost).toBeCloseTo(APART);

    // The red control: the view on the centre itself, farther west than the hold lets it stand.
    const past = locked(HERE);
    past.field.bounds = WALLS;
    const off = watched(past).rest;
    expect([off.ticks, off.sideOffTicks]).toEqual([ONCE, ONCE]);
    expect(off.sideOffMost).toBeCloseTo(APART);
    expect(off.heldTicks).toBe(ONCE);
  });

  it('through a warning it measures the drawn ring against the knight: off him by a whole slide is no fault, farther is counted', () => {
    const slide = slideMost(R);
    const near = watched(warning(east(slide), HERE)).coming;
    expect([near.warnTicks, near.drawnTicks, near.drawnFarTicks]).toEqual([ONCE, ONCE, NONE]);
    expect(near.drawnOffMost).toBeCloseTo(slide);
    expect(near.firstDrawnFar).toBe('');

    // The red control: the drawn ring a glide's length farther from the knight than a whole slide.
    const far = watched(warning(east(slide + GLIDE), HERE)).coming;
    expect([far.drawnTicks, far.drawnFarTicks]).toEqual([ONCE, ONCE]);
    expect(far.drawnOffMost).toBeCloseTo(slide + GLIDE);
    expect(far.firstDrawnFar).not.toBe('');

    // A fight that carries no shown spot (a lord's, addendum 048, rule 5) is not measured.
    const bare = laid({ locked: false, ring: east(slide + GLIDE), view: HERE });
    bare.rider.pos = { x: HERE.x, y: HERE.y };
    const none = watched(bare).coming;
    expect([none.warnTicks, none.drawnTicks, none.drawnFarTicks]).toEqual([ONCE, NONE, NONE]);
  });

  it('the ticks a gap takes are its whole glides and one more for the rest of it, none where there is no gap', () => {
    const NO_ROUNDING = 0;
    expect(dueTicks(NONE, R, NO_ROUNDING)).toBe(NONE);
    expect(dueTicks(GAP, R, NO_ROUNDING)).toBe(STEPS);
    expect(dueTicks(GLIDE / 2, R, NO_ROUNDING)).toBe(ONCE);
    // A gap under the rounding handed in is none.
    expect(dueTicks(GLIDE / 2, R, GLIDE)).toBe(NONE);
  });

  it('from the lock it measures the view\'s way to the locked centre: a glide\'s length a tick is no fault, a longer step is counted, and so is a step away', () => {
    const from = east(GAP);
    const way = [warning(from, HERE), locked(from, from)];
    for (let n = STEPS - ONCE; n > NONE; n -= 1) way.push(locked(east(GAP - (STEPS - n) * GLIDE), from));
    way.push(locked(HERE, from));
    const glided = ridden(way);
    expect([glided.coming.aimFastTicks, glided.coming.aimGrewTicks]).toEqual([NONE, NONE]);
    expect([glided.coming.firstAimFast, glided.coming.firstAimGrew]).toEqual(['', '']);
    expect(glided.coming.aimStepMost).toBeCloseTo(GLIDE);
    expect([glided.coming.gapLocks, glided.coming.dueMost]).toEqual([ONCE, STEPS]);
    expect(glided.coming.aimGapAtLock).toBeCloseTo(GAP);
    // The lock's own tick and the glides before the last are the way; the tick the gap is spent on is the rest's first.
    expect([glided.coming.wayTicks, glided.rest.ticks, glided.rest.sideOffTicks]).toEqual([LOCK_TICK + STEPS - ONCE, ONCE, NONE]);

    // The red control: the view on the locked centre a tick after the lock, the whole way in one step.
    const jumped = ridden([warning(from, HERE), locked(from, from), locked(HERE, from)]).coming;
    expect([jumped.aimFastTicks, jumped.aimGrewTicks]).toEqual([ONCE, NONE]);
    expect(jumped.aimStepMost).toBeCloseTo(GAP);
    expect(jumped.firstAimFast).not.toBe('');

    // The red control: the view a glide's length farther off the centre than on the lock's tick.
    const away = ridden([warning(from, HERE), locked(from, from), locked(east(GAP + GLIDE), from)]).coming;
    expect([away.aimFastTicks, away.aimGrewTicks]).toEqual([NONE, ONCE]);
    expect(away.firstAimGrew).not.toBe('');
  });

  it('from the lock it measures the view\'s whole step in a tick, up and down as well: a way straight down of a glide\'s length a tick is no fault, the whole way in one step is counted though side to side nothing shows, and a tick the zoom moved in is not judged', () => {
    const south = (far: number): Spot => ({ x: HERE.x, y: far });
    const from = south(GAP);
    const way = [warning(from, HERE), locked(from, from)];
    for (let n = STEPS - ONCE; n > NONE; n -= 1) way.push(locked(south(GAP - (STEPS - n) * GLIDE), from));
    way.push(locked(HERE, from));
    const glided = ridden(way).coming as unknown as Moved;
    expect([glided.moveFastTicks, glided.firstMoveFast, glided.moveUnjudged]).toEqual([NONE, '', NONE]);
    expect(glided.moveMost).toBeCloseTo(GLIDE);
    expect(glided.aimStepMost).toBeCloseTo(NONE);

    // The red control: the view on the locked centre a tick after the lock, the whole way down in one step.
    const jumped = ridden([warning(from, HERE), locked(from, from), locked(HERE, from)]).coming as unknown as Moved;
    expect([jumped.moveFastTicks, jumped.aimFastTicks]).toEqual([ONCE, NONE]);
    expect(jumped.moveMost).toBeCloseTo(GAP);
    expect(jumped.firstMoveFast).not.toBe('');

    // The same jump in a tick the zoom moved in: the hold and the strip move with the zoom, and the tick is counted apart.
    const zoomed = locked(HERE, from);
    zoomed.view = { ...zoomed.view, zoom: zoomed.view.zoom + zoomed.view.zoom };
    const apart = ridden([warning(from, HERE), locked(from, from), zoomed]).coming as unknown as Moved;
    expect([apart.moveFastTicks, apart.moveUnjudged]).toEqual([NONE, ONCE]);
  });

  it('the rest begins on the tick the gap is spent: a view off the centre is on its way before it and a fault of the rest from it', () => {
    const off = east(GAP);
    const before = warning(off, HERE);
    // The lock's own tick and the ticks before the gap is spent: no tick of the rest.
    const due = ridden([before, ...held(locked(off, off), LOCK_TICK + STEPS - ONCE)]);
    expect([due.coming.wayTicks, due.rest.ticks, due.rest.sideOffTicks]).toEqual([LOCK_TICK + STEPS - ONCE, NONE, NONE]);

    // One tick more: the rest's first, and the view still off the centre is counted in it.
    const late = ridden([before, ...held(locked(off, off), LOCK_TICK + STEPS)]);
    expect([late.coming.wayTicks, late.rest.ticks, late.rest.sideOffTicks, late.rest.cutTicks]).toEqual([LOCK_TICK + STEPS - ONCE, ONCE, ONCE, NONE]);
    expect(late.rest.sideOffMost).toBeCloseTo(GAP);
    expect(late.rest.firstSideOff).not.toBe('');

    // The view on the centre by then: a tick of the rest with nothing off, and the ring whole by the view's spare room.
    const rested = ridden([before, ...held(locked(off, off), LOCK_TICK + STEPS - ONCE), locked(HERE, off)]);
    expect([rested.rest.ticks, rested.rest.sideOffTicks, rested.rest.cutTicks, rested.rest.lowerPastTicks]).toEqual([ONCE, NONE, NONE, ONCE]);
    expect(rested.rest.slackLeast).toBeCloseTo(APART);
    expect(rested.rest.belowMost).toBeCloseTo(APART);
  });

  it('a ring that locks on the knight has no gap to spend: its own tick is the rest\'s first', () => {
    const facts = ridden([warning(HERE, HERE), locked(HERE), locked(HERE)]);
    expect([facts.coming.gapLocks, facts.coming.dueMost, facts.coming.wayTicks, facts.rest.ticks]).toEqual([NONE, NONE, NONE, LOCK_TICK + ONCE]);
    // The red control: the view off such a ring's centre on the lock's own tick is a fault of the rest.
    const off = ridden([warning(HERE, HERE), locked(east(APART))]);
    expect([off.rest.ticks, off.rest.sideOffTicks]).toEqual([ONCE, ONCE]);
  });

  it('at rest the ring measured is the locked wall, not the drawn ring: a view left on a drawn ring that still stands off the wall cuts the wall', () => {
    const far = east(APART + APART);
    const stuck = laid({ locked: true, ring: HERE, own: far, view: far });
    stuck.rider.pos = { x: HERE.x, y: HERE.y };
    const facts = ridden([warning(far, far), stuck]);
    // The flat count, on the drawn ring, sees nothing cut; the rest's, on the wall, sees it cut by the spare room's length.
    expect([facts.cutTicks, facts.rest.ticks, facts.rest.cutTicks]).toEqual([NONE, ONCE, ONCE]);
    expect(facts.rest.slackLeast).toBeCloseTo(-APART);
    expect(facts.rest.firstCut).not.toBe('');
  });

  it('a ring first seen locked on the knight has no way to go: its tick past the ease is the rest\'s', () => {
    const facts = watched(locked(HERE));
    expect([facts.rest.ticks, facts.coming.wayTicks]).toEqual([ONCE, NONE]);
    expect([facts.coming.warnTicks, facts.coming.aimFastTicks, facts.coming.aimGrewTicks]).toEqual([NONE, NONE, NONE]);
  });
});
