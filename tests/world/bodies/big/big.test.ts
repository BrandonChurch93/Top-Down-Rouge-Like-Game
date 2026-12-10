// The moment-to-pose rule of a big painted body (src/world/bodies/big/big.ts) on the Giant Boar Raider's clips:
// which key shows is read from the body's state and its card's times, by the tick of the rules. Every number
// here is read by name from the data, from the plan's lines or from the clips themselves.
import { describe, expect, it } from 'vitest';
import { settingNumber, settings } from '../../../../src/data';
import { ticksOf } from '../../../../src/sim/contract/ticks';
import { keyAt } from '../../../../src/world/bodies/clip';
import { attackOf, bigPoseAt, deathTicks, recoiled } from '../../../../src/world/bodies/big/big';
import type { BigMoment } from '../../../../src/world/bodies/big/big';
import { foxBody } from '../../../../src/world/bodies/big/fox';
import { giantBody } from '../../../../src/world/bodies/big/giant';
import { bigLineNumber, bigTimes, codeMotionOfBig, dataOrLineNumber, gaitLs, kitOfLand, landOf, partKeys } from '../../../../src/world/bodies/big/plan';

const body = giantBody();
const clips = body.clips;
const times = clips.times;
const motion = codeMotionOfBig();
const kit = kitOfLand(landOf(body.id));
const keys = partKeys(body.part as Parameters<typeof partKeys>[0]).clips;
const at = (over: Partial<BigMoment> = {}): BigMoment => ({ id: 0, open: false, ...over });
const EPS = 1e-9;

describe('the giant\'s clips are timed by the rules\' kit', () => {
  it('reads the death\'s three times of the data where the data names them (R21, DV17), of the plan\'s line until then, and the two agree', () => {
    const named = settings as Record<string, { value?: unknown } | undefined>;
    for (const [name, got] of [['boss_death_hitstop_s', times.deathHitstop], ['boss_death_key_s', times.deathKey], ['boss_death_fall_s', times.deathFall]] as const) {
      const ofData = named[name]?.value;
      expect(got).toBe(ticksOf(dataOrLineNumber(name)));
      expect(dataOrLineNumber(name)).toBe(ofData === undefined ? bigLineNumber(name) : ofData);
      // the plan's line stays the check of the data: the day they part, this says so
      expect(dataOrLineNumber(name)).toBe(bigLineNumber(name));
    }
  });
  it('reads the land, the radius and the times of the data', () => {
    expect(body.id).toBe('enemy_la1_giant_boar_raider');
    expect(body.radiusL).toBe(kit.giant.bodyR);
    expect(times).toEqual(bigTimes(landOf(body.id)));
    expect(times.entryKey).toBe(ticksOf(settingNumber('boss_entry_key_s')));
    expect(times.rest).toBe(ticksOf(kit.restS));
    expect(clips.entry.ticks).toBe(keys.entry! * times.entryKey);
    expect(clips.rest.ticks).toBe(times.rest);
    expect(clips.flinch.ticks).toBe(times.flinch);
  });

  it('answers to the code the rules write on the fight\'s body (Enemy.act.card), which the scene\'s item says: the Warcry is not drawn with the Hook\'s keys', () => {
    expect(kit.giant.hook.code).not.toBe(kit.giant.warcry.code);
    expect(attackOf(clips, kit.giant.hook.code)).toBe(attackOf(clips, 'hook'));
    expect(attackOf(clips, kit.giant.warcry.code)).toBe(attackOf(clips, 'warcry'));
    expect(attackOf(clips, kit.giant.warcry.code)).not.toBe(attackOf(clips, 'hook'));
  });

  it('gives each attack the card\'s own tell, strike and recovery', () => {
    const hook = attackOf(clips, 'hook')!, cry = attackOf(clips, 'warcry')!;
    expect(hook.names).toContain(kit.giant.hook.name);
    expect(cry.names).toContain(kit.giant.warcry.name);
    expect(hook).not.toBe(cry);
    expect(hook.tell.ticks).toBe(ticksOf(kit.giant.hook.tellS));
    expect(hook.recovery.ticks).toBe(ticksOf(kit.giant.hook.recoveryS));
    expect(cry.tell.ticks).toBe(ticksOf(kit.giant.warcry.tellS));
    expect(cry.strike.ticks).toBe(ticksOf(kit.giant.warcry.strikeS ?? 0));
    expect(cry.recovery.ticks).toBe(ticksOf(kit.giant.warcry.recoveryS));
    // an attack the body does not have is its first, never nothing
    expect(attackOf(clips, 'no such attack')).toBe(hook);
    expect(attackOf(clips, undefined)).toBe(hook);
  });

  it('has a tell key for every boss_tell_pose_every_s of each tell and never fewer than boss_tell_pose_min, all of them painted', () => {
    for (const [a, card] of [[attackOf(clips, 'hook')!, kit.giant.hook], [attackOf(clips, 'warcry')!, kit.giant.warcry]] as const) {
      const need = Math.max(settingNumber('boss_tell_pose_min'), Math.ceil(card.tellS / settingNumber('boss_tell_pose_every_s')));
      expect(a.tell.starts.length).toBeGreaterThanOrEqual(need);
      expect(a.tell.starts.length).toBe(keys[`${a.prefix}-tell`]);
      expect(a.strike.starts.length).toBe(keys[`${a.prefix}-strike`]);
      expect(a.recovery.starts.length).toBe(keys[`${a.prefix}-recovery`]);
      // the last key is reached at the plan's share of the tell and held to its end
      expect(a.tell.starts[a.tell.starts.length - 1]).toBeCloseTo(times.tellLastKeyShare * a.tell.ticks, 9);
    }
  });
});

