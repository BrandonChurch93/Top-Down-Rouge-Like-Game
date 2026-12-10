// The Armillary Countess's veteran trim, the Closing Rim Echo, ridden on the real loop (the report, LAND-7 2
// to 5: "UNKNOWN: the Countess's Closing Rim echo gate"; LAND-7 2: "The echo is absent after some Snares: its
// gate was not read").
//
// THE PLAN (game-plan/ENEMIES-elites.md):
//   l.468, her veteran trim: "Fairy Ring Snare adds a separately warned Closing Rim Echo outside the 1.40 L
//     ring so hugging its perimeter is punished."
//   l.479, the card's Changes: "Level 6 veteran trim adds Closing Rim Echo (...; elite-only secondary ring on
//     Countess's existing warning place): 0.20 s after S1, locks a separately warned hollow outer crimson ring
//     from 1.40 L to 2.10 L radius with a 0.85 s tell, ... 1 impact key (0.14 s active Graze pulse clipped at
//     walls, safe inside 1.40 L or outside 2.10 L ...)".
//   l.475, the Strike: "the 1.40 L marked disk pulses Graze once".
//   l.24: "Starting on Level 6 of each land, named elites appear in veteran trim".
//   game-plan/ENEMIES-behaviours.md l.37: "A tell starts only when the full hurt shape is readable".
//
// THE GATE, as the elites' hand has it (src/sim/enemies/elites/play.ts, its PICK under l.37: "a tell the
// window hides is as one its own check refused: none of its marks is laid"): the ring is told only where it
// lies whole in what the window shows on the tick it is due. This file reads the same of the state by the
// contract's own words (State.view, hudOverGround, the data's `mark_paint_outset_L`).
//
// THE HAND OF THE MEASURE, as tests/sim/boss/lords/ride-suite.ts has it: the real loop with every real module
// of the registry, on the bed's two seeds and the bed's window; the wave's clock is put one tick before the
// second the data gives her slot and the fights before it are marked done; the knight has not ridden those
// minutes, so LEVELS levels are given him through the real cards.gainXp, each hand answered by an input; his
// health is filled before every tick, AND SO IS HERS, so that his weapons do not fell her.
// THE TEST'S HAND ON THE SAFETY, said so: the rules hold a knight safe for `safety_after_hit_s` after a hit
// that landed (src/sim/rider/index.ts, ruling O13: "safetyUntil turns away every hit"), and a wave's body
// that has just hurt him so turns the ring's pulse away. MEASURED with the safety left as the rules run it,
// Dec 9, 2026: the rim knight was hurt by 1 ring of 4 and the inside knight by the disk on one seed of two.
// That is the rules at work and not the card, so the safety is put out before every tick here, and what is
// read is the card alone: where it hurts and where it does not. A hit is still one a pulse: the disk is live
// longer than a tick and the ring too, and each hurts once with no safety standing.
// The bed's rider steers him until she arrives; from that tick he is moved by his inputs alone, one of
// three ways:
//   - AWAY: he stands where he stood. She holds her band to him, so he is past the outer rim.
//   - RIM: when her Snare is told he rides into the ring's band on his own side of the disk, to the middle
//     of the part of it where his hurt circle (`rider_hurt_radius_L`) is clear of the disk, and stands
//     there: "hugging its perimeter".
//   - INSIDE: when her Snare is told he rides to the middle of the disk's radius on his own side and stands.
// THE CONTROL of the level: the RIM knight on the land's level under the veteran's on which she arrives
// first. She is plain there, no ring is told, and the rim does not hurt him: so it is the trim that punishes.
//
// THE GATE'S TWO BRANCHES, on the judged window `wide` of config/showcase.json (the window the stored tables
// of this land were ridden on; its view and its cap row are the app's own, through bots/levels-ride.ts's
// rideWindows and the app's window rule): the window is wider than tall and a strip of the HUD lies over its
// top, so the same ring is whole or not by where the knight stands. Two ways more, each to the middle of the
// ring's band:
//   - OVER: he rides to the rim straight over the disk's middle (nearer the window's top). The ring lies
//     under him, whole in the window: it is told and it punishes him.
//   - UNDER: he rides to the rim straight under the disk's middle. The ring reaches up past what the window
//     shows under the strip: it is not told, and the rim does not hurt him. This ride is ridden as many
//     steps as the OVER ride of its seed, and her tells in it are counted by their card and class.
// Which of the two a place is, this file does not say by a number: it reads the state on the tick the ring is
// due, as the bed's rides do.
//
// No number of the game is typed here: each time and length is asked of the data by its name.
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { hudOverGround, levelId, ticksOf } from '../../../src/sim/contract/index';
import type { Enemy, LevelId, SimEvent, State, Vec } from '../../../src/sim/contract/index';
import { eliteSlots } from '../../../src/sim/director/plan-of-level';
import { bodyId } from '../../../src/sim/enemies/bodies';
import { eliteNumber, eliteTrimOf } from '../../../src/sim/enemies/elites/reads';
import * as simIndex from '../../../src/sim/index';
import { STEER_GRID, buildModules, createSim } from '../../../src/sim/index';
import type { InputBody } from '../../../src/sim/index';
import { rideWindows } from '../../../bots/levels-ride';
import { appRule } from '../../bots/doubles';
import { read } from '../../bots/files';
import { AwayRider, BED_SEEDS, data, start } from '../../sim/integration/bed';
import { LA7_LOOP_MS } from './limits';
import { LAND_CODE, land } from './ride';

