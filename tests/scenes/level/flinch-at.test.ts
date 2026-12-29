// THE ITEM OF A LORD AND OF A BOSS CARRIES THE STEP OF THE HIT THAT BEGAN THE FLINCH IN COURSE (the lead's
// order sc42 of Dec 9, 2026, 12:24 PM MT, with his ruling where the plan leaves it open: "a hit inside a
// flinch in course does not begin it anew"). The plan: game-plan/ENEMIES-bosses.md l.228 (`boss_flinch_s`),
// game-plan/ENEMIES-lords.md l.40. The field is `flinchAt`, a tick of the rules as `hitAt` is; `hitAt` stays
// the tick of the last hit. The Hammer Warden is the second boss body despite its part form.
// Every expected number is read from the state's clock or from the data; none is typed.
import { afterEach, describe, expect, it } from 'vitest';
import type { Enemy, SimEvent, State } from '../../../src/sim/contract/index';
import { ticksOf } from '../../../src/sim/contract/index';
import type { WorldPainter } from '../../../src/contracts/world';
import { settingNumber } from '../../../src/data/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { asWorldItem, LORD_ROLE } from '../../../src/scenes/level/kinds';
import { giantBody } from '../../../src/world/bodies/big/giant';
import { bigMomentOf, bigPoseAt } from '../../../src/world/bodies/big/big';
import type { DrawItem, ItemKind } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { ANY, FLAG, register, unregister } from '../../../src/world/index';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';
import { boss } from '../../../src/sim/boss/index';
import { bossFixture, enter, hit, tick, until, TEST_WEAPON } from '../../sim/boss/helpers';

/** The limit of a test of this file, in milliseconds: it reads no pack and rides no loop. */
const TEST_MS = 60_000;

/** The whole flinch in ticks of the rules, as the data says it (game-plan/ENEMIES-bosses.md l.228). */
const FLINCH = ticksOf(settingNumber('boss_flinch_s'));

type Hit = Extract<SimEvent, { type: 'enemyHit' }>;
/** The item with the new field, read so that this file compiles before the field stands in kinds.ts. */
type Flinching = DrawItem & { flinchAt?: number | undefined };
const flinchAtOf = (it: DrawItem): number | undefined => (it as Flinching).flinchAt;

const lines: [ItemKind, string, string][] = [];
function paint(kind: ItemKind, painter: WorldPainter): void {
  register(kind, ANY, ANY, painter);
  lines.push([kind, ANY, ANY]);
}
afterEach(() => {
  for (const [kind, look, form] of lines.splice(0)) unregister(kind, look, form);
});

/** Whose fight the demo scene's is made to be: a boss's as it stands, or a lord's by the rules' two words of one. */
const WHO = ['boss', 'lord'] as const;
interface Bed { state: State; model: SceneModel; boss: Enemy; regular: Enemy }
function bed(who: (typeof WHO)[number]): Bed {
  const state = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state;
  const boss = state.enemies.find((e) => e.id === state.boss!.enemyId)!;
  if (who === 'lord') {
    boss.hpClass = 'Lord';
    state.boss!.role = LORD_ROLE;
  }
  const regular = state.enemies.find((e) => e.form === 'regular' && !e.gone && e.hp > 0)!;
  const b: Bed = { state, model: new SceneModel(), boss, regular };
  // A first tick with nothing in it: the model has seen the state, as a scene under way has.
  step(b, boss, []);
  return b;
}
function hitOf(b: Bed, of: Enemy, over: Partial<Hit> = {}): Hit {
  return { type: 'enemyHit', tick: b.state.clock.tick + 1, id: of.id, weapon: b.state.meta.start.loadout.starter, amount: of.maxHp, crit: false, pos: { ...of.pos }, ...over };
}
/** One tick of the rules with `events` in it (each made for that tick by hitOf), then the body's living item at a picture. */
function step(b: Bed, of: Enemy, events: SimEvent[], alpha = 0): DrawItem {
  b.state.clock.tick++;
  b.model.tick(b.state, events);
  const it = copy(b.model.list(b.state, alpha)).find((d) => d.kind === 'enemy' && d.id === of.id && d.deadAt === undefined);
  expect(it, 'the body is listed').toBeDefined();
  return it!;
}
/** A tick with one hit of the body in it: the tick, and the item after it. */
function struck(b: Bed, of: Enemy, over: Partial<Hit> = {}): { at: number; it: DrawItem } {
  const hit = hitOf(b, of, over);
  return { at: hit.tick, it: step(b, of, [hit]) };
}

