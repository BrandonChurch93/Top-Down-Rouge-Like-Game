// Crank Wind, the signature of the Brigand Quarrelmaster, the Marksman of Borderland Keep
// (game-plan/boss-cards/LA1-borderland-keep.md l.64 to l.70; game-plan/ENEMIES-bosses.md l.693): one test a
// clause of its card, Sees, Happens, Can do, Never, the stronger form, and the M9 line of its ground marks.
// Every expected number is read from the data (the settings `quarrel.*`, the kit cards' named measures and
// times), never from the role's kit or the signature's file.
//
// The role is made here with the signature handed in (`marksman(frame, [crankWind()])`): the table of roles
// (roles.ts) is the roles' agent's, and hands it in its own rev.
import { describe, expect, it } from 'vitest';
import { bossAttackCards, kitCardDurationS, kitCardNumber, soundCues } from '../../../src/data/index';
import type { Hazard, SimEvent, Vec } from '../../../src/sim/contract/index';
import { marksman, marksmanKit, marksmanOwn } from '../../../src/sim/boss/marksman';
import type { MarksmanKit } from '../../../src/sim/boss/marksman';
import { CRANK_WIND_KEY, crankSpins, crankWind, crankWindOwn } from '../../../src/sim/boss/marksman-la1';
import { NEAR, at, awayFrom, events, rideTo, roleFixture, standing, tick, until, untilPhase } from './role-helpers';
import type { RoleFixture } from './role-helpers';

type F = RoleFixture<MarksmanKit>;

/** The land of the card, as the signature says it. */
const LAND = crankWind().land;
/** The Quarrelmaster: the Marksman's role with the Keep's signature. */
const quarrel = (strong = false): F => roleFixture((frame) => marksman(frame, [crankWind()]), 'Marksman', strong, LAND);
/** The role with no signature handed in, in the same fight. */
const plain = (strong = false): F => roleFixture((frame) => marksman(frame), 'Marksman', strong, LAND);
const own = (f: F) => marksmanOwn(f.fight);
const sign = (f: F) => crankWindOwn(f.fight);
const n = (f: F, name: Parameters<F['data']['number']>[0]) => f.data.number(name);
const far = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.y - b.y);
const middle = (f: F): Vec => ({ x: f.fight.ring!.x, y: f.fight.ring!.y });
const bearing = (from: Vec, to: Vec) => Math.atan2(to.y - from.y, to.x - from.x);

/** "within 2.5 L" (l.66): the Fall Back's own When (card M3), the one place the data names that length. */
const WITHIN = kitCardNumber('M3', 'When', 'within_L');
/** The ticks the crank spins: `quarrel.crank_wind_s` (l.65). */
const spinTicks = (f: F) => f.ctx.ticks(n(f, 'quarrel.crank_wind_s'));
/** The ticks of a jam: `quarrel.jam_open_s` (l.66). */
const jamTicks = (f: F) => f.ctx.ticks(n(f, 'quarrel.jam_open_s'));
/** The ticks of the Fan Volley's recovery (card M1). */
const recoveryTicks = (f: F) => f.ctx.ticks(kitCardDurationS('M1', 'Recovery'));

/** The rider keeps the Marksman's own length from it, on its side of the ring's middle: beyond the Fall Back's range and the Fan Volley's When. */
function park(f: F): void {
  rideTo(f, at(f.body.pos, bearing(f.body.pos, middle(f)), n(f, 'marksman.keep_L')));
}
/** The rider stands a length from the Marksman, on its side of the ring's middle. */
function standAt(f: F, away: number): void {
  rideTo(f, at(f.body.pos, bearing(f.body.pos, middle(f)), away));
}
/** Is a stand under way (beat.ts: the role's phase `beat`, its part `stand`)? */
const stands = (f: F) => own(f).phase === 'beat' && own(f).inter?.part === 'stand';
/** The rider parked, the loop is played to the first tick of a Fan Volley's recovery. */
function toRecovery(f: F): void {
  park(f);
  untilPhase(f, 'recovery', 'fan');
}
/** The rider parked, the loop is played to the first tick of the rest after a Fan Volley. */
function toRest(f: F): void {
  toRecovery(f);
  until(f, () => own(f).phase !== 'recovery', 'the end of the Fan Volley\'s recovery');
  expect(own(f).phase).toBe('rest');
}
/** One tick with the rider a length from where the Marksman stands at its start. */
function tickAt(f: F, away: number): void {
  standAt(f, away);
  tick(f);
}
/** The hazards of the body that are told or live, by their ids. */
const idsOf = (f: F) => f.state.hazards.filter((h) => h.ownerId === f.body.id).map((h) => h.id);

