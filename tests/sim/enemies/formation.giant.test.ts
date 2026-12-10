// Geometric Formation on the giants of LA8 (R89, kit/REQUESTS.md; game-plan/ENEMIES-bosses.md l.612, LR74:
// "Giant Marble Acolyte and Giant Dawn Lancer (Geometric Formation)"; ENEMIES-behaviours.md l.234, the Giant
// Ram: "Carry its regular's applicable land rule"; l.605, the rule's When). A giant is a body of the boss's:
// the rule reaches it through the contract's call of the aim (EnemiesModule.landRuleAim, which the module's
// door hands on to the rule's `aim` in the list of rules) and no other way.
// THE BED: the real enemies' module, a giant made as the boss makes it (the contract's addEnemy, owner
// 'boss', form 'giant', an empty bag), the rule's `aim` asked as the door asks it, and a tell of the boss's
// own laid by the test. Every number is read from the data.
import { describe, expect, it, vi } from 'vitest';
import { addEnemy, addHazard, shapeBox, solidCircle } from '../../../src/sim/contract/index';
import type { DataId, Enemy, Hazard, Vec } from '../../../src/sim/contract/index';
import { proseNumber } from '../../../src/data/index';
import { hostOf } from '../../../src/sim/enemies/index';
import { BRACKET, formation, formationInPlay, formationMeasures, gridPart, inPattern, parallelLancers } from '../../../src/sim/enemies/formation';
import { ruleCap } from '../../../src/sim/enemies/landrule';
import { rulesAim, rulesEnded } from '../../../src/sim/enemies/rules';
import { makeBed } from './driver';
import type { Bed } from './driver';

/**
 * The time limit of one test of this file, in the machine's milliseconds (the lead's rule of Dec 4, 2026,
 * 1:22 AM MT: "at least 240,000 for a test that rides the real loop ...; none stands on vitest's own 5,000").
 * PICK (no line of the plan): the least the rule names. A limit of the clock only: no rule of the game reads it.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const LANCER = 'Giant Dawn Lancer';
const ACOLYTE = 'Giant Marble Acolyte';
const HOUND = 'Giant Gloam Hound';
const RAM = 'Giant Ram, inherited giant Telegraphed Charger move';
const HOOK = 'Giant Hook, inherited giant Swarmer move';
const LAND = 8;
const HOUND_LAND = 7;
const CAP = 'LandRule.GeometricFormationCap';

/** The range of the Giant Ram (ENEMIES-behaviours.md l.227, by the data's names of it). */
const reach = (): { lo: number; hi: number } => ({ lo: proseNumber('giant_ram_from_L'), hi: proseNumber('giant_ram_to_L') });

/** A bed on LA8: at the first level where the rule's own cap holds (l.523), or at the first level. */
function bedOn(later = true): Bed {
  const bed = makeBed();
  bed.state.meta.level = { ...bed.state.meta.level, land: LAND, level: 1 };
  if (!later) return bed;
  const own = bed.data.number(CAP);
  for (let level = 1; ruleCap(bed.state, bed.ctx, CAP) !== own; level++) bed.state.meta.level = { ...bed.state.meta.level, level };
  return bed;
}

/** The data id of a body of a land by its shown name, as the boss finds it (the catalogue's row). */
function idOf(bed: Bed, land: number, name: string): DataId {
  const code = bed.data.tables.rosters.find((l) => l.number === land)!.code;
  for (const group of Object.values(bed.data.tables.catalogue)) {
    for (const id of group.order) if (group.items[id]!['Land']?.raw === code && group.items[id]!['Shown name']?.raw === name) return id as DataId;
  }
  throw new Error(`no body "${name}" of land ${land}`);
}

