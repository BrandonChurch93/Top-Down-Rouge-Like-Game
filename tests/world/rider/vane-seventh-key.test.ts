// CASTELLAN VANE, THE SEVENTH KEY NO RIDE LAYS (`p2-v2-rec-1`): CAN A PLAYER BRING IT? (assets-src/body-la1-castellan-vane;
// the keeper's row O2758; the lead's kp52 of Dec 11, 2026, 10:27 AM MT: `a ride or a test that lays the seven, or one line
// each on why a key is never laid`; named to the lead as my first piece under his kp53 of 11:57 AM MT.)
//
// WHAT STOOD: tests/world/rider/vane-keys-table.test.ts reads the rules' own table and finds five moments that lay this
// key, all in Phase II and all waiting on the knight having NO WAY OUT of the marks of the slot's card (frame.ts,
// startTell and answerable: the plain fallback for want of a way out, or the harmless plain recovery).
// tests/world/rider/vane-keys-no-road.test.ts runs the rules with a rider set down in many ways inside the ring and none
// names it. Whether a player can bring it stood UNKNOWN in my report.
//
// WHAT THE RULES ASK AT A LOCK (READ, Dec 11, 2026, at the lords' builder's src/sim/boss/lords/frame.ts, not changed):
// the way-out check reads the knight's PLACE at the tick a tell locks (wayOutOf: state.rider.pos), the marks the card
// lays by its aim at that place, the ring, and the solids (blocks: the field's solids and the lord's whole body). It
// reads no speed and no heading of his. Castellan Vane keeps no mark past its card (no card of vane.ts calls `hold`),
// his pikes stand to the recovery's end and are sunk before the next tell, and the solid props inside a lord's ring go
// at its lock (kit/addenda/009-a-lords-ring.md, rule 2). So at a lock of Phase II what a player can change is where
// the knight is, and no more. A knight OVER his body is asked by the rider's own module (shoveWay), with the real
// rider's module; with the contract's stand-in rider the check runs from his place.
//
// WHAT IS HELD HERE, by the lords' real rules under Node (the fixture of tests/sim/boss/lords/helpers.ts), NO ride of
// the page and no picture: on the tick before each lock of Phase II the state is copied; the knight is then set at
// every place of a grid over the WHOLE floor the ring leaves his body, the copy is run one tick, and the rules say
// what they told. Held: at every lock, at every place, the slot's own card is told: no fallback, no harmless
// recovery. So no place a player can ride to brings the key. And the scan is not blind: set OUTSIDE the ring, where
// no player rides, the same scan brings the fallback at every lock of a card that lays a danger mark, and the painter
// (src/world/bodies/lord.ts, lordPoseAt) names `p2-v2-rec-1` in the recovery that follows: the key is laid there, by
// this test. A card that lays no danger mark in its tell (the phase's second) asks no way out and is told as itself
// outside the ring too: the table's moments in that card's place never come.
// WHAT IS NOT HELD: places between the grid's (its step is a pick below); a fight in which the rules were brought to
// a state these histories do not reach; a ride of the game. A red here says a place inside the ring now leaves the
// knight no way out in Phase II: then the key is one a player meets, and its painter judges it at the size of the game.
// No number of the game is typed: the ring, the stand, the bodies and the times are the data's and the rules'; the
// grid, the loops and the histories are picks of this test and are named.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { LORDS, lordBody, lordPoseAt } from '../../../src/world/bodies/lord';
import type { LordMoment } from '../../../src/world/bodies/lord';
import { kit, lordFixture, own, rideTo, tick, toGate, warn } from '../../sim/boss/lords/helpers';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's time limit is a named number of its own.
const LIMIT_MS = 120_000;
vi.setConfig({ testTimeout: LIMIT_MS });

const ROOT = join(__dirname, '..', '..', '..');
const PART = 'body-la1-castellan-vane';
const VANE = LORDS.find((l) => l.part === PART)!;
/** The key this file is of: a name of his part's list, no number. */
const KEY = 'p2-v2-rec-1';
/** The phase of that key, by its name. */
const PHASE = Number(/^p(\d+)-/.exec(KEY)![1]);
const SETS = (JSON.parse(readFileSync(join(ROOT, 'assets-src', PART, 'part.json'), 'utf8')) as { looks: { sets: Record<string, string[]> }[] }).looks[0]!.sets;
const keys = (set: string): number => SETS[set]?.length ?? 0;

type F = ReturnType<typeof lordFixture>;
type Vec = { x: number; y: number };

