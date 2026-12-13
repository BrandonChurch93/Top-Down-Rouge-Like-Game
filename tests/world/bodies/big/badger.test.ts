// The Powder-Badger, land 1's Bombardier (src/world/bodies/big/badger.ts): his clips on the rules' own times,
// the poses that stand on a key of another clip, the throws of a Keg Lob, the opening that begins with a cough,
// the singed paw of Hold Still, and what his painter lays. Every number here is read by name from the data, from
// the kit or from the part.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import type { WorldItem, WorldSink } from '../../../../src/contracts/world';
import { bossCards, settingNumber } from '../../../../src/data';
import { bombardierKit } from '../../../../src/sim/boss/bombardier';
import { buildData } from '../../../../src/sim/contract/data';
import { ticksOf } from '../../../../src/sim/contract/ticks';
import { FLAG } from '../../../../src/world/index';
import { GLASS } from '../../../../src/world/bodies/ice';
import { drawnLengthL, edgeAndShadow } from '../../../../src/world/bodies/plan';
import { SHADOW_FRAME } from '../../../../src/world/bodies/regular';
import type { FrameBook } from '../../../../src/world/bodies/regular';
import { STRONGER_PICTURE, attackOf } from '../../../../src/world/bodies/big/big';
import type { BigMoment, BigPose } from '../../../../src/world/bodies/big/big';
import { BADGER_PART, badgerBody, strongerBadgerKey } from '../../../../src/world/bodies/big/badger';
import { wholePart } from '../../../../src/world/bodies/big/whole-part.mjs';
import { BODIES, FURTHER, LINES, TOPS, WAITING, bigTopL } from '../../../../src/world/bodies/big/index';
import { bigPainter } from '../../../../src/world/bodies/big/painter';
import { bigTimes, codeMotionOfBig, landOf, partKeys } from '../../../../src/world/bodies/big/plan';
import { partReach, partWholeTopL } from '../../../../src/world/bodies/big/top';

/** The time a test that reads a carried file may take (the lead's rule of Dec 4, 2026, 1:22 AM MT): the runner's, no number of the game. */
const FILE_MS = 120_000;
const P = BADGER_PART;
const body = badgerBody();
const clips = body.clips;
const times = clips.times;
const motion = codeMotionOfBig();
const kit = bombardierKit(buildData(), landOf(body.id));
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
/**
 * The count a cell of his card's table begins with (game-plan/boss-cards/LA1-borderland-keep.md, the table under
 * his heading: a count, then a colon or `per throw`), read from the data made from the plan (src/data/boss-cards.json)
 * by the kit card's code and the column's name, and typed nowhere (the lead's gp247 (3) (b), row O3732). Not a
 * number where the card holds no such row, no such column or no count at the cell's head.
 */
function cardCount(code: string, column: string): number {
  const card = (bossCards[`LA${landOf(body.id)}`] ?? []).find((c) => c.role === 'Bombardier');
  const row = card?.tables.flatMap((t) => t.rows).find((r) => r['Kit card']?.raw === code);
  return Number(/^\d+/.exec(row?.[column]?.raw ?? '')?.[0]);
}
const gap = ticksOf(kit.lob.gapS), kegs = kit.lob.count;
const lob = attackOf(clips, 'lob')!, roll = attackOf(clips, 'roll')!, ring = attackOf(clips, 'ring')!;
const T0 = 1000;

