// THE WHITE SHAPE OF A BIG BODY'S KEY, MADE AT THE DRAW (the lead's order of Dec 4, 2026, 11:12 PM MT: "Move your
// three lays to shapeOf ..., red first; your flash frames then leave part.json, the files kept in assets-src";
// ruled 11:18 PM MT: "your painters call the sink's shapeOf on the key's own name and numbers where the sink has
// the word, the stored flash frame by picture only where the book still holds one, else nothing; a test of your
// own over all 673 files and the lays call for call"). The three lays are the white of a hit, the tint of a
// reduced hit (painter.ts, elite.ts) and the lines of the veteran ring (elite.ts); the painted rim of a named
// elite (`rim-`) is no key's shape and stays a stored frame. This file holds:
//   1. THE RULE, to every file: `flash/<key>.png` of each part is its key's own shape in white, byte for byte
//      (white, and as clear as the key's pixel; a clear pixel nothing), so the sink's word on the key's frame
//      gives what the stored frame gave;
//   2. THE LAYS, call for call: with the word the painter asks `shapeOf` of the key's own frame by the numbers it
//      asked `picture` of the stored frame by, in the same place of the order; with the word it asks no stored
//      frame whether the book holds one or not; without the word it lays the stored frame where the book holds
//      one and nothing where it does not; and nothing else moves;
//   3. THE PARTS: no part.json of a big body names a `flash-` frame, and the file of every key's shape stands
//      beside it in assets-src/ still.
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { wholePart } from '../../../../src/world/bodies/big/whole-part.mjs';
import { describe, expect, it } from 'vitest';
import type { WorldItem, WorldPainter, WorldSink } from '../../../../src/contracts/world';
import { FLAG } from '../../../../src/world/index';
import { FLASHING_OFF, FLASHING_REDUCED, reducedHitTint } from '../../../../src/world/bodies/plan';
import { hitPulseRgb } from '../../../../src/world/bodies/big/plan';
import { veteranBit } from '../../../../src/world/bodies/regular';
import type { FrameBook, FrameFacts } from '../../../../src/world/bodies/regular';
import { CAPTAIN_PART, GIANT_ACOLYTE_PART, GIANT_BOAR_PART, GIANT_DRAUGR_PART, GIANT_DROWNED_PART, GIANT_GLOAM_PART, GIANT_GOLEM_PART, GIANT_HOUND_PART, GIANT_JACKAL_PART, GIANT_KNIGHT_PART, GIANT_LANCER_PART, GIANT_LEECH_PART, GIANT_RAMMER_PART, GIANT_RAM_PART, GIANT_REDCAP_PART, GIANT_SKITTERER_PART, GIANT_STALKER_PART, GIANT_THRALL_PART, GIANT_TREANT_PART, GIANT_TROLL_PART, GIANT_WHEEL_PART, GIANT_WOLF_PART, HOUNDMASTER_PART, OGRE_PART, bigPainter, captainBody, chargerGiantBody, elitePainter, flankerGiantBody, giantBody, heavyGiantBody, houndmasterBody, ogreBody } from '../../../../src/world/bodies/big/index';
import { GIANT_JUGGERNAUT_PART } from '../../../../src/world/bodies/big/charger';
import { GIANT_HELLHOUND_PART } from '../../../../src/world/bodies/big/flanker';
import { GIANT_ASH_PART } from '../../../../src/world/bodies/big/giant';
import { STORED_SHAPE, layShape } from '../../../../src/world/bodies/big/shape';
import { readPng } from '../png';

