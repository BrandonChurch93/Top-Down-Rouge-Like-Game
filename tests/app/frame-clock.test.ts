// The loop's clock (src/app/frame-clock.ts) against the stall rule (game-plan/BALANCE-feel.md l.412: "Any single
// frame stall longer than `0.50 s` (or tab/app backgrounding) triggers `pause_on_focus_loss = on`").
// The fault (the packs' agent's probe on the played page, Dec 3, 2026, 5:51 PM MT, tests/doorways/
// self-pause-probe.mjs on agent/packs: 12 rides of 12, the four windows, the page sent nothing): the land's
// first drawing was the ride's own second stepped picture; on a slow card it takes longer than the stall
// length, the frame after it was measured whole, and the ride laid Pause by itself at its step 7 or 8.
// The lead's ruling of Dec 3, 2026, 5:55 PM MT: the plan's rule stands as written; the ride takes its first
// tick only when the level's first view has been drawn once, and the clock is set anew at that frame.
// No number of the game is typed here: the lengths are the rules' own (the stall length, the tick).
import '../ui/fit/limit-loop';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { frameClock, onePicture } from '../../src/app/frame-clock';
import { frameStallPauseS } from '../../src/data/index';
import { stepHz } from '../../src/sim/index';
import { quietField, SEED, windowOf } from './helpers';

const MS = 1000;
/** One picture of the ride in whole ms, a tick or a little more, so that the times of two rides subtract alike. */
const TICK_MS = Math.ceil(MS / stepHz());
/** Longer than the stall by the stall itself (as tests/app/away.test.ts): the land's first drawing on a slow card. */
const LONG_MS = (frameStallPauseS() + frameStallPauseS()) * MS;
/** Just over the stall length: the least frame the plan's rule pauses for. */
const OVER_MS = frameStallPauseS() * MS + TICK_MS;

type Picture = readonly [ms: number, riding: boolean];
const short = (n: number, riding: boolean): Picture[] => Array.from({ length: n }, () => [TICK_MS, riding] as const);

/** A ride of the profile begun on the page, its land not yet answered: nothing stepped. */
function begun(): Core {
  const core = createCore({ window: windowOf('wide'), seed: SEED, modules: quietField });
  expect(core.act('menu.title.ride')).toBe('screen');
  return core;
}
/** The page's loop over the pictures given (src/app/game.ts, `loop`): the clock says what the rules are handed. */
function play(core: Core, pictures: readonly Picture[], clock = frameClock(), from = 0): number {
  let t = from;
  for (const [ms, riding] of pictures) {
    const frameS = clock.next((t += ms), riding);
    if (frameS !== null) core.frame(frameS);
  }
  return t;
}
const lost = (core: Core): number => core.replay()!.inputs.filter((i) => i.type === 'focusLost').length;
const tick = (core: Core): number => core.state()!.clock.tick;

