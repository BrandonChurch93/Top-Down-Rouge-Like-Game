// CASTELLAN VANE, THE KEYS OF HIS PART THAT NO RIDE LAYS, AND WHY (assets-src/body-la1-castellan-vane; the keeper's
// row O2758; my own order under rule 24, Dec 10, 2026). Four rides of the game's own page (round him and at him, in
// the wide window and in the upright phone; proof/every-key-sheet.json and proof/every-key-sheet-phoneUpright.json)
// stilled seven of his keys at no tick, and the reasons stood as a reading by the lords' builder, STATED, held by no
// test. Here the lords' own rules are run (src/sim/boss/lords, through the fixture of tests/sim/boss/lords/helpers.ts:
// the real module of the lords, the other owners' modules the contract's stand-ins) with a rider the test sets down
// each tick, in many ways and never outside the ring, and at every tick the painter's own reading
// (src/world/bodies/lord.ts, lordPoseAt) is asked which key it lays, of an item filled as the scene fills it (as
// tests/world/bodies/lord.test.ts fills it: the fight's pose, phase and opening, his act's card and two ticks).
// What is held: the keys so named are every key of his part but the ones no ride of the page stilled in any window;
// and for each of those the reason is in the steps the rules took. What is NOT held: a ride of the game (the rider
// here does not ride: he is set down; no scene, no picture); every way a player can ride. A red here says a key the
// record calls unseen is now laid, or a seen one no longer: its painter then judges it at the size of the game.
// No number of the game is typed: the order, the cards and the ring are the data's and the rules'; the ways are the
// test's own and are named.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { buildData } from '../../../src/sim/contract/data';
import { lordSection } from '../../../src/sim/boss/lords/numbers';
import { LORDS, lordBody, lordPoseAt } from '../../../src/world/bodies/lord';
import type { LordMoment } from '../../../src/world/bodies/lord';
import { hit, lordFixture, own, rideTo, tick, toGate, warn } from '../../sim/boss/lords/helpers';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's time limit is a named number of its own.
const LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: LIMIT_MS });

const ROOT = join(__dirname, '..', '..', '..');
const PART = 'body-la1-castellan-vane';
const DIR = join(ROOT, 'assets-src', PART);
const VANE = LORDS.find((l) => l.part === PART)!;
const read = <T>(name: string): T => JSON.parse(readFileSync(join(DIR, name), 'utf8')) as T;

/** The sets of his part and the keys of each, as part.json hands them to the packer. */
const SETS = read<{ looks: { sets: Record<string, string[]> }[] }>('part.json').looks[0]!.sets;
const ALL = Object.values(SETS).flat();
const keys = (set: string): number => SETS[set]?.length ?? 0;
/** The records of the every-key sheets, one a window (tests/world/rider/vane-every-key.test.ts holds them to the sheets' script). */
const RECORDS = ['every-key-sheet.json', 'every-key-sheet-phoneUpright.json'].map((n) => read<{ window: string; keys: Record<string, unknown>; notStilled: Record<string, string> }>(join('proof', n)));
/** The keys no ride of the page stilled in ANY of the windows. */
const UNSEEN = ALL.filter((k) => RECORDS.every((r) => k in r.notStilled && !(k in r.keys))).sort();

type F = ReturnType<typeof lordFixture>;
type Vec = { x: number; y: number };
/** A way of the rider: where he is set at the test's nth tick, in shares of the room the ring leaves his body, about the ring's middle. */
interface Way { name: string; at: (f: F, n: number, lord: Vec | null) => Vec }
interface Step { phase: number; slot: number; step: string; card: string; open: boolean }

const TURN = Math.PI * 2;
// THE WAYS, picks of this test and no numbers of the game. He stands: at the ring's middle and on rounds of these
// shares of the room, at this many even bearings. He keeps by the lord: on him, and off him by these shares, still or
// circling him once in so many ticks. He rides the ring's round: at these shares, once in so many ticks, either sense.
const STAND_SHARES = [1 / 4, 1 / 2, 3 / 4, 7 / 8, 1];
const BEARINGS = 16;
const BY_HIM_SHARES = [1 / 8, 1 / 4, 1 / 2];
const BY_HIM_TICKS = [0, 240, 600];
const ROUND_SHARES = [1 / 4, 1 / 2, 3 / 4, 1];
const ROUND_TICKS = [240, 600, -600, 1500];
/** The loops of each phase a way is run through. */
const LOOPS = 4;
/** The hit of the test that begins a flinch: as small as a hit is. */
const A_SCRATCH = 1;
/** Where a rider is set to show that the reading can name the harmless recovery: this share of the room, outside the ring, where no player rides. */
const OUTSIDE_SHARE = 2;
/** Ticks enough for an entrance, a loop's phase and a break: limits of the test's loops, no times of the game. */
const MOST_TICKS = 30_000;

