// THE SKIRMISHER'S SHOTS SAY WHERE THEY LEFT THEIR SHOOTER AND HOW FAR THEY HAVE FLOWN (the lead's row for T53,
// Dec 6, 2026, 8:25 AM MT: "Hazard.mouth and Hazard.flown on your shots"; the contract's T49,
// src/sim/contract/types.ts, Hazard.mouth: "a travelling shot's mouth, the place it left its maker, in L. Its
// maker writes it ONCE, on the tick of the release, and never moves it"; Hazard.flown: "the length of the way
// behind a travelling shot, in L, from its mouth along the path it flew ...: nought at the release, and its
// maker adds each tick's step on the tick it lays the shot again"; and its T51 sentence, which end: "`flown`
// is the way from the mouth to the first end of the piece laid on that tick (the place of `prev`), not to the
// shot's place now. So it is nought on the tick of the release, whose piece runs from the mouth; on the last
// tick it is the line's length less the last step").
// The maker is the Skirmisher's hand (src/sim/enemies/skirmisher.ts, `release` and `tick`): the Single Bolt, the
// elite's Fan Shot and the Venom Toad's glob (game-plan/ENEMIES-behaviours.md l.242 to l.270), each a hazard
// laid live at its release as the piece of its line flown on that tick, and laid again on every tick after.
// The lines of the tell (the elite's rays) are marks on the ground and owe neither word.
//
// One clause, one test. Every number is the data's: the cards' measures by their names
// (src/sim/enemies/reads.ts). The view is not asked here: the bed is laid at a view of 1 by name.
import { describe, expect, it } from 'vitest';
import { atan2, hypot } from '../../../src/core/math';
import { shotStrays, solidCapsule } from '../../../src/sim/contract/index';
import type { Barrier, Enemy, EnemyForm, Hazard, Vec } from '../../../src/sim/contract/index';
import { keysOf } from '../../../src/sim/enemies/hand';
import { cardOf, num } from '../../../src/sim/enemies/reads';
import { skirmisher } from '../../../src/sim/enemies/skirmisher';
import { VIEW_OF_ONE } from './driver';
import { makeHandBed } from './handbed';
import type { HandBed } from './handbed';

/**
 * The time limit of every test of this file, in the machine's milliseconds: a named number of its own. These
 * tests ride the hands' bed for one attack each and read no carried file. No number of the game.
 */
const FILE_MS = 120_000;
/** How near two lengths are to be the same, in decimal places: a bound of the arithmetic, no number of the game. */
const PLACES = 9;

const BOLT = 'Single Bolt, Skirmisher';
const FAN = 'Fan Shot, elite Skirmisher';
const RIDGES = 'Sand Ridges, LA4 Flanker, Heavy Shieldbearer and Charger';
/** The ridge's two lengths, off its card's Tell (l.562). */
const [RIDGE_LONG, RIDGE_THICK] = cardOf(RIDGES).fields['Tell']!.measures.filter((m) => m.unit === 'L').map((m) => m.value) as [number, number];
const REACH = num(BOLT, 'shotReach_L');
/** The middle of the FireBand. */
const MID = (num(BOLT, 'rangeFrom_L') + num(BOLT, 'range_L')) / 2;

function bedWith(form: EnemyForm, land = 'LA1', name = 'Brigand Crossbowman'): { bed: HandBed; e: Enemy } {
  const bed = makeHandBed([skirmisher], undefined, VIEW_OF_ONE);
  bed.rider({ x: 0, y: 0 });
  const e = bed.put(land, name, form, { x: MID, y: 0 });
  return { bed, e };
}

const shotsOf = (bed: HandBed, e: Enemy): Hazard[] => bed.hazardsOf(e).filter((h) => h.own['hand'] === 'skirmisher.shot');
const way = (a: Vec, b: Vec): number => hypot(b.x - a.x, b.y - a.y);

/** One tick of one shot as the watch read it. */
interface Said { tick: number; phase: Hazard['phase']; mouth: Vec | undefined; flown: number | undefined; prev: Vec | undefined; first: Vec; tip: Vec }
/** A flight: where the shooter stood at the release, the release's tick, each shot's ticks by its id, and the hazards that strayed. */
interface Flight { bed: HandBed; e: Enemy; stood: Vec; releaseAt: number; said: Map<number, Said[]>; strays: number[]; tellSaid: { mouth: unknown; flown: unknown }[] }

/**
 * A body's attack from its tell to the last tick a shot of it is in the list, the rider ridden off the line
 * at the release (so no shot ends on him) unless he is to stand. `ridge`: a ridge that stops shots, raised
 * at the release across the way to the rider.
 */
