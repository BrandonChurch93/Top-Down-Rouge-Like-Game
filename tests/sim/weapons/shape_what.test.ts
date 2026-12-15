// THE WORD `what` ON A WEAPON'S SHAPE, AS THE WEAPONS SAY IT (the lead's order wb26 of Dec 9, 2026, 2:33 PM MT,
// on the effects painter's ask; src/sim/contract/types.ts, the bullet of `what` over WeaponShape: "which of its
// shapes a shape is, where a weapon lays two of one kind: the weapon's own word, the same on every tick the
// shape is listed"; the guard shapeWhatStrays of src/sim/contract/shapes.ts; the lead's yes wb28 of 3:52 PM MT
// for the word `bolt`; the contract holds no list of words, so the words are the weapons').
//
// THE FAULT A PLAYER MEETS: the two rings of src/sim/weapons/frostfire_maelstrom.ts were listed as the same
// shape, so both were drawn with one look; the bolt's circle of src/sim/weapons/stormward_snares.ts was listed
// as its snares' circles are, so it was drawn on the ground as a snare, under the bodies.
//
// THE RULE HELD HERE:
//   (1) frostfire_maelstrom.ts l.59 (game-plan/BALANCE-weapons.md l.1115): of the two rings of an attack, the
//       ring that begins on the attack's tick says `ice`, the ring that begins `f_frostfire_fire_delay_s` later
//       says `fire`, each on every tick it is listed;
//   (2) the same by what the ring does to a body (l.1115): the ring on the body on the tick its Freeze is
//       laid says `ice`, the ring on it on the tick its Burn is laid says `fire`;
//   (3) the circle before the rings (phase `tell`, frostfire_maelstrom.ts l.49) holds no key;
//   (4) stormward_snares.ts l.150 (BALANCE-weapons.md l.1107): the circle that begins on the tick a body takes
//       the row's bolt hit, at that body's place, the Bell's strike circle wide, says `bolt` on every tick it
//       is listed;
//   (5) no circle of a snare of stormward_snares.ts holds the key;
//   (6) on rides of every weapon at its first rank and its evolved row, of every fusion and of every line of
//       the mount: the contract's guard names no fault on any tick, a shape that says a word says the same one
//       on every tick it is listed, and the words seen are the words of WORDS and no other;
//   (7) the_wild_hunt.ts (BALANCE-weapons.md l.1122; the effects painter's ask of 6:33 PM MT by the lead's fx26
//       and fx29): the circle of a mark says `mark`; its clauses are held in the_wild_hunt_mark.test.ts.
//
// The beds stand on the view of 1 BY NAME (helper.ts, weaponFixture: BED_VIEW); no test here reads the view.
// Every loop is a count of ticks, rows or shapes. No number of the game is typed: every time and length is
// read from the data or from the state.
import { describe, expect, it, vi } from 'vitest';
import { cos, sin } from '../../../src/core/math';
import { catalogue, fusions, settingNumber, weapons as weaponRows } from '../../../src/data/index';
import { shapeWhatStrays } from '../../../src/sim/contract/index';
import type { Enemy, Fixture, Vec, WeaponShape } from '../../../src/sim/contract/index';
import { DEG, LEFT, PERCENT, facingAngle } from '../../../src/sim/weapons/frame';
import { weapons } from '../../../src/sim/weapons/index';
import { mutationId } from '../../../src/sim/weapons/mutation';
import { planWord, planWords } from '../../../src/sim/weapons/plan_words';
import { factsOf } from '../../../src/sim/weapons/recipes';
import { WEAPONS } from '../../../src/sim/weapons/registry';
import { WAIT_WORD, waitWords } from './falcons_wait';
import { checkRows, forward, fusionRow, liftMarks, rideStraight, run, still, weaponFixture } from './helper';
import type { CheckRow, Form, WeaponFixture } from './helper';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37: at
// least 60,000 for a test that reads the data's files; none stands on vitest's own 5,000). No number of the game.
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

