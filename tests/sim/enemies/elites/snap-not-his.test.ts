// THE SNAP OF HEAVY CLEAVE'S RECOVERY IS OF HIS OWN LINKS (a fault found in the fifty-sixth sweep, my record
// ELITES 135; cured on the lead's line el52 of Dec 11, 2026, 3:50 PM MT, this file its failing test first).
// The plan: game-plan/ENEMIES-elites.md l.57, Heavy Cleave's Recovery of the Ironclad Captain: "active
// Shield-Wall Rally links snap immediately". The snap is the contract's moment 'linksSnap' (./links-snap.test.ts),
// and the sound hears it (src/sound/signals.ts). It is said for HIS active links.
// THE FAULT THAT WAS: src/sim/enemies/elites/play.ts `snap` asks, of each body in the hand's list of whom he
// linked, whether it is linked "whoever laid it" (src/sim/enemies/hand.ts `linked`), and that list was emptied
// by a snap alone (`forget`), not when his link ran out. So: his link runs out in its own time; the War Banner
// of his own land (the Warhorn Herald, game-plan/ENEMIES-rosters.md l.83) links the same body, which is
// unlinked by then (src/sim/enemies/banner.ts: its own record `ai.rally` and the host's link); his next
// Recovery said a snap, and no link of his was cut.
// THE CURE (play.ts `shed`): a body is taken off his list on the first tick it bears no living link, in the
// hand's own tick, before any body thinks, whether he thinks on that tick or is held.
// THE SAME LIST IS READ BY THE CHIME CALLER (probed after the cure, the lead's line el52 (3)): by his broken
// staff (l.543 as the plan reads here: "any active `Harmonic Cadence` rally links on LA8 statues snap
// instantly") and by his pulse (l.554: "refreshes the next-Graze boost on each living linked statue ... (no new
// links ...)"), and LA8 has its own War Banner (the Standard of Dawn, ENEMIES-rosters.md l.895). Without the
// cure the broken staff said a snap of the Banner's link, and the pulse, come late after a freeze of the
// Caller, laid a link of the Caller's own over the Banner's, wrote the tick of a refresh on the body and said
// 'cadence'. The Sun-Priestess's zone has no such case: it makes the list anew of the living links on every
// tick it lies (`tendZone`), and nothing of hers reads the list once the zone is over.
// The Banner's link is laid here by hand as its hand lays it, the two records. Not about the view of the
// field: the bed is laid at the window itself, by name (makeEliteBed). No number of the game is typed here.
import { describe, expect, it } from 'vitest';
import type { DataId, Enemy, EnemyHit } from '../../../../src/sim/contract/index';
import { eliteNumber, elites } from '../../../../src/sim/enemies/elites/index';
import { half, makeEliteBed, momentsOf, NEVER, runOut, start } from './bed';
import type { EliteBed } from './bed';

/** A test of this file reads the data's views through a bed: the rule's least for one that reads a carried file, in the machine's milliseconds. No number of the game. */
const LIMIT_MS = 60_000;
const SNAP = 'linksSnap';
/** One step of the bed: a count of the machine's, no number of the game. */
const ONE_TICK = 1;
const RALLY = 'Shield-Wall Rally, Ironclad Captain';
const CLEAVE = 'Heavy Cleave, Ironclad Captain';
const rally = (key: string): number => eliteNumber(RALLY, key);
const cleave = (key: string): number => eliteNumber(CLEAVE, key);

/** The moments 'linksSnap' the bed's elite has said. */
const snapsOf = (bed: EliteBed): number => momentsOf(bed).filter((m) => m.id === bed.e.id && m.beat === SNAP).length;

/** The Captain's Rally on one walker, played out: the bed, the walker and the tick his link ends, his cards held back. */
function linkedOne(): { bed: EliteBed; walker: Enemy; ranOut: number } {
  const bed = makeEliteBed('Ironclad Captain');
  bed.rider(rally('reach_L'), 0);
  const walker = bed.regular(half(rally('reach_L')), 0);
  runOut(bed, start(bed, RALLY));
  expect(bed.links.map((l) => l.targets), 'his Rally links the walker').toEqual([[walker.id]]);
  const ranOut = bed.links[0]!.until;
  bed.bag().cds = bed.bag().cds.map(() => NEVER);
  expect(ranOut, 'the link outlives the card').toBeGreaterThan(bed.state.clock.tick);
  return { bed, walker, ranOut };
}

/** A Banner beyond the elite's reach `reach`, on the far side of him, links the walker: its link as src/sim/enemies/banner.ts lays it. The Banner. */
function bannerLinks(bed: EliteBed, walker: Enemy, reach: number = rally('reach_L')): Enemy {
  const herald = bed.regular(-(reach + reach), 0);
  walker.ai['rally'] = { by: herald.id, until: NEVER };
  bed.host.link(herald, [walker], NEVER, false);
  return herald;
}

