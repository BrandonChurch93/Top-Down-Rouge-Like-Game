// Chime Caller (game-plan/ENEMIES-elites.md l.529): one test a card. It reads, it lays its tell, it hurts where
// the plan says, it ends. The bed and the proof are ./bed.ts; every place below is made of the card's own
// numbers, read by their keys.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../../src/data/index';
import { SceneModel } from '../../../../src/scenes/level/model';
import type { DataId, Enemy, EnemyHit, Hazard } from '../../../../src/sim/contract/index';
import { eliteNumber, elites } from '../../../../src/sim/enemies/elites/index';
import { beatsOf, cued, half, makeEliteBed, momentsOf, NEVER, prove, runOut, start, stepWhile } from './bed';
import { ringPrintsAura } from './looks';
import type { EliteBed } from './bed';

/**
 * The time limit of every test of this file that names none beside its own title, in the machine's
 * milliseconds: a named number of its own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT: none stands on
 * vitest's own; the keeper's row O3634). No test of this file rides the real loop. No number of the game.
 */
const FILE_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

describe('Chime Caller (ENEMIES-elites.md l.529)', () => {
  it('Resonant Chime-Staff: an arc round the planted staff, open on the rider', () => {
    prove({
      heading: 'Resonant Chime-Staff, Chime Caller',
      rider: (n) => ({ x: half(n('rangeFrom_L') + n('range_L')), y: 0 }),
      marks: () => 1,
      hits: (n) => [{ x: n('plant_L') - half(n('reach_L')), y: 0 }, { x: n('plant_L'), y: half(n('reach_L')) }, { x: n('plant_L'), y: -half(n('reach_L')) }],
      misses: (n) => [{ x: n('plant_L') + half(n('reach_L')), y: 0 }, { x: n('plant_L') - n('reach_L') - n('reach_L'), y: 0 }],
      after: (bed, seen, n) => {
        expect(seen.laid[0]!.form).toBe('arc');
        expect(seen.laid[0]!.cls).toBe('Hit');
        void bed; void n;
      },
    });
  });
  it('Harmonic Cadence: a neutral ring, then the link on the regulars it reaches', () => {
    prove({
      heading: 'Harmonic Cadence, Chime Caller',
      rider: (n) => ({ x: n('reach_L'), y: 0 }),
      setup: (bed, n) => void bed.regular(half(n('reach_L')), 0),
      marks: () => 1,
      after: (bed, seen) => {
        expect(bed.links.length).toBe(1);
        expect(bed.links[0]!.targets.length).toBe(1);
        expect(bed.links[0]!.speedOnly).toBe(false);
        // The link lasts the card's duration from the strike's first tick.
        expect(bed.links[0]!.until - seen.laid[0]!.liveAt).toBe(bed.cards.find((c) => c.heading === 'Harmonic Cadence, Chime Caller')!.rally!.ticks);
      },
    });
  });
  // "No red danger mark. Crisp geometric octagonal broken bone-gold aura, radius 3.40 L, unfolds from Chime
  // Caller's shadow under all danger marks for 0.92 s" (l.552). The lead's ruling of Dec 5, 2026, 5:55 AM MT:
  // "with the two auras (LA3 Drowned Toll, LA8 Harmonic Cadence)" (R71: 'aura', "a broken neutral aura about
  // a body"). The octagon is the painter's, by the card; the shape that is drawn by is the ring's own.
  it('Harmonic Cadence: the ring of its tell prints the contract\'s neutral mark `aura.chime`, the ring as it lies, from the tell\'s first tick to its last, and stands locked through the Strike (l.552; R71; the lead, 6:15 AM)', () => {
    ringPrintsAura('Harmonic Cadence, Chime Caller', 'aura.chime');
  });
  it('Harmonic Cadence refreshes its links once, on the bodies it linked that live, to the same end; a Caller that left refreshes none (l.554)', () => {
    const heading = 'Harmonic Cadence, Chime Caller';
    const n = (key: string): number => eliteNumber(heading, key);
    const lay = (): { bed: ReturnType<typeof makeEliteBed>; s1: number; kept: number; lost: number } => {
      const bed = makeEliteBed('Chime Caller');
      bed.rider(n('reach_L'), 0);
      const kept = bed.regular(half(n('reach_L')), 0);
      const lost = bed.regular(-half(n('reach_L')), 0);
      const at = start(bed, heading);
      const seen = runOut(bed, at);
      expect(bed.links.length).toBe(1);
      expect(bed.links[0]!.targets.length).toBe(2);
      // One of the two falls before the pulse.
      lost.gone = true;
      return { bed, s1: seen.laid[0]!.liveAt, kept: kept.id, lost: lost.id };
    };
    const { bed, s1, kept } = lay();
    const pulse = s1 + bed.ctx.ticks(n('refresh_s'));
    expect(pulse).toBeGreaterThan(bed.state.clock.tick);
    bed.step(pulse - bed.state.clock.tick - 1);
    expect(bed.links.length).toBe(1);
    bed.step();
    expect(bed.state.clock.tick).toBe(pulse);
    expect(bed.links.length).toBe(2);
    expect(bed.links[1]!.targets).toEqual([kept]);
    expect(bed.links[1]!.until).toBe(bed.links[0]!.until);
    expect(bed.links[1]!.speedOnly).toBe(false);
    // One pulse only: none follows for as long again.
    bed.step(bed.ctx.ticks(n('refresh_s')));
    expect(bed.links.length).toBe(2);
    // A Caller that leaves before its pulse sends none.
    const gone = lay();
    gone.bed.leave();
    gone.bed.step(gone.bed.ctx.ticks(n('refresh_s')));
    expect(gone.bed.links.length).toBe(1);
    // A Caller held for a while sends its pulse that much later (l.20: a freeze pauses all its clocks).
    const held = lay();
    const wait = held.bed.ctx.ticks(n('strike_s'));
    held.bed.e.stunUntil = held.bed.state.clock.tick + 1 + wait;
    held.bed.step(held.s1 + held.bed.ctx.ticks(n('refresh_s')) + wait - held.bed.state.clock.tick - 1);
    expect(held.bed.links.length).toBe(1);
    held.bed.step();
    expect(held.bed.links.length).toBe(2);
  });
  // The contract's Enemy.rallyRefreshedAt (R130; src/sim/contract/types.ts: "the tick on which a rally's refresh
  // last passed over this linked body ... Written by the body's owner alone ... on the tick of the refresh, on
  // each live body linked ...; the tick is written on EVERY live link ..., used or not"; the lead's order of
  // Dec 4, 2026, 11:03 PM MT: "Your play.ts ... holds a refresh of its own (a named elite's rally by host.link):
  // write the word there too, red first").
  it('the Cadence\'s pulse writes the tick of the refresh on every living body it linked, used or not, and on no other (l.554; R130)', () => {
    const heading = 'Harmonic Cadence, Chime Caller';
    const n = (key: string): number => eliteNumber(heading, key);
    const lay = (): { bed: EliteBed; pulse: number; kept: Enemy; other: Enemy; lost: Enemy; far: Enemy } => {
      const bed = makeEliteBed('Chime Caller');
      bed.rider(n('reach_L'), 0);
      const kept = bed.regular(half(n('reach_L')), 0);
      const other = bed.regular(0, half(n('reach_L')));
      const lost = bed.regular(-half(n('reach_L')), 0);
      const seen = runOut(bed, start(bed, heading));
      expect(bed.links[0]!.targets.length).toBe([kept, other, lost].length);
      // A body the rally never linked: it comes after the link was laid.
      const far = bed.regular(0, -half(n('reach_L')));
      // One of the three falls before the pulse.
      lost.gone = true;
      return { bed, pulse: seen.laid[0]!.liveAt + bed.ctx.ticks(n('refresh_s')), kept, other, lost, far };
    };
    const { bed, pulse, kept, other, lost, far } = lay();
    // Before the pulse no body says a refresh: the link itself is none.
    bed.step(pulse - bed.state.clock.tick - 1);
    for (const o of [kept, other, lost, far]) expect(o.rallyRefreshedAt).toBeUndefined();
    bed.step();
    expect(bed.state.clock.tick).toBe(pulse);
    // Every living linked body, whether its boost was used or not (the hand asks nothing of it), says this tick.
    expect(kept.rallyRefreshedAt).toBe(pulse);
    expect(other.rallyRefreshedAt).toBe(pulse);
    // The fallen one and the one never linked say none.
    expect(lost.rallyRefreshedAt).toBeUndefined();
    expect(far.rallyRefreshedAt).toBeUndefined();
    // One pulse only: the tick stands as it was written for as long again.
    bed.step(bed.ctx.ticks(n('refresh_s')));
    expect(kept.rallyRefreshedAt).toBe(pulse);
    // A Caller that leaves before its pulse writes none.
    const gone = lay();
    gone.bed.leave();
    gone.bed.step(gone.pulse - gone.bed.state.clock.tick);
    for (const o of [gone.kept, gone.other, gone.lost, gone.far]) expect(o.rallyRefreshedAt).toBeUndefined();
  });
  // LR80 (LEAD-RULINGS.md l.106: "every clock of a body stands while THAT body is held"); the enemies' builder's
  // finding of Dec 5, 2026, 6:28 AM MT and its like cure of the War Banner's hand ("the refresh lays each live
  // link to that link's own end"): a link's end is a clock of the LINKED body, which its module moves when that
  // body is held; the pulse is a clock of the Caller, which `hold` moves. So the pulse restores the boost and
  // lays "no new links" (l.554): each living link again to the end it has, and a pulse that comes late, after
  // the end the Caller first laid, still passes over a link that lives by its own end. The module's record of a
  // link's end is `ai.rallyUntil` (src/sim/enemies/hand.ts, `linked`); the tests move it as a freeze of that
  // body moves it.
  describe('Harmonic Cadence: the pulse lays each living link to that link\'s own end (l.554; LR80)', () => {
    const heading = 'Harmonic Cadence, Chime Caller';
    const n = (key: string): number => eliteNumber(heading, key);
    const lay = (): { bed: EliteBed; pulse: number; first: number; kept: Enemy; other: Enemy } => {
      const bed = makeEliteBed('Chime Caller');
      bed.rider(n('reach_L'), 0);
      const kept = bed.regular(half(n('reach_L')), 0);
      const other = bed.regular(0, half(n('reach_L')));
      const seen = runOut(bed, start(bed, heading));
      expect(bed.links.length).toBe(1);
      expect(bed.links[0]!.targets.length).toBe([kept, other].length);
      return { bed, pulse: seen.laid[0]!.liveAt + bed.ctx.ticks(n('refresh_s')), first: bed.links[0]!.until, kept, other };
    };

    it('a linked body whose own end was moved later is laid to that end, and its fellow to its own', () => {
      const { bed, pulse, first, kept, other } = lay();
      const later = first + bed.ctx.ticks(n('strike_s'));
      kept.ai['rallyUntil'] = later;
      bed.step(pulse - bed.state.clock.tick);
      expect(bed.state.clock.tick).toBe(pulse);
      const laid = bed.links.slice(1).map((l) => ({ targets: l.targets, until: l.until })).sort((a, b) => a.until - b.until);
      expect(laid).toEqual([{ targets: [other.id], until: first }, { targets: [kept.id], until: later }]);
      expect(kept.ai['rallyUntil']).toBe(later);
      expect(other.ai['rallyUntil']).toBe(first);
      expect(kept.rallyRefreshedAt).toBe(pulse);
      expect(other.rallyRefreshedAt).toBe(pulse);
    });

    it('a Caller held past the end she first laid sends her pulse, late, to the link that lives still by its own end, and to no other', () => {
      const { bed, pulse, first, kept, other } = lay();
      // She is held for the rally's whole length: her pulse comes that much later, after the end she laid.
      const wait = bed.ctx.ticks(n('duration_s'));
      const late = pulse + wait;
      expect(late).toBeGreaterThan(first);
      // One linked body was held as long itself: its own end stands that much later. The other's has not moved.
      const later = first + wait;
      expect(later).toBeGreaterThan(late);
      kept.ai['rallyUntil'] = later;
      bed.e.stunUntil = bed.state.clock.tick + 1 + wait;
      bed.step(late - bed.state.clock.tick - 1);
      expect(bed.links.length).toBe(1);
      expect(kept.rallyRefreshedAt).toBeUndefined();
      bed.step();
      expect(bed.state.clock.tick).toBe(late);
      expect(bed.links.slice(1).map((l) => ({ targets: l.targets, until: l.until }))).toEqual([{ targets: [kept.id], until: later }]);
      expect(kept.rallyRefreshedAt).toBe(late);
      expect(other.rallyRefreshedAt).toBeUndefined();
      expect(momentsOf(bed).filter((m) => m.beat === 'cadence').length).toBe(1);
    });

    it('a pulse that finds every link over lays none and says nothing', () => {
      const { bed, pulse, first } = lay();
      const wait = bed.ctx.ticks(n('duration_s'));
      bed.e.stunUntil = bed.state.clock.tick + 1 + wait;
      bed.step(pulse + wait - bed.state.clock.tick);
      expect(bed.state.clock.tick).toBeGreaterThan(first);
      expect(bed.links.length).toBe(1);
      expect(momentsOf(bed).filter((m) => m.beat === 'cadence').length).toBe(0);
      expect(bed.bag().refreshAt).toBe(-1);
    });
  });
});

