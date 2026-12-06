// Fae Glamour on the Giant Gloam Hound (R89, kit/REQUESTS.md; game-plan/ENEMIES-bosses.md l.612, LR74:
// "a giant ... carries its land's rule wherever its regular carries it ... Giant Gloam Hound (Fae Glamour)";
// ENEMIES-behaviours.md l.159: "apply it to this attack as on its regular (LR74), including Fae Glamour for
// the Giant Gloam Hound (LR55)"; l.601: "The Huntsman, Giant Gloam Hound and Horse-Thief's named hounds use
// the same formula, cues, timing, caps and cancellation rules"). The giant is a body of the boss's: the rule
// reaches it through the contract's four calls (EnemiesModule.landRuleAim, landRuleStart, landRuleCarry,
// landRuleEnded; src/sim/contract/modules.ts) and no other way.
// THE BED: the real enemies' module with a giant made as the boss makes it (the contract's addEnemy, owner
// 'boss', form 'giant', an empty bag), a stand-in boss that asks the seam as the contract words it and lays
// a tell of its own, and, while the module holds no door of its own, a stand-in door: the four calls over
// the module's list of rules (rules.ts), a line each. Once the module answers the seam itself the tests ask
// the module's own door. Every number is read from the data.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { addEnemy, addHazard, solidCircle } from '../../../src/sim/contract/index';
import type { Ctx, DataId, Enemy, EnemiesModule, Hazard, LaidShape, LandRuleEnd, LandRuleStart, SimEvent, State, Vec } from '../../../src/sim/contract/index';
import { proseNumber } from '../../../src/data/index';
import { hostOf } from '../../../src/sim/enemies/index';
import type { Laid } from '../../../src/sim/enemies/frame';
import { COPY, GLAMOUR_RULE, carriesGlamour, copyOffset, formed, glamourMeasures, glamourStage } from '../../../src/sim/enemies/glamour';
import { ruleCap, ruleInPlay } from '../../../src/sim/enemies/landrule';
import { rulesAim, rulesEnded, rulesStart, rulesStep } from '../../../src/sim/enemies/rules';
import { makeBed } from './driver';
import type { Bed } from './driver';

/**
 * The time limit of one test of this file, in the machine's milliseconds (the lead's rule of Dec 4, 2026,
 * 1:22 AM MT: "at least 240,000 for a test that rides the real loop ...; none stands on vitest's own 5,000").
 * PICK (no line of the plan): the least the rule names. A limit of the clock only: no rule of the game reads it.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const GIANT = 'Giant Gloam Hound';
const OTHER_GIANT = 'Giant Dawn Lancer';
const CUT_IN = 'Giant Cut-in, inherited giant Pack Flanker move';
const LAND = 7;
const OTHER_LAND = 8;
const CAP = 'LandRule.FaeGlamourCap';

const graceTicks = (bed: Bed): number => bed.ctx.ticks(bed.data.number('arrival_grace_s'));
const appearTicks = (bed: Bed): number => bed.ctx.ticks(glamourMeasures().appear);
const stepTicks = (bed: Bed): number => Math.max(1, bed.ctx.ticks(glamourMeasures().step));
const gap = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);
const at = (h: Hazard): Vec => (h.shape.kind === 'circle' ? { x: h.shape.x, y: h.shape.y } : { x: Number.NaN, y: Number.NaN });
/** Every copy the rule ever laid for a body, spent or not. */
const copies = (bed: Bed, e: Enemy): Hazard[] => bed.state.hazards.filter((h) => h.ownerId === e.id && h.own['hand'] === COPY);
const standing = (bed: Bed, e: Enemy): Hazard | undefined => copies(bed, e).find((h) => h.phase !== 'spent');
/** The range of the giant's inherited card (ENEMIES-behaviours.md l.151, by the data's names of it). */
const range = (): { lo: number; hi: number } => ({ lo: proseNumber('giant_cut_in_from_L'), hi: proseNumber('giant_cut_in_to_L') });