function fly(form: EnemyForm, o: { land?: string; name?: string; ridge?: boolean; stand?: boolean } = {}): Flight {
  const { bed, e } = bedWith(form, o.land, o.name);
  const k = keysOf(e);
  const tellSaid: { mouth: unknown; flown: unknown }[] = [];
  const strays: number[] = [];
  const read = (): void => {
    for (const h of bed.state.hazards) if (shotStrays(h)) strays.push(h.id);
  };
  expect(bed.until(() => {
    read();
    if (k.st === 'tell') for (const h of bed.hazardsOf(e)) tellSaid.push({ mouth: h.mouth, flown: h.flown });
    return k.st === 'strike';
  })).toBe(true);
  const stood = { x: e.pos.x, y: e.pos.y };
  const releaseAt = bed.state.clock.tick;
  if (o.stand !== true) bed.rider({ x: 0, y: REACH });
  if (o.ridge === true) {
    const at = { x: MID / 2, y: 0 };
    const across = atan2(-1, 0);
    const ridge: Barrier = { id: 1, class: 'barrier', shape: solidCapsule(at.x, at.y, RIDGE_LONG, RIDGE_THICK, across), until: Number.MAX_SAFE_INTEGER, owner: 'enemies', stopsShots: true };
    bed.state.field.barriers = [ridge];
  }
  const said = new Map<number, Said[]>();
  const note = (): boolean => {
    read();
    const shots = shotsOf(bed, e);
    for (const h of shots) {
      if (h.shape.kind !== 'capsule') continue;
      const row: Said = { tick: bed.state.clock.tick, phase: h.phase, mouth: h.mouth, flown: h.flown, prev: h.prev, first: { x: h.shape.x0, y: h.shape.y0 }, tip: { x: h.shape.x1, y: h.shape.y1 } };
      const rows = said.get(h.id);
      if (rows) rows.push(row);
      else said.set(h.id, [row]);
    }
    return shots.length === 0;
  };
  note();
  expect(bed.until(note)).toBe(true);
  return { bed, e, stood, releaseAt, said, strays, tellSaid };
}

/** The ticks a shot was live, in order. */
const live = (rows: Said[]): Said[] => rows.filter((r) => r.phase === 'live');

describe('a Single Bolt says its mouth and its way flown', () => {
  const flight = fly('regular');
  const rows = [...flight.said.values()][0] ?? [];

  it('the bolt flew: one shot, live from its release for its travel\'s ticks', () => {
    expect(flight.said.size).toBe(1);
    expect(rows[0]?.tick).toBe(flight.releaseAt);
    expect(live(rows).length).toBe(flight.bed.ctx.ticks(num(BOLT, 'shotTravel_s')));
  }, FILE_MS);

  it('on the tick of its release its mouth is the place its shooter stood, a point of its own', () => {
    const first = rows[0]!;
    expect(first.mouth).toEqual(flight.stood);
    expect(first.mouth).toEqual(first.first);
    expect(first.mouth).not.toBe(flight.e.pos);
    expect(first.mouth).not.toBe(first.prev);
    // Plain data: a checkpoint carries it.
    expect(JSON.parse(JSON.stringify(first.mouth))).toStrictEqual(first.mouth);
  }, FILE_MS);

  it('on the tick of its release its way flown is nought', () => {
    expect(rows[0]!.flown).toBe(0);
  }, FILE_MS);

  it('the mouth is written once: the very same point on every tick after', () => {
    expect(live(rows).length).toBeGreaterThan(1);
    for (const r of rows) expect(r.mouth, `tick ${r.tick}`).toBe(rows[0]!.mouth);
    expect(rows[rows.length - 1]!.mouth).toEqual(flight.stood);
  }, FILE_MS);

  it('on every tick it is laid again its way flown is the way from the mouth to the first end of that tick\'s piece, never less than before', () => {
    let before = 0;
    for (const r of live(rows)) {
      expect(r.flown, `tick ${r.tick}`).toBeCloseTo(way(r.mouth!, r.first), PLACES);
      expect(r.first, `tick ${r.tick}`).toEqual(r.prev);
      expect(r.flown!).toBeGreaterThanOrEqual(before);
      before = r.flown!;
    }
    expect(before).toBeGreaterThan(0);
  }, FILE_MS);

  it('on its last tick its way flown is its reach less the last step', () => {
    const last = live(rows)[live(rows).length - 1]!;
    const step = REACH / flight.bed.ctx.ticks(num(BOLT, 'shotTravel_s'));
    expect(last.flown).toBeCloseTo(REACH - step, PLACES);
    expect(way(last.mouth!, last.tip)).toBeCloseTo(REACH, PLACES);
  }, FILE_MS);

  it('no hazard of the flight strays on any tick (shotStrays)', () => {
    expect(flight.strays).toEqual([]);
  }, FILE_MS);
});

