// The Skull-Banner Warchief's stronger form (src/world/bodies/big/warchief.ts, STRONGER and PLAIN; standard.ts;
// game-plan/boss-cards/LA1-borderland-keep.md l.131 and l.153; the approved picture is EN10-2): the item says it
// by its picture. The keys that hold the three-tier standard (his arrival, the Muster Line) and the standard
// itself, planted; frame by frame a picture the book lacks is the plain form's. Every number is read by name
// from the part, the kit or the code.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { WorldItem, WorldSink } from '../../../../src/contracts/world';
import { bossCards } from '../../../../src/data';
import { warlordKit } from '../../../../src/sim/boss/warlord';
import { buildData } from '../../../../src/sim/contract/data';
import { ticksOf } from '../../../../src/sim/contract/ticks';
import { FLAG } from '../../../../src/world/index';
import { SHADOW_FRAME } from '../../../../src/world/bodies/regular';
import type { FrameBook } from '../../../../src/world/bodies/regular';
import { STRONGER_PICTURE, attackOf } from '../../../../src/world/bodies/big/big';
import type { BigMoment, BigPose } from '../../../../src/world/bodies/big/big';
import { bigPainter } from '../../../../src/world/bodies/big/painter';
import { landOf, partKeys } from '../../../../src/world/bodies/big/plan';
import { STANDARD_PART, standardBody, standardKeyAt, standardPainter, strongerStandardKey } from '../../../../src/world/bodies/big/standard';
import { partPaintedTopL, partReach, partWholeTopL } from '../../../../src/world/bodies/big/top';
import { groundOf, mark, reachOfFile } from '../../../../src/world/bodies/big/tops.mjs';
import { wholePart } from '../../../../src/world/bodies/big/whole-part.mjs';
import { PLAIN, STRONGER, WARCHIEF_PART, strongerKey, warchiefBody } from '../../../../src/world/bodies/big/warchief';

/** The time a test that reads a carried file may take (the lead's rule of Dec 4, 2026, 1:22 AM MT): the runner's, no number of the game. */
const FILE_MS = 120_000;
const P = WARCHIEF_PART, S = STANDARD_PART;
const body = warchiefBody();
const clips = body.clips;
const keys = partKeys(P).clips;
const kit = warlordKit(buildData(), landOf(body.id));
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
  const card = (bossCards[`LA${landOf(body.id)}`] ?? []).find((c) => c.role === 'Warlord');
  const row = card?.tables.flatMap((t) => t.rows).find((r) => r['Kit card']?.raw === code);
  return Number(/^\d+/.exec(row?.[column]?.raw ?? '')?.[0]);
}
const muster = attackOf(clips, 'muster')!;

interface Frame { name: string; file: string; anchor?: [number, number]; canvas?: string }
interface Part { size: { px: number; L: number }; anchor: [number, number]; frames: Frame[]; looks: { sets: Record<string, string[]> }[] }
interface Canvas { width: number; height: number; footX: number; footY: number }
interface Index { canvas: Canvas; keys: Record<string, { box: [number, number, number, number]; canvas?: Canvas }> }
interface Spec { canvases?: Record<string, Canvas>; reach?: Record<string, string> }
const read = <T>(part: string, file: string): T => JSON.parse(readFileSync(`assets-src/${part}/${file}`, 'utf8')) as T;
const clipOf = (key: string): string => key.slice(0, key.lastIndexOf('-'));

