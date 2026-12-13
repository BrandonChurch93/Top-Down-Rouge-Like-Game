// THE EASE OUT OF THE OPENING'S KEY (src/world/bodies/big/big.ts, BigClips.openEase, BigPose.ease, openEaseTicks;
// ./painter.ts). RULED by the lead on Dec 9, 2026, 10:00 PM MT on the Giant Hellhound's sheet
// (assets-src/body-la6-giant-hellhound/proof/, FALL-SHEET.json: his fall out of an opening tick by tick, as built
// and eased three ways by the dev page alone): "row A turns from warm to grey in one step; B lets the ground
// through him; C keeps him solid and takes the warmth down evenly. QUESTION 1: YOUR PICK STANDS, C, at the switch
// out of the openings key ALONE, the ease a third of the time a key of the fall stands (your pick of the page,
// yours to change). Build it in your own folder, a failing test first (solid through the ease, no ground through
// the body; no ease at any other switch; a fall begun standing unchanged), a working look by the guard, ONE head."
// WAY C OF THE SHEET: the opening's key as the hitstop held it stays WHOLE beneath, and the first key of the fall
// grows over it; then the opening's key is gone.
// NAMED BY THE BODY (my pick inside that ruling, on the Giant Iron Juggernaut's sheet of the same kind,
// assets-src/body-la6-giant-iron-juggernaut/proof/, FALL-SHEET.json: his keys do not step in colour, his step is of
// shape, and way C lays two bodies one over the other): the Giant Hellhound alone names it.
// Every number is read by name from the body's clips; a tick typed here is a tick of the test's own asking.
import { describe, expect, it } from 'vitest';
import keysJson from '../../../../src/world/bodies/big/keys.json';
import type { WorldItem, WorldSink } from '../../../../src/contracts/world';
import { FLAG } from '../../../../src/world/index';
import { frozenMark, icedBox } from '../../../../src/world/bodies/ice';
import { hitLookOf, reducedHitTint } from '../../../../src/world/bodies/plan';
import { hitPulseRgb } from '../../../../src/world/bodies/big/plan';
import { SHADOW_FRAME } from '../../../../src/world/bodies/regular';
import type { FrameBook } from '../../../../src/world/bodies/regular';
import { bigPoseAt, deathShares, openEaseTicks } from '../../../../src/world/bodies/big/big';
import type { BigClips, BigMoment, BigPose } from '../../../../src/world/bodies/big/big';
import { bigPainter } from '../../../../src/world/bodies/big/painter';
import type { BigBody } from '../../../../src/world/bodies/big/painter';
import type { LayeredBody } from '../../../../src/world/bodies/big/layered';
import { layeredPoseAt } from '../../../../src/world/bodies/big/layered';
import { giantBody, GIANT_BOAR_PART, GIANT_THRALL_PART, GIANT_DROWNED_PART, GIANT_SKITTERER_PART, GIANT_DRAUGR_PART, GIANT_REDCAP_PART, GIANT_ACOLYTE_PART, GIANT_ASH_PART } from '../../../../src/world/bodies/big/giant';
import { flankerGiantBody, GIANT_HOUND_PART, GIANT_WOLF_PART, GIANT_LEECH_PART, GIANT_JACKAL_PART, GIANT_STALKER_PART, GIANT_GLOAM_PART, GIANT_WHEEL_PART, GIANT_HELLHOUND_PART } from '../../../../src/world/bodies/big/flanker';
import { heavyGiantBody, GIANT_TREANT_PART, GIANT_TROLL_PART, GIANT_GOLEM_PART, GIANT_KNIGHT_PART } from '../../../../src/world/bodies/big/heavy';
import { chargerGiantBody, GIANT_RAMMER_PART, GIANT_RAM_PART, GIANT_LANCER_PART, GIANT_JUGGERNAUT_PART } from '../../../../src/world/bodies/big/charger';
import { ogreBody } from '../../../../src/world/bodies/big/ogre';
import { badgerBody } from '../../../../src/world/bodies/big/badger';
import { warchiefBody } from '../../../../src/world/bodies/big/warchief';
import { foxBody } from '../../../../src/world/bodies/big/fox';
import { quarrelmasterBody } from '../../../../src/world/bodies/big/quarrelmaster';

