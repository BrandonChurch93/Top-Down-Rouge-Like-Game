// THE CONTROLLER SHAKES (a player's fault ruled by the lead, sa72 (A): "controller vibration does nothing"; the
// app's builder's row of Dec 10, 2026, 8:07 PM MT; the red beside this file is the seventh floor reader's
// tests/app/setting-shown-is-read.test.ts: the row of Settings looked live and no code read it).
//
// THE PLAN. game-plan/GAME-PLAN-settings.md l.53, `gamepad_vibration`: "Enables controller rumble on hits, boss
// slams, chest opens and evolutions; inactive when hardware has no haptics." l.18: "Every setting takes effect
// immediately without restarting a run." game-plan/BALANCE-feel.md l.530: "Enables controller rumble on hits,
// chests, and boss slams". game-plan/SOUND.md l.259 (row M012): "when the hit is of class Heavy (20%) or
// Crushing (35%), such as a boss slam".
//
// WHAT IS HELD HERE, under Node, with no page and no controller: src/app/inputs/rumble.ts, which says from a
// step's events and the setting which shake is asked, how strong and how long, and asks it of a controller's
// own actuator. Each of the four kinds asks a shake; Off asks none; a controller with no haptics is asked
// nothing and nothing is thrown.
// NOT HELD HERE: that a controller in a hand shakes, and how it feels (a built page with a real controller
// alone shows it; none can be ridden here). NO NUMBER IS TYPED, there or here: a strength is a row of the
// camera's shake as a share of the camera's ceiling, a length the camera's decay (src/data), and this file
// holds the rows of a hit on the knight to the camera's own reader, class by class.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { RUMBLE_KINDS, RUMBLE_SETTING, padToShake, rumbleKind, rumbleOf, rumbleRow, rumbleShake, rumbler, shakePad } from '../../src/app/inputs/rumble';
import type { RumbleKind, Shake } from '../../src/app/inputs/rumble';
import { proseNumber, settings } from '../../src/data/index';
import { riderHitShakeL, shakeNumbers } from '../../src/scenes/level/kinds';
import { ticksOf } from '../../src/sim/contract/index';
import type { SimEvent } from '../../src/sim/contract/index';
import { READS_FILES_MS } from '../ui/fit/patience';

/** The limit of a test of this file: it rides no loop and reads no pack. */
const TEST_MS = READS_FILES_MS;
/** Whole thousandths in a second: a unit, as the Gamepad API counts a length. */
const MS_PER_S = 1000;
const KINDS: RumbleKind[] = [...RUMBLE_KINDS];
/** The classes of a hit on the knight (src/sim/contract/types.ts, DamageClass). */
const CLASSES = ['Graze', 'Hit', 'Heavy', 'Crushing'] as const;
const at = (tick: number, body: Record<string, unknown>): SimEvent => ({ ...body, tick }) as unknown as SimEvent;
/** One event of each kind the plan names, as the rules send it (src/sim/contract/events.ts). */
const riderHit = (cls: string, tick = 0): SimEvent => at(tick, { type: 'riderHit', class: cls, raw: 1, taken: 1, attack: 'a', from: 0 });
const SAMPLES: Record<RumbleKind, (tick?: number) => SimEvent> = {
  hit: (tick = 0) => riderHit('Hit', tick),
  bossSlam: (tick = 0) => riderHit('Crushing', tick),
  chestOpen: (tick = 0) => at(tick, { type: 'chestOpened', id: 1, count: 1 }),
  evolution: (tick = 0) => at(tick, { type: 'evolved', item: 'a', into: 'b' }),
};
/** Events of a ride that are none of the four. */
const OTHERS: SimEvent[] = [
  at(0, { type: 'enemyHit', id: 1, weapon: null, amount: 1, crit: false, pos: { x: 0, y: 0 } }),
  at(0, { type: 'enemyKilled', id: 1, body: 'a', form: 'small', weapon: null, credit: true, pos: { x: 0, y: 0 } }),
  at(0, { type: 'handOpened', handNo: 1, cards: [] }),
  at(0, { type: 'chestDropped', id: 1, source: 'elite', pos: { x: 0, y: 0 } }),
  at(0, { type: 'riderHealed', amount: 1, source: 'a' }),
];
/** The shake of a kind's sample, as the file says it. */
const shakeOf = (kind: RumbleKind): Shake => rumbleShake(SAMPLES[kind]())!;

/** A controller whose actuator notes what it is asked. */
function padWith(play?: (...asked: unknown[]) => unknown): { pad: { connected: boolean; vibrationActuator: { playEffect: (...asked: unknown[]) => unknown } }; asked: unknown[][] } {
  const asked: unknown[][] = [];
  return { pad: { connected: true, vibrationActuator: { playEffect: (...a: unknown[]) => { asked.push(a); return play === undefined ? Promise.resolve('complete') : play(...a); } } }, asked };
}

