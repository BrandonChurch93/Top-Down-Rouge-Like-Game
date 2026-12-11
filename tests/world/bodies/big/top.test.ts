// The highest drawn top of each big painted body (src/world/bodies/big/top.ts, tops.json, tops.mjs): one number
// a body for the scene to lift a health bar above. It holds every frame of the body's sheet and every pose of
// its painter, key by key (O1101: the number is tightened to each body's tallest key), and the kept file stands
// on the part as it is now. Every check has a red control beside it.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { WorldItem, WorldPainter, WorldSink } from '../../../../src/contracts/world';
import { FLAG } from '../../../../src/world/index';
import type { FrameBook } from '../../../../src/world/bodies/regular';
import { BODIES, CAPTAIN_PART, GIANT_ACOLYTE_PART, GIANT_BOAR_PART, GIANT_DRAUGR_PART, GIANT_DROWNED_PART, GIANT_GLOAM_PART, GIANT_GOLEM_PART, GIANT_HOUND_PART, GIANT_JACKAL_PART, GIANT_KNIGHT_PART, GIANT_LANCER_PART, GIANT_LEECH_PART, GIANT_RAMMER_PART, GIANT_RAM_PART, GIANT_REDCAP_PART, GIANT_SKITTERER_PART, GIANT_STALKER_PART, GIANT_THRALL_PART, GIANT_TREANT_PART, GIANT_TROLL_PART, GIANT_WHEEL_PART, GIANT_WOLF_PART, HOUNDMASTER_PART, OGRE_PART, TOPS, bigPainter, bigTopL, captainBody, chargerGiantBody, drawnTopL, elitePainter, flankerGiantBody, giantBody, heavyGiantBody, houndmasterBody, keyMotion, keyTopL, ogreBody, partReach, partTopL } from '../../../../src/world/bodies/big/index';
import type { KeyMotion } from '../../../../src/world/bodies/big/index';
import { GIANT_JUGGERNAUT_PART } from '../../../../src/world/bodies/big/charger';
import { GIANT_HELLHOUND_PART } from '../../../../src/world/bodies/big/flanker';
import { GIANT_ASH_PART } from '../../../../src/world/bodies/big/giant';
import { codeMotionOfBig } from '../../../../src/world/bodies/big/plan';
import type { PartName } from '../../../../src/world/bodies/big/plan';
import { cleanAlpha } from '../../../../pipeline/art/lib/image.mjs';
import { corners, entryOf, groundOf, keyOf, mark, markOf, reach, reachKept, reachKeptOfFile, reachOfFile } from '../../../../src/world/bodies/big/tops.mjs';
import { wholePart } from '../../../../src/world/bodies/big/whole-part.mjs';

interface Part { pack: string; size: { px: number; L: number }; anchor: [number, number]; frames: { name: string; file: string; canvas?: string; anchor?: [number, number] }[] }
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
const skitterer = giantBody(GIANT_SKITTERER_PART), jackal = flankerGiantBody(GIANT_JACKAL_PART), golem = heavyGiantBody(GIANT_GOLEM_PART);
const draugr = giantBody(GIANT_DRAUGR_PART), stalker = flankerGiantBody(GIANT_STALKER_PART), ram = chargerGiantBody(GIANT_RAM_PART);
const redcap = giantBody(GIANT_REDCAP_PART), gloam = flankerGiantBody(GIANT_GLOAM_PART), knight = heavyGiantBody(GIANT_KNIGHT_PART);
const acolyte = giantBody(GIANT_ACOLYTE_PART), wheel = flankerGiantBody(GIANT_WHEEL_PART), lancer = chargerGiantBody(GIANT_LANCER_PART);
const ash = giantBody(GIANT_ASH_PART), hellhound = flankerGiantBody(GIANT_HELLHOUND_PART), juggernaut = chargerGiantBody(GIANT_JUGGERNAUT_PART);
const houndmaster = houndmasterBody();
const fight = (body: typeof giant): Record<string, unknown>[] => {
  const out: Record<string, unknown>[] = [{ deadAt: 0 }];
  for (const state of ['entry', 'approach', 'rest', 'opening', 'wallStun', 'wrongFoot', 'crouch', 'slam']) out.push({ state, until: 130 });
  // a body with a walk and a faster gait of its own: both, by the speed the item says
  if (body.clips.pace) out.push({ state: 'approach', until: 130, speed: body.clips.pace.maxLs }, { state: 'approach', until: 130, speed: 2 * body.clips.pace.maxLs });
  for (const a of body.clips.attacks) for (const state of ['tell', 'strike', 'recovery']) out.push({ state, until: 130, card: a.names[0] });
  // an attack whose runs are painted apart (a Pounce Chain's lanes): every run's strike
  for (const a of body.clips.attacks) (a.strikeFrames ?? []).forEach((_, run) => out.push({ state: 'strike', until: 130, card: a.names[0], run }));
  return out.flatMap((m) => [m, { ...m, hitAt: 0 }, { ...m, hitAt: 100 }]);
};
const duel = (body: typeof captain = captain): Record<string, unknown>[] => {
  const out: Record<string, unknown>[] = [{}, { speed: 0 }, { since: 0 }, { hitAt: 0 }, { deadAt: 0 }];
  body.clips.attacks.forEach((_, k) => { for (const state of ['tell', 'strike', 'recover']) out.push({ state, until: 130, card: k }, { state, until: 130, card: k, hitAt: 0 }, { state, until: 130, card: k, hitAt: 100 }); });
  return out;
};
/**
 * `lying`: a body painted along the ground, whose part's size is its length and not its height (the Giant Gargoyle Hound).
 * `unlaid`: the keys of the part no painter lays yet, by name: a key laid and named here is red, and so is a key not laid and not named.
 */
