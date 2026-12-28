import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { buildModules, createSim } from '../../../src/sim/index';
import { addHazard, ticksOf, type Enemy, type Vec } from '../../../src/sim/contract/index';
import { taughtBodies } from '../../../src/sim/director/index';
import { SceneModel } from '../../../src/scenes/level/model';
import { weaponLines } from '../../../src/world/effects/index';
import { BED_SEEDS, data, level, start } from '../../sim/integration/bed';

it('spreads Pestilence from the moving victim’s lethal Mire contact to a foe entering at the jump limit', () => {
  const mire = 'plague_mire', curse = 'blight_curse';
  const frames = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8')).frames;
  const lines = weaponLines(name => frames[name]);
  const model = new SceneModel();
  const base = buildModules();
  const body = taughtBodies(data, level)[0]!.id;
  const gap = ticksOf(settingNumber('w_curse_jump_gap_s'));
  let victim: Enemy, entrant: Enemy | undefined;
  let due = -1;
  let death: Vec | undefined;
  const sim = createSim(start, BED_SEEDS[0], 'computer', {
    ...base,
    weapons: { ...base.weapons, init(s, c) {
      base.weapons.init(s, c);
      s.build.weapons = [mire, curse].map(item => ({ item, rank: settingNumber('rank_cap'), form: 'evolved', since: 0, own: {} }));
      base.weapons.rebuild(s, c);
      victim = base.enemies.spawn(s, c, { body, form: 'regular', pos: { x: 4, y: 0 }, hpMult: 1, hp: 34, slot: -1 });
      addHazard(s, { ownerId: -1, owner: 'enemies', attack: 'ground', class: 'Hit', phase: 'live',
        shape: { kind: 'circle', x: 4, y: 0, r: 1 }, liveAt: 0, endAt: ticksOf(1), once: false, raw: 1, own: {} });
    } },
    enemies: { ...base.enemies, move(s, c) {
      base.enemies.move(s, c);
      if (s.clock.tick === due) {
        const pos = { x: victim.pos.x - settingNumber('w_curse_jump_range_L'), y: victim.pos.y };
        entrant = base.enemies.spawn(s, c, { body, form: 'regular', pos, hpMult: 1, hp: 100, slot: -1 });
      }
    } },
  });
  const state = sim.state;
  const expiry = 1 + ticksOf(settingNumber('w_mire_windup_s')) + ticksOf(settingNumber('w_mire_life_s_evolved'));
  const original = new Set<number>();
  for (let i = 0; i < expiry; i++) {
    const { events } = sim.step([]);
    model.tick(state, events);
    const now = state.clock.tick;
    if (now > due && due > 0) continue;
    const lethal = state.departed.find(d => d.enemyId === victim.id && d.tick === now);
    const list = model.list(state, 1);
    const paint = (look: string) => {
      const painter = lines.find(l => l.look === look)!.painter;
      const items = list.filter(it => it.kind === 'shape' && it.look === look && (look === mire || it.stateSince === now));
      for (const item of items) {
        const opacity: number[] = [];
        painter(item, {
          now,
          add(_s, _x, _y, _w, _h, _r, _c, a) { opacity.push(a); },
          picture(name, _x, _y, _w, _h, _r, _c, a) { if (frames[name]) opacity.push(a); },
        });
        expect(Math.max(...opacity)).toBeGreaterThan(0);
        if (look === mire) {
          expect(painter.dimInMark).toBe(true);
          expect(Math.max(...opacity)).toBeLessThanOrEqual(settingNumber('weapon_ground_alpha_max'));
        }
      }
      return items;
    };
    if (lethal) {
      expect(lethal.weapon).toBe(mire);
      death = lethal.pos;
      expect(list.some(it => it.kind === 'hazard')).toBe(true);
      const pools = paint(mire);
      expect(pools).toHaveLength(settingNumber('w_mire_count_evolved'));
      for (const pool of pools) {
        original.add(Number(pool.id));
        expect(Math.hypot(pool.x - death.x, pool.y - death.y)).toBeLessThan(pool.size);
      }
      due = now + 1 + gap;
    }
    if (now === due - gap) {
      expect(events).toContainEqual(expect.objectContaining({ type: 'weaponFired', weapon: curse, beat: 'burst', pos: death }));
    }
    if (now !== due) continue;
    expect(events.filter(e => e.type === 'enemyHit' && e.id === entrant!.id && e.weapon === curse)).toHaveLength(1);
    expect(paint(curse)).toEqual([expect.objectContaining({ x: death!.x, y: death!.y, x2: entrant!.pos.x, y2: entrant!.pos.y })]);
  }
  expect(entrant).toBeDefined();
  expect(state.shapes.some(s => original.has(s.id))).toBe(false);
  expect(model.list(state, 1).some(it => it.kind === 'shape' && original.has(Number(it.id)) && it.endAt === undefined)).toBe(false);
});
