// The measure of the knight who never moves (bots/stand-ride.ts; the lead's order of Dec 6, 2026, 7:54 AM MT).
// What a test can hold of a measure is that it measures what it says: the standing knight is never moved, the
// one on the circle is; a ride is the same ride twice; the hits it counts keep the rhythm the data sets; the
// table counts as the rides say. The figures of the measure themselves (how soon he falls) are the game's of the
// day and are typed nowhere: every expected number is read from the data, from the model's file or computed
// from the test's own rides. The rides are of the real loop, in the app's own view (tests/bots/doubles.ts,
// appRule), at every start of the field's view the measure rides (the data's own and the widest a ride may carry).
import { describe, expect, it } from 'vitest';
import * as simIndex from '../../src/sim/index';
import { GATE_LEVEL, GATE_SEEDS } from '../../bots/command';
import type { CommandIo, SimApi } from '../../bots/command';
import { levelsSetup, rideWindows } from '../../bots/levels-ride';
import { MODEL_FILE, readModelSeeds } from '../../bots/plan';
import { CAPTION_SETTING, READ_AT_S, STAND_USAGE, STAND_WAYS, WATCH_S, parseStandArgs, standRide, standTable, standZooms } from '../../bots/stand-ride';
import type { StandRide } from '../../bots/stand-ride';
import { appRule } from './doubles';
import { LEVEL_ID, data, read } from './files';
import { LOOP_MS, PACK_MS } from './limits';

const sim = simIndex as unknown as SimApi;
const io: CommandIo = { read, write: () => {} };
const rule = appRule();
const setup = levelsSetup(sim, io, 'none', undefined, 'test', rule);
const windows = rideWindows(sim, io, data, rule);
const seed = readModelSeeds(read(MODEL_FILE)).value.from;
const zooms = standZooms(setup);
const [STILL, CIRCLE] = STAND_WAYS;
/** The rides of the standing knight, one a start of the view, made once: the first window, the model's first seed. */
const stills = new Map<number, StandRide>();
const still = (zoom: number): StandRide => {
  let ride = stills.get(zoom);
  if (!ride) stills.set(zoom, (ride = standRide(setup, LEVEL_ID, windows[0]!, seed, STILL, zoom)));
  return ride;
};

describe('the knight who never moves', () => {
  it('rides the data\'s own start of the view and the widest a ride may carry', () => {
    expect(zooms[0]).toBe(data.number('field_zoom_start'));
    expect(zooms.at(-1)).toBe(Math.max(...(data.numbers('field_zoom_start_choices') as number[])));
  }, PACK_MS);

  it.each(zooms)('at a start of %s he is never moved, and his health is read at every second asked', (zoom) => {
    const ride = still(zoom);
    expect(ride.moved).toBe(false);
    expect(ride.steps).toBeGreaterThan(0);
    expect(ride.zoom).toBe(zoom);
    expect(ride.healthAt).toHaveLength(READ_AT_S.length);
    for (const share of ride.healthAt) {
      expect(share).toBeGreaterThanOrEqual(0);
      expect(share).toBeLessThanOrEqual(1);
    }
    // A second he did not live to: no health; and a fall is inside the watch.
    if (ride.deathS !== null) {
      expect(ride.fell).toBe(true);
      expect(ride.deathS).toBeLessThanOrEqual(WATCH_S);
      READ_AT_S.forEach((s, at) => {
        if (s > ride.deathS!) expect(ride.healthAt[at]).toBe(0);
      });
    }
  }, LOOP_MS);

  it.each(zooms)('at a start of %s the same ride is the same twice', (zoom) => {
    expect(standRide(setup, LEVEL_ID, windows[0]!, seed, STILL, zoom)).toEqual(still(zoom));
  }, LOOP_MS);

  it.each(zooms)('at a start of %s no two hits on him come nearer than the safety after a hit (game-plan/BALANCE.md, `safety_after_hit_s`)', (zoom) => {
    const ride = still(zoom);
    const hits = Object.values(ride.by).reduce((sum, of) => sum + of.hits, 0);
    // The measure has something to say only of a knight who was hit more than once: the first wave reaches him.
    expect(hits).toBeGreaterThan(1);
    expect(ride.firstHitS).not.toBeNull();
    expect(ride.leastGapS!).toBeGreaterThanOrEqual(data.number('safety_after_hit_s'));
  }, LOOP_MS);

  it('the knight on the slow circle is moved, in the same view from the same seed', () => {
    const ride = standRide(setup, LEVEL_ID, windows[0]!, seed, CIRCLE, zooms[0]!);
    expect(ride.moved).toBe(true);
    expect(ride.way).toBe(CIRCLE);
    expect(ride.healthAt).toHaveLength(READ_AT_S.length);
  }, LOOP_MS);
});