const BIG: readonly { name: string; part: PartName; radiusL: number; painter: (book: FrameBook) => WorldPainter; moments: Record<string, unknown>[]; lying?: boolean; unlaid?: readonly string[] }[] = [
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
  { name: 'Houndmaster', part: HOUNDMASTER_PART, radiusL: houndmaster.radiusL, painter: (book) => elitePainter(houndmaster, book), moments: duel(houndmaster) },
  { name: 'Giant Sand Skitterer', part: GIANT_SKITTERER_PART, radiusL: skitterer.radiusL, painter: (book) => bigPainter(skitterer, book), moments: fight(skitterer), lying: true },
  { name: 'Giant Jackal Raider', part: GIANT_JACKAL_PART, radiusL: jackal.radiusL, painter: (book) => bigPainter(jackal, book), moments: fight(jackal) },
  { name: 'Giant Sandstone Golem', part: GIANT_GOLEM_PART, radiusL: golem.radiusL, painter: (book) => bigPainter(golem, book), moments: fight(golem) },
  { name: 'Giant Frost Draugr', part: GIANT_DRAUGR_PART, radiusL: draugr.radiusL, painter: (book) => bigPainter(draugr, book), moments: fight(draugr) },
  { name: 'Giant Snow Stalker', part: GIANT_STALKER_PART, radiusL: stalker.radiusL, painter: (book) => bigPainter(stalker, book), moments: fight(stalker), lying: true },
  { name: 'Giant Glacial Ram', part: GIANT_RAM_PART, radiusL: ram.radiusL, painter: (book) => bigPainter(ram, book), moments: fight(ram), lying: true },
  { name: 'Giant Redcap Cutthroat', part: GIANT_REDCAP_PART, radiusL: redcap.radiusL, painter: (book) => bigPainter(redcap, book), moments: fight(redcap) },
  // sized by its length as the other hounds, and no `lying`: it sits up tall with its ears straight (entry-3; the card, LA7-gloaming-glade.md l.221:
  // "it sits up tall, ears straight"), higher than it is long. Its three keys of the land rule's step (the card l.227: "the giant draws its own
  // step keys") are in the part and no painter of the step lays them yet (the lead's ruling of Dec 6, 2026, 5:50 PM MT: "laid when a painter of the step exists").
  { name: 'Giant Gloam Hound', part: GIANT_GLOAM_PART, radiusL: gloam.radiusL, painter: (book) => bigPainter(gloam, book), moments: fight(gloam), unlaid: ['step-1', 'step-2', 'step-3'] },
  { name: 'Giant Blackthorn Knight', part: GIANT_KNIGHT_PART, radiusL: knight.radiusL, painter: (book) => bigPainter(knight, book), moments: fight(knight) },
  // land 8's three (game-plan/boss-cards/LA8-dawnreach-terrace.md l.209 to l.249), each sized by its height in the kept look's pose: none lies along the ground
  { name: 'Giant Marble Acolyte', part: GIANT_ACOLYTE_PART, radiusL: acolyte.radiusL, painter: (book) => bigPainter(acolyte, book), moments: fight(acolyte) },
  { name: 'Giant Brazen Eye-Wheel', part: GIANT_WHEEL_PART, radiusL: wheel.radiusL, painter: (book) => bigPainter(wheel, book), moments: fight(wheel) },
  { name: 'Giant Dawn Lancer', part: GIANT_LANCER_PART, radiusL: lancer.radiusL, painter: (book) => bigPainter(lancer, book), moments: fight(lancer) },
  // land 6's three (game-plan/boss-cards/LA6-ashen-citadel.md l.169 to l.209): working looks, in no pack of the game
  { name: 'Giant Ash Thrall', part: GIANT_ASH_PART, radiusL: ash.radiusL, painter: (book) => bigPainter(ash, book), moments: fight(ash) },
  // the Hellhound is sized by its length, muzzle to tail (assets-src/body-la6-giant-hellhound/cut.json: "measure": "width"): it stands lower than it is long
  { name: 'Giant Hellhound', part: GIANT_HELLHOUND_PART, radiusL: hellhound.radiusL, painter: (book) => bigPainter(hellhound, book), moments: fight(hellhound), lying: true },
  { name: 'Giant Iron Juggernaut', part: GIANT_JUGGERNAUT_PART, radiusL: juggernaut.radiusL, painter: (book) => bigPainter(juggernaut, book), moments: fight(juggernaut) },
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

/** A key to its clip. */
const clipOfKey = (key: string): string => key.slice(0, key.lastIndexOf('-'));
/** How many keys a part holds of each clip, by the kept file. */
function countsOf(keys: Readonly<Record<string, unknown>>): Map<string, number> {
  const counts = new Map<string, number>();
  for (const key of Object.keys(keys)) counts.set(clipOfKey(key), Math.max(counts.get(clipOfKey(key)) ?? 0, Number(key.slice(key.lastIndexOf('-') + 1))));
  return counts;
}
/** What a share may be off by where it is read back from a picture's sides (a float's own, no number of the game). */
const HAIR = 1e-9;
type Posed = { key: string; up: number; lean: number };
/**
 * Every key a painter lays through its moments over a book that answers every name with one square frame on its
 * feet: how much taller than painted the key is drawn, as a share of the squash limit, and how far it leans, as
 * a share of the tilt limit. No pack is read: a body whose pack no commit holds yet is walked as the others.
 */
function posed(b: (typeof BIG)[number], look: string, form: string): Posed[] {
  const m = codeMotionOfBig(), lead = `${b.part}/`;
  const paint = b.painter((name) => (name.startsWith(lead) ? { wL: 1, hL: 1, ax: 1 / 2, ay: 1 } : null) as ReturnType<FrameBook>);
  const out: Posed[] = [];
  for (const moment of b.moments) for (let now = 0; now < 130; now++) {
    const sink = { now, add: () => { /* no shape counts here */ }, picture: (frame: string, _x: number, _y: number, _sx: number, sy: number, rot: number) => {
      if (frame.startsWith(lead)) out.push({ key: keyOf(frame.slice(lead.length)), up: (Math.abs(sy) - 1) / m.squashShare, lean: Math.abs(rot) / m.tiltRad });
    } } as unknown as WorldSink;
    paint(itemOf(look, form, moment), sink);
  }
  return out;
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

  it('reads what the pack keeps of a picture: a row of alpha the pack clears is in no reach, the faintest it keeps is', () => {
    // the pack's own cleaner says which alpha it clears: the faintest it keeps, found by asking it, no number typed
    const one = (alpha: number): number => cleanAlpha({ width: 1, height: 1, data: new Uint8Array([0, 0, 0, alpha]) }).data[3]!;
    let keeps = 1;
    while (one(keeps) === 0) keeps += 1;
    expect(keeps).toBeGreaterThan(1);
    const ringed = (outer: number) => {
      // a solid block of 2x2 over the anchor and, a row higher and a column farther, pixels of alpha `outer`
      const p = picture(8, 8, [[3, 5], [4, 5], [3, 6], [4, 6]]);
      for (const [x, y] of [[3, 4], [4, 4], [5, 5], [5, 6]] as [number, number][]) p.data[(y * p.width + x) * 4 + 3] = outer;
      for (const [x, y] of [[3, 5], [4, 5], [3, 6], [4, 6]] as [number, number][]) p.data[(y * p.width + x) * 4 + 3] = 255;
      return p;
    };
    // the ring the pack clears: the plain reader counts it, the pack's does not
    expect(reach(ringed(keeps - 1), [4, 7])).toEqual({ topPx: 3, sidePx: 2 });
    expect(reachKept(ringed(keeps - 1), [4, 7])).toEqual({ topPx: 2, sidePx: 1 });
    // red control: the faintest ring the pack keeps is in both
    expect(reachKept(ringed(keeps), [4, 7])).toEqual({ topPx: 3, sidePx: 2 });
    // a picture the pack clears whole has no reach
    expect(reachKept(picture(8, 8, [[3, 5]]), [4, 7])).toBeNull();
  });

  it('keeps of a key\'s frames the corners no other reaches both higher and farther, the highest first', () => {
    expect(corners([[3, 1], [2, 2], [2, 1], [1, 5], [3, 0.5]])).toEqual([[3, 1], [2, 2], [1, 5]]);
    expect(corners([[2, 2], [2, 2]])).toEqual([[2, 2]]);
    // an outline that holds its key is the key's one corner
    expect(corners([[10, 4], [12, 5], [10, 4]])).toEqual([[12, 5]]);
    expect(keyOf('edge-hook-tell-3')).toBe('hook-tell-3');
    expect(keyOf('rim-rally-strike-1')).toBe('rally-strike-1');
    expect(keyOf('flash-rest-2')).toBe('rest-2');
    expect(keyOf('rest-2')).toBe('rest-2');
  });
});

