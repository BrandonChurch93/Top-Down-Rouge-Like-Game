// Geometric Formation, the land rule of LA8 (game-plan/ENEMIES-behaviours.md l.603 to l.612; the table's row
// l.515; its cap l.533; the shared rules l.517 to l.523): the Choir Cantor's bolt and the Dawn Lancer's ram
// on the floor's axes, played in the real module. Every number is read from the data: the card's measures,
// the settings, the views. The Acolytes' file marches from the tick its bodies stand on the field with the
// file's word in their bags: the test writes the word, as the side that sends a file does at a body's birth.
// The last scene plays the two sides together: the real director sends a file (src/sim/director/file.ts)
// and the rule marches it.
import { describe, expect, it, vi } from 'vitest';
import { CLOCKWISE, solidCircle } from '../../../src/sim/contract/index';
import type { Enemy, EnemyForm, Hazard, LevelId, SimEvent, Vec } from '../../../src/sim/contract/index';
import { SOUND_KEY_JOIN, enemyCards, levels, soundCueIsLoop, soundEndLines, soundTriggerLines, soundTriggers } from '../../../src/data/index';
import { FILE_KEY as SENT_KEY, fileBody, fileGapL } from '../../../src/sim/director/index';
import { bodyId, enemies, hostOf } from '../../../src/sim/enemies/index';
import { BRACKET, FILE_KEY, FORMATION_CARRIERS, FORMATION_RULE, GRID_AXES, bracketOf, fileGait, fileMost, fileRelease, formationInPlay, formationMeasures, formation, gridAim, gridPart, inPattern, marchingIn, parallelLancers } from '../../../src/sim/enemies/formation';
import type { Host } from '../../../src/sim/enemies/frame';
import { keysOf } from '../../../src/sim/enemies/hand';
import { ruleCap } from '../../../src/sim/enemies/landrule';
import { COUNT_WORDS, NEUTRAL_CLASS, num } from '../../../src/sim/enemies/reads';
import { onRuleLand } from '../../../src/sim/enemies/ruleland';
import { makeBed as wavesBed } from '../director/driver';
import { makeBed } from './driver';
import type { Bed } from './driver';

/**
 * The time limit of one test of this file that names none of its own, in the machine's milliseconds (the
 * lead's rule of Dec 4, 2026, 1:22 AM MT: "at least 240,000 for a test that rides the real loop ...; none
 * stands on vitest's own 5,000").
 * PICK (no line of the plan): the least the rule names. MEASURED Dec 4, 2026, 2:15 to 2:39 AM MT, in a whole
 * npm test: this file's longest test took 160 ms. A limit of the clock only: no rule of the game reads it
 * and no expect is moved.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const CARD = 'Geometric Formation, LA8 Swarmer, Skirmisher and Charger';
const LAND = 'LA8';
const BOLT = 'Single Bolt, Skirmisher';
const RAM = 'Ram, Telegraphed Charger';
const CAP = 'LandRule.GeometricFormationCap';
const { bolt: CANTOR, ram: LANCER, file: ACOLYTE } = FORMATION_CARRIERS;

const raw = (field: string): string => enemyCards.find((c) => c.heading === CARD)!.fields[field]!.raw;
const idOf = (bed: Bed, name: string, land = LAND) => bodyId(bed.data, land, name);
type BeatEvent = Extract<SimEvent, { type: 'attackBeat' }>;
const graceTicks = (bed: Bed): number => bed.ctx.ticks(bed.data.number('arrival_grace_s'));
const isAxis = (v: Vec): boolean => GRID_AXES.some((a) => a.x === v.x && a.y === v.y);
const locked = (e: Enemy): Vec => ({ x: keysOf(e).dx, y: keysOf(e).dy });
const live = (bed: Bed, e: Enemy): Hazard[] => bed.state.hazards.filter((h) => h.ownerId === e.id && h.phase === 'live');
const lessonOn = (bed: Bed): void => void (bed.state.director.own['lessonUntil'] = Number.MAX_SAFE_INTEGER);

/** A bed on LA8 at the first level where the rule's own cap holds (l.523: levels 4 to 10), or at the first level. */
function bedAt(later = true): Bed {
  const bed = makeBed();
  const land = Number(LAND.replace(/\D/g, ''));
  bed.state.meta.level = { ...bed.state.meta.level, land, level: 1 };
  if (!later) return bed;
  const own = bed.data.number(CAP);
  for (let level = 1; ruleCap(bed.state, bed.ctx, CAP) !== own; level++) bed.state.meta.level = { ...bed.state.meta.level, level };
  return bed;
}

/**
 * Every body of the bed behind a glass that notes each word asked of it (the body's id and the word); the
 * list of what was asked.
 */
function watch(bed: Bed): string[] {
  const asked: string[] = [];
  bed.state.enemies = bed.state.enemies.map((e) => new Proxy(e, {
    get(body, word, self) {
      asked.push(`${body.id}.${String(word)}`);
      return Reflect.get(body, word, self) as unknown;
    },
  }));
  return asked;
}

/** The middle of the Bolt's band and of the Ram's range, from the rider. */
const midBolt = (): number => (num(BOLT, 'rangeFrom_L') + num(BOLT, 'range_L')) / 2;
const midRam = (): number => (num(RAM, 'rangeFrom_L') + num(RAM, 'range_L')) / 2;

/** A body at (dx, dy) from the rider. */
function put(bed: Bed, name: string, dx: number, dy: number, form: EnemyForm = 'regular'): Enemy {
  const rider = bed.state.rider.pos;
  return bed.put(idOf(bed, name), form, { x: rider.x + dx, y: rider.y + dy });
}

/** Step until the body's card is in its tell; the ticks it took, or -1 when the limit passed first. */
function untilTell(bed: Bed, e: Enemy, limit: number, each?: () => void): number {
  for (let i = 1; i <= limit; i++) {
    bed.step(1);
    if (keysOf(e).st === 'tell') return i;
    each?.();
  }
  return -1;
}

/** Ticks enough for a Cantor's strafe to bring it round the rider to an axis, many times over. */
const seek = (bed: Bed): number => bed.ctx.ticks(num(BOLT, 'cooldown_s')) * GRID_AXES.length * GRID_AXES.length;

/** How far the rider stands along an axis from a body, and to its side. */
function alongSide(bed: Bed, at: Vec, axis: Vec): { along: number; side: number } {
  const dx = bed.state.rider.pos.x - at.x;
  const dy = bed.state.rider.pos.y - at.y;
  return { along: dx * axis.x + dy * axis.y, side: Math.abs(dx * axis.y - dy * axis.x) };
}

