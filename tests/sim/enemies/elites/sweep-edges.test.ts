// The edges a sweep of small changes found unheld (the lead's el32, Dec 10, 2026: "a sweep of small changes over
// your own src against its fast tests: name each change no test catches and write the missing test, tests
// alone"). Forty changes of one sign each (a `<=` for a `<`, an `&&` for an `||`, a `+` for a `-`, ...) were
// laid one at a time over src/sim/enemies/elites and the folder's fast tests run on each; thirteen stood. One
// block a line below: what the line says, held where the folder's beds never stood. The beds of this folder
// lay the elite at the ground's origin and the rider on its x (./bed.ts `makeEliteBed`, `PLAYS`), so a sign of
// the body's own place, of a bearing's y or of the rider's x changed nothing a test read: these stand off both.
// Four of the thirteen change nothing while a fact of the data or of the module holds; the two facts of the
// cards are held at the foot, so that a card that ends one says so here.
// Every length and time is the card's own, read by its key.
import { describe, expect, it } from 'vitest';
import { eliteTrimMeasures } from '../../../../src/data/index';
import type { Vec } from '../../../../src/sim/contract/index';
import { births, eliteCards, eliteHas, eliteNumber } from '../../../../src/sim/enemies/elites/index';
import type { Card, Lock, Look } from '../../../../src/sim/enemies/elites/index';
import { half, loopBound, makeEliteBed, NEVER, start } from './bed';
import type { EliteBed } from './bed';

/** A test of this file reads the data's views through a bed: the rule's least for one that reads a carried file. */
const LIMIT_MS = 60_000;

const eliteOf = (heading: string): string => heading.slice(heading.indexOf(',') + 1).trim();
const num = (heading: string) => (key: string): number => eliteNumber(heading, key);
/** The next number above `d`: as near past an edge as a place can lie. */
const justPast = (d: number): number => d * (1 + Number.EPSILON);
const cardOf = (bed: EliteBed, heading: string): Card => {
  const card = bed.cards.find((c) => c.heading === heading);
  if (!card) throw new Error(`The hand holds no ${heading}`);
  return card;
};
/** A lock of a body at `o`, the rider at `a`, the bearing from the one to the other. */
const lockOf = (o: Vec, a: Vec): Lock => {
  const d = Math.hypot(a.x - o.x, a.y - o.y);
  return { ox: o.x, oy: o.y, ux: (a.x - o.x) / d, uy: (a.y - o.y) / d, ax: a.x, ay: a.y, vx: 0, vy: 0 };
};
/** What a card's "When" reads (../../../../src/sim/enemies/elites/cards.ts `Look`), with the rider `d` away and this lock. */
const lookOf = (bed: EliteBed, d: number, lock: Lock): Look => ({
  state: bed.state, e: bed.e, d, cool: () => false, fresh: -1, regulars: () => [], adds: 0, bear: (_child, sites) => [...sites], lock: () => ({ ...lock }),
});
/** A place off both axes, `far` L from the ground's origin each way: no bed of this folder lays a body there. */
const off = (far: number): Vec => ({ x: far + far, y: far + far + far });

