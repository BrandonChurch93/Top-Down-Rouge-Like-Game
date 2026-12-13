// The Powder-Badger's stronger form (src/world/bodies/big/badger.ts, STRONGER and PLAIN; game-plan/boss-cards/
// LA1-borderland-keep.md l.75, l.90 and l.99; the approved picture is EN9-3): the item says it by its picture.
// The keys that hold the one great barrel (his arrival, the wind-up of the Great Barrel) and the keys of his run
// from it; frame by frame a picture the book lacks is the plain form's. Every number is read by name from the
// part, the kit or the code.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { WorldItem, WorldSink } from '../../../../src/contracts/world';
import { bossCards } from '../../../../src/data';
import { bombardierKit } from '../../../../src/sim/boss/bombardier';
import { buildData } from '../../../../src/sim/contract/data';
import { ticksOf } from '../../../../src/sim/contract/ticks';
import { FLAG } from '../../../../src/world/index';
import { stepHz } from '../../../../src/world/bodies/plan';
import { SHADOW_FRAME } from '../../../../src/world/bodies/regular';
import type { FrameBook } from '../../../../src/world/bodies/regular';
import { BADGER_PART, PLAIN, STRONGER, badgerBody, strongerBadgerKey } from '../../../../src/world/bodies/big/badger';
import { STRONGER_PICTURE, attackOf } from '../../../../src/world/bodies/big/big';
import type { BigMoment, BigPose } from '../../../../src/world/bodies/big/big';
import { bigPainter } from '../../../../src/world/bodies/big/painter';
import { bossRunPoseRate, codeMotionOfBig, landOf, partKeys } from '../../../../src/world/bodies/big/plan';
import { partReach, partWholeTopL } from '../../../../src/world/bodies/big/top';
import { wholePart } from '../../../../src/world/bodies/big/whole-part.mjs';

const P = BADGER_PART;
const body = badgerBody();
const clips = body.clips;
const times = clips.times;
const keys = partKeys(P).clips;
const kit = bombardierKit(buildData(), landOf(body.id));
const T0 = 1000;
const at = (over: Partial<BigMoment> = {}): BigMoment => ({ id: 0, open: false, speed: 0, ...over });
const strong = (over: Partial<BigMoment> = {}): BigMoment => at({ picture: STRONGER_PICTURE, ...over });
const pose = (m: BigMoment, now: number): BigPose => body.poseAt!(m, now);
/** The poses a state shows from one tick to another, each frame once, in order. */
function shown(m: BigMoment, from: number, to: number): BigPose[] {
  const out: BigPose[] = [];
  for (let now = from; now < to; now++) {
    const p = pose(m, now);
    if (out[out.length - 1]?.frame !== p.frame) out.push(p);
  }
  return out;
}
const named = (clip: string) => Array.from({ length: keys[clip]! }, (_, k) => `${clip}-${k + 1}`);
/**
 * The count a cell of his card's table begins with (game-plan/boss-cards/LA1-borderland-keep.md, the table under
 * his heading: a count, then a colon), read from the data made from the plan (src/data/boss-cards.json) by the
 * kit card's code and the column's name, and typed nowhere (the lead's gp247 (1)). Not a number where the card
 * holds no such row, no such column or no count at the cell's head.
 */
function cardCount(code: string, column: string): number {
  const card = (bossCards[`LA${landOf(body.id)}`] ?? []).find((c) => c.role === 'Bombardier');
  const row = card?.tables.flatMap((t) => t.rows).find((r) => r['Kit card']?.raw === code);
  return Number(/^\d+/.exec(row?.[column]?.raw ?? '')?.[0]);
}
const barrel = attackOf(clips, 'barrel')!;
const windup = ticksOf(kit.barrel.windupS);
/** The time one key of his run stands: the run's four at the gait Run (./plan.ts, bossRunPoseRate). */
const each = stepHz() / bossRunPoseRate();
const tell = (over: Partial<BigMoment> = {}): Partial<BigMoment> => ({ state: 'tell', stateSince: T0, until: T0 + barrel.tell.ticks, card: 'Bo4', ...over });