/** The time a test that decodes a part's every key and its shape may take (a time of the test runner, no number of the game). */
const FILES_MS = 180_000;
const ROOT = resolve('.');
const KEYS = (JSON.parse(readFileSync(join(ROOT, 'src/world/bodies/big/keys.json'), 'utf8')) as { parts: Record<string, unknown> }).parts;
const PARTS = Object.keys(KEYS);
interface Part { frames: { name: string; file: string; of?: string[] }[]; looks: { sets: Record<string, string[]> }[] }
const partOf = (part: string): Part => wholePart(part, ROOT) as Part;
/** The keys of a part: the frames its one look names, clip by clip. */
const keysOf = (part: Part): string[] => Object.values(part.looks[0]!.sets).flat();
/** The folder of a part that holds each key's shape in white. */
const SHAPES = 'flash';
/** The file of a key, as the part names it: a key of a body painted in layers may stand in a folder of its own. */
// A KEY WITH ITS DARK EDGE BAKED IN (assets-src/body-common/bake.py: the frame names baked/<key>.png and, in `of`, the two
// files it is made of, the key first) keeps its PLAIN key beside it, and the stored shape is that plain key's: the part's
// derive script makes it of keys/<key>.png. (At the draw the shape is made of the pack's own frame: shape.ts.)
const fileOf = (part: Part, key: string): string => { const f = part.frames.find((x) => x.name === key)!; return f.of?.[0] ?? f.file; };
const CHANNELS = 4, FULL = 0xff;

/** How many bytes of a stored shape are not the rule's: white, as clear as the key's own pixel, a clear pixel nothing. */
function off(key: Uint8Array, shape: Uint8Array): number {
  let n = 0;
  for (let i = 0; i < key.length; i += CHANNELS) {
    const clear = key[i + CHANNELS - 1]!, white = clear === 0 ? 0 : FULL;
    if (shape[i] !== white) n++;
    if (shape[i + 1] !== white) n++;
    if (shape[i + 2] !== white) n++;
    if (shape[i + CHANNELS - 1] !== clear) n++;
  }
  return n;
}

describe('1. the rule, to every file: a big body\'s stored shape is its key\'s own shape in white', () => {
  it('RED CONTROL: one byte of a shape off the rule is counted, in a colour and in the clearness alike', () => {
    const key = Uint8Array.from([10, 20, 30, FULL, 200, 100, 50, 1, 9, 9, 9, 0]);
    const shape = Uint8Array.from([FULL, FULL, FULL, FULL, FULL, FULL, FULL, 1, 0, 0, 0, 0]);
    expect(off(key, shape)).toBe(0);
    for (const at of [0, 3, 7, 8, 11]) { const bad = shape.slice(); bad[at] = bad[at]! ^ 1; expect(off(key, bad), `byte ${at}`).toBe(1); }
  });

  let files = 0;
  for (const name of PARTS) {
    it(`${name}: every key has its shape beside it, of the key's size, and no byte of it is off the rule`, () => {
      const part = partOf(name), keys = keysOf(part);
      expect(keys.length).toBeGreaterThan(0);
      for (const key of keys) {
        const plain = readPng(join(ROOT, 'assets-src', name, fileOf(part, key))), shape = readPng(join(ROOT, 'assets-src', name, SHAPES, `${key}.png`));
        expect([shape.width, shape.height], key).toEqual([plain.width, plain.height]);
        expect(`${key}: ${off(plain.rgba, shape.rgba)} bytes off`).toBe(`${key}: 0 bytes off`);
        files++;
      }
    }, FILES_MS);
  }
  it('and that is every key of every part of keys.json, one shape a key', () => {
    expect(files).toBe(PARTS.reduce((n, name) => n + keysOf(partOf(name)).length, 0));
    expect(files).toBeGreaterThan(PARTS.length);
  });
});

// ---- 2. the lays ----