/** A body as the test asks it: its part, its clips, and the pose of a moment. */
interface Asked { readonly part: string; readonly clips: BigClips; readonly pose: (m: BigMoment, now: number) => BigPose }
const whole = (body: BigBody): Asked => ({ part: body.part, clips: body.clips, pose: (m, now) => (body.poseAt ? body.poseAt(m, now) : bigPoseAt(body.clips, m, now)) });
const layered = (body: LayeredBody): Asked => ({ part: body.part, clips: body.clips, pose: (m, now) => layeredPoseAt(body, m, now) });

const HELLHOUND_BODY = flankerGiantBody(GIANT_HELLHOUND_PART);
const BODIES: readonly Asked[] = [
  ...[GIANT_BOAR_PART, GIANT_THRALL_PART, GIANT_DROWNED_PART, GIANT_SKITTERER_PART, GIANT_DRAUGR_PART, GIANT_REDCAP_PART, GIANT_ACOLYTE_PART, GIANT_ASH_PART].map((p) => whole(giantBody(p))),
  ...[GIANT_HOUND_PART, GIANT_WOLF_PART, GIANT_LEECH_PART, GIANT_JACKAL_PART, GIANT_STALKER_PART, GIANT_GLOAM_PART, GIANT_WHEEL_PART].map((p) => whole(flankerGiantBody(p))),
  whole(HELLHOUND_BODY),
  ...[GIANT_TREANT_PART, GIANT_TROLL_PART, GIANT_GOLEM_PART, GIANT_KNIGHT_PART].map((p) => whole(heavyGiantBody(p))),
  ...[GIANT_RAMMER_PART, GIANT_RAM_PART, GIANT_LANCER_PART, GIANT_JUGGERNAUT_PART].map((p) => whole(chargerGiantBody(p))),
  whole(ogreBody()), whole(badgerBody()), whole(warchiefBody()), whole(foxBody()), layered(quarrelmasterBody()),
];
const HELLHOUND = BODIES.find((b) => b.part === GIANT_HELLHOUND_PART)!;
const OTHERS = BODIES.filter((b) => b !== HELLHOUND);

/** THE BODIES THAT NAME THE EASE: the Giant Hellhound alone (the head of this file). */
const NAMED: readonly string[] = [GIANT_HELLHOUND_PART];

/** The tick the tests kill a body at, and a dead moment as the scene hands one (src/scenes/level/model.ts, layDead): it stands, it says its last hit and its death and no state; `open` is the scene's bit. */
const DIED = 1000;
const dead = (open: boolean): BigMoment => ({ id: 0, speed: 0, since: 0, hitAt: DIED, deadAt: DIED, open });
/** The parts of a tick the test asks between two ticks (the picture is drawn between the rules' ticks too): quarters, the test's own. */
const PARTS = 4;
/** Every moment of a death the test asks, from the tick it died to the fall's end, by quarters of a tick. */
function moments(c: BigClips): number[] {
  const out: number[] = [];
  for (let q = 0; q <= (c.times.deathHitstop + c.times.deathFall) * PARTS; q++) out.push(DIED + q / PARTS);
  return out;
}
/** A pose less its ease. */
const plain = (p: BigPose): BigPose => { const c: { ease?: unknown } = { ...p }; delete c.ease; return c as BigPose; };

describe('the ease out of the opening\'s key: which bodies name it', () => {
  it('asks every part of keys.json with a key of the opening and a death', () => {
    const parts = Object.entries(keysJson.parts).filter(([, p]) => (p.clips as Record<string, number>)['open'] !== undefined && (p.clips as Record<string, number>)['death'] !== undefined).map(([name]) => name);
    expect(BODIES.map((b) => b.part).sort()).toEqual([...parts].sort());
  });

  it('is named by the Giant Hellhound alone', () => {
    expect(BODIES.filter((b) => b.clips.openEase === true).map((b) => b.part)).toEqual(NAMED);
    for (const b of OTHERS) expect(b.clips.openEase, b.part).toBeUndefined();
  });

  it('lasts a third of the time a key of the fall stands, in whole ticks and never none', () => {
    const c = HELLHOUND.clips, stand = deathShares(c)[0];
    expect(openEaseTicks(c)).toBe(Math.max(1, Math.round(stand / 3)));
    expect(openEaseTicks(c)).toBeLessThan(stand);
    // a body that names none eases through no tick
    for (const b of OTHERS) expect(openEaseTicks(b.clips), b.part).toBe(0);
    expect(openEaseTicks({ ...c, openEase: undefined })).toBe(0);
  });
});

