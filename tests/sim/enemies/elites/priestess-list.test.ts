// THE SUN-PRIESTESS'S LIST OF WHOM SHE LINKED IS OF HER OWN LINKS (the lead's line el53 of Dec 11, 2026,
// 4:33 PM MT: "The Sun-Priestess stays STATED until a test probes her"). A FACT: green as the hand stands,
// with the cure of the Captain's false snap (play.ts `shed`, ./snap-not-his.test.ts) and without it.
// The plan: game-plan/ENEMIES-elites.md l.275, the Solar Standard: "links break if a regular leaves 3.20 L";
// the break is the contract's moment 'linksSnap' (./links-snap.test.ts), said for HER links.
// THE FAULT THAT WAS, of two other hands (my record ELITES 135, ELITES 136): a hand's list of whom it linked
// stood on after its link ran out, and `snap` asks of each body in it whether it is linked "whoever laid it"
// (src/sim/enemies/hand.ts `linked`); so a War Banner's link on the same body was said as the hand's own.
// HERS HAS NO SUCH CASE, AND HERE IT IS ASKED: her links end with her zone; once the zone is over nothing of
// hers reads the list (`tendZone` returns with no zone), and her next Standard writes the list whole of the
// bodies it links (play.ts, the rally of a Strike), before the zone's first tick asks who stands out of it.
// HER LAND HAS NO WAR BANNER BUT HERSELF (game-plan/ENEMIES-rosters.md l.471: the Sun-Priestess is the Scorched
// Wastes' "War Banner + Skirmisher"; none of its ten regulars is one, l.376 to l.458). So no other hand of her
// land lays a link, and another's link on a body of her list is laid here by hand, the two records as a
// Banner's hand lays it (src/sim/enemies/banner.ts), to ASK the list: it is no state her land is known to
// reach. No freeze is laid here: the Standard under a freeze is another row (O2998).
// Not about the view of the field: the bed is laid at the window itself, by name (makeEliteBed). No number of
// the game is typed here.
import { describe, expect, it } from 'vitest';
import type { Enemy } from '../../../../src/sim/contract/index';
import { eliteNumber } from '../../../../src/sim/enemies/elites/index';
import { half, makeEliteBed, momentsOf, NEVER, runOut, start, stepWhile } from './bed';
import type { EliteBed } from './bed';

/** A test of this file reads the data's views through a bed: the rule's least for one that reads a carried file, in the machine's milliseconds. No number of the game. */
const LIMIT_MS = 60_000;
const SNAP = 'linksSnap';
const HEADING = 'Solar Standard, Sun-Priestess';
const n = (key: string): number => eliteNumber(HEADING, key);

/** The moments the Priestess has said, in their order. */
const said = (bed: EliteBed): string[] => momentsOf(bed).filter((m) => m.id === bed.e.id).map((m) => m.beat);
/** How far a body stands from a place. */
const far = (o: Enemy, x: number, y: number): number => Math.hypot(o.pos.x - x, o.pos.y - y);

/** Her Standard on one walker, the zone lain to its end: the bed, the walker, the card's place, where the zone lay and how many ticks the ride took. */
function zoneOver(): { bed: EliteBed; walker: Enemy; at: number; lay: { x: number; y: number; r: number }; span: number } {
  const bed = makeEliteBed('Sun-Priestess');
  bed.rider(n('reach_L'), 0);
  const walker = bed.regular(half(n('reach_L')), 0);
  const began = bed.state.clock.tick;
  const at = start(bed, HEADING);
  runOut(bed, at);
  expect(bed.links.map((l) => [l.by, l.targets]), 'her Standard links the walker').toEqual([[bed.e.id, [walker.id]]]);
  const zone = bed.bag().zone;
  expect(zone, 'her zone lies').not.toBeNull();
  const lay = { x: zone!.x, y: zone!.y, r: zone!.r };
  const end = bed.links[0]!.until;
  bed.bag().cds = bed.bag().cds.map(() => NEVER);
  stepWhile(bed, () => bed.state.clock.tick <= end, () => bed.step(), 'the end of her zone');
  expect(bed.bag().zone, 'her zone is over').toBeNull();
  expect(bed.unlinks, 'her link ran out: she let nothing go').toEqual([]);
  expect(said(bed), 'and said no snap').not.toContain(SNAP);
  return { bed, walker, at, lay, span: bed.state.clock.tick - began };
}

