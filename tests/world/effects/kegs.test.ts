// THE BOMBARDIER'S KEGS (src/world/effects/kegs.ts): the keg in the air, the keg set on the ground, the blast and
// the rolling keg. The lead's rulings of Dec 5, 2026 (9:10 AM MT: "the splinters turned and mirrored by the blast's
// own id so that two blasts side by side are never the same picture"; 9:29 AM: "the rolling keg a quarter larger
// than the standing one ... WITH ONE BOUND: its drawn breadth is never broader than the breadth the rules hurt with
// on its way ... end on the light at the lid's upper rim and no spark over the lid"). Every part the painters ask
// of the sink is read back here. The numbers of the things are the test's own, none of the game.
import { describe, expect, it } from 'vitest';
import type { WorldSink } from '../../../src/contracts/world';
import { kitCardNumber, settingNumber } from '../../../src/data/index';
import { ticksOf } from '../../../src/sim/contract/ticks';
import { PACK, installEffects, kegBlastLifeTicks, kegFacts } from '../../../src/world/effects/index';
import { KEGS, KEG_FLASH, KEG_KIND, KEG_LOOKS, KEG_PART, KEG_SHADOW_FORM, kegPainter, KEG_PUFFS, KEG_ROLL_FRAMES, KEG_SPLINTERS, blastSeed, blastSplinters, kegBlast, kegBlastLife, kegLob, kegLobAt, kegRoll, kegRollAt, kegRollBroadest, kegRollScale, kegRollView, kegSet } from '../../../src/world/effects/kegs';
import { CHAIN_KIND, CHAIN_LOOK } from '../../../src/world/effects/haulchain';
import { edgeAndShadow } from '../../../src/world/bodies/plan';
import type { FrameBook } from '../../../src/world/effects/steel';

type Part = { shape: string; x: number; y: number; sx: number; sy: number; rot: number; colour: number; alpha: number };
type Pic = { frame: string; x: number; y: number; sx: number; sy: number; rot: number; tint: number; alpha: number; add: boolean };

function sinkOf(now: number, flashing?: string, brightnessPct?: number): { sink: WorldSink; parts: Part[]; pics: Pic[]; order: string[] } {
  const parts: Part[] = [], pics: Pic[] = [];
  // the order the pieces were laid in, shapes and pictures together: a picture by its frame, a shape by its colour
  const order: string[] = [];
  const sink = {
    now, flashing, brightnessPct,
    add: (shape: string, x: number, y: number, sx: number, sy: number, rot: number, colour: number, alpha: number) => { parts.push({ shape, x, y, sx, sy, rot, colour, alpha }); order.push(`shape:${colour}`); },
    picture: (frame: string, x: number, y: number, sx: number, sy: number, rot: number, tint: number, alpha: number, _ax?: number, _ay?: number, add?: boolean) => { pics.push({ frame, x, y, sx, sy, rot, tint, alpha, add: add === true }); order.push(frame); },
  };
  return { sink: sink as unknown as WorldSink, parts, pics, order };
}

/** The paint of the discs of one colour together, where all of them lie over each other. */
const together = (parts: Part[], colour: number): number => 1 - parts.filter((p) => p.colour === colour).reduce((left, p) => left * (1 - p.alpha), 1);

/** The test's own sizes of the pictures, in L: a standing keg, a view side on (broader than tall), a view end on (taller than broad). */
const STAND = { wL: 0.4, hL: 0.45, ax: 0.5, ay: 1 };
const SIDE = { wL: 0.44, hL: 0.37, ax: 0.5, ay: 0.5 };
const END = { wL: 0.41, hL: 0.45, ax: 0.5, ay: 0.5 };
const held: FrameBook = (name) => {
  if (name === `${KEG_PART}/stand-1`) return STAND;
  if (name.startsWith(`${KEG_PART}/side-`)) return SIDE;
  if (name.startsWith(`${KEG_PART}/end-`)) return END;
  if (name.startsWith(`${KEG_PART}/splinter-`)) return { wL: 0.1, hL: 0.2, ax: 0.5, ay: 0.5 };
  if ((KEG_PUFFS as readonly string[]).includes(name)) return { wL: 2, hL: 2.2, ax: 0.5, ay: 0.5 };
  if (name.startsWith('fx-steel/spark-')) return { wL: 1, hL: 1, ax: 0.5, ay: 0.5 };
  return null;
};
const none: FrameBook = () => null;
const SHADOW = 0.3;
const RING = 1.4;
const STRIKE = 9;
const TURN = Math.PI * 2;
const sparks = (p: Pic[]): Pic[] => p.filter((x) => x.frame.startsWith('fx-steel/'));
const splinters = (p: Pic[]): Pic[] => p.filter((x) => x.frame.startsWith(`${KEG_PART}/splinter-`));
const key = (p: Pic[]): string => JSON.stringify(p.map((x) => [x.frame, Math.round(x.x * 1e4), Math.round(x.y * 1e4), Math.round(x.sx * 1e4), Math.round(x.rot * 1e4)]));

