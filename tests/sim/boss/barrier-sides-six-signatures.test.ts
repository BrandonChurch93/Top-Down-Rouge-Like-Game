// NO SOLID OF A SIGNATURE HAS A SIDE OF NOTHING: the six makers no test held yet (the lead's row of Dec 5,
// 2026, 8:44 PM MT: "the barrier test of the six makers not yet tested. The rule to hold: no maker can raise a
// barrier with a side of nothing (zero or under 1/1024 L)"). Why: the scene's loop that asks a danger mark
// under a solid's box ran without end on a box with a side of 8.88e-16 L. The roles' own two makers (the
// Skylord's block, the Runner's wall) are held by tests/sim/boss/barrier-sides.test.ts, the lords' one by
// tests/sim/boss/lords/barrier-sides.test.ts; these six are the signatures' (each checked by reading main
// bb9f84f1, Dec 5, 2026, and by the census of clause 1):
//   - the stake of Thorn Stakes (src/sim/boss/marksman-la2.ts, `shot`): a circle, `huntmistress.stake_diameter_L`
//     across;
//   - the mirror of Sun-Mirror Flank (marksman-la4.ts, `stand`): a capsule, `sunarcher.mirror_width_L` long
//     and `sunarcher.mirror_thick_L` deep, turned as its face looks;
//   - the disk of Bellside Sinkhole (breaker-la3.ts, `struck`): a circle, the Smash's own ring (card B2);
//   - the cluster of Ice-Spike Box-In (bombardier-la5.ts, `clusterOf`): a circle, `mortarman.spike_across_L`
//     across;
//   - the stone of Standing Stone (breaker-la7.ts, `plant`): a circle, `boggart.stone_across_L` across;
//   - the drum of Loose Drum (breaker-la8.ts, `drumShape`): a capsule, `titan.drum_long_L` long and
//     `titan.drum_across_L` across, along a compass axis.
// A SIDE is a side of the box that holds the solid's shape on the ground (`sidesOf`), as the roles' builder's
// test reads it: of a circle twice its radius both ways; of a capsule twice its radius and its spine's reach,
// each way.
//
// NOTHING (`NOTHING_L`): the lead's own bound, his row's words above. The row's, no number of the game: no
// rule and no data reads it.
// THE LEAST OF A MAKER, a PICK (no line of the plan names a least side of a barrier; the lords' builder's
// pick for his one maker is the same): the least of the lengths the maker's own card states for its solid,
// as the data holds them, and it is asked of the solid's own depth (a turned capsule's box is broader than
// the capsule is deep, so the box alone would let a thin mirror by). So "no depth under its maker's least,
// no length over its greatest" says both that the solid is no thinner than its card and that it is no more
// than the card's solid. To undo: another least a maker.
// NOT the least here: the knight's body radius, the roles' builder's pick for the roles' two makers. By the
// data as it stands the stake's width and the mirror's depth are both under it; clause 2 prints the three
// lengths and judges none by it (the pick is his for his two makers alone, as his file says).
//
// One clause, one test:
//   1. the census, by the files' own text: of the boss's files outside the lords' folder, those that ask the
//      field to raise are these six and the roles' two; another fails here until it is listed with its least;
//   2. by the data: each length a maker reads for its solid is a length, at least NOTHING; a capsule is at
//      least as long as deep; and in every land and form of the three roles no barrier that stands as the
//      fight begins has a side under NOTHING;
//   3. by the ride: in its own land, on both forms, each maker raised a solid, and every solid it raised has
//      both sides of its box and its own depth at least NOTHING, its depth no less than its maker's least, its
//      length and its box's greater side no more than its maker's greatest;
//   4. the judge has teeth: a round of no radius, a capsule of no depth, a side that is no number and a side
//      a hair under NOTHING are each refused, and a side of NOTHING itself is let through.
// No number of the game is typed here.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { levels } from '../../../src/data/index';
import type { Barrier, LevelId, SolidShape, Vec } from '../../../src/sim/contract/index';
import { bombardierOwn } from '../../../src/sim/boss/bombardier';
import type { BombardierKit } from '../../../src/sim/boss/bombardier';
import { boxInOwn, iceSpikeBoxIn } from '../../../src/sim/boss/bombardier-la5';
import { bellsideSinkhole, sinkholeOwn } from '../../../src/sim/boss/breaker-la3';
import { standingStone, standingStoneOwn } from '../../../src/sim/boss/breaker-la7';
import { looseDrum, looseDrumOwn } from '../../../src/sim/boss/breaker-la8';
import { marksmanOwn } from '../../../src/sim/boss/marksman';
import type { MarksmanKit } from '../../../src/sim/boss/marksman';
import { thornOwn, thornStakes } from '../../../src/sim/boss/marksman-la2';
import { mirrorOwn, sunMirrorFlank } from '../../../src/sim/boss/marksman-la4';
import type { RoleKit, RoleName } from '../../../src/sim/boss/role';
import { rolesOn } from '../../../src/sim/boss/roles';
import { at, rideTo, roleFixture, tick, until, untilPhase } from './role-helpers';
import type { RoleFixture } from './role-helpers';
import { bossBody, bossFixture, enter, hazard, own as frameOwn, planNumber, rideTo as frameRideTo, tick as frameTick, until as frameUntil, untilPhase as frameUntilPhase } from './helpers';
import type { BossFixture } from './helpers';

