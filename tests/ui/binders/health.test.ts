// The health as it reads on the HUD and in the pause's stats: health now and most health, both rounded down
// (game-plan/GAME-PLAN-text.md l.44), health now never over the most health, never 0 while the rider lives.
// The fault this stands on: `111 / 110` read on the working copy at 5:00 on the iPad and at 8:00 on the
// upright phone (the lead's mail of Dec 3, 2026, 12:27 AM MT). No number of the game is typed: the most
// health is the run's own, the parts added to it are parts of one whole health.
import '../fit/limit-loop';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import showcase from '../../../config/showcase.json';
import { createCore } from '../../../src/app/core';
import { count, healthVars, named } from '../../../src/ui/bind';
import { bound } from '../../../src/ui/bound';
import { freshRunUi } from '../../../src/ui/flow';
import type { LayoutFile } from '../../../src/ui/layouts';
import { FAMILIES, referenceWindow } from '../../../src/ui/window-rule';
import { words } from '../../../src/ui/words';

const layout = (id: string, moment: string, family: string): LayoutFile =>
  JSON.parse(readFileSync(new URL(`../../../src/ui/layouts/${id}/${moment}_${family}.json`, import.meta.url), 'utf8')) as LayoutFile;
const windows = showcase.windows as unknown as Record<string, { width: number; height: number }>;

/** A run on the registry, one step in. */
function runState() {
  const core = createCore({ window: referenceWindow('wide', windows['wide']!), seed: showcase.seed });
  core.openScreen('title', 'first_ride');
  core.act('menu.title.ride');
  core.step();
  const state = core.state();
  if (state === null) throw new Error('no run started');
  return state;
}

/** Parts of one whole health: under the half, the half, over the half. */
const PARTS = [1 / 4, 1 / 2, 3 / 4];
const reads = (hp: number, maxHp: number): string => words('run.hud.health', { hp: count(hp), max_hp: count(maxHp) });

describe('the health as it reads', () => {
  it('a whole rider reads the same number twice, whatever part of a health the most health ends on', () => {
    const state = runState();
    const whole = Math.floor(state.rider.maxHp);
    for (const part of [0, ...PARTS]) {
      state.rider.maxHp = whole + part;
      state.rider.hp = state.rider.maxHp;
      expect(words('run.hud.health', healthVars(state.rider)), `most health ${state.rider.maxHp}`).toBe(reads(whole, whole));
    }
  });
  it('health now is rounded down, never reads over the most health, and never 0 while the rider lives', () => {
    const state = runState();
    const whole = Math.floor(state.rider.maxHp);
    for (const part of PARTS) {
      // A health under the most health by less than one whole: rounded down.
      state.rider.maxHp = whole;
      state.rider.hp = whole - part;
      expect(healthVars(state.rider)).toEqual({ hp: count(whole - 1), max_hp: count(whole) });
      // A health that the rules would never give, over the most health: it still reads no more than it.
      state.rider.hp = whole + part;
      expect(healthVars(state.rider)).toEqual({ hp: count(whole), max_hp: count(whole) });
      // Under one whole health and alive: the least whole number, not 0.
      state.rider.hp = part;
      expect(healthVars(state.rider).hp).toBe(count(1));
      expect(healthVars(state.rider).hp).not.toBe(count(0));
    }
    state.rider.hp = 0;
    expect(healthVars(state.rider).hp).toBe(count(0));
  });
  it('a sum of the rules\' fractions that stands a hair under its whole reads that whole', () => {
    const state = runState();
    const whole = Math.floor(state.rider.maxHp);
    // The same whole reached by a sum of floats: equal shares of it, added one by one.
    const shares = PARTS.length * PARTS.length;
    let sum = 0;
    for (let i = 0; i < shares; i++) sum += whole / shares;
    state.rider.maxHp = sum;
    state.rider.hp = sum;
    expect(healthVars(state.rider)).toEqual({ hp: count(whole), max_hp: count(whole) });
  });
  it('the HUD of every shape and the pause\'s stats show that reading', () => {
    const state = runState();
    const whole = Math.floor(state.rider.maxHp);
    state.rider.maxHp = whole + PARTS[0]!;
    state.rider.hp = state.rider.maxHp;
    for (const family of FAMILIES) {
      const hud = bound('hud', layout('hud', 'hud_wave', family), state, freshRunUi(), true);
      const el = named(hud.elements, 'health')!;
      expect(words(el.text_key!, el.vars), family).toBe(reads(whole, whole));
      const pause = bound('pause', layout('pause', 'pause_stats', family), state, { ...freshRunUi(), pauseTab: 'stats' }, true);
      expect(JSON.stringify(pause.elements), family).toContain(reads(whole, whole));
    }
  });
});
