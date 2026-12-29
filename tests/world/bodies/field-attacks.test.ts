import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { WorldSink } from '../../../src/contracts/world';
import { bendWeight } from '../../../src/scenes/level/bend';
import { SceneModel } from '../../../src/scenes/level/model';
import { layItem } from '../../../src/scenes/level/table';
import { bodyId } from '../../../src/sim/enemies/index';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { FLAG } from '../../../src/world/sheets/words';
import { makeBed } from '../../sim/enemies/driver';
import { recorder } from '../marks/raster';

function encounter(land: 'LA2' | 'LA3', name: string, distance = 3.5, form: 'regular' | 'elite' = 'regular') {
  const pack = JSON.parse(readFileSync('public/assets/' + land.toLowerCase() + '/pack.json', 'utf8')) as PackJson;
  const bed = makeBed(undefined, undefined, land === 'LA2' ? 'LA2.4' : 'LA3.6');
  const { state } = bed;
  const { x, y } = state.rider.pos;
  const e = bed.put(bodyId(bed.data, land, name), form, { x: x + distance, y });
  for (let i = 0; i < 400 && e.act?.state !== 'tell'; i++) bed.step();
  expect(e.act?.state).toBe('tell');
  const model = new SceneModel();
  function draw(flags = 0) {
    hold(pack);
    try {
      model.tick(state, []);
      const row = model.list(state, 0).find(i => i.kind === 'enemy' && i.id === e.id)!;
      const { sink, parts } = recorder(0, state.clock.tick);
      const bodies: Parameters<WorldSink['picture']>[] = [];
      const hits: Parameters<NonNullable<WorldSink['shapeOf']>>[] = [];
      sink.picture = (...args) => { bodies.push(args); };
      sink.shapeOf = (...args) => { hits.push(args); };
      expect(layItem({ ...row, flags: row.flags | flags }, sink)).toBe(true);
      return { parts, body: bodies.find(b => b[0].includes('/' + e.body))!, hits, pictures: bodies };
    } finally { drop(pack); }
  }
  return { bed, e, draw };
}

it('keeps the painted Thorn Archer arrow on the original bearing until release', () => {
  const { bed, e, draw } = encounter('LA2', 'Thorn Archer');
  const angle = Math.atan2(e.act!.dir.y, e.act!.dir.x);
  bed.state.rider.pos.y += 2;
  bed.step(e.act!.until - bed.state.clock.tick - 1);
  const { body, parts } = draw();
  // The painted tell has its own fixed arrow. The empty bow carries the moving nock.
  expect(body[0]).toMatch(/thorn_archer_strike$/);
  expect(body[3]).toBeLessThan(0);
  expect(parts.find(p => p.shape === 'tri')!.rot).toBeCloseTo(angle);
  bed.step();
  expect(draw().parts).toEqual([]);
});

it('keeps the Venom Toad hit flash on its swollen throat and drops it on interruption', () => {
  const { draw } = encounter('LA3', 'Venom Toad');
  const { body, parts, hits } = draw(FLAG.flash);
  expect(body[0]).toMatch(/venom_toad_tell$/);
  expect(body[12]).toBeDefined();
  expect(hits.at(-1)![11]).toBe(body[12]);
  expect(parts.length).toBeGreaterThan(0);
  const held = draw(FLAG.stunned);
  expect(held.parts).toEqual([]);
  expect(held.body[12]).toBeUndefined();
});

it('holds the Night Owlkin wings in and talons up until the Dive disk first hits', () => {
  const { bed, e, draw } = encounter('LA2', 'Night Owlkin', -2.2);
  const ring = bed.state.hazards.find(h => h.ownerId === e.id && h.mark?.kind === 'dive')!;
  bed.step(e.act!.until - bed.state.clock.tick);
  const pose = () => {
    const { body, pictures } = draw();
    expect(body[0]).toMatch(/night_owlkin_strike$/);
    const points = body[12]?.pins?.points;
    expect(points).toBeDefined();
    const feet = points!.filter(p => p.v === 1 && p.u > .5 && p.u < .8);
    const tips = points!.filter(p => p.v < .6);
    return {
      span: Math.max(...tips.map(p => p.u + p.du)) - Math.min(...tips.map(p => p.u + p.du)),
      toes: feet.map(p => p.u + p.du),
      lift: Math.min(...feet.map(p => p.dv)),
      dust: pictures.some(p => p[0] === 'fx-steel/dust-1'),
    };
  };
  const start = pose();
  bed.step(ring.liveAt - bed.state.clock.tick - 1);
  const down = pose();
  expect(ring.phase).toBe('tell');
  expect(down.lift).toBeLessThan(0);
  expect(down.dust).toBe(false);
  bed.step();
  const hit = pose();
  expect(ring.phase).toBe('live');
  expect(hit.dust).toBe(true);
  expect(hit.lift).toBe(0);
  expect(hit.span).toBeGreaterThan(Math.max(start.span, down.span));
  expect(hit.toes.at(-1)! - hit.toes[0]!).toBeGreaterThan(down.toes.at(-1)! - down.toes[0]!);
  expect(draw(FLAG.reduceMotion).body[12]?.pins).toBeUndefined();
  bed.step(e.act!.until - bed.state.clock.tick - 1);
  const tuck = pose();
  expect(tuck.span).toBeLessThan(hit.span);
  expect(tuck.lift).toBe(0);
});

it('lands the elite Owlkin on its live tick with the rim and flash following the same wings', () => {
  const { bed, e, draw } = encounter('LA2', 'Night Owlkin', -2.2, 'elite');
  const ring = bed.state.hazards.find(h => h.ownerId === e.id && h.mark?.kind === 'dive')!;
  bed.step(ring.liveAt - bed.state.clock.tick - 1);
  const airborne = draw().body[12]!;
  expect(ring.phase).toBe('tell');
  expect(airborne.dy * bendWeight(airborne, 0)).toBeLessThan(0);
  bed.step();
  const { body, hits } = draw(FLAG.flash);
  expect(ring.phase).toBe('live');
  expect(body[0]).toMatch(/night_owlkin_strike$/);
  expect(body[12]!.dy).toBeGreaterThan(0);
  expect(bendWeight(body[12]!, 0)).toBe(0);
  expect(hits.length).toBeGreaterThan(8);
  for (const mask of hits) expect(mask[11]).toBe(body[12]);
  expect(draw(FLAG.stunned).body[12]).toBeUndefined();
});
