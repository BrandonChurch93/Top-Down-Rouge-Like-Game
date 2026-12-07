// THE MEASURE BEFORE THE CURE, HELD (the lead's ruling of Dec 6, 2026, 9:58 AM MT, bound (1): "can a foe's body
// stand past a map wall's inner face at any step (a gate's mouth, an entry, the escaping Plunderer's 2.0
// lengths)? If yes, a shot is NOT ended where a foe can stand past the face"). The weapons end a shot where its
// MIDDLE comes to the face (frame.ts, wallStop) and open no place: that stands on this, that no body's MIDDLE
// is past a face while the body is on the field. A shot is a circle or a capsule about its middle and a body
// is hurt where the shot's shape meets its own, so a body whose middle is inside or on the face is met by a
// shot whose middle is inside or on the face.
//
// THE CASE, in the real loop (made_loop.ts: every real module but the director): the knight rides from the
// level's start straight into a wall and is held by it (where the start's line meets a gate, in that gate's
// mouth); every body of the land's roster that names the level it is first met on, the Plunderer among them,
// is put along the wall beside him, its rim on the face, where a body may stand; they do what their own
// behaviour does until none of them is on the field. At every tick the middle of each body still on the
// field is inside the face or on it; the one body that leaves past a face is the Plunderer, by a gate, and
// it is off the field (gone) on the tick its middle is past. This is the weapons' own reading of the field's
// and the enemies' rule (Contract 3 S3; tests/sim/enemies/gate.test.ts holds the gate's own cases); it rides
// no stored ride and no director. No number of the game is typed; the view is 1 BY NAME (made_loop.ts);
// every loop has the level's length for its bound.
import { describe, expect, it, vi } from 'vitest';
import { rosters } from '../../../src/data/index';
import type { Enemy } from '../../../src/sim/contract/index';
import { bodyId } from '../../../src/sim/enemies/index';
import { data } from '../integration/bed';
import { LOOP_MS, levelTicks, made, ofLand, put, step } from './made_loop';
import { GATE, past, spanOf, steer, walledLevels, walls } from './wall_bed';

vi.setConfig({ testTimeout: LOOP_MS });

describe.each(walledLevels())('a foe at a map\'s wall on the $shape ($level)', (w) => {
  const first = made(w.level, null);
  const sides = walls(first.sim.state.field.bounds!);

  it.each(sides)('the wall of the $name: no body of the land\'s roster has its middle past the face at any tick it is on the field, the knight held against the wall', (side) => {
    const m = made(w.level, null);
    const { state } = m.sim;
    const b = state.field.bounds!;
    const face = side.face(b)!;
    const most = levelTicks(w.level);
    let turns = 0;
    // He rides into the wall until it holds him.
    step(m, steer(side.way.x, side.way.y));
    for (let stood = 0; stood < 1; turns++) {
      expect(turns).toBeLessThan(most);
      const was = { ...state.rider.pos };
      step(m);
      stood = state.rider.pos.x === was.x && state.rider.pos.y === was.y ? stood + 1 : 0;
    }
    const at = { ...state.rider.pos };
    const land = rosters.find((l) => l.number === state.meta.level.land)!;
    const code = `LA${land.number}`;
    const rows = land.bodies.filter((r) => r.fields['First met']?.level !== undefined);
    expect(rows.length).toBeGreaterThan(0);
    const foes: Enemy[] = rows.map((row, i) => {
      // Along the wall, a gate's width apart, on both hands of the knight in turn.
      const along = (Math.floor(i / 2) + 1) * GATE * (i % 2 === 0 ? 1 : -1);
      const e = put(m, bodyId(data, code, row.name), at);
      const r = e.radius;
      e.pos = side.way.x !== 0 ? { x: face - side.way.x * r, y: at.y + along } : { x: at.x + along, y: face - side.way.y * r };
      e.prev = { ...e.pos };
      return e;
    });
    let far = -Infinity;
    let ticks = 0;
    let atWall = false;
    const left: string[] = [];
    const seen = new Set<number>();
    // Until none of them is on the field (the level takes its bodies off before its end); the bound is the level's length.
    for (let t = 0; t < most && state.run.end === null && seen.size < foes.length; t++) {
      step(m);
      let stands = false;
      let live = 0;
      foes.forEach((e, i) => {
        const d = past(b, e.pos);
        if (e.gone) {
          // A body that is off the field past a face went out by a gate: no shot is owed a body that is gone.
          if (!seen.has(e.id) && d > 0) left.push(rows[i]!.fields['Behaviour']!.raw);
          seen.add(e.id);
          return;
        }
        live += 1;
        far = Math.max(far, d);
        if (d + e.radius + GATE > 0) stands = true;
      });
      if (live > 0) {
        ticks += 1;
        atWall = stands;
      }
    }
    // THE MEASURE: at no tick is the middle of a body on the field past the face.
    expect(far).toBeLessThanOrEqual(0);
    // The case is no empty one. It was ridden for longer than the knight's shots and snares of these tests
    // live (wall_bed.ts, spanOf); on the last tick a body was on the field one stood at the wall, its rim
    // within a gate's width of the face; and the escape was ridden: the one body that left the field past a
    // face is the Plunderer, by a gate (ENEMIES-behaviours.md l.488).
    expect(ticks).toBeGreaterThan(spanOf((s) => m.sim.ctx.ticks(s)));
    expect(atWall).toBe(true);
    expect(left).toEqual(['Plunderer']);
  });
  it.each(sides)('CONTROL, the wall of the $name: a Swarmer the test\'s hand sets a gate\'s width past the face is read as past it, and the loop\'s next step has its middle inside the face or on it', (side) => {
    const m = made(w.level, null);
    const { state } = m.sim;
    const b = state.field.bounds!;
    const face = side.face(b)!;
    const at = state.rider.pos;
    const e = put(m, ofLand(state.meta.level.land, 'Swarmer').body, at);
    e.pos = side.way.x !== 0 ? { x: face + side.way.x * GATE, y: at.y + GATE } : { x: at.x + GATE, y: face + side.way.y * GATE };
    e.prev = { ...e.pos };
    expect(past(b, e.pos)).toBeCloseTo(GATE);
    step(m);
    expect(e.gone).toBe(false);
    expect(past(b, e.pos)).toBeLessThanOrEqual(0);
  });
});
