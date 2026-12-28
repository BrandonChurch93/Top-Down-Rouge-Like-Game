// The Winter Sovereign's seven cards, one test a card and more where a card has more to say, each from its
// warning to its strike and its recovery (game-plan/ENEMIES-lords.md l.384 to l.459). What a test expects is
// the plan's own line (plan-lords.ts) or a setting; the shapes are read the way step 10 reads them (inside,
// of the boss's tests). Where the plan's line is silent the test holds the PICK that sovereign.ts names.
import { describe, expect, it, vi } from 'vitest';
import { isRegenHeld } from '../../../../src/sim/contract/index';
import type { Hazard, Shape, Vec } from '../../../../src/sim/contract/index';
import { F3_WAIT_HOLDS_MEND, F3_WAIT_SHIELDS } from '../../../../src/sim/boss/lords/sovereign';
import { enemies } from '../../../../src/sim/enemies/index';
import { NEAR, TEST_WEAPON, at, enter, events, hazards, hit, inside, kit, lordBody, lordFixture, own, radians, rideTo, tick, toGate, toPhase, until, untilStep, view } from './helpers';
import type { LordFixture } from './helpers';
import { lasts, rawOf, toTell } from './lord-suite';
import { take } from './plan-lords';

/**
 * The time limit of one test of this file that names none of its own, in the machine's milliseconds (the
 * lead's rule of Dec 4, 2026, 1:22 AM MT: "at least 240,000 for a test that rides the real loop ...; none
 * stands on vitest's own 5,000").
 * PICK (no line of the plan): the least the rule names. MEASURED Dec 4, 2026, 2:15 to 2:39 AM MT, in a whole
 * npm test: this file's longest test took 115 ms. A limit of the clock only: no rule of the game reads it
 * and no expect is moved.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const F1 = 'F1. Boreal Sweep, The Winter Sovereign';
const F2 = 'F2. Needles in the Snow, The Winter Sovereign';
const F3 = 'F3. Glacier Draws In, The Winter Sovereign';
const F4 = 'F4. Low Diamonds, The Winter Sovereign';
const F5 = 'F5. Glass Faults, The Winter Sovereign';
const F6 = 'F6. Avalanche Gate, The Winter Sovereign';
const F7 = 'F7. Crown of Rime, The Winter Sovereign';
const LAND = 5;
const EAST = 0;
const SOUTH = Math.PI / 2;
const NORTH = -Math.PI / 2;
const QUARTER = Math.PI / 2;
/** A small turn beside an edge: of the test, no number of the game. */
const BESIDE = radians(1);

const [rim, oldRim] = take(F3, 'Tell', '^A non-damaging future Arena rim of radius NUM L, concentric with the old NUM L rim');

const sovereign = (rider = false): LordFixture => lordFixture({ land: LAND, rider });
const ringOf = (f: LordFixture) => f.state.boss!.ring!;
/** A point of the ring by its bearing and its radius from the ring's middle. */
const on = (f: LordFixture, angle: number, r: number): Vec => at(ringOf(f), angle, r);
/** True when a point is in any standing mark of his. */
const marked = (f: LordFixture, p: Vec): boolean => hazards(f).some((h) => inside(h.shape, p));
/** True when a point is in a mark of his that hurts now. */
const hurts = (f: LordFixture, p: Vec): boolean => hazards(f).some((h) => h.phase === 'live' && inside(h.shape, p));
const part = (f: LordFixture, name: string): Hazard | undefined => hazards(f).find((h) => h.own['part'] === name);
/** The ticks of a tell: with the first pass's hold in the first loop of Phase I (l.33). */
const tellTicks = (f: LordFixture, tellS: number): number =>
  f.ctx.ticks(tellS + (own(f).phase === 1 && own(f).loop === 0 ? kit(f).firstLoopExtraS : 0));
/** The way from a point along a direction to the ring's wall. */
function toWall(f: LordFixture, from: Vec, angle: number): number {
  const ring = ringOf(f);
  const ox = from.x - ring.x;
  const oy = from.y - ring.y;
  const along = ox * Math.cos(angle) + oy * Math.sin(angle);
  return -along + Math.sqrt(along * along - (ox * ox + oy * oy) + ring.r * ring.r);
}
/** The fight brought into Phase II with the wall drawn in: to the first tell of its loop. */
function drawnIn(f: LordFixture): void {
  toPhase(f, 2);
  toTell(f, 'F4', () => rideTo(f, ringOf(f)));
}
/** The fight brought to the first tell of Phase III, the rider at a place. */
function toThird(f: LordFixture, rider: (f: LordFixture) => Vec): void {
  drawnIn(f);
  rideTo(f, rider(f));
  toPhase(f, 3);
}
/** Run a card of the real rider's fight to its recovery, the rider put where `place` says on every tick. */
function struckBy(f: LordFixture, card: string, place: () => Vec | null): void {
  until(f, () => {
    const p = place();
    if (p) rideTo(f, p);
    return own(f).step === 'recovery' && own(f).card === card;
  }, `${card}'s recovery`);
}

describe('F1 Boreal Sweep', () => {
  const [left, right] = take(F1, 'When', "lay the beam's start NUM degrees left of that direction and end NUM degrees right");
  const [full, reach, tellS] = take(F1, 'Tell', '^NUM-degree Cone to NUM L, NUM s\\.');
  const [strikeS, wide] = take(F1, 'Strike', '^NUM s, Heavy\\. A NUM L wide fixed-length beam');
  const [recoveryS] = take(F1, 'Recovery', '^NUM s\\.');

  it('from its warning to its strike: the fan of the whole sweep from his front foot; the beam alone hurts, from his left edge to his right at a steady pace', () => {
    const f = sovereign();
    const body = enter(f);
    expect(own(f)).toMatchObject({ step: 'tell', card: 'F1', slot: 0, fallback: false });
    const aim = own(f).aim;
    expect(aim).toBeCloseTo(SOUTH);
    expect(left! + right!).toBe(full);
    const foot = at(body.pos, aim, body.hurtRadius);
    const from = aim - radians(left!);
    const to = aim + radians(right!);
    // His left as he faces the rider down the screen is the screen's right.
    expect(at(foot, from, reach!).x).toBeGreaterThan(foot.x);
    const marks = hazards(f);
    expect(marks).toHaveLength(1);
    expect(marks[0]).toMatchObject({ phase: 'tell', class: 'Heavy', attack: 'Boreal Sweep', owner: 'boss', ownerId: body.id, once: true });
    expect(marks[0]!.raw).toBeCloseTo(rawOf(f, 'Heavy'));
    // The mark holds the beam at its first and at its last line, across its whole width, and the fan between.
    for (const edge of [from, to]) {
      for (const along of [wide!, reach! / 2, reach! - wide!]) {
        for (const side of [-1, 1]) expect(marked(f, at(at(foot, edge, along), edge + QUARTER, side * (wide! / 2 - NEAR)))).toBe(true);
      }
    }
    expect(marked(f, at(foot, aim, reach! - NEAR))).toBe(true);
    // Nothing behind him, nothing far outside the two edges.
    expect(marked(f, at(body.pos, aim, -body.hurtRadius))).toBe(false);
    expect(marked(f, at(at(foot, from, reach! / 2), from - QUARTER, wide!))).toBe(false);
    expect(marked(f, at(at(foot, to, reach! / 2), to + QUARTER, wide!))).toBe(false);
    expect(lasts(f)).toBe(tellTicks(f, tellS!));

    expect(own(f)).toMatchObject({ step: 'strike', card: 'F1' });
    const of = f.ctx.ticks(strikeS!);
    for (let t = 0; t < of; t++) {
      const dir = from + ((to - from) * t) / (of - 1);
      const live = hazards(f);
      expect(live).toHaveLength(1);
      expect(live[0]!.phase).toBe('live');
      // Only the beam hurts: its whole length and width, and nothing a beam's width to either side of it.
      expect(hurts(f, at(foot, dir, reach! / 2))).toBe(true);
      expect(hurts(f, at(foot, dir, reach! - NEAR))).toBe(true);
      expect(hurts(f, at(foot, dir, reach! + NEAR))).toBe(false);
      for (const side of [-1, 1]) {
        expect(hurts(f, at(at(foot, dir, reach! / 2), dir + QUARTER, side * (wide! / 2 - NEAR)))).toBe(true);
        expect(hurts(f, at(at(foot, dir, reach! / 2), dir + QUARTER, side * (wide! / 2 + NEAR)))).toBe(false);
      }
      tick(f);
    }
    expect(own(f)).toMatchObject({ step: 'recovery', card: 'F1' });
    expect(hazards(f)).toHaveLength(0);
    expect(f.state.boss!.open).toBe(false);
    expect(lasts(f)).toBe(f.ctx.ticks(recoveryS!));
  });

  it('hurts the rider once, as a Heavy hit of a lord', () => {
    const f = sovereign(true);
    enter(f);
    untilStep(f, 'recovery', 'F1');
    const hits = events(f, 'riderHit');
    expect(hits).toHaveLength(1);
    expect(hits[0]).toMatchObject({ class: 'Heavy', attack: 'Boreal Sweep', from: lordBody(f).id });
  });
});

