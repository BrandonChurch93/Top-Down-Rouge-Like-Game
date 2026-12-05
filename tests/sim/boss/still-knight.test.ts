/**
 * THE KNIGHT WHO STANDS STILL (the manager's BUILD-55, point 3, Dec 4, 2026, 9:44 AM MT, ruled in Brandon's
 * place: "ON NO FIELD IS THERE A PLACE WHERE A KNIGHT WHO STANDS STILL IS NEVER ATTACKED." "It is the boss's
 * place: a boss whose own body, with a wall or a corner, leaves its attacks no way out does not stand there
 * for a whole loop."; ENEMIES-bosses.md l.144, which stays whole: no tell without its way out, and l.145, the
 * rest in an attack's place, which is the plan's answer at one tell and not for a whole fight).
 *
 * THE MEASURE (the same point, c): the knight who stands still, on a lattice of 1 L over the walled fields'
 * corners and walls (the Walled Courtyard, the Bridge's rails), for the bodies of this frame in land 1 (the
 * Breaker, plain and stronger; the five roles are the roles' builder's and a lord the lords' builder's), and,
 * for its point d, for the giants of land 1 on their own fields, which have no map wall: the longest time
 * between two attacks, and no tell without its counted way out.
 *
 * The walls and the props are none of the test's: the field's own functions lay them (src/sim/field/solids.ts,
 * solidsWindow, solidsNear, freePlace; src/sim/field/maps.ts, boundsOf) in the state's list, the view set on
 * the knight (the camera's stand-in). The fights are the boss's own fixture, not the real loop, with THE
 * GAME'S OWN RIDER in it (src/sim/rider/index.ts: his step, his shove, his hits), who steers nowhere: a body
 * that comes over him shoves him as the game does, a mark that lands on him hits him, and the test keeps him
 * alive (helpers.ts, tickWithHits). How far the game moved him is a reading.
 *
 * What is held, at every place of the lattice:
 *  - in each whole loop of the fight (from one opening's end to the next) one attack or more is told;
 *  - each tell begins with a way out that its check counted (the bag's `way`), and the place that counted
 *    lies clear of every solid of the list, of the boss's own body, of the map's walls and of the ring's wall
 *    by half of way_out_clear_L (l.144).
 *
 * HOW IT IS KEPT (src/sim/boss/index.ts, giveGround): in a rest laid in an attack's place the boss gives
 * ground toward the ring's middle, at Walk, a stride a tick, never into the knight, until the loop's next
 * place begins; at a prop that leaves its Charge no run it walks on round the prop, as built. Held below, a
 * thing a test.
 *
 * Every number of the game is read by name; the grain, the count of loops and the tolerance are the test's.
 *
 * TWO BUILDERS' CASES IN ONE FILE (the lead's order of Dec 4, 2026, 1:09 PM MT: both sets, none dropped). The
 * frame's cases (the bosses' builder's) stand first, to the line that names the roles' part. Below it, in a
 * block of its own, the roles' builder's file as it handed it in (agent/boss-2 8bc59882): its head, its
 * measure and its cases word for word (set in by its block), its imports alone lifted to this head. Each
 * part's names are its own.
 */
import { describe, expect, it, vi } from 'vitest';
import { levels } from '../../../src/data/index';
import { BOMBARDIER_KEY } from '../../../src/sim/boss/bombardier';
import { MARKSMAN_KEY } from '../../../src/sim/boss/marksman';
import { RUNNER_KEY } from '../../../src/sim/boss/runner';
import { SKYLORD_KEY } from '../../../src/sim/boss/skylord';
import { WARLORD_KEY } from '../../../src/sim/boss/warlord';
import { solidCircle, solidGap, solidsOf, ticksOf } from '../../../src/sim/contract/index';
import type { Bounds, LevelId, State, Vec } from '../../../src/sim/contract/index';
import { walledLevel } from '../../../src/sim/field/maps';
import { gatesNear } from '../../../src/sim/field/solids';
import { buildModules, createSim } from '../../../src/sim/index';
import type { InputBody } from '../../../src/sim/index';
import { BED_SEEDS, data, start } from '../integration/bed';
import { at, bossBody, bossFixture, enter, own, rideTo, tick, tickWithHits, untilPhase, warn } from './helpers';
import type { BossFixture } from './helpers';
import { ALL, BODY, DIGITS, EPS_L, GRAIN_L, HALF, LAND, LOOPS, NEAR_L, RING, STRIDES, THIN_OPEN_L, THIN_WALL_L, WALK_STRIDE, away, fieldFixture, fields, insideWalls, lattice, measure, say, sight, still } from './still-knight-measure';

/**
 * This file's own limit for a test, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT: a test's
 * limit is a named number of its own, and none stands on vitest's own). The tests play the boss's fixture
 * from many places, not the real loop. No number of the game.
 */
const LATTICE_TEST_MS = 240_000;
vi.setConfig({ testTimeout: LATTICE_TEST_MS });

