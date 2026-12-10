// THE GIANTS OF LANDS 2 AND 3 CARRY THEIR LAND'S RULE, AND TWO CLAUSES OF THE SHARED PLACEMENT (the lead's
// en12 and en13 of Dec 9, 2026; the differences of the land teams, each measured red by a ride of theirs):
//  - Land 2's D1 (row O502), game-plan/boss-cards/LA2-blackwood-weald.md l.190: "Briar Snags (LR74): A
//    completed Giant Hook can leave the regular's snag at the giant fan tip. Use the unscaled rule ...
//    including its timing and `LandRule.BriarSnagsCap` ... No snag from Warcry Rally, its helpers or a
//    cancelled Hook";
//  - Land 3's D1, game-plan/boss-cards/LA3-blighted-mire.md l.200: "Lingering Bile (LR74): A completed Giant
//    Cut-in can leave the regular's pool at its actual landing point. Use the unscaled rule ... including
//    its separate full Landing ring, timing and `LandRule.LingeringBileCap` ... No pool from Pounce Chain
//    or an interrupted Cut-in"; both by ENEMIES-bosses.md l.612 (LR74): "These giants carry it: Giant Briar
//    Thrall (Briar Snags), Giant Marsh Leech (Lingering Bile) ... The others carry none";
//  - Land 2's D3, ENEMIES-behaviours.md l.519: "Newly placed rule effects may not overlap another pending
//    or live rule footprint, or obscure another mark" (a Briar Snag was laid over the Elder Briar Witch's
//    Hex-Cross Root Glyph, a slowing patch that carries no rule's name);
//  - Land 2's D4, ENEMIES-behaviours.md l.517: "Drop pending or live land effects on an arena boundary or
//    stage end, not merely because their source gets hit" (a snag stood through a fight's warning).
// THE BED: the real enemies' module at a view of 1 by name; a giant made as the boss makes it (the
// contract's addEnemy, owner 'boss', form 'giant'), and the end of its inherited attack said as the boss
// says it, through the contract's door (EnemiesModule.landRuleEnded). The door is never said for a Warcry
// Rally, a Pounce Chain or a cancelled attack (src/sim/boss/index.ts, ruleEnded: the inherited move alone,
// completed), which is the boss's to hold. Every number is read from the data.
import { describe, expect, it } from 'vitest';
import { addEnemy, addHazard } from '../../../src/sim/contract/index';
import type { BossFight, DataId, Enemy, Hazard, Vec } from '../../../src/sim/contract/index';
import { proseNumber, settingNumber } from '../../../src/data/index';
import { bodyId, hostOf } from '../../../src/sim/enemies/index';
import { BILE_POOL, BILE_RULE, CINDER_CARRIERS, CINDER_RULE, PULSE, SNAG, SNAG_CARRIERS, SNAG_RULE, bileMeasures, cinderMeasures, leaveSnag, ruleCap, snagRadius, snagTimes } from '../../../src/sim/enemies/landrule';
import { NEUTRAL_CLASS } from '../../../src/sim/enemies/reads';
import { RIDE_LIMIT_MS, VIEW_OF_ONE, makeBed } from './driver';
import type { Bed } from './driver';

const HOOK = 'Giant Hook, inherited giant Swarmer move';
const CUT = 'Giant Cut-in, inherited giant Pack Flanker move';
const THRALL = 'Giant Briar Thrall';
const LEECH = 'Giant Marsh Leech';
/** The two giants of Land 6 whose death plays Cinder Fall (boss-cards/LA6-ashen-citadel.md l.192, l.206; ENEMIES-bosses.md l.612). */
const CINDER_GIANTS = ['Giant Hellhound', 'Giant Iron Juggernaut'] as const;
/** A place for an end said by hand: clear of the rider, of every body and of the field's edge. */
const FAR: Vec = { x: 40, y: 40 };
const AWAY: Vec = { x: -40, y: 40 };
const DIR: Vec = { x: 1, y: 0 };

/** A bed on a land, on its first level (l.523: "Levels 1 to 3 use a cap of one across the land"). */
const bed6 = (): Bed => bedOn(6);

