// The Skull-Banner Warchief, land 1's Warlord (src/world/bodies/big/warchief.ts): his clips on the rules' own
// times, the poses that stand on a key of another clip, the phases of his own (the bag's first tick, the walks,
// the run to the fallen standard, the raising), and what his painter lays. Every number here is read by name
// from the data, from the kit or from the part.
import { readFileSync } from 'node:fs';
import { wholePart } from '../../../../src/world/bodies/big/whole-part.mjs';
import { describe, expect, it } from 'vitest';
import type { WorldItem, WorldSink } from '../../../../src/contracts/world';
import { settingNumber } from '../../../../src/data';
import { warlordKit } from '../../../../src/sim/boss/warlord';
import { buildData } from '../../../../src/sim/contract/data';
import { ticksOf } from '../../../../src/sim/contract/ticks';
import { FLAG } from '../../../../src/world/index';
import { GLASS } from '../../../../src/world/bodies/ice';
import { drawnLengthL, edgeAndShadow } from '../../../../src/world/bodies/plan';
import { SHADOW_FRAME } from '../../../../src/world/bodies/regular';
import type { FrameBook } from '../../../../src/world/bodies/regular';
import { STRONGER_PICTURE, attackOf } from '../../../../src/world/bodies/big/big';
import type { BigMoment, BigPose } from '../../../../src/world/bodies/big/big';
import { BODIES, FURTHER, LINES, TOPS, WAITING, bigTopL } from '../../../../src/world/bodies/big/index';
import { bigPainter } from '../../../../src/world/bodies/big/painter';
import { bigTimes, codeMotionOfBig, landOf, partKeys } from '../../../../src/world/bodies/big/plan';
import { partReach, partWholeTopL } from '../../../../src/world/bodies/big/top';
import { WARCHIEF_PART, strongerKey, warchiefBody } from '../../../../src/world/bodies/big/warchief';

/** The time a test that reads a carried file may take (the lead's rule of Dec 4, 2026, 1:22 AM MT): the runner's, no number of the game. */
const FILE_MS = 120_000;
const P = WARCHIEF_PART;
const body = warchiefBody();
const clips = body.clips;
const times = clips.times;
const motion = codeMotionOfBig();
const data = buildData();
const kit = warlordKit(data, landOf(body.id));
const keys = partKeys(P).clips;
const EPS = 1e-9;
const at = (over: Partial<BigMoment> = {}): BigMoment => ({ id: 0, open: false, speed: 0, ...over });
const pose = (m: BigMoment, now: number): BigPose => body.poseAt!(m, now);
/** The frames a state shows from one tick to another, each once, in order. */
function shown(m: BigMoment, from: number, to: number): string[] {
  const out: string[] = [];
  for (let now = from; now < to; now++) {
    const f = pose(m, now).frame;
    if (out[out.length - 1] !== f) out.push(f);
  }
  return out;
}
const named = (clip: string) => Array.from({ length: keys[clip]! }, (_, k) => `${clip}-${k + 1}`);
const call = attackOf(clips, 'call')!, roar = attackOf(clips, 'roar')!, reave = attackOf(clips, 'reave')!;
const raise = ticksOf(data.number('warchief.raise_open_s')), quick = ticksOf(settingNumber('boss_flinch_s'));
const T0 = 1000;
/** Every state of a fight with its card, its length and whether he is open in it. */
const states = (): [string, string | undefined, number, boolean][] => {
  const out: [string, string | undefined, number, boolean][] = [
    ['entry', undefined, clips.entry.ticks, false], ['start', undefined, 4, false], ['rest', undefined, clips.rest.ticks, false],
    ['opening', undefined, times.opening, true], ['toPlace', undefined, 40, false], ['back', undefined, 40, false],
    ['toBanner', undefined, 40, false], ['raise', undefined, raise, true],
  ];
  for (const a of clips.attacks) for (const state of ['tell', 'strike', 'recovery'] as const) out.push([state, a.names[2], Math.max(a[state].ticks, 1), false]);
  return out;
};