describe('the keg in the air and the keg set on the ground', () => {
  it('grows the landing shadow on the locked target without a Keep keg sprite', () => {
    const at = (share: number) => {
      const { sink, parts, pics } = sinkOf(0);
      const lob = { id: 1, from: { x: 1, y: 2, up: .8 }, to: { x: 4, y: 3 }, ringL: RING, share };
      expect(kegLob(sink, none, lob, SHADOW, false, 'shadow')).toBe(true);
      expect(parts).toHaveLength(KEGS.shadowDiscs);
      expect(parts.every(p => p.shape === 'disc' && p.x === 4 && p.y === 3 && p.alpha > 0)).toBe(true);
      expect(pics).toHaveLength(0);
      return Math.max(...parts.map(p => p.sx));
    };
    expect(at(.9)).toBeGreaterThan(at(.1));
  });

  it('lays nothing and answers false while the pack holds no keg', () => {
    const { sink, parts, pics } = sinkOf(0);
    expect(kegLob(sink, none, { id: 1, from: { x: 0, y: 0, up: 1 }, to: { x: 3, y: 1 }, ringL: RING, share: 0.5 }, SHADOW)).toBe(false);
    expect(kegSet(sink, none, { id: 1, at: { x: 0, y: 0 } }, SHADOW)).toBe(false);
    expect(kegBlast(sink, none, { id: 1, at: { x: 0, y: 0 }, ringL: RING, ago: 1, strikeTicks: STRIKE })).toBe(false);
    expect(kegRoll(sink, none, { id: 1, front: { x: 0, y: 0 }, way: 0, rolled: 0, laneWideL: 1 }, SHADOW)).toBe(false);
    expect(parts.length + pics.length).toBe(0);
  });

  it('leaves at the height it was thrown from, lands on the ring\'s middle on its foot, and is highest and largest half way', () => {
    const lob = { id: 1, from: { x: 1, y: 2, up: 0.8 }, to: { x: 4, y: 3 }, ringL: RING };
    const a = kegLobAt({ ...lob, share: 0 }), m = kegLobAt({ ...lob, share: 0.5 }), z = kegLobAt({ ...lob, share: 1 });
    expect([a.x, a.y, a.height, a.scale]).toEqual([1, 2 - 0.8, 0.8, 1]);
    expect([z.x, z.y, z.height, z.scale]).toEqual([4, 3, 0, 1]);
    expect(m.height).toBeCloseTo(0.4 + KEGS.peakOfRing * RING, 9);
    expect(m.scale).toBeCloseTo(1 + KEGS.nearer, 9);
    // a whole number of turns: it lands as it stands
    expect(Number.isInteger(KEGS.turns)).toBe(true);
    expect(Math.abs(Math.sin(z.rot))).toBeLessThan(1e-9);
    expect(Math.cos(z.rot)).toBeCloseTo(1, 9);
    // thrown to the left it turns the other way
    expect(kegLobAt({ ...lob, to: { x: -4, y: 3 }, share: 0.25 }).rot).toBeCloseTo(-kegLobAt({ ...lob, share: 0.25 }).rot, 9);
  });

  it('draws the standing keg about its middle on the arc, its shadow on the ring\'s middle growing with the tell, the fuse and its light by code', () => {
    const lob = { id: 1, from: { x: 1, y: 2, up: 0.8 }, to: { x: 4, y: 3 }, ringL: RING };
    const early = sinkOf(0), late = sinkOf(0);
    expect(kegLob(early.sink, held, { ...lob, share: 0.1 }, SHADOW)).toBe(true);
    expect(kegLob(late.sink, held, { ...lob, share: 0.9 }, SHADOW)).toBe(true);
    for (const [s, share] of [[early, 0.1], [late, 0.9]] as const) {
      const at = kegLobAt({ ...lob, share });
      const keg = s.pics.find((p) => p.frame === `${KEG_PART}/stand-1`)!;
      expect([keg.x, keg.y]).toEqual([at.x, at.y]);
      expect(keg.sx).toBeCloseTo(STAND.wL * at.scale, 9);
      expect(keg.rot).toBe(at.rot);
      const discs = s.parts.filter((p) => p.shape === 'disc' && p.x === 4 && p.y === 3);
      expect(discs.length).toBe(KEGS.shadowDiscs);
      expect(s.parts.filter((p) => p.shape === 'box').length).toBe(1);
      expect(s.parts.filter((p) => p.colour === KEGS.flameWarm).length).toBe(1);
      expect(sparks(s.pics).length).toBe(1);
    }
    const breadth = (p: Part[]): number => Math.max(...p.filter((x) => x.shape === 'disc' && x.x === 4 && x.y === 3).map((x) => x.sx));
    expect(breadth(late.parts)).toBeGreaterThan(breadth(early.parts));
  });

  it('set on the ground it stands on its foot at its place, upright, with its shadow, its fuse and its light', () => {
    const { sink, parts, pics } = sinkOf(0);
    expect(kegSet(sink, held, { id: 2, at: { x: 5, y: 6 } }, SHADOW)).toBe(true);
    const keg = pics.find((p) => p.frame === `${KEG_PART}/stand-1`)!;
    // the frame's own anchor (its foot) on the ground point
    expect(keg.x).toBe(5);
    expect(keg.y + STAND.hL / 2).toBeCloseTo(6, 9);
    expect(keg.rot).toBe(0);
    expect(parts.filter((p) => p.shape === 'disc' && p.x === 5 && p.y === 6).length).toBe(KEGS.shadowDiscs);
    expect(parts.filter((p) => p.shape === 'box').length).toBe(1);
  });

  it('alone (a sheet\'s measuring still) it is the keg\'s own picture and nothing else', () => {
    const { sink, parts, pics } = sinkOf(0);
    kegSet(sink, held, { id: 2, at: { x: 5, y: 6 } }, SHADOW, true);
    kegLob(sink, held, { id: 1, from: { x: 1, y: 2, up: 0.8 }, to: { x: 4, y: 3 }, ringL: RING, share: 0.4 }, SHADOW, true);
    kegRoll(sink, held, { id: 3, front: { x: 0, y: 0 }, way: 0.3, rolled: 1, laneWideL: 1 }, SHADOW, true);
    expect(parts.length).toBe(0);
    expect(pics.length).toBe(3);
  });

  it('under flashing off the light stands still and no spark is laid; reduced: the spark is plain paint, not added light', () => {
    const off = sinkOf(4, 'off'), reduced = sinkOf(4, 'reduced'), on = sinkOf(4);
    for (const s of [off, reduced, on]) kegSet(s.sink, held, { id: 2, at: { x: 5, y: 6 } }, SHADOW);
    expect(sparks(off.pics).length).toBe(0);
    expect(off.parts.filter((p) => p.colour === KEGS.flameWarm).length).toBe(1);
    expect(sparks(reduced.pics).map((p) => [p.add, p.alpha])).toEqual([[false, KEGS.flashReduced]]);
    expect(sparks(on.pics).map((p) => [p.add, p.alpha])).toEqual([[true, 1]]);
    const warmAt = (now: number, flashing?: string): number => { const s = sinkOf(now, flashing); kegSet(s.sink, held, { id: 2, at: { x: 5, y: 6 } }, SHADOW); return s.parts.find((p) => p.colour === KEGS.flameWarm)!.sx; };
    expect(warmAt(0)).not.toBe(warmAt(KEGS.flameBeat));
    expect(warmAt(0, 'off')).toBe(warmAt(KEGS.flameBeat, 'off'));
  });
});

