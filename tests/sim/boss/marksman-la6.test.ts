// Slag-Fused Groove, the signature of the Ruin Arbalester, the Marksman of the Ashen Citadel
// (game-plan/boss-cards/LA6-ashen-citadel.md l.53 to l.59; game-plan/ENEMIES-bosses.md, the roster's row of
// land 6): one test a clause of its card, Sees, Happens, Can do, Never, the stronger form, its sound and
// the M9 line of its ground marks. Every expected number is read from the data (the settings
// `arbalester.*`, the kit cards' named measures), never from the role's kit or the signature's file.
//
// The role is made here with the signature handed in (`marksman(frame, [slagFusedGroove()])`): the table of
// roles (roles.ts) is the roles' agent's, and hands it in its own rev (the lead's rule of Dec 3, 8:39 PM MT).
import { describe, expect, it, vi } from 'vitest';
import { bossAttackCards, kitCard, kitCardNumber, kitNumber, soundCues } from '../../../src/data/index';
import type { Hazard, Shape, SimEvent, Vec } from '../../../src/sim/contract/index';
import { marksman, marksmanOwn } from '../../../src/sim/boss/marksman';
import type { MarksmanKit } from '../../../src/sim/boss/marksman';
import { SLAG_GROOVE_KEY, grooveOf, slagFusedGroove, slagGrooveOwn } from '../../../src/sim/boss/marksman-la6';
import { NEAR, at, awayFrom, events, rideTo, roleFixture, tick, until, untilPhase } from './role-helpers';
import type { RoleFixture } from './role-helpers';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of Dec 4,
// 2026, 1:22 AM MT, and his word of 3:17 AM MT: no test file stands on vitest's own 5,000). Its ground: these
// tests ride a fixture, a second or two the file on a quiet machine, and a whole run on two cores under load
// has made such files many times slower; no limit nobody named may redden it. No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });

type F = RoleFixture<MarksmanKit>;

/** The land of the card, as the signature says it. */
const LAND = slagFusedGroove().land;
/** The Arbalester: the Marksman's role with the Citadel's signature. */
const arbalester = (strong = false): F => roleFixture((frame) => marksman(frame, [slagFusedGroove()]), 'Marksman', strong, LAND);
/** The role with no signature handed in, in the same fight. */
const plain = (strong = false): F => roleFixture((frame) => marksman(frame), 'Marksman', strong, LAND);
const own = (f: F) => marksmanOwn(f.fight);
const sign = (f: F) => slagGrooveOwn(f.fight);
const n = (f: F, name: Parameters<F['data']['number']>[0]) => f.data.number(name);
const middle = (f: F): Vec => ({ x: f.fight.ring!.x, y: f.fight.ring!.y });
const bearing = (from: Vec, to: Vec) => Math.atan2(to.y - from.y, to.x - from.x);
const turn = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

/** The lines of a Cinder Bead: the count of card M2 (ENEMIES-bosses.md l.325). */
const COUNT = kitNumber('M2', 'Tell', 'count');
/** The name its lines carry: card M2's. */
const BURST = kitCard('M2').name;
/** Half the wedge, in radians: `arbalester.overheat_arc_deg` (l.54). */
const half = (f: F) => (n(f, 'arbalester.overheat_arc_deg') * Math.PI) / 180 / 2;
/** The ticks of the jam: `arbalester.slag_jam_open_s` (l.55). */
const jamTicks = (f: F) => f.ctx.ticks(n(f, 'arbalester.slag_jam_open_s'));
/** A turn of the test's own, well past the wedge's side and well inside it: shares of the half, no number of the game. */
const OUT = 3 / 2;
const IN = 9 / 10;

/** The rider keeps the Marksman's own length from it, on its side of the ring's middle: no Fall Back, and the Fan's When holds. */
function park(f: F): void {
  rideTo(f, at(f.body.pos, bearing(f.body.pos, middle(f)), n(f, 'marksman.keep_L')));
}
/** Is a stand under way (beat.ts: the role's phase `beat`, its part `stand`)? */
const stands = (f: F) => own(f).phase === 'beat' && own(f).inter?.part === 'stand';
/** The lines of the body that are Cinder Beads, in the order they locked. */
const beads = (f: F): Hazard[] => f.state.hazards.filter((h) => h.ownerId === f.body.id && h.attack === BURST);
const lineOf = (h: Hazard) => h.shape as Extract<Shape, { kind: 'capsule' }>;
const bearingOf = (h: Hazard) => bearing({ x: lineOf(h).x0, y: lineOf(h).y0 }, { x: lineOf(h).x1, y: lineOf(h).y1 });
/**
 * A line's two ends, from the bow to the wall: the two rims of the capsule it is told as (role.ts, bandOn:
 * the capsule is as wide as the card and drawn in at both ends by its own radius; BUILD-36).
 */