describe('the Skull-Banner Warchief\'s clips are timed by the rules\' kit of a Warlord', () => {
  it('reads the body, the radius, the shadow and the times of the data', () => {
    expect(body.id).toBe('enemy_la1_skull_banner_warchief');
    expect(body.part).toBe(P);
    expect(body.radiusL).toBe(kit.bodyR);
    expect(body.shadowShare).toBe(Math.max(1, drawnLengthL('Boss') / edgeAndShadow().shadowWL));
    expect(times).toEqual(bigTimes(landOf(body.id)));
    expect(clips.entry.ticks).toBe(keys.entry! * ticksOf(settingNumber('boss_entry_key_s')));
    expect(clips.entry.ticks).toBe(ticksOf(kit.entryS));
    expect(clips.rest.ticks).toBe(ticksOf(kit.restS));
    expect(clips.flinch.ticks).toBe(ticksOf(settingNumber('boss_flinch_s')));
    expect(clips.deathKeys).toBe(keys.death);
  });

  it('gives each of the three attacks, and the Muster Line of the stronger form, its card\'s own times, by the bag\'s word, the card\'s name and its code', () => {
    const cards = [['call', 'W1', kit.call], ['roar', 'W2', kit.roar], ['reave', 'W3', kit.reave], ['muster', 'W4', kit.muster]] as const;
    expect(clips.attacks).toHaveLength(cards.length);
    for (const [word, code, card] of cards) {
      for (const name of [word, code, card.name]) expect(attackOf(clips, name)!.prefix, name).toBe(word);
      const a = attackOf(clips, word)!;
      expect(a.tell.ticks, word).toBe(ticksOf(card.tellS));
      expect(a.recovery.ticks, word).toBe(ticksOf(card.recoveryS));
    }
    // Call to Arms has no strike of its own in the rules: a tick, as the least a strike is
    expect(call.strike.ticks).toBe(1);
    // the Muster Line's strike lasts as long as its row marches, no time of the card: a tick, and its one key holds
    expect(attackOf(clips, 'muster')!.strike.ticks).toBe(1);
    expect(roar.strike.ticks).toBe(Math.max(1, ticksOf(kit.roar.strikeS)));
    expect(reave.strike.ticks).toBe(Math.max(1, ticksOf(kit.reave.strikeS)));
  });
});

describe('the three attacks', () => {
  it('calls: the stamp, the scimitar raised, the horn blast; then points at a mark, lowers the blade, points at the rider and steps back', () => {
    expect(shown(at({ state: 'tell', stateSince: T0, until: T0 + call.tell.ticks, card: 'W1' }), T0, T0 + call.tell.ticks)).toEqual(named('call-tell'));
    expect(shown(at({ state: 'recovery', stateSince: T0, until: T0 + call.recovery.ticks, card: 'W1' }), T0, T0 + call.recovery.ticks)).toEqual(['call-strike-1', ...named('call-rec')]);
    expect(pose(at({ state: 'strike', stateSince: T0, until: T0 + 1, card: 'W1' }), T0).frame).toBe('call-strike-1');
  });

  it('roars and reaves through the keys of each clip in their order', () => {
    for (const [word, code, a] of [['roar', 'W2', roar], ['reave', 'W3', reave]] as const) {
      expect(shown(at({ state: 'tell', stateSince: T0, until: T0 + a.tell.ticks, card: code }), T0, T0 + a.tell.ticks), word).toEqual(named(`${word}-tell`));
      expect(shown(at({ state: 'strike', stateSince: T0, until: T0 + a.strike.ticks, card: code }), T0, T0 + a.strike.ticks), word).toEqual(named(`${word}-strike`));
      expect(shown(at({ state: 'recovery', stateSince: T0, until: T0 + a.recovery.ticks, card: code }), T0, T0 + a.recovery.ticks), word).toEqual(named(`${word}-rec`));
    }
  });
});

