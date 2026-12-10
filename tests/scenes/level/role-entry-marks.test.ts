// THE ENTRY MARKS OF A ROLE'S CALL (the lead's order of Dec 5, 2026, 7:30 AM MT, on the marks' painter's
// finding, and his ruling of 7:36 AM MT): "red first, a test of yours that rides each call to its tell on
// real modules and holds that the scene hands the marks of own.warlord.marks and own.skylord.marks to the
// marks painter as warning, look entry, as a giant's". Before the cure the scene read a giant's flat bag
// alone (model.ts, wallMarks), so the Warlord's Call to Arms and the Skylord's Rookery Call drew NO entry
// mark: the helpers stepped in unannounced.
// WHERE IT IS DRAWN is the marks' painter's (the lead's ruling of Dec 5, 2026, 8:19 AM MT, on the marks'
// painter's sheet 9, carried by the marks' painter's mail of 8:21 AM MT; it stands over the ruling of 7:36
// AM MT, by which the scene moved the mark): "the scene hands the rules point, the ring and the turning;
// the painter shifts and turns; never both." So each item lies AT the rules' point on the wall, names the
// ring (`x2`, `y2` its middle, `size2` its wall's radius) and is not turned.
// PLAINLY: each ride is the real loop with every real module (tests/sim/boss/warlord-ride.ts, its recipe:
// the wave's clock is put one tick before the role's fight and the fights before it are marked done), with
// the integration bed's rider. THE TEST'S HAND, and nothing else: the knight's health is filled before
// each tick until the call's tell begins, so that he reaches it. No number of the game is typed: every
// place is read from the state of the ride and every length is the scene's own word.
import { afterEach, describe, expect, it } from 'vitest';
import { SKYLORD_KEY } from '../../../src/sim/boss/skylord';
import { WARLORD_KEY } from '../../../src/sim/boss/warlord';
import { addHazard, ticksOf } from '../../../src/sim/contract/index';
import type { BossFight, State } from '../../../src/sim/contract/index';
import { buildModules, createSim } from '../../../src/sim/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { ENTRY_MARK_LOOK, riderRadius } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { layItem } from '../../../src/scenes/level/table';
import { ANY, unregister } from '../../../src/world/index';
import { MARK_ROWS, installMarks } from '../../../src/world/marks/index';
import { fightOf } from '../../sim/boss/role-helpers';
import { BED_SEEDS, EveryTickRider, data, start } from '../../sim/integration/bed';
import { PHASE_1_WINDOWS, aspectOf, copy, recorder } from './run';

/** This file's own time limit, in milliseconds: it rides the real loop to a boss's call. */
const RIDE_MS = 240_000;
/** The time limit of the test that rides nothing. */
const TEST_MS = 60_000;
/** How near two lengths are to be the same, in L: the sums of the test and of the scene are not made in one order. */
const NEAR = 1e-9;

/** What a role's bag says of its call (src/sim/boss/role.ts, LoopOwn; warlord.ts and skylord.ts, `marks`). */
interface CallBag { phase: string; attack: string; from: number; until: number; marks: { x: number; y: number }[] }
const bagOf = (fight: BossFight | null, key: string): CallBag | null => (fight !== null && fight.own[key] !== undefined ? (fight.own[key] as unknown as CallBag) : null);
const telling = (bag: CallBag | null): bag is CallBag => bag !== null && bag.phase === 'tell' && bag.attack === 'call';

const entries = (list: readonly DrawItem[]): DrawItem[] => list.filter((o) => o.kind === 'warning' && o.look === ENTRY_MARK_LOOK);

let installed = false;
afterEach(() => {
  if (installed) for (const [kind, look] of MARK_ROWS) unregister(kind, look, ANY);
  installed = false;
});

function held(list: readonly DrawItem[], marks: readonly { x: number; y: number }[], ring: { x: number; y: number; r: number }, what: string): void {
  const got = entries(list);
  expect(got.length, what).toBe(marks.length);
  marks.forEach((mark, k) => {
    const it = got[k]!;
    // The rules' point itself, number for number: the scene moves nothing.
    expect([it.x, it.y], `${what}, mark ${k}: at the rules' point`).toEqual([mark.x, mark.y]);
    // The ring, named: its middle and its wall, which the point lies on.
    expect([it.x2, it.y2, it.size2], `${what}, mark ${k}: the ring`).toEqual([ring.x, ring.y, ring.r]);
    expect(it.size2, `${what}, mark ${k}`).toBeGreaterThan(0);
    expect(Math.abs(Math.hypot(it.x - it.x2, it.y - it.y2) - it.size2), `${what}, mark ${k}: on the wall`).toBeLessThan(NEAR);
    // A call's mark stands: no turning, and no facing of the scene's.
    expect(it.angle, `${what}, mark ${k}: not turned`).toBe(0);
    expect(it.size, `${what}, mark ${k}`).toBe(riderRadius());
  });
}

