// O158, A RIDE TAKEN UP FROM THE STORE LAYS ITS FIELD ANEW: the lords' clause (the lead's order ct127 of
// Dec 12, 2026, 5:46 PM MT; work/INTEGRATION.md, "O158, the row for the mapper", clauses 3 and 5;
// game-plan/GAME-PLAN-exact-rules.md l.125, H4: "On resuming live play, replay its full warning and start the
// same boss at full health and the opening phase, not its recorded tell or old helper positions. Do not run
// field clearing or pay warning loot a second time. ... A cleared boss does not restart").
//
// THE DOOR: `resumed?(state, ctx)` of the boss module (src/sim/contract/modules.ts, Resumable), called by the
// loop's `resumeRide` once for a take-up from the store. In the registry the boss module is `lords`
// (src/sim/boss/lords/index.ts); a lord's fight is played by the lords' frame alone, so in a lord's fight the
// frame makes the fight anew (the row's clause 3, read so by the lords' builder) and lets his helpers, his
// marks and his card go with it (clause 5).
//
// THE MEASURE of "anew" is a fight of the same lord warned afresh with the knight on the same place: what the
// taken-up fight reads is laid beside what the fresh one reads, and the two are ridden on side by side. No
// number of the game is typed: a count of ticks or a place here is the test's own and is named so.
import { describe, expect, it, vi } from 'vitest';
import { boss } from '../../../../src/sim/boss/index';
import { shapeBox } from '../../../../src/sim/contract/index';
import { lordOf, lordOwn } from '../../../../src/sim/boss/lords/index';
import { SOVEREIGN_LAND } from '../../../../src/sim/boss/lords/sovereign';
import { callHelpers, holdMend, lay, neutralMark, standProp } from '../../../../src/sim/boss/lords/frame';
import type { CardCtx } from '../../../../src/sim/boss/lords/frame';
import { enter, events, hazards, kit, lordBody, lordFixture, neutrals, regular, rideTo, tick, toGate, toPhase, until, warn } from './helpers';
import type { LordFixture } from './helpers';

/**
 * The time limit of every test of this file, in the machine's milliseconds: a named number of its own (the
 * lead's rule of Dec 4, 2026, 1:22 AM MT: at least 240,000 for a test that rides the real loop). A limit of the
 * clock only: no rule of the game reads it.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

/** A strike of the test's own: it begins some ticks on and lasts some ticks. Counts of the test, no numbers of the game. */
const TELL_TICKS = 5;
const STRIKE_TICKS = 3;
/** The words of the contract the clauses read (types.ts: BossStage, Clock.held; frame.ts: LordStep). */
const WARNING = 'warning';
const FIGHT = 'fight';
const DEAD = 'dead';
const DYING = 'dying';
const TELL = 'tell';
/** The contract's word of a body taken off with nothing said (types.ts, RemoveHow). */
const SILENT = 'silent';

/** The first land the rosters name whose lord has helpers. */
function landWithHelpers(): number {
  const probe = lordFixture();
  const land = probe.data.tables.rosters.map((l) => l.number).find((n) => lordOf(probe.ctx, n).helpers !== null);
  if (land === undefined) throw new Error("no land's lord has helpers");
  return land;
}

function ctxOf(f: LordFixture): CardCtx {
  const fight = f.state.boss!;
  return { state: f.state, ctx: f.ctx, fight, own: lordOwn(fight), body: lordBody(f), kit: kit(f), lord: lordOf(f.ctx, f.land) };
}

/** The take-up: the door of the boss module, as the loop's `resumeRide` calls it. */
function takeUp(f: LordFixture): void {
  if (f.modules.boss.resumed === undefined) throw new Error('the boss module of the lords holds no door `resumed`');
  f.modules.boss.resumed(f.state, f.ctx);
}

/** A fight of the same lord warned afresh, the knight on the place the other fight's knight stands on. */
function fresh(f: LordFixture): LordFixture {
  const g = lordFixture({ land: f.land });
  g.state.rider.pos = { ...f.state.rider.pos };
  g.state.rider.prev = { ...f.state.rider.pos };
  warn(g);
  return g;
}

