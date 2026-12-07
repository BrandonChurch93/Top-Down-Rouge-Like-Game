// THE BADGER'S HOOF-DUST IN THE GAME: THE KICK (the plan, game-plan/boss-cards/LA1-borderland-keep.md l.93, Hold Still, Sees:
// "Through each throw's tell ... a small ring of hoof-dust puffs under the horse with every stride. When the horse stops, the
// puffs stop"; l.245: "the hoof-dust shows him why it works"; the mapper's row O1463).
// THE LEAD'S RULINGS of Dec 7, 2026: 10:43 AM MT, "(a) H, YES ... (b) YES, the place stays under the marks as ruled; firm on
// bare earth and faint in a deep fill ...: nothing may hide a warning"; 11:53 AM MT, on the film of H: "(1) THE GROWTH: YES to
// your pick, by code, the young piece grown toward the size of the opened one over its three pictures, the root and the lower
// edge kept. (2) THE THREE KINDS: they stay as painted, a fifth apart in size; a hoof is no stamp ... (3) ... it stands whole
// for seven pictures and goes out in two; ease the going over four pictures inside the same twelve. (4) BUILD IT: ONE sha over
// your head, red first where a rule can hold it (no kick while he stands by the rules; no kick laid over a warning stronger
// than ruled; nothing past the reach of the piece), the part.json for the packer".
// WHAT THE PAINTER ASKS OF THE SCENE (a word proposed, kit/REQUESTS.md; not in the scene of this tree): a ring of the look
// `hoofDust` for each stride of the gallop that falls through a throw's tell while the rules count no standing tick: `x`, `y`
// his ground place on the stride's tick, never moved; `size` his radius; `facing` as he is drawn on that tick; `stateSince` the
// stride's tick; `t` the share gone of one stride of the gallop. tests/world/effects/hoof-order.test.ts holds what the scene's
// list must keep (none while he stands; under the marks and the bodies).
// RED before the build: no module of the look, and no line answers the ring.
// No number of the game is typed: his radius, the tick rate and the gallop's rate are read by name; the shares are the look's.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldPainter, WorldSink } from '../../../src/contracts/world';
import { ROOT, buildPart, readPart, sharpest } from '../../../pipeline/art/pack.mjs';
import { settingNumber } from '../../../src/data/index';
import { HOOF_DUST_FRAMES, HOOF_DUST_LOOK, HOOF_KICK, HOOF_PART, hindHoof, hoofDust, hoofKickAt, hoofKind, horseLong, strideFallsOn, strideTicks } from '../../../src/world/effects/hoof';
import { PACK, installEffects } from '../../../src/world/effects/index';
import { REDUCE_MOTION, RING_LOOKS } from '../../../src/world/effects/rings';
import type { FrameBook } from '../../../src/world/effects/steel';
import { poseAt, riderPlan } from '../../../src/world/rider/index';
import RIG from '../../../src/world/rider/rig.json';

// The time limit of this file's tests is a named number of its own (the lead's rule: a reader of the pack no less than this).
const OWN_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: OWN_LIMIT_MS });

type Pic = { frame: string; x: number; y: number; sx: number; sy: number; rot: number; tint: number; alpha: number; ax: number | undefined; ay: number | undefined; add: boolean };
type Laid = { pics: Pic[]; shapes: number; discs: number };
type Word = { flashing?: string; brightnessPct?: number };
function sink(now: number, word: Word = {}): { laid: Laid; sink: WorldSink } {
  const laid: Laid = { pics: [], shapes: 0, discs: 0 };
  const s = {
    now, brightnessPct: 100, ...word,
    add: () => { laid.discs++; },
    picture: (frame: string, x: number, y: number, sx: number, sy: number, rot: number, tint: number, alpha: number, ax?: number, ay?: number, add?: boolean) => { laid.pics.push({ frame, x, y, sx, sy, rot, tint, alpha, ax, ay, add: add === true }); },
    shapeOf: () => { laid.shapes++; },
  };
  return { laid, sink: s as unknown as WorldSink };
}
// The frames as the pack's own script makes them of this part's part.json (pipeline/art/pack.mjs), not as this file thinks they are.
const PART_DIR = join(ROOT, 'assets-src', HOOF_PART);
const READ = readPart(PART_DIR) as { part: unknown; faults: string[] };
const FRAMES = (() => {
  const out = new Map<string, { wL: number; hL: number; ax: number; ay: number }>();
  if (READ.faults.length) throw new Error(READ.faults.join('; '));
  for (const f of (buildPart(READ.part, sharpest().pxPerL) as { frames: { key: string; wL: number; hL: number; ax: number; ay: number }[] }).frames) out.set(f.key, { wL: f.wL, hL: f.hL, ax: f.ax, ay: f.ay });
  return out;
})();
const book: FrameBook = (name) => FRAMES.get(name) ?? null;
const none: FrameBook = () => null;
const frameOf = (n: number, age: 'young' | 'late'): string => `${HOOF_PART}/kick-${n}-${age}`;

