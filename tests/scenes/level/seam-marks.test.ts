// What the scene hands the painters of the marks and keeps over a painted body (kit/REQUESTS.md R12, R15):
// the health mark over a painted body lies clear of the body as drawn, its lower side above the drawn length
// of the body's class (game-plan/BALANCE-feel.md l.233 to l.242; the Elite's row is l.239), and a damage
// number over it starts clear of the mark; over a stand-in the mark is where it was. A spark carries the
// direction of the blow in `angle`: the way from the rider to the place it landed. Expected numbers are read
// from the plan's table and from the state; none is typed.
import { afterEach, describe, expect, it } from 'vitest';
import { planTable, settingNumber } from '../../../src/data/index';
import type { SimEvent } from '../../../src/sim/contract/index';
import { drawnHeightL, paintedHealthBarHalf, paintedHealthBarLift, paintedHealthBarLiftOver, paintedHealthBarTop } from '../../../src/scenes/level/bodies';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { FLAG, FORMS_WITH_HEALTH, SPARK_GUARD, barAtTopShows, bodyLook } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { COLOUR, healthBarLift, healthBarTop } from '../../../src/scenes/level/standin-style';
import { layItem } from '../../../src/scenes/level/table';
import { ANY, register, unregister } from '../../../src/world/index';
import { bodyTopL } from '../../../src/world/bodies/top';
import { PHASE_1_WINDOWS, aspectOf, copy, madeRun, recorder, rideLevel } from './run';
import type { Part } from './run';

let painted = false;
let healthPainted = false;
afterEach(() => {
  if (painted) unregister('enemy', ANY, ANY);
  painted = false;
  if (healthPainted) unregister('health', ANY, ANY);
  healthPainted = false;
});

/**
 * How far over a painted body's feet the middle of its health mark lies: above the body's own top where it
 * says one (src/world/bodies/top.ts, bodyTopL: one number a body, over all its poses; the manager's BUILD-37,
 * point 5, of Dec 3, 2026), else above the drawn length of its class. And the mark's top, dark back and all.
 */
const paintedLift = (look: string, form: string, r: number): number => {
  const top = bodyTopL(look, form);
  return top !== undefined ? paintedHealthBarLiftOver(top, r) : paintedHealthBarLift(r);
};
const paintedTop = (look: string, form: string, r: number): number => paintedLift(look, form, r) + paintedHealthBarHalf(r);

/** The plan's table of body classes: the drawn length and the body radius of a class, by its name. */
function classRow(name: string): { drawn: number; radius: number } {
  const table = planTable('BALANCE-feel').tables.find((t) => t.header[0] === 'Enemy class' && t.header.includes('Drawn length (L)'))!;
  const row = table.rows.find((r) => r[0] === name)!;
  return { drawn: Number(row[table.header.indexOf('Drawn length (L)')]), radius: Number(row[table.header.indexOf('Body radius (L)')]) };
}
function classNames(): string[] {
  return planTable('BALANCE-feel').tables.find((t) => t.header[0] === 'Enemy class' && t.header.includes('Drawn length (L)'))!.rows.map((r) => r[0]!);
}
/** The class of the table a form with a health mark is drawn to. */
const CLASS_OF_FORM: Record<string, string> = { elite: 'Elite', namedElite: 'Elite', giant: 'Giant', boss: 'Boss' };

const backOf = (parts: Part[]): Part[] => parts.filter((p) => p.shape === 'box' && p.colour === COLOUR.hpBack);
const fillOf = (parts: Part[]): Part[] => parts.filter((p) => p.shape === 'box' && p.colour === COLOUR.hpFill);