describe('F2 Needles in the Snow', () => {
  const [aside] = take(F2, 'When', 'on rider, and NUM L to either side of the locked steer line');
  const [r, tellS] = take(F2, 'Tell', '^Three Landing rings of radius NUM L, NUM s\\.');
  const [strikeS, hitS, endS] = take(F2, 'Strike', '^NUM s, Hit\\. At NUM s icicles hit all legal rings; .* stays active to NUM s, still one hit');
  const [recoveryS] = take(F2, 'Recovery', '^NUM s\\.');
  const centres = (f: LordFixture): Vec[] => hazards(f).map((h) => {
    const s = h.shape as Shape & { kind: 'circle' };
    expect(s).toMatchObject({ kind: 'circle', r });
    return { x: s.x, y: s.y };
  });
  const near = (list: Vec[], p: Vec): boolean => list.some((q) => Math.hypot(q.x - p.x, q.y - p.y) < NEAR);

  it('from its warning to its strike: three rings, on the still rider and to either side of the line from the lord to him; they hurt from the icicles to the cutoff', () => {
    const f = sovereign();
    enter(f);
    toTell(f, 'F2', () => rideTo(f, ringOf(f)));
    expect(own(f)).toMatchObject({ slot: 1, fallback: false });
    const aim = own(f).aim;
    const rider = { ...f.state.rider.pos };
    const marks = hazards(f);
    expect(marks).toHaveLength(3);
    for (const h of marks) {
      expect(h).toMatchObject({ phase: 'tell', class: 'Hit', attack: 'Needles in the Snow', once: true });
      expect(h.raw).toBeCloseTo(rawOf(f, 'Hit'));
    }
    const list = centres(f);
    for (const p of [rider, at(rider, aim + QUARTER, aside!), at(rider, aim - QUARTER, aside!)]) expect(near(list, p)).toBe(true);
    // "Move along the locked steer line, where the flanking circles are not" (l.403).
    expect(marked(f, at(rider, aim, r! + NEAR))).toBe(false);
    expect(marked(f, at(rider, aim, -(r! + NEAR)))).toBe(false);
    expect(lasts(f)).toBe(tellTicks(f, tellS!));

    const of = f.ctx.ticks(strikeS!);
    for (let t = 0; t < of; t++) {
      // Nothing hurts before the icicles land, and nothing after the fragments' cutoff.
      const live = t >= f.ctx.ticks(hitS!) && t < f.ctx.ticks(endS!);
      expect(hurts(f, rider)).toBe(live);
      expect(hazards(f)).toHaveLength(t < f.ctx.ticks(endS!) ? 3 : 0);
      tick(f);
    }
    expect(own(f)).toMatchObject({ step: 'recovery', card: 'F2' });
    expect(f.state.boss!.open).toBe(false);
    expect(lasts(f)).toBe(f.ctx.ticks(recoveryS!));
  });

  it('a steering rider: the two side rings stand square to the line he steers, and a ring whose point lies outside the wall is dropped', () => {
    const f = sovereign();
    enter(f);
    const ring = ringOf(f);
    // He rides east along the south wall: the line he steers is the wall's, and one side point lies beyond it.
    const rider = on(f, SOUTH, ring.r - 1);
    expect(aside!).toBeGreaterThan(1);
    f.state.rider.steer = { x: 1, y: 0 };
    toTell(f, 'F2', () => rideTo(f, rider));
    const list = centres(f);
    expect(list).toHaveLength(2);
    expect(near(list, rider)).toBe(true);
    expect(near(list, at(rider, NORTH, aside!))).toBe(true);
    expect(near(list, at(rider, SOUTH, aside!))).toBe(false);
    // The line he steers is free to either side of his own ring.
    expect(marked(f, at(rider, EAST, r! + NEAR))).toBe(false);
    expect(marked(f, at(rider, EAST, -(r! + NEAR)))).toBe(false);
  });

  it('hurts the rider once, as a Hit of a lord', () => {
    const f = sovereign(true);
    enter(f);
    struckBy(f, 'F2', () => ({ ...ringOf(f) }));
    const hits = events(f, 'riderHit').filter((e) => e.attack === 'Needles in the Snow');
    expect(hits).toHaveLength(1);
    expect(hits[0]).toMatchObject({ class: 'Hit', from: lordBody(f).id });
  });
});