/** The modules a test wrote a double on: taken off again after each test (the module is shared). */
const doubled: object[] = [];
afterEach(() => {
  for (const mod of doubled.splice(0)) {
    for (const word of ['wayOut', 'tellWayOut', 'landRuleAim', 'landRuleStart', 'landRuleCarry', 'landRuleEnded']) delete (mod as Record<string, unknown>)[word];
  }
});

/**
 * The door of the seam: the module's own where it holds one, else a stand-in of four lines over the list of
 * rules (the enemies' builder's to write in the module: the land rules' agent gives the lines).
 */
function door(bed: Bed): EnemiesModule {
  const mod = bed.ctx.modules.enemies;
  if (mod.landRuleStart !== undefined) return mod;
  doubled.push(mod);
  const lines: Pick<EnemiesModule, 'landRuleAim' | 'landRuleStart' | 'landRuleCarry' | 'landRuleEnded'> = {
    landRuleAim: (s: State, c: Ctx, body: Enemy, card: string, plain: Vec) => rulesAim(s, c, hostOf(s, c), body, card, plain),
    landRuleStart: (s: State, c: Ctx, body: Enemy, ready: () => readonly LaidShape[] | null): LandRuleStart =>
      rulesStart(s, c, hostOf(s, c), body, ready as () => readonly Laid[] | null) ? (glamourStage(body) === 'step' ? 'step' : 'wait') : 'none',
    landRuleCarry: (s: State, c: Ctx, body: Enemy) => rulesStep(s, c, hostOf(s, c), body),
    landRuleEnded: (s: State, c: Ctx, body: Enemy, end: LandRuleEnd) => rulesEnded(s, c, hostOf(s, c), body, end),
  };
  Object.assign(mod, lines);
  return mod;
}

/** The rider's way out, doubled (as the enemies' own wayout.test.ts doubles it): it answers as `open` says. */
function wayDouble(bed: Bed): { open: boolean; asks: number } {
  const way = { open: false, asks: 0 };
  doubled.push(bed.ctx.modules.rider);
  Object.assign(bed.ctx.modules.rider, {
    wayOut(state: State) {
      way.asks += 1;
      return way.open ? { place: { ...state.rider.pos }, at: state.clock.tick, still: true } : null;
    },
    tellWayOut: () => undefined,
  });
  return way;
}