/** A giant as the boss makes it (src/sim/boss/index.ts, the body of a fight), `off` from the rider. */
function giant(bed: Bed, name: string, off: Vec, land = LAND): Enemy {
  const rider = bed.state.rider.pos;
  const pos = { x: rider.x + off.x, y: rider.y + off.y };
  const hp = bed.state.view.w;
  return addEnemy(bed.state, {
    body: idOf(bed, land, name), role: 'Charger', hpClass: 'Boss', form: 'giant', owner: 'boss', pos, prev: { ...pos }, vel: { x: 0, y: 0 },
    radius: bed.data.number('enemy_giant_body_radius_L'), hurtRadius: bed.data.number('enemy_giant_hurt_radius_L'), hp, maxHp: hp,
    spawnTick: bed.state.clock.tick, onScreenTick: bed.state.clock.tick, targetable: true, contact: false, contactClass: 'Hit',
    slowMult: 1, stunUntil: 0, carriesGold: false, gone: false, status: {}, ai: {},
  });
}

/** The body's own unit bearing to the rider. */
function plainOf(bed: Bed, e: Enemy): Vec {
  const rider = bed.state.rider.pos;
  const len = Math.hypot(rider.x - e.pos.x, rider.y - e.pos.y);
  return { x: (rider.x - e.pos.x) / len, y: (rider.y - e.pos.y) / len };
}

/** The rule's say of a giant's aim, as the module's door asks it. */
const aim = (bed: Bed, e: Enemy, card = RAM, plain = plainOf(bed, e)): Vec | null => formation.aim(bed.state, bed.ctx, hostOf(bed.state, bed.ctx), e, card, plain);

/** A tell of the boss's own for its body (src/sim/boss/index.ts lays it so: owner 'boss', the body's number). */
function tell(bed: Bed, e: Enemy): Hazard {
  const never = Number.MAX_SAFE_INTEGER;
  // The boss writes what its body's card does now on the tick it tells one (E15, Enemy.act; index.ts, showFight).
  e.act = { state: 'tell', since: bed.state.clock.tick, until: never, card: RAM, dir: plainOf(bed, e) };
  return addHazard(bed.state, {
    ownerId: e.id, owner: 'boss', attack: 'Giant Ram', card: RAM, class: 'Heavy', phase: 'tell',
    shape: { kind: 'circle', x: e.pos.x, y: e.pos.y, r: e.radius }, liveAt: never, endAt: never, once: true, raw: 0, own: {}, tellAt: bed.state.clock.tick,
  });
}

/**
 * A Giant Ram as the boss lays it (src/sim/boss/index.ts, layLunge): the tell's hazard with its printed lane,
 * a box from the feet down `dir` (Hazard.mark, kind 'lane'). The lane's length and width are the bed's own
 * (the far end of the Ram's range, the body's radius): the rule reads which way the lane runs and no more.
 */
function ram(bed: Bed, e: Enemy, dir: Vec): Hazard {
  const h = tell(bed, e);
  const run = reach().hi;
  h.mark = { kind: 'lane', shape: shapeBox(e.pos.x, e.pos.y, e.pos.x + dir.x * run, e.pos.y + dir.y * run, e.radius), from: bed.state.clock.tick };
  return h;
}

/** One tick of the rule's own, as the module calls it once a tick before any body thinks (LandRule.tick). */
function ruleTick(bed: Bed): void {
  bed.state.clock.tick += 1;
  formation.tick!(bed.state, bed.ctx, hostOf(bed.state, bed.ctx));
}

/** A Ram the rule gave an axis and the boss told on the same tick, seen by the rule on the next: its tell's hazard. */
function told(bed: Bed, e: Enemy): Hazard {
  expect(aim(bed, e)).not.toBe(plainOf(bed, e));
  const h = tell(bed, e);
  ruleTick(bed);
  return h;
}

/** The end of a giant's attack as the boss says it (src/sim/boss/index.ts, ruleEnded): where the feet stand. */
const endOf = (e: Enemy, card = RAM): { at: Vec; dir: Vec; card: string; blocked: boolean } => ({ at: { x: e.pos.x, y: e.pos.y }, dir: { x: -1, y: 0 }, card, blocked: false });

