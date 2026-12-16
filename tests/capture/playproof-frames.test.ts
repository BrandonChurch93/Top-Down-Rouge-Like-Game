// The play proof's real-frames leg (tools/playproof.mjs, REAL_FRAMES; the lead's rulings of Dec 3, 2026,
// 6:25 PM and 6:32 PM MT): a Pause the ride laid on itself is red in the ride's first second and red with no
// frame over the plan's stall length before it; right after such a frame in mid-ride it is the plan's rule
// working, counted and pressed on. The stall length and the steps of a second are the data's; every frame of a
// test is made from them.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import './not-judged.setup';
import { FIRST_SECOND, GATE_TIME, INPUTS, REAL_FRAMES, SEAM, WINDOWS, framePairs, framePauses, frameWindow, framesGreen, framesLine, framesOfGate, framesScript, framesVerdict, gatePairs, windowSpecs } from '../../tools/playproof.mjs';
import uiRules from '../../src/data/ui/rules.json';
import { frameStallPauseS } from '../../src/data/index';
import { buildData } from '../../src/sim/index';

/**
 * The time a test of this file may take, in milliseconds, a number of this file's own and no number of the
 * game: its tests read carried files (the lead's rule of Dec 4, 2026, 1:22 AM MT: at least 60,000 for such a test, none on the
 * runner's own limit).
 */
const READ_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: READ_LIMIT_MS, hookTimeout: READ_LIMIT_MS });

const ROOT = join(import.meta.dirname, '..', '..');
const hz = buildData().stepHz;
const stallMs = frameStallPauseS() * 1000;
const pauseId = SEAM.screens.pause;
const hud = SEAM.screens.run[0]!;
const rules = { pauseId, stallMs, hz };
/** A frame of the page's own rate, one over the stall length, and one just under it. */
const even = 1000 / hz;
const over = stallMs * 2;
const under = stallMs - even;

type Frame = [number, number, string, number];
/** Frames from gaps: each [gap ms, screen, steps the ride stands at]. */
function framesOf(rows: [number, string, number][]): Frame[] {
  let t = 0;
  return rows.map(([gap, id, step], i) => { t += i === 0 ? 0 : gap; return [t, i === 0 ? 0 : gap, id, step]; });
}
/** A ride of even frames to `steps`, a step a frame. */
const riding = (from: number, steps: number): [number, string, number][] => Array.from({ length: steps - from }, (_, i) => [even, hud, from + i + 1]);

describe('the leg as it is named', () => {
  it('rides the lead\'s two pairs, pairs of the gate, by an input that needs no step of the capture', () => {
    expect(REAL_FRAMES.pairs).toEqual(['wide-keyboard', 'phoneUpright-touch']);
    for (const pair of REAL_FRAMES.pairs) expect(gatePairs()).toContain(pair);
    const [window, input] = REAL_FRAMES.pairs[0]!.split('-');
    expect(WINDOWS).toContain(window);
    expect(INPUTS).toContain(input);
  });

  it('has a span that holds many of the plan\'s stall lengths, and is short beside a ride\'s time', () => {
    expect(REAL_FRAMES.spanS * 1000).toBeGreaterThan(stallMs * REAL_FRAMES.pairs.length * REAL_FRAMES.before);
    expect(REAL_FRAMES.spanS + REAL_FRAMES.patienceS * 2).toBeLessThan(GATE_TIME.rideMin * 60);
    expect(REAL_FRAMES.lookMs).toBeLessThan(stallMs);
  });

  it('names the cure by a file of the app, and this tree holds that file', () => {
    expect(REAL_FRAMES.cure.startsWith('src/app/')).toBe(true);
    // The tool reads the same: a tree with the file holds the leg in its pair's pass.
    expect(typeof existsSync(join(ROOT, REAL_FRAMES.cure))).toBe('boolean');
    // The line above holds of every text and stays, not turned (ROW O4426, the expect 9 of this file in the second
    // pass of row O3690: NO TEETH). What the tool's line says with each answer is asked in the block of the leg's
    // line below, with true and with false. What no line asked is that this tree holds the file: where it has left
    // or goes by another name, the tool calls every red of the leg a named step and fails no gate
    // (tools/playproof.mjs, `joins`). The answer is read here as the tool reads it.
    const there = existsSync(join(ROOT, REAL_FRAMES.cure));
    expect(there, `this tree holds the cure's file ${REAL_FRAMES.cure}`).toBe(true);
  });

  it('is said in the tool\'s own head, with its flag', () => {
    const head = readFileSync(join(ROOT, 'tools/playproof.mjs'), 'utf8').split('\nimport ')[0]!;
    expect(head).toContain('--frames');
    expect(head).toContain('--throttle');
    expect(head).toContain('software');
    expect(head).toContain('the known pause');
  });
});