describe('Geometric Formation: what the rule reads', () => {
  it('reads its measures from the card, each by the sentence that names it (l.605)', () => {
    const m = formationMeasures();
    const when = raw('When');
    expect(m.boltSide).toBe(Number(/within ([\d.]+) L sideways of the rider/.exec(when)![1]));
    expect(m.ramSide).toBe(Number(/within ([\d.]+) L sideways of its lane centre/.exec(when)![1]));
    const band = /grid-axis Ram from ([\d.]+) to ([\d.]+) L/.exec(when)!;
    expect(m.ramFrom).toBe(Number(band[1]));
    expect(m.ramTo).toBe(Number(band[2]));
    expect(COUNT_WORDS[parallelLancers()]).toBe(/at most (\w+) parallel Lancers/.exec(when)![1]);
    expect(parallelLancers()).toBeGreaterThan(1);
    expect(FORMATION_RULE).toBe(CARD.split(',')[0]);
  });

  it('names the three carriers of the plan\'s table, each a body of LA8 (l.515)', () => {
    const bed = bedAt();
    for (const name of [ACOLYTE, CANTOR, LANCER]) expect(() => idOf(bed, name)).not.toThrow();
    expect(gridPart(bed.ctx, put(bed, CANTOR, midBolt(), 0))).toBe('bolt');
    expect(gridPart(bed.ctx, put(bed, LANCER, 0, midRam()))).toBe('ram');
    expect(gridPart(bed.ctx, put(bed, ACOLYTE, 0, 0 - midRam()))).toBe('file');
  });

  it('the part kept by a body\'s id is the name\'s own for every owner and form, whichever body is asked first (l.517)', () => {
    // The name's part is kept by the body's id (formation.ts, `parts`); the owner and the form are tested on
    // every call, before it: a regular or an elite of the enemies carries the rule and no other body does.
    const bed = bedAt();
    const forms: readonly EnemyForm[] = ['regular', 'elite', 'namedElite', 'giant', 'boss', 'helper', 'event', 'child', 'part'];
    const owners: readonly Enemy['owner'][] = ['boss', 'enemies'];
    const named: readonly [string, 'file' | 'bolt' | 'ram' | null][] = [[ACOLYTE, 'file'], [CANTOR, 'bolt'], [LANCER, 'ram']];
    const asks: { e: Enemy; part: 'file' | 'bolt' | 'ram' | null }[] = [];
    for (const [name, part] of named) {
      const b = put(bed, name, midRam(), 0);
      for (const owner of owners) {
        for (const form of forms) asks.push({ e: { ...b, owner, form }, part: owner === 'enemies' && (form === 'regular' || form === 'elite') ? part : null });
      }
    }
    const other = bed.put(idOf(bed, 'Brigand Crossbowman', 'LA1'), 'regular', { x: 0, y: 0 });
    for (const owner of owners) for (const form of forms) asks.push({ e: { ...other, owner, form }, part: null });
    for (const a of [...asks, ...[...asks].reverse()]) expect(gridPart(bed.ctx, a.e), `${a.e.body} ${a.e.owner} ${a.e.form}`).toBe(a.part);
  });

  it('gives a body of another land its own aim back, and notes nothing on it (l.517)', () => {
    const bed = bedAt();
    const rider = bed.state.rider.pos;
    const plain = { x: 0 - Math.SQRT1_2, y: Math.SQRT1_2 };
    for (const [land, name] of [['LA1', 'Brigand Crossbowman'], ['LA1', 'Battering Rammer']] as const) {
      const e = bed.put(idOf(bed, name, land), 'regular', { x: rider.x + midRam(), y: rider.y });
      expect(gridAim(bed.state, bed.ctx, hostOf(bed.state, bed.ctx), e, plain)).toBe(plain);
      expect(e.ai['formation']).toBe(undefined);
    }
  });

  it('asks the land first: on a level of a land the rule is not of, no call of the rule asks anything of a body (ruleland.ts; l.515, l.517)', () => {
    // The first Ride: a carrier of each name, the Acolyte with a file's word in its bag, and two bodies of
    // the Ride's own, each handed to the rule behind a glass.
    const names: readonly string[] = Object.values(FORMATION_CARRIERS);
    const plain = { x: 0 - Math.SQRT1_2, y: Math.SQRT1_2 };
    const far = makeBed();
    expect(onRuleLand(far.state, far.ctx, names)).toBe(false);
    for (const name of names) put(far, name, midRam(), 0).ai[FILE_KEY] = { id: 1, x: GRID_AXES[0]!.x, y: GRID_AXES[0]!.y };
    for (const name of ['Brigand Crossbowman', 'Battering Rammer']) far.put(idOf(far, name, 'LA1'), 'regular', { x: 0, y: 0 });
    const host = hostOf(far.state, far.ctx);
    const asked = watch(far);
    formation.tick!(far.state, far.ctx, host);
    for (const e of far.state.enemies) {
      expect(formation.aim(far.state, far.ctx, host, e, RAM, plain)).toBe(plain);
      expect(formation.march!(far.state, far.ctx, host, e)).toBe(false);
      formation.died!(far.state, far.ctx, host, e);
    }
    expect(far.state.enemies.length).toBe(names.length + 2);
    expect(asked).toEqual([]);
    // The control: on the rule's land each of the four calls asks a body, one that carries nothing too.
    const near = bedAt();
    expect(onRuleLand(near.state, near.ctx, names)).toBe(true);
    near.put(idOf(near, 'Brigand Crossbowman', 'LA1'), 'regular', { x: 0, y: 0 });
    const there = hostOf(near.state, near.ctx);
    const heard = watch(near);
    const e = near.state.enemies[0]!;
    const marks: number[] = [];
    formation.tick!(near.state, near.ctx, there);
    marks.push(heard.length);
    expect(formation.aim(near.state, near.ctx, there, e, RAM, plain)).toBe(plain);
    marks.push(heard.length);
    expect(formation.march!(near.state, near.ctx, there, e)).toBe(false);
    marks.push(heard.length);
    formation.died!(near.state, near.ctx, there, e);
    marks.push(heard.length);
    expect(marks[0]).toBeGreaterThan(0);
    for (let i = 1; i < marks.length; i++) expect(marks[i], `call ${i}`).toBeGreaterThan(marks[i - 1]!);
  });

  it('the grid\'s axes are four, a quarter turn apart, in the order the player sees as clockwise', () => {
    expect(GRID_AXES.length).toBe(COUNT_WORDS.indexOf('four'));
    GRID_AXES.forEach((a, i) => {
      const next = GRID_AXES[(i + 1) % GRID_AXES.length]!;
      expect(Math.abs(a.x * next.x + a.y * next.y)).toBe(0);
      expect(Math.sign(a.x * next.y - a.y * next.x)).toBe(CLOCKWISE);
      expect(Object.is(a.x, -0) || Object.is(a.y, -0)).toBe(false);
    });
  });
});

