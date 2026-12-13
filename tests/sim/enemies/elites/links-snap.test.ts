// The snap of a link that ends while its caster lives: the contract's moment 'linksSnap' (contract 3, V2,
// src/sim/contract/events.ts ENEMY_BEATS; the mapper's row O451: the beats of the second hand's cards are the
// hand's to send). Three lines of game-plan/ENEMIES-elites.md end a link before its time with the caster alive:
// l.57 (Heavy Cleave's Recovery: "active Shield-Wall Rally links snap immediately"), l.542 (the Chime-Staff
// broken: "any active `Harmonic Cadence` rally links on LA8 statues snap instantly") and l.275 (the Sun-
// Priestess's zone: "links break if a regular leaves 3.20 L"). The snap of a caster that is killed is the
// module's own (src/sim/enemies/index.ts, settled with its agent by mail, Dec 3, 2026). Said once, the caster's
// own, only when a body it linked is still linked on that tick: a link that ran out is none, a linked body that
// is gone is none. Every place and time below is made of the cards' own numbers, read by their keys.
import { describe, expect, it, vi } from 'vitest';
import type { DataId, Enemy, EnemyHit } from '../../../../src/sim/contract/index';
import { eliteCards, eliteHas, eliteNumber, elites } from '../../../../src/sim/enemies/elites/index';
import { makeBed } from '../driver';
import { atWindowItself, half, idByName, makeEliteBed, momentsOf, NEVER, runOut, start } from './bed';
import type { EliteBed } from './bed';

/**
 * The time limit of every test of this file that names none beside its own title, in the machine's
 * milliseconds: a named number of its own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT: none stands on
 * vitest's own; the keeper's row O3634). No test of this file rides the real loop. No number of the game.
 */
const FILE_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const SNAP = 'linksSnap';

/** The ticks the bed's elite said the snap on, by the steps given. */
function snapsOver(bed: EliteBed, run: (each: () => void) => void): number[] {
  const at: number[] = [];
  let had = momentsOf(bed).filter((m) => m.beat === SNAP).length;
  run(() => {
    const now = momentsOf(bed).filter((m) => m.beat === SNAP).length;
    for (let i = had; i < now; i++) at.push(bed.state.clock.tick);
    had = now;
  });
  return at;
}

describe('Ironclad Captain: Heavy Cleave\'s Recovery snaps the Rally\'s links (ENEMIES-elites.md l.57)', () => {
  const RALLY = 'Shield-Wall Rally, Ironclad Captain';
  const CLEAVE = 'Heavy Cleave, Ironclad Captain';
  const rally = (key: string): number => eliteNumber(RALLY, key);
  const cleave = (key: string): number => eliteNumber(CLEAVE, key);

  /** The Captain with his Rally played out on one walker of his land (or on none), the rider then in his Cleave. */
  const rallied = (ally: boolean): { bed: EliteBed; walker: Enemy | null } => {
    const bed = makeEliteBed('Ironclad Captain');
    bed.rider(rally('reach_L'), 0);
    const walker = ally ? bed.regular(half(rally('reach_L')), 0) : null;
    if (ally) {
      runOut(bed, start(bed, RALLY));
      expect(bed.links.length).toBe(1);
      expect(bed.links[0]!.targets).toEqual([walker!.id]);
    }
    bed.rider(half(cleave('range_L')), 0);
    return { bed, walker };
  };

  /** Heavy Cleave from its start to its end: the ticks of the snap, the tick its Recovery began, the unlinks. */
  const cleaveOut = (bed: EliteBed): { snaps: number[]; recovery: number } => {
    let recovery = -1;
    const at = start(bed, CLEAVE);
    bed.bag().cds = bed.bag().cds.map(() => NEVER);
    const snaps = snapsOver(bed, (each) => void runOut(bed, at, () => {
      if (recovery < 0 && bed.keys().st === 'recover') recovery = bed.state.clock.tick;
      each();
    }));
    expect(recovery).toBeGreaterThan(0);
    return { snaps, recovery };
  };

  it('a link still live when the Recovery begins: the snap is said once, his own, on that tick', () => {
    const { bed } = rallied(true);
    const { snaps, recovery } = cleaveOut(bed);
    // The link was live at that tick: it is cut, it did not run out.
    expect(bed.links[0]!.until).toBeGreaterThan(recovery);
    expect(snaps).toEqual([recovery]);
    const said = momentsOf(bed).filter((m) => m.beat === SNAP);
    expect(said.map((m) => [m.id, m.body])).toEqual([[bed.e.id, bed.e.body]]);
    expect(bed.unlinks).toEqual([{ by: bed.e.id, tick: recovery }]);
  });

  it('no link laid: the Recovery lets go as before and says no snap', () => {
    const { bed } = rallied(false);
    const { snaps, recovery } = cleaveOut(bed);
    expect(bed.unlinks).toEqual([{ by: bed.e.id, tick: recovery }]);
    expect(snaps).toEqual([]);
  });

  it('a link that ran out before the Recovery is none: no snap', () => {
    const { bed } = rallied(true);
    const end = bed.links[0]!.until;
    bed.bag().cds = bed.bag().cds.map(() => NEVER);
    while (bed.state.clock.tick < end) bed.step();
    const { snaps, recovery } = cleaveOut(bed);
    expect(recovery).toBeGreaterThan(end);
    expect(snaps).toEqual([]);
  });

  it('the one linked body gone before the Recovery: no snap', () => {
    const { bed, walker } = rallied(true);
    walker!.gone = true;
    const { snaps, recovery } = cleaveOut(bed);
    expect(bed.links[0]!.until).toBeGreaterThan(recovery);
    expect(snaps).toEqual([]);
  });
});