describe('the edges of a card\'s range (ENEMIES-elites.md l.108, l.147, l.457)', () => {
  it('the Wolf\'s next lunge is asked with the rider AT the re-check\'s range ("within 3.00 L", l.108), and not a hair past it', () => {
    const heading = 'Triple Briar Lunge, Alpha Dire Wolf';
    const n = num(heading);
    const bed = makeEliteBed(eliteOf(heading));
    const card = cardOf(bed, heading);
    const lock = lockOf({ x: 0, y: 0 }, { x: n('again_L'), y: 0 });
    expect(card.again(lookOf(bed, n('again_L'), lock))).not.toBeNull();
    expect(card.again(lookOf(bed, justPast(n('again_L')), lock))).toBeNull();
  }, LIMIT_MS);

  it('a veteran\'s added act that asks the rider within a length of its trim is asked with him AT that length, and not a hair past it (l.24; the Witch\'s l.147, "if rider stays in 4.80 L")', () => {
    const bed = makeEliteBed('Ironclad Captain');
    const asked: string[] = [];
    for (const card of eliteCards((s) => bed.ctx.ticks(s), bed.data.stepHz, true)) {
      if (card.trim === null) continue;
      const within = (eliteTrimMeasures(eliteOf(card.heading)).numbers as Record<string, number | undefined>)['trimWithin_L'];
      if (within === undefined) continue;
      for (const act of card.acts) {
        if (!act.gate) continue;
        const lock = lockOf({ x: 0, y: 0 }, { x: within, y: 0 });
        expect(act.gate(lookOf(bed, within, lock), lock), card.heading).not.toBeNull();
        expect(act.gate(lookOf(bed, justPast(within), lock), lock), card.heading).toBeNull();
        asked.push(card.heading);
      }
    }
    // The line the sweep changed is the Witch's; the others of the same words are asked beside it.
    expect(asked).toContain('Crossed Hex-Wands, Elder Briar Witch');
  }, LIMIT_MS);

  it('the Huntsman\'s inward reel is asked with the rider AT the hollow\'s edge, and not a hair past it (l.457)', () => {
    const heading = 'Chain-Snare Orbit, Huntsman of the Glade';
    const n = num(heading);
    const bed = makeEliteBed(eliteOf(heading), false, true);
    const gates = cardOf(bed, heading).acts.filter((act) => act.gate);
    expect(gates.length, 'the veteran\'s card holds the trim\'s act, with a check of its own').toBeGreaterThan(0);
    const lock = lockOf({ x: 0, y: 0 }, { x: n('inner_L'), y: 0 });
    for (const act of gates) {
      expect(act.gate!(lookOf(bed, n('inner_L'), lock), lock)).not.toBeNull();
      expect(act.gate!(lookOf(bed, justPast(n('inner_L')), lock), lock)).toBeNull();
    }
  }, LIMIT_MS);
});

describe('a place made of a lock that lies on neither axis', () => {
  it('the Warlock\'s Cinder Burst lies where Orb 3 ended ON ITS BEARING, at its whole range and at the wall that ended it short (l.411)', () => {
    const heading = 'Tri-Orb Barrage, Brimstone Warlock';
    const n = num(heading);
    const bed = makeEliteBed(eliteOf(heading), false, true);
    const card = cardOf(bed, heading);
    const third = card.acts[card.acts.length - 1]!;
    const burst = third.marks.find((m) => m.ends > 0);
    expect(burst, 'the veteran\'s third orb is followed by a mark').toBeDefined();
    const o = off(n('travel_L'));
    // The bearing leans on both axes, and more on y than on x.
    const lock = lockOf(o, { x: o.x + n('travel_L'), y: o.y + n('travel_L') + n('travel_L') });
    for (const far of [n('travel_L'), half(n('travel_L'))]) {
      const shape = burst!.make(far === n('travel_L') ? lock : { ...lock, far }).shape;
      expect(shape.kind).toBe('circle');
      if (shape.kind !== 'circle') continue;
      expect(shape.x).toBeCloseTo(o.x + lock.ux * far);
      expect(shape.y).toBeCloseTo(o.y + lock.uy * far);
    }
  }, LIMIT_MS);

  it('the Judicator marches down the axis FROM HIS BOOTS the rider stands on, each of the four, wherever he stands (l.507)', () => {
    const heading = 'Cardinal Bastion March, Judicator of the Gate';
    const n = num(heading);
    const bed = makeEliteBed(eliteOf(heading));
    const card = cardOf(bed, heading);
    const d = half((eliteHas(heading, 'rangeFrom_L') ? n('rangeFrom_L') : 0) + n('range_L'));
    // His boots further from the ground's origin than the axis is wide, so that the origin's axes are not his.
    const o = off(n('range_L') + n('axis_L'));
    const ways: Vec[] = [{ x: 1, y: 0 }, { x: 0, y: 1 }, { x: -1, y: 0 }, { x: 0, y: -1 }];
    for (const w of ways) {
      const lock = card.when(lookOf(bed, d, lockOf(o, { x: o.x + w.x * d, y: o.y + w.y * d })));
      expect(lock, `the rider ${d} L down (${w.x}, ${w.y}) of his boots`).not.toBeNull();
      expect({ x: lock!.ux, y: lock!.uy }).toEqual(w);
    }
    // Off every axis of his by more than its width: no march.
    expect(card.when(lookOf(bed, d, lockOf(o, { x: o.x + d * Math.SQRT1_2, y: o.y + d * Math.SQRT1_2 })))).toBeNull();
  }, LIMIT_MS);

  it('a summon bears no child within its clear length OF THE RIDER, where he stands on a circle off both axes (l.21)', () => {
    const bed = makeEliteBed('Ironclad Captain');
    let asked = 0;
    for (const veteran of [false, true]) {
      for (const card of eliteCards((s) => bed.ctx.ticks(s), bed.data.stepHz, veteran)) {
        const s = card.summon;
        if (!s) continue;
        const o = off(s.clear);
        const facing = lockOf(o, { x: o.x + s.clear, y: o.y + s.clear + s.clear });
        const spots = s.spots(facing);
        expect(spots.length, card.heading).toBeGreaterThan(0);
        spots.forEach((stood, i) => {
          // The rider on the `i`-th circle; the body and its bearing as they were.
          const lock: Lock = { ...facing, ax: stood.x, ay: stood.y };
          const clear = spots.filter((p) => Math.hypot(p.x - stood.x, p.y - stood.y) >= s.clear);
          const born = births(s, lookOf(bed, Math.hypot(stood.x - o.x, stood.y - o.y), lock), lock);
          expect(born, `${card.heading}, the rider on circle ${i}`).toEqual(clear.slice(0, Math.max(0, Math.min(s.batch, s.cap))));
          expect(born, `${card.heading}, the rider on circle ${i}`).not.toContainEqual(stood);
          asked += 1;
        });
      }
    }
    expect(asked, 'a card with a summon was asked').toBeGreaterThan(0);
  }, LIMIT_MS);
});

