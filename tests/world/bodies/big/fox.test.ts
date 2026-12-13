// The Fox Plunder-Rider, land 1's Runner (src/world/bodies/big/fox.ts): the rider's layer over the galloping boar
// by the part's own saddle, the baked clips, his clips on the rules' own times, and what the big bodies' painter
// lays of two layers. Every number here is read by name from the data, from the kit or from the part.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { PART as SPRAY_PART } from '../../../../src/world/effects/steel';
import type { WorldItem, WorldSink } from '../../../../src/contracts/world';
import { bossCards } from '../../../../src/data';
import { runnerKit } from '../../../../src/sim/boss/runner';
import { buildData } from '../../../../src/sim/contract/data';
import { ticksOf } from '../../../../src/sim/contract/ticks';
import { FLAG } from '../../../../src/world/index';
import { GLASS } from '../../../../src/world/bodies/ice';
import { stepHz } from '../../../../src/world/bodies/plan';
import { SHADOW_FRAME } from '../../../../src/world/bodies/regular';
import type { FrameBook } from '../../../../src/world/bodies/regular';
import { attackOf, deathShares } from '../../../../src/world/bodies/big/big';
import type { BigMoment, BigPose } from '../../../../src/world/bodies/big/big';
import { FOX_PART, foxBody, saddleRiseL, saddlesOf } from '../../../../src/world/bodies/big/fox';
import { BODIES, FURTHER, LINES, TOPS, WAITING, bigTopL } from '../../../../src/world/bodies/big/index';
import { bigPainter } from '../../../../src/world/bodies/big/painter';
import { bigTimes, bossChargePoseRate, bossRunPoseRate, bossShadowShare, codeMotionOfBig, landOf, partKeys } from '../../../../src/world/bodies/big/plan';
import { read as readSaddles } from '../../../../src/world/bodies/big/saddles.mjs';
import keptSaddles from '../../../../src/world/bodies/big/saddles.json';
import { partWholeTopL } from '../../../../src/world/bodies/big/top';

/** The time a test that reads a carried file may take (the lead's rule of Dec 4, 2026, 1:22 AM MT): the runner's, no number of the game. */
const FILE_MS = 120_000;
const P = FOX_PART;
const body = foxBody();
const clips = body.clips;
const times = clips.times;
const motion = codeMotionOfBig();
const kit = runnerKit(buildData(), landOf(body.id));
const keys = partKeys(P).clips;
const saddles = saddlesOf(P);
const EPS = 1e-9;
const HALF = 1 / 2;
const T0 = 1000;
const at = (over: Partial<BigMoment> = {}): BigMoment => ({ id: 0, open: false, speed: kit.runLs, ...over });
const pose = (m: BigMoment, now: number): BigPose => body.poseAt!(m, now);
const named = (clip: string) => Array.from({ length: keys[clip]! }, (_, k) => `${clip}-${k + 1}`);
/**
 * The count a cell of his card's table begins with (game-plan/boss-cards/LA1-borderland-keep.md, the table under
 * his heading: a count, then a colon), read from the data made from the plan (src/data/boss-cards.json)
 * by the kit card's code and the column's name, and typed nowhere (the lead's gp247 (3) (b), row O3732). Not a
 * number where the card holds no such row, no such column or no count at the cell's head.
 */
function cardCount(code: string, column: string): number {
  const card = (bossCards[`LA${landOf(body.id)}`] ?? []).find((c) => c.role === 'Runner');
  const row = card?.tables.flatMap((t) => t.rows).find((r) => r['Kit card']?.raw === code);
  return Number(/^\d+/.exec(row?.[column]?.raw ?? '')?.[0]);
}
/** What a state shows from one tick to another, each once, in order: the key under, or the key over it where `over` is asked. */
function shown(m: BigMoment, from: number, to: number, over = false): string[] {
  const out: string[] = [];
  for (let now = from; now < to; now++) {
    const p = pose(m, now), f = over ? p.over?.frame ?? '' : p.frame;
    if (out[out.length - 1] !== f) out.push(f);
  }
  return out;
}
const state = (word: string, ticks: number, more: Partial<BigMoment> = {}): BigMoment => at({ state: word, stateSince: T0, until: T0 + ticks, ...more });
const caltrop = attackOf(clips, 'R1')!, flick = attackOf(clips, 'R2')!, gore = attackOf(clips, 'R3')!;
const open = ticksOf(kit.openingS);
const loop = Math.ceil(clips.move.ticks);