vi.setConfig({ testTimeout: LA7_LOOP_MS, hookTimeout: LA7_LOOP_MS });

/** The test's own choices, no numbers of the game: the levels given (ride-suite.ts's), the Snares a ride is ridden to. */
const LEVELS = 30;
const TIMES = 2;
const CAP_ROW = 'computer';
/** The judged window of config/showcase.json the gate's two branches are ridden on: its name, no number. */
const WIDE_NAME = 'wide';
const WIDE = (() => {
  const found = rideWindows(simIndex, { read }, data, appRule('tests/lands/la7/countess-echo.test.ts')).find((w) => w.name === WIDE_NAME);
  if (found === undefined) throw new Error(`config/showcase.json names no window ${WIDE_NAME}`);
  return found;
})();
const SAY = process.env['LA7_SAY'] !== undefined;

const ELITE = 'Armillary Countess';
const SNARE = `Fairy Ring Snare, ${ELITE}`;
/** The card's name as the rules say it in a beat and in a hit: the heading before its comma. */
const ATTACK = SNARE.slice(0, SNARE.indexOf(','));
const BODY = bodyId(data, LAND_CODE, ELITE);
const TRIM = (() => {
  const trim = eliteTrimOf(SNARE);
  if (trim === null) throw new Error(`the data names no veteran trim of "${SNARE}"`);
  return trim;
})();
/** The card's own disk and the trim's ring, each by its name in the data. */
const REACH = eliteNumber(SNARE, 'reach_L');
const INNER = TRIM.n('trimInner_L');
const OUTER = TRIM.n('trimOuter_L');
const AFTER = ticksOf(TRIM.n('trimAfter_s'));
const TELL = ticksOf(TRIM.n('trimTell_s'));
const LIVE = ticksOf(TRIM.n('trimStrike_s'));
const VETERAN_FROM = data.number('elite_veteran_from_level');
const PAINT = data.number('mark_paint_outset_L');
/** Where the knight stands to the disk's middle, and how near his place is near enough: parts of the card's own lengths. */
/** The rules hurt the knight where a shape reaches the circle of his hurt radius (the data's name). */
const HURT = data.number('rider_hurt_radius_L');
/**
 * The rim: the middle of the part of the ring's band in which his hurt circle is clear of the disk, so that
 * what hurts him there is the ring alone. (MEASURED Dec 9, 2026 at the middle of the whole band: the disk's
 * pulse reached a knight who had stopped a little inside it.)
 */
