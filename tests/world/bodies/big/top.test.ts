// The highest drawn top of each big painted body (src/world/bodies/big/top.ts, tops.json, tops.mjs): one number
// a body for the scene to lift a health bar above. It holds every frame of the body's sheet and every pose of
// its painter, and the kept file stands on the part as it is now. Every check has a red control beside it.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { WorldItem, WorldPainter, WorldSink } from '../../../../src/contracts/world';
import { FLAG } from '../../../../src/world/index';
import type { FrameBook } from '../../../../src/world/bodies/regular';
import { BODIES, CAPTAIN_PART, GIANT_BOAR_PART, GIANT_DROWNED_PART, GIANT_HOUND_PART, GIANT_LEECH_PART, GIANT_RAMMER_PART, GIANT_THRALL_PART, GIANT_TREANT_PART, GIANT_TROLL_PART, GIANT_WOLF_PART, OGRE_PART, TOPS, bigPainter, bigTopL, captainBody, chargerGiantBody, drawnTopL, elitePainter, flankerGiantBody, giantBody, heavyGiantBody, ogreBody, partReach, partTopL } from '../../../../src/world/bodies/big/index';
import { codeMotionOfBig } from '../../../../src/world/bodies/big/plan';
import type { PartName } from '../../../../src/world/bodies/big/plan';
import { mark, markOf, reach, reachOfFile } from '../../../../src/world/bodies/big/tops.mjs';

interface Part { pack: string; size: { px: number; L: number }; anchor: [number, number]; frames: { name: string; file: string }[] }
interface PackFrame { wL: number; hL: number; ax: number; ay: number }
interface Pack { pxPerL: number; frames: Record<string, PackFrame> }

/** The time a test that reads a part's every frame file may take (a time of the test runner, no number of the game). */
const FILES_MS = 120_000;
/** The last digit a pack and tops.json write a length in L with (pipeline/art/pack.mjs, tops.mjs). */
const DIGIT = 1e-6;
/** What a product of two numbers written to that digit, the larger `hL`, may be off by, and tops.json's own digit. */
const slack = (hL: number): number => DIGIT * (hL + 2);

const itemOf = (look: string, form: string, over: Record<string, unknown> = {}): WorldItem => ({ kind: 'enemy', id: 0, x: 3, y: 4, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look, form, t: 0, value: 1, flags: FLAG.flash, ...over } as WorldItem);