describe('the stronger Warchief\'s keys', () => {
  it('holds a key of the stronger arrival for every key of the plain one, and a plain clip under each clip of the Muster Line', () => {
    expect(STRONGER).toEqual({ entry: 'dreadentry' });
    for (const [plain, further] of Object.entries(STRONGER)) expect(keys[further], further).toBe(keys[plain]);
    expect(Object.keys(PLAIN).sort()).toEqual(['muster-strike', 'muster-tell']);
    for (const [further, plain] of Object.entries(PLAIN)) {
      expect(keys[further], further).toBeGreaterThan(0);
      expect(keys[plain], plain).toBeGreaterThan(0);
    }
    // the card's table, W4: as many keys of the tell and of the strike as its cells give poses, read from the data
    expect(keys['muster-tell']).toBe(cardCount('W4', 'Tell poses'));
    expect(keys['muster-strike']).toBe(cardCount('W4', 'Strike poses'));
    const all = Object.keys(partReach(P).keys);
    expect(all.filter(strongerKey).sort()).toEqual([...named('dreadentry'), ...named('muster-strike'), ...named('muster-tell')].sort());
    // red control: no key of the plain form is one
    for (const key of ['entry-1', 'roar-tell-1', 'rest-1', 'death-1']) expect(strongerKey(key), key).toBe(false);
  });

  it('stands every key on its canvas, none cut by it: a clip on a larger canvas of its own says so in the index, and its frames carry that canvas\'s foot where it is not the part\'s', () => {
    for (const name of [P, S]) {
      const part = wholePart(name) as Part, index = read<Index>(name, 'keys/index.json'), spec = read<Spec>(name, 'keys.json');
      expect(part.anchor).toEqual([index.canvas.footX, index.canvas.footY]);
      let larger = 0;
      for (const [key, k] of Object.entries(index.keys)) {
        const own = spec.canvases?.[clipOf(key)];
        expect(k.canvas, key).toEqual(own);
        const cv = own ?? index.canvas;
        const [x, y, w, h] = k.box;
        expect(x, key).toBeGreaterThan(0);
        expect(y, key).toBeGreaterThan(0);
        expect(x + w, key).toBeLessThan(cv.width);
        expect(y + h, key).toBeLessThan(cv.height);
        const moved = own !== undefined && (own.footX !== index.canvas.footX || own.footY !== index.canvas.footY);
        for (const f of part.frames.filter((g) => g.name === key || g.name === `edge-${key}`)) {
          expect(f.anchor, f.name).toEqual(moved ? [own.footX, own.footY] : undefined);
          expect(f.canvas, f.name).toBe(moved ? clipOf(key) : undefined);
          expect(groundOf(part, f), f.name).toEqual(moved ? [own.footX, own.footY] : part.anchor);
        }
        if (own) {
          larger += 1;
          // a larger canvas is for a clip the stronger form alone shows, or for a toppled key cut to the planted key's
          // reach (keys.json `reach`, cut-keys.py of the standard): no other key of the plain form moved
          expect((name === P ? strongerKey(key) : strongerStandardKey(key)) || spec.reach?.[key] !== undefined, key).toBe(true);
          expect(own.width >= index.canvas.width && own.height >= index.canvas.height, key).toBe(true);
        }
      }
      expect(larger, name).toBeGreaterThan(0);
    }
  });

  it('reads the top of a key on a canvas of its own from that canvas\'s foot, and tops.json stands on the parts as they are', () => {
    const part = wholePart(P) as Part, reach = partReach(P), perPx = part.size.L / part.size.px;
    const f = part.frames.find((g) => g.name === 'dreadentry-1')!, edge = part.frames.find((g) => g.name === 'edge-dreadentry-1')!;
    expect(f.anchor![1]).toBeGreaterThan(part.anchor[1]);
    const own = reachOfFile(process.cwd(), P, edge.file, groundOf(part, edge))!, wrong = reachOfFile(process.cwd(), P, edge.file, part.anchor)!;
    expect(own.topPx - wrong.topPx).toBe(f.anchor![1] - part.anchor[1]);
    expect(reach.keys['dreadentry-1']![0]![0]).toBeCloseTo(own.topPx * perPx, 5);
    // the three-tier standard lifted in his arrival is the part's highest frame
    expect(reach.topFrame).toBe('edge-dreadentry-1');
    expect(reach.topPx).toBe(own.topPx);
    for (const name of [P, S]) expect(mark(name), name).toBe(partReach(name).framesSha256);
  }, FILE_MS);
});