describe('an attack, from its tell to its recovery', () => {
  const hook = attackOf(clips, 'hook')!;
  const T = hook.tell.ticks;

  it('walks the tell\'s keys in order and holds the last to the tell\'s end', () => {
    let last = -1;
    for (let now = 0; now <= T; now++) {
      const p = bigPoseAt(clips, at({ state: 'tell', until: T, card: 'hook' }), now);
      expect(p.clip).toBe('hook-tell');
      expect(p.frame).toBe(`hook-tell-${p.key + 1}`);
      expect(p.key).toBeGreaterThanOrEqual(last);
      expect(p.key).toBe(keyAt(hook.tell, now));
      last = p.key;
    }
    expect(last).toBe(hook.tell.starts.length - 1);
  });

  it('reckons the first loop\'s extra tell from the item\'s own ticks (stateSince, until), as the scene says them: the same poses as a caller that says first', () => {
    const from = 500, whole = T + times.extraTell;
    for (let k = 0; k <= whole; k++) {
      const said = bigPoseAt(clips, at({ state: 'tell', until: from + whole, card: 'hook', first: true }), from + k);
      expect(bigPoseAt(clips, at({ state: 'tell', stateSince: from, until: from + whole, card: 'hook' }), from + k)).toEqual(said);
    }
    // a tell of the card's own length carries none
    for (let k = 0; k <= T; k++) {
      const plain = bigPoseAt(clips, at({ state: 'tell', until: from + T, card: 'hook' }), from + k);
      expect(bigPoseAt(clips, at({ state: 'tell', stateSince: from, until: from + T, card: 'hook' }), from + k)).toEqual(plain);
    }
  });

  it('spends the first loop\'s extra tell in the last key: the keys run on the card\'s own tell', () => {
    const whole = T + times.extraTell;
    expect(times.extraTell).toBeGreaterThan(0);
    for (let now = 0; now <= whole; now++) {
      const p = bigPoseAt(clips, at({ state: 'tell', until: whole, card: 'hook', first: true }), now);
      expect(p.key).toBe(keyAt(hook.tell, Math.min(now, T)));
      if (now >= T) expect(p.key).toBe(hook.tell.starts.length - 1);
    }
  });

  it('loads back through the tell and snaps forward on the strike\'s first tick', () => {
    const end = bigPoseAt(clips, at({ state: 'tell', until: T, card: 'hook' }), T - 1);
    const hit = bigPoseAt(clips, at({ state: 'strike', until: T + hook.strike.ticks, card: 'hook' }), T);
    expect(end.tilt).toBeLessThan(0);
    expect(end.squash).toBeLessThan(0);
    expect(hit.frame).toBe('hook-strike-1');
    expect(hit.tilt).toBeCloseTo(motion.tiltRad, 9);
    expect(hit.squash).toBeGreaterThan(0);
  });

  it('shows every strike key and every recovery key for the same share of its clip', () => {
    for (const [state, clip] of [['strike', hook.strike], ['recovery', hook.recovery]] as const) {
      const seen = new Map<number, number>();
      for (let now = 0; now < clip.ticks; now++) {
        const p = bigPoseAt(clips, at({ state, until: clip.ticks, card: 'hook' }), now);
        expect(p.clip).toBe(`hook-${state}`);
        seen.set(p.key, (seen.get(p.key) ?? 0) + 1);
      }
      expect([...seen.keys()].sort()).toEqual(clip.starts.map((_, k) => k));
      const counts = [...seen.values()];
      expect(Math.max(...counts) - Math.min(...counts)).toBeLessThanOrEqual(1);
    }
  });

  it('recovers forward and down to upright, never back toward the tell', () => {
    const R = hook.recovery.ticks;
    let before = Number.POSITIVE_INFINITY;
    for (let now = 0; now <= R; now++) {
      const p = bigPoseAt(clips, at({ state: 'recovery', until: R, card: 'hook' }), now);
      expect(p.tilt).toBeGreaterThanOrEqual(-EPS);
      expect(p.tilt).toBeLessThanOrEqual(before + EPS);
      expect(p.squash).toBeLessThanOrEqual(EPS);
      before = p.tilt;
    }
    expect(before).toBeCloseTo(0, 9);
  });

  it('plays the other attack by its own keys', () => {
    const cry = attackOf(clips, 'warcry')!;
    expect(bigPoseAt(clips, at({ state: 'tell', until: cry.tell.ticks, card: 'warcry' }), 0).frame).toBe('cry-tell-1');
    expect(bigPoseAt(clips, at({ state: 'strike', until: cry.strike.ticks, card: kit.giant.warcry.name }), 0).frame).toBe('cry-strike-1');
    // the Giant Boar Raider names a recovery into his opening (BigClips.openInto; ./into-opening.test.ts): the
    // recovery's last tick shows the last key laid before the opening, the opening's last tick the recovery's last
    expect(clips.openInto).toBeDefined();
    expect(bigPoseAt(clips, at({ state: 'recovery', until: cry.recovery.ticks, card: 'warcry' }), cry.recovery.ticks - 1).frame).toBe(`cry-recovery-${clips.openInto}`);
    expect(bigPoseAt(clips, at({ state: 'opening', until: times.opening }), times.opening - 1).frame).toBe(`cry-recovery-${cry.recovery.starts.length}`);
    expect(bigPoseAt({ ...clips, openInto: undefined }, at({ state: 'recovery', until: cry.recovery.ticks, card: 'warcry' }), cry.recovery.ticks - 1).frame).toBe(`cry-recovery-${cry.recovery.starts.length}`);
  });

  it('is never replaced by a hit: the key stays the clip\'s own and the hit is the code\'s recoil', () => {
    const calm = bigPoseAt(clips, at({ state: 'tell', until: T, card: 'hook' }), 10);
    const hit = bigPoseAt(clips, at({ state: 'tell', until: T, card: 'hook', hitAt: 10 }), 10);
    expect(hit.frame).toBe(calm.frame);
    expect(hit.t).toBe(calm.t);
    expect(hit.squash).toBeLessThan(calm.squash);
  });
});