describe('what the painters give a key of the plan\'s two limits (keyMotion)', () => {
  it('a body that stands breathes and does not lean, a strike takes both whole, a tell sinks key by key, the death lies as painted', () => {
    expect(keyMotion('death-2', 3)).toEqual([{ up: 0, lean: 0 }]);
    // a rest of two keys: the first is shown through the breath in, the second through the breath out
    const [rest1] = keyMotion('rest-1', 2), [rest2] = keyMotion('rest-2', 2);
    expect(keyMotion('rest-1', 2).length).toBe(1);
    expect(rest1!.lean).toBe(0);
    expect(rest1!.up).toBeGreaterThan(0);
    expect(rest1!.up).toBeLessThan(1);
    expect(rest2!.up).toBeGreaterThanOrEqual(0);
    expect(rest2!.up).toBeLessThan(HAIR);
    expect(keyMotion('idle-1', 2)).toEqual(keyMotion('rest-1', 2));
    // a rest of three keys: the crest of the breath lies in the first, the second is shown from its fall on
    const three = [1, 2, 3].map((k) => keyMotion(`rest-${k}`, 3)[0]!.up);
    expect(three[0]).toBe(rest1!.up);
    expect(three[1]).toBeCloseTo(rest1!.up * Math.sin((2 * Math.PI) / 3), 12);
    expect(three[2]).toBeLessThan(HAIR);
    // a walk bobs twice a stride: of four keys the first and the third are shown through a crest
    const walk = [1, 2, 3, 4].map((k) => keyMotion(`move-${k}`, 4)[0]!);
    for (const w of walk) { expect(w.lean).toBeGreaterThan(0); expect(w.lean).toBeLessThan(1); }
    expect(walk[0]!.up).toBe(rest1!.up);
    expect(walk[2]!.up).toBe(rest1!.up);
    expect(walk[1]!.up).toBeLessThan(HAIR);
    expect(walk[3]!.up).toBeLessThan(HAIR);
    // a gait of a body's own takes the whole bob at every key
    for (const k of [1, 2, 3, 4]) expect(keyMotion(`pace-${k}`, 4)).toEqual([{ up: rest1!.up, lean: walk[0]!.lean }]);
    expect(keyMotion('hook-strike-2', 2)).toEqual([{ up: 1, lean: 1 }]);
    expect(keyMotion('pounce-travel-1', 2)).toEqual([{ up: 1, lean: 1 }]);
    expect(keyMotion('wallstun-1', 1)).toEqual([{ up: 1, lean: 1 }]);
    expect(keyMotion('arrival-1', 4)).toEqual([{ up: 1, lean: 0 }]);
    expect(keyMotion('hook-recovery-1', 3)).toEqual([{ up: 0, lean: 1 }]);
    // an elite's strike snaps tall on its first key and eases out: each later key lower; a giant's takes both whole
    const snap = [1, 2, 3].map((k) => keyMotion(`rally-strike-${k}`, 3, true));
    expect(snap[0]).toEqual([{ up: 1, lean: 1 }]);
    for (let k = 1; k < snap.length; k++) expect(snap[k]![0]!.up).toBeLessThan(snap[k - 1]![0]!.up);
    expect(snap[2]![0]!.up).toBeGreaterThan(0);
    expect(keyMotion('rally-strike-3', 3)).toEqual([{ up: 1, lean: 1 }]);
    // a hit throws back and lower at once, easing out: its first key the whole of it, never taller than painted
    const hit = [1, 2, 3].map((k) => keyMotion(`hit-${k}`, 3)[0]!), flinch = [1, 2, 3].map((k) => keyMotion(`flinch-${k}`, 3)[0]!);
    expect(hit[0]!.lean).toBe(1);
    expect(flinch[0]!.lean).toBeLessThan(1);
    for (const rows of [hit, flinch]) {
      for (const r of rows) expect(r.up).toBeLessThanOrEqual(0);
      for (let k = 1; k < rows.length; k++) { expect(rows[k]!.lean).toBeLessThan(rows[k - 1]!.lean); expect(rows[k]!.up).toBeGreaterThan(rows[k - 1]!.up); }
      expect(Object.is(rows[2]!.up, -0) || rows[2]!.up === 0).toBe(true);
    }
    // the opening and the entry: as they breathe up to half the recoil's lean, lower by that half past it
    const open = keyMotion('open-1', 2), out = keyMotion('open-2', 2), entry = keyMotion('entry-2', 3);
    expect(open.length).toBe(2);
    expect(open[0]!.up).toBe(rest1!.up);
    expect(open[1]!.lean).toBe(2 * open[0]!.lean);
    expect(open[1]!.up).toBe(open[0]!.up - open[0]!.lean);
    expect(out[0]!.up).toBe(0);
    expect(out[1]!.up).toBeLessThan(0);
    expect(entry).toEqual(open);
    // the tell: its first key as painted at the most, each later key lower, the last lower than any before it
    const tell = [0, 1, 2, 3].map((k) => keyMotion(`slam-tell-${k + 1}`, 4));
    expect(tell[0]![0]!.up).toBe(0);
    for (let k = 1; k < 3; k++) for (const [i, row] of tell[k]!.entries()) expect(row.up).toBeLessThan(tell[k - 1]![i]!.up);
    expect(tell[3]![0]!.up).toBeLessThanOrEqual(tell[2]![0]!.up);
    expect(tell[3]![0]!.up).toBeGreaterThan(tell[2]![1]!.up);
    // a key before the last: leaned to its own load as it stands, and to the whole only where it stands as low as its next key begins
    for (let k = 0; k < 3; k++) {
      expect(tell[k]!.length).toBe(2);
      expect(tell[k]![0]!.lean).toBeCloseTo((k + 1) / 3, 12);
      expect(tell[k]![1]!.lean).toBe(1);
      if (k < 2) expect(tell[k]![1]!.up).toBe(tell[k + 1]![0]!.up);
    }
    expect(tell[3]!).toEqual([{ up: tell[3]![0]!.up, lean: 1 }]);
    expect(tell[3]![0]!.up).toBeGreaterThan(-1);
    // the count of the clip's keys says which key is the last: the same key of a longer tell is not
    expect(keyMotion('slam-tell-3', 3).length).toBe(1);
    expect(keyMotion('slam-tell-3', 4).length).toBe(2);
    expect(keyMotion('slam-tell-2', 3)[0]!.up).toBeLessThan(keyMotion('slam-tell-2', 4)[0]!.up);
  });

  it('a corner stretched and leaned stands at up * s * cos(a) + out * sin(a), and no higher than straight over the feet', () => {
    const a = Math.PI / 20;
    expect(drawnTopL(2, 1, 0, 0)).toBe(2);
    expect(drawnTopL(2, 1, 0.1, 0)).toBeCloseTo(2.2, 12);
    expect(drawnTopL(2, 1, -0.1, 0)).toBeCloseTo(1.8, 12);
    expect(drawnTopL(2, 1, 0.1, a)).toBeCloseTo(2.2 * Math.cos(a) + Math.sin(a), 12);
    // a corner nearly over the feet is highest when the lean brings it straight over them, and leaning on lowers it
    expect(drawnTopL(2, 0.1, 0, a)).toBeCloseTo(Math.hypot(2, 0.1), 12);
    expect(drawnTopL(2, 0.1, 0, a)).toBeGreaterThan(2 * Math.cos(a) + 0.1 * Math.sin(a));
    // red control: under the sum the number was before O1101
    expect(drawnTopL(2, 1, 0.1, a)).toBeLessThan(2 * 1.1 + Math.sin(a));
  });
});