const itemOf = (look: string, form: string, over: Record<string, unknown> = {}): WorldItem => ({ kind: 'enemy', id: 0, x: 3, y: 4, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look, form, t: 0, value: 1, flags: FLAG.flash, ...over } as WorldItem);
const giant = giantBody(), ogre = ogreBody(), captain = captainBody(), hound = flankerGiantBody(), rammer = chargerGiantBody();
const thrall = giantBody(GIANT_THRALL_PART), wolf = flankerGiantBody(GIANT_WOLF_PART), treant = heavyGiantBody(GIANT_TREANT_PART);
const drowned = giantBody(GIANT_DROWNED_PART), leech = flankerGiantBody(GIANT_LEECH_PART), troll = heavyGiantBody(GIANT_TROLL_PART);
const skitterer = giantBody(GIANT_SKITTERER_PART), jackal = flankerGiantBody(GIANT_JACKAL_PART), golem = heavyGiantBody(GIANT_GOLEM_PART);
const draugr = giantBody(GIANT_DRAUGR_PART), stalker = flankerGiantBody(GIANT_STALKER_PART), ram = chargerGiantBody(GIANT_RAM_PART);
const redcap = giantBody(GIANT_REDCAP_PART), gloam = flankerGiantBody(GIANT_GLOAM_PART), knight = heavyGiantBody(GIANT_KNIGHT_PART);
const acolyte = giantBody(GIANT_ACOLYTE_PART), wheel = flankerGiantBody(GIANT_WHEEL_PART), lancer = chargerGiantBody(GIANT_LANCER_PART);
const ash = giantBody(GIANT_ASH_PART), hellhound = flankerGiantBody(GIANT_HELLHOUND_PART), juggernaut = chargerGiantBody(GIANT_JUGGERNAUT_PART);
const houndmaster = houndmasterBody();
/** The moments of a fight's body and of a named elite, as tests/world/bodies/big/top.test.ts walks them: every key of the part is shown by one. */
const fight = (body: typeof giant): Record<string, unknown>[] => {
  const out: Record<string, unknown>[] = [{}, { deadAt: 0 }];
  for (const state of ['entry', 'approach', 'rest', 'opening', 'wallStun', 'wrongFoot', 'crouch', 'slam']) out.push({ state, until: 130 });
  for (const a of body.clips.attacks) for (const state of ['tell', 'strike', 'recovery']) out.push({ state, until: 130, card: a.names[0] });
  return out.flatMap((m) => [m, { ...m, hitAt: 0 }, { ...m, hitAt: 100 }]);
};
const duel = (body: typeof captain): Record<string, unknown>[] => {
  const out: Record<string, unknown>[] = [{}, { speed: 0 }, { since: 0 }, { hitAt: 0 }, { deadAt: 0 }];
  body.clips.attacks.forEach((_, k) => { for (const state of ['tell', 'strike', 'recover']) out.push({ state, until: 130, card: k }, { state, until: 130, card: k, hitAt: 0 }, { state, until: 130, card: k, hitAt: 100 }); });
  return out;
};
const VET = veteranBit();
const BIG: readonly { name: string; part: string; form: string; elite: boolean; painter: (book: FrameBook) => WorldPainter; moments: Record<string, unknown>[] }[] = [
  { name: 'Giant Boar Raider', part: GIANT_BOAR_PART, form: 'giant', elite: false, painter: (book) => bigPainter(giant, book), moments: fight(giant) },
  { name: 'Siege-Breaker Ogre', part: OGRE_PART, form: 'boss', elite: false, painter: (book) => bigPainter(ogre, book), moments: fight(ogre) },
  { name: 'Ironclad Captain', part: CAPTAIN_PART, form: 'namedElite', elite: true, painter: (book) => elitePainter(captain, book), moments: duel(captain) },
  { name: 'Giant Gargoyle Hound', part: GIANT_HOUND_PART, form: 'giant', elite: false, painter: (book) => bigPainter(hound, book), moments: fight(hound) },
  { name: 'Giant Battering Rammer', part: GIANT_RAMMER_PART, form: 'giant', elite: false, painter: (book) => bigPainter(rammer, book), moments: fight(rammer) },
  { name: 'Giant Briar Thrall', part: GIANT_THRALL_PART, form: 'giant', elite: false, painter: (book) => bigPainter(thrall, book), moments: fight(thrall) },
  { name: 'Giant Dire Wolf', part: GIANT_WOLF_PART, form: 'giant', elite: false, painter: (book) => bigPainter(wolf, book), moments: fight(wolf) },
  { name: 'Giant Barkskin Treant', part: GIANT_TREANT_PART, form: 'giant', elite: false, painter: (book) => bigPainter(treant, book), moments: fight(treant) },
  { name: 'Giant Bog Drowned', part: GIANT_DROWNED_PART, form: 'giant', elite: false, painter: (book) => bigPainter(drowned, book), moments: fight(drowned) },
  { name: 'Giant Marsh Leech', part: GIANT_LEECH_PART, form: 'giant', elite: false, painter: (book) => bigPainter(leech, book), moments: fight(leech) },
  { name: 'Giant Mire Troll', part: GIANT_TROLL_PART, form: 'giant', elite: false, painter: (book) => bigPainter(troll, book), moments: fight(troll) },
  { name: 'Houndmaster', part: HOUNDMASTER_PART, form: 'namedElite', elite: true, painter: (book) => elitePainter(houndmaster, book), moments: duel(houndmaster) },
  { name: 'Giant Sand Skitterer', part: GIANT_SKITTERER_PART, form: 'giant', elite: false, painter: (book) => bigPainter(skitterer, book), moments: fight(skitterer) },
  { name: 'Giant Jackal Raider', part: GIANT_JACKAL_PART, form: 'giant', elite: false, painter: (book) => bigPainter(jackal, book), moments: fight(jackal) },
  { name: 'Giant Sandstone Golem', part: GIANT_GOLEM_PART, form: 'giant', elite: false, painter: (book) => bigPainter(golem, book), moments: fight(golem) },
  { name: 'Giant Frost Draugr', part: GIANT_DRAUGR_PART, form: 'giant', elite: false, painter: (book) => bigPainter(draugr, book), moments: fight(draugr) },
  { name: 'Giant Snow Stalker', part: GIANT_STALKER_PART, form: 'giant', elite: false, painter: (book) => bigPainter(stalker, book), moments: fight(stalker) },
  { name: 'Giant Glacial Ram', part: GIANT_RAM_PART, form: 'giant', elite: false, painter: (book) => bigPainter(ram, book), moments: fight(ram) },
  { name: 'Giant Redcap Cutthroat', part: GIANT_REDCAP_PART, form: 'giant', elite: false, painter: (book) => bigPainter(redcap, book), moments: fight(redcap) },
  { name: 'Giant Gloam Hound', part: GIANT_GLOAM_PART, form: 'giant', elite: false, painter: (book) => bigPainter(gloam, book), moments: fight(gloam) },
  { name: 'Giant Blackthorn Knight', part: GIANT_KNIGHT_PART, form: 'giant', elite: false, painter: (book) => bigPainter(knight, book), moments: fight(knight) },
  { name: 'Giant Marble Acolyte', part: GIANT_ACOLYTE_PART, form: 'giant', elite: false, painter: (book) => bigPainter(acolyte, book), moments: fight(acolyte) },
  { name: 'Giant Brazen Eye-Wheel', part: GIANT_WHEEL_PART, form: 'giant', elite: false, painter: (book) => bigPainter(wheel, book), moments: fight(wheel) },
  { name: 'Giant Dawn Lancer', part: GIANT_LANCER_PART, form: 'giant', elite: false, painter: (book) => bigPainter(lancer, book), moments: fight(lancer) },
  // land 6's three (game-plan/boss-cards/LA6-ashen-citadel.md l.169 to l.209): working looks, in no pack of the game
  { name: 'Giant Ash Thrall', part: GIANT_ASH_PART, form: 'giant', elite: false, painter: (book) => bigPainter(ash, book), moments: fight(ash) },
  { name: 'Giant Hellhound', part: GIANT_HELLHOUND_PART, form: 'giant', elite: false, painter: (book) => bigPainter(hellhound, book), moments: fight(hellhound) },
  { name: 'Giant Iron Juggernaut', part: GIANT_JUGGERNAUT_PART, form: 'giant', elite: false, painter: (book) => bigPainter(juggernaut, book), moments: fight(juggernaut) },
];

