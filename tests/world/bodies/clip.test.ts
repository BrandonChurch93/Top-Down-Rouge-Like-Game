// The clips of the painted bodies (the Boar Raider, the Gargoyle Hound) against the plan: the card's times in src/data against the ticks of
// the clip's keys (ENEMIES-animation.md, section 4), the hold rule (section 5), and that a pose is arithmetic
// on the tick and nothing else.
import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { visibleArea } from '../../../src/core/window';
import { enemyAttackNumber, planTable, settingNumber } from '../../../src/data/index';
import type { EnemyAttackCard } from '../../../src/data/index';
import { ticksOf } from '../../../src/sim/contract/ticks';
import { attackAt, attackOf, clipsOf, frameOf, keyAt, poseAt, tellLoad } from '../../../src/world/bodies/clip';
import type { Moment, Pose } from '../../../src/world/bodies/clip';
import { bodyOfPlan, codeMotionOfRegular, drawnLengthL, eliteClipTable, regularClipTable, stepHz } from '../../../src/world/bodies/plan';
import { BODY_TEST_LIMIT_MS } from './limit';

vi.setConfig({ testTimeout: BODY_TEST_LIMIT_MS });

/** The painted bodies as the data says them: the role, the class, the gait and the card of each (game-plan/ENEMIES-rosters.md). */
const BODIES = [
  { id: 'enemy_la1_boar_raider', part: 'body-la1-boar-raider', name: 'Boar Raider', role: 'Swarmer', className: 'Fodder', gait: 'Walk', card: 'Hook, Swarmer' },
  { id: 'enemy_la1_gargoyle_hound', part: 'body-la1-gargoyle-hound', name: 'Gargoyle Hound', role: 'Pack Flanker', className: 'Light', gait: 'Run', card: 'Cut-in, Pack Flanker' },
] as const;
const m = codeMotionOfRegular();
const table = regularClipTable();

/** The pixels a L of the upright phone, by the window rule and the judged window of config/showcase.json. */
function uprightPhonePxPerL(): number {
  const win = (JSON.parse(readFileSync('config/showcase.json', 'utf8')) as { windows: Record<string, { width: number; height: number }> }).windows.phoneUpright!;
  return visibleArea(win.width, win.height, { areaL2: settingNumber('view_area_L2'), minAspect: settingNumber('view_min_aspect'), maxAspect: settingNumber('view_max_aspect') }).pxPerL;
}