/**
 * A Rise again as the boss plays it for its body (src/sim/boss/index.ts, `rest`): every hazard of the boss's
 * is spent and the body's act says no card from that tick (showFight: a rest reads as 'move').
 */
function rested(bed: Bed, e: Enemy): void {
  for (const h of bed.state.hazards) if (h.owner === 'boss' && h.ownerId === e.id) h.phase = 'spent';
  e.act = { state: 'move', since: bed.state.clock.tick, until: bed.state.clock.tick, card: '', dir: plainOf(bed, e) };
}

/** A place on the row of the rider, in the middle of the Giant Ram's range, a share of the rule's sideways bound off it. */
function onRow(share = 0.5): Vec {
  const r = reach();
  return { x: (r.lo + r.hi) / 2, y: formationMeasures().ramSide * share };
}

describe('Geometric Formation on the giants of LA8: who carries it', () => {
  it('the Giant Dawn Lancer has the Lancer\'s part of the grid (ENEMIES-bosses.md l.612)', () => {
    const bed = bedOn();
    expect(gridPart(bed.ctx, giant(bed, LANCER, onRow()))).toBe('ram');
  });

  it('the Giant Marble Acolyte has no part at its attack: a file is the waves\' own (l.605, "the waves\' rostered column budget")', () => {
    const bed = bedOn();
    expect(gridPart(bed.ctx, giant(bed, ACOLYTE, onRow()))).toBe(null);
  });

  it('a giant of another rule has no part of the grid (l.612)', () => {
    const bed = bedOn();
    expect(gridPart(bed.ctx, giant(bed, HOUND, onRow(), HOUND_LAND))).toBe(null);
  });
});

describe('Geometric Formation on the giants of LA8: the Giant Dawn Lancer\'s Ram', () => {
  it('with the rider within the sideways bound of its row, the Ram goes down the floor\'s axis and not at him (l.605)', () => {
    const bed = bedOn();
    const e = giant(bed, LANCER, onRow());
    const plain = plainOf(bed, e);
    expect(plain.y).not.toBe(0);
    expect(aim(bed, e, RAM, plain)).toEqual({ x: -1, y: 0 });
  });

  it('with the rider within the bound of its column, the Ram goes down that axis', () => {
    const bed = bedOn();
    const at = onRow();
    const e = giant(bed, LANCER, { x: at.y, y: at.x });
    expect(aim(bed, e)).toEqual({ x: 0, y: -1 });
  });

  it('with the rider off every axis by more than the bound, the plain Ram at once: a giant holds no card for the grid (l.609; l.227, "Boss loop sets rest")', () => {
    const bed = bedOn();
    const far = (reach().lo + reach().hi) / 2;
    const e = giant(bed, LANCER, { x: far, y: far });
    expect(far).toBeGreaterThan(formationMeasures().ramSide);
    const plain = plainOf(bed, e);
    expect(aim(bed, e, RAM, plain)).toBe(plain);
  });

  it('the axis is asked with the Giant Ram\'s own range: an axis the regular\'s Ram would not reach is taken (l.227, "from 1.65 to 4.50 L")', () => {
    const bed = bedOn();
    const r = reach();
    const m = formationMeasures();
    expect(r.hi).toBeGreaterThan(m.ramTo);
    const e = giant(bed, LANCER, { x: (m.ramTo + r.hi) / 2, y: m.ramSide / 2 });
    expect(aim(bed, e)).toEqual({ x: -1, y: 0 });
  });

  it('with the rider farther down the axis than the Giant Ram\'s range, the plain Ram', () => {
    const bed = bedOn();
    const r = reach();
    const e = giant(bed, LANCER, { x: r.hi + (r.hi - r.lo) / 8, y: formationMeasures().ramSide / 2 });
    const plain = plainOf(bed, e);
    expect(aim(bed, e, RAM, plain)).toBe(plain);
  });

  it('with a solid on the axis before the rider, the plain Ram (l.605, "legal"; l.227, "a passable straight path")', () => {
    const bed = bedOn();
    const e = giant(bed, LANCER, onRow());
    const rider = bed.state.rider.pos;
    bed.state.field.solids = [{ id: 0, class: 'small', shape: solidCircle((e.pos.x + rider.x) / 2, e.pos.y, e.radius / 4) }];
    const plain = plainOf(bed, e);
    expect(aim(bed, e, RAM, plain)).toBe(plain);
  });

  it('on a level of another land the rule has no say (ruleland.ts)', () => {
    const bed = bedOn();
    bed.state.meta.level = { ...bed.state.meta.level, land: HOUND_LAND };
    const e = giant(bed, LANCER, onRow());
    const plain = plainOf(bed, e);
    expect(aim(bed, e, RAM, plain)).toBe(plain);
  });

  it('the module\'s list of rules hands the giant\'s aim to the rule (rules.ts, rulesAim: the door\'s one line)', () => {
    const bed = bedOn();
    const e = giant(bed, LANCER, onRow());
    expect(rulesAim(bed.state, bed.ctx, hostOf(bed.state, bed.ctx), e, RAM, plainOf(bed, e))).toEqual({ x: -1, y: 0 });
  });

  it('the rule keeps its note of a giant under its own name in the body\'s bag and writes no other key of it', () => {
    const bed = bedOn();
    const e = giant(bed, LANCER, onRow());
    aim(bed, e);
    expect(Object.keys(e.ai)).toEqual(['formation']);
  });
});

