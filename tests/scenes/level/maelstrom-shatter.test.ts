// THE SHATTER OF THE FROSTFIRE MAELSTROM HAS AN ITEM (the effects' painter's ask of Dec 9, 2026, 8:37 PM MT;
// the lead's mail sc58 of 8:59 PM MT: "The effects painters ask on the shatter is yours to answer to him").
// The plan: "a foe still Frozen when it is hit shatters" (game-plan/BALANCE-weapons.md l.1115); the rules
// send the weapon's beat `shatter` with the foe's place and lay no shape (src/sim/weapons/frostfire_maelstrom.ts
// l.78), so nothing reached a painter.
// THE ASK: "an item listed at that place from the beat's tick, for a short show on the scene's own clock
// (your pick how long; the burst's life is the nearest thing you hold), look `frostfire_maelstrom`, with a
// word I can tell it by".
// WHAT IS HELD: one item of the kind `shape` for each such beat, as the Unbroken Charge's block is one
// (kinds.ts, CHARGE_BLOCK): the weapon's look, `state` the beat's own word, at the beat's place, from the
// beat's tick for the scene's burst life, over the bodies and the knight; only where a painter answers.
// No number of the game is typed: the life is read from the scene's own table.
import { afterEach, describe, expect, it } from 'vitest';
import { ticksOf } from '../../../src/sim/contract/index';
import type { SimEvent, State, Vec, WeaponBeat } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { isKnight } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { LIFE_S } from '../../../src/scenes/level/standin-style';
import { ANY, register, unregister } from '../../../src/world/index';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

/** The limit of a test of this file, in milliseconds: it reads no pack and rides no loop (a named number of its own). */
const TEST_MS = 60_000;
/** The weapon's id, the look of its shapes (src/sim/weapons/frostfire_maelstrom.ts), and its beat. */
const MAELSTROM = 'frostfire_maelstrom';
const SHATTER: WeaponBeat = 'shatter';
const LIFE = ticksOf(LIFE_S.burst);
/** The slot the test's weapon lies in, and a share of a tick a picture is asked at: the test's own. */
const SLOT = 1;
const HALF = 0.5;

let painted = false;
function paint(): void {
  register('shape', MAELSTROM, ANY, () => {});
  painted = true;
}
afterEach(() => {
  if (painted) unregister('shape', MAELSTROM, ANY);
  painted = false;
});

interface Bed { state: State; model: SceneModel }
function bed(): Bed {
  const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]));
  dev.state.shapes = [];
  const model = new SceneModel();
  model.tick(dev.state, dev.events);
  return { state: dev.state, model };
}
const beat = (state: State, pos: Vec, more: { weapon?: string; beat?: WeaponBeat } = {}): SimEvent => (
  { type: 'weaponFired', tick: state.clock.tick, slot: SLOT, weapon: more.weapon ?? MAELSTROM, form: 'fusion', beat: more.beat ?? SHATTER, pos: { ...pos } }
);
function step(b: Bed, events: (state: State) => SimEvent[] = () => [], a = 0): DrawItem[] {
  b.state.clock.tick++;
  b.model.tick(b.state, events(b.state));
  return copy(b.model.list(b.state, a));
}
const shatters = (list: DrawItem[]): DrawItem[] => list.filter((it) => it.kind === 'shape' && it.look === MAELSTROM && it.state === SHATTER);
/** A place beside a living body of the demo state: where a struck foe stands. */
function foePlace(state: State): Vec {
  const e = state.enemies.find((o) => !o.gone && o.hp > 0);
  if (!e) throw new Error('the demo state holds no living body');
  return { ...e.pos };
}

describe('the shatter of the Frostfire Maelstrom: one item for each beat `shatter`', () => {
  it('breaks over the victim but beneath the knight and danger lines at the beat\'s place and tick', () => {
    paint();
    const b = bed();
    const at = foePlace(b.state);
    expect(shatters(step(b)).length).toBe(0);
    const list = step(b, (s) => [beat(s, at)]);
    const tick = b.state.clock.tick;
    const got = shatters(list);
    expect(got.length).toBe(1);
    const it0 = got[0]!;
    expect([it0.x, it0.y]).toEqual([at.x, at.y]);
    const knight = list.find(isKnight)!;
    expect([it0.x2, it0.y2]).toEqual([knight.x, knight.y]);
    expect(it0.stateSince).toBe(tick);
    expect(it0.t).toBe(0);
    expect(it0.value).toBe(SLOT);
    expect(it0.form).toBe('fusion');
    // No shape of the rules bears its id (theirs count up from 1).
    expect(it0.id).toBeLessThan(0);
    const here = list.indexOf(it0);
    expect(here).toBeLessThan(list.indexOf(knight));
    for (const [i, o] of list.entries()) if (o.kind === 'hazard' && o.line) expect(here).toBeLessThan(i);
    for (const [i, o] of list.entries()) if (o.kind === 'enemy' && !o.windPart) expect(i).toBeLessThan(here);
  }, TEST_MS);

  it('lives the scene\'s burst life and no tick more; `t` is the share of it spent; it stays at the beat\'s place', () => {
    paint();
    const b = bed();
    const at = foePlace(b.state);
    let last = -1;
    for (let k = 0; k < LIFE; k++) {
      const a = k % 2 === 0 ? 0 : HALF;
      const got = shatters(step(b, (s) => (k === 0 ? [beat(s, at)] : []), a));
      expect(got.length, `tick ${k}`).toBe(1);
      expect(got[0]!.t, `tick ${k}`).toBeCloseTo((k + a) / LIFE, 12);
      expect(got[0]!.t).toBeGreaterThan(last);
      last = got[0]!.t;
      expect([got[0]!.x, got[0]!.y]).toEqual([at.x, at.y]);
    }
    expect(shatters(step(b)).length).toBe(0);
  }, TEST_MS);

  it('two foes shattered on one tick are two items with two ids, each at its place; a later beat does not end an earlier show', () => {
    paint();
    const b = bed();
    const at = foePlace(b.state);
    // A second place a length off each way: the test's own.
    const other = { x: at.x + 1, y: at.y - 1 };
    const two = shatters(step(b, (s) => [beat(s, at), beat(s, other)]));
    expect(two.map((o) => [o.x, o.y])).toEqual([[at.x, at.y], [other.x, other.y]]);
    expect(two[0]!.id).not.toBe(two[1]!.id);
    const three = shatters(step(b, (s) => [beat(s, at)]));
    expect(three.length).toBe(3);
    expect(new Set(three.map((o) => o.id)).size).toBe(3);
    expect(three.map((o) => o.stateSince)).toEqual([b.state.clock.tick - 1, b.state.clock.tick - 1, b.state.clock.tick]);
  }, TEST_MS);

  it('NONE where no painter answers the look, none for another beat of the weapon, none for the beat of another weapon', () => {
    const bare = bed();
    expect(shatters(step(bare, (s) => [beat(s, foePlace(s))])).length).toBe(0);
    paint();
    const b = bed();
    const at = foePlace(b.state);
    const others: WeaponBeat[] = ['fire', 'burst', 'end'];
    for (const o of others) expect(step(b, (s) => [beat(s, at, { beat: o })]).filter((it) => it.kind === 'shape' && it.look === MAELSTROM).length, o).toBe(0);
    expect(step(b, (s) => [beat(s, at, { weapon: 'frost_horn' })]).filter((it) => it.kind === 'shape' && it.state === SHATTER).length).toBe(0);
  }, TEST_MS);
});
