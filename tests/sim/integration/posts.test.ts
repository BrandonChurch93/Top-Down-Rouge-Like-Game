// The bed's watch of a called guard's post (posts.ts; R73, the lead's order of Dec 3, 2026, 12:10 PM MT):
// every ride holds Enemy.post to the one hand that may write it, the module `boss`, and to its form. The
// red controls stand here as tests: a ride where another module writes, changes or takes off a post is red
// by that fault and names the function. No number is typed: each is read from the data or the state.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { COMPASS_FACES, makeFixture, stubModules } from '../../../src/sim/index';
import type { Ctx, Enemy, EnemyPost, Fixture, Modules, State, Vec } from '../../../src/sim/index';
import { BED_SEEDS, bedRun, factLines, realModules } from './bed';
import { POST_HAND, THE_LOOP, newPostFacts, newPostWatch, postFaults, postLine, postsAfter, postsBefore } from './posts';
import type { PostFacts, PostWatch } from './posts';
import { rideLimit } from './limits';

rideLimit();

/** The distance the card keeps between a post and the knight: the size of a step here. */
const CLEAR = settingNumber('hierarch.post_clear_L');
/** His body's radius: the size of a guard here. */
const BODY = settingNumber('rider_body_radius_L');
/** The calls of a short ride: one for each face, and as many again. */
const CALLS = COMPASS_FACES.length + COMPASS_FACES.length;

function postOf(state: State, face: Vec = COMPASS_FACES[0]!, clear = true): EnemyPost {
  return { x: state.rider.pos.x + CLEAR, y: state.rider.pos.y, face: { x: face.x, y: face.y }, clear };
}

/** A helper beside the rider, of his body's size (a stub's body has none, and the bed asks one of every body). */
function guard(state: State, ctx: Ctx, modules: Modules): Enemy {
  const e = modules.enemies.spawn(state, ctx, { body: 'none', form: 'helper', pos: { x: state.rider.pos.x + CLEAR + CLEAR, y: state.rider.pos.y }, hpMult: CLEAR / CLEAR, hp: null, slot: -1 });
  e.radius = BODY;
  e.hurtRadius = BODY;
  return e;
}

/** A watch on a fixture with one guard, and the calls of a tick as the bed's spy would give them. */
function watched(): { f: Fixture; e: Enemy; watch: PostWatch; facts: PostFacts; call: (label: string, work: () => void, above?: number) => string[]; end: () => string[] } {
  const f = makeFixture();
  const e = guard(f.state, f.ctx, f.modules);
  const watch = newPostWatch();
  const facts = newPostFacts();
  return {
    f, e, watch, facts,
    call(label, work, above = watch.running.length) {
      const faults = postsBefore(f.state, watch, facts, label, above);
      work();
      return [...faults, ...postsAfter(f.state, watch, facts, label)];
    },
    end: () => postFaults(f.state, watch, facts),
  };
}

