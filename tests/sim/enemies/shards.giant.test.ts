// Shatter Shards at a giant (game-plan/ENEMIES-bosses.md l.612, LR74: "a giant ... is a regular made large,
// so in lands 2 to 8 it also carries its land's rule wherever its regular carries it ... These giants carry
// it: ... Giant Snow Stalker (Shatter Shards) ... The others carry none. Its size, caps and timing are as
// the behaviours file's shared giant cards set them; no card rescales them."; game-plan/boss-cards/
// LA5-frostpeak-pass.md, Giant Snow Stalker, Attacks inherited: "carries Shatter Shards under LR74, using the
// sizes, caps and timing in `game-plan/ENEMIES-behaviours.md`"; Giant Frost Draugr and Giant Glacial Ram:
// "no Shatter Shards").
// The boss says a giant's completed inherited attack through the contract's seam (R89, EnemiesModule.
// landRuleEnded); the enemies' module hands it to the list of the land's rules; this file holds what the
// rule of LA5 does with it. The land's ride of it: tests/lands/la5/giant-shards.test.ts.
// Every number is read from the data. No number of the game is typed here.
import { describe, expect, it } from 'vitest';
import { addEnemy, hashState } from '../../../src/sim/contract/index';
import type { DataId, Enemy, Hazard, LandRuleEnd, LevelId, Vec } from '../../../src/sim/contract/index';
import { hostOf } from '../../../src/sim/enemies/index';
import { ruleCap, ruleInPlay } from '../../../src/sim/enemies/landrule';
import { classOf } from '../../../src/sim/enemies/reads';
import { RAY, SHARD_GIANTS, SHARD_RULE, carriesShards, shardMeasures } from '../../../src/sim/enemies/shards';
import { makeBed } from './driver';
import type { Bed } from './driver';

const CARD = 'Shatter Shards, LA5 Flanker, Skirmisher and Sapper';
const CUT_IN = 'Giant Cut-in, inherited giant Pack Flanker move';
const CAP = 'LandRule.ShatterShardsCap';
/** The land of the rule and another land with a giant of its own: places in the order of the lands. */
const LAND = 5;
const OTHER_LAND = 7;
const GIANT = 'Giant Snow Stalker';
const NO_SHARDS = ['Giant Frost Draugr', 'Giant Glacial Ram'] as const;
const OTHER_GIANT = 'Giant Gloam Hound';
const RIGHT: Vec = { x: 1, y: 0 };
const m = shardMeasures();

/** The level of a land whose order of fights holds a body of this name. */
function levelOf(bed: Bed, land: number, name: string): LevelId {
  const of = bed.data.tables.levels.find((l) => l.number === land)!;
  const level = of.levels.find((l) => l.fights.some((f) => f.body === name));
  if (!level) throw new Error(`no level of land ${land} holds a fight of ${name}`);
  return `LA${land}.${level.level}` as LevelId;
}