for (const B of BODIES) {
const body = bodyOfPlan(B.id);
const clips = clipsOf(body);
const hook = clips.attacks.get(B.card)!;

/**
 * How tall the body stands in L: the paint of its first idle key (keys/index.json) at the part's scale (part.json).
 * A hound's drawn length lies along the ground, so its class's length would overstate what its top moves.
 */
const standL = ((): number => {
  const read = <T>(file: string): T => JSON.parse(readFileSync(`assets-src/${B.part}/${file}`, 'utf8')) as T;
  const size = read<{ size: { px: number; L: number } }>('part.json').size;
  const tall = (read<{ keys: Record<string, { box: number[] }> }>('keys/index.json').keys['idle-1']!.box[3]! / size.px) * size.L;
  expect(tall).toBeLessThanOrEqual(drawnLengthL(body.className));
  return tall;
})();

/** Where the top of the body stands, in device pixels of the upright phone: what a frame difference would see move. */
function topPx(p: Pose, pxPerL: number): { up: number; side: number } {
  const h = standL * (1 + p.squash);
  return { up: h * Math.cos(p.tilt) * pxPerL, side: h * Math.sin(p.tilt) * pxPerL };
}

/** The attack as the rules would say it at tick `t` from the tell's start. */
function attackMoment(t: number): { at: Moment; now: number } {
  const a = attackAt(hook, t);
  const start = 1000;
  return a.state === 'move' ? { at: { id: 0 }, now: start + t } : { at: { id: 0, state: a.state, until: start + t + a.left, card: hook.card }, now: start + t };
}

describe(`the ${B.name}'s clips`, () => {
  it('is the body of the data: its role, its class, its gait and its card', () => {
    expect(body).toMatchObject({ role: B.role, className: B.className, gait: B.gait });
    expect([...clips.attacks.keys()]).toEqual([B.card]);
  });

  it('times the attack by the card of src/data, in ticks as the rules count them', () => {
    expect(hook.times.tell).toBe(ticksOf(enemyAttackNumber(B.card, 'tell_s')));
    expect(hook.times.strike).toBe(ticksOf(enemyAttackNumber(B.card, 'strike_s')));
    expect(hook.times.recovery).toBe(ticksOf(enemyAttackNumber(B.card, 'recovery_s')));
    expect(hook.windup.ticks).toBe(hook.times.tell);
    expect(hook.strike.ticks).toBe(hook.times.strike);
    expect(hook.recovery.ticks).toBe(hook.times.recovery);
  });

  it('places the tell keys by section 4: n keys, key k at the last key\'s share x T x (k - 1) / (n - 1), the last held to T', () => {
    const T = hook.times.tell, n = hook.windup.starts.length;
    expect(n).toBe(Math.max(m.tellKeysMin, Math.ceil(hook.times.tellS / m.tellKeyEveryS), table.tellKeys));
    hook.windup.starts.forEach((s, k) => expect(s).toBeCloseTo((m.tellLastKeyShare * T * k) / (n - 1), 9));
    // no two keys further apart than the plan's longest, and the last key stands from its time to the tell's end
    for (let k = 1; k < n; k++) expect((hook.windup.starts[k]! - hook.windup.starts[k - 1]!) / stepHz()).toBeLessThanOrEqual(m.tellKeyEveryS);
    for (let t = Math.ceil(hook.windup.starts[n - 1]!); t < T; t++) expect(keyAt(hook.windup, t)).toBe(n - 1);
    expect(tellLoad(hook.windup, hook.windup.starts[n - 1]!)).toBe(1);
  });

  // The two limits of the code's motion are settings of the data since T45 (main 739c642a): read by name (plan.ts,
  // codeMotionOfRegular), and the words of the plan's own table still say the same two numbers.
  it('reads the squash limit and the facing tilt from the data by name, as the plan\'s table words them', () => {
    expect(m.squashShare).toBe(settingNumber('enemy_squash_height_share') / 100);
    expect(m.tiltRad).toBe((settingNumber('enemy_facing_tilt_deg') * Math.PI) / 180);
    const words = JSON.stringify(planTable('ENEMIES-animation'));
    expect(words).toContain(`\`enemy_squash_height_share\` ${settingNumber('enemy_squash_height_share')}%`);
    expect(words).toContain(`\`enemy_facing_tilt_deg\` ${settingNumber('enemy_facing_tilt_deg')} degrees`);
  });

  it('snaps: the last tell key on the tell\'s last tick, the first strike key on the tick the tell ends', () => {
    const T = hook.times.tell;
    const before = attackMoment(T - 1), on = attackMoment(T);
    expect(frameOf(poseAt(clips, before.at, before.now))).toBe(`windup-${hook.windup.starts.length}`);
    expect(frameOf(poseAt(clips, on.at, on.now))).toBe('strike-1');
    // the lean turns over on that tick: full back to full forward
    expect(poseAt(clips, before.at, before.now).tilt).toBeCloseTo(-m.tiltRad, 9);
    expect(poseAt(clips, on.at, on.now).tilt).toBeCloseTo(m.tiltRad, 9);
  });

  it('splits the strike and the recovery evenly over the card\'s ticks', () => {
    hook.strike.starts.forEach((s, k) => expect(s).toBeCloseTo((hook.times.strike * k) / table.strikeKeys, 9));
    hook.recovery.starts.forEach((s, k) => expect(s).toBeCloseTo((hook.times.recovery * k) / table.recoveryKeys, 9));
    expect(hook.recovery.starts.length).toBeGreaterThanOrEqual(m.tellKeysMin);
  });

  it('shows every key of the attack in order, each for at least one tick', () => {
    const total = hook.times.tell + hook.times.strike + hook.times.recovery;
    const seen: string[] = [];
    for (let t = 0; t < total; t++) {
      const { at, now } = attackMoment(t);
      const f = frameOf(poseAt(clips, at, now));
      if (seen[seen.length - 1] !== f) seen.push(f);
    }
    expect(seen).toEqual(['windup-1', 'windup-2', 'windup-3', 'strike-1', 'strike-2', 'strike-3', 'recovery-1', 'recovery-2', 'recovery-3']);
  });

  it('never leans a recovery back toward the tell, and ends it upright', () => {
    const from = hook.times.tell + hook.times.strike;
    let last = Number.POSITIVE_INFINITY;
    for (let t = 0; t <= hook.times.recovery * 4; t++) {
      const { at, now } = attackMoment(from + t / 4);
      const p = poseAt(clips, at, now);
      if (p.clip !== 'recovery') break;
      expect(p.tilt).toBeGreaterThanOrEqual(0);
      expect(p.tilt).toBeLessThanOrEqual(last + 1e-12);
      last = p.tilt;
    }
    expect(last).toBeLessThan(m.tiltRad / hook.times.recovery);
  });

  it('keeps every motion of the code within the plan\'s two limits', () => {
    const moments: Moment[] = [{ id: 3 }, { id: 3, speed: 0 }, { id: 3, since: 0 }, { id: 3, hitAt: 0 }, { id: 3, deadAt: 0 }];
    const poses: Pose[] = [];
    for (let t = 0; t < 200; t += 0.25) {
      for (const at of moments) poses.push(poseAt(clips, at, t));
      const a = attackMoment(t);
      poses.push(poseAt(clips, a.at, a.now));
    }
    for (const p of poses) {
      expect(Math.abs(p.squash)).toBeLessThanOrEqual(m.squashShare + 1e-12);
      expect(Math.abs(p.tilt)).toBeLessThanOrEqual(m.tiltRad + 1e-12);
      expect(p.alpha).toBeGreaterThanOrEqual(0);
      expect(p.alpha).toBeLessThanOrEqual(1);
    }
  });

  it('holds nothing still: in any window of the longest hold the body shifts by the least shift or more, at the upright phone', () => {
    const px = uprightPhonePxPerL();
    const lines: [string, (t: number) => Pose][] = [
      ['walk', (t) => poseAt(clips, { id: 0 }, t)],
      ['idle', (t) => poseAt(clips, { id: 0, speed: 0 }, t)],
      ['attack', (t) => { const a = attackMoment(t); return poseAt(clips, a.at, a.now); }],
    ];
    const total = hook.times.tell + hook.times.strike + hook.times.recovery;
    for (const [name, at] of lines) {
      const end = name === 'attack' ? total - m.holdTicks : 4 * stepHz();
      for (let from = 0; from <= end; from++) {
        let lo = Number.POSITIVE_INFINITY, hi = Number.NEGATIVE_INFINITY, slo = lo, shi = hi;
        const keys = new Set<string>();
        for (let t = from; t <= from + m.holdTicks; t++) {
          const p = at(t), top = topPx(p, px);
          lo = Math.min(lo, top.up); hi = Math.max(hi, top.up); slo = Math.min(slo, top.side); shi = Math.max(shi, top.side);
          keys.add(frameOf(p));
        }
        // the code's motion alone must do it: a change of key is not counted
        expect(Math.max(hi - lo, shi - slo), `${name} from tick ${from} (${[...keys].join(' ')})`).toBeGreaterThanOrEqual(m.holdShiftPx);
      }
    }
  });

  it('builds in the last tell hold and never settles: the tremble is larger at the release than where the hold begins', () => {
    const n = hook.windup.starts.length, from = hook.windup.starts[n - 1]!, T = hook.times.tell;
    const swing = (a: number, b: number): number => {
      let lo = Number.POSITIVE_INFINITY, hi = Number.NEGATIVE_INFINITY;
      for (let t = a; t <= b; t += 0.05) { const { at, now } = attackMoment(t); const s = poseAt(clips, at, now).squash; lo = Math.min(lo, s); hi = Math.max(hi, s); }
      return hi - lo;
    };
    const mid = (from + T) / 2;
    expect(swing(mid, T - 0.05)).toBeGreaterThan(swing(from, mid));
  });

  it('is arithmetic on the tick: the same moment gives the same pose, whatever was asked before', () => {
    const a = poseAt(clips, { id: 7 }, 123.4);
    for (let t = 0; t < 50; t++) poseAt(clips, { id: t, speed: t % 2 }, t * 3.3);
    expect(poseAt(clips, { id: 7 }, 123.4)).toEqual(a);
    // a crowd is out of step: no two bodies of neighbouring ids show one key of the walk on one tick, and of any
    // run of ids every key of the walk is shown at once (the lead's fresh eye of Dec 3, 2:08 AM MT)
    for (const now of [0, 17, 5400.5]) {
      const keys = Array.from({ length: 24 }, (_, id) => poseAt(clips, { id: 100 + id }, now).key);
      for (let i = 1; i < keys.length; i++) expect(keys[i], `ids ${99 + i} and ${100 + i} at tick ${now}`).not.toBe(keys[i - 1]);
      expect(new Set(keys).size).toBe(clips.move.starts.length);
      const count = clips.move.starts.map((_, k) => keys.filter((x) => x === k).length);
      expect(Math.min(...count)).toBeGreaterThanOrEqual(Math.floor(keys.length / clips.move.starts.length) - 2);
    }
    // and the same body is on the same key at the same tick, every time
    expect(poseAt(clips, { id: 101 }, 17)).toEqual(poseAt(clips, { id: 101 }, 17));
  });

  it('walks at the pose rate of its gait and stands at the idle rate', () => {
    expect(clips.move.ticks / clips.move.starts.length).toBeCloseTo(stepHz() / table.movePoseRate[body.gait], 9);
    expect(clips.idle.ticks / clips.idle.starts.length).toBeCloseTo(stepHz() / table.idlePoseRate, 9);
    expect(clips.arrival.ticks).toBe(ticksOf(settingNumber('arrival_grace_s')));
  });

  it('a stunned body stands on its pose: the state\'s end moves on with the tick', () => {
    const p = poseAt(clips, { id: 0, state: 'tell', until: 130 }, 100);
    expect(poseAt(clips, { id: 0, state: 'tell', until: 135 }, 105)).toEqual(p);
  });
});
}

