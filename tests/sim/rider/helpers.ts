// What the rider's tests share: a body, a hit shape, the plan's kept tables. No number of the game is here.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { addEnemy, addHazard } from '../../../src/sim/contract/index';
import type { DamageClass, Enemy, Fixture, Hazard, HazardShape } from '../../../src/sim/contract/index';

export const ROOT = join(import.meta.dirname, '..', '..', '..');
export interface PlanTable { header: string[]; id: string; rows: string[][] }
export function planTables(file: string): PlanTable[] {
  return (JSON.parse(readFileSync(join(ROOT, 'src', 'data', 'plan-tables', `${file}.json`), 'utf8')) as { tables: PlanTable[] }).tables;
}
/** The row of the exact rules' worked cases (J1, J2 ...) whose first cell starts with the id. */
export function exactCase(id: string): string[] {
  for (const t of planTables('GAME-PLAN-exact-rules')) {
    const row = t.rows.find((r) => r[0]!.startsWith(`${id}.`));
    if (row) return row;
  }
  throw new Error(`The exact rules hold no case ${id}`);
}

/** A body of the enemies module at a place. Its sizes are the test's (no body of the plan is meant). */
export function body(f: Fixture, x: number, y: number, over: Partial<Enemy> = {}): Enemy {
  return addEnemy(f.state, {
    body: 'test-body', role: 'Swarmer', hpClass: 'Fodder', form: 'regular', owner: 'enemies',
    pos: { x, y }, prev: { x, y }, vel: { x: 0, y: 0 }, radius: 0, hurtRadius: 0, hp: 1, maxHp: 1,
    spawnTick: 0, onScreenTick: 0, targetable: true, contact: true, contactClass: 'Hit', slowMult: 1, stunUntil: 0,
    carriesGold: false, gone: false, status: {}, ai: {}, ...over,
  });
}

/** A live hit shape of the enemies module: any shape a hazard may have, one with a hole too (Hazard.shape is a HazardShape). */
export function hazard(f: Fixture, shape: HazardShape, cls: DamageClass = 'Hit', over: Partial<Hazard> = {}): Hazard {
  return addHazard(f.state, {
    ownerId: -1, owner: 'enemies', attack: 'test-attack', class: cls, phase: 'live', shape,
    liveAt: 0, endAt: Number.MAX_SAFE_INTEGER, once: true, own: {}, ...over,
  });
}
