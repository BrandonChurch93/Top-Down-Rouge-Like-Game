// The Battlement Gargoyle (EN5-1; game-plan/ENEMIES-bosses.md l.417 to l.470, the Skylord and its cards S1 to S4;
// game-plan/boss-cards/LA1-borderland-keep.md l.102 to l.126, the land's card): its line of the register, the
// file its painter reads beside its part, and what the painter lays through its fight: on every tick a key the
// part holds, the key's dark edge, its shadow on the ground at all times (l.421), the block as ONE picture under
// the body where a key shows it (the lead's rulings of Dec 5, 2026, 1:52 PM MT, C, and 4:09 PM MT), the climb out
// of the view in a Swoop's wind-up with the shadow shrunk to a spot (l.433; the lead's ruling of 6:00 PM MT),
// the crash read from the perch's length, and the death by the dead item's word (the same ruling; the scene's
// builder's `state` 'aloft', his agent/scene-t50 8b8335d4).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { settingNumber } from '../../../src/data/index';
import { buildData } from '../../../src/sim/contract/data';
import { ticksOf } from '../../../src/sim/contract/ticks';
import { skylordKit } from '../../../src/sim/boss/skylord';
import { BATTLEMENT, DEAD_ALOFT, battlementPainter, battlementTimes, hoverL, spotShare } from '../../../src/world/bodies/battlement';
import slim from '../../../src/world/bodies/battlement.json';
import { bodyLines } from '../../../src/world/bodies/index';
import { bigTimes, bossShadowShare } from '../../../src/world/bodies/big/plan';
import { drawnLengthL, edgeAndShadow } from '../../../src/world/bodies/plan';
import type { FrameBook } from '../../../src/world/bodies/regular';
import { SHADOW_FRAME } from '../../../src/world/bodies/regular';
import { FLAG } from '../../../src/world/index';
import { BODY_TEST_LIMIT_MS } from './limit';

vi.setConfig({ testTimeout: BODY_TEST_LIMIT_MS });

const PART = 'body-la1-battlement-gargoyle';
const DIR = `assets-src/${PART}`;
const read = <T>(file: string): T => JSON.parse(readFileSync(join(DIR, file), 'utf8')) as T;
interface Part { part: string; pack: string; size: { px: number; L: number }; frames: { name: string }[]; looks: { kind: string; look: string; form: string; sets: Record<string, string[]> }[] }
interface Grip { keys: Record<string, unknown>; stood: Record<string, unknown>; laid: { keys: Record<string, [number, number]> } }

const LAND = 1;
const kit = skylordKit(buildData(), LAND);
const times = bigTimes(LAND);
const T = battlementTimes();
/** One laid picture: its name, its place, its two sides, its strength. */
interface Laid { name: string; x: number; y: number; w: number; h: number; alpha: number }

/** The frames of the part as the pack would hold them, each one L wide and tall on its feet, and the shared shadow. */
const book = (): FrameBook => {
  const held = new Set([SHADOW_FRAME, ...read<Part>('part.json').frames.map((f) => `${PART}/${f.name}`)]);
  return (name) => (held.has(name) ? { wL: 1, hL: 1, ax: 1 / 2, ay: 1 } : null);
};
const item = (over: Record<string, unknown>): WorldItem => ({ kind: 'enemy', id: 7, x: 0, y: 0, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look: BATTLEMENT.id, form: BATTLEMENT.form, t: 0, value: 1, flags: 0, ...over } as unknown as WorldItem);
const laidAt = (over: Record<string, unknown>, now: number): Laid[] => {
  const laid: Laid[] = [];
  const sink = { now, picture: (name: string, x: number, y: number, w: number, h: number, _rot: number, _rgb: number, alpha: number) => { laid.push({ name, x, y, w, h, alpha }); } } as unknown as WorldSink;
  battlementPainter(book())(item(over), sink);
  return laid;
};
const names = (laid: Laid[]): string[] => laid.map((l) => l.name.replace(`${PART}/`, ''));
/** The body's key among what was laid: the first frame that is neither the shadow, the block nor an edge. */
const keyOf = (laid: Laid[]): Laid | undefined => laid.find((l) => l.name !== SHADOW_FRAME && !l.name.includes('/edge-') && !l.name.endsWith('/block'));
/** The keys a state shows, in order, over its ticks. */
const keysThrough = (over: Record<string, unknown>, ticks: number): string[] => {
  const seen: string[] = [];
  for (let now = 0; now < ticks; now++) {
    const key = keyOf(laidAt({ stateSince: 0, until: ticks, ...over }, now));
    if (key && seen[seen.length - 1] !== key.name) seen.push(key.name);
  }
  return seen.map((n) => n.replace(`${PART}/`, ''));
};

