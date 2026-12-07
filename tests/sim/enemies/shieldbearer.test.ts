// The Heavy Shieldbearer's guard (ENEMIES-behaviours.md l.163): "stops turning during a tell. GuardArc 100
// degrees full centred on its facing, measured to the attack origin or incoming projectile. A guard in motion
// or wind-up reduces eligible direct frontal damage to half (GuardMultiplier) ... Hits resolving from behind,
// area hits, and weapons flagged as piercing bypass guard"; l.172, the Shield Shove's Recovery: "guard down";
// l.175: "Tougher tier stays Heavy and uses a 120-degree GuardArc"; l.183, the Braced Shove's Recovery:
// "0.72 s unguarded"; l.186: "No additional tier variant". The tier is the level's (BALANCE.md l.230: "level 6
// of each land", tier2_from_level). Every number is the data's.
import { describe, expect, it } from 'vitest';
import { cos, sin } from '../../../src/core/math';
import { proseNumber, settingNumber } from '../../../src/data/index';
import type { DataId, Enemy, EnemyForm, EnemyHit, LevelId, SimEvent, Vec } from '../../../src/sim/contract/index';
import { bodyDef, bodyId, radians } from '../../../src/sim/enemies/bodies';
import { markTougher } from '../../../src/sim/enemies/reads';
import { attacking, cardOf, enemies, first, makeBed } from './driver';
import type { Bed } from './driver';

const ROLE = 'Heavy Shieldbearer';
const probe = makeBed();
const landCode = probe.data.level(probe.state.meta.start.level).landCode;
const land = probe.data.level(probe.state.meta.start.level).land;

/** The regular bodies of the behaviour, land by land, as the rosters hold them. */
const shieldbearers = probe.data.tables.rosters.flatMap((l) =>
  l.bodies
    .filter((b) => b.fields['Behaviour']?.raw === ROLE)
    .map((b) => ({ land: l.code, name: b.name, id: bodyId(probe.data, l.code, b.name) })),
);
const ours = shieldbearers.find((b) => b.land === landCode)!;
const other = probe.data.tables.rosters
  .find((l) => l.code === landCode)!
  .bodies.find((b) => b.fields['Behaviour']?.raw === 'Swarmer')!;

const shove = cardOf('Shield Shove');
const braced = cardOf('Braced Shove');
const MULT = proseNumber('GuardMultiplier');
const HALF = radians(proseNumber('heavy_shieldbearer_GuardArc_deg')) / 2;
const HALF_TOUGH = radians(proseNumber('heavy_shieldbearer_tougher_tier_GuardArc_deg')) / 2;
const TIER_LEVEL = settingNumber('tier2_from_level');

const FRONT = 0;
const INSIDE = HALF / 2;
/** Between the two arcs: outside the regular's, inside the tougher tier's. */
const BETWEEN = (HALF + HALF_TOUGH) / 2;
const OUTSIDE = HALF_TOUGH + (Math.PI - HALF_TOUGH) / 2;
const BEHIND = Math.PI;

function facing(e: Enemy): Vec {
  const ai = e.ai as unknown as { fx: number; fy: number };
  return { x: ai.fx, y: ai.fy };
}

function stageOf(e: Enemy): string {
  return (e.ai as unknown as { st: string }).st;
}

/** A place at the body's own radius twice over from its centre, `turn` radians off its facing. */
function placeAt(e: Enemy, turn: number): Vec {
  const f = facing(e);
  const d = e.radius + e.radius;
  return { x: e.pos.x + (f.x * cos(turn) - f.y * sin(turn)) * d, y: e.pos.y + (f.x * sin(turn) + f.y * cos(turn)) * d };
}

/** Land one hit of the starter on a body; what it dealt and the event it sent. */
function land1(bed: Bed, e: Enemy, more: Partial<EnemyHit>): { dealt: number; ev: Extract<SimEvent, { type: 'enemyHit' }>; asked: number } {
  const asked = e.maxHp * MULT * MULT * MULT;
  const out = enemies.damage(bed.state, bed.ctx, { enemyId: e.id, amount: asked, weapon: bed.state.meta.start.loadout.starter, crit: false, ...more });
  const sent = bed.ctx.takeEvents().filter((x) => x.type === 'enemyHit');
  expect(sent.length).toBe(1);
  const ev = sent[0] as Extract<SimEvent, { type: 'enemyHit' }>;
  expect(ev.amount).toBe(out.dealt);
  return { dealt: out.dealt, ev, asked };
}

function cut(got: ReturnType<typeof land1>): void {
  expect(got.dealt).toBeCloseTo(got.asked * MULT);
  expect(got.ev.guarded).toBe(true);
}

function whole(got: ReturnType<typeof land1>): void {
  expect(got.dealt).toBeCloseTo(got.asked);
  expect('guarded' in got.ev).toBe(false);
}

