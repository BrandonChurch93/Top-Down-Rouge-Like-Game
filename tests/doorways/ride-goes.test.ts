// THE RIDE GOES BEFORE A PLAYED CHECK ACTS ON IT (the lead's finding of Dec 7, 2026, 4:47 AM MT on
// tests/doorways/lost-context-check.mjs: on a loaded machine the page had paused the ride itself at its first
// tick, by its own rule of the stalled frame (src/app/core.ts `frame`; src/data/views.json `frameStallPause`,
// game-plan/BALANCE-feel.md l.412), before the check pressed `pause`; the press was not taken and the line read
// as a failed pause of the player). "WANTED ... the check made firm: it waits until the ride goes (some ticks
// past the first) before it presses pause, and if the page has paused before the press it says so by name as a
// line of its own and does not read as a failed pause."
//
// The waiting is one function that runs in the page (tests/doorways/ride-goes.mjs). Here it is run against a
// game of this file's own making: a clock that ticks at each picture, a Pause the page lays by itself after a
// picture this file calls long, and the Pause's own row that takes it down at the next picture.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { rideGoes, rideGoesScript, selfPauseWords, stallSeconds } from './ride-goes.mjs';

// The file's own patience (no number of the game; the lead's rule of Dec 4, 2026, 1:22 AM MT: a test that
// reads a carried file names its own limit, of a minute at least, and stands on no default).
const READ_MS = 60_000;
// This file's own game (no number of the game's): the ticks a picture rides, a picture's length that is no
// stall and one that is, the pictures the check asks to see rise, the ticks past the first, the Pauses forgiven.
const TICKS_A_PICTURE = 2;
const SHORT_MS = 20;
const LONG_MS = 700;
const NEED = 4;
const PAST = 6;
const TRIES = 3;
const RESUME = 'run.pause.resume';

interface Fake {
  game: { state: () => { clock: { tick: number }; run: { pause: object | null } } | null; replay: () => { steps: number; inputs: Array<{ type: string }> } | null; screen: () => { id: string }; pressControl: (id: string) => boolean };
  picture: () => Promise<number>;
  presses: string[];
  pictures: () => number;
}

/** A played page of this file's making. `long(n)` says whether picture n (from 1) is a stalled one; `stands` whether a run stands at all. */
function fake(long: (n: number) => boolean, stands = true): Fake {
  let tick = 0; let steps = 0; let paused = false; let asked = false; let n = 0; let t = 0;
  const inputs: Array<{ type: string }> = [];
  const presses: string[] = [];
  const picture = (): Promise<number> => {
    n += 1;
    const stalled = long(n);
    t += stalled ? LONG_MS : SHORT_MS;
    if (stands) {
      steps += 1;
      // The rules take the press at this picture's step; a stalled picture lays the Pause after it, with the page's own input.
      if (asked) { asked = false; if (paused) { paused = false; inputs.push({ type: 'resume' }); } }
      if (stalled) { paused = true; inputs.push({ type: 'focusLost' }); if (tick === 0) tick = 1; } else if (!paused) tick += TICKS_A_PICTURE;
    }
    return Promise.resolve(t);
  };
  return {
    game: {
      state: () => (stands ? { clock: { tick }, run: { pause: paused ? { stage: 'menu' } : null } } : null),
      replay: () => (stands ? { steps, inputs } : null),
      screen: () => ({ id: paused ? 'pause' : 'hud' }),
      pressControl: (id) => { presses.push(id); if (id === RESUME && paused) { asked = true; return true; } return false; },
    },
    picture,
    presses,
    pictures: () => n,
  };
}

const ask = (f: Fake, patience: number) => rideGoes({ game: f.game, picture: f.picture, late: () => f.pictures() >= patience, sight: () => ({ focus: true, hidden: false }), resume: RESUME, need: NEED, past: PAST, tries: TRIES });

