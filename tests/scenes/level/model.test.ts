import { describe, expect, it } from 'vitest';
import { planTable, proseNumber, settingNumber, settingNumbers } from '../../../src/data/index';
import { ZOOM_NONE, addHazard, ticksOf, viewOf } from '../../../src/sim/contract/index';
import type { DamageClass, SimEvent } from '../../../src/sim/contract/index';
import { PHASE_1_BODIES, capScene, demoScene, placeBody } from '../../../src/scenes/level/dev/demo-state';
import { BOSS_HIT_FORMS, DAMAGE_NUMBERS, DAMAGE_NUMBERS_WORDS, ENEMY_FORMS, deathBurstTicks, FLAG, FLASHING, HAZARD_SHAPES, ITEM_KINDS, RING_COMING, RING_GOING, RINGS_OF_A_TAKE, RINGS_UNDER_THE_MARKS, ENTRY_MARK_LOOK, WARNING_ENTRY, SPARK_GUARD, SPARK_LOOKS, SPARK_SMITE, damageNumbersWord, gemTiers, hitFlashMostPerS, hitFlashS, isBigHit, pickupSize, riderHitShakeL, riderRadius, shakeNumbers, isKnight } from '../../../src/scenes/level/kinds';
import type { DrawItem, HitFacts, ItemKind } from '../../../src/scenes/level/kinds';
import { isKegLook } from '../../../src/scenes/level/kegs';
import { SceneModel } from '../../../src/scenes/level/model';
import { COLOUR, LIFE_S, healthBarTop } from '../../../src/scenes/level/standin-style';
import { DRAW_TABLE, rowOf, standInCases } from '../../../src/scenes/level/table';
import { PHASE_1_WINDOWS, aspectOf, copy, firsts, madeRun, recorder } from './run';

const ALPHAS = [0, 0.25, 0.5, 1];

// The standing wall of a locked ring lies between the marks and the loose things (kit/REQUESTS.md R193;
// ring-wall-over.test.ts): a place of its own between the two, the demo state's ring being locked.
/** The order of the kinds in a picture: a body's status marks lie right after it, among the bodies (R62), and a solid that stands lies among them by its anchor (R93; solid-anchor.test.ts); the scene's own marks may lie among each other, the numbers over them and under the shots (the lead's ruling of Dec 12, 2026, 10:37 PM MT, scene231). */
const LAYER: Record<ItemKind, number> = {
  ground: 0, solid: 8, prop: 1, arena: 2, arenaWall: 3.5, warning: 3, hazard: 3, gem: 4, coin: 5, pickup: 6, chest: 7, enemy: 8, status: 8, swing: 8, health: 9, rider: 10, shape: 11,
  trace: 12, spark: 12, burst: 12, ring: 12, number: 13, shot: 14,
};
/**
 * The place of one item in that order: its kind's; but a gold cue of an elite (a ring of the look going or
 * coming) lies OVER the shots, the last of all, where every other ring lies under them (the lead's ruling of Dec 12, 2026,
 * 9:57 PM MT, scene228 (2)(i) and (ii); shot-over-shapes.test.ts holds the order by its own bed).
 */
const GOLD_CUES: readonly string[] = [RING_GOING, RING_COMING];
const layerOf = (it: DrawItem): number => (it.kind === 'ring' && GOLD_CUES.includes(it.look) ? LAYER.shot + 1 : LAYER[it.kind]);

/** The demo state shown to a model with all its events, the late ones too. */
function shown(model: SceneModel, dev: { state: Parameters<SceneModel['tick']>[0]; events: SimEvent[]; late: SimEvent[] }): void {
  model.tick(dev.state, [...dev.events, ...dev.late]);
}

/**
 * A long made-up run in one test (measured over 200 ms alone): the machine's time for it, under a loaded whole run
 * too (the lead's rule of Dec 4, 2026, 1:22 AM MT: a test's time limit is a named number of its own). No number of the game.
 */
const HEAVY_TEST_MS = 60_000;