const RIM_L = (INNER + HURT + OUTER) / 2;
const INSIDE_L = INNER / 2;
const SLACK_L = (OUTER - INNER - HURT) / 4;

type Way = 'away' | 'rim' | 'inside' | 'over' | 'under';
/** The window of a ride: the bed's square, or the judged window `wide`. */
type Win = 'bed' | 'wide';

/** Where a ride meets her: the level, and the second of the wave's clock the data gives her slot. */
interface Meeting {
  level: LevelId;
  atS: number;
}

/** The land's level, of the veteran's levels or of those under them, on which she arrives first by the data. */
function meeting(veteran: boolean): Meeting {
  let best: Meeting | null = null;
  for (const row of land.levels) {
    if ((row.level >= VETERAN_FROM) !== veteran) continue;
    const level = levelId({ land: land.number, level: row.level });
    const of = data.level(level);
    const slot = eliteSlots(data, of).findIndex((s) => s.body === BODY);
    const atS = slot < 0 ? undefined : of.eliteTimesS[slot];
    if (atS !== undefined && (best === null || atS < best.atS)) best = { level, atS };
  }
  if (best === null) throw new Error(`no level of land ${land.number} ${veteran ? 'from' : 'under'} level ${VETERAN_FROM} holds the ${ELITE}`);
  return best;
}
const VETERAN = meeting(true);
const PLAIN = meeting(false);

interface Ring {
  told: number;
  liveAt: number;
  endAt: number;
  x: number;
  y: number;
  rInner: number;
  rOuter: number;
  cls: string;
  clip: string | null;
}
interface Snare {
  /** The disk: the tick it was told, the tick of its pulse (S1), the tick it ended; its middle and radius. */
  told: number;
  struck: number;
  ended: number;
  x: number;
  y: number;
  r: number;
  /** Where the knight stood when it was told. */
  from: Vec;
  /** On the tick the ring is due: whether she lived, and whether the ring would lie whole in the window. */
  lived: boolean | null;
  whole: boolean | null;
  /** The same reading one tick earlier: the window as the step of the due tick found it. */
  wholeBefore: boolean | null;
  ring: Ring | null;
  /** The knight's hits by the card: in the disk's live ticks, in the ring's, and how far he was from the middle at each span's first tick. */
  byDisk: number;
  byRing: number;
  atDisk: number | null;
  atRing: number | null;
}
interface Ride {
  seed: number;
  level: LevelId;
  way: Way;
  win: Win;
  steps: number;
  arrived: number;
  veteran: boolean;
  snares: Snare[];
  /** The classes of his hits by the card, and those that fell in no span of a Snare. */
  classes: string[];
  hits: number[];
  stray: number;
  /** Her tells from her arrival on, counted by the attack's name and the beat's class. */
  tells: Record<string, number>;
}

const steer = (x: number, y: number): InputBody[] => {
  const d = Math.hypot(x, y);
  // `+ 0`: no minus zero goes into an input (as the bed's riders have it).
  return d > 0 ? [{ type: 'steer', x: Math.round((x / d) * STEER_GRID) + 0, y: Math.round((y / d) * STEER_GRID) + 0 }] : [{ type: 'steer', x: 0, y: 0 }];
};

/** The first tick after the span in which a Snare's ring is, or would be, live. */
const spanEnd = (s: Snare): number => s.struck + AFTER + TELL + LIVE;

/** The knight's inputs once she has come; null where the bed's rider answers (a hand). */
function inputs(state: State, way: Way, snare: Snare | undefined): InputBody[] | null {
  if (state.run.overlay !== null) return null;
  if (way === 'away' || snare === undefined || state.clock.tick >= spanEnd(snare)) return steer(0, 0);
  const at = state.rider.pos;
  if (way === 'over' || way === 'under') {
    // The window's top is the lesser y (State.view: the strip is counted down from y - h / 2).
    const to = { x: snare.x, y: snare.y + (way === 'over' ? -RIM_L : RIM_L) };
    return Math.hypot(to.x - at.x, to.y - at.y) > SLACK_L ? steer(to.x - at.x, to.y - at.y) : steer(0, 0);
  }
  const reach = way === 'rim' ? RIM_L : INSIDE_L;
  const d = Math.hypot(snare.from.x - snare.x, snare.from.y - snare.y);
  const to = { x: snare.x + ((snare.from.x - snare.x) / d) * reach, y: snare.y + ((snare.from.y - snare.y) / d) * reach };
  return Math.hypot(to.x - at.x, to.y - at.y) > SLACK_L ? steer(to.x - at.x, to.y - at.y) : steer(0, 0);
}