describe('Geometric Formation on the giants of LA8: the giant\'s Ram in the rule\'s count', () => {
  it('an axis given whose card the boss then tells is a pattern in play, one place of the cap (l.605, "each announced or travelling axis ... Ram")', () => {
    const bed = bedOn();
    const e = giant(bed, LANCER, onRow());
    aim(bed, e);
    tell(bed, e);
    expect(inPattern(bed.state, e)).toBe(true);
    expect(formationInPlay(bed.state)).toBe(1);
    expect(formationInPlay(bed.state, e.id)).toBe(0);
  });

  it('an axis given whose card did not begin counts for nothing', () => {
    const bed = bedOn();
    const e = giant(bed, LANCER, onRow());
    aim(bed, e);
    expect(inPattern(bed.state, e)).toBe(false);
    expect(formationInPlay(bed.state)).toBe(0);
  });

  it('the pattern stands while the Ram travels: its hazard gone and no end said, it is one place of the cap still (l.605, "each announced or travelling axis Bolt or Ram, each through the end of its pattern")', () => {
    const bed = bedOn();
    const e = giant(bed, LANCER, onRow());
    const h = told(bed, e);
    h.phase = 'spent';
    expect(inPattern(bed.state, e)).toBe(true);
    expect(formationInPlay(bed.state)).toBe(1);
  });

  it('the pattern stands with its hazard off the list too', () => {
    const bed = bedOn();
    const e = giant(bed, LANCER, onRow());
    const h = told(bed, e);
    bed.state.hazards = bed.state.hazards.filter((o) => o !== h);
    expect(inPattern(bed.state, e)).toBe(true);
  });

  it('the pattern is over when the boss says the attack ended (LandRule.ended; l.605, "through the end of its pattern")', () => {
    const bed = bedOn();
    const e = giant(bed, LANCER, onRow());
    const h = told(bed, e);
    h.phase = 'spent';
    formation.ended!(bed.state, bed.ctx, hostOf(bed.state, bed.ctx), e, endOf(e));
    expect(inPattern(bed.state, e)).toBe(false);
    expect(formationInPlay(bed.state)).toBe(0);
  });

  it('the module\'s list of rules hands the giant\'s end to the rule (rules.ts, rulesEnded)', () => {
    const bed = bedOn();
    const e = giant(bed, LANCER, onRow());
    const h = told(bed, e);
    h.phase = 'spent';
    expect(inPattern(bed.state, e)).toBe(true);
    rulesEnded(bed.state, bed.ctx, hostOf(bed.state, bed.ctx), e, endOf(e));
    expect(inPattern(bed.state, e)).toBe(false);
  });

  it('an end said while the card\'s hazard still stands does not end what the hazard shows (ruleland.ts, giantInCard)', () => {
    const bed = bedOn();
    const e = giant(bed, LANCER, onRow());
    told(bed, e);
    formation.ended!(bed.state, bed.ctx, hostOf(bed.state, bed.ctx), e, endOf(e));
    expect(inPattern(bed.state, e)).toBe(true);
  });

  it('an axis given whose card did not begin counts for nothing on the ticks after it either', () => {
    const bed = bedOn();
    const e = giant(bed, LANCER, onRow());
    aim(bed, e);
    for (let i = 0; i < 3; i++) {
      ruleTick(bed);
      expect(inPattern(bed.state, e)).toBe(false);
    }
  });

  it('a card told on a later tick than the axis was given is not the Ram of that axis: the start was refused, the axis is closed, and the later card counts for nothing (l.605, "each announced or travelling axis Bolt or Ram")', () => {
    const bed = bedOn();
    const e = giant(bed, LANCER, onRow());
    aim(bed, e);
    ruleTick(bed);
    const h = tell(bed, e);
    expect(inPattern(bed.state, e)).toBe(false);
    ruleTick(bed);
    expect(inPattern(bed.state, e)).toBe(false);
    expect(formationInPlay(bed.state)).toBe(0);
    h.phase = 'spent';
    expect(inPattern(bed.state, e)).toBe(false);
  });

  it('a giant whose Ram travels, its hazard gone, bars a Ram across its lane (l.605, "No second crossing direction")', () => {
    const bed = bedOn();
    expect(ruleCap(bed.state, bed.ctx, CAP)).toBeGreaterThan(1);
    const at = onRow();
    const first = giant(bed, LANCER, at);
    told(bed, first).phase = 'spent';
    const e = giant(bed, LANCER, { x: at.y, y: at.x });
    const plain = plainOf(bed, e);
    expect(aim(bed, e, RAM, plain)).toBe(plain);
  });

  it('once its end is said, a Ram across the old lane takes its axis', () => {
    const bed = bedOn();
    const at = onRow();
    const first = giant(bed, LANCER, at);
    told(bed, first).phase = 'spent';
    formation.ended!(bed.state, bed.ctx, hostOf(bed.state, bed.ctx), first, endOf(first));
    const e = giant(bed, LANCER, { x: at.y, y: at.x });
    expect(aim(bed, e)).toEqual({ x: 0, y: -1 });
  });

  it('a giant asked anew with no hazard of its own standing and no end said is answered: the old pattern is closed (an attack cut short says no end)', () => {
    const bed = bedOn();
    const e = giant(bed, LANCER, onRow());
    told(bed, e).phase = 'spent';
    ruleTick(bed);
    expect(aim(bed, e)).toEqual({ x: -1, y: 0 });
    expect(inPattern(bed.state, e)).toBe(false);
  });

  // A RAM CUT SHORT (the map's row O1627). The boss says an end "never for a cancelled one" (R89), and a Rise
  // again spends every tell and strike of the boss's and sets its body to rest (ENEMIES-bosses.md l.196;
  // BossModule.rest), which the body's own act shows on that tick: no card (E15, Enemy.act, "absent = 'move'").
  it('a Ram cut short, its hazard spent and its body\'s act saying no card, is out of the count on the rule\'s next tick with no end said (l.605, "each through the end of its pattern")', () => {
    const bed = bedOn();
    const e = giant(bed, LANCER, onRow());
    told(bed, e).phase = 'spent';
    ruleTick(bed);
    // The control: while the body's act says its card, a Ram whose hazard is gone travels on and is counted.
    expect(inPattern(bed.state, e)).toBe(true);
    rested(bed, e);
    ruleTick(bed);
    expect(inPattern(bed.state, e)).toBe(false);
  });

  it('a body that says no act at all is read as one that moves (E15, "absent = \'move\'"): its Ram was cut short', () => {
    const bed = bedOn();
    const e = giant(bed, LANCER, onRow());
    told(bed, e).phase = 'spent';
    delete e.act;
    ruleTick(bed);
    expect(inPattern(bed.state, e)).toBe(false);
  });

  it('once a Ram is cut short, a Ram across the old lane takes its axis, before the first giant is asked anew', () => {
    const bed = bedOn();
    const at = onRow();
    const first = giant(bed, LANCER, at);
    told(bed, first).phase = 'spent';
    rested(bed, first);
    ruleTick(bed);
    const e = giant(bed, LANCER, { x: at.y, y: at.x });
    expect(aim(bed, e)).toEqual({ x: 0, y: -1 });
  });

  it('a Ram cut short gives its axis up with its lane: a card of the giant\'s own told later is no Ram of the old axis', () => {
    const bed = bedOn();
    const e = giant(bed, LANCER, onRow());
    told(bed, e).phase = 'spent';
    rested(bed, e);
    ruleTick(bed);
    tell(bed, e);
    ruleTick(bed);
    expect(inPattern(bed.state, e)).toBe(false);
  });

  it('a Ram whose tell still stands is counted while its body\'s act says the card, on every tick of the rule', () => {
    const bed = bedOn();
    const e = giant(bed, LANCER, onRow());
    told(bed, e);
    ruleTick(bed);
    ruleTick(bed);
    expect(inPattern(bed.state, e)).toBe(true);
  });

  it('a giant that is gone holds no pattern', () => {
    const bed = bedOn();
    const e = giant(bed, LANCER, onRow());
    told(bed, e).phase = 'spent';
    e.gone = true;
    expect(inPattern(bed.state, e)).toBe(false);
  });

  it('an end said of a giant with no part of the grid writes nothing in its bag', () => {
    const bed = bedOn();
    const e = giant(bed, ACOLYTE, onRow());
    formation.ended!(bed.state, bed.ctx, hostOf(bed.state, bed.ctx), e, endOf(e, HOOK));
    expect(e.ai).toEqual({});
  });

  it('an end said of a giant the rule gave no axis writes nothing in its bag', () => {
    const bed = bedOn();
    const e = giant(bed, LANCER, onRow());
    formation.ended!(bed.state, bed.ctx, hostOf(bed.state, bed.ctx), e, endOf(e));
    expect(e.ai).toEqual({});
  });

  it('on a level of another land an end said writes nothing', () => {
    const bed = bedOn();
    const e = giant(bed, LANCER, onRow());
    told(bed, e).phase = 'spent';
    const before = JSON.stringify(e.ai);
    bed.state.meta.level = { ...bed.state.meta.level, land: HOUND_LAND };
    formation.ended!(bed.state, bed.ctx, hostOf(bed.state, bed.ctx), e, endOf(e));
    expect(JSON.stringify(e.ai)).toBe(before);
  });

  it('a hazard of the giant\'s that was told before the axis was given is no pattern of the rule', () => {
    const bed = bedOn();
    const e = giant(bed, LANCER, onRow());
    tell(bed, e);
    bed.state.clock.tick += 1;
    aim(bed, e);
    expect(inPattern(bed.state, e)).toBe(false);
  });

  it('with the rule\'s cap full the giant\'s Ram is the plain one (l.605, l.523)', () => {
    const bed = bedOn(false);
    const cap = ruleCap(bed.state, bed.ctx, CAP);
    expect(cap).toBeLessThanOrEqual(parallelLancers());
    const at = onRow();
    for (let i = 0; i < cap; i++) {
      const o = giant(bed, LANCER, { x: at.x, y: at.y / (i + 2) });
      expect(aim(bed, o)).toEqual({ x: -1, y: 0 });
      tell(bed, o);
    }
    const e = giant(bed, LANCER, at);
    const plain = plainOf(bed, e);
    expect(aim(bed, e, RAM, plain)).toBe(plain);
  });

  it('with a lane announced, a giant\'s Ram across it is the plain one (l.605, "No second crossing direction")', () => {
    const bed = bedOn();
    expect(ruleCap(bed.state, bed.ctx, CAP)).toBeGreaterThan(1);
    const at = onRow();
    const first = giant(bed, LANCER, at);
    expect(aim(bed, first)).toEqual({ x: -1, y: 0 });
    tell(bed, first);
    const e = giant(bed, LANCER, { x: at.y, y: at.x });
    const plain = plainOf(bed, e);
    expect(aim(bed, e, RAM, plain)).toBe(plain);
  });
});