describe('the window of a leg: the device\'s own, as a player\'s browser gives it', () => {
  // The prober's row of Dec 5, 2026, 12:04 AM MT, and the lead's word of 12:34 AM ("the phone's address laid as
  // the play routes lay it"): the plain address reads its window from the browser, so the browser must give the
  // device's own points and scale. A phone opened as its pixels at a scale of one is no phone to the page.
  const shapes = uiRules.shapes as unknown as Record<string, { pt: number[]; px_per_pt: number }>;
  const family: Record<string, string> = { wide: 'computer', ipad: 'ipad', phoneUpright: 'upright_phone', phoneSideways: 'sideways_phone' };

  it('opens each window at the points of its reference shape and the shape\'s own scale', () => {
    expect(Object.keys(family).sort()).toEqual([...WINDOWS].sort());
    for (const window of windowSpecs()) {
      const shape = shapes[family[window.name]!]!;
      const opened = frameWindow(window);
      expect(opened.viewport, window.name).toEqual({ width: shape.pt[0], height: shape.pt[1] });
      expect(opened.deviceScaleFactor, window.name).toBe(shape.px_per_pt);
    }
  });

  it('draws the window\'s own pixels: the points times the scale are the window of the config', () => {
    for (const window of windowSpecs()) {
      const opened = frameWindow(window);
      expect(opened.viewport.width * opened.deviceScaleFactor, window.name).toBe(window.width);
      expect(opened.viewport.height * opened.deviceScaleFactor, window.name).toBe(window.height);
    }
  });

  it('refuses a window whose pixels its scale does not divide, with the window named', () => {
    const [phone] = windowSpecs(['phoneUpright']);
    expect(() => frameWindow({ ...phone!, width: phone!.width + 1 })).toThrow(/phoneUpright/);
    expect(() => frameWindow({ ...phone!, deviceScale: undefined })).toThrow(/phoneUpright/);
  });
});

describe('the pairs of a run of the legs alone (--frames)', () => {
  it('rides the leg\'s two pairs where none is named', () => {
    expect(framePairs(null)).toEqual(REAL_FRAMES.pairs);
  });

  it('rides the pairs --pairs names, each of them, in the grid\'s order', () => {
    const [first, ...rest] = gatePairs();
    const last = rest[rest.length - 1]!;
    expect(framePairs(`${last},${first}`)).toEqual([first, last]);
    const other = gatePairs().find((p) => !REAL_FRAMES.pairs.includes(p))!;
    expect(framePairs(other)).toEqual([other]);
  });

  it('refuses a name that is no pair of the grid, and says the pairs', () => {
    expect(() => framePairs('wide-voice')).toThrow(/wide-voice/);
    expect(() => framePairs('wide-voice')).toThrow(new RegExp(gatePairs()[0]!));
  });
});