describe('the stronger Warchief\'s poses', () => {
  it('arrives with the three-tier standard, key for key the plain arrival, and holds it on the bag\'s first tick', () => {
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
    expect(pose(strong({ state: 'start', stateSince: T0 }), T0 + 3)).toMatchObject({ frame: `dreadentry-${keys.entry}`, plain: `entry-${keys.entry}` });
    expect(pose(at({ state: 'start', stateSince: T0 }), T0 + 3).frame).toBe(`entry-${keys.entry}`);
  });

  it('musters: the standard raised, swung back, swung down and held pointing, the point as the row marches, then the Roar\'s recovery; each key names the Roar\'s key under it', () => {
    expect(muster.tell.ticks).toBe(ticksOf(kit.muster.tellS));
    expect(muster.recovery.ticks).toBe(ticksOf(kit.muster.recoveryS));
    const tell = shown(strong({ state: 'tell', stateSince: T0, until: T0 + muster.tell.ticks, card: 'W4' }), T0, T0 + muster.tell.ticks);
    expect(tell.map((p) => p.frame)).toEqual(named('muster-tell'));
    expect(tell.map((p) => p.plain)).toEqual(named('muster-tell').map((_, k) => `roar-tell-${Math.min(k + 1, keys['roar-tell']!)}`));
    // the strike lasts as long as the row marches: its one key holds however long
    const march = 300;
    const strike = shown(strong({ state: 'strike', stateSince: T0, until: T0 + march, card: 'W4' }), T0, T0 + march);
    expect(strike.map((p) => p.frame)).toEqual(['muster-strike-1']);
    expect(strike[0]!.plain).toBe('roar-strike-1');
    const rec = shown(strong({ state: 'recovery', stateSince: T0, until: T0 + muster.recovery.ticks, card: 'W4' }), T0, T0 + muster.recovery.ticks);
    expect(rec.map((p) => p.frame)).toEqual(named('roar-rec'));
    expect(rec.every((p) => p.plain === undefined)).toBe(true);
  });

  it('shows the Roar\'s keys through a Muster Line where the item does not say the stronger picture, never his rest', () => {
    const tell = shown(at({ state: 'tell', stateSince: T0, until: T0 + muster.tell.ticks, card: 'W4' }), T0, T0 + muster.tell.ticks);
    expect(tell.map((p) => p.frame)).toEqual(named('roar-tell'));
    expect(shown(at({ state: 'strike', stateSince: T0, until: T0 + 300, card: 'W4' }), T0, T0 + 300).map((p) => p.frame)).toEqual(['roar-strike-1']);
    expect(shown(at({ state: 'recovery', stateSince: T0, until: T0 + muster.recovery.ticks, card: 'W4' }), T0, T0 + muster.recovery.ticks).map((p) => p.frame)).toEqual(named('roar-rec'));
    for (const p of tell) expect(p.plain).toBeUndefined();
  });

  it('is the plain form in every other pose: the three attacks, the rest, the walk, the opening, the raising and the death, tick by tick', () => {
    const states: [string, string | undefined, number][] = [['rest', undefined, clips.rest.ticks], ['opening', undefined, clips.times.opening], ['toBanner', undefined, 40], ['raise', undefined, 60]];
    for (const a of clips.attacks.filter((x) => x !== muster)) for (const state of ['tell', 'strike', 'recovery'] as const) states.push([state, a.names[2], Math.max(a[state].ticks, 1)]);
    for (const [state, card, ticks] of states) for (let now = T0; now < T0 + ticks; now++) {
      const m = { state, stateSince: T0, until: T0 + ticks, card, open: state === 'opening' || state === 'raise' };
      expect(pose(strong(m), now), `${state} ${card} at ${now}`).toEqual(pose(at(m), now));
    }
    // the walk, where he moves in his rest, to the standard's place and back (./warchief.test.ts), through a whole
    // turn of its keys: until Dec 13, 2026 the name said the walk and every moment asked here stood (O3693)
    for (const state of ['rest', 'toPlace', 'back']) for (let now = T0; now < T0 + Math.ceil(clips.move.ticks); now++) {
      const m = { state, stateSince: T0, until: T0, speed: 1 };
      expect([pose(at(m), now).frame.startsWith('move-'), pose(strong(m), now)], `${state}, walking, at ${now}`).toEqual([true, pose(at(m), now)]);
    }
    for (let now = T0; now < T0 + clips.times.deathHitstop + clips.times.deathFall; now++) expect(pose(strong({ deadAt: T0 }), now)).toEqual(pose(at({ deadAt: T0 }), now));
    // the hitstop holds the stronger arrival's key, with its plain key under it
    const died = T0 + 2, entry = { state: 'entry', stateSince: T0, until: T0 + clips.entry.ticks };
    expect(pose(strong({ ...entry, deadAt: died }), died + 1)).toMatchObject({ frame: 'dreadentry-1', plain: 'entry-1', clip: 'hitstop' });
  });
});

describe('the stronger Warchief\'s painter', () => {
  const part = wholePart(P) as Part;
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
  const before = new Set([...whole].filter((name) => name === SHADOW_FRAME || !strongerKey(name.slice(P.length + 1).replace(/^edge-/, ''))));
  const moments: [Record<string, unknown>, number][] = [
    [{ state: 'entry', stateSince: T0, until: T0 + clips.entry.ticks }, clips.entry.ticks],
    [{ state: 'start', stateSince: T0 }, 4],
    [{ state: 'tell', stateSince: T0, until: T0 + muster.tell.ticks, card: 'W4' }, muster.tell.ticks],
    [{ state: 'strike', stateSince: T0, until: T0 + 30, card: 'W4' }, 30],
    [{ state: 'recovery', stateSince: T0, until: T0 + muster.recovery.ticks, card: 'W4' }, muster.recovery.ticks],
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
    expect([...seen].filter(strongerKey).sort()).toEqual(Object.keys(partReach(P).keys).filter(strongerKey).sort());
  });

  it('lays the plain form\'s frame, frame by frame, where the book holds none of the stronger form\'s: the same frames an item of the plain picture lays', () => {
    for (const [m, ticks] of moments) for (let now = T0; now < T0 + ticks; now++) {
      const old = laid((name) => before.has(name), item({ ...m, picture: STRONGER_PICTURE }), now);
      expect(old, `${String(m['state'])} at ${now}`).toEqual(laid((name) => whole.has(name), item(m), now));
      expect(old).toHaveLength(4);
      for (const name of old) expect(strongerKey(name.replace('shape of ', '').slice(P.length + 1).replace(/^edge-/, '')), name).toBe(false);
    }
    // a book that holds one key of the stronger form and not the next shows each as it can
    const one = new Set([...before, `${P}/dreadentry-1`, `${P}/edge-dreadentry-1`]);
    const entry = { state: 'entry', stateSince: T0, until: T0 + clips.entry.ticks, picture: STRONGER_PICTURE };
    expect(laid((name) => one.has(name), item(entry), T0)[1]).toBe(`${P}/dreadentry-1`);
    expect(laid((name) => one.has(name), item(entry), T0 + clips.entry.ticks - 1)[1]).toBe(`${P}/entry-${keys.entry}`);
  });
});

