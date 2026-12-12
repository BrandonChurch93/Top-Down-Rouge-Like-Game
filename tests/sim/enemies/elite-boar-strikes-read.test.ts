/**
 * A MEASURE, NO CURE (the keeper's LOT LB of Dec 11, 2026, 8:05 PM MT, a lent lot of the enemies' builder, his
 * word: "ONE new test file under tests/sim/enemies/, on the real loop of the first Ride's level, that counts
 * the elite's tells, strikes and touches and reads each miss to its cause"; the keeper's rows O969, "the elite
 * Boar Raider's strike seldom lands and never touches on the nine Level 1 rides", and O2916, "THE STRIKE OF THE
 * ELITE BOAR RAIDER ON THE FIRST RIDE'S LEVEL IS PRINTED AND ASSERTED BY NO TEST"). Nothing of src/ is touched,
 * no ride is stored and nothing is written: the figures are printed, and held only as the books below.
 *
 * THE PLAN'S LINES:
 *   game-plan/ENEMIES-behaviours.md l.27: "Enemy touch checks its body circle against `rider_hurt_radius_L` in
 *     `BALANCE-feel.md`, not against the rider's larger terrain circle".
 *   game-plan/ENEMIES-behaviours.md l.92 to l.95, Raking Pair, elite Swarmer: "Hook's front-facing range at
 *     most 0.85 L, clear feet and same cap. ... Start the second only if within 0.85 L again and the new fan
 *     passes the safe-route check."; "Two fresh 0.76 s Cones ... Turn the second fan 35 degrees from the first
 *     bearing toward the side on which the first swing finished; never track after lock."; "Each cut is a
 *     stationary 0.75 L, 55-degree Cone for 0.10 s, Graze once."
 *   game-plan/ENEMIES-behaviours.md l.98, the Rider answer: "Leave the first fan and keep taking space instead
 *     of turning back into the second."
 *   game-plan/BALANCE-build.md l.41: a blocked hit, invulnerability or grace returns zero before armour (the
 *     rider's two timers, ruling O13: `safetyUntil` turns away every hit, `contactUntil` a body's touch).
 *
 * WHAT IS RIDDEN: the first Ride's level from its first step on the real loop and every real module
 * (createSim, buildModules), the cap row `computer`, to the tick the level's first elite of the name is gone
 * (the director brings him by the level's own slot; nothing is made due by hand), or the level's end. Beside
 * it THE ONE SWITCH OF A TEST, RunStart.keptAlive, so that a ride reaches him and outlasts him (without it a
 * knight who stands or fights falls before the elite's slot: floor reader 10's word on O2916).
 * THE VIEWS: each ride is ridden twice, at the data's own start of the field's view (the setting
 * `field_zoom_start`, read by fieldZoomStart of a start that carries no row) and at the view of 1 BY NAME
 * (./driver VIEW_OF_ONE); every clause below is held at both. THAT THE TWO ARE TWO is asked only where the
 * data's start is not the view of one: `field_zoom_start` is the plan's to turn among the rows of its own
 * list, and where it stands on the view of one the clause cannot hold and is not asked (the same view is
 * then ridden twice, and every other clause is held as before). PICK (the lead's yes, sm77, on the enemies'
 * builder's measure at that row; addendum 052 rule 1: a pick inside my own piece).
 * THE THREE RIDERS, each of the integration bed's own (tests/sim/integration/bed.ts), read and not changed:
 * - `steers`: EveryTickRider, the kiter, who turns away from the bodies that come near;
 * - `fights`: FightRider, who steers at the nearest body at full tilt: a knight who steers and is caught;
 * - `stands`: StandRider, who answers a hand, a chest and the prompt and sends nothing else.
 * PICK (the lot names no rider; O2916: "A KNIGHT WHO STEERS AND IS CAUGHT IS NOT RIDDEN"): these three. To
 * undo: RIDERS below.
 * THE SEEDS are the integration bed's own (BED_SEEDS), names of rides and no numbers of the game.
 *
 * WHAT IS COUNTED, for each elite body of the name, on the world's ticks alone, each read AFTER the step (the
 * loop's order, src/sim/loop/sim.ts: the rider moves, the enemies move and turn a mark live, then the rider
 * takes his hits; what the step leaves is what his hits were asked of):
 * - `tells` and `strikes`: his beats of an attack as the loop sends them (attackBeat, 'tell' and 'strike'),
 *   and `firstTell` the tick of the first (-1: none);
 * - `cuts`: the marks he laid (state.hazards, his own), each followed from the tick it is first seen to its
 *   end, by which cut of the pair it is (`first`, `second`). A cut that went live LANDED (a hit on the knight
 *   from him by the mark's own name inside its live ticks) or MISSED, and a miss is read to ONE cause:
 *   - `left`: on no live tick was the fan on his hurt circle (the rider's own test, shapeTouchesRider), and
 *     the knight stood elsewhere than when the fan was laid: he left it (l.98);
 *   - `wide`: on no live tick was the fan on his hurt circle, and the knight stood where he stood when it was
 *     laid: the fan was laid off him (the second fan is turned by the plan, l.93);
 *   - `safeOwn`, `safeOther`: the fan was on his hurt circle on a live tick and the rider's safety after a hit
 *     stood on every such tick (`safetyUntil`): the hit before it was the elite's own, or another body's;
 *   - `unread`: the fan was on him on a live tick without that safety and no hit came: read to no cause here.
 *   A cut that never went live is read to `felled` (he was gone before its live tick), `rideEnded` (the ride
 *   was over first) or `broken` (it went off the list in its tell while he lived);
 * - `touch`: the ticks his body circle was on the knight's hurt circle (l.27), each read to ONE of: `hit` (a
 *   touch of his landed on that tick), `off` (his touch was off on that tick: Enemy.contact, off through his
 *   strike and his graces), `safeOwn` and `safeOther` (his touch was on and one of the rider's two timers
 *   stood: the hit before it his own, or another body's), `unread` (his touch was on, no timer stood, no hit
 *   came). `comes` are the times he came onto the hurt circle and `comesHit` those of them with a hit of his
 *   touch before he left it;
 * - `hits`: the hits the knight took from him, by the attack's name; `nearest`: the least distance of the two
 *   centres; `inRange` the ticks it was no more than his first card's range and `firstIn` the first such tick
 *   (-1: none), so that a ride without a tell reads to its cause; `came` and `gone` the ticks he was first
 *   seen and first missed.
 *
 * WHAT IS HELD, at each view, books and no figure: each ride saw an elite of the name; the cuts that went
 * live are the cuts that landed and the cuts that missed, and no miss is unread; every tick of touch is read,
 * none unread; his hits by his marks' names are no fewer than the cuts that landed, and his hits by his touch
 * are the ticks read `hit`. That a strike lands, or how often, is held by no line here: it is the finding.
 * No number of the game is typed: the name's body and the radii are read from the data.
 */