describe('the blast', () => {
  const blast = (id: number, ago: number, flashing?: string): Pic[] => { const s = sinkOf(0, flashing); kegBlast(s.sink, held, { id, at: { x: 0, y: 0 }, ringL: RING, ago, strikeTicks: STRIKE }); return s.pics; };

  it('lives the strike\'s time times the look\'s lives and lays nothing after', () => {
    const life = kegBlastLife(STRIKE);
    expect(life).toBe(STRIKE * KEGS.blastLives);
    expect(blast(1, life - 1).length).toBeGreaterThan(0);
    const s = sinkOf(0);
    expect(kegBlast(s.sink, held, { id: 1, at: { x: 0, y: 0 }, ringL: RING, ago: life, strikeTicks: STRIKE })).toBe(false);
    expect(kegBlast(s.sink, held, { id: 1, at: { x: 0, y: 0 }, ringL: RING, ago: -1, strikeTicks: STRIKE })).toBe(false);
    expect(s.pics.length).toBe(0);
  });

  it('throws every splinter of the part once, each its own way', () => {
    for (const id of [0, 1, 7, 12345]) {
      const list = blastSplinters(id);
      expect(list.map((s) => s.piece).sort((a, b) => a - b)).toEqual(Array.from({ length: KEG_SPLINTERS }, (_, i) => i + 1));
      expect(new Set(list.map((s) => Math.round((((s.way % TURN) + TURN) % TURN) * 1e6))).size).toBe(KEG_SPLINTERS);
    }
    expect(splinters(blast(3, 4)).length).toBe(KEG_SPLINTERS);
  });

  it('two blasts side by side are never the same picture: no two of sixty ids that follow each other lay the same splinters or the same smoke (the draft of the sheets turned a blast by its id modulo 2 and 3: six pictures in all)', () => {
    for (const from of [0, 1000, 9007199254740000]) {
      const seen = new Map<string, number>();
      for (let id = from; id < from + 60; id++) {
        for (const ago of [0, STRIKE, STRIKE * 3]) {
          const all = blast(id, ago);
          const k = `${ago}:${key(splinters(all))}`;
          expect(seen.has(k), `ids ${seen.get(k)} and ${id} at ${ago}`).toBe(false);
          seen.set(k, id);
          const smoke = `smoke${ago}:${key(all.filter((p) => (KEG_PUFFS as readonly string[]).includes(p.frame)))}`;
          expect(seen.has(smoke), `smoke of ids ${seen.get(smoke)} and ${id} at ${ago}`).toBe(false);
          seen.set(smoke, id);
        }
      }
    }
  });

  it('neighbours are mirrored against each other and stand at least a fifth of a turn apart', () => {
    for (let id = 0; id < 200; id++) {
      const a = blastSeed(id), b = blastSeed(id + 1);
      expect(a.mirror).toBe(-b.mirror);
      const apart = Math.abs(Math.atan2(Math.sin(a.turn - b.turn), Math.cos(a.turn - b.turn)));
      expect(apart).toBeGreaterThan(TURN / 5);
    }
    // the same id is the same picture on every tick and on every machine
    expect(blastSeed(41)).toEqual(blastSeed(41));
    expect(key(blast(41, 5))).toBe(key(blast(41, 5)));
  });

  it('flashes with the strike alone: none after it, none under flashing off, plain paint at the reduced share under reduced', () => {
    expect(sparks(blast(1, 0)).map((p) => p.add)).toEqual([true]);
    expect(sparks(blast(1, STRIKE)).length).toBe(0);
    expect(sparks(blast(1, 0, 'off')).length).toBe(0);
    expect(sparks(blast(1, 0, 'reduced')).map((p) => [p.add, p.alpha <= KEGS.flashReduced])).toEqual([[false, true]]);
    // and the smoke and the splinters stand under every setting
    expect(splinters(blast(1, 0, 'off')).length).toBe(KEG_SPLINTERS);
  });

  it('answers to Effect brightness as the hit flashes do (game-plan/GAME-PLAN-settings.md l.34: "Dims player weapon, explosion and mutation layers"; the lead, Dec 5, 2026, 12:11 PM MT; RED before: the blast read no brightness): every piece of it, the flash, its glow, the smoke and the splinters, stands at the share handed, with no floor, and nothing else of it moves', () => {
    const at = (ago: number, bright?: number, flashing?: string): { parts: Part[]; pics: Pic[] } => { const s = sinkOf(0, flashing); kegBlast(s.sink, held, { id: 5, at: { x: 0, y: 0 }, ringL: RING, ago, strikeTicks: STRIKE, ...(bright === undefined ? {} : { bright }) }); return s; };
    const bare = (l: { alpha: number }[]): string => JSON.stringify(l.map((p) => ({ ...p, alpha: 0 })));
    expect(sparks(at(0).pics).length + at(0).parts.length).toBeGreaterThan(1);
    for (const ago of [0, 1, STRIKE - 1, STRIKE, STRIKE * 3]) for (const share of [0.5, 0.25]) {
      const full = at(ago), dim = at(ago, share);
      expect(full.pics.length + full.parts.length).toBeGreaterThan(0);
      expect(bare(dim.pics)).toBe(bare(full.pics));
      expect(bare(dim.parts)).toBe(bare(full.parts));
      dim.pics.forEach((p, i) => expect(p.alpha, `${p.frame} at ${ago}`).toBeCloseTo(full.pics[i]!.alpha * share, 12));
      // a glow is so many discs over each other (a soft edge): what the share holds is the paint of them together where all lie
      for (const colour of [KEGS.flameWarm, KEGS.flamePale]) expect(together(dim.parts, colour), `the glow at ${ago}`).toBeCloseTo(together(full.parts, colour) * share, 12);
    }
    // the whole share, or none handed: the blast as it was
    expect(JSON.stringify(at(2, 1))).toBe(JSON.stringify(at(2)));
    // a share past the whole lights nothing up, and none is no blast drawn at all
    expect(JSON.stringify(at(2, 1.7))).toBe(JSON.stringify(at(2)));
    for (const p of [...at(2, 0).pics, ...at(2, 0).parts]) expect(p.alpha).toBe(0);
    // the two settings together: under reduced the flash's paint is the reduced share of the brightness, never more
    expect(sparks(at(0, 0.5, 'reduced').pics).map((p) => [p.add, p.alpha <= KEGS.flashReduced * 0.5 + 1e-12])).toEqual([[false, true]]);
    expect(sparks(at(0, 0.5, 'off').pics).length).toBe(0);
  });

  it('under flashing reduced nothing of the flash lies over the smoke or the splinters (the lead, Dec 5, 2026, 12:27 PM MT: "the smear goes: lay the reduced flash UNDER the smoke and the splinters, or in the bursts own warm rim colour and not its pale core, so that nothing grey lies over the smoke"; RED before: the reduced flash was laid last, pale core and all): it is laid FIRST, in the warm colour alone, and under on it lies over them as it did', () => {
    const laidAt = (ago: number, flashing?: string): { order: string[]; parts: Part[]; pics: Pic[] } => { const s = sinkOf(0, flashing); kegBlast(s.sink, held, { id: 5, at: { x: 0, y: 0 }, ringL: RING, ago, strikeTicks: STRIKE }); return s; };
    const isFlash = (o: string): boolean => o.startsWith('fx-steel/') || o.startsWith('shape:');
    const isBody = (o: string): boolean => o.startsWith(`${KEG_PART}/`);
    for (let ago = 0; ago < STRIKE; ago++) {
      const red = laidAt(ago, 'reduced'), on = laidAt(ago);
      const lastFlash = Math.max(...red.order.map((o, i) => (isFlash(o) ? i : -1))), firstBody = red.order.findIndex(isBody);
      expect(lastFlash, `tick ${ago}: a reduced flash is laid`).toBeGreaterThanOrEqual(0);
      expect(firstBody).toBeGreaterThan(lastFlash);
      // no pale core, and the spark's picture is tinted the warm colour: plain paint, never added light, a fifth at most
      expect(red.parts.some((p) => p.colour === KEGS.flamePale), `tick ${ago}: no pale core`).toBe(false);
      expect(red.parts.some((p) => p.colour === KEGS.flameWarm)).toBe(true);
      expect(sparks(red.pics).map((p) => [p.add, p.tint, p.alpha <= KEGS.flashReduced])).toEqual([[false, KEGS.flameWarm, true]]);
      // under on: the flash over the smoke and the splinters, its pale core and its white spark as before
      const firstFlashOn = on.order.findIndex(isFlash), lastBodyOn = Math.max(...on.order.map((o, i) => (isBody(o) ? i : -1)));
      expect(firstFlashOn).toBeGreaterThan(lastBodyOn);
      expect(on.parts.some((p) => p.colour === KEGS.flamePale)).toBe(true);
      expect(sparks(on.pics).map((p) => [p.add, p.tint])).toEqual([[true, 0xffffff]]);
      // the smoke and the splinters themselves are the same pieces under both words
      expect(JSON.stringify(red.pics.filter((p) => isBody(p.frame)))).toBe(JSON.stringify(on.pics.filter((p) => isBody(p.frame))));
    }
  });

  it('is at full strength on the strike\'s first tick alone and gone with the strike: the flash\'s paint falls by one share of the strike a tick', () => {
    const spark = (ago: number): number | undefined => sparks(blast(1, ago))[0]?.alpha;
    expect(spark(0)).toBe(1);
    for (let ago = 1; ago < STRIKE; ago++) expect(spark(ago)!).toBeCloseTo(1 - ago / STRIKE, 12);
    expect(spark(STRIKE)).toBeUndefined();
  });

  it('keeps every splinter inside the ring and thins the smoke to nothing at the end', () => {
    const life = kegBlastLife(STRIKE);
    for (const id of [2, 3]) for (let ago = 0; ago < life; ago++) for (const p of splinters(blast(id, ago))) expect(Math.hypot(p.x, p.y / KEGS.splinterFlat)).toBeLessThanOrEqual(RING * (KEGS.splinterTo + KEGS.hop / KEGS.splinterFlat) + 1e-9);
    const last = blast(2, life - 1).filter((p) => (KEG_PUFFS as readonly string[]).includes(p.frame));
    expect(Math.max(...last.map((p) => p.alpha))).toBeLessThan(0.1);
  });
});

