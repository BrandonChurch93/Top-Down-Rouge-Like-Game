// OWED O2181 (the lead's order of Dec 11, 2026, 2:14 PM MT): the run's experience is summed without drift, in
// whole parts of an XP (src/sim/cards/index.ts, XP_PARTS), so that a level whose need is met exactly comes
// with the gem that meets it, whatever the Experience gain is. Found by the contract's builder: with the
// Experience gain upgrade the sum held a fraction of the machine and such a level came one gem late.
// No number of the game is typed: the gems' worth, the multipliers and the needs are the data's, and what is
// expected is counted here in whole numbers of parts.
import { describe, expect, it, vi } from 'vitest';
import { settingColumns, settingNumber } from '../../../src/data/index';
import type { SettingName } from '../../../src/data/index';
import { SKIP_SOURCE, XP_PARTS } from '../../../src/sim/cards/index';
import { xpNeed } from '../../../src/sim/cards/xp';
import { PERCENT } from '../../../src/sim/weapons/frame';
import { CARRIED_FILE_MS, rig } from './helpers';

/** The time limit of a test of this file, in the machine's milliseconds: a limit of its own and not vitest's (helpers.ts); no number of the game. */
vi.setConfig({ testTimeout: CARRIED_FILE_MS });

/** A share under which a count of parts is whole to this file's reading: a slack of the test, no number of the game. */
const HAIR = 1e-6;
/** The level-ups a walk of this file is taken through: a count of the test, no number of the game. */
const LEVEL_UPS = 12;
/** The credits one worth is shared into in the last case: a count of the test, no number of the game. */
const SHARES = 3;

/** The worth of a gem by the class of what dropped it (BALANCE.md, section 7; the field's `xp_<class>` and `xp_elite`). */
const GEMS = (['xp_fodder', 'xp_light', 'xp_medium', 'xp_heavy', 'xp_elite'] as const).map((name) => ({ name, xp: settingNumber(name) }));
/** A fight's payout, in the rider's level-ups (BALANCE.md l.363 to l.373; the Runner's ring, l.407). */
const PAYOUTS = (['boss_payout_levels', 'last_boss_payout_levels', 'lord_payout_levels', 'runner.escape_payout_levels'] as SettingName[]).map((name) => ({ name, levels: settingNumber(name) }));

/**
 * Every Experience gain the data can make (src/sim/weapons/stats.ts, derive: one, and up_xp a rank of the
 * upgrade, and the percent of Scholar's Crown at its rank, under xp_mult_cap), each once.
 */
function gains(): number[] {
  const cap = settingNumber('xp_mult_cap');
  const step = settingNumber('up_xp');
  const crown = [0, ...Object.values(settingColumns('relic_scholars_crown')).map((v) => Number(v))];
  const out: number[] = [];
  for (let rank = 0; 1 + (rank - 1) * step < cap; rank++) {
    for (const pct of crown) {
      const gain = Math.min(cap, 1 + rank * step + pct / PERCENT);
      if (!out.some((g) => Math.abs(g - gain) < HAIR)) out.push(gain);
    }
  }
  return out;
}

/** A credit in parts of an XP, and how far from a whole count of them it lies. */
function inParts(xp: number): { parts: number; off: number } {
  const parts = Math.round(xp * XP_PARTS);
  return { parts, off: Math.abs(xp * XP_PARTS - parts) };
}

/**
 * A walk of credits through LEVEL_UPS level-ups, counted in whole parts beside the rule's own sum. `next`
 * gives the raw amount of the next credit from the level held. It tells the credits made, how many of them
 * met a need exactly, and the first credit after which the rule's level or its sum was not the count's.
 */
function walk(gain: number, next: (level: number) => number, source: string): { credits: number; exact: number; levelOff: string | null; sumOff: string | null } {
  const r = rig();
  r.state.build.derived.xpMult = gain;
  const from = r.state.xp.level;
  let level = from;
  let parts = 0;
  const out = { credits: 0, exact: 0, levelOff: null as string | null, sumOff: null as string | null };
  while (level < from + LEVEL_UPS) {
    const raw = next(level);
    parts += inParts(raw * gain).parts;
    if (parts === xpNeed(level) * XP_PARTS) out.exact += 1;
    while (parts >= xpNeed(level) * XP_PARTS) { parts -= xpNeed(level) * XP_PARTS; level += 1; }
    r.ctx.modules.cards.gainXp(r.state, r.ctx, raw, source);
    r.ctx.takeEvents();
    out.credits += 1;
    const at = `gain ${gain}, credit ${out.credits} of ${raw} raw: level ${r.state.xp.level} and ${r.state.xp.current} XP over it, counted level ${level} and ${parts / XP_PARTS} XP`;
    if (out.levelOff === null && r.state.xp.level !== level) out.levelOff = at;
    if (out.sumOff === null && r.state.xp.current !== parts / XP_PARTS) out.sumOff = at;
    if (out.levelOff !== null) break;
  }
  return out;
}

