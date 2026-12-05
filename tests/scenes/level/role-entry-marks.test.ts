// THE ENTRY MARKS OF A ROLE'S CALL (the lead's order of Dec 5, 2026, 7:30 AM MT, on the marks' painter's
// finding, and his ruling of 7:36 AM MT): "red first, a test of yours that rides each call to its tell on
// real modules and holds that the scene hands the marks of own.warlord.marks and own.skylord.marks to the
// marks painter as warning, look entry, as a giant's". Before the cure the scene read a giant's flat bag
// alone (model.ts, wallMarks), so the Warlord's Call to Arms and the Skylord's Rookery Call drew NO entry
// mark: the helpers stepped in unannounced.
// The ruling of 7:36 AM MT: "The RULES mark stays exactly ON the ring wall ... The DRAWING lies inward:
// wallMarks hands the look's entry mark with its middle ONE DRAWN RADIUS inward from the rules point along
// the line to the ring's middle (fight.ring holds the middle), whole on the floor, its outer edge at the
// wall point; the angle turned IN as ruled at 7:30."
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
import { entryAngle, entryMarkDrawnL } from '../../../src/scenes/level/entry-marks';
import { ENTRY_MARK_LOOK, riderRadius } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { layItem } from '../../../src/scenes/level/table';
import { ANY, unregister } from '../../../src/world/index';
import { MARK_ROWS, installMarks } from '../../../src/world/marks/index';
import { fightOf } from '../../sim/boss/role-helpers';
import { BED_SEEDS, EveryTickRider, data, start } from '../../sim/integration/bed';
import { PHASE_1_WINDOWS, aspectOf, copy, recorder, windowPx } from './run';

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

/**
 * Where the scene is to draw a rules mark: one drawn radius inward along the line to the ring's middle. The
 * drawn radius is the scene's word of the marks' part (entry-marks.ts); the way in is the test's own sum.
 */
function drawnAt(mark: { x: number; y: number }, ring: { x: number; y: number }, pointL: number): { x: number; y: number; drawn: number } {
  const dx = ring.x - mark.x;
  const dy = ring.y - mark.y;
  const d = Math.hypot(dx, dy);
  const drawn = entryMarkDrawnL(riderRadius(), pointL);
  return { x: mark.x + (dx / d) * drawn, y: mark.y + (dy / d) * drawn, drawn };
}

function held(list: readonly DrawItem[], marks: readonly { x: number; y: number }[], ring: { x: number; y: number; r: number }, what: string, pointL = 0): void {
  const got = entries(list);
  expect(got.length, what).toBe(marks.length);
  marks.forEach((mark, k) => {
    const it = got[k]!;
    const at = drawnAt(mark, ring, pointL);
    // The rules point is on the wall; the drawing is moved off it, by more than the mark's own size.
    expect(at.drawn, `${what}, mark ${k}: the drawn radius`).toBeGreaterThan(it.size);
    expect(Math.hypot(it.x - at.x, it.y - at.y), `${what}, mark ${k}: its place`).toBeLessThan(NEAR);
    expect(it.angle, `${what}, mark ${k}: turned in`).toBe(entryAngle(mark.x, mark.y, ring.x, ring.y));
    expect(it.size, `${what}, mark ${k}`).toBe(riderRadius());
    // Whole on the floor: its middle one drawn radius inside the rules point, so its drawn edge reaches that point and no farther.
    expect(Math.abs(Math.hypot(it.x - mark.x, it.y - mark.y) - at.drawn), `${what}, mark ${k}: its outer edge at the rules point`).toBeLessThan(NEAR);
    expect(Math.hypot(it.x - ring.x, it.y - ring.y) + at.drawn, `${what}, mark ${k}: inside the wall`).toBeLessThan(Math.hypot(mark.x - ring.x, mark.y - ring.y) + NEAR);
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
  it('the Warlord\'s Call to Arms, ridden on real modules: every mark of own.warlord.marks at every tick of the tell, drawn inward and turned in, none before and none after', () => {
    rideToCall('Warlord', WARLORD_KEY);
  }, RIDE_MS);

  it('the Skylord\'s Rookery Call, ridden on real modules: every mark of own.skylord.marks at every tick of the tell, drawn inward and turned in, none before and none after', () => {
    rideToCall('Skylord', SKYLORD_KEY);
  }, RIDE_MS);

  it('a giant\'s marks are drawn inward and turned in as well, and the marks\' painter lays every piece of each inside the ring\'s wall, with and without a screen (the ruling of 7:36 AM MT: "whole on the floor")', () => {
    installMarks();
    installed = true;
    for (const window of PHASE_1_WINDOWS) {
      for (const screen of [false, true]) {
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
        const px = windowPx(window);
        if (screen) model.setScreen(px.width, px.height);
        model.tick(state, []);
        const list = copy(model.list(state, 0));
        // One point of the screen in L at this picture, as the view sums it (view.ts, lay).
        const cam = model.camera;
        const pointL = screen ? 1 / Math.max(px.width / cam.w, px.height / cam.h) : 0;
        const what = `${window}${screen ? ', on its screen' : ', no screen'}, a giant's call`;
        held(list, marks, ring, what, pointL);
        // The drawn picture: every piece the marks' painter lays for a mark has its middle inside the wall.
        // Laid at the rules point itself, as before this rev, pieces of the same mark lie beyond it.
        entries(list).forEach((it, k) => {
          const reach = (item: DrawItem): number => {
            const rec = recorder();
            expect(layItem(item, screen ? { ...rec.sink, pointL } : rec.sink), `${what}, mark ${k}: the marks' painter answers`).toBe(true);
            expect(rec.parts.length, `${what}, mark ${k}`).toBeGreaterThan(0);
            return Math.max(...rec.parts.map((p) => Math.hypot(p.x - ring.x, p.y - ring.y)));
          };
          expect(reach(it), `${what}, mark ${k}: drawn inward`).toBeLessThan(ring.r);
          expect(reach({ ...it, x: marks[k]!.x, y: marks[k]!.y }), `${what}, mark ${k}: at the rules point`).toBeGreaterThan(ring.r);
        });
      }
    }
  }, TEST_MS);
});