describe('the scene\'s marks over a painted body, and the blow\'s way on a spark', () => {
  it('reads a body\'s drawn height from the plan\'s table by its radius: every class is cleared, the Elite at its own row', () => {
    const names = classNames();
    expect(names.length).toBeGreaterThan(1);
    for (const name of names) {
      const row = classRow(name);
      expect(row.drawn).toBeGreaterThan(0);
      // No class of that radius is drawn taller than the height read for it.
      expect(drawnHeightL(row.radius)).toBeGreaterThanOrEqual(row.drawn);
      expect(drawnHeightL(row.radius)).toBe(Math.max(...names.map(classRow).filter((r) => r.radius === row.radius).map((r) => r.drawn)));
    }
    expect(drawnHeightL(classRow('Elite').radius)).toBe(classRow('Elite').drawn);
    // A body of the rules has its class's radius: the setting is the table's.
    expect(settingNumber('enemy_elite_body_radius_L')).toBe(classRow('Elite').radius);
    // Between two rows the taller stands; past the last the length grows with the radius.
    const widest = Math.max(...names.map((n) => classRow(n).radius));
    const tallest = Math.max(...names.map((n) => classRow(n).drawn));
    expect(drawnHeightL(widest + widest)).toBeCloseTo(tallest + tallest, 12);
    const elite = classRow('Elite');
    const giant = classRow('Giant');
    expect(drawnHeightL((elite.radius + giant.radius) / 2)).toBe(drawnHeightL(giant.radius));
  });

  it('lists the health mark of each living body that has one as an item of its own, over every body and under the rider; over a painted body it lies above the drawn height, over a stand-in where it was (R38, R12)', () => {
    for (const name of PHASE_1_WINDOWS) {
      const dev = demoScene(aspectOf(name));
      const model = new SceneModel();
      model.tick(dev.state, dev.events);
      const living = (list: DrawItem[]): DrawItem[] => list.filter((item) => item.kind === 'enemy' && item.deadAt === undefined && (item.flags & FLAG.leaving) === 0 && (FORMS_WITH_HEALTH as readonly string[]).includes(item.form) && !barAtTopShows(dev.state, item.id));
      const marksOf = (list: DrawItem[]): DrawItem[] => list.filter((item) => item.kind === 'health');
      const list = copy(model.list(dev.state, 0));
      const bodies = living(list);
      const marks = marksOf(list);
      // Every form with health but the fight's own body's, whose health the large bar at the top shows
      // (kinds.ts, barAtTopShows; bar-top.test.ts): the demo's fight names one body.
      const atTop = dev.state.enemies.filter((e) => barAtTopShows(dev.state, e.id));
      expect(atTop.length).toBe(1);
      expect(new Set([...bodies.map((b) => b.form), ...atTop.map((e) => e.form)]).size).toBe(FORMS_WITH_HEALTH.length);
      // One mark a body, in the bodies' own order; no mark for a body of another form.
      expect(marks.map((m) => m.id)).toEqual(bodies.map((b) => b.id));
      // Over every body, under the rider.
      const kinds = list.map((item) => item.kind);
      // (The striking part of a stand-in that winds up lies over the knight: wind-up.test.ts. It is no body.)
      expect(kinds.indexOf('health')).toBeGreaterThan(list.reduce((last, item, i) => (item.kind === 'enemy' && item.windPart !== true ? i : last), -1));
      expect(kinds.lastIndexOf('health')).toBeLessThan(kinds.indexOf('rider'));
      // Over the stand-in: the bar's middle where the stand-in's own measure puts it; the body's radius, its
      // share left, its look and form, and of its flags the one that thins it.
      const plain = new Map<number, Part>();
      bodies.forEach((body, i) => {
        const mark = marks[i]!;
        expect(mark).toMatchObject({ x: body.x, y: body.y - healthBarLift(body.form === 'namedElite', body.size), size: body.size, value: body.value, look: body.look, form: body.form, flags: body.flags & FLAG.untargetable });
        // The body's own row lays no bar; the mark's row lays one dark back with its middle at the item's place.
        const bodyRec = recorder();
        expect(layItem(body, bodyRec.sink)).toBe(false);
        expect(backOf(bodyRec.parts).length + fillOf(bodyRec.parts).length).toBe(0);
        const rec = recorder();
        expect(layItem(mark, rec.sink)).toBe(false);
        const back = backOf(rec.parts);
        expect(back.length).toBe(1);
        expect(rec.parts.length).toBe(mark.value > 0 ? 1 + 1 : 1);
        expect([back[0]!.x, back[0]!.y]).toEqual([mark.x, mark.y]);
        plain.set(body.id, back[0]!);
      });
      register('enemy', ANY, ANY, () => {});
      painted = true;
      const over = copy(model.list(dev.state, 0));
      const overMarks = marksOf(over);
      living(over).forEach((body, i) => {
        const mark = overMarks[i]!;
        expect(mark.id).toBe(body.id);
        const rec = recorder();
        // No painter of `health` is registered: the stand-in bar is laid, over the painted body.
        expect(layItem(mark, rec.sink)).toBe(false);
        const back = backOf(rec.parts);
        const fill = fillOf(rec.parts);
        expect(back.length).toBe(1);
        expect(fill.length).toBe(1);
        const drawn = classRow(CLASS_OF_FORM[body.form]!).drawn;
        // The item's place is the body's feet; up the screen is the lesser y. The lower side of the mark,
        // dark back and all, lies above the body's drawn height, and not on it.
        const lower = back[0]!.y + back[0]!.sy / 2;
        expect(lower).toBeLessThan(body.y - (bodyTopL(body.look, body.form) ?? drawn));
        expect(body.y - mark.y).toBeCloseTo(paintedLift(body.look, body.form, body.size), 12);
        expect(back[0]!.y).toBe(mark.y);
        // The same mark as over the stand-in, moved up and nowhere else: its size, its colour, its fill inside it.
        const was = plain.get(body.id)!;
        expect([back[0]!.x, back[0]!.sx, back[0]!.sy, back[0]!.alpha]).toEqual([was.x, was.sx, was.sy, was.alpha]);
        expect(back[0]!.y).toBeLessThan(was.y);
        expect(fill[0]!.y).toBe(back[0]!.y);
        expect(fill[0]!.sy).toBeLessThan(back[0]!.sy);
        // Its top, where a number starts, is the back's upper side.
        expect(body.y - paintedTop(body.look, body.form, body.size)).toBeCloseTo(back[0]!.y - back[0]!.sy / 2, 12);
      });
      // A painter of `health`: it lays the mark, and the scene lays no bar of its own with it.
      const got: DrawItem[] = [];
      register('health', ANY, ANY, (item) => { got.push({ ...(item as DrawItem) }); });
      healthPainted = true;
      for (const mark of overMarks) {
        const rec = recorder();
        expect(layItem(mark, rec.sink)).toBe(true);
        expect(rec.parts).toEqual([]);
      }
      expect(got.map((g) => [g.id, g.x, g.y, g.size, g.value])).toEqual(overMarks.map((m) => [m.id, m.x, m.y, m.size, m.value]));
      // The next window begins with no painter again.
      unregister('health', ANY, ANY);
      healthPainted = false;
      unregister('enemy', ANY, ANY);
      painted = false;
    }
  });

  it('lists no health mark for a dead body', () => {
    const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]));
    const state = dev.state;
    const body = state.enemies.find((e) => !e.gone && e.form === 'elite')!;
    const model = new SceneModel();
    model.tick(state, []);
    const marks = (): number => model.list(state, 0).filter((item) => item.kind === 'health' && item.id === body.id).length;
    expect(marks()).toBe(1);
    // A painter answers for the body, so the dead one stays listed (bodies.ts); its health mark does not.
    register('enemy', ANY, ANY, () => {});
    painted = true;
    state.clock.tick++;
    body.hp = 0;
    body.gone = true;
    model.tick(state, [{ type: 'enemyKilled', tick: state.clock.tick, id: body.id, body: body.body, form: body.form, weapon: state.meta.start.loadout.starter, credit: true, pos: { ...body.pos } }]);
    expect(model.list(state, 0).some((item) => item.kind === 'enemy' && item.id === body.id && item.deadAt !== undefined)).toBe(true);
    expect(marks()).toBe(0);
  });

  it('starts a damage number clear of the painted health mark\'s top where a painter of health is registered, measured off what it lays (R39)', () => {
    // The test painter's own shape, no number of the game: a track as tall as the body's radius, its anchor
    // three quarters down it, so that three quarters of it stand over the bar's middle.
    const TRACK = { tall: 1, anchor: 3 / 4 };
    const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]));
    const state = dev.state;
    const weapon = state.meta.start.loadout.starter;
    for (const form of FORMS_WITH_HEALTH) {
      const body = state.enemies.find((e) => !e.gone && e.form === form)!;
      const hit = (): SimEvent => ({ type: 'enemyHit', tick: state.clock.tick, id: body.id, weapon, amount: body.maxHp, crit: true, pos: { ...body.pos } });
      const sizeOf = (): number => {
        const model = new SceneModel();
        model.tick(state, [hit()]);
        return copy(model.list(state, 0)).find((item) => item.kind === 'number')!.size2;
      };
      const standIn = sizeOf();
      const named = form === 'namedElite';
      expect(standIn).toBe(healthBarTop(named, body.radius));
      // A painter that lays a picture: the top is the bar's lift and the share of the picture over its anchor.
      register('health', ANY, ANY, (item, sink) => { sink.picture('test/track', item.x, item.y, item.size, item.size * TRACK.tall, 0, 0xffffff, 1, 1 / 2, TRACK.anchor); });
      healthPainted = true;
      expect(sizeOf()).toBeCloseTo(healthBarLift(named, body.radius) + body.radius * TRACK.tall * TRACK.anchor, 12);
      expect(sizeOf()).not.toBe(standIn);
      // Over a painted body the lift is the painted body's.
      register('enemy', ANY, ANY, () => {});
      painted = true;
      expect(sizeOf()).toBeCloseTo(paintedLift(bodyLook(body.body).id, body.form, body.radius) + body.radius * TRACK.tall * TRACK.anchor, 12);
      unregister('enemy', ANY, ANY);
      painted = false;
      // A painter that lays a box: half of it stands over its middle.
      unregister('health', ANY, ANY);
      register('health', ANY, ANY, (item, sink) => { sink.add('box', item.x, item.y, item.size, item.size * TRACK.tall, 0, 0xffffff, 1); });
      expect(sizeOf()).toBeCloseTo(healthBarLift(named, body.radius) + (body.radius * TRACK.tall) / 2, 12);
      // A painter that lays nothing (its pictures are not loaded): the stand-in's top stands.
      unregister('health', ANY, ANY);
      register('health', ANY, ANY, () => {});
      expect(sizeOf()).toBe(standIn);
      unregister('health', ANY, ANY);
      healthPainted = false;
    }
  });

  it('one step is one picture: a number starts where the painters registered at the picture put it, not those registered at its hit', () => {
    // The case (the marks' painter's proof of Dec 3, 2026: the built page stepped from a replay's start with
    // no picture between, the packs not yet in when the hit landed, against the same step after a picture):
    // the hit lands with no painter registered; the painters come in; the picture must be the one of a page
    // whose painters stood before the hit. The test painter's own shape, no number of the game.
    const TRACK = { tall: 1, anchor: 3 / 4 };
    const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]));
    const state = dev.state;
    const weapon = state.meta.start.loadout.starter;
    const lay = (): void => {
      register('health', ANY, ANY, (item, sink) => { sink.picture('test/track', item.x, item.y, item.size, item.size * TRACK.tall, 0, 0xffffff, 1, 1 / 2, TRACK.anchor); });
      register('enemy', ANY, ANY, () => {});
      healthPainted = true;
      painted = true;
    };
    const lift = (): void => {
      unregister('health', ANY, ANY);
      unregister('enemy', ANY, ANY);
      healthPainted = false;
      painted = false;
    };
    for (const body of state.enemies.filter((e) => !e.gone)) {
      const hit: SimEvent = { type: 'enemyHit', tick: state.clock.tick, id: body.id, weapon, amount: body.maxHp, crit: true, pos: { ...body.pos } };
      const numberOf = (model: SceneModel): number => copy(model.list(state, 0)).find((item) => item.kind === 'number')!.size2;
      // Late: the hit, then the painters. Early: the painters, then the hit.
      const late = new SceneModel();
      late.tick(state, [hit]);
      const bare = numberOf(late);
      lay();
      const lateNow = numberOf(late);
      const early = new SceneModel();
      early.tick(state, [hit]);
      expect(lateNow, `${body.body} ${body.form}`).toBe(numberOf(early));
      // The painters did move it: the case is a real one for this body.
      expect(lateNow, `${body.body} ${body.form}`).not.toBe(bare);
      // And taken away again, the picture is the bare one again.
      lift();
      expect(numberOf(early), `${body.body} ${body.form}`).toBe(bare);
    }
  });

  it('starts a damage number over a painted body clear of the mark\'s top', () => {
    const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]));
    const state = dev.state;
    const weapon = state.meta.start.loadout.starter;
    const body = state.enemies.find((e) => e.form === 'elite')!;
    const hit = (): SimEvent => ({ type: 'enemyHit', tick: state.clock.tick, id: body.id, weapon, amount: body.maxHp, crit: true, pos: { ...body.pos } });
    const numberOf = (model: SceneModel): DrawItem => copy(model.list(state, 0)).find((item) => item.kind === 'number')!;
    const plain = new SceneModel();
    plain.tick(state, [hit()]);
    // Read before the painter is in: the lift is the picture's, by the painters registered at the picture.
    const bare = numberOf(plain).size2;
    register('enemy', ANY, ANY, () => {});
    painted = true;
    const over = new SceneModel();
    over.tick(state, [hit()]);
    const look = bodyLook(body.body).id;
    expect(numberOf(over).size2).toBe(paintedTop(look, body.form, body.radius));
    expect(numberOf(over).size2).toBeGreaterThan(bare);
    expect(numberOf(over).size2).toBeGreaterThan(bodyTopL(look, body.form) ?? drawnHeightL(body.radius));
  });

  it('starts a damage number over a painted body with no health mark clear of the body\'s drawn top (R12)', () => {
    for (const window of PHASE_1_WINDOWS) {
      const dev = demoScene(aspectOf(window));
      const state = dev.state;
      const weapon = state.meta.start.loadout.starter;
      const body = state.enemies.find((e) => !e.gone && !FORMS_WITH_HEALTH.includes(e.form))!;
      const hit = (): SimEvent => ({ type: 'enemyHit', tick: state.clock.tick, id: body.id, weapon, amount: body.maxHp, crit: true, pos: { ...body.pos } });
      const numberOf = (model: SceneModel): DrawItem => copy(model.list(state, 0)).find((item) => item.kind === 'number')!;
      const digitsOf = (item: DrawItem): Part[] => {
        const rec = recorder();
        expect(layItem(item, rec.sink)).toBe(false);
        return rec.parts;
      };
      // Over the stand-in's disk the figure starts at the blow's place, as it did.
      const plain = new SceneModel();
      plain.tick(state, [hit()]);
      expect(numberOf(plain).size2).toBe(0);
      const low = Math.max(...digitsOf(numberOf(plain)).map((p) => p.y + p.sy / 2));
      register('enemy', ANY, ANY, () => {});
      painted = true;
      const over = new SceneModel();
      over.tick(state, [hit()]);
      const number = numberOf(over);
      expect(number.size2).toBe(drawnHeightL(body.radius));
      const digits = digitsOf(number);
      expect(digits.length).toBeGreaterThan(0);
      // Every stroke of the figure lies above the drawn top of the body, whose feet are at its place.
      for (const p of digits) expect(p.y + p.sy / 2).toBeLessThan(body.pos.y - drawnHeightL(body.radius));
      expect(Math.max(...digits.map((p) => p.y + p.sy / 2))).toBeLessThan(low);
      unregister('enemy', ANY, ANY);
      painted = false;
    }
  });

  it('gives a spark the direction of the blow: from the rider to the place it landed, and his facing where they are one place (R15)', () => {
    const run = madeRun();
    const state = run.dev.state;
    const model = new SceneModel();
    let hits = 0;
    for (let n = 0; n < settingNumber('sim_step_hz'); n++) {
      const events = run.step();
      model.tick(state, events);
      const sparks = copy(model.list(state, 0)).filter((item) => item.kind === 'spark');
      for (const e of events) {
        if (e.type !== 'enemyHit') continue;
        hits++;
        const born = sparks.filter((s) => s.x === e.pos.x && s.y === e.pos.y && s.t === 0);
        expect(born.length).toBeGreaterThan(0);
        for (const s of born) expect(s.angle).toBe(Math.atan2(e.pos.y - state.rider.pos.y, e.pos.x - state.rider.pos.x));
      }
    }
    expect(hits).toBeGreaterThan(1);
    // A spark keeps the way it was born with while the rider rides on.
    const first = copy(model.list(state, 0)).filter((item) => item.kind === 'spark');
    run.step();
    model.tick(state, []);
    const later = copy(model.list(state, 0)).filter((item) => item.kind === 'spark');
    expect(later.length).toBeGreaterThan(0);
    for (const s of later) expect(s.angle).toBe(first.find((f) => f.id === s.id)!.angle);
    // On his own place: the way he faces, to the right and to the left; a guarded hit's spark carries it too.
    const weapon = state.meta.start.loadout.starter;
    const body = state.enemies[0]!;
    for (const [facing, guarded] of [[1, false], [-1, false], [-1, true]] as const) {
      const alone = new SceneModel();
      rideLevel(state, facing);
      alone.tick(state, [{ type: 'enemyHit', tick: state.clock.tick, id: body.id, weapon, amount: 1, crit: false, pos: { ...state.rider.pos }, ...(guarded ? { guarded: true } : {}) }]);
      const spark = copy(alone.list(state, 0)).find((item) => item.kind === 'spark')!;
      expect(spark.look).toBe(guarded ? SPARK_GUARD : '');
      expect(Math.cos(spark.angle)).toBeCloseTo(facing, 12);
      expect(Math.sin(spark.angle)).toBeCloseTo(0, 12);
    }
  });
});

