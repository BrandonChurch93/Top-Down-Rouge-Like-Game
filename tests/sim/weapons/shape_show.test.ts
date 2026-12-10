// THE WORD `show` ON A WEAPON'S SHAPE (round T51; src/sim/contract/types.ts, WeaponShape.show; the lead's
// rulings of Dec 6, 2026, 2:10 and 2:34 AM MT on the scene builder's finding; the contract builder's mail of
// 3:01 AM MT; src/sim/contract/README.md, "T51: WeaponShape.show": "the weapons builder fills it for his
// shapes that are a show of one step").
//
// THE FAULT A PLAYER MEETS: while the world stands (a Level Up hand, a pause, a chest) a show of ONE step (a
// burst, a thread, a beam's flash) hung on the screen through the whole stand: by its ticks alone the scene
// could not tell it from the first step of a thing that stands (the Censer's smoke on the tick it is first
// carried has one tick for its `from` and its `until` as well).
//
// THE RULE HELD HERE, on the weapons' real shapes, every weapon at its first rank and evolved, every fusion,
// every line of the mount at every stage:
//   (1) a shape that is listed on ONE step and no more, `from` and `until` both one tick, no shot in flight,
//       says `show: true`: it is the picture of a thing that happened on that step;
//   (2) a shape that says `show` is such a shape: listed on one step, `from` and `until` one tick;
//   (3) no shape strays in the word as the contract's guard reads it (shapeShowStrays of shapes.ts: never
//       listed again with a later `until`, the word on every tick it is listed, no flight);
//   (4) the shows are the ones named in SHOWS, by the id they are said under and the first word of the name
//       the weapon gives them: every one of them is seen, and no other.
// A thing that stands (a zone, an aura, a tell, an armed shape, a shot in flight, a strike's window of more
// steps than one) says nothing, and reads as before the word.
// Every number is read from the data or from the state.
import { describe, expect, it, vi } from 'vitest';
import { cos, sin } from '../../../src/core/math';
import { catalogue, fusions, settingNumber, settings, weapons as weaponRows } from '../../../src/data/index';
import { shapeShowStrays } from '../../../src/sim/contract/index';
import type { Enemy, Fixture, WeaponShape } from '../../../src/sim/contract/index';
import { DEG, LEFT, facingAngle } from '../../../src/sim/weapons/frame';
import { weapons } from '../../../src/sim/weapons/index';
import { mutationId, power } from '../../../src/sim/weapons/mutation';
import { planWord, planWords } from '../../../src/sim/weapons/plan_words';
import { factsOf } from '../../../src/sim/weapons/recipes';
import { WEAPONS } from '../../../src/sim/weapons/registry';
import { checkRows, forward, fusionRow, rideStraight, run, still, weaponFixture } from './helper';
import type { CheckRow, Form, WeaponFixture } from './helper';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37: at
// least 60,000 for a test that reads the data's files; none stands on vitest's own 5,000). No number of the game.
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

/**
 * THE SHOWS: the shapes that are the picture of a thing that happened on one step, by the id they are said
 * under and the first word of the name the weapon gives them. Names, no number of the game.
 */