/**
 * What a fight reads, every tick of it counted from the tick of the reading, every place from the ring's
 * middle, and a list by its length (an id is the state's own count and differs between two states).
 */
function reads(f: LordFixture): Record<string, unknown> {
  const fight = f.state.boss!;
  const o = lordOwn(fight);
  const b = lordBody(f);
  const now = f.state.clock.tick;
  const ring = fight.ring!;
  return {
    stage: fight.stage, held: f.state.clock.held, locked: ring.locked, ringAt: [ring.x - f.state.rider.pos.x, ring.y - f.state.rider.pos.y], ringR: ring.r,
    warningIn: fight.warningUntil - now, open: fight.open, regenHeld: fight.regenHeld,
    phase: o.phase, step: o.step, from: o.from - now, until: o.until - now, entered: o.enteredAt - now,
    slot: o.slot, loop: o.loop, card: o.card, fallback: o.fallback, plainTells: o.plainTells, strikeTicks: o.strikeTicks,
    aim: o.aim, face: o.face, landedAt: o.landedAt, shielded: o.shielded, killer: o.killer, window: o.window, reserved: o.reserved,
    mem: o.mem, cast: o.cast === undefined, keep: o.keep, way: o.way,
    hazards: o.hazards.length, heldMarks: o.held.length, marks: o.marks.length, props: o.props.length, helpers: o.helpers.length,
    propsCleared: o.propsCleared, propsClearedOnWay: o.propsClearedOnWay, marchTick: o.marchTick < 0 ? o.marchTick : o.marchTick - now, marched: o.marched,
    hp: b.hp, maxHp: b.maxHp, targetable: b.targetable, gone: b.gone,
    at: [b.pos.x - ring.x, b.pos.y - ring.y], prev: [b.prev.x - ring.x, b.prev.y - ring.y], vel: [b.vel.x, b.vel.y],
    breakFrom: [o.breakFrom.x - ring.x, o.breakFrom.y - ring.y],
    act: b.act === undefined ? undefined : b.act.state,
  };
}

/**
 * A lord's fight ridden deep: past his first gate into phase II, the knight ridden aslant of the gate line
 * before his tell, so that the ring's middle is not where the knight stands and his aim is off the line he
 * came in by; and there, by hand, a danger mark of a card
 * of his, a neutral mark, a prop that blocks and helpers stand, and the card holds the knight's mending: each
 * laid by the frame's own word for it, as a card of his lays it.
 */
function deep(): { f: LordFixture; c: CardCtx; helpers: number[] } {
  const f = lordFixture({ land: landWithHelpers() });
  enter(f);
  toGate(f);
  const c = ctxOf(f);
  const ring = c.fight.ring!;
  // A place of the test's own: half the ring's reach out along each axis.
  rideTo(f, { x: ring.x + ring.r / 2, y: ring.y + ring.r / 2 });
  until(f, () => c.own.step === TELL, 'the first tell of phase II');
  const now = f.state.clock.tick;
  const cards = Object.values(c.lord.cards);
  const hurting = cards.find((card) => card.cls !== null)!;
  // Places and shapes of the test's own: half way out from the ring's middle, on either side of it.
  const right = { x: ring.x + ring.r / 2, y: ring.y };
  const left = { x: ring.x - ring.r / 2, y: ring.y };
  lay(c, hurting, { kind: 'circle', x: right.x, y: right.y, r: c.body.radius }, now + TELL_TICKS, STRIKE_TICKS);
  neutralMark(c, hurting, left, c.body.radius, now + TELL_TICKS, STRIKE_TICKS);
  standProp(c, { card: hurting.code, kind: 'a prop of the test', shape: shapeBox(left.x, left.y, left.x, left.y + c.body.radius, c.body.radius), from: now, until: now + TELL_TICKS + STRIKE_TICKS, solid: true });
  const before = new Set(f.state.enemies.map((e) => e.id));
  callHelpers(c, [right, left]);
  holdMend(c, true);
  const helpers = f.state.enemies.filter((e) => !before.has(e.id)).map((e) => e.id);
  return { f, c, helpers };
}