describe('the bed: who writes a post', () => {
  it('no post anywhere: no fault, nothing counted', () => {
    const w = watched();
    expect(w.call('enemies.move', () => undefined)).toEqual([]);
    expect(w.end()).toEqual([]);
    expect(w.facts).toEqual(newPostFacts());
  });

  it('the boss sets it, changes it and takes it off: no fault; each write is counted to its function', () => {
    const w = watched();
    expect(w.call(`${POST_HAND}.move`, () => void (w.e.post = postOf(w.f.state)))).toEqual([]);
    expect(w.call(`${POST_HAND}.move`, () => void (w.e.post!.clear = !w.e.post!.clear))).toEqual([]);
    expect(w.call(`${POST_HAND}.move`, () => void (w.e.post = postOf(w.f.state, COMPASS_FACES[COMPASS_FACES.length - 1])))).toEqual([]);
    expect(w.call(`${POST_HAND}.damage`, () => void delete w.e.post)).toEqual([]);
    expect(w.end()).toEqual([]);
    expect(w.facts).toEqual({ ...newPostFacts(), bodies: w.f.state.enemies.length, writes: { [`${POST_HAND}.move`]: COMPASS_FACES.length - w.f.state.enemies.length, [`${POST_HAND}.damage`]: w.f.state.enemies.length } });
  });

  it('a post that stands untouched through other modules\' functions is no write of theirs', () => {
    const w = watched();
    w.call(`${POST_HAND}.move`, () => void (w.e.post = postOf(w.f.state)));
    expect(w.call('enemies.move', () => undefined)).toEqual([]);
    expect(w.call('field.cleanUp', () => undefined)).toEqual([]);
    expect(w.end()).toEqual([]);
    expect(w.facts.strangers).toBe(newPostFacts().strangers);
  });

  it('another module sets it, changes it, takes it off: each is a fault that names the body, the deed and the function', () => {
    const w = watched();
    expect(w.call('enemies.move', () => void (w.e.post = postOf(w.f.state)))).toEqual([`the post of body ${w.e.id} (${w.e.body}) was set in enemies.move: only the module ${POST_HAND} writes Enemy.post`]);
    expect(w.call('weapons.fire', () => void (w.e.post!.clear = !w.e.post!.clear))[0]).toContain('was changed in weapons.fire');
    expect(w.call('field.cleanUp', () => void delete w.e.post)[0]).toContain('was taken off in field.cleanUp');
    expect(w.facts.strangers).toBe(Object.keys(w.facts.writes).length);
    expect(Object.keys(w.facts.writes).sort()).toEqual(['enemies.move', 'field.cleanUp', 'weapons.fire']);
  });

  it('a change of the place or of the face alone is a write too', () => {
    const w = watched();
    w.call(`${POST_HAND}.move`, () => void (w.e.post = postOf(w.f.state)));
    expect(w.call('enemies.move', () => void (w.e.post!.x += CLEAR))[0]).toContain('was changed in enemies.move');
    expect(w.call('enemies.move', () => void (w.e.post!.y += CLEAR))[0]).toContain('was changed in enemies.move');
    expect(w.call('enemies.move', () => void (w.e.post!.face = { ...COMPASS_FACES[COMPASS_FACES.length - 1]! }))[0]).toContain('was changed in enemies.move');
    // The sign of a zero turned: the same to ===, not the same post.
    expect(w.call('enemies.move', () => void (w.e.post!.face.x = -w.e.post!.face.x))[0]).toContain('was changed in enemies.move');
  });

  it('the loop\'s own code between two calls is another hand', () => {
    const w = watched();
    w.e.post = postOf(w.f.state);
    expect(w.call(`${POST_HAND}.move`, () => undefined)[0]).toContain(`was set in ${THE_LOOP}`);
    w.e.post.clear = !w.e.post.clear;
    expect(w.end()[0]).toContain(`was changed in ${THE_LOOP}`);
  });

  it('a call inside a call: the write is the innermost running function\'s, whoever called it', () => {
    // The boss calls into the enemies, which write: the enemies' fault, not the boss's.
    const a = watched();
    const inBoss = a.call(`${POST_HAND}.move`, () => void expect(a.call('enemies.push', () => void (a.e.post = postOf(a.f.state)))[0]).toContain('was set in enemies.push'));
    expect(inBoss).toEqual([]);
    // The enemies call into the boss, which writes: the boss's hand, no fault.
    const b = watched();
    expect(b.call('enemies.move', () => void expect(b.call(`${POST_HAND}.damage`, () => void (b.e.post = postOf(b.f.state)))).toEqual([]))).toEqual([]);
    // The enemies write and then call into the boss: the write is seen as the enemies' when the boss begins.
    const c = watched();
    let inner: string[] = [];
    const outer = c.call('enemies.move', () => {
      c.e.post = postOf(c.f.state);
      inner = c.call(`${POST_HAND}.damage`, () => undefined);
    });
    expect([inner.length, inner[0]]).toEqual([c.f.state.enemies.length, expect.stringContaining('was set in enemies.move')]);
    expect(outer).toEqual([]);
  });

  it('a function that threw leaves no name behind: the next write is its own function\'s', () => {
    const w = watched();
    postsBefore(w.f.state, w.watch, w.facts, 'enemies.move', w.watch.running.length);
    // It threw: nothing gave back. The loop's next call begins with no function above it.
    expect(w.call(`${POST_HAND}.move`, () => void (w.e.post = postOf(w.f.state)), newPostWatch().running.length)).toEqual([]);
    expect(w.watch.running).toEqual([]);
  });

  it('a body that leaves the field with its post is no write; one that comes with a post is its maker\'s write', () => {
    const w = watched();
    w.call(`${POST_HAND}.move`, () => void (w.e.post = postOf(w.f.state)));
    expect(w.call('enemies.cleanUp', () => void w.f.state.enemies.splice(w.f.state.enemies.indexOf(w.e)))).toEqual([]);
    const born = w.call('enemies.spawn', () => void (guard(w.f.state, w.f.ctx, w.f.modules).post = postOf(w.f.state)));
    expect(born[0]).toContain('was set in enemies.spawn');
  });
});