describe('the stronger form\'s standard', () => {
  const standard = standardBody(S);
  const sKeys = partKeys(S).clips;
  const itemOf = (over: Record<string, unknown> = {}): WorldItem => ({ kind: 'enemy', id: 7, x: 3, y: 4, x2: 0, y2: 0, size: standard.radiusL, size2: 0, angle: 0, arc: 0, facing: 1, flags: 0, look: standard.id, form: 'part', ...over } as unknown as WorldItem);
  const laid = (held: (name: string) => boolean, it: WorldItem, now: number): string[] => {
    const book: FrameBook = (name) => (held(name) ? { wL: 2, hL: 4, ax: 0.5, ay: 0.875 } : null);
    const out: string[] = [];
    standardPainter(standard, book)(it, { now, picture: (frame: string) => { out.push(frame); }, shapeOf: (frame: string) => { out.push(`shape of ${frame}`); } } as unknown as WorldSink);
    return out;
  };

  it('holds the three-tier standard planted, key for key the plain ripple, and toppled', () => {
    expect(standard.stronger).toBe(true);
    expect(sKeys['dreadstand']).toBe(sKeys['stand']);
    expect(sKeys['dreadlie']).toBe(sKeys['lie']);
    for (const key of ['dreadstand-1', 'dreadlie-1']) expect(strongerStandardKey(key), key).toBe(true);
    for (const key of ['stand-1', 'lie-1']) expect(strongerStandardKey(key), key).toBe(false);
    // it stands taller than the plain standard, as on the approved picture
    const reach = partReach(S);
    expect(reach.keys['dreadstand-1']![0]![0]!).toBeGreaterThan(reach.keys['stand-1']![0]![0]!);
    expect(partPaintedTopL(S)).toBe(reach.topL);
    expect(partPaintedTopL(S, (key) => !strongerStandardKey(key))).toBe(Math.max(...Object.entries(reach.keys).filter(([key]) => !strongerStandardKey(key)).map(([, corners]) => corners[0]![0]!)));
    expect(partPaintedTopL(S, (key) => !strongerStandardKey(key))).toBeLessThan(reach.topL);
    expect(partWholeTopL(P, (key) => !strongerKey(key))).toBeLessThan(partWholeTopL(P));
  });

  it('ripples through the stronger keys where the item says the stronger picture, through the plain ones else, the same key of the ripple on the same tick', () => {
    const round = standard.ripple.length * standard.hold;
    for (let now = 0; now < round; now += Math.max(1, Math.floor(standard.hold / 2))) {
      const plain = standardKeyAt(standard, now)!, further = standardKeyAt(standard, now, true)!;
      expect(plain.startsWith('stand-')).toBe(true);
      expect(further).toBe(`dread${plain}`);
      expect(laid(() => true, itemOf({ picture: STRONGER_PICTURE, flags: FLAG.flash }), now)).toEqual([SHADOW_FRAME, `${S}/${further}`, `${S}/edge-${further}`, `shape of ${S}/${further}`]);
      expect(laid(() => true, itemOf({ flags: FLAG.flash }), now)).toEqual([SHADOW_FRAME, `${S}/${plain}`, `${S}/edge-${plain}`, `shape of ${S}/${plain}`]);
      // a pack made before the stronger standard was painted: the plain standard, whole
      expect(laid((name) => !name.includes('dread'), itemOf({ picture: STRONGER_PICTURE, flags: FLAG.flash }), now)).toEqual([SHADOW_FRAME, `${S}/${plain}`, `${S}/edge-${plain}`, `shape of ${S}/${plain}`]);
    }
    // a part without the stronger keys shows the plain ones whatever is asked
    expect(standardKeyAt({ ...standard, stronger: false }, 0, true)).toBe('stand-1');
  });
});