/**
 * The time limit of every test of this file, in the machine's milliseconds: a named number of its own (the
 * lead's rule 1 of Dec 4, 2026, 1:22 AM MT). The Breakers' rides go through the frame itself
 * (src/sim/boss/index.ts), so the file takes the limit of a test that rides the real loop. No number of the game.
 */
const FILE_MS = 240_000;
vi.setConfig({ testTimeout: FILE_MS });

/** A side of nothing, the lead's own bound (the header): one part of this many of a length. The row's, no number of the game. */
const PARTS_OF_A_LENGTH = 1024;
const NOTHING_L = 1 / PARTS_OF_A_LENGTH;
/** What the rounding of a turned capsule's box may leave: a bound of the arithmetic, far under NOTHING; no number of the game. */
const ROUND = 1e-9;

const BOSS_FILES = join(import.meta.dirname, '..', '..', '..', 'src', 'sim', 'boss');
/** The makers of the roles' own files, held by tests/sim/boss/barrier-sides.test.ts and not judged here. */
const ROLES_MAKERS = ['runner.ts', 'skylord.ts'];

/** The two sides of the box that holds a solid's shape on the ground, in L. */
function sidesOf(shape: SolidShape): [number, number] {
  if (shape.kind === 'circle') return [shape.r * 2, shape.r * 2];
  return [(Math.abs(shape.hx) + shape.r) * 2, (Math.abs(shape.hy) + shape.r) * 2];
}

type Role = 'Marksman' | 'Breaker' | 'Bombardier';
const FORMS = [false, true];
const formOf = (strong: boolean): string => (strong ? ' stronger' : '');
/** The lands whose levels hold a fight of a role in a form. */
const landsOf = (role: RoleName, strong: boolean): number[] =>
  levels.filter((l) => l.levels.some((lv) => lv.fights.some((x) => x.role === role && (x.strongerForm === true) === strong))).map((l) => l.number);

/** A role as it is built, with every land's signature as roles.ts hands it, in its fight of a land and form. */
function built<K extends RoleKit>(role: 'Marksman' | 'Bombardier', strong: boolean, land: number): RoleFixture<K> {
  const f = roleFixture((frame) => rolesOn(frame)[role]!, role, strong, land) as unknown as RoleFixture<K>;
  // The roles' test frame counts no solid in its way-out check (role-helpers.ts): a way out is found.
  f.answer = () => true;
  return f;
}
/** The Breaker in the frame itself (src/sim/boss/index.ts, with roles.ts's hand): the first such fight of the land. */
function breaker(strong: boolean, land: number): BossFixture {
  for (const lv of levels.find((l) => l.number === land)!.levels) {
    const fight = lv.fights.findIndex((x) => x.role === 'Breaker' && (x.strongerForm === true) === strong);
    if (fight < 0) continue;
    const level: LevelId = `LA${land}.${lv.level}`;
    const f = bossFixture({ level });
    enter(f, fight);
    expect(frameOwn(f).kind).toBe('breaker');
    return f;
  }
  throw new Error(`land ${land} has no ${strong ? 'stronger' : 'plain'} Breaker`);
}
/**
 * The Breaker's Smash locked (the last tick of the rest before it), with the Breaker and the rider where
 * the ride puts them: aimed from the one at the other. Gives the Smash's own ring (card B2).
 */