describe('the run\'s experience is summed in whole parts of an XP (OWED O2181; exact-rules C5, l.41)', () => {
  it('the part holds the data: every gem\'s worth and every payout of a need, at every Experience gain the data can make, is a whole count of parts', () => {
    expect(Number.isInteger(XP_PARTS)).toBe(true);
    expect(XP_PARTS).toBeGreaterThan(0);
    const all = gains();
    expect(all.length).toBeGreaterThan(1);
    expect(Math.max(...all)).toBe(settingNumber('xp_mult_cap'));
    for (const gain of all) {
      for (const gem of GEMS) expect(inParts(gem.xp * gain).off, `${gem.name} at gain ${gain}`).toBeLessThan(HAIR);
      for (const pay of PAYOUTS) {
        for (let level = 1; level <= LEVEL_UPS; level++) expect(inParts(pay.levels * xpNeed(level) * gain).off, `${pay.name} at level ${level}, gain ${gain}`).toBeLessThan(HAIR);
      }
    }
  });

  it('a level whose need is met exactly comes with the gem that meets it, at every Experience gain and for every class of gem', () => {
    let exact = 0;
    let credits = 0;
    for (const gain of gains()) {
      for (const gem of GEMS) {
        const got = walk(gain, () => gem.xp, 'gem');
        expect(got.levelOff, `${gem.name}`).toBeNull();
        exact += got.exact;
        credits += got.credits;
      }
    }
    // The case is met, and with a gain over one: else the walk asks nothing of the fault.
    expect(exact).toBeGreaterThan(0);
    expect(gains().filter((g) => g > 1).some((gain) => GEMS.some((gem) => walk(gain, () => gem.xp, 'gem').exact > 0))).toBe(true);
    console.info(`READING the walks of gems: ${credits} credits, ${exact} of them met a need exactly`);
  });

  it('the sum over the level is the count of parts to the bit after every gem: no fraction of the machine stays in it', () => {
    for (const gain of gains()) {
      for (const gem of GEMS) expect(walk(gain, () => gem.xp, 'gem').sumOff, `${gem.name}`).toBeNull();
    }
  });

  it('a fight\'s payout of so many level-ups lands where the count of parts lands, at every Experience gain', () => {
    for (const gain of gains()) {
      for (const pay of PAYOUTS) {
        const got = walk(gain, (level) => pay.levels * xpNeed(level), 'boss');
        expect(got.levelOff, `${pay.name}`).toBeNull();
        expect(got.sumOff, `${pay.name}`).toBeNull();
      }
    }
  });

  it('Skip\'s credit is as it was: whole XP, not multiplied (exact-rules C5; LR234)', () => {
    for (const gain of gains()) {
      const r = rig();
      r.state.build.derived.xpMult = gain;
      const need = xpNeed(r.state.xp.level);
      const whole = Math.floor(need / SHARES);
      expect(whole).toBeGreaterThan(0);
      r.ctx.modules.cards.gainXp(r.state, r.ctx, whole, SKIP_SOURCE);
      expect(r.state.xp.current).toBe(whole);
    }
  });

  it('a worth shared into credits that are no whole count of parts is summed to the nearest part each: the sum stays whole in parts and within half a part a credit of the worth', () => {
    const r = rig();
    const level = r.state.xp.level;
    const worth = xpNeed(level) - xpNeed(level) / xpNeed(level);
    expect(inParts(worth / SHARES).off).toBeGreaterThan(HAIR);
    for (let i = 1; i <= SHARES; i++) {
      r.ctx.modules.cards.gainXp(r.state, r.ctx, worth / SHARES, 'gem');
      expect(inParts(r.state.xp.current).off).toBeLessThan(HAIR);
      expect(Math.abs(r.state.xp.current - (worth * i) / SHARES) * XP_PARTS).toBeLessThanOrEqual(i / (1 + 1) + HAIR);
    }
    expect(r.state.xp.level).toBe(level);
  });
});
