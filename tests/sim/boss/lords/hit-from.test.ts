// R113, THE LORDS' PART (kit/REQUESTS.md, R113; the lead's mail of Dec 4, 2026, 4:28 PM MT: "a lord's hit by
// an enemy's blast says from; a test that holds it; no stored ride may move"). The contract's words
// (src/sim/contract/events.ts, `enemyHit`; README, "The place a foe's blow came from"): "`from?: Vec` on the
// event `enemyHit`: on a hit that says `source: 'enemy'` alone, the middle of the blast or of the body that
// dealt it on the tick of the hit ... a place of the event's own, never the request's object. Absent when the
// hit has no place of its own, and on every hit whose source is not an enemy, whatever its request holds ...
// Who fills it: whoever lands the hit (`enemies.damage`, `boss.damage`: copied from the request)".
//
// A lord's fight is the lords' own (lords/frame.ts, emitHit: the one line of the lords that says `enemyHit`);
// the boss's frame holds its own in tests/sim/boss/hit-from.test.ts and reads no lord. Asked here through the
// module's own door (boss.damage), as hit-flags.test.ts asks the request's marks, for the lord of each land
// and on each way his frame says a hit: one that leaves him above the gate, one the gate cuts short, one in
// an opening, the one that kills him. The places are the test's own, read off the body.
//
// And the whole way, in the REAL loop (union-ride.ts: createSim with buildModules(), no stand-in): a Siege
// Sapper put against the lord of each land and killed through the enemies' own door; its Dead Fuse
// (ENEMIES-behaviours.md l.305, "Heavy to enemies only") strikes the lord by the enemies' request
// (src/sim/enemies/sapper.ts, blastBodies: the request names the blast's middle) and the event the lords'
// frame says for it names that middle. A made case, as tests/sim/enemies/sapper-boss-ride.test.ts makes it for
// the boss's other fights: a lord's fight brings no Sapper of its own. No number of the game is typed.
import { describe, expect, it, vi } from 'vitest';
import type { Enemy, EnemyHit, EnemyHitResult, SimEvent, Vec } from '../../../../src/sim/contract/index';
import { bodyId } from '../../../../src/sim/enemies/index';
import { hasLord } from '../../../../src/sim/boss/lords/index';
import { TEST_WEAPON, enter, events, kit, lordBody, lordFixture, own, rideRound, toPhase, until } from './helpers';
import type { LordFixture } from './helpers';
import { lordRide } from './union-ride';

/**
 * The limit of one test of this file on the machine's own clock, named (the lead's rule of Dec 4, 2026, 1:22 AM
 * MT: a test's limit is a named number of its own). The tests play the lords' fixture through whole phases.
 * Of the test alone: no rule of the game reads it.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

type HitEvent = Extract<SimEvent, { type: 'enemyHit' }>;

/** The lands that have a lord, as the registry answers: asked, not typed. */
const LANDS: number[] = [];
for (let land = 1; hasLord(land); land++) LANDS.push(land);

/** Into how many hits a lord's health is cut where none may reach a gate: the test's own, no number of the game. */
const HITS_OF_A_BODY = 64;

/** A place beside a body that is neither the body's nor the rider's: a blast's middle, the test's own. */
function beside(body: Enemy): Vec {
  return { x: body.pos.x + body.radius + body.hurtRadius, y: body.pos.y - body.radius - body.hurtRadius };
}

/** One hit on the lord through the module's door, and what his frame said for it (one event, or none). */
function strike(f: LordFixture, hit: Omit<EnemyHit, 'enemyId'>): { out: EnemyHitResult; said: HitEvent[] } {
  const body = lordBody(f);
  const before = events(f, 'enemyHit').length;
  const out = f.modules.boss.damage(f.state, f.ctx, body, { enemyId: body.id, ...hit });
  return { out, said: events(f, 'enemyHit').slice(before) };
}