import { describe, expect, it } from 'vitest';
import { hypot } from '../../../src/core/math';
import { buildData, fieldZoomStart, firstRideStart } from '../../../src/sim/contract/index';
import type { RunStart, Vec } from '../../../src/sim/contract/index';
import { bodyDef } from '../../../src/sim/enemies/bodies';
import { buildModules, createSim } from '../../../src/sim/index';
import { shapeTouchesRider } from '../../../src/sim/rider/geometry';
import { BED_SEEDS, EveryTickRider, FightRider, StandRider } from '../integration/bed';
import type { BedRider } from '../integration/bed';
import { RIDE_LIMIT_MS, VIEW_OF_ONE } from './driver';

const NAME = 'Boar Raider';
const FORM = 'elite';
/** The name a body's touch is sent under (src/sim/rider/index.ts, takeHits): a word of the code, no number. */
const TOUCH = 'contact';
const data = buildData();
/** The data's own start of the field's view: what a start that carries no row stands on. */
const VIEW_OF_THE_DATA = fieldZoomStart(firstRideStart(data), data);
const VIEWS: readonly (readonly [string, number])[] = [['the data\'s view', VIEW_OF_THE_DATA], ['the view of one', VIEW_OF_ONE]];
/** Whether the data's own start is another view than the view of one: where it is not, the two views are one. */
const TWO_VIEWS = VIEW_OF_THE_DATA !== VIEW_OF_ONE;
const RIDERS: readonly (readonly [string, (seed: number) => BedRider])[] = [
  ['steers', (seed) => new EveryTickRider(seed)],
  ['fights', () => new FightRider()],
  ['stands', () => new StandRider()],
];