describe('the Battlement Gargoyle\'s line of the register and the file its painter reads', () => {
  it('is named once, for land 1\'s pack, in the form of a boss', () => {
    expect(bodyLines().filter((l) => l.look === BATTLEMENT.id).map((l) => [l.pack, l.form])).toEqual([['la1', 'boss']]);
    expect([BATTLEMENT.id, BATTLEMENT.part, BATTLEMENT.pack, BATTLEMENT.form]).toEqual([slim.look, slim.part, slim.pack, slim.form]);
  });

  it('battlement.json says what the part says: its names, its size, each clip\'s count of keys, where the block lies in each key', () => {
    const part = read<Part>('part.json'), grip = read<Grip>('grip.json'), look = part.looks[0]!;
    expect([slim.part, slim.pack, slim.look, slim.form]).toEqual([part.part, part.pack, look.look, look.form]);
    expect([slim.sizePx, slim.sizeL]).toEqual([part.size.px, part.size.L]);
    expect(slim.sizeL).toBe(drawnLengthL('Boss'));
    const counts = Object.fromEntries(Object.entries(look.sets).filter(([clip]) => clip !== slim.block.frame).map(([clip, keys]) => [clip, keys.length]));
    expect(slim.clips).toEqual(counts);
    expect(Object.keys(slim.block.carried)).toEqual(Object.keys(grip.keys));
    expect(Object.keys(slim.block.stood)).toEqual(Object.keys(grip.stood));
    expect({ ...slim.block.carried, ...slim.block.stood }).toEqual(grip.laid.keys);
    // no block in the two dive keys, in the crash, nor from the death's second key (the lead's ruling of 4:09 PM MT)
    for (const key of ['swoop-strike-1', 'swoop-strike-2', 'crash-1', 'crash-2', 'crash-3', 'crash-4', 'death-2', 'death-3', 'death-4', 'drop-strike-1']) expect(grip.laid.keys[key], key).toBeUndefined();
  });

  it('THE CRASH IS READ FROM THE PERCH\'S LENGTH: the crash\'s open time and the kit\'s perch time are not the same number of ticks', () => {
    // The lead's ruling of Dec 5, 2026, 6:00 PM MT: the reading cannot go blind without a red.
    expect(ticksOf(settingNumber('gargoyle.block_crash_open_s'))).not.toBe(ticksOf(kit.perchS));
    expect([T.crash, T.perch]).toEqual([ticksOf(settingNumber('gargoyle.block_crash_open_s')), ticksOf(kit.perchS)]);
  });
});