// One number a body (the manager's BUILD-37, point 5, as the lead mailed it on Dec 3, 2026, 10:48 PM MT: "YES to
// one number a body (its highest drawn top over all its poses), the bar above it, the same for every pose").
describe('the health mark over a painted body that says its own top', () => {
  it('lies one fill-height over that top, hit and turned too, and over the class\'s drawn length where the body says none', () => {
    const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]));
    const state = dev.state;
    register('enemy', ANY, ANY, () => {});
    painted = true;
    const bodies = state.enemies.filter((e) => !e.gone && FORMS_WITH_HEALTH.includes(e.form) && !barAtTopShows(state, e.id));
    const own = bodies.filter((e) => bodyTopL(bodyLook(e.body).id, e.form) !== undefined);
    // The test bites: a body of the demo says its own top. RED CONTROL: the two measures differ for it.
    expect(own.length).toBeGreaterThan(0);
    for (const e of own) expect(paintedLift(bodyLook(e.body).id, e.form, e.radius)).not.toBe(paintedHealthBarLift(e.radius));
    const model = new SceneModel();
    model.tick(state, dev.events);
    const liftOf = (e: { id: number }): number => {
      const list = copy(model.list(state, 0));
      const body = list.find((o) => o.kind === 'enemy' && o.id === e.id && o.windPart !== true)!;
      return body.y - list.find((o) => o.kind === 'health' && o.id === e.id)!.y;
    };
    for (const e of bodies) {
      const look = bodyLook(e.body).id;
      const top = bodyTopL(look, e.form);
      const first = liftOf(e);
      expect(first).toBeCloseTo(paintedLift(look, e.form, e.radius), 12);
      // The lower side of the dark back is over the body's own top, and never on it.
      if (top !== undefined) expect(first - paintedHealthBarHalf(e.radius)).toBeGreaterThan(top);
      else expect(first).toBeCloseTo(paintedHealthBarLift(e.radius), 12);
      expect(paintedHealthBarTop(e.radius)).toBeCloseTo(paintedHealthBarLift(e.radius) + paintedHealthBarHalf(e.radius), 12);
    }
    // The same whatever he does: hit, turned and moving another way, the lift does not move.
    const before = bodies.map(liftOf);
    for (const e of bodies) e.vel = { x: -e.vel.x - 1, y: e.vel.y + 1 };
    state.clock.tick++;
    model.tick(state, bodies.map((e): SimEvent => ({ type: 'enemyHit', tick: state.clock.tick, id: e.id, weapon: state.meta.start.loadout.starter, amount: e.hp / 2, crit: false, pos: { ...e.pos } })));
    expect(bodies.map(liftOf)).toEqual(before);
  });
});