describe('F3 Glacier Draws In', () => {
  const [tellS] = take(F3, 'Tell', 'concentric with the old NUM L rim, (?:NUM) s').slice(1);
  const [strikeS] = take(F3, 'Strike', '^NUM s, no damage\\.');
  const [recoveryS] = take(F3, 'Recovery', '^NUM s\\.');
  const rims = (f: LordFixture) => own(f).props.filter((p) => p.kind === 'rim');

  it('once at the entry of Phase II: the future rim shown and no danger; the wall comes in at the strike; his own plain recovery, then the loop from its first card', () => {
    const f = sovereign(true);
    enter(f);
    const ring = ringOf(f);
    expect(ring.r).toBe(oldRim);
    expect(ring.r).toBe(kit(f).ringR);
    rideTo(f, ring);
    toPhase(f, 2);
    expect(own(f)).toMatchObject({ step: 'tell', card: 'F3', phase: 2, slot: -1, fallback: false });
    expect(hazards(f)).toHaveLength(0);
    expect(rims(f)).toHaveLength(1);
    expect(rims(f)[0]).toMatchObject({ card: 'F3', solid: false, shape: { kind: 'ring', x: ring.x, y: ring.y, rInner: rim, rOuter: oldRim } });
    // Through the tell the old wall stands.
    const from = own(f).from;
    until(f, () => own(f).step !== 'tell', 'the tell ends');
    expect(f.state.clock.tick - from).toBe(f.ctx.ticks(tellS!));
    expect(own(f)).toMatchObject({ step: 'strike', card: 'F3' });
    // The rider stands inside: the wall is at the new rim and the strike takes its own time.
    expect(ring.r).toBe(rim);
    expect(lasts(f)).toBe(f.ctx.ticks(strikeS!));
    expect(own(f)).toMatchObject({ step: 'recovery', card: 'F3' });
    expect(rims(f)).toHaveLength(0);
    expect(f.state.boss!.open).toBe(false);
    expect(lasts(f)).toBe(f.ctx.ticks(recoveryS!));
    // "No damage for being late" (l.414): nothing of it ever hurt.
    expect(hazards(f)).toHaveLength(0);
    expect(events(f, 'riderHit')).toHaveLength(0);
    toTell(f, 'F4', () => rideTo(f, ring));
    expect(own(f)).toMatchObject({ phase: 2, slot: 0, loop: 0 });
    expect(ring.r).toBe(rim);
    // The lord's body is inside the new wall.
    const body = lordBody(f);
    expect(Math.hypot(body.pos.x - ring.x, body.pos.y - ring.y)).toBeLessThanOrEqual(rim! - body.radius + NEAR);
  });

  it('a rider still outside: the wall follows him inward and never goes out again, and no tell follows until he stands inside', () => {
    const f = sovereign();
    enter(f);
    const ring = ringOf(f);
    const bodyR = kit(f).riderBodyR;
    const outside = ring.r - 2 * bodyR;
    expect(outside).toBeGreaterThan(rim!);
    rideTo(f, on(f, SOUTH, outside));
    toPhase(f, 2);
    untilStep(f, 'strike', 'F3');
    expect(ring.r).toBeCloseTo(outside + bodyR);
    // He stays out three times the strike's own length: the strike is held and nothing hurts.
    for (let t = 0; t < 3 * f.ctx.ticks(strikeS!); t++) {
      tick(f);
      expect(own(f)).toMatchObject({ step: 'strike', card: 'F3' });
      expect(hazards(f)).toHaveLength(0);
      expect(ring.r).toBeCloseTo(outside + bodyR);
    }
    // He rides a step inward, then back out: the wall came in with him and stays.
    const nearer = (outside + rim!) / 2;
    rideTo(f, on(f, SOUTH, nearer));
    tick(f);
    expect(ring.r).toBeCloseTo(nearer + bodyR);
    rideTo(f, on(f, SOUTH, outside));
    tick(f);
    expect(ring.r).toBeCloseTo(nearer + bodyR);
    expect(rims(f)[0]!.shape).toMatchObject({ rInner: rim, rOuter: ring.r });
    // He rides inside: the wall stands at the new rim and the card goes to its recovery, on that tick.
    rideTo(f, on(f, SOUTH, rim! - 1));
    tick(f);
    expect(ring.r).toBe(rim);
    expect(own(f)).toMatchObject({ step: 'recovery', card: 'F3' });
  });

  // Contract 3 (src/sim/contract/types.ts, B13: `ring.next`; events.ts: ringChanged, and V3: bossBeat).
  describe('the warned rim for the scene and its moments (contract 3, B13 and V3)', () => {
    const moments = (f: LordFixture): string[] => events(f, 'bossBeat').map((e) => e.moment).filter((m) => m === 'rimWarned' || m === 'rimRises');

    it('a rider inside: the rim is warned from the tell with the tick of the strike; on the strike\'s first tick the slabs rise, the wall stands on the new rim and the change is told once; with the card\'s end no rim is warned', () => {
      const f = sovereign();
      enter(f);
      const ring = ringOf(f);
      rideTo(f, ring);
      expect(ring.next).toBeUndefined();
      toPhase(f, 2);
      expect(own(f)).toMatchObject({ step: 'tell', card: 'F3' });
      const strikeAt = own(f).until;
      expect(ring.next).toEqual({ r: rim, from: strikeAt });
      expect(moments(f)).toEqual(['rimWarned']);
      expect(events(f, 'bossBeat').find((e) => e.moment === 'rimWarned')).toMatchObject({ id: lordBody(f).id, body: lordBody(f).body });
      until(f, () => { expect(ring.next).toEqual({ r: rim, from: strikeAt }); return f.state.clock.tick === strikeAt - 1; }, 'the tell\'s last tick');
      expect(moments(f)).toEqual(['rimWarned']);
      expect(events(f, 'ringChanged')).toHaveLength(0);
      tick(f);
      expect(own(f)).toMatchObject({ step: 'strike', card: 'F3' });
      expect(f.state.clock.tick).toBe(strikeAt);
      expect(moments(f)).toEqual(['rimWarned', 'rimRises']);
      expect(ring.r).toBe(rim);
      expect(ring.next).toEqual({ r: rim, from: strikeAt, at: strikeAt });
      expect(events(f, 'ringChanged')).toEqual([{ type: 'ringChanged', tick: f.state.clock.tick, fight: f.state.boss!.fight, r: rim }]);
      untilStep(f, 'recovery', 'F3');
      expect(ring.next).toBeUndefined();
      toTell(f, 'F4', () => rideTo(f, ring));
      expect(moments(f)).toEqual(['rimWarned', 'rimRises']);
      expect(events(f, 'ringChanged')).toHaveLength(1);
    });

    it('a rider outside: the slabs rise at the strike and the tick of the change stays unwritten and untold while he is outside; it is written and told on the tick he stands inside', () => {
      const f = sovereign();
      enter(f);
      const ring = ringOf(f);
      rideTo(f, on(f, SOUTH, ring.r - 2 * kit(f).riderBodyR));
      toPhase(f, 2);
      const strikeAt = own(f).until;
      untilStep(f, 'strike', 'F3');
      expect(moments(f)).toEqual(['rimWarned', 'rimRises']);
      // Twice the strike's own length, outside.
      for (let t = 0; t < 2 * f.ctx.ticks(strikeS!); t++) {
        expect(ring.r).toBeGreaterThan(rim!);
        expect(ring.next).toEqual({ r: rim, from: strikeAt });
        expect(events(f, 'ringChanged')).toHaveLength(0);
        tick(f);
      }
      rideTo(f, ring);
      tick(f);
      const rodeIn = f.state.clock.tick;
      expect(ring.r).toBe(rim);
      expect(events(f, 'ringChanged')).toEqual([{ type: 'ringChanged', tick: f.state.clock.tick, fight: f.state.boss!.fight, r: rim }]);
      // The card ends on that tick and its warned rim goes with it.
      expect(own(f)).toMatchObject({ step: 'recovery', card: 'F3', from: rodeIn });
      expect(ring.next).toBeUndefined();
      expect(moments(f)).toEqual(['rimWarned', 'rimRises']);
    });
  });

  // HIS RULING (the manager's mail BUILD-22, Dec 3, 2026, 3:39 AM MT, point 3): "from the end of F3's strike,
  // for as long as the rider is outside the wall drawn in, the lord is as in a phase break, unhittable and
  // harmless (l.38) ... he tells nothing (l.411); the open sector keeps the sign of a rim that does not hurt
  // (l.31). All of it ends on the tick the rider stands inside. One switch, on."
  describe('the wait after its strike (the manager\'s ruling BUILD-22, point 3)', () => {
    /** A weapon's hit by the game's own door: the one place that turns a hit on an untargetable body away. */
    const struck = (f: LordFixture, amount: number) => enemies.damage(f.state, f.ctx, { enemyId: lordBody(f).id, amount, weapon: TEST_WEAPON, crit: false });
    /** To F3's strike with the bodiless rider outside the future rim, two of his bodies inside the old wall. */
    function outsideAtStrike(): { f: LordFixture; spot: Vec } {
      const f = sovereign();
      enter(f);
      const spot = on(f, SOUTH, ringOf(f).r - 2 * kit(f).riderBodyR);
      rideTo(f, spot);
      toPhase(f, 2);
      untilStep(f, 'strike', 'F3');
      return { f, spot };
    }

    it('the switch is on', () => {
      expect(F3_WAIT_SHIELDS).toBe(true);
    });

    it('through the strike\'s own time he can be hit ("use the planted staff as a chance to hit"); from its end, while the rider is outside, no hit reaches him, nothing hurts, he tells nothing and the sign of the rim stands', () => {
      const { f } = outsideAtStrike();
      const body = lordBody(f);
      const of = f.ctx.ticks(strikeS!);
      // After the i-th tick of the strike: its own time runs to the of-th.
      for (let i = 1; i < of; i++) {
        tick(f);
        expect(own(f)).toMatchObject({ step: 'strike', card: 'F3' });
        expect(body.targetable).toBe(true);
        expect(view(f).shield).toBe(false);
      }
      const before = body.hp;
      const hitsBefore = events(f, 'enemyHit').length;
      expect(struck(f, 1).dealt).toBe(1);
      expect(body.hp).toBe(before - 1);
      // The wait: three times the strike's own length, a hit on every tick.
      for (let t = 0; t < 3 * of; t++) {
        tick(f);
        expect(own(f)).toMatchObject({ step: 'strike', card: 'F3', phase: 2 });
        expect(body.targetable).toBe(false);
        expect(struck(f, body.maxHp)).toEqual({ dealt: 0, killed: false });
        // The frame's own door turns the hit away too, and the HUD is told of the shield (l.42).
        expect(hit(f, body.maxHp)).toEqual({ dealt: 0, killed: false });
        expect(own(f).shielded).toBe(true);
        expect(view(f).shield).toBe(true);
        expect(body.hp).toBe(before - 1);
        expect(hazards(f)).toHaveLength(0);
        expect(f.state.boss!.open).toBe(false);
        expect(rims(f)).toHaveLength(1);
        expect(rims(f)[0]!.shape).toMatchObject({ kind: 'ring', rInner: rim, rOuter: ringOf(f).r });
      }
      expect(events(f, 'enemyHit')).toHaveLength(hitsBefore + 1);
      expect(events(f, 'riderHit')).toHaveLength(0);
    });

    it('it ends on the tick the rider stands inside, his whole circle (PICK): on that tick the recovery begins and a hit reaches him; a rider whose pivot alone is inside still waits', () => {
      const { f } = outsideAtStrike();
      const body = lordBody(f);
      const bodyR = kit(f).riderBodyR;
      until(f, () => !body.targetable, 'the wait');
      // His pivot inside the new rim and his circle across it: still outside.
      rideTo(f, on(f, SOUTH, rim! - bodyR / 2));
      tick(f);
      expect(own(f)).toMatchObject({ step: 'strike', card: 'F3' });
      expect(body.targetable).toBe(false);
      expect(ringOf(f).r).toBeCloseTo(rim! + bodyR / 2);
      // His whole circle inside, touching the new rim from within.
      rideTo(f, on(f, SOUTH, rim! - bodyR));
      // The next world tick is the first on which he stands inside (the fixture's tick moves the clock on first).
      const rodeIn = f.state.clock.tick + 1;
      tick(f);
      expect(ringOf(f).r).toBe(rim);
      expect(own(f)).toMatchObject({ step: 'recovery', card: 'F3', from: rodeIn });
      expect(body.targetable).toBe(true);
      expect(view(f).shield).toBe(false);
      expect(struck(f, 1).dealt).toBe(1);
      expect(rims(f)).toHaveLength(0);
      expect(lasts(f)).toBe(f.ctx.ticks(recoveryS!));
      toTell(f, 'F4', () => rideTo(f, ringOf(f)));
      expect(own(f)).toMatchObject({ phase: 2, slot: 0, loop: 0 });
    });

    it('MEASURED for the ruling: a rider who stays outside for as long as a lord\'s level is long, a hit on every tick: the lord took no damage and told nothing; the fight took up on the tick he rode in', () => {
      const { f } = outsideAtStrike();
      const body = lordBody(f);
      until(f, () => !body.targetable, 'the wait');
      const hp = body.hp;
      // A span of the test: as many ticks as the lord's level is long.
      const span = f.ctx.ticks(f.data.number('lord_level_length_s'));
      let dealt = 0;
      let told = 0;
      let marks = 0;
      for (let t = 0; t < span; t++) {
        dealt += struck(f, body.maxHp).dealt;
        tick(f);
        if (own(f).step !== 'strike' || own(f).card !== 'F3') told += 1;
        marks += hazards(f).length;
      }
      expect(dealt).toBe(0);
      expect(body.hp).toBe(hp);
      expect(told).toBe(0);
      expect(marks).toBe(0);
      expect(own(f).phase).toBe(2);
      rideTo(f, ringOf(f));
      // The next world tick is the first on which he stands inside (the fixture's tick moves the clock on first).
      const rodeIn = f.state.clock.tick + 1;
      tick(f);
      expect(own(f)).toMatchObject({ step: 'recovery', card: 'F3', from: rodeIn });
      expect(body.targetable).toBe(true);
      console.log(`F3's wait, a rider outside the wall drawn in for ${span} ticks, a hit of the lord's whole health on every tick: damage the lord took ${hp - body.hp}, steps that were not F3's strike ${told}, marks laid ${marks}; he rode in on tick ${rodeIn} and F3's recovery began on tick ${own(f).from}`);
    });

    it('a Rise again in the wait (contract 3, B13): the wall still comes in with no card; the warned rim stands until it has, the change is told once, on the tick the rider stands inside, and the warned rim is gone a tick later', () => {
      const { f } = outsideAtStrike();
      const body = lordBody(f);
      const ring = ringOf(f);
      until(f, () => !body.targetable, 'the wait');
      f.modules.boss.rest!(f.state, f.ctx, f.data.number('revive_boss_rest_s'));
      tick(f);
      expect(own(f).step).toBe('rest');
      expect(ring.r).toBeGreaterThan(rim!);
      expect(ring.next).toMatchObject({ r: rim });
      expect(ring.next!.at).toBeUndefined();
      expect(ring.next!.from).toBeLessThanOrEqual(f.state.clock.tick);
      expect(events(f, 'ringChanged')).toHaveLength(0);
      rideTo(f, ring);
      tick(f);
      expect(ring.r).toBe(rim);
      expect(ring.next).toMatchObject({ r: rim, at: f.state.clock.tick });
      expect(events(f, 'ringChanged')).toEqual([{ type: 'ringChanged', tick: f.state.clock.tick, fight: f.state.boss!.fight, r: rim }]);
      tick(f);
      expect(ring.next).toBeUndefined();
      toTell(f, 'F4', () => rideTo(f, ring));
      expect(events(f, 'ringChanged')).toHaveLength(1);
      expect(ring.next).toBeUndefined();
    });

    it('a Rise again in the wait: he is at rest and can be hit again; F3 is not replayed', () => {
      const { f } = outsideAtStrike();
      const body = lordBody(f);
      until(f, () => !body.targetable, 'the wait');
      f.modules.boss.rest!(f.state, f.ctx, f.data.number('revive_boss_rest_s'));
      tick(f);
      expect(own(f).step).toBe('rest');
      expect(body.targetable).toBe(true);
      expect(struck(f, 1).dealt).toBe(1);
      until(f, () => { rideTo(f, ringOf(f)); return own(f).step === 'tell'; }, 'the next tell');
      expect(own(f)).toMatchObject({ card: 'F4', phase: 2, slot: 0 });
    });

    // THE RULING OF BUILD-57 (the manager's mail of Dec 4, 2026, 12:10 PM MT, in Brandon's place; the lead's
    // mails of 12:17, 12:24 and 12:30 PM MT): "IN F3'S WAIT THE KNIGHT'S HEALTH DOES NOT MEND BY TIME, from
    // the end of F3's strike until the tick he stands inside. Nothing else of his changes." One switch, on.
    // The lords say it by the contract's word (R110, BossFight.regenHeld, a presence: `true` or absent): "a
    // key on the state that you write while F3's wait stands and take away when it ends ... taken away on
    // the tick he stands inside, at a Rise again and at every end of the fight". The rider reads it in
    // rider.regen (isRegenHeld); what he does with it is his test, not this one.
    describe('the knight\'s health does not mend by time in the wait (BUILD-57; the contract\'s R110)', () => {
      /** The key as it lies on the fight: there or not there. */
      const keyed = (f: LordFixture): boolean => 'regenHeld' in f.state.boss!;

      it('the switch is on', () => {
        expect(F3_WAIT_HOLDS_MEND).toBe(true);
      });

      it('through the strike\'s own time the key is absent; from its end, on every tick the rider is outside, it stands, a presence and no more', () => {
        const { f } = outsideAtStrike();
        const of = f.ctx.ticks(strikeS!);
        expect(keyed(f)).toBe(false);
        for (let i = 1; i < of; i++) {
          tick(f);
          expect(own(f)).toMatchObject({ step: 'strike', card: 'F3' });
          expect(keyed(f)).toBe(false);
          expect(isRegenHeld(f.state)).toBe(false);
        }
        // The wait: three times the strike's own length (a span of the test).
        for (let t = 0; t < 3 * of; t++) {
          tick(f);
          expect(own(f)).toMatchObject({ step: 'strike', card: 'F3', shielded: true });
          expect(f.state.boss!.regenHeld).toBe(true);
          expect(isRegenHeld(f.state)).toBe(true);
        }
      });

      it('it is taken away on the tick the rider stands inside, his whole circle; a rider whose pivot alone is inside is still outside, and the key stands', () => {
        const { f } = outsideAtStrike();
        const body = lordBody(f);
        const bodyR = kit(f).riderBodyR;
        until(f, () => !body.targetable, 'the wait');
        expect(keyed(f)).toBe(true);
        rideTo(f, on(f, SOUTH, rim! - bodyR / 2));
        tick(f);
        expect(own(f)).toMatchObject({ step: 'strike', card: 'F3' });
        expect(f.state.boss!.regenHeld).toBe(true);
        rideTo(f, on(f, SOUTH, rim! - bodyR));
        tick(f);
        expect(own(f)).toMatchObject({ step: 'recovery', card: 'F3', from: f.state.clock.tick });
        expect(keyed(f)).toBe(false);
        expect(isRegenHeld(f.state)).toBe(false);
        // And it does not come back: through the recovery and to the loop's first tell.
        until(f, () => { expect(keyed(f)).toBe(false); return own(f).step === 'tell'; }, 'the next tell');
      });

      it('a rider who stands inside at the strike\'s end: there is no wait, and the key is never written', () => {
        const f = sovereign();
        enter(f);
        rideTo(f, ringOf(f));
        toPhase(f, 2);
        expect(own(f)).toMatchObject({ step: 'tell', card: 'F3' });
        until(f, () => { rideTo(f, ringOf(f)); expect(keyed(f)).toBe(false); return own(f).card === 'F4' && own(f).step === 'tell'; }, 'the next tell');
        expect(own(f).shielded).toBe(false);
      });

      it('a Rise again in the wait takes it away by the call itself, before any tick; it stays away through his rest and the wall that comes in with no card', () => {
        const { f } = outsideAtStrike();
        const body = lordBody(f);
        until(f, () => !body.targetable, 'the wait');
        expect(keyed(f)).toBe(true);
        f.modules.boss.rest!(f.state, f.ctx, f.data.number('revive_boss_rest_s'));
        expect(keyed(f)).toBe(false);
        expect(isRegenHeld(f.state)).toBe(false);
        // He is still outside the wall drawn in: no card stands, so no wait does.
        until(f, () => { expect(keyed(f)).toBe(false); return own(f).step === 'tell'; }, 'the next tell');
        expect(ringOf(f).r).toBeGreaterThan(rim!);
      });

      // "at every end of the fight". Under his shield no hit ends a phase or the fight in the wait; with the
      // shield taken off by the test's hand (the other side of the switch F3_WAIT_SHIELDS: "can be hit while
      // he waits") a gate and the death can come in it, and each takes the key away by the hit itself.
      it('a gate reached in the wait (the shield taken off by the test\'s hand) takes it away by the hit itself, and the break does not write it again', () => {
        const { f } = outsideAtStrike();
        const body = lordBody(f);
        until(f, () => !body.targetable, 'the wait');
        expect(keyed(f)).toBe(true);
        own(f).shielded = false;
        toGate(f);
        expect(own(f)).toMatchObject({ step: 'break', phase: 3 });
        expect(keyed(f)).toBe(false);
        // Finish the shrink before the break ends; a late rider enters a separate rim wait.
        rideTo(f, ringOf(f));
        until(f, () => { expect(keyed(f)).toBe(false); return own(f).step !== 'break'; }, 'the break ends');
      });

      it('the death in the wait (the shield taken off by the test\'s hand, the lord in his last phase by the test\'s hand) takes it away by the hit itself, and it stays away to the fight\'s end', () => {
        const { f } = outsideAtStrike();
        const body = lordBody(f);
        until(f, () => !body.targetable, 'the wait');
        expect(keyed(f)).toBe(true);
        own(f).shielded = false;
        own(f).phase = kit(f).phases;
        expect(hit(f, body.maxHp).killed).toBe(true);
        expect(own(f).step).toBe('dying');
        expect(keyed(f)).toBe(false);
        until(f, () => { expect(keyed(f)).toBe(false); return f.state.boss === null || f.state.boss.stage !== 'fight'; }, 'the fight ends');
      });

      it('nothing else of his changes: the tick that writes the key and the tick that takes it away leave the knight as he was', () => {
        const { f, spot } = outsideAtStrike();
        const body = lordBody(f);
        const knight = JSON.stringify(f.state.rider);
        until(f, () => keyed(f), 'the wait');
        expect(body.targetable).toBe(false);
        expect(JSON.stringify(f.state.rider)).toBe(knight);
        expect(f.state.rider.pos).toEqual(spot);
        const inside = on(f, SOUTH, rim! - kit(f).riderBodyR);
        rideTo(f, inside);
        const rodeIn = JSON.stringify(f.state.rider);
        tick(f);
        expect(keyed(f)).toBe(false);
        expect(JSON.stringify(f.state.rider)).toBe(rodeIn);
      });
    });
  });

  it('is not replayed by a Rise again, in the loop or in its own tell; cut short, the wall still comes in harmlessly', () => {
    const f = sovereign();
    enter(f);
    const ring = ringOf(f);
    const rest = (): void => f.modules.boss.rest!(f.state, f.ctx, f.data.number('revive_boss_rest_s'));
    rideTo(f, on(f, SOUTH, ring.r - 1));
    toPhase(f, 2);
    expect(own(f)).toMatchObject({ step: 'tell', card: 'F3' });
    const rises = () => events(f, 'bossBeat').filter((e) => e.moment === 'rimRises');
    expect(ring.next!.from).toBeGreaterThan(f.state.clock.tick);
    expect(rises()).toHaveLength(0);
    rest();
    // The rider is still outside the future rim: the wall is at his edge.
    tick(f);
    expect(ring.r).toBeCloseTo(ring.r > rim! ? oldRim! - 1 + kit(f).riderBodyR : rim!);
    // Contract 3 (B13, V3): the slabs the cut tell had warned rise on this tick, and it is said.
    expect(ring.next).toEqual({ r: rim, from: f.state.clock.tick });
    expect(rises().map((e) => e.tick)).toEqual([f.state.clock.tick]);
    expect(events(f, 'ringChanged')).toHaveLength(0);
    until(f, () => { rideTo(f, ring); return own(f).step === 'tell'; }, 'the next tell');
    expect(own(f)).toMatchObject({ card: 'F4', phase: 2, slot: 0 });
    expect(ring.r).toBe(rim);
    expect(rises()).toHaveLength(1);
    expect(events(f, 'ringChanged')).toHaveLength(1);
    expect(ring.next).toBeUndefined();
    expect(hazards(f).every((h) => h.attack === 'Low Diamonds')).toBe(true);
    rest();
    until(f, () => own(f).step === 'tell', 'the tell after the second rest');
    expect(own(f)).toMatchObject({ card: 'F4', phase: 2, slot: 0 });
    expect(ring.r).toBe(rim);
  });

  it('the second gate reached in its tell: Phase III still stands in the smaller rim', () => {
    const f = sovereign();
    enter(f);
    const ring = ringOf(f);
    rideTo(f, ring);
    toPhase(f, 2);
    expect(own(f)).toMatchObject({ step: 'tell', card: 'F3' });
    toGate(f);
    // Contract 3 (B13, V3): the wall comes in with no card on the next tick, the rider inside: the slabs
    // rise and the change is told on that one tick, once each.
    expect(ring.r).toBeGreaterThan(rim!);
    tick(f);
    const cameIn = f.state.clock.tick;
    expect(ring.r).toBe(rim);
    until(f, () => own(f).step !== 'break', 'the break ends');
    expect(own(f)).toMatchObject({ step: 'tell', card: 'F5', phase: 3, slot: 0 });
    expect(ring.r).toBe(rim);
    expect(events(f, 'bossBeat').filter((e) => e.moment === 'rimRises').map((e) => e.tick)).toEqual([cameIn]);
    expect(events(f, 'ringChanged').map((e) => e.tick)).toEqual([cameIn]);
    expect(ring.next).toBeUndefined();
  });
});

