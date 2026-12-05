// Sun-Priestess (game-plan/ENEMIES-elites.md l.262): one test a card. It reads, it lays its tell, it hurts where
// the plan says, it ends. The bed and the proof are ./bed.ts; every place below is made of the card's own
// numbers, read by their keys.
import { describe, expect, it } from 'vitest';
import { eliteNumber } from '../../../../src/sim/enemies/elites/index';
import { half, makeEliteBed, prove, runOut, start } from './bed';
import { ringPrintsAura } from './looks';

describe('Sun-Priestess (ENEMIES-elites.md l.262)', () => {
  it('Solar Standard: a neutral ring, then the link on the regulars it reaches', () => {
    prove({
      heading: 'Solar Standard, Sun-Priestess',
      rider: (n) => ({ x: n('reach_L'), y: 0 }),
      setup: (bed, n) => void bed.regular(half(n('reach_L')), 0),
      marks: () => 1,
      after: (bed, seen, n) => {
        expect(bed.links.length).toBe(1);
        expect(bed.links[0]!.targets.length).toBe(1);
        expect(bed.links[0]!.speedOnly).toBe(false);
        // The link lasts the card's duration from the strike's first tick.
        const at = bed.cards.findIndex((c) => c.heading === 'Solar Standard, Sun-Priestess');
        expect(bed.links[0]!.until - seen.laid[0]!.liveAt).toBe(bed.cards[at]!.rally!.ticks);
        // "`Cooldown` 7.50 s after zone expires" (l.272): the cooldown counts from the link's end, not the recovery's.
        expect(seen.end).toBeLessThan(bed.links[0]!.until);
        expect(bed.bag().cds[at]).toBe(bed.links[0]!.until + bed.ctx.ticks(n('cooldown_s')));
      },
    });
  });
  // "No red danger mark. Broken warm bone-gold sunburst ring, radius 3.20 L, unfolds radially around her
  // planted staff point for 0.90 s" (l.273); "anchoring a fixed ground aura zone (radius 3.20 L)" (l.275);
  // "the 3.20 L gold circle" (l.278). The lead's ruling of Dec 5, 2026, 5:56 AM MT: "YES, your pick, both
  // 'aura' ... The Solar Standard's ring lies about her planted staff point and stays when she walks on, so
  // its mark's shape is the zone's own and not her body's: hold that in its test."
  it('Solar Standard: the ring of its tell prints the contract\'s neutral mark `aura`, and the shape it is drawn by is the zone\'s own: where the staff is planted at the strike, at the zone\'s reach, locked through the Strike and following nobody (l.273, l.275, l.278; R71; the lead, 6:15 AM)', () => {
    const { t, ring } = ringPrintsAura('Solar Standard, Sun-Priestess');
    // The Strike is ridden to its end: the staff was planted on its first tick, and the zone stands on.
    const drawn = { ...ring.mark!.shape };
    expect(t.bed.state.clock.tick).toBe(ring.endAt);
    const zone = t.bed.bag().zone;
    expect(zone).not.toBeNull();
    expect(drawn).toEqual({ kind: 'circle', x: zone!.x, y: zone!.y, r: zone!.r });
    expect(zone!.r).toBe(t.n('reach_L'));
    // The ring followed nobody through the Strike (./looks: the shape of every tick is the shape laid), and
    // the zone it marked outlasts it by the card's own time.
    expect(zone!.until - ring.liveAt).toBe(t.bed.ctx.ticks(t.n('duration_s')));
    expect(zone!.until).toBeGreaterThan(ring.endAt);
  });
  it('Sunburst Split-Orb: one shot, then a pair that splits sideways where it stops', () => {
    prove({
      heading: 'Sunburst Split-Orb, Sun-Priestess',
      rider: (n) => ({ x: n('range_L'), y: 0 }),
      marks: () => 1,
      hits: (n) => [{ x: half(n('travel_L')), y: 0 }, { x: n('travel_L'), y: half(n('split_L')) }, { x: n('travel_L'), y: -half(n('split_L')) }],
      misses: (n) => [{ x: -half(n('travel_L')), y: 0 }],
      after: (bed, seen, n) => {
        expect(seen.laid.map((l) => l.form)).toEqual(['shot', 'shot', 'shot']);
        expect(seen.laid.map((l) => l.cls)).toEqual(['Hit', 'Graze', 'Graze']);
        // The pair is laid as the orb stops, warns for the pause, then flies for its own time.
        expect(seen.laid[1]!.at).toBe(seen.laid[0]!.endAt);
        expect(seen.laid[1]!.liveAt - seen.laid[1]!.at).toBe(bed.ctx.ticks(n('pause_s')));
        expect(seen.laid[1]!.endAt - seen.laid[1]!.liveAt).toBe(bed.ctx.ticks(n('split_s')));
      },
    });
  });
  it('Solar Standard plants a zone: a regular that comes into it is linked to the zone\'s end, up to its count, where the staff stands, held or not, until it ends or she leaves (l.275)', () => {
    const heading = 'Solar Standard, Sun-Priestess';
    const n = (key: string): number => eliteNumber(heading, key);
    const lay = (): ReturnType<typeof makeEliteBed> => {
      const bed = makeEliteBed('Sun-Priestess');
      bed.rider(n('reach_L'), 0);
      bed.regular(half(n('reach_L')), 0);
      runOut(bed, start(bed, heading));
      expect(bed.links.length).toBe(1);
      return bed;
    };
    const bed = lay();
    const end = bed.links[0]!.until;
    // She walks off: the zone stays where the staff was planted.
    bed.e.pos = { x: n('reach_L') + n('reach_L') + n('reach_L'), y: 0 };
    const atStaff = bed.regular(0, half(n('reach_L')));
    const atHer = bed.regular(bed.e.pos.x, half(n('reach_L')));
    bed.step();
    expect(bed.links.length).toBe(2);
    expect(bed.links[1]!.targets).toEqual([atStaff.id]);
    expect(bed.links[1]!.until).toBe(end);
    expect(bed.links.some((l) => l.targets.includes(atHer.id))).toBe(false);
    // No more than the card's count are linked at once; a place opens when a linked body falls.
    const crowd = Array.from({ length: n('targets') }, () => bed.regular(0, -half(n('reach_L'))));
    bed.step();
    const linkedNow = (): number => bed.links.flatMap((l) => l.targets).filter((id) => bed.state.enemies.some((o) => o.id === id && !o.gone)).length;
    const ofCrowd = (): number => crowd.filter((c) => bed.links.some((l) => l.targets.includes(c.id))).length;
    const before = ofCrowd();
    expect(linkedNow()).toBe(n('targets'));
    expect(before).toBeLessThan(crowd.length);
    atStaff.gone = true;
    bed.step();
    expect(linkedNow()).toBe(n('targets'));
    expect(ofCrowd()).toBe(before + 1);
    // A linked body that walks out of the zone is let go, it alone, and its place is filled; back in, it is
    // a body that comes in ("links break if a regular leaves 3.20 L", l.275).
    const walker = crowd.find((c) => bed.links.some((l) => l.targets.includes(c.id)))!;
    const home = { ...walker.pos };
    walker.pos = { x: 0, y: -(n('reach_L') + n('reach_L')) };
    expect(bed.unlinks).toEqual([]);
    bed.step();
    expect(bed.unlinks).toEqual([{ by: bed.e.id, tick: bed.state.clock.tick, targets: [walker.id] }]);
    expect(ofCrowd()).toBe(crowd.length);
    crowd.find((c) => c !== walker)!.gone = true;
    walker.pos = home;
    bed.step();
    expect(bed.unlinks.length).toBe(1);
    expect(bed.links[bed.links.length - 1]!.targets).toEqual([walker.id]);
    // Held, she still has her zone: a place that opens is filled.
    const heldBed = lay();
    heldBed.e.stunUntil = heldBed.state.clock.tick + heldBed.ctx.ticks(n('strike_s'));
    heldBed.regular(0, half(n('reach_L')));
    heldBed.step();
    expect(heldBed.links.length).toBe(2);
    // After the zone's end none is linked by it.
    const late = lay();
    late.step(late.links[0]!.until - late.state.clock.tick);
    late.regular(0, half(n('reach_L')));
    late.step();
    expect(late.links.length).toBe(1);
    // Nor after she left.
    const left = lay();
    left.leave();
    left.regular(0, half(n('reach_L')));
    left.step();
    expect(left.links.length).toBe(1);
  });
});