describe('Chime Caller: the Chime-Staff broken snaps the Cadence\'s links (ENEMIES-elites.md l.542)', () => {
  const CADENCE = 'Harmonic Cadence, Chime Caller';
  const ARC = 'Resonant Chime-Staff, Chime Caller';
  const cadence = (key: string): number => eliteNumber(CADENCE, key);
  const arc = (key: string): number => eliteNumber(ARC, key);
  const staffs = (bed: EliteBed): Enemy[] => bed.state.enemies.filter((o) => o.form === 'part' && o.parent === bed.e.id && !o.gone);

  /** The Caller with her staff planted in the Bell-Arc's tell, after a Cadence on one walker of her land (or on none). */
  const planted = (ally: boolean): { bed: EliteBed; staff: Enemy } => {
    const bed = makeEliteBed('Chime Caller');
    bed.rider(half(arc('rangeFrom_L') + arc('range_L')), 0);
    if (ally) {
      bed.regular(-half(cadence('reach_L')), 0);
      runOut(bed, start(bed, CADENCE));
      expect(bed.links.length).toBeGreaterThan(0);
    }
    start(bed, ARC);
    bed.bag().cds = bed.bag().cds.map(() => NEVER);
    expect(staffs(bed).length).toBe(1);
    return { bed, staff: staffs(bed)[0]! };
  };
  /** A hit of the rider's that takes the staff's whole health, as the module hands it to the holder's hand (Hand.partHit). */
  const breakIt = (bed: EliteBed, staff: Enemy): number => {
    const hit: EnemyHit = { enemyId: staff.id, amount: staff.maxHp, crit: false, weapon: 'test.weapon' as DataId };
    return elites.partHit!(bed.state, bed.ctx, bed.e, staff, staff.maxHp, hit, bed.host);
  };

  it('a Cadence link still live when the staff breaks: the snap is said once, hers, before the staff\'s own moment, on that tick', () => {
    const { bed, staff } = planted(true);
    const broke = bed.state.clock.tick;
    expect(bed.links[bed.links.length - 1]!.until).toBeGreaterThan(broke);
    expect(breakIt(bed, staff)).toBe(staff.maxHp);
    expect(bed.unlinks).toEqual([{ by: bed.e.id, tick: broke }]);
    expect(momentsOf(bed).filter((m) => m.beat === SNAP || m.beat === 'staffBroken').map((m) => [m.id, m.beat])).toEqual([[bed.e.id, SNAP], [bed.e.id, 'staffBroken']]);
  });

  it('no Cadence laid: the staff breaks and no snap is said', () => {
    const { bed, staff } = planted(false);
    expect(breakIt(bed, staff)).toBe(staff.maxHp);
    expect(momentsOf(bed).filter((m) => m.beat === SNAP || m.beat === 'staffBroken').map((m) => m.beat)).toEqual(['staffBroken']);
  });
});