/** Each body: its part, its painter over a book of frames, its radius, and the moments that show its every key. */
const giant = giantBody(), ogre = ogreBody(), captain = captainBody(), hound = flankerGiantBody(), rammer = chargerGiantBody();
const thrall = giantBody(GIANT_THRALL_PART), wolf = flankerGiantBody(GIANT_WOLF_PART), treant = heavyGiantBody(GIANT_TREANT_PART);
const drowned = giantBody(GIANT_DROWNED_PART), leech = flankerGiantBody(GIANT_LEECH_PART), troll = heavyGiantBody(GIANT_TROLL_PART);
const fight = (body: typeof giant): Record<string, unknown>[] => {
  const out: Record<string, unknown>[] = [{ deadAt: 0 }];
  for (const state of ['entry', 'approach', 'rest', 'opening', 'wallStun', 'wrongFoot', 'crouch', 'slam']) out.push({ state, until: 130 });
  // a body with a walk and a faster gait of its own: both, by the speed the item says
  if (body.clips.pace) out.push({ state: 'approach', until: 130, speed: body.clips.pace.maxLs }, { state: 'approach', until: 130, speed: 2 * body.clips.pace.maxLs });
  for (const a of body.clips.attacks) for (const state of ['tell', 'strike', 'recovery']) out.push({ state, until: 130, card: a.names[0] });
  // an attack whose runs are painted apart (a Pounce Chain's lanes): every run's strike
  for (const a of body.clips.attacks) (a.strikeFrames ?? []).forEach((_, run) => out.push({ state: 'strike', until: 130, card: a.names[0], run }));
  return out.flatMap((m) => [m, { ...m, hitAt: 0 }]);
};
const duel = (): Record<string, unknown>[] => {
  const out: Record<string, unknown>[] = [{}, { speed: 0 }, { since: 0 }, { hitAt: 0 }, { deadAt: 0 }];
  captain.clips.attacks.forEach((_, k) => { for (const state of ['tell', 'strike', 'recover']) out.push({ state, until: 130, card: k }); });
  return out;
};
/** `lying`: a body painted along the ground, whose part's size is its length and not its height (the Giant Gargoyle Hound). */
const BIG: readonly { name: string; part: PartName; radiusL: number; painter: (book: FrameBook) => WorldPainter; moments: Record<string, unknown>[]; lying?: boolean }[] = [
  { name: 'Giant Boar Raider', part: GIANT_BOAR_PART, radiusL: giant.radiusL, painter: (book) => bigPainter(giant, book), moments: fight(giant) },
  { name: 'Siege-Breaker Ogre', part: OGRE_PART, radiusL: ogre.radiusL, painter: (book) => bigPainter(ogre, book), moments: fight(ogre) },
  { name: 'Ironclad Captain', part: CAPTAIN_PART, radiusL: captain.radiusL, painter: (book) => elitePainter(captain, book), moments: duel() },
  { name: 'Giant Gargoyle Hound', part: GIANT_HOUND_PART, radiusL: hound.radiusL, painter: (book) => bigPainter(hound, book), moments: fight(hound), lying: true },
  { name: 'Giant Battering Rammer', part: GIANT_RAMMER_PART, radiusL: rammer.radiusL, painter: (book) => bigPainter(rammer, book), moments: fight(rammer) },
  { name: 'Giant Briar Thrall', part: GIANT_THRALL_PART, radiusL: thrall.radiusL, painter: (book) => bigPainter(thrall, book), moments: fight(thrall) },
  { name: 'Giant Dire Wolf', part: GIANT_WOLF_PART, radiusL: wolf.radiusL, painter: (book) => bigPainter(wolf, book), moments: fight(wolf), lying: true },
  { name: 'Giant Barkskin Treant', part: GIANT_TREANT_PART, radiusL: treant.radiusL, painter: (book) => bigPainter(treant, book), moments: fight(treant) },
  { name: 'Giant Bog Drowned', part: GIANT_DROWNED_PART, radiusL: drowned.radiusL, painter: (book) => bigPainter(drowned, book), moments: fight(drowned) },
  { name: 'Giant Marsh Leech', part: GIANT_LEECH_PART, radiusL: leech.radiusL, painter: (book) => bigPainter(leech, book), moments: fight(leech), lying: true },
  { name: 'Giant Mire Troll', part: GIANT_TROLL_PART, radiusL: troll.radiusL, painter: (book) => bigPainter(troll, book), moments: fight(troll) },
];

const packs = new Map<string, Pack>();
function packOf(name: string): Pack {
  let pack = packs.get(name);
  // a land whose pack /root/sheets_builder has not committed yet holds no frame: its bodies' checks of the sheet wait for it
  if (!pack) { const file = `public/assets/${name}/pack.json`; pack = existsSync(file) ? (JSON.parse(readFileSync(file, 'utf8')) as Pack) : { pxPerL: Number.NaN, frames: {} }; packs.set(name, pack); }
  return pack;
}
/** The frames of a part in its committed pack, by the frame's own name. */
function sheetOf(part: string, pack: string): [string, PackFrame][] {
  const lead = `${part}/`;
  return Object.entries(packOf(pack).frames).filter(([name]) => name.startsWith(lead)).map(([name, f]) => [name.slice(lead.length), f]);
}
/** The frames of a sheet that reach above `topL` or farther to a side than `sideL`, by name. */
function over(frames: readonly (readonly [string, PackFrame])[], topL: number, sideL: number): string[] {
  return frames.filter(([, f]) => f.ay * f.hL > topL + slack(f.hL) || Math.max(f.ax, 1 - f.ax) * f.wL > sideL + slack(f.wL)).map(([name]) => name);
}

type Laid = { frame: string; top: number };
/** Every picture of the part a painter lays through its moments, with the height of its quad's higher corner above the item's place. */
function shown(b: (typeof BIG)[number], look: string, form: string, size: number): Laid[] {
  const pack = packOf((JSON.parse(readFileSync(`assets-src/${b.part}/part.json`, 'utf8')) as Part).pack);
  const paint = b.painter((name) => pack.frames[name] ?? null);
  const laid: Laid[] = [];
  for (const moment of b.moments) for (let now = 0; now < 130; now++) {
    const sink = { now, add: () => { /* no shape counts here */ }, picture: (frame: string, _x: number, _y: number, sx: number, sy: number, rot: number, _tint: number, _alpha: number, ax: number, ay: number) => {
      if (frame.startsWith(`${b.part}/`)) laid.push({ frame: frame.slice(b.part.length + 1), top: ay * Math.abs(sy) * Math.cos(rot) + Math.max(ax, 1 - ax) * Math.abs(sx) * Math.abs(Math.sin(rot)) });
    } } as unknown as WorldSink;
    paint(itemOf(look, form, { ...moment, size }), sink);
  }
  return laid;
}