describe('the Powder-Badger\'s clips are timed by the rules\' kit of a Bombardier', () => {
  it('reads the body, the radius, the shadow and the times of the data', () => {
    expect(body.id).toBe('enemy_la1_powder_badger');
    expect(body.part).toBe(P);
    expect(body.radiusL).toBe(kit.bodyR);
    expect(body.shadowShare).toBe(Math.max(1, drawnLengthL('Boss') / edgeAndShadow().shadowWL));
    expect(times).toEqual(bigTimes(landOf(body.id)));
    // the entry's four keys, each for boss_entry_key_s, fill the entry the kit gives a Bombardier
    expect(clips.entry.ticks).toBe(keys.entry! * ticksOf(settingNumber('boss_entry_key_s')));
    expect(clips.entry.ticks).toBe(ticksOf(kit.entryS));
    expect(clips.rest.ticks).toBe(ticksOf(kit.restS));
    expect(clips.flinch.ticks).toBe(ticksOf(settingNumber('boss_flinch_s')));
    expect(clips.deathKeys).toBe(keys.death);
  });

  it('gives each of the three attacks, and the Great Barrel of the stronger form, its card\'s own times, by the bag\'s word, the card\'s name and its code', () => {
    const cards = [['lob', 'Bo1', kit.lob], ['roll', 'Bo2', kit.roll], ['ring', 'Bo3', kit.ring], ['barrel', 'Bo4', kit.barrel]] as const;
    expect(clips.attacks).toHaveLength(cards.length);
    for (const [word, code, card] of cards) {
      for (const name of [word, code, card.name]) expect(attackOf(clips, name)!.prefix, name).toBe(word);
      const a = attackOf(clips, word)!;
      expect(a.tell.ticks, word).toBe(ticksOf(card.tellS));
      expect(a.recovery.ticks, word).toBe(ticksOf(card.recoveryS));
    }
    // the Keg Lob's strike runs from the first ring's burst to the last's; the Fuse Roll's is its longest lane at his Run
    expect(lob.strike.ticks).toBe(ticksOf((kegs - 1) * kit.lob.gapS) + Math.max(1, ticksOf(kit.lob.strikeS)));
    expect(roll.strike.ticks).toBe(Math.max(1, ticksOf(kit.roll.longL / kit.runLs)));
    expect(ring.strike.ticks).toBe(Math.max(1, ticksOf(kit.ring.strikeS)));
    expect(attackOf(clips, 'barrel')!.strike.ticks).toBe(Math.max(1, ticksOf(kit.barrel.strikeS)));
    expect(kegs).toBeGreaterThan(1);
    expect(gap).toBeGreaterThan(0);
  });
});

describe('the Keg Lob', () => {
  const wind = ticksOf(kit.lob.windupS), tell = lob.tell.ticks;

  it('winds up through the three poses of a throw, as many as his card gives a throw\'s tell, in their order, before the first keg flies', () => {
    expect(keys['lob-tell']).toBe(cardCount('Bo1', 'Tell poses'));
    expect(clips.own!.windup!.clip.ticks).toBe(wind);
    expect(shown(at({ state: 'windup', stateSince: T0, until: T0 + wind, card: 'Bo1' }), T0, T0 + wind)).toEqual(named('lob-tell'));
  });

  it('throws a keg on the tell\'s first tick and one a gap after another: the follow-through, then the next keg pulled, lit and cocked', () => {
    const m = at({ state: 'tell', stateSince: T0, until: T0 + tell, card: 'Bo1' });
    const next = ['lob-strike-1', ...named('lob-tell')];
    const want: string[] = [];
    for (let k = 0; k + 1 < kegs; k++) want.push(...next);
    want.push('lob-strike-1');
    expect(shown(m, T0, T0 + tell)).toEqual(want);
    // the follow-through begins on the tick of each throw, as the rules count it (bombardier.ts, lobOn)
    for (let k = 0; k < kegs; k++) {
      expect(pose(m, T0 + k * gap).frame, `keg ${k}`).toBe('lob-strike-1');
      if (k > 0) expect(pose(m, T0 + k * gap - 1).frame, `before keg ${k}`).toBe(`lob-tell-${keys['lob-tell']}`);
    }
    // the last throw is inside the tell, and its follow-through holds to the tell's end and through the strike
    expect((kegs - 1) * gap).toBeLessThan(tell);
    expect(pose(m, T0 + tell - 1).frame).toBe('lob-strike-1');
    expect(shown(at({ state: 'strike', stateSince: T0, until: T0 + lob.strike.ticks, card: 'Bo1' }), T0, T0 + lob.strike.ticks)).toEqual(['lob-strike-1']);
  });

  it('reads the tell\'s run from its end where the item says no first tick, and a longer first tell throws on the same ticks', () => {
    const plain = at({ state: 'tell', stateSince: T0, until: T0 + tell, card: 'Bo1' });
    const noSince = at({ state: 'tell', until: T0 + tell, card: 'Bo1' });
    for (let now = T0; now < T0 + tell; now++) expect(pose(noSince, now).frame, `${now}`).toBe(pose(plain, now).frame);
    const long = at({ state: 'tell', stateSince: T0, until: T0 + tell + times.extraTell, card: 'Bo1' });
    for (let now = T0; now < T0 + tell; now++) expect(pose(long, now).frame, `${now}`).toBe(pose(plain, now).frame);
    expect(pose(long, T0 + tell + times.extraTell - 1).frame).toBe('lob-strike-1');
  });

  it('pats the empty slot, looks at the ring and grins in its recovery: the grin is the entry\'s last key', () => {
    expect(shown(at({ state: 'recovery', stateSince: T0, until: T0 + lob.recovery.ticks, card: 'Bo1' }), T0, T0 + lob.recovery.ticks)).toEqual(['lob-rec-1', 'lob-rec-2', `entry-${keys.entry}`]);
  });
});