describe('the loop\'s clock', () => {
  it('steps nothing while no ride is in hand or its land is entering', () => {
    const clock = frameClock();
    expect([TICK_MS, TICK_MS + TICK_MS, LONG_MS + LONG_MS].map((t) => clock.next(t, false))).toEqual([null, null, null]);
  });

  it('names the land\'s first picture, once a land: the page waits there until the card has drawn it', () => {
    const clock = frameClock();
    const firsts = [false, false, true, true, true, false, true, true].map((riding, n) => { clock.next(n * TICK_MS, riding); return clock.first(); });
    expect(firsts).toEqual([false, false, true, false, false, false, true, false]);
  });

  // O832: the wait for the card at the land's first picture, under Node. The loop's one picture is laid in its
  // order by onePicture (src/app/frame-clock.ts), which src/app/game.ts's loop runs with the page's own doings;
  // here the doings write down what was asked of them.
  it('the loop\'s picture at a land\'s first: nothing stepped, the picture painted, THEN the card waited for, once a land', () => {
    const clock = frameClock();
    const said: string[] = [];
    const does = {
      step: (frameS: number): number => { said.push(`step ${frameS}`); return frameS; },
      idle: (): void => { said.push('idle'); },
      paint: (alpha: number): void => { said.push(`paint ${alpha}`); },
      wait: (): void => { said.push('wait'); },
    };
    const picture = (tMs: number, riding: boolean): string[] => { said.length = 0; onePicture(clock, tMs, riding, does); return [...said]; };
    // No ride, or its land entering: the pad read alone, the picture painted, no wait.
    expect(picture(0, false)).toEqual(['idle', 'paint 0']);
    // The land has answered: its first picture steps nothing and is waited for after it is painted.
    expect(picture(TICK_MS, true)).toEqual(['idle', 'paint 0', 'wait']);
    // The wait took long (the first drawing on a slow card): the picture after it steps a frame of no length, and waits for nothing.
    expect(picture(TICK_MS + LONG_MS, true)).toEqual(['step 0', 'paint 0']);
    // The ride's own pictures: the frame's length to the rules, what they answer to the painter, no wait.
    expect(picture(TICK_MS + LONG_MS + TICK_MS, true)).toEqual([`step ${TICK_MS / MS}`, `paint ${TICK_MS / MS}`]);
    // The ride ends and another begins: its land's first picture is waited for again.
    expect(picture(TICK_MS + LONG_MS + TICK_MS + TICK_MS, false)).toEqual(['idle', 'paint 0']);
    expect(picture(TICK_MS + LONG_MS + TICK_MS + TICK_MS + TICK_MS, true)).toEqual(['idle', 'paint 0', 'wait']);
  });

  it('the page\'s loop lays its picture by onePicture and waits by the renderer\'s finish: no other line of src/app/game.ts asks the clock', () => {
    const source = readFileSync(new URL('../../src/app/game.ts', import.meta.url), 'utf8');
    const loop = source.slice(source.indexOf('function loop('), source.indexOf('raf = requestAnimationFrame(loop);'));
    expect(loop).toContain('onePicture(clock, t,');
    expect(loop).toMatch(/wait: \(\) => \{ if \(stage\) finish\(stage\); \}/);
    expect(source.match(/clock\.(next|first)\(/g)).toBeNull();
  });

  it('the frame after the land is entered takes long: no Pause is laid and no tick of the ride is lost', () => {
    const after = short(stepHz(), true);
    // The land enters (no step); it has answered; its first drawing takes long, or short; then the ride's own pictures.
    const slow = begun();
    const quick = begun();
    const before = tick(slow);
    play(slow, [...short(2, false), [TICK_MS, true], [LONG_MS, true], ...after]);
    play(quick, [...short(2, false), [TICK_MS, true], [TICK_MS, true], ...after]);
    expect(lost(slow)).toBe(0);
    expect(slow.state()!.run.pause).toBeNull();
    // The ride ran: a tick or more a picture after the first drawing, and as many as the ride whose first drawing was short.
    expect(tick(slow) - before).toBeGreaterThanOrEqual(after.length);
    expect(tick(slow)).toBe(tick(quick));
    expect(slow.stateHash()).toBe(quick.stateHash());
  });

  it('the time the land took to answer is not the ride\'s either: the first picture of the land steps nothing', () => {
    const core = begun();
    const before = tick(core);
    const clock = frameClock();
    const t = play(core, [...short(2, false), [LONG_MS, true]], clock);
    expect(tick(core)).toBe(before);
    // And the picture after it, the first drawing's own length, is the clock's beginning: no stall, no step.
    play(core, [[LONG_MS, true]], clock, t);
    expect(tick(core)).toBe(before);
    expect(lost(core)).toBe(0);
  });

  it('a frame just over the stall length at a later step lays Pause still: the plan\'s rule is kept', () => {
    const core = begun();
    const clock = frameClock();
    const t = play(core, [...short(2, false), [TICK_MS, true], [LONG_MS, true], ...short(stepHz(), true)], clock);
    expect(lost(core)).toBe(0);
    play(core, [[OVER_MS, true], [TICK_MS, true]], clock, t);
    expect(lost(core)).toBe(1);
    expect(core.state()!.run.pause).not.toBeNull();
  });

  it('each land has its own first drawing: the next land\'s is no stall either', () => {
    const core = begun();
    const land: Picture[] = [...short(2, false), [TICK_MS, true], [LONG_MS, true], ...short(3, true)];
    play(core, [...land, ...land, ...land]);
    expect(lost(core)).toBe(0);
  });
});