/**
 * The ring round a middle lies whole in what the window shows now (ENEMIES-behaviours.md l.37, "the full hurt
 * shape is readable"): its box with the paint's outset inside the view, under the top strip, under no part of
 * the HUD that lies over the ground.
 */
function wholeInWindow(state: State, x: number, y: number): boolean {
  const v = state.view;
  const top = v.y - v.h / 2 + (v.base.hudTop ?? 0) * v.zoom;
  const reach = OUTER + PAINT;
  if (x - reach < v.x - v.w / 2 || x + reach > v.x + v.w / 2 || y - reach < top || y + reach > v.y + v.h / 2) return false;
  return hudOverGround(state).every((p) => !(x + reach > p.x && x - reach < p.x + p.w && y + reach > p.y && y - reach < p.y + p.h));
}

/**
 * One ride. `steps`: where given, the ride is ridden that many steps (or till she is gone) and does not end
 * at the Snares this file rides to.
 */
function ride(at: Meeting, seed: number, way: Way, win: Win, steps: number | null): Ride {
  const { level } = at;
  const row = data.level(level);
  const sim = win === 'wide'
    ? createSim({ ...start, level, firstRun: false, view: { ...WIDE.view } }, seed, WIDE.capRow, buildModules())
    : createSim({ ...start, level, firstRun: false }, seed, CAP_ROW, buildModules());
  for (let i = 0; i < LEVELS; i += 1) sim.modules.cards.gainXp(sim.state, sim.ctx, sim.modules.cards.xpForNextLevel(sim.state, sim.ctx), 'test');
  const state = sim.state;
  // The wave's clock is put one tick before her slot and the fights before it are marked done (ride-suite.ts's hand).
  state.fightsDone = row.fights.map((_, i) => i).filter((i) => row.fights[i]!.atS < at.atS);
  state.clock.wave = ticksOf(at.atS) - 1;
  const bed = new AwayRider(seed, 'far');
  const out: Ride = { seed, level, way, win, steps: 0, arrived: -1, veteran: false, snares: [], classes: [], hits: [], stray: 0, tells: {} };
  const seen = new Set<number>();
  let id = -1;
  // The guard of the ride: the level's own length.
  const cap = ticksOf(row.lengthS);
  while (state.run.end === null && out.steps < (steps ?? cap)) {
    state.rider.hp = state.rider.maxHp;
    // THE TEST'S HAND: no safety after a hit stands from one tick to the next (a hit of the card that an
    // earlier hit of a wave's body turned away would say nothing of the card).
    state.rider.safetyUntil = 0;
    // THE TEST'S HAND: she is not felled; her health is filled before every tick, as his is.
    const held = id < 0 ? undefined : state.enemies.find((e) => e.id === id && !e.gone);
    if (held !== undefined) held.hp = held.maxHp;
    const last = out.snares[out.snares.length - 1];
    const events: readonly SimEvent[] = sim.step((id >= 0 ? inputs(state, way, last) : null) ?? bed.inputs(state)).events;
    out.steps += 1;
    const tick = state.clock.tick;
    for (const e of events) {
      if (e.type === 'eliteArrived' && e.body === BODY && id < 0) {
        id = e.id;
        out.arrived = tick;
        out.veteran = e.veteran === true;
      }
      if (e.type === 'attackBeat' && e.id === id && e.beat === 'tell') {
        const said = `${e.attack}, ${e.class}`;
        out.tells[said] = (out.tells[said] ?? 0) + 1;
      }
      if (e.type === 'riderHit' && e.from === id && e.attack === ATTACK) {
        out.classes.push(e.class);
        out.hits.push(tick);
        const disk = out.snares.find((s) => tick >= s.struck && tick < s.ended);
        const ring = out.snares.find((s) => s.ring !== null && tick >= s.ring.liveAt && tick < s.ring.endAt);
        if (disk !== undefined) disk.byDisk += 1;
        else if (ring !== undefined) ring.byRing += 1;
        else out.stray += 1;
      }
    }
    if (id < 0) continue;
    const her: Enemy | undefined = state.enemies.find((e) => e.id === id && !e.gone);
    for (const h of state.hazards) {
      if (h.ownerId !== id || h.card !== SNARE || seen.has(h.id)) continue;
      seen.add(h.id);
      // The card's disk is the circle of its reach (the neutral circles of the births are smaller); its ring is the trim's.
      if (h.shape.kind === 'circle' && h.shape.r === REACH) {
        out.snares.push({
          told: tick, struck: h.liveAt, ended: h.endAt, x: h.shape.x, y: h.shape.y, r: h.shape.r, from: { x: state.rider.pos.x, y: state.rider.pos.y },
          lived: null, whole: null, wholeBefore: null, ring: null, byDisk: 0, byRing: 0, atDisk: null, atRing: null,
        });
      } else if (h.shape.kind === 'ring') {
        const of = out.snares[out.snares.length - 1];
        if (of === undefined || of.ring !== null) throw new Error(`a ring of "${SNARE}" at tick ${tick} follows no Snare of this ride`);
        of.ring = { told: tick, liveAt: h.liveAt, endAt: h.endAt, x: h.shape.x, y: h.shape.y, rInner: h.shape.rInner, rOuter: h.shape.rOuter, cls: h.class, clip: h.clip ?? null };
      }
    }
    const now = out.snares[out.snares.length - 1];
    if (now !== undefined) {
      const away = Math.hypot(state.rider.pos.x - now.x, state.rider.pos.y - now.y);
      if (tick === now.struck) now.atDisk = away;
      if (tick === now.struck + AFTER - 1) now.wholeBefore = wholeInWindow(state, now.x, now.y);
      if (tick === now.struck + AFTER) {
        now.lived = her !== undefined;
        now.whole = wholeInWindow(state, now.x, now.y);
      }
      if (tick === now.struck + AFTER + TELL) now.atRing = away;
      if (steps === null && out.snares.length >= TIMES && tick >= spanEnd(now)) break;
    }
    if (her === undefined) break;
  }
  if (SAY) console.log(JSON.stringify(out));
  return out;
}