describe('the Fuse Roll and the Powder Ring', () => {
  it('rolls: the three keys of its tell, the shove held while the keg rolls, then he straightens, shades his eyes and claps', () => {
    // the three of the name: as many as his card gives the tell of a Fuse Roll
    expect(keys['roll-tell']).toBe(cardCount('Bo2', 'Tell poses'));
    expect(shown(at({ state: 'tell', stateSince: T0, until: T0 + roll.tell.ticks, card: 'Bo2' }), T0, T0 + roll.tell.ticks)).toEqual(named('roll-tell'));
    for (const lane of [roll.strike.ticks, Math.ceil(roll.strike.ticks / 2), 1]) {
      expect(shown(at({ state: 'strike', stateSince: T0, until: T0 + lane, card: 'Bo2' }), T0, T0 + lane)).toEqual(['roll-strike-1']);
    }
    expect(shown(at({ state: 'recovery', stateSince: T0, until: T0 + roll.recovery.ticks, card: 'Bo2' }), T0, T0 + roll.recovery.ticks)).toEqual(['rest-1', 'watch-1', 'clap-1']);
  });

  it('drops its kegs: a keg set down and a keg hoisted in turn, then the crouch held to the burst and through it', () => {
    const seen = shown(at({ state: 'tell', stateSince: T0, until: T0 + ring.tell.ticks, card: 'Bo3' }), T0, T0 + ring.tell.ticks);
    expect(seen[seen.length - 1]).toBe('ring-tell-3');
    expect(seen.slice(0, -1).length).toBeGreaterThan(0);
    seen.slice(0, -1).forEach((f, k) => expect(f, `pose ${k}`).toBe(k % 2 === 0 ? 'ring-tell-2' : 'ring-tell-1'));
    expect(seen.length).toBe(ring.tell.starts.length);
    expect(new Set(seen)).toEqual(new Set(named('ring-tell')));
    expect(shown(at({ state: 'strike', stateSince: T0, until: T0 + ring.strike.ticks, card: 'Bo3' }), T0, T0 + ring.strike.ticks)).toEqual(['ring-tell-3']);
    // its recovery has no time of its own (the kit's card): a tick of it, if one is shown, is the opening's first pose
    expect(ring.recovery.ticks).toBe(0);
    const p = pose(at({ state: 'recovery', stateSince: T0, until: T0, card: 'Bo3' }), T0);
    expect(p.frame).toBe('cough-1');
    expect(Number.isFinite(p.squash) && Number.isFinite(p.tilt)).toBe(true);
  });

  it('opens with a cough, shakes the soot off, then sits: each of the first two for one key of the entry', () => {
    const m = at({ state: 'opening', stateSince: T0, until: T0 + times.opening, open: true });
    expect(shown(m, T0, T0 + times.opening)).toEqual(['cough-1', 'soot-1', 'open-1']);
    expect(pose(m, T0 + times.entryKey - 1).frame).toBe('cough-1');
    expect(pose(m, T0 + times.entryKey).frame).toBe('soot-1');
    expect(pose(m, T0 + 2 * times.entryKey).frame).toBe('open-1');
    expect(2 * times.entryKey).toBeLessThan(times.opening / 2);
    // by its end where the item says no first tick; the sit alone where it says neither
    expect(shown(at({ state: 'opening', until: T0 + times.opening, open: true }), T0, T0 + times.opening)).toEqual(['cough-1', 'soot-1', 'open-1']);
    expect(pose(at({ state: 'opening', open: true }), 7).frame).toBe('open-1');
    expect(pose(at({ open: true, state: undefined }), 7).frame).toBe('open-1');
  });
});

