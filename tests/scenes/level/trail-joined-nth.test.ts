// A STAMP OF THE FIRE TRAIL SAYS WHICH OF ITS ENDS IS JOINED AND ITS NUMBER IN ITS RUN (the keeper's row
// O2797; the effects' painter's ask of Dec 13, 2026, 4:50 AM MT; the lead's ruling scene239 of 5:15 AM MT:
// two words on the picture's item, `joined` ('none' | 'near' | 'far' | 'both') and `nth`, given by the scene
// from what the rules already show, no rule turned).
//
// THE RULES (src/sim/weapons/mutation.ts, fire): a stamp is one capsule from the place of the stamp before it
// to the place of this one; the first stamp of a run begins where it ends; a stop breaks the join, so the
// next stamp begins a new run. A stamp is listed until its own life is out.
//
// HELD HERE, by the Fire line's real rules on the weapons' bed, the scene told every tick:
//   T1 an unbroken run is counted from 0 in the order laid; the first is joined at its far end, the newest
//      at its near end, those between at both; a lone stamp at none;
//   T2 a stop begins a new run at 0, and the last stamp before the stop is not joined to it;
//   T3 when the oldest stamp runs out the rest are NOT counted anew, and the next loses its near join; the
//      stamp the scene still lists after its end keeps its number;
//   T4 on every tick of a ride with a stop in it the words are as the test counts them from its own stops;
//   T5 by a list made by the test's hand: no item that is no stamp of the trail says either word (a capsule
//      of another look that lies as a stamp does, a shape of the trail's look that is no capsule), and a
//      stamp is joined to no such shape; once no shape is listed, no item says a word a stamp left behind;
//   T6 the contract says the two words, each once, each under a sentence that names the ruling and its undo;
//   T7 by a list made by the test's hand, three cases the rules lay none of: a later stamp that begins
//      where it ends begins a run; so does one that begins on no stamp's end; a stamp whose later neighbour
//      left the list is joined at its far end no more.
// NOT HELD: a scene told only some of the ticks; a trail of another weapon (the rules lay none).
// Every count is the test's own or read from what the rules list: no number of the game is typed.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { catalogue } from '../../../src/data/index';
import { stepSeconds } from '../../../src/sim/contract/index';
import type { State, WeaponShape } from '../../../src/sim/contract/index';
import { weapons } from '../../../src/sim/weapons/index';
import { mutationId } from '../../../src/sim/weapons/mutation';
import { factsOf } from '../../../src/sim/weapons/recipes';
import { WEAPONS } from '../../../src/sim/weapons/registry';
import { SceneModel } from '../../../src/scenes/level/model';
import { copy } from './run';
import { bound, forward, weaponFixture } from '../../sim/weapons/helper';
import type { WeaponFixture } from '../../sim/weapons/helper';

/** The weapon's real rules ride its files: the machine's time for it (the lead's rule 1 of T37). */
const REAL_MS = 240_000;
const LINE = 'fire';
const FIRE = mutationId(LINE);
const CAPSULE = 'capsule';
/** The picture's share between two ticks the lists are read at: the tick's own end. */
const AT_THE_TICK = 1;
/** The rank the line is carried at: the first, the test's own pick; no test here is about the stage. */
const RANK = 1;
/** Counts of the test, no number of the game. */
const NONE = 0;
const ONE = 1;
const TWO = 2;
const THREE = 3;

type Joined = NonNullable<WorldItem['joined']>;
/** What a stamp says, by its id. */
type Said = [id: number, joined: Joined | undefined, nth: number | undefined];

/** The first weapon of the Armoury's order whose element is the line's (tests/sim/weapons/fire_trail_hoof.test.ts, carried). */
const pool = catalogue['Armoury and build IDs']!.order.filter((id) => WEAPONS[id] !== undefined);
const carried = pool.find((id) => factsOf(id)!.element.toLowerCase() === LINE)!;

const stampsOf = (state: State): WeaponShape[] => (state.shapes ?? []).filter((sh) => sh.weapon === FIRE && sh.shape.kind === CAPSULE);
const byId = (a: Said, b: Said): number => a[0] - b[0];
/** The stamps looked for, in the order the lists are held in. */
const these = (...list: Said[]): Said[] => list.sort(byId);