describe('F4 Low Diamonds', () => {
  const [wide, long, spread, apart] = take(F4, 'When', 'Lock two NUM L ice cuts from separate low diamonds, each up to NUM L: .* the second diverges NUM degrees from it, mirrored if needed\\. The near points stand NUM L apart');
  const [tellS] = take(F4, 'Tell', '^Two diverging Charge lanes, NUM s\\.');
  const [strikeS, , depth, paceL, paceS] = take(F4, 'Strike', '^Up to NUM s, Hit\\. At NUM s both NUM L deep diamond heads glide at NUM L per NUM s');
  const [plain, open] = take(F4, 'Recovery', '^NUM s plain, NUM s open');
  /** The cut that starts at a point. */
  const cutAt = (f: LordFixture, p: Vec): Hazard => {
    const h = hazards(f).find((x) => inside(x.shape, at(p, own(f).aim, NEAR)));
    if (!h) throw new Error('no cut starts there');
    return h;
  };

  it('from its warning to its strike: two cuts from two diamonds either side of his front foot, the first straight down the locked aim, the second turned away from it; a head glides down each; open in the last slot of the loop', () => {
    const f = sovereign();
    const body = enter(f);
    toTell(f, 'F4', () => rideTo(f, ringOf(f)));
    expect(own(f)).toMatchObject({ slot: 2, fallback: false });
    const aim = own(f).aim;
    expect(aim).toBeCloseTo(SOUTH);
    const foot = at(body.pos, aim, body.hurtRadius);
    // A still rider: the first cut is on his own right as he faces the rider (the screen's left).
    const first = at(foot, aim + QUARTER, apart! / 2);
    const second = at(foot, aim - QUARTER, apart! / 2);
    expect(first.x).toBeLessThan(foot.x);
    const turned = aim - radians(spread!);
    const marks = hazards(f);
    expect(marks).toHaveLength(2);
    for (const h of marks) {
      expect(h).toMatchObject({ phase: 'tell', class: 'Hit', attack: 'Low Diamonds', once: true });
      expect(h.raw).toBeCloseTo(rawOf(f, 'Hit'));
    }
    const a = cutAt(f, first).shape;
    const b = hazards(f).find((h) => h.shape !== a)!.shape;
    expect(inside(a, at(first, aim, long! - NEAR))).toBe(true);
    expect(inside(a, at(first, aim, long! + NEAR))).toBe(false);
    expect(inside(a, at(at(first, aim, long! / 2), aim + QUARTER, wide! / 2 - NEAR))).toBe(true);
    expect(inside(a, at(at(first, aim, long! / 2), aim + QUARTER, wide! / 2 + NEAR))).toBe(false);
    expect(inside(b, at(second, turned, NEAR))).toBe(true);
    expect(inside(b, at(second, turned, long! - NEAR))).toBe(true);
    expect(inside(b, at(second, turned, long! + NEAR))).toBe(false);
    expect(inside(b, at(at(second, turned, long! / 2), turned + QUARTER, wide! / 2 - NEAR))).toBe(true);
    expect(inside(b, at(at(second, turned, long! / 2), turned + QUARTER, wide! / 2 + NEAR))).toBe(false);
    // The space between the cuts is in no mark, and it widens: the line of his aim, its whole length.
    for (const along of [NEAR, long! / 2, long!]) expect(marked(f, at(foot, aim, along))).toBe(false);
    expect(lasts(f)).toBe(tellTicks(f, tellS!));

    expect(paceL).toBe(long);
    expect(paceS).toBe(strikeS);
    const of = f.ctx.ticks(strikeS!);
    for (let t = 0; t < of; t++) {
      const lead = (long! * (t + 1)) / of;
      expect(hazards(f)).toHaveLength(2);
      for (const [from, dir] of [[first, aim], [second, turned]] as const) {
        expect(hurts(f, at(from, dir, lead - NEAR))).toBe(true);
        expect(hurts(f, at(from, dir, lead + NEAR))).toBe(false);
        expect(hurts(f, at(from, dir, lead - depth! - NEAR))).toBe(false);
      }
      tick(f);
    }
    expect(own(f)).toMatchObject({ step: 'recovery', card: 'F4' });
    expect(hazards(f)).toHaveLength(0);
    expect(f.state.boss!.open).toBe(true);
    expect(lasts(f)).toBe(f.ctx.ticks(open!));
  });

  it('follows the side the rider steers to: mirrored for a rider who steers to the lord\'s left', () => {
    const f = sovereign();
    const body = enter(f);
    // He faces down the screen: his left is the screen's right.
    f.state.rider.steer = { x: 1, y: 0 };
    toTell(f, 'F4', () => rideTo(f, ringOf(f)));
    const aim = own(f).aim;
    const foot = at(body.pos, aim, body.hurtRadius);
    const first = at(foot, aim - QUARTER, apart! / 2);
    const second = at(foot, aim + QUARTER, apart! / 2);
    expect(first.x).toBeGreaterThan(foot.x);
    const a = cutAt(f, first).shape;
    const b = hazards(f).find((h) => h.shape !== a)!.shape;
    expect(inside(a, at(first, aim, long! - NEAR))).toBe(true);
    expect(inside(b, at(second, aim + radians(spread!), long! - NEAR))).toBe(true);
    expect(inside(b, at(second, aim, long! - NEAR))).toBe(false);
  });

  it('a cut the wall stops ends there and is cut off on arrival, in less time in proportion; plain where its slot is not the last', () => {
    const f = sovereign();
    const body = enter(f);
    toPhase(f, 2);
    // Phase II's first slot. The rider waits beyond him, toward the gate: both cuts run at the near wall.
    toTell(f, 'F4', () => rideTo(f, at(body.pos, NORTH, body.hurtRadius + kit(f).riderBodyR)));
    expect(own(f)).toMatchObject({ phase: 2, slot: 0 });
    const aim = own(f).aim;
    expect(aim).toBeCloseTo(NORTH);
    const foot = at(body.pos, aim, body.hurtRadius);
    const first = at(foot, aim + QUARTER, apart! / 2);
    const second = at(foot, aim - QUARTER, apart! / 2);
    const turned = aim - radians(spread!);
    const short = toWall(f, first, aim);
    const longer = toWall(f, second, turned);
    expect(short).toBeLessThan(longer);
    expect(longer).toBeLessThan(long!);
    const a = cutAt(f, first).shape;
    expect(inside(a, at(first, aim, short - NEAR))).toBe(true);
    expect(inside(a, at(first, aim, short + NEAR))).toBe(false);
    untilStep(f, 'strike', 'F4');
    const pace = paceL! / paceS!;
    const arrives = Math.max(1, f.ctx.ticks(short / pace));
    const of = Math.max(1, f.ctx.ticks(longer / pace));
    for (let t = 0; t < of; t++) {
      expect(hazards(f)).toHaveLength(t < arrives ? 2 : 1);
      tick(f);
    }
    expect(own(f)).toMatchObject({ step: 'recovery', card: 'F4' });
    expect(f.state.boss!.open).toBe(false);
    expect(lasts(f)).toBe(f.ctx.ticks(plain!));
  });

  it('hurts the rider once, as a Hit of a lord', () => {
    const f = sovereign(true);
    const body = enter(f);
    let stand: Vec | null = null;
    struckBy(f, 'F4', () => {
      if (own(f).card !== 'F4') return { ...ringOf(f) };
      // In the first cut, half its length along.
      stand ??= at(at(at(body.pos, own(f).aim, body.hurtRadius), own(f).aim + QUARTER, apart! / 2), own(f).aim, long! / 2);
      return stand;
    });
    const hits = events(f, 'riderHit').filter((e) => e.attack === 'Low Diamonds');
    expect(hits).toHaveLength(1);
    expect(hits[0]).toMatchObject({ class: 'Hit', from: lordBody(f).id });
  });
});

