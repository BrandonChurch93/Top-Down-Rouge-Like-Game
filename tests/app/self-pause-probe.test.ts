// THE PROBE OF THE SELF-PAUSES KEEPS ITS STAND WATCH AND ITS WHOLE LIST OF SCREENS.
// tests/app/self-pause-probe.mjs is a measuring tool: it rides the page in a browser and is run by hand, alone, at
// the prober's word. This file rides no browser and no game. It reads the probe's own text and holds two things
// of floor reader 3's reading of Dec 12, 2026, 8:31 PM MT, ruled by the lead's sp2 (3) of 8:37 PM MT:
//   (1) a standing tick counts toward the probe's patience only while no hand, no chest and no prompt stands
//       over the ride: under one of them the game holds the world's tick by rule, and the probe took that for a
//       stand of the page and ended the iPad window after 30,000 ms;
//   (2) the list of screens of a window is given whole, not cut at 40.
// The line `const watch = ...` is cut out of the probe's text and tried on made-up rounds of [clock ms, tick,
// what stands over the ride]; the patience is the probe's own STAND_MS, read from its text, typed nowhere here.
// No word and no number of the game is typed here.
import '../ui/fit/limit-loop';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

type Grew = { tick: number | null; at: number };
type Now = { tick: number | null; over: string | null };
type Round = [at: number, tick: number, over: string | null];

const text = readFileSync(new URL('./self-pause-probe.mjs', import.meta.url), 'utf8');
const lines = text.split('\n');
const watchLine = lines.filter((l) => l.startsWith('const watch = '));
const patience = /const \[STEER_MS, STAND_MS, KEYS\] = \[(\d+), (\d+), /.exec(text);

// The probe's own loop, with the probe's own line: the clock of the round at which the window would be given up.
const givenUpAt = (rounds: Round[]): number | null => {
  const watch = new Function(`${watchLine[0]}; return watch;`)() as (grew: Grew, now: Now, at: number) => Grew;
  const standMs = Number(patience?.[2]);
  let grew: Grew = { tick: null, at: 0 };
  for (const [at, tick, over] of rounds) {
    grew = watch(grew, { tick, over }, at);
    if (at - grew.at >= standMs) return at;
  }
  return null;
};

describe('the probe of the self-pauses: its stand watch', () => {
  it('holds one watch line and its own patience', () => {
    expect(watchLine.length).toBe(1);
    expect(patience).not.toBeNull();
    expect(Number(patience?.[2])).toBeGreaterThan(Number(patience?.[1]));
  });

  it('reads what stands over the ride in each round of the steering, and gives up by the watch alone', () => {
    expect(text.includes('over: st?.run?.overlay?.kind ?? null')).toBe(true);
    expect(text.includes('grew = watch(grew, now, at);')).toBe(true);
    expect(text.includes('if (now.tick !== grew.tick) grew =')).toBe(false);
  });

  it('never gives up while the tick grows', () => {
    const s = Number(patience?.[2]);
    expect(givenUpAt([[s, 10, null], [2 * s, 20, null], [3 * s, 30, null]])).toBeNull();
  });

  it('gives up where the tick stands and nothing stands over the ride', () => {
    const s = Number(patience?.[2]);
    expect(givenUpAt([[1, 10, null], [s, 10, null], [s + 1, 10, null], [s + 2, 10, null]])).toBe(s + 1);
  });

  it('never gives up while a hand, a chest or a prompt stands, however long the tick stands', () => {
    const s = Number(patience?.[2]);
    expect(givenUpAt([[1, 10, null], [s, 10, 'hand'], [3 * s, 10, 'hand'], [5 * s, 10, 'chest'], [9 * s, 10, 'revive']])).toBeNull();
  });

  it('counts the stand anew from the last round in which one of them stood', () => {
    const s = Number(patience?.[2]);
    expect(givenUpAt([[1, 10, null], [2 * s, 10, 'hand'], [3 * s - 1, 10, null], [3 * s, 10, null], [3 * s + 1, 10, null]])).toBe(3 * s);
  });
});

describe('the probe of the self-pauses: its list of screens', () => {
  it('gives the list whole', () => {
    const screens = lines.filter((l) => l.trimStart().startsWith('screens: '));
    expect(screens.length).toBe(1);
    expect(screens[0].includes('.slice(')).toBe(false);
  });
});