describe('the recorder of the page\'s frames', () => {
  it('keeps each frame\'s time, gap, screen and steps, reads the page and sends nothing', () => {
    const queue: ((t: number) => void)[] = [];
    let screen = 'title';
    let step: number | null = null;
    const page = {
      showcase: { screen: () => ({ id: screen }), clock: () => (step === null ? null : { step }) },
      __proofFrames: undefined as undefined | { frames: Frame[] },
    };
    const run = new Function('window', 'requestAnimationFrame', framesScript());
    run(page, (f: (t: number) => void) => { queue.push(f); });
    const frame = (t: number): void => { queue.shift()!(t); };
    frame(0);
    screen = hud; step = 0;
    frame(even);
    step = 1;
    frame(even + over);
    expect(page.__proofFrames!.frames).toEqual([[0, 0, 'title', -1], [even, even, hud, 0], [even + over, over, hud, 1]]);
    // One frame asked for at a time: the recorder is one callback of each picture, no timer and no event.
    expect(queue.length).toBe(1);
    expect(framesScript()).not.toMatch(/dispatchEvent|addEventListener|setInterval|setTimeout|postMessage/);
  });

  it('keeps a frame with no screen when the page\'s calls are not there yet', () => {
    const queue: ((t: number) => void)[] = [];
    const page = { __proofFrames: undefined as undefined | { frames: Frame[] } };
    new Function('window', 'requestAnimationFrame', framesScript())(page, (f: (t: number) => void) => { queue.push(f); });
    queue.shift()!(0);
    expect(page.__proofFrames!.frames).toEqual([[0, 0, '', -1]]);
  });
});

describe('the Pauses of a ride\'s frames', () => {
  it('finds none in a ride that never showed Pause, however long a frame was', () => {
    const frames = framesOf([[0, hud, 0], ...riding(0, hz), [over, hud, hz + 1], ...riding(hz + 1, hz * 2)]);
    expect(framePauses(frames, rules)).toEqual([]);
  });

  it('names a Pause of the ride\'s first second as that, with or without a long frame before it', () => {
    const early = Math.floor(hz / 8);
    const withStall = framesOf([[0, hud, 0], ...riding(0, early), [over, hud, early], [even, pauseId, early + 1]]);
    const without = framesOf([[0, hud, 0], ...riding(0, early), [even, pauseId, early + 1]]);
    for (const frames of [withStall, without]) {
      const pauses = framePauses(frames, rules);
      expect(pauses.length).toBe(1);
      expect(pauses[0]!.cause).toBe('first');
      expect(pauses[0]!.step).toBe(early + 1);
    }
    expect(framePauses(withStall, rules)[0]!.frameMs).toBe(over);
    expect(framePauses(without, rules)[0]!.frameMs).toBe(even);
  });

  it('names a Pause of mid-ride after a frame over the stall length as the stall\'s, and tells the frame', () => {
    const frames = framesOf([[0, hud, 0], ...riding(0, hz * 2), [over, hud, hz * 2], [even, pauseId, hz * 2 + 1]]);
    const pauses = framePauses(frames, rules);
    expect(pauses).toEqual([{ atMs: frames[frames.length - 1]![0], step: hz * 2 + 1, frameMs: over, early: false, cause: 'stall' }]);
  });

  it('names a Pause of mid-ride with no frame over the stall length before it as one without cause', () => {
    const atLength = framesOf([[0, hud, 0], ...riding(0, hz * 2), [stallMs, hud, hz * 2], [even, pauseId, hz * 2 + 1]]);
    const short = framesOf([[0, hud, 0], ...riding(0, hz * 2), [under, hud, hz * 2], [even, pauseId, hz * 2 + 1]]);
    expect(framePauses(atLength, rules)[0]!.cause).toBe('none');
    expect(framePauses(short, rules)[0]!.cause).toBe('none');
  });

  it('does not take a long frame further back than the frames it looks at for the cause', () => {
    const back = [[over, hud, hz * 2] as [number, string, number], ...riding(hz * 2, hz * 2 + REAL_FRAMES.before)];
    const frames = framesOf([[0, hud, 0], ...riding(0, hz * 2), ...back, [even, pauseId, hz * 2 + REAL_FRAMES.before + 1]]);
    expect(framePauses(frames, rules)[0]!.cause).toBe('none');
  });

  it('on a software card names a first-second Pause after a frame over the stall length as the stall\'s, and one without it as the first second\'s', () => {
    const early = Math.floor(hz / 8);
    const withStall = framesOf([[0, hud, 0], ...riding(0, early), [over, hud, early], [even, pauseId, early + 1]]);
    const without = framesOf([[0, hud, 0], ...riding(0, early), [even, pauseId, early + 1]]);
    expect(framePauses(withStall, { ...rules, software: true })[0]).toMatchObject({ cause: 'stall', early: true, step: early + 1 });
    expect(framePauses(without, { ...rules, software: true })[0]).toMatchObject({ cause: 'first', early: true });
    // A real card: the rulings whole.
    expect(framePauses(withStall, { ...rules, software: false })[0]).toMatchObject({ cause: 'first', early: true });
    // Mid-ride is read the same on either card.
    const mid = framesOf([[0, hud, 0], ...riding(0, hz * 2), [under, hud, hz * 2], [even, pauseId, hz * 2 + 1]]);
    expect(framePauses(mid, { ...rules, software: true })[0]).toMatchObject({ cause: 'none', early: false });
  });

  it('counts each Pause once, and a second after a Resume by itself', () => {
    const frames = framesOf([
      [0, hud, 0], ...riding(0, hz * 2), [over, hud, hz * 2], [even, pauseId, hz * 2 + 1], [even, pauseId, hz * 2 + 1], [even, pauseId, hz * 2 + 1],
      ...riding(hz * 2 + 1, hz * 3), [even, pauseId, hz * 3 + 1],
    ]);
    expect(framePauses(frames, rules).map((p) => p.cause)).toEqual(['stall', 'none']);
  });
});