/** The fight run to a tick on which a hit lands: a card's tell, no shield of a card's own up. */
function hittable(f: LordFixture): void {
  until(f, () => own(f).step === 'tell' && !own(f).shielded, 'a tell with no shield');
}

/** A foe's blow from a place. */
const foes = (amount: number, from: Vec): Omit<EnemyHit, 'enemyId'> => ({ amount, weapon: null, crit: false, source: 'enemy', from });

/** The event of a foe's blow holds the place, as a place of its own. */
function holdsPlace(f: LordFixture, said: HitEvent[], asked: Vec, was: Vec, what: string): void {
  expect(said, what).toHaveLength(1);
  const e = said[0]!;
  expect(e.source, what).toBe('enemy');
  expect(e.from, what).toEqual(was);
  // A place of the event's own: neither the request's object nor the event's `pos` nor the body's.
  expect(e.from, what).not.toBe(asked);
  expect(e.from, what).not.toBe(e.pos);
  expect(e.from, what).not.toBe(lordBody(f).pos);
}

describe("R113, the lords' frame: `enemyHit.from` is the place a foe's blow came from, a place of the event's own; absent on a hit with no place and on the knight's", () => {
  it('the registry holds a lord for every land of the data', () => {
    expect(LANDS).toHaveLength(lordFixture().data.tables.levels.length);
  });

  for (const land of LANDS) {
    it(`land ${land}: a foe's blast on the lord says where it came from; a foe's hit with no place and the knight's hit say none`, () => {
      const f = lordFixture({ land });
      const body = enter(f);
      hittable(f);
      const amount = body.maxHp / HITS_OF_A_BODY;
      const blast = beside(body);
      const was = { x: blast.x, y: blast.y };
      const a = strike(f, foes(amount, blast));
      expect(a.out.dealt).toBeGreaterThan(0);
      expect(a.out.killed).toBe(false);
      holdsPlace(f, a.said, blast, was, 'a foe\'s blast');
      // The way the scene turns the spark by (README: "atan2 of `pos` less `from`") is from the blast to him.
      const e = a.said[0]!;
      expect([e.pos.x - e.from!.x, e.pos.y - e.from!.y]).toEqual([body.pos.x - was.x, body.pos.y - was.y]);
      // The request moved after the hit moves nothing of what was said.
      blast.x += body.radius;
      expect(e.from).toEqual(was);
      // A foe's blow with no place of its own.
      const b = strike(f, { amount, weapon: null, crit: false, source: 'enemy' });
      expect(b.said).toHaveLength(1);
      expect(b.said[0]!.source).toBe('enemy');
      expect('from' in b.said[0]!).toBe(false);
      // The knight's hit, whatever its request holds (the weapons fill `from` for the guard and the push).
      const c = strike(f, { amount, weapon: TEST_WEAPON, crit: false, from: { ...f.state.rider.pos } });
      expect(c.said).toHaveLength(1);
      expect('source' in c.said[0]!).toBe(false);
      expect('from' in c.said[0]!).toBe(false);
    });
  }

  it('a foe\'s blast the gate cuts short says its place; one in the break that follows says nothing', () => {
    const f = lordFixture();
    const body = enter(f);
    hittable(f);
    const blast = beside(body);
    const was = { ...blast };
    const a = strike(f, foes(body.maxHp + body.maxHp, blast));
    expect(a.out.killed).toBe(false);
    expect(own(f).step).toBe('break');
    holdsPlace(f, a.said, blast, was, 'the hit at the gate');
    const b = strike(f, foes(body.maxHp, beside(body)));
    expect(b.out).toEqual({ dealt: 0, killed: false });
    expect(b.said).toHaveLength(0);
  });

  it('a foe\'s blast in an opening says its place beside the opening\'s bonus', () => {
    const f = lordFixture();
    const body = enter(f);
    until(f, () => { rideRound(f, lordBody(f).hurtRadius + 1, Math.PI / 2); return f.state.boss!.open; }, 'an opening');
    const amount = body.maxHp / HITS_OF_A_BODY;
    const blast = beside(body);
    const was = { ...blast };
    const a = strike(f, foes(amount, blast));
    expect(a.out.dealt).toBeGreaterThan(amount);
    holdsPlace(f, a.said, blast, was, 'the hit in an opening');
    expect(a.said[0]!.amount).toBe(a.out.dealt);
  });

  it('the foe\'s blast that kills him says its place', () => {
    const f = lordFixture();
    const body = enter(f);
    toPhase(f, kit(f).phases);
    hittable(f);
    const blast = beside(body);
    const was = { ...blast };
    const a = strike(f, foes(body.maxHp + body.maxHp, blast));
    expect(a.out.killed).toBe(true);
    holdsPlace(f, a.said, blast, was, 'the killing hit');
  });
});