/**
 * WHICH PLACES A WHOLE RUN RIDES, BY RULE (the lead's word of Dec 4, 2026, 2:36 PM MT: land 1's whole
 * lattice behind the same flag as the other lands' and thin in a whole run, the thin sample "chosen by a
 * rule written in the file", no list picked by hand). The rule is the other lands' own
 * (still-knight-lands.test.ts, still-knight-giants.test.ts), with no place and no fight named:
 *  - every fight of land 1 that the whole lattice rides is ridden, none left out;
 *  - a walled field: the walls' band, the knight's places whose body's edge is within a grain (GRAIN_L) of
 *    a map's wall, at every THIN_WALL_L along a wall's own row and at its corners;
 *  - a giant's own field (no map's wall): the whole field at every THIN_OPEN_L.
 * With STILL_KNIGHT=all each rides its whole lattice of GRAIN_L, run alone before a hand-in that moves a
 * file of src/sim/boss or a role and named there with its counts. What the whole lattice found is held by
 * its own named test whatever the lattice: the corner, the gate, the wedge and the rest's ways below.
 */
const BAND_L = GRAIN_L;
const GRAIN_WALLED = ALL ? GRAIN_L : THIN_WALL_L;
const GRAIN_OPEN = ALL ? GRAIN_L : THIN_OPEN_L;
const WHERE_WALLED = ALL ? 'the lattice' : `the walls' band of ${BAND_L} L`;
const WHERE_OPEN = ALL ? 'the lattice' : `the lattice of ${THIN_OPEN_L} L`;

describe('BUILD-55, point 3: on no field is there a place where a knight who stands still is never attacked', () => {
  const walled = fields('Breaker').filter((w) => w.bounds !== null);

  it('land 1 holds a Breaker on a Walled Courtyard and on a Bridge', () => {
    expect(walled.some((w) => w.bounds!.x0 !== null && w.bounds!.x1 !== null && w.bounds!.y0 !== null && w.bounds!.y1 !== null)).toBe(true);
    expect(walled.some((w) => (w.bounds!.x0 === null) !== (w.bounds!.y0 === null))).toBe(true);
  });

  it('the knight tucked in a Courtyard\'s corner is told at in every loop, each tell with its way out', () => {
    const w = walled.find((x) => x.bounds!.x0 !== null && x.bounds!.x1 !== null && x.bounds!.y0 !== null && x.bounds!.y1 !== null)!;
    const b = w.bounds!;
    for (const knight of [{ x: b.x1! - BODY, y: b.y1! - BODY }, { x: b.x0! + BODY, y: b.y1! - BODY }, { x: b.x1! - BODY, y: b.y0! + BODY }, { x: b.x0! + BODY, y: b.y0! + BODY }]) {
      const ride = still(w, knight)!;
      const what = `${w.level}, the knight in the corner (${knight.x}, ${knight.y})`;
      expect(ride.faults, `${what}: no tell without its counted way out`).toEqual([]);
      for (let l = 0; l < LOOPS; l++) expect(ride.tells[l], `${what}: an attack is told in loop ${l + 1}`).toBeGreaterThan(0);
    }
  });

  for (const w of walled) {
    it(`${w.what} of ${w.level} (${w.shape}): from every place of ${WHERE_WALLED} an attack is told in every loop, each tell with its way out`, () => {
      const t = measure(w, lattice(w.bounds, ALL ? Infinity : BAND_L, GRAIN_WALLED));
      console.log(`${say(w, t, GRAIN_WALLED)}; ${WHERE_WALLED}`);
      expect(t.places).toBeGreaterThan(0);
      expect(t.faults, `no tell without its counted way out (${t.worst})`).toBe(0);
      expect(t.bare, `no loop without an attack told (${t.worst})`).toBe(0);
    });
  }
});

describe('BUILD-55, point 3 d: a giant of land 1 on its own field, the knight standing still', () => {
  const giants = fields('giant');

  it('land 1 holds a giant, and none on a field with a map\'s wall', () => {
    expect(giants.length).toBeGreaterThan(0);
    expect(giants.filter((w) => w.bounds !== null)).toEqual([]);
  });

  for (const w of giants) {
    it(`${w.what} of ${w.level} fight ${w.fight} (${w.shape}): from every place of ${WHERE_OPEN} an attack is told in every loop, each tell with its way out`, () => {
      const t = measure(w, lattice(w.bounds, Infinity, GRAIN_OPEN));
      console.log(`${say(w, t, GRAIN_OPEN)}; ${WHERE_OPEN}`);
      expect(t.places).toBeGreaterThan(0);
      expect(t.faults, `no tell without its counted way out (${t.worst})`).toBe(0);
      expect(t.bare, `no loop without an attack told (${t.worst})`).toBe(0);
    });
  }
});