function rimsOf(h: Hazard): { x0: number; y0: number; x1: number; y1: number } {
  const c = lineOf(h);
  const from = at({ x: c.x0, y: c.y0 }, bearingOf(h), -c.r);
  const to = at({ x: c.x1, y: c.y1 }, bearingOf(h), c.r);
  return { x0: from.x, y0: from.y, x1: to.x, y1: to.y };
}
/** The rider parked, the loop is played to the tick the first line of the next Cinder Bead locked. */
function toBurst(f: F): number {
  const before = beads(f).length;
  until(f, () => {
    if (beads(f).length > before) return true;
    park(f);
    return false;
  }, 'the first line of a Cinder Bead');
  expect(own(f).attack).toBe('burst');
  expect(own(f).phase).toBe('tell');
  return before;
}
/**
 * The rest of a Cinder Bead whose first line has locked: the rider stands, at each later line's lock, a
 * turn from the first line's bearing (`turns`, one a later line, in shares of the wedge's half), and after
 * the last lock at `after`. `each` is called on every tick. Ends on the first tick that is no tell and no
 * strike of the burst.
 */
function fly(f: F, from: number, turns: number[], after: number, each: () => void = () => {}): void {
  const base = bearingOf(beads(f)[from]!);
  const keep = n(f, 'marksman.keep_L');
  until(f, () => {
    const o = own(f);
    if (o.attack !== 'burst' || (o.phase !== 'tell' && o.phase !== 'strike')) return true;
    each();
    const shown = beads(f).length - from;
    const share = shown < COUNT ? turns[shown - [f].length]! : after;
    rideTo(f, at(f.body.pos, base + share * half(f), keep));
    return false;
  }, 'the end of the Cinder Bead');
}
/** A whole Cinder Bead from the loop as it stands: to its first line, then flown. */
function burst(f: F, turns: number[], after = OUT + OUT, each: () => void = () => {}): Hazard[] {
  const from = toBurst(f);
  fly(f, from, turns, after, each);
  return beads(f).slice(from);
}

