// A BOSS WHEN HIT, MEASURED IN THE REAL LEVEL (the lead's row of Dec 6, 2026, 2:14 PM MT: "A BOSS WHEN HIT IS A FLAT
// WHITE CUTOUT in 3 of 4 sampled frames of a thick fight: measure the share of frames a boss stands white through one
// fight with Flashing on, say what the plan gives for the flash (its length, and whether a new hit starts it again),
// and offer a cap so that his picture is read between hits."; the ruling of 3:36 PM MT: the capped pulse on a body of
// the form boss, built in src/world/bodies/plan.ts and held by boss-hit-cap.test.ts).
// The measure is a browser's (src/world/bodies/dev/boss-flash.mjs, assets-src/body-common/boss-flash-proof.py), kept in
// assets-src/body-common/proof/boss-flash.json: the game's own way (`built`, the cap) and the whole white as it stood
// before the ruling (`white`, the dev page's lever). This file holds its figures against the plan's own numbers, read
// by name, and that the look it measured (plan.ts, index.ts) has not changed since. The flag of a hit and its rest
// are the scene's (src/scenes/level/model.ts): what they are is read here from the measure, not from the scene.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { proseNumber, settingNumber } from '../../../src/data/index';
import { ticksOf } from '../../../src/sim/contract/ticks';

type Way = {
  lever: { way: string }; fightSteps: number; fightStepsFlagged: number; fightShare: number; fullestSecond: number;
  flashing: string; framesAsBuilt: number; flaggedFramesAsBuilt: number;
  secondFlagged: number; secondFramesWhite: number; whiteShareMost: number; spreadInShapeLeast: number; spreadInShapeMost: number;
};
const M = JSON.parse(readFileSync(resolve('assets-src/body-common/proof/boss-flash.json'), 'utf8')) as {
  tree: string; sources: Record<string, string>; ride: string; window: string; stepHz: number;
  boss: { id: number; body: string; hits: number; first: number; last: number; thickFrom: number; thickHits: number };
  flag: { steps: number; flagged: number; plain: number; notListed: number; flashes: number; flashStepsLeast: number; flashStepsMost: number; wholeFlashStepsLeast: number; short: { from: number; steps: number; where: string }[]; startToStartLeast: number; share: number; fullestSecond: number };
  seen: number; whiteNotOfTheFlash: { besideTheFlag: { shareMost: number; steps: number[] } };
  plan: Record<string, number>; theSecond: Record<'built' | 'white' | 'reduced' | 'off', string>; ways: Record<'built' | 'white' | 'reduced' | 'off', Way>; sheet: string;
};
const HZ = settingNumber('sim_step_hz');
const count = (s: string): number => [...s].filter((c) => c === '1').length;