describe('the Fox Plunder-Rider\'s clips are timed by the rules\' kit', () => {
  it('reads the look, the radius, the shadow and the times of the data', () => {
    expect(body.id).toBe('enemy_la1_fox_plunder_rider');
    expect(body.radiusL).toBe(kit.bodyR);
    expect(body.shadowShare).toBe(bossShadowShare());
    expect(times).toEqual(bigTimes(landOf(body.id)));
    expect(clips.entry.ticks).toBe(keys.entry! * times.entryKey);
    expect(clips.rest.ticks).toBe(times.rest);
    expect(clips.flinch.ticks).toBe(times.flinch);
    expect(clips.deathKeys).toBe(keys.death);
    expect(clips.openKeys).toBe(keys.open);
  });
  it('gallops at the Run\'s poses a second, and in a burst at the Sprint\'s', () => {
    expect(clips.move.loop).toBe(true);
    expect(clips.move.starts).toHaveLength(keys.move!);
    expect(clips.move.ticks).toBeCloseTo((keys.move! * stepHz()) / bossRunPoseRate(), 9);
    const key = (speed: number, now: number) => pose(at({ state: 'run', speed }), now).frame;
    // one key of the gallop stands a step of its rate
    const stands = (speed: number): number => {
      let n = 0, most = 0, before = '';
      for (let now = 0; now < 4 * loop; now++) {
        const f = key(speed, now);
        n = f === before ? n + 1 : 1;
        before = f;
        most = Math.max(most, n);
      }
      return most;
    };
    expect(stands(kit.runLs)).toBe(Math.ceil(stepHz() / bossRunPoseRate()));
    expect(stands(kit.sprintLs)).toBe(Math.ceil(stepHz() / bossChargePoseRate()));
    expect(bossChargePoseRate()).toBeGreaterThan(bossRunPoseRate());
  });
  it('plays each card on its own times, under the three names the rules have for it', () => {
    for (const [a, card, code] of [[caltrop, kit.caltrop, 'R1'], [flick, kit.flick, 'R2'], [gore, kit.gore, 'R3']] as const) {
      expect(a.names).toEqual([a.names[0], card.name, code]);
      expect(a.tell.ticks).toBe(ticksOf(card.tellS));
    }
    expect(caltrop.prefix).toBe('rider-caltrop');
    expect(flick.prefix).toBe('rider-knife');
    expect(gore.prefix).toBe('gore');
    expect(flick.strike.ticks).toBe(ticksOf(kit.flick.strikeS));
    expect(flick.recovery.ticks).toBe(ticksOf(kit.flick.recoveryS));
    expect(gore.strike.ticks).toBe(ticksOf(kit.gore.travelS));
    // the impact from the tick the lane's leading edge is what is left of the travel
    expect(gore.strike.starts).toEqual([0, gore.strike.ticks - Math.round((gore.strike.ticks * kit.gore.leadingL) / kit.gore.longL)]);
    expect(gore.strike.starts[1]!).toBeGreaterThan(gore.strike.ticks * HALF);
  });
});

describe('the saddle', () => {
  it('keeps in saddles.json what the part\'s own layers.json and part.json hold now', () => {
    expect(keptSaddles).toEqual(readSaddles());
  }, FILE_MS);
  it('reads the part\'s own measures: the seat\'s move at each key of the boar, in L of the drawn length', () => {
    const layers = JSON.parse(readFileSync(`assets-src/${P}/layers.json`, 'utf8')) as { seat: number[]; saddle: Record<string, number[]>; over: string; under: string; ridePlay: number[] };
    const part = JSON.parse(readFileSync(`assets-src/${P}/part.json`, 'utf8')) as { size: { px: number; L: number } };
    expect(saddles.rider).toBe(layers.over);
    expect(saddles.mount).toBe(layers.under);
    expect(saddles.ride).toEqual(layers.ridePlay.map((n) => `${layers.over}-ride-${n}`));
    expect(Object.keys(saddles.down)).toEqual(named(layers.under));
    for (const [key, down] of Object.entries(saddles.down)) expect(down).toBeCloseTo(((layers.saddle[key]![1]! - layers.seat[1]!) * part.size.L) / part.size.px, 12);
    // the rider rides up and down: some key lifts him and some key lowers him
    expect(Math.min(...Object.values(saddles.down))).toBeLessThan(0);
    expect(Math.max(...Object.values(saddles.down))).toBeGreaterThan(0);
    expect(saddleRiseL(P)).toBe(-Math.min(...Object.values(saddles.down)));
  }, FILE_MS);
});