describe('Geometric Formation: the Choir Cantor\'s bolt goes down a floor axis (l.605, l.608)', () => {
  it('a Cantor fires down the axis whose ray holds the rider within the sideways bound, not at the rider', () => {
    const bed = bedAt();
    const m = formationMeasures();
    const e = put(bed, CANTOR, midBolt(), m.boltSide / 2);
    expect(untilTell(bed, e, seek(bed))).toBeGreaterThan(0);
    const axis = locked(e);
    expect(isAxis(axis)).toBe(true);
    const { along, side } = alongSide(bed, e.pos, axis);
    expect(along).toBeGreaterThan(0);
    expect(side).toBeLessThanOrEqual(m.boltSide);
    // The rider is off the ray itself: the plain aim, at him, would lean off the axis.
    expect(side).toBeGreaterThan(0);
    expect(inPattern(bed.state, e)).toBe(true);
    // "A regular Cantor has no ground mark before release" (l.606): its tell lays nothing.
    expect(bed.state.hazards.filter((h) => h.ownerId === e.id).length).toBe(0);
    bed.step(bed.ctx.ticks(num(BOLT, 'tell_s')));
    const [shot] = live(bed, e);
    expect(shot).toBeDefined();
    expect(Math.sign(shot!.own['vx'] as number)).toBe(axis.x);
    expect(Math.sign(shot!.own['vy'] as number)).toBe(axis.y);
    // "Neither tracks after lock" (l.608): the bolt keeps its line to its end.
    const from = { ...e.pos };
    bed.step(1, () => {
      for (const h of live(bed, e)) if (h.shape.kind === 'capsule') expect(Math.abs((h.shape.x1 - from.x) * axis.y - (h.shape.y1 - from.y) * axis.x)).toBe(0);
    });
  });

  it('a Cantor off every axis starts no tell; its first tell is on an axis that holds the rider within the bound', () => {
    const bed = bedAt();
    const m = formationMeasures();
    const d = midBolt() * Math.SQRT1_2;
    const e = put(bed, CANTOR, d, d);
    const took = untilTell(bed, e, seek(bed));
    expect(took).toBeGreaterThan(graceTicks(bed) + 1);
    const axis = locked(e);
    expect(isAxis(axis)).toBe(true);
    const { along, side } = alongSide(bed, e.pos, axis);
    expect(along).toBeGreaterThan(0);
    expect(side).toBeLessThanOrEqual(m.boltSide);
  });

  interface Thing { class: 'wall' | 'small' | 'barrier'; at: Vec; stopsShots?: boolean }
  interface Told { tick: number; from: Vec; axis: Vec; along: number; free: boolean }

  /**
   * A Cantor set as the first scene sets it, with one round thing standing on the floor (none: the bare
   * floor), as wide as the card's sideways bound: its first tell. `tick`: the ticks to it; `from`: where the
   * body stands then; `along`: how far the rider lies down the lock; `free`: by the test's own measure,
   * whether the shot's width passes the thing between the body and the rider's place along the lock.
   */
  function firstTell(thing?: Thing): Told {
    const bed = bedAt();
    const m = formationMeasures();
    const e = put(bed, CANTOR, midBolt(), m.boltSide / 2);
    const r = m.boltSide;
    if (thing?.class === 'barrier') bed.state.field.barriers = [{ id: 0, class: 'barrier', shape: solidCircle(thing.at.x, thing.at.y, r), until: Number.MAX_SAFE_INTEGER, owner: 'field', ...(thing.stopsShots ? { stopsShots: true } : {}) }];
    else if (thing) bed.state.field.solids = [{ id: 0, class: thing.class, shape: solidCircle(thing.at.x, thing.at.y, r) }];
    const tick = untilTell(bed, e, seek(bed));
    const axis = locked(e);
    const { along } = alongSide(bed, e.pos, axis);
    let free = true;
    if (thing) {
      // The nearest the lock's ray comes to the thing's middle, from the body to the rider's place along it.
      const t = Math.min(Math.max((thing.at.x - e.pos.x) * axis.x + (thing.at.y - e.pos.y) * axis.y, 0), along);
      free = Math.hypot(e.pos.x + axis.x * t - thing.at.x, e.pos.y + axis.y * t - thing.at.y) > r + num(BOLT, 'shotDiameter_L') / 2;
    }
    return { tick, from: { ...e.pos }, axis, along, free };
  }

  /** A point of the bare floor's first ray: `share` of the way from the body to the rider's place along it (over 1: beyond him). */
  const onRay = (bare: Told, share: number): Vec => ({ x: bare.from.x + bare.axis.x * bare.along * share, y: bare.from.y + bare.axis.y * bare.along * share });

  it('"clear": a Cantor starts no tell down an axis whose ray a wall cuts before the rider; its first tell is down a ray no wall cuts (l.605; l.242)', () => {
    const bare = firstTell();
    expect(bare.tick).toBeGreaterThan(0);
    const cut = firstTell({ class: 'wall', at: onRay(bare, 1 / 2) });
    // The bare floor's Cantor tells there and then; this one does not, and seeks on.
    expect(cut.tick).toBeGreaterThan(bare.tick);
    expect([isAxis(cut.axis), cut.free]).toEqual([true, true]);
    // No second axis is legal in the band (formation.ts, the PICK): two axes hold the rider within the bound
    // only where he is that near the body both ways, and the band begins farther out.
    expect(num(BOLT, 'rangeFrom_L')).toBeGreaterThan(formationMeasures().boltSide * Math.SQRT2);
  });

  it('"clear": a ridge that stops shots cuts a ray as a wall does (l.605; l.564)', () => {
    const bare = firstTell();
    const ridge = firstTell({ class: 'barrier', at: onRay(bare, 1 / 2), stopsShots: true });
    expect(ridge.tick).toBeGreaterThan(bare.tick);
    expect([isAxis(ridge.axis), ridge.free]).toEqual([true, true]);
  });

  it('"clear": a wall beyond the rider hides nothing, and no prop and no ridge that stops no shot cuts a ray: the Cantor tells as on the bare floor (l.605; l.242; BALANCE-feel.md l.326)', () => {
    const bare = firstTell();
    expect(firstTell({ class: 'wall', at: onRay(bare, 3 / 2) })).toEqual(bare);
    const mid = onRay(bare, 1 / 2);
    expect(firstTell({ class: 'small', at: mid })).toEqual({ ...bare, free: false });
    expect(firstTell({ class: 'barrier', at: mid })).toEqual({ ...bare, free: false });
  });

  it('the rule counts a Cantor\'s pattern from its tell to the end of its bolt, and nothing after (l.605)', () => {
    const bed = bedAt();
    const e = put(bed, CANTOR, midBolt(), 0);
    expect(formationInPlay(bed.state)).toBe(0);
    expect(untilTell(bed, e, seek(bed), () => expect(formationInPlay(bed.state)).toBe(0))).toBeGreaterThan(0);
    const whole = bed.ctx.ticks(num(BOLT, 'tell_s')) + bed.ctx.ticks(num(BOLT, 'shotTravel_s'));
    let counted = 0;
    let flew = 0;
    for (let i = 0; i < whole + bed.ctx.ticks(num(BOLT, 'recovery_s')); i++) {
      const before = keysOf(e).st === 'tell' || live(bed, e).length > 0;
      if (live(bed, e).length > 0) flew += 1;
      expect(formationInPlay(bed.state)).toBe(before ? 1 : 0);
      if (before) counted += 1;
      bed.step(1);
    }
    expect(flew).toBeGreaterThan(0);
    expect(counted).toBeGreaterThanOrEqual(whole - 1);
    expect(formationInPlay(bed.state)).toBe(0);
    expect(formationInPlay(bed.state, e.id)).toBe(0);
  });

  it('with the rule\'s cap full a taught Cantor is given its plain aim, and a Cantor in its lesson none (l.609)', () => {
    for (const [later, lesson] of [[false, false], [false, true], [true, false], [true, true]] as const) {
      // The first level: "Levels 1 to 3 use a cap of one across the land" (l.523); a later level: the rule's own cap.
      const bed = bedAt(later);
      expect(ruleCap(bed.state, bed.ctx, CAP)).toBe(later ? bed.data.number(CAP) : 1);
      const first = put(bed, CANTOR, midBolt(), 0);
      expect(untilTell(bed, first, seek(bed))).toBeGreaterThan(0);
      if (lesson) lessonOn(bed);
      // A second Cantor, on an axis of its own, asks while the first's pattern stands.
      const second = put(bed, CANTOR, 0, midBolt());
      const plain = { x: Number.EPSILON, y: -1 };
      expect(formationInPlay(bed.state, second.id)).toBe(1);
      const aim = gridAim(bed.state, bed.ctx, hostOf(bed.state, bed.ctx), second, plain);
      if (later) expect(aim).toEqual({ x: 0, y: -1 });
      else if (lesson) expect(aim).toBe(null);
      else expect(aim).toBe(plain);
    }
  });

  it('an elite Cantor\'s fan keeps its centre on the axis and shows its Bolt lines from the tell (l.606)', () => {
    const bed = bedAt();
    const m = formationMeasures();
    const e = put(bed, CANTOR, 0 - midBolt(), 0 - m.boltSide / 2, 'elite');
    expect(untilTell(bed, e, seek(bed))).toBeGreaterThan(0);
    const axis = locked(e);
    expect(isAxis(axis)).toBe(true);
    expect(alongSide(bed, e.pos, axis).side).toBeLessThanOrEqual(m.boltSide);
    const lines = bed.state.hazards.filter((h) => h.ownerId === e.id && h.phase === 'tell');
    expect(lines.length).toBeGreaterThan(1);
    const centre = lines[0]!;
    if (centre.shape.kind !== 'capsule') throw new Error('A Bolt line is a capsule');
    expect(Math.abs((centre.shape.x1 - centre.shape.x0) * axis.y - (centre.shape.y1 - centre.shape.y0) * axis.x)).toBe(0);
    expect((centre.shape.x1 - centre.shape.x0) * axis.x + (centre.shape.y1 - centre.shape.y0) * axis.y).toBeGreaterThan(0);
  });

  it('of two axes as near the rider, the one a clockwise turn from the body\'s bearing is picked (l.605)', () => {
    const bed = bedAt();
    const m = formationMeasures();
    const rider = bed.state.rider.pos;
    GRID_AXES.forEach((axis, i) => {
      const next = GRID_AXES[(i + 1) % GRID_AXES.length]!;
      // The rider on the diagonal between an axis and the next one clockwise, within both bounds.
      const off = m.boltSide / 2;
      const e = bed.put(idOf(bed, CANTOR), 'regular', { x: rider.x - (axis.x + next.x) * off, y: rider.y - (axis.y + next.y) * off });
      const plain = { x: (axis.x + next.x) * Math.SQRT1_2, y: (axis.y + next.y) * Math.SQRT1_2 };
      expect(gridAim(bed.state, bed.ctx, hostOf(bed.state, bed.ctx), e, plain)).toEqual(next);
      e.gone = true;
    });
  });
});

