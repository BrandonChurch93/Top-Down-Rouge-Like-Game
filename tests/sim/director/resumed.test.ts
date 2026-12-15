// O158, THE DIRECTOR'S CLAUSE: A RIDE TAKEN UP FROM THE STORE FINDS ITS BODIES AT THE SCREEN'S EDGE AND ITS
// WARNED EVENT WARNED AGAIN (the door `resumed` of the contract's `Resumable`, called by the loop's `resumeRide`
// alone, after the enemies' own door: tests/sim/enemies/resumed.test.ts).
// THE PLAN, game-plan/GAME-PLAN-exact-rules.md l.125, H4: "Resume restores the saved wave clock, health, build,
//   position, facing, XP and gold; no offline simulation. For waves, place the saved enemy counts at legal
//   screen-edge positions, in stable order; use the nearest legal inner edge point if the map is too narrow.
//   Respawn them with their matching saved type and current health".
//   game-plan/BALANCE.md l.340: "Nothing spawns inside the screen except event landings, which always show
//   their 1.0 s landing ring first".
// THE ROW (work/INTEGRATION.md, O158, clause 2, as the contract's builder gave it on Dec 12, 2026, 6:48 PM MT):
//   "every body is moved to the directors own spawn place at the screens edge, body after body in id order,
//   its id, kind and health kept ...; a warned event of the director begins its warning again whole; the
//   directors stream stands in the save, so one save gives one field."
// One clause a test, on the director's bed (the real loop, the real enemies and director, a stub for the rest):
//   1. after a take-up every body of the enemies stands with its whole circle past the screen's edge, where
//      it stood on the step before it (no slide is drawn), its id, kind and health as saved;
//   2. the places are the director's own spawn places, body after body in id order: two numbers of the
//      stream `spawn.place` a body and no more, an elite's passed on from the top edge as at its arrival;
//   3. a warned event begins its warning again whole, each kind of the three: no mark of it stands after the
//      take-up; on the first step it is said again, its marks stand again, as many, a whole warning long; no
//      body of it lands before that warning is over, and its bodies land on the tick it ends;
//   4. the same save taken up twice gives the same state, which is not the save's, and the two rides stay one
//      ride;
//   5. between walls too narrow for a place past the screen's edge every body stands inside the walls.
// NOT HELD HERE: what the enemies drop of a body (their file); the boss, its helpers and its warning (the boss's
// clause); an elite's place between walls; the app's road (tests/app/resume-from-store-field.test.ts).
// Not a test of the view: the bed is laid at a view of 1 by name. No number of the game is typed.
import { describe, expect, it } from 'vitest';
import { ZOOM_NONE, insideBounds, stubModules } from '../../../src/sim/contract/index';
import type { Enemy, Modules, SimEvent, State } from '../../../src/sim/contract/index';
import { EVENT_KINDS, aboveTop, director, pastTop, spawnPlace } from '../../../src/sim/director/index';
import { enemies } from '../../../src/sim/enemies/index';
import { resumeRide } from '../../../src/sim/loop/index';
import type { Sim } from '../../../src/sim/loop/index';
import { RIDE_LIMIT_MS, makeBed, mine, pastEdge } from './driver';
import type { Bed } from './driver';

const LIMIT_MS = RIDE_LIMIT_MS;
/** The view of 1 by name: the field shown whole. */
const VIEW_OF_ONE = ZOOM_NONE;
/** Counts of the test's own, no numbers of the game: the elites it adds, the numbers of the stream a place takes. */
const ELITES = 8;
const DRAWS_A_PLACE = 2;
/** A share of the test's own: how far into its warning the event is saved. */
const PART = 1 / 2;

type Kind = (typeof EVENT_KINDS)[number];
const isKind = (word: unknown): word is Kind => EVENT_KINDS.some((k) => k === word);
const registry = (): Modules => ({ ...stubModules(), enemies, director });
/** The registry with the director's door taken off: the enemies lay their half and no body is moved. */
function withoutDoor(): Modules {
  const { resumed: _off, ...rest } = director;
  return { ...stubModules(), enemies, director: rest };
}
const marks = (state: State, kind: Kind) => state.hazards.filter((h) => h.own['event'] === kind && h.phase !== 'spent');
const kept = (e: Enemy) => ({ id: e.id, body: e.body, role: e.role, hpClass: e.hpClass, form: e.form, hp: e.hp, maxHp: e.maxHp });
/** The kinds of the events said in a step, in the order they were said. */
const said = (events: readonly SimEvent[]): string[] => events.flatMap((ev) => (ev.type === 'eventStarted' ? [ev.kind] : []));
const eventBorn = (events: readonly SimEvent[]): number => events.filter((ev) => ev.type === 'enemySpawned' && ev.form === 'event').length;