describe('two layers at the run', () => {
  it('lays the boar\'s keys of the gallop in their order, and over each the riding clip by the saddle of that key', () => {
    const run = at({ state: 'run' });
    const first = Array.from({ length: loop }, (_, now) => now).find((now) => pose(run, now).frame === 'move-1' && pose(run, now - 1).frame !== 'move-1')!;
    expect(shown(run, first, first + loop)).toEqual([...named('move'), 'move-1'].slice(0, shown(run, first, first + loop).length));
    expect(shown(run, first, first + Math.floor(clips.move.ticks))).toEqual(named('move'));
    // a rider key for each half of the boar's loop
    expect(shown(run, first, first + Math.floor(clips.move.ticks), true)).toEqual(saddles.ride);
    for (let now = 0; now < 2 * loop; now++) {
      const p = pose(run, now);
      expect(p.over).toEqual({ frame: saddles.ride[Number(p.frame.slice(p.frame.lastIndexOf('-') + 1)) <= keys.move! * HALF ? 0 : 1], dy: saddles.down[p.frame] });
      // the keys hold the trunk's rise and fall: the code adds no bob; he leans by the way he goes; a moment
      // that says no way leans the whole share as before, as going straight down, where he moves or says no
      // speed, and rides upright where he stands (O2633; the lead's ruling gp176; lean-way.test.ts holds the
      // lean way by way)
      expect(p.squash).toBe(0);
      expect(p.tilt).toBeGreaterThan(0);
      expect(p.tilt).toBe(pose({ ...run, way: Math.PI * HALF }, now).tilt);
      expect(pose({ ...run, speed: 0 }, now).tilt).toBe(0);
      expect(pose({ ...run, way: Math.PI * HALF }, now).tilt).toBeGreaterThan(0);
      expect(pose({ ...run, way: -Math.PI * HALF }, now).tilt).toBeLessThan(0);
      expect(p.alpha).toBe(1);
    }
  });
  it('rides the same in the bag\'s first tick, in a beat and where the item says no state', () => {
    for (const word of ['start', 'beat', undefined]) for (let now = T0; now < T0 + loop; now++) {
      expect(pose(at({ state: word, stateSince: T0, until: T0 }), now)).toEqual({ ...pose(at({ state: 'run' }), now), t: now - T0 });
    }
  });
  it('rests while running: the riding key, the glance back, the chest, evenly over the land\'s rest, the boar galloping on', () => {
    const rest = state('rest', times.rest), third = times.rest / (1 + keys['rider-rest']!);
    expect(shown(rest, T0, T0 + Math.floor(third), true).every((f) => saddles.ride.includes(f))).toBe(true);
    for (let k = 1; k <= keys['rider-rest']!; k++) expect(shown(rest, T0 + Math.ceil(k * third), T0 + Math.floor((k + 1) * third), true)).toEqual([`rider-rest-${k}`]);
    expect(new Set(shown(rest, T0, T0 + times.rest)).size).toBeGreaterThan(1);
    for (const f of shown(rest, T0, T0 + times.rest)) expect(named('move')).toContain(f);
  });
  it('tells Caltrop Spill and Knife Flick on the rider\'s layer: the card\'s keys in order, the last held to the tell\'s end, over the gallop', () => {
    for (const [a, code] of [[caltrop, 'R1'], [flick, 'R2']] as const) {
      const tell = state('tell', a.tell.ticks, { card: code });
      expect(shown(tell, T0, T0 + a.tell.ticks, true)).toEqual(named(`${a.prefix}-tell`));
      const last = a.tell.starts[a.tell.starts.length - 1]!;
      expect(shown(tell, T0 + Math.ceil(last), T0 + a.tell.ticks, true)).toEqual([`${a.prefix}-tell-${keys[`${a.prefix}-tell`]}`]);
      // the boar gallops on under the held key
      expect(new Set(shown(tell, T0 + Math.ceil(last), T0 + a.tell.ticks)).size).toBeGreaterThan(1);
      for (let now = T0; now < T0 + a.tell.ticks; now++) {
        const p = pose(tell, now);
        expect(named('move')).toContain(p.frame);
        expect(p.over!.dy).toBe(saddles.down[p.frame]);
      }
    }
  });
  it('throws and recovers the Knife Flick on the rider\'s layer, on the card\'s times', () => {
    expect(shown(state('strike', flick.strike.ticks, { card: 'R2' }), T0, T0 + flick.strike.ticks, true)).toEqual(named('rider-knife-strike'));
    expect(shown(state('recovery', flick.recovery.ticks, { card: 'R2' }), T0, T0 + flick.recovery.ticks, true)).toEqual(named('rider-knife-recovery'));
    // the scene's word for a recovery before the fight's own (R7 of kit/REQUESTS.md)
    expect(shown(state('recover', flick.recovery.ticks, { card: 'R2' }), T0, T0 + flick.recovery.ticks, true)).toEqual(named('rider-knife-recovery'));
  });
  it('rides on through a card it has no keys of (Cart Fishtail, the stronger form\'s): no key of another card\'s tell', () => {
    for (const word of ['tell', 'strike', 'recovery']) for (let now = T0; now < T0 + loop; now++) {
      const p = pose(state(word, loop, { card: 'R4' }), now);
      expect(named('move')).toContain(p.frame);
      expect(saddles.ride).toContain(p.over!.frame);
    }
  });
});