describe('the Giant Hellhound killed in his opening', () => {
  const c = HELLHOUND.clips, t = c.times, from = DIED + t.deathHitstop, ease = openEaseTicks(c);
  const held = HELLHOUND.pose(dead(true), from - 1);

  it('holds the opening\'s key through the hitstop with no ease, as before', () => {
    expect(held.frame.startsWith('open-'), held.frame).toBe(true);
    for (const now of moments(c).filter((n) => n < from)) expect(HELLHOUND.pose(dead(true), now).ease, `tick ${now}`).toBeUndefined();
  });

  it('through the ease keeps the opening\'s key beneath as the hitstop held it, and grows the fall\'s first key over it evenly', () => {
    let last = 0;
    for (const now of moments(c).filter((n) => n >= from && n < from + ease)) {
      const pose = HELLHOUND.pose(dead(true), now);
      expect(pose.frame, `tick ${now}`).toBe(`death-${c.openFall}`);
      expect(pose.ease, `tick ${now}`).toBeDefined();
      expect([pose.ease!.frame, pose.ease!.squash, pose.ease!.tilt], `tick ${now}`).toEqual([held.frame, held.squash, held.tilt]);
      // the new key's share over the old: above none, under whole, growing; a tick a step, as the sheet's row C
      expect(pose.ease!.grown, `tick ${now}`).toBeCloseTo((now - from + 1) / (ease + 1), 12);
      expect(pose.ease!.grown, `tick ${now}`).toBeGreaterThan(last);
      expect(pose.ease!.grown, `tick ${now}`).toBeLessThan(1);
      last = pose.ease!.grown;
    }
    expect(last).toBeGreaterThan(0);
  });

  it('is whole through the ease: the body\'s own strength does not sink (no ground through the body)', () => {
    for (const now of moments(c).filter((n) => n >= from && n < from + ease)) expect(HELLHOUND.pose(dead(true), now).alpha, `tick ${now}`).toBe(1);
  });

  it('eases at no other switch: from the ease\'s end to the fall\'s end no pose names one, key after key', () => {
    const keys = new Set<string>();
    for (const now of moments(c).filter((n) => n >= from + ease)) {
      const pose = HELLHOUND.pose(dead(true), now);
      expect(pose.ease, `tick ${now}`).toBeUndefined();
      keys.add(pose.frame);
    }
    // the fall has switches after the ease, and none of them is eased
    expect(keys.size).toBeGreaterThan(1);
  });

  it('but for the ease is the fall it was: every pose of every moment, the ease taken off, is the pose of the body that names none', () => {
    const without: BigClips = { ...c, openEase: undefined };
    for (const now of moments(c)) expect(plain(HELLHOUND.pose(dead(true), now)), `tick ${now}`).toEqual(bigPoseAt(without, dead(true), now));
  });

  it('killed standing falls unchanged: no ease at any moment, pose for pose the fall of the body that names none', () => {
    const without: BigClips = { ...c, openEase: undefined };
    for (const now of moments(c)) {
      const pose = HELLHOUND.pose(dead(false), now);
      expect(pose.ease, `tick ${now}`).toBeUndefined();
      expect(pose, `tick ${now}`).toEqual(bigPoseAt(without, dead(false), now));
    }
  });

  it('alive names no ease in his opening', () => {
    for (let now = 0; now < t.deathFall; now++) expect(HELLHOUND.pose({ id: 0, speed: 0, since: 0, open: true, state: 'opening' }, now).ease, `tick ${now}`).toBeUndefined();
  });
});

describe('every other big body with an opening key', () => {
  it.each(OTHERS.map((b) => [b.part, b] as const))('%s names no ease at any moment of a death in its opening or standing', (_, b) => {
    for (const open of [true, false]) for (const now of moments(b.clips)) expect(b.pose(dead(open), now).ease, `open ${open}, tick ${now}`).toBeUndefined();
  });
});