/**
 * A ride of the first level saved in the warning of an event that lays marks, the first of the level or with
 * `of` the first of that kind: the bed, the kind, and the save.
 */
function warned(of?: Kind): { bed: Bed; kind: Kind; save: State } {
  const bed = makeBed({ start: { fieldZoomStart: VIEW_OF_ONE } });
  const { sim } = bed;
  const bound = sim.ctx.ticks(sim.data.level(sim.state.meta.start.level).lengthS);
  let kind: Kind | null = null;
  for (let i = 0; i < bound && kind === null; i++) {
    bed.steps(1);
    const word = sim.state.hazards.find((h) => isKind(h.own['event']) && (of === undefined || h.own['event'] === of))?.own['event'];
    if (isKind(word)) kind = word;
  }
  if (kind === null) throw new Error(`the witness: no event${of === undefined ? '' : ` of the kind ${of}`} laid a mark within the level's length`);
  bed.steps(Math.floor(sim.ctx.ticks(sim.data.number(`ev_${kind}_warn_s`)) * PART));
  return { bed, kind, save: structuredClone(sim.state) };
}

/** Elites of the test's own in a save, each a body of the field's first, on the rider: so that a place above the top is drawn. */
function withElites(save: State, bed: Bed): State {
  const state = structuredClone(save);
  const sim = resumeRideOff(state);
  const some = mine(sim.state)[0]!;
  for (let i = 0; i < ELITES; i++) {
    sim.ctx.modules.enemies.spawn(sim.state, sim.ctx, { body: some.body, form: 'elite', pos: { ...bed.state.rider.pos }, hpMult: 1, hp: null, slot: -1 });
  }
  return structuredClone(sim.state);
}
/** A state under way with a ctx, no door called and no step made: the registry's own doors taken off. */
function resumeRideOff(state: State): Sim {
  const { resumed: _a, ...e } = enemies;
  const { resumed: _b, ...d } = director;
  return resumeRide(state, { ...stubModules(), enemies: e, director: d });
}