describe('the states the fight\'s script plays', () => {
  it('walks the entry\'s keys by the fight\'s clock, each for boss_entry_key_s', () => {
    const E = clips.entry.ticks;
    for (let now = 0; now < E; now++) {
      const p = bigPoseAt(clips, at({ state: 'entry', until: E }), now);
      expect(p.frame).toBe(`entry-${Math.floor(now / times.entryKey) + 1}`);
    }
    // where the item says no state, the entry runs from the tick the body came on
    expect(bigPoseAt(clips, at({ since: 100 }), 100).frame).toBe('entry-1');
    expect(bigPoseAt(clips, at({ since: 100 }), 100 + E - 1).frame).toBe(`entry-${clips.entry.starts.length}`);
    expect(bigPoseAt(clips, at({ since: 100 }), 100 + E).clip).toBe('move');
  });

  it('spreads the rest\'s keys evenly over the land\'s rest', () => {
    const seen = new Set<string>();
    for (let now = 0; now < times.rest; now++) seen.add(bigPoseAt(clips, at({ state: 'rest', until: times.rest }), now).frame);
    expect([...seen]).toEqual(clips.rest.starts.map((_, k) => `rest-${k + 1}`));
  });

  it('holds the opening\'s one key, by the state or by the scene\'s flag, and breathes', () => {
    const squash = new Set<number>();
    // an end far past the ticks asked: the held key alone, none of the keys he shows as the opening closes (BigClips.openInto)
    for (let now = 0; now < times.opening; now++) {
      const p = bigPoseAt(clips, at({ state: 'opening', until: 2 * times.opening }), now);
      expect(p.frame).toBe('open-1');
      squash.add(p.squash);
    }
    // it breathes: more than one longest hold of different heights, so no hold stands frozen
    expect(squash.size).toBeGreaterThan(times.hold);
    expect(bigPoseAt(clips, at({ open: true }), 7).frame).toBe('open-1');
  });

  it('walks where the fight says approach and where the item says nothing', () => {
    expect(bigPoseAt(clips, at({ state: 'approach', until: 50 }), 0).clip).toBe('move');
    expect(bigPoseAt(clips, at(), 0).clip).toBe('move');
    const seen = new Set<string>();
    for (let now = 0; now < clips.move.ticks; now++) seen.add(bigPoseAt(clips, at(), now).frame);
    expect(seen.size).toBe(clips.move.starts.length);
  });

  it('shows the flinch\'s keys only where it stands, at rest or with no word', () => {
    const F = clips.flinch.ticks;
    // he stands where the speed told is 0 or none is told (src/contracts/world.ts, `speed`: "0 where it stands")
    for (const stood of [at({ state: 'rest', until: 400, hitAt: 0 }), at({ state: 'rest', until: 400, hitAt: 0, speed: 0 }), at({ state: 'approach', until: 400, hitAt: 0, speed: 0 }), at({ hitAt: 0, speed: 0 }), at({ hitAt: 0 })]) {
      const seen: string[] = [];
      for (let now = 0; now < F; now++) seen.push(bigPoseAt(clips, stood, now).frame);
      expect([...new Set(seen)]).toEqual(clips.flinch.starts.map((_, k) => `flinch-${k + 1}`));
      expect(bigPoseAt(clips, stood, F).clip).not.toBe('flinch');
    }
    expect(bigPoseAt(clips, at({ state: 'rest', until: 400, hitAt: 0 }), F).clip).toBe('rest');
    expect(bigPoseAt(clips, at({ state: 'opening', until: 400, hitAt: 0 }), 1).frame).toBe('open-1');
    expect(bigPoseAt(clips, at({ state: 'entry', until: clips.entry.ticks, hitAt: 0 }), 1).clip).toBe('entry');
  });
});