// PICKS OF THIS TEST, no numbers of the game.
/** The grid's step the test holds, in the knight's own radius: two places to a radius, four to his width. */
const HELD_STEP_IN_RADII = 1 / 2;
/**
 * A finer probe of the same clauses, asked by hand and never by the test list:
 *   VANE_SEVENTH_STEP=0.25 npx vitest run tests/world/rider/vane-seventh-key.test.ts
 * The step in the knight's radius; only a step finer than the held one is taken. A probe's figure is STATED in the
 * recipe; what the test holds is the step above.
 */
const PROBE_STEP_IN_RADII = Number(process.env.VANE_SEVENTH_STEP);
const GRID_STEP_IN_RADII = PROBE_STEP_IN_RADII > 0 && PROBE_STEP_IN_RADII < HELD_STEP_IN_RADII ? PROBE_STEP_IN_RADII : HELD_STEP_IN_RADII;
/**
 * The loops of the phase whose locks are scanned: the first and one that follows. READ at the lords' builder's code,
 * Dec 11, 2026, not changed: a tell is longer only in Phase I's first loop (frame.ts, tellSOf), and no card of his
 * reads the loop or draws a lot (vane.ts, cards.ts), so by the rules as read every loop of Phase II is alike.
 */
const LOOPS = 2;
/** Where the outside place lies, in shares of the room the ring leaves his body: outside, where no player rides. */
const OUTSIDE_SHARE = 2;
/** Ticks enough for an entrance, a break and the loops: a limit of the test's loops, no time of the game. */
const MOST_TICKS = 30_000;
/** The arithmetic's own width, no measure of the game. */
const HAIR = 1e-9;

/** Where the knight is kept through the fight BEFORE a lock (he is set down each tick, as the no-road test sets him), in shares of the room about the ring's middle. */
interface History { name: string; at: (lord: Vec) => Vec }
const HISTORIES: History[] = [
  { name: 'kept at the ring\'s middle', at: () => ({ x: 0, y: 0 }) },
  { name: 'kept on him', at: (lord) => lord },
  { name: 'kept at the wall behind him', at: (lord) => { const d = Math.hypot(lord.x, lord.y) || 1; return { x: lord.x / d, y: lord.y / d }; } },
];

interface Told { loop: number; slot: number; card: string; step: string; fallback: boolean }
interface Lock { loop: number; slot: number; card: string; marks: number; /** How many different sets of marks the card laid over the grid's places. */ markLooks: number; places: number; overBody: number; atWall: number; notTold: Told[]; outside: Told; outsideNamed: string[]; lordAt: Vec }
interface Scan { locks: Lock[]; slots: number; gap: number; riderR: number; clear: number; fightLeft: boolean }

/** A fight of his brought to the gate of the phase before the key's, the knight kept by a history. */
function toThePhase(f: F, set: () => void): void {
  warn(f);
  for (let i = 0; i < MOST_TICKS && f.state.boss!.stage !== 'fight'; i++) { set(); tick(f); }
  for (let i = 0; i < MOST_TICKS && own(f).phase < PHASE; i++) {
    if (own(f).step !== 'break') toGate(f);
    set();
    tick(f);
  }
}

/** The painter's reading of the tick, of an item filled as the scene fills it (as the no-road test fills it). */
function named(f: F): string {
  const boss = f.state.boss!;
  const e = f.state.enemies.find((x) => x.id === boss.enemyId)!;
  const at: LordMoment = { id: e.id, state: boss.pose, phase: boss.phase ?? 1, stateSince: e.act?.since, until: e.act?.until, card: e.act?.card ? e.act.card : undefined, hitAt: undefined, open: boss.open === true };
  return lordPoseAt(lordBody(VANE.id, VANE.part, VANE.land), keys, at, f.state.clock.tick).frame;
}