/** The body as it walks at the rider from out of its card's reach: no attack, its facing toward the rider. */
function walking(bed: Bed, body: DataId = ours.id, form: EnemyForm = 'regular'): Enemy {
  const rider = bed.state.rider.pos;
  const e = bed.put(body, form, { x: rider.x + first(shove, 'When', 'L') + first(braced, 'When', 'L'), y: rider.y });
  expect(attacking(e)).toBe(false);
  expect(stageOf(e)).toBe('move');
  const f = facing(e);
  expect(f.x * (rider.x - e.pos.x) + f.y * (rider.y - e.pos.y)).toBeGreaterThan(0);
  return e;
}

/** The body beside the rider, run into the wind-up of its card. */
function windingUp(bed: Bed, form: EnemyForm = 'regular'): Enemy {
  const rider = bed.state.rider.pos;
  const card = form === 'elite' ? braced : shove;
  const e = bed.put(ours.id, form, { x: rider.x + first(card, 'When', 'L') / 2, y: rider.y });
  e.slowMult = 0;
  const limit = bed.ctx.ticks(settingNumber('despawn_far_delay_s'));
  for (let i = 0; i < limit && !attacking(e); i++) bed.step();
  expect(stageOf(e)).toBe('tell');
  return e;
}

/** Put the rider at a place (a hit that fills nothing is read from where he stands). */
function riderTo(bed: Bed, at: Vec): void {
  bed.state.rider.pos.x = at.x;
  bed.state.rider.pos.y = at.y;
}

describe('the Heavy Shieldbearer: the guard of its behaviour', () => {
  it('the data: two arcs under a half turn, the tougher tier\'s the wider, a share that cuts, a tier level past the first', () => {
    expect(HALF).toBeGreaterThan(0);
    expect(HALF_TOUGH).toBeGreaterThan(HALF);
    expect(HALF_TOUGH).toBeLessThan(Math.PI / 2);
    expect(MULT).toBeGreaterThan(0);
    expect(MULT).toBeLessThan(1);
    expect(TIER_LEVEL).toBeGreaterThan(probe.data.level(probe.state.meta.start.level).level);
    expect(shieldbearers.length).toBe(probe.data.tables.rosters.length);
  });

  it.each(shieldbearers)('$land $name: the regular carries the arc, the share and the tier\'s arc; the elite form the arc alone', ({ id }) => {
    const regular = bodyDef(probe.data, id, 'regular');
    expect(regular.role).toBe(ROLE);
    expect(regular.guardHalf).toBe(HALF);
    expect(regular.guardHalfTough).toBe(HALF_TOUGH);
    expect(regular.guardMult).toBe(MULT);
    const elite = bodyDef(probe.data, id, 'elite');
    expect(elite.guardHalf).toBe(HALF);
    expect(elite.guardHalfTough).toBe(HALF);
    expect(elite.guardMult).toBe(MULT);
  });

  it('a body of another behaviour carries none', () => {
    const def = bodyDef(probe.data, bodyId(probe.data, landCode, other.name), 'regular');
    expect(def.guardHalf).toBe(0);
    expect(def.guardHalfTough).toBe(0);
    expect(def.guardMult).toBe(1);
  });

  it.each([
    { name: 'straight in front', turn: FRONT, isCut: true },
    { name: 'inside the arc, to one side', turn: INSIDE, isCut: true },
    { name: 'inside the arc, to the other side', turn: -INSIDE, isCut: true },
    { name: 'between the regular\'s arc and the tougher tier\'s', turn: BETWEEN, isCut: false },
    { name: 'between the two arcs, on the other side', turn: -BETWEEN, isCut: false },
    { name: 'outside both arcs', turn: OUTSIDE, isCut: false },
    { name: 'behind', turn: BEHIND, isCut: false },
  ])('in motion, a direct hit from $name: cut is $isCut', ({ turn, isCut }) => {
    const bed = makeBed();
    const e = walking(bed);
    const got = land1(bed, e, { kind: 'direct', from: placeAt(e, turn) });
    if (isCut) cut(got);
    else whole(got);
  });

  it.each([
    { name: 'an area hit', more: { kind: 'area' } as Partial<EnemyHit> },
    { name: 'a tick of a status', more: { kind: 'status' } as Partial<EnemyHit> },
    { name: 'a direct hit of a weapon that pierces', more: { kind: 'direct', pierces: true } as Partial<EnemyHit> },
  ])('in motion, $name from straight in front passes in full, unmarked', ({ more }) => {
    const bed = makeBed();
    const e = walking(bed);
    whole(land1(bed, e, { ...more, from: placeAt(e, FRONT) }));
  });

  it.each(['regular', 'helper', 'event', 'elite'] as EnemyForm[])('the form %s guards in motion', (form) => {
    const bed = makeBed();
    const e = walking(bed, ours.id, form);
    cut(land1(bed, e, { kind: 'direct', from: placeAt(e, FRONT) }));
    whole(land1(bed, e, { kind: 'direct', from: placeAt(e, BEHIND) }));
  });

  it('in the wind-up the guard is up and the body has stopped turning: the rider at its side hits it whole', () => {
    const bed = makeBed();
    const e = windingUp(bed);
    const kept = facing(e);
    cut(land1(bed, e, {}));
    // The rider rides to its side; the facing stands where the tell began.
    riderTo(bed, placeAt(e, OUTSIDE));
    bed.step();
    expect(stageOf(e)).toBe('tell');
    expect(facing(e)).toEqual(kept);
    whole(land1(bed, e, {}));
    // A shot from where its shield still points is cut.
    cut(land1(bed, e, { kind: 'direct', from: placeAt(e, FRONT) }));
  });

  it('in motion the body turns with the rider: the rider at what was its side is in front again', () => {
    const bed = makeBed();
    const e = walking(bed);
    e.slowMult = 0;
    riderTo(bed, placeAt(e, OUTSIDE));
    bed.step();
    expect(stageOf(e)).toBe('move');
    cut(land1(bed, e, {}));
  });

  it.each([
    { form: 'regular' as EnemyForm, card: shove },
    { form: 'elite' as EnemyForm, card: braced },
  ])('the $form: the guard stands through the strike, is down for the whole recovery, and is up again after it', ({ form, card }) => {
    const bed = makeBed();
    const e = windingUp(bed, form);
    const front = (): Partial<EnemyHit> => ({ kind: 'direct', from: placeAt(e, FRONT) });
    const tell = bed.ctx.ticks(first(card, 'Tell', 's'));
    const strike = bed.ctx.ticks(first(card, 'Strike', 's'));
    const recovery = bed.ctx.ticks(first(card, 'Recovery', 's'));
    bed.step(tell - 1);
    expect(stageOf(e)).toBe('tell');
    cut(land1(bed, e, front()));
    bed.step();
    expect(stageOf(e)).toBe('strike');
    cut(land1(bed, e, front()));
    bed.step(strike);
    expect(stageOf(e)).toBe('recover');
    whole(land1(bed, e, front()));
    bed.step(recovery - 1);
    expect(stageOf(e)).toBe('recover');
    whole(land1(bed, e, front()));
    // Out of the card's reach when the recovery ends, so that it walks and does not tell again.
    riderTo(bed, { x: e.pos.x + first(shove, 'When', 'L') + first(braced, 'When', 'L'), y: e.pos.y });
    bed.step();
    expect(stageOf(e)).toBe('move');
    cut(land1(bed, e, {}));
  });
});