/** His radius, by its name in the plan's settings; one stride of the gallop in ticks: a whole turn of its painted keys at the knight's painter's own rate. */
const R = settingNumber('rider_body_radius_L');
const STRIDE = Math.max(1, Math.floor((RIG.gallop.length / riderPlan().gallopRate) * settingNumber('sim_step_hz')));
const AT = { x: 5, y: 6 };
const BORN = 400;
const ring = (over: Partial<WorldItem> = {}): WorldItem => ({ kind: 'ring', id: 7, x: AT.x, y: AT.y, x2: 0, y2: 0, size: R, size2: 0, angle: 0, arc: 0, facing: 1, look: HOOF_DUST_LOOK, form: '', t: 0, value: 0, flags: 0, stateSince: BORN, ...over } as WorldItem);
const theLine = (b: FrameBook = book): WorldPainter => {
  let named: WorldPainter | null = null;
  installEffects({ paint: (_pack, kind, look, _form, painter) => { if (kind === 'ring' && look === HOOF_DUST_LOOK) named = painter; }, frameInfo: b, ANY: '*' });
  if (!named) throw new Error('no line for the hoof-dust');
  return named;
};
/** The kick as the scene would say it `age` ticks after the stride. */
const kick = (age: number, over: Partial<WorldItem> = {}, word: Word = {}, b: FrameBook = book, now = BORN + age): Laid => {
  const s = sink(now, word);
  theLine(b)(ring({ t: age / STRIDE, ...over }), s.sink);
  return s.laid;
};
const AGES = Array.from({ length: STRIDE }, (_, k) => k);
/** A stride's tick for each of the kinds (found by the painter's own word of the kind; the test types none). */
const TICK_OF_KIND = (() => {
  const out = new Map<number, number>();
  for (let tick = BORN; tick < BORN + 400 && out.size < HOOF_KICK.kinds; tick++) if (!out.has(hoofKind(tick))) out.set(hoofKind(tick), tick);
  return out;
})();
const KINDS = Array.from({ length: HOOF_KICK.kinds }, (_, k) => k + 1);
const laidSize = (name: string): { w: number; h: number; ax: number; ay: number } => { const f = book(name)!; return { w: f.wL / HOOF_KICK.room, h: f.hL / HOOF_KICK.room, ax: f.ax, ay: f.ay }; };
const one = (l: Laid, what: string): Pic => { expect(l.pics.length, what).toBe(1); return l.pics[0]!; };
const lowerEdge = (p: Pic): number => p.y + (1 - (p.ay ?? 0.5)) * p.sy;
const isYoung = (p: Pic): boolean => p.frame.endsWith('-young');

describe('the hoof-dust in the register', () => {
  it('its look is a word of its own, none of the field\'s small lights; one stride is more than a tick', () => {
    expect(HOOF_DUST_LOOK).toBe('hoofDust');
    expect(RING_LOOKS as readonly string[]).not.toContain(HOOF_DUST_LOOK);
    expect(STRIDE).toBeGreaterThan(1);
  });
  it('installEffects names one line for it on the kind ring, in every form, for the shared pack; the count answers', () => {
    const lines: string[] = [];
    const n = installEffects({ paint: (pack, kind, look, form) => { lines.push([pack, kind, look, form].join('|')); }, frameInfo: none, ANY: '*' });
    expect(n).toBe(lines.length);
    expect(lines.filter((l) => l === `${PACK}|ring|${HOOF_DUST_LOOK}|*`).length).toBe(1);
  });
  it('the line named is the look\'s own painter: it lays what hoofDust lays, on every tick of a stride', () => {
    for (const age of AGES) {
      const s = sink(BORN + age);
      hoofDust(book)(ring({ t: age / STRIDE }), s.sink);
      expect(kick(age).pics, `age ${age}`).toEqual(s.laid.pics);
      // and what the painter says it lays (hoofKickAt, the word a dev page reads) is what it lays
      const said = hoofKickAt(book, AT.x, AT.y, 1, BORN, age / STRIDE);
      expect(s.laid.pics.map((p) => [p.frame, p.x, p.y, p.sx, p.sy, p.alpha, p.ax, p.ay]), `age ${age}`).toEqual(said ? [[said.frame, said.x, said.y, said.side * said.w, said.h, said.left, said.ax, said.ay]] : []);
    }
  });
});