describe('a hit where he moves (RULED Dec 6, 2026, the lead, 5:34 AM MT: where the speed told is above 0 a hit recoils the move\'s key by code and the walk\'s keys go on)', () => {
  const F = clips.flinch.ticks, walk = gaitLs('Walk');
  const moving = [at({ state: 'approach', until: 400, speed: walk }), at({ state: 'rest', until: 400, speed: walk }), at({ speed: walk })];

  it('keeps the walk\'s and the rest\'s own keys through the hit, every key of the walk still shown, and names no flinch key', () => {
    expect(walk).toBeGreaterThan(0);
    for (const plain of moving) for (let hitAt = 0; hitAt < Math.ceil(clips.move.ticks); hitAt++) {
      const struck = { ...plain, hitAt };
      for (let now = hitAt; now <= hitAt + F; now++) {
        const p = bigPoseAt(clips, plain, now), q = bigPoseAt(clips, struck, now);
        expect(q.frame, `${plain.state} at ${now}`).toBe(p.frame);
        expect(q.clip, `${plain.state} at ${now}`).toBe(p.clip);
        expect(q.clip).not.toBe('flinch');
      }
      expect(bigPoseAt(clips, struck, hitAt + F)).toEqual(bigPoseAt(clips, plain, hitAt + F));
    }
    // under hits that never pause (one each tick) the walk shows every key of its clip
    const seen = new Set<string>();
    for (let now = 0; now < Math.ceil(clips.move.ticks); now++) seen.add(bigPoseAt(clips, at({ state: 'approach', until: 400, speed: walk, hitAt: now }), now).frame);
    expect([...seen].sort()).toEqual(clips.move.starts.map((_, k) => `move-${k + 1}`));
  });

  it('recoils by the code\'s one recoil (recoiled), back and down, inside the plan\'s squash and tilt, and no more than the Fox\'s ride recoils', () => {
    const fox = foxBody(), ride = { id: 0, open: false, state: 'run', stateSince: 0, until: 400, speed: walk };
    expect(fox.clips.flinch.ticks).toBe(F);
    for (const plain of moving) {
      const struck = { ...plain, hitAt: 0 };
      for (let now = 0; now < F; now++) {
        const p = bigPoseAt(clips, plain, now), q = bigPoseAt(clips, struck, now);
        expect(q).toEqual(recoiled(clips, p, struck, now));
        expect(q.tilt).toBeLessThan(p.tilt);
        expect(q.squash).toBeLessThan(p.squash);
        expect(Math.abs(q.squash)).toBeLessThanOrEqual(motion.squashShare + EPS);
        expect(Math.abs(q.tilt)).toBeLessThanOrEqual(motion.tiltRad + EPS);
        // the Fox's ride on the same tick of the same hit: a share of the body's height and a turn about its feet, so the same in px a length of body
        const f = fox.poseAt!(ride, now), g = fox.poseAt!({ ...ride, hitAt: 0 }, now);
        expect(p.tilt - q.tilt, `tilt at ${now}`).toBeLessThanOrEqual(f.tilt - g.tilt + EPS);
        expect(p.squash - q.squash, `squash at ${now}`).toBeLessThanOrEqual(f.squash - g.squash + EPS);
      }
    }
  });
});