describe('the stands: Hold Still and a blast of his own', () => {
  const open = ticksOf(settingNumber('badger.singed_paw_open_s')), quick = ticksOf(settingNumber('boss_flinch_s'));
  const stun = ticksOf(settingNumber('bombardier.self_blast_stun_s'));

  it('yelps, shakes the singed paw for most of the time he stands open, and relights the match as it ends', () => {
    const c = clips.own!.beat!;
    expect(c.clip.ticks).toBe(open);
    expect(c.clip.starts).toEqual([0, quick, open - quick]);
    const m = at({ state: 'beat', stateSince: T0, until: T0 + open, open: true });
    expect(shown(m, T0, T0 + open)).toEqual(['hold-2', 'hold-3', 'entry-3']);
    expect(pose(m, T0 + quick).frame).toBe('hold-3');
    expect(pose(m, T0 + open - quick - 1).frame).toBe('hold-3');
    expect(pose(m, T0 + open - quick).frame).toBe('entry-3');
    expect(open - 2 * quick).toBeGreaterThan(2 * quick);
  });

  it('holds the keg up, sniffing, in a stand that is not open', () => {
    for (const m of [at({ state: 'beat', stateSince: T0, until: T0 }), at({ state: 'beat', stateSince: T0, until: T0 + 40 }), at({ state: 'beat' })]) {
      expect(shown(m, T0, T0 + 40)).toEqual(['hold-1']);
    }
  });

  it('hunts for a rider he has lost under a word of its own: every key of the hunt in its order, each as long as the others, the last one held as the keg drops', () => {
    const c = clips.own!.lost!;
    // the rules' own length of it: lost a gap after a throw, the keg dropped when that throw's ring has burst
    const hunt = ticksOf(kit.lob.tellS) + Math.max(1, ticksOf(kit.lob.strikeS)) - gap;
    expect(hunt).toBeGreaterThanOrEqual(keys.hunt!);
    expect(c.prefix).toBe('hunt');
    expect(c.clip.ticks).toBe(hunt);
    // no count of the hunt's keys is typed (O3752): the card orders the poses of Hold Still in a line of its own (LA1-borderland-keep.md
    // l.97) that the data does not carry; the keys are the part's, read by `named`
    const m = at({ state: 'lost', card: 'Bo1', stateSince: T0, until: T0 + hunt });
    expect(shown(m, T0, T0 + hunt)).toEqual(named('hunt'));
    // evenly, and no key shorter than the others by more than a tick
    const stood = named('hunt').map((f) => Array.from({ length: hunt }, (_, k) => pose(m, T0 + k).frame).filter((x) => x === f).length);
    expect(Math.max(...stood) - Math.min(...stood)).toBeLessThanOrEqual(1);
    expect(pose(m, T0 + hunt - 1).frame).toBe(named('hunt').at(-1));
    // a longer hunt (the first loop's longer tell) holds the first key for the more and ends the same
    const long = at({ state: 'lost', card: 'Bo1', stateSince: T0, until: T0 + hunt + times.extraTell });
    expect(shown(long, T0, T0 + hunt + times.extraTell)).toEqual(named('hunt'));
    expect(pose(long, T0 + times.extraTell).frame).toBe('hunt-1');
    expect(pose(long, T0 + hunt + times.extraTell - 1).frame).toBe(named('hunt').at(-1));
    // by the tick it ends alone: the tick it began moves nothing
    for (let k = 0; k < hunt; k++) expect(pose({ ...m, stateSince: T0 - 7 }, T0 + k).frame).toBe(pose(m, T0 + k).frame);
  });

  // The card numbers the key poses of the self-blast in a line of its own (LA1-borderland-keep.md l.98), in no table:
  // the data made from the plan does not carry that count, so none is asked or typed here (the lead's gp247 (3) (b);
  // the count onto the road of the data is asked of the keeper under row O3732, open).
  it('shows every key the part names of the self-blast, in their order, under the stand\'s own word, through a clip as long as the stun', () => {
    const c = clips.own!.blasted!;
    expect(c.clip.ticks).toBe(stun);
    expect(kit.stunS).toBe(settingNumber('bombardier.self_blast_stun_s'));
    expect(shown(at({ state: 'blasted', stateSince: T0, until: T0 + stun, open: true }), T0, T0 + stun)).toEqual(named('blast'));
  });
});

