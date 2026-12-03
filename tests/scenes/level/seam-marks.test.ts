// What the scene hands the painters of the marks and keeps over a painted body (kit/REQUESTS.md R12, R15):
// the health mark over a painted body lies clear of the body as drawn, its lower side above the drawn length
// of the body's class (game-plan/BALANCE-feel.md l.233 to l.242; the Elite's row is l.239), and a damage
// number over it starts clear of the mark; over a stand-in the mark is where it was. A spark carries the
// direction of the blow in `angle`: the way from the rider to the place it landed. Expected numbers are read
// from the plan's table and from the state; none is typed.
import { afterEach, describe, expect, it } from 'vitest';
import { planTable, settingNumber } from '../../../src/data/index';
import type { SimEvent } from '../../../src/sim/contract/index';
import { drawnHeightL, paintedHealthBarLift, paintedHealthBarTop } from '../../../src/scenes/level/bodies';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { FORMS_WITH_HEALTH, SPARK_GUARD } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { COLOUR, healthBarLift } from '../../../src/scenes/level/standin-style';
import { layItem } from '../../../src/scenes/level/table';
import { ANY, register, unregister } from '../../../src/world/index';
import { PHASE_1_WINDOWS, aspectOf, copy, madeRun, recorder } from './run';
import type { Part } from './run';

let painted = false;
afterEach(() => {
  if (painted) unregister('enemy', ANY, ANY);
  painted = false;
});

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

  it('lays the health mark over a painted body above its drawn height, and where it was over a stand-in (R12)', () => {
    for (const name of PHASE_1_WINDOWS) {
      const dev = demoScene(aspectOf(name));
      const model = new SceneModel();
      model.tick(dev.state, dev.events);
      const bodies = copy(model.list(dev.state, 0)).filter((item) => item.kind === 'enemy' && (FORMS_WITH_HEALTH as readonly string[]).includes(item.form));
      expect(new Set(bodies.map((b) => b.form)).size).toBe(FORMS_WITH_HEALTH.length);
      // Over the stand-in: one dark back, its middle where the stand-in's own measure puts it.
      const plain = new Map<number, Part>();
      for (const body of bodies) {
        const rec = recorder();
        expect(layItem(body, rec.sink)).toBe(false);
        const back = backOf(rec.parts);
        expect(back.length).toBe(1);
        expect(back[0]!.y).toBe(body.y - healthBarLift(body.form === 'namedElite', body.size));
        plain.set(body.id, back[0]!);
      }
      register('enemy', ANY, ANY, () => {});
      painted = true;
      for (const body of bodies) {
        const rec = recorder();
        expect(layItem(body, rec.sink)).toBe(true);
        const back = backOf(rec.parts);
        const fill = fillOf(rec.parts);
        expect(back.length).toBe(1);
        expect(fill.length).toBe(1);
        const drawn = classRow(CLASS_OF_FORM[body.form]!).drawn;
        // The item's place is the body's feet; up the screen is the lesser y. The lower side of the mark,
        // dark back and all, lies above the body's drawn height, and not on it.
        const lower = back[0]!.y + back[0]!.sy / 2;
        expect(lower).toBeLessThan(body.y - drawn);
        expect(body.y - back[0]!.y).toBeCloseTo(paintedHealthBarLift(body.size), 12);
        // The same mark as over the stand-in, moved up and nowhere else: its size, its colour, its fill inside it.
        const was = plain.get(body.id)!;
        expect([back[0]!.x, back[0]!.sx, back[0]!.sy, back[0]!.alpha]).toEqual([was.x, was.sx, was.sy, was.alpha]);
        expect(back[0]!.y).toBeLessThan(was.y);
        expect(fill[0]!.y).toBe(back[0]!.y);
        expect(fill[0]!.sy).toBeLessThan(back[0]!.sy);
        // Its top, where a number starts, is the back's upper side.
        expect(body.y - paintedHealthBarTop(body.size)).toBeCloseTo(back[0]!.y - back[0]!.sy / 2, 12);
      }
      // The next window begins with no painter again.
      unregister('enemy', ANY, ANY);
      painted = false;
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
    register('enemy', ANY, ANY, () => {});
    painted = true;
    const over = new SceneModel();
    over.tick(state, [hit()]);
    expect(numberOf(over).size2).toBe(paintedHealthBarTop(body.radius));
    expect(numberOf(over).size2).toBeGreaterThan(numberOf(plain).size2);
    expect(numberOf(over).size2).toBeGreaterThan(drawnHeightL(body.radius));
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
      state.rider.facing = facing;
      alone.tick(state, [{ type: 'enemyHit', tick: state.clock.tick, id: body.id, weapon, amount: 1, crit: false, pos: { ...state.rider.pos }, ...(guarded ? { guarded: true } : {}) }]);
      const spark = copy(alone.list(state, 0)).find((item) => item.kind === 'spark')!;
      expect(spark.look).toBe(guarded ? SPARK_GUARD : '');
      expect(Math.cos(spark.angle)).toBeCloseTo(facing, 12);
      expect(Math.sin(spark.angle)).toBeCloseTo(0, 12);
    }
  });
});