describe('an elite\'s Fan Shot: each ray a shot of its own', () => {
  const flight = fly('elite');
  const rays = [...flight.said.values()];

  it('the fan flew: a shot a ray of the card', () => {
    expect(rays.length).toBe(num(FAN, 'rays'));
    expect(rays.length).toBeGreaterThan(1);
  }, FILE_MS);

  it('the rays of the tell are marks on the ground: they say neither word', () => {
    expect(flight.tellSaid.length).toBeGreaterThan(0);
    for (const t of flight.tellSaid) expect([t.mouth, t.flown]).toEqual([undefined, undefined]);
  }, FILE_MS);

  it('every ray\'s mouth is the place the shooter stood, and no two rays share a point', () => {
    for (const rows of rays) expect(rows[0]!.mouth).toEqual(flight.stood);
    for (const a of rays) for (const b of rays) if (a !== b) expect(a[0]!.mouth).not.toBe(b[0]!.mouth);
  }, FILE_MS);

  it('every ray\'s way flown is nought at its release and the way to its piece\'s first end on every tick after, along its own line', () => {
    for (const rows of rays) {
      expect(rows[0]!.flown).toBe(0);
      for (const r of live(rows)) {
        expect(r.mouth).toBe(rows[0]!.mouth);
        expect(r.flown, `tick ${r.tick}`).toBeCloseTo(way(r.mouth!, r.first), PLACES);
      }
      expect(live(rows)[live(rows).length - 1]!.flown!).toBeGreaterThan(0);
    }
    expect(flight.strays).toEqual([]);
  }, FILE_MS);
});

describe('a shot that ends before its reach', () => {
  it('a bolt a ridge ends keeps its mouth, and its way flown stops short of the ridge', () => {
    const whole = fly('regular');
    const cut = fly('regular', { ridge: true });
    const rows = [...cut.said.values()][0]!;
    const lived = live(rows);
    // The premise: the ridge made it shorter.
    expect(lived.length).toBeLessThan(live([...whole.said.values()][0]!).length);
    const last = lived[lived.length - 1]!;
    expect(last.mouth).toBe(rows[0]!.mouth);
    expect(last.mouth).toEqual(cut.stood);
    expect(last.flown).toBeCloseTo(way(last.mouth!, last.first), PLACES);
    // Short of the ridge's middle, which stands half the way to the rider.
    expect(last.flown!).toBeLessThan(MID / 2);
    expect(way(last.mouth!, last.tip)).toBeLessThan(MID / 2);
    // Spent, while it is still in the list, it keeps both as it last said them.
    for (const r of rows.filter((x) => x.phase === 'spent')) expect([r.mouth, r.flown]).toEqual([last.mouth, last.flown]);
    expect(cut.strays).toEqual([]);
  }, FILE_MS);

  it('a bolt that lands on a rider who stands had said both on every tick it flew', () => {
    const hit = fly('regular', { stand: true });
    const rows = [...hit.said.values()][0]!;
    // The premise: it landed, before its reach.
    expect(hit.bed.touches.length).toBeGreaterThan(0);
    expect(live(rows).length).toBeLessThan(hit.bed.ctx.ticks(num(BOLT, 'shotTravel_s')));
    for (const r of live(rows)) {
      expect(r.mouth).toEqual(hit.stood);
      expect(r.flown, `tick ${r.tick}`).toBeCloseTo(way(r.mouth!, r.first), PLACES);
    }
    expect(hit.strays).toEqual([]);
  }, FILE_MS);
});

describe('the Venom Toad\'s glob is a shot of the same hand', () => {
  it('it says its mouth at its release and its way flown on every tick', () => {
    const flight = fly('regular', { land: 'LA3', name: 'Venom Toad' });
    const rows = [...flight.said.values()][0]!;
    expect(rows[0]!.mouth).toEqual(flight.stood);
    expect(rows[0]!.flown).toBe(0);
    expect(live(rows).length).toBeGreaterThan(1);
    for (const r of live(rows)) {
      expect(r.mouth).toBe(rows[0]!.mouth);
      expect(r.flown, `tick ${r.tick}`).toBeCloseTo(way(r.mouth!, r.first), PLACES);
    }
    expect(flight.strays).toEqual([]);
  }, FILE_MS);
});
