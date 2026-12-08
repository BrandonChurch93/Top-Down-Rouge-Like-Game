// Contract 3 (Dec 3, 2026; work/CONTRACT-3-ASKS.md, rev 18 with rev 19's lines): what the cut laid on the
// state at rest and the hash's rule 9, the barriers with the solids, the box, a child's kill, the stubs'
// new calls, and the events' names. Additive: nothing here moves a run.
// No expected number is typed: each is read from the data or from the state.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import {
  ATTACK_BEATS, CONTRACT_3_EVENTS, ENEMY_BEATS, EVENT_TYPES, hashState, killKind, LAID_STATUSES, makeFixture, NO_TICK, PICKUP_KINDS, RIDER_PASSING,
  PROP_CLASSES, shapeBox, SHOWN_STATUSES, solidCircle, solidsOf, stubModules, WAY_OUT_OUTCOMES, WEAPON_BEATS,
} from '../../../src/sim/contract/index';
import type {
  AnyShape, Barrier, BarrierAsk, BossFight, CardsModule, Enemy, EnemyForm, EnemyHit, LaidShape, RiderModule, SimEvent, Solid, State, WayOut,
  WayOutOutcome, WeaponShape,
} from '../../../src/sim/contract/index';
import { readLimit } from '../integration/limits';

readLimit();

const SMALL = settingNumber('prop_small_radius_L');
const GAP = settingNumber('prop_min_gap_L');
/** A length of time of the plan, for a barrier's `until`: any setting in seconds serves. */
const A_WHILE_S = settingNumber('victory_settle_s');
/** A stub body's health, as revision 1's tests give one. */
const FULL = settingNumber('revive_health');

/** Every event is a name of EVENT_TYPES (contract 3B: contract 3's names stand in it too): tsc holds this line. */
const EVERY_EVENT_NAMED: [Exclude<SimEvent['type'], (typeof EVENT_TYPES)[number]>] extends [never] ? true : false = true;

/** The names contract 3 gave the state at rest, each with the part that holds it. */
const AT_REST: [keyof State, string][] = [
  ['run', 'extraTryUsed'], ['rider', 'reviveSafetyUntil'], ['build', 'own'], ['stats', 'rises'], ['stats', 'firstSteerTick'],
];

/** The state as it stood before contract 3: none of its fields there. */
function before3(state: State): State {
  const old = structuredClone(state) as unknown as Record<string, Record<string, unknown>>;
  for (const [part, name] of AT_REST) delete old[part]![name];
  delete (old as Record<string, unknown>).shapes;
  return old as unknown as State;
}

function unique(list: readonly string[]): boolean {
  return new Set(list).size === list.length;
}