describe('the baked clips', () => {
  it('plays the entry\'s keys, each its key time, by the fight\'s own clock', () => {
    const entry = state('entry', clips.entry.ticks);
    expect(shown(entry, T0, T0 + clips.entry.ticks)).toEqual(named('entry'));
    for (let now = T0; now < T0 + clips.entry.ticks; now++) expect(pose(entry, now).over).toBeUndefined();
    // the tick he came on screen plays no second entry
    expect(pose(at({ state: 'run', since: T0 }), T0).clip).toBe('ride');
  });
  it('plants the boar for Wheel and Gore: the tell\'s keys, the charge and, at the lane\'s leading edge, the impact', () => {
    const tell = state('tell', gore.tell.ticks, { card: 'R3' });
    expect(shown(tell, T0, T0 + gore.tell.ticks)).toEqual(named('gore-tell'));
    const strike = state('strike', gore.strike.ticks, { card: 'R3' });
    expect(shown(strike, T0, T0 + gore.strike.ticks)).toEqual(named('gore-strike'));
    expect(shown(strike, T0, T0 + gore.strike.starts[1]!)).toEqual(['gore-strike-1']);
    for (let now = T0; now < T0 + gore.tell.ticks; now++) expect(pose(tell, now).over).toBeUndefined();
    for (let now = T0; now < T0 + gore.strike.ticks; now++) expect(pose(strike, now).over).toBeUndefined();
  });
  it('holds the opening pose through an opening the rules say no more of: breath out and breath in, from the first tick', () => {
    const o = state('opening', open, { open: true });
    expect(new Set(shown(o, T0, T0 + open))).toEqual(new Set(named('open')));
    for (let now = T0; now < T0 + open; now++) expect(pose(o, now).over).toBeUndefined();
  });
  it('leads into the opening on a word of its own: Wheel and Gore\'s recovery, and Head Off, each over the first half and no longer', () => {
    for (const [word, clip] of [['gored', 'gore-recovery'], ['shied', 'headoff']] as const) {
      const o = state(word, open, { open: true });
      expect(shown(o, T0, T0 + Math.floor(open * HALF))).toEqual(named(clip));
      for (let now = T0 + Math.ceil(open * HALF); now < T0 + open; now++) expect(named('open')).toContain(pose(o, now).frame);
      expect(new Set(shown(o, T0 + Math.ceil(open * HALF), T0 + open))).toEqual(new Set(named('open')));
    }
  });
  it('spills on a word of its own: the strike\'s key and the recovery\'s three, as many as his card gives each, on the rider\'s layer in their order through the rest that follows', () => {
    expect(keys['rider-caltrop-strike']).toBe(cardCount('R1', 'Strike poses'));
    expect(keys['rider-caltrop-recovery']).toBe(cardCount('R1', 'Recovery poses'));
    const rest = state('spilled', times.rest);
    expect(shown(rest, T0, T0 + times.rest, true)).toEqual([...named('rider-caltrop-strike'), ...named('rider-caltrop-recovery')]);
    for (let now = T0; now < T0 + times.rest; now++) expect(named('move')).toContain(pose(rest, now).frame);
  });
  it('rides for the gate: the fox points for one hold, then the gallop; through the gate, the last key', () => {
    const gate = at({ state: 'gate', stateSince: T0, until: T0, speed: kit.sprintLs });
    expect(shown(gate, T0, T0 + times.hold)).toEqual(['escape-1']);
    for (let now = T0 + times.hold; now < T0 + times.hold + 2 * loop; now++) {
      const p = pose(gate, now);
      expect(named('move')).toContain(p.frame);
      expect(saddles.ride).toContain(p.over!.frame);
    }
    expect(pose(at({ state: 'gone', stateSince: T0, until: T0 }), T0).frame).toBe(`escape-${keys.escape}`);
  });
  it('flinches by its three baked keys only where he stands, and by the code\'s recoil alone where he rides, in a tell and over the spill\'s keys', () => {
    // the spill's strike and recovery keep their keys through a hit (ENEMIES-bosses.md l.228; fox.ts, `spilled`)
    const spilt = state('spilled', times.rest);
    expect(shown({ ...spilt, hitAt: T0 }, T0, T0 + times.rest, true)).toEqual(shown(spilt, T0, T0 + times.rest, true));
    for (let now = T0; now < T0 + clips.flinch.ticks; now++) expect(pose({ ...spilt, hitAt: T0 }, now).clip).not.toBe('flinch');
    expect(pose({ ...spilt, hitAt: T0 }, T0 + 1).tilt).toBeLessThan(pose(spilt, T0 + 1).tilt);
    expect(pose({ ...spilt, hitAt: T0 }, T0 + 1).squash).toBeLessThan(pose(spilt, T0 + 1).squash);
    // RULED Dec 6, 2026 (the lead, 4:58 AM MT; working, a rendering choice): where he RIDES (the run, and a rest
    // ridden at the gallop) a hit recoils the rider's key as on spilled and the boar's gallop keys go on; the
    // flinch's three baked keys (the boar thrown up) play only where he STANDS (the item's speed 0, or none said).
    for (const word of ['run', 'rest', 'start']) {
      const ridden = state(word, times.rest), struck = { ...ridden, hitAt: T0 };
      expect(ridden.speed).toBeGreaterThan(0);
      expect(shown(struck, T0, T0 + clips.flinch.ticks), word).toEqual(shown(ridden, T0, T0 + clips.flinch.ticks));
      expect(shown(struck, T0, T0 + clips.flinch.ticks, true), word).toEqual(shown(ridden, T0, T0 + clips.flinch.ticks, true));
      for (let now = T0; now < T0 + clips.flinch.ticks; now++) expect(pose(struck, now).clip, word).not.toBe('flinch');
      expect(pose(struck, T0 + 1).tilt, word).toBeLessThan(pose(ridden, T0 + 1).tilt);
      expect(pose(struck, T0 + 1).squash, word).toBeLessThan(pose(ridden, T0 + 1).squash);
      expect(pose(struck, T0 + clips.flinch.ticks), word).toEqual(pose(ridden, T0 + clips.flinch.ticks));
      for (const stood of [state(word, times.rest, { speed: 0, hitAt: T0 }), state(word, times.rest, { speed: undefined, hitAt: T0 })]) {
        expect(shown(stood, T0, T0 + clips.flinch.ticks), word).toEqual(named('flinch'));
        expect(pose(stood, T0 + clips.flinch.ticks).clip, word).not.toBe('flinch');
      }
    }
    const tell = state('tell', flick.tell.ticks, { card: 'R2' });
    const plain = pose(tell, T0 + 1), hit = pose({ ...tell, hitAt: T0 }, T0 + 1);
    expect(hit.frame).toBe(plain.frame);
    expect(hit.over).toEqual(plain.over);
    expect(hit.tilt).toBeLessThan(plain.tilt);
    expect(hit.squash).toBeLessThan(plain.squash);
  });
  it('dies by its four keys inside the fall, the last fading through its own share, after a hitstop on the picture of the tick he died', () => {
    // PICK (the giants painter's, RULE 24; the lead's gp247 (3) (b), row O3732): the four of the name is read from the
    // data as the fall over a key's time (game-plan/ENEMIES-bosses.md l.231 gives a boss's death its keys, a key's time
    // each of the fall; his card, LA1-borderland-keep.md l.165, numbers as many): the data holds the two times and no
    // setting of the count itself.
    // To undo: take this expect out and turn the name to say every key the part names of his death.
    expect(keys.death).toBe(times.deathFall / times.deathKey);
    const run = at({ state: 'run' }), died = T0 + 7;
    const alive = pose(run, died), held = pose({ ...run, deadAt: died }, died + times.deathHitstop - 1);
    expect(held).toEqual({ ...alive, clip: 'hitstop', t: times.deathHitstop - 1 });
    const dead = at({ deadAt: T0 }), from = T0 + times.deathHitstop;
    expect(shown(dead, from, from + times.deathFall)).toEqual(named('death'));
    const [stand, fadeFrom] = deathShares(clips);
    expect(fadeFrom).toBe((keys.death! - 1) * stand);
    expect(pose(dead, from + fadeFrom).alpha).toBe(1);
    const mid = pose(dead, from + (fadeFrom + times.deathFall) * HALF);
    expect(mid.frame).toBe(`death-${keys.death}`);
    expect(mid.alpha).toBeGreaterThan(0);
    expect(mid.alpha).toBeLessThan(1);
    expect(pose(dead, from + times.deathFall).alpha).toBe(0);
    for (let now = from; now < from + times.deathFall; now++) expect(pose(dead, now).alpha - pose(dead, now + 1).alpha).toBeLessThan(HALF);
  });
});