const scans = new Map<string, Scan>();
/** Every lock of the phase's first loops, each scanned over the grid and once outside the ring; made once a history and a rider's module. */
function scan(history: History, realRider: boolean): Scan {
  const id = `${history.name}/${realRider}`;
  const had = scans.get(id);
  if (had) return had;
  const f = lordFixture({ land: VANE.land, rider: realRider });
  const riderR = f.data.number('rider_body_radius_L');
  const room = (): number => f.state.boss!.ring!.r - riderR;
  const lordNow = (): { pos: Vec; radius: number } => { const b = f.state.boss!; return f.state.enemies.find((x) => x.id === b.enemyId)!; };
  const place = (u: Vec): Vec => { const ring = f.state.boss!.ring!; return { x: ring.x + u.x * room(), y: ring.y + u.y * room() }; };
  const set = (): void => {
    const ring = f.state.boss?.ring;
    if (!ring) return;
    const b = lordNow();
    rideTo(f, place(history.at({ x: (b.pos.x - ring.x) / room(), y: (b.pos.y - ring.y) / room() })));
  };
  toThePhase(f, set);
  const ring = f.state.boss!.ring!;
  const step = riderR * GRID_STEP_IN_RADII;
  const grid: Vec[] = [];
  const n = Math.floor(room() / step);
  for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) if (Math.hypot(i * step, j * step) <= room()) grid.push({ x: ring.x + i * step, y: ring.y + j * step });
  // the wall's own places too, at as many bearings as the grid has columns: the grid's corners do not touch it
  for (let a = 0; a < 2 * n; a++) grid.push({ x: ring.x + Math.cos((a / (2 * n)) * Math.PI * 2) * room(), y: ring.y + Math.sin((a / (2 * n)) * Math.PI * 2) * room() });
  const told = (): Told => { const o = own(f); return { loop: o.loop, slot: o.slot, card: o.card, step: o.step, fallback: o.fallback }; };
  const out: Scan = { locks: [], slots: 0, gap: 0, riderR, clear: kit(f).wayOutClearL, fightLeft: false };
  const loop0 = own(f).loop;
  const slotsSeen = new Set<number>();
  for (let i = 0; i < MOST_TICKS && own(f).phase === PHASE && own(f).loop < loop0 + LOOPS; i++) {
    set();
    const before = structuredClone(f.state);
    const o0 = own(f), was = `${o0.loop}/${o0.slot}`, wasStep = o0.step;
    tick(f);
    const o1 = own(f);
    // A lock: the tick the rules begin a slot's tell (startTell), or answer it at once with no tell.
    const locked = o1.phase === PHASE && o1.loop < loop0 + LOOPS && ((o1.step === 'tell' && wasStep !== 'tell') || (`${o1.loop}/${o1.slot}` !== was && o1.step !== 'approach' && o1.step !== 'rest'));
    if (!locked) continue;
    const after = f.state;
    const b = lordNow();
    const lock: Lock = { loop: o1.loop, slot: o1.slot, card: o1.card, marks: o1.hazards.length, markLooks: 0, places: grid.length, overBody: 0, atWall: 0, notTold: [], outside: told(), outsideNamed: [], lordAt: { ...b.pos } };
    slotsSeen.add(o1.slot);
    const looks = new Set<string>();
    for (const p of grid) {
      f.state = structuredClone(before);
      rideTo(f, p);
      if (Math.hypot(p.x - b.pos.x, p.y - b.pos.y) < b.radius + riderR) lock.overBody += 1;
      if (Math.hypot(p.x - ring.x, p.y - ring.y) >= room() - HAIR) lock.atWall += 1;
      tick(f);
      const t = told();
      if (t.step !== 'tell' || t.fallback || t.card !== lock.card || t.slot !== lock.slot) lock.notTold.push(t);
      looks.add(JSON.stringify(own(f).hazards.map((id) => f.state.hazards.find((x) => x.id === id)?.shape)));
    }
    lock.markLooks = looks.size;
    // outside the ring, where no player rides: what the same scan brings, and the keys the painter names to the next slot
    f.state = structuredClone(before);
    const far = place({ x: OUTSIDE_SHARE, y: 0 });
    rideTo(f, far);
    tick(f);
    lock.outside = told();
    for (let k = 0; k < MOST_TICKS && own(f).phase === PHASE && own(f).slot === lock.slot && own(f).loop === lock.loop && own(f).step !== 'rest'; k++) {
      lock.outsideNamed.push(named(f));
      rideTo(f, far);
      tick(f);
    }
    lock.outsideNamed = [...new Set(lock.outsideNamed)];
    f.state = after;
    out.locks.push(lock);
  }
  out.slots = slotsSeen.size;
  const b = lordNow();
  out.gap = ring.r - Math.hypot(b.pos.x - ring.x, b.pos.y - ring.y) - b.radius;
  out.fightLeft = f.state.boss?.stage !== 'fight';
  scans.set(id, out);
  return out;
}

const RIDERS = [
  { name: 'the contract\'s stand-in rider (the check runs from his place)', real: false },
  { name: 'the real rider\'s module (a knight over his body is asked by shoveWay)', real: true },
];