describe('the step of the hit that began the flinch in course, on the item of a boss and of a lord', () => {
  it('RED CONTROL: the data\'s flinch is longer than one tick, and `hitAt` is the tick of the last hit', () => {
    expect(FLINCH).toBeGreaterThan(1);
    for (const who of WHO) {
      const b = bed(who);
      expect(step(b, b.boss, []).hitAt, who).toBeUndefined();
      const first = struck(b, b.boss);
      expect(first.it.hitAt, who).toBe(first.at);
      const second = struck(b, b.boss);
      expect(second.it.hitAt, who).toBe(second.at);
    }
  }, TEST_MS);

  it('is absent before the first hit and is that hit\'s tick after it, at every picture of the tick and on the ticks after', () => {
    for (const who of WHO) {
      const b = bed(who);
      expect(flinchAtOf(step(b, b.boss, [])), who).toBeUndefined();
      const first = struck(b, b.boss);
      expect(flinchAtOf(first.it), who).toBe(first.at);
      for (const alpha of [0.5, 1]) expect(flinchAtOf(step(b, b.boss, [], alpha)), `${who} alpha ${alpha}`).toBe(first.at);
    }
  }, TEST_MS);

  it('does not move at a hit inside the flinch in course, on any of its ticks, while `hitAt` moves to each', () => {
    for (const who of WHO) {
      const b = bed(who);
      const first = struck(b, b.boss);
      let inside = 0;
      while (b.state.clock.tick + 1 - first.at < FLINCH) {
        const next = struck(b, b.boss);
        expect(next.it.hitAt, `${who} tick ${next.at}`).toBe(next.at);
        expect(flinchAtOf(next.it), `${who} tick ${next.at}`).toBe(first.at);
        inside++;
      }
      expect(inside, who).toBe(FLINCH - 1);
      // The first tick after the flinch's last: a hit there begins the next.
      const after = struck(b, b.boss);
      expect(after.at - first.at, who).toBe(FLINCH);
      expect(flinchAtOf(after.it), who).toBe(after.at);
    }
  }, TEST_MS);

  it('stays the old step after the flinch has run out, until a hit begins the next', () => {
    for (const who of WHO) {
      const b = bed(who);
      const first = struck(b, b.boss);
      let it = first.it;
      for (let k = 0; k < FLINCH; k++) it = step(b, b.boss, []);
      expect(b.state.clock.tick - first.at, who).toBe(FLINCH);
      expect(flinchAtOf(it), who).toBe(first.at);
      const next = struck(b, b.boss);
      expect(flinchAtOf(next.it), who).toBe(next.at);
    }
  }, TEST_MS);

  it('is begun by no hit a guard halved and by no tick of a status, as `hitAt` is not', () => {
    for (const who of WHO) {
      for (const over of [{ guarded: true }, { kind: 'status' }] satisfies Partial<Hit>[]) {
        const b = bed(who);
        const none = struck(b, b.boss, over);
        expect([none.it.hitAt, flinchAtOf(none.it)], `${who} ${JSON.stringify(over)}`).toEqual([undefined, undefined]);
        // Inside a flinch in course neither moves it nor `hitAt`.
        const first = struck(b, b.boss);
        const inside = struck(b, b.boss, over);
        expect([inside.it.hitAt, flinchAtOf(inside.it)], `${who} ${JSON.stringify(over)}`).toEqual([first.at, first.at]);
      }
    }
  }, TEST_MS);

  it('lets the Keep Giant Boar finish a flinch under rapid hits without replacing moving or attack keys', () => {
    const f = bossFixture({ level: 'LA1.1' }), boar = enter(f, 0);
    const struck = new SceneModel(), control = new SceneModel(), clips = giantBody().clips;
    const walk = new Set<string>(), flinches = new Set<string>();
    const pose = (scene: SceneModel) => {
      const row = scene.list(f.state, 0).find(it => it.kind === 'enemy' && it.id === boar.id && !it.windPart)!;
      const at = bigMomentOf(asWorldItem(row), FLAG.open, FLAG.stunned);
      return { at, frame: bigPoseAt(clips, at, f.state.clock.tick).frame };
    };
    // Follow the approach through the stop between attacks on the same fight clock.
    for (let i = 0; i < 620 && boar.hp > 2; i++) {
      const { x, y } = boar.pos;
      tick(f);
      hit(f, 1);
      const events = f.ctx.takeEvents();
      struck.tick(f.state, events);
      control.tick(f.state, events.filter(e => e.type !== 'enemyHit'));
      const { at, frame } = pose(struck);
      const moving = boar.pos.x !== x || boar.pos.y !== y;
      if (moving || at.state !== 'rest') {
        expect(frame).toBe(pose(control).frame);
        if (moving && at.state === 'approach') walk.add(frame);
      } else if (!at.held && at.hitAt === f.state.clock.tick) {
        flinches.add(frame);
      }
    }
    expect(walk.size).toBeGreaterThan(1);
    expect(flinches).toEqual(new Set(clips.flinch.starts.map((_, i) => `flinch-${i + 1}`)));
  }, TEST_MS);

  it.each([
    { level: 'LA1.2', fight: 0, name: 'Giant Gargoyle Hound' },
    { level: 'LA1.4', fight: 1, name: 'Giant Battering Rammer' },
    { level: 'LA2.1', fight: 0, name: 'Giant Dire Wolf' },
  ] as const)('holds the $name’s flinch through consecutive hits until the next full window', ({ level, fight }) => {
    const f = bossFixture({ level });
    const giant = enter(f, fight), scene = new SceneModel();
    const first = f.state.clock.tick;
    for (let i = 0; i <= FLINCH; i++) {
      if (i) tick(f);
      hit(f, 1);
      scene.tick(f.state, f.ctx.takeEvents());
      const row = scene.list(f.state, 0).find(it => it.kind === 'enemy' && it.id === giant.id);
      expect(row).toMatchObject({ form: 'giant', hitAt: first + i, flinchAt: i < FLINCH ? first : first + i });
    }
  }, TEST_MS);

  it('keeps the Hammer Warden’s flinch through repeated hits independently of Cannon', () => {
    const f = bossFixture({ level: 'LA6.1' });
    const cannon = enter(f, 1), scene = new SceneModel();
    until(f, () => f.state.enemies.some(e => e.ai['shared'] === true), 'Hammer enters');
    const hammer = f.state.enemies.find(e => e.ai['shared'] === true)!;
    const strike = (e: Enemy) => boss.damage(f.state, f.ctx, e, {
      enemyId: e.id, amount: 1, weapon: TEST_WEAPON, crit: false,
    });
    const first = f.state.clock.tick;
    strike(hammer);
    scene.tick(f.state, f.ctx.takeEvents());
    tick(f);
    strike(hammer);
    strike(cannon);
    scene.tick(f.state, f.ctx.takeEvents());
    const rows = scene.list(f.state, 0).filter(it => it.kind === 'enemy');
    const last = f.state.clock.tick;
    expect(rows.find(it => it.id === hammer.id)).toMatchObject({ hitAt: last, flinchAt: first });
    expect(rows.find(it => it.id === cannon.id)).toMatchObject({ hitAt: last, flinchAt: last });
  }, TEST_MS);

  it('a regular that is hit says its `hitAt` and no `flinchAt`', () => {
    const b = bed('boss');
    const hit = struck(b, b.regular);
    expect(hit.it.hitAt).toBe(hit.at);
    expect('flinchAt' in hit.it ? flinchAtOf(hit.it) : undefined).toBeUndefined();
    // The boss beside it, hit on the next tick, says its own.
    const boss = struck(b, b.boss);
    expect(flinchAtOf(boss.it)).toBe(boss.at);
  }, TEST_MS);

  it('stands on the dead item as it stood on the living one, beside `hitAt`', () => {
    for (const who of WHO) {
      // The dead are listed for a painter alone (model.ts, the bodies that died): one stands in here.
      paint('enemy', () => {});
      const b = bed(who);
      const first = struck(b, b.boss);
      const last = struck(b, b.boss);
      expect(last.at - first.at, who).toBeLessThan(FLINCH);
      b.state.clock.tick++;
      const killed: SimEvent = { type: 'enemyKilled', tick: b.state.clock.tick, id: b.boss.id, body: b.boss.body, form: b.boss.form, weapon: b.state.meta.start.loadout.starter, credit: true, pos: { ...b.boss.pos } };
      b.state.enemies = b.state.enemies.filter((e) => e.id !== b.boss.id);
      b.model.tick(b.state, [killed]);
      const dead = copy(b.model.list(b.state, 0)).find((d) => d.kind === 'enemy' && d.id === b.boss.id && d.deadAt !== undefined);
      expect(dead, who).toBeDefined();
      expect([dead!.hitAt, flinchAtOf(dead!)], who).toEqual([last.at, first.at]);
      for (const [kind, look, form] of lines.splice(0)) unregister(kind, look, form);
    }
  }, TEST_MS);
});