// The planted Chime-Staff (ENEMIES-elites.md l.540 to l.547; contract 3A3, a part of the enemies' own;
// kit/addenda/012-sizes-and-lengths.md, rule 3: "Its target circle is the Light row's,
// `enemy_light_hurt_radius_L`, read by that name, about the staff's foot where it is planted").
describe('the planted Chime-Staff (ENEMIES-elites.md l.540 to l.547; addendum 012, rule 3)', () => {
  const heading = 'Resonant Chime-Staff, Chime Caller';
  const n = (key: string): number => eliteNumber(heading, key);
  const WEAPON = 'test.weapon' as DataId;
  /** The marks of the Caller's that still stand (a spent one stays in the bed's list). */
  const marks = (bed: EliteBed): Hazard[] => bed.hazards().filter((h) => h.phase !== 'spent');
  const staffs = (bed: EliteBed): Enemy[] => bed.state.enemies.filter((o) => o.form === 'part' && o.parent === bed.e.id && !o.gone);
  /** A hit of the rider's on the staff, as the module hands it to the holder's hand (src/sim/enemies/frame.ts, Hand.partHit). */
  const strike = (bed: EliteBed, part: Enemy, amount: number): number => {
    const hit: EnemyHit = { enemyId: part.id, amount, crit: false, weapon: WEAPON };
    return elites.partHit!(bed.state, bed.ctx, bed.e, part, amount, hit, bed.host);
  };
  /** The Caller at the bed's middle, the rider ahead of it in the card's range, the card begun: its bed, its place in the hand and its staff. */
  const planted = (veteran = false, setup?: (bed: EliteBed) => void): { bed: EliteBed; at: number; staff: Enemy } => {
    const bed = makeEliteBed('Chime Caller', false, veteran);
    bed.rider(half(n('rangeFrom_L') + n('range_L')), 0);
    setup?.(bed);
    const at = start(bed, heading);
    bed.bag().cds = bed.bag().cds.map(() => NEVER);
    expect(staffs(bed).length).toBe(1);
    return { bed, at, staff: staffs(bed)[0]! };
  };

  it('is planted on the tell\'s first tick, a part of the Caller\'s where the arc is centred, its target circle the Light row\'s by its name', () => {
    const { bed, staff } = planted();
    expect(staff.owner).toBe('enemies');
    expect(staff.parent).toBe(bed.e.id);
    expect(staff.body).toBe(bed.e.body);
    // "1.80 L ahead of its shadow" (l.540), toward the rider, who rides on the bed's x.
    expect(staff.pos.x - bed.e.pos.x).toBeCloseTo(n('plant_L'));
    expect(staff.pos.y).toBeCloseTo(bed.e.pos.y);
    const arc = bed.hazards()[0]!.shape;
    expect(arc.kind).toBe('sector');
    if (arc.kind === 'sector') expect([arc.x, arc.y]).toEqual([staff.pos.x, staff.pos.y]);
    // Addendum 012, rule 3: the number is read by the name.
    expect(staff.hurtRadius).toBe(settingNumber('enemy_light_hurt_radius_L'));
    expect(staff.radius).toBe(settingNumber('enemy_light_body_radius_L'));
    // "`Light` health class per `BALANCE.md`" (l.540): the bed's Caller is as the first level makes it.
    expect(staff.maxHp).toBe(settingNumber('hp_light'));
    expect(staff.hp).toBe(staff.maxHp);
    expect(staff.contact).toBe(false);
    expect(staff.targetable).toBe(true);
    expect(bed.bag().part).toEqual({ id: staff.id, hp: staff.maxHp });
  });

  it('is as grown as the Caller that holds it', () => {
    // A Caller of a later level: its health is the first level's times what the level added (the bed's body
    // is made with a health of one, src/sim/contract/stubs.ts; the growth here is a number of this test's own).
    const growth = settingNumber('hp_light');
    const { staff } = planted(false, (bed) => {
      bed.e.maxHp *= growth;
      bed.e.hp = bed.e.maxHp;
    });
    expect(staff.maxHp).toBe(settingNumber('hp_light') * growth);
  });

  it('distinguishes a shatter from a frozen intact recall, including on first draw after resume', () => {
    const model = new SceneModel();
    for (const broken of [true, false]) {
      const { bed, staff, at } = planted();
      if (broken) strike(bed, staff, staff.maxHp);
      else stepWhile(bed, () => bed.keys().st !== 'recover', () => bed.step(), 'intact staff recall');
      const caller = (scene: SceneModel) => scene.list(bed.state, .5).find(row =>
        row.kind === 'enemy' && row.id === bed.e.id)!;
      expect(caller(model).chimeBroken === true).toBe(broken);
      const hold = bed.ctx.ticks(1);
      bed.e.stunUntil = bed.state.clock.tick + hold + 1;
      bed.step(hold);
      expect(bed.e.act!.until - bed.e.act!.since).toBeGreaterThan(bed.cards[at]!.prop!.recovery);
      expect(caller(new SceneModel()).chimeBroken === true).toBe(broken);
      bed.step(bed.e.act!.until - bed.state.clock.tick);
      expect(caller(model).chimeBroken).toBeUndefined();
    }
  });

  it('unbroken: a target through the tell alone, it takes nothing in the chime, and is recalled as the recovery begins', () => {
    const { bed, at, staff } = planted();
    const card = bed.cards[at]!;
    let inTell = 0;
    let recalled = -1;
    const seen = runOut(bed, at, () => {
      if (staffs(bed).length === 0 && recalled < 0) recalled = bed.state.clock.tick;
      if (bed.keys().st === 'tell') {
        inTell += 1;
        expect(staff.targetable).toBe(true);
      } else if (!staff.gone) {
        expect(bed.keys().st).toBe('strike');
        expect(staff.targetable).toBe(false);
        // "Two outcomes decided before 1.40 s expires" (l.542): a blow in the chime lands nothing.
        expect(strike(bed, staff, staff.maxHp)).toBe(0);
        expect(staff.hp).toBe(staff.maxHp);
      }
    });
    expect(inTell).toBe(card.acts[0]!.tell - 1);
    expect(seen.laid.length).toBe(1);
    expect(recalled).toBe(seen.laid[0]!.endAt);
    expect(bed.escaped).toEqual([{ id: staff.id, tick: recalled }]);
    expect(bed.bag().part).toBeNull();
    expect(momentsOf(bed).some((m) => m.beat === 'staffBroken')).toBe(false);
    expect(seen.end - seen.laid[0]!.endAt).toBe(card.recovery);
  });

  it('a blow short of its health leaves it standing with what is left; the blow that takes the rest breaks it', () => {
    const { bed, staff } = planted();
    const some = half(staff.maxHp);
    expect(strike(bed, staff, some)).toBe(some);
    expect(staff.hp).toBe(staff.maxHp - some);
    expect(bed.bag().part!.hp).toBe(staff.maxHp - some);
    expect(staff.gone).toBe(false);
    expect(bed.hazards().length).toBe(1);
    // No more lands than it has left.
    expect(strike(bed, staff, staff.maxHp)).toBe(staff.maxHp - some);
    expect(staff.gone).toBe(true);
    // A blow on a staff that is gone lands nothing.
    expect(strike(bed, staff, staff.maxHp)).toBe(0);
  });

  it('broken in the tell: the arc is gone with no hurt, the links are snapped, the moment is sent, and the silent recovery is the broken one', () => {
    const { bed, at, staff } = planted();
    const card = bed.cards[at]!;
    // "Cannot start while its Chime-Staff is planted or reforming" (l.551): the Cadence is due all the while,
    // with a walker of the land in its reach, and does not begin before the reforming is over.
    const cadence = bed.cards.findIndex((c) => c.heading === 'Harmonic Cadence, Chime Caller');
    bed.regular(-half(eliteNumber('Harmonic Cadence, Chime Caller', 'reach_L')), 0);
    bed.bag().cds[cadence] = 0;
    bed.step(half(card.acts[0]!.tell), () => expect(bed.bag().card).toBe(at));
    expect(bed.keys().st).toBe('tell');
    const beats = beatsOf(bed).length;
    const broke = bed.state.clock.tick;
    expect(strike(bed, staff, staff.maxHp)).toBe(staff.maxHp);
    // "The crimson 240-degree Bell-Arc cancels immediately with zero damage" (l.542).
    expect(marks(bed).length).toBe(0);
    expect(bed.escaped).toEqual([{ id: staff.id, tick: broke }]);
    expect(bed.bag().part).toBeNull();
    // "Any active `Harmonic Cadence` rally links on LA8 statues snap instantly" (l.542).
    expect(bed.unlinks).toEqual([{ by: bed.e.id, tick: broke }]);
    expect(momentsOf(bed).map((m) => m.beat)).toEqual(['staffBroken']);
    expect(cued('enemyBeat', [bed.e.body, 'staffBroken'])).toBe(true);
    expect(bed.keys().st).toBe('recover');
    expect(bed.keys().until - broke).toBe(card.prop!.recovery);
    expect(bed.e.act).toMatchObject({ card: card.heading, state: 'recover', since: broke, until: broke + card.prop!.recovery });
    expect(card.prop!.recovery).toBe(bed.ctx.ticks(n('brokenRecovery_s')));
    expect(card.prop!.recovery).not.toBe(card.recovery);
    // It ends when that recovery does and never pulses; "silent": no beat of the attack after the break.
    let end = -1;
    bed.step(card.prop!.recovery + card.acts[0]!.strike, () => {
      if (end < 0 && bed.bag().card !== at) end = bed.state.clock.tick;
      if (end < 0) expect(marks(bed).length).toBe(0);
    });
    expect(end - broke).toBe(card.prop!.recovery);
    expect(beatsOf(bed).filter((b) => b.attack === card.name).length).toBe(beats);
    // The Cadence, held back all the while, begins when the reforming is over.
    expect(bed.bag().card).toBe(cadence);
    // "`Cooldown` 4.60 s after Recovery" (l.539).
    expect(bed.bag().cds[at]).toBe(end + card.cooldown);
    expect(bed.hits.length).toBe(0);
  });

  it('a broken staff cancels the Cadence\'s refresh (l.554)', () => {
    const cadence = 'Harmonic Cadence, Chime Caller';
    const c = (key: string): number => eliteNumber(cadence, key);
    const bed = makeEliteBed('Chime Caller');
    bed.rider(half(n('rangeFrom_L') + n('range_L')), 0);
    bed.regular(-half(c('reach_L')), 0);
    const first = start(bed, cadence);
    const s1 = runOut(bed, first).laid[0]!.liveAt;
    expect(bed.links.length).toBe(1);
    // The staff's card next, begun and broken before the Cadence's pulse is due.
    bed.bag().cds = bed.bag().cds.map((_, i) => (i === first ? NEVER : 0));
    bed.step();
    expect(bed.bag().card).toBeGreaterThanOrEqual(0);
    const staff = staffs(bed)[0]!;
    const pulse = s1 + bed.ctx.ticks(c('refresh_s'));
    expect(bed.state.clock.tick).toBeLessThan(pulse);
    expect(bed.bag().refreshAt).toBe(pulse);
    strike(bed, staff, staff.maxHp);
    expect(bed.bag().refreshAt).toBe(-1);
    bed.step(pulse - bed.state.clock.tick + 1);
    expect(bed.links.length).toBe(1);
    // The Cadence's link was live when the staff broke: its snap is said, then the staff's own moment (l.542;
    // ./links-snap.test.ts); the pulse that was due says no 'cadence' after them.
    expect(momentsOf(bed).map((m) => m.beat)).toEqual(['linksSnap', 'staffBroken']);
  });

  it('a veteran\'s staff stands through the echo: a target in each of the two tells and in neither chime, recalled after the echo', () => {
    const { bed, at, staff } = planted(true);
    const card = bed.cards[at]!;
    expect(card.acts.length).toBeGreaterThan(1);
    const aimed: Record<string, boolean[]> = {};
    const seen = runOut(bed, at, () => {
      if (staff.gone) return;
      const st = `${bed.bag().act}:${bed.bag().st}`;
      (aimed[st] ??= []).push(staff.targetable);
    });
    expect(seen.laid.map((l) => l.form)).toEqual(['arc', 'cone']);
    expect(Object.keys(aimed)).toEqual(['0:tell', '0:strike', '1:tell', '1:strike']);
    for (const [st, was] of Object.entries(aimed)) expect([...new Set(was)], st).toEqual([st.endsWith('tell')]);
    expect(bed.escaped).toEqual([{ id: staff.id, tick: seen.laid[1]!.endAt }]);
  });

  it('a veteran\'s staff broken in the echo\'s tell: the echo is gone with no hurt and the recovery is the broken one', () => {
    const { bed, at, staff } = planted(true);
    const card = bed.cards[at]!;
    stepWhile(bed, () => !(bed.bag().act === 1 && bed.bag().st === 'tell'), () => bed.step(), 'the echo\'s tell');
    expect(marks(bed).map((h) => h.own['form'])).toEqual(['cone']);
    const broke = bed.state.clock.tick;
    expect(strike(bed, staff, staff.maxHp)).toBe(staff.maxHp);
    expect(marks(bed).length).toBe(0);
    expect(bed.keys().until - broke).toBe(card.prop!.recovery);
    expect(momentsOf(bed).map((m) => m.beat)).toEqual(['staffBroken']);
    bed.step(card.prop!.recovery);
    expect(bed.bag().card).toBe(-1);
    expect(marks(bed).length).toBe(0);
  });

  it('a veteran\'s staff broken in the first tell: neither the arc nor the echo is ever laid to hurt', () => {
    const { bed, at, staff } = planted(true);
    const card = bed.cards[at]!;
    bed.step(half(card.acts[0]!.tell));
    const broke = bed.state.clock.tick;
    strike(bed, staff, staff.maxHp);
    let end = -1;
    bed.step(card.prop!.recovery + card.acts[0]!.strike + card.acts[1]!.tell, () => {
      expect(marks(bed).length).toBe(0);
      if (end < 0 && bed.bag().card < 0) end = bed.state.clock.tick;
    });
    expect(end - broke).toBe(card.prop!.recovery);
  });

  it('a Caller that leaves forgets its staff, and a blow on it lands nothing', () => {
    const { bed, staff } = planted();
    bed.leave();
    expect(bed.bag().part).toBeNull();
    expect(strike(bed, staff, staff.maxHp)).toBe(0);
    expect(momentsOf(bed).some((m) => m.beat === 'staffBroken')).toBe(false);
  });
});