describe('the phases of his own', () => {
  it('holds the standard in his hand on the bag\'s first tick: the entry\'s last key', () => {
    expect(pose(at({ state: 'start' }), T0).frame).toBe(`entry-${keys.entry}`);
    expect(pose(at({ state: 'start', stateSince: T0 }), T0 + 3).frame).toBe(`entry-${keys.entry}`);
  });

  it('walks where he moves in his rest, to the standard\'s place and back toward the banner, and rests where he stands', () => {
    expect(shown(at({ state: 'rest', stateSince: T0, until: T0 + times.rest }), T0, T0 + times.rest)).toEqual(named('rest'));
    for (const state of ['rest', 'toPlace', 'back']) {
      expect([...new Set(shown(at({ state, stateSince: T0, until: T0, speed: 1 }), T0, T0 + Math.ceil(clips.move.ticks)))].sort(), state).toEqual(named('move'));
    }
    for (const state of ['toPlace', 'back']) expect(pose(at({ state, stateSince: T0, until: T0 }), T0 + 5).clip, state).toBe('rest');
  });

  it('lunges for the fallen pole while he runs to it, then heaves it up and plants it with a stamp as the raising ends', () => {
    expect(shown(at({ state: 'toBanner', stateSince: T0, until: T0, speed: 1 }), T0, T0 + 60)).toEqual(['lunge-1']);
    const c = clips.own!.raise!;
    expect(c.clip.ticks).toBe(raise);
    expect(c.clip.starts).toEqual([0, raise - quick]);
    const m = at({ state: 'raise', stateSince: T0, until: T0 + raise, open: true });
    expect(shown(m, T0, T0 + raise)).toEqual(['heave-1', 'heave-2']);
    expect(pose(m, T0 + raise - quick - 1).frame).toBe('heave-1');
    expect(pose(m, T0 + raise - quick).frame).toBe('heave-2');
    expect(raise - quick).toBeGreaterThan(quick);
  });

  it('opens on the one key of the opening, breathing', () => {
    const m = at({ state: 'opening', stateSince: T0, until: T0 + times.opening, open: true });
    expect(shown(m, T0, T0 + times.opening)).toEqual(['open-1']);
  });

  it('enters by the fight\'s word alone, and holds through the hitstop the pose of the tick he died, then falls key by key', () => {
    expect(shown(at({ state: 'entry', stateSince: T0, until: T0 + clips.entry.ticks }), T0, T0 + clips.entry.ticks)).toEqual(named('entry'));
    expect(pose(at({ state: 'rest', stateSince: T0, until: T0 + times.rest, since: T0 }), T0).clip).toBe('rest');
    const run = at({ state: 'toBanner', stateSince: T0, until: T0, speed: 1 });
    const died = T0 + 7;
    const alive = pose(run, died), held = pose({ ...run, deadAt: died }, died + times.deathHitstop - 1);
    expect(alive.frame).toBe('lunge-1');
    expect(held).toEqual({ ...alive, clip: 'hitstop', t: times.deathHitstop - 1 });
    const dead = at({ deadAt: T0 });
    expect(shown(dead, T0 + times.deathHitstop, T0 + times.deathHitstop + clips.deathKeys * times.deathKey)).toEqual(named('death'));
    expect(pose(dead, T0 + times.deathHitstop + times.deathFall).alpha).toBe(0);
  });
});