function bedOn(land: number): Bed {
  const bed = makeBed(undefined, VIEW_OF_ONE);
  bed.state.meta.level = { ...bed.state.meta.level, land, level: 1 };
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

/** The giants of a land's catalogue that are not the one named: "The others carry none". */
function otherGiants(bed: Bed, land: number, but: string): string[] {
  const code = bed.data.tables.rosters.find((l) => l.number === land)!.code;
  const out: string[] = [];
  for (const group of Object.values(bed.data.tables.catalogue)) {
    for (const id of group.order) {
      const row = group.items[id]!;
      const name = row['Shown name']?.raw ?? '';
      if (row['Land']?.raw === code && name.startsWith('Giant ') && name !== but) out.push(name);
    }
  }
  return out;
}

/** A giant as the boss makes it (src/sim/boss/index.ts, the body of a fight), beside the rider; `ai`: the boss's own bag. */
function giant(bed: Bed, land: number, name: string, ai: Enemy['ai'] = {}): Enemy {
  const rider = bed.state.rider.pos;
  const pos = { x: rider.x + FAR.x / 2, y: rider.y };
  const hp = bed.state.view.w;
  return addEnemy(bed.state, {
    body: idOf(bed, land, name), role: 'Swarmer', hpClass: 'Boss', form: 'giant', owner: 'boss', pos, prev: { ...pos }, vel: { x: 0, y: 0 },
    radius: bed.data.number('enemy_giant_body_radius_L'), hurtRadius: bed.data.number('enemy_giant_hurt_radius_L'), hp, maxHp: hp,
    spawnTick: bed.state.clock.tick, onScreenTick: bed.state.clock.tick, targetable: true, contact: false, contactClass: 'Hit',
    slowMult: 1, stunUntil: 0, carriesGold: false, gone: false, status: {}, ai,
  });
}

/** A giant in view (l.583: "If it is not visible ... only ordinary elemental finish plays"): a quarter of the view's width from the rider. */
function seen(bed: Bed, land: number, name: string): Enemy {
  const e = giant(bed, land, name);
  e.pos = { x: bed.state.rider.pos.x + bed.state.view.w / 4, y: bed.state.rider.pos.y };
  e.prev = { ...e.pos };
  return e;
}

/** The place of an end, from the rider. */
const at = (bed: Bed, off: Vec = FAR): Vec => ({ x: bed.state.rider.pos.x + off.x, y: bed.state.rider.pos.y + off.y });

/** The end of a giant's inherited attack, said as the boss says it. */
function ended(bed: Bed, e: Enemy, card: string, where: Vec, blocked = false): void {
  bed.ctx.modules.enemies.landRuleEnded!(bed.state, bed.ctx, e, { at: where, dir: DIR, card, blocked });
}

const pulsesOf = (bed: Bed): Hazard[] => bed.state.hazards.filter((h) => h.own['hand'] === PULSE && h.phase !== 'spent');
const snagsOf = (bed: Bed): Hazard[] => bed.state.hazards.filter((h) => h.own['hand'] === SNAG && h.phase !== 'spent');
const poolsOf = (bed: Bed): Hazard[] => bed.state.hazards.filter((h) => h.own['hand'] === BILE_POOL && h.phase !== 'spent');

/** A slowing patch of no rule, as an elite's own card lays one (ENEMIES-elites.md l.143, the Hex-Cross Root Glyph). */
function glyph(bed: Bed, where: Vec, phase: Hazard['phase']): Hazard {
  const t = snagTimes();
  const liveAt = bed.state.clock.tick + bed.ctx.ticks(t.tell);
  return addHazard(bed.state, {
    ownerId: -1, owner: 'enemies', attack: 'Hex-Cross Root Glyph', class: NEUTRAL_CLASS, phase,
    shape: { kind: 'circle', x: where.x, y: where.y, r: snagRadius() }, liveAt, endAt: liveAt + bed.ctx.ticks(t.live), once: false, raw: 0,
    effect: 'slow', share: bed.data.number('BriarSpeedShare'), own: { stays: true },
  });
}

/** A middle boss's warning that begins on this tick, as the boss writes it; the tick its field clears. */
function warn(bed: Bed, more: Partial<BossFight> = {}): number {
  const tick = bed.state.clock.tick;
  bed.state.boss = {
    fight: 0, last: false, card: '', enemyId: -1, stage: 'warning', warningUntil: tick + bed.ctx.ticks(settingNumber('boss_warning_s')),
    ring: null, open: false, openUntil: 0, own: {}, ...more,
  };
  return tick + bed.ctx.ticks(proseNumber('boss_warning_field_clears_at_s'));
}

describe('LR74, Land 2: the Giant Briar Thrall carries Briar Snags (boss-cards/LA2-blackwood-weald.md l.190)', () => {
  it('a completed Giant Hook leaves the regular\'s snag at the fan tip the boss names: the unscaled rule, its disk, its tell, its live time, its share', { timeout: RIDE_LIMIT_MS }, () => {
    const bed = bedOn(2);
    const e = giant(bed, 2, THRALL);
    const tip = at(bed);
    ended(bed, e, HOOK, tip);
    const snags = snagsOf(bed);
    expect(snags.length).toBe(1);
    const s = snags[0]!;
    const t = snagTimes();
    expect(s.shape).toEqual({ kind: 'circle', x: tip.x, y: tip.y, r: snagRadius() });
    expect(s.own['rule']).toBe(SNAG_RULE);
    expect(s.attack).toBe(SNAG_RULE);
    expect(s.phase).toBe('tell');
    expect(s.liveAt).toBe(bed.state.clock.tick + bed.ctx.ticks(t.tell));
    expect(s.endAt).toBe(s.liveAt + bed.ctx.ticks(t.live));
    expect(s.effect).toBe('slow');
    expect(s.share).toBe(bed.data.number('BriarSpeedShare'));
    expect(s.raw).toBe(0);
    expect(s.class).toBe(NEUTRAL_CLASS);
    expect(s.ownerId).toBe(e.id);
    expect(s.mark?.kind).toBe('patch');
  });

  it('`LandRule.BriarSnagsCap` holds the giant as it holds a regular: with the cap full a second completed Hook leaves none', { timeout: RIDE_LIMIT_MS }, () => {
    const bed = bedOn(2);
    const e = giant(bed, 2, THRALL);
    const cap = ruleCap(bed.state, bed.ctx, 'LandRule.BriarSnagsCap');
    const span = snagRadius() * 8;
    for (let i = 0; i < cap; i++) ended(bed, e, HOOK, at(bed, { x: FAR.x + i * span, y: FAR.y }));
    expect(snagsOf(bed).length).toBe(cap);
    ended(bed, e, HOOK, at(bed, AWAY));
    expect(snagsOf(bed).length).toBe(cap);
  });

  it('the giant\'s snag and a regular\'s are one count: with a regular\'s snag standing under a cap of one, the giant\'s Hook leaves none', { timeout: RIDE_LIMIT_MS }, () => {
    const bed = bedOn(2);
    expect(ruleCap(bed.state, bed.ctx, 'LandRule.BriarSnagsCap')).toBe(1);
    const regular = bed.put(bodyId(bed.data, 'LA2', SNAG_CARRIERS[0]!), 'regular', at(bed, { x: AWAY.x * 4, y: 0 }));
    expect(leaveSnag(bed.state, bed.ctx, hostOf(bed.state, bed.ctx), regular, at(bed, AWAY))).not.toBeNull();
    ended(bed, giant(bed, 2, THRALL), HOOK, at(bed));
    expect(snagsOf(bed).length).toBe(1);
  });

  it('"The others carry none": no other giant of the land leaves a snag at the end of its inherited attack', { timeout: RIDE_LIMIT_MS }, () => {
    const bed = bedOn(2);
    const others = otherGiants(bed, 2, THRALL);
    expect(others.length).toBeGreaterThan(0);
    for (const name of others) ended(bed, giant(bed, 2, name), HOOK, at(bed));
    expect(snagsOf(bed)).toEqual([]);
  });

  it('the snag\'s place reads nothing of the boss\'s own bag and writes nothing into it: a bag that holds keys of the enemies\' names keeps them, and the land\'s count of places is asked as of a body that holds none', { timeout: RIDE_LIMIT_MS }, () => {
    const bed = bedOn(2);
    const bag = { place: 0, off: 0, hz: 7 };
    const e = giant(bed, 2, THRALL, { ...bag });
    ended(bed, e, HOOK, at(bed));
    expect(snagsOf(bed).length).toBe(1);
    expect(e.ai).toEqual(bag);
  });
});

describe('LR74, Land 3: the Giant Marsh Leech carries Lingering Bile (boss-cards/LA3-blighted-mire.md l.200)', () => {
  it('a completed Giant Cut-in leaves the regular\'s pool at its landing point: the unscaled rule, its full Landing ring, its tell, its live time, one Graze', { timeout: RIDE_LIMIT_MS }, () => {
    const bed = bedOn(3);
    const e = giant(bed, 3, LEECH);
    const feet = at(bed);
    ended(bed, e, CUT, feet);
    const pools = poolsOf(bed);
    expect(pools.length).toBe(1);
    const p = pools[0]!;
    const m = bileMeasures();
    expect(p.shape).toEqual({ kind: 'circle', x: feet.x, y: feet.y, r: m.radius });
    expect(p.own['rule']).toBe(BILE_RULE);
    expect(p.phase).toBe('tell');
    expect(p.tellAt).toBe(bed.state.clock.tick);
    expect(p.liveAt).toBe(bed.state.clock.tick + bed.ctx.ticks(m.tell));
    expect(p.endAt).toBe(p.liveAt + bed.ctx.ticks(m.live));
    expect(p.class).toBe('Graze');
    expect(p.once).toBe(true);
    expect(p.raw).toBe(hostOf(bed.state, bed.ctx).raw('Graze'));
    expect(p.raw).toBeGreaterThan(0);
    expect(p.ownerId).toBe(e.id);
  });

  it('"No pool from ... an interrupted Cut-in": a rush a solid stopped short leaves none', { timeout: RIDE_LIMIT_MS }, () => {
    const bed = bedOn(3);
    ended(bed, giant(bed, 3, LEECH), CUT, at(bed), true);
    expect(poolsOf(bed)).toEqual([]);
  });

  it('`LandRule.LingeringBileCap` holds the giant: with the cap full a second completed Cut-in leaves none', { timeout: RIDE_LIMIT_MS }, () => {
    const bed = bedOn(3);
    const e = giant(bed, 3, LEECH);
    const cap = ruleCap(bed.state, bed.ctx, 'LandRule.LingeringBileCap');
    const span = bileMeasures().radius * 8;
    for (let i = 0; i < cap; i++) ended(bed, e, CUT, at(bed, { x: FAR.x + i * span, y: FAR.y }));
    expect(poolsOf(bed).length).toBe(cap);
    ended(bed, e, CUT, at(bed, AWAY));
    expect(poolsOf(bed).length).toBe(cap);
  });

  it('"The others carry none": no other giant of the land leaves a pool, and the Leech leaves none of the other land\'s rule', { timeout: RIDE_LIMIT_MS }, () => {
    const bed = bedOn(3);
    const others = otherGiants(bed, 3, LEECH);
    expect(others.length).toBeGreaterThan(0);
    for (const name of others) ended(bed, giant(bed, 3, name), CUT, at(bed));
    expect(poolsOf(bed)).toEqual([]);
    ended(bed, giant(bed, 3, LEECH), CUT, at(bed));
    expect(snagsOf(bed)).toEqual([]);
  });
});

describe('LR74, Land 6: the Giant Hellhound and the Giant Iron Juggernaut carry Cinder Fall (boss-cards/LA6-ashen-citadel.md l.192, l.206)', () => {
  /** The killing hit on a middle giant, as the boss asks it (src/sim/boss/index.ts, die): the enemies' kill, once, the body at its final feet. */
  const kill = (bed: Bed, e: Enemy): void => bed.ctx.modules.enemies.kill(bed.state, bed.ctx, e.id, null);

  it('the giant\'s death plays the regular\'s Cinder Fall, once, at its final feet: the unscaled rule, its disk, its tell, its strike, one Graze', { timeout: RIDE_LIMIT_MS }, () => {
    for (const name of CINDER_GIANTS) {
      const bed = bedOn(6);
      const e = seen(bed, 6, name);
      const feet = { ...e.pos };
      const tick = bed.state.clock.tick;
      kill(bed, e);
      const pulses = pulsesOf(bed);
      expect(pulses.length, name).toBe(1);
      const h = pulses[0]!;
      const m = cinderMeasures();
      expect(h.shape, name).toEqual({ kind: 'circle', x: feet.x, y: feet.y, r: m.radius });
      expect(h.phase).toBe('tell');
      expect(h.liveAt - tick).toBe(bed.ctx.ticks(m.tell));
      expect(h.endAt - h.liveAt).toBe(bed.ctx.ticks(m.strike));
      expect(h.attack).toBe(CINDER_RULE);
      expect(h.owner).toBe('enemies');
      // The regular's own in every other word: its class, its one strike, its raw, its card, its clip.
      // A regular's, on a bed of its own (l.523: a cap of one on the land's first levels).
      const beside = bedOn(6);
      const o = beside.put(bodyId(beside.data, 'LA6', CINDER_CARRIERS[0]!), 'regular', at(beside, { x: -m.radius * 4, y: 0 }));
      beside.ctx.modules.enemies.kill(beside.state, beside.ctx, o.id, null);
      const regular = pulsesOf(beside).find((p) => p.ownerId === o.id);
      expect(regular, 'the regular\'s pulse, to read beside it').toBeDefined();
      for (const key of ['class', 'once', 'raw', 'card', 'clip', 'effect', 'attack'] as const) expect(h[key], `${name}: ${key}`).toEqual(regular![key]);
      expect(h.endAt - h.liveAt).toBe(regular!.endAt - regular!.liveAt);
      expect((h.shape as { r: number }).r).toBe((regular!.shape as { r: number }).r);
      // Once per corpse: a second kill asked of the body that is gone lays none.
      kill(bed, e);
      expect(pulsesOf(bed).length, name).toBe(1);
    }
  });

  it('the death is the arena\'s boundary first and the rule after: the pulses that stood are spent by it, and its own is the one that stands', { timeout: RIDE_LIMIT_MS }, () => {
    const bed = bedOn(6);
    const cap = ruleCap(bed.state, bed.ctx, 'LandRule.CinderFallCap');
    const body = bodyId(bed.data, 'LA6', CINDER_CARRIERS[0]!);
    // Regulars' deaths to the cap, in view and clear of one another: a step of four disks' radii from the rider, away from the giant.
    const step = cinderMeasures().radius * 4;
    for (let n = 0; n < cap; n++) {
      const o = bed.put(body, 'regular', at(bed, { x: -step * (n + 1), y: 0 }));
      bed.ctx.modules.enemies.kill(bed.state, bed.ctx, o.id, null);
    }
    expect(step * cap).toBeLessThan(bed.state.view.w / 2);
    expect(pulsesOf(bed).length).toBe(cap);
    // With the cap full a regular's death plays none (l.583, "already capped").
    const over = bed.put(body, 'regular', at(bed, { x: 0, y: step }));
    bed.ctx.modules.enemies.kill(bed.state, bed.ctx, over.id, null);
    expect(pulsesOf(bed).length).toBe(cap);
    const e = seen(bed, 6, CINDER_GIANTS[0]);
    kill(bed, e);
    expect(pulsesOf(bed).map((h) => h.ownerId)).toEqual([e.id]);
  });

  it('"The others carry none": no other giant of the land plays it at its death, and no giant of another land', { timeout: RIDE_LIMIT_MS }, () => {
    const others = otherGiants(bed6(), 6, CINDER_GIANTS[0]).filter((n) => n !== CINDER_GIANTS[1]);
    expect(others.length).toBeGreaterThan(0);
    for (const name of others) {
      const bed = bedOn(6);
      kill(bed, seen(bed, 6, name));
      expect(pulsesOf(bed), name).toEqual([]);
    }
    for (const [land, name] of [[2, THRALL], [3, LEECH]] as const) {
      const bed = bedOn(land);
      kill(bed, seen(bed, land, name));
      expect(pulsesOf(bed), name).toEqual([]);
    }
  });

  it('"Clear, despawn and called-helper removal never trigger it": a giant taken off the field by a removal plays none', { timeout: RIDE_LIMIT_MS }, () => {
    const bed = bedOn(6);
    const e = seen(bed, 6, CINDER_GIANTS[0]);
    bed.ctx.modules.enemies.remove(bed.state, bed.ctx, e.id, 'faded');
    expect(pulsesOf(bed)).toEqual([]);
  });

  it('no end of its inherited attack plays it: the rule is its death\'s alone', { timeout: RIDE_LIMIT_MS }, () => {
    const bed = bedOn(6);
    const e = seen(bed, 6, CINDER_GIANTS[0]);
    ended(bed, e, CUT, at(bed));
    expect(bed.state.hazards.filter((h) => h.phase !== 'spent')).toEqual([]);
  });
});

describe('Land 2\'s D3: a rule\'s effect is not laid over a slowing patch that waits or stands (ENEMIES-behaviours.md l.519, "or obscure another mark")', () => {
  const lay = (bed: Bed, where: Vec): Hazard | null => {
    const carrier = bed.put(bodyId(bed.data, 'LA2', SNAG_CARRIERS[0]!), 'regular', at(bed, { x: AWAY.x * 4, y: 0 }));
    return leaveSnag(bed.state, bed.ctx, hostOf(bed.state, bed.ctx), carrier, where);
  };

  it('a slowing patch of no rule in its tell bars the site: no snag is laid where their two disks meet', { timeout: RIDE_LIMIT_MS }, () => {
    const bed = bedOn(2);
    const where = at(bed);
    glyph(bed, where, 'tell');
    expect(lay(bed, { x: where.x + snagRadius(), y: where.y })).toBeNull();
  });

  it('a live one bars it too, and beside it, clear of its disk, the snag is laid', { timeout: RIDE_LIMIT_MS }, () => {
    const bed = bedOn(2);
    const where = at(bed);
    glyph(bed, where, 'live');
    expect(lay(bed, { x: where.x + snagRadius(), y: where.y })).toBeNull();
    expect(lay(bed, { x: where.x + snagRadius() * 4, y: where.y })).not.toBeNull();
  });

  it('a spent one bars nothing', { timeout: RIDE_LIMIT_MS }, () => {
    const bed = bedOn(2);
    const where = at(bed);
    glyph(bed, where, 'spent');
    expect(lay(bed, where)).not.toBeNull();
  });
});

describe('Land 2\'s D4: a snag that waits or stands is dropped at an arena\'s boundary (ENEMIES-behaviours.md l.517)', () => {
  /** One tick as the loop orders it: the enemies' move, then the clean-up. */
  const tick = (bed: Bed): void => bed.step();

  it('at the field\'s clearing of a fight\'s warning a snag in its tell and a live one are spent, on the clearing\'s own tick and not before', { timeout: RIDE_LIMIT_MS }, () => {
    const bed = bedOn(2);
    const later = bed.data.number('LandRule.BriarSnagsCap');
    // Two snags at once: a level where the rule's own cap holds, if it is more than one; else one snag is the case.
    for (let level = 1; level <= 10 && ruleCap(bed.state, bed.ctx, 'LandRule.BriarSnagsCap') !== later; level++) bed.state.meta.level = { ...bed.state.meta.level, level };
    const carrier = bed.put(bodyId(bed.data, 'LA2', SNAG_CARRIERS[0]!), 'regular', at(bed, { x: AWAY.x * 4, y: 0 }));
    carrier.slowMult = 0;
    const host = hostOf(bed.state, bed.ctx);
    const first = leaveSnag(bed.state, bed.ctx, host, carrier, at(bed));
    expect(first).not.toBeNull();
    const t = snagTimes();
    for (let n = 0; n <= bed.ctx.ticks(t.tell); n++) tick(bed);
    expect(first!.phase).toBe('live');
    const second = leaveSnag(bed.state, bed.ctx, hostOf(bed.state, bed.ctx), carrier, at(bed, AWAY));
    if (later > 1) expect(second?.phase).toBe('tell');
    const clearAt = warn(bed);
    expect(clearAt).toBeLessThan(first!.endAt);
    for (let n = 0; n < bed.ctx.ticks(settingNumber('boss_warning_s')) && bed.state.clock.tick < clearAt - 1; n++) tick(bed);
    expect(snagsOf(bed).length, 'on the tick before the clearing they stand').toBe(second ? 2 : 1);
    tick(bed);
    expect(bed.state.clock.tick).toBe(clearAt);
    expect(snagsOf(bed)).toEqual([]);
  });

  it('at a fight\'s end the giant\'s snag and the giant\'s pool are spent: the arena\'s other boundary', { timeout: RIDE_LIMIT_MS }, () => {
    for (const [land, name, card, of] of [[2, THRALL, HOOK, snagsOf], [3, LEECH, CUT, poolsOf]] as const) {
      const bed = bedOn(land);
      const e = giant(bed, land, name);
      warn(bed, { enemyId: e.id, stage: 'fight' });
      ended(bed, e, card, at(bed));
      tick(bed);
      expect(of(bed).length, `${name}: it stands while the fight goes on`).toBe(1);
      bed.state.boss = { ...bed.state.boss!, stage: 'dying' };
      tick(bed);
      expect(of(bed), `${name}: spent at the fight's end`).toEqual([]);
    }
  });

  it('a middle giant\'s death is its fight\'s end: its snag and its pool are spent by its kill, on the kill\'s own tick', { timeout: RIDE_LIMIT_MS }, () => {
    // The boss ends a middle fight inside the killing hit (src/sim/boss/index.ts, die: the enemies' kill, then
    // `state.boss = null`), so no tick of the rules reads its stage 'dying' or 'dead'.
    for (const [land, name, card, of] of [[2, THRALL, HOOK, snagsOf], [3, LEECH, CUT, poolsOf]] as const) {
      const bed = bedOn(land);
      const e = giant(bed, land, name);
      warn(bed, { enemyId: e.id, stage: 'fight' });
      ended(bed, e, card, at(bed));
      tick(bed);
      expect(of(bed).length, `${name}: it stands while the fight goes on`).toBe(1);
      bed.ctx.modules.enemies.kill(bed.state, bed.ctx, e.id, null);
      expect(of(bed), `${name}: spent by the kill`).toEqual([]);
    }
  });

  it('the Cinder Fall a giant\'s death plays is laid after that boundary and stands: its tell runs, it goes live', { timeout: RIDE_LIMIT_MS }, () => {
    const bed = bedOn(6);
    const e = seen(bed, 6, CINDER_GIANTS[0]);
    warn(bed, { enemyId: e.id, stage: 'fight' });
    tick(bed);
    bed.ctx.modules.enemies.kill(bed.state, bed.ctx, e.id, null);
    bed.state.boss = null;
    const pulse = pulsesOf(bed)[0];
    expect(pulse?.phase).toBe('tell');
    for (let n = 0; n < bed.ctx.ticks(cinderMeasures().tell) && pulse!.phase === 'tell'; n++) tick(bed);
    expect(pulse!.phase).toBe('live');
  });

  it('nothing is dropped while a fight goes on, or with no boss at all', { timeout: RIDE_LIMIT_MS }, () => {
    const bed = bedOn(2);
    const e = giant(bed, 2, THRALL);
    ended(bed, e, HOOK, at(bed));
    tick(bed);
    expect(snagsOf(bed).length).toBe(1);
    warn(bed, { enemyId: e.id, stage: 'fight' });
    tick(bed);
    expect(snagsOf(bed).length).toBe(1);
  });
});