/** A bed on the level of the land where the giant's fight stands. */
function bedOf(name: string, land = LAND): Bed {
  const bed = makeBed(undefined, undefined, levelOf(makeBed(), land, name));
  bed.step();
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

/** A giant as the boss makes it (src/sim/boss/index.ts, the body of a fight), in the view, `i` places down. */
function giant(bed: Bed, name: string, land = LAND, i = 0): Enemy {
  const rider = bed.state.rider.pos;
  const pos = { x: rider.x + m.reach, y: rider.y + i * m.reach * 3 };
  const hp = bed.data.number('enemy_giant_body_radius_L') + bed.state.view.w;
  return addEnemy(bed.state, {
    body: idOf(bed, land, name), role: 'Pack Flanker', hpClass: 'Boss', form: 'giant', owner: 'boss', pos, prev: { ...pos }, vel: { x: 0, y: 0 },
    radius: bed.data.number('enemy_giant_body_radius_L'), hurtRadius: bed.data.number('enemy_giant_hurt_radius_L'), hp, maxHp: hp,
    spawnTick: bed.state.clock.tick, onScreenTick: bed.state.clock.tick, targetable: true, contact: false, contactClass: 'Hit',
    slowMult: 1, stunUntil: 0, carriesGold: false, gone: false, status: {}, ai: {},
  });
}

/** The end of a giant's lunge as the boss says it: its stopped feet, its bearing. */
const endOf = (e: Enemy, dir: Vec = RIGHT): LandRuleEnd => ({ at: { ...e.pos }, dir, card: CUT_IN, blocked: false });
const raysOf = (bed: Bed, e: Enemy): Hazard[] => bed.state.hazards.filter((h) => h.own['hand'] === RAY && h.ownerId === e.id);
const turnOf = (h: Hazard): number => Math.atan2(h.own['uy'] as number, h.own['ux'] as number);

describe('Shatter Shards at a giant: who carries it (ENEMIES-bosses.md l.612, LR74)', () => {
  it('the one giant the rule names is the Giant Snow Stalker', () => {
    expect(SHARD_GIANTS).toEqual([GIANT]);
  });

  it('the Giant Snow Stalker carries the rule as the body of a fight', () => {
    const bed = bedOf(GIANT);
    expect(carriesShards(bed.ctx, giant(bed, GIANT))).toBe(true);
  });

  it.each(NO_SHARDS)('the %s carries none', (name) => {
    const bed = bedOf(name);
    expect(carriesShards(bed.ctx, giant(bed, name))).toBe(false);
  });

  it('a giant of another land carries none', () => {
    const bed = bedOf(GIANT);
    expect(carriesShards(bed.ctx, giant(bed, OTHER_GIANT, OTHER_LAND))).toBe(false);
  });
});

describe('Shatter Shards at a giant: the cast at the end of its inherited lunge, through the seam (R89)', () => {
  it('the Giant Snow Stalker: three rays from its stopped feet, the centre on its bearing, sized and timed as a regular\'s', () => {
    const bed = bedOf(GIANT);
    const e = giant(bed, GIANT);
    const tick = bed.state.clock.tick;
    bed.ctx.modules.enemies.landRuleEnded!(bed.state, bed.ctx, e, endOf(e));
    const rays = raysOf(bed, e).sort((a, b) => Number(b.own['place'] === true) - Number(a.own['place'] === true) || a.id - b.id);
    const cls = classOf(CARD);
    expect(rays.map((h) => Math.round(turnOf(h) / m.side))).toEqual([0, -1, 1]);
    for (const h of rays) {
      expect(h).toMatchObject({
        owner: 'enemies', attack: SHARD_RULE, card: CARD, class: cls, phase: 'tell', once: true, raw: hostOf(bed.state, bed.ctx).raw(cls),
        liveAt: tick + bed.ctx.ticks(m.tell), endAt: tick + bed.ctx.ticks(m.tell) + bed.ctx.ticks(m.flight), tellAt: tick, group: rays[0]!.id,
      });
      expect(h.shape).toMatchObject({ kind: 'capsule', x0: e.pos.x, y0: e.pos.y, r: m.radius });
      expect(Math.hypot((h.shape as { x1: number }).x1 - e.pos.x, (h.shape as { y1: number }).y1 - e.pos.y)).toBeCloseTo(m.reach);
    }
  });

  it('the cast is one instance of the rule, under the rule\'s own cap: a second end while it stands lays none where the cap is one', () => {
    const bed = bedOf(GIANT);
    const e = giant(bed, GIANT);
    const second = giant(bed, GIANT, LAND, 1);
    bed.ctx.modules.enemies.landRuleEnded!(bed.state, bed.ctx, e, endOf(e));
    expect(ruleInPlay(bed.state, SHARD_RULE)).toBe(1);
    // The level of the giant's fight is before the level from which the rule's own setting holds: the cap is one.
    expect(ruleCap(bed.state, bed.ctx, CAP)).toBe(1);
    bed.ctx.modules.enemies.landRuleEnded!(bed.state, bed.ctx, second, endOf(second));
    expect(raysOf(bed, second)).toEqual([]);
    expect(ruleInPlay(bed.state, SHARD_RULE)).toBe(1);
  });

  it.each(NO_SHARDS)('the %s: its end lays nothing and writes nothing', (name) => {
    const bed = bedOf(name);
    const e = giant(bed, name);
    const before = hashState(bed.state);
    bed.ctx.modules.enemies.landRuleEnded!(bed.state, bed.ctx, e, endOf(e));
    expect(raysOf(bed, e)).toEqual([]);
    expect(hashState(bed.state)).toBe(before);
  });
});