describe('contract 3: the state at rest and the hash, rule 9', () => {
  it('a new state holds every required field of the cut at rest, and no optional one', () => {
    const { state } = makeFixture({});
    expect(state.run.extraTryUsed).toBe(false);
    expect(state.rider.reviveSafetyUntil).toBe(state.rider.safetyUntil);
    expect(state.build.own).toEqual({});
    expect(state.stats.rises).toBe(state.stats.kills);
    expect(state.stats.firstSteerTick).toBe(NO_TICK);
    expect(state.stats.firstSteerTick).toBe(state.stats.firstCardTick);
    expect(state.shapes).toEqual([]);
    expect(state.stats.lordKilled).toBeUndefined();
    expect(state.field.barriers).toBeUndefined();
    expect(state.field.bounds).toBeUndefined();
  });

  it('a state at rest hashes as the state did before the cut', () => {
    const { state } = makeFixture({});
    const old = before3(state);
    for (const [part, name] of AT_REST) expect(name in (old[part] as object)).toBe(false);
    expect('shapes' in old).toBe(false);
    expect(hashState(state)).toBe(hashState(old));
    const sim = makeFixture({ start: { purchases: { extraReroll: true, chestRedraw: true, revive: true } } }).state;
    expect(hashState(sim)).toBe(hashState(before3(sim)));
    expect(hashState(sim)).not.toBe(hashState(state));
  });

  it('each of them is hashed once it is written, each apart from the others, and not when it is back at rest', () => {
    const { state, ctx } = makeFixture({});
    const rest = hashState(state);
    const box: AnyShape = shapeBox(0, 0, GAP, GAP, SMALL);
    const shape: WeaponShape = { id: 1, slot: 0, weapon: state.meta.start.loadout.starter, form: 'base', from: state.clock.tick, until: state.clock.tick + ctx.ticks(A_WHILE_S), phase: 'live', shape: box };
    const writes: [string, () => void, () => void][] = [
      ['run.extraTryUsed', () => { state.run.extraTryUsed = true; }, () => { state.run.extraTryUsed = false; }],
      ['rider.reviveSafetyUntil', () => { state.rider.reviveSafetyUntil = ctx.ticks(A_WHILE_S); }, () => { state.rider.reviveSafetyUntil = 0; }],
      ['build.own', () => { state.build.own.kept = true; }, () => { delete state.build.own.kept; }],
      ['stats.rises', () => { state.stats.rises += 1; }, () => { state.stats.rises -= 1; }],
      ['stats.firstSteerTick', () => { state.stats.firstSteerTick = state.clock.tick; }, () => { state.stats.firstSteerTick = NO_TICK; }],
      ['shapes', () => { state.shapes = [shape]; }, () => { state.shapes = []; }],
      ['field.barriers', () => { state.field.barriers = [barrier(1, ctx.ticks(A_WHILE_S))]; }, () => { state.field.barriers = []; }],
      ['stats.lordKilled', () => { state.stats.lordKilled = { card: 'none', mount: null, opensLand: null }; }, () => { delete state.stats.lordKilled; }],
    ];
    const seen = new Set<string>([rest]);
    for (const [name, write, undo] of writes) {
      write();
      const written = hashState(state);
      expect(seen.has(written), name).toBe(false);
      seen.add(written);
      undo();
      expect(hashState(state), name).toBe(rest);
    }
    expect(seen.size).toBe(writes.length + 1);
  });

  it('the weapons\' shapes are hashed in id order, wherever they stand in the list (rule 3)', () => {
    const { state } = makeFixture({});
    const of = (id: number, far: number): WeaponShape => ({
      id, slot: 0, weapon: state.meta.start.loadout.starter, form: 'base', from: 0, until: 0, phase: 'tell', flight: true, shape: shapeBox(0, 0, far, 0, SMALL),
    });
    const one = of(1, GAP);
    const two = of(2, GAP + SMALL);
    state.shapes = [one, two];
    const inOrder = hashState(state);
    state.shapes = [two, one];
    expect(hashState(state)).toBe(inOrder);
    state.shapes = [one, { ...two, shape: shapeBox(0, 0, GAP, 0, SMALL) }];
    expect(hashState(state)).not.toBe(inOrder);
  });

  it('a fight\'s new fields are hashed with the fight', () => {
    const { state, ctx } = makeFixture({});
    const fight: BossFight = {
      fight: 0, last: false, card: 'none', enemyId: -1, stage: 'warning', warningUntil: ctx.ticks(A_WHILE_S),
      ring: { x: 0, y: 0, r: GAP, locked: false }, open: false, openUntil: 0, own: {},
    };
    state.boss = fight;
    const plain = hashState(state);
    const seen = new Set<string>([plain]);
    const writes: (() => void)[] = [
      () => { fight.phase = fight.fight + 1; fight.phases = fight.phase; },
      () => { fight.role = 'lord'; },
      () => { fight.enemyIds = [state.nextId.enemy]; },
      () => { fight.pose = 'tell'; },
      () => { fight.ringShown = { x: SMALL, y: 0 }; fight.ringShownOff = { x: SMALL, y: 0 }; },
      () => { fight.escapeLeft = ctx.ticks(A_WHILE_S); },
      () => { fight.figures = [{ id: 1, kind: 'none', body: 'none', x: 0, y: 0, facing: 1, since: 0, until: ctx.ticks(A_WHILE_S) }]; },
      () => { fight.ring!.gate = 0; fight.ring!.gates = [{ dir: 0, open: false }]; },
      () => { fight.ring!.next = { r: SMALL, from: ctx.ticks(A_WHILE_S) }; },
      () => { fight.stage = 'break'; },
      () => { fight.stage = 'dying'; },
    ];
    for (const write of writes) {
      write();
      seen.add(hashState(state));
    }
    expect(seen.size).toBe(writes.length + 1);
  });
});

function barrier(id: number, until: number): Barrier {
  return { id, class: 'barrier', shape: solidCircle(GAP, GAP, SMALL), until, owner: 'enemies' };
}