/** Every state of a fight with its card, its length and whether he is open in it. */
const states = (): [string, string | undefined, number, boolean][] => {
  const out: [string, string | undefined, number, boolean][] = [
    ['entry', undefined, clips.entry.ticks, false], ['start', undefined, 4, false], ['run', undefined, loop, false], ['rest', undefined, times.rest, false],
    ['spilled', undefined, times.rest, false], ['opening', undefined, open, true], ['gored', undefined, open, true], ['shied', undefined, open, true],
    ['gate', undefined, times.hold + loop, false], ['gone', undefined, 1, false], ['beat', undefined, loop, false],
    ['tell', 'R1', caltrop.tell.ticks, false], ['tell', 'R2', flick.tell.ticks, false], ['strike', 'R2', flick.strike.ticks, false], ['recovery', 'R2', flick.recovery.ticks, false],
    ['tell', 'R3', gore.tell.ticks, false], ['strike', 'R3', gore.strike.ticks, false], ['tell', 'R4', loop, false],
  ];
  return out;
};
/** The painted keys no state shows: the escape's second key, "the boar's full Sprint", is the gallop itself (fox.ts). */
const NOT_LAID = ['escape-2'];
/** The painted keys that wait for a word of the rules (fox.ts, its head): shown on `gored`, `shied` and `spilled` alone. */
const WAIT = [...['gore-recovery', 'headoff', 'rider-caltrop-strike', 'rider-caltrop-recovery'].flatMap((c) => Array.from({ length: keys[c]! }, (_, k) => `${c}-${k + 1}`))];