/** The key (types.ts, WeaponShape). */
const KEY = 'what';
const MAELSTROM = 'frostfire_maelstrom';
const STORMWARD = 'stormward_snares';
const HUNT = 'the_wild_hunt';
/** THE WORDS: every word a weapon says of a shape, by the weapon's id. Names, no number of the game. */
const WORDS: { weapon: string; word: string }[] = [
  { weapon: MAELSTROM, word: 'ice' },
  { weapon: MAELSTROM, word: 'fire' },
  { weapon: STORMWARD, word: 'bolt' },
  { weapon: HUNT, word: 'mark' },
];
const named = (s: { weapon: string; word: string }) => `${s.weapon} ${s.word}`;
/** The attacks a test watches. The test's own count. */
const WATCH = 3;
/** The digits two reckonings of one place agree to. */
const DIGITS = 9;
/** A share of a length at which a test lays a body. The test's own. */
const HALF = 1 / 2;

/** The word a shape holds: absent where it holds no key. */
const wordOf = (s: WeaponShape): string | undefined => (KEY in s ? String((s as unknown as Record<string, unknown>)[KEY]) : undefined);
const holds = (s: WeaponShape): boolean => KEY in s;

/** One shape's whole life in a ride's list: as it stood on each tick it was listed. */
interface Life { weapon: string; stood: WeaponShape[]; ticks: number[] }
/** A ride as its shapes were listed: the lives by id, and what the contract's guard named on any tick. */
interface Ride { lives: Life[]; faults: string[] }

/** Step 7 alone for `ticks` ticks (helper.ts, `run`), `each` before every tick's fire; after each tick the list is read. */
function watch(fx: Fixture, ticks: number, each?: (fx: Fixture) => void, after?: (tick: number) => void): Ride {
  const ride: Ride = { lives: [], faults: [] };
  const byId = new Map<number, Life>();
  for (let i = 0; i < ticks; i++) {
    const tick = fx.state.clock.tick;
    run(fx, 1, each);
    // The contract's own guard, as the bed asks it of every state of every ride.
    ride.faults.push(...shapeWhatStrays(fx.state.shapes));
    for (const shape of fx.state.shapes) {
      let life = byId.get(shape.id);
      if (life === undefined) {
        life = { weapon: shape.weapon, stood: [], ticks: [] };
        byId.set(shape.id, life);
        ride.lives.push(life);
      }
      life.stood.push({ ...shape });
      life.ticks.push(tick);
    }
    after?.(tick);
  }
  return ride;
}

/** Every tick a life was listed on says `word`, and nothing else. */
function saysAlways(life: Life, word: string, at: string): void {
  expect(life.stood.map(wordOf), `${at}: the word on each of its ${life.stood.length} ticks`).toEqual(life.stood.map(() => word));
}

const apart = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);

