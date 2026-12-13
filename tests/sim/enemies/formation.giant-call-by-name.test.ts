// Geometric Formation, the land rule of LA8: THE FILES A GIANT CALLS ASK THEIR SPACING AND THEIR COUNT OF
// THE DATA BY NAME (the map's row O2597, what floor reader 10 left on it on Dec 11, 2026, 7:26 AM MT:
// "formation.ts l.824 to l.825 (`called`) ask fileGap_L and fileMost by name, READ;
// tests/sim/enemies/formation.giant-call.test.ts ... reads the same names but stands no other number in the
// data's place, so not by the deed").
// game-plan/boss-cards/LA8-dawnreach-terrace.md l.219: "the six arrive in files of up to three, 0.80 L
// apart"; game-plan/ENEMIES-behaviours.md l.605, the file's count and spacing, which the data names
// `fileMost` and `fileGap_L` of the rule's card (views.landRuleAttacks).
//
// Held by the deed and not by a search of the code, as tests/sim/enemies/land-rule-measures-by-name.test.ts
// holds the rule's other hands: ANOTHER number stands in the data's place for every measure of the view
// here, and the files a giant calls must be laid by that one. A hand that read the spacing or the count off
// the card's raw words, or held a number of its own, would lay the card's files.
// The scene is formation.giant-call.test.ts's own made case: a fight's ring round the knight, the giant in
// it, the helpers born by the real module on marks evenly round the wall, the call told through the real
// module's door (EnemiesModule.landRuleCalled).
// No number of the game is typed: the other number is the data's own, moved by the place of the measure's
// name in the view's list of names; the count of marks is the test's own (two full files).
import { describe, expect, it, vi } from 'vitest';
import { landRuleAttackNumber, settingNumber, views } from '../../../src/data/index';
import { addEnemy } from '../../../src/sim/contract/index';
import type { BossFight, DataId, Enemy, Vec } from '../../../src/sim/contract/index';
import { FILE_KEY, FORMATION_CARRIERS, FORMATION_GIANTS, FORMATION_RULE, GRID_AXES, gridPart } from '../../../src/sim/enemies/formation';
import { bodyId, enemies } from '../../../src/sim/enemies/index';
import { ruleCap } from '../../../src/sim/enemies/landrule';
import { makeBed } from './driver';
import type { Bed } from './driver';

/**
 * The time limit of one test of this file, in the machine's milliseconds (the lead's rule of Dec 4, 2026,
 * 1:22 AM MT: "at least 240,000 for a test that rides the real loop ...; none stands on vitest's own 5,000").
 * PICK (no line of the plan): the least the rule names, as tests/sim/enemies/formation.giant-call.test.ts.
 * A limit of the clock only: no rule of the game reads it.
 */
const CALL_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: CALL_LIMIT_MS });

vi.mock('../../../src/data/index', async (importOriginal) => {
  const real = await importOriginal<typeof import('../../../src/data/index')>();
  type Card = Parameters<typeof real.landRuleAttackNumber>[0];
  type Key = Parameters<typeof real.landRuleAttackNumber>[1];
  // The data's own number, moved by the place of its name in the view's list: no two keys of a card agree,
  // and none agrees with the data (land-rule-measures-by-name.test.ts, the same stand-in).
  return { ...real, landRuleAttackNumber: (card: Card, name: Key) => real.landRuleAttackNumber(card, name) + real.views.landRuleAttacks.names.indexOf(name) + 1 };
});

const LAND = 'LA8';
const CAP = 'LandRule.GeometricFormationCap';
const { file: ACOLYTE } = FORMATION_CARRIERS;
/** What the rounding may leave: a bound of the arithmetic, no number of the game. */
const ROUND = 1e-9;
/** A whole turn and half a step: geometry, no numbers of the game. */
const TURN = Math.PI + Math.PI;
const HALF = TURN / (TURN + TURN);

/** The rule's card, found by the rule's name its hand exports: no card's name is typed. */
const card = (): Parameters<typeof landRuleAttackNumber>[0] => {
  const cards = views.landRuleAttacks.order.filter((c) => c.split(',')[0]!.trim() === FORMATION_RULE);
  expect(cards, FORMATION_RULE).toHaveLength(1);
  return cards[0]!;
};
/** What stands in the data's place for the spacing of a file's bodies and for its count. */
const gap = (): number => landRuleAttackNumber(card(), 'fileGap_L');
const most = (): number => landRuleAttackNumber(card(), 'fileMost');

const far = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);
const wordOf = (e: Enemy): { id: number; x: number; y: number } | undefined => e.ai[FILE_KEY] as { id: number; x: number; y: number } | undefined;

/** A bed on LA8 at the first level where the rule's own cap holds, as formation.giant-call.test.ts lays it. */
function bedAt(): Bed {
  const bed = makeBed();
  bed.state.meta.level = { ...bed.state.meta.level, land: Number(LAND.replace(/\D/g, '')), level: 1 };
  const own = bed.data.number(CAP);
  for (let level = 1; ruleCap(bed.state, bed.ctx, CAP) !== own; level++) bed.state.meta.level = { ...bed.state.meta.level, level };
  return bed;
}

/** The data id of a giant's body by its shown name, as the boss finds it (the catalogue's row). */
function giantId(bed: Bed, name: string): DataId {
  for (const group of Object.values(bed.data.tables.catalogue)) {
    for (const id of group.order) if (group.items[id]!['Land']?.raw === LAND && group.items[id]!['Shown name']?.raw === name) return id as DataId;
  }
  throw new Error(`no body "${name}" of ${LAND}`);
}