describe('the rolling keg', () => {
  const ways16 = Array.from({ length: 16 }, (_, i) => (TURN * i) / 16);

  it('rolls end on to the left and to the right, side on up and down, and is never turned more than an eighth of a turn', () => {
    expect(kegRollView(0, 0)).toEqual({ view: 'end', frame: 0, rot: 0, fuse: 0 });
    expect(kegRollView(Math.PI, 0).view).toBe('end');
    expect(kegRollView(Math.PI / 2, 0)).toEqual({ view: 'side', frame: 0, rot: 0, fuse: -1 });
    expect(kegRollView(-Math.PI / 2, 0).fuse).toBe(1);
    for (const w of ways16) expect(Math.abs(kegRollView(w, 0).rot)).toBeLessThanOrEqual(Math.PI / 4 + 1e-9);
  });

  it('shows its frames one after the other as it rolls on, and the other way about when it rolls back or up', () => {
    const on = [0, 1, 2, 3].map((s) => kegRollView(0, s).frame), back = [0, 1, 2, 3].map((s) => kegRollView(Math.PI, s).frame);
    expect(on).toEqual([0, 1, 2, 0]);
    expect(back).toEqual([0, 2, 1, 0]);
    expect(KEG_ROLL_FRAMES).toBe(3);
    // by the way rolled: a frame on after each share of a turn of its own girth
    const scale = kegRollScale(kegRollBroadest(held), 5);
    const stepL = Math.PI * SIDE.hL * scale * KEGS.rollStepOfTurn;
    const frameAt = (rolled: number): string => kegRollAt(held, { id: 1, front: { x: 0, y: 0 }, way: 0, rolled, laneWideL: 5 })!.name;
    expect(frameAt(stepL * 0.5)).toBe(`${KEG_PART}/end-1`);
    expect(frameAt(stepL * 1.5)).toBe(`${KEG_PART}/end-2`);
    expect(frameAt(stepL * 2.5)).toBe(`${KEG_PART}/end-3`);
    expect(frameAt(stepL * 3.5)).toBe(`${KEG_PART}/end-1`);
  });

  it('is a quarter larger than the standing keg where the lane has room, and the bound wins where it has not: never broader than the breadth the rules hurt with, on sixteen ways', () => {
    const broadest = kegRollBroadest(held);
    expect(broadest).toBe(Math.max(SIDE.wL, SIDE.hL, END.wL, END.hL));
    expect(kegRollScale(broadest, 1)).toBe(KEGS.rollLarger);
    expect(KEGS.rollLarger).toBe(1.25);
    const tight = 0.4;
    expect(kegRollScale(broadest, tight)).toBeCloseTo(tight / broadest, 12);
    for (const lane of [1, tight]) for (const w of ways16) {
      const d = kegRollAt(held, { id: 1, front: { x: 0, y: 0 }, way: w, rolled: 0.3, laneWideL: lane })!;
      // across its way: the side view lies with its breadth across, the end view with its breadth along
      const across = d.view === 'side' ? d.wL : d.hL;
      expect(across).toBeLessThanOrEqual(lane + 1e-9);
      expect(Math.max(d.wL, d.hL)).toBeLessThanOrEqual(lane + 1e-9);
    }
  });

  it('is set back from the front edge by half its drawn length along its way, so that its front stands on the point the rules hand', () => {
    for (const w of ways16) {
      const front = { x: 3, y: -2 };
      const d = kegRollAt(held, { id: 1, front, way: w, rolled: 0, laneWideL: 1 })!;
      const along = (front.x - d.ground.x) * Math.cos(w) + (front.y - d.ground.y) * Math.sin(w);
      const beside = -(front.x - d.ground.x) * Math.sin(w) + (front.y - d.ground.y) * Math.cos(w);
      expect(along).toBeCloseTo((d.view === 'side' ? d.hL : d.wL) / 2, 9);
      expect(beside).toBeCloseTo(0, 9);
      expect(d.y).toBeCloseTo(d.ground.y - d.hL * KEGS.rollLift, 9);
    }
  });

  it('end on: the light at the lid\'s upper rim and no spark over the lid; side on: the stub out of the keg\'s end with its light and its spark', () => {
    const end = sinkOf(0), side = sinkOf(0);
    kegRoll(end.sink, held, { id: 1, front: { x: 0, y: 0 }, way: 0, rolled: 0, laneWideL: 1 }, SHADOW);
    kegRoll(side.sink, held, { id: 1, front: { x: 0, y: 0 }, way: Math.PI / 2, rolled: 0, laneWideL: 1 }, SHADOW);
    expect(sparks(end.pics).length).toBe(0);
    expect(end.parts.filter((p) => p.shape === 'box').length).toBe(0);
    const d = kegRollAt(held, { id: 1, front: { x: 0, y: 0 }, way: 0, rolled: 0, laneWideL: 1 })!;
    const warm = end.parts.find((p) => p.colour === KEGS.flameWarm)!;
    // over the lid's middle, in the picture's upper half
    expect(warm.x).toBeCloseTo(d.x, 9);
    expect(warm.y).toBeLessThan(d.y + (KEGS.endLid - KEGS.endRim) * d.hL + 1e-9);
    expect(warm.y).toBeGreaterThan(d.y - d.hL / 2);
    expect(sparks(side.pics).length).toBe(1);
    expect(side.parts.filter((p) => p.shape === 'box').length).toBe(1);
    expect(side.parts.filter((p) => p.colour === KEGS.flameWarm).length).toBe(1);
  });
});