describe('the controller\'s shake: which is asked', () => {
  it('reads the setting the plan names, a setting of the game', () => {
    expect(Object.keys(settings)).toContain(RUMBLE_SETTING);
  }, TEST_MS);

  it('the four kinds of the plan, each with a strength in the actuator\'s range and a length', () => {
    expect([...KINDS].sort()).toEqual(['bossSlam', 'chestOpen', 'evolution', 'hit']);
    for (const kind of KINDS) {
      const shake = rumbleShake(SAMPLES[kind]());
      expect(shake, kind).not.toBeNull();
      expect(shake!.kind, kind).toBe(kind);
      expect(shake!.strength, kind).toBeGreaterThan(0);
      expect(shake!.strength, kind).toBeLessThanOrEqual(proseNumber('camera_shake_trauma_max'));
      expect(shake!.seconds, kind).toBeGreaterThan(0);
    }
  }, TEST_MS);

  it('a hit on the knight shakes the controller by the row the camera shakes by, class by class, as a share of the camera\'s ceiling, for the camera\'s decay', () => {
    const n = shakeNumbers();
    for (const cls of CLASSES) {
      const event = riderHit(cls);
      expect(proseNumber(rumbleRow(event)!), cls).toBe(riderHitShakeL(n, cls));
      const shake = rumbleShake(event)!;
      expect(shake.strength, cls).toBe(Math.min(riderHitShakeL(n, cls) / n.maxL, n.traumaMax));
      expect(shake.seconds, cls).toBe(n.decayS);
    }
    // The heavier the class, the stronger, and never weaker.
    const strengths = CLASSES.map((cls) => rumbleShake(riderHit(cls))!.strength);
    expect([...strengths].sort((a, b) => a - b)).toEqual(strengths);
    expect(strengths[0]).toBeLessThan(strengths[strengths.length - 1]!);
  }, TEST_MS);

  it('a chest opening and an evolution read the row of a plain hit on the knight (the working pick of a row), for the same length', () => {
    const plain = rumbleShake(riderHit('Hit'))!;
    for (const kind of ['chestOpen', 'evolution'] as const) {
      expect(rumbleRow(SAMPLES[kind]()), kind).toBe(rumbleRow(riderHit('Hit')));
      expect(shakeOf(kind), kind).toEqual({ ...plain, kind });
    }
  }, TEST_MS);

  it.each(KINDS)('%s asks a shake, of its row\'s strength and length', (kind) => {
    const event = SAMPLES[kind]();
    expect(rumbleKind(event)).toBe(kind);
    expect(rumbleOf([event], true)).toEqual(shakeOf(kind));
    // Among events that ask none, the same.
    expect(rumbleOf([...OTHERS, event, ...OTHERS], true)).toEqual(shakeOf(kind));
  }, TEST_MS);

  it('a hit on the knight is a hit by its class, and a boss slam where the class is Heavy or Crushing (SOUND.md l.259)', () => {
    expect(rumbleKind(riderHit('Graze'))).toBe('hit');
    expect(rumbleKind(riderHit('Hit'))).toBe('hit');
    expect(rumbleKind(riderHit('Heavy'))).toBe('bossSlam');
    expect(rumbleKind(riderHit('Crushing'))).toBe('bossSlam');
  }, TEST_MS);

  it('what is none of the four asks none, and a step with no event asks none', () => {
    for (const event of OTHERS) expect(rumbleKind(event), event.type).toBeNull();
    expect(rumbleOf(OTHERS, true)).toBeNull();
    expect(rumbleOf([], true)).toBeNull();
  }, TEST_MS);

  it.each(KINDS)('Off asks none: %s', (kind) => {
    expect(rumbleOf([SAMPLES[kind]()], false)).toBeNull();
  }, TEST_MS);

  it('two kinds in one step ask one shake, the stronger', () => {
    const strongest = [...KINDS].sort((a, b) => shakeOf(b).strength - shakeOf(a).strength)[0]!;
    const all = KINDS.map((kind) => SAMPLES[kind]());
    expect(rumbleOf(all, true)).toEqual(shakeOf(strongest));
    expect(rumbleOf([...all].reverse(), true)).toEqual(shakeOf(strongest));
  }, TEST_MS);
});