describe('the part for the packer (assets-src/fx-hoof/part.json)', () => {
  const manifest = JSON.parse(readFileSync(join(PART_DIR, 'part.json'), 'utf8')) as { part: string; pack: string; size: { px: number; L: number }; frames: { name: string; file: string; from: string; anchor: number[] }[] };
  const cut = JSON.parse(readFileSync(join(PART_DIR, 'pieces/index.json'), 'utf8')) as { pieces: { name: string; size: number[] }[] };
  const firm = JSON.parse(readFileSync(join(PART_DIR, 'firm/index.json'), 'utf8')) as { pieces: { name: string; file: string; root: number[] }[] };
  it('the packer\'s own reader takes it with no fault; it goes to the Badger\'s land\'s pack; its frames are the six firm pieces, each by its root, each from the one take', () => {
    expect(READ.faults).toEqual([]);
    expect(manifest.part).toBe(HOOF_PART);
    expect(manifest.pack).toBe('la1');
    expect(manifest.frames.map((f) => `${HOOF_PART}/${f.name}`).sort()).toEqual([...HOOF_DUST_FRAMES].sort());
    expect(HOOF_DUST_FRAMES.length).toBe(HOOF_KICK.kinds * [frameOf(1, 'young'), frameOf(1, 'late')].length);
    for (const f of manifest.frames) {
      const p = firm.pieces.find((q) => q.name === f.name)!;
      expect(f.file, f.name).toBe(p.file);
      expect(f.anchor, f.name).toEqual(p.root);
      expect(f.from, f.name).toBe('original/t1_hoof_kick.png');
      expect(book(`${HOOF_PART}/${f.name}`), f.name).not.toBeNull();
    }
  });
  it('its size is the look\'s: the first kick\'s young piece as cut stands for the share named of the horse\'s length, times the room kept for the growth', () => {
    expect(manifest.size.px).toBe(cut.pieces.find((p) => p.name === 'kick-1-young')!.size[0]);
    expect(manifest.size.L).toBeCloseTo(horseLong() * HOOF_KICK.wide * HOOF_KICK.room, 6);
    const first = RIG.states[RIG.gallop[0] as keyof typeof RIG.states] as unknown as { dock: number[]; muzzle: number[] };
    expect(horseLong()).toBe(first.muzzle[0]! - first.dock[0]!);
  });
});

