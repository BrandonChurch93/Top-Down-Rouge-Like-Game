import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import type { Hazard, State } from '../../../src/sim/contract/index';
import { charger } from '../../../src/sim/enemies/charger';
import { eliteNumber } from '../../../src/sim/enemies/elites/index';
import { makeEliteBed, start, stepWhile } from './elites/bed';
import { makeHandBed } from './handbed';

function checkHandoff(state: State, h: Hazard, step: () => void): void {
  const model = new SceneModel();
  const rows = () => model.list(state, .5).filter(it => it.kind === 'hazard' && it.id === h.id);
  const first = structuredClone(h.shape);
  for (let tick = 0; tick < 2; tick++) {
    if (tick) {
      step();
      expect(h.shape).not.toEqual(first);
    }
    expect(h.phase).toBe('live');
    const listed = rows();
    expect(listed.some(it => it.edges)).toBe(true);
    expect(listed.filter(it => !it.line)).toHaveLength(1);
    const { kind, ...hit } = h.shape;
    expect(['box', 'capsule']).toContain(kind);
    for (const it of listed) {
      expect(it.rushLand).toBeUndefined();
      if (!it.line && kind === 'box') expect(it.liveBox).toMatchObject(hit);
      else expect(it.liveBox).toBeUndefined();
      if (!it.line && kind === 'capsule') expect(it.liveCapsule).toMatchObject(hit);
      else expect(it.liveCapsule).toBeUndefined();
    }
  }

  // Reuse the same model slots for a still-visible spent mark, then cleanup.
  h.seen = 'spent';
  const spent = rows();
  expect(spent.some(it => !it.line && it.seen === 'spent')).toBe(true);
  for (const it of spent) {
    expect(it.liveBox).toBeUndefined();
    expect(it.liveCapsule).toBeUndefined();
    expect(it.rushLand).toBeUndefined();
  }
  h.phase = 'spent';
  expect(rows()).toHaveLength(0);
}

it('lists the moving Ram front only on the ground pass', () => {
  const bed = makeHandBed([charger]);
  bed.rider({ x: 2, y: 0 });
  const ram = bed.put('LA1', 'Battering Rammer', 'regular', { x: 0, y: 0 });
  bed.step();
  const h = bed.hazardsOf(ram)[0]!;
  bed.until(() => h.phase === 'live');
  checkHandoff(bed.state, h, () => bed.step());
});

it('lists the moving Acid Stampede hit, not the full forecast', () => {
  const heading = 'Acid Stampede, Bile-Belly Troll';
  const bed = makeEliteBed('Bile-Belly Troll');
  bed.rider((eliteNumber(heading, 'rangeFrom_L') + eliteNumber(heading, 'range_L')) / 2, 0);
  start(bed, heading);
  const h = bed.state.hazards.find(h => h.card === heading)!;
  stepWhile(bed, () => h.phase === 'tell', () => bed.step(), 'live stampede');
  expect(h.shape).not.toEqual(h.mark!.shape);
  checkHandoff(bed.state, h, () => bed.step());
});