/** The floor's axis that leads in through the ring wall at a place: of the four, the one most toward the ring's middle. */
function wayIn(ring: Vec, p: Vec): Vec {
  const toward = (a: Vec): number => (ring.x - p.x) * a.x + (ring.y - p.y) * a.y;
  return GRID_AXES.reduce((best, a) => (toward(a) > toward(best) ? a : best));
}

interface Scene { bed: Bed; ring: NonNullable<BossFight['ring']>; giant: Enemy; marks: Vec[]; born: Enemy[] }

/**
 * A fight's ring round the knight, the Giant Marble Acolyte in it, and a call's helpers born on the marks,
 * evenly round the wall from half a step on, as the kit lays them (src/sim/boss/index.ts, the Warcry's
 * marks): two full files' worth by the count that stands in the data's place, the test's own.
 */
function scene(): Scene {
  const bed = bedAt();
  const rider = bed.state.rider.pos;
  const tick = bed.state.clock.tick;
  const ring = { x: rider.x, y: rider.y, r: settingNumber('boss_arena_radius_L'), locked: true };
  const at = { x: rider.x + ring.r * HALF, y: rider.y };
  const hp = bed.state.view.w;
  const giant = addEnemy(bed.state, {
    body: giantId(bed, FORMATION_GIANTS.file), role: 'Swarmer', hpClass: 'Boss', form: 'giant', owner: 'boss', pos: at, prev: { ...at }, vel: { x: 0, y: 0 },
    radius: bed.data.number('enemy_giant_body_radius_L'), hurtRadius: bed.data.number('enemy_giant_hurt_radius_L'), hp, maxHp: hp,
    spawnTick: tick, onScreenTick: tick, targetable: true, contact: false, contactClass: 'Hit',
    slowMult: 1, stunUntil: 0, carriesGold: false, gone: false, status: {}, ai: {},
  });
  const fight: BossFight = { fight: 0, last: false, card: '', enemyId: giant.id, stage: 'fight', warningUntil: tick, ring, open: false, openUntil: tick, own: {} };
  bed.state.boss = fight;
  const n = most() + most();
  const marks: Vec[] = [];
  for (let k = 0; k < n; k++) {
    const a = ((k + HALF) * TURN) / n;
    marks.push({ x: ring.x + Math.cos(a) * ring.r, y: ring.y + Math.sin(a) * ring.r });
  }
  const born = marks.map((m) => bed.put(bodyId(bed.data, LAND, ACOLYTE), 'helper', { ...m }));
  return { bed, ring, giant, marks, born };
}

describe('Geometric Formation: the files a giant calls are laid by the numbers the data names (the map\'s row O2597)', () => {
  it('stands over other numbers than the data\'s, for the spacing of a file and for its count', async () => {
    const real = await vi.importActual<typeof import('../../../src/data/index')>('../../../src/data/index');
    expect(gap()).not.toBe(real.landRuleAttackNumber(card(), 'fileGap_L'));
    expect(most()).not.toBe(real.landRuleAttackNumber(card(), 'fileMost'));
    expect(Number.isInteger(most()), 'the count that stands is a whole count of bodies').toBe(true);
  });

  it('a file of the call holds as many bodies as stand in the data\'s place for `fileMost`, each the spacing that stands for `fileGap_L` behind the one before it', async () => {
    const real = await vi.importActual<typeof import('../../../src/data/index')>('../../../src/data/index');
    const s = scene();
    for (const [i, e] of s.born.entries()) expect(far(e.pos, s.marks[i]!), `helper ${i} is born on its mark`).toBeLessThanOrEqual(ROUND);
    enemies.landRuleCalled!(s.bed.state, s.bed.ctx, s.giant, s.born);
    const ids = new Set<number>();
    for (let from = 0; from < s.born.length; from += most()) {
      const head = s.born[from]!;
      const way = wayIn(s.ring, s.marks[from]!);
      expect(far(head.pos, s.marks[from]!), `the head of the file from ${from}`).toBeLessThanOrEqual(ROUND);
      expect(wordOf(head), `the head of the file from ${from}`).toEqual({ id: Number.MAX_SAFE_INTEGER - head.id, x: way.x, y: way.y });
      ids.add(wordOf(head)!.id);
      for (let k = 1; k < most(); k++) {
        const e = s.born[from + k]!;
        const place = { x: head.pos.x - way.x * gap() * k, y: head.pos.y - way.y * gap() * k };
        expect(far(e.pos, place), `body ${k} of the file from ${from}: the spacing that stands`).toBeLessThanOrEqual(ROUND);
        expect(wordOf(e), `body ${k} of the file from ${from}: the file's word`).toEqual(wordOf(head));
        // Not the card's own spacing: the place the data's own number would give lies elsewhere.
        const cards = real.landRuleAttackNumber(card(), 'fileGap_L');
        expect(far(e.pos, { x: head.pos.x - way.x * cards * k, y: head.pos.y - way.y * cards * k }), `body ${k} of the file from ${from}: not the data's own spacing`).toBeGreaterThan(ROUND);
      }
    }
    // The count that stands, and not the data's own: two files of the standing count, one number a file.
    expect(ids.size).toBe(s.born.length / most());
    for (const e of s.born) expect(gridPart(s.bed.ctx, e)).toBe('file');
  });
});