const WAYS: Way[] = [
  { name: 'stand at the middle', at: () => ({ x: 0, y: 0 }) },
  ...STAND_SHARES.flatMap((sh) => Array.from({ length: BEARINGS }, (_, a): Way => ({ name: `stand at ${sh} of the room, bearing ${a} of ${BEARINGS}`, at: () => ({ x: Math.cos((a / BEARINGS) * TURN) * sh, y: Math.sin((a / BEARINGS) * TURN) * sh }) }))),
  { name: 'on him', at: (_f, _n, lord) => lord ?? { x: 0, y: 0 } },
  ...BY_HIM_SHARES.flatMap((sh) => BY_HIM_TICKS.map((per): Way => ({
    name: `by him at ${sh} of the room${per ? `, round him in ${per} ticks` : ''}`,
    at: (_f, n, lord) => { const an = per ? (n / per) * TURN : 0, b = lord ?? { x: 0, y: 0 }; return { x: b.x + Math.cos(an) * sh, y: b.y + Math.sin(an) * sh }; },
  }))),
  ...ROUND_SHARES.flatMap((sh) => ROUND_TICKS.map((per): Way => ({ name: `the ring's round at ${sh} of the room, once in ${per} ticks`, at: (_f, n) => ({ x: Math.cos((n / per) * TURN) * sh, y: Math.sin((n / per) * TURN) * sh }) }))),
];

interface Ridden { named: Set<string>; steps: Step[]; outside: number; phases: number }

/** One fight by the rules with the rider set down by a way: the keys the painter's reading names, and the steps the rules took. */
function ride(way: Way, inside: boolean): Ridden {
  const f = lordFixture({ land: VANE.land });
  const body = lordBody(VANE.id, VANE.part, VANE.land);
  const riderR = f.data.number('rider_body_radius_L');
  const out: Ridden = { named: new Set(), steps: [], outside: 0, phases: 0 };
  const first = { ...f.state.rider.pos };
  let n = 0, hitAt: number | undefined, was = '';
  const lordNow = (): { id: number; pos: Vec; act?: { since: number; until: number; card: string } | undefined } | undefined => {
    const boss = f.state.boss;
    return boss ? f.state.enemies.find((e) => e.id === boss.enemyId) : undefined;
  };
  const step = (): void => {
    const boss = f.state.boss, ring = boss?.ring, e = lordNow();
    if (ring) {
      const room = ring.r - riderR;
      const u = way.at(f, n, e ? { x: (e.pos.x - ring.x) / room, y: (e.pos.y - ring.y) / room } : null);
      const d = Math.hypot(u.x, u.y), k = inside && d > 1 ? 1 / d : 1;
      const p = { x: ring.x + u.x * k * room, y: ring.y + u.y * k * room };
      // the arithmetic's own width, no measure of the game
      if (Math.hypot(p.x - ring.x, p.y - ring.y) > room + 1e-9) out.outside += 1;
      rideTo(f, p);
    } else rideTo(f, first);
    n += 1;
    if (boss && e) {
      const act = e.act;
      const at: LordMoment = { id: e.id, state: boss.pose, phase: boss.phase ?? 1, stateSince: act?.since, until: act?.until, card: act?.card ? act.card : undefined, hitAt, open: boss.open === true };
      out.named.add(lordPoseAt(body, keys, at, f.state.clock.tick).frame);
      const o = own(f), key = `${o.phase}/${o.loop}/${o.slot}/${o.step}/${o.card}`;
      if (key !== was) out.steps.push({ phase: o.phase, slot: o.slot, step: o.step, card: o.card, open: false });
      if (o.step === 'recovery' && boss.open === true) out.steps[out.steps.length - 1]!.open = true;
      was = key;
    }
    tick(f);
  };
  /** The fight's stage as the rules say it now (read anew at each asking: a step moves it). */
  const stage = (): string | undefined => f.state.boss?.stage;
  warn(f);
  for (let i = 0; i < MOST_TICKS && stage() !== 'fight'; i++) step();
  for (let phase = own(f).phase; stage() === 'fight' && own(f).phase === phase; phase += 1) {
    out.phases += 1;
    const loop0 = own(f).loop;
    let scratched = false;
    for (let i = 0; i < MOST_TICKS && own(f).phase === phase && own(f).loop < loop0 + LOOPS; i++) {
      // one small hit where he rests or walks, past the phase's first loop: its flinch
      if (!scratched && own(f).loop > loop0 && (own(f).step === 'rest' || own(f).step === 'approach')) { hit(f, A_SCRATCH); hitAt = f.state.clock.tick; scratched = true; }
      step();
    }
    // to the gate, or to nothing in his last phase: the break or his death, key by key
    toGate(f);
    hitAt = f.state.clock.tick;
    for (let i = 0; i < MOST_TICKS && stage() !== undefined && stage() !== 'dead' && (own(f).step === 'break' || own(f).step === 'dying'); i++) step();
  }
  return out;
}