function smashLocked(f: BossFixture, breakerAt: Vec, riderAt: Vec): { x: number; y: number; r: number } {
  frameUntil(f, () => frameOwn(f).phase === 'rest' && frameOwn(f).attack === 'charge' && frameOwn(f).until - f.state.clock.tick <= 1, 'the last tick of the rest before the Smash');
  const b = bossBody(f);
  b.pos = { ...breakerAt };
  b.prev = { ...breakerAt };
  frameRideTo(f, riderAt);
  frameTick(f);
  expect(frameOwn(f)).toMatchObject({ phase: 'tell', attack: 'smash' });
  const mark = hazard(f).shape;
  if (mark.kind !== 'circle') throw new Error('the Smash has no ring');
  return { x: mark.x, y: mark.y, r: mark.r };
}
/** From a Breaker's middle to the middle of its Smash's ring (card B2). */
const reachOf = (f: BossFixture): number => f.data.number('enemy_boss_hurt_radius_L') + planNumber('breaker.smash.offset_L');

const standing = (f: { state: { field: { barriers?: Barrier[] } } }): Barrier[] => f.state.field.barriers ?? [];
type Numbers = (name: Parameters<BossFixture['data']['number']>[0]) => number;
interface Rode { raised: Barrier[]; n: Numbers }

/** The stakes: the fight's first fan flies, the rider off its two reserved lines, and both miss (marksman-la2.test.ts, `apart` and `fan`). */
function rideStakes(strong: boolean, land: number): Rode {
  const f = built<MarksmanKit>('Marksman', strong, land);
  const ring = f.fight.ring!;
  const body: Vec = at(ring, 2 / 3, ring.r / 2);
  f.body.pos = { ...body };
  f.body.prev = { ...body };
  rideTo(f, at(ring, 5 / 2, ring.r / 3));
  tick(f);
  expect(marksmanOwn(f.fight)).toMatchObject({ phase: 'tell', attack: 'fan' });
  untilPhase(f, 'recovery', 'fan');
  const ids = thornOwn(f.fight).stakes.map((s) => s.solid);
  const raised = standing(f).filter((b) => ids.includes(b.id));
  expect(raised.length).toBe(f.data.number('huntmistress.stake_count'));
  return { raised, n: (name) => f.data.number(name) };
}
/** The mirrors: raised once, as the fight begins. */
function rideMirrors(strong: boolean, land: number): Rode {
  const f = built<MarksmanKit>('Marksman', strong, land);
  tick(f);
  const ids = mirrorOwn(f.fight).mirrors.map((x) => x.solid);
  const raised = standing(f).filter((b) => ids.includes(b.id));
  expect(raised.length).toBe(ids.length);
  expect(raised.every((b) => b.shape.kind === 'capsule')).toBe(true);
  return { raised, n: (name) => f.data.number(name) };
}
/**
 * The disk: the Smash locked with its ring on the middle of the fight's ring, the Colossus west of it: the lip
 * fits (breaker-la3.test.ts, `offered`), and as the strike ends the disk is laid.
 */