/**
 * An elite of the same body: the Elite column's counts and rates, and its role's elite card first
 * (game-plan/ENEMIES-behaviours.md l.72 `the higher frame counts`, l.88 and l.137 `use their own cards`, l.624 to l.629).
 */
for (const B of BODIES) {
describe(`the ${B.name} as an elite`, () => {
  const elite = eliteClipTable();
  const body = bodyOfPlan(B.id, true);
  const clips = clipsOf(body, elite, undefined, true, true);
  const own = clips.attacks.values().next().value!;
  const moment = (t: number): { at: Moment; now: number } => {
    const a = attackAt(own, t), start = 1000;
    return a.state === 'move' ? { at: { id: 0 }, now: start + t } : { at: { id: 0, state: a.state, until: start + t + a.left, card: own.card }, now: start + t };
  };

  it('plays its role\'s elite card first, and the regular\'s cards still by their names', () => {
    expect(own.card).toMatch(new RegExp(`, elite ${B.role}$`));
    expect(body.cards.slice(-bodyOfPlan(B.id).cards.length)).toEqual(bodyOfPlan(B.id).cards);
    // the rules may say the card by its heading, by its bare name or not at all: the body shows a tell in each case
    expect(attackOf(clips, own.card)).toBe(own);
    expect(attackOf(clips, own.card.split(',')[0])).toBe(own);
    expect(attackOf(clips, '')).toBe(own);
    expect(attackOf(clips, undefined)).toBe(own);
    expect(attackOf(clips, 'no card of the plan')).toBe(own);
    expect(attackOf(clips, B.card)!.card).toBe(B.card);
    expect(attackOf(clips, B.card.split(',')[0])!.card).toBe(B.card);
  });

  it('times that card by src/data in ticks as the rules count them, a full tell of the plan\'s least or more', () => {
    expect([own.times.tell, own.times.strike, own.times.recovery]).toEqual((['tell_s', 'strike_s', 'recovery_s'] as const).map((name) => ticksOf(enemyAttackNumber(own.times.card as EnemyAttackCard, name))));
    // ENEMIES-behaviours.md l.72: `a full damaging tell of at least 0.70 s`, the regular's own card's tell here
    expect(own.times.tellS).toBeGreaterThanOrEqual(enemyAttackNumber(B.card, 'tell_s'));
  });

  it('shows every key of the Elite column in order, each for at least one tick, the tell\'s first key from its first tick', () => {
    const total = own.times.tell + own.times.strike + own.times.recovery;
    const seen: string[] = [], ticks: number[] = [];
    for (let t = 0; t < total; t++) {
      const { at, now } = moment(t);
      const f = frameOf(poseAt(clips, at, now));
      if (seen[seen.length - 1] !== f) { seen.push(f); ticks.push(0); }
      ticks[ticks.length - 1]!++;
    }
    const names = (clip: string, n: number): string[] => Array.from({ length: n }, (_, k) => `${clip}-${k + 1}`);
    expect(seen).toEqual([...names('windup', elite.tellKeys), ...names('strike', elite.strikeKeys), ...names('recovery', elite.recoveryKeys)]);
    expect(Math.min(...ticks)).toBeGreaterThanOrEqual(1);
    expect(ticks.slice(0, elite.tellKeys).reduce((a, b) => a + b, 0)).toBe(own.times.tell);
    expect(frameOf(poseAt(clips, moment(0).at, moment(0).now))).toBe('windup-1');
    expect(frameOf(poseAt(clips, moment(own.times.tell - 1).at, moment(own.times.tell - 1).now))).toBe(`windup-${elite.tellKeys}`);
    expect(frameOf(poseAt(clips, moment(own.times.tell).at, moment(own.times.tell).now))).toBe('strike-1');
    if (process.env['BODIES_SAY']) console.log(`${B.name} elite: ${own.card}: tell ${own.times.tell}, strike ${own.times.strike}, recovery ${own.times.recovery} ticks; keys ${ticks.join(', ')}`);
  });

  it('walks, stands, arrives, flinches and dies by the Elite column', () => {
    expect(clips.move.starts).toHaveLength(elite.moveKeys);
    expect(clips.move.ticks / elite.moveKeys).toBeCloseTo(stepHz() / elite.movePoseRate[body.gait], 9);
    expect(clips.idle.starts).toHaveLength(elite.idleKeys);
    expect(clips.idle.ticks / elite.idleKeys).toBeCloseTo(stepHz() / elite.idlePoseRate, 9);
    expect([clips.arrival.starts.length, clips.arrival.ticks]).toEqual([elite.arrivalKeys, ticksOf(settingNumber('arrival_grace_s'))]);
    expect([clips.hit.starts.length, clips.hit.ticks]).toEqual([elite.hitKeys, ticksOf(elite.hitS)]);
    expect([clips.death.starts.length, clips.death.ticks]).toEqual([elite.deathKeys, ticksOf(elite.deathS)]);
    // every key of each is shown for a tick or more
    for (const c of [clips.arrival, clips.hit, clips.death]) {
      const shown = new Set(Array.from({ length: c.ticks }, (_, t) => keyAt(c, t)));
      expect(shown.size, c.name).toBe(c.starts.length);
    }
  });
});
}