describe('the bed: a post that stands is whole', () => {
  it('a post of the boss\'s that breaks its form is a fault at every tick\'s end, the body counted once', () => {
    const w = watched();
    w.call(`${POST_HAND}.move`, () => void (w.e.post = { ...postOf(w.f.state), face: { x: COMPASS_FACES[0]!.x, y: -COMPASS_FACES[0]!.y } }));
    const first = w.end();
    expect(first).toEqual([`the post of body ${w.e.id} (${w.e.body}) is not whole: face`]);
    expect(w.end()).toEqual(first);
    expect(w.facts.bent).toBe(first.length);
    w.call(`${POST_HAND}.move`, () => void (w.e.post = { ...postOf(w.f.state), x: Number.NaN, clear: undefined } as unknown as EnemyPost));
    expect(w.end()).toEqual([`the post of body ${w.e.id} (${w.e.body}) is not whole: place, clear`]);
    expect(w.facts.bent).toBe(first.length);
  });
});

/**
 * The contract's stubs with one guard spawned at the director's first call, and a post on it for a few
 * calls: set, its `clear` turned, then taken off, each by the function named. With `thenTheBoss` the setter
 * calls a function of the boss's right after its write.
 */
function postingModules(setBy: string, turnBy: string, offBy: string, bend = false, thenTheBoss = false): Modules {
  const stubs = stubModules();
  let guardId: number | null = null;
  let calls = 0;
  const work = (label: string, state: State, ctx: Ctx): void => {
    const e = state.enemies.find((o) => o.id === guardId);
    if (e === undefined) return;
    if (label === setBy && e.post === undefined && calls < COMPASS_FACES.length) {
      const face = COMPASS_FACES[0]!;
      e.post = postOf(state, bend ? { x: face.x, y: -face.y } : face);
      // The writer calls into the boss before it gives back (through the context, as a module does).
      if (thenTheBoss) ctx.modules.boss.warning(state, ctx);
    } else if (label === turnBy && e.post !== undefined && calls >= COMPASS_FACES.length / COMPASS_FACES.length && e.post.clear) e.post.clear = false;
    else if (label === offBy && e.post !== undefined && calls >= COMPASS_FACES.length) delete e.post;
  };
  return {
    ...stubs,
    director: {
      ...stubs.director,
      spawn(state, ctx) {
        if (guardId === null) guardId = guard(state, ctx, stubs).id;
        calls += 1;
        stubs.director.spawn(state, ctx);
      },
    },
    enemies: { ...stubs.enemies, move(state, ctx) { stubs.enemies.move(state, ctx); work('enemies.move', state, ctx); } },
    boss: { ...stubs.boss, move(state, ctx) { stubs.boss.move(state, ctx); work(`${POST_HAND}.move`, state, ctx); } },
    field: { ...stubs.field, cleanUp(state, ctx) { stubs.field.cleanUp(state, ctx); work('field.cleanUp', state, ctx); } },
  };
}