describe('O158, the lords: a fight in progress taken up from the store is made anew (H4: "replay its full warning and start the same boss at full health and the opening phase, not its recorded tell or old helper positions")', () => {
  it('a fight saved deep in phase II, a tell under way, reads after the take-up as the same lord warned afresh reads: the warning whole, the ring unlocked on the knight, the lord at the gate at full health in phase I, no card, no slot spent, the same body by its id', () => {
    const { f, c } = deep();
    const id = c.body.id;
    // The ground made: the save is deep in the fight, below full health, in phase II, with a card under way.
    expect(f.state.boss!.stage).toBe(FIGHT);
    expect(c.body.hp).toBeLessThan(c.body.maxHp);
    expect(c.own.phase).toBeGreaterThan(1);
    expect(c.own.card).not.toBe('');
    expect(f.state.boss!.regenHeld).toBe(true);
    expect(c.own.owed.length).toBeGreaterThan(0);
    const ring = f.state.boss!.ring!;
    expect(Math.abs(f.state.rider.pos.x - ring.x)).toBeGreaterThan(0);
    expect(Math.abs(f.state.rider.pos.y - ring.y)).toBeGreaterThan(0);
    expect(c.own.aim).not.toBe(lordOwn(fresh(f).state.boss!).aim);
    const owed = structuredClone(c.own.owed);
    takeUp(f);
    expect(f.state.boss!.enemyId).toBe(id);
    const g = fresh(f);
    expect(reads(f)).toEqual(reads(g));
    expect(f.state.boss!.openUntil).toBe(g.state.boss!.openUntil);
    // What the old fight earned for the seam stays owed.
    expect(lordOwn(f.state.boss!).owed).toEqual(owed);
    // And the fight and its bag hold the keys a fresh fight holds, no key more and none less.
    expect(Object.keys(f.state.boss!).sort()).toEqual(Object.keys(g.state.boss!).sort());
    expect(Object.keys(lordOwn(f.state.boss!)).sort()).toEqual(Object.keys(lordOwn(g.state.boss!)).sort());
    expect(f.state.boss!.stage).toBe(WARNING);
    expect(f.state.clock.held).toBe(WARNING);
  });

  it('his helpers, his marks and his card go with the fight (the row, clause 5): after the take-up no helper stands on the field and none in his list, no mark of his stands, danger or neutral, no prop of his blocks, and none of it is said as an end of the old fight: no helper says a removal and no departure is written for one', () => {
    const { f, c, helpers } = deep();
    // The ground made: helpers, a danger mark, a neutral mark and a prop with its barrier stand at the save.
    expect(helpers.length).toBeGreaterThan(0);
    expect(c.own.helpers.map((h) => h.id)).toEqual(helpers);
    expect(hazards(f).length).toBeGreaterThan(0);
    expect(neutrals(f).length).toBeGreaterThan(0);
    const barriers = (): number => (f.state.field.barriers ?? []).filter((b) => b.owner === 'boss' && b.ownerId === c.body.id).length;
    expect(barriers()).toBeGreaterThan(0);
    const said = events(f, 'enemyBeat').length;
    const left = f.state.departed.length;
    const removed = f.calls.removed.length;
    takeUp(f);
    expect(f.calls.removed.slice(removed).map((r) => r.id).sort()).toEqual([...helpers].sort());
    for (const r of f.calls.removed.slice(removed)) expect(r.how).toBe(SILENT);
    expect(f.state.enemies.filter((e) => helpers.includes(e.id) && !e.gone)).toEqual([]);
    expect(f.state.enemies.filter((e) => e.form === 'helper' && !e.gone)).toEqual([]);
    const own = lordOwn(f.state.boss!);
    expect(own.helpers).toEqual([]);
    expect(own.window).toBe(false);
    expect(hazards(f)).toEqual([]);
    expect(neutrals(f)).toEqual([]);
    expect(f.state.hazards.filter((h) => h.owner === 'boss' && h.phase !== 'spent')).toEqual([]);
    expect(own.props).toEqual([]);
    expect(barriers()).toBe(0);
    expect(events(f, 'enemyBeat').length).toBe(said);
    expect(f.state.departed.length).toBe(left);
  });

  it('the fight taken up rides on as the fresh one rides: the ring locks as many ticks on, and from the lock to his first tell the two read alike on every tick, the first tell with them', () => {
    const { f } = deep();
    takeUp(f);
    const g = fresh(f);
    const locks = (x: LordFixture): number => until(x, () => x.state.boss!.stage === FIGHT, 'the ring locks');
    expect(locks(f)).toBe(locks(g));
    // The ground made: the warning took ticks.
    expect(f.state.clock.tick - lordOwn(f.state.boss!).enteredAt).toBeGreaterThan(1);
    let rode = 0;
    for (;;) {
      expect(reads(f)).toEqual(reads(g));
      if (lordOwn(g.state.boss!).step === TELL) break;
      tick(f);
      tick(g);
      rode += 1;
      // A limit of the test's own: the first tell comes within the length of a warning after the lock.
      expect(rode).toBeLessThan(f.ctx.ticks(kit(f).warningS));
    }
    expect(lordOwn(f.state.boss!).step).toBe(TELL);
  });

  it('the field is not cleared a second time (H4: "Do not run field clearing ... a second time"): a body of the waves that stands on the field after the take-up stands there still when the ring locks, and no clearing is said', () => {
    const { f } = deep();
    // The ground made: the first warning cleared the field once.
    expect(events(f, 'fieldCleared')).toHaveLength(1);
    const at = [f.state.boss!.clearAt, lordOwn(f.state.boss!).clearAt];
    expect(at[0]).toBeLessThan(f.state.clock.tick);
    takeUp(f);
    // The tick of the clearing stays where it was told, behind the take-up, on the fight and in its bag.
    expect([f.state.boss!.clearAt, lordOwn(f.state.boss!).clearAt]).toEqual(at);
    expect(lordOwn(f.state.boss!).cleared).toBe(true);
    const ring = f.state.boss!.ring!;
    // A place of the test's own: half way out from the ring's middle.
    const body = regular(f, { x: ring.x, y: ring.y + ring.r / 2 });
    const removed = f.calls.removed.length;
    until(f, () => f.state.boss!.stage === FIGHT, 'the ring locks');
    expect(body.gone).toBe(false);
    expect(f.calls.removed.slice(removed).map((r) => r.id)).not.toContain(body.id);
    expect(events(f, 'fieldCleared')).toHaveLength(1);
  });

  it('a fight saved in its warning before the field was cleared clears it once, at the same tick of the warning replayed as a fresh warning clears it', () => {
    const f = lordFixture({ land: landWithHelpers() });
    warn(f);
    tick(f);
    // The ground made: the save is in the warning, a tick in, the field not yet cleared.
    expect(f.state.boss!.stage).toBe(WARNING);
    expect(lordOwn(f.state.boss!).cleared).toBe(false);
    takeUp(f);
    const g = fresh(f);
    expect(reads(f)).toEqual(reads(g));
    // The tick of the clearing is told anew, as far on as a fresh warning tells it, on the fight and in its bag.
    expect(f.state.boss!.clearAt! - f.state.clock.tick).toBe(g.state.boss!.clearAt! - g.state.clock.tick);
    expect(lordOwn(f.state.boss!).clearAt).toBe(f.state.boss!.clearAt);
    const cleared = (x: LordFixture): number => until(x, () => events(x, 'fieldCleared').length > 0, 'the field is cleared');
    expect(cleared(f)).toBe(cleared(g));
    until(f, () => f.state.boss!.stage === FIGHT, 'the ring locks');
    expect(events(f, 'fieldCleared')).toHaveLength(1);
  });

  it('the take-up says the warning again and his entrance (the warning is replayed whole: the fight\'s `bossWarning` and his moment `lordEnters`, once each), and asks no checkpoint', () => {
    const { f, c } = deep();
    const warned = events(f, 'bossWarning').length;
    const entered = events(f, 'bossBeat').filter((e) => e.moment === 'lordEnters').length;
    const saves = f.ctx.asks.length;
    takeUp(f);
    expect(events(f, 'bossWarning').length - warned).toBe(1);
    const first = events(f, 'bossWarning')[0]!;
    const again = events(f, 'bossWarning')[warned]!;
    expect([again.fight, again.card, again.role]).toEqual([first.fight, first.card, first.role]);
    expect(events(f, 'bossBeat').filter((e) => e.moment === 'lordEnters' && e.id === c.body.id).length - entered).toBe(1);
    expect(f.ctx.asks.length).toBe(saves);
  });

  it('a fight saved in an opening is shut: after the take-up the fight reads as a fresh one, no opening and none to come', () => {
    const f = lordFixture({ land: landWithHelpers() });
    enter(f);
    until(f, () => f.state.boss!.open, 'an opening of his');
    takeUp(f);
    const g = fresh(f);
    expect(reads(f)).toEqual(reads(g));
    expect(f.state.boss!.open).toBe(false);
    expect(f.state.boss!.openUntil).toBe(g.state.boss!.openUntil);
  });

  it('a wall a lord drew in is drawn anew at its full reach, and the shield and the hold on the knight\'s mending of his wait go with the fight (the Winter Sovereign past his Phase II entry, the knight outside the wall drawn in)', () => {
    const f = lordFixture({ land: SOVEREIGN_LAND });
    enter(f);
    const ring = f.state.boss!.ring!;
    const full = ring.r;
    toPhase(f, 2);
    // A place of the test's own: the knight two of his own body's reach inside the wall, so the wall drawn in stops at him.
    rideTo(f, { x: ring.x + ring.r - 2 * kit(f).riderBodyR, y: ring.y });
    until(f, () => lordOwn(f.state.boss!).shielded, 'his wait for the knight outside the wall drawn in');
    // The ground made: the wall has come in, he is shielded and the knight's health does not mend by time.
    expect(ring.r).toBeLessThan(full);
    expect(f.state.boss!.regenHeld).toBe(true);
    takeUp(f);
    const g = fresh(f);
    expect(reads(f)).toEqual(reads(g));
    expect(f.state.boss!.ring!.r).toBe(full);
    expect(Object.keys(f.state.boss!.ring!).sort()).toEqual(Object.keys(g.state.boss!.ring!).sort());
    expect(lordOwn(f.state.boss!).shielded).toBe(false);
    expect(f.state.boss!.regenHeld).toBeUndefined();
  });

  it('the Bleed and the Burn on him end with the old fight (ENEMIES-lords.md l.38, as at a gate; the contract\'s R111): the take-up calls weapons.endDots once, for his body; with no endDots on the weapons the take-up stands', () => {
    const { f, c } = deep();
    const heard: number[] = [];
    f.modules.weapons.endDots = (_state, _ctx, id) => {
      heard.push(id);
    };
    const saved = structuredClone(f.state);
    takeUp(f);
    expect(heard).toEqual([c.body.id]);
    const once = structuredClone(f.state);
    delete f.modules.weapons.endDots;
    for (const key of Object.keys(f.state)) delete (f.state as unknown as Record<string, unknown>)[key];
    Object.assign(f.state, structuredClone(saved));
    expect(() => takeUp(f)).not.toThrow();
    expect(f.state).toEqual(once);
  });

  it('a Freeze the weapons wrote on him before the take-up is not held in the fight made anew: with a stun on him that outlasts the warning, the fight rides from the lock to his second tell as the fresh one rides', () => {
    const { f, c } = deep();
    // A length of the test's own: the length the helpers of these tests ride a lord for at most.
    const long = f.ctx.ticks(f.data.number('lord_level_length_s'));
    c.body.stunUntil = f.state.clock.tick + long;
    takeUp(f);
    // The weapons' key is theirs and stands as they wrote it.
    expect(lordBody(f).stunUntil).toBe(c.body.stunUntil);
    const g = fresh(f);
    const locks = (x: LordFixture): number => until(x, () => x.state.boss!.stage === FIGHT, 'the ring locks');
    expect(locks(f)).toBe(locks(g));
    let tells = 0;
    let told = false;
    for (let rode = 0; ; rode += 1) {
      expect(reads(f)).toEqual(reads(g));
      const tell = lordOwn(g.state.boss!).step === TELL;
      if (tell && !told) tells += 1;
      told = tell;
      if (tells === 2) break;
      // The ground made: the stun still stands while the two are laid side by side.
      expect(lordBody(f).stunUntil).toBeGreaterThan(f.state.clock.tick);
      tick(f);
      tick(g);
      // A limit of the test's own: the second tell comes within the length the stun was laid for.
      expect(rode).toBeLessThan(long);
    }
  });

  it('the same save taken up twice gives the same state', () => {
    const { f } = deep();
    const saved = structuredClone(f.state);
    takeUp(f);
    const once = structuredClone(f.state);
    for (const key of Object.keys(f.state)) delete (f.state as unknown as Record<string, unknown>)[key];
    Object.assign(f.state, structuredClone(saved));
    takeUp(f);
    expect(f.state).toEqual(once);
  });
});

