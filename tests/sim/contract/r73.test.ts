// R73 (boss-cards/LA8-dawnreach-terrace.md l.170, l.171; addendum 014, rule 8; the lead's order of Dec 3,
// 2026, 12:10 PM MT): a called guard's post on Enemy (types.ts, EnemyPost; post.ts). No number of the game
// is typed: the places are the state's, the faces the contract's own list.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { COMPASS_FACES, hashState, isCompassFace, makeFixture, postStrays } from '../../../src/sim/contract/index';
import type { Enemy, EnemyPost, Fixture, State, Vec } from '../../../src/sim/contract/index';
import { readLimit } from '../integration/limits';

readLimit();

/** The distance the card keeps between a post and the knight: the size of a step here. */
const CLEAR = settingNumber('hierarch.post_clear_L');

function guard(f: Fixture): Enemy {
  return f.modules.enemies.spawn(f.state, f.ctx, { body: 'none', form: 'helper', pos: f.state.rider.pos, hpMult: CLEAR / CLEAR, hp: null, slot: -1 });
}

/** A whole post beside the rider, looking the way given. */
function postOf(state: State, face: Vec = COMPASS_FACES[0]!, clear = true): EnemyPost {
  return { x: state.rider.pos.x + CLEAR, y: state.rider.pos.y, face: { x: face.x, y: face.y }, clear };
}

describe('R73: the four compass values of a post\'s face', () => {
  it('four of them, no two alike, each a unit along one axis with no minus zero in it, each with its opposite', () => {
    expect(new Set(COMPASS_FACES.map((c) => `${c.x},${c.y}`)).size).toBe(COMPASS_FACES.length);
    expect(COMPASS_FACES.length).toBe(['x', '-x', 'y', '-y'].length);
    for (const c of COMPASS_FACES) {
      expect(c.x * c.x + c.y * c.y).toBe(Math.abs(c.x) + Math.abs(c.y));
      expect(Math.abs(c.x) + Math.abs(c.y)).toBe(Number(true));
      expect([Object.is(c.x, -0), Object.is(c.y, -0)]).toEqual([false, false]);
      expect(COMPASS_FACES.some((o) => o.x + c.x === Number(false) && o.y + c.y === Number(false))).toBe(true);
    }
  });

  it('isCompassFace: the four and their copies; not a minus zero, a near value, a slant, a longer one or no way at all', () => {
    for (const c of COMPASS_FACES) {
      expect(isCompassFace(c)).toBe(true);
      expect(isCompassFace({ x: c.x, y: c.y })).toBe(true);
      // The same way with the sign of its zero turned: what a product by -1 leaves.
      expect(isCompassFace({ x: c.x === Number(false) ? -c.x : c.x, y: c.y === Number(false) ? -c.y : c.y })).toBe(false);
      expect(isCompassFace({ x: c.x * (Number(true) - Number.EPSILON), y: c.y * (Number(true) - Number.EPSILON) })).toBe(false);
      expect(isCompassFace({ x: c.x + c.x, y: c.y + c.y })).toBe(false);
      expect(isCompassFace({ x: c.x - c.x, y: c.y - c.y })).toBe(false);
    }
    const [a, b] = COMPASS_FACES as [Vec, Vec];
    expect(isCompassFace({ x: a.x + b.x, y: a.y + b.y })).toBe(false);
    expect(isCompassFace({ x: Number.NaN, y: Number.NaN })).toBe(false);
  });
});

describe('R73: what a post breaks of its form (postStrays)', () => {
  it('a whole post breaks nothing, clear or not, in every face', () => {
    const { state } = makeFixture();
    for (const face of COMPASS_FACES) for (const clear of [true, false]) expect(postStrays(postOf(state, face, clear))).toEqual([]);
  });

  it('each break alone gives its word; the three together, in the order place, face, clear', () => {
    const { state } = makeFixture();
    const whole = postOf(state);
    expect(postStrays({ ...whole, x: Number.NaN })).toEqual(['place']);
    expect(postStrays({ ...whole, y: Number.POSITIVE_INFINITY })).toEqual(['place']);
    expect(postStrays({ ...whole, x: undefined } as unknown as EnemyPost)).toEqual(['place']);
    expect(postStrays({ ...whole, face: { x: -whole.face.y, y: whole.face.y } })).toEqual(['face']);
    expect(postStrays({ ...whole, face: { x: whole.face.x + whole.face.x, y: whole.face.y } })).toEqual(['face']);
    expect(postStrays({ ...whole, face: undefined } as unknown as EnemyPost)).toEqual(['face']);
    expect(postStrays({ ...whole, face: null } as unknown as EnemyPost)).toEqual(['face']);
    expect(postStrays({ ...whole, clear: undefined } as unknown as EnemyPost)).toEqual(['clear']);
    expect(postStrays({ ...whole, clear: Number(true) } as unknown as EnemyPost)).toEqual(['clear']);
    expect(postStrays({} as EnemyPost)).toEqual(['place', 'face', 'clear']);
  });
});

describe('R73: the post on a body', () => {
  it('absent on a spawned body; written, it is a part of the state: the hash moves with it, with its clear, and comes back when it is taken off', () => {
    const f = makeFixture();
    const e = guard(f);
    expect('post' in e).toBe(false);
    const bare = hashState(f.state);
    e.post = postOf(f.state);
    const posted = hashState(f.state);
    expect(posted).not.toBe(bare);
    e.post.clear = !e.post.clear;
    expect([bare, posted]).not.toContain(hashState(f.state));
    e.post.clear = !e.post.clear;
    expect(hashState(f.state)).toBe(posted);
    delete e.post;
    expect(hashState(f.state)).toBe(bare);
  });

  it('a post goes through a save whole: the same post, the same hash, in every face', () => {
    for (const face of COMPASS_FACES) {
      const f = makeFixture();
      const e = guard(f);
      e.post = postOf(f.state, face, false);
      const back = JSON.parse(JSON.stringify(e)) as Enemy;
      expect(back.post).toEqual(e.post);
      expect(postStrays(back.post!)).toEqual([]);
      const before = hashState(f.state);
      f.state.enemies[f.state.enemies.indexOf(e)] = back;
      expect(hashState(f.state)).toBe(before);
    }
  });
});