/** A watched ride of the Fire line: the runs of stamps in the order laid, by the test's own count of its stops. */
interface Ride { fx: WeaponFixture; model: SceneModel; runs: number[][]; gone: number[]; step: (moving: boolean) => number[] }

function ride(): Ride {
  const fx = weaponFixture(carried, RANK);
  // The fixture takes the lines off; made again, the build shows the line of the weapon it carries.
  weapons.rebuild(fx.state, fx.ctx);
  const model = new SceneModel();
  const turn = bound(fx);
  const runs: number[][] = [];
  const gone: number[] = [];
  const known = new Set<number>();
  let broken = true;
  let first = true;
  /** One tick: the knight rides on along his way or stands; the weapons fire; the scene is told. The ids newly laid. */
  const step = (moving: boolean): number[] => {
    if (!first) { turn(); fx.state.clock.tick += 1; }
    first = false;
    const r = fx.state.rider;
    const way = forward(fx);
    const stride = moving ? fx.state.build.derived.mountSpeed * stepSeconds() : NONE;
    r.prev = { ...r.pos };
    r.pos.x += stride * way.x;
    r.pos.y += stride * way.y;
    fx.state.view.x += stride * way.x;
    fx.state.view.y += stride * way.y;
    if (!moving) broken = true;
    fx.ctx.takeEvents();
    weapons.fire(fx.state, fx.ctx);
    model.tick(fx.state, fx.ctx.takeEvents());
    const laid: number[] = [];
    const standing = new Set(stampsOf(fx.state).map((sh) => sh.id));
    for (const id of standing) {
      if (known.has(id)) continue;
      known.add(id);
      laid.push(id);
      if (broken) runs.push([id]); else runs[runs.length - 1]!.push(id);
      broken = false;
    }
    for (const id of known) if (!standing.has(id) && !gone.includes(id)) gone.push(id);
    return laid;
  };
  return { fx, model, runs, gone, step };
}

/** What the test looks for of every stamp the rules list: its number in its run and its joined ends, by the runs it counted. */
function wanted(r: Ride): Said[] {
  const standing = new Set(stampsOf(r.fx.state).map((sh) => sh.id));
  const out: Said[] = [];
  for (const run of r.runs) {
    for (const [i, id] of run.entries()) {
      if (!standing.has(id)) continue;
      const near = i > NONE && standing.has(run[i - ONE]!);
      const far = i + ONE < run.length && standing.has(run[i + ONE]!);
      out.push([id, near && far ? 'both' : near ? 'near' : far ? 'far' : 'none', i]);
    }
  }
  return out.sort(byId);
}

/** What the picture's items of the trail's stamps say; `listed` the rules' own or, where false, those the scene keeps after their end. */
function said(r: Ride, listed = true): Said[] {
  const standing = new Set(stampsOf(r.fx.state).map((sh) => sh.id));
  return copy(r.model.list(r.fx.state, AT_THE_TICK))
    .filter((it) => it.kind === 'shape' && it.look === FIRE && it.shape === CAPSULE && standing.has(it.id) === listed)
    .map((it): Said => [it.id, it.joined, it.nth])
    .sort(byId);
}

/** Rides on until `more` stamps more are laid; the ids laid, in their order. */
function lay(r: Ride, more: number): number[] {
  const laid: number[] = [];
  while (laid.length < more) laid.push(...r.step(true));
  return laid;
}

/** A capsule as the rules say a stamp. */
type Capsule = Extract<WeaponShape['shape'], { kind: 'capsule' }>;
const capsuleOf = (sh: WeaponShape): Capsule => sh.shape as Capsule;
const upward = (x: number, y: number): number => x - y;

/**
 * One tick more whose list is made by the test's hand, the weapons not fired: the shapes of the list as it
 * stands whose ids are named, and `more` beside them; the scene is told. For what the rules lay none of.
 */