describe('Geometric Formation on the giants of LA8: the Giant Marble Acolyte', () => {
  it('its Giant Hook keeps the plain aim on an axis of the floor too (l.608: a file\'s body released has its usual attack)', () => {
    const bed = bedOn();
    const e = giant(bed, ACOLYTE, onRow());
    const plain = plainOf(bed, e);
    expect(aim(bed, e, HOOK, plain)).toBe(plain);
  });

  it('no bracket is laid for it and nothing is written in its bag', () => {
    const bed = bedOn();
    const e = giant(bed, ACOLYTE, onRow());
    aim(bed, e, HOOK);
    for (let i = 0; i < bed.ctx.ticks(bed.data.number('arrival_grace_s')) + 1; i++) {
      e.prev = { ...e.pos };
      bed.step();
    }
    expect(bed.state.hazards.filter((h) => h.own['hand'] === BRACKET)).toHaveLength(0);
    expect(Object.keys(e.ai)).toEqual([]);
  });
});

// THE PLAIN RAM IN THE TURNED ONE'S PLACE (the map's row O1509). The boss asks the rule where its Ram is aimed
// and checks the answer for its run and its way out; where the turned aim fails, it tells the PLAIN Ram on
// the same tick (src/sim/boss/index.ts, ruledAim; ENEMIES-behaviours.md l.609, "a denied formation may fall
// back to the fully warned plain parent move"). The rule had noted its axis as given. What is held: a Ram
// that does not run down the rule's axis is no place of the rule's count and no lane of it (l.605, "each
// announced or travelling axis Bolt or Ram"), read from the lane the boss printed (Hazard.mark).
describe('Geometric Formation on the giants of LA8: the plain Ram told in the turned one\'s place', () => {
  it('a Ram told down the rule\'s axis, its printed lane along it, is a place of the count from its tell', () => {
    const bed = bedOn();
    const e = giant(bed, LANCER, onRow());
    const axis = aim(bed, e)!;
    expect(axis).toEqual({ x: -1, y: 0 });
    const h = ram(bed, e, axis);
    expect(inPattern(bed.state, e)).toBe(true);
    ruleTick(bed);
    expect(inPattern(bed.state, e)).toBe(true);
    h.phase = 'spent';
    expect(inPattern(bed.state, e)).toBe(true);
    expect(formationInPlay(bed.state)).toBe(1);
  });

  it('a printed lane off the axis by no more than the rounding of the boss\'s own turn of it is on the axis (the boss takes the bearing through an angle: ruledAim)', () => {
    const bed = bedOn();
    const e = giant(bed, LANCER, onRow());
    const axis = aim(bed, e)!;
    const angle = Math.atan2(axis.y, axis.x);
    const turned = { x: Math.cos(angle), y: Math.sin(angle) };
    expect(turned).not.toEqual(axis);
    const h = ram(bed, e, turned);
    expect(inPattern(bed.state, e)).toBe(true);
    ruleTick(bed);
    h.phase = 'spent';
    expect(inPattern(bed.state, e)).toBe(true);
  });

  it('the plain Ram told on the tick the axis was given counts for nothing on that tick', () => {
    const bed = bedOn();
    const e = giant(bed, LANCER, onRow());
    const plain = plainOf(bed, e);
    expect(aim(bed, e, RAM, plain)).not.toBe(plain);
    ram(bed, e, plain);
    expect(inPattern(bed.state, e)).toBe(false);
    expect(formationInPlay(bed.state)).toBe(0);
  });

  it('nor on the ticks after, while its hazard stands and once it is spent', () => {
    const bed = bedOn();
    const e = giant(bed, LANCER, onRow());
    const plain = plainOf(bed, e);
    aim(bed, e, RAM, plain);
    const h = ram(bed, e, plain);
    for (let i = 0; i < 3; i++) {
      ruleTick(bed);
      expect(inPattern(bed.state, e)).toBe(false);
      expect(formationInPlay(bed.state)).toBe(0);
    }
    h.phase = 'spent';
    ruleTick(bed);
    expect(inPattern(bed.state, e)).toBe(false);
    expect(formationInPlay(bed.state)).toBe(0);
  });

  it('a second giant\'s Ram across the axis that was given and not run takes its own axis: no lane of the rule lies there (l.605, "No second crossing direction")', () => {
    const bed = bedOn();
    expect(ruleCap(bed.state, bed.ctx, CAP)).toBeGreaterThan(1);
    const at = onRow();
    const first = giant(bed, LANCER, at);
    const plain = plainOf(bed, first);
    aim(bed, first, RAM, plain);
    ram(bed, first, plain);
    ruleTick(bed);
    const e = giant(bed, LANCER, { x: at.y, y: at.x });
    expect(aim(bed, e)).toEqual({ x: 0, y: -1 });
  });

  it('with the cap at one place, the plain Ram of one giant leaves the place to the next (l.523)', () => {
    const bed = bedOn(false);
    const cap = ruleCap(bed.state, bed.ctx, CAP);
    const at = onRow();
    for (let i = 0; i < cap; i++) {
      const o = giant(bed, LANCER, { x: at.x, y: at.y / (i + 2) });
      const plain = plainOf(bed, o);
      aim(bed, o, RAM, plain);
      ram(bed, o, plain);
    }
    ruleTick(bed);
    const e = giant(bed, LANCER, at);
    expect(aim(bed, e)).toEqual({ x: -1, y: 0 });
  });
});