describe('Slag-Fused Groove (LA6-ashen-citadel.md l.53 to l.59), the Ruin Arbalester\'s signature', () => {
  it('is the signature of land 6\'s Marksman, by its card\'s name, with a state of its own', () => {
    const s = slagFusedGroove();
    expect(bossAttackCards(`LA${s.land}`).find((b) => b.role === s.role)?.name).toBe('Ruin Arbalester');
    expect(s.role).toBe('Marksman');
    expect(s.name).toBe('Slag-Fused Groove');
    expect(s.key).toBe(SLAG_GROOVE_KEY);
    const f = arbalester();
    expect(f.fight.own[SLAG_GROOVE_KEY]).toBeDefined();
    expect(grooveOf(f.fight)).toBe('cold');
    expect(sign(f).jams).toBe([].length);
  });

  // Sees (l.54): "when the first Bolt line locks, a faint neutral 20 deg band ... appears centred on that
  // shot's bearing while the arbalest's iron flight groove glows dull orange".
  it('Sees: when the first Cinder Bead line locks, a neutral wedge of arbalester.overheat_arc_deg stands centred on its bearing, from the bow to the line\'s end, and the groove glows', () => {
    const f = arbalester();
    const from = toBurst(f);
    const first = beads(f)[from]!;
    const l = rimsOf(first);
    expect(own(f).neutral).toHaveLength([f].length);
    const wedge = own(f).neutral[0] as Extract<Shape, { kind: 'sector' }>;
    expect(wedge.kind).toBe('sector');
    expect(wedge.x).toBeCloseTo(l.x0);
    expect(wedge.y).toBeCloseTo(l.y0);
    expect(turn(wedge.dir - bearingOf(first))).toBeCloseTo([].length);
    expect(wedge.halfAngle).toBeCloseTo(half(f));
    expect(wedge.rInner).toBe([].length);
    expect(wedge.rOuter).toBeCloseTo(Math.hypot(l.x1 - l.x0, l.y1 - l.y0));
    expect(grooveOf(f.fight)).toBe('glow');
    // Neutral: the one hazard that locked is the line itself.
    expect(beads(f).slice(from)).toHaveLength([f].length);
    expect(f.state.hazards.filter((h) => h.ownerId === f.body.id && h.phase !== 'spent').map((h) => h.id)).toEqual([first.id]);
  });

  it('Sees: the wedge stands until the third line has flown, where it locked, and is gone with the recovery', () => {
    const f = arbalester();
    const from = toBurst(f);
    const locked = JSON.stringify(own(f).neutral);
    let seen = 0;
    fly(f, from, [OUT, OUT], OUT + OUT, () => {
      seen += 1;
      expect(JSON.stringify(own(f).neutral)).toBe(locked);
    });
    expect(seen).toBeGreaterThan([].length);
    expect(beads(f).slice(from).every((h) => h.phase === 'spent')).toBe(true);
    expect(own(f).phase).toBe('recovery');
    expect(own(f).neutral).toEqual([]);
    expect(grooveOf(f.fight)).toBe('cold');
  });

  it('Sees: no wedge and no glow in a Slag Fan', () => {
    const f = arbalester();
    park(f);
    untilPhase(f, 'tell', 'fan');
    until(f, () => {
      if (own(f).attack !== 'fan') return true;
      expect(own(f).neutral).toEqual([]);
      expect(grooveOf(f.fight)).toBe('cold');
      park(f);
      return false;
    }, 'the Slag Fan\'s end');
  });

  // Sees (l.54): "If the second Bolt line also locks inside that 20 deg wedge, the flight groove flares
  // white-orange with trailing sparks."
  it('Sees: a second line that locks inside the wedge makes the groove flare; one that locks outside leaves it glowing', () => {
    const inside = arbalester();
    let from = toBurst(inside);
    const states: string[] = [];
    fly(inside, from, [IN, OUT], OUT + OUT, () => states.push(`${beads(inside).length - from}:${grooveOf(inside.fight)}`));
    expect(new Set(states)).toEqual(new Set(['1:glow', '2:flare', '3:flare']));
    const outside = arbalester();
    from = toBurst(outside);
    const others: string[] = [];
    fly(outside, from, [OUT, IN], OUT + OUT, () => others.push(`${beads(outside).length - from}:${grooveOf(outside.fight)}`));
    expect(new Set(others)).toEqual(new Set(['1:glow', '2:glow', '3:glow']));
  });

  it('Sees: the wedge\'s side is its half to each hand: a line just inside it counts, a line just outside it does not, to the left as to the right', () => {
    for (const hand of [[LAND].length, -[LAND].length]) {
      const just = NEAR / half(arbalester());
      const inF = arbalester();
      let from = toBurst(inF);
      fly(inF, from, [hand * ([LAND].length - just), hand * ([LAND].length - just)], OUT + OUT);
      expect(stands(inF), `inside, hand ${hand}`).toBe(true);
      const outF = arbalester();
      from = toBurst(outF);
      fly(outF, from, [hand * ([LAND].length - just), hand * ([LAND].length + just)], OUT + OUT);
      expect(stands(outF), `outside, hand ${hand}`).toBe(false);
    }
  });

  // Happens (l.55): "If the third Cinder Bead (M2) Bolt line also locks inside that same 20 deg wedge, the
  // third bolt fires cleanly and the uncooled flight groove immediately fuses shut ..., throwing the
  // Arbalester into a 1.8 s open stagger (`arbalester.slag_jam_open_s` = 1.8, `open_bonus_boss`, ...)".
  it('Happens: three lines down the wedge: the third flies as it locked, then he stands open for arbalester.slag_jam_open_s in the recovery\'s place, the groove fused', () => {
    const f = arbalester();
    const lines = burst(f, [IN, -IN]);
    expect(lines).toHaveLength(COUNT);
    expect(lines.every((h) => h.phase === 'spent')).toBe(true);
    expect(stands(f)).toBe(true);
    expect(sign(f).jams).toBe([f].length);
    expect(sign(f).jammed).toBe(f.state.clock.tick);
    let stood = 0;
    while (stands(f)) {
      expect(f.fight.open, `open on tick ${stood} of the stand`).toBe(true);
      expect(grooveOf(f.fight)).toBe('fused');
      stood += 1;
      park(f);
      tick(f);
    }
    expect(stood).toBe(jamTicks(f));
    expect(f.fight.open).toBe(false);
    expect(grooveOf(f.fight)).toBe('cold');
    // No recovery of the card beside the stand: what follows the attack follows it.
    expect(own(f).phase).not.toBe('recovery');
  });

  it('Happens: a second line outside the wedge, or a third, earns nothing: the card\'s recovery is played, not open', () => {
    for (const turns of [[OUT, IN], [IN, OUT], [-OUT, -OUT]]) {
      const f = arbalester();
      burst(f, turns);
      expect(stands(f), `turns ${turns}`).toBe(false);
      expect(own(f).phase).toBe('recovery');
      expect(own(f).attack).toBe('burst');
      expect(f.fight.open).toBe(false);
      expect(sign(f).jams).toBe([].length);
    }
  });

  // Happens (l.55): "at most once per loop".
  it('Happens: at most once a loop: where a Slag Fan with no way out is played as a Cinder Bead, a second run down the wedge in the same loop earns no second jam; the next loop\'s does', () => {
    const f = arbalester();
    // The frame's check, answered by the test: the five lines of a Fan have no way out, a single line has.
    f.answer = (marks) => (marks.length > [f].length ? false : undefined);
    const jamsBy: number[] = [];
    const loops: number[] = [];
    for (let k = 0; k < COUNT + COUNT; k++) {
      const loop = (toBurst(f), own(f).loop);
      fly(f, beads(f).length - [f].length, [IN, -IN], OUT + OUT);
      loops.push(loop);
      jamsBy.push(sign(f).jams);
      while (stands(f)) {
        park(f);
        tick(f);
      }
    }
    // More than one Cinder Bead was played in the first loop, and the second loop was reached.
    expect(loops.filter((l) => l === loops[0]).length).toBeGreaterThan([f].length);
    expect(new Set(loops).size).toBeGreaterThan([f].length);
    loops.forEach((loop, k) => {
      const firstOfLoop = loops.indexOf(loop) === k;
      const before = k === [].length ? [].length : jamsBy[k - [f].length]!;
      expect(jamsBy[k]! - before, `Cinder Bead ${k} of loop ${loop}`).toBe(firstOfLoop ? [f].length : [].length);
    });
  });

  // Can do (l.56): "dodge each narrow 0.25 L Bolt line with a tight sidestep and snap right back inside the
  // 20 deg heat-band wedge before the next shot locks, stacking all three shots down one bearing".
  it('Can do: a rider who steps off each line and back inside the wedge before the next locks is touched by no bolt and fuses the groove', () => {
    const f = arbalester();
    const riderR = n(f, 'rider_body_radius_L');
    let nearest = Infinity;
    let live = 0;
    const lines = burst(f, [IN, -IN], OUT + OUT, () => {
      for (const h of beads(f)) {
        if (h.phase !== 'live') continue;
        live += 1;
        nearest = Math.min(nearest, awayFrom(h.shape, f.state.rider.pos));
      }
    });
    expect(lines).toHaveLength(COUNT);
    expect(live).toBeGreaterThan([].length);
    expect(nearest).toBeGreaterThan(riderR);
    // The three bearings lie in the wedge of the first.
    for (const h of lines) expect(Math.abs(turn(bearingOf(h) - bearingOf(lines[0]!)))).toBeLessThanOrEqual(half(f));
    expect(stands(f)).toBe(true);
    expect(f.fight.open).toBe(true);
  });

  // Never (l.57): "Never cancels or alters a locked Bolt line (all three M2 bolts fire as marked)".
  it('Never: the lines are the plain role\'s, letter for letter, in the same ride: none cancelled, none moved, each on its own clock', () => {
    const a = arbalester();
    const b = plain();
    const mine = burst(a, [IN, -IN]);
    const kits = burst(b, [IN, -IN]);
    const told = (hs: Hazard[]) => hs.map((h) => ({ shape: h.shape, class: h.class, liveAt: h.liveAt, endAt: h.endAt, once: h.once, raw: h.raw, attack: h.attack }));
    expect(mine).toHaveLength(COUNT);
    expect(told(mine)).toEqual(told(kits));
    expect(stands(a)).toBe(true);
    expect(stands(b)).toBe(false);
  });

  // Never (l.57): "never hurts the rider with the neutral 20 deg wedge or the breech spark burst".
  it('Never: the wedge and the jam lay no hazard: through the Cinder Bead and the stand the body\'s only marks are its three lines', () => {
    const f = arbalester();
    const from = toBurst(f);
    // The marks that stood before the Cinder Bead's first line: the Slag Fan's, the loop's own.
    const first = beads(f)[from]!;
    const before = new Set(f.state.hazards.filter((h) => h.id !== first.id).map((h) => h.id));
    const others = () => f.state.hazards.filter((h) => !before.has(h.id) && !beads(f).slice(from).includes(h));
    fly(f, from, [IN, -IN], OUT + OUT, () => expect(others()).toEqual([]));
    const lines = beads(f).slice(from);
    expect(lines).toHaveLength(COUNT);
    expect(stands(f)).toBe(true);
    let stood = 0;
    while (stands(f)) {
      expect(others()).toEqual([]);
      stood += 1;
      park(f);
      tick(f);
    }
    expect(stood).toBe(jamTicks(f));
    expect(lines.map((h) => kitCardNumber('M2', 'Strike', 'wide_L') / (lineOf(h).r + lineOf(h).r))).toEqual(lines.map(() => [f].length));
  });

  // Stronger form (l.58): "Dread Ruin Arbalester adds Furnace Fan (M4) to the loop".
  it('Stronger form: the Dread Arbalester\'s groove fuses the same way, and its Furnace Fan shows no wedge', () => {
    const f = arbalester(true);
    burst(f, [IN, -IN]);
    expect(stands(f)).toBe(true);
    let stood = 0;
    while (stands(f)) {
      expect(f.fight.open).toBe(true);
      stood += 1;
      park(f);
      tick(f);
    }
    expect(stood).toBe(jamTicks(f));
    park(f);
    untilPhase(f, 'tell', 'wall');
    expect(own(f).neutral).toEqual([]);
    expect(grooveOf(f.fight)).toBe('cold');
  });

  // The sounds (l.59 "sizzling cinder flash"; game-plan/sound/cues.tsv B254 "signature or counter moment:
  // Slag-Fused Groove"): a moment of the boss, said on the tick of the jam.
  it('Sounds: the cinder flash is said once, on the tick the groove fuses, by the Arbalester\'s body; a Cinder Bead with no jam says none', () => {
    const found = Object.entries(soundCues).filter(([, c]) => String(c['name']) === 'Ruin Arbalester (LA6): sizzling cinder flash');
    expect(found).toHaveLength([found].length);
    const flash = found[0]![0];
    const said = (f: F) => (events(f, 'bossBeat') as Extract<SimEvent, { type: 'bossBeat' }>[]).filter((e) => e.moment === flash);
    const f = arbalester();
    burst(f, [IN, -IN]);
    expect(stands(f)).toBe(true);
    expect(said(f)).toHaveLength([f].length);
    expect(said(f)[0]).toMatchObject({ type: 'bossBeat', id: f.body.id, body: f.body.body, moment: flash });
    while (stands(f)) {
      park(f);
      tick(f);
    }
    expect(said(f)).toHaveLength([f].length);
    const g = arbalester();
    burst(g, [OUT, OUT]);
    expect(said(g)).toEqual([]);
  });

  // M9 (tools/GATE-2.md row M9; tests/sim/boss/m9-roles.test.ts): the ground marks of the signature, counted.
  it('M9: Slag-Fused Groove lays no ground mark: in a loop with a jam every mark of the body is a kit card\'s of its land card, and none is first seen in the jam', () => {
    const f = arbalester();
    const card = bossAttackCards(`LA${LAND}`).find((b) => b.role === 'Marksman')!;
    const codes = card.attacks.map((a) => a.kitCard);
    const known = new Set<number>();
    const inJam: number[] = [];
    const note = () => {
      for (const h of f.state.hazards) {
        if (known.has(h.id)) continue;
        known.add(h.id);
        if (stands(f)) inJam.push(h.id);
      }
    };
    burst(f, [IN, -IN], OUT + OUT, note);
    expect(stands(f)).toBe(true);
    until(f, () => {
      note();
      park(f);
      return own(f).loop > [].length;
    }, 'the loop\'s end');
    expect(sign(f).jams).toBe([f].length);
    const laid = f.state.hazards.filter((h) => h.ownerId === f.body.id);
    expect(laid.length).toBeGreaterThan([].length);
    const signs = laid.filter((h) => h.card === undefined || !codes.includes(h.card) || inJam.includes(h.id));
    expect(signs).toEqual([]);
  });
});