describe('the tougher tier\'s wider arc, by the level', () => {
  /** A bed on a level of the first land. */
  function onLevel(level: number): Bed {
    const bed = makeBed();
    // The level of a run stands twice in the state: as the start gave it and as two whole numbers.
    bed.state.meta.start.level = `LA${land}.${level}` as LevelId;
    bed.state.meta.level = { land, level };
    expect(bed.data.level(bed.state.meta.start.level).level).toBe(level);
    return bed;
  }

  // The tier is a word of the body (the director's, by its clock: src/sim/director/tier.ts), no number of the
  // level: a plain body keeps the regular's arc on a level of the tier, a tougher one has the wider there.
  it.each([
    { name: 'the level before the tier', level: TIER_LEVEL - 1 },
    { name: 'the tier\'s first level', level: TIER_LEVEL },
    { name: 'the level after it', level: TIER_LEVEL + 1 },
  ].flatMap((row) => [{ ...row, tough: false }, { ...row, tough: true }]))('$name: a hit from between the two arcs is cut for a tougher body alone: $tough', ({ level, tough }) => {
    const bed = onLevel(level);
    const e = walking(bed);
    if (tough) markTougher(e);
    const got = land1(bed, e, { kind: 'direct', from: placeAt(e, BETWEEN) });
    if (tough) cut(got);
    else whole(got);
    // Inside the regular's arc it is cut on every level; outside both it never is.
    cut(land1(bed, e, { kind: 'direct', from: placeAt(e, INSIDE) }));
    whole(land1(bed, e, { kind: 'direct', from: placeAt(e, OUTSIDE) }));
  });

  it('the elite form keeps the regular\'s arc on a level of the tier, with the word on its body too: an elite holds no tier', () => {
    const bed = onLevel(TIER_LEVEL);
    const e = walking(bed, ours.id, 'elite');
    markTougher(e);
    whole(land1(bed, e, { kind: 'direct', from: placeAt(e, BETWEEN) }));
    cut(land1(bed, e, { kind: 'direct', from: placeAt(e, INSIDE) }));
  });

  it('the tier does not hold the guard up in the recovery', () => {
    const bed = onLevel(TIER_LEVEL);
    const e = windingUp(bed);
    markTougher(e);
    bed.step(bed.ctx.ticks(first(shove, 'Tell', 's')) + bed.ctx.ticks(first(shove, 'Strike', 's')));
    expect(stageOf(e)).toBe('recover');
    whole(land1(bed, e, { kind: 'direct', from: placeAt(e, FRONT) }));
  });
});