describe('the blast\'s flash, by whose pieces (the lead, Dec 5, 2026, 9:10 AM MT)', () => {
  const flash = (by: 'warm' | 'steel' | 'fire', flashing?: string, ago = 0): { parts: Part[]; pics: Pic[] } => {
    const was = KEG_FLASH.by;
    KEG_FLASH.by = by;
    const book: FrameBook = (name) => (name === 'fx-fireball/blast' ? { wL: 3, hL: 3, ax: 0.5, ay: 0.5 } : held(name));
    const s = sinkOf(0, flashing);
    try { kegBlast(s.sink, book, { id: 1, at: { x: 0, y: 0 }, ringL: RING, ago, strikeTicks: STRIKE }); } finally { KEG_FLASH.by = was; }
    return s;
  };
  const glow = (p: Part[]): Part[] => p.filter((x) => x.shape === 'disc' && (x.colour === KEGS.flameWarm || x.colour === KEGS.flamePale));

  it('the game stands on the powder\'s flash: the steel spark over a glow in the fuse\'s two colours, no piece of another part', () => {
    expect(KEG_FLASH.by).toBe('warm');
    const w = flash('warm');
    expect(sparks(w.pics).length).toBe(1);
    expect(glow(w.parts).some((x) => x.colour === KEGS.flameWarm)).toBe(true);
    expect(glow(w.parts).some((x) => x.colour === KEGS.flamePale)).toBe(true);
    expect(w.pics.every((x) => x.frame.startsWith('fx-steel/') || x.frame.startsWith(`${KEG_PART}/`))).toBe(true);
  });

  it('the glow never reaches past the ring\'s edge, on every tick of the strike (RED before: a disc\'s scale is its radius and the glow reached past the ring late in the strike)', () => {
    for (let ago = 0; ago < STRIKE; ago++) {
      const g = glow(flash('warm', undefined, ago).parts);
      expect(g.length).toBeGreaterThan(0);
      for (const d of g) { expect(Math.abs(d.sx)).toBeLessThanOrEqual(RING + 1e-9); expect(Math.abs(d.sy)).toBeLessThanOrEqual(RING + 1e-9); }
    }
  });

  it('the steel spark alone lays no glow; the Fireball\'s blast lays neither (the sheet\'s two others, named by the dev page alone)', () => {
    const st = flash('steel');
    expect(sparks(st.pics).length).toBe(1);
    expect(glow(st.parts).length).toBe(0);
    const fi = flash('fire');
    expect(sparks(fi.pics).length).toBe(0);
    expect(glow(fi.parts).length).toBe(0);
    expect(fi.pics.filter((x) => x.frame === 'fx-fireball/blast').length).toBe(1);
  });

  it('under flashing off the powder\'s flash lays nothing; reduced: its spark is plain paint at the reduced share', () => {
    const off = flash('warm', 'off');
    expect(sparks(off.pics).length).toBe(0);
    expect(glow(off.parts).length).toBe(0);
    const red = flash('warm', 'reduced');
    expect(sparks(red.pics).map((x) => [x.add, x.alpha <= KEGS.flashReduced])).toEqual([[false, true]]);
  });
});