describe('F5 Glass Faults', () => {
  const [wide, long] = take(F5, 'When', 'Lock two NUM L ice ridges joining at a right angle, each up to NUM L from the shared corner');
  const [tellS] = take(F5, 'Tell', '^Two joined Bolt lines forming an elbow, NUM s\\.');
  const [strikeS, liveS] = take(F5, 'Strike', '^NUM s, Crushing once\\. Both fixed ridges rise and turn live at NUM s');
  const [recoveryS] = take(F5, 'Recovery', '^NUM s\\.');
  const [holdS] = take(F5, 'What changes', 'When followed by F2, both arms stay live for NUM s after strike end');
  /** The ridge that runs from the corner in a direction; undefined when none does. */
  const ridge = (f: LordFixture, corner: Vec, dir: number): Hazard | undefined => hazards(f).find((h) => inside(h.shape, at(corner, dir, wide!)));

  it('from its warning to its strike: two ridges from one corner on the rider at a right angle, one toward the gate, the other to the side of the ring\'s middle; live from the rise to the strike\'s end', () => {
    const f = sovereign();
    enter(f);
    // The rider stands east and a little south of the middle: the middle is to the west of the gate's arm.
    toThird(f, (x) => ({ x: ringOf(x).x + 2, y: ringOf(x).y + 1 }));
    expect(own(f)).toMatchObject({ step: 'tell', card: 'F5', phase: 3, slot: 0, fallback: false });
    const corner = { ...f.state.rider.pos };
    const west = NORTH - QUARTER;
    const marks = hazards(f);
    expect(marks).toHaveLength(2);
    for (const h of marks) {
      expect(h).toMatchObject({ phase: 'tell', class: 'Crushing', attack: 'Glass Faults', once: true });
      expect(h.raw).toBeCloseTo(rawOf(f, 'Crushing'));
      // The joint is whole: the corner is in both.
      expect(inside(h.shape, corner)).toBe(true);
    }
    expect(ridge(f, corner, EAST)).toBeUndefined();
    expect(ridge(f, corner, SOUTH)).toBeUndefined();
    for (const dir of [NORTH, west]) {
      const s = ridge(f, corner, dir)!.shape;
      expect(inside(s, at(corner, dir, long! - NEAR))).toBe(true);
      expect(inside(s, at(corner, dir, long! + NEAR))).toBe(false);
      expect(inside(s, at(at(corner, dir, long! / 2), dir + QUARTER, wide! / 2 - NEAR))).toBe(true);
      expect(inside(s, at(at(corner, dir, long! / 2), dir + QUARTER, wide! / 2 + NEAR))).toBe(false);
    }
    expect(lasts(f)).toBe(tellTicks(f, tellS!));

    const of = f.ctx.ticks(strikeS!);
    for (let t = 0; t < of; t++) {
      expect(hazards(f)).toHaveLength(2);
      expect(hurts(f, corner)).toBe(t >= f.ctx.ticks(liveS!));
      expect(hurts(f, at(corner, NORTH, long! - NEAR))).toBe(t >= f.ctx.ticks(liveS!));
      tick(f);
    }
    expect(own(f)).toMatchObject({ step: 'recovery', card: 'F5' });
    expect(f.state.boss!.open).toBe(false);
    expect(lasts(f)).toBe(f.ctx.ticks(recoveryS!));
  });

  it('followed by F2: both ridges stay live for the hold after the strike, through his recovery and his rest into the tell of F2, whose rings leave a way out with them; then they are gone', () => {
    const f = sovereign();
    enter(f);
    toThird(f, (x) => ({ x: ringOf(x).x + 2, y: ringOf(x).y + 1 }));
    const corner = { ...f.state.rider.pos };
    untilStep(f, 'recovery', 'F5');
    const arms = (): Hazard[] => hazards(f).filter((h) => h.attack === 'Glass Faults');
    // The strike ended on the tick the recovery began.
    const gone = own(f).from + f.ctx.ticks(holdS!);
    let followed = 0;
    while (f.state.clock.tick < gone) {
      expect(arms()).toHaveLength(2);
      expect(arms().every((h) => h.phase === 'live')).toBe(true);
      expect(hurts(f, corner)).toBe(true);
      expect(hurts(f, at(corner, NORTH, long! - NEAR))).toBe(true);
      if (own(f).step === 'tell') {
        // The named follow-up starts while they stand (l.33), with rings of its own, and is no fallback.
        expect(own(f)).toMatchObject({ card: 'F2', slot: 1, fallback: false });
        expect(hazards(f).filter((h) => h.attack === 'Needles in the Snow').length).toBeGreaterThan(0);
        followed += 1;
      }
      tick(f);
    }
    expect(followed).toBeGreaterThan(0);
    expect(arms()).toHaveLength(0);
    expect(own(f)).toMatchObject({ step: 'tell', card: 'F2' });
  });

  it('in the hold the ridges still hurt once, as the same Crushing hit, and end with it', () => {
    const f = sovereign(true);
    enter(f);
    toThird(f, (x) => ({ x: ringOf(x).x + 2, y: ringOf(x).y + 1 }));
    const corner = { ...f.state.rider.pos };
    // He leaves the elbow for the broad outside before it rises, and rides back onto a ridge in the recovery.
    rideTo(f, at(corner, SOUTH - QUARTER / 2, long!));
    untilStep(f, 'recovery', 'F5');
    expect(events(f, 'riderHit')).toHaveLength(0);
    rideTo(f, at(corner, NORTH, long! / 2));
    tick(f);
    tick(f);
    const hits = events(f, 'riderHit');
    expect(hits).toHaveLength(1);
    expect(hits[0]).toMatchObject({ class: 'Crushing', attack: 'Glass Faults', from: lordBody(f).id });
    expect(hazards(f).filter((h) => h.attack === 'Glass Faults')).toHaveLength(0);
  });

  it('a ridge the wall stops ends at the wall', () => {
    const f = sovereign();
    enter(f);
    toThird(f, (x) => ({ x: ringOf(x).x + rim! - 1, y: ringOf(x).y }));
    expect(own(f)).toMatchObject({ step: 'tell', card: 'F5', fallback: false });
    const corner = { ...f.state.rider.pos };
    const reach = toWall(f, corner, NORTH);
    expect(reach).toBeLessThan(long!);
    const s = ridge(f, corner, NORTH)!.shape;
    expect(inside(s, at(corner, NORTH, reach - NEAR))).toBe(true);
    expect(inside(s, at(corner, NORTH, reach + NEAR))).toBe(false);
    // The other runs its whole length toward the middle's side.
    expect(inside(ridge(f, corner, NORTH - QUARTER)!.shape, at(corner, NORTH - QUARTER, long! - NEAR))).toBe(true);
  });

  it('hurts the rider once, as a Crushing hit of a lord', () => {
    const f = sovereign(true);
    enter(f);
    toThird(f, (x) => ({ x: ringOf(x).x + 2, y: ringOf(x).y + 1 }));
    untilStep(f, 'recovery', 'F5');
    const hits = events(f, 'riderHit');
    expect(hits).toHaveLength(1);
    expect(hits[0]).toMatchObject({ class: 'Crushing', attack: 'Glass Faults', from: lordBody(f).id });
    // A ridge that has hurt is not kept.
    expect(hazards(f).filter((h) => h.attack === 'Glass Faults')).toHaveLength(0);
  });
});