function ride(setBy: string, turnBy: string, offBy: string, bend = false, thenTheBoss = false): ReturnType<typeof bedRun> {
  return bedRun('a posted guard', BED_SEEDS[0], { inputs: () => [] }, { capSteps: CALLS, modules: postingModules(setBy, turnBy, offBy, bend, thenTheBoss) });
}

describe('the bed: a ride with a posted guard', () => {
  const BOSS = `${POST_HAND}.move`;

  it('the boss alone writes it: green, and the line counts the body and the three writes to boss.move', () => {
    const run = ride(BOSS, BOSS, BOSS);
    expect([run.faults, run.faultCount]).toEqual([[], newPostFacts().strangers]);
    expect(run.facts.posts).toEqual({ ...newPostFacts(), bodies: Object.keys(run.facts.posts.writes).length, writes: { [BOSS]: ['set', 'changed', 'taken off'].length } });
    expect(factLines('a posted guard', realModules(), run.facts)).toContain(postLine(run.facts.posts));
  });

  it('the red control: the enemies set it, or change it, or the field takes it off: red by that fault, which names the function', () => {
    for (const [setBy, turnBy, offBy, stranger, deed] of [
      ['enemies.move', BOSS, BOSS, 'enemies.move', 'set'],
      [BOSS, 'enemies.move', BOSS, 'enemies.move', 'changed'],
      [BOSS, BOSS, 'field.cleanUp', 'field.cleanUp', 'taken off'],
    ] as const) {
      const run = ride(setBy, turnBy, offBy);
      expect([deed, run.faultCount]).toEqual([deed, run.facts.posts.strangers]);
      expect(run.facts.posts.strangers).toBe(run.facts.posts.writes[stranger]);
      expect(run.faults.length).toBe(run.facts.posts.strangers);
      expect(run.faults[0]).toContain(`was ${deed} in ${stranger}: only the module ${POST_HAND} writes Enemy.post`);
      expect(postLine(run.facts.posts)).toContain(`by another hand than ${POST_HAND} ${run.facts.posts.strangers}`);
    }
  });

  it('the red control of a call inside a call: the enemies set it and call into the boss before they give back: still the enemies\' fault', () => {
    const run = ride('enemies.move', BOSS, BOSS, false, true);
    expect(run.facts.nested[`${POST_HAND}.warning`]).toBe(run.facts.posts.strangers);
    expect(run.faults.length).toBe(run.facts.posts.strangers);
    expect(run.faults[0]).toContain('was set in enemies.move');
    expect(run.facts.posts.writes).toEqual({ 'enemies.move': run.facts.posts.strangers, [BOSS]: ['changed', 'taken off'].length });
  });

  it('the red control of the form: a post of the boss\'s with a minus zero in its face is red at every tick it stands', () => {
    const run = ride(BOSS, BOSS, BOSS, true);
    expect(run.faultCount).toBeGreaterThan(run.facts.posts.bent);
    expect(run.facts.posts).toMatchObject({ strangers: newPostFacts().strangers, bent: run.faults.length });
    expect(run.faults[0]).toContain('is not whole: face');
  });

  it('every ride of the bed prints the line; on the real modules of this tree no body carries a post in a short ride', () => {
    const run = bedRun('the posts', BED_SEEDS[0], { inputs: () => [] }, { capSteps: CALLS });
    expect(factLines('the posts', realModules(), run.facts).filter((line) => line.startsWith('  the posts:'))).toEqual([postLine(run.facts.posts)]);
    expect(run.facts.posts).toEqual(newPostFacts());
  });
});
