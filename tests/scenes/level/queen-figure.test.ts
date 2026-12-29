import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { courtDouble } from '../../../src/scenes/level/queen-figure';
import { layItem, type PictureSink } from '../../../src/scenes/level/table';
import { shapeTouchesRider } from '../../../src/sim/rider/geometry';
import { SHADOW_FRAME } from '../../../src/world/bodies/regular';
import { hold } from '../../../src/world/sheets/pack';
import { at, enter, hazards, hit, lordFixture, rideTo, ticks, toGate, toPhase, untilStep } from '../../sim/boss/lords/helpers';
import { enemies } from '../../../src/sim/enemies/index';
import { inRange, toTell } from '../../sim/boss/lords/lord-suite';
import { FLAG } from '../../../src/world/sheets/words';

it('delays the final Mirror Court bow and leans both doubles opposite their first-phase bow', () => {
  hold(JSON.parse(readFileSync('public/assets/la7/pack.json', 'utf8')));
  const f = lordFixture({ land: 7 }), scene = new SceneModel();
  const queen = enter(f);
  for (const phase of [1, 3]) {
    if (phase === 3) toPhase(f, 3);
    toTell(f, 'G2', () => inRange(f));
    untilStep(f, 'strike', 'G2');
    const { since, until } = queen.act!;
    scene.tick(f.state, []);
    const copies = scene.list(f.state, 1).filter(o => o.pale !== undefined && o.look === queen.body);
    expect(copies).toHaveLength(2);
    for (const row of copies) {
      const lean = (now: number, flags = 0) => {
        const shifts: number[] = [];
        const sink: PictureSink = { now, add() {}, picture() {},
          part(_key, x, _y, w) { shifts.push((x - row.x) / w); } };
        layItem({ ...row, flags }, sink, undefined, false, f.state);
        expect(shifts).toHaveLength(3);
        return shifts[0]!;
      };
      const middle = lean(since + .6 * (until - since));
      if (phase === 1) expect(middle).toBeGreaterThan(0);
      else expect(middle).toBeCloseTo(0);
      expect(lean(until - .01)).toBeCloseTo(phase === 1 ? .12 : -.12);
      expect(lean(until - .01, FLAG.reduceMotion)).toBeCloseTo(0);
    }
  }
});

it('keeps the two Mirror Court reflections after a true hit, then folds them away in recovery', () => {
  for (const pack of ['common', 'la7']) hold(JSON.parse(readFileSync('public/assets/' + pack + '/pack.json', 'utf8')));
  const f = lordFixture({ land: 7 }), scene = new SceneModel();
  const queen = enter(f);
  toTell(f, 'G2', () => inRange(f));
  untilStep(f, 'strike', 'G2');
  expect(hit(f, 1).dealt).toBeGreaterThan(0);
  const read = () => {
    scene.tick(f.state, []);
    const cuts: { height: number; opacity: number; waist: number }[] = [];
    const sink: PictureSink = {
      now: f.state.clock.tick, add() { throw new Error('copy effect'); }, picture() { throw new Error('whole copy'); },
      part(_key, _x, y, _w, h, _rot, _tint, alpha) {
        cuts.push({ height: h, opacity: alpha, waist: y - .44 * h });
      },
    };
    for (const row of scene.list(f.state, 1)) {
      if (row.look === queen.body && row.pale !== undefined) layItem(row, sink, undefined, false, f.state);
    }
    return cuts;
  };
  expect(read()).toHaveLength(6);
  untilStep(f, 'recovery', 'G2');
  const start = read();
  expect(start).toHaveLength(6);
  const end = queen.act!.until;
  ticks(f, end - f.state.clock.tick - 1);
  const last = read();
  expect(last).toHaveLength(start.length);
  last.forEach((cut, i) => {
    expect(cut.height).toBeLessThan(start[i]!.height / 3);
    expect(cut.opacity).toBeLessThan(start[i]!.opacity / 10);
    // The standing cut still breathes; the fold must not sink to the floor.
    expect(Math.abs(cut.waist - start[i]!.waist)).toBeLessThan(.05);
  });
  ticks(f, 1);
  expect(read()).toHaveLength(0);
});