describe('Geometric Formation: the Dawn Lancer\'s ram goes down a floor axis (l.605, l.608)', () => {
  /** The lane a Lancer laid in its tell: the hand's own shape, a capsule or the card's rectangle (a box). */
  const laneOf = (bed: Bed, e: Enemy): Hazard => {
    const h = bed.state.hazards.find((o) => o.ownerId === e.id && o.phase === 'tell');
    if (!h || (h.shape.kind !== 'capsule' && h.shape.kind !== 'box')) throw new Error('The Lancer laid no lane');
    return h;
  };
  /** The heights of a lane's two ends, whichever of the two shapes the hand lays it as. */
  const endsY = (lane: Hazard['shape']): [number, number] => {
    if (lane.kind === 'capsule') return [lane.y0, lane.y1];
    if (lane.kind === 'box') return [lane.y - lane.hy, lane.y + lane.hy];
    throw new Error('A lane is a capsule or a box');
  };

  it('a Lancer whose axis holds the rider in the band and within the sideways bound locks its lane on the axis', () => {
    const bed = bedAt();
    const m = formationMeasures();
    const e = put(bed, LANCER, midRam(), m.ramSide / 2);
    expect(untilTell(bed, e, graceTicks(bed) + 2)).toBeGreaterThan(0);
    expect(locked(e)).toEqual({ x: -1, y: 0 });
    const [ya, yb] = endsY(laneOf(bed, e).shape);
    // The lane lies on the Lancer's own row: it passes the rider to his side, it does not point at him.
    expect(Math.abs(yb - ya)).toBe(0);
    expect(ya).not.toBe(bed.state.rider.pos.y);
    expect(inPattern(bed.state, e)).toBe(true);
    expect(formationInPlay(bed.state)).toBe(1);
    // The charge keeps the row to its end (l.608, "Neither tracks after lock").
    const row = e.pos.y;
    bed.step(bed.ctx.ticks(num(RAM, 'tell_s')) + bed.ctx.ticks(num(RAM, 'strike_s')), () => expect(e.pos.y).toBe(row));
    expect(formationInPlay(bed.state)).toBe(0);
  });

  it('a taught Lancer no axis can come to rams plainly as soon as it is in range; in its lesson it starts nothing (l.609)', () => {
    for (const lesson of [false, true]) {
      const bed = bedAt();
      if (lesson) lessonOn(bed);
      // On the diagonal, beyond the Ram's range: it walks in, and no axis comes nearer as it does.
      const e = put(bed, LANCER, num(RAM, 'range_L'), num(RAM, 'range_L'));
      const took = untilTell(bed, e, bed.ctx.ticks(num(RAM, 'cooldown_s')) * GRID_AXES.length);
      if (lesson) {
        expect(took).toBe(-1);
        continue;
      }
      expect(took).toBeGreaterThan(0);
      expect(isAxis(locked(e))).toBe(false);
      // It did not wait: the tell began in the far half of the range.
      const rider = bed.state.rider.pos;
      expect(Math.abs(e.pos.x - rider.x) * Math.SQRT2).toBeGreaterThan(midRam());
      expect(inPattern(bed.state, e)).toBe(false);
      expect(formationInPlay(bed.state)).toBe(0);
    }
  });

  it('a Lancer whose walk can still bring an axis in reach walks on, and then rams down that axis', () => {
    const bed = bedAt();
    const m = formationMeasures();
    // In the Ram's range, outside the sideways bound, inside the angle at which the bound and the near end meet.
    const side = (m.ramSide + m.ramTo * m.ramSide / m.ramFrom) / (1 + 1);
    const along = (m.ramTo + side * m.ramFrom / m.ramSide) / (1 + 1);
    expect(side).toBeGreaterThan(m.ramSide);
    expect(side * m.ramFrom).toBeLessThan(along * m.ramSide);
    const e = put(bed, LANCER, along, side);
    const start = { ...e.pos };
    let waited = 0;
    const took = untilTell(bed, e, bed.ctx.ticks(num(RAM, 'cooldown_s')) * GRID_AXES.length, () => { waited += 1; });
    expect(took).toBeGreaterThan(graceTicks(bed) + 1);
    expect(waited).toBeGreaterThan(graceTicks(bed));
    expect(e.pos).not.toEqual(start);
    expect(locked(e)).toEqual({ x: -1, y: 0 });
    const now = alongSide(bed, e.pos, locked(e));
    expect(now.side).toBeLessThanOrEqual(m.ramSide);
    expect(now.along).toBeGreaterThanOrEqual(m.ramFrom);
    expect(now.along).toBeLessThanOrEqual(m.ramTo);
  });

  /** A Lancer set in its tell on an axis, as the rule would have noted it. */
  function announced(bed: Bed, dx: number, dy: number, axis: Vec): Enemy {
    const e = put(bed, LANCER, dx, dy);
    e.ai['formation'] = { at: bed.state.clock.tick, x: axis.x, y: axis.y };
    const k = keysOf(e);
    k.st = 'tell';
    k.dx = axis.x;
    k.dy = axis.y;
    return e;
  }

  it('a second lane runs along the first: a crossing axis is denied, a parallel one is given (l.605)', () => {
    const bed = bedAt();
    const m = formationMeasures();
    const host = hostOf(bed.state, bed.ctx);
    announced(bed, midRam(), 0 - m.ramSide / 2, { x: -1, y: 0 });
    // South of the rider: its only legal axis crosses the first lane.
    const crossing = put(bed, LANCER, 0, midRam());
    const up = { x: 0, y: -1 };
    expect(gridAim(bed.state, bed.ctx, host, crossing, up)).toBe(up);
    expect(inPattern(bed.state, crossing)).toBe(false);
    // West of the rider, on a row of its own: the same line as the first lane, the other way.
    const parallel = put(bed, LANCER, 0 - midRam(), m.ramSide / 2);
    const plain = { x: 1, y: 0 };
    const aim = gridAim(bed.state, bed.ctx, host, parallel, plain);
    expect(aim).toEqual({ x: 1, y: 0 });
    expect(aim).not.toBe(plain);
  });

  it('in a lesson a single lane: a second Lancer starts nothing while the first\'s lane stands (l.612)', () => {
    const bed = bedAt();
    const m = formationMeasures();
    lessonOn(bed);
    announced(bed, midRam(), 0 - m.ramSide / 2, { x: -1, y: 0 });
    const second = put(bed, LANCER, 0 - midRam(), m.ramSide / 2);
    expect(gridAim(bed.state, bed.ctx, hostOf(bed.state, bed.ctx), second, { x: 1, y: 0 })).toBe(null);
  });

  it('no more parallel lanes than the card\'s count: the next Lancer is denied and rams plainly (l.605)', () => {
    const bed = bedAt();
    const m = formationMeasures();
    expect(ruleCap(bed.state, bed.ctx, CAP)).toBeGreaterThan(parallelLancers());
    for (let i = 0; i < parallelLancers(); i++) announced(bed, midRam(), (i - 1 / 2) * m.ramSide, { x: -1, y: 0 });
    const next = put(bed, LANCER, 0 - midRam(), 0);
    const plain = { x: 1, y: 0 };
    expect(gridAim(bed.state, bed.ctx, hostOf(bed.state, bed.ctx), next, plain)).toBe(plain);
    expect(next.ai['formation']).toMatchObject({ at: -1, x: 0, y: 0 });
  });

  it('an axis whose way to the rider is not passable is no legal axis: the plain Ram (l.605, "legal")', () => {
    const bed = bedAt();
    const m = formationMeasures();
    const e = put(bed, LANCER, midRam(), m.ramSide / 2);
    const real = hostOf(bed.state, bed.ctx);
    const walled: Host = { ...real, way: () => 0 };
    const plain = { x: -1, y: 0 - Number.EPSILON };
    expect(gridAim(bed.state, bed.ctx, walled, e, plain)).toBe(plain);
    expect(gridAim(bed.state, bed.ctx, real, e, plain)).toEqual({ x: -1, y: 0 });
  });

  it('an elite Lancer\'s return, asked from the landed feet in its first recovery, is answered by the first leg\'s law: an axis, the plain aim, or none (l.605, l.609; l.216, "each locked separately")', () => {
    for (const lesson of [false, true]) {
      const bed = bedAt(!lesson);
      if (lesson) lessonOn(bed);
      const m = formationMeasures();
      const e = put(bed, LANCER, midRam(), m.ramSide / 2, 'elite');
      expect(untilTell(bed, e, bed.ctx.data.stepHz * 4)).toBeGreaterThan(0);
      const out = locked(e);
      expect(isAxis(out)).toBe(true);
      for (let i = 0; i < bed.ctx.data.stepHz * 4 && keysOf(e).st !== 'recover'; i++) bed.step(1);
      expect(keysOf(e).st).toBe('recover');
      // The first leg is run: its pattern is over, and the rule counts nothing of the body.
      expect([inPattern(bed.state, e), formationInPlay(bed.state, -1)]).toEqual([false, 0]);
      const host = hostOf(bed.state, bed.ctx);
      const feet = { ...e.pos };
      const set = (dx: number, dy: number): void => {
        bed.state.rider.pos = { x: feet.x + dx, y: feet.y + dy };
        bed.state.rider.prev = { ...bed.state.rider.pos };
      };
      // The rider back up the lane, to its side within the bound: the return goes down the axis, not at him.
      set(0 - out.x * midRam() + out.y * (m.ramSide / 2), 0 - out.y * midRam() + out.x * (m.ramSide / 2));
      const plain = { x: 0 - out.x, y: 0 - out.y - Number.EPSILON };
      expect(gridAim(bed.state, bed.ctx, host, e, plain)).toEqual({ x: 0 - out.x, y: 0 - out.y });
      // The rider off every axis, in range, and no walk to bring one in reach: once taught the plain return, in the lesson none.
      const d = midRam() * Math.SQRT1_2;
      set(d, d);
      const lean = { x: Math.SQRT1_2, y: Math.SQRT1_2 };
      expect(gridAim(bed.state, bed.ctx, host, e, lean)).toBe(lesson ? null : lean);
    }
  });

  it('an axis is legal from the near bound to the far one, both held, and nowhere else (l.605)', () => {
    const m = formationMeasures();
    const plain = { x: -1, y: 0 - Number.EPSILON };
    const asked = (along: number): Vec | null => {
      const bed = bedAt();
      return gridAim(bed.state, bed.ctx, hostOf(bed.state, bed.ctx), put(bed, LANCER, along, 0), plain);
    };
    expect(asked(m.ramFrom)).toEqual({ x: -1, y: 0 });
    expect(asked(m.ramTo)).toEqual({ x: -1, y: 0 });
    expect(asked(m.ramTo + m.ramSide)).toBe(plain);
    expect(asked(m.ramFrom - m.ramSide / 2)).toBe(plain);
  });
});