function rideDisk(strong: boolean, land: number): Rode {
  const f = breaker(strong, land);
  const ring = f.state.boss!.ring!;
  const smash = smashLocked(f, { x: ring.x - reachOf(f), y: ring.y }, { x: ring.x, y: ring.y });
  // The disk's width by the data is the Smash's ring as this ride locked it.
  expect(smash.r).toBe(planNumber('breaker.smash.radius_L'));
  frameUntilPhase(f, 'recovery', 'smash');
  const id = sinkholeOwn(f.state.boss!).solid;
  return { raised: standing(f).filter((b) => b.id === id), n: (name) => f.data.number(name) };
}
/** The clusters: the rider in the ring's middle through the loop to its opening; every ring whose strike is over leaves one. */
function rideClusters(strong: boolean, land: number): Rode {
  const f = built<BombardierKit>('Bombardier', strong, land);
  const seen = new Map<number, Barrier>();
  until(f, () => {
    const ids = boxInOwn(f.fight).spikes.map((s) => s.solid);
    for (const b of standing(f)) if (ids.includes(b.id)) seen.set(b.id, structuredClone(b));
    rideTo(f, { x: f.fight.ring!.x, y: f.fight.ring!.y });
    return bombardierOwn(f.fight).phase === 'opening';
  }, 'the loop\'s opening');
  return { raised: [...seen.values()], n: (name) => f.data.number(name) };
}
/** The stone: the Smash locked with the Boggart on the ring's middle and the rider on its Landing ring; it is driven in as the strike begins (breaker-la7.test.ts, `planted`). */
function rideStone(strong: boolean, land: number): Rode {
  const f = breaker(strong, land);
  const ring = f.state.boss!.ring!;
  smashLocked(f, { x: ring.x, y: ring.y }, { x: ring.x + reachOf(f), y: ring.y });
  frameUntilPhase(f, 'strike', 'smash');
  const id = standingStoneOwn(f.state.boss!).solid;
  return { raised: standing(f).filter((b) => b.id === id), n: (name) => f.data.number(name) };
}
/** The drum: the same Smash, played to the first tick of its recovery, where the drum comes to lie (breaker-la8.test.ts, `smashed`). */
function rideDrum(strong: boolean, land: number): Rode {
  const f = breaker(strong, land);
  const ring = f.state.boss!.ring!;
  smashLocked(f, { x: ring.x, y: ring.y }, { x: ring.x + reachOf(f), y: ring.y });
  frameUntilPhase(f, 'recovery', 'smash');
  const ids = looseDrumOwn(f.state.boss!).drums.map((d) => d.solid);
  const raised = standing(f).filter((b) => ids.includes(b.id));
  expect(raised.every((b) => b.shape.kind === 'capsule')).toBe(true);
  return { raised, n: (name) => f.data.number(name) };
}

/**
 * THE LIST OF MAKERS: the file, the solid by its card's word, the role and the land, the lengths the maker
 * reads for its solid (a capsule's: the long one first), and the ride that brings it to its raise. A new
 * maker is added here, with its lengths, or clause 1 fails.
 */
interface Maker { file: string; what: string; role: Role; land: number; capsule: boolean; sizes: (n: Numbers) => Record<string, number>; ride: (strong: boolean, land: number) => Rode }
const MAKERS: Maker[] = [
  { file: 'marksman-la2.ts', what: 'stake', role: 'Marksman', land: thornStakes().land, capsule: false, ride: rideStakes, sizes: (n) => ({ 'huntmistress.stake_diameter_L': n('huntmistress.stake_diameter_L') }) },
  {
    file: 'marksman-la4.ts', what: 'mirror', role: 'Marksman', land: sunMirrorFlank().land, capsule: true, ride: rideMirrors,
    sizes: (n) => ({ 'sunarcher.mirror_width_L': n('sunarcher.mirror_width_L'), 'sunarcher.mirror_thick_L': n('sunarcher.mirror_thick_L') }),
  },
  // The disk is the ring of card B2 itself (breaker-la3.ts, `locked`): twice the Smash's radius across.
  { file: 'breaker-la3.ts', what: 'sinkhole disk', role: 'Breaker', land: bellsideSinkhole().land, capsule: false, ride: rideDisk, sizes: () => ({ 'breaker.smash.radius_L, twice': planNumber('breaker.smash.radius_L') * 2 }) },
  { file: 'bombardier-la5.ts', what: 'spike cluster', role: 'Bombardier', land: iceSpikeBoxIn().land, capsule: false, ride: rideClusters, sizes: (n) => ({ 'mortarman.spike_across_L': n('mortarman.spike_across_L') }) },
  { file: 'breaker-la7.ts', what: 'standing stone', role: 'Breaker', land: standingStone().land, capsule: false, ride: rideStone, sizes: (n) => ({ 'boggart.stone_across_L': n('boggart.stone_across_L') }) },
  {
    file: 'breaker-la8.ts', what: 'drum', role: 'Breaker', land: looseDrum().land, capsule: true, ride: rideDrum,
    sizes: (n) => ({ 'titan.drum_long_L': n('titan.drum_long_L'), 'titan.drum_across_L': n('titan.drum_across_L') }),
  },
];