/** One call of a sink: by `picture` or by `shapeOf`, the frame and the numbers in the contract's own order. */
type Call = { by: 'picture' | 'shapeOf'; frame: string; numbers: readonly (number | boolean | undefined)[] };
function sinkOf(now: number, word: boolean, flashing: string | undefined): { calls: Call[]; sink: WorldSink } {
  const calls: Call[] = [];
  const sink = {
    now,
    ...(flashing === undefined ? {} : { flashing }),
    add: () => { throw new Error('a painted body lays no stand-in shape'); },
    picture: (frame: string, ...numbers: (number | boolean | undefined)[]) => { calls.push({ by: 'picture', frame, numbers }); },
    ...(word ? { shapeOf: (frame: string, ...numbers: (number | boolean | undefined)[]) => { calls.push({ by: 'shapeOf', frame, numbers }); } } : {}),
  } as unknown as WorldSink;
  return { calls, sink };
}
/** The frame of a part's key that a name speaks of, and whether the name is the stored shape's. */
const storedOf = (frame: string): string | null => {
  const cut = frame.indexOf('/'), short = frame.slice(cut + 1);
  return short.startsWith(STORED_SHAPE) ? `${frame.slice(0, cut + 1)}${short.slice(STORED_SHAPE.length)}` : null;
};
/**
 * The test's own books. A key's every frame (the key, its outline, its rim, its stored shape) has the key's size
 * and anchor, as the packs have it, and no two keys have the same: so a call's numbers say which key's they are.
 * `whole` holds every frame; `bare` holds no stored shape, as a pack does once they have left it.
 */