it('keeps Mirror Court unarmed and offers an empty hand only beside the Kindly Lie disk', () => {
  for (const pack of ['common', 'la7']) hold(JSON.parse(readFileSync('public/assets/' + pack + '/pack.json', 'utf8')));
  const f = lordFixture({ land: 7 }), scene = new SceneModel();
  const queen = enter(f);
  const draw = (count: number) => {
    scene.tick(f.state, []);
    const rows = scene.list(f.state, 1);
    const copies = rows.filter(o => o.pale !== undefined && o.look === queen.body);
    expect(copies).toHaveLength(count);
    const whole: string[] = [];
    let reach = 0;
    const sink: PictureSink = {
      now: f.state.clock.tick, add() {}, picture(key) { whole.push(key); },
      part(_key, x, y, w, h, _rot, _tint, _alpha, _ax, _ay, _add, left, top, right, bottom) {
        const u = [(left - x) / w + .5, (right - x) / w + .5];
        expect(Math.min(...u)).toBeGreaterThan(.4);
        expect(bottom).toBeLessThan(y - .4 * h);
        if (Math.max(...u) > .85) {
          // The mirror is above the fingers in the standing portrait.
          expect(top).toBeGreaterThan(y - .65 * h);
          reach = Math.abs(right - left);
        }
      },
    };
    for (const copy of copies) layItem(copy, sink, undefined, false, f.state);
    expect(whole).toEqual([]);
    layItem(rows.find(o => o.kind === 'enemy' && o.id === queen.id)!, sink, undefined, false, f.state);
    expect(whole).toContain(SHADOW_FRAME);
    return reach;
  };
  toTell(f, 'G2', () => inRange(f));
  expect(draw(2)).toBe(0);
  toPhase(f, 2);
  toTell(f, 'G5', () => inRange(f));
  const disk = hazards(f).find(h => h.card === 'G5')!;
  const start = draw(1);
  rideTo(f, f.state.boss!.figures![0]!);
  ticks(f, disk.liveAt - f.state.clock.tick - 1);
  expect(draw(1)).toBeGreaterThan(start);
  ticks(f, f.ctx.ticks(.28) + 1);
  expect(disk.phase).toBe('live');
  expect(shapeTouchesRider(disk.shape, f.state.rider.pos, f.state.rider.pos, f.data.number('rider_hurt_radius_L'))).toBe(false);
  ticks(f, f.ctx.ticks(.93) - f.ctx.ticks(.28));
  scene.tick(f.state, []);
  expect(scene.list(f.state, 1).some(o => o.kind === 'hazard' && o.card === 'G5')).toBe(false);
});

it('drops the empty Thorn Through Glass torso on the hit, then clears the Hunt on the gate tick', () => {
  for (const pack of ['common', 'la7']) hold(JSON.parse(readFileSync('public/assets/' + pack + '/pack.json', 'utf8')));
  const f = lordFixture({ land: 7 });
  const queen = enter(f);
  f.ctx.modules.enemies = enemies;
  toPhase(f, 2);
  const fight = f.state.boss!;
  toTell(f, 'G6', () => rideTo(f, fight.ring!));
  const scene = new SceneModel();
  const draw = () => {
    scene.tick(f.state, []);
    return scene.list(f.state, 1);
  };
  const pose = () => {
    const copy = draw().find(q => q.pale !== undefined && q.look === queen.body)!;
    let height = 0, wrist = -Infinity;
    layItem(copy, { now: f.state.clock.tick, add() { throw new Error('false impact'); },
      picture() { throw new Error('whole reflection'); },
      part(_key, _x, y, _w, h, _rot, _tint, _alpha, _ax, _ay, _add, _left, top, _right, bottom) {
        expect(bottom).toBeLessThan(y - .4 * h);
        height = h;
        if (bottom - top < .055 * h) wrist = Math.max(wrist, bottom);
      } }, undefined, false, f.state);
    return { height, wrist };
  };
  const start = pose();
  ticks(f, queen.act!.until - f.state.clock.tick - 1);
  const lowered = pose();
  expect(lowered.wrist).toBeGreaterThan(start.wrist + .05 * start.height);
  untilStep(f, 'strike', 'G6');
  ticks(f, Math.floor((queen.act!.until - f.state.clock.tick) / 2));
  expect(pose().height).toBeLessThan(.8 * lowered.height);
  const hounds = f.state.enemies.filter(e => e.form === 'helper' && !e.gone);
  expect(hounds).toHaveLength(2);
  const line = hazards(f)[0]!;
  expect(hit(f, 1).dealt).toBeGreaterThan(0);
  expect(fight.figures).toBeUndefined();
  expect(draw().some(q => q.pale !== undefined && q.look === queen.body)).toBe(false);
  expect(line.phase).toBe('live');
  expect(hazards(f)).toHaveLength(1);
  expect(queen.targetable).toBe(true);
  toGate(f);
  expect(queen.targetable).toBe(false);
  expect(hounds.every(e => e.gone)).toBe(true);
  expect(draw().some(q => q.pale !== undefined || q.card === 'G6')).toBe(false);
});