describe('a root\'s last tick (the contract\'s SharedStatus.rootUntil: "a root lasts until this tick")', () => {
  // The module's own reading, ../../../../src/sim/enemies/hand.ts `rooted`: true while the tick is BEFORE
  // `rootUntil`; the weapons' the same (../../../../src/sim/weapons/frame.ts, "(s.rootUntil ?? 0) > now").
  const heading = 'Triple Briar Lunge, Alpha Dire Wolf';
  const n = num(heading);
  /** The Wolf half through its first lunge, and a root that lasts `more` ticks past this one. */
  const lunging = (more: number): { bed: EliteBed; stood: number } => {
    const bed = makeEliteBed(eliteOf(heading));
    bed.rider(n('range_L'), 0);
    const card = bed.cards[start(bed, heading)]!;
    bed.bag().cds = bed.bag().cds.map(() => NEVER);
    bed.step(card.acts[0]!.tell + Math.floor(card.acts[0]!.strike / 2));
    expect(bed.keys().st).toBe('strike');
    bed.e.status['rootUntil'] = bed.state.clock.tick + more;
    return { bed, stood: bed.e.pos.x };
  };

  it('a root that ends ON a tick holds nothing on it: the lunge goes on and its lane stands (l.20)', () => {
    const { bed, stood } = lunging(1);
    bed.step();
    expect(bed.keys().st).toBe('strike');
    expect(bed.e.pos.x).toBeGreaterThan(stood);
    expect(bed.hazards().some((h) => h.own['form'] === 'rush' && h.phase !== 'spent')).toBe(true);
  }, LIMIT_MS);

  it('one that ends on the tick AFTER halts the body where it stands and clears the lane (l.20)', () => {
    const { bed, stood } = lunging(2);
    bed.step(1, () => expect(bed.hazards().some((h) => h.own['form'] === 'rush' && h.phase !== 'spent')).toBe(false));
    expect(bed.e.pos.x).toBe(stood);
  }, LIMIT_MS);
});