describe('F6 Avalanche Gate', () => {
  const [arc, outer, inner, gap] = take(F6, 'When', 'Lock a NUM-degree inward arc from radius NUM L to NUM L centered near rider bearing, with a NUM-degree opening');
  const [tellS] = take(F6, 'Tell', '^Inward Stampede arc with an open gate, NUM s\\.');
  const [strikeS, , depth, fromR, toR] = take(F6, 'Strike', '^NUM s, Heavy\\. At NUM s the NUM L deep snow front moves from radius NUM L to NUM L');
  const [plain, open] = take(F6, 'Recovery', '^NUM s plain, NUM s open');
  /** The rider east of the middle, inside the arc's radii: the lord's bearing is a quarter-turn from his. */
  const east = (f: LordFixture): Vec => on(f, EAST, (outer! + inner!) / 2);
  const toF6 = (f: LordFixture): void => {
    drawnIn(f);
    toTell(f, 'F6', () => rideTo(f, east(f)));
  };

  it('from its warning to its strike: two banks of an arc on the rider\'s bearing with a gate between them on the lord\'s side; the front rolls inward; open in the last slot of the loop', () => {
    const f = sovereign();
    enter(f);
    toF6(f);
    expect(own(f)).toMatchObject({ phase: 2, slot: 2, fallback: false });
    expect(plain!).toBeLessThan(open!);
    expect(fromR).toBe(outer);
    expect(toR).toBe(inner);
    const mid = EAST;
    const half = radians(arc!) / 2;
    const wideG = radians(gap!);
    // The lord stands toward the gate of the ring, north: the gate of the arc lies on that side of the rider's bearing.
    const gateMid = mid - wideG / 2;
    const middle = (outer! + inner!) / 2;
    const marks = hazards(f);
    expect(marks).toHaveLength(2);
    for (const h of marks) {
      expect(h).toMatchObject({ phase: 'tell', class: 'Heavy', attack: 'Avalanche Gate', once: true });
      expect(h.raw).toBeCloseTo(rawOf(f, 'Heavy'));
    }
    // The arc's two ends, its two radii.
    expect(marked(f, on(f, mid + half - BESIDE, middle))).toBe(true);
    expect(marked(f, on(f, mid + half + BESIDE, middle))).toBe(false);
    expect(marked(f, on(f, mid - half + BESIDE, middle))).toBe(true);
    expect(marked(f, on(f, mid - half - BESIDE, middle))).toBe(false);
    expect(marked(f, on(f, mid + BESIDE, outer! - NEAR))).toBe(true);
    expect(marked(f, on(f, mid + BESIDE, outer! + NEAR))).toBe(false);
    expect(marked(f, on(f, mid + BESIDE, inner! + NEAR))).toBe(true);
    expect(marked(f, on(f, mid + BESIDE, inner! - NEAR))).toBe(false);
    // The gate, its whole depth, and a bank to either side of it.
    for (const r of [inner! + NEAR, middle, outer! - NEAR]) {
      for (const a of [gateMid - wideG / 2 + BESIDE, gateMid, gateMid + wideG / 2 - BESIDE]) expect(marked(f, on(f, a, r))).toBe(false);
      expect(marked(f, on(f, gateMid - wideG / 2 - BESIDE, r))).toBe(true);
      expect(marked(f, on(f, gateMid + wideG / 2 + BESIDE, r))).toBe(true);
    }
    expect(lasts(f)).toBe(tellTicks(f, tellS!));

    const of = f.ctx.ticks(strikeS!);
    const bank = mid + half / 2;
    for (let t = 0; t < of; t++) {
      const lead = outer! - ((outer! - inner!) * (t + 1)) / of;
      expect(hazards(f)).toHaveLength(2);
      expect(hurts(f, on(f, bank, lead + NEAR))).toBe(true);
      expect(hurts(f, on(f, bank, lead - NEAR))).toBe(false);
      expect(hurts(f, on(f, bank, Math.min(outer!, lead + depth!) + NEAR))).toBe(false);
      expect(hurts(f, on(f, gateMid, lead + NEAR))).toBe(false);
      tick(f);
    }
    expect(own(f)).toMatchObject({ step: 'recovery', card: 'F6' });
    expect(hazards(f)).toHaveLength(0);
    expect(f.state.boss!.open).toBe(true);
    expect(lasts(f)).toBe(f.ctx.ticks(open!));
    // "no rim adjustment in the reduced ring" (l.444).
    expect(ringOf(f).r).toBe(rim);
  });

  it('hurts the rider in a bank once, as a Heavy hit of a lord, and not the rider in the gate', () => {
    for (const [turn, hit] of [[radians(gap!), 1], [-radians(gap!) / 2, 0]] as const) {
      const f = sovereign(true);
      enter(f);
      toF6(f);
      const stand = on(f, EAST + turn, (outer! + inner!) / 2);
      struckBy(f, 'F6', () => stand);
      const hits = events(f, 'riderHit').filter((e) => e.attack === 'Avalanche Gate');
      expect(hits).toHaveLength(hit);
      if (hit) expect(hits[0]).toMatchObject({ class: 'Heavy', from: lordBody(f).id });
    }
  });
});

