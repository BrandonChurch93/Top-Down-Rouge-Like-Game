import { readFileSync } from 'node:fs';
import { expect, it, onTestFinished } from 'vitest';
import { lookFor } from '../../../src/world/index';
import { drop, showSheet, type PackJson } from '../../../src/world/sheets/pack';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { SceneModel } from '../../../src/scenes/level/model';
import { bodyId } from '../../../src/sim/enemies/index';
import { rangedLA2 } from '../../../src/world/bodies/ranged-la2';
import { FLAG } from '../../../src/world/sheets/words';
import { makeBed } from '../../sim/enemies/driver';
import { recorder } from '../marks/raster';

function armed(name: string, distance: number) {
  const bed = makeBed();
  const { state } = bed;
  const { x, y } = state.rider.pos;
  const e = bed.put(bodyId(bed.data, 'LA2', name), 'regular', { x: x+distance, y });
  for (let i = 0; i < 400 && e.act?.state !== 'tell'; i++) bed.step();
  expect(e.act?.state).toBe('tell');
  const model = new SceneModel();
  function row() {
    model.tick(state, []);
    return { ...model.list(state, 0).find(i => i.kind === 'enemy' && i.id === e.id)! };
  }
  return { bed, e, row };
}

function draw(row: WorldItem, now: number, tough = false) {
  const { sink, parts } = recorder(0, now);
  const pictures: Parameters<WorldSink['picture']>[] = [];
  sink.picture = (...args) => { pictures.push(args); };
  const key = (tough ? 'field-la2-tough/' : 'field-la2/') + row.look + '_tell';
  rangedLA2(row, sink, key, 0, 0, row.facing, 1, 0);
  return { parts, pictures };
}

it('draws to the cheek along the original Single Bolt lock without tracking the rider', () => {
  const { bed, row, e } = armed('Thorn Archer', 3.5);
  const first = row();
  const early = draw(first, first.stateSince!);
  bed.state.rider.pos.y += 2;
  bed.step(first.until! - bed.state.clock.tick - 1);
  const last = row();
  expect(bed.state.hazards.some(h => h.ownerId === e.id)).toBe(false);
  const late = draw(last, last.until! - 1, true);
  const tip = late.parts.find(p => p.shape === 'tri')!;
  expect(tip.rot).toBeCloseTo(first.angle);
  expect(tip.x).toBeGreaterThan(early.parts.find(p => p.shape === 'tri')!.x);
  expect(draw(last, last.until!).parts).toEqual([]);
});

it('burns the primary dome down to the last live Lit Fuse tick and clears at blast', () => {
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la2/pack.json', 'utf8'));
  const base = 'field-la2/enemy_la2_spore_puff';
  showSheet(pack, pack.frames[base]!.sheet, true);
  onTestFinished(() => drop(pack));
  const { bed, row } = armed('Spore Puff', 1);
  const first = row();
  function paint(puff: WorldItem) {
    const { sink, parts } = recorder(0, bed.state.clock.tick);
    const caps: number[] = [];
    sink.picture = (key, x, y, w, h, rot, tint, alpha, ax, ay, flip, cut) => {
      if (key === base && cut === .22) caps.push(h);
    };
    lookFor(puff.kind, puff.look, puff.form)!(puff, sink);
    return { cap: caps[0], fuse: parts.find(p => p.shape === 'box' && p.colour === 0xffcd49)?.sx };
  }
  const start = paint(first);
  bed.step(first.until! - bed.state.clock.tick - 1);
  const last = paint(row());
  expect(last.cap).toBeGreaterThan(start.cap!);
  expect(last.fuse).toBeLessThan(start.fuse!);
  bed.step();
  expect(paint(row())).toEqual({ cap: undefined, fuse: undefined });
});

it('swells only the painted Spore Puff cap, shortens its fuse and clears on cancellation', () => {
  const { row } = armed('Spore Puff', 1);
  const puff = row();
  const start = puff.stateSince!, end = puff.until!;
  const a = draw(puff, start, true), b = draw(puff, end-1, true);
  expect(b.pictures[0]![0]).toContain('field-la2-tough/');
  expect(Math.abs(b.pictures[0]![3])).toBeGreaterThan(Math.abs(a.pictures[0]![3]));
  expect(b.pictures[0]![2]).toBe(a.pictures[0]![2]);
  expect(b.pictures[0]![11]).toBeGreaterThan(0);
  expect(b.parts[0]!.sx).toBeLessThan(a.parts[0]!.sx);
  const still = { ...puff, flags: FLAG.reduceMotion };
  expect(draw(still, start)).toEqual(draw(still, end-1));
  expect(draw({ ...puff, deadAt: start }, start)).toEqual({ parts: [], pictures: [] });
  expect(draw(puff, end)).toEqual({ parts: [], pictures: [] });
});