describe('frostfire_maelstrom.ts l.59: the two rings say which they are (WeaponShape.what; BALANCE-weapons.md l.1115)', () => {
  const r = fusionRow(MAELSTROM);
  const bed = () => weaponFixture(MAELSTROM, r.rank, r.form);
  const radius = settingNumber('f_frostfire_radius_L');
  const rings = (ride: Ride): Life[] => ride.lives.filter((l) => l.weapon === MAELSTROM && l.stood[0]!.shape.kind === 'ring');

  it(`the ring that begins on an attack's tick says \`ice\` and the ring that begins \`f_frostfire_fire_delay_s\` later says \`fire\`, each on every tick it is listed, over ${WATCH} attacks`, () => {
    const fx = bed();
    still(fx, radius * HALF, 0);
    const period = fx.ctx.ticks(settingNumber('f_frostfire_cooldown_s'));
    const delay = fx.ctx.ticks(settingNumber('f_frostfire_fire_delay_s'));
    const grow = fx.ctx.ticks(settingNumber('w_pyre_hit_s'));
    // The premise: both rings of an attack are over before the next attack, and the second begins after the first.
    expect([delay > 0, delay + grow <= period]).toEqual([true, true]);
    const ride = watch(fx, WATCH * period);
    const seen = rings(ride);
    expect(seen.length).toBe(WATCH + WATCH);
    const first = Math.min(...seen.map((l) => l.stood[0]!.from));
    const into = (l: Life): number => (l.stood[0]!.from - first) % period;
    const ice = seen.filter((l) => into(l) === 0);
    const fire = seen.filter((l) => into(l) === delay);
    expect([ice.length, fire.length]).toEqual([WATCH, WATCH]);
    for (const l of ice) saysAlways(l, 'ice', `the ring from tick ${l.stood[0]!.from}`);
    for (const l of fire) saysAlways(l, 'fire', `the ring from tick ${l.stood[0]!.from}`);
    expect(ride.faults).toEqual([]);
  });

  it('by what the ring does: the ring on a still body on the tick its Freeze is laid says `ice`; the ring on it on the tick its Burn is laid says `fire`', () => {
    const fx = bed();
    const foe = still(fx, radius * HALF, 0);
    const far = apart(foe.pos, fx.state.rider.pos);
    const period = fx.ctx.ticks(settingNumber('f_frostfire_cooldown_s'));
    let frozeAt = -1;
    let burnedAt = -1;
    const ride = watch(fx, period, undefined, (tick) => {
      if (frozeAt < 0 && foe.status['frozenUntil'] !== undefined) frozeAt = tick;
      if (burnedAt < 0 && foe.status['burning'] === true) burnedAt = tick;
    });
    expect([frozeAt >= 0, burnedAt > frozeAt]).toEqual([true, true]);
    /** The rings listed on a tick whose band lies on the body. */
    const on = (tick: number): WeaponShape[] => rings(ride).filter((l) => l.ticks.includes(tick)).map((l) => l.stood[l.ticks.indexOf(tick)]!)
      .filter((s) => s.shape.kind === 'ring' && s.shape.rInner <= far + foe.hurtRadius && far - foe.hurtRadius <= s.shape.rOuter);
    expect(on(frozeAt).map(wordOf)).toEqual(['ice']);
    expect(on(burnedAt).map(wordOf)).toEqual(['fire']);
  });

  it(`the circle before the rings (phase \`tell\`, frostfire_maelstrom.ts l.49) holds no key, on any tick of ${WATCH} attacks`, () => {
    const fx = bed();
    still(fx, radius * HALF, 0);
    const period = fx.ctx.ticks(settingNumber('f_frostfire_cooldown_s'));
    const ride = watch(fx, WATCH * period);
    const tells = ride.lives.filter((l) => l.weapon === MAELSTROM && l.stood[0]!.phase === 'tell');
    // No tell before the first attack of a carry (frostfire_maelstrom.ts l.41 to l.48): one before each attack
    // after it, ending on the tick before that attack; the last of them is the tell of the attack after the watch.
    const first = Math.min(...rings(ride).map((l) => l.stood[0]!.from));
    expect(tells.map((l) => (l.stood[0]!.until + 1 - first) / period)).toEqual(Array.from({ length: WATCH }, (_, i) => i + 1));
    for (const l of tells) {
      expect(l.stood.map((s) => s.shape.kind)).toEqual(l.stood.map(() => 'circle'));
      expect(l.stood.map(holds)).toEqual(l.stood.map(() => false));
    }
  });
});