const CUT_READS = ['landed', 'left', 'wide', 'safeOwn', 'safeOther', 'unread', 'felled', 'rideEnded', 'broken'] as const;
type CutRead = (typeof CUT_READS)[number];
const TOUCH_READS = ['hit', 'off', 'safeOwn', 'safeOther', 'unread'] as const;
type TouchRead = (typeof TOUCH_READS)[number];
const WHICH = ['first', 'second'] as const;
type Which = (typeof WHICH)[number];

type Count<K extends string> = Record<K, number>;
const none = <K extends string>(keys: readonly K[]): Count<K> => Object.fromEntries(keys.map((k) => [k, 0])) as Count<K>;

/** One mark of his, from the tick it is first seen. */
interface Cut {
  which: Which; attack: string; liveAt: number; knightAt: Vec; live: number; on: number; onSafe: number; safeOwn: boolean;
  landed: boolean; lastLive: Vec | null;
}

interface Row {
  id: number; came: number; gone: number; nearest: number; inRange: number; firstIn: number; tells: number; strikes: number; firstTell: number;
  cuts: Record<Which, Count<CutRead>>; touch: Count<TouchRead>; offBy: Record<string, number>; comes: number; comesHit: number;
  hits: Record<string, number>;
}

/** Which a cut is read to once its tale is over. `alive`: he stood on the field at the cut's live tick. `over`: the ride ended with the mark still on the list. */
function readOf(cut: Cut, alive: boolean, over: boolean): CutRead {
  if (cut.landed) return 'landed';
  if (cut.live === 0) return !alive ? 'felled' : over ? 'rideEnded' : 'broken';
  if (cut.on === 0) {
    const stood = cut.lastLive !== null && cut.lastLive.x === cut.knightAt.x && cut.lastLive.y === cut.knightAt.y;
    return stood ? 'wide' : 'left';
  }
  if (cut.onSafe === cut.on) return cut.safeOwn ? 'safeOwn' : 'safeOther';
  return 'unread';
}