const whole: FrameBook = (name): FrameFacts => {
  const key = name.slice(name.indexOf('/') + 1).replace(/^(?:edge|rim|flash)-/, '');
  let n = 0;
  for (let i = 0; i < key.length; i++) n = (n * 31 + key.charCodeAt(i)) % 9973;
  return { wL: 1 + (n % 7) / 8, hL: 2 + (n % 5) / 8, ax: 0.5 - (n % 3) / 16, ay: 0.9 - (n % 2) / 16 };
};
const bare: FrameBook = (name) => (storedOf(name) === null ? whole(name) : null);
/** The words of the player's `flashing` a sink carries: none, the setting's first, the reduced, the off. */
const WORDS = [undefined, 'on', FLASHING_REDUCED, FLASHING_OFF] as const;
/** The ticks a moment is looked at: enough for every key of a clip, a hit's tint inside its time and past it. A count of the test. */
const TICKS = 130, STEP = 3;
/** The colour the bodies' plan hands for the tint under Flashing reduced. */
const TINT_RGB = reducedHitTint().rgb;

/** Two lists of calls are the same, call for call and number for number (the quick look; a difference is then said by `expect`). */
function same(a: readonly Call[], b: readonly Call[]): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    const x = a[i]!, y = b[i]!;
    if (x.by !== y.by || x.frame !== y.frame || x.numbers.length !== y.numbers.length) return false;
    for (let k = 0; k < x.numbers.length; k++) if (!Object.is(x.numbers[k], y.numbers[k])) return false;
  }
  return true;
}