describe('the stronger Powder-Badger\'s keys', () => {
  it('holds a key of the stronger arrival for every key of the plain one, and a plain clip under each clip of the Great Barrel', () => {
    expect(STRONGER).toEqual({ entry: 'dreadentry' });
    for (const [plain, further] of Object.entries(STRONGER)) expect(keys[further], further).toBe(keys[plain]);
    expect(Object.keys(PLAIN).sort()).toEqual(['barrel-look', 'barrel-run', 'barrel-tell', 'barrel-turn']);
    for (const [further, plain] of Object.entries(PLAIN)) {
      expect(keys[further], further).toBeGreaterThan(0);
      expect(keys[plain], plain).toBeGreaterThan(0);
    }
    // the card's table, Bo4: its cell of the tell numbers the poses of the whole wind-up and lists them in a row: those
    // with the barrel, the turn, the running ("walk cycle at Run": ONE pose of the card, painted as a cycle, his walk's),
    // the look back. The keys of the three clips that are no cycle and one pose for each cycle are as many as the cell
    // says, read from the data.
    // PICK (the giants painter's, RULE 24; the lead's gp247 (1)): the sum is asked against the card; how the part splits
    // it among the tell, the turn and the look is the part's own (each is asked over 0 above), since the card numbers
    // the sum alone.
    // To undo: ask each of the three against a count of its own once the data carries one.
    const cycles = ['barrel-run'];
    expect(keys['barrel-tell']! + keys['barrel-turn']! + keys['barrel-look']! + cycles.length).toBe(cardCount('Bo4', 'Tell poses'));
    expect(keys['barrel-run']).toBe(keys.move);
    const all = Object.keys(partReach(P).keys);
    expect(all.filter(strongerBadgerKey).sort()).toEqual([...named('dreadentry'), ...named('barrel-tell'), ...named('barrel-turn'), ...named('barrel-run'), ...named('barrel-look')].sort());
    // red control: no key of the plain form is one
    for (const key of ['entry-1', 'ring-tell-1', 'rest-1', 'move-1', 'watch-1', 'death-1']) expect(strongerBadgerKey(key), key).toBe(false);
    // the plain form's top leaves them out: the great barrel on his back stands higher than the frame of kegs
    expect(partWholeTopL(P, (key) => !strongerBadgerKey(key))).toBeLessThan(partWholeTopL(P));
  });

  it('stands the barrel of the keys that set it down on the key\'s own ground point: keys.json names the barrel\'s columns for them', () => {
    const spec = JSON.parse(readFileSync(`assets-src/${P}/keys.json`, 'utf8')) as { stance: Record<string, [number, number]>; byBody: string[]; sheets: Record<string, string[]> };
    const index = JSON.parse(readFileSync(`assets-src/${P}/keys/index.json`, 'utf8')) as { keys: Record<string, { sheet: string; sheetBox: [number, number, number, number]; factor: number; stance: number }> };
    for (const key of ['barrel-tell-2', 'barrel-tell-3', 'barrel-tell-4']) {
      const [x0, x1] = spec.stance[key]!, k = index.keys[key]!, box = k.sheetBox;
      // the barrel stands at the right of the figure, on the side he faces: the columns are its BASE on the ground
      // (assets-src/body-la1-powder-badger/barrel-stance.py), so they end inside the figure, whose right edge is
      // the barrel's belly, and their middle lies right of the figure's
      expect(x1, key).toBeLessThanOrEqual(box[2]);
      expect(x0, key).toBeGreaterThan(box[0]);
      expect((x0 + x1) / 2, key).toBeGreaterThan((box[0] + box[2]) / 2);
      // and the middle of those columns is the column the cut stands on the foot
      expect(k.stance, key).toBeCloseTo(((x0 + x1) / 2 - box[0]) * k.factor, 0);
    }
    // he carries it in the first: that key stands by his boots
    expect(spec.stance['barrel-tell-1']).toBeUndefined();
    // every sheet of the stronger form is scaled by his body, and no sheet of the plain form is
    for (const [sheet, names] of Object.entries(spec.sheets)) expect(spec.byBody.includes(sheet), sheet).toBe(names.some((n) => n !== 'cal' && n !== 'unused' && strongerBadgerKey(n)));
  });
});