describe('the model of a level\'s scene', () => {
  it('gives the same list for the same state and the same events', () => {
    for (const name of PHASE_1_WINDOWS) {
      const a = demoScene(aspectOf(name));
      const b = demoScene(aspectOf(name));
      const ma = new SceneModel();
      const mb = new SceneModel();
      shown(ma, a);
      shown(mb, b);
      for (const alpha of ALPHAS) expect(copy(ma.list(a.state, alpha))).toEqual(copy(mb.list(b.state, alpha)));
    }
  });

  it('lays the kinds in the one fixed order, bodies by their y, in every window of Phase 1', () => {
    for (const name of PHASE_1_WINDOWS) {
      const dev = demoScene(aspectOf(name));
      const model = new SceneModel();
      shown(model, dev);
      const all = firsts(copy(model.list(dev.state, 0.5)));
      // The striking part of a stand-in's body that winds up is laid apart, over the rider (model.ts, winders):
      // one such body is in the demo state, in its strike; its part is no body of its own.
      const parts = all.filter((it) => it.windPart);
      expect(parts.length).toBe(dev.state.enemies.filter((e) => e.act !== undefined).length);
      expect(parts.length).toBeGreaterThan(0);
      for (const part of parts) expect(all.indexOf(part)).toBeGreaterThan(all.findIndex(isKnight));
      // The ring of a take (a gem's, a thing's) is laid apart too, under the knight and over the enemies and
      // their marks (the lead's ruling of Dec 4, 2026, 2:15 AM MT; kinds.ts, RINGS_OF_A_TAKE): the demo state
      // holds one; its own place is measured in take-rings.test.ts, here it lies before the rider and after
      // every body.
      const takes = all.filter((it) => it.kind === 'ring' && (RINGS_OF_A_TAKE as readonly string[]).includes(it.look));
      expect(takes.length).toBeGreaterThan(0);
      for (const take of takes) {
        expect(all.indexOf(take)).toBeLessThan(all.findIndex(isKnight));
        expect(all.indexOf(take)).toBeGreaterThan(all.reduce((last, it, i) => (it.kind === 'enemy' && !it.windPart ? i : last), -1));
      }
      // The Level Up ring is laid apart as well, on the ground under every mark (the lead's ruling of Dec 6,
      // 2026, 1:12 AM MT; kinds.ts, RINGS_UNDER_THE_MARKS): the demo state holds one; its own place is
      // measured in take-rings.test.ts, here it lies after the floor and before the first mark.
      const grounded = all.filter((it) => it.kind === 'ring' && (RINGS_UNDER_THE_MARKS as readonly string[]).includes(it.look));
      expect(grounded.length).toBeGreaterThan(0);
      for (const ring of grounded) {
        expect(all.indexOf(ring)).toBeGreaterThan(all.findIndex((it) => it.kind === 'ground'));
        expect(all.indexOf(ring)).toBeLessThan(all.findIndex((it) => it.kind === 'hazard' || it.kind === 'warning'));
      }
      // A foe's spark and the burst of its death are laid apart too, with the body they are of (the lead's
      // fx57, row (b), of Dec 10, 2026, 7:06 AM MT; spark-with-body.test.ts holds their place): here they lie
      // before the knight.
      const withBody = all.filter((it) => it.kind === 'spark' || (it.kind === 'burst' && it.state === undefined && !isKegLook(it.look)));
      for (const mark of withBody) expect(all.indexOf(mark), mark.kind).toBeLessThan(all.findIndex(isKnight));
      // A mark's second item, its pale line, is listed apart as well (R123; mark-line.test.ts holds its place).
      const list = all.filter((it) => !it.windPart && !takes.includes(it) && !grounded.includes(it) && !withBody.includes(it) && it.line !== true);
      expect(list[0]!.kind).toBe('ground');
      for (let i = 1; i < list.length; i++) expect(layerOf(list[i]!)).toBeGreaterThanOrEqual(layerOf(list[i - 1]!));
      const bodies = list.filter((it) => it.kind === 'enemy');
      // A body in its tell or its strike lies after the others (model.ts, winds); among each, by y.
      const winds = (it: DrawItem): number => (it.wind !== 0 ? 1 : 0);
      for (let i = 1; i < bodies.length; i++) {
        const p = bodies[i - 1]!;
        const q = bodies[i]!;
        expect(winds(q) > winds(p) || (winds(q) === winds(p) && (q.y > p.y || (q.y === p.y && q.id > p.id)))).toBe(true);
      }
      // Every kind the scene knows is in the demo state: none is left undrawn by the stills.
      expect(new Set([...list, ...withBody].map((it) => it.kind))).toEqual(new Set(ITEM_KINDS));
      expect(list.filter(isKnight).length).toBe(1);
      expect(bodies.length).toBe(dev.state.enemies.length);
    }
  });

  it('places every body at prev for alpha 0 and at pos for alpha 1, and the camera with the rider', () => {
    const run = madeRun();
    const model = new SceneModel();
    for (let i = 0; i < 3; i++) model.tick(run.dev.state, run.step());
    const state = run.dev.state;
    // By kind and id; a body's status marks by their look too (a body may carry more than one).
    const at = (alpha: number): Map<string, DrawItem> => new Map(firsts(copy(model.list(state, alpha))).filter((it) => it.line !== true).map((it) => [it.kind === 'status' ? `${it.kind}:${it.id}:${it.look}` : `${it.kind}:${it.id}`, it]));
    const zero = at(0);
    const zeroCam = { ...model.camera };
    const one = at(1);
    const oneCam = { ...model.camera };
    const half = at(0.5);
    for (const e of state.enemies) {
      expect(zero.get(`enemy:${e.id}`)).toMatchObject({ x: e.prev.x, y: e.prev.y });
      expect(one.get(`enemy:${e.id}`)).toMatchObject({ x: e.pos.x, y: e.pos.y });
      expect(half.get(`enemy:${e.id}`)!.x).toBeCloseTo((e.prev.x + e.pos.x) / 2, 12);
    }
    const r = state.rider;
    expect(r.prev).not.toEqual(r.pos);
    expect(zero.get('rider:0')).toMatchObject({ x: r.prev.x, y: r.prev.y, size: riderRadius() });
    expect(one.get('rider:0')).toMatchObject({ x: r.pos.x, y: r.pos.y });
    // The made run's view rides with the rider: the camera is the rules' view at alpha 1 and the view of the
    // tick before (behind it by the rider's step) at alpha 0.
    expect(oneCam).toEqual({ x: state.view.x, y: state.view.y, w: state.view.w, h: state.view.h });
    expect(zeroCam.x).toBeCloseTo(state.view.x - (r.pos.x - r.prev.x), 12);
    expect(zeroCam.y).toBeCloseTo(state.view.y - (r.pos.y - r.prev.y), 12);
    // An alpha outside 0 to 1 is held to it.
    expect(firsts(copy(model.list(state, -3))).filter((it) => it.line !== true)).toEqual([...zero.values()]);
    expect(firsts(copy(model.list(state, 7))).filter((it) => it.line !== true)).toEqual([...one.values()]);
  });

  it('gives the same lists for a replayed sequence of ticks, whatever list() calls came between', () => {
    const ticks = ticksOf(LIFE_S.number) * 2;
    const quiet = madeRun();
    const busy = madeRun();
    const mq = new SceneModel();
    const mb = new SceneModel();
    for (let i = 0; i < ticks; i++) {
      mq.tick(quiet.dev.state, quiet.step());
      mb.tick(busy.dev.state, busy.step());
      // The busy one is asked for pictures between its ticks: any number of them, at any alpha, some twice.
      for (let k = 0; k < i % 4; k++) mb.list(busy.dev.state, (k * 0.37 + i * 0.11) % 1);
      if (i % 5 === 0) mb.list(busy.dev.state, 1);
      for (const alpha of [0, 0.5, 1]) expect(copy(mb.list(busy.dev.state, alpha))).toEqual(copy(mq.list(quiet.dev.state, alpha)));
    }
    // A picture changes nothing a later picture depends on: the same picture asked twice is the same.
    const first = copy(mq.list(quiet.dev.state, 0.3));
    expect(copy(mq.list(quiet.dev.state, 0.3))).toEqual(first);
  }, HEAVY_TEST_MS);

  it('forgets everything of a run at reset()', () => {
    const run = madeRun();
    const model = new SceneModel();
    for (let i = 0; i < 6; i++) model.tick(run.dev.state, run.step());
    const own: ItemKind[] = ['trace', 'spark', 'burst', 'ring', 'number'];
    expect(model.list(run.dev.state, 0).some((it) => own.includes(it.kind))).toBe(true);
    model.reset();
    const after = copy(model.list(run.dev.state, 0));
    expect(after.some((it) => own.includes(it.kind))).toBe(false);
    expect(after.some((it) => (it.flags & FLAG.flash) !== 0)).toBe(false);
    // After a reset the model is as a new one.
    const fresh = new SceneModel();
    expect(after).toEqual(copy(fresh.list(run.dev.state, 0)));
  });

  it('ages its marks by the ticks of the rules and drops each when its life is spent', () => {
    const dev = demoScene(aspectOf('wide'));
    const model = new SceneModel();
    const e = dev.state.enemies[0]!;
    const tick = dev.state.clock.tick;
    model.tick(dev.state, [{ type: 'enemyKilled', tick, id: e.id, body: e.body, form: e.form, weapon: null, credit: true, pos: { ...e.pos } }]);
    const life = deathBurstTicks();
    const burst = (alpha: number) => model.list(dev.state, alpha).find((it) => it.kind === 'burst');
    expect(burst(0)).toMatchObject({ x: e.pos.x, y: e.pos.y, size: e.radius, t: 0 });
    expect(burst(0.5)!.t).toBeCloseTo(0.5 / life, 12);
    for (let i = 1; i < life; i++) {
      dev.state.clock.tick++;
      model.tick(dev.state, []);
      expect(burst(0)!.t).toBeCloseTo(i / life, 12);
    }
    dev.state.clock.tick++;
    model.tick(dev.state, []);
    expect(burst(0)).toBeUndefined();
  });

  it('gives a hit a number as the setting damage_numbers says', () => {
    const word = damageNumbersWord();
    const dev = demoScene(aspectOf('wide'));
    const tick = dev.state.clock.tick;
    const weapon = dev.state.meta.start.loadout.starter;
    const plain = dev.state.enemies.find((e) => e.form === 'regular')!;
    const boss = dev.state.enemies.find((e) => e.form === 'boss')!;
    const amount = settingNumber('hp_fodder');
    const numbersFor = (id: number, crit: boolean): DrawItem[] => {
      const model = new SceneModel();
      const target = dev.state.enemies.find((e) => e.id === id)!;
      model.tick(dev.state, [{ type: 'enemyHit', tick, id, weapon, amount, crit, pos: { ...target.pos } }]);
      return copy(model.list(dev.state, 0)).filter((it) => it.kind === 'number');
    };
    // The reading of game-plan/GAME-PLAN-settings.md for each word of the setting.
    const expected = { off: [0, 0, 0], big_hits: [0, 1, 1], all: [1, 1, 1] }[word];
    expect(expected, `damage_numbers "${word}"`).toBeDefined();
    expect([numbersFor(plain.id, false).length, numbersFor(plain.id, true).length, numbersFor(boss.id, false).length]).toEqual(expected);
    if (expected![1] === 1) {
      const n = numbersFor(plain.id, true)[0]!;
      expect(n).toMatchObject({ value: Math.round(amount), x: plain.pos.x, y: plain.pos.y });
      expect(n.flags & FLAG.crit).toBe(FLAG.crit);
      // A crit is a big hit; so is a plain hit on a boss's body; a plain hit on a plain body is not.
      expect(n.flags & FLAG.big).toBe(FLAG.big);
    }
    if (expected![2] === 1) expect(numbersFor(boss.id, false)[0]!.flags & (FLAG.big | FLAG.crit)).toBe(FLAG.big);
    if (expected![0] === 1) expect(numbersFor(plain.id, false)[0]!.flags & (FLAG.big | FLAG.crit)).toBe(0);
    // The hits that `big_hits` shows and the hits that take the big face are one set (GAME-PLAN-settings.md
    // l.38): a crit, an evolved hit, a boss hit. A boss hit is a hit on a boss's, a giant's or a lord's body.
    const big = (h: Partial<HitFacts>): boolean => isBigHit({ crit: false, smite: false, weaponForm: 'base', bodyForm: 'regular', fightsBody: false, ...h });
    expect(big({})).toBe(false);
    expect(big({ weaponForm: null, bodyForm: null })).toBe(false);
    expect(big({ crit: true })).toBe(true);
    expect(big({ smite: true })).toBe(true);
    expect(big({ weaponForm: 'evolved' })).toBe(true);
    expect(big({ weaponForm: 'fusion' })).toBe(true);
    expect(big({ fightsBody: true })).toBe(true);
    for (const form of ENEMY_FORMS) expect(big({ bodyForm: form }), form).toBe(BOSS_HIT_FORMS.includes(form));
    expect([...BOSS_HIT_FORMS].sort()).toEqual(['boss', 'giant']);
    // In the model: what a plain hit shows on each body, by the state alone.
    const shown = (id: number): { numbers: number; big: boolean } => {
      const list = numbersFor(id, false);
      return { numbers: list.length, big: list.length > 0 && (list[0]!.flags & FLAG.big) === FLAG.big };
    };
    const bigOne = { numbers: word === 'off' ? 0 : 1, big: word !== 'off' };
    const plainOne = { numbers: word === 'all' ? 1 : 0, big: false };
    const giant = dev.state.enemies.find((e) => e.form === 'giant')!;
    expect(shown(plain.id)).toEqual(plainOne);
    expect(shown(boss.id)).toEqual(bigOne);
    expect(shown(giant.id)).toEqual(bigOne);
    // The fight's own body is a boss's whatever its form (a lord's has no form of its own in the contract).
    const fightBefore = dev.state.boss;
    dev.state.boss = { fight: 0, last: false, card: 'a test fight', enemyId: plain.id, stage: 'fight', warningUntil: tick, ring: null, open: false, openUntil: tick, own: {} };
    expect(shown(plain.id)).toEqual(bigOne);
    dev.state.boss = fightBefore;
    expect(shown(plain.id)).toEqual(plainOne);
    // A Smite's hit, as the event says it (enemyHit.smite; absent, it is none: the plain hit above).
    const smiteHit: SimEvent = { type: 'enemyHit', tick, id: plain.id, weapon, amount, crit: false, smite: true, pos: { ...plain.pos } };
    const smiteModel = new SceneModel();
    smiteModel.tick(dev.state, [smiteHit]);
    const smiteNumbers = copy(smiteModel.list(dev.state, 0)).filter((it) => it.kind === 'number');
    expect({ numbers: smiteNumbers.length, big: smiteNumbers.length > 0 && (smiteNumbers[0]!.flags & FLAG.big) === FLAG.big }).toEqual(bigOne);
    // A weapon past its base form: its every hit is big.
    const weaponsBefore = dev.state.build.weapons;
    for (const form of ['base', 'evolved', 'fusion'] as const) {
      dev.state.build.weapons = [{ item: weapon, rank: 1, form, since: tick, own: {} }];
      expect(shown(plain.id), form).toEqual(form === 'base' ? plainOne : bigOne);
    }
    dev.state.build.weapons = weaponsBefore;
    expect(shown(plain.id)).toEqual(plainOne);
    // Every hit flashes its body and leaves a trace and a spark, whatever the setting.
    const model = new SceneModel();
    model.tick(dev.state, [{ type: 'enemyHit', tick, id: plain.id, weapon, amount, crit: false, pos: { ...plain.pos } }]);
    const list = copy(model.list(dev.state, 0));
    expect(list.find((it) => it.kind === 'enemy' && it.id === plain.id)!.flags & FLAG.flash).toBe(FLAG.flash);
    // One of each; the spark lies with its body and the trace on top (spark-with-body.test.ts).
    expect(list.filter((it) => it.kind === 'trace' || it.kind === 'spark').map((it) => it.kind).sort()).toEqual(['spark', 'trace']);
    expect(list.find((it) => it.kind === 'spark')!.look).toBe('');
    expect(SPARK_LOOKS).toEqual(['', SPARK_GUARD, SPARK_SMITE]);

    // A hit that took the Smite bonus (kit/REQUESTS.md R76): the Smite's spark, with the body's flash as at
    // every hit; the event's word alone says it (absent and false are no, the RED CONTROL above and here).
    const sparkOf = (over: Partial<Extract<SimEvent, { type: 'enemyHit' }>>): DrawItem => {
      const m = new SceneModel();
      m.tick(dev.state, [{ type: 'enemyHit', tick, id: plain.id, weapon, amount, crit: false, pos: { ...plain.pos }, ...over }]);
      return copy(m.list(dev.state, 0)).find((it) => it.kind === 'spark')!;
    };
    expect(sparkOf({ smite: false }).look).toBe('');
    expect(sparkOf({ crit: true }).look).toBe('');
    expect(sparkOf({ smite: true }).look).toBe(SPARK_SMITE);
    expect(sparkOf({ smite: true, crit: true }).look).toBe(SPARK_SMITE);
    // A Smite's hit that a guard halved shows the guard's spark (kinds.ts, SPARK_SMITE, the PICK).
    expect(sparkOf({ smite: true, guarded: true }).look).toBe(SPARK_GUARD);

    // A hit a guard halved: the shield's spark, and no flash of the body (ENEMIES-behaviours.md l.163).
    const guardedHit: SimEvent = { type: 'enemyHit', tick, id: plain.id, weapon, amount, crit: false, guarded: true, pos: { ...plain.pos } };
    const guardModel = new SceneModel();
    guardModel.tick(dev.state, [guardedHit]);
    const guardList = copy(guardModel.list(dev.state, 0));
    expect(guardList.find((it) => it.kind === 'enemy' && it.id === plain.id)!.flags & FLAG.flash).toBe(0);
    expect(guardList.filter((it) => it.kind === 'trace' || it.kind === 'spark').map((it) => it.kind).sort()).toEqual(['spark', 'trace']);
    expect(guardList.find((it) => it.kind === 'spark')!.look).toBe(SPARK_GUARD);
    // The two sparks are two pictures: the shield's has a ring, the plain one has none.
    const shapes = (it: DrawItem): string[] => { const out: string[] = []; rowOf(it.kind).parts(it, { add: (shape) => { out.push(shape); } }); return out; };
    expect(shapes(guardList.find((it) => it.kind === 'spark')!)).not.toEqual(shapes(list.find((it) => it.kind === 'spark')!));
    // The Smite's stand-in is a third picture: the plain cross and an upright cross over it, in another colour.
    const colours = (it: DrawItem): number[] => { const out: number[] = []; rowOf(it.kind).parts(it, { add: (_shape, _x, _y, _sx, _sy, _rot, colour) => { out.push(colour); } }); return out; };
    const smiteSpark = sparkOf({ smite: true });
    expect(shapes(smiteSpark).length).toBe(shapes(list.find((it) => it.kind === 'spark')!).length * 2);
    expect(new Set(colours(smiteSpark))).toEqual(new Set([COLOUR.sparkSmite]));
    expect(colours(list.find((it) => it.kind === 'spark')!)).not.toContain(COLOUR.sparkSmite);
    // Each look of a spark stands under one stand-in: the guard's under its own, the plain one and the Smite's
    // under the weapon's (the Smite's has no line of its own in the list).
    const [ofWeapon, ofGuard] = DRAW_TABLE.spark.standIns;
    expect(DRAW_TABLE.spark.standIns.length).toBe(new Set(SPARK_LOOKS.map((look) => look === SPARK_GUARD)).size);
    expect(SPARK_LOOKS.map((look) => [...standInCases()].filter(([, cases]) => cases.some(([kind, l]) => kind === 'spark' && l === look)).map(([id]) => id))).toEqual(SPARK_LOOKS.map((look) => [look === SPARK_GUARD ? ofGuard : ofWeapon]));
  });

  // ROW O4073 (the lead's fr2bs (B), (j)(1), Dec 14, 2026): the case above reads the setting's START alone, so
  // under today's start, big_hits, its line of a plain hit's faces sleeps and `off` is never seen; the case
  // 'gives one body one figure' returns at once where the start is `off`. In the three cases below each of the
  // plan's three words is handed by the model's own door (model.ts, setDamageNumbers), whatever the start is.
  // PICK (ROW O4073): the three cases stand here, behind the case that reads the setting's start; that case and
  // the return of 'gives one body one figure' are left as they stand. To undo: one word of floor reader 2 or the lead.
  // PICK (ROW O4073): null (the setting's start), the throw of a word that is none of the three and the word's
  // stand through reset() are NOT ASKED here: none is of the find, and each wants a made fault of its own. To
  // undo: one word of floor reader 2 or the lead; then a case each, red once under its own fault.
  it('gives a hit a number as the word handed by setDamageNumbers says, for each of the plan\'s three words', () => {
    const dev = demoScene(aspectOf('wide'));
    const tick = dev.state.clock.tick;
    const weapon = dev.state.meta.start.loadout.starter;
    const plain = dev.state.enemies.find((e) => e.form === 'regular')!;
    const boss = dev.state.enemies.find((e) => e.form === 'boss')!;
    const amount = settingNumber('hp_fodder');
    const numbersFor = (word: string, id: number, crit: boolean): DrawItem[] => {
      const model = new SceneModel();
      model.setDamageNumbers(word);
      const target = dev.state.enemies.find((e) => e.id === id)!;
      model.tick(dev.state, [{ type: 'enemyHit', tick, id, weapon, amount, crit, pos: { ...target.pos } }]);
      return copy(model.list(dev.state, 0)).filter((it) => it.kind === 'number');
    };
    // The reading of game-plan/GAME-PLAN-settings.md l.38 for each word: a plain hit, a crit, a plain hit on a boss.
    // PICK (ROW O4073): the table's words are written as the plan writes them, not taken from src's constants; the
    // line under the table holds src's list to the same three. To undo: one word; the keys are then src's.
    const TABLE: Record<string, number[]> = { off: [0, 0, 0], big_hits: [0, 1, 1], all: [1, 1, 1] };
    expect([...DAMAGE_NUMBERS_WORDS].sort()).toEqual(Object.keys(TABLE).sort());
    const counts = (word: string): number[] => [numbersFor(word, plain.id, false).length, numbersFor(word, plain.id, true).length, numbersFor(word, boss.id, false).length];
    for (const word of DAMAGE_NUMBERS_WORDS) expect(counts(word), `damage_numbers "${word}"`).toEqual(TABLE[word]);
    // Under each word that shows them, a crit bears both faces and a boss's plain hit the big one alone.
    for (const word of [DAMAGE_NUMBERS.bigHits, DAMAGE_NUMBERS.all]) {
      expect(numbersFor(word, plain.id, true)[0]!.flags & (FLAG.big | FLAG.crit), word).toBe(FLAG.big | FLAG.crit);
      expect(numbersFor(word, boss.id, false)[0]!.flags & (FLAG.big | FLAG.crit), word).toBe(FLAG.big);
    }
  });

  it('gives a plain hit on a plain body, under the word `all`, a number that bears neither the big face nor the crit\'s', () => {
    const dev = demoScene(aspectOf('wide'));
    const tick = dev.state.clock.tick;
    const weapon = dev.state.meta.start.loadout.starter;
    const plain = dev.state.enemies.find((e) => e.form === 'regular')!;
    const amount = settingNumber('hp_fodder');
    const model = new SceneModel();
    model.setDamageNumbers(DAMAGE_NUMBERS.all);
    model.tick(dev.state, [{ type: 'enemyHit', tick, id: plain.id, weapon, amount, crit: false, pos: { ...plain.pos } }]);
    const numbers = copy(model.list(dev.state, 0)).filter((it) => it.kind === 'number');
    // The number is there, one, at the body, with the hit's amount.
    expect(numbers.map((n) => [n.value, n.x, n.y])).toEqual([[Math.round(amount), plain.pos.x, plain.pos.y]]);
    // The line that sleeps above (l.221) under today's start: neither face.
    expect(numbers[0]!.flags & (FLAG.big | FLAG.crit)).toBe(0);
  });

  it('gives one body one figure, the sum of two hits, under each word that shows it, and none under `off`', () => {
    const weapon = demoScene(aspectOf('wide')).state.meta.start.loadout.starter;
    const amount = settingNumber('hp_fodder');
    const life = ticksOf(LIFE_S.number);
    const values: Record<string, number[]> = {};
    for (const word of DAMAGE_NUMBERS_WORDS) {
      const dev = demoScene(aspectOf('wide'));
      const boss = dev.state.enemies.find((e) => e.form === 'boss')!;
      const model = new SceneModel();
      model.setDamageNumbers(word);
      const hit = (crit: boolean): void => model.tick(dev.state, [{ type: 'enemyHit', tick: dev.state.clock.tick, id: boss.id, weapon, amount, crit, pos: { ...boss.pos } }]);
      hit(false);
      dev.state.clock.tick += life - 1;
      hit(true);
      values[word] = copy(model.list(dev.state, 0)).filter((it) => it.kind === 'number').map((n) => n.value);
    }
    const sum = [Math.round(amount) * 2];
    expect(values).toEqual({ off: [], big_hits: sum, all: sum });
  });

  it('runs a tell from the tick the hazard was first seen to the tick it strikes', () => {
    const dev = demoScene(aspectOf('wide'));
    const model = new SceneModel();
    const state = dev.state;
    const from = state.clock.tick;
    const span = ticksOf(LIFE_S.number);
    const r = settingNumber('boss_arena_radius_L');
    const h = addHazard(state, { ownerId: -1, owner: 'boss', attack: 'a test tell', class: 'Crushing', phase: 'tell', shape: { kind: 'ring', x: 0, y: 0, rInner: r / 2, rOuter: r }, liveAt: from + span, endAt: from + span * 2, once: false, own: {} });
    model.tick(state, []);
    const item = (alpha: number) => model.list(state, alpha).find((it) => it.kind === 'hazard' && it.id === h.id)!;
    expect(item(0)).toMatchObject({ t: 0, form: 'tell', look: 'ring.Crushing', size: r, size2: r / 2 });
    for (let i = 1; i < span; i++) {
      state.clock.tick++;
      model.tick(state, []);
      expect(item(0).t).toBeCloseTo(i / span, 12);
      expect(item(0.5).t).toBeCloseTo((i + 0.5) / span, 12);
    }
    state.clock.tick++;
    h.phase = 'live';
    model.tick(state, []);
    expect(item(0)).toMatchObject({ t: 1, form: 'live' });
    h.phase = 'spent';
    expect(model.list(state, 0).some((it) => it.kind === 'hazard' && it.id === h.id)).toBe(false);
  });

  it('draws a live shot (a capsule spent by its first hit) over the rider, its head between where it was and where it is', () => {
    const dev = demoScene(aspectOf('wide'));
    const model = new SceneModel();
    model.tick(dev.state, []);
    const shot = dev.state.hazards.find((h) => h.once)!;
    if (shot.shape.kind !== 'capsule') throw new Error('the demo shot is a capsule');
    const s = shot.shape;
    const list = (alpha: number) => copy(model.list(dev.state, alpha));
    const kinds = list(0).map((it) => it.kind);
    expect(kinds.indexOf('shot')).toBeGreaterThan(kinds.indexOf('rider'));
    expect(list(0).find((it) => it.kind === 'shot')).toMatchObject({ x: s.x0, y: s.y0, size: s.r });
    expect(list(1).find((it) => it.kind === 'shot')).toMatchObject({ x: s.x1, y: s.y1, x2: s.x0, y2: s.y0 });
  });

  it('leaves out what lies far outside the view and keeps what lies in it', () => {
    const dev = demoScene(aspectOf('wide'));
    const model = new SceneModel();
    const far = placeBody(dev.state, PHASE_1_BODIES[0], dev.state.view.w * 4, 0);
    const near = placeBody(dev.state, PHASE_1_BODIES[0], dev.state.view.w / 2, 0);
    const ids = model.list(dev.state, 1).filter((it) => it.kind === 'enemy').map((it) => it.id);
    expect(ids).not.toContain(far.id);
    expect(ids).toContain(near.id);
  });

  it('holds the whole crowd of the event cap of each row, with no body left out', () => {
    for (const row of ['phone', 'ipad', 'computer'] as const) {
      const dev = capScene(aspectOf('wide'), row);
      const cap = settingNumber(`cap_event_${row}`);
      expect(dev.state.enemies.length).toBe(cap);
      const model = new SceneModel();
      model.tick(dev.state, dev.events);
      expect(model.list(dev.state, 0.5).filter((it) => it.kind === 'enemy').length).toBe(cap);
    }
  });

  it('throws by name on a kind of thing it has no row for, and never draws nothing', () => {
    const fresh = () => demoScene(aspectOf('wide'));
    const model = new SceneModel();
    let dev = fresh();
    placeBody(dev.state, { ...PHASE_1_BODIES[0], body: 'enemy_la1_no_such_body' }, 0, 0);
    expect(() => model.list(dev.state, 0)).toThrow(/enemy_la1_no_such_body/);
    dev = fresh();
    // A kind the contract does not hold (CONTRACT 3 types the word as PickupKind): written past the type.
    (dev.state.field.pickups[0]! as { kind: string }).kind = 'no_such_pickup';
    expect(() => model.list(dev.state, 0)).toThrow(/no_such_pickup/);
    dev = fresh();
    dev.state.field.props[0]!.kind = 'no_such_prop';
    expect(() => model.list(dev.state, 0)).toThrow(/no_such_prop/);
    dev = fresh();
    dev.state.field.gems[0]!.tier = gemTiers();
    expect(() => model.list(dev.state, 0)).toThrow(new RegExp(`tier ${gemTiers()}`));
    dev = fresh();
    (dev.state.hazards[0]! as { class: string }).class = 'NoSuchClass';
    expect(() => model.list(dev.state, 0)).toThrow(/NoSuchClass/);
    dev = fresh();
    (dev.state.hazards[0]! as { shape: unknown }).shape = { kind: 'no_such_shape' };
    expect(() => model.list(dev.state, 0)).toThrow(/no_such_shape/);
  });

  it('lists a hazard that deals nothing as the warning of an event, a ring with its gap, and never as a hurt', () => {
    const dev = demoScene(aspectOf('wide'));
    const model = new SceneModel();
    const ringOf = dev.state.hazards.find((h) => h.shape.kind === 'ring')!;
    const lane = dev.state.hazards.find((h) => h.shape.kind === 'capsule' && !h.once)!;
    if (ringOf.shape.kind !== 'ring') throw new Error('the demo state holds no ring');
    // The gap as the director writes it: a bearing of the test's own, the width of the plan.
    const gapDir = Math.PI / 3;
    for (const h of [ringOf, lane]) {
      h.phase = 'tell';
      h.raw = 0;
    }
    ringOf.own = { event: 'ring', gapDir, gapL: settingNumber('ev_ring_gap_L') };
    lane.own = { event: 'stampede' };
    model.tick(dev.state, []);
    const list = copy(model.list(dev.state, 0));
    const ring = list.find((it) => it.id === ringOf.id && it.kind === 'warning')!;
    expect(ring).toMatchObject({ look: 'ring', angle: gapDir, size: ringOf.shape.rOuter, size2: ringOf.shape.rInner });
    expect(ring.arc).toBeCloseTo(settingNumber('ev_ring_gap_L') / (ringOf.shape.rInner + ringOf.shape.rOuter));
    expect(list.find((it) => it.id === lane.id && it.kind === 'warning')).toMatchObject({ look: 'capsule' });
    expect(list.some((it) => it.kind === 'hazard' && (it.id === ringOf.id || it.id === lane.id))).toBe(false);
    // A ring of an event with no gap told is a whole ring; a hazard that deals something stays a hurt.
    ringOf.own = { event: 'ring' };
    expect(copy(model.list(dev.state, 0)).find((it) => it.id === ringOf.id && it.kind === 'warning')).toMatchObject({ arc: 0 });
    delete ringOf.raw;
    const after = copy(model.list(dev.state, 0));
    expect(after.some((it) => it.id === ringOf.id && it.kind === 'hazard')).toBe(true);
    expect(after.some((it) => it.id === ringOf.id && it.kind === 'warning')).toBe(false);
  });

  it('lists the entry marks of a boss\'s call on the ring wall as warnings, from its tell to its strike\'s end', () => {
    const dev = demoScene(aspectOf('wide'));
    const model = new SceneModel();
    const fight = dev.state.boss!;
    const ring = fight.ring!;
    const boss = dev.state.enemies.find((e) => e.id === fight.enemyId)!;
    const tick = dev.state.clock.tick;
    const call = addHazard(dev.state, {
      ownerId: boss.id, owner: 'boss', attack: 'a call', class: 'Graze', phase: 'tell',
      shape: { kind: 'circle', x: boss.pos.x, y: boss.pos.y, r: ring.r / 2 }, liveAt: tick + ticksOf(LIFE_S.number), endAt: tick + ticksOf(LIFE_S.number) + 1, once: false, own: {},
    });
    // The marks as the boss module keeps them, evenly round the wall: a count of the test's own.
    const n = PHASE_1_BODIES.length;
    const marks = Array.from({ length: n }, (_, k) => ({ x: ring.x + Math.cos((k * 2 * Math.PI) / n) * ring.r, y: ring.y + Math.sin((k * 2 * Math.PI) / n) * ring.r }));
    fight.own = { attack: 'warcry', hazard: call.id, marks };
    model.tick(dev.state, []);
    const wall = (): DrawItem[] => copy(model.list(dev.state, 0)).filter((it) => it.kind === 'warning' && it.look === ENTRY_MARK_LOOK && it.size === riderRadius());
    const seen = wall();
    // Each lies at the rules' point on the wall and names the ring, its middle and its wall, and stands
    // unturned: the marks' painter draws it inward and turns a gap to the wall (the lead's ruling of Dec 5,
    // 2026, 8:19 AM MT: "the scene hands the rules point, the ring and the turning; the painter shifts and
    // turns; never both").
    expect(seen.map((it) => [it.x, it.y])).toEqual(marks.map((m) => [m.x, m.y]));
    for (const it of seen) {
      expect(Math.hypot(it.x - ring.x, it.y - ring.y)).toBeCloseTo(ring.r);
      expect([it.x2, it.y2, it.size2, it.angle]).toEqual([ring.x, ring.y, ring.r, 0]);
    }
    // The entry mark has a word of its own (R27): no event's mark wears it, and every entry mark does. Each
    // carries the call's two ticks (R29).
    expect(seen.length).toBe(n);
    for (const it of seen) expect(it.look).toBe(WARNING_ENTRY);
    expect((HAZARD_SHAPES as readonly string[]).includes(WARNING_ENTRY)).toBe(false);
    for (const it of seen) expect([it.liveAt, it.endAt]).toEqual([call.liveAt, call.endAt]);
    expect(copy(model.list(dev.state, 0)).filter((it) => it.kind === 'warning' && it.look !== WARNING_ENTRY).every((it) => (HAZARD_SHAPES as readonly string[]).includes(it.look))).toBe(true);
    // Another attack of the boss, a call that is spent, or a bag of another form: no mark, and nothing thrown.
    fight.own = { attack: 'hook', hazard: call.id, marks };
    expect(wall()).toEqual([]);
    fight.own = { attack: 'warcry', hazard: call.id, marks: 'none' };
    expect(wall()).toEqual([]);
    fight.own = { attack: 'warcry', hazard: call.id, marks };
    call.phase = 'spent';
    expect(wall()).toEqual([]);
  });

  it('gives one body one figure: a later hit is added to the figure that still shows, which starts over', () => {
    if (damageNumbersWord() === 'off') return;
    const dev = demoScene(aspectOf('wide'));
    const weapon = dev.state.meta.start.loadout.starter;
    const boss = dev.state.enemies.find((e) => e.form === 'boss')!;
    const other = dev.state.enemies.find((e) => e.form === 'giant' || e.form === 'elite')!;
    const amount = settingNumber('hp_fodder');
    const life = ticksOf(LIFE_S.number);
    const model = new SceneModel();
    const hit = (id: number, crit: boolean): void => {
      const body = dev.state.enemies.find((e) => e.id === id)!;
      model.tick(dev.state, [{ type: 'enemyHit', tick: dev.state.clock.tick, id, weapon, amount, crit, pos: { ...body.pos } }]);
    };
    const numbers = (): DrawItem[] => copy(model.list(dev.state, 0)).filter((it) => it.kind === 'number');
    hit(boss.id, false);
    expect(numbers().map((n) => n.value)).toEqual([Math.round(amount)]);
    // A second hit before the figure is gone: still one figure, the sum, started over; a crit keeps it a crit's.
    dev.state.clock.tick += life - 1;
    expect(numbers()[0]!.t).toBeGreaterThan(0);
    hit(boss.id, true);
    expect(numbers().map((n) => n.value)).toEqual([Math.round(amount) * 2]);
    expect(numbers()[0]!.t).toBe(0);
    expect(numbers()[0]!.flags & FLAG.crit).toBe(FLAG.crit);
    // It starts clear of the health bar's top; another body has its own figure.
    expect(numbers()[0]!.size2).toBe(healthBarTop(false, boss.radius));
    hit(other.id, true);
    expect(numbers().length).toBe(2);
    // A hit after the figure is gone starts a new figure.
    dev.state.clock.tick += life;
    model.tick(dev.state, []);
    expect(numbers().length).toBe(0);
    hit(boss.id, true);
    expect(numbers().map((n) => n.value)).toEqual([Math.round(amount)]);
    // The figure of a body with a bar stands over the bar: no part of it reaches down to the bar's top.
    const rec = recorder();
    const n = numbers()[0]!;
    rowOf('number').parts(n, rec.sink);
    for (const p of rec.parts) expect(p.y + p.sy / 2).toBeLessThanOrEqual(n.y - n.size2);
  });

  it('raises the wall of a boss\'s ring from the tick the warning ended, and fades the band when the boss dies', () => {
    const dev = demoScene(aspectOf('wide'));
    const fight = dev.state.boss!;
    const ring = fight.ring!;
    const rises = ticksOf(proseNumber('boss_arena_wall_rises_s'));
    const fades = ticksOf(proseNumber('boss_arena_band_fades_s'));
    expect(rises).toBeGreaterThan(1);
    expect(fades).toBeGreaterThan(1);
    const model = new SceneModel();
    const arena = (): DrawItem | undefined => copy(model.list(dev.state, 0)).find((it) => it.kind === 'arena');
    // The warning: no wall, the ring where the rules hold it.
    fight.stage = 'warning';
    ring.locked = false;
    fight.warningUntil = dev.state.clock.tick + 1;
    model.tick(dev.state, []);
    expect(arena()).toMatchObject({ form: 'warning', flags: 0, t: 0 });
    // Locked: the wall's rise runs from the warning's last tick over the plan's time.
    dev.state.clock.tick = fight.warningUntil;
    fight.stage = 'fight';
    ring.locked = true;
    model.tick(dev.state, []);
    expect(arena()).toMatchObject({ form: 'fight', t: 0 });
    expect(arena()!.flags & FLAG.set).toBe(FLAG.set);
    dev.state.clock.tick += rises / 2;
    model.tick(dev.state, []);
    expect(arena()!.t).toBeCloseTo(0.5, 12);
    dev.state.clock.tick += rises;
    model.tick(dev.state, []);
    expect(arena()!.t).toBe(1);
    // The boss dies and the rules let the fight go: the band stays where the ring was, fading over the plan's time.
    const at = { x: ring.x, y: ring.y, r: ring.r };
    dev.state.clock.tick++;
    dev.state.boss = null;
    model.tick(dev.state, [{ type: 'bossKilled', tick: dev.state.clock.tick, fight: fight.fight, card: fight.card, last: false }]);
    expect(arena()).toMatchObject({ form: 'dead', x: at.x, y: at.y, size: at.r, t: 0 });
    dev.state.clock.tick += fades / 2;
    model.tick(dev.state, []);
    expect(arena()!.t).toBeCloseTo(0.5, 12);
    dev.state.clock.tick += fades;
    model.tick(dev.state, []);
    expect(arena()).toBeUndefined();
    // reset() forgets a ring that is fading.
    dev.state.boss = fight;
    model.tick(dev.state, []);
    dev.state.boss = null;
    model.tick(dev.state, [{ type: 'bossKilled', tick: dev.state.clock.tick, fight: fight.fight, card: fight.card, last: false }]);
    expect(arena()).toBeDefined();
    model.reset();
    expect(arena()).toBeUndefined();
  });

  it('ends a body\'s flash by the plan\'s own length, and a later hit never holds it', () => {
    // The plan's own cells (game-plan/GAME-PLAN-settings.md l.96 and l.97), read here apart from the scene.
    const cells = planTable('GAME-PLAN-settings').tables.flatMap((t) => t.rows.flat());
    const lengthS = Number(/(\d+(?:\.\d+)?) s `HitFlash`/.exec(cells.find((c) => c.includes('s `HitFlash` and recoil'))!)![1]);
    // With no word of `flashing` handed the scene shows the setting's start, `on`: the plan's most flashes
    // a second (l.353; the manager's BUILD-55; flash-cap.test.ts reads the three words).
    const mostPerS = Number(/>(\d+) flashes\/s/.exec(cells.find((c) => c.includes('flashes/s'))!)![1]);
    expect(hitFlashS()).toBe(lengthS);
    expect(hitFlashMostPerS(FLASHING.on)).toBe(mostPerS);
    const flash = ticksOf(lengthS);
    const every = Math.ceil(ticksOf(1) / mostPerS);
    expect(flash).toBeGreaterThan(0);
    expect(every).toBeGreaterThan(flash);

    const dev = demoScene(aspectOf('wide'));
    const state = dev.state;
    const weapon = state.meta.start.loadout.starter;
    const body = state.enemies.find((e) => e.form === 'boss')!;
    const model = new SceneModel();
    const flashed = (): boolean => (copy(model.list(state, 0)).find((it) => it.kind === 'enemy' && it.id === body.id)!.flags & FLAG.flash) !== 0;
    // A hit on every tick, for two rests and a flash more: the body is white for the flash's length at the
    // start of each rest and wears its own colours for the rest of it.
    const seen: boolean[] = [];
    for (let i = 0; i < 2 * every + flash; i++) {
      state.clock.tick++;
      model.tick(state, [{ type: 'enemyHit', tick: state.clock.tick, id: body.id, weapon, amount: 1, crit: false, pos: { ...body.pos } }]);
      seen.push(flashed());
    }
    expect(seen).toEqual(seen.map((_, i) => i % every < flash));
    expect(seen.filter(Boolean).length).toBe(3 * flash);
    // One hit and no more: the flash ends at its length.
    const lone = new SceneModel();
    const other = state.enemies.find((e) => e.form === 'regular')!;
    const loneFlashed = (): boolean => (copy(lone.list(state, 0)).find((it) => it.kind === 'enemy' && it.id === other.id)!.flags & FLAG.flash) !== 0;
    state.clock.tick++;
    lone.tick(state, [{ type: 'enemyHit', tick: state.clock.tick, id: other.id, weapon, amount: 1, crit: false, pos: { ...other.pos } }]);
    for (let i = 0; i < flash; i++) {
      expect(loneFlashed(), `tick ${i} of the flash`).toBe(true);
      state.clock.tick++;
      lone.tick(state, []);
    }
    expect(loneFlashed()).toBe(false);
  });

  it('shows the rules\' view and adds no offset of its own: between two ticks it lies between their views', () => {
    const dev = demoScene(aspectOf('wide'));
    const state = dev.state;
    const stride = settingNumber('knight_ride_speed_L_s') / settingNumber('sim_step_hz');
    const model = new SceneModel();
    // Shown one tick alone: the state's view as it stands, at every alpha, though the rider moved.
    state.rider.prev = { x: state.rider.pos.x - stride, y: state.rider.pos.y };
    model.tick(state, []);
    for (const a of ALPHAS) {
      model.list(state, a);
      expect(model.camera).toEqual({ x: state.view.x, y: state.view.y, w: state.view.w, h: state.view.h });
    }
    // The view stands (a locked ring) while the rider rides on: the camera stands.
    const stood = { x: state.view.x, y: state.view.y, w: state.view.w, h: state.view.h };
    state.clock.tick++;
    state.rider.prev = { ...state.rider.pos };
    state.rider.pos = { x: state.rider.pos.x + stride, y: state.rider.pos.y };
    model.tick(state, []);
    for (const a of ALPHAS) {
      model.list(state, a);
      expect(model.camera).toEqual(stood);
    }
    // The view moves and grows by the rules: the camera lies between the two views by alpha.
    state.clock.tick++;
    const zoom = settingNumber('boss_camera_max_zoom_out');
    state.view.x += stride;
    state.view.y -= stride;
    state.view.zoom = zoom;
    state.view.w = state.view.base.w * zoom;
    state.view.h = state.view.base.h * zoom;
    model.tick(state, []);
    for (const a of ALPHAS) {
      model.list(state, a);
      expect(model.camera.x).toBeCloseTo(stood.x + stride * a, 12);
      expect(model.camera.y).toBeCloseTo(stood.y - stride * a, 12);
      expect(model.camera.w).toBeCloseTo(stood.w + (state.view.w - stood.w) * a, 12);
      expect(model.camera.h).toBeCloseTo(stood.h + (state.view.h - stood.h) * a, 12);
    }
  });

  it('draws each step of the rules\' zoom under Reduce motion as a cross-fade, and the rules\' rectangle on every tick', () => {
    const dev = demoScene(aspectOf('wide'));
    const state = dev.state;
    const base = state.view.base;
    // A zoom the rules could step to: the most the data lets the camera zoom out.
    const end = settingNumber('boss_camera_max_zoom_out');
    expect(end).toBeGreaterThan(ZOOM_NONE);
    const fades = ticksOf(proseNumber('reduce_motion_boss_camera_crossfade_s'));
    expect(fades).toBeGreaterThan(1);
    const stride = settingNumber('knight_ride_speed_L_s') / settingNumber('sim_step_hz');
    const model = new SceneModel();
    model.setReduceMotion(true);
    const plain = new SceneModel();
    const tick = (zoom: number): void => {
      state.clock.tick++;
      state.view.x += stride;
      state.view.zoom = zoom;
      state.view.w = base.w * zoom;
      state.view.h = base.h * zoom;
      model.tick(state, []);
      plain.tick(state, []);
    };
    const rect = (m: SceneModel, alpha: number, before = false): { x: number; y: number; w: number; h: number } => { m.list(state, alpha, before); return { ...m.camera }; };
    const now = (): { x: number; y: number; w: number; h: number } => ({ x: state.view.x, y: state.view.y, w: state.view.w, h: state.view.h });
    tick(ZOOM_NONE);
    tick(ZOOM_NONE);
    expect(model.cutTick).toBe(-1);
    expect(model.cutFade(state, 0)).toBe(0);
    // Between two ticks with no step the picture lies between their rectangles, as with motion.
    expect(rect(model, 0).x).toBeCloseTo(state.view.x - stride);
    const before = now();
    // The step out: the rules' rectangle at once at every alpha, and the picture before it fading over it by
    // the tick and the alpha alone; that picture is the rules' rectangle of the tick before.
    tick(end);
    expect(model.cutTick).toBe(state.clock.tick);
    expect(rect(model, 0)).toEqual(now());
    expect(rect(model, 1)).toEqual(now());
    expect(rect(model, 0, true)).toEqual(before);
    expect(model.cutFade(state, 0)).toBe(1);
    for (let i = 1; i <= fades; i++) {
      expect(model.cutFade(state, 1)).toBeCloseTo(i < fades ? 1 - i / fades : 0);
      tick(end);
      expect(model.cutFade(state, 0)).toBeCloseTo(i < fades ? 1 - i / fades : 0);
      expect(rect(model, 1)).toEqual(now());
    }
    expect(model.cutFade(state, 0)).toBe(0);
    const outCut = model.cutTick;
    // The step back: the same, from the fight's rectangle.
    const fought = now();
    tick(ZOOM_NONE);
    expect(model.cutTick).toBe(state.clock.tick);
    expect(model.cutTick).toBeGreaterThan(outCut);
    expect(rect(model, 0)).toEqual(now());
    expect(rect(model, 0, true)).toEqual(fought);
    expect(model.cutFade(state, 0)).toBe(1);
    // With motion the scene cuts nothing and fades nothing, whatever the rules' zoom does.
    expect(plain.cutTick).toBe(-1);
    expect(plain.cutFade(state, 0)).toBe(0);
    // An ease of the rules (the rules' option off while the scene's is on) is one cut at its first tick, not one a tick.
    for (let i = 0; i <= fades; i++) tick(ZOOM_NONE);
    const eased = state.clock.tick + 1;
    for (let i = 1; i <= fades; i++) tick(ZOOM_NONE + ((end - ZOOM_NONE) * i) / fades);
    expect(model.cutTick).toBe(eased);
    // reset() forgets the cut.
    model.reset();
    expect(model.cutTick).toBe(-1);
  });

  it('shakes by the plan\'s amounts, never past the ceiling, and leaves the camera the rules\' view', () => {
    const n = shakeNumbers();
    expect(n.maxL).toBe(settingNumber('camera_shake_max_L'));
    expect(n.riderHitL).toBe(proseNumber('camera_shake_rider_hit_L'));
    expect(n.slamMaxL).toBe(proseNumber('camera_shake_boss_slam_max_L'));
    // The light hits' two ends may be equal, and may both be nothing (the data settles them, not this test).
    expect(n.lightMinL).toBeGreaterThanOrEqual(0);
    expect(n.lightMinL).toBeLessThanOrEqual(n.lightMaxL);
    expect(n.lightMaxL).toBeLessThan(n.riderHitL);
    expect(n.riderHitL).toBeLessThan(n.slamMinL);
    expect(n.slamMaxL).toBeLessThanOrEqual(n.maxL);
    const decay = ticksOf(settingNumber('camera_shake_decay_s'));

    // The plan's amounts are in L of the window itself: the bed is laid there, by name. What a closer view does to them: screen-shake-door.test.ts.
    const dev = demoScene(aspectOf('wide'), undefined, ZOOM_NONE);
    const state = dev.state;
    const weapon = state.meta.start.loadout.starter;
    const body = state.enemies.find((e) => e.form === 'regular')!;
    const model = new SceneModel();
    const hit = (crit: boolean): SimEvent => ({ type: 'enemyHit', tick: state.clock.tick, id: body.id, weapon, amount: 1, crit, pos: { ...body.pos } });
    const riderHit = (cls: DamageClass = 'Hit'): SimEvent => ({ type: 'riderHit', tick: state.clock.tick, class: cls, raw: 1, taken: 1, attack: 'a test hit', from: -1 });
    const step = (events: SimEvent[]): number => {
      state.clock.tick++;
      model.tick(state, events);
      model.list(state, 1);
      const s = model.shake;
      // The move and the roll stay inside what the shake's strength allows; the camera is the rules' view.
      expect(Math.abs(s.x)).toBeLessThanOrEqual(s.amplitudeL);
      expect(Math.abs(s.y)).toBeLessThanOrEqual(s.amplitudeL);
      expect(Math.abs(s.roll)).toBeLessThanOrEqual((s.amplitudeL / n.maxL) * n.maxRad + Number.EPSILON);
      expect(s.amplitudeL).toBeLessThanOrEqual(n.maxL * n.share);
      expect(model.camera).toEqual({ x: state.view.x, y: state.view.y, w: state.view.w, h: state.view.h });
      return s.amplitudeL;
    };
    // Nothing shakes before a jolt.
    expect(step([])).toBe(0);
    // A plain hit, then hits on every tick: the shake stays a light hit's and never climbs.
    expect(step([hit(false)])).toBeCloseTo(n.lightMinL * n.share);
    for (let i = 0; i < decay; i++) expect(step([hit(false), hit(false), hit(false)])).toBeCloseTo(n.lightMinL * n.share);
    expect(step([hit(true)])).toBeCloseTo(n.lightMaxL * n.share);
    // The rider's hit: its own amount; a lighter jolt after it does not lower it or add to it.
    const atHit = step([riderHit()]);
    expect(atHit).toBeCloseTo(n.riderHitL * n.share);
    const after = step([hit(false)]);
    expect(after).toBeLessThan(atHit);
    expect(after).toBeGreaterThan(n.lightMaxL * n.share);
    // It decays: each tick one part in the decay's ticks less; in the end it is 0 and stays 0.
    let was = after;
    for (let i = 0; i < decay; i++) {
      const now = step([]);
      expect(now).toBeCloseTo(was * (1 - 1 / decay));
      was = now;
    }
    expect(was).toBeLessThan(atHit / 2);
    let ticks = 0;
    while (step([]) > 0) expect(++ticks).toBeLessThan(decay * decay);
    expect(model.shake).toEqual({ x: 0, y: 0, roll: 0, amplitudeL: 0 });
    // A boss's crush turning live shakes nothing of its own (the lead's ruling of Dec 6, 2026, 9:55 PM MT;
    // strike-shake.test.ts): the amounts are of a HIT (game-plan/SOUND.md l.259, row M012).
    const crush = addHazard(state, { ownerId: -1, owner: 'boss', attack: 'a test crush', class: 'Crushing', phase: 'tell', shape: { kind: 'circle', x: 0, y: 0, r: body.radius }, liveAt: state.clock.tick + 1, endAt: state.clock.tick + decay, once: false, raw: 1, own: {} });
    expect(step([])).toBe(0);
    crush.phase = 'live';
    expect(step([])).toBe(0);
    expect(step([])).toBe(0);
    // A hit on the knight shakes by its class, whoever deals it: a Graze and a Hit the rider's amount, a Heavy
    // the slams' low end, a Crushing their high end; a lighter one after a heavier one lowers nothing.
    state.hazards.splice(state.hazards.indexOf(crush), 1);
    const fresh = (cls: DamageClass): number => {
      model.reset();
      step([]);
      return step([riderHit(cls)]);
    };
    expect(riderHitShakeL(n, 'Graze')).toBe(n.riderHitL);
    expect(riderHitShakeL(n, 'Hit')).toBe(n.riderHitL);
    expect(riderHitShakeL(n, 'Heavy')).toBe(n.slamMinL);
    expect(riderHitShakeL(n, 'Crushing')).toBe(n.slamMaxL);
    expect(fresh('Graze')).toBeCloseTo(n.riderHitL * n.share);
    expect(fresh('Hit')).toBeCloseTo(n.riderHitL * n.share);
    expect(fresh('Heavy')).toBeCloseTo(n.slamMinL * n.share);
    expect(fresh('Crushing')).toBeCloseTo(n.slamMaxL * n.share);
    const lighter = step([riderHit('Graze')]);
    expect(lighter).toBeLessThan(n.slamMaxL * n.share);
    expect(lighter).toBeGreaterThan(n.riderHitL * n.share);
    // The same picture twice: the shake is a pure function of the run.
    const first = { ...model.shake };
    model.list(state, 1);
    expect(model.shake).toEqual(first);
    // Reduce motion takes its own share of the slider, the plan's nothing.
    model.setReduceMotion(true);
    expect(n.reduceShare).toBe(proseNumber('reduce_motion_screen_shake_pct') / (settingNumber('screen_shake_pct') / n.share));
    expect(step([riderHit()])).toBe(n.riderHitL * n.reduceShare);
    model.setReduceMotion(false);
    model.list(state, 1);
    expect(model.shake.amplitudeL).toBeGreaterThan(0);
  });

  it('reads its sizes from the data and the state', () => {
    expect(pickupSize()).toBe(settingNumber('pickup_collect_radius_L'));
    expect(riderRadius()).toBe(settingNumber('rider_body_radius_L'));
    expect(gemTiers()).toBe(settingNumbers('gem_tier_breaks').length + 1);
    // The window itself, by name: the view's sides are the window's.
    const dev = demoScene(aspectOf('ipad'), undefined, ZOOM_NONE);
    expect({ w: dev.state.view.w, h: dev.state.view.h }).toEqual(viewOf(aspectOf('ipad')));
    const model = new SceneModel();
    const list = copy(model.list(dev.state, 1));
    for (const e of dev.state.enemies) expect(list.find((it) => it.kind === 'enemy' && it.id === e.id)!.size).toBe(e.radius);
    const fight = dev.state.boss!;
    expect(list.find((it) => it.kind === 'arena')).toMatchObject({ x: fight.ring!.x, y: fight.ring!.y, size: settingNumber('boss_arena_radius_L') });
  });
});
