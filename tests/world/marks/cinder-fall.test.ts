import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import type { WorldItem } from '../../../src/contracts/world';
import { enemyCardNumber } from '../../../src/data/enemy-card-measures';
import { SceneModel } from '../../../src/scenes/level/model';
import { clippedAt, solidCapsule } from '../../../src/sim/contract/index';
import { bodyId } from '../../../src/sim/enemies/index';
import { CINDER_CARRIERS, cinderMeasures, PULSE } from '../../../src/sim/enemies/landrule';
import { CINDER_FALL } from '../../../src/world/marks/cinder-card';
import { cinderFall } from '../../../src/world/marks/cinder-fall';
import { paintNumbers, REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { hazard, warning, widths } from '../../../src/world/marks/paint';
import { makeBed } from '../../sim/enemies/driver';
import { inPart, recorder } from './raster';

it('keeps the low painted Hellhound splash when the wall clips only the upper ring', ({ onTestFinished }) => {
  const pack = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8')) as PackJson;
  hold(pack);
  onTestFinished(() => drop(pack));
  const bed = makeBed(1, undefined, 'LA6.1');
  const { state, ctx } = bed;
  const x = state.rider.pos.x + 2.5, y = state.rider.pos.y;
  const dog = bed.put(bodyId(bed.data, 'LA6', 'Hellhound'), 'regular', { x, y });
  state.field.solids = [{ id: 1, class: 'wall', shape: solidCapsule(x, y - .36, 3, .1, 0) }];
  const model = new SceneModel();
  model.tick(state, []);
  ctx.modules.enemies.kill(state, ctx, dog.id, null);
  const pulse = state.hazards.find(h => h.own.hand === PULSE)!;
  expect(pulse.phase).toBe('tell');
  expect(clippedAt(state, pulse, x, y - .5)).toBe(true);
  model.tick(state, ctx.takeEvents());
  bed.step(pulse.liveAt - state.clock.tick);
  do {
    model.tick(state, []);
    const edge = model.list(state, 0).find(v => v.kind === 'hazard' && v.id === pulse.id && v.edges)!;
    expect(edge.paintCut).toBeDefined();
    const { sink } = recorder(.026, state.clock.tick);
    const coals: string[] = [];
    sink.picture = key => coals.push(key);
    sink.riderBox = sink.coverBox = sink.laidBox = () => null;
    hazard(edge, sink);
    expect(coals).toEqual(Array(3).fill('fx-cinder/cinder'));
    bed.step();
  } while (state.clock.tick < pulse.endAt);
  model.tick(state, []);
  expect(model.list(state, 0).some(v => v.id === pulse.id && v.kind === 'hazard')).toBe(false);
});

it('keeps the wall-side pulse visible over a body after a fatal Ram and clears it on the safe tick', () => {
  const bed = makeBed(1, undefined, 'LA6.1');
  const { state, ctx } = bed, { x, y } = state.rider.pos;
  const model = new SceneModel();
  const charger = bed.put(bodyId(bed.data, 'LA6', 'Iron Juggernaut'), 'regular', { x, y: y - 2 });
  const wall = x + charger.radius + .08;
  state.field.solids = [{ id: 1, class: 'wall', shape: solidCapsule(wall, y, 10, .1, Math.PI/2) }];
  charger.slowMult = 0;
  for (let i = 0; i < ctx.ticks(6) && charger.act?.state !== 'tell'; i++) bed.step();
  expect(charger.act?.state).toBe('tell');
  charger.slowMult = 1;
  for (let i = 0; i < ctx.ticks(2) && charger.act?.state !== 'strike'; i++) bed.step();
  bed.step(5);
  expect(charger.act?.state).toBe('strike');
  const feet = { ...charger.pos };
  expect(feet.y).toBeGreaterThan(y - 2);
  model.tick(state, bed.events);
  ctx.modules.enemies.kill(state, ctx, charger.id, null);
  const pulse = state.hazards.find(h => h.own.hand === PULSE)!;
  expect(pulse).toMatchObject({ phase: 'tell', shape: { kind: 'circle', ...feet } });
  expect(clippedAt(state, pulse, wall + .1, feet.y)).toBe(true);
  model.tick(state, ctx.takeEvents());
  bed.step(pulse.liveAt - state.clock.tick);
  model.tick(state, []);
  const cover = { x0: feet.x - 1, x1: feet.x + 1, y0: feet.y - 1, y1: feet.y + 1 };
  while (state.clock.tick < pulse.endAt) {
    const rows = model.list(state, 0);
    expect(rows.some(v => v.kind === 'hazard' && v.card === 'Ram, Telegraphed Charger')).toBe(false);
    const item = rows.find(v => v.kind === 'hazard' && v.id === pulse.id && v.edges)!;
    expect(item?.form).toBe('live');
    const { sink, parts } = recorder(.026, state.clock.tick);
    const covered = { ...sink, riderBox: () => null, laidBox: () => null, coverBox: (i: number) => i === 0 ? cover : null };
    hazard(item, covered);
    expect(parts.some(p => p.colour === 0xff9b39)).toBe(true);
    expect(parts.every(p => p.x < wall)).toBe(true);
    parts.length = 0;
    hazard(item, { ...covered, riderBox: () => cover });
    expect(parts.filter(p => Math.hypot(p.x - feet.x, p.y - feet.y) < item.size)).toHaveLength(0);
    bed.step();
    model.tick(state, []);
  }
  const safe = model.list(state, 0).filter(v => v.card === pulse.card);
  expect(safe).toHaveLength(1);
  expect(safe[0]).toMatchObject({ kind: 'warning', look: 'neutral', endAt: pulse.endAt });
  const { sink, parts } = recorder(.026, state.clock.tick);
  warning(safe[0]!, sink);
  expect(parts.length).toBeGreaterThan(0);
  expect(parts.every(p => p.colour === 0xb26f42 && p.x < wall)).toBe(true);
  expect(state.hazards.some(h => h.id === pulse.id && h.phase === 'live')).toBe(false);
  const fade = ctx.ticks(enemyCardNumber(CINDER_FALL, 'Recovery', 'time_s'));
  expect(safe[0]!.keptUntil).toBe(pulse.endAt + fade);
  bed.step(fade);
  model.tick(state, []);
  expect(model.list(state, 0).some(v => v.card === pulse.card)).toBe(false);
});

it('gathers three embers over a real LA6 death and spends one pulse inside the landing rims', () => {
  const bed = makeBed(1, undefined, 'LA6.1');
  const { state, ctx } = bed;
  const { radius } = cinderMeasures();
  const feet = { x: state.rider.pos.x + 3 * radius, y: state.rider.pos.y };
  const body = bed.put(bodyId(bed.data, 'LA6', CINDER_CARRIERS[0]!), 'regular', feet);
  const model = new SceneModel();
  model.tick(state, []);
  ctx.modules.enemies.kill(state, ctx, body.id, null);
  const h = state.hazards.find(v => v.own.hand === PULSE)!;
  expect(h).toMatchObject({ shape: { kind: 'circle', ...feet, r: radius }, clip: 'walls', phase: 'tell' });
  const row = () => {
    model.tick(state, []);
    return model.list(state, 0).find(v => v.kind === 'hazard' && v.card === h.card && !v.line && !v.edges)!;
  };
  const n = paintNumbers(true);
  const w = widths(n, .026);
  function draw(item: WorldItem, now = state.clock.tick) {
    const { parts, sink } = recorder(.026, now);
    cinderFall(item, { ...sink, highlightAttacks: true });
    for (const p of parts) {
      const d = Math.hypot(p.x - feet.x, p.y - feet.y);
      const bound = p.shape === 'tri' ? Math.hypot(p.sx, p.sy) / 2 : Math.max(p.sx, p.sy);
      expect(d + bound).toBeLessThan(Math.min(radius, radius + n.outsetL - w.dark - w.pale));
    }
    return parts;
  }
  const tell = { ...row() };
  const coals = (t: number) => draw({ ...tell, t }).filter(p => p.shape === 'disc' && p.colour === n.palette.bright);
  const first = coals(0), last = coals(.99);
  expect(first).toHaveLength(3);
  const cinderTop = feet.y + radius / 2;
  const cropped = draw({ ...tell, cinderTop, t: 0 }).filter(p => p.colour === n.palette.bright);
  expect(cropped).toHaveLength(3);
  expect(cropped.every(p => p.y - p.sy >= cinderTop)).toBe(true);
  expect(last).toHaveLength(3);
  expect(last[1]!.y).toBeGreaterThan(first[1]!.y);
  expect(last[2]!.x - last[0]!.x).toBeLessThan(first[2]!.x - first[0]!.x);
  const calm = { ...tell, flags: REDUCE_MOTION_BIT };
  expect(draw({ ...calm, t: .1 })).toEqual(draw({ ...calm, t: .4 }));
  expect(draw({ ...tell, card: 'A5' })).toEqual([]);
  expect(draw({ ...tell, line: true })).toEqual([]);
  // A weapon burst can completely cover the floor pass. The pass above it
  // must still show the moving head and coals, but never through the rider.
  const above = (t: number, covered = false) => {
    const { parts, sink } = recorder(.026, state.clock.tick);
    hazard({ ...tell, t, edges: true, line: true }, {
      ...sink, highlightAttacks: true, coverBox: () => null, laidBox: () => null,
      riderBox: () => covered ? { x0: feet.x - 1, x1: feet.x + 1, y0: feet.y - 1, y1: feet.y + 1 } : null,
    });
    return parts;
  };
  const early = above(.25), late = above(.75);
  for (const coal of coals(.25)) {
    expect(early.some(p => p.colour === n.palette.bright && inPart(p, coal.x, coal.y))).toBe(true);
  }
  const head = (parts: typeof early) => parts.find(p => p.colour === n.palette.bright && p.shape === 'box')!;
  const distance = (p: typeof early[number]) => Math.hypot(p.x - feet.x, p.y - feet.y);
  expect(distance(head(late))).toBeGreaterThan(distance(head(early)));
  expect(above(.25, true).filter(p => distance(p) < radius)).toEqual([]);
  bed.step(h.liveAt - state.clock.tick);
  const hit = { ...row() };
  expect(hit.form).toBe('live');
  const impact = draw(hit);
  const splash = draw({ ...hit, cinderTop })[0]!;
  expect(splash.y - splash.sy).toBeGreaterThanOrEqual(cinderTop);
  expect(impact[0]).toMatchObject({ shape: 'disc', ...feet, alpha: 1 });
  expect(draw(hit, h.endAt - 1)[0]!.alpha).toBeLessThan(1);
  const quiet = { ...hit, flags: REDUCE_MOTION_BIT };
  expect(draw(quiet)).toEqual(draw(quiet, h.endAt - 1));
  expect(draw({ ...hit, seen: 'spent' })).toEqual([]);
  expect(draw(hit, h.endAt)).toEqual([]);
  expect(draw(tell)).toEqual([]);
});