/** Rides the role's own level from one tick before its fight to the end of the first tell of its call. */
function rideToCall(role: 'Warlord' | 'Skylord', key: string): void {
  const where = fightOf(role, false);
  const row = data.level(where.level);
  const seed = BED_SEEDS[0];
  const sim = createSim({ ...start, level: where.level, firstRun: false }, seed, 'computer', buildModules());
  const state: State = sim.state;
  state.fightsDone = row.fights.map((_, i) => i).filter((i) => i < where.fight);
  state.clock.wave = ticksOf(row.fights[where.fight]!.atS) - 1;
  const rider = new EveryTickRider(seed);
  const model = new SceneModel();
  // The steps of the gate (a reward's pause is a step and no tick): twice the level's ticks at the most, as the bed.
  const cap = 2 * ticksOf(row.lengthS);
  let steps = 0;
  let toldTicks = 0;
  let marksSeen = 0;
  let last = -1;
  let ended = false;
  let before = -1;
  while (state.run.end === null && steps < cap && !ended) {
    if (toldTicks === 0) state.rider.hp = state.rider.maxHp;
    const events = sim.step(rider.inputs(state)).events;
    steps += 1;
    model.tick(state, events);
    const fight = state.boss;
    const bag = bagOf(fight, key);
    const what = `${where.level} ${role}, tick ${state.clock.tick}`;
    if (telling(bag) && fight !== null && fight.ring) {
      // One reading for each tick of the tell (a step that is no tick is the same picture again).
      if (state.clock.tick === last) continue;
      last = state.clock.tick;
      toldTicks += 1;
      marksSeen = Math.max(marksSeen, bag.marks.length);
      for (const alpha of [0, 0.5]) {
        const list = copy(model.list(state, alpha));
        held(list, bag.marks, fight.ring, `${what}, alpha ${alpha}`);
        for (const it of entries(list)) {
          expect(it.form, what).toBe('tell');
          expect(it.liveAt, what).toBe(bag.until);
          expect(it.t, what).toBeGreaterThanOrEqual(before < 0 ? 0 : before);
          expect(it.t, what).toBeLessThanOrEqual(1);
        }
        const first = entries(list)[0];
        if (first) before = first.t;
      }
    } else if (toldTicks > 0) {
      // The tick the helpers step in: the marks are gone with the tell.
      expect(entries(copy(model.list(state, 0))).length, `${what}: after the tell`).toBe(0);
      ended = true;
    } else {
      // Before the call no entry mark is listed.
      expect(entries(copy(model.list(state, 0))).length, `${what}: before the call`).toBe(0);
    }
  }
  console.log(`role-entry-marks: ${where.level} ${role}: ${steps} steps, the call's tell ${toldTicks} ticks, ${marksSeen} marks, run end ${state.run.end === null ? 'none' : state.run.end.route}`);
  expect(toldTicks, `${where.level} ${role}: the ride reached the call's tell`).toBeGreaterThan(0);
  expect(marksSeen, `${where.level} ${role}: the call laid marks`).toBeGreaterThan(0);
  expect(ended, `${where.level} ${role}: the ride reached the tell's end`).toBe(true);
}

describe('the entry marks of a role\'s call are handed to the marks\' painter as a giant\'s are (the lead\'s order of Dec 5, 2026, 7:30 AM MT)', () => {
  it('the Warlord\'s Call to Arms, ridden on real modules: every mark of own.warlord.marks at every tick of the tell, at the rules\' point with the ring named, none before and none after', () => {
    rideToCall('Warlord', WARLORD_KEY);
  }, RIDE_MS);

  it('the Skylord\'s Rookery Call, ridden on real modules: every mark of own.skylord.marks at every tick of the tell, at the rules\' point with the ring named, none before and none after', () => {
    rideToCall('Skylord', SKYLORD_KEY);
  }, RIDE_MS);

  it('a giant\'s marks are handed the same way, at the rules\' point with the ring named, and the marks\' painter answers each (the ruling of 8:19 AM MT, (c): "the giants\' Warcry Rally mark the same way")', () => {
    installMarks();
    installed = true;
    for (const window of PHASE_1_WINDOWS) {
      const state = demoScene(aspectOf(window)).state;
      const fight = state.boss!;
      const ring = fight.ring!;
      const boss = state.enemies.find((e) => e.id === fight.enemyId)!;
      const tick = state.clock.tick;
      const call = addHazard(state, {
        ownerId: boss.id, owner: 'boss', attack: 'warcry', class: 'Graze', phase: 'tell',
        shape: { kind: 'circle', x: boss.pos.x, y: boss.pos.y, r: ring.r / 2 }, liveAt: tick + 2, endAt: tick + 4, once: false, own: {},
      });
      // As many marks as the windows of phase 1, evenly round the wall: the test's own count, no number of the game.
      const n = PHASE_1_WINDOWS.length;
      const marks = Array.from({ length: n }, (_, k) => ({ x: ring.x + Math.cos((k * 2 * Math.PI) / n) * ring.r, y: ring.y + Math.sin((k * 2 * Math.PI) / n) * ring.r }));
      fight.own = { attack: 'warcry', hazard: call.id, marks };
      const model = new SceneModel();
      model.tick(state, []);
      const list = copy(model.list(state, 0));
      const what = `${window}, a giant's call`;
      held(list, marks, ring, what);
      entries(list).forEach((it, k) => {
        const rec = recorder();
        expect(layItem(it, rec.sink), `${what}, mark ${k}: the marks' painter answers`).toBe(true);
        expect(rec.parts.length, `${what}, mark ${k}`).toBeGreaterThan(0);
      });
      // With no ring the mark names none and lies where the rules have it.
      fight.ring = null;
      const bare = entries(copy(model.list(state, 0)));
      expect(bare.length, what).toBe(n);
      bare.forEach((it, k) => expect([it.x, it.y, it.x2, it.y2, it.size2, it.angle], `${what}, mark ${k}: no ring`).toEqual([marks[k]!.x, marks[k]!.y, 0, 0, 0, 0]));
    }
  }, TEST_MS);
});