describe('contract 3: the barriers stand with the solids', () => {
  it('with no barrier solidsOf gives the field\'s own list; with one, the solids and then the barriers', () => {
    const { state } = makeFixture({});
    const solid: Solid = { id: 1, class: 'small', shape: solidCircle(0 - GAP, 0, SMALL) };
    state.field.solids = [solid];
    state.field.barriers = [];
    expect(solidsOf(state)).toBe(state.field.solids);
    const laid = [barrier(solid.id + 1, state.clock.tick), barrier(solid.id + 2, state.clock.tick)];
    state.field.barriers = laid;
    expect(solidsOf(state)).toEqual([solid, ...laid]);
    expect(state.field.solids).toEqual([solid]);
    delete state.field.solids;
    expect(solidsOf(state)).toBe(laid);
    expect(solidsOf(state).every((s) => s.class === 'barrier')).toBe(true);
  });

  it('the knight\'s mark in a barrier\'s `passing` is no enemy\'s id', () => {
    const f = makeFixture({});
    const first = f.modules.enemies.spawn(f.state, f.ctx, { body: 'none', form: 'child', pos: f.state.rider.pos, hpMult: FULL, hp: null, slot: -1 });
    expect(first.id).toBeGreaterThan(RIDER_PASSING);
    expect(first.form).toBe('child');
  });

  it('the stub field lays a barrier as asked, gives each an id of its own, lowers one and takes one off at its `until`', () => {
    const { state, ctx, modules } = makeFixture({});
    const until = state.clock.tick + ctx.ticks(A_WHILE_S);
    const ask: BarrierAsk = { shape: solidCircle(GAP, 0, SMALL), until, owner: 'boss', ownerId: state.nextId.enemy, passUntilClear: true, stopsShots: true };
    const first = modules.field.raise!(state, ctx, ask);
    const second = modules.field.raise!(state, ctx, { shape: ask.shape, until: until + 1, owner: 'director' });
    expect(second).not.toBe(first);
    expect(solidsOf(state)).toEqual([
      // T49: the field writes the tick of the raise (Barrier.from). THE READ, F2: laid to be passed until
      // clear it holds the list of who passes, empty here where nobody lies in it (as the real field).
      { id: first, class: 'barrier', shape: ask.shape, until, owner: 'boss', ownerId: ask.ownerId, passUntilClear: true, passing: [], stopsShots: true, from: state.clock.tick },
      { id: second, class: 'barrier', shape: ask.shape, until: until + 1, owner: 'director', from: state.clock.tick },
    ]);
    expect(solidsOf(state)[0]!.shape).not.toBe(ask.shape);
    expect(modules.field.lower!(state, ctx, first)).toBe(true);
    expect(modules.field.lower!(state, ctx, first)).toBe(false);
    expect(solidsOf(state).map((s) => s.id)).toEqual([second]);
    // An id is never used twice in a run, a lowered one's neither.
    const third = modules.field.raise!(state, ctx, ask);
    expect([first, second]).not.toContain(third);
    state.clock.tick = until - 1;
    modules.field.cleanUp(state, ctx);
    expect(solidsOf(state).map((s) => s.id)).toEqual([second, third]);
    state.clock.tick = until;
    modules.field.cleanUp(state, ctx);
    expect(solidsOf(state).map((s) => s.id)).toEqual([second]);
    state.clock.tick = until + 1;
    modules.field.cleanUp(state, ctx);
    expect(solidsOf(state)).toEqual([]);
  });
});