describe('the kick H, as ruled', () => {
  it('RED CONTROL: a book with no frame lays nothing; a stride that is out lays nothing; before the stride nothing; a body of no radius nothing', () => {
    for (const age of AGES) expect(kick(age, {}, {}, none).pics.length, `age ${age}`).toBe(0);
    expect(kick(STRIDE).pics.length).toBe(0);
    expect(kick(-1).pics.length).toBe(0);
    expect(kick(1, { size: 0 }).pics.length).toBe(0);
    expect(kick(1).pics.length).toBe(1);
  });
  it('one picture a kick, paint alone: no disc, no shape of the code, nothing laid by adding, never stronger than whole, never turned', () => {
    for (const n of KINDS) for (const age of AGES) {
      const l = kick(age, { stateSince: TICK_OF_KIND.get(n)! });
      expect(l.pics.length, `kind ${n}, age ${age}`).toBeLessThanOrEqual(1);
      expect(l.discs + l.shapes, `kind ${n}, age ${age}`).toBe(0);
      for (const p of l.pics) {
        expect(p.add).toBe(false);
        expect(p.alpha).toBeGreaterThan(0);
        expect(p.alpha).toBeLessThanOrEqual(1);
        expect(p.rot).toBe(0);
        expect(HOOF_DUST_FRAMES).toContain(p.frame);
      }
    }
  });
  it('(2) THE THREE KINDS stay as painted: a stride wears one kind by its own tick, the same on every tick of its life; all three are worn', () => {
    expect([...TICK_OF_KIND.keys()].sort()).toEqual(KINDS);
    for (const n of KINDS) for (const age of AGES) for (const p of kick(age, { stateSince: TICK_OF_KIND.get(n)! }).pics) expect(p.frame, `kind ${n}, age ${age}`).toMatch(new RegExp(`/kick-${n}-(young|late)$`));
    // as painted: the opened piece of each kind is laid at the take's own size beside the others (one scale for all six)
    for (const n of KINDS) {
      const whole = kick(Math.ceil(HOOF_KICK.youngTo * STRIDE), { stateSince: TICK_OF_KIND.get(n)! }).pics[0]!;
      expect(whole.frame).toBe(frameOf(n, 'late'));
      expect(whole.sx).toBeCloseTo(laidSize(frameOf(n, 'late')).w, 9);
      expect(whole.sy).toBeCloseTo(laidSize(frameOf(n, 'late')).h, 9);
    }
  });
  it('its root lies on the hind hoof as the knight\'s rig marks it, thrown back from the way he is drawn: mirrored for a horse that looks left', () => {
    const hind = hindHoof();
    const key = (RIG.fallPlay.hoof as unknown as Record<string, number[]>)['halt-1']!;
    expect([hind[0], hind[1]]).toEqual([key[0], key[1]]);
    for (const n of KINDS) for (const facing of [1, -1] as const) {
      const late = one(kick(Math.ceil(HOOF_KICK.youngTo * STRIDE), { facing, stateSince: TICK_OF_KIND.get(n)! }), 'the opened piece');
      expect(late.x).toBeCloseTo(AT.x + facing * hind[0], 12);
      expect(late.y).toBeCloseTo(AT.y + hind[1], 12);
      expect(Math.sign(late.sx)).toBe(facing);
      expect([late.ax, late.ay]).toEqual([book(late.frame)!.ax, book(late.frame)!.ay]);
    }
  });
  it('(1) THE GROWTH: the young piece is its own size on the stride and grows evenly toward the size of the opened one, never past it; the root\'s place across and the lower edge are kept', () => {
    for (const n of KINDS) {
      const young = laidSize(frameOf(n, 'young')), late = laidSize(frameOf(n, 'late'));
      const pics = AGES.map((age) => kick(age, { stateSince: TICK_OF_KIND.get(n)! }).pics[0]).filter((p): p is Pic => p !== undefined && isYoung(p));
      expect(pics.length, `kind ${n}: the young pictures`).toBeGreaterThanOrEqual(3);
      expect(pics[0]!.sx).toBeCloseTo(young.w, 9);
      expect(pics[0]!.sy).toBeCloseTo(young.h, 9);
      for (let k = 1; k < pics.length; k++) {
        expect(pics[k]!.sx, `kind ${n}, picture ${k}: broader`).toBeGreaterThan(pics[k - 1]!.sx);
        expect(pics[k]!.sy, `kind ${n}, picture ${k}: higher`).toBeGreaterThan(pics[k - 1]!.sy);
        // evenly: every step the same, and the step to the opened piece itself no larger than those before it (no pop at the change)
        expect(pics[k]!.sx - pics[k - 1]!.sx).toBeCloseTo(pics[1]!.sx - pics[0]!.sx, 9);
        expect(pics[k]!.sy - pics[k - 1]!.sy).toBeCloseTo(pics[1]!.sy - pics[0]!.sy, 9);
      }
      const last = pics[pics.length - 1]!;
      expect(last.sx).toBeLessThan(late.w);
      expect(last.sy).toBeLessThan(late.h);
      expect(late.w - last.sx).toBeLessThanOrEqual(pics[1]!.sx - pics[0]!.sx + 1e-9);
      expect(late.h - last.sy).toBeLessThanOrEqual(pics[1]!.sy - pics[0]!.sy + 1e-9);
      // the root and the lower edge kept: the root's place across is the hoof's on every picture, the lower edge the same line on every young picture
      for (const p of pics) {
        expect(p.x).toBeCloseTo(AT.x + hindHoof()[0], 12);
        expect(p.ax).toBe(young.ax);
        expect(lowerEdge(p)).toBeCloseTo(lowerEdge(pics[0]!), 12);
      }
      // and that line is the piece's own as painted: on the stride the root itself lies on the hoof
      expect(lowerEdge(pics[0]!)).toBeCloseTo(AT.y + hindHoof()[1] + (1 - young.ay) * young.h, 12);
    }
  });
  it('NOTHING PAST THE REACH OF THE PIECE: never broader or higher than the opened piece of its kind, never larger than the pack holds the frame, never farther from the hoof than the opened piece reaches', () => {
    for (const n of KINDS) for (const facing of [1, -1] as const) for (const age of AGES) for (const p of kick(age, { facing, stateSince: TICK_OF_KIND.get(n)! }).pics) {
      const f = book(p.frame)!, late = laidSize(frameOf(n, 'late'));
      const what = `kind ${n}, facing ${facing}, age ${age}`;
      expect(Math.abs(p.sx), what).toBeLessThanOrEqual(f.wL + 1e-12);
      expect(p.sy, what).toBeLessThanOrEqual(f.hL + 1e-12);
      expect(Math.abs(p.sx), what).toBeLessThanOrEqual(late.w + 1e-12);
      expect(p.sy, what).toBeLessThanOrEqual(late.h + 1e-12);
      // the reach: behind the hoof (against the way he looks) and up the screen from the hoof's ground line, no farther than the opened piece's whole breadth and height
      const hoofX = AT.x + facing * hindHoof()[0], hoofY = AT.y + hindHoof()[1];
      const back = (p.ax ?? 0.5) * Math.abs(p.sx), ahead = (1 - (p.ax ?? 0.5)) * Math.abs(p.sx);
      expect(Math.abs(p.x - hoofX), what).toBeLessThan(1e-12);
      expect(back, what).toBeLessThanOrEqual(late.w + 1e-12);
      expect(ahead, what).toBeLessThanOrEqual(Math.max(1 - late.ax, 1 - laidSize(frameOf(n, 'young')).ax) * late.w + 1e-12);
      expect(hoofY - (p.y - (p.ay ?? 0.5) * p.sy), `${what}: up the screen`).toBeLessThanOrEqual(late.h + 1e-12);
      expect(lowerEdge(p) - hoofY, `${what}: below the hoof`).toBeLessThanOrEqual(Math.max((1 - late.ay) * late.h, (1 - laidSize(frameOf(n, 'young')).ay) * laidSize(frameOf(n, 'young')).h) + 1e-12);
    }
  });
  it('(3) THE GOING: whole until the share named, then thinned evenly over FOUR pictures inside the same twelve, nothing from the thirteenth tick to the stride\'s end', () => {
    const left = AGES.map((age) => kick(age).pics[0]?.alpha ?? 0);
    const laid = AGES.filter((age) => left[age]! > 0);
    // the same twelve: the last picture laid is the twelfth after the stride (the film of H: ages 1 to 12)
    const TWELVE = 12;
    expect(laid[laid.length - 1]).toBe(TWELVE);
    expect(laid).toEqual(AGES.slice(0, TWELVE + 1));
    const going = laid.filter((age) => left[age]! < 1);
    expect(going.length).toBe(4);
    expect(going).toEqual(laid.slice(-4));
    for (const age of laid.filter((a) => !going.includes(a))) expect(left[age], `age ${age}: whole`).toBe(1);
    // evenly, and to nothing on the tick after the last: each picture a fifth less than the one before
    for (let k = 0; k < going.length; k++) expect(left[going[k]!]!, `age ${going[k]}`).toBeCloseTo(1 - (k + 1) / (going.length + 1), 9);
    // the young piece is never thinned: the going is the opened piece's alone
    for (const age of going) expect(isYoung(kick(age).pics[0]!)).toBe(false);
  });
  it('NO KICK WHILE HE STANDS, as far as a painter holds it: the kick stays where the stride fell, reads no clock and no state, and is gone before the next stride whatever comes after', () => {
    for (const age of AGES) {
      expect(kick(age, {}, {}, book, BORN + age + 999).pics, `age ${age}`).toEqual(kick(age).pics);
      // an item of a place is laid by that place alone
      const moved = kick(age, { x: AT.x + 3, y: AT.y - 2 }).pics, here = kick(age).pics;
      expect(moved.map((p) => [p.x - 3, p.y + 2].map((v) => +v.toFixed(9)))).toEqual(here.map((p) => [p.x, p.y].map((v) => +v.toFixed(9))));
    }
    expect(HOOF_KICK.goneBy).toBeLessThan(1);
    for (const age of AGES.filter((a) => a / STRIDE >= HOOF_KICK.goneBy)) expect(kick(age).pics.length, `age ${age}`).toBe(0);
  });
});