describe('a played check waits until the ride goes', () => {
  it('a ride is not said to go at its first tick: only after the asked pictures with a risen tick and the asked ticks past the first', async () => {
    const f = fake(() => false);
    const went = await ask(f, 1000);
    expect(went.goes).toBe(true);
    expect(went.pauses).toEqual([]);
    expect(went.rises).toBeGreaterThanOrEqual(NEED);
    expect(went.tick - went.from).toBeGreaterThanOrEqual(PAST);
    expect(went.tick).toBeGreaterThan(1);
    expect(f.presses).toEqual([]);
  }, READ_MS);

  it('a Pause the page laid by itself at the first tick is named, taken down by the Pause\'s own row once, and the ride is waited for again', async () => {
    const f = fake((n) => n === 1);
    const went = await ask(f, 1000);
    expect(went.goes).toBe(true);
    expect(went.pauses).toHaveLength(1);
    expect(went.pauses[0]).toMatchObject({ tick: 1, steps: 1, last: 'focusLost', screen: 'pause', gapMs: null, focus: true, hidden: false });
    expect(f.presses).toEqual([RESUME]);
    expect(went.tick - went.from).toBeGreaterThanOrEqual(PAST);
  }, READ_MS);

  it('the picture before the Pause is told by its length', async () => {
    const f = fake((n) => n === 3);
    const went = await ask(f, 1000);
    expect(went.goes).toBe(true);
    expect(went.pauses).toHaveLength(1);
    expect(went.pauses[0].gapMs).toBe(LONG_MS);
  }, READ_MS);

  it('a page that pauses the ride again at the very picture that takes the press is counted again, by the inputs the rules took beside the press', async () => {
    // Pictures 1 and 2 are long: the press after the first Pause is taken at picture 2, which lays the Pause anew; no picture between shows the ride free.
    const f = fake((n) => n <= 2);
    const went = await ask(f, 1000);
    expect(went.goes).toBe(true);
    expect(went.pauses).toHaveLength(2);
    expect(f.presses).toEqual([RESUME, RESUME]);
  }, READ_MS);

  it('a machine whose every picture is long is told as that: the ride does not go, each Pause is named, and no more presses are made than the Pauses forgiven', async () => {
    const f = fake(() => true);
    const went = await ask(f, 1000);
    expect(went.goes).toBe(false);
    expect(went.why).toBe('paused');
    expect(went.pauses).toHaveLength(TRIES + 1);
    expect(f.presses).toHaveLength(TRIES);
  }, READ_MS);

  it('a page with no run, or a run that never ticks, ends at the check\'s own patience and says which', async () => {
    const none = await ask(fake(() => false, false), 30);
    expect(none).toMatchObject({ goes: false, why: 'no run' });
    const f = fake(() => false);
    const never = await rideGoes({ game: { ...f.game, state: () => ({ clock: { tick: 0 }, run: { pause: null } }) }, picture: f.picture, late: () => f.pictures() >= 30, sight: () => ({ focus: true, hidden: false }), resume: RESUME, need: NEED, past: PAST, tries: TRIES });
    expect(never).toMatchObject({ goes: false, why: 'late' });
  }, READ_MS);
});

describe('what the check says of a Pause the page laid by itself', () => {
  it('the stall is the plan\'s, read by its name from src/data/views.json', () => {
    const views = JSON.parse(readFileSync(join(import.meta.dirname, '..', '..', 'src', 'data', 'views.json'), 'utf8')) as { frameStallPause: { value_s: number } };
    expect(stallSeconds()).toBe(views.frameStallPause.value_s);
    expect(stallSeconds()).toBeGreaterThan(0);
  }, READ_MS);

  it('the words name the page\'s rule by what was read (the rules\' last input, the tick, the step, the picture\'s length against the stall) and say it is no failed pause', () => {
    const words = selfPauseWords([{ tick: 1, steps: 2, last: 'focusLost', inputs: 1, screen: 'pause', gapMs: LONG_MS, focus: true, hidden: false }], stallSeconds());
    expect(words).toContain('THE PAGE PAUSED THE RIDE ITSELF');
    expect(words).toContain('`focusLost`');
    expect(words).toContain('tick 1');
    expect(words).toContain('step 2');
    expect(words).toContain(`${LONG_MS} ms`);
    expect(words).toContain(`${stallSeconds()} s`);
    expect(words).toContain('frameStallPause');
    expect(words).toContain('no failed pause');
  }, READ_MS);

  it('a Pause that came with the window out of focus or out of sight is not laid on the stalled frame', () => {
    expect(selfPauseWords([{ tick: 9, steps: 9, last: 'focusLost', inputs: 1, screen: 'pause', gapMs: SHORT_MS, focus: false, hidden: false }], stallSeconds())).toContain('out of focus');
    expect(selfPauseWords([{ tick: 9, steps: 9, last: 'background', inputs: 1, screen: 'pause', gapMs: SHORT_MS, focus: true, hidden: true }], stallSeconds())).toContain('out of sight');
  }, READ_MS);
});

describe('the waiting as the page is handed it', () => {
  it('the text handed to the page stands alone: it runs with nothing of this file\'s but a window, and gives what the function gives', async () => {
    const f = fake((n) => n === 1);
    const script = rideGoesScript({ resume: RESUME, need: NEED, past: PAST, tries: TRIES, patienceMs: 1_000_000 });
    let now = 0;
    const run = new Function('window', 'requestAnimationFrame', 'performance', 'document', `return ${script};`) as (...a: unknown[]) => Promise<{ goes: boolean; pauses: unknown[] }>;
    const went = await run({ game: f.game }, (done: (t: number) => void) => { void f.picture().then((t) => { now = t; done(t); }); }, { now: () => now }, { hasFocus: () => true, hidden: false });
    expect(went.goes).toBe(true);
    expect(went.pauses).toHaveLength(1);
    expect(f.presses).toEqual([RESUME]);
  }, READ_MS);

  it('the lost-context check waits by it before the loss and before the player\'s pause, and by no first tick alone', () => {
    const check = readFileSync(join(import.meta.dirname, 'lost-context-check.mjs'), 'utf8');
    expect(check).toContain('rideGoesScript(');
    expect(check).toContain('selfPauseWords(');
    expect(check).not.toMatch(/clock\.tick > 0\)\) && !late/);
    // The press on `pause` and the loss of the played page are each made in the call that waited, with no picture between.
    expect(check.match(/const went = await \$\{goes\};/g)?.length).toBe(2);
  }, READ_MS);
});
