// A BOSS WHEN HIT: HOW OFTEN HE STANDS WHITE, MEASURED IN THE REAL LEVEL (the lead's row of Dec 6, 2026, 2:14 PM MT:
// "A BOSS WHEN HIT IS A FLAT WHITE CUTOUT in 3 of 4 sampled frames of a thick fight: measure the share of frames a
// boss stands white through one fight with Flashing on, say what the plan gives for the flash (its length, and whether
// a new hit starts it again), and offer a cap so that his picture is read between hits."). A SHEET AND NOTHING BUILT.
// The measure is a browser's (src/world/bodies/dev/boss-flash.mjs, assets-src/body-common/boss-flash-proof.py), kept in
// assets-src/body-common/proof/boss-flash.json. This file holds its figures against the plan's own numbers, read by
// name, and that the look it measured (src/world/bodies/plan.ts) has not changed since. The flag of a hit and its rest
// are the scene's (src/scenes/level/model.ts): what they are is read here from the measure, not from the scene.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { proseNumber, settingNumber } from '../../../src/data/index';
import { ticksOf } from '../../../src/sim/contract/ticks';

type Way = {
  lever: { way: string; restSteps: number }; fightSteps: number; fightStepsWhite: number; fightShare: number; fullestSecond: number;
  secondLetThrough: number; secondFramesWhite: number; whiteShareMost: number; spreadInShapeLeast: number; spreadInShapeMost: number;
};
const M = JSON.parse(readFileSync(resolve('assets-src/body-common/proof/boss-flash.json'), 'utf8')) as {
  tree: string; sources: Record<string, string>; ride: string; window: string; stepHz: number;
  boss: { id: number; body: string; hits: number; first: number; last: number; thickFrom: number; thickHits: number };
  flag: { steps: number; flagged: number; plain: number; notListed: number; flashes: number; flashStepsLeast: number; flashStepsMost: number; startToStartLeast: number; share: number; fullestSecond: number };
  plan: Record<string, number>; theSecond: Record<'built' | 'capped' | 'rest', string>; ways: Record<'built' | 'capped' | 'rest', Way>; sheet: string;
};
const HZ = settingNumber('sim_step_hz');
const count = (s: string): number => [...s].filter((c) => c === '1').length;

describe('A BOSS WHEN HIT, THE WHITE MEASURED IN THE REAL LEVEL (assets-src/body-common/proof/boss-flash.json)', () => {
  it('the measure is of this look: the bodies\' plan has not changed since (else: boss-flash.mjs and boss-flash-proof.py again), on a tree with no uncommitted file', () => {
    expect(Object.keys(M.sources)).toEqual(['src/world/bodies/plan.ts']);
    for (const [path, sum] of Object.entries(M.sources)) {
      expect(`${path} ${createHash('sha256').update(readFileSync(resolve(path))).digest('hex')}`).toBe(`${path} ${sum}`);
    }
    expect(M.tree).toMatch(/^[0-9a-f]{40}, no uncommitted file of src\/ or assets-src\/$/);
    expect(M.stepHz).toBe(HZ);
    expect(existsSync(resolve(M.ride))).toBe(true);
    expect(existsSync(resolve('assets-src/body-common/proof', M.sheet))).toBe(true);
  });

  it('the fight is a thick one: a boss hit several times a second from its first hit to its last, every step of it listed by the scene', () => {
    expect(M.boss.last - M.boss.first + 1).toBe(M.flag.steps);
    expect(M.flag.flagged + M.flag.plain).toBe(M.flag.steps);
    expect(M.flag.notListed).toBe(0);
    // more hits than the plan's most flashes of a second would show: the fight tries the rest
    expect(M.boss.hits / (M.flag.steps / HZ)).toBeGreaterThan(M.flag.flashes / (M.flag.steps / HZ));
    expect(M.boss.thickHits).toBeGreaterThan(M.flag.fullestSecond / M.flag.flashStepsMost);
  });

  it('AS BUILT the flash is the plan\'s HitFlash long and no hit holds it: every flash is that many steps, and the white stands on a small share of the fight, not on three frames of four', () => {
    const flash = ticksOf(proseNumber('HitFlash_s'));
    expect(M.plan['HitFlash_s']).toBe(proseNumber('HitFlash_s'));
    expect(M.flag.flashStepsLeast).toBe(flash);
    expect(M.flag.flashStepsMost).toBe(flash);
    expect(M.flag.flagged).toBe(M.flag.flashes * flash);
    // a flash begins no sooner after the last than the flash itself is long, so the body is read between two
    expect(M.flag.startToStartLeast).toBeGreaterThan(flash);
    // the white of any one second: no more than the flashes that fit it by the measured rest, each the plan's length
    expect(M.flag.fullestSecond).toBeLessThanOrEqual(Math.ceil(HZ / M.flag.startToStartLeast) * flash);
    expect(M.flag.share).toBeLessThan(flash / M.flag.startToStartLeast + 1e-9);
    const half = 0.5;
    expect(M.flag.share).toBeLessThan(half);
    // the pixels say what the flag says: white in the flagged frames of the thickest second and in no other
    expect(M.ways.built.secondFramesWhite).toBe(count(M.theSecond.built));
    expect(M.ways.built.fightStepsWhite).toBe(M.flag.flagged);
    expect(M.ways.built.fightSteps).toBe(M.flag.steps);
    // and in them the boss is a flat cutout: nothing of his picture is left inside his shape
    expect(M.ways.built.spreadInShapeMost).toBeLessThan(M.ways.capped.spreadInShapeLeast);
  });

  it('OFFER A, the capped pulse on a boss: the same flag, no frame white, his picture left inside his shape in every flagged frame', () => {
    expect(M.theSecond.capped).toBe(M.theSecond.built);
    expect(M.ways.capped.secondFramesWhite).toBe(0);
    expect(M.ways.capped.fightStepsWhite).toBe(M.flag.flagged);
    expect(M.ways.capped.spreadInShapeLeast).toBeGreaterThan(0);
  });

  it('OFFER B, the longer rest on a boss: one flash a second by the plan\'s count for Flashing reduced, each still the plan\'s length', () => {
    const rest = Math.ceil(HZ / proseNumber('flash_vignette_pulse_max_per_s')), flash = ticksOf(proseNumber('HitFlash_s'));
    expect(M.plan['flash_vignette_pulse_max_per_s']).toBe(proseNumber('flash_vignette_pulse_max_per_s'));
    expect(M.ways.rest.lever.restSteps).toBe(rest);
    expect(M.ways.rest.fullestSecond).toBeLessThanOrEqual(Math.ceil(HZ / rest) * flash);
    expect(M.ways.rest.fightStepsWhite).toBeLessThan(M.ways.built.fightStepsWhite);
    expect(M.ways.rest.fightStepsWhite % flash).toBe(0);
    expect(M.ways.rest.fightStepsWhite / flash).toBeLessThanOrEqual(Math.ceil(M.flag.steps / rest));
    // of the flashes of the thickest second it shows no more than the game does
    expect(count(M.theSecond.rest)).toBeLessThanOrEqual(count(M.theSecond.built));
    expect(M.ways.rest.secondFramesWhite).toBe(count(M.theSecond.rest));
  });
});