/**
 * A solid's own two measures, in L, whichever way it is turned: its depth (twice its radius) and its length
 * (its spine and both round ends; a circle's is its depth). A turned capsule's box is broader than the
 * capsule is deep (the mirrors stand turned, by `sunarcher.mirror_angle_deg`), so the box alone would let a
 * thin one by: the depth is never more than the box's lesser side, and is judged with it.
 */
function measuresOf(shape: SolidShape): [number, number] {
  if (shape.kind === 'circle') return [shape.r * 2, shape.r * 2];
  return [shape.r * 2, (Math.hypot(shape.hx, shape.hy) + shape.r) * 2];
}

/**
 * Solids judged, and said: each one's box sides and its own depth are numbers and at least NOTHING; with a
 * maker's lengths given, its depth is no less than the least of them and its length and its box's greater
 * side no more than the greatest (to the rounding).
 */
function judge(solids: readonly { shape: SolidShape }[], where: string, lengths?: readonly number[]): string {
  for (const b of solids) {
    const [w, h] = sidesOf(b.shape);
    const [depth, long] = measuresOf(b.shape);
    expect([w, h, depth, long].every(Number.isFinite), `a solid's sides are numbers, ${where}`).toBe(true);
    expect(Math.min(w, h), `a solid's lesser side, ${where}`).toBeGreaterThanOrEqual(NOTHING_L);
    expect(depth, `a solid's depth, ${where}`).toBeGreaterThanOrEqual(NOTHING_L);
    if (lengths !== undefined) {
      expect(depth, `a solid's depth against its maker's least, ${where}`).toBeGreaterThanOrEqual(Math.min(...lengths) - ROUND);
      expect(long, `a solid's length against its maker's greatest, ${where}`).toBeLessThanOrEqual(Math.max(...lengths) + ROUND);
      expect(Math.max(w, h), `a solid's greater side against its maker's greatest, ${where}`).toBeLessThanOrEqual(Math.max(...lengths) + ROUND);
    }
  }
  const sides = solids.flatMap((b) => sidesOf(b.shape));
  const depths = solids.map((b) => measuresOf(b.shape)[0]);
  const longs = solids.map((b) => measuresOf(b.shape)[1]);
  return `${where}: ${solids.length} solids${solids.length > 0 ? `, box sides ${Math.min(...sides)} to ${Math.max(...sides)} L, depth ${Math.min(...depths)} L at least, length ${Math.max(...longs)} L at most` : ''}`;
}