describe('the death', () => {
  it('holds the pose of the tick it died for the hitstop, then falls key by key, and the last key fades to nothing by the fall\'s end', () => {
    const dead = 500, moment = at({ state: 'rest', until: 520, deadAt: dead });
    const alive = bigPoseAt(clips, at({ state: 'rest', until: 520 }), dead);
    for (let t = 0; t < times.deathHitstop; t++) {
      const p = bigPoseAt(clips, moment, dead + t);
      expect(p.clip).toBe('hitstop');
      expect([p.frame, p.squash, p.tilt, p.alpha]).toEqual([alive.frame, alive.squash, alive.tilt, alive.alpha]);
    }
    const from = dead + times.deathHitstop;
    for (let k = 0; k < clips.deathKeys; k++) {
      const p = bigPoseAt(clips, moment, from + k * times.deathKey);
      expect([p.frame, p.alpha]).toEqual([`death-${k + 1}`, 1]);
    }
    let before = 1;
    for (let u = clips.deathKeys * times.deathKey; u <= times.deathFall; u++) {
      const p = bigPoseAt(clips, moment, from + u);
      expect(p.frame).toBe(`death-${clips.deathKeys}`);
      expect(p.alpha).toBeLessThanOrEqual(before);
      before = p.alpha;
    }
    expect(before).toBe(0);
    expect(deathTicks(clips)).toBe(times.deathHitstop + times.deathFall);
    expect(bigPoseAt(clips, moment, dead + deathTicks(clips) + 30).alpha).toBe(0);
  });
});

describe('every pose', () => {
  /** A fight's round as the rules count it: entry, approach, tell (the first loop's), strike, recovery, rest, the other attack, the opening. */
  function round(): { moment: BigMoment; from: number; to: number }[] {
    const out: { moment: BigMoment; from: number; to: number }[] = [];
    let now = 0;
    const add = (state: string, ticks: number, more: Partial<BigMoment> = {}) => { out.push({ moment: at({ state, until: now + ticks, ...more }), from: now, to: now + ticks }); now += ticks; };
    add('entry', clips.entry.ticks);
    add('approach', times.rest);
    for (const [code, first] of [['hook', true], ['warcry', false]] as const) {
      const a = attackOf(clips, code)!;
      add('tell', a.tell.ticks + (first ? times.extraTell : 0), { card: code, first });
      add('strike', a.strike.ticks, { card: code });
      add('recovery', a.recovery.ticks, { card: code });
      add('rest', times.rest, { card: code });
    }
    add('opening', times.opening);
    return out;
  }

  it('stays within the plan\'s squash and tilt, with and without a hit', () => {
    for (const r of round()) for (let now = r.from; now < r.to; now++) for (const hitAt of [undefined, r.from, now]) {
      const p = bigPoseAt(clips, { ...r.moment, hitAt }, now);
      expect(Math.abs(p.squash), `${p.frame} at ${now}`).toBeLessThanOrEqual(motion.squashShare + EPS);
      expect(Math.abs(p.tilt), `${p.frame} at ${now}`).toBeLessThanOrEqual(motion.tiltRad + EPS);
      expect(keys[p.clip], p.frame).toBeGreaterThan(p.key);
    }
  });

  it('never stands frozen longer than boss_max_still_s: a held key moves by code', () => {
    for (const r of round()) {
      let still = 0, before = '';
      for (let now = r.from; now < r.to; now++) {
        const p = bigPoseAt(clips, r.moment, now), word = `${p.frame} ${p.squash} ${p.tilt}`;
        still = word === before ? still + 1 : 0;
        before = word;
        expect(still, `${p.frame} at ${now}`).toBeLessThanOrEqual(times.hold);
      }
    }
  });

  it('is the same at the same moment, asked twice and asked after any other', () => {
    const rounds = round();
    const first = rounds.map((r) => bigPoseAt(clips, r.moment, r.from + 3));
    for (const r of rounds.slice().reverse()) bigPoseAt(clips, r.moment, r.to - 1);
    expect(rounds.map((r) => bigPoseAt(clips, r.moment, r.from + 3))).toEqual(first);
    expect(giantBody().clips).toEqual(clips);
  });
});
