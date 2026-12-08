// The word of the player's `flashing` on the list (game-plan/GAME-PLAN-settings.md l.36, l.96, l.97; the
// lead's order of Dec 3, 2026, 12:10 PM MT): `on`, as before the word: a hit body flashes and the knight
// has his pulse; `reduced`: the knight has no flash and carries the capped pulse's bit (FLAG.hitTint) for
// the same ticks (the manager's BUILD-31, 2 (b)), an enemy's flash flag stays (its painter lays the gentle
// tint by the same word of the sink); `off`: no flash flag on any body and no capped pulse.
// Every length is read from the data by its name; the state is the scene's demo state.
import { describe, expect, it } from 'vitest';
import { proseNumber, settingWord } from '../../../src/data/index';
import { ticksOf } from '../../../src/sim/contract/index';
import type { SimEvent, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { FLAG, FLASHING, FLASHING_WORDS, hitFlashColour, riderFlashS, isKnight } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { ALPHA } from '../../../src/scenes/level/standin-style';
import { DRAW_TABLE } from '../../../src/scenes/level/table';
import { PHASE_1_WINDOWS, aspectOf, copy, recorder } from './run';
import type { Part } from './run';

const PULSE = ticksOf(proseNumber('flash_hit_pulse_s'));
/** A run of ticks that outlasts the pulse. */
const LONG = PULSE * 3;
const ENEMY_FLASH = ticksOf(proseNumber('HitFlash_s'));

function begin(word?: string | null): { model: SceneModel; state: State } {
  const model = new SceneModel();
  if (word !== undefined) model.setFlashing(word);
  return { model, state: demoScene(aspectOf(PHASE_1_WINDOWS[0])).state };
}
/** One more tick of the rules with these events, and the list of a picture of it. */
function step(model: SceneModel, state: State, events: SimEvent[] = []): DrawItem[] {
  state.clock.tick++;
  for (const e of events) e.tick = state.clock.tick;
  model.tick(state, events);
  return copy(model.list(state, 0));
}
const riderOf = (list: DrawItem[]): DrawItem => list.find(isKnight)!;
const hit = (state: State): SimEvent => ({ type: 'riderHit', tick: state.clock.tick, class: 'Hit', raw: state.rider.maxHp, taken: state.rider.hp, attack: 'a test', from: -1 });
/** The rider's two bits at the tick of a hit and at each tick after it, `ticks` long. */
function riderRun(word: string | null | undefined, ticks: number): { flash: boolean[]; tint: boolean[]; hitAt: (number | undefined)[] } {
  const { model, state } = begin(word);
  const out = { flash: [] as boolean[], tint: [] as boolean[], hitAt: [] as (number | undefined)[] };
  for (let n = 0; n < ticks; n++) {
    const r = riderOf(step(model, state, n === 0 ? [hit(state)] : []));
    out.flash.push((r.flags & FLAG.flash) !== 0);
    out.tint.push((r.flags & FLAG.hitTint) !== 0);
    out.hitAt.push(r.hitAt);
  }
  return out;
}
/** Whether a living body that a weapon hit carries the flash at the tick of the hit and at each tick after it. */
function enemyRun(word: string | null | undefined, ticks: number): boolean[] {
  const { model, state } = begin(word);
  const body = state.enemies.find((e) => !e.gone && e.hp > 0)!;
  const out: boolean[] = [];
  for (let n = 0; n < ticks; n++) {
    const events: SimEvent[] = n === 0 ? [{ type: 'enemyHit', tick: state.clock.tick, id: body.id, weapon: state.meta.start.loadout.starter, amount: 1, crit: false, pos: { ...body.pos } }] : [];
    const it = step(model, state, events).find((i) => i.kind === 'enemy' && i.id === body.id)!;
    out.push((it.flags & FLAG.flash) !== 0);
  }
  return out;
}

describe('the word of the player\'s flashing on the list', () => {
  it('names the setting\'s three words, the first the data\'s start, and reads the pulse\'s length by its name', () => {
    expect(FLASHING.on).toBe(settingWord('flashing'));
    expect(new Set(FLASHING_WORDS).size).toBe(FLASHING_WORDS.length);
    expect(FLASHING_WORDS).toEqual([FLASHING.on, FLASHING.reduced, FLASHING.off]);
    expect(riderFlashS()).toBe(proseNumber('flash_hit_pulse_s'));
    // The lengths the tests below tell apart are lengths, and not the same one.
    expect(PULSE).toBeGreaterThan(0);
    expect(ENEMY_FLASH).toBeGreaterThan(0);
    // The tint's bit is one bit, and no other flag of the scene holds it.
    expect(FLAG.hitTint & (FLAG.hitTint - 1)).toBe(0);
    for (const [name, bit] of Object.entries(FLAG)) if (name !== 'hitTint') expect(bit & FLAG.hitTint).toBe(0);
  });

  it('on, and with no word handed, and with the word taken back: the knight\'s pulse for flash_hit_pulse_s and no capped pulse (RED CONTROL of the two below)', () => {
    const ticks = LONG;
    for (const word of [FLASHING.on, undefined, null]) {
      const got = riderRun(word, ticks);
      expect(got.flash, String(word)).toEqual(got.flash.map((_, n) => n < PULSE));
      expect(got.tint.some(Boolean), String(word)).toBe(false);
    }
    expect(enemyRun(FLASHING.on, ENEMY_FLASH * 2)).toEqual(Array.from({ length: ENEMY_FLASH * 2 }, (_, n) => n < ENEMY_FLASH));
  });

  it('reduced: the knight has no flash and the capped pulse\'s bit for flash_hit_pulse_s from the tick of the hit, to the tick; an enemy\'s flash stays', () => {
    const ticks = LONG;
    const got = riderRun(FLASHING.reduced, ticks);
    expect(got.flash.some(Boolean)).toBe(false);
    expect(got.tint).toEqual(got.tint.map((_, n) => n < PULSE));
    // The same ticks the flash stands where the word is on.
    expect(got.tint).toEqual(riderRun(FLASHING.on, ticks).flash);
    // No bit before any hit.
    const { model, state } = begin(FLASHING.reduced);
    expect(riderOf(step(model, state)).flags & FLAG.hitTint).toBe(0);
    // A second hit inside it: it runs whole from that hit.
    const seen: boolean[] = [];
    for (let n = 0; n < LONG; n++) seen.push((riderOf(step(model, state, n === 0 || n === PULSE - 1 ? [hit(state)] : [])).flags & FLAG.hitTint) !== 0);
    expect(seen).toEqual(seen.map((_, n) => n < PULSE - 1 + PULSE));
    expect(enemyRun(FLASHING.reduced, ENEMY_FLASH * 2)).toEqual(enemyRun(FLASHING.on, ENEMY_FLASH * 2));
  });

  it('off: no flash flag on any body and no capped pulse; the knight\'s hit stays on his item for his outline', () => {
    const got = riderRun(FLASHING.off, LONG);
    expect(got.flash.some(Boolean)).toBe(false);
    expect(got.tint.some(Boolean)).toBe(false);
    expect(got.hitAt.every((t) => t !== undefined)).toBe(true);
    expect(enemyRun(FLASHING.off, ENEMY_FLASH * 2).some(Boolean)).toBe(false);
    // Every item of a picture right after a hit of the knight and of a body: none carries the flash.
    const { model, state } = begin(FLASHING.off);
    const body = state.enemies.find((e) => !e.gone && e.hp > 0)!;
    const list = step(model, state, [hit(state), { type: 'enemyHit', tick: state.clock.tick, id: body.id, weapon: state.meta.start.loadout.starter, amount: 1, crit: false, pos: { ...body.pos } }]);
    expect(list.filter((it) => (it.kind === 'enemy' || it.kind === 'rider') && (it.flags & (FLAG.flash | FLAG.hitTint)) !== 0)).toEqual([]);
  });

  it('takes the word from the next picture, either way, and throws by name on a word that is none of the three', () => {
    const { model, state } = begin(FLASHING.on);
    expect(riderOf(step(model, state, [hit(state)])).flags & FLAG.flash).toBe(FLAG.flash);
    model.setFlashing(FLASHING.reduced);
    let r = riderOf(copy(model.list(state, 0)));
    expect([r.flags & FLAG.flash, r.flags & FLAG.hitTint]).toEqual([0, FLAG.hitTint]);
    model.setFlashing(FLASHING.off);
    r = riderOf(copy(model.list(state, 0)));
    expect(r.flags & (FLAG.flash | FLAG.hitTint)).toBe(0);
    model.setFlashing(null);
    expect(riderOf(copy(model.list(state, 0))).flags & FLAG.flash).toBe(FLAG.flash);
    expect(() => model.setFlashing(`${FLASHING.on}.other`)).toThrow(/flashing/);
    expect(() => model.setFlashing('')).toThrow(/flashing/);
  });
  it('ends by the gate\'s ticks where the world stands: the knight\'s pulse, his capped pulse and a body\'s flash last their own length under a prompt, and stay while the gate stands too (RED CONTROL)', () => {
    // One more step of the game with the world held: the gate's tick goes on, the world's stands (src/sim: a
    // closed gate; game-plan/GAME-PLAN-settings.md l.96, l.97 give the pulse a length in seconds and no clock).
    // The scene is told of a held step or is not (`told`): the count is the state's own either way.
    const held = (model: SceneModel, state: State, told: boolean): DrawItem[] => {
      state.run.gateTick++;
      if (told) model.tick(state, []);
      return copy(model.list(state, 0));
    };
    for (const told of [true, false]) for (const [word, bit] of [[FLASHING.on, FLAG.flash], [FLASHING.reduced, FLAG.hitTint]] as const) {
      const { model, state } = begin(word);
      const body = state.enemies.find((e) => !e.gone && e.hp > 0)!;
      const bodyOf = (list: DrawItem[]): DrawItem => list.find((i) => i.kind === 'enemy' && i.id === body.id && i.windPart !== true)!;
      const first = step(model, state, [hit(state), { type: 'enemyHit', tick: state.clock.tick, id: body.id, weapon: state.meta.start.loadout.starter, amount: 1, crit: false, pos: { ...body.pos } }]);
      expect(riderOf(first).flags & bit, word).toBe(bit);
      expect(bodyOf(first).flags & FLAG.flash, word).toBe(FLAG.flash);
      // RED CONTROL: the world and the gate both stand (a picture asked again): both stay, however often.
      const world = state.clock.tick;
      for (let n = 0; n < LONG; n++) {
        const again = copy(model.list(state, 0));
        expect(riderOf(again).flags & bit, word).toBe(bit);
        expect(bodyOf(again).flags & FLAG.flash, word).toBe(FLAG.flash);
      }
      // The world stands and the gate goes on: each ends after its own length, to the tick.
      const rider: boolean[] = [true];
      const enemy: boolean[] = [true];
      for (let n = 1; n < LONG + ENEMY_FLASH; n++) {
        const list = held(model, state, told);
        rider.push((riderOf(list).flags & bit) !== 0);
        enemy.push((bodyOf(list).flags & FLAG.flash) !== 0);
      }
      expect(state.clock.tick).toBe(world);
      expect(rider, word).toEqual(rider.map((_, n) => n < PULSE));
      expect(enemy, word).toEqual(enemy.map((_, n) => n < ENEMY_FLASH));
      // The world goes on again: nothing comes back, and the next hit runs whole by the world's ticks.
      state.run.gateTick++;
      const on = step(model, state);
      expect([riderOf(on).flags & bit, bodyOf(on).flags & FLAG.flash], word).toEqual([0, 0]);
      const next: boolean[] = [];
      for (let n = 0; n < LONG; n++) next.push((riderOf(step(model, state, n === 0 ? [hit(state)] : [])).flags & bit) !== 0);
      expect(next, word).toEqual(next.map((_, n) => n < PULSE));
    }
  });

  it('ends at a rise: the pulse of the hit that felled him, and his capped pulse, are gone at the tick he rises; the hit\'s tick stays on his item (RED CONTROL: with no rise the bit stands at that tick)', () => {
    // The pulse is longer than one tick: the tick after the hit is inside it.
    expect(PULSE).toBeGreaterThan(1);
    for (const [word, bit] of [[FLASHING.on, FLAG.flash], [FLASHING.reduced, FLAG.hitTint]] as const) {
      for (const rises of [false, true]) {
        const { model, state } = begin(word);
        const felled = riderOf(step(model, state, [hit(state)]));
        expect(felled.flags & bit, word).toBe(bit);
        const next = riderOf(step(model, state, rises ? [{ type: 'revived', tick: state.clock.tick }] : []));
        expect(next.flags & bit, `${word}, a rise: ${rises}`).toBe(rises ? 0 : bit);
        expect(next.hitAt).toBe(felled.hitAt);
        // A hit after the rise has its whole pulse again.
        const again: boolean[] = [];
        for (let n = 0; n < LONG; n++) again.push((riderOf(step(model, state, n === 0 ? [hit(state)] : [])).flags & bit) !== 0);
        expect(again, word).toEqual(again.map((_, n) => n < PULSE));
      }
    }
  });

  it('the scene\'s stand-in of a hit body by the word: white on (RED CONTROL), its own colours a little thinner under reduced, as if not hit under off', () => {
    const { model, state } = begin(FLASHING.on);
    const body = state.enemies.find((e) => !e.gone && e.hp > 0)!;
    const events: SimEvent[] = [{ type: 'enemyHit', tick: state.clock.tick, id: body.id, weapon: state.meta.start.loadout.starter, amount: 1, crit: false, pos: { ...body.pos } }];
    const hitItem = step(model, state, events).find((i) => i.kind === 'enemy' && i.id === body.id)!;
    expect(hitItem.flags & FLAG.flash).toBe(FLAG.flash);
    const laid = (it: DrawItem, word?: string): Part[] => {
      const rec = recorder();
      DRAW_TABLE.enemy.parts({ ...it }, word === undefined ? rec.sink : { ...rec.sink, flashing: word });
      return rec.parts;
    };
    const plain = laid({ ...hitItem, flags: hitItem.flags & ~FLAG.flash });
    // the pulse's colour is the data's (kit/addenda/047; kinds.ts, hitFlashColour)
    const white = (parts: Part[]): number => parts.filter((p) => p.colour === hitFlashColour()).length;
    // The body's own colours hold no part in the flash's colour, so the count below is the flash's.
    expect(white(plain)).toBe(0);
    for (const word of [FLASHING.on, undefined]) expect(white(laid(hitItem, word)), String(word)).toBeGreaterThan(0);
    const gentle = laid(hitItem, FLASHING.reduced);
    expect(white(gentle)).toBe(0);
    expect(gentle.map((p) => ({ ...p, alpha: 0 }))).toEqual(plain.map((p) => ({ ...p, alpha: 0 })));
    expect(gentle.length).toBeGreaterThan(0);
    // Thinner by the stand-in's one share, wherever the body's own parts are laid whole.
    expect(ALPHA.hitTint).toBeLessThan(1);
    expect(gentle.some((p, n) => p.alpha !== plain[n]!.alpha)).toBe(true);
    for (const [n, p] of gentle.entries()) expect([plain[n]!.alpha, plain[n]!.alpha * ALPHA.hitTint]).toContain(p.alpha);
    // Off: a flag that came all the same is not drawn.
    expect(laid(hitItem, FLASHING.off)).toEqual(plain);
  });
});