/** The form of the parts the elites' painter draws (src/world/bodies/big/elite.ts). */
const ELITE_FORM = 'namedElite';
const STEPS = 8;

/** A pose lies under one of its key's rows, each lowered by `drop` of the squash limit. */
function under(p: { up: number; lean: number }, rows: readonly KeyMotion[], drop: number): boolean {
  return rows.some((row) => p.up <= row.up - drop + HAIR && p.lean <= row.lean + HAIR);
}

/** The highest of corners [up, out] in L, stretched and leaned from nothing to the most of each row, by steps. */
function stepped(pairs: readonly (readonly [number, number])[], rows: readonly KeyMotion[], m: { squashShare: number; tiltRad: number }): number {
  let top = 0;
  for (const row of rows) for (const [up, out] of pairs) for (let i = 0; i <= STEPS; i++) for (let j = 0; j <= STEPS; j++) {
    const s = 1 + m.squashShare * (row.up - (1 + row.up) * (i / STEPS)), a = (m.tiltRad * row.lean * j) / STEPS;
    top = Math.max(top, up * s * Math.cos(a) + out * Math.sin(a));
  }
  return top;
}

for (const b of BIG) {
  const kept = partReach(b.part);
  describe(`the painter of the ${b.name}, key by key, with no pack read`, () => {
    it('lays no key taller or farther leaned than keyMotion gives it, through every state, hit and not, and lays every key', () => {
      const counts = countsOf(kept.keys), laid = posed(b, kept.look, kept.form);
      const lawOf = (key: string) => keyMotion(key, counts.get(clipOfKey(key))!, kept.form === ELITE_FORM);
      expect(laid.length).toBeGreaterThan(0);
      // every key laid is a key of the part, and every key of the part is laid in some moment
      expect([...new Set(laid.map((p) => p.key)), ...(b.unlaid ?? [])].sort()).toEqual(Object.keys(kept.keys).sort());
      const over = laid.filter((p) => !under(p, lawOf(p.key), 0));
      expect([...new Set(over.map((p) => `${p.key} up ${p.up.toFixed(4)} lean ${p.lean.toFixed(4)}`))]).toEqual([]);
      // not loose where the top is decided: the last key of every tell is drawn within a tenth of the squash
      // limit of its row and leaned to the whole of it; a key that stands breathes to its row
      const TENTH = 1 / 10;
      const most = (key: string, of: 'up' | 'lean'): number => Math.max(...laid.filter((p) => p.key === key).map((p) => p[of]));
      for (const [clip, n] of counts) {
        if (clip.endsWith('-tell')) {
          const last = `${clip}-${n}`;
          expect(lawOf(last).length, last).toBe(1);
          expect(lawOf(last)[0]!.up - most(last, 'up'), last).toBeLessThan(TENTH);
          expect(most(last, 'lean'), last).toBeGreaterThan(1 - HAIR);
        }
        if (clip === 'rest' || clip === 'idle') for (let k = 1; k <= n; k++) expect(lawOf(`${clip}-${k}`)[0]!.up - Math.max(most(`${clip}-${k}`, 'up'), 0), `${clip}-${k}`).toBeLessThan(TENTH);
      }
      // red control: with every row a tenth of the limit lower the walk tells, and it names the last key of a tell
      const lower = new Set(laid.filter((p) => !under(p, lawOf(p.key), TENTH)).map((p) => p.key));
      expect([...lower].some((key) => clipOfKey(key).endsWith('-tell') && key.endsWith(`-${counts.get(clipOfKey(key))!}`))).toBe(true);
      // TIGHTENED (O1101): the highest any key is laid in the walk, by its corners of the kept file, stands under
      // the one top, and the one top over it by less than half the squash limit's share of it; by less than the
      // whole share where a giant's strike decides the top (its row is both limits whole: a long key shakes to
      // them, and no part knows its body's clock)
      const m = codeMotionOfBig(), one = partTopL(b.part);
      let high = 0, by = '';
      for (const p of laid) for (const [up, out] of kept.keys[p.key]!) {
        const top = up! * (1 + m.squashShare * p.up) * Math.cos(m.tiltRad * p.lean) + out! * Math.sin(m.tiltRad * p.lean);
        if (top > high) { high = top; by = p.key; }
      }
      const deciding = Object.keys(kept.keys).reduce((a, key) => (keyTopL(b.part, key)! > keyTopL(b.part, a)! ? key : a));
      if (process.env['GIANTS_SAY']) console.log(`${b.name}: the one top ${one.toFixed(3)} L (${deciding}); the highest key laid ${high.toFixed(3)} L (${by}), ${(one - high).toFixed(3)} L under it; before O1101 ${(kept.topL * (1 + m.squashShare) + kept.sideL * Math.sin(m.tiltRad)).toFixed(3)} L; as painted ${kept.topL.toFixed(3)} L (${kept.topFrame})`);
      expect(high).toBeLessThanOrEqual(one);
      const room = (m.squashShare * high) / (kept.form !== ELITE_FORM && clipOfKey(deciding).endsWith('-strike') ? 1 : 2);
      expect(one - high, by).toBeLessThan(room);
    }, FILES_MS);

    it('the one top is the highest corner of any key under its own row, under the old bound, and tops.json holds the deciding key\'s corners pixel by pixel', () => {
      const m = codeMotionOfBig(), counts = countsOf(kept.keys), one = partTopL(b.part);
      let high = 0, by = '';
      for (const [key, pairs] of Object.entries(kept.keys)) {
        // every corner, stretched and leaned from nothing to each of its rows' most, by steps
        const top = stepped(pairs.map(([up, out]) => [up!, out!]), keyMotion(key, counts.get(clipOfKey(key))!, kept.form === ELITE_FORM), m);
        expect(keyTopL(b.part, key), key).toBeGreaterThanOrEqual(top);
        expect(keyTopL(b.part, key)! - top, key).toBeLessThan(DIGIT * (top + 2) + (kept.topL + kept.sideL) * (1 - Math.cos(m.tiltRad / STEPS)));
        if (keyTopL(b.part, key)! > high) { high = keyTopL(b.part, key)!; by = key; }
      }
      expect(one).toBe(high);
      expect(keyTopL(b.part, 'no-key-1')).toBeUndefined();
      // tightened: under the number as it stood before O1101 (the tallest frame with the widest, both limits whole)
      expect(one).toBeLessThan(kept.topL * (1 + m.squashShare) + kept.sideL * Math.sin(m.tiltRad));
      // and no lower than the tallest frame as the painter may draw it at its lowest
      expect(one).toBeGreaterThan(kept.topL * (1 - m.squashShare) * Math.cos(m.tiltRad));
      // the deciding key's frames, read again pixel by pixel
      const part = wholePart(b.part) as Part, perPx = part.size.L / part.size.px;
      const read = part.frames.filter((f) => keyOf(f.name) === by).map((f): [number, number] => { const r = reachOfFile(process.cwd(), b.part, f.file, groundOf(part, f))!; return [r.topPx, r.sidePx]; });
      expect(read.length).toBeGreaterThan(1);
      const again = (corners(read) as [number, number][]).map(([up, out]) => [Number((up * perPx).toFixed(6)), Number((out * perPx).toFixed(6))]);
      expect(kept.keys[by]).toEqual(again);
      // red control: a frame of the key a pixel of the part higher is another corner
      const taller = corners([...read, [Math.max(...read.map((r) => r[0])) + 1, 0]]) as [number, number][];
      expect(Number((taller[0]![0] * perPx).toFixed(6))).toBeGreaterThan(kept.keys[by]![0]![0]!);
      // every key of the part has its corners, and the tallest and the widest of them are the part's
      expect(Object.keys(kept.keys).sort()).toEqual([...new Set(part.frames.map((f) => keyOf(f.name)))].sort());
      expect(Math.max(...Object.values(kept.keys).map((pairs) => pairs[0]![0]!))).toBe(kept.topL);
      expect(Math.max(...Object.values(kept.keys).map((pairs) => pairs[pairs.length - 1]![1]!))).toBe(kept.sideL);
    }, FILES_MS);
  });
}