describe('stormward_snares.ts l.150: the bolt\'s circle says `bolt`, a snare\'s circle says nothing (WeaponShape.what; BALANCE-weapons.md l.1107)', () => {
  const r = fusionRow(STORMWARD);
  type Stat = 'snap_damage' | 'bolt_damage' | 'cooldown_s' | 'count' | 'snap_radius_L';
  const own = (stat: Stat) => settingNumber(`f_stormward_${stat}`);
  const same = (a: number, b: number) => Math.abs(a - b) <= Number.EPSILON * Math.max(a, b) * PERCENT;

  /** The knight rides straight; one body follows his track far enough behind that every snare is armed (stormward_snares.test.ts, the lone body). */
  function ridden(): { fx: WeaponFixture; foe: Enemy; ride: Ride; stood: Map<number, Vec> } {
    const fx = weaponFixture(STORMWARD, r.rank, r.form);
    const speed = fx.state.build.derived.mountSpeed;
    const behind = planWord('w_snares_line_first_L') + own('count') * planWord('w_snares_line_gap_L') + speed * own('cooldown_s');
    const foe = still(fx, -behind * forward(fx).x, 0);
    const stood = new Map<number, Vec>();
    const ride = watch(fx, fx.ctx.ticks(own('cooldown_s')) * settingNumber('rank_cap'), (f) => {
      rideStraight(f);
      liftMarks(f);
    }, (tick) => { stood.set(tick, { ...foe.pos }); });
    return { fx, foe, ride, stood };
  }

  it('the circle that begins on the tick a body takes the row\'s bolt hit, at that body\'s place, `w_bell_strike_radius_L` wide, says `bolt` on every tick it is listed', () => {
    const { fx, foe, ride, stood } = ridden();
    const strike = settingNumber('w_bell_strike_radius_L') * fx.state.build.derived.areaMult;
    // The premise: a bolt's hit is told from a snap's by its amount.
    expect(same(own('bolt_damage'), own('snap_damage'))).toBe(false);
    const bolts = fx.hits.filter((h) => h.kind !== 'status' && h.enemyId === foe.id && same(h.amount, own('bolt_damage')));
    expect(bolts.length).toBeGreaterThan(0);
    for (const h of bolts) {
      const at = stood.get(h.tick)!;
      const circles = ride.lives.filter((l) => l.weapon === STORMWARD && l.stood[0]!.from === h.tick && l.ticks[0] === h.tick).filter((l) => {
        const s = l.stood[0]!.shape;
        return s.kind === 'circle' && same(s.r, strike) && apart(s, at) < Math.pow(10, -DIGITS);
      });
      expect(circles.length, `the bolt of tick ${h.tick}`).toBe(1);
      saysAlways(circles[0]!, 'bolt', `the bolt of tick ${h.tick}`);
    }
    expect(ride.faults).toEqual([]);
  });

  it('no circle of a snare holds the key: every circle as wide as the trigger (`w_snares_trigger_radius_L`) or as the snap (`f_stormward_snap_radius_L`), on every tick it is listed', () => {
    const { fx, ride } = ridden();
    const area = fx.state.build.derived.areaMult;
    const strike = settingNumber('w_bell_strike_radius_L') * area;
    const widths = [settingNumber('w_snares_trigger_radius_L'), own('snap_radius_L'), own('snap_radius_L') * area];
    // The premise: no snare's circle is as wide as a bolt's.
    expect(widths.some((w) => same(w, strike))).toBe(false);
    const snares = ride.lives.filter((l) => l.weapon === STORMWARD && l.stood.every((s) => s.shape.kind === 'circle' && widths.some((w) => same(w, s.shape.kind === 'circle' ? s.shape.r : 0))));
    // Both looks of a snare were seen: one that waits (phase `tell` or `armed`) and one that has sprung (`live`).
    expect(snares.some((l) => l.stood[0]!.phase !== 'live')).toBe(true);
    expect(snares.some((l) => l.stood.at(-1)!.phase === 'live')).toBe(true);
    for (const l of snares) expect(l.stood.map(holds)).toEqual(l.stood.map(() => false));
    // And every shape of the weapon is a snare's or a bolt's: none is left unasked.
    const rest = ride.lives.filter((l) => l.weapon === STORMWARD && !snares.includes(l));
    expect(rest.length).toBeGreaterThan(0);
    for (const l of rest) expect(l.stood.every((s) => s.shape.kind === 'circle' && same(s.shape.r, strike))).toBe(true);
  });
});

