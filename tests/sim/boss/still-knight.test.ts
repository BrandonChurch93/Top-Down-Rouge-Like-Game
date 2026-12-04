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
 */
import { describe, expect, it, vi } from 'vitest';
import { solidCircle, solidGap, solidsOf } from '../../../src/sim/contract/index';
import type { Vec } from '../../../src/sim/contract/index';
import { gatesNear } from '../../../src/sim/field/solids';
import { at, bossBody, bossFixture, enter, own, rideTo, tick, tickWithHits, untilPhase, warn } from './helpers';
import type { BossFixture } from './helpers';
import { BODY, DIGITS, EPS_L, HALF, LAND, LOOPS, NEAR_L, RING, STRIDES, WALK_STRIDE, away, fieldFixture, fields, insideWalls, lattice, measure, say, sight, still } from './still-knight-measure';

/**
 * This file's own limit for a test, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT: a test's
 * limit is a named number of its own, and none stands on vitest's own). The tests play the boss's fixture
 * from many places, not the real loop. No number of the game.
 */
const LATTICE_TEST_MS = 240_000;
vi.setConfig({ testTimeout: LATTICE_TEST_MS });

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
    it(`${w.what} of ${w.level} (${w.shape}): from every place of the lattice an attack is told in every loop, each tell with its way out`, () => {
      const t = measure(w, lattice(w.bounds));
      console.log(say(w, t));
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
    it(`${w.what} of ${w.level} fight ${w.fight} (${w.shape}): from every place of the lattice an attack is told in every loop, each tell with its way out`, () => {
      const t = measure(w, lattice(w.bounds));
      console.log(say(w, t));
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