/** The Sapper's body by its names in the catalogue (the land's code and the shown name): names, no number. */
const SAPPER_LAND = 'LA1';
const SAPPER = 'Siege Sapper';

describe("R113 in the real loop: a Sapper's Dead Fuse against a lord's body says the blast's middle", () => {
  for (const land of LANDS) {
    it(`land ${land}: an elite Sapper killed against the lord pops at once; the lord's hit of no weapon says the place it popped at`, () => {
      const r = lordRide(land, 1);
      const { state, ctx } = r;
      // A tick on which a hit lands on him: a card's tell, a target, no shield of a card's own up.
      r.until(() => r.own().step === 'tell' && !r.own().shielded && r.body().targetable, 'a tell with no shield');
      const body = r.body();
      // The Sapper at his rim, on the line from his middle to the knight: the made case.
      const dx = state.rider.pos.x - body.pos.x;
      const dy = state.rider.pos.y - body.pos.y;
      const d = Math.hypot(dx, dy);
      expect(d).toBeGreaterThan(0);
      const at: Vec = { x: body.pos.x + (dx / d) * body.radius, y: body.pos.y + (dy / d) * body.radius };
      const sapper = ctx.modules.enemies.spawn(state, ctx, { body: bodyId(r.sim.data, SAPPER_LAND, SAPPER), form: 'elite', pos: at, hpMult: 1, hp: null, slot: -1 });
      sapper.pos = { ...at };
      sapper.prev = { ...at };
      const lordAt = { ...body.pos };
      const hp = body.hp;
      const said = r.events.length;
      // Killed through the enemies' own door by a weapon of the knight's: the Dead Fuse is the enemies' from there.
      ctx.modules.enemies.damage(state, ctx, { enemyId: sapper.id, amount: sapper.hp, weapon: r.slot.item, crit: false });
      expect(body.hp, 'the Dead Fuse reaches the lord').toBeLessThan(hp);
      r.step();
      const hits = r.events.slice(said).filter((e): e is HitEvent => e.type === 'enemyHit' && e.id === body.id);
      expect(hits).toHaveLength(1);
      const e = hits[0]!;
      expect([e.weapon, e.source]).toEqual([null, 'enemy']);
      expect(e.amount).toBeCloseTo(hp - body.hp);
      // The place the blow came from: where the Sapper popped, a place of the event's own.
      expect(e.from).toEqual(at);
      expect(e.from).not.toBe(sapper.pos);
      expect(e.pos).toEqual(lordAt);
      // The spark's way (the contract's README: "atan2 of `pos` less `from`"): from the knight's side into the lord.
      expect(Math.hypot(e.pos.x - e.from!.x, e.pos.y - e.from!.y)).toBeCloseTo(body.radius);
      expect((e.pos.x - e.from!.x) * dx + (e.pos.y - e.from!.y) * dy).toBeLessThan(0);
      // The Sapper's own hit, the knight's, says no place of a foe's blow.
      const own_ = r.events.slice(said).filter((x): x is HitEvent => x.type === 'enemyHit' && x.id === sapper.id);
      expect(own_.every((x) => !('from' in x) && !('source' in x))).toBe(true);
    });
  }
});