/** One ride to the tick the level's first elite of the name is gone (or the level's end): a row for each elite of the name it saw. */
function ride(rider: BedRider, seed: number, view: number): { rows: Row[]; steps: number; stood: number; ended: boolean; levelTicks: number; viewAtStart: number } {
  const start: RunStart = { ...firstRideStart(data), keptAlive: true, fieldZoomStart: view };
  const sim = createSim(start, seed, 'computer', buildModules());
  const state = sim.state;
  const hurt = data.number('rider_hurt_radius_L');
  const rows = new Map<number, Row & { cutsOpen: Map<number, Cut>; onHim: boolean; hitThisCome: boolean }>();
  let steps = 0;
  let stood = 0;
  // Whose the last hit on the knight was: his own (an id of a row) or another body's.
  let lastFrom = -1;
  // The loop's bound: twice the level's own length in steps (a hand holds the clock, never so long).
  const levelTicks = Math.ceil(data.level(start.level).lengthS * data.stepHz);
  const most = 2 * levelTicks;
  let firstGone = false;
  while (state.run.end === null && steps < most && !firstGone) {
    const tickBefore = state.clock.tick;
    const report = sim.step(rider.inputs(state));
    steps += 1;
    const tick = state.clock.tick;
    const touchedBy = new Set<number>();
    for (const ev of report.events) {
      if (ev.type === 'attackBeat') {
        const row = rows.get(ev.id);
        if (row === undefined) continue;
        if (ev.beat === 'tell') { row.tells += 1; if (row.firstTell < 0) row.firstTell = tick; }
        if (ev.beat === 'strike') row.strikes += 1;
      } else if (ev.type === 'riderHit') {
        lastFrom = ev.from;
        const row = rows.get(ev.from);
        if (row === undefined) continue;
        row.hits[ev.attack] = (row.hits[ev.attack] ?? 0) + 1;
        if (ev.attack === TOUCH) { touchedBy.add(ev.from); continue; }
        // The cut it was: his mark of that name inside its live ticks, the oldest not yet landed.
        for (const cut of row.cutsOpen.values()) {
          if (cut.landed || cut.attack !== ev.attack || tick < cut.liveAt) continue;
          cut.landed = true;
          break;
        }
      }
    }
    if (tick === tickBefore) { stood += 1; continue; }
    const r = state.rider;
    const live = new Set<number>();
    for (const e of state.enemies) {
      if (e.form !== FORM || e.gone) continue;
      const def = bodyDef(data, e.body, e.form);
      if (def.name !== NAME) continue;
      live.add(e.id);
      let row = rows.get(e.id);
      if (row === undefined) {
        row = {
          id: e.id, came: tick, gone: -1, nearest: Infinity, inRange: 0, firstIn: -1, tells: 0, strikes: 0, firstTell: -1,
          cuts: { first: none(CUT_READS), second: none(CUT_READS) }, touch: none(TOUCH_READS), offBy: {}, comes: 0, comesHit: 0, hits: {},
          cutsOpen: new Map(), onHim: false, hitThisCome: false,
        };
        rows.set(e.id, row);
      }
      const d = hypot(e.pos.x - r.pos.x, e.pos.y - r.pos.y);
      if (d < row.nearest) row.nearest = d;
      // The range his first card asks before he may tell (the same reading as elite-boar-reach.test.ts).
      if (d <= def.cards[0]!.rangeL) { row.inRange += 1; if (row.firstIn < 0) row.firstIn = tick; }
      // His touch: the rider's own test of a body (takeHits: the centres no farther apart than the two radii).
      const on = d <= e.radius + hurt;
      if (on) {
        if (!row.onHim) { row.comes += 1; row.hitThisCome = false; }
        const read: TouchRead = touchedBy.has(e.id) ? 'hit'
          : !e.contact ? 'off'
            : tick < r.safetyUntil || tick < r.contactUntil ? (lastFrom === e.id ? 'safeOwn' : 'safeOther')
              : 'unread';
        row.touch[read] += 1;
        if (read === 'off') { const st = String(e.ai['st']); row.offBy[st] = (row.offBy[st] ?? 0) + 1; }
        if (read === 'hit' && !row.hitThisCome) { row.hitThisCome = true; row.comesHit += 1; }
      }
      row.onHim = on;
      // His marks: each followed from its first tick.
      for (const h of state.hazards) {
        if (h.owner !== 'enemies' || h.ownerId !== e.id) continue;
        let cut = row.cutsOpen.get(h.id);
        if (cut === undefined) {
          cut = {
            which: e.ai['cut'] === 1 ? 'second' : 'first', attack: h.attack, liveAt: h.liveAt, knightAt: { x: r.pos.x, y: r.pos.y },
            live: 0, on: 0, onSafe: 0, safeOwn: false, landed: false, lastLive: null,
          };
          row.cutsOpen.set(h.id, cut);
        }
        cut.liveAt = h.liveAt;
        if (h.phase !== 'live') continue;
        cut.live += 1;
        cut.lastLive = { x: r.pos.x, y: r.pos.y };
        if (!shapeTouchesRider(h.shape, r.prev, r.pos, hurt)) continue;
        cut.on += 1;
        if (tick < r.safetyUntil) { cut.onSafe += 1; cut.safeOwn = lastFrom === e.id; }
      }
    }
    for (const row of rows.values()) {
      if (row.gone < 0 && !live.has(row.id)) { row.gone = tick; firstGone = true; }
      // A cut whose mark is off the list has had its tale: read it.
      const stillThere = new Set<number>();
      for (const h of state.hazards) if (h.owner === 'enemies' && h.ownerId === row.id) stillThere.add(h.id);
      for (const [id, cut] of row.cutsOpen) {
        if (stillThere.has(id)) continue;
        row.cuts[cut.which][readOf(cut, row.gone < 0 || row.gone > cut.liveAt, false)] += 1;
        row.cutsOpen.delete(id);
      }
    }
  }
  // The cuts still on the list at the ride's last step.
  for (const row of rows.values()) {
    for (const cut of row.cutsOpen.values()) row.cuts[cut.which][readOf(cut, row.gone < 0 || row.gone > cut.liveAt, true)] += 1;
  }
  const out: Row[] = [...rows.values()].map(({ cutsOpen: _cutsOpen, onHim: _onHim, hitThisCome: _hitThisCome, ...row }) => row);
  return { rows: out, steps, stood, ended: state.run.end !== null, levelTicks, viewAtStart: fieldZoomStart(start, data) };
}

