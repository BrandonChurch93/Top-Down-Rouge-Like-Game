// `way`, one optional number of the event `weaponFired` (T52; the scene's builder's need of Dec 6, 2026,
// 5:14 AM MT: "The event weaponFired carries pos and no way. For the Rune Stones' bounce (beat 'bounce') the
// effects' painter wants the stone's NEW way at the bounce; the scene says angle 0 until the event tells
// it"). The way a weapon's thing goes AFTER the beat, in radians as a sector's `dir`. Its maker writes it;
// the contract writes it on no event. Held here are the type (by tsc), the sentence beside the event, and
// that the words it leans on are the rules' own. The bed's watch of what a maker writes is held by
// tests/sim/integration/weapon-fired-way.test.ts.
// No number is typed: the bounds are the core's PI, and the plan's line is read from the plan.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { PI, atan2 } from '../../../src/core/math';
import { catalogue } from '../../../src/data/index';
import { WEAPON_BEATS, makeFixture } from '../../../src/sim/contract/index';
import type { SimEvent } from '../../../src/sim/contract/index';
import { readLimit } from '../integration/limits';

readLimit();

const ROOT = path.resolve(__dirname, '../../..');
/** The weapon whose stones bounce and the beat of a bounce (as tests/sim/contract/world-stone-ways.test.ts names them). */
const STONES = 'rune_stones';
const BOUNCE = 'bounce';
type Fired = Extract<SimEvent, { type: 'weaponFired' }>;

/** The comment that stands over the event's line, as one run of words. */
function sentenceOver(): string {
  const text = fs.readFileSync(path.join(ROOT, 'src/sim/contract/events.ts'), 'utf8');
  const at = text.indexOf('  | { type: \'weaponFired\';');
  expect(at, 'the line of weaponFired in src/sim/contract/events.ts').toBeGreaterThan(-1);
  const from = text.lastIndexOf('/**', at);
  return text.slice(from, at).replace(/^\s*\/?\*+\/?/gm, ' ').replace(/`/g, '').replace(/\s+/g, ' ').trim();
}

/** The numbers of the plan's lines of a file that hold every one of these words. */
function planLines(file: string, ...words: string[]): number[] {
  return fs.readFileSync(path.join(ROOT, file), 'utf8').split('\n')
    .map((text, i) => ({ text, line: i + 1 })).filter((row) => words.every((word) => row.text.includes(word))).map((row) => row.line);
}

/** A bounce of the stones at the rider's place, as its maker would send it, with the way given or none. */
function bounce(way?: number): Fired {
  const { state } = makeFixture();
  const fired: Fired = { type: 'weaponFired', tick: state.clock.tick, slot: 0, weapon: STONES, form: 'base', beat: BOUNCE, pos: { ...state.rider.pos } };
  if (way !== undefined) fired.way = way;
  return fired;
}

describe('weaponFired.way: the way a weapon\'s thing goes after the beat', () => {
  it('the words it leans on are the rules\' own: the stones are a weapon of the data and `bounce` a beat of a weapon', () => {
    expect(catalogue['Armoury and build IDs']!.order).toContain(STONES);
    const beats: readonly string[] = WEAPON_BEATS;
    expect(beats).toContain(BOUNCE);
  });

  it('the event takes a way, a number, and stands without one as before the word', () => {
    // A step down the screen and to the left: its way by the core's own atan2, the reading of a sector's dir.
    const { state } = makeFixture();
    const told = atan2(state.view.h, -state.view.w);
    expect(bounce(told).way).toBe(told);
    expect('way' in bounce()).toBe(false);
  });

  it('the way goes through ctx.emit as written, and an event without one gains none', () => {
    const { ctx } = makeFixture();
    const { tick: _a, ...withWay } = bounce(PI);
    const { tick: _b, ...without } = bounce();
    ctx.emit(withWay);
    ctx.emit(without);
    const sent = ctx.takeEvents().filter((e): e is Fired => e.type === 'weaponFired');
    expect(sent.length).toBe([withWay, without].length);
    expect(sent.map((e) => e.way)).toEqual([PI, undefined]);
    expect('way' in sent[sent.length - 1]!).toBe(false);
  });

  it('the sentence beside the event says what the way is, its unit, who writes it and on which beat, and what its absence says', () => {
    const said = sentenceOver();
    const line = planLines('game-plan/SOUND.md', 'Rune Stones', 'turns at the edge of the 10 L box round the knight');
    expect(line.length, 'the plan\'s line of the bounce').toBe(1);
    expect(said).toContain(`game-plan/SOUND.md l.${line[0]}`);
    for (const bound of [
      'way: the way the weapon\'s thing goes AFTER the beat',
      'in radians as a sector\'s dir',
      'from -PI to PI',
      'Its MAKER writes it',
      'the Rune Stones\' beat \'bounce\'',
      'the stone\'s NEW way',
      'Absent: no way is told, and a reader makes none up',
      'Nobody writes it in this cut',
    ]) expect(said, bound).toContain(bound);
  });
});
