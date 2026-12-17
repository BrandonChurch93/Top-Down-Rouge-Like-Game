// The guards of the Hierarch's square (game-plan/boss-cards/LA8-dawnreach-terrace.md l.170 to l.173;
// kit/addenda/014-the-hierarchs-standard.md), in the real module: a body with a post walks to it at its own
// gait and not at the rider, waits while the post is not clear, starts no tell off its post, stands on it
// facing outward, strikes outward alone, ends a card under way where it was locked, and chases as any other
// once the post is gone. The post is written here as the boss's file writes it (src/sim/enemies/post.ts).
import { describe, expect, it } from 'vitest';
import type { Enemy, Vec } from '../../../src/sim/contract/index';
import { bodyDef, bodyId, gaitSpeed } from '../../../src/sim/enemies/bodies';
import { onPost, outward, postOf } from '../../../src/sim/enemies/post';
import type { Post } from '../../../src/sim/enemies/post';
import { num } from '../../../src/sim/enemies/reads';
import { hazardsOf, makeBed, wayOf } from './driver';
import type { Bed } from './driver';

const EAST: Vec = { x: 1, y: 0 };
const WEST: Vec = { x: -1, y: 0 };
const NORTH: Vec = { x: 0, y: -1 };
const SOUTH: Vec = { x: 0, y: 1 };

const give = (e: Enemy, post: Post): void => void ((e as Enemy & { post?: Post }).post = post);
const take = (e: Enemy): void => void delete (e as Enemy & { post?: Post }).post;
const dist = (a: Vec, b: Vec): number => Math.sqrt((a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y));
const told = (bed: Bed, e: Enemy): boolean => e.act?.state === 'tell' || hazardsOf(bed, e).length > 0;

/** A guard as the Warlord calls it: a helper of the land's own regulars (src/sim/boss/warlord.ts, GUARDS). */
function guard(bed: Bed, name: string, pos: Vec): Enemy {
  return bed.put(bodyId(bed.data, 'LA8', nameOf(bed, name)), 'helper', pos);
}

/** The LA8 body of a behaviour, by the roster's word. */
function nameOf(bed: Bed, role: string): string {
  const land = bed.data.tables.rosters.find((l) => l.code === 'LA8');
  const row = land?.bodies.find((b) => b.fields['Behaviour']?.raw === role && bodyDef(bed.data, bodyId(bed.data, 'LA8', b.name), 'helper').cards.length > 0);
  if (!row) throw new Error(`The roster holds no LA8 body of the behaviour ${role}`);
  return row.name;
}

/** The time of the arrival grace and one whole card of the body, in ticks: long enough for any card to begin and end. */
function whole(bed: Bed, e: Enemy): number {
  const card = bodyDef(bed.data, e.body, e.form).cards[0];
  const s = card ? card.tellS + card.strikeS + card.recoveryS + card.cooldownS : num('Shell Snap, Splitter', 'tell_s') + num('Shell Snap, Splitter', 'strike_s') + num('Shell Snap, Splitter', 'recovery_s');
  return bed.ctx.ticks(bed.data.number('arrival_grace_s') + s) + 1;
}

/** A tick's stride of the body at its own gait. */
function stride(bed: Bed, e: Enemy): number {
  return gaitSpeed(bed.data, bodyDef(bed.data, e.body, e.form).gait) / bed.data.stepHz;
}

/** A guard of a behaviour set down west of the rider where its card's "When" holds (the middle of its range): the rider is east of it. */
function inRange(bed: Bed, role: string): Enemy {
  const rider = bed.state.rider.pos;
  const card = bodyDef(bed.data, bodyId(bed.data, 'LA8', nameOf(bed, role)), 'helper').cards[0]!;
  return guard(bed, role, { x: rider.x - (card.minL + card.rangeL) / 2, y: rider.y });
}

const swarmer = (bed: Bed): Enemy => inRange(bed, 'Swarmer');