describe(`Castellan Vane, the seventh key no ride lays (${KEY}): no place inside the ring brings it`, () => {
  it('the scan\'s way is sound: a state laid back from its copy rides on tick for tick as the state itself', () => {
    for (const { real } of RIDERS) {
      const a = lordFixture({ land: VANE.land, rider: real }), b = lordFixture({ land: VANE.land, rider: real });
      toThePhase(a, () => undefined);
      toThePhase(b, () => undefined);
      b.state = structuredClone(b.state);
      const loop0 = own(a).loop;
      for (let i = 0; i < MOST_TICKS && own(a).loop < loop0 + LOOPS; i++) { tick(a); tick(b); }
      expect(own(a).loop).toBe(loop0 + LOOPS);
      expect(JSON.stringify(b.state)).toBe(JSON.stringify(a.state));
    }
  });

  for (const r of RIDERS) for (const h of HISTORIES) {
    it(`${r.name}, the knight ${h.name}: every slot of the phase locks in each loop scanned, and the grid holds places over his body and on the wall`, () => {
      const s = scan(h, r.real);
      expect(s.fightLeft).toBe(false);
      expect(s.slots).toBeGreaterThan(1);
      expect(s.locks.length).toBe(s.slots * LOOPS);
      for (const l of s.locks) {
        expect(l.places).toBeGreaterThan(0);
        expect(l.overBody, `${l.loop}/${l.slot}`).toBeGreaterThan(0);
        expect(l.atWall, `${l.loop}/${l.slot}`).toBeGreaterThan(0);
      }
    });

    it(`${r.name}, the knight ${h.name}: at every lock of the phase he stands at one place, and between his body and the wall lies more than the knight's width and more than the clear disk`, () => {
      const s = scan(h, r.real);
      for (const l of s.locks) {
        expect(Math.hypot(l.lordAt.x - s.locks[0]!.lordAt.x, l.lordAt.y - s.locks[0]!.lordAt.y), `${l.loop}/${l.slot}`).toBeLessThan(HAIR);
      }
      expect(s.gap).toBeGreaterThan(2 * s.riderR);
      expect(s.gap).toBeGreaterThan(s.clear);
    });

    it(`${r.name}, the knight ${h.name}: AT EVERY LOCK, AT EVERY PLACE OF THE GRID INSIDE THE RING, THE SLOT'S OWN CARD IS TOLD: no fallback and no harmless recovery`, () => {
      const s = scan(h, r.real);
      expect(s.locks.length).toBeGreaterThan(0);
      for (const l of s.locks) expect(l.notTold, `loop ${l.loop}, slot ${l.slot}, ${l.card}`).toEqual([]);
    });

    it(`${r.name}, the knight ${h.name}: the scan is not blind: set OUTSIDE the ring, where no player rides, at the lock of a card that lays a danger mark he is told the fallback, and the painter names the key in what follows: the key is laid there`, () => {
      const s = scan(h, r.real);
      const marked = s.locks.filter((l) => l.marks > 0);
      expect(new Set(marked.map((l) => l.loop)).size).toBe(LOOPS);
      for (const l of marked) {
        expect(l.outside.fallback, `loop ${l.loop}, slot ${l.slot}, ${l.card}`).toBe(true);
        expect(l.outsideNamed, `loop ${l.loop}, slot ${l.slot}, ${l.card}`).toContain(KEY);
      }
    });

    it(`${r.name}, the knight ${h.name}: what the marks of a lock hang on: the card of the most marks lays them the same at every place of the grid, a card of fewer aims them by the knight's place, and each loop is as the first`, () => {
      const s = scan(h, r.real);
      const most = Math.max(...s.locks.map((l) => l.marks));
      const fixed = s.locks.filter((l) => l.marks === most);
      const aimed = s.locks.filter((l) => l.marks > 0 && l.marks < most);
      expect(fixed.length).toBe(LOOPS);
      expect(aimed.length).toBe(LOOPS);
      for (const l of fixed) expect(l.markLooks, `loop ${l.loop}, slot ${l.slot}, ${l.card}`).toBe(1);
      for (const l of aimed) expect(l.markLooks, `loop ${l.loop}, slot ${l.slot}, ${l.card}`).toBeGreaterThan(1);
      const first = s.locks.filter((l) => l.loop === s.locks[0]!.loop).map((l) => [l.slot, l.card, l.marks, l.markLooks, l.lordAt]);
      for (const loop of new Set(s.locks.map((l) => l.loop))) expect(s.locks.filter((l) => l.loop === loop).map((l) => [l.slot, l.card, l.marks, l.markLooks, l.lordAt])).toEqual(first);
    });

    it(`${r.name}, the knight ${h.name}: a card that lays no danger mark in its tell asks no way out: set outside the ring too he is told that card, and the key is not named`, () => {
      const s = scan(h, r.real);
      for (const l of s.locks.filter((x) => x.marks === 0)) {
        expect(l.outside, `loop ${l.loop}, slot ${l.slot}, ${l.card}`).toEqual({ loop: l.loop, slot: l.slot, card: l.card, step: 'tell', fallback: false });
        expect(l.outsideNamed, `loop ${l.loop}, slot ${l.slot}, ${l.card}`).not.toContain(KEY);
      }
    });
  }
});