/** A Banner out of the Standard's reach, on the far side of her, links the walker: its link as src/sim/enemies/banner.ts lays it. The Banner. */
function bannerLinks(bed: EliteBed, walker: Enemy): Enemy {
  const herald = bed.regular(bed.e.pos.x - (n('reach_L') + n('reach_L')), bed.e.pos.y);
  walker.ai['rally'] = { by: herald.id, until: NEVER };
  bed.host.link(herald, [walker], NEVER, false);
  return herald;
}

/** The Banner's link on the walker stands as it was laid, and she has let nothing go. */
function bannerStands(bed: EliteBed, walker: Enemy, herald: Enemy, what: string): void {
  expect(bed.unlinks, `${what}: she lets nothing go`).toEqual([]);
  expect(bed.links.filter((l) => l.by === herald.id).map((l) => l.targets), `${what}: the Banner's link, once`).toEqual([[walker.id]]);
  expect(walker.ai['rallyUntil'], `${what}: the Banner's link lives`).toBe(NEVER);
}

describe('Sun-Priestess: her list of whom she linked is of her own links (ENEMIES-elites.md l.275)', () => {
  it('her zone over, a Banner links the body she had linked and it walks out of where the zone lay: she says nothing and lets nothing go', () => {
    const { bed, walker, lay, span } = zoneOver();
    const herald = bannerLinks(bed, walker);
    const before = said(bed).length;
    walker.pos = { x: lay.x, y: lay.y - (lay.r + lay.r) };
    expect(far(walker, lay.x, lay.y), 'out of where her zone lay').toBeGreaterThan(lay.r);
    // As long again as the whole ride of her Standard took, her cards held back.
    bed.step(span);
    expect(said(bed).slice(before), 'no moment of hers').toEqual([]);
    expect(bed.links.filter((l) => l.by === bed.e.id).length, 'no link of hers after the first').toBe(1);
    bannerStands(bed, walker, herald, 'her zone over');
  }, LIMIT_MS);

  it('her next Standard, that body out of its reach and bearing a Banner\'s link, a fresh walker in it: her list is the fresh walker alone on every tick of the zone, and nothing snaps', () => {
    const { bed, walker, lay } = zoneOver();
    const herald = bannerLinks(bed, walker);
    walker.pos = { x: lay.x, y: lay.y - (lay.r + lay.r) };
    // "At least one eligible unlinked walking desert regular is inside 3.20 L" (l.272): one for her next Standard.
    const fresh = bed.regular(bed.e.pos.x, bed.e.pos.y + half(n('reach_L')));
    bed.rider(bed.e.pos.x + n('reach_L'), bed.e.pos.y);
    const before = said(bed).length;
    const at = start(bed, HEADING);
    let ticks = 0;
    const each = (): void => {
      const zone = bed.bag().zone;
      if (!zone) return;
      ticks += 1;
      expect(far(walker, zone.x, zone.y), 'the walker stands out of her second zone').toBeGreaterThan(zone.r);
      expect(far(herald, zone.x, zone.y), 'the Banner stands out of it').toBeGreaterThan(zone.r);
      expect(far(fresh, zone.x, zone.y), 'the fresh walker stands in it').toBeLessThanOrEqual(zone.r);
      expect(bed.bag().rallied, `her list on tick ${bed.state.clock.tick} of her second zone`).toEqual([fresh.id]);
    };
    runOut(bed, at, each);
    bed.bag().cds = bed.bag().cds.map(() => NEVER);
    stepWhile(bed, () => bed.bag().zone !== null, () => bed.step(1, each), 'the end of her second zone');
    expect(ticks, 'her second zone lay').toBeGreaterThan(0);
    expect(said(bed).slice(before), 'no snap of a link that is not hers').not.toContain(SNAP);
    expect(bed.links.filter((l) => l.by === bed.e.id).map((l) => l.targets), 'her two Standards, one walker each').toEqual([[walker.id], [fresh.id]]);
    bannerStands(bed, walker, herald, 'her second zone');
  }, LIMIT_MS);
});