describe('Geometric Formation: the Acolytes\' file', () => {
  it('gives an Acolyte no axis of a bolt or a ram: its part is the file (l.605)', () => {
    const bed = bedAt();
    const e = put(bed, ACOLYTE, midRam(), 0);
    const plain = { x: Math.SQRT1_2, y: Math.SQRT1_2 };
    expect(gridAim(bed.state, bed.ctx, hostOf(bed.state, bed.ctx), e, plain)).toBe(plain);
    expect(e.ai['formation']).toBeUndefined();
  });

  /** The card's spacing of a file's bodies, by its sentence. */
  const fileGap = (): number => Number(/([\d.]+) L apart along the grid bearing/.exec(raw('When'))![1]);
  /** The bearing the files of these scenes march on: down the floor's x. */
  const WEST = GRID_AXES.find((a) => a.x < 0)!;
  const dist = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);
  /** The word is the director's: the rule never writes it, and a body it let go keeps it as it was born with it. */
  const hasWord = (e: Enemy): boolean => e.ai[FILE_KEY] !== undefined;
  const brackets = (bed: Bed): Hazard[] => bed.state.hazards.filter((h) => h.own['hand'] === BRACKET && h.phase !== 'spent');

  /**
   * A file of `n` bodies, the first at (dx, dy) from the rider and each next one the card's spacing behind
   * it, with the file's word in each bag as the side that sends a file writes it at the body's birth.
   */
  function file(bed: Bed, id: number, n: number, dx: number, dy: number, bearing: Vec = WEST, name: string = ACOLYTE): Enemy[] {
    const out: Enemy[] = [];
    for (let i = 0; i < n; i++) {
      const e = put(bed, name, dx - bearing.x * fileGap() * i, dy - bearing.y * fileGap() * i);
      e.ai[FILE_KEY] = { id, x: bearing.x, y: bearing.y };
      out.push(e);
    }
    return out;
  }

  /** A row of the floor that a file can march down with the rider never within the release length of it. */
  const clearRow = (): number => fileRelease() + fileGap();
  /** How far east of the rider a file begins: in view, and a march away from him. */
  const east = (bed: Bed): number => bed.state.view.w / 4;

  it('reads its release length, its count of bodies and its gait from the card, each by its sentence (l.605, l.608)', () => {
    expect(fileRelease()).toBe(Number(/within ([\d.]+) L of rider/.exec(raw('Strike'))![1]));
    expect(COUNT_WORDS[fileMost()]).toBe(/up to (\w+) bodies per file/.exec(raw('When'))![1]);
    expect(fileMost()).toBeGreaterThan(1);
    expect(fileGait()).toBe(/Column marches at (\w+)/.exec(raw('Strike'))![1]);
  });

  it('a file\'s word on a level of another land marches no body and lays no bracket; on its own land it does (ruleland.ts, the PICK; l.517)', () => {
    const far = makeBed();
    const stray = file(far, 1, fileMost(), east(far), clearRow());
    far.step(graceTicks(far));
    for (const e of stray) expect(marchingIn(e)).toBe(-1);
    expect(far.state.hazards.filter((h) => h.own['hand'] === BRACKET)).toEqual([]);
    const near = bedAt();
    const home = file(near, 1, fileMost(), east(near), clearRow());
    // Two ticks: the bracket comes on the first tick after a member came into view.
    near.step(2);
    for (const e of home) expect(marchingIn(e)).toBe(1);
    expect(brackets(near).length).toBe(1);
  });

  it('marches the file straight down its bearing at the card\'s gait, its spacing kept, with no card begun (l.605, l.606, l.608)', () => {
    const bed = bedAt();
    const all = file(bed, 1, fileMost(), east(bed), clearRow());
    const free = put(bed, ACOLYTE, east(bed), -clearRow());
    const from = all.map((e) => ({ ...e.pos }));
    const n = graceTicks(bed) * 2;
    const stride = hostOf(bed.state, bed.ctx).stride(all[0]!, fileGait());
    bed.step(n, () => {
      for (const e of all) {
        expect(marchingIn(e)).toBe(1);
        expect(keysOf(e).st).toBe('move');
        expect({ x: keysOf(e).fx, y: keysOf(e).fy }).toEqual(WEST);
        expect(e.vel.x).toBeCloseTo(WEST.x * stride * bed.ctx.data.stepHz);
        expect(e.vel.y).toBeCloseTo(0);
      }
    });
    all.forEach((e, i) => {
      expect(e.pos.y).toBe(from[i]!.y);
      expect(e.pos.x).toBeCloseTo(from[i]!.x + WEST.x * stride * n);
    });
    for (let i = 1; i < all.length; i++) expect(dist(all[i]!.pos, all[i - 1]!.pos)).toBeCloseTo(fileGap());
    // A body of the same roster with no word chases the rider as ever: off its row.
    expect(marchingIn(free)).toBe(-1);
    expect(Math.abs(free.pos.y - bed.state.rider.pos.y)).toBeLessThan(clearRow());
    expect(formationInPlay(bed.state)).toBe(1);
  });

  it('keeps each body\'s own touch through the march, once its grace is over (l.608)', () => {
    const bed = bedAt();
    const all = file(bed, 1, fileMost(), east(bed), clearRow());
    bed.step(graceTicks(bed));
    for (const e of all) expect(e.contact).toBe(false);
    bed.step(2);
    for (const e of all) {
      expect(marchingIn(e)).toBe(1);
      expect(e.contact).toBe(true);
    }
  });

  it('lays a bracket that hurts nothing round the file through its arrival grace, and takes it away after (l.606, l.609)', () => {
    const bed = bedAt();
    const all = file(bed, 1, fileMost(), east(bed), clearRow());
    // The module notes a body's first tick in view as that body's tick begins: the rule sees it one tick on.
    bed.step(1);
    expect(brackets(bed)).toHaveLength(0);
    bed.step(1);
    const h = bracketOf(bed.state, 1)!;
    expect(h).toBeDefined();
    expect(h.ownerId).toBe(all[0]!.id);
    expect(h.effect).toBe('none');
    expect(h.own['effect']).toBe('none');
    expect(h.own['rule']).toBe(FORMATION_RULE);
    expect(h.class).toBe(NEUTRAL_CLASS);
    expect(h.raw).toBe(0);
    expect(h.phase).toBe('tell');
    expect(h.liveAt).toBeGreaterThan(bed.state.clock.tick + bed.ctx.data.stepHz * bed.ctx.data.stepHz);
    expect(h.attack).toBe(FORMATION_RULE);
    const first = all[0]!;
    const last = all[all.length - 1]!;
    bed.step(graceTicks(bed) - 2, () => {
      expect(h.phase).toBe('tell');
      // Round the file as it stood when the tick began: the rule looks before the bodies move.
      expect(h.shape).toEqual({ kind: 'capsule', x0: first.prev.x, y0: first.prev.y, x1: last.prev.x, y1: last.prev.y, r: first.radius });
    });
    expect(brackets(bed)).toHaveLength(1);
    bed.step(2);
    expect(h.phase).toBe('spent');
    expect(h.own['out']).toBe('faded');
    expect(brackets(bed)).toHaveLength(0);
    // The file marches on with no bracket, and no second one is laid.
    bed.step(graceTicks(bed));
    for (const e of all) expect(marchingIn(e)).toBe(1);
    expect(brackets(bed)).toHaveLength(0);
  });

  it('lets the whole file go when a member comes within the release length of the rider, and not before (l.608)', () => {
    const bed = bedAt();
    const all = file(bed, 1, fileMost(), east(bed), 0);
    const rider = bed.state.rider.pos;
    const limit = bed.ctx.data.stepHz * bed.ctx.data.stepHz;
    bed.step(1);
    expect(marchingIn(all[0]!)).toBe(1);
    let i = 0;
    for (; i < limit; i++) {
      bed.step(1);
      if (marchingIn(all[0]!) !== 1) break;
      // Where the rule saw the bodies on this tick: it looks before they move.
      for (const e of all) expect(dist(e.prev, rider)).toBeGreaterThan(fileRelease());
    }
    expect(i).toBeLessThan(limit);
    // The first body stood within the length when the tick began; the bodies behind it did not.
    expect(dist(all[0]!.prev, rider)).toBeLessThanOrEqual(fileRelease());
    expect(dist(all[1]!.prev, rider)).toBeGreaterThan(fileRelease());
    for (const e of all) {
      expect(marchingIn(e)).toBe(-1);
      expect(hasWord(e)).toBe(true);
    }
    expect(formationInPlay(bed.state)).toBe(0);
    expect(brackets(bed)).toHaveLength(0);
  });

  it('lets a file go that comes level with the rider on a row beyond the release length (PICK at l.608)', () => {
    const bed = bedAt();
    const stride = hostOf(bed.state, bed.ctx).stride(put(bed, ACOLYTE, 0, clearRow() * 2), fileGait());
    const all = file(bed, 1, fileMost(), stride * graceTicks(bed) / 2, clearRow());
    const rider = bed.state.rider.pos;
    bed.step(2);
    const h = bracketOf(bed.state, 1)!;
    let i = 0;
    for (; i < graceTicks(bed); i++) {
      bed.step(1);
      if (marchingIn(all[0]!) !== 1) break;
      expect(all[0]!.prev.x).toBeGreaterThan(rider.x);
    }
    expect(i).toBeLessThan(graceTicks(bed));
    expect(all[0]!.prev.x).toBeLessThanOrEqual(rider.x);
    for (const e of all) {
      expect(dist(e.prev, rider)).toBeGreaterThan(fileRelease());
      expect(marchingIn(e)).toBe(-1);
      expect(hasWord(e)).toBe(true);
    }
    expect(h.own['out']).toBe('past');
  });

  it('lets the whole file go when a member is hit, and when a member is killed (l.608)', () => {
    for (const kill of [false, true]) {
      const bed = bedAt();
      const all = file(bed, 1, fileMost(), east(bed), clearRow());
      bed.step(2);
      const h = bracketOf(bed.state, 1)!;
      const hit = all[all.length - 1]!;
      if (kill) enemies.kill(bed.state, bed.ctx, hit.id, null);
      else expect(enemies.damage(bed.state, bed.ctx, { enemyId: hit.id, amount: hit.hp / 2, weapon: bed.state.meta.start.loadout.starter, crit: false }).killed).toBe(false);
      bed.step(1);
      for (const e of all) {
        expect(marchingIn(e), String(kill)).toBe(-1);
        expect(hasWord(e), String(kill)).toBe(true);
      }
      expect(h.phase).toBe('spent');
      expect(h.own['out']).toBe('hit');
      expect(formationInPlay(bed.state)).toBe(0);
      // Let go, the bodies that live chase the rider: off the file's row.
      const row = all[0]!.pos.y;
      bed.step(graceTicks(bed) * 2);
      for (const e of all) if (!e.gone) expect(Math.abs(e.pos.y - bed.state.rider.pos.y)).toBeLessThan(Math.abs(row - bed.state.rider.pos.y));
      // A body let go is never marched again, though its word stays.
      for (const e of all) expect(marchingIn(e), String(kill)).toBe(-1);
      expect(formationInPlay(bed.state)).toBe(0);
    }
  });

  it('knows a hit by the health it saw last: a body mended since is let go by the next hit (l.608)', () => {
    const bed = bedAt();
    const all = file(bed, 1, fileMost(), east(bed), clearRow());
    const e = all[0]!;
    e.hp = e.maxHp / 2;
    bed.step(1);
    e.hp = e.maxHp;
    bed.step(1);
    expect(marchingIn(e)).toBe(1);
    e.hp -= e.maxHp / 4;
    bed.step(1);
    for (const o of all) expect(marchingIn(o)).toBe(-1);
  });

  it('holds the bracket until the last body\'s grace is over, for a file that comes into view body by body (l.606)', () => {
    const bed = bedAt();
    const all = file(bed, 1, fileMost(), bed.state.view.w / 2, clearRow());
    const first = all[0]!;
    const last = all[all.length - 1]!;
    const limit = bed.ctx.data.stepHz * bed.ctx.data.stepHz;
    bed.step(2);
    expect(first.onScreenTick).toBeGreaterThanOrEqual(0);
    expect(last.onScreenTick).toBeLessThan(0);
    const h = bracketOf(bed.state, 1)!;
    expect(h).toBeDefined();
    let i = 0;
    for (; i < limit && h.phase !== 'spent'; i++) bed.step(1);
    expect(i).toBeLessThan(limit);
    expect(last.onScreenTick).toBeGreaterThan(first.onScreenTick);
    // Spent by the rule's look on the tick the last body's grace is over.
    expect(bed.state.clock.tick).toBe(last.onScreenTick + graceTicks(bed));
    expect(h.own['out']).toBe('faded');
    for (const e of all) expect(marchingIn(e)).toBe(1);
  });

  it('holds the bracket through the ticks a body of the file is held inside its grace (l.606; the manager\'s BUILD-57, point 10 (c))', () => {
    const bed = bedAt();
    const all = file(bed, 1, fileMost(), east(bed), clearRow());
    const last = all[all.length - 1]!;
    bed.step(2);
    const h = bracketOf(bed.state, 1)!;
    expect(h).toBeDefined();
    for (const e of all) expect(e.onScreenTick).toBe(last.onScreenTick);
    // A Freeze as the weapons write it (Enemy.stunUntil), laid on one body inside the file's grace: a tick
    // the body is held is no tick of its grace, and the frame's one reading (Host.graceOver) is the rule's.
    const held = graceTicks(bed);
    last.stunUntil = bed.state.clock.tick + 1 + held;
    const limit = bed.ctx.data.stepHz * bed.ctx.data.stepHz;
    let i = 0;
    for (; i < limit && h.phase !== 'spent'; i++) bed.step(1);
    expect(i).toBeLessThan(limit);
    // Spent by the rule's look on the tick the held body's grace is over: as many ticks late as it was held.
    expect(bed.state.clock.tick).toBe(last.onScreenTick + graceTicks(bed) + held);
    expect(h.own['out']).toBe('faded');
    for (const e of all) expect(marchingIn(e)).toBe(1);
  });

  it('marches no body whose word is not whole, and stumbles on none (l.605)', () => {
    const bed = bedAt();
    const e = put(bed, ACOLYTE, east(bed), clearRow());
    e.ai[FILE_KEY] = { id: 1 };
    bed.step(2);
    expect(marchingIn(e)).toBe(-1);
    expect(formationInPlay(bed.state)).toBe(0);
    expect(Math.abs(e.pos.y - bed.state.rider.pos.y)).toBeLessThan(clearRow());
  });

  it('lets the whole file go when a member\'s footing is blocked (l.608)', () => {
    const bed = bedAt();
    const all = file(bed, 1, fileMost(), east(bed), clearRow());
    const first = all[0]!;
    bed.step(2);
    expect(marchingIn(first)).toBe(1);
    const h = bracketOf(bed.state, 1)!;
    bed.state.field.solids = [{ id: 0, class: 'small', shape: solidCircle(first.pos.x + WEST.x * (first.radius + first.radius), first.pos.y, first.radius / 2) }];
    for (let i = 0; i < bed.ctx.data.stepHz && marchingIn(first) === 1; i++) bed.step(1);
    for (const e of all) {
      expect(marchingIn(e)).toBe(-1);
      expect(hasWord(e)).toBe(true);
    }
    expect(h.own['out']).toBe('blocked');
  });

  it('counts each marching file on the rule\'s cap, and marches no file beyond it (l.605, l.533)', () => {
    const bed = bedAt();
    const cap = ruleCap(bed.state, bed.ctx, CAP);
    const rows = Array.from({ length: cap + 1 }, (_, i) => clearRow() + i * fileGap() * 2);
    const files = rows.slice(0, cap).map((row, i) => file(bed, i + 1, 1, east(bed), row));
    bed.step(1);
    expect(formationInPlay(bed.state)).toBe(cap);
    const over = file(bed, cap + 1, fileMost(), east(bed), rows[cap]!);
    bed.step(1);
    files.forEach((f, i) => expect(marchingIn(f[0]!)).toBe(i + 1));
    for (const e of over) {
      expect(marchingIn(e)).toBe(-1);
      expect(hasWord(e)).toBe(true);
    }
    expect(formationInPlay(bed.state)).toBe(cap);
    expect(brackets(bed)).toHaveLength(cap);
    // A Cantor on an axis of the rider with the cap full of files: once taught, its plain aim (l.609).
    const cantor = put(bed, CANTOR, -midBolt(), formationMeasures().boltSide / 2);
    expect(untilTell(bed, cantor, seek(bed))).toBeGreaterThan(0);
    expect(isAxis(locked(cantor))).toBe(false);
    // A file that was denied stays denied: its bodies chase by then, and a place freed later is not theirs.
    for (const f of files) enemies.kill(bed.state, bed.ctx, f[0]!.id, null);
    bed.step(2);
    expect(formationInPlay(bed.state, cantor.id)).toBe(0);
    for (const e of over) expect(marchingIn(e)).toBe(-1);
  });

  it('marches one file at a time while a lesson\'s beat runs, and as many as the cap holds after it (l.605)', () => {
    for (const lesson of [true, false]) {
      const bed = bedAt();
      expect(ruleCap(bed.state, bed.ctx, CAP)).toBeGreaterThan(1);
      if (lesson) lessonOn(bed);
      const a = file(bed, 1, fileMost(), east(bed), clearRow());
      const b = file(bed, 2, fileMost(), east(bed), -clearRow());
      bed.step(1);
      for (const e of a) expect(marchingIn(e)).toBe(1);
      for (const e of b) expect(marchingIn(e), String(lesson)).toBe(lesson ? -1 : 2);
      expect(formationInPlay(bed.state)).toBe(lesson ? 1 : 2);
    }
  });

  it('marches no file of more bodies than the card\'s count, of another body, or off the floor\'s axes (l.605, l.517)', () => {
    const bed = bedAt();
    const long = file(bed, 1, fileMost() + 1, east(bed) / 2, clearRow());
    const cantors = file(bed, 2, 1, east(bed), -clearRow(), WEST, CANTOR);
    // A file of two kinds of body, and a file of two bearings: neither is a file of the card.
    const mixed = [...file(bed, 4, 1, east(bed), clearRow() * 3), ...file(bed, 4, 1, east(bed) + fileGap(), clearRow() * 3, WEST, CANTOR)];
    const north = GRID_AXES.find((a) => a.y < 0)!;
    const split = [...file(bed, 5, 1, east(bed), -clearRow() * 2), ...file(bed, 5, 1, east(bed) + fileGap(), -clearRow() * 2, north)];
    const skew = Math.SQRT1_2;
    const slant = file(bed, 3, 1, east(bed), clearRow() * 2, { x: -skew, y: -skew });
    bed.step(1);
    for (const e of [...long, ...cantors, ...slant, ...mixed, ...split]) {
      expect(marchingIn(e)).toBe(-1);
      expect(hasWord(e)).toBe(true);
    }
    expect(formationInPlay(bed.state)).toBe(0);
    expect(brackets(bed)).toHaveLength(0);
  });

  it('takes a body that joins a marching file while the count holds, and lets a body beyond it go alone (l.605)', () => {
    const bed = bedAt();
    const all = file(bed, 1, fileMost() - 1, east(bed), clearRow());
    bed.step(1);
    const last = all[all.length - 1]!;
    let row = 0;
    const join = (name: string = ACOLYTE, bearing: Vec = WEST): Enemy => {
      row += 1;
      const e = bed.put(idOf(bed, name), 'regular', { x: last.pos.x - WEST.x * fileGap(), y: last.pos.y + fileGap() * row });
      e.ai[FILE_KEY] = { id: 1, x: bearing.x, y: bearing.y };
      return e;
    };
    // Another body, and a body of another bearing, are let go alone; the file marches on.
    const other = join(CANTOR);
    const turned = join(ACOLYTE, GRID_AXES.find((a) => a.y < 0)!);
    bed.step(1);
    for (const e of [other, turned]) {
      expect(marchingIn(e)).toBe(-1);
      expect(hasWord(e)).toBe(true);
    }
    for (const e of all) expect(marchingIn(e)).toBe(1);
    const third = join();
    bed.step(1);
    expect(marchingIn(third)).toBe(1);
    const fourth = join();
    bed.step(1);
    expect(marchingIn(fourth)).toBe(-1);
    expect(hasWord(fourth)).toBe(true);
    for (const e of [...all, third]) expect(marchingIn(e)).toBe(1);
    expect(formationInPlay(bed.state)).toBe(1);
    // A body the file refused stays refused, whatever becomes of the file: with every other body of the
    // number taken off the field with no death (the module's far removal), it is no file of its own.
    for (const e of [...all, third, other, turned]) enemies.remove(bed.state, bed.ctx, e.id, 'silent');
    bed.step(2);
    expect(marchingIn(fourth)).toBe(-1);
    expect(formationInPlay(bed.state)).toBe(0);
  });

  /** The rule's words for the sound that the bed has heard, and each one's key as the sound joins it. */
  const words = (bed: Bed): BeatEvent[] => bed.events.filter((ev): ev is BeatEvent => ev.type === 'attackBeat' && ev.attack === FORMATION_RULE);
  const spent = (h: Hazard): boolean => h.phase === 'spent';
  /** A bracket's middle. */
  const mid = (h: Hazard): Vec => (h.shape.kind === 'capsule' ? { x: (h.shape.x0 + h.shape.x1) / 2, y: (h.shape.y0 + h.shape.y1) / 2 } : { x: Number.NaN, y: Number.NaN });
  const keyOf = (ev: BeatEvent): string => [ev.body, ev.attack, ev.beat].join(SOUND_KEY_JOIN);
  /** The march's cue: the one cue of the data whose line is an attack beat of this rule. */
  const marchCue = (): string => {
    const cues = Object.keys(soundTriggers.cues).filter((cue) => soundTriggerLines(cue).some((l) => l.trigger === 'attackBeat' && l.key.split(SOUND_KEY_JOIN)[1] === FORMATION_RULE));
    expect(cues).toHaveLength(1);
    return cues[0]!;
  };

  it('says the bracket\'s tell once, on the tick it is laid, by the key the data starts the march\'s loop on (contract 3, V1; SOUND.md l.483)', () => {
    const bed = bedAt();
    const all = file(bed, 1, fileMost(), east(bed), clearRow());
    bed.step(1);
    expect(words(bed)).toEqual([]);
    bed.step(1);
    const h = bracketOf(bed.state, 1)!;
    const first = all[0]!;
    const last = all[all.length - 1]!;
    // The bracket's middle, where the rule saw its first and its last body on this tick: it looks before the bodies move.
    const middle = { x: (first.prev.x + last.prev.x) / 2, y: (first.prev.y + last.prev.y) / 2 };
    expect(words(bed)).toEqual([{ type: 'attackBeat', id: first.id, hazard: h.id, body: first.body, attack: FORMATION_RULE, class: 'none', beat: 'tell', pos: middle, tick: bed.state.clock.tick }]);
    expect(middle).toEqual(mid(h));
    expect(dist(middle, first.prev)).toBeGreaterThan(fileGap() / 2);
    expect(first.body).toBe(idOf(bed, ACOLYTE));
    expect(h.ownerId).toBe(first.id);
    expect(soundCueIsLoop(marchCue())).toBe(true);
    expect(soundTriggerLines(marchCue()).filter((l) => l.trigger === 'attackBeat').map((l) => l.key)).toEqual([keyOf(words(bed)[0]!)]);
    // Through the bracket's life no second word.
    bed.step(graceTicks(bed) - 2);
    expect(brackets(bed)).toHaveLength(1);
    expect(words(bed)).toHaveLength(1);
  });

  it('says the end once when the bracket fades, by the key the data ends the loop on, and nothing more when the file is let go later (PICK at l.606, l.608)', () => {
    const bed = bedAt();
    const all = file(bed, 1, fileMost(), east(bed), 0);
    bed.step(2);
    const h = bracketOf(bed.state, 1)!;
    const told = words(bed)[0]!;
    let i = 0;
    for (; !spent(h) && i < graceTicks(bed) * 2; i++) {
      bed.step(1);
      expect(words(bed).length).toBe(spent(h) ? 2 : 1);
    }
    expect(h.own['out']).toBe('faded');
    const ended = words(bed)[1]!;
    const first = all[0]!;
    // Where the bracket last stood: the tick before, round the bodies as that tick began.
    expect(ended).toEqual({ ...told, beat: 'end', pos: mid(h), tick: bed.state.clock.tick });
    expect(dist(ended.pos, told.pos)).toBeGreaterThan(fileGap());
    expect(soundEndLines(marchCue()).filter((l) => l.trigger === 'attackBeat').map((l) => l.key)).toEqual([keyOf(ended)]);
    // The file marches on to the rider and is let go there: no bracket stands, no word is said.
    const limit = bed.ctx.data.stepHz * bed.ctx.data.stepHz;
    for (i = 0; marchingIn(first) === 1 && i < limit; i++) bed.step(1);
    expect(marchingIn(first)).toBe(-1);
    bed.step(graceTicks(bed));
    expect(words(bed)).toHaveLength(2);
  });

  it('says the end once when a file under its bracket is let go: by a hit, by a death, by the rider coming near (l.608)', () => {
    for (const how of ['hit', 'kill', 'near'] as const) {
      const bed = bedAt();
      const all = file(bed, 1, fileMost(), how === 'near' ? fileRelease() + fileGap() / 2 : east(bed), 0);
      bed.step(2);
      const h = bracketOf(bed.state, 1)!;
      const told = words(bed)[0]!;
      expect(told.beat, how).toBe('tell');
      const last = all[all.length - 1]!;
      if (how === 'kill') enemies.kill(bed.state, bed.ctx, last.id, null);
      if (how === 'hit') enemies.damage(bed.state, bed.ctx, { enemyId: last.id, amount: last.hp / 2, weapon: bed.state.meta.start.loadout.starter, crit: false });
      let i = 0;
      // A death is heard as it falls; the bed takes the word with its next tick.
      do bed.step(1); while (!spent(h) && ++i < graceTicks(bed));
      expect(h.own['out'], how).toBe(how === 'near' ? 'near' : 'hit');
      expect(words(bed), how).toHaveLength(2);
      const ended = words(bed)[1]!;
      expect({ ...ended, pos: null }, how).toEqual({ ...told, beat: 'end', pos: null, tick: bed.state.clock.tick - (how === 'kill' ? 1 : 0) });
      expect(ended.pos, how).toEqual(mid(h));
      bed.step(graceTicks(bed) * 2);
      expect(words(bed), how).toHaveLength(2);
    }
  });

  it('says the end by a body that marched when the one the bracket was laid for is killed (l.608)', () => {
    const bed = bedAt();
    const all = file(bed, 1, fileMost(), east(bed), clearRow());
    bed.step(2);
    const h = bracketOf(bed.state, 1)!;
    const head = all[0]!;
    enemies.kill(bed.state, bed.ctx, head.id, null);
    // The frame spent the bracket with its body, before the rule heard of the death: the rule's word of
    // the release is written on it as the end is said.
    expect(h.phase).toBe('spent');
    expect(h.own['out']).toBe('hit');
    for (const e of all) expect(marchingIn(e)).toBe(-1);
    bed.step(1);
    const said = words(bed);
    expect(said.map((ev) => ev.beat)).toEqual(['tell', 'end']);
    expect(said[1]!.id).toBe(head.id);
    expect(said[1]!.hazard).toBe(h.id);
    expect(said[1]!.body).toBe(head.body);
    expect(said[1]!.pos).toEqual(mid(h));
  });

  it('says the end of a bracket whose own body leaves the field with no death, on that tick, and the file\'s next bracket says its own pair (LandRule.spent; l.606)', () => {
    const bed = bedAt();
    const all = file(bed, 1, fileMost(), east(bed), clearRow());
    bed.step(2);
    const h = bracketOf(bed.state, 1)!;
    const head = all[0]!;
    expect(h.ownerId).toBe(head.id);
    // The far removal's way (index.ts, cleanUp): no death, so the rule hears of none (LandRule.died).
    enemies.remove(bed.state, bed.ctx, head.id, 'silent');
    expect(h.phase).toBe('spent');
    expect(h.own['out']).toBeUndefined();
    const at = bed.state.clock.tick;
    enemies.cleanUp(bed.state, bed.ctx);
    expect(bed.state.hazards).not.toContain(h);
    expect(h.own['out']).toBe('gone');
    // The bodies left march on (no release of l.608 has come), under a new bracket while a grace runs.
    for (const e of all.slice(1)) expect(marchingIn(e)).toBe(1);
    bed.step(1);
    const said = words(bed);
    expect(said.slice(0, 2).map((ev) => ev.beat)).toEqual(['tell', 'end']);
    expect(said[1]).toEqual({ ...said[0]!, beat: 'end', pos: mid(h), tick: at });
    expect(said[1]!.body).toBe(head.body);
    const next = bracketOf(bed.state, 1)!;
    expect(next.id).not.toBe(h.id);
    bed.step(graceTicks(bed));
    expect(spent(next)).toBe(true);
    expect(words(bed).map((ev) => [ev.beat, ev.hazard])).toEqual([['tell', h.id], ['end', h.id], ['tell', next.id], ['end', next.id]]);
  });

  it('says the end of a bracket another hand spent, on that tick, its bodies marching on (LandRule.spent, O771)', () => {
    const bed = bedAt();
    const all = file(bed, 1, fileMost(), east(bed), clearRow());
    bed.step(2);
    const h = bracketOf(bed.state, 1)!;
    h.phase = 'spent';
    const at = bed.state.clock.tick;
    enemies.cleanUp(bed.state, bed.ctx);
    expect(h.own['out']).toBe('gone');
    for (const e of all) expect(marchingIn(e)).toBe(1);
    bed.step(1);
    const said = words(bed).filter((ev) => ev.hazard === h.id);
    expect(said.map((ev) => ev.beat)).toEqual(['tell', 'end']);
    expect(said[1]).toEqual({ ...said[0]!, beat: 'end', pos: mid(h), tick: at });
  });

  it('says one end for a file, however many of its bodies die on a tick (l.608)', () => {
    const bed = bedAt();
    const all = file(bed, 1, fileMost(), east(bed), clearRow());
    bed.step(2);
    // The first body's death takes the bracket; the second finds it in the list still, spent.
    enemies.kill(bed.state, bed.ctx, all[0]!.id, null);
    enemies.kill(bed.state, bed.ctx, all[1]!.id, null);
    bed.step(graceTicks(bed));
    expect(words(bed).map((ev) => ev.beat)).toEqual(['tell', 'end']);
  });

  it('says no end for a file that had no bracket, though another file\'s spent bracket is in the list (l.606, l.608)', () => {
    const bed = bedAt();
    // One file out of view to the east, with no bracket; one in view under its bracket.
    const unseen = file(bed, 1, fileMost(), bed.state.view.w, clearRow());
    const seen = file(bed, 2, fileMost(), east(bed), clearRow() + fileGap() * 2);
    bed.step(2);
    expect(brackets(bed)).toHaveLength(1);
    const h = bracketOf(bed.state, 2)!;
    for (const e of unseen) expect(marchingIn(e)).toBe(1);
    enemies.kill(bed.state, bed.ctx, seen[0]!.id, null);
    enemies.kill(bed.state, bed.ctx, unseen[0]!.id, null);
    for (const e of unseen) expect(marchingIn(e)).toBe(-1);
    bed.step(graceTicks(bed));
    expect(words(bed).map((ev) => [ev.beat, ev.hazard])).toEqual([['tell', h.id], ['end', h.id]]);
  });

  it('names in both words the body the bracket was laid for, whichever body the list holds first (events.ts, attackBeat)', () => {
    const bed = bedAt();
    // The file's last body first in the list, its first body after it.
    const [tail] = file(bed, 1, 1, east(bed) + fileGap(), clearRow());
    const [head] = file(bed, 1, 1, east(bed), clearRow());
    expect(tail!.id).toBeLessThan(head!.id);
    bed.step(2);
    const h = bracketOf(bed.state, 1)!;
    expect(h.ownerId).toBe(head!.id);
    enemies.kill(bed.state, bed.ctx, tail!.id, null);
    bed.step(1);
    expect(h.own['out']).toBe('hit');
    const said = words(bed);
    expect(said.map((ev) => [ev.beat, ev.id, ev.hazard])).toEqual([['tell', head!.id, h.id], ['end', head!.id, h.id]]);
    expect(said[1]!.pos).toEqual(mid(h));
  });

  it('says no second end when a body dies on the tick its file\'s bracket faded (l.606, l.608)', () => {
    const bed = bedAt();
    const all = file(bed, 1, fileMost(), east(bed), clearRow());
    bed.step(2);
    const h = bracketOf(bed.state, 1)!;
    const fades = Math.max(...all.map((e) => e.onScreenTick)) + graceTicks(bed);
    bed.step(fades - 1 - bed.state.clock.tick);
    expect(h.phase).toBe('tell');
    // The tick of the fade, by hand: the bodies move, a body dies before the spent leave the list.
    bed.state.clock.tick += 1;
    enemies.move(bed.state, bed.ctx);
    expect(h.own['out']).toBe('faded');
    expect(bed.state.hazards).toContain(h);
    for (const e of all) expect(marchingIn(e)).toBe(1);
    enemies.kill(bed.state, bed.ctx, all[1]!.id, null);
    for (const e of all) expect(marchingIn(e)).toBe(-1);
    enemies.cleanUp(bed.state, bed.ctx);
    bed.step(graceTicks(bed));
    expect(words(bed).map((ev) => ev.beat)).toEqual(['tell', 'end']);
    expect(words(bed)[1]!.tick).toBe(fades);
  });

  it('says nothing for a file that is denied, for one never in view, and on a level of another land (l.605, l.606, l.517)', () => {
    const bed = bedAt();
    const cap = ruleCap(bed.state, bed.ctx, CAP);
    // Out of view to the east: the files march, no body is seen, no bracket is laid.
    const off = bed.state.view.w;
    for (let i = 0; i < cap; i++) file(bed, i + 1, 1, off, clearRow() + i * fileGap() * 2);
    const over = file(bed, cap + 1, fileMost(), east(bed), clearRow() + cap * fileGap() * 2);
    bed.step(graceTicks(bed));
    expect(formationInPlay(bed.state)).toBe(cap);
    for (const e of over) expect(marchingIn(e)).toBe(-1);
    expect(brackets(bed)).toHaveLength(0);
    expect(words(bed)).toEqual([]);
    const far = makeBed();
    file(far, 1, fileMost(), east(far), clearRow());
    far.step(graceTicks(far));
    expect(words(far)).toEqual([]);
  });
});