describe('O158, the director\'s clause: a ride taken up from the store finds its bodies at the screen\'s edge and its warned event warned again (exact-rules l.125, H4)', () => {
  it('1. after a take-up every body of the enemies stands with its whole circle past the screen\'s edge, where it stood the step before, its id, kind and health as saved', { timeout: LIMIT_MS }, () => {
    const { save } = warned();
    const before = mine(save);
    expect(before.some((e) => pastEdge(save, e) < 0), 'the witness: a body stands in the view in the save').toBe(true);
    const sim = resumeRide(structuredClone(save), registry());
    const after = mine(sim.state);
    expect(after.map(kept)).toEqual(before.filter((e) => e.form !== 'part').map(kept));
    expect(after.length).toBeGreaterThan(0);
    for (const e of after) {
      expect(pastEdge(sim.state, e), `the body ${e.id}`).toBeGreaterThanOrEqual(0);
      expect(e.prev).toEqual(e.pos);
    }
  });

  it('2. the places are the director\'s own spawn places, body after body in id order: two numbers of the stream a body, an elite\'s passed on from the top edge', { timeout: LIMIT_MS }, () => {
    const { bed, save } = warned();
    const saved = withElites(save, bed);
    const sim = resumeRide(structuredClone(saved), registry());
    // The twin: the enemies' half laid, no body moved; the director's own places asked of it in the bodies' order.
    const twin = resumeRide(structuredClone(saved), withoutDoor());
    const stream = twin.ctx.stream('spawn.place');
    const from = stream.draws;
    const out = twin.data.number('spawn_ring_margin_L');
    let top = 0;
    const places = mine(twin.state).filter((e) => e.form !== 'part').map((e) => {
      const at = spawnPlace(twin.state, twin.ctx, e.radius);
      if (at === null) throw new Error('the witness: an Open Field gives every body a place');
      if (e.form !== 'elite') return { id: e.id, pos: at };
      if (aboveTop(twin.state, at)) top += 1;
      return { id: e.id, pos: pastTop(twin.state, at, out + e.radius, () => false) };
    });
    expect(top, 'the witness: an elite\'s place was drawn above the top').toBeGreaterThan(0);
    expect(mine(sim.state).map((e) => ({ id: e.id, pos: e.pos }))).toEqual(places);
    expect(mine(sim.state).filter((e) => e.form === 'elite' && aboveTop(sim.state, e.pos))).toEqual([]);
    expect(sim.ctx.stream('spawn.place').draws - from).toBe(places.length * DRAWS_A_PLACE);
    expect(stream.draws - from).toBe(places.length * DRAWS_A_PLACE);
  });

  it.each(EVENT_KINDS)('3. a warned event begins its warning again whole, the %s: no mark after the take-up; on the first step it is said again and its marks stand again, a whole warning long; its bodies land on the tick it ends and none before', { timeout: LIMIT_MS }, (of) => {
    const { kind, save } = warned(of);
    expect(kind).toBe(of);
    const stood = marks(save, kind);
    expect(stood.length, 'the witness: the warning\'s marks stand in the save').toBeGreaterThan(0);
    const sim = resumeRide(structuredClone(save), registry());
    expect(sim.state.hazards.filter((h) => h.owner === 'enemies')).toEqual([]);
    const first = sim.step().events;
    expect(said(first)).toEqual([kind]);
    const again = marks(sim.state, kind);
    expect(again.length).toBe(stood.length);
    const whole = sim.ctx.ticks(sim.data.number(`ev_${kind}_warn_s`));
    const lands = sim.state.clock.tick + whole;
    expect(again.map((h) => [h.phase, h.liveAt, h.endAt])).toEqual(again.map(() => ['tell', lands, lands]));
    expect(eventBorn(first)).toBe(0);
    let born = 0;
    const more: string[] = [];
    for (let i = 0; i < whole - 1; i++) {
      const events = sim.step().events;
      born += eventBorn(events);
      more.push(...said(events));
    }
    expect(born, 'before the warning is over').toBe(0);
    expect(more, 'it is said once').toEqual([]);
    const landing = sim.step().events;
    expect(sim.state.clock.tick).toBe(lands);
    expect(eventBorn(landing)).toBeGreaterThan(0);
  });

  it('4. the same save taken up twice gives the same state, which is not the save\'s, and the two rides stay one ride', { timeout: LIMIT_MS }, () => {
    const { kind, save } = warned();
    const first = resumeRide(structuredClone(save), registry());
    const second = resumeRide(structuredClone(save), registry());
    expect(first.hash()).toBe(second.hash());
    expect(first.state).toEqual(second.state);
    expect(first.hash(), 'the witness: the take-up laid the field anew').not.toBe(resumeRideOff(structuredClone(save)).hash());
    const steps = first.ctx.ticks(first.data.number(`ev_${kind}_warn_s`)) + first.ctx.ticks(first.data.number('arrival_grace_s'));
    for (let i = 0; i < steps; i++) {
      first.step();
      second.step();
    }
    expect(first.hash()).toBe(second.hash());
  });

  it('5. between walls too narrow for a place past the screen\'s edge every body stands inside the walls, two numbers of the stream a body as ever', { timeout: LIMIT_MS }, () => {
    const { save } = warned();
    const state = structuredClone(save);
    // Walls of the test's own, inside the view on every side by the widest body's width: no place past the edge lies inside them.
    const widest = mine(state).reduce((r, e) => Math.max(r, e.radius), 0);
    const v = state.view;
    const walls = { x0: v.x - v.w / 2 + widest, y0: v.y - v.h / 2 + widest, x1: v.x + v.w / 2 - widest, y1: v.y + v.h / 2 - widest };
    state.field.bounds = walls;
    const from = resumeRideOff(structuredClone(state)).ctx.stream('spawn.place').draws;
    const sim = resumeRide(state, registry());
    const after = mine(sim.state);
    expect(after.length).toBeGreaterThan(0);
    for (const e of after) {
      expect(insideBounds(walls, e.pos.x, e.pos.y, e.radius), `the body ${e.id} at ${e.pos.x}, ${e.pos.y}`).toBe(true);
      expect(e.prev).toEqual(e.pos);
    }
    expect(sim.ctx.stream('spawn.place').draws - from).toBe(after.length * DRAWS_A_PLACE);
  });
});