it('Silver Footfall paints two pale silhouettes with a hollow over the real landing', () => {
  for (const pack of ['common', 'la7']) hold(JSON.parse(readFileSync('public/assets/' + pack + '/pack.json', 'utf8')));
  const f = lordFixture({ land: 7 }), scene = new SceneModel();
  const queen = enter(f);
  toPhase(f, 3);
  untilStep(f, 'tell', 'G7');
  scene.tick(f.state, []);
  const rows = scene.list(f.state, 1).filter(q => q.look === queen.body && q.pale !== undefined);
  expect(rows).toHaveLength(2);
  for (const row of rows) {
    const layers: number[] = [];
    const sink: PictureSink = {
      now: f.state.clock.tick, add() { throw Error('copy mark'); }, picture() { throw Error('whole copy'); },
      part(key, _x, y, _w, h, _rot, _tint, alpha, _ax, ay, add, _left, top, _right, bottom, _foot, _bend, flat) {
        expect(key).toBe('field-la7/' + queen.body);
        expect(flat).toBe(true);
        expect(add).toBe(false);
        for (const v of [.1, .4, .76]) {
          const at = y + (v - (ay ?? 1)) * h;
          if (top <= at && at < bottom) layers.push(alpha);
        }
      },
    };
    layItem(row, sink, undefined, false, f.state);
    expect(layers).toEqual([row.pale, row.pale! * .24, row.pale! * .85]);
  }
});

it('Last Court leaves both false feet clear through the real Queen’s opening', () => {
  for (const pack of ['common', 'la7']) hold(JSON.parse(readFileSync('public/assets/' + pack + '/pack.json', 'utf8')));
  const f = lordFixture({ land: 7 });
  const queen = enter(f);
  toPhase(f, 3);
  const fight = f.state.boss!;
  toTell(f, 'G8', () => rideTo(f, at(fight.ring!, 0, 3.6)));
  const scene = new SceneModel();
  const check = () => {
    scene.tick(f.state, []);
    const rows = scene.list(f.state, 1).filter(q => q.kind === 'enemy' && q.look === queen.body);
    const doubles = rows.filter(q => q.pale !== undefined);
    expect(doubles).toHaveLength(2);
    const frames: string[] = [];
    const sink: PictureSink = {
      now: f.state.clock.tick, add() {}, picture(key) { frames.push(key); },
      part(key, x, y, w, h, _rot, _tint, alpha, _ax, _ay, _add, left, _top, right, bottom) {
        expect(key).toBe('field-la7/' + queen.body);
        expect(alpha).toBeLessThan(1);
        expect(bottom).toBeLessThan(y - h * .4);
        expect(left).toBeLessThan(right);
        const u = [(left - x) / w + .5, (right - x) / w + .5];
        expect(Math.min(...u)).toBeGreaterThan(.4);
        expect(Math.max(...u)).toBeLessThan(.86);
        frames.push('torso');
      },
    };
    for (const q of doubles) {
      for (const h of hazards(f)) {
        expect(shapeTouchesRider(h.shape, q, q, f.data.number('rider_hurt_radius_L'))).toBe(false);
      }
      expect(layItem(q, sink, undefined, false, f.state)).toBe(true);
    }
    expect(new Set(frames)).toEqual(new Set(['torso']));
    const real = rows.find(q => q.id === queen.id)!;
    expect(courtDouble(real, sink, f.state)).toBeUndefined();
    layItem(real, sink, undefined, false, f.state);
    expect(frames).toContain(SHADOW_FRAME);
    return frames;
  };
  expect(hazards(f)).toHaveLength(2);
  check();
  untilStep(f, 'recovery', 'G8');
  expect(fight.open).toBe(true);
  expect(check()).toContain('field-la7/' + queen.body + '_phase3_open');
  expect(hit(f, 1).dealt).toBeGreaterThan(0);
});