/** His Heavy Cleave from its start to its end, the rider in its range. */
function cleaveOut(bed: EliteBed): void {
  bed.rider(half(cleave('range_L')), 0);
  runOut(bed, start(bed, CLEAVE));
}

/** His link run out in its own time; then, or not, a Banner's link on that walker; then his Heavy Cleave to its end. */
function ride(banner: boolean): { bed: EliteBed; walker: Enemy; snaps: number; ranOut: number } {
  const { bed, walker, ranOut } = linkedOne();
  bed.step(ranOut - bed.state.clock.tick);
  expect(bed.state.clock.tick, 'his link has run out').toBe(ranOut);
  if (banner) bannerLinks(bed, walker);
  cleaveOut(bed);
  return { bed, walker, snaps: snapsOf(bed), ranOut };
}

describe('Ironclad Captain: the snap of Heavy Cleave\'s Recovery is of his own links (ENEMIES-elites.md l.57)', () => {
  it('his link ran out and no other is laid: his Recovery lets go and says no snap', () => {
    const { bed, snaps, ranOut } = ride(false);
    expect(bed.unlinks.map((u) => u.by), 'he lets go once').toEqual([bed.e.id]);
    expect(bed.unlinks[0]!.tick, 'after his link ran out').toBeGreaterThan(ranOut);
    expect(snaps).toBe(0);
  }, LIMIT_MS);

  it('his link ran out and a Banner has linked the same body since: his Recovery says no snap, the link is not his', () => {
    const { bed, snaps, ranOut } = ride(true);
    expect(bed.unlinks.map((u) => u.by), 'he lets go once').toEqual([bed.e.id]);
    expect(bed.unlinks[0]!.tick, 'after his link ran out').toBeGreaterThan(ranOut);
    expect(bed.links.length, 'he laid no link after the first: the second is the Banner\'s').toBe(2);
    expect(bed.links[1]!.by, 'the Banner\'s').not.toBe(bed.e.id);
    expect(snaps, 'no snap of a link that is not his').toBe(0);
  }, LIMIT_MS);

  it('his list holds the walker to the last tick of his link and no longer, whether he thinks on that tick or is held', () => {
    for (const held of [false, true]) {
      const { bed, walker, ranOut } = linkedOne();
      const left = ranOut - bed.state.clock.tick;
      // Held from here to as long after his link's end as it is before it: he has no think on the tick it ends.
      if (held) bed.e.stunUntil = ranOut + left;
      bed.step(left - ONE_TICK);
      expect(bed.state.clock.tick, 'the last tick of his link').toBe(ranOut - ONE_TICK);
      expect(bed.bag().rallied, `the list, his link live${held ? ', held' : ''}`).toEqual([walker.id]);
      bed.step();
      expect(bed.state.clock.tick, 'his link has run out').toBe(ranOut);
      expect(bed.bag().rallied, `the list, his link over${held ? ', held' : ''}`).toEqual([]);
    }
  }, LIMIT_MS);

  it('held while his link runs out, a Banner linking the same body before he thaws: his Recovery says no snap', () => {
    const { bed, walker, ranOut } = linkedOne();
    const thaw = ranOut + (ranOut - bed.state.clock.tick);
    bed.e.stunUntil = thaw;
    bed.step(ranOut - bed.state.clock.tick);
    expect(bed.state.clock.tick, 'his link has run out, he is held').toBe(ranOut);
    bannerLinks(bed, walker);
    bed.step(thaw - bed.state.clock.tick);
    expect(bed.state.clock.tick, 'he thaws').toBe(thaw);
    cleaveOut(bed);
    expect(bed.unlinks.map((u) => u.by), 'he lets go once').toEqual([bed.e.id]);
    expect(snapsOf(bed), 'no snap of a link that is not his').toBe(0);
  }, LIMIT_MS);

  it('his own link live when the Recovery begins is his still: one snap (the cure takes no living link off the list)', () => {
    const { bed, walker, ranOut } = linkedOne();
    cleaveOut(bed);
    expect(bed.unlinks.length, 'he lets go once').toBe(1);
    expect(bed.unlinks[0]!.tick, 'before his link would have run out').toBeLessThan(ranOut);
    expect(walker.gone, 'the walker lives').toBe(false);
    expect(snapsOf(bed)).toBe(1);
  }, LIMIT_MS);
});