describe('contract 3: a prop a lord\'s ring cleared (addendum 009)', () => {
  /** A ring's outer edge, in L: any ring's radius of the plan serves the stub. */
  const EDGE = settingNumber('boss_arena_radius_L');
  /** The props of the test by where they stand to a ring at the origin: whole inside, across its edge, whole outside. */
  function props(): Solid[] {
    return [
      { id: 3, class: 'medium', shape: solidCircle(EDGE + SMALL - GAP, 0, SMALL) },
      { id: 1, class: 'small', shape: solidCircle(GAP, 0, SMALL) },
      { id: 2, class: 'long', shape: solidCircle(0, EDGE + SMALL + GAP, SMALL) },
      { id: 4, class: 'pillar', shape: solidCircle(0 - GAP, 0, SMALL) },
    ];
  }

  it('solidsOf leaves a cleared prop out and the list keeps it; with none cleared it gives the list itself', () => {
    const { state } = makeFixture({});
    state.field.solids = props();
    expect(solidsOf(state)).toBe(state.field.solids);
    const before = hashState(state);
    state.field.solids[1]!.clearedAt = state.clock.tick;
    expect(solidsOf(state).map((s) => s.id)).toEqual([3, 2, 4]);
    expect(state.field.solids.map((s) => s.id)).toEqual([3, 1, 2, 4]);
    expect(hashState(state)).not.toBe(before);
    state.field.barriers = [barrier(5, state.clock.tick)];
    expect(solidsOf(state).map((s) => s.id)).toEqual([3, 2, 4, 5]);
  });

  it('the stub field clears every prop with a part inside the circle, once, in id order, and nothing else', () => {
    const { state, ctx, modules } = makeFixture({});
    state.field.solids = props();
    state.field.barriers = [barrier(5, state.clock.tick)];
    for (const c of PROP_CLASSES) expect(['small', 'medium', 'long']).toContain(c);
    state.clock.tick = ctx.ticks(A_WHILE_S);
    const cleared = modules.field.clearSolids!(state, ctx, 0, 0, EDGE);
    expect(cleared.map((s) => s.id)).toEqual([1, 3]);
    expect(cleared.every((s) => s.clearedAt === state.clock.tick)).toBe(true);
    expect(solidsOf(state).map((s) => s.id)).toEqual([2, 4, 5]);
    state.clock.tick += 1;
    expect(modules.field.clearSolids!(state, ctx, 0, 0, EDGE)).toEqual([]);
    expect(state.field.solids.find((s) => s.id === 1)!.clearedAt).toBe(ctx.ticks(A_WHILE_S));
  });
});

describe('contract 3: the box, the forms and the closed lists', () => {
  it('shapeBox makes a box from the two ends of its middle line: the middle, the half-length vector, the half width', () => {
    const box = shapeBox(GAP, 0 - GAP, GAP + SMALL, GAP, SMALL);
    expect(box.kind).toBe('box');
    expect([box.x - box.hx, box.y - box.hy]).toEqual([GAP, 0 - GAP]);
    expect(box.x + box.hx).toBeCloseTo(GAP + SMALL);
    expect(box.y + box.hy).toBeCloseTo(GAP);
    expect(box.w).toBe(SMALL);
    // A box with no length is its middle and its width.
    expect(shapeBox(GAP, GAP, GAP, GAP, SMALL)).toEqual({ kind: 'box', x: GAP, y: GAP, hx: 0, hy: 0, w: SMALL });
  });

  it('a credited kill of a child or of a part is a kill; uncredited it is a removal, as any leaving', () => {
    const forms: EnemyForm[] = ['child', 'part'];
    for (const form of forms) {
      expect(killKind({ credit: true, form })).toBe('kill');
      expect(killKind({ credit: false, form })).toBe('removal');
    }
    expect(killKind({ credit: true, form: 'helper' })).toBe('helperKill');
  });

  it('no name stands twice in a list, and the lists hold the names the asks cut', () => {
    expect(EVERY_EVENT_NAMED).toBe(true);
    for (const list of [EVENT_TYPES, CONTRACT_3_EVENTS, ATTACK_BEATS, ENEMY_BEATS, WEAPON_BEATS, LAID_STATUSES, SHOWN_STATUSES, PICKUP_KINDS]) expect(unique(list)).toBe(true);
    expect(ATTACK_BEATS).toEqual(expect.arrayContaining(['tell', 'preview', 'lock', 'strike', 'recovery', 'end']));
    expect(WEAPON_BEATS).toEqual(expect.arrayContaining(['fire', 'end', 'second', 'burn']));
    expect(ENEMY_BEATS).toEqual(expect.arrayContaining(['surface', 'glyph', 'snag', 'cadence']));
    expect(CONTRACT_3_EVENTS).toEqual(expect.arrayContaining([
      'attackBeat', 'enemyBeat', 'hazardEnded', 'bossBeat', 'lordPhase', 'lordKilled', 'bossEscaped', 'ringChanged', 'ringFell', 'weaponFired',
      'statusLaid', 'riderMoved', 'riderTurned', 'riderBumped', 'propBroken', 'itemDropped', 'freezeEnded', 'auraEnded', 'landRuleMet',
    ]));
  });

  it('the events carry what the cut says: a hit no weapon dealt, an attack\'s beat with its body, a weapon\'s last end', () => {
    const f = makeFixture({});
    const { state, ctx } = f;
    const e = f.modules.enemies.spawn(state, ctx, { body: 'none', form: 'part', pos: state.rider.pos, hpMult: FULL, hp: null, slot: -1, parent: state.nextId.enemy, heading: { x: 1, y: 0 } });
    const pos = { ...e.pos };
    ctx.emit({ type: 'enemyHit', id: e.id, weapon: e.body, amount: e.hp, crit: false, pos, source: 'enemy' });
    ctx.emit({ type: 'attackBeat', id: e.id, hazard: -1, body: e.body, attack: 'none', class: 'none', beat: 'lock', pos });
    ctx.emit({ type: 'hazardEnded', attack: 'none', hit: false, id: e.id, body: e.body });
    ctx.emit({ type: 'weaponFired', slot: 0, weapon: state.meta.start.loadout.starter, form: 'base', beat: 'end', pos, last: true });
    ctx.emit({ type: 'ringFell', fight: 0 });
    const events = ctx.takeEvents();
    // The stub tells the body's birth first, as the real enemies do (tests/sim/integration/stub-beside-real.test.ts).
    expect(events.map((x) => x.type)).toEqual(['enemySpawned', 'enemyHit', 'attackBeat', 'hazardEnded', 'weaponFired', 'ringFell']);
    expect(events.every((x) => x.tick === state.clock.tick)).toBe(true);
    for (const x of events) expect(EVENT_TYPES).toContain(x.type);
  });
});