describe('the leg\'s word', () => {
  const stall = { atMs: hz * 2 * even, step: hz * 2 + 1, frameMs: over, cause: 'stall' };
  const first = { atMs: over, step: 1, frameMs: over, cause: 'first' };
  const none = { atMs: hz * 2 * even, step: hz * 2 + 1, frameMs: even, cause: 'none' };
  const lost = { type: 'focusLost' };
  const base = { hz, stallMs, steps: hz * 3 };

  it('is green for a ride of the whole span with no Pause and no input of the rules', () => {
    const v = framesVerdict({ ...base, pauses: [], inputs: [] });
    expect(v).toMatchObject({ red: false, known: false, faults: [], counted: [], unsent: { focusLost: 0, pause: 0 } });
  });

  it('is red, and the known pause, by a Pause of the ride\'s first second alone', () => {
    const v = framesVerdict({ ...base, steps: 1, pauses: [first], inputs: [lost] });
    expect(v.red).toBe(true);
    expect(v.known).toBe(true);
    expect(v.faults.length).toBe(1);
    expect(v.faults[0]).toContain('first second');
  });

  it('is green with a mid-ride Pause after a measured stall, counted and named', () => {
    const v = framesVerdict({ ...base, pauses: [stall], inputs: [lost, { type: 'resume' }] });
    expect(v.red).toBe(false);
    expect(v.counted).toEqual([stall]);
    expect(v.unsent).toEqual({ focusLost: 1, pause: 0 });
  });

  it('is red, and not the known pause, by a Pause without cause', () => {
    const v = framesVerdict({ ...base, pauses: [none], inputs: [lost] });
    expect(v.red).toBe(true);
    expect(v.known).toBe(false);
    expect(v.faults[0]).toContain('no frame over the stall length');
    expect(framesVerdict({ ...base, pauses: [first, none], inputs: [lost] }).known).toBe(false);
  });

  it('is red by an input of the rules the proof did not send that no Pause seen stands for', () => {
    expect(framesVerdict({ ...base, pauses: [], inputs: [lost] }).red).toBe(true);
    expect(framesVerdict({ ...base, pauses: [], inputs: [{ type: 'pause' }] }).red).toBe(true);
    expect(framesVerdict({ ...base, pauses: [stall], inputs: [lost, { type: 'pause' }] }).faults.join(' ')).toContain('`pause`');
    // What the leg's own Resume and the ride's own steering give is not counted.
    expect(framesVerdict({ ...base, pauses: [], inputs: [{ type: 'steer' }, { type: 'resume' }] }).red).toBe(false);
  });

  it('is red by a Resume that did not leave Pause, by another fault of the page, and by a span that saw nothing', () => {
    expect(framesVerdict({ ...base, pauses: [stall], inputs: [lost], stuck: true }).red).toBe(true);
    const other = framesVerdict({ ...base, pauses: [], inputs: [], others: ['the page said: no'] });
    expect(other).toMatchObject({ red: true, known: false, faults: ['the page said: no'] });
    const blind = framesVerdict({ ...base, steps: hz - 1, pauses: [], inputs: [] });
    expect(blind.red).toBe(true);
    expect(blind.faults[0]).toContain('saw nothing');
    expect(framesVerdict({ ...base, steps: hz, pauses: [], inputs: [] }).red).toBe(false);
  });
});