describe('no solid of a signature has a side of nothing: the six makers (the lead\'s row of Dec 5, 2026, 8:44 PM MT)', () => {
  it('1. the census: of the boss\'s files outside the lords\' folder, those that ask the field to raise are these six and the roles\' two', () => {
    const files = readdirSync(BOSS_FILES).filter((name) => name.endsWith('.ts'));
    expect(files.length).toBeGreaterThan(MAKERS.length + ROLES_MAKERS.length);
    // The call itself, not a comment's word of it: `field.raise?.(` or `field.raise(`.
    const raisers = files.filter((name) => /field\.raise\??\.?\(/.test(readFileSync(join(BOSS_FILES, name), 'utf8')));
    expect(raisers.sort()).toEqual([...MAKERS.map((m) => m.file), ...ROLES_MAKERS].sort());
    // Each of the six is the signature of its own land, and no two are one file.
    expect(new Set(MAKERS.map((m) => m.file)).size).toBe(MAKERS.length);
    for (const m of MAKERS) expect(m.file.endsWith(`-la${m.land}.ts`), m.file).toBe(true);
  });

  it('2. by the data: each length a maker reads is at least NOTHING, a capsule at least as long as deep; no barrier that stands as a fight of the three roles begins has a side of nothing, in any land or form', () => {
    const rows: string[] = [];
    for (const m of MAKERS) {
      for (const strong of FORMS) {
        const lands = landsOf(m.role, strong);
        expect(lands.length).toBeGreaterThan(0);
        expect(lands.includes(m.land), `${m.what}: its land holds its role${formOf(strong)}`).toBe(true);
        for (const land of lands) {
          const f = m.role === 'Breaker' ? breaker(strong, land) : built(m.role, strong, land);
          const n: Numbers = (name) => f.data.number(name);
          const sizes = Object.entries(m.sizes(n));
          expect(sizes.length).toBe(m.capsule ? 2 : 1);
          for (const [name, size] of sizes) {
            expect(Number.isFinite(size), `${name}, land ${land}`).toBe(true);
            expect(size, `${name}, land ${land}`).toBeGreaterThanOrEqual(NOTHING_L);
          }
          // A capsule's lengths, the long one first: no shorter than deep (solidCapsule of the contract asks the same).
          if (m.capsule) expect(sizes[0]![1], `${m.what}: long against deep`).toBeGreaterThanOrEqual(sizes[1]![1]);
          const lengths = sizes.map(([, size]) => size);
          rows.push(`${m.what} (${m.file}): ${sizes.map(([name, size]) => `${name} ${size} L`).join(', ')}; least side ${Math.min(...lengths)} L, greatest ${Math.max(...lengths)} L; the knight's body radius ${n('rider_body_radius_L')} L (not the least here)`);
          judge(standing(f), `as the ${m.role}'s fight begins, land ${land}${formOf(strong)}`);
        }
      }
    }
    console.info(`barrier-sides-six-signatures, by the data (NOTHING is ${NOTHING_L} L):\n${[...new Set(rows)].join('\n')}`);
  });

  it('3. by the ride: on both forms, in its own land, each of the six raised a solid, and every solid it raised has its box\'s sides and its depth at least NOTHING, within its maker\'s least and greatest', () => {
    const rows: string[] = [];
    for (const m of MAKERS) {
      for (const strong of FORMS) {
        const rode = m.ride(strong, m.land);
        expect(rode.raised.length, `${m.what}, land ${m.land}${formOf(strong)}: raised`).toBeGreaterThan(0);
        expect(rode.raised.every((b) => b.shape.kind === (m.capsule ? 'capsule' : 'circle')), `${m.what}: its shape`).toBe(true);
        rows.push(judge(rode.raised, `${m.what}, land ${m.land}${formOf(strong)}`, Object.values(m.sizes(rode.n))));
      }
    }
    console.info(`barrier-sides-six-signatures, by the ride:\n${rows.join('\n')}`);
  });

  it('4. the judge has teeth: a round of no radius, a capsule of no depth, a side that is no number and a side a hair under NOTHING are refused; a side of NOTHING is let through', () => {
    const round = (r: number): { shape: SolidShape } => ({ shape: { kind: 'circle', x: 0, y: 0, r } });
    const lying = (hx: number, r: number): { shape: SolidShape } => ({ shape: { kind: 'capsule', x: 0, y: 0, hx, hy: 0, r } });
    const hair = NOTHING_L / PARTS_OF_A_LENGTH;
    expect(() => judge([round(0)], 'a round of no radius')).toThrow();
    expect(() => judge([lying(NOTHING_L, 0)], 'a capsule of no depth')).toThrow();
    // Turned, its box has two whole sides: its depth is refused all the same.
    expect(() => judge([{ shape: { kind: 'capsule', x: 0, y: 0, hx: NOTHING_L, hy: NOTHING_L, r: 0 } }], 'a turned capsule of no depth')).toThrow();
    expect(() => judge([round(Number.NaN)], 'a side that is no number')).toThrow();
    expect(() => judge([round(Number.POSITIVE_INFINITY)], 'a side without end')).toThrow();
    expect(() => judge([round((NOTHING_L - hair) / 2)], 'a hair under NOTHING')).toThrow();
    expect(() => judge([round(NOTHING_L / 2)], 'NOTHING itself')).not.toThrow();
    expect(() => judge([lying(NOTHING_L, NOTHING_L / 2)], 'a capsule NOTHING deep')).not.toThrow();
    // Against a maker's lengths: a solid thinner than its least, or broader than its greatest, is refused.
    expect(() => judge([round(NOTHING_L)], 'thinner than its maker\'s least', [NOTHING_L * PARTS_OF_A_LENGTH])).toThrow();
    expect(() => judge([round(NOTHING_L * PARTS_OF_A_LENGTH)], 'broader than its maker\'s greatest', [NOTHING_L * PARTS_OF_A_LENGTH])).toThrow();
    expect(() => judge([round(NOTHING_L)], 'as its maker says', [NOTHING_L + NOTHING_L])).not.toThrow();
  });
});