describe('how it is kept: a boss that rests in an attack\'s place gives ground (src/sim/boss/index.ts, giveGround)', () => {
  const courtyard = fields('Breaker').find((w) => w.bounds !== null && w.bounds.x0 !== null && w.bounds.x1 !== null && w.bounds.y0 !== null && w.bounds.y1 !== null)!;

  it('in a Courtyard\'s corner: the Charge with no run at the map\'s wall is rested for, the Ogre walks toward the ring\'s middle a stride a tick and never into him, and at the loop\'s next place it tells, the word gone from the bag', () => {
    const w = courtyard;
    const knight: Vec = { x: w.bounds!.x1! - BODY, y: w.bounds!.y1! - BODY };
    const f = fieldFixture(w);
    f.state.rider.pos = { ...knight };
    f.state.rider.prev = { ...knight };
    sight(f);
    warn(f, w.fight);
    const limit = f.ctx.ticks(f.data.number('level_length_s'));
    const step = (): void => {
      sight(f);
      tickWithHits(f);
    };
    for (let i = 0; i < limit && (f.state.boss!.stage !== 'fight' || own(f).phase === 'entry'); i++) step();
    const b = bossBody(f);
    const ring = f.state.boss!.ring!;
    // The first place of the loop: the Ogre leans on the wall he leans on, its Charge has no run, it rests.
    expect(own(f).phase).toBe('rest');
    expect(own(f).attack).toBe('');
    expect(own(f).gives).toBe(true);
    const start = away(b.pos, ring);
    let given = 0;
    let ticks = 0;
    /** The ticks it took less than a whole stride on. */
    let short = 0;
    for (let i = 0; i < limit && own(f).gives === true; i++) {
      const from = { x: b.pos.x, y: b.pos.y };
      step();
      if (own(f).gives !== true) break;
      ticks += 1;
      const what = `tick ${ticks} of the ground given`;
      expect(own(f).phase, what).toBe('rest');
      // No step in one frame: a stride at Walk at the most.
      expect(away(b.pos, from), `${what}: a stride`).toBeLessThanOrEqual(WALK_STRIDE + EPS_L);
      // Toward the ring's middle, by the whole stride where nothing slides it.
      expect(away(b.pos, ring), `${what}: toward the middle`).toBeLessThanOrEqual(away(from, ring) + EPS_L);
      // Never into him, and he is moved by nothing.
      expect(away(b.pos, knight), `${what}: never into him`).toBeGreaterThanOrEqual(b.radius + BODY - EPS_L);
      expect(away(f.state.rider.pos, knight), `${what}: he is not moved`).toBeLessThanOrEqual(EPS_L);
      // In no solid of the field.
      expect(Math.min(...solidsOf(f.state).map((s) => solidGap(s.shape, b.pos.x, b.pos.y, b.radius))), `${what}: in no solid`).toBeGreaterThanOrEqual(-EPS_L);
      given += away(b.pos, from);
      if (away(b.pos, from) < WALK_STRIDE - EPS_L) short += 1;
    }

    // The rest in the Charge's place and the loop's own rest after it, both given.
    expect(ticks).toBeGreaterThan(f.ctx.ticks(f.data.numbers('boss_rest_by_land_s')[LAND - 1]!));
    // A whole stride on every tick until it stands on the ring's middle: nothing slid it here, and at the middle it stands.
    expect(given).toBeGreaterThan(Math.min(ticks * WALK_STRIDE, start) - NEAR_L);
    if (short > 0) expect(away(b.pos, ring), 'short of a stride only at the middle').toBeLessThanOrEqual(EPS_L);
    // The loop's next place: an attack is told, with its way out, and the word is gone from the bag.
    expect(own(f).phase).toBe('tell');
    expect(own(f).way).not.toBeNull();
    expect('gives' in own(f)).toBe(false);
    const told = own(f).attack;
    console.log(`READING ground given in a Courtyard's corner (${w.level}): ${ticks} ticks, ${given.toFixed(2)} L (${short} of them on the ring's middle), then the ${told} told`);
  });

  it('the knight on the ring\'s middle, in its way: it comes to his body a stride a tick and stands there, never into him', () => {
    const f = bossFixture();
    const b = enter(f, 1);
    untilPhase(f, 'rest');
    const ring = f.state.boss!.ring!;
    // The knight who has not moved stands on the middle of an open ring. The Ogre a few strides from his body, on its own side of him.
    const knight = { x: f.state.rider.pos.x, y: f.state.rider.pos.y };
    expect(away(knight, ring)).toBeLessThanOrEqual(EPS_L);
    const from = at(knight, Math.atan2(b.pos.y - knight.y, b.pos.x - knight.x), b.radius + BODY + STRIDES * WALK_STRIDE);
    b.pos = { ...from };
    b.prev = { ...from };
    own(f).gives = true;
    let ticks = 0;
    for (; own(f).phase === 'rest' && own(f).gives === true; ticks++) {
      const was = { x: b.pos.x, y: b.pos.y };
      tick(f);
      if (own(f).phase !== 'rest') break;
      expect(away(b.pos, knight), `tick ${ticks}: never into him`).toBeGreaterThanOrEqual(b.radius + BODY - EPS_L);
      expect(away(b.pos, was), `tick ${ticks}: a stride`).toBeLessThanOrEqual(WALK_STRIDE + EPS_L);
      expect(away(f.state.rider.pos, knight), `tick ${ticks}: he is not moved`).toBeLessThanOrEqual(EPS_L);
    }
    // More ticks than the strides between them: it came to his body and stood.
    expect(ticks).toBeGreaterThan(STRIDES);
    expect(away(b.pos, knight)).toBeLessThanOrEqual(b.radius + BODY + EPS_L);
  });

  it('a boss that lies over the knight (addendum 008) takes no step toward him: with him between it and the middle it stands', () => {
    const f = bossFixture();
    const b = enter(f, 1);
    untilPhase(f, 'rest');
    const ring = f.state.boss!.ring!;
    const knight = { x: f.state.rider.pos.x, y: f.state.rider.pos.y };
    expect(away(knight, ring)).toBeLessThanOrEqual(EPS_L);
    // Its middle half a reach from his: his circle lies over its body, and the way to the ring's middle is the way to him.
    const from = at(knight, Math.atan2(b.pos.y - knight.y, b.pos.x - knight.x), (b.radius + BODY) / 2);
    b.pos = { ...from };
    b.prev = { ...from };
    own(f).gives = true;
    let ticks = 0;
    for (; own(f).phase === 'rest' && own(f).gives === true; ticks++) {
      tick(f);
      if (own(f).phase !== 'rest') break;
      expect(away(b.pos, knight), `tick ${ticks}: no nearer him`).toBeGreaterThanOrEqual(away(from, knight) - EPS_L);
      expect(away(b.pos, from), `tick ${ticks}: it stands`).toBeLessThanOrEqual(EPS_L);
      expect(away(f.state.rider.pos, knight), `tick ${ticks}: he is not moved`).toBeLessThanOrEqual(EPS_L);
    }
    expect(ticks).toBeGreaterThan(0);
  });

  it('wedged between a prop and the knight, where the slide round him would set it in the prop: it stands where it stood, in no solid', () => {
    const f = bossFixture();
    const b = enter(f, 1);
    untilPhase(f, 'rest');
    const ring = f.state.boss!.ring!;
    // The Ogre half the ring's radius from the middle. The knight at its body, a sixth of a turn to one side
    // of its line to the middle; a Medium prop at its body, a quarter turn to the same side: a step toward
    // the middle is slid round him into the prop.
    const out = Math.atan2(b.pos.y - ring.y, b.pos.x - ring.x);
    const from = at(ring, out, ring.r / 2);
    const toMiddle = out + Math.PI;
    const knight = at(from, toMiddle + Math.PI / 6, b.radius + BODY);
    const r = f.data.number('prop_medium_radius_L');
    const prop = at(from, toMiddle - Math.PI / 2, b.radius + r);
    f.state.field.solids = [{ id: 1, class: 'medium', shape: solidCircle(prop.x, prop.y, r) }];
    f.state.rider.pos = { ...knight };
    f.state.rider.prev = { ...knight };
    b.pos = { ...from };
    b.prev = { ...from };
    own(f).gives = true;
    let ticks = 0;
    for (; own(f).phase === 'rest' && own(f).gives === true; ticks++) {
      tick(f);
      if (own(f).phase !== 'rest') break;
      const what = `tick ${ticks}`;
      expect(solidGap(solidsOf(f.state)[0]!.shape, b.pos.x, b.pos.y, b.radius), `${what}: not in the prop`).toBeGreaterThanOrEqual(-EPS_L);
      expect(away(b.pos, knight), `${what}: not into him`).toBeGreaterThanOrEqual(b.radius + BODY - EPS_L);
      expect(away(b.pos, from), `${what}: it stands`).toBeLessThanOrEqual(EPS_L);
    }
    expect(ticks).toBeGreaterThan(0);
  });

  it('a slowed boss gives ground by its share of the stride, and a rooted one gives none (Enemy.slowMult)', () => {
    for (const share of [0, HALF]) {
      const f = bossFixture();
      const b = enter(f, 1);
      untilPhase(f, 'rest');
      const ring = f.state.boss!.ring!;
      // Half the ring's radius from the middle, where the knight stands: many strides from his body.
      const from = at(ring, Math.atan2(b.pos.y - ring.y, b.pos.x - ring.x), ring.r / 2);
      b.pos = { ...from };
      b.prev = { ...from };
      own(f).gives = true;
      b.slowMult = share;
      tick(f);
      expect(own(f).phase).toBe('rest');
      expect(away(b.pos, from), `a share of ${share}`).toBeCloseTo(share * WALK_STRIDE, DIGITS);
      expect(away(from, ring) - away(b.pos, ring), `a share of ${share}: toward the middle`).toBeCloseTo(share * WALK_STRIDE, DIGITS);
    }
  });

  it('the Twin Charge with no run (card B4): at a solid of the wall\'s class, and at a gate in the wall\'s line, it rests and gives ground; at a prop it rests and walks on', () => {
    const where = fields('Breaker').find((w) => w.what === 'the stronger Breaker')!;
    for (const cls of ['wall', 'gate', 'medium'] as const) {
      const f = bossFixture({ level: where.level });
      const b = enter(f, where.fight);
      // The last tick of the rest before the Twin Charge is told (the loop's last place).
      const limit = f.ctx.ticks(f.data.number('level_length_s'));
      for (let i = 0; i < limit && !(own(f).phase === 'rest' && own(f).attack === 'quake' && own(f).until - f.state.clock.tick <= 1); i++) tick(f);
      expect(own(f).phase).toBe('rest');
      // A round solid of the test's own on the Ogre's body, in its line to the knight: the run has no length.
      // The frame reads the solid's class alone (leansOnWall): the shape is the same for both.
      const knight = f.state.rider.pos;
      const to = Math.atan2(knight.y - b.pos.y, knight.x - b.pos.x);
      const r = f.data.number('prop_medium_radius_L');
      f.state.field.solids = [{ id: 1, class: cls, shape: solidCircle(b.pos.x + Math.cos(to) * (b.radius + r), b.pos.y + Math.sin(to) * (b.radius + r), r) }];
      for (let i = 0; i < limit && own(f).attack === 'quake'; i++) tick(f);
      expect(own(f).phase, cls).toBe('rest');
      expect(own(f).attack, cls).toBe('');
      expect(own(f).gives === true, `${cls}: it gives ground`).toBe(cls !== 'medium');
    }
  });

  it('a gate reads as the wall it stands in: the knight at a gate of the Bridge\'s rail is ridden at, tick for tick, as where the gate\'s solid is of the wall\'s class', () => {
    // The gates of main's gate rev (src/sim/field/solids.ts: a wall is cut at each gate, the gate one solid of
    // class 'gate' in the wall's line). MEASURED before this hold (J 47's reading on the main with the gates):
    // the longest time between two attacks on the Bridge rose where the knight stood at a gate, the Ogre
    // that leaned on the gate giving no ground.
    const w = fields('Breaker').find((x) => x.bounds !== null && (x.bounds.x0 === null) !== (x.bounds.y0 === null))!;
    const f = fieldFixture(w);
    // The gates within a ring's width of the rail nearest the start.
    const gates = gatesNear(f.state, f.ctx, f.state.rider.pos, insideWalls(w.bounds, f.state.rider.pos) + RING);
    expect(gates.length).toBeGreaterThan(0);
    const asWall = (g: BossFixture): void => {
      g.state.field.solids = solidsOf(g.state).map((s) => (s.class === 'gate' ? { id: s.id, class: 'wall' as const, shape: s.shape } : s));
    };
    let rides = 0;
    for (const gate of gates) {
      for (const along of [-gate.width / 2, 0, gate.width / 2]) {
        for (const side of [-1, 1]) {
          // The knight's edge on the rail, at the gate: of the two sides of the line, the one inside the walls.
          const knight: Vec = gate.along === 'x' ? { x: gate.x + along, y: gate.y + side * BODY } : { x: gate.x + side * BODY, y: gate.y + along };
          if (insideWalls(w.bounds, knight) < BODY - EPS_L) continue;
          const ride = still(w, knight);
          const what = `${w.level}, the knight at (${knight.x}, ${knight.y}), at the gate ${gate.id}`;
          expect(ride, what).not.toBeNull();
          expect(ride, what).toEqual(still(w, knight, asWall));
          rides += 1;
        }
      }
    }
    expect(rides).toBeGreaterThan(0);
  });

  it('a prop that leaves the Charge no run: the Ogre rests in the Charge\'s place and gives no ground (it walks on round the prop, as built)', () => {
    const f = bossFixture();
    const b = enter(f, 1);
    const ring = f.state.boss!.ring!;
    // The knight across the ring from where the Ogre entered, a Medium prop on the Ogre's body in the line to him.
    const to = Math.atan2(ring.y - b.pos.y, ring.x - b.pos.x);
    const knight = at(ring, to, ring.r / 2);
    const r = f.data.number('prop_medium_radius_L');
    f.state.field.solids = [{ id: 1, class: 'medium', shape: solidCircle(b.pos.x + Math.cos(to) * (b.radius + r), b.pos.y + Math.sin(to) * (b.radius + r), r) }];
    rideTo(f, knight);
    rideTo(f, knight);
    untilPhase(f, 'rest');
    expect(own(f).attack).toBe('');
    expect('gives' in own(f)).toBe(false);
    // It walks: nearer him at the rest's end, round the prop.
    const before = away(b.pos, knight);
    for (let i = 0; own(f).phase === 'rest' && own(f).attack === ''; i++) tick(f);
    expect(away(b.pos, knight)).toBeLessThan(before);
  });
});