describe('F7 Crown of Rime', () => {
  const [refuge, wedge, split, toRim] = take(F7, 'When', 'Leave a center refuge radius NUM L and a continuous NUM-degree clear wedge on the nearest legal bearing\\. Mark two bands outside the refuge, split at radius NUM L and extending to the NUM L rim');
  const [tellS] = take(F7, 'Tell', '^Two inward Shockwave bands, outer then inner, NUM s\\.');
  const [strikeS, outerOn, outerOff, innerOn, innerOff] = take(F7, 'Strike', '^NUM s, Crushing once\\. At NUM s both elbows snap; outer diamonds dive and the outer band goes live through NUM s\\. .* At NUM s shoulders dip and the staff heel sets; inner diamonds hit and the inner band stays live through NUM s');
  const [plain, open] = take(F7, 'Recovery', '^NUM s plain, NUM s open');
  /** The rider opposite the lord, in the outer band. */
  const south = (f: LordFixture): Vec => on(f, SOUTH, (split! + rim!) / 2);
  const toF7 = (f: LordFixture): void => {
    toThird(f, south);
    toTell(f, 'F7', () => rideTo(f, south(f)));
  };

  it('from its warning to its strike: two bands round a refuge with one clear wedge on the lord\'s bearing; the outer band hurts, then the inner; the wedge and the refuge never fill; open as his signature', () => {
    const f = sovereign();
    const body = enter(f);
    toF7(f);
    expect(own(f)).toMatchObject({ phase: 3, slot: 3, fallback: false });
    expect(toRim).toBe(rim);
    expect(plain!).toBeLessThan(open!);
    const ring = ringOf(f);
    const home = Math.atan2(body.pos.y - ring.y, body.pos.x - ring.x);
    expect(home).toBeCloseTo(NORTH);
    const half = radians(wedge!) / 2;
    const marks = hazards(f);
    expect(marks.map((h) => h.own['part'])).toEqual(['outer', 'inner']);
    for (const h of marks) {
      expect(h).toMatchObject({ phase: 'tell', class: 'Crushing', attack: 'Crown of Rime', once: true });
      expect(h.raw).toBeCloseTo(rawOf(f, 'Crushing'));
    }
    const outer = part(f, 'outer')!.shape;
    const inner = part(f, 'inner')!.shape;
    const clear: Vec[] = [];
    // The refuge, whole; the wedge, from the refuge to the wall, across its whole angle.
    for (let i = 0; i < 16; i++) clear.push(on(f, (Math.PI * i) / 8, refuge! - NEAR));
    for (const r of [refuge!, split!, rim! - NEAR]) for (const a of [-half + BESIDE, 0, half - BESIDE]) clear.push(on(f, home + a, r));
    for (const p of clear) expect(marked(f, p)).toBe(false);
    // The two bands: everywhere else, split at the plan's radius, out to the wall.
    for (const a of [home + half + BESIDE, home - half - BESIDE, home + Math.PI]) {
      expect(inside(inner, on(f, a, refuge! + NEAR))).toBe(true);
      expect(inside(inner, on(f, a, split! - NEAR))).toBe(true);
      expect(inside(inner, on(f, a, split! + NEAR))).toBe(false);
      expect(inside(outer, on(f, a, split! - NEAR))).toBe(false);
      expect(inside(outer, on(f, a, split! + NEAR))).toBe(true);
      expect(inside(outer, on(f, a, rim! - NEAR))).toBe(true);
    }
    expect(lasts(f)).toBe(tellTicks(f, tellS!));

    const of = f.ctx.ticks(strikeS!);
    const inOuter = on(f, SOUTH, (split! + rim!) / 2);
    const inInner = on(f, SOUTH, (refuge! + split!) / 2);
    for (let t = 0; t < of; t++) {
      expect(hurts(f, inOuter)).toBe(t >= f.ctx.ticks(outerOn!) && t < f.ctx.ticks(outerOff!));
      expect(hurts(f, inInner)).toBe(t >= f.ctx.ticks(innerOn!) && t < f.ctx.ticks(innerOff!));
      for (const p of clear) expect(hurts(f, p)).toBe(false);
      tick(f);
    }
    expect(f.ctx.ticks(innerOff!)).toBe(of);
    expect(own(f)).toMatchObject({ step: 'recovery', card: 'F7' });
    expect(hazards(f)).toHaveLength(0);
    expect(f.state.boss!.open).toBe(true);
    expect(lasts(f)).toBe(f.ctx.ticks(open!));
  });

  it('hurts the rider once, as a Crushing hit of a lord, though he stands in the outer band and then in the inner', () => {
    const f = sovereign(true);
    enter(f);
    toF7(f);
    let strikeFrom = -1;
    struckBy(f, 'F7', () => {
      if (own(f).step !== 'strike') return south(f);
      if (strikeFrom < 0) strikeFrom = own(f).from;
      // After the outer band has collapsed he rides into the inner one.
      return f.state.clock.tick - strikeFrom < f.ctx.ticks(outerOff!) ? south(f) : on(f, SOUTH, (refuge! + split!) / 2);
    });
    const hits = events(f, 'riderHit').filter((e) => e.attack === 'Crown of Rime');
    expect(hits).toHaveLength(1);
    expect(hits[0]).toMatchObject({ class: 'Crushing', from: lordBody(f).id });
  });

  it('the rider who rides the wedge inward to the refuge is not hurt', () => {
    const f = sovereign(true);
    const body = enter(f);
    toThird(f, (x) => on(x, NORTH + QUARTER / 2, rim! - 1));
    const ring = ringOf(f);
    const home = Math.atan2(body.pos.y - ring.y, body.pos.x - ring.x);
    const before = (): number => events(f, 'riderHit').filter((e) => e.attack === 'Crown of Rime').length;
    struckBy(f, 'F7', () => (own(f).card === 'F7' ? on(f, home, refuge! / 2) : { ...ring }));
    expect(before()).toBe(0);
  });
});