describe('the leg\'s word on a software card', () => {
  const stall = { atMs: hz * 2 * even, step: hz * 2 + 1, frameMs: over, early: false, cause: 'stall' };
  const earlyStall = { atMs: over, step: 1, frameMs: over, early: true, cause: 'stall' };
  const none = { atMs: hz * 2 * even, step: hz * 2 + 1, frameMs: even, early: false, cause: 'none' };
  const lost = { type: 'focusLost' };
  const base = { hz, stallMs, steps: hz * 3, software: true };

  it('counts and names a Pause not left, and is not red by it; a real card is', () => {
    const v = framesVerdict({ ...base, pauses: [stall], inputs: [lost], stuck: true });
    expect(v.red).toBe(false);
    expect(v.named.join(' ')).toContain('did not leave Pause');
    expect(framesVerdict({ ...base, software: false, pauses: [stall], inputs: [lost], stuck: true }).red).toBe(true);
  });

  it('names a span the card\'s Pauses ate, and is not red by it; a span with no step is red', () => {
    const eaten = framesVerdict({ ...base, steps: hz - 1, pauses: [earlyStall], inputs: [lost] });
    expect(eaten.red).toBe(false);
    expect(eaten.counted).toEqual([earlyStall]);
    expect(eaten.named.join(' ')).toContain('saw nothing');
    expect(framesVerdict({ ...base, steps: 0, pauses: [earlyStall], inputs: [lost] }).red).toBe(true);
    expect(framesVerdict({ ...base, steps: hz - 1, pauses: [], inputs: [] }).red).toBe(true);
  });

  it('stays red by what no frame\'s length makes', () => {
    expect(framesVerdict({ ...base, pauses: [none], inputs: [lost] }).red).toBe(true);
    expect(framesVerdict({ ...base, pauses: [], inputs: [lost] }).red).toBe(true);
    expect(framesVerdict({ ...base, pauses: [stall], inputs: [lost, { type: 'pause' }] }).red).toBe(true);
    expect(framesVerdict({ ...base, pauses: [], inputs: [], others: ['the page said: no'] }).red).toBe(true);
  });
});