describe('what a line of the hand leans on', () => {
  it('a shot of no group flies in no flock: each of the Warlock\'s three orbs ends alone (l.402)', () => {
    // ../../../../src/sim/enemies/elites/play.ts `flockOf`: "0 for a mark of no group or no shot". The key is
    // the hand's own (Hazard.own.flock); read here because no ride differs while every act holds one such shot.
    const heading = 'Tri-Orb Barrage, Brimstone Warlock';
    const n = num(heading);
    const bed = makeEliteBed(eliteOf(heading));
    bed.rider(half((eliteHas(heading, 'rangeFrom_L') ? n('rangeFrom_L') : 0) + n('range_L')), 0);
    const card = bed.cards[start(bed, heading)]!;
    const flocks = new Map<number, number>();
    const note = (): void => {
      for (const h of bed.hazards()) if (h.own['form'] === 'shot' && h.own['g'] === 0) flocks.set(h.id, Number(h.own['flock']));
    };
    note();
    const bound = loopBound(bed, 'the Warlock\'s three orbs');
    while (bed.bag().card >= 0) {
      bound();
      bed.step(1, note);
    }
    expect(flocks.size).toBe(card.acts.length);
    expect([...flocks.values()].every((flock) => flock === 0)).toBe(true);
  }, LIMIT_MS);

  it('the Chime-Staff of a part born with no health takes the Light row\'s health as it is, grown by nothing (l.540)', () => {
    // `plant`: "the holder's health over the part's as made is what the level and the land added": a part
    // made with none names no growth, and the staff's health is a number all the same.
    const heading = 'Resonant Chime-Staff, Chime Caller';
    const n = num(heading);
    const bed = makeEliteBed(eliteOf(heading));
    const born = bed.modules.enemies.spawn;
    bed.modules.enemies.spawn = (s, c, request) => {
      const made = born(s, c, request);
      if (request.form === 'part') {
        made.maxHp = 0;
        made.hp = 0;
      }
      return made;
    };
    bed.rider(half(n('rangeFrom_L') + n('range_L')), 0);
    const card = bed.cards[start(bed, heading)]!;
    const staff = bed.state.enemies.find((o) => o.form === 'part' && o.parent === bed.e.id && !o.gone);
    expect(staff, 'the staff is planted on the tell\'s first tick').toBeDefined();
    expect(card.prop, 'the card names its prop').not.toBeNull();
    expect(staff!.maxHp).toBe(card.prop!.hp);
    expect(staff!.hp).toBe(card.prop!.hp);
  }, LIMIT_MS);

  it('every mark of every card warns for a tick at least, and a body\'s own motion is a rush\'s alone', () => {
    // Two lines of ../../../../src/sim/enemies/elites/play.ts change nothing while these hold: `tend` skips a
    // late mark of a hidden cast "m.tell > 0 &&" (a mark of no tell would be laid under a hidden one), and
    // `moved` gives a body's box to nothing without both its body and its host (the shots in flight are moved
    // with no host). A card that ends either fact fails here, and its owner then holds that line by a ride.
    const bed = makeEliteBed('Ironclad Captain');
    const lock: Lock = { ...lockOf({ x: 0, y: 0 }, { x: 1, y: 0 }), at: [] };
    let marks = 0;
    for (const veteran of [false, true]) {
      for (const card of eliteCards((s) => bed.ctx.ticks(s), bed.data.stepHz, veteran)) {
        for (const act of card.acts) {
          for (const m of act.marks) {
            marks += 1;
            expect(m.tell, `${card.heading}, a ${m.form}`).toBeGreaterThan(0);
            // A card whose rings wait on the hand's own clamp (`Lock.at`) makes them of the lock's `at`.
            const laid = m.make({ ...lock, at: act.marks.map(() => 0) });
            expect(laid.motion.k === 'body', `${card.heading}, a ${m.form}`).toBe(m.form === 'rush');
          }
        }
      }
    }
    expect(marks).toBeGreaterThan(0);
  }, LIMIT_MS);
});