const SHOWS: { weapon: string; word: string; what: string }[] = [
  { weapon: 'knight_lance', word: 'burst', what: 'the burst at the lane\'s end' },
  { weapon: 'cinder_hatchets', word: 'burst', what: 'the burst where a hatchet that has hit ends' },
  { weapon: 'blight_curse', word: 'thread', what: 'a strike of a curse as a thread' },
  { weapon: 'storm_falcons', word: 'bolt', what: 'the lightning a falcon lands with' },
  { weapon: 'cathedral_of_dawn', word: 'beam', what: 'a beam of the star\'s flash' },
  { weapon: mutationId('steel'), word: 'pulse', what: 'the pulse that answers a hit on the knight' },
  { weapon: mutationId('steel'), word: 'pushed', what: 'the path a pushed body takes' },
  { weapon: mutationId('storm'), word: 'sparks', what: 'the circle of a scan that sparked' },
  { weapon: mutationId('storm'), word: 'arc', what: 'a leap of the arc' },
  { weapon: mutationId('storm'), word: 'jump', what: 'a jump of the arc' },
  { weapon: mutationId('frost'), word: 'breath', what: 'the breath\'s cone' },
  { weapon: mutationId('holy'), word: 'wing', what: 'a wing of light' },
  { weapon: mutationId('holy'), word: 'glory', what: 'the flash on a chosen body' },
  { weapon: mutationId('blight'), word: 'puff', what: 'the circle the puff searches' },
  { weapon: mutationId('blight'), word: 'spread', what: 'the circle the spread searches round a corpse' },
];
const named = (s: { weapon: string; word: string }) => `${s.weapon} ${s.word}`;

/** The name a weapon gave a shape of the list: the weapons keep it beside the shape's id (build.own.shapeIds, frame.ts). */
function nameOf(fx: Fixture, shape: WeaponShape): string {
  const ids = fx.state.build.own['shapeIds'] as Record<string, number>;
  const lead = `${shape.weapon}|`;
  const key = Object.keys(ids).find((k) => k.startsWith(lead) && ids[k] === shape.id);
  expect(key, `the shape ${shape.id} of ${shape.weapon} has a name`).toBeDefined();
  return key!.slice(lead.length);
}

/** The first word of a name: its letters before the first sign or figure. */
const wordOf = (name: string): string => /^[A-Za-z]*/.exec(name)![0];

/** One shape's whole life in a ride's list: the steps of the ride it was listed on, as it stood on each. */
interface Life { weapon: string; name: string; word: string; steps: number[]; stood: WeaponShape[] }

/** A ride as its shapes were listed: the lives by id, the count of its steps, and whether the guard was ever broken. */
interface Ride { lives: Life[]; steps: number; strays: string[] }

/** Step 7 alone for `ticks` ticks (helper.ts, `run`), `each` before every tick's fire; after each tick the list is read. */
function watch(fx: Fixture, ticks: number, each?: (fx: Fixture) => void, ride: Ride = { lives: [], steps: 0, strays: [] }): Ride {
  const byId = new Map<number, Life>();
  for (const life of ride.lives) byId.set(life.stood[0]!.id, life);
  let was: WeaponShape[] = [];
  for (let i = 0; i < ticks; i++) {
    run(fx, 1, each);
    const now = fx.state.shapes.map((s) => ({ ...s }));
    // (3) The contract's own guard, as the bed asks it of every state of every ride.
    if (shapeShowStrays(was, now)) ride.strays.push(`step ${ride.steps}: ${JSON.stringify(now.filter((s) => 'show' in s))}`);
    for (const shape of now) {
      let life = byId.get(shape.id);
      if (life === undefined) {
        const name = nameOf(fx, shape);
        life = { weapon: shape.weapon, name, word: wordOf(name), steps: [], stood: [] };
        byId.set(shape.id, life);
        ride.lives.push(life);
      }
      life.steps.push(ride.steps);
      life.stood.push(shape);
    }
    was = now;
    ride.steps += 1;
  }
  return ride;
}

/** A life that is one step: listed once, before the ride's last step (so the ride saw that it was not listed again). */
const oneStep = (ride: Ride, life: Life): boolean => life.steps.length === 1 && life.steps[0]! < ride.steps - 1;
/** A shape of one tick: `from` and `until` the same. */
const oneTick = (s: WeaponShape): boolean => s.from === s.until;