describe('the table of the measure', () => {
  const captionS = data.number(CAPTION_SETTING);
  /** A made-up ride: the test's own figures, set about the caption's time of the data. */
  const made = (seedOf: number, firstHitS: number | null, deathS: number | null): StandRide => ({
    window: windows[0]!.name, seed: seedOf, way: STILL, zoom: zooms[0]!, fell: deathS !== null, deathS, firstHitS, leastGapS: null,
    healthAt: READ_AT_S.map(() => (deathS === null ? 1 : 0)), kills: 0, runLevel: 1, firstCard: null, by: {}, moved: false, steps: 1,
  });

  it('counts the falls and the first hits that land before the caption of the first lesson is out', () => {
    const rides = [made(seed, captionS / 2, captionS), made(seed + 1, captionS * 2, null), made(seed + 2, null, null), made(seed + 3, captionS / 2, captionS * 2)];
    const early = rides.filter((ride) => ride.firstHitS !== null && ride.firstHitS < captionS).length;
    const fell = rides.filter((ride) => ride.fell).length;
    const text = standTable(rides, LEVEL_ID, captionS);
    const row = text.split('\n').find((line) => line.startsWith(`| ${zooms[0]} | ${STILL} | ${windows[0]!.name} |`));
    expect(row).toBeDefined();
    const cells = row!.split('|').map((cell) => cell.trim());
    expect(cells).toContain(`${fell} of ${rides.length}`);
    expect(cells.at(-2)).toBe(`${early} of ${rides.length}`);
    expect(text).toContain(CAPTION_SETTING);
    expect(text).toContain(LEVEL_ID);
  }, PACK_MS);

  it('the command takes the gate\'s level and seeds when none is named, and refuses a strange word', () => {
    const args = parseStandArgs([]);
    expect(args).toEqual({ level: GATE_LEVEL, seeds: GATE_SEEDS, ways: [...STAND_WAYS], out: null });
    expect(parseStandArgs(['--ways', CIRCLE, '--seeds', String(windows.length)])).toMatchObject({ ways: [CIRCLE], seeds: windows.length });
    expect(() => parseStandArgs(['--ways', 'gallop'])).toThrow(STAND_USAGE);
    expect(() => parseStandArgs(['--seeds', 'none'])).toThrow(STAND_USAGE);
    expect(() => parseStandArgs(['--gallop'])).toThrow(STAND_USAGE);
  }, PACK_MS);

  it('writes the falls under their own head, where the falls, the hits and the early first hits all differ', () => {
    const rides = [made(seed, captionS / 2, captionS), made(seed + 1, captionS / 2, null), made(seed + 2, captionS * 2, null), made(seed + 3, null, null)];
    const fell = rides.filter((ride) => ride.fell).length;
    const hit = rides.filter((ride) => ride.firstHitS !== null).length;
    const early = rides.filter((ride) => ride.firstHitS !== null && ride.firstHitS < captionS).length;
    const counts = [fell, hit, early, rides.length];
    expect(new Set(counts).size).toBe(counts.length);
    const [head, , row] = standTable(rides, LEVEL_ID, captionS).split('\n').filter((line) => line.startsWith('|')).map((line) => line.split('|').map((cell) => cell.trim()));
    expect(row![head!.indexOf('Fell')]).toBe(`${fell} of ${rides.length}`);
  }, PACK_MS);
});