describe('the Skull-Banner Warchief\'s painter', () => {
  const part = wholePart(P) as { frames: { name: string }[] };

  it('asks only for frames the part holds, through every state of a fight in both forms, walking and dying, and shows every painted key', () => {
    const held = new Set(part.frames.map((f) => `${P}/${f.name}`));
    held.add(SHADOW_FRAME);
    const asked = new Set<string>();
    const book: FrameBook = (name) => { asked.add(name); return held.has(name) ? { wL: 1, hL: 2, ax: 0.5, ay: 0.9 } : null; };
    const paint = bigPainter(body, book);
    const item = (over: Record<string, unknown>): WorldItem => ({ kind: 'enemy', id: 0, x: 3, y: 4, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look: body.id, form: 'boss', t: 0, value: 1, flags: FLAG.flash, speed: 0, ...over } as WorldItem);
    const lay = (it: WorldItem, now: number): number => {
      let n = 0;
      paint(it, { now, add: () => { throw new Error('a painted body lays no stand-in shape'); }, picture: () => { n += 1; }, shapeOf: () => { n += 1; } } as WorldSink);
      return n;
    };
    for (const picture of [undefined, STRONGER_PICTURE]) for (const [state, card, ticks, open] of states()) for (let now = T0; now < T0 + ticks; now++) {
      const flags = FLAG.flash | (open ? FLAG.open : 0);
      // the shadow, the key, its edge and the hit's shape
      expect(lay(item({ state, stateSince: T0, until: T0 + ticks, card, flags, picture }), now), `${state} ${card} at ${now}`).toBe(4);
      expect(lay(item({ state, stateSince: T0, until: T0 + ticks, card, flags, picture, hitAt: T0 }), now), `${state} ${card} hit at ${now}`).toBe(4);
    }
    for (let now = T0; now < T0 + Math.ceil(clips.move.ticks); now++) expect(lay(item({ state: 'rest', stateSince: T0, until: T0 + 500, speed: 1 }), now)).toBe(4);
    for (let now = T0; now < T0 + clips.flinch.ticks; now++) expect(lay(item({ state: 'rest', stateSince: T0, until: T0 + 500, hitAt: T0 }), now)).toBe(4);
    for (let now = 0; now < times.deathHitstop + clips.deathKeys * times.deathKey; now++) expect(lay(item({ deadAt: 0 }), now)).toBe(4);
    // TURNED on Dec 13, 2026 (row O3647, ./giants-in-ice.test.ts): beside his own frames the painter asks its book at
    // every draw whether it holds the pieces of the painted ice (src/world/bodies/ice.ts, glassStands; so the
    // bodies' painter of a regular asks it, src/world/bodies/regular.ts): they are the ice's part's, no key of his
    const ofIce = (name: string): boolean => name.startsWith(`${GLASS.part}/`);
    for (const name of asked) expect(held.has(name) || ofIce(name), name).toBe(true);
    const painted = part.frames.map((f) => f.name).filter((n) => !n.startsWith('edge-'));
    for (const k of painted) expect(asked.has(`${P}/${k}`), k).toBe(true);
  }, FILE_MS);

  it('never stands frozen longer than boss_max_still_s while he lives, and stays within the plan\'s squash and tilt, hit or not', () => {
    for (const [state, card, ticks, open] of states()) {
      let still = 0, before = '';
      for (let now = T0; now < T0 + ticks; now++) {
        const m = at({ state, stateSince: T0, until: T0 + ticks, card, open, speed: state === 'toBanner' ? 1 : 0 });
        const p = pose(m, now), word = `${p.frame} ${p.squash} ${p.tilt}`;
        still = word === before ? still + 1 : 0;
        before = word;
        expect(still, `${state} ${card}: ${p.frame} at ${now}`).toBeLessThanOrEqual(times.hold);
        for (const hitAt of [T0, now]) {
          const q = pose({ ...m, hitAt }, now);
          expect(Math.abs(q.squash), `${state} ${card} at ${now}`).toBeLessThanOrEqual(motion.squashShare + EPS);
          expect(Math.abs(q.tilt), `${state} ${card} at ${now}`).toBeLessThanOrEqual(motion.tiltRad + EPS);
        }
        expect(Math.abs(p.squash)).toBeLessThanOrEqual(motion.squashShare + EPS);
        expect(Math.abs(p.tilt)).toBeLessThanOrEqual(motion.tiltRad + EPS);
      }
    }
  });

  it('is the same body asked again', () => {
    expect(warchiefBody().clips).toEqual(clips);
  });
});