describe('Chime Caller: his broken staff and his pulse are of his own links (ENEMIES-elites.md l.543, l.554)', () => {
  const CADENCE = 'Harmonic Cadence, Chime Caller';
  const STAFF = 'Resonant Chime-Staff, Chime Caller';
  const BROKEN = 'staffBroken';
  const PULSE = 'cadence';
  /** A weapon's name for a hit made by hand: no rule here reads it. */
  const WEAPON = 'snap-not-his' as DataId;
  const cadence = (key: string): number => eliteNumber(CADENCE, key);
  const staff = (key: string): number => eliteNumber(STAFF, key);
  /** The moments the Caller has said, in their order. */
  const said = (bed: EliteBed): string[] => momentsOf(bed).filter((m) => m.id === bed.e.id).map((m) => m.beat);
  const linksOf = (bed: EliteBed, by: Enemy): number => bed.links.filter((l) => l.by === by.id).length;

  /** The Caller's Cadence on one walker, played out, the rider in his staff's range: the bed, the walker, the card's place, the tick of its strike and the tick his link ends, his cards held back. */
  function linkedOne(): { bed: EliteBed; walker: Enemy; at: number; struck: number; ranOut: number } {
    const bed = makeEliteBed('Chime Caller');
    bed.rider(half(staff('rangeFrom_L') + staff('range_L')), 0);
    const walker = bed.regular(-half(cadence('reach_L')), 0);
    const at = start(bed, CADENCE);
    const struck = runOut(bed, at).laid[0]!.liveAt;
    expect(bed.links.map((l) => l.targets), 'his Cadence links the walker').toEqual([[walker.id]]);
    const ranOut = bed.links[0]!.until;
    bed.bag().cds = bed.bag().cds.map(() => NEVER);
    expect(ranOut, 'the link outlives the card').toBeGreaterThan(bed.state.clock.tick);
    return { bed, walker, at, struck, ranOut };
  }

  /** His staff's card begun on the next tick and the staff broken by one hit of its whole health. */
  function breakStaff(bed: EliteBed, at: number): void {
    bed.bag().cds = bed.bag().cds.map((_, i) => (i === at ? NEVER : 0));
    bed.step();
    const part = bed.state.enemies.find((o) => o.form === 'part' && o.parent === bed.e.id && !o.gone);
    expect(part, 'his staff is planted').toBeDefined();
    const hit: EnemyHit = { enemyId: part!.id, amount: part!.maxHp, crit: false, weapon: WEAPON };
    elites.partHit!(bed.state, bed.ctx, bed.e, part!, part!.maxHp, hit, bed.host);
  }

  it('his link ran out and a Banner has linked the same body since: his staff, broken, says its own moment and no snap', () => {
    for (const banner of [false, true]) {
      const { bed, walker, at, ranOut } = linkedOne();
      bed.step(ranOut - bed.state.clock.tick);
      expect(bed.state.clock.tick, 'his link has run out').toBe(ranOut);
      const before = said(bed).length;
      if (banner) bannerLinks(bed, walker, cadence('reach_L'));
      breakStaff(bed, at);
      expect(said(bed).slice(before), `no snap of a link that is not his${banner ? ', a Banner\'s on the body' : ''}`).toEqual([BROKEN]);
    }
  }, LIMIT_MS);

  it('his own link live when his staff is broken is his still: the snap, then the staff\'s own moment', () => {
    const { bed, at, ranOut } = linkedOne();
    const before = said(bed).length;
    breakStaff(bed, at);
    expect(bed.state.clock.tick, 'before his link would have run out').toBeLessThan(ranOut);
    expect(said(bed).slice(before)).toEqual([SNAP, BROKEN]);
  }, LIMIT_MS);

  it('held past the end of his link, a Banner linking the same body before he thaws: his late pulse passes the Banner\'s link by', () => {
    const { bed, walker, struck, ranOut } = linkedOne();
    const due = struck + bed.ctx.ticks(cadence('refresh_s'));
    const now = bed.state.clock.tick;
    expect(due, 'his pulse is to come').toBeGreaterThan(now);
    // Held from the next tick to a tick past the end of his link: his pulse is that much later (l.20).
    const wait = ranOut - now + ONE_TICK;
    bed.e.stunUntil = now + ONE_TICK + wait;
    bed.step(ranOut - now);
    expect(bed.state.clock.tick, 'his link has run out, he is held').toBe(ranOut);
    expect(linksOf(bed, bed.e), 'no pulse came while he was held').toBe(1);
    const herald = bannerLinks(bed, walker, cadence('reach_L'));
    const before = said(bed).length;
    bed.step(due + wait - bed.state.clock.tick - ONE_TICK);
    expect(bed.bag().refreshAt, 'his pulse is due on the next tick').toBe(due + wait);
    bed.step();
    expect(bed.bag().refreshAt, 'his pulse has come').toBeLessThan(0);
    expect(linksOf(bed, bed.e), 'he lays no link over the Banner\'s').toBe(1);
    expect(linksOf(bed, herald), 'the Banner\'s link, once').toBe(1);
    expect(walker.rallyRefreshedAt, 'no tick of a refresh is written on a body that bears no link of his').toBeUndefined();
    expect(said(bed).slice(before), 'a pulse that finds no link of his says nothing').toEqual([]);
    expect(said(bed), 'it would have said this').not.toContain(PULSE);
  }, LIMIT_MS);
});