/** The rule's clauses (1) to (3) asked of a ride; the shows it saw are added to `shows`, the rest to `stands`. */
function judge(ride: Ride, label: string, shows: Set<string>, stands: Set<string>): void {
  expect(ride.strays, `${label}: the contract's guard`).toEqual([]);
  for (const life of ride.lives) {
    const first = life.stood[0]!;
    const says = life.stood.some((s) => s.show === true);
    const is = oneStep(ride, life) && oneTick(first) && first.flight !== true;
    const at = `${label}: ${life.weapon} ${life.name}, listed on ${life.steps.length} step(s), from ${first.from} until ${first.until}`;
    // (1) A show of one step says the word.
    if (is) expect(says, `${at}: a show of one step says \`show\``).toBe(true);
    // (2) A shape that says the word is a show of one step.
    if (says) {
      expect(life.steps.length, `${at}: a show is listed on one step`).toBe(1);
      expect(oneTick(first), `${at}: a show's from and until are one tick`).toBe(true);
      expect(first.flight, `${at}: a show is no flight`).toBeUndefined();
      expect(first.show, `${at}: the word is true and nothing else`).toBe(true);
    }
    (says ? shows : stands).add(named(life));
  }
}

/** A span every weapon starts an attack in, and a snare's whole armed life (contract3.test.ts, `span`). */
const span = (fx: Fixture) => fx.ctx.ticks(settingNumber('w_snares_armed_s'));
const reach = settingNumber('aim_reach_nearest_L');
const body = settingNumber('rider_body_radius_L');
const cap = settingNumber('rank_cap');

/** Still bodies for every weapon to act on (contract3.test.ts, `field`; shape_hits.test.ts). */
function field(fx: Fixture): Enemy[] {
  const facing = forward(fx).x;
  const jaw = facingAngle(fx.state) + LEFT * planWords('w_snares_ring_deg_evolved')[0]! * DEG;
  const ring = planWord('w_snares_ring_L_evolved');
  return [
    still(fx, body * facing, 0),
    still(fx, (reach / 2) * facing, 0),
    still(fx, 0, body + body),
    still(fx, -planWord('w_snares_line_first_L') * facing, 0),
    still(fx, cos(jaw) * ring, sin(jaw) * ring),
  ];
}

interface Carried { id: string; row: CheckRow }
/** Every weapon at its first rank and its evolved row, and every fusion that has a file. */
const CARRIED: Carried[] = [
  ...Object.keys(weaponRows).flatMap((id) => [checkRows(id)[0]!, checkRows(id).at(-1)!].map((row) => ({ id, row }))),
  ...Object.keys(fusions).filter((id) => WEAPONS[id] !== undefined).map((id) => ({ id, row: fusionRow(id) })),
];

const pool = catalogue['Armoury and build IDs']!.order.filter((id) => WEAPONS[id] !== undefined);
const lines = [...new Set(pool.map((id) => factsOf(id)!.element.toLowerCase()))];
/** The stages by their order (mutation.test.ts, AT): carried at the first rank, at the middle rank, evolved. */
const AT: [number, Form][] = [[checkRows(pool[0]!)[0]!.rank, 'base'], [Math.ceil(cap / 2), 'base'], [cap, 'evolved']];

/** A run that carries a line's weapon at the rank and form of a stage, the line shown (mutation.test.ts, `line`). */
function line(name: string, stage: number): WeaponFixture {
  const [rank, form] = AT[stage - 1]!;
  const fx = weaponFixture(pool.find((id) => factsOf(id)!.element.toLowerCase() === name)!, rank, form);
  weapons.rebuild(fx.state, fx.ctx);
  fx.state.build.derived.critChancePct = 0;
  return fx;
}

/** A hit that took the knight's health, as the lines read it (mutation.ts: stats.hitsTaken rose since the tick before). */
const hurt = (fx: Fixture) => { fx.state.stats.hitsTaken += 1; };

const tuple = (name: string) => (settings as Record<string, { value: unknown }>)[name]!.value as number[];