describe('contract 3A3: a part of the enemies', () => {
  it('the enemies may own a part: the stub spawns one as asked, with its holder in `parent` when the frame writes it; its kill pays nothing', () => {
    const { state, ctx, modules } = makeFixture({});
    const holder = modules.enemies.spawn(state, ctx, { body: 'none', form: 'elite', pos: state.rider.pos, hpMult: FULL, hp: null, slot: -1 });
    const part = modules.enemies.spawn(state, ctx, { body: 'none', form: 'part', pos: state.rider.pos, hpMult: FULL, hp: null, slot: -1 });
    part.parent = holder.id;
    expect([part.form, part.owner, part.contact, part.parent]).toEqual(['part', 'enemies', false, holder.id]);
    // A part pays nothing by its form, whoever owns it: its credited kill is a kill, no helper's.
    const owners: Enemy['owner'][] = ['enemies', 'boss'];
    for (const owner of owners) {
      part.owner = owner;
      expect(killKind({ credit: true, form: part.form })).toBe('kill');
      expect(killKind({ credit: false, form: part.form })).toBe('removal');
    }
    // Written or not, the holder's id is hashed with the body.
    const held = hashState(state);
    delete part.parent;
    expect(hashState(state)).not.toBe(held);
  });
});

describe('contract 3A2: the Shock a hit spent', () => {
  it('a request may say that it spent a Shock, and the event carries it as the request said it; absent stays absent', () => {
    const { state, ctx, modules } = makeFixture({});
    const e = modules.enemies.spawn(state, ctx, { body: 'none', form: 'regular', pos: state.rider.pos, hpMult: FULL, hp: null, slot: -1 });
    const spent: EnemyHit = { enemyId: e.id, amount: e.hp, weapon: state.meta.start.loadout.starter, crit: false, shockSpent: true };
    const plain: EnemyHit = { enemyId: e.id, amount: e.hp, weapon: state.meta.start.loadout.starter, crit: false };
    // What a module that lands a hit does with it: the flag goes to the event only when the request holds it.
    for (const hit of [spent, plain]) {
      ctx.emit({ type: 'enemyHit', id: hit.enemyId, weapon: hit.weapon, amount: hit.amount, crit: hit.crit, pos: { ...e.pos }, ...(hit.shockSpent ? { shockSpent: hit.shockSpent } : {}) });
    }
    const events = ctx.takeEvents().filter((x): x is Extract<SimEvent, { type: 'enemyHit' }> => x.type === 'enemyHit');
    expect(events.map((x) => x.shockSpent)).toEqual([true, undefined]);
    expect(events.map((x) => 'shockSpent' in x)).toEqual([true, false]);
    // The request and the event say it with the same type: `true` or absent. tsc holds these two lines.
    const same: [EnemyHit['shockSpent']] extends [Extract<SimEvent, { type: 'enemyHit' }>['shockSpent']] ? true : false = true;
    expect(same).toBe(true);
  });
});