describe('the rest, the walk, the entry and the death', () => {
  it('walks where the bag says rest and he moves, rests where he stands, and takes the bag\'s first tick for a rest', () => {
    expect(shown(at({ state: 'rest', stateSince: T0, until: T0 + times.rest }), T0, T0 + times.rest)).toEqual(named('rest'));
    expect([...new Set(shown(at({ state: 'rest', stateSince: T0, until: T0 + times.rest, speed: 1 }), T0, T0 + Math.ceil(clips.move.ticks)))].sort()).toEqual(named('move'));
    expect(pose(at({ state: 'start' }), T0).clip).toBe('rest');
    expect(pose(at({ state: 'start', speed: 1 }), T0).clip).toBe('move');
  });

  it('enters by the fight\'s word alone: backside first, turned round, blowing on the match, the grin', () => {
    expect(shown(at({ state: 'entry', stateSince: T0, until: T0 + clips.entry.ticks }), T0, T0 + clips.entry.ticks)).toEqual(named('entry'));
    // the tick he came on screen plays no second entry
    expect(pose(at({ state: 'rest', stateSince: T0, until: T0 + times.rest, since: T0 }), T0).clip).toBe('rest');
  });

  it('holds through the hitstop the pose of the tick he died, his own poses too, then falls key by key', () => {
    const tell = at({ state: 'tell', stateSince: T0, until: T0 + lob.tell.ticks, card: 'Bo1' });
    const died = T0 + gap;
    const alive = pose(tell, died), held = pose({ ...tell, deadAt: died }, died + times.deathHitstop - 1);
    expect(alive.frame).toBe('lob-strike-1');
    expect(held).toEqual({ ...alive, clip: 'hitstop', t: times.deathHitstop - 1 });
    const dead = at({ deadAt: T0 });
    expect(shown(dead, T0 + times.deathHitstop, T0 + times.deathHitstop + clips.deathKeys * times.deathKey)).toEqual(named('death'));
    expect(pose(dead, T0 + times.deathHitstop + times.deathFall).alpha).toBe(0);
  });
});