describe('THE STRIDE, said once for the scene (strideFallsOn, strideTicks)', () => {
  // a rider at the gallop as the scene says him: the knight's painter's own word of the key he wears on a tick (poseAt), never a formula copied here
  const riding = (over: Partial<WorldItem> = {}): WorldItem => ({ kind: 'rider', id: 0, x: AT.x, y: AT.y, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look: '', form: '', t: 0, value: 1, flags: 0, speed: riderPlan().rideSpeed, ...over } as WorldItem);
  const keyOn = (tick: number): string => poseAt(riding(), tick).state;
  const touches = (key: string): boolean => (RIG.states as unknown as Record<string, { touch?: boolean }>)[key]?.touch === true;
  const TURNS = 40;
  const SPAN = Array.from({ length: TURNS * STRIDE }, (_, k) => BORN + k);
  it('the bed is true: at the gallop his painter wears the gallop\'s keys, some touch the ground and some do not, and standing he wears none of them', () => {
    const worn = new Set(SPAN.map(keyOn));
    expect([...worn].sort()).toEqual([...RIG.gallop].sort());
    expect(RIG.gallop.some(touches)).toBe(true);
    expect(RIG.gallop.some((k) => !touches(k))).toBe(true);
    expect((RIG.gallop as readonly string[]).includes(poseAt(riding({ speed: 0 }), BORN).state)).toBe(false);
  });
  it('a stride falls on the tick his painter\'s key turns from one that touches nothing to one that touches, and on no other tick', () => {
    for (const tick of SPAN) expect(strideFallsOn(tick), `tick ${tick}`).toBe(touches(keyOn(tick)) && !touches(keyOn(tick - 1)));
    expect(SPAN.filter(strideFallsOn).length).toBeGreaterThanOrEqual(TURNS - 1);
  });
  it('once a turn of the keys: two strides lie a turn apart (a turn is no whole count of ticks: strideTicks or one tick more, never less), and strideTicks is the life the kick is told by', () => {
    const falls = SPAN.filter(strideFallsOn);
    const turn = (RIG.gallop.length / riderPlan().gallopRate) * settingNumber('sim_step_hz');
    expect(strideTicks()).toBe(STRIDE);
    expect(strideTicks()).toBe(Math.max(1, Math.floor(turn)));
    for (let k = 1; k < falls.length; k++) {
      const gap = falls[k]! - falls[k - 1]!;
      expect(gap, `stride ${k}`).toBeGreaterThanOrEqual(STRIDE);
      expect(gap, `stride ${k}`).toBeLessThanOrEqual(STRIDE + 1);
    }
    expect(Math.abs(falls.at(-1)! - falls[0]! - (falls.length - 1) * turn)).toBeLessThanOrEqual(1);
    // so an item of one stride's life is over when the next stride falls, and a kick, gone by its own share, is gone well before it
    expect(Math.ceil(HOOF_KICK.goneBy * STRIDE)).toBeLessThan(STRIDE - 1);
  });
  it('before the first tick none; it reads no clock and no state: the same answer twice', () => {
    expect(strideFallsOn(0)).toBe(false);
    expect(strideFallsOn(-STRIDE)).toBe(false);
    expect(SPAN.map(strideFallsOn)).toEqual(SPAN.map(strideFallsOn));
  });
});

describe('the settings', () => {
  it('PICK, Reduce motion: the same lay with the bit on as with it off (the kick is the rule\'s own cue, card l.245; no ruling names it)', () => {
    for (const age of AGES) expect(kick(age, { flags: REDUCE_MOTION }).pics, `age ${age}`).toEqual(kick(age).pics);
  });
  it('Flashing reduced and off: the same lay as with it on (paint, no light: game-plan/GAME-PLAN-settings.md l.36 names pulses of light and bright flashes)', () => {
    for (const age of AGES) for (const word of ['reduced', 'off']) expect(kick(age, {}, { flashing: word }).pics, `age ${age}, ${word}`).toEqual(kick(age, {}, { flashing: 'on' }).pics);
  });
});