describe('a guard\'s post (LA8 card l.170 to l.173; addendum 014)', () => {
  it('the read: a post is on the body by its name; outward is a bearing with a part along the face', () => {
    const bed = makeBed();
    const e = swarmer(bed);
    expect(postOf(e)).toBeUndefined();
    const post = { x: e.pos.x, y: e.pos.y, face: EAST, clear: true };
    give(e, post);
    expect(postOf(e)).toBe(post);
    expect(onPost(e, post)).toBe(true);
    expect(onPost(e, { ...post, x: post.x + stride(bed, e) })).toBe(false);
    expect([outward(post, 1, 0), outward(post, 1, 1), outward(post, 0, 1), outward(post, -1, 1), outward(post, -1, 0)]).toEqual([true, true, false, false, false]);
  });

  it('with no post it begins its Hook from where it stands (the control of the tests below)', () => {
    const bed = makeBed();
    const e = swarmer(bed);
    let at = -1;
    bed.step(whole(bed, e), () => { if (at < 0 && told(bed, e)) at = bed.state.clock.tick; });
    expect(at).toBeGreaterThan(0);
  });

  it('walks to its post at its own gait and not at the rider, and starts no tell while it walks (l.170)', () => {
    // The control: the same body with no post, the rider in its range: the tick its tell begins.
    const free = makeBed();
    const f = swarmer(free);
    let first = -1;
    free.step(whole(free, f), () => { if (first < 0 && told(free, f)) first = free.state.clock.tick; });
    expect(first).toBeGreaterThan(0);

    const bed = makeBed();
    const e = swarmer(bed);
    const from = { ...e.pos };
    // A post one side of the square to the north of it: a walk longer than the control's wait for its tell.
    const post: Post = { x: from.x, y: from.y - bed.data.number('hierarch.square_L'), face: EAST, clear: true };
    give(e, post);
    const step = stride(bed, e);
    const ticks = Math.ceil(dist(from, post) / step);
    expect(bed.state.clock.tick + ticks).toBeGreaterThan(first);
    let left = dist(e.pos, post);
    // The knight rides beside the walk, due east of the guard as he began: in the reach of its Hook on every tick
    // of it, past the arrival grace (row O4452). `could` counts the ticks of the walk on which a tell could begin
    // were a walking guard let: the grace over, the knight in the card's range, the bearing outward of the post.
    const home = { ...bed.state.rider.pos };
    const card = bodyDef(bed.data, e.body, e.form).cards[0]!;
    const grace = bed.ctx.ticks(bed.data.number('arrival_grace_s'));
    let could = 0;
    for (let i = 0; i < ticks; i++) {
      const knight = bed.state.rider.pos;
      const far = dist(e.pos, knight);
      const graceOver = e.onScreenTick >= 0 && bed.state.clock.tick + 1 >= e.onScreenTick + grace;
      if (graceOver && far >= card.minL && far <= card.rangeL && outward(post, knight.x - e.pos.x, knight.y - e.pos.y)) could += 1;
      bed.step();
      const now = dist(e.pos, post);
      bed.state.rider.pos = { x: home.x, y: e.pos.y };
      // No tell while it walks (l.170), read first: a tell would hold the stride the next lines read.
      expect(told(bed, e)).toBe(false);
      // Straight at the post, a stride a tick; the last step sets it on the point.
      expect(left - now).toBeCloseTo(Math.min(step, left));
      expect(e.pos.x).toBe(from.x);
      // Walking, it faces the way it walks; set on its post, outward at once.
      expect(e.facing).toEqual(now > 0 ? NORTH : EAST);
      left = now;
    }
    // The premise of the line that reads the tell: a tick of the walk could bear one. With none, it says so and fails.
    expect(could, 'no tick of the walk could bear a tell: the line that reads no tell has no teeth').toBeGreaterThan(0);
    bed.state.rider.pos = home;
    expect(e.pos).toEqual({ x: post.x, y: post.y });
    expect(onPost(e, post)).toBe(true);
    // On its post it stands, facing outward (l.171).
    bed.step();
    expect(e.pos).toEqual({ x: post.x, y: post.y });
    expect(e.vel).toEqual({ x: 0, y: 0 });
    expect(e.facing).toEqual(EAST);
  });

  it('waits where it is while its post is not clear, and starts no tell there; walks when it is (l.170)', () => {
    const bed = makeBed();
    const e = swarmer(bed);
    const from = { ...e.pos };
    const post: Post = { x: from.x, y: from.y - bed.data.number('hierarch.square_L'), face: EAST, clear: false };
    give(e, post);
    bed.step(whole(bed, e), () => {
      expect(e.pos).toEqual(from);
      expect(e.vel).toEqual({ x: 0, y: 0 });
      expect(told(bed, e)).toBe(false);
    });
    post.clear = true;
    bed.step();
    expect(dist(from, e.pos)).toBeCloseTo(stride(bed, e));
    expect(dist(e.pos, post)).toBeLessThan(dist(from, post));
  });

  it('on its post it strikes outward: the Hook begins, locked with a part along the face (l.171)', () => {
    const bed = makeBed();
    const e = swarmer(bed);
    const post: Post = { x: e.pos.x, y: e.pos.y, face: EAST, clear: false };
    give(e, post);
    let dir: Vec | null = null;
    bed.step(whole(bed, e), () => {
      if (!dir && e.act?.state === 'tell') dir = { ...e.act.dir };
      expect(e.pos).toEqual({ x: post.x, y: post.y });
    });
    expect(dir).not.toBeNull();
    expect(outward(post, dir!.x, dir!.y)).toBe(true);
  });

  for (const [word, face] of [['inward', WEST], ['along its side, to the north', NORTH], ['along its side, to the south', SOUTH]] as const) {
    it(`on its post it never strikes ${word}, never turns from its face and never leaves (l.171, l.173)`, () => {
      const bed = makeBed();
      const e = swarmer(bed);
      const post: Post = { x: e.pos.x, y: e.pos.y, face, clear: true };
      give(e, post);
      bed.step(whole(bed, e) * 2, () => {
        expect(told(bed, e)).toBe(false);
        expect(e.pos).toEqual({ x: post.x, y: post.y });
        expect(e.facing).toEqual(face);
      });
    });
  }

  it('a tell under way when its post moves ends where it was locked, facing as it was; the guard moves after (l.170)', () => {
    const bed = makeBed();
    const e = swarmer(bed);
    const first: Post = { x: e.pos.x, y: e.pos.y, face: EAST, clear: true };
    give(e, first);
    const limit = whole(bed, e);
    for (let i = 0; i < limit && e.act?.state !== 'tell'; i++) bed.step();
    expect(e.act?.state).toBe('tell');
    const locked = { ...e.act!.dir };
    // The square re-forms: the post is another side's, a quarter turn on.
    const second: Post = { x: first.x, y: first.y - bed.data.number('hierarch.square_L'), face: NORTH, clear: true };
    give(e, second);
    const stages = new Set<string>();
    for (let i = 0; i < limit; i++) {
      bed.step();
      const stage: string = e.act?.state ?? 'move';
      if (stage === 'move') break;
      stages.add(stage);
      expect(e.pos).toEqual({ x: first.x, y: first.y });
      expect(e.act!.dir).toEqual(locked);
    }
    expect([...stages].sort()).toEqual(['recover', 'strike', 'tell']);
    // After its card: to the new post, and on it.
    bed.step(Math.ceil(dist(first, second) / stride(bed, e)) + 1);
    expect(e.pos).toEqual({ x: second.x, y: second.y });
    expect(e.facing).toEqual(NORTH);
  });

  it('the square broken: with its post gone the guard leaves it for its normal chase (l.171)', () => {
    const bed = makeBed();
    const rider = bed.state.rider.pos;
    const far = bed.data.number('hierarch.square_L');
    const e = guard(bed, 'Swarmer', { x: rider.x - far, y: rider.y });
    const post: Post = { x: e.pos.x, y: e.pos.y, face: WEST, clear: true };
    give(e, post);
    bed.step(whole(bed, e));
    expect(e.pos).toEqual({ x: post.x, y: post.y });
    take(e);
    const was = dist(e.pos, rider);
    bed.step();
    expect(was - dist(e.pos, rider)).toBeCloseTo(stride(bed, e));
    let hit = false;
    bed.step(Math.ceil(far / stride(bed, e)) + whole(bed, e), () => { hit = hit || told(bed, e); });
    expect(hit).toBe(true);
  });

  it('the crowd does not move a guard off its post: a body set down on it gives way', () => {
    const bed = makeBed();
    const e = swarmer(bed);
    const post: Post = { x: e.pos.x, y: e.pos.y, face: WEST, clear: true };
    give(e, post);
    const other = guard(bed, 'Swarmer', { x: post.x, y: post.y + e.radius });
    const was = { ...other.pos };
    bed.step(bed.ctx.ticks(bed.data.number('arrival_grace_s')), () => expect(e.pos).toEqual({ x: post.x, y: post.y }));
    expect(other.pos).not.toEqual(was);
  });

  it('a Pack Flanker on its post: its Cut-in goes outward and carries it off; it walks back and stands on the post again', () => {
    const bed = makeBed();
    const e = inRange(bed, 'Pack Flanker');
    // Its assigned half of the rider's line (l.129; the line of a rider who stands is the way forward, rider.dir,
    // addendum 036, rule 6): a little to that side of the line, the rider still east of it.
    const way = wayOf(bed.state);
    const aside = (e.ai['side'] as number) * e.radius;
    e.pos = { x: e.pos.x - way.y * aside, y: e.pos.y + way.x * aside };
    e.prev = { ...e.pos };
    const post: Post = { x: e.pos.x, y: e.pos.y, face: EAST, clear: true };
    give(e, post);
    const limit = whole(bed, e);
    let dir: Vec | null = null;
    let off = 0;
    for (let i = 0; i < limit; i++) {
      bed.step();
      if (!dir && e.act?.state === 'tell') dir = { ...e.act.dir };
      off = Math.max(off, dist(e.pos, post));
      if (dir && e.act === undefined) break;
    }
    expect(dir).not.toBeNull();
    expect(outward(post, dir!.x, dir!.y)).toBe(true);
    expect(off).toBeGreaterThan(stride(bed, e));
    const back = Math.ceil(off / stride(bed, e)) + 1;
    let walked = 0;
    for (let i = 0; i < back && !onPost(e, post); i++) {
      expect(told(bed, e)).toBe(false);
      bed.step();
      walked += 1;
    }
    expect(walked).toBeGreaterThan(0);
    expect(e.pos).toEqual({ x: post.x, y: post.y });
    expect(e.facing).toEqual(EAST);
  });

  it('a Heavy Shieldbearer on its post keeps its shield outward with the rider behind it (l.173)', () => {
    const bed = makeBed();
    const e = inRange(bed, 'Heavy Shieldbearer');
    const post: Post = { x: e.pos.x, y: e.pos.y, face: WEST, clear: true };
    give(e, post);
    bed.step(whole(bed, e), () => {
      expect(told(bed, e)).toBe(false);
      expect(e.facing).toEqual(WEST);
    });
  });

  it('a guard that has a post is not removed as a body left behind, however far past the edge it stands', () => {
    const far = (posted: boolean): boolean => {
      const bed = makeBed();
      const { view } = bed.state;
      const margin = bed.data.number('despawn_far_margin_L');
      const e = guard(bed, 'Swarmer', { x: view.x + view.w / 2 + margin * 2, y: view.y });
      if (posted) give(e, { x: e.pos.x, y: e.pos.y, face: EAST, clear: true });
      // The control stands as still as a guard does: a body with no post that cannot step.
      else e.slowMult = 0;
      bed.step(bed.ctx.ticks(bed.data.number('despawn_far_delay_s')) + 1);
      return bed.state.enemies.includes(e) && !e.gone;
    };
    expect(far(false)).toBe(false);
    expect(far(true)).toBe(true);
  });

  it('a hand\'s body with a post: no card off its post or inward of it, one outward (Host.mayStart)', () => {
    const snap = 'Shell Snap, Splitter';
    const play = (face: Vec, onIt: boolean): boolean => {
      const bed = makeBed();
      const rider = bed.state.rider.pos;
      const e = bed.put(bodyId(bed.data, 'LA4', 'Sand Wraith'), 'helper', { x: rider.x - num(snap, 'range_L') / 2, y: rider.y });
      give(e, { x: e.pos.x, y: onIt ? e.pos.y : e.pos.y - bed.data.number('hierarch.square_L'), face, clear: false });
      let hit = false;
      bed.step(whole(bed, e), () => { hit = hit || told(bed, e); });
      return hit;
    };
    expect(play(EAST, true)).toBe(true);
    expect(play(WEST, true)).toBe(false);
    expect(play(EAST, false)).toBe(false);
  });
});