describe('Sun-Priestess: a linked regular that leaves the zone snaps its link (ENEMIES-elites.md l.275)', () => {
  const HEADING = 'Solar Standard, Sun-Priestess';
  const n = (key: string): number => eliteNumber(HEADING, key);
  const zone = (): { bed: EliteBed; walker: Enemy } => {
    const bed = makeEliteBed('Sun-Priestess');
    bed.rider(n('reach_L'), 0);
    const walker = bed.regular(half(n('reach_L')), 0);
    runOut(bed, start(bed, HEADING));
    expect(bed.links.length).toBe(1);
    bed.bag().cds = bed.bag().cds.map(() => NEVER);
    return { bed, walker };
  };
  const out = (): { x: number; y: number } => ({ x: 0, y: -(n('reach_L') + n('reach_L')) });

  it('the body walks out while the zone is live: the snap is said once, hers, on the tick it is let go', () => {
    const { bed, walker } = zone();
    expect(snapsOver(bed, (each) => bed.step(1, each))).toEqual([]);
    walker.pos = out();
    const snaps = snapsOver(bed, (each) => bed.step(1, each));
    const tick = bed.unlinks[0]!.tick;
    expect(bed.unlinks).toEqual([{ by: bed.e.id, tick, targets: [walker.id] }]);
    expect(tick).toBeLessThan(bed.links[0]!.until);
    expect(snaps.length).toBe(1);
    expect(momentsOf(bed).filter((m) => m.beat === SNAP).map((m) => [m.id, m.body])).toEqual([[bed.e.id, bed.e.body]]);
    // Out it stays: it is let go once, and said once.
    expect(snapsOver(bed, (each) => bed.step(half(bed.links[0]!.until - bed.state.clock.tick), each))).toEqual([]);
  });

  it('the body stays in to the zone\'s end: the link runs out and no snap is said', () => {
    const { bed } = zone();
    const end = bed.links[0]!.until;
    const snaps = snapsOver(bed, (each) => {
      while (bed.state.clock.tick <= end) bed.step(1, each);
    });
    expect(bed.bag().zone).toBeNull();
    expect(bed.unlinks).toEqual([]);
    expect(snaps).toEqual([]);
  });

  it('the linked body gone, where it would be out: no link of a body that is gone is let go, and no snap is said', () => {
    const { bed, walker } = zone();
    walker.gone = true;
    walker.pos = out();
    expect(snapsOver(bed, (each) => bed.step(half(bed.links[0]!.until - bed.state.clock.tick), each))).toEqual([]);
    expect(bed.unlinks).toEqual([]);
  });
});

describe('in the real module on LA1.1: the Captain\'s Heavy Cleave snaps the link of the Boar Raider beside him (l.57)', () => {
  it('the Raider is linked by the Rally, the rider comes into the Cleave, and the snap is said once on the tick the module lets the Raider go', () => {
    const RALLY = 'Shield-Wall Rally, Ironclad Captain';
    const CLEAVE = 'Heavy Cleave, Ironclad Captain';
    const bed = atWindowItself(makeBed());
    expect(bed.state.meta.start.level).toBe('LA1.1');
    const all = eliteCards((sec) => bed.ctx.ticks(sec), bed.data.stepHz);
    const rally = all.find((c) => c.heading === RALLY)!;
    const cards = all.filter((c) => c.elite === rally.elite);
    const far = Math.max(...cards.filter((c) => eliteHas(c.heading, 'range_L')).map((c) => eliteNumber(c.heading, 'range_L')));
    const rider = bed.state.rider.pos;
    const e = bed.put(idByName(rally.elite).id, 'namedElite', { x: rider.x + far, y: rider.y });
    const side = half(rally.rally!.reach);
    const raider = bed.put(idByName('Boar Raider').id, 'regular', { x: e.pos.x + half(side), y: e.pos.y + side });
    const live = (): boolean => typeof raider.ai['rallyUntil'] === 'number' && raider.ai['rallyUntil'] > bed.state.clock.tick;
    const said = (): number => bed.events.filter((x) => x.type === 'enemyBeat' && x.beat === SNAP && x.id === e.id).length;
    const most = cards.reduce((sum, c) => sum + c.cooldown, 0);
    let linkedAt = -1;
    let until = -1;
    let cutAt = -1;
    let was = false;
    for (let i = 0; i < most && cutAt < 0; i++) {
      // Once the Raider is linked the rider stands in front of the Captain, half the Cleave's range away.
      if (linkedAt >= 0) bed.state.rider.pos = { x: e.pos.x - half(eliteNumber(CLEAVE, 'range_L')), y: e.pos.y };
      bed.step(1, () => {
        const now = live();
        if (now && linkedAt < 0) {
          linkedAt = bed.state.clock.tick;
          until = raider.ai['rallyUntil'] as number;
        }
        if (was && !now && cutAt < 0) cutAt = bed.state.clock.tick;
        was = now;
      });
    }
    expect(linkedAt, 'the Raider is linked').toBeGreaterThan(0);
    expect(cutAt, 'the Raider is let go').toBeGreaterThan(linkedAt);
    // Cut, not run out: the link had time left; and the Raider lives.
    expect(cutAt).toBeLessThan(until);
    expect(raider.gone).toBe(false);
    expect(e.gone).toBe(false);
    expect(said()).toBe(1);
    const ev = bed.events.find((x) => x.type === 'enemyBeat' && x.beat === SNAP);
    expect(ev).toMatchObject({ id: e.id, body: e.body });
  });
});