function madeTick(r: Ride, keep: number[], more: WeaponShape[]): void {
  const state = r.fx.state;
  state.clock.tick += ONE;
  state.shapes = [...(state.shapes ?? []).filter((sh) => keep.includes(sh.id)), ...more];
  r.model.tick(state, []);
}

/** An id no shape of the list has: over the greatest, as the rules count on (src/sim/weapons/frame.ts, writeShapes). */
const freshId = (r: Ride, over: number): number => Math.max(...(r.fx.state.shapes ?? []).map((sh) => sh.id)) + over;

describe('a stamp of the Fire trail says its joined ends and its number in its run (O2797, scene239)', () => {
  it('T1 an unbroken run: counted from 0 as laid; a lone stamp joined at none, then the first at its far end, the newest at its near end, those between at both', () => {
    const r = ride();
    const [a] = lay(r, ONE);
    expect(said(r)).toEqual(these([a!, 'none', NONE]));
    const [b] = lay(r, ONE);
    expect(said(r)).toEqual(these([a!, 'far', NONE], [b!, 'near', ONE]));
    const [c] = lay(r, ONE);
    expect(said(r)).toEqual(these([a!, 'far', NONE], [b!, 'both', ONE], [c!, 'near', TWO]));
  }, REAL_MS);

  it('T2 a stop begins a new run at 0, and the last stamp before the stop is not joined to it', () => {
    const r = ride();
    const [a, b] = lay(r, TWO);
    expect(r.step(false)).toEqual([]);
    expect(said(r)).toEqual(these([a!, 'far', NONE], [b!, 'near', ONE]));
    const [c] = lay(r, ONE);
    expect(said(r)).toEqual(these([a!, 'far', NONE], [b!, 'near', ONE], [c!, 'none', NONE]));
    const [d] = lay(r, ONE);
    expect(said(r)).toEqual(these([a!, 'far', NONE], [b!, 'near', ONE], [c!, 'far', NONE], [d!, 'near', ONE]));
  }, REAL_MS);

  it('T3 when the oldest stamp runs out the rest are not counted anew and the next loses its near join; the stamp kept after its end keeps its number', () => {
    const r = ride();
    const [a, b, c] = lay(r, THREE);
    while (r.gone.length === NONE) r.step(true);
    expect(r.gone).toEqual([a]);
    const now = said(r);
    expect(now.find((s) => s[NONE] === b)).toEqual([b, 'far', ONE]);
    expect(now.find((s) => s[NONE] === c)).toEqual([c, 'both', TWO]);
    // The stamp that ran out, as the scene keeps it for its short time: its number, and its far end joined still.
    expect(said(r, false)).toEqual([[a, 'far', NONE]]);
  }, REAL_MS);

  it('T4 on every tick of a ride with a stop in it, until a stamp of the second run has run out, the words are as the test counts them', () => {
    const r = ride();
    const held = (): void => expect(said(r), `tick ${r.fx.state.clock.tick}`).toEqual(wanted(r));
    for (const moving of [true, false]) {
      const laid: number[] = [];
      while (laid.length < THREE) { laid.push(...r.step(true)); held(); }
      if (moving) { r.step(false); held(); }
    }
    while (!r.gone.includes(r.runs[ONE]![NONE]!)) { r.step(true); held(); }
    expect(r.runs.length).toBe(TWO);
    expect(r.runs[NONE]!.length).toBe(THREE);
  }, REAL_MS);

  it('T5 by a made list: a capsule of another look that lies as a stamp does and a shape of the trail\'s look that is no capsule say neither word, and a stamp is joined to neither', () => {
    const r = ride();
    const [a, b] = lay(r, TWO);
    const stamp = stampsOf(r.fx.state).find((sh) => sh.id === b)!;
    const at = capsuleOf(stamp);
    // The stamp's own capsule under another look; a circle of the trail's look on its end; a stamp that begins on that end.
    const other: WeaponShape = { ...stamp, id: freshId(r, ONE), weapon: carried };
    const round: WeaponShape = { ...stamp, id: freshId(r, TWO), shape: { kind: 'circle', x: at.x1, y: at.y1, r: at.r } };
    const next: WeaponShape = { ...stamp, id: freshId(r, THREE), shape: { ...at, x0: at.x1, y0: at.y1, x1: at.x1 + (at.x1 - at.x0), y1: at.y1 + (at.y1 - at.y0) } };
    madeTick(r, [a!, b!], [other, round, next]);
    const others = copy(r.model.list(r.fx.state, AT_THE_TICK)).filter((it) => !(it.kind === 'shape' && it.look === FIRE && it.shape === CAPSULE));
    expect(others.filter((it) => it.kind === 'shape').map((it) => it.id).sort(upward)).toEqual([other.id, round.id]);
    expect(others.filter((it) => it.joined !== undefined).map((it) => [it.kind, it.look, it.shape])).toEqual([]);
    expect(others.filter((it) => it.nth !== undefined).map((it) => [it.kind, it.look, it.shape])).toEqual([]);
    expect(said(r)).toEqual(these([a!, 'far', NONE], [b!, 'both', ONE], [next.id, 'near', TWO]));
    // Once the list is empty and the scene lists none of these shapes any more, no item says a word a stamp left behind.
    const turn = bound(r.fx);
    const mine = [a, b, other.id, round.id, next.id];
    while (copy(r.model.list(r.fx.state, AT_THE_TICK)).some((it) => it.kind === 'shape' && mine.includes(it.id)) && turn()) madeTick(r, [], []);
    const left = copy(r.model.list(r.fx.state, AT_THE_TICK));
    expect(left.filter((it) => it.joined !== undefined || it.nth !== undefined).map((it) => [it.kind, it.look, it.joined, it.nth])).toEqual([]);
  }, REAL_MS);

  it('T6 the contract says the two words, each once, each under a sentence that names the ruling and its undo', () => {
    const lines = fs.readFileSync(path.resolve(__dirname, '../../../src/contracts/world.ts'), 'utf8').split('\n');
    const WORDS = ['  readonly joined?: \'none\' | \'near\' | \'far\' | \'both\' | undefined;', '  readonly nth?: number | undefined;'];
    for (const word of WORDS) {
      const at = lines.flatMap((l, i) => (l === word ? [i] : []));
      expect(at.length, word).toBe(ONE);
      const open = lines.lastIndexOf('  /**', at[NONE]!);
      const close = lines.lastIndexOf('   */', at[NONE]!);
      expect(close, word).toBe(at[NONE]! - ONE);
      const sentence = lines.slice(open, close).join('\n');
      expect(sentence, word).toContain('scene239');
      expect(sentence, word).toContain('To undo:');
    }
  });

  it('T7 by a made list: a later stamp that begins where it ends, and one that begins on no stamp\'s end, each begins a run; a stamp whose later neighbour left the list is joined at its far end no more, and the one that left keeps its words while it is listed', () => {
    const r = ride();
    const [a, b] = lay(r, TWO);
    const stamp = stampsOf(r.fx.state).find((sh) => sh.id === b)!;
    const at = capsuleOf(stamp);
    const point: WeaponShape = { ...stamp, id: freshId(r, ONE), shape: { ...at, x0: at.x1, y0: at.y1 } };
    // A stamp that begins on no stamp's end: in the middle of the second, and it ends past it.
    const apart: WeaponShape = { ...stamp, id: freshId(r, TWO), shape: { ...at, x0: (at.x0 + at.x1) / TWO, y0: (at.y0 + at.y1) / TWO, x1: at.x1 + (at.x1 - at.x0), y1: at.y1 + (at.y1 - at.y0) } };
    madeTick(r, [a!, b!], [point, apart]);
    expect(said(r)).toEqual(these([a!, 'far', NONE], [b!, 'near', ONE], [point.id, 'none', NONE], [apart.id, 'none', NONE]));
    madeTick(r, [a!, point.id, apart.id], []);
    expect(said(r)).toEqual(these([a!, 'none', NONE], [point.id, 'none', NONE], [apart.id, 'none', NONE]));
    expect(said(r, false)).toEqual([[b, 'near', ONE]]);
  }, REAL_MS);
});