const SEEDS = BED_SEEDS.map((seed) => ({ seed, name: `seed ${seed}` }));
const RIDES = new Map<string, Ride>();
const key = (at: Meeting, seed: number, way: Way, win: Win): string => `${at.level} ${seed} ${way} ${win}`;
const ridden = (at: Meeting, seed: number, way: Way, win: Win = 'bed', steps: number | null = null): Ride => {
  const k = key(at, seed, way, win);
  const had = RIDES.get(k);
  if (had !== undefined) return had;
  const made = ride(at, seed, way, win, steps);
  RIDES.set(k, made);
  return made;
};

describe(`the veteran Countess's Closing Rim Echo on the real loop, ${VETERAN.level} (ENEMIES-elites.md l.479, l.468, l.24)`, () => {
  beforeAll(() => {
    for (const { seed } of SEEDS) for (const way of ['away', 'rim', 'inside'] as const) ridden(VETERAN, seed, way);
  });

  describe.each(SEEDS)('$name', ({ seed }) => {
    it('she arrives in veteran trim and her Snare is struck the times this file rides to, whichever way the knight rides', () => {
      for (const way of ['away', 'rim', 'inside'] as const) {
        const r = ridden(VETERAN, seed, way);
        expect(r.veteran, `${way}: veteran`).toBe(true);
        expect(r.snares.length, `${way}: Snares told`).toBe(TIMES);
        for (const s of r.snares) expect(s.lived, `${way}: she lives when the ring of the Snare of tick ${s.told} is due`).toBe(true);
      }
    });

    it('each Snare is followed by its ring: told the trim\'s time after S1, for the trim\'s tell, live the trim\'s strike', () => {
      for (const s of ridden(VETERAN, seed, 'away').snares) {
        expect(s.ring, `the Snare of tick ${s.told}`).not.toBeNull();
        expect(s.ring!.told - s.struck).toBe(AFTER);
        expect(s.ring!.liveAt - s.ring!.told).toBe(TELL);
        expect(s.ring!.endAt - s.ring!.liveAt).toBe(LIVE);
      }
    });

    it('the ring lies round the disk\'s own middle, from the disk\'s rim to the trim\'s outer rim, of the trim\'s class, clipped at walls', () => {
      for (const s of ridden(VETERAN, seed, 'away').snares) {
        expect({ x: s.ring!.x, y: s.ring!.y }).toEqual({ x: s.x, y: s.y });
        expect(s.ring!.rInner).toBe(s.r);
        expect(s.ring!.rInner).toBe(INNER);
        expect(s.ring!.rOuter).toBe(OUTER);
        expect(s.ring!.cls).toBe(TRIM.cls);
        expect(s.ring!.clip).toBe('walls');
      }
    });

    it('the gate: a ring is told where it lies whole in the window on the tick it is due, and only there (ENEMIES-behaviours.md l.37)', () => {
      // The knight who stands: the window does not move in the step, so this file's reading is the hand's.
      for (const s of ridden(VETERAN, seed, 'away').snares) expect(s.ring !== null, `the Snare of tick ${s.told}`).toBe(s.whole);
    });

    it('safe outside the outer rim: the knight who stands past it is not hurt by the card', () => {
      const r = ridden(VETERAN, seed, 'away');
      for (const s of r.snares) {
        expect(s.atRing!).toBeGreaterThan(OUTER + HURT);
        expect({ byDisk: s.byDisk, byRing: s.byRing }).toEqual({ byDisk: 0, byRing: 0 });
      }
      expect(r.stray).toBe(0);
    });

    it('hugging its perimeter is punished: the knight on the rim is clear of the disk\'s pulse and is hurt once by each ring, by its class', () => {
      const r = ridden(VETERAN, seed, 'rim');
      for (const s of r.snares) {
        expect(s.ring, `the Snare of tick ${s.told}`).not.toBeNull();
        expect(s.atDisk!).toBeGreaterThan(s.r + HURT);
        expect(s.atRing!).toBeGreaterThan(INNER);
        expect(s.atRing!).toBeLessThan(OUTER);
        expect({ byDisk: s.byDisk, byRing: s.byRing }).toEqual({ byDisk: 0, byRing: 1 });
      }
      expect(r.classes).toEqual(r.snares.map(() => TRIM.cls));
      expect(r.stray).toBe(0);
    });

    it('safe inside the disk: the knight who rides in takes the disk\'s one pulse and is not hurt by the ring', () => {
      const r = ridden(VETERAN, seed, 'inside');
      for (const s of r.snares) {
        expect(s.ring, `the Snare of tick ${s.told}`).not.toBeNull();
        expect(s.atDisk!).toBeLessThan(s.r);
        expect(s.atRing!).toBeLessThan(INNER - HURT);
        expect({ byDisk: s.byDisk, byRing: s.byRing }).toEqual({ byDisk: 1, byRing: 0 });
      }
      expect(r.stray).toBe(0);
    });
  });
});