// ---------------------------------------------------------------------------------------------------------
// THE ROLES' PART (the roles' builder's lines, from agent/boss-2 8bc59882, in a block of their own so that
// its names and the frame's above do not meet; its own head follows).
//
// THE KNIGHT WHO STANDS STILL at a map's wall, for each role of land 1 (the manager's BUILD-55, point 4: "ON
// NO FIELD IS THERE A PLACE WHERE A KNIGHT WHO STANDS STILL IS NEVER ATTACKED"; ENEMIES-bosses.md l.144 stays
// whole; the lead's order: "the knight who stands still, on a lattice of 1 L over the Walled Courtyard's
// corners and walls and the Bridge's rails, for each role of land 1: the longest time with no tell, and no
// tell without its counted way out").
//
// Inside the real loop (src/sim/loop/) with every real module of the registry: the real frame calls the
// role, the ring locks and slides at a wall as the game locks it, the way-out check is the frame's own
// (src/sim/boss/index.ts, wayOut). Every fight of the Marksman, the Bombardier, the Skylord, the Warlord and
// the Runner that land 1 holds on a walled level is ridden, in the form the level holds it.
//
// What the measure's hand does, and nothing else:
//   - The knight starts as a first ride starts (the bed's firstRideStart) in that level with `firstRun`
//     false; the wave's clock is put one tick before the fight and the fights before it are marked done.
//   - He is put on a place of the lattice before the first tick, and sends no steering on any tick: he
//     stands, and is moved by the game alone. An overlay is answered so that the clock runs on.
//   - His health is filled before each tick, and the boss's before each tick of its fight: the measure is of
//     the boss's attacks over a time, and neither's fall may end it.
// What is read: the `attackBeat` events of the boss's own body whose beat is `tell`, and the frame's note of
// its latest way-out check (the fight's bag, `way`: a new one on the tick of a check that found a way, null
// where it found none). A tell of a mark that is no danger (class `none`: the Warlord's Call to Arms and
// its Rallying Roar's gust lay no hazard) asks no way out and is not asked for one here. The tells of the
// other bodies in the fight (the boss's helpers, and what the wave left) are counted and not judged: their
// way out is their own module's.
// THE LATTICE: places 1 L apart (the order's), the knight's circle against the wall at the first, DEPTH rows
// from each wall: at a Courtyard's four corners every pair of rows, and each wall's middle; at a Bridge's
// two rails each row. A WHOLE LOOP of a fight is its time as the same fight played it for a knight who
// stands at the map's middle: the ride's ticks over the loops the role counted.
// No number of the game is typed here.
{
  /** A test that rides the real loop: its own limit, in milliseconds (the lead's rule: at least 240,000). */
  const RIDE_MS = 480_000;
  /** The lattice's step, in L (the order: "a lattice of 1 L"), and its rows from a wall: the measure's own, no number of the game. */
  const LATTICE_L = 1;
  const DEPTH = 3;
  /** The seconds of fight a ride is measured over: the measure's own, no number of the game. */
  const RIDE_S = 60;
  const SEED = BED_SEEDS[0];
  /** The land whose roles are measured (the order: "each role of land 1"). */
  const LAND = 1;

  /** The roles of this file's builder, and the key of each one's bag in the fight. */
  const KEYS: Record<string, string> = { Marksman: MARKSMAN_KEY, Bombardier: BOMBARDIER_KEY, Skylord: SKYLORD_KEY, Warlord: WARLORD_KEY, Runner: RUNNER_KEY };

  interface Fight { level: LevelId; who: number; role: string; strong: boolean }

  /** Every fight of the five roles that the land holds on a walled level, in the data's order. */
  function fights(): Fight[] {
    const out: Fight[] = [];
    const land = levels.find((l) => l.number === LAND)!;
    for (const lv of land.levels) {
      if (!walledLevel(lv.level)) continue;
      lv.fights.forEach((x, who) => {
        if (x.role !== undefined && KEYS[x.role] !== undefined) out.push({ level: `LA${LAND}.${lv.level}` as LevelId, who, role: x.role, strong: x.strongerForm });
      });
    }
    return out;
  }

  /** The answer to an overlay, so that the clock runs on: nothing is picked, a chest is taken, he rises. */
  function answer(state: State): InputBody[] {
    const overlay = state.run.overlay;
    if (overlay === null || state.run.gateTick < overlay.inputFrom) return [];
    if (overlay.kind === 'revive') return [{ type: 'prompt', prompt: 'revive', rise: true }];
    if (overlay.kind === 'chest') return overlay.stage === 'choice' ? [{ type: 'prompt', prompt: 'chestChoice', choice: overlay.choices[0] ?? null }] : [{ type: 'prompt', prompt: 'chestCollect' }];
    if (overlay.banishAsk !== null) return [{ type: 'cancel' }];
    return [{ type: 'skip' }];
  }

  interface Ride {
    place: Vec;
    /** How the ride ended: the measure's seconds ran out, or the fight was over first. */
    end: 'the cap' | 'the fight was over' | 'no fight';
    /** The ticks of fight ridden, and the loops the role counted in them. */
    ticks: number;
    loops: number;
    /** The tells of the boss's own body, by its attack's name. */
    tells: Record<string, number>;
    /** The longest run of ticks with no tell of the boss's own: from the lock, between two tells, to the ride's end. */
    longest: number;
    /** The tells of a danger with no way out counted on their tick, each said. */
    noWay: string[];
    /** The tells of a danger, counted. */
    dangers: number;
    /** The tells of a danger of the other bodies in the fight (the boss's helpers and what the wave left), counted. */
    others: number;
    /** How far the game moved him from where he stood when the ring locked, at the most, in L. */
    moved: number;
    /** The map's walls as the field wrote them. */
    bounds: Bounds | null;
  }

  function ride(f: Fight, place: Vec): Ride {
    const row = data.level(f.level);
    const sim = createSim({ ...start, level: f.level, firstRun: false }, SEED, 'computer', buildModules());
    const state = sim.state;
    state.fightsDone = row.fights.map((_, i) => i).filter((i) => i < f.who);
    state.clock.wave = ticksOf(row.fights[f.who]!.atS) - 1;
    state.rider.pos = { ...place };
    state.rider.prev = { ...place };
    const cap = ticksOf(RIDE_S);
    const out: Ride = { place, end: 'no fight', ticks: 0, loops: 0, tells: {}, longest: 0, noWay: [], dangers: 0, others: 0, moved: 0, bounds: null };
    let from = -1;
    let last = -1;
    let stood: Vec | null = null;
    // The steps of the gate (an overlay's pause is a step and no tick): many times the ride's ticks at the most.
    for (let steps = 0; steps < (cap + ticksOf(row.fights[f.who]!.atS)) * (LATTICE_L + LATTICE_L); steps += 1) {
      state.rider.hp = state.rider.maxHp;
      const before = state.boss;
      const wayBefore = before === null ? undefined : (before.own as { way?: unknown }).way;
      if (before !== null && before.fight === f.who && before.stage === 'fight') {
        const body = state.enemies.find((e) => e.id === before.enemyId && !e.gone);
        if (body) body.hp = body.maxHp;
      }
      const events = sim.step(answer(state)).events;
      if (state.run.end !== null) throw new Error(`the run ended (${state.run.end.route}) at (${place.x}, ${place.y})`);
      const fight = state.boss;
      if (fight === null || fight.fight !== f.who) {
        if (from < 0) continue;
        out.end = 'the fight was over';
        break;
      }
      if (fight.stage !== 'fight') continue;
      const tick = state.clock.tick;
      if (from < 0) {
        from = tick;
        last = tick;
        stood = { ...state.rider.pos };
        out.bounds = state.field.bounds ?? null;
      }
      const way = (fight.own as { way?: unknown }).way;
      for (const e of events) {
        if (e.type !== 'attackBeat' || e.beat !== 'tell') continue;
        if (e.id !== fight.enemyId) {
          if (e.class !== 'none') out.others += 1;
          continue;
        }
        out.tells[e.attack] = (out.tells[e.attack] ?? 0) + 1;
        out.longest = Math.max(out.longest, tick - last);
        last = tick;
        if (e.class === 'none') continue;
        out.dangers += 1;
        // A way out counted on this tick: the frame wrote a new note, and it holds a way.
        if (way === null || way === undefined || way === wayBefore) out.noWay.push(`${e.attack} at ${((tick - from) / ticksOf(LATTICE_L)).toFixed(2)} s, knight at (${place.x.toFixed(2)}, ${place.y.toFixed(2)}): ${way === null || way === undefined ? 'no way out was found' : 'no check was made on its tick'}`);
      }
      out.loops = (fight.own[KEYS[f.role]!] as { loop: number }).loop;
      out.moved = Math.max(out.moved, Math.hypot(state.rider.pos.x - stood!.x, state.rider.pos.y - stood!.y));
      out.ticks = tick - from;
      if (out.ticks >= cap) {
        out.end = 'the cap';
        break;
      }
    }
    if (from >= 0) out.longest = Math.max(out.longest, state.clock.tick - last);
    // He sent no steering: the last steer the rider's state holds is none.
    expect(state.rider.steer).toEqual({ x: 0, y: 0 });
    return out;
  }

  /** THE LATTICE of a map: the knight's places at its walls. */
  function lattice(b: Bounds): Vec[] {
    const r = data.number('rider_body_radius_L');
    const rows = (lo: number | null, hi: number | null): number[] => {
      const out: number[] = [];
      for (let k = 0; k < DEPTH; k += 1) {
        if (lo !== null) out.push(lo + r + k * LATTICE_L);
        if (hi !== null) out.push(hi - r - k * LATTICE_L);
      }
      return out;
    };
    const mid = (lo: number | null, hi: number | null) => (lo === null || hi === null ? 0 : (lo + hi) / 2);
    const xs = rows(b.x0, b.x1);
    const ys = rows(b.y0, b.y1);
    const places: Vec[] = [];
    // The corners: every pair of rows of two walls that meet.
    for (const x of xs) for (const y of ys) places.push({ x, y });
    // Each wall's middle (a Bridge's rail: the place of the level's start along it), row by row.
    for (const x of xs) places.push({ x, y: mid(b.y0, b.y1) });
    for (const y of ys) places.push({ x: mid(b.x0, b.x1), y });
    return places;
  }

  const seconds = (ticks: number) => (ticks / ticksOf(LATTICE_L)).toFixed(2);
  const named = (r: Ride) => Object.entries(r.tells).map(([k, v]) => `${k} ${v}`).join(', ') || 'none';

  describe('the knight who stands still at a map\'s wall, each role of land 1 on its walled levels (BUILD-55, point 4; ENEMIES-bosses.md l.144): no tell of a danger without its counted way out; no whole loop with no tell', () => {
    const all = fights();

    it('the land holds each of the five roles on a walled level, the Courtyard and the Bridge both', () => {
      expect([...new Set(all.map((f) => f.role))].sort()).toEqual(Object.keys(KEYS).sort());
      expect(all.length).toBeGreaterThan(Object.keys(KEYS).length);
    });

    for (const f of all) {
      const name = `${f.level}, fight ${f.who}: the ${f.role}${f.strong ? ', stronger form' : ''}`;
      it(name, () => {
        const middle = ride(f, { x: 0, y: 0 });
        expect(middle.end).not.toBe('no fight');
        expect(middle.bounds, 'a walled level has walls').not.toBeNull();
        const places = lattice(middle.bounds!);
        expect(places.length).toBeGreaterThan(DEPTH);
        const rides = places.map((p) => ride(f, p));
        const worst = rides.reduce((a, b) => (b.longest > a.longest ? b : a), rides[0]!);
        const noWay = [...middle.noWay, ...rides.flatMap((r) => r.noWay)];
        const dangers = middle.dangers + rides.reduce((a, r) => a + r.dangers, 0);
        const others = middle.others + rides.reduce((a, r) => a + r.others, 0);
        const moved = Math.max(...rides.map((r) => r.moved));
        console.log(`${name}: ${places.length} places of the lattice, ${seconds(middle.ticks)} s of fight each. At the middle: ${middle.loops} loops, tells ${named(middle)}, the longest time with no tell ${seconds(middle.longest)} s. `
          + `On the lattice: the longest time with no tell ${seconds(worst.longest)} s at (${worst.place.x.toFixed(2)}, ${worst.place.y.toFixed(2)}) (${worst.loops} loops, tells ${named(worst)}); ${dangers} tells of a danger of its own, ${noWay.length} without a counted way out; ${others} tells of a danger of the other bodies in the fight; the game moved him ${moved.toFixed(2)} L at the most.`);
        for (const r of rides) expect(r.end, `at (${r.place.x}, ${r.place.y})`).toBe(middle.end);
        // No tell of a danger without its counted way out.
        expect(noWay, noWay.slice(0, 5).join('\n')).toEqual([]);
        if (f.role === 'Runner') return;
        // He is attacked: by a danger of the boss's own, or of the bodies its cards call (the plain Warlord's guards).
        for (const r of [middle, ...rides]) expect(r.dangers + r.others, `at (${r.place.x}, ${r.place.y}): no tell of a danger in the whole ride`).toBeGreaterThan(0);
        if (f.role !== 'Warlord' || f.strong) expect(dangers).toBeGreaterThan(0);
        // No whole loop with no tell: a whole loop as the same fight played it at the map's middle.
        expect(middle.loops).toBeGreaterThan(0);
        const loop = middle.ticks / middle.loops;
        for (const r of [middle, ...rides]) expect(r.longest, `at (${r.place.x}, ${r.place.y}): ${seconds(r.longest)} s with no tell, a whole loop is ${seconds(loop)} s`).toBeLessThan(loop);
      }, RIDE_MS);
    }

    // The Runner flees, and plays the card of its loop's place when that card's When holds (ENEMIES-bosses.md
    // l.550; runner.ts): a knight who stands still far from it is told nothing in the whole fight, on the open
    // ground as at a wall, and the Runner leaves with its time (l.542).
    // RULED by the lead, Dec 4, 2026, 12:57 PM MT: no bound. "BUILD-55 point 3 forbids a place to win from
    // without playing; a knight who stands still against a Runner wins nothing: the Runner flees by its
    // cards' When and its fight ends by its leaving." The todo stays, by the same mail, with this reason.
    it.todo('the Runner and a knight who stands still: no bound on its time with no tell (ruled: he wins nothing by standing, the Runner leaves)');

    // The plain Warlord tells a knight who stands still its Call to Arms and its Rallying Roar, which lay no
    // danger (warlord.ts: W1's entry marks and W2's gust are no hazard), and never its Scimitar Reave: the
    // card's When wants him within its reach (ENEMIES-bosses.md l.507 to l.515) and the Warlord keeps its own
    // length from him in its rests. The dangers he is told are its guards'. So on the open ground as at a
    // wall. The stronger form lays its Muster Line on him.
    // RULED by the lead, Dec 4, 2026, 12:57 PM MT: "the kit as the plan writes it, while its guards lay the
    // danger". So no danger of its own body is asked of it above, and its guards' are (every place).
  });
}