describe('the stronger Powder-Badger\'s poses', () => {
  it('arrives under the great barrel, key for key the plain arrival', () => {
    const entry = { state: 'entry', stateSince: T0, until: T0 + clips.entry.ticks };
    const plain = shown(at(entry), T0, T0 + clips.entry.ticks), further = shown(strong(entry), T0, T0 + clips.entry.ticks);
    expect(plain.map((p) => p.frame)).toEqual(named('entry'));
    expect(plain.every((p) => p.plain === undefined)).toBe(true);
    expect(further.map((p) => p.frame)).toEqual(named('dreadentry'));
    expect(further.map((p) => p.plain)).toEqual(named('entry'));
    // nothing but the key differs: the same clip, time, squash and lean, tick by tick
    for (let now = T0; now < T0 + clips.entry.ticks; now++) {
      const a = pose(at(entry), now), b = pose(strong(entry), now);
      expect({ ...b, frame: a.frame, plain: undefined }).toEqual({ ...a, plain: undefined });
    }
  });

  it('holds the barrel through the wind-up, which is the burn of the first of its fuses: unshoulders, sets it down, slaps the lid, the fuse takes, each for an equal share of it', () => {
    expect(barrel.tell.ticks).toBe(ticksOf(kit.barrel.tellS));
    // the set barrel is the effects' piece from the tick the wind-up ends, with one fuse burnt down: the wind-up is one fuse's time
    expect(windup).toBe(ticksOf(kit.barrel.markS));
    expect(windup * kit.barrel.marks).toBe(barrel.tell.ticks);
    const set = shown(strong(tell()), T0, T0 + windup);
    expect(set.map((p) => p.frame)).toEqual(named('barrel-tell'));
    expect(set.map((p) => p.plain)).toEqual(named('barrel-tell').map((_, k) => `ring-tell-${Math.min(k + 1, keys['ring-tell']!)}`));
    for (let k = 0; k < keys['barrel-tell']!; k++) {
      const from = Math.ceil((k * windup) / keys['barrel-tell']!);
      expect(pose(strong(tell()), T0 + from).frame, `key ${k + 1}`).toBe(`barrel-tell-${k + 1}`);
      if (from > 0) expect(pose(strong(tell()), T0 + from - 1).frame, `before key ${k + 1}`).toBe(`barrel-tell-${k}`);
    }
    // no key that holds the barrel is shown once the wind-up has ended
    for (let now = T0 + windup; now < T0 + barrel.tell.ticks; now++) for (const speed of [0, 1]) expect(pose(strong(tell({ speed })), now).frame.startsWith('barrel-tell-'), `at ${now}`).toBe(false);
  });

  it('turns as the wind-up ends, runs while the rules move him, and looks back where they stand him, breathing', () => {
    const turn = shown(strong(tell({ speed: 1 })), T0 + windup, T0 + windup + Math.ceil(each));
    expect(turn.map((p) => p.frame)).toEqual(['barrel-turn-1']);
    expect(turn[0]!.plain).toBe('move-1');
    const run = shown(strong(tell({ speed: 1 })), T0 + windup + Math.ceil(each), T0 + windup + Math.ceil(each) + Math.floor(keys['barrel-run']! * each));
    expect(run.map((p) => p.frame)).toEqual(named('barrel-run'));
    expect(run.map((p) => p.plain)).toEqual(named('move'));
    // the cycle goes round to the burst
    const all = shown(strong(tell({ speed: 1 })), T0 + windup + Math.ceil(each), T0 + barrel.tell.ticks).map((p) => p.frame);
    expect(all.length).toBeGreaterThan(keys['barrel-run']!);
    all.forEach((frame, k) => expect(frame, `step ${k}`).toBe(`barrel-run-${(k % keys['barrel-run']!) + 1}`));
    // stood by a wall: the look back, held, and it breathes
    const stood = strong(tell({ speed: 0 }));
    const look = shown(stood, T0 + windup + Math.ceil(each), T0 + barrel.tell.ticks);
    expect(look.map((p) => p.frame)).toEqual(['barrel-look-1']);
    expect(look[0]!.plain).toBe('watch-1');
    const breaths = new Set<number>();
    for (let now = T0 + windup + Math.ceil(each); now < T0 + barrel.tell.ticks; now++) breaths.add(pose(stood, now).squash);
    expect(breaths.size).toBeGreaterThan(times.hold);
    for (const squash of breaths) expect(Math.abs(squash)).toBeLessThanOrEqual(codeMotionOfBig().squashShare);
  });

  it('reads the tell\'s run from its end where the item says no first tick', () => {
    for (let now = T0; now < T0 + barrel.tell.ticks; now++) for (const speed of [0, 1]) {
      const whole = pose(strong(tell({ speed })), now), byEnd = pose(strong(tell({ speed, stateSince: undefined })), now);
      expect(byEnd.frame, `at ${now}`).toBe(whole.frame);
    }
  });

  it('looks back through the burst, then goes straight into the opening\'s first pose', () => {
    const ticks = Math.max(barrel.strike.ticks, 1);
    const strike = shown(strong({ state: 'strike', stateSince: T0, until: T0 + ticks, card: 'Bo4' }), T0, T0 + ticks);
    expect(strike.map((p) => p.frame)).toEqual(['barrel-look-1']);
    expect(strike[0]!.plain).toBe('watch-1');
    // "Recovery: none for the barrel": no time of its own
    expect(barrel.recovery.ticks).toBe(ticksOf(kit.barrel.recoveryS));
    expect(barrel.recovery.ticks).toBe(0);
    const rec = pose(strong({ state: 'recovery', stateSince: T0, until: T0, card: 'Bo4' }), T0);
    expect(rec.frame).toBe('cough-1');
    expect(rec.plain).toBeUndefined();
  });

  it('shows plain keys through a Great Barrel where the item does not say the stronger picture, never his rest', () => {
    const set = shown(at(tell()), T0, T0 + windup);
    expect(set.map((p) => p.frame)).toEqual([...new Set(named('barrel-tell').map((_, k) => `ring-tell-${Math.min(k + 1, keys['ring-tell']!)}`))]);
    expect(set.every((p) => p.plain === undefined)).toBe(true);
    expect(shown(at(tell({ speed: 1 })), T0 + windup, T0 + barrel.tell.ticks).every((p) => p.frame.startsWith('move-') && p.plain === undefined)).toBe(true);
    expect(shown(at(tell({ speed: 0 })), T0 + windup + Math.ceil(each), T0 + barrel.tell.ticks).map((p) => p.frame)).toEqual(['watch-1']);
  });

  it('is the plain form in every other pose: the three attacks, the rest, the walk, the opening, the stands and the death, tick by tick', () => {
    const states: [string, string | undefined, number, boolean][] = [
      ['rest', undefined, clips.rest.ticks, false], ['start', undefined, 4, false], ['opening', undefined, times.opening, true],
      ['windup', 'Bo1', clips.own!.windup!.clip.ticks, false], ['beat', undefined, clips.own!.beat!.clip.ticks, true], ['beat', undefined, 40, false],
      ['blasted', undefined, clips.own!.blasted!.clip.ticks, true], ['lost', 'Bo1', clips.own!.lost!.clip.ticks, false],
    ];
    for (const a of clips.attacks.filter((x) => x !== barrel)) for (const state of ['tell', 'strike', 'recovery'] as const) states.push([state, a.names[2], Math.max(a[state].ticks, 1), false]);
    for (const [state, card, ticks, open] of states) for (let now = T0; now < T0 + ticks; now++) {
      const m = { state, stateSince: T0, until: T0 + ticks, card, open };
      expect(pose(strong(m), now), `${state} ${card} at ${now}`).toEqual(pose(at(m), now));
    }
    for (let now = T0; now < T0 + Math.ceil(clips.move.ticks); now++) expect(pose(strong({ state: 'rest', stateSince: T0, until: T0 + 500, speed: 1 }), now)).toEqual(pose(at({ state: 'rest', stateSince: T0, until: T0 + 500, speed: 1 }), now));
    for (let now = T0; now < T0 + times.deathHitstop + times.deathFall; now++) expect(pose(strong({ deadAt: T0 }), now)).toEqual(pose(at({ deadAt: T0 }), now));
    // a key of the arrival shown in another clip stays the plain form's: the grin after a Keg Lob, the match relit in Hold Still
    const lob = attackOf(clips, 'lob')!;
    const grin = pose(strong({ state: 'recovery', stateSince: T0, until: T0 + lob.recovery.ticks, card: 'Bo1' }), T0 + lob.recovery.ticks - 1);
    expect(grin.frame).toBe(`entry-${keys.entry}`);
    expect(grin.plain).toBeUndefined();
    // the hitstop holds the stronger form's key, with its plain key under it
    const died = T0 + 2;
    expect(pose(strong({ ...tell(), deadAt: died }), died + 1)).toMatchObject({ frame: 'barrel-tell-1', plain: 'ring-tell-1', clip: 'hitstop' });
  });
});