describe('the words the weapons say: the words of WORDS and no other, the same on every tick, the contract\'s guard silent (WeaponShape.what)', () => {
  /** The words seen on the rides below, each `weapon word`. */
  const words = new Set<string>();

  /** A span every weapon starts an attack in, and a snare's whole armed life (contract3.test.ts, `span`). */
  const span = (fx: Fixture) => fx.ctx.ticks(settingNumber('w_snares_armed_s'));
  const reach = settingNumber('aim_reach_nearest_L');
  const body = settingNumber('rider_body_radius_L');
  const cap = settingNumber('rank_cap');

  /** Still bodies for every weapon to act on (contract3.test.ts, `field`; shape_show.test.ts). */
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

  /** The rule's clause (6) asked of a ride; the words it saw are added to `words`. */
  function judge(ride: Ride, label: string): void {
    expect(ride.faults, `${label}: the contract's guard`).toEqual([]);
    for (const life of ride.lives) {
      const said = [...new Set(life.stood.map(wordOf))];
      expect(said.length, `${label}: ${life.weapon}, the shape ${life.stood[0]!.id} says one thing on its ${life.stood.length} ticks: ${JSON.stringify(said)}`).toBe(1);
      if (said[0] !== undefined) words.add(named({ weapon: life.weapon, word: said[0] }));
    }
  }

  interface Carried { id: string; row: CheckRow }
  /** Every weapon at its first rank and its evolved row, and every fusion that has a file (shape_show.test.ts, CARRIED). */
  const CARRIED: Carried[] = [
    ...Object.keys(weaponRows).flatMap((id) => [checkRows(id)[0]!, checkRows(id).at(-1)!].map((row) => ({ id, row }))),
    ...Object.keys(fusions).filter((id) => WEAPONS[id] !== undefined).map((id) => ({ id, row: fusionRow(id) })),
  ];

  for (const c of CARRIED) {
    it(`${c.id}, ${c.row.label}: every shape of a ride among still bodies`, () => {
      const fx = weaponFixture(c.id, c.row.rank, c.row.form);
      field(fx);
      const ride = watch(fx, span(fx));
      expect(ride.lives.length, 'the ride shows a shape').toBeGreaterThan(0);
      judge(ride, `${c.id} ${c.row.label}`);
    });
  }

  const pool = catalogue['Armoury and build IDs']!.order.filter((id) => WEAPONS[id] !== undefined);
  const lines = [...new Set(pool.map((id) => factsOf(id)!.element.toLowerCase()))];
  /** The stages by their order (shape_show.test.ts, AT): carried at the first rank, at the middle rank, evolved. */
  const AT: [number, Form][] = [[checkRows(pool[0]!)[0]!.rank, 'base'], [Math.ceil(cap / 2), 'base'], [cap, 'evolved']];

  for (const name of lines) {
    it(`the mount's line ${name}: every shape of the line at each stage, the knight riding and hurt now and then`, () => {
      const shown = AT.map(([rank, form], at) => {
        const fx = weaponFixture(pool.find((id) => factsOf(id)!.element.toLowerCase() === name)!, rank, form);
        // The line shown (shape_show.test.ts, `line`): the build made again by the game's own rebuild.
        weapons.rebuild(fx.state, fx.ctx);
        fx.state.build.derived.critChancePct = 0;
        field(fx);
        // Hurt once a second of the game (shape_show.test.ts): the lines that answer a hit on the knight show their shapes.
        const each = fx.ctx.ticks(1);
        const ride = watch(fx, span(fx) * cap, (f) => { rideStraight(f); if (f.state.clock.tick % each === 0) f.state.stats.hitsTaken += 1; });
        judge(ride, `${name} stage ${at + 1}`);
        return ride.lives.some((l) => l.weapon === mutationId(name));
      });
      // The line's own shapes were among those asked.
      expect(shown.includes(true), `${name}: the line shows a shape at a stage`).toBe(true);
    });
  }

  it('the rides above saw every word that is named, and no other', () => {
    // The words of the birds that wait (row O2951; falcons_wait.ts) hold two numbers of the data, so they are
    // no names of WORDS: every one seen is one the data allows, and some were seen. Every other word seen is
    // a word of WORDS, and every word of WORDS was seen, as before.
    const ofWait = (w: string): boolean => WAIT_WORD.test(w.slice(w.indexOf(' ') + 1));
    const waiting = [...words].filter(ofWait);
    expect(waiting.length).toBeGreaterThan(0);
    expect(waiting.filter((w) => !waitWords().includes(w))).toEqual([]);
    expect([...words].filter((w) => !ofWait(w)).sort()).toEqual(WORDS.map(named).sort());
  });
});
