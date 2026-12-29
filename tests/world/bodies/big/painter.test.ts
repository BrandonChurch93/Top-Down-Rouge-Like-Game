// The painter of a big painted body: what it lays, in which order, by the item's own words; and its two doors.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { PART as SPRAY_PART } from '../../../../src/world/effects/steel';
import type { WorldItem, WorldSink } from '../../../../src/contracts/world';
import { FLAG } from '../../../../src/world/index';
import { ICE, frozenMark } from '../../../../src/world/bodies/ice';
import * as iceModule from '../../../../src/world/bodies/ice';
import { edgeAndShadow, reducedHitTint } from '../../../../src/world/bodies/plan';
import { SHADOW_FRAME } from '../../../../src/world/bodies/regular';
import type { FrameBook } from '../../../../src/world/bodies/regular';
import { BODIES, GIANT_BOAR_PART, GIANT_DRAUGR_PART, LINES, WAITING, bigPainter, giantBody, installBig } from '../../../../src/world/bodies/big/index';
import { bigPoseAt } from '../../../../src/world/bodies/big/big';
import { codeMotionOfBig, hitPulseRgb } from '../../../../src/world/bodies/big/plan';

/**
 * The time a test that reads a carried file may take (the lead's rule of Dec 4, 2026, 1:22 AM MT: such a test names
 * a time of its own, at least a minute, and none stands on the runner's own). A time of the test runner, no number of
 * the game.
 */
const FILE_MS = 60_000;
const body = giantBody();
const P = GIANT_BOAR_PART;
const item = (over: Partial<WorldItem> & Record<string, unknown> = {}): WorldItem => ({ kind: 'enemy', id: 0, x: 3, y: 4, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look: body.id, form: 'giant', t: 0, value: 1, flags: 0, ...over } as WorldItem);
type Laid = { frame: string; x: number; y: number; sx: number; sy: number; rot: number; tint: number; alpha: number };
function sink(now: number): { laid: Laid[]; sink: WorldSink } {
  const laid: Laid[] = [];
  return { laid, sink: { now, add: () => { throw new Error('a painted body lays no stand-in shape'); }, picture: (frame, x, y, sx, sy, rot, tint, alpha) => { laid.push({ frame, x, y, sx, sy, rot, tint, alpha }); } } as WorldSink };
}
const every: FrameBook = () => ({ wL: 1, hL: 2, ax: 0.5, ay: 0.9 });
/** A sink that has the contract's word `shapeOf`, as the scene's has: a shape made at the draw is a lay like a picture. */
function worded(now: number): { laid: Laid[]; sink: WorldSink } {
  const s = sink(now);
  return { laid: s.laid, sink: { ...s.sink, shapeOf: (frame: string, x: number, y: number, sx: number, sy: number, rot: number, tint: number, alpha: number) => { s.laid.push({ frame, x, y, sx, sy, rot, tint, alpha }); } } as WorldSink };
}