for (const b of BIG) {
  const kept = partReach(b.part);
  const part = wholePart(b.part) as Part;
  const perPx = part.size.L / part.size.px;
  // The committed sheet is /root/sheets_builder's alone (public/assets/, by `npm run art`): a part it does not hold
  // yet has no sheet to hold to its top, and the three checks of the sheet wait for it. They run by themselves
  // from the commit that packs the part.
  const packed = sheetOf(b.part, part.pack).length > 0;

  describe(`the highest drawn top of the ${b.name}`, () => {
    it('tops.json stands on the part as it is now: its anchor, its size and every frame file', () => {
      type Entry = readonly [string, string, (readonly number[])?];
      const entries = part.frames.map((f): Entry => entryOf(part, f, createHash('sha256').update(readFileSync(`assets-src/${b.part}/${f.file}`)).digest('hex')));
      expect(kept.frames).toBe(part.frames.length);
      expect(markOf(part, entries)).toBe(kept.framesSha256);
      expect(mark(b.part)).toBe(kept.framesSha256);
      // red controls: a frame's bytes changed, a frame gone, the anchor moved, the size changed
      const other = entries.map((e, k): Entry => (k === entries.length - 1 ? [e[0], e[1].split('').reverse().join(''), e[2]] : e));
      expect(markOf(part, other)).not.toBe(kept.framesSha256);
      expect(markOf(part, entries.slice(1))).not.toBe(kept.framesSha256);
      expect(markOf({ ...part, anchor: [part.anchor[0], part.anchor[1] + 1] }, entries)).not.toBe(kept.framesSha256);
      expect(markOf({ ...part, size: { ...part.size, px: part.size.px + 1 } }, entries)).not.toBe(kept.framesSha256);
      // and a frame that stands on a canvas of its own, its ground point moved
      const own = entries.findIndex((e) => e[2] !== undefined);
      if (own >= 0) expect(markOf(part, entries.map((e, k): Entry => (k === own ? [e[0], e[1], [e[2]![0]!, e[2]![1]! + 1]] : e)))).not.toBe(kept.framesSha256);
    }, FILES_MS);

    it('the frames tops.json names reach its numbers, pixel by pixel, and the L are the part\'s', () => {
      // each read from its own ground point: a frame on a canvas of its own from that canvas's foot (tops.mjs, groundOf)
      const frame = (name: string): Part['frames'][number] => part.frames.find((f) => f.name === name)!;
      expect(reachOfFile(process.cwd(), b.part, frame(kept.topFrame).file, groundOf(part, frame(kept.topFrame)))!.topPx).toBe(kept.topPx);
      expect(reachOfFile(process.cwd(), b.part, frame(kept.sideFrame).file, groundOf(part, frame(kept.sideFrame)))!.sidePx).toBe(kept.sidePx);
      expect(kept.topL).toBeCloseTo(kept.topPx * perPx, 6);
      expect(kept.sideL).toBeCloseTo(kept.sidePx * perPx, 6);
      // the weapon is raised above the body as it stands, which the part's size is; a body painted along the
      // ground is sized by its length, and stands lower than it is long
      if (b.lying === true) expect(kept.topL).toBeLessThan(part.size.L);
      else expect(kept.topL).toBeGreaterThan(part.size.L);
    }, FILES_MS);

    it('the frames tops.json names reach its numbers AS THE PACK KEEPS THEM: no row or column of alpha the pack clears is in a number', () => {
      // needs no sheet: the pack's own cleaner (pipeline/art/lib/image.mjs, cleanAlpha) over the part's files.
      // Red on Dec 6, 2026 for the Redcap Cutthroat and the Gloam Hound, whose outlines ended in a ring of alpha 3 to 4.
      const frame = (name: string): Part['frames'][number] => part.frames.find((f) => f.name === name)!;
      expect(reachKeptOfFile(process.cwd(), b.part, frame(kept.topFrame).file, groundOf(part, frame(kept.topFrame)))!.topPx).toBe(kept.topPx);
      expect(reachKeptOfFile(process.cwd(), b.part, frame(kept.sideFrame).file, groundOf(part, frame(kept.sideFrame)))!.sidePx).toBe(kept.sidePx);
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

    it.skipIf(!packed)('is the frames\' reach with the code\'s stretch and lean, key by key, and no pose of the painter draws above it', () => {
      const m = codeMotionOfBig(), counts = countsOf(kept.keys);
      const one = partTopL(b.part);
      // every corner of every frame of the sheet, stretched and leaned to its key's rows and under them
      let corner = 0;
      for (const [name, f] of sheetOf(b.part, part.pack)) {
        corner = Math.max(corner, stepped([[f.ay * f.hL, Math.max(f.ax, 1 - f.ax) * f.wL]], keyMotion(keyOf(name), counts.get(clipOfKey(keyOf(name)))!, kept.form === ELITE_FORM), m));
      }
      expect(corner).toBeLessThanOrEqual(one + slack(one));
      // red control: the sheet's tallest frame with its widest, both limits whole, as the number stood before O1101, stands above it
      const sheet = sheetOf(b.part, part.pack);
      expect(Math.max(...sheet.map(([, f]) => f.ay * f.hL)) * (1 + m.squashShare) + Math.max(...sheet.map(([, f]) => Math.max(f.ax, 1 - f.ax) * f.wL)) * Math.sin(m.tiltRad)).toBeGreaterThan(one);
      // the painter itself, through every state of a fight and the death, hit and not
      const laid = shown(b, kept.look, kept.form, 0);
      const names = new Set(laid.map((l) => l.frame));
      expect(names.has(kept.topFrame), kept.topFrame).toBe(true);
      const high = laid.reduce((a, l) => (l.top > a.top ? l : a));
      expect(high.top).toBeLessThanOrEqual(one + slack(one));
      expect(laid.filter((l) => l.top > one + slack(one)).map((l) => l.frame)).toEqual([]);
      // TIGHTENED (O1101): by the pack's own frames too
      const deciding = Object.keys(kept.keys).reduce((a, key) => (keyTopL(b.part, key)! > keyTopL(b.part, a)! ? key : a));
      expect(one - high.top).toBeLessThan((m.squashShare * high.top) / (kept.form !== ELITE_FORM && clipOfKey(deciding).endsWith('-strike') ? 1 : 2) + slack(one));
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
      expect(high).toBeLessThanOrEqual(twice + slack(twice));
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