describe('2. the lays, call for call: the key\'s shape by the sink\'s word, the stored frame only without it', () => {
  it('layShape: the word asks the key\'s own frame by the key\'s numbers; without it the stored frame by its own, and nothing where the book holds none', () => {
    const key: FrameFacts = { wL: 2, hL: 3, ax: 0.25, ay: 1 }, kept: FrameFacts = { wL: 5, hL: 7, ax: 0.75, ay: 0.5 };
    const book: FrameBook = (name) => (name === 'a-part/move-1' ? key : name === `a-part/${STORED_SHAPE}move-1` ? kept : null);
    const size = (f: FrameFacts): readonly [number, number] => [f.wL * 2, f.hL * 4];
    const made = sinkOf(0, true, undefined), stored = sinkOf(0, false, undefined), none = sinkOf(0, false, undefined);
    layShape(made.sink, book, 'a-part', 'move-1', key, size, 8, 9, 0.5, 0x123456, 0.25);
    layShape(stored.sink, book, 'a-part', 'move-1', key, size, 8, 9, 0.5, 0x123456, 0.25);
    layShape(none.sink, () => null, 'a-part', 'move-1', key, size, 8, 9, 0.5, 0x123456, 0.25);
    expect(made.calls).toEqual([{ by: 'shapeOf', frame: 'a-part/move-1', numbers: [8, 9, 4, 12, 0.5, 0x123456, 0.25, 0.25, 1] }]);
    expect(stored.calls).toEqual([{ by: 'picture', frame: `a-part/${STORED_SHAPE}move-1`, numbers: [8, 9, 10, 28, 0.5, 0x123456, 0.25, 0.75, 0.5] }]);
    expect(none.calls).toEqual([]);
  });

  for (const b of BIG) {
    it(`${b.name}: every shape he lays (the hit's white, the reduced hit's tint${b.elite ? ', the veteran ring\'s lines' : ''}) is asked of the key's own frame by the same numbers, in the same place of the order`, () => {
      const look = (KEYS[b.part] as { look: string }).look;
      const seen = { white: 0, tint: 0, ring: 0, none: 0, keys: new Set<string>() };
      const flagsOf = b.elite ? [FLAG.flash, FLAG.flash | VET, VET, FLAG.flash | FLAG.untargetable] : [FLAG.flash, FLAG.flash | FLAG.untargetable, 0];
      const paintStored = b.painter(whole), paintBare = b.painter(bare);
      for (const moment of b.moments) for (const flags of flagsOf) for (const word of WORDS) for (let now = 0; now < TICKS; now += STEP) {
        const it0 = itemOf(look, b.form, { ...moment, flags, facing: (now / STEP) % 2 === 0 ? 1 : -1 });
        const run = (has: boolean, paint: WorldPainter): Call[] => { const s = sinkOf(now, has, word); paint(it0, s.sink); return s.calls; };
        const stored = run(false, paintStored), made = run(true, paintStored), left = run(true, paintBare), gone = run(false, paintBare);
        // with the word: the same calls, but each stored shape is the key's own frame by `shapeOf`, number for number
        const want = stored.map((call): Call => { const key = storedOf(call.frame); return key === null ? call : { by: 'shapeOf', frame: key, numbers: call.numbers }; });
        if (!same(made, want)) expect(made).toEqual(want);
        // with the word the book's stored shapes are never asked: the same calls from a pack they have left
        if (!same(left, made)) expect(left).toEqual(made);
        // without the word and without the stored shape: nothing in its place, and nothing else moves
        const rest = stored.filter((c) => storedOf(c.frame) === null);
        if (!same(gone, rest)) expect(gone).toEqual(rest);
        const shapes = made.filter((c) => c.by === 'shapeOf');
        if (stored.some((c) => c.by !== 'picture')) expect(stored.map((c) => c.by)).toEqual(stored.map(() => 'picture'));
        stored.forEach((call, i) => {
          const key = storedOf(call.frame);
          if (key === null) return;
          seen.keys.add(key);
          // which lay it was: the ring lies before the key of the moment, a hit after it; the hit is the tint under the
          // word `reduced` and the white under any other (the tint's own colour is the bodies' to choose, and may be white)
          const before = stored.slice(0, i).some((c) => c.frame === key);
          if (!before) seen.ring++; else if (word === FLASHING_REDUCED) seen.tint++; else seen.white++;
          // the hit's colour (addendum 047): the data's `HitFlash_rgb` for the pulse, the bodies' plan's for the tint
          if (before && call.numbers[5] !== (word === FLASHING_REDUCED ? TINT_RGB : hitPulseRgb())) expect(`${call.frame} under ${String(word)}: ${call.numbers[5]}`).toBe(`${call.frame} under ${String(word)}: ${word === FLASHING_REDUCED ? TINT_RGB : hitPulseRgb()}`);
        });
        const wearsRing = (flags & VET) !== 0;
        if (word === FLASHING_OFF && !wearsRing) { if (shapes.length > 0) expect(shapes).toEqual([]); seen.none++; }
        if ((flags & FLAG.flash) === 0 && !wearsRing && shapes.length > 0) expect(shapes).toEqual([]);
      }
      // every one of the lays was seen, and a key of every clip the moments show
      expect(seen.white).toBeGreaterThan(0);
      expect(seen.tint).toBeGreaterThan(0);
      expect(seen.none).toBeGreaterThan(0);
      expect(seen.ring > 0).toBe(b.elite && VET !== 0);
      expect(seen.keys.size).toBeGreaterThan(1);
    }, FILES_MS);
  }
});

describe('3. the parts: no part of a big body names a stored shape as a frame, and every key\'s shape stands in assets-src/ still', () => {
  for (const name of PARTS) {
    it(`${name}: part.json names no ${STORED_SHAPE} frame; ${SHAPES}/<key>.png stands for every key`, () => {
      const part = partOf(name);
      expect(part.frames.map((f) => f.name).filter((n) => n.startsWith(STORED_SHAPE))).toEqual([]);
      expect(part.frames.map((f) => f.file).filter((f) => f.startsWith(`${SHAPES}/`))).toEqual([]);
      for (const key of keysOf(part)) expect(existsSync(join(ROOT, 'assets-src', name, SHAPES, `${key}.png`)), key).toBe(true);
    });
  }
});