describe('the kegs in the game: the lines of index.ts and the facts read by name', () => {
  it('installEffects names one line a look on the kind burst, in every form, for the shared pack (RED before the build: no line named a keg)', () => {
    const lines: string[] = [];
    const n = installEffects({ paint: (pack, kind, look, form) => { lines.push([pack, kind, look, form].join('|')); }, frameInfo: none, ANY: '*' });
    expect(n).toBe(lines.length);
    expect(KEG_KIND).toBe('burst');
    expect([...KEG_LOOKS]).toEqual(['keg_lob', 'keg_set', 'keg_blast', 'keg_roll']);
    // RESTATED Dec 10, 2026 for the chain of the censer hauled back (haulchain.test.ts; the keeper's row O2857): one line more on the kind, a look of its own after the kegs' four and none of KEG_LOOKS
    expect(lines.filter((l) => l.includes('|keg_'))).toEqual([...KEG_LOOKS.map((l) => `${PACK}|${KEG_KIND}|${l}|*`), `${PACK}|${CHAIN_KIND}|${CHAIN_LOOK}|*`]);
    // and the death's line of every look stands beside them, so a keg's own line is the more exact one
    expect(lines).toContain(`${PACK}|burst|*|*`);
  });

  it('reads its facts by name: the plan\'s shadow of a shot, a boss\'s body radius, the Keg Lob\'s strike and the Fuse Roll\'s lane', () => {
    const f = kegFacts();
    expect(f.shadowAlpha).toBe(settingNumber('shot_shadow_alpha'));
    expect(f.pawUpL).toBe(KEGS.pawRadii * settingNumber('enemy_boss_body_radius_L'));
    expect(f.strikeTicks).toBe(Math.max(1, ticksOf(kitCardNumber('Bo1', 'Strike', 'time_s'))));
    expect(f.laneWideL).toBe(kitCardNumber('Bo2', 'Tell', 'wide_L'));
    expect(kegBlastLifeTicks()).toBe(kegBlastLife(f.strikeTicks));
    expect(kegBlastLifeTicks()).toBeGreaterThan(f.strikeTicks);
  });

  const FACTS = { shadowAlpha: SHADOW, pawUpL: 1.2, strikeTicks: STRIKE, laneWideL: 1 };
  const item = (o: Record<string, number>): never => ({ id: 7, x: 3, y: 2, x2: 0, y2: 0, size: RING, angle: 0, t: 0, ...o }) as never;
  const laid = (f: (sink: WorldSink) => void, now = 5): string => { const s = sinkOf(now); f(s.sink); return JSON.stringify([s.parts, s.pics]); };

  /** The shadow of the keg in the air: the soft disc's parts on the ring's middle of `item` (x 3, y 2), in the shadow's colour. */
  const isShadow = (p: Part): boolean => p.shape === 'disc' && p.x === 3 && p.y === 2 && p.colour === edgeAndShadow().shadowRgb;
  /** What a call lays, less the shadow's discs. */
  const lessShadow = (f: (sink: WorldSink) => void, now = 5): string => { const s = sinkOf(now); f(s.sink); return JSON.stringify([s.parts.filter((p) => !isShadow(p)), s.pics]); };

  it('the keg in the air by the form of the scene\'s item (the lead\'s ruling of Dec 7, 2026, 4:20 PM MT: "the keg\'s shadow an item of its own, laid under the bodies with the ring, and the keg in the air over them"): on the form shadow the soft disc alone, on any other the keg, its fuse and its light and no disc; the two together are what kegLob lays', () => {
    const lob = { id: 7, from: { x: -4, y: 1, up: FACTS.pawUpL }, to: { x: 3, y: 2 }, ringL: RING };
    for (const t of [0, 0.4, 1]) {
      const both = sinkOf(5), shadow = sinkOf(5), keg = sinkOf(5), other = sinkOf(5);
      kegLob(both.sink, held, { ...lob, share: t }, SHADOW);
      kegPainter('keg_lob', held, () => FACTS)(item({ x2: -4, y2: 1, t, form: KEG_SHADOW_FORM } as never), shadow.sink);
      kegPainter('keg_lob', held, () => FACTS)(item({ x2: -4, y2: 1, t, form: '' } as never), keg.sink);
      kegPainter('keg_lob', held, () => FACTS)(item({ x2: -4, y2: 1, t, form: 'another' } as never), other.sink);
      // the shadow's item: the discs and nothing else
      expect(shadow.pics.length, `t ${t}: no picture on the form shadow`).toBe(0);
      expect(shadow.parts.length, `t ${t}: the discs of the shadow`).toBe(KEGS.shadowDiscs);
      expect(shadow.parts.every(isShadow), `t ${t}`).toBe(true);
      // the keg's item: no disc of the shadow, and the keg, its fuse and its light
      expect(keg.parts.filter(isShadow).length, `t ${t}: no disc of the shadow on the keg's item`).toBe(0);
      expect(keg.pics.some((p) => p.frame === `${KEG_PART}/stand-1`), `t ${t}`).toBe(true);
      expect(keg.parts.filter((p) => p.shape === 'box').length, `t ${t}: the fuse`).toBe(1);
      expect(JSON.stringify([other.parts, other.pics]), `t ${t}: any other form is the keg's`).toBe(JSON.stringify([keg.parts, keg.pics]));
      // together, the shadow first: what one call of kegLob lays
      expect(JSON.stringify([[...shadow.parts, ...keg.parts], [...shadow.pics, ...keg.pics]]), `t ${t}: the two together`).toBe(JSON.stringify([both.parts, both.pics]));
    }
    // the other looks read no form: a keg set on the ground keeps its disc in its own call
    expect(laid((s) => kegPainter('keg_set', held, () => FACTS)(item({ form: KEG_SHADOW_FORM } as never), s))).toBe(laid((s) => kegPainter('keg_set', held, () => FACTS)(item({}), s)));
    // Regional payloads own their picture but use this same shadow layer.
    const regional = sinkOf(5);
    kegPainter('keg_lob', none, () => FACTS)(item({ t: .5, form: KEG_SHADOW_FORM } as never), regional.sink);
    expect(regional.parts).toHaveLength(KEGS.shadowDiscs);
    expect(regional.parts.every(isShadow)).toBe(true);
    expect(regional.pics).toHaveLength(0);
    // A measuring still omits the shadow even when the pack is present.
    expect(laid((s) => kegPainter('keg_lob', held, () => FACTS, true)(item({ t: 0.5, form: KEG_SHADOW_FORM } as never), s))).toBe('[[],[]]');
  });

  // THE CENSER HAULED BACK along the lane of Snag the Chain (Land 8) is listed by the scene as this painter's own item of the rolling keg (the scene builder's
  // mail of Dec 10, 2026, 4:28 PM MT, his head 441f48b3): while the haul is TOLD the item lies at the lane's far end with `flown` 0, and the sink's `now` is
  // then BEFORE the item's `stateSince`. Answered by this painter at 4:31 PM MT: nothing breaks, the roll reads no age. This clause holds the answer.
  it('the roll reads no age: an item listed before its own `stateSince` (a haul that is told, `flown` 0) lays what it lays after it, the keg at the front point and nothing beside', () => {
    const roll = kegPainter('keg_roll', held, () => FACTS);
    const told = (o: Record<string, number>, now = 5): string => laid((s) => roll(item({ angle: 0.3, flown: 0, ...o }), s), now);
    const plain = told({});
    expect(plain).not.toBe('[[],[]]');
    const ages: Record<string, number>[] = [{ stateSince: 40, until: 90 }, { stateSince: 5, until: 6 }, { stateSince: -3, until: 2 }, { stateSince: 40, until: 90, t: 0 }, { stateSince: 40, until: 90, t: 1 }, { since: 40 }];
    for (const o of ages) {
      expect(told(o), JSON.stringify(o)).toBe(plain);
    }
    // what the keg's small fire does by the sink's clock it does by the clock alone (the beat of its flame), the same before the item's own time and after it
    for (const now of [0, 5, 6, 7, 40, 41]) expect(told({ stateSince: 40, until: 90 }, now), `now ${now}`).toBe(told({}, now));
    // and it lies where the scene says: the front point, whatever the age
    const at = kegRollAt(held, { id: 7, front: { x: 3, y: 2 }, way: 0.3, rolled: 0, laneWideL: FACTS.laneWideL })!;
    const s = sinkOf(5);
    roll(item({ angle: 0.3, flown: 0, stateSince: 40, until: 90 }), s.sink);
    const keg = s.pics.find((p) => p.frame === at.name)!;
    expect([keg.x, keg.y]).toEqual([at.x, at.y]);
  });

  it('each look\'s painter is its own thing on the scene\'s item: the lob from x2, y2 at the paw\'s height, the blast at t of its life, the roll by its front point, its heading and the L flown', () => {
    // The keg in the air on the scene's item of no form: what kegLob lays less its shadow, which is an item of its own (the clause below).
    expect(laid((s) => kegPainter('keg_lob', held, () => FACTS)(item({ x2: -4, y2: 1, t: 0.4 }), s)))
      .toBe(lessShadow((s) => { kegLob(s, held, { id: 7, from: { x: -4, y: 1, up: FACTS.pawUpL }, to: { x: 3, y: 2 }, ringL: RING, share: 0.4 }, SHADOW); }));
    expect(laid((s) => kegPainter('keg_set', held, () => FACTS)(item({}), s)))
      .toBe(laid((s) => { kegSet(s, held, { id: 7, at: { x: 3, y: 2 } }, SHADOW); }));
    const life = kegBlastLife(STRIKE);
    expect(laid((s) => kegPainter('keg_blast', held, () => FACTS)(item({ t: 0.5 }), s)))
      .toBe(laid((s) => { kegBlast(s, held, { id: 7, at: { x: 3, y: 2 }, ringL: RING, ago: 0.5 * life, strikeTicks: STRIKE }); }));
    expect(laid((s) => kegPainter('keg_roll', held, () => FACTS)(item({ angle: 1.1, flown: 2.5 }), s)))
      .toBe(laid((s) => { kegRoll(s, held, { id: 7, front: { x: 3, y: 2 }, way: 1.1, rolled: 2.5, laneWideL: FACTS.laneWideL }, SHADOW); }));
    // every one of them lays something
    for (const look of KEG_LOOKS) expect(laid((s) => kegPainter(look, held, () => FACTS)(item({ t: 0.5, flown: 1 }), s))).not.toBe('[[],[]]');
  });

  it('the game\'s blast is dimmed by the player\'s Effect brightness as the sink says it, and the keg in the air, set and rolling are not (l.34: "without dimming enemy danger marks, enemy shots in flight"; RED before: the line of index.ts handed the painter no settings)', () => {
    const painters = new Map<string, (item: never, sink: WorldSink) => void>();
    installEffects({ paint: (_pack, _kind, look, _form, painter) => { painters.set(String(look), painter as never); }, frameInfo: held, ANY: '*' });
    const by = (look: string, pct?: number): { parts: Part[]; pics: Pic[] } => { const s = sinkOf(5, undefined, pct); painters.get(look)!(item({ t: 0.02, flown: 1, x2: -4, y2: 1 }), s.sink); return s; };
    const full = by('keg_blast', 100), half = by('keg_blast', 50);
    expect(full.pics.length).toBeGreaterThan(0);
    expect(full.parts.length).toBeGreaterThan(0);
    half.pics.forEach((p, i) => expect(p.alpha, p.frame).toBeCloseTo(full.pics[i]!.alpha * 0.5, 12));
    for (const colour of [KEGS.flameWarm, KEGS.flamePale]) expect(together(half.parts, colour)).toBeCloseTo(together(full.parts, colour) * 0.5, 12);
    for (const look of ['keg_lob', 'keg_set', 'keg_roll']) { const dim = by(look, 25), whole = by(look, 100); expect(JSON.stringify([dim.parts, dim.pics]), look).toBe(JSON.stringify([whole.parts, whole.pics])); expect(whole.pics.length, look).toBeGreaterThan(0); }
    // and the painter named without settings (a sheet's) reads none
    expect(laid((s) => kegPainter('keg_blast', held, () => FACTS)(item({ t: 0.02 }), s))).toBe(laid((s) => kegPainter('keg_blast', held, () => FACTS, false, () => ({ blood: true, brightness: 1 }))(item({ t: 0.02 }), s)));
    expect(laid((s) => kegPainter('keg_blast', held, () => FACTS, false, () => ({ blood: true, brightness: 0.5 }))(item({ t: 0.02 }), s))).not.toBe(laid((s) => kegPainter('keg_blast', held, () => FACTS)(item({ t: 0.02 }), s)));
  });

  it('where the pack holds no keg (another land) every painter lays nothing', () => {
    for (const look of KEG_LOOKS) expect(laid((s) => kegPainter(look, none, () => FACTS)(item({ t: 0.5, flown: 1 }), s))).toBe('[[],[]]');
  });

  it('alone (a sheet\'s measuring still) no blast is laid and the others lay their keg\'s picture and nothing else', () => {
    expect(laid((s) => kegPainter('keg_blast', held, () => FACTS, true)(item({ t: 0.5 }), s))).toBe('[[],[]]');
    for (const look of ['keg_lob', 'keg_set', 'keg_roll'] as const) {
      const s = sinkOf(5);
      kegPainter(look, held, () => FACTS, true)(item({ t: 0.5, flown: 1 }), s.sink);
      expect(s.parts.length).toBe(0);
      expect(s.pics.length).toBe(1);
      expect(s.pics[0]!.frame.startsWith(`${KEG_PART}/`)).toBe(true);
    }
  });
});
