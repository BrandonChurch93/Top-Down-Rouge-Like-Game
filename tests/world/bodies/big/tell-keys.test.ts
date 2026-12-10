// The count of a tell's keys is the PLAN's count, not the machine's (the lead's order of Dec 5, 2026, 9:15 AM MT;
// found by /root/bodies_builder in his own clip code, his sha 07e3dc2f6484291528af14db3c13f765866692c3,
// src/world/bodies/clip.ts, `wholeKeys`).
//
// THE FAULT: the plan gives a boss's tell one key for every boss_tell_pose_every_s, rounded up
// (game-plan/ENEMIES-bosses.md l.216). The plan's times are decimals and the machine's are not: a tell that is a
// whole count of key times by the plan can stand a hair over that count by the machine, whose ceiling then asks
// one key more than any card paints, and the body is not drawn while that key is asked.
//
// No number of the game is typed here: the tells are the cards' own (src/data, attack-cards.json) and the key
// time the settings'. The plan's count is taken on the decimals as they are written, in whole numbers.
import { describe, expect, it } from 'vitest';
import { attackCards } from '../../../../src/data';
import { ticksOf } from '../../../../src/sim/contract/ticks';
import { bigTell } from '../../../../src/world/bodies/big/big';
import { bigTimes } from '../../../../src/world/bodies/big/plan';

/** The digits a decimal is written with after its point. */
function places(x: number): number {
  const s = String(x);
  const dot = s.indexOf('.');
  return dot < 0 ? 0 : s.length - dot - 1;
}

/** The plan's count of key times in a tell, on the written decimals: [the count rounded up, whether it is whole]. */
function planCount(tellS: number, everyS: number): readonly [number, boolean] {
  const unit = 10 ** Math.max(places(tellS), places(everyS));
  const a = Math.round(tellS * unit), b = Math.round(everyS * unit);
  return [Math.floor((a + b - 1) / b), a % b === 0];
}

const times = bigTimes(1);
const cards = attackCards.cards.filter((c) => typeof c.tell_s === 'number' && c.tell_s > 0);

describe('the count of a tell\'s keys (./big.ts, bigTell)', () => {
  it('the cards hold tells to count, and at least one is a whole count of key times by the plan', () => {
    expect(cards.length).toBeGreaterThan(0);
    expect(cards.some((c) => planCount(c.tell_s!, times.tellKeyEveryS)[1])).toBe(true);
  });

  it('a tell that is a whole count of key times by the plan asks that count of keys, not one more', () => {
    const whole = cards.filter((c) => planCount(c.tell_s!, times.tellKeyEveryS)[1]);
    for (const c of whole) {
      const [count] = planCount(c.tell_s!, times.tellKeyEveryS);
      const clip = bigTell(c.tell_s!, ticksOf(c.tell_s!), 1, times);
      expect(clip.starts.length, `${c.card} (${c.set}): a tell of ${c.tell_s} s over keys of ${times.tellKeyEveryS} s`).toBe(Math.max(times.tellKeysMin, count));
    }
  });

  it('every tell of every card asks the plan\'s count: the least, the count rounded up, or the painted count if larger', () => {
    for (const c of cards) {
      const [count] = planCount(c.tell_s!, times.tellKeyEveryS);
      const least = Math.max(times.tellKeysMin, count);
      expect(bigTell(c.tell_s!, ticksOf(c.tell_s!), 1, times).starts.length, `${c.card} (${c.set})`).toBe(least);
      // the painted count wins if larger, and only then
      expect(bigTell(c.tell_s!, ticksOf(c.tell_s!), least + 1, times).starts.length, `${c.card} (${c.set}), one key more painted`).toBe(least + 1);
    }
  });

  it('a tell a hair short of a whole count by the machine is still that count', () => {
    // the key time itself, taken a whole count of times as the machine multiplies it, never asks one key more
    for (let k = times.tellKeysMin; k <= times.tellKeysMin * 4; k++) {
      const tellS = k * times.tellKeyEveryS;
      expect(bigTell(tellS, ticksOf(tellS), 1, times).starts.length, `${k} key times`).toBe(k);
    }
  });
});