describe('A BOSS WHEN HIT, THE CAPPED PULSE AND THE WHOLE WHITE MEASURED IN THE REAL LEVEL (assets-src/body-common/proof/boss-flash.json)', () => {
  it('the measure is of this look: the bodies\' plan, their lines and the great bodies\' door have not changed since (else: boss-flash.mjs and boss-flash-proof.py again), on a tree with no uncommitted file', () => {
    // the bodies' plan and lines, and the great bodies' door, which names the boss of this fight last (big/index.ts, installBig)
    expect(Object.keys(M.sources)).toEqual(['src/world/bodies/plan.ts', 'src/world/bodies/index.ts', 'src/world/bodies/big/index.ts']);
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

  it('THE FLAG is the plan\'s HitFlash long and no hit holds it: every flash is that many steps, on a small share of the fight, not on three frames of four', () => {
    const flash = ticksOf(proseNumber('HitFlash_s'));
    expect(M.plan['HitFlash_s']).toBe(proseNumber('HitFlash_s'));
    // every WHOLE flash: one the edge of the listed steps cuts (the fight is listed from its first hit to its last, and
    // the last hit's flash runs on past the list) is named with where it stands, and none is cut short inside the fight
    expect(M.flag.wholeFlashStepsLeast).toBe(flash);
    expect(M.flag.flashStepsMost).toBe(flash);
    for (const s of M.flag.short) expect(`step ${s.from}: ${s.where}`).not.toBe(`step ${s.from}: inside the fight`);
    expect(M.flag.short.length).toBeLessThanOrEqual(2);
    expect(M.flag.flagged).toBe(M.flag.flashes * flash - M.flag.short.reduce((n, s) => n + flash - s.steps, 0));
    // a flash begins no sooner after the last than the flash itself is long, so the body is read between two
    expect(M.flag.startToStartLeast).toBeGreaterThan(flash);
    // the flag of any one second: no more than the flashes that fit it by the measured rest, each the plan's length
    expect(M.flag.fullestSecond).toBeLessThanOrEqual(Math.ceil(HZ / M.flag.startToStartLeast) * flash);
    expect(M.flag.share).toBeLessThan(flash / M.flag.startToStartLeast + 1e-9);
    const half = 0.5;
    expect(M.flag.share).toBeLessThan(half);
    // both ways saw the scene's own flag, the whole fight
    for (const way of ['built', 'white'] as const) {
      expect(M.ways[way].lever.way).toBe(way);
      expect(M.ways[way].fightStepsFlagged).toBe(M.flag.flagged);
      expect(M.ways[way].fightSteps).toBe(M.flag.steps);
      expect(M.ways[way].secondFlagged).toBe(count(M.theSecond[way]));
    }
    expect(M.theSecond.built).toBe(M.theSecond.white);
    expect(count(M.theSecond.built)).toBeGreaterThan(0);
  });

  it('AS IT STOOD, the whole white: the pixels say what the flag says, white in the flagged frames of the thickest second and in no other, a flat cutout', () => {
    expect(M.ways.white.secondFramesWhite).toBe(count(M.theSecond.white));
    // WHITE BESIDE THE FLAG (boss-flash-proof.py, Dec 10, 2026): another painter's white with Flashing on, counted to no
    // way, stands only in frames of this second the scene does not flag, and far under the whole white's share
    const beside = M.whiteNotOfTheFlash.besideTheFlag;
    for (const step of beside.steps) expect(`step ${step}: ${M.theSecond.white[step - M.boss.thickFrom]}`).toBe(`step ${step}: 0`);
    expect(beside.steps.length === 0 ? 0 : beside.shareMost).toBeGreaterThanOrEqual(beside.steps.length === 0 ? 0 : M.seen);
    expect(beside.shareMost).toBeLessThan(M.ways.white.whiteShareMost);
    // nothing of his picture is left inside his shape
    expect(M.ways.white.spreadInShapeMost).toBeLessThan(M.ways.built.spreadInShapeLeast);
  });

  it('AS BUILT, the capped pulse on a boss: the same flag, no frame white, his picture left inside his shape in every flagged frame', () => {
    expect(M.ways.built.secondFramesWhite).toBe(0);
    expect(M.ways.built.whiteShareMost).toBeLessThan(M.ways.white.whiteShareMost);
    expect(M.ways.built.spreadInShapeLeast).toBeGreaterThan(0);
    expect(M.ways.built.flashing).toBe('on');
    expect(M.ways.white.flashing).toBe('on');
    expect(M.ways.built.framesAsBuilt).toBe(HZ);
    // the whole white is the built picture in every frame with no flag and in none with one
    expect(M.ways.white.framesAsBuilt).toBe(HZ - count(M.theSecond.white));
    expect(M.ways.white.flaggedFramesAsBuilt).toBe(0);
  });

  it('FLASHING REDUCED AND OFF, the game\'s own way under the word the scene is handed: no frame white under either, and off lays no flash where on does', () => {
    for (const word of ['reduced', 'off'] as const) {
      expect(M.ways[word].lever.way).toBe('built');
      expect(M.ways[word].flashing).toBe(word);
      expect(M.ways[word].fightSteps).toBe(M.flag.steps);
      expect(M.ways[word].secondFramesWhite).toBe(0);
      expect(M.ways[word].secondFlagged).toBe(count(M.theSecond[word]));
    }
    // off: another picture than on in a frame on flags
    expect(M.ways.off.flaggedFramesAsBuilt).toBeLessThan(count(M.theSecond.built));
    // his picture is read inside his shape under both words: in every flagged frame of on it spreads more than the whole
    // white's flat cutout does in any. (Until the head of round T54 this line set off's widest spread over the capped
    // pulse's, 0.2763 to 0.2666: that held by the level's own white inside the shape, which the proof now counts out
    // (boss-flash-proof.py, THE FLASH'S WHITE); a wash toward white does not narrow a spread of linear luminance, so
    // the order of the two is no measure of the picture left. Dec 6, 2026, 6:40 PM MT.)
    for (const word of ['reduced', 'off'] as const) expect(M.ways[word].spreadInShapeLeast).toBeGreaterThan(M.ways.white.spreadInShapeMost);
  });
});