describe('O158, the lords: a fight that is over is left as it was saved (H4: "A cleared boss does not restart")', () => {
  /** His fight ridden to the blow that locks victory. */
  function won(): LordFixture {
    const f = lordFixture({ land: landWithHelpers() });
    enter(f);
    for (let gates = 0; lordOwn(f.state.boss!).step !== DYING; gates += 1) {
      toGate(f);
      until(f, () => lordOwn(f.state.boss!).step !== 'break', 'the break ends');
      // A limit of the test's own: a lord has fewer gates than this.
      if (gates > 8) throw new Error('victory never locked');
    }
    return f;
  }

  it('a lord whose victory is locked, saved in his death, is not made anew: the take-up writes nothing and says nothing, and his death ends on its own tick', () => {
    const f = won();
    const g = won();
    const saved = structuredClone(f.state);
    const said = f.ctx.events.length;
    takeUp(f);
    expect(f.state).toEqual(saved);
    expect(f.ctx.events.length).toBe(said);
    const ends = (x: LordFixture): number => until(x, () => x.state.boss!.stage === DEAD, 'his death ends');
    expect(ends(f)).toBe(ends(g));
  });

  it('a lord whose ring has broken is not made anew: the take-up writes nothing and says nothing', () => {
    const f = won();
    until(f, () => f.state.boss!.stage === DEAD, 'his death ends');
    const saved = structuredClone(f.state);
    const said = f.ctx.events.length;
    takeUp(f);
    expect(f.state).toEqual(saved);
    expect(f.ctx.events.length).toBe(said);
  });
});