describe('the word `show`: a show of one step says it, a thing that stands does not (WeaponShape.show, T51)', () => {
  const shows = new Set<string>();
  const stands = new Set<string>();

  for (const c of CARRIED) {
    it(`${c.id}, ${c.row.label}: every shape of a ride among still bodies`, () => {
      const fx = weaponFixture(c.id, c.row.rank, c.row.form);
      field(fx);
      const ride = watch(fx, span(fx));
      expect(ride.lives.length, 'the ride shows a shape').toBeGreaterThan(0);
      judge(ride, `${c.id} ${c.row.label}`, shows, stands);
    });
  }

  it('the Knight\'s Lance and the Unbroken Charge ridden straight: the couched thrust\'s shapes', () => {
    for (const id of ['knight_lance', ...Object.keys(fusions).filter((f) => fusions[f]!.parents.includes('knight_lance') && WEAPONS[f] !== undefined)]) {
      for (const row of fusions[id] !== undefined ? [fusionRow(id)] : [checkRows(id)[0]!, checkRows(id).at(-1)!]) {
        const fx = weaponFixture(id, row.rank, row.form);
        field(fx);
        judge(watch(fx, span(fx), rideStraight), `${id} ${row.label}, ridden`, shows, stands);
      }
    }
  });

  for (const name of lines) {
    it(`the mount's line ${name}: every shape of the line at each stage, the knight riding and hurt now and then`, () => {
      AT.forEach((_, at) => {
        const fx = line(name, at + 1);
        field(fx);
        // Hurt once a second of the game: the Steel line's pulse and the Blight line's puff answer a hit on the knight.
        const each = fx.ctx.ticks(1);
        const ride = watch(fx, span(fx) * cap, (f) => { rideStraight(f); if (f.state.clock.tick % each === 0) hurt(f); });
        judge(ride, `${name} stage ${at + 1}`, shows, stands);
      });
    });
  }

  it('the Blight line\'s spread, round the corpse of a Rotted body', () => {
    // The scene of mutation.test.ts (`spreadScene`) and shape_hits.test.ts: a body in the path of the line's own
    // weapon is Rotted by it and dies to it.
    const [range] = tuple('mutation_blight_blightborn');
    const far = (() => {
      const fx = line('blight', AT.length);
      const within = range! * power(fx.state).G;
      for (let i = 1; i <= cap; i++) still(fx, 0, (-within * i) / cap);
      const own = () => fx.hits.find((h) => h.weapon !== mutationId('blight'));
      for (let t = span(fx) * cap; t > 0 && !own(); t--) run(fx, 1);
      const struck = fx.state.enemies.find((e) => e.id === own()!.enemyId)!;
      return Math.hypot(struck.pos.x - fx.state.rider.pos.x, struck.pos.y - fx.state.rider.pos.y);
    })();
    const fx = line('blight', AT.length);
    const doomed = still(fx, 0, -far);
    for (let t = span(fx) * cap; t > 0 && !fx.hits.some((h) => h.enemyId === doomed.id); t--) run(fx, 1);
    doomed.hp = Number.MIN_VALUE;
    const ride: Ride = { lives: [], steps: 0, strays: [] };
    for (let t = span(fx) * cap; t > 0 && !ride.lives.some((l) => l.word === 'spread'); t--) watch(fx, 1, undefined, ride);
    // Some steps more, so the ride sees that the spread is not listed again.
    watch(fx, fx.ctx.ticks(1), undefined, ride);
    expect(ride.lives.some((l) => l.word === 'spread')).toBe(true);
    judge(ride, 'blight, the spread', shows, stands);
  });

  it('the rides above saw every show that is named, and no other; no named show was ever a thing that stands', () => {
    expect([...shows].sort()).toEqual(SHOWS.map(named).sort());
    expect(SHOWS.map(named).filter((s) => stands.has(s))).toEqual([]);
  });

  it('the things that stand were seen as well: a field carried, a shot in flight, a tell, an armed shape', () => {
    expect(stands.has('censer smoke')).toBe(true);
    expect(stands.has('longbow arrow')).toBe(true);
    expect(stands.has('iron_bulwark tell')).toBe(true);
    expect(stands.has('iron_snares snare')).toBe(true);
  });
});