describe('what the Battlement Gargoyle\'s painter lays', () => {
  const STATES: readonly [string, Record<string, unknown>, number][] = [
    ['entry', { state: 'entry' }, ticksOf(kit.entryS)],
    ['start', { state: 'start' }, 1],
    ['rest', { state: 'rest' }, times.rest],
    ['Block Drop, tell', { state: 'tell', card: 'S2' }, ticksOf(kit.drop.tellS)],
    ['Block Drop, strike', { state: 'strike', card: 'S2' }, ticksOf(kit.drop.strikeS)],
    ['flight', { state: 'flight' }, ticksOf(kit.drop.flightS)],
    ['Swoop, strike', { state: 'strike', card: 'S1' }, ticksOf(kit.swoop.tellS)],
    ['perch', { state: 'perch', flags: FLAG.open }, T.perch],
    ['crash', { state: 'perch', flags: FLAG.open }, T.crash],
    ['Rookery Call, tell', { state: 'tell', card: 'S3' }, ticksOf(kit.call.tellS)],
    ['Rookery Call, strike', { state: 'strike', card: 'S3' }, ticksOf(kit.call.strikeS)],
    ['Rookery Call, recovery', { state: 'recovery', card: 'S3' }, ticksOf(kit.call.recoveryS)],
    ['toMiddle', { state: 'toMiddle' }, times.rest],
    ['opening', { state: 'opening', flags: FLAG.open }, times.opening],
    ['beat', { state: 'beat' }, times.rest],
    ['a state it does not know', { state: 'a word of tomorrow' }, times.rest],
    ['no state at all', {}, times.rest],
  ];

  it.each(STATES)('%s: on every tick the shadow first, then the block and its edge where the key shows it, the key, the key\'s edge; nothing else', (_name, over, ticks) => {
    const held = new Set(read<Part>('part.json').frames.map((f) => f.name));
    for (let now = 0; now < ticks; now++) {
      const laid = names(laidAt({ stateSince: 0, until: ticks, ...over }, now));
      expect(laid[0], `tick ${now}`).toBe(SHADOW_FRAME);
      const rest = laid.slice(1), key = rest[rest.length - 2]!;
      expect(held.has(key), `tick ${now}: ${key}`).toBe(true);
      expect(rest[rest.length - 1]).toBe(`edge-${key}`);
      const shows = key in slim.block.carried || key in slim.block.stood;
      if (rest.length > 2) {
        expect(rest.slice(0, 2), `tick ${now}`).toEqual([slim.block.frame, `edge-${slim.block.frame}`]);
        expect(shows, `tick ${now}: ${key} shows no block`).toBe(true);
      }
      expect(rest.length, `tick ${now}`).toBeLessThanOrEqual(4);
    }
  });

  it('plays each state\'s keys in order: the cards\', the perch\'s, the crash\'s, the flight\'s', () => {
    const run = (clip: keyof typeof slim.clips): string[] => Array.from({ length: slim.clips[clip] }, (_, k) => `${clip}-${k + 1}`);
    expect(keysThrough({ state: 'strike', card: 'S1' }, ticksOf(kit.swoop.tellS))).toEqual(run('swoop-strike'));
    expect(keysThrough({ state: 'strike', card: 'S4' }, ticksOf(kit.swoop.tellS))).toEqual(run('swoop-strike'));
    expect(keysThrough({ state: 'perch' }, T.perch)).toEqual(run('perch'));
    expect(keysThrough({ state: 'perch' }, T.crash)).toEqual(run('crash'));
    expect(keysThrough({ state: 'tell', card: 'S3' }, ticksOf(kit.call.tellS))).toEqual(run('call-tell'));
    expect(keysThrough({ state: 'strike', card: 'S3' }, ticksOf(kit.call.strikeS))).toEqual(run('call-strike'));
    expect(keysThrough({ state: 'recovery', card: 'S3' }, ticksOf(kit.call.recoveryS))).toEqual(run('call-recovery'));
    expect(keysThrough({ state: 'strike', card: 'S2' }, ticksOf(kit.drop.strikeS))).toEqual(run('drop-strike'));
    expect(keysThrough({ state: 'tell', card: 'S2' }, ticksOf(kit.drop.tellS)).slice(-1)).toEqual(['drop-tell-1']);
    expect(keysThrough({ state: 'flight' }, ticksOf(kit.drop.flightS)).slice(-2)).toEqual(run('drop-recovery'));
    expect(keysThrough({ state: 'entry' }, ticksOf(kit.entryS))).toEqual(run('entry'));
    expect(new Set(keysThrough({ state: 'rest', speed: 1 }, 4 * times.rest))).toEqual(new Set(run('move')));
  });

  it('the block: carried under the body in the air, stood behind his hind feet on the perch, none in the dive, the crash nor the flight\'s first part', () => {
    const k = slim.sizeL / slim.sizePx;
    const perch = laidAt({ state: 'perch', stateSince: 0, until: T.perch }, 0);
    const [dx, dy] = slim.block.stood['perch-1'];
    expect(names(perch).slice(1, 3)).toEqual(['block', 'edge-block']);
    expect(perch[1]!.x).toBeCloseTo(dx * k, 9);
    expect(perch[1]!.y).toBeCloseTo(dy * k, 9);
    // mirrored with the body
    expect(laidAt({ state: 'perch', stateSince: 0, until: T.perch, facing: -1 }, 0)[1]!.x).toBeCloseTo(-dx * k, 9);
    // carried: it hangs with the body, the body's lift over the ground
    const hover = laidAt({ state: 'start' }, 0), key = keyOf(hover)!, name = key.name.replace(`${PART}/`, '') as keyof typeof slim.block.carried;
    expect(key.y).toBeLessThan(0);
    expect(hover[1]!.name).toBe(`${PART}/block`);
    // it turns with his lean about his anchor: as far from it as the part says
    expect(Math.hypot(hover[1]!.x - key.x, hover[1]!.y - key.y)).toBeCloseTo(Math.hypot(...slim.block.carried[name]) * k, 9);
    for (const [over, ticks] of [[{ state: 'strike', card: 'S1' }, ticksOf(kit.swoop.tellS)], [{ state: 'perch' }, T.crash], [{ state: 'strike', card: 'S2' }, ticksOf(kit.drop.strikeS)]] as const) {
      for (let now = 0; now < ticks; now++) expect(names(laidAt({ ...over, stateSince: 0, until: ticks }, now)), `${JSON.stringify(over)} tick ${now}`).not.toContain('block');
    }
    // the flight to the wall begins with empty claws (the block fell, l.444) and ends with the new block torn out (l.425)
    const flight = ticksOf(kit.drop.flightS);
    expect(names(laidAt({ state: 'flight', stateSince: 0, until: flight }, 0))).not.toContain('block');
    expect(names(laidAt({ state: 'flight', stateSince: 0, until: flight }, flight - 1))).toContain('block');
  });

  // THE LEAD'S RULINGS OF DEC 5, 2026, 6:57 PM MT, on the play sheet of d782852a: (6) "his climb and his fade BEGIN
  // ON THE WIND-UPS FIRST STEP and he is gone by the half of the tell ..., the spot there from that same step; so no
  // whole body is ever out of reach"; (c) "the return (the fade in, the coming down, the spot growing back to his
  // shadow) is drawn in the LAST quarter second of the tell and ENDS on its last step; on every step of the strike
  // he is whole". The tell's length is the item's own (in LA1.4 the first Swoops' wind-up is 84 ticks, the kit's 72).
  const WINDUPS: readonly [string, number][] = (['S1', 'S4'] as const).flatMap((card) => [ticksOf(kit.swoop.tellS), ticksOf(kit.swoop.tellS) + times.entryKey - 3].map((ticks) => [card, ticks] as [string, number]));
  it.each(WINDUPS)('THE SWOOP\'S WIND-UP (%s, %i ticks): out of reach he is never drawn whole; he climbs and fades from its first step and is gone by its half; the shadow is laid on every tick and shrinks to a spot from that step', (card, ticks) => {
    const look = edgeAndShadow(), from = card === 'S4' ? 0 : hoverL(), half = Math.ceil(ticks / 2), back = ticks - times.entryKey;
    let lift = from, width = bossShadowShare(), alpha = 1;
    for (let now = 0; now < back; now++) {
      const x = now / ticks;
      const laid = laidAt({ state: 'tell', card, stateSince: 0, until: ticks, x, flags: FLAG.untargetable }, now);
      // the shadow: at the item's place, at all times (l.421), never fainter for the climb, narrower from the first step
      const shadow = laid[0]!;
      expect([shadow.name, shadow.x, shadow.y], `tick ${now}`).toEqual([SHADOW_FRAME, x, 0]);
      expect(shadow.alpha, `tick ${now}`).toBeGreaterThanOrEqual(Math.min(look.shadowAlpha, look.aloftShadowAlpha) - 1e-9);
      if (now < half) expect(shadow.w, `tick ${now}`).toBeLessThan(width);
      else expect(shadow.w, `tick ${now}`).toBeCloseTo(spotShare(), 9);
      width = shadow.w;
      const key = keyOf(laid);
      if (now >= half - 1) { expect(key, `tick ${now}: drawn past the half of the tell`).toBeUndefined(); expect(laid.length).toBe(1); continue; }
      expect(key, `tick ${now}`).toBeDefined();
      expect(key!.name).toMatch(/\/swoop-tell-\d$/);
      // from the first step: higher and fainter on each
      expect(-key!.y, `tick ${now}: no climb`).toBeGreaterThan(lift);
      expect(key!.alpha, `tick ${now}: no fade`).toBeLessThan(alpha);
      expect(key!.alpha).toBeGreaterThan(0);
      lift = -key!.y;
      alpha = key!.alpha;
    }
    // the cards' first two tell poses of four fill the first half: the gathering, then the climb
    expect(keysThrough({ state: 'tell', card, until: ticks }, half - 1)).toEqual(['swoop-tell-1', 'swoop-tell-2']);
    // by the half he is the ring's radius over where he hung, and the spot is as wide as the Fodder is drawn long
    expect(lift).toBeGreaterThan(from + kit.ringR / 2);
    expect(spotShare()).toBeCloseTo(drawnLengthL('Fodder') / look.shadowWL, 9);
    expect(spotShare()).toBeLessThan(bossShadowShare());
  });

  it.each(WINDUPS)('THE RETURN (%s, %i ticks): drawn in the tell\'s last quarter second and ended on its last step: he fades in, comes down and the spot grows back, never whole while out of reach', (card, ticks) => {
    const back = ticks - times.entryKey;
    expect(times.entryKey).toBe(ticksOf(settingNumber('boss_entry_key_s')));
    let lift = Infinity, width = spotShare(), alpha = 0;
    for (let now = back; now < ticks; now++) {
      const laid = laidAt({ state: 'tell', card, stateSince: 0, until: ticks, flags: FLAG.untargetable }, now), key = keyOf(laid);
      expect(key, `tick ${now}`).toBeDefined();
      // the dive's own first key, so that no key changes on the strike's first step
      expect(key!.name.replace(`${PART}/`, '')).toBe('swoop-strike-1');
      expect(key!.alpha, `tick ${now}: no fade in`).toBeGreaterThan(alpha);
      expect(key!.alpha, `tick ${now}: whole while out of reach`).toBeLessThan(1);
      expect(-key!.y, `tick ${now}: not coming down`).toBeLessThan(lift);
      expect(-key!.y).toBeGreaterThanOrEqual(0);
      expect(laid[0]!.w, `tick ${now}: the spot does not grow`).toBeGreaterThan(width);
      lift = -key!.y;
      alpha = key!.alpha;
      width = laid[0]!.w;
    }
    // it ENDS on the tell's last step: what is left to the strike's first step is less than a step of the return
    expect(lift).toBeLessThan(hoverL() / times.entryKey);
    expect(alpha).toBeGreaterThanOrEqual(1 - 1 / times.entryKey);
    expect(bossShadowShare() - width).toBeLessThan((bossShadowShare() - spotShare()) / times.entryKey);
  });

  it.each(['S1', 'S4'])('THE DIVE (%s): a body that hurts is drawn whole: on the strike\'s first step and on every step after, full strength, at the ground, over his own shadow', (card) => {
    for (const ticks of [ticksOf(kit.swoop.tellS) / 2, ticksOf(kit.swoop.tellS)]) {
      for (let now = 0; now < ticks; now++) {
        const laid = laidAt({ state: 'strike', card, stateSince: 0, until: ticks }, now), key = keyOf(laid)!;
        expect([key.y, key.alpha], `${ticks} ticks, tick ${now}`).toEqual([0, 1]);
        expect(key.name).toMatch(/\/swoop-strike-\d$/);
        expect(laid[0]!.w, `tick ${now}`).toBeCloseTo(bossShadowShare(), 9);
        // every picture of him at full strength: the key's edge too
        for (const l of laid.slice(1)) expect(l.alpha, `tick ${now}: ${l.name}`).toBe(1);
      }
    }
  });

  it('THE HIT FLASH WHILE HE FADES (the same ruling: "the flash is no stronger than the body under it, and nothing is drawn where he is gone"): the white shape wears the key\'s own strength, and none is laid where no key is', () => {
    const ticks = ticksOf(kit.swoop.tellS);
    let shown = 0, gone = 0;
    for (let now = 0; now < ticks; now++) {
      const keys: Laid[] = [], shapes: number[] = [];
      const sink = {
        now,
        picture: (name: string, x: number, y: number, w: number, h: number, _rot: number, _rgb: number, alpha: number) => { keys.push({ name, x, y, w, h, alpha }); },
        shapeOf: (_name: string, _x: number, _y: number, _w: number, _h: number, _rot: number, _rgb: number, alpha: number) => { shapes.push(alpha); },
      } as unknown as WorldSink;
      battlementPainter(book())(item({ state: 'tell', card: 'S1', stateSince: 0, until: ticks, hitAt: now, flags: FLAG.untargetable | FLAG.flash }), sink);
      const key = keyOf(keys);
      if (!key) { expect(shapes, `tick ${now}`).toEqual([]); expect(keys.length).toBe(1); gone++; continue; }
      expect(shapes.length, `tick ${now}`).toBe(1);
      expect(shapes[0]!, `tick ${now}`).toBeLessThanOrEqual(key.alpha);
      expect(shapes[0]!).toBeLessThan(1);
      shown++;
    }
    expect([shown > 0, gone > 0]).toEqual([true, true]);
  });

  // (d) of the same ruling: "the landing at the openings start stands ..., no longer than a quarter second; at the END
  // of an opening and of a perch he stays on the ground, flat, to the last step: the rise is drawn from the first step
  // of the step after (as your flight to the middle already rises from the perch)".
  it('THE OPENING AND THE PERCH: off the ground for the landing at the opening\'s start alone, a quarter second at the most; on the ground, lying open, to the last step; a perch and a crash never off it', () => {
    const offGround = (over: Record<string, unknown>, ticks: number): number[] => Array.from({ length: ticks }, (_, now) => now).filter((now) => keyOf(laidAt({ ...over, stateSince: 0, until: ticks }, now))!.y !== 0);
    const landing = offGround({ state: 'opening', flags: FLAG.open }, times.opening);
    expect(landing).toEqual(Array.from({ length: landing.length }, (_, k) => k));
    // the steps he is off the ground: the landing's entry key, and no step more
    expect(landing.length).toBe(ticksOf(settingNumber('boss_entry_key_s')));
    expect(times.opening).toBeGreaterThan(landing.length);
    for (let now = landing.length; now < times.opening; now++) expect(keyOf(laidAt({ state: 'opening', flags: FLAG.open, stateSince: 0, until: times.opening }, now))!.name, `tick ${now}`).toMatch(/\/open-\d$/);
    expect(offGround({ state: 'perch', flags: FLAG.open }, T.perch)).toEqual([]);
    expect(offGround({ state: 'perch', flags: FLAG.open }, T.crash)).toEqual([]);
  });

  it('THE STEP AFTER: the flight to the middle and the Block Drop\'s tell that follows an opening rise from the ground from their first step, within a quarter second; the fight\'s first tell, after the entry, begins where he hangs', () => {
    const entry = ticksOf(kit.entryS), opening = ticksOf(kit.openingS), tell = ticksOf(kit.drop.tellS), wobble = hoverL() * settingNumber('enemy_squash_height_share') + 1e-9;
    const liftsOf = (over: Record<string, unknown>, from: number, ticks: number): number[] => Array.from({ length: ticks }, (_, k) => -keyOf(laidAt({ ...over, stateSince: from, until: from + ticks }, from + k))!.y);
    // the body's first tick is the entry's first (src/sim/boss/index.ts: onScreenTick, the item's `since`), so a tell
    // that follows an opening begins an entry and an opening after it at the least, and the first begins before that
    for (const [name, over, from, ticks] of [['toMiddle', { state: 'toMiddle' }, 500, times.rest], ['the tell after an opening', { state: 'tell', card: 'S2', since: 0 }, entry + opening, tell], ['a later loop\'s tell', { state: 'tell', card: 'S2', since: 100 }, 5000, tell]] as const) {
      const lifts = liftsOf(over, from, ticks);
      expect(lifts[0]!, `${name}: on the ground on its first step`).toBeGreaterThan(0);
      expect(lifts[0]!, `${name}: at the hover on its first step`).toBeLessThan(hoverL() / 2);
      for (let k = 1; k < times.entryKey; k++) expect(lifts[k]!, `${name}, step ${k}`).toBeGreaterThan(lifts[k - 1]!);
      for (let k = times.entryKey; k < ticks; k++) expect(Math.abs(lifts[k]! - hoverL()), `${name}, step ${k}`).toBeLessThanOrEqual(wobble);
    }
    for (const [name, over, from] of [['the first tell', { state: 'tell', card: 'S2', since: 0 }, entry], ['the first tell, a step late', { state: 'tell', card: 'S2', since: 40 }, 40 + entry + 1], ['a tell of an item that says no first tick', { state: 'tell', card: 'S2' }, 5000]] as const) {
      for (const lift of liftsOf(over, from, tell)) expect(Math.abs(lift - hoverL()), name).toBeLessThanOrEqual(wobble);
    }
    // what the reading stands on: the fight's first tell begins before an entry and an opening have passed
    expect(entry + 1).toBeLessThan(entry + opening);
  });

  it('THE STEP AFTER, by the item\'s own word where it says one (the scene\'s builder\'s `pose` and `poseSince` of a living boss, his agent/scene-t50 9a11eaa0, mailed Dec 5, 2026, 7:08 PM MT): a tell whose first tick is the first tick he is aloft rises from the ground; one he was aloft before does not, whatever the body\'s first tick says', () => {
    const tell = ticksOf(kit.drop.tellS), wobble = hoverL() * settingNumber('enemy_squash_height_share') + 1e-9;
    const liftsOf = (over: Record<string, unknown>, from: number): number[] => Array.from({ length: tell }, (_, k) => -keyOf(laidAt({ state: 'tell', card: 'S2', ...over, stateSince: from, until: from + tell }, from + k))!.y);
    // the word says he left the ground on the tell's first tick: he rises, with no first tick of the body, and with one that says the fight's first tell
    for (const over of [{ pose: 'air', poseSince: 5000 }, { pose: 'air', poseSince: 5000, since: 5000 - ticksOf(kit.entryS) }]) {
      const lifts = liftsOf(over, 5000);
      expect(lifts[0]!).toBeGreaterThan(0);
      expect(lifts[0]!).toBeLessThan(hoverL() / 2);
      for (let k = 1; k < times.entryKey; k++) expect(lifts[k]!, `step ${k}`).toBeGreaterThan(lifts[k - 1]!);
      for (let k = times.entryKey; k < tell; k++) expect(Math.abs(lifts[k]! - hoverL()), `step ${k}`).toBeLessThanOrEqual(wobble);
    }
    // the word says he was aloft before the tell: he hangs, though the body's first tick lies an entry and an opening back
    for (const lift of liftsOf({ pose: 'air', poseSince: 4000, since: 0 }, 5000)) expect(Math.abs(lift - hoverL())).toBeLessThanOrEqual(wobble);
  });

  it('stands on the ground through the perch, the crash, the Rookery Call\'s tell and strike and the opening\'s middle; hangs his own drawn length over his shadow at rest', () => {
    for (const [over, ticks] of [[{ state: 'perch' }, T.perch], [{ state: 'perch' }, T.crash], [{ state: 'tell', card: 'S3' }, ticksOf(kit.call.tellS)], [{ state: 'strike', card: 'S3' }, ticksOf(kit.call.strikeS)]] as const) {
      for (let now = 0; now < ticks; now++) expect(keyOf(laidAt({ ...over, stateSince: 0, until: ticks }, now))!.y, `${JSON.stringify(over)} tick ${now}`).toBe(0);
    }
    expect(keyOf(laidAt({ state: 'opening', stateSince: 0, until: times.opening }, times.opening / 2))!.y).toBe(0);
    expect(hoverL()).toBe(drawnLengthL('Boss'));
    for (let now = 0; now < times.rest; now++) {
      const lift = -keyOf(laidAt({ state: 'rest', stateSince: 0, until: times.rest }, now))!.y;
      expect(Math.abs(lift - hoverL()), `tick ${now}`).toBeLessThanOrEqual(hoverL() * settingNumber('enemy_squash_height_share') + 1e-9);
    }
    // the shadow of a body aloft wears the shot shadow's strength, on the ground the contact shadow's
    const look = edgeAndShadow();
    expect(laidAt({ state: 'perch', stateSince: 0, until: T.perch }, 1)[0]!.alpha).toBeCloseTo(look.shadowAlpha, 9);
    expect(laidAt({ state: 'rest', stateSince: 0, until: times.rest }, 1)[0]!.alpha).toBeCloseTo(look.aloftShadowAlpha, 9);
  });

  describe('THE DEATH, by the dead item\'s word (the lead\'s ruling of Dec 5, 2026, 6:00 PM MT; the scene\'s `state` \'aloft\')', () => {
    const fall = times.deathHitstop + times.deathFall;
    const lifts = (over: Record<string, unknown>): number[] => Array.from({ length: fall }, (_, now) => { const key = keyOf(laidAt({ deadAt: 0, ...over }, now)); return key ? 0 - key.y : 0; });

    it('the word is the scene\'s own', () => {
      expect(DEAD_ALOFT).toBe('aloft');
    });

    it('an item that says it falls from where he hung and lies on the ground from the death\'s second key; the block falls with him through the first', () => {
      const up = lifts({ state: DEAD_ALOFT });
      expect(Math.abs(up[0]! - hoverL())).toBeLessThanOrEqual(hoverL() * settingNumber('enemy_squash_height_share') + 1e-9);
      for (let now = 1; now < fall; now++) expect(up[now]!, `tick ${now}`).toBeLessThanOrEqual(up[now - 1]! + 1e-9);
      expect(up[times.deathHitstop + times.deathKey]).toBe(0);
      expect(names(laidAt({ deadAt: 0, state: DEAD_ALOFT }, times.deathHitstop))).toContain('block');
      expect(names(laidAt({ deadAt: 0, state: DEAD_ALOFT }, times.deathHitstop + times.deathKey))).not.toContain('block');
    });

    it.each([['no state (the scene\'s word for a death on the ground)', {}], ['a state that is not the word', { state: 'perch' }]])('an item with %s dies where he stands: never off the ground, on any tick of the death, and no block is picked up to die with', (_name, over) => {
      expect(lifts(over).every((l) => l === 0)).toBe(true);
      for (let now = 0; now < fall; now++) {
        const laid = names(laidAt({ deadAt: 0, ...over }, now));
        expect(laid, `tick ${now}`).not.toContain('block');
        expect(laid[0], `tick ${now}`).toBe(SHADOW_FRAME);
      }
    });

    it.each([['aloft', { state: DEAD_ALOFT }], ['on the ground', {}]])('%s: the four death keys in order, and he is gone by the end of the fall', (_name, over) => {
      const seen: string[] = [];
      for (let now = times.deathHitstop; now < fall; now++) {
        const key = keyOf(laidAt({ deadAt: 0, ...over }, now));
        if (key && seen[seen.length - 1] !== key.name) seen.push(key.name);
      }
      expect(seen.map((n) => n.replace(`${PART}/`, ''))).toEqual(Array.from({ length: slim.clips.death }, (_, k) => `death-${k + 1}`));
      expect(laidAt({ deadAt: 0, ...over }, fall)).toEqual([]);
    });
  });

  it('keeps no memory and reads no clock: the same item at the same tick lays the same pictures, whatever was laid before', () => {
    const over = { state: 'tell', card: 'S1', stateSince: 0, until: ticksOf(kit.swoop.tellS) };
    const once = laidAt(over, 20);
    laidAt({ state: 'perch', stateSince: 0, until: T.perch }, 3);
    expect(laidAt(over, 20)).toEqual(once);
  });

  it('a hit: the three flinch keys where he hangs at rest; the white of the key\'s own shape where the sink can make it', () => {
    const seen = new Set<string>();
    for (let now = 0; now < times.flinch; now++) seen.add(keyOf(laidAt({ state: 'rest', stateSince: 0, until: times.rest, hitAt: 0 }, now))!.name.replace(`${PART}/`, ''));
    expect([...seen]).toEqual(Array.from({ length: slim.clips.flinch }, (_, k) => `flinch-${k + 1}`));
    const shapes: string[] = [];
    const sink = { now: 0, picture: () => undefined, shapeOf: (name: string) => { shapes.push(name); } } as unknown as WorldSink;
    battlementPainter(book())(item({ state: 'perch', stateSince: 0, until: T.perch, flags: FLAG.flash }), sink);
    expect(shapes).toEqual([`${PART}/perch-1`]);
  });
});