describe(`THE CONTROL: the plain Countess, ${PLAIN.level}, the knight on the rim (ENEMIES-elites.md l.24, l.479)`, () => {
  beforeAll(() => {
    for (const { seed } of SEEDS) ridden(PLAIN, seed, 'rim');
  });

  it.each(SEEDS)('$name: she is no veteran, no ring is told after a Snare, and the rim does not hurt him', ({ seed }) => {
    const r = ridden(PLAIN, seed, 'rim');
    expect(r.veteran).toBe(false);
    expect(r.snares.length).toBe(TIMES);
    for (const s of r.snares) {
      expect(s.lived).toBe(true);
      expect(s.ring).toBeNull();
      expect(s.atDisk!).toBeGreaterThan(s.r + HURT);
      expect(s.atRing!).toBeGreaterThan(INNER);
      expect(s.atRing!).toBeLessThan(OUTER);
      expect({ byDisk: s.byDisk, byRing: s.byRing }).toEqual({ byDisk: 0, byRing: 0 });
    }
    expect(r.stray).toBe(0);
  });
});

describe(`THE GATE'S TWO BRANCHES on the window ${WIDE_NAME}, ${VETERAN.level} (ENEMIES-behaviours.md l.37; ENEMIES-elites.md l.479)`, () => {
  const over = (seed: number): Ride => ridden(VETERAN, seed, 'over', 'wide');
  /** The UNDER ride is as many steps long as the OVER ride of its seed. */
  const under = (seed: number): Ride => ridden(VETERAN, seed, 'under', 'wide', over(seed).steps);
  beforeAll(() => {
    for (const { seed } of SEEDS) under(seed);
  });

  it('the window is wider than tall and is not the bed\'s', () => {
    expect(WIDE.view.w).toBeGreaterThan(WIDE.view.h);
    expect(WIDE.view.w).not.toBe(start.view.w);
  });

  describe.each(SEEDS)('$name', ({ seed }) => {
    it('she arrives in veteran trim and lives when each ring is due; OVER meets the Snares this file rides to, UNDER at least the one he rides under', () => {
      for (const r of [over(seed), under(seed)]) {
        expect(r.veteran, `${r.way}: veteran`).toBe(true);
        for (const s of r.snares) expect(s.lived, `${r.way}: she lives when the ring of the Snare of tick ${s.told} is due`).toBe(true);
      }
      expect(over(seed).snares.length).toBe(TIMES);
      expect(under(seed).snares.length).toBeGreaterThan(0);
    });

    it('the gate: a ring is told where it lies whole in the window on the tick it is due, and only there, both ways', () => {
      for (const r of [over(seed), under(seed)]) {
        for (const s of r.snares) {
          // The knight rides here, and the window with him: the reading is asked on the due tick and on the one before.
          expect(s.wholeBefore, `${r.way}: the Snare of tick ${s.told}, the two readings`).toBe(s.whole);
          expect(s.ring !== null, `${r.way}: the Snare of tick ${s.told}`).toBe(s.whole);
        }
      }
    });

    it('OVER the disk the ring is whole in the window: it is told, and the knight on the rim is hurt once by each ring, by its class', () => {
      const r = over(seed);
      for (const s of r.snares) {
        expect(s.whole, `the Snare of tick ${s.told}`).toBe(true);
        expect(s.ring, `the Snare of tick ${s.told}`).not.toBeNull();
        expect(s.atDisk!).toBeGreaterThan(s.r + HURT);
        expect(s.atRing!).toBeGreaterThan(INNER);
        expect(s.atRing!).toBeLessThan(OUTER);
        expect({ byDisk: s.byDisk, byRing: s.byRing }).toEqual({ byDisk: 0, byRing: 1 });
      }
      expect(r.classes).toEqual(r.snares.map(() => TRIM.cls));
      expect(r.stray).toBe(0);
    });

    it('UNDER the disk the window hides a part of the ring: it is not told, and the knight on the rim is not hurt by the card', () => {
      const r = under(seed);
      // The Snare he rides under: the first.
      const s = r.snares[0]!;
      expect(s.whole).toBe(false);
      expect(s.ring).toBeNull();
      expect(s.atDisk!).toBeGreaterThan(s.r + HURT);
      expect(s.atRing!).toBeGreaterThan(INNER);
      expect(s.atRing!).toBeLessThan(OUTER);
      expect({ byDisk: s.byDisk, byRing: s.byRing }).toEqual({ byDisk: 0, byRing: 0 });
      expect(r.stray).toBe(0);
    });
  });
});