describe('the controller\'s shake: asked of the controller', () => {
  it('the actuator is asked once, for both motors at the strength, at once, for the length in thousandths', () => {
    for (const kind of KINDS) {
      const { pad, asked } = padWith();
      expect(shakePad(pad, shakeOf(kind)), kind).toBe(true);
      expect(asked, kind).toEqual([['dual-rumble', { startDelay: 0, duration: shakeOf(kind).seconds * MS_PER_S, weakMagnitude: shakeOf(kind).strength, strongMagnitude: shakeOf(kind).strength }]]);
    }
  }, TEST_MS);

  it('no shake asked: the actuator is asked nothing', () => {
    const { pad, asked } = padWith();
    expect(shakePad(pad, null)).toBe(false);
    expect(asked).toEqual([]);
  }, TEST_MS);

  it('no haptics asks none and throws nothing: no controller, none attached, no actuator, an actuator that cannot play', () => {
    const shake = shakeOf(KINDS[0]!);
    expect(shakePad(undefined, shake)).toBe(false);
    expect(shakePad(null, shake)).toBe(false);
    expect(shakePad({ connected: true }, shake)).toBe(false);
    expect(shakePad({ connected: true, vibrationActuator: null }, shake)).toBe(false);
    expect(shakePad({ connected: true, vibrationActuator: {} }, shake)).toBe(false);
    const gone = padWith();
    expect(shakePad({ ...gone.pad, connected: false }, shake)).toBe(false);
    expect(gone.asked).toEqual([]);
  }, TEST_MS);

  it('an actuator that throws, or whose answer is a refusal, throws nothing here', async () => {
    const shake = shakeOf(KINDS[0]!);
    const throws = padWith(() => { throw new Error('no such effect'); });
    expect(() => shakePad(throws.pad, shake)).not.toThrow();
    expect(shakePad(throws.pad, shake)).toBe(false);
    const refuses = padWith(() => Promise.reject(new Error('not allowed')));
    expect(shakePad(refuses.pad, shake)).toBe(true);
    // The refusal is heard and let go: the run of these tests fails on one left unheard.
    await new Promise<void>((done) => { setTimeout(done, 0); });
  }, TEST_MS);

  it('the controller asked is the first attached one of the browser\'s list, as the page reads its buttons', () => {
    const [a, b] = [padWith().pad, padWith().pad];
    expect(padToShake([null, { ...a, connected: false }, b, a])).toBe(b);
    expect(padToShake([null, null])).toBeNull();
    expect(padToShake([])).toBeNull();
  }, TEST_MS);
});

describe('the controller\'s shake, step by step (the page\'s one call)', () => {
  const [weak, strong] = [...KINDS].sort((a, b) => shakeOf(a).strength - shakeOf(b).strength).filter((_, i, list) => i === 0 || i === list.length - 1) as [RumbleKind, RumbleKind];

  it('each kind shakes the controller attached; Off shakes none, and On again shakes at the next step (l.18: at once)', () => {
    for (const kind of KINDS) {
      const { pad, asked } = padWith();
      const step = rumbler();
      expect(step([SAMPLES[kind](0)], true, [pad]), kind).toEqual(shakeOf(kind));
      expect(asked.length, kind).toBe(1);
      const later = ticksOf(shakeOf(kind).seconds) + 1;
      expect(step([SAMPLES[kind](later)], false, [pad]), `${kind}, Off`).toBeNull();
      expect(asked.length, `${kind}, Off`).toBe(1);
      expect(step([SAMPLES[kind](later + 1)], true, [pad]), `${kind}, On again`).toEqual(shakeOf(kind));
      expect(asked.length, `${kind}, On again`).toBe(2);
    }
  }, TEST_MS);

  it('with no controller, or one with no haptics, each step asks none and throws nothing', () => {
    const step = rumbler();
    for (const kind of KINDS) {
      expect(() => step([SAMPLES[kind](0)], true, [])).not.toThrow();
      expect(step([SAMPLES[kind](0)], true, []), kind).toBeNull();
      expect(step([SAMPLES[kind](0)], true, [null, { connected: true }]), kind).toBeNull();
    }
  }, TEST_MS);

  it('a weaker shake does not cut short a stronger one still running; when that has run out it is asked; a stronger cuts in at once', () => {
    expect(shakeOf(weak).strength).toBeLessThan(shakeOf(strong).strength);
    const { pad, asked } = padWith();
    const step = rumbler();
    const runs = ticksOf(shakeOf(strong).seconds);
    expect(step([SAMPLES[strong](0)], true, [pad])).toEqual(shakeOf(strong));
    expect(step([SAMPLES[weak](runs - 1)], true, [pad]), 'while the strong one runs').toBeNull();
    expect(asked.length).toBe(1);
    expect(step([SAMPLES[weak](runs)], true, [pad]), 'when the strong one has run out').toEqual(shakeOf(weak));
    expect(step([SAMPLES[strong](runs + 1)], true, [pad]), 'a stronger one over a weaker').toEqual(shakeOf(strong));
    expect(asked.length).toBe(3);
  }, TEST_MS);
});