describe('the Fox Plunder-Rider\'s painter', () => {
  const part = JSON.parse(readFileSync(`assets-src/${P}/part.json`, 'utf8')) as { frames: { name: string }[] };
  const held = new Set(part.frames.map((f) => `${P}/${f.name}`));
  held.add(SHADOW_FRAME);
  const item = (over: Record<string, unknown>): WorldItem => ({ kind: 'enemy', id: 0, x: 3, y: 4, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look: body.id, form: 'boss', t: 0, value: 1, flags: FLAG.flash, speed: kit.runLs, ...over } as WorldItem);

  it('asks only for frames the part holds through every state, and lays the shadow, each layer with its edge and each layer\'s shape of a hit', () => {
    const asked = new Set<string>();
    const book: FrameBook = (name) => { asked.add(name); return held.has(name) ? { wL: 1, hL: 2, ax: 0.5, ay: 0.9 } : null; };
    const paint = bigPainter(body, book);
    const lay = (it: WorldItem, now: number): number => {
      let n = 0;
      paint(it, { now, add: () => { throw new Error('a painted body lays no stand-in shape'); }, picture: () => { n += 1; }, shapeOf: () => { n += 1; } } as WorldSink);
      return n;
    };
    const waiting = new Set<string>();
    for (const [word, card, ticks, isOpen] of states()) for (let now = T0; now < T0 + ticks; now++) for (const hitAt of [undefined, T0]) {
      const it = item({ state: word, stateSince: T0, until: T0 + ticks, card, flags: FLAG.flash | (isOpen ? FLAG.open : 0), hitAt });
      const p = pose(at({ state: word, stateSince: T0, until: T0 + ticks, card, open: isOpen, hitAt }), now);
      // one key: the shadow, the key, its edge, its shape; two layers: the rider, his edge and his shape more;
      // and for each loose coin the key hangs (./fox-coins.test.ts): the coin, its edge, its shape
      const coins = saddles.coins?.at[p.over?.frame ?? p.frame]?.length ?? 0;
      expect(lay(it, now), `${word} ${card} at ${now}`).toBe((p.over ? 7 : 4) + 3 * coins);
      if (word === 'gored' || word === 'shied' || word === 'spilled') { waiting.add(p.frame); if (p.over) waiting.add(p.over.frame); }
    }
    // every state above is ridden (the item's speed the run's): no key of the flinch is asked in it, hit or not
    expect([...asked].filter((name) => name.startsWith(`${P}/flinch-`))).toEqual([]);
    // where he stands, a hit lays the flinch's own keys: one layer, the shadow, the key, its edge, its shape
    for (const word of ['run', 'rest', 'start']) for (let now = T0; now < T0 + clips.flinch.ticks; now++) {
      expect(lay(item({ state: word, stateSince: T0, until: T0 + times.rest, hitAt: T0, speed: 0 }), now), `${word} stood at ${now}`).toBe(4);
    }
    expect([...asked].filter((name) => name.startsWith(`${P}/flinch-`)).sort()).toEqual(named('flinch').map((k) => `${P}/${k}`));
    // alive he asks only for frames his part holds and for the pieces of the painted ice
    // TURNED on Dec 13, 2026 (row O3647, ./giants-in-ice.test.ts): beside his own frames the painter asks its book at
    // every draw whether it holds the pieces of the painted ice (src/world/bodies/ice.ts, glassStands; so the
    // bodies' painter of a regular asks it, src/world/bodies/regular.ts): they are the ice's part's, no key of his
    const ofIce = (name: string): boolean => name.startsWith(`${GLASS.part}/`);
    for (const name of asked) expect(held.has(name) || ofIce(name), name).toBe(true);
    for (let now = 0; now < times.deathHitstop + times.deathFall; now++) expect(lay(item({ deadAt: 0 }), now)).toBeGreaterThanOrEqual(4);
    expect(lay(item({ deadAt: 0 }), times.deathHitstop + times.deathFall)).toBe(0);
    // dead, beside his own: the pieces of the spray his death ends in, which are the effects' part's and are asked
    // of the book by the effects' own painter (./death-spray.test.ts; this book holds none, so none is laid here)
    const beside = [...asked].filter((name) => !held.has(name) && !ofIce(name));
    expect(beside.length).toBeGreaterThan(0);
    for (const name of beside) expect(name.startsWith(`${SPRAY_PART}/`), name).toBe(true);
    const painted = part.frames.map((f) => f.name).filter((n) => !n.startsWith('edge-'));
    expect(painted.filter((k) => !asked.has(`${P}/${k}`))).toEqual(NOT_LAID);
    // the list is not empty (so the loop over it, and the one of the next clause, ask a thing); how many it holds is the
    // part's own sum of four clips and is typed nowhere (the lead's gp247 (1))
    expect(WAIT.length).toBeGreaterThan(0);
    for (const k of WAIT) expect(waiting.has(k), k).toBe(true);
  }, FILE_MS);

  it('shows none of the waiting keys while the rules say only the words they say today', () => {
    const today = new Set<string>();
    for (const [word, card, ticks, isOpen] of states().filter(([w]) => w !== 'gored' && w !== 'shied' && w !== 'spilled')) for (let now = T0; now < T0 + ticks; now++) for (const hitAt of [undefined, T0]) {
      const p = pose(at({ state: word, stateSince: T0, until: T0 + ticks, card, open: isOpen, hitAt }), now);
      today.add(p.frame);
      if (p.over) today.add(p.over.frame);
    }
    for (const k of WAIT) expect(today.has(k), k).toBe(false);
  });

  it('hangs the rider on the boar\'s feet, moved by the saddle down the picture, mirrored with the facing', () => {
    const book: FrameBook = (name) => (held.has(name) ? { wL: 1, hL: 2, ax: 0.5, ay: 0.9 } : null);
    // the two layers alone: the loose coins behind them are held by fox-coins.test.ts
    const paint = bigPainter({ ...body, behind: undefined }, book);
    // he rides down the screen, so that the ride leans and the saddle is moved by a lean that is not nought (O2633)
    const way = Math.PI * HALF * HALF;
    for (const facing of [1, -1]) for (let now = 0; now < loop; now++) {
      const calls: { name: string; x: number; y: number; w: number; rot: number }[] = [];
      paint(item({ state: 'run', facing, flags: 0, moveAngle: way }), { now, add: () => undefined, picture: (name: string, x: number, y: number, w: number, _h: number, rot: number) => { calls.push({ name, x, y, w, rot }); } } as unknown as WorldSink);
      const p = pose(at({ state: 'run', way }), now);
      expect(p.tilt).toBeGreaterThan(0);
      expect(calls.map((c) => c.name)).toEqual([SHADOW_FRAME, `${P}/${p.frame}`, `${P}/edge-${p.frame}`, `${P}/${p.over!.frame}`, `${P}/edge-${p.over!.frame}`]);
      const [, under, , over, rim] = calls;
      expect(over!.x).toBeCloseTo(3 - p.over!.dy * Math.sin(p.tilt) * facing, 12);
      expect(over!.y).toBeCloseTo(4 + p.over!.dy * Math.cos(p.tilt), 12);
      expect([rim!.x, rim!.y]).toEqual([over!.x, over!.y]);
      expect(over!.rot).toBe(under!.rot);
      expect(Math.sign(over!.w)).toBe(facing);
      expect(over!.w).toBe(under!.w);
    }
  });

  it('never stands frozen longer than boss_max_still_s while he lives, and stays within the plan\'s squash and tilt, hit or not', () => {
    for (const [word, card, ticks, isOpen] of states()) {
      let still = 0, before = '';
      for (let now = T0; now < T0 + ticks; now++) {
        const m = at({ state: word, stateSince: T0, until: T0 + ticks, card, open: isOpen });
        const p = pose(m, now), said = `${p.frame} ${p.over?.frame} ${p.squash} ${p.tilt}`;
        still = said === before ? still + 1 : 0;
        before = said;
        expect(still, `${word} ${card}: ${p.frame} at ${now}`).toBeLessThanOrEqual(times.hold);
        for (const hitAt of [T0, now]) {
          const q = pose({ ...m, hitAt }, now);
          expect(Math.abs(q.squash), `${word} ${card} at ${now}`).toBeLessThanOrEqual(motion.squashShare + EPS);
          expect(Math.abs(q.tilt), `${word} ${card} at ${now}`).toBeLessThanOrEqual(motion.tiltRad + EPS);
        }
      }
    }
  });

  it('is the same body asked again', () => {
    expect(foxBody().clips).toEqual(clips);
  });
});