/** A bed on a land at the first level where the rule's own cap holds (l.523: levels 4 to 10). */
function bedOn(land = LAND, withDoor = true): Bed {
  const bed = makeBed();
  bed.state.meta.level = { ...bed.state.meta.level, land, level: 1 };
  const own = bed.data.number(CAP);
  for (let level = 1; ruleCap(bed.state, bed.ctx, CAP) !== own; level++) bed.state.meta.level = { ...bed.state.meta.level, level };
  if (withDoor) door(bed);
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

/** A giant as the boss makes it (src/sim/boss/index.ts, the body of a fight): `far` from the rider along x. */
function giant(bed: Bed, far: number, name = GIANT, land = LAND, form: 'giant' | 'boss' = 'giant'): Enemy {
  const rider = bed.state.rider.pos;
  const pos = { x: rider.x + far, y: rider.y };
  const hp = bed.data.number('enemy_giant_body_radius_L') + bed.state.view.w;
  return addEnemy(bed.state, {
    body: idOf(bed, land, name), role: 'Pack Flanker', hpClass: 'Boss', form, owner: 'boss', pos, prev: { ...pos }, vel: { x: 0, y: 0 },
    radius: bed.data.number('enemy_giant_body_radius_L'), hurtRadius: bed.data.number('enemy_giant_hurt_radius_L'), hp, maxHp: hp,
    spawnTick: bed.state.clock.tick, onScreenTick: bed.state.clock.tick, targetable: true, contact: false, contactClass: 'Hit',
    slowMult: 1, stunUntil: 0, carriesGold: false, gone: false, status: {}, ai: {},
  });
}

/** The card's own When from where the body stands, as the boss hands it (`ready`): the rider in its range, and the lane it would lay. */
function ready(bed: Bed, e: Enemy): readonly LaidShape[] | null {
  const rider = bed.state.rider.pos;
  const far = gap(e.pos, rider);
  const r = range();
  if (far < r.lo || far > r.hi || far === 0) return null;
  const tick = bed.state.clock.tick;
  return [{ shape: { kind: 'capsule', x0: e.pos.x, y0: e.pos.y, x1: rider.x, y1: rider.y, r: e.radius }, from: tick + 1, to: tick + 2 }];
}

/** A tell of the boss's own for its body (src/sim/boss/index.ts lays it so: owner 'boss', the body's number). */
function tell(bed: Bed, e: Enemy): Hazard {
  const tick = bed.state.clock.tick;
  const never = Number.MAX_SAFE_INTEGER;
  return addHazard(bed.state, {
    ownerId: e.id, owner: 'boss', attack: 'Giant Cut-in', card: CUT_IN, class: 'Hit', phase: 'tell',
    shape: { kind: 'circle', x: e.pos.x, y: e.pos.y, r: e.radius }, liveAt: never, endAt: never, once: true, raw: 0, own: {}, tellAt: tick,
  });
}

/**
 * The stand-in boss, one tick of it after the enemies' move, as the contract words the asking: `landRuleCarry`
 * once a tick from the tick after a 'step', and nothing of its own while it answers true; else, between its
 * cards, `landRuleStart` with its card's When; on 'none' its card from where it stands, if it may begin.
 */
interface Boss { e: Enemy; carry: boolean; carried: number; words: LandRuleStart[]; tells: Hazard[] }
const bossOf = (e: Enemy): Boss => ({ e, carry: false, carried: 0, words: [], tells: [] });
function think(bed: Bed, boss: Boss): void {
  const mod = bed.ctx.modules.enemies;
  const e = boss.e;
  if (boss.carry) {
    if (mod.landRuleCarry!(bed.state, bed.ctx, e)) {
      boss.carried += 1;
      return;
    }
    boss.carry = false;
  }
  if (boss.tells.some((h) => h.phase !== 'spent')) return;
  const word = mod.landRuleStart!(bed.state, bed.ctx, e, () => ready(bed, e));
  boss.words.push(word);
  if (word === 'step') boss.carry = true;
  if (word !== 'none') return;
  if (ready(bed, e) !== null) boss.tells.push(tell(bed, e));
}

/** `n` ticks of the bed with the giant standing where it is (the boss keeps its `prev`). */
function stand(bed: Bed, e: Enemy, n: number, each?: () => void): void {
  for (let i = 0; i < n; i++) {
    e.prev = { ...e.pos };
    bed.step(1, each);
  }
}

/** A giant whose copy stands whole (formed), `far` from the rider. */
function withCopy(bed: Bed, far: number): { e: Enemy; copy: Hazard } {
  const e = giant(bed, far);
  stand(bed, e, graceTicks(bed) + appearTicks(bed) + 1);
  const copy = standing(bed, e);
  expect(copy, 'the giant shows a copy').toBeDefined();
  expect(formed(bed.state, copy!)).toBe(true);
  return { e, copy: copy! };
}

/** A distance of the giant's feet from the rider at which the copy's point, beside it, is in the card's range. */
function near(bed: Bed): number {
  const probe = giant(bed, bed.state.view.w);
  const off = copyOffset(probe);
  probe.gone = true;
  bed.state.enemies = bed.state.enemies.filter((o) => o !== probe);
  const r = range();
  expect(off, 'the copy stands nearer the giant than its card reaches').toBeLessThan(r.hi);
  const most = Math.sqrt(r.hi * r.hi - off * off);
  const least = Math.sqrt(Math.max(0, r.lo * r.lo - off * off));
  return (most + least + most) / 3;
}

describe('Fae Glamour on the Giant Gloam Hound: who carries it', () => {
  it('the Giant Gloam Hound carries the rule as the body of a fight (ENEMIES-bosses.md l.612)', () => {
    const bed = bedOn();
    expect(carriesGlamour(bed.ctx, giant(bed, 1))).toBe(true);
  });

  it('a giant that is no Gloam Hound carries none (l.612: "The others carry none")', () => {
    const bed = bedOn(OTHER_LAND);
    expect(carriesGlamour(bed.ctx, giant(bed, 1, OTHER_GIANT, OTHER_LAND))).toBe(false);
  });

  it('a body of the boss that is no giant carries none, whatever its name', () => {
    const bed = bedOn();
    expect(carriesGlamour(bed.ctx, giant(bed, 1, GIANT, LAND, 'boss'))).toBe(false);
  });
});

describe('Fae Glamour on the Giant Gloam Hound: the copy', () => {
  it('no copy stands while the giant\'s arrival grace runs (l.594, "after arrival grace")', () => {
    const bed = bedOn();
    const e = giant(bed, bed.state.view.w / 4);
    stand(bed, e, graceTicks(bed) - 1);
    expect(copies(bed, e)).toHaveLength(0);
  });

  it('a copy shows on the first tick after the grace, the rule\'s own hazard that hurts nothing (l.594, l.595)', () => {
    const bed = bedOn();
    const e = giant(bed, bed.state.view.w / 4);
    stand(bed, e, graceTicks(bed));
    const copy = standing(bed, e);
    expect(copy).toBeDefined();
    expect(copy!.owner).toBe('enemies');
    expect(copy!.effect).toBe('none');
    expect(copy!.attack).toBe(GLAMOUR_RULE);
    expect(glamourStage(e)).toBe('copy');
  });

  it('the copy is a circle of the giant\'s body radius (l.597, "Its pop-only circle is the carrier\'s body radius")', () => {
    const bed = bedOn();
    const { e, copy } = withCopy(bed, bed.state.view.w / 4);
    expect(copy.shape).toMatchObject({ kind: 'circle', r: e.radius });
  });

  it('the copy stands the rule\'s offset from the giant, by the giant\'s own radius (l.594)', () => {
    const bed = bedOn();
    const { e, copy } = withCopy(bed, bed.state.view.w / 4);
    expect(gap(at(copy), e.pos)).toBeCloseTo(copyOffset(e), 9);
    expect(copyOffset(e)).toBeGreaterThanOrEqual(e.radius + e.radius + glamourMeasures().clearance);
  });

  it('a giant that stands and is told no facing is read as turned to the rider: the copy stands square beside that line (l.594, "If moving direction is zero, use the last facing")', () => {
    const bed = bedOn();
    const { e, copy } = withCopy(bed, bed.state.view.w / 4);
    const rider = bed.state.rider.pos;
    expect((at(copy).x - e.pos.x) * (rider.x - e.pos.x) + (at(copy).y - e.pos.y) * (rider.y - e.pos.y)).toBeCloseTo(0, 9);
  });

  it('a giant that is told its facing shows the copy square beside it (Enemy.facing, its owner\'s word)', () => {
    const bed = bedOn();
    const e = giant(bed, bed.state.view.w / 4);
    e.facing = { x: 0, y: 1 };
    stand(bed, e, graceTicks(bed));
    const copy = standing(bed, e)!;
    expect(at(copy).y - e.pos.y).toBeCloseTo(0, 9);
  });

  it('the rule keeps its note of a giant under its own name in the body\'s bag and writes no other key of it', () => {
    const bed = bedOn();
    const { e } = withCopy(bed, bed.state.view.w / 4);
    expect(Object.keys(e.ai)).toEqual(['glamour']);
  });

  it('the giant\'s copy takes a place of the rule\'s cap (ENEMIES-elites.md l.439, "across regulars, elites and fight carriers")', () => {
    const bed = bedOn();
    withCopy(bed, bed.state.view.w / 4);
    expect(ruleInPlay(bed.state, GLAMOUR_RULE)).toBe(1);
  });

  it('the copy goes with the giant as it walks, at the same offset (l.594)', () => {
    const bed = bedOn();
    const { e, copy } = withCopy(bed, bed.state.view.w / 4);
    const was = { x: at(copy).x - e.pos.x, y: at(copy).y - e.pos.y };
    const stride = e.radius / 8;
    for (let i = 0; i < 4; i++) {
      e.prev = { ...e.pos };
      e.pos = { x: e.pos.x - stride, y: e.pos.y };
      bed.step();
    }
    expect(copy.phase).not.toBe('spent');
    expect(at(copy).x - e.pos.x).toBeCloseTo(was.x, 9);
    expect(at(copy).y - e.pos.y).toBeCloseTo(was.y, 9);
  });

  it('no copy shows where the module answers no seam: the giant\'s step could never be asked', () => {
    const bed = bedOn(LAND, false);
    if (bed.ctx.modules.enemies.landRuleStart !== undefined) return;
    const e = giant(bed, bed.state.view.w / 4);
    stand(bed, e, graceTicks(bed) + appearTicks(bed) + 1);
    expect(copies(bed, e)).toHaveLength(0);
  });

  it('no copy shows on a level of another land (ruleland.ts)', () => {
    const bed = bedOn(OTHER_LAND);
    const e = giant(bed, bed.state.view.w / 4, GIANT, LAND);
    stand(bed, e, graceTicks(bed) + appearTicks(bed) + 1);
    expect(copies(bed, e)).toHaveLength(0);
  });
});

describe('Fae Glamour on the Giant Gloam Hound: the copy\'s ends', () => {
  it('the rider\'s touch pops it, with the pop\'s word for the sound (l.597)', () => {
    const bed = bedOn();
    const { e, copy } = withCopy(bed, bed.state.view.w / 4);
    bed.events.length = 0;
    bed.state.rider.prev = { ...bed.state.rider.pos };
    bed.state.rider.pos = at(copy);
    stand(bed, e, 1);
    expect(copy.phase).toBe('spent');
    expect(copy.own['out']).toBe('pop');
    const beats = bed.events.filter((ev): ev is Extract<SimEvent, { type: 'attackBeat' }> => ev.type === 'attackBeat' && ev.attack === GLAMOUR_RULE);
    expect(beats).toHaveLength(1);
    expect(beats[0]).toMatchObject({ id: e.id, body: e.body, beat: 'strike', class: 'none' });
  });

  it('a landed hit on the giant pops it (l.597, "A landed rider-weapon hit on the real carrier also pops its copy")', () => {
    const bed = bedOn();
    const { e, copy } = withCopy(bed, bed.state.view.w / 4);
    e.hp -= 1;
    stand(bed, e, 1);
    expect(copy.own['out']).toBe('pop');
  });

  it('the giant\'s first tell with no step behind it ends the copy with no pop (l.594)', () => {
    const bed = bedOn();
    const { e, copy } = withCopy(bed, bed.state.view.w / 4);
    tell(bed, e);
    stand(bed, e, 1);
    expect(copy.phase).toBe('spent');
    expect(copy.own['out']).toBe('end');
    expect(glamourStage(e)).toBe('over');
  });

  it('a giant whose tell began inside its grace shows no copy after it (l.594, "before its first authored attack")', () => {
    const bed = bedOn();
    const e = giant(bed, bed.state.view.w / 4);
    const h = tell(bed, e);
    stand(bed, e, graceTicks(bed));
    h.phase = 'spent';
    stand(bed, e, graceTicks(bed) + appearTicks(bed));
    expect(copies(bed, e)).toHaveLength(0);
    expect(glamourStage(e)).toBe('over');
  });

  it('no second copy for the same giant (l.598, "No second copy for the same source")', () => {
    const bed = bedOn();
    const { e } = withCopy(bed, bed.state.view.w / 4);
    e.hp -= 1;
    stand(bed, e, graceTicks(bed) + appearTicks(bed) + 2);
    expect(copies(bed, e).filter((h) => h.phase !== 'spent')).toHaveLength(0);
    expect(glamourStage(e)).toBe('over');
  });

  it('a giant with no health left drops its copy (l.598, "At pop, use, source death or exit, drop the outline")', () => {
    const bed = bedOn();
    const { e, copy } = withCopy(bed, bed.state.view.w / 4);
    e.hp = 0;
    stand(bed, e, 1);
    expect(copy.phase).toBe('spent');
  });

  it('a giant the boss took off the field drops its copy on the next tick (l.598, "source death or exit")', () => {
    const bed = bedOn();
    const { e, copy } = withCopy(bed, bed.state.view.w / 4);
    e.gone = true;
    bed.step();
    expect(copy.phase).toBe('spent');
  });
});

describe('Fae Glamour on the Giant Gloam Hound: the start and the step, through the seam', () => {
  it('none, and the copy stays, while the card may begin neither from the copy\'s point nor from the feet (l.595)', () => {
    const bed = bedOn();
    const { e, copy } = withCopy(bed, range().hi + bed.state.view.w / 6);
    const boss = bossOf(e);
    think(bed, boss);
    expect(boss.words).toEqual(['none']);
    expect(copy.phase).not.toBe('spent');
    expect(boss.tells).toHaveLength(0);
  });

  it('step, where the card may begin from the whole copy\'s point: the copy\'s point is locked and the giant stands this tick (l.595, l.596)', () => {
    const bed = bedOn();
    const { e, copy } = withCopy(bed, near(bed));
    const feet = { ...e.pos };
    const boss = bossOf(e);
    think(bed, boss);
    expect(boss.words).toEqual(['step']);
    expect(glamourStage(e)).toBe('step');
    expect(e.pos).toEqual(feet);
    expect(copy.phase).not.toBe('spent');
    expect(boss.tells).toHaveLength(0);
  });

  it('the step\'s word for the sound is sent once, with the giant\'s number and its data id (SOUND.md l.575)', () => {
    const bed = bedOn();
    const { e } = withCopy(bed, near(bed));
    bed.events.length = 0;
    think(bed, bossOf(e));
    stand(bed, e, 1);
    const beats = bed.events.filter((ev) => ev.type === 'enemyBeat' && ev.beat === 'copyStep');
    expect(beats).toHaveLength(1);
    expect(beats[0]).toMatchObject({ type: 'enemyBeat', id: e.id, body: e.body, beat: 'copyStep' });
  });

  it('the carry answers true for every tick of `GlamourStep` but the last, and the giant walks to the copy\'s point in that time (l.595, l.596)', () => {
    const bed = bedOn();
    const { e, copy } = withCopy(bed, near(bed));
    const point = at(copy);
    const boss = bossOf(e);
    think(bed, boss);
    for (let i = 0; i < stepTicks(bed); i++) {
      stand(bed, e, 1);
      think(bed, boss);
    }
    expect(boss.carried).toBe(stepTicks(bed) - 1);
    expect(gap(e.pos, point)).toBeCloseTo(0, 9);
  });

  it('on the tick the carry first answers false the copy is used and the boss tells its card from the new feet (l.596)', () => {
    const bed = bedOn();
    const { e, copy } = withCopy(bed, near(bed));
    const point = at(copy);
    const boss = bossOf(e);
    think(bed, boss);
    for (let i = 0; i < stepTicks(bed); i++) {
      stand(bed, e, 1);
      think(bed, boss);
    }
    expect(copy.phase).toBe('spent');
    expect(copy.own['out']).toBe('used');
    expect(glamourStage(e)).toBe('over');
    expect(boss.tells).toHaveLength(1);
    expect(gap(at(boss.tells[0]!), point)).toBeCloseTo(0, 9);
    expect(boss.words).toEqual(['step', 'none']);
  });

  it('wait, where the card may begin from the feet and the giant\'s approach still brings the copy\'s point into range (the lead\'s ruling of Dec 4, 2026, 6:12 AM MT)', () => {
    const bed = bedOn();
    const r = range();
    const stride = bed.data.number('enemy_giant_body_radius_L') / 16;
    const { e, copy } = withCopy(bed, r.hi + stride);
    const boss = bossOf(e);
    for (let i = 0; i < 2; i++) {
      e.prev = { ...e.pos };
      e.pos = { x: e.pos.x - stride, y: e.pos.y };
      bed.step();
    }
    expect(gap(e.pos, bed.state.rider.pos)).toBeLessThan(r.hi);
    expect(gap(at(copy), bed.state.rider.pos)).toBeGreaterThan(r.hi);
    think(bed, boss);
    expect(boss.words).toEqual(['wait']);
    expect(copy.phase).not.toBe('spent');
    expect(boss.tells).toHaveLength(0);
  });

  it('none, and the copy ends, where the card may begin from the feet and the giant comes no nearer (the same ruling)', () => {
    const bed = bedOn();
    const r = range();
    const { e, copy } = withCopy(bed, r.hi - (r.hi - r.lo) / 64);
    expect(gap(at(copy), bed.state.rider.pos)).toBeGreaterThan(r.hi);
    const boss = bossOf(e);
    think(bed, boss);
    expect(boss.words).toEqual(['none']);
    expect(copy.own['out']).toBe('end');
    expect(boss.tells).toHaveLength(1);
  });

  it('none, and the copy ends, where its point is in range and it has not threaded in whole (l.595, "or the copy is not fully formed")', () => {
    const bed = bedOn();
    const e = giant(bed, near(bed));
    stand(bed, e, graceTicks(bed));
    const copy = standing(bed, e)!;
    expect(formed(bed.state, copy)).toBe(false);
    const boss = bossOf(e);
    think(bed, boss);
    expect(boss.words).toEqual(['none']);
    expect(copy.own['out']).toBe('end');
  });

  it('none, and the copy ends, where the knight has no way out of the card laid from the copy\'s point (l.595, "escape")', () => {
    const bed = bedOn();
    const way = wayDouble(bed);
    const { e, copy } = withCopy(bed, near(bed));
    const boss = bossOf(e);
    think(bed, boss);
    expect(way.asks).toBeGreaterThan(0);
    expect(boss.words).toEqual(['none']);
    expect(copy.own['out']).toBe('end');
    expect(glamourStage(e)).toBe('over');
  });

  it('step, where the way out is open: the giant takes no place of the land\'s attack budget for it', () => {
    const bed = bedOn();
    const way = wayDouble(bed);
    way.open = true;
    const { e } = withCopy(bed, near(bed));
    const boss = bossOf(e);
    think(bed, boss);
    expect(boss.words).toEqual(['step']);
    expect(e.ai['place']).toBeUndefined();
  });

  it('a solid that rises in the step\'s way ends it at the last legal feet, and the card is the boss\'s to try from there (l.597)', () => {
    const bed = bedOn();
    const { e, copy } = withCopy(bed, near(bed));
    const point = at(copy);
    const boss = bossOf(e);
    think(bed, boss);
    stand(bed, e, 1);
    think(bed, boss);
    const feet = { ...e.pos };
    const mid = { x: (feet.x + point.x) / 2, y: (feet.y + point.y) / 2 };
    const room = gap(feet, point) / 2 - e.radius;
    expect(room).toBeGreaterThan(0);
    bed.state.field.solids = [{ id: 0, class: 'small', shape: solidCircle(mid.x, mid.y, room / 2) }];
    for (let i = 0; i < stepTicks(bed); i++) {
      stand(bed, e, 1);
      think(bed, boss);
    }
    expect(copy.own['out']).toBe('end');
    expect(glamourStage(e)).toBe('over');
    expect(gap(e.pos, point)).toBeGreaterThan(room / 2);
  });

  it('a pop during the step ends it: the carry answers false and the giant stands where it was (l.597, "pop wins")', () => {
    const bed = bedOn();
    const { e, copy } = withCopy(bed, near(bed));
    const boss = bossOf(e);
    think(bed, boss);
    expect(stepTicks(bed)).toBeGreaterThan(1);
    const feet = { ...e.pos };
    e.hp -= 1;
    stand(bed, e, 1);
    expect(bed.ctx.modules.enemies.landRuleCarry!(bed.state, bed.ctx, e)).toBe(false);
    expect(copy.own['out']).toBe('pop');
    expect(e.pos).toEqual(feet);
  });

  it('the seam answers none and false for a giant that carries no rule', () => {
    const bed = bedOn(OTHER_LAND);
    const e = giant(bed, near(bed), OTHER_GIANT, OTHER_LAND);
    stand(bed, e, graceTicks(bed) + appearTicks(bed) + 1);
    const mod = bed.ctx.modules.enemies;
    expect(mod.landRuleStart!(bed.state, bed.ctx, e, () => ready(bed, e))).toBe('none');
    expect(mod.landRuleCarry!(bed.state, bed.ctx, e)).toBe(false);
    expect(Object.keys(e.ai)).not.toContain('glamour');
  });
});