describe('contract 3: the stubs\' new calls', () => {
  it('the stub rider\'s rise takes what its source takes, counts the rise and tells it', () => {
    const { state, ctx, modules } = makeFixture({ start: { purchases: { extraReroll: false, chestRedraw: false, revive: true } } });
    const charges = state.rider.reviveLeft;
    expect(charges).toBe(settingNumber('revive_charges'));
    modules.rider.rise!(state, ctx, 'revive');
    expect([state.rider.reviveLeft, state.run.extraTryUsed, state.stats.rises]).toEqual([charges - 1, false, 1]);
    modules.rider.rise!(state, ctx, 'extraTry');
    expect([state.rider.reviveLeft, state.run.extraTryUsed, state.stats.rises]).toEqual([charges - 1, true, 2]);
    const told = ctx.takeEvents().filter((x): x is Extract<SimEvent, { type: 'revived' }> => x.type === 'revived');
    expect(told.map((x) => x.source)).toEqual(['revive', 'extraTry']);
    expect(stubModules().rider.shoveWay).toBeUndefined();
  });

  it('the stub field calls the cards at Clear once, right after the phase is settling, and the stub cards drop the hands owed', () => {
    const seen: string[] = [];
    const stub = stubModules();
    const cards: CardsModule = {
      ...stub.cards,
      atClear(state, ctx) {
        seen.push(`${state.run.phase}, ${state.xp.handQueue.length} owed, settle until ${state.run.settleUntil}`);
        stub.cards.atClear!(state, ctx);
      },
    };
    const { state, ctx, modules } = makeFixture({ modules: { cards } });
    state.xp.handQueue.push({ level: state.xp.level, cost: 0 });
    modules.field.beginClear(state, ctx);
    expect(seen).toEqual([`settling, 1 owed, settle until 0`]);
    expect(state.xp.handQueue).toEqual([]);
    expect(state.run.settleUntil).toBe(state.clock.tick + ctx.ticks(A_WHILE_S));
    // A field's Clear with cards that have no such call is as it was.
    const bare = makeFixture({ modules: { cards: { ...stub.cards, atClear: undefined } } });
    bare.state.xp.handQueue.push({ level: bare.state.xp.level, cost: 0 });
    bare.modules.field.beginClear(bare.state, bare.ctx);
    expect(bare.state.xp.handQueue).toHaveLength(1);
    expect(bare.state.run.phase).toBe('settling');
  });
});

describe('contract 3A5: the rider\'s way out, two optional calls', () => {
  it('the stub rider has neither; a hand that reads them guarded gets no answer and tells nothing', () => {
    const { state, ctx } = makeFixture();
    expect(stubModules().rider.wayOut).toBeUndefined();
    expect(stubModules().rider.tellWayOut).toBeUndefined();
    expect(ctx.modules.rider.wayOut?.(state, ctx, [])).toBeUndefined();
    expect(ctx.modules.rider.tellWayOut?.(state, WAY_OUT_OUTCOMES[0])).toBeUndefined();
    expect(state.rider.own).toEqual(makeFixture().state.rider.own);
  });

  it('a rider that carries both is asked and told through the registry, with the contract\'s own types', () => {
    const asked: (readonly LaidShape[])[] = [];
    const told: WayOutOutcome[] = [];
    const rider: RiderModule = {
      ...stubModules().rider,
      wayOut(state, _ctx, laid): WayOut | null {
        asked.push(laid);
        const last = laid[laid.length - 1];
        return last === undefined ? null : { place: { ...state.rider.pos }, at: last.to, still: true };
      },
      tellWayOut(_state, outcome) {
        told.push(outcome);
      },
    };
    const { state, ctx } = makeFixture({ modules: { rider } });
    const from = state.clock.tick + ctx.ticks(A_WHILE_S);
    const laid: LaidShape[] = [{ shape: { kind: 'circle', x: state.rider.pos.x, y: state.rider.pos.y, r: SMALL }, from, to: from + ctx.ticks(A_WHILE_S) }];
    expect(ctx.modules.rider.wayOut?.(state, ctx, [])).toBeNull();
    expect(ctx.modules.rider.wayOut?.(state, ctx, laid)).toEqual({ place: state.rider.pos, at: laid[0]!.to, still: true });
    for (const outcome of WAY_OUT_OUTCOMES) ctx.modules.rider.tellWayOut?.(state, outcome);
    expect(asked).toEqual([[], laid]);
    expect(told).toEqual([...WAY_OUT_OUTCOMES]);
    // The words are a closed list with no word twice, and every word of the type is in it.
    expect(new Set<string>(WAY_OUT_OUTCOMES).size).toBe(WAY_OUT_OUTCOMES.length);
    const whole: [WayOutOutcome] extends [(typeof WAY_OUT_OUTCOMES)[number]] ? true : false = true;
    expect(whole).toBe(true);
  });
});