describe('Geometric Formation: the file the director sends (the two sides together)', () => {
  it('names the word in a body\'s bag as the director does', () => {
    expect(SENT_KEY).toBe(FILE_KEY);
  });

  it('marches the first file of the waves from its birth to its release: straight, body by body into view, under its bracket (l.605 to l.609)', () => {
    const data = wavesBed().sim.data;
    const level = levels.flatMap((land) => land.levels.map((l) => `LA${land.number}.${l.level}` as LevelId)).find((id) => fileBody(data, data.level(id)) !== null)!;
    expect(level.startsWith(LAND)).toBe(true);
    const bed = wavesBed({ start: { level } });
    const { state } = bed;
    const ctx = bed.sim.ctx;
    const limit = data.stepHz * data.stepHz;
    const sent = (): Enemy[] => state.enemies.filter((e) => e.ai[SENT_KEY] !== undefined);
    let i = 0;
    for (; i < limit && sent().length === 0; i++) bed.steps(1);
    expect(i).toBeLessThan(limit);

    // On the tick of its birth the file is the rule's: every body of it marches.
    const marched = sent().map((e) => marchingIn(e)).filter((n) => n > 0);
    expect(marched.length).toBeGreaterThan(0);
    const id = Math.min(...marched);
    const all = sent().filter((e) => marchingIn(e) === id);
    expect(all.length).toBeGreaterThan(1);
    expect(all.length).toBeLessThanOrEqual(fileMost());
    expect(formationInPlay(state)).toBeGreaterThan(0);
    const bearing = (({ x, y }) => ({ x, y }))(all[0]!.ai[SENT_KEY] as unknown as Vec);
    expect(isAxis(bearing)).toBe(true);
    const stride = hostOf(state, ctx).stride(all[0]!, fileGait());
    const hp = all.map((e) => e.hp);
    const words = all.map((e) => ({ ...(e.ai[SENT_KEY] as object) }));

    let bracket = 0;
    let j = 0;
    for (; j < limit; j++) {
      bed.steps(1);
      if (marchingIn(all[0]!) !== id) break;
      for (const e of all) {
        expect(marchingIn(e)).toBe(id);
        expect(e.gone).toBe(false);
        expect(e.pos.x - e.prev.x).toBeCloseTo(bearing.x * stride);
        expect(e.pos.y - e.prev.y).toBeCloseTo(bearing.y * stride);
      }
      for (let n = 1; n < all.length; n++) expect(Math.hypot(all[n]!.pos.x - all[n - 1]!.pos.x, all[n]!.pos.y - all[n - 1]!.pos.y)).toBeCloseTo(fileGapL(data));
      const h = bracketOf(state, id);
      if (h) {
        bracket += 1;
        expect(h.effect).toBe('none');
        expect(h.phase).toBe('tell');
      }
    }
    expect(j).toBeLessThan(limit);

    // It came into view body by body, the first first, under a bracket that stood until the last one's grace.
    for (let n = 1; n < all.length; n++) expect(all[n]!.onScreenTick).toBeGreaterThan(all[n - 1]!.onScreenTick);
    expect(all[0]!.onScreenTick).toBeGreaterThanOrEqual(0);
    expect(bracket).toBe(all[all.length - 1]!.onScreenTick + ctx.ticks(data.number('arrival_grace_s')) - all[0]!.onScreenTick - 1);

    // Let go whole, unhurt, each word as the director wrote it, for a cause the card or its PICK names:
    // near the rider, or level with him.
    all.forEach((e, n) => {
      expect(e.ai[SENT_KEY]).toEqual(words[n]);
      expect(marchingIn(e)).toBe(-1);
      expect(e.hp).toBe(hp[n]);
    });
    const rider = state.rider.pos;
    const near = all.some((e) => Math.hypot(e.prev.x - rider.x, e.prev.y - rider.y) <= fileRelease());
    const abreast = (rider.x - all[0]!.prev.x) * bearing.x + (rider.y - all[0]!.prev.y) * bearing.y <= 0;
    expect(near || abreast).toBe(true);
  });
});
