// A RED: a test alone, no file of src. Found in the fifty-sixth sweep (my record ELITES 135).
// The plan: game-plan/ENEMIES-elites.md l.57, Heavy Cleave's Recovery of the Ironclad Captain: "active
// Shield-Wall Rally links snap immediately". The snap is the contract's moment 'linksSnap' (./links-snap.test.ts),
// and the sound hears it (src/sound/signals.ts). It is said for HIS active links.
// THE FAULT: src/sim/enemies/elites/play.ts `snap` asks, of each body in the hand's list of whom he linked,
// whether it is linked "whoever laid it" (src/sim/enemies/hand.ts `linked`), and that list is emptied by a snap
// alone (`forget`), not when his link runs out. So: his link runs out in its own time; the War Banner of his own
// land (the Warhorn Herald, game-plan/ENEMIES-rosters.md l.83) links the same body, which is unlinked by then
// (src/sim/enemies/banner.ts: its own record `ai.rally` and the host's link); his next Recovery says a snap,
// and no link of his is cut.
// The Banner's link is laid here by hand as its hand lays it, the two records. Not about the view of the
// field: the bed is laid at the window itself, by name (makeEliteBed). No number of the game is typed here.
import { describe, expect, it } from 'vitest';
import type { Enemy } from '../../../../src/sim/contract/index';
import { eliteNumber } from '../../../../src/sim/enemies/elites/index';
import { half, makeEliteBed, momentsOf, NEVER, runOut, start } from './bed';
import type { EliteBed } from './bed';

/** A test of this file reads the data's views through a bed: the rule's least for one that reads a carried file, in the machine's milliseconds. No number of the game. */
const LIMIT_MS = 60_000;
const SNAP = 'linksSnap';
const RALLY = 'Shield-Wall Rally, Ironclad Captain';
const CLEAVE = 'Heavy Cleave, Ironclad Captain';
const rally = (key: string): number => eliteNumber(RALLY, key);
const cleave = (key: string): number => eliteNumber(CLEAVE, key);

/** The Captain's Rally on one walker, played out and run past the link's own end; then, or not, a Banner's link on that walker; then his Heavy Cleave to its end. */
function ride(banner: boolean): { bed: EliteBed; walker: Enemy; snaps: number; ranOut: number } {
  const bed = makeEliteBed('Ironclad Captain');
  bed.rider(rally('reach_L'), 0);
  const walker = bed.regular(half(rally('reach_L')), 0);
  runOut(bed, start(bed, RALLY));
  expect(bed.links.map((l) => l.targets), 'his Rally links the walker').toEqual([[walker.id]]);
  const ranOut = bed.links[0]!.until;
  bed.bag().cds = bed.bag().cds.map(() => NEVER);
  expect(ranOut, 'the link outlives the card').toBeGreaterThan(bed.state.clock.tick);
  bed.step(ranOut - bed.state.clock.tick);
  expect(bed.state.clock.tick, 'his link has run out').toBe(ranOut);
  if (banner) {
    // The Banner stands beyond the Captain's reach, on the far side of him; its link as src/sim/enemies/banner.ts lays it.
    const herald = bed.regular(-(rally('reach_L') + rally('reach_L')), 0);
    walker.ai['rally'] = { by: herald.id, until: NEVER };
    bed.host.link(herald, [walker], NEVER, false);
  }
  bed.rider(half(cleave('range_L')), 0);
  runOut(bed, start(bed, CLEAVE));
  const snaps = momentsOf(bed).filter((m) => m.id === bed.e.id && m.beat === SNAP).length;
  return { bed, walker, snaps, ranOut };
}

describe('Ironclad Captain: the snap of Heavy Cleave\'s Recovery is of his own links (ENEMIES-elites.md l.57)', () => {
  it('his link ran out and no other is laid: his Recovery lets go and says no snap', () => {
    const { bed, snaps, ranOut } = ride(false);
    expect(bed.unlinks.map((u) => u.by), 'he lets go once').toEqual([bed.e.id]);
    expect(bed.unlinks[0]!.tick, 'after his link ran out').toBeGreaterThan(ranOut);
    expect(snaps).toBe(0);
  }, LIMIT_MS);

  it('RED: his link ran out and a Banner has linked the same body since: his Recovery says no snap, the link is not his', () => {
    const { bed, snaps, ranOut } = ride(true);
    expect(bed.unlinks.map((u) => u.by), 'he lets go once').toEqual([bed.e.id]);
    expect(bed.unlinks[0]!.tick, 'after his link ran out').toBeGreaterThan(ranOut);
    expect(bed.links.length, 'he laid no link after the first: the second is the Banner\'s').toBe([RALLY, 'the Banner'].length);
    expect(bed.links[1]!.by, 'the Banner\'s').not.toBe(bed.e.id);
    expect(snaps, 'no snap of a link that is not his').toBe(0);
  }, LIMIT_MS);
});