const PLACES = 3; // the digits a figure is printed to: the print's, not the game's
const brief = (row: Row): string => JSON.stringify({ ...row, nearest: Number(row.nearest.toFixed(PLACES)) });
const sum = (c: Record<string, number>): number => Object.values(c).reduce((a, b) => a + b, 0);
/** The cuts of a row that went live: every read but the three of a cut that never did. */
const wentLive = (c: Count<CutRead>): number => sum(c) - c.felled - c.rideEnded - c.broken;
const missed = (c: Count<CutRead>): number => c.left + c.wide + c.safeOwn + c.safeOther + c.unread;

describe('LOT LB, a measure: the elite Boar Raider\'s tells, strikes and touches on the first Ride\'s level, each miss read to its cause', () => {
  it.runIf(TWO_VIEWS)('the two views are two: the data\'s own start of the field\'s view is closer than the view of one (asked only where the data\'s start is not the view of one)', () => {
    expect(VIEW_OF_THE_DATA).toBeLessThan(VIEW_OF_ONE);
  });

  for (const [viewName, view] of VIEWS) for (const [who, make] of RIDERS) for (const seed of BED_SEEDS) {
    it(`${viewName}, the knight who ${who}, seed ${seed}: an elite ${NAME} comes by the level's own slot; every cut and every tick of touch is read; the figures are printed`, { timeout: RIDE_LIMIT_MS }, () => {
      const { rows, steps, stood, ended, levelTicks, viewAtStart } = ride(make(seed), seed, view);
      console.log(`LOT LB MEASURE  ${who}, seed ${seed}, view ${viewAtStart}: ${steps} steps (the clock stood on ${stood}), the level ${levelTicks} ticks${ended ? ', the ride ended' : ''}; ${rows.length > 0 ? rows.map(brief).join(' ') : 'no elite of the name came'}`);
      expect(viewAtStart, 'the ride stands on the view it names').toBe(view);
      expect(rows.length, 'an elite of the name came').toBeGreaterThan(0);
      for (const row of rows) {
        let landed = 0;
        for (const which of WHICH) {
          const c = row.cuts[which];
          expect(wentLive(c), `elite ${row.id}, the ${which} cuts: those that went live are those that landed and those that missed`).toBe(c.landed + missed(c));
          expect(c.unread, `elite ${row.id}, the ${which} cuts: no miss is unread`).toBe(0);
          landed += c.landed;
        }
        expect(row.touch.unread, `elite ${row.id}: no tick of touch is unread`).toBe(0);
        expect(row.hits[TOUCH] ?? 0, `elite ${row.id}: his hits by touch are the ticks read as a hit`).toBe(row.touch.hit);
        expect(sum(row.hits) - (row.hits[TOUCH] ?? 0), `elite ${row.id}: his hits by his marks are no fewer than the cuts that landed`).toBeGreaterThanOrEqual(landed);
        expect(row.comesHit, `elite ${row.id}: no more comings with a hit than comings`).toBeLessThanOrEqual(row.comes);
      }
    });
  }
});