describe('his line, and his top', () => {
  // The pack la1 of the T49 trial (06dea629, Dec 5, 2026) holds his part: he is the game's, and he waits no more.
  // The keys his stronger form alone shows were painted after that pack: a further picture (FURTHER), laid only
  // where the book holds it, which the pack does not owe.
  it('is the game\'s: the pack on disk holds every frame of his part but his stronger form\'s, his line is one of BODIES and of TOPS, and he does not wait', () => {
    const k = partKeys(P);
    const line = LINES.filter((l) => l.look === k.look && l.form === k.form);
    expect(line).toHaveLength(1);
    expect((JSON.parse(readFileSync('src/world/sheets/packs.json', 'utf8')) as { packs: string[] }).packs).toContain(line[0]!.pack);
    const held = new Set(Object.keys((JSON.parse(readFileSync(`public/assets/${line[0]!.pack}/pack.json`, 'utf8')) as { frames: Record<string, unknown> }).frames));
    const part = (wholePart(P) as { frames: { name: string }[] }).frames.map((f) => `${P}/${f.name}`);
    const later = FURTHER.find((f) => f.look === k.look && f.form === k.form);
    expect(later).toBeDefined();
    const owed = part.filter((f) => !later!.is(f.slice(P.length + 1)));
    expect(owed.length).toBeGreaterThan(0);
    expect(owed.length).toBeLessThan(part.length);
    expect(owed.filter((f) => !held.has(f))).toEqual([]);
    expect(WAITING.some((w) => w.look === k.look && w.form === k.form)).toBe(false);
    expect(BODIES.filter((l) => l.look === k.look && l.form === k.form)).toHaveLength(1);
    expect(TOPS.filter((t) => t.look === k.look && t.form === k.form)).toHaveLength(1);
    // one top for both forms, the plain form's (./index.ts, TOP_LINES)
    expect(bigTopL(k.look, k.form)).toBe(partWholeTopL(P, (key) => !strongerKey(key)));
  }, FILE_MS);

  it('stands under one top whatever key a pose of the plain form shows: every key of the plain form with both of the plan\'s limits whole', () => {
    const reach = partReach(P), top = partWholeTopL(P, (key) => !strongerKey(key));
    const plainKeys = Object.keys(reach.keys).filter((key) => !strongerKey(key));
    // the keys the stronger form alone shows are in the part and not under this top: the three-tier standard lifted in his arrival stands higher
    expect(plainKeys.length).toBeLessThan(Object.keys(reach.keys).length);
    expect(partWholeTopL(P)).toBeGreaterThan(top);
    expect(top).toBeGreaterThan(Math.max(...plainKeys.map((key) => reach.keys[key]![0]![0]!)));
    let high = 0;
    const seen = new Set<string>();
    const walk = (m: BigMoment, from: number, to: number): void => {
      for (let now = from; now < to; now++) for (const hitAt of [undefined, from, now]) {
        const p = pose({ ...m, hitAt }, now);
        seen.add(p.frame);
        for (const [up, out] of reach.keys[p.frame]!) high = Math.max(high, up! * (1 + p.squash) * Math.cos(p.tilt) + out! * Math.abs(Math.sin(p.tilt)));
      }
    };
    for (const [state, card, ticks, open] of states()) walk(at({ state, stateSince: T0, until: T0 + ticks, card, open, speed: state === 'toBanner' ? 1 : 0 }), T0, T0 + ticks);
    walk(at({ state: 'rest', stateSince: T0, until: T0 + 500, speed: 1 }), T0, T0 + Math.ceil(clips.move.ticks));
    walk(at({ state: 'rest', stateSince: T0, until: T0 + 500, hitAt: T0 }), T0, T0 + clips.flinch.ticks);
    walk(at({ deadAt: T0 }), T0, T0 + times.deathHitstop + times.deathFall);
    expect([...seen].sort()).toEqual(plainKeys.sort());
    expect(high).toBeGreaterThan(Math.max(...plainKeys.map((key) => reach.keys[key]![0]![0]!)) * (1 - motion.squashShare));
    expect(high).toBeLessThanOrEqual(top + EPS);
  }, FILE_MS);
});