describe('the stronger Powder-Badger\'s painter', () => {
  const part = wholePart(P) as { frames: { name: string }[] };   // with the stronger form's frames (further.json)
  const item = (over: Record<string, unknown>): WorldItem => ({ kind: 'enemy', id: 0, x: 3, y: 4, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look: body.id, form: 'boss', t: 0, value: 1, flags: FLAG.flash, speed: 0, ...over } as WorldItem);
  /** The frames the painter lays for the item at `now`, with a book that holds `held`. */
  const laid = (held: (name: string) => boolean, it: WorldItem, now: number): string[] => {
    const book: FrameBook = (name) => (held(name) ? { wL: 1, hL: 2, ax: 0.5, ay: 0.9 } : null);
    const out: string[] = [];
    bigPainter(body, book)(it, { now, add: () => { throw new Error('a painted body lays no stand-in shape'); }, picture: (frame: string) => { out.push(frame); }, shapeOf: (frame: string) => { out.push(`shape of ${frame}`); } } as unknown as WorldSink);
    return out;
  };
  const whole = new Set([SHADOW_FRAME, ...part.frames.map((f) => `${P}/${f.name}`)]);
  /** A pack made before the stronger form was painted: every frame of the plain form and none of the stronger form's. */
  const before = new Set([...whole].filter((name) => name === SHADOW_FRAME || !strongerBadgerKey(name.slice(P.length + 1).replace(/^edge-/, ''))));
  const strikeTicks = Math.max(barrel.strike.ticks, 1);
  const moments: [Record<string, unknown>, number][] = [
    [{ state: 'entry', stateSince: T0, until: T0 + clips.entry.ticks }, clips.entry.ticks],
    [{ ...tell({ speed: 1 }) }, barrel.tell.ticks],
    [{ ...tell({ speed: 0 }) }, barrel.tell.ticks],
    [{ state: 'strike', stateSince: T0, until: T0 + strikeTicks, card: 'Bo4' }, strikeTicks],
  ];

  it('lays the stronger form\'s key, its edge and its shape where the book holds them', () => {
    expect(before.size).toBeLessThan(whole.size);
    const seen = new Set<string>();
    for (const [m, ticks] of moments) for (let now = T0; now < T0 + ticks; now++) {
      const p = pose(strong(m as Partial<BigMoment>), now);
      expect(laid((name) => whole.has(name), item({ ...m, picture: STRONGER_PICTURE }), now), `${String(m['state'])} at ${now}`).toEqual([SHADOW_FRAME, `${P}/${p.frame}`, `${P}/edge-${p.frame}`, `shape of ${P}/${p.frame}`]);
      seen.add(p.frame);
    }
    // every key the stronger form alone shows was laid
    expect([...seen].filter(strongerBadgerKey).sort()).toEqual(Object.keys(partReach(P).keys).filter(strongerBadgerKey).sort());
  });

  it('lays the plain form\'s frame, frame by frame, where the book holds none of the stronger form\'s: the same frames an item of the plain picture lays', () => {
    for (const [m, ticks] of moments) for (let now = T0; now < T0 + ticks; now++) {
      const old = laid((name) => before.has(name), item({ ...m, picture: STRONGER_PICTURE }), now);
      expect(old, `${String(m['state'])} at ${now}`).toEqual(laid((name) => whole.has(name), item(m), now));
      expect(old).toHaveLength(4);
      for (const name of old) expect(strongerBadgerKey(name.replace('shape of ', '').slice(P.length + 1).replace(/^edge-/, '')), name).toBe(false);
    }
    // a book that holds one key of the stronger form and not the next shows each as it can
    const one = new Set([...before, `${P}/dreadentry-1`, `${P}/edge-dreadentry-1`]);
    const entry = { state: 'entry', stateSince: T0, until: T0 + clips.entry.ticks, picture: STRONGER_PICTURE };
    expect(laid((name) => one.has(name), item(entry), T0)[1]).toBe(`${P}/dreadentry-1`);
    expect(laid((name) => one.has(name), item(entry), T0 + clips.entry.ticks - 1)[1]).toBe(`${P}/entry-${keys.entry}`);
  });
});