describe('the Powder-Badger\'s painter', () => {
  const part = wholePart(P) as { frames: { name: string }[] };   // with the stronger form's frames (further.json)
  /** Every state of a fight with its card and its length: the bag's words, the fight's entry, the stand's own word. */
  const states = (): [string, string | undefined, number, boolean][] => {
    const out: [string, string | undefined, number, boolean][] = [
      ['entry', undefined, clips.entry.ticks, false], ['start', undefined, 4, false], ['rest', undefined, clips.rest.ticks, false],
      ['opening', undefined, times.opening, true], ['windup', 'Bo1', clips.own!.windup!.clip.ticks, false],
      ['beat', undefined, clips.own!.beat!.clip.ticks, true], ['beat', undefined, 40, false], ['blasted', undefined, clips.own!.blasted!.clip.ticks, true],
      ['lost', 'Bo1', clips.own!.lost!.clip.ticks, false],
    ];
    for (const a of clips.attacks.filter((x) => x.prefix !== 'barrel')) for (const state of ['tell', 'strike', 'recovery'] as const) out.push([state, a.names[2], Math.max(a[state].ticks, 1), false]);
    return out;
  };
  /** The Great Barrel's states, which the stronger form's loop alone plays (src/sim/boss/bombardier.ts, orderOf). */
  const barrel = attackOf(clips, 'barrel')!;
  const great = (): [string, string | undefined, number, boolean][] => (['tell', 'strike', 'recovery'] as const).map((state) => [state, barrel.names[2], Math.max(barrel[state].ticks, 1), false]);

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
    for (const picture of [undefined, STRONGER_PICTURE]) for (const [state, card, ticks, open] of [...states(), ...great()]) for (const speed of state === 'tell' && card === barrel.names[2] ? [0, 1] : [0]) for (let now = T0; now < T0 + ticks; now++) {
      const flags = FLAG.flash | (open ? FLAG.open : 0);
      // the shadow, the key, its edge and the hit's shape
      expect(lay(item({ state, stateSince: T0, until: T0 + ticks, card, flags, picture, speed }), now), `${state} ${card} at ${now}`).toBe(4);
      expect(lay(item({ state, stateSince: T0, until: T0 + ticks, card, flags, picture, speed, hitAt: T0 }), now), `${state} ${card} hit at ${now}`).toBe(4);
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
    // the Great Barrel in the stronger form's own keys, stood and run
    const asked: [string, string | undefined, number, boolean, number | undefined, number][] = states().map(([state, card, ticks, open]) => [state, card, ticks, open, undefined, 0]);
    for (const [state, card, ticks, open] of great()) for (const speed of state === 'tell' ? [0, 1] : [0]) asked.push([state, card, ticks, open, STRONGER_PICTURE, speed]);
    for (const [state, card, ticks, open, picture, speed] of asked) {
      let still = 0, before = '';
      for (let now = T0; now < T0 + ticks; now++) {
        const m = at({ state, stateSince: T0, until: T0 + ticks, card, open, picture, speed });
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
    expect(badgerBody().clips).toEqual(clips);
  });
});

describe('his line, and his top', () => {
  // The pack la1 of agent/world-sheets-t51 f1b3788f (Dec 6, 2026, for T51) holds his part.json: he is the game's,
  // and he waits no more. The keys his stronger form alone shows stand in further.json, which the packer does not
  // read: a further picture (FURTHER), laid only where the book holds it, which the pack does not owe.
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
    // the frames the packer reads are the owed ones, all of them and no other
    expect(owed).toEqual((JSON.parse(readFileSync(`assets-src/${P}/part.json`, 'utf8')) as { frames: { name: string }[] }).frames.map((f) => `${P}/${f.name}`));
    expect(WAITING.some((w) => w.look === k.look && w.form === k.form)).toBe(false);
    expect(BODIES.filter((l) => l.look === k.look && l.form === k.form)).toHaveLength(1);
    expect(TOPS.filter((t) => t.look === k.look && t.form === k.form)).toHaveLength(1);
    // one top for both forms, the plain form's (./index.ts, TOP_LINES)
    expect(bigTopL(k.look, k.form)).toBe(partWholeTopL(P, (key) => !strongerBadgerKey(key)));
  }, FILE_MS);

  it('stands under one top whatever key a pose of the plain form shows: every key of the plain form with both of the plan\'s limits whole', () => {
    const reach = partReach(P), top = partWholeTopL(P, (key) => !strongerBadgerKey(key));
    const plainKeys = Object.keys(reach.keys).filter((key) => !strongerBadgerKey(key));
    const plainTop = Math.max(...plainKeys.map((key) => reach.keys[key]![0]![0]!));
    // a pose of his shows a key outside its own clip (the grin in a recovery, the rest in another), so one top
    // bounds every key of the plain form with both limits whole. The keys the stronger form alone shows are in
    // the part and not under this top: the great barrel on his back stands higher.
    expect(plainKeys.length).toBeLessThan(Object.keys(reach.keys).length);
    expect(partWholeTopL(P)).toBeGreaterThan(top);
    expect(top).toBeLessThan(plainTop * (1 + motion.squashShare) + reach.sideL * Math.sin(motion.tiltRad) + EPS);
    expect(top).toBeGreaterThan(plainTop);
    let high = 0;
    const seen = new Set<string>();
    const walk = (m: BigMoment, from: number, to: number): void => {
      for (let now = from; now < to; now++) for (const hitAt of [undefined, from, now]) {
        const p = pose({ ...m, hitAt }, now);
        seen.add(p.frame);
        for (const [up, out] of reach.keys[p.frame]!) high = Math.max(high, up! * (1 + p.squash) * Math.cos(p.tilt) + out! * Math.abs(Math.sin(p.tilt)));
      }
    };
    const fight: [string, string | undefined, number, boolean][] = [
      ['entry', undefined, clips.entry.ticks, false], ['rest', undefined, clips.rest.ticks, false], ['opening', undefined, times.opening, true],
      ['windup', 'Bo1', clips.own!.windup!.clip.ticks, false], ['beat', undefined, clips.own!.beat!.clip.ticks, true], ['beat', undefined, 40, false],
      ['blasted', undefined, clips.own!.blasted!.clip.ticks, true], ['lost', 'Bo1', clips.own!.lost!.clip.ticks, false],
    ];
    // the Great Barrel too, as the plain form would show it (the Powder Ring's tell, the walk, the watch)
    for (const a of clips.attacks) for (const state of ['tell', 'strike', 'recovery'] as const) fight.push([state, a.names[2], Math.max(a[state].ticks, 1), false]);
    for (const [state, card, ticks, open] of fight) for (const speed of [0, 1]) walk(at({ state, stateSince: T0, until: T0 + ticks, card, open, speed }), T0, T0 + ticks);
    walk(at({ state: 'rest', stateSince: T0, until: T0 + 500, speed: 1 }), T0, T0 + Math.ceil(clips.move.ticks));
    walk(at({ deadAt: T0 }), T0, T0 + times.deathHitstop + times.deathFall);
    expect([...seen].sort()).toEqual(plainKeys.sort());
    expect(high).toBeGreaterThan(plainTop * (1 - motion.squashShare));
    expect(high).toBeLessThanOrEqual(top + EPS);
  }, FILE_MS);
});