describe('the painter of a big painted body', () => {
  it('keeps the Frost Draugr’s lead boot planted through the Hook follow-through', () => {
    const pack = JSON.parse(readFileSync('public/assets/la5/pack.json', 'utf8'));
    const draugr = giantBody(GIANT_DRAUGR_PART);
    const draw = bigPainter(draugr, name => pack.frames[name] ?? null);
    for (const facing of [-1, 1] as const) {
      // Lead sole centres measured in the three trimmed cuts, in sheet pixels.
      const boots = [127, 124, 119].map((column, i) => {
        const s = sink([379, 380, 390][i]!);
        draw(item({ look: draugr.id, facing, angle: facing < 0 ? Math.PI : 0,
          card: 'hook', state: i ? 'recovery' : 'strike', until: i ? 410 : 380 }), s.sink);
        const key = s.laid.find(p => p.frame.startsWith(GIANT_DRAUGR_PART + '/hook-'))!;
        const f = pack.frames[key.frame];
        return key.x + (column / f.w - f.ax) * key.sx * Math.cos(key.rot);
      });
      expect(Math.max(...boots) - Math.min(...boots)).toBeLessThan(.1);
    }
  });

  it('drops the Boar cleaver for the last resting snort before the Hook winds up', () => {
    const rest = body.clips.rest;
    const draw = (now: number, book: FrameBook = every) => {
      const s = sink(now);
      bigPainter(body, book)(item({ state: 'rest', until: rest.ticks }), s.sink);
      return s.laid.slice(1).map(l => l.frame);
    };
    expect(draw(Math.ceil(rest.starts[1]!))[0]).toBe(`${P}/rest-2`);
    const end = rest.ticks - 1;
    expect(draw(end)).toEqual([`${P}/cry-recovery-2`, `${P}/edge-cry-recovery-2`]);
    expect(draw(end, name => name.endsWith('cry-recovery-2') ? null : every(name))[0]).toBe(`${P}/rest-3`);
  });

  it('lays the shadow, the key and the outline pair in that order, on the body\'s place', () => {
    const s = sink(0);
    bigPainter(body, every)(item(), s.sink);
    expect(s.laid.map((l) => l.frame)).toEqual([SHADOW_FRAME, `${P}/move-1`, `${P}/edge-move-1`]);
    for (const l of s.laid) expect([l.x, l.y]).toEqual([3, 4]);
    const look = edgeAndShadow();
    expect(s.laid[0]).toMatchObject({ tint: look.shadowRgb, alpha: look.shadowAlpha, rot: 0 });
  });

  it('shows the attack the item says, by state, until and card, and the first loop\'s longer tell', () => {
    const hook = body.clips.attacks[0]!;
    const s = sink(100);
    bigPainter(body, every)(item({ state: 'strike', until: 100 + hook.strike.ticks, card: 'hook' }), s.sink);
    expect(s.laid[1]!.frame).toBe(`${P}/hook-strike-1`);
    const t = sink(100);
    bigPainter(body, every)(item({ state: 'tell', until: 100 + body.clips.times.extraTell, card: 'hook', first: true }), t.sink);
    expect(t.laid[1]!.frame).toBe(`${P}/hook-tell-${hook.tell.starts.length}`);
    expect(t.laid[2]!.frame).toBe(`${P}/edge-hook-tell-${hook.tell.starts.length}`);
    // the scene's item says no `first`: its `stateSince` and `until` say the longer tell, and the keys run from its first tick
    const whole = hook.tell.ticks + body.clips.times.extraTell;
    const u = sink(100 + Math.ceil(hook.tell.starts[1]!));
    bigPainter(body, every)(item({ state: 'tell', stateSince: 100, until: 100 + whole, card: 'hook' }), u.sink);
    expect(u.laid[1]!.frame).toBe(`${P}/hook-tell-2`);
  });

  it('shows the opening by the scene\'s flag and the death by the tick it died', () => {
    const s = sink(9);
    bigPainter(body, every)(item({ flags: FLAG.open }), s.sink);
    expect(s.laid[1]!.frame).toBe(`${P}/open-1`);
    const d = sink(200 + body.clips.times.deathHitstop);
    bigPainter(body, every)(item({ deadAt: 200 }), d.sink);
    expect(d.laid[1]!.frame).toBe(`${P}/death-1`);
    const gone = sink(200 + body.clips.times.deathHitstop + body.clips.times.deathFall);
    bigPainter(body, every)(item({ deadAt: 200 }), gone.sink);
    expect(gone.laid).toEqual([]);
  });

  it('mirrors by the facing and leans the other way with it; the height alone takes the squash, within the plan\'s limit', () => {
    const m = codeMotionOfBig();
    for (let now = 0; now < 120; now++) {
      const right = sink(now), left = sink(now);
      bigPainter(body, every)(item(), right.sink);
      bigPainter(body, every)(item({ facing: -1 }), left.sink);
      expect(left.laid[1]!.sx).toBe(-right.laid[1]!.sx);
      expect(left.laid[1]!.rot).toBe(-right.laid[1]!.rot);
      expect(left.laid[1]!.sy).toBe(right.laid[1]!.sy);
      expect(Math.abs(right.laid[1]!.sx)).toBe(1);
      expect(Math.abs(right.laid[1]!.sy / 2 - 1)).toBeLessThanOrEqual(m.squashShare + 1e-12);
      expect(Math.abs(right.laid[1]!.rot)).toBeLessThanOrEqual(m.tiltRad + 1e-12);
    }
  });

  it('draws a body the rules made larger by the same share, shadow and all', () => {
    const a = sink(0), b = sink(0);
    bigPainter(body, every)(item({ size: body.radiusL }), a.sink);
    bigPainter(body, every)(item({ size: body.radiusL * 2 }), b.sink);
    for (let k = 0; k < a.laid.length; k++) {
      expect(b.laid[k]!.sx).toBeCloseTo(a.laid[k]!.sx * 2, 12);
      expect(b.laid[k]!.sy).toBeCloseTo(a.laid[k]!.sy * 2, 12);
    }
  });

  it('lays the flash over the body while the item flashes, and fades a body that cannot be aimed at', () => {
    const s = sink(0);
    bigPainter(body, every)(item({ flags: FLAG.flash | FLAG.untargetable }), s.sink);
    expect(s.laid.map((l) => l.frame)).toEqual([SHADOW_FRAME, `${P}/move-1`, `${P}/edge-move-1`, `${P}/flash-move-1`]);
    expect(s.laid[1]!.alpha).toBe(edgeAndShadow().contourAlpha);
  });

  it('shows a hit by the word of `flashing`: white with none or on, the bodies\' tint under reduced, nothing under off', () => {
    const look = edgeAndShadow(), tint = reducedHitTint();
    const hitOf = (flashing: string | undefined, flags: number, more: Record<string, unknown> = {}, now = 0) => {
      const s = sink(now);
      bigPainter(body, every)(item({ flags, ...more }), { ...s.sink, flashing } as WorldSink);
      return s.laid.find((l) => l.frame.startsWith(`${P}/flash-`));
    };
    // the pulse's colour is the data's (addendum 047, `HitFlash_rgb`), read by the big bodies' one reader
    expect(hitOf(undefined, FLAG.flash)).toMatchObject({ tint: hitPulseRgb(), alpha: 1 });
    expect(hitOf('on', FLAG.flash)).toMatchObject({ tint: hitPulseRgb(), alpha: 1 });
    // the tint is the bodies' own (src/world/bodies/plan.ts, reducedHitTint): its colour and its strength are held
    // there and by the bodies' own tests, and this painter lays whatever it gives (the lead's ruling of Dec 4, 2026,
    // 6:12 AM MT changes them; the bodies' painter's mail of 6:22 AM MT)
    expect(hitOf('reduced', FLAG.flash)).toMatchObject({ tint: tint.rgb, alpha: tint.alpha });
    expect(tint.alpha).toBeGreaterThan(0);
    expect(tint.alpha).toBeLessThan(1);
    // a body that cannot be aimed at: the tint takes the body's own opacity with it
    expect(hitOf('reduced', FLAG.flash | FLAG.untargetable)!.alpha).toBeCloseTo(tint.alpha * look.contourAlpha, 12);
    expect(hitOf('off', FLAG.flash)).toBeUndefined();
    for (const word of [undefined, 'on', 'reduced', 'off']) expect(hitOf(word, 0)).toBeUndefined();
  });

  it('holds the tint of reduced for its own time from the hit where the item gives the hit\'s tick, and the white for the flag\'s length', () => {
    const tint = reducedHitTint(), T = 500;
    expect(tint.ticks).toBeGreaterThan(0);
    const hitAt = (flashing: string | undefined, now: number) => {
      const s = sink(now);
      bigPainter(body, every)(item({ flags: FLAG.flash, hitAt: T }), { ...s.sink, flashing } as WorldSink);
      return s.laid.find((l) => l.frame.startsWith(`${P}/flash-`));
    };
    for (let k = 0; k < tint.ticks; k++) expect(hitAt('reduced', T + k), `tick ${k}`).toMatchObject({ tint: tint.rgb });
    expect(hitAt('reduced', T + tint.ticks)).toBeUndefined();
    expect(hitAt('reduced', T + tint.ticks + 1)).toBeUndefined();
    // the white shape stands as long as the scene's flag does
    expect(hitAt('on', T + tint.ticks + 1)).toMatchObject({ tint: hitPulseRgb() });
    expect(hitAt(undefined, T + tint.ticks + 1)).toMatchObject({ tint: hitPulseRgb() });
  });

  it('lays no ice itself and tells a stunned body\'s box, so that the scene\'s frozen item lays the ice round the body as drawn', () => {
    type Shape = { shape: string; x: number; y: number; sx: number; sy: number };
    type Laid = { cx: number; cy: number; w: number };
    // Where the ice lies, not the shapes of its look: the bodies' own word of the box the ice was laid round
    // (`icedBox()`, the told key's box with no margin; the disc of a body that told nothing), where the ice's module
    // says it. On a tree whose ice is the one block and says no box, the block itself: its middle, its width
    // without the ice's margin.
    const icedBox = (iceModule as unknown as { icedBox?: () => Laid | null }).icedBox;
    const grow = 1 + 2 * ICE.pad;
    const laidOf = (shapes: Shape[]): Laid => {
      if (icedBox) { const b = icedBox(); expect(b).not.toBeNull(); return b!; }
      expect(shapes[0]!.shape).toBe('box');
      return { cx: shapes[0]!.x, cy: shapes[0]!.y, w: shapes[0]!.sx / grow };
    };
    const frozen = (flags: number, id: number) => {
      const s = sink(9), shapes: Shape[] = [];
      const it9 = item({ id, size: body.radiusL, flags });
      // the painter's own sink throws at any shape: a painted body lays none, stunned or not
      bigPainter(body, every)(it9, s.sink);
      frozenMark({ ...it9, kind: 'status', look: 'frozen', form: '' } as unknown as WorldItem, { ...s.sink, add: (shape: string, x: number, y: number, sx: number, sy: number) => { shapes.push({ shape, x, y, sx, sy }); } } as WorldSink);
      expect(shapes.length).toBeGreaterThan(0);
      return { ice: laidOf(shapes), key: s.laid[1]! };
    };
    // stunned: the ice's middle is the middle of the key (wL 1, hL 2, feet at 0.9 of its height) and it lies round the key's width
    const told = frozen(FLAG.stunned, 41);
    expect(told.ice.cx).toBeCloseTo(3, 12);
    expect(told.ice.cy).toBeCloseTo(4 + (0.5 - 0.9) * Math.abs(told.key.sy), 12);
    expect(told.ice.w).toBeCloseTo(Math.abs(told.key.sx), 12);
    // mirrored, a key whose feet are not under its middle: the ice's middle goes to the other side
    const off: FrameBook = () => ({ wL: 1, hL: 2, ax: 0.25, ay: 0.9 });
    const side = (facing: 1 | -1) => {
      const s = sink(9), shapes: Shape[] = [];
      const it9 = item({ id: 43, size: body.radiusL, flags: FLAG.stunned, facing });
      bigPainter(body, off)(it9, s.sink);
      frozenMark({ ...it9, kind: 'status', look: 'frozen', form: '' } as unknown as WorldItem, { ...s.sink, add: (shape: string, x: number, y: number, sx: number, sy: number) => { shapes.push({ shape, x, y, sx, sy }); } } as WorldSink);
      return laidOf(shapes).cx;
    };
    expect(side(1)).toBeCloseTo(3 + 0.25, 12);
    expect(side(-1)).toBeCloseTo(3 - 0.25, 12);
    // not stunned: the painter tells nothing and the scene's item falls back on the disc of the rules
    const untold = frozen(0, 42);
    expect(untold.ice.cx).toBeCloseTo(3, 12);
    expect(untold.ice.cy).toBeCloseTo(4, 12);
    expect(untold.ice.w).toBeCloseTo(2 * body.radiusL, 12);
  });

  it('lays nothing where the sheets hold no frame of the key', () => {
    const s = sink(0);
    bigPainter(body, () => null)(item(), s.sink);
    expect(s.laid).toEqual([]);
  });

  it('is the same picture at the same tick: asked twice, and after other ticks', () => {
    const paint = bigPainter(body, every);
    const a = sink(77), b = sink(77);
    paint(item({ state: 'tell', until: 90, card: 'warcry', hitAt: 70 }), a.sink);
    for (let now = 0; now < 60; now++) paint(item(), sink(now).sink);
    paint(item({ state: 'tell', until: 90, card: 'warcry', hitAt: 70 }), b.sink);
    expect(b.laid).toEqual(a.laid);
  });

  it('asks only for frames the part holds, through every state of a fight and the death', () => {
    const pack = JSON.parse(readFileSync('public/assets/la1/pack.json', 'utf8'));
    const keys = Object.keys(pack.frames).filter(name => name.startsWith(`${P}/`));
    const held = new Set(keys);
    held.add(SHADOW_FRAME);
    const asked = new Set<string>();
    const book: FrameBook = (name) => { asked.add(name); return held.has(name) ? { wL: 1, hL: 2, ax: 0.5, ay: 0.9 } : null; };
    const paint = bigPainter(body, book);
    // the sink has the word, as the scene's has: the hit's shape is asked of the key's own frame (shape.ts) and no
    // stored shape is asked of the book, which holds none since the part's flash frames left it (flash.test.ts)
    const states: [string, string | undefined][] = [['entry', undefined], ['approach', undefined], ['rest', undefined], ['opening', undefined], ['wallStun', undefined], ['wrongFoot', undefined]];
    for (const a of body.clips.attacks) for (const state of ['tell', 'strike', 'recovery']) states.push([state, a.names[0]]);
    for (const [state, card] of states) for (let now = 0; now < 130; now++) {
      const s = worded(now);
      paint(item({ state, until: 130, card, flags: FLAG.flash, hitAt: now % 2 ? 0 : undefined }), s.sink);
      expect(s.laid.length, `${state} at ${now}`).toBe(4);
    }
    // alive it asks only for frames its part holds
    for (const name of asked) expect(held.has(name), name).toBe(true);
    for (let now = 0; now < 60; now++) { const s = worded(now); paint(item({ deadAt: 0, flags: FLAG.flash }), s.sink); expect(s.laid.length).toBe(4); }
    // dead, beside its own: the pieces of the spray its death ends in, which are the effects' part's and are asked
    // of the book by the effects' own painter (./death-spray.test.ts; this book holds none, so none is laid here)
    const beside = [...asked].filter((name) => !held.has(name));
    expect(beside.length).toBeGreaterThan(0);
    for (const name of beside) expect(name.startsWith(`${SPRAY_PART}/`), name).toBe(true);
    // The original shoulder-high snort still stands if the low cut is missing.
    bigPainter(body, name => name.endsWith('cry-recovery-2') ? null : book(name))(
      item({ state: 'rest', until: body.clips.rest.ticks }), sink(body.clips.rest.ticks - 1).sink);
    // and every painted key is one a state shows
    for (const k of keys) if (!k.startsWith(`${P}/edge-`) && !k.startsWith(`${P}/flash-`)) expect(asked.has(k), k).toBe(true);
    expect(bigPoseAt(body.clips, { id: 0, open: false }, 0).frame).toBe('move-1');
  }, FILE_MS);
});