describe('Crank Wind (LA1-borderland-keep.md l.64 to l.70), the Quarrelmaster\'s signature', () => {
  it('is the signature of land 1\'s Marksman, by its card\'s name, with a state of its own', () => {
    const s = crankWind();
    expect(bossAttackCards(`LA${s.land}`).find((b) => b.role === s.role)?.name).toBe('Brigand Quarrelmaster');
    expect(s.role).toBe('Marksman');
    expect(s.name).toBe('Crank Wind');
    expect(s.key).toBe(CRANK_WIND_KEY);
    const f = quarrel();
    expect(f.fight.own[CRANK_WIND_KEY]).toBeDefined();
    expect(crankSpins(f.fight)).toBe(false);
    expect(sign(f).jams).toBe([].length);
  });

  // Sees (l.65): "after every Fan Volley the crank handle spins by itself ... for `quarrel.crank_wind_s`".
  it('Sees: after a Fan Volley the crank spins for quarrel.crank_wind_s, from the first tick of the recovery, and not before', () => {
    const f = quarrel();
    park(f);
    untilPhase(f, 'strike', 'fan');
    until(f, () => {
      if (own(f).phase === 'recovery') return true;
      expect(crankSpins(f.fight), 'no spin while the bolts fly').toBe(false);
      return false;
    }, 'the Fan Volley\'s recovery');
    expect(own(f).attack).toBe('fan');
    let spun = 0;
    while (crankSpins(f.fight)) {
      spun += 1;
      park(f);
      tick(f);
    }
    expect(spun).toBe(spinTicks(f));
    expect(sign(f).jams).toBe([].length);
  });

  it('Sees: every Fan Volley of the loop is followed by the spin, and no other attack is', () => {
    const f = quarrel();
    const spunAfter: string[] = [];
    const recovered: string[] = [];
    let was = '';
    park(f);
    until(f, () => {
      park(f);
      const o = own(f);
      const now = `${o.phase}/${o.attack}/${o.step}`;
      if (o.phase === 'recovery' && now !== was) {
        recovered.push(o.attack);
        if (crankSpins(f.fight)) spunAfter.push(o.attack);
      }
      was = now;
      return o.loop > 0;
    }, 'the loop\'s end');
    expect(recovered.filter((a) => a === 'fan').length).toBeGreaterThan([f].length);
    expect(recovered).toContain('burst');
    expect(spunAfter).toEqual(recovered.filter((a) => a === 'fan'));
  });

  // Sees (l.65): "While it spins the Quarrelmaster cannot leap."
  it('Sees: while the crank spins the Quarrelmaster does not leap, where the plain kit would; when the spin is over it leaps as the kit does', () => {
    // The plain kit: a rider who comes within the Fall Back's range in the rest sets it off.
    const p = plain();
    toRest(p);
    tickAt(p, WITHIN - NEAR);
    expect(own(p).attack).toBe('fallback');

    // With the signature: the same ride, while the crank spins.
    const f = quarrel();
    toRest(f);
    expect(crankSpins(f.fight), 'the spin outlasts the recovery (quarrel.crank_wind_s against M1\'s recovery)').toBe(true);
    tickAt(f, WITHIN - NEAR);
    expect(own(f).attack).not.toBe('fallback');
    expect(own(f).fellBack).toBe(false);
    expect(standing(f).filter((h) => h.attack === f.kit.fallback.name)).toEqual([]);

    // The spin over, in the same rest: the kit's Fall Back.
    const g = quarrel();
    toRest(g);
    until(g, () => {
      park(g);
      return !crankSpins(g.fight);
    }, 'the spin\'s end');
    expect(own(g).phase, 'the rest outlasts the spin (the land\'s rest and M1\'s recovery against quarrel.crank_wind_s)').toBe('rest');
    tickAt(g, WITHIN - NEAR);
    expect(own(g).attack).toBe('fallback');
    expect(sign(g).jams).toBe([].length);
  });

  // Happens (l.66): "if the rider comes within 2.5 L while the crank spins, Fall Back cannot fire. The
  // Quarrelmaster fumbles ... and it stands open for `quarrel.jam_open_s` = 1.5 s (`open_bonus_boss`)."
  it('Happens: a rider within the Fall Back\'s range while the crank spins jams it: it stands open for quarrel.jam_open_s, and the spin is over', () => {
    const f = quarrel();
    toRest(f);
    const before = events(f, 'bossOpen').length;
    tickAt(f, WITHIN - NEAR);
    expect(stands(f)).toBe(true);
    expect(f.fight.open).toBe(true);
    expect(sign(f).jams).toBe([f].length);
    expect(sign(f).jammed).toBe(f.state.clock.tick);
    expect(crankSpins(f.fight)).toBe(false);
    const opened = events(f, 'bossOpen').slice(before);
    expect(opened).toHaveLength([f].length);
    expect(opened[0]).toMatchObject({ open: true });
    let open = 0;
    while (f.fight.open) {
      expect(stands(f)).toBe(true);
      open += 1;
      tick(f);
    }
    expect(open).toBe(jamTicks(f));
    expect(own(f).fellBack).toBe(false);
  });

  it('Happens: the range is the Fall Back\'s own, to its edge: a hair inside jams, a hair outside does nothing', () => {
    const inside = quarrel();
    toRecovery(inside);
    tickAt(inside, WITHIN - NEAR);
    expect(stands(inside)).toBe(true);

    const outside = quarrel();
    toRecovery(outside);
    while (crankSpins(outside.fight)) tickAt(outside, WITHIN + NEAR);
    expect(sign(outside).jams).toBe([].length);
    expect(outside.fight.open).toBe(false);
    expect(own(outside).fellBack).toBe(false);
  });

  // The lead's ruling of Dec 3, 2026, 9:17 PM MT: "the jam is the Fall Back that could not fire, so it reads
  // the Fall Back's range and no number of its own. One test that the two are one number (change the kit's
  // When in a fixture: the jam's range follows)."
  it('Happens: the jam\'s range and the Fall Back\'s When are one number: the kit\'s When changed in a fixture, the jam\'s range follows it', () => {
    // The kit of a fixture's own data: what the role reads its Fall Back's When from, and no other fixture's.
    const kitOf = (f: F) => marksmanKit(f.data, LAND);

    // Wider: a rider outside the data's range and inside the changed one jams it.
    const wide = quarrel();
    toRecovery(wide);
    expect(kitOf(wide).fallback.withinL).toBe(WITHIN);
    expect(kitOf(wide)).toBe(kitOf(wide));
    kitOf(wide).fallback.withinL = WITHIN + WITHIN;
    tickAt(wide, WITHIN + NEAR);
    expect(stands(wide)).toBe(true);
    expect(sign(wide).jams).toBe([wide].length);

    // Narrower: a rider inside the data's range and outside the changed one does nothing, the spin through.
    const narrow = quarrel();
    expect(kitOf(narrow)).not.toBe(kitOf(wide));
    toRecovery(narrow);
    kitOf(narrow).fallback.withinL = WITHIN - NEAR - NEAR;
    while (crankSpins(narrow.fight)) tickAt(narrow, WITHIN - NEAR);
    expect(sign(narrow).jams).toBe([].length);
    expect(narrow.fight.open).toBe(false);
    expect(own(narrow).fellBack).toBe(false);

    // The same ride with the data's range untouched: he jams it.
    const plainRange = quarrel();
    toRecovery(plainRange);
    tickAt(plainRange, WITHIN - NEAR);
    expect(stands(plainRange)).toBe(true);
  });

  it('Happens: it jams on every tick of the spin, the first and the last, and on none after', () => {
    const count = spinTicks(quarrel());
    for (const nth of [[].length, count - [count].length, count]) {
      const f = quarrel();
      park(f);
      untilPhase(f, 'strike', 'fan');
      // The tick before the recovery's first: the last of the strike.
      until(f, () => f.state.clock.tick + [f].length >= own(f).until, 'the last tick of the strike');
      // The spin's ticks before the one tried, with the rider away.
      for (let k = 0; k < nth; k++) {
        park(f);
        tick(f);
      }
      // He is within the range before the tick, and far again after it.
      standAt(f, WITHIN - NEAR);
      tick(f);
      park(f);
      const jammed = stands(f);
      expect(jammed, `the tick ${nth} of the spin's ${count}`).toBe(nth < count);
      if (jammed) expect(f.fight.open).toBe(true);
    }
  });

  it('Happens: a rider already within the range when the recovery would begin jams it at once, in the recovery\'s place', () => {
    const f = quarrel();
    park(f);
    untilPhase(f, 'strike', 'fan');
    const phases: string[] = [];
    until(f, () => {
      standAt(f, WITHIN - NEAR);
      if (own(f).phase !== 'strike') return true;
      return false;
    }, 'the strike\'s end');
    phases.push(own(f).phase);
    expect(phases).toEqual(['beat']);
    expect(stands(f)).toBe(true);
    expect(f.fight.open).toBe(true);
    expect(sign(f).jams).toBe([f].length);
  });

  // Can do (l.67): "ride out past the edge of the fan and in at the shooter while the bolts fly, and arrive
  // inside 2.5 L before the clatter stops."
  it('Can do: a rider at the knight\'s speed rides out past the fan\'s edge and in at the shooter, touches no live line, and is within the range before the spin stops', () => {
    const f = quarrel();
    const stride = n(f, 'knight_ride_speed_L_s') / f.data.stepHz;
    const body = n(f, 'rider_body_radius_L');
    park(f);
    untilPhase(f, 'tell', 'fan');
    const lines = standing(f);
    expect(lines.length).toBeGreaterThan([f].length);
    const clearOf = (p: Vec, marks: Hazard[]) => marks.every((h) => awayFrom(h.shape, p) > body);
    // Sideways from the line between them: the way out past the fan's edge.
    const side = bearing(f.body.pos, f.state.rider.pos) + Math.PI / 2;
    const touched: number[] = [];
    until(f, () => {
      const now = f.state.clock.tick;
      const rider = f.state.rider.pos;
      for (const h of standing(f)) if (h.liveAt <= now && now < h.endAt && awayFrom(h.shape, rider) <= body) touched.push(h.id);
      if (sign(f).jams > [].length) return true;
      // A stride in at the shooter where it stays clear of the fan; else a stride out past its edge.
      const d = far(rider, f.body.pos);
      const want = Math.max(WITHIN - NEAR, d - stride);
      const inward = at(f.body.pos, bearing(f.body.pos, rider), want);
      const marks = standing(f);
      if (d > WITHIN - NEAR && clearOf(rider, marks) && clearOf(inward, marks)) rideTo(f, inward);
      else if (d > WITHIN - NEAR) rideTo(f, at(rider, side, stride));
      return false;
    }, 'the jam');
    expect(touched).toEqual([]);
    expect(stands(f)).toBe(true);
    expect(f.fight.open).toBe(true);
  });

  // Never (l.68): "the jam never fires a bolt".
  it('Never: the jam fires no bolt: no mark is laid from its first tick to its last', () => {
    const f = quarrel();
    toRest(f);
    const before = idsOf(f);
    tickAt(f, WITHIN - NEAR);
    expect(stands(f)).toBe(true);
    while (stands(f)) {
      expect(idsOf(f)).toEqual(before);
      expect(standing(f)).toEqual([]);
      tickAt(f, WITHIN - NEAR);
    }
  });

  // Never (l.68): "a jam never happens during Tracking Burst".
  it('Never: no jam in a Tracking Burst, its tell, its strike and its recovery, with the rider within the range throughout', () => {
    const f = quarrel();
    park(f);
    untilPhase(f, 'tell', 'burst');
    expect(crankSpins(f.fight)).toBe(false);
    const seen = new Set<string>();
    until(f, () => {
      if (own(f).attack !== 'burst') return true;
      seen.add(own(f).phase);
      expect(crankSpins(f.fight)).toBe(false);
      standAt(f, WITHIN - NEAR);
      return false;
    }, 'the Tracking Burst\'s end');
    expect([...seen].sort()).toEqual(['recovery', 'strike', 'tell']);
    expect(stands(f)).toBe(false);
    expect(sign(f).jams).toBe([].length);
  });

  it('Never: a spin still counted when a Tracking Burst begins is over with its first tick (were the rest shorter than the spin)', () => {
    const f = quarrel();
    park(f);
    untilPhase(f, 'tell', 'burst');
    // The test's own hand on the state: the count of a whole spin, as after a Fan Volley.
    sign(f).left = spinTicks(f);
    expect(crankSpins(f.fight), 'the reading knows the burst').toBe(false);
    tickAt(f, WITHIN - NEAR);
    expect(sign(f).left).toBe([].length);
    expect(stands(f)).toBe(false);
    expect(sign(f).jams).toBe([].length);
  });

  // The stronger form (l.70): "The crank still spins after each Fan Volley, so the signature stays."
  it('Stronger form: the crank spins after each Fan Volley of its loop, and a rider within the range jams it for quarrel.jam_open_s', () => {
    const f = quarrel(true);
    toRecovery(f);
    expect(crankSpins(f.fight)).toBe(true);
    tickAt(f, WITHIN - NEAR);
    expect(stands(f)).toBe(true);
    let open = 0;
    while (f.fight.open) {
      open += 1;
      park(f);
      tick(f);
    }
    expect(open).toBe(jamTicks(f));
    // The loop goes on to its Bolt Wall and its second Fan Volley, which spins too.
    untilPhase(f, 'recovery', 'wall');
    expect(crankSpins(f.fight), 'no spin after a Bolt Wall').toBe(false);
    park(f);
    untilPhase(f, 'recovery', 'fan');
    expect(crankSpins(f.fight)).toBe(true);
  });

  it('lets a rider catch the last spin tick of the second fan before Reload, with no shot during the jam', () => {
    const f = quarrel();
    until(f, () => {
      park(f);
      return own(f).phase === 'recovery' && own(f).attack === 'fan' && own(f).step > 0;
    }, 'the second Fan Volley recovery');
    // Recovery already spent tick one. Ride across the threshold on the last tick.
    for (let elapsed = 1; elapsed < spinTicks(f) - 1; elapsed++) {
      tickAt(f, WITHIN + NEAR);
      expect(crankSpins(f.fight), `spin tick ${elapsed + 1}`).toBe(true);
    }
    const before = idsOf(f);
    tickAt(f, WITHIN - NEAR);
    expect(crankSpins(f.fight)).toBe(false);
    for (let i = 0; i < jamTicks(f); i++) {
      expect(stands(f) && f.fight.open).toBe(true);
      expect(idsOf(f)).toEqual(before);
      expect(standing(f)).toEqual([]);
      tick(f);
    }
    expect(own(f).phase).toBe('opening');
  });

  it('The spin is the recovery\'s and the rest\'s: it is over when the Reload begins', () => {
    const f = quarrel();
    park(f);
    until(f, () => {
      park(f);
      return own(f).phase === 'opening';
    }, 'the Reload');
    expect(recoveryTicks(f), 'the recovery is shorter than the spin').toBeLessThan(spinTicks(f));
    expect(crankSpins(f.fight)).toBe(false);
  });

  // A Freeze (lead ruling LR67; role.ts `held`): it holds the recovery and the rest, and the spin with them.
  it('A Freeze holds the spin with the recovery it lies in: the held ticks are not counted, and no jam falls in them', () => {
    const f = quarrel();
    toRecovery(f);
    const whole = sign(f).left;
    const held = recoveryTicks(f);
    f.body.stunUntil = f.state.clock.tick + [f].length + held;
    for (let k = 0; k < held; k++) {
      tickAt(f, WITHIN - NEAR);
      expect(sign(f).left).toBe(whole);
      expect(stands(f)).toBe(false);
    }
    expect(own(f).phase).toBe('recovery');
    // The hold over, the spin goes on where it stood, and he jams it.
    tickAt(f, WITHIN - NEAR);
    expect(stands(f)).toBe(true);
    expect(sign(f).jams).toBe([f].length);
  });

  // The sounds (l.71; game-plan/sound/cues.tsv: quarrel_fumble, a moment of the boss; quarrel_crank_clatter is
  // the data's own pair with the Fan Volley's recovery, said by the frame with that beat).
  it('Sounds: the fumble is said once, on the tick of the jam, by the Quarrelmaster\'s body', () => {
    const found = Object.entries(soundCues).filter(([, c]) => String(c['name']).endsWith(': quarrel_fumble'));
    expect(found).toHaveLength([found].length);
    const fumble = found[0]![0];
    const f = quarrel();
    toRest(f);
    const before = events(f, 'bossBeat').length;
    tickAt(f, WITHIN - NEAR);
    expect(stands(f)).toBe(true);
    const said = () => (events(f, 'bossBeat') as Extract<SimEvent, { type: 'bossBeat' }>[]).slice(before);
    expect(said()).toHaveLength([f].length);
    expect(said()[0]).toMatchObject({ type: 'bossBeat', id: f.body.id, body: f.body.body, moment: fumble });
    while (stands(f)) tickAt(f, WITHIN - NEAR);
    expect(said()).toHaveLength([f].length);
  });

  // M9 (tools/GATE-2.md row M9; tests/sim/boss/m9-roles.test.ts): the ground marks of the signature, counted.
  it('M9: Crank Wind lays no ground mark: in a loop with a jam every mark of the body is a kit card\'s of its land card, and none is first seen in the jam', () => {
    const f = quarrel();
    const card = bossAttackCards(`LA${LAND}`).find((b) => b.role === 'Marksman')!;
    const codes = card.attacks.map((a) => a.kitCard);
    const known = new Set<number>();
    const inJam: number[] = [];
    let jammed = false;
    park(f);
    until(f, () => {
      for (const h of f.state.hazards) {
        if (known.has(h.id)) continue;
        known.add(h.id);
        if (stands(f)) inJam.push(h.id);
      }
      if (own(f).loop > 0) return true;
      // The first spin is jammed; the rest of the loop is ridden parked.
      if (!jammed && crankSpins(f.fight)) standAt(f, WITHIN - NEAR);
      else park(f);
      if (stands(f)) jammed = true;
      return false;
    }, 'the loop\'s end');
    expect(sign(f).jams).toBe([f].length);
    const laid = f.state.hazards.filter((h) => h.ownerId === f.body.id);
    expect(laid.length).toBeGreaterThan([].length);
    // The signature's own marks: a hazard with no kit card, or first seen in the jam.
    const signs = laid.filter((h) => h.card === undefined || !codes.includes(h.card) || inJam.includes(h.id));
    expect(signs).toEqual([]);
  });
});