describe('the leg\'s line', () => {
  const leg = (more: object) => ({
    pair: REAL_FRAMES.pairs[0]!, input: 'keyboard', spanS: REAL_FRAMES.spanS, stallMs, steps: hz * 3, frames: hz * 3, rodeMs: REAL_FRAMES.spanS * 1000,
    longestMs: even, overStall: 0, pausedMs: 0, counted: [], unsent: { focusLost: 0, pause: 0 }, faults: [], red: false, known: false, ...more,
  });

  it('says GREEN for a green leg, on either tree', () => {
    for (const joins of [true, false]) {
      const line = framesLine(leg({}), joins);
      expect(line.startsWith(`playproof: FRAMES GREEN  ${REAL_FRAMES.pairs[0]}  `)).toBe(true);
      expect(line).not.toContain('named step');
    }
  });

  it('says RED on a tree that holds the cure, and the known pause as a named step on one that does not', () => {
    const red = leg({ red: true, known: true, faults: ['Pause laid with no press in the ride\'s first second'] });
    expect(framesLine(red, true)).toContain('FRAMES RED  ');
    expect(framesLine(red, true)).not.toContain('named step');
    const before = framesLine(red, false);
    expect(before).toContain('FRAMES red, the known pause  ');
    expect(before).toContain('a named step');
    expect(before).toContain(REAL_FRAMES.cure);
    expect(before).not.toMatch(/\bFAIL\b|\bRED\b/);
  });

  it('says a red that is not the known pause as red, never as the known pause', () => {
    const red = leg({ red: true, known: false, faults: ['Pause laid with no press and no frame over the stall length before it'] });
    expect(framesLine(red, false)).toContain('FRAMES red  ');
    expect(framesLine(red, false)).not.toContain('the known pause');
  });

  it('says what a software card\'s frames made as counted and named, and a first-second Pause among them as one', () => {
    const counted = [{ atMs: 1000, step: 2, frameMs: over, early: true, cause: 'stall' }];
    const line = framesLine(leg({ software: true, counted, named: ['Resume, pressed more than once by the device, did not leave Pause by the span\'s end'] }), true);
    expect(line).toContain('step 2, in the first second, the frame');
    expect(line).toContain('a software card');
    expect(line).toContain('did not leave Pause');
    expect(framesLine(leg({ counted }), true)).not.toContain('a software card');
  });

  // The lead's ruling of Dec 3, 2026, 9:56 PM MT, bound (a): never a bare green on a software card.
  it('never says a bare GREEN on a software card: the line says the first-second rule was NOT JUDGED', () => {
    for (const more of [{}, { named: [] }, { counted: [{ atMs: 1000, step: 2, frameMs: over, early: true, cause: 'stall' }] }]) {
      for (const joins of [true, false]) {
        const line = framesLine(leg({ software: true, ...more }), joins);
        expect(line.startsWith(`playproof: FRAMES ${framesGreen(true)}  `)).toBe(true);
        expect(line.startsWith('playproof: FRAMES GREEN  ')).toBe(false);
        expect(line).toContain('NOT JUDGED');
        expect(line).toContain(FIRST_SECOND.notJudged);
        expect(line).toContain('UNKNOWN');
      }
    }
    expect(framesGreen(true)).toContain('NOT JUDGED');
    expect(framesGreen(false)).toBe('GREEN');
    expect(framesLine(leg({}), true)).not.toContain('NOT JUDGED');
  });

  it('writes into the leg\'s record whether the first-second rule was judged', () => {
    const read = { hz, stallMs, steps: hz * 3, pauses: [], inputs: [] };
    expect(framesVerdict({ ...read, software: true }).firstSecond).toBe(FIRST_SECOND.notJudged);
    expect(framesVerdict({ ...read, software: false }).firstSecond).toBe(FIRST_SECOND.judged);
    expect(framesVerdict(read).firstSecond).toBe(FIRST_SECOND.judged);
    expect(FIRST_SECOND.notJudged).toMatch(/^NOT JUDGED/);
  });

  it('says in the gate\'s own line how many legs are green, and that a software card did not judge the first second', () => {
    expect(framesOfGate([{}, {}])).toBe('');
    const soft = framesOfGate([{}, { frames: { red: false, firstSecond: FIRST_SECOND.notJudged } }, { frames: { red: true, firstSecond: FIRST_SECOND.notJudged } }]);
    expect(soft).toContain('1 of 2 green');
    expect(soft).toContain(FIRST_SECOND.notJudged);
    const real = framesOfGate([{ frames: { red: false, firstSecond: FIRST_SECOND.judged } }]);
    expect(real).toContain('1 of 1 green');
    expect(real).not.toContain('NOT JUDGED');
    // A record made before the word was written says nothing of the first second: never read as judged.
    expect(framesOfGate([{ frames: { red: false } }])).toContain('NOT JUDGED');
  });

  it('names each counted Pause with its time, its step and its frame, and a leg that never rode by its fault alone', () => {
    const counted = [{ atMs: 4000, step: hz * 2, frameMs: over, cause: 'stall' }];
    expect(framesLine(leg({ counted }), true)).toContain(`step ${hz * 2}, the frame ${Math.round(over)} ms`);
    const never = { pair: REAL_FRAMES.pairs[1]!, input: 'touch', spanS: REAL_FRAMES.spanS, stallMs, faults: ['no ride began'], red: true, known: false };
    const line = framesLine(never, true);
    expect(line).toContain('| no ride began');
    expect(line).not.toContain('steps in');
  });
});
