// What the tests of the two boss binders share: the carried layouts, a run on the registry, and a boss's
// record put in its state as the boss module would hold it. No number of the game is typed.
import { readFileSync } from 'node:fs';
import { createCore } from '../../../src/app/core';
import { referenceWindow } from '../../../src/ui/window-rule';
import showcase from '../../../config/showcase.json';
import { addEnemy } from '../../../src/sim/contract/index';
import type { Enemy, State } from '../../../src/sim/contract/index';
import type { LayoutFile } from '../../../src/ui/layouts';
import { fightsOf } from '../../../src/ui/binders/boss_warning';

export const FAMILIES = ['computer', 'ipad', 'upright_phone', 'sideways_phone'] as const;
export const TEXT_SIZES = ['', '_t125', '_t150'] as const;

export const layout = (id: string, moment: string, family: string = FAMILIES[0], size = ''): LayoutFile =>
  JSON.parse(readFileSync(new URL(`../../../src/ui/layouts/${id}/${moment}_${family}${size}.json`, import.meta.url), 'utf8')) as LayoutFile;
const windows = showcase.windows as unknown as Record<string, { width: number; height: number }>;

/** A run on the registry, a few steps in, on the level given (the first ride's by default). */
export function runState(level?: string): State {
  const core = createCore({ window: referenceWindow('wide', windows['wide']!), seed: showcase.seed });
  core.openScreen('title', 'first_ride');
  core.act('menu.title.ride');
  for (const _ of FAMILIES) core.step();
  const state = core.state();
  if (state === null) throw new Error('no run started');
  if (level !== undefined) state.meta.start.level = level as State['meta']['start']['level'];
  return state;
}

/** The record of fight `index` of the run's level, in its warning. */
export function warn(state: State, index: number): void {
  const fight = fightsOf(state)[index]!;
  state.boss = { fight: index, last: fight.last, card: fight.card, enemyId: -1, stage: 'warning', warningUntil: state.clock.tick, ring: null, open: false, openUntil: 0, own: {} };
}

/** The same fight with its body standing, at `part` of `whole` of its health. */
export function stand(state: State, index: number, part: number, whole: number): Enemy {
  warn(state, index);
  const body = addEnemy(state, {
    body: fightsOf(state)[index]!.card, role: '', hpClass: '', form: 'boss', owner: 'boss',
    pos: { ...state.rider.pos }, prev: { ...state.rider.pos }, vel: { x: 0, y: 0 }, radius: 0, hurtRadius: 0,
    hp: part, maxHp: whole, spawnTick: state.clock.tick, onScreenTick: state.clock.tick, targetable: true, contact: false, contactClass: 'Graze',
    slowMult: 1, stunUntil: 0, carriesGold: false, gone: false, status: {}, ai: {},
  });
  state.boss!.stage = 'fight';
  state.boss!.enemyId = body.id;
  return body;
}