let all: { named: Map<string, string[]>; steps: Step[]; outside: number; phases: number[] } | null = null;
/** Every way ridden once, inside the ring: the keys named with the ways that named them, and every step. */
function ridden(): NonNullable<typeof all> {
  if (all) return all;
  all = { named: new Map(), steps: [], outside: 0, phases: [] };
  for (const w of WAYS) {
    const r = ride(w, true);
    for (const k of r.named) all.named.set(k, [...(all.named.get(k) ?? []), w.name]);
    all.steps.push(...r.steps);
    all.outside += r.outside;
    all.phases.push(r.phases);
  }
  return all;
}

const section = lordSection(buildData(), VANE.land);
/** A key's phase, card and kind by its name (src/world/bodies/lord.ts, l.8 to l.11). */
const unseenOf = (re: RegExp): { key: string; phase: number; card: string }[] =>
  UNSEEN.flatMap((key) => { const m = re.exec(key); return m ? [{ key, phase: Number(m[1]), card: (m[2] ?? '').toUpperCase() }] : []; });
const recoveries = (phase: number): Step[] => ridden().steps.filter((s) => s.phase === phase && s.step === 'recovery');

describe('Castellan Vane, the keys of his part that no ride lays, and why, by the lords\' own rules', () => {
  it('the records of the page\'s rides name keys that no ride stilled in any window, and every one is a key of his part', () => {
    expect(RECORDS.map((r) => r.window)).toEqual(['wide', 'phoneUpright']);
    expect(UNSEEN.length).toBeGreaterThan(0);
    expect(UNSEEN.length).toBeLessThan(ALL.length);
  });

  it('every way is ridden through each of his phases to his death, and the rider is never set outside the ring', () => {
    const r = ridden();
    expect(WAYS.length).toBeGreaterThan(0);
    expect(new Set(WAYS.map((w) => w.name)).size).toBe(WAYS.length);
    expect(r.phases).toEqual(WAYS.map(() => section.order.length));
    expect(r.outside).toBe(0);
  });

  it('the painter\'s reading names no frame that his part does not hold', () => {
    expect([...ridden().named.keys()].filter((k) => !ALL.includes(k))).toEqual([]);
  });

  it('THE KEYS THE RULES LAY IN NO WAY OF THE RIDER ARE THE KEYS NO RIDE OF THE PAGE STILLED, and no other', () => {
    expect(ALL.filter((k) => !ridden().named.has(k)).sort()).toEqual(UNSEEN);
  });

  it('why a phase\'s walk is unseen: in that phase he never walks up, since no card of its loop waits on a range (and in another phase he does)', () => {
    const walks = unseenOf(/^p(\d+)-move-\d+$/), phases = [...new Set(walks.map((w) => w.phase))];
    expect(phases.length).toBeGreaterThan(0);
    for (const phase of phases) {
      expect(keys(`p${phase}-move`), `phase ${phase}`).toBe(walks.filter((w) => w.phase === phase).length);
      expect(ridden().steps.filter((s) => s.phase === phase).length, `phase ${phase}`).toBeGreaterThan(0);
      expect(ridden().steps.filter((s) => s.phase === phase && s.step === 'approach'), `phase ${phase}`).toEqual([]);
    }
    expect(ridden().steps.some((s) => !phases.includes(s.phase) && s.step === 'approach')).toBe(true);
  });

  it('why a card\'s plain recovery is unseen: in that phase the card\'s every recovery is an open one', () => {
    const plain = unseenOf(/^p(\d+)-(v\d+)-rec-\d+$/);
    expect(plain.length).toBeGreaterThan(0);
    for (const { key, phase, card } of plain) {
      const of = recoveries(phase).filter((s) => s.card === card);
      expect(of.length, key).toBeGreaterThan(0);
      expect(of.filter((s) => !s.open), key).toEqual([]);
      expect(keys(`p${phase}-${card.toLowerCase()}-recopen`), key).toBeGreaterThan(0);
    }
  });

  it('why a phase\'s open key is unseen: every open recovery is of a card whose own open set his part holds for that phase', () => {
    const opens = unseenOf(/^p(\d+)-open-\d+$/);
    expect(opens.length).toBeGreaterThan(0);
    for (const { key, phase } of opens) {
      const open = recoveries(phase).filter((s) => s.open);
      expect(open.length, key).toBeGreaterThan(0);
      for (const s of open) expect(keys(`p${phase}-${s.card.toLowerCase()}-recopen`), `${key}: ${s.card}`).toBeGreaterThan(0);
    }
  });

  it('the reading is not blind to them: a rider set outside the ring, where no player rides, brings the harmless plain recovery, and the fallback card\'s unseen plain recovery is named', () => {
    const outside = ride({ name: 'stand outside the ring', at: () => ({ x: OUTSIDE_SHARE, y: 0 }) }, false);
    expect(outside.outside).toBeGreaterThan(0);
    const fallbacks = unseenOf(/^p(\d+)-(v\d+)-rec-\d+$/).filter((u) => u.card === section.fallback);
    expect(fallbacks.length).toBeGreaterThan(0);
    for (const { key } of fallbacks) expect([...outside.named], key).toContain(key);
  });
});