describe('the door in big.ts: the ease a body\'s clips name', () => {
  const jugg = chargerGiantBody(GIANT_JUGGERNAUT_PART).clips, boar = giantBody(GIANT_BOAR_PART).clips;

  it('a body that names the ease and no key of the fall eases out of the opening\'s key into its first', () => {
    const c: BigClips = { ...boar, openEase: true }, from = DIED + c.times.deathHitstop;
    expect(c.openFall).toBeUndefined();
    const pose = bigPoseAt(c, dead(true), from);
    expect(pose.frame).toBe('death-1');
    expect(pose.ease?.frame.startsWith('open-')).toBe(true);
    expect(bigPoseAt(c, dead(true), from + openEaseTicks(c)).ease).toBeUndefined();
    expect(bigPoseAt(c, dead(false), from).ease).toBeUndefined();
  });

  it('is named by the body and not by the key of its fall: the Giant Iron Juggernaut names a key and no ease', () => {
    expect(jugg.openFall).toBeGreaterThan(1);
    expect(jugg.openEase).toBeUndefined();
  });
});

describe('the painter through the ease (src/world/bodies/big/painter.ts)', () => {
  const body = HELLHOUND_BODY, P = body.part, c = body.clips, from = DIED + c.times.deathHitstop, ease = openEaseTicks(c);
  type Laid = { frame: string; x: number; y: number; sx: number; sy: number; rot: number; tint: number; alpha: number };
  const item = (over: Partial<WorldItem> = {}): WorldItem => ({ kind: 'enemy', id: 0, x: 3, y: 4, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look: body.id, form: 'giant', t: 0, value: 1, flags: FLAG.open, speed: 0, since: 0, hitAt: DIED, deadAt: DIED, ...over } as WorldItem);
  function lay(now: number, it: WorldItem = item(), flashing?: string, book: FrameBook = every): Laid[] {
    const laid: Laid[] = [];
    const sink = { now, ...(flashing === undefined ? {} : { flashing }), add: () => { throw new Error('a painted body lays no stand-in shape'); }, picture: (frame: string, x: number, y: number, sx: number, sy: number, rot: number, tint: number, alpha: number) => { laid.push({ frame, x, y, sx, sy, rot, tint, alpha }); } } as WorldSink;
    bigPainter(body, book)(it, sink);
    return laid;
  }
  const every: FrameBook = () => ({ wL: 1, hL: 2, ax: 0.5, ay: 0.9 });
  const WHITE = 0xffffff;

  it('lays the shadow, the opening\'s key and its edge WHOLE, then the fall\'s key and its edge at the grown share over them, on one place', () => {
    for (let now = from; now < from + ease; now++) {
      const pose = bigPoseAt(c, { id: 0, speed: 0, since: 0, hitAt: DIED, deadAt: DIED, open: true }, now), laid = lay(now);
      expect(laid.map((l) => l.frame), `tick ${now}`).toEqual([SHADOW_FRAME, `${P}/${pose.ease!.frame}`, `${P}/edge-${pose.ease!.frame}`, `${P}/${pose.frame}`, `${P}/edge-${pose.frame}`]);
      // solid through the ease: the key beneath at the body's whole strength, so no ground shows through the body
      expect([laid[1]!.alpha, laid[2]!.alpha], `tick ${now}`).toEqual([1, 1]);
      expect([laid[3]!.alpha, laid[4]!.alpha], `tick ${now}`).toEqual([pose.ease!.grown, pose.ease!.grown]);
      for (const l of laid) expect([l.x, l.y], `tick ${now}`).toEqual([3, 4]);
      for (const l of laid.slice(1)) expect(l.tint, `tick ${now}`).toBe(WHITE);
    }
  });

  it('lays the opening\'s key as the hitstop laid it: the same size, the same lean', () => {
    const before = lay(from - 1);
    for (let now = from; now < from + ease; now++) expect(lay(now).slice(1, 3), `tick ${now}`).toEqual(before.slice(1, 3));
  });

  it('after the ease lays the fall\'s key alone, whole, as the body that names none', () => {
    const bare: BigBody = { ...body, clips: { ...c, openEase: undefined } };
    for (let now = from + ease; now < from + c.times.deathFall; now++) {
      const laid = lay(now), was: Laid[] = [];
      bigPainter(bare, every)(item(), { now, add: () => undefined, picture: (frame: string, x: number, y: number, sx: number, sy: number, rot: number, tint: number, alpha: number) => { was.push({ frame, x, y, sx, sy, rot, tint, alpha }); } } as unknown as WorldSink);
      expect(laid, `tick ${now}`).toEqual(was);
    }
  });

  it('killed standing lays at every tick what the body that names none lays', () => {
    const bare: BigBody = { ...body, clips: { ...c, openEase: undefined } };
    for (let now = DIED; now < from + c.times.deathFall; now++) {
      const was: Laid[] = [];
      bigPainter(bare, every)(item({ flags: 0 }), { now, add: () => undefined, picture: (frame: string, x: number, y: number, sx: number, sy: number, rot: number, tint: number, alpha: number) => { was.push({ frame, x, y, sx, sy, rot, tint, alpha }); } } as unknown as WorldSink);
      expect(lay(now, item({ flags: 0 })), `tick ${now}`).toEqual(was);
    }
  });

  it('where the book holds no picture of the opening\'s key lays the fall\'s key whole, as built', () => {
    const none: FrameBook = (name) => (name.includes("/open-") || name.includes("/edge-open-") ? null : every(name));
    const laid = lay(from, item(), undefined, none);
    expect(laid.map((l) => l.frame)).toEqual([SHADOW_FRAME, `${P}/death-${c.openFall}`, `${P}/edge-death-${c.openFall}`]);
    expect(laid[1]!.alpha).toBe(1);
  });

  it('a hit still shown through the ease lays its shape on each key at the strength the key is shown at; under Flashing off none', () => {
    const now = from, hit = item({ flags: FLAG.open | FLAG.flash, hitAt: now });
    const pose = bigPoseAt(c, { id: 0, speed: 0, since: 0, hitAt: now, deadAt: DIED, open: true }, now);
    const shapes = (flashing: string): Laid[] => {
      const laid: Laid[] = [];
      const sink = { now, flashing, add: () => undefined, picture: () => undefined, shapeOf: (frame: string, x: number, y: number, sx: number, sy: number, rot: number, tint: number, alpha: number) => { laid.push({ frame, x, y, sx, sy, rot, tint, alpha }); } } as unknown as WorldSink;
      bigPainter(body, every)(hit, sink);
      return laid;
    };
    expect(hitLookOf('on')).toBe('white');
    expect(shapes('on').map((l) => [l.frame, l.tint, l.alpha])).toEqual([[`${P}/${pose.ease!.frame}`, hitPulseRgb(), 1], [`${P}/${pose.frame}`, hitPulseRgb(), pose.ease!.grown]]);
    const tint = reducedHitTint();
    expect(shapes('reduced').map((l) => [l.frame, l.tint, l.alpha])).toEqual([[`${P}/${pose.ease!.frame}`, tint.rgb, tint.alpha], [`${P}/${pose.frame}`, tint.rgb, pose.ease!.grown * tint.alpha]]);
    expect(shapes('off')).toEqual([]);
  });

  it('a body that died in a Freeze tells through the ease the one box that holds both keys, so that its ice lies round the body as drawn', () => {
    // two keys of two sizes on one pair of feet: the opening's the wider, the fall's the taller (the test's own sizes)
    const sized: FrameBook = (name) => (name.includes('open-') ? { wL: 3, hL: 1, ax: 0.5, ay: 0.9 } : { wL: 1, hL: 2, ax: 0.5, ay: 0.9 });
    const boxAt = (now: number) => {
      const it9 = item({ id: 61, size: body.radiusL, flags: FLAG.open | FLAG.stunned });
      const sink = { now, add: () => undefined, picture: () => undefined } as unknown as WorldSink;
      bigPainter(body, sized)(it9, sink);
      frozenMark({ ...it9, kind: 'status', look: 'frozen', form: '' } as unknown as WorldItem, sink);
      const b = icedBox();
      expect(b, `tick ${now}`).not.toBeNull();
      return b!;
    };
    const eased = boxAt(from), after = boxAt(from + ease);
    // through the ease as wide as the opening's key and as tall as the fall's; after it the fall's key alone
    expect([eased.w, eased.h]).toEqual([3, 2]);
    expect([after.w, after.h]).toEqual([1, 2]);
  });

  it('is the same under every word of the player\'s Flashing and with the bit of Reduce Motion: an ease of colour is neither a flash nor a motion', () => {
    for (let now = from; now < from + ease; now++) {
      const plainly = lay(now);
      for (const word of ['on', 'reduced', 'off']) expect(lay(now, item(), word), `tick ${now}, flashing ${word}`).toEqual(plainly);
      expect(lay(now, item({ flags: FLAG.open | (FLAG.reduceMotion ?? 0) })), `tick ${now}, reduce motion`).toEqual(plainly);
    }
  });
});