// THE AXIS IS CLOSED AT THE END (MEASURED in the real loop, formation.giant.loop.test.ts: after the boss said
// the end of a ruled Ram, the giant's next card of its own, told later, stood in the rule's count for as long
// as its hazards stood: the note kept the tick of the axis, and any later card of the giant's read as its Ram).
describe('Geometric Formation on the giants of LA8: a later card of the giant\'s own is no Ram of the axis', () => {
  it('once the boss says the end, a card the giant tells later counts for nothing and bars no lane', () => {
    const bed = bedOn();
    expect(ruleCap(bed.state, bed.ctx, CAP)).toBeGreaterThan(1);
    const at = onRow();
    const e = giant(bed, LANCER, at);
    const h = ram(bed, e, aim(bed, e)!);
    ruleTick(bed);
    h.phase = 'spent';
    formation.ended!(bed.state, bed.ctx, hostOf(bed.state, bed.ctx), e, endOf(e));
    ruleTick(bed);
    tell(bed, e);
    expect(inPattern(bed.state, e)).toBe(false);
    ruleTick(bed);
    expect(inPattern(bed.state, e)).toBe(false);
    expect(formationInPlay(bed.state)).toBe(0);
    const o = giant(bed, LANCER, { x: at.y, y: at.x });
    expect(aim(bed, o)).toEqual({ x: 0, y: -1 });
  });

  it('an end said while the Ram\'s hazard stood: once that hazard is spent and the rule has looked, a later card counts for nothing', () => {
    const bed = bedOn();
    const e = giant(bed, LANCER, onRow());
    const h = ram(bed, e, aim(bed, e)!);
    ruleTick(bed);
    formation.ended!(bed.state, bed.ctx, hostOf(bed.state, bed.ctx), e, endOf(e));
    expect(inPattern(bed.state, e)).toBe(true);
    h.phase = 'spent';
    ruleTick(bed);
    tell(bed, e);
    ruleTick(bed);
    expect(inPattern(bed.state, e)).toBe(false);
  });
});