describe('the two doors of the big bodies', () => {
  it('hangs each line on its pack, look and form', () => {
    expect(LINES.map((l) => [l.pack, l.look, l.form])).toEqual([['la1', 'enemy_la1_giant_boar_raider', 'giant'], ['la1', 'enemy_la1_siege_breaker_ogre', 'boss'], ['la1', 'enemy_la1_ironclad_captain', 'namedElite'], ['la1', 'enemy_la1_giant_gargoyle_hound', 'giant'], ['la1', 'enemy_la1_giant_battering_rammer', 'giant'],
      ['la2', 'enemy_la2_giant_briar_thrall', 'giant'], ['la2', 'enemy_la2_giant_dire_wolf', 'giant'], ['la2', 'enemy_la2_giant_barkskin_treant', 'giant'],
      ['la1', 'enemy_la1_houndmaster', 'namedElite'],
      ['la3', 'enemy_la3_giant_bog_drowned', 'giant'], ['la3', 'enemy_la3_giant_marsh_leech', 'giant'], ['la3', 'enemy_la3_giant_mire_troll', 'giant'],
      ['la4', 'enemy_la4_giant_sand_skitterer', 'giant'], ['la4', 'enemy_la4_giant_jackal_raider', 'giant'], ['la4', 'enemy_la4_giant_sandstone_golem', 'giant'],
      ['la5', 'enemy_la5_giant_frost_draugr', 'giant'], ['la5', 'enemy_la5_giant_snow_stalker', 'giant'], ['la5', 'enemy_la5_giant_glacial_ram', 'giant'],
      ['la6', 'enemy_la6_giant_ash_thrall', 'giant'], ['la6', 'enemy_la6_giant_hellhound', 'giant'], ['la6', 'enemy_la6_giant_iron_juggernaut', 'giant'],
      ['la1', 'enemy_la1_brigand_quarrelmaster', 'boss'], ['la1', 'enemy_la1_powder_badger', 'boss'],
      ['la1', 'enemy_la1_skull_banner_warchief', 'boss'], ['la1', 'enemy_la1_skull_banner_warchief', 'part'],
      ['la1', 'enemy_la1_fox_plunder_rider', 'boss'],
      ['la7', 'enemy_la7_giant_redcap_cutthroat', 'giant'], ['la7', 'enemy_la7_giant_gloam_hound', 'giant'], ['la7', 'enemy_la7_giant_blackthorn_knight', 'giant'],
      ['la8', 'enemy_la8_giant_marble_acolyte', 'giant'], ['la8', 'enemy_la8_giant_brazen_eye_wheel', 'giant'], ['la8', 'enemy_la8_giant_dawn_lancer', 'giant']]);
    for (const line of LINES) expect(typeof line.painter(every)).toBe('function');
  });
  it('names to the game every line but those that wait for their pack, each with its reason', () => {
    for (const w of WAITING) {
      expect(LINES.filter((l) => l.look === w.look && l.form === w.form), w.look).toHaveLength(1);
      expect(w.why.trim().length, w.look).toBeGreaterThan(0);
    }
    expect(BODIES).toEqual(LINES.filter((l) => !WAITING.some((w) => w.look === l.look && w.form === l.form)));
    expect(BODIES.length).toBe(LINES.length - WAITING.length);
  });
  it('installBig names its lines and is safe to call twice', () => {
    expect(installBig()).toBe(BODIES.length);
    expect(installBig()).toBe(BODIES.length);
  });
});