describe('his line, and his top', () => {
  // The pack la1 of agent/world-sheets-t51 f1b3788f (Dec 6, 2026, for T51) holds his part: he is the game's, and he
  // waits no more. His part holds no further picture: the pack owes every frame of it.
  it('is the game\'s: the pack on disk holds every frame of his part, his line is one of BODIES and of TOPS, and he does not wait', () => {
    const k = partKeys(P);
    const line = LINES.filter((l) => l.look === k.look && l.form === k.form);
    expect(line).toHaveLength(1);
    expect((JSON.parse(readFileSync('src/world/sheets/packs.json', 'utf8')) as { packs: string[] }).packs).toContain(line[0]!.pack);
    const held = new Set(Object.keys((JSON.parse(readFileSync(`public/assets/${line[0]!.pack}/pack.json`, 'utf8')) as { frames: Record<string, unknown> }).frames));
    const part = (JSON.parse(readFileSync(`assets-src/${P}/part.json`, 'utf8')) as { frames: { name: string }[] }).frames.map((f) => `${P}/${f.name}`);
    expect(part.length).toBeGreaterThan(0);
    expect(part.filter((f) => !held.has(f))).toEqual([]);
    expect(FURTHER.some((f) => f.look === k.look && f.form === k.form)).toBe(false);
    expect(WAITING.some((w) => w.look === k.look && w.form === k.form)).toBe(false);
    expect(BODIES.filter((l) => l.look === k.look && l.form === k.form)).toHaveLength(1);
    expect(TOPS.filter((t) => t.look === k.look && t.form === k.form)).toHaveLength(1);
    // the top the scene asks: every key with both limits whole and the saddle's highest rise over it (./index.ts, TOP_LINES)
    expect(bigTopL(k.look, k.form)).toBe(partWholeTopL(P) + saddleRiseL(P) * (1 + codeMotionOfBig().squashShare));
  });
  // Until Dec 13, 2026 this case was named `stands no higher than every key with both limits whole and the saddle's
  // highest rise over it`. That sum is asked to the figure in the case above (`bigTopL ... toBe`); the two lines
  // here ask that neither term of it is nothing, and the name says so (found by reading, O3694).
  it('has a top of two terms that both count: the highest key with both limits whole, and the saddle\'s highest rise, are each over 0', () => {
    expect(saddleRiseL(P)).toBeGreaterThan(0);
    expect(partWholeTopL(P)).toBeGreaterThan(0);
  });
});