describe('O158, the lords: outside a lord\'s fight the door is the built bosses\' own (src/sim/boss/lords/index.ts: "every other fight by the boss module of src/sim/boss/index.ts")', () => {
  it('with no fight standing the lords\' door calls the boss module\'s door once with the state and the context, and writes nothing itself; where the boss module holds no door the call is passed over', () => {
    const f = lordFixture();
    expect(f.state.boss).toBeNull();
    const saved = structuredClone(f.state);
    const was = boss.resumed;
    const door = vi.fn();
    try {
      boss.resumed = door;
      takeUp(f);
      expect(door).toHaveBeenCalledTimes(1);
      expect(door.mock.calls[0]![0]).toBe(f.state);
      expect(door.mock.calls[0]![1]).toBe(f.ctx);
      delete boss.resumed;
      expect(() => takeUp(f)).not.toThrow();
      expect(f.state).toEqual(saved);
    } finally {
      if (was === undefined) delete boss.resumed;
      else boss.resumed = was;
    }
  });

  it('in a lord\'s fight the boss module\'s door is not called', () => {
    const f = lordFixture({ land: landWithHelpers() });
    enter(f);
    const was = boss.resumed;
    const door = vi.fn();
    try {
      boss.resumed = door;
      takeUp(f);
      expect(door).not.toHaveBeenCalled();
    } finally {
      if (was === undefined) delete boss.resumed;
      else boss.resumed = was;
    }
  });
});
