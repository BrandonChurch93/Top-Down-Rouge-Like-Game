// Fae Glamour, a weapon's touch on the copy (game-plan/ENEMIES-behaviours.md l.594: "Check the swept copy on
// each update: a rider or weapon touch pops it"; l.597: "Its pop-only circle is the carrier's body radius; a
// swept rider weapon hitbox touching that circle or a rider body sweep through it pops it immediately, even
// if the hit would not damage the real carrier. The copy does not absorb or deflect a weapon, trigger on-hit
// or on-kill effects, or drop anything"; l.598: "At pop, use, source death or exit, drop the outline and
// release its cap place immediately"; "No second copy for the same source"; l.600, the Rider answer: "Ride
// through or strike the outline before the step finishes"). The map's row O580, open since the rule's first
// rev: the weapons aim at bodies and the copy is none.
// The weapons' hitboxes are the contract's State.shapes (contract 3, W1: "one shape of a weapon as it stands
// on this tick ... a swing, a field on the ground, a shot in flight"; `phase`: "'tell' before it can hit,
// 'armed' while it waits, 'live' while it hits"), written whole by the weapons at the end of their step,
// which stands after the enemies' (src/sim/contract/modules.ts: step 6, step 7). So the rule reads on a tick
// the list of the tick before, against where the copy stood then.
// Played in the real enemies' module with the list written by the test's hand, and at the foot of the file
// in the real loop with a real weapon. Every number of the game is read from the data; a shape's size here
// is a share of the copy's own circle and no number of the game.
import { describe, expect, it, vi } from 'vitest';
import { shapeBox, shapeHits, stubModules } from '../../../src/sim/contract/index';
import type { AnyShape, BossFight, Ctx, DataId, Enemy, Hazard, LevelId, SimEvent, State, Vec, WeaponShape } from '../../../src/sim/contract/index';
import { levels, weapons as weaponRows } from '../../../src/data/index';
import { buildData, buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import type { Modules } from '../../../src/sim/index';
import { bodyDef, bodyId, enemies } from '../../../src/sim/enemies/index';
import { COPY, GLAMOUR_CARRIERS, GLAMOUR_FIGHT_HOUNDS, GLAMOUR_RULE, copyOf, formed, glamourMeasures, glamourStage } from '../../../src/sim/enemies/glamour';
import { ruleCap, ruleInPlay } from '../../../src/sim/enemies/landrule';
import { LINE_SLOT } from '../../../src/sim/weapons/frame';
import { makeBed } from './driver';
import type { Bed } from './driver';

/**
 * The time limit of one test of this file, in the machine's milliseconds (the lead's rule of Dec 4, 2026,
 * 1:22 AM MT: "at least 240,000 for a test that rides the real loop"). PICK (no line of the plan): the least
 * the rule names. A limit of the clock only: no rule of the game reads it.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const LAND = 'LA7';
const CAP = 'LandRule.FaeGlamourCap';
const [HOUND] = GLAMOUR_CARRIERS as [string, string, string];
const landNumber = (code: string): number => Number(code.replace(/\D/g, ''));

type BeatEvent = Extract<SimEvent, { type: 'attackBeat' }>;
const idOf = (bed: Bed, name: string) => bodyId(bed.data, LAND, name);
const graceTicks = (bed: Bed): number => bed.ctx.ticks(bed.data.number('arrival_grace_s'));
const appearTicks = (bed: Bed): number => bed.ctx.ticks(glamourMeasures().appear);
const at = (h: Hazard): Vec => (h.shape.kind === 'circle' ? { x: h.shape.x, y: h.shape.y } : { x: Number.NaN, y: Number.NaN });
const radius = (h: Hazard): number => (h.shape.kind === 'circle' ? h.shape.r : Number.NaN);
const gap = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);
const copies = (bed: Bed, e: Enemy): Hazard[] => bed.state.hazards.filter((h) => h.ownerId === e.id && h.own['hand'] === COPY);
const words = (bed: Bed): BeatEvent[] => bed.events.filter((ev): ev is BeatEvent => ev.type === 'attackBeat' && ev.attack === GLAMOUR_RULE);

/** A bed on the rule's land at the first level where the rule's own cap holds (l.523: levels 4 to 10). */
function bedAt(): Bed {
  const bed = makeBed();
  bed.state.meta.level = { ...bed.state.meta.level, land: landNumber(LAND), level: 1 };
  const own = bed.data.number(CAP);
  for (let level = 1; ruleCap(bed.state, bed.ctx, CAP) !== own; level++) bed.state.meta.level = { ...bed.state.meta.level, level };
  return bed;
}

/** A body of the land far enough from the rider that its copy is whole before its card is in range. */
function put(bed: Bed, name: string, form: 'regular' | 'helper' = 'regular'): Enemy {
  const rider = bed.state.rider.pos;
  const probe = bed.put(idOf(bed, name), form, { x: rider.x, y: rider.y });
  const far = (bodyDef(bed.data, probe.body, probe.form).cards[0]?.rangeL ?? 0) + bed.state.view.w / 6;
  enemies.remove(bed.state, bed.ctx, probe.id, 'silent');
  return bed.put(idOf(bed, name), form, { x: rider.x + far, y: rider.y });
}

/**
 * Before a tick of a body that stands: its zero speed until its copy stands whole (through its grace, and
 * after it while it has none or the outline threads in), held from then on. A body held sooner is shown no
 * copy, and an outline does not thread in while its body is held (BALANCE-build.md l.94, LR80;
 * glamour.hold.test.ts): so a body with no copy to come stands at its zero speed, and is never held.
 */
function brace(bed: Bed, e: Enemy): void {
  const next = bed.state.clock.tick + 1;
  if (e.onScreenTick < 0 || next < e.onScreenTick + graceTicks(bed)) e.slowMult = 0;
  else if (e.slowMult === 0) {
    const h = copyOf(bed.state, e);
    if (!h || !formed(bed.state, h)) return;
    e.slowMult = 1;
    e.stunUntil = Number.MAX_SAFE_INTEGER;
  }
}

/** The ticks in which a copy that may begin has begun and stands whole: the grace, the appearance, and one. */
const longEnough = (bed: Bed): number => graceTicks(bed) + appearTicks(bed) + 1;

/** `ticks` steps of a body that stands where it is. */
function stand(bed: Bed, e: Enemy, ticks: number): void {
  for (let i = 0; i < ticks; i++) {
    brace(bed, e);
    bed.step(1);
  }
}

/** Step until the body's copy stands whole; its hazard. The body stands (`held`), or goes its own way. */
function shown(bed: Bed, e: Enemy, held = true): Hazard {
  for (let i = 0; i <= longEnough(bed); i++) {
    const h = copyOf(bed.state, e);
    if (h && formed(bed.state, h)) return h;
    if (held) stand(bed, e, 1);
    else bed.step(1);
  }
  throw new Error('no whole copy');
}

/** A carrier of the land with a whole copy, standing (`held`) or free; nothing said yet. */
function whole(held = true): { bed: Bed; e: Enemy; h: Hazard } {
  const bed = bedAt();
  const e = put(bed, HOUND);
  const h = shown(bed, e, held);
  bed.events.length = 0;
  return { bed, e, h };
}

/** Set the rider down (no ride between) where the copy's point is in the card's range, on the far side of the copy from the body. */
function lure(bed: Bed, e: Enemy): void {
  const c = at(copyOf(bed.state, e)!);
  const card = bodyDef(bed.data, e.body, e.form).cards[0]!;
  const near = Math.max(card.minL, e.radius + bed.data.number('rider_body_radius_L'));
  const d = (near + card.rangeL) / 2;
  const len = gap(c, e.pos);
  const to = { x: c.x + ((c.x - e.pos.x) / len) * d, y: c.y + ((c.y - e.pos.y) / len) * d };
  bed.state.rider.pos = { ...to };
  bed.state.rider.prev = { ...to };
}

/**
 * The weapons' list as the weapons would have written it at the end of the tick that stands: one shape of
 * the knight's first weapon. The ids are the list's own, no number of the game.
 */
function wrote(bed: Bed, shape: AnyShape, phase: WeaponShape['phase'] = 'live', flight = false): WeaponShape[] {
  const tick = bed.state.clock.tick;
  const one: WeaponShape = { id: 1, slot: 0, weapon: bed.state.meta.start.loadout.starter, form: 'base', from: tick, until: tick, phase, shape };
  if (flight) one.flight = true;
  bed.state.shapes = [one];
  return bed.state.shapes;
}

/** A circle half the copy's own size on the copy's far side from its body: it touches the copy and not the body. */
function onCopy(e: Enemy, h: Hazard): AnyShape {
  const c = at(h);
  const r = radius(h) / 2;
  const len = gap(c, e.pos);
  return { kind: 'circle', x: c.x + ((c.x - e.pos.x) / len) * r, y: c.y + ((c.y - e.pos.y) / len) * r, r };
}

/** The five kinds a weapon's shape may be (the contract's AnyShape), each laid through the copy's middle from a point `far` copy circles off, away from the body. */
const KINDS: Record<AnyShape['kind'], (e: Enemy, h: Hazard, far: number) => AnyShape> = {
  circle: (e, h, far) => ({ kind: 'circle', ...from(e, h, far), r: radius(h) * far }),
  capsule: (e, h, far) => ({ kind: 'capsule', x0: from(e, h, far).x, y0: from(e, h, far).y, x1: at(h).x, y1: at(h).y, r: radius(h) / 4 }),
  sector: (e, h, far) => ({ kind: 'sector', ...from(e, h, far), rInner: 0, rOuter: radius(h) * far, dir: Math.atan2(at(h).y - from(e, h, far).y, at(h).x - from(e, h, far).x), halfAngle: Math.PI / 8 }),
  ring: (e, h, far) => ({ kind: 'ring', ...from(e, h, far), rInner: radius(h) * (far - 1 / 4), rOuter: radius(h) * (far + 1 / 4) }),
  box: (e, h, far) => shapeBox(from(e, h, far).x, from(e, h, far).y, at(h).x, at(h).y, radius(h) / 4),
};
/** A point `far` copy circles from the copy's middle, on its far side from its body. */
function from(e: Enemy, h: Hazard, far: number): Vec {
  const c = at(h);
  const len = gap(c, e.pos);
  return { x: c.x + ((c.x - e.pos.x) / len) * radius(h) * far, y: c.y + ((c.y - e.pos.y) / len) * radius(h) * far };
}
const FAR = 3;

describe('Fae Glamour, a weapon\'s touch: the pop', () => {
  it('a weapon\'s live shape that touches the copy\'s circle pops it (l.597, "a swept rider weapon hitbox touching that circle ... pops it immediately")', () => {
    const { bed, e, h } = whole();
    wrote(bed, onCopy(e, h));
    stand(bed, e, 1);
    expect(h.own['out']).toBe('pop');
    expect(glamourStage(e)).toBe('over');
  });

  it('with no shape in the list the same copy stands (the pop is the shape\'s)', () => {
    const { bed, e, h } = whole();
    bed.state.shapes = [];
    stand(bed, e, 1);
    expect(h.own['out']).toBeUndefined();
    expect(h.phase).not.toBe('spent');
    expect(glamourStage(e)).toBe('copy');
  });

  it('it pops though the carrier is not hit: the shape is off the body, its health is whole and no hit is told (l.597, "even if the hit would not damage the real carrier")', () => {
    const { bed, e, h } = whole();
    const shape = onCopy(e, h);
    expect(shape.kind === 'circle' && gap(shape, e.pos) > shape.r + e.radius).toBe(true);
    wrote(bed, shape);
    stand(bed, e, 1);
    expect(h.own['out']).toBe('pop');
    expect(e.hp).toBe(e.maxHp);
    expect(bed.events.filter((ev) => ev.type === 'enemyHit')).toEqual([]);
  });

  it('the pop says its one word for the sound where the copy stood, as the rider\'s touch does (contract 3, V1; SOUND.md l.1617)', () => {
    const { bed, e, h } = whole();
    const stood = at(h);
    wrote(bed, onCopy(e, h));
    stand(bed, e, 1);
    expect(words(bed)).toEqual([{ type: 'attackBeat', id: e.id, hazard: -1, body: e.body, attack: GLAMOUR_RULE, class: 'none', beat: 'strike', pos: stood, tick: bed.state.clock.tick }]);
  });

  it.each(['tell', 'armed'] as const)('a shape in its %s, which hits nothing yet, pops nothing (contract 3, W1: "\'tell\' before it can hit, \'armed\' while it waits, \'live\' while it hits")', (phase) => {
    const { bed, e, h } = whole();
    wrote(bed, onCopy(e, h), phase);
    stand(bed, e, 1);
    expect(h.own['out']).toBeUndefined();
    expect(glamourStage(e)).toBe('copy');
  });

  it('a live shape that does not reach the copy\'s circle pops nothing (l.597, "touching that circle")', () => {
    const { bed, e, h } = whole();
    const c = at(h);
    const r = radius(h) / 2;
    const off = from(e, h, FAR);
    expect(gap(off, c)).toBeGreaterThan(r + radius(h));
    wrote(bed, { kind: 'circle', x: off.x, y: off.y, r });
    stand(bed, e, 1);
    expect(h.own['out']).toBeUndefined();
    expect(glamourStage(e)).toBe('copy');
  });

  it.each(Object.keys(KINDS) as AnyShape['kind'][])('a live %s laid through the copy pops it (every kind a weapon\'s shape may be: the contract\'s AnyShape)', (kind) => {
    const { bed, e, h } = whole();
    wrote(bed, KINDS[kind](e, h, FAR));
    stand(bed, e, 1);
    expect(h.own['out']).toBe('pop');
  });

  it('a shot in flight that crosses the copy pops it (contract 3, W1: "a shot in flight")', () => {
    const { bed, e, h } = whole();
    wrote(bed, KINDS.capsule(e, h, FAR), 'live', true);
    stand(bed, e, 1);
    expect(h.own['out']).toBe('pop');
  });
});

describe('Fae Glamour, a weapon\'s touch: whose shape', () => {
  it('a shape of a mutation line of the mount, which is no slot\'s, pops nothing: the plan\'s word is the rider\'s weapon (l.597, "a swept rider weapon hitbox"; contract 3, W1: "-1 for a mutation line\'s shape")', () => {
    const { bed, e, h } = whole();
    const [one] = wrote(bed, onCopy(e, h));
    one!.slot = LINE_SLOT;
    one!.weapon = `mutation_${Object.keys(bed.state.build.mutation)[0] ?? 'line'}`;
    stand(bed, e, 1);
    expect(h.own['out']).toBeUndefined();
    expect(h.phase).not.toBe('spent');
  });

  it('the same shape of a carried weapon, its slot the first, pops the copy', () => {
    const { bed, e, h } = whole();
    const [one] = wrote(bed, onCopy(e, h));
    expect(one!.slot).toBeGreaterThan(LINE_SLOT);
    stand(bed, e, 1);
    expect(h.own['out']).toBe('pop');
  });

  it('the same line with a width pops the copy', () => {
    const { bed, e, h } = whole();
    const line = KINDS.capsule(e, h, FAR);
    if (line.kind !== 'capsule') throw new Error('the bed laid no capsule');
    expect(line.r).toBeGreaterThan(0);
    wrote(bed, line);
    stand(bed, e, 1);
    expect(h.own['out']).toBe('pop');
  });
});

/**
 * A door of the weapons' for the bed, as the weapons fill it (src/sim/contract/modules.ts,
 * WeaponsModule.shapeHits): the test's own answer, and every asking kept.
 */
function door(bed: Bed, says: (sh: WeaponShape) => boolean): { asked: { state: unknown; shape: WeaponShape }[] } {
  const asked: { state: unknown; shape: WeaponShape }[] = [];
  // The bed's weapons are the contract's one stub, shared by every bed: the door is laid on a copy of this bed's own.
  bed.ctx.modules.weapons = {
    ...bed.ctx.modules.weapons,
    shapeHits: (state, shape) => {
      asked.push({ state, shape });
      return says(shape);
    },
  };
  return { asked };
}

describe('Fae Glamour, a weapon\'s touch: the weapons say which shape hits (the contract\'s shapeHits; the lead\'s ruling of Dec 5, 2026, 4:39 AM MT)', () => {
  it('a live shape of a carried weapon that the weapons call no box pops nothing (l.597, "a swept rider weapon hitbox")', () => {
    const { bed, e, h } = whole();
    wrote(bed, onCopy(e, h));
    door(bed, () => false);
    stand(bed, e, 1);
    expect(h.own['out']).toBeUndefined();
    expect(h.phase).not.toBe('spent');
  });

  it('the weapons are asked of the state and of the very shape that stands in the list', () => {
    const { bed, e, h } = whole();
    const [one] = wrote(bed, onCopy(e, h));
    const { asked } = door(bed, () => true);
    stand(bed, e, 1);
    expect(asked.length).toBeGreaterThan(0);
    expect(asked[0]!.state).toBe(bed.state);
    expect(asked[0]!.shape).toBe(one);
    expect(h.own['out']).toBe('pop');
  });

  it('a line of no width that the weapons call a box pops the copy: the rule keeps no guess of its own of a thread', () => {
    const { bed, e, h } = whole();
    const line = KINDS.capsule(e, h, FAR);
    if (line.kind !== 'capsule') throw new Error('the bed laid no capsule');
    wrote(bed, { ...line, r: 0 });
    door(bed, () => true);
    stand(bed, e, 1);
    expect(h.own['out']).toBe('pop');
  });

  it('a shot in flight of any weapon of the data that the weapons call a box pops the copy: the rule keeps no list of its own of flights', () => {
    for (const id of Object.keys(weaponRows)) {
      const { bed, e, h } = whole();
      const [one] = wrote(bed, onCopy(e, h), 'live', true);
      one!.weapon = id;
      door(bed, () => true);
      stand(bed, e, 1);
      expect(h.own['out'], id).toBe('pop');
    }
  });

  it('a shape of a mutation line of the mount pops nothing though the weapons call it a box: the plan\'s word is the rider\'s weapon (l.597; l.594, "a rider or weapon touch pops it")', () => {
    const { bed, e, h } = whole();
    const [one] = wrote(bed, onCopy(e, h));
    one!.slot = LINE_SLOT;
    one!.weapon = `mutation_${Object.keys(bed.state.build.mutation)[0] ?? 'line'}`;
    door(bed, () => true);
    stand(bed, e, 1);
    expect(h.own['out']).toBeUndefined();
    expect(h.phase).not.toBe('spent');
  });

  it('with no door filled (the bed\'s own weapons) a live shape pops the copy and one in its tell does not (src/sim/contract/shapes.ts, the PICK of an absent door)', () => {
    const live = whole();
    expect(live.bed.ctx.modules.weapons.shapeHits).toBeUndefined();
    wrote(live.bed, onCopy(live.e, live.h));
    stand(live.bed, live.e, 1);
    expect(live.h.own['out']).toBe('pop');
    const told = whole();
    wrote(told.bed, onCopy(told.e, told.h), 'tell');
    stand(told.bed, told.e, 1);
    expect(told.h.own['out']).toBeUndefined();
  });
});

describe('Fae Glamour, a weapon\'s touch: what the copy does not do', () => {
  it('the copy takes nothing from the weapon: the list stands as the weapons wrote it (l.597, "The copy does not absorb or deflect a weapon")', () => {
    const { bed, e, h } = whole();
    const list = wrote(bed, KINDS.capsule(e, h, FAR), 'live', true);
    const before = JSON.stringify(list);
    stand(bed, e, 1);
    expect(h.own['out']).toBe('pop');
    expect(bed.state.shapes).toBe(list);
    expect(JSON.stringify(bed.state.shapes)).toBe(before);
  });

  it('the pop is no hit and no kill and drops nothing (l.597, "trigger on-hit or on-kill effects, or drop anything")', () => {
    const { bed, e, h } = whole();
    wrote(bed, onCopy(e, h));
    stand(bed, e, 1);
    expect(h.own['out']).toBe('pop');
    expect(bed.events.filter((ev) => ev.type === 'enemyHit' || ev.type === 'enemyKilled')).toEqual([]);
    expect(bed.calls.drops).toEqual([]);
    expect(bed.calls.chests).toEqual([]);
    expect(e.gone).toBe(false);
  });

  it('the cap\'s place is free on the tick of the pop (l.598, "release its cap place immediately")', () => {
    const { bed, e, h } = whole();
    expect(ruleInPlay(bed.state, GLAMOUR_RULE)).toBeGreaterThan(0);
    wrote(bed, onCopy(e, h));
    stand(bed, e, 1);
    expect(ruleInPlay(bed.state, GLAMOUR_RULE)).toBe(0);
  });

  it('the body shows no second copy after a weapon popped its first (l.598, "No second copy for the same source")', () => {
    const { bed, e, h } = whole();
    wrote(bed, onCopy(e, h));
    stand(bed, e, 1);
    expect(h.own['out']).toBe('pop');
    bed.state.shapes = [];
    for (let i = 0; i < longEnough(bed); i++) {
      stand(bed, e, 1);
      expect(copies(bed, e).filter((c) => c.id !== h.id)).toHaveLength(0);
    }
    expect(glamourStage(e)).toBe('over');
  });
});

describe('Fae Glamour, a weapon\'s touch: when and on whom', () => {
  it.each([.99, 1.01])('checks a cone edge %s radii from the Hound copy on the last step', offset => {
    const { bed, e, h } = whole(false);
    lure(bed, e);
    bed.step(bed.ctx.ticks(glamourMeasures().step));
    expect(glamourStage(e)).toBe('step');
    const feet = { ...e.pos }, c = at(h), rider = bed.state.rider.pos;
    const d = gap(c, rider), halfAngle = Math.PI / 8;
    const edge = Math.atan2(c.y - rider.y, c.x - rider.x) + Math.asin(offset * radius(h) / d);
    wrote(bed, { kind: 'sector', ...rider, rInner: 0, rOuter: d, dir: edge + halfAngle, halfAngle });
    bed.step(1);
    expect(h.own['out']).toBe(offset < 1 ? 'pop' : 'used');
    expect(gap(e.pos, offset < 1 ? feet : c)).toBeCloseTo(0, 8);
    expect(e.act?.state).toBe('tell');
    expect(e.act?.until).toBe(bed.state.clock.tick + bed.ctx.ticks(bodyDef(bed.data, e.body, e.form).cards[0]!.tellS));
    expect(bed.events.some(ev => ev.type === 'enemyHit')).toBe(false);
    expect(copyOf(bed.state, e)).toBeUndefined();
  });

  it('a body on the move: the list is read against where the copy stood when the weapons wrote it (the weapons\' step stands after the enemies\')', () => {
    const { bed, e, h } = whole(false);
    const stood = at(h);
    const was = { ...e.pos };
    wrote(bed, onCopy(e, h));
    bed.step(1);
    expect(gap(e.pos, was)).toBeGreaterThan(0);
    expect(h.own['out']).toBe('pop');
    expect(words(bed).at(-1)?.pos).toEqual(stood);
  });

  it('while the body steps to its copy a weapon\'s touch pops it and the step ends where the body stands (l.597, "If the copy pops ... while the step is running, end the step at the last legal foot point"; l.600, "strike the outline before the step finishes")', () => {
    const { bed, e, h } = whole(false);
    lure(bed, e);
    bed.step(1);
    expect(glamourStage(e)).toBe('step');
    bed.step(1);
    const point = at(h);
    wrote(bed, onCopy(e, h));
    const stood = { ...e.pos };
    bed.step(1);
    expect(h.own['out']).toBe('pop');
    expect(glamourStage(e)).toBe('over');
    expect(gap(stood, point)).toBeGreaterThan(e.radius);
    expect(gap(e.pos, point)).toBeGreaterThan(gap(stood, point) / 2);
  });

  it('a hound of the Hob Horse-Thief\'s fight loses its copy to a weapon\'s touch as a regular does (LA7-gloaming-glade.md l.199, "the knight riding through the copy pops it"; ENEMIES-behaviours.md l.601, "the same ... cancellation rules")', () => {
    const bed = bedAt();
    const f: BossFight = { fight: 0, last: false, card: GLAMOUR_FIGHT_HOUNDS.fight, enemyId: -1, stage: 'fight', warningUntil: 0, ring: null, open: false, openUntil: 0, own: {} };
    bed.state.boss = f;
    const e = put(bed, HOUND, 'helper');
    const h = shown(bed, e);
    wrote(bed, onCopy(e, h));
    stand(bed, e, 1);
    expect(h.own['out']).toBe('pop');
  });
});

/**
 * THE WAY OF A SHAPE BETWEEN TWO TICKS (the map's row O1506; l.597, "a swept rider weapon hitbox touching that
 * circle"). Some weapons hit by the whole way their ball or shot went in the tick and say to the list only
 * the circle where it ended (src/sim/weapons/spiked_flail.ts, `swing`: the hit is the capsule from the
 * tick's start to its end, the shape "the ball where it is"; the Rune Stones and the Rime Glaive the same).
 * So the rule reads a circle that hit on the tick before and hits now, under the one id that is the shape's
 * own for its whole life (contract 3, W1), as the way between its two places.
 * The sizes here are shares of the copy's own circle and no number of the game.
 */
describe('Fae Glamour, a weapon\'s touch: the way a ball went between two ticks (the map\'s row O1506)', () => {
  /** The ball: half the copy's size. */
  const ballR = (h: Hazard): number => radius(h) / 2;
  /**
   * A point beside the copy: `out` copy circles from its middle on the far side from its body, `along`
   * copy circles to one hand of that line. The line `out` = one half passes through the copy; a point
   * `along` = FAR on it stands clear of the copy by more than the ball.
   */
  function beside(e: Enemy, h: Hazard, out: number, along: number): Vec {
    const c = at(h);
    const len = gap(c, e.pos);
    const u = { x: (c.x - e.pos.x) / len, y: (c.y - e.pos.y) / len };
    return { x: c.x + (u.x * out - u.y * along) * radius(h), y: c.y + (u.y * out + u.x * along) * radius(h) };
  }
  /** The list as the weapons would have written it: one circle of the knight's first weapon under `id`. */
  function ball(bed: Bed, h: Hazard, p: Vec, id = 1, phase: WeaponShape['phase'] = 'live', slot = 0): void {
    const tick = bed.state.clock.tick;
    bed.state.shapes = [{ id, slot, weapon: bed.state.meta.start.loadout.starter, form: 'base', from: tick, until: tick, phase, shape: { kind: 'circle', x: p.x, y: p.y, r: ballR(h) } }];
  }
  const HALF = 1 / 2;
  const clear = (h: Hazard, p: Vec): boolean => gap(p, at(h)) > radius(h) + ballR(h);

  it('a ball that stood clear of the copy on one hand and stands clear on the other a tick later, its way between through the copy, pops it (l.597, "a swept rider weapon hitbox touching that circle")', () => {
    const { bed, e, h } = whole();
    const a = beside(e, h, HALF, -FAR);
    const b = beside(e, h, HALF, FAR);
    expect(clear(h, a) && clear(h, b)).toBe(true);
    ball(bed, h, a);
    stand(bed, e, 1);
    expect(h.own['out']).toBeUndefined();
    ball(bed, h, b);
    stand(bed, e, 1);
    expect(h.own['out']).toBe('pop');
    expect(glamourStage(e)).toBe('over');
    expect(e.hp).toBe(e.maxHp);
  });

  it('the pop of a way says its one word where the copy stood', () => {
    const { bed, e, h } = whole();
    const stood = at(h);
    ball(bed, h, beside(e, h, HALF, -FAR));
    stand(bed, e, 1);
    ball(bed, h, beside(e, h, HALF, FAR));
    stand(bed, e, 1);
    expect(words(bed)).toEqual([{ type: 'attackBeat', id: e.id, hazard: -1, body: e.body, attack: GLAMOUR_RULE, class: 'none', beat: 'strike', pos: stood, tick: bed.state.clock.tick }]);
  });

  it('a way that passes the copy by pops nothing (l.597, "touching that circle")', () => {
    const { bed, e, h } = whole();
    ball(bed, h, beside(e, h, FAR, -FAR));
    stand(bed, e, 1);
    ball(bed, h, beside(e, h, FAR, FAR));
    stand(bed, e, 1);
    expect(h.own['out']).toBeUndefined();
    expect(glamourStage(e)).toBe('copy');
  });

  it('two shapes are no way: one on each hand of the copy under two ids pops nothing (contract 3, W1: the id "is the shape\'s own for its whole life")', () => {
    const { bed, e, h } = whole();
    ball(bed, h, beside(e, h, HALF, -FAR), 1);
    stand(bed, e, 1);
    ball(bed, h, beside(e, h, HALF, FAR), 2);
    stand(bed, e, 1);
    expect(h.own['out']).toBeUndefined();
    expect(glamourStage(e)).toBe('copy');
  });

  it.each(['tell', 'armed'] as const)('a shape that hit nothing on the tick before (its %s) has no way that hits: live on the other hand a tick later, it pops nothing', (phase) => {
    const { bed, e, h } = whole();
    ball(bed, h, beside(e, h, HALF, -FAR), 1, phase);
    stand(bed, e, 1);
    ball(bed, h, beside(e, h, HALF, FAR), 1);
    stand(bed, e, 1);
    expect(h.own['out']).toBeUndefined();
    expect(glamourStage(e)).toBe('copy');
  });

  it('the way is one tick\'s: a ball the list did not hold on the tick between pops nothing', () => {
    const { bed, e, h } = whole();
    ball(bed, h, beside(e, h, HALF, -FAR));
    stand(bed, e, 1);
    bed.state.shapes = [];
    stand(bed, e, 1);
    ball(bed, h, beside(e, h, HALF, FAR));
    stand(bed, e, 1);
    expect(h.own['out']).toBeUndefined();
    expect(glamourStage(e)).toBe('copy');
  });

  it('a mutation line\'s circle that goes the same way pops nothing (the slot stays asked: the line\'s shape is the mount\'s)', () => {
    const { bed, e, h } = whole();
    ball(bed, h, beside(e, h, HALF, -FAR), 1, 'live', LINE_SLOT);
    stand(bed, e, 1);
    ball(bed, h, beside(e, h, HALF, FAR), 1, 'live', LINE_SLOT);
    stand(bed, e, 1);
    expect(h.own['out']).toBeUndefined();
  });

  it('a ball that stands still beside the copy tick after tick pops nothing, and the copy that stands keeps no more of the list than its last tick', () => {
    const { bed, e, h } = whole();
    const a = beside(e, h, HALF, -FAR);
    for (let i = 0; i < FAR; i++) {
      ball(bed, h, a);
      stand(bed, e, 1);
    }
    expect(h.own['out']).toBeUndefined();
    const kept = JSON.stringify(h.own);
    ball(bed, h, a);
    stand(bed, e, 1);
    expect(JSON.stringify(h.own)).toBe(kept);
    bed.state.shapes = [];
    stand(bed, e, 1);
    const bare = JSON.stringify(h.own);
    stand(bed, e, 1);
    expect(JSON.stringify(h.own)).toBe(bare);
  });

  it('while the body steps to its copy a ball\'s way through the outline pops it (l.600, "strike the outline before the step finishes")', () => {
    const { bed, e, h } = whole(false);
    lure(bed, e);
    bed.step(1);
    expect(glamourStage(e)).toBe('step');
    const a = beside(e, h, HALF, -FAR);
    const b = beside(e, h, HALF, FAR);
    ball(bed, h, a);
    bed.step(1);
    expect(h.own['out']).toBeUndefined();
    expect(clear(h, b)).toBe(true);
    ball(bed, h, b);
    bed.step(1);
    expect(h.own['out']).toBe('pop');
    expect(glamourStage(e)).toBe('over');
  });
});

/**
 * The real loop (createSim, sim.step) with every module of the registry but the director, whose place the
 * contract's stub takes, so that the one body of the ride is the one the test puts. The knight is handed no
 * input and stands where the run starts him; he carries one weapon, or none. The enemies' module is the real
 * one but for its `damage`, which deals nothing (l.597: "even if the hit would not damage the real
 * carrier"): the body's health never falls, so a pop is never the landed hit's (the rule's older reading of
 * a hit) and is the shape's or the knight's own body's alone. The knight's health is made whole before
 * every step (the case asks what a weapon's shape does to the copy, not who lives).
 */
const data = buildData();
const SEED = 20261205;
const NO_SLOT = -1;
/** A weapon as a new knight first carries it: its first rank (a count of ranks, no measure of the game). */
const FIRST_RANK = 1;

interface Ride {
  /** What ended the copy ('pop', 'end', 'used'), or null if it never showed or never ended. */
  out: string | null;
  /** True when a copy showed. */
  showed: boolean;
  /** On the tick before the copy ended: whether a live shape of the list touched the copy's circle as it stood. */
  touched: boolean;
}

/** The first level of the land where the rule's own cap holds. */
function laterLevel(): LevelId {
  const land = levels.find((l) => l.number === landNumber(LAND))!;
  const lv = land.levels.find((x) => x.level > 1 && data.level(`${LAND}.${x.level}` as LevelId).fights.length === 0) ?? land.levels[1]!;
  return `${LAND}.${lv.level}` as LevelId;
}

/** The module's own reading of a touch, for the measure: the enemies' hand's (src/sim/enemies/hand.ts). */
/** A shape that hits, as the rule asks it: a carried weapon's, and the weapons' own word through the contract's one reader. */
const hitbox = (state: State, ctx: Ctx, sh: WeaponShape): boolean => sh.slot > LINE_SLOT && shapeHits(state, ctx, sh);

async function ride(weapon: DataId | null): Promise<Ride> {
  const { shapeTouches } = await import('../../../src/sim/enemies/hand');
  const real = buildModules();
  const modules: Modules = { ...real, director: stubModules().director, enemies: { ...real.enemies, damage: () => ({ dealt: 0, killed: false }) } };
  const sim = createSim({ ...firstRideStart(data), level: laterLevel(), firstRun: false }, SEED, 'computer', modules);
  const { state, ctx } = sim;
  state.build.weapons = weapon === null ? [] : [{ item: weapon, rank: FIRST_RANK, form: 'base', since: state.clock.tick, own: {} }];
  modules.weapons.rebuild(state, ctx);
  const body = bodyId(data, LAND, HOUND);
  const far = (bodyDef(data, body, 'regular').cards[0]?.rangeL ?? 0) + state.view.w / 6;
  const e = modules.enemies.spawn(state, ctx, { body, form: 'regular', pos: { x: state.rider.pos.x + far, y: state.rider.pos.y }, hpMult: 1, hp: null, slot: NO_SLOT });
  const limit = ctx.ticks(data.number('arrival_grace_s')) * 8;
  let h: Hazard | undefined;
  let touched = false;
  for (let i = 0; i < limit; i++) {
    state.rider.hp = state.rider.maxHp;
    h ??= copyOf(state, e);
    if (h && h.phase !== 'spent' && h.shape.kind === 'circle') {
      const c = h.shape;
      touched = state.shapes.some((sh) => hitbox(state, ctx, sh) && shapeTouches(sh.shape, { x: c.x, y: c.y }, c.r));
    }
    sim.step();
    if (h && h.own['out'] !== undefined) break;
  }
  return { out: h === undefined ? null : ((h.own['out'] as string | undefined) ?? null), showed: h !== undefined, touched };
}

/** The weapon of the map's row O1506: it hits by the way its ball went in the tick and shows the ball where it is. */
const FLAIL = 'spiked_flail';

interface Strip {
  /** What ended the copy, or null. */
  out: string | null;
  /** Whether the copy stood after the tick on which the ball reached each end of the way (it touched neither end). */
  stoodAtEnds: boolean;
  /** The ball's reach and the copy's, together. */
  reach: number;
  /** How far the copy's middle lay from the ball's middle at each end of the way, and from the way itself. */
  fromFirst: number;
  fromLast: number;
  fromWay: number;
  /** Whether the ball kept one id over the way and the weapons called it a hit at both ends. */
  oneBall: boolean;
}

/**
 * The real loop with the Spiked Flail carried: a hound stands (held, as the bed's `brace` holds it) with its
 * copy whole; the knight is set down, with no ride between, where the ball's next way but one will pass the
 * copy in the thin strip between its two places: nearer the way than the ball's reach and the copy's
 * together, farther than that from both ends. The list is emptied at the setting down, as if the weapons
 * had written none, so that the rule holds no place of the ball from before it. Every place is read from
 * the weapons' own list; the turn of the ball in a tick is measured from two ticks of it.
 */
async function strip(): Promise<Strip> {
  const real = buildModules();
  const modules: Modules = { ...real, director: stubModules().director, enemies: { ...real.enemies, damage: () => ({ dealt: 0, killed: false }) } };
  const sim = createSim({ ...firstRideStart(data), level: laterLevel(), firstRun: false }, SEED, 'computer', modules);
  const { state, ctx } = sim;
  state.build.weapons = [{ item: FLAIL, rank: FIRST_RANK, form: 'base', since: state.clock.tick, own: {} }];
  modules.weapons.rebuild(state, ctx);
  const body = bodyId(data, LAND, HOUND);
  const far = (bodyDef(data, body, 'regular').cards[0]?.rangeL ?? 0) + state.view.w / 6;
  const e = modules.enemies.spawn(state, ctx, { body, form: 'regular', pos: { x: state.rider.pos.x + far, y: state.rider.pos.y }, hpMult: 1, hp: null, slot: NO_SLOT });
  const limit = ctx.ticks(data.number('arrival_grace_s')) * 8;
  const go = (): void => {
    state.rider.hp = state.rider.maxHp;
    sim.step();
  };
  let h: Hazard | undefined;
  for (let i = 0; i < limit && !(h && formed(state, h)); i++) {
    go();
    h = copyOf(state, e);
  }
  if (!h || h.shape.kind !== 'circle') throw new Error('no whole copy');
  e.stunUntil = Number.MAX_SAFE_INTEGER;
  const ballOf = (): WeaponShape & { shape: Extract<AnyShape, { kind: 'circle' }> } => {
    const sh = state.shapes.find((s) => s.weapon === FLAIL && s.shape.kind === 'circle');
    if (!sh) throw new Error('no ball in the list');
    return sh as WeaponShape & { shape: Extract<AnyShape, { kind: 'circle' }> };
  };
  go();
  const first = ballOf();
  const a = Math.atan2(first.shape.y - state.rider.pos.y, first.shape.x - state.rider.pos.x);
  go();
  const second = ballOf();
  const b = Math.atan2(second.shape.y - state.rider.pos.y, second.shape.x - state.rider.pos.x);
  const turn = Math.atan2(Math.sin(b - a), Math.cos(b - a));
  const chain = gap(second.shape, state.rider.pos);
  const c = at(h);
  const reach = second.shape.r + radius(h);
  const chord = 2 * chain * Math.abs(Math.sin(turn / 2));
  const inner = Math.sqrt(reach * reach - (chord * chord) / 4);
  // The way meant: from the ball's place after one more tick to its place after two. Its middle bearing
  // from the knight, and the knight's place that lays the copy in the strip beyond the way's middle.
  const mid = b + turn + turn / 2;
  const off = (reach + inner) / 2 + chain * Math.cos(turn / 2);
  const q = { x: c.x - Math.cos(mid) * off, y: c.y - Math.sin(mid) * off };
  state.rider.pos = { ...q };
  state.rider.prev = { ...q };
  state.shapes = [];
  go();
  const from = ballOf();
  const fromAt = { x: from.shape.x, y: from.shape.y };
  const hitFrom = hitbox(state, ctx, from);
  go();
  const stoodAfterFirst = h.own['out'] === undefined;
  const to = ballOf();
  const toAt = { x: to.shape.x, y: to.shape.y };
  const hitTo = hitbox(state, ctx, to);
  const dx = toAt.x - fromAt.x;
  const dy = toAt.y - fromAt.y;
  const t = Math.min(Math.max(((c.x - fromAt.x) * dx + (c.y - fromAt.y) * dy) / (dx * dx + dy * dy), 0), 1);
  const fromWay = gap(c, { x: fromAt.x + dx * t, y: fromAt.y + dy * t });
  go();
  return {
    out: (h.own['out'] as string | undefined) ?? null, stoodAtEnds: stoodAfterFirst && gap(at(h), c) === 0, reach,
    fromFirst: gap(c, fromAt), fromLast: gap(c, toAt), fromWay, oneBall: from.id === to.id && hitFrom && hitTo,
  };
}

describe('Fae Glamour, a weapon\'s touch: in the real loop', () => {
  it('a knight who carries no weapon pops no copy standing still (the measure\'s ground)', async () => {
    const r = await ride(null);
    expect(r.showed).toBe(true);
    expect(r.out).not.toBe('pop');
  });

  it('of the weapons of the data carried one at a time at their first rank, at least one pops the copy, and every pop comes on the tick after a live shape of the weapons\' own list touched it (l.600, "strike the outline")', async () => {
    const popped: string[] = [];
    for (const id of Object.keys(weaponRows)) {
      const r = await ride(id);
      expect(r.showed, id).toBe(true);
      if (r.out !== 'pop') continue;
      popped.push(id);
      expect(r.touched, id).toBe(true);
    }
    expect(popped.length).toBeGreaterThan(0);
  });

  it('the Spiked Flail\'s ball passes a standing copy in the strip between its two places of one tick: the copy lies nearer the way than the two reaches and farther from both ends, and it pops (the map\'s row O1506; l.597, "a swept rider weapon hitbox")', async () => {
    const s = await strip();
    expect(s.oneBall).toBe(true);
    expect(s.fromFirst).toBeGreaterThan(s.reach);
    expect(s.fromLast).toBeGreaterThan(s.reach);
    expect(s.fromWay).toBeLessThan(s.reach);
    expect(s.stoodAtEnds).toBe(true);
    expect(s.out).toBe('pop');
  });
});