describe('the picture reader of tops.mjs', () => {
  const picture = (width: number, height: number, solid: [number, number][]) => {
    const data = new Uint8Array(width * height * 4);
    for (const [x, y] of solid) data[(y * width + x) * 4 + 3] = 1;
    return { width, height, data };
  };
  it('measures from the anchor up to the upper edge of the highest pixel and out to the outer edge of the farthest', () => {
    expect(reach(picture(8, 8, [[3, 5]]), [4, 7])).toEqual({ topPx: 2, sidePx: 1 });
    expect(reach(picture(8, 8, [[3, 5], [6, 6]]), [4, 7])).toEqual({ topPx: 2, sidePx: 3 });
    expect(reach(picture(8, 8, [[0, 6]]), [4, 7])).toEqual({ topPx: 1, sidePx: 4 });
    // red control: one pixel a row higher is a pixel more
    expect(reach(picture(8, 8, [[3, 5], [5, 4]]), [4, 7])).toEqual({ topPx: 3, sidePx: 2 });
    // a pixel barely not clear counts; a clear picture has no reach
    expect(reach(picture(8, 8, []), [4, 7])).toBeNull();
  });
});

for (const b of BIG) {
  const kept = partReach(b.part);
  const part = JSON.parse(readFileSync(`assets-src/${b.part}/part.json`, 'utf8')) as Part;
  const perPx = part.size.L / part.size.px;
  // The committed sheet is /root/sheets_builder's alone (public/assets/, by `npm run art`): a part it does not hold
  // yet has no sheet to hold to its top, and the three checks of the sheet wait for it. They run by themselves
  // from the commit that packs the part.
  const packed = sheetOf(b.part, part.pack).length > 0;

  describe(`the highest drawn top of the ${b.name}`, () => {
    it('tops.json stands on the part as it is now: its anchor, its size and every frame file', () => {
      const entries = part.frames.map((f): [string, string] => [f.name, createHash('sha256').update(readFileSync(`assets-src/${b.part}/${f.file}`)).digest('hex')]);
      expect(kept.frames).toBe(part.frames.length);
      expect(markOf(part, entries)).toBe(kept.framesSha256);
      expect(mark(b.part)).toBe(kept.framesSha256);
      // red controls: a frame's bytes changed, a frame gone, the anchor moved, the size changed
      const other = entries.map((e, k): [string, string] => (k === entries.length - 1 ? [e[0], e[1].split('').reverse().join('')] : e));
      expect(markOf(part, other)).not.toBe(kept.framesSha256);
      expect(markOf(part, entries.slice(1))).not.toBe(kept.framesSha256);
      expect(markOf({ ...part, anchor: [part.anchor[0], part.anchor[1] + 1] }, entries)).not.toBe(kept.framesSha256);
      expect(markOf({ ...part, size: { ...part.size, px: part.size.px + 1 } }, entries)).not.toBe(kept.framesSha256);
    }, FILES_MS);

    it('the frames tops.json names reach its numbers, pixel by pixel, and the L are the part\'s', () => {
      const file = (name: string): string => part.frames.find((f) => f.name === name)!.file;
      expect(reachOfFile(process.cwd(), b.part, file(kept.topFrame), part.anchor)!.topPx).toBe(kept.topPx);
      expect(reachOfFile(process.cwd(), b.part, file(kept.sideFrame), part.anchor)!.sidePx).toBe(kept.sidePx);
      expect(kept.topL).toBeCloseTo(kept.topPx * perPx, 6);
      expect(kept.sideL).toBeCloseTo(kept.sidePx * perPx, 6);
      // the weapon is raised above the body as it stands, which the part's size is; a body painted along the
      // ground is sized by its length, and stands lower than it is long
      if (b.lying === true) expect(kept.topL).toBeLessThan(part.size.L);
      else expect(kept.topL).toBeGreaterThan(part.size.L);
    }, FILES_MS);

    it.skipIf(!packed)('holds every frame of the committed sheet, and the sheet reaches it', () => {
      const frames = sheetOf(b.part, part.pack);
      expect(frames.length).toBe(kept.frames);
      expect(frames.map(([name]) => name).sort()).toEqual(part.frames.map((f) => f.name).sort());
      expect(over(frames, kept.topL, kept.sideL)).toEqual([]);
      // not loose: the named frames of the sheet stand at the numbers
      const top = frames.find(([name]) => name === kept.topFrame)![1], side = frames.find(([name]) => name === kept.sideFrame)![1];
      expect(Math.abs(top.ay * top.hL - kept.topL)).toBeLessThanOrEqual(slack(top.hL));
      expect(Math.abs(Math.max(side.ax, 1 - side.ax) * side.wL - kept.sideL)).toBeLessThanOrEqual(slack(side.wL));
      // red control: a number one pixel of the part lower is caught, by the frame that reaches the top
      expect(over(frames, kept.topL - perPx, kept.sideL)).toContain(kept.topFrame);
      expect(over(frames, kept.topL, kept.sideL - perPx)).toContain(kept.sideFrame);
      // red control: one frame of the sheet a pixel of the pack taller above the feet is caught, and it alone
      const [name, f] = frames[0]!, px = 1 / packOf(part.pack).pxPerL;
      const grow = (kept.topL + px) / (f.ay * f.hL);
      const raised = frames.map((e, k): [string, PackFrame] => (k === 0 ? [name, { ...f, hL: f.hL * grow }] : e));
      expect(over(raised, kept.topL, kept.sideL)).toEqual([name]);
    }, FILES_MS);

    it.skipIf(!packed)('is the frames\' reach with the code\'s stretch and lean, and no pose of the painter draws above it', () => {
      const m = codeMotionOfBig();
      const one = partTopL(b.part);
      expect(one).toBe(drawnTopL(kept.topL, kept.sideL, m.squashShare, m.tiltRad));
      expect(one).toBeGreaterThan(kept.topL);
      // every corner of every frame of the sheet, stretched and leaned to the limits and between them
      const STEPS = 8;
      let corner = 0;
      for (const [, f] of sheetOf(b.part, part.pack)) for (let i = -STEPS; i <= STEPS; i++) for (let j = 0; j <= STEPS; j++) {
        const s = 1 + (m.squashShare * i) / STEPS, a = (m.tiltRad * j) / STEPS;
        corner = Math.max(corner, f.ay * f.hL * s * Math.cos(a) + Math.max(f.ax, 1 - f.ax) * f.wL * Math.sin(a));
      }
      expect(corner).toBeLessThanOrEqual(one + slack(one));
      // the painter itself, through every state of a fight and the death, hit and not
      const laid = shown(b, kept.look, kept.form, 0);
      const names = new Set(laid.map((l) => l.frame));
      expect(names.has(kept.topFrame), kept.topFrame).toBe(true);
      const high = laid.reduce((a, l) => (l.top > a.top ? l : a));
      expect(high.top).toBeLessThanOrEqual(one);
      expect(laid.filter((l) => l.top > one).map((l) => l.frame)).toEqual([]);
      // red control: a number a hair under the highest picture laid is caught
      expect(laid.filter((l) => l.top > high.top * (1 - DIGIT)).map((l) => l.frame)).toContain(high.frame);
      // not loose by more than the stretch and the lean it allows for
      expect(high.top).toBeGreaterThan(kept.topL * (1 - m.squashShare));
    }, FILES_MS);

    it.skipIf(!packed)('answers by look and form, read at the asking, and grows with a body the rules made larger', () => {
      const line = TOPS.find((t) => t.look === kept.look && t.form === kept.form)!;
      expect(line.topL).toBe(partTopL(b.part));
      expect(bigTopL(kept.look, kept.form)).toBe(partTopL(b.part));
      expect(bigTopL(kept.look, kept.form, b.radiusL)).toBe(partTopL(b.part));
      expect(bigTopL(kept.look, kept.form, 0)).toBe(partTopL(b.part));
      expect(bigTopL(kept.look, 'no form of it')).toBeUndefined();
      expect(b.radiusL).toBeGreaterThan(0);
      const twice = bigTopL(kept.look, kept.form, 2 * b.radiusL)!;
      expect(twice).toBeCloseTo(2 * partTopL(b.part), 12);
      // the painter draws the larger body under the larger number, and above the smaller one
      const laid = shown(b, kept.look, kept.form, 2 * b.radiusL);
      const high = Math.max(...laid.map((l) => l.top));
      expect(high).toBeLessThanOrEqual(twice);
      expect(high).toBeGreaterThan(partTopL(b.part));
    }, FILES_MS);
  });
}

describe('the lines of the big bodies\' tops', () => {
  it('holds one line a body, in the order and under the look and form of BODIES', () => {
    expect(TOPS.map((t) => [t.look, t.form])).toEqual(BODIES.map((l) => [l.look, l.form]));
    for (const t of TOPS) { expect(Number.isFinite(t.topL)).toBe(true); expect(t.topL).toBeGreaterThan(0); }
    expect(bigTopL('enemy_of_no_pack', 'giant')).toBeUndefined();
  });
});
